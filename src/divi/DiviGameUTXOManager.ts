import {
  DIVI_DEFAULT_FEE_RATE_SAT_PER_BYTE,
  DIVI_DUST_THRESHOLD_SATS,
  DIVI_MIN_DEPOSIT_CONFIRMATIONS,
  DIVI_MIN_RELAY_FEE_SATS,
  DiviUtxo,
} from './types';
import { DiviGameNetworkProvider } from './DiviGameNetworkProvider';
import { DiviGameAddressManager } from './DiviGameAddressManager';

export interface DiviUtxoSelectionResult {
  selectedUtxos: DiviUtxo[];
  totalInputSatoshis: number;
  sendSatoshis: number;
  feeSatoshis: number;
  changeSatoshis: number;
  estimatedBytes: number;
}

/**
 * DiviGameUTXOManager
 * Fetches confirmed spendable UTXOs via IronDivi address indexer, prevents double-spending
 * by tracking recently spent outpoints in-flight, and performs fee-aware coin selection.
 */
export class DiviGameUTXOManager {
  private readonly spentOutpointsCache = new Map<string, number>();
  private readonly SPENT_LOCK_TTL_MS = 3 * 60 * 1000; // 3 minutes anti-double-spend lock

  constructor(private readonly network: DiviGameNetworkProvider) {}

  private pruneExpiredLocks(nowMs = Date.now()): void {
    for (const [key, expiresAt] of this.spentOutpointsCache.entries()) {
      if (nowMs >= expiresAt) {
        this.spentOutpointsCache.delete(key);
      }
    }
  }

  markUtxosAsSpentInFlight(utxos: ReadonlyArray<{ txid: string; vout: number }>): void {
    const expiresAt = Date.now() + this.SPENT_LOCK_TTL_MS;
    for (const u of utxos) {
      this.spentOutpointsCache.set(`${u.txid}:${u.vout}`, expiresAt);
    }
  }

  async getSpendableUtxos(
    address: string,
    minConfirmations: number = DIVI_MIN_DEPOSIT_CONFIRMATIONS
  ): Promise<DiviUtxo[]> {
    if (!DiviGameAddressManager.isValidDiviMainnetAddress(address)) {
      throw new Error('Dirección DIVI Mainnet inválida para consultar UTXOs.');
    }
    this.pruneExpiredLocks();
    const [rawUtxos, blockCount] = await Promise.all([
      this.network.getAddressUtxos(address),
      this.network.getBlockCount(),
    ]);

    const result: DiviUtxo[] = [];
    for (const u of rawUtxos) {
      const outpointKey = `${u.txid}:${u.outputIndex}`;
      if (this.spentOutpointsCache.has(outpointKey)) continue;
      const confirmations = u.height > 0 && blockCount >= u.height ? blockCount - u.height + 1 : 0;
      if (confirmations < minConfirmations) continue;
      if (u.satoshis <= 0) continue;
      result.push({
        txid: u.txid,
        vout: u.outputIndex,
        address: u.address || address,
        scriptPubKey: u.script,
        satoshis: Math.round(Number(u.satoshis)),
        height: Number(u.height) || 0,
        confirmations,
      });
    }
    // Sort largest first to minimize input count and fees
    return result.sort((a, b) => b.satoshis - a.satoshis);
  }

  static estimateTxSizeBytes(inputCount: number, outputCount: number): number {
    // Legacy P2PKH tx: 4 (version) + 1 (inCount) + 148*in + 1 (outCount) + 34*out + 4 (locktime)
    return 10 + inputCount * 148 + outputCount * 34;
  }

  static calculateFeeSatoshis(
    inputCount: number,
    outputCount: number,
    feeRateSatPerByte: number = DIVI_DEFAULT_FEE_RATE_SAT_PER_BYTE
  ): number {
    const bytes = this.estimateTxSizeBytes(inputCount, outputCount);
    return Math.max(DIVI_MIN_RELAY_FEE_SATS, Math.ceil(bytes * feeRateSatPerByte));
  }

  static selectUtxosForAmount(params: {
    utxos: ReadonlyArray<DiviUtxo>;
    amountSatoshis: number;
    feeRateSatPerByte?: number;
    customFeeSatoshis?: number;
  }): DiviUtxoSelectionResult {
    const sendSatoshis = Math.round(params.amountSatoshis);
    if (!Number.isFinite(sendSatoshis) || sendSatoshis < DIVI_DUST_THRESHOLD_SATS) {
      throw new Error('El monto mínimo de envío en DIVI Mainnet es 0.0001 DIVI.');
    }
    const feeRate = params.feeRateSatPerByte ?? DIVI_DEFAULT_FEE_RATE_SAT_PER_BYTE;
    const sorted = [...params.utxos].filter((u) => u.satoshis > 0).sort((a, b) => b.satoshis - a.satoshis);
    if (sorted.length === 0) {
      throw new Error('No hay entradas UTXO confirmadas disponibles en tu wallet DIVI.');
    }

    const selected: DiviUtxo[] = [];
    let totalIn = 0;

    for (const utxo of sorted) {
      selected.push(utxo);
      totalIn += utxo.satoshis;

      const feeWithChange =
        typeof params.customFeeSatoshis === 'number' && params.customFeeSatoshis > 0
          ? Math.max(DIVI_MIN_RELAY_FEE_SATS, Math.round(params.customFeeSatoshis))
          : this.calculateFeeSatoshis(selected.length, 2, feeRate);

      const feeWithoutChange =
        typeof params.customFeeSatoshis === 'number' && params.customFeeSatoshis > 0
          ? Math.max(DIVI_MIN_RELAY_FEE_SATS, Math.round(params.customFeeSatoshis))
          : this.calculateFeeSatoshis(selected.length, 1, feeRate);

      if (totalIn >= sendSatoshis + feeWithChange) {
        const rawChange = totalIn - sendSatoshis - feeWithChange;
        if (rawChange >= DIVI_DUST_THRESHOLD_SATS) {
          return {
            selectedUtxos: selected,
            totalInputSatoshis: totalIn,
            sendSatoshis,
            feeSatoshis: feeWithChange,
            changeSatoshis: rawChange,
            estimatedBytes: this.estimateTxSizeBytes(selected.length, 2),
          };
        }
        // Absorb sub-dust remainder into network fee
        return {
          selectedUtxos: selected,
          totalInputSatoshis: totalIn,
          sendSatoshis,
          feeSatoshis: totalIn - sendSatoshis,
          changeSatoshis: 0,
          estimatedBytes: this.estimateTxSizeBytes(selected.length, 1),
        };
      }

      if (totalIn >= sendSatoshis + feeWithoutChange) {
        return {
          selectedUtxos: selected,
          totalInputSatoshis: totalIn,
          sendSatoshis,
          feeSatoshis: totalIn - sendSatoshis,
          changeSatoshis: 0,
          estimatedBytes: this.estimateTxSizeBytes(selected.length, 1),
        };
      }
    }

    const needed =
      sendSatoshis + this.calculateFeeSatoshis(selected.length, 2, feeRate);
    throw new Error(
      `Saldo DIVI confirmado insuficiente para cubrir monto + comisión de red (disponible: ${(
        totalIn / 1e8
      ).toFixed(8)} DIVI, necesario aprox.: ${(needed / 1e8).toFixed(8)} DIVI).`
    );
  }
}
