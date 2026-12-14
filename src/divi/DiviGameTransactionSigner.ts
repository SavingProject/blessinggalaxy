import * as secp from '@noble/secp256k1';
import { hex } from '@scure/base';
import { DiviSignedTransactionResult, satoshisToDivi } from './types';
import { DiviGameKeyManager } from './DiviGameKeyManager';
import { DiviGameAddressManager } from './DiviGameAddressManager';
import {
  concatBytes,
  DiviGameTransactionBuilder,
  DiviUnsignedTransaction,
  SIGHASH_ALL,
} from './DiviGameTransactionBuilder';

/**
 * Encodes a 32-byte big-endian unsigned integer into strict BIP66 DER INTEGER format
 * (strips leading 0x00 bytes, prepends 0x00 if MSB >= 0x80).
 */
function encodeDerInteger(bytes32: Uint8Array): Uint8Array {
  let start = 0;
  while (start < bytes32.length - 1 && bytes32[start] === 0x00) {
    start++;
  }
  const needsZeroPad = (bytes32[start] & 0x80) !== 0;
  const bodyLen = bytes32.length - start;
  const out = new Uint8Array(2 + (needsZeroPad ? 1 : 0) + bodyLen);
  out[0] = 0x02; // ASN.1 INTEGER tag
  out[1] = bodyLen + (needsZeroPad ? 1 : 0);
  let pos = 2;
  if (needsZeroPad) {
    out[pos++] = 0x00;
  }
  out.set(bytes32.slice(start), pos);
  return out;
}

/**
 * Encodes a 64-byte compact secp256k1 signature (r || s) into strict BIP66 DER bytes.
 */
export function compactSignatureToStrictDer(compactSig64: Uint8Array): Uint8Array {
  if (compactSig64.length !== 64) {
    throw new Error('Expected 64-byte compact ECDSA signature.');
  }
  const rDer = encodeDerInteger(compactSig64.slice(0, 32));
  const sDer = encodeDerInteger(compactSig64.slice(32, 64));
  const seqLen = rDer.length + sDer.length;
  const out = new Uint8Array(2 + seqLen);
  out[0] = 0x30; // ASN.1 SEQUENCE tag
  out[1] = seqLen;
  out.set(rDer, 2);
  out.set(sDer, 2 + rDer.length);
  return out;
}

function buildPushData(data: Uint8Array): Uint8Array {
  if (data.length < 0x4c) {
    const out = new Uint8Array(1 + data.length);
    out[0] = data.length;
    out.set(data, 1);
    return out;
  }
  if (data.length <= 0xff) {
    const out = new Uint8Array(2 + data.length);
    out[0] = 0x4c;
    out[1] = data.length;
    out.set(data, 2);
    return out;
  }
  throw new Error('Script push data too large for P2PKH scriptSig.');
}

/**
 * DiviGameTransactionSigner
 * Signs native DIVI Mainnet P2PKH transactions locally using the player's private key (WIF),
 * produces strict BIP66 DER + low-S signatures, verifies every signature before returning,
 * and wipes secret key buffers from memory immediately afterward.
 */
export class DiviGameTransactionSigner {
  static signTransactionWithWif(params: {
    unsignedTx: DiviUnsignedTransaction;
    wif: string;
    expectedSenderAddress: string;
  }): DiviSignedTransactionResult {
    const { privateKeyBytes, compressed } = DiviGameKeyManager.decodeWif(params.wif);
    try {
      const publicKeyBytes = secp.getPublicKey(privateKeyBytes, compressed);
      const derivedAddress = DiviGameAddressManager.publicKeyToDiviMainnetAddress(publicKeyBytes);
      if (derivedAddress !== params.expectedSenderAddress.trim()) {
        throw new Error(
          'La clave privada no coincide con la dirección de la wallet autenticada. Operación bloqueada.'
        );
      }
      const expectedScriptHex = hex
        .encode(DiviGameAddressManager.addressToScriptPubKey(derivedAddress))
        .toLowerCase();

      const scriptSigs: Uint8Array[] = [];
      for (let i = 0; i < params.unsignedTx.inputs.length; i++) {
        const inp = params.unsignedTx.inputs[i];
        if (inp.scriptPubKeyHex.toLowerCase() !== expectedScriptHex) {
          throw new Error(
            `El UTXO de entrada #${i} no pertenece a la dirección del jugador autenticado.`
          );
        }
        const sighash = DiviGameTransactionBuilder.computeLegacySighash(
          params.unsignedTx,
          i,
          SIGHASH_ALL
        );
        const compactSig = secp.sign(sighash, privateKeyBytes, {
          prehash: false,
          lowS: true,
        });
        const verified = secp.verify(compactSig, sighash, publicKeyBytes, {
          prehash: false,
        });
        if (!verified) {
          throw new Error(`Fallo en verificación criptográfica de la firma en entrada #${i}.`);
        }

        const derSig = compactSignatureToStrictDer(compactSig);
        const derWithHashType = new Uint8Array(derSig.length + 1);
        derWithHashType.set(derSig, 0);
        derWithHashType[derSig.length] = SIGHASH_ALL;

        const scriptSig = concatBytes([
          buildPushData(derWithHashType),
          buildPushData(publicKeyBytes),
        ]);
        scriptSigs.push(scriptSig);
      }

      const rawTxBytes = DiviGameTransactionBuilder.serializeTransactionWithScripts(
        params.unsignedTx,
        scriptSigs
      );
      const txid = DiviGameTransactionBuilder.computeTxidFromRawBytes(rawTxBytes);
      const rawTxHex = hex.encode(rawTxBytes);

      if (!this.verifySignedTransactionStructure(rawTxHex)) {
        throw new Error('La transacción DIVI firmada no pasó la validación estructural.');
      }

      return {
        rawTxHex,
        txid,
        sendSatoshis: params.unsignedTx.outputs[0]?.satoshis || 0,
        feeSatoshis: params.unsignedTx.feeSatoshis,
        feeDivi: satoshisToDivi(params.unsignedTx.feeSatoshis),
        changeSatoshis: params.unsignedTx.changeSatoshis,
        inputCount: params.unsignedTx.inputs.length,
        outputCount: params.unsignedTx.outputs.length,
        sizeBytes: rawTxBytes.length,
        spentOutpoints: params.unsignedTx.inputs.map((inp) => ({
          txid: inp.txid,
          vout: inp.vout,
        })),
      };
    } finally {
      DiviGameKeyManager.wipeSensitiveBytes(privateKeyBytes);
    }
  }

  static verifySignedTransactionStructure(rawTxHex: string): boolean {
    const clean = String(rawTxHex || '').trim().toLowerCase();
    if (!/^[0-9a-f]+$/.test(clean) || clean.length % 2 !== 0 || clean.length < 120) {
      return false;
    }
    try {
      const bytes = hex.decode(clean);
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const version = view.getUint32(0, true);
      if (version < 1 || version > 4) return false;
      const inCount = bytes[4];
      if (inCount < 1) return false;
      return true;
    } catch {
      return false;
    }
  }
}
