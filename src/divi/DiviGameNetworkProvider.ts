import { DIVI_MAINNET_RPC_URL } from './types';

export interface DiviRpcBlockchainInfo {
  chain: string;
  blocks: number;
  headers: number;
  bestblockhash: string;
  difficulty: number;
}

export interface DiviRpcAddressBalance {
  balance: number; // satoshis
  received: number; // satoshis
}

export interface DiviRpcAddressUtxo {
  address: string;
  txid: string;
  outputIndex: number;
  script: string;
  satoshis: number;
  height: number;
}

export interface DiviRpcAddressDelta {
  satoshis: number;
  txid: string;
  index: number;
  blockindex: number;
  height: number;
  address: string;
}

export interface DiviRpcRawTransaction {
  txid: string;
  version: number;
  locktime: number;
  size?: number;
  confirmations?: number;
  time?: number;
  blocktime?: number;
  blockhash?: string;
  vin: Array<{
    txid?: string;
    vout?: number;
    coinbase?: string;
    scriptSig?: { asm?: string; hex?: string };
    sequence?: number;
  }>;
  vout: Array<{
    value: number;
    n: number;
    scriptPubKey: {
      asm?: string;
      hex?: string;
      type?: string;
      addresses?: string[];
      address?: string;
    };
  }>;
}

export interface DiviRpcFetchFn {
  (input: string, init?: RequestInit): Promise<Response>;
}

/**
 * DiviGameNetworkProvider
 * Connects exclusively to DIVI Mainnet via official IronDivi RPC (https://app.irondivi.com/api/rpc/).
 * Never uses Testnet, never assumes wallet RPC methods (getnewaddress/listunspent/dumpprivkey).
 */
export class DiviGameNetworkProvider {
  private readonly rpcUrl: string;
  private readonly fetchImpl: DiviRpcFetchFn;
  private readonly timeoutMs: number;

  constructor(opts?: { fetchImpl?: DiviRpcFetchFn; timeoutMs?: number }) {
    // Exclusively locked to official IronDivi DIVI Mainnet endpoint (prevents SSRF or testnet switching)
    this.rpcUrl = DIVI_MAINNET_RPC_URL;
    this.fetchImpl = opts?.fetchImpl || ((url, init) => fetch(url, init));
    this.timeoutMs = opts?.timeoutMs ?? 12_000;
  }

  getRpcUrl(): string {
    return this.rpcUrl;
  }

  async rpcCall<T>(method: string, params: unknown[] = []): Promise<T> {
    // Disallow wallet-custodial RPC commands on public node
    const forbiddenWalletMethods = new Set([
      'getnewaddress',
      'listunspent',
      'dumpprivkey',
      'dumpwallet',
      'importprivkey',
      'sendtoaddress',
      'sendmany',
    ]);
    if (forbiddenWalletMethods.has(method.toLowerCase())) {
      throw new Error(`Método RPC custodial prohibido: ${method}`);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const resp = await this.fetchImpl(this.rpcUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '1.0',
          id: `divi-${Date.now()}`,
          method,
          params,
        }),
        signal: controller.signal,
      });
      if (!resp.ok) {
        const bodySnippet = await resp.text().catch(() => '');
        throw new Error(`Error HTTP ${resp.status} en IronDivi RPC (${method}): ${bodySnippet.slice(0, 140)}`);
      }
      const parsed = (await resp.json()) as {
        result?: T;
        error?: { code?: number; message?: string } | null;
      };
      if (parsed.error) {
        throw new Error(
          `Error RPC DIVI (${method}): ${parsed.error.message || `código ${parsed.error.code}`}`
        );
      }
      return parsed.result as T;
    } finally {
      clearTimeout(timer);
    }
  }

  async getBlockchainInfo(): Promise<DiviRpcBlockchainInfo> {
    const info = await this.rpcCall<DiviRpcBlockchainInfo>('getblockchaininfo', []);
    if (info && info.chain && info.chain !== 'main') {
      throw new Error(`Red inválida detectada (${info.chain}). Solo se permite DIVI Mainnet.`);
    }
    return info;
  }

  async getBlockCount(): Promise<number> {
    const count = await this.rpcCall<number>('getblockcount', []);
    return Number(count) || 0;
  }

  async getRawMempool(): Promise<string[]> {
    const list = await this.rpcCall<string[]>('getrawmempool', []);
    return Array.isArray(list) ? list : [];
  }

  async validateAddressOnNode(address: string): Promise<{ isvalid: boolean; scriptPubKey?: string }> {
    return this.rpcCall<{ isvalid: boolean; scriptPubKey?: string }>('validateaddress', [address]);
  }

  async getAddressBalance(address: string): Promise<DiviRpcAddressBalance> {
    const res = await this.rpcCall<DiviRpcAddressBalance>('getaddressbalance', [
      { addresses: [address] },
    ]);
    return {
      balance: Math.max(0, Math.round(Number(res?.balance) || 0)),
      received: Math.max(0, Math.round(Number(res?.received) || 0)),
    };
  }

  async getAddressUtxos(address: string): Promise<DiviRpcAddressUtxo[]> {
    const res = await this.rpcCall<DiviRpcAddressUtxo[]>('getaddressutxos', [
      { addresses: [address] },
    ]);
    return Array.isArray(res) ? res : [];
  }

  async getAddressTxids(address: string): Promise<string[]> {
    const res = await this.rpcCall<string[]>('getaddresstxids', [{ addresses: [address] }]);
    return Array.isArray(res) ? res : [];
  }

  async getAddressDeltas(address: string): Promise<DiviRpcAddressDelta[]> {
    const res = await this.rpcCall<DiviRpcAddressDelta[]>('getaddressdeltas', [
      { addresses: [address] },
    ]);
    return Array.isArray(res) ? res : [];
  }

  async getRawTransaction(txid: string): Promise<DiviRpcRawTransaction> {
    return this.rpcCall<DiviRpcRawTransaction>('getrawtransaction', [txid, 1]);
  }

  async sendRawTransaction(signedTxHex: string): Promise<string> {
    const cleanHex = String(signedTxHex || '').trim().toLowerCase();
    if (!/^[0-9a-f]{20,}$/.test(cleanHex) || cleanHex.length % 2 !== 0) {
      throw new Error('Hex de transacción firmada inválido.');
    }
    const txid = await this.rpcCall<string>('sendrawtransaction', [cleanHex]);
    if (typeof txid !== 'string' || !/^[0-9a-f]{64}$/i.test(txid.trim())) {
      throw new Error('IronDivi RPC no devolvió un TXID válido tras transmitir la transacción.');
    }
    return txid.trim();
  }
}
