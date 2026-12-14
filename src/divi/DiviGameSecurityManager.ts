import { scryptAsync } from '@noble/hashes/scrypt.js';
import { hex, utf8 } from '@scure/base';
import { DecryptedDiviWalletSecret, EncryptedDiviWalletPayload } from './types';
import { DiviGameKeyManager } from './DiviGameKeyManager';
import { DiviGameAddressManager } from './DiviGameAddressManager';

const SCRYPT_PARAMS = {
  N: 16384, // 2^14 memory-hard cost
  r: 8,
  p: 1,
  dkLen: 32, // 256-bit AES key
};

function getWebCrypto(): Crypto {
  if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle) {
    return globalThis.crypto;
  }
  throw new Error('WebCrypto API (AES-256-GCM) no está disponible en este entorno.');
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

/**
 * DiviGameSecurityManager
 * End-to-end client-side AES-256-GCM encryption + memory-hard scrypt KDF.
 * The server never sees the player's wallet password, private key, WIF, or mnemonic phrase.
 */
export class DiviGameSecurityManager {
  static validateWalletPasswordStrength(password: string): { valid: boolean; error?: string } {
    const clean = String(password || '');
    if (clean.length < 6) {
      return {
        valid: false,
        error: 'La contraseña de tu Wallet DIVI debe tener al menos 6 caracteres.',
      };
    }
    return { valid: true };
  }

  static async deriveEncryptionKeyBytes(
    password: string,
    salt: Uint8Array,
    params = SCRYPT_PARAMS
  ): Promise<Uint8Array> {
    const passwordBytes = utf8.decode(password);
    try {
      return await scryptAsync(passwordBytes, salt, {
        N: params.N,
        r: params.r,
        p: params.p,
        dkLen: params.dkLen,
      });
    } finally {
      passwordBytes.fill(0);
    }
  }

  static async encryptWalletSecret(
    secret: DecryptedDiviWalletSecret,
    password: string
  ): Promise<EncryptedDiviWalletPayload> {
    const pwdCheck = this.validateWalletPasswordStrength(password);
    if (!pwdCheck.valid) {
      throw new Error(pwdCheck.error);
    }
    if (!DiviGameAddressManager.isValidDiviMainnetAddress(secret.address)) {
      throw new Error('No se puede cifrar una wallet sin dirección válida de DIVI Mainnet.');
    }
    // Verify WIF actually matches address before encrypting
    const recovered = DiviGameKeyManager.recoverFromWif(secret.wif);
    DiviGameKeyManager.wipeSensitiveBytes(recovered.privateKeyBytes);
    if (recovered.address !== secret.address) {
      throw new Error('Inconsistencia criptográfica entre clave privada WIF y dirección DIVI.');
    }

    const webCrypto = getWebCrypto();
    const salt = new Uint8Array(16);
    const iv = new Uint8Array(12);
    webCrypto.getRandomValues(salt);
    webCrypto.getRandomValues(iv);

    const keyBytes = await this.deriveEncryptionKeyBytes(password, salt, SCRYPT_PARAMS);
    const plaintextBytes = utf8.decode(
      JSON.stringify({
        wif: secret.wif,
        mnemonic: secret.mnemonic || null,
        address: secret.address,
        derivationPath: secret.derivationPath,
      })
    );

    try {
      const cryptoKey = await webCrypto.subtle.importKey(
        'raw',
        toArrayBuffer(keyBytes),
        { name: 'AES-GCM' },
        false,
        ['encrypt']
      );
      const encryptedBuf = await webCrypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: toArrayBuffer(iv),
          additionalData: toArrayBuffer(utf8.decode(`divi-mainnet-e2ee:${secret.address}`)),
        },
        cryptoKey,
        toArrayBuffer(plaintextBytes)
      );
      return {
        version: 1,
        algorithm: 'AES-256-GCM',
        kdf: 'scrypt',
        kdfParams: { ...SCRYPT_PARAMS },
        saltHex: hex.encode(salt),
        ivHex: hex.encode(iv),
        ciphertextHex: hex.encode(new Uint8Array(encryptedBuf)),
        address: secret.address,
        derivationPath: secret.derivationPath,
        createdAt: Date.now(),
      };
    } finally {
      keyBytes.fill(0);
      plaintextBytes.fill(0);
    }
  }

  static async decryptWalletSecret(
    payload: EncryptedDiviWalletPayload,
    password: string
  ): Promise<DecryptedDiviWalletSecret> {
    if (
      !payload ||
      payload.version !== 1 ||
      payload.algorithm !== 'AES-256-GCM' ||
      payload.kdf !== 'scrypt' ||
      !payload.saltHex ||
      !payload.ivHex ||
      !payload.ciphertextHex
    ) {
      throw new Error('Estructura de bóveda cifrada DIVI inválida.');
    }
    const webCrypto = getWebCrypto();
    const salt = hex.decode(payload.saltHex);
    const iv = hex.decode(payload.ivHex);
    const ciphertext = hex.decode(payload.ciphertextHex);
    const keyBytes = await this.deriveEncryptionKeyBytes(
      password,
      salt,
      payload.kdfParams || SCRYPT_PARAMS
    );

    let decryptedBytes: Uint8Array | null = null;
    try {
      const cryptoKey = await webCrypto.subtle.importKey(
        'raw',
        toArrayBuffer(keyBytes),
        { name: 'AES-GCM' },
        false,
        ['decrypt']
      );
      const decryptedBuf = await webCrypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: toArrayBuffer(iv),
          additionalData: toArrayBuffer(utf8.decode(`divi-mainnet-e2ee:${payload.address}`)),
        },
        cryptoKey,
        toArrayBuffer(ciphertext)
      );
      decryptedBytes = new Uint8Array(decryptedBuf);
      const parsed = JSON.parse(utf8.encode(decryptedBytes)) as DecryptedDiviWalletSecret;
      if (!parsed.wif || !parsed.address) {
        throw new Error('Datos descifrados de wallet incompletos.');
      }
      return parsed;
    } catch {
      throw new Error('Contraseña de Wallet DIVI incorrecta o bóveda dañada.');
    } finally {
      keyBytes.fill(0);
      if (decryptedBytes) decryptedBytes.fill(0);
    }
  }

  /**
   * Runtime guard verifying that no plaintext WIF private key or BIP39 seed phrase
   * is ever included in payloads sent to the server or stored in the database.
   */
  static containsUnencryptedPrivateMaterial(obj: unknown): boolean {
    if (!obj) return false;
    let serialized = '';
    try {
      serialized = typeof obj === 'string' ? obj : JSON.stringify(obj);
    } catch {
      return false;
    }
    // Check forbidden secret field names
    if (/"(wif|privateKey|private_key|mnemonic|seedPhrase|seed_phrase|walletPassword|secretKey)"\s*:/i.test(serialized)) {
      return true;
    }
    // Check DIVI Mainnet compressed WIF pattern (52 chars starting with Y or X)
    const tokens = serialized.match(/[1-9A-HJ-NP-Za-km-z]{51,52}/g) || [];
    for (const candidate of tokens) {
      if (candidate.startsWith('Y') || candidate.startsWith('X') || candidate.startsWith('8')) {
        try {
          const decoded = DiviGameKeyManager.decodeWif(candidate);
          DiviGameKeyManager.wipeSensitiveBytes(decoded.privateKeyBytes);
          return true;
        } catch {
          // Not a valid DIVI WIF
        }
      }
    }
    return false;
  }

  static assertNoPrivateKeyLeak(payload: unknown): void {
    if (this.containsUnencryptedPrivateMaterial(payload)) {
      throw new Error(
        'Bloqueado por seguridad: se detectó material de clave privada o frase semilla sin cifrar en el tráfico de red.'
      );
    }
  }
}
