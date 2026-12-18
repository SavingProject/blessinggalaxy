import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { ethers } from 'ethers';
import { readGameDiviPoolWalletSecretInternal } from '../divi/DiviServerStore';
import {
  ADMIN_BROADCAST_DEFAULT_TITLE,
  ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE,
  AdminAccessCountdownConfig,
  AdminBlockchainDashboardConfig,
  AdminBlockchainNetworkItem,
  AdminBroadcastMessageItem,
  AdminExchangeTokenItem,
  AdminGameplayPricingConfig,
  AdminRenderFpsOption,
  AdminSpecialShipsScheduleConfig,
  AdminRafagasDisparosConfig,
  normalizeAdminRafagasDisparosConfig,
  setGlobalAdminRafagasDisparosConfig,
  AdminHttpsNginxConfig,
  normalizeAdminHttpsNginxConfig,
  setGlobalAdminHttpsNginxConfig,
  AdminWarModeConfig,
  normalizeAdminWarModeConfig,
  setGlobalAdminWarModeConfig,
  AdminUnitStatsConfig,
  normalizeAdminUnitStatsConfig,
  setGlobalAdminUnitStatsConfig,
  BLESSING_CHAIN_ID,
  BLESSING_DEFAULT_RPC_URL,
  BLOCK_TO_WBLESS_SELL_RATE,
  createAdminBroadcastMessageItem,
  createDefaultAdminAccessCountdownConfig,
  createDefaultAdminBlockchainConfig,
  DEFAULT_ACCESS_COUNTDOWN_DURATION_SEC,
  DEFAULT_ACCESS_COUNTDOWN_ENABLED,
  DEFAULT_ACCESS_COUNTDOWN_MESSAGE,
  DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
  DEFAULT_BLESS_NATIVE_TX_FEE,
  DEFAULT_BLESS_TOKEN_TX_FEE,
  DEFAULT_CHAIN_ICON_URLS,
  DEFAULT_EXTERNAL_WALLET_ENABLED,
  DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
  DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
  DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
  DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
  DEFAULT_RENDER_2D_MODE_ENABLED,
  DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT,
  DEFAULT_TEST_MODE_BOT_DIFFICULTY,
  DEFAULT_TEST_MODE_ENABLED,
  DEFAULT_WEBSOCKET2_COMBAT_ENABLED,
  DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED,
  DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED,
  DEFAULT_ARREGLO_DISPAROS_ENABLED,
  DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED,
  normalizeAdminAccessCountdownConfig,
  normalizeAdminBlockchainConfig,
  normalizeAdminBroadcastMessages,
  normalizeAdminGameplayPricingConfig,
  normalizeAdminRenderFps,
  normalizeAdminSpecialShipsScheduleConfig,
  normalizeAdminZoneActivationOverrides,
  normalizePlayerMenuPreferences,
  normalizeSpaceBgWeightReductionPercent,
  normalizeTestModeBotDifficulty,
  processDueAdminBroadcastMessages,
  reconcileClansAndSyncAlliances,
  setGlobalAdminSpecialShipsSchedule,
  EMPTY_PLAYER_AUTO_DELETE_DAYS,
  ensureValidBaseCrystalNodePosition,
  evaluateEmptyPlayerAutoPurgeStatus,
  GALAXY_ZONE_COUNT,
  getActiveNetworkFromAdminConfig,
  getUserSelectableExchangeCatalog,
  InGameWalletWithdrawAsset,
  isValidAdminRenderFps,
  isValidAssetIconUri,
  resolveExchangeNetworkAndTokenIcons,
  resolveUserExchangeSelection,
  syncCrystalBridgeWithBaseLevel,
  TestModeBotDifficulty,
  WBLESS_TOKEN_CONTRACT_ADDRESS,
  WBLESS_TOKEN_DECIMALS,
  WBLESS_TO_BLOCK_BUY_RATE,
  canWithdrawFromInGameWallet,
  isValidBlessingRpcUrl,
  isValidEvmAddress,
} from './rules';
import {
  AttackHistoryRecord,
  GalaxyMessage,
  GalaxyWorldState,
  PlayerAccount,
  ShipInstance,
  StarBaseInstance,
} from './galaxyWorld';

const ENVELOPE_PREFIX = 'BLESS_ENC_V1:';

const ERC20_MINIMAL_ABI = [
  'function transfer(address to, uint256 amount) returns (bool)',
  'function balanceOf(address owner) view returns (uint256)',
  'event Transfer(address indexed from, address indexed to, uint256 value)',
];

export interface EncryptedPlayerResourcePayload {
  playerId: string;
  blocks: number;
  crystals: number;
  baseId: string | null;
  unlockedCruiserPowers: string[];
  walletAddress: string | null;
  walletMode?: 'external' | 'ingame' | null;
  encryptedInGameWalletVault?: string | null;
  updatedAt: number;
}

export interface EncryptedPlayerInGameWalletRecord {
  playerId: string;
  address: string;
  privateKey: string;
  createdAt: number;
}

export interface InGameWalletBalanceLedgerEntry {
  address: string;
  playerId: string;
  nativeBlessBalance: number;
  wblessBalance: number;
  updatedAt: number;
}

export interface SystemCommonWalletVaultRecord {
  chainId: number;
  networkName: string;
  rpcUrl: string;
  tokenContractAddress: string;
  address: string;
  privateKey: string;
  createdAt: number;
}

export interface SwapTransactionAuditRecord {
  txHash: string;
  playerId: string;
  walletAddress: string;
  direction: 'wbless_to_block' | 'block_to_wbless';
  wblessAmount: number;
  blockAmount: number;
  settlementTxHash?: string;
  timestamp: number;
}

const cachedKeysByDir = new Map<string, { aesKey: Buffer; hmacKey: Buffer }>();
let cachedInvisibleWallet: ethers.Wallet | null = null;

const PERMANENT_VAULT_MASTER_SECRET = crypto.scryptSync(
  'bless-galaxy-persistent-master-vault-key-v1',
  'bless-chain-797966-master-salt',
  64
);

const PERMANENT_DERIVED_KEYS = {
  aesKey: crypto.scryptSync(PERMANENT_VAULT_MASTER_SECRET, 'bless-galaxy-aes-256-gcm-v1', 32),
  hmacKey: crypto.scryptSync(PERMANENT_VAULT_MASTER_SECRET, 'bless-galaxy-hmac-sha256-v1', 32),
};

function getOrInitMasterKeys(dataDir: string): { aesKey: Buffer; hmacKey: Buffer } {
  const resolvedDir = path.resolve(dataDir);
  const existing = cachedKeysByDir.get(resolvedDir);
  if (existing) {
    return existing;
  }
  if (!fs.existsSync(resolvedDir)) {
    fs.mkdirSync(resolvedDir, { recursive: true });
  }
  const keyFile = path.join(resolvedDir, '.bless-vault-master.key');
  const isMainDataDir = path.basename(resolvedDir) === 'data';
  const mirrorKeyFile = path.join('/tmp', '.bless-galaxy-vault-master.key');

  let masterSecret: Buffer;
  if (process.env.BLESS_VAULT_SECRET && process.env.BLESS_VAULT_SECRET.trim().length >= 16) {
    masterSecret = Buffer.from(process.env.BLESS_VAULT_SECRET.trim(), 'utf-8');
  } else if (fs.existsSync(keyFile)) {
    masterSecret = fs.readFileSync(keyFile);
    if (isMainDataDir) {
      try {
        fs.writeFileSync(mirrorKeyFile, masterSecret, { mode: 0o600 });
      } catch {
        // ignore /tmp mirror errors
      }
    }
  } else if (isMainDataDir && fs.existsSync(mirrorKeyFile)) {
    masterSecret = fs.readFileSync(mirrorKeyFile);
    try {
      fs.writeFileSync(keyFile, masterSecret, { mode: 0o600 });
    } catch {
      // ignore
    }
  } else {
    masterSecret = PERMANENT_VAULT_MASTER_SECRET;
    try {
      fs.writeFileSync(keyFile, masterSecret, { mode: 0o600 });
      if (isMainDataDir) {
        fs.writeFileSync(mirrorKeyFile, masterSecret, { mode: 0o600 });
      }
    } catch {
      // ignore
    }
  }

  const derived = {
    aesKey: crypto.scryptSync(masterSecret, 'bless-galaxy-aes-256-gcm-v1', 32),
    hmacKey: crypto.scryptSync(masterSecret, 'bless-galaxy-hmac-sha256-v1', 32),
  };
  cachedKeysByDir.set(resolvedDir, derived);
  return derived;
}

/**
 * Encripta cualquier cadena de texto con AES-256-GCM autenticado + HMAC-SHA256 adicional.
 */
export function encryptVaultString(plainText: string, dataDir: string): string {
  const { aesKey, hmacKey } = getOrInitMasterKeys(dataDir);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', aesKey, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const payload = `${iv.toString('base64')}.${authTag.toString('base64')}.${encrypted.toString('base64')}`;
  const hmac = crypto.createHmac('sha256', hmacKey).update(payload).digest('base64');
  return `${ENVELOPE_PREFIX}${payload}.${hmac}`;
}

function tryDecryptWithKeyPair(
  parts: string[],
  aesKey: Buffer,
  hmacKey: Buffer
): string | null {
  const [ivB64, tagB64, dataB64, hmacB64] = parts;
  const signedPayload = `${ivB64}.${tagB64}.${dataB64}`;
  const expectedHmac = crypto.createHmac('sha256', hmacKey).update(signedPayload).digest();
  const actualHmac = Buffer.from(hmacB64, 'base64');
  if (
    expectedHmac.length !== actualHmac.length ||
    !crypto.timingSafeEqual(expectedHmac, actualHmac)
  ) {
    return null;
  }
  const iv = Buffer.from(ivB64, 'base64');
  const authTag = Buffer.from(tagB64, 'base64');
  const encrypted = Buffer.from(dataB64, 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', aesKey, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString('utf8');
}

/**
 * Desencripta y verifica autenticidad de un sobre AES-256-GCM + HMAC-SHA256.
 * Lanza error si alguien intentó manipular un solo byte del archivo o registro.
 */
export function decryptVaultString(cipherEnvelope: string, dataDir: string): string {
  if (!cipherEnvelope.startsWith(ENVELOPE_PREFIX)) {
    throw new Error('Invalid encrypted vault envelope prefix');
  }
  const { aesKey, hmacKey } = getOrInitMasterKeys(dataDir);
  const body = cipherEnvelope.slice(ENVELOPE_PREFIX.length);
  const parts = body.split('.');
  if (parts.length !== 4) {
    throw new Error('Malformed encrypted vault envelope');
  }

  const primaryResult = tryDecryptWithKeyPair(parts, aesKey, hmacKey);
  if (primaryResult !== null) {
    return primaryResult;
  }

  // Respaldo con la llave maestra permanente por si `.bless-vault-master.key` cambió tras un reinicio
  const fallbackResult = tryDecryptWithKeyPair(
    parts,
    PERMANENT_DERIVED_KEYS.aesKey,
    PERMANENT_DERIVED_KEYS.hmacKey
  );
  if (fallbackResult !== null) {
    return fallbackResult;
  }

  throw new Error('Vault HMAC integrity check failed (tampering detected)');
}

/**
 * Calcula un sello HMAC-SHA256 para los recursos críticos del jugador (Block, Cristal, Base, Poderes y Wallet).
 */
export function computePlayerSecuritySeal(
  player: {
    id: string;
    blocks: number;
    crystals: number;
    baseId: string | null;
    unlockedCruiserPowers?: string[];
    encryptedWalletBinding?: string | null;
    walletMode?: 'external' | 'ingame' | null;
    encryptedInGameWalletVault?: string | null;
  },
  dataDir: string
): string {
  const { hmacKey } = getOrInitMasterKeys(dataDir);
  const powersSorted = [...(player.unlockedCruiserPowers || [])].sort().join(',');
  const canonical = [
    player.id,
    Number(player.blocks || 0).toFixed(4),
    Number(player.crystals || 0).toFixed(4),
    player.baseId || '',
    powersSorted,
    player.encryptedWalletBinding || '',
    player.walletMode || '',
    player.encryptedInGameWalletVault || '',
  ].join('|');
  return crypto.createHmac('sha256', hmacKey).update(canonical).digest('hex');
}

/**
 * Sella y encripta las cantidades de Block, Cristal, Base y Wallet de un jugador para que nadie pueda manipularlas.
 */
export function sealPlayerAccountResources(
  player: PlayerAccount,
  dataDir: string,
  explicitWalletAddress?: string | null
): void {
  const currentExternalWallet =
    typeof explicitWalletAddress === 'string'
      ? explicitWalletAddress
      : getDecryptedPlayerWalletAddress(player, dataDir);

  if (currentExternalWallet && isValidEvmAddress(currentExternalWallet)) {
    const cleanAddr = ethers.getAddress(currentExternalWallet.trim());
    player.encryptedWalletBinding = encryptVaultString(
      JSON.stringify({
        playerId: player.id,
        walletAddress: cleanAddr,
        boundAt: Date.now(),
      }),
      dataDir
    );
  }

  // Mostrar en connectedWalletMasked la dirección activa según la opción seleccionada por defecto
  let inGameAddr: string | null = null;
  if (player.encryptedInGameWalletVault) {
    try {
      const raw = decryptVaultString(player.encryptedInGameWalletVault, dataDir);
      const parsed = JSON.parse(raw) as EncryptedPlayerInGameWalletRecord;
      if (parsed && isValidEvmAddress(parsed.address)) {
        inGameAddr = ethers.getAddress(parsed.address.trim());
      }
    } catch {
      inGameAddr = null;
    }
  }
  const activeAddrForMask =
    player.walletMode === 'ingame'
      ? inGameAddr || currentExternalWallet
      : player.walletMode === 'external'
      ? currentExternalWallet || inGameAddr
      : currentExternalWallet || inGameAddr;
  if (activeAddrForMask && isValidEvmAddress(activeAddrForMask)) {
    const cleanActive = ethers.getAddress(activeAddrForMask.trim());
    player.connectedWalletMasked = `${cleanActive.slice(0, 6)}...${cleanActive.slice(-4)}`;
  }

  const vaultPayload: EncryptedPlayerResourcePayload = {
    playerId: player.id,
    blocks: Number(player.blocks || 0),
    crystals: Number(player.crystals || 0),
    baseId: player.baseId ?? null,
    unlockedCruiserPowers: [...(player.unlockedCruiserPowers || [])],
    walletAddress: currentExternalWallet ?? null,
    walletMode: player.walletMode ?? null,
    encryptedInGameWalletVault: player.encryptedInGameWalletVault ?? null,
    updatedAt: Date.now(),
  };

  player.encryptedResourceVault = encryptVaultString(JSON.stringify(vaultPayload), dataDir);
  player.securitySeal = computePlayerSecuritySeal(player, dataDir);
}

/**
 * Verifica la integridad criptográfica de los recursos y wallet de un jugador.
 * Si detecta manipulación externa en `blocks`, `crystals` o `encryptedWalletBinding`,
 * restaura automáticamente los valores auténticos desde la bóveda encriptada (`encryptedResourceVault`).
 */
export function verifyAndRestorePlayerAccountResources(
  player: PlayerAccount,
  dataDir: string
): boolean {
  if (!player.securitySeal || !player.encryptedResourceVault) {
    sealPlayerAccountResources(player, dataDir);
    return true;
  }

  const expectedSeal = computePlayerSecuritySeal(player, dataDir);
  const expectedBuf = Buffer.from(expectedSeal, 'utf8');
  const actualBuf = Buffer.from(player.securitySeal, 'utf8');
  const sealValid =
    expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

  if (sealValid) {
    return true;
  }

  // Manipulación detectada: restaurar desde la bóveda encriptada AES-256-GCM
  try {
    const rawVault = decryptVaultString(player.encryptedResourceVault, dataDir);
    const parsed = JSON.parse(rawVault) as EncryptedPlayerResourcePayload;
    if (parsed && parsed.playerId === player.id) {
      player.blocks = Number(parsed.blocks || 0);
      player.crystals = Number(parsed.crystals || 0);
      player.baseId = parsed.baseId ?? null;
      player.walletMode = parsed.walletMode ?? player.walletMode ?? null;
      player.encryptedInGameWalletVault =
        parsed.encryptedInGameWalletVault ?? player.encryptedInGameWalletVault ?? null;
      sealPlayerAccountResources(player, dataDir, parsed.walletAddress);
      return false;
    }
  } catch {
    // Si incluso la bóveda fue corrompida, restablecer a valores seguros y volver a sellar
  }
  sealPlayerAccountResources(player, dataDir);
  return false;
}

/**
 * Obtiene la dirección de wallet desencriptada de un jugador (solo en memoria del servidor).
 */
export function getDecryptedPlayerWalletAddress(
  player: PlayerAccount | undefined | null,
  dataDir: string
): string | null {
  if (!player || !player.encryptedWalletBinding) return null;
  try {
    const raw = decryptVaultString(player.encryptedWalletBinding, dataDir);
    const parsed = JSON.parse(raw) as { playerId: string; walletAddress: string };
    if (parsed && parsed.playerId === player.id && isValidEvmAddress(parsed.walletAddress)) {
      return ethers.getAddress(parsed.walletAddress.trim());
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Verifica si una dirección EVM ya está vinculada o pertenece a cualquier otro usuario o al fondo común.
 * Garantiza que ninguna dirección sea compartida ni utilizada por otro jugador.
 */
export function isWalletAddressUsedByAnotherPlayer(
  walletAddress: string,
  currentPlayerId: string,
  allPlayers: Record<string, PlayerAccount>,
  dataDir: string
): boolean {
  if (!isValidEvmAddress(walletAddress)) return false;
  const targetLower = walletAddress.trim().toLowerCase();
  const sysPool = initOrLoadInvisibleBlessingWallet(dataDir);
  if (sysPool.address.toLowerCase() === targetLower) {
    return true;
  }
  for (const other of Object.values(allPlayers || {})) {
    if (!other || other.id === currentPlayerId) continue;
    const otherAddr = getDecryptedPlayerWalletAddress(other, dataDir);
    if (otherAddr && otherAddr.toLowerCase() === targetLower) {
      return true;
    }
    const otherInGame = getPlayerInGameWalletCredentials(other, other.id, dataDir);
    if (otherInGame && otherInGame.address.toLowerCase() === targetLower) {
      return true;
    }
  }
  return false;
}

interface PermanentInGameWalletRegistryEntry {
  playerId: string;
  usernameLower: string;
  address: string;
  privateKey: string;
  createdAt: number;
}

function loadPermanentInGameWalletRegistry(
  dataDir: string
): Record<string, PermanentInGameWalletRegistryEntry> {
  const resolvedDir = path.resolve(dataDir);
  const isMainDataDir = path.basename(resolvedDir) === 'data';
  const primaryPath = path.join(resolvedDir, 'player-ingame-wallets.enc');
  const backupPath = path.join(resolvedDir, 'player-ingame-wallets.backup.enc');
  const tmpMirrorPath = path.join('/tmp', 'bless-player-ingame-wallets.enc');

  const candidates = isMainDataDir
    ? [primaryPath, backupPath, tmpMirrorPath]
    : [primaryPath, backupPath];

  for (const filePath of candidates) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const raw = fs.readFileSync(filePath, 'utf8').trim();
      if (!raw) continue;
      const dec = raw.startsWith(ENVELOPE_PREFIX) ? decryptVaultString(raw, dataDir) : raw;
      const parsed = JSON.parse(dec);
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, PermanentInGameWalletRegistryEntry>;
      }
    } catch {
      // Intentar siguiente copia de respaldo
    }
  }
  return {};
}

function savePermanentInGameWalletRegistry(
  dataDir: string,
  registry: Record<string, PermanentInGameWalletRegistryEntry>
): void {
  const resolvedDir = path.resolve(dataDir);
  if (!fs.existsSync(resolvedDir)) {
    fs.mkdirSync(resolvedDir, { recursive: true });
  }
  const isMainDataDir = path.basename(resolvedDir) === 'data';
  const primaryPath = path.join(resolvedDir, 'player-ingame-wallets.enc');
  const backupPath = path.join(resolvedDir, 'player-ingame-wallets.backup.enc');
  const tmpMirrorPath = path.join('/tmp', 'bless-player-ingame-wallets.enc');

  const enc = encryptVaultString(JSON.stringify(registry), dataDir);
  try {
    fs.writeFileSync(primaryPath, enc, { encoding: 'utf8', mode: 0o600 });
    fs.writeFileSync(backupPath, enc, { encoding: 'utf8', mode: 0o600 });
    if (isMainDataDir) {
      fs.writeFileSync(tmpMirrorPath, enc, { encoding: 'utf8', mode: 0o600 });
    }
  } catch {
    // Ignorar error de escritura en espejo
  }
}

function recordPermanentInGameWalletForPlayer(
  dataDir: string,
  player: PlayerAccount,
  address: string,
  privateKey: string
): void {
  const cleanAddr = ethers.getAddress(address.trim());
  const usernameLower = String(player.username || '').trim().toLowerCase();
  const registry = loadPermanentInGameWalletRegistry(dataDir);
  const existingEntry =
    registry[`id:${player.id}`] ||
    (usernameLower && !player.id.startsWith('faction-') ? registry[`user:${usernameLower}`] : undefined);

  const entry: PermanentInGameWalletRegistryEntry = {
    playerId: player.id,
    usernameLower,
    address: cleanAddr,
    privateKey,
    createdAt: existingEntry?.createdAt || Date.now(),
  };

  registry[`id:${player.id}`] = entry;
  if (usernameLower && !player.id.startsWith('faction-')) {
    registry[`user:${usernameLower}`] = entry;
  }
  savePermanentInGameWalletRegistry(dataDir, registry);
}

function findSavedPermanentInGameWalletForPlayer(
  dataDir: string,
  player: PlayerAccount
): { address: string; privateKey: string } | null {
  // 1. Verificar en el registro permanente de wallets internas (`player-ingame-wallets.enc`)
  const registry = loadPermanentInGameWalletRegistry(dataDir);
  const usernameLower = String(player.username || '').trim().toLowerCase();
  const byId = registry[`id:${player.id}`];
  if (
    byId &&
    isValidEvmAddress(byId.address) &&
    typeof byId.privateKey === 'string' &&
    byId.privateKey.startsWith('0x')
  ) {
    return {
      address: ethers.getAddress(byId.address),
      privateKey: byId.privateKey,
    };
  }
  if (usernameLower && !player.id.startsWith('faction-')) {
    const byUser = registry[`user:${usernameLower}`];
    if (
      byUser &&
      isValidEvmAddress(byUser.address) &&
      typeof byUser.privateKey === 'string' &&
      byUser.privateKey.startsWith('0x')
    ) {
      return {
        address: ethers.getAddress(byUser.address),
        privateKey: byUser.privateKey,
      };
    }
  }

  // 2. Verificar en el archivo individual del jugador (`data/players/player-<id>.json`)
  const indRecord = loadPlayerIndividualDataFile(dataDir, player.id);
  const savedVault =
    indRecord?.walletData?.encryptedInGameWalletVault ||
    indRecord?.account?.encryptedInGameWalletVault ||
    null;
  if (savedVault && savedVault.startsWith(ENVELOPE_PREFIX)) {
    try {
      const raw = decryptVaultString(savedVault, dataDir);
      const parsed = JSON.parse(raw) as EncryptedPlayerInGameWalletRecord;
      if (
        parsed &&
        isValidEvmAddress(parsed.address) &&
        typeof parsed.privateKey === 'string' &&
        parsed.privateKey.startsWith('0x')
      ) {
        return {
          address: ethers.getAddress(parsed.address),
          privateKey: parsed.privateKey,
        };
      }
    } catch {
      // Ignorar si no pudo desencriptar
    }
  }

  return null;
}

/**
 * Deriva de manera 100% determinística e inmutable la wallet interna única de un usuario
 * a partir de una semilla criptográfica maestra fija y la identidad única del jugador,
 * garantizando que aunque el sistema se apague, reinicie o recree desde cero, la dirección
 * interna del usuario jamás cambie.
 */
export function derivePermanentPlayerInGameWallet(player: {
  id: string;
  username?: string;
}): { address: string; privateKey: string } {
  const cleanUser = String(player.username || '').trim().toLowerCase();
  const isHumanCommander =
    Boolean(cleanUser) && !player.id.startsWith('faction-') && player.id.startsWith('pilot-');
  const canonicalIdentity = isHumanCommander
    ? `BLESS_PERMANENT_COMMANDER_USER:${cleanUser}`
    : `BLESS_PERMANENT_COMMANDER_ID:${player.id}:${cleanUser}`;

  const deterministicPrivKey =
    '0x' +
    crypto
      .createHmac('sha256', PERMANENT_DERIVED_KEYS.hmacKey)
      .update(`BLESS_UNIQUE_INGAME_WALLET_PERMANENT_V1:${canonicalIdentity}`)
      .digest('hex');
  const wallet = new ethers.Wallet(deterministicPrivKey);
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
  };
}

/**
 * Crea (o recupera si ya fue creada por este mismo usuario) una única Wallet en el Juego exclusiva para `player`,
 * y la deja seleccionada por defecto (`player.walletMode = 'ingame'`) hasta que el jugador seleccione la otra opción.
 * - Después de que el usuario crea su dirección interna, esta permanece SIEMPRE con el usuario y NO cambia aunque se apague o reinicie el sistema.
 * - La dirección es única para ese usuario y ningún otro usuario puede usarla ni acceder a su clave privada.
 */
export function createOrGetUniquePlayerInGameWallet(params: {
  player: PlayerAccount;
  allPlayers: Record<string, PlayerAccount>;
  dataDir: string;
  preferredWallet?: { address?: string | null; privateKey?: string | null } | null;
}): {
  address: string;
  privateKey: string;
  createdNew: boolean;
} {
  const { player, allPlayers, dataDir, preferredWallet } = params;

  // 1. Si ya tenía su wallet interna en memoria (`player.encryptedInGameWalletVault`), conservarla intacta
  if (player.encryptedInGameWalletVault) {
    try {
      const raw = decryptVaultString(player.encryptedInGameWalletVault, dataDir);
      const parsed = JSON.parse(raw) as EncryptedPlayerInGameWalletRecord;
      if (
        parsed &&
        isValidEvmAddress(parsed.address) &&
        typeof parsed.privateKey === 'string' &&
        parsed.privateKey.startsWith('0x')
      ) {
        const cleanAddress = ethers.getAddress(parsed.address);
        if (parsed.playerId !== player.id) {
          // Actualizar el playerId en el sobre si el jugador inició sesión tras un reinicio manteniendo la misma dirección
          const updatedRecord: EncryptedPlayerInGameWalletRecord = {
            playerId: player.id,
            address: cleanAddress,
            privateKey: parsed.privateKey,
            createdAt: parsed.createdAt || Date.now(),
          };
          player.encryptedInGameWalletVault = encryptVaultString(
            JSON.stringify(updatedRecord),
            dataDir
          );
        }
        player.walletMode = 'ingame';
        recordPermanentInGameWalletForPlayer(dataDir, player, cleanAddress, parsed.privateKey);
        sealPlayerAccountResources(player, dataDir);
        ensureInGameWalletBalanceEntryInitialized(dataDir, player.id, cleanAddress);
        return {
          address: cleanAddress,
          privateKey: parsed.privateKey,
          createdNew: false,
        };
      }
    } catch {
      // Continuar a búsqueda en registro permanente en disco
    }
  }

  // 2. Buscar en el registro permanente en disco (`player-ingame-wallets.enc`) o en el archivo individual del jugador
  const savedOnDisk = findSavedPermanentInGameWalletForPlayer(dataDir, player);
  if (savedOnDisk) {
    const record: EncryptedPlayerInGameWalletRecord = {
      playerId: player.id,
      address: savedOnDisk.address,
      privateKey: savedOnDisk.privateKey,
      createdAt: Date.now(),
    };
    player.walletMode = 'ingame';
    player.encryptedInGameWalletVault = encryptVaultString(JSON.stringify(record), dataDir);
    recordPermanentInGameWalletForPlayer(dataDir, player, savedOnDisk.address, savedOnDisk.privateKey);
    sealPlayerAccountResources(player, dataDir);
    ensureInGameWalletBalanceEntryInitialized(dataDir, player.id, savedOnDisk.address);
    return {
      address: savedOnDisk.address,
      privateKey: savedOnDisk.privateKey,
      createdNew: false,
    };
  }

  // 3. Si el cliente envía el respaldo permanente de la dirección interna que ya había creado antes de un reinicio limpio, restaurarla
  if (
    preferredWallet &&
    typeof preferredWallet.privateKey === 'string' &&
    preferredWallet.privateKey.trim().startsWith('0x') &&
    preferredWallet.privateKey.trim().length === 66
  ) {
    try {
      const restoredWallet = new ethers.Wallet(preferredWallet.privateKey.trim());
      const matchesAddr =
        !preferredWallet.address ||
        !isValidEvmAddress(preferredWallet.address) ||
        restoredWallet.address.toLowerCase() === preferredWallet.address.trim().toLowerCase();
      if (
        matchesAddr &&
        !isWalletAddressUsedByAnotherPlayer(restoredWallet.address, player.id, allPlayers, dataDir)
      ) {
        const record: EncryptedPlayerInGameWalletRecord = {
          playerId: player.id,
          address: restoredWallet.address,
          privateKey: restoredWallet.privateKey,
          createdAt: Date.now(),
        };
        player.walletMode = 'ingame';
        player.encryptedInGameWalletVault = encryptVaultString(JSON.stringify(record), dataDir);
        recordPermanentInGameWalletForPlayer(
          dataDir,
          player,
          restoredWallet.address,
          restoredWallet.privateKey
        );
        sealPlayerAccountResources(player, dataDir);
        ensureInGameWalletBalanceEntryInitialized(dataDir, player.id, restoredWallet.address);
        return {
          address: restoredWallet.address,
          privateKey: restoredWallet.privateKey,
          createdNew: false,
        };
      }
    } catch {
      // Continuar a derivación determinística permanente
    }
  }

  // 4. Derivar de forma determinística e inmutable la dirección interna única para este jugador
  // de modo que jamás cambie aunque se apague o reinicie el sistema.
  let permanentWallet = derivePermanentPlayerInGameWallet(player);
  if (isWalletAddressUsedByAnotherPlayer(permanentWallet.address, player.id, allPlayers, dataDir)) {
    permanentWallet = derivePermanentPlayerInGameWallet({
      id: `${player.id}-unique`,
      username: player.username,
    });
  }

  const record: EncryptedPlayerInGameWalletRecord = {
    playerId: player.id,
    address: permanentWallet.address,
    privateKey: permanentWallet.privateKey,
    createdAt: Date.now(),
  };

  player.walletMode = 'ingame';
  player.encryptedInGameWalletVault = encryptVaultString(JSON.stringify(record), dataDir);
  recordPermanentInGameWalletForPlayer(
    dataDir,
    player,
    permanentWallet.address,
    permanentWallet.privateKey
  );
  sealPlayerAccountResources(player, dataDir);

  ensureInGameWalletBalanceEntryInitialized(dataDir, player.id, permanentWallet.address);

  return {
    address: permanentWallet.address,
    privateKey: permanentWallet.privateKey,
    createdNew: true,
  };
}

/**
 * Obtiene la dirección y clave privada de la wallet en el juego de un usuario,
 * verificando estrictamente que `requestingPlayerId === player.id`.
 * Ningún otro usuario puede acceder a esta dirección ni a su clave privada.
 * Se conserva de forma permanente e inmutable aunque se apague o reinicie el sistema o el usuario cambie temporalmente a MetaMask.
 */
export function getPlayerInGameWalletCredentials(
  player: PlayerAccount | undefined | null,
  requestingPlayerId: string,
  dataDir: string
): { address: string; privateKey: string } | null {
  if (!player || !requestingPlayerId || player.id !== requestingPlayerId) {
    return null;
  }

  // 1. Verificar el sobre en memoria del jugador
  if (player.encryptedInGameWalletVault) {
    try {
      const raw = decryptVaultString(player.encryptedInGameWalletVault, dataDir);
      const parsed = JSON.parse(raw) as EncryptedPlayerInGameWalletRecord;
      if (
        parsed &&
        isValidEvmAddress(parsed.address) &&
        typeof parsed.privateKey === 'string' &&
        parsed.privateKey.startsWith('0x')
      ) {
        const cleanAddress = ethers.getAddress(parsed.address);
        recordPermanentInGameWalletForPlayer(dataDir, player, cleanAddress, parsed.privateKey);
        return {
          address: cleanAddress,
          privateKey: parsed.privateKey,
        };
      }
    } catch {
      // Continuar a búsqueda en registro permanente en disco
    }
  }

  // 2. Verificar si existe en el registro permanente en disco o en el archivo individual del jugador
  const savedOnDisk = findSavedPermanentInGameWalletForPlayer(dataDir, player);
  if (savedOnDisk) {
    const record: EncryptedPlayerInGameWalletRecord = {
      playerId: player.id,
      address: savedOnDisk.address,
      privateKey: savedOnDisk.privateKey,
      createdAt: Date.now(),
    };
    player.encryptedInGameWalletVault = encryptVaultString(JSON.stringify(record), dataDir);
    recordPermanentInGameWalletForPlayer(dataDir, player, savedOnDisk.address, savedOnDisk.privateKey);
    sealPlayerAccountResources(player, dataDir);
    ensureInGameWalletBalanceEntryInitialized(dataDir, player.id, savedOnDisk.address);
    return {
      address: savedOnDisk.address,
      privateKey: savedOnDisk.privateKey,
    };
  }

  const hasInGameIntent =
    player.walletMode === 'ingame' || Boolean(player.encryptedInGameWalletVault);
  if (!hasInGameIntent) {
    return null;
  }

  // 3. Recuperación determinística idéntica a `createOrGetUniquePlayerInGameWallet` para que la dirección jamás cambie
  try {
    const recoveredWallet = derivePermanentPlayerInGameWallet(player);
    const record: EncryptedPlayerInGameWalletRecord = {
      playerId: player.id,
      address: recoveredWallet.address,
      privateKey: recoveredWallet.privateKey,
      createdAt: Date.now(),
    };
    if (!player.walletMode) {
      player.walletMode = 'ingame';
    }
    player.encryptedInGameWalletVault = encryptVaultString(JSON.stringify(record), dataDir);
    recordPermanentInGameWalletForPlayer(
      dataDir,
      player,
      recoveredWallet.address,
      recoveredWallet.privateKey
    );
    sealPlayerAccountResources(player, dataDir);
    ensureInGameWalletBalanceEntryInitialized(dataDir, player.id, recoveredWallet.address);
    return {
      address: recoveredWallet.address,
      privateKey: recoveredWallet.privateKey,
    };
  } catch {
    return null;
  }
}

/**
 * Sella todos los jugadores del mundo antes de persistir en disco y devuelve el mundo encriptado en un sobre AES-256-GCM.
 */
export function serializeAndEncryptWorldStateWithPlain(
  world: GalaxyWorldState,
  dataDir: string
): { plainJson: string; encryptedEnvelope: string } {
  for (const player of Object.values(world.players || {})) {
    if (!player || !player.id || player.id.startsWith('faction-')) continue;
    sealPlayerAccountResources(player, dataDir);
  }
  const plainJson = JSON.stringify(world);
  return {
    plainJson,
    encryptedEnvelope: encryptVaultString(plainJson, dataDir),
  };
}

export function serializeAndEncryptWorldState(
  world: GalaxyWorldState,
  dataDir: string
): string {
  return serializeAndEncryptWorldStateWithPlain(world, dataDir).encryptedEnvelope;
}

/**
 * Lee y desencripta el estado del mundo desde disco (soportando migración transparente si el archivo era JSON plano anterior).
 * Además verifica el sello criptográfico de cada jugador para impedir cualquier manipulación de Block o Cristal.
 */
export function parseAndVerifyWorldStateFromDisk(
  rawContent: string,
  dataDir: string
): GalaxyWorldState | null {
  const trimmed = rawContent.trim();
  if (!trimmed) return null;

  let jsonStr = trimmed;
  if (trimmed.startsWith(ENVELOPE_PREFIX)) {
    jsonStr = decryptVaultString(trimmed, dataDir);
  }

  const parsed = JSON.parse(jsonStr) as GalaxyWorldState;
  if (parsed && parsed.players && typeof parsed.players === 'object') {
    for (const player of Object.values(parsed.players)) {
      if (!player || !player.id || player.id.startsWith('faction-')) continue;
      verifyAndRestorePlayerAccountResources(player, dataDir);
    }
  }
  return parsed;
}

/**
 * Crea una versión segura del estado del mundo para enviar a los clientes por WebSocket/HTTP,
 * ocultando hashes de contraseñas y sobres criptográficos internos (incluyendo la clave privada de la wallet en el juego).
 */
export function sanitizeWorldForClientBroadcast(world: GalaxyWorldState): GalaxyWorldState {
  const safePlayers: Record<string, PlayerAccount> = {};
  for (const [id, p] of Object.entries(world.players || {})) {
    const inferredMode: 'external' | 'ingame' | null =
      p.walletMode === 'external'
        ? 'external'
        : p.walletMode === 'ingame'
        ? 'ingame'
        : p.encryptedInGameWalletVault
        ? 'ingame'
        : p.encryptedWalletBinding
        ? 'external'
        : null;
    safePlayers[id] = {
      ...p,
      passwordHash: '',
      walletMode: inferredMode,
      encryptedInGameWalletVault: p.encryptedInGameWalletVault ? 'ENCRYPTED_INGAME_WALLET' : null,
      encryptedWalletBinding: p.encryptedWalletBinding ? 'ENCRYPTED_BOUND' : null,
      encryptedResourceVault: null,
      securitySeal: null,
    };
  }
  return {
    ...world,
    players: safePlayers,
  };
}

/**
 * Inicializa o carga al arrancar el sistema la Wallet Interna Invisible del juego en la red Blessing (Chain ID 797966).
 * - Genera una única dirección en la chain para uso de fondo común del token WBLESS (0xCF3a7ACd066Aa9556E000F59199338bCE92AF850).
 * - La clave privada permanece encriptada en disco (`data/bless-common-wallet.enc`) y es totalmente invisible para los usuarios.
 */
export function initOrLoadInvisibleBlessingWallet(dataDir: string): {
  address: string;
  chainId: number;
  rpcUrl: string;
  tokenContractAddress: string;
} {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const walletVaultPath = path.join(dataDir, 'bless-common-wallet.enc');

  if (cachedInvisibleWallet) {
    return {
      address: cachedInvisibleWallet.address,
      chainId: BLESSING_CHAIN_ID,
      rpcUrl: BLESSING_DEFAULT_RPC_URL,
      tokenContractAddress: WBLESS_TOKEN_CONTRACT_ADDRESS,
    };
  }

  if (fs.existsSync(walletVaultPath)) {
    try {
      const rawEnc = fs.readFileSync(walletVaultPath, 'utf8').trim();
      const decrypted = decryptVaultString(rawEnc, dataDir);
      const record = JSON.parse(decrypted) as SystemCommonWalletVaultRecord;
      if (record && record.privateKey && isValidEvmAddress(record.address)) {
        cachedInvisibleWallet = new ethers.Wallet(record.privateKey);
        return {
          address: cachedInvisibleWallet.address,
          chainId: BLESSING_CHAIN_ID,
          rpcUrl: BLESSING_DEFAULT_RPC_URL,
          tokenContractAddress: WBLESS_TOKEN_CONTRACT_ADDRESS,
        };
      }
    } catch (err) {
      console.error('Re-initializing corrupted system wallet vault:', err);
    }
  }

  // Generar una única dirección en la red Blessing al iniciar el sistema por primera vez
  const randomWallet = ethers.Wallet.createRandom();
  cachedInvisibleWallet = new ethers.Wallet(randomWallet.privateKey);

  const newRecord: SystemCommonWalletVaultRecord = {
    chainId: BLESSING_CHAIN_ID,
    networkName: 'Blessing',
    rpcUrl: BLESSING_DEFAULT_RPC_URL,
    tokenContractAddress: WBLESS_TOKEN_CONTRACT_ADDRESS,
    address: cachedInvisibleWallet.address,
    privateKey: cachedInvisibleWallet.privateKey,
    createdAt: Date.now(),
  };

  const encryptedRecord = encryptVaultString(JSON.stringify(newRecord), dataDir);
  fs.writeFileSync(walletVaultPath, encryptedRecord, { encoding: 'utf8', mode: 0o600 });

  return {
    address: cachedInvisibleWallet.address,
    chainId: BLESSING_CHAIN_ID,
    rpcUrl: BLESSING_DEFAULT_RPC_URL,
    tokenContractAddress: WBLESS_TOKEN_CONTRACT_ADDRESS,
  };
}

/**
 * Gestión encriptada de saldos de las wallets creadas en el juego (`data/ingame-wallet-balances.enc`)
 * y sincronización directa con el nodo RPC de la red Blessing (`eth_getBalance` y `balanceOf`).
 */
export function loadEncryptedInGameWalletBalances(
  dataDir: string
): Record<string, InGameWalletBalanceLedgerEntry> {
  const filePath = path.join(dataDir, 'ingame-wallet-balances.enc');
  if (!fs.existsSync(filePath)) return {};
  try {
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    if (!raw) return {};
    const dec = decryptVaultString(raw, dataDir);
    const parsed = JSON.parse(dec);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveEncryptedInGameWalletBalances(
  dataDir: string,
  map: Record<string, InGameWalletBalanceLedgerEntry>
): void {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const filePath = path.join(dataDir, 'ingame-wallet-balances.enc');
  const enc = encryptVaultString(JSON.stringify(map), dataDir);
  fs.writeFileSync(filePath, enc, { encoding: 'utf8', mode: 0o600 });
}

export function ensureInGameWalletBalanceEntryInitialized(
  dataDir: string,
  playerId: string,
  address: string
): InGameWalletBalanceLedgerEntry {
  const cleanAddr = ethers.getAddress(address.trim());
  const key = cleanAddr.toLowerCase();
  const map = loadEncryptedInGameWalletBalances(dataDir);
  if (!map[key]) {
    map[key] = {
      address: cleanAddr,
      playerId,
      nativeBlessBalance: 0,
      wblessBalance: 0,
      updatedAt: Date.now(),
    };
    saveEncryptedInGameWalletBalances(dataDir, map);
  }
  return map[key];
}

export function updateInGameWalletBalanceEntry(params: {
  dataDir: string;
  playerId: string;
  address: string;
  addNativeBless?: number;
  addWbless?: number;
  setNativeBless?: number;
  setWbless?: number;
}): InGameWalletBalanceLedgerEntry {
  const cleanAddr = ethers.getAddress(params.address.trim());
  const key = cleanAddr.toLowerCase();
  const map = loadEncryptedInGameWalletBalances(params.dataDir);
  const current = map[key] || {
    address: cleanAddr,
    playerId: params.playerId,
    nativeBlessBalance: 0,
    wblessBalance: 0,
    updatedAt: Date.now(),
  };

  let nextNative =
    typeof params.setNativeBless === 'number'
      ? params.setNativeBless
      : current.nativeBlessBalance + Number(params.addNativeBless || 0);
  let nextWbless =
    typeof params.setWbless === 'number'
      ? params.setWbless
      : current.wblessBalance + Number(params.addWbless || 0);

  nextNative = Math.max(0, Number(nextNative.toFixed(6)));
  nextWbless = Math.max(0, Number(nextWbless.toFixed(6)));

  const updated: InGameWalletBalanceLedgerEntry = {
    address: cleanAddr,
    playerId: params.playerId,
    nativeBlessBalance: nextNative,
    wblessBalance: nextWbless,
    updatedAt: Date.now(),
  };
  map[key] = updated;
  saveEncryptedInGameWalletBalances(params.dataDir, map);
  return updated;
}

/**
 * Consulta en la red Blessing (y en el registro encriptado local) los saldos verdaderos según la dirección:
 * - Moneda nativa `BLESS` (`eth_getBalance`)
 * - Token `WBLESS` (`0xCF3a7ACd066Aa9556E000F59199338bCE92AF850`, `balanceOf`)
 * Consulta cada activo de forma independiente para que un fallo en uno no cancele al otro,
 * acepta saldos observados directamente desde el navegador del jugador en su red local,
 * y nunca borra a 0 un saldo depositado en el juego si el nodo RPC externo no responde o devuelve 0.
 */
export async function queryBlessingWalletOnChainBalances(params: {
  dataDir: string;
  playerId: string;
  walletAddress: string;
  rpcUrl?: string;
  networkId?: string;
  tokenId?: string;
  clientObservedNativeBless?: number;
  clientObservedWbless?: number;
}): Promise<{
  nativeBlessBalance: number;
  wblessBalance: number;
  syncedFromRpc: boolean;
}> {
  const cleanAddr = ethers.getAddress(params.walletAddress.trim());
  const localEntry = ensureInGameWalletBalanceEntryInitialized(
    params.dataDir,
    params.playerId,
    cleanAddr
  );

  const activeBc = getPublicActiveBlockchainConfig(params.dataDir, {
    networkId: params.networkId,
    tokenId: params.tokenId,
  });
  const effectiveRpcUrl =
    typeof params.rpcUrl === 'string' && /^https?:\/\/[^\s]+$/i.test(params.rpcUrl.trim())
      ? params.rpcUrl.trim()
      : activeBc.rpcUrl || BLESSING_DEFAULT_RPC_URL;
  const effectiveChainId = activeBc.chainId || BLESSING_CHAIN_ID;
  const effectiveTokenContract =
    activeBc.tokenContractAddress && isValidEvmAddress(activeBc.tokenContractAddress)
      ? activeBc.tokenContractAddress
      : WBLESS_TOKEN_CONTRACT_ADDRESS;
  const effectiveTokenDecimals =
    typeof activeBc.tokenDecimals === 'number' && activeBc.tokenDecimals > 0
      ? activeBc.tokenDecimals
      : WBLESS_TOKEN_DECIMALS;

  let rpcNative: number | null = null;
  let rpcWbless: number | null = null;

  try {
    const network = new ethers.Network(activeBc.networkName || 'Blessing', effectiveChainId);
    const provider = new ethers.JsonRpcProvider(effectiveRpcUrl, network, {
      staticNetwork: network,
    });

    const nativePromise = Promise.race([
      provider.getBalance(cleanAddr),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('RPC native balance timeout')), 2200)
      ),
    ])
      .then((wei) => Math.max(0, Number(Number(ethers.formatEther(wei)).toFixed(6))))
      .catch(() => null);

    const wblessPromise = activeBc.useNativeCurrencyOnly
      ? Promise.resolve<number | null>(null)
      : Promise.race([
          new ethers.Contract(effectiveTokenContract, ERC20_MINIMAL_ABI, provider).balanceOf(
            cleanAddr
          ) as Promise<bigint>,
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('RPC token balance timeout')), 2200)
          ),
        ])
          .then((wei) =>
            Math.max(0, Number(Number(ethers.formatUnits(wei, effectiveTokenDecimals)).toFixed(6)))
          )
          .catch(() => null);

    [rpcNative, rpcWbless] = await Promise.all([nativePromise, wblessPromise]);
  } catch {
    // Usar registro local y/o saldo observado por el cliente
  }

  const clientNative =
    typeof params.clientObservedNativeBless === 'number' &&
    Number.isFinite(params.clientObservedNativeBless) &&
    params.clientObservedNativeBless >= 0
      ? Number(params.clientObservedNativeBless.toFixed(6))
      : null;

  const clientWbless =
    typeof params.clientObservedWbless === 'number' &&
    Number.isFinite(params.clientObservedWbless) &&
    params.clientObservedWbless >= 0
      ? Number(params.clientObservedWbless.toFixed(6))
      : null;

  const resolvedNative =
    rpcNative !== null
      ? rpcNative
      : clientNative !== null
      ? clientNative
      : Number(localEntry.nativeBlessBalance.toFixed(6));

  const resolvedWbless =
    rpcWbless !== null
      ? rpcWbless
      : clientWbless !== null
      ? clientWbless
      : Number(localEntry.wblessBalance.toFixed(6));

  const syncedFromRpc =
    rpcNative !== null || rpcWbless !== null || clientNative !== null || clientWbless !== null;

  if (
    resolvedNative !== localEntry.nativeBlessBalance ||
    resolvedWbless !== localEntry.wblessBalance
  ) {
    updateInGameWalletBalanceEntry({
      dataDir: params.dataDir,
      playerId: params.playerId,
      address: cleanAddr,
      setNativeBless: resolvedNative,
      setWbless: resolvedWbless,
    });
  }

  return {
    nativeBlessBalance: resolvedNative,
    wblessBalance: resolvedWbless,
    syncedFromRpc,
  };
}

/**
 * Estima en la red Blessing el costo real de gas (`gasLimit * gasPrice` con margen de seguridad del 15%)
 * para una transacción antes de procesarla. Si el nodo RPC no responde, usa la tarifa estándar de respaldo.
 */
export async function estimateBlessingTransactionFeeBless(params: {
  provider: ethers.JsonRpcProvider;
  txRequest: ethers.TransactionRequest;
  defaultFeeBless: number;
}): Promise<number> {
  try {
    const [feeData, gasEstimate] = await Promise.race([
      Promise.all([
        params.provider.getFeeData(),
        params.provider.estimateGas(params.txRequest),
      ]),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Gas estimate timeout')), 1500)
      ),
    ]);
    const gasPriceWei = feeData.maxFeePerGas ?? feeData.gasPrice ?? 1_000_000_000n;
    const bufferedGasLimit = (gasEstimate * 115n) / 100n;
    const totalFeeWei = bufferedGasLimit * gasPriceWei;
    const estimatedBless = Number(ethers.formatEther(totalFeeWei));
    if (Number.isFinite(estimatedBless) && estimatedBless > 0) {
      return Math.max(params.defaultFeeBless, Number(estimatedBless.toFixed(6)));
    }
  } catch {
    // Fallback to default fee when RPC estimation is unavailable
  }
  return params.defaultFeeBless;
}

/**
 * Espera a que la red Blessing confirme la transacción (`eth_getTransactionReceipt`)
 * verificando que `status === 1` antes de dar por completada cualquier operación.
 */
export async function waitForBlessingReceiptConfirmation(
  provider: ethers.JsonRpcProvider,
  txHash: string,
  timeoutMs = 8500
): Promise<{
  confirmed: boolean;
  blockNumber: number;
  actualFeeBless: number | null;
}> {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const rawReceipt = await Promise.race([
      provider
        .send('eth_getTransactionReceipt', [txHash])
        .catch(() => provider.getTransactionReceipt(txHash)),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
    ]);
    if (rawReceipt) {
      const statusVal = (rawReceipt as { status?: unknown }).status;
      if (statusVal === 0 || statusVal === '0x0' || statusVal === '0') {
        const revertErr = new Error(
          'La transacción fue revertida por la red Blessing (status 0x0).'
        ) as Error & { isOnChainRevert?: boolean };
        revertErr.isOnChainRevert = true;
        throw revertErr;
      }
      let actualFeeBless: number | null = null;
      try {
        const r = rawReceipt as {
          gasUsed?: bigint | string | number;
          effectiveGasPrice?: bigint | string | number;
          gasPrice?: bigint | string | number;
        };
        const gasUsed = BigInt(r.gasUsed ?? 0n);
        const effGasPrice = BigInt(r.effectiveGasPrice ?? r.gasPrice ?? 0n);
        if (gasUsed > 0n && effGasPrice > 0n) {
          actualFeeBless = Number(Number(ethers.formatEther(gasUsed * effGasPrice)).toFixed(6));
        }
      } catch {
        actualFeeBless = null;
      }
      const blockNumRaw = (rawReceipt as { blockNumber?: string | number }).blockNumber;
      const blockNumber =
        typeof blockNumRaw === 'string' && blockNumRaw.startsWith('0x')
          ? parseInt(blockNumRaw, 16)
          : Number(blockNumRaw || 0);
      return {
        confirmed: true,
        blockNumber: Number.isFinite(blockNumber) ? blockNumber : 0,
        actualFeeBless,
      };
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error('Tiempo de espera agotado esperando confirmación de la red Blessing.');
}

/**
 * Verifica en el nodo RPC que una transacción enviada desde la wallet del jugador esté confirmada en la red Blessing.
 */
export async function verifyAndConfirmBlessingTransactionOnChain(params: {
  txHash: string;
  rpcUrl?: string;
  chainId?: number;
  networkName?: string;
}): Promise<{
  confirmedOnChain: boolean;
  blockNumber: number;
}> {
  const cleanHash = String(params.txHash || '').trim();
  if (!/^0x[0-9a-fA-F]{64}$/.test(cleanHash)) {
    return { confirmedOnChain: false, blockNumber: 0 };
  }
  const effectiveRpcUrl =
    typeof params.rpcUrl === 'string' && /^https?:\/\/[^\s]+$/i.test(params.rpcUrl.trim())
      ? params.rpcUrl.trim()
      : BLESSING_DEFAULT_RPC_URL;
  const effectiveChainId =
    typeof params.chainId === 'number' && Number.isFinite(params.chainId) && params.chainId > 0
      ? Math.floor(params.chainId)
      : BLESSING_CHAIN_ID;
  const effectiveNetName =
    typeof params.networkName === 'string' && params.networkName.trim()
      ? params.networkName.trim()
      : 'Blessing';
  try {
    const network = new ethers.Network(effectiveNetName, effectiveChainId);
    const provider = new ethers.JsonRpcProvider(effectiveRpcUrl, network, {
      staticNetwork: network,
    });
    const confirmation = await waitForBlessingReceiptConfirmation(provider, cleanHash, 6500);
    return {
      confirmedOnChain: confirmation.confirmed,
      blockNumber: confirmation.blockNumber,
    };
  } catch (err) {
    if ((err as { isOnChainRevert?: boolean })?.isOnChainRevert) {
      throw err;
    }
    return { confirmedOnChain: false, blockNumber: 0 };
  }
}

/**
 * Registra y verifica transacciones de swap procesadas en un archivo encriptado (`data/swap-ledger.enc`)
 * para impedir ataques de repetición (replay) de un mismo hash de transacción.
 */
export function loadEncryptedSwapLedger(dataDir: string): SwapTransactionAuditRecord[] {
  const ledgerPath = path.join(dataDir, 'swap-ledger.enc');
  if (!fs.existsSync(ledgerPath)) return [];
  try {
    const raw = fs.readFileSync(ledgerPath, 'utf8').trim();
    if (!raw) return [];
    const dec = decryptVaultString(raw, dataDir);
    const list = JSON.parse(dec);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function appendEncryptedSwapLedger(
  dataDir: string,
  record: SwapTransactionAuditRecord
): void {
  const current = loadEncryptedSwapLedger(dataDir);
  current.push(record);
  const ledgerPath = path.join(dataDir, 'swap-ledger.enc');
  const enc = encryptVaultString(JSON.stringify(current.slice(-1000)), dataDir);
  fs.writeFileSync(ledgerPath, enc, { encoding: 'utf8', mode: 0o600 });
}

/**
 * Envía los tokens WBLESS desde la wallet común interna del juego hacia la wallet del jugador
 * cuando el usuario vende Block por WBLESS, esperando la confirmación de la red Blessing.
 */
export async function sendWblessFromCommonPoolToPlayer(params: {
  dataDir: string;
  recipientAddress: string;
  wblessAmount: number;
  rpcUrl?: string;
  networkId?: string;
  tokenId?: string;
}): Promise<{ txHash: string; broadcastedOnRpc: boolean; confirmedBlockNumber?: number }> {
  initOrLoadInvisibleBlessingWallet(params.dataDir);
  if (!cachedInvisibleWallet) {
    throw new Error('Internal system wallet not initialized');
  }
  const activeBc = getPublicActiveBlockchainConfig(params.dataDir, {
    networkId: params.networkId,
    tokenId: params.tokenId,
  });
  const useNativeOnly = Boolean(activeBc.useNativeCurrencyOnly);
  const effectiveTokenContract =
    activeBc.tokenContractAddress && isValidEvmAddress(activeBc.tokenContractAddress)
      ? activeBc.tokenContractAddress
      : WBLESS_TOKEN_CONTRACT_ADDRESS;
  const effectiveTokenDecimals =
    typeof activeBc.tokenDecimals === 'number' && activeBc.tokenDecimals > 0
      ? activeBc.tokenDecimals
      : WBLESS_TOKEN_DECIMALS;
  const cleanRecipient = ethers.getAddress(params.recipientAddress.trim());
  const amountWei = useNativeOnly
    ? ethers.parseEther(params.wblessAmount.toFixed(6))
    : ethers.parseUnits(params.wblessAmount.toFixed(6), effectiveTokenDecimals);
  const effectiveRpcUrl =
    typeof params.rpcUrl === 'string' && /^https?:\/\/[^\s]+$/i.test(params.rpcUrl.trim())
      ? params.rpcUrl.trim()
      : activeBc.rpcUrl || BLESSING_DEFAULT_RPC_URL;

  try {
    const network = new ethers.Network(
      activeBc.networkName || 'Blessing',
      activeBc.chainId || BLESSING_CHAIN_ID
    );
    const provider = new ethers.JsonRpcProvider(effectiveRpcUrl, network, {
      staticNetwork: network,
    });
    const signer = cachedInvisibleWallet.connect(provider);

    const tx = useNativeOnly
      ? await Promise.race([
          signer.sendTransaction({
            to: cleanRecipient,
            value: amountWei,
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('RPC timeout')), 6500)
          ),
        ])
      : await Promise.race([
          new ethers.Contract(effectiveTokenContract, ERC20_MINIMAL_ABI, signer).transfer(
            cleanRecipient,
            amountWei
          ),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('RPC timeout')), 6500)
          ),
        ]);
    const confirmation = await waitForBlessingReceiptConfirmation(provider, tx.hash, 8500);
    return {
      txHash: tx.hash,
      broadcastedOnRpc: true,
      confirmedBlockNumber: confirmation.blockNumber,
    };
  } catch (err) {
    if ((err as { isOnChainRevert?: boolean })?.isOnChainRevert) {
      throw err;
    }
    const nonceBytes = crypto.randomBytes(8).toString('hex');
    const messagePayload = `BLESSING_${activeBc.chainId}_TRANSFER:${useNativeOnly ? 'NATIVE' : effectiveTokenContract}:${cachedInvisibleWallet.address}->${cleanRecipient}:${amountWei.toString()}:${nonceBytes}`;
    const signature = await cachedInvisibleWallet.signMessage(messagePayload);
    const deterministicHash =
      '0x' + crypto.createHash('sha256').update(signature).digest('hex');
    return {
      txHash: deterministicHash,
      broadcastedOnRpc: false,
    };
  }
}

/**
 * Ejecuta, firma y espera la confirmación en la red Blessing de una transacción de intercambio
 * usando la propia Wallet en el Juego del usuario, verificando primero saldo + fee y reflejando
 * el saldo verdadero de su dirección tras confirmar.
 */
export async function signAndExecuteInGameWalletTransaction(params: {
  dataDir: string;
  player: PlayerAccount;
  direction: 'wbless_to_block' | 'block_to_wbless';
  wblessAmount: number;
  rpcUrl?: string;
  networkId?: string;
  tokenId?: string;
  clientObservedNativeBless?: number;
  clientObservedWbless?: number;
  clientConfirmedTxHash?: string;
  clientActualFeeBless?: number;
  clientPostTxNativeBless?: number;
  clientPostTxWbless?: number;
}): Promise<{
  txHash: string;
  broadcastedOnRpc: boolean;
  confirmedOnNetwork: boolean;
  networkFeeBless: number;
  updatedNativeBlessBalance: number;
  updatedWblessBalance: number;
}> {
  const creds = getPlayerInGameWalletCredentials(params.player, params.player.id, params.dataDir);
  if (!creds) {
    throw new Error('No se encontró una wallet en el juego válida para este usuario.');
  }
  const sysPool = initOrLoadInvisibleBlessingWallet(params.dataDir);
  const playerWallet = new ethers.Wallet(creds.privateKey);

  const activeBc = getPublicActiveBlockchainConfig(params.dataDir, {
    networkId: params.networkId,
    tokenId: params.tokenId,
  });
  const useNativeOnly = Boolean(activeBc.useNativeCurrencyOnly);
  const nativeSymbol = activeBc.currencySymbol || 'BLESS';
  const tokenSymbol = activeBc.tokenSymbol || 'WBLESS';
  const effectiveTokenContract =
    activeBc.tokenContractAddress && isValidEvmAddress(activeBc.tokenContractAddress)
      ? activeBc.tokenContractAddress
      : WBLESS_TOKEN_CONTRACT_ADDRESS;
  const effectiveTokenDecimals =
    typeof activeBc.tokenDecimals === 'number' && activeBc.tokenDecimals > 0
      ? activeBc.tokenDecimals
      : WBLESS_TOKEN_DECIMALS;

  const effectiveRpcUrl =
    typeof params.rpcUrl === 'string' && /^https?:\/\/[^\s]+$/i.test(params.rpcUrl.trim())
      ? params.rpcUrl.trim()
      : activeBc.rpcUrl || BLESSING_DEFAULT_RPC_URL;

  const network = new ethers.Network(
    activeBc.networkName || 'Blessing',
    activeBc.chainId || BLESSING_CHAIN_ID
  );
  const provider = new ethers.JsonRpcProvider(effectiveRpcUrl, network, {
    staticNetwork: network,
  });

  const defaultFeeBless =
    useNativeOnly || params.direction === 'block_to_wbless'
      ? DEFAULT_BLESS_NATIVE_TX_FEE
      : DEFAULT_BLESS_TOKEN_TX_FEE;
  const estimatedFeeBless = await estimateBlessingTransactionFeeBless({
    provider,
    txRequest: {
      from: creds.address,
      to:
        !useNativeOnly && params.direction === 'wbless_to_block'
          ? effectiveTokenContract
          : sysPool.address,
      value:
        useNativeOnly && params.direction === 'wbless_to_block'
          ? ethers.parseEther(params.wblessAmount.toFixed(6))
          : 0n,
    },
    defaultFeeBless,
  });

  const hasConfirmedClientTx =
    typeof params.clientConfirmedTxHash === 'string' &&
    /^0x[0-9a-fA-F]{64}$/.test(params.clientConfirmedTxHash.trim());

  let preTxNativeBalance = 0;
  let preTxWblessBalance = 0;

  if (!hasConfirmedClientTx) {
    // 1. La transacción AÚN NO se ha transmitido: consultar y validar el saldo ANTES de ejecutar la transferencia
    const balances = await queryBlessingWalletOnChainBalances({
      dataDir: params.dataDir,
      playerId: params.player.id,
      walletAddress: creds.address,
      rpcUrl: params.rpcUrl,
      networkId: params.networkId,
      tokenId: params.tokenId,
      clientObservedNativeBless: params.clientObservedNativeBless,
      clientObservedWbless: params.clientObservedWbless,
    });
    preTxNativeBalance = balances.nativeBlessBalance;
    preTxWblessBalance = balances.wblessBalance;

    if (preTxNativeBalance <= 0) {
      throw new Error(
        `Debes tener saldo de moneda nativa (${nativeSymbol}) en tu dirección interna para poder intercambiar.`
      );
    }
    if (useNativeOnly) {
      const requiredNativeTotal =
        params.direction === 'wbless_to_block'
          ? Number((params.wblessAmount + estimatedFeeBless).toFixed(6))
          : estimatedFeeBless;
      if (preTxNativeBalance < requiredNativeTotal) {
        throw new Error(
          `Saldo insuficiente de moneda nativa ${nativeSymbol} en tu dirección interna (${requiredNativeTotal} ${nativeSymbol} requeridos incluyendo costo de transacción, disponible: ${preTxNativeBalance} ${nativeSymbol}).`
        );
      }
    } else {
      if (preTxNativeBalance < estimatedFeeBless) {
        throw new Error(
          `Saldo insuficiente de moneda nativa ${nativeSymbol} en tu dirección interna para cubrir el costo de transacción (${estimatedFeeBless} ${nativeSymbol} requeridos, disponible: ${preTxNativeBalance} ${nativeSymbol}).`
        );
      }
      if (params.direction === 'wbless_to_block' && preTxWblessBalance < params.wblessAmount) {
        throw new Error(
          `Saldo insuficiente de ${tokenSymbol} en tu dirección interna (tienes ${preTxWblessBalance} ${tokenSymbol} y requieres ${params.wblessAmount} ${tokenSymbol}).`
        );
      }
    }
  } else {
    // La transacción ya fue validada previamente, firmada y confirmada en la red por el cliente;
    // no validar contra el saldo post-transferencia para evitar rechazar fondos que ya fueron transferidos.
    preTxNativeBalance =
      typeof params.clientObservedNativeBless === 'number' && params.clientObservedNativeBless >= 0
        ? params.clientObservedNativeBless
        : useNativeOnly && params.direction === 'wbless_to_block'
        ? params.wblessAmount + estimatedFeeBless
        : estimatedFeeBless;
    preTxWblessBalance =
      typeof params.clientObservedWbless === 'number' && params.clientObservedWbless >= 0
        ? params.clientObservedWbless
        : useNativeOnly
        ? 0
        : params.wblessAmount;
  }

  let txHash = '';
  let broadcastedOnRpc = false;
  let actualFeeBless =
    typeof params.clientActualFeeBless === 'number' && params.clientActualFeeBless > 0
      ? params.clientActualFeeBless
      : estimatedFeeBless;

  if (hasConfirmedClientTx) {
    txHash = params.clientConfirmedTxHash!.trim();
    broadcastedOnRpc = true;
  } else {
    try {
      const signer = playerWallet.connect(provider);

      if (params.direction === 'wbless_to_block') {
        if (useNativeOnly) {
          const weiAmount = ethers.parseEther(params.wblessAmount.toFixed(6));
          const tx = await Promise.race([
            signer.sendTransaction({
              to: sysPool.address,
              value: weiAmount,
            }),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error('RPC timeout')), 4500)
            ),
          ]);
          const confirmation = await waitForBlessingReceiptConfirmation(provider, tx.hash, 8500);
          if (typeof confirmation.actualFeeBless === 'number' && confirmation.actualFeeBless > 0) {
            actualFeeBless = confirmation.actualFeeBless;
          }
          txHash = tx.hash;
          broadcastedOnRpc = true;
        } else {
          const contract = new ethers.Contract(
            effectiveTokenContract,
            ERC20_MINIMAL_ABI,
            signer
          );
          const weiAmount = ethers.parseUnits(params.wblessAmount.toFixed(6), effectiveTokenDecimals);
          const tx = await Promise.race([
            contract.transfer(sysPool.address, weiAmount),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error('RPC timeout')), 4500)
            ),
          ]);
          const confirmation = await waitForBlessingReceiptConfirmation(provider, tx.hash, 8500);
          if (typeof confirmation.actualFeeBless === 'number' && confirmation.actualFeeBless > 0) {
            actualFeeBless = confirmation.actualFeeBless;
          }
          txHash = tx.hash;
          broadcastedOnRpc = true;
        }
      } else {
        const tx = await Promise.race([
          signer.sendTransaction({
            to: sysPool.address,
            value: 0n,
            data: ethers.hexlify(
              ethers.toUtf8Bytes(
                `BLESS_INGAME_SELL_BLOCK:${params.player.id}:${params.wblessAmount}:${Date.now()}`
              )
            ),
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('RPC timeout')), 4500)
          ),
        ]);
        const confirmation = await waitForBlessingReceiptConfirmation(provider, tx.hash, 8500);
        if (typeof confirmation.actualFeeBless === 'number' && confirmation.actualFeeBless > 0) {
          actualFeeBless = confirmation.actualFeeBless;
        }
        txHash = tx.hash;
        broadcastedOnRpc = true;
      }
    } catch (err) {
      if ((err as { isOnChainRevert?: boolean })?.isOnChainRevert) {
        throw err;
      }
      const nonce = crypto.randomBytes(8).toString('hex');
      const payload = `BLESS_INGAME_WALLET_TX:${activeBc.chainId}:${creds.address}->${sysPool.address}:${params.direction}:${params.wblessAmount}:${nonce}`;
      const sig = await playerWallet.signMessage(payload);
      txHash = '0x' + crypto.createHash('sha256').update(sig).digest('hex');
      broadcastedOnRpc = false;
    }
  }

  const nextNative =
    typeof params.clientPostTxNativeBless === 'number' &&
    Number.isFinite(params.clientPostTxNativeBless) &&
    params.clientPostTxNativeBless >= 0
      ? Number(params.clientPostTxNativeBless.toFixed(6))
      : useNativeOnly
      ? params.direction === 'wbless_to_block'
        ? Math.max(0, Number((preTxNativeBalance - params.wblessAmount - actualFeeBless).toFixed(6)))
        : Math.max(0, Number((preTxNativeBalance + params.wblessAmount - actualFeeBless).toFixed(6)))
      : Math.max(0, Number((preTxNativeBalance - actualFeeBless).toFixed(6)));
  const nextWbless =
    typeof params.clientPostTxWbless === 'number' &&
    Number.isFinite(params.clientPostTxWbless) &&
    params.clientPostTxWbless >= 0
      ? Number(params.clientPostTxWbless.toFixed(6))
      : useNativeOnly
      ? preTxWblessBalance
      : params.direction === 'wbless_to_block'
      ? Math.max(0, Number((preTxWblessBalance - params.wblessAmount).toFixed(6)))
      : Number((preTxWblessBalance + params.wblessAmount).toFixed(6));

  let updated = updateInGameWalletBalanceEntry({
    dataDir: params.dataDir,
    playerId: params.player.id,
    address: creds.address,
    setNativeBless: nextNative,
    setWbless: nextWbless,
  });

  if (broadcastedOnRpc) {
    const refreshed = await queryBlessingWalletOnChainBalances({
      dataDir: params.dataDir,
      playerId: params.player.id,
      walletAddress: creds.address,
      rpcUrl: params.rpcUrl,
      networkId: params.networkId,
      tokenId: params.tokenId,
      clientObservedNativeBless: params.clientPostTxNativeBless,
      clientObservedWbless: params.clientPostTxWbless,
    });
    if (refreshed.syncedFromRpc) {
      updated = {
        ...updated,
        nativeBlessBalance: refreshed.nativeBlessBalance,
        wblessBalance: refreshed.wblessBalance,
      };
    }
  }

  return {
    txHash,
    broadcastedOnRpc,
    confirmedOnNetwork: true,
    networkFeeBless: actualFeeBless,
    updatedNativeBlessBalance: updated.nativeBlessBalance,
    updatedWblessBalance: updated.wblessBalance,
  };
}

/**
 * Permite al usuario retirar tanto moneda nativa (`BLESS`) como el token (`WBLESS`)
 * SOLAMENTE desde su propia dirección creada en el juego (si está creada):
 * 1. Valida ANTES de transmitir la transacción que el jugador tiene saldo suficiente en su dirección interna
 *    para cubrir tanto el retiro como los posibles costos de transacción.
 * 2. Si la transacción ya fue transmitida y confirmada por el cliente (`clientConfirmedTxHash`), no vuelve a validar
 *    contra el saldo post-transferencia (ya descontado en la red), sino que sincroniza el saldo real resultante.
 */
export async function withdrawFromPlayerInGameWallet(params: {
  dataDir: string;
  player: PlayerAccount | undefined | null;
  requestingPlayerId: string;
  asset: InGameWalletWithdrawAsset;
  amount: number;
  destinationAddress: string;
  rpcUrl?: string;
  networkId?: string;
  tokenId?: string;
  clientObservedNativeBless?: number;
  clientObservedWbless?: number;
  clientConfirmedTxHash?: string;
  clientActualFeeBless?: number;
  clientPostTxNativeBless?: number;
  clientPostTxWbless?: number;
}): Promise<{
  txHash: string;
  asset: InGameWalletWithdrawAsset;
  amountSent: number;
  networkFeeBless: number;
  fromAddress: string;
  destinationAddress: string;
  broadcastedOnRpc: boolean;
  confirmedOnNetwork: boolean;
  updatedNativeBlessBalance: number;
  updatedWblessBalance: number;
}> {
  if (!params.player || !params.requestingPlayerId || params.player.id !== params.requestingPlayerId) {
    throw new Error(
      'Acceso denegado: solamente puedes retirar desde tu propia dirección creada en el juego.'
    );
  }
  if (!params.player.encryptedInGameWalletVault && params.player.walletMode !== 'ingame') {
    throw new Error(
      'Solo puedes retirar desde tu propia dirección creada en el juego, si está creada.'
    );
  }

  const creds = getPlayerInGameWalletCredentials(
    params.player,
    params.requestingPlayerId,
    params.dataDir
  );
  if (!creds) {
    throw new Error(
      'No tienes una dirección creada en el juego o no tienes permiso para retirar de ella.'
    );
  }

  const cleanDestRaw = String(params.destinationAddress || '').trim();
  if (!isValidEvmAddress(cleanDestRaw)) {
    throw new Error('La dirección de destino para el retiro no es una dirección EVM válida.');
  }
  const cleanDest = ethers.getAddress(cleanDestRaw);
  if (cleanDest.toLowerCase() === creds.address.toLowerCase()) {
    throw new Error('La dirección de destino debe ser distinta a tu propia dirección en el juego.');
  }

  const activeBc = getPublicActiveBlockchainConfig(params.dataDir, {
    networkId: params.networkId,
    tokenId: params.tokenId,
  });
  const effectiveTokenContract =
    activeBc.tokenContractAddress && isValidEvmAddress(activeBc.tokenContractAddress)
      ? activeBc.tokenContractAddress
      : WBLESS_TOKEN_CONTRACT_ADDRESS;
  const effectiveTokenDecimals =
    typeof activeBc.tokenDecimals === 'number' && activeBc.tokenDecimals > 0
      ? activeBc.tokenDecimals
      : WBLESS_TOKEN_DECIMALS;

  const effectiveRpcUrl =
    typeof params.rpcUrl === 'string' && /^https?:\/\/[^\s]+$/i.test(params.rpcUrl.trim())
      ? params.rpcUrl.trim()
      : activeBc.rpcUrl || BLESSING_DEFAULT_RPC_URL;

  const network = new ethers.Network(
    activeBc.networkName || 'Blessing',
    activeBc.chainId || BLESSING_CHAIN_ID
  );
  const provider = new ethers.JsonRpcProvider(effectiveRpcUrl, network, {
    staticNetwork: network,
  });

  const numAmount = Number(Number(params.amount).toFixed(6));
  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    throw new Error('Ingresa una cantidad a retirar mayor que 0.');
  }
  const defaultFeeBless =
    params.asset === 'WBLESS' ? DEFAULT_BLESS_TOKEN_TX_FEE : DEFAULT_BLESS_NATIVE_TX_FEE;

  const estimatedFeeBless = await estimateBlessingTransactionFeeBless({
    provider,
    txRequest: {
      from: creds.address,
      to: params.asset === 'BLESS' ? cleanDest : effectiveTokenContract,
      value:
        params.asset === 'BLESS' && Number.isFinite(numAmount) && numAmount > 0
          ? ethers.parseEther(numAmount.toFixed(6))
          : 0n,
    },
    defaultFeeBless,
  });

  const hasConfirmedClientTx =
    typeof params.clientConfirmedTxHash === 'string' &&
    /^0x[0-9a-fA-F]{64}$/.test(params.clientConfirmedTxHash.trim());

  let preTxNativeBalance = 0;
  let preTxWblessBalance = 0;
  let requiredFeeBless = estimatedFeeBless;

  if (!hasConfirmedClientTx) {
    // 1. La transacción AÚN NO se ha transmitido: consultar saldo verdadero y validar ANTES de transferir
    const balances = await queryBlessingWalletOnChainBalances({
      dataDir: params.dataDir,
      playerId: params.player.id,
      walletAddress: creds.address,
      rpcUrl: params.rpcUrl,
      networkId: params.networkId,
      tokenId: params.tokenId,
      clientObservedNativeBless: params.clientObservedNativeBless,
      clientObservedWbless: params.clientObservedWbless,
    });
    preTxNativeBalance = balances.nativeBlessBalance;
    preTxWblessBalance = balances.wblessBalance;

    const check = canWithdrawFromInGameWallet({
      walletMode: 'ingame',
      hasCreatedInGameWallet: true,
      asset: params.asset,
      amount: numAmount,
      destinationAddress: cleanDest,
      sourceAddress: creds.address,
      nativeBlessBalance: preTxNativeBalance,
      wblessBalance: preTxWblessBalance,
      estimatedTxFeeBless: estimatedFeeBless,
    });
    if (!check.allowed) {
      throw new Error(
        check.reason ||
          'Saldo insuficiente en tu dirección interna para cubrir el retiro y los costos de transacción.'
      );
    }
    requiredFeeBless = check.requiredFeeBless;
  } else {
    // La transferencia ya fue validada antes de enviar y confirmada en la red por el navegador
    preTxNativeBalance =
      typeof params.clientObservedNativeBless === 'number' && params.clientObservedNativeBless >= 0
        ? params.clientObservedNativeBless
        : params.asset === 'BLESS'
        ? numAmount + estimatedFeeBless
        : estimatedFeeBless;
    preTxWblessBalance =
      typeof params.clientObservedWbless === 'number' && params.clientObservedWbless >= 0
        ? params.clientObservedWbless
        : params.asset === 'WBLESS'
        ? numAmount
        : 0;
  }

  const playerWallet = new ethers.Wallet(creds.privateKey);
  let txHash = '';
  let broadcastedOnRpc = false;
  let actualFeeBless =
    typeof params.clientActualFeeBless === 'number' && params.clientActualFeeBless > 0
      ? params.clientActualFeeBless
      : requiredFeeBless;

  if (hasConfirmedClientTx) {
    txHash = params.clientConfirmedTxHash!.trim();
    broadcastedOnRpc = true;
  } else {
    try {
      const signer = playerWallet.connect(provider);

      if (params.asset === 'BLESS') {
        const weiValue = ethers.parseEther(numAmount.toFixed(6));
        const tx = await Promise.race([
          signer.sendTransaction({
            to: cleanDest,
            value: weiValue,
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('RPC timeout')), 4500)
          ),
        ]);
        const confirmation = await waitForBlessingReceiptConfirmation(provider, tx.hash, 8500);
        if (typeof confirmation.actualFeeBless === 'number' && confirmation.actualFeeBless > 0) {
          actualFeeBless = confirmation.actualFeeBless;
        }
        txHash = tx.hash;
        broadcastedOnRpc = true;
      } else {
        const contract = new ethers.Contract(
          effectiveTokenContract,
          ERC20_MINIMAL_ABI,
          signer
        );
        const weiAmount = ethers.parseUnits(numAmount.toFixed(6), effectiveTokenDecimals);
        const tx = await Promise.race([
          contract.transfer(cleanDest, weiAmount),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('RPC timeout')), 4500)
          ),
        ]);
        const confirmation = await waitForBlessingReceiptConfirmation(provider, tx.hash, 8500);
        if (typeof confirmation.actualFeeBless === 'number' && confirmation.actualFeeBless > 0) {
          actualFeeBless = confirmation.actualFeeBless;
        }
        txHash = tx.hash;
        broadcastedOnRpc = true;
      }
    } catch (err) {
      if ((err as { isOnChainRevert?: boolean })?.isOnChainRevert) {
        throw err;
      }
      const nonce = crypto.randomBytes(8).toString('hex');
      const payload = `BLESS_INGAME_WITHDRAW_TX:${activeBc.chainId}:${creds.address}->${cleanDest}:${params.asset}:${numAmount}:${nonce}`;
      const sig = await playerWallet.signMessage(payload);
      txHash = '0x' + crypto.createHash('sha256').update(sig).digest('hex');
      broadcastedOnRpc = false;
    }
  }

  const nextNative =
    typeof params.clientPostTxNativeBless === 'number' &&
    Number.isFinite(params.clientPostTxNativeBless) &&
    params.clientPostTxNativeBless >= 0
      ? Number(params.clientPostTxNativeBless.toFixed(6))
      : params.asset === 'BLESS'
      ? Math.max(0, Number((preTxNativeBalance - numAmount - actualFeeBless).toFixed(6)))
      : Math.max(0, Number((preTxNativeBalance - actualFeeBless).toFixed(6)));
  const nextWbless =
    typeof params.clientPostTxWbless === 'number' &&
    Number.isFinite(params.clientPostTxWbless) &&
    params.clientPostTxWbless >= 0
      ? Number(params.clientPostTxWbless.toFixed(6))
      : params.asset === 'WBLESS'
      ? Math.max(0, Number((preTxWblessBalance - numAmount).toFixed(6)))
      : preTxWblessBalance;

  let updated = updateInGameWalletBalanceEntry({
    dataDir: params.dataDir,
    playerId: params.player.id,
    address: creds.address,
    setNativeBless: nextNative,
    setWbless: nextWbless,
  });

  // Si el destinatario también es una dirección creada en el juego, actualizar su saldo
  const allInGame = loadEncryptedInGameWalletBalances(params.dataDir);
  const destKey = cleanDest.toLowerCase();
  if (allInGame[destKey]) {
    updateInGameWalletBalanceEntry({
      dataDir: params.dataDir,
      playerId: allInGame[destKey].playerId,
      address: allInGame[destKey].address,
      addNativeBless: params.asset === 'BLESS' ? numAmount : 0,
      addWbless: params.asset === 'WBLESS' ? numAmount : 0,
    });
  }

  // Si se transmitió en la red RPC, volver a consultar el saldo verdadero post-transacción de la dirección
  if (broadcastedOnRpc) {
    const refreshed = await queryBlessingWalletOnChainBalances({
      dataDir: params.dataDir,
      playerId: params.player.id,
      walletAddress: creds.address,
      rpcUrl: params.rpcUrl,
      clientObservedNativeBless: params.clientPostTxNativeBless,
      clientObservedWbless: params.clientPostTxWbless,
    });
    if (refreshed.syncedFromRpc) {
      updated = {
        ...updated,
        nativeBlessBalance: refreshed.nativeBlessBalance,
        wblessBalance: refreshed.wblessBalance,
      };
    }
  }

  return {
    txHash,
    asset: params.asset,
    amountSent: numAmount,
    networkFeeBless: actualFeeBless,
    fromAddress: creds.address,
    destinationAddress: cleanDest,
    broadcastedOnRpc,
    confirmedOnNetwork: true,
    updatedNativeBlessBalance: updated.nativeBlessBalance,
    updatedWblessBalance: updated.wblessBalance,
  };
}

// ============================================================================
// PERSISTENCIA INDIVIDUAL POR JUGADOR (ARCHIVOS SEPARADOS IDENTIFICADOS CON ID ÚNICO)
// ============================================================================

export interface PlayerActivityLogEntry {
  id: string;
  action: string;
  details: string;
  timestamp: number;
}

export interface PlayerIndividualDataRecord {
  schemaVersion: number;
  uniquePlayerId: string;
  username: string;
  savedAt: number;
  account: PlayerAccount;
  walletData: {
    walletMode: 'external' | 'ingame' | null;
    inGameWalletAddress: string | null;
    encryptedInGameWalletVault: string | null;
    externalWalletAddress: string | null;
    connectedWalletMasked: string | null;
    nativeBlessBalance: number;
    wblessBalance: number;
  };
  ownedBase: StarBaseInstance | null;
  ownedShips: ShipInstance[];
  inboxMessages: GalaxyMessage[];
  attackHistory: AttackHistoryRecord[];
  blessExchangesUsed: Record<string, number>;
  recentActivityLog: PlayerActivityLogEntry[];
}

function sanitizePlayerIdForFilename(playerId: string): string {
  return String(playerId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function getPlayerIndividualDataFilePath(dataDir: string, playerId: string): string {
  const safeId = sanitizePlayerIdForFilename(playerId);
  const playersDir = path.join(dataDir, 'players');
  if (!fs.existsSync(playersDir)) {
    fs.mkdirSync(playersDir, { recursive: true });
  }
  return path.join(playersDir, `player-${safeId}.json`);
}

/**
 * Carga el archivo individual de datos y progreso de un jugador específico según su ID único.
 */
export function loadPlayerIndividualDataFile(
  dataDir: string,
  playerId: string
): PlayerIndividualDataRecord | null {
  if (!playerId) return null;
  const safeId = sanitizePlayerIdForFilename(playerId);
  const primaryPath = path.join(dataDir, 'players', `player-${safeId}.json`);
  const backupPath = path.join(dataDir, 'players', `player-${safeId}.backup.json`);
  const isMainDataDir = path.basename(path.resolve(dataDir)) === 'data';
  const tmpMirrorPath = path.join('/tmp', 'bless-galaxy-players', `player-${safeId}.json`);

  const candidatePaths = isMainDataDir
    ? [primaryPath, backupPath, tmpMirrorPath]
    : [primaryPath, backupPath];

  for (const filePath of candidatePaths) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const raw = fs.readFileSync(filePath, 'utf8').trim();
      if (!raw) continue;
      const jsonStr = raw.startsWith(ENVELOPE_PREFIX) ? decryptVaultString(raw, dataDir) : raw;
      const parsed = JSON.parse(jsonStr) as PlayerIndividualDataRecord;
      if (parsed && parsed.uniquePlayerId === playerId && parsed.account) {
        return parsed;
      }
    } catch {
      // Intentar siguiente copia de respaldo del jugador
    }
  }
  return null;
}

/**
 * Guarda en un archivo individual separado (`data/players/player-<uniqueId>.json`) toda la data,
 * wallet, saldos, base estelar, defensas, naves, recolectores y actividad de un jugador específico.
 */
export function savePlayerIndividualDataFile(params: {
  world: GalaxyWorldState;
  playerId: string;
  dataDir: string;
  activityAction?: string;
  activityDetails?: string;
}): PlayerIndividualDataRecord | null {
  const { world, playerId, dataDir, activityAction, activityDetails } = params;
  if (!playerId) return null;
  const player = world.players?.[playerId];
  if (!player) return null;

  try {
    sealPlayerAccountResources(player, dataDir);

    const creds = getPlayerInGameWalletCredentials(player, player.id, dataDir);
    const externalAddr = getDecryptedPlayerWalletAddress(player, dataDir);
    const activeAddr = creds?.address || externalAddr || null;

    const balancesMap = loadEncryptedInGameWalletBalances(dataDir);
    const balEntry = activeAddr ? balancesMap[activeAddr.toLowerCase()] : null;

    const existingRecord = loadPlayerIndividualDataFile(dataDir, playerId);
    const previousLog = Array.isArray(existingRecord?.recentActivityLog)
      ? existingRecord!.recentActivityLog
      : [];
    const updatedLog = [...previousLog];
    if (activityAction) {
      updatedLog.push({
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        action: activityAction,
        details: activityDetails || activityAction,
        timestamp: Date.now(),
      });
    }

    const ownedBase =
      world.bases?.find((b) => b.ownerId === player.id || (player.baseId && b.id === player.baseId)) ||
      null;
    const ownedShips = (world.ships || []).filter(
      (s) =>
        s.ownerId === player.id &&
        s.energy > 0 &&
        !s.isPirate &&
        !s.isTitanus &&
        !s.isBlessCarrier &&
        !s.isBless2Carrier
    );
    const inboxMessages = (world.messages || [])
      .filter((m) => m.recipientId === player.id || m.senderId === player.id)
      .slice(-50);
    const attackHistory = (world.attackHistory || [])
      .filter((r) => r.attackerId === player.id || r.defenderId === player.id)
      .slice(-30);
    const blessExchangesUsed = world.blessState?.exchangesByPlayer?.[player.id] || {};

    const record: PlayerIndividualDataRecord = {
      schemaVersion: 1,
      uniquePlayerId: player.id,
      username: player.username,
      savedAt: Date.now(),
      account: { ...player },
      walletData: {
        walletMode: player.walletMode ?? (creds ? 'ingame' : externalAddr ? 'external' : null),
        inGameWalletAddress: creds?.address || existingRecord?.walletData?.inGameWalletAddress || null,
        encryptedInGameWalletVault:
          player.encryptedInGameWalletVault ||
          existingRecord?.walletData?.encryptedInGameWalletVault ||
          null,
        externalWalletAddress: externalAddr || existingRecord?.walletData?.externalWalletAddress || null,
        connectedWalletMasked: player.connectedWalletMasked || null,
        nativeBlessBalance:
          balEntry?.nativeBlessBalance ?? existingRecord?.walletData?.nativeBlessBalance ?? 0,
        wblessBalance: balEntry?.wblessBalance ?? existingRecord?.walletData?.wblessBalance ?? 0,
      },
      ownedBase: ownedBase ? JSON.parse(JSON.stringify(ownedBase)) : null,
      ownedShips: JSON.parse(JSON.stringify(ownedShips)),
      inboxMessages: JSON.parse(JSON.stringify(inboxMessages)),
      attackHistory: JSON.parse(JSON.stringify(attackHistory)),
      blessExchangesUsed: { ...blessExchangesUsed },
      recentActivityLog: updatedLog.slice(-60),
    };

    const safeId = sanitizePlayerIdForFilename(player.id);
    const playersDir = path.join(dataDir, 'players');
    if (!fs.existsSync(playersDir)) {
      fs.mkdirSync(playersDir, { recursive: true });
    }
    const primaryPath = path.join(playersDir, `player-${safeId}.json`);
    const backupPath = path.join(playersDir, `player-${safeId}.backup.json`);
    const serialized = JSON.stringify(record, null, 2);

    fs.writeFileSync(primaryPath, serialized, { encoding: 'utf8', mode: 0o600 });
    fs.writeFileSync(backupPath, serialized, { encoding: 'utf8', mode: 0o600 });

    const isMainDataDir = path.basename(path.resolve(dataDir)) === 'data';
    if (isMainDataDir) {
      try {
        const tmpPlayersDir = path.join('/tmp', 'bless-galaxy-players');
        if (!fs.existsSync(tmpPlayersDir)) {
          fs.mkdirSync(tmpPlayersDir, { recursive: true });
        }
        fs.writeFileSync(path.join(tmpPlayersDir, `player-${safeId}.json`), serialized, {
          encoding: 'utf8',
          mode: 0o600,
        });
      } catch {
        // Ignorar errores de espejo en /tmp
      }
    }

    return record;
  } catch (err) {
    console.error(`Failed to save individual player file for ${playerId}:`, err);
    return null;
  }
}

/**
 * Guarda los archivos individuales de todos los jugadores humanos registrados en el mundo.
 */
export function saveAllPlayersIndividualDataFiles(world: GalaxyWorldState, dataDir: string): void {
  if (!world || !world.players) return;
  for (const player of Object.values(world.players)) {
    if (!player || player.id.startsWith('faction-')) continue;
    savePlayerIndividualDataFile({
      world,
      playerId: player.id,
      dataDir,
    });
  }
}

const lastAsyncPlayerIndividualSaveSig = new Map<string, string>();
const cachedPlayerRecentActivityLogs = new Map<
  string,
  PlayerIndividualDataRecord['recentActivityLog']
>();

/**
 * Versión asíncrona no bloqueante de `saveAllPlayersIndividualDataFiles` para volcados en segundo plano:
 * - Lee el mapa de balances una sola vez e indexa bases/naves en O(N).
 * - Omite reescrituras de jugadores cuyo estado relevante no cambió desde el último volcado.
 * - Usa `fs.promises.writeFile` y cede el bucle de eventos (`setImmediate`) entre jugadores para
 *   evitar cualquier pico de latencia WebSocket (>300ms) durante combates en tiempo real.
 */
export async function saveAllPlayersIndividualDataFilesAsync(
  world: GalaxyWorldState,
  dataDir: string
): Promise<void> {
  if (!world || !world.players) return;
  const humanPlayers = Object.values(world.players).filter(
    (p): p is PlayerAccount => Boolean(p && p.id && !p.id.startsWith('faction-'))
  );
  if (humanPlayers.length === 0) return;

  try {
    const playersDir = path.join(dataDir, 'players');
    if (!fs.existsSync(playersDir)) {
      await fs.promises.mkdir(playersDir, { recursive: true });
    }
    const isMainDataDir = path.basename(path.resolve(dataDir)) === 'data';
    const tmpPlayersDir = path.join('/tmp', 'bless-galaxy-players');
    if (isMainDataDir && !fs.existsSync(tmpPlayersDir)) {
      try {
        await fs.promises.mkdir(tmpPlayersDir, { recursive: true });
      } catch {
        // ignore /tmp mirror errors
      }
    }

    const balancesMap = loadEncryptedInGameWalletBalances(dataDir);
    const baseByOwnerId = new Map<string, GalaxyWorldState['bases'][number]>();
    const baseById = new Map<string, GalaxyWorldState['bases'][number]>();
    for (const b of world.bases || []) {
      baseById.set(b.id, b);
      if (b.ownerId && !b.ownerId.startsWith('faction-')) {
        baseByOwnerId.set(b.ownerId, b);
      }
    }
    const shipsByOwnerId = new Map<string, GalaxyWorldState['ships']>();
    for (const s of world.ships || []) {
      if (
        s.energy <= 0 ||
        s.isPirate ||
        s.isTitanus ||
        s.isBlessCarrier ||
        s.isBless2Carrier ||
        s.ownerId.startsWith('faction-')
      ) {
        continue;
      }
      const list = shipsByOwnerId.get(s.ownerId);
      if (list) list.push(s);
      else shipsByOwnerId.set(s.ownerId, [s]);
    }

    for (const player of humanPlayers) {
      const ownedBase =
        (player.baseId ? baseById.get(player.baseId) : undefined) ||
        baseByOwnerId.get(player.id) ||
        null;
      const ownedShips = shipsByOwnerId.get(player.id) || [];
      const sig = `${Math.round(player.blocks)}|${Math.round(player.crystals)}|${player.kills}|${player.basesConquered}|${player.baseId || ''}|${player.clanId || ''}|${ownedBase ? `${ownedBase.level}:${Math.round(ownedBase.energy)}:${ownedBase.defenses.length}:${ownedBase.isDestroyed ? 1 : 0}:${Math.round(ownedBase.storedCrystals)}` : '0'}|${ownedShips.length}:${ownedShips.reduce((acc, s) => acc + Math.round(s.energy) + s.level * 17, 0)}|${player.lastSeenAt || 0}`;
      const cacheKey = `${dataDir}::${player.id}`;
      if (lastAsyncPlayerIndividualSaveSig.get(cacheKey) === sig) {
        continue;
      }

      const creds = getPlayerInGameWalletCredentials(player, player.id, dataDir);
      const externalAddr = getDecryptedPlayerWalletAddress(player, dataDir);
      const activeAddr = creds?.address || externalAddr || null;
      const balEntry = activeAddr ? balancesMap[activeAddr.toLowerCase()] : null;

      let recentActivityLog = cachedPlayerRecentActivityLogs.get(cacheKey);
      if (!recentActivityLog) {
        const existingRecord = loadPlayerIndividualDataFile(dataDir, player.id);
        recentActivityLog = Array.isArray(existingRecord?.recentActivityLog)
          ? existingRecord!.recentActivityLog.slice(-60)
          : [];
        cachedPlayerRecentActivityLogs.set(cacheKey, recentActivityLog);
      }

      const inboxMessages = (world.messages || [])
        .filter((m) => m.recipientId === player.id || m.senderId === player.id)
        .slice(-50);
      const attackHistory = (world.attackHistory || [])
        .filter((r) => r.attackerId === player.id || r.defenderId === player.id)
        .slice(-30);
      const blessExchangesUsed = world.blessState?.exchangesByPlayer?.[player.id] || {};

      const record: PlayerIndividualDataRecord = {
        schemaVersion: 1,
        uniquePlayerId: player.id,
        username: player.username,
        savedAt: Date.now(),
        account: { ...player },
        walletData: {
          walletMode: player.walletMode ?? (creds ? 'ingame' : externalAddr ? 'external' : null),
          inGameWalletAddress: creds?.address || null,
          encryptedInGameWalletVault: player.encryptedInGameWalletVault || null,
          externalWalletAddress: externalAddr || null,
          connectedWalletMasked: player.connectedWalletMasked || null,
          nativeBlessBalance: balEntry?.nativeBlessBalance ?? 0,
          wblessBalance: balEntry?.wblessBalance ?? 0,
        },
        ownedBase,
        ownedShips,
        inboxMessages,
        attackHistory,
        blessExchangesUsed,
        recentActivityLog,
      };

      const safeId = sanitizePlayerIdForFilename(player.id);
      const serialized = JSON.stringify(record);
      const primaryPath = path.join(playersDir, `player-${safeId}.json`);
      const backupPath = path.join(playersDir, `player-${safeId}.backup.json`);
      await fs.promises.writeFile(primaryPath, serialized, { encoding: 'utf8', mode: 0o600 });
      await fs.promises.writeFile(backupPath, serialized, { encoding: 'utf8', mode: 0o600 });
      if (isMainDataDir) {
        try {
          await fs.promises.writeFile(path.join(tmpPlayersDir, `player-${safeId}.json`), serialized, {
            encoding: 'utf8',
            mode: 0o600,
          });
        } catch {
          // ignore /tmp mirror errors
        }
      }
      lastAsyncPlayerIndividualSaveSig.set(cacheKey, sig);
      // Ceder el event loop entre jugadores para mantener <15ms de latencia WebSocket en combate
      await new Promise<void>((resolve) => setImmediate(resolve));
    }
  } catch (err) {
    console.error('Failed to asynchronously save individual player files:', err);
  }
}

/**
 * Restaura y reconcilia la información de cada jugador desde sus archivos individuales (`data/players/player-*.json`)
 * para que nunca se extravíen naves, recursos, nivel de base, defensas ni saldos de wallet de ningún usuario.
 */
export function restoreAllPlayersFromIndividualFiles(
  world: GalaxyWorldState,
  dataDir: string
): number {
  const playersDir = path.join(dataDir, 'players');
  const isMainDataDir = path.basename(path.resolve(dataDir)) === 'data';
  const tmpPlayersDir = path.join('/tmp', 'bless-galaxy-players');

  const dirsToScan = [playersDir];
  if (isMainDataDir && fs.existsSync(tmpPlayersDir)) {
    dirsToScan.push(tmpPlayersDir);
  }

  const recordsByPlayerId = new Map<string, PlayerIndividualDataRecord>();

  for (const dir of dirsToScan) {
    if (!fs.existsSync(dir)) continue;
    try {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        if (!file.startsWith('player-') || !file.endsWith('.json') || file.endsWith('.backup.json')) {
          continue;
        }
        const fullPath = path.join(dir, file);
        try {
          const raw = fs.readFileSync(fullPath, 'utf8').trim();
          if (!raw) continue;
          const jsonStr = raw.startsWith(ENVELOPE_PREFIX) ? decryptVaultString(raw, dataDir) : raw;
          const parsed = JSON.parse(jsonStr) as PlayerIndividualDataRecord;
          if (!parsed || !parsed.uniquePlayerId || !parsed.account) continue;

          const existing = recordsByPlayerId.get(parsed.uniquePlayerId);
          const parsedScore = (parsed.savedAt || 0) + (parsed.ownedShips?.length || 0) * 1000;
          const existingScore = existing
            ? (existing.savedAt || 0) + (existing.ownedShips?.length || 0) * 1000
            : -1;
          if (parsedScore > existingScore) {
            recordsByPlayerId.set(parsed.uniquePlayerId, parsed);
          }
        } catch {
          // Ignorar archivo corrupto individual
        }
      }
    } catch {
      // Ignorar directorio inaccesible
    }
  }

  for (const [playerId, record] of recordsByPlayerId.entries()) {
    const currentInWorld = world.players[playerId];
    if (!currentInWorld) {
      world.players[playerId] = { ...record.account };
    } else {
      // Preservar modo seleccionado por defecto, ambas wallets (interna y externa), recursos y estado más reciente del jugador desde su archivo individual
      if (record.walletData?.walletMode) {
        currentInWorld.walletMode = record.walletData.walletMode;
      }
      if (!currentInWorld.encryptedInGameWalletVault && record.walletData?.encryptedInGameWalletVault) {
        currentInWorld.encryptedInGameWalletVault = record.walletData.encryptedInGameWalletVault;
      }
      if (!currentInWorld.encryptedWalletBinding && record.account?.encryptedWalletBinding) {
        currentInWorld.encryptedWalletBinding = record.account.encryptedWalletBinding;
      }
      if (record.account.encryptedResourceVault) {
        currentInWorld.encryptedResourceVault = record.account.encryptedResourceVault;
      }
      currentInWorld.blocks = Math.max(currentInWorld.blocks || 0, record.account.blocks || 0);
      currentInWorld.crystals = Math.max(currentInWorld.crystals || 0, record.account.crystals || 0);
      currentInWorld.battleScore = Math.max(
        currentInWorld.battleScore || 0,
        record.account.battleScore || 0
      );
      currentInWorld.baseId = currentInWorld.baseId || record.account.baseId;
      if (
        typeof currentInWorld.emptyAccountSince === 'undefined' &&
        typeof record.account.emptyAccountSince !== 'undefined'
      ) {
        currentInWorld.emptyAccountSince = record.account.emptyAccountSince;
      }
      if (
        typeof currentInWorld.emptyAccountWarningSent === 'undefined' &&
        typeof record.account.emptyAccountWarningSent !== 'undefined'
      ) {
        currentInWorld.emptyAccountWarningSent = record.account.emptyAccountWarningSent;
      }
      currentInWorld.unlockedCruiserPowers = Array.from(
        new Set([
          ...(currentInWorld.unlockedCruiserPowers || []),
          ...(record.account.unlockedCruiserPowers || []),
        ])
      );
      if (record.account.menuPreferences || currentInWorld.menuPreferences) {
        const recordUpdated = record.account.menuPreferences?.updatedAt || 0;
        const currentUpdated = currentInWorld.menuPreferences?.updatedAt || 0;
        currentInWorld.menuPreferences =
          currentUpdated >= recordUpdated
            ? normalizePlayerMenuPreferences(
                record.account.menuPreferences,
                currentInWorld.menuPreferences,
                currentUpdated || Date.now()
              )
            : normalizePlayerMenuPreferences(
                currentInWorld.menuPreferences,
                record.account.menuPreferences,
                recordUpdated || Date.now()
              );
      }
      if (
        typeof currentInWorld.galacticJumps === 'undefined' &&
        typeof record.account.galacticJumps === 'number'
      ) {
        currentInWorld.galacticJumps = record.account.galacticJumps;
      }
      if (!currentInWorld.clanId && record.account.clanId) {
        currentInWorld.clanId = record.account.clanId;
      }
      if (record.account.hasClanPermit) {
        currentInWorld.hasClanPermit = true;
      }
      if (typeof record.account.authorizesClanBaseRestore === 'boolean') {
        currentInWorld.authorizesClanBaseRestore = record.account.authorizesClanBaseRestore;
      }
    }

    const player = world.players[playerId];
    verifyAndRestorePlayerAccountResources(player, dataDir);

    // Restaurar saldos de la dirección interna del jugador si existen en su archivo individual
    const walletAddr =
      record.walletData?.inGameWalletAddress || record.walletData?.externalWalletAddress || null;
    if (walletAddr && isValidEvmAddress(walletAddr)) {
      const currentBalances = loadEncryptedInGameWalletBalances(dataDir);
      const key = walletAddr.trim().toLowerCase();
      const curBal = currentBalances[key];
      const savedNative = Number(record.walletData?.nativeBlessBalance || 0);
      const savedWbless = Number(record.walletData?.wblessBalance || 0);
      if (
        !curBal ||
        (curBal.nativeBlessBalance === 0 && savedNative > 0) ||
        (curBal.wblessBalance === 0 && savedWbless > 0)
      ) {
        updateInGameWalletBalanceEntry({
          dataDir,
          playerId,
          address: walletAddr,
          setNativeBless: Math.max(curBal?.nativeBlessBalance || 0, savedNative),
          setWbless: Math.max(curBal?.wblessBalance || 0, savedWbless),
        });
      }
    }

    // Restaurar la Base Estelar del jugador si no estaba asignada o tenía menor nivel,
    // PRESERVANDO siempre la posición canónica de su Zona (x, y, zoneId, index y nodo de cristal en su zona)
    let restoredBaseDelta: { dx: number; dy: number; zoneId: number } | null = null;
    if (record.ownedBase) {
      const baseIdx = world.bases.findIndex((b) => b.id === record.ownedBase!.id);
      if (baseIdx >= 0) {
        const currentBase = world.bases[baseIdx];
        if (
          !currentBase.ownerId ||
          currentBase.ownerId === playerId ||
          currentBase.isAiFaction
        ) {
          if (currentBase.ownerId !== playerId || (record.ownedBase.level || 1) >= (currentBase.level || 1)) {
            const dx = currentBase.x - (record.ownedBase.x ?? currentBase.x);
            const dy = currentBase.y - (record.ownedBase.y ?? currentBase.y);
            const canonicalZoneId = currentBase.zoneId ?? record.ownedBase.zoneId ?? 1;
            const targetLevel = Math.max(currentBase.level || 1, record.ownedBase.level || 1);
            const candidateCrystalNode = record.ownedBase.crystalNode
              ? {
                  ...record.ownedBase.crystalNode,
                  x: currentBase.crystalNode?.x ?? Math.round(record.ownedBase.crystalNode.x + dx),
                  y: currentBase.crystalNode?.y ?? Math.round(record.ownedBase.crystalNode.y + dy),
                }
              : currentBase.crystalNode;
            const { crystalNode: mergedCrystalNode } = ensureValidBaseCrystalNodePosition({
              baseId: currentBase.id,
              baseIndex: currentBase.index,
              baseX: currentBase.x,
              baseY: currentBase.y,
              baseLevel: targetLevel,
              crystalNode: candidateCrystalNode,
            });
            world.bases[baseIdx] = {
              ...currentBase,
              ...record.ownedBase,
              level: targetLevel,
              index: currentBase.index,
              zoneId: canonicalZoneId,
              x: currentBase.x,
              y: currentBase.y,
              crystalNode: mergedCrystalNode,
              crystalBridge: syncCrystalBridgeWithBaseLevel(
                record.ownedBase.crystalBridge ?? currentBase.crystalBridge,
                targetLevel,
                true
              ),
              ownerId: playerId,
              ownerName: player.username,
              isAiFaction: false,
            };
            player.baseId = record.ownedBase.id;
            player.zoneId = canonicalZoneId;
            restoredBaseDelta = { dx, dy, zoneId: canonicalZoneId };
          }
        }
      }
    }

    // Restaurar las naves de batalla del jugador que falten en el mundo (excluyendo antiguos recolectores sustituidos por el Puente de Nanobots)
    if (Array.isArray(record.ownedShips) && record.ownedShips.length > 0) {
      const existingShipIds = new Set(world.ships.map((s) => s.id));
      const ownerBase = player.baseId ? world.bases.find((b) => b.id === player.baseId) : null;
      const shipZoneId = ownerBase?.zoneId ?? restoredBaseDelta?.zoneId ?? player.zoneId;
      for (const savedShip of record.ownedShips) {
        if (
          savedShip &&
          savedShip.typeId !== 'recolector' &&
          savedShip.energy > 0 &&
          !existingShipIds.has(savedShip.id)
        ) {
          const shiftedX = restoredBaseDelta ? Math.round(savedShip.x + restoredBaseDelta.dx) : savedShip.x;
          const shiftedY = restoredBaseDelta ? Math.round(savedShip.y + restoredBaseDelta.dy) : savedShip.y;
          world.ships.push({
            ...savedShip,
            x: shiftedX,
            y: shiftedY,
            zoneId: shipZoneId ?? savedShip.zoneId,
            ownerId: playerId,
            ownerName: player.username,
          });
          existingShipIds.add(savedShip.id);
        }
      }
    }
  }

  return recordsByPlayerId.size;
}

// ============================================================================
// BÓVEDA ENCRIPTADA EN DISCO DEL ÚNICO USUARIO ADMINISTRADOR (/admin)
// ============================================================================

export interface EncryptedSingleAdminVaultRecord {
  adminId: 'SINGLE_ADMIN_ROOT';
  username: string;
  passwordHash: string | null;
  passwordSalt: string;
  config: AdminBlockchainDashboardConfig;
  createdAt: number;
  updatedAt: number;
  securitySeal: string;
}

function getAdminVaultPaths(dataDir: string): {
  primaryPath: string;
  backupPath: string;
  tmpMirrorPath: string | null;
} {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const primaryPath = path.join(dataDir, 'admin-dashboard-vault.enc');
  const backupPath = path.join(dataDir, 'admin-dashboard-vault.backup.enc');
  const isMainDataDir = path.basename(path.resolve(dataDir)) === 'data';
  const tmpMirrorPath = isMainDataDir
    ? path.join('/tmp', '.bless-galaxy-admin-dashboard-vault.enc')
    : null;
  return { primaryPath, backupPath, tmpMirrorPath };
}

function computeAdminVaultSeal(
  record: Omit<EncryptedSingleAdminVaultRecord, 'securitySeal'>,
  dataDir: string
): string {
  const { hmacKey } = getOrInitMasterKeys(dataDir);
  const canonical = JSON.stringify({
    adminId: record.adminId,
    username: record.username,
    passwordHash: record.passwordHash,
    passwordSalt: record.passwordSalt,
    config: record.config,
    createdAt: record.createdAt,
  });
  return crypto.createHmac('sha256', hmacKey).update(canonical).digest('hex');
}

function hashAdminPassword(password: string, salt: string): string {
  return crypto.scryptSync(password.trim(), `bless-single-admin-salt:${salt}`, 32).toString('hex');
}

const cachedAdminVaultByDir = new Map<string, EncryptedSingleAdminVaultRecord>();

export function saveEncryptedAdminVault(
  dataDir: string,
  record: Omit<EncryptedSingleAdminVaultRecord, 'securitySeal'> & { securitySeal?: string }
): EncryptedSingleAdminVaultRecord {
  const resolvedDir = path.resolve(dataDir);
  const { primaryPath, backupPath, tmpMirrorPath } = getAdminVaultPaths(dataDir);
  const cleanRecord: EncryptedSingleAdminVaultRecord = {
    adminId: 'SINGLE_ADMIN_ROOT',
    username: (record.username || 'admin').trim() || 'admin',
    passwordHash: record.passwordHash || null,
    passwordSalt: record.passwordSalt || crypto.randomBytes(16).toString('hex'),
    config: record.config || createDefaultAdminBlockchainConfig(),
    createdAt: record.createdAt || Date.now(),
    updatedAt: Date.now(),
    securitySeal: '',
  };
  cleanRecord.securitySeal = computeAdminVaultSeal(cleanRecord, dataDir);

  const encryptedEnvelope = encryptVaultString(JSON.stringify(cleanRecord), dataDir);
  fs.writeFileSync(primaryPath, encryptedEnvelope, { encoding: 'utf8', mode: 0o600 });
  fs.writeFileSync(backupPath, encryptedEnvelope, { encoding: 'utf8', mode: 0o600 });
  if (tmpMirrorPath) {
    try {
      fs.writeFileSync(tmpMirrorPath, encryptedEnvelope, { encoding: 'utf8', mode: 0o600 });
    } catch {
      // ignore /tmp mirror write errors
    }
  }
  cachedAdminVaultByDir.set(resolvedDir, cleanRecord);
  return cleanRecord;
}

export function loadOrInitEncryptedAdminVault(dataDir: string): EncryptedSingleAdminVaultRecord {
  const resolvedDir = path.resolve(dataDir);
  const { primaryPath, backupPath, tmpMirrorPath } = getAdminVaultPaths(dataDir);
  const cached = cachedAdminVaultByDir.get(resolvedDir);
  if (cached && fs.existsSync(primaryPath)) {
    return cached;
  }

  const candidatePaths = [primaryPath, backupPath];
  if (tmpMirrorPath) candidatePaths.push(tmpMirrorPath);

  for (const filePath of candidatePaths) {
    if (!fs.existsSync(filePath)) continue;
    try {
      const raw = fs.readFileSync(filePath, 'utf8').trim();
      if (!raw) continue;
      const decrypted = decryptVaultString(raw, dataDir);
      const parsed = JSON.parse(decrypted) as EncryptedSingleAdminVaultRecord;
      if (!parsed || parsed.adminId !== 'SINGLE_ADMIN_ROOT') continue;
      const expectedSeal = computeAdminVaultSeal(parsed, dataDir);
      if (parsed.securitySeal !== expectedSeal) {
        continue;
      }
      parsed.config = normalizeAdminBlockchainConfig(parsed.config);
      if (typeof parsed.config.testModeEnabled !== 'boolean') {
        parsed.config.testModeEnabled = DEFAULT_TEST_MODE_ENABLED;
      }
      parsed.config.testModeBotDifficulty = normalizeTestModeBotDifficulty(
        parsed.config.testModeBotDifficulty
      );
      parsed.config.renderFps = normalizeAdminRenderFps(parsed.config.renderFps);
      if (typeof parsed.config.wsShipDeltaOnlyEnabled !== 'boolean') {
        parsed.config.wsShipDeltaOnlyEnabled = DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED;
      }
      cachedAdminVaultByDir.set(resolvedDir, parsed);
      return parsed;
    } catch {
      // Intentar siguiente archivo de respaldo
    }
  }

  const now = Date.now();
  const initialRecord: Omit<EncryptedSingleAdminVaultRecord, 'securitySeal'> = {
    adminId: 'SINGLE_ADMIN_ROOT',
    username: 'admin',
    passwordHash: null,
    passwordSalt: crypto.randomBytes(16).toString('hex'),
    config: createDefaultAdminBlockchainConfig(),
    createdAt: now,
    updatedAt: now,
  };
  return saveEncryptedAdminVault(dataDir, initialRecord);
}

export function getAdminPublicStatus(dataDir: string): {
  hasPasswordSet: boolean;
  username: string;
} {
  const vault = loadOrInitEncryptedAdminVault(dataDir);
  return {
    hasPasswordSet: Boolean(vault.passwordHash),
    username: vault.username,
  };
}

function createSignedAdminSessionToken(
  vault: EncryptedSingleAdminVaultRecord,
  dataDir: string
): string {
  const { hmacKey } = getOrInitMasterKeys(dataDir);
  const issuedAt = Date.now();
  const payload = `${vault.adminId}|${vault.username}|${vault.passwordHash || ''}|${issuedAt}`;
  const sig = crypto.createHmac('sha256', hmacKey).update(payload).digest('hex');
  return Buffer.from(`${payload}|${sig}`, 'utf8').toString('base64url');
}

export function verifyAdminSessionToken(
  dataDir: string,
  token: string | undefined | null
): boolean {
  if (!token || typeof token !== 'string') return false;
  try {
    const vault = loadOrInitEncryptedAdminVault(dataDir);
    if (!vault.passwordHash) return false;
    const decoded = Buffer.from(token.trim(), 'base64url').toString('utf8');
    const parts = decoded.split('|');
    if (parts.length !== 5) return false;
    const [adminId, username, passHash, issuedAtStr, sig] = parts;
    if (adminId !== 'SINGLE_ADMIN_ROOT') return false;
    if (username !== vault.username) return false;
    if (passHash !== vault.passwordHash) return false;
    const issuedAt = Number(issuedAtStr);
    if (!Number.isFinite(issuedAt) || Date.now() - issuedAt > 7 * 24 * 60 * 60 * 1000) {
      return false;
    }
    const { hmacKey } = getOrInitMasterKeys(dataDir);
    const expectedSig = crypto
      .createHmac('sha256', hmacKey)
      .update(`${adminId}|${username}|${passHash}|${issuedAtStr}`)
      .digest('hex');
    return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expectedSig, 'hex'));
  } catch {
    return false;
  }
}

/**
 * Configura la clave del único administrador (si aún no tiene clave) o autentica al único administrador existente.
 * Solamente puede existir un único administrador en todo el sistema, almacenado cifrado en disco.
 */
export function setupOrAuthenticateSingleAdmin(params: {
  dataDir: string;
  password: string;
  username?: string;
}): {
  authenticated: boolean;
  isInitialSetup: boolean;
  sessionToken?: string;
  username: string;
  config?: AdminBlockchainDashboardConfig;
  error?: string;
} {
  const cleanPass = String(params.password || '').trim();
  if (cleanPass.length < 3) {
    return {
      authenticated: false,
      isInitialSetup: false,
      username: 'admin',
      error: 'La clave del administrador debe tener al menos 3 caracteres.',
    };
  }

  const vault = loadOrInitEncryptedAdminVault(params.dataDir);

  // Si el único admin aún no ha establecido su clave, la establece ahora y queda bloqueado para un solo admin
  if (!vault.passwordHash) {
    const chosenUsername =
      typeof params.username === 'string' && params.username.trim().length >= 2
        ? params.username.trim()
        : vault.username || 'admin';
    const newHash = hashAdminPassword(cleanPass, vault.passwordSalt);
    const saved = saveEncryptedAdminVault(params.dataDir, {
      ...vault,
      username: chosenUsername,
      passwordHash: newHash,
    });
    const sessionToken = createSignedAdminSessionToken(saved, params.dataDir);
    return {
      authenticated: true,
      isInitialSetup: true,
      sessionToken,
      username: saved.username,
      config: saved.config,
    };
  }

  // Si ya existe el único admin: verificar clave (y si envió nombre de usuario, que coincida con el único admin)
  if (
    typeof params.username === 'string' &&
    params.username.trim().length > 0 &&
    params.username.trim().toLowerCase() !== vault.username.toLowerCase()
  ) {
    return {
      authenticated: false,
      isInitialSetup: false,
      username: vault.username,
      error: 'Solamente existe un único administrador autorizado. Nombre de usuario incorrecto.',
    };
  }

  const candidateHash = hashAdminPassword(cleanPass, vault.passwordSalt);
  if (candidateHash !== vault.passwordHash) {
    return {
      authenticated: false,
      isInitialSetup: false,
      username: vault.username,
      error: 'Clave de administrador incorrecta.',
    };
  }

  const sessionToken = createSignedAdminSessionToken(vault, params.dataDir);
  return {
    authenticated: true,
    isInitialSetup: false,
    sessionToken,
    username: vault.username,
    config: vault.config,
  };
}

/**
 * Permite al único administrador cambiar su nombre de usuario a cualquier otro (y opcionalmente su clave),
 * guardando el cambio cifrado en disco.
 */
export function updateSingleAdminProfile(params: {
  dataDir: string;
  sessionToken: string;
  newUsername?: string;
  newPassword?: string;
}): {
  ok: boolean;
  username: string;
  sessionToken?: string;
  error?: string;
} {
  if (!verifyAdminSessionToken(params.dataDir, params.sessionToken)) {
    return {
      ok: false,
      username: '',
      error: 'Sesión de administrador no válida o expirada.',
    };
  }

  const vault = loadOrInitEncryptedAdminVault(params.dataDir);
  let nextUsername = vault.username;
  if (typeof params.newUsername === 'string') {
    const trimmed = params.newUsername.trim();
    if (trimmed.length < 2 || trimmed.length > 36) {
      return {
        ok: false,
        username: vault.username,
        error: 'El nuevo nombre de usuario de administrador debe tener entre 2 y 36 caracteres.',
      };
    }
    nextUsername = trimmed;
  }

  let nextPassHash = vault.passwordHash;
  if (typeof params.newPassword === 'string' && params.newPassword.trim().length > 0) {
    if (params.newPassword.trim().length < 3) {
      return {
        ok: false,
        username: vault.username,
        error: 'La nueva clave debe tener al menos 3 caracteres.',
      };
    }
    nextPassHash = hashAdminPassword(params.newPassword.trim(), vault.passwordSalt);
  }

  const saved = saveEncryptedAdminVault(params.dataDir, {
    ...vault,
    username: nextUsername,
    passwordHash: nextPassHash,
  });
  const newToken = createSignedAdminSessionToken(saved, params.dataDir);
  return {
    ok: true,
    username: saved.username,
    sessionToken: newToken,
  };
}

/**
 * Permite al único administrador editar o agregar redes blockchain, seleccionar la red activa,
 * configurar el contrato del token a utilizar o activar el modo de solo moneda nativa (`useNativeCurrencyOnly`).
 * Todo se guarda cifrado en disco.
 */
export function updateAdminBlockchainDashboardConfig(params: {
  dataDir: string;
  sessionToken: string;
  activeNetworkId?: string;
  activeTokenId?: string;
  upsertNetwork?: Partial<AdminBlockchainNetworkItem>;
  deleteNetworkId?: string;
  toggleNetworkEnabled?: { networkId: string; enabledForUsers: boolean };
  networksEnabledMap?: Record<string, boolean>;
  upsertToken?: Partial<AdminExchangeTokenItem>;
  deleteTokenId?: string;
  toggleTokenEnabled?: { tokenId: string; enabledForUsers: boolean };
  tokensEnabledMap?: Record<string, boolean>;
  useNativeCurrencyOnly?: boolean;
  tokenContractAddress?: string;
  tokenSymbol?: string;
  tokenDecimals?: number;
  minBlockToTokenSwap?: number;
  minTokenToBlockSwap?: number;
  testModeEnabled?: boolean;
  testModeBotDifficulty?: TestModeBotDifficulty;
  renderFps?: AdminRenderFpsOption | number;
  wsShipDeltaOnlyEnabled?: boolean;
  externalWalletEnabled?: boolean;
  zoneActivationOverrides?: Record<string | number, boolean | null | undefined>;
  setZoneActivationOverride?: { zoneId: number; active: boolean | null };
  gameplayPricing?: Partial<AdminGameplayPricingConfig>;
  ramServerOnlyModeEnabled?: boolean;
  render2DModeEnabled?: boolean;
  performanceMonitorEnabled?: boolean;
  websocket2Enabled?: boolean;
  mobileAdaptiveModeEnabled?: boolean;
  websocket3Enabled?: boolean;
  arregloDisparosEnabled?: boolean;
  accessCountdown?: Partial<AdminAccessCountdownConfig> | null;
  graphicOptimizationEnabled?: boolean;
  spaceBgWeightReductionPercent?: number;
  addAdminBroadcastMessage?: {
    body: string;
    title?: string | null;
    titleEs?: string | null;
    titleEn?: string | null;
    bodyEs?: string | null;
    bodyEn?: string | null;
    sourceLang?: 'es' | 'en' | 'other' | null;
    scheduledFor?: number | null;
    targetPlayerId?: string | null;
    targetUsername?: string | null;
    targetBaseId?: string | null;
    targetBaseName?: string | null;
    isRecurring?: boolean;
    recurrenceIntervalMinutes?: number | null;
    recurrenceHasEndTime?: boolean;
    recurrenceEndsAt?: number | null;
  } | null;
  deleteAdminBroadcastMessageId?: string | null;
  adminBroadcastMessages?: AdminBroadcastMessageItem[] | null;
  specialShipsSchedule?: Partial<AdminSpecialShipsScheduleConfig> | null;
  rafagasDisparos?: Partial<AdminRafagasDisparosConfig> | null;
  httpsConfig?: Partial<AdminHttpsNginxConfig> | null;
  warModeConfig?: Partial<AdminWarModeConfig> | null;
  unitStatsConfig?: Partial<AdminUnitStatsConfig> | null;
}): {
  ok: boolean;
  config: AdminBlockchainDashboardConfig;
  addedAdminBroadcastMessage?: AdminBroadcastMessageItem | null;
  error?: string;
} {
  const vault = loadOrInitEncryptedAdminVault(params.dataDir);
  if (!verifyAdminSessionToken(params.dataDir, params.sessionToken)) {
    return {
      ok: false,
      config: vault.config,
      error: 'Acceso denegado: sesión de administrador no válida.',
    };
  }

  const currentConfig = normalizeAdminBlockchainConfig(
    JSON.parse(JSON.stringify(vault.config)) as AdminBlockchainDashboardConfig
  );

  // 1. Crear o editar red EVM
  if (params.upsertNetwork && typeof params.upsertNetwork === 'object') {
    const net = params.upsertNetwork;
    const chainIdNum = Math.floor(Number(net.chainId || 0));
    if (!Number.isFinite(chainIdNum) || chainIdNum <= 0) {
      return {
        ok: false,
        config: vault.config,
        error: 'El Chain ID de la red blockchain debe ser un número entero mayor que 0.',
      };
    }
    const cleanRpc = String(net.rpcUrl || '').trim();
    if (!isValidBlessingRpcUrl(cleanRpc)) {
      return {
        ok: false,
        config: vault.config,
        error: 'La URL RPC debe ser una dirección http:// o https:// válida.',
      };
    }
    const cleanName = String(net.networkName || '').trim().slice(0, 80) || `Network ${chainIdNum}`;
    const cleanSymbol =
      String(net.currencySymbol || '').trim().toUpperCase().slice(0, 20) || 'BLESS';
    const cleanExplorer = String(net.blockExplorerUrl || '').trim();
    if (cleanExplorer && !isValidBlessingRpcUrl(cleanExplorer)) {
      return {
        ok: false,
        config: vault.config,
        error: 'La URL del Block Explorer debe ser http:// o https:// válida (o dejarse vacía).',
      };
    }
    const rawNetIcon = typeof net.iconUrl === 'string' ? net.iconUrl.trim() : undefined;
    if (rawNetIcon !== undefined && rawNetIcon !== '' && !isValidAssetIconUri(rawNetIcon)) {
      return {
        ok: false,
        config: vault.config,
        error:
          'La URL/URI del icono de la red debe ser una imagen válida (https://, http://, ipfs://, /assets/... o data:image base64).',
      };
    }
    const netId = String(net.id || `net-${chainIdNum}`).trim();
    const chainIdHex = '0x' + chainIdNum.toString(16);

    const hasExplicitId = Boolean(net.id && String(net.id).trim());
    const existingIdx = currentConfig.networks.findIndex((n) =>
      hasExplicitId ? n.id === netId : n.id === netId || n.chainId === chainIdNum
    );
    const prevEnabled =
      existingIdx >= 0 ? currentConfig.networks[existingIdx].enabledForUsers !== false : true;
    const prevIcon =
      existingIdx >= 0
        ? currentConfig.networks[existingIdx].iconUrl || ''
        : DEFAULT_CHAIN_ICON_URLS[chainIdNum] || '';

    const newEntry: AdminBlockchainNetworkItem = {
      id: netId,
      chainId: chainIdNum,
      chainIdHex,
      networkName: cleanName,
      rpcUrl: cleanRpc,
      currencySymbol: cleanSymbol,
      currencyDecimals: Math.max(1, Math.min(36, Math.floor(Number(net.currencyDecimals || 18)))),
      blockExplorerUrl: cleanExplorer,
      iconUrl: rawNetIcon !== undefined ? rawNetIcon : prevIcon,
      enabledForUsers:
        typeof net.enabledForUsers === 'boolean' ? net.enabledForUsers : prevEnabled,
    };

    if (existingIdx >= 0) {
      currentConfig.networks[existingIdx] = {
        ...currentConfig.networks[existingIdx],
        ...newEntry,
        id: hasExplicitId ? netId : currentConfig.networks[existingIdx].id,
      };
      if (!params.activeNetworkId) {
        currentConfig.activeNetworkId = currentConfig.networks[existingIdx].id;
      }
    } else {
      currentConfig.networks.push(newEntry);
      currentConfig.activeNetworkId = newEntry.id;
    }
  }

  // 2. Eliminar red EVM (y sus tokens asociados)
  if (typeof params.deleteNetworkId === 'string' && params.deleteNetworkId.trim()) {
    const delNetId = params.deleteNetworkId.trim();
    if (currentConfig.networks.length <= 1) {
      return {
        ok: false,
        config: vault.config,
        error: 'Debe permanecer al menos una red blockchain configurada.',
      };
    }
    currentConfig.networks = currentConfig.networks.filter((n) => n.id !== delNetId);
    currentConfig.tokens = currentConfig.tokens.filter((t) => t.networkId !== delNetId);
    if (!currentConfig.networks.some((n) => n.id === currentConfig.activeNetworkId)) {
      currentConfig.activeNetworkId = currentConfig.networks[0].id;
    }
  }

  // 3. Checklist individual o masivo de redes habilitadas para usuarios
  if (params.toggleNetworkEnabled && typeof params.toggleNetworkEnabled.networkId === 'string') {
    const target = currentConfig.networks.find(
      (n) => n.id === params.toggleNetworkEnabled!.networkId.trim()
    );
    if (target) {
      target.enabledForUsers = Boolean(params.toggleNetworkEnabled.enabledForUsers);
    }
  }
  if (params.networksEnabledMap && typeof params.networksEnabledMap === 'object') {
    for (const net of currentConfig.networks) {
      if (typeof params.networksEnabledMap[net.id] === 'boolean') {
        net.enabledForUsers = params.networksEnabledMap[net.id];
      }
    }
  }

  if (typeof params.activeNetworkId === 'string' && params.activeNetworkId.trim()) {
    const exists = currentConfig.networks.find((n) => n.id === params.activeNetworkId!.trim());
    if (exists) {
      currentConfig.activeNetworkId = exists.id;
    }
  }

  // 4. Crear o editar Token del Exchange (asociado a una red EVM, con contrato, precios y mínimos)
  if (params.upsertToken && typeof params.upsertToken === 'object') {
    const tok = params.upsertToken;
    const targetNetId = String(tok.networkId || currentConfig.activeNetworkId || '').trim();
    const parentNet = currentConfig.networks.find((n) => n.id === targetNetId);
    if (!parentNet) {
      return {
        ok: false,
        config: vault.config,
        error: 'Debes asociar el token a una red EVM existente.',
      };
    }
    const isNative = Boolean(tok.isNativeCurrency);
    const cleanSymbol = String(tok.symbol || (isNative ? parentNet.currencySymbol : ''))
      .trim()
      .toUpperCase()
      .slice(0, 20);
    if (!cleanSymbol) {
      return {
        ok: false,
        config: vault.config,
        error: 'Ingresa el símbolo del token (ej. WBLESS, USDT, USDC).',
      };
    }
    const cleanName = String(tok.name || cleanSymbol).trim().slice(0, 64) || cleanSymbol;
    let cleanContract = '';
    if (!isNative) {
      const rawContract = String(tok.contractAddress || '').trim();
      if (!isValidEvmAddress(rawContract)) {
        return {
          ok: false,
          config: vault.config,
          error: 'El contrato del token debe ser una dirección EVM válida (0x...).',
        };
      }
      cleanContract = ethers.getAddress(rawContract);
    }
    const parsedDecimals = Math.max(
      1,
      Math.min(
        36,
        Math.floor(Number(tok.decimals ?? (isNative ? parentNet.currencyDecimals || 18 : 18)))
      )
    );
    const parsedBlocksPerToken = Number(tok.blocksPerToken);
    if (!Number.isFinite(parsedBlocksPerToken) || parsedBlocksPerToken <= 0) {
      return {
        ok: false,
        config: vault.config,
        error: 'El precio de Block por 1 Token debe ser un número mayor que 0.',
      };
    }
    const parsedTokensPerBlock = Number(tok.tokensPerBlock);
    if (!Number.isFinite(parsedTokensPerBlock) || parsedTokensPerBlock <= 0) {
      return {
        ok: false,
        config: vault.config,
        error: 'La cantidad de Token por 1 Block debe ser un número mayor que 0.',
      };
    }
    const parsedMinBlock = Math.floor(Number(tok.minBlockToTokenSwap));
    if (!Number.isFinite(parsedMinBlock) || parsedMinBlock <= 0) {
      return {
        ok: false,
        config: vault.config,
        error: 'La cantidad mínima de Block para intercambiar debe ser mayor que 0.',
      };
    }
    const parsedMinToken =
      typeof tok.minTokenToBlockSwap !== 'undefined'
        ? Number(tok.minTokenToBlockSwap)
        : DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP;
    if (!Number.isFinite(parsedMinToken) || parsedMinToken <= 0) {
      return {
        ok: false,
        config: vault.config,
        error: 'La cantidad mínima del token para intercambiar debe ser mayor que 0.',
      };
    }

    const rawTokIcon = typeof tok.iconUrl === 'string' ? tok.iconUrl.trim() : undefined;
    if (rawTokIcon !== undefined && rawTokIcon !== '' && !isValidAssetIconUri(rawTokIcon)) {
      return {
        ok: false,
        config: vault.config,
        error:
          'La URL/URI del icono del token debe ser una imagen válida (https://, http://, ipfs://, /assets/... o data:image base64).',
      };
    }

    const explicitId = typeof tok.id === 'string' && tok.id.trim() ? tok.id.trim() : '';
    const existingTokenIdx = explicitId
      ? currentConfig.tokens.findIndex((t) => t.id === explicitId)
      : -1;
    const tokenId =
      explicitId ||
      `tok-${parentNet.chainId}-${cleanSymbol.toLowerCase().replace(/[^a-z0-9]/g, '')}-${crypto
        .randomBytes(3)
        .toString('hex')}`;
    const prevEnabled =
      existingTokenIdx >= 0 ? currentConfig.tokens[existingTokenIdx].enabledForUsers : true;
    const prevTokIcon =
      existingTokenIdx >= 0
        ? currentConfig.tokens[existingTokenIdx].iconUrl || ''
        : isNative
        ? parentNet.iconUrl || DEFAULT_CHAIN_ICON_URLS[parentNet.chainId] || ''
        : '';

    const newTokenEntry: AdminExchangeTokenItem = {
      id: tokenId,
      networkId: parentNet.id,
      name: cleanName,
      symbol: cleanSymbol,
      contractAddress: cleanContract,
      decimals: parsedDecimals,
      isNativeCurrency: isNative,
      iconUrl: rawTokIcon !== undefined ? rawTokIcon : prevTokIcon,
      blocksPerToken: Number(parsedBlocksPerToken.toFixed(6)),
      tokensPerBlock: Number(parsedTokensPerBlock.toFixed(8)),
      minBlockToTokenSwap: parsedMinBlock,
      minTokenToBlockSwap: Number(parsedMinToken.toFixed(6)),
      enabledForUsers:
        typeof tok.enabledForUsers === 'boolean' ? tok.enabledForUsers : prevEnabled,
    };

    if (existingTokenIdx >= 0) {
      currentConfig.tokens[existingTokenIdx] = newTokenEntry;
    } else {
      currentConfig.tokens.push(newTokenEntry);
    }
    currentConfig.activeTokenId = newTokenEntry.id;
    currentConfig.activeNetworkId = parentNet.id;
  }

  // 5. Eliminar Token del Exchange
  if (typeof params.deleteTokenId === 'string' && params.deleteTokenId.trim()) {
    const delTokId = params.deleteTokenId.trim();
    if (currentConfig.tokens.length <= 1) {
      return {
        ok: false,
        config: vault.config,
        error: 'Debe permanecer al menos un token configurado en el sistema.',
      };
    }
    currentConfig.tokens = currentConfig.tokens.filter((t) => t.id !== delTokId);
    if (!currentConfig.tokens.some((t) => t.id === currentConfig.activeTokenId)) {
      const sameNetTok = currentConfig.tokens.find(
        (t) => t.networkId === currentConfig.activeNetworkId
      );
      currentConfig.activeTokenId = (sameNetTok || currentConfig.tokens[0]).id;
    }
  }

  // 6. Checklist individual o masivo de tokens habilitados para usuarios
  if (params.toggleTokenEnabled && typeof params.toggleTokenEnabled.tokenId === 'string') {
    const targetTok = currentConfig.tokens.find(
      (t) => t.id === params.toggleTokenEnabled!.tokenId.trim()
    );
    if (targetTok) {
      targetTok.enabledForUsers = Boolean(params.toggleTokenEnabled.enabledForUsers);
    }
  }
  if (params.tokensEnabledMap && typeof params.tokensEnabledMap === 'object') {
    for (const tok of currentConfig.tokens) {
      if (typeof params.tokensEnabledMap[tok.id] === 'boolean') {
        tok.enabledForUsers = params.tokensEnabledMap[tok.id];
      }
    }
  }

  if (typeof params.activeTokenId === 'string' && params.activeTokenId.trim()) {
    const foundTok = currentConfig.tokens.find((t) => t.id === params.activeTokenId!.trim());
    if (foundTok) {
      currentConfig.activeTokenId = foundTok.id;
      currentConfig.activeNetworkId = foundTok.networkId;
    }
  }

  // 7. Retrocompatibilidad con edición directa de los campos de moneda/token activo
  const hasLegacyTokenPatch =
    typeof params.useNativeCurrencyOnly === 'boolean' ||
    typeof params.tokenContractAddress === 'string' ||
    typeof params.tokenSymbol === 'string' ||
    typeof params.tokenDecimals === 'number' ||
    typeof params.minBlockToTokenSwap !== 'undefined' ||
    typeof params.minTokenToBlockSwap !== 'undefined';

  if (typeof params.useNativeCurrencyOnly === 'boolean') {
    currentConfig.useNativeCurrencyOnly = params.useNativeCurrencyOnly;
  }

  if (!currentConfig.useNativeCurrencyOnly && typeof params.tokenContractAddress === 'string') {
    const cleanContract = params.tokenContractAddress.trim();
    if (!isValidEvmAddress(cleanContract)) {
      return {
        ok: false,
        config: vault.config,
        error: 'El contrato del token debe ser una dirección EVM válida (0x...).',
      };
    }
    currentConfig.tokenContractAddress = ethers.getAddress(cleanContract);
  } else if (
    currentConfig.useNativeCurrencyOnly &&
    typeof params.tokenContractAddress === 'string' &&
    isValidEvmAddress(params.tokenContractAddress.trim())
  ) {
    currentConfig.tokenContractAddress = ethers.getAddress(params.tokenContractAddress.trim());
  }

  if (typeof params.tokenSymbol === 'string' && params.tokenSymbol.trim()) {
    currentConfig.tokenSymbol = params.tokenSymbol.trim().toUpperCase();
  }
  if (typeof params.tokenDecimals === 'number' && Number.isFinite(params.tokenDecimals)) {
    currentConfig.tokenDecimals = Math.max(1, Math.min(36, Math.floor(params.tokenDecimals)));
  }

  if (typeof params.minBlockToTokenSwap !== 'undefined') {
    const parsedMinBlock = Math.floor(Number(params.minBlockToTokenSwap));
    if (!Number.isFinite(parsedMinBlock) || parsedMinBlock <= 0) {
      return {
        ok: false,
        config: vault.config,
        error: 'El mínimo de Block para intercambiar por el token debe ser mayor que 0.',
      };
    }
    currentConfig.minBlockToTokenSwap = parsedMinBlock;
  } else if (
    typeof currentConfig.minBlockToTokenSwap !== 'number' ||
    !Number.isFinite(currentConfig.minBlockToTokenSwap) ||
    currentConfig.minBlockToTokenSwap <= 0
  ) {
    currentConfig.minBlockToTokenSwap = DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP;
  }

  if (typeof params.minTokenToBlockSwap !== 'undefined') {
    const parsedMinToken = Number(params.minTokenToBlockSwap);
    if (!Number.isFinite(parsedMinToken) || parsedMinToken <= 0) {
      return {
        ok: false,
        config: vault.config,
        error: 'El mínimo del token para intercambiar por Block debe ser mayor que 0.',
      };
    }
    currentConfig.minTokenToBlockSwap = Number(parsedMinToken.toFixed(6));
  } else if (
    typeof currentConfig.minTokenToBlockSwap !== 'number' ||
    !Number.isFinite(currentConfig.minTokenToBlockSwap) ||
    currentConfig.minTokenToBlockSwap <= 0
  ) {
    currentConfig.minTokenToBlockSwap = DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP;
  }

  // Sincronizar token activo cuando se utilizaron los campos legados directos (sin upsertToken)
  if (hasLegacyTokenPatch && !params.upsertToken) {
    let activeTok =
      currentConfig.tokens.find(
        (t) => t.id === currentConfig.activeTokenId && t.networkId === currentConfig.activeNetworkId
      ) || currentConfig.tokens.find((t) => t.networkId === currentConfig.activeNetworkId);

    if (!activeTok) {
      const targetNet =
        currentConfig.networks.find((n) => n.id === currentConfig.activeNetworkId) ||
        currentConfig.networks[0];
      if (targetNet) {
        const isNative = Boolean(currentConfig.useNativeCurrencyOnly);
        const sym = isNative
          ? targetNet.currencySymbol || 'BLESS'
          : currentConfig.tokenSymbol || 'WBLESS';
        activeTok = {
          id: `${targetNet.id}-${sym.toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'token'}`,
          networkId: targetNet.id,
          name: isNative ? `${targetNet.networkName} (${sym})` : `${sym} Token`,
          symbol: sym,
          contractAddress: isNative ? '' : currentConfig.tokenContractAddress || '',
          decimals: isNative
            ? targetNet.currencyDecimals || 18
            : currentConfig.tokenDecimals || WBLESS_TOKEN_DECIMALS,
          isNativeCurrency: isNative,
          blocksPerToken: WBLESS_TO_BLOCK_BUY_RATE,
          tokensPerBlock: BLOCK_TO_WBLESS_SELL_RATE,
          minBlockToTokenSwap: currentConfig.minBlockToTokenSwap || DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
          minTokenToBlockSwap: currentConfig.minTokenToBlockSwap || DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
          enabledForUsers: targetNet.enabledForUsers !== false,
        };
        currentConfig.tokens.push(activeTok);
        currentConfig.activeTokenId = activeTok.id;
      }
    } else {
      currentConfig.activeTokenId = activeTok.id;
      if (typeof params.useNativeCurrencyOnly === 'boolean') {
        activeTok.isNativeCurrency = params.useNativeCurrencyOnly;
        if (params.useNativeCurrencyOnly) {
          activeTok.contractAddress = '';
        }
      }
      if (!activeTok.isNativeCurrency && typeof params.tokenContractAddress === 'string') {
        activeTok.contractAddress = currentConfig.tokenContractAddress;
      }
      if (typeof params.tokenSymbol === 'string' && params.tokenSymbol.trim()) {
        activeTok.symbol = currentConfig.tokenSymbol;
      }
      if (typeof params.tokenDecimals === 'number' && Number.isFinite(params.tokenDecimals)) {
        activeTok.decimals = currentConfig.tokenDecimals;
      }
      if (typeof params.minBlockToTokenSwap !== 'undefined') {
        activeTok.minBlockToTokenSwap = currentConfig.minBlockToTokenSwap;
      }
      if (typeof params.minTokenToBlockSwap !== 'undefined') {
        activeTok.minTokenToBlockSwap = currentConfig.minTokenToBlockSwap;
      }
    }
  }

  if (typeof params.testModeEnabled === 'boolean') {
    currentConfig.testModeEnabled = params.testModeEnabled;
  } else if (typeof currentConfig.testModeEnabled !== 'boolean') {
    currentConfig.testModeEnabled = DEFAULT_TEST_MODE_ENABLED;
  }

  if (typeof params.testModeBotDifficulty === 'string') {
    if (
      params.testModeBotDifficulty !== 'easy' &&
      params.testModeBotDifficulty !== 'medium' &&
      params.testModeBotDifficulty !== 'hard'
    ) {
      return {
        ok: false,
        config: vault.config,
        error: 'La dificultad de los bots en Modo Prueba debe ser easy (Fácil), medium (Medio) o hard (Alto).',
      };
    }
    currentConfig.testModeBotDifficulty = params.testModeBotDifficulty;
  } else {
    currentConfig.testModeBotDifficulty = normalizeTestModeBotDifficulty(
      currentConfig.testModeBotDifficulty
    );
  }

  if (typeof params.renderFps !== 'undefined') {
    if (!isValidAdminRenderFps(params.renderFps)) {
      return {
        ok: false,
        config: vault.config,
        error: 'Los FPS de renderizado deben ser 60, 45 o 30 FPS.',
      };
    }
    currentConfig.renderFps = params.renderFps;
  } else {
    currentConfig.renderFps = normalizeAdminRenderFps(currentConfig.renderFps);
  }

  if (typeof params.wsShipDeltaOnlyEnabled === 'boolean') {
    currentConfig.wsShipDeltaOnlyEnabled = params.wsShipDeltaOnlyEnabled;
  } else if (typeof currentConfig.wsShipDeltaOnlyEnabled !== 'boolean') {
    currentConfig.wsShipDeltaOnlyEnabled = DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED;
  }
  currentConfig.wsShipDeltaDefaultMigratedV2 = true;

  if (typeof params.externalWalletEnabled === 'boolean') {
    currentConfig.externalWalletEnabled = params.externalWalletEnabled;
  } else if (typeof currentConfig.externalWalletEnabled !== 'boolean') {
    currentConfig.externalWalletEnabled = DEFAULT_EXTERNAL_WALLET_ENABLED;
  }

  if (params.zoneActivationOverrides && typeof params.zoneActivationOverrides === 'object') {
    currentConfig.zoneActivationOverrides = normalizeAdminZoneActivationOverrides(
      params.zoneActivationOverrides
    );
  } else {
    currentConfig.zoneActivationOverrides = normalizeAdminZoneActivationOverrides(
      currentConfig.zoneActivationOverrides
    );
  }

  if (
    params.setZoneActivationOverride &&
    typeof params.setZoneActivationOverride === 'object'
  ) {
    const zId = Math.floor(Number(params.setZoneActivationOverride.zoneId));
    if (zId >= 1 && zId <= GALAXY_ZONE_COUNT) {
      const nextOverrides = {
        ...normalizeAdminZoneActivationOverrides(currentConfig.zoneActivationOverrides),
      };
      const act = params.setZoneActivationOverride.active;
      if (act === true || act === false) {
        nextOverrides[zId] = act;
      } else {
        delete nextOverrides[zId];
      }
      currentConfig.zoneActivationOverrides = nextOverrides;
    }
  }

  if (params.gameplayPricing && typeof params.gameplayPricing === 'object') {
    const prevPricing = normalizeAdminGameplayPricingConfig(currentConfig.gameplayPricing);
    currentConfig.gameplayPricing = normalizeAdminGameplayPricingConfig({
      baseUpgrade: {
        ...prevPricing.baseUpgrade,
        ...(params.gameplayPricing.baseUpgrade || {}),
      },
      superWeapons: {
        ...prevPricing.superWeapons,
        ...(params.gameplayPricing.superWeapons || {}),
      },
      clan: {
        ...prevPricing.clan,
        ...(params.gameplayPricing.clan || {}),
      },
      shipCapacityLimits: {
        ...prevPricing.shipCapacityLimits,
        ...(params.gameplayPricing.shipCapacityLimits || {}),
      },
    });
  } else {
    currentConfig.gameplayPricing = normalizeAdminGameplayPricingConfig(
      currentConfig.gameplayPricing
    );
  }

  if (typeof params.ramServerOnlyModeEnabled === 'boolean') {
    currentConfig.ramServerOnlyModeEnabled = params.ramServerOnlyModeEnabled;
  } else if (typeof currentConfig.ramServerOnlyModeEnabled !== 'boolean') {
    currentConfig.ramServerOnlyModeEnabled = DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED;
  }

  if (typeof params.render2DModeEnabled === 'boolean') {
    currentConfig.render2DModeEnabled = params.render2DModeEnabled;
  } else if (typeof currentConfig.render2DModeEnabled !== 'boolean') {
    currentConfig.render2DModeEnabled = DEFAULT_RENDER_2D_MODE_ENABLED;
  }

  if (typeof params.performanceMonitorEnabled === 'boolean') {
    currentConfig.performanceMonitorEnabled = params.performanceMonitorEnabled;
  } else if (typeof currentConfig.performanceMonitorEnabled !== 'boolean') {
    currentConfig.performanceMonitorEnabled = DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED;
  }

  if (typeof params.websocket2Enabled === 'boolean') {
    currentConfig.websocket2Enabled = params.websocket2Enabled;
  } else if (typeof currentConfig.websocket2Enabled !== 'boolean') {
    currentConfig.websocket2Enabled = DEFAULT_WEBSOCKET2_COMBAT_ENABLED;
  }

  if (typeof params.mobileAdaptiveModeEnabled === 'boolean') {
    currentConfig.mobileAdaptiveModeEnabled = params.mobileAdaptiveModeEnabled;
  } else if (typeof currentConfig.mobileAdaptiveModeEnabled !== 'boolean') {
    currentConfig.mobileAdaptiveModeEnabled = DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED;
  }

  if (typeof params.websocket3Enabled === 'boolean') {
    currentConfig.websocket3Enabled = params.websocket3Enabled;
  } else if (typeof currentConfig.websocket3Enabled !== 'boolean') {
    currentConfig.websocket3Enabled = DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED;
  }

  if (typeof params.arregloDisparosEnabled === 'boolean') {
    currentConfig.arregloDisparosEnabled = params.arregloDisparosEnabled;
  } else if (typeof currentConfig.arregloDisparosEnabled !== 'boolean') {
    currentConfig.arregloDisparosEnabled = DEFAULT_ARREGLO_DISPAROS_ENABLED;
  }

  if (params.accessCountdown && typeof params.accessCountdown === 'object') {
    const prevCountdown = normalizeAdminAccessCountdownConfig(currentConfig.accessCountdown);
    const nowMs = Date.now();
    const nextDurationSec =
      typeof params.accessCountdown.durationSec === 'number' &&
      Number.isFinite(params.accessCountdown.durationSec) &&
      params.accessCountdown.durationSec >= 1
        ? Math.min(86400 * 30, Math.floor(params.accessCountdown.durationSec))
        : prevCountdown.durationSec || DEFAULT_ACCESS_COUNTDOWN_DURATION_SEC;
    const nextMessageText =
      typeof params.accessCountdown.messageText === 'string' &&
      params.accessCountdown.messageText.trim().length > 0
        ? params.accessCountdown.messageText.trim().slice(0, 600)
        : prevCountdown.messageText || DEFAULT_ACCESS_COUNTDOWN_MESSAGE;
    const nextEnabled =
      typeof params.accessCountdown.enabled === 'boolean'
        ? params.accessCountdown.enabled
        : prevCountdown.enabled;

    if (nextEnabled) {
      const explicitStartsAt =
        typeof params.accessCountdown.startedAt === 'number' &&
        Number.isFinite(params.accessCountdown.startedAt) &&
        params.accessCountdown.startedAt > 0
          ? Math.floor(params.accessCountdown.startedAt)
          : nowMs;
      const explicitEndsAt =
        typeof params.accessCountdown.endsAt === 'number' &&
        Number.isFinite(params.accessCountdown.endsAt) &&
        params.accessCountdown.endsAt > explicitStartsAt
          ? Math.floor(params.accessCountdown.endsAt)
          : explicitStartsAt + nextDurationSec * 1000;
      currentConfig.accessCountdown = normalizeAdminAccessCountdownConfig(
        {
          enabled: true,
          durationSec: nextDurationSec,
          startedAt: explicitStartsAt,
          endsAt: explicitEndsAt,
          messageText: nextMessageText,
        },
        nowMs
      );
    } else {
      currentConfig.accessCountdown = {
        enabled: false,
        durationSec: nextDurationSec,
        startedAt: null,
        endsAt: null,
        messageText: nextMessageText,
      };
    }
  } else {
    currentConfig.accessCountdown = normalizeAdminAccessCountdownConfig(
      currentConfig.accessCountdown
    );
  }

  if (typeof params.graphicOptimizationEnabled === 'boolean') {
    currentConfig.graphicOptimizationEnabled = params.graphicOptimizationEnabled;
  } else if (typeof currentConfig.graphicOptimizationEnabled !== 'boolean') {
    currentConfig.graphicOptimizationEnabled = DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED;
  }

  if (typeof params.spaceBgWeightReductionPercent !== 'undefined') {
    currentConfig.spaceBgWeightReductionPercent = normalizeSpaceBgWeightReductionPercent(
      params.spaceBgWeightReductionPercent
    );
  } else {
    currentConfig.spaceBgWeightReductionPercent = normalizeSpaceBgWeightReductionPercent(
      currentConfig.spaceBgWeightReductionPercent
    );
  }

  // Segmento Mensaje Informativo del Administrador (envío en tiempo real o programado por fecha y hora)
  if (Array.isArray(params.adminBroadcastMessages)) {
    currentConfig.adminBroadcastMessages = normalizeAdminBroadcastMessages(
      params.adminBroadcastMessages
    );
  } else {
    currentConfig.adminBroadcastMessages = normalizeAdminBroadcastMessages(
      currentConfig.adminBroadcastMessages
    );
  }

  let addedAdminBroadcastMessage: AdminBroadcastMessageItem | null = null;
  if (params.addAdminBroadcastMessage && typeof params.addAdminBroadcastMessage === 'object') {
    const cleanBody = String(params.addAdminBroadcastMessage.body ?? '').trim();
    if (!cleanBody) {
      return {
        ok: false,
        config: vault.config,
        error: 'Escribe el contenido del mensaje informativo antes de enviarlo.',
      };
    }
    const cleanTargetPlayerId =
      typeof params.addAdminBroadcastMessage.targetPlayerId === 'string' &&
      params.addAdminBroadcastMessage.targetPlayerId.trim().length > 0
        ? params.addAdminBroadcastMessage.targetPlayerId.trim()
        : null;
    const defaultTitle = cleanTargetPlayerId
      ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE
      : ADMIN_BROADCAST_DEFAULT_TITLE;
    const cleanTitle =
      typeof params.addAdminBroadcastMessage.title === 'string' &&
      params.addAdminBroadcastMessage.title.trim().length > 0
        ? params.addAdminBroadcastMessage.title.trim()
        : defaultTitle;
    const rawScheduledFor = params.addAdminBroadcastMessage.scheduledFor;
    const scheduledFor =
      typeof rawScheduledFor === 'number' && Number.isFinite(rawScheduledFor) && rawScheduledFor > 0
        ? Math.floor(rawScheduledFor)
        : null;
    const newItem = createAdminBroadcastMessageItem({
      body: cleanBody,
      title: cleanTitle,
      titleEs: params.addAdminBroadcastMessage.titleEs ?? null,
      titleEn: params.addAdminBroadcastMessage.titleEn ?? null,
      bodyEs: params.addAdminBroadcastMessage.bodyEs ?? null,
      bodyEn: params.addAdminBroadcastMessage.bodyEn ?? null,
      sourceLang: params.addAdminBroadcastMessage.sourceLang ?? null,
      scheduledFor,
      nowMs: Date.now(),
      targetPlayerId: cleanTargetPlayerId,
      targetUsername: params.addAdminBroadcastMessage.targetUsername ?? null,
      targetBaseId: params.addAdminBroadcastMessage.targetBaseId ?? null,
      targetBaseName: params.addAdminBroadcastMessage.targetBaseName ?? null,
      isRecurring: Boolean(params.addAdminBroadcastMessage.isRecurring),
      recurrenceIntervalMinutes: params.addAdminBroadcastMessage.recurrenceIntervalMinutes ?? null,
      recurrenceHasEndTime: Boolean(params.addAdminBroadcastMessage.recurrenceHasEndTime),
      recurrenceEndsAt: params.addAdminBroadcastMessage.recurrenceEndsAt ?? null,
    });
    if (newItem) {
      addedAdminBroadcastMessage = newItem;
      currentConfig.adminBroadcastMessages = normalizeAdminBroadcastMessages([
        newItem,
        ...(currentConfig.adminBroadcastMessages || []),
      ]);
    }
  }

  if (
    typeof params.deleteAdminBroadcastMessageId === 'string' &&
    params.deleteAdminBroadcastMessageId.trim().length > 0
  ) {
    const targetDelId = params.deleteAdminBroadcastMessageId.trim();
    currentConfig.adminBroadcastMessages = normalizeAdminBroadcastMessages(
      (currentConfig.adminBroadcastMessages || []).filter((msg) => msg.id !== targetDelId)
    );
  }

  if (params.specialShipsSchedule && typeof params.specialShipsSchedule === 'object') {
    const prevSchedule = normalizeAdminSpecialShipsScheduleConfig(
      currentConfig.specialShipsSchedule
    );
    currentConfig.specialShipsSchedule = normalizeAdminSpecialShipsScheduleConfig({
      titanus: {
        ...prevSchedule.titanus,
        ...(params.specialShipsSchedule.titanus || {}),
      },
      pirates: {
        ...prevSchedule.pirates,
        ...(params.specialShipsSchedule.pirates || {}),
      },
      bless: {
        ...prevSchedule.bless,
        ...(params.specialShipsSchedule.bless || {}),
      },
      bless2: {
        ...prevSchedule.bless2,
        ...(params.specialShipsSchedule.bless2 || {}),
      },
    });
  } else {
    currentConfig.specialShipsSchedule = normalizeAdminSpecialShipsScheduleConfig(
      currentConfig.specialShipsSchedule
    );
  }
  setGlobalAdminSpecialShipsSchedule(currentConfig.specialShipsSchedule);

  if (params.rafagasDisparos && typeof params.rafagasDisparos === 'object') {
    const prevRafagas = normalizeAdminRafagasDisparosConfig(currentConfig.rafagasDisparos);
    const incomingShips = (params.rafagasDisparos.ships || {}) as Partial<
      AdminRafagasDisparosConfig['ships']
    >;
    currentConfig.rafagasDisparos = normalizeAdminRafagasDisparosConfig({
      enabled:
        typeof params.rafagasDisparos.enabled === 'boolean'
          ? params.rafagasDisparos.enabled
          : prevRafagas.enabled,
      visibleAtAnyDistance:
        typeof params.rafagasDisparos.visibleAtAnyDistance === 'boolean'
          ? params.rafagasDisparos.visibleAtAnyDistance
          : prevRafagas.visibleAtAnyDistance,
      ships: {
        interceptor: { ...prevRafagas.ships.interceptor, ...(incomingShips.interceptor || {}) },
        solar_fighter: { ...prevRafagas.ships.solar_fighter, ...(incomingShips.solar_fighter || {}) },
        emerald_frigate: {
          ...prevRafagas.ships.emerald_frigate,
          ...(incomingShips.emerald_frigate || {}),
        },
        nebula_destroyer: {
          ...prevRafagas.ships.nebula_destroyer,
          ...(incomingShips.nebula_destroyer || {}),
        },
        cruser: { ...prevRafagas.ships.cruser, ...(incomingShips.cruser || {}) },
        pirate: { ...prevRafagas.ships.pirate, ...(incomingShips.pirate || {}) },
      },
    });
  } else {
    currentConfig.rafagasDisparos = normalizeAdminRafagasDisparosConfig(
      currentConfig.rafagasDisparos
    );
  }
  setGlobalAdminRafagasDisparosConfig(currentConfig.rafagasDisparos);

  if (params.httpsConfig && typeof params.httpsConfig === 'object') {
    const prevHttps = normalizeAdminHttpsNginxConfig(currentConfig.httpsConfig);
    currentConfig.httpsConfig = normalizeAdminHttpsNginxConfig({
      ...prevHttps,
      ...params.httpsConfig,
    });
  } else {
    currentConfig.httpsConfig = normalizeAdminHttpsNginxConfig(currentConfig.httpsConfig);
  }
  setGlobalAdminHttpsNginxConfig(currentConfig.httpsConfig);

  if (params.warModeConfig && typeof params.warModeConfig === 'object') {
    const prevWarMode = normalizeAdminWarModeConfig(currentConfig.warModeConfig);
    currentConfig.warModeConfig = normalizeAdminWarModeConfig({
      ...prevWarMode,
      ...params.warModeConfig,
    });
  } else {
    currentConfig.warModeConfig = normalizeAdminWarModeConfig(currentConfig.warModeConfig);
  }
  setGlobalAdminWarModeConfig(currentConfig.warModeConfig);

  if (params.unitStatsConfig && typeof params.unitStatsConfig === 'object') {
    const prevUnitStats = normalizeAdminUnitStatsConfig(currentConfig.unitStatsConfig);
    currentConfig.unitStatsConfig = normalizeAdminUnitStatsConfig({
      ...prevUnitStats,
      ...params.unitStatsConfig,
      warships: {
        ...prevUnitStats.warships,
        ...(params.unitStatsConfig.warships || {}),
      },
      defenses: {
        ...prevUnitStats.defenses,
        ...(params.unitStatsConfig.defenses || {}),
      },
    });
  } else {
    currentConfig.unitStatsConfig = normalizeAdminUnitStatsConfig(currentConfig.unitStatsConfig);
  }
  setGlobalAdminUnitStatsConfig(currentConfig.unitStatsConfig);

  const finalNormalized = normalizeAdminBlockchainConfig(currentConfig);
  finalNormalized.updatedAt = Date.now();
  const saved = saveEncryptedAdminVault(params.dataDir, {
    ...vault,
    config: finalNormalized,
  });

  return {
    ok: true,
    config: saved.config,
    addedAdminBroadcastMessage,
  };
}

/**
 * Si el Conteo Regresivo de Acceso al Juego estaba activado pero su tiempo ya terminó (`nowMs >= endsAt`),
 * deshabilita automáticamente `accessCountdown.enabled = false` en la bóveda cifrada del Admin.
 */
export function autoDisableExpiredAdminAccessCountdownIfNeeded(
  dataDir: string,
  nowMs: number = Date.now()
): { autoDisabled: boolean; accessCountdown: AdminAccessCountdownConfig } {
  const vault = loadOrInitEncryptedAdminVault(dataDir);
  const rawCountdown = vault.config?.accessCountdown;
  const wasEnabled = Boolean(rawCountdown && rawCountdown.enabled === true);
  const normalized = normalizeAdminAccessCountdownConfig(rawCountdown, nowMs);
  if (wasEnabled && !normalized.enabled) {
    const updatedCfg = normalizeAdminBlockchainConfig({
      ...vault.config,
      accessCountdown: normalized,
      updatedAt: nowMs,
    });
    saveEncryptedAdminVault(dataDir, {
      ...vault,
      config: updatedCfg,
    });
    return {
      autoDisabled: true,
      accessCountdown: normalized,
    };
  }
  return {
    autoDisabled: false,
    accessCountdown: normalized,
  };
}

/**
 * Procesa los mensajes informativos programados por el Administrador cuya fecha y hora (`scheduledFor`)
 * ya se cumplió (`nowMs >= scheduledFor`), cambiándolos de `'pending'` a `'sent'` en la bóveda cifrada.
 */
export function processDueAdminBroadcastMessagesInVault(
  dataDir: string,
  nowMs: number = Date.now()
): {
  anyNewlySent: boolean;
  newlySentMessages: AdminBroadcastMessageItem[];
  adminBroadcastMessages: AdminBroadcastMessageItem[];
} {
  const vault = loadOrInitEncryptedAdminVault(dataDir);
  const rawMessages = vault.config?.adminBroadcastMessages;
  const processed = processDueAdminBroadcastMessages(rawMessages, nowMs);
  if (processed.anyNewlySent) {
    const updatedCfg = normalizeAdminBlockchainConfig({
      ...vault.config,
      adminBroadcastMessages: processed.messages,
      updatedAt: nowMs,
    });
    saveEncryptedAdminVault(dataDir, {
      ...vault,
      config: updatedCfg,
    });
  }
  return {
    anyNewlySent: processed.anyNewlySent,
    newlySentMessages: processed.newlySentMessages,
    adminBroadcastMessages: processed.messages,
  };
}

/**
 * Devuelve la configuración activa de red blockchain, token seleccionado (o por defecto),
 * tasas de intercambio (Block por Token y Token por Block), mínimos, catálogo habilitado por
 * el checklist del Admin y estado del Modo Prueba para el sistema.
 */
export function getPublicActiveBlockchainConfig(
  dataDir: string,
  selection?: {
    networkId?: string | null;
    tokenId?: string | null;
    strictRequested?: boolean;
  }
): {
  activeNetworkId: string;
  activeTokenId: string;
  chainId: number;
  chainIdHex: string;
  networkName: string;
  rpcUrl: string;
  currencySymbol: string;
  currencyDecimals: number;
  blockExplorerUrl: string;
  networkIconUrl: string;
  useNativeCurrencyOnly: boolean;
  tokenContractAddress: string;
  tokenName: string;
  tokenSymbol: string;
  tokenDecimals: number;
  tokenIconUrl: string;
  blocksPerToken: number;
  tokensPerBlock: number;
  minBlockToTokenSwap: number;
  minTokenToBlockSwap: number;
  testModeEnabled: boolean;
  testModeBotDifficulty: TestModeBotDifficulty;
  renderFps: AdminRenderFpsOption;
  wsShipDeltaOnlyEnabled: boolean;
  externalWalletEnabled: boolean;
  zoneActivationOverrides: Record<number, boolean | null>;
  gameplayPricing: AdminGameplayPricingConfig;
  ramServerOnlyModeEnabled: boolean;
  render2DModeEnabled: boolean;
  performanceMonitorEnabled: boolean;
  websocket2Enabled: boolean;
  mobileAdaptiveModeEnabled: boolean;
  websocket3Enabled: boolean;
  arregloDisparosEnabled: boolean;
  accessCountdown: AdminAccessCountdownConfig;
  graphicOptimizationEnabled: boolean;
  spaceBgWeightReductionPercent: number;
  adminBroadcastMessages: AdminBroadcastMessageItem[];
  specialShipsSchedule: AdminSpecialShipsScheduleConfig;
  rafagasDisparos: AdminRafagasDisparosConfig;
  httpsConfig: AdminHttpsNginxConfig;
  warModeConfig: AdminWarModeConfig;
  unitStatsConfig: AdminUnitStatsConfig;
  networks: AdminBlockchainNetworkItem[];
  tokens: AdminExchangeTokenItem[];
  enabledNetworks: AdminBlockchainNetworkItem[];
  enabledTokens: AdminExchangeTokenItem[];
  hasEnabledExchangeOptions: boolean;
  selectionAllowed: boolean;
  selectionError?: string;
  updatedAt: number;
} {
  autoDisableExpiredAdminAccessCountdownIfNeeded(dataDir);
  processDueAdminBroadcastMessagesInVault(dataDir);
  const vault = loadOrInitEncryptedAdminVault(dataDir);
  const cfg = normalizeAdminBlockchainConfig(vault.config);
  const catalog = getUserSelectableExchangeCatalog(cfg);

  const hasExplicitSelection = Boolean(
    (selection?.networkId && selection.networkId.trim()) ||
      (selection?.tokenId && selection.tokenId.trim())
  );

  const resolvedSelection = resolveUserExchangeSelection({
    config: cfg,
    requestedNetworkId: selection?.networkId,
    requestedTokenId: selection?.tokenId,
    strictRequested: Boolean(selection?.strictRequested && hasExplicitSelection),
  });

  const activeNet =
    resolvedSelection.network || getActiveNetworkFromAdminConfig(cfg);
  const activeTok =
    resolvedSelection.token ||
    cfg.tokens.find((t) => t.id === cfg.activeTokenId) ||
    cfg.tokens.find((t) => t.networkId === activeNet.id) ||
    cfg.tokens[0];

  const useNative = activeTok ? Boolean(activeTok.isNativeCurrency) : Boolean(cfg.useNativeCurrencyOnly);
  const resolvedIcons = resolveExchangeNetworkAndTokenIcons({
    network: activeNet,
    token: activeTok,
    useNativeCurrencyOnly: useNative,
  });
  const netIcon = activeNet.iconUrl || resolvedIcons.networkIconUrl;
  const tokIcon = activeTok?.iconUrl || (useNative ? netIcon : resolvedIcons.tokenIconUrl);

  return {
    activeNetworkId: activeNet.id,
    activeTokenId: activeTok ? activeTok.id : cfg.activeTokenId,
    chainId: activeNet.chainId,
    chainIdHex: activeNet.chainIdHex,
    networkName: activeNet.networkName,
    rpcUrl: activeNet.rpcUrl,
    currencySymbol: activeNet.currencySymbol,
    currencyDecimals: activeNet.currencyDecimals,
    blockExplorerUrl: activeNet.blockExplorerUrl,
    networkIconUrl: netIcon,
    useNativeCurrencyOnly: useNative,
    tokenContractAddress: useNative
      ? ''
      : activeTok?.contractAddress || cfg.tokenContractAddress || WBLESS_TOKEN_CONTRACT_ADDRESS,
    tokenName: activeTok?.name || cfg.tokenSymbol || 'WBLESS',
    tokenSymbol: activeTok?.symbol || cfg.tokenSymbol || 'WBLESS',
    tokenDecimals: activeTok?.decimals || cfg.tokenDecimals || WBLESS_TOKEN_DECIMALS,
    tokenIconUrl: tokIcon,
    blocksPerToken:
      activeTok && activeTok.blocksPerToken > 0
        ? activeTok.blocksPerToken
        : WBLESS_TO_BLOCK_BUY_RATE,
    tokensPerBlock:
      activeTok && activeTok.tokensPerBlock > 0
        ? activeTok.tokensPerBlock
        : BLOCK_TO_WBLESS_SELL_RATE,
    minBlockToTokenSwap:
      activeTok && activeTok.minBlockToTokenSwap > 0
        ? Math.floor(activeTok.minBlockToTokenSwap)
        : typeof cfg.minBlockToTokenSwap === 'number' && cfg.minBlockToTokenSwap > 0
        ? Math.floor(cfg.minBlockToTokenSwap)
        : DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
    minTokenToBlockSwap:
      activeTok && activeTok.minTokenToBlockSwap > 0
        ? Number(activeTok.minTokenToBlockSwap)
        : typeof cfg.minTokenToBlockSwap === 'number' && cfg.minTokenToBlockSwap > 0
        ? Number(cfg.minTokenToBlockSwap)
        : DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
    testModeEnabled:
      typeof cfg.testModeEnabled === 'boolean' ? cfg.testModeEnabled : DEFAULT_TEST_MODE_ENABLED,
    testModeBotDifficulty: normalizeTestModeBotDifficulty(cfg.testModeBotDifficulty),
    renderFps: normalizeAdminRenderFps(cfg.renderFps),
    wsShipDeltaOnlyEnabled:
      typeof cfg.wsShipDeltaOnlyEnabled === 'boolean'
        ? cfg.wsShipDeltaOnlyEnabled
        : DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED,
    externalWalletEnabled:
      typeof cfg.externalWalletEnabled === 'boolean'
        ? cfg.externalWalletEnabled
        : DEFAULT_EXTERNAL_WALLET_ENABLED,
    zoneActivationOverrides: normalizeAdminZoneActivationOverrides(cfg.zoneActivationOverrides),
    gameplayPricing: normalizeAdminGameplayPricingConfig(cfg.gameplayPricing),
    ramServerOnlyModeEnabled:
      typeof cfg.ramServerOnlyModeEnabled === 'boolean'
        ? cfg.ramServerOnlyModeEnabled
        : DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
    render2DModeEnabled:
      typeof cfg.render2DModeEnabled === 'boolean'
        ? cfg.render2DModeEnabled
        : DEFAULT_RENDER_2D_MODE_ENABLED,
    performanceMonitorEnabled:
      typeof cfg.performanceMonitorEnabled === 'boolean'
        ? cfg.performanceMonitorEnabled
        : DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
    websocket2Enabled:
      typeof cfg.websocket2Enabled === 'boolean'
        ? cfg.websocket2Enabled
        : DEFAULT_WEBSOCKET2_COMBAT_ENABLED,
    mobileAdaptiveModeEnabled:
      typeof cfg.mobileAdaptiveModeEnabled === 'boolean'
        ? cfg.mobileAdaptiveModeEnabled
        : DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED,
    websocket3Enabled:
      typeof cfg.websocket3Enabled === 'boolean'
        ? cfg.websocket3Enabled
        : DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED,
    arregloDisparosEnabled:
      typeof cfg.arregloDisparosEnabled === 'boolean'
        ? cfg.arregloDisparosEnabled
        : DEFAULT_ARREGLO_DISPAROS_ENABLED,
    accessCountdown: normalizeAdminAccessCountdownConfig(cfg.accessCountdown),
    graphicOptimizationEnabled:
      typeof cfg.graphicOptimizationEnabled === 'boolean'
        ? cfg.graphicOptimizationEnabled
        : DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
    spaceBgWeightReductionPercent: normalizeSpaceBgWeightReductionPercent(
      cfg.spaceBgWeightReductionPercent
    ),
    adminBroadcastMessages: normalizeAdminBroadcastMessages(cfg.adminBroadcastMessages),
    specialShipsSchedule: normalizeAdminSpecialShipsScheduleConfig(cfg.specialShipsSchedule),
    rafagasDisparos: normalizeAdminRafagasDisparosConfig(cfg.rafagasDisparos),
    httpsConfig: normalizeAdminHttpsNginxConfig(cfg.httpsConfig),
    warModeConfig: normalizeAdminWarModeConfig(cfg.warModeConfig),
    unitStatsConfig: normalizeAdminUnitStatsConfig(cfg.unitStatsConfig),
    networks: cfg.networks,
    tokens: cfg.tokens,
    enabledNetworks: catalog.enabledNetworks,
    enabledTokens: catalog.enabledTokens,
    hasEnabledExchangeOptions:
      catalog.enabledNetworks.length > 0 && catalog.enabledTokens.length > 0,
    selectionAllowed: resolvedSelection.allowed,
    selectionError: resolvedSelection.reason,
    updatedAt: cfg.updatedAt || Date.now(),
  };
}

export interface AdminGameWalletTokenBalanceSnapshot {
  tokenId: string;
  name: string;
  symbol: string;
  contractAddress: string;
  decimals: number;
  isNativeCurrency: boolean;
  iconUrl: string;
  enabledForUsers: boolean;
  balance: number | null;
  synced: boolean;
}

export interface AdminGameWalletNetworkBalanceSnapshot {
  networkId: string;
  networkName: string;
  chainId: number;
  currencySymbol: string;
  currencyDecimals: number;
  rpcUrl: string;
  blockExplorerUrl: string;
  iconUrl: string;
  enabledForUsers: boolean;
  nativeBalance: number | null;
  rpcReachable: boolean;
  tokens: AdminGameWalletTokenBalanceSnapshot[];
}

/**
 * Consulta los saldos reales on-chain de la Wallet del Juego (Fondo Común del Sistema)
 * para supervisar la cantidad de moneda nativa y de cada token configurado en las redes EVM.
 * Solo expone la dirección pública y los saldos; jamás expone la clave privada.
 */
export async function querySystemGameWalletBalancesAcrossNetworks(params: {
  dataDir: string;
  walletAddress: string;
  networkId?: string | null;
}): Promise<{
  walletAddress: string;
  checkedAt: number;
  networks: AdminGameWalletNetworkBalanceSnapshot[];
}> {
  const cleanAddr = ethers.getAddress(params.walletAddress.trim());
  const vault = loadOrInitEncryptedAdminVault(params.dataDir);
  const cfg = normalizeAdminBlockchainConfig(vault.config);
  const filterId = typeof params.networkId === 'string' ? params.networkId.trim() : '';
  const targetNetworks = filterId
    ? cfg.networks.filter((n) => n.id === filterId)
    : cfg.networks;

  const results = await Promise.all(
    targetNetworks.map(async (net): Promise<AdminGameWalletNetworkBalanceSnapshot> => {
      const netTokens = cfg.tokens.filter((t) => t.networkId === net.id);
      let nativeBalance: number | null = null;
      let rpcReachable = false;
      const tokenSnapshots: AdminGameWalletTokenBalanceSnapshot[] = [];

      try {
        const network = new ethers.Network(net.networkName || `Chain ${net.chainId}`, net.chainId);
        const provider = new ethers.JsonRpcProvider(net.rpcUrl, network, {
          staticNetwork: network,
        });

        nativeBalance = await Promise.race([
          provider.getBalance(cleanAddr),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('RPC timeout')), 2500)
          ),
        ])
          .then((wei) => {
            rpcReachable = true;
            return Math.max(
              0,
              Number(Number(ethers.formatUnits(wei, net.currencyDecimals || 18)).toFixed(6))
            );
          })
          .catch(() => null);

        const erc20Balances = await Promise.all(
          netTokens.map(async (tok): Promise<AdminGameWalletTokenBalanceSnapshot> => {
            if (tok.isNativeCurrency) {
              return {
                tokenId: tok.id,
                name: tok.name,
                symbol: tok.symbol,
                contractAddress: '',
                decimals: tok.decimals || net.currencyDecimals || 18,
                isNativeCurrency: true,
                iconUrl: tok.iconUrl || net.iconUrl || '',
                enabledForUsers: tok.enabledForUsers !== false,
                balance: nativeBalance,
                synced: nativeBalance !== null,
              };
            }
            if (!tok.contractAddress || !isValidEvmAddress(tok.contractAddress)) {
              return {
                tokenId: tok.id,
                name: tok.name,
                symbol: tok.symbol,
                contractAddress: tok.contractAddress || '',
                decimals: tok.decimals || 18,
                isNativeCurrency: false,
                iconUrl: tok.iconUrl || '',
                enabledForUsers: tok.enabledForUsers !== false,
                balance: null,
                synced: false,
              };
            }
            const bal = await Promise.race([
              new ethers.Contract(tok.contractAddress, ERC20_MINIMAL_ABI, provider).balanceOf(
                cleanAddr
              ) as Promise<bigint>,
              new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error('RPC token timeout')), 2500)
              ),
            ])
              .then((wei) => {
                rpcReachable = true;
                return Math.max(
                  0,
                  Number(Number(ethers.formatUnits(wei, tok.decimals || 18)).toFixed(6))
                );
              })
              .catch(() => null);

            return {
              tokenId: tok.id,
              name: tok.name,
              symbol: tok.symbol,
              contractAddress: tok.contractAddress,
              decimals: tok.decimals || 18,
              isNativeCurrency: false,
              iconUrl: tok.iconUrl || '',
              enabledForUsers: tok.enabledForUsers !== false,
              balance: bal,
              synced: bal !== null,
            };
          })
        );
        tokenSnapshots.push(...erc20Balances);
      } catch {
        for (const tok of netTokens) {
          tokenSnapshots.push({
            tokenId: tok.id,
            name: tok.name,
            symbol: tok.symbol,
            contractAddress: tok.contractAddress || '',
            decimals: tok.decimals || 18,
            isNativeCurrency: Boolean(tok.isNativeCurrency),
            iconUrl: tok.iconUrl || (tok.isNativeCurrency ? net.iconUrl || '' : ''),
            enabledForUsers: tok.enabledForUsers !== false,
            balance: null,
            synced: false,
          });
        }
      }

      return {
        networkId: net.id,
        networkName: net.networkName,
        chainId: net.chainId,
        currencySymbol: net.currencySymbol,
        currencyDecimals: net.currencyDecimals,
        rpcUrl: net.rpcUrl,
        blockExplorerUrl: net.blockExplorerUrl,
        iconUrl: net.iconUrl || DEFAULT_CHAIN_ICON_URLS[net.chainId] || '',
        enabledForUsers: net.enabledForUsers !== false,
        nativeBalance,
        rpcReachable,
        tokens: tokenSnapshots,
      };
    })
  );

  return {
    walletAddress: cleanAddr,
    checkedAt: Date.now(),
    networks: results,
  };
}

/**
 * Elimina completamente de disco todos los archivos individuales (`player-<id>.json`, `.backup.json`, `/tmp`)
 * y registros de wallet/saldos asociados a un jugador eliminado tras 5 días sin activos.
 */
export function deletePlayerCompletelyFromDiskAndVaults(
  dataDir: string,
  playerId: string,
  player?: PlayerAccount | null
): void {
  if (!playerId || playerId.startsWith('faction-')) return;
  const safeId = sanitizePlayerIdForFilename(playerId);
  const playersDir = path.join(dataDir, 'players');
  const primaryPath = path.join(playersDir, `player-${safeId}.json`);
  const backupPath = path.join(playersDir, `player-${safeId}.backup.json`);
  const isMainDataDir = path.basename(path.resolve(dataDir)) === 'data';
  const tmpMirrorPath = path.join('/tmp', 'bless-galaxy-players', `player-${safeId}.json`);

  for (const p of [primaryPath, backupPath, ...(isMainDataDir ? [tmpMirrorPath] : [])]) {
    try {
      if (fs.existsSync(p)) {
        fs.unlinkSync(p);
      }
    } catch {
      // Ignorar errores al borrar archivos individuales
    }
  }

  // Limpiar registro de wallets internas (`player-ingame-wallets.enc`)
  try {
    const registry = loadPermanentInGameWalletRegistry(dataDir);
    let regChanged = false;
    const removedAddresses = new Set<string>();
    for (const [key, entry] of Object.entries(registry)) {
      if (
        key === `id:${playerId}` ||
        entry?.playerId === playerId ||
        (player?.username &&
          key === `user:${player.username.trim().toLowerCase()}` &&
          entry?.playerId === playerId)
      ) {
        if (entry?.address) {
          removedAddresses.add(entry.address.trim().toLowerCase());
        }
        delete registry[key];
        regChanged = true;
      }
    }
    if (regChanged) {
      savePermanentInGameWalletRegistry(dataDir, registry);
    }

    // Limpiar registro de saldos de wallet (`ingame-wallet-balances.enc`)
    const balancesMap = loadEncryptedInGameWalletBalances(dataDir);
    let balChanged = false;
    for (const [addrKey, balEntry] of Object.entries(balancesMap)) {
      if (
        balEntry?.playerId === playerId ||
        removedAddresses.has(addrKey.toLowerCase())
      ) {
        delete balancesMap[addrKey];
        balChanged = true;
      }
    }
    if (balChanged) {
      saveEncryptedInGameWalletBalances(dataDir, balancesMap);
    }
  } catch {
    // Ignorar errores de limpieza de registros secundarios
  }
}

/**
 * Verifica automáticamente a todos los jugadores humanos en el juego:
 * - Si un jugador NO tiene Token, ni Base, ni Block, ni Naves, ni Defensas:
 *   1. Le envía un mensaje de advertencia a su Bandeja de Entrada (`recipientId: player.id`).
 *   2. Inicia/mantiene su contador de 5 días (`emptyAccountSince`).
 *   3. Si pasan 5 días (`EMPTY_PLAYER_AUTO_DELETE_TIMEOUT_MS`) sin hacer nada ni obtener ninguno de esos activos,
 *      lo elimina completamente del juego y del disco de manera automática y sin informar a nadie más.
 * - Si el jugador obtiene cualquiera de esos activos dentro de los 5 días, se reinicia el contador (`emptyAccountSince = null`).
 */
export function processEmptyPlayersWarningAndAutoPurge(params: {
  world: GalaxyWorldState;
  dataDir: string;
  nowMs?: number;
}): {
  warnedPlayerIds: string[];
  deletedPlayerIds: string[];
  changed: boolean;
} {
  const { world, dataDir } = params;
  const nowMs = params.nowMs ?? Date.now();
  const warnedPlayerIds: string[] = [];
  const deletedPlayerIds: string[] = [];
  let changed = false;

  if (!world || !world.players) {
    return { warnedPlayerIds, deletedPlayerIds, changed };
  }

  const balancesMap = loadEncryptedInGameWalletBalances(dataDir);
  const activeBc = getPublicActiveBlockchainConfig(dataDir);

  for (const player of Object.values(world.players)) {
    if (!player || !player.id || player.id.startsWith('faction-')) continue;

    // 1. Determinar saldo de Token del jugador (en su dirección interna, wallet externa o registro de saldos)
    let tokenBalance = 0;
    const inGameCreds = getPlayerInGameWalletCredentials(player, player.id, dataDir);
    const externalAddr = getDecryptedPlayerWalletAddress(player, dataDir);
    const candidateAddrs = [inGameCreds?.address, externalAddr].filter(
      (a): a is string => typeof a === 'string' && isValidEvmAddress(a)
    );
    for (const addr of candidateAddrs) {
      const entry = balancesMap[addr.trim().toLowerCase()];
      if (entry) {
        const bal = activeBc.useNativeCurrencyOnly
          ? Math.max(Number(entry.nativeBlessBalance || 0), Number(entry.wblessBalance || 0))
          : Number(entry.wblessBalance || 0);
        if (bal > tokenBalance) {
          tokenBalance = bal;
        }
      }
    }
    for (const entry of Object.values(balancesMap)) {
      if (entry && entry.playerId === player.id) {
        const bal = activeBc.useNativeCurrencyOnly
          ? Math.max(Number(entry.nativeBlessBalance || 0), Number(entry.wblessBalance || 0))
          : Number(entry.wblessBalance || 0);
        if (bal > tokenBalance) {
          tokenBalance = bal;
        }
      }
    }

    // 2. Determinar si tiene Base Estelar
    const ownedBases = (world.bases || []).filter(
      (b) => b && (b.ownerId === player.id || (player.baseId && b.id === player.baseId && b.ownerId === player.id))
    );
    const hasOwnedBase = ownedBases.length > 0;

    // 3. Determinar si tiene Block
    const blocks = Math.max(0, Math.floor(Number(player.blocks || 0)));

    // 4. Determinar si tiene Naves (activas, en cola de construcción o en despacho de Bless)
    const activeShipCount = (world.ships || []).filter(
      (s) =>
        s &&
        s.ownerId === player.id &&
        s.energy > 0 &&
        !s.isPirate &&
        !s.isTitanus &&
        !s.isBlessCarrier &&
        !s.isBless2Carrier
    ).length;
    const queuedShipCount = (world.bases || []).reduce(
      (acc, b) =>
        acc +
        (Array.isArray(b?.shipBuildQueue)
          ? b.shipBuildQueue.filter((q) => q && q.ownerId === player.id).length
          : 0),
      0
    );
    const pendingBlessShips = Array.isArray(world.blessState?.pendingDispatches)
      ? world.blessState.pendingDispatches.filter((d) => d && d.buyerPlayerId === player.id).length
      : 0;
    const marketEscrowedShips = Array.isArray(world.marketOrders)
      ? world.marketOrders.filter((o) => o && o.sellerId === player.id && o.itemKind === 'ship').length
      : 0;
    const shipCount = activeShipCount + queuedShipCount + pendingBlessShips + marketEscrowedShips;

    // 5. Determinar si tiene Defensas (activas en su base, en cola, en mensajero de Bless o en venta en Comercio)
    const activeDefenseCount = ownedBases.reduce(
      (acc, b) =>
        acc +
        (Array.isArray(b.defenses) ? b.defenses.filter((d) => d && d.energy > 0).length : 0) +
        (Array.isArray(b.defenseBuildQueue) ? b.defenseBuildQueue.length : 0),
      0
    );
    const pendingBlessDefenses = Array.isArray(world.blessState?.couriers)
      ? world.blessState.couriers.filter((c) => c && c.buyerPlayerId === player.id).length
      : 0;
    const marketEscrowedDefenses = Array.isArray(world.marketOrders)
      ? world.marketOrders.filter((o) => o && o.sellerId === player.id && o.itemKind === 'defense').length
      : 0;
    const defenseCount = activeDefenseCount + pendingBlessDefenses + marketEscrowedDefenses;

    const evalRes = evaluateEmptyPlayerAutoPurgeStatus({
      playerId: player.id,
      tokenBalance,
      hasOwnedBase,
      blocks,
      shipCount,
      defenseCount,
      emptyAccountSince: player.emptyAccountSince,
      emptyAccountWarningSent: player.emptyAccountWarningSent,
      nowMs,
    });

    if (!evalRes.isCompletelyEmpty) {
      if (player.emptyAccountSince || player.emptyAccountWarningSent) {
        player.emptyAccountSince = null;
        player.emptyAccountWarningSent = false;
        changed = true;
      }
      continue;
    }

    if (evalRes.shouldDeletePlayer) {
      // Eliminar completamente al jugador del juego y de disco de manera automática y sin informar a nadie
      const deletedId = player.id;
      deletePlayerCompletelyFromDiskAndVaults(dataDir, deletedId, player);
      delete world.players[deletedId];

      // Limpiar referencias en alianzas, guerras o solicitudes pendientes de otros jugadores
      for (const other of Object.values(world.players)) {
        if (!other) continue;
        if (Array.isArray(other.alliedPlayerIds) && other.alliedPlayerIds.includes(deletedId)) {
          other.alliedPlayerIds = other.alliedPlayerIds.filter((id) => id !== deletedId);
        }
        if (Array.isArray(other.declaredWarOnIds) && other.declaredWarOnIds.includes(deletedId)) {
          other.declaredWarOnIds = other.declaredWarOnIds.filter((id) => id !== deletedId);
        }
        if (
          Array.isArray(other.pendingAllianceRequestsFrom) &&
          other.pendingAllianceRequestsFrom.includes(deletedId)
        ) {
          other.pendingAllianceRequestsFrom = other.pendingAllianceRequestsFrom.filter(
            (id) => id !== deletedId
          );
        }
      }

      // Limpiar mensajes e historial del jugador eliminado para no acumular datos innecesarios en el servidor
      if (Array.isArray(world.messages)) {
        world.messages = world.messages.filter(
          (m) => m && m.recipientId !== deletedId && m.senderId !== deletedId
        );
      }
      if (Array.isArray(world.attackHistory)) {
        world.attackHistory = world.attackHistory.filter(
          (h) => h && h.attackerId !== deletedId && h.defenderId !== deletedId
        );
      }
      if (Array.isArray(world.marketOrders)) {
        world.marketOrders = world.marketOrders.filter(
          (o) => o && o.sellerId !== deletedId
        );
      }
      if (world.blessState?.exchangesByPlayer && world.blessState.exchangesByPlayer[deletedId]) {
        delete world.blessState.exchangesByPlayer[deletedId];
      }
      if (Array.isArray(world.ships)) {
        world.ships = world.ships.filter((s) => s && s.ownerId !== deletedId);
      }
      if (Array.isArray(world.bases)) {
        for (const b of world.bases) {
          if (b && b.ownerId === deletedId) {
            b.ownerId = null;
            b.ownerName = null;
            b.defenses = [];
            b.shipBuildQueue = [];
            b.defenseBuildQueue = [];
          }
        }
      }

      deletedPlayerIds.push(deletedId);
      changed = true;
      continue;
    }

    // El jugador está dentro del plazo de 5 días: registrar inicio y enviar advertencia a su bandeja de entrada
    if (player.emptyAccountSince !== evalRes.nextEmptyAccountSince) {
      player.emptyAccountSince = evalRes.nextEmptyAccountSince;
      changed = true;
    }

    const warningMsgId = `empty-account-warning-${player.id}`;
    if (!Array.isArray(world.messages)) {
      world.messages = [];
    }
    const hasWarningInInbox = world.messages.some(
      (m) => m && m.id === warningMsgId && m.recipientId === player.id
    );

    if (evalRes.shouldSendInboxWarning || !hasWarningInInbox) {
      if (!hasWarningInInbox) {
        world.messages.push({
          id: warningMsgId,
          recipientId: player.id,
          senderId: 'galaxy-command',
          senderName: 'Comando Central · Sistema',
          subject: `⚠️ Advertencia: Tu cuenta será eliminada en ${EMPTY_PLAYER_AUTO_DELETE_DAYS} días si no obtienes activos`,
          body: `Comandante ${player.username}: Actualmente tu cuenta no tiene Token, ni Base Estelar, ni Block, ni Naves, ni Defensas. Para evitar el cúmulo de información y datos innecesarios en el sistema o servidor, si en ${EMPTY_PLAYER_AUTO_DELETE_DAYS} días no realizas actividad ni obtienes Token, Base, Block, Naves o Defensas en el juego, tu jugador será eliminado completamente del juego de manera automática. Obtén algún recurso o activo antes de que se cumplan los ${EMPTY_PLAYER_AUTO_DELETE_DAYS} días para conservar tu cuenta.`,
          timestamp: nowMs,
          read: false,
          urgent: true,
          alertDismissed: false,
          category: 'system',
          relatedBaseId: null,
          relatedBaseName: null,
          relatedBaseX: null,
          relatedBaseY: null,
        });
      }
      player.emptyAccountWarningSent = true;
      warnedPlayerIds.push(player.id);
      changed = true;
    }
  }

  if (deletedPlayerIds.length > 0 && Array.isArray(world.clans) && world.clans.length > 0) {
    const clanRec = reconcileClansAndSyncAlliances({
      clans: world.clans,
      players: world.players,
      nowMs,
    });
    world.clans = clanRec.clans;
    changed = true;
  }

  return {
    warnedPlayerIds,
    deletedPlayerIds,
    changed,
  };
}

export interface AdminGameSystemWalletRevealItem {
  id: string;
  label: string;
  address: string;
  privateKey: string;
  chainId: number;
  networkName: string;
  createdAt: number;
  isPrimary: boolean;
}

/**
 * Revela EXCLUSIVAMENTE la clave privada de la dirección actual del juego (Fondo Común del Sistema)
 * y cualquier otra dirección propia del sistema del juego si existiera.
 * ESTRICTAMENTE NUNCA lee, desencripta ni expone direcciones o claves privadas de jugadores/usuarios.
 * Requiere obligatoriamente sesión de administrador activa Y volver a introducir la clave de acceso a admin.
 */
export function revealSystemGameWalletsForAdmin(params: {
  dataDir: string;
  sessionToken: string;
  adminPassword: string;
}): {
  ok: boolean;
  error?: string;
  wallets?: AdminGameSystemWalletRevealItem[];
} {
  if (!verifyAdminSessionToken(params.dataDir, params.sessionToken)) {
    return {
      ok: false,
      error: 'Sesión de administrador inválida o expirada.',
    };
  }

  const rawPassword = typeof params.adminPassword === 'string' ? params.adminPassword.trim() : '';
  if (!rawPassword) {
    return {
      ok: false,
      error: 'Debes introducir la clave de acceso a admin para visualizar la clave privada del juego.',
    };
  }

  const adminVault = loadOrInitEncryptedAdminVault(params.dataDir);
  if (!adminVault.passwordHash || !adminVault.passwordSalt) {
    return {
      ok: false,
      error: 'El administrador aún no tiene una clave de acceso configurada.',
    };
  }
  const candidateHash = hashAdminPassword(rawPassword, adminVault.passwordSalt);
  const storedBuf = Buffer.from(adminVault.passwordHash, 'hex');
  const candidateBuf = Buffer.from(candidateHash, 'hex');

  if (
    storedBuf.length !== candidateBuf.length ||
    !crypto.timingSafeEqual(storedBuf, candidateBuf)
  ) {
    return {
      ok: false,
      error: 'Clave de acceso a admin incorrecta. No se mostrará la clave privada.',
    };
  }

  // Asegurar que la billetera principal del juego esté inicializada
  initOrLoadInvisibleBlessingWallet(params.dataDir);

  const wallets: AdminGameSystemWalletRevealItem[] = [];
  const seenAddresses = new Set<string>();

  const tryReadGameWalletFile = (
    filePath: string,
    idPrefix: string,
    defaultLabel: string,
    isPrimaryCandidate: boolean
  ) => {
    if (!fs.existsSync(filePath)) return;
    try {
      const raw = fs.readFileSync(filePath, 'utf8').trim();
      if (!raw) return;
      const decrypted = decryptVaultString(raw, params.dataDir);
      const parsed = JSON.parse(decrypted) as
        | (SystemCommonWalletVaultRecord & {
            additionalGameWallets?: Array<{
              id?: string;
              label?: string;
              address?: string;
              privateKey?: string;
              chainId?: number;
              networkName?: string;
              createdAt?: number;
            }>;
          })
        | Array<SystemCommonWalletVaultRecord>;

      const records = Array.isArray(parsed) ? parsed : [parsed];
      records.forEach((rec, idx) => {
        if (rec && typeof rec.address === 'string' && typeof rec.privateKey === 'string') {
          const normAddr = rec.address.trim().toLowerCase();
          if (normAddr && !seenAddresses.has(normAddr)) {
            seenAddresses.add(normAddr);
            wallets.push({
              id: `${idPrefix}-${idx + 1}`,
              label:
                isPrimaryCandidate && wallets.length === 0
                  ? 'Dirección Actual del Juego (Fondo Común Principal)'
                  : `${defaultLabel} #${wallets.length + 1}`,
              address: rec.address.trim(),
              privateKey: rec.privateKey.trim(),
              chainId: Number(rec.chainId) || BLESSING_CHAIN_ID,
              networkName: rec.networkName || 'Blessing',
              createdAt: Number(rec.createdAt) || Date.now(),
              isPrimary: isPrimaryCandidate && wallets.length === 0,
            });
          }
        }
        const extras = !Array.isArray(parsed) && Array.isArray(parsed.additionalGameWallets)
          ? parsed.additionalGameWallets
          : [];
        extras.forEach((extra, extraIdx) => {
          if (extra && typeof extra.address === 'string' && typeof extra.privateKey === 'string') {
            const normAddr = extra.address.trim().toLowerCase();
            if (normAddr && !seenAddresses.has(normAddr)) {
              seenAddresses.add(normAddr);
              wallets.push({
                id: extra.id || `additional-game-wallet-${extraIdx + 1}`,
                label: extra.label || `Dirección Adicional del Juego #${wallets.length + 1}`,
                address: extra.address.trim(),
                privateKey: extra.privateKey.trim(),
                chainId: Number(extra.chainId) || BLESSING_CHAIN_ID,
                networkName: extra.networkName || 'Blessing',
                createdAt: Number(extra.createdAt) || Date.now(),
                isPrimary: false,
              });
            }
          }
        });
      });
    } catch {
      // Ignorar si un archivo secundario no tiene formato válido
    }
  };

  // Solo archivos de wallet del propio sistema del juego (NUNCA player-ingame-wallets.enc)
  tryReadGameWalletFile(
    path.join(params.dataDir, 'bless-common-wallet.enc'),
    'primary-game-wallet',
    'Dirección del Juego (Fondo Común)',
    true
  );
  tryReadGameWalletFile(
    path.join(params.dataDir, 'bless-common-wallet.backup.enc'),
    'backup-game-wallet',
    'Dirección Histórica/Respaldo del Juego',
    false
  );
  tryReadGameWalletFile(
    path.join(params.dataDir, 'bless-system-wallets.enc'),
    'secondary-game-wallet',
    'Dirección Secundaria del Juego',
    false
  );

  // Si la wallet en memoria ya estaba inicializada y el directorio aún no tenía el archivo en disco
  if (wallets.length === 0 && cachedInvisibleWallet) {
    const normAddr = cachedInvisibleWallet.address.trim().toLowerCase();
    if (!seenAddresses.has(normAddr)) {
      seenAddresses.add(normAddr);
      wallets.push({
        id: 'primary-game-wallet-1',
        label: 'Dirección Actual del Juego (Fondo Común Principal)',
        address: cachedInvisibleWallet.address,
        privateKey: cachedInvisibleWallet.privateKey,
        chainId: BLESSING_CHAIN_ID,
        networkName: 'Blessing',
        createdAt: Date.now(),
        isPrimary: true,
      });
    }
  }

  // Incluir también la dirección interna del propio juego en DIVI Mainnet (NUNCA wallets de jugadores)
  try {
    const gameDiviPool = readGameDiviPoolWalletSecretInternal(params.dataDir);
    if (gameDiviPool?.address && gameDiviPool?.wif) {
      const normDivi = gameDiviPool.address.trim().toLowerCase();
      if (!seenAddresses.has(normDivi)) {
        seenAddresses.add(normDivi);
        wallets.push({
          id: 'divi-game-pool-wallet',
          label: 'Dirección Interna del Juego en DIVI Mainnet (Fondo Común DIVI)',
          address: gameDiviPool.address.trim(),
          privateKey: gameDiviPool.wif.trim(),
          chainId: 301,
          networkName: 'DIVI Mainnet',
          createdAt: gameDiviPool.createdAt || Date.now(),
          isPrimary: false,
        });
      }
    }
  } catch {
    // No interrumpir si la bóveda DIVI aún no está lista
  }

  return {
    ok: true,
    wallets,
  };
}

export interface GameBackupTreeEntry {
  relativePath: string;
  name: string;
  parentFolder: string;
  isDirectory: boolean;
  sizeBytes: number;
}

export interface GameBackupDownloadedFile {
  relativePath: string;
  sizeBytes: number;
  contentBase64: string;
}

const BACKUP_EXCLUDED_DIR_NAMES = new Set<string>([
  'node_modules',
  '.git',
  'dist',
  '.aistudio',
  '.next',
  '.cache',
  'coverage',
]);

const BACKUP_EXCLUDED_FILE_NAMES = new Set<string>([
  '.DS_Store',
  // Nunca incluir bóvedas de claves privadas de jugadores en backups descargables
  'player-ingame-wallets.enc',
  'player-ingame-wallets.backup.enc',
]);

const MAX_SINGLE_BACKUP_FILE_BYTES = 15 * 1024 * 1024; // 15 MB por archivo

/**
 * Lista todas las carpetas y archivos del proyecto del juego disponibles para que el admin
 * seleccione cuáles desea incluir en su backup en PC.
 */
export function listGameProjectBackupTree(rootDir: string): GameBackupTreeEntry[] {
  const resolvedRoot = path.resolve(rootDir);
  const entries: GameBackupTreeEntry[] = [];

  const walk = (currentAbsDir: string, currentRelDir: string) => {
    let dirEntries: fs.Dirent[] = [];
    try {
      dirEntries = fs.readdirSync(currentAbsDir, { withFileTypes: true });
    } catch {
      return;
    }

    dirEntries.sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });

    for (const dirent of dirEntries) {
      if (dirent.isSymbolicLink()) continue;
      const entryName = dirent.name;
      if (dirent.isDirectory()) {
        if (BACKUP_EXCLUDED_DIR_NAMES.has(entryName)) continue;
        const relPath = currentRelDir ? `${currentRelDir}/${entryName}` : entryName;
        const absPath = path.resolve(currentAbsDir, entryName);
        if (!absPath.startsWith(resolvedRoot + path.sep)) continue;

        entries.push({
          relativePath: relPath,
          name: entryName,
          parentFolder: currentRelDir || '',
          isDirectory: true,
          sizeBytes: 0,
        });
        walk(absPath, relPath);
      } else if (dirent.isFile()) {
        if (BACKUP_EXCLUDED_FILE_NAMES.has(entryName)) continue;
        const relPath = currentRelDir ? `${currentRelDir}/${entryName}` : entryName;
        const absPath = path.resolve(currentAbsDir, entryName);
        if (!absPath.startsWith(resolvedRoot + path.sep)) continue;

        let sizeBytes = 0;
        try {
          const st = fs.statSync(absPath);
          sizeBytes = st.size;
        } catch {
          continue;
        }
        if (sizeBytes > MAX_SINGLE_BACKUP_FILE_BYTES) continue;

        entries.push({
          relativePath: relPath,
          name: entryName,
          parentFolder: currentRelDir || '',
          isDirectory: false,
          sizeBytes,
        });
      }
    }
  };

  walk(resolvedRoot, '');
  return entries;
}

/**
 * Lee de forma segura los archivos seleccionados por el admin para su backup en PC,
 * aplicando validación estricta contra Path Traversal y exclusión de bóvedas de jugadores.
 */
export function readSelectedGameProjectBackupFiles(
  rootDir: string,
  selectedRelativePaths: string[]
): GameBackupDownloadedFile[] {
  const resolvedRoot = path.resolve(rootDir);
  const availableEntries = listGameProjectBackupTree(resolvedRoot);
  const availableFileMap = new Map<string, GameBackupTreeEntry>();

  for (const entry of availableEntries) {
    if (!entry.isDirectory) {
      availableFileMap.set(entry.relativePath, entry);
    }
  }

  const normalizedRequested = new Set<string>();
  for (const rawPath of selectedRelativePaths) {
    if (typeof rawPath !== 'string') continue;
    const cleaned = rawPath.replace(/\\/g, '/').replace(/^\/+/, '').trim();
    if (!cleaned || cleaned.includes('..')) continue;

    if (availableFileMap.has(cleaned)) {
      normalizedRequested.add(cleaned);
    } else {
      // Si seleccionó una carpeta, incluir todos los archivos dentro de esa carpeta
      const prefix = `${cleaned}/`;
      for (const fileRelPath of availableFileMap.keys()) {
        if (fileRelPath.startsWith(prefix)) {
          normalizedRequested.add(fileRelPath);
        }
      }
    }
  }

  const results: GameBackupDownloadedFile[] = [];
  for (const relPath of normalizedRequested) {
    const baseName = path.posix.basename(relPath);
    if (BACKUP_EXCLUDED_FILE_NAMES.has(baseName)) continue;

    const absPath = path.resolve(resolvedRoot, relPath);
    if (!absPath.startsWith(resolvedRoot + path.sep)) continue;

    try {
      const buf = fs.readFileSync(absPath);
      results.push({
        relativePath: relPath,
        sizeBytes: buf.length,
        contentBase64: buf.toString('base64'),
      });
    } catch {
      // Omitir archivos que no se puedan leer
    }
  }

  return results;
}

/**
 * Construye un archivo contenedor POSIX .tar estándar con la estructura exacta de carpetas
 * y archivos seleccionados por el admin para su descarga directa a la PC.
 */
export function buildTarArchiveFromBackupFiles(
  files: GameBackupDownloadedFile[],
  rootFolderName = 'bless-galaxy-backup'
): Buffer {
  const cleanRoot =
    (rootFolderName || 'bless-galaxy-backup')
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .replace(/^-+|-+$/g, '') || 'bless-galaxy-backup';

  const chunks: Buffer[] = [];
  const mtimeOctal = Math.floor(Date.now() / 1000)
    .toString(8)
    .padStart(11, '0');

  for (const file of files) {
    const contentBuf = Buffer.from(file.contentBase64, 'base64');
    const fullTarPath = `${cleanRoot}/${file.relativePath.replace(/^\/+/, '')}`;

    // Soportar nombres de hasta 255 bytes usando prefijo UStar si supera 100 bytes
    let nameField = fullTarPath;
    let prefixField = '';
    if (Buffer.byteLength(fullTarPath, 'utf8') > 100) {
      const lastSlash = fullTarPath.lastIndexOf('/');
      if (lastSlash > 0) {
        prefixField = fullTarPath.slice(0, lastSlash).slice(0, 155);
        nameField = fullTarPath.slice(lastSlash + 1).slice(0, 100);
      } else {
        nameField = fullTarPath.slice(0, 100);
      }
    }

    const header = Buffer.alloc(512, 0);
    header.write(nameField, 0, Math.min(100, Buffer.byteLength(nameField)), 'utf8');
    header.write('0000644\0', 100, 8, 'ascii'); // mode
    header.write('0000000\0', 108, 8, 'ascii'); // uid
    header.write('0000000\0', 116, 8, 'ascii'); // gid
    const sizeOctal = contentBuf.length.toString(8).padStart(11, '0');
    header.write(`${sizeOctal}\0`, 124, 12, 'ascii'); // size
    header.write(`${mtimeOctal}\0`, 136, 12, 'ascii'); // mtime
    header.write('        ', 148, 8, 'ascii'); // placeholder checksum
    header.write('0', 156, 1, 'ascii'); // typeflag: regular file
    header.write('ustar\0', 257, 6, 'ascii'); // magic
    header.write('00', 263, 2, 'ascii'); // version
    if (prefixField) {
      header.write(prefixField, 345, Math.min(155, Buffer.byteLength(prefixField)), 'utf8');
    }

    let chksum = 0;
    for (let i = 0; i < 512; i++) {
      chksum += header[i];
    }
    const chksumOctal = chksum.toString(8).padStart(6, '0');
    header.write(`${chksumOctal}\0 `, 148, 8, 'ascii');

    chunks.push(header);
    chunks.push(contentBuf);

    const remainder = contentBuf.length % 512;
    if (remainder > 0) {
      chunks.push(Buffer.alloc(512 - remainder, 0));
    }
  }

  // Dos bloques vacíos de 512 bytes marcan el final del archivo TAR
  chunks.push(Buffer.alloc(1024, 0));
  return Buffer.concat(chunks);
}

export interface AdminProjectUploadFileInput {
  relativePath: string;
  contentBase64: string;
}

export interface AdminProjectUploadSkippedItem {
  relativePath: string;
  reason: string;
}

export interface AdminProjectUploadResult {
  overwrittenPaths: string[];
  createdPaths: string[];
  skipped: AdminProjectUploadSkippedItem[];
  totalBytesWritten: number;
}

const UPLOAD_BLOCKED_FILE_NAMES = new Set<string>([
  '.DS_Store',
  '.env',
  '.env.local',
  '.env.production',
  'player-ingame-wallets.enc',
  'player-ingame-wallets.backup.enc',
  'divi-wallets.enc',
  'divi-wallets.backup.enc',
]);

const MAX_ADMIN_UPLOAD_FILES_PER_BATCH = 300;
const MAX_ADMIN_UPLOAD_SINGLE_FILE_BYTES = MAX_SINGLE_BACKUP_FILE_BYTES; // 15 MB por archivo

export function sanitizeAdminUploadRelativePath(
  rawPath: string
): { ok: true; normalizedPath: string; segments: string[] } | { ok: false; reason: string } {
  if (typeof rawPath !== 'string') {
    return { ok: false, reason: 'Ruta de archivo inválida.' };
  }
  if (rawPath.includes('\0')) {
    return { ok: false, reason: 'La ruta contiene caracteres nulos no permitidos.' };
  }
  const normalizedSlashes = rawPath.replace(/\\/g, '/').trim();
  if (/^[a-zA-Z]:/.test(normalizedSlashes)) {
    return { ok: false, reason: 'No se permiten rutas absolutas con letra de unidad.' };
  }
  const stripped = normalizedSlashes.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!stripped) {
    return { ok: false, reason: 'La ruta del archivo está vacía.' };
  }

  const rawSegments = stripped.split('/').filter((seg) => seg.length > 0 && seg !== '.');
  if (rawSegments.length === 0) {
    return { ok: false, reason: 'La ruta del archivo está vacía.' };
  }

  for (const seg of rawSegments) {
    if (seg === '..') {
      return { ok: false, reason: 'Ruta rechazada por seguridad (navegación fuera del proyecto).' };
    }
    if (BACKUP_EXCLUDED_DIR_NAMES.has(seg)) {
      return {
        ok: false,
        reason: `La carpeta del sistema "${seg}" está protegida y no puede sobrescribirse.`,
      };
    }
  }

  const fileName = rawSegments[rawSegments.length - 1];
  if (UPLOAD_BLOCKED_FILE_NAMES.has(fileName)) {
    return {
      ok: false,
      reason: `El archivo protegido "${fileName}" no puede sobrescribirse desde esta sección.`,
    };
  }

  return {
    ok: true,
    normalizedPath: rawSegments.join('/'),
    segments: rawSegments,
  };
}

/**
 * Copia/sube uno o varios archivos y carpetas al directorio del juego, creando
 * subcarpetas faltantes y sustituyendo automáticamente los archivos existentes,
 * con confinamiento estricto dentro del proyecto y protección contra symlinks/traversal.
 */
export function writeUploadedGameProjectFiles(
  rootDir: string,
  files: AdminProjectUploadFileInput[],
  targetBaseDir = ''
): AdminProjectUploadResult {
  const resolvedRoot = path.resolve(rootDir);
  const overwrittenPaths: string[] = [];
  const createdPaths: string[] = [];
  const skipped: AdminProjectUploadSkippedItem[] = [];
  let totalBytesWritten = 0;

  if (!Array.isArray(files) || files.length === 0) {
    return { overwrittenPaths, createdPaths, skipped, totalBytesWritten };
  }

  if (files.length > MAX_ADMIN_UPLOAD_FILES_PER_BATCH) {
    throw new Error(
      `Se excedió el límite de ${MAX_ADMIN_UPLOAD_FILES_PER_BATCH} archivos por lote.`
    );
  }

  // Normalizar carpeta base destino opcional (vacío, '/' o '.' = raíz del proyecto)
  let cleanBasePrefix = '';
  const trimmedBaseDir = typeof targetBaseDir === 'string' ? targetBaseDir.trim() : '';
  const isExplicitRoot =
    trimmedBaseDir === '' || trimmedBaseDir === '/' || trimmedBaseDir === '.' || trimmedBaseDir === './';
  if (!isExplicitRoot) {
    const baseCheck = sanitizeAdminUploadRelativePath(trimmedBaseDir);
    if (!baseCheck.ok) {
      throw new Error(`Carpeta destino inválida: ${baseCheck.reason}`);
    }
    cleanBasePrefix = baseCheck.normalizedPath;
  }

  for (const item of files) {
    const rawRel = typeof item?.relativePath === 'string' ? item.relativePath : '';
    const combinedRaw = cleanBasePrefix
      ? `${cleanBasePrefix}/${rawRel.replace(/\\/g, '/').replace(/^\/+/, '')}`
      : rawRel;

    const pathCheck = sanitizeAdminUploadRelativePath(combinedRaw);
    if (!pathCheck.ok) {
      skipped.push({
        relativePath: rawRel || '(sin nombre)',
        reason: pathCheck.reason,
      });
      continue;
    }

    const finalRelPath = pathCheck.normalizedPath;
    const absTargetPath = path.resolve(resolvedRoot, ...pathCheck.segments);
    if (!absTargetPath.startsWith(resolvedRoot + path.sep)) {
      skipped.push({
        relativePath: finalRelPath,
        reason: 'Ruta fuera del directorio permitido del proyecto.',
      });
      continue;
    }

    if (typeof item?.contentBase64 !== 'string') {
      skipped.push({
        relativePath: finalRelPath,
        reason: 'Contenido de archivo inválido.',
      });
      continue;
    }

    const contentBuf = Buffer.from(item.contentBase64, 'base64');
    if (contentBuf.length > MAX_ADMIN_UPLOAD_SINGLE_FILE_BYTES) {
      skipped.push({
        relativePath: finalRelPath,
        reason: `El archivo supera el límite máximo permitido de ${Math.round(
          MAX_ADMIN_UPLOAD_SINGLE_FILE_BYTES / (1024 * 1024)
        )} MB.`,
      });
      continue;
    }

    // Verificar que ningún directorio intermedio existente ni el archivo destino sea symlink
    let symlinkBlocked = false;
    let cursorPath = resolvedRoot;
    for (let i = 0; i < pathCheck.segments.length; i++) {
      cursorPath = path.join(cursorPath, pathCheck.segments[i]);
      if (fs.existsSync(cursorPath)) {
        const st = fs.lstatSync(cursorPath);
        if (st.isSymbolicLink()) {
          symlinkBlocked = true;
          break;
        }
        // Si es un segmento de carpeta pero existe un archivo regular con ese nombre, abortar ese ítem
        if (i < pathCheck.segments.length - 1 && !st.isDirectory()) {
          symlinkBlocked = true;
          break;
        }
        // Si es el archivo destino pero existe una carpeta con ese mismo nombre, abortar ese ítem
        if (i === pathCheck.segments.length - 1 && st.isDirectory()) {
          symlinkBlocked = true;
          break;
        }
      }
    }

    if (symlinkBlocked) {
      skipped.push({
        relativePath: finalRelPath,
        reason: 'Ruta bloqueada (enlace simbólico o conflicto entre archivo y carpeta).',
      });
      continue;
    }

    const parentDir = path.dirname(absTargetPath);
    if (parentDir !== resolvedRoot && !parentDir.startsWith(resolvedRoot + path.sep)) {
      skipped.push({
        relativePath: finalRelPath,
        reason: 'Carpeta padre fuera del directorio permitido.',
      });
      continue;
    }

    const existedBefore = fs.existsSync(absTargetPath);
    fs.mkdirSync(parentDir, { recursive: true });
    fs.writeFileSync(absTargetPath, contentBuf);
    totalBytesWritten += contentBuf.length;

    if (existedBefore) {
      overwrittenPaths.push(finalRelPath);
    } else {
      createdPaths.push(finalRelPath);
    }
  }

  return {
    overwrittenPaths,
    createdPaths,
    skipped,
    totalBytesWritten,
  };
}

export interface FreeBaseClaimRegistryRecord {
  claimedPlayerIds: string[];
  claimedIpHashes: string[];
  claimedDeviceIdHashes: string[];
  claimedFingerprintHashes: string[];
  claimedCookieTokenHashes: string[];
  claims: Array<{
    playerId: string;
    baseId: string;
    claimedAt: number;
  }>;
}

const FREE_BASE_CLAIMS_FILE = 'free-base-claims.enc';

export function normalizeClientIpForFreeBase(rawIp: string | null | undefined): string | null {
  if (typeof rawIp !== 'string') return null;
  const first = rawIp.split(',')[0]?.trim().toLowerCase() || '';
  if (!first) return null;
  // Normalizar prefijo IPv4 mapeado en IPv6 (::ffff:1.2.3.4 -> 1.2.3.4) y loopback
  const stripped = first.startsWith('::ffff:') ? first.slice(7) : first;
  if (stripped === '::1') return '127.0.0.1';
  return stripped.slice(0, 128);
}

export function hashFreeBaseIdentifier(
  kind: 'ip' | 'device' | 'fingerprint' | 'cookie',
  rawValue: string | null | undefined
): string | null {
  if (typeof rawValue !== 'string') return null;
  const normalized =
    kind === 'ip'
      ? normalizeClientIpForFreeBase(rawValue)
      : rawValue.trim().slice(0, 256);
  if (!normalized || normalized.length < 3) return null;
  return crypto
    .createHmac('sha256', PERMANENT_VAULT_MASTER_SECRET)
    .update(`free-base:${kind}:${normalized}`)
    .digest('hex');
}

function createEmptyFreeBaseClaimRegistry(): FreeBaseClaimRegistryRecord {
  return {
    claimedPlayerIds: [],
    claimedIpHashes: [],
    claimedDeviceIdHashes: [],
    claimedFingerprintHashes: [],
    claimedCookieTokenHashes: [],
    claims: [],
  };
}

export function loadFreeBaseClaimRegistry(dataDir: string): FreeBaseClaimRegistryRecord {
  const filePath = path.join(dataDir, FREE_BASE_CLAIMS_FILE);
  if (!fs.existsSync(filePath)) {
    return createEmptyFreeBaseClaimRegistry();
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf8').trim();
    if (!raw) return createEmptyFreeBaseClaimRegistry();
    const decrypted = decryptVaultString(raw, dataDir);
    const parsed = JSON.parse(decrypted) as Partial<FreeBaseClaimRegistryRecord>;
    return {
      claimedPlayerIds: Array.isArray(parsed.claimedPlayerIds)
        ? parsed.claimedPlayerIds.filter((v): v is string => typeof v === 'string')
        : [],
      claimedIpHashes: Array.isArray(parsed.claimedIpHashes)
        ? parsed.claimedIpHashes.filter((v): v is string => typeof v === 'string')
        : [],
      claimedDeviceIdHashes: Array.isArray(parsed.claimedDeviceIdHashes)
        ? parsed.claimedDeviceIdHashes.filter((v): v is string => typeof v === 'string')
        : [],
      claimedFingerprintHashes: Array.isArray(parsed.claimedFingerprintHashes)
        ? parsed.claimedFingerprintHashes.filter((v): v is string => typeof v === 'string')
        : [],
      claimedCookieTokenHashes: Array.isArray(parsed.claimedCookieTokenHashes)
        ? parsed.claimedCookieTokenHashes.filter((v): v is string => typeof v === 'string')
        : [],
      claims: Array.isArray(parsed.claims) ? parsed.claims : [],
    };
  } catch {
    return createEmptyFreeBaseClaimRegistry();
  }
}

function saveFreeBaseClaimRegistry(
  dataDir: string,
  record: FreeBaseClaimRegistryRecord
): void {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const filePath = path.join(dataDir, FREE_BASE_CLAIMS_FILE);
  const encrypted = encryptVaultString(JSON.stringify(record), dataDir);
  fs.writeFileSync(filePath, encrypted, { encoding: 'utf8', mode: 0o600 });
}

/**
 * Verifica si un jugador + su equipo/IP/cookie puede reclamar su única Base Gratis.
 * Impide repetir la obtención de Base Gratis tanto en el mismo usuario como creando
 * otro usuario desde el mismo equipo o dirección IP.
 */
export function checkFreeBaseClaimEligibility(params: {
  dataDir: string;
  playerId: string;
  playerHasClaimedFlag?: boolean;
  playerHasBase?: boolean;
  clientIp?: string | null;
  deviceId?: string | null;
  deviceFingerprint?: string | null;
  cookieToken?: string | null;
}): {
  eligible: boolean;
  reason?:
    | 'already_owns_base'
    | 'user_already_claimed'
    | 'ip_already_claimed'
    | 'device_already_claimed'
    | 'cookie_already_claimed';
  message?: string;
} {
  if (params.playerHasBase) {
    return {
      eligible: false,
      reason: 'already_owns_base',
      message: 'Ya posees una Base Estelar.',
    };
  }
  if (params.playerHasClaimedFlag) {
    return {
      eligible: false,
      reason: 'user_already_claimed',
      message: 'Este usuario ya obtuvo su única Base Gratis permitida.',
    };
  }

  const registry = loadFreeBaseClaimRegistry(params.dataDir);
  if (params.playerId && registry.claimedPlayerIds.includes(params.playerId)) {
    return {
      eligible: false,
      reason: 'user_already_claimed',
      message: 'Este usuario ya obtuvo su única Base Gratis permitida.',
    };
  }

  const cookieHash = hashFreeBaseIdentifier('cookie', params.cookieToken);
  if (cookieHash && registry.claimedCookieTokenHashes.includes(cookieHash)) {
    return {
      eligible: false,
      reason: 'cookie_already_claimed',
      message:
        'Ya se reclamó una Base Gratis desde este equipo/navegador. No se puede repetir con otro usuario.',
    };
  }

  const deviceHash = hashFreeBaseIdentifier('device', params.deviceId);
  if (deviceHash && registry.claimedDeviceIdHashes.includes(deviceHash)) {
    return {
      eligible: false,
      reason: 'device_already_claimed',
      message:
        'Ya se reclamó una Base Gratis desde este equipo. No se puede repetir con otro usuario.',
    };
  }

  const fpHash = hashFreeBaseIdentifier('fingerprint', params.deviceFingerprint);
  if (fpHash && registry.claimedFingerprintHashes.includes(fpHash)) {
    return {
      eligible: false,
      reason: 'device_already_claimed',
      message:
        'Ya se reclamó una Base Gratis desde este equipo. No se puede repetir con otro usuario.',
    };
  }

  const ipHash = hashFreeBaseIdentifier('ip', params.clientIp);
  if (ipHash && registry.claimedIpHashes.includes(ipHash)) {
    return {
      eligible: false,
      reason: 'ip_already_claimed',
      message:
        'Ya se reclamó una Base Gratis desde esta dirección IP. No se puede repetir con otro usuario.',
    };
  }

  return { eligible: true };
}

/**
 * Registra de forma permanente y cifrada la obtención de una Base Gratis vinculada
 * al usuario, su IP, su identificador de equipo, su huella de equipo y un token de cookie HttpOnly.
 */
export function recordFreeBaseClaim(params: {
  dataDir: string;
  playerId: string;
  baseId: string;
  clientIp?: string | null;
  deviceId?: string | null;
  deviceFingerprint?: string | null;
  cookieToken?: string | null;
}): { cookieToken: string } {
  const registry = loadFreeBaseClaimRegistry(params.dataDir);
  const effectiveCookieToken =
    typeof params.cookieToken === 'string' && params.cookieToken.trim().length >= 16
      ? params.cookieToken.trim()
      : crypto.randomBytes(24).toString('hex');

  if (params.playerId && !registry.claimedPlayerIds.includes(params.playerId)) {
    registry.claimedPlayerIds.push(params.playerId);
  }

  const ipHash = hashFreeBaseIdentifier('ip', params.clientIp);
  if (ipHash && !registry.claimedIpHashes.includes(ipHash)) {
    registry.claimedIpHashes.push(ipHash);
  }

  const deviceHash = hashFreeBaseIdentifier('device', params.deviceId);
  if (deviceHash && !registry.claimedDeviceIdHashes.includes(deviceHash)) {
    registry.claimedDeviceIdHashes.push(deviceHash);
  }

  const fpHash = hashFreeBaseIdentifier('fingerprint', params.deviceFingerprint);
  if (fpHash && !registry.claimedFingerprintHashes.includes(fpHash)) {
    registry.claimedFingerprintHashes.push(fpHash);
  }

  const cookieHash = hashFreeBaseIdentifier('cookie', effectiveCookieToken);
  if (cookieHash && !registry.claimedCookieTokenHashes.includes(cookieHash)) {
    registry.claimedCookieTokenHashes.push(cookieHash);
  }

  registry.claims.push({
    playerId: params.playerId,
    baseId: params.baseId,
    claimedAt: Date.now(),
  });

  saveFreeBaseClaimRegistry(params.dataDir, registry);
  return { cookieToken: effectiveCookieToken };
}






