import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  AdminDiviConfig,
  DEFAULT_ADMIN_DIVI_CONFIG,
  DIVI_BIP44_DERIVATION_PATH,
  diviToSatoshis,
  EncryptedDiviWalletPayload,
  normalizeAdminDiviConfig,
  PlayerDiviDepositRecord,
  PlayerDiviTransactionRecord,
  PlayerDiviWalletRecord,
} from './types';
import { DiviGameAddressManager } from './DiviGameAddressManager';
import { DiviGameKeyManager } from './DiviGameKeyManager';
import { DiviGameSecurityManager } from './DiviGameSecurityManager';
import { DiviGameNetworkProvider } from './DiviGameNetworkProvider';
import { DiviGameUTXOManager } from './DiviGameUTXOManager';
import { DiviGameTransactionBuilder } from './DiviGameTransactionBuilder';
import { DiviGameTransactionSigner } from './DiviGameTransactionSigner';

/**
 * Persistent schema matching Section 11:
 * - player_divi_wallets
 * - player_divi_transactions
 * - player_divi_deposits
 * Plus Admin DIVI configuration (enabledForUsers default false + DIVI Exchange prices)
 * and consumed txid replay guard.
 */
export interface DiviDatabaseSchema {
  version: 1;
  admin_divi_config: AdminDiviConfig;
  player_divi_wallets: PlayerDiviWalletRecord[];
  player_divi_transactions: PlayerDiviTransactionRecord[];
  player_divi_deposits: PlayerDiviDepositRecord[];
  consumed_exchange_txids: string[];
}

interface GameDiviPoolWalletVaultRecord {
  version: 1;
  networkName: 'DIVI Mainnet';
  address: string;
  wif: string;
  derivationPath: string;
  createdAt: number;
}

const DIVI_DB_FILENAME = 'divi_wallet_db.json';
const DIVI_GAME_POOL_VAULT_FILENAME = '.divi_game_pool_wallet.vault';
const SERVER_MASTER_KEY_FILENAME = '.divi_server_vault_master.key';

function getOrCreateServerVaultMasterKey(dataDir: string): Buffer {
  fs.mkdirSync(dataDir, { recursive: true });
  const envSecret = process.env.DIVI_GAME_VAULT_KEY || process.env.GAME_VAULT_SECRET;
  if (envSecret && envSecret.trim().length >= 16) {
    return crypto.createHash('sha256').update(envSecret.trim()).digest();
  }
  const keyFile = path.join(dataDir, SERVER_MASTER_KEY_FILENAME);
  if (fs.existsSync(keyFile)) {
    const raw = fs.readFileSync(keyFile, 'utf8').trim();
    if (/^[0-9a-f]{64}$/i.test(raw)) {
      return Buffer.from(raw, 'hex');
    }
  }
  const generated = crypto.randomBytes(32);
  fs.writeFileSync(keyFile, generated.toString('hex'), { mode: 0o600 });
  return generated;
}

function encryptServerVaultText(plaintext: string, dataDir: string): string {
  const key = getOrCreateServerVaultMasterKey(dataDir);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return JSON.stringify({
    v: 1,
    iv: iv.toString('hex'),
    tag: authTag.toString('hex'),
    ct: encrypted.toString('hex'),
  });
}

function decryptServerVaultText(encoded: string, dataDir: string): string {
  const key = getOrCreateServerVaultMasterKey(dataDir);
  const parsed = JSON.parse(encoded) as { v: number; iv: string; tag: string; ct: string };
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(parsed.iv, 'hex'));
  decipher.setAuthTag(Buffer.from(parsed.tag, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(parsed.ct, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

function createEmptyDiviDb(): DiviDatabaseSchema {
  return {
    version: 1,
    admin_divi_config: { ...DEFAULT_ADMIN_DIVI_CONFIG },
    player_divi_wallets: [],
    player_divi_transactions: [],
    player_divi_deposits: [],
    consumed_exchange_txids: [],
  };
}

export class DiviServerDatabaseStore {
  private readonly dbPath: string;
  private cache: DiviDatabaseSchema | null = null;

  constructor(private readonly dataDir: string) {
    fs.mkdirSync(dataDir, { recursive: true });
    this.dbPath = path.join(dataDir, DIVI_DB_FILENAME);
  }

  load(): DiviDatabaseSchema {
    if (this.cache) return this.cache;
    if (!fs.existsSync(this.dbPath)) {
      this.cache = createEmptyDiviDb();
      this.save();
      return this.cache;
    }
    try {
      const raw = fs.readFileSync(this.dbPath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DiviDatabaseSchema>;
      this.cache = {
        version: 1,
        admin_divi_config: normalizeAdminDiviConfig(parsed.admin_divi_config),
        player_divi_wallets: Array.isArray(parsed.player_divi_wallets)
          ? parsed.player_divi_wallets
          : [],
        player_divi_transactions: Array.isArray(parsed.player_divi_transactions)
          ? parsed.player_divi_transactions
          : [],
        player_divi_deposits: Array.isArray(parsed.player_divi_deposits)
          ? parsed.player_divi_deposits
          : [],
        consumed_exchange_txids: Array.isArray(parsed.consumed_exchange_txids)
          ? parsed.consumed_exchange_txids
          : [],
      };
      return this.cache;
    } catch {
      this.cache = createEmptyDiviDb();
      this.save();
      return this.cache;
    }
  }

  save(): void {
    const data = this.cache || createEmptyDiviDb();
    // Critical security assertion: NEVER write plaintext WIF or mnemonics into player_divi_wallets
    DiviGameSecurityManager.assertNoPrivateKeyLeak(data.player_divi_wallets);
    const tmpPath = `${this.dbPath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { mode: 0o600 });
    fs.renameSync(tmpPath, this.dbPath);
  }

  getAdminDiviConfig(): AdminDiviConfig {
    return normalizeAdminDiviConfig(this.load().admin_divi_config);
  }

  updateAdminDiviConfig(patch: Partial<AdminDiviConfig>): AdminDiviConfig {
    const db = this.load();
    db.admin_divi_config = normalizeAdminDiviConfig({
      ...db.admin_divi_config,
      ...patch,
      updatedAt: Date.now(),
    });
    this.save();
    return { ...db.admin_divi_config };
  }

  getActiveWalletByPlayerId(playerId: string): PlayerDiviWalletRecord | null {
    const db = this.load();
    return (
      db.player_divi_wallets.find(
        (w) => w.player_id === playerId && w.wallet_status === 'active'
      ) || null
    );
  }

  getWalletById(walletId: string): PlayerDiviWalletRecord | null {
    const db = this.load();
    return db.player_divi_wallets.find((w) => w.id === walletId) || null;
  }

  getWalletByAddress(publicAddress: string): PlayerDiviWalletRecord | null {
    const clean = String(publicAddress || '').trim();
    if (!clean) return null;
    const db = this.load();
    return (
      db.player_divi_wallets.find(
        (w) => w.public_address === clean && w.wallet_status === 'active'
      ) || null
    );
  }

  /**
   * Registers or voluntarily replaces a player's exclusive DIVI Mainnet non-custodial wallet.
   * Enforces:
   * - Valid DIVI Mainnet address.
   * - Address is NEVER reused by another player.
   * - Zero plaintext private keys or seed phrases in payload.
   */
  registerOrReplacePlayerWallet(params: {
    playerId: string;
    publicAddress: string;
    derivationPath: string;
    encryptedWalletData: EncryptedDiviWalletPayload | null;
    allowReplaceExisting?: boolean;
  }): PlayerDiviWalletRecord {
    const cleanAddr = String(params.publicAddress || '').trim();
    const addrCheck = DiviGameAddressManager.validateDiviMainnetAddress(cleanAddr);
    if (!addrCheck.valid) {
      throw new Error(addrCheck.error || 'Dirección DIVI Mainnet inválida.');
    }

    // Ensure no unencrypted WIF or seed phrase was accidentally transmitted
    DiviGameSecurityManager.assertNoPrivateKeyLeak(params.encryptedWalletData);

    if (params.encryptedWalletData) {
      if (
        params.encryptedWalletData.algorithm !== 'AES-256-GCM' ||
        params.encryptedWalletData.address !== cleanAddr
      ) {
        throw new Error('Datos cifrados E2EE inválidos o no coinciden con la dirección pública.');
      }
    }

    const db = this.load();

    // Prevent any address reuse across different players!
    const ownedByAnother = db.player_divi_wallets.find(
      (w) =>
        w.public_address === cleanAddr &&
        w.player_id !== params.playerId &&
        w.wallet_status === 'active'
    );
    if (ownedByAnother) {
      throw new Error(
        'Esta dirección DIVI ya está asociada a otra cuenta. Cada jugador debe tener una dirección exclusiva.'
      );
    }

    const existingActive = this.getActiveWalletByPlayerId(params.playerId);
    if (existingActive) {
      if (existingActive.public_address === cleanAddr) {
        existingActive.encrypted_wallet_data =
          params.encryptedWalletData ?? existingActive.encrypted_wallet_data;
        existingActive.updated_at = Date.now();
        this.save();
        return { ...existingActive };
      }
      if (!params.allowReplaceExisting) {
        throw new Error(
          'Ya tienes una Wallet DIVI permanente asociada. Usa la opción de Recuperar/Importar para reemplazarla voluntariamente.'
        );
      }
      existingActive.wallet_status = 'replaced';
      existingActive.updated_at = Date.now();
    }

    const now = Date.now();
    const record: PlayerDiviWalletRecord = {
      id: `divi-w-${crypto.randomBytes(8).toString('hex')}`,
      player_id: params.playerId,
      public_address: cleanAddr,
      encrypted_wallet_data: params.encryptedWalletData,
      derivation_path: String(params.derivationPath || DIVI_BIP44_DERIVATION_PATH).slice(0, 64),
      created_at: now,
      updated_at: now,
      wallet_status: 'active',
    };
    db.player_divi_wallets.push(record);
    this.save();
    return { ...record };
  }

  getTransactionsByPlayerId(playerId: string): PlayerDiviTransactionRecord[] {
    const db = this.load();
    return db.player_divi_transactions
      .filter((t) => t.player_id === playerId)
      .sort((a, b) => b.created_at - a.created_at);
  }

  upsertPlayerTransactions(
    playerId: string,
    records: ReadonlyArray<PlayerDiviTransactionRecord>
  ): PlayerDiviTransactionRecord[] {
    const db = this.load();
    for (const rec of records) {
      if (rec.player_id !== playerId) continue;
      const idx = db.player_divi_transactions.findIndex(
        (existing) =>
          existing.player_id === playerId &&
          existing.txid.toLowerCase() === rec.txid.toLowerCase()
      );
      if (idx >= 0) {
        db.player_divi_transactions[idx] = {
          ...db.player_divi_transactions[idx],
          ...rec,
          confirmations: Math.max(db.player_divi_transactions[idx].confirmations, rec.confirmations),
        };
      } else {
        db.player_divi_transactions.push({ ...rec });
      }
    }
    this.save();
    return this.getTransactionsByPlayerId(playerId);
  }

  getDepositsByPlayerId(playerId: string): PlayerDiviDepositRecord[] {
    const db = this.load();
    return db.player_divi_deposits
      .filter((d) => d.player_id === playerId)
      .sort((a, b) => b.created_at - a.created_at);
  }

  upsertPlayerDeposits(
    playerId: string,
    records: ReadonlyArray<PlayerDiviDepositRecord>
  ): PlayerDiviDepositRecord[] {
    const db = this.load();
    for (const rec of records) {
      if (rec.player_id !== playerId) continue;
      const idx = db.player_divi_deposits.findIndex(
        (existing) =>
          existing.player_id === playerId &&
          existing.txid.toLowerCase() === rec.txid.toLowerCase() &&
          existing.output_index === rec.output_index
      );
      if (idx >= 0) {
        db.player_divi_deposits[idx] = {
          ...db.player_divi_deposits[idx],
          confirmations: Math.max(db.player_divi_deposits[idx].confirmations, rec.confirmations),
          status:
            db.player_divi_deposits[idx].status === 'confirmed' || rec.status === 'confirmed'
              ? 'confirmed'
              : 'pending',
        };
      } else {
        db.player_divi_deposits.push({ ...rec });
      }
    }
    this.save();
    return this.getDepositsByPlayerId(playerId);
  }

  isExchangeTxConsumed(txid: string): boolean {
    const clean = String(txid || '').trim().toLowerCase();
    return this.load().consumed_exchange_txids.includes(clean);
  }

  markExchangeTxConsumed(txid: string): void {
    const clean = String(txid || '').trim().toLowerCase();
    if (!clean) return;
    const db = this.load();
    if (!db.consumed_exchange_txids.includes(clean)) {
      db.consumed_exchange_txids.push(clean);
      this.save();
    }
  }
}

/**
 * Initializes or loads the GAME's own internal DIVI Mainnet pool wallet (used exclusively for Exchange liquidity).
 * Completely separate from player wallets; Admin can view its address and reveal its WIF ONLY with Admin password.
 */
export function initOrLoadGameDiviPoolWallet(dataDir: string): {
  address: string;
  createdAt: number;
  networkName: 'DIVI Mainnet';
} {
  fs.mkdirSync(dataDir, { recursive: true });
  const vaultPath = path.join(dataDir, DIVI_GAME_POOL_VAULT_FILENAME);
  if (fs.existsSync(vaultPath)) {
    try {
      const encrypted = fs.readFileSync(vaultPath, 'utf8').trim();
      const rec = JSON.parse(decryptServerVaultText(encrypted, dataDir)) as GameDiviPoolWalletVaultRecord;
      if (rec?.address && DiviGameAddressManager.isValidDiviMainnetAddress(rec.address)) {
        return {
          address: rec.address,
          createdAt: Number(rec.createdAt) || Date.now(),
          networkName: 'DIVI Mainnet',
        };
      }
    } catch {
      // Regenerate below if corrupted
    }
  }

  const material = DiviGameKeyManager.generateNewWalletMaterial(DIVI_BIP44_DERIVATION_PATH);
  try {
    const rec: GameDiviPoolWalletVaultRecord = {
      version: 1,
      networkName: 'DIVI Mainnet',
      address: material.address,
      wif: material.wif,
      derivationPath: material.derivationPath,
      createdAt: Date.now(),
    };
    const encrypted = encryptServerVaultText(JSON.stringify(rec), dataDir);
    fs.writeFileSync(vaultPath, encrypted, { mode: 0o600 });
    return {
      address: rec.address,
      createdAt: rec.createdAt,
      networkName: 'DIVI Mainnet',
    };
  } finally {
    DiviGameKeyManager.wipeSensitiveBytes(material.privateKeyBytes);
  }
}

/**
 * Internal server helper used ONLY by admin password-gated reveal (`revealSystemGameWalletsForAdmin`)
 * and by Exchange DIVI payouts from the game pool. NEVER accesses any player wallet!
 */
export function readGameDiviPoolWalletSecretInternal(dataDir: string): {
  address: string;
  wif: string;
  createdAt: number;
  networkName: 'DIVI Mainnet';
} {
  initOrLoadGameDiviPoolWallet(dataDir);
  const vaultPath = path.join(dataDir, DIVI_GAME_POOL_VAULT_FILENAME);
  const encrypted = fs.readFileSync(vaultPath, 'utf8').trim();
  const rec = JSON.parse(decryptServerVaultText(encrypted, dataDir)) as GameDiviPoolWalletVaultRecord;
  return {
    address: rec.address,
    wif: rec.wif,
    createdAt: Number(rec.createdAt) || Date.now(),
    networkName: 'DIVI Mainnet',
  };
}

/**
 * Sends real DIVI Mainnet payout from the Game's own internal DIVI Pool Wallet to a player's DIVI address
 * when the player sells Block for DIVI in Exchange.
 */
export async function sendDiviFromGamePoolToPlayer(params: {
  dataDir: string;
  recipientAddress: string;
  amountDivi: number;
  network?: DiviGameNetworkProvider;
}): Promise<{
  txid: string;
  amountSentDivi: number;
  feeDivi: number;
  fromAddress: string;
  recipientAddress: string;
}> {
  if (!DiviGameAddressManager.isValidDiviMainnetAddress(params.recipientAddress)) {
    throw new Error('Dirección DIVI Mainnet de destino inválida.');
  }
  const network = params.network || new DiviGameNetworkProvider();
  const utxoManager = new DiviGameUTXOManager(network);
  const poolSecret = readGameDiviPoolWalletSecretInternal(params.dataDir);
  try {
    const utxos = await utxoManager.getSpendableUtxos(poolSecret.address, 1);
    const sendSatoshis = diviToSatoshis(params.amountDivi);
    const selection = DiviGameUTXOManager.selectUtxosForAmount({
      utxos,
      amountSatoshis: sendSatoshis,
    });
    const unsignedTx = DiviGameTransactionBuilder.buildUnsignedTransaction({
      selectedUtxos: selection.selectedUtxos,
      recipientAddress: params.recipientAddress.trim(),
      sendSatoshis: selection.sendSatoshis,
      changeAddress: poolSecret.address,
      changeSatoshis: selection.changeSatoshis,
      feeSatoshis: selection.feeSatoshis,
    });
    const signed = DiviGameTransactionSigner.signTransactionWithWif({
      unsignedTx,
      wif: poolSecret.wif,
      expectedSenderAddress: poolSecret.address,
    });
    const txid = await network.sendRawTransaction(signed.rawTxHex);
    utxoManager.markUtxosAsSpentInFlight(selection.selectedUtxos);
    return {
      txid,
      amountSentDivi: params.amountDivi,
      feeDivi: signed.feeDivi,
      fromAddress: poolSecret.address,
      recipientAddress: params.recipientAddress.trim(),
    };
  } finally {
    poolSecret.wif = '';
  }
}

/**
 * Cross-currency Block sell rule:
 * If a player bought Block with DIVI (`diviPurchasedBlocks > 0`), they CANNOT sell those Block
 * into another currency or token unless they first buy Block using that other currency/token
 * (which adds its assetKey to `unlockedSellExchangeAssetKeys`).
 */
export function buildExchangeAssetSellLockKey(params: {
  isDivi?: boolean;
  networkId?: string | null;
  tokenId?: string | null;
  useNativeCurrencyOnly?: boolean;
}): string {
  if (params.isDivi) return 'divi:DIVI';
  const net = String(params.networkId || 'default').trim().toLowerCase();
  const tok = params.useNativeCurrencyOnly
    ? 'native'
    : String(params.tokenId || 'default').trim().toLowerCase();
  return `${net}:${tok}`;
}

export function canPlayerSellBlocksIntoTargetAsset(params: {
  playerBlocks: number;
  requestedSellBlocks: number;
  diviPurchasedBlocks?: number | null;
  unlockedSellExchangeAssetKeys?: ReadonlyArray<string> | null;
  targetAssetKey: string;
  targetAssetSymbol?: string;
}): {
  allowed: boolean;
  reason?: string;
} {
  const diviBought = Math.max(0, Math.floor(Number(params.diviPurchasedBlocks) || 0));
  if (params.targetAssetKey === 'divi:DIVI') {
    return { allowed: true };
  }
  if (diviBought <= 0) {
    return { allowed: true };
  }
  const unlockedKeys = Array.isArray(params.unlockedSellExchangeAssetKeys)
    ? params.unlockedSellExchangeAssetKeys
    : [];
  if (unlockedKeys.includes(params.targetAssetKey)) {
    return { allowed: true };
  }
  const assetName = params.targetAssetSymbol || 'esa moneda o token';
  return {
    allowed: false,
    reason: `Compraste Block con DIVI: no puedes vender esos Block por ${assetName}. Primero debes comprar Block usando ${assetName} para habilitar la venta en esa moneda o token.`,
  };
}
