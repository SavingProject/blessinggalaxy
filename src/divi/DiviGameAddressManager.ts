import { sha256 } from '@noble/hashes/sha2.js';
import { ripemd160 } from '@noble/hashes/legacy.js';
import { createBase58check, hex } from '@scure/base';
import {
  DIVI_MAINNET_PUBKEY_ADDRESS_PREFIX,
  DIVI_MAINNET_SCRIPT_ADDRESS_PREFIX,
} from './types';

const base58check = createBase58check(sha256);

export interface DiviAddressValidationResult {
  valid: boolean;
  type?: 'p2pkh' | 'p2sh';
  versionByte?: number;
  hash160?: Uint8Array;
  scriptPubKey?: Uint8Array;
  scriptPubKeyHex?: string;
  error?: string;
}

/**
 * DiviGameAddressManager
 * Derives and strictly validates DIVI Mainnet Base58Check addresses (P2PKH 'D...' and P2SH).
 * Rejects Testnet, EVM (0x...), Bitcoin, or invalid checksum addresses.
 */
export class DiviGameAddressManager {
  static hash160(data: Uint8Array): Uint8Array {
    return ripemd160(sha256(data));
  }

  static publicKeyToDiviMainnetAddress(publicKey: Uint8Array): string {
    if (publicKey.length !== 33 && publicKey.length !== 65) {
      throw new Error('Invalid secp256k1 public key length for DIVI Mainnet address.');
    }
    const pubKeyHash = this.hash160(publicKey);
    const payload = new Uint8Array(21);
    payload[0] = DIVI_MAINNET_PUBKEY_ADDRESS_PREFIX;
    payload.set(pubKeyHash, 1);
    const address = base58check.encode(payload);
    if (!address.startsWith('D')) {
      throw new Error('Generated address failed DIVI Mainnet prefix verification.');
    }
    return address;
  }

  static buildP2pkhScriptPubKey(hash160Bytes: Uint8Array): Uint8Array {
    if (hash160Bytes.length !== 20) {
      throw new Error('Invalid hash160 length for P2PKH scriptPubKey.');
    }
    const script = new Uint8Array(25);
    script[0] = 0x76; // OP_DUP
    script[1] = 0xa9; // OP_HASH160
    script[2] = 0x14; // PUSH 20 bytes
    script.set(hash160Bytes, 3);
    script[23] = 0x88; // OP_EQUALVERIFY
    script[24] = 0xac; // OP_CHECKSIG
    return script;
  }

  static buildP2shScriptPubKey(hash160Bytes: Uint8Array): Uint8Array {
    if (hash160Bytes.length !== 20) {
      throw new Error('Invalid hash160 length for P2SH scriptPubKey.');
    }
    const script = new Uint8Array(23);
    script[0] = 0xa9; // OP_HASH160
    script[1] = 0x14; // PUSH 20 bytes
    script.set(hash160Bytes, 2);
    script[22] = 0x87; // OP_EQUAL
    return script;
  }

  static validateDiviMainnetAddress(address: string): DiviAddressValidationResult {
    const clean = String(address || '').trim();
    if (!clean || clean.length < 26 || clean.length > 36) {
      return {
        valid: false,
        error: 'Dirección DIVI inválida (longitud incorrecta).',
      };
    }
    if (clean.startsWith('0x') || clean.startsWith('0X')) {
      return {
        valid: false,
        error: 'No se permiten direcciones EVM (0x...) para operaciones nativas de DIVI Mainnet.',
      };
    }
    let decoded: Uint8Array;
    try {
      decoded = base58check.decode(clean);
    } catch {
      return {
        valid: false,
        error: 'Checksum Base58Check inválido para dirección DIVI Mainnet.',
      };
    }
    if (decoded.length !== 21) {
      return {
        valid: false,
        error: 'Payload de dirección DIVI inválido.',
      };
    }
    const versionByte = decoded[0];
    const hash160Bytes = decoded.slice(1);
    if (versionByte === DIVI_MAINNET_PUBKEY_ADDRESS_PREFIX) {
      const scriptPubKey = this.buildP2pkhScriptPubKey(hash160Bytes);
      return {
        valid: true,
        type: 'p2pkh',
        versionByte,
        hash160: hash160Bytes,
        scriptPubKey,
        scriptPubKeyHex: hex.encode(scriptPubKey),
      };
    }
    if (versionByte === DIVI_MAINNET_SCRIPT_ADDRESS_PREFIX) {
      const scriptPubKey = this.buildP2shScriptPubKey(hash160Bytes);
      return {
        valid: true,
        type: 'p2sh',
        versionByte,
        hash160: hash160Bytes,
        scriptPubKey,
        scriptPubKeyHex: hex.encode(scriptPubKey),
      };
    }
    return {
      valid: false,
      error: 'La dirección no pertenece a DIVI Mainnet (Testnet y otras redes no están permitidas).',
    };
  }

  static isValidDiviMainnetAddress(address: string): boolean {
    return this.validateDiviMainnetAddress(address).valid;
  }

  static addressToScriptPubKey(address: string): Uint8Array {
    const res = this.validateDiviMainnetAddress(address);
    if (!res.valid || !res.scriptPubKey) {
      throw new Error(res.error || 'Dirección DIVI Mainnet inválida.');
    }
    return res.scriptPubKey;
  }
}
