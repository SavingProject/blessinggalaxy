/**
 * DIVI Mainnet Internal Non-Custodial Wallet — Core Types & Constants
 * Exclusively DIVI Mainnet via IronDivi (no testnet, no network switcher, no MetaMask/EVM).
 */

export const DIVI_MAINNET_RPC_URL = 'https://app.irondivi.com/api/rpc/';
export const DIVI_MAINNET_EXPLORER_URL = 'https://irondivi.com';
export const DIVI_MAINNET_NETWORK_NAME = 'DIVI Mainnet';
export const DIVI_CURRENCY_SYMBOL = 'DIVI';

// Official DIVI Mainnet Base58Check version bytes (chainparams.cpp)
export const DIVI_MAINNET_PUBKEY_ADDRESS_PREFIX = 0x1e; // 30 -> 'D...'
export const DIVI_MAINNET_SCRIPT_ADDRESS_PREFIX = 0x0d; // 13 -> P2SH
export const DIVI_MAINNET_WIF_PREFIX = 0xd4; // 212 -> WIF ('Y...' compressed, '8...' uncompressed)

// Official SLIP-0044 / BIP-44 derivation path for DIVI Mainnet (coin_type = 301)
export const DIVI_BIP44_DERIVATION_PATH = "m/44'/301'/0'/0/0";

export const DIVI_SATOSHIS_PER_COIN = 100_000_000;
export const DIVI_DUST_THRESHOLD_SATS = 10_000; // 0.0001 DIVI
export const DIVI_DEFAULT_FEE_RATE_SAT_PER_BYTE = 100; // ~0.000226 DIVI for 1-in 2-out tx
export const DIVI_MIN_RELAY_FEE_SATS = 10_000; // 0.0001 DIVI minimum fee
export const DIVI_MIN_DEPOSIT_CONFIRMATIONS = 1;
export const DIVI_WALLET_AUTO_LOCK_MS = 5 * 60 * 1000; // 5 minutes auto-lock

export interface EncryptedDiviWalletPayload {
  version: 1;
  algorithm: 'AES-256-GCM';
  kdf: 'scrypt';
  kdfParams: {
    N: number;
    r: number;
    p: number;
    dkLen: number;
  };
  saltHex: string;
  ivHex: string;
  ciphertextHex: string;
  address: string;
  derivationPath: string;
  createdAt: number;
}

export interface DecryptedDiviWalletSecret {
  wif: string;
  mnemonic: string | null;
  address: string;
  derivationPath: string;
}

export type DiviWalletStatus = 'active' | 'replaced' | 'locked';

/** Table: player_divi_wallets */
export interface PlayerDiviWalletRecord {
  id: string;
  player_id: string;
  public_address: string;
  encrypted_wallet_data: EncryptedDiviWalletPayload | null;
  derivation_path: string;
  created_at: number;
  updated_at: number;
  wallet_status: DiviWalletStatus;
}

export type DiviTransactionType = 'deposit' | 'send' | 'exchange_buy_block' | 'exchange_sell_block';
export type DiviTransactionStatus = 'pending' | 'confirmed' | 'failed';

/** Table: player_divi_transactions */
export interface PlayerDiviTransactionRecord {
  id: string;
  player_id: string;
  wallet_id: string;
  txid: string;
  transaction_type: DiviTransactionType;
  amount: number; // In DIVI
  network_fee: number; // In DIVI
  sender_address: string;
  recipient_address: string;
  confirmations: number;
  transaction_status: DiviTransactionStatus;
  created_at: number;
}

export type DiviDepositStatus = 'pending' | 'confirmed';

/** Table: player_divi_deposits */
export interface PlayerDiviDepositRecord {
  id: string;
  player_id: string;
  wallet_id: string;
  txid: string;
  output_index: number;
  amount: number; // In DIVI
  confirmations: number;
  status: DiviDepositStatus;
  created_at: number;
}

export interface DiviUtxo {
  txid: string;
  vout: number;
  address: string;
  scriptPubKey: string;
  satoshis: number;
  height: number;
  confirmations: number;
}

export interface DiviAddressBalance {
  address: string;
  confirmedSatoshis: number;
  confirmedDivi: number;
  pendingSatoshis: number;
  pendingDivi: number;
  totalDivi: number;
  totalReceivedDivi: number;
  blockHeight: number;
  connected: boolean;
  checkedAt: number;
}

export type DiviBalanceSummary = DiviAddressBalance;

export interface DiviSignedTransactionResult {
  rawTxHex: string;
  txid: string;
  sendSatoshis: number;
  feeSatoshis: number;
  feeDivi: number;
  changeSatoshis: number;
  inputCount: number;
  outputCount: number;
  sizeBytes: number;
  spentOutpoints: Array<{ txid: string; vout: number }>;
}

export interface AdminDiviConfig {
  /** Admin permission toggle — OFF by default */
  enabledForUsers: boolean;
  /** How many Block a user receives per 1 DIVI bought in Exchange */
  blocksPerDivi: number;
  /** How many DIVI a user receives per 1 Block sold in Exchange */
  diviPerBlock: number;
  /** Minimum DIVI required to buy Block */
  minDiviToBlockSwap: number;
  /** Minimum Block required to sell for DIVI */
  minBlockToDiviSwap: number;
  /** Updated timestamp */
  updatedAt: number;
}

export const DEFAULT_ADMIN_DIVI_CONFIG: AdminDiviConfig = {
  enabledForUsers: false,
  blocksPerDivi: 1000,
  diviPerBlock: 0.001,
  minDiviToBlockSwap: 10,
  minBlockToDiviSwap: 10000,
  updatedAt: 0,
};

export function normalizeAdminDiviConfig(raw?: Partial<AdminDiviConfig> | null): AdminDiviConfig {
  const blocksPerDivi = Number(raw?.blocksPerDivi);
  const diviPerBlock = Number(raw?.diviPerBlock);
  const minDiviToBlockSwap = Number(raw?.minDiviToBlockSwap);
  const minBlockToDiviSwap = Number(raw?.minBlockToDiviSwap);
  return {
    enabledForUsers: Boolean(raw?.enabledForUsers === true),
    blocksPerDivi:
      Number.isFinite(blocksPerDivi) && blocksPerDivi > 0
        ? Number(blocksPerDivi.toFixed(6))
        : DEFAULT_ADMIN_DIVI_CONFIG.blocksPerDivi,
    diviPerBlock:
      Number.isFinite(diviPerBlock) && diviPerBlock > 0
        ? Number(diviPerBlock.toFixed(10))
        : DEFAULT_ADMIN_DIVI_CONFIG.diviPerBlock,
    minDiviToBlockSwap:
      Number.isFinite(minDiviToBlockSwap) && minDiviToBlockSwap > 0
        ? Number(minDiviToBlockSwap.toFixed(6))
        : DEFAULT_ADMIN_DIVI_CONFIG.minDiviToBlockSwap,
    minBlockToDiviSwap:
      Number.isFinite(minBlockToDiviSwap) && minBlockToDiviSwap > 0
        ? Math.round(minBlockToDiviSwap)
        : DEFAULT_ADMIN_DIVI_CONFIG.minBlockToDiviSwap,
    updatedAt: Number(raw?.updatedAt) || 0,
  };
}

export function diviToSatoshis(diviAmount: number): number {
  if (!Number.isFinite(diviAmount) || diviAmount < 0) return 0;
  return Math.round(diviAmount * DIVI_SATOSHIS_PER_COIN);
}

export function satoshisToDivi(satoshis: number): number {
  if (!Number.isFinite(satoshis)) return 0;
  return Number((satoshis / DIVI_SATOSHIS_PER_COIN).toFixed(8));
}
