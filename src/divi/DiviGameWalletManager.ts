import {
  DecryptedDiviWalletSecret,
  DIVI_BIP44_DERIVATION_PATH,
  DIVI_DEFAULT_FEE_RATE_SAT_PER_BYTE,
  DIVI_WALLET_AUTO_LOCK_MS,
  DiviSignedTransactionResult,
  diviToSatoshis,
  DiviUtxo,
  EncryptedDiviWalletPayload,
} from './types';
import { DiviGameAddressManager } from './DiviGameAddressManager';
import { DiviGameKeyManager } from './DiviGameKeyManager';
import { DiviGameSecurityManager } from './DiviGameSecurityManager';
import { DiviGameUTXOManager } from './DiviGameUTXOManager';
import { DiviGameTransactionBuilder } from './DiviGameTransactionBuilder';
import { DiviGameTransactionSigner } from './DiviGameTransactionSigner';

export interface CreatedNonCustodialDiviWallet {
  publicAddress: string;
  derivationPath: string;
  encryptedWalletData: EncryptedDiviWalletPayload;
  /** Returned ONLY locally in the user's browser session so they can back up their seed phrase immediately; NEVER sent to server */
  localMnemonicPreview: string | null;
}

/**
 * DiviGameWalletManager
 * Browser-side / non-custodial orchestrator for DIVI Mainnet player wallets.
 * - Generates private keys & BIP39 mnemonics strictly locally (never sent to server).
 * - Encrypts keys E2EE with AES-256-GCM + scrypt using the player's individual wallet password.
 * - Signs native DIVI transactions locally in memory and wipes secret buffers immediately.
 * - Supports automatic memory lock after inactivity.
 */
export class DiviGameWalletManager {
  private unlockedSecret: DecryptedDiviWalletSecret | null = null;
  private unlockExpiresAt: number = 0;

  isUnlocked(nowMs = Date.now()): boolean {
    if (!this.unlockedSecret) return false;
    if (nowMs >= this.unlockExpiresAt) {
      this.lock();
      return false;
    }
    return true;
  }

  lock(): void {
    if (this.unlockedSecret) {
      this.unlockedSecret.wif = '';
      this.unlockedSecret.mnemonic = null;
      this.unlockedSecret = null;
    }
    this.unlockExpiresAt = 0;
  }

  touchActivity(nowMs = Date.now()): void {
    if (this.unlockedSecret) {
      this.unlockExpiresAt = nowMs + DIVI_WALLET_AUTO_LOCK_MS;
    }
  }

  /**
   * Generates a brand-new exclusive DIVI Mainnet wallet locally on the player's device
   * and returns the E2EE encrypted blob ready to associate with the player's account.
   */
  async createNewNonCustodialWallet(
    walletPassword: string,
    derivationPath: string = DIVI_BIP44_DERIVATION_PATH
  ): Promise<CreatedNonCustodialDiviWallet> {
    const material = DiviGameKeyManager.generateNewWalletMaterial(derivationPath);
    try {
      const secret: DecryptedDiviWalletSecret = {
        wif: material.wif,
        mnemonic: material.mnemonic,
        address: material.address,
        derivationPath: material.derivationPath,
      };
      const encryptedWalletData = await DiviGameSecurityManager.encryptWalletSecret(
        secret,
        walletPassword
      );
      // Verify server-bound payload contains ZERO unencrypted private material
      DiviGameSecurityManager.assertNoPrivateKeyLeak({
        public_address: material.address,
        derivation_path: material.derivationPath,
        encrypted_wallet_data: encryptedWalletData,
      });

      this.unlockedSecret = { ...secret };
      this.unlockExpiresAt = Date.now() + DIVI_WALLET_AUTO_LOCK_MS;

      return {
        publicAddress: material.address,
        derivationPath: material.derivationPath,
        encryptedWalletData,
        localMnemonicPreview: material.mnemonic,
      };
    } finally {
      DiviGameKeyManager.wipeSensitiveBytes(material.privateKeyBytes);
    }
  }

  /**
   * Recovers a DIVI Mainnet wallet from a 12/24-word BIP39 seed phrase OR a DIVI Mainnet WIF private key,
   * encrypts it E2EE with the player's chosen wallet password, and prepares it for safe storage.
   */
  async recoverNonCustodialWallet(params: {
    mnemonicOrWif: string;
    walletPassword: string;
    derivationPath?: string;
  }): Promise<CreatedNonCustodialDiviWallet> {
    const cleanInput = String(params.mnemonicOrWif || '').trim();
    if (!cleanInput) {
      throw new Error('Ingresa una frase semilla BIP39 o una clave privada WIF de DIVI Mainnet.');
    }
    const looksLikeMnemonic = cleanInput.includes(' ');
    const material = looksLikeMnemonic
      ? DiviGameKeyManager.recoverFromMnemonic(
          cleanInput,
          params.derivationPath || DIVI_BIP44_DERIVATION_PATH
        )
      : DiviGameKeyManager.recoverFromWif(cleanInput);

    try {
      const secret: DecryptedDiviWalletSecret = {
        wif: material.wif,
        mnemonic: material.mnemonic,
        address: material.address,
        derivationPath: material.derivationPath,
      };
      const encryptedWalletData = await DiviGameSecurityManager.encryptWalletSecret(
        secret,
        params.walletPassword
      );
      DiviGameSecurityManager.assertNoPrivateKeyLeak({
        public_address: material.address,
        derivation_path: material.derivationPath,
        encrypted_wallet_data: encryptedWalletData,
      });

      this.unlockedSecret = { ...secret };
      this.unlockExpiresAt = Date.now() + DIVI_WALLET_AUTO_LOCK_MS;

      return {
        publicAddress: material.address,
        derivationPath: material.derivationPath,
        encryptedWalletData,
        localMnemonicPreview: material.mnemonic,
      };
    } finally {
      DiviGameKeyManager.wipeSensitiveBytes(material.privateKeyBytes);
    }
  }

  /**
   * Unlocks the player's E2EE vault locally with their wallet password.
   */
  async unlockWithPassword(
    encryptedWalletData: EncryptedDiviWalletPayload,
    walletPassword: string
  ): Promise<{ address: string; derivationPath: string }> {
    const secret = await DiviGameSecurityManager.decryptWalletSecret(
      encryptedWalletData,
      walletPassword
    );
    this.unlockedSecret = secret;
    this.unlockExpiresAt = Date.now() + DIVI_WALLET_AUTO_LOCK_MS;
    return {
      address: secret.address,
      derivationPath: secret.derivationPath,
    };
  }

  /**
   * Re-authenticates with wallet password to reveal WIF private key and mnemonic locally ONLY inside MI CLAVE PRIVADA.
   */
  async revealPrivateMaterialLocally(
    encryptedWalletData: EncryptedDiviWalletPayload,
    walletPassword: string
  ): Promise<DecryptedDiviWalletSecret> {
    const secret = await DiviGameSecurityManager.decryptWalletSecret(
      encryptedWalletData,
      walletPassword
    );
    this.touchActivity();
    return secret;
  }

  /**
   * Builds and signs a native DIVI Mainnet transaction 100% locally in the player's browser.
   * Only the final signed rawTxHex is sent to the server for broadcasting via sendrawtransaction.
   */
  async buildAndSignLocalSendTransaction(params: {
    encryptedWalletData: EncryptedDiviWalletPayload;
    walletPassword: string;
    senderAddress: string;
    recipientAddress: string;
    amountDivi: number;
    utxos: ReadonlyArray<DiviUtxo>;
    feeRateSatPerByte?: number;
    customFeeDivi?: number;
  }): Promise<DiviSignedTransactionResult> {
    const recipCheck = DiviGameAddressManager.validateDiviMainnetAddress(params.recipientAddress);
    if (!recipCheck.valid) {
      throw new Error(recipCheck.error || 'Dirección de destino DIVI Mainnet inválida.');
    }
    const sendSatoshis = diviToSatoshis(params.amountDivi);
    const customFeeSatoshis =
      typeof params.customFeeDivi === 'number' && params.customFeeDivi > 0
        ? diviToSatoshis(params.customFeeDivi)
        : undefined;

    const selection = DiviGameUTXOManager.selectUtxosForAmount({
      utxos: params.utxos,
      amountSatoshis: sendSatoshis,
      feeRateSatPerByte: params.feeRateSatPerByte ?? DIVI_DEFAULT_FEE_RATE_SAT_PER_BYTE,
      customFeeSatoshis,
    });

    const unsignedTx = DiviGameTransactionBuilder.buildUnsignedTransaction({
      selectedUtxos: selection.selectedUtxos,
      recipientAddress: params.recipientAddress.trim(),
      sendSatoshis: selection.sendSatoshis,
      changeAddress: params.senderAddress.trim(),
      changeSatoshis: selection.changeSatoshis,
      feeSatoshis: selection.feeSatoshis,
    });

    // Always re-verify password / decrypt locally for signing
    const secret = await DiviGameSecurityManager.decryptWalletSecret(
      params.encryptedWalletData,
      params.walletPassword
    );
    try {
      const signed = DiviGameTransactionSigner.signTransactionWithWif({
        unsignedTx,
        wif: secret.wif,
        expectedSenderAddress: params.senderAddress.trim(),
      });
      this.touchActivity();
      return signed;
    } finally {
      secret.wif = '';
      secret.mnemonic = null;
    }
  }
}
