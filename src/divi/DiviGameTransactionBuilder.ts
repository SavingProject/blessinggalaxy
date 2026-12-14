import { sha256 } from '@noble/hashes/sha2.js';
import { hex } from '@scure/base';
import { DiviUtxo } from './types';
import { DiviGameAddressManager } from './DiviGameAddressManager';

export const SIGHASH_ALL = 0x01;
export const DIVI_TX_VERSION = 1;
export const DIVI_DEFAULT_SEQUENCE = 0xffffffff;

export interface DiviTxInputDraft {
  txid: string;
  vout: number;
  scriptPubKeyHex: string;
  satoshis: number;
  sequence?: number;
}

export interface DiviTxOutputDraft {
  address: string;
  scriptPubKey: Uint8Array;
  satoshis: number;
}

export interface DiviUnsignedTransaction {
  version: number;
  inputs: DiviTxInputDraft[];
  outputs: DiviTxOutputDraft[];
  locktime: number;
  feeSatoshis: number;
  changeSatoshis: number;
}

export function writeUint32LE(value: number): Uint8Array {
  const buf = new Uint8Array(4);
  const view = new DataView(buf.buffer);
  view.setUint32(0, value >>> 0, true);
  return buf;
}

export function writeUint64LE(value: number): Uint8Array {
  const big = BigInt(Math.round(value));
  if (big < 0n) throw new Error('Negative satoshi amount in tx output.');
  const buf = new Uint8Array(8);
  const view = new DataView(buf.buffer);
  view.setBigUint64(0, big, true);
  return buf;
}

export function encodeVarInt(n: number): Uint8Array {
  if (n < 0xfd) {
    return new Uint8Array([n]);
  }
  if (n <= 0xffff) {
    const buf = new Uint8Array(3);
    buf[0] = 0xfd;
    new DataView(buf.buffer).setUint16(1, n, true);
    return buf;
  }
  if (n <= 0xffffffff) {
    const buf = new Uint8Array(5);
    buf[0] = 0xfe;
    new DataView(buf.buffer).setUint32(1, n, true);
    return buf;
  }
  throw new Error('VarInt overflow.');
}

export function concatBytes(chunks: ReadonlyArray<Uint8Array>): Uint8Array {
  const total = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

export function reverseBytes(bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[i] = bytes[bytes.length - 1 - i];
  }
  return out;
}

export function doubleSha256(bytes: Uint8Array): Uint8Array {
  return sha256(sha256(bytes));
}

/**
 * DiviGameTransactionBuilder
 * Constructs native DIVI Mainnet UTXO legacy transactions (P2PKH / P2SH outputs),
 * computes exact SIGHASH_ALL preimages, and serializes final raw transactions + TXIDs.
 * Zero ethers.js / EVM code — 100% native DIVI blockchain protocol.
 */
export class DiviGameTransactionBuilder {
  static buildUnsignedTransaction(params: {
    selectedUtxos: ReadonlyArray<DiviUtxo>;
    recipientAddress: string;
    sendSatoshis: number;
    changeAddress: string;
    changeSatoshis: number;
    feeSatoshis: number;
  }): DiviUnsignedTransaction {
    if (!params.selectedUtxos || params.selectedUtxos.length === 0) {
      throw new Error('Se requiere al menos un UTXO para construir la transacción DIVI.');
    }
    const recipScript = DiviGameAddressManager.addressToScriptPubKey(params.recipientAddress);
    const outputs: DiviTxOutputDraft[] = [
      {
        address: params.recipientAddress.trim(),
        scriptPubKey: recipScript,
        satoshis: Math.round(params.sendSatoshis),
      },
    ];
    if (params.changeSatoshis > 0) {
      const changeScript = DiviGameAddressManager.addressToScriptPubKey(params.changeAddress);
      outputs.push({
        address: params.changeAddress.trim(),
        scriptPubKey: changeScript,
        satoshis: Math.round(params.changeSatoshis),
      });
    }

    const inputs: DiviTxInputDraft[] = params.selectedUtxos.map((u) => {
      if (!/^[0-9a-f]{64}$/i.test(u.txid)) {
        throw new Error(`TXID de UTXO inválido: ${u.txid}`);
      }
      const scriptHex =
        u.scriptPubKey && u.scriptPubKey.length >= 40
          ? u.scriptPubKey
          : hex.encode(DiviGameAddressManager.addressToScriptPubKey(u.address));
      return {
        txid: u.txid.toLowerCase(),
        vout: u.vout,
        scriptPubKeyHex: scriptHex.toLowerCase(),
        satoshis: Math.round(u.satoshis),
        sequence: DIVI_DEFAULT_SEQUENCE,
      };
    });

    // Strict value conservation verification (inputs === outputs + fee)
    const totalIn = inputs.reduce((a, i) => a + i.satoshis, 0);
    const totalOut = outputs.reduce((a, o) => a + o.satoshis, 0);
    if (totalIn !== totalOut + Math.round(params.feeSatoshis)) {
      throw new Error('Error de conservación de fondos al construir la transacción DIVI.');
    }

    return {
      version: DIVI_TX_VERSION,
      inputs,
      outputs,
      locktime: 0,
      feeSatoshis: Math.round(params.feeSatoshis),
      changeSatoshis: Math.round(params.changeSatoshis),
    };
  }

  static serializeTransactionWithScripts(
    tx: DiviUnsignedTransaction,
    scriptSigs: ReadonlyArray<Uint8Array>
  ): Uint8Array {
    if (scriptSigs.length !== tx.inputs.length) {
      throw new Error('Cantidad de scriptSig no coincide con las entradas de la transacción.');
    }
    const parts: Uint8Array[] = [];
    parts.push(writeUint32LE(tx.version));
    parts.push(encodeVarInt(tx.inputs.length));

    for (let i = 0; i < tx.inputs.length; i++) {
      const inp = tx.inputs[i];
      const txidBytesLE = reverseBytes(hex.decode(inp.txid));
      parts.push(txidBytesLE);
      parts.push(writeUint32LE(inp.vout));
      const script = scriptSigs[i];
      parts.push(encodeVarInt(script.length));
      if (script.length > 0) parts.push(script);
      parts.push(writeUint32LE(inp.sequence ?? DIVI_DEFAULT_SEQUENCE));
    }

    parts.push(encodeVarInt(tx.outputs.length));
    for (const out of tx.outputs) {
      parts.push(writeUint64LE(out.satoshis));
      parts.push(encodeVarInt(out.scriptPubKey.length));
      parts.push(out.scriptPubKey);
    }

    parts.push(writeUint32LE(tx.locktime));
    return concatBytes(parts);
  }

  static computeLegacySighash(
    tx: DiviUnsignedTransaction,
    inputIndex: number,
    sighashType: number = SIGHASH_ALL
  ): Uint8Array {
    if (inputIndex < 0 || inputIndex >= tx.inputs.length) {
      throw new Error('Índice de entrada fuera de rango para sighash.');
    }
    const scriptSigs = tx.inputs.map((inp, idx) =>
      idx === inputIndex ? hex.decode(inp.scriptPubKeyHex) : new Uint8Array(0)
    );
    const serialized = this.serializeTransactionWithScripts(tx, scriptSigs);
    const preimage = concatBytes([serialized, writeUint32LE(sighashType)]);
    return doubleSha256(preimage);
  }

  static computeTxidFromRawBytes(rawTxBytes: Uint8Array): string {
    return hex.encode(reverseBytes(doubleSha256(rawTxBytes)));
  }
}
