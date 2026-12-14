import {
  PlayerDiviTransactionRecord,
  satoshisToDivi,
} from './types';
import { DiviGameNetworkProvider } from './DiviGameNetworkProvider';
import { DiviGameAddressManager } from './DiviGameAddressManager';

/**
 * DiviGameHistoryService
 * Fetches verified on-chain transaction history from DIVI Mainnet (IronDivi address deltas + raw tx)
 * and merges/deduplicates with persisted player_divi_transactions records.
 */
export class DiviGameHistoryService {
  constructor(private readonly network: DiviGameNetworkProvider) {}

  async syncAddressHistory(params: {
    playerId: string;
    walletId: string;
    address: string;
    existingTransactions: ReadonlyArray<PlayerDiviTransactionRecord>;
    maxOnChainItems?: number;
  }): Promise<PlayerDiviTransactionRecord[]> {
    if (!DiviGameAddressManager.isValidDiviMainnetAddress(params.address)) {
      throw new Error('Dirección DIVI Mainnet inválida para consultar historial.');
    }
    const maxItems = params.maxOnChainItems ?? 25;
    const byTxid = new Map<string, PlayerDiviTransactionRecord>();
    for (const tx of params.existingTransactions) {
      if (tx.player_id === params.playerId) {
        byTxid.set(tx.txid.toLowerCase(), { ...tx });
      }
    }

    const [deltas, blockCount] = await Promise.all([
      this.network.getAddressDeltas(params.address),
      this.network.getBlockCount(),
    ]);

    // Aggregate satoshi net delta per txid for this address
    const deltaByTx = new Map<string, { netSatoshis: number; height: number }>();
    for (const d of deltas) {
      const key = String(d.txid || '').toLowerCase();
      if (!key) continue;
      const cur = deltaByTx.get(key) || { netSatoshis: 0, height: Number(d.height) || 0 };
      cur.netSatoshis += Math.round(Number(d.satoshis) || 0);
      if (d.height > 0) cur.height = Number(d.height);
      deltaByTx.set(key, cur);
    }

    // Sort newest block height first and inspect up to maxItems
    const sortedTxs = Array.from(deltaByTx.entries())
      .sort((a, b) => b[1].height - a[1].height)
      .slice(0, maxItems);

    for (const [txid, info] of sortedTxs) {
      const confirmations =
        info.height > 0 && blockCount >= info.height ? blockCount - info.height + 1 : 0;
      const existing = byTxid.get(txid);
      if (existing) {
        existing.confirmations = Math.max(existing.confirmations, confirmations);
        if (confirmations >= 1 && existing.transaction_status === 'pending') {
          existing.transaction_status = 'confirmed';
        }
        continue;
      }

      let createdAt = Date.now();
      let senderAddress = info.netSatoshis >= 0 ? 'DIVI Network' : params.address;
      let recipientAddress = info.netSatoshis >= 0 ? params.address : 'DIVI Network';
      try {
        const rawTx = await this.network.getRawTransaction(txid);
        if (rawTx?.time) {
          createdAt = rawTx.time * 1000;
        }
        if (info.netSatoshis < 0 && Array.isArray(rawTx?.vout)) {
          const externalOut = rawTx.vout.find((v) => {
            const addrs =
              v.scriptPubKey?.addresses ||
              (v.scriptPubKey?.address ? [v.scriptPubKey.address] : []);
            return addrs.length > 0 && !addrs.includes(params.address);
          });
          if (externalOut) {
            recipientAddress =
              externalOut.scriptPubKey?.addresses?.[0] ||
              externalOut.scriptPubKey?.address ||
              recipientAddress;
          }
        }
      } catch {
        // Fallback to delta metadata if raw tx details timeout
      }

      byTxid.set(txid, {
        id: `divi-tx-${txid.slice(0, 16)}-${params.playerId.slice(0, 8)}`,
        player_id: params.playerId,
        wallet_id: params.walletId,
        txid,
        transaction_type: info.netSatoshis >= 0 ? 'deposit' : 'send',
        amount: satoshisToDivi(Math.abs(info.netSatoshis)),
        network_fee: 0,
        sender_address: senderAddress,
        recipient_address: recipientAddress,
        confirmations,
        transaction_status: confirmations >= 1 ? 'confirmed' : 'pending',
        created_at: createdAt,
      });
    }

    // Refresh confirmations on any still-pending local records
    for (const rec of byTxid.values()) {
      if (rec.transaction_status === 'pending' || rec.confirmations < 6) {
        try {
          const rawTx = await this.network.getRawTransaction(rec.txid);
          if (rawTx && typeof rawTx.confirmations === 'number') {
            rec.confirmations = Math.max(rec.confirmations, rawTx.confirmations);
            if (rec.confirmations >= 1) {
              rec.transaction_status = 'confirmed';
            }
          }
        } catch {
          // Keep current status if not yet indexed
        }
      }
    }

    return Array.from(byTxid.values()).sort((a, b) => b.created_at - a.created_at);
  }
}
