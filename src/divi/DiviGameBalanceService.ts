import { DiviAddressBalance, satoshisToDivi } from './types';
import { DiviGameNetworkProvider } from './DiviGameNetworkProvider';
import { DiviGameAddressManager } from './DiviGameAddressManager';

/**
 * DiviGameBalanceService
 * Queries real DIVI Mainnet confirmed balance via IronDivi address indexer
 * and checks raw mempool for any unconfirmed pending incoming funds (never credited until confirmed).
 */
export class DiviGameBalanceService {
  constructor(private readonly network: DiviGameNetworkProvider) {}

  async getAddressBalance(address: string): Promise<DiviAddressBalance> {
    if (!DiviGameAddressManager.isValidDiviMainnetAddress(address)) {
      throw new Error('Dirección DIVI Mainnet inválida para consultar balance.');
    }

    const [balRes, blockHeight] = await Promise.all([
      this.network.getAddressBalance(address),
      this.network.getBlockCount(),
    ]);

    let pendingSatoshis = 0;
    try {
      const mempoolTxids = await this.network.getRawMempool();
      // Inspect up to 20 latest mempool txs to detect unconfirmed incoming deposits cleanly without overloading RPC
      const sample = mempoolTxids.slice(0, 20);
      for (const txid of sample) {
        try {
          const tx = await this.network.getRawTransaction(txid);
          if (!tx || (tx.confirmations && tx.confirmations > 0)) continue;
          for (const vout of tx.vout || []) {
            const addrs = vout.scriptPubKey?.addresses || (vout.scriptPubKey?.address ? [vout.scriptPubKey.address] : []);
            if (addrs.includes(address)) {
              pendingSatoshis += Math.round((Number(vout.value) || 0) * 1e8);
            }
          }
        } catch {
          // Ignore individual mempool tx lookup failures
        }
      }
    } catch {
      // Mempool scan is best-effort; confirmed balance remains authoritative
    }

    const confirmedSatoshis = Math.max(0, Math.round(balRes.balance));
    const confirmedDivi = satoshisToDivi(confirmedSatoshis);
    const pendingDivi = satoshisToDivi(pendingSatoshis);
    const totalReceivedDivi = satoshisToDivi(Math.max(0, Math.round(balRes.received)));

    return {
      address,
      confirmedSatoshis,
      confirmedDivi,
      pendingSatoshis,
      pendingDivi,
      totalDivi: Number((confirmedDivi + pendingDivi).toFixed(8)),
      totalReceivedDivi,
      blockHeight,
      connected: true,
      checkedAt: Date.now(),
    };
  }
}
