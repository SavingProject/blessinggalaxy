import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  areOwnersAllied,
  areOwnersAtWar,
  BLESS_INTERACTION_RANGE,
  BLESS_MAX_EXCHANGES_PER_SEGMENT_PER_APPEARANCE,
  BLESS_ROULETTE_DURATION_MS,
  BlessExchangeCrystalTier as BlessExchangeTier,
  BlessExchangeRewardResult,
  canBaseInteractWithBless,
  canPlayerExchangeBlessSegment,
  clampCameraZoom,
  clampPointOutsideBaseDefensePerimeter,
  DEFAULT_ZOOM,
  DEFENSE_CATALOG,
  DefenseTypeId,
  estimateBlessExchangeDeliveryEtaSeconds,
  formatUpgradeCountdown,
  GALAXY_HEIGHT,
  GALAXY_WIDTH,
  getBaseCapacities,
  getCrystalRegenProgress,
  getDistanceBetweenPoints,
  getMinWarDeclarationDistanceFromBase,
  getPlayerBlessSegmentExchangeCount,
  getShipSpacingRadius,
  getTitanusRemainingActiveTime,
  getTruceRemainingTime,
  isTruceMagneticFieldActive,
  MAX_BASE_ORBITING_WARSHIPS,
  MAX_INBOX_MESSAGES,
  MAX_SHIP_LEVEL,
  MAX_ZOOM,
  MIN_ZOOM,
  resolveNonOverlappingDefensePolar,
  SHIP_CATALOG,
  shouldShowBlessInfoWindowForPlayer,
  BASE_INITIAL_PURCHASE_COST_BLOCKS,
  BASE_REBUILD_COST_BLOCKS,
  BLESS2_COURIER_SPEED,
  BLESS2_SHIP_NAME,
  estimateBless2CourierDeliveryEtaSeconds,
  getDestroyedBaseReconstructionStatus,
  getPirateStatsForLevel,
  getSuperWeaponCooldownRemainingMs,
  PIRATE_MAX_LEVEL,
  SUPER_WEAPON_CATALOG,
  SUPER_WEAPON_MAX_USES,
  ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO,
  ATOMIC_PLASMA_FIRE_MIN_CRYSTALS,
  ATOMIC_PLASMA_MAX_USES,
  ATOMIC_PLASMA_MAX_DOME_RADIUS,
  ANTI_ATOMIC_SHIELD_MAX_USES,
  resolveMobileTabletAdaptiveState,
  calculateAtomicPlasmaFireCrystalCost,
  TITANUS_MAX_LEVEL,
  BASE_WAITLIST_TURN_COST_BLOCKS,
  BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS,
  BASE_WAITLIST_GRANT_WINDOW_DAYS,
  canPlayerAccessGameWithWaitlist,
  getGalaxyBaseOccupancyStatus,
  getZoneBounds,
  normalizeZoneId,
  TOTAL_GALAXY_ZONES,
  isAwayModeDomeActive,
  getAwayModeRemainingTime,
  applySmartShipDeltaPatches,
  canUseGalacticJump,
  createInitialWorldStateSyncCoordinator,
  DEFAULT_GRAPHICS_QUALITY,
  evaluateCoordinatedWorldUpdate,
  GALACTIC_JUMP_MAX_SHIPS,
  GALACTIC_JUMP_USE_CRYSTAL_COST,
  getEffectiveSuperWeaponPricing,
  GraphicsQualityLevel,
  normalizeAdminRenderFps,
  normalizeGraphicsQuality,
  normalizePlayerMenuPreferences,
  PlayerMenuPreferences,
  WorldUpdateTransportSource,
  CLAN_BASE_RESTORE_SHARE_RATIO,
  getEffectiveClanPricing,
  MAX_PLAYERS_PER_CLAN,
  computeUnobstructedFleetArrangement,
  DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
  getUnnecessaryLocalStorageKeysToPurge,
  applyBatchFleetOrderOptimistic,
  shouldTriggerReactHudSyncForDelta,
  ShipMovementStateBufferEntry,
  AdminPerformanceDiagnosticMetrics,
  normalizePerformanceDiagnosticMetrics,
  selectOptimizedCombatFxBatch,
  isRealtimeCombatWebSocketAction,
  setGlobalAdminShipCapacityLimits,
  setGlobalAdminSpecialShipsSchedule,
  normalizeAdminSpecialShipsScheduleConfig,
  setGlobalAdminRafagasDisparosConfig,
  normalizeAdminRafagasDisparosConfig,
  normalizeAdminHttpsNginxConfig,
  setGlobalAdminHttpsNginxConfig,
  computeHttpsNginxRuntimeTuning,
  createClientClockDriftState,
  updateClientClockOffsetFromPong,
  evaluateIncomingFrameRealTimeLag,
  getAccessCountdownStatus,
  normalizeAdminAccessCountdownConfig,
  normalizeSpaceBgWeightReductionPercent,
  ADMIN_BROADCAST_DEFAULT_TITLE,
  ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE,
  AdminBroadcastMessageItem,
  getAdminBroadcastDismissKey,
  getLocalizedAdminBroadcastContent,
  getPendingUnreadAdminBroadcastsForUser,
  normalizeAdminBroadcastMessages,
  processDueAdminBroadcastMessages,
  type AdminWarModeConfig,
  type WarModeBattleRoom,
  type JoinableWarModeBattleOffer,
  WAR_MODE_OUTSIDE_BATTLE_MAX_ZOOM,
  WAR_MODE_TITANUS_ACTIVE_MAX_ZOOM,
  normalizeAdminWarModeConfig,
  setGlobalAdminWarModeConfig,
  findPlayerActiveWarModeBattleRoom,
  findJoinableWarModeBattlesForClanAlly,
  evaluateOpenMapInBattleBaseInteraction,
  getEffectivePlayerMaxZoom,
  getEffectivePlayerMinZoom,
  clampPointToPlayerHomeBasePerimeter,
  getEffectiveAtomicPlasmaMaxDomeRadius,
  shouldEnforceWarModeOutsideBattleShipPerimeter,
  getWarModeWithdrawRequestRemainingMs,
  canRequestWarModeWithdraw,
  normalizeAdminUnitStatsConfig,
  setGlobalAdminUnitStatsConfig,
} from './game/rules';
import { getSharedWebsocket3Coordinator } from './game/websocket3Workers';
import {
  createInitialGalaxyWorld,
  GalaxyMessage,
  GalaxyWorldState,
  PlayerAccount,
  ShipInstance,
  StarBaseInstance,
} from './game/galaxyWorld';
import {
  CameraRig,
  DefensePlacementMode,
  GalaxyCanvas,
  TacticalCommandMode,
} from './components/GalaxyCanvas';
import {
  BlessGalaxyTitleLockup,
  BlockCoinIcon,
  EnergyCrystalIcon,
  TradingCandlestickIcon,
  WblessTokenIcon,
} from './components/GameIcons';
import { CommandDrawerModal, DockTabId } from './components/CommandDrawerModal';
import { GameEncyclopediaModal } from './components/GameEncyclopediaModal';
import { BlessExchangeSwapModal } from './components/BlessExchangeSwapModal';
import { DiviLogoIcon, DiviWalletModal } from './components/DiviWalletModal';
import { OnlineChatWidget } from './components/OnlineChatWidget';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { SuperWeapon25DPreviewCanvas } from './components/HangarVisualPreviews';
import {
  DEFAULT_GAME_LANGUAGE,
  GAME_TRANSLATIONS,
  GameLanguage,
  setCurrentGameLanguage,
  syncElementLanguageTree,
  translateUiTextToEnglish,
} from './game/i18n';
import { soundEngine } from './game/sound';

const SESSION_STORAGE_KEY = 'bless_galaxy_commander_session_v1';
const GRAPHICS_QUALITY_STORAGE_KEY = 'bless_galaxy_graphics_quality_v1';

export default function App() {
  const [gameState, setGameState] = useState<'title' | 'playing' | 'paused' | 'gameover'>('title');
  const [world, setWorld] = useState<GalaxyWorldState>(() => createInitialGalaxyWorld());
  const worldRef = useRef<GalaxyWorldState | null>(world);

  const [currentPlayerId, setCurrentPlayerId] = useState<string | null>(null);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isMetaMaskLoggingIn, setIsMetaMaskLoggingIn] = useState<boolean>(false);
  const [metamaskLoginAddress, setMetamaskLoginAddress] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [statusBannerBypassRestriction, setStatusBannerBypassRestriction] = useState<boolean>(false);
  const statusBannerBypassRef = useRef<boolean>(false);

  const [activeDockTab, setActiveDockTab] = useState<DockTabId>(null);
  const [selectedBaseId, setSelectedBaseId] = useState<string | null>(null);
  const [selectedShipIds, setSelectedShipIds] = useState<string[]>([]);
  const selectedShipIdsRef = useRef<string[]>([]);
  const [commandMode, setCommandMode] = useState<TacticalCommandMode>(null);
  const [defensePlacementMode, setDefensePlacementMode] = useState<DefensePlacementMode>(null);
  const [flagPlacementMode, setFlagPlacementMode] = useState<string | null>(null);
  const [selectedDefenseId, setSelectedDefenseId] = useState<string | null>(null);
  const [isAtomicPlasmaAiming, setIsAtomicPlasmaAiming] = useState<boolean>(false);
  const [zoomReadout, setZoomReadout] = useState<number>(DEFAULT_ZOOM);
  const [dismissedBlessShipId, setDismissedBlessShipId] = useState<string | null>(null);
  const [dismissedBless2CourierId, setDismissedBless2CourierId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [audioVolume, setAudioVolume] = useState<number>(150); // Por defecto en el máximo (+50% = 150%)
  const [countdownTickNowMs, setCountdownTickNowMs] = useState<number>(() => Date.now());
  const [dismissedAdminBroadcastIds, setDismissedAdminBroadcastIds] = useState<string[]>(() => {
    try {
      const raw =
        sessionStorage.getItem('bless_galaxy_dismissed_admin_broadcasts_v1') ||
        localStorage.getItem('bless_galaxy_dismissed_admin_broadcasts_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((id): id is string => typeof id === 'string');
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const handleDismissAdminBroadcastMessage = useCallback((messageId: string) => {
    setDismissedAdminBroadcastIds((prev) => {
      if (prev.includes(messageId)) return prev;
      const next = [...prev, messageId];
      try {
        const serialized = JSON.stringify(next.slice(-100));
        sessionStorage.setItem('bless_galaxy_dismissed_admin_broadcasts_v1', serialized);
        localStorage.setItem('bless_galaxy_dismissed_admin_broadcasts_v1', serialized);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);
  const [isMusicMuted, setIsMusicMuted] = useState<boolean>(false);
  const [musicVolume, setMusicVolume] = useState<number>(100);
  const [musicTrackIndex, setMusicTrackIndex] = useState<number>(0);
  const [isBottomMenuOpen, setIsBottomMenuOpen] = useState<boolean>(false);
  const [autoHideHud, setAutoHideHud] = useState<boolean>(false); // Por defecto desactivada
  const [hideTutorialInfo, setHideTutorialInfo] = useState<boolean>(false); // Por defecto desactivada
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQualityLevel>(() => {
    try {
      const stored = localStorage.getItem(GRAPHICS_QUALITY_STORAGE_KEY);
      if (stored) return normalizeGraphicsQuality(stored);
    } catch {
      // ignore storage errors
    }
    return DEFAULT_GRAPHICS_QUALITY;
  });
  const handleChangeGraphicsQuality = useCallback((nextQuality: GraphicsQualityLevel) => {
    const normalized = normalizeGraphicsQuality(nextQuality);
    setGraphicsQuality(normalized);
    try {
      localStorage.setItem(GRAPHICS_QUALITY_STORAGE_KEY, normalized);
    } catch {
      // ignore storage errors
    }
  }, []);
  const hideTutorialInfoRef = useRef<boolean>(false);
  const [isTopStripHovered, setIsTopStripHovered] = useState<boolean>(false);
  const [isEncyclopediaOpen, setIsEncyclopediaOpen] = useState<boolean>(false);
  const [isTokenSwapOpen, setIsTokenSwapOpen] = useState<boolean>(false);
  const [openExchangeWithDivi, setOpenExchangeWithDivi] = useState<boolean>(false);
  const [isDiviWalletOpen, setIsDiviWalletOpen] = useState<boolean>(false);
  const [playerSessionToken, setPlayerSessionToken] = useState<string | null>(null);
  const [isMainMenuWaitlistSwapOpen, setIsMainMenuWaitlistSwapOpen] = useState<boolean>(false);
  const [isWaitlistActionBusy, setIsWaitlistActionBusy] = useState<boolean>(false);
  const [waitlistBannerMsg, setWaitlistBannerMsg] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [lang, setLang] = useState<GameLanguage>(DEFAULT_GAME_LANGUAGE); // Por defecto Inglés ('en')
  const [adminLang, setAdminLang] = useState<GameLanguage>(() => {
    try {
      const saved = localStorage.getItem('bless_galaxy_admin_lang_v1');
      if (saved === 'en' || saved === 'es') return saved;
    } catch {
      // ignore storage errors
    }
    return 'es';
  });
  const handleChangeAdminLang = useCallback((nextLang: GameLanguage) => {
    const clean: GameLanguage = nextLang === 'en' ? 'en' : 'es';
    setAdminLang(clean);
    try {
      localStorage.setItem('bless_galaxy_admin_lang_v1', clean);
    } catch {
      // ignore storage errors
    }
  }, []);
  const [adminObservingZoneId, setAdminObservingZoneId] = useState<number | null>(null);
  const [focusedInboxMessageId, setFocusedInboxMessageId] = useState<string | null>(null);
  const [incomingDirectMessagePopups, setIncomingDirectMessagePopups] = useState<GalaxyMessage[]>([]);
  const knownDirectMessageIdsRef = useRef<Set<string>>(new Set());
  const directMsgTrackingPlayerIdRef = useRef<string | null>(null);
  const t = GAME_TRANSLATIONS[lang];
  const isAdminPath =
    typeof window !== 'undefined' &&
    /^\/admin\/?$/i.test(window.location.pathname || '');
  const effectiveDocumentLang: GameLanguage =
    isAdminPath && adminObservingZoneId === null ? adminLang : lang;
  setCurrentGameLanguage(effectiveDocumentLang);

  useEffect(() => {
    setCurrentGameLanguage(effectiveDocumentLang);
    if (typeof document === 'undefined' || !document.body) return;
    let isSyncing = false;
    const runSync = () => {
      if (isSyncing) return;
      isSyncing = true;
      try {
        syncElementLanguageTree(document.body, effectiveDocumentLang);
      } finally {
        isSyncing = false;
      }
    };
    runSync();
    const observer = new MutationObserver(() => {
      runSync();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['title', 'placeholder', 'aria-label'],
    });
    return () => observer.disconnect();
  }, [effectiveDocumentLang]);

  const handleSetAudioVolume = useCallback((nextPercent: number) => {
    const clampedPct = Math.max(0, Math.min(150, Math.round(nextPercent)));
    const newVol = soundEngine.setVolume(clampedPct / 100);
    setAudioVolume(Math.round(newVol * 100));
    setIsMuted(soundEngine.muted);
  }, []);

  const handleIncreaseAudio = useCallback(() => {
    const newVol = soundEngine.adjustVolume(0.15);
    setAudioVolume(Math.round(newVol * 100));
    setIsMuted(soundEngine.muted);
    soundEngine.playUpgradeChime();
  }, []);

  const handleDecreaseAudio = useCallback(() => {
    const newVol = soundEngine.adjustVolume(-0.15);
    setAudioVolume(Math.round(newVol * 100));
    setIsMuted(soundEngine.muted);
    if (!soundEngine.muted) {
      soundEngine.playUpgradeChime();
    }
  }, []);

  const handleToggleMuteAudio = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
    setAudioVolume(Math.round(soundEngine.volume * 100));
    if (!nextMuted) {
      soundEngine.playUpgradeChime();
    }
  }, []);

  const handleSetMusicVolume = useCallback((nextPercent: number) => {
    const clampedPct = Math.max(0, Math.min(150, Math.round(nextPercent)));
    const newVol = soundEngine.setMusicVolume(clampedPct / 100);
    setMusicVolume(Math.round(newVol * 100));
    setIsMusicMuted(soundEngine.musicMuted);
  }, []);

  const handleIncreaseMusic = useCallback(() => {
    const newVol = soundEngine.adjustMusicVolume(0.15);
    setMusicVolume(Math.round(newVol * 100));
    setIsMusicMuted(soundEngine.musicMuted);
  }, []);

  const handleDecreaseMusic = useCallback(() => {
    const newVol = soundEngine.adjustMusicVolume(-0.15);
    setMusicVolume(Math.round(newVol * 100));
    setIsMusicMuted(soundEngine.musicMuted);
  }, []);

  const showNotice = useCallback((msg: string, bypassTutorialRestriction = false) => {
    if (hideTutorialInfoRef.current && !bypassTutorialRestriction) return;
    statusBannerBypassRef.current = bypassTutorialRestriction;
    setStatusBannerBypassRestriction(bypassTutorialRestriction);
    setStatusBanner(msg);
  }, []);

  const handleToggleMuteMusic = useCallback(() => {
    if (soundEngine.titanusBattleMusicActive) {
      setIsMusicMuted(false);
      setMusicVolume(Math.round(soundEngine.musicVolume * 100));
      showNotice(
        'Mientras Titanus esté en el sector, la música de batalla suena siempre y solo se puede bajar o subir.',
        true
      );
      return;
    }
    const nextMuted = soundEngine.toggleMusicMute();
    setIsMusicMuted(nextMuted);
    setMusicVolume(Math.round(soundEngine.musicVolume * 100));
  }, [showNotice]);

  useEffect(() => {
    hideTutorialInfoRef.current = hideTutorialInfo;
    if (hideTutorialInfo && !statusBannerBypassRef.current) {
      setStatusBanner(null);
    }
  }, [hideTutorialInfo]);

  const [closedTitanusCycleId, setClosedTitanusCycleId] = useState<number | null>(null);
  const [isBlessExchangeOpen, setIsBlessExchangeOpen] = useState<boolean>(false);
  const [selectedBlessTier, setSelectedBlessTier] = useState<BlessExchangeTier | null>(null);
  const [blessRouletteState, setBlessRouletteState] = useState<{
    status: 'idle' | 'spinning' | 'completed';
    tier: BlessExchangeTier | null;
    highlightIdx: number;
    rewardKind?: 'defense' | 'ship';
    rewardName?: string;
    rewardColor?: string;
  }>({
    status: 'idle',
    tier: null,
    highlightIdx: 0,
  });
  const blessRouletteTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const blessRouletteTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealedBlessShipIdRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (blessRouletteTimerRef.current) clearInterval(blessRouletteTimerRef.current);
      if (blessRouletteTimeoutRef.current) clearTimeout(blessRouletteTimeoutRef.current);
    };
  }, []);

  const cameraRef = useRef<CameraRig>({
    x: GALAXY_WIDTH / 2,
    y: GALAXY_HEIGHT / 2,
    targetX: GALAXY_WIDTH / 2,
    targetY: GALAXY_HEIGHT / 2,
    zoom: DEFAULT_ZOOM,
    targetZoom: DEFAULT_ZOOM,
    trauma: 0,
    hitstopSec: 0,
  });

  // Sync gameState to document.body.dataset.state & start 1 of 5 random space music tracks when entering the game
  useEffect(() => {
    document.body.dataset.state = gameState;
    if (gameState === 'playing') {
      const picked = soundEngine.startRandomMusic();
      setMusicTrackIndex(picked.index);
    }
  }, [gameState]);

  const isTitanusCurrentlyActive =
    world.titanusState?.phase === 'active' &&
    world.ships.some((s) => s.isTitanus && s.energy > 0);

  useEffect(() => {
    if (gameState !== 'playing') {
      soundEngine.setTitanusBattleMusicActive(false);
      setIsMusicMuted(soundEngine.musicMuted);
      setMusicVolume(Math.round(soundEngine.musicVolume * 100));
      return;
    }
    soundEngine.setTitanusBattleMusicActive(isTitanusCurrentlyActive);
    setIsMusicMuted(soundEngine.musicMuted);
    setMusicVolume(Math.round(soundEngine.musicVolume * 100));
  }, [gameState, isTitanusCurrentlyActive]);

  const handleSelectMusicTrack = useCallback(
    (idx: number) => {
      if (soundEngine.titanusBattleMusicActive) {
        showNotice(
          'Música de batalla de Titanus activa: no se puede cambiar hasta que Titanus no esté.',
          true
        );
        return;
      }
      const track = soundEngine.selectMusicTrack(idx);
      setMusicTrackIndex(track.index);
    },
    [showNotice]
  );

  const handleRandomizeMusicTrack = useCallback(() => {
    if (soundEngine.titanusBattleMusicActive) {
      showNotice(
        'Música de batalla de Titanus activa: no se puede cambiar hasta que Titanus no esté.',
        true
      );
      return;
    }
    const track = soundEngine.startRandomMusic();
    setMusicTrackIndex(track.index);
  }, [showNotice]);

  useEffect(() => {
    if (!statusBanner) return;
    const timer = setTimeout(() => {
      statusBannerBypassRef.current = false;
      setStatusBannerBypassRestriction(false);
      setStatusBanner(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [statusBanner]);

  const focusCameraOn = useCallback((x: number, y: number, zoom?: number) => {
    cameraRef.current.targetX = x;
    cameraRef.current.targetY = y;
    if (typeof zoom === 'number') {
      const curWorld = worldRef.current;
      const myPid = currentPlayerIdRef.current;
      const activeRoom = findPlayerActiveWarModeBattleRoom(myPid, curWorld?.activeBattleRooms);
      const myOwnB =
        myPid && curWorld?.bases ? curWorld.bases.find((b) => b.ownerId === myPid) || null : null;
      const effMinZoom = getEffectivePlayerMinZoom({
        warModeConfig: curWorld?.warModeConfig,
        activeBattleRoom: activeRoom,
        viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
        viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 720,
      });
      const effMaxZoom = getEffectivePlayerMaxZoom({
        warModeConfig: curWorld?.warModeConfig,
        isPlayerInActiveBattle: Boolean(activeRoom),
        cameraX: x,
        cameraY: y,
        ownBaseX: myOwnB?.x ?? null,
        ownBaseY: myOwnB?.y ?? null,
      });
      const clamped = clampCameraZoom(zoom, effMinZoom, effMaxZoom);
      cameraRef.current.targetZoom = clamped;
      setZoomReadout(clamped);
    }
  }, []);

  const wsRef = useRef<WebSocket | null>(null);
  const pendingWsActionsRef = useRef<
    Map<
      string,
      {
        resolve: (res: { ok: boolean; status: number; data: any }) => void;
        timer: ReturnType<typeof setTimeout>;
      }
    >
  >(new Map());
  const currentPlayerIdRef = useRef<string | null>(currentPlayerId);
  const [selectedZoneId, setSelectedZoneId] = useState<number>(1);
  const activeZoneIdRef = useRef<number>(1);
  const worldSyncCoordinatorRef = useRef(createInitialWorldStateSyncCoordinator(1));
  const shipMovementBufferRef = useRef<Map<string, ShipMovementStateBufferEntry>>(new Map());
  const wsMessageQueueRef = useRef<Array<{ msg: any; source: WorldUpdateTransportSource }>>([]);
  const wsQueueDrainScheduledRef = useRef<boolean>(false);
  const wsPerfStatsRef = useRef({
    receivedInWindow: 0,
    processedInWindow: 0,
    receivedPerSec: 0,
    processedPerSec: 0,
    lastRateWindowAtMs: performance.now(),
    latencyMs: 12,
    lastPingSentAtMs: 0,
    maxQueueSizeInWindow: 0,
    lastTelemetrySentAtMs: 0,
  });
  const perfBroadcastChannelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        perfBroadcastChannelRef.current = new BroadcastChannel('bless_galaxy_perf_monitor_v1');
      } catch {
        perfBroadcastChannelRef.current = null;
      }
    }
    return () => {
      try {
        perfBroadcastChannelRef.current?.close();
      } catch {
        // ignore
      }
      perfBroadcastChannelRef.current = null;
    };
  }, []);

  const handleFrameDiagnostics = useCallback(
    (frameSample: {
      realFps: number;
      frameExecutionTimeMs: number;
      activeShipsCount: number;
      movingShipsCount: number;
      movementProcessingTimeMs: number;
      renderingTimeMs: number;
    }) => {
      const nowPerf = performance.now();
      const st = wsPerfStatsRef.current;
      const elapsedSec = (nowPerf - st.lastRateWindowAtMs) / 1000;
      if (elapsedSec >= 0.95) {
        st.receivedPerSec = Math.round(st.receivedInWindow / Math.max(0.2, elapsedSec));
        st.processedPerSec = Math.round(st.processedInWindow / Math.max(0.2, elapsedSec));
        st.receivedInWindow = 0;
        st.processedInWindow = 0;
        st.lastRateWindowAtMs = nowPerf;
      }

      const currentQueueLen = wsMessageQueueRef.current.length;
      const effectiveQueueSize = Math.max(currentQueueLen, st.maxQueueSizeInWindow);
      st.maxQueueSizeInWindow = currentQueueLen;

      if (nowPerf - st.lastTelemetrySentAtMs >= 550) {
        st.lastTelemetrySentAtMs = nowPerf;
        const payload: AdminPerformanceDiagnosticMetrics = normalizePerformanceDiagnosticMetrics({
          realFps: frameSample.realFps,
          frameExecutionTimeMs: frameSample.frameExecutionTimeMs,
          activeShipsCount: frameSample.activeShipsCount,
          movingShipsCount: frameSample.movingShipsCount,
          wsMessagesReceivedPerSec: st.receivedPerSec,
          wsMessagesProcessedPerSec: st.processedPerSec,
          communicationLatencyMs: st.latencyMs,
          messageQueueSize: effectiveQueueSize,
          movementProcessingTimeMs: frameSample.movementProcessingTimeMs,
          renderingTimeMs: frameSample.renderingTimeMs,
          updatedAt: Date.now(),
        });

        try {
          perfBroadcastChannelRef.current?.postMessage({
            type: 'perf_metrics',
            metrics: payload,
          });
        } catch {
          // ignore
        }

        if (
          worldRef.current?.performanceMonitorEnabled &&
          wsRef.current?.readyState === WebSocket.OPEN
        ) {
          try {
            wsRef.current.send(
              JSON.stringify({
                type: 'ws:perf_telemetry',
                metrics: payload,
              })
            );
          } catch {
            // ignore
          }
        }
      }
    },
    []
  );

  const buildZoneQuery = useCallback((pid?: string | null, zId?: number) => {
    const params = new URLSearchParams();
    if (pid) params.set('playerId', pid);
    params.set('zoneId', String(normalizeZoneId(zId ?? activeZoneIdRef.current, 1)));
    return `?${params.toString()}`;
  }, []);

  const applyCoordinatedFullWorld = useCallback(
    (
      incomingWorld: GalaxyWorldState | null | undefined,
      source: WorldUpdateTransportSource,
      serverTime?: number,
      forceAcceptZoneSwitch = false
    ): boolean => {
      if (!incomingWorld || !Array.isArray(incomingWorld.bases)) return false;
      const evalRes = evaluateCoordinatedWorldUpdate({
        coordinator: worldSyncCoordinatorRef.current,
        source,
        incomingTickCount: incomingWorld.tickCount,
        incomingServerTime: serverTime ?? incomingWorld.lastSavedAt ?? Date.now(),
        incomingZoneId: incomingWorld.activeZoneId,
        activeZoneId: activeZoneIdRef.current,
        nowMs: Date.now(),
        forceAcceptZoneSwitch,
      });
      if (!evalRes.accepted) {
        return false;
      }
      worldSyncCoordinatorRef.current = evalRes.nextCoordinator;
      worldRef.current = incomingWorld;
      setWorld(incomingWorld);
      return true;
    },
    []
  );

  useEffect(() => {
    currentPlayerIdRef.current = currentPlayerId;
    const playerInWorld = currentPlayerId ? worldRef.current?.players?.[currentPlayerId] : null;
    const resolvedZone = normalizeZoneId(
      playerInWorld?.baseId ? playerInWorld.zoneId : selectedZoneId,
      1
    );
    activeZoneIdRef.current = resolvedZone;
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'auth:bind',
          playerId: currentPlayerId || null,
          zoneId: resolvedZone,
        })
      );
    }
  }, [currentPlayerId, selectedZoneId]);

  // Connect to Authoritative Server via WebSocket + SSE + HTTP delta fallback for guaranteed real-time cross-device sync
  useEffect(() => {
    let ws: WebSocket | null = null;
    let sse: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let fallbackPollTimer: ReturnType<typeof setInterval> | null = null;
    let unmounted = false;
    let lastReactSync = 0;
    let lastPacketPerfTime = performance.now();

    let wsPingTimer: ReturnType<typeof setInterval> | null = null;
    let reconnectAttempt = 0;
    let clockDrift = createClientClockDriftState();
    let lastAckSentAtMs = 0;
    let lastAckTickSent = 0;
    let lastStaleResyncRequestedAtMs = 0;

    const sendWsAckIfReady = (tick: number, serverTime: number, forceImmediate = false) => {
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      const nowAck = Date.now();
      if (!forceImmediate && tick <= lastAckTickSent && nowAck - lastAckSentAtMs < 200) {
        return;
      }
      if (!forceImmediate && nowAck - lastAckSentAtMs < 150) {
        return;
      }
      lastAckSentAtMs = nowAck;
      lastAckTickSent = Math.max(lastAckTickSent, tick);
      try {
        ws.send(
          JSON.stringify({
            type: 'ws:ack',
            tick,
            serverTime,
          })
        );
      } catch {
        // ignore transient socket send errors
      }
    };

    const requestImmediateLiveSyncIfNeeded = (reason: string) => {
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      const nowReq = Date.now();
      if (nowReq - lastStaleResyncRequestedAtMs < 8000) return;
      lastStaleResyncRequestedAtMs = nowReq;
      try {
        ws.send(
          JSON.stringify({
            type: 'ws:request_sync',
            zoneId: activeZoneIdRef.current,
            reason,
          })
        );
      } catch {
        // ignore
      }
    };

    const applyIncomingWorldMessage = (
      msg: {
        type?: string;
        requestId?: string;
        status?: number;
        ok?: boolean;
        data?: any;
        serverTime?: number;
        immediateUiSync?: boolean;
        world?: GalaxyWorldState;
        delta?: {
          tickCount: number;
          version: GalaxyWorldState['version'];
          lastSavedAt: number;
          renderFps?: GalaxyWorldState['renderFps'];
          render2DModeEnabled?: GalaxyWorldState['render2DModeEnabled'];
          mobileAdaptiveModeEnabled?: GalaxyWorldState['mobileAdaptiveModeEnabled'];
          websocket3Enabled?: GalaxyWorldState['websocket3Enabled'];
          arregloDisparosEnabled?: GalaxyWorldState['arregloDisparosEnabled'];
          rafagasDisparos?: GalaxyWorldState['rafagasDisparos'];
          httpsConfig?: GalaxyWorldState['httpsConfig'];
          warModeConfig?: GalaxyWorldState['warModeConfig'];
          activeBattleRooms?: GalaxyWorldState['activeBattleRooms'];
          accessCountdown?: GalaxyWorldState['accessCountdown'];
          graphicOptimizationEnabled?: GalaxyWorldState['graphicOptimizationEnabled'];
          spaceBgWeightReductionPercent?: GalaxyWorldState['spaceBgWeightReductionPercent'];
          adminBroadcastMessages?: GalaxyWorldState['adminBroadcastMessages'];
          adminBroadcastMessagesIncludesPrivate?: boolean;
          ramServerOnlyModeEnabled?: GalaxyWorldState['ramServerOnlyModeEnabled'];
          externalWalletEnabled?: GalaxyWorldState['externalWalletEnabled'];
          zoneActivationOverrides?: GalaxyWorldState['zoneActivationOverrides'];
          gameplayPricing?: GalaxyWorldState['gameplayPricing'];
          specialShipsSchedule?: GalaxyWorldState['specialShipsSchedule'];
          unitStatsConfig?: GalaxyWorldState['unitStatsConfig'];
          clans?: GalaxyWorldState['clans'];
          ships?: GalaxyWorldState['ships'];
          changedShips?: Array<Partial<ShipInstance> & { id: string }>;
          aliveShipIds?: string[];
          recentCombatFX: GalaxyWorldState['recentCombatFX'];
          players: GalaxyWorldState['players'];
          bases?: GalaxyWorldState['bases'];
          aliveBaseIds?: string[];
          changedBases?: GalaxyWorldState['bases'];
          attackHistory?: GalaxyWorldState['attackHistory'];
          messages?: GalaxyWorldState['messages'];
          chatMessages?: GalaxyWorldState['chatMessages'];
          marketOrders?: GalaxyWorldState['marketOrders'];
          marketHistory?: GalaxyWorldState['marketHistory'];
          titanusState?: GalaxyWorldState['titanusState'];
          blessState?: GalaxyWorldState['blessState'];
          bless2State?: GalaxyWorldState['bless2State'];
          baseWaitlistQueue?: GalaxyWorldState['baseWaitlistQueue'];
          activeZoneId?: number;
          activeChannelId?: string;
          zoneSummaries?: GalaxyWorldState['zoneSummaries'];
          universalRankings?: GalaxyWorldState['universalRankings'];
        };
      },
      source: WorldUpdateTransportSource = 'ws'
    ) => {
      if (unmounted || !msg) return;

      if (msg.type === 'ws:pong') {
        const pongPerfNow = performance.now();
        lastPacketPerfTime = pongPerfNow;
        wsPerfStatsRef.current.processedInWindow += 1;
        const pongRecvNow = Date.now();
        const echoedPerf =
          typeof (msg as any).clientPerfTime === 'number' && (msg as any).clientPerfTime > 0
            ? (msg as any).clientPerfTime
            : 0;
        if (echoedPerf > 0) {
          const rtt = Math.max(1, Math.min(2000, pongPerfNow - echoedPerf));
          wsPerfStatsRef.current.latencyMs = Math.round(
            wsPerfStatsRef.current.latencyMs * 0.55 + rtt * 0.45
          );
        } else if (typeof (msg as any).clientTime === 'number' && (msg as any).clientTime > 0) {
          const rtt = Math.max(1, Math.min(2000, pongRecvNow - (msg as any).clientTime));
          wsPerfStatsRef.current.latencyMs = Math.round(
            wsPerfStatsRef.current.latencyMs * 0.55 + rtt * 0.45
          );
        } else if (wsPerfStatsRef.current.lastPingSentAtMs > 0) {
          const rtt = Math.max(
            1,
            Math.min(2000, pongPerfNow - wsPerfStatsRef.current.lastPingSentAtMs)
          );
          wsPerfStatsRef.current.latencyMs = Math.round(
            wsPerfStatsRef.current.latencyMs * 0.55 + rtt * 0.45
          );
        }
        if (
          typeof (msg as any).clientTime === 'number' &&
          (msg as any).clientTime > 0 &&
          typeof msg.serverTime === 'number' &&
          msg.serverTime > 0
        ) {
          clockDrift = updateClientClockOffsetFromPong(
            clockDrift,
            (msg as any).clientTime,
            msg.serverTime,
            pongRecvNow
          );
        }
        const srvTick = typeof (msg as any).serverTick === 'number' ? (msg as any).serverTick : 0;
        const curClientTick = worldRef.current?.tickCount ?? 0;
        if (srvTick > 0 && curClientTick > 0 && srvTick - curClientTick >= 150) {
          // El cliente quedó >5s detrás del servidor en tiempo real: solicitar resync ligero
          requestImmediateLiveSyncIfNeeded('pong_tick_drift');
        }
        worldSyncCoordinatorRef.current = {
          ...worldSyncCoordinatorRef.current,
          wsConnected: true,
          lastWsPacketAtMs: pongRecvNow,
        };
        return;
      }

      if (msg.type === 'ws:action:result' && typeof msg.requestId === 'string') {
        lastPacketPerfTime = performance.now();
        wsPerfStatsRef.current.processedInWindow += 1;
        worldSyncCoordinatorRef.current = {
          ...worldSyncCoordinatorRef.current,
          wsConnected: true,
          lastWsPacketAtMs: Date.now(),
        };
        const pending = pendingWsActionsRef.current.get(msg.requestId);
        if (pending) {
          clearTimeout(pending.timer);
          pendingWsActionsRef.current.delete(msg.requestId);
          pending.resolve({
            ok: Boolean(msg.ok),
            status: typeof msg.status === 'number' ? msg.status : msg.ok ? 200 : 400,
            data: msg.data || {},
          });
        }
        return;
      }

      wsPerfStatsRef.current.processedInWindow += 1;

      if (msg.type === 'world:tick' && msg.world && Array.isArray(msg.world.bases)) {
        const tickNow = Date.now();
        const evalRes = evaluateCoordinatedWorldUpdate({
          coordinator: worldSyncCoordinatorRef.current,
          source,
          incomingTickCount: msg.world.tickCount,
          incomingServerTime: msg.serverTime ?? msg.world.lastSavedAt ?? tickNow,
          incomingZoneId: msg.world.activeZoneId,
          activeZoneId: activeZoneIdRef.current,
          nowMs: tickNow,
          isAuthoritativeFullSnapshot: source === 'ws',
        });
        if (!evalRes.accepted) return;
        worldSyncCoordinatorRef.current = evalRes.nextCoordinator;
        lastPacketPerfTime = performance.now();
        if (!clockDrift.calibrated && typeof msg.serverTime === 'number' && msg.serverTime > 0) {
          clockDrift = {
            ...clockDrift,
            offsetMs: Math.round(msg.serverTime - tickNow),
            calibrated: true,
            lastCalibratedAtMs: tickNow,
          };
        }
        if (source === 'ws') {
          sendWsAckIfReady(msg.world.tickCount, msg.serverTime ?? tickNow, true);
        }
        const prevWorld = worldRef.current;
        if (msg.world.rafagasDisparos) {
          setGlobalAdminRafagasDisparosConfig(msg.world.rafagasDisparos);
        }
        if (msg.world.httpsConfig) {
          setGlobalAdminHttpsNginxConfig(msg.world.httpsConfig);
        }
        if (msg.world.warModeConfig) {
          setGlobalAdminWarModeConfig(msg.world.warModeConfig);
        }
        if (msg.world.unitStatsConfig) {
          setGlobalAdminUnitStatsConfig(msg.world.unitStatsConfig);
        }
        const channelChangedOnTick = Boolean(
          prevWorld &&
            prevWorld.activeChannelId &&
            msg.world.activeChannelId &&
            prevWorld.activeChannelId !== msg.world.activeChannelId
        );
        // Con Ráfagas disparos, Disparos visibles a cualquier distancia o Configuración HTTPS activo, preservar disparos recientes al recibir un snapshot completo periódico (nunca al cambiar de canal)
        if (
          !channelChangedOnTick &&
          (msg.world.rafagasDisparos?.enabled ||
            msg.world.rafagasDisparos?.visibleAtAnyDistance ||
            msg.world.httpsConfig?.enabled) &&
          prevWorld &&
          prevWorld.activeZoneId === msg.world.activeZoneId &&
          Array.isArray(prevWorld.recentCombatFX) &&
          prevWorld.recentCombatFX.length > 0
        ) {
          const snapIds = new Set((msg.world.recentCombatFX || []).map((fx) => fx.id));
          const mergedSnapFx = [...(msg.world.recentCombatFX || [])];
          const refSnapNow =
            typeof msg.serverTime === 'number' && msg.serverTime > 0
              ? msg.serverTime
              : Date.now();
          for (let i = 0; i < prevWorld.recentCombatFX.length; i++) {
            const pfx = prevWorld.recentCombatFX[i];
            if (!snapIds.has(pfx.id) && refSnapNow - pfx.timestamp <= 2200) {
              mergedSnapFx.push(pfx);
              snapIds.add(pfx.id);
            }
          }
          msg.world.recentCombatFX =
            mergedSnapFx.length > 1600
              ? mergedSnapFx.slice(mergedSnapFx.length - 1600)
              : mergedSnapFx;
        }
        worldRef.current = msg.world;
        setGlobalAdminShipCapacityLimits(msg.world.gameplayPricing?.shipCapacityLimits);
        if (msg.world.specialShipsSchedule) {
          setGlobalAdminSpecialShipsSchedule(msg.world.specialShipsSchedule);
        }
        const ws3Coord = getSharedWebsocket3Coordinator();
        if (msg.world.websocket3Enabled) {
          ws3Coord.start();
          ws3Coord.ingestServerPacket({
            type: 'world:snapshot',
            tick: msg.world.tickCount,
            timestamp: msg.serverTime ?? Date.now(),
            ships: (msg.world.ships || []).map((s) => ({
              id: s.id,
              ownerId: s.ownerId,
              x: s.x,
              y: s.y,
              targetX: s.targetX ?? s.x,
              targetY: s.targetY ?? s.y,
              angle: s.angle,
              speed: s.speed,
              energy: s.energy,
              maxEnergy: s.maxEnergy,
              isMoving: Math.abs(s.vx || 0) > 1 || Math.abs(s.vy || 0) > 1,
            })),
            recentCombatFX: msg.world.recentCombatFX,
          });
        } else if (ws3Coord.isActive()) {
          ws3Coord.stop();
        }
        if (
          !prevWorld ||
          prevWorld.activeZoneId !== msg.world.activeZoneId ||
          channelChangedOnTick ||
          lastPacketPerfTime - lastReactSync >= 200
        ) {
          lastReactSync = lastPacketPerfTime;
          setWorld(msg.world);
        }
        return;
      }

      if (msg.type === 'world:delta' && msg.delta && worldRef.current) {
        const cur = worldRef.current;
        const d = msg.delta;
        const evalRes = evaluateCoordinatedWorldUpdate({
          coordinator: worldSyncCoordinatorRef.current,
          source,
          incomingTickCount: d.tickCount,
          incomingServerTime: msg.serverTime ?? d.lastSavedAt ?? Date.now(),
          incomingZoneId: d.activeZoneId,
          activeZoneId: activeZoneIdRef.current,
          nowMs: Date.now(),
        });
        if (!evalRes.accepted) return;
        worldSyncCoordinatorRef.current = evalRes.nextCoordinator;
        lastPacketPerfTime = performance.now();

        const channelChangedOnDelta = Boolean(
          d.activeChannelId &&
            cur.activeChannelId &&
            d.activeChannelId !== cur.activeChannelId
        );

        let updatedBases = cur.bases;
        if (Array.isArray(d.bases)) {
          updatedBases = d.bases;
        } else if (
          (Array.isArray(d.changedBases) && d.changedBases.length > 0) ||
          Array.isArray(d.aliveBaseIds)
        ) {
          const changedMap = new Map((d.changedBases || []).map((b) => [b.id, b]));
          const seenBaseIds = new Set<string>();
          const mergedBases: GalaxyWorldState['bases'] = [];
          for (const b of cur.bases) {
            const nextB = changedMap.get(b.id) || b;
            mergedBases.push(nextB);
            seenBaseIds.add(b.id);
          }
          for (const cb of d.changedBases || []) {
            if (!seenBaseIds.has(cb.id)) {
              mergedBases.push(cb);
              seenBaseIds.add(cb.id);
            }
          }
          if (Array.isArray(d.aliveBaseIds)) {
            const aliveBaseSet = new Set(d.aliveBaseIds);
            updatedBases = mergedBases.filter((b) => aliveBaseSet.has(b.id));
          } else {
            updatedBases = mergedBases;
          }
        }

        let updatedShips = cur.ships;
        if (Array.isArray(d.ships)) {
          updatedShips = d.ships;
        } else if (
          (Array.isArray(d.changedShips) && d.changedShips.length > 0) ||
          Array.isArray(d.aliveShipIds)
        ) {
          updatedShips = applySmartShipDeltaPatches(
            cur.ships,
            d.changedShips,
            d.aliveShipIds
          );
        }

        const nowWall = Date.now();
        const lagCheck = evaluateIncomingFrameRealTimeLag(clockDrift, msg.serverTime, nowWall);
        if (source === 'ws') {
          if (lagCheck.isStale) {
            requestImmediateLiveSyncIfNeeded('stale_delta_buffer');
          }
          sendWsAckIfReady(d.tickCount, msg.serverTime ?? nowWall, lagCheck.isStale);
        }
        const isWs2Active = Boolean(
          typeof (d as any).websocket2Enabled === 'boolean'
            ? (d as any).websocket2Enabled
            : cur.websocket2Enabled
        );
        const isWs3Active = Boolean(
          typeof d.websocket3Enabled === 'boolean'
            ? d.websocket3Enabled
            : cur.websocket3Enabled
        );
        const isArregloDisparosActive = Boolean(
          typeof d.arregloDisparosEnabled === 'boolean'
            ? d.arregloDisparosEnabled
            : cur.arregloDisparosEnabled
        );
        const nextRafagasDisparos = d.rafagasDisparos
          ? normalizeAdminRafagasDisparosConfig(d.rafagasDisparos)
          : cur.rafagasDisparos;
        const nextHttpsConfig = d.httpsConfig
          ? normalizeAdminHttpsNginxConfig(d.httpsConfig)
          : cur.httpsConfig;
        const isRafagasDisparosActive = Boolean(
          nextRafagasDisparos?.enabled || nextRafagasDisparos?.visibleAtAnyDistance
        );
        const refServerNow =
          typeof msg.serverTime === 'number' && msg.serverTime > 0 ? msg.serverTime : nowWall;
        const maxFxAgeClientMs = isRafagasDisparosActive
          ? 2200
          : isArregloDisparosActive || isWs3Active
          ? 1400
          : 2200;
        let mergedCombatFX = channelChangedOnDelta ? [] : cur.recentCombatFX;
        if (channelChangedOnDelta) {
          mergedCombatFX =
            !lagCheck.dropStaleCombatFx && Array.isArray(d.recentCombatFX)
              ? d.recentCombatFX
              : [];
        } else if (
          !lagCheck.dropStaleCombatFx &&
          Array.isArray(d.recentCombatFX) &&
          d.recentCombatFX.length > 0
        ) {
          const kept = isRafagasDisparosActive
            ? cur.recentCombatFX.filter((fx) => refServerNow - fx.timestamp <= maxFxAgeClientMs)
            : cur.recentCombatFX.filter((fx) => nowWall - fx.timestamp <= maxFxAgeClientMs);
          const existingFxIds = new Set(kept.map((fx) => fx.id));
          const incomingBatch = selectOptimizedCombatFxBatch(d.recentCombatFX, {
            nowMs: nowWall,
            rafagasEnabled: Boolean(nextRafagasDisparos?.enabled),
            visibleAtAnyDistance: Boolean(nextRafagasDisparos?.visibleAtAnyDistance),
            arregloDisparosEnabled: isArregloDisparosActive,
            websocket3Enabled: isWs3Active,
            websocket2Enabled: isWs2Active,
          });
          for (let i = 0; i < incomingBatch.length; i++) {
            const nfx = incomingBatch[i];
            if (!existingFxIds.has(nfx.id)) {
              kept.push(nfx);
              existingFxIds.add(nfx.id);
            }
          }
          const maxClientFxCap = isRafagasDisparosActive
            ? 900
            : isArregloDisparosActive || isWs3Active
            ? 300
            : isWs2Active
            ? 160
            : 180;
          mergedCombatFX =
            kept.length > maxClientFxCap ? kept.slice(kept.length - maxClientFxCap) : kept;
        } else if (cur.recentCombatFX.length > 0) {
          const filtered = isRafagasDisparosActive
            ? cur.recentCombatFX.filter((fx) => refServerNow - fx.timestamp <= maxFxAgeClientMs)
            : cur.recentCombatFX.filter((fx) => nowWall - fx.timestamp <= maxFxAgeClientMs);
          if (filtered.length !== cur.recentCombatFX.length) {
            mergedCombatFX = filtered;
          }
        }

        const hasPlayerUpdates = d.players && Object.keys(d.players).length > 0;
        const updatedPlayers = hasPlayerUpdates
          ? {
              ...cur.players,
              ...d.players,
            }
          : cur.players;

        const nextWorld: GalaxyWorldState = {
          ...cur,
          tickCount: d.tickCount,
          version: d.version,
          lastSavedAt: d.lastSavedAt,
          renderFps:
            typeof d.renderFps === 'number'
              ? normalizeAdminRenderFps(d.renderFps)
              : cur.renderFps,
          render2DModeEnabled:
            typeof d.render2DModeEnabled === 'boolean'
              ? d.render2DModeEnabled
              : cur.render2DModeEnabled,
          ramServerOnlyModeEnabled:
            typeof d.ramServerOnlyModeEnabled === 'boolean'
              ? d.ramServerOnlyModeEnabled
              : cur.ramServerOnlyModeEnabled,
          externalWalletEnabled:
            typeof d.externalWalletEnabled === 'boolean'
              ? d.externalWalletEnabled
              : cur.externalWalletEnabled,
          performanceMonitorEnabled:
            typeof (d as any).performanceMonitorEnabled === 'boolean'
              ? (d as any).performanceMonitorEnabled
              : cur.performanceMonitorEnabled,
          websocket2Enabled:
            typeof (d as any).websocket2Enabled === 'boolean'
              ? (d as any).websocket2Enabled
              : cur.websocket2Enabled,
          mobileAdaptiveModeEnabled:
            typeof d.mobileAdaptiveModeEnabled === 'boolean'
              ? d.mobileAdaptiveModeEnabled
              : cur.mobileAdaptiveModeEnabled,
          websocket3Enabled:
            typeof d.websocket3Enabled === 'boolean'
              ? d.websocket3Enabled
              : cur.websocket3Enabled,
          arregloDisparosEnabled:
            typeof d.arregloDisparosEnabled === 'boolean'
              ? d.arregloDisparosEnabled
              : cur.arregloDisparosEnabled,
          rafagasDisparos: nextRafagasDisparos,
          httpsConfig: nextHttpsConfig,
          warModeConfig: d.warModeConfig
            ? normalizeAdminWarModeConfig(d.warModeConfig)
            : cur.warModeConfig,
          activeBattleRooms: Array.isArray(d.activeBattleRooms)
            ? d.activeBattleRooms
            : cur.activeBattleRooms,
          accessCountdown: d.accessCountdown
            ? normalizeAdminAccessCountdownConfig(d.accessCountdown)
            : cur.accessCountdown,
          graphicOptimizationEnabled:
            typeof d.graphicOptimizationEnabled === 'boolean'
              ? d.graphicOptimizationEnabled
              : cur.graphicOptimizationEnabled,
          spaceBgWeightReductionPercent:
            typeof d.spaceBgWeightReductionPercent === 'number'
              ? normalizeSpaceBgWeightReductionPercent(d.spaceBgWeightReductionPercent)
              : cur.spaceBgWeightReductionPercent,
          adminBroadcastMessages: Array.isArray(d.adminBroadcastMessages)
            ? d.adminBroadcastMessagesIncludesPrivate
              ? normalizeAdminBroadcastMessages(d.adminBroadcastMessages)
              : normalizeAdminBroadcastMessages([
                  ...d.adminBroadcastMessages,
                  ...(cur.adminBroadcastMessages || []).filter((m) => Boolean(m.targetPlayerId)),
                ])
            : cur.adminBroadcastMessages,
          zoneActivationOverrides: d.zoneActivationOverrides ?? cur.zoneActivationOverrides,
          gameplayPricing: d.gameplayPricing ?? cur.gameplayPricing,
          specialShipsSchedule: d.specialShipsSchedule
            ? normalizeAdminSpecialShipsScheduleConfig(d.specialShipsSchedule)
            : cur.specialShipsSchedule,
          unitStatsConfig: d.unitStatsConfig
            ? normalizeAdminUnitStatsConfig(d.unitStatsConfig)
            : cur.unitStatsConfig,
          clans: Array.isArray(d.clans) ? d.clans : cur.clans,
          ships: updatedShips,
          recentCombatFX: mergedCombatFX,
          players: updatedPlayers,
          bases: updatedBases,
          attackHistory: Array.isArray(d.attackHistory) ? d.attackHistory : cur.attackHistory,
          messages: Array.isArray(d.messages) ? d.messages : cur.messages,
          chatMessages: Array.isArray(d.chatMessages) ? d.chatMessages : cur.chatMessages,
          marketOrders: Array.isArray(d.marketOrders) ? d.marketOrders : cur.marketOrders,
          marketHistory: Array.isArray(d.marketHistory) ? d.marketHistory : cur.marketHistory,
          titanusState: d.titanusState ?? cur.titanusState,
          blessState: d.blessState ?? cur.blessState,
          bless2State: d.bless2State ?? cur.bless2State,
          baseWaitlistQueue: Array.isArray(d.baseWaitlistQueue)
            ? d.baseWaitlistQueue
            : cur.baseWaitlistQueue,
          activeZoneId: typeof d.activeZoneId === 'number' ? d.activeZoneId : cur.activeZoneId,
          activeChannelId:
            typeof d.activeChannelId === 'string' ? d.activeChannelId : cur.activeChannelId,
          zoneSummaries: Array.isArray(d.zoneSummaries) ? d.zoneSummaries : cur.zoneSummaries,
          universalRankings: Array.isArray(d.universalRankings)
            ? d.universalRankings
            : cur.universalRankings,
        };

        if (d.gameplayPricing) {
          setGlobalAdminShipCapacityLimits(d.gameplayPricing.shipCapacityLimits);
        }
        if (d.specialShipsSchedule) {
          setGlobalAdminSpecialShipsSchedule(d.specialShipsSchedule);
        }
        if (d.rafagasDisparos) {
          setGlobalAdminRafagasDisparosConfig(d.rafagasDisparos);
        }
        if (d.httpsConfig) {
          setGlobalAdminHttpsNginxConfig(d.httpsConfig);
        }
        if (d.warModeConfig) {
          setGlobalAdminWarModeConfig(d.warModeConfig);
        }
        if (d.unitStatsConfig) {
          setGlobalAdminUnitStatsConfig(d.unitStatsConfig);
        }
        const ws3Coord = getSharedWebsocket3Coordinator();
        if (nextWorld.websocket3Enabled) {
          ws3Coord.start();
          // Enviar solo cinemática compacta de las naves actualizadas para evitar clonar objetos gigantes en postMessage a 15Hz
          const ws3SourceShips =
            Array.isArray(d.changedShips) && d.changedShips.length > 0
              ? updatedShips.filter((s) => {
                  for (let k = 0; k < d.changedShips!.length; k++) {
                    if (d.changedShips![k].id === s.id) return true;
                  }
                  return false;
                })
              : Array.isArray(d.ships)
              ? updatedShips
              : [];
          const ws3CompactShips = ws3SourceShips.map((s) => ({
            id: s.id,
            ownerId: s.ownerId,
            x: s.x,
            y: s.y,
            targetX: s.targetX ?? s.x,
            targetY: s.targetY ?? s.y,
            angle: s.angle,
            speed: s.speed,
            energy: s.energy,
            maxEnergy: s.maxEnergy,
            isMoving: Math.abs(s.vx || 0) > 1 || Math.abs(s.vy || 0) > 1,
          }));
          if (ws3CompactShips.length > 0 || (d.recentCombatFX && d.recentCombatFX.length > 0)) {
            ws3Coord.ingestServerPacket({
              type: 'world:delta',
              tick: d.tickCount,
              timestamp: msg.serverTime ?? Date.now(),
              ships: ws3CompactShips,
              recentCombatFX: d.recentCombatFX || [],
            });
          }
        } else if (ws3Coord.isActive()) {
          ws3Coord.stop();
        }

        worldRef.current = nextWorld;
        const now = performance.now();
        const curPid = currentPlayerIdRef.current;
        const hasAdminFlagsChange =
          (typeof d.renderFps === 'number' &&
            normalizeAdminRenderFps(d.renderFps) !== normalizeAdminRenderFps(cur.renderFps)) ||
          (typeof d.render2DModeEnabled === 'boolean' &&
            d.render2DModeEnabled !== Boolean(cur.render2DModeEnabled)) ||
          (typeof d.externalWalletEnabled === 'boolean' &&
            d.externalWalletEnabled !== Boolean(cur.externalWalletEnabled)) ||
          (typeof (d as any).websocket2Enabled === 'boolean' &&
            (d as any).websocket2Enabled !== Boolean(cur.websocket2Enabled)) ||
          (typeof d.mobileAdaptiveModeEnabled === 'boolean' &&
            d.mobileAdaptiveModeEnabled !== Boolean(cur.mobileAdaptiveModeEnabled)) ||
          (typeof d.websocket3Enabled === 'boolean' &&
            d.websocket3Enabled !== Boolean(cur.websocket3Enabled)) ||
          (typeof d.arregloDisparosEnabled === 'boolean' &&
            d.arregloDisparosEnabled !== Boolean(cur.arregloDisparosEnabled)) ||
          (d.rafagasDisparos !== undefined &&
            JSON.stringify(d.rafagasDisparos) !== JSON.stringify(cur.rafagasDisparos)) ||
          (d.httpsConfig !== undefined &&
            JSON.stringify(d.httpsConfig) !== JSON.stringify(cur.httpsConfig)) ||
          (d.warModeConfig !== undefined &&
            JSON.stringify(d.warModeConfig) !== JSON.stringify(cur.warModeConfig)) ||
          (Array.isArray(d.activeBattleRooms) &&
            JSON.stringify(d.activeBattleRooms) !== JSON.stringify(cur.activeBattleRooms)) ||
          (typeof d.graphicOptimizationEnabled === 'boolean' &&
            d.graphicOptimizationEnabled !== Boolean(cur.graphicOptimizationEnabled)) ||
          (typeof d.spaceBgWeightReductionPercent === 'number' &&
            d.spaceBgWeightReductionPercent !== cur.spaceBgWeightReductionPercent) ||
          (d.accessCountdown !== undefined &&
            JSON.stringify(d.accessCountdown) !== JSON.stringify(cur.accessCountdown)) ||
          (d.unitStatsConfig !== undefined &&
            JSON.stringify(d.unitStatsConfig) !== JSON.stringify(cur.unitStatsConfig)) ||
          (Array.isArray(d.adminBroadcastMessages) &&
            JSON.stringify(d.adminBroadcastMessages) !==
              JSON.stringify(cur.adminBroadcastMessages));

        // Distinguir cambios estructurales de base (dueño, destrucción, nivel, colas, superarmas)
        // frente a daño/HP continuo de combate para evitar re-renderizar React a 15Hz durante batallas.
        const hasBasePayload =
          Array.isArray(d.bases) || (Array.isArray(d.changedBases) && d.changedBases.length > 0);
        let hasStructuralBaseChange =
          Array.isArray(d.bases) || updatedBases.length !== cur.bases.length;
        if (!hasStructuralBaseChange && Array.isArray(d.changedBases) && d.changedBases.length > 0) {
          const prevBaseById = new Map(cur.bases.map((b) => [b.id, b]));
          for (let bi = 0; bi < d.changedBases.length; bi++) {
            const nb = d.changedBases[bi];
            const pb = prevBaseById.get(nb.id);
            if (
              !pb ||
              pb.ownerId !== nb.ownerId ||
              pb.isDestroyed !== nb.isDestroyed ||
              pb.level !== nb.level ||
              pb.defenses.length !== nb.defenses.length ||
              (pb.shipBuildQueue?.length || 0) !== (nb.shipBuildQueue?.length || 0) ||
              (pb.defenseBuildQueue?.length || 0) !== (nb.defenseBuildQueue?.length || 0) ||
              pb.upgradeCompletesAt !== nb.upgradeCompletesAt ||
              pb.rebuildCompletesAt !== nb.rebuildCompletesAt ||
              pb.truceUntil !== nb.truceUntil ||
              pb.awayModeUntil !== nb.awayModeUntil ||
              (pb.activeSuperWeapon?.phase || '') !== (nb.activeSuperWeapon?.phase || '')
            ) {
              hasStructuralBaseChange = true;
              break;
            }
          }
        }

        // Separación estricta entre comunicación, simulación y renderizado React:
        // Si el paquete delta únicamente mueve naves o aplica ticks de daño en batalla, evitamos re-renderizar React a 15Hz.
        if (
          channelChangedOnDelta ||
          updatedBases.length !== cur.bases.length ||
          shouldTriggerReactHudSyncForDelta({
            immediateUiSync: msg.immediateUiSync,
            hasChangedBases: hasBasePayload,
            hasStructuralBaseChange,
            hasChatUpdate: Array.isArray(d.chatMessages),
            hasMessagesUpdate: Array.isArray(d.messages),
            hasHistoryUpdate: Array.isArray(d.attackHistory) || Array.isArray(d.marketHistory),
            hasMarketUpdate: Array.isArray(d.marketOrders),
            hasZoneSummariesUpdate: Array.isArray(d.zoneSummaries),
            hasClansUpdate: Array.isArray(d.clans),
            hasAdminFlagsChange,
            shipCountChanged: updatedShips.length !== cur.ships.length,
            changedShipPatches: d.changedShips ?? null,
            currentPlayerPrev: curPid ? cur.players[curPid] ?? null : null,
            currentPlayerNext: curPid ? nextWorld.players[curPid] ?? null : null,
            elapsedSinceLastReactSyncMs: now - lastReactSync,
          })
        ) {
          lastReactSync = now;
          setWorld(nextWorld);
        }
      }
    };

    const drainWsMessageQueue = () => {
      wsQueueDrainScheduledRef.current = false;
      if (unmounted) {
        wsMessageQueueRef.current.length = 0;
        return;
      }
      const queue = wsMessageQueueRef.current;
      if (queue.length === 0) return;
      // Procesamiento por lotes optimizado: si Nginx/TLS entrega una ráfaga de frames acumulados en la cola,
      // descartamos deltas viejos previos al último world:tick y fusionamos deltas consecutivos en uno solo
      // preservando 100% de disparos frescos y últimos estados para mantener sincronización real sin colas de lag.
      const rawBatch = queue.splice(0, queue.length);
      let startIdx = 0;
      for (let idx = rawBatch.length - 1; idx >= 0; idx--) {
        if (rawBatch[idx].msg?.type === 'world:tick') {
          startIdx = idx;
          break;
        }
      }
      const batch = startIdx > 0 ? rawBatch.slice(startIdx) : rawBatch;
      if (batch.length > 1) {
        let i = 0;
        while (i < batch.length) {
          const item = batch[i];
          if (item.msg?.type === 'world:delta' && item.msg?.delta) {
            const firstChannelId = item.msg.delta?.activeChannelId ?? '';
            let j = i + 1;
            while (
              j < batch.length &&
              batch[j].msg?.type === 'world:delta' &&
              batch[j].msg?.delta &&
              batch[j].source === item.source &&
              (batch[j].msg.delta?.activeChannelId ?? '') === firstChannelId
            ) {
              j++;
            }
            if (j - i > 1) {
              const mergedDelta: any = { ...item.msg.delta };
              let mergedServerTime = item.msg.serverTime;
              let mergedImmediateUiSync = Boolean(item.msg.immediateUiSync);
              const fxById = new Map<string, any>();
              const baseById = new Map<string, any>();
              const shipPatchById = new Map<string, any>();
              let hasFullBases = Array.isArray(mergedDelta.bases);
              let hasFullShips = Array.isArray(mergedDelta.ships);

              const ingestDeltaIntoMerged = (dPart: any) => {
                if (Array.isArray(dPart.recentCombatFX)) {
                  for (const fx of dPart.recentCombatFX) {
                    if (fx && fx.id && !fxById.has(fx.id)) fxById.set(fx.id, fx);
                  }
                }
                if (Array.isArray(dPart.bases)) {
                  mergedDelta.bases = dPart.bases;
                  hasFullBases = true;
                  baseById.clear();
                } else if (Array.isArray(dPart.changedBases)) {
                  if (hasFullBases && Array.isArray(mergedDelta.bases)) {
                    const mMap = new Map(mergedDelta.bases.map((b: any) => [b.id, b]));
                    for (const b of dPart.changedBases) {
                      if (b && b.id) mMap.set(b.id, b);
                    }
                    mergedDelta.bases = Array.from(mMap.values());
                  } else {
                    for (const b of dPart.changedBases) {
                      if (b && b.id) baseById.set(b.id, b);
                    }
                  }
                }
                if (Array.isArray(dPart.aliveBaseIds)) {
                  mergedDelta.aliveBaseIds = dPart.aliveBaseIds;
                }
                if (Array.isArray(dPart.ships)) {
                  mergedDelta.ships = dPart.ships;
                  hasFullShips = true;
                  shipPatchById.clear();
                } else if (Array.isArray(dPart.changedShips) && !hasFullShips) {
                  for (const sp of dPart.changedShips) {
                    if (!sp || !sp.id) continue;
                    const prevSp = shipPatchById.get(sp.id);
                    shipPatchById.set(sp.id, prevSp ? { ...prevSp, ...sp } : { ...sp });
                  }
                }
                if (Array.isArray(dPart.aliveShipIds)) {
                  mergedDelta.aliveShipIds = dPart.aliveShipIds;
                }
                if (dPart.players && typeof dPart.players === 'object') {
                  mergedDelta.players = { ...(mergedDelta.players || {}), ...dPart.players };
                }
                const copyKeys = [
                  'tickCount',
                  'version',
                  'lastSavedAt',
                  'renderFps',
                  'render2DModeEnabled',
                  'mobileAdaptiveModeEnabled',
                  'websocket3Enabled',
                  'arregloDisparosEnabled',
                  'rafagasDisparos',
                  'httpsConfig',
                  'warModeConfig',
                  'activeBattleRooms',
                  'accessCountdown',
                  'graphicOptimizationEnabled',
                  'spaceBgWeightReductionPercent',
                  'adminBroadcastMessages',
                  'ramServerOnlyModeEnabled',
                  'externalWalletEnabled',
                  'zoneActivationOverrides',
                  'gameplayPricing',
                  'specialShipsSchedule',
                  'unitStatsConfig',
                  'clans',
                  'attackHistory',
                  'messages',
                  'chatMessages',
                  'marketOrders',
                  'marketHistory',
                  'titanusState',
                  'blessState',
                  'bless2State',
                  'baseWaitlistQueue',
                  'activeZoneId',
                  'activeChannelId',
                  'zoneSummaries',
                  'universalRankings',
                  'performanceMonitorEnabled',
                  'websocket2Enabled',
                ];
                for (const key of copyKeys) {
                  if (dPart[key] !== undefined) {
                    mergedDelta[key] = dPart[key];
                  }
                }
              };

              ingestDeltaIntoMerged(item.msg.delta);
              for (let k = i + 1; k < j; k++) {
                const nextMsg = batch[k].msg;
                ingestDeltaIntoMerged(nextMsg.delta);
                if (typeof nextMsg.serverTime === 'number') {
                  mergedServerTime = nextMsg.serverTime;
                }
                if (nextMsg.immediateUiSync) {
                  mergedImmediateUiSync = true;
                }
              }

              mergedDelta.recentCombatFX = Array.from(fxById.values());
              if (!hasFullBases && baseById.size > 0) {
                mergedDelta.changedBases = Array.from(baseById.values());
              }
              if (!hasFullShips && shipPatchById.size > 0) {
                mergedDelta.changedShips = Array.from(shipPatchById.values());
              }

              applyIncomingWorldMessage(
                {
                  type: 'world:delta',
                  serverTime: mergedServerTime,
                  immediateUiSync: mergedImmediateUiSync,
                  delta: mergedDelta,
                },
                item.source
              );
              i = j;
              continue;
            }
          }
          applyIncomingWorldMessage(item.msg, item.source);
          i++;
        }
        return;
      }
      for (let i = 0; i < batch.length; i++) {
        applyIncomingWorldMessage(batch[i].msg, batch[i].source);
      }
    };

    const enqueueIncomingWorldMessage = (msg: any, source: WorldUpdateTransportSource = 'ws') => {
      if (unmounted || !msg) return;
      wsPerfStatsRef.current.receivedInWindow += 1;
      if (msg.type === 'ws:pong' || msg.type === 'ws:action:result') {
        applyIncomingWorldMessage(msg, source);
        return;
      }
      wsMessageQueueRef.current.push({ msg, source });
      if (wsMessageQueueRef.current.length > wsPerfStatsRef.current.maxQueueSizeInWindow) {
        wsPerfStatsRef.current.maxQueueSizeInWindow = wsMessageQueueRef.current.length;
      }
      if (!wsQueueDrainScheduledRef.current) {
        wsQueueDrainScheduledRef.current = true;
        queueMicrotask(drainWsMessageQueue);
      }
    };

    fetch(`/api/state${buildZoneQuery(currentPlayerIdRef.current, activeZoneIdRef.current)}`, {
      cache: 'no-store',
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && !unmounted && Array.isArray(data.bases)) {
          const accepted = applyCoordinatedFullWorld(
            data,
            'http_bootstrap',
            data.serverTime,
            true
          );
          if (accepted) {
            lastPacketPerfTime = performance.now();
          }
        }
      })
      .catch(() => {});

    const openFallbackSse = () => {
      if (unmounted || sse || ws?.readyState === WebSocket.OPEN) return;
      try {
        if (typeof EventSource !== 'undefined') {
          sse = new EventSource(
            `/api/stream${buildZoneQuery(currentPlayerIdRef.current, activeZoneIdRef.current)}`
          );
          sse.onmessage = (ev) => {
            if (ws?.readyState === WebSocket.OPEN) return;
            try {
              const msg = JSON.parse(String(ev.data));
              applyIncomingWorldMessage(msg, 'sse');
            } catch {
              // ignore
            }
          };
        }
      } catch {
        // ignore if EventSource unsupported
      }
    };

    const connectWs = () => {
      if (unmounted) return;
      // No duplicar conexiones WebSocket innecesariamente si ya existe una activa o conectándose
      if (
        wsRef.current &&
        (wsRef.current.readyState === WebSocket.OPEN ||
          wsRef.current.readyState === WebSocket.CONNECTING)
      ) {
        return;
      }
      try {
        const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const initialQuery = buildZoneQuery(
          currentPlayerIdRef.current,
          activeZoneIdRef.current
        );
        ws = new WebSocket(`${proto}//${window.location.host}/ws${initialQuery}`);
        wsRef.current = ws;

        ws.onopen = () => {
          reconnectAttempt = 0;
          worldSyncCoordinatorRef.current = {
            ...worldSyncCoordinatorRef.current,
            wsConnected: true,
            lastWsPacketAtMs: Date.now(),
          };
          if (sse) {
            sse.close();
            sse = null;
          }
          const pid = currentPlayerIdRef.current;
          if (ws?.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                type: 'auth:bind',
                playerId: pid || null,
                zoneId: activeZoneIdRef.current,
              })
            );
          }
          if (wsPingTimer) clearInterval(wsPingTimer);
          const sendRealtimePing = () => {
            if (ws?.readyState === WebSocket.OPEN) {
              try {
                const pingPerfNow = performance.now();
                wsPerfStatsRef.current.lastPingSentAtMs = pingPerfNow;
                ws.send(
                  JSON.stringify({
                    type: 'ws:ping',
                    clientTime: Date.now(),
                    clientPerfTime: pingPerfNow,
                    lastTick: worldRef.current?.tickCount ?? 0,
                  })
                );
              } catch {
                // ignore
              }
            }
          };
          sendRealtimePing();
          wsPingTimer = setInterval(sendRealtimePing, 2_500);
        };

        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(String(ev.data));
            enqueueIncomingWorldMessage(msg, 'ws');
          } catch {
            // ignore malformed frame
          }
        };

        ws.onclose = () => {
          if (wsRef.current === ws) {
            wsRef.current = null;
          }
          worldSyncCoordinatorRef.current = {
            ...worldSyncCoordinatorRef.current,
            wsConnected: false,
          };
          if (wsPingTimer) {
            clearInterval(wsPingTimer);
            wsPingTimer = null;
          }
          if (!unmounted) {
            openFallbackSse();
            const delayMs = Math.min(1800, 350 * Math.pow(1.5, reconnectAttempt++));
            reconnectTimer = setTimeout(connectWs, delayMs);
          }
        };
      } catch {
        if (!unmounted) {
          openFallbackSse();
          const delayMs = Math.min(2000, 500 * Math.pow(1.5, reconnectAttempt++));
          reconnectTimer = setTimeout(connectWs, delayMs);
        }
      }
    };

    connectWs();

    // Lightweight HTTP delta fallback ONLY when WebSocket is closed or silent for >5000ms
    let deltaFetchInFlight = false;
    fallbackPollTimer = setInterval(() => {
      if (unmounted || deltaFetchInFlight) return;
      const wsHealthy = ws?.readyState === WebSocket.OPEN;
      const httpsTuning = computeHttpsNginxRuntimeTuning(worldRef.current?.httpsConfig);
      const silenceThresholdMs = wsHealthy
        ? Math.max(5000, httpsTuning.clientStallFallbackMs)
        : 900;
      if (performance.now() - lastPacketPerfTime < silenceThresholdMs) return;
      deltaFetchInFlight = true;
      fetch(`/api/delta${buildZoneQuery(currentPlayerIdRef.current, activeZoneIdRef.current)}`, {
        cache: 'no-store',
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((msg) => {
          if (msg) applyIncomingWorldMessage(msg, 'http_poll');
        })
        .catch(() => {})
        .finally(() => {
          deltaFetchInFlight = false;
        });
    }, 1000);

    // Al regresar a la pestaña del juego tras estar en segundo plano, saltar de inmediato al estado real del servidor
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !unmounted) {
        requestImmediateLiveSyncIfNeeded('tab_visible_catchup');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      unmounted = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (fallbackPollTimer) clearInterval(fallbackPollTimer);
      if (wsPingTimer) clearInterval(wsPingTimer);
      sse?.close();
      if (ws) {
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        ws.close();
      }
    };
  }, [applyCoordinatedFullWorld, buildZoneQuery]);

  const handleLoginAndStart = useCallback(
    async (user: string, pass: string, autoClaimStarterBase = true, metamaskAddr?: string | null) => {
      setAuthError(null);
      try {
        let clientBackup: Record<string, unknown> | undefined = undefined;
        const cleanMetaMask = String(metamaskAddr || '').trim().toLowerCase();
        const isRamServerOnly =
          (worldRef.current?.ramServerOnlyModeEnabled ?? DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED) !==
          false;
        if (!isRamServerOnly) {
          try {
            const normalizedUser = user.trim().toLowerCase();
            const userSpecificRaw = normalizedUser
              ? localStorage.getItem(`bless_galaxy_commander_backup_v2_${normalizedUser}`)
              : null;
            const mmSpecificRaw = cleanMetaMask
              ? localStorage.getItem(`bless_galaxy_commander_backup_v2_${cleanMetaMask}`)
              : null;
            const fallbackRaw = localStorage.getItem('bless_galaxy_silent_backup_v1');
            const candidateRaw = mmSpecificRaw || userSpecificRaw || fallbackRaw;
            if (candidateRaw) {
              const parsed = JSON.parse(candidateRaw);
              if (
                parsed?.playerSnapshot &&
                ((Boolean(normalizedUser) &&
                  String(parsed.playerSnapshot.username || '').trim().toLowerCase() === normalizedUser) ||
                  (cleanMetaMask &&
                    String(parsed.playerSnapshot.metamaskAddress || '').trim().toLowerCase() === cleanMetaMask))
              ) {
                clientBackup = parsed;
              }
            }
          } catch {
            // ignore localStorage read errors
          }
        }

        let res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: user,
            password: pass,
            metamaskAddress: cleanMetaMask || undefined,
            autoClaimStarterBase,
            clientBackup,
          }),
        });
        if (res.status === 413 && clientBackup) {
          res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: user,
              password: pass,
              metamaskAddress: cleanMetaMask || undefined,
              autoClaimStarterBase,
            }),
          });
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setAuthError(data.error || (lang === 'en' ? 'Authentication error.' : 'Error de autenticación.'));
          return;
        }
        const player = data.player as PlayerAccount;
        setCurrentPlayerId(player.id);
        if (typeof data.playerSessionToken === 'string' && data.playerSessionToken.trim()) {
          setPlayerSessionToken(data.playerSessionToken.trim());
        }
        if (player.username) {
          setUsernameInput(player.username);
        }
        if (player.metamaskAddress) {
          setMetamaskLoginAddress(player.metamaskAddress);
        }
        try {
          localStorage.setItem(
            SESSION_STORAGE_KEY,
            JSON.stringify({
              username: player.username || user,
              password: pass,
              metamaskAddress: player.metamaskAddress || cleanMetaMask || undefined,
            })
          );
        } catch {
          // ignore storage errors
        }

        // Refresh world snapshot scoped to player's zone and check global 8-zone occupancy
        const loginZoneId = normalizeZoneId(player.zoneId, 1);
        setSelectedZoneId(loginZoneId);
        activeZoneIdRef.current = loginZoneId;
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(
            JSON.stringify({ type: 'auth:bind', playerId: player.id, zoneId: loginZoneId })
          );
        }
        const stRes = await fetch(`/api/state${buildZoneQuery(player.id, loginZoneId)}`, {
          cache: 'no-store',
        });
        let latestWorld: GalaxyWorldState | null = worldRef.current;
        if (stRes.ok) {
          const stData = (await stRes.json()) as GalaxyWorldState & { serverTime?: number };
          applyCoordinatedFullWorld(stData, 'http_bootstrap', stData.serverTime, true);
          latestWorld = stData;
        }

        const effectivePlayer =
          (latestWorld && latestWorld.players && latestWorld.players[player.id]) || player;
        const rawAccessCheck = latestWorld
          ? canPlayerAccessGameWithWaitlist({
              playerId: effectivePlayer.id,
              playerBaseId: effectivePlayer.baseId || null,
              bases: latestWorld.bases,
              waitlistQueue: latestWorld.baseWaitlistQueue || [],
              nowMs: Date.now(),
            })
          : {
              allowed: true,
              reason: 'free_base_available' as const,
              message: '',
              playerQueueEntry: null,
              queuePosition: null,
            };
        const totalFreeAllZones = Array.isArray(latestWorld?.zoneSummaries)
          ? latestWorld!.zoneSummaries.reduce((acc, z) => acc + z.freeBasesCount, 0)
          : 0;
        const accessCheck =
          !rawAccessCheck.allowed && totalFreeAllZones > 0
            ? {
                ...rawAccessCheck,
                allowed: true,
                reason: 'free_base_available' as const,
              }
            : rawAccessCheck;

        if (!accessCheck.allowed) {
          // Todas las bases tienen dueño y el jugador no tiene base ni turno otorgado activo:
          // permanece en el Menú Principal con el acceso al juego deshabilitado para que pueda tomar turno en la Lista de Espera.
          document.body.dataset.state = 'title';
          setGameState('title');
          soundEngine.playUpgradeChime();
          const msg =
            lang === 'en'
              ? `Commander ${effectivePlayer.username} authenticated. All Star Bases are currently owned — game entry is disabled for players without a base. Take your turn in the Waiting Queue window next to the Main Menu!`
              : `Comandante ${effectivePlayer.username} autenticado. Todas las Bases Estelares tienen dueño — el acceso al juego está deshabilitado para usuarios sin base. ¡Toma tu turno en la ventana de Lista de Espera al lado del Menú Principal!`;
          setWaitlistBannerMsg({ type: 'info', text: msg });
          showNotice(msg, true);
          return;
        }

        if (accessCheck.reason === 'granted_waitlist_turn' && !effectivePlayer.baseId) {
          // Tiene el turno #1 otorgado con una base reservada por 3 días para culminar el 50% restante
          document.body.dataset.state = 'title';
          setGameState('title');
          soundEngine.playUpgradeChime();
          const msg =
            lang === 'en'
              ? `It is your turn, ${effectivePlayer.username}! Complete the remaining 50% (${BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} Block) in the Waiting Queue window to claim your reserved Star Base and enter the game.`
              : `¡Es tu turno, ${effectivePlayer.username}! Culmina la compra pagando el 50% restante (${BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} Block) en la ventana de Lista de Espera para reclamar tu Base Estelar reservada y entrar al juego.`;
          setWaitlistBannerMsg({ type: 'success', text: msg });
          showNotice(msg, true);
          return;
        }

        document.body.dataset.state = 'playing';
        setGameState('playing');
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }

        if (latestWorld) {
          const myBaseObj = latestWorld.bases.find((b) => b.id === effectivePlayer.baseId);
          if (myBaseObj) {
            setSelectedBaseId(myBaseObj.id);
            focusCameraOn(myBaseObj.x, myBaseObj.y, 1.05);
          } else {
            const firstUnclaimed = latestWorld.bases.find((b) => !b.ownerId && !b.isDestroyed);
            if (firstUnclaimed) {
              setSelectedBaseId(firstUnclaimed.id);
              focusCameraOn(firstUnclaimed.x, firstUnclaimed.y, 1.05);
            } else {
              const zbInit = getZoneBounds(loginZoneId);
              focusCameraOn(zbInit.centerX, zbInit.centerY, 0.28);
            }
            setActiveDockTab('base');
          }
        }
        soundEngine.playUpgradeChime();
        showNotice(
          data.isNewAccount
            ? lang === 'en'
              ? `Welcome to Bless Galaxy, ${effectivePlayer.username}. Acquire your Star Base for ${BASE_INITIAL_PURCHASE_COST_BLOCKS.toLocaleString()} Block (includes 1 Harvester, 3 random warships & 2 random defenses).`
              : `Bienvenido a Bless Galaxy, ${effectivePlayer.username}. Compra tu Base Estelar por ${BASE_INITIAL_PURCHASE_COST_BLOCKS.toLocaleString()} Block (incluye 1 Recolector, 3 naves de batalla al azar y 2 defensas al azar).`
            : lang === 'en'
            ? `Live session restored for ${effectivePlayer.username}.`
            : `Sesión restaurada en vivo para ${effectivePlayer.username}.`
        );
      } catch {
        setAuthError(
          lang === 'en'
            ? 'Connection error with the galactic server.'
            : 'Error de conexión con el servidor galáctico.'
        );
      }
    },
    [focusCameraOn, lang, showNotice]
  );

  const handleMetaMaskLogin = useCallback(async () => {
    setAuthError(null);
    if (worldRef.current?.externalWalletEnabled === false) {
      setAuthError(
        lang === 'en'
          ? 'External wallet (MetaMask) connection is currently disabled by the Admin.'
          : 'La conexión a MetaMask u otra wallet externa está desactivada actualmente por el Admin.'
      );
      return;
    }
    setIsMetaMaskLoggingIn(true);
    try {
      const eth = (window as unknown as { ethereum?: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> } }).ethereum;
      let address = '';
      if (eth && typeof eth.request === 'function') {
        const accounts = (await eth.request({ method: 'eth_requestAccounts' })) as string[];
        if (Array.isArray(accounts) && accounts.length > 0) {
          address = String(accounts[0] || '').trim().toLowerCase();
        }
      }
      if (!address || !/^0x[a-f0-9]{40}$/i.test(address)) {
        setAuthError(
          lang === 'en'
            ? 'MetaMask was not detected or no wallet address was authorized. Make sure MetaMask is installed and unlocked.'
            : 'No se detectó MetaMask o no se autorizó ninguna dirección. Asegúrate de tener MetaMask instalado y desbloqueado.'
        );
        return;
      }
      setMetamaskLoginAddress(address);
      // Si el usuario dejó el nombre por defecto de demostración, enviamos vacío para registrar su dirección o usar el nombre que él mismo haya escrito
      const customUser =
        usernameInput.trim() && usernameInput.trim() !== 'ComandanteOrion'
          ? usernameInput.trim()
          : '';
      const customPass =
        passwordInput.trim() && passwordInput.trim() !== '4829' ? passwordInput.trim() : '';
      await handleLoginAndStart(customUser, customPass, true, address);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setAuthError(
        msg ||
          (lang === 'en'
            ? 'MetaMask login was cancelled or failed.'
            : 'El inicio de sesión con MetaMask fue cancelado o falló.')
      );
    } finally {
      setIsMetaMaskLoggingIn(false);
    }
  }, [handleLoginAndStart, lang, passwordInput, usernameInput]);

  // Support ?autostart=1 or saved session auto-restore
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      handleLoginAndStart('ComandanteOrion', '4829', true);
      return;
    }
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed?.username === 'string' && parsed.username.trim().length >= 2) {
          setUsernameInput(parsed.username);
          setPasswordInput(typeof parsed.password === 'string' ? parsed.password : '');
        }
      }
    } catch {
      // ignore
    }
  }, [handleLoginAndStart]);

  const stateRefreshTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sendAction = useCallback(
    async (action: string, payload?: Record<string, unknown>) => {
      if (!currentPlayerId) return;
      const isWarOrMessageAction =
        action === 'declare_war' ||
        action === 'declare_war_all' ||
        action === 'suspend_war' ||
        action === 'suspend_war_all' ||
        action === 'war_mode_join_battle' ||
        action === 'war_mode_leave_battle' ||
        action === 'propose_alliance' ||
        action === 'accept_alliance' ||
        action === 'reject_alliance' ||
        action === 'toggle_alliance' ||
        action === 'send_message' ||
        action === 'dismiss_war_alert' ||
        action === 'mark_message_read' ||
        action === 'delete_message' ||
        action === 'delete_all_messages';

      // Instant client-side optimistic response for fleet movement orders so ships react at 0ms even across continents
      if (action === 'fleet_order' && payload && worldRef.current) {
        const curW = worldRef.current;
        const rawShipIds = Array.isArray(payload.shipIds)
          ? new Set(payload.shipIds.map(String))
          : null;
        const orderType = typeof payload.order === 'string' ? payload.order : '';
        const tx = typeof payload.targetX === 'number' ? payload.targetX : null;
        const ty = typeof payload.targetY === 'number' ? payload.targetY : null;
        const tBaseId = typeof payload.targetBaseId === 'string' ? payload.targetBaseId : null;
        const tBase = tBaseId ? curW.bases.find((b) => b.id === tBaseId) || null : null;
        const destX = tBase ? tBase.x : tx;
        const destY = tBase ? tBase.y : ty;
        if (destX !== null && destY !== null) {
          for (let i = 0; i < curW.ships.length; i++) {
            const s = curW.ships[i];
            if (s.ownerId !== currentPlayerId) continue;
            if (rawShipIds && rawShipIds.size > 0 && !rawShipIds.has(s.id)) continue;
            if (!rawShipIds && SHIP_CATALOG[s.typeId]?.isHarvester && orderType !== 'harvest') {
              continue;
            }
            const dx = destX - s.x;
            const dy = destY - s.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 8) {
              const ang = Math.atan2(dy, dx);
              const defSpd = SHIP_CATALOG[s.typeId]?.baseSpeed || 135;
              s.angle = ang;
              s.vx = Math.cos(ang) * defSpd;
              s.vy = Math.sin(ang) * defSpd;
              s.targetX = destX;
              s.targetY = destY;
            }
          }
        }
      }

      try {
        let ok = false;
        let data: any = null;
        const activeWs = wsRef.current;

        const isWs2RealtimeCombat = Boolean(
          worldRef.current?.websocket2Enabled && isRealtimeCombatWebSocketAction(action)
        );

        if (activeWs && activeWs.readyState === WebSocket.OPEN) {
          const requestId = `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          const wsResult = await new Promise<{ ok: boolean; status: number; data: any } | null>(
            (resolve) => {
              const timer = setTimeout(() => {
                pendingWsActionsRef.current.delete(requestId);
                resolve(null);
              }, 2400);
              pendingWsActionsRef.current.set(requestId, { resolve, timer });
              try {
                activeWs.send(
                  JSON.stringify({
                    type: 'ws:action',
                    requestId,
                    playerId: currentPlayerId,
                    action,
                    payload,
                    ws2LightAck: isWs2RealtimeCombat,
                  })
                );
              } catch {
                clearTimeout(timer);
                pendingWsActionsRef.current.delete(requestId);
                resolve(null);
              }
            }
          );

          if (wsResult) {
            ok = wsResult.ok;
            data = wsResult.data;
          }
        }

        // Seamless HTTP fallback if WebSocket was reconnecting or timed out
        if (data === null) {
          const res = await fetch('/api/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              playerId: currentPlayerId,
              action,
              payload,
            }),
          });
          data = await res.json();
          ok = res.ok;
        }

        if (!ok) {
          showNotice(data?.error || 'Acción rechazada.', isWarOrMessageAction);
          return;
        }
        if (
          action.includes('upgrade') ||
          action.includes('buy') ||
          action.includes('acquire') ||
          action.includes('relocate') ||
          action.includes('market_')
        ) {
          soundEngine.playUpgradeChime();
        } else if (action.includes('power')) {
          soundEngine.playSpecialPower();
        }
        if (typeof data.zoneId === 'number') {
          const nextZone = normalizeZoneId(data.zoneId, 1);
          setSelectedZoneId(nextZone);
          activeZoneIdRef.current = nextZone;
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(
              JSON.stringify({ type: 'auth:bind', playerId: currentPlayerId, zoneId: nextZone })
            );
          }
        }
        if (data.world && Array.isArray(data.world.bases) && !isWs2RealtimeCombat) {
          applyCoordinatedFullWorld(
            data.world,
            'http_action',
            data.serverTime ?? data.world.lastSavedAt,
            action === 'select_zone'
          );
          if (action === 'select_zone') {
            const zbNext = getZoneBounds(normalizeZoneId(data.zoneId ?? data.world.activeZoneId, 1));
            focusCameraOn(zbNext.centerX, zbNext.centerY, 0.28);
          }
        }
        if (typeof data.battleX === 'number' && typeof data.battleY === 'number') {
          focusCameraOn(data.battleX, data.battleY, 0.28);
        } else if (typeof data.homeX === 'number' && typeof data.homeY === 'number') {
          focusCameraOn(data.homeX, data.homeY, WAR_MODE_OUTSIDE_BATTLE_MAX_ZOOM);
        }
        if (data.message) {
          showNotice(data.message, isWarOrMessageAction);
        }
        forceImmediateBackupRef.current?.();

        // Only trigger an HTTP state pull if WebSocket is not currently open
        if (wsRef.current?.readyState !== WebSocket.OPEN) {
          if (stateRefreshTimeoutRef.current) {
            clearTimeout(stateRefreshTimeoutRef.current);
          }
          stateRefreshTimeoutRef.current = setTimeout(async () => {
            stateRefreshTimeoutRef.current = null;
            try {
              const stRes = await fetch(
                `/api/state${buildZoneQuery(currentPlayerId, activeZoneIdRef.current)}`,
                { cache: 'no-store' }
              );
              if (stRes.ok) {
                const stData = (await stRes.json()) as GalaxyWorldState & { serverTime?: number };
                applyCoordinatedFullWorld(stData, 'http_poll', stData.serverTime);
              }
            } catch {
              // ignore
            }
          }, 260);
        }
      } catch {
        showNotice('Error de red al enviar orden al servidor.', isWarOrMessageAction);
      }
    },
    [currentPlayerId, showNotice, buildZoneQuery, focusCameraOn, applyCoordinatedFullWorld]
  );

  const [isFreeBaseEligible, setIsFreeBaseEligible] = useState<boolean>(false);
  const [isClaimingFreeBase, setIsClaimingFreeBase] = useState<boolean>(false);

  const getClientFreeBaseDeviceIdentity = useCallback(() => {
    let deviceId = '';
    try {
      const stored = window.localStorage.getItem('bg_device_uid_v1');
      if (stored && stored.trim().length >= 12) {
        deviceId = stored.trim();
      } else {
        deviceId = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
        window.localStorage.setItem('bg_device_uid_v1', deviceId);
      }
    } catch {
      deviceId = '';
    }
    const nav = typeof navigator !== 'undefined' ? navigator : null;
    const scr = typeof screen !== 'undefined' ? screen : null;
    const tz =
      typeof Intl !== 'undefined' && Intl.DateTimeFormat
        ? Intl.DateTimeFormat().resolvedOptions().timeZone || ''
        : '';
    const deviceFingerprint = [
      nav?.platform || '',
      nav?.language || '',
      String(nav?.hardwareConcurrency || ''),
      scr ? `${scr.width}x${scr.height}x${scr.colorDepth}` : '',
      tz,
    ].join('|');
    return { deviceId, deviceFingerprint };
  }, []);

  useEffect(() => {
    const player = currentPlayerId ? world.players[currentPlayerId] : null;
    if (
      !currentPlayerId ||
      currentPlayerId === '__ADMIN_OBSERVER__' ||
      !player ||
      player.baseId ||
      player.hasClaimedFreeBase
    ) {
      setIsFreeBaseEligible(false);
      return;
    }

    let cancelled = false;
    const { deviceId, deviceFingerprint } = getClientFreeBaseDeviceIdentity();
    const params = new URLSearchParams({
      playerId: currentPlayerId,
      deviceId,
      deviceFingerprint,
    });
    fetch(`/api/free-base/eligibility?${params.toString()}`, {
      cache: 'no-store',
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setIsFreeBaseEligible(Boolean(data?.ok && data?.eligible));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsFreeBaseEligible(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    currentPlayerId,
    world.players,
    activeDockTab,
    getClientFreeBaseDeviceIdentity,
  ]);

  const handleClaimFreeBase = useCallback(
    async (baseId?: string) => {
      if (!currentPlayerId || isClaimingFreeBase) return;
      setIsClaimingFreeBase(true);
      try {
        const { deviceId, deviceFingerprint } = getClientFreeBaseDeviceIdentity();
        const res = await fetch('/api/base/claim-free', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'BlessGalaxyClient',
          },
          body: JSON.stringify({
            playerId: currentPlayerId,
            baseId: baseId || undefined,
            zoneId: activeZoneIdRef.current,
            deviceId,
            deviceFingerprint,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          if (data?.eligible === false || res.status === 403) {
            setIsFreeBaseEligible(false);
          }
          showNotice(
            data?.error || 'No se pudo obtener la Base Gratis.',
            true
          );
          return;
        }
        setIsFreeBaseEligible(false);
        soundEngine.playUpgradeChime();
        if (typeof data.zoneId === 'number') {
          const nextZone = normalizeZoneId(data.zoneId, 1);
          setSelectedZoneId(nextZone);
          activeZoneIdRef.current = nextZone;
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(
              JSON.stringify({
                type: 'auth:bind',
                playerId: currentPlayerId,
                zoneId: nextZone,
              })
            );
          }
        }
        if (data.world && Array.isArray(data.world.bases)) {
          applyCoordinatedFullWorld(
            data.world,
            'http_action',
            data.world.lastSavedAt,
            true
          );
          const claimedBase = data.world.bases.find(
            (b: StarBaseInstance) =>
              (data.baseId && b.id === data.baseId) || b.ownerId === currentPlayerId
          );
          if (claimedBase) {
            setSelectedBaseId(claimedBase.id);
            focusCameraOn(claimedBase.x, claimedBase.y, 1.0);
          }
        }
        if (data.message) {
          showNotice(data.message, true);
        }
        forceImmediateBackupRef.current?.();
      } catch {
        showNotice('Error de red al solicitar Base Gratis.', true);
      } finally {
        setIsClaimingFreeBase(false);
      }
    },
    [
      currentPlayerId,
      isClaimingFreeBase,
      getClientFreeBaseDeviceIdentity,
      showNotice,
      applyCoordinatedFullWorld,
      focusCameraOn,
    ]
  );

  const isAdminObserving = adminObservingZoneId !== null;

  const enterAdminZoneObserver = useCallback(
    async (zoneId: number) => {
      const normalized = normalizeZoneId(zoneId, 1);
      setAdminObservingZoneId(normalized);
      setCurrentPlayerId('__ADMIN_OBSERVER__');
      currentPlayerIdRef.current = '__ADMIN_OBSERVER__';
      setSelectedZoneId(normalized);
      activeZoneIdRef.current = normalized;
      setActiveDockTab(null);
      setIsBottomMenuOpen(false);
      setCommandMode(null);
      setDefensePlacementMode(null);
      setFlagPlacementMode(null);
      setIsAtomicPlasmaAiming(false);
      document.body.dataset.state = 'playing';
      setGameState('playing');

      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'auth:bind',
            playerId: '__ADMIN_OBSERVER__',
            zoneId: normalized,
          })
        );
      }

      try {
        const stRes = await fetch(
          `/api/state${buildZoneQuery('__ADMIN_OBSERVER__', normalized)}`,
          { cache: 'no-store' }
        );
        if (stRes.ok) {
          const stData = (await stRes.json()) as GalaxyWorldState;
          worldRef.current = stData;
          setWorld(stData);
          const firstOccupied = stData.bases.find((b) => b.ownerId && !b.isDestroyed);
          if (firstOccupied) {
            focusCameraOn(firstOccupied.x, firstOccupied.y, 0.35);
          } else {
            const zb = getZoneBounds(normalized);
            focusCameraOn(zb.centerX, zb.centerY, 0.025);
          }
        }
      } catch {
        const zb = getZoneBounds(normalized);
        focusCameraOn(zb.centerX, zb.centerY, 0.025);
      }
    },
    [buildZoneQuery, focusCameraOn]
  );

  const exitAdminZoneObserver = useCallback(() => {
    setAdminObservingZoneId(null);
    setCurrentPlayerId(null);
    setPlayerSessionToken(null);
    setIsDiviWalletOpen(false);
    currentPlayerIdRef.current = null;
    setActiveDockTab(null);
    setIsBottomMenuOpen(false);
    document.body.dataset.state = 'title';
    setGameState('title');
    if (
      typeof window !== 'undefined' &&
      !/^\/admin\/?$/i.test(window.location.pathname || '')
    ) {
      window.location.href = '/admin';
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const obsZone = Number(params.get('adminObserveZone'));
    if (Number.isFinite(obsZone) && obsZone >= 1 && obsZone <= TOTAL_GALAXY_ZONES) {
      void enterAdminZoneObserver(obsZone);
    }
  }, [enterAdminZoneObserver]);

  const currentPlayer: PlayerAccount | null = isAdminObserving
    ? {
        id: '__ADMIN_OBSERVER__',
        username: 'Admin (Observador)',
        passwordHash: '',
        blocks: 0,
        crystals: 0,
        baseId: null,
        zoneId: adminObservingZoneId,
        unlockedCruiserPowers: [],
        alliedPlayerIds: [],
        pendingAllianceRequestsFrom: [],
        declaredWarOnIds: [],
        kills: 0,
        basesConquered: 0,
        createdAt: 0,
        lastSeenAt: 0,
        isOnline: true,
      }
    : (currentPlayerId && world.players[currentPlayerId]) || null;

  // Persistencia universal de preferencias de menú del jugador en el servidor:
  // Al iniciar sesión o restaurar sesión desde cualquier dispositivo, se aplica la configuración guardada;
  // y cualquier cambio en el menú se sincroniza automáticamente con la cuenta del jugador si existe.
  const hydratedMenuPrefsForPlayerRef = useRef<string | null>(null);
  const isHydratingMenuPrefsRef = useRef<boolean>(false);
  const pendingMenuPrefsPatchRef = useRef<Partial<PlayerMenuPreferences>>({});
  const menuPrefsSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const queueSaveMenuPreferences = useCallback(
    (patch: Partial<PlayerMenuPreferences>) => {
      const pid = currentPlayerIdRef.current;
      if (!pid || pid === '__ADMIN_OBSERVER__' || isHydratingMenuPrefsRef.current) return;
      const curWorld = worldRef.current;
      const existingPlayer = curWorld?.players?.[pid];
      if (!existingPlayer) return;

      const mergedPrefs = normalizePlayerMenuPreferences(
        existingPlayer.menuPreferences,
        patch,
        Date.now()
      );
      existingPlayer.menuPreferences = mergedPrefs;
      pendingMenuPrefsPatchRef.current = {
        ...pendingMenuPrefsPatchRef.current,
        ...patch,
      };

      if (menuPrefsSaveTimerRef.current) {
        clearTimeout(menuPrefsSaveTimerRef.current);
      }
      menuPrefsSaveTimerRef.current = setTimeout(() => {
        menuPrefsSaveTimerRef.current = null;
        const activePid = currentPlayerIdRef.current;
        if (!activePid || activePid === '__ADMIN_OBSERVER__') return;
        const toSave = { ...pendingMenuPrefsPatchRef.current };
        pendingMenuPrefsPatchRef.current = {};
        if (Object.keys(toSave).length === 0) return;

        const activeWs = wsRef.current;
        if (activeWs && activeWs.readyState === WebSocket.OPEN) {
          try {
            activeWs.send(
              JSON.stringify({
                type: 'ws:action',
                requestId: `pref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                playerId: activePid,
                action: 'save_menu_preferences',
                payload: { preferences: toSave },
              })
            );
            return;
          } catch {
            // fallback to HTTP below
          }
        }
        void fetch('/api/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: activePid,
            action: 'save_menu_preferences',
            payload: { preferences: toSave },
          }),
        }).catch(() => {});
      }, 250);
    },
    []
  );

  useEffect(() => {
    if (!currentPlayer || currentPlayer.id === '__ADMIN_OBSERVER__') return;
    const prefs = currentPlayer.menuPreferences;
    if (hydratedMenuPrefsForPlayerRef.current !== currentPlayer.id && prefs) {
      isHydratingMenuPrefsRef.current = true;
      hydratedMenuPrefsForPlayerRef.current = currentPlayer.id;

      if (prefs.lang === 'en' || prefs.lang === 'es') {
        setLang(prefs.lang);
      }
      if (typeof prefs.audioVolume === 'number') {
        const vol = soundEngine.setVolume(Math.max(0, Math.min(150, prefs.audioVolume)) / 100);
        setAudioVolume(Math.round(vol * 100));
      }
      if (typeof prefs.isMuted === 'boolean') {
        if (prefs.isMuted !== soundEngine.muted) {
          soundEngine.toggleMute();
        }
        setIsMuted(soundEngine.muted);
      }
      if (typeof prefs.musicVolume === 'number') {
        const mVol = soundEngine.setMusicVolume(Math.max(0, Math.min(150, prefs.musicVolume)) / 100);
        setMusicVolume(Math.round(mVol * 100));
      }
      if (typeof prefs.isMusicMuted === 'boolean' && !soundEngine.titanusBattleMusicActive) {
        if (prefs.isMusicMuted !== soundEngine.musicMuted) {
          soundEngine.toggleMusicMute();
        }
        setIsMusicMuted(soundEngine.musicMuted);
      }
      if (typeof prefs.musicTrackIndex === 'number' && !soundEngine.titanusBattleMusicActive) {
        const tr = soundEngine.selectMusicTrack(prefs.musicTrackIndex);
        setMusicTrackIndex(tr.index);
      }
      if (typeof prefs.autoHideHud === 'boolean') {
        setAutoHideHud(prefs.autoHideHud);
      }
      if (typeof prefs.hideTutorialInfo === 'boolean') {
        setHideTutorialInfo(prefs.hideTutorialInfo);
      }
      if (typeof prefs.isBottomMenuOpen === 'boolean') {
        setIsBottomMenuOpen(prefs.isBottomMenuOpen);
      }
      if (prefs.graphicsQuality) {
        const normalizedGfx = normalizeGraphicsQuality(prefs.graphicsQuality);
        setGraphicsQuality(normalizedGfx);
        try {
          localStorage.setItem(GRAPHICS_QUALITY_STORAGE_KEY, normalizedGfx);
        } catch {
          // ignore
        }
      }
      if (!currentPlayer.baseId && typeof prefs.selectedZoneId === 'number') {
        const z = normalizeZoneId(prefs.selectedZoneId, 1);
        setSelectedZoneId(z);
        activeZoneIdRef.current = z;
      }

      window.setTimeout(() => {
        isHydratingMenuPrefsRef.current = false;
      }, 0);
    } else if (hydratedMenuPrefsForPlayerRef.current !== currentPlayer.id) {
      hydratedMenuPrefsForPlayerRef.current = currentPlayer.id;
    }
  }, [currentPlayer?.id, currentPlayer?.menuPreferences]);

  useEffect(() => {
    if (!currentPlayerId || currentPlayerId === '__ADMIN_OBSERVER__') return;
    if (isHydratingMenuPrefsRef.current) return;
    if (hydratedMenuPrefsForPlayerRef.current !== currentPlayerId) return;
    queueSaveMenuPreferences({
      lang,
      isMuted,
      audioVolume,
      isMusicMuted,
      musicVolume,
      musicTrackIndex,
      autoHideHud,
      hideTutorialInfo,
      isBottomMenuOpen,
      selectedZoneId,
      graphicsQuality,
    });
  }, [
    currentPlayerId,
    lang,
    isMuted,
    audioVolume,
    isMusicMuted,
    musicVolume,
    musicTrackIndex,
    autoHideHud,
    hideTutorialInfo,
    isBottomMenuOpen,
    selectedZoneId,
    graphicsQuality,
    queueSaveMenuPreferences,
  ]);

  const myBase: StarBaseInstance | undefined = world.bases.find(
    (b) => b.id === currentPlayer?.baseId
  );
  const activeZoneId = normalizeZoneId(
    isAdminObserving
      ? adminObservingZoneId
      : myBase?.zoneId ?? world.activeZoneId ?? currentPlayer?.zoneId ?? selectedZoneId,
    1
  );

  const handleReturnToMainMenu = useCallback(() => {
    setActiveDockTab(null);
    setIsBottomMenuOpen(false);
    setIsTokenSwapOpen(false);
    setIsEncyclopediaOpen(false);
    setCommandMode(null);
    setDefensePlacementMode(null);
    setFlagPlacementMode(null);
    setIsAtomicPlasmaAiming(false);
    document.body.dataset.state = 'title';
    setGameState('title');
  }, []);

  const handleSelectZone = useCallback(
    async (zoneId: number) => {
      const normalized = normalizeZoneId(zoneId, 1);
      if (currentPlayer?.baseId) {
        showNotice(
          lang === 'en'
            ? `You already own a Star Base in Zone ${activeZoneId} and cannot switch zones.`
            : `Ya posees una Base Estelar en la Zona ${activeZoneId} y no puedes cambiar de zona.`
        );
        return;
      }
      const targetSummary = Array.isArray(world.zoneSummaries)
        ? world.zoneSummaries.find((z) => z.zoneId === normalized)
        : undefined;
      if (targetSummary && !targetSummary.openForPurchase) {
        const openZones = (world.zoneSummaries || [])
          .filter((z) => z.openForPurchase)
          .map((z) => (lang === 'en' ? `Zone ${z.zoneId}` : `Zona ${z.zoneId}`))
          .join(', ');
        showNotice(
          lang === 'en'
            ? `Zone ${normalized} is locked until active zones are filled. Currently open: ${openZones || 'none'}.`
            : `La Zona ${normalized} está bloqueada hasta completar las zonas activas. Zonas disponibles: ${openZones || 'ninguna'}.`
        );
        return;
      }
      setSelectedZoneId(normalized);
      activeZoneIdRef.current = normalized;
      if (currentPlayerId) {
        await sendAction('select_zone', { zoneId: normalized });
      } else {
        try {
          const stRes = await fetch(`/api/state${buildZoneQuery(null, normalized)}`, {
            cache: 'no-store',
          });
          if (stRes.ok) {
            const stData = (await stRes.json()) as GalaxyWorldState;
            worldRef.current = stData;
            setWorld(stData);
            const zb = getZoneBounds(normalized);
            focusCameraOn(zb.centerX, zb.centerY, 0.28);
          }
        } catch {
          // ignore
        }
      }
    },
    [currentPlayer, currentPlayerId, activeZoneId, world.zoneSummaries, lang, sendAction, showNotice, buildZoneQuery, focusCameraOn]
  );

  // Mantener a los usuarios nuevos sin base siempre posicionados en una zona actualmente abierta para comprar
  useEffect(() => {
    if (currentPlayer?.baseId) return;
    if (!Array.isArray(world.zoneSummaries) || world.zoneSummaries.length === 0) return;
    const currentSum = world.zoneSummaries.find((z) => z.zoneId === selectedZoneId);
    if (currentSum && currentSum.openForPurchase) return;
    const firstOpen = world.zoneSummaries.find((z) => z.openForPurchase);
    if (firstOpen && firstOpen.zoneId !== selectedZoneId) {
      setSelectedZoneId(firstOpen.zoneId);
      activeZoneIdRef.current = firstOpen.zoneId;
    }
  }, [currentPlayer?.baseId, world.zoneSummaries, selectedZoneId]);

  const rawBaseOccupancyStatus = getGalaxyBaseOccupancyStatus({
    bases: world.bases,
    waitlistQueue: world.baseWaitlistQueue || [],
    nowMs: Date.now(),
  });
  const totalFreeBasesAcrossAllZones = Array.isArray(world.zoneSummaries)
    ? world.zoneSummaries.reduce((acc, z) => acc + z.freeBasesCount, 0)
    : null;
  const totalBasesAcrossAllZones = Array.isArray(world.zoneSummaries)
    ? world.zoneSummaries.reduce((acc, z) => acc + z.totalBases, 0)
    : rawBaseOccupancyStatus.totalBases;
  const totalHumanOwnedAcrossAllZones = Array.isArray(world.zoneSummaries)
    ? world.zoneSummaries.reduce((acc, z) => acc + z.playerCount, 0)
    : rawBaseOccupancyStatus.humanOwnedBasesCount;
  const baseOccupancyStatus =
    totalFreeBasesAcrossAllZones !== null
      ? {
          ...rawBaseOccupancyStatus,
          totalBases: totalBasesAcrossAllZones,
          humanOwnedBasesCount: totalHumanOwnedAcrossAllZones,
          unreservedFreeBasesCount: Math.max(
            0,
            totalFreeBasesAcrossAllZones - rawBaseOccupancyStatus.reservedForWaitlistCount
          ),
          allBasesOwned: totalFreeBasesAcrossAllZones <= 0,
          allBasesOwnedOrReserved:
            Math.max(
              0,
              totalFreeBasesAcrossAllZones - rawBaseOccupancyStatus.reservedForWaitlistCount
            ) <= 0,
        }
      : rawBaseOccupancyStatus;

  const rawWaitlistAccessCheck = canPlayerAccessGameWithWaitlist({
    playerId: currentPlayerId,
    playerBaseId: currentPlayer?.baseId || null,
    bases: world.bases,
    waitlistQueue: world.baseWaitlistQueue || [],
    nowMs: Date.now(),
  });
  const waitlistAccessCheck =
    !rawWaitlistAccessCheck.allowed && (totalFreeBasesAcrossAllZones ?? 0) > 0
      ? {
          ...rawWaitlistAccessCheck,
          allowed: true,
          reason: 'free_base_available' as const,
        }
      : rawWaitlistAccessCheck;

  const handleExecuteWaitlistAction = useCallback(
    async (
      waitlistAction:
        | 'buy_waitlist_turn'
        | 'complete_waitlist_base_purchase'
        | 'cancel_waitlist_turn'
    ) => {
      if (!currentPlayerId) {
        setWaitlistBannerMsg({
          type: 'error',
          text:
            lang === 'en'
              ? 'Please authenticate first on the Main Menu (Username & Password or MetaMask) to take a turn.'
              : 'Primero autentícate en el Menú Principal (con Usuario y Clave o con MetaMask) para tomar turno.',
        });
        return;
      }
      setIsWaitlistActionBusy(true);
      setWaitlistBannerMsg(null);
      try {
        const res = await fetch('/api/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: currentPlayerId,
            action: waitlistAction,
            payload: {},
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          const errText =
            data.error ||
            (lang === 'en'
              ? 'Could not process Waiting Queue request.'
              : 'No se pudo procesar la solicitud en la Lista de Espera.');
          setWaitlistBannerMsg({ type: 'error', text: errText });
          showNotice(errText, true);
          return;
        }
        soundEngine.playUpgradeChime();
        const stRes = await fetch(
          `/api/state${buildZoneQuery(currentPlayerId, data.zoneId ?? activeZoneIdRef.current)}`,
          { cache: 'no-store' }
        );
        let latestWorld: GalaxyWorldState | null = worldRef.current;
        if (stRes.ok) {
          const stData = (await stRes.json()) as GalaxyWorldState;
          worldRef.current = stData;
          setWorld(stData);
          latestWorld = stData;
        }
        const okText =
          data.message ||
          (lang === 'en'
            ? 'Waiting Queue updated successfully.'
            : 'Lista de Espera actualizada correctamente.');
        setWaitlistBannerMsg({ type: 'success', text: okText });
        showNotice(okText, true);

        if (waitlistAction === 'complete_waitlist_base_purchase' && latestWorld) {
          const updatedPlayer = latestWorld.players[currentPlayerId];
          const claimedBase =
            (updatedPlayer?.baseId &&
              latestWorld.bases.find((b) => b.id === updatedPlayer.baseId)) ||
            (data.baseId && latestWorld.bases.find((b) => b.id === data.baseId)) ||
            null;
          document.body.dataset.state = 'playing';
          setGameState('playing');
          if (claimedBase) {
            setSelectedBaseId(claimedBase.id);
            focusCameraOn(claimedBase.x, claimedBase.y, 1.05);
          }
        }
      } catch {
        setWaitlistBannerMsg({
          type: 'error',
          text:
            lang === 'en'
              ? 'Network error while communicating with the Waiting Queue server.'
              : 'Error de red al comunicarse con el servidor de Lista de Espera.',
        });
      } finally {
        setIsWaitlistActionBusy(false);
      }
    },
    [currentPlayerId, focusCameraOn, lang, showNotice]
  );

  // Modo Memoria RAM + Servidor Oficial: elimina persistencia local innecesaria cuando está activo
  const isRamServerOnlyMode =
    (world.ramServerOnlyModeEnabled ?? DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED) !== false;

  useEffect(() => {
    if (!isRamServerOnlyMode) return;
    try {
      const allKeys: string[] = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k) allKeys.push(k);
      }
      const keysToPurge = getUnnecessaryLocalStorageKeysToPurge(allKeys);
      for (const key of keysToPurge) {
        localStorage.removeItem(key);
      }
    } catch {
      // ignore storage errors
    }
  }, [isRamServerOnlyMode]);

  // Respaldo y guardado automático real, invisible, inteligente y sin lag en segundo plano (desactivado en Modo Memoria RAM + Servidor Oficial)
  const silentRestoreAttemptedRef = useRef(false);
  const forceImmediateBackupRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!currentPlayerId || currentPlayerId === '__ADMIN_OBSERVER__') return;
    if (isRamServerOnlyMode) {
      forceImmediateBackupRef.current = null;
      return;
    }
    let lastBackupSignature = '';
    let idleCallbackId: number | null = null;
    let fallbackTimeoutId: ReturnType<typeof setTimeout> | null = null;

    const persistSilentSnapshot = (forceImmediate = false) => {
      try {
        const curWorld = worldRef.current;
        if (!curWorld) return;
        if ((curWorld.ramServerOnlyModeEnabled ?? DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED) !== false) {
          return;
        }
        const playerObj = curWorld.players[currentPlayerId];
        if (!playerObj) return;
        const baseObj = playerObj.baseId
          ? curWorld.bases.find((b) => b.id === playerObj.baseId) || null
          : null;
        if (playerObj.baseId && !baseObj) {
          return;
        }
        const shipsList = curWorld.ships.filter(
          (s) => s.ownerId === currentPlayerId && s.energy > 0
        );

        const userBackupKey = `bless_galaxy_commander_backup_v2_${playerObj.username
          .trim()
          .toLowerCase()}`;

        // Si el contenedor se reinició con estado inicial (ej. 1 nave, base Nv. 1) pero el navegador
        // tiene un respaldo previo con más naves o nivel de base, restauramos en el servidor antes de sobrescribir.
        const existingRaw =
          localStorage.getItem(userBackupKey) ||
          localStorage.getItem('bless_galaxy_silent_backup_v1');
        if (existingRaw && !silentRestoreAttemptedRef.current) {
          try {
            const existingParsed = JSON.parse(existingRaw);
            const savedShipsCount = Array.isArray(existingParsed?.shipsSnapshot)
              ? existingParsed.shipsSnapshot.length
              : 0;
            const savedQueueCount = Array.isArray(existingParsed?.baseSnapshot?.shipBuildQueue)
              ? existingParsed.baseSnapshot.shipBuildQueue.length
              : 0;
            const savedBaseLevel = Number(existingParsed?.baseSnapshot?.level || 1);
            const currentQueueCount = baseObj?.shipBuildQueue?.length ?? 0;

            if (
              existingParsed?.playerSnapshot &&
              String(existingParsed.playerSnapshot.username || '').trim().toLowerCase() ===
                playerObj.username.trim().toLowerCase() &&
              ((savedShipsCount + savedQueueCount > shipsList.length + currentQueueCount &&
                shipsList.length <= 1) ||
                (savedBaseLevel > (baseObj?.level ?? 1) && (baseObj?.level ?? 1) === 1))
            ) {
              silentRestoreAttemptedRef.current = true;
              fetch('/api/state/silent-restore', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  ...existingParsed,
                  playerSnapshot: {
                    ...existingParsed.playerSnapshot,
                    id: currentPlayerId,
                  },
                }),
              })
                .then((r) => (r.ok ? r.json() : null))
                .then((resData) => {
                  if (resData?.ok) {
                    return fetch(
                      `/api/state${buildZoneQuery(currentPlayerId, activeZoneIdRef.current)}`,
                      { cache: 'no-store' }
                    )
                      .then((r) => (r.ok ? r.json() : null))
                      .then((st) => {
                        if (st && Array.isArray(st.bases)) {
                          worldRef.current = st;
                          setWorld(st);
                        }
                      });
                  }
                })
                .catch(() => {});
              return;
            }
          } catch {
            // ignore parse errors
          }
        }

        // Firma ligera para evitar serializar si no hubo cambios relevantes
        const quickSig = `${playerObj.crystals}:${playerObj.blocks}:${playerObj.baseId ?? ''}:${baseObj?.level ?? 0}:${Math.round(baseObj?.energy ?? 0)}:${baseObj?.defenses.length ?? 0}:${baseObj?.shipBuildQueue?.length ?? 0}:${baseObj?.defenseBuildQueue?.length ?? 0}:${shipsList.length}:${(curWorld.messages || []).length}:${(curWorld.attackHistory || []).length}`;
        if (!forceImmediate && quickSig === lastBackupSignature) {
          return;
        }
        lastBackupSignature = quickSig;

        const msgsList = (curWorld.messages || [])
          .filter((m) => m.recipientId === currentPlayerId)
          .slice(0, MAX_INBOX_MESSAGES);
        const histList = (curWorld.attackHistory || []).filter(
          (h) =>
            h.targetKind === 'base' &&
            (h.attackerId === currentPlayerId || h.defenderId === currentPlayerId)
        );
        const serializedPayload = JSON.stringify({
          savedAt: Date.now(),
          playerSnapshot: playerObj,
          baseSnapshot: baseObj,
          shipsSnapshot: shipsList,
          messagesSnapshot: msgsList,
          historySnapshot: histList,
        });
        localStorage.setItem('bless_galaxy_silent_backup_v1', serializedPayload);
        localStorage.setItem(userBackupKey, serializedPayload);
      } catch {
        // Silent auto-backup never interrupts gameplay
      }
    };

    forceImmediateBackupRef.current = () => persistSilentSnapshot(true);

    const scheduleIdleBackup = () => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleCallbackId = win.requestIdleCallback(() => persistSilentSnapshot(false), {
          timeout: 2000,
        });
      } else {
        fallbackTimeoutId = setTimeout(() => persistSilentSnapshot(false), 0);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        persistSilentSnapshot(true);
      }
    };
    const handleUnload = () => persistSilentSnapshot(true);

    scheduleIdleBackup();
    const backupTimer = setInterval(scheduleIdleBackup, 3500);
    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('pagehide', handleUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      forceImmediateBackupRef.current = null;
      clearInterval(backupTimer);
      if (idleCallbackId !== null && 'cancelIdleCallback' in window) {
        (window as Window & { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(
          idleCallbackId
        );
      }
      if (fallbackTimeoutId !== null) {
        clearTimeout(fallbackTimeoutId);
      }
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('pagehide', handleUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentPlayerId, isRamServerOnlyMode]);

  // Recuperación silenciosa e invisible si el host se reinició o actualizó (desactivada en Modo Memoria RAM + Servidor Oficial)
  useEffect(() => {
    if (isRamServerOnlyMode) return;
    if (!currentPlayerId || currentPlayer || silentRestoreAttemptedRef.current) return;
    try {
      const raw = localStorage.getItem('bless_galaxy_silent_backup_v1');
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed?.playerSnapshot || parsed.playerSnapshot.id !== currentPlayerId) return;
      silentRestoreAttemptedRef.current = true;
      fetch('/api/state/silent-restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((resData) => {
          if (resData?.ok) {
            return fetch(
              `/api/state${buildZoneQuery(currentPlayerId, activeZoneIdRef.current)}`,
              { cache: 'no-store' }
            )
              .then((r) => (r.ok ? r.json() : null))
              .then((st) => {
                if (st && Array.isArray(st.bases)) {
                  worldRef.current = st;
                  setWorld(st);
                }
              });
          }
        })
        .catch(() => {})
        .finally(() => {
          setTimeout(() => {
            silentRestoreAttemptedRef.current = false;
          }, 4000);
        });
    } catch {
      // ignore
    }
  }, [currentPlayerId, currentPlayer, isRamServerOnlyMode, world.tickCount]);

  const selectedBase = world.bases.find((b) => b.id === selectedBaseId) || null;
  const activeShipsList = worldRef.current?.ships || world.ships;
  const selectedShips = activeShipsList.filter((s) => selectedShipIds.includes(s.id));
  const mySelectedShips = selectedShips.filter((s) => s.ownerId === currentPlayerId);
  const mySelectedWarships = mySelectedShips.filter((s) => !SHIP_CATALOG[s.typeId].isHarvester);
  const selectedShip = selectedShips.length === 1 ? selectedShips[0] : null;

  const getActiveSelectedWarshipIds = useCallback(() => {
    const curWorld = worldRef.current;
    if (!curWorld || !currentPlayerId) return [];
    const selectedWarships = curWorld.ships
      .filter(
        (s) =>
          s.ownerId === currentPlayerId &&
          s.energy > 0 &&
          !SHIP_CATALOG[s.typeId].isHarvester &&
          selectedShipIdsRef.current.includes(s.id)
      )
      .map((s) => s.id);
    if (selectedWarships.length > 0) return selectedWarships;
    return curWorld.ships
      .filter(
        (s) =>
          s.ownerId === currentPlayerId &&
          s.energy > 0 &&
          selectedShipIdsRef.current.includes(s.id)
      )
      .map((s) => s.id);
  }, [currentPlayerId]);

  const triggerAttackMode = useCallback(() => {
    if (selectedShipIdsRef.current.length === 0) return;
    const curW = worldRef.current;
    const inBattleRoom = Boolean(
      curW?.warModeConfig?.enabled &&
        findPlayerActiveWarModeBattleRoom(currentPlayerIdRef.current, curW.activeBattleRooms)
    );
    const titanusActive = Boolean(
      curW?.titanusState?.phase === 'active' &&
        curW?.ships?.some((s) => s.isTitanus && s.energy > 0)
    );
    if (curW?.warModeConfig?.enabled && !inBattleRoom && !titanusActive) {
      setCommandMode(null);
      return;
    }
    setDefensePlacementMode(null);
    setCommandMode((prev) => {
      const next = prev === 'attack_move' ? null : 'attack_move';
      if (next === 'attack_move') {
        showNotice(
          'Modo Atacar [F] activo (círculo rojo en el mouse): haz clic en un punto para avanzar y atacar lo que encuentres en el paso.'
        );
      }
      return next;
    });
  }, [showNotice]);

  const triggerGalacticJumpMode = useCallback(() => {
    setDefensePlacementMode(null);
    const curW = worldRef.current;
    const pid = currentPlayerIdRef.current;
    const pObj = pid && curW?.players ? curW.players[pid] : null;
    const bObj = pObj?.baseId ? curW?.bases.find((b) => b.id === pObj.baseId) : null;
    const effJump = getEffectiveSuperWeaponPricing('galactic_jump', curW?.gameplayPricing);
    const useCrystals = effJump.useCostCrystals ?? GALACTIC_JUMP_USE_CRYSTAL_COST;
    const useBlocks = effJump.useCostBlocks ?? 0;
    const useCheck = canUseGalacticJump({
      availableJumps: Math.max(0, Math.floor(Number(pObj?.galacticJumps ?? bObj?.galacticJumps ?? 0))),
      playerCrystals: Number(pObj?.crystals ?? 0),
      playerBlocks: Number(pObj?.blocks ?? 0),
      useCostCrystals: useCrystals,
      useCostBlocks: useBlocks,
    });
    if (!useCheck.allowed) {
      showNotice(
        lang === 'en'
          ? useCheck.reasonEn || `Galactic Jump requires ${useCrystals} Crystal to use.`
          : useCheck.reason || `Usar el Salto Galáctico consume ${useCrystals} de Crystal.`,
        true
      );
      return;
    }
    setCommandMode((prev) => {
      const next = prev === 'galactic_jump' ? null : 'galactic_jump';
      if (next === 'galactic_jump') {
        showNotice(
          `Salto Galáctico activo (-${useCrystals} Crystal${useBlocks > 0 ? ` -${useBlocks} Block` : ''}): señala el punto de destino en el mapa para teletransportar en 3 segundos hasta ${GALACTIC_JUMP_MAX_SHIPS} naves seleccionadas.`
        );
      }
      return next;
    });
  }, [lang, showNotice]);

  const playSelectedFleetTurbineSound = useCallback(
    (targetIds?: string[]) => {
      const cur = worldRef.current;
      if (!cur || !currentPlayerId) return;
      const idsToLookup =
        targetIds && targetIds.length > 0 ? new Set(targetIds) : null;
      const candidateShips = cur.ships.filter(
        (s) =>
          s.energy > 0 &&
          s.ownerId === currentPlayerId &&
          (idsToLookup ? idsToLookup.has(s.id) : !SHIP_CATALOG[s.typeId].isHarvester)
      );
      if (candidateShips.length === 0) return;

      // Pick the closest ship to the camera among the ordered group so distance attenuation is accurate
      const cam = cameraRef.current;
      let bestShip = candidateShips[0];
      let minDist = Math.hypot(bestShip.x - cam.x, bestShip.y - cam.y);
      for (const s of candidateShips) {
        const d = Math.hypot(s.x - cam.x, s.y - cam.y);
        if (d < minDist) {
          minDist = d;
          bestShip = s;
        }
      }
      const spatial = soundEngine.computeSpatialParams(
        bestShip.x,
        bestShip.y,
        cam.x,
        cam.y,
        cam.zoom,
        typeof window !== 'undefined' ? window.innerWidth : 1280,
        2175
      );
      if (spatial.gain > 0) {
        soundEngine.playShipThrusterStart(bestShip.typeId, spatial);
      }
    },
    [currentPlayerId]
  );

  const triggerOrbitBaseOrder = useCallback(() => {
    const ids = getActiveSelectedWarshipIds();
    setCommandMode(null);
    setDefensePlacementMode(null);
    playSelectedFleetTurbineSound(ids);

    // Optimistically update local ship orders so ships immediately head back to base on the very first frame (max 5 orbiting warships)
    const cur = worldRef.current;
    if (cur && currentPlayerId && myBase) {
      const idSet = ids.length > 0 ? new Set(ids) : null;
      let orbitCount = 0;
      for (const s of cur.ships) {
        if (
          s.ownerId === currentPlayerId &&
          s.energy > 0 &&
          !SHIP_CATALOG[s.typeId].isHarvester &&
          (!idSet || idSet.has(s.id))
        ) {
          if (orbitCount < MAX_BASE_ORBITING_WARSHIPS) {
            orbitCount += 1;
            s.order = 'orbit_base';
            s.isDisengagingMove = false;
            s.targetBaseId = null;
            s.targetX = null;
            s.targetY = null;
          } else {
            const extraIdx = orbitCount - MAX_BASE_ORBITING_WARSHIPS;
            orbitCount += 1;
            const standbyAng =
              Math.atan2(s.y - myBase.y, s.x - myBase.x) + extraIdx * 0.45;
            const standbyDist = 410 + (extraIdx % 3) * 42;
            s.order = 'move';
            s.isDisengagingMove = true;
            s.targetBaseId = null;
            s.targetX = Math.round(myBase.x + Math.cos(standbyAng) * standbyDist);
            s.targetY = Math.round(myBase.y + Math.sin(standbyAng) * standbyDist);
          }
          s.lastUnderFireAt = 0;
          const dx = myBase.x - s.x;
          const dy = myBase.y - s.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 340) {
            s.angle = Math.atan2(dy, dx);
            s.vx = (dx / dist) * s.speed;
            s.vy = (dy / dist) * s.speed;
          }
        }
      }
    }

    sendAction('fleet_order', {
      order: 'orbit_base',
      ...(ids.length > 0 ? { shipIds: ids } : {}),
    });
  }, [currentPlayerId, getActiveSelectedWarshipIds, myBase, playSelectedFleetTurbineSound, sendAction]);

  const triggerArrangeFleetOrder = useCallback(() => {
    const ids = getActiveSelectedWarshipIds();
    if (ids.length === 0) return;
    setCommandMode(null);
    setDefensePlacementMode(null);
    playSelectedFleetTurbineSound(ids);

    const cur = worldRef.current;
    if (cur && currentPlayerId) {
      const idSet = new Set(ids);
      const fleetShips = cur.ships.filter(
        (s) => s.ownerId === currentPlayerId && s.energy > 0 && idSet.has(s.id)
      );
      if (fleetShips.length > 0) {
        const arranged = computeUnobstructedFleetArrangement({
          ships: fleetShips.map((s) => ({
            id: s.id,
            x: s.x,
            y: s.y,
            typeId: s.typeId,
            angle: s.angle,
          })),
        });
        const arrangedMap = new Map(arranged.map((a) => [a.shipId, a]));
        for (const s of fleetShips) {
          const target = arrangedMap.get(s.id);
          if (!target) continue;
          s.order = 'move';
          s.isDisengagingMove = true;
          s.targetBaseId = null;
          s.targetX = target.x;
          s.targetY = target.y;
          s.angle = target.angle;
        }
      }
    }

    sendAction('arrange_fleet', {
      shipIds: ids,
    });
    showNotice(
      lang === 'en'
        ? 'Fleet arranged into unobstructed tactical formation.'
        : 'Naves acomodadas en formación táctica para no obstruirse el paso ni la posición.'
    );
  }, [currentPlayerId, getActiveSelectedWarshipIds, lang, playSelectedFleetTurbineSound, sendAction, showNotice]);

  useEffect(() => {
    if (
      !myBase?.activeSuperWeapon ||
      myBase.activeSuperWeapon.typeId !== 'atomic_plasma' ||
      myBase.activeSuperWeapon.atomicPlasmaState !== 'ready_to_aim'
    ) {
      setIsAtomicPlasmaAiming(false);
    }
  }, [myBase?.activeSuperWeapon?.id, myBase?.activeSuperWeapon?.typeId, myBase?.activeSuperWeapon?.atomicPlasmaState]);

  // Keyboard shortcuts (Enter/Space on Title, Escape, Backspace cancel Atomic Plasma, Space to center base, 1-9/0/E/I/X/H/U Menu shortcuts, F/V/G Tactical Ship Actions)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (gameState === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          handleLoginAndStart(usernameInput, passwordInput, true);
        }
        return;
      }

      if (e.code === 'Backspace' && gameState === 'playing' && isAtomicPlasmaAiming) {
        e.preventDefault();
        setIsAtomicPlasmaAiming(false);
        return;
      }

      if (e.code === 'Escape') {
        e.preventDefault();
        if (isAtomicPlasmaAiming) {
          setIsAtomicPlasmaAiming(false);
          return;
        }
        if (commandMode) {
          setCommandMode(null);
          return;
        }
        if (flagPlacementMode) {
          setFlagPlacementMode(null);
          return;
        }
        if (defensePlacementMode) {
          setDefensePlacementMode(null);
          setSelectedDefenseId(null);
          return;
        }
        if (isEncyclopediaOpen) {
          setIsEncyclopediaOpen(false);
          return;
        }
        if (isTokenSwapOpen) {
          setIsTokenSwapOpen(false);
          return;
        }
        if (activeDockTab) {
          setActiveDockTab(null);
        }
      } else if (e.code === 'KeyF' && gameState === 'playing') {
        const curW = worldRef.current;
        const inBattleRoom = Boolean(
          curW?.warModeConfig?.enabled &&
            findPlayerActiveWarModeBattleRoom(currentPlayerIdRef.current, curW.activeBattleRooms)
        );
        const titanusActive = Boolean(
          curW?.titanusState?.phase === 'active' &&
            curW?.ships?.some((s) => s.isTitanus && s.energy > 0)
        );
        if (
          selectedShipIdsRef.current.length > 0 &&
          (!curW?.warModeConfig?.enabled || inBattleRoom || titanusActive)
        ) {
          e.preventDefault();
          triggerAttackMode();
        }
      } else if (e.code === 'KeyG' && gameState === 'playing') {
        if (selectedShipIdsRef.current.length > 0) {
          e.preventDefault();
          triggerOrbitBaseOrder();
        }
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        handleToggleMuteAudio();
      } else if (e.code === 'Space' && gameState === 'playing') {
        e.preventDefault();
        if (myBase) {
          focusCameraOn(myBase.x, myBase.y, 1.15);
        }
      } else if (e.code === 'Digit1' && !e.shiftKey && gameState === 'playing') {
        setActiveDockTab((prev) => (prev === 'base' ? null : 'base'));
      } else if (e.code === 'Digit2' && !e.shiftKey && gameState === 'playing') {
        setActiveDockTab((prev) => (prev === 'hangar' ? null : 'hangar'));
      } else if (e.code === 'Digit3' && !e.shiftKey && gameState === 'playing') {
        setActiveDockTab((prev) => (prev === 'diplomacy' ? null : 'diplomacy'));
      } else if (e.code === 'Digit4' && !e.shiftKey && gameState === 'playing') {
        setActiveDockTab((prev) => (prev === 'galaxy_map' ? null : 'galaxy_map'));
      } else if (e.code === 'Digit5' && !e.shiftKey && gameState === 'playing') {
        setActiveDockTab((prev) => (prev === 'super_weapons' ? null : 'super_weapons'));
      } else if (e.code === 'Digit6' && !e.shiftKey && gameState === 'playing') {
        setActiveDockTab((prev) => (prev === 'history' ? null : 'history'));
      } else if (e.code === 'Digit7' && !e.shiftKey && gameState === 'playing') {
        setActiveDockTab((prev) => (prev === 'war_allies' ? null : 'war_allies'));
      } else if (e.code === 'Digit8' && !e.shiftKey && gameState === 'playing') {
        setActiveDockTab((prev) => (prev === 'messages' ? null : 'messages'));
      } else if (e.code === 'Digit9' && !e.shiftKey && gameState === 'playing') {
        setActiveDockTab((prev) => (prev === 'ranking' ? null : 'ranking'));
      } else if (e.code === 'Digit0' && !e.shiftKey && gameState === 'playing') {
        setActiveDockTab((prev) => (prev === 'comercio' ? null : 'comercio'));
      } else if (e.code === 'KeyE' && gameState === 'playing') {
        e.preventDefault();
        setIsTokenSwapOpen((prev) => !prev);
      } else if (e.code === 'KeyI' && gameState === 'playing') {
        e.preventDefault();
        setIsEncyclopediaOpen((prev) => !prev);
      } else if (e.code === 'KeyX' && gameState === 'playing') {
        e.preventDefault();
        setActiveDockTab((prev) => (prev === 'config' ? null : 'config'));
      } else if (e.code === 'KeyH' && gameState === 'playing') {
        e.preventDefault();
        setAutoHideHud((prev) => {
          const next = !prev;
          if (next) {
            setIsBottomMenuOpen(false);
            setIsTopStripHovered(false);
          }
          return next;
        });
      } else if (e.code === 'KeyU' && gameState === 'playing') {
        e.preventDefault();
        setHideTutorialInfo((prev) => !prev);
      } else if (e.code === 'KeyQ' && gameState === 'playing') {
        e.preventDefault();
        handleReturnToMainMenu();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gameState,
    activeDockTab,
    commandMode,
    defensePlacementMode,
    flagPlacementMode,
    isAtomicPlasmaAiming,
    isEncyclopediaOpen,
    isTokenSwapOpen,
    usernameInput,
    passwordInput,
    myBase,
    handleLoginAndStart,
    handleToggleMuteAudio,
    focusCameraOn,
    triggerAttackMode,
    triggerOrbitBaseOrder,
    handleReturnToMainMenu,
  ]);

  const handleCommandPointSelected = useCallback(
    (worldX: number, worldY: number, _targetBase: StarBaseInstance | null) => {
      if (!currentPlayerId || !commandMode) return;
      const ids = getActiveSelectedWarshipIds();
      const modeToExecute = commandMode;
      // Immediately reset commandMode so the mouse cursor returns to normal ("al señalar el punto el mouse vuelve a la normalidad")
      setCommandMode(null);
      playSelectedFleetTurbineSound(ids);

      const cur = worldRef.current;
      let effX = worldX;
      let effY = worldY;
      const inBattleForPoint = cur?.warModeConfig?.enabled
        ? findPlayerActiveWarModeBattleRoom(currentPlayerId, cur.activeBattleRooms)
        : null;
      const titanusActiveForPoint = Boolean(
        cur?.titanusState?.phase === 'active' &&
          cur.ships?.some((s) => s.isTitanus && s.energy > 0)
      );
      if (cur?.warModeConfig?.enabled) {
        if (
          myBase &&
          shouldEnforceWarModeOutsideBattleShipPerimeter({
            warModeConfig: cur.warModeConfig,
            isPlayerInActiveBattle: Boolean(inBattleForPoint),
            isTitanusActiveInZone: titanusActiveForPoint,
          })
        ) {
          const clamped = clampPointToPlayerHomeBasePerimeter({
            x: effX,
            y: effY,
            baseX: myBase.x,
            baseY: myBase.y,
            maxRadiusU: normalizeAdminWarModeConfig(cur.warModeConfig)
              .outsideBattleShipPerimeterRadiusU,
          });
          effX = clamped.x;
          effY = clamped.y;
        }
      }

      if (modeToExecute === 'attack_move') {
        if (cur && ids.length > 0) {
          const curWarsMap: Record<string, string[]> = {};
          for (const [pid, p] of Object.entries(cur.players)) {
            curWarsMap[pid] = p.declaredWarOnIds || [];
          }
          applyBatchFleetOrderOptimistic({
            ships: cur.ships,
            selectedShipIds: ids,
            playerId: currentPlayerId,
            order: modeToExecute,
            targetX: Math.round(effX),
            targetY: Math.round(effY),
            zoneId: cur.activeZoneId,
            bases: cur.bases,
            warsMap: curWarsMap,
            isInBattleRoom: Boolean(inBattleForPoint),
            isTitanusActiveInZone: titanusActiveForPoint,
            movementBuffer: shipMovementBufferRef.current,
            nowMs: performance.now(),
          });
        }
      }

      if (modeToExecute === 'attack_move') {
        sendAction('fleet_order', {
          order: 'attack_move',
          targetX: Math.round(effX),
          targetY: Math.round(effY),
          ...(ids.length > 0 ? { shipIds: ids } : {}),
        });
      } else if (modeToExecute === 'galactic_jump') {
        sendAction('galactic_jump_fleet', {
          targetX: Math.round(effX),
          targetY: Math.round(effY),
          ...(ids.length > 0 ? { shipIds: ids } : {}),
        });
        soundEngine.playUpgradeChime();
      }
    },
    [
      commandMode,
      currentPlayerId,
      getActiveSelectedWarshipIds,
      myBase,
      playSelectedFleetTurbineSound,
      sendAction,
    ]
  );

  const handleDefensePointSelected = useCallback(
    (angleRad: number, distance: number) => {
      if (!currentPlayerId || !defensePlacementMode) return;
      const mode = defensePlacementMode;
      setDefensePlacementMode(null);
      setSelectedDefenseId(null);

      if (mode.mode === 'buy') {
        sendAction('buy_defense', {
          typeId: mode.typeId,
          angleRad,
          distance: Math.round(distance),
        });
      } else {
        // Optimistically update local base defense position for instant 1-click response
        const cur = worldRef.current;
        if (cur && myBase) {
          const caps = getBaseCapacities(myBase.level);
          const resolved = resolveNonOverlappingDefensePolar({
            typeId: mode.typeId,
            desiredAngleRad: angleRad,
            desiredDistance: Math.round(distance),
            maxDefenseRadius: caps.maxDefenseRadius,
            existingDefenses: myBase.defenses,
            excludeDefenseId: mode.defenseId,
          });
          const nextBases = cur.bases.map((b) => {
            if (b.id !== myBase.id) return b;
            return {
              ...b,
              defenses: b.defenses.map((d) =>
                d.id === mode.defenseId
                  ? {
                      ...d,
                      angleRad: resolved.angleRad,
                      distance: resolved.distance,
                      placement: (resolved.distance <= 115 ? 'attached' : 'perimeter') as
                        | 'attached'
                        | 'perimeter',
                    }
                  : d
              ),
            };
          });
          const nextWorld = { ...cur, bases: nextBases };
          worldRef.current = nextWorld;
          setWorld(nextWorld);
        }

        sendAction('relocate_defense', {
          defenseId: mode.defenseId,
          angleRad,
          distance: Math.round(distance),
        });
      }
    },
    [currentPlayerId, defensePlacementMode, myBase, sendAction]
  );

  const handleFlagPointSelected = useCallback(
    (offsetX: number, offsetY: number) => {
      if (!currentPlayerId || !flagPlacementMode) return;
      const flagId = flagPlacementMode;
      setFlagPlacementMode(null);
      sendAction('set_base_flag', {
        flagId,
        offsetX: Math.round(offsetX),
        offsetY: Math.round(offsetY),
      });
    },
    [currentPlayerId, flagPlacementMode, sendAction]
  );

  const handleRightClickOrder = useCallback(
    (worldX: number, worldY: number, targetBase: StarBaseInstance | null) => {
      if (!currentPlayerId) return;
      if (selectedShipIdsRef.current.length === 0) return;
      const activeSelectedWarshipIds = getActiveSelectedWarshipIds();
      if (activeSelectedWarshipIds.length === 0) return;

      setCommandMode(null);
      playSelectedFleetTurbineSound(activeSelectedWarshipIds);

      // Optimistically update local ship state so selected ships in battle immediately break off toward the ordered point
      const cur = worldRef.current;
      let effX = worldX;
      let effY = worldY;
      const inBattle = cur?.warModeConfig?.enabled
        ? findPlayerActiveWarModeBattleRoom(currentPlayerId, cur.activeBattleRooms)
        : null;
      const titanusActive = Boolean(
        cur?.titanusState?.phase === 'active' &&
          cur.ships?.some((s) => s.isTitanus && s.energy > 0)
      );
      if (cur?.warModeConfig?.enabled) {
        if (
          myBase &&
          shouldEnforceWarModeOutsideBattleShipPerimeter({
            warModeConfig: cur.warModeConfig,
            isPlayerInActiveBattle: Boolean(inBattle),
            isTitanusActiveInZone: titanusActive,
          })
        ) {
          const clamped = clampPointToPlayerHomeBasePerimeter({
            x: effX,
            y: effY,
            baseX: myBase.x,
            baseY: myBase.y,
            maxRadiusU: normalizeAdminWarModeConfig(cur.warModeConfig)
              .outsideBattleShipPerimeterRadiusU,
          });
          effX = clamped.x;
          effY = clamped.y;
        }
      }
      const curWarsMap: Record<string, string[]> = {};
      const curAlliancesMap: Record<string, string[]> = {};
      if (cur) {
        for (const [pid, p] of Object.entries(cur.players)) {
          curWarsMap[pid] = p.declaredWarOnIds || [];
          curAlliancesMap[pid] = p.alliedPlayerIds || [];
        }
      }

      const isTargetBaseAlliedInBattle = Boolean(
        inBattle &&
          targetBase &&
          targetBase.ownerId &&
          (targetBase.ownerId === currentPlayerId ||
            areOwnersAllied(currentPlayerId, targetBase.ownerId, curAlliancesMap) ||
            (() => {
              const myParticipant = inBattle.participants.find(
                (p) => p.playerId === currentPlayerId
              );
              const targetParticipant = inBattle.participants.find(
                (p) => p.playerId === targetBase.ownerId || p.baseId === targetBase.id
              );
              return Boolean(
                myParticipant && targetParticipant && myParticipant.side === targetParticipant.side
              );
            })())
      );

      const shouldTreatAsMove =
        !targetBase || targetBase.ownerId === currentPlayerId || isTargetBaseAlliedInBattle;

      if (cur && shouldTreatAsMove) {
        applyBatchFleetOrderOptimistic({
          ships: cur.ships,
          selectedShipIds: activeSelectedWarshipIds,
          playerId: currentPlayerId,
          order: 'move',
          targetX: Math.round(effX),
          targetY: Math.round(effY),
          zoneId: cur.activeZoneId,
          bases: cur.bases,
          warsMap: curWarsMap,
          isInBattleRoom: Boolean(inBattle),
          isTitanusActiveInZone: titanusActive,
          movementBuffer: shipMovementBufferRef.current,
          nowMs: performance.now(),
        });
      }

      if (targetBase && !shouldTreatAsMove) {
        if (!inBattle && targetBase.inBattleZone) {
          showNotice(
            lang === 'en'
              ? `${targetBase.name} is in a Battle Zone. Click the base to check if you can enter the battle for your ally.`
              : `${targetBase.name} está en Zona de Batalla. Haz clic en la base para ver si puedes acceder a la batalla por tu aliado.`
          );
          return;
        }
        sendAction('fleet_order', {
          order: 'attack_base',
          targetBaseId: targetBase.id,
          shipIds: activeSelectedWarshipIds,
        });
      } else {
        sendAction('fleet_order', {
          order: 'move',
          targetX: Math.round(effX),
          targetY: Math.round(effY),
          shipIds: activeSelectedWarshipIds,
        });
      }
    },
    [
      currentPlayerId,
      getActiveSelectedWarshipIds,
      lang,
      myBase,
      playSelectedFleetTurbineSound,
      sendAction,
      showNotice,
    ]
  );

  const myActiveBattleRoom: WarModeBattleRoom | null = findPlayerActiveWarModeBattleRoom(
    currentPlayerId,
    world.activeBattleRooms
  );
  const isTitanusActiveNow: boolean = Boolean(
    world.titanusState?.phase === 'active' &&
      world.ships.some((s) => s.isTitanus && s.energy > 0)
  );
  const joinableClanBattles: JoinableWarModeBattleOffer[] = findJoinableWarModeBattlesForClanAlly({
    playerId: currentPlayerId,
    clans: world.clans || [],
    activeBattleRooms: world.activeBattleRooms,
  });
  const effectiveMinZoom = getEffectivePlayerMinZoom({
    warModeConfig: world.warModeConfig,
    activeBattleRoom: myActiveBattleRoom,
    viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
    viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 720,
  });
  const effectiveMaxZoom = getEffectivePlayerMaxZoom({
    warModeConfig: world.warModeConfig,
    isPlayerInActiveBattle: Boolean(myActiveBattleRoom),
    isTitanusActive: isTitanusActiveNow,
    cameraX: cameraRef.current.targetX,
    cameraY: cameraRef.current.targetY,
    ownBaseX: myBase?.x ?? null,
    ownBaseY: myBase?.y ?? null,
  });

  const prevBattleRoomIdRef = useRef<string | null>(null);
  useEffect(() => {
    const currentRoomId = myActiveBattleRoom?.id || null;
    if (prevBattleRoomIdRef.current !== currentRoomId) {
      const wasInBattle = prevBattleRoomIdRef.current !== null;
      prevBattleRoomIdRef.current = currentRoomId;
      if (currentRoomId && myActiveBattleRoom) {
        // Al entrar a la Sala de Batalla (tanto el atacante como el defensor atacado), cerrar cualquier ventana/menú
        // y enfocar automáticamente en el escenario de batalla; si es el defensor atacado, mostrar alerta inmediata.
        setActiveDockTab(null);
        setIsBottomMenuOpen(false);
        const myPart = myActiveBattleRoom.participants.find((p) => p.playerId === currentPlayerId);
        const focusX = myBase ? myBase.x : myActiveBattleRoom.arenaBounds.centerX;
        const focusY = myBase ? myBase.y : myActiveBattleRoom.arenaBounds.centerY;
        focusCameraOn(focusX, focusY, 0.28);
        if (myPart && myPart.side === 'defenders' && myPart.isLeader) {
          const attName =
            myActiveBattleRoom.attackerLeaderName ||
            myActiveBattleRoom.attackerLeaderUsername ||
            'Un Comandante';
          showNotice(
            `¡ALERTA DE BATALLA EN MODO GUERRA! ${attName} está atacando tu Base Estelar a 7,000 u. Has entrado automáticamente al escenario de batalla.`,
            true
          );
        }
      } else if (wasInBattle && !currentRoomId) {
        setSelectedBaseId(null);
        setSelectedShipIds([]);
        if (myBase) {
          focusCameraOn(myBase.x, myBase.y, 1.0);
        }
      }
    }
  }, [myActiveBattleRoom, currentPlayerId, myBase, focusCameraOn, showNotice]);

  useEffect(() => {
    if (cameraRef.current.targetZoom > effectiveMaxZoom) {
      cameraRef.current.targetZoom = effectiveMaxZoom;
      if (cameraRef.current.zoom > effectiveMaxZoom) {
        cameraRef.current.zoom = effectiveMaxZoom;
      }
      setZoomReadout(effectiveMaxZoom);
    } else if (cameraRef.current.targetZoom < effectiveMinZoom) {
      cameraRef.current.targetZoom = effectiveMinZoom;
      if (cameraRef.current.zoom < effectiveMinZoom) {
        cameraRef.current.zoom = effectiveMinZoom;
      }
      setZoomReadout(effectiveMinZoom);
    }
  }, [effectiveMaxZoom, effectiveMinZoom]);

  const adjustZoomByStep = (factor: number) => {
    const cam = cameraRef.current;
    const curMaxZ = getEffectivePlayerMaxZoom({
      warModeConfig: world.warModeConfig,
      isPlayerInActiveBattle: Boolean(myActiveBattleRoom),
      isTitanusActive: isTitanusActiveNow,
      cameraX: cam.targetX,
      cameraY: cam.targetY,
      ownBaseX: myBase?.x ?? null,
      ownBaseY: myBase?.y ?? null,
    });
    const next = clampCameraZoom(cam.targetZoom * factor, effectiveMinZoom, curMaxZ);
    cam.targetZoom = next;
    if (myActiveBattleRoom) {
      if (next <= effectiveMinZoom * 1.08) {
        cam.targetX = myActiveBattleRoom.arenaBounds.centerX;
        cam.targetY = myActiveBattleRoom.arenaBounds.centerY;
      }
    } else {
      const zb = getZoneBounds(activeZoneId);
      const centerX = zb.centerX;
      const centerY = zb.centerY;
      if (next <= MIN_ZOOM * 1.08) {
        cam.targetX = centerX;
        cam.targetY = centerY;
      } else if (factor < 1 && next < 0.035) {
        const blend = Math.min(1, Math.max(0.32, (0.035 - next) / (0.035 - MIN_ZOOM)));
        cam.targetX = cam.targetX + (centerX - cam.targetX) * blend;
        cam.targetY = cam.targetY + (centerY - cam.targetY) * blend;
      }
    }
    setZoomReadout(next);
  };

  const alliancesMap: Record<string, string[]> = {};
  const warsMap: Record<string, string[]> = {};
  for (const [pid, p] of Object.entries(world.players)) {
    alliancesMap[pid] = p.alliedPlayerIds || [];
    warsMap[pid] = p.declaredWarOnIds || [];
  }

  const myMessages = (world.messages || [])
    .filter((m) => currentPlayerId && m.recipientId === currentPlayerId)
    .slice()
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, MAX_INBOX_MESSAGES);
  const unreadMessagesCount = myMessages.filter((m) => !m.read).length;
  const activeUrgentWarAlerts = myMessages.filter(
    (m) => m.urgent && !m.alertDismissed
  );
  const playedAlertIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (gameState !== 'playing' || activeUrgentWarAlerts.length === 0) return;
    let shouldPlayWarSiren = false;
    let shouldPlayPirateWarning = false;
    let shouldPlayTitanusSiren = false;
    let shouldPlayBlessAlert = false;
    for (const alertMsg of activeUrgentWarAlerts) {
      if (!playedAlertIdsRef.current.has(alertMsg.id)) {
        playedAlertIdsRef.current.add(alertMsg.id);
        if (alertMsg.category === 'titanus_alert') {
          shouldPlayTitanusSiren = true;
        } else if (alertMsg.category === 'pirate_alert') {
          shouldPlayPirateWarning = true;
        } else if (alertMsg.category === 'bless_alert') {
          shouldPlayBlessAlert = true;
        } else {
          shouldPlayWarSiren = true;
        }
      }
    }
    if (shouldPlayTitanusSiren) {
      soundEngine.playTitanusAlertSiren();
    } else if (shouldPlayPirateWarning) {
      soundEngine.playPirateAlertWarning();
    } else if (shouldPlayBlessAlert) {
      soundEngine.playPirateAlertWarning();
    } else if (shouldPlayWarSiren) {
      soundEngine.playWarAlertSirenThreeTimes();
    }
  }, [activeUrgentWarAlerts, gameState]);

  // Alerta emergente a la derecha cuando otro usuario envía un mensaje por Mensajería
  useEffect(() => {
    if (gameState !== 'playing' || !currentPlayerId) {
      directMsgTrackingPlayerIdRef.current = null;
      knownDirectMessageIdsRef.current.clear();
      setIncomingDirectMessagePopups([]);
      return;
    }

    const directMsgsForMe = (world.messages || []).filter((m) => {
      if (!m || m.recipientId !== currentPlayerId) return false;
      if (!m.senderId || m.senderId === currentPlayerId) return false;
      if (m.isPlayerDirectMessage) return true;
      return (
        m.category === 'system' &&
        !m.urgent &&
        !m.senderId.startsWith('faction-') &&
        m.senderId !== 'system' &&
        m.senderId !== 'system-admin' &&
        Boolean(world.players[m.senderId])
      );
    });

    // Primera carga del jugador actual: registrar mensajes previos sin disparar popups antiguos
    if (directMsgTrackingPlayerIdRef.current !== currentPlayerId) {
      directMsgTrackingPlayerIdRef.current = currentPlayerId;
      knownDirectMessageIdsRef.current = new Set(directMsgsForMe.map((m) => m.id));
      setIncomingDirectMessagePopups([]);
      return;
    }

    const newlyArrived: GalaxyMessage[] = [];
    for (const msg of directMsgsForMe) {
      if (!knownDirectMessageIdsRef.current.has(msg.id)) {
        knownDirectMessageIdsRef.current.add(msg.id);
        if (!msg.read) {
          newlyArrived.push(msg);
        }
      }
    }

    if (newlyArrived.length > 0) {
      soundEngine.playUpgradeChime();
      setIncomingDirectMessagePopups((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const merged = [...newlyArrived.filter((m) => !existingIds.has(m.id)), ...prev];
        return merged.slice(0, 4);
      });
    } else {
      // Quitar de la lista emergente mensajes que ya fueron borrados o marcados como leídos
      const unreadIds = new Set(directMsgsForMe.filter((m) => !m.read).map((m) => m.id));
      setIncomingDirectMessagePopups((prev) => {
        const next = prev.filter((p) => unreadIds.has(p.id));
        return next.length === prev.length ? prev : next;
      });
    }
  }, [world.messages, world.players, currentPlayerId, gameState]);

  const handleOpenBlessShipExchange = useCallback(
    (ship: ShipInstance) => {
      if (ship.blessPhase !== 'stopped') {
        showNotice(
          'La nave de intercambios Bless está en movimiento. Solo se le puede dar clic cuando esté detenida en una parada.',
          true
        );
        return;
      }
      if (!myBase || myBase.isDestroyed || myBase.energy <= 0) {
        showNotice(
          'Necesitas una Base Estelar activa dentro de 60,000 u de donde se detuvo Bless para intercambiar.',
          true
        );
        return;
      }
      const inBattleNow = Boolean(
        worldRef.current?.warModeConfig?.enabled &&
          findPlayerActiveWarModeBattleRoom(
            currentPlayerIdRef.current,
            worldRef.current.activeBattleRooms
          )
      );
      const check = canBaseInteractWithBless({
        blessPhase: ship.blessPhase,
        blessX: ship.x,
        blessY: ship.y,
        baseX: myBase.x,
        baseY: myBase.y,
        maxRange: inBattleNow ? Math.max(BLESS_INTERACTION_RANGE, 100000) : BLESS_INTERACTION_RANGE,
      });
      if (!check.allowed) {
        showNotice(
          check.reason ||
            `Tu base está a ${Math.round(check.distance).toLocaleString()} u. Solo las bases dentro de 60,000 u de donde se detuvo Bless pueden abrir el intercambio.`,
          true
        );
        return;
      }
      setIsBlessExchangeOpen(true);
      soundEngine.playUpgradeChime();
    },
    [myBase, showNotice]
  );

  const handleStartBlessExchange = useCallback(async () => {
    if (!currentPlayerId || !selectedBlessTier || blessRouletteState.status === 'spinning') return;
    const activeBless = worldRef.current?.ships.find((s) => s.isBlessCarrier && s.energy > 0) || null;
    if (!activeBless || activeBless.blessPhase !== 'stopped') {
      showNotice('La nave Bless ya no está detenida en su parada.', true);
      return;
    }
    if (!myBase || myBase.isDestroyed || myBase.energy <= 0) {
      showNotice('Necesitas una Base Estelar activa para intercambiar con Bless.', true);
      return;
    }
    const inBattleNow = Boolean(
      worldRef.current?.warModeConfig?.enabled &&
        findPlayerActiveWarModeBattleRoom(currentPlayerId, worldRef.current.activeBattleRooms)
    );
    const check = canBaseInteractWithBless({
      blessPhase: activeBless.blessPhase,
      blessX: activeBless.x,
      blessY: activeBless.y,
      baseX: myBase.x,
      baseY: myBase.y,
      maxRange: inBattleNow ? Math.max(BLESS_INTERACTION_RANGE, 100000) : BLESS_INTERACTION_RANGE,
    });
    if (!check.allowed) {
      showNotice(check.reason || 'Tu base está fuera del rango de 60,000 u de la parada de Bless.', true);
      return;
    }
    const segmentCheck = canPlayerExchangeBlessSegment(
      worldRef.current?.blessState?.exchangesByPlayer,
      currentPlayerId,
      selectedBlessTier
    );
    if (!segmentCheck.allowed) {
      showNotice(
        segmentCheck.reason ||
          `Solo puedes intercambiar hasta ${BLESS_MAX_EXCHANGES_PER_SEGMENT_PER_APPEARANCE} veces el segmento de ${selectedBlessTier} Crystal en esta aparición de Bless.`,
        true
      );
      return;
    }
    if ((currentPlayer?.crystals ?? 0) < selectedBlessTier) {
      showNotice(`Necesitas ${selectedBlessTier} Cristal para realizar este intercambio con Bless.`, true);
      return;
    }

    try {
      const res = await fetch('/api/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: currentPlayerId,
          action: 'bless_exchange',
          payload: { tierCrystals: selectedBlessTier, crystalAmount: selectedBlessTier },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.reward) {
        showNotice(data.error || 'No se pudo iniciar el intercambio con Bless.', true);
        return;
      }

      const reward = data.reward as BlessExchangeRewardResult;

      const rewardColor =
        reward.kind === 'defense' && reward.defenseTypeId
          ? DEFENSE_CATALOG[reward.defenseTypeId].color
          : reward.shipTypeId
          ? SHIP_CATALOG[reward.shipTypeId].primaryColor
          : '#38bdf8';

      if (blessRouletteTimerRef.current) clearInterval(blessRouletteTimerRef.current);
      if (blessRouletteTimeoutRef.current) clearTimeout(blessRouletteTimeoutRef.current);

      setBlessRouletteState({
        status: 'spinning',
        tier: selectedBlessTier,
        highlightIdx: 0,
        rewardKind: reward.kind,
        rewardName: reward.itemName,
        rewardColor,
      });

      soundEngine.playSpecialPower();

      let step = 0;
      blessRouletteTimerRef.current = setInterval(() => {
        step += 1;
        setBlessRouletteState((prev) => ({
          ...prev,
          highlightIdx: step,
        }));
      }, 115);

      blessRouletteTimeoutRef.current = setTimeout(() => {
        if (blessRouletteTimerRef.current) {
          clearInterval(blessRouletteTimerRef.current);
          blessRouletteTimerRef.current = null;
        }
        soundEngine.playUpgradeChime();
        setBlessRouletteState((prev) => ({
          ...prev,
          status: 'completed',
        }));
        showNotice(
          reward.kind === 'defense'
            ? `¡Ruleta Bless completada! Obtuviste ${reward.itemName}. Una pequeña nave con cubierta de plasma anti-ataques la lleva a tu base a 175 u/s.`
            : `¡Ruleta Bless completada! Obtuviste ${reward.itemName}. La nave viaja con cubierta de plasma anti-ataques hacia tu base.`,
          true
        );
      }, BLESS_ROULETTE_DURATION_MS);
    } catch {
      showNotice('Error de red al conectar con la nave Bless.', true);
    }
  }, [
    blessRouletteState.status,
    currentPlayer?.crystals,
    currentPlayerId,
    myBase,
    selectedBlessTier,
    showNotice,
  ]);

  const activeWarCount = currentPlayerId
    ? Object.keys(world.players).filter(
        (otherId) =>
          otherId !== currentPlayerId &&
          areOwnersAtWar(currentPlayerId, otherId, warsMap)
      ).length
    : 0;

  // Reloj en vivo mientras el Conteo Regresivo de Acceso, Salida de Batalla o Retiro Automático (2h) está activo
  useEffect(() => {
    const hasAccessCountdown = Boolean(
      world.accessCountdown?.enabled && world.accessCountdown?.endsAt
    );
    const hasBattleConclusionCountdown = Boolean(myActiveBattleRoom?.conclusionState);
    const hasPendingWithdrawCountdown = Boolean(myActiveBattleRoom?.pendingWithdrawRequest);
    if (!hasAccessCountdown && !hasBattleConclusionCountdown && !hasPendingWithdrawCountdown) return;
    setCountdownTickNowMs(Date.now());
    const tickIntervalMs =
      hasAccessCountdown || hasBattleConclusionCountdown ? 250 : 1000;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setCountdownTickNowMs(now);
      const endsAt = worldRef.current?.accessCountdown?.endsAt;
      if (endsAt && now >= endsAt) {
        if (worldRef.current?.accessCountdown) {
          worldRef.current = {
            ...worldRef.current,
            accessCountdown: {
              ...worldRef.current.accessCountdown,
              enabled: false,
              startedAt: null,
              endsAt: null,
            },
          };
        }
        setWorld((prev) => ({
          ...prev,
          accessCountdown: prev.accessCountdown
            ? {
                ...prev.accessCountdown,
                enabled: false,
                startedAt: null,
                endsAt: null,
              }
            : prev.accessCountdown,
        }));
      }
    }, tickIntervalMs);
    return () => window.clearInterval(timer);
  }, [
    world.accessCountdown?.enabled,
    world.accessCountdown?.endsAt,
    myActiveBattleRoom?.conclusionState?.concludesAt,
    myActiveBattleRoom?.pendingWithdrawRequest?.requestedAt,
  ]);

  // Reloj de verificación de Mensajes Informativos/Privados del Administrador programados o recurrentes:
  // cuando llega el tiempo definido o la próxima repetición, pasa a estado 'sent' y aparece inmediatamente en la ventana dentro del juego.
  useEffect(() => {
    const list = world.adminBroadcastMessages;
    if (
      !Array.isArray(list) ||
      !list.some(
        (m) =>
          m.status === 'pending' ||
          (Boolean(m.isRecurring) &&
            typeof m.nextRecurrenceAt === 'number' &&
            Number.isFinite(m.nextRecurrenceAt))
      )
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      const now = Date.now();
      const curList = worldRef.current?.adminBroadcastMessages || list;
      const dueRes = processDueAdminBroadcastMessages(curList, now);
      if (dueRes.anyNewlySent) {
        if (worldRef.current) {
          worldRef.current = {
            ...worldRef.current,
            adminBroadcastMessages: dueRes.messages,
          };
        }
        setWorld((prev) => ({
          ...prev,
          adminBroadcastMessages: dueRes.messages,
        }));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [world.adminBroadcastMessages]);

  if (isAdminPath && adminObservingZoneId === null) {
    return (
      <AdminDashboardPage
        adminLang={adminLang}
        onChangeAdminLang={handleChangeAdminLang}
        onEnterZoneObserver={(zoneId) => {
          void enterAdminZoneObserver(zoneId);
        }}
      />
    );
  }

  const activeAccessCountdownStatus = getAccessCountdownStatus(
    world.accessCountdown,
    countdownTickNowMs
  );

  const mobileAdaptiveState = resolveMobileTabletAdaptiveState({
    adminMobileAdaptiveModeEnabled: Boolean(world.mobileAdaptiveModeEnabled),
    screenWidth: typeof window !== 'undefined' ? window.innerWidth : 1920,
    screenHeight: typeof window !== 'undefined' ? window.innerHeight : 1080,
    maxTouchPoints: typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
  });

  return (
    <main
      data-testid="bless-galaxy-main-viewport"
      data-mobile-adaptive={mobileAdaptiveState.adaptiveLayoutActive ? 'true' : 'false'}
      data-device-kind={mobileAdaptiveState.deviceKind}
      style={
        mobileAdaptiveState.adaptiveLayoutActive
          ? {
              touchAction: 'none',
              WebkitUserSelect: 'none',
            }
          : undefined
      }
      className={`relative w-screen h-screen overflow-hidden select-none ${
        mobileAdaptiveState.adaptiveLayoutActive ? 'mobile-tablet-adaptive-active' : ''
      }`}
    >
      {/* Bloqueo de Conteo Regresivo de Acceso al Juego configurado por el Admin (se deshabilita automáticamente al terminar el tiempo) */}
      {activeAccessCountdownStatus.isBlockingAccess && adminObservingZoneId === null && (
        <div
          data-testid="access-countdown-lock-overlay"
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#040711]/95 backdrop-blur-xl p-6 text-center select-none"
        >
          <div className="max-w-xl w-full rounded-3xl border-2 border-rose-500/60 bg-gradient-to-b from-slate-900/95 via-slate-950/98 to-[#040711] p-8 shadow-[0_0_80px_rgba(244,63,94,0.35)] space-y-6">
            <div className="flex justify-center">
              <BlessGalaxyTitleLockup />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/50 bg-rose-500/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-rose-200">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400 animate-ping" />
              <span>Conteo Regresivo Activo</span>
            </div>

            <div
              data-testid="access-countdown-timer-display"
              className="rounded-2xl border border-rose-500/40 bg-black/60 py-5 px-6 shadow-inner"
            >
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1">
                Tiempo Restante para Habilitar el Acceso
              </div>
              <div className="font-mono text-4xl sm:text-5xl font-black tracking-wider text-white drop-shadow-[0_0_18px_rgba(244,63,94,0.65)]">
                {activeAccessCountdownStatus.formattedCountdown}
              </div>
            </div>

            <div
              data-testid="access-countdown-message-display"
              className="rounded-2xl border border-sky-500/30 bg-sky-950/25 p-4 text-sm sm:text-base font-bold text-slate-100 leading-relaxed whitespace-pre-wrap"
            >
              {activeAccessCountdownStatus.messageText}
            </div>

            <div className="pt-1">
              <button
                type="button"
                data-testid="access-countdown-open-guide-btn"
                onClick={() => setIsEncyclopediaOpen(true)}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-2xl bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 font-extrabold text-sm border-t-2 border-t-white/80 border-b-[4px] border-b-amber-900 shadow-[0_10px_25px_rgba(245,158,11,0.4)] transition-all cursor-pointer"
              >
                <span className="text-base">📘</span>
                <span>
                  {lang === 'en'
                    ? 'View Game Information / Official Guide'
                    : 'Ver Información / Guía del Juego'}
                </span>
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Cuando el conteo regresivo llegue a <strong className="text-emerald-300">00:00</strong>,
              esta pantalla se deshabilitará automáticamente y podrás acceder al juego de inmediato.
            </p>
          </div>
        </div>
      )}
      {/* Isolated 60fps Canvas2D Space Viewport */}
      <GalaxyCanvas
        worldRef={worldRef}
        cameraRef={cameraRef}
        currentPlayerId={currentPlayerId}
        gameState={gameState}
        selectedBaseId={selectedBaseId}
        selectedShipIds={selectedShipIds}
        commandMode={commandMode}
        defensePlacementMode={defensePlacementMode}
        flagPlacementMode={flagPlacementMode}
        selectedDefenseId={selectedDefenseId}
        graphicsQuality={graphicsQuality}
        lang={lang}
        shipMovementBufferRef={shipMovementBufferRef}
        onFrameDiagnostics={handleFrameDiagnostics}
        onSelectBase={(b) => {
          setSelectedBaseId(b ? b.id : null);
          selectedShipIdsRef.current = [];
          setSelectedShipIds([]);
          setCommandMode(null);
        }}
        onSelectShips={(ships, mode) => {
          const ids = ships.map((s) => s.id);
          selectedShipIdsRef.current = ids;
          setSelectedShipIds(ids);
          if (ids.length === 0) {
            setCommandMode(null);
          } else {
            setSelectedBaseId(null);
            setDefensePlacementMode(null);
            setFlagPlacementMode(null);
            setSelectedDefenseId(null);
            if (mode === 'same_type' && ships[0]) {
              showNotice(
                `Seleccionadas ${ids.length} naves de tipo ${SHIP_CATALOG[ships[0].typeId].name}. Usa el menú inferior [F] Atacar, [V] Vigilar, [G] Girar.`
              );
            } else if (mode === 'box') {
              showNotice(
                `Seleccionadas ${ids.length} naves con el mouse. Usa [F] Atacar, [V] Vigilar, [G] Girar o clic derecho.`
              );
            }
          }
        }}
        onSelectDefense={(defId, typeId) => {
          setSelectedDefenseId(defId);
          if (defId && typeId) {
            selectedShipIdsRef.current = [];
            setSelectedShipIds([]);
            setCommandMode(null);
            setFlagPlacementMode(null);
            setDefensePlacementMode({ mode: 'relocate', defenseId: defId, typeId });
            showNotice(
              `${DEFENSE_CATALOG[typeId].name} seleccionada: haz clic en cualquier punto del rango de tu base para ubicarla.`
            );
          } else {
            setDefensePlacementMode(null);
          }
        }}
        onCommandPointSelected={handleCommandPointSelected}
        onDefensePointSelected={handleDefensePointSelected}
        onFlagPointSelected={handleFlagPointSelected}
        atomicPlasmaAimingMode={isAtomicPlasmaAiming}
        onSelectAtomicPlasmaCannon={() => {
          const check = calculateAtomicPlasmaFireCrystalCost(
            currentPlayer?.crystals ?? 0,
            world.gameplayPricing
          );
          if (!check.allowed) {
            showNotice(
              lang === 'en'
                ? check.reasonEn ||
                  `Atomic Plasma requires at least ${check.minCrystalsRequired.toLocaleString()} Crystal to fire.`
                : check.reason ||
                  `Atomic Plasma requiere un mínimo de ${check.minCrystalsRequired.toLocaleString()} Crystal para disparar.`,
              true
            );
            return;
          }
          selectedShipIdsRef.current = [];
          setSelectedShipIds([]);
          setCommandMode(null);
          setDefensePlacementMode(null);
          setFlagPlacementMode(null);
          setSelectedDefenseId(null);
          setIsAtomicPlasmaAiming(true);
          showNotice(
            lang === 'en'
              ? `Atomic Plasma selected: click anywhere in your zone to fire (drains ${check.totalToConsume.toLocaleString()} Crystal / ${check.consumePercent}% while charging), or press Backspace / Cancel.`
              : `Atomic Plasma seleccionado: haz clic en tu zona para disparar (consumirá ${check.totalToConsume.toLocaleString()} Crystal / ${check.consumePercent}% al cargar), o pulsa Cancelar [Backspace].`,
            true
          );
        }}
        onAtomicPlasmaTargetSelected={(wx, wy) => {
          const check = calculateAtomicPlasmaFireCrystalCost(
            currentPlayer?.crystals ?? 0,
            world.gameplayPricing
          );
          setIsAtomicPlasmaAiming(false);
          if (!check.allowed) {
            showNotice(
              lang === 'en'
                ? check.reasonEn ||
                  `Atomic Plasma requires at least ${check.minCrystalsRequired.toLocaleString()} Crystal to fire.`
                : check.reason ||
                  `Atomic Plasma requiere un mínimo de ${check.minCrystalsRequired.toLocaleString()} Crystal para disparar.`,
              true
            );
            return;
          }
          void sendAction('fire_atomic_plasma', {
            targetX: Math.round(wx),
            targetY: Math.round(wy),
          });
        }}
        onRightClickOrder={handleRightClickOrder}
        onZoomChange={setZoomReadout}
        onClickBlessShip={handleOpenBlessShipExchange}
      />

      {/* STATE 1: TITLE SCREEN & COMMANDER LOGIN (with Key/Password & Auto-Persistence) */}
      {gameState === 'title' && (
        <div className="fixed inset-0 z-40 flex flex-col justify-between p-6 md:p-10 pointer-events-none bg-gradient-to-t from-[#050814]/90 via-[#050814]/45 to-[#050814]/80">
          {/* Top Atmospheric Space Negative Space + Custom SVG Lockup + Language Selector (Default English) */}
          <div className="flex flex-col items-center pt-2 pointer-events-auto gap-2">
            <BlessGalaxyTitleLockup />
            <div
              data-testid="title-language-selector"
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#090e1f]/90 border border-sky-500/45 shadow-lg text-xs"
            >
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mr-1">
                {t.languageLabel}:
              </span>
              <button
                type="button"
                data-testid="lang-switch-en-btn"
                onClick={() => setLang('en')}
                className={`px-2.5 py-0.5 rounded-full font-extrabold transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-sky-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                🇬🇧 English
              </button>
              <button
                type="button"
                data-testid="lang-switch-es-btn"
                onClick={() => setLang('es')}
                className={`px-2.5 py-0.5 rounded-full font-extrabold transition-colors cursor-pointer ${
                  lang === 'es'
                    ? 'bg-sky-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                🇪🇸 Español
              </button>
            </div>
          </div>

          {/* Center Row: Main Menu Login Card + Conditional Base Waiting Queue & Turn Window (side-by-side when all bases are owned or users are waiting) */}
          <div
            className={`mx-auto w-full ${
              baseOccupancyStatus.shouldShowWaitlistOnMainMenu
                ? 'max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'
                : 'max-w-md'
            } pointer-events-auto overflow-y-auto max-h-[80vh] pr-1`}
          >
            {/* Left / Center Commander Login & Quick Launch Panel */}
            <div
              className={`${
                baseOccupancyStatus.shouldShowWaitlistOnMainMenu ? 'lg:col-span-5' : 'w-full'
              } rounded-xl bg-[#090e1f] border border-sky-500/40 p-6 shadow-2xl space-y-4`}
            >
              <div className="space-y-1 text-center">
                <h1 className="font-display text-2xl font-bold tracking-wider text-white uppercase">
                  {t.titleAccessHeading}
                </h1>
                <p className="text-xs text-slate-300">{t.titleAccessSubtitle}</p>
              </div>

              {baseOccupancyStatus.shouldShowWaitlistOnMainMenu && (
                <div
                  data-testid="main-menu-occupancy-alert"
                  className="p-2.5 rounded-xl bg-amber-950/85 border border-amber-400/55 text-xs text-amber-100 space-y-1"
                >
                  <div className="flex items-center justify-between font-extrabold text-amber-300">
                    <span>
                      {lang === 'en'
                        ? '⚠️ WAITING QUEUE ACTIVE'
                        : '⚠️ LISTA DE ESPERA ACTIVA'}
                    </span>
                    <span className="font-mono-num">
                      {baseOccupancyStatus.humanOwnedBasesCount}/{baseOccupancyStatus.totalBases}{' '}
                      {lang === 'en' ? 'Bases' : 'Bases'}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-100/95 leading-snug">
                    {lang === 'en'
                      ? 'When all Star Bases have owners, players without a base cannot enter the game until a base becomes free. Authenticate here and take your turn in the Waiting Queue window next to this menu.'
                      : 'Cuando todas las Bases Estelares tienen dueño, los usuarios sin base no pueden acceder al juego hasta que se desocupe una base. Autentícate aquí y toma tu turno en la ventana al lado de este menú.'}
                  </p>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleLoginAndStart(usernameInput, passwordInput, true);
                }}
                className="space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="commander-username"
                      className="block text-xs font-semibold text-slate-300"
                    >
                      {t.commanderUsernameLabel}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const callSigns = [
                          'Vega',
                          'Sirius',
                          'Nova',
                          'Draco',
                          'Altair',
                          'Kronos',
                          'Lyra',
                          'Rigel',
                        ];
                        const pick = callSigns[Math.floor(Math.random() * callSigns.length)];
                        const num = Math.floor(10 + Math.random() * 89);
                        setUsernameInput(`Comandante${pick}${num}`);
                      }}
                      className="text-[11px] font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      {t.otherCommanderBtn}
                    </button>
                  </div>
                  <input
                    id="commander-username"
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder={lang === 'en' ? 'Optional (auto-generated if empty)' : 'Opcional (se crea al azar si queda vacío)'}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="commander-password"
                    className="block text-xs font-semibold text-slate-300 mb-1"
                  >
                    {t.securityKeyLabel}
                  </label>
                  <input
                    id="commander-password"
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={lang === 'en' ? 'Optional (no key if empty)' : 'Opcional (sin clave si queda vacío)'}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                  />
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="p-2.5 rounded bg-rose-950/90 border border-rose-500/50 text-xs text-rose-200"
                  >
                    {lang === 'en' ? translateUiTextToEnglish(authError) : authError}
                  </div>
                )}

                {(() => {
                  const isAuthenticatedSameUser =
                    Boolean(currentPlayer) &&
                    currentPlayer?.username.trim().toLowerCase() ===
                      usernameInput.trim().toLowerCase();
                  const isEntryDisabledForBaselessUser =
                    baseOccupancyStatus.shouldShowWaitlistOnMainMenu &&
                    isAuthenticatedSameUser &&
                    !currentPlayer?.baseId &&
                    !waitlistAccessCheck.allowed;

                  return (
                    <div className="space-y-1.5">
                      <button
                        type="submit"
                        data-start="true"
                        disabled={isEntryDisabledForBaselessUser}
                        className={`w-full py-2.5 px-4 rounded-xl font-extrabold text-sm tracking-wide border-t border-x border-b-[3px] shadow-md transition-all whitespace-nowrap ${
                          isEntryDisabledForBaselessUser
                            ? 'bg-slate-800 text-slate-400 border-t-slate-600 border-x-slate-700 border-b-slate-950 cursor-not-allowed opacity-75'
                            : 'bg-gradient-to-b from-sky-400 to-sky-600 hover:from-sky-300 hover:to-sky-500 text-slate-950 border-t-white border-x-sky-300 border-b-sky-900 cursor-pointer'
                        }`}
                      >
                        {isEntryDisabledForBaselessUser
                          ? lang === 'en'
                            ? '🔒 Game Entry Disabled (Waiting Queue — No Free Bases)'
                            : '🔒 Acceso Deshabilitado (Lista de Espera — Sin Bases Libres)'
                          : t.enterGameBtn}
                      </button>

                      {isEntryDisabledForBaselessUser && (
                        <div
                          data-testid="main-menu-access-disabled-note"
                          className="text-[11px] text-center text-amber-300 font-semibold"
                        >
                          {lang === 'en'
                            ? `Authenticated as ${currentPlayer?.username} (No Star Base). Use the Waiting Queue window on the right to take your turn.`
                            : `Autenticado como ${currentPlayer?.username} (Sin Base Estelar). Usa la ventana de Lista de Espera a la derecha para tomar tu turno.`}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Botón de acceso y registro directo con MetaMask (acceso dual con dirección o Usuario y Clave) */}
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="metamask-login-btn"
                    disabled={isMetaMaskLoggingIn || world.externalWalletEnabled === false}
                    onClick={handleMetaMaskLogin}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-amber-300 via-orange-400 to-amber-600 hover:from-amber-200 hover:to-orange-500 text-slate-950 font-extrabold text-xs md:text-sm tracking-wide border-t border-t-white border-x border-x-amber-300 border-b-[3px] border-b-amber-950 shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>🦊</span>
                    <span>
                      {world.externalWalletEnabled === false
                        ? lang === 'en'
                          ? 'External Wallet (MetaMask) Disabled by Admin'
                          : 'Conexión a MetaMask / Wallet Externa Desactivada por Admin'
                        : isMetaMaskLoggingIn
                        ? lang === 'en'
                          ? 'Connecting MetaMask...'
                          : 'Conectando MetaMask...'
                        : lang === 'en'
                        ? 'Log In / Register with MetaMask'
                        : 'Iniciar Sesión / Registrarse con MetaMask'}
                    </span>
                  </button>
                  <p className="mt-1.5 text-[11px] text-center text-slate-400 leading-snug">
                    {world.externalWalletEnabled === false
                      ? lang === 'en'
                        ? 'External wallet connection is disabled by the Admin. Log in with your username and security password.'
                        : 'La conexión a MetaMask u otra wallet externa fue desactivada por el Admin. Inicia sesión con tu usuario y clave.'
                      : lang === 'en'
                      ? 'Dual access: log in with your MetaMask wallet address or with your username & password. You can set or change both anytime in Settings.'
                      : 'Acceso dual: entra con tu dirección de MetaMask o con tu usuario y clave. En Configuración podrás cambiar tu clave y poner usuario cuando quieras.'}
                  </p>
                </div>
              </form>

              {/* Botón en la Página Principal para conocer todo sobre el juego */}
              <button
                type="button"
                data-testid="title-open-encyclopedia-btn"
                onClick={() => setIsEncyclopediaOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-[#FAF3E8] via-[#EAD7C0] to-[#D4B48F] hover:from-[#FFFFFF] hover:to-[#DFC3A1] text-[#2D1808] font-extrabold text-xs md:text-sm tracking-wide border-t-2 border-t-white border-x border-x-[#B88958] border-b-[4px] border-b-[#7A4E24] shadow-[0_6px_16px_rgba(0,0,0,0.45)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>📘 {t.gameGuideBtn}</span>
              </button>

              <div className="pt-1 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono-num">
                <span>{t.starBasesCount}</span>
                <span>·</span>
                <span>{t.shipClassesCount}</span>
                <span>·</span>
                <span>{t.zoomRangeLabel}</span>
              </div>
            </div>

            {/* VENTANA DE COLA DE ESPERA Y COMPRA DE TURNO AL LADO DEL MENÚ PRINCIPAL (Solo aparece cuando todas las bases tienen dueño o hay usuarios en espera de turno) */}
            {baseOccupancyStatus.shouldShowWaitlistOnMainMenu &&
              (() => {
                const sortedQueue = (world.baseWaitlistQueue || [])
                  .slice()
                  .sort((a, b) => a.purchasedAt - b.purchasedAt);
                const myQueueIndex = currentPlayerId
                  ? sortedQueue.findIndex((e) => e.playerId === currentPlayerId)
                  : -1;
                const myQueueEntry = myQueueIndex >= 0 ? sortedQueue[myQueueIndex] : null;
                const myTurnNumber = myQueueIndex >= 0 ? myQueueIndex + 1 : null;
                const myGrantedBase =
                  myQueueEntry?.assignedBaseId
                    ? world.bases.find((b) => b.id === myQueueEntry.assignedBaseId) || null
                    : null;
                const nowMs = Date.now();
                const grantedRemainingMs =
                  myQueueEntry?.status === 'granted' &&
                  typeof myQueueEntry.expiresAt === 'number'
                    ? Math.max(0, myQueueEntry.expiresAt - nowMs)
                    : 0;
                const grantedHours = Math.floor(grantedRemainingMs / (3600 * 1000));
                const grantedMinutes = Math.floor(
                  (grantedRemainingMs % (3600 * 1000)) / (60 * 1000)
                );
                const eligibleSamePriceBlocks = Math.max(
                  0,
                  Math.floor(currentPlayer?.mainMenuPurchasedBlocks || 0)
                );
                const samePriceRate =
                  currentPlayer?.mainMenuPurchaseRateBlocksPerToken &&
                  currentPlayer.mainMenuPurchaseRateBlocksPerToken > 0
                    ? currentPlayer.mainMenuPurchaseRateBlocksPerToken
                    : 200;

                return (
                  <div
                    data-testid="main-menu-waitlist-window"
                    className="lg:col-span-7 rounded-2xl bg-gradient-to-b from-[#0d1836] via-[#091024] to-[#050914] border-t-2 border-t-amber-300/75 border-x-2 border-x-sky-500/45 border-b-[6px] border-b-[#02040a] p-5 shadow-2xl space-y-4 text-white"
                  >
                    {/* Encabezado de la Ventana de Lista de Espera */}
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-sky-500/30">
                      <div>
                        <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                          {lang === 'en'
                            ? 'STAR BASE WAITING QUEUE & TURN SYSTEM'
                            : 'COLA DE ESPERA Y TURNOS PARA BASE ESTELAR'}
                        </div>
                        <h2 className="font-display text-lg md:text-xl font-extrabold text-white tracking-wide">
                          {lang === 'en'
                            ? 'Take Your Turn for the Next Freed Star Base'
                            : 'Toma Turno para la Próxima Base Estelar Desocupada'}
                        </h2>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="px-3 py-1.5 rounded-xl bg-[#060c1c] border border-amber-400/45 text-right font-mono-num">
                          <div className="text-[10px] uppercase text-slate-400 font-bold">
                            {lang === 'en' ? 'Occupied Bases' : 'Bases con Dueño'}
                          </div>
                          <div className="text-sm font-extrabold text-amber-300">
                            {baseOccupancyStatus.humanOwnedBasesCount} /{' '}
                            {baseOccupancyStatus.totalBases}
                          </div>
                        </div>
                        <div className="px-3 py-1.5 rounded-xl bg-[#060c1c] border border-sky-400/45 text-right font-mono-num">
                          <div className="text-[10px] uppercase text-slate-400 font-bold">
                            {lang === 'en' ? 'In Queue' : 'En Espera'}
                          </div>
                          <div className="text-sm font-extrabold text-sky-300">
                            {sortedQueue.length}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Resumen de Reglas del Turno (50% Adelanto + 50% al Liberarse Base + 3 Días con Devolución Automática) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-[#060d1f] border border-sky-500/35 space-y-1">
                        <div className="text-[10px] font-extrabold uppercase text-sky-300">
                          {lang === 'en' ? '1. Buy Turn (50%)' : '1. Comprar Turno (50%)'}
                        </div>
                        <div className="font-mono-num text-sm font-extrabold text-white flex items-center gap-1.5">
                          <BlockCoinIcon className="w-4 h-4 shrink-0" />
                          <span>{BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} Block</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">
                          {lang === 'en'
                            ? '50% of a Star Base cost (300,000 Block). Turns are strictly ordered by who acquires it first.'
                            : 'Vale el 50% de lo que cuesta comprar una base (300,000 Block). Se asignan por orden de quien lo adquiere primero.'}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-[#060d1f] border border-emerald-500/35 space-y-1">
                        <div className="text-[10px] font-extrabold uppercase text-emerald-300">
                          {lang === 'en'
                            ? '2. Complete Base (Other 50%)'
                            : '2. Culminar Base (Otro 50%)'}
                        </div>
                        <div className="font-mono-num text-sm font-extrabold text-emerald-300 flex items-center gap-1.5">
                          <BlockCoinIcon className="w-4 h-4 shrink-0" />
                          <span>
                            {BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} Block
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">
                          {lang === 'en'
                            ? 'When a base becomes free and is granted to your turn, you only pay the remaining 50% to claim it.'
                            : 'Cuando se desocupe una base y te sea otorgada por turno, solo pagarás el otro 50% restante para comprarla.'}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-[#060d1f] border border-amber-500/35 space-y-1">
                        <div className="text-[10px] font-extrabold uppercase text-amber-300">
                          {lang === 'en'
                            ? `3. ${BASE_WAITLIST_GRANT_WINDOW_DAYS}-Day Turn & Refund`
                            : `3. Plazo ${BASE_WAITLIST_GRANT_WINDOW_DAYS} Días y Devolución`}
                        </div>
                        <div className="font-mono-num text-sm font-extrabold text-amber-200">
                          {lang === 'en' ? '72 Hours Auto-Grant' : '72 Horas Automáticas'}
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">
                          {lang === 'en'
                            ? 'Granted access lasts 3 days. If not completed in 3 days, the base is freed, your 150,000 Block are refunded, and it passes to the next turn.'
                            : 'El acceso otorgado dura hasta 3 días. Si en 3 días no culminas la compra, se te devuelven tus 150,000 Block y la base pasa al siguiente turno.'}
                        </p>
                      </div>
                    </div>

                    {/* Estado del Comandante Autenticado en el Menú Principal */}
                    <div className="p-3.5 rounded-2xl bg-[#070f24] border border-sky-400/40 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
                            {lang === 'en'
                              ? 'Your Commander Account on Main Menu'
                              : 'Tu Cuenta de Comandante en el Menú Principal'}
                          </div>
                          <div className="text-sm font-extrabold text-white">
                            {currentPlayer
                              ? `${currentPlayer.username} ${
                                  currentPlayer.baseId
                                    ? lang === 'en'
                                      ? '(Owns Star Base ✓)'
                                      : '(Ya Tiene Base Estelar ✓)'
                                    : myTurnNumber
                                    ? lang === 'en'
                                      ? `(In Queue · Turn #${myTurnNumber})`
                                      : `(En Cola · Turno #${myTurnNumber})`
                                    : lang === 'en'
                                    ? '(No Star Base)'
                                    : '(Sin Base Estelar)'
                                }`
                              : lang === 'en'
                              ? 'Not Authenticated Yet — Log in on the left panel first'
                              : 'Sin Autenticar — Inicia sesión primero en el panel izquierdo'}
                          </div>
                        </div>

                        {currentPlayer && (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#040917] border border-sky-500/40 font-mono-num">
                            <BlockCoinIcon className="w-5 h-5 shrink-0" />
                            <div>
                              <div className="text-[9px] uppercase text-slate-400 font-bold">
                                {lang === 'en' ? 'Your Block Balance' : 'Tu Saldo Block'}
                              </div>
                              <div
                                data-testid="waitlist-player-blocks"
                                className="text-sm font-extrabold text-white"
                              >
                                {Math.round(currentPlayer.blocks).toLocaleString()} Block
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {waitlistBannerMsg && (
                        <div
                          data-testid="waitlist-status-banner"
                          className={`p-2.5 rounded-xl border text-xs font-semibold ${
                            waitlistBannerMsg.type === 'error'
                              ? 'bg-rose-950/90 border-rose-500/60 text-rose-200'
                              : waitlistBannerMsg.type === 'success'
                              ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-200'
                              : 'bg-sky-950/90 border-sky-400/60 text-sky-200'
                          }`}
                        >
                          {waitlistBannerMsg.text}
                        </div>
                      )}

                      {/* Acciones según el estado del turno del usuario */}
                      {!currentPlayer ? (
                        <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-xs text-slate-300">
                          {lang === 'en'
                            ? '👉 Log in with your Username & Password or with MetaMask on the left panel to buy your turn or exchange Token ⇄ Block.'
                            : '👉 Inicia sesión con tu Usuario y Clave o con MetaMask en el panel izquierdo para comprar tu turno o intercambiar Token ⇄ Block.'}
                        </div>
                      ) : currentPlayer.baseId ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-400/50 text-xs text-emerald-200">
                          <span>
                            {lang === 'en'
                              ? '✓ You already own a Star Base! You can enter the game anytime.'
                              : '✓ ¡Ya eres dueño de una Base Estelar! Puedes entrar al juego directamente.'}
                          </span>
                          <button
                            type="button"
                            data-testid="waitlist-owner-enter-game-btn"
                            onClick={() => {
                              document.body.dataset.state = 'playing';
                              setGameState('playing');
                              if (myBase) {
                                setSelectedBaseId(myBase.id);
                                focusCameraOn(myBase.x, myBase.y, 1.05);
                              }
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-emerald-400 to-teal-600 hover:from-emerald-300 hover:to-teal-500 text-slate-950 font-extrabold text-xs border-t border-t-emerald-100 border-b-[3px] border-b-teal-950 cursor-pointer"
                          >
                            {lang === 'en' ? 'Enter Game Now →' : 'Entrar al Juego Ahora →'}
                          </button>
                        </div>
                      ) : myQueueEntry?.status === 'granted' ? (
                        <div
                          data-testid="waitlist-granted-turn-card"
                          className="p-3.5 rounded-xl bg-gradient-to-b from-emerald-950/90 to-[#051a14] border-2 border-emerald-400/80 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                              {lang === 'en'
                                ? `🎉 IT IS YOUR TURN (#${myTurnNumber}) — FREED BASE GRANTED!`
                                : `🎉 ¡ES TU TURNO (#${myTurnNumber}) — BASE LIBERADA OTORGADA!`}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 font-mono-num font-extrabold text-xs">
                              {lang === 'en'
                                ? `Time left: ${grantedHours}h ${grantedMinutes}m (Max 3 Days)`
                                : `Tiempo restante: ${grantedHours}h ${grantedMinutes}m (Máx. 3 Días)`}
                            </span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">
                            {lang === 'en'
                              ? `Star Base "${
                                  myGrantedBase?.name ||
                                  myQueueEntry.assignedBaseName ||
                                  myQueueEntry.assignedBaseId
                                }" is reserved exclusively for you for up to 3 days. Since you already paid 50% (${BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} Block) for your turn, you only pay the remaining 50% (${BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} Block) to complete the purchase and enter the game!`
                              : `La Base Estelar "${
                                  myGrantedBase?.name ||
                                  myQueueEntry.assignedBaseName ||
                                  myQueueEntry.assignedBaseId
                                }" está reservada exclusivamente para ti hasta por 3 días. Como ya pagaste el 50% (${BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} Block) al comprar tu turno, solo pagas el otro 50% restante (${BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} Block) para culminar la compra de la base y entrar a jugar.`}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              data-testid="waitlist-complete-base-purchase-btn"
                              disabled={
                                isWaitlistActionBusy ||
                                currentPlayer.blocks < BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS
                              }
                              onClick={() =>
                                handleExecuteWaitlistAction('complete_waitlist_base_purchase')
                              }
                              className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-b from-emerald-300 via-emerald-400 to-teal-600 hover:from-emerald-200 hover:to-teal-500 text-slate-950 font-extrabold text-xs md:text-sm border-t border-t-white border-b-[3px] border-b-teal-950 shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {lang === 'en'
                                ? `Complete Base Purchase (Pay Remaining 50%: ${BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} Block) & Enter`
                                : `Culminar Compra de Base (Pagar 50% Restante: ${BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} Block) y Entrar`}
                            </button>

                            <button
                              type="button"
                              data-testid="waitlist-cancel-turn-btn"
                              disabled={isWaitlistActionBusy}
                              onClick={() => handleExecuteWaitlistAction('cancel_waitlist_turn')}
                              className="px-3 py-2.5 rounded-xl bg-gradient-to-b from-rose-700 to-rose-900 hover:from-rose-600 hover:to-rose-800 text-rose-100 font-extrabold text-xs border-t border-t-rose-400/50 border-b-[3px] border-b-rose-950 cursor-pointer disabled:opacity-50"
                            >
                              {lang === 'en'
                                ? 'Release Turn & Refund 150k Block'
                                : 'Liberar Turno y Recuperar 150k Block'}
                            </button>
                          </div>
                        </div>
                      ) : myQueueEntry ? (
                        <div
                          data-testid="waitlist-waiting-turn-card"
                          className="p-3.5 rounded-xl bg-sky-950/60 border border-sky-400/50 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-sky-200">
                              {lang === 'en'
                                ? `⏳ You Hold Turn #${myTurnNumber} in the Waiting Queue`
                                : `⏳ Tienes el Turno #${myTurnNumber} en la Cola de Espera`}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[11px] font-mono-num font-bold text-sky-300">
                              {lang === 'en'
                                ? '50% Paid (150,000 Block)'
                                : '50% Pagado (150,000 Block)'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug">
                            {lang === 'en'
                              ? 'As soon as a Star Base becomes free and reaches your turn, it will be automatically granted to you for 3 days so you can pay the remaining 50% (150,000 Block).'
                              : 'Tan pronto como una Base Estelar se desocupe y llegue tu turno, se te otorgará automáticamente durante 3 días para que culmines la compra pagando el otro 50% (150,000 Block).'}
                          </p>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              data-testid="waitlist-cancel-turn-btn"
                              disabled={isWaitlistActionBusy}
                              onClick={() => handleExecuteWaitlistAction('cancel_waitlist_turn')}
                              className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-slate-700 to-slate-900 hover:from-rose-700 hover:to-rose-900 text-slate-200 font-extrabold text-xs border-t border-t-slate-400/40 border-b-[3px] border-b-slate-950 cursor-pointer disabled:opacity-50"
                            >
                              {lang === 'en'
                                ? 'Leave Queue & Refund 150,000 Block'
                                : 'Salir de la Cola y Recuperar 150,000 Block'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            data-testid="waitlist-buy-turn-btn"
                            disabled={
                              isWaitlistActionBusy ||
                              currentPlayer.blocks < BASE_WAITLIST_TURN_COST_BLOCKS
                            }
                            onClick={() => handleExecuteWaitlistAction('buy_waitlist_turn')}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:from-amber-200 hover:to-orange-400 text-slate-950 font-extrabold text-xs md:text-sm tracking-wide border-t-2 border-t-white border-b-[4px] border-b-amber-950 shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                          >
                            <BlockCoinIcon className="w-5 h-5 shrink-0" />
                            <span>
                              {lang === 'en'
                                ? `Buy Waiting Turn (50% = ${BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} Block)`
                                : `Comprar Turno en Cola de Espera (50% = ${BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} Block)`}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Sección Exclusiva del Menú Principal: Intercambio Token Configurado ⇄ Block (Garantía de Devolución al Mismo Precio) */}
                    <div
                      data-testid="main-menu-waitlist-exchange-section"
                      className="p-3.5 rounded-2xl bg-gradient-to-b from-[#081b29] to-[#05101a] border border-emerald-400/45 border-b-[4px] border-b-[#02070c] space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <WblessTokenIcon className="w-6 h-6 shrink-0" />
                          <div>
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                              {lang === 'en'
                                ? 'Main Menu Token ⇄ Block Exchange (Same-Price Refund Guarantee)'
                                : 'Intercambio Token ⇄ Block del Menú Principal (Garantía Mismo Precio)'}
                            </div>
                            <div className="text-xs font-bold text-white">
                              {lang === 'en'
                                ? 'Get Block to buy your turn or exchange your Block back to Token at the exact same purchase price'
                                : 'Obtén Block para tu turno o cambia nuevamente tu Block por el Token al mismo precio que lo compraste'}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          data-testid="main-menu-open-waitlist-swap-btn"
                          onClick={() => setIsMainMenuWaitlistSwapOpen(true)}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-b from-sky-400 via-blue-500 to-blue-700 hover:from-sky-300 hover:to-blue-600 text-white font-extrabold text-xs border-t border-t-sky-100 border-b-[3px] border-b-blue-950 shadow cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <WblessTokenIcon className="w-4 h-4" />
                          <span>
                            {lang === 'en'
                              ? 'Open Token ⇄ Block Exchange'
                              : 'Abrir Intercambio Token ⇄ Block'}
                          </span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-emerald-500/25 text-[11px] font-mono-num text-emerald-200">
                        <span>
                          {lang === 'en'
                            ? 'Block purchased in Main Menu (returnable at same price 1:' +
                              samePriceRate +
                              '): '
                            : 'Block comprado en Menú Principal (cambiable al mismo precio 1:' +
                              samePriceRate +
                              '): '}
                          <strong
                            data-testid="main-menu-eligible-same-price-blocks"
                            className="text-white"
                          >
                            {eligibleSamePriceBlocks.toLocaleString()} Block
                          </strong>
                        </span>
                        <span className="text-amber-300 font-bold">
                          {lang === 'en'
                            ? 'Exclusively in this Main Menu section'
                            : 'Exclusivo en esta sección del Menú Principal'}
                        </span>
                      </div>
                    </div>

                    {/* Lista de Turnos en Orden de Adquisición (FIFO) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold uppercase tracking-wider text-sky-300">
                          {lang === 'en'
                            ? 'Current Waiting Queue (Ordered by First Acquired)'
                            : 'Orden Actual de la Cola de Espera (Por Orden de Adquisición)'}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-400">
                          {sortedQueue.length}{' '}
                          {lang === 'en' ? 'commanders waiting' : 'comandantes en cola'}
                        </span>
                      </div>

                      {sortedQueue.length === 0 ? (
                        <div className="p-3 rounded-xl bg-[#050a18] border border-slate-800 text-xs text-slate-400 text-center">
                          {lang === 'en'
                            ? 'No commanders in the waiting queue yet. Be the first (#1) to take a turn for the next freed Star Base!'
                            : 'Aún no hay comandantes en la cola de espera. ¡Sé el primero (#1) en tomar turno para la próxima Base Estelar que se desocupe!'}
                        </div>
                      ) : (
                        <div
                          data-testid="waitlist-queue-entries-list"
                          className="max-h-36 overflow-y-auto space-y-1.5 pr-1"
                        >
                          {sortedQueue.map((entry, idx) => {
                            const isMe = entry.playerId === currentPlayerId;
                            const remMs =
                              entry.status === 'granted' &&
                              typeof entry.expiresAt === 'number'
                                ? Math.max(0, entry.expiresAt - nowMs)
                                : 0;
                            const remH = Math.floor(remMs / (3600 * 1000));
                            const remM = Math.floor((remMs % (3600 * 1000)) / (60 * 1000));
                            return (
                              <div
                                key={entry.playerId}
                                className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                                  isMe
                                    ? 'bg-sky-950/85 border-sky-400/70 text-white'
                                    : 'bg-[#050a18] border-slate-800 text-slate-200'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-400/50 text-amber-300 font-mono-num font-extrabold text-[11px]">
                                    #{idx + 1}
                                  </span>
                                  <span className="font-bold">
                                    {entry.username}
                                    {isMe
                                      ? lang === 'en'
                                        ? ' (You)'
                                        : ' (Tú)'
                                      : ''}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 font-mono-num text-[11px]">
                                  {entry.status === 'granted' ? (
                                    <span className="px-2 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/50 text-emerald-300 font-extrabold">
                                      {lang === 'en'
                                        ? `GRANTED BASE (${remH}h ${remM}m left)`
                                        : `TURNO OTORGADO (${remH}h ${remM}m restantes)`}
                                    </span>
                                  ) : (
                                    <span className="text-sky-300">
                                      {lang === 'en'
                                        ? 'Waiting for freed base'
                                        : 'Esperando base libre'}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
          </div>

          {/* Single Flat Control-Hint Line in Bottom Safe Margin */}
          <div className="text-center text-xs text-slate-300 font-mono-num tracking-wide">
            {t.controlsHintLine}
          </div>
        </div>
      )}

      {/* STATE 2: PLAYING PERIMETER HUD (>= 85% Unobstructed Viewport, pointer-events: none wrapper) */}
      {gameState === 'playing' && currentPlayer && (
        <>
          {/* Top-most thin hover sensor strip ("en la parte de arriba del escenario, en la última franjita") */}
          <div
            data-testid="top-hud-reveal-strip"
            onMouseEnter={() => setIsTopStripHovered(true)}
            className="fixed top-0 inset-x-0 h-3.5 z-30 pointer-events-auto flex justify-center"
          >
            {autoHideHud && !isTopStripHovered && (
              <div className="w-44 h-1 mt-0.5 rounded-full bg-sky-400/45 shadow-sm transition-opacity" />
            )}
          </div>

          {/* BARRA SUPERIOR DE OBSERVADOR ADMIN: Permite al Admin cambiar entre las 8 zonas en vivo y regresar a su Dashboard */}
          {isAdminObserving && (
            <div
              data-testid="admin-observer-hud-bar"
              className="fixed top-3.5 left-1/2 -translate-x-1/2 z-40 pointer-events-auto flex flex-wrap items-center justify-center gap-2.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-slate-950/95 via-sky-950/95 to-slate-950/95 backdrop-blur-md border-2 border-sky-400/80 shadow-[0_10px_30px_rgba(14,165,233,0.45)]"
            >
              <div className="flex items-center gap-2 pr-2 border-r border-sky-500/35">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-sky-200">
                  👁 Modo Observador Admin (Sin Base) — Zona {activeZoneId}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {Array.from({ length: TOTAL_GALAXY_ZONES }, (_, idx) => idx + 1).map((zId) => {
                  const isCur = zId === activeZoneId;
                  return (
                    <button
                      key={zId}
                      type="button"
                      data-testid={`admin-observer-switch-zone-${zId}`}
                      onClick={() => void enterAdminZoneObserver(zId)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-extrabold font-mono-num cursor-pointer transition ${
                        isCur
                          ? 'bg-sky-400 text-slate-950 shadow'
                          : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700'
                      }`}
                    >
                      Z{zId}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="admin-observer-return-dashboard-btn"
                onClick={exitAdminZoneObserver}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 text-xs font-extrabold border-t border-t-white/80 border-b-[3px] border-b-amber-950 shadow-md cursor-pointer whitespace-nowrap"
              >
                ⬅ Regresar al Dashboard de Admin
              </button>
            </div>
          )}

          <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3.5">
            {/* TOP ROW: Left Currency/Base Cluster + Center Selection Pill + Right Zoom/Utility Controls */}
            <div
              onMouseEnter={() => {
                if (autoHideHud) setIsTopStripHovered(true);
              }}
              onMouseLeave={() => {
                if (autoHideHud) setIsTopStripHovered(false);
              }}
              className="flex items-start justify-between gap-4"
            >
              {/* Top-Left Perimeter Cluster: Commander, Block Coin, Blue Energy Crystals, Base Caps */}
              <div
                data-testid="top-left-hud-cluster"
                className={`flex flex-wrap items-center gap-3 px-4 py-2 rounded-xl bg-[#070d1d]/82 backdrop-blur-md border border-t-sky-300/45 border-x-sky-500/30 border-b-[3px] border-b-sky-950/95 shadow-lg transition-all duration-200 ${
                  autoHideHud && !isTopStripHovered
                    ? 'opacity-0 -translate-y-3 pointer-events-none'
                    : 'opacity-100 translate-y-0 pointer-events-auto'
                }`}
              >
              {/* Commander Identity, Active Zone & Base Level */}
              <div className="pr-3 border-r border-slate-800">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-sky-400 font-semibold">
                  <span>{currentPlayer.username}</span>
                  <span
                    data-testid="hud-active-zone-badge"
                    className="px-1.5 py-0.5 rounded bg-indigo-950/90 border border-sky-400/50 text-sky-200 font-extrabold text-[9.5px] tracking-wider"
                  >
                    {lang === 'en' ? `ZONE ${activeZoneId}` : `ZONA ${activeZoneId}`}
                  </span>
                </div>
                <div className="text-sm font-bold text-white whitespace-nowrap font-mono-num">
                  {myBase ? `${myBase.name} · ${lang === 'en' ? 'LV' : 'NV'} ${myBase.level}` : t.noStarBase}
                </div>
              </div>

              {/* Block (Bluish-Grey Spatial Block Token) */}
              <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
                <BlockCoinIcon className="w-7 h-7 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    BLOCK
                  </div>
                  <div
                    data-testid="hud-blocks"
                    className="text-lg font-extrabold text-slate-100 font-mono-num leading-tight"
                  >
                    {Math.round(currentPlayer.blocks)}
                  </div>
                </div>
              </div>

              {/* Cristales Energéticos Azules */}
              <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
                <EnergyCrystalIcon className="w-7 h-7 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-sky-400 font-semibold">
                    {t.blueCrystals}
                  </div>
                  <div
                    data-testid="hud-crystals"
                    className="text-lg font-extrabold text-sky-300 font-mono-num leading-tight"
                  >
                    {Math.round(currentPlayer.crystals)}
                  </div>
                </div>
              </div>

              {/* Base Energy (+15% larger) & Crystal Deposit Readout (Naves, Defensa, Recolectores removed) */}
              {myBase ? (
                (() => {
                  const regen = getCrystalRegenProgress(myBase.crystalNode, Date.now(), myBase.level);
                  const maxCrystalCap = myBase.crystalNode.maxCapacity || 5000;
                  return (
                    <div className="flex items-center gap-3 text-xs font-mono-num">
                      <div className="pr-3 border-r border-slate-800">
                        <div className="text-[11.5px] font-bold text-emerald-300 uppercase leading-tight tracking-wide">
                          {t.baseHp}
                        </div>
                        <div
                          data-testid="hud-base-energy"
                          className="text-[14.5px] font-extrabold text-emerald-400 leading-tight"
                        >
                          {Math.round(myBase.energy)}/{myBase.maxEnergy}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-sky-300 uppercase">{t.crystalMine}</div>
                        <div className="font-bold text-white">
                          {regen.isDepleted
                            ? `${t.recoveringShort}: ${Math.ceil(regen.remainingMs / 1000)}s`
                            : `${myBase.crystalNode.remaining}/${maxCrystalCap}`}
                        </div>
                      </div>
                      {isAwayModeDomeActive(
                        myBase.awayModeUntil ?? currentPlayer.awayModeUntil
                      ) && (
                        <button
                          type="button"
                          data-testid="hud-away-mode-active-pill"
                          onClick={() => setActiveDockTab('away_mode')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/70 text-emerald-200 font-extrabold text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <span>🛡</span>
                          <span>
                            {lang === 'en' ? 'AWAY' : 'AUSENTE'}{' '}
                            {
                              getAwayModeRemainingTime(
                                myBase.awayModeUntil ?? currentPlayer.awayModeUntil
                              ).formatted
                            }
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })()
              ) : isAdminObserving ? (
                <button
                  type="button"
                  data-testid="hud-admin-return-btn"
                  onClick={exitAdminZoneObserver}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 font-extrabold text-xs whitespace-nowrap border-t border-t-white/70 border-b-[3px] border-b-amber-900 cursor-pointer"
                >
                  ⬅ Regresar al Dashboard
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="hud-choose-zone-claim-base-btn"
                  onClick={() => setActiveDockTab('base')}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-sky-400 to-sky-600 hover:from-sky-300 hover:to-sky-500 text-slate-950 font-extrabold text-xs whitespace-nowrap border-t border-t-white/70 border-b-[3px] border-b-sky-900 cursor-pointer"
                >
                  {lang === 'en'
                    ? `Choose Zone (1–8) & ${t.claimStarBase}`
                    : `Elegir Zona (1–8) y ${t.claimStarBase}`}
                </button>
              )}
            </div>

            {/* Top-Center Contextual Target / Notification Strip */}
            <div className="flex flex-col items-center gap-2">
              {/* Alertas urgentes de Declaración de Guerra apiladas en el mismo lugar una encima de la otra (sin restricción de Quitar Tutorial e Info) */}
              {activeUrgentWarAlerts.length > 0 && (
                <div
                  data-testid="urgent-war-alerts-stack"
                  className="relative grid place-items-center pointer-events-auto"
                >
                  {activeUrgentWarAlerts.map((alertMsg, idx) => {
                    const isTopAlert = idx === 0;
                    const isBlueBlessAlert = alertMsg.category === 'bless_alert';
                    return (
                      <button
                        key={alertMsg.id}
                        type="button"
                        data-testid={
                          isTopAlert
                            ? isBlueBlessAlert
                              ? 'urgent-bless-blue-alert-banner'
                              : 'urgent-war-alert-banner'
                            : `urgent-war-alert-banner-stacked-${idx}`
                        }
                        onClick={() => {
                          // Optimistically dismiss ONLY this clicked top alert so the next alert underneath immediately becomes visible
                          const cur = worldRef.current;
                          if (cur && Array.isArray(cur.messages)) {
                            const updatedMessages = cur.messages.map((m) =>
                              m.id === alertMsg.id
                                ? { ...m, alertDismissed: true, read: true }
                                : m
                            );
                            const nextWorld = { ...cur, messages: updatedMessages };
                            worldRef.current = nextWorld;
                            setWorld(nextWorld);
                          }
                          sendAction('dismiss_war_alert', {
                            messageId: alertMsg.id,
                          });
                        }}
                        className={`[grid-area:1/1] flex flex-col items-center gap-1 px-5 py-2.5 rounded-xl text-white max-w-xl text-center transition-opacity ${
                          isBlueBlessAlert
                            ? 'bg-gradient-to-r from-sky-950/98 via-blue-900/98 to-sky-950/98 border-2 border-sky-400 shadow-[0_0_32px_rgba(56,189,248,0.95)] ring-4 ring-sky-500/80'
                            : 'bg-gradient-to-r from-rose-950/98 via-red-900/98 to-rose-950/98 border-2 border-rose-400 shadow-[0_0_32px_rgba(244,63,94,0.95)] ring-4 ring-rose-500/80'
                        } ${
                          isTopAlert
                            ? 'z-30 pointer-events-auto animate-pulse cursor-pointer opacity-100'
                            : 'z-20 pointer-events-none opacity-95'
                        }`}
                      >
                        <div
                          className={`flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider ${
                            isBlueBlessAlert ? 'text-sky-200' : 'text-rose-200'
                          }`}
                        >
                          <span
                            className={`inline-block w-2.5 h-2.5 rounded-full ${
                              isBlueBlessAlert
                                ? 'bg-sky-400 shadow-[0_0_10px_#38bdf8]'
                                : 'bg-rose-400 shadow-[0_0_10px_#fb7185]'
                            }`}
                          />
                          <span>{alertMsg.subject}</span>
                          {activeUrgentWarAlerts.length > 1 && (
                            <span
                              data-testid="war-alert-stack-counter"
                              className={`px-1.5 py-0.5 rounded text-[10px] font-mono-num text-white ${
                                isBlueBlessAlert
                                  ? 'bg-sky-600/90 border border-sky-300'
                                  : 'bg-rose-600/90 border border-rose-300'
                              }`}
                            >
                              1/{activeUrgentWarAlerts.length}
                            </span>
                          )}
                          <span
                            className={`inline-block w-2.5 h-2.5 rounded-full ${
                              isBlueBlessAlert
                                ? 'bg-sky-400 shadow-[0_0_10px_#38bdf8]'
                                : 'bg-rose-400 shadow-[0_0_10px_#fb7185]'
                            }`}
                          />
                        </div>
                        <div
                          className={`text-[11px] font-medium leading-snug ${
                            isBlueBlessAlert ? 'text-sky-100' : 'text-rose-100'
                          }`}
                        >
                          {alertMsg.body}
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 mt-0.5">
                          [Haz clic aquí para confirmar y quitar la alerta]
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {(!hideTutorialInfo || statusBannerBypassRestriction) && statusBanner && (
                <div
                  role="status"
                  data-testid="status-banner"
                  className="pointer-events-auto px-4 py-2 rounded-lg bg-[#070d1d]/88 backdrop-blur-md border border-sky-400/50 text-xs font-semibold text-sky-200 shadow-lg"
                >
                  {lang === 'en' ? translateUiTextToEnglish(statusBanner) : statusBanner}
                </div>
              )}

              {/* Cuando Quitar Tutorial e Info está activo pero se selecciona una base ajena, mantener visible el botón de Guerra e identificación de Clan */}
              {hideTutorialInfo &&
                selectedBase &&
                selectedBase.ownerId &&
                !selectedBase.isDestroyed &&
                selectedBase.energy > 0 &&
                selectedBase.ownerId !== currentPlayer.id &&
                (() => {
                  const battleZoneEval = !myActiveBattleRoom
                    ? evaluateOpenMapInBattleBaseInteraction({
                        base: selectedBase,
                        currentPlayerId: currentPlayer.id,
                        currentPlayerClanId: currentPlayer.clanId,
                        currentPlayerZoneId: currentPlayer.zoneId,
                        currentPlayerHasActiveBase: Boolean(
                          myBase && !myBase.isDestroyed && myBase.energy > 0
                        ),
                        activeBattleRooms: world.activeBattleRooms,
                        clans: world.clans,
                        warModeConfig: world.warModeConfig,
                      })
                    : null;
                  const isInBattleZone = Boolean(battleZoneEval?.isInBattleZone);
                  const sbOwner = world.players[selectedBase.ownerId!];
                  const sbClan = (world.clans || []).find(
                    (c) =>
                      (sbOwner?.clanId && c.id === sbOwner.clanId) ||
                      (Array.isArray(c.memberIds) && c.memberIds.includes(selectedBase.ownerId!))
                  );
                  return (
                    <div
                      data-testid="selected-base-war-only-banner"
                      className={`pointer-events-auto flex flex-wrap items-center gap-2.5 px-4 py-2 rounded-xl bg-[#070d1d]/90 backdrop-blur-md border shadow-lg text-xs ${
                        isInBattleZone ? 'border-amber-500/70' : 'border-rose-500/55'
                      }`}
                    >
                      <span className="font-bold text-white">
                        {selectedBase.name} · {selectedBase.ownerName}
                      </span>
                      {sbClan && (
                        <span
                          data-testid="selected-base-clan-badge"
                          className="px-2 py-0.5 rounded bg-violet-950/90 border border-violet-400/60 text-violet-200 font-bold whitespace-nowrap"
                        >
                          🛡 Clan: {sbClan.name}
                        </span>
                      )}
                      {isInBattleZone && battleZoneEval ? (
                        <>
                          <span
                            data-testid="selected-base-in-battle-zone-badge"
                            className="px-2.5 py-0.5 rounded bg-amber-950/90 border border-amber-400/70 text-amber-200 font-extrabold whitespace-nowrap"
                          >
                            {lang === 'en' ? '⚔ In Battle Zone' : '⚔ En Zona de Batalla'}
                          </span>
                          {battleZoneEval.relation === 'ally_in_battle' ? (
                            battleZoneEval.canEnterBattle && battleZoneEval.battleRoomId ? (
                              <button
                                type="button"
                                data-testid="selected-base-join-ally-battle-btn"
                                onClick={() =>
                                  sendAction('war_mode_join_battle', {
                                    battleId: battleZoneEval.battleRoomId,
                                  })
                                }
                                className="px-3.5 py-1 rounded-lg bg-gradient-to-b from-sky-500 to-sky-700 hover:from-sky-400 hover:to-sky-600 border-t border-sky-300 border-b-2 border-sky-950 text-white font-extrabold whitespace-nowrap shadow-[0_0_14px_rgba(56,189,248,0.5)] cursor-pointer"
                              >
                                {lang === 'en'
                                  ? '⚔ Enter Battle & Help Ally'
                                  : '⚔ Acceder a la Batalla y Ayudar'}
                              </button>
                            ) : (
                              <span
                                data-testid="selected-base-battle-zone-blocked-badge"
                                className="px-2.5 py-0.5 rounded bg-slate-800/90 border border-slate-600 text-slate-300 font-semibold whitespace-nowrap"
                              >
                                {battleZoneEval.blockedReason === 'side_full'
                                  ? lang === 'en'
                                    ? `Ally side full (${battleZoneEval.allySideCount}/${battleZoneEval.maxPlayersPerSide})`
                                    : `Bando aliado lleno (${battleZoneEval.allySideCount}/${battleZoneEval.maxPlayersPerSide})`
                                  : battleZoneEval.blockedReason === 'no_active_base'
                                  ? lang === 'en'
                                    ? 'Active Star Base required to join'
                                    : 'Requiere Base Estelar activa para entrar'
                                  : lang === 'en'
                                  ? 'Cannot join under battle conditions'
                                  : 'No disponible según condiciones de batalla'}
                              </span>
                            )
                          ) : battleZoneEval.relation === 'enemy_battling_ally' ? (
                            battleZoneEval.canEnterBattle && battleZoneEval.battleRoomId ? (
                              <button
                                type="button"
                                data-testid="selected-base-attack-ally-battle-btn"
                                onClick={() =>
                                  sendAction('war_mode_join_battle', {
                                    battleId: battleZoneEval.battleRoomId,
                                  })
                                }
                                className="px-3.5 py-1 rounded-lg bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 border-t border-rose-300 border-b-2 border-rose-950 text-white font-extrabold whitespace-nowrap shadow-[0_0_14px_rgba(244,63,94,0.55)] cursor-pointer"
                              >
                                {lang === 'en'
                                  ? '⚔ Attack & Enter Battle (Help Ally)'
                                  : '⚔ Atacar y Entrar a la Batalla (Ayudar Aliado)'}
                              </button>
                            ) : (
                              <span
                                data-testid="selected-base-battle-zone-blocked-badge"
                                className="px-2.5 py-0.5 rounded bg-slate-800/90 border border-slate-600 text-slate-300 font-semibold whitespace-nowrap"
                              >
                                {battleZoneEval.blockedReason === 'side_full'
                                  ? lang === 'en'
                                    ? `Ally side full (${battleZoneEval.allySideCount}/${battleZoneEval.maxPlayersPerSide})`
                                    : `Bando aliado lleno (${battleZoneEval.allySideCount}/${battleZoneEval.maxPlayersPerSide})`
                                  : battleZoneEval.blockedReason === 'no_active_base'
                                  ? lang === 'en'
                                    ? 'Active Star Base required'
                                    : 'Requiere Base Estelar activa'
                                  : lang === 'en'
                                  ? 'Cannot attack under battle conditions'
                                  : 'No disponible según condiciones de batalla'}
                              </span>
                            )
                          ) : (
                            <span
                              data-testid="selected-base-battle-zone-locked-badge"
                              className="px-2.5 py-0.5 rounded bg-rose-950/85 border border-rose-500/50 text-rose-200 font-bold whitespace-nowrap"
                            >
                              {lang === 'en'
                                ? '🔒 Cannot be attacked'
                                : '🔒 No se puede atacar'}
                            </span>
                          )}
                        </>
                      ) : areOwnersAllied(currentPlayer.id, selectedBase.ownerId, alliancesMap) ? (
                        <span className="px-2.5 py-0.5 rounded bg-emerald-950/85 border border-emerald-400/60 text-emerald-300 font-bold whitespace-nowrap">
                          {lang === 'en' ? '🛡 Clan Ally' : '🛡 Aliado de Clan'}
                        </span>
                      ) : !areOwnersAtWar(currentPlayer.id, selectedBase.ownerId, warsMap) ? (
                        <button
                          type="button"
                          data-testid="top-center-declare-war-btn"
                          onClick={() =>
                            sendAction('declare_war', {
                              targetBaseId: selectedBase.id,
                              targetPlayerId: selectedBase.ownerId,
                            })
                          }
                          className="px-3.5 py-1 rounded-lg bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 border-t border-rose-300 border-b-2 border-rose-950 text-white font-extrabold whitespace-nowrap shadow-[0_0_14px_rgba(244,63,94,0.55)] cursor-pointer"
                        >
                          {lang === 'en' ? 'Attack' : 'Atacar'}
                        </button>
                      ) : (
                        <>
                          <span className="px-2 py-0.5 rounded bg-rose-950/90 border border-rose-500/60 text-[10px] font-extrabold uppercase text-rose-300">
                            {lang === 'en' ? 'At War' : 'En Guerra'}
                          </span>
                          {world.warModeConfig?.enabled && !myActiveBattleRoom && (
                            <button
                              type="button"
                              data-testid="top-center-declare-war-btn"
                              onClick={() =>
                                sendAction('declare_war', {
                                  targetBaseId: selectedBase.id,
                                  targetPlayerId: selectedBase.ownerId,
                                })
                              }
                              className="px-3.5 py-1 rounded-lg bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 border-t border-rose-300 border-b-2 border-rose-950 text-white font-extrabold whitespace-nowrap shadow-[0_0_14px_rgba(244,63,94,0.55)] cursor-pointer"
                            >
                              {lang === 'en' ? 'Attack' : 'Atacar'}
                            </button>
                          )}
                          {(currentPlayer.declaredWarOnIds || []).includes(selectedBase.ownerId) && (
                            <button
                              type="button"
                              data-testid="top-center-suspend-war-btn"
                              onClick={() =>
                                sendAction('suspend_war', {
                                  targetBaseId: selectedBase.id,
                                  targetPlayerId: selectedBase.ownerId,
                                })
                              }
                              className="px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold whitespace-nowrap cursor-pointer"
                            >
                              {lang === 'en' ? 'Suspend War' : 'Suspender Guerra'}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  );
                })()}

              {!hideTutorialInfo && selectedBase && (
                <div
                  data-testid="selected-base-banner"
                  className="pointer-events-auto flex flex-col gap-2 px-4 py-2.5 rounded-xl bg-[#070d1d]/84 backdrop-blur-md border border-slate-700/80 border-b-[3px] border-b-slate-950 shadow-lg text-xs"
                >
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <div>
                      <span className="font-bold text-white">
                        {selectedBase.name} (Nv {selectedBase.level})
                      </span>
                      {selectedBase.ownerName && (
                        <span className="text-sky-300 font-semibold ml-1.5">
                          · {selectedBase.ownerName}
                        </span>
                      )}
                      {selectedBase.ownerId &&
                        (() => {
                          const sbOwner = world.players[selectedBase.ownerId];
                          const sbClan = (world.clans || []).find(
                            (c) =>
                              (sbOwner?.clanId && c.id === sbOwner.clanId) ||
                              (Array.isArray(c.memberIds) &&
                                c.memberIds.includes(selectedBase.ownerId!))
                          );
                          return sbClan ? (
                            <span
                              data-testid="selected-base-clan-badge"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-violet-500/20 border border-violet-400/60 text-violet-200 font-bold ml-2"
                            >
                              🛡 Clan: {sbClan.name}
                            </span>
                          ) : null;
                        })()}
                      {selectedBase.isDestroyed || selectedBase.energy <= 0 ? (
                        (() => {
                          const rebuildSt = getDestroyedBaseReconstructionStatus({
                            isDestroyed: selectedBase.isDestroyed,
                            destroyedAt: selectedBase.destroyedAt,
                            rebuildStartedAt: selectedBase.rebuildStartedAt,
                            rebuildCompletesAt: selectedBase.rebuildCompletesAt,
                            nowMs: Date.now(),
                          });
                          return (
                            <span className="text-rose-400 font-bold ml-2 font-mono-num">
                              · [BASE DESTRUIDA · 0/{selectedBase.maxEnergy}
                              {rebuildSt.isRebuilding
                                ? ` · RECUPERANDO EN ${formatUpgradeCountdown(rebuildSt.remainingRebuildMs)}`
                                : selectedBase.ownerId
                                ? ` · PLAZO 3D: ${formatUpgradeCountdown(rebuildSt.remainingWindowMs)}`
                                : ''}
                              ]
                            </span>
                          );
                        })()
                      ) : (
                        <span className="text-slate-300 ml-2 font-mono-num">
                          Energía {Math.round(selectedBase.energy)}/{selectedBase.maxEnergy} · Cristal{' '}
                          {selectedBase.crystalNode.remaining}/{selectedBase.crystalNode.maxCapacity || 5000}
                        </span>
                      )}
                      {isTruceMagneticFieldActive(selectedBase.truceUntil) && (
                        <span
                          data-testid="selected-base-truce-badge"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 font-bold ml-2 font-mono-num"
                        >
                          🛡 Campo Magnético de Tregua: {getTruceRemainingTime(selectedBase.truceUntil).formatted}
                        </span>
                      )}
                      {isAwayModeDomeActive(selectedBase.awayModeUntil) && (
                        <span
                          data-testid="selected-base-away-mode-badge"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 font-bold ml-2 font-mono-num"
                        >
                          🛡 Cúpula Modo Ausente: {getAwayModeRemainingTime(selectedBase.awayModeUntil).formatted}
                        </span>
                      )}
                      {myBase && selectedBase.id !== myBase.id && (
                        <span
                          data-testid="selected-base-distance"
                          className="text-sky-300 font-bold ml-2 font-mono-num"
                        >
                          · Distancia de tu base: {getDistanceBetweenPoints(myBase, selectedBase).toLocaleString()} u
                        </span>
                      )}
                    </div>
                    {selectedBase.isDestroyed &&
                      (() => {
                        const rebuildSt = getDestroyedBaseReconstructionStatus({
                          isDestroyed: selectedBase.isDestroyed,
                          destroyedAt: selectedBase.destroyedAt,
                          rebuildStartedAt: selectedBase.rebuildStartedAt,
                          rebuildCompletesAt: selectedBase.rebuildCompletesAt,
                          nowMs: Date.now(),
                        });
                        const playerClan = (world.clans || []).find((c) =>
                          c.memberIds.includes(currentPlayer.id)
                        );
                        const isClanOwnerForThisDestroyedBase = Boolean(
                          playerClan &&
                            playerClan.ownerId === currentPlayer.id &&
                            selectedBase.ownerId &&
                            playerClan.memberIds.includes(selectedBase.ownerId)
                        );
                        const clanAlreadyPaid50 = Boolean(selectedBase.clanRebuild50PaidByClanId);
                        const halfCostBlocks = Math.round(
                          BASE_REBUILD_COST_BLOCKS * CLAN_BASE_RESTORE_SHARE_RATIO
                        );
                        const ownerRemainingCostBlocks = clanAlreadyPaid50
                          ? BASE_REBUILD_COST_BLOCKS - halfCostBlocks
                          : BASE_REBUILD_COST_BLOCKS;

                        if (rebuildSt.isRebuilding) {
                          return (
                            <span
                              data-testid="top-banner-rebuilding-badge"
                              className="px-3 py-1 rounded bg-sky-500/20 border border-sky-400/60 text-sky-200 font-bold font-mono-num whitespace-nowrap"
                            >
                              ⏱ Reconstruyendo Base (1h): {formatUpgradeCountdown(rebuildSt.remainingRebuildMs)}
                            </span>
                          );
                        }

                        return (
                          <div className="flex flex-wrap items-center gap-2">
                            {clanAlreadyPaid50 && (
                              <span
                                data-testid="banner-clan-restore-50-paid-badge"
                                className="px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 font-bold whitespace-nowrap"
                              >
                                🛡 Clan aportó 50% ({halfCostBlocks.toLocaleString()} B)
                              </span>
                            )}
                            {isClanOwnerForThisDestroyedBase && !clanAlreadyPaid50 && (
                              <button
                                type="button"
                                data-testid="banner-clan-restore-50-base-btn"
                                onClick={() =>
                                  sendAction('clan_assist_rebuild_base', {
                                    baseId: selectedBase.id,
                                  })
                                }
                                className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold whitespace-nowrap cursor-pointer shadow"
                              >
                                🛡 Restaurar 50% con el Clan ({halfCostBlocks.toLocaleString()} Block Equitativo)
                              </button>
                            )}
                            {selectedBase.ownerId === currentPlayer.id && (
                              <button
                                type="button"
                                data-testid="top-banner-rebuild-base-btn"
                                onClick={() =>
                                  sendAction('rebuild_base', { baseId: selectedBase.id })
                                }
                                className="px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold whitespace-nowrap cursor-pointer"
                              >
                                {clanAlreadyPaid50
                                  ? `Reconstruir Base (Tu 50%: ${ownerRemainingCostBlocks.toLocaleString()} Block · 1h)`
                                  : `Reconstruir Base (${BASE_REBUILD_COST_BLOCKS.toLocaleString()} Block · 1h)`}
                              </button>
                            )}
                          </div>
                        );
                      })()}
                    {(!selectedBase.ownerId || selectedBase.isAiFaction) &&
                      !currentPlayer.baseId &&
                      !selectedBase.isDestroyed && (
                      <button
                        type="button"
                        onClick={() =>
                          sendAction('acquire_base', { baseId: selectedBase.id })
                        }
                        className="px-3 py-1 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold whitespace-nowrap cursor-pointer"
                      >
                        Comprar Base ({(selectedBase.acquireCostBlocks || BASE_INITIAL_PURCHASE_COST_BLOCKS).toLocaleString()} Block)
                      </button>
                    )}
                    {selectedBase.ownerId &&
                      !selectedBase.isDestroyed &&
                      selectedBase.energy > 0 &&
                      selectedBase.ownerId !== currentPlayer.id &&
                      (() => {
                        const battleZoneEval = !myActiveBattleRoom
                          ? evaluateOpenMapInBattleBaseInteraction({
                              base: selectedBase,
                              currentPlayerId: currentPlayer.id,
                              currentPlayerClanId: currentPlayer.clanId,
                              currentPlayerZoneId: currentPlayer.zoneId,
                              currentPlayerHasActiveBase: Boolean(
                                myBase && !myBase.isDestroyed && myBase.energy > 0
                              ),
                              activeBattleRooms: world.activeBattleRooms,
                              clans: world.clans,
                              warModeConfig: world.warModeConfig,
                            })
                          : null;

                        if (battleZoneEval?.isInBattleZone) {
                          return (
                            <div className="flex flex-wrap items-center gap-2">
                              {areOwnersAllied(
                                currentPlayer.id,
                                selectedBase.ownerId,
                                alliancesMap
                              ) && (
                                <span className="px-2.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 font-bold">
                                  {lang === 'en' ? '🛡 Clan Ally Base' : '🛡 Base Aliada de Clan'}
                                </span>
                              )}
                              <span
                                data-testid="selected-base-in-battle-zone-badge"
                                className="px-2.5 py-0.5 rounded bg-amber-950/90 border border-amber-400/70 text-amber-200 font-extrabold whitespace-nowrap"
                              >
                                {lang === 'en' ? '⚔ In Battle Zone' : '⚔ En Zona de Batalla'}
                              </span>
                              {battleZoneEval.relation === 'ally_in_battle' ? (
                                battleZoneEval.canEnterBattle && battleZoneEval.battleRoomId ? (
                                  <button
                                    type="button"
                                    data-testid="selected-base-join-ally-battle-btn"
                                    onClick={() =>
                                      sendAction('war_mode_join_battle', {
                                        battleId: battleZoneEval.battleRoomId,
                                      })
                                    }
                                    className="px-3.5 py-1 rounded-lg bg-gradient-to-b from-sky-500 to-sky-700 hover:from-sky-400 hover:to-sky-600 border-t border-sky-300 border-b-2 border-sky-950 text-white font-extrabold whitespace-nowrap shadow-[0_0_14px_rgba(56,189,248,0.5)] cursor-pointer"
                                  >
                                    {lang === 'en'
                                      ? '⚔ Enter Battle & Help Ally'
                                      : '⚔ Acceder a la Batalla y Ayudar'}
                                  </button>
                                ) : (
                                  <span
                                    data-testid="selected-base-battle-zone-blocked-badge"
                                    className="px-2.5 py-0.5 rounded bg-slate-800/90 border border-slate-600 text-slate-300 font-semibold whitespace-nowrap"
                                  >
                                    {battleZoneEval.blockedReason === 'side_full'
                                      ? lang === 'en'
                                        ? `Ally side full (${battleZoneEval.allySideCount}/${battleZoneEval.maxPlayersPerSide})`
                                        : `Bando aliado lleno (${battleZoneEval.allySideCount}/${battleZoneEval.maxPlayersPerSide})`
                                      : battleZoneEval.blockedReason === 'no_active_base'
                                      ? lang === 'en'
                                        ? 'Active Star Base required to join'
                                        : 'Requiere Base Estelar activa para entrar'
                                      : lang === 'en'
                                      ? 'Cannot join under battle conditions'
                                      : 'No disponible según condiciones de batalla'}
                                  </span>
                                )
                              ) : battleZoneEval.relation === 'enemy_battling_ally' ? (
                                battleZoneEval.canEnterBattle && battleZoneEval.battleRoomId ? (
                                  <button
                                    type="button"
                                    data-testid="selected-base-attack-ally-battle-btn"
                                    onClick={() =>
                                      sendAction('war_mode_join_battle', {
                                        battleId: battleZoneEval.battleRoomId,
                                      })
                                    }
                                    className="px-3.5 py-1 rounded-lg bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 border-t border-rose-300 border-b-2 border-rose-950 text-white font-extrabold whitespace-nowrap shadow-[0_0_14px_rgba(244,63,94,0.55)] cursor-pointer"
                                  >
                                    {lang === 'en'
                                      ? '⚔ Attack & Enter Battle (Help Ally)'
                                      : '⚔ Atacar y Entrar a la Batalla (Ayudar Aliado)'}
                                  </button>
                                ) : (
                                  <span
                                    data-testid="selected-base-battle-zone-blocked-badge"
                                    className="px-2.5 py-0.5 rounded bg-slate-800/90 border border-slate-600 text-slate-300 font-semibold whitespace-nowrap"
                                  >
                                    {battleZoneEval.blockedReason === 'side_full'
                                      ? lang === 'en'
                                        ? `Ally side full (${battleZoneEval.allySideCount}/${battleZoneEval.maxPlayersPerSide})`
                                        : `Bando aliado lleno (${battleZoneEval.allySideCount}/${battleZoneEval.maxPlayersPerSide})`
                                      : battleZoneEval.blockedReason === 'no_active_base'
                                      ? lang === 'en'
                                        ? 'Active Star Base required'
                                        : 'Requiere Base Estelar activa'
                                      : lang === 'en'
                                      ? 'Cannot attack under battle conditions'
                                      : 'No disponible según condiciones de batalla'}
                                  </span>
                                )
                              ) : (
                                <span
                                  data-testid="selected-base-battle-zone-locked-badge"
                                  className="px-2.5 py-0.5 rounded bg-rose-950/85 border border-rose-500/50 text-rose-200 font-bold whitespace-nowrap"
                                >
                                  {lang === 'en'
                                    ? '🔒 Cannot be attacked'
                                    : '🔒 No se puede atacar'}
                                </span>
                              )}
                            </div>
                          );
                        }

                        if (areOwnersAllied(currentPlayer.id, selectedBase.ownerId, alliancesMap)) {
                          return (
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 font-bold">
                                {lang === 'en' ? '🛡 Clan Ally Base' : '🛡 Base Aliada de Clan'}
                              </span>
                            </div>
                          );
                        }

                        const isAtWar = areOwnersAtWar(
                          currentPlayer.id,
                          selectedBase.ownerId,
                          warsMap
                        );
                        const iDeclaredWar = (
                          currentPlayer.declaredWarOnIds || []
                        ).includes(selectedBase.ownerId);
                        const minWarDist = Math.round(
                          getMinWarDeclarationDistanceFromBase(selectedBase.level)
                            .minCenterDistance
                        );
                        return (
                          <div className="flex flex-wrap items-center gap-2">
                            {!isAtWar ? (
                              <button
                                type="button"
                                data-testid="top-center-declare-war-btn"
                                onClick={() =>
                                  sendAction('declare_war', {
                                    targetBaseId: selectedBase.id,
                                    targetPlayerId: selectedBase.ownerId,
                                  })
                                }
                                title={`Declarar la guerra a ${selectedBase.ownerName} (distancia mín. flota: ${minWarDist} u)`}
                                className="px-3.5 py-1 rounded-lg bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 border-t border-rose-300 border-b-2 border-rose-950 text-white font-extrabold whitespace-nowrap shadow-[0_0_14px_rgba(244,63,94,0.55)] cursor-pointer"
                              >
                                Atacar
                              </button>
                            ) : (
                              <>
                                <span className="px-2 py-0.5 rounded bg-rose-950/90 border border-rose-500/60 text-[10px] font-extrabold uppercase text-rose-300">
                                  En Guerra
                                </span>
                                {world.warModeConfig?.enabled && !myActiveBattleRoom && (
                                  <button
                                    type="button"
                                    data-testid="top-center-declare-war-btn"
                                    onClick={() =>
                                      sendAction('declare_war', {
                                        targetBaseId: selectedBase.id,
                                        targetPlayerId: selectedBase.ownerId,
                                      })
                                    }
                                    className="px-3.5 py-1 rounded-lg bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 border-t border-rose-300 border-b-2 border-rose-950 text-white font-extrabold whitespace-nowrap shadow-[0_0_14px_rgba(244,63,94,0.55)] cursor-pointer"
                                  >
                                    Atacar
                                  </button>
                                )}
                                {(!world.warModeConfig?.enabled || Boolean(myActiveBattleRoom)) && (
                                  <button
                                    type="button"
                                    data-testid="top-center-attack-fleet-btn"
                                    onClick={() =>
                                      sendAction('fleet_order', {
                                        order: 'attack_base',
                                        targetBaseId: selectedBase.id,
                                      })
                                    }
                                    className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold whitespace-nowrap cursor-pointer"
                                  >
                                    Atacar Base con Flota
                                  </button>
                                )}
                                {iDeclaredWar && (
                                  <button
                                    type="button"
                                    data-testid="top-center-suspend-war-btn"
                                    onClick={() =>
                                      sendAction('suspend_war', {
                                        targetBaseId: selectedBase.id,
                                        targetPlayerId: selectedBase.ownerId,
                                      })
                                    }
                                    className="px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold whitespace-nowrap cursor-pointer"
                                  >
                                    Suspender Guerra
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })()}
                  </div>

                  {/* When the player selects their own base, allow 1-click selection of any installed defense to place it anywhere in range */}
                  {myBase && selectedBase.id === myBase.id && myBase.defenses.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-slate-800">
                      <span className="text-[11px] font-semibold text-emerald-300 mr-1">
                        Seleccionar Defensa para Ubicar en Rango ({getBaseCapacities(myBase.level).maxDefenseRadius}u):
                      </span>
                      {myBase.defenses.map((def, idx) => {
                        const dSpec = DEFENSE_CATALOG[def.typeId];
                        const isSel = selectedDefenseId === def.id;
                        return (
                          <button
                            key={def.id}
                            type="button"
                            data-testid={`hud-select-defense-${idx}`}
                            onClick={() => {
                              setSelectedDefenseId(def.id);
                              setDefensePlacementMode({
                                mode: 'relocate',
                                defenseId: def.id,
                                typeId: def.typeId,
                              });
                              showNotice(
                                `${dSpec.name} #${idx + 1} seleccionada: haz un simple clic en cualquier lugar del rango para colocarla.`
                              );
                            }}
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                              isSel
                                ? 'bg-emerald-500 text-slate-950 ring-2 ring-white'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                            }`}
                          >
                            #{idx + 1} {dSpec.name.split(' ')[0]} ({Math.round(def.distance || 88)}u)
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {!hideTutorialInfo && selectedShip && (
                <div
                  data-testid="selected-ships-banner"
                  className="pointer-events-auto flex flex-wrap items-center gap-3 px-4 py-2 rounded-xl bg-[#070d1d]/82 backdrop-blur-md border border-slate-700 shadow-lg text-xs"
                >
                  <div>
                    <span className="font-bold text-white">
                      {selectedShip.isTitanus
                        ? 'SUPER NAVE TITANUS · ENEMIGA DE TODOS (Tamaño 3x Base = 648 u)'
                        : selectedShip.isPirate
                        ? `${selectedShip.pirateName || selectedShip.ownerName} · NAVE PIRATA · Nv ${selectedShip.level || 1}/${PIRATE_MAX_LEVEL} (Tamaño 45)`
                        : `${SHIP_CATALOG[selectedShip.typeId].name} · Nv ${selectedShip.level}/${MAX_SHIP_LEVEL}`}
                    </span>
                    <span className="text-slate-400 ml-2 font-mono-num">
                      {selectedShip.isTitanus
                        ? `Vida ${Math.round(selectedShip.energy).toLocaleString()}/${selectedShip.maxEnergy.toLocaleString()} · Cañón Grande ${Math.round(selectedShip.titanusBigCannonEnergy ?? 0).toLocaleString()}/${(selectedShip.titanusBigCannonMaxEnergy ?? 10000).toLocaleString()} · Puntería 95% · Evasión 12% · Vel ${Math.round(Math.hypot(selectedShip.vx, selectedShip.vy) || selectedShip.speed)} · Botín: ${Math.round(selectedShip.cargoCrystals).toLocaleString()} Cristal / ${Math.round(selectedShip.titanusStoredBlocks || 0).toLocaleString()} Block`
                        : selectedShip.isPirate
                        ? (() => {
                            const pSt = getPirateStatsForLevel(selectedShip.level || 1);
                            const pBlocks = Math.round(
                              typeof selectedShip.pirateStoredBlocks === 'number'
                                ? selectedShip.pirateStoredBlocks
                                : pSt.initialBlocks
                            );
                            return `Vida ${Math.round(selectedShip.energy)}/${pSt.maxEnergy} · Cañones Plasma ${pSt.plasmaCannonPower} / Láser Corto ${pSt.shortLaserPower} (280°) · Vel ${Math.round(Math.hypot(selectedShip.vx, selectedShip.vy) || selectedShip.speed)} · Block: ${pBlocks.toLocaleString()} · Cristal Robado: ${Math.round(selectedShip.cargoCrystals)} (${selectedShip.pirateBasesRobbed || 0}/10 bases)`;
                          })()
                        : SHIP_CATALOG[selectedShip.typeId].isHarvester
                        ? `Vida ${Math.round(selectedShip.energy)}/${selectedShip.maxEnergy} · Recolecta ${selectedShip.cargoCapacity} Cristal · Vel ${selectedShip.speed}`
                        : `Vida ${Math.round(selectedShip.energy)}/${selectedShip.maxEnergy} · Poder ${selectedShip.power} · Vel ${selectedShip.speed} · Eva ${Math.round(selectedShip.evasion * 100)}%`}
                    </span>
                    {selectedShip.ownerId === currentPlayer.id && (
                      <span className="text-sky-300 font-semibold ml-2">
                        · [1 nave seleccionada — Clic derecho envía sola]
                      </span>
                    )}
                  </div>
                  {selectedShip.ownerId === currentPlayer.id &&
                    selectedShip.level < MAX_SHIP_LEVEL &&
                    (selectedShip.upgradeCompletesAt &&
                    selectedShip.upgradeCompletesAt > Date.now() ? (
                      <span className="px-2.5 py-1 rounded bg-amber-950/80 border border-amber-500/50 text-amber-300 font-bold font-mono-num whitespace-nowrap">
                        ⏱ Subiendo a Nivel {selectedShip.upgradeTargetLevel || selectedShip.level + 1} (
                        {formatUpgradeCountdown(selectedShip.upgradeCompletesAt - Date.now())})
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          sendAction('upgrade_ship', { shipId: selectedShip.id })
                        }
                        className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold whitespace-nowrap"
                      >
                        Subir a Nivel {selectedShip.level + 1} ({SHIP_CATALOG[selectedShip.typeId].upgradeTimeSec}s)
                      </button>
                    ))}
                </div>
              )}

              {!hideTutorialInfo && selectedShips.length > 1 && (
                <div
                  data-testid="selected-ships-banner"
                  className="pointer-events-auto flex flex-wrap items-center gap-3 px-4 py-2 rounded-xl bg-[#070d1d]/82 backdrop-blur-md border border-sky-500/50 shadow-lg text-xs"
                >
                  <div>
                    <span className="font-bold text-sky-300 font-mono-num">
                      {selectedShips.every((s) => s.typeId === selectedShips[0].typeId)
                        ? `${selectedShips.length}x ${SHIP_CATALOG[selectedShips[0].typeId].name} seleccionadas`
                        : `${selectedShips.length} Naves Seleccionadas`}
                    </span>
                    <span className="text-slate-300 ml-2">
                      · Clic derecho para enviarlas juntas
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      selectedShipIdsRef.current = [];
                      setSelectedShipIds([]);
                    }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold whitespace-nowrap"
                  >
                    Deseleccionar
                  </button>
                </div>
              )}
            </div>

            {/* Top-Right Perimeter Cluster: Full Universe Zoom (0.012x) to 5x In (5.0x) & Utility Buttons */}
            <div
              data-testid="top-right-hud-cluster"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#070d1d]/82 backdrop-blur-md border border-t-sky-300/45 border-x-sky-500/30 border-b-[3px] border-b-sky-950/95 shadow-lg transition-all duration-200 ${
                autoHideHud && !isTopStripHovered
                  ? 'opacity-0 -translate-y-3 pointer-events-none'
                  : 'opacity-100 translate-y-0 pointer-events-auto'
              }`}
            >
              <button
                type="button"
                aria-label={t.universeBtn}
                onClick={() => {
                  if (myActiveBattleRoom) {
                    focusCameraOn(
                      myActiveBattleRoom.arenaBounds.centerX,
                      myActiveBattleRoom.arenaBounds.centerY,
                      effectiveMinZoom
                    );
                  } else {
                    const zb = getZoneBounds(activeZoneId);
                    focusCameraOn(zb.centerX, zb.centerY, MIN_ZOOM);
                  }
                }}
                className="px-2 py-1 rounded bg-slate-800/90 hover:bg-slate-700 border-b-2 border-slate-950 text-[11px] font-mono-num text-slate-200 whitespace-nowrap"
              >
                {myActiveBattleRoom ? (lang === 'en' ? 'Arena' : 'Escenario') : t.universeBtn}
              </button>
              <button
                type="button"
                aria-label="Zoom Out"
                onClick={() => adjustZoomByStep(0.75)}
                className="w-7 h-7 flex items-center justify-center rounded bg-slate-800/90 hover:bg-slate-700 border-b-2 border-slate-950 text-white font-bold"
              >
                -
              </button>
              <div
                data-testid="zoom-readout"
                className="min-w-[58px] text-center text-xs font-bold text-sky-300 font-mono-num"
              >
                {zoomReadout < 0.1 ? zoomReadout.toFixed(3) : zoomReadout.toFixed(2)}x
              </div>
              <button
                type="button"
                aria-label="Zoom In"
                onClick={() => adjustZoomByStep(1.32)}
                className="w-7 h-7 flex items-center justify-center rounded bg-slate-800/90 hover:bg-slate-700 border-b-2 border-slate-950 text-white font-bold"
              >
                +
              </button>
              <button
                type="button"
                aria-label="Zoom 1.00x"
                onClick={() => {
                  const curMaxZ = getEffectivePlayerMaxZoom({
                    warModeConfig: world.warModeConfig,
                    isPlayerInActiveBattle: Boolean(myActiveBattleRoom),
                    isTitanusActive: isTitanusActiveNow,
                    cameraX: cameraRef.current.targetX,
                    cameraY: cameraRef.current.targetY,
                    ownBaseX: myBase?.x ?? null,
                    ownBaseY: myBase?.y ?? null,
                  });
                  const targetZ = Math.min(MAX_ZOOM, curMaxZ);
                  cameraRef.current.targetZoom = targetZ;
                  setZoomReadout(targetZ);
                }}
                className="px-2 py-1 rounded bg-slate-800/90 hover:bg-slate-700 border-b-2 border-slate-950 text-[11px] font-mono-num text-slate-200 whitespace-nowrap"
              >
                {effectiveMaxZoom < MAX_ZOOM - 0.01
                  ? `${effectiveMaxZoom.toFixed(2)}x`
                  : t.closeZoomBtn}
              </button>

              {myBase && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    focusCameraOn(myBase.x, myBase.y, Math.min(1.15, effectiveMaxZoom));
                  }}
                  className="px-2.5 py-1 rounded bg-sky-600/95 hover:bg-sky-500 border-b-2 border-sky-900 text-white text-xs font-semibold whitespace-nowrap"
                >
                  {t.myBaseBtn}
                </button>
              )}

              {myActiveBattleRoom &&
                !myActiveBattleRoom.conclusionState &&
                (() => {
                  const withdrawCheck = canRequestWarModeWithdraw({
                    room: myActiveBattleRoom,
                    playerId: currentPlayerId,
                  });
                  const isWithdrawBlocked = !withdrawCheck.allowed;
                  const blockedTitle =
                    withdrawCheck.reason === 'own_request_pending'
                      ? lang === 'en'
                        ? `Your surrender request is already active waiting for ${withdrawCheck.targetApproverName || 'your opponent'}`
                        : `Tu solicitud de rendición ya está vigente esperando respuesta de ${withdrawCheck.targetApproverName || 'tu contrincante'}`
                      : withdrawCheck.reason === 'other_request_pending'
                      ? lang === 'en'
                        ? `You cannot request surrender while ${withdrawCheck.activeRequesterName || 'your opponent'}'s surrender request is active`
                        : `No puedes solicitar rendición mientras la solicitud de rendición de ${withdrawCheck.activeRequesterName || 'tu contrincante'} esté vigente`
                      : lang === 'en'
                      ? 'Withdraw from the Battle Room (primary opponents require opponent approval and pay BLOCK; allies withdraw immediately paying BLOCK)'
                      : 'Retirarse de la Sala de Batalla (los primeros contrincantes requieren visto bueno del rival y pagan BLOCK; aliados pagan BLOCK)';
                  return (
                    <button
                      type="button"
                      data-testid="war-mode-withdraw-battle-btn"
                      disabled={isWithdrawBlocked}
                      onClick={() => {
                        if (isWithdrawBlocked) return;
                        sendAction('war_mode_leave_battle', { battleId: myActiveBattleRoom.id });
                      }}
                      title={blockedTitle}
                      className={`px-2 py-1 rounded border-b-2 text-white text-[11px] font-extrabold whitespace-nowrap shadow ${
                        isWithdrawBlocked
                          ? 'bg-slate-700/80 border-slate-900 opacity-55 cursor-not-allowed'
                          : 'bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 border-rose-950 cursor-pointer'
                      }`}
                    >
                      🏳 {lang === 'en' ? 'Withdraw' : 'Retirarse'}
                    </button>
                  );
                })()}
            </div>
          </div>

          {/* DIÁLOGO DE FIN DE BATALLA (MODO GUERRA): EXPLOSIÓN + 10 SEGUNDOS PARA SALIR AUTOMÁTICAMENTE + VICTORIA / PERDISTE + BLOCK OBTENIDO */}
          {myActiveBattleRoom?.conclusionState &&
            (() => {
              const conclusion = myActiveBattleRoom.conclusionState;
              const myParticipant = myActiveBattleRoom.participants.find(
                (p) => p.playerId === currentPlayerId
              );
              const didWin = myParticipant
                ? myParticipant.side === conclusion.winningSide
                : false;
              const remainingMs = Math.max(
                0,
                conclusion.concludesAt - (countdownTickNowMs || Date.now())
              );
              const remainingSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
              const myEarnedBlocks = currentPlayerId
                ? Math.max(
                    0,
                    Math.round((conclusion.blocksEarnedByPlayerId?.[currentPlayerId] || 0) * 100) /
                      100
                  )
                : 0;
              const winnersList = myActiveBattleRoom.participants.filter(
                (p) => p.side === conclusion.winningSide
              );
              const losersList = myActiveBattleRoom.participants.filter(
                (p) => p.side === conclusion.losingSide
              );

              return (
                <div
                  data-testid="war-mode-battle-outcome-dialog"
                  className="fixed inset-x-0 top-20 z-35 flex justify-center px-4 pointer-events-none"
                >
                  <div
                    className={`pointer-events-auto w-full max-w-md rounded-2xl backdrop-blur-md border-2 border-b-[5px] px-5 py-4 shadow-2xl transition-all ${
                      didWin
                        ? 'bg-emerald-950/92 border-emerald-400 border-b-emerald-800 shadow-[0_16px_45px_rgba(16,185,129,0.5)]'
                        : 'bg-rose-950/92 border-rose-400 border-b-rose-800 shadow-[0_16px_45px_rgba(244,63,94,0.5)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{didWin ? '🏆' : '💥'}</span>
                        <div>
                          <div
                            data-testid="war-mode-battle-outcome-title"
                            className={`text-xl font-black uppercase tracking-wider drop-shadow ${
                              didWin ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {didWin
                              ? lang === 'en'
                                ? 'VICTORY!'
                                : '¡VICTORIA!'
                              : lang === 'en'
                              ? 'YOU LOST'
                              : '¡PERDISTE!'}
                          </div>
                          <div className="text-[11px] font-bold text-slate-200">
                            {lang === 'en'
                              ? `Base ${conclusion.destroyedBaseName} has been destroyed!`
                              : `¡La Base Estelar ${conclusion.destroyedBaseName} ha sido destruida!`}
                          </div>
                        </div>
                      </div>
                      <div
                        data-testid="war-mode-battle-outcome-countdown"
                        className={`px-3 py-1.5 rounded-xl border font-mono-num text-center ${
                          didWin
                            ? 'bg-emerald-900/75 border-emerald-300/70 text-emerald-100'
                            : 'bg-rose-900/75 border-rose-300/70 text-rose-100'
                        }`}
                      >
                        <div className="text-[9px] uppercase font-extrabold opacity-85">
                          {lang === 'en' ? 'Auto-Exit' : 'Salida Auto'}
                        </div>
                        <div className="text-lg font-black leading-none">{remainingSeconds}s</div>
                      </div>
                    </div>

                    {didWin && (
                      <div
                        data-testid="war-mode-battle-outcome-blocks"
                        className="mt-3 rounded-xl bg-emerald-900/55 border border-emerald-400/50 px-3.5 py-2 flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-bold text-emerald-100">
                          {lang === 'en'
                            ? 'BLOCK obtained in this battle:'
                            : 'BLOCK obtenidos en esta batalla:'}
                        </span>
                        <span className="text-sm font-black font-mono-num text-amber-300">
                          +{myEarnedBlocks.toLocaleString()} BLOCK
                        </span>
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-slate-300">
                      <span>
                        <strong className="text-emerald-300">
                          {lang === 'en' ? 'Winners:' : 'Ganadores:'}
                        </strong>{' '}
                        {winnersList.map((w) => w.username).join(', ')}
                      </span>
                      <span>
                        <strong className="text-rose-300">
                          {lang === 'en' ? 'Defeated:' : 'Derrotados:'}
                        </strong>{' '}
                        {losersList.map((l) => l.username).join(', ')}
                      </span>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-amber-200 animate-pulse">
                        {lang === 'en'
                          ? `⏳ Exiting Battle Mode automatically in ${remainingSeconds} seconds...`
                          : `⏳ Va a salir del Modo Batalla de manera automática en ${remainingSeconds} segundos...`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

          {/* VENTANITAS DE INFORMACIÓN A LA DERECHA ARRIBA (Solicitud de Retiro de Batalla, Botón Rojo Parpadeante para Aliados de Clan, Nave de Recompensas "Bless 2", Nave de Intercambios "Bless" y Super Nave "Titanus") */}
          <div className="fixed right-3.5 top-16 z-25 flex flex-col items-end gap-2.5 pointer-events-none">
            {myActiveBattleRoom?.pendingWithdrawRequest &&
              (() => {
                const req = myActiveBattleRoom.pendingWithdrawRequest;
                const amApprover =
                  currentPlayerId === req.targetApproverId ||
                  myActiveBattleRoom.participants.some(
                    (p) =>
                      p.playerId === currentPlayerId &&
                      p.side !== req.requesterSide &&
                      p.isLeader
                  );
                const amRequester = currentPlayerId === req.requesterId;
                if (!amApprover && !amRequester) return null;

                const autoWithdrawRemainingMs = getWarModeWithdrawRequestRemainingMs(
                  req,
                  countdownTickNowMs || Date.now()
                );
                const autoWithdrawTotalSec = Math.ceil(autoWithdrawRemainingMs / 1000);
                const autoWithdrawHours = Math.floor(autoWithdrawTotalSec / 3600);
                const autoWithdrawMins = Math.floor((autoWithdrawTotalSec % 3600) / 60);
                const autoWithdrawSecs = autoWithdrawTotalSec % 60;
                const autoWithdrawTimerText = `${String(autoWithdrawHours).padStart(2, '0')}:${String(
                  autoWithdrawMins
                ).padStart(2, '0')}:${String(autoWithdrawSecs).padStart(2, '0')}`;

                return (
                  <div
                    data-testid="war-mode-withdraw-request-box"
                    className="pointer-events-auto w-72 rounded-xl bg-[#1a0a10]/95 backdrop-blur-md border-2 border-amber-400/90 border-b-[4px] border-b-rose-700 shadow-[0_12px_32px_rgba(244,63,94,0.42)] px-3.5 py-2.5 text-[11px]"
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-amber-400/30">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping shrink-0" />
                        <span className="font-black uppercase tracking-wide text-amber-300">
                          {amApprover
                            ? lang === 'en'
                              ? '🏳 Withdrawal Request'
                              : '🏳 Solicitud de Retiro'
                            : lang === 'en'
                            ? '⏳ Waiting for Approval'
                            : '⏳ Esperando Visto Bueno'}
                        </span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-amber-200 font-black font-mono-num">
                        {req.costBlocks.toLocaleString()} BLOCK
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between px-2 py-1 rounded bg-amber-950/60 border border-amber-500/35 text-[10px]">
                      <span className="text-amber-200 font-semibold">
                        {lang === 'en' ? 'Auto-withdraw (2h):' : 'Retiro automático (2h):'}
                      </span>
                      <span
                        data-testid="war-mode-withdraw-auto-timer"
                        className="font-mono-num font-black text-amber-300"
                      >
                        {autoWithdrawTimerText}
                      </span>
                    </div>

                    {amApprover ? (
                      <div className="mt-2 space-y-2">
                        <p className="text-slate-100 leading-snug">
                          {lang === 'en' ? (
                            <>
                              <strong className="text-amber-300">{req.requesterName}</strong> wants to withdraw from the battle paying{' '}
                              <strong className="text-emerald-300">{req.costBlocks.toLocaleString()} BLOCK</strong> to your side (higher share to you). If unanswered in 2h, payment and withdrawal occur automatically.
                            </>
                          ) : (
                            <>
                              <strong className="text-amber-300">{req.requesterName}</strong> solicita retirarse de la batalla pagando{' '}
                              <strong className="text-emerald-300">{req.costBlocks.toLocaleString()} BLOCK</strong> a tu bando (mayor parte para ti). Si no respondes en 2h, pagará y se retirará automáticamente.
                            </>
                          )}
                        </p>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            data-testid="war-mode-accept-withdraw-btn"
                            onClick={() =>
                              sendAction('war_mode_respond_withdraw_request', {
                                battleId: myActiveBattleRoom.id,
                                accept: true,
                              })
                            }
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-b from-emerald-500 to-emerald-700 hover:from-emerald-400 hover:to-emerald-600 border-b-2 border-emerald-950 text-white font-extrabold text-[11px] cursor-pointer shadow"
                          >
                            {lang === 'en' ? '✓ Accept Withdraw' : '✓ Aceptar Retiro'}
                          </button>
                          <button
                            type="button"
                            data-testid="war-mode-reject-withdraw-btn"
                            onClick={() =>
                              sendAction('war_mode_respond_withdraw_request', {
                                battleId: myActiveBattleRoom.id,
                                accept: false,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-[11px] cursor-pointer"
                          >
                            {lang === 'en' ? 'Cancel' : 'Cancelar'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 space-y-2">
                        <p className="text-slate-200 leading-snug">
                          {lang === 'en'
                            ? `Waiting for ${req.targetApproverName} to approve your withdrawal (${req.costBlocks.toLocaleString()} BLOCK). If unanswered in 2h, you pay and withdraw automatically.`
                            : `Esperando el visto bueno de ${req.targetApproverName} para retirarte (${req.costBlocks.toLocaleString()} BLOCK). Si no responde en 2h, pagarás y te retirarás automáticamente.`}
                        </p>
                        <button
                          type="button"
                          data-testid="war-mode-cancel-own-withdraw-btn"
                          onClick={() =>
                            sendAction('war_mode_respond_withdraw_request', {
                              battleId: myActiveBattleRoom.id,
                              accept: false,
                            })
                          }
                          className="w-full px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-[10px] cursor-pointer"
                        >
                          {lang === 'en' ? 'Cancel Request' : 'Cancelar Solicitud'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
            {/* VENTANITA A LA DERECHA: Invitaciones a Clan pendientes */}
            {currentPlayer &&
              !isAdminObserving &&
              !currentPlayer.clanId &&
              (world.clans || [])
                .filter(
                  (c) =>
                    Array.isArray(c.pendingInvitePlayerIds) &&
                    c.pendingInvitePlayerIds.includes(currentPlayer.id)
                )
                .map((invClan) => {
                  const joinCostBlocks = getEffectiveClanPricing(
                    world.gameplayPricing
                  ).joinCostBlocks;
                  return (
                    <div
                      key={`right-clan-inv-${invClan.id}`}
                      data-testid="right-clan-invite-box"
                      className="pointer-events-auto w-72 rounded-xl bg-[#161026]/95 backdrop-blur-md border-2 border-violet-400/90 border-b-[4px] border-b-violet-700 shadow-[0_12px_32px_rgba(139,92,246,0.42)] px-3.5 py-2.5 text-[11px]"
                    >
                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-violet-400/30">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-block w-2.5 h-2.5 rounded-full bg-violet-400 animate-ping shrink-0" />
                          <span className="font-black uppercase tracking-wide text-violet-300">
                            {lang === 'en' ? '🛡 Clan Invitation' : '🛡 Invitación a Clan'}
                          </span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-violet-500/20 border border-violet-400/60 text-violet-200 font-black font-mono-num">
                          {invClan.memberIds.length}/{MAX_PLAYERS_PER_CLAN}
                        </span>
                      </div>
                      <div className="mt-2 space-y-2">
                        <p className="text-slate-100 leading-snug">
                          {lang === 'en' ? (
                            <>
                              <strong className="text-violet-300">{invClan.ownerName}</strong> invited you to join Clan{' '}
                              <strong className="text-amber-300">&ldquo;{invClan.name}&rdquo;</strong>. Entry fee:{' '}
                              <strong className="text-emerald-300">{joinCostBlocks.toLocaleString()} BLOCK</strong>.
                            </>
                          ) : (
                            <>
                              <strong className="text-violet-300">{invClan.ownerName}</strong> te invita a unirte al Clan{' '}
                              <strong className="text-amber-300">&ldquo;{invClan.name}&rdquo;</strong>. Cuota de entrada:{' '}
                              <strong className="text-emerald-300">{joinCostBlocks.toLocaleString()} BLOCK</strong>.
                            </>
                          )}
                        </p>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            data-testid="right-accept-clan-invite-btn"
                            onClick={() =>
                              sendAction('respond_clan_invite', {
                                clanId: invClan.id,
                                accept: true,
                                authorizeBaseRestore: true,
                              })
                            }
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-b from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 border-b-2 border-violet-950 text-white font-extrabold text-[11px] cursor-pointer shadow"
                          >
                            {lang === 'en' ? '✓ Accept' : '✓ Aceptar'}
                          </button>
                          <button
                            type="button"
                            data-testid="right-reject-clan-invite-btn"
                            onClick={() =>
                              sendAction('respond_clan_invite', {
                                clanId: invClan.id,
                                accept: false,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-[11px] cursor-pointer"
                          >
                            {lang === 'en' ? 'Decline' : 'Rechazar'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            {world.warModeConfig?.enabled &&
              !myActiveBattleRoom &&
              joinableClanBattles.map((offer) => {
                const sideLabel =
                  offer.allySide === 'attackers'
                    ? lang === 'en'
                      ? 'Attacking Side'
                      : 'Bando Atacante'
                    : lang === 'en'
                    ? 'Defending Side'
                    : 'Bando Defensor';
                return (
                  <button
                    key={offer.battleId}
                    type="button"
                    data-testid="war-mode-ally-join-battle-btn"
                    onClick={() =>
                      sendAction('war_mode_join_battle', { battleId: offer.battleId })
                    }
                    className="pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white border-2 border-red-200 shadow-[0_0_28px_rgba(239,68,68,0.95)] animate-pulse cursor-pointer transition-all"
                  >
                    <span className="inline-block w-3 h-3 rounded-full bg-white ring-4 ring-red-300 animate-ping shrink-0" />
                    <div className="flex flex-col items-start text-left leading-tight">
                      <span className="text-xs font-black uppercase tracking-wider text-white drop-shadow">
                        {lang === 'en'
                          ? `⚔ JOIN CLAN ALLY BATTLE (${offer.currentAlliesOnSide}/${offer.maxPerSide})`
                          : `⚔ UNIRSE A BATALLA DE ALIADO (${offer.currentAlliesOnSide}/${offer.maxPerSide})`}
                      </span>
                      <span className="text-[10px] font-bold text-red-100">
                        {lang === 'en'
                          ? `Beside ${offer.allyUsername} at 700 u · ${sideLabel} (${offer.attackerLeaderUsername} vs ${offer.defenderLeaderUsername})`
                          : `Al lado de ${offer.allyUsername} a 700 u · ${sideLabel} (${offer.attackerLeaderUsername} vs ${offer.defenderLeaderUsername})`}
                      </span>
                    </div>
                  </button>
                );
              })}
            {/* 0. VENTANITA A LA DERECHA DE RECOMPENSA DEL RANKING "BLESS 2" (Informa al ganador el tiempo en que llegará la navecita de tamaño 17 a velocidad 500 u/s a entregarle su regalo de BLOCK) */}
            {(() => {
              const bless2State = world.bless2State;
              if (!currentPlayerId || !bless2State || bless2State.phase !== 'delivering') {
                return null;
              }
              const myCourier = (bless2State.couriers || []).find(
                (c) => c.winnerPlayerId === currentPlayerId && c.phase === 'outbound'
              );
              if (!myCourier || dismissedBless2CourierId === myCourier.id) return null;

              const bless2Ship =
                world.ships.find((s) => s.isBless2Carrier && s.energy > 0) || null;
              const targetX = myBase?.x ?? myCourier.targetBaseX;
              const targetY = myBase?.y ?? myCourier.targetBaseY;
              const etaSec = estimateBless2CourierDeliveryEtaSeconds({
                fromX: myCourier.x,
                fromY: myCourier.y,
                targetBaseX: targetX,
                targetBaseY: targetY,
                combatSpeedMultiplier: world.combatSpeedMultiplier,
              });
              const etaMin = Math.floor(etaSec / 60);
              const etaRemSec = etaSec % 60;
              const etaFormatted =
                etaMin > 0
                  ? `${etaMin}m ${String(etaRemSec).padStart(2, '0')}s`
                  : `${etaRemSec}s`;
              const distRemaining = Math.round(
                Math.hypot(targetX - myCourier.x, targetY - myCourier.y)
              );
              const breakdownText = (myCourier.awards || [])
                .map((a) => `${a.sectionLabelEs}: #${a.rankPlace} (+${a.rewardBlocks} BLOCK)`)
                .join(' · ');

              return (
                <div
                  data-testid="bless2-reward-eta-window"
                  className="pointer-events-auto w-72 rounded-xl bg-[#061412]/92 backdrop-blur-md border-2 border-emerald-400/80 border-b-[4px] border-b-rose-600/85 shadow-[0_12px_32px_rgba(16,185,129,0.28)] px-3.5 py-2.5 text-[11px]"
                >
                  <div className="flex items-center justify-between gap-1.5 pb-1.5 border-b border-emerald-500/30">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-rose-500 animate-pulse shrink-0" />
                      <span className="font-black tracking-wide uppercase text-emerald-300 truncate">
                        🎁 Regalo {BLESS2_SHIP_NAME} en Camino
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-black font-mono-num">
                        +{myCourier.rewardBlocks} BLOCK
                      </span>
                      <button
                        type="button"
                        data-testid="close-bless2-reward-window-btn"
                        aria-label="Cerrar ventanita Bless 2"
                        onClick={() => setDismissedBless2CourierId(myCourier.id)}
                        className="w-5 h-5 flex items-center justify-center rounded bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center justify-between text-slate-300">
                      <span>Tiempo de llegada:</span>
                      <span
                        data-testid="bless2-courier-eta-countdown"
                        className="text-sm font-black font-mono-num text-amber-300"
                      >
                        ⏱ {etaFormatted}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono-num">
                      <span>Navecita Tam. 17 ({BLESS2_COURIER_SPEED} u/s)</span>
                      <span>Dist: {distRemaining.toLocaleString()} u</span>
                    </div>
                    {breakdownText && (
                      <div className="px-2 py-1 rounded bg-slate-900/80 border border-slate-700/70 text-[10px] text-emerald-200/95 leading-snug">
                        {breakdownText}
                      </div>
                    )}
                    {!myActiveBattleRoom && (
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            focusCameraOn(myCourier.x, myCourier.y, 1.05)
                          }
                          className="flex-1 px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-bold text-[10px] cursor-pointer"
                        >
                          Ver Navecita
                        </button>
                        {bless2Ship && (
                          <button
                            type="button"
                            onClick={() =>
                              focusCameraOn(bless2Ship.x, bless2Ship.y, 0.72)
                            }
                            className="flex-1 px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 font-bold text-[10px] cursor-pointer"
                          >
                            Ver {BLESS2_SHIP_NAME}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* 1. VENTANITA DE INFORMACIÓN DE LA NAVE DE INTERCAMBIOS "BLESS" ("solamente le aparece a un usuario cuando este esta en el rango de distancia de la nave Bless, si le aparece la primera vez se quita cuando la nave desaparece") */}
            {(() => {
              const blessState = world.blessState;
              const blessShip =
                world.ships.find((s) => s.isBlessCarrier && s.energy > 0) || null;
              const nowMs = Date.now();
              const distFromMyBase =
                myBase && blessShip
                  ? Math.round(getDistanceBetweenPoints(myBase, blessShip))
                  : null;
              const isWithin60k =
                distFromMyBase !== null && distFromMyBase <= BLESS_INTERACTION_RANGE;

              if (!blessShip || !blessState || blessState.phase === 'cooldown') {
                revealedBlessShipIdRef.current = null;
              } else if (isWithin60k) {
                revealedBlessShipIdRef.current = blessShip.id;
              }

              const wasRevealedInCurrentAppearance = Boolean(
                currentPlayerId &&
                  (blessState?.inRangeRevealedPlayerIds?.includes(currentPlayerId) ||
                    blessState?.alertedPlayerIds?.includes(currentPlayerId) ||
                    (blessShip && revealedBlessShipIdRef.current === blessShip.id))
              );

              // Calcular entregas activas de lo que el usuario intercambió con Bless hasta que se lo entregue o llegue
              const myActiveDeliveries: Array<{
                id: string;
                itemName: string;
                phaseLabel: string;
                etaSec: number;
              }> = [];

              if (currentPlayerId && blessState) {
                for (const disp of blessState.pendingDispatches || []) {
                  if (disp.buyerPlayerId !== currentPlayerId) continue;
                  const remRouletteMs = Math.max(0, disp.dispatchAt - nowMs);
                  const etaSec = myBase
                    ? estimateBlessExchangeDeliveryEtaSeconds({
                        kind: disp.reward.kind,
                        shipTypeId: disp.reward.shipTypeId,
                        fromX: blessShip?.x ?? disp.blessShipX ?? myBase.x,
                        fromY: blessShip?.y ?? disp.blessShipY ?? myBase.y,
                        targetBaseX: myBase.x,
                        targetBaseY: myBase.y,
                        remainingRouletteMs: remRouletteMs,
                        combatSpeedMultiplier: world.combatSpeedMultiplier,
                      })
                    : Math.max(1, Math.ceil(remRouletteMs / 1000));
                  myActiveDeliveries.push({
                    id: disp.id,
                    itemName: disp.reward.itemName,
                    phaseLabel: 'Ruleta + Salida',
                    etaSec,
                  });
                }

                for (const courier of blessState.couriers || []) {
                  if (courier.buyerPlayerId !== currentPlayerId || courier.phase !== 'outbound') {
                    continue;
                  }
                  const etaSec = myBase
                    ? estimateBlessExchangeDeliveryEtaSeconds({
                        kind: 'defense',
                        fromX: courier.x,
                        fromY: courier.y,
                        targetBaseX: myBase.x,
                        targetBaseY: myBase.y,
                        remainingRouletteMs: 0,
                        combatSpeedMultiplier: world.combatSpeedMultiplier,
                      })
                    : 1;
                  myActiveDeliveries.push({
                    id: courier.id,
                    itemName: `${DEFENSE_CATALOG[courier.defenseTypeId].name} (Nv. 1)`,
                    phaseLabel: 'Navecita 175 u/s',
                    etaSec,
                  });
                }

                for (const s of world.ships) {
                  if (
                    s.ownerId !== currentPlayerId ||
                    !s.blessProtectedTransit ||
                    s.energy <= 0
                  ) {
                    continue;
                  }
                  const etaSec = myBase
                    ? estimateBlessExchangeDeliveryEtaSeconds({
                        kind: 'ship',
                        shipTypeId: s.typeId,
                        fromX: s.x,
                        fromY: s.y,
                        targetBaseX: myBase.x,
                        targetBaseY: myBase.y,
                        remainingRouletteMs: 0,
                        combatSpeedMultiplier: world.combatSpeedMultiplier,
                      })
                    : 1;
                  myActiveDeliveries.push({
                    id: s.id,
                    itemName: `${SHIP_CATALOG[s.typeId].name} (Nv. 1)`,
                    phaseLabel: `En camino (${s.speed} u/s)`,
                    etaSec,
                  });
                }
              }

              const showBlessWindow = shouldShowBlessInfoWindowForPlayer({
                blessPhase: blessState?.phase,
                hasActiveBlessShip: Boolean(blessShip),
                distanceFromPlayerBase: distFromMyBase,
                wasRevealedInCurrentAppearance,
                hasActivePlayerDeliveries: myActiveDeliveries.length > 0,
                maxRange: BLESS_INTERACTION_RANGE,
              });

              const blessWindowKey = blessShip?.id || (myActiveDeliveries.length > 0 ? 'deliveries' : null);
              if (!showBlessWindow || !blessState || (blessWindowKey && dismissedBlessShipId === blessWindowKey)) {
                return null;
              }

              const remSec = Math.max(
                0,
                Math.ceil(((blessState.phaseEndsAt ?? nowMs) - nowMs) / 1000)
              );
              const mm = String(Math.floor(remSec / 60)).padStart(2, '0');
              const ss = String(remSec % 60).padStart(2, '0');
              const isStopped = Boolean(blessShip && blessState.phase === 'stopped');
              const isDeparting = Boolean(blessShip && blessState.phase === 'departing');
              const used50 = getPlayerBlessSegmentExchangeCount(
                blessState.exchangesByPlayer,
                currentPlayerId,
                50
              );
              const used150 = getPlayerBlessSegmentExchangeCount(
                blessState.exchangesByPlayer,
                currentPlayerId,
                150
              );
              const used350 = getPlayerBlessSegmentExchangeCount(
                blessState.exchangesByPlayer,
                currentPlayerId,
                350
              );

              return (
                <div
                  data-testid="bless-info-window"
                  className="w-72 rounded-xl bg-[#070d1d]/92 backdrop-blur-md border border-t-sky-300/65 border-x-blue-500/45 border-b-[3px] border-b-blue-950/95 p-3 shadow-xl pointer-events-auto"
                >
                  <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-sky-500/25">
                    <div className="min-w-0">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                        <span
                          className={`inline-block w-2 h-2 rounded-full ${
                            isStopped
                              ? 'bg-sky-400 animate-ping'
                              : isDeparting
                              ? 'bg-rose-400 animate-pulse'
                              : 'bg-blue-400'
                          }`}
                        />
                        <span>
                          {blessShip
                            ? `Nave Bless #${blessState.currentUnitIndex + 1}/3 · Parada ${blessState.currentStop}/5`
                            : 'Entregas de Nave Bless en Camino'}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-white leading-tight mt-0.5">
                        {!blessShip
                          ? 'Trasladando tu intercambio a tu Base'
                          : isStopped
                          ? 'Detenida (1m) · Intercambio de Cristal'
                          : isDeparting
                          ? '2 Propulsores a 200 u/s · Saliendo'
                          : 'Avanzando a 130 u/s · Próxima Parada'}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {blessShip && !myActiveBattleRoom && (
                        <button
                          type="button"
                          data-testid="focus-bless-btn"
                          onClick={() => {
                            focusCameraOn(blessShip.x, blessShip.y, Math.min(0.72, effectiveMaxZoom));
                          }}
                          className="px-2 py-1 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-[10px] whitespace-nowrap cursor-pointer shadow"
                        >
                          Ir a Bless
                        </button>
                      )}
                      <button
                        type="button"
                        data-testid="close-bless-info-window-btn"
                        aria-label="Cerrar ventanita Bless"
                        onClick={() => setDismissedBlessShipId(blessWindowKey)}
                        className="w-5 h-5 flex items-center justify-center rounded bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 space-y-1 text-[11px] font-mono-num">
                    {blessShip && (
                      <>
                        <div className="flex items-center justify-between text-slate-200 bg-sky-950/55 border border-sky-400/35 rounded px-1.5 py-0.5">
                          <span className="text-sky-200 font-semibold">
                            {isStopped
                              ? 'Tiempo en Parada:'
                              : isDeparting
                              ? 'Desaparece en:'
                              : 'Próxima Parada en:'}
                          </span>
                          <span className="font-extrabold text-amber-300">
                            {mm}:{ss}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-slate-300">
                          <span>Velocidad / Estado:</span>
                          <span className="font-bold text-cyan-200">
                            {isStopped
                              ? '0 u/s (Detenida)'
                              : isDeparting
                              ? '200 u/s (2 Propulsores)'
                              : '130 u/s (En Tránsito)'}
                          </span>
                        </div>
                        {distFromMyBase !== null && (
                          <div className="flex items-center justify-between text-slate-300">
                            <span>Distancia a tu Base:</span>
                            <span
                              className={`font-bold ${
                                isWithin60k ? 'text-emerald-300' : 'text-amber-300'
                              }`}
                            >
                              {distFromMyBase.toLocaleString()} u{' '}
                              {isWithin60k ? '(<= 60,000 u)' : '(> 60,000 u)'}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-[10px] text-slate-300 bg-slate-900/75 border border-slate-700/60 rounded px-1.5 py-0.5">
                          <span>Tus Intercambios (Máx 2/seg):</span>
                          <span className="font-bold text-sky-300">
                            50:{used50}/2 · 150:{used150}/2 · 350:{used350}/2
                          </span>
                        </div>
                      </>
                    )}

                    {/* Tiempo de llegada de lo intercambiado con Bless hasta que sea entregado o llegue a la base */}
                    {myActiveDeliveries.length > 0 && (
                      <div
                        data-testid="bless-active-deliveries"
                        className="mt-1.5 p-2 rounded-lg bg-emerald-950/75 border border-emerald-400/55 space-y-1"
                      >
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                          Tiempo de Llegada de tu Intercambio:
                        </div>
                        {myActiveDeliveries.map((deliv) => {
                          const dMin = String(Math.floor(deliv.etaSec / 60)).padStart(2, '0');
                          const dSec = String(deliv.etaSec % 60).padStart(2, '0');
                          return (
                            <div
                              key={deliv.id}
                              data-testid={`bless-delivery-eta-${deliv.id}`}
                              className="flex items-center justify-between gap-1.5 text-[10px] bg-slate-950/75 rounded px-1.5 py-1 border border-emerald-500/30"
                            >
                              <div className="min-w-0">
                                <div className="font-bold text-white truncate">
                                  {deliv.itemName}
                                </div>
                                <div className="text-[9px] text-emerald-300/90">
                                  {deliv.phaseLabel}
                                </div>
                              </div>
                              <span className="font-extrabold text-amber-300 shrink-0">
                                {dMin}:{dSec} ({deliv.etaSec}s)
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {blessShip && (
                      <div className="text-[10px] text-slate-300 pt-1 leading-snug">
                        {isStopped && (isWithin60k || Boolean(myActiveBattleRoom)) ? (
                          <button
                            type="button"
                            data-testid="open-bless-exchange-from-widget-btn"
                            onClick={() => handleOpenBlessShipExchange(blessShip)}
                            className="w-full py-1.5 px-2.5 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-extrabold text-[11px] shadow cursor-pointer"
                          >
                            Intercambiar Cristal (50 / 150 / 350)
                          </button>
                        ) : (
                          <span>
                            Haz clic sobre la nave Bless cuando esté detenida (rango &le; 60,000 u)
                            para intercambiar Cristal por Naves o Defensas Nv. 1.
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* 2. CUADRO LISTADO A LA DERECHA DE LA PANTALLA (Super Nave Titanus) */}
            {(() => {
              const titanusState = world.titanusState;
              const titanusShip = world.ships.find((s) => s.isTitanus && s.energy > 0) || null;
              const isSpherePhase = titanusState?.phase === 'sphere_warning';
              const isTitanusActive = titanusState?.phase === 'active' && Boolean(titanusShip);
              const currentCycleId = titanusState?.cycleId || 0;
              const hasTitanusEndedCycle =
                !isSpherePhase &&
                !isTitanusActive &&
                (currentCycleId > 0 || Boolean(titanusState?.lastCycleEndedAt));

              const shouldShowWindow =
                isSpherePhase ||
                isTitanusActive ||
                (hasTitanusEndedCycle && closedTitanusCycleId !== currentCycleId);

              if (!shouldShowWindow) return null;

              const impactEntries = Object.values(titanusState?.impactPointsByPlayer || {})
                .filter((e) => e.points > 0)
                .sort((a, b) => b.points - a.points || a.playerName.localeCompare(b.playerName));
              const totalImpactPoints = impactEntries.reduce((acc, e) => acc + e.points, 0);

              const endedSubtitle =
                titanusState?.lastCycleOutcome === 'destroyed'
                  ? 'Titanus Destruida · Botín 100% Repartido'
                  : titanusState?.lastCycleOutcome === 'fled_low_hp'
                  ? 'Titanus Huyó (10% Vida) · Botín 80%'
                  : 'Titanus Se Ha Ido · Resumen de Impactos';

              return (
                <div
                  data-testid="titanus-impact-leaderboard"
                  className="w-72 rounded-xl bg-[#070d1d]/90 backdrop-blur-md border border-t-sky-300/55 border-x-sky-500/40 border-b-[3px] border-b-sky-950/95 p-3 shadow-xl transition-all duration-200 pointer-events-auto"
                >
                  <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-sky-500/25">
                    <div className="min-w-0">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                        <span
                          className={`inline-block w-2 h-2 rounded-full ${
                            isTitanusActive
                              ? 'bg-sky-400 animate-ping'
                              : isSpherePhase
                              ? 'bg-cyan-300 animate-pulse'
                              : 'bg-emerald-400'
                          }`}
                        />
                        <span>
                          Super Nave Titanus · Nv.{' '}
                          {titanusShip?.level ?? titanusState?.nextSpawnLevel ?? 1}/{TITANUS_MAX_LEVEL}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-white leading-tight mt-0.5">
                        {isTitanusActive
                          ? `Nivel ${titanusShip?.level || 1} · Todas las Bases Amigas`
                          : isSpherePhase
                          ? `Esfera Lumínica (2m) · Emergerá Nv. ${titanusState?.nextSpawnLevel ?? 1}`
                          : endedSubtitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {(isTitanusActive && titanusShip) ||
                      (isSpherePhase &&
                        typeof titanusState?.sphereX === 'number' &&
                        typeof titanusState?.sphereY === 'number') ? (
                        <button
                          type="button"
                          data-testid="focus-titanus-btn"
                          onClick={() => {
                            if (titanusShip) {
                              focusCameraOn(titanusShip.x, titanusShip.y, 0.36);
                            } else if (
                              typeof titanusState?.sphereX === 'number' &&
                              typeof titanusState?.sphereY === 'number'
                            ) {
                              focusCameraOn(titanusState.sphereX, titanusState.sphereY, 0.38);
                            }
                          }}
                          className="px-2 py-1 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-[10px] whitespace-nowrap cursor-pointer"
                        >
                          Ver Titanus
                        </button>
                      ) : null}

                      {/* Botoncito para cerrar la ventanita luego de que Titanus sea destruida o se haya ido */}
                      {hasTitanusEndedCycle && (
                        <button
                          type="button"
                          data-testid="close-titanus-window-btn"
                          onClick={() => setClosedTitanusCycleId(currentCycleId)}
                          title="Cerrar ventana de información de Titanus"
                          className="px-2 py-1 rounded bg-rose-600/90 hover:bg-rose-500 border border-rose-300/50 text-white font-extrabold text-[10px] whitespace-nowrap cursor-pointer"
                        >
                          Cerrar ✕
                        </button>
                      )}
                    </div>
                  </div>

                  {titanusShip && (
                    <div className="mt-2 space-y-1 text-[11px] font-mono-num border-b border-slate-800/90 pb-2">
                      <div
                        data-testid="titanus-remaining-time"
                        className="flex items-center justify-between text-slate-200 bg-sky-950/60 border border-sky-400/35 rounded px-1.5 py-0.5 mb-1"
                      >
                        <span className="text-sky-200 font-semibold">Tiempo para irse:</span>
                        <span className="font-extrabold text-amber-300">
                          {titanusShip.titanusPhase === 'timeout_fleeing'
                            ? 'RETIRÁNDOSE (700 u/s)'
                            : titanusShip.titanusPhase === 'low_hp_fleeing' ||
                              titanusShip.titanusPhase === 'low_hp_charging'
                            ? 'HUYENDO (550 u/s)'
                            : getTitanusRemainingActiveTime(
                                titanusShip.titanusSpawnedAt ?? titanusState?.activeSince,
                                Date.now()
                              ).formatted}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-200">
                        <span>Energía Titanus:</span>
                        <span className="font-bold text-sky-300">
                          {Math.round(titanusShip.energy).toLocaleString()} /{' '}
                          {titanusShip.maxEnergy.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-200">
                        <span>Cañón Grande (40%):</span>
                        <span
                          className={`font-bold ${
                            (titanusShip.titanusBigCannonEnergy ?? 0) > 0
                              ? 'text-cyan-300'
                              : 'text-rose-400'
                          }`}
                        >
                          {(titanusShip.titanusBigCannonEnergy ?? 0) > 0
                            ? `${Math.round(titanusShip.titanusBigCannonEnergy ?? 0).toLocaleString()} / ${Math.round(titanusShip.titanusBigCannonMaxEnergy ?? 10000).toLocaleString()}`
                            : 'DESTRUIDO'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-300">
                        <span>Velocidad Actual:</span>
                        <span className="font-bold text-cyan-200">
                          {Math.round(titanusShip.speed)} u/s
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-300">
                        <span>Botín (100% / 80%):</span>
                        <span className="font-bold text-amber-300">
                          {Math.round(titanusShip.cargoCrystals || 0).toLocaleString()} CR ·{' '}
                          {Math.round(titanusShip.titanusStoredBlocks || 0).toLocaleString()} BL
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="mt-2">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">
                      <span>Comandante Atacante</span>
                      <span>Puntos Impacto</span>
                    </div>
                    {impactEntries.length === 0 ? (
                      <div className="text-[11px] text-slate-400 py-1.5 text-center font-mono-num">
                        {hasTitanusEndedCycle
                          ? 'Titanus se retiró sin recibir impactos.'
                          : 'Sin impactos registrados aún. ¡Ataca a Titanus para sumar puntos!'}
                      </div>
                    ) : (
                      <div
                        data-testid="titanus-leaderboard-rows"
                        className="max-h-44 overflow-y-auto space-y-1 pr-0.5"
                      >
                        {impactEntries.map((entry, idx) => {
                          const sharePct =
                            totalImpactPoints > 0
                              ? Math.round((entry.points / totalImpactPoints) * 100)
                              : 0;
                          const isMe = entry.playerId === currentPlayer.id;
                          return (
                            <div
                              key={entry.playerId}
                              data-testid={`titanus-scorer-row-${idx}`}
                              className={`flex items-center justify-between px-2 py-1 rounded text-xs font-mono-num ${
                                idx === 0
                                  ? 'bg-sky-500/25 border border-sky-400/55 text-white font-bold'
                                  : isMe
                                  ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200'
                                  : 'bg-slate-900/75 text-slate-200'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 truncate pr-2">
                                <span
                                  className={`text-[10px] font-extrabold px-1 rounded ${
                                    idx === 0
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-slate-800 text-slate-300'
                                  }`}
                                >
                                  #{idx + 1}
                                </span>
                                <span className="truncate">{entry.playerName}</span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="font-extrabold text-sky-300">
                                  {entry.points.toLocaleString()} pts
                                </span>
                                <span className="text-[10px] text-slate-400">({sharePct}%)</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* BOTTOM-CENTER: 2.5D Tactical Ship Menu positioned almost at the bottom edge in the center */}
          <div className="fixed bottom-1 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5 pointer-events-none">
            {!hideTutorialInfo && defensePlacementMode && myBase && (
              <div
                data-testid="defense-placement-banner"
                className="pointer-events-auto flex items-center gap-3 px-4 py-1.5 rounded-xl bg-[#070d1d]/84 backdrop-blur-md border border-t-emerald-300/60 border-x-emerald-500/45 border-b-[3px] border-b-emerald-950 shadow-xl text-xs"
              >
                <span className="font-bold text-emerald-300">
                  {defensePlacementMode.mode === 'buy'
                    ? `Instalar ${DEFENSE_CATALOG[defensePlacementMode.typeId].name}:`
                    : `Mover ${DEFENSE_CATALOG[defensePlacementMode.typeId].name}:`}
                </span>
                <span className="text-slate-200">
                  Haz clic en cualquier punto dentro del rango de tu base (72 u –{' '}
                  {getBaseCapacities(myBase.level).maxDefenseRadius} u)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDefensePlacementMode(null);
                    setSelectedDefenseId(null);
                  }}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold whitespace-nowrap"
                >
                  Cancelar [Esc]
                </button>
              </div>
            )}

            {!hideTutorialInfo && flagPlacementMode && myBase && (
              <div
                data-testid="flag-placement-banner"
                className="pointer-events-auto flex items-center gap-3 px-4 py-1.5 rounded-xl bg-[#070d1d]/84 backdrop-blur-md border border-t-sky-300/60 border-x-sky-500/45 border-b-[3px] border-b-sky-950 shadow-xl text-xs"
              >
                <span className="font-bold text-sky-300">Adherir Bandera en tu Base:</span>
                <span className="text-slate-200">
                  Haz clic en cualquier parte de tu Base Estelar para colocar la bandera
                </span>
                <button
                  type="button"
                  onClick={() => setFlagPlacementMode(null)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold whitespace-nowrap"
                >
                  Cancelar [Esc]
                </button>
              </div>
            )}

            {mySelectedShips.length > 0 && (
              <div
                data-testid="ship-tactical-menu"
                className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#0f1b38]/82 to-[#060b18]/86 backdrop-blur-md border border-t-sky-300/55 border-x-sky-500/35 border-b-[4px] border-b-[#02050d] shadow-[0_8px_20px_rgba(0,0,0,0.65)]"
              >
                <div className="pr-2.5 border-r border-sky-500/25 text-xs">
                  <div className="text-[9px] uppercase tracking-wider text-sky-300 font-extrabold">
                    {t.tacticalOrders}
                  </div>
                  <div className="font-bold text-white font-mono-num whitespace-nowrap leading-tight">
                    {mySelectedWarships.length > 0
                      ? `${mySelectedWarships.length} ${t.shipsSelected}`
                      : `${mySelectedShips.length} ${t.shipsSelected}`}
                  </div>
                </div>

                {(!world.warModeConfig?.enabled ||
                  Boolean(myActiveBattleRoom) ||
                  isTitanusActiveNow) && (
                  <button
                    type="button"
                    data-testid="tactical-btn-attack"
                    onClick={triggerAttackMode}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer border-t border-b-[3px] ${
                      commandMode === 'attack_move'
                        ? 'bg-gradient-to-b from-rose-400 to-rose-600 text-white border-t-rose-200 border-b-rose-950 ring-2 ring-rose-300 translate-y-[1px]'
                        : 'bg-gradient-to-b from-rose-500/90 to-rose-700/90 hover:from-rose-400 hover:to-rose-600 text-white border-t-rose-300/60 border-b-rose-950'
                    }`}
                  >
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-200 border border-white" />
                    <span>{t.attackBtn}</span>
                  </button>
                )}

                <button
                  type="button"
                  data-testid="tactical-btn-orbit"
                  onClick={triggerOrbitBaseOrder}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-b from-sky-500/90 to-sky-700/90 hover:from-sky-400 hover:to-sky-600 text-white border-t border-t-sky-300/60 border-b-[3px] border-b-sky-950 text-xs font-bold transition-all whitespace-nowrap cursor-pointer"
                >
                  <span>{t.orbitBtn}</span>
                </button>

                <button
                  type="button"
                  data-testid="tactical-btn-arrange-fleet"
                  onClick={triggerArrangeFleetOrder}
                  title={
                    lang === 'en'
                      ? 'Arrange selected ships so they do not obstruct each other'
                      : 'Acomodar naves seleccionadas para que no se obstruyan el paso ni la posición'
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-b from-amber-500/90 to-amber-700/90 hover:from-amber-400 hover:to-amber-600 text-slate-950 border-t border-t-amber-200/75 border-b-[3px] border-b-amber-950 text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer"
                >
                  <span>✥ {lang === 'en' ? 'Arrange' : 'Acomodar'}</span>
                </button>

                {Math.max(0, Math.floor(currentPlayer?.galacticJumps ?? myBase?.galacticJumps ?? 0)) >= 1 &&
                  (() => {
                    const effJump = getEffectiveSuperWeaponPricing(
                      'galactic_jump',
                      world.gameplayPricing
                    );
                    const jumpUseCr =
                      effJump.useCostCrystals ?? GALACTIC_JUMP_USE_CRYSTAL_COST;
                    return (
                      <button
                        type="button"
                        data-testid="tactical-btn-galactic-jump"
                        onClick={triggerGalacticJumpMode}
                        title={`Salto Galáctico (3s · consume ${jumpUseCr} Crystal · hasta ${GALACTIC_JUMP_MAX_SHIPS} naves · si seleccionas más de ${GALACTIC_JUMP_MAX_SHIPS} toma ${GALACTIC_JUMP_MAX_SHIPS} al azar)`}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer border-t border-b-[3px] ${
                          commandMode === 'galactic_jump'
                            ? 'bg-gradient-to-b from-fuchsia-400 via-sky-400 to-cyan-600 text-slate-950 border-t-white border-b-fuchsia-950 ring-2 ring-cyan-200 translate-y-[1px]'
                            : 'bg-gradient-to-b from-cyan-500/95 via-sky-600/95 to-fuchsia-700/95 hover:from-cyan-400 hover:to-fuchsia-600 text-white border-t-cyan-200/70 border-b-fuchsia-950 shadow-[0_0_12px_rgba(56,189,248,0.45)]'
                        }`}
                      >
                        <span>⚡ Salto G</span>
                        <span className="px-1.5 py-0.2 rounded bg-slate-950/65 text-cyan-200 text-[10px] font-mono-num border border-cyan-300/35">
                          {Math.max(
                            0,
                            Math.floor(currentPlayer?.galacticJumps ?? myBase?.galacticJumps ?? 0)
                          )}{' '}
                          · {jumpUseCr} CR
                        </span>
                      </button>
                    );
                  })()}
              </div>
            )}

            {/* BOTTOM-MIDDLE ATOMIC PLASMA CONTROL BAR (Aiming Cancel [Backspace], Select/Deactivate Ready Cannon, or Live Flight/Dome Status) */}
            {myBase?.activeSuperWeapon?.typeId === 'atomic_plasma' && (() => {
              const ap = myBase.activeSuperWeapon;
              const apState = ap.atomicPlasmaState || 'ready_to_aim';
              const isEmerging = Date.now() < ap.emergenceEndsAt;
              const fireCrystalCheck = calculateAtomicPlasmaFireCrystalCost(
                currentPlayer?.crystals ?? 0,
                world.gameplayPricing
              );
              if (isAtomicPlasmaAiming) {
                return (
                  <div
                    data-testid="atomic-plasma-aiming-bar"
                    className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5 px-4 py-2 rounded-2xl bg-gradient-to-b from-[#2b0b18]/92 via-[#180711]/94 to-[#0a0409]/96 backdrop-blur-md border-2 border-rose-400/85 shadow-[0_0_28px_rgba(244,63,94,0.65)]"
                  >
                    <div className="flex items-center gap-2 text-xs font-extrabold text-rose-200">
                      <span className="inline-block w-3 h-3 rounded-full bg-rose-500 ring-2 ring-rose-200 animate-ping" />
                      <span>
                        {lang === 'en'
                          ? `ATOMIC PLASMA TARGETING — Click to fire (-${fireCrystalCheck.totalToConsume.toLocaleString()} Crystal / ${fireCrystalCheck.consumePercent}% while charging)`
                          : `MIRA ATOMIC PLASMA — Haz clic para disparar (-${fireCrystalCheck.totalToConsume.toLocaleString()} Crystal / ${fireCrystalCheck.consumePercent}% al cargar)`}
                      </span>
                    </div>
                    <button
                      type="button"
                      data-testid="cancel-atomic-plasma-aim-btn"
                      onClick={() => setIsAtomicPlasmaAiming(false)}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-b from-rose-400 via-rose-500 to-rose-700 hover:from-rose-300 hover:to-rose-600 text-white text-xs font-black tracking-wide uppercase border-t-2 border-t-rose-100 border-x border-x-rose-300 border-b-[4px] border-b-rose-950 shadow-[0_4px_14px_rgba(244,63,94,0.55)] cursor-pointer"
                    >
                      {lang === 'en' ? 'Cancel [Backspace]' : 'Cancelar [Backspace]'}
                    </button>
                  </div>
                );
              }

              if (apState === 'ready_to_aim') {
                return (
                  <div
                    data-testid="atomic-plasma-ready-bar"
                    className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 px-3.5 py-2 rounded-2xl bg-gradient-to-b from-[#162747]/92 via-[#0d1831]/94 to-[#060c1b]/96 backdrop-blur-md border border-t-sky-200/80 border-x-sky-400/55 border-b-[4px] border-b-[#02050d] shadow-[0_8px_24px_rgba(56,189,248,0.4)]"
                  >
                    <span className="text-xs font-extrabold text-sky-100">
                      ☄️ Atomic Plasma (Nv.{ap.level}){' '}
                      {isEmerging
                        ? lang === 'en'
                          ? '— Structuring (3s)...'
                          : '— Formándose (3s)...'
                        : !fireCrystalCheck.allowed
                        ? lang === 'en'
                          ? `— Need ≥ ${fireCrystalCheck.minCrystalsRequired.toLocaleString()} Crystal`
                          : `— Requiere ≥ ${fireCrystalCheck.minCrystalsRequired.toLocaleString()} Crystal`
                        : lang === 'en'
                        ? `— Ready (-${fireCrystalCheck.totalToConsume.toLocaleString()} Crystal / ${fireCrystalCheck.consumePercent}%)`
                        : `— Listo (-${fireCrystalCheck.totalToConsume.toLocaleString()} Crystal / ${fireCrystalCheck.consumePercent}%)`}
                    </span>
                    <button
                      type="button"
                      data-testid="select-atomic-plasma-aim-btn"
                      disabled={isEmerging || !fireCrystalCheck.allowed}
                      title={
                        !fireCrystalCheck.allowed
                          ? lang === 'en'
                            ? fireCrystalCheck.reasonEn
                            : fireCrystalCheck.reason
                          : undefined
                      }
                      onClick={() => {
                        if (!fireCrystalCheck.allowed) {
                          showNotice(
                            lang === 'en'
                              ? fireCrystalCheck.reasonEn || 'Insufficient Crystal.'
                              : fireCrystalCheck.reason || 'Crystal insuficiente.',
                            true
                          );
                          return;
                        }
                        selectedShipIdsRef.current = [];
                        setSelectedShipIds([]);
                        setCommandMode(null);
                        setDefensePlacementMode(null);
                        setFlagPlacementMode(null);
                        setSelectedDefenseId(null);
                        setIsAtomicPlasmaAiming(true);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-rose-400 via-red-500 to-rose-700 hover:from-rose-300 hover:to-rose-600 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-extrabold border-t border-t-rose-100 border-b-[3px] border-b-rose-950 shadow cursor-pointer"
                    >
                      {lang === 'en' ? '🎯 Select Red Crosshair' : '🎯 Seleccionar Mira'}
                    </button>
                    <button
                      type="button"
                      data-testid="deactivate-atomic-plasma-btn"
                      onClick={() => void sendAction('deactivate_super_weapon', {})}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-500/60 cursor-pointer"
                    >
                      {lang === 'en' ? 'Deactivate' : 'Desactivar'}
                    </button>
                  </div>
                );
              }

              const drainedSoFar = Math.round(ap.atomicPlasmaCrystalConsumedSoFar || 0);
              const totalToDrain = Math.round(ap.atomicPlasmaCrystalTotalToConsume || 0);
              const effectiveMaxDomeR =
                ap.atomicPlasmaMaxDomeRadius ||
                getEffectiveAtomicPlasmaMaxDomeRadius({
                  warModeConfig: world.warModeConfig,
                  isShooterInBattleRoom: Boolean(myActiveBattleRoom),
                });
              const livePhaseText =
                apState === 'charging'
                  ? lang === 'en'
                    ? `⚡ Charging Atomic Plasma Core (4s · Crystal ${drainedSoFar.toLocaleString()}/${totalToDrain.toLocaleString()})...`
                    : `⚡ Cargando Energía Atomic Plasma (4s · Crystal ${drainedSoFar.toLocaleString()}/${totalToDrain.toLocaleString()})...`
                  : apState === 'flying'
                  ? lang === 'en'
                    ? `☄️ Plasma Comet In Flight (${Math.round(ap.atomicPlasmaProjectileSpeed || 20)} u/s)...`
                    : `☄️ Cometa de Plasma en Vuelo (${Math.round(ap.atomicPlasmaProjectileSpeed || 20)} u/s)...`
                  : apState === 'expanding'
                  ? lang === 'en'
                    ? `💥 Plasma Energy Dome Expanding (${Math.round(ap.atomicPlasmaDomeRadius || 0).toLocaleString()} / ${effectiveMaxDomeR.toLocaleString()} u)`
                    : `💥 Cúpula de Plasma Expandiendo (${Math.round(ap.atomicPlasmaDomeRadius || 0).toLocaleString()} / ${effectiveMaxDomeR.toLocaleString()} u)`
                  : lang === 'en'
                  ? '🌫️ Plasma Dome Dissipating (4s · -70% dmg)...'
                  : '🌫️ Cúpula de Plasma Disipándose (4s · -70% daño)...';

              return (
                <div
                  data-testid="atomic-plasma-live-bar"
                  className="pointer-events-auto flex items-center gap-2 px-4 py-1.5 rounded-xl bg-gradient-to-b from-sky-950/92 to-slate-950/95 backdrop-blur-md border border-sky-300/75 shadow-[0_0_24px_rgba(56,189,248,0.5)] text-xs font-extrabold text-sky-200"
                >
                  <span>{livePhaseText}</span>
                </div>
              );
            })()}
          </div>

          {/* BOTTOM-RIGHT CORNER: 2.5D Translucent Round "Menu" Icon Button that Expands Vertically Upward without opaquing the space stage */}
          <div
            onMouseEnter={() => {
              if (autoHideHud) setIsTopStripHovered(true);
            }}
            onMouseLeave={() => {
              if (autoHideHud && !isBottomMenuOpen) setIsTopStripHovered(false);
            }}
            className={`fixed bottom-3.5 right-3.5 z-30 flex flex-col items-end gap-2 transition-opacity duration-200 pointer-events-auto ${
              autoHideHud && !isTopStripHovered && !isBottomMenuOpen
                ? 'opacity-0'
                : 'opacity-100'
            }`}
          >
            {isBottomMenuOpen && (
              <div
                data-testid="bottom-right-vertical-menu"
                className="scrollbar-menu grid grid-cols-2 gap-2 p-3 rounded-2xl bg-gradient-to-b from-[#0e1936]/95 to-[#060b18]/97 backdrop-blur-md border border-t-sky-300/70 border-x-sky-400/45 border-b-[4px] border-b-[#02050d] shadow-[0_14px_34px_rgba(0,0,0,0.82)] w-[min(95vw,584px)] max-h-[calc(100vh-110px)] overflow-y-auto overscroll-contain"
              >
                <div className="col-span-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-sky-950/75 border border-sky-400/35">
                  <span className="text-xs font-black uppercase tracking-[0.08em] text-sky-100 [text-shadow:0_1px_2px_rgba(0,0,0,0.85)]">
                    {t.galacticCommand}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="menu-lang-en-btn"
                      onClick={() => setLang('en')}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-black tracking-wide cursor-pointer transition-colors ${
                        lang === 'en'
                          ? 'bg-sky-400 text-slate-950 shadow-sm'
                          : 'bg-slate-800/90 text-slate-200 hover:text-white'
                      }`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      data-testid="menu-lang-es-btn"
                      onClick={() => setLang('es')}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-black tracking-wide cursor-pointer transition-colors ${
                        lang === 'es'
                          ? 'bg-sky-400 text-slate-950 shadow-sm'
                          : 'bg-slate-800/90 text-slate-200 hover:text-white'
                      }`}
                    >
                      ES
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="menu-base-defenses-btn"
                  onClick={() => {
                    setActiveDockTab((prev) => (prev === 'base' ? null : 'base'));
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    activeDockTab === 'base'
                      ? 'bg-gradient-to-b from-sky-300 via-sky-400 to-sky-600 text-slate-950 border-t-white border-x-sky-200 border-b-sky-900 translate-y-[1px]'
                      : 'bg-gradient-to-b from-[#1d3773] via-[#132550] to-[#0a1430] hover:from-[#26468c] hover:to-[#102046] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-sky-300/75 border-x-sky-400/45 border-b-[#02050d]'
                  }`}
                >
                  <span className="min-w-0 break-words leading-snug">{t.menuBaseDefenses}</span>
                  <span className="text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-black/55 text-sky-100 shrink-0">
                    [1]
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveDockTab((prev) => (prev === 'hangar' ? null : 'hangar'));
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    activeDockTab === 'hangar'
                      ? 'bg-gradient-to-b from-sky-300 via-sky-400 to-sky-600 text-slate-950 border-t-white border-x-sky-200 border-b-sky-900 translate-y-[1px]'
                      : 'bg-gradient-to-b from-[#1d3773] via-[#132550] to-[#0a1430] hover:from-[#26468c] hover:to-[#102046] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-sky-300/75 border-x-sky-400/45 border-b-[#02050d]'
                  }`}
                >
                  <span className="min-w-0 break-words leading-snug">{t.menuHangar}</span>
                  <span className="text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-black/55 text-amber-100 shrink-0">
                    [2]
                  </span>
                </button>

                {/* Botón "Super Armas" en el menú: abre la ventana para comprar y mejorar las Super Armas de la Base (requiere Base Nivel 5+) */}
                <button
                  type="button"
                  data-testid="menu-super-weapons-btn"
                  onClick={() => {
                    setActiveDockTab((prev) =>
                      prev === 'super_weapons' ? null : 'super_weapons'
                    );
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    activeDockTab === 'super_weapons'
                      ? 'bg-gradient-to-b from-amber-300 via-orange-400 to-rose-600 text-slate-950 border-t-white border-x-amber-200 border-b-rose-950 translate-y-[1px]'
                      : 'bg-gradient-to-b from-[#44205b] via-[#2b133d] to-[#150924] hover:from-[#562973] hover:to-[#1e0d33] text-amber-50 [text-shadow:0_1px_2px_rgba(0,0,0,0.9)] border-t-amber-300/75 border-x-rose-400/45 border-b-[#030712]'
                  }`}
                >
                  <span className="min-w-0 break-words leading-snug">⚡ [5] {lang === 'en' ? 'Super Weapons' : 'Super Armas'}</span>
                  <span className="text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-black/55 text-amber-100 shrink-0">
                    {Array.isArray(myBase?.superWeapons) ? myBase.superWeapons.length : 0}/5
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveDockTab((prev) =>
                      prev === 'diplomacy' ? null : 'diplomacy'
                    );
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    activeDockTab === 'diplomacy'
                      ? 'bg-gradient-to-b from-sky-300 via-sky-400 to-sky-600 text-slate-950 border-t-white border-x-sky-200 border-b-sky-900 translate-y-[1px]'
                      : 'bg-gradient-to-b from-[#1d3773] via-[#132550] to-[#0a1430] hover:from-[#26468c] hover:to-[#102046] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-sky-300/75 border-x-sky-400/45 border-b-[#02050d]'
                  }`}
                >
                  <span className="min-w-0 break-words leading-snug">{t.menuAlliances} ({currentPlayer.alliedPlayerIds.length})</span>
                  <span className="text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-black/55 text-emerald-100 shrink-0">
                    [3]
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveDockTab((prev) =>
                      prev === 'galaxy_map' ? null : 'galaxy_map'
                    );
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    activeDockTab === 'galaxy_map'
                      ? 'bg-gradient-to-b from-sky-300 via-sky-400 to-sky-600 text-slate-950 border-t-white border-x-sky-200 border-b-sky-900 translate-y-[1px]'
                      : 'bg-gradient-to-b from-[#1d3773] via-[#132550] to-[#0a1430] hover:from-[#26468c] hover:to-[#102046] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-sky-300/75 border-x-sky-400/45 border-b-[#02050d]'
                  }`}
                >
                  <span className="min-w-0 break-words leading-snug">{t.menuMap200}</span>
                  <span className="text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-black/55 text-indigo-100 shrink-0">
                    [4]
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="menu-historial-btn"
                  onClick={() => {
                    setActiveDockTab((prev) =>
                      prev === 'history' ? null : 'history'
                    );
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    activeDockTab === 'history'
                      ? 'bg-gradient-to-b from-sky-300 via-sky-400 to-sky-600 text-slate-950 border-t-white border-x-sky-200 border-b-sky-900 translate-y-[1px]'
                      : 'bg-gradient-to-b from-[#1d3773] via-[#132550] to-[#0a1430] hover:from-[#26468c] hover:to-[#102046] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-sky-300/75 border-x-sky-400/45 border-b-[#02050d]'
                  }`}
                >
                  <span className="min-w-0 break-words leading-snug">[6] {t.menuHistory}</span>
                  <span className="text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-black/55 text-rose-100 shrink-0">
                    [6]
                  </span>
                </button>

                {/* Debajo de Historial: ventana donde se muestran los usuarios con los que estoy en guerra y con los que soy aliado */}
                <button
                  type="button"
                  data-testid="menu-war-allies-btn"
                  onClick={() => {
                    setActiveDockTab((prev) =>
                      prev === 'war_allies' ? null : 'war_allies'
                    );
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    activeDockTab === 'war_allies'
                      ? 'bg-gradient-to-b from-sky-300 via-sky-400 to-sky-600 text-slate-950 border-t-white border-x-sky-200 border-b-sky-900 translate-y-[1px]'
                      : 'bg-gradient-to-b from-[#1d3773] via-[#132550] to-[#0a1430] hover:from-[#26468c] hover:to-[#102046] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-sky-300/75 border-x-sky-400/45 border-b-[#02050d]'
                  }`}
                >
                  <span className="min-w-0 break-words leading-snug">[7] {t.menuWarAllies}</span>
                  <span className="text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-black/55 text-rose-100 shrink-0">
                    {activeWarCount}{lang === 'en' ? 'W' : 'G'} · {currentPlayer.alliedPlayerIds.length}A
                  </span>
                </button>

                {/* Mensajería / Email dentro del juego */}
                <button
                  type="button"
                  data-testid="menu-messages-btn"
                  onClick={() => {
                    setActiveDockTab((prev) =>
                      prev === 'messages' ? null : 'messages'
                    );
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    activeDockTab === 'messages'
                      ? 'bg-gradient-to-b from-sky-300 via-sky-400 to-sky-600 text-slate-950 border-t-white border-x-sky-200 border-b-sky-900 translate-y-[1px]'
                      : 'bg-gradient-to-b from-[#1d3773] via-[#132550] to-[#0a1430] hover:from-[#26468c] hover:to-[#102046] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-sky-300/75 border-x-sky-400/45 border-b-[#02050d]'
                  }`}
                >
                  <span className="min-w-0 break-words leading-snug">[8] {t.menuMessages}</span>
                  <span
                    className={`text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded shrink-0 ${
                      unreadMessagesCount > 0
                        ? 'bg-rose-500 text-white font-extrabold animate-pulse'
                        : 'bg-black/55 text-sky-100'
                    }`}
                  >
                    {unreadMessagesCount > 0 ? `${unreadMessagesCount} ${t.newBadge}` : `${myMessages.length}`}
                  </span>
                </button>

                {/* Botón Ranking de Jugadores (Batallas, Cantidad de Block, Cantidad de Crystal, Cantidad de naves de batalla) */}
                <button
                  type="button"
                  data-testid="menu-ranking-btn"
                  onClick={() => {
                    setActiveDockTab((prev) =>
                      prev === 'ranking' ? null : 'ranking'
                    );
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    activeDockTab === 'ranking'
                      ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 text-slate-950 border-t-white border-x-amber-200 border-b-amber-900 translate-y-[1px]'
                      : 'bg-gradient-to-b from-[#1d3773] via-[#132550] to-[#0a1430] hover:from-[#26468c] hover:to-[#102046] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-sky-300/75 border-x-sky-400/45 border-b-[#02050d]'
                  }`}
                >
                  <span className="min-w-0 break-words leading-snug">[9] Ranking</span>
                  <span className="text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-black/55 text-amber-100 shrink-0">
                    [9]
                  </span>
                </button>

                {/* Botón Comercio: Sala de Comercio para trading de Naves, Defensas y Crystal con BLOCK */}
                <button
                  type="button"
                  data-testid="menu-comercio-btn"
                  onClick={() => {
                    setActiveDockTab((prev) =>
                      prev === 'comercio' ? null : 'comercio'
                    );
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-black tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] ${
                    activeDockTab === 'comercio'
                      ? 'bg-gradient-to-b from-emerald-200 via-teal-300 to-emerald-500 text-slate-950 border-t-white border-x-emerald-200 border-b-emerald-950 shadow-[0_2px_10px_rgba(16,185,129,0.55)] translate-y-[1px]'
                      : 'bg-gradient-to-b from-emerald-300 via-teal-400 to-emerald-600 hover:from-emerald-200 hover:via-teal-300 hover:to-emerald-500 text-slate-950 border-t-white border-x-emerald-300 border-b-emerald-950 shadow-[0_4px_12px_rgba(16,185,129,0.35)]'
                  }`}
                >
                  <span className="flex items-center gap-1.5 min-w-0 break-words leading-snug">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="comercio25dGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#fef08a" />
                          <stop offset="50%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#b45309" />
                        </linearGradient>
                      </defs>
                      <polygon
                        points="12,2 21,7 21,17 12,22 3,17 3,7"
                        fill="url(#comercio25dGrad)"
                        stroke="#052e16"
                        strokeWidth="1.6"
                      />
                      <path
                        d="M7 10h10l-2.5-2.5M17 14H7l2.5 2.5"
                        fill="none"
                        stroke="#022c22"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>[0] {lang === 'en' ? 'Trading' : 'Comercio'}</span>
                  </span>
                  <span className="text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-slate-950 text-emerald-300 shadow-inner shrink-0">
                    {(world.marketOrders || []).length}
                  </span>
                </button>

                {/* Botón Exchange con símbolo de trading con velas y texto Exchange únicamente */}
                <button
                  type="button"
                  data-testid="menu-open-exchange-btn"
                  onClick={() => {
                    setOpenExchangeWithDivi(false);
                    setIsTokenSwapOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-[13px] font-black tracking-[0.02em] leading-snug text-center transition-all cursor-pointer bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 hover:from-amber-200 hover:to-amber-500 text-slate-950 border-t-2 border-t-white border-x border-x-amber-300 border-b-[4px] border-b-amber-900 shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
                >
                  <TradingCandlestickIcon className="w-4 h-4 shrink-0" />
                  <span>Exchange</span>
                </button>

                {/* Botón WALLET DIVI (Wallet Interna Non-Custodial DIVI Mainnet · Activada por Admin) */}
                <button
                  type="button"
                  data-testid="menu-open-divi-wallet-btn"
                  onClick={() => {
                    setIsDiviWalletOpen(true);
                  }}
                  className={`col-span-2 w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.02em] leading-snug transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    world.diviWalletEnabledForUsers
                      ? 'bg-gradient-to-b from-rose-500 via-rose-600 to-rose-800 hover:from-rose-400 hover:to-rose-700 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-rose-200 border-x-rose-400 border-b-rose-950'
                      : 'bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 hover:from-slate-700 hover:to-slate-900 text-slate-200 [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-slate-500/65 border-x-slate-600/50 border-b-black'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <DiviLogoIcon className="w-4 h-4 shrink-0" />
                    <span className="truncate">WALLET DIVI</span>
                  </span>
                  <span
                    className={`text-[10.5px] font-bold font-mono-num px-2 py-0.5 rounded shrink-0 ${
                      world.diviWalletEnabledForUsers
                        ? 'bg-rose-950/90 text-rose-100'
                        : 'bg-slate-950 text-slate-300'
                    }`}
                  >
                    {world.diviWalletEnabledForUsers
                      ? 'DIVI Mainnet'
                      : lang === 'en'
                      ? 'Inactive'
                      : 'Inactiva'}
                  </span>
                </button>

                {/* Sección de Información del Juego accesible desde el menú */}
                <button
                  type="button"
                  data-testid="menu-open-encyclopedia-btn"
                  onClick={() => {
                    setIsEncyclopediaOpen(true);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-black tracking-[0.015em] leading-snug text-left transition-all cursor-pointer bg-gradient-to-b from-[#FAF3E8] via-[#EAD7C0] to-[#D4B48F] hover:from-[#FFFFFF] hover:to-[#E2C8A8] text-[#2D1808] border-t-2 border-t-white border-x border-x-[#B88958] border-b-[4px] border-b-[#7A4E24] shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
                >
                  <span className="min-w-0 break-words leading-snug">📘 [I] {t.menuGameInfo}</span>
                  <span className="text-[10.5px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-[#7A4E24] text-white shrink-0">
                    [I]
                  </span>
                </button>

                {/* Botón Modo Ausente: Cúpula protectora 4h/día gratis + horas extra con Block hasta 5 días + programación de cápsula */}
                <button
                  type="button"
                  data-testid="menu-away-mode-btn"
                  onClick={() => {
                    setActiveDockTab((prev) =>
                      prev === 'away_mode' ? null : 'away_mode'
                    );
                  }}
                  className={`col-span-2 w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug text-left transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                    activeDockTab === 'away_mode'
                      ? 'bg-gradient-to-b from-teal-200 via-emerald-300 to-teal-500 text-slate-950 border-t-white border-x-teal-200 border-b-teal-950 translate-y-[1px]'
                      : isAwayModeDomeActive(myBase?.awayModeUntil ?? currentPlayer.awayModeUntil)
                      ? 'bg-gradient-to-b from-emerald-500 via-teal-600 to-emerald-800 hover:from-emerald-400 hover:to-teal-600 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-emerald-200 border-x-emerald-400 border-b-emerald-950'
                      : 'bg-gradient-to-b from-[#133b3a] via-[#0d292a] to-[#061718] hover:from-[#1a4f4d] hover:to-[#0b2324] text-teal-50 [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-teal-300/75 border-x-teal-400/45 border-b-[#02050d]'
                  }`}
                >
                  <span className="min-w-0 break-words leading-snug">
                    🛡 {lang === 'en' ? 'Away Mode (Protective Dome · 4h/Day Free)' : 'Modo Ausente (Cúpula Protectora · 4h/Día Gratis)'}
                  </span>
                  <span className="text-[10.5px] font-bold font-mono-num px-2 py-0.5 rounded bg-black/55 text-teal-100 shrink-0">
                    {isAwayModeDomeActive(myBase?.awayModeUntil ?? currentPlayer.awayModeUntil)
                      ? getAwayModeRemainingTime(
                          myBase?.awayModeUntil ?? currentPlayer.awayModeUntil
                        ).formatted
                      : currentPlayer.awayModeScheduled
                      ? lang === 'en'
                        ? 'SCHEDULED'
                        : 'PROGRAMADA'
                      : lang === 'en'
                      ? '4h FREE'
                      : '4h GRATIS'}
                  </span>
                </button>

                <div className="col-span-2 pt-2 mt-0.5 border-t border-sky-500/35 grid grid-cols-2 gap-2">
                  {/* Segmento Configuración: al presionarlo abre la Ventana de Configuración */}
                  <button
                    type="button"
                    data-testid="menu-configuracion-btn"
                    onClick={() => {
                      setActiveDockTab((prev) => (prev === 'config' ? null : 'config'));
                    }}
                    className={`col-span-2 w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                      activeDockTab === 'config'
                        ? 'bg-gradient-to-b from-sky-300 via-sky-400 to-sky-600 text-slate-950 border-t-white border-x-sky-200 border-b-sky-900 translate-y-[1px]'
                        : 'bg-gradient-to-b from-[#1d3773] via-[#132550] to-[#0a1430] hover:from-[#26468c] hover:to-[#102046] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-sky-300/75 border-x-sky-400/45 border-b-[#02050d]'
                    }`}
                  >
                    <span className="min-w-0 break-words">[X] {t.menuSettings}</span>
                    <span className="text-[10.5px] font-bold font-mono-num px-2 py-0.5 rounded bg-black/55 text-sky-100 shrink-0">
                      [X] · {isMuted || audioVolume <= 0 ? 'MUTE' : `${audioVolume}%`}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="toggle-autohide-hud-btn"
                    onClick={() => {
                      const next = !autoHideHud;
                      setAutoHideHud(next);
                      if (next) {
                        setIsBottomMenuOpen(false);
                        setIsTopStripHovered(false);
                        showNotice(
                          lang === 'en'
                            ? 'Hide Menus & Info enabled: hover the top-most strip of the screen to reveal them.'
                            : 'Ocultar Menús e Información activado: pasa el mouse por la última franjita superior del escenario para mostrarlos.'
                        );
                      } else {
                        showNotice(
                          lang === 'en'
                            ? 'Hide Menus & Info disabled.'
                            : 'Ocultar Menús e Información desactivado.'
                        );
                      }
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-[12px] font-extrabold tracking-[0.01em] transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                      autoHideHud
                        ? 'bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 text-slate-950 border-t-white border-x-emerald-200 border-b-emerald-900'
                        : 'bg-gradient-to-b from-[#2a234b] via-[#1a1532] to-[#0d0b1d] hover:from-[#362d60] hover:to-[#141129] text-amber-100 [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-amber-300/75 border-x-amber-500/45 border-b-[#04060e]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="min-w-0 break-words leading-snug">[H] {t.menuAutoHide}</span>
                      <span className="text-[10px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-black/55 shrink-0">
                        {autoHideHud ? t.activeTag : t.offTag}
                      </span>
                    </div>
                    <div className={`text-[11px] font-medium mt-1 leading-snug ${autoHideHud ? 'text-slate-900' : 'text-amber-100/90'}`}>
                      {t.menuAutoHideHint}
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid="toggle-hide-tutorial-btn"
                    onClick={() => {
                      const next = !hideTutorialInfo;
                      setHideTutorialInfo(next);
                      if (next && !statusBannerBypassRef.current) {
                        setStatusBanner(null);
                      }
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-[12px] font-extrabold tracking-[0.01em] transition-all cursor-pointer border-t-2 border-x border-b-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${
                      hideTutorialInfo
                        ? 'bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 text-slate-950 border-t-white border-x-emerald-200 border-b-emerald-900'
                        : 'bg-gradient-to-b from-[#1a375e] via-[#102340] to-[#081326] hover:from-[#23487a] hover:to-[#0e1f3a] text-sky-50 [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-sky-300/75 border-x-sky-500/45 border-b-[#04060e]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="min-w-0 break-words leading-snug">[U] {t.menuHideTutorial}</span>
                      <span className="text-[10px] font-bold font-mono-num px-1.5 py-0.5 rounded bg-black/55 shrink-0">
                        {hideTutorialInfo ? t.activeTag : t.offTag}
                      </span>
                    </div>
                    <div className={`text-[11px] font-medium mt-1 leading-snug ${hideTutorialInfo ? 'text-slate-900' : 'text-sky-100/90'}`}>
                      {t.menuHideTutorialHint}
                    </div>
                  </button>

                  {/* Botón Regresar al Menú Principal dentro del menú del juego */}
                  <button
                    type="button"
                    data-testid="menu-return-main-menu-btn"
                    onClick={handleReturnToMainMenu}
                    className="col-span-2 w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-extrabold tracking-[0.015em] leading-snug transition-all cursor-pointer bg-gradient-to-b from-rose-500 via-rose-600 to-rose-800 hover:from-rose-400 hover:to-rose-700 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)] border-t-2 border-t-rose-200 border-x border-x-rose-400/60 border-b-[4px] border-b-rose-950 shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
                  >
                    <span className="min-w-0 break-words">
                      🏠 [Q] {lang === 'en' ? 'Return to Main Menu' : 'Regresar al Menú Principal'}
                    </span>
                    <span className="text-[10.5px] font-bold font-mono-num px-2 py-0.5 rounded bg-black/55 text-rose-100 shrink-0">
                      [Q]
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Fila inferior derecha: Botones con la figura y el nombre de la Super Arma al lado del botón de Menú abajo (como iconos del mismo tamaño y forma w-14 h-14 rounded-full del botón de Menú) */}
            <div className="flex items-center gap-2">
              {myBase &&
                Array.isArray(myBase.superWeapons) &&
                myBase.superWeapons.length > 0 && (
                  <div
                    data-testid="bottom-super-weapons-quickbar"
                    className="flex items-center gap-2"
                  >
                    {myBase.superWeapons.map((sw) => {
                      const spec = SUPER_WEAPON_CATALOG[sw.typeId];
                      if (!spec) return null;
                      const isAtomicPlasma = sw.typeId === 'atomic_plasma';
                      const isAntiAtomicShield = sw.typeId === 'anti_atomic_shield';
                      const maxUsesForSw = isAtomicPlasma
                        ? ATOMIC_PLASMA_MAX_USES
                        : isAntiAtomicShield
                        ? ANTI_ATOMIC_SHIELD_MAX_USES
                        : SUPER_WEAPON_MAX_USES;
                      const remUses = sw.remainingUses ?? maxUsesForSw;
                      const cooldownRemMs = getSuperWeaponCooldownRemainingMs(
                        sw.cooldownUntil,
                        Date.now()
                      );
                      const isShieldCurrentlyActive = Boolean(
                        isAntiAtomicShield &&
                          myBase.activeAntiAtomicShield &&
                          myBase.activeAntiAtomicShield.expiresAt > Date.now()
                      );
                      const isThisActive =
                        myBase.activeSuperWeapon?.id === sw.id || isShieldCurrentlyActive;
                      const isThisAtomicReadyToAim =
                        isAtomicPlasma &&
                        myBase.activeSuperWeapon?.id === sw.id &&
                        myBase.activeSuperWeapon?.atomicPlasmaState === 'ready_to_aim';
                      const isOnCooldown =
                        !isThisActive && !isAntiAtomicShield && cooldownRemMs > 0;
                      const cooldownSec = Math.ceil(cooldownRemMs / 1000);
                      const isDisabled = isThisAtomicReadyToAim
                        ? false
                        : (isAntiAtomicShield
                            ? isShieldCurrentlyActive
                            : Boolean(myBase.activeSuperWeapon)) ||
                          myBase.isDestroyed ||
                          isOnCooldown ||
                          remUses <= 0;
                      return (
                        <button
                          key={sw.id}
                          type="button"
                          data-testid={`quick-super-weapon-btn-${sw.id}`}
                          disabled={isDisabled}
                          title={
                            isThisAtomicReadyToAim
                              ? lang === 'en'
                                ? `${spec.name} (Lv. ${sw.level}) — Click to select red targeting crosshair`
                                : `${spec.name} (Nv. ${sw.level}) — Clic para seleccionar mira roja y disparar`
                              : isAtomicPlasma
                              ? lang === 'en'
                                ? `${spec.name} (Lv. ${sw.level} · 1 single use) — Click to deploy on your Base`
                                : `${spec.name} (Nv. ${sw.level} · 1 solo uso) — Clic para desplegar en tu Base`
                              : isAntiAtomicShield
                              ? lang === 'en'
                                ? `${spec.name} (${remUses}/${maxUsesForSw} activations) — Green transparent plasma shield (-40% Atomic Plasma damage)`
                                : `${spec.name} (${remUses}/${maxUsesForSw} activaciones) — Escudo de plasma verde y transparente (-40% daño de Atomic Plasma)`
                              : isOnCooldown
                              ? `${spec.name} (Nv. ${sw.level}) — Enfriamiento individual: ${cooldownSec}s · Usos restantes: ${remUses}/${maxUsesForSw}`
                              : `${spec.name} (Nv. ${sw.level} · Usos: ${remUses}/${maxUsesForSw}) — Clic para desplegar en tu Base (2 min activa, 2 min enfriamiento individual)`
                          }
                          onClick={() => {
                            if (isThisAtomicReadyToAim) {
                              selectedShipIdsRef.current = [];
                              setSelectedShipIds([]);
                              setCommandMode(null);
                              setDefensePlacementMode(null);
                              setFlagPlacementMode(null);
                              setSelectedDefenseId(null);
                              setIsAtomicPlasmaAiming((prev) => !prev);
                              return;
                            }
                            sendAction('activate_super_weapon', {
                              superWeaponId: sw.id,
                              typeId: sw.typeId,
                            });
                          }}
                          className={`relative w-14 h-14 rounded-full flex flex-col items-center justify-center border-t-2 border-x-2 border-b-[4px] backdrop-blur-md shadow-[0_8px_20px_rgba(0,0,0,0.65)] transition-all overflow-hidden ${
                            isThisAtomicReadyToAim
                              ? isAtomicPlasmaAiming
                                ? 'cursor-pointer bg-gradient-to-b from-rose-400 via-red-600 to-rose-900 text-white border-t-white border-x-rose-200 border-b-rose-950 ring-2 ring-rose-300 scale-105'
                                : 'cursor-pointer bg-gradient-to-b from-sky-200 via-sky-500 to-slate-900 text-white border-t-white border-x-sky-200 border-b-slate-950 ring-2 ring-sky-300 hover:scale-105'
                              : isDisabled
                              ? 'opacity-50 cursor-not-allowed bg-[#0c1428]/85 border-slate-600'
                              : isAtomicPlasma
                              ? 'cursor-pointer bg-gradient-to-b from-[#334d75]/95 via-[#18294a]/95 to-[#081024]/95 hover:from-[#436496] hover:to-[#0f1c3b] text-white border-t-sky-100 border-x-sky-300/80 border-b-[#02050d] hover:scale-105'
                              : 'cursor-pointer bg-gradient-to-b from-[#172a54]/90 via-[#0d1938]/92 to-[#060c1d]/95 hover:from-[#213b73]/95 hover:to-[#0b1636] text-white border-t-amber-300/85 border-x-sky-400/60 border-b-[#02050d] hover:scale-105'
                          }`}
                        >
                          <div className="-mt-1.5 pointer-events-none">
                            <SuperWeapon25DPreviewCanvas
                              typeId={sw.typeId}
                              level={sw.level}
                              width={36}
                              height={28}
                              transparentBg
                            />
                          </div>
                          <span className="px-1 text-[7.5px] font-extrabold tracking-tight leading-[8.5px] text-center text-amber-200 line-clamp-2 max-w-[50px]">
                            {isThisAtomicReadyToAim
                              ? lang === 'en'
                                ? 'AIM'
                                : 'MIRA'
                              : isOnCooldown
                              ? `${cooldownSec}s`
                              : spec.name}
                          </span>
                          <span className="absolute top-0.5 right-1 text-[7.5px] font-mono-num font-black text-emerald-300 drop-shadow">
                            N{sw.level}
                          </span>
                          <span className="absolute top-0.5 left-1 text-[7px] font-mono-num font-black text-sky-300 drop-shadow">
                            {remUses}/{maxUsesForSw}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

              <button
                type="button"
                data-testid="bottom-right-menu-btn"
                onClick={() => setIsBottomMenuOpen((prev) => !prev)}
                className={`w-14 h-14 rounded-full flex flex-col items-center justify-center gap-0.5 border-t-2 border-x-2 border-b-[4px] backdrop-blur-md shadow-[0_8px_20px_rgba(0,0,0,0.65)] transition-all cursor-pointer ${
                  isBottomMenuOpen || activeDockTab
                    ? 'bg-gradient-to-b from-sky-300 via-sky-400 to-sky-600 text-slate-950 border-t-white border-x-sky-200 border-b-sky-900 ring-2 ring-sky-300/60 translate-y-[1px]'
                    : 'bg-gradient-to-b from-[#152852]/85 via-[#0c1836]/88 to-[#060c1d]/90 hover:from-[#1d356b]/90 hover:to-[#09122b]/95 text-white border-t-sky-300/75 border-x-sky-400/50 border-b-[#02050d]'
                }`}
                aria-expanded={isBottomMenuOpen}
                aria-label="Menu"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                >
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </svg>
                <span className="text-[10px] font-extrabold tracking-wide leading-none">
                  {t.menuButtonLabel}
                </span>
              </button>
            </div>
          </div>

          {/* BOTTOM-LEFT CORNER: 2.5D Round "Chat" Button & Expandable Online Chat Panel (General & Allies, EN/ES Auto-Translate, Max 30 Msgs, 3s Cooldown, Font 11-16) */}
          <OnlineChatWidget
            lang={lang}
            currentPlayer={currentPlayer}
            players={world.players}
            chatMessages={world.chatMessages || []}
            onUpdateMenuPreferences={queueSaveMenuPreferences}
            onSendMessage={(channel, text, taggedUsername) => {
              sendAction('send_chat_message', {
                channel,
                text,
                taggedUsername,
              });
            }}
          />
          </div>
        </>
      )}

      {/* Ventanita de alerta en la parte derecha cuando otro usuario envía un mensaje por Mensajería */}
      {gameState === 'playing' && currentPlayer && incomingDirectMessagePopups.length > 0 && (
        <div
          data-testid="direct-message-alert-stack"
          className="fixed right-4 top-24 z-[75] flex flex-col gap-2.5 w-80 max-w-[calc(100vw-2rem)] pointer-events-none"
        >
          {incomingDirectMessagePopups.map((msg) => (
            <div
              key={msg.id}
              data-testid={`direct-message-alert-card-${msg.id}`}
              className="pointer-events-auto rounded-2xl border-2 border-sky-400/80 bg-gradient-to-br from-slate-900/98 via-[#0e1b36]/98 to-slate-950/98 shadow-[0_10px_34px_rgba(14,165,233,0.4)] backdrop-blur-md p-3.5 text-slate-100 animate-in fade-in slide-in-from-right-4 duration-200"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8] animate-pulse shrink-0" />
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300 truncate">
                    {lang === 'en' ? 'New Message Received' : 'Nuevo Mensaje Recibido'}
                  </span>
                </div>
                <button
                  type="button"
                  data-testid={`direct-message-alert-close-btn-${msg.id}`}
                  aria-label={lang === 'en' ? 'Close message alert' : 'Cerrar alerta de mensaje'}
                  title={lang === 'en' ? 'Close' : 'Cerrar'}
                  onClick={() =>
                    setIncomingDirectMessagePopups((prev) => prev.filter((p) => p.id !== msg.id))
                  }
                  className="rounded-lg border border-slate-700/80 bg-slate-800/80 hover:bg-slate-700 px-1.5 py-0.5 text-[11px] font-extrabold text-slate-300 hover:text-white transition cursor-pointer shrink-0"
                >
                  ✕
                </button>
              </div>

              <div className="mt-2 space-y-1">
                <p className="text-xs text-slate-200 leading-snug">
                  {lang === 'en' ? 'Message sent by' : 'Mensaje enviado por'}{' '}
                  <strong data-no-translate="true" className="text-white font-extrabold">
                    {msg.senderName}
                  </strong>
                </p>
                {msg.subject && (
                  <p className="text-[11px] font-semibold text-sky-200/90 truncate">
                    {msg.subject}
                  </p>
                )}
              </div>

              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  data-testid={`direct-message-alert-dismiss-btn-${msg.id}`}
                  onClick={() =>
                    setIncomingDirectMessagePopups((prev) => prev.filter((p) => p.id !== msg.id))
                  }
                  className="rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700 px-2.5 py-1.5 text-[11px] font-bold text-slate-300 transition cursor-pointer"
                >
                  {lang === 'en' ? 'Close' : 'Cerrar'}
                </button>
                <button
                  type="button"
                  data-testid={`direct-message-alert-view-btn-${msg.id}`}
                  onClick={() => {
                    setIncomingDirectMessagePopups((prev) => prev.filter((p) => p.id !== msg.id));
                    setFocusedInboxMessageId(msg.id);
                    setActiveDockTab('messages');
                    if (!msg.read || !msg.alertDismissed) {
                      void sendAction('mark_message_read', { messageId: msg.id });
                    }
                  }}
                  className="rounded-lg border border-sky-300/80 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-300 hover:to-cyan-300 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wide text-slate-950 shadow-md transition cursor-pointer"
                >
                  {lang === 'en' ? 'View' : 'Ver'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tactical Command Drawer Modal */}
      {gameState === 'playing' && currentPlayer && (
        <CommandDrawerModal
          activeTab={activeDockTab}
          onClose={() => setActiveDockTab(null)}
          initialSelectedMessageId={focusedInboxMessageId}
          onClearInitialSelectedMessageId={() => setFocusedInboxMessageId(null)}
          world={world}
          currentPlayer={currentPlayer}
          activeZoneId={activeZoneId}
          onSelectZone={handleSelectZone}
          onAction={sendAction}
          isFreeBaseEligible={isFreeBaseEligible}
          isClaimingFreeBase={isClaimingFreeBase}
          onClaimFreeBase={handleClaimFreeBase}
          onFocusCoords={focusCameraOn}
          onUpdateMenuPreferences={queueSaveMenuPreferences}
          onViewBaseLocation={(baseId, x, y) => {
            if (baseId) {
              setSelectedBaseId(baseId);
            }
            focusCameraOn(x, y, 1.15);
          }}
          audioVolume={audioVolume}
          isMuted={isMuted}
          onChangeAudioVolume={handleSetAudioVolume}
          onIncreaseAudio={handleIncreaseAudio}
          onDecreaseAudio={handleDecreaseAudio}
          onToggleMuteAudio={handleToggleMuteAudio}
          musicVolume={musicVolume}
          isMusicMuted={isMusicMuted}
          musicTrackIndex={musicTrackIndex}
          onChangeMusicVolume={handleSetMusicVolume}
          onIncreaseMusic={handleIncreaseMusic}
          onDecreaseMusic={handleDecreaseMusic}
          onToggleMuteMusic={handleToggleMuteMusic}
          onSelectMusicTrack={handleSelectMusicTrack}
          onRandomizeMusicTrack={handleRandomizeMusicTrack}
          autoHideHud={autoHideHud}
          onToggleAutoHideHud={() => {
            const next = !autoHideHud;
            setAutoHideHud(next);
            if (next) {
              setIsBottomMenuOpen(false);
              setIsTopStripHovered(false);
            }
          }}
          hideTutorialInfo={hideTutorialInfo}
          onToggleHideTutorialInfo={() => {
            const next = !hideTutorialInfo;
            setHideTutorialInfo(next);
            if (next && !statusBannerBypassRef.current) {
              setStatusBanner(null);
            }
          }}
          lang={lang}
          onChangeLang={setLang}
          graphicsQuality={graphicsQuality}
          onChangeGraphicsQuality={handleChangeGraphicsQuality}
          onStartDefensePlacement={(typeId: DefenseTypeId) => {
            setActiveDockTab(null);
            selectedShipIdsRef.current = [];
            setSelectedShipIds([]);
            setCommandMode(null);
            setDefensePlacementMode({ mode: 'buy', typeId });
            if (myBase) {
              focusCameraOn(myBase.x, myBase.y, 1.0);
            }
            showNotice(
              `Selecciona en el mapa cualquier punto dentro del rango de tu base para colocar ${DEFENSE_CATALOG[typeId].name}.`
            );
          }}
          onStartDefenseRelocate={(defenseId: string, typeId: DefenseTypeId) => {
            setActiveDockTab(null);
            selectedShipIdsRef.current = [];
            setSelectedShipIds([]);
            setCommandMode(null);
            setFlagPlacementMode(null);
            setSelectedDefenseId(defenseId);
            setDefensePlacementMode({ mode: 'relocate', defenseId, typeId });
            if (myBase) {
              focusCameraOn(myBase.x, myBase.y, 1.0);
            }
            showNotice(
              `Haz clic en cualquier punto del rango defensivo de tu base para reubicar ${DEFENSE_CATALOG[typeId].name}.`
            );
          }}
          onStartFlagPlacement={(flagId: string) => {
            setActiveDockTab(null);
            selectedShipIdsRef.current = [];
            setSelectedShipIds([]);
            setCommandMode(null);
            setDefensePlacementMode(null);
            setSelectedDefenseId(null);
            setFlagPlacementMode(flagId);
            if (myBase) {
              focusCameraOn(myBase.x, myBase.y, 1.35);
            }
            showNotice(
              'Haz clic en cualquier parte de tu Base Estelar para adherir la bandera en ese punto.'
            );
          }}
          onStartAtomicPlasmaAim={() => {
            setActiveDockTab(null);
            selectedShipIdsRef.current = [];
            setSelectedShipIds([]);
            setCommandMode(null);
            setDefensePlacementMode(null);
            setFlagPlacementMode(null);
            setSelectedDefenseId(null);
            setIsAtomicPlasmaAiming(true);
            showNotice(
              lang === 'en'
                ? 'Atomic Plasma crosshair active: click anywhere on the map to launch, or press Backspace / Cancel.'
                : 'Mira roja de Atomic Plasma activa: haz clic en cualquier punto del mapa para lanzar, o pulsa Cancelar [Backspace].',
              true
            );
          }}
        />
      )}

      {/* VENTANA DE INTERCAMBIO DE LA NAVE "BLESS" (50, 150 y 350 Crystal + Animación tipo Ruleta de 5 segundos debajo) */}
      {gameState === 'playing' && currentPlayer && isBlessExchangeOpen && (
        <div
          data-testid="bless-exchange-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl rounded-2xl bg-gradient-to-b from-[#0b1631] via-[#081024] to-[#050914] border-2 border-sky-400/75 shadow-[0_0_45px_rgba(37,99,235,0.65)] p-5 text-white space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-sky-500/30 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-600 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    Nave Transportadora "Bless"
                  </span>
                  <span className="px-2 py-0.5 rounded bg-rose-600/85 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    Nivel 1 · Hangar de Flotas
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-white mt-1">
                  Intercambio de Cristal por Naves y Defensas Nivel 1
                </h2>
                <p className="text-xs text-slate-300">
                  Selecciona cuánto Cristal entregar a la nave{' '}
                  <strong className="text-sky-300">Bless</strong> y presiona{' '}
                  <strong className="text-amber-300">Intercambiar</strong> para girar la ruleta de 5
                  segundos.
                </p>
              </div>
              <button
                type="button"
                data-testid="close-bless-exchange-modal-btn"
                disabled={blessRouletteState.status === 'spinning'}
                onClick={() => {
                  setIsBlessExchangeOpen(false);
                  setBlessRouletteState({ status: 'idle', tier: null, highlightIdx: 0 });
                }}
                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-45 text-xs font-bold text-slate-200 cursor-pointer"
              >
                Cerrar ✕
              </button>
            </div>

            {/* Cristal actual del comandante y aviso del límite de sobre-capacidad (+50 naves de combate y +25 defensas) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-slate-950/85 border border-sky-500/35 text-xs">
              <div>
                <div className="text-slate-200 font-semibold">
                  Cristal disponible en tu Base Estelar:
                </div>
                <div className="text-[10px] text-emerald-300">
                  Puedes obtener hasta +50 naves de batalla y hasta +25 defensas por encima de la
                  capacidad del nivel de tu base. Máximo 2 intercambios por cada segmento en cada
                  aparición.
                </div>
              </div>
              <span className="flex items-center gap-1.5 font-mono-num text-sm font-extrabold text-sky-300 shrink-0">
                <EnergyCrystalIcon className="w-4 h-4" />
                {Math.round(currentPlayer.crystals).toLocaleString()} Cristal
              </span>
            </div>

            {/* Las 3 opciones de intercambio: 50, 150 y 350 Crystal (máximo 2 veces cada segmento por aparición) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  tier: 50 as BlessExchangeTier,
                  title: '50 Crystal',
                  subtitle: '1 Defensa Nivel 1 al Azar',
                  items: [
                    'Torreta Cinética (Nv.1)',
                    'Lanzamisiles Orbital (Nv.1)',
                    'Cañón de Plasma (Nv.1)',
                    'Torre Escudo Iónico (Nv.1)',
                  ],
                  deliveryNote:
                    'Una pequeña nave auxiliar la lleva a tu base a 175 u/s con cubierta de plasma anti-ataques.',
                  accent: 'border-amber-400/70 from-amber-950/45 to-slate-950',
                },
                {
                  tier: 150 as BlessExchangeTier,
                  title: '150 Crystal',
                  subtitle: '1 de las 2 Naves Económicas Nv.1',
                  items: [
                    'Interceptor Vanguardia (Nv.1)',
                    'Caza Solar Áureo (Nv.1)',
                  ],
                  deliveryNote:
                    'La nave viaja a velocidad Nivel 1 hasta 50 u de tu base con cubierta de plasma anti-ataques.',
                  accent: 'border-sky-400/70 from-sky-950/45 to-slate-950',
                },
                {
                  tier: 350 as BlessExchangeTier,
                  title: '350 Crystal',
                  subtitle: '1 de las 3 Naves Costosas Nv.1',
                  items: [
                    'Fragata Esmeralda (Nv.1)',
                    'Destructor Nébula (Nv.1)',
                    'Cruser Imperial (Nv.1)',
                  ],
                  deliveryNote:
                    'La nave pesada viaja a velocidad Nivel 1 hasta 50 u de tu base con cubierta de plasma anti-ataques.',
                  accent: 'border-rose-400/70 from-rose-950/45 to-slate-950',
                },
              ].map((opt) => {
                const isSelected = selectedBlessTier === opt.tier;
                const canAfford = currentPlayer.crystals >= opt.tier;
                const segCheck = canPlayerExchangeBlessSegment(
                  world.blessState?.exchangesByPlayer,
                  currentPlayerId,
                  opt.tier
                );
                return (
                  <button
                    key={opt.tier}
                    type="button"
                    data-testid={`bless-tier-btn-${opt.tier}`}
                    disabled={blessRouletteState.status === 'spinning' || !segCheck.allowed}
                    onClick={() => {
                      if (!segCheck.allowed) return;
                      setSelectedBlessTier(opt.tier);
                      if (blessRouletteState.status === 'completed') {
                        setBlessRouletteState({ status: 'idle', tier: opt.tier, highlightIdx: 0 });
                      }
                    }}
                    className={`text-left p-3.5 rounded-xl bg-gradient-to-b ${opt.accent} border-2 transition-all flex flex-col justify-between ${
                      !segCheck.allowed
                        ? 'opacity-50 cursor-not-allowed'
                        : isSelected
                        ? 'ring-2 ring-white border-white scale-[1.01] shadow-lg cursor-pointer'
                        : 'opacity-90 hover:opacity-100 cursor-pointer'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-extrabold font-mono-num text-sky-300">
                          {opt.title}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            !segCheck.allowed
                              ? 'bg-rose-500/30 text-rose-200 border border-rose-400/50'
                              : canAfford
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                          }`}
                        >
                          {!segCheck.allowed
                            ? `Agotado (${segCheck.used}/${segCheck.maxAllowed})`
                            : canAfford
                            ? `Disponible (${segCheck.used}/${segCheck.maxAllowed})`
                            : `Falta Cristal (${segCheck.used}/${segCheck.maxAllowed})`}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white mt-1">{opt.subtitle}</div>
                      <div className="text-[10px] font-mono-num text-amber-300 mt-0.5">
                        Intercambios en esta aparición: {segCheck.used}/{segCheck.maxAllowed}
                      </div>
                      <ul className="mt-2 space-y-1 text-[11px] text-slate-300">
                        {opt.items.map((it) => (
                          <li key={it} className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-3 pt-2 border-t border-white/10 text-[10px] text-slate-400 leading-tight">
                      {opt.deliveryNote}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Botón Intercambiar (se activa al seleccionar una de las 3 cantidades y si no ha superado 2/2 en ese segmento) */}
            {(() => {
              const selectedSegmentCheck = selectedBlessTier
                ? canPlayerExchangeBlessSegment(
                    world.blessState?.exchangesByPlayer,
                    currentPlayerId,
                    selectedBlessTier
                  )
                : null;
              const isConfirmDisabled =
                !selectedBlessTier ||
                blessRouletteState.status === 'spinning' ||
                currentPlayer.crystals < (selectedBlessTier ?? 999999) ||
                (selectedSegmentCheck ? !selectedSegmentCheck.allowed : true);

              return (
                <div className="flex items-center justify-center pt-1">
                  <button
                    type="button"
                    data-testid="bless-confirm-exchange-btn"
                    disabled={isConfirmDisabled}
                    onClick={handleStartBlessExchange}
                    className="w-full md:w-80 py-2.5 px-6 rounded-xl bg-gradient-to-r from-sky-400 via-blue-500 to-rose-500 hover:from-sky-300 hover:via-blue-400 hover:to-rose-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-sm uppercase tracking-wider shadow-lg cursor-pointer transition-all"
                  >
                    {blessRouletteState.status === 'spinning'
                      ? 'Girando Ruleta Bless (5s)...'
                      : selectedBlessTier && selectedSegmentCheck && !selectedSegmentCheck.allowed
                      ? `Límite ${selectedSegmentCheck.used}/${selectedSegmentCheck.maxAllowed} en ${selectedBlessTier} Crystal`
                      : selectedBlessTier
                      ? `Intercambiar por ${selectedBlessTier} Crystal (${
                          selectedSegmentCheck?.used ?? 0
                        }/${BLESS_MAX_EXCHANGES_PER_SEGMENT_PER_APPEARANCE})`
                      : 'Selecciona 50, 150 o 350 Crystal'}
                  </button>
                </div>
              );
            })()}

            {/* Área inferior de la ventana: Animación tipo Ruleta de 5 segundos pasando las cosas que tiene la nave */}
            {(() => {
              const activeTier = blessRouletteState.tier ?? selectedBlessTier ?? 50;
              const rouletteItems =
                activeTier === 50
                  ? [
                      { name: 'Torreta Cinética', kind: 'Defensa Nv.1', color: '#fbbf24' },
                      { name: 'Lanzamisiles Orbital', kind: 'Defensa Nv.1', color: '#f97316' },
                      { name: 'Cañón de Plasma', kind: 'Defensa Nv.1', color: '#a855f7' },
                      { name: 'Torre Escudo Iónico', kind: 'Defensa Nv.1', color: '#10b981' },
                    ]
                  : activeTier === 150
                  ? [
                      { name: 'Interceptor Vanguardia', kind: 'Nave Económica Nv.1', color: '#38bdf8' },
                      { name: 'Caza Solar Áureo', kind: 'Nave Económica Nv.1', color: '#f59e0b' },
                    ]
                  : [
                      { name: 'Fragata Esmeralda', kind: 'Nave Costosa Nv.1', color: '#10b981' },
                      { name: 'Destructor Nébula', kind: 'Nave Costosa Nv.1', color: '#a855f7' },
                      { name: 'Cruser Imperial', kind: 'Nave Costosa Nv.1', color: '#ef4444' },
                    ];

              return (
                <div
                  data-testid="bless-roulette-box"
                  className="p-3.5 rounded-xl bg-slate-950/95 border border-sky-500/45 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold uppercase tracking-wider text-sky-300">
                      Ruleta de Carga de la Nave Bless ({activeTier} Crystal)
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-400">
                      {blessRouletteState.status === 'spinning'
                        ? 'SORTEANDO CARGA DEL HANGAR (5 SEGUNDOS)...'
                        : blessRouletteState.status === 'completed'
                        ? '¡INTERCAMBIO COMPLETADO Y EN CAMINO!'
                        : 'Lista para girar'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {rouletteItems.map((item, idx) => {
                      const isHighlighted =
                        blessRouletteState.status === 'spinning'
                          ? blessRouletteState.highlightIdx % rouletteItems.length === idx
                          : blessRouletteState.status === 'completed'
                          ? Boolean(blessRouletteState.rewardName?.includes(item.name))
                          : false;
                      return (
                        <div
                          key={item.name}
                          className={`p-2.5 rounded-lg border text-center transition-all ${
                            isHighlighted
                              ? 'bg-sky-500/30 border-white ring-2 ring-sky-300 scale-105 shadow-[0_0_18px_rgba(56,189,248,0.75)]'
                              : 'bg-slate-900/80 border-slate-800 opacity-75'
                          }`}
                        >
                          <div
                            className="w-3 h-3 rounded-full mx-auto mb-1"
                            style={{ backgroundColor: item.color }}
                          />
                          <div className="text-xs font-extrabold text-white truncate">
                            {item.name}
                          </div>
                          <div className="text-[10px] font-mono-num text-sky-300">{item.kind}</div>
                        </div>
                      );
                    })}
                  </div>

                  {blessRouletteState.status === 'completed' && blessRouletteState.rewardName && (
                    <div
                      data-testid="bless-roulette-result"
                      className="p-2.5 rounded-lg bg-emerald-950/80 border border-emerald-400/70 text-center text-xs font-bold text-emerald-200"
                    >
                      ¡Obtuviste{' '}
                      <span className="text-white underline">{blessRouletteState.rewardName}</span>{' '}
                      (Nivel 1)!{' '}
                      {blessRouletteState.rewardKind === 'defense'
                        ? 'Una pequeña nave auxiliar con cubierta de plasma anti-ataques la lleva hacia tu base a 175 u/s.'
                        : 'La nave se dirige hacia tu base (hasta 50 u) protegida con cubierta de plasma anti-ataques.'}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* VENTANA SWAP: EXCHANGE WBLESS (0xCF3a7ACd066Aa9556E000F59199338bCE92AF850) ⇄ BLOCK EN RED BLESSING (ID 797966) */}
      <BlessExchangeSwapModal
        isOpen={isTokenSwapOpen || isMainMenuWaitlistSwapOpen}
        onClose={() => {
          setIsTokenSwapOpen(false);
          setOpenExchangeWithDivi(false);
          setIsMainMenuWaitlistSwapOpen(false);
        }}
        lang={lang}
        playerId={currentPlayer?.id ?? null}
        playerBlocks={currentPlayer?.blocks ?? 0}
        connectedWalletMasked={currentPlayer?.connectedWalletMasked ?? null}
        isMainMenuWaitlistExchange={
          gameState === 'title' &&
          isMainMenuWaitlistSwapOpen &&
          baseOccupancyStatus.shouldShowWaitlistOnMainMenu
        }
        mainMenuPurchasedBlocks={currentPlayer?.mainMenuPurchasedBlocks ?? 0}
        mainMenuPurchaseRateBlocksPerToken={
          currentPlayer?.mainMenuPurchaseRateBlocksPerToken ?? 200
        }
        exchangeSellBlocksLocked={Boolean(currentPlayer?.exchangeSellBlocksLocked)}
        playerSessionToken={playerSessionToken}
        playerDiviPurchasedBlocks={currentPlayer?.diviPurchasedBlocks ?? 0}
        playerUnlockedSellExchangeAssetKeys={currentPlayer?.unlockedSellExchangeAssetKeys ?? []}
        initialSelectDivi={openExchangeWithDivi}
        onOpenDiviWallet={() => {
          setIsTokenSwapOpen(false);
          setOpenExchangeWithDivi(false);
          setIsDiviWalletOpen(true);
        }}
        onSwapCompleted={(updatedWorld, noticeMsg) => {
          const maybeWorld = updatedWorld as GalaxyWorldState | null;
          if (maybeWorld && Array.isArray(maybeWorld.bases)) {
            worldRef.current = maybeWorld;
            setWorld(maybeWorld);
          }
          soundEngine.playUpgradeChime();
          setWaitlistBannerMsg({ type: 'success', text: noticeMsg });
          showNotice(noticeMsg, true);
        }}
      />

      {/* WALLET INTERNA NON-CUSTODIAL DIVI MAINNET (IronDivi · Sin Testnet · Sin MetaMask) */}
      <DiviWalletModal
        isOpen={isDiviWalletOpen}
        onClose={() => setIsDiviWalletOpen(false)}
        lang={lang}
        playerId={currentPlayer?.id ?? null}
        playerUsername={currentPlayer?.username ?? null}
        playerSessionToken={playerSessionToken}
        diviWalletEnabledForUsers={Boolean(world.diviWalletEnabledForUsers)}
        onOpenExchangeDivi={
          world.diviWalletEnabledForUsers
            ? () => {
                setIsDiviWalletOpen(false);
                setOpenExchangeWithDivi(true);
                setIsTokenSwapOpen(true);
              }
            : undefined
        }
      />

      {/* SECCIÓN / PÁGINA DE INFORMACIÓN DEL JUEGO EN 2.5D (Marrón Claro y Blanco · Accesible desde la Página Principal y desde el Menú) */}
      <GameEncyclopediaModal
        isOpen={isEncyclopediaOpen}
        onClose={() => setIsEncyclopediaOpen(false)}
        liveUpdates={world.liveUpdates}
        lang={lang}
        onChangeLang={setLang}
      />

      {/* VENTANA DENTRO DEL JUEGO: MENSAJE INFORMATIVO / PRIVADO DEL ADMINISTRADOR */}
      {(() => {
        const unreadBroadcasts: AdminBroadcastMessageItem[] =
          getPendingUnreadAdminBroadcastsForUser(
            world.adminBroadcastMessages,
            dismissedAdminBroadcastIds,
            Date.now(),
            currentPlayerId
          );
        const activeBroadcast = unreadBroadcasts[0] || null;
        if (!activeBroadcast) return null;
        const isPrivateAdminMsg = Boolean(activeBroadcast.targetPlayerId);
        const localizedBroadcast = getLocalizedAdminBroadcastContent(activeBroadcast, lang);
        const broadcastDismissKey = getAdminBroadcastDismissKey(activeBroadcast);
        const displayTimestamp =
          activeBroadcast.sentAt || activeBroadcast.scheduledFor || activeBroadcast.createdAt;
        const formattedDateTime = new Date(displayTimestamp).toLocaleString(
          lang === 'en' ? 'en-US' : 'es-ES',
          {
            dateStyle: 'medium',
            timeStyle: 'short',
          }
        );

        return (
          <div
            data-testid="admin-informative-message-overlay"
            className="fixed inset-0 z-[9500] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 select-text"
          >
            <div
              data-testid="admin-informative-message-window"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-informative-message-title"
              className={`w-full max-w-lg rounded-2xl border-2 bg-gradient-to-b from-slate-900 via-slate-950 to-[#060b19] overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${
                isPrivateAdminMsg
                  ? 'border-fuchsia-400/75 shadow-[0_0_60px_rgba(217,70,239,0.35)]'
                  : 'border-sky-400/70 shadow-[0_0_60px_rgba(56,189,248,0.35)]'
              }`}
            >
              {/* Encabezado Oficial */}
              <div
                className={`border-b px-5 py-4 flex items-center justify-between gap-3 ${
                  isPrivateAdminMsg
                    ? 'bg-gradient-to-r from-fuchsia-950/90 via-slate-900 to-indigo-950/90 border-fuchsia-500/45'
                    : 'bg-gradient-to-r from-sky-950/90 via-slate-900 to-indigo-950/90 border-sky-500/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-10 w-10 rounded-xl border flex items-center justify-center shadow-inner shrink-0 ${
                      isPrivateAdminMsg
                        ? 'bg-fuchsia-500/20 border-fuchsia-400/60 text-fuchsia-300'
                        : 'bg-sky-500/20 border-sky-400/60 text-sky-300'
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-block h-2 w-2 rounded-full animate-pulse ${
                          isPrivateAdminMsg ? 'bg-fuchsia-400' : 'bg-emerald-400'
                        }`}
                      />
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-widest ${
                          isPrivateAdminMsg ? 'text-fuchsia-300' : 'text-sky-300'
                        }`}
                      >
                        {isPrivateAdminMsg
                          ? lang === 'en'
                            ? 'Private Message · Only For You'
                            : 'Mensaje Privado · Solo Para Ti'
                          : lang === 'en'
                          ? 'Official Notice · Bless Galaxy'
                          : 'Comunicado Oficial · Bless Galaxy'}
                      </span>
                    </div>
                    <h2
                      id="admin-informative-message-title"
                      data-testid="admin-informative-message-title"
                      data-no-translate="true"
                      className="text-base sm:text-lg font-black tracking-wide text-white"
                    >
                      {localizedBroadcast.title}
                    </h2>
                  </div>
                </div>

                {unreadBroadcasts.length > 1 && (
                  <span
                    data-testid="admin-informative-message-queue-counter"
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-extrabold shrink-0 ${
                      isPrivateAdminMsg
                        ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                        : 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                    }`}
                  >
                    1 {lang === 'en' ? 'of' : 'de'} {unreadBroadcasts.length}
                  </span>
                )}
              </div>

              {/* Cuerpo del Mensaje traducido automáticamente al idioma del jugador */}
              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 border-b border-slate-800/80 pb-2.5">
                  <span className="font-semibold text-slate-300">
                    {lang === 'en' ? 'Sender:' : 'Remitente:'}{' '}
                    <strong className={isPrivateAdminMsg ? 'text-fuchsia-300' : 'text-sky-300'}>
                      {lang === 'en' ? 'Central Administration' : 'Administración Central'}
                    </strong>
                  </span>
                  <span
                    data-testid="admin-informative-message-datetime"
                    className="font-mono text-[11px] text-slate-400"
                  >
                    {formattedDateTime}
                  </span>
                </div>

                <div
                  data-testid="admin-informative-message-body"
                  data-no-translate="true"
                  className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 text-sm sm:text-base text-slate-100 leading-relaxed whitespace-pre-wrap break-words max-h-[55vh] overflow-y-auto shadow-inner font-medium"
                >
                  {localizedBroadcast.body}
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    data-testid="admin-informative-message-close-btn"
                    onClick={() => handleDismissAdminBroadcastMessage(broadcastDismissKey)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-300/80 bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-lg transition cursor-pointer"
                  >
                    <span>
                      {unreadBroadcasts.length > 1
                        ? lang === 'en'
                          ? 'Got it · View Next Message'
                          : 'Entendido · Ver Siguiente Mensaje'
                        : lang === 'en'
                        ? 'Got it · Close Message'
                        : 'Entendido · Cerrar Mensaje'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </main>
  );
}
