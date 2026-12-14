import {
  DIVI_MIN_DEPOSIT_CONFIRMATIONS,
  PlayerDiviDepositRecord,
  satoshisToDivi,
} from './types';
import { DiviGameNetworkProvider } from './DiviGameNetworkProvider';
import { DiviGameAddressManager } from './DiviGameAddressManager';

export interface DiviDepositScanResult {
  deposits: PlayerDiviDepositRecord[];
  newlyConfirmedDeposits: PlayerDiviDepositRecord[];
  confirmedTotalDivi: number;
  pendingTotalDivi: number;
}

/**
 * DiviGameDepositMonitor
 * Monitors incoming deposits strictly on DIVI Mainnet blockchain for a single authenticated player's address.
 * - Never trusts client-submitted deposit data.
 * - Deduplicates strictly by (txid, output_index).
 * - Never credits unconfirmed mempool deposits (requires confirmations >= DIVI_MIN_DEPOSIT_CONFIRMATIONS).
 */
export class DiviGameDepositMonitor {
  constructor(private readonly network: DiviGameNetworkProvider) {}

  async scanPlayerDeposits(params: {
    playerId: string;
    walletId: string;
    address: string;
    existingDeposits: ReadonlyArray<PlayerDiviDepositRecord>;
  }): Promise<DiviDepositScanResult> {
    if (!DiviGameAddressManager.isValidDiviMainnetAddress(params.address)) {
      throw new Error('Dirección DIVI Mainnet inválida para monitoreo de depósitos.');
    }

    const byKey = new Map<string, PlayerDiviDepositRecord>();
    for (const d of params.existingDeposits) {
      if (d.player_id === params.playerId) {
        byKey.set(`${d.txid.toLowerCase()}:${d.output_index}`, { ...d });
      }
    }

    const [utxos, blockCount] = await Promise.all([
      this.network.getAddressUtxos(params.address),
      this.network.getBlockCount(),
    ]);

    const newlyConfirmedDeposits: PlayerDiviDepositRecord[] = [];

    for (const u of utxos) {
      // Verify output strictly belongs to this player's wallet address
      if (u.address && u.address !== params.address) continue;
      const txid = String(u.txid || '').toLowerCase();
      if (!/^[0-9a-f]{64}$/.test(txid)) continue;
      const voutIdx = Math.max(0, Math.floor(Number(u.outputIndex) || 0));
      const key = `${txid}:${voutIdx}`;
      const confirmations = u.height > 0 && blockCount >= u.height ? blockCount - u.height + 1 : 0;
      const status = confirmations >= DIVI_MIN_DEPOSIT_CONFIRMATIONS ? 'confirmed' : 'pending';
      const amountDivi = satoshisToDivi(Math.max(0, Math.round(Number(u.satoshis) || 0)));
      if (amountDivi <= 0) continue;

      const prev = byKey.get(key);
      if (prev) {
        const wasPending = prev.status !== 'confirmed';
        prev.confirmations = Math.max(prev.confirmations, confirmations);
        prev.status = prev.confirmations >= DIVI_MIN_DEPOSIT_CONFIRMATIONS ? 'confirmed' : 'pending';
        if (wasPending && prev.status === 'confirmed') {
          newlyConfirmedDeposits.push({ ...prev });
        }
      } else {
        const created: PlayerDiviDepositRecord = {
          id: `divi-dep-${txid.slice(0, 14)}-${voutIdx}`,
          player_id: params.playerId,
          wallet_id: params.walletId,
          txid,
          output_index: voutIdx,
          amount: amountDivi,
          confirmations,
          status,
          created_at: Date.now(),
        };
        byKey.set(key, created);
        if (created.status === 'confirmed') {
          newlyConfirmedDeposits.push({ ...created });
        }
      }
    }

    // Also scan mempool to show pending unconfirmed incoming transactions (status: 'pending', NEVER credited)
    try {
      const mempoolTxids = await this.network.getRawMempool();
      for (const rawTxid of mempoolTxids.slice(0, 20)) {
        const txid = rawTxid.toLowerCase();
        try {
          const tx = await this.network.getRawTransaction(txid);
          if (!tx || (tx.confirmations && tx.confirmations > 0)) continue;
          for (const vout of tx.vout || []) {
            const addrs =
              vout.scriptPubKey?.addresses ||
              (vout.scriptPubKey?.address ? [vout.scriptPubKey.address] : []);
            if (!addrs.includes(params.address)) continue;
            const key = `${txid}:${vout.n}`;
            if (!byKey.has(key)) {
              byKey.set(key, {
                id: `divi-dep-${txid.slice(0, 14)}-${vout.n}`,
                player_id: params.playerId,
                wallet_id: params.walletId,
                txid,
                output_index: vout.n,
                amount: Number((Number(vout.value) || 0).toFixed(8)),
                confirmations: 0,
                status: 'pending',
                created_at: Date.now(),
              });
            }
          }
        } catch {
          // Best-effort mempool check
        }
      }
    } catch {
      // Ignore mempool check failures
    }

    const deposits = Array.from(byKey.values()).sort((a, b) => b.created_at - a.created_at);
    const confirmedTotalDivi = Number(
      deposits
        .filter((d) => d.status === 'confirmed')
        .reduce((acc, d) => acc + d.amount, 0)
        .toFixed(8)
    );
    const pendingTotalDivi = Number(
      deposits
        .filter((d) => d.status === 'pending')
        .reduce((acc, d) => acc + d.amount, 0)
        .toFixed(8)
    );

    return {
      deposits,
      newlyConfirmedDeposits,
      confirmedTotalDivi,
      pendingTotalDivi,
    };
  }

  /**
   * Verifies a specific incoming DIVI Mainnet transaction sent to an expected destination address
   * (e.g., player deposit or player-to-game Exchange Block purchase).
   * Requires confirmations >= minConfirmations before crediting.
   */
  async verifyOnChainPaymentToAddress(params: {
    txid: string;
    expectedRecipientAddress: string;
    minAmountDivi: number;
    minConfirmations?: number;
  }): Promise<{
    verified: boolean;
    confirmed: boolean;
    confirmations: number;
    amountDivi: number;
    outputIndex: number;
    error?: string;
  }> {
    const cleanTxid = String(params.txid || '').trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(cleanTxid)) {
      return {
        verified: false,
        confirmed: false,
        confirmations: 0,
        amountDivi: 0,
        outputIndex: -1,
        error: 'TXID de DIVI Mainnet inválido.',
      };
    }
    const minConf = params.minConfirmations ?? DIVI_MIN_DEPOSIT_CONFIRMATIONS;
    const rawTx = await this.network.getRawTransaction(cleanTxid);
    if (!rawTx) {
      return {
        verified: false,
        confirmed: false,
        confirmations: 0,
        amountDivi: 0,
        outputIndex: -1,
        error: 'Transacción no encontrada en DIVI Mainnet.',
      };
    }

    let matchedAmount = 0;
    let matchedVout = -1;
    for (const vout of rawTx.vout || []) {
      const addrs =
        vout.scriptPubKey?.addresses ||
        (vout.scriptPubKey?.address ? [vout.scriptPubKey.address] : []);
      if (addrs.includes(params.expectedRecipientAddress)) {
        matchedAmount += Number(vout.value) || 0;
        if (matchedVout < 0) matchedVout = vout.n;
      }
    }

    if (matchedVout < 0 || matchedAmount <= 0) {
      return {
        verified: false,
        confirmed: false,
        confirmations: Number(rawTx.confirmations) || 0,
        amountDivi: 0,
        outputIndex: -1,
        error: 'La transacción no tiene salida válida hacia la dirección esperada en DIVI Mainnet.',
      };
    }

    const confirmations = Math.max(0, Math.floor(Number(rawTx.confirmations) || 0));
    const amountDivi = Number(matchedAmount.toFixed(8));
    if (amountDivi + 1e-8 < params.minAmountDivi) {
      return {
        verified: false,
        confirmed: confirmations >= minConf,
        confirmations,
        amountDivi,
        outputIndex: matchedVout,
        error: `El monto enviado (${amountDivi} DIVI) es menor al esperado (${params.minAmountDivi} DIVI).`,
      };
    }

    if (confirmations < minConf) {
      return {
        verified: false,
        confirmed: false,
        confirmations,
        amountDivi,
        outputIndex: matchedVout,
        error: `Transacción aún en mempool (${confirmations}/${minConf} confirmaciones). No se acreditan fondos hasta confirmarse en bloque.`,
      };
    }

    return {
      verified: true,
      confirmed: true,
      confirmations,
      amountDivi,
      outputIndex: matchedVout,
    };
  }
}
