import * as secp from '@noble/secp256k1';
import { sha256 } from '@noble/hashes/sha2.js';
import { hmac } from '@noble/hashes/hmac.js';
import { createBase58check } from '@scure/base';
import { generateMnemonic, mnemonicToSeedSync, validateMnemonic } from '@scure/bip39';
import { wordlist as englishWordlist } from '@scure/bip39/wordlists/english.js';
import { HDKey } from '@scure/bip32';
import { DIVI_BIP44_DERIVATION_PATH, DIVI_MAINNET_WIF_PREFIX } from './types';
import { DiviGameAddressManager } from './DiviGameAddressManager';

// Wire pure-JS SHA-256 & HMAC-SHA256 for @noble/secp256k1 v3 synchronous operations
secp.hashes.sha256 = (msg: Uint8Array): Uint8Array<ArrayBuffer> => Uint8Array.from(sha256(msg));
secp.hashes.hmacSha256 = (key: Uint8Array, ...msgs: Uint8Array[]): Uint8Array<ArrayBuffer> => {
  const totalLen = msgs.reduce((acc, m) => acc + m.length, 0);
  const combined = new Uint8Array(totalLen);
  let offset = 0;
  for (const m of msgs) {
    combined.set(m, offset);
    offset += m.length;
  }
  return Uint8Array.from(hmac(sha256, key, combined));
};

const base58check = createBase58check(sha256);

export interface GeneratedDiviKeyMaterial {
  mnemonic: string | null;
  derivationPath: string;
  privateKeyBytes: Uint8Array;
  publicKeyBytes: Uint8Array;
  wif: string;
  address: string;
  compressed: boolean;
}

/**
 * DiviGameKeyManager
 * Non-custodial cryptographic key generator & recovery manager for DIVI Mainnet.
 * Generates 128-bit CSPRNG BIP39 mnemonics, derives BIP44 m/44'/301'/0'/0/0 keys,
 * encodes/decodes DIVI Mainnet WIF (prefix 0xd4), and wipes secret buffers from memory.
 */
export class DiviGameKeyManager {
  static encodeWif(privateKeyBytes: Uint8Array, compressed: boolean = true): string {
    if (privateKeyBytes.length !== 32) {
      throw new Error('Private key must be exactly 32 bytes.');
    }
    const payload = new Uint8Array(compressed ? 34 : 33);
    payload[0] = DIVI_MAINNET_WIF_PREFIX;
    payload.set(privateKeyBytes, 1);
    if (compressed) {
      payload[33] = 0x01;
    }
    try {
      return base58check.encode(payload);
    } finally {
      payload.fill(0);
    }
  }

  static decodeWif(wif: string): { privateKeyBytes: Uint8Array; compressed: boolean } {
    const clean = String(wif || '').trim();
    if (!clean) {
      throw new Error('Clave privada WIF vacía.');
    }
    let decoded: Uint8Array;
    try {
      decoded = base58check.decode(clean);
    } catch {
      throw new Error('Clave privada WIF inválida (checksum Base58Check incorrecto).');
    }
    try {
      if (decoded[0] !== DIVI_MAINNET_WIF_PREFIX) {
        throw new Error('La clave privada WIF no corresponde a DIVI Mainnet.');
      }
      if (decoded.length === 34 && decoded[33] === 0x01) {
        return {
          privateKeyBytes: new Uint8Array(decoded.slice(1, 33)),
          compressed: true,
        };
      }
      if (decoded.length === 33) {
        return {
          privateKeyBytes: new Uint8Array(decoded.slice(1, 33)),
          compressed: false,
        };
      }
      throw new Error('Formato de clave privada WIF inválido.');
    } finally {
      decoded.fill(0);
    }
  }

  static generateNewWalletMaterial(
    derivationPath: string = DIVI_BIP44_DERIVATION_PATH
  ): GeneratedDiviKeyMaterial {
    const mnemonic = generateMnemonic(englishWordlist, 128);
    return this.recoverFromMnemonic(mnemonic, derivationPath);
  }

  static recoverFromMnemonic(
    mnemonic: string,
    derivationPath: string = DIVI_BIP44_DERIVATION_PATH
  ): GeneratedDiviKeyMaterial {
    const normalizedMnemonic = String(mnemonic || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
    if (!validateMnemonic(normalizedMnemonic, englishWordlist)) {
      throw new Error('Frase semilla BIP39 inválida. Verifica las palabras e inténtalo de nuevo.');
    }
    const seed = mnemonicToSeedSync(normalizedMnemonic);
    try {
      const root = HDKey.fromMasterSeed(seed);
      const child = root.derive(derivationPath);
      if (!child.privateKey) {
        throw new Error('No se pudo derivar la clave privada BIP44 para DIVI Mainnet.');
      }
      const privateKeyBytes = new Uint8Array(child.privateKey);
      const publicKeyBytes = secp.getPublicKey(privateKeyBytes, true);
      const address = DiviGameAddressManager.publicKeyToDiviMainnetAddress(publicKeyBytes);
      const validation = DiviGameAddressManager.validateDiviMainnetAddress(address);
      if (!validation.valid) {
        this.wipeSensitiveBytes(privateKeyBytes);
        throw new Error('La dirección derivada no pasó la verificación de DIVI Mainnet.');
      }
      const wif = this.encodeWif(privateKeyBytes, true);
      return {
        mnemonic: normalizedMnemonic,
        derivationPath,
        privateKeyBytes,
        publicKeyBytes,
        wif,
        address,
        compressed: true,
      };
    } finally {
      seed.fill(0);
    }
  }

  static recoverFromWif(wif: string): GeneratedDiviKeyMaterial {
    const { privateKeyBytes, compressed } = this.decodeWif(wif);
    const publicKeyBytes = secp.getPublicKey(privateKeyBytes, compressed);
    const address = DiviGameAddressManager.publicKeyToDiviMainnetAddress(publicKeyBytes);
    const validation = DiviGameAddressManager.validateDiviMainnetAddress(address);
    if (!validation.valid) {
      this.wipeSensitiveBytes(privateKeyBytes);
      throw new Error('La clave privada no genera una dirección válida de DIVI Mainnet.');
    }
    return {
      mnemonic: null,
      derivationPath: 'imported-wif',
      privateKeyBytes,
      publicKeyBytes,
      wif: this.encodeWif(privateKeyBytes, compressed),
      address,
      compressed,
    };
  }

  static wipeSensitiveBytes(...buffers: Array<Uint8Array | null | undefined>): void {
    for (const buf of buffers) {
      if (buf && buf instanceof Uint8Array) {
        buf.fill(0);
      }
    }
  }
}
