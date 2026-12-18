import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyRound,
  Lock,
  Network,
  Coins,
  UserCheck,
  ShieldCheck,
  Plus,
  Trash2,
  Save,
  LogOut,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Bot,
  CheckSquare,
  Pencil,
  Wallet,
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Type,
  Activity,
  MessageSquare,
  Send,
  Calendar,
  Clock,
  RotateCcw,
  Sliders,
  Upload,
  FolderUp,
  FileUp,
  Users,
  Globe,
  Repeat,
} from 'lucide-react';
import {
  ADMIN_BROADCAST_DEFAULT_TITLE,
  ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE,
  AdminBroadcastMessageItem,
  DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS,
  getLocalizedAdminBroadcastContent,
  normalizeAdminBroadcastMessages,
  processDueAdminBroadcastMessages,
  ADMIN_DASHBOARD_DEFAULT_FONT_SIZE,
  ADMIN_DASHBOARD_MAX_FONT_SIZE,
  ADMIN_DASHBOARD_MIN_FONT_SIZE,
  ADMIN_SUPER_WEAPON_KEYS,
  AdminBlockchainDashboardConfig,
  AdminBlockchainNetworkItem,
  AdminConfigurableSuperWeaponKey,
  AdminExchangeTokenItem,
  AdminGameplayPricingConfig,
  AdminRenderFpsOption,
  ALLOWED_RENDER_FPS_OPTIONS,
  BLOCK_TO_WBLESS_SELL_RATE,
  clampAdminDashboardFontSize,
  createDefaultAdminGameplayPricingConfig,
  DEFAULT_EXTERNAL_WALLET_ENABLED,
  DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
  DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
  DEFAULT_RENDER_FPS,
  DEFAULT_TEST_MODE_BOT_DIFFICULTY,
  DEFAULT_TEST_MODE_ENABLED,
  DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED,
  DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
  DEFAULT_RENDER_2D_MODE_ENABLED,
  DEFAULT_CLAN_PERMIT_COST_BLOCKS,
  DEFAULT_CLAN_PERMIT_COST_CRYSTALS,
  DEFAULT_CLAN_JOIN_COST_BLOCKS,
  normalizeAdminBlockchainConfig,
  normalizeAdminGameplayPricingConfig,
  normalizeAdminRenderFps,
  normalizeAdminZoneActivationOverrides,
  normalizeTestModeBotDifficulty,
  SERVER_SIMULATION_TICK_RATE_HZ,
  SUPER_WEAPON_CATALOG,
  TestModeBotDifficulty,
  WBLESS_TO_BLOCK_BUY_RATE,
  GalaxyZoneSummary,
  TOTAL_GALAXY_ZONES,
  DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
  DEFAULT_WEBSOCKET2_COMBAT_ENABLED,
  DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED,
  DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED,
  DEFAULT_ARREGLO_DISPAROS_ENABLED,
  DEFAULT_ACCESS_COUNTDOWN_ENABLED,
  DEFAULT_ACCESS_COUNTDOWN_DURATION_SEC,
  DEFAULT_ACCESS_COUNTDOWN_MESSAGE,
  DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
  DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT,
  MIN_SPACE_BG_WEIGHT_REDUCTION_PERCENT,
  MAX_SPACE_BG_WEIGHT_REDUCTION_PERCENT,
  AdminAccessCountdownConfig,
  createDefaultAdminAccessCountdownConfig,
  normalizeAdminAccessCountdownConfig,
  getAccessCountdownStatus,
  normalizeSpaceBgWeightReductionPercent,
  computeOptimizedSpaceBackgroundMetrics,
  DEFAULT_MAX_WARSHIPS_AT_LEVEL_20,
  DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS,
  getCombatCommunicationAuditReport,
  getWebsocket3MultithreadArchitectureSpec,
  AdminPerformanceDiagnosticMetrics,
  createDefaultPerformanceDiagnosticMetrics,
  normalizePerformanceDiagnosticMetrics,
  setGlobalAdminShipCapacityLimits,
  AdminSpecialShipsScheduleConfig,
  createDefaultAdminSpecialShipsScheduleConfig,
  normalizeAdminSpecialShipsScheduleConfig,
  setGlobalAdminSpecialShipsSchedule,
  AdminBurstShipKey,
  ADMIN_BURST_SHIP_KEYS,
  AdminRafagasDisparosConfig,
  createDefaultAdminRafagasDisparosConfig,
  normalizeAdminRafagasDisparosConfig,
  setGlobalAdminRafagasDisparosConfig,
  AdminHttpsNginxConfig,
  HttpsRuntimeDiagnostics,
  createDefaultAdminHttpsNginxConfig,
  normalizeAdminHttpsNginxConfig,
  setGlobalAdminHttpsNginxConfig,
  generateOptimizedNginxHttpsConfig,
  AdminWarModeConfig,
  createDefaultAdminWarModeConfig,
  normalizeAdminWarModeConfig,
  setGlobalAdminWarModeConfig,
  WAR_MODE_ATTACKER_SPAWN_DISTANCE,
  WAR_MODE_ALLY_SPAWN_DISTANCE,
  WAR_MODE_ARENA_NAVIGATION_MARGIN,
  WAR_MODE_MAX_PLAYERS_PER_SIDE,
  WAR_MODE_OUTSIDE_BATTLE_MAX_ZOOM,
  SHIP_CATALOG,
  DEFENSE_CATALOG,
  type DefenseTypeId,
  type WarshipTypeId,
  type AdminUnitStatsConfig,
  ADMIN_WARSHIP_TYPE_KEYS,
  ADMIN_DEFENSE_TYPE_KEYS,
  createDefaultAdminUnitStatsConfig,
  normalizeAdminUnitStatsConfig,
  setGlobalAdminUnitStatsConfig,
} from '../game/rules';
import { type GameLanguage } from '../game/i18n';
import { DynamicAssetIcon } from './DynamicAssetIcon';

const ADMIN_SESSION_STORAGE_KEY = 'bless_galaxy_single_admin_token_v1';
const ADMIN_FONT_SIZE_STORAGE_KEY = 'bless_galaxy_admin_font_size_v1';

interface AdminGameWalletTokenBalance {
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

interface AdminGameWalletNetworkBalance {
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
  tokens: AdminGameWalletTokenBalance[];
}

export interface AdminDashboardPageProps {
  onEnterZoneObserver?: (zoneId: number) => void;
  adminLang?: GameLanguage;
  onChangeAdminLang?: (lang: GameLanguage) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onEnterZoneObserver,
  adminLang = 'es',
  onChangeAdminLang,
}) => {
  const [loading, setLoading] = useState(true);
  const [hasPasswordSet, setHasPasswordSet] = useState(false);
  const [adminUsername, setAdminUsername] = useState('admin');
  const [sessionToken, setSessionToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Login / First-time key setup form
  const [passwordInput, setPasswordInput] = useState('');
  const [initialUsernameInput, setInitialUsernameInput] = useState('admin');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Dashboard state
  const [config, setConfig] = useState<AdminBlockchainDashboardConfig | null>(null);
  const [newUsernameInput, setNewUsernameInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savingBusy, setSavingBusy] = useState(false);

  // Control de tamaño de letra del dashboard de admin (mínimo 11, máximo 17)
  const [adminFontSize, setAdminFontSize] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(ADMIN_FONT_SIZE_STORAGE_KEY));
      if (Number.isFinite(saved) && saved > 0) {
        return clampAdminDashboardFontSize(saved);
      }
    } catch {
      // ignore storage errors
    }
    return ADMIN_DASHBOARD_DEFAULT_FONT_SIZE;
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const originalRootFontSize = document.documentElement.style.fontSize;
    return () => {
      document.documentElement.style.fontSize = originalRootFontSize;
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.style.fontSize = `${adminFontSize}px`;
    try {
      localStorage.setItem(ADMIN_FONT_SIZE_STORAGE_KEY, String(adminFontSize));
    } catch {
      // ignore storage errors
    }
  }, [adminFontSize]);

  // Supervisión de la Wallet del Juego (Fondo Común del Sistema)
  const [gameWalletAddress, setGameWalletAddress] = useState<string>('');
  const [gameWalletBalances, setGameWalletBalances] = useState<AdminGameWalletNetworkBalance[]>([]);
  const [gameWalletCheckedAt, setGameWalletCheckedAt] = useState<number | null>(null);
  const [gameWalletLoading, setGameWalletLoading] = useState<boolean>(false);
  const [gameWalletError, setGameWalletError] = useState<string | null>(null);
  const [gameWalletNetworkFilter, setGameWalletNetworkFilter] = useState<string>('all');
  const [copiedGameWalletAddr, setCopiedGameWalletAddr] = useState<boolean>(false);

  // Configuración DIVI Mainnet (Permiso de usuarios inactivo por defecto + Precios DIVI + Dirección interna del juego en DIVI)
  const [diviEnabledForUsers, setDiviEnabledForUsers] = useState<boolean>(false);
  const [diviBlocksPerCoin, setDiviBlocksPerCoin] = useState<string>('1000');
  const [diviCoinPerBlock, setDiviCoinPerBlock] = useState<string>('0.001');
  const [diviMinBuyCoin, setDiviMinBuyCoin] = useState<string>('10');
  const [diviMinSellBlocks, setDiviMinSellBlocks] = useState<string>('10000');
  const [gameDiviAddress, setGameDiviAddress] = useState<string>('');
  const [gameDiviBalance, setGameDiviBalance] = useState<{
    confirmedDivi: number;
    pendingDivi: number;
    totalDivi: number;
    blockHeight: number;
    connected: boolean;
  }>({ confirmedDivi: 0, pendingDivi: 0, totalDivi: 0, blockHeight: 0, connected: false });
  const [diviSaving, setDiviSaving] = useState<boolean>(false);
  const [diviLoading, setDiviLoading] = useState<boolean>(false);
  const [copiedGameDiviAddr, setCopiedGameDiviAddr] = useState<boolean>(false);

  // Supervisión y Observación en Vivo de las 8 Zonas Galácticas (Modo Observador Sin Base)
  const [zoneSummaries, setZoneSummaries] = useState<GalaxyZoneSummary[]>([]);
  const [selectedObserverZoneId, setSelectedObserverZoneId] = useState<number>(1);
  const [zonesLoading, setZonesLoading] = useState<boolean>(false);

  // Network editor state
  const [editingNetwork, setEditingNetwork] = useState<AdminBlockchainNetworkItem | null>(null);
  const [isAddingNewNetwork, setIsAddingNewNetwork] = useState(false);
  const [newNetName, setNewNetName] = useState('');
  const [newNetChainId, setNewNetChainId] = useState('');
  const [newNetRpcUrl, setNewNetRpcUrl] = useState('');
  const [newNetSymbol, setNewNetSymbol] = useState('BLESS');
  const [newNetExplorer, setNewNetExplorer] = useState('');
  const [newNetIconUrl, setNewNetIconUrl] = useState('');

  // Token / Native Currency mode & Minimum Swap amounts editor state
  const [useNativeCurrencyOnly, setUseNativeCurrencyOnly] = useState(false);
  const [tokenContractAddress, setTokenContractAddress] = useState('');
  const [tokenSymbol, setTokenSymbol] = useState('WBLESS');
  const [tokenDecimals, setTokenDecimals] = useState(18);
  const [minBlockToTokenSwap, setMinBlockToTokenSwap] = useState<number>(
    DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP
  );
  const [minTokenToBlockSwap, setMinTokenToBlockSwap] = useState<number>(
    DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP
  );
  const [testModeEnabled, setTestModeEnabled] = useState<boolean>(DEFAULT_TEST_MODE_ENABLED);
  const [testModeBotDifficulty, setTestModeBotDifficulty] = useState<TestModeBotDifficulty>(
    DEFAULT_TEST_MODE_BOT_DIFFICULTY
  );
  const [renderFps, setRenderFps] = useState<AdminRenderFpsOption>(DEFAULT_RENDER_FPS);
  const [wsShipDeltaOnlyEnabled, setWsShipDeltaOnlyEnabled] = useState<boolean>(
    DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED
  );
  const [externalWalletEnabled, setExternalWalletEnabled] = useState<boolean>(
    DEFAULT_EXTERNAL_WALLET_ENABLED
  );
  const [ramServerOnlyModeEnabled, setRamServerOnlyModeEnabled] = useState<boolean>(
    DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED
  );
  const [render2DModeEnabled, setRender2DModeEnabled] = useState<boolean>(
    DEFAULT_RENDER_2D_MODE_ENABLED
  );
  const [performanceMonitorEnabled, setPerformanceMonitorEnabled] = useState<boolean>(
    DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED
  );
  const [websocket2Enabled, setWebsocket2Enabled] = useState<boolean>(
    DEFAULT_WEBSOCKET2_COMBAT_ENABLED
  );
  const [mobileAdaptiveModeEnabled, setMobileAdaptiveModeEnabled] = useState<boolean>(
    DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED
  );
  const [websocket3Enabled, setWebsocket3Enabled] = useState<boolean>(
    DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED
  );
  const [arregloDisparosEnabled, setArregloDisparosEnabled] = useState<boolean>(
    DEFAULT_ARREGLO_DISPAROS_ENABLED
  );
  const [accessCountdown, setAccessCountdown] = useState<AdminAccessCountdownConfig>(() =>
    createDefaultAdminAccessCountdownConfig()
  );
  const [countdownHoursInput, setCountdownHoursInput] = useState<number>(0);
  const [countdownMinutesInput, setCountdownMinutesInput] = useState<number>(
    Math.floor(DEFAULT_ACCESS_COUNTDOWN_DURATION_SEC / 60)
  );
  const [countdownSecondsInput, setCountdownSecondsInput] = useState<number>(
    DEFAULT_ACCESS_COUNTDOWN_DURATION_SEC % 60
  );
  const [countdownMessageInput, setCountdownMessageInput] = useState<string>(
    DEFAULT_ACCESS_COUNTDOWN_MESSAGE
  );
  const [countdownNowMs, setCountdownNowMs] = useState<number>(() => Date.now());
  const [graphicOptimizationEnabled, setGraphicOptimizationEnabled] = useState<boolean>(
    DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED
  );
  const [spaceBgWeightReductionPercent, setSpaceBgWeightReductionPercent] = useState<number>(
    DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT
  );
  // Estado para el Segmento Mensaje (envío de Mensajes Informativos del Administrador en tiempo real o programados por fecha y hora, globales o privados)
  const [adminBroadcastMessages, setAdminBroadcastMessages] = useState<AdminBroadcastMessageItem[]>(
    []
  );
  const [broadcastAudienceMode, setBroadcastAudienceMode] = useState<'all' | 'private'>('all');
  const [playersWithBases, setPlayersWithBases] = useState<
    Array<{
      playerId: string;
      username: string;
      baseId: string;
      baseName: string;
      zoneId: number;
      baseLevel: number;
      isDestroyed: boolean;
    }>
  >([]);
  const [playersWithBasesLoading, setPlayersWithBasesLoading] = useState<boolean>(false);
  const [selectedPrivateTargetPlayerId, setSelectedPrivateTargetPlayerId] = useState<string>('');
  const [privatePlayerSearchInput, setPrivatePlayerSearchInput] = useState<string>('');
  const [broadcastBodyInput, setBroadcastBodyInput] = useState<string>('');
  const [broadcastDeliveryMode, setBroadcastDeliveryMode] = useState<'realtime' | 'scheduled'>(
    'realtime'
  );
  const [broadcastScheduleDateInput, setBroadcastScheduleDateInput] = useState<string>(() => {
    const d = new Date(Date.now() + 10 * 60 * 1000);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  const [broadcastScheduleTimeInput, setBroadcastScheduleTimeInput] = useState<string>(() => {
    const d = new Date(Date.now() + 10 * 60 * 1000);
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${min}`;
  });
  const [broadcastIsRecurring, setBroadcastIsRecurring] = useState<boolean>(false);
  const [broadcastRecurrenceIntervalValue, setBroadcastRecurrenceIntervalValue] =
    useState<number>(60);
  const [broadcastRecurrenceIntervalUnit, setBroadcastRecurrenceIntervalUnit] = useState<
    'minutes' | 'hours' | 'days'
  >('minutes');
  const [broadcastRecurrenceHasEndTime, setBroadcastRecurrenceHasEndTime] =
    useState<boolean>(false);
  const [broadcastRecurrenceEndDateInput, setBroadcastRecurrenceEndDateInput] = useState<string>(
    () => {
      const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    }
  );
  const [broadcastRecurrenceEndTimeInput, setBroadcastRecurrenceEndTimeInput] = useState<string>(
    () => {
      const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const hh = String(d.getHours()).padStart(2, '0');
      const min = String(d.getMinutes()).padStart(2, '0');
      return `${hh}:${min}`;
    }
  );
  const [activeAdminTab, setActiveAdminTab] = useState<'general' | 'monitoreo'>('general');
  const [perfMetrics, setPerfMetrics] = useState<AdminPerformanceDiagnosticMetrics>(() =>
    createDefaultPerformanceDiagnosticMetrics()
  );
  const [zoneActivationOverrides, setZoneActivationOverrides] = useState<
    Record<number, boolean | null>
  >(() => normalizeAdminZoneActivationOverrides());
  const [gameplayPricing, setGameplayPricing] = useState<AdminGameplayPricingConfig>(() =>
    createDefaultAdminGameplayPricingConfig()
  );
  const [specialShipsSchedule, setSpecialShipsSchedule] =
    useState<AdminSpecialShipsScheduleConfig>(() => createDefaultAdminSpecialShipsScheduleConfig());
  const [rafagasDisparos, setRafagasDisparos] = useState<AdminRafagasDisparosConfig>(() =>
    createDefaultAdminRafagasDisparosConfig()
  );
  const [httpsConfig, setHttpsConfig] = useState<AdminHttpsNginxConfig>(() =>
    createDefaultAdminHttpsNginxConfig()
  );
  const [httpsDiagnostics, setHttpsDiagnostics] = useState<HttpsRuntimeDiagnostics | null>(null);
  const [httpsNginxCopied, setHttpsNginxCopied] = useState<boolean>(false);
  const [httpsCleanupBusy, setHttpsCleanupBusy] = useState<boolean>(false);
  const [warModeConfig, setWarModeConfig] = useState<AdminWarModeConfig>(() =>
    createDefaultAdminWarModeConfig()
  );
  const [unitStatsConfig, setUnitStatsConfig] = useState<AdminUnitStatsConfig>(() =>
    createDefaultAdminUnitStatsConfig()
  );

  // Estado para el Gestor Multi-Red / Multi-Token del Exchange y Checklists de usuarios
  const [tokenList, setTokenList] = useState<AdminExchangeTokenItem[]>([]);
  const [networksEnabledDraft, setNetworksEnabledDraft] = useState<Record<string, boolean>>({});
  const [tokensEnabledDraft, setTokensEnabledDraft] = useState<Record<string, boolean>>({});
  const [editingTokenId, setEditingTokenId] = useState<string | null>(null);
  const [tokFormNetworkId, setTokFormNetworkId] = useState<string>('');
  const [tokFormName, setTokFormName] = useState<string>('');
  const [tokFormSymbol, setTokFormSymbol] = useState<string>('');
  const [tokFormIsNative, setTokFormIsNative] = useState<boolean>(false);
  const [tokFormContract, setTokFormContract] = useState<string>('');
  const [tokFormDecimals, setTokFormDecimals] = useState<number>(18);
  const [tokFormIconUrl, setTokFormIconUrl] = useState<string>('');
  const [tokFormBlocksPerToken, setTokFormBlocksPerToken] = useState<string>(
    String(WBLESS_TO_BLOCK_BUY_RATE)
  );
  const [tokFormTokensPerBlock, setTokFormTokensPerBlock] = useState<string>(
    String(BLOCK_TO_WBLESS_SELL_RATE)
  );
  const [tokFormMinBlock, setTokFormMinBlock] = useState<string>(
    String(DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP)
  );
  const [tokFormMinToken, setTokFormMinToken] = useState<string>(
    String(DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP)
  );
  const [tokFormEnabledForUsers, setTokFormEnabledForUsers] = useState<boolean>(true);

  const syncLocalEditorsFromConfig = (cfgRaw: AdminBlockchainDashboardConfig, uname: string) => {
    const cfg = normalizeAdminBlockchainConfig(cfgRaw);
    setConfig(cfg);
    setAdminUsername(uname);
    setNewUsernameInput(uname);
    setUseNativeCurrencyOnly(Boolean(cfg.useNativeCurrencyOnly));
    setTokenContractAddress(cfg.tokenContractAddress || '');
    setTokenSymbol(cfg.tokenSymbol || 'WBLESS');
    setTokenDecimals(cfg.tokenDecimals || 18);
    setMinBlockToTokenSwap(
      typeof cfg.minBlockToTokenSwap === 'number' && cfg.minBlockToTokenSwap > 0
        ? cfg.minBlockToTokenSwap
        : DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP
    );
    setMinTokenToBlockSwap(
      typeof cfg.minTokenToBlockSwap === 'number' && cfg.minTokenToBlockSwap > 0
        ? cfg.minTokenToBlockSwap
        : DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP
    );
    setTestModeEnabled(
      typeof cfg.testModeEnabled === 'boolean' ? cfg.testModeEnabled : DEFAULT_TEST_MODE_ENABLED
    );
    setTestModeBotDifficulty(normalizeTestModeBotDifficulty(cfg.testModeBotDifficulty));
    setRenderFps(normalizeAdminRenderFps(cfg.renderFps));
    setWsShipDeltaOnlyEnabled(
      typeof cfg.wsShipDeltaOnlyEnabled === 'boolean'
        ? cfg.wsShipDeltaOnlyEnabled
        : DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED
    );
    setExternalWalletEnabled(
      typeof cfg.externalWalletEnabled === 'boolean'
        ? cfg.externalWalletEnabled
        : DEFAULT_EXTERNAL_WALLET_ENABLED
    );
    setRamServerOnlyModeEnabled(
      typeof cfg.ramServerOnlyModeEnabled === 'boolean'
        ? cfg.ramServerOnlyModeEnabled
        : DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED
    );
    setRender2DModeEnabled(
      typeof cfg.render2DModeEnabled === 'boolean'
        ? cfg.render2DModeEnabled
        : DEFAULT_RENDER_2D_MODE_ENABLED
    );
    setPerformanceMonitorEnabled(
      typeof cfg.performanceMonitorEnabled === 'boolean'
        ? cfg.performanceMonitorEnabled
        : DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED
    );
    setWebsocket2Enabled(
      typeof cfg.websocket2Enabled === 'boolean'
        ? cfg.websocket2Enabled
        : DEFAULT_WEBSOCKET2_COMBAT_ENABLED
    );
    setMobileAdaptiveModeEnabled(
      typeof cfg.mobileAdaptiveModeEnabled === 'boolean'
        ? cfg.mobileAdaptiveModeEnabled
        : DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED
    );
    setWebsocket3Enabled(
      typeof cfg.websocket3Enabled === 'boolean'
        ? cfg.websocket3Enabled
        : DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED
    );
    setArregloDisparosEnabled(
      typeof cfg.arregloDisparosEnabled === 'boolean'
        ? cfg.arregloDisparosEnabled
        : DEFAULT_ARREGLO_DISPAROS_ENABLED
    );
    const normalizedCountdown = normalizeAdminAccessCountdownConfig(cfg.accessCountdown);
    setAccessCountdown(normalizedCountdown);
    const totalDur = Math.max(1, normalizedCountdown.durationSec || DEFAULT_ACCESS_COUNTDOWN_DURATION_SEC);
    setCountdownHoursInput(Math.floor(totalDur / 3600));
    setCountdownMinutesInput(Math.floor((totalDur % 3600) / 60));
    setCountdownSecondsInput(totalDur % 60);
    setCountdownMessageInput(normalizedCountdown.messageText || DEFAULT_ACCESS_COUNTDOWN_MESSAGE);
    setCountdownNowMs(Date.now());
    setGraphicOptimizationEnabled(
      typeof cfg.graphicOptimizationEnabled === 'boolean'
        ? cfg.graphicOptimizationEnabled
        : DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED
    );
    setSpaceBgWeightReductionPercent(
      normalizeSpaceBgWeightReductionPercent(cfg.spaceBgWeightReductionPercent)
    );
    setAdminBroadcastMessages(normalizeAdminBroadcastMessages(cfg.adminBroadcastMessages));
    setZoneActivationOverrides(
      normalizeAdminZoneActivationOverrides(cfg.zoneActivationOverrides)
    );
    const normalizedGameplay = normalizeAdminGameplayPricingConfig(cfg.gameplayPricing);
    setGameplayPricing(normalizedGameplay);
    setGlobalAdminShipCapacityLimits(normalizedGameplay.shipCapacityLimits);
    const normalizedSpecialShips = normalizeAdminSpecialShipsScheduleConfig(
      cfg.specialShipsSchedule
    );
    setSpecialShipsSchedule(normalizedSpecialShips);
    setGlobalAdminSpecialShipsSchedule(normalizedSpecialShips);
    const normalizedRafagas = normalizeAdminRafagasDisparosConfig(cfg.rafagasDisparos);
    setRafagasDisparos(normalizedRafagas);
    setGlobalAdminRafagasDisparosConfig(normalizedRafagas);
    const normalizedHttps = normalizeAdminHttpsNginxConfig(cfg.httpsConfig);
    setHttpsConfig(normalizedHttps);
    setGlobalAdminHttpsNginxConfig(normalizedHttps);
    const normalizedWarMode = normalizeAdminWarModeConfig(cfg.warModeConfig);
    setWarModeConfig(normalizedWarMode);
    setGlobalAdminWarModeConfig(normalizedWarMode);
    const normalizedUnitStats = normalizeAdminUnitStatsConfig(cfg.unitStatsConfig);
    setUnitStatsConfig(normalizedUnitStats);
    setGlobalAdminUnitStatsConfig(normalizedUnitStats);
    setTokenList(cfg.tokens);

    const netMap: Record<string, boolean> = {};
    for (const net of cfg.networks) {
      netMap[net.id] = net.enabledForUsers !== false;
    }
    setNetworksEnabledDraft(netMap);

    const tokMap: Record<string, boolean> = {};
    for (const tok of cfg.tokens) {
      tokMap[tok.id] = tok.enabledForUsers !== false;
    }
    setTokensEnabledDraft(tokMap);

    const activeNet =
      cfg.networks.find((n) => n.id === cfg.activeNetworkId) || cfg.networks[0] || null;
    if (activeNet) {
      setEditingNetwork({ ...activeNet });
      setTokFormNetworkId((prev) =>
        prev && cfg.networks.some((n) => n.id === prev) ? prev : activeNet.id
      );
    }
  };

  const fetchGameWalletBalances = useCallback(
    async (tokOverride?: string | null, networkFilterOverride?: string) => {
      const activeSession = tokOverride ?? sessionToken;
      if (!activeSession) return;
      setGameWalletLoading(true);
      setGameWalletError(null);
      try {
        const netFilter = typeof networkFilterOverride === 'string' ? networkFilterOverride : 'all';
        const qs =
          netFilter && netFilter !== 'all' ? `?networkId=${encodeURIComponent(netFilter)}` : '';
        const res = await fetch(`/api/admin/game-wallet-balances${qs}`, {
          headers: {
            Authorization: `Bearer ${activeSession}`,
          },
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setGameWalletError(
            data.error || 'No se pudieron consultar los saldos de la wallet del juego.'
          );
          return;
        }
        if (typeof data.walletAddress === 'string' && data.walletAddress) {
          setGameWalletAddress(data.walletAddress);
        }
        if (Array.isArray(data.networks)) {
          setGameWalletBalances(data.networks);
        }
        setGameWalletCheckedAt(typeof data.checkedAt === 'number' ? data.checkedAt : Date.now());
      } catch (err) {
        setGameWalletError(
          (err as Error)?.message || 'Error al consultar saldos on-chain de la wallet del juego.'
        );
      } finally {
        setGameWalletLoading(false);
      }
    },
    [sessionToken]
  );

  const handleCopyGameWalletAddress = async () => {
    if (!gameWalletAddress) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(gameWalletAddress);
      }
      setCopiedGameWalletAddr(true);
      window.setTimeout(() => setCopiedGameWalletAddr(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  // Estado para visualizar la(s) clave(s) privada(s) de la(s) dirección(es) propia(s) del juego
  // (NUNCA de jugadores/usuarios), exigiendo introducir la clave de acceso a admin.
  const [revealWalletPasswordInput, setRevealWalletPasswordInput] = useState<string>('');
  const [revealedGameWallets, setRevealedGameWallets] = useState<
    Array<{
      id: string;
      label: string;
      address: string;
      privateKey: string;
      chainId: number;
      networkName: string;
      createdAt: number;
      isPrimary: boolean;
    }>
  >([]);
  const [revealWalletLoading, setRevealWalletLoading] = useState<boolean>(false);
  const [revealWalletError, setRevealWalletError] = useState<string | null>(null);
  const [copiedPrivateKeyWalletId, setCopiedPrivateKeyWalletId] = useState<string | null>(null);

  const handleRevealGameWallets = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sessionToken) return;
    setRevealWalletError(null);
    const trimmedPass = revealWalletPasswordInput.trim();
    if (!trimmedPass) {
      setRevealWalletError(
        'Debes introducir la clave de acceso a admin para visualizar la clave privada de la dirección del juego.'
      );
      setRevealedGameWallets([]);
      return;
    }
    setRevealWalletLoading(true);
    try {
      const res = await fetch('/api/admin/game-wallets-reveal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          adminPassword: trimmedPass,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setRevealWalletError(
          data.error ||
            'Clave de acceso a admin incorrecta. No se mostrará la clave privada.'
        );
        setRevealedGameWallets([]);
        return;
      }
      setRevealedGameWallets(Array.isArray(data.wallets) ? data.wallets : []);
      setRevealWalletPasswordInput('');
    } catch (err) {
      setRevealWalletError(
        (err as Error)?.message ||
          'No se pudo verificar la clave de acceso a admin.'
      );
      setRevealedGameWallets([]);
    } finally {
      setRevealWalletLoading(false);
    }
  };

  const handleHideRevealedGameWallets = () => {
    setRevealedGameWallets([]);
    setRevealWalletPasswordInput('');
    setRevealWalletError(null);
  };

  const handleCopyGameWalletPrivateKey = async (walletId: string, privateKey: string) => {
    if (!privateKey) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(privateKey);
      }
      setCopiedPrivateKeyWalletId(walletId);
      window.setTimeout(() => setCopiedPrivateKeyWalletId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  // Estado para la sección de Backup del Juego en PC (selección de carpetas y archivos)
  const [backupTreeEntries, setBackupTreeEntries] = useState<
    Array<{
      relativePath: string;
      name: string;
      parentFolder: string;
      isDirectory: boolean;
      sizeBytes: number;
    }>
  >([]);
  const [backupSelectedFilePaths, setBackupSelectedFilePaths] = useState<string[]>([]);
  const [backupTreeLoading, setBackupTreeLoading] = useState<boolean>(false);
  const [backupDownloadBusy, setBackupDownloadBusy] = useState<boolean>(false);
  const [backupStatusMsg, setBackupStatusMsg] = useState<string | null>(null);
  const [backupErrorMsg, setBackupErrorMsg] = useState<string | null>(null);
  const [backupTargetFolderName, setBackupTargetFolderName] = useState<string>(
    'bless-galaxy-backup'
  );

  const fetchBackupTree = useCallback(
    async (tokOverride?: string | null) => {
      const activeSession = tokOverride ?? sessionToken;
      if (!activeSession) return;
      setBackupTreeLoading(true);
      setBackupErrorMsg(null);
      try {
        const res = await fetch('/api/admin/backup/tree', {
          headers: {
            Authorization: `Bearer ${activeSession}`,
          },
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setBackupErrorMsg(
            data.error || 'No se pudo cargar la lista de carpetas y archivos para el backup.'
          );
          return;
        }
        const entries = Array.isArray(data.entries) ? data.entries : [];
        setBackupTreeEntries(entries);
        // Por defecto seleccionar todos los archivos al cargar por primera vez
        const allFiles = entries
          .filter((item: { isDirectory: boolean }) => !item.isDirectory)
          .map((item: { relativePath: string }) => item.relativePath);
        setBackupSelectedFilePaths((prev) => (prev.length > 0 ? prev : allFiles));
      } catch (err) {
        setBackupErrorMsg(
          (err as Error)?.message || 'Error al consultar archivos para backup.'
        );
      } finally {
        setBackupTreeLoading(false);
      }
    },
    [sessionToken]
  );

  const handleBackupSelectAll = () => {
    const allFiles = backupTreeEntries
      .filter((item) => !item.isDirectory)
      .map((item) => item.relativePath);
    setBackupSelectedFilePaths(allFiles);
    setBackupErrorMsg(null);
  };

  const handleBackupDeselectAll = () => {
    setBackupSelectedFilePaths([]);
    setBackupErrorMsg(null);
  };

  const handleBackupToggleFile = (fileRelativePath: string) => {
    setBackupSelectedFilePaths((prev) =>
      prev.includes(fileRelativePath)
        ? prev.filter((p) => p !== fileRelativePath)
        : [...prev, fileRelativePath]
    );
  };

  const handleBackupToggleFolder = (folderRelativePath: string) => {
    const prefix = folderRelativePath === '' ? '' : `${folderRelativePath}/`;
    const folderFiles = backupTreeEntries
      .filter(
        (item) =>
          !item.isDirectory &&
          (folderRelativePath === ''
            ? item.parentFolder === ''
            : item.relativePath.startsWith(prefix))
      )
      .map((item) => item.relativePath);

    if (folderFiles.length === 0) return;

    setBackupSelectedFilePaths((prev) => {
      const prevSet = new Set(prev);
      const allSelected = folderFiles.every((f) => prevSet.has(f));
      if (allSelected) {
        return prev.filter((p) => !folderFiles.includes(p));
      } else {
        for (const f of folderFiles) {
          prevSet.add(f);
        }
        return Array.from(prevSet);
      }
    });
  };

  const handleDownloadBackupPackageToPc = async () => {
    if (!sessionToken) return;
    if (backupSelectedFilePaths.length === 0) {
      setBackupErrorMsg('Selecciona al menos una carpeta o archivo para descargar el backup.');
      return;
    }
    setBackupDownloadBusy(true);
    setBackupErrorMsg(null);
    setBackupStatusMsg(null);
    try {
      const cleanFolderName =
        backupTargetFolderName.trim().replace(/[^a-zA-Z0-9._-]/g, '-') ||
        'bless-galaxy-backup';

      if (backupSelectedFilePaths.length === 1) {
        const res = await fetch('/api/admin/backup/download', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionToken}`,
          },
          body: JSON.stringify({
            selectedPaths: backupSelectedFilePaths,
            format: 'json',
            folderName: cleanFolderName,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok || !Array.isArray(data.files) || data.files.length === 0) {
          setBackupErrorMsg(data.error || 'No se pudo descargar el archivo seleccionado.');
          return;
        }
        const fileObj = data.files[0];
        const binStr = window.atob(fileObj.contentBase64);
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) {
          bytes[i] = binStr.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const baseName = fileObj.relativePath.split('/').pop() || 'backup-file';
        a.href = url;
        a.download = baseName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setBackupStatusMsg(
          `Archivo "${fileObj.relativePath}" descargado correctamente a tu PC.`
        );
        return;
      }

      const res = await fetch('/api/admin/backup/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          selectedPaths: backupSelectedFilePaths,
          format: 'tar',
          folderName: cleanFolderName,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setBackupErrorMsg(
          errData.error || 'No se pudo generar el paquete de backup para descargar.'
        );
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${cleanFolderName}.tar`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupStatusMsg(
        `Backup descargado a tu PC (${backupSelectedFilePaths.length} archivos en "${cleanFolderName}.tar").`
      );
    } catch (err) {
      setBackupErrorMsg(
        (err as Error)?.message || 'Error al descargar el backup seleccionado.'
      );
    } finally {
      setBackupDownloadBusy(false);
    }
  };

  const handleSaveBackupToChosenPcFolder = async () => {
    if (!sessionToken) return;
    if (backupSelectedFilePaths.length === 0) {
      setBackupErrorMsg('Selecciona al menos una carpeta o archivo para hacer el backup.');
      return;
    }
    setBackupErrorMsg(null);
    setBackupStatusMsg(null);

    const winWithPicker = window as Window & {
      showDirectoryPicker?: (options?: { mode?: 'read' | 'readwrite' }) => Promise<any>;
    };

    if (typeof winWithPicker.showDirectoryPicker !== 'function') {
      await handleDownloadBackupPackageToPc();
      return;
    }

    let rootDirHandle: any = null;
    try {
      rootDirHandle = await winWithPicker.showDirectoryPicker({ mode: 'readwrite' });
    } catch (pickerErr: any) {
      if (pickerErr && pickerErr.name === 'AbortError') {
        return;
      }
      // Si el navegador o contenedor iframe restringe showDirectoryPicker, usar descarga directa a la PC
      await handleDownloadBackupPackageToPc();
      return;
    }

    setBackupDownloadBusy(true);
    try {
      const cleanFolderName =
        backupTargetFolderName.trim().replace(/[^a-zA-Z0-9._-]/g, '-') ||
        'bless-galaxy-backup';
      const res = await fetch('/api/admin/backup/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          selectedPaths: backupSelectedFilePaths,
          format: 'json',
          folderName: cleanFolderName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !Array.isArray(data.files)) {
        setBackupErrorMsg(
          data.error || 'No se pudieron obtener los archivos seleccionados para guardar en tu PC.'
        );
        return;
      }

      const targetSubDirHandle = await rootDirHandle.getDirectoryHandle(cleanFolderName, {
        create: true,
      });

      let savedCount = 0;
      for (const fileObj of data.files) {
        const parts = String(fileObj.relativePath || '')
          .split('/')
          .filter(Boolean);
        if (parts.length === 0) continue;

        let currentDir = targetSubDirHandle;
        for (let i = 0; i < parts.length - 1; i++) {
          currentDir = await currentDir.getDirectoryHandle(parts[i], { create: true });
        }

        const fileName = parts[parts.length - 1];
        const fileHandle = await currentDir.getFileHandle(fileName, { create: true });
        const writable = await fileHandle.createWritable();

        const binStr = window.atob(fileObj.contentBase64);
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) {
          bytes[i] = binStr.charCodeAt(i);
        }
        await writable.write(bytes);
        await writable.close();
        savedCount++;
      }

      setBackupStatusMsg(
        `Backup completado en la carpeta seleccionada de tu PC: ${savedCount} archivos guardados dentro de "${cleanFolderName}".`
      );
    } catch (err) {
      setBackupErrorMsg(
        (err as Error)?.message || 'Error al escribir los archivos de backup en la carpeta seleccionada.'
      );
    } finally {
      setBackupDownloadBusy(false);
    }
  };

  // Estado para enviar o copiar uno o varios archivos y carpetas al juego (sustituyendo existentes)
  const [uploadQueue, setUploadQueue] = useState<
    Array<{
      id: string;
      file: File;
      relativePath: string;
      sizeBytes: number;
      fromFolder: boolean;
    }>
  >([]);
  const [uploadTargetBaseDir, setUploadTargetBaseDir] = useState<string>('');
  const [uploadStripTopFolder, setUploadStripTopFolder] = useState<boolean>(false);
  const [uploadBusy, setUploadBusy] = useState<boolean>(false);
  const [uploadProgressText, setUploadProgressText] = useState<string | null>(null);
  const [uploadStatusMsg, setUploadStatusMsg] = useState<string | null>(null);
  const [uploadErrorMsg, setUploadErrorMsg] = useState<string | null>(null);
  const [uploadSummary, setUploadSummary] = useState<{
    overwrittenPaths: string[];
    createdPaths: string[];
    skipped: Array<{ relativePath: string; reason: string }>;
  } | null>(null);
  const [uploadDragActive, setUploadDragActive] = useState<boolean>(false);

  const uploadFilesInputRef = useRef<HTMLInputElement | null>(null);
  const uploadFolderInputRef = useRef<HTMLInputElement | null>(null);

  const normalizeQueuedRelativePath = (rawRel: string): string =>
    rawRel.replace(/\\/g, '/').replace(/^\/+/, '').trim();

  const computeEffectiveUploadRelPath = useCallback(
    (itemRelativePath: string, fromFolder: boolean): string => {
      let cleanRel = normalizeQueuedRelativePath(itemRelativePath);
      if (fromFolder && uploadStripTopFolder && cleanRel.includes('/')) {
        cleanRel = cleanRel.slice(cleanRel.indexOf('/') + 1);
      }
      const cleanBase = normalizeQueuedRelativePath(uploadTargetBaseDir).replace(/\/+$/, '');
      if (!cleanBase) return cleanRel;
      return `${cleanBase}/${cleanRel}`;
    },
    [uploadTargetBaseDir, uploadStripTopFolder]
  );

  const addItemsToUploadQueue = useCallback(
    (incoming: Array<{ file: File; relativePath: string; fromFolder: boolean }>) => {
      if (incoming.length === 0) return;
      setUploadErrorMsg(null);
      setUploadStatusMsg(null);
      setUploadSummary(null);

      setUploadQueue((prev) => {
        const byPath = new Map<
          string,
          { id: string; file: File; relativePath: string; sizeBytes: number; fromFolder: boolean }
        >();
        for (const existing of prev) {
          byPath.set(existing.relativePath, existing);
        }
        for (const item of incoming) {
          const cleanRel = normalizeQueuedRelativePath(item.relativePath || item.file.name);
          if (!cleanRel) continue;
          byPath.set(cleanRel, {
            id: `${cleanRel}::${item.file.size}::${item.file.lastModified}`,
            file: item.file,
            relativePath: cleanRel,
            sizeBytes: item.file.size,
            fromFolder: item.fromFolder,
          });
        }
        return Array.from(byPath.values());
      });
    },
    []
  );

  const handleUploadFilesPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const items: Array<{ file: File; relativePath: string; fromFolder: boolean }> = [];
    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      if (!f) continue;
      items.push({
        file: f,
        relativePath: f.name,
        fromFolder: false,
      });
    }
    addItemsToUploadQueue(items);
    e.target.value = '';
  };

  const handleUploadFolderPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const items: Array<{ file: File; relativePath: string; fromFolder: boolean }> = [];
    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i] as File & { webkitRelativePath?: string };
      if (!f) continue;
      const rel =
        typeof f.webkitRelativePath === 'string' && f.webkitRelativePath.trim()
          ? f.webkitRelativePath.trim()
          : f.name;
      items.push({
        file: f,
        relativePath: rel,
        fromFolder: rel.includes('/'),
      });
    }
    addItemsToUploadQueue(items);
    e.target.value = '';
  };

  const readDroppedWebkitEntry = async (
    entry: any,
    parentPath = ''
  ): Promise<Array<{ file: File; relativePath: string; fromFolder: boolean }>> => {
    if (!entry) return [];
    if (entry.isFile) {
      return new Promise((resolve) => {
        entry.file(
          (f: File) => {
            const rel = parentPath ? `${parentPath}/${f.name}` : f.name;
            resolve([{ file: f, relativePath: rel, fromFolder: parentPath.length > 0 }]);
          },
          () => resolve([])
        );
      });
    }
    if (entry.isDirectory) {
      const dirReader = entry.createReader();
      const dirPath = parentPath ? `${parentPath}/${entry.name}` : entry.name;
      const collected: Array<{ file: File; relativePath: string; fromFolder: boolean }> = [];
      const readAllEntries = async (): Promise<any[]> => {
        const batch: any[] = await new Promise((resolve) => {
          dirReader.readEntries(
            (entries: any[]) => resolve(entries || []),
            () => resolve([])
          );
        });
        if (batch.length === 0) return [];
        const more = await readAllEntries();
        return [...batch, ...more];
      };
      const children = await readAllEntries();
      for (const child of children) {
        const subItems = await readDroppedWebkitEntry(child, dirPath);
        collected.push(...subItems);
      }
      return collected;
    }
    return [];
  };

  const handleUploadDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setUploadDragActive(false);

    const dt = e.dataTransfer;
    if (!dt) return;

    const collected: Array<{ file: File; relativePath: string; fromFolder: boolean }> = [];
    const dtItems = dt.items;
    if (dtItems && dtItems.length > 0) {
      const entries: any[] = [];
      for (let i = 0; i < dtItems.length; i++) {
        const it = dtItems[i] as DataTransferItem & { webkitGetAsEntry?: () => any };
        if (typeof it.webkitGetAsEntry === 'function') {
          const entry = it.webkitGetAsEntry();
          if (entry) entries.push(entry);
        }
      }
      if (entries.length > 0) {
        for (const entry of entries) {
          const extracted = await readDroppedWebkitEntry(entry, '');
          collected.push(...extracted);
        }
        addItemsToUploadQueue(collected);
        return;
      }
    }

    if (dt.files && dt.files.length > 0) {
      for (let i = 0; i < dt.files.length; i++) {
        const f = dt.files[i];
        if (!f) continue;
        collected.push({ file: f, relativePath: f.name, fromFolder: false });
      }
      addItemsToUploadQueue(collected);
    }
  };

  const handleUploadPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const pastedFiles = e.clipboardData?.files;
    if (!pastedFiles || pastedFiles.length === 0) return;
    e.preventDefault();
    const collected: Array<{ file: File; relativePath: string; fromFolder: boolean }> = [];
    for (let i = 0; i < pastedFiles.length; i++) {
      const f = pastedFiles[i];
      if (!f) continue;
      collected.push({ file: f, relativePath: f.name, fromFolder: false });
    }
    addItemsToUploadQueue(collected);
  };

  const handleRemoveQueuedUploadItem = (id: string) => {
    setUploadQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const handleEditQueuedUploadPath = (id: string, nextPath: string) => {
    setUploadQueue((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, relativePath: nextPath, fromFolder: nextPath.includes('/') }
          : item
      )
    );
  };

  const readFileBufferToBase64 = async (file: File): Promise<string> => {
    const ab = await file.arrayBuffer();
    const bytes = new Uint8Array(ab);
    const chunkSize = 0x8000;
    let binary = '';
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const sub = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode(...sub);
    }
    return window.btoa(binary);
  };

  const handleExecuteProjectFileUpload = async () => {
    if (!sessionToken) {
      setUploadErrorMsg('Sesión de administrador no válida.');
      return;
    }
    if (uploadQueue.length === 0) {
      setUploadErrorMsg('Agrega al menos un archivo o carpeta antes de enviar.');
      return;
    }

    setUploadBusy(true);
    setUploadErrorMsg(null);
    setUploadStatusMsg(null);
    setUploadSummary(null);

    try {
      // Dividir en lotes seguros (máx 45 archivos o 6 MB sin codificar por solicitud)
      const MAX_BATCH_RAW_BYTES = 6 * 1024 * 1024;
      const MAX_BATCH_COUNT = 45;
      const batches: Array<typeof uploadQueue> = [];
      let currentBatch: typeof uploadQueue = [];
      let currentBatchBytes = 0;

      for (const item of uploadQueue) {
        if (
          currentBatch.length > 0 &&
          (currentBatch.length >= MAX_BATCH_COUNT ||
            currentBatchBytes + item.sizeBytes > MAX_BATCH_RAW_BYTES)
        ) {
          batches.push(currentBatch);
          currentBatch = [];
          currentBatchBytes = 0;
        }
        currentBatch.push(item);
        currentBatchBytes += item.sizeBytes;
      }
      if (currentBatch.length > 0) {
        batches.push(currentBatch);
      }

      const allOverwritten: string[] = [];
      const allCreated: string[] = [];
      const allSkipped: Array<{ relativePath: string; reason: string }> = [];

      for (let bIdx = 0; bIdx < batches.length; bIdx++) {
        const batch = batches[bIdx];
        setUploadProgressText(
          `Enviando lote ${bIdx + 1} de ${batches.length} (${batch.length} archivo(s))...`
        );

        const encodedFiles: Array<{ relativePath: string; contentBase64: string }> = [];
        for (const item of batch) {
          let effectiveRel = normalizeQueuedRelativePath(item.relativePath);
          if (item.fromFolder && uploadStripTopFolder && effectiveRel.includes('/')) {
            effectiveRel = effectiveRel.slice(effectiveRel.indexOf('/') + 1);
          }
          const contentBase64 = await readFileBufferToBase64(item.file);
          encodedFiles.push({
            relativePath: effectiveRel,
            contentBase64,
          });
        }

        const res = await fetch('/api/admin/files/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionToken}`,
          },
          body: JSON.stringify({
            targetBaseDir: uploadTargetBaseDir.trim(),
            files: encodedFiles,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(
            data.error || `Error al enviar el lote ${bIdx + 1} de archivos al juego.`
          );
        }

        if (Array.isArray(data.overwrittenPaths)) {
          allOverwritten.push(...data.overwrittenPaths);
        }
        if (Array.isArray(data.createdPaths)) {
          allCreated.push(...data.createdPaths);
        }
        if (Array.isArray(data.skipped)) {
          allSkipped.push(...data.skipped);
        }
      }

      setUploadSummary({
        overwrittenPaths: allOverwritten,
        createdPaths: allCreated,
        skipped: allSkipped,
      });
      setUploadStatusMsg(
        `Copiado al juego correctamente: ${allOverwritten.length} archivo(s) sustituido(s), ${allCreated.length} archivo(s) nuevo(s)${
          allSkipped.length > 0 ? `, ${allSkipped.length} omitido(s)` : ''
        }.`
      );
      setUploadQueue([]);
      void fetchBackupTree();
    } catch (err) {
      setUploadErrorMsg(
        (err as Error)?.message || 'Error al enviar los archivos y carpetas al juego.'
      );
    } finally {
      setUploadProgressText(null);
      setUploadBusy(false);
    }
  };

  const fetchAdminZoneSummaries = useCallback(async () => {
    setZonesLoading(true);
    try {
      const res = await fetch('/api/state?playerId=__ADMIN_OBSERVER__&zoneId=1', {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.zoneSummaries)) {
        setZoneSummaries(data.zoneSummaries as GalaxyZoneSummary[]);
      }
    } catch {
      // ignore network errors
    } finally {
      setZonesLoading(false);
    }
  }, []);

  const handleLaunchZoneObserver = (zoneId: number) => {
    const normalized = Math.max(1, Math.min(TOTAL_GALAXY_ZONES, Math.floor(zoneId || 1)));
    setSelectedObserverZoneId(normalized);
    if (onEnterZoneObserver) {
      onEnterZoneObserver(normalized);
    } else if (typeof window !== 'undefined') {
      window.location.href = `/?adminObserveZone=${normalized}`;
    }
  };

  const handleSetZoneActivationOverride = async (
    zoneId: number,
    active: boolean | null
  ) => {
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          setZoneActivationOverride: { zoneId, active },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || `No se pudo actualizar el estado de la Zona ${zoneId}.`);
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      if (Array.isArray(data.zoneSummaries)) {
        setZoneSummaries(data.zoneSummaries);
      } else {
        void fetchAdminZoneSummaries();
      }
      setFeedbackMsg(
        active === true
          ? `Zona ${zoneId} ACTIVADA manualmente por el Administrador.`
          : active === false
          ? `Zona ${zoneId} DESACTIVADA manualmente por el Administrador.`
          : `Zona ${zoneId} configurada en modo AUTOMÁTICO PROGRESIVO (se activa cuando se llena la zona anterior).`
      );
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message || `Error al actualizar el estado de la Zona ${zoneId}.`
      );
    } finally {
      setSavingBusy(false);
    }
  };

  const handleTogglePerformanceMonitor = async (nextEnabled?: boolean) => {
    const targetState =
      typeof nextEnabled === 'boolean' ? nextEnabled : !performanceMonitorEnabled;
    setPerformanceMonitorEnabled(targetState);
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          performanceMonitorEnabled: targetState,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo actualizar el estado de MONITOREO.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        data.config?.performanceMonitorEnabled
          ? 'MONITOREO DE DIAGNÓSTICO ACTIVADO (exclusivo para el Administrador).'
          : 'MONITOREO DE DIAGNÓSTICO DESACTIVADO.'
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al actualizar MONITOREO.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleToggleWebsocket2 = async (nextEnabled?: boolean) => {
    const targetState =
      typeof nextEnabled === 'boolean' ? nextEnabled : !websocket2Enabled;
    setWebsocket2Enabled(targetState);
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          websocket2Enabled: targetState,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo actualizar el estado de Websocket2.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        data.config?.websocket2Enabled
          ? 'Websocket2 ACTIVADO: Combates fluidos y sincronizados en tiempo real mediante lotes WebSocket, sin peticiones HTTP individuales ni bloqueo del bucle de eventos.'
          : 'Websocket2 DESACTIVADO (estado por defecto).'
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al actualizar Websocket2.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleToggleWebsocket3 = async (nextEnabled?: boolean) => {
    const targetState =
      typeof nextEnabled === 'boolean' ? nextEnabled : !websocket3Enabled;
    setWebsocket3Enabled(targetState);
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          websocket3Enabled: targetState,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo actualizar el estado de websocket3.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        data.config?.websocket3Enabled
          ? 'websocket3 ACTIVADO: Arquitectura Multihilo con Web Workers en ejecución (Hilo Principal UI/Cámara + Worker 1 Comunicaciones + Worker 2 Simulación/Movimiento + Worker 3 Renderizado OffscreenCanvas).'
          : 'websocket3 DESHABILITADO (estado por defecto).'
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al actualizar websocket3.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleToggleArregloDisparos = async (nextEnabled?: boolean) => {
    const targetState =
      typeof nextEnabled === 'boolean' ? nextEnabled : !arregloDisparosEnabled;
    setArregloDisparosEnabled(targetState);
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          arregloDisparosEnabled: targetState,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo actualizar el estado de arreglo disparos.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        data.config?.arregloDisparosEnabled
          ? 'arreglo disparos ACTIVADO: Fluidez real en las batallas solucionada para que los disparos y lo que sucede no tengan pausas y se muestren exactamente según lo que está sucediendo.'
          : 'arreglo disparos INACTIVO (estado por defecto).'
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al actualizar arreglo disparos.');
    } finally {
      setSavingBusy(false);
    }
  };

  const computeConfiguredCountdownSeconds = (): number => {
    const h = Math.max(0, Math.floor(Number(countdownHoursInput) || 0));
    const m = Math.max(0, Math.floor(Number(countdownMinutesInput) || 0));
    const s = Math.max(0, Math.floor(Number(countdownSecondsInput) || 0));
    return Math.max(1, h * 3600 + m * 60 + s);
  };

  const handleUpdateAccessCountdown = async (nextEnabled: boolean) => {
    if (!sessionToken) return;
    const durationSec = computeConfiguredCountdownSeconds();
    const messageText =
      countdownMessageInput.trim() || DEFAULT_ACCESS_COUNTDOWN_MESSAGE;
    const now = Date.now();
    const nextPayload: AdminAccessCountdownConfig = {
      enabled: nextEnabled,
      durationSec,
      startedAt: nextEnabled ? now : null,
      endsAt: nextEnabled ? now + durationSec * 1000 : null,
      messageText,
    };
    setAccessCountdown(nextPayload);
    setCountdownNowMs(now);
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          accessCountdown: nextPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error || 'No se pudo actualizar el segmento de conteo regresivo.'
        );
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        data.config?.accessCountdown?.enabled
          ? `Conteo Regresivo ACTIVADO (${durationSec}s): nadie podrá acceder al juego hasta que termine el conteo regresivo, momento en el que se deshabilitará automáticamente.`
          : 'Conteo Regresivo DESACTIVADO: los jugadores pueden acceder al juego con normalidad.'
      );
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message || 'Error al actualizar el conteo regresivo.'
      );
    } finally {
      setSavingBusy(false);
    }
  };

  // Reloj en vivo de 1 segundo para el Conteo Regresivo en el panel de Admin y auto-desactivación al llegar a 0
  useEffect(() => {
    if (!accessCountdown.enabled || !accessCountdown.endsAt) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setCountdownNowMs(now);
      if (accessCountdown.endsAt && now >= accessCountdown.endsAt) {
        setAccessCountdown((prev) => ({
          ...prev,
          enabled: false,
          startedAt: null,
          endsAt: null,
        }));
        setFeedbackMsg(
          'El conteo regresivo finalizó: se ha deshabilitado automáticamente y los jugadores ya pueden acceder al juego.'
        );
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [accessCountdown.enabled, accessCountdown.endsAt]);

  const handleToggleGraphicOptimization = async (
    nextEnabled?: boolean,
    customPercent?: number
  ) => {
    const targetEnabled =
      typeof nextEnabled === 'boolean' ? nextEnabled : !graphicOptimizationEnabled;
    const targetPercent = normalizeSpaceBgWeightReductionPercent(
      typeof customPercent === 'number' ? customPercent : spaceBgWeightReductionPercent
    );
    setGraphicOptimizationEnabled(targetEnabled);
    setSpaceBgWeightReductionPercent(targetPercent);
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          graphicOptimizationEnabled: targetEnabled,
          spaceBgWeightReductionPercent: targetPercent,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error || 'No se pudo actualizar el estado de optimización gráfico.'
        );
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        data.config?.graphicOptimizationEnabled
          ? `Optimización Gráfico ACTIVADO: la imagen de fondo del espacio ahora pesa un ${
              data.config?.spaceBgWeightReductionPercent ?? targetPercent
            }% menos para no cargar tanto el juego y dar máxima prioridad a la jugabilidad.`
          : `Optimización Gráfico INACTIVO (porcentaje configurado: ${
              data.config?.spaceBgWeightReductionPercent ?? targetPercent
            }% menos).`
      );
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message || 'Error al actualizar optimización gráfico.'
      );
    } finally {
      setSavingBusy(false);
    }
  };

  // Reloj en vivo para actualizar el estado de mensajes informativos programados cuando llega su fecha y hora
  useEffect(() => {
    const hasPending = adminBroadcastMessages.some((m) => m.status === 'pending');
    if (!hasPending) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setAdminBroadcastMessages((prev) => {
        const res = processDueAdminBroadcastMessages(prev, now);
        return res.anyNewlySent ? res.messages : prev;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [adminBroadcastMessages]);

  const fetchPlayersWithBases = useCallback(async (tokenOverride?: string | null) => {
    const activeToken = tokenOverride ?? sessionToken;
    if (!activeToken) return;
    setPlayersWithBasesLoading(true);
    try {
      const res = await fetch('/api/admin/players-with-bases', {
        headers: {
          Authorization: `Bearer ${activeToken}`,
        },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.ok && Array.isArray(data.players)) {
        setPlayersWithBases(data.players);
        setSelectedPrivateTargetPlayerId((prev) => {
          if (prev && data.players.some((p: { playerId: string }) => p.playerId === prev)) {
            return prev;
          }
          return data.players.length > 0 ? data.players[0].playerId : '';
        });
      }
    } catch {
      // ignore transient network errors
    } finally {
      setPlayersWithBasesLoading(false);
    }
  }, [sessionToken]);

  const handleSendOrScheduleAdminBroadcast = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    const cleanBody = broadcastBodyInput.trim();
    const isPrivate = broadcastAudienceMode === 'private';
    if (!cleanBody) {
      setErrorMsg(
        isPrivate
          ? 'Escribe el mensaje privado que deseas enviar al jugador seleccionado.'
          : 'Escribe la información que deseas enviar a todos los usuarios.'
      );
      return;
    }

    const selectedTarget = isPrivate
      ? playersWithBases.find((p) => p.playerId === selectedPrivateTargetPlayerId) || null
      : null;
    if (isPrivate && !selectedTarget) {
      setErrorMsg('Selecciona un jugador con base para enviarle el mensaje privado.');
      return;
    }

    let scheduledForMs: number | null = null;
    if (broadcastDeliveryMode === 'scheduled') {
      if (!broadcastScheduleDateInput || !broadcastScheduleTimeInput) {
        setErrorMsg('Selecciona la fecha y la hora en la que se enviará el mensaje informativo.');
        return;
      }
      const parsedDate = new Date(`${broadcastScheduleDateInput}T${broadcastScheduleTimeInput}`);
      const ts = parsedDate.getTime();
      if (!Number.isFinite(ts) || ts <= 0) {
        setErrorMsg('La fecha u hora seleccionada no es válida.');
        return;
      }
      scheduledForMs = ts;
    }

    let recurrenceIntervalMinutes = 60;
    let recurrenceEndsAt: number | null = null;
    if (broadcastIsRecurring) {
      const rawVal = Number(broadcastRecurrenceIntervalValue);
      if (!Number.isFinite(rawVal) || rawVal <= 0) {
        setErrorMsg('Indica un intervalo válido mayor que 0 para el mensaje recurrente.');
        return;
      }
      const multiplier =
        broadcastRecurrenceIntervalUnit === 'days'
          ? 1440
          : broadcastRecurrenceIntervalUnit === 'hours'
          ? 60
          : 1;
      recurrenceIntervalMinutes = Math.max(1, Math.min(43200, Math.round(rawVal * multiplier)));

      if (broadcastRecurrenceHasEndTime) {
        if (!broadcastRecurrenceEndDateInput || !broadcastRecurrenceEndTimeInput) {
          setErrorMsg('Selecciona la fecha y hora de finalización para el mensaje recurrente.');
          return;
        }
        const endDate = new Date(
          `${broadcastRecurrenceEndDateInput}T${broadcastRecurrenceEndTimeInput}`
        );
        const endTs = endDate.getTime();
        const startBaseline =
          scheduledForMs && scheduledForMs > Date.now() ? scheduledForMs : Date.now();
        if (!Number.isFinite(endTs) || endTs <= startBaseline) {
          setErrorMsg(
            'La fecha y hora de finalización debe ser posterior al inicio del envío recurrente.'
          );
          return;
        }
        recurrenceEndsAt = endTs;
      }
    }

    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          addAdminBroadcastMessage: {
            title: isPrivate ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE : ADMIN_BROADCAST_DEFAULT_TITLE,
            body: cleanBody,
            scheduledFor: scheduledForMs,
            isRecurring: broadcastIsRecurring,
            recurrenceIntervalMinutes: broadcastIsRecurring ? recurrenceIntervalMinutes : undefined,
            recurrenceHasEndTime: broadcastIsRecurring ? broadcastRecurrenceHasEndTime : false,
            recurrenceEndsAt:
              broadcastIsRecurring && broadcastRecurrenceHasEndTime ? recurrenceEndsAt : null,
            ...(selectedTarget
              ? {
                  targetPlayerId: selectedTarget.playerId,
                  targetUsername: selectedTarget.username,
                  targetBaseId: selectedTarget.baseId,
                  targetBaseName: selectedTarget.baseName,
                }
              : {}),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error || 'No se pudo enviar o programar el Mensaje Informativo del Administrador.'
        );
        return;
      }
      setBroadcastBodyInput('');
      syncLocalEditorsFromConfig(data.config, adminUsername);
      const dateLocale = adminLang === 'en' ? 'en-US' : 'es-ES';
      const recurrenceDesc = broadcastIsRecurring
        ? broadcastRecurrenceHasEndTime && recurrenceEndsAt
          ? ` (Recurrente cada ${recurrenceIntervalMinutes} min hasta ${new Date(
              recurrenceEndsAt
            ).toLocaleString(dateLocale)})`
          : ` (Recurrente cada ${recurrenceIntervalMinutes} min · Sin tiempo de terminado)`
        : '';
      if (scheduledForMs && scheduledForMs > Date.now()) {
        setFeedbackMsg(
          selectedTarget
            ? `Mensaje Privado programado exclusivamente para ${selectedTarget.username} (${selectedTarget.baseName}) el ${new Date(
                scheduledForMs
              ).toLocaleString(dateLocale)}${recurrenceDesc}.`
            : `Mensaje Informativo del Administrador programado para enviarse automáticamente a todos los usuarios el ${new Date(
                scheduledForMs
              ).toLocaleString(dateLocale)}${recurrenceDesc}.`
        );
      } else {
        setFeedbackMsg(
          selectedTarget
            ? `Mensaje Privado enviado en tiempo real exclusivamente a ${selectedTarget.username} (${selectedTarget.baseName})${recurrenceDesc}.`
            : `Mensaje Informativo del Administrador enviado en tiempo real a todos los usuarios${recurrenceDesc}.`
        );
      }
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message || 'Error al enviar el Mensaje Informativo del Administrador.'
      );
    } finally {
      setSavingBusy(false);
    }
  };

  const handleDeleteAdminBroadcastMessage = async (messageId: string) => {
    if (!sessionToken || !messageId) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          deleteAdminBroadcastMessageId: messageId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo eliminar el mensaje informativo.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg('Mensaje informativo eliminado del registro.');
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al eliminar el mensaje informativo.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleSaveSpecialShipsSchedule = async (
    nextScheduleOverride?: AdminSpecialShipsScheduleConfig
  ) => {
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const normalized = normalizeAdminSpecialShipsScheduleConfig(
        nextScheduleOverride ?? specialShipsSchedule
      );
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          specialShipsSchedule: normalized,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error ||
            'No se pudo guardar la configuración de apariciones de Titanus, Piratas, Bless y Bless 2.'
        );
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        'Configuración de apariciones, intervalos y tiempos de duración guardada y aplicada inmediatamente para Titanus, Naves Piratas, Nave Bless y Nave Bless 2.'
      );
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message ||
          'Error al guardar la configuración de apariciones de naves especiales.'
      );
    } finally {
      setSavingBusy(false);
    }
  };

  const handleResetSpecialShipsScheduleDefaults = async () => {
    const defaults = createDefaultAdminSpecialShipsScheduleConfig();
    setSpecialShipsSchedule(defaults);
    await handleSaveSpecialShipsSchedule(defaults);
  };

  const handleSaveRafagasDisparos = async (
    nextConfigOverride?: AdminRafagasDisparosConfig,
    customFeedback?: string
  ) => {
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const normalized = normalizeAdminRafagasDisparosConfig(
        nextConfigOverride ?? rafagasDisparos
      );
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          rafagasDisparos: normalized,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error || 'No se pudo guardar la configuración de la sección Ráfagas disparos.'
        );
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        customFeedback ||
          (normalized.enabled
            ? 'Ráfagas disparos guardado y ACTIVO: los disparos en batallas grupales y contra defensas se muestran siempre sin desaparecer, aplicando las ráfagas, recargas e intervalos configurados por nave.'
            : 'Configuración de Ráfagas disparos guardada (actualmente deshabilitado). Actívalo cuando desees aplicar el sistema de ráfagas y visibilidad total.')
      );
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message || 'Error al guardar la configuración de Ráfagas disparos.'
      );
    } finally {
      setSavingBusy(false);
    }
  };

  const handleToggleRafagasDisparos = async (nextEnabled?: boolean) => {
    const targetEnabled = typeof nextEnabled === 'boolean' ? nextEnabled : !rafagasDisparos.enabled;
    const updatedCfg: AdminRafagasDisparosConfig = {
      ...rafagasDisparos,
      enabled: targetEnabled,
    };
    setRafagasDisparos(updatedCfg);
    await handleSaveRafagasDisparos(
      updatedCfg,
      targetEnabled
        ? 'Ráfagas disparos ACTIVADO: todos los disparos en combates de grupos de naves y contra defensas permanecen visibles hasta su impacto con las ráfagas y recargas configuradas.'
        : 'Ráfagas disparos DESACTIVADO: el combate regresó al comportamiento estándar.'
    );
  };

  const handleToggleRafagasVisibleAtAnyDistance = async (nextVisible: boolean) => {
    const updatedCfg: AdminRafagasDisparosConfig = {
      ...rafagasDisparos,
      visibleAtAnyDistance: nextVisible,
    };
    setRafagasDisparos(updatedCfg);
    await handleSaveRafagasDisparos(
      updatedCfg,
      nextVisible
        ? 'Disparos visibles a cualquier distancia ACTIVADO: los disparos e impactos se perciben y escalan claramente según la distancia desde cualquier zoom.'
        : 'Disparos visibles a cualquier distancia DESACTIVADO (sin cotejo).'
    );
  };

  const handleResetRafagasDisparosDefaults = async () => {
    const defaults = createDefaultAdminRafagasDisparosConfig();
    const preserved: AdminRafagasDisparosConfig = {
      ...defaults,
      enabled: rafagasDisparos.enabled,
      visibleAtAnyDistance: rafagasDisparos.visibleAtAnyDistance,
    };
    setRafagasDisparos(preserved);
    await handleSaveRafagasDisparos(
      preserved,
      'Valores por defecto de ráfagas, recarga e intervalo entre disparos restaurados y guardados.'
    );
  };

  const handleRefreshHttpsDiagnostics = useCallback(
    async (tokenOverride?: string | null) => {
      const tok = tokenOverride ?? sessionToken;
      if (!tok) return;
      try {
        const res = await fetch('/api/admin/https-diagnostics', {
          headers: { Authorization: `Bearer ${tok}` },
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.ok && data.httpsDiagnostics) {
          setHttpsDiagnostics(data.httpsDiagnostics);
        }
      } catch {
        // ignore network poll errors
      }
    },
    [sessionToken]
  );

  const handleSaveHttpsConfig = async (
    nextConfigOverride?: AdminHttpsNginxConfig,
    customFeedback?: string
  ) => {
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const normalized = normalizeAdminHttpsNginxConfig(nextConfigOverride ?? httpsConfig);
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          httpsConfig: normalized,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error || 'No se pudo guardar la configuración de la sección Configuración HTTPS.'
        );
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      if (data.httpsDiagnostics) {
        setHttpsDiagnostics(data.httpsDiagnostics);
      }
      setFeedbackMsg(
        customFeedback ||
          (normalized.enabled
            ? 'Configuración HTTPS guardada y ACTIVA: combinación optimizada WebSocket + HTTPS + Nginx, anti-buffering, timeouts extendidos, diferimiento de escritura a disco en combate y limpieza automática de memoria en tiempo real.'
            : 'Configuración HTTPS guardada (actualmente desactivada por defecto).')
      );
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message || 'Error al guardar la configuración de Configuración HTTPS.'
      );
    } finally {
      setSavingBusy(false);
    }
  };

  const handleToggleHttpsConfig = async (nextEnabled?: boolean) => {
    const targetEnabled = typeof nextEnabled === 'boolean' ? nextEnabled : !httpsConfig.enabled;
    const updatedCfg: AdminHttpsNginxConfig = {
      ...httpsConfig,
      enabled: targetEnabled,
    };
    setHttpsConfig(updatedCfg);
    await handleSaveHttpsConfig(
      updatedCfg,
      targetEnabled
        ? 'Configuración HTTPS ACTIVADA: optimización combinada WebSocket + HTTPS + Nginx y limpieza automática de memoria en tiempo real en ejecución.'
        : 'Configuración HTTPS DESACTIVADA: el servidor y el cliente regresaron a los parámetros estándar.'
    );
  };

  const handleResetHttpsConfigDefaults = async () => {
    const defaults = createDefaultAdminHttpsNginxConfig();
    const preserved: AdminHttpsNginxConfig = {
      ...defaults,
      enabled: httpsConfig.enabled,
      domain: httpsConfig.domain,
    };
    setHttpsConfig(preserved);
    await handleSaveHttpsConfig(
      preserved,
      'Parámetros recomendados de Configuración HTTPS + Nginx restaurados y aplicados.'
    );
  };

  const handleRunHttpsCleanupNow = async () => {
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setHttpsCleanupBusy(true);
    try {
      const res = await fetch('/api/admin/https-cleanup-now', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo ejecutar la limpieza inmediata de memoria.');
        return;
      }
      if (data.httpsDiagnostics) {
        setHttpsDiagnostics(data.httpsDiagnostics);
      }
      setFeedbackMsg(
        `Limpieza de memoria en tiempo real completada sin afectar partidas activas: ${data.freedEntries ?? 0} registros obsoletos liberados (Heap actual: ${data.httpsDiagnostics?.serverHeapUsedMb ?? '-'} MB).`
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al ejecutar la limpieza de memoria.');
    } finally {
      setHttpsCleanupBusy(false);
    }
  };

  const handleCopyNginxConfig = async () => {
    try {
      const snippet = generateOptimizedNginxHttpsConfig(httpsConfig);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(snippet);
      }
      setHttpsNginxCopied(true);
      window.setTimeout(() => setHttpsNginxCopied(false), 2200);
    } catch {
      setHttpsNginxCopied(false);
    }
  };

  const handleSaveWarModeConfig = async (
    nextConfigOverride?: AdminWarModeConfig,
    customFeedback?: string
  ) => {
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const normalized = normalizeAdminWarModeConfig(nextConfigOverride ?? warModeConfig);
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          warModeConfig: normalized,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error || 'No se pudo guardar la configuración del Modo Guerra del juego.'
        );
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        customFeedback ||
          (normalized.enabled
            ? 'Modo Guerra del Juego ACTIVADO: salas de batalla aisladas (7,000 u con Poder Luminoso, límite 2,000 u, aliados de clan a 700 u hasta 3 vs 3, retirada inferior y vista superior 0.14x fuera de batalla).'
            : 'Modo Guerra del Juego DESACTIVADO (estado por defecto).')
      );
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message || 'Error al guardar la configuración del Modo Guerra del juego.'
      );
    } finally {
      setSavingBusy(false);
    }
  };

  const handleToggleWarModeConfig = async (nextEnabled?: boolean) => {
    const targetEnabled =
      typeof nextEnabled === 'boolean' ? nextEnabled : !warModeConfig.enabled;
    const updatedCfg: AdminWarModeConfig = {
      ...warModeConfig,
      enabled: targetEnabled,
    };
    setWarModeConfig(updatedCfg);
    await handleSaveWarModeConfig(
      updatedCfg,
      targetEnabled
        ? 'Modo Guerra del Juego ACTIVADO: ataques abren sala de batalla dedicada a 7,000 u con Poder Luminoso, alertas a defensor y clan, integración de aliados a 700 u (hasta 3 vs 3), botón de retirada inferior y zoom aéreo hasta 0.14x para observadores.'
        : 'Modo Guerra del Juego DESACTIVADO: todas las salas de batalla activas se han cerrado y el juego regresó al modo normal.'
    );
  };

  const handleSaveUnitStatsConfig = async (
    nextConfigOverride?: AdminUnitStatsConfig,
    customFeedback?: string
  ) => {
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const normalized = normalizeAdminUnitStatsConfig(nextConfigOverride ?? unitStatsConfig);
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          unitStatsConfig: normalized,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error ||
            'No se pudo guardar la configuración de estadísticas de defensas y naves de guerra.'
        );
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        customFeedback ||
          'Estadísticas de Defensas y Naves de Guerra (Poder, Velocidad, Vida, Radio, Cadencia, Movimiento en Batalla -65% y Distancia Standoff) guardadas y aplicadas en vivo.'
      );
    } catch (err) {
      setErrorMsg(
        (err as Error)?.message ||
          'Error al guardar la configuración de estadísticas de defensas y naves de guerra.'
      );
    } finally {
      setSavingBusy(false);
    }
  };

  // Suscripción en vivo a las métricas de diagnóstico cuando el admin está autenticado
  useEffect(() => {
    if (!isAuthenticated || !sessionToken) return;
    let cancelled = false;
    let bc: BroadcastChannel | null = null;
    let lastClientTelemetryAtMs = 0;

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        bc = new BroadcastChannel('bless_galaxy_perf_monitor_v1');
        bc.onmessage = (ev) => {
          if (cancelled || !ev.data || ev.data.type !== 'perf_metrics') return;
          lastClientTelemetryAtMs = Date.now();
          setPerfMetrics(normalizePerformanceDiagnosticMetrics(ev.data.metrics));
        };
      } catch {
        bc = null;
      }
    }

    // Medición local rAF de FPS y tiempo de fotograma cuando el admin observa desde la misma pestaña
    let rafId = 0;
    let lastFrameTime = performance.now();
    let rollingFps = 60;
    let rollingFrameMs = 16.6;
    const measureLocalFrame = (now: number) => {
      if (cancelled) return;
      const dt = Math.max(0.5, now - lastFrameTime);
      lastFrameTime = now;
      if (dt < 250) {
        const instFps = Math.min(240, 1000 / dt);
        rollingFps = rollingFps * 0.88 + instFps * 0.12;
        rollingFrameMs = rollingFrameMs * 0.88 + dt * 0.12;
      }
      rafId = window.requestAnimationFrame(measureLocalFrame);
    };
    if (performanceMonitorEnabled) {
      rafId = window.requestAnimationFrame(measureLocalFrame);
    }

    const pollServerMetrics = async () => {
      if (cancelled) return;
      const t0 = performance.now();
      try {
        const res = await fetch('/api/admin/performance-metrics', {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
          cache: 'no-store',
        });
        if (!res.ok || cancelled) return;
        const rttMs = Math.max(1, Math.round(performance.now() - t0));
        const data = await res.json();
        if (!data?.ok || !data?.metrics || cancelled) return;
        const srv = normalizePerformanceDiagnosticMetrics(data.metrics);
        const hasFreshTabBroadcast = Date.now() - lastClientTelemetryAtMs < 1800;
        if (!hasFreshTabBroadcast) {
          setPerfMetrics(() =>
            normalizePerformanceDiagnosticMetrics({
              realFps: srv.realFps > 0 ? srv.realFps : Math.round(rollingFps),
              frameExecutionTimeMs:
                srv.frameExecutionTimeMs > 0
                  ? srv.frameExecutionTimeMs
                  : Number(rollingFrameMs.toFixed(2)),
              activeShipsCount: srv.activeShipsCount,
              movingShipsCount: srv.movingShipsCount,
              wsMessagesReceivedPerSec: srv.wsMessagesReceivedPerSec,
              wsMessagesProcessedPerSec: srv.wsMessagesProcessedPerSec,
              communicationLatencyMs:
                srv.communicationLatencyMs > 0 ? srv.communicationLatencyMs : rttMs,
              messageQueueSize: srv.messageQueueSize,
              movementProcessingTimeMs: srv.movementProcessingTimeMs,
              renderingTimeMs:
                srv.renderingTimeMs > 0
                  ? srv.renderingTimeMs
                  : Number(Math.max(0.15, rollingFrameMs * 0.35).toFixed(2)),
              updatedAt: Date.now(),
            })
          );
        } else {
          setPerfMetrics((prev) => ({
            ...prev,
            activeShipsCount: Math.max(prev.activeShipsCount, srv.activeShipsCount),
            movingShipsCount: Math.max(prev.movingShipsCount, srv.movingShipsCount),
          }));
        }
      } catch {
        // ignore network poll errors
      }
    };

    void pollServerMetrics();
    const pollInterval = window.setInterval(
      pollServerMetrics,
      performanceMonitorEnabled ? 750 : 2500
    );

    return () => {
      cancelled = true;
      window.clearInterval(pollInterval);
      if (rafId) window.cancelAnimationFrame(rafId);
      try {
        bc?.close();
      } catch {
        // ignore
      }
    };
  }, [isAuthenticated, performanceMonitorEnabled, sessionToken]);

  const fetchAdminDiviConfig = useCallback(async (tokenOverride?: string | null) => {
    const tok = tokenOverride ?? sessionToken;
    if (!tok) return;
    setDiviLoading(true);
    try {
      const res = await fetch('/api/admin/divi/config', {
        headers: { Authorization: `Bearer ${tok}` },
      });
      const data = await res.json();
      if (res.ok && data.ok && data.diviConfig) {
        setDiviEnabledForUsers(Boolean(data.diviConfig.enabledForUsers));
        setDiviBlocksPerCoin(String(data.diviConfig.blocksPerDivi ?? 1000));
        setDiviCoinPerBlock(String(data.diviConfig.diviPerBlock ?? 0.001));
        setDiviMinBuyCoin(String(data.diviConfig.minDiviToBlockSwap ?? 10));
        setDiviMinSellBlocks(String(data.diviConfig.minBlockToDiviSwap ?? 10000));
        if (typeof data.gameDiviAddress === 'string') {
          setGameDiviAddress(data.gameDiviAddress);
        }
        if (data.gameDiviBalance) {
          setGameDiviBalance(data.gameDiviBalance);
        }
      }
    } catch {
      // ignore transient errors
    } finally {
      setDiviLoading(false);
    }
  }, [sessionToken]);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      setLoading(true);
      try {
        const statusRes = await fetch('/api/admin/status');
        const statusData = await statusRes.json();
        if (cancelled) return;
        if (statusData.ok) {
          setHasPasswordSet(Boolean(statusData.hasPasswordSet));
          setAdminUsername(statusData.username || 'admin');
          setInitialUsernameInput(statusData.username || 'admin');
        }

        if (sessionToken) {
          const cfgRes = await fetch('/api/admin/config', {
            headers: {
              Authorization: `Bearer ${sessionToken}`,
            },
          });
          if (cfgRes.ok) {
            const cfgData = await cfgRes.json();
            if (!cancelled && cfgData.ok && cfgData.config) {
              setIsAuthenticated(true);
              if (typeof cfgData.gameWalletAddress === 'string') {
                setGameWalletAddress(cfgData.gameWalletAddress);
              }
              if (cfgData.httpsDiagnostics) {
                setHttpsDiagnostics(cfgData.httpsDiagnostics);
              }
              syncLocalEditorsFromConfig(cfgData.config, cfgData.username || 'admin');
              void fetchGameWalletBalances(sessionToken, 'all');
              void fetchAdminZoneSummaries();
              void handleRefreshHttpsDiagnostics(sessionToken);
              void fetchBackupTree(sessionToken);
              void fetchAdminDiviConfig(sessionToken);
              void fetchPlayersWithBases(sessionToken);
            }
          } else {
            sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
            setSessionToken(null);
            setIsAuthenticated(false);
          }
        }
      } catch {
        // ignore network init errors
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, [
    fetchAdminDiviConfig,
    fetchAdminZoneSummaries,
    fetchBackupTree,
    fetchGameWalletBalances,
    fetchPlayersWithBases,
    sessionToken,
  ]);

  const handleSaveAdminDiviConfig = async (overrideEnabled?: boolean) => {
    if (!sessionToken) return;
    setDiviSaving(true);
    setFeedbackMsg(null);
    setErrorMsg(null);
    try {
      const nextEnabled =
        typeof overrideEnabled === 'boolean' ? overrideEnabled : diviEnabledForUsers;
      const res = await fetch('/api/admin/divi/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          enabledForUsers: nextEnabled,
          blocksPerDivi: Number(diviBlocksPerCoin),
          diviPerBlock: Number(diviCoinPerBlock),
          minDiviToBlockSwap: Number(diviMinBuyCoin),
          minBlockToDiviSwap: Number(diviMinSellBlocks),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'No se pudo guardar la configuración DIVI.');
      }
      setDiviEnabledForUsers(Boolean(data.diviConfig.enabledForUsers));
      setDiviBlocksPerCoin(String(data.diviConfig.blocksPerDivi));
      setDiviCoinPerBlock(String(data.diviConfig.diviPerBlock));
      setDiviMinBuyCoin(String(data.diviConfig.minDiviToBlockSwap));
      setDiviMinSellBlocks(String(data.diviConfig.minBlockToDiviSwap));
      if (typeof data.gameDiviAddress === 'string') {
        setGameDiviAddress(data.gameDiviAddress);
      }
      setFeedbackMsg(
        data.diviConfig.enabledForUsers
          ? 'Wallet Interna DIVI Mainnet ACTIVADA para los usuarios y precios guardados.'
          : 'Wallet Interna DIVI Mainnet DESACTIVADA para los usuarios y configuración guardada.'
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error guardando configuración DIVI.');
    } finally {
      setDiviSaving(false);
    }
  };

  const handleCopyGameDiviAddress = async () => {
    if (!gameDiviAddress) return;
    try {
      await navigator.clipboard.writeText(gameDiviAddress);
      setCopiedGameDiviAddr(true);
      setTimeout(() => setCopiedGameDiviAddr(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleLoginOrInitialKeySetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passwordInput || passwordInput.trim().length < 4) {
      setAuthError('La clave del administrador debe tener al menos 4 caracteres.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: passwordInput.trim(),
          username: !hasPasswordSet ? initialUsernameInput.trim() || 'admin' : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAuthError(data.error || 'Clave de administrador incorrecta.');
        return;
      }
      try {
        sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, data.sessionToken);
      } catch {
        // ignore storage quota errors
      }
      setSessionToken(data.sessionToken);
      setHasPasswordSet(true);
      setIsAuthenticated(true);
      setPasswordInput('');
      if (typeof data.gameWalletAddress === 'string') {
        setGameWalletAddress(data.gameWalletAddress);
      }
      syncLocalEditorsFromConfig(data.config, data.username || 'admin');
      void fetchGameWalletBalances(data.sessionToken, 'all');
      void fetchAdminZoneSummaries();
      void handleRefreshHttpsDiagnostics(data.sessionToken);
      void fetchBackupTree(data.sessionToken);
      void fetchAdminDiviConfig(data.sessionToken);
      void fetchPlayersWithBases(data.sessionToken);
      if (data.isInitialSetup) {
        setFeedbackMsg(
          'Clave del único administrador creada y guardada cifrada en disco correctamente.'
        );
      }
    } catch (err) {
      setAuthError((err as Error)?.message || 'Error al verificar clave de administrador.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
    setSessionToken(null);
    setIsAuthenticated(false);
    setPasswordInput('');
    setFeedbackMsg(null);
    setErrorMsg(null);
  };

  const handleSaveAdminProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    const trimmedUser = newUsernameInput.trim();
    if (trimmedUser.length < 2) {
      setErrorMsg('El nombre de usuario del administrador debe tener al menos 2 caracteres.');
      return;
    }
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          newUsername: trimmedUser,
          newPassword: newPasswordInput.trim() ? newPasswordInput.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo actualizar el usuario administrador.');
        return;
      }
      if (typeof data.sessionToken === 'string' && data.sessionToken) {
        try {
          sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, data.sessionToken);
        } catch {
          // ignore
        }
        setSessionToken(data.sessionToken);
      }
      setAdminUsername(data.username);
      setNewUsernameInput(data.username);
      setNewPasswordInput('');
      setFeedbackMsg(
        data.message ||
          `Nombre de usuario de administrador cambiado a "${data.username}" y cifrado en disco.`
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al guardar perfil de administrador.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleSelectActiveNetwork = async (networkId: string) => {
    if (!sessionToken || !config) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          activeNetworkId: networkId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo activar la red seleccionada.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg('Red blockchain activa actualizada y cifrada en disco.');
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al cambiar red activa.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleSaveEditedNetwork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken || !editingNetwork) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          upsertNetwork: {
            ...editingNetwork,
            chainId: Number(editingNetwork.chainId),
          },
          activeNetworkId: editingNetwork.id,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo guardar la red blockchain.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        `Red "${editingNetwork.networkName}" (Chain ID ${editingNetwork.chainId}) guardada cifrada en disco.`
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al guardar la red blockchain.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleAddNewNetwork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    const parsedChainId = Math.floor(Number(newNetChainId));
    if (!newNetName.trim() || !Number.isFinite(parsedChainId) || parsedChainId <= 0) {
      setErrorMsg('Ingresa un nombre de red y un Chain ID numérico válido.');
      return;
    }
    if (!newNetRpcUrl.trim()) {
      setErrorMsg('Ingresa el RPC URL de la red blockchain.');
      return;
    }
    const newId = `net-${parsedChainId}-${Date.now().toString(36)}`;
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          upsertNetwork: {
            id: newId,
            networkName: newNetName.trim(),
            chainId: parsedChainId,
            rpcUrl: newNetRpcUrl.trim(),
            currencySymbol: newNetSymbol.trim() || 'ETH',
            blockExplorerUrl: newNetExplorer.trim(),
            iconUrl: newNetIconUrl.trim(),
          },
          activeNetworkId: newId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo agregar la nueva red blockchain.');
        return;
      }
      setIsAddingNewNetwork(false);
      setNewNetName('');
      setNewNetChainId('');
      setNewNetRpcUrl('');
      setNewNetSymbol('BLESS');
      setNewNetExplorer('');
      setNewNetIconUrl('');
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg('Nueva red blockchain agregada, activada y guardada cifrada en disco.');
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al agregar red blockchain.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleDeleteNetwork = async (netId: string) => {
    if (!sessionToken || !config || config.networks.length <= 1) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          deleteNetworkId: netId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo eliminar la red.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg('Red blockchain eliminada y configuración cifrada actualizada.');
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al eliminar red.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleSaveTokenAndCurrencyConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    const parsedMinBlock = Math.floor(Number(minBlockToTokenSwap));
    const parsedMinToken = Number(minTokenToBlockSwap);
    if (!Number.isFinite(parsedMinBlock) || parsedMinBlock <= 0) {
      setErrorMsg('El mínimo de Block para intercambiar por el token debe ser mayor que 0.');
      return;
    }
    if (!Number.isFinite(parsedMinToken) || parsedMinToken <= 0) {
      setErrorMsg('El mínimo del token para intercambiar por Block debe ser mayor que 0.');
      return;
    }
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          useNativeCurrencyOnly,
          tokenContractAddress: tokenContractAddress.trim(),
          tokenSymbol: tokenSymbol.trim() || 'WBLESS',
          tokenDecimals: Number(tokenDecimals) || 18,
          minBlockToTokenSwap: parsedMinBlock,
          minTokenToBlockSwap: parsedMinToken,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo guardar la configuración del token / moneda nativa.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        useNativeCurrencyOnly
          ? `Configurado en modo SOLO MONEDA NATIVA y mínimos de intercambio (${parsedMinBlock.toLocaleString()} Block / ${parsedMinToken} ${activeNet?.currencySymbol || 'BLESS'}) guardados cifrados en disco.`
          : `Contrato de token (${tokenSymbol.trim()}: ${tokenContractAddress.trim()}) y mínimos de intercambio (${parsedMinBlock.toLocaleString()} Block / ${parsedMinToken} ${tokenSymbol.trim() || 'WBLESS'}) guardados cifrados en disco.`
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al guardar configuración de token.');
    } finally {
      setSavingBusy(false);
    }
  };

  const resetExchangeTokenForm = (preferredNetworkId?: string) => {
    setEditingTokenId(null);
    setTokFormNetworkId(
      preferredNetworkId || config?.activeNetworkId || config?.networks[0]?.id || ''
    );
    setTokFormName('');
    setTokFormSymbol('');
    setTokFormIsNative(false);
    setTokFormContract('');
    setTokFormDecimals(18);
    setTokFormIconUrl('');
    setTokFormBlocksPerToken(String(WBLESS_TO_BLOCK_BUY_RATE));
    setTokFormTokensPerBlock(String(BLOCK_TO_WBLESS_SELL_RATE));
    setTokFormMinBlock(String(DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP));
    setTokFormMinToken(String(DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP));
    setTokFormEnabledForUsers(true);
  };

  const handleLoadTokenIntoEditor = (tok: AdminExchangeTokenItem) => {
    setEditingTokenId(tok.id);
    setTokFormNetworkId(tok.networkId);
    setTokFormName(tok.name);
    setTokFormSymbol(tok.symbol);
    setTokFormIsNative(Boolean(tok.isNativeCurrency));
    setTokFormContract(tok.contractAddress || '');
    setTokFormDecimals(tok.decimals || 18);
    setTokFormIconUrl(tok.iconUrl || '');
    setTokFormBlocksPerToken(String(tok.blocksPerToken));
    setTokFormTokensPerBlock(String(tok.tokensPerBlock));
    setTokFormMinBlock(String(tok.minBlockToTokenSwap));
    setTokFormMinToken(String(tok.minTokenToBlockSwap));
    setTokFormEnabledForUsers(tok.enabledForUsers !== false);
  };

  const handleSaveExchangeToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);

    const parsedBlocksPerToken = Number(tokFormBlocksPerToken);
    const parsedTokensPerBlock = Number(tokFormTokensPerBlock);
    const parsedMinBlock = Math.floor(Number(tokFormMinBlock));
    const parsedMinToken = Number(tokFormMinToken);

    if (!tokFormNetworkId) {
      setErrorMsg('Selecciona la red EVM a la que pertenece el token.');
      return;
    }
    if (!tokFormSymbol.trim()) {
      setErrorMsg('Ingresa el símbolo del token (ej. WBLESS, USDT, ETH).');
      return;
    }
    if (!tokFormIsNative && !tokFormContract.trim()) {
      setErrorMsg('Ingresa la dirección del contrato ERC-20 del token (0x...).');
      return;
    }
    if (!Number.isFinite(parsedBlocksPerToken) || parsedBlocksPerToken <= 0) {
      setErrorMsg('El precio en Block por 1 Token debe ser mayor que 0.');
      return;
    }
    if (!Number.isFinite(parsedTokensPerBlock) || parsedTokensPerBlock <= 0) {
      setErrorMsg('La cantidad de Token por 1 Block debe ser mayor que 0.');
      return;
    }
    if (!Number.isFinite(parsedMinBlock) || parsedMinBlock <= 0) {
      setErrorMsg('La cantidad mínima de Block para intercambiar debe ser mayor que 0.');
      return;
    }
    if (!Number.isFinite(parsedMinToken) || parsedMinToken <= 0) {
      setErrorMsg('La cantidad mínima de Token para intercambiar debe ser mayor que 0.');
      return;
    }

    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          upsertToken: {
            ...(editingTokenId ? { id: editingTokenId } : {}),
            networkId: tokFormNetworkId,
            name: tokFormName.trim() || tokFormSymbol.trim().toUpperCase(),
            symbol: tokFormSymbol.trim().toUpperCase(),
            isNativeCurrency: tokFormIsNative,
            contractAddress: tokFormIsNative ? '' : tokFormContract.trim(),
            decimals: Number(tokFormDecimals) || 18,
            iconUrl: tokFormIconUrl.trim(),
            blocksPerToken: parsedBlocksPerToken,
            tokensPerBlock: parsedTokensPerBlock,
            minBlockToTokenSwap: parsedMinBlock,
            minTokenToBlockSwap: parsedMinToken,
            enabledForUsers: tokFormEnabledForUsers,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo guardar el token del Exchange.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      const savedSymbol = tokFormSymbol.trim().toUpperCase();
      resetExchangeTokenForm(tokFormNetworkId);
      setFeedbackMsg(
        `Token ${savedSymbol} guardado cifrado en disco y disponible automáticamente en el Exchange sin aviso.`
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al guardar el token del Exchange.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleDeleteExchangeToken = async (tokId: string) => {
    if (!sessionToken || tokenList.length <= 1) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          deleteTokenId: tokId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo eliminar el token.');
        return;
      }
      if (editingTokenId === tokId) {
        resetExchangeTokenForm();
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg('Token eliminado y catálogo del Exchange actualizado en disco.');
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al eliminar el token.');
    } finally {
      setSavingBusy(false);
    }
  };

  const handleSaveExchangeChecklist = async () => {
    if (!sessionToken) return;
    setFeedbackMsg(null);
    setErrorMsg(null);
    setSavingBusy(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          networksEnabledMap: networksEnabledDraft,
          tokensEnabledMap: tokensEnabledDraft,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo guardar el checklist de redes y tokens.');
        return;
      }
      syncLocalEditorsFromConfig(data.config, adminUsername);
      setFeedbackMsg(
        'Checklist de redes EVM y tokens guardado cifrado en disco. Los cambios ya están disponibles automáticamente para los usuarios sin avisar.'
      );
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Error al guardar el checklist.');
    } finally {
      setSavingBusy(false);
    }
  };

  const scrollToAdminSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 h-screen w-screen overflow-y-auto bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="rounded-xl border border-cyan-500/30 bg-slate-900/90 px-6 py-5 text-sm text-cyan-300">
          Verificando bóveda cifrada del Administrador (/admin)...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div
        data-testid="admin-login-screen"
        className="fixed inset-0 h-screen w-screen overflow-y-auto bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4"
      >
        <div className="w-full max-w-md rounded-2xl border border-cyan-500/40 bg-slate-900/95 p-6 shadow-2xl my-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-300">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-bold text-white tracking-wide uppercase">
                  Dashboard de Administrador
                </h1>
                <p className="text-[0.72rem] text-slate-400">
                  Bóveda Cifrada en Disco · Único Administrador
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              {onChangeAdminLang && (
                <div
                  data-testid="admin-login-language-toggle"
                  data-no-translate="true"
                  className="inline-flex items-center gap-0.5 rounded-lg border border-cyan-500/40 bg-slate-800/90 p-0.5 text-[11px]"
                >
                  <button
                    type="button"
                    data-testid="admin-login-lang-es-btn"
                    onClick={() => onChangeAdminLang('es')}
                    className={`rounded-md px-2 py-0.5 font-extrabold transition cursor-pointer ${
                      adminLang === 'es'
                        ? 'bg-cyan-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    ES
                  </button>
                  <button
                    type="button"
                    data-testid="admin-login-lang-en-btn"
                    onClick={() => onChangeAdminLang('en')}
                    className={`rounded-md px-2 py-0.5 font-extrabold transition cursor-pointer ${
                      adminLang === 'en'
                        ? 'bg-cyan-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    EN
                  </button>
                </div>
              )}
              <div
                data-testid="admin-login-font-size-controls"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-1.5 py-1 text-xs text-slate-200"
                title={`Tamaño de letra (${ADMIN_DASHBOARD_MIN_FONT_SIZE}-${ADMIN_DASHBOARD_MAX_FONT_SIZE})`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setAdminFontSize((prev) => clampAdminDashboardFontSize(prev - 1))
                  }
                  disabled={adminFontSize <= ADMIN_DASHBOARD_MIN_FONT_SIZE}
                  className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-slate-700 disabled:opacity-40 font-bold cursor-pointer"
                >
                  A-
                </button>
                <span className="font-mono text-[0.72rem] text-cyan-300 px-0.5">
                  {adminFontSize}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setAdminFontSize((prev) => clampAdminDashboardFontSize(prev + 1))
                  }
                  disabled={adminFontSize >= ADMIN_DASHBOARD_MAX_FONT_SIZE}
                  className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-slate-700 disabled:opacity-40 font-bold cursor-pointer"
                >
                  A+
                </button>
              </div>
              <a
                href="/"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Juego
              </a>
            </div>
          </div>

          <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-950/25 p-3 text-xs text-amber-200">
            {hasPasswordSet ? (
              <span>
                Usuario Administrador único registrado:{' '}
                <strong className="text-white">{adminUsername}</strong>. Ingresa tu clave para
                desbloquear el dashboard cifrado.
              </span>
            ) : (
              <span>
                <strong>Configuración Inicial del Único Administrador:</strong> Solamente puede
                existir un único administrador. Define tu clave maestra para cifrar y bloquear el
                dashboard en disco.
              </span>
            )}
          </div>

          {authError && (
            <div className="mb-4 rounded-lg border border-rose-500/50 bg-rose-950/40 p-2.5 text-xs text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLoginOrInitialKeySetup} className="space-y-3.5">
            {!hasPasswordSet && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nombre de Usuario del Único Administrador
                </label>
                <input
                  type="text"
                  data-testid="admin-initial-username-input"
                  value={initialUsernameInput}
                  onChange={(e) => setInitialUsernameInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  placeholder="admin"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                {hasPasswordSet
                  ? `Clave del Administrador (${adminUsername})`
                  : 'Definir Clave del Único Administrador'}
              </label>
              <div className="relative">
                <input
                  type="password"
                  data-testid="admin-password-input"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoFocus
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  placeholder="Ingresa la clave de administrador..."
                />
                <KeyRound className="w-4 h-4 text-slate-500 absolute right-3 top-2.5" />
              </div>
            </div>

            <button
              type="submit"
              data-testid="admin-submit-key-btn"
              disabled={authBusy}
              className="w-full rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition cursor-pointer"
            >
              {authBusy
                ? 'Verificando Bóveda Cifrada...'
                : hasPasswordSet
                ? 'Acceder al Dashboard de Admin'
                : 'Guardar Clave y Activar Único Admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeNet =
    config?.networks.find((n) => n.id === config.activeNetworkId) || config?.networks[0] || null;

  return (
    <div
      id="admin-dashboard-scroll-container"
      data-testid="admin-dashboard-screen"
      className="fixed inset-0 h-screen w-screen bg-slate-950 text-slate-100 p-4 md:p-8 pb-28 overflow-y-auto overflow-x-hidden overscroll-contain scroll-smooth"
    >
      <div id="admin-section-top" className="max-w-5xl mx-auto space-y-6 pb-16">
        {/* Header */}
        <div className="rounded-2xl border border-cyan-500/40 bg-slate-900/95 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-300">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white uppercase tracking-wide">
                  Panel de Control del Administrador Único
                </h1>
                <span className="rounded bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[0.72rem] font-semibold text-emerald-300">
                  Cifrado en Disco (AES-256-GCM)
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Administrador actual:{' '}
                <strong className="text-cyan-300" data-testid="admin-current-username">
                  {adminUsername}
                </strong>{' '}
                · Red activa:{' '}
                <strong className="text-amber-300">
                  {activeNet?.networkName} (Chain ID {activeNet?.chainId})
                </strong>{' '}
                · Modo de activo:{' '}
                <strong className="text-emerald-300">
                  {config?.useNativeCurrencyOnly
                    ? `Solo Moneda Nativa (${activeNet?.currencySymbol || 'BLESS'})`
                    : `Moneda Nativa (${activeNet?.currencySymbol || 'BLESS'}) + Token (${config?.tokenSymbol || 'WBLESS'})`}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Selector de Idioma del Dashboard de Admin (Español Completo / Inglés Completo) */}
            {onChangeAdminLang && (
              <div
                data-testid="admin-language-toggle"
                className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/45 bg-slate-950/90 px-2 py-1 text-xs text-slate-200"
              >
                <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="text-[0.72rem] font-semibold text-slate-300 hidden sm:inline">
                  Idioma:
                </span>
                <div className="inline-flex items-center gap-0.5" data-no-translate="true">
                  <button
                    type="button"
                    data-testid="admin-lang-es-btn"
                    onClick={() => onChangeAdminLang('es')}
                    className={`rounded-md px-2 py-0.5 text-[0.72rem] font-extrabold transition cursor-pointer ${
                      adminLang === 'es'
                        ? 'bg-cyan-500 text-slate-950 shadow'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    Español
                  </button>
                  <button
                    type="button"
                    data-testid="admin-lang-en-btn"
                    onClick={() => onChangeAdminLang('en')}
                    className={`rounded-md px-2 py-0.5 text-[0.72rem] font-extrabold transition cursor-pointer ${
                      adminLang === 'en'
                        ? 'bg-cyan-500 text-slate-950 shadow'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>
            )}

            {/* Control de Tamaño de Letra del Dashboard de Admin (mín 11 · máx 17) */}
            <div
              data-testid="admin-font-size-control"
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-slate-950/85 px-2.5 py-1.5 text-xs text-slate-200"
              title={`Ajustar tamaño de texto para mejor lectura (máximo ${ADMIN_DASHBOARD_MAX_FONT_SIZE})`}
            >
              <Type className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="text-[0.72rem] font-semibold text-slate-300 hidden sm:inline">
                Letra:
              </span>
              <button
                type="button"
                data-testid="admin-font-size-decrease-btn"
                onClick={() =>
                  setAdminFontSize((prev) => clampAdminDashboardFontSize(prev - 1))
                }
                disabled={adminFontSize <= ADMIN_DASHBOARD_MIN_FONT_SIZE}
                className="rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 px-2 py-0.5 text-xs font-extrabold text-white cursor-pointer"
                title="Disminuir tamaño de letra"
              >
                A-
              </button>
              <input
                type="range"
                data-testid="admin-font-size-slider"
                min={ADMIN_DASHBOARD_MIN_FONT_SIZE}
                max={ADMIN_DASHBOARD_MAX_FONT_SIZE}
                step={1}
                value={adminFontSize}
                onChange={(e) =>
                  setAdminFontSize(clampAdminDashboardFontSize(Number(e.target.value)))
                }
                aria-label="Tamaño de letra del dashboard"
                className="w-16 accent-cyan-400 cursor-pointer"
              />
              <span
                data-testid="admin-font-size-value"
                className="font-mono text-xs font-bold text-cyan-300 min-w-[3.2rem] text-center"
              >
                {adminFontSize} / {ADMIN_DASHBOARD_MAX_FONT_SIZE}
              </span>
              <button
                type="button"
                data-testid="admin-font-size-increase-btn"
                onClick={() =>
                  setAdminFontSize((prev) => clampAdminDashboardFontSize(prev + 1))
                }
                disabled={adminFontSize >= ADMIN_DASHBOARD_MAX_FONT_SIZE}
                className="rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 px-2 py-0.5 text-xs font-extrabold text-white cursor-pointer"
                title={`Aumentar tamaño de letra (máximo ${ADMIN_DASHBOARD_MAX_FONT_SIZE})`}
              >
                A+
              </button>
            </div>

            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al Juego
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900/50 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión
            </button>
          </div>
        </div>

        {/* Barra de Navegación Rápida del Dashboard para desplazarse fácilmente a cualquier sección */}
        <div
          data-testid="admin-quick-nav-bar"
          className="sticky top-2 z-30 rounded-xl border border-cyan-500/35 bg-slate-900/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl flex flex-wrap items-center justify-between gap-2"
        >
          <div className="text-[0.72rem] font-bold uppercase tracking-wider text-cyan-300">
            Navegación del Dashboard:
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="admin-nav-zones-observer-btn"
              onClick={() => scrollToAdminSection('admin-section-zones-observer')}
              className="rounded-lg border border-sky-400/55 bg-sky-950/60 hover:bg-sky-900/70 px-2.5 py-1.5 text-xs font-extrabold text-sky-200 transition cursor-pointer"
            >
              👁 Zonas (1-6) y Activación
            </button>
            <button
              type="button"
              data-testid="admin-nav-game-wallet-btn"
              onClick={() => scrollToAdminSection('admin-section-game-wallet')}
              className="rounded-lg border border-teal-500/45 bg-teal-950/45 hover:bg-teal-900/55 px-2.5 py-1.5 text-xs font-semibold text-teal-200 transition cursor-pointer"
            >
              Wallet del Juego (Saldos)
            </button>
            <button
              type="button"
              onClick={() => scrollToAdminSection('admin-section-profile')}
              className="rounded-lg border border-slate-700 bg-slate-800/90 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
            >
              Usuario Admin
            </button>
            <button
              type="button"
              onClick={() => scrollToAdminSection('admin-section-token')}
              className="rounded-lg border border-amber-500/40 bg-amber-950/40 hover:bg-amber-900/50 px-2.5 py-1.5 text-xs font-semibold text-amber-200 transition cursor-pointer"
            >
              Token y Mínimos Swap
            </button>
            <button
              type="button"
              onClick={() => scrollToAdminSection('admin-section-networks')}
              className="rounded-lg border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 transition cursor-pointer"
            >
              Redes Blockchain
            </button>
            <button
              type="button"
              data-testid="admin-nav-exchange-catalog-btn"
              onClick={() => scrollToAdminSection('admin-section-exchange-catalog')}
              className="rounded-lg border border-indigo-500/40 bg-indigo-950/40 hover:bg-indigo-900/50 px-2.5 py-1.5 text-xs font-semibold text-indigo-200 transition cursor-pointer"
            >
              Multi-Red / Tokens y Checklist
            </button>
            <button
              type="button"
              data-testid="admin-nav-external-wallet-btn"
              onClick={() => scrollToAdminSection('admin-section-external-wallet')}
              className="rounded-lg border border-orange-500/40 bg-orange-950/40 hover:bg-orange-900/50 px-2.5 py-1.5 text-xs font-semibold text-orange-200 transition cursor-pointer"
            >
              MetaMask / Wallet Externa
            </button>
            <button
              type="button"
              data-testid="admin-nav-gameplay-pricing-btn"
              onClick={() => scrollToAdminSection('admin-section-gameplay-pricing')}
              className="rounded-lg border border-yellow-500/40 bg-yellow-950/40 hover:bg-yellow-900/50 px-2.5 py-1.5 text-xs font-semibold text-yellow-200 transition cursor-pointer"
            >
              Precios Base y Super Armas
            </button>
            <button
              type="button"
              data-testid="admin-nav-render-fps-btn"
              onClick={() => scrollToAdminSection('admin-section-render-fps')}
              className="rounded-lg border border-fuchsia-500/40 bg-fuchsia-950/40 hover:bg-fuchsia-900/50 px-2.5 py-1.5 text-xs font-semibold text-fuchsia-200 transition cursor-pointer"
            >
              Renderizado ({renderFps} FPS)
            </button>
            <button
              type="button"
              data-testid="admin-2d-mode-quick-toggle-btn"
              disabled={savingBusy}
              onClick={async () => {
                const next2D = !render2DModeEnabled;
                setRender2DModeEnabled(next2D);
                if (!sessionToken) return;
                setFeedbackMsg(null);
                setErrorMsg(null);
                setSavingBusy(true);
                try {
                  const res = await fetch('/api/admin/config', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${sessionToken}`,
                    },
                    body: JSON.stringify({
                      render2DModeEnabled: next2D,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.ok) {
                    setErrorMsg(data.error || 'No se pudo actualizar el Modo 2D.');
                    return;
                  }
                  syncLocalEditorsFromConfig(data.config, adminUsername);
                  setFeedbackMsg(
                    data.config?.render2DModeEnabled
                      ? 'Modo 2D ACTIVADO. Todo el juego ahora se renderiza en 2D en vez de 2.5D con mucho menor consumo de recursos y máxima fluidez.'
                      : 'Modo 2D DESACTIVADO. El juego volvió al renderizado 2.5D.'
                  );
                } catch (err) {
                  setErrorMsg((err as Error)?.message || 'Error al actualizar el Modo 2D.');
                } finally {
                  setSavingBusy(false);
                }
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                render2DModeEnabled
                  ? 'border-emerald-400 bg-emerald-600/35 text-emerald-100 shadow-lg'
                  : 'border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-200'
              }`}
              title="Activar o desactivar el Modo 2D (en vez de 2.5D) para consumir menos recursos y mejorar la fluidez"
            >
              2D
            </button>
            <button
              type="button"
              data-testid="admin-mobile-adaptive-quick-toggle-btn"
              disabled={savingBusy}
              onClick={async () => {
                const nextMobile = !mobileAdaptiveModeEnabled;
                setMobileAdaptiveModeEnabled(nextMobile);
                if (!sessionToken) return;
                setFeedbackMsg(null);
                setErrorMsg(null);
                setSavingBusy(true);
                try {
                  const res = await fetch('/api/admin/config', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${sessionToken}`,
                    },
                    body: JSON.stringify({
                      mobileAdaptiveModeEnabled: nextMobile,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.ok) {
                    setErrorMsg(
                      data.error || 'No se pudo actualizar la Adaptación a Celular / Tablet.'
                    );
                    return;
                  }
                  syncLocalEditorsFromConfig(data.config, adminUsername);
                  setFeedbackMsg(
                    data.config?.mobileAdaptiveModeEnabled
                      ? 'Adaptación a Pantallas de Celular / Tablet ACTIVADA. El juego se adaptará automáticamente cuando un jugador ingrese desde celular, tablet o dispositivo semejante.'
                      : 'Adaptación a Pantallas de Celular / Tablet DESACTIVADA (por defecto).'
                  );
                } catch (err) {
                  setErrorMsg(
                    (err as Error)?.message ||
                      'Error al actualizar la Adaptación a Celular / Tablet.'
                  );
                } finally {
                  setSavingBusy(false);
                }
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                mobileAdaptiveModeEnabled
                  ? 'border-emerald-400 bg-emerald-600/35 text-emerald-100 shadow-lg'
                  : 'border-sky-500/40 bg-sky-950/40 hover:bg-sky-900/50 text-sky-200'
              }`}
              title="Activar o desactivar la adaptación del juego a pantallas de celular, tablet o semejantes (por defecto desactivada)"
            >
              Celular / Tablet {mobileAdaptiveModeEnabled ? '(ON)' : '(OFF)'}
            </button>
            <button
              type="button"
              data-testid="admin-nav-test-mode-btn"
              onClick={() => scrollToAdminSection('admin-section-test-mode')}
              className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/50 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 transition cursor-pointer"
            >
              Modo Prueba (Bots)
            </button>
            <button
              type="button"
              data-testid="admin-nav-monitoring-tab-btn"
              onClick={() => {
                setActiveAdminTab('monitoreo');
                scrollToAdminSection('admin-section-monitoring');
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 ${
                activeAdminTab === 'monitoreo' || performanceMonitorEnabled
                  ? 'border-cyan-300 bg-cyan-600/35 text-cyan-100 shadow-lg'
                  : 'border-cyan-500/45 bg-cyan-950/55 hover:bg-cyan-900/60 text-cyan-200'
              }`}
              title="Abrir pestaña de MONITOREO de diagnóstico en tiempo real (exclusivo Administrador)"
            >
              <Activity className="w-3.5 h-3.5" />
              MONITOREO {performanceMonitorEnabled ? '(ACTIVO)' : '(OFF)'}
            </button>
            <button
              type="button"
              data-testid="admin-nav-websocket2-btn"
              onClick={() => scrollToAdminSection('admin-section-websocket2')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 ${
                websocket2Enabled
                  ? 'border-emerald-300 bg-emerald-600/35 text-emerald-100 shadow-lg'
                  : 'border-violet-500/45 bg-violet-950/55 hover:bg-violet-900/60 text-violet-200'
              }`}
              title="Ir a la sección Websocket2 (Optimización de Combate en Tiempo Real por WebSocket · Por defecto desactivado)"
            >
              Websocket2
            </button>
            <button
              type="button"
              data-testid="admin-nav-websocket3-btn"
              disabled={savingBusy}
              onClick={() => {
                void handleToggleWebsocket3(!websocket3Enabled);
                scrollToAdminSection('admin-section-websocket3');
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 ${
                websocket3Enabled
                  ? 'border-emerald-300 bg-emerald-600/35 text-emerald-100 shadow-lg'
                  : 'border-indigo-500/45 bg-indigo-950/55 hover:bg-indigo-900/60 text-indigo-200'
              }`}
              title="Activar o desactivar websocket3 (Arquitectura Multihilo con Web Workers · Por defecto deshabilitado)"
            >
              websocket3 {websocket3Enabled ? '(ON)' : '(OFF)'}
            </button>
            <button
              type="button"
              data-testid="admin-nav-arreglo-disparos-btn"
              disabled={savingBusy}
              onClick={() => {
                void handleToggleArregloDisparos(!arregloDisparosEnabled);
                scrollToAdminSection('admin-section-arreglo-disparos');
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 ${
                arregloDisparosEnabled
                  ? 'border-emerald-300 bg-emerald-600/35 text-emerald-100 shadow-lg'
                  : 'border-amber-500/45 bg-amber-950/55 hover:bg-amber-900/60 text-amber-200'
              }`}
              title="Activar o desactivar arreglo disparos (Fluidez real en las batallas para que los disparos se muestren sin pausas · Por defecto inactivo)"
            >
              arreglo disparos {arregloDisparosEnabled ? '(ON)' : '(OFF)'}
            </button>
            <button
              type="button"
              data-testid="admin-nav-rafagas-disparos-btn"
              onClick={() => scrollToAdminSection('admin-section-rafagas-disparos')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 ${
                rafagasDisparos.enabled
                  ? 'border-emerald-300 bg-emerald-600/35 text-emerald-100 shadow-lg'
                  : 'border-orange-500/45 bg-orange-950/55 hover:bg-orange-900/60 text-orange-200'
              }`}
              title="Ir a la sección Ráfagas disparos (Soluciona disparos invisibles en batallas grupales/defensas y edita ráfagas, recarga e intervalo por nave · Deshabilitado por defecto)"
            >
              Ráfagas disparos {rafagasDisparos.enabled ? '(ON)' : '(OFF)'}
            </button>
            <button
              type="button"
              data-testid="admin-nav-https-config-btn"
              onClick={() => scrollToAdminSection('admin-section-https-config')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 ${
                httpsConfig.enabled
                  ? 'border-emerald-300 bg-emerald-600/35 text-emerald-100 shadow-lg'
                  : 'border-sky-500/45 bg-sky-950/55 hover:bg-sky-900/60 text-sky-200'
              }`}
              title="Ir a la sección Configuración HTTPS (WebSocket + HTTPS + Nginx anti-lag y limpieza automática de memoria · Desactivado por defecto)"
            >
              Configuración HTTPS {httpsConfig.enabled ? '(ON)' : '(OFF)'}
            </button>
            <button
              type="button"
              data-testid="admin-nav-war-mode-btn"
              onClick={() => scrollToAdminSection('admin-section-war-mode')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 ${
                warModeConfig.enabled
                  ? 'border-rose-300 bg-rose-600/40 text-rose-100 shadow-lg'
                  : 'border-rose-500/45 bg-rose-950/55 hover:bg-rose-900/60 text-rose-200'
              }`}
              title="Ir a la sección Modo Guerra del Juego (Salas de batalla aisladas 1v1..3v3 a 7,000 u con Poder Luminoso, aliados de clan a 700 u, límite 2,000 u y vista superior 0.14x · Desactivado por defecto)"
            >
              Modo Guerra {warModeConfig.enabled ? '(ON)' : '(OFF)'}
            </button>
            <button
              type="button"
              data-testid="admin-nav-unit-stats-btn"
              onClick={() => scrollToAdminSection('admin-section-unit-stats')}
              className="rounded-lg border border-amber-500/45 bg-amber-950/55 hover:bg-amber-900/60 text-amber-200 px-3 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5"
              title="Ir a la sección Estadísticas de Defensas y Naves de Guerra (Poder, Velocidad, Vida, Radio, Cadencia y Movimiento en Batalla)"
            >
              Defensas y Naves (Stats)
            </button>
            <button
              type="button"
              data-testid="admin-nav-graphic-optimization-btn"
              disabled={savingBusy}
              onClick={() => {
                void handleToggleGraphicOptimization(!graphicOptimizationEnabled);
                scrollToAdminSection('admin-section-graphic-optimization');
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 ${
                graphicOptimizationEnabled
                  ? 'border-emerald-300 bg-emerald-600/35 text-emerald-100 shadow-lg'
                  : 'border-teal-500/45 bg-teal-950/55 hover:bg-teal-900/60 text-teal-200'
              }`}
              title="Activar o desactivar optimizacion grafico (Reduce el peso de la imagen de fondo del espacio hasta un 85% menos o editable · Por defecto inactivo)"
            >
              optimizacion grafico {graphicOptimizationEnabled ? `(-${spaceBgWeightReductionPercent}% ON)` : '(OFF)'}
            </button>
            <button
              type="button"
              data-testid="admin-nav-access-countdown-btn"
              onClick={() => scrollToAdminSection('admin-section-access-countdown')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5 ${
                getAccessCountdownStatus(accessCountdown, countdownNowMs).isBlockingAccess
                  ? 'border-rose-300 bg-rose-600/40 text-rose-100 shadow-lg animate-pulse'
                  : 'border-rose-500/45 bg-rose-950/55 hover:bg-rose-900/60 text-rose-200'
              }`}
              title="Ir al segmento de Conteo Regresivo de Acceso al Juego (Por defecto desactivado)"
            >
              Conteo Regresivo{' '}
              {getAccessCountdownStatus(accessCountdown, countdownNowMs).isBlockingAccess
                ? `(${getAccessCountdownStatus(accessCountdown, countdownNowMs).formattedCountdown})`
                : '(OFF)'}
            </button>
            <button
              type="button"
              data-testid="admin-nav-broadcast-message-btn"
              onClick={() => scrollToAdminSection('admin-section-broadcast-message')}
              className="rounded-lg border border-sky-400/60 bg-sky-950/65 hover:bg-sky-900/75 px-3 py-1.5 text-xs font-extrabold text-sky-100 transition cursor-pointer inline-flex items-center gap-1.5 shadow-md"
              title="Ir al segmento Mensaje para enviar o programar Mensajes Informativos del Administrador a todos los usuarios"
            >
              <MessageSquare className="w-3.5 h-3.5 text-sky-300" />
              Mensaje{' '}
              {adminBroadcastMessages.length > 0 ? `(${adminBroadcastMessages.length})` : ''}
            </button>
            <button
              type="button"
              data-testid="admin-nav-special-ships-schedule-btn"
              onClick={() => scrollToAdminSection('admin-section-special-ships-schedule')}
              className="rounded-lg border border-amber-400/60 bg-amber-950/65 hover:bg-amber-900/75 px-3 py-1.5 text-xs font-extrabold text-amber-100 transition cursor-pointer inline-flex items-center gap-1.5 shadow-md"
              title="Ir a editar las veces que aparecen, cada qué tiempo y tiempo de duración de Titanus, Naves Piratas, Nave Bless y Nave Bless 2"
            >
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              Apariciones (Titanus / Piratas / Bless / Bless2)
            </button>
            <button
              type="button"
              data-testid="admin-nav-ship-capacity-limits-btn"
              onClick={() => scrollToAdminSection('admin-section-ship-capacity-limits')}
              className="rounded-lg border border-cyan-500/45 bg-cyan-950/55 hover:bg-cyan-900/60 px-3 py-1.5 text-xs font-extrabold text-cyan-200 transition cursor-pointer"
              title="Ir a editar la cantidad máxima de naves al Nivel 20 y la cantidad de más que puede comprar en el mercado"
            >
              Límite Naves Nv.20
            </button>
            <button
              type="button"
              onClick={() => scrollToAdminSection('admin-section-top')}
              className="rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 px-2 py-1.5 text-xs font-semibold text-slate-300 transition cursor-pointer"
              title="Subir al inicio"
            >
              ⬆ Subir
            </button>
            <button
              type="button"
              onClick={() => scrollToAdminSection('admin-section-test-mode')}
              className="rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 px-2 py-1.5 text-xs font-semibold text-slate-300 transition cursor-pointer"
              title="Bajar al final"
            >
              ⬇ Bajar
            </button>
          </div>
        </div>

        {feedbackMsg && (
          <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/40 p-3.5 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-rose-500/50 bg-rose-950/40 p-3.5 text-xs text-rose-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Pestaña y Panel de MONITOREO de Diagnóstico en Tiempo Real (Exclusivo para el Administrador en /admin · Por defecto desactivado) */}
        <div
          id="admin-section-monitoring"
          data-testid="admin-monitoring-section"
          className={`scroll-mt-16 rounded-2xl border p-5 shadow-xl space-y-4 transition ${
            activeAdminTab === 'monitoreo'
              ? 'border-cyan-400 bg-slate-900/95 ring-1 ring-cyan-400/40'
              : 'border-cyan-500/35 bg-slate-900/90'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
            <div className="flex items-start gap-2.5">
              <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    MONITOREO · Métricas de Diagnóstico y Rendimiento en Tiempo Real
                  </h2>
                  <span
                    data-testid="admin-monitoring-status-badge"
                    className={`px-2 py-0.5 rounded text-[0.68rem] font-extrabold border ${
                      performanceMonitorEnabled
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                        : 'bg-slate-800 border-slate-600 text-slate-300'
                    }`}
                  >
                    {performanceMonitorEnabled ? 'ACTIVO' : 'DESACTIVADO POR DEFECTO'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Exclusivo del Dashboard de Administrador (<code>/admin</code>). Permite supervisar
                  interpolación independiente de WebSocket, buffer de estados de movimiento, colas
                  de mensajes, latencia y tiempos de ejecución por fotograma.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5">
                <button
                  type="button"
                  data-testid="admin-tab-switch-general-btn"
                  onClick={() => setActiveAdminTab('general')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                    activeAdminTab === 'general'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Vista General
                </button>
                <button
                  type="button"
                  data-testid="admin-tab-switch-monitoring-btn"
                  onClick={() => setActiveAdminTab('monitoreo')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                    activeAdminTab === 'monitoreo'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-cyan-300 hover:text-cyan-200'
                  }`}
                >
                  Pestaña MONITOREO
                </button>
              </div>

              <button
                type="button"
                data-testid="admin-monitoring-toggle-btn"
                disabled={savingBusy}
                onClick={() => void handleTogglePerformanceMonitor(!performanceMonitorEnabled)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer shadow-md ${
                  performanceMonitorEnabled
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                {performanceMonitorEnabled ? 'Desactivar MONITOREO' : 'Activar MONITOREO'}
              </button>
            </div>
          </div>

          {!performanceMonitorEnabled ? (
            <div
              data-testid="admin-monitoring-disabled-notice"
              className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300"
            >
              <div>
                El módulo de <strong className="text-cyan-300">MONITOREO</strong> está{' '}
                <strong className="text-amber-300">desactivado por defecto</strong>. Presiona el
                botón <strong className="text-white">Activar MONITOREO</strong> para habilitar la
                telemetría en vivo de los 9 indicadores de rendimiento.
              </div>
              <button
                type="button"
                data-testid="admin-monitoring-activate-inline-btn"
                disabled={savingBusy}
                onClick={() => void handleTogglePerformanceMonitor(true)}
                className="rounded-lg bg-cyan-500 hover:bg-cyan-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 cursor-pointer"
              >
                Activar Ahora
              </button>
            </div>
          ) : null}

          <div
            data-testid="admin-monitoring-metrics-grid"
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 transition ${
              performanceMonitorEnabled ? 'opacity-100' : 'opacity-65'
            }`}
          >
            {/* 1. FPS reales */}
            <div
              data-testid="admin-metric-real-fps"
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 flex flex-col justify-between"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-400">
                1. FPS reales
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  data-testid="admin-metric-real-fps-value"
                  className="text-xl font-extrabold font-mono text-emerald-300"
                >
                  {performanceMonitorEnabled ? perfMetrics.realFps : 0} FPS
                </span>
                <span className="text-[0.68rem] text-slate-400">requestAnimationFrame</span>
              </div>
            </div>

            {/* 2. Tiempo de ejecución de cada fotograma */}
            <div
              data-testid="admin-metric-frame-exec-time"
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 flex flex-col justify-between"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-400">
                2. Tiempo de ejecución de cada fotograma
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  data-testid="admin-metric-frame-exec-time-value"
                  className="text-xl font-extrabold font-mono text-cyan-300"
                >
                  {performanceMonitorEnabled ? perfMetrics.frameExecutionTimeMs.toFixed(2) : '0.00'}{' '}
                  ms
                </span>
                <span className="text-[0.68rem] text-slate-400">Presupuesto 16.67 ms</span>
              </div>
            </div>

            {/* 3. Cantidad de naves activas */}
            <div
              data-testid="admin-metric-active-ships"
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 flex flex-col justify-between"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-400">
                3. Cantidad de naves activas
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  data-testid="admin-metric-active-ships-value"
                  className="text-xl font-extrabold font-mono text-sky-300"
                >
                  {performanceMonitorEnabled ? perfMetrics.activeShipsCount : 0}
                </span>
                <span className="text-[0.68rem] text-slate-400">
                  En movimiento: {performanceMonitorEnabled ? perfMetrics.movingShipsCount : 0}
                </span>
              </div>
            </div>

            {/* 4. Mensajes WebSocket recibidos por segundo */}
            <div
              data-testid="admin-metric-ws-received-per-sec"
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 flex flex-col justify-between"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-400">
                4. Mensajes WebSocket recibidos por segundo
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  data-testid="admin-metric-ws-received-per-sec-value"
                  className="text-xl font-extrabold font-mono text-amber-300"
                >
                  {performanceMonitorEnabled ? perfMetrics.wsMessagesReceivedPerSec : 0} msg/s
                </span>
                <span className="text-[0.68rem] text-slate-400">Entrada WS</span>
              </div>
            </div>

            {/* 5. Mensajes procesados por segundo */}
            <div
              data-testid="admin-metric-ws-processed-per-sec"
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 flex flex-col justify-between"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-400">
                5. Mensajes procesados por segundo
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  data-testid="admin-metric-ws-processed-per-sec-value"
                  className="text-xl font-extrabold font-mono text-indigo-300"
                >
                  {performanceMonitorEnabled ? perfMetrics.wsMessagesProcessedPerSec : 0} msg/s
                </span>
                <span className="text-[0.68rem] text-slate-400">Lotes procesados</span>
              </div>
            </div>

            {/* 6. Latencia de comunicación */}
            <div
              data-testid="admin-metric-comm-latency"
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 flex flex-col justify-between"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-400">
                6. Latencia de comunicación
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  data-testid="admin-metric-comm-latency-value"
                  className="text-xl font-extrabold font-mono text-teal-300"
                >
                  {performanceMonitorEnabled ? perfMetrics.communicationLatencyMs : 0} ms
                </span>
                <span className="text-[0.68rem] text-slate-400">RTT / Jitter Buffer</span>
              </div>
            </div>

            {/* 7. Tamaño de las colas de mensajes */}
            <div
              data-testid="admin-metric-queue-size"
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 flex flex-col justify-between"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-400">
                7. Tamaño de las colas de mensajes
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  data-testid="admin-metric-queue-size-value"
                  className="text-xl font-extrabold font-mono text-fuchsia-300"
                >
                  {performanceMonitorEnabled ? perfMetrics.messageQueueSize : 0}
                </span>
                <span className="text-[0.68rem] text-slate-400">Cola de lotes WS</span>
              </div>
            </div>

            {/* 8. Tiempo de procesamiento de movimientos */}
            <div
              data-testid="admin-metric-movement-proc-time"
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 flex flex-col justify-between"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-400">
                8. Tiempo de procesamiento de movimientos
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  data-testid="admin-metric-movement-proc-time-value"
                  className="text-xl font-extrabold font-mono text-yellow-300"
                >
                  {performanceMonitorEnabled
                    ? perfMetrics.movementProcessingTimeMs.toFixed(3)
                    : '0.000'}{' '}
                  ms
                </span>
                <span className="text-[0.68rem] text-slate-400">Cinemática + Interpolación</span>
              </div>
            </div>

            {/* 9. Tiempo de renderizado */}
            <div
              data-testid="admin-metric-rendering-time"
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 flex flex-col justify-between"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-400">
                9. Tiempo de renderizado
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  data-testid="admin-metric-rendering-time-value"
                  className="text-xl font-extrabold font-mono text-orange-300"
                >
                  {performanceMonitorEnabled ? perfMetrics.renderingTimeMs.toFixed(2) : '0.00'} ms
                </span>
                <span className="text-[0.68rem] text-slate-400">Canvas 2D / 2.5D</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sección Websocket2: Combates Fluidos y Sincronizados en Tiempo Real (Por Defecto Desactivado) */}
        {(() => {
          const combatAudit = getCombatCommunicationAuditReport();
          return (
            <div
              id="admin-section-websocket2"
              data-testid="admin-websocket2-section"
              className={`scroll-mt-16 rounded-2xl border p-5 shadow-xl space-y-4 transition ${
                websocket2Enabled
                  ? 'border-emerald-400 bg-slate-900/95 ring-1 ring-emerald-400/40'
                  : 'border-violet-500/40 bg-slate-900/90'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
                <div className="flex items-start gap-2.5">
                  <div
                    className={`p-2.5 rounded-xl border shrink-0 ${
                      websocket2Enabled
                        ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                        : 'bg-violet-500/15 border-violet-400/40 text-violet-300'
                    }`}
                  >
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                        Websocket2 · Combates Fluidos y Sincronizados en Tiempo Real
                      </h2>
                      <span
                        data-testid="admin-websocket2-status-badge"
                        className={`px-2 py-0.5 rounded text-[0.68rem] font-extrabold border ${
                          websocket2Enabled
                            ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                            : 'bg-slate-800 border-slate-600 text-slate-300'
                        }`}
                      >
                        {websocket2Enabled ? 'ACTIVO' : 'DESACTIVADO POR DEFECTO'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Elimina pausas momentáneas cuando varias naves se aglomeran y disparan
                      simultáneamente: procesa órdenes de ataque, disparos, impactos, daño, vida y
                      destrucción mediante lotes WebSocket sin bloquear el bucle de eventos de
                      Node.js ni el renderizado.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="admin-websocket2-toggle-btn"
                    disabled={savingBusy}
                    onClick={() => void handleToggleWebsocket2(!websocket2Enabled)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-extrabold transition cursor-pointer shadow-md ${
                      websocket2Enabled
                        ? 'border-emerald-300 bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        : 'border-violet-400/60 bg-violet-600 hover:bg-violet-500 text-white'
                    }`}
                  >
                    <span>Websocket2</span>
                    <span className="px-1.5 py-0.5 rounded bg-black/25 text-[0.66rem] font-mono">
                      {websocket2Enabled ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Resumen de los 3 Pilares de Websocket2 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
                  <div className="font-extrabold uppercase tracking-wider text-violet-300">
                    1. Auditar las Comunicaciones
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Operaciones auditadas: <strong className="text-white">{combatAudit.operations.length}</strong>.{' '}
                    Previo: órdenes HTTP bloqueantes (~45 ms) y persistencia síncrona por tic. Con{' '}
                    <strong className="text-emerald-300">Websocket2</strong>: 100% de eventos de
                    combate en tiempo real por WebSocket (&lt;1.5 ms/tic) con{' '}
                    <strong className="text-emerald-300">0 peticiones HTTP por disparo o impacto</strong>.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
                  <div className="font-extrabold uppercase tracking-wider text-cyan-300">
                    2. Optimizar el Combate con WebSocket
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Canal WebSocket directo (<code>ws:action</code> y <code>world:delta</code>) para:
                    Órdenes de ataque, Inicio de combate, Eventos de disparo, Impactos,
                    Actualización de vida, Daño recibido, Destrucción de naves y Sincronización
                    multijugador sin esperar respuestas HTTP.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
                  <div className="font-extrabold uppercase tracking-wider text-emerald-300">
                    3. Optimizar el Procesamiento
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Agrupación de eventos en lotes deduplicados, caché O(1) de diplomacia/estadísticas
                    por tic, persistencia diferida sin bloquear el Event Loop de Node.js, presupuesto
                    justo por aglomeración para no bloquear otros combates y cola visual controlada en
                    Canvas.
                  </p>
                </div>
              </div>

              {/* Tabla de Auditoría de Operaciones de Combate (HTTP vs WebSocket) */}
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/85">
                <table
                  data-testid="admin-websocket2-audit-table"
                  className="w-full text-left border-collapse text-[0.72rem]"
                >
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/90 text-slate-300 uppercase">
                      <th className="py-2 px-3 font-extrabold">Operación de Combate</th>
                      <th className="py-2 px-3 font-extrabold">Transporte</th>
                      <th className="py-2 px-3 font-extrabold">Múltiples Solicitudes</th>
                      <th className="py-2 px-3 font-extrabold">Espera Respuesta</th>
                      <th className="py-2 px-3 font-extrabold">Bloquea Eventos</th>
                      <th className="py-2 px-3 font-extrabold">Tiempo (Antes → Websocket2)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-200">
                    {combatAudit.operations.map((op) => (
                      <tr key={op.operationId} className="hover:bg-slate-900/50">
                        <td className="py-2 px-3 font-bold text-white">{op.label}</td>
                        <td className="py-2 px-3 font-mono">
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-bold">
                            {websocket2Enabled ? op.optimizedTransport : op.previousTransport}
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          {websocket2Enabled
                            ? 'No (Lote único por tic)'
                            : op.generatesMultipleRequests
                            ? 'Sí (Ráfagas)'
                            : 'No'}
                        </td>
                        <td className="py-2 px-3">
                          {websocket2Enabled
                            ? 'No (Asíncrono)'
                            : op.waitsForResponseBeforeContinuing
                            ? 'Sí (await)'
                            : 'No'}
                        </td>
                        <td className="py-2 px-3">
                          {websocket2Enabled
                            ? 'No (No bloqueante)'
                            : op.blocksOtherEventProcessing
                            ? 'Sí'
                            : 'No'}
                        </td>
                        <td className="py-2 px-3 font-mono text-emerald-300">
                          {op.estimatedDurationBeforeMs} ms →{' '}
                          <strong>{op.estimatedDurationOptimizedMs} ms</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* Sección websocket3: Arquitectura Multihilo con Web Workers (Por Defecto Deshabilitado) */}
        {(() => {
          const ws3Spec = getWebsocket3MultithreadArchitectureSpec();
          return (
            <div
              id="admin-section-websocket3"
              data-testid="admin-websocket3-section"
              className={`scroll-mt-16 rounded-2xl border p-5 shadow-xl space-y-4 transition ${
                websocket3Enabled
                  ? 'border-emerald-400 bg-slate-900/95 ring-1 ring-emerald-400/40'
                  : 'border-indigo-500/40 bg-slate-900/90'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
                <div className="flex items-start gap-2.5">
                  <div
                    className={`p-2.5 rounded-xl border shrink-0 ${
                      websocket3Enabled
                        ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                        : 'bg-indigo-500/15 border-indigo-400/40 text-indigo-300'
                    }`}
                  >
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                        websocket3 · Arquitectura Multihilo con Web Workers
                      </h2>
                      <span
                        data-testid="admin-websocket3-status-badge"
                        className={`px-2 py-0.5 rounded text-[0.68rem] font-extrabold border ${
                          websocket3Enabled
                            ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                            : 'bg-slate-800 border-slate-600 text-slate-300'
                        }`}
                      >
                        {websocket3Enabled ? 'ACTIVO' : 'DESHABILITADO POR DEFECTO'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Distribuye el trabajo en tiempo real utilizando Web Workers para evitar
                      sobrecargar el hilo principal durante batallas masivas con múltiples usuarios
                      y flotas disparando simultáneamente.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="admin-websocket3-toggle-btn"
                    disabled={savingBusy}
                    onClick={() => void handleToggleWebsocket3(!websocket3Enabled)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-extrabold transition cursor-pointer shadow-md ${
                      websocket3Enabled
                        ? 'border-emerald-300 bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        : 'border-indigo-400/60 bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    <span>websocket3</span>
                    <span className="px-1.5 py-0.5 rounded bg-black/25 text-[0.66rem] font-mono">
                      {websocket3Enabled ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
                  <div className="font-extrabold uppercase tracking-wider text-cyan-300">
                    {ws3Spec.mainThread.nameEs}
                  </div>
                  <ul className="text-slate-300 space-y-1 list-disc list-inside text-[0.72rem]">
                    {ws3Spec.mainThread.responsibilitiesEs.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
                  <div className="font-extrabold uppercase tracking-wider text-indigo-300">
                    {ws3Spec.worker1Communications.nameEs}
                  </div>
                  <ul className="text-slate-300 space-y-1 list-disc list-inside text-[0.72rem]">
                    {ws3Spec.worker1Communications.responsibilitiesEs.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
                  <div className="font-extrabold uppercase tracking-wider text-emerald-300">
                    {ws3Spec.worker2Simulation.nameEs}
                  </div>
                  <ul className="text-slate-300 space-y-1 list-disc list-inside text-[0.72rem]">
                    {ws3Spec.worker2Simulation.responsibilitiesEs.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1.5">
                  <div className="font-extrabold uppercase tracking-wider text-amber-300">
                    {ws3Spec.worker3Rendering.nameEs}
                  </div>
                  <ul className="text-slate-300 space-y-1 list-disc list-inside text-[0.72rem]">
                    {ws3Spec.worker3Rendering.responsibilitiesEs.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Sección arreglo disparos: Fluidez Real en las Batallas sin Pausas (Por Defecto Inactivo) */}
        <div
          id="admin-section-arreglo-disparos"
          data-testid="admin-arreglo-disparos-section"
          className={`scroll-mt-16 rounded-2xl border p-5 shadow-xl space-y-3 transition ${
            arregloDisparosEnabled
              ? 'border-emerald-400 bg-slate-900/95 ring-1 ring-emerald-400/40'
              : 'border-amber-500/40 bg-slate-900/90'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div
                className={`p-2.5 rounded-xl border shrink-0 ${
                  arregloDisparosEnabled
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                    : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                }`}
              >
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    arreglo disparos · Fluidez Real en las Batallas sin Pausas
                  </h2>
                  <span
                    data-testid="admin-arreglo-disparos-status-badge"
                    className={`px-2 py-0.5 rounded text-[0.68rem] font-extrabold border ${
                      arregloDisparosEnabled
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                        : 'bg-slate-800 border-slate-600 text-slate-300'
                    }`}
                  >
                    {arregloDisparosEnabled ? 'ACTIVO' : 'INACTIVO POR DEFECTO'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Soluciona exclusivamente la fluidez en las batallas cuando varios usuarios o
                  naves combaten simultáneamente, desincronizando ráfagas simultáneas y manteniendo
                  un buffer continuo de proyectiles en tiempo real para que los disparos y lo que
                  sucede no tengan pausas y se muestren exactamente según lo que está sucediendo.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="admin-arreglo-disparos-toggle-btn"
                disabled={savingBusy}
                onClick={() => void handleToggleArregloDisparos(!arregloDisparosEnabled)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-extrabold transition cursor-pointer shadow-md ${
                  arregloDisparosEnabled
                    ? 'border-emerald-300 bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'border-amber-400/60 bg-amber-600 hover:bg-amber-500 text-white'
                }`}
              >
                <span>arreglo disparos</span>
                <span className="px-1.5 py-0.5 rounded bg-black/25 text-[0.66rem] font-mono">
                  {arregloDisparosEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Sección Ráfagas disparos (Deshabilitado por defecto): Soluciona desaparición visual de disparos en batallas grupales/defensas y permite editar ráfagas, recarga e intervalo entre disparos por nave */}
        <div
          id="admin-section-rafagas-disparos"
          data-testid="admin-rafagas-disparos-section"
          className={`scroll-mt-16 rounded-2xl border p-5 shadow-xl space-y-5 transition ${
            rafagasDisparos.enabled
              ? 'border-emerald-400 bg-gradient-to-br from-slate-900/95 via-emerald-950/20 to-slate-900/95 ring-1 ring-emerald-400/40'
              : 'border-orange-500/45 bg-slate-900/92'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <div
                className={`p-2.5 rounded-xl border shrink-0 ${
                  rafagasDisparos.enabled
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                    : 'bg-orange-500/15 border-orange-400/40 text-orange-300'
                }`}
              >
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    Ráfagas disparos
                  </h2>
                  <span
                    data-testid="admin-rafagas-disparos-status-badge"
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      rafagasDisparos.enabled
                        ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-600 bg-slate-800/80 text-slate-300'
                    }`}
                  >
                    {rafagasDisparos.enabled ? 'ACTIVO' : 'DESHABILITADO POR DEFECTO'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                  Cuando está activo, soluciona el problema en batallas de{' '}
                  <strong className="text-orange-200">grupos de naves entre sí o contra defensas</strong>{' '}
                  donde los disparos dejaban de verse aunque seguían haciendo efecto (mediante pool visual
                  dedicado inmune a recortes y desfase de reloj + entrega completa sin descartes), y
                  permite configurar para cada nave la{' '}
                  <strong className="text-amber-300">cantidad de disparos por ráfaga</strong>,{' '}
                  <strong className="text-cyan-300">cada qué tiempo recarga</strong> para volver a
                  disparar y{' '}
                  <strong className="text-emerald-300">
                    cada qué tiempo sale un disparo después del otro
                  </strong>
                  .
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="admin-toggle-rafagas-disparos-btn"
                disabled={savingBusy}
                onClick={() => void handleToggleRafagasDisparos(!rafagasDisparos.enabled)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-extrabold transition cursor-pointer shadow-md disabled:opacity-50 ${
                  rafagasDisparos.enabled
                    ? 'border-emerald-300 bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'border-orange-400/60 bg-orange-600 hover:bg-orange-500 text-white'
                }`}
              >
                <span>Ráfagas disparos</span>
                <span className="px-1.5 py-0.5 rounded bg-black/25 text-[0.66rem] font-mono">
                  {rafagasDisparos.enabled ? 'ON' : 'OFF'}
                </span>
              </button>
              <button
                type="button"
                data-testid="admin-reset-rafagas-disparos-btn"
                disabled={savingBusy}
                onClick={() => void handleResetRafagasDisparosDefaults()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300 transition cursor-pointer disabled:opacity-50"
                title="Restaurar valores por defecto de ráfagas, recarga e intervalo entre disparos"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar por Defecto</span>
              </button>
              <button
                type="button"
                data-testid="admin-save-rafagas-disparos-btn"
                disabled={savingBusy}
                onClick={() => void handleSaveRafagasDisparos()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/70 bg-gradient-to-r from-orange-600 via-amber-600 to-emerald-600 hover:from-orange-500 hover:to-emerald-500 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Guardar y Aplicar</span>
              </button>
            </div>
          </div>

          {/* Cotejo: Disparos perceptibles y visibles a cualquier distancia (desactivado / sin cotejo por defecto) */}
          <label
            htmlFor="admin-rafagas-visible-any-distance-checkbox"
            data-testid="admin-rafagas-visible-any-distance-row"
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 cursor-pointer transition select-none ${
              rafagasDisparos.visibleAtAnyDistance
                ? 'border-cyan-400/70 bg-cyan-950/35 ring-1 ring-cyan-400/30'
                : 'border-slate-700/80 bg-slate-950/70 hover:border-slate-600'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                id="admin-rafagas-visible-any-distance-checkbox"
                type="checkbox"
                data-testid="admin-rafagas-visible-any-distance-checkbox"
                disabled={savingBusy}
                checked={Boolean(rafagasDisparos.visibleAtAnyDistance)}
                onChange={(e) => void handleToggleRafagasVisibleAtAnyDistance(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 accent-cyan-400 cursor-pointer shrink-0 disabled:opacity-50"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                    Ver disparos a cualquier distancia (según la distancia)
                  </span>
                  <span
                    data-testid="admin-rafagas-visible-any-distance-badge"
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      rafagasDisparos.visibleAtAnyDistance
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-600 bg-slate-800/80 text-slate-400'
                    }`}
                  >
                    {rafagasDisparos.visibleAtAnyDistance ? 'COTEJADO · ACTIVO' : 'SIN COTEJO (DESACTIVADO)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                  Al marcar este cotejo, todos los disparos, impactos y explosiones se perciben y
                  se pueden ver desde cualquier distancia o nivel de zoom, ajustando su tamaño y
                  claridad proporcionalmente según qué tan lejos o cerca se encuentre la cámara.
                </p>
              </div>
            </div>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {ADMIN_BURST_SHIP_KEYS.map((shipKey: AdminBurstShipKey) => {
              const profile = rafagasDisparos.ships[shipKey];
              const isPirate = shipKey === 'pirate';
              const shipLabel = isPirate
                ? 'Naves Piratas'
                : SHIP_CATALOG[shipKey]?.name || shipKey;
              const shipRole = isPirate
                ? 'Cañones de plasma pirata'
                : SHIP_CATALOG[shipKey]?.weaponName || 'Armamento de combate';
              const accentColor = isPirate
                ? '#fb923c'
                : SHIP_CATALOG[shipKey]?.primaryColor || '#38bdf8';
              const totalBurstSpanMs =
                Math.max(0, profile.shotsPerBurst - 1) * profile.shotIntervalMs;
              return (
                <div
                  key={shipKey}
                  data-testid={`admin-rafagas-ship-card-${shipKey}`}
                  className="rounded-xl border border-slate-700/80 bg-slate-950/75 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: accentColor }}
                      />
                      <div className="min-w-0">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-white truncate">
                          {shipLabel}
                        </h3>
                        <p className="text-[10px] text-slate-400 truncate">{shipRole}</p>
                      </div>
                    </div>
                    <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-mono text-amber-300 shrink-0">
                      {profile.shotsPerBurst}x / {(profile.reloadTimeMs / 1000).toFixed(1)}s
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">
                        Cantidad de disparos por ráfaga
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={25}
                        step={1}
                        data-testid={`admin-rafagas-shots-${shipKey}`}
                        value={profile.shotsPerBurst}
                        onChange={(e) => {
                          const val = Math.max(
                            1,
                            Math.min(25, Math.round(Number(e.target.value) || 1))
                          );
                          setRafagasDisparos((prev) => ({
                            ...prev,
                            ships: {
                              ...prev.ships,
                              [shipKey]: {
                                ...prev.ships[shipKey],
                                shotsPerBurst: val,
                              },
                            },
                          }));
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-300 mb-1">
                          Recarga (segundos)
                        </label>
                        <input
                          type="number"
                          min={0.2}
                          max={30}
                          step={0.1}
                          data-testid={`admin-rafagas-reload-${shipKey}`}
                          value={Number((profile.reloadTimeMs / 1000).toFixed(2))}
                          onChange={(e) => {
                            const sec = Math.max(
                              0.2,
                              Math.min(30, Number(e.target.value) || 0.2)
                            );
                            setRafagasDisparos((prev) => ({
                              ...prev,
                              ships: {
                                ...prev.ships,
                                [shipKey]: {
                                  ...prev.ships[shipKey],
                                  reloadTimeMs: Math.round(sec * 1000),
                                },
                              },
                            }));
                          }}
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono font-bold text-white focus:border-cyan-400 focus:outline-none"
                        />
                        <span className="block text-[10px] text-slate-400 mt-0.5">
                          {profile.reloadTimeMs} ms para recargar
                        </span>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-300 mb-1">
                          Entre disparos (ms)
                        </label>
                        <input
                          type="number"
                          min={50}
                          max={3000}
                          step={10}
                          data-testid={`admin-rafagas-interval-${shipKey}`}
                          value={profile.shotIntervalMs}
                          onChange={(e) => {
                            const ms = Math.max(
                              50,
                              Math.min(3000, Math.round(Number(e.target.value) || 50))
                            );
                            setRafagasDisparos((prev) => ({
                              ...prev,
                              ships: {
                                ...prev.ships,
                                [shipKey]: {
                                  ...prev.ships[shipKey],
                                  shotIntervalMs: ms,
                                },
                              },
                            }));
                          }}
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono font-bold text-white focus:border-emerald-400 focus:outline-none"
                        />
                        <span className="block text-[10px] text-slate-400 mt-0.5">
                          {(profile.shotIntervalMs / 1000).toFixed(2)} s por disparo
                        </span>
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-[10px] text-slate-300">
                      Ráfaga: <strong className="text-amber-300">{profile.shotsPerBurst}</strong>{' '}
                      disparos en{' '}
                      <strong className="text-emerald-300">
                        {(totalBurstSpanMs / 1000).toFixed(2)}s
                      </strong>{' '}
                      · Recarga:{' '}
                      <strong className="text-cyan-300">
                        {(profile.reloadTimeMs / 1000).toFixed(2)}s
                      </strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sección Configuración HTTPS (Desactivado por defecto): Combinación optimizada WebSocket + HTTPS + Nginx + Limpieza automática de memoria sin pausas en combates */}
        <div
          id="admin-section-https-config"
          data-testid="admin-https-config-section"
          className={`scroll-mt-16 rounded-2xl border p-5 shadow-xl space-y-5 transition ${
            httpsConfig.enabled
              ? 'border-emerald-400 bg-gradient-to-br from-slate-900/95 via-sky-950/25 to-slate-900/95 ring-1 ring-emerald-400/40'
              : 'border-sky-500/45 bg-slate-900/92'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <div
                className={`p-2.5 rounded-xl border shrink-0 ${
                  httpsConfig.enabled
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                    : 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                }`}
              >
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    Configuración HTTPS
                  </h2>
                  <span
                    data-testid="admin-https-config-status-badge"
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      httpsConfig.enabled
                        ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-600 bg-slate-800/80 text-slate-300'
                    }`}
                  >
                    {httpsConfig.enabled ? 'ACTIVO' : 'DESACTIVADO POR DEFECTO'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                  Optimización combinada de{' '}
                  <strong className="text-sky-300">WebSocket (WSS) + HTTPS + Nginx</strong> para
                  eliminar lag, micro-pausas y disparos invisibles al acceder por dominio HTTPS en
                  un VPS: aplica cabeceras anti-buffering (<code className="text-cyan-300">X-Accel-Buffering: no</code>),
                  keep-alive sincronizado con Nginx, coalescencia de ráfagas TLS sin perder disparos,
                  diferimiento de escritura pesada a disco durante batallas y{' '}
                  <strong className="text-emerald-300">
                    limpieza automática de memoria y cachés en tiempo real
                  </strong>{' '}
                  sin interrumpir la jugabilidad.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="admin-toggle-https-config-btn"
                disabled={savingBusy}
                onClick={() => void handleToggleHttpsConfig(!httpsConfig.enabled)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-extrabold transition cursor-pointer shadow-md disabled:opacity-50 ${
                  httpsConfig.enabled
                    ? 'border-emerald-300 bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'border-sky-400/60 bg-sky-600 hover:bg-sky-500 text-white'
                }`}
              >
                <span>Configuración HTTPS</span>
                <span className="px-1.5 py-0.5 rounded bg-black/25 text-[0.66rem] font-mono">
                  {httpsConfig.enabled ? 'ON' : 'OFF'}
                </span>
              </button>
              <button
                type="button"
                data-testid="admin-https-cleanup-now-btn"
                disabled={httpsCleanupBusy}
                onClick={() => void handleRunHttpsCleanupNow()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/60 bg-cyan-950/75 hover:bg-cyan-900/80 px-3 py-2 text-xs font-bold text-cyan-200 transition cursor-pointer disabled:opacity-50"
                title="Liberar ahora mismo entradas obsoletas de memoria y cachés sin afectar partidas activas"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${httpsCleanupBusy ? 'animate-spin' : ''}`} />
                <span>Limpiar memoria ahora</span>
              </button>
              <button
                type="button"
                data-testid="admin-reset-https-config-btn"
                disabled={savingBusy}
                onClick={() => void handleResetHttpsConfigDefaults()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300 transition cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Valores recomendados</span>
              </button>
              <button
                type="button"
                data-testid="admin-save-https-config-btn"
                disabled={savingBusy}
                onClick={() => void handleSaveHttpsConfig()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/70 bg-gradient-to-r from-sky-600 via-cyan-600 to-emerald-600 hover:from-sky-500 hover:to-emerald-500 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Guardar y Aplicar</span>
              </button>
            </div>
          </div>

          {/* Diagnóstico en vivo del servidor HTTPS / Nginx / Memoria */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300 inline-flex items-center gap-1.5">
                <Network className="w-3.5 h-3.5" />
                Estado en vivo · WebSocket + HTTPS + Nginx + Memoria VPS
              </span>
              <button
                type="button"
                onClick={() => void handleRefreshHttpsDiagnostics()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1 text-[10px] font-bold text-slate-300 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Actualizar estado
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-[11px]">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <div className="text-[10px] text-slate-400">Protocolo / Proxy</div>
                <div className="font-mono font-bold text-white mt-0.5">
                  {(httpsDiagnostics?.detectedProtocol || 'http').toUpperCase()} ·{' '}
                  <span className={httpsDiagnostics?.nginxProxyDetected ? 'text-emerald-300' : 'text-amber-300'}>
                    {httpsDiagnostics?.nginxProxyDetected ? 'Nginx OK' : 'Directo'}
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <div className="text-[10px] text-slate-400">Memoria Node (Heap/RSS)</div>
                <div className="font-mono font-bold text-cyan-300 mt-0.5">
                  {httpsDiagnostics ? `${httpsDiagnostics.serverHeapUsedMb} / ${httpsDiagnostics.serverRssMb} MB` : '—'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <div className="text-[10px] text-slate-400">Clientes WSS / SSE</div>
                <div className="font-mono font-bold text-emerald-300 mt-0.5">
                  {httpsDiagnostics ? `${httpsDiagnostics.activeWsClients} WS / ${httpsDiagnostics.activeSseClients} SSE` : '—'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <div className="text-[10px] text-slate-400">Limpiezas ejecutadas</div>
                <div className="font-mono font-bold text-white mt-0.5">
                  {httpsDiagnostics ? `${httpsDiagnostics.totalCleanupsRun} ciclos` : '0 ciclos'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <div className="text-[10px] text-slate-400">Registros liberados</div>
                <div className="font-mono font-bold text-emerald-300 mt-0.5">
                  {httpsDiagnostics ? `${httpsDiagnostics.totalFreedEntries} total` : '0 total'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <div className="text-[10px] text-slate-400">Pausas disco evitadas</div>
                <div className="font-mono font-bold text-amber-300 mt-0.5">
                  {httpsDiagnostics ? `${httpsDiagnostics.deferredDiskFlushesCount}` : '0'}
                </div>
              </div>
            </div>
          </div>

          {/* Parámetros editables de WebSocket + HTTPS + Nginx + Limpieza */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Dominio HTTPS (para Nginx)
              </label>
              <input
                type="text"
                data-testid="admin-https-domain-input"
                placeholder="juego.tudominio.com"
                value={httpsConfig.domain}
                onChange={(e) =>
                  setHttpsConfig((prev) => ({ ...prev, domain: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono text-white focus:border-sky-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400 mt-1">
                Se usa para generar tu archivo Nginx listo para copiar.
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Puerto interno del servidor Node.js
              </label>
              <input
                type="number"
                min={80}
                max={65535}
                step={1}
                data-testid="admin-https-port-input"
                value={httpsConfig.internalPort}
                onChange={(e) =>
                  setHttpsConfig((prev) => ({
                    ...prev,
                    internalPort: Math.max(80, Math.min(65535, Math.round(Number(e.target.value) || 3000))),
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-sky-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400 mt-1">
                Por defecto 3000 (upstream local detrás de Nginx).
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Keep-Alive WebSocket anti-corte Nginx (seg)
              </label>
              <input
                type="number"
                min={5}
                max={45}
                step={1}
                data-testid="admin-https-keepalive-input"
                value={httpsConfig.wsKeepaliveIntervalSec}
                onChange={(e) =>
                  setHttpsConfig((prev) => ({
                    ...prev,
                    wsKeepaliveIntervalSec: Math.max(5, Math.min(45, Math.round(Number(e.target.value) || 12))),
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-cyan-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400 mt-1">
                Mantiene vivo el túnel WSS a través de Nginx (recomendado: 12s).
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Umbral anti-saturación buffer WSS (KB)
              </label>
              <input
                type="number"
                min={64}
                max={1024}
                step={16}
                data-testid="admin-https-backpressure-input"
                value={httpsConfig.wsBackpressureThresholdKb}
                onChange={(e) =>
                  setHttpsConfig((prev) => ({
                    ...prev,
                    wsBackpressureThresholdKb: Math.max(64, Math.min(1024, Math.round(Number(e.target.value) || 160))),
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-amber-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400 mt-1">
                Evita que TLS acumule segundos de cola de lag (recomendado: 160 KB).
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Intervalo snapshot completo (seg)
              </label>
              <input
                type="number"
                min={15}
                max={120}
                step={5}
                data-testid="admin-https-fullsync-input"
                value={httpsConfig.fullSyncIntervalSec}
                onChange={(e) =>
                  setHttpsConfig((prev) => ({
                    ...prev,
                    fullSyncIntervalSec: Math.max(15, Math.min(120, Math.round(Number(e.target.value) || 45))),
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-emerald-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400 mt-1">
                Reduce paquetes gigantes sobre HTTPS/TLS (recomendado: 45s).
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Frecuencia limpieza automática de memoria (seg)
              </label>
              <input
                type="number"
                min={2}
                max={60}
                step={1}
                data-testid="admin-https-cleanup-interval-input"
                value={httpsConfig.memoryCleanupIntervalSec}
                onChange={(e) =>
                  setHttpsConfig((prev) => ({
                    ...prev,
                    memoryCleanupIntervalSec: Math.max(2, Math.min(60, Math.round(Number(e.target.value) || 5))),
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-emerald-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400 mt-1">
                Libera cachés obsoletos en servidor y cliente cada N seg (recomendado: 5s).
              </span>
            </div>
          </div>

          {/* Checkboxes de protecciones en tiempo real */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/75 p-3 cursor-pointer">
              <input
                type="checkbox"
                data-testid="admin-https-antibuffering-checkbox"
                checked={httpsConfig.nginxAntiBufferingEnabled}
                onChange={(e) =>
                  setHttpsConfig((prev) => ({
                    ...prev,
                    nginxAntiBufferingEnabled: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-sky-400 cursor-pointer shrink-0"
              />
              <div>
                <div className="text-xs font-bold text-white">Nginx Anti-Buffering + KeepAlive</div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Emite <code className="text-cyan-300">X-Accel-Buffering: no</code> y alinea timeouts HTTP a 65s para evitar cortes del proxy.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/75 p-3 cursor-pointer">
              <input
                type="checkbox"
                data-testid="admin-https-autocleanup-checkbox"
                checked={httpsConfig.autoMemoryCleanupEnabled}
                onChange={(e) =>
                  setHttpsConfig((prev) => ({
                    ...prev,
                    autoMemoryCleanupEnabled: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-emerald-400 cursor-pointer shrink-0"
              />
              <div>
                <div className="text-xs font-bold text-white">Limpieza automática en tiempo real</div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Purga cachés de naves destruidas, efectos expirados y sockets muertos en servidor y navegador sin tocar combates en curso.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/75 p-3 cursor-pointer">
              <input
                type="checkbox"
                data-testid="admin-https-defer-disk-checkbox"
                checked={httpsConfig.deferDiskFlushDuringCombat}
                onChange={(e) =>
                  setHttpsConfig((prev) => ({
                    ...prev,
                    deferDiskFlushDuringCombat: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-amber-400 cursor-pointer shrink-0"
              />
              <div>
                <div className="text-xs font-bold text-white">Evitar pausas de disco en combate</div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Difiere temporalmente el guardado cifrado pesado durante ráfagas activas para que los ticks del VPS no se congelen.
                </div>
              </div>
            </label>
          </div>

          {/* Bloque Nginx listo para copiar en el VPS */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                  Bloque Nginx optimizado para HTTPS + WebSocket (/ws) + Zero-Lag
                </div>
                <div className="text-[10px] text-slate-400">
                  Aplica esta configuración en tu VPS (Nginx) junto con el botón activo para eliminar buffering y pausas por proxy TLS.
                </div>
              </div>
              <button
                type="button"
                data-testid="admin-https-copy-nginx-btn"
                onClick={() => void handleCopyNginxConfig()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-900/50 hover:bg-sky-800/70 px-3 py-1.5 text-[11px] font-bold text-sky-100 cursor-pointer transition"
              >
                {httpsNginxCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar configuración Nginx</span>
                  </>
                )}
              </button>
            </div>
            <pre
              data-testid="admin-https-nginx-preview"
              className="max-h-56 overflow-auto rounded-lg border border-slate-800 bg-black/60 p-3 text-[10px] font-mono leading-relaxed text-emerald-200 whitespace-pre"
            >
              {generateOptimizedNginxHttpsConfig(httpsConfig)}
            </pre>
          </div>
        </div>

        {/* Segmento Modo Guerra del Juego (Por Defecto Desactivado) */}
        <div
          id="admin-section-war-mode"
          data-testid="admin-war-mode-section"
          className={`scroll-mt-16 rounded-2xl border p-5 shadow-xl space-y-4 transition ${
            warModeConfig.enabled
              ? 'border-rose-400 bg-slate-900/95 ring-1 ring-rose-400/40'
              : 'border-rose-500/40 bg-slate-900/90'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div
                className={`p-2.5 rounded-xl border shrink-0 ${
                  warModeConfig.enabled
                    ? 'bg-rose-500/20 border-rose-400/60 text-rose-300'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                }`}
              >
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    Modo Guerra del Juego · Salas de Batalla Aisladas (Hasta 3 vs 3) y Vista Superior 0.14x
                  </h2>
                  <span
                    data-testid="admin-war-mode-status-badge"
                    className={`px-2 py-0.5 rounded text-[0.68rem] font-extrabold border ${
                      warModeConfig.enabled
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                        : 'bg-slate-800 border-slate-600 text-slate-300'
                    }`}
                  >
                    {warModeConfig.enabled ? 'ACTIVO' : 'DESACTIVADO POR DEFECTO'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-4xl leading-relaxed">
                  Cuando está activado, al pulsar el botón <strong className="text-rose-200">Atacar</strong> se envía alerta urgente al comandante objetivo y a los miembros de su clan, abriendo una <strong className="text-amber-200">Sala de Batalla aislada</strong> donde el atacante aparece con <strong className="text-cyan-200">Poder Luminoso a {warModeConfig.attackerSpawnDistanceU.toLocaleString()} u</strong> de su objetivo con toda su base, defensas y naves. Entre ellos solo se ven y procesan quienes participan en esa batalla (navegación hasta <strong className="text-cyan-200">{warModeConfig.arenaNavigationMarginU.toLocaleString()} u</strong> alrededor del escenario), descargando por completo al servidor y a los jugadores de cargar toda la zona.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="admin-save-war-mode-config-btn"
                disabled={savingBusy}
                onClick={() =>
                  void handleSaveWarModeConfig(
                    warModeConfig,
                    'Parámetros de Modo Guerra y Sala de Batalla guardados y aplicados en tiempo real.'
                  )
                }
                className="rounded-xl border border-amber-400/70 bg-amber-500/20 hover:bg-amber-500/30 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider text-amber-200 transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Guardar Parámetros</span>
              </button>
              <button
                type="button"
                data-testid="admin-reset-war-mode-defaults-btn"
                disabled={savingBusy}
                onClick={() => {
                  const defaults = createDefaultAdminWarModeConfig(warModeConfig.enabled);
                  setWarModeConfig(defaults);
                  void handleSaveWarModeConfig(
                    defaults,
                    'Valores por defecto del Modo Guerra restaurados y guardados.'
                  );
                }}
                className="rounded-xl border border-slate-600 bg-slate-800/80 hover:bg-slate-700/80 px-3 py-2 text-xs font-bold text-slate-200 transition cursor-pointer"
              >
                Restaurar Defecto
              </button>
              <button
                type="button"
                data-testid="admin-toggle-war-mode-btn"
                disabled={savingBusy}
                onClick={() => void handleToggleWarModeConfig(!warModeConfig.enabled)}
                className={`rounded-xl border px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer inline-flex items-center gap-2 ${
                  warModeConfig.enabled
                    ? 'border-emerald-300 bg-emerald-600/35 hover:bg-emerald-600/45 text-emerald-100 shadow-lg'
                    : 'border-rose-500/50 bg-rose-950/70 hover:bg-rose-900/70 text-rose-100'
                }`}
              >
                <span>{warModeConfig.enabled ? 'Modo Guerra: ON' : 'Modo Guerra: OFF'}</span>
              </button>
            </div>
          </div>

          {/* Formulario editable de todos los parámetros del Modo Batalla / Modo Guerra */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-rose-500/30 bg-slate-950/85 p-4 text-xs">
            <label className="space-y-1">
              <span className="block font-extrabold text-amber-200">
                Distancia Base Atacante (u)
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-attacker-distance-input"
                min={1200}
                max={40000}
                step={100}
                value={warModeConfig.attackerSpawnDistanceU}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    attackerSpawnDistanceU: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-amber-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                Distancia a la que aparece el atacante frente al defensor (defecto: 7,000 u).
              </span>
            </label>

            <label className="space-y-1">
              <span className="block font-extrabold text-rose-200">
                Distancia Bases Aliadas (u)
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-ally-distance-input"
                min={250}
                max={15000}
                step={50}
                value={warModeConfig.allySpawnDistanceU}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    allySpawnDistanceU: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-rose-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                Distancia a la que aparece un aliado de clan junto a su líder (defecto: 700 u).
              </span>
            </label>

            <label className="space-y-1">
              <span className="block font-extrabold text-cyan-200">
                Radio Perímetro Escenario Batalla (u)
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-arena-margin-input"
                min={500}
                max={25000}
                step={100}
                value={warModeConfig.arenaNavigationMarginU}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    arenaNavigationMarginU: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-cyan-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                Límite navegable alrededor del escenario de batalla (defecto: 2,000 u).
              </span>
            </label>

            <label className="space-y-1">
              <span className="block font-extrabold text-emerald-200">
                Perímetro Naves Fuera de Batalla (u)
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-ship-perimeter-input"
                min={400}
                max={40000}
                step={100}
                value={warModeConfig.outsideBattleShipPerimeterRadiusU}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    outsideBattleShipPerimeterRadiusU: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-emerald-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                Si no estás en batalla, las naves no pueden pasar de este perímetro (defecto: 2,000 u).
              </span>
            </label>

            <label className="space-y-1">
              <span className="block font-extrabold text-fuchsia-200">
                Radio Máx. Atomic Plasma en Batalla (u)
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-atomic-radius-input"
                min={500}
                max={30000}
                step={250}
                value={warModeConfig.battleAtomicPlasmaMaxRadiusU}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    battleAtomicPlasmaMaxRadiusU: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-fuchsia-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                Alcance máximo alrededor de un disparo Atomic Plasma en batalla (defecto: 5,000 u).
              </span>
            </label>

            <label className="space-y-1">
              <span className="block font-extrabold text-sky-200">
                Radio Zoom 1.00x en Propia Base (u)
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-home-zoom-radius-input"
                min={400}
                max={25000}
                step={100}
                value={warModeConfig.homeBaseZoomRadiusU}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    homeBaseZoomRadiusU: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-sky-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                Área alrededor de la propia base con zoom completo 1.00x (defecto: 2,000 u).
              </span>
            </label>

            <label className="space-y-1">
              <span className="block font-extrabold text-amber-200">
                Máx. Jugadores por Bando
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-max-players-input"
                min={1}
                max={5}
                step={1}
                value={warModeConfig.maxPlayersPerSide}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    maxPlayersPerSide: Number(e.target.value) || 1,
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-amber-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                Cantidad máxima por bando en la sala de batalla (defecto: 3 vs 3).
              </span>
            </label>

            <label className="space-y-1">
              <span className="block font-extrabold text-cyan-200">
                Zoom Máximo Vista Aérea (x)
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-outside-zoom-input"
                min={0.05}
                max={1.0}
                step={0.01}
                value={warModeConfig.outsideBattleMaxZoom}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    outsideBattleMaxZoom: Number(e.target.value) || 0.14,
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-cyan-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                Zoom aéreo máximo en el resto del mapa fuera de batalla (defecto: 0.14x).
              </span>
            </label>

            <label className="space-y-1">
              <span className="block font-extrabold text-sky-200">
                Zoom Máximo al Aparecer Titanus (x)
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-titanus-zoom-input"
                min={0.14}
                max={1.0}
                step={0.05}
                value={warModeConfig.titanusActiveMaxZoom}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    titanusActiveMaxZoom: Number(e.target.value) || 0.8,
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-sky-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                Zoom máximo y movimiento libre en todo el mapa cuando aparece Titanus (defecto: 0.80x).
              </span>
            </label>

            <label className="space-y-1">
              <span className="block font-extrabold text-amber-200">
                Costo Retiro Contrincante Principal (BLOCK)
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-leader-withdraw-blocks-input"
                min={0}
                max={1000000}
                step={50}
                value={warModeConfig.leaderWithdrawCostBlocks}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    leaderWithdrawCostBlocks: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-amber-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                BLOCK que paga uno de los primeros contrincantes al aceptarse su retiro (más al rival inicial; defecto: 500).
              </span>
            </label>

            <label className="space-y-1">
              <span className="block font-extrabold text-rose-200">
                Costo Retiro Aliado Adicional (BLOCK)
              </span>
              <input
                type="number"
                data-testid="admin-war-mode-ally-withdraw-blocks-input"
                min={0}
                max={1000000}
                step={50}
                value={warModeConfig.allyWithdrawCostBlocks}
                onChange={(e) =>
                  setWarModeConfig((prev) => ({
                    ...prev,
                    allyWithdrawCostBlocks: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white focus:border-rose-400 focus:outline-none"
              />
              <span className="block text-[10px] text-slate-400">
                BLOCK que paga un aliado al retirarse sin aprobación, repartido equitativamente entre rivales (defecto: 250).
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-1.5">
              <div className="font-extrabold text-amber-300 uppercase tracking-wide">
                1. Sala de Batalla a {warModeConfig.attackerSpawnDistanceU.toLocaleString()} u y Titanus ({warModeConfig.titanusActiveMaxZoom.toFixed(2)}x)
              </div>
              <p className="text-slate-300 leading-relaxed">
                Al pulsar <strong>Atacar</strong>, el atacante aparece con Poder Luminoso a <strong>{warModeConfig.attackerSpawnDistanceU.toLocaleString()} u</strong> del defensor. Cuando aparece <strong>Titanus</strong>, todos son amigos, pueden moverse libremente por el mapa y acercarse hasta <strong>{warModeConfig.titanusActiveMaxZoom.toFixed(2)}x</strong> para atacarlo.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-1.5">
              <div className="font-extrabold text-rose-300 uppercase tracking-wide">
                2. Retiro con Visto Bueno ({warModeConfig.leaderWithdrawCostBlocks.toLocaleString()} BLOCK) y Aliados ({warModeConfig.allyWithdrawCostBlocks.toLocaleString()} BLOCK)
              </div>
              <p className="text-slate-300 leading-relaxed">
                Si uno de los primeros contrincantes pulsa <strong>Retirarse</strong>, envía alerta a la derecha a su rival sin detener la batalla y al aceptarse paga <strong>{warModeConfig.leaderWithdrawCostBlocks.toLocaleString()} BLOCK</strong> (mayor parte al rival inicial). Los aliados pueden retirarse sin visto bueno pagando <strong>{warModeConfig.allyWithdrawCostBlocks.toLocaleString()} BLOCK</strong> equitativos a sus adversarios.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-1.5">
              <div className="font-extrabold text-cyan-300 uppercase tracking-wide">
                3. Perímetro {warModeConfig.outsideBattleShipPerimeterRadiusU.toLocaleString()} u, Atomic Plasma {warModeConfig.battleAtomicPlasmaMaxRadiusU.toLocaleString()} u y Bless / Bless 2
              </div>
              <p className="text-slate-300 leading-relaxed">
                Fuera de batalla (sin Titanus) las naves respetan el perímetro de <strong>{warModeConfig.outsideBattleShipPerimeterRadiusU.toLocaleString()} u</strong> y ven a <strong>Bless y Bless 2</strong> tal y como son. Quienes estén en batalla no las ven en el mapa pero sí reciben beneficios, pueden interactuar con Bless y cerrar la ventanita derecha.
              </p>
            </div>
          </div>
        </div>

        {/* Sección Estadísticas de Defensas y Naves de Guerra: Poder, Velocidad, Vida, Radio, Cadencia, Movimiento en Batalla (-65%) y Distancia Standoff */}
        <div
          id="admin-section-unit-stats"
          data-testid="admin-unit-stats-section"
          className="scroll-mt-16 rounded-2xl border border-amber-500/45 bg-slate-900/95 p-5 shadow-xl space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="p-2.5 rounded-xl border bg-amber-500/15 border-amber-400/50 text-amber-300 shrink-0">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-extrabold text-white tracking-wide">
                    Estadísticas de Defensas y Naves de Guerra (Poder, Velocidad, Vida, Radio y Movimiento en Batalla)
                  </h2>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border bg-amber-500/20 text-amber-200 border-amber-400/60">
                    GUARDADO Y APLICACIÓN EN VIVO
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-4xl leading-relaxed">
                  Edita y guarda el <strong className="text-amber-200">Poder, Velocidad, Vida, Radio de Ataque, Evasión, Puntería y Cadencia</strong> de todas las <strong className="text-sky-200">Naves de Guerra</strong> y <strong className="text-emerald-200">Defensas</strong> (con la vida de las defensas Nivel 1 reducida un 70% y su poder un 40%, y el radio de las naves ampliado un +25% por defecto), así como la reducción del <strong className="text-cyan-200">movimiento de las naves en batalla (-65%)</strong> y la <strong className="text-cyan-200">distancia mínima al objetivo dentro de su radio ({unitStatsConfig.shipStandoffRangePercent}%)</strong> para que no se acerquen tanto ni disturben los disparos.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="admin-unit-stats-save-btn"
                disabled={savingBusy}
                onClick={() =>
                  void handleSaveUnitStatsConfig(
                    unitStatsConfig,
                    'Estadísticas de Defensas y Naves de Guerra guardadas y aplicadas inmediatamente en todas las unidades del juego.'
                  )
                }
                className="rounded-xl px-4 py-2.5 text-xs font-extrabold border border-amber-300 bg-amber-600/35 hover:bg-amber-600/50 text-amber-100 transition cursor-pointer inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>Guardar y Aplicar Estadísticas</span>
              </button>
              <button
                type="button"
                data-testid="admin-unit-stats-reset-btn"
                disabled={savingBusy}
                onClick={() => {
                  const defaults = createDefaultAdminUnitStatsConfig();
                  setUnitStatsConfig(defaults);
                  void handleSaveUnitStatsConfig(
                    defaults,
                    'Estadísticas de Defensas y Naves de Guerra restauradas a sus valores oficiales (Defensas Nv.1: -70% Vida / -40% Poder · Naves: +25% Radio / -65% Movimiento en Batalla / 85% Distancia Standoff).'
                  );
                }}
                className="rounded-xl px-3.5 py-2.5 text-xs font-bold border border-slate-700 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 transition cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar por Defecto</span>
              </button>
            </div>
          </div>

          {/* 1. Parámetros Tácticos de Movimiento en Batalla, Radio y Distancia Standoff */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-cyan-500/35 bg-slate-950/85 p-3.5 space-y-1.5">
              <label className="block text-[11px] font-extrabold text-cyan-300 uppercase tracking-wide">
                Reducción de Movimiento en Batalla (%)
              </label>
              <input
                type="number"
                data-testid="admin-unit-stats-movement-reduction-input"
                min={0}
                max={95}
                step={1}
                value={unitStatsConfig.battleMovementReductionPercent}
                onChange={(e) =>
                  setUnitStatsConfig((prev) => ({
                    ...prev,
                    battleMovementReductionPercent: Math.max(
                      0,
                      Math.min(95, Math.round(Number(e.target.value) || 0))
                    ),
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-extrabold text-white focus:border-cyan-400 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400">
                Menos movimiento lateral/oscilación durante el combate para no disturbar los disparos (por defecto: <strong>65% menos</strong>).
              </p>
            </div>

            <div className="rounded-xl border border-sky-500/35 bg-slate-950/85 p-3.5 space-y-1.5">
              <label className="block text-[11px] font-extrabold text-sky-300 uppercase tracking-wide">
                Ampliación de Radio de Naves (%)
              </label>
              <input
                type="number"
                data-testid="admin-unit-stats-range-bonus-input"
                min={0}
                max={200}
                step={1}
                value={unitStatsConfig.shipAttackRangeBonusPercent}
                onChange={(e) =>
                  setUnitStatsConfig((prev) => ({
                    ...prev,
                    shipAttackRangeBonusPercent: Math.max(
                      0,
                      Math.min(200, Math.round(Number(e.target.value) || 0))
                    ),
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-extrabold text-white focus:border-sky-400 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400">
                Porcentaje de ampliación aplicado al radio base de las naves de guerra (por defecto: <strong>+25% más</strong>).
              </p>
            </div>

            <div className="rounded-xl border border-amber-500/35 bg-slate-950/85 p-3.5 space-y-1.5">
              <label className="block text-[11px] font-extrabold text-amber-300 uppercase tracking-wide">
                Distancia Mínima al Objetivo dentro del Radio (%)
              </label>
              <input
                type="number"
                data-testid="admin-unit-stats-standoff-percent-input"
                min={35}
                max={98}
                step={1}
                value={unitStatsConfig.shipStandoffRangePercent}
                onChange={(e) =>
                  setUnitStatsConfig((prev) => ({
                    ...prev,
                    shipStandoffRangePercent: Math.max(
                      35,
                      Math.min(98, Math.round(Number(e.target.value) || 35))
                    ),
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-extrabold text-white focus:border-amber-400 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400">
                Evita que las naves se acerquen demasiado al objetivo que van a destruir mientras estén dentro de su radio (por defecto: <strong>85%</strong> de su radio).
              </p>
            </div>
          </div>

          {/* 2. Tabla Editable de Naves de Guerra */}
          <div className="rounded-xl border border-sky-500/35 bg-slate-950/85 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                Naves de Guerra — Poder, Velocidad, Vida, Radio de Ataque (+25%), Evasión y Puntería (Nivel 1 Base)
              </h3>
              <span className="text-[11px] text-slate-400">
                Los niveles superiores escalan automáticamente (+25% por nivel sobre estos valores base)
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
              {ADMIN_WARSHIP_TYPE_KEYS.map((shipKey: WarshipTypeId) => {
                const spec = SHIP_CATALOG[shipKey];
                const st = unitStatsConfig.warships[shipKey];
                return (
                  <div
                    key={shipKey}
                    data-testid={`admin-warship-stats-card-${shipKey}`}
                    className="rounded-xl border border-slate-800 bg-slate-900/90 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
                      <span className="text-xs font-black text-white">{spec.name}</span>
                      <span className="text-[10px] font-mono text-sky-300">{shipKey}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <label className="block text-slate-400 font-bold mb-0.5">Vida (HP)</label>
                        <input
                          type="number"
                          data-testid={`admin-warship-${shipKey}-energy`}
                          min={1}
                          max={500000}
                          step={1}
                          value={st.baseEnergy}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value) || 1);
                            setUnitStatsConfig((prev) => ({
                              ...prev,
                              warships: {
                                ...prev.warships,
                                [shipKey]: { ...prev.warships[shipKey], baseEnergy: val },
                              },
                            }));
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-emerald-300"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-0.5">Poder</label>
                        <input
                          type="number"
                          data-testid={`admin-warship-${shipKey}-power`}
                          min={0.5}
                          max={100000}
                          step={0.5}
                          value={st.basePower}
                          onChange={(e) => {
                            const val = Math.max(0.5, Number(e.target.value) || 0.5);
                            setUnitStatsConfig((prev) => ({
                              ...prev,
                              warships: {
                                ...prev.warships,
                                [shipKey]: { ...prev.warships[shipKey], basePower: val },
                              },
                            }));
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-rose-300"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-0.5">Velocidad</label>
                        <input
                          type="number"
                          data-testid={`admin-warship-${shipKey}-speed`}
                          min={5}
                          max={2500}
                          step={1}
                          value={st.baseSpeed}
                          onChange={(e) => {
                            const val = Math.max(5, Number(e.target.value) || 5);
                            setUnitStatsConfig((prev) => ({
                              ...prev,
                              warships: {
                                ...prev.warships,
                                [shipKey]: { ...prev.warships[shipKey], baseSpeed: val },
                              },
                            }));
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-cyan-300"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-0.5">Radio (u)</label>
                        <input
                          type="number"
                          data-testid={`admin-warship-${shipKey}-range`}
                          min={40}
                          max={5000}
                          step={1}
                          value={st.attackRange}
                          onChange={(e) => {
                            const val = Math.max(40, Math.round(Number(e.target.value) || 40));
                            setUnitStatsConfig((prev) => ({
                              ...prev,
                              warships: {
                                ...prev.warships,
                                [shipKey]: { ...prev.warships[shipKey], attackRange: val },
                              },
                            }));
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-amber-300"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-0.5">Evasión</label>
                        <input
                          type="number"
                          data-testid={`admin-warship-${shipKey}-evasion`}
                          min={0.01}
                          max={0.95}
                          step={0.01}
                          value={st.baseEvasion}
                          onChange={(e) => {
                            const val = Math.max(
                              0.01,
                              Math.min(0.95, Number(e.target.value) || 0.01)
                            );
                            setUnitStatsConfig((prev) => ({
                              ...prev,
                              warships: {
                                ...prev.warships,
                                [shipKey]: { ...prev.warships[shipKey], baseEvasion: val },
                              },
                            }));
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-slate-200"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-0.5">Puntería</label>
                        <input
                          type="number"
                          data-testid={`admin-warship-${shipKey}-accuracy`}
                          min={0.05}
                          max={0.99}
                          step={0.01}
                          value={st.baseAccuracy}
                          onChange={(e) => {
                            const val = Math.max(
                              0.05,
                              Math.min(0.99, Number(e.target.value) || 0.05)
                            );
                            setUnitStatsConfig((prev) => ({
                              ...prev,
                              warships: {
                                ...prev.warships,
                                [shipKey]: { ...prev.warships[shipKey], baseAccuracy: val },
                              },
                            }));
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-slate-200"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Tabla Editable de Defensas */}
          <div className="rounded-xl border border-emerald-500/35 bg-slate-950/85 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                Defensas de Base Estelar — Vida (-70% Nv.1), Poder (-40% Nv.1), Alcance y Velocidad de Disparo
              </h3>
              <span className="text-[11px] text-slate-400">
                Los niveles de base superiores escalan automáticamente sobre estas estadísticas de Nivel 1
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {ADMIN_DEFENSE_TYPE_KEYS.map((defKey: DefenseTypeId) => {
                const spec = DEFENSE_CATALOG[defKey];
                const st = unitStatsConfig.defenses[defKey];
                return (
                  <div
                    key={defKey}
                    data-testid={`admin-defense-stats-card-${defKey}`}
                    className="rounded-xl border border-slate-800 bg-slate-900/90 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
                      <span className="text-xs font-black text-white">{spec.name}</span>
                      <span className="text-[10px] font-mono text-emerald-300">{defKey}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <label className="block text-slate-400 font-bold mb-0.5">Vida Nv.1</label>
                        <input
                          type="number"
                          data-testid={`admin-defense-${defKey}-energy`}
                          min={1}
                          max={500000}
                          step={1}
                          value={st.maxEnergy}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value) || 1);
                            setUnitStatsConfig((prev) => ({
                              ...prev,
                              defenses: {
                                ...prev.defenses,
                                [defKey]: { ...prev.defenses[defKey], maxEnergy: val },
                              },
                            }));
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-emerald-300"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-0.5">Poder Nv.1</label>
                        <input
                          type="number"
                          data-testid={`admin-defense-${defKey}-power`}
                          min={0.5}
                          max={100000}
                          step={0.1}
                          value={st.power}
                          onChange={(e) => {
                            const val = Math.max(0.5, Number(e.target.value) || 0.5);
                            setUnitStatsConfig((prev) => ({
                              ...prev,
                              defenses: {
                                ...prev.defenses,
                                [defKey]: { ...prev.defenses[defKey], power: val },
                              },
                            }));
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-rose-300"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-0.5">Alcance (u)</label>
                        <input
                          type="number"
                          data-testid={`admin-defense-${defKey}-range`}
                          min={50}
                          max={8000}
                          step={5}
                          value={st.range}
                          onChange={(e) => {
                            const val = Math.max(50, Math.round(Number(e.target.value) || 50));
                            setUnitStatsConfig((prev) => ({
                              ...prev,
                              defenses: {
                                ...prev.defenses,
                                [defKey]: { ...prev.defenses[defKey], range: val },
                              },
                            }));
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-amber-300"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-0.5">Cadencia (s)</label>
                        <input
                          type="number"
                          data-testid={`admin-defense-${defKey}-firerate`}
                          min={0.15}
                          max={30}
                          step={0.05}
                          value={st.fireRateSec}
                          onChange={(e) => {
                            const val = Math.max(
                              0.15,
                              Math.min(30, Number(e.target.value) || 0.15)
                            );
                            setUnitStatsConfig((prev) => ({
                              ...prev,
                              defenses: {
                                ...prev.defenses,
                                [defKey]: { ...prev.defenses[defKey], fireRateSec: val },
                              },
                            }));
                          }}
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-bold text-cyan-300"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sección y Botón optimizacion grafico: Reducción del Peso de la Imagen de Fondo del Espacio hasta un 85% menos (Porcentaje Editable, Por Defecto Inactivo) */}
        {(() => {
          const previewBgMetrics = computeOptimizedSpaceBackgroundMetrics({
            width: 1920,
            height: 1080,
            enabled: graphicOptimizationEnabled,
            weightReductionPercent: spaceBgWeightReductionPercent,
          });
          return (
            <div
              id="admin-section-graphic-optimization"
              data-testid="admin-graphic-optimization-section"
              className={`scroll-mt-16 rounded-2xl border p-5 shadow-xl space-y-4 transition ${
                graphicOptimizationEnabled
                  ? 'border-emerald-400 bg-slate-900/95 ring-1 ring-emerald-400/40'
                  : 'border-teal-500/40 bg-slate-900/90'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div
                    className={`p-2.5 rounded-xl border shrink-0 ${
                      graphicOptimizationEnabled
                        ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                        : 'bg-teal-500/15 border-teal-400/40 text-teal-300'
                    }`}
                  >
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                        optimizacion grafico · Reducción de Peso de la Imagen de Fondo del Espacio
                      </h2>
                      <span
                        data-testid="admin-graphic-optimization-status-badge"
                        className={`px-2 py-0.5 rounded text-[0.68rem] font-extrabold border ${
                          graphicOptimizationEnabled
                            ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                            : 'bg-slate-800 border-slate-600 text-slate-300'
                        }`}
                      >
                        {graphicOptimizationEnabled
                          ? `ACTIVO (-${spaceBgWeightReductionPercent}% PESO)`
                          : 'INACTIVO POR DEFECTO'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Cuando está activo (por defecto inactivo), la imagen de fondo del juego (la
                      imagen del espacio) pesa hasta un{' '}
                      <strong className="text-emerald-300">
                        {spaceBgWeightReductionPercent}% menos
                      </strong>{' '}
                      (porcentaje editable) para que no cargue tanto el juego y dé máxima prioridad
                      a la jugabilidad.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="admin-graphic-optimization-toggle-btn"
                    disabled={savingBusy}
                    onClick={() =>
                      void handleToggleGraphicOptimization(
                        !graphicOptimizationEnabled,
                        spaceBgWeightReductionPercent
                      )
                    }
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-extrabold transition cursor-pointer shadow-md ${
                      graphicOptimizationEnabled
                        ? 'border-emerald-300 bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        : 'border-teal-400/60 bg-teal-600 hover:bg-teal-500 text-white'
                    }`}
                  >
                    <span>optimizacion grafico</span>
                    <span className="px-1.5 py-0.5 rounded bg-black/25 text-[0.66rem] font-mono">
                      {graphicOptimizationEnabled ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
                <div className="md:col-span-2 rounded-xl bg-slate-950/85 border border-slate-800 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="admin-space-bg-weight-reduction-input"
                      className="text-xs font-extrabold text-teal-200 uppercase tracking-wider"
                    >
                      Porcentaje de reducción de peso del fondo del espacio (Editable: {MIN_SPACE_BG_WEIGHT_REDUCTION_PERCENT}% – {MAX_SPACE_BG_WEIGHT_REDUCTION_PERCENT}%)
                    </label>
                    <span className="text-xs font-mono font-extrabold text-emerald-300">
                      -{spaceBgWeightReductionPercent}% menos peso
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="range"
                      data-testid="admin-space-bg-weight-reduction-slider"
                      min={MIN_SPACE_BG_WEIGHT_REDUCTION_PERCENT}
                      max={MAX_SPACE_BG_WEIGHT_REDUCTION_PERCENT}
                      step={1}
                      value={spaceBgWeightReductionPercent}
                      onChange={(e) =>
                        setSpaceBgWeightReductionPercent(
                          normalizeSpaceBgWeightReductionPercent(e.target.value)
                        )
                      }
                      className="flex-1 accent-emerald-400 cursor-pointer"
                    />
                    <div className="flex items-center gap-1.5">
                      <input
                        id="admin-space-bg-weight-reduction-input"
                        data-testid="admin-space-bg-weight-reduction-input"
                        type="number"
                        min={MIN_SPACE_BG_WEIGHT_REDUCTION_PERCENT}
                        max={MAX_SPACE_BG_WEIGHT_REDUCTION_PERCENT}
                        value={spaceBgWeightReductionPercent}
                        onChange={(e) =>
                          setSpaceBgWeightReductionPercent(
                            normalizeSpaceBgWeightReductionPercent(e.target.value)
                          )
                        }
                        className="w-20 rounded-lg border border-teal-500/50 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white text-center focus:border-emerald-400 focus:outline-none"
                      />
                      <span className="text-xs font-bold text-slate-300">%</span>
                    </div>
                    <button
                      type="button"
                      data-testid="admin-save-space-bg-weight-reduction-btn"
                      disabled={savingBusy}
                      onClick={() =>
                        void handleToggleGraphicOptimization(
                          graphicOptimizationEnabled,
                          spaceBgWeightReductionPercent
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-teal-400/50 bg-teal-600/80 hover:bg-teal-500 px-3 py-1.5 text-xs font-extrabold text-white transition cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Guardar %
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-950/85 border border-slate-800 p-3.5 flex flex-col justify-between text-xs">
                  <div className="font-bold text-slate-300">
                    Impacto en Memoria Gráfica (1080p ref.):
                  </div>
                  <div className="space-y-1 font-mono text-[11px] mt-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Peso Original:</span>
                      <span>{(previewBgMetrics.originalBytes / (1024 * 1024)).toFixed(2)} MB</span>
                    </div>
                    <div className="flex justify-between text-emerald-300 font-bold">
                      <span>Peso Optimizado:</span>
                      <span>{(previewBgMetrics.optimizedBytes / (1024 * 1024)).toFixed(2)} MB</span>
                    </div>
                    <div className="flex justify-between text-sky-300">
                      <span>Buffer Fondo:</span>
                      <span>
                        {previewBgMetrics.targetWidth}×{previewBgMetrics.targetHeight} px
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Segmento de Conteo Regresivo de Acceso al Juego (Por Defecto Desactivado, Se Deshabilita Automáticamente al Terminar) */}
        {(() => {
          const liveCountdownStatus = getAccessCountdownStatus(accessCountdown, countdownNowMs);
          return (
            <div
              id="admin-section-access-countdown"
              data-testid="admin-access-countdown-section"
              className={`scroll-mt-16 rounded-2xl border p-5 shadow-xl space-y-4 transition ${
                liveCountdownStatus.isBlockingAccess
                  ? 'border-rose-400 bg-slate-900/95 ring-1 ring-rose-400/40'
                  : 'border-rose-500/40 bg-slate-900/90'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div
                    className={`p-2.5 rounded-xl border shrink-0 ${
                      liveCountdownStatus.isBlockingAccess
                        ? 'bg-rose-500/20 border-rose-400/60 text-rose-300'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                        Segmento de Conteo Regresivo de Acceso al Juego
                      </h2>
                      <span
                        data-testid="admin-access-countdown-status-badge"
                        className={`px-2 py-0.5 rounded text-[0.68rem] font-extrabold border ${
                          liveCountdownStatus.isBlockingAccess
                            ? 'bg-rose-500/25 border-rose-400/70 text-rose-200 animate-pulse'
                            : 'bg-slate-800 border-slate-600 text-slate-300'
                        }`}
                      >
                        {liveCountdownStatus.isBlockingAccess
                          ? `ACTIVO · RESTAN ${liveCountdownStatus.formattedCountdown}`
                          : 'DESACTIVADO POR DEFECTO'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Por defecto desactivado. Cuando está activado,{' '}
                      <strong className="text-rose-300">
                        nadie podrá acceder al juego hasta que termine el conteo regresivo
                      </strong>
                      . Tú determinas la cantidad de tiempo y el texto que verán los jugadores; al
                      terminar el tiempo, esto se deshabilita automáticamente y pueden acceder al
                      juego.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {liveCountdownStatus.isBlockingAccess ? (
                    <button
                      type="button"
                      data-testid="admin-deactivate-countdown-btn"
                      disabled={savingBusy}
                      onClick={() => void handleUpdateAccessCountdown(false)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-500 bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-extrabold text-white transition cursor-pointer shadow-md"
                    >
                      <span>Desactivar Conteo Regresivo</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    data-testid="admin-activate-countdown-btn"
                    disabled={savingBusy}
                    onClick={() => void handleUpdateAccessCountdown(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-300/80 bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs font-extrabold text-white transition cursor-pointer shadow-md"
                  >
                    <span>
                      {liveCountdownStatus.isBlockingAccess
                        ? 'Reiniciar / Actualizar Conteo Activo'
                        : 'Activar Conteo Regresivo'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-800">
                <div className="md:col-span-5 rounded-xl bg-slate-950/85 border border-slate-800 p-3.5 space-y-2">
                  <div className="text-xs font-extrabold text-rose-200 uppercase tracking-wider">
                    Cantidad de Tiempo del Conteo Regresivo
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">
                        Horas
                      </label>
                      <input
                        data-testid="admin-countdown-hours-input"
                        type="number"
                        min={0}
                        max={720}
                        value={countdownHoursInput}
                        onChange={(e) =>
                          setCountdownHoursInput(Math.max(0, Math.floor(Number(e.target.value) || 0)))
                        }
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white text-center focus:border-rose-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">
                        Minutos
                      </label>
                      <input
                        data-testid="admin-countdown-minutes-input"
                        type="number"
                        min={0}
                        max={59}
                        value={countdownMinutesInput}
                        onChange={(e) =>
                          setCountdownMinutesInput(
                            Math.max(0, Math.min(59, Math.floor(Number(e.target.value) || 0)))
                          )
                        }
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white text-center focus:border-rose-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">
                        Segundos
                      </label>
                      <input
                        data-testid="admin-countdown-seconds-input"
                        type="number"
                        min={0}
                        max={59}
                        value={countdownSecondsInput}
                        onChange={(e) =>
                          setCountdownSecondsInput(
                            Math.max(0, Math.min(59, Math.floor(Number(e.target.value) || 0)))
                          )
                        }
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white text-center focus:border-rose-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>Duración total configurada:</span>
                    <span className="font-mono font-bold text-rose-300">
                      {computeConfiguredCountdownSeconds()} seg
                    </span>
                  </div>
                </div>

                <div className="md:col-span-7 rounded-xl bg-slate-950/85 border border-slate-800 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="admin-countdown-message-input"
                      className="text-xs font-extrabold text-rose-200 uppercase tracking-wider"
                    >
                      Texto que podrán ver los jugadores durante el conteo regresivo
                    </label>
                    <button
                      type="button"
                      data-testid="admin-save-countdown-settings-btn"
                      disabled={savingBusy}
                      onClick={() =>
                        void handleUpdateAccessCountdown(liveCountdownStatus.isBlockingAccess)
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-400/50 bg-rose-950/70 hover:bg-rose-900 px-2.5 py-1 text-[11px] font-extrabold text-rose-200 transition cursor-pointer"
                    >
                      <Save className="w-3 h-3" />
                      Guardar Configuración
                    </button>
                  </div>
                  <textarea
                    id="admin-countdown-message-input"
                    data-testid="admin-countdown-message-input"
                    rows={2}
                    maxLength={600}
                    value={countdownMessageInput}
                    onChange={(e) => setCountdownMessageInput(e.target.value)}
                    placeholder="Escribe el mensaje que verán los jugadores mientras esperan que termine el conteo regresivo..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-rose-400 focus:outline-none resize-none"
                  />
                  {liveCountdownStatus.isBlockingAccess && (
                    <div
                      data-testid="admin-access-countdown-live-timer"
                      className="flex items-center justify-between rounded-lg bg-rose-950/60 border border-rose-500/40 px-3 py-1.5 text-xs"
                    >
                      <span className="text-rose-200 font-bold">
                        Tiempo restante para habilitar acceso automático:
                      </span>
                      <span className="font-mono text-sm font-extrabold text-white">
                        {liveCountdownStatus.formattedCountdown}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Segmento Mensaje: Envío de Mensajes Informativos del Administrador a Todos los Usuarios (Tiempo Real o Fecha y Hora Programada) */}
        <div
          id="admin-section-broadcast-message"
          data-testid="admin-broadcast-message-section"
          className="scroll-mt-16 rounded-2xl border border-sky-500/45 bg-slate-900/95 p-5 shadow-xl space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
            <div className="flex items-start gap-2.5">
              <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-400/50 text-sky-300 shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    Segmento Mensaje · {ADMIN_BROADCAST_DEFAULT_TITLE}
                  </h2>
                  <span
                    data-testid="admin-broadcast-message-count-badge"
                    className="px-2 py-0.5 rounded text-[0.68rem] font-extrabold border bg-sky-500/20 border-sky-400/50 text-sky-200"
                  >
                    {adminBroadcastMessages.filter((m) => m.status === 'sent').length} ENVIADOS ·{' '}
                    {adminBroadcastMessages.filter((m) => m.status === 'pending').length}{' '}
                    PROGRAMADOS ·{' '}
                    {adminBroadcastMessages.filter((m) => m.isRecurring).length} RECURRENTES
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Envía información oficial a{' '}
                  <strong className="text-sky-300">todos los usuarios</strong> o un{' '}
                  <strong className="text-fuchsia-300">mensaje privado a un jugador con base</strong>{' '}
                  (solo le llegará a ese jugador). Puedes enviarlo en{' '}
                  <strong className="text-emerald-300">tiempo real</strong>, escoger una{' '}
                  <strong className="text-sky-300">fecha y hora definida</strong> o configurarlo como{' '}
                  <strong className="text-amber-300">mensaje recurrente</strong> (por tiempo
                  determinado o sin tiempo de terminado). Los mensajes escritos en español o inglés
                  se traducen automáticamente al idioma de cada jugador.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSendOrScheduleAdminBroadcast} className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Columna izquierda: Destinatario (Todos vs Privado a un jugador con base) y Modo de envío */}
              <div className="lg:col-span-5 rounded-xl bg-slate-950/90 border border-slate-800 p-4 space-y-3">
                <div className="text-xs font-extrabold text-sky-200 uppercase tracking-wider">
                  1. Destinatario y Tiempo de Envío
                </div>

                {/* Selector de Destinatario: Todos vs Privado */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="admin-broadcast-audience-all-btn"
                    onClick={() => setBroadcastAudienceMode('all')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
                      broadcastAudienceMode === 'all'
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200 shadow-md'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    Todos los Usuarios
                  </button>

                  <button
                    type="button"
                    data-testid="admin-broadcast-audience-private-btn"
                    onClick={() => {
                      setBroadcastAudienceMode('private');
                      void fetchPlayersWithBases();
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
                      broadcastAudienceMode === 'private'
                        ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-200 shadow-md'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Privado a un Jugador
                  </button>
                </div>

                {broadcastAudienceMode === 'private' && (
                  <div
                    data-testid="admin-private-player-selector-box"
                    className="rounded-xl border border-fuchsia-500/45 bg-fuchsia-950/20 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="admin-private-player-select"
                        className="text-[11px] font-extrabold text-fuchsia-200"
                      >
                        Seleccionar Jugador con Base ({playersWithBases.length})
                      </label>
                      <button
                        type="button"
                        data-testid="admin-refresh-players-with-bases-btn"
                        disabled={playersWithBasesLoading}
                        onClick={() => void fetchPlayersWithBases()}
                        className="inline-flex items-center gap-1 rounded-md border border-fuchsia-400/40 bg-fuchsia-500/15 hover:bg-fuchsia-500/25 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200 cursor-pointer"
                      >
                        <RefreshCw
                          className={`w-3 h-3 ${playersWithBasesLoading ? 'animate-spin' : ''}`}
                        />
                        Actualizar
                      </button>
                    </div>

                    <input
                      type="text"
                      data-testid="admin-private-player-search-input"
                      value={privatePlayerSearchInput}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setPrivatePlayerSearchInput(nextVal);
                        const nextQ = nextVal.trim().toLowerCase();
                        const matching = nextQ
                          ? playersWithBases.filter(
                              (p) =>
                                p.username.toLowerCase().includes(nextQ) ||
                                p.baseName.toLowerCase().includes(nextQ)
                            )
                          : playersWithBases;
                        if (
                          matching.length > 0 &&
                          !matching.some((p) => p.playerId === selectedPrivateTargetPlayerId)
                        ) {
                          setSelectedPrivateTargetPlayerId(matching[0].playerId);
                        }
                      }}
                      placeholder="Buscar por nombre de jugador o base..."
                      className="w-full rounded-lg border border-fuchsia-500/35 bg-slate-900 px-2.5 py-1.5 text-xs text-white placeholder-slate-400 focus:border-fuchsia-400 focus:outline-none"
                    />

                    {(() => {
                      const q = privatePlayerSearchInput.trim().toLowerCase();
                      const filteredPlayers = q
                        ? playersWithBases.filter(
                            (p) =>
                              p.username.toLowerCase().includes(q) ||
                              p.baseName.toLowerCase().includes(q)
                          )
                        : playersWithBases;
                      if (filteredPlayers.length === 0) {
                        return (
                          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2 text-[11px] text-slate-400">
                            {playersWithBases.length === 0
                              ? 'Actualmente no hay jugadores registrados con base.'
                              : 'No se encontraron jugadores con ese filtro.'}
                          </div>
                        );
                      }
                      return (
                        <select
                          id="admin-private-player-select"
                          data-testid="admin-private-player-select"
                          value={
                            filteredPlayers.some(
                              (p) => p.playerId === selectedPrivateTargetPlayerId
                            )
                              ? selectedPrivateTargetPlayerId
                              : filteredPlayers[0].playerId
                          }
                          onChange={(e) => setSelectedPrivateTargetPlayerId(e.target.value)}
                          className="w-full rounded-lg border border-fuchsia-500/50 bg-slate-900 px-2.5 py-2 text-xs font-bold text-white focus:border-fuchsia-400 focus:outline-none"
                        >
                          {filteredPlayers.map((p) => (
                            <option key={p.playerId} value={p.playerId}>
                              {p.username} — {p.baseName} (Zona {p.zoneId} · Nv.{p.baseLevel}
                              {p.isDestroyed ? ' · Destruida' : ''})
                            </option>
                          ))}
                        </select>
                      );
                    })()}

                    <p className="text-[10px] text-fuchsia-200/80">
                      Este mensaje es estrictamente privado y solo lo verá el jugador seleccionado.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="admin-broadcast-mode-realtime-btn"
                    onClick={() => setBroadcastDeliveryMode('realtime')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-extrabold transition cursor-pointer ${
                      broadcastDeliveryMode === 'realtime'
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200 shadow-md'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    Tiempo Real (Ahora)
                  </button>

                  <button
                    type="button"
                    data-testid="admin-broadcast-mode-scheduled-btn"
                    onClick={() => setBroadcastDeliveryMode('scheduled')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-extrabold transition cursor-pointer ${
                      broadcastDeliveryMode === 'scheduled'
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200 shadow-md'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    Fecha y Hora Definida
                  </button>
                </div>

                <div
                  className={`rounded-xl border p-3 space-y-2.5 transition ${
                    broadcastDeliveryMode === 'scheduled'
                      ? 'border-sky-500/50 bg-sky-950/30'
                      : 'border-slate-800 bg-slate-900/50 opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                    <span className="inline-flex items-center gap-1 text-sky-300">
                      <Clock className="w-3.5 h-3.5" />
                      Configurar Fecha y Hora de Envío:
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {broadcastDeliveryMode === 'scheduled'
                        ? 'Envío Programado Activo'
                        : 'Opcional (Clic para programar)'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="admin-broadcast-schedule-date-input"
                        className="block text-[10px] font-bold text-slate-400 mb-1"
                      >
                        Fecha de Envío
                      </label>
                      <input
                        id="admin-broadcast-schedule-date-input"
                        data-testid="admin-broadcast-schedule-date-input"
                        type="date"
                        value={broadcastScheduleDateInput}
                        onFocus={() => setBroadcastDeliveryMode('scheduled')}
                        onChange={(e) => {
                          setBroadcastScheduleDateInput(e.target.value);
                          setBroadcastDeliveryMode('scheduled');
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-broadcast-schedule-time-input"
                        className="block text-[10px] font-bold text-slate-400 mb-1"
                      >
                        Hora de Envío
                      </label>
                      <input
                        id="admin-broadcast-schedule-time-input"
                        data-testid="admin-broadcast-schedule-time-input"
                        type="time"
                        value={broadcastScheduleTimeInput}
                        onFocus={() => setBroadcastDeliveryMode('scheduled')}
                        onChange={(e) => {
                          setBroadcastScheduleTimeInput(e.target.value);
                          setBroadcastDeliveryMode('scheduled');
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Recurrencia del Mensaje: Único vs Recurrente (Indefinido o por tiempo determinado) */}
                <div
                  data-testid="admin-broadcast-recurrence-box"
                  className={`rounded-xl border p-3 space-y-2.5 transition ${
                    broadcastIsRecurring
                      ? 'border-amber-400/60 bg-amber-950/25'
                      : 'border-slate-800 bg-slate-900/50'
                  }`}
                >
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="admin-broadcast-once-btn"
                      onClick={() => setBroadcastIsRecurring(false)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-extrabold transition cursor-pointer ${
                        !broadcastIsRecurring
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <Send className="w-3 h-3" />
                      Mensaje Único
                    </button>
                    <button
                      type="button"
                      data-testid="admin-broadcast-recurring-btn"
                      onClick={() => setBroadcastIsRecurring(true)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-extrabold transition cursor-pointer ${
                        broadcastIsRecurring
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200 shadow'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <Repeat className="w-3 h-3" />
                      Mensaje Recurrente
                    </button>
                  </div>

                  {broadcastIsRecurring && (
                    <div className="space-y-2.5 pt-1">
                      <div>
                        <label className="block text-[10px] font-bold text-amber-200 mb-1">
                          Repetir cada:
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            min={1}
                            max={43200}
                            step={1}
                            data-testid="admin-broadcast-recurrence-interval-input"
                            value={broadcastRecurrenceIntervalValue}
                            onChange={(e) =>
                              setBroadcastRecurrenceIntervalValue(
                                Math.max(1, Math.round(Number(e.target.value) || 1))
                              )
                            }
                            className="w-full rounded-lg border border-amber-500/40 bg-slate-900 px-2.5 py-1.5 text-xs font-mono font-bold text-white focus:border-amber-400 focus:outline-none"
                          />
                          <select
                            data-testid="admin-broadcast-recurrence-unit-select"
                            value={broadcastRecurrenceIntervalUnit}
                            onChange={(e) =>
                              setBroadcastRecurrenceIntervalUnit(
                                e.target.value as 'minutes' | 'hours' | 'days'
                              )
                            }
                            className="w-full rounded-lg border border-amber-500/40 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white focus:border-amber-400 focus:outline-none"
                          >
                            <option value="minutes">Minutos</option>
                            <option value="hours">Horas</option>
                            <option value="days">Días</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] font-bold text-amber-200 mb-1">
                          Duración de la recurrencia:
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            data-testid="admin-broadcast-recurrence-indefinite-btn"
                            onClick={() => setBroadcastRecurrenceHasEndTime(false)}
                            className={`rounded-lg border px-2 py-1.5 text-[10px] font-extrabold transition cursor-pointer ${
                              !broadcastRecurrenceHasEndTime
                                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                                : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            Sin tiempo de terminado (Indefinido)
                          </button>
                          <button
                            type="button"
                            data-testid="admin-broadcast-recurrence-fixed-btn"
                            onClick={() => setBroadcastRecurrenceHasEndTime(true)}
                            className={`rounded-lg border px-2 py-1.5 text-[10px] font-extrabold transition cursor-pointer ${
                              broadcastRecurrenceHasEndTime
                                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                                : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            Por tiempo determinado
                          </button>
                        </div>
                      </div>

                      {broadcastRecurrenceHasEndTime && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label
                              htmlFor="admin-broadcast-recurrence-end-date-input"
                              className="block text-[10px] font-bold text-slate-300 mb-1"
                            >
                              Fecha de Finalización
                            </label>
                            <input
                              id="admin-broadcast-recurrence-end-date-input"
                              data-testid="admin-broadcast-recurrence-end-date-input"
                              type="date"
                              value={broadcastRecurrenceEndDateInput}
                              onChange={(e) => setBroadcastRecurrenceEndDateInput(e.target.value)}
                              className="w-full rounded-lg border border-amber-500/40 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white focus:border-amber-400 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="admin-broadcast-recurrence-end-time-input"
                              className="block text-[10px] font-bold text-slate-300 mb-1"
                            >
                              Hora de Finalización
                            </label>
                            <input
                              id="admin-broadcast-recurrence-end-time-input"
                              data-testid="admin-broadcast-recurrence-end-time-input"
                              type="time"
                              value={broadcastRecurrenceEndTimeInput}
                              onChange={(e) => setBroadcastRecurrenceEndTimeInput(e.target.value)}
                              className="w-full rounded-lg border border-amber-500/40 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white focus:border-amber-400 focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Columna derecha: Redacción del Mensaje */}
              <div className="lg:col-span-7 rounded-xl bg-slate-950/90 border border-slate-800 p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="admin-broadcast-message-body-input"
                      className={`text-xs font-extrabold uppercase tracking-wider ${
                        broadcastAudienceMode === 'private' ? 'text-fuchsia-200' : 'text-sky-200'
                      }`}
                    >
                      {broadcastAudienceMode === 'private'
                        ? '2. Redactar Mensaje Privado para el Jugador'
                        : '2. Redactar Información para Todos los Usuarios'}
                    </label>
                    <span className="text-[11px] font-semibold text-slate-400">
                      Encabezado oficial:{' '}
                      <strong
                        className={
                          broadcastAudienceMode === 'private'
                            ? 'text-fuchsia-300'
                            : 'text-sky-300'
                        }
                      >
                        {broadcastAudienceMode === 'private'
                          ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE
                          : ADMIN_BROADCAST_DEFAULT_TITLE}
                      </strong>
                    </span>
                  </div>

                  <textarea
                    id="admin-broadcast-message-body-input"
                    data-testid="admin-broadcast-message-body-input"
                    rows={4}
                    maxLength={2400}
                    value={broadcastBodyInput}
                    onChange={(e) => setBroadcastBodyInput(e.target.value)}
                    placeholder={
                      broadcastAudienceMode === 'private'
                        ? 'Escribe aquí el mensaje privado que solo recibirá el jugador seleccionado...'
                        : 'Escribe aquí el comunicado o información que deseas enviar a todos los usuarios del juego...'
                    }
                    className={`w-full rounded-xl border bg-slate-900 px-3.5 py-2.5 text-xs text-white leading-relaxed focus:outline-none resize-y ${
                      broadcastAudienceMode === 'private'
                        ? 'border-fuchsia-500/50 focus:border-fuchsia-400'
                        : 'border-slate-700 focus:border-sky-400'
                    }`}
                  />
                  <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/20 px-3 py-2 text-[11px] text-cyan-200 flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>
                      <strong>Traducción automática activa:</strong> Los mensajes escritos en español o
                      inglés se traducen automáticamente al idioma de cada jugador.
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] text-slate-400">
                    {(() => {
                      const selTarget =
                        broadcastAudienceMode === 'private'
                          ? playersWithBases.find(
                              (p) => p.playerId === selectedPrivateTargetPlayerId
                            ) || null
                          : null;
                      const recNote = broadcastIsRecurring
                        ? broadcastRecurrenceHasEndTime
                          ? ` · Repetición cada ${broadcastRecurrenceIntervalValue} ${
                              broadcastRecurrenceIntervalUnit === 'days'
                                ? 'días'
                                : broadcastRecurrenceIntervalUnit === 'hours'
                                ? 'horas'
                                : 'min'
                            } hasta ${broadcastRecurrenceEndDateInput || '--'} ${
                              broadcastRecurrenceEndTimeInput || '--'
                            }`
                          : ` · Repetición cada ${broadcastRecurrenceIntervalValue} ${
                              broadcastRecurrenceIntervalUnit === 'days'
                                ? 'días'
                                : broadcastRecurrenceIntervalUnit === 'hours'
                                ? 'horas'
                                : 'min'
                            } (Sin límite)`
                        : '';
                      if (broadcastAudienceMode === 'private') {
                        return selTarget
                          ? broadcastDeliveryMode === 'realtime'
                            ? `Solo llegará en privado a ${selTarget.username} (${selTarget.baseName}) en tiempo real${recNote}.`
                            : `Solo llegará en privado a ${selTarget.username} (${selTarget.baseName}) el ${broadcastScheduleDateInput || '--'} ${broadcastScheduleTimeInput || '--'}${recNote}.`
                          : 'Selecciona un jugador con base para habilitar el envío privado.';
                      }
                      return broadcastDeliveryMode === 'realtime'
                        ? `Se mostrará inmediatamente en una ventana dentro del juego a todos los usuarios${recNote}.`
                        : `Se enviará automáticamente en la fecha y hora configurada (${broadcastScheduleDateInput || '--'} ${broadcastScheduleTimeInput || '--'})${recNote}.`;
                    })()}
                  </span>

                  <button
                    type="submit"
                    data-testid="admin-send-broadcast-message-btn"
                    disabled={
                      savingBusy ||
                      (broadcastAudienceMode === 'private' && !selectedPrivateTargetPlayerId)
                    }
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-extrabold transition cursor-pointer shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                      broadcastAudienceMode === 'private'
                        ? 'border-fuchsia-300 bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950'
                        : broadcastIsRecurring
                        ? 'border-amber-300 bg-amber-500 hover:bg-amber-400 text-slate-950'
                        : broadcastDeliveryMode === 'realtime'
                        ? 'border-emerald-300 bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        : 'border-sky-300 bg-sky-500 hover:bg-sky-400 text-slate-950'
                    }`}
                  >
                    {broadcastIsRecurring ? (
                      <Repeat className="w-3.5 h-3.5" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {broadcastIsRecurring
                        ? 'Configurar Mensaje Recurrente'
                        : broadcastAudienceMode === 'private'
                        ? broadcastDeliveryMode === 'realtime'
                          ? 'Enviar Mensaje Privado'
                          : 'Programar Mensaje Privado'
                        : broadcastDeliveryMode === 'realtime'
                        ? 'Enviar Mensaje en Tiempo Real'
                        : 'Programar Mensaje Informativo'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* Cola e Historial de Mensajes Informativos y Privados (Programados y Enviados) */}
          <div className="rounded-xl bg-slate-950/85 border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
                Mensajes Informativos y Privados Configurados ({adminBroadcastMessages.length})
              </div>
              <span className="text-[11px] text-slate-400">
                Puedes configurar mensajes globales para todos o mensajes privados para un jugador específico.
              </span>
            </div>

            {adminBroadcastMessages.length === 0 ? (
              <div
                data-testid="admin-broadcast-messages-empty"
                className="rounded-lg border border-slate-800/80 bg-slate-900/60 px-4 py-4 text-center text-xs text-slate-400"
              >
                No hay mensajes informativos enviados ni programados actualmente.
              </div>
            ) : (
              <div
                data-testid="admin-broadcast-messages-list"
                className="space-y-2.5 max-h-80 overflow-y-auto pr-1"
              >
                {adminBroadcastMessages.map((msg) => {
                  const isSent = msg.status === 'sent';
                  const isPrivateMsg = Boolean(msg.targetPlayerId);
                  const isRecurringMsg = Boolean(msg.isRecurring);
                  const dateLocale = adminLang === 'en' ? 'en-US' : 'es-ES';
                  const timeLabel =
                    msg.scheduledFor !== null
                      ? new Date(msg.scheduledFor).toLocaleString(dateLocale)
                      : new Date(msg.sentAt || msg.createdAt).toLocaleString(dateLocale);
                  const localizedMsg = getLocalizedAdminBroadcastContent(msg, adminLang);
                  const intervalMins = msg.recurrenceIntervalMinutes || 60;
                  const intervalLabel =
                    intervalMins % 1440 === 0
                      ? `${intervalMins / 1440}d`
                      : intervalMins % 60 === 0
                      ? `${intervalMins / 60}h`
                      : `${intervalMins}m`;
                  return (
                    <div
                      key={msg.id}
                      data-testid={`admin-broadcast-message-item-${msg.id}`}
                      className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                        isPrivateMsg
                          ? 'border-fuchsia-500/45 bg-fuchsia-950/15'
                          : isRecurringMsg
                          ? 'border-amber-500/45 bg-amber-950/15'
                          : isSent
                          ? 'border-emerald-500/35 bg-emerald-950/15'
                          : 'border-sky-500/45 bg-sky-950/20'
                      }`}
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-extrabold text-white" data-no-translate="true">
                            {localizedMsg.title}
                          </span>
                          {isPrivateMsg && (
                            <span
                              data-testid={`admin-private-message-badge-${msg.id}`}
                              className="px-2 py-0.5 rounded text-[10px] font-extrabold border bg-fuchsia-500/20 border-fuchsia-400/60 text-fuchsia-200"
                            >
                              PRIVADO → {msg.targetUsername || msg.targetPlayerId}
                              {msg.targetBaseName ? ` (${msg.targetBaseName})` : ''}
                            </span>
                          )}
                          {isRecurringMsg && (
                            <span
                              data-testid={`admin-recurring-message-badge-${msg.id}`}
                              className="px-2 py-0.5 rounded text-[10px] font-extrabold border bg-amber-500/20 border-amber-400/60 text-amber-200"
                            >
                              RECURRENTE · {intervalLabel} ·{' '}
                              {msg.recurrenceHasEndTime && msg.recurrenceEndsAt
                                ? `HASTA ${new Date(msg.recurrenceEndsAt).toLocaleString(dateLocale)}`
                                : 'Sin límite'}
                            </span>
                          )}
                          {isRecurringMsg && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold border bg-slate-800/80 border-slate-600 text-slate-200">
                              ENVÍOS: #{msg.recurrenceCount || (isSent ? 1 : 0)}
                              {msg.nextRecurrenceAt
                                ? ` · PRÓXIMO ENVÍO: ${new Date(msg.nextRecurrenceAt).toLocaleString(
                                    dateLocale
                                  )}`
                                : isSent
                                ? ' · FINALIZADO'
                                : ''}
                            </span>
                          )}
                          <span
                            data-no-translate="true"
                            className="px-1.5 py-0.5 rounded text-[10px] font-extrabold border bg-cyan-500/15 border-cyan-400/40 text-cyan-200"
                            title="ES ⇄ EN"
                          >
                            ES ⇄ EN
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                              isSent
                                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                                : 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                            }`}
                          >
                            {isSent
                              ? isPrivateMsg
                                ? 'ENVIADO EN PRIVADO'
                                : 'ENVIADO A TODOS LOS USUARIOS'
                              : `PROGRAMADO PARA ${timeLabel}`}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {msg.scheduledFor !== null
                              ? `Fecha/Hora programada: ${timeLabel}`
                              : `Enviado en tiempo real: ${timeLabel}`}
                          </span>
                        </div>
                        <p
                          data-no-translate="true"
                          className="text-xs text-slate-200 whitespace-pre-wrap break-words leading-relaxed"
                        >
                          {localizedMsg.body}
                        </p>
                      </div>

                      <button
                        type="button"
                        data-testid={`admin-delete-broadcast-msg-${msg.id}`}
                        disabled={savingBusy}
                        onClick={() => void handleDeleteAdminBroadcastMessage(msg.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/60 px-2.5 py-1.5 text-[11px] font-bold text-rose-200 transition cursor-pointer shrink-0 self-start"
                        title="Eliminar o cancelar este mensaje informativo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isSent && !msg.nextRecurrenceAt ? 'Eliminar' : 'Cancelar Envío'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Configuración de Apariciones, Intervalos y Tiempos de Duración: Titanus, Naves Piratas, Nave Bless y Nave Bless 2 */}
        <div
          id="admin-section-special-ships-schedule"
          data-testid="admin-special-ships-schedule-section"
          className="scroll-mt-16 rounded-2xl border border-amber-400/60 bg-gradient-to-br from-slate-900/95 via-amber-950/20 to-slate-900/95 p-5 shadow-2xl space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-amber-500/30 pb-3.5">
            <div className="flex items-start gap-2.5">
              <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-300 shrink-0 shadow-md">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    Configuración de Apariciones: Titanus, Naves Piratas, Nave Bless y Nave Bless 2
                  </h2>
                  <span className="rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                    Persistente &amp; Tiempo Real
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                  Edita y guarda cuántas <strong className="text-amber-300">veces o unidades deben aparecer</strong>,{' '}
                  <strong className="text-cyan-300">cada qué tiempo aparecen</strong> y{' '}
                  <strong className="text-emerald-300">qué tiempo de duración tienen durante sus apariciones</strong>{' '}
                  para <strong className="text-white">Titanus</strong>,{' '}
                  <strong className="text-white">las Naves Piratas</strong>,{' '}
                  <strong className="text-white">la Nave Bless</strong> y{' '}
                  <strong className="text-white">la Nave Bless 2</strong>. Al guardar, los cambios se almacenan en la bóveda y se aplican inmediatamente en todas las zonas activas.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="admin-reset-special-ships-schedule-btn"
                disabled={savingBusy}
                onClick={() => void handleResetSpecialShipsScheduleDefaults()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300 transition cursor-pointer disabled:opacity-50"
                title="Restaurar valores por defecto de fábrica y aplicar"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar Valores por Defecto</span>
              </button>
              <button
                type="button"
                data-testid="admin-save-special-ships-schedule-btn"
                disabled={savingBusy}
                onClick={() => void handleSaveSpecialShipsSchedule()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/70 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-600 hover:from-amber-500 hover:to-orange-500 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Guardar y Aplicar Apariciones</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. TITANUS */}
            <div
              data-testid="admin-special-ship-card-titanus"
              className="rounded-xl border border-rose-500/40 bg-slate-950/75 p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-300">
                    1. Titanus (Coloso Central)
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Controla la cantidad de apariciones por ciclo, el intervalo de reaparición y su tiempo activo en el sector central.
                  </p>
                </div>
                <span className="rounded-lg border border-rose-500/40 bg-rose-950/60 px-2.5 py-1 text-[10px] font-bold text-rose-200">
                  Jefe Central
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Veces que debe aparecer
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    step={1}
                    data-testid="admin-titanus-appearances-input"
                    value={specialShipsSchedule.titanus.appearancesCount}
                    onChange={(e) => {
                      const val = Math.max(1, Math.round(Number(e.target.value) || 1));
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        titanus: {
                          ...prev.titanus,
                          appearancesCount: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-rose-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    Apariciones por ciclo ({specialShipsSchedule.titanus.appearancesCount}x)
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Cada qué tiempo (Minutos)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={43200}
                    step="any"
                    data-testid="admin-titanus-interval-input"
                    value={specialShipsSchedule.titanus.intervalMinutes}
                    onChange={(e) => {
                      const val = Math.max(0.5, Number(e.target.value) || 0.5);
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        titanus: {
                          ...prev.titanus,
                          intervalMinutes: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-rose-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    Equivale a {(specialShipsSchedule.titanus.intervalMinutes / 60).toFixed(1)} h (
                    {(specialShipsSchedule.titanus.intervalMinutes / 1440).toFixed(2)} días)
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Tiempo de duración (Minutos)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={43200}
                    step="any"
                    data-testid="admin-titanus-duration-input"
                    value={specialShipsSchedule.titanus.activeDurationMinutes}
                    onChange={(e) => {
                      const val = Math.max(0.5, Number(e.target.value) || 0.5);
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        titanus: {
                          ...prev.titanus,
                          activeDurationMinutes: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-rose-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    Duración activa: {(specialShipsSchedule.titanus.activeDurationMinutes / 60).toFixed(1)} h
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-rose-200 mb-1">
                    Regreso tras 3ra aparición (Horas)
                  </label>
                  <input
                    type="number"
                    min={0.1}
                    max={720}
                    step="any"
                    data-testid="admin-titanus-after-third-hours-input"
                    value={
                      specialShipsSchedule.titanus.afterThirdAppearanceCooldownHours ??
                      DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS
                    }
                    onChange={(e) => {
                      const val = Math.max(0.1, Math.min(720, Number(e.target.value) || 0.1));
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        titanus: {
                          ...prev.titanus,
                          afterThirdAppearanceCooldownHours: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-rose-500/50 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-rose-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-rose-300/90 mt-1">
                    Después de la 3ra aparición vuelve en{' '}
                    {(
                      specialShipsSchedule.titanus.afterThirdAppearanceCooldownHours ??
                      DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS
                    ).toFixed(1)}{' '}
                    h (
                    {Math.round(
                      (specialShipsSchedule.titanus.afterThirdAppearanceCooldownHours ??
                        DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS) * 60
                    )}{' '}
                    min)
                  </span>
                </div>
              </div>
            </div>

            {/* 2. NAVES PIRATAS */}
            <div
              data-testid="admin-special-ship-card-pirates"
              className="rounded-xl border border-orange-500/40 bg-slate-950/75 p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-orange-300">
                    2. Naves Piratas (Flota Merodeadora)
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Define cuántas naves piratas aparecen por zona, cada cuánto tiempo reaparecen y cuánto dura su incursión activa.
                  </p>
                </div>
                <span className="rounded-lg border border-orange-500/40 bg-orange-950/60 px-2.5 py-1 text-[10px] font-bold text-orange-200">
                  Flota Pirata
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Veces / Cantidad que aparecen
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    step={1}
                    data-testid="admin-pirates-appearances-input"
                    value={specialShipsSchedule.pirates.appearancesCount}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(60, Math.round(Number(e.target.value) || 1)));
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        pirates: {
                          ...prev.pirates,
                          appearancesCount: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-orange-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    {specialShipsSchedule.pirates.appearancesCount} naves piratas por zona
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Cada qué tiempo (Minutos)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={43200}
                    step="any"
                    data-testid="admin-pirates-interval-input"
                    value={specialShipsSchedule.pirates.intervalMinutes}
                    onChange={(e) => {
                      const val = Math.max(0.5, Number(e.target.value) || 0.5);
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        pirates: {
                          ...prev.pirates,
                          intervalMinutes: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-orange-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    Intervalo base: {specialShipsSchedule.pirates.intervalMinutes} min
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Tiempo de duración (Minutos)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={43200}
                    step="any"
                    data-testid="admin-pirates-duration-input"
                    value={specialShipsSchedule.pirates.activeDurationMinutes}
                    onChange={(e) => {
                      const val = Math.max(0.5, Number(e.target.value) || 0.5);
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        pirates: {
                          ...prev.pirates,
                          activeDurationMinutes: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-orange-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    Duración de incursión: {specialShipsSchedule.pirates.activeDurationMinutes} min
                  </span>
                </div>
              </div>
            </div>

            {/* 3. NAVE BLESS */}
            <div
              data-testid="admin-special-ship-card-bless"
              className="rounded-xl border border-cyan-500/40 bg-slate-950/75 p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                    3. Nave Bless (Flota de Suministros Block)
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Configura cuántas veces/unidades aparecen en el ciclo de la zona, cada qué tiempo salen y cuánto dura su recorrido activo.
                  </p>
                </div>
                <span className="rounded-lg border border-cyan-500/40 bg-cyan-950/60 px-2.5 py-1 text-[10px] font-bold text-cyan-200">
                  Nave Bless
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Veces que debe aparecer
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    step={1}
                    data-testid="admin-bless-appearances-input"
                    value={specialShipsSchedule.bless.appearancesCount}
                    onChange={(e) => {
                      const val = Math.max(1, Math.round(Number(e.target.value) || 1));
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        bless: {
                          ...prev.bless,
                          appearancesCount: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    {specialShipsSchedule.bless.appearancesCount} apariciones por ciclo
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Cada qué tiempo (Minutos)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={43200}
                    step="any"
                    data-testid="admin-bless-interval-input"
                    value={specialShipsSchedule.bless.intervalMinutes}
                    onChange={(e) => {
                      const val = Math.max(0.5, Number(e.target.value) || 0.5);
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        bless: {
                          ...prev.bless,
                          intervalMinutes: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    Equivale a {(specialShipsSchedule.bless.intervalMinutes / 60).toFixed(1)} h entre salidas
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Tiempo de duración (Minutos)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={43200}
                    step="any"
                    data-testid="admin-bless-duration-input"
                    value={specialShipsSchedule.bless.activeDurationMinutes}
                    onChange={(e) => {
                      const val = Math.max(0.5, Number(e.target.value) || 0.5);
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        bless: {
                          ...prev.bless,
                          activeDurationMinutes: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    Recorrido total: {specialShipsSchedule.bless.activeDurationMinutes} min (3 paradas)
                  </span>
                </div>
              </div>
            </div>

            {/* 4. NAVE BLESS 2 */}
            <div
              data-testid="admin-special-ship-card-bless2"
              className="rounded-xl border border-fuchsia-500/40 bg-slate-950/75 p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-300">
                    4. Nave Bless 2 (Emisario de Recompensas y Clanes)
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Configura cuántas veces aparece por ciclo, cada cuánto tiempo arriba a la zona y cuántos minutos permanece activa.
                  </p>
                </div>
                <span className="rounded-lg border border-fuchsia-500/40 bg-fuchsia-950/60 px-2.5 py-1 text-[10px] font-bold text-fuchsia-200">
                  Nave Bless 2
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Veces que debe aparecer
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    step={1}
                    data-testid="admin-bless2-appearances-input"
                    value={specialShipsSchedule.bless2.appearancesCount}
                    onChange={(e) => {
                      const val = Math.max(1, Math.round(Number(e.target.value) || 1));
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        bless2: {
                          ...prev.bless2,
                          appearancesCount: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-fuchsia-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    Apariciones por ciclo ({specialShipsSchedule.bless2.appearancesCount}x)
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Cada qué tiempo (Minutos)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={43200}
                    step="any"
                    data-testid="admin-bless2-interval-input"
                    value={specialShipsSchedule.bless2.intervalMinutes}
                    onChange={(e) => {
                      const val = Math.max(0.5, Number(e.target.value) || 0.5);
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        bless2: {
                          ...prev.bless2,
                          intervalMinutes: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-fuchsia-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    Equivale a {(specialShipsSchedule.bless2.intervalMinutes / 60).toFixed(1)} h (
                    {(specialShipsSchedule.bless2.intervalMinutes / 1440).toFixed(2)} días)
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Tiempo de duración (Minutos)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={43200}
                    step="any"
                    data-testid="admin-bless2-duration-input"
                    value={specialShipsSchedule.bless2.activeDurationMinutes}
                    onChange={(e) => {
                      const val = Math.max(0.5, Number(e.target.value) || 0.5);
                      setSpecialShipsSchedule((prev) => ({
                        ...prev,
                        bless2: {
                          ...prev.bless2,
                          activeDurationMinutes: val,
                        },
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-white focus:border-fuchsia-400 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-400 mt-1">
                    Permanencia activa: {specialShipsSchedule.bless2.activeDurationMinutes} min
                  </span>
                </div>
              </div>

              {/* Cantidades que Bless 2 reparte (Ranking Individual 1.º al 7.º y Ranking de Clanes 1.º al 3.º) */}
              <div
                data-testid="admin-bless2-rewards-config"
                className="mt-2 rounded-lg border border-fuchsia-500/30 bg-slate-900/80 p-3 space-y-3"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-fuchsia-300">
                      Cantidades que Bless 2 reparte · Ranking Individual (1.º al 7.º Lugar por Sección)
                    </h4>
                    <span className="text-[10px] font-mono text-fuchsia-200/80">
                      Se aplica a cada una de las 4 secciones de Ranking (Block)
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                    {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
                      const defaultVals = [15, 12, 10, 7, 5, 3, 1];
                      const currentArr = Array.isArray(
                        specialShipsSchedule.bless2.rankingRewardsByPlace
                      )
                        ? specialShipsSchedule.bless2.rankingRewardsByPlace
                        : defaultVals;
                      const placeVal =
                        typeof currentArr[idx] === 'number' && Number.isFinite(currentArr[idx])
                          ? currentArr[idx]
                          : defaultVals[idx];
                      return (
                        <div key={`bless2-rank-place-${idx + 1}`}>
                          <label className="block text-[10px] font-bold text-slate-300 mb-0.5">
                            {idx + 1}.º Lugar (Block)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100000000}
                            step={1}
                            data-testid={`admin-bless2-rank-reward-input-${idx + 1}`}
                            value={placeVal}
                            onChange={(e) => {
                              const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                              setSpecialShipsSchedule((prev) => {
                                const baseArr = Array.isArray(prev.bless2.rankingRewardsByPlace)
                                  ? [...prev.bless2.rankingRewardsByPlace]
                                  : [...defaultVals];
                                while (baseArr.length < 7) {
                                  baseArr.push(defaultVals[baseArr.length] ?? 0);
                                }
                                baseArr[idx] = val;
                                return {
                                  ...prev,
                                  bless2: {
                                    ...prev.bless2,
                                    rankingRewardsByPlace: baseArr,
                                  },
                                };
                              });
                            }}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-mono font-bold text-emerald-300 focus:border-fuchsia-400 focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-fuchsia-300">
                      Cantidades que Bless 2 reparte · Ranking de Clanes (1.º, 2.º y 3.º Lugar)
                    </h4>
                    <span className="text-[10px] font-mono text-fuchsia-200/80">
                      Se reparte en partes iguales entre los miembros del Clan ganador (Block)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[0, 1, 2].map((idx) => {
                      const defaultClanVals = [150, 100, 50];
                      const currentClanArr = Array.isArray(
                        specialShipsSchedule.bless2.clanRankingRewardsByPlace
                      )
                        ? specialShipsSchedule.bless2.clanRankingRewardsByPlace
                        : defaultClanVals;
                      const clanPlaceVal =
                        typeof currentClanArr[idx] === 'number' &&
                        Number.isFinite(currentClanArr[idx])
                          ? currentClanArr[idx]
                          : defaultClanVals[idx];
                      return (
                        <div key={`bless2-clan-place-${idx + 1}`}>
                          <label className="block text-[10px] font-bold text-slate-300 mb-0.5">
                            {idx + 1}.º Lugar de Clan (Block Total)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100000000}
                            step={1}
                            data-testid={`admin-bless2-clan-reward-input-${idx + 1}`}
                            value={clanPlaceVal}
                            onChange={(e) => {
                              const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                              setSpecialShipsSchedule((prev) => {
                                const baseClanArr = Array.isArray(
                                  prev.bless2.clanRankingRewardsByPlace
                                )
                                  ? [...prev.bless2.clanRankingRewardsByPlace]
                                  : [...defaultClanVals];
                                while (baseClanArr.length < 3) {
                                  baseClanArr.push(defaultClanVals[baseClanArr.length] ?? 0);
                                }
                                baseClanArr[idx] = val;
                                return {
                                  ...prev,
                                  bless2: {
                                    ...prev.bless2,
                                    clanRankingRewardsByPlace: baseClanArr,
                                  },
                                };
                              });
                            }}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-mono font-bold text-amber-300 focus:border-fuchsia-400 focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Supervisión, Activación Progresiva / Manual y Observación en Vivo de las 6 Zonas (1–6) */}
        <div
          id="admin-section-zones-observer"
          data-testid="admin-zones-observer-card"
          className="scroll-mt-16 rounded-2xl border border-sky-500/45 bg-slate-900/92 p-5 shadow-xl space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
            <div className="flex items-start gap-2.5">
              <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-500/40 text-sky-300 shrink-0">
                <Network className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Supervisión, Activación y Observación de las Zonas (Zonas 1 a {TOTAL_GALAXY_ZONES})
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Por defecto la <strong className="text-emerald-300">Zona 1</strong> está activa y
                  las demás zonas se activan progresivamente a medida que se llena la zona anterior
                  (30/30 jugadores). Además, como Administrador puedes{' '}
                  <strong className="text-cyan-300">activar o desactivar manualmente</strong>{' '}
                  cualquier zona aunque esté llena o no la zona anterior.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                data-testid="admin-zone-observer-select"
                value={selectedObserverZoneId}
                onChange={(e) => setSelectedObserverZoneId(Number(e.target.value) || 1)}
                className="rounded-lg border border-sky-500/50 bg-slate-950 px-3 py-1.5 text-xs font-bold text-sky-200 focus:border-sky-400 focus:outline-none"
              >
                {Array.from({ length: TOTAL_GALAXY_ZONES }, (_, idx) => idx + 1).map((zId) => {
                  const sum = zoneSummaries.find((z) => z.zoneId === zId);
                  return (
                    <option key={zId} value={zId}>
                      Zona {zId}{' '}
                      {sum
                        ? `— ${sum.nameEs} (${sum.playerCount}/${sum.totalBases} ocupadas · ${
                            sum.isActive !== false ? 'ACTIVA' : 'INACTIVA'
                          })`
                        : ''}
                    </option>
                  );
                })}
              </select>

              <button
                type="button"
                data-testid="admin-enter-selected-zone-observer-btn"
                onClick={() => handleLaunchZoneObserver(selectedObserverZoneId)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-sky-500 to-cyan-600 hover:from-sky-400 hover:to-cyan-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 shadow-md cursor-pointer"
              >
                👁 Acceder y Observar Zona {selectedObserverZoneId}
              </button>

              <button
                type="button"
                data-testid="admin-refresh-zones-btn"
                disabled={zonesLoading}
                onClick={() => void fetchAdminZoneSummaries()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-3 py-1.5 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${zonesLoading ? 'animate-spin' : ''}`} />
                {zonesLoading ? 'Actualizando...' : 'Actualizar Zonas'}
              </button>
            </div>
          </div>

          <div
            data-testid="admin-zones-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {Array.from({ length: TOTAL_GALAXY_ZONES }, (_, idx) => idx + 1).map((zId) => {
              const sum = zoneSummaries.find((z) => z.zoneId === zId);
              const isSelected = selectedObserverZoneId === zId;
              const total = sum?.totalBases ?? 30;
              const occupied = sum?.playerCount ?? 0;
              const free = sum?.freeBasesCount ?? 30;
              const destroyed = Math.max(0, total - occupied - free);
              const playersCount = sum?.playerCount ?? 0;
              const overrideVal =
                sum?.adminOverride !== undefined
                  ? sum.adminOverride
                  : zoneActivationOverrides[zId] ?? null;
              const isZoneActive =
                sum?.isActive !== undefined
                  ? sum.isActive
                  : overrideVal === true
                  ? true
                  : overrideVal === false
                  ? false
                  : zId === 1;
              return (
                <div
                  key={zId}
                  data-testid={`admin-zone-card-${zId}`}
                  onClick={() => setSelectedObserverZoneId(zId)}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition cursor-pointer ${
                    isSelected
                      ? 'border-sky-400 bg-sky-950/35 ring-1 ring-sky-400/50'
                      : 'border-slate-800 bg-slate-950/80 hover:border-sky-500/40'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-white">ZONA {zId}</span>
                        <span
                          data-testid={`admin-zone-active-badge-${zId}`}
                          className={`px-2 py-0.5 rounded text-[0.65rem] font-extrabold border ${
                            isZoneActive
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                              : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                          }`}
                        >
                          {isZoneActive ? 'ACTIVA' : 'INACTIVA'}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[0.68rem] font-bold border ${
                          occupied > 0
                            ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                            : 'bg-slate-800 border-slate-700 text-slate-400'
                        }`}
                      >
                        {playersCount}/{total} Jugador(es)
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[0.72rem] text-sky-300 font-semibold truncate">
                        {sum?.nameEs || `Sector Galáctico ${zId}`}
                      </div>
                      <span className="text-[0.65rem] font-mono text-slate-400">
                        {overrideVal === true
                          ? 'Forzada Activa'
                          : overrideVal === false
                          ? 'Forzada Inactiva'
                          : 'Auto Progresiva'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 pt-1 text-center font-mono text-[0.7rem]">
                      <div className="rounded bg-slate-900/90 border border-slate-800 px-1.5 py-1">
                        <div className="text-slate-400 text-[0.62rem]">Ocupadas</div>
                        <div className="font-bold text-amber-300">
                          {occupied}/{total}
                        </div>
                      </div>
                      <div className="rounded bg-slate-900/90 border border-slate-800 px-1.5 py-1">
                        <div className="text-slate-400 text-[0.62rem]">Libres</div>
                        <div className="font-bold text-emerald-300">{free}</div>
                      </div>
                      <div className="rounded bg-slate-900/90 border border-slate-800 px-1.5 py-1">
                        <div className="text-slate-400 text-[0.62rem]">Destruidas</div>
                        <div className="font-bold text-rose-300">{destroyed}</div>
                      </div>
                    </div>

                    {/* Controles del Admin para Activar / Desactivar / Auto Progresivo */}
                    <div
                      className="grid grid-cols-3 gap-1 pt-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        data-testid={`admin-zone-activate-btn-${zId}`}
                        disabled={savingBusy}
                        onClick={() => void handleSetZoneActivationOverride(zId, true)}
                        className={`py-1 px-1.5 rounded text-[0.68rem] font-extrabold border transition cursor-pointer ${
                          overrideVal === true
                            ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-200'
                        }`}
                      >
                        Activar
                      </button>
                      <button
                        type="button"
                        data-testid={`admin-zone-deactivate-btn-${zId}`}
                        disabled={savingBusy}
                        onClick={() => void handleSetZoneActivationOverride(zId, false)}
                        className={`py-1 px-1.5 rounded text-[0.68rem] font-extrabold border transition cursor-pointer ${
                          overrideVal === false
                            ? 'bg-rose-500/30 border-rose-400 text-rose-200'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-rose-500/50 hover:text-rose-200'
                        }`}
                      >
                        Desactivar
                      </button>
                      <button
                        type="button"
                        data-testid={`admin-zone-auto-btn-${zId}`}
                        disabled={savingBusy}
                        onClick={() => void handleSetZoneActivationOverride(zId, null)}
                        className={`py-1 px-1.5 rounded text-[0.68rem] font-extrabold border transition cursor-pointer ${
                          overrideVal === null
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200'
                        }`}
                        title="Modo automático: se activa cuando se completa la zona anterior"
                      >
                        Auto
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid={`admin-observe-zone-btn-${zId}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLaunchZoneObserver(zId);
                    }}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-gradient-to-b from-sky-400 to-sky-600 hover:from-sky-300 hover:to-sky-500 text-slate-950 font-extrabold text-xs shadow cursor-pointer"
                  >
                    👁 Acceder a Zona {zId}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Supervisión de la Wallet del Juego (Dirección, Moneda Nativa y Tokens por Red) */}
        <div
          id="admin-section-game-wallet"
          data-testid="admin-game-wallet-card"
          className="scroll-mt-16 rounded-2xl border border-teal-500/40 bg-slate-900/90 p-5 shadow-xl space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
            <div className="flex items-start gap-2.5">
              <div className="p-2.5 rounded-xl bg-teal-500/15 border border-teal-500/40 text-teal-300 shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Supervisión de Wallet del Juego (Fondo Común)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Supervisa en tiempo real la dirección pública de la wallet del juego, su saldo de
                  moneda nativa y las reservas de cada token configurado en las redes EVM.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                data-testid="admin-game-wallet-network-filter"
                value={gameWalletNetworkFilter}
                onChange={(e) => {
                  const nextNet = e.target.value;
                  setGameWalletNetworkFilter(nextNet);
                  void fetchGameWalletBalances(sessionToken, nextNet);
                }}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-teal-400 focus:outline-none"
              >
                <option value="all">Todas las redes ({config?.networks.length || 0})</option>
                {config?.networks.map((net) => (
                  <option key={net.id} value={net.id}>
                    {net.networkName} (ID {net.chainId})
                  </option>
                ))}
              </select>
              <button
                type="button"
                data-testid="admin-refresh-game-wallet-btn"
                disabled={gameWalletLoading}
                onClick={() => void fetchGameWalletBalances(sessionToken, gameWalletNetworkFilter)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-white shadow cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${gameWalletLoading ? 'animate-spin' : ''}`}
                />
                {gameWalletLoading ? 'Consultando...' : 'Actualizar Saldos'}
              </button>
            </div>
          </div>

          {/* Dirección pública de la Wallet del Juego */}
          <div className="rounded-xl border border-teal-500/30 bg-slate-950/85 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-[0.72rem] font-bold uppercase tracking-wider text-teal-300">
                Dirección Pública de la Wallet del Juego
              </div>
              <div
                data-testid="admin-game-wallet-address"
                className="font-mono text-xs sm:text-sm font-bold text-white break-all mt-0.5"
              >
                {gameWalletAddress || 'Cargando dirección de la wallet del juego...'}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {gameWalletCheckedAt && (
                <span className="text-[0.72rem] text-slate-400">
                  Actualizado:{' '}
                  <strong className="text-slate-200">
                    {new Date(gameWalletCheckedAt).toLocaleTimeString()}
                  </strong>
                </span>
              )}
              <button
                type="button"
                data-testid="admin-copy-game-wallet-address-btn"
                disabled={!gameWalletAddress}
                onClick={() => void handleCopyGameWalletAddress()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-950/50 hover:bg-teal-900/60 disabled:opacity-40 px-3 py-1.5 text-xs font-semibold text-teal-200 cursor-pointer"
              >
                {copiedGameWalletAddr ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copiada
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copiar Dirección
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Dirección Interna del Juego en DIVI Mainnet */}
          <div
            data-testid="admin-game-divi-wallet-card"
            className="rounded-xl border border-rose-500/35 bg-slate-950/85 p-3.5 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[0.72rem] font-bold uppercase tracking-wider text-rose-300">
                  Dirección Interna del Juego en DIVI Mainnet (Moneda Nativa DIVI)
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[0.65rem] font-bold ${
                    gameDiviBalance.connected
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {gameDiviBalance.connected
                    ? `Mainnet Bloque #${gameDiviBalance.blockHeight.toLocaleString()}`
                    : 'IronDivi Mainnet'}
                </span>
              </div>
              <div
                data-testid="admin-game-divi-wallet-address"
                className="font-mono text-xs sm:text-sm font-bold text-white break-all mt-0.5"
              >
                {gameDiviAddress || 'Cargando dirección DIVI Mainnet del juego...'}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-[0.72rem] text-slate-300">
                <span>
                  Saldo Confirmado:{' '}
                  <strong className="text-emerald-300 font-mono">
                    {gameDiviBalance.confirmedDivi.toLocaleString(undefined, {
                      maximumFractionDigits: 8,
                    })}{' '}
                    DIVI
                  </strong>
                </span>
                {gameDiviBalance.pendingDivi > 0 && (
                  <span>
                    Pendiente:{' '}
                    <strong className="text-amber-300 font-mono">
                      +{gameDiviBalance.pendingDivi.toFixed(8)} DIVI
                    </strong>
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={diviLoading}
                onClick={() => void fetchAdminDiviConfig(sessionToken)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${diviLoading ? 'animate-spin' : ''}`} />
                Actualizar DIVI
              </button>
              <button
                type="button"
                data-testid="admin-copy-game-divi-address-btn"
                disabled={!gameDiviAddress}
                onClick={() => void handleCopyGameDiviAddress()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/50 hover:bg-rose-900/60 disabled:opacity-40 px-3 py-1.5 text-xs font-semibold text-rose-200 cursor-pointer"
              >
                {copiedGameDiviAddr ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copiada
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copiar DIVI
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Visualización protegida de Clave Privada de la Dirección del Juego (y otras direcciones del juego si existen, NUNCA de usuarios/jugadores) */}
          <div
            data-testid="admin-game-wallet-private-key-section"
            className="rounded-xl border border-amber-500/35 bg-slate-950/85 p-3.5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                    Clave Privada de la Dirección del Juego (Protegida con Clave de Admin)
                  </span>
                </div>
                <p className="text-[0.73rem] text-slate-300 mt-1">
                  Muestra únicamente la clave privada de la dirección actual del juego y otras direcciones propias del sistema si existen.{' '}
                  <strong className="text-amber-200">
                    Nunca muestra ni accede a ninguna dirección o clave de jugadores/usuarios.
                  </strong>
                </p>
              </div>
              {revealedGameWallets.length > 0 && (
                <button
                  type="button"
                  data-testid="admin-hide-game-wallet-private-key-btn"
                  onClick={handleHideRevealedGameWallets}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 cursor-pointer shrink-0"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Ocultar Clave Privada
                </button>
              )}
            </div>

            <form
              onSubmit={(e) => void handleRevealGameWallets(e)}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
            >
              <input
                type="password"
                data-testid="admin-reveal-wallet-password-input"
                value={revealWalletPasswordInput}
                onChange={(e) => setRevealWalletPasswordInput(e.target.value)}
                placeholder="Introduce la clave de acceso a admin para ver la clave privada del juego..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                data-testid="admin-reveal-wallet-private-key-btn"
                disabled={revealWalletLoading}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-slate-950 cursor-pointer shrink-0"
              >
                <KeyRound className="w-3.5 h-3.5" />
                {revealWalletLoading
                  ? 'Verificando Clave...'
                  : 'Ver Clave Privada del Juego'}
              </button>
            </form>

            {revealWalletError && (
              <div
                data-testid="admin-reveal-wallet-error"
                className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200 flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{revealWalletError}</span>
              </div>
            )}

            {revealedGameWallets.length > 0 && (
              <div
                data-testid="admin-revealed-game-wallets-list"
                className="space-y-2.5 pt-1"
              >
                {revealedGameWallets.map((gw) => (
                  <div
                    key={gw.id}
                    data-testid={`admin-revealed-game-wallet-item-${gw.id}`}
                    className="rounded-lg border border-amber-500/40 bg-amber-950/20 p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-amber-200">
                        {gw.label}
                      </span>
                      <span className="text-[0.68rem] uppercase font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                        {gw.isPrimary ? 'Dirección Actual del Juego' : 'Dirección del Sistema'}
                      </span>
                    </div>
                    <div className="text-[0.72rem] text-slate-300 font-mono break-all">
                      <span className="text-slate-400 font-sans font-semibold">Dirección Pública: </span>
                      {gw.address}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-slate-950/90 p-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="text-[0.66rem] uppercase tracking-wider font-bold text-amber-400">
                          Clave Privada (Exclusiva del Juego)
                        </div>
                        <div
                          data-testid={`admin-revealed-game-wallet-privkey-${gw.id}`}
                          className="font-mono text-xs font-bold text-emerald-300 break-all mt-0.5"
                        >
                          {gw.privateKey}
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid={`admin-copy-game-wallet-privkey-btn-${gw.id}`}
                        onClick={() => void handleCopyGameWalletPrivateKey(gw.id, gw.privateKey)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-900/40 hover:bg-amber-800/50 px-3 py-1.5 text-xs font-bold text-amber-100 cursor-pointer shrink-0"
                      >
                        {copiedPrivateKeyWalletId === gw.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            Copiada
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copiar Clave Privada
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {gameWalletError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/35 p-3 text-xs text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{gameWalletError}</span>
            </div>
          )}

          {/* Tarjetas organizadas por Red EVM */}
          {gameWalletBalances.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-400">
              {gameWalletLoading
                ? 'Consultando saldos de moneda nativa y tokens en las redes configuradas...'
                : 'Pulsa "Actualizar Saldos" para consultar las reservas on-chain de la wallet del juego.'}
            </div>
          ) : (
            <div
              data-testid="admin-game-wallet-networks-grid"
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5"
            >
              {gameWalletBalances.map((netSnap) => {
                const explorerBase = netSnap.blockExplorerUrl
                  ? netSnap.blockExplorerUrl.replace(/\/+$/, '')
                  : '';
                const explorerAddrHref =
                  explorerBase && gameWalletAddress
                    ? `${explorerBase}/address/${gameWalletAddress}`
                    : '';
                const erc20Tokens = netSnap.tokens.filter((t) => !t.isNativeCurrency);
                return (
                  <div
                    key={netSnap.networkId}
                    data-testid={`admin-wallet-net-card-${netSnap.networkId}`}
                    className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      {/* Encabezado de la red */}
                      <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <DynamicAssetIcon
                            iconUrl={netSnap.iconUrl}
                            symbol={netSnap.currencySymbol}
                            name={netSnap.networkName}
                            size="md"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-white truncate">
                              {netSnap.networkName}
                            </div>
                            <div className="text-[0.7rem] text-slate-400">
                              Chain ID: {netSnap.chainId} · {netSnap.currencySymbol}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[0.65rem] font-bold border ${
                              netSnap.rpcReachable
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                            }`}
                          >
                            {netSnap.rpcReachable ? 'RPC OK' : 'Sin respuesta'}
                          </span>
                          {explorerAddrHref && (
                            <a
                              href={explorerAddrHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Ver dirección en el explorador"
                              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Saldo de Moneda Nativa */}
                      <div className="rounded-lg border border-teal-500/25 bg-teal-950/20 px-2.5 py-2 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[0.68rem] uppercase font-bold text-teal-300">
                            Moneda Nativa
                          </div>
                          <div className="text-[0.7rem] text-slate-400">
                            {netSnap.currencySymbol} (Gas y reservas)
                          </div>
                        </div>
                        <div className="text-right font-mono text-sm font-extrabold text-white">
                          {netSnap.nativeBalance !== null
                            ? `${netSnap.nativeBalance.toLocaleString('en-US', {
                                maximumFractionDigits: 6,
                              })} ${netSnap.currencySymbol}`
                            : '—'}
                        </div>
                      </div>

                      {/* Saldos de Tokens ERC-20 configurados en esta red */}
                      <div className="space-y-1.5">
                        <div className="text-[0.68rem] font-bold uppercase tracking-wide text-slate-400">
                          Tokens Configurados ({erc20Tokens.length})
                        </div>
                        {erc20Tokens.length === 0 ? (
                          <div className="text-[0.72rem] text-slate-500 italic px-1">
                            Solo moneda nativa configurada en esta red.
                          </div>
                        ) : (
                          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
                            {erc20Tokens.map((tokSnap) => (
                              <div
                                key={tokSnap.tokenId}
                                className="rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 flex items-center justify-between gap-2"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <DynamicAssetIcon
                                    iconUrl={tokSnap.iconUrl}
                                    symbol={tokSnap.symbol}
                                    name={tokSnap.name}
                                    size="xs"
                                  />
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-100 truncate">
                                      {tokSnap.symbol}{' '}
                                      <span className="font-normal text-slate-400">
                                        ({tokSnap.name})
                                      </span>
                                    </div>
                                    <div className="text-[0.65rem] font-mono text-slate-500 truncate">
                                      {tokSnap.contractAddress}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right font-mono text-xs font-bold text-amber-300 shrink-0">
                                  {tokSnap.balance !== null
                                    ? tokSnap.balance.toLocaleString('en-US', {
                                        maximumFractionDigits: 6,
                                      })
                                    : '—'}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna 1: Perfil del Único Administrador */}
          <div
            id="admin-section-profile"
            className="scroll-mt-16 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <UserCheck className="w-5 h-5 text-cyan-400" />
              <div>
                <h2 className="text-sm font-bold text-white uppercase">
                  Usuario Administrador Único
                </h2>
                <p className="text-[0.72rem] text-slate-400">
                  Cambiar nombre de usuario o clave maestra
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveAdminProfile} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nombre de Usuario de Admin
                </label>
                <input
                  type="text"
                  data-testid="admin-change-username-input"
                  value={newUsernameInput}
                  onChange={(e) => setNewUsernameInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  placeholder="Nuevo nombre de usuario..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nueva Clave (opcional)
                </label>
                <input
                  type="password"
                  data-testid="admin-change-password-input"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  placeholder="Dejar en blanco para mantener la actual"
                />
              </div>

              <button
                type="submit"
                data-testid="admin-save-profile-btn"
                disabled={savingBusy}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Guardar Usuario Admin Cifrado
              </button>
            </form>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-[0.72rem] text-slate-400 space-y-1">
              <div className="font-semibold text-slate-300">Protección de Disco Cifrada:</div>
              <p>
                Solamente existe un único registro de administrador (`SINGLE_ADMIN_ROOT`). Sus
                credenciales y la configuración de la red están selladas con AES-256-GCM y
                HMAC-SHA256 en disco para que nadie pueda modificarlas ni acceder por fuera.
              </p>
            </div>
          </div>

          {/* Columna 2: Configuración de Token o Solo Moneda Nativa */}
          <div
            id="admin-section-token"
            className="scroll-mt-16 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Coins className="w-5 h-5 text-amber-400" />
              <div>
                <h2 className="text-sm font-bold text-white uppercase">
                  Token y Moneda Nativa de la Red
                </h2>
                <p className="text-[0.72rem] text-slate-400">
                  Contrato del token o modo solo moneda nativa
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveTokenAndCurrencyConfig} className="space-y-3.5">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Modo de Activo en la Wallet
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    data-testid="admin-mode-token-and-native-btn"
                    onClick={() => setUseNativeCurrencyOnly(false)}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs transition cursor-pointer ${
                      !useNativeCurrencyOnly
                        ? 'border-cyan-400 bg-cyan-950/40 text-white'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold">
                      Usar Token (Contrato ERC-20) + Moneda Nativa
                    </div>
                    <div className="text-[0.72rem] opacity-80">
                      La wallet usa el contrato del token configurado para el intercambio y la
                      moneda nativa para el gas.
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid="admin-mode-native-only-btn"
                    onClick={() => setUseNativeCurrencyOnly(true)}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs transition cursor-pointer ${
                      useNativeCurrencyOnly
                        ? 'border-emerald-400 bg-emerald-950/40 text-white'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold">
                      Solo Moneda Nativa ({activeNet?.currencySymbol || 'BLESS'}) — Sin Token
                    </div>
                    <div className="text-[0.72rem] opacity-80">
                      La wallet NO necesitará ningún token; todas las operaciones y saldos usarán
                      únicamente la moneda nativa de la red configurada.
                    </div>
                  </button>
                </div>
              </div>

              {!useNativeCurrencyOnly && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Contrato del Token (Dirección EVM)
                    </label>
                    <input
                      type="text"
                      data-testid="admin-token-contract-input"
                      value={tokenContractAddress}
                      onChange={(e) => setTokenContractAddress(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                      placeholder="0xCF3a7ACd066Aa9556E000F59199338bCE92AF850"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Símbolo del Token
                      </label>
                      <input
                        type="text"
                        data-testid="admin-token-symbol-input"
                        value={tokenSymbol}
                        onChange={(e) => setTokenSymbol(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                        placeholder="WBLESS"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Decimales
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={36}
                        value={tokenDecimals}
                        onChange={(e) => setTokenDecimals(Number(e.target.value) || 18)}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Mínimos de Intercambio (Editables por el Administrador) */}
              <div className="space-y-2.5 pt-2 border-t border-slate-800">
                <div className="text-xs font-bold text-amber-300">
                  Mínimos de Intercambio en el Exchange (Block ⇄ Token)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[0.72rem] font-semibold text-slate-300 mb-1">
                      Mínimo de Block por Token (Defecto: 25,000)
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      data-testid="admin-min-block-to-token-input"
                      value={minBlockToTokenSwap}
                      onChange={(e) => setMinBlockToTokenSwap(Math.max(1, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                      placeholder="25000"
                    />
                  </div>
                  <div>
                    <label className="block text-[0.72rem] font-semibold text-slate-300 mb-1">
                      Mínimo de Token por Block (Defecto: 1)
                    </label>
                    <input
                      type="number"
                      min={0.0001}
                      step="any"
                      data-testid="admin-min-token-to-block-input"
                      value={minTokenToBlockSwap}
                      onChange={(e) => setMinTokenToBlockSwap(Number(e.target.value) || 0)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white focus:border-cyan-400 focus:outline-none"
                      placeholder="1"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                data-testid="admin-save-token-config-btn"
                disabled={savingBusy}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Guardar Configuración de Token / Moneda y Mínimos
              </button>
            </form>
          </div>

          {/* Columna 3: Redes Blockchain (Editar y Agregar) */}
          <div
            id="admin-section-networks"
            className="scroll-mt-16 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Network className="w-5 h-5 text-emerald-400" />
                <div>
                  <h2 className="text-sm font-bold text-white uppercase">Redes Blockchain</h2>
                  <p className="text-[0.72rem] text-slate-400">
                    Por defecto la red Blessing configurada
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="admin-add-network-toggle-btn"
                onClick={() => setIsAddingNewNetwork((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-2.5 py-1 text-[0.72rem] font-semibold text-emerald-300 hover:bg-emerald-900/50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {isAddingNewNetwork ? 'Cancelar' : 'Agregar Red'}
              </button>
            </div>

            {/* Selector de redes configuradas */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Redes Guardadas (Selecciona la Red Activa)
              </label>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {config?.networks.map((net) => {
                  const isActive = net.id === config.activeNetworkId;
                  return (
                    <div
                      key={net.id}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs ${
                        isActive
                          ? 'border-emerald-400 bg-emerald-950/35 text-white'
                          : 'border-slate-800 bg-slate-950/70 text-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNetwork({ ...net });
                          void handleSelectActiveNetwork(net.id);
                        }}
                        className="flex-1 text-left cursor-pointer flex items-center gap-2 min-w-0"
                      >
                        <DynamicAssetIcon
                          iconUrl={net.iconUrl}
                          symbol={net.currencySymbol}
                          name={net.networkName}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold flex items-center gap-1.5 flex-wrap">
                            <span>{net.networkName}</span>
                            <span className="text-[0.68rem] text-slate-400">
                              (ID: {net.chainId} · {net.currencySymbol})
                            </span>
                            {isActive && (
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.2 text-[0.65rem] text-emerald-300">
                                ACTIVA
                              </span>
                            )}
                          </div>
                          <div className="text-[0.68rem] text-slate-400 truncate max-w-[200px]">
                            {net.rpcUrl}
                          </div>
                        </div>
                      </button>

                      {config.networks.length > 1 && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteNetwork(net.id)}
                          title="Eliminar red"
                          className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Formulario para agregar nueva red */}
            {isAddingNewNetwork ? (
              <form
                onSubmit={handleAddNewNetwork}
                className="space-y-2.5 rounded-xl border border-emerald-500/30 bg-slate-950/80 p-3"
              >
                <div className="text-xs font-bold text-emerald-300">
                  Agregar Nueva Red Blockchain
                </div>
                <div>
                  <label className="block text-[0.72rem] text-slate-400 mb-0.5">Nombre de Red</label>
                  <input
                    type="text"
                    data-testid="admin-new-net-name-input"
                    value={newNetName}
                    onChange={(e) => setNewNetName(e.target.value)}
                    placeholder="Ej. Blessing Mainnet"
                    className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[0.72rem] text-slate-400 mb-0.5">Chain ID</label>
                    <input
                      type="number"
                      data-testid="admin-new-net-chainid-input"
                      value={newNetChainId}
                      onChange={(e) => setNewNetChainId(e.target.value)}
                      placeholder="797966"
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[0.72rem] text-slate-400 mb-0.5">
                      Símbolo Moneda Nativa
                    </label>
                    <input
                      type="text"
                      data-testid="admin-new-net-symbol-input"
                      value={newNetSymbol}
                      onChange={(e) => setNewNetSymbol(e.target.value)}
                      placeholder="BLESS"
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[0.72rem] text-slate-400 mb-0.5">RPC URL</label>
                  <input
                    type="text"
                    data-testid="admin-new-net-rpc-input"
                    value={newNetRpcUrl}
                    onChange={(e) => setNewNetRpcUrl(e.target.value)}
                    placeholder="http://192.168.100.42:3000/api/rpc/aurora/797966"
                    className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-[0.72rem] text-slate-400 mb-0.5">
                    Block Explorer URL (opcional)
                  </label>
                  <input
                    type="text"
                    value={newNetExplorer}
                    onChange={(e) => setNewNetExplorer(e.target.value)}
                    placeholder="http://192.168.100.42:4000"
                    className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 text-[0.72rem] text-slate-300 mb-0.5">
                    <ImageIcon className="w-3 h-3 text-cyan-400" />
                    Icono / Imagen de la Red (URL o URI)
                  </label>
                  <div className="flex items-center gap-2">
                    <DynamicAssetIcon
                      iconUrl={newNetIconUrl}
                      symbol={newNetSymbol || 'NET'}
                      name={newNetName || 'Red'}
                      size="md"
                    />
                    <input
                      type="text"
                      data-testid="admin-new-net-icon-input"
                      value={newNetIconUrl}
                      onChange={(e) => setNewNetIconUrl(e.target.value)}
                      placeholder="https://... o ipfs://... o /assets/chains/polygon.svg"
                      className="flex-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  data-testid="admin-create-network-submit-btn"
                  disabled={savingBusy}
                  className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  Agregar y Activar Red
                </button>
              </form>
            ) : (
              editingNetwork && (
                <form
                  onSubmit={handleSaveEditedNetwork}
                  className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <div className="text-xs font-bold text-cyan-300">
                    Editar Red Seleccionada ({editingNetwork.networkName})
                  </div>
                  <div>
                    <label className="block text-[0.72rem] text-slate-400 mb-0.5">Nombre de Red</label>
                    <input
                      type="text"
                      data-testid="admin-edit-net-name-input"
                      value={editingNetwork.networkName}
                      onChange={(e) =>
                        setEditingNetwork({ ...editingNetwork, networkName: e.target.value })
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[0.72rem] text-slate-400 mb-0.5">Chain ID</label>
                      <input
                        type="number"
                        data-testid="admin-edit-net-chainid-input"
                        value={editingNetwork.chainId}
                        onChange={(e) =>
                          setEditingNetwork({
                            ...editingNetwork,
                            chainId: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[0.72rem] text-slate-400 mb-0.5">
                        Moneda Nativa
                      </label>
                      <input
                        type="text"
                        data-testid="admin-edit-net-symbol-input"
                        value={editingNetwork.currencySymbol}
                        onChange={(e) =>
                          setEditingNetwork({
                            ...editingNetwork,
                            currencySymbol: e.target.value,
                          })
                        }
                        className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[0.72rem] text-slate-400 mb-0.5">RPC URL</label>
                    <input
                      type="text"
                      data-testid="admin-edit-net-rpc-input"
                      value={editingNetwork.rpcUrl}
                      onChange={(e) =>
                        setEditingNetwork({ ...editingNetwork, rpcUrl: e.target.value })
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[0.72rem] text-slate-400 mb-0.5">
                      Block Explorer URL
                    </label>
                    <input
                      type="text"
                      value={editingNetwork.blockExplorerUrl}
                      onChange={(e) =>
                        setEditingNetwork({
                          ...editingNetwork,
                          blockExplorerUrl: e.target.value,
                        })
                      }
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1 text-[0.72rem] text-slate-300 mb-0.5">
                      <ImageIcon className="w-3 h-3 text-cyan-400" />
                      Icono / Imagen de la Red (URL o URI)
                    </label>
                    <div className="flex items-center gap-2">
                      <DynamicAssetIcon
                        iconUrl={editingNetwork.iconUrl}
                        symbol={editingNetwork.currencySymbol}
                        name={editingNetwork.networkName}
                        size="md"
                      />
                      <input
                        type="text"
                        data-testid="admin-edit-net-icon-input"
                        value={editingNetwork.iconUrl || ''}
                        onChange={(e) =>
                          setEditingNetwork({
                            ...editingNetwork,
                            iconUrl: e.target.value,
                          })
                        }
                        placeholder="https://... o ipfs://... o /assets/chains/polygon.svg"
                        className="flex-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    data-testid="admin-save-network-btn"
                    disabled={savingBusy}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Guardar Cambios de Red
                  </button>
                </form>
              )
            )}
          </div>
        </div>

        {/* 3.4. WALLET INTERNA DIVI MAINNET — PERMISO DE USUARIOS (INACTIVA POR DEFECTO) Y PRECIOS DIVI EN EXCHANGE */}
        <div
          id="admin-section-divi-mainnet"
          data-testid="admin-divi-config-card"
          className="scroll-mt-16 mt-5 rounded-2xl border border-rose-500/45 bg-slate-900/90 p-5 shadow-xl space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-red-700 flex items-center justify-center font-black text-white text-sm shadow">
                D
              </div>
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Wallet Interna DIVI Mainnet (IronDivi) · Permiso y Precios Exchange
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Exclusivamente DIVI Mainnet (moneda nativa DIVI, sin token). Por defecto inactiva.
                  Al activarla, los usuarios podrán crear/usar su Wallet DIVI no custodial y seleccionarla en el Exchange.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="admin-toggle-divi-enabled-btn"
                disabled={diviSaving}
                onClick={() => void handleSaveAdminDiviConfig(!diviEnabledForUsers)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-extrabold shadow cursor-pointer transition ${
                  diviEnabledForUsers
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200'
                }`}
              >
                <span
                  className={`inline-block w-2.5 h-2.5 rounded-full ${
                    diviEnabledForUsers ? 'bg-emerald-200' : 'bg-rose-400'
                  }`}
                />
                {diviEnabledForUsers
                  ? 'ACTIVA para Usuarios (Click para Desactivar)'
                  : 'INACTIVA por Defecto (Click para Activar)'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-1">
              <label className="block text-[0.7rem] font-bold uppercase text-rose-300">
                Block por 1 DIVI (Compra)
              </label>
              <input
                type="number"
                step="any"
                min="0.0001"
                data-testid="admin-divi-blocks-per-coin-input"
                value={diviBlocksPerCoin}
                onChange={(e) => setDiviBlocksPerCoin(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono text-white focus:border-rose-400 focus:outline-none"
              />
              <div className="text-[0.68rem] text-slate-400">
                Cuántos Block recibe el jugador por cada 1 DIVI.
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-1">
              <label className="block text-[0.7rem] font-bold uppercase text-rose-300">
                DIVI por 1 Block (Venta)
              </label>
              <input
                type="number"
                step="any"
                min="0.00000001"
                data-testid="admin-divi-coin-per-block-input"
                value={diviCoinPerBlock}
                onChange={(e) => setDiviCoinPerBlock(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono text-white focus:border-rose-400 focus:outline-none"
              />
              <div className="text-[0.68rem] text-slate-400">
                Cuántos DIVI recibe el jugador por cada 1 Block vendido.
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-1">
              <label className="block text-[0.7rem] font-bold uppercase text-amber-300">
                Mínimo DIVI para Comprar Block
              </label>
              <input
                type="number"
                step="any"
                min="0.001"
                data-testid="admin-divi-min-buy-input"
                value={diviMinBuyCoin}
                onChange={(e) => setDiviMinBuyCoin(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono text-white focus:border-amber-400 focus:outline-none"
              />
              <div className="text-[0.68rem] text-slate-400">
                Mínimo de moneda nativa DIVI por compra.
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-1">
              <label className="block text-[0.7rem] font-bold uppercase text-amber-300">
                Mínimo Block para Vender por DIVI
              </label>
              <input
                type="number"
                step="1"
                min="1"
                data-testid="admin-divi-min-sell-input"
                value={diviMinSellBlocks}
                onChange={(e) => setDiviMinSellBlocks(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono text-white focus:border-amber-400 focus:outline-none"
              />
              <div className="text-[0.68rem] text-slate-400">
                Mínimo de Block por retiro hacia DIVI.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[0.72rem] text-slate-400">
              RPC Oficial: <span className="font-mono text-slate-200">https://app.irondivi.com/api/rpc/</span> · Solo DIVI Mainnet · Las claves privadas de los jugadores son 100% no custodiales y nunca visibles para el Admin.
            </p>
            <button
              type="button"
              data-testid="admin-save-divi-config-btn"
              disabled={diviSaving}
              onClick={() => void handleSaveAdminDiviConfig()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white shadow cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {diviSaving ? 'Guardando DIVI...' : 'Guardar Configuración DIVI'}
            </button>
          </div>
        </div>

        {/* 3.5. CATÁLOGO MULTI-RED EVM, TOKENS, PRECIOS Y CHECKLIST DE USUARIOS PARA EL EXCHANGE */}
        <div
          id="admin-section-exchange-catalog"
          data-testid="admin-exchange-catalog-card"
          className="scroll-mt-16 mt-5 rounded-2xl border border-indigo-500/40 bg-slate-900/90 p-5 shadow-xl space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <CheckSquare className="w-5 h-5 text-indigo-400" />
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Exchange Multi-Red EVM · Tokens, Precios y Checklist de Usuarios
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Configura los contratos de tokens por red EVM, precio de Block por Token, cantidad
                  de Token por Block, mínimo de Block y marca en el checklist qué redes y tokens
                  pueden usar los jugadores. Al guardar, queda disponible automáticamente sin avisar.
                </p>
              </div>
            </div>
            <button
              type="button"
              data-testid="admin-save-checklist-btn"
              disabled={savingBusy}
              onClick={() => void handleSaveExchangeChecklist()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white shadow cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Guardar Checklist (Redes y Tokens)
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Sub-columna A (7 cols): Checklists de Redes y Tokens habilitados */}
            <div className="xl:col-span-7 space-y-4">
              {/* Checklist 1: Redes EVM */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                    1. Checklist de Redes EVM Habilitadas para Usuarios
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingNewNetwork(true);
                      scrollToAdminSection('admin-section-networks');
                    }}
                    className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-950/40 px-2 py-0.5 text-[0.72rem] font-semibold text-emerald-300 hover:bg-emerald-900/50 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Agregar Red EVM
                  </button>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {config?.networks.map((net) => {
                    const checked = networksEnabledDraft[net.id] ?? net.enabledForUsers !== false;
                    const enabledTokCount = tokenList.filter(
                      (t) =>
                        t.networkId === net.id &&
                        (tokensEnabledDraft[t.id] ?? t.enabledForUsers !== false)
                    ).length;
                    return (
                      <label
                        key={net.id}
                        data-testid={`admin-checklist-network-${net.id}`}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs cursor-pointer transition ${
                          checked
                            ? 'border-emerald-500/50 bg-emerald-950/25 text-white'
                            : 'border-slate-800 bg-slate-900/60 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            data-testid={`admin-checklist-network-checkbox-${net.id}`}
                            checked={checked}
                            onChange={(e) =>
                              setNetworksEnabledDraft((prev) => ({
                                ...prev,
                                [net.id]: e.target.checked,
                              }))
                            }
                            className="h-4 w-4 rounded accent-emerald-500 cursor-pointer"
                          />
                          <DynamicAssetIcon
                            iconUrl={net.iconUrl}
                            symbol={net.currencySymbol}
                            name={net.networkName}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-bold truncate">
                              {net.networkName}{' '}
                              <span className="text-[0.72rem] font-normal text-slate-400">
                                (Chain ID: {net.chainId} · {net.currencySymbol})
                              </span>
                            </div>
                            <div className="text-[0.68rem] font-mono text-slate-500 truncate">
                              {net.rpcUrl}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded px-2 py-0.5 text-[0.68rem] font-bold ${
                            checked && enabledTokCount > 0
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : checked
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {checked
                            ? `${enabledTokCount} token${enabledTokCount === 1 ? '' : 's'} activo${enabledTokCount === 1 ? '' : 's'}`
                            : 'Oculta en Exchange'}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Checklist 2: Tokens configurados */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-wide text-amber-300">
                    2. Checklist de Tokens Disponibles en el Exchange ({tokenList.length})
                  </div>
                  <button
                    type="button"
                    data-testid="admin-new-token-reset-btn"
                    onClick={() => resetExchangeTokenForm()}
                    className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 text-[0.72rem] font-semibold text-amber-300 hover:bg-amber-900/50 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Nuevo Token
                  </button>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {tokenList.map((tok) => {
                    const parentNet = config?.networks.find((n) => n.id === tok.networkId);
                    const checked = tokensEnabledDraft[tok.id] ?? tok.enabledForUsers !== false;
                    const isEditing = editingTokenId === tok.id;
                    return (
                      <div
                        key={tok.id}
                        data-testid={`admin-checklist-token-${tok.id}`}
                        className={`rounded-lg border p-2.5 text-xs transition ${
                          isEditing
                            ? 'border-cyan-400 bg-cyan-950/30'
                            : checked
                            ? 'border-amber-500/40 bg-slate-900/90'
                            : 'border-slate-800 bg-slate-950/60 opacity-75'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              data-testid={`admin-checklist-token-checkbox-${tok.id}`}
                              checked={checked}
                              onChange={(e) =>
                                setTokensEnabledDraft((prev) => ({
                                  ...prev,
                                  [tok.id]: e.target.checked,
                                }))
                              }
                              className="mt-0.5 h-4 w-4 rounded accent-amber-500 cursor-pointer"
                            />
                            <DynamicAssetIcon
                              iconUrl={tok.iconUrl || parentNet?.iconUrl}
                              symbol={tok.symbol}
                              name={tok.name}
                              size="sm"
                              className="mt-0.5"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-extrabold text-white">{tok.symbol}</span>
                                <span className="text-slate-400">({tok.name})</span>
                                <span className="rounded bg-indigo-500/20 border border-indigo-400/30 px-1.5 py-0.5 text-[0.68rem] font-semibold text-indigo-200">
                                  {parentNet?.networkName || tok.networkId}
                                </span>
                                {tok.isNativeCurrency && (
                                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[0.68rem] font-semibold text-emerald-300">
                                    Moneda Nativa
                                  </span>
                                )}
                              </div>
                              {!tok.isNativeCurrency && (
                                <div className="text-[0.68rem] font-mono text-slate-400 truncate mt-0.5">
                                  Contrato: {tok.contractAddress} ({tok.decimals} dec)
                                </div>
                              )}
                              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[0.72rem] text-slate-300">
                                <span>
                                  <strong className="text-emerald-300">
                                    1 {tok.symbol} = {tok.blocksPerToken.toLocaleString()} Block
                                  </strong>
                                </span>
                                <span>
                                  <strong className="text-amber-300">
                                    1 Block = {tok.tokensPerBlock} {tok.symbol}
                                  </strong>
                                </span>
                                <span className="text-slate-400">
                                  Mín. Block: {tok.minBlockToTokenSwap.toLocaleString()} · Mín.{' '}
                                  {tok.symbol}: {tok.minTokenToBlockSwap}
                                </span>
                              </div>
                            </div>
                          </label>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              data-testid={`admin-edit-token-btn-${tok.id}`}
                              onClick={() => handleLoadTokenIntoEditor(tok)}
                              title="Editar token y precios"
                              className="p-1.5 rounded bg-slate-800 hover:bg-cyan-700 text-slate-300 hover:text-white cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {tokenList.length > 1 && (
                              <button
                                type="button"
                                data-testid={`admin-delete-token-btn-${tok.id}`}
                                onClick={() => void handleDeleteExchangeToken(tok.id)}
                                title="Eliminar token"
                                className="p-1.5 rounded bg-slate-800 hover:bg-rose-700 text-slate-300 hover:text-white cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sub-columna B (5 cols): Formulario Agregar / Editar Token */}
            <div className="xl:col-span-5">
              <form
                onSubmit={handleSaveExchangeToken}
                data-testid="admin-token-editor-form"
                className="rounded-xl border border-indigo-500/35 bg-slate-950/80 p-4 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="text-xs font-extrabold uppercase text-cyan-300">
                    {editingTokenId
                      ? `Editando Token (${tokFormSymbol || 'Token'})`
                      : 'Agregar Nuevo Token al Exchange'}
                  </div>
                  {editingTokenId && (
                    <button
                      type="button"
                      onClick={() => resetExchangeTokenForm()}
                      className="text-[0.72rem] text-slate-400 hover:text-white cursor-pointer"
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-[0.72rem] font-semibold text-slate-300 mb-1">
                    Red EVM a Utilizar
                  </label>
                  <select
                    data-testid="admin-tok-form-network-select"
                    value={tokFormNetworkId}
                    onChange={(e) => setTokFormNetworkId(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {config?.networks.map((net) => (
                      <option key={net.id} value={net.id}>
                        {net.networkName} (Chain ID {net.chainId} · {net.currencySymbol})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[0.72rem] font-semibold text-slate-300 mb-1">
                      Nombre del Token
                    </label>
                    <input
                      type="text"
                      data-testid="admin-tok-form-name-input"
                      value={tokFormName}
                      onChange={(e) => setTokFormName(e.target.value)}
                      placeholder="Ej. Tether USD"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[0.72rem] font-semibold text-slate-300 mb-1">
                      Símbolo del Token
                    </label>
                    <input
                      type="text"
                      data-testid="admin-tok-form-symbol-input"
                      value={tokFormSymbol}
                      onChange={(e) => setTokFormSymbol(e.target.value)}
                      placeholder="Ej. USDT"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs uppercase text-white"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="admin-tok-form-is-native-checkbox"
                    checked={tokFormIsNative}
                    onChange={(e) => setTokFormIsNative(e.target.checked)}
                    className="h-4 w-4 rounded accent-emerald-500"
                  />
                  <span>Usar como Moneda Nativa de esta red (sin contrato ERC-20)</span>
                </label>

                {!tokFormIsNative && (
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-[0.72rem] font-semibold text-slate-300 mb-1">
                        Contrato del Token (0x...)
                      </label>
                      <input
                        type="text"
                        data-testid="admin-tok-form-contract-input"
                        value={tokFormContract}
                        onChange={(e) => setTokFormContract(e.target.value)}
                        placeholder="0x..."
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[0.72rem] font-semibold text-slate-300 mb-1">
                        Decimales
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={36}
                        data-testid="admin-tok-form-decimals-input"
                        value={tokFormDecimals}
                        onChange={(e) => setTokFormDecimals(Number(e.target.value) || 18)}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="flex items-center gap-1 text-[0.72rem] font-semibold text-slate-300 mb-1">
                    <ImageIcon className="w-3 h-3 text-amber-400" />
                    Icono / Imagen del Token (URL o URI)
                  </label>
                  <div className="flex items-center gap-2">
                    <DynamicAssetIcon
                      iconUrl={tokFormIconUrl}
                      symbol={tokFormSymbol || 'TOK'}
                      name={tokFormName || 'Token'}
                      size="md"
                    />
                    <input
                      type="text"
                      data-testid="admin-tok-form-icon-input"
                      value={tokFormIconUrl}
                      onChange={(e) => setTokFormIconUrl(e.target.value)}
                      placeholder="https://... o ipfs://... o /assets/chains/ethereum.svg"
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800">
                  <div>
                    <label className="block text-[0.72rem] font-semibold text-emerald-300 mb-1">
                      Block por 1 Token (Precio)
                    </label>
                    <input
                      type="number"
                      min={0.0001}
                      step="any"
                      data-testid="admin-tok-form-blocks-per-token-input"
                      value={tokFormBlocksPerToken}
                      onChange={(e) => setTokFormBlocksPerToken(e.target.value)}
                      placeholder="200"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[0.72rem] font-semibold text-amber-300 mb-1">
                      Token por 1 Block
                    </label>
                    <input
                      type="number"
                      min={0.000001}
                      step="any"
                      data-testid="admin-tok-form-tokens-per-block-input"
                      value={tokFormTokensPerBlock}
                      onChange={(e) => setTokFormTokensPerBlock(e.target.value)}
                      placeholder="0.0033"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[0.72rem] font-semibold text-slate-300 mb-1">
                      Cantidad Mínima de Block
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      data-testid="admin-tok-form-min-block-input"
                      value={tokFormMinBlock}
                      onChange={(e) => setTokFormMinBlock(e.target.value)}
                      placeholder="25000"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[0.72rem] font-semibold text-slate-300 mb-1">
                      Cantidad Mínima de Token
                    </label>
                    <input
                      type="number"
                      min={0.0001}
                      step="any"
                      data-testid="admin-tok-form-min-token-input"
                      value={tokFormMinToken}
                      onChange={(e) => setTokFormMinToken(e.target.value)}
                      placeholder="1"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-indigo-200 cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="admin-tok-form-enabled-checkbox"
                    checked={tokFormEnabledForUsers}
                    onChange={(e) => setTokFormEnabledForUsers(e.target.checked)}
                    className="h-4 w-4 rounded accent-indigo-500"
                  />
                  <span>Habilitado para que los usuarios lo elijan en el Exchange</span>
                </label>

                <button
                  type="submit"
                  data-testid="admin-tok-form-submit-btn"
                  disabled={savingBusy}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-3 py-2 text-xs font-extrabold text-white shadow cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {editingTokenId
                    ? 'Guardar Cambios del Token'
                    : 'Agregar y Guardar Token en el Exchange'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* 4. MODO PRUEBA (SOLO ACTIVABLE POR EL ADMIN · DESACTIVADO POR DEFECTO) */}
        <div
          id="admin-section-test-mode"
          data-testid="admin-test-mode-card"
          className="scroll-mt-16 mt-5 rounded-2xl border border-slate-800 bg-slate-900/85 p-5 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2.5 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-emerald-400" />
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Modo Prueba (Bots en Bases Libres)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Por defecto viene desactivado. Si está activado, toda base que no pertenezca a un
                  jugador humano la usará un Bot y jugará como si fuera humano. Si alguien compra
                  una de esas bases, se quita ese Bot quitando todos sus logros y la usa quien la
                  compra.
                </p>
              </div>
            </div>

            <span
              data-testid="admin-test-mode-status-badge"
              className={`px-3 py-1 rounded-lg text-xs font-extrabold border ${
                testModeEnabled
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {testModeEnabled ? 'MODO PRUEBA: ACTIVADO' : 'MODO PRUEBA: DESACTIVADO (POR DEFECTO)'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Selector Activar / Desactivar Modo Prueba */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2.5">
              <div className="text-xs font-bold text-slate-200">
                Estado del Modo Prueba (Exclusivo Admin)
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="admin-test-mode-disable-btn"
                  onClick={() => setTestModeEnabled(false)}
                  className={`rounded-lg px-3 py-2.5 text-xs font-extrabold border transition cursor-pointer ${
                    !testModeEnabled
                      ? 'bg-rose-500/20 border-rose-400 text-rose-200 shadow'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Desactivado (Por Defecto)
                </button>
                <button
                  type="button"
                  data-testid="admin-test-mode-enable-btn"
                  onClick={() => setTestModeEnabled(true)}
                  className={`rounded-lg px-3 py-2.5 text-xs font-extrabold border transition cursor-pointer ${
                    testModeEnabled
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Activado (Bots Activos)
                </button>
              </div>
            </div>

            {/* Selector de Inteligencia / Comportamiento del Bot: Fácil, Medio y Alto */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2.5">
              <div className="text-xs font-bold text-slate-200">
                Nivel de Inteligencia de los Bots (Fácil, Medio, Alto)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    {
                      id: 'easy',
                      label: 'Fácil',
                      desc: 'Naves básicas y patrulla local',
                    },
                    {
                      id: 'medium',
                      label: 'Medio',
                      desc: 'Flota media, mejoras y defensa activa',
                    },
                    {
                      id: 'hard',
                      label: 'Alto',
                      desc: 'Máxima inteligencia táctica, Cruceros y mejoras',
                    },
                  ] as const
                ).map((opt) => {
                  const isSel = testModeBotDifficulty === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`admin-bot-difficulty-${opt.id}-btn`}
                      onClick={() => setTestModeBotDifficulty(opt.id)}
                      className={`rounded-lg p-2.5 text-left border transition cursor-pointer ${
                        isSel
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-extrabold">{opt.label}</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                        {opt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              data-testid="admin-save-test-mode-btn"
              disabled={savingBusy}
              onClick={async () => {
                if (!sessionToken) return;
                setFeedbackMsg(null);
                setErrorMsg(null);
                setSavingBusy(true);
                try {
                  const res = await fetch('/api/admin/config', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${sessionToken}`,
                    },
                    body: JSON.stringify({
                      testModeEnabled,
                      testModeBotDifficulty,
                      renderFps,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.ok) {
                    setErrorMsg(data.error || 'No se pudo guardar la configuración del Modo Prueba.');
                    return;
                  }
                  syncLocalEditorsFromConfig(data.config, adminUsername);
                  setFeedbackMsg(
                    `Modo Prueba ${
                      data.config.testModeEnabled ? 'ACTIVADO' : 'DESACTIVADO'
                    } (Inteligencia de Bots: ${
                      data.config.testModeBotDifficulty === 'hard'
                        ? 'Alto'
                        : data.config.testModeBotDifficulty === 'easy'
                        ? 'Fácil'
                        : 'Medio'
                    }) guardado cifrado en disco.`
                  );
                } catch (err) {
                  setErrorMsg(
                    (err as Error)?.message || 'Error al guardar la configuración del Modo Prueba.'
                  );
                } finally {
                  setSavingBusy(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shadow-lg"
            >
              <Save className="w-3.5 h-3.5" />
              Guardar Modo Prueba y Dificultad de Bots
            </button>
          </div>
        </div>

        {/* 5. PROGRAMACIÓN DE FPS DE RENDERIZADO VISUAL (60 FPS, 45 FPS, 30 FPS · POR DEFECTO 60 FPS · EXCLUSIVO ADMIN) */}
        <div
          id="admin-section-render-fps"
          data-testid="admin-render-fps-card"
          className="scroll-mt-16 mt-5 rounded-2xl border border-fuchsia-500/40 bg-slate-900/90 p-5 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2.5 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Programación de Renderizado Visual (60 FPS · 45 FPS · 30 FPS)
                </h2>
                <span className="rounded bg-fuchsia-500/20 border border-fuchsia-400/50 px-2 py-0.5 text-[0.68rem] font-extrabold text-fuchsia-200">
                  Exclusivo Admin
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Por defecto está configurado a <strong className="text-white">60 FPS</strong>. Los
                FPS visuales del cliente son independientes de la frecuencia de comunicación del
                servidor ({SERVER_SIMULATION_TICK_RATE_HZ} ticks/s con deltas diferenciales de flota
                e interpolación continua en el cliente). Guarda los cambios para que surtan efecto
                de inmediato en todos los jugadores.
              </p>
            </div>

            <span
              data-testid="admin-render-fps-status-badge"
              className="px-3 py-1 rounded-lg text-xs font-extrabold border bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200"
            >
              ACTIVO EN SERVIDOR: {normalizeAdminRenderFps(config?.renderFps)} FPS
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ALLOWED_RENDER_FPS_OPTIONS.map((fpsOption) => {
              const isSelected = renderFps === fpsOption;
              const isSavedActive = normalizeAdminRenderFps(config?.renderFps) === fpsOption;
              return (
                <button
                  key={fpsOption}
                  type="button"
                  data-testid={`admin-render-fps-${fpsOption}-btn`}
                  onClick={() => setRenderFps(fpsOption)}
                  className={`rounded-xl p-3.5 text-left border transition cursor-pointer ${
                    isSelected
                      ? 'bg-fuchsia-500/25 border-fuchsia-400 text-white shadow-lg'
                      : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-extrabold tracking-wide">
                      {fpsOption} FPS
                    </span>
                    <div className="flex items-center gap-1">
                      {fpsOption === DEFAULT_RENDER_FPS && (
                        <span className="rounded bg-cyan-500/20 border border-cyan-400/40 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200">
                          Por Defecto
                        </span>
                      )}
                      {isSavedActive && (
                        <span className="rounded bg-emerald-500/20 border border-emerald-400/40 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          Guardado
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 mt-1.5">
                    {fpsOption === 60
                      ? 'Máxima fluidez visual (60 cuadros/s) con interpolación cinemática.'
                      : fpsOption === 45
                      ? 'Equilibrio óptimo entre alta fluidez visual (45 cuadros/s) y consumo energético.'
                      : 'Modo eficiente (30 cuadros/s) ideal para equipos de bajo consumo manteniendo interpolación.'}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              Seleccionado para guardar:{' '}
              <strong className="text-fuchsia-300">{renderFps} FPS</strong> (Comunicación híbrida
              servidor: {SERVER_SIMULATION_TICK_RATE_HZ} ticks/s · Interpolación activa)
            </div>
            <button
              type="button"
              data-testid="admin-save-render-fps-btn"
              disabled={savingBusy}
              onClick={async () => {
                if (!sessionToken) return;
                setFeedbackMsg(null);
                setErrorMsg(null);
                setSavingBusy(true);
                try {
                  const res = await fetch('/api/admin/config', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${sessionToken}`,
                    },
                    body: JSON.stringify({
                      renderFps,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.ok) {
                    setErrorMsg(
                      data.error || 'No se pudo guardar la programación de FPS de renderizado.'
                    );
                    return;
                  }
                  syncLocalEditorsFromConfig(data.config, adminUsername);
                  setFeedbackMsg(
                    `Renderizado visual programado y guardado a ${normalizeAdminRenderFps(
                      data.config.renderFps
                    )} FPS. Aplicado en vivo para todos los jugadores.`
                  );
                } catch (err) {
                  setErrorMsg(
                    (err as Error)?.message ||
                      'Error al guardar la programación de FPS de renderizado.'
                  );
                } finally {
                  setSavingBusy(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shadow-lg"
            >
              <Save className="w-3.5 h-3.5" />
              Guardar Programación de FPS ({renderFps} FPS)
            </button>
          </div>

          {/* BOTÓN 2D (MODO 2D EN VEZ DE 2.5D PARA MENOR CONSUMO DE RECURSOS Y MÁXIMA FLUIDEZ) */}
          <div
            data-testid="admin-2d-mode-section"
            className="mt-5 pt-4 border-t border-slate-800"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    Modo 2D (Renderizado Plano de Bajo Consumo y Máxima Movilidad)
                  </h3>
                  <span
                    data-testid="admin-2d-mode-status-badge"
                    className={`rounded px-2 py-0.5 text-[0.68rem] font-extrabold border ${
                      config?.render2DModeEnabled
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    {config?.render2DModeEnabled
                      ? '2D ACTIVO EN SERVIDOR'
                      : '2.5D ACTIVO EN SERVIDOR (POR DEFECTO)'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Si el botón <strong className="text-white">2D</strong> está activo, todo el juego
                  se renderiza en <strong className="text-emerald-300">2D</strong> en vez de{' '}
                  <strong className="text-fuchsia-300">2.5D</strong> (elimina extrusiones 3D,
                  inclinación isométrica, sombras proyectadas y asteroides pesados), consumiendo
                  muchos menos recursos y mejorando considerablemente la movilidad y fluidez del
                  juego.
                </p>
              </div>

              <button
                type="button"
                data-testid="admin-2d-mode-toggle-btn"
                disabled={savingBusy}
                onClick={async () => {
                  const next2D = !render2DModeEnabled;
                  setRender2DModeEnabled(next2D);
                  if (!sessionToken) return;
                  setFeedbackMsg(null);
                  setErrorMsg(null);
                  setSavingBusy(true);
                  try {
                    const res = await fetch('/api/admin/config', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${sessionToken}`,
                      },
                      body: JSON.stringify({
                        render2DModeEnabled: next2D,
                      }),
                    });
                    const data = await res.json();
                    if (!res.ok || !data.ok) {
                      setErrorMsg(data.error || 'No se pudo actualizar el Modo 2D.');
                      return;
                    }
                    syncLocalEditorsFromConfig(data.config, adminUsername);
                    setFeedbackMsg(
                      data.config?.render2DModeEnabled
                        ? 'Modo 2D ACTIVADO. Todo el juego ahora es en 2D en vez de 2.5D para consumir menos recursos y mejorar la fluidez.'
                        : 'Modo 2D DESACTIVADO. El juego se renderiza en 2.5D.'
                    );
                  } catch (err) {
                    setErrorMsg((err as Error)?.message || 'Error al actualizar el Modo 2D.');
                  } finally {
                    setSavingBusy(false);
                  }
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold border transition cursor-pointer shadow-lg ${
                  render2DModeEnabled
                    ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-300 text-white'
                    : 'bg-slate-950 hover:bg-slate-800 border-cyan-400/60 text-cyan-200'
                }`}
              >
                <span>2D</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    render2DModeEnabled
                      ? 'bg-emerald-950/70 text-emerald-200 border border-emerald-300/40'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  {render2DModeEnabled ? 'ACTIVO' : 'INACTIVO (2.5D)'}
                </span>
              </button>
            </div>
          </div>

          {/* Sub-bloque: Adaptación Automática a Pantallas de Celular, Tablet o Semejantes (por defecto desactivada) */}
          <div
            id="admin-section-mobile-adaptive"
            data-testid="admin-mobile-adaptive-section"
            className="mt-4 pt-4 border-t border-slate-800"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    Adaptación a Pantallas de Celular, Tablet o Semejantes
                  </h3>
                  <span
                    data-testid="admin-mobile-adaptive-status-badge"
                    className={`rounded px-2 py-0.5 text-[0.68rem] font-extrabold border ${
                      config?.mobileAdaptiveModeEnabled
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    {config?.mobileAdaptiveModeEnabled
                      ? 'ADAPTACIÓN MÓVIL / TABLET ACTIVA'
                      : 'DESACTIVADA POR DEFECTO'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Si esta función está activa (por defecto desactivada), cuando un jugador juega
                  desde un <strong className="text-sky-300">celular, tablet o dispositivo semejante</strong>,
                  el juego adapta automáticamente la interfaz, paneles táctiles, escala del HUD y
                  controles gestuales en pantalla.
                </p>
              </div>

              <button
                type="button"
                data-testid="admin-mobile-adaptive-toggle-btn"
                disabled={savingBusy}
                onClick={async () => {
                  const nextMobile = !mobileAdaptiveModeEnabled;
                  setMobileAdaptiveModeEnabled(nextMobile);
                  if (!sessionToken) return;
                  setFeedbackMsg(null);
                  setErrorMsg(null);
                  setSavingBusy(true);
                  try {
                    const res = await fetch('/api/admin/config', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${sessionToken}`,
                      },
                      body: JSON.stringify({
                        mobileAdaptiveModeEnabled: nextMobile,
                      }),
                    });
                    const data = await res.json();
                    if (!res.ok || !data.ok) {
                      setErrorMsg(
                        data.error || 'No se pudo actualizar la Adaptación a Celular / Tablet.'
                      );
                      return;
                    }
                    syncLocalEditorsFromConfig(data.config, adminUsername);
                    setFeedbackMsg(
                      data.config?.mobileAdaptiveModeEnabled
                        ? 'Adaptación a Pantallas de Celular / Tablet ACTIVADA.'
                        : 'Adaptación a Pantallas de Celular / Tablet DESACTIVADA.'
                    );
                  } catch (err) {
                    setErrorMsg(
                      (err as Error)?.message ||
                        'Error al actualizar la Adaptación a Celular / Tablet.'
                    );
                  } finally {
                    setSavingBusy(false);
                  }
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold border transition cursor-pointer shadow-lg ${
                  mobileAdaptiveModeEnabled
                    ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-300 text-white'
                    : 'bg-slate-950 hover:bg-slate-800 border-sky-400/60 text-sky-200'
                }`}
              >
                <span>Celular / Tablet</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    mobileAdaptiveModeEnabled
                      ? 'bg-emerald-950/70 text-emerald-200 border border-emerald-300/40'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  {mobileAdaptiveModeEnabled ? 'ACTIVO' : 'DESACTIVADO'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* SINCRONIZACIÓN DELTA DE NAVES POR WEBSOCKET (EXCLUSIVO ADMIN · ACTIVA POR DEFECTO) */}
        <div
          data-testid="admin-ws-ship-delta-section"
          className="rounded-2xl bg-slate-900/95 border border-cyan-500/40 p-5 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2.5 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Sincronización Delta de Naves por WebSocket (Only Cambios Delta)
                </h2>
                <span className="rounded bg-cyan-500/20 border border-cyan-400/50 px-2 py-0.5 text-[0.68rem] font-extrabold text-cyan-200">
                  Exclusivo Admin
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Transmite solamente los cambios delta en la posición y estado de las naves a través
                del WebSocket, minimizando el ancho de banda sin sacrificar la fluidez. Por defecto
                está <strong className="text-emerald-300">Activada (Only Cambios Delta)</strong>.
                Guarda los cambios para aplicarlo en vivo.
              </p>
            </div>

            <span
              data-testid="admin-ws-ship-delta-status-badge"
              className={`px-3 py-1 rounded-lg text-xs font-extrabold border ${
                config?.wsShipDeltaOnlyEnabled !== false
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300'
              }`}
            >
              {config?.wsShipDeltaOnlyEnabled !== false
                ? 'ACTIVA EN SERVIDOR (ONLY CAMBIOS DELTA · POR DEFECTO)'
                : 'DESACTIVADA EN SERVIDOR'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              data-testid="admin-ws-ship-delta-on-btn"
              onClick={() => setWsShipDeltaOnlyEnabled(true)}
              className={`rounded-xl p-3.5 text-left border transition cursor-pointer ${
                wsShipDeltaOnlyEnabled
                  ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg'
                  : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold">Activada (Only Cambios Delta)</span>
                <span className="rounded bg-emerald-500/20 border border-emerald-400/40 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  Por Defecto · Mínimo Ancho de Banda
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Envía únicamente los cambios delta de posición y estado de cada nave por WebSocket
                manteniendo toda la fluidez.
              </div>
            </button>

            <button
              type="button"
              data-testid="admin-ws-ship-delta-off-btn"
              onClick={() => setWsShipDeltaOnlyEnabled(false)}
              className={`rounded-xl p-3.5 text-left border transition cursor-pointer ${
                !wsShipDeltaOnlyEnabled
                  ? 'bg-slate-800/90 border-cyan-400 text-white shadow-lg'
                  : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold">Desactivada</span>
                <span className="rounded bg-slate-700/70 border border-slate-600 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
                  Sincronización Completa
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Sincronización estándar completa de las naves activas por WebSocket.
              </div>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              Estado seleccionado para guardar:{' '}
              <strong className={wsShipDeltaOnlyEnabled ? 'text-emerald-300' : 'text-slate-200'}>
                {wsShipDeltaOnlyEnabled ? 'Activada (Only Cambios Delta)' : 'Desactivada (Estándar)'}
              </strong>
            </div>
            <button
              type="button"
              data-testid="admin-save-ws-ship-delta-btn"
              disabled={savingBusy}
              onClick={async () => {
                if (!sessionToken) return;
                setFeedbackMsg(null);
                setErrorMsg(null);
                setSavingBusy(true);
                try {
                  const res = await fetch('/api/admin/config', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${sessionToken}`,
                    },
                    body: JSON.stringify({
                      wsShipDeltaOnlyEnabled,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.ok) {
                    setErrorMsg(
                      data.error ||
                        'No se pudo guardar la opción de sincronización delta de naves.'
                    );
                    return;
                  }
                  syncLocalEditorsFromConfig(data.config, adminUsername);
                  setFeedbackMsg(
                    data.config?.wsShipDeltaOnlyEnabled
                      ? 'Sincronización delta de naves por WebSocket ACTIVADA y guardada. Transmitiendo solo cambios de posición y estado.'
                      : 'Sincronización delta de naves por WebSocket DESACTIVADA y guardada (modo estándar activo).'
                  );
                } catch (err) {
                  setErrorMsg(
                    (err as Error)?.message ||
                      'Error al guardar la opción de sincronización delta de naves.'
                  );
                } finally {
                  setSavingBusy(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shadow-lg"
            >
              <Save className="w-3.5 h-3.5" />
              Guardar Sincronización Delta ({wsShipDeltaOnlyEnabled ? 'Activar' : 'Desactivar'})
            </button>
          </div>
        </div>

        {/* 6. CONEXIÓN A METAMASK U OTRA WALLET EXTERNA EN LOS USUARIOS (ACTIVO POR DEFECTO · EXCLUSIVO ADMIN) */}
        <div
          id="admin-section-external-wallet"
          data-testid="admin-external-wallet-section"
          className="scroll-mt-16 rounded-2xl bg-slate-900/95 border border-orange-500/40 p-5 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2.5 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-orange-400" />
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Conexión a MetaMask u Otra Wallet Externa en los Usuarios
                </h2>
                <span className="rounded bg-orange-500/20 border border-orange-400/50 px-2 py-0.5 text-[0.68rem] font-extrabold text-orange-200">
                  Exclusivo Admin
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Activa o desactiva la opción de que los usuarios puedan conectar o iniciar sesión con
                MetaMask u otra wallet externa. Por defecto está{' '}
                <strong className="text-emerald-300">Activo</strong>. Si lo desactivas, los usuarios
                utilizarán exclusivamente su dirección interna creada dentro del juego.
              </p>
            </div>

            <span
              data-testid="admin-external-wallet-status-badge"
              className={`px-3 py-1 rounded-lg text-xs font-extrabold border ${
                config?.externalWalletEnabled !== false
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
              }`}
            >
              {config?.externalWalletEnabled !== false
                ? 'WALLET EXTERNA: ACTIVA (POR DEFECTO)'
                : 'WALLET EXTERNA: DESACTIVADA'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              data-testid="admin-external-wallet-enable-btn"
              onClick={() => setExternalWalletEnabled(true)}
              className={`rounded-xl p-3.5 text-left border transition cursor-pointer ${
                externalWalletEnabled
                  ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg'
                  : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold">
                  Activo (Permitir MetaMask / Wallet Externa)
                </span>
                <span className="rounded bg-emerald-500/20 border border-emerald-400/40 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  Por Defecto
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Los jugadores pueden conectar MetaMask u otra wallet EVM externa o usar su dirección
                interna del juego.
              </div>
            </button>

            <button
              type="button"
              data-testid="admin-external-wallet-disable-btn"
              onClick={() => setExternalWalletEnabled(false)}
              className={`rounded-xl p-3.5 text-left border transition cursor-pointer ${
                !externalWalletEnabled
                  ? 'bg-rose-500/20 border-rose-400 text-white shadow-lg'
                  : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold">
                  Desactivado (Solo Dirección Interna del Juego)
                </span>
                <span className="rounded bg-rose-500/20 border border-rose-400/40 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                  Bloquea MetaMask
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Oculta y bloquea la conexión a MetaMask u otra wallet externa en usuarios; solo
                queda habilitada la wallet interna del juego.
              </div>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              Estado seleccionado para guardar:{' '}
              <strong className={externalWalletEnabled ? 'text-emerald-300' : 'text-rose-300'}>
                {externalWalletEnabled
                  ? 'Activo (MetaMask / Otra Wallet habilitada)'
                  : 'Desactivado (Solo Wallet Interna)'}
              </strong>
            </div>
            <button
              type="button"
              data-testid="admin-save-external-wallet-btn"
              disabled={savingBusy}
              onClick={async () => {
                if (!sessionToken) return;
                setFeedbackMsg(null);
                setErrorMsg(null);
                setSavingBusy(true);
                try {
                  const res = await fetch('/api/admin/config', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${sessionToken}`,
                    },
                    body: JSON.stringify({
                      externalWalletEnabled,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.ok) {
                    setErrorMsg(
                      data.error ||
                        'No se pudo guardar la opción de conexión a MetaMask u otra wallet.'
                    );
                    return;
                  }
                  syncLocalEditorsFromConfig(data.config, adminUsername);
                  setFeedbackMsg(
                    data.config?.externalWalletEnabled !== false
                      ? 'Conexión a MetaMask u otra wallet externa ACTIVADA para todos los usuarios.'
                      : 'Conexión a MetaMask u otra wallet externa DESACTIVADA para todos los usuarios.'
                  );
                } catch (err) {
                  setErrorMsg(
                    (err as Error)?.message ||
                      'Error al guardar la configuración de conexión a wallet externa.'
                  );
                } finally {
                  setSavingBusy(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 hover:bg-orange-500 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shadow-lg"
            >
              <Save className="w-3.5 h-3.5" />
              Guardar Conexión Wallet Externa ({externalWalletEnabled ? 'Activar' : 'Desactivar'})
            </button>
          </div>
        </div>

        {/* 7. EDITOR DE PRECIO Y TIEMPO DE ACTUALIZACIÓN DE LA BASE + PRECIOS Y CONSUMO DE SUPER ARMAS */}
        <div
          id="admin-section-gameplay-pricing"
          data-testid="admin-gameplay-pricing-section"
          className="scroll-mt-16 rounded-2xl bg-slate-900/95 border border-yellow-500/40 p-5 shadow-xl space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-yellow-400" />
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Precios y Tiempo de Actualización de la Base + Precios y Consumo de Super Armas
                </h2>
                <span className="rounded bg-yellow-500/20 border border-yellow-400/50 px-2 py-0.5 text-[0.68rem] font-extrabold text-yellow-200">
                  Exclusivo Admin
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Edita el costo en Crystal y Block y el tiempo de actualización para subir de nivel
                la Base Estelar, así como el precio de compra, precio de mejora y lo que consume
                cada Super Arma (incluyendo Salto Galáctico y Atomic Plasma) al usarse.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="admin-reset-gameplay-pricing-btn"
                onClick={() => setGameplayPricing(createDefaultAdminGameplayPricingConfig())}
                className="rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Restaurar Valores por Defecto
              </button>
              <button
                type="button"
                data-testid="admin-save-gameplay-pricing-btn"
                disabled={savingBusy}
                onClick={async () => {
                  if (!sessionToken) return;
                  setFeedbackMsg(null);
                  setErrorMsg(null);
                  setSavingBusy(true);
                  try {
                    const res = await fetch('/api/admin/config', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${sessionToken}`,
                      },
                      body: JSON.stringify({
                        gameplayPricing,
                      }),
                    });
                    const data = await res.json();
                    if (!res.ok || !data.ok) {
                      setErrorMsg(
                        data.error ||
                          'No se pudieron guardar los precios de la Base y Super Armas.'
                      );
                      return;
                    }
                    syncLocalEditorsFromConfig(data.config, adminUsername);
                    setFeedbackMsg(
                      'Precios y tiempo de actualización de la Base Estelar y precios y consumo de las Super Armas guardados cifrados en disco y aplicados en vivo.'
                    );
                  } catch (err) {
                    setErrorMsg(
                      (err as Error)?.message ||
                        'Error al guardar los precios de la Base y Super Armas.'
                    );
                  } finally {
                    setSavingBusy(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Guardar Precios de Base y Super Armas
              </button>
            </div>
          </div>

          {/* Sub-bloque A: Actualización de la Base Estelar */}
          <div className="rounded-xl border border-yellow-500/30 bg-slate-950/80 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-yellow-300">
                1. Actualización de la Base Estelar (Precio y Tiempo de Actualización)
              </div>
              <div className="text-[0.72rem] text-slate-400">
                Por defecto: Nivel 1→2 = 1,000 Crystal + 500 Block · +300 Crystal y +300 Block por
                nivel · Tiempo: 7,200 s (2 horas)
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-[0.7rem] font-semibold text-cyan-300 mb-1">
                  Crystal Base (Nv. 1 → 2)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  data-testid="admin-base-upgrade-l1-crystals-input"
                  value={gameplayPricing.baseUpgrade.level1Crystals}
                  onChange={(e) =>
                    setGameplayPricing((prev) => ({
                      ...prev,
                      baseUpgrade: {
                        ...prev.baseUpgrade,
                        level1Crystals: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-[0.7rem] font-semibold text-amber-300 mb-1">
                  Block Base (Nv. 1 → 2)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  data-testid="admin-base-upgrade-l1-blocks-input"
                  value={gameplayPricing.baseUpgrade.level1Blocks}
                  onChange={(e) =>
                    setGameplayPricing((prev) => ({
                      ...prev,
                      baseUpgrade: {
                        ...prev.baseUpgrade,
                        level1Blocks: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-[0.7rem] font-semibold text-cyan-300 mb-1">
                  +Crystal adicional por Nivel
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  data-testid="admin-base-upgrade-inc-crystals-input"
                  value={gameplayPricing.baseUpgrade.crystalsIncreasePerLevel}
                  onChange={(e) =>
                    setGameplayPricing((prev) => ({
                      ...prev,
                      baseUpgrade: {
                        ...prev.baseUpgrade,
                        crystalsIncreasePerLevel: Math.max(
                          0,
                          Math.floor(Number(e.target.value) || 0)
                        ),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-[0.7rem] font-semibold text-amber-300 mb-1">
                  +Block adicional por Nivel
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  data-testid="admin-base-upgrade-inc-blocks-input"
                  value={gameplayPricing.baseUpgrade.blocksIncreasePerLevel}
                  onChange={(e) =>
                    setGameplayPricing((prev) => ({
                      ...prev,
                      baseUpgrade: {
                        ...prev.baseUpgrade,
                        blocksIncreasePerLevel: Math.max(
                          0,
                          Math.floor(Number(e.target.value) || 0)
                        ),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-[0.7rem] font-semibold text-emerald-300 mb-1">
                  Tiempo de Actualización (Segundos)
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  data-testid="admin-base-upgrade-time-sec-input"
                  value={gameplayPricing.baseUpgrade.upgradeTimeSec}
                  onChange={(e) =>
                    setGameplayPricing((prev) => ({
                      ...prev,
                      baseUpgrade: {
                        ...prev.baseUpgrade,
                        upgradeTimeSec: Math.max(1, Math.floor(Number(e.target.value) || 1)),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                />
                <div className="text-[0.65rem] text-slate-400 mt-0.5">
                  Equivale a {(gameplayPricing.baseUpgrade.upgradeTimeSec / 60).toFixed(1)} min
                </div>
              </div>
            </div>
          </div>

          {/* Sub-bloque B: Precios y Consumo de las Super Armas (incluyendo Salto Galáctico) */}
          <div className="rounded-xl border border-fuchsia-500/30 bg-slate-950/80 p-4 space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-300">
              2. Precios de Compra, Mejora y Consumo de Recursos al Usar Super Armas
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ADMIN_SUPER_WEAPON_KEYS.map((swKey: AdminConfigurableSuperWeaponKey) => {
                const item = gameplayPricing.superWeapons[swKey];
                const isGalacticJump = swKey === 'galactic_jump';
                const isAtomicPlasma = swKey === 'atomic_plasma';
                const displayName = isGalacticJump
                  ? '⚡ Salto Galáctico (Salto G · Nv.5+)'
                  : SUPER_WEAPON_CATALOG[swKey]?.name || swKey;
                return (
                  <div
                    key={swKey}
                    data-testid={`admin-super-weapon-pricing-card-${swKey}`}
                    className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-xs font-extrabold text-white">{displayName}</span>
                      <span className="text-[0.68rem] font-mono text-slate-400">
                        {isGalacticJump
                          ? 'Compra por unidad · Consumo por Salto'
                          : isAtomicPlasma
                          ? 'Cañón Nuclear · Consumo al Disparar'
                          : swKey === 'anti_atomic_shield'
                          ? 'Escudo Verde · 3 Activaciones (-40% Atomic)'
                          : 'Super Arma de Base'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[0.65rem] font-semibold text-amber-300 mb-0.5">
                          Precio Compra (Block)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          data-testid={`admin-sw-${swKey}-cost-blocks-input`}
                          value={item.costBlocks}
                          onChange={(e) =>
                            setGameplayPricing((prev) => ({
                              ...prev,
                              superWeapons: {
                                ...prev.superWeapons,
                                [swKey]: {
                                  ...prev.superWeapons[swKey],
                                  costBlocks: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                                },
                              },
                            }))
                          }
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-mono text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[0.65rem] font-semibold text-cyan-300 mb-0.5">
                          Precio Compra (Crystal)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          data-testid={`admin-sw-${swKey}-cost-crystals-input`}
                          value={item.costCrystals}
                          onChange={(e) =>
                            setGameplayPricing((prev) => ({
                              ...prev,
                              superWeapons: {
                                ...prev.superWeapons,
                                [swKey]: {
                                  ...prev.superWeapons[swKey],
                                  costCrystals: Math.max(
                                    0,
                                    Math.floor(Number(e.target.value) || 0)
                                  ),
                                },
                              },
                            }))
                          }
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-mono text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[0.65rem] font-semibold text-emerald-300 mb-0.5">
                          Consumo al Usar (Crystal)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          data-testid={`admin-sw-${swKey}-use-crystals-input`}
                          value={item.useCostCrystals}
                          onChange={(e) =>
                            setGameplayPricing((prev) => ({
                              ...prev,
                              superWeapons: {
                                ...prev.superWeapons,
                                [swKey]: {
                                  ...prev.superWeapons[swKey],
                                  useCostCrystals: Math.max(
                                    0,
                                    Math.floor(Number(e.target.value) || 0)
                                  ),
                                },
                              },
                            }))
                          }
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-mono text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[0.65rem] font-semibold text-emerald-200 mb-0.5">
                          Consumo al Usar (Block)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          data-testid={`admin-sw-${swKey}-use-blocks-input`}
                          value={item.useCostBlocks}
                          onChange={(e) =>
                            setGameplayPricing((prev) => ({
                              ...prev,
                              superWeapons: {
                                ...prev.superWeapons,
                                [swKey]: {
                                  ...prev.superWeapons[swKey],
                                  useCostBlocks: Math.max(
                                    0,
                                    Math.floor(Number(e.target.value) || 0)
                                  ),
                                },
                              },
                            }))
                          }
                          className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-mono text-white"
                        />
                      </div>

                      {!isGalacticJump && (
                        <>
                          <div>
                            <label className="block text-[0.65rem] font-semibold text-amber-200 mb-0.5">
                              Mejora Nivel (Block)
                            </label>
                            <input
                              type="number"
                              min={0}
                              step={1}
                              data-testid={`admin-sw-${swKey}-upg-blocks-input`}
                              value={item.upgradeCostBlocks}
                              onChange={(e) =>
                                setGameplayPricing((prev) => ({
                                  ...prev,
                                  superWeapons: {
                                    ...prev.superWeapons,
                                    [swKey]: {
                                      ...prev.superWeapons[swKey],
                                      upgradeCostBlocks: Math.max(
                                        0,
                                        Math.floor(Number(e.target.value) || 0)
                                      ),
                                    },
                                  },
                                }))
                              }
                              className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-mono text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[0.65rem] font-semibold text-cyan-200 mb-0.5">
                              Mejora Nivel (Crystal)
                            </label>
                            <input
                              type="number"
                              min={0}
                              step={1}
                              data-testid={`admin-sw-${swKey}-upg-crystals-input`}
                              value={item.upgradeCostCrystals}
                              onChange={(e) =>
                                setGameplayPricing((prev) => ({
                                  ...prev,
                                  superWeapons: {
                                    ...prev.superWeapons,
                                    [swKey]: {
                                      ...prev.superWeapons[swKey],
                                      upgradeCostCrystals: Math.max(
                                        0,
                                        Math.floor(Number(e.target.value) || 0)
                                      ),
                                    },
                                  },
                                }))
                              }
                              className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-mono text-white"
                            />
                          </div>
                        </>
                      )}

                      {isAtomicPlasma && (
                        <>
                          <div>
                            <label className="block text-[0.65rem] font-semibold text-rose-300 mb-0.5">
                              Mínimo Crystal Disparo
                            </label>
                            <input
                              type="number"
                              min={0}
                              step={1}
                              data-testid="admin-sw-atomic_plasma-min-crystals-input"
                              value={item.fireMinCrystals ?? 50000}
                              onChange={(e) =>
                                setGameplayPricing((prev) => ({
                                  ...prev,
                                  superWeapons: {
                                    ...prev.superWeapons,
                                    atomic_plasma: {
                                      ...prev.superWeapons.atomic_plasma,
                                      fireMinCrystals: Math.max(
                                        0,
                                        Math.floor(Number(e.target.value) || 0)
                                      ),
                                    },
                                  },
                                }))
                              }
                              className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-mono text-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[0.65rem] font-semibold text-rose-300 mb-0.5">
                              % Crystal Consumido (1-100%)
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={100}
                              step={1}
                              data-testid="admin-sw-atomic_plasma-consume-pct-input"
                              value={item.fireConsumePercent ?? 80}
                              onChange={(e) =>
                                setGameplayPricing((prev) => ({
                                  ...prev,
                                  superWeapons: {
                                    ...prev.superWeapons,
                                    atomic_plasma: {
                                      ...prev.superWeapons.atomic_plasma,
                                      fireConsumePercent: Math.max(
                                        1,
                                        Math.min(100, Math.floor(Number(e.target.value) || 1))
                                      ),
                                    },
                                  },
                                }))
                              }
                              className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-mono text-white"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sub-bloque C: Costos de Clanes (Permiso de Creación y Cuota de Acceso al Clan) */}
          <div className="rounded-xl border border-teal-500/30 bg-slate-950/80 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-teal-300">
                3. Clanes por Zona (Costo del Permiso de Clanes y Cuota de Acceso al Clan)
              </div>
              <div className="text-[0.72rem] text-slate-400">
                Por defecto: Permiso de Clanes = 50,000 Block + 50,000 Crystal (Base Nv.5+) · Cuota
                de Entrada = 14,000 Block (va al dueño del Clan)
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[0.7rem] font-semibold text-amber-300 mb-1">
                  Permiso de Clanes (Costo en Block)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  data-testid="admin-clan-permit-cost-blocks-input"
                  value={gameplayPricing.clan?.permitCostBlocks ?? DEFAULT_CLAN_PERMIT_COST_BLOCKS}
                  onChange={(e) =>
                    setGameplayPricing((prev) => ({
                      ...prev,
                      clan: {
                        permitCostBlocks: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                        permitCostCrystals:
                          prev.clan?.permitCostCrystals ?? DEFAULT_CLAN_PERMIT_COST_CRYSTALS,
                        joinCostBlocks: prev.clan?.joinCostBlocks ?? DEFAULT_CLAN_JOIN_COST_BLOCKS,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-[0.7rem] font-semibold text-cyan-300 mb-1">
                  Permiso de Clanes (Costo en Crystal)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  data-testid="admin-clan-permit-cost-crystals-input"
                  value={
                    gameplayPricing.clan?.permitCostCrystals ?? DEFAULT_CLAN_PERMIT_COST_CRYSTALS
                  }
                  onChange={(e) =>
                    setGameplayPricing((prev) => ({
                      ...prev,
                      clan: {
                        permitCostBlocks:
                          prev.clan?.permitCostBlocks ?? DEFAULT_CLAN_PERMIT_COST_BLOCKS,
                        permitCostCrystals: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                        joinCostBlocks: prev.clan?.joinCostBlocks ?? DEFAULT_CLAN_JOIN_COST_BLOCKS,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-[0.7rem] font-semibold text-emerald-300 mb-1">
                  Cuota de Acceso al Clan (Block → Dueño del Clan)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  data-testid="admin-clan-join-cost-blocks-input"
                  value={gameplayPricing.clan?.joinCostBlocks ?? DEFAULT_CLAN_JOIN_COST_BLOCKS}
                  onChange={(e) =>
                    setGameplayPricing((prev) => ({
                      ...prev,
                      clan: {
                        permitCostBlocks:
                          prev.clan?.permitCostBlocks ?? DEFAULT_CLAN_PERMIT_COST_BLOCKS,
                        permitCostCrystals:
                          prev.clan?.permitCostCrystals ?? DEFAULT_CLAN_PERMIT_COST_CRYSTALS,
                        joinCostBlocks: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-white"
                />
              </div>
            </div>
          </div>

          {/* Sub-bloque D: Cantidad Máxima de Naves al Nivel 20 y Cantidad de Más en el Mercado */}
          <div
            id="admin-section-ship-capacity-limits"
            data-testid="admin-ship-capacity-limits-section"
            className="scroll-mt-16 rounded-xl border border-cyan-500/40 bg-slate-950/85 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                  4. Límite de Naves al Nivel 20 y Cantidad de Más que Puede Comprar en el Mercado
                </div>
                <div className="text-[0.72rem] text-slate-400 mt-0.5">
                  Edita y guarda la cantidad máxima de naves al Nivel 20 que puede tener un jugador
                  (por defecto <strong className="text-white">{DEFAULT_MAX_WARSHIPS_AT_LEVEL_20}</strong>) y
                  la cantidad de naves de más que puede comprar en el mercado por encima de su
                  capacidad (por defecto{' '}
                  <strong className="text-white">+{DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS}</strong>).
                </div>
              </div>

              <button
                type="button"
                data-testid="admin-save-ship-capacity-limits-btn"
                disabled={savingBusy}
                onClick={async () => {
                  if (!sessionToken) return;
                  setFeedbackMsg(null);
                  setErrorMsg(null);
                  setSavingBusy(true);
                  try {
                    const res = await fetch('/api/admin/config', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${sessionToken}`,
                      },
                      body: JSON.stringify({
                        gameplayPricing,
                      }),
                    });
                    const data = await res.json();
                    if (!res.ok || !data.ok) {
                      setErrorMsg(
                        data.error || 'No se pudieron guardar los límites de capacidad de naves.'
                      );
                      return;
                    }
                    syncLocalEditorsFromConfig(data.config, adminUsername);
                    const savedMaxLv20 =
                      data.config?.gameplayPricing?.shipCapacityLimits?.maxWarshipsAtLevel20 ??
                      gameplayPricing.shipCapacityLimits?.maxWarshipsAtLevel20 ??
                      DEFAULT_MAX_WARSHIPS_AT_LEVEL_20;
                    const savedOverCap =
                      data.config?.gameplayPricing?.shipCapacityLimits
                        ?.maxMarketOverCapacityWarships ??
                      gameplayPricing.shipCapacityLimits?.maxMarketOverCapacityWarships ??
                      DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS;
                    setFeedbackMsg(
                      `Límites de naves guardados y aplicados en vivo: Máximo al Nivel 20 = ${savedMaxLv20} naves · Cantidad de más en el mercado = +${savedOverCap} naves (Total máximo en Nivel 20 = ${savedMaxLv20 + savedOverCap} naves).`
                    );
                  } catch (err) {
                    setErrorMsg(
                      (err as Error)?.message || 'Error al guardar los límites de capacidad de naves.'
                    );
                  } finally {
                    setSavingBusy(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Guardar Límites de Naves
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[0.72rem] font-semibold text-cyan-300 mb-1">
                  Cantidad Máxima de Naves al Nivel 20 (Por defecto: {DEFAULT_MAX_WARSHIPS_AT_LEVEL_20})
                </label>
                <input
                  type="number"
                  min={10}
                  max={5000}
                  step={1}
                  data-testid="admin-max-warships-level20-input"
                  value={
                    gameplayPricing.shipCapacityLimits?.maxWarshipsAtLevel20 ??
                    DEFAULT_MAX_WARSHIPS_AT_LEVEL_20
                  }
                  onChange={(e) =>
                    setGameplayPricing((prev) => ({
                      ...prev,
                      shipCapacityLimits: {
                        maxWarshipsAtLevel20: Math.max(
                          10,
                          Math.min(5000, Math.floor(Number(e.target.value) || 10))
                        ),
                        maxMarketOverCapacityWarships:
                          prev.shipCapacityLimits?.maxMarketOverCapacityWarships ??
                          DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-mono text-white"
                />
                <div className="text-[0.66rem] text-slate-400 mt-1">
                  Capacidad base de naves de combate que puede tener un jugador con su Base en Nivel
                  20.
                </div>
              </div>

              <div>
                <label className="block text-[0.72rem] font-semibold text-amber-300 mb-1">
                  Cantidad de Más que Puede Comprar en el Mercado (Por defecto: +
                  {DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS})
                </label>
                <input
                  type="number"
                  min={0}
                  max={5000}
                  step={1}
                  data-testid="admin-max-market-over-capacity-warships-input"
                  value={
                    gameplayPricing.shipCapacityLimits?.maxMarketOverCapacityWarships ??
                    DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS
                  }
                  onChange={(e) =>
                    setGameplayPricing((prev) => ({
                      ...prev,
                      shipCapacityLimits: {
                        maxWarshipsAtLevel20:
                          prev.shipCapacityLimits?.maxWarshipsAtLevel20 ??
                          DEFAULT_MAX_WARSHIPS_AT_LEVEL_20,
                        maxMarketOverCapacityWarships: Math.max(
                          0,
                          Math.min(5000, Math.floor(Number(e.target.value) || 0))
                        ),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-mono text-white"
                />
                <div className="text-[0.66rem] text-slate-400 mt-1">
                  Cantidad adicional de naves por encima de la capacidad de su base que el jugador
                  puede comprar en el mercado (Sala de Comercio / Bless). Total máximo en Nivel 20:{' '}
                  <strong className="text-emerald-300">
                    {(gameplayPricing.shipCapacityLimits?.maxWarshipsAtLevel20 ??
                      DEFAULT_MAX_WARSHIPS_AT_LEVEL_20) +
                      (gameplayPricing.shipCapacityLimits?.maxMarketOverCapacityWarships ??
                        DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS)}{' '}
                    naves
                  </strong>
                  .
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 8. MODO MEMORIA RAM + SERVIDOR OFICIAL (SIN PERSISTENCIA LOCAL INNECESARIA · ACTIVO POR DEFECTO) */}
        <div
          id="admin-section-ram-server-mode"
          data-testid="admin-ram-server-mode-section"
          className="scroll-mt-16 rounded-2xl bg-slate-900/95 border border-emerald-500/40 p-5 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2.5 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Modo Memoria RAM + Servidor Oficial (Eliminar Persistencia Local Innecesaria)
                </h2>
                <span className="rounded bg-emerald-500/20 border border-emerald-400/50 px-2 py-0.5 text-[0.68rem] font-extrabold text-emerald-200">
                  Exclusivo Admin
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Cuando está activo (por defecto <strong className="text-emerald-300">Activo</strong>):
                elimina el guardado automático de estados del juego, movimientos, flotas, combates,
                recursos, construcciones y respaldos locales en{' '}
                <code className="text-cyan-300">localStorage</code> /{' '}
                <code className="text-cyan-300">sessionStorage</code> /{' '}
                <code className="text-cyan-300">IndexedDB</code>. Mantiene todos los estados
                temporales y la interpolación a 60 FPS en <strong className="text-white">Memoria RAM</strong>{' '}
                y utiliza exclusivamente el <strong className="text-white">Servidor como Fuente Oficial</strong>{' '}
                (WebSocket para tiempo real + HTTP/API para compras y operaciones).
              </p>
            </div>

            <span
              data-testid="admin-ram-server-mode-status-badge"
              className={`px-3 py-1 rounded-lg text-xs font-extrabold border ${
                config?.ramServerOnlyModeEnabled !== false
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300'
              }`}
            >
              {config?.ramServerOnlyModeEnabled !== false
                ? 'ACTIVO EN SERVIDOR (RAM + SERVIDOR OFICIAL · POR DEFECTO)'
                : 'DESACTIVADO EN SERVIDOR'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              data-testid="admin-ram-server-mode-enable-btn"
              onClick={() => setRamServerOnlyModeEnabled(true)}
              className={`rounded-xl p-3.5 text-left border transition cursor-pointer ${
                ramServerOnlyModeEnabled
                  ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg'
                  : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold">
                  Activo (Memoria RAM + Servidor como Fuente Oficial)
                </span>
                <span className="rounded bg-emerald-500/20 border border-emerald-400/40 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  Por Defecto · Cero Escrituras en Render
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Purga respaldos locales innecesarios del navegador, ejecuta movimientos y 60 FPS en
                RAM sin escrituras a localStorage y sincroniza todo con el servidor oficial.
              </div>
            </button>

            <button
              type="button"
              data-testid="admin-ram-server-mode-disable-btn"
              onClick={() => setRamServerOnlyModeEnabled(false)}
              className={`rounded-xl p-3.5 text-left border transition cursor-pointer ${
                !ramServerOnlyModeEnabled
                  ? 'bg-slate-800/90 border-cyan-400 text-white shadow-lg'
                  : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold">
                  Desactivado (Permitir Respaldo Local Auxiliar)
                </span>
                <span className="rounded bg-slate-700/70 border border-slate-600 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
                  Modo Legado
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Mantiene copias locales auxiliares en el navegador además de la persistencia del
                servidor.
              </div>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              Estado seleccionado para guardar:{' '}
              <strong className={ramServerOnlyModeEnabled ? 'text-emerald-300' : 'text-slate-200'}>
                {ramServerOnlyModeEnabled
                  ? 'Activo (RAM + Servidor Oficial, Sin Persistencia Local Innecesaria)'
                  : 'Desactivado (Con Respaldos Locales Auxiliares)'}
              </strong>
            </div>
            <button
              type="button"
              data-testid="admin-save-ram-server-mode-btn"
              disabled={savingBusy}
              onClick={async () => {
                if (!sessionToken) return;
                setFeedbackMsg(null);
                setErrorMsg(null);
                setSavingBusy(true);
                try {
                  const res = await fetch('/api/admin/config', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${sessionToken}`,
                    },
                    body: JSON.stringify({
                      ramServerOnlyModeEnabled,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.ok) {
                    setErrorMsg(
                      data.error ||
                        'No se pudo guardar el Modo Memoria RAM + Servidor Oficial.'
                    );
                    return;
                  }
                  syncLocalEditorsFromConfig(data.config, adminUsername);
                  setFeedbackMsg(
                    data.config?.ramServerOnlyModeEnabled !== false
                      ? 'Modo Memoria RAM + Servidor Oficial ACTIVADO. Se eliminó la persistencia local innecesaria en el navegador de los jugadores.'
                      : 'Modo Memoria RAM + Servidor Oficial DESACTIVADO.'
                  );
                } catch (err) {
                  setErrorMsg(
                    (err as Error)?.message ||
                      'Error al guardar el Modo Memoria RAM + Servidor Oficial.'
                  );
                } finally {
                  setSavingBusy(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shadow-lg"
            >
              <Save className="w-3.5 h-3.5" />
              Guardar Modo RAM + Servidor Oficial ({ramServerOnlyModeEnabled ? 'Activar' : 'Desactivar'})
            </button>
          </div>
        </div>

        {/* SECCIÓN: BACKUP DEL JUEGO EN MI PC (SELECCIÓN DE CARPETAS Y ARCHIVOS) */}
        <div
          data-testid="admin-pc-backup-card"
          className="rounded-2xl border border-cyan-500/35 bg-slate-900/80 p-5 shadow-xl space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-800 pb-3.5">
            <div>
              <div className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-cyan-400" />
                <h2 className="text-base font-extrabold tracking-wide text-white uppercase">
                  Backup del Juego en mi PC (Selección de Carpetas y Archivos)
                </h2>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Selecciona las carpetas y archivos del juego que deseas respaldar en tu PC. Puedes{' '}
                <strong className="text-cyan-300">Seleccionar Todo</strong>,{' '}
                <strong className="text-cyan-300">Deseleccionar Todo</strong> o marcar/desmarcar carpetas y archivos{' '}
                <strong className="text-cyan-300">uno por uno</strong> para descargarlos hacia la carpeta que indiques en tu PC.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="admin-backup-select-all-btn"
                onClick={handleBackupSelectAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/60 hover:bg-cyan-900/70 px-3 py-1.5 text-xs font-extrabold text-cyan-200 cursor-pointer"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                Seleccionar Todo
              </button>
              <button
                type="button"
                data-testid="admin-backup-deselect-all-btn"
                onClick={handleBackupDeselectAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 cursor-pointer"
              >
                Deseleccionar Todo
              </button>
              <button
                type="button"
                data-testid="admin-backup-refresh-tree-btn"
                onClick={() => void fetchBackupTree()}
                disabled={backupTreeLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${backupTreeLoading ? 'animate-spin' : ''}`} />
                Actualizar Lista
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1">
              <label className="text-xs font-bold text-slate-300 shrink-0">
                Nombre de Carpeta de Destino:
              </label>
              <input
                type="text"
                data-testid="admin-backup-folder-name-input"
                value={backupTargetFolderName}
                onChange={(e) => setBackupTargetFolderName(e.target.value)}
                placeholder="bless-galaxy-backup"
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none w-full sm:w-64"
              />
              <span className="text-xs text-slate-400">
                Seleccionados:{' '}
                <strong
                  data-testid="admin-backup-selected-count"
                  className="text-cyan-300"
                >
                  {backupSelectedFilePaths.length}
                </strong>{' '}
                de{' '}
                {backupTreeEntries.filter((e) => !e.isDirectory).length} archivos
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="admin-backup-save-to-pc-folder-btn"
                disabled={backupDownloadBusy || backupSelectedFilePaths.length === 0}
                onClick={() => void handleSaveBackupToChosenPcFolder()}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-slate-950 cursor-pointer shadow-lg"
              >
                <Save className="w-3.5 h-3.5" />
                {backupDownloadBusy
                  ? 'Procesando Backup...'
                  : 'Elegir Carpeta en mi PC y Guardar Selección'}
              </button>
              <button
                type="button"
                data-testid="admin-backup-download-archive-btn"
                disabled={backupDownloadBusy || backupSelectedFilePaths.length === 0}
                onClick={() => void handleDownloadBackupPackageToPc()}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-600/90 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shadow-lg"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {backupDownloadBusy
                  ? 'Descargando...'
                  : 'Descargar Selección a mi PC'}
              </button>
            </div>
          </div>

          {backupErrorMsg && (
            <div
              data-testid="admin-backup-error-msg"
              className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{backupErrorMsg}</span>
            </div>
          )}

          {backupStatusMsg && (
            <div
              data-testid="admin-backup-status-msg"
              className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-200 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{backupStatusMsg}</span>
            </div>
          )}

          {/* Lista interactiva de Carpetas y Archivos uno por uno */}
          <div
            data-testid="admin-backup-tree-container"
            className="max-h-96 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-3"
          >
            {backupTreeLoading ? (
              <div className="text-center py-6 text-xs text-slate-400">
                Cargando carpetas y archivos del proyecto...
              </div>
            ) : backupTreeEntries.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                Pulsa &quot;Actualizar Lista&quot; para ver las carpetas y archivos disponibles para backup.
              </div>
            ) : (
              (() => {
                const filesOnly = backupTreeEntries.filter((e) => !e.isDirectory);
                const folderNames = Array.from(
                  new Set<string>(['', ...filesOnly.map((f) => f.parentFolder)])
                ).sort((a, b) => {
                  if (a === '') return -1;
                  if (b === '') return 1;
                  return a.localeCompare(b);
                });

                return folderNames.map((folderPath) => {
                  const filesInFolder = filesOnly.filter(
                    (f) => f.parentFolder === folderPath
                  );
                  if (filesInFolder.length === 0) return null;

                  const prefix = folderPath === '' ? '' : `${folderPath}/`;
                  const allDescendantFiles = filesOnly.filter((f) =>
                    folderPath === ''
                      ? f.parentFolder === ''
                      : f.relativePath.startsWith(prefix)
                  );
                  const allFolderSelected =
                    allDescendantFiles.length > 0 &&
                    allDescendantFiles.every((f) =>
                      backupSelectedFilePaths.includes(f.relativePath)
                    );

                  return (
                    <div
                      key={folderPath || '__root__'}
                      data-testid={`admin-backup-folder-group-${folderPath || 'root'}`}
                      className="rounded-lg border border-slate-800/90 bg-slate-900/60 p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-1.5">
                        <label className="inline-flex items-center gap-2 text-xs font-extrabold text-cyan-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            data-testid={`admin-backup-folder-checkbox-${folderPath || 'root'}`}
                            checked={allFolderSelected}
                            onChange={() => handleBackupToggleFolder(folderPath)}
                            className="rounded border-slate-600 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                          />
                          <span>
                            📁 {folderPath === '' ? '(Archivos en Raíz del Juego)' : folderPath}
                          </span>
                        </label>
                        <span className="text-[0.68rem] text-slate-400">
                          {
                            filesInFolder.filter((f) =>
                              backupSelectedFilePaths.includes(f.relativePath)
                            ).length
                          }{' '}
                          / {filesInFolder.length} archivos
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 pl-2">
                        {filesInFolder.map((fileItem) => {
                          const isChecked = backupSelectedFilePaths.includes(
                            fileItem.relativePath
                          );
                          const kb = Math.max(0.1, fileItem.sizeBytes / 1024).toFixed(1);
                          return (
                            <label
                              key={fileItem.relativePath}
                              className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-xs cursor-pointer select-none transition-colors ${
                                isChecked
                                  ? 'border-cyan-500/40 bg-cyan-950/35 text-white'
                                  : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  data-testid={`admin-backup-file-checkbox-${fileItem.relativePath}`}
                                  checked={isChecked}
                                  onChange={() =>
                                    handleBackupToggleFile(fileItem.relativePath)
                                  }
                                  className="rounded border-slate-600 text-cyan-500 focus:ring-cyan-500 cursor-pointer shrink-0"
                                />
                                <span
                                  className="font-mono text-[0.73rem] truncate"
                                  title={fileItem.relativePath}
                                >
                                  {fileItem.name}
                                </span>
                              </div>
                              <span className="text-[0.66rem] text-slate-400 shrink-0">
                                {kb} KB
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                });
              })()
            )}
          </div>
        </div>

        {/* Sección Enviar / Copiar Archivos y Carpetas al Juego (Uno o Varios, Sustituyendo Existentes) */}
        <div
          data-testid="admin-upload-files-section"
          className="rounded-2xl border border-amber-500/35 bg-slate-900/90 p-5 md:p-6 shadow-xl space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-amber-400" />
                <h2 className="text-base md:text-lg font-black text-white">
                  Enviar o Copiar Archivos y Carpetas al Juego (Actualizar y Sustituir)
                </h2>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Sube <strong className="text-amber-300">uno o varios archivos</strong> o{' '}
                <strong className="text-amber-300">carpetas completas</strong> desde tu PC (también puedes arrastrar y soltar o pegar con Ctrl+V). Si el archivo ya existe en el juego,{' '}
                <strong className="text-amber-300">se sustituirá automáticamente</strong> por la versión nueva.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                ref={uploadFilesInputRef}
                type="file"
                multiple
                data-testid="admin-upload-files-input"
                onChange={handleUploadFilesPicked}
                className="hidden"
              />
              <input
                ref={(el) => {
                  uploadFolderInputRef.current = el;
                  if (el) {
                    el.setAttribute('webkitdirectory', '');
                    el.setAttribute('directory', '');
                  }
                }}
                type="file"
                multiple
                data-testid="admin-upload-folder-input"
                onChange={handleUploadFolderPicked}
                className="hidden"
              />
              <button
                type="button"
                data-testid="admin-upload-pick-files-btn"
                disabled={uploadBusy}
                onClick={() => uploadFilesInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-950/60 hover:bg-amber-900/70 disabled:opacity-50 px-3 py-1.5 text-xs font-extrabold text-amber-200 cursor-pointer"
              >
                <FileUp className="w-3.5 h-3.5" />
                Elegir Archivo(s)
              </button>
              <button
                type="button"
                data-testid="admin-upload-pick-folder-btn"
                disabled={uploadBusy}
                onClick={() => uploadFolderInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-950/60 hover:bg-sky-900/70 disabled:opacity-50 px-3 py-1.5 text-xs font-extrabold text-sky-200 cursor-pointer"
              >
                <FolderUp className="w-3.5 h-3.5" />
                Elegir Carpeta
              </button>
              {uploadQueue.length > 0 && (
                <button
                  type="button"
                  data-testid="admin-upload-clear-queue-btn"
                  disabled={uploadBusy}
                  onClick={() => {
                    setUploadQueue([]);
                    setUploadErrorMsg(null);
                    setUploadStatusMsg(null);
                    setUploadSummary(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Limpiar Cola
                </button>
              )}
            </div>
          </div>

          {/* Destino dentro del juego y opciones */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 items-center">
            <div className="lg:col-span-5 flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-300">
                Carpeta Destino en el Juego (vacío = Raíz del Proyecto):
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  data-testid="admin-upload-target-dir-input"
                  value={uploadTargetBaseDir}
                  onChange={(e) => setUploadTargetBaseDir(e.target.value)}
                  placeholder="Ej: src/components, public, o vacío para raíz"
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none w-full"
                />
                {uploadTargetBaseDir && (
                  <button
                    type="button"
                    onClick={() => setUploadTargetBaseDir('')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 shrink-0 cursor-pointer"
                    title="Usar raíz del juego"
                  >
                    Raíz
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-300">
                Acceso Rápido a Carpetas Existentes:
              </label>
              <select
                data-testid="admin-upload-quick-folder-select"
                value={uploadTargetBaseDir}
                onChange={(e) => setUploadTargetBaseDir(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none w-full cursor-pointer"
              >
                <option value="">/ (Raíz del Juego)</option>
                {Array.from(
                  new Set(
                    backupTreeEntries
                      .filter((entry) => entry.isDirectory)
                      .map((entry) => entry.relativePath)
                  )
                )
                  .sort((a, b) => a.localeCompare(b))
                  .map((dirPath) => (
                    <option key={dirPath} value={dirPath}>
                      📁 {dirPath}
                    </option>
                  ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  data-testid="admin-upload-strip-root-checkbox"
                  checked={uploadStripTopFolder}
                  onChange={(e) => setUploadStripTopFolder(e.target.checked)}
                  className="rounded border-slate-600 text-amber-500 focus:ring-amber-500 cursor-pointer"
                />
                <span>Copiar solo el contenido de la carpeta (sin su carpeta raíz)</span>
              </label>
            </div>
          </div>

          {/* Zona interactiva Drag & Drop + Pegar Ctrl+V */}
          <div
            data-testid="admin-upload-dropzone"
            tabIndex={0}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (!uploadDragActive) setUploadDragActive(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setUploadDragActive(false);
            }}
            onDrop={(e) => void handleUploadDrop(e)}
            onPaste={handleUploadPaste}
            className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors outline-none ${
              uploadDragActive
                ? 'border-amber-400 bg-amber-950/35 text-amber-100'
                : 'border-slate-700 hover:border-amber-500/60 bg-slate-950/60 text-slate-300'
            }`}
          >
            <div className="flex flex-col items-center gap-1.5">
              <Upload className="w-7 h-7 text-amber-400" />
              <p className="text-xs md:text-sm font-extrabold text-white">
                Arrastra y suelta aquí uno o varios archivos o carpetas completas (o haz clic aquí y pega con Ctrl+V)
              </p>
              <p className="text-[11px] text-slate-400">
                Se conservarán automáticamente las subcarpetas y se sustituirá cualquier archivo existente que coincida en ruta.
              </p>
            </div>
          </div>

          {/* Mensajes de progreso, error y éxito */}
          {uploadProgressText && (
            <div className="rounded-xl border border-sky-500/40 bg-sky-950/40 p-3 text-xs text-sky-200 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 shrink-0 text-sky-400 animate-spin" />
              <span>{uploadProgressText}</span>
            </div>
          )}

          {uploadErrorMsg && (
            <div
              data-testid="admin-upload-error-msg"
              className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{uploadErrorMsg}</span>
            </div>
          )}

          {uploadStatusMsg && (
            <div
              data-testid="admin-upload-status-msg"
              className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-200 space-y-2"
            >
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{uploadStatusMsg}</span>
              </div>
              {uploadSummary && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 text-[11px]">
                  {uploadSummary.overwrittenPaths.length > 0 && (
                    <div className="rounded-lg bg-slate-950/70 border border-amber-500/30 p-2 max-h-32 overflow-y-auto">
                      <div className="font-extrabold text-amber-300 mb-1">
                        Sustituidos ({uploadSummary.overwrittenPaths.length}):
                      </div>
                      {uploadSummary.overwrittenPaths.map((p) => (
                        <div key={p} className="font-mono text-slate-200 truncate" title={p}>
                          ↻ {p}
                        </div>
                      ))}
                    </div>
                  )}
                  {uploadSummary.createdPaths.length > 0 && (
                    <div className="rounded-lg bg-slate-950/70 border border-emerald-500/30 p-2 max-h-32 overflow-y-auto">
                      <div className="font-extrabold text-emerald-300 mb-1">
                        Creados ({uploadSummary.createdPaths.length}):
                      </div>
                      {uploadSummary.createdPaths.map((p) => (
                        <div key={p} className="font-mono text-slate-200 truncate" title={p}>
                          + {p}
                        </div>
                      ))}
                    </div>
                  )}
                  {uploadSummary.skipped.length > 0 && (
                    <div className="rounded-lg bg-slate-950/70 border border-rose-500/30 p-2 max-h-32 overflow-y-auto">
                      <div className="font-extrabold text-rose-300 mb-1">
                        Omitidos ({uploadSummary.skipped.length}):
                      </div>
                      {uploadSummary.skipped.map((s) => (
                        <div
                          key={`${s.relativePath}-${s.reason}`}
                          className="font-mono text-rose-200 truncate"
                          title={`${s.relativePath}: ${s.reason}`}
                        >
                          ✕ {s.relativePath}: {s.reason}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Lista de archivos en cola con vista previa de ruta exacta y estado (Sustituirá vs Nuevo) */}
          {uploadQueue.length > 0 && (() => {
            const existingFilePathSet = new Set(
              backupTreeEntries
                .filter((e) => !e.isDirectory)
                .map((e) => e.relativePath)
            );
            const willOverwriteCount = uploadQueue.filter((item) =>
              existingFilePathSet.has(
                computeEffectiveUploadRelPath(item.relativePath, item.fromFolder)
              )
            ).length;
            const totalQueueKb = (
              uploadQueue.reduce((acc, item) => acc + item.sizeBytes, 0) / 1024
            ).toFixed(1);

            return (
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-slate-950/85 px-3.5 py-2.5">
                  <div className="text-xs text-slate-200 flex flex-wrap items-center gap-3">
                    <span>
                      En cola:{' '}
                      <strong data-testid="admin-upload-queue-count" className="text-white">
                        {uploadQueue.length}
                      </strong>{' '}
                      archivo(s) ({totalQueueKb} KB)
                    </span>
                    <span className="text-amber-300 font-bold">
                      ↻ {willOverwriteCount} sustituirá(n) existente(s)
                    </span>
                    <span className="text-emerald-300 font-bold">
                      + {uploadQueue.length - willOverwriteCount} nuevo(s)
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="admin-upload-submit-btn"
                    disabled={uploadBusy || uploadQueue.length === 0}
                    onClick={() => void handleExecuteProjectFileUpload()}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 px-4 py-2 text-xs font-black text-slate-950 cursor-pointer shadow-lg shrink-0"
                  >
                    <Upload className="w-4 h-4" />
                    {uploadBusy
                      ? 'Enviando al Juego...'
                      : `Enviar y Copiar (${uploadQueue.length}) al Juego`}
                  </button>
                </div>

                <div
                  data-testid="admin-upload-queue-list"
                  className="max-h-64 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/80 p-2.5 space-y-1.5"
                >
                  {uploadQueue.map((item) => {
                    const finalPath = computeEffectiveUploadRelPath(
                      item.relativePath,
                      item.fromFolder
                    );
                    const willOverwrite = existingFilePathSet.has(finalPath);
                    const kb = Math.max(0.1, item.sizeBytes / 1024).toFixed(1);
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                          willOverwrite
                            ? 'border-amber-500/40 bg-amber-950/25'
                            : 'border-emerald-500/30 bg-emerald-950/15'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase shrink-0 ${
                              willOverwrite
                                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                                : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                            }`}
                          >
                            {willOverwrite ? 'Sustituirá' : 'Nuevo'}
                          </span>
                          <input
                            type="text"
                            value={item.relativePath}
                            onChange={(e) =>
                              handleEditQueuedUploadPath(item.id, e.target.value)
                            }
                            aria-label="Ruta relativa del archivo"
                            title={`Destino final: ${finalPath}`}
                            className="bg-slate-900/90 border border-slate-700/80 rounded px-2 py-0.5 text-[11px] font-mono text-white w-full focus:border-amber-400 focus:outline-none"
                          />
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                          <span
                            className="text-[10.5px] font-mono text-slate-400 max-w-[220px] truncate"
                            title={`Destino final en el juego: ${finalPath}`}
                          >
                            → {finalPath}
                          </span>
                          <span className="text-[10.5px] text-slate-400 font-mono">
                            {kb} KB
                          </span>
                          <button
                            type="button"
                            disabled={uploadBusy}
                            onClick={() => handleRemoveQueuedUploadItem(item.id)}
                            className="p-1 rounded hover:bg-rose-900/60 text-slate-400 hover:text-rose-200 cursor-pointer"
                            title="Quitar de la cola"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

