import React, { useEffect, useRef, useState } from 'react';
import {
  areOwnersAllied,
  areOwnersAtWar,
  DEFENSE_CATALOG,
  DefenseTypeId,
  formatUpgradeCountdown,
  GALAXY_HEIGHT,
  GALAXY_WIDTH,
  getBaseCapacities,
  getBaseUpgradeCost,
  getCrystalMineSpecsForBaseLevel,
  getCrystalRegenProgress,
  getDefenseStatsForBaseLevel,
  getDistanceBetweenPoints,
  getMinWarDeclarationDistanceFromBase,
  getShipStatsForLevel,
  MAX_ATTACK_HISTORY_PER_CASE,
  MAX_BASE_LEVEL,
  MAX_DEFENSE_LEVEL,
  MAX_DEFENSE_PLACEMENT_RADIUS,
  MAX_INBOX_MESSAGES,
  MAX_SHIP_LEVEL,
  MIN_DEFENSE_PLACEMENT_RADIUS,
  MIN_ZOOM,
  SHIP_CATALOG,
  ShipTypeId,
  BASE_INITIAL_PURCHASE_COST_BLOCKS,
  BASE_REBUILD_COST_BLOCKS,
  BASE_REBUILD_RECOVERY_DURATION_MS,
  buildGalaxyPlayerRankings,
  buildZoneClanRankings,
  BLESS2_CLAN_RANKING_REWARDS_BY_PLACE,
  getEffectiveBless2ClanRankingRewardsByPlace,
  CLAN_DESTROYED_UNITS_TOP7_BONUS_POINTS,
  getDestroyedBaseReconstructionStatus,
  RankingCategoryTab,
  GalaxyMarketOrder,
  GalaxyMarketTransaction,
  getMarketOrderDisplayTitleEs,
  MarketSegmentCase,
  MarketCategoryViewFilter,
  MAX_MARKET_HISTORY_PER_CASE,
  MIN_MARKET_CRYSTAL_ORDER_AMOUNT,
  MIN_MARKET_CRYSTAL_BUY_BLOCKS,
  MIN_MARKET_ORDER_VIEW_SCALE_PERCENT,
  MAX_MARKET_ORDER_VIEW_SCALE_PERCENT,
  clampMarketOrderViewScalePercent,
  calculateCrystalOrderTotalBlocks,
  calculateMarketCrystalPartialPurchase,
  canAcquireUnitWithOverCapacityLimit,
  filterMarketOrdersForView,
  MAX_OVER_CAPACITY_DEFENSES,
  MAX_OVER_CAPACITY_HARVESTERS,
  MAX_OVER_CAPACITY_WARSHIPS,
  sortMarketOrdersByCheapestFirst,
  validateMarketOrderCheapestFirstExecution,
  canPurchaseSuperWeaponForBase,
  ALL_SUPER_WEAPON_TYPE_IDS,
  getSuperWeaponCooldownRemainingMs,
  getSuperWeaponRangeThresholdForBaseLevel,
  getSuperWeaponStatsForLevel,
  MAX_BASE_SUPER_WEAPONS,
  normalizeBaseAutoSuperWeaponConfig,
  ORBITAL_MISSILE_SALVO_COUNT,
  SUPER_WEAPON_CATALOG,
  SUPER_WEAPON_MAX_LEVEL,
  SUPER_WEAPON_MAX_USES,
  SUPER_WEAPON_MIN_BASE_LEVEL,
  SUPER_WEAPON_VISUAL_SIZE,
  ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO,
  ATOMIC_PLASMA_FIRE_MIN_CRYSTALS,
  ATOMIC_PLASMA_MAX_DOME_RADIUS,
  ATOMIC_PLASMA_MAX_USES,
  ATOMIC_PLASMA_REPURCHASE_COOLDOWN_DAYS,
  ATOMIC_PLASMA_VISUAL_SIZE,
  ANTI_ATOMIC_SHIELD_MAX_USES,
  MIN_MENU_SECTION_FONT_SIZE,
  MAX_MENU_SECTION_FONT_SIZE,
  DEFAULT_MENU_SECTION_FONT_SIZE,
  clampMenuSectionFontSize,
  getAtomicPlasmaRepurchaseCooldownRemainingMs,
  SuperWeaponId,
  buildGalaxyZoneSummaries,
  calculateBatchDefenseUpgradeCost,
  calculateBatchShipUpgradeCost,
  getZoneBounds,
  normalizeZoneId,
  AWAY_MODE_FREE_DAILY_DURATION_MS,
  AWAY_MODE_MAX_DAILY_FREE_PAUSES,
  AWAY_MODE_EXTRA_HOUR_COST_BLOCKS,
  AWAY_MODE_MAX_PAID_DAYS,
  AWAY_MODE_MAX_PAID_HOURS,
  AWAY_MODE_ZONE_DISTRIBUTION_RATIO,
  AWAY_MODE_MIN_NO_COMBAT_MS,
  getEffectiveCrystalBridgeNanobotCount,
  isAwayModeDomeActive,
  getAwayModeRemainingTime,
  syncPlayerDailyAwayModeQuota,
  getAwayModeNoCombatStatus,
  calculateAwayModePaidCostAndDistribution,
  HANGAR_SHIP_PURCHASE_SHORTCUTS,
  HANGAR_DEFENSE_PURCHASE_SHORTCUTS,
  resolveHangarPurchaseKeyboardShortcut,
  PlayerMenuPreferences,
  ALLOWED_GRAPHICS_QUALITY_LEVELS,
  canRebuildCrystalBridge,
  CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS,
  CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS,
  DEFAULT_GRAPHICS_QUALITY,
  getCrystalBridgeStatsForBaseLevel,
  GraphicsQualityLevel,
  MAX_CRYSTAL_BRIDGE_LEVEL,
  normalizeGraphicsQuality,
  GALACTIC_JUMP_MAX_SHIPS,
  GALACTIC_JUMP_DURATION_SEC,
  GALACTIC_JUMP_MIN_BASE_LEVEL,
  GALACTIC_JUMP_USE_CRYSTAL_COST,
  GALACTIC_JUMP_UNIT_COST_BLOCKS,
  GALACTIC_JUMP_UNIT_COST_CRYSTALS,
  GALACTIC_JUMP_MAX_BATCH_PURCHASE,
  calculateGalacticJumpPurchaseCost,
  canPurchaseGalacticJumps,
  getBaseUpgradeDurationSec,
  getEffectiveSuperWeaponPricing,
  getEffectiveClanPricing,
  CLAN_CREATE_MIN_BASE_LEVEL,
  MAX_CLANS_PER_ZONE,
  MAX_PLAYERS_PER_CLAN,
  GalaxyClan,
  calculateClanEquitableBaseRestoreContributions,
  GALAXY_ZONE_COUNT,
  BASES_PER_ZONE,
  FREE_BASE_RANDOM_WARSHIP_COUNT,
  FREE_BASE_RANDOM_DEFENSE_COUNT,
  FREE_BASE_BONUS_BLOCKS,
  buildActiveWarsOverview,
} from '../game/rules';
import {
  GalaxyWorldState,
  PlayerAccount,
  StarBaseInstance,
} from '../game/galaxyWorld';
import { BlockCoinIcon, EnergyCrystalIcon } from './GameIcons';
import {
  DefenseWeaponIllustration,
  Ship25DPreviewCanvas,
  ShipWeaponIllustration,
  SuperWeapon25DPreviewCanvas,
} from './HangarVisualPreviews';
import { COUNTRY_FLAGS, getCountryFlagById } from '../game/flags';
import { CountryFlagIcon } from './CountryFlagIcon';
import { SPACE_MUSIC_TRACKS, TITANUS_BATTLE_MUSIC_TRACK } from '../game/sound';
import { GameLanguage } from '../game/i18n';

export type DockTabId =
  | 'base'
  | 'hangar'
  | 'diplomacy'
  | 'galaxy_map'
  | 'live_updates'
  | 'config'
  | 'history'
  | 'war_allies'
  | 'messages'
  | 'ranking'
  | 'comercio'
  | 'super_weapons'
  | 'away_mode'
  | null;

interface CommandDrawerModalProps {
  activeTab: DockTabId;
  onClose: () => void;
  world: GalaxyWorldState;
  currentPlayer: PlayerAccount;
  activeZoneId?: number;
  onSelectZone?: (zoneId: number) => void;
  onAction: (action: string, payload?: Record<string, unknown>) => Promise<void>;
  onFocusCoords: (x: number, y: number, zoom?: number) => void;
  onViewBaseLocation?: (baseId: string | null, x: number, y: number) => void;
  onStartDefensePlacement?: (typeId: DefenseTypeId) => void;
  onStartDefenseRelocate?: (defenseId: string, typeId: DefenseTypeId) => void;
  onStartFlagPlacement?: (flagId: string) => void;
  onStartAtomicPlasmaAim?: () => void;
  audioVolume?: number;
  isMuted?: boolean;
  onChangeAudioVolume?: (volumePercent: number) => void;
  onIncreaseAudio?: () => void;
  onDecreaseAudio?: () => void;
  onToggleMuteAudio?: () => void;
  musicVolume?: number;
  isMusicMuted?: boolean;
  musicTrackIndex?: number;
  onChangeMusicVolume?: (volumePercent: number) => void;
  onIncreaseMusic?: () => void;
  onDecreaseMusic?: () => void;
  onToggleMuteMusic?: () => void;
  onSelectMusicTrack?: (trackIndex: number) => void;
  onRandomizeMusicTrack?: () => void;
  autoHideHud?: boolean;
  onToggleAutoHideHud?: () => void;
  hideTutorialInfo?: boolean;
  onToggleHideTutorialInfo?: () => void;
  graphicsQuality?: GraphicsQualityLevel;
  onChangeGraphicsQuality?: (quality: GraphicsQualityLevel) => void;
  lang?: GameLanguage;
  onChangeLang?: (lang: GameLanguage) => void;
  onUpdateMenuPreferences?: (patch: Partial<PlayerMenuPreferences>) => void;
  isFreeBaseEligible?: boolean;
  isClaimingFreeBase?: boolean;
  onClaimFreeBase?: (baseId?: string) => Promise<void>;
  initialSelectedMessageId?: string | null;
  onClearInitialSelectedMessageId?: () => void;
}

export const CommandDrawerModal: React.FC<CommandDrawerModalProps> = ({
  activeTab,
  onClose,
  world,
  currentPlayer,
  activeZoneId,
  onSelectZone,
  onAction,
  onFocusCoords,
  onViewBaseLocation,
  onStartDefensePlacement,
  onStartDefenseRelocate,
  onStartFlagPlacement,
  onStartAtomicPlasmaAim,
  audioVolume = 150,
  isMuted = false,
  onChangeAudioVolume,
  onIncreaseAudio,
  onDecreaseAudio,
  onToggleMuteAudio,
  musicVolume = 100,
  isMusicMuted = false,
  musicTrackIndex = 0,
  onChangeMusicVolume,
  onIncreaseMusic,
  onDecreaseMusic,
  onToggleMuteMusic,
  onSelectMusicTrack,
  onRandomizeMusicTrack,
  autoHideHud = false,
  onToggleAutoHideHud,
  hideTutorialInfo = false,
  onToggleHideTutorialInfo,
  graphicsQuality = DEFAULT_GRAPHICS_QUALITY,
  onChangeGraphicsQuality,
  lang = 'en',
  onChangeLang,
  onUpdateMenuPreferences,
  isFreeBaseEligible = false,
  isClaimingFreeBase = false,
  onClaimFreeBase,
  initialSelectedMessageId = null,
  onClearInitialSelectedMessageId,
}) => {
  const savedPrefs = currentPlayer.menuPreferences;
  const [newBaseName, setNewBaseName] = useState('');
  const [flagSearch, setFlagSearch] = useState('');
  const [defensePlacementDist, setDefensePlacementDist] = useState<number>(
    savedPrefs?.defensePlacementDist ?? 265
  );
  const [mapFilter, setMapFilter] = useState<'all' | 'unclaimed' | 'occupied' | 'allies'>(
    savedPrefs?.mapFilter ?? 'all'
  );
  const [mapSearch, setMapSearch] = useState('');
  const [diplomacyFilter, setDiplomacyFilter] = useState<'all' | 'allies' | 'enemies' | 'neutral'>(
    savedPrefs?.diplomacyFilter ?? 'all'
  );
  const [diplomacySearch, setDiplomacySearch] = useState('');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'attacked_me' | 'i_attacked'>(
    savedPrefs?.historyFilter ?? 'all'
  );
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  useEffect(() => {
    if (activeTab === 'messages' && initialSelectedMessageId) {
      setSelectedMessageId(initialSelectedMessageId);
      onClearInitialSelectedMessageId?.();
    }
  }, [activeTab, initialSelectedMessageId, onClearInitialSelectedMessageId]);
  const [composeRecipientId, setComposeRecipientId] = useState<string>('');
  const [composeSubject, setComposeSubject] = useState<string>('');
  const [composeBody, setComposeBody] = useState<string>('');
  const [updateTitle, setUpdateTitle] = useState('Expansión Táctica de Flotas v1.2');
  const [updateDesc, setUpdateDesc] = useState(
    'Incremento de eficiencia en recolectores cristalinos y calibración de propulsores.'
  );
  const [yieldMult, setYieldMult] = useState(world.crystalYieldMultiplier || 1.0);
  const [speedMult, setSpeedMult] = useState(world.combatSpeedMultiplier || 1.0);
  const [rankingSectionTab, setRankingSectionTab] = useState<RankingCategoryTab>(
    savedPrefs?.rankingSectionTab ?? 'battles'
  );
  const [marketSegmentTab, setMarketSegmentTab] = useState<MarketSegmentCase>(
    savedPrefs?.marketSegmentTab ?? 'ships_defenses'
  );
  const [marketCreateKind, setMarketCreateKind] = useState<'ship' | 'defense'>(
    savedPrefs?.marketCreateKind ?? 'ship'
  );
  const [marketSelectedShipId, setMarketSelectedShipId] = useState<string>('');
  const [marketSelectedDefenseId, setMarketSelectedDefenseId] = useState<string>('');
  const [marketPriceBlocksInput, setMarketPriceBlocksInput] = useState<string>('100');
  const [marketCrystalAmountInput, setMarketCrystalAmountInput] = useState<string>('500');
  const [marketCrystalUnitPriceInput, setMarketCrystalUnitPriceInput] = useState<string>('0.2');
  const [marketCategoryFilter, setMarketCategoryFilter] = useState<MarketCategoryViewFilter>(
    savedPrefs?.marketCategoryFilter ?? 'all'
  );
  const [marketShipTypeFilter, setMarketShipTypeFilter] = useState<'all' | ShipTypeId>(
    savedPrefs?.marketShipTypeFilter ?? 'all'
  );
  const [marketDefenseTypeFilter, setMarketDefenseTypeFilter] = useState<'all' | DefenseTypeId>(
    savedPrefs?.marketDefenseTypeFilter ?? 'all'
  );
  const [marketOrderScalePercent, setMarketOrderScalePercent] = useState<number>(
    savedPrefs?.marketOrderScalePercent ?? 100
  );
  const [marketBuyCrystalQtyByOrder, setMarketBuyCrystalQtyByOrder] = useState<
    Record<string, string>
  >({});
  const [customUsernameInput, setCustomUsernameInput] = useState<string>('');
  const [currentPassInput, setCurrentPassInput] = useState<string>('');
  const [newPassInput, setNewPassInput] = useState<string>('');
  const [isLinkingMetaMask, setIsLinkingMetaMask] = useState<boolean>(false);
  const [selectedShipUpgradeIds, setSelectedShipUpgradeIds] = useState<string[]>([]);
  const [selectedDefenseIds, setSelectedDefenseIds] = useState<string[]>([]);
  const [rankingScope, setRankingScope] = useState<'zone' | 'universal'>(
    savedPrefs?.rankingScope ?? 'zone'
  );
  const [awayModePaidHoursInput, setAwayModePaidHoursInput] = useState<number>(
    savedPrefs?.awayModePaidHoursInput ?? 1
  );
  const [menuFontSize, setMenuFontSize] = useState<number>(
    clampMenuSectionFontSize(savedPrefs?.menuFontSize ?? DEFAULT_MENU_SECTION_FONT_SIZE)
  );
  const [menuSectionFontSizes, setMenuSectionFontSizes] = useState<Record<string, number>>(
    savedPrefs?.menuSectionFontSizes ?? {}
  );
  const [newClanNameInput, setNewClanNameInput] = useState<string>('');
  const [renameClanNameInput, setRenameClanNameInput] = useState<string>('');
  const [clanJoinAuthorizeRestore, setClanJoinAuthorizeRestore] = useState<boolean>(true);
  const [clanInviteTargetPlayerId, setClanInviteTargetPlayerId] = useState<string>('');

  const hydratedDrawerPlayerRef = useRef<string | null>(null);
  const isHydratingDrawerRef = useRef<boolean>(false);

  useEffect(() => {
    if (!currentPlayer?.id || currentPlayer.id === '__ADMIN_OBSERVER__') return;
    const prefs = currentPlayer.menuPreferences;
    if (hydratedDrawerPlayerRef.current !== currentPlayer.id && prefs) {
      isHydratingDrawerRef.current = true;
      hydratedDrawerPlayerRef.current = currentPlayer.id;
      if (typeof prefs.defensePlacementDist === 'number') {
        setDefensePlacementDist(prefs.defensePlacementDist);
      }
      if (prefs.mapFilter) setMapFilter(prefs.mapFilter);
      if (prefs.diplomacyFilter) setDiplomacyFilter(prefs.diplomacyFilter);
      if (prefs.historyFilter) setHistoryFilter(prefs.historyFilter);
      if (prefs.rankingSectionTab) setRankingSectionTab(prefs.rankingSectionTab);
      if (prefs.rankingScope) setRankingScope(prefs.rankingScope);
      if (prefs.marketSegmentTab) setMarketSegmentTab(prefs.marketSegmentTab);
      if (prefs.marketCreateKind) setMarketCreateKind(prefs.marketCreateKind);
      if (prefs.marketCategoryFilter) setMarketCategoryFilter(prefs.marketCategoryFilter);
      if (prefs.marketShipTypeFilter) setMarketShipTypeFilter(prefs.marketShipTypeFilter);
      if (prefs.marketDefenseTypeFilter) setMarketDefenseTypeFilter(prefs.marketDefenseTypeFilter);
      if (typeof prefs.marketOrderScalePercent === 'number') {
        setMarketOrderScalePercent(prefs.marketOrderScalePercent);
      }
      if (typeof prefs.awayModePaidHoursInput === 'number') {
        setAwayModePaidHoursInput(prefs.awayModePaidHoursInput);
      }
      if (typeof prefs.menuFontSize === 'number') {
        setMenuFontSize(clampMenuSectionFontSize(prefs.menuFontSize));
      }
      if (prefs.menuSectionFontSizes && typeof prefs.menuSectionFontSizes === 'object') {
        setMenuSectionFontSizes(prefs.menuSectionFontSizes);
      }
      window.setTimeout(() => {
        isHydratingDrawerRef.current = false;
      }, 0);
    } else if (hydratedDrawerPlayerRef.current !== currentPlayer.id) {
      hydratedDrawerPlayerRef.current = currentPlayer.id;
    }
  }, [currentPlayer?.id, currentPlayer?.menuPreferences]);

  const [jumpPurchaseQty, setJumpPurchaseQty] = useState<number>(1);
  const onUpdateMenuPrefsRef = useRef(onUpdateMenuPreferences);
  useEffect(() => {
    onUpdateMenuPrefsRef.current = onUpdateMenuPreferences;
  }, [onUpdateMenuPreferences]);

  useEffect(() => {
    if (!currentPlayer?.id || currentPlayer.id === '__ADMIN_OBSERVER__') return;
    if (isHydratingDrawerRef.current) return;
    onUpdateMenuPrefsRef.current?.({
      defensePlacementDist,
      mapFilter,
      diplomacyFilter,
      historyFilter,
      rankingSectionTab,
      rankingScope,
      marketSegmentTab,
      marketCreateKind,
      marketCategoryFilter,
      marketShipTypeFilter,
      marketDefenseTypeFilter,
      marketOrderScalePercent,
      awayModePaidHoursInput,
      menuFontSize,
      menuSectionFontSizes,
    });
  }, [
    currentPlayer?.id,
    defensePlacementDist,
    mapFilter,
    diplomacyFilter,
    historyFilter,
    rankingSectionTab,
    rankingScope,
    marketSegmentTab,
    marketCreateKind,
    marketCategoryFilter,
    marketShipTypeFilter,
    marketDefenseTypeFilter,
    marketOrderScalePercent,
    awayModePaidHoursInput,
    menuFontSize,
    menuSectionFontSizes,
  ]);

  const onActionRef = useRef(onAction);
  useEffect(() => {
    onActionRef.current = onAction;
  }, [onAction]);

  const myBaseForHangarShortcuts: StarBaseInstance | undefined = world.bases.find(
    (b) => b.id === currentPlayer?.baseId
  );

  useEffect(() => {
    if (activeTab !== 'hangar') return;

    const handleHangarKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isEditableTarget =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(target?.isContentEditable);

      const action = resolveHangarPurchaseKeyboardShortcut({
        activeTab,
        code: e.code,
        shiftKey: e.shiftKey,
        ctrlKey: e.ctrlKey,
        altKey: e.altKey,
        metaKey: e.metaKey,
        isEditableTarget,
      });
      if (!action) return;

      e.preventDefault();
      e.stopPropagation();

      if (action.kind === 'buy_ship') {
        onActionRef.current('buy_ship', { typeId: action.typeId });
      } else if (action.kind === 'buy_defense') {
        if (!myBaseForHangarShortcuts) return;
        const dSpec = DEFENSE_CATALOG[action.typeId];
        if (!dSpec) return;
        const maxRad = getBaseCapacities(myBaseForHangarShortcuts.level).maxDefenseRadius;
        const distToUse =
          dSpec.placement === 'attached'
            ? 88
            : Math.min(maxRad, Math.max(MIN_DEFENSE_PLACEMENT_RADIUS, defensePlacementDist));
        onActionRef.current('buy_defense', {
          typeId: action.typeId,
          distance: distToUse,
        });
      }
    };

    window.addEventListener('keydown', handleHangarKeyDown);
    return () => window.removeEventListener('keydown', handleHangarKeyDown);
  }, [activeTab, defensePlacementDist, myBaseForHangarShortcuts]);

  if (!activeTab) return null;

  const myBase: StarBaseInstance | undefined = myBaseForHangarShortcuts;
  const effectiveZoneId = normalizeZoneId(
    activeZoneId ?? myBase?.zoneId ?? world.activeZoneId ?? currentPlayer.zoneId,
    1
  );
  const effectiveZoneSummaries =
    Array.isArray(world.zoneSummaries) && world.zoneSummaries.length > 0
      ? world.zoneSummaries
      : buildGalaxyZoneSummaries(world.bases, world.zoneActivationOverrides);
  const myShips = world.ships.filter((s) => s.ownerId === currentPlayer.id);
  const myHarvesters = myShips.filter((s) => SHIP_CATALOG[s.typeId].isHarvester);
  const myWarships = myShips.filter((s) => !SHIP_CATALOG[s.typeId].isHarvester);

  const alliancesMap: Record<string, string[]> = {};
  const warsMap: Record<string, string[]> = {};
  for (const [pid, p] of Object.entries(world.players)) {
    alliancesMap[pid] = p.alliedPlayerIds || [];
    warsMap[pid] = p.declaredWarOnIds || [];
  }

  return (
    <div
      className={`fixed inset-x-0 ${
        activeTab === 'comercio' ? 'bottom-16' : 'bottom-24'
      } z-30 flex justify-center px-4 pointer-events-none`}
      role="dialog"
      aria-label="Panel de Comando Galáctico"
    >
      <div
        data-testid="command-drawer-window"
        className={`pointer-events-auto w-full ${
          activeTab === 'comercio'
            ? 'max-w-[1332px] max-h-[83.2vh]'
            : 'max-w-5xl max-h-[64vh]'
        } flex flex-col rounded-xl bg-[#090e1f] border border-sky-500/40 shadow-2xl overflow-hidden transition-all`}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-[#060a17]">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-xl font-bold tracking-wider text-white uppercase">
              {activeTab === 'base' &&
                (lang === 'en'
                  ? 'Star Base Command, Crystals & Defenses'
                  : 'Comando de Base Estelar, Cristales y Defensas')}
              {activeTab === 'hangar' &&
                (lang === 'en'
                  ? 'Fleet Hangar (6 Ships · Lv 1-12)'
                  : 'Hangar de Flota (6 Naves · Nv 1-12)')}
              {activeTab === 'diplomacy' &&
                (lang === 'en'
                  ? 'Alliances & Clans (Zone Clans, Mutual Defense & 50% Base Restoration)'
                  : 'Alianzas y Clanes (Clanes por Zona, Defensa Mutua y Restauración 50% de Base)')}
              {activeTab === 'galaxy_map' &&
                (lang === 'en'
                  ? 'Galactic Cartography: 200 Star Bases'
                  : 'Cartografía Galáctica: 200 Bases Estelares')}
              {activeTab === 'live_updates' &&
                (lang === 'en'
                  ? 'Disk Persistence & Live Updates'
                  : 'Persistencia en Disco y Actualización en Vivo')}
              {activeTab === 'config' &&
                (lang === 'en'
                  ? 'Game Settings, Language & Audio Control'
                  : 'Configuración de Juego, Idioma y Control de Audio')}
              {activeTab === 'history' &&
                (lang === 'en'
                  ? 'Game History: Base Attack Log'
                  : 'Historial del Juego: Historial de Ataques a Bases')}
              {activeTab === 'war_allies' &&
                (lang === 'en'
                  ? 'Diplomatic Status: At War & Allies'
                  : 'Estado Diplomático: En Guerra y Aliados')}
              {activeTab === 'messages' &&
                (lang === 'en'
                  ? 'Galactic Messaging & Inbox'
                  : 'Mensajería Galáctica y Bandeja de Entrada')}
              {activeTab === 'ranking' &&
                (lang === 'en'
                  ? 'Galactic Player Ranking'
                  : 'Ranking de Puntuaciones de Jugadores')}
              {activeTab === 'comercio' &&
                (lang === 'en'
                  ? 'Trading Hall — Ships, Defenses & Crystal for BLOCK'
                  : 'Sala de Comercio — Naves, Defensas y Crystal por BLOCK')}
              {activeTab === 'super_weapons' &&
                (lang === 'en'
                  ? 'Base Super Weapons Arsenal (Base Lv 5+ · Cap 5 · Max Lv 3)'
                  : 'Super Armas de la Base (Base Nv 5+ · Cap. 5 · Nv 1-3)')}
              {activeTab === 'away_mode' &&
                (lang === 'en'
                  ? 'Away Mode Protective Dome — 4h/Day Free & Extra Hours up to 5 Days'
                  : 'Modo Ausente — Cúpula Protectora (4h/Día Gratis y Horas Extra hasta 5 Días)')}
            </h2>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {(() => {
              const currentSectionFontSize = clampMenuSectionFontSize(
                menuSectionFontSizes[activeTab] ?? menuFontSize ?? DEFAULT_MENU_SECTION_FONT_SIZE
              );
              const handleAdjustSectionFontSize = (delta: number) => {
                const nextSize = clampMenuSectionFontSize(currentSectionFontSize + delta);
                setMenuFontSize(nextSize);
                setMenuSectionFontSizes((prev) => ({
                  ...prev,
                  [activeTab]: nextSize,
                }));
              };
              return (
                <div
                  data-testid={`menu-section-font-size-controls-${activeTab}`}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900/95 border border-sky-500/35"
                  title={
                    lang === 'en'
                      ? `Adjust text size for this section (max ${MAX_MENU_SECTION_FONT_SIZE})`
                      : `Aumentar o disminuir el tamaño del texto en esta sección (límite hasta ${MAX_MENU_SECTION_FONT_SIZE})`
                  }
                >
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-0.5">
                    {lang === 'en' ? 'Text' : 'Texto'}
                  </span>
                  <button
                    type="button"
                    data-testid={`menu-section-font-dec-${activeTab}`}
                    disabled={currentSectionFontSize <= MIN_MENU_SECTION_FONT_SIZE}
                    onClick={() => handleAdjustSectionFontSize(-1)}
                    className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-extrabold text-sky-300 cursor-pointer"
                  >
                    A-
                  </button>
                  <span
                    data-testid={`menu-section-font-value-${activeTab}`}
                    className="px-1.5 text-xs font-mono-num font-extrabold text-amber-300"
                  >
                    {currentSectionFontSize}/{MAX_MENU_SECTION_FONT_SIZE}
                  </span>
                  <button
                    type="button"
                    data-testid={`menu-section-font-inc-${activeTab}`}
                    disabled={currentSectionFontSize >= MAX_MENU_SECTION_FONT_SIZE}
                    onClick={() => handleAdjustSectionFontSize(1)}
                    className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-extrabold text-sky-300 cursor-pointer"
                  >
                    A+
                  </button>
                </div>
              );
            })()}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'Close Panel [Esc]' : 'Cerrar Panel [Esc]'}
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div
          data-testid={`menu-section-body-${activeTab}`}
          style={{
            fontSize: `${clampMenuSectionFontSize(
              menuSectionFontSizes[activeTab] ?? menuFontSize ?? DEFAULT_MENU_SECTION_FONT_SIZE
            )}px`,
            zoom: Number(
              (
                clampMenuSectionFontSize(
                  menuSectionFontSizes[activeTab] ?? menuFontSize ?? DEFAULT_MENU_SECTION_FONT_SIZE
                ) / DEFAULT_MENU_SECTION_FONT_SIZE
              ).toFixed(3)
            ),
          }}
          className="p-5 overflow-y-auto space-y-5 text-sm text-slate-200"
        >
          {/* TAB 1: BASE & DEFENSES */}
          {activeTab === 'base' && (
            <>
              {!myBase ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-slate-900 border border-sky-500/30">
                    <h3 className="text-base font-semibold text-white mb-1">
                      {lang === 'en'
                        ? `Choose Your Zone (1–${GALAXY_ZONE_COUNT}) & Acquire Your Star Base (Cost: ${BASE_INITIAL_PURCHASE_COST_BLOCKS.toLocaleString()} Block · Max 1 per Commander)`
                        : `Elige tu Zona (1–${GALAXY_ZONE_COUNT}) y Adquiere tu Base Estelar (Costo: ${BASE_INITIAL_PURCHASE_COST_BLOCKS.toLocaleString()} Block · Máximo 1 por Comandante)`}
                    </h3>
                    <p className="text-xs text-slate-300">
                      {lang === 'en' ? (
                        <>
                          The galaxy is divided into <strong className="text-sky-300">{GALAXY_ZONE_COUNT} independent Zones of {BASES_PER_ZONE} bases each</strong>. Zones unlock progressively as previous zones fill up — and whenever any zone already has <strong className="text-emerald-300">at least 1 occupied base</strong> with free slots remaining, you may choose among those active zones. Purchase your base for{' '}
                          <strong className="text-amber-300">{BASE_INITIAL_PURCHASE_COST_BLOCKS.toLocaleString()} Block</strong> with{' '}
                          <strong className="text-sky-300">its Crystal Nanobot Bridge (2 nanobots)</strong>,{' '}
                          <strong className="text-emerald-300">3 random warships</strong>, and{' '}
                          <strong className="text-amber-300">2 random defenses</strong>.
                        </>
                      ) : (
                        <>
                          La galaxia está dividida en <strong className="text-sky-300">{GALAXY_ZONE_COUNT} Zonas independientes de {BASES_PER_ZONE} bases cada una</strong>. Las zonas se habilitan progresivamente conforme se completan; además, si una zona ya tiene <strong className="text-emerald-300">al menos 1 base ocupada</strong> y conserva espacios libres, podrás elegir libremente entre esas zonas activas. Adquiere tu base por{' '}
                          <strong className="text-amber-300">{BASE_INITIAL_PURCHASE_COST_BLOCKS.toLocaleString()} Block</strong> con{' '}
                          <strong className="text-sky-300">su Puente de Nanobots (2 nanobots)</strong>,{' '}
                          <strong className="text-emerald-300">3 naves de batalla al azar</strong> y{' '}
                          <strong className="text-amber-300">2 defensas al azar</strong>.
                        </>
                      )}
                    </p>
                  </div>

                  {/* Opción Base Gratis: visible únicamente 1 vez por usuario/equipo/IP si todavía no ha obtenido una */}
                  {isFreeBaseEligible && !currentPlayer.hasClaimedFreeBase && onClaimFreeBase && (
                    <div
                      data-testid="free-base-option-card"
                      className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/90 via-teal-950/85 to-slate-900 border border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.2)] flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-emerald-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider">
                            {lang === 'en' ? 'Free Base · 1x Only' : 'Base Gratis · 1 Sola Vez'}
                          </span>
                          <h4 className="text-sm font-extrabold text-white">
                            {lang === 'en'
                              ? 'Claim a Free Available Star Base'
                              : 'Obtener Base Gratis (Cualquier Base Libre)'}
                          </h4>
                        </div>
                        <p className="text-xs text-emerald-100/90 leading-relaxed">
                          {lang === 'en' ? (
                            <>
                              Claim one free available Star Base (once per user, device, and IP). You start with{' '}
                              <strong className="text-emerald-300">
                                {FREE_BASE_RANDOM_WARSHIP_COUNT} random ships
                              </strong>
                              ,{' '}
                              <strong className="text-amber-300">
                                {FREE_BASE_RANDOM_DEFENSE_COUNT} defenses
                              </strong>
                              , and{' '}
                              <strong className="text-sky-300">
                                {FREE_BASE_BONUS_BLOCKS} Block
                              </strong>
                              . Selling Block in the Exchange stays disabled until you buy Block once (then unlocked permanently).
                            </>
                          ) : (
                            <>
                              Obtén una única Base Estelar libre totalmente gratis (una sola vez por usuario, equipo o IP). Comenzarás con{' '}
                              <strong className="text-emerald-300">
                                {FREE_BASE_RANDOM_WARSHIP_COUNT} naves al azar
                              </strong>
                              ,{' '}
                              <strong className="text-amber-300">
                                {FREE_BASE_RANDOM_DEFENSE_COUNT} defensas
                              </strong>{' '}
                              y{' '}
                              <strong className="text-sky-300">
                                {FREE_BASE_BONUS_BLOCKS} Block
                              </strong>
                              . El Exchange permanecerá deshabilitado para vender Block (solo habilitado para comprar Block) hasta que compres Block por primera vez; luego podrás vender Block para siempre.
                            </>
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        data-testid="claim-free-base-quick-btn"
                        disabled={
                          isClaimingFreeBase ||
                          world.bases.filter((b) => !b.ownerId && !b.isDestroyed).length === 0
                        }
                        onClick={() => void onClaimFreeBase()}
                        className="shrink-0 py-2.5 px-4 rounded-lg bg-gradient-to-b from-emerald-400 to-teal-600 hover:from-emerald-300 hover:to-teal-500 disabled:opacity-45 text-slate-950 text-xs font-extrabold uppercase tracking-wide border-t border-emerald-100 border-b-[3px] border-b-teal-950 shadow-lg cursor-pointer whitespace-nowrap"
                      >
                        {isClaimingFreeBase
                          ? lang === 'en'
                            ? 'Assigning Free Base...'
                            : 'Asignando Base Gratis...'
                          : lang === 'en'
                          ? 'Free Base (Claim Now)'
                          : 'Base Gratis'}
                      </button>
                    </div>
                  )}

                  {/* Selector de las 6 Zonas Galácticas para nuevos usuarios sin base */}
                  <div
                    data-testid="new-player-zone-selector"
                    className="grid grid-cols-2 md:grid-cols-3 gap-2.5"
                  >
                    {effectiveZoneSummaries.map((z) => {
                      const isSelected = z.zoneId === effectiveZoneId;
                      const hasFree = z.freeBasesCount > 0;
                      const isOpen = Boolean(z.openForPurchase);
                      return (
                        <button
                          key={z.zoneId}
                          type="button"
                          disabled={!isOpen}
                          data-testid={`select-zone-card-${z.zoneId}`}
                          onClick={() => {
                            if (isOpen) onSelectZone?.(z.zoneId);
                          }}
                          className={`p-3 rounded-xl text-left transition-all border-t-2 border-x border-b-[3px] ${
                            !isOpen
                              ? 'bg-slate-950/75 border-t-slate-800 border-x-slate-900 border-b-slate-950 opacity-55 cursor-not-allowed'
                              : isSelected
                              ? 'bg-gradient-to-b from-sky-900/90 to-indigo-950/95 border-t-sky-300 border-x-sky-400 border-b-sky-950 shadow-[0_0_16px_rgba(56,189,248,0.35)] cursor-pointer'
                              : 'bg-slate-900/90 hover:bg-slate-800/90 border-t-emerald-500/40 border-x-slate-700 border-b-slate-950 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-extrabold text-white">
                              {lang === 'en' ? `Zone ${z.zoneId}` : `Zona ${z.zoneId}`}
                            </span>
                            {isSelected && isOpen ? (
                              <span className="px-1.5 py-0.5 rounded bg-sky-400 text-slate-950 text-[9.5px] font-extrabold uppercase">
                                {lang === 'en' ? 'Active' : 'Activa'}
                              </span>
                            ) : isOpen ? (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/50 text-emerald-300 text-[9px] font-extrabold uppercase">
                                {lang === 'en' ? 'Open' : 'Abierta'}
                              </span>
                            ) : !hasFree ? (
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-extrabold uppercase">
                                {lang === 'en' ? 'Full' : 'Llena'}
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[9px] font-extrabold uppercase">
                                {lang === 'en' ? '🔒 Locked' : '🔒 Bloqueada'}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-sky-300/90 truncate mt-0.5">
                            {lang === 'en' ? z.nameEn : z.nameEs}
                          </div>
                          <div className="mt-2 flex items-center justify-between text-[11px] font-mono-num">
                            <span className="text-slate-300">
                              👥 {z.playerCount} {lang === 'en' ? 'players' : 'jug.'}
                            </span>
                            <span
                              className={`font-bold ${
                                !hasFree
                                  ? 'text-rose-400'
                                  : isOpen
                                  ? 'text-emerald-400'
                                  : 'text-slate-500'
                              }`}
                            >
                              {hasFree
                                ? `${z.freeBasesCount}/${z.totalBases} ${
                                    lang === 'en' ? 'free' : 'libres'
                                  }`
                                : lang === 'en'
                                ? 'FULL'
                                : 'LLENA'}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                      {lang === 'en'
                        ? `Available Star Bases in Zone ${effectiveZoneId} (${
                            world.bases.filter((b) => !b.ownerId && !b.isDestroyed).length
                          } free)`
                        : `Bases Estelares Libres en Zona ${effectiveZoneId} (${
                            world.bases.filter((b) => !b.ownerId && !b.isDestroyed).length
                          } disponibles)`}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-h-[34vh] overflow-y-auto pr-1">
                    {world.bases
                      .filter((b) => !b.ownerId && !b.isDestroyed)
                      .map((b) => (
                        <div
                          key={b.id}
                          className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-white">{b.name}</span>
                              <span className="text-xs text-sky-400 font-mono-num">
                                Z{effectiveZoneId} · #{b.index}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1 font-mono-num">
                              Sector ({b.x}, {b.y}) · {lang === 'en' ? 'Crystals' : 'Cristales'}:{' '}
                              {b.crystalNode.remaining}/{b.crystalNode.maxCapacity || 5000}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {isFreeBaseEligible && !currentPlayer.hasClaimedFreeBase && onClaimFreeBase && (
                              <button
                                type="button"
                                data-testid={`claim-free-base-btn-${b.id}`}
                                disabled={isClaimingFreeBase}
                                onClick={() => void onClaimFreeBase(b.id)}
                                className="flex-1 py-2 px-3 rounded-md bg-emerald-500 hover:bg-emerald-400 disabled:opacity-45 text-slate-950 text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer"
                              >
                                {isClaimingFreeBase
                                  ? lang === 'en'
                                    ? 'Claiming...'
                                    : 'Procesando...'
                                  : lang === 'en'
                                  ? 'Free Base'
                                  : 'Base Gratis'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onAction('acquire_base', { baseId: b.id })
                              }
                              className="flex-1 py-2 px-3 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {lang === 'en'
                                ? `Buy Base (${(
                                    b.acquireCostBlocks || BASE_INITIAL_PURCHASE_COST_BLOCKS
                                  ).toLocaleString()} Block)`
                                : `Comprar Base (${(
                                    b.acquireCostBlocks || BASE_INITIAL_PURCHASE_COST_BLOCKS
                                  ).toLocaleString()} Block)`}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onFocusCoords(b.x, b.y, 1.15);
                                onClose();
                              }}
                              className="py-2 px-3 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium whitespace-nowrap cursor-pointer"
                            >
                              {lang === 'en' ? 'View' : 'Ver'}
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ) : (
                (() => {
                  const caps = getBaseCapacities(myBase.level);
                  const upgCost = getBaseUpgradeCost(
                    myBase.level,
                    world.gameplayPricing?.baseUpgrade
                  );
                  const upgDurationSec = getBaseUpgradeDurationSec(
                    myBase.level,
                    world.gameplayPricing?.baseUpgrade
                  );
                  const upgDurationLabel =
                    upgDurationSec >= 3600 && upgDurationSec % 3600 === 0
                      ? `${upgDurationSec / 3600}h`
                      : upgDurationSec >= 60
                      ? `${Math.round(upgDurationSec / 60)}m`
                      : `${upgDurationSec}s`;
                  const regen = getCrystalRegenProgress(myBase.crystalNode, Date.now(), myBase.level);
                  const mineSpecs = getCrystalMineSpecsForBaseLevel(myBase.level);
                  const maxCrystalCap = myBase.crystalNode.maxCapacity || mineSpecs.maxCapacity;
                  const regenMinText = (mineSpecs.regenDurationMs / 60000).toFixed(1).replace(/\.0$/, '');
                  const rebuildStatus = getDestroyedBaseReconstructionStatus({
                    isDestroyed: myBase.isDestroyed,
                    destroyedAt: myBase.destroyedAt,
                    rebuildStartedAt: myBase.rebuildStartedAt,
                    rebuildCompletesAt: myBase.rebuildCompletesAt,
                    nowMs: Date.now(),
                  });
                  return (
                    <div className="space-y-5">
                      {myBase.isDestroyed && (
                        <div
                          data-testid="destroyed-base-rebuild-panel"
                          className="p-4 rounded-lg bg-rose-950/60 border border-rose-500/60 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-xs font-bold uppercase tracking-wider text-rose-300">
                                ⚠ Base Estelar Destruida · Protocolo de Reconstrucción del Propietario
                              </span>
                              <h4 className="text-base font-bold text-white mt-0.5">
                                {myBase.name} (Nivel {myBase.level})
                              </h4>
                            </div>
                            {!rebuildStatus.isRebuilding && (
                              <span
                                data-testid="rebuild-window-countdown"
                                className="px-2.5 py-1 rounded bg-rose-900/80 border border-rose-400/50 text-xs font-mono-num font-bold text-rose-200"
                              >
                                Plazo para reconstruir (máx 3 días): {formatUpgradeCountdown(rebuildStatus.remainingWindowMs)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">
                            Como dueño de esta base tienes hasta <strong className="text-amber-300">3 días</strong> para pagar la reconstrucción por{' '}
                            <strong className="text-amber-300">{BASE_REBUILD_COST_BLOCKS.toLocaleString()} Block</strong>. La duración de recuperación al pagar es de{' '}
                            <strong className="text-sky-300">1 hora</strong> y cuando se recupera aparece con su{' '}
                            <strong className="text-sky-300">Puente de Nanobots (2 nanobots recolectando)</strong>,{' '}
                            <strong className="text-emerald-300">1 defensa al azar</strong>,{' '}
                            <strong className="text-amber-300">1 nave de batalla al azar</strong> y{' '}
                            <strong className="text-cyan-300">2 días de Campo de Tregua</strong> (no puede ser atacada salvo que declares la guerra a alguien, y podrás formar alianzas). Si no reconstruyes en 3 días, perderás la base y quedará libre para que cualquier usuario sin base la compre por{' '}
                            {BASE_INITIAL_PURCHASE_COST_BLOCKS.toLocaleString()} Block.
                          </p>
                          {rebuildStatus.isRebuilding ? (
                            (() => {
                              const totalMs = Math.max(
                                1000,
                                (myBase.rebuildCompletesAt || Date.now()) -
                                  (myBase.rebuildStartedAt ||
                                    (myBase.rebuildCompletesAt || Date.now()) -
                                      BASE_REBUILD_RECOVERY_DURATION_MS)
                              );
                              const remMs = rebuildStatus.remainingRebuildMs;
                              const pct = Math.min(
                                100,
                                Math.max(3, Math.round(((totalMs - remMs) / totalMs) * 100))
                              );
                              return (
                                <div
                                  data-testid="rebuild-recovery-progress"
                                  className="p-3 rounded-md bg-sky-950/70 border border-sky-400/50 space-y-1.5"
                                >
                                  <div className="flex items-center justify-between text-xs font-bold text-sky-200">
                                    <span>
                                      ⏱ Recuperando Base Estelar (1h · Incluye Puente con 2 Nanobots + 1 Defensa Azar + 1 Nave Azar + 2d Tregua)
                                    </span>
                                    <span className="font-mono-num">
                                      {formatUpgradeCountdown(remMs)}
                                    </span>
                                  </div>
                                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                                    <div
                                      className="h-full bg-sky-400 transition-all duration-300"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })()
                          ) : (
                            (() => {
                              const hasClan50 = Boolean(myBase.clanRebuild50PaidByClanId);
                              const clanPaidAmt = hasClan50
                                ? Math.max(
                                    0,
                                    Math.floor(
                                      myBase.clanRebuild50PaidAmountBlocks ||
                                        Math.round(BASE_REBUILD_COST_BLOCKS * 0.5)
                                    )
                                  )
                                : 0;
                              const myRemainingCost = Math.max(
                                0,
                                BASE_REBUILD_COST_BLOCKS - clanPaidAmt
                              );
                              return (
                                <div className="space-y-2">
                                  {hasClan50 && (
                                    <div
                                      data-testid="clan-50-restored-badge"
                                      className="p-2.5 rounded-lg bg-emerald-950/70 border border-emerald-400/60 text-xs text-emerald-200 font-semibold"
                                    >
                                      🛡 ¡Tu Clan ya restauró el 50% de tu Base Estelar (
                                      {clanPaidAmt.toLocaleString()} Block)! Solo debes pagar tu 50%
                                      restante ({myRemainingCost.toLocaleString()} Block) para
                                      iniciar la recuperación.
                                    </div>
                                  )}
                                  <button
                                    type="button"
                                    data-testid="rebuild-destroyed-base-btn"
                                    onClick={() => onAction('rebuild_base', { baseId: myBase.id })}
                                    className="w-full py-2.5 px-4 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                                  >
                                    {hasClan50
                                      ? `Completar Reconstrucción con Apoyo de Clan (Pagar mi 50%: ${myRemainingCost.toLocaleString()} Block · 1 Hora)`
                                      : `Reconstruir Base Estelar (${BASE_REBUILD_COST_BLOCKS.toLocaleString()} Block · 1 Hora de Recuperación)`}
                                  </button>
                                </div>
                              );
                            })()
                          )}
                        </div>
                      )}
                      {/* Base Overview & Rename */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-2 p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-xs text-sky-400 uppercase tracking-wider font-semibold">
                                Base Estelar Insignia (Inmóvil · Forma {myBase.shape})
                              </span>
                              <h3 className="text-lg font-bold text-white">
                                {myBase.name} · Nivel {myBase.level} / {MAX_BASE_LEVEL}
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onFocusCoords(myBase.x, myBase.y, 1.2);
                                onClose();
                              }}
                              className="px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300 whitespace-nowrap"
                            >
                              Centrar Cámara en Base
                            </button>
                          </div>

                          {/* Capacities Strip (including Defense Installation Range up to 1500u at Lv 20) */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                            <div className="p-2.5 rounded bg-slate-950 border border-slate-800/80">
                              <div className="text-xs text-slate-400">Capacidad de Naves</div>
                              <div className="text-base font-bold text-white font-mono-num">
                                {myWarships.length} / {caps.maxShips}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                Nv 1 = 10 (+5/nivel · Sin contar recolectores)
                              </div>
                            </div>
                            <div className="p-2.5 rounded bg-slate-950 border border-slate-800/80">
                              <div className="text-xs text-slate-400">Capacidad Defensas</div>
                              <div className="text-base font-bold text-emerald-400 font-mono-num">
                                {myBase.defenses.length} / {caps.maxDefenses}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                Nv 1 = 4 (+4 por nivel)
                              </div>
                            </div>
                            {(() => {
                              const bStats = getCrystalBridgeStatsForBaseLevel(myBase.level);
                              const br = myBase.crystalBridge;
                              const isBrDestroyed = Boolean(br && (br.isDestroyed || br.energy <= 0));
                              const curBrEnergy = isBrDestroyed
                                ? 0
                                : Math.round(br?.energy ?? bStats.maxEnergy);
                              return (
                                <div
                                  data-testid="base-crystal-bridge-card"
                                  className={`p-2.5 rounded bg-slate-950 border ${
                                    isBrDestroyed ? 'border-rose-500/70' : 'border-sky-500/40'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <div className="text-xs text-slate-400">
                                      Puente de Nanobots (Nv.{bStats.bridgeLevel}/{MAX_CRYSTAL_BRIDGE_LEVEL})
                                    </div>
                                    <span
                                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono-num ${
                                        isBrDestroyed
                                          ? 'bg-rose-950 text-rose-300 border border-rose-500/40'
                                          : 'bg-sky-950 text-sky-300 border border-sky-500/40'
                                      }`}
                                    >
                                      {isBrDestroyed
                                        ? 'DESTRUIDO'
                                        : `Vida ${curBrEnergy}/${bStats.maxEnergy}`}
                                    </span>
                                  </div>
                                  <div className="text-base font-bold text-sky-400 font-mono-num">
                                    {isBrDestroyed ? '0' : bStats.nanobotCount} Nanobots · {bStats.crystalsPerNanobot} Cristal/bot
                                  </div>
                                  <div className="text-[11px] text-slate-400">
                                    Vel: {bStats.nanobotSpeed} u/s (30 → 55 u/s Nv.12 · 2s recolección)
                                  </div>
                                  {isBrDestroyed && (
                                    <button
                                      type="button"
                                      data-testid="rebuild-crystal-bridge-btn"
                                      onClick={() => onAction('rebuild_crystal_bridge', {})}
                                      className="mt-1.5 w-full py-1 px-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] transition-colors cursor-pointer"
                                    >
                                      Reconstruir Puente ({CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS} Block + {CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS} Cristal)
                                    </button>
                                  )}
                                </div>
                              );
                            })()}
                            <div
                              data-testid="defense-range-card"
                              className="p-2.5 rounded bg-slate-950 border border-emerald-500/35"
                            >
                              <div className="text-xs text-slate-400">Rango de Defensas</div>
                              <div className="text-base font-bold text-amber-300 font-mono-num">
                                {caps.maxDefenseRadius} u / {MAX_DEFENSE_PLACEMENT_RADIUS} u
                              </div>
                              <div className="text-[11px] text-slate-400">
                                +65u/nivel (Nv 20 = 1500u)
                              </div>
                            </div>
                          </div>

                          {/* Rename Base (1 Free Change) */}
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!newBaseName.trim()) return;
                              onAction('rename_base', { newName: newBaseName.trim() });
                              setNewBaseName('');
                            }}
                            className="flex flex-wrap items-center gap-2 pt-2"
                          >
                            <label htmlFor="rename-base-input" className="sr-only">
                              Nuevo nombre de la base
                            </label>
                            <input
                              id="rename-base-input"
                              type="text"
                              value={newBaseName}
                              onChange={(e) => setNewBaseName(e.target.value)}
                              placeholder="Nuevo nombre para tu Base Estelar..."
                              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-md bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400"
                            />
                            <button
                              type="submit"
                              className="px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white whitespace-nowrap"
                            >
                              {myBase.freeRenameUsed
                                ? 'Cambiar Nombre (25 Block)'
                                : 'Cambiar Nombre (1ra Vez GRATIS)'}
                            </button>
                          </form>
                        </div>

                        {/* Base Level Upgrade & Nearby Crystal Deposit Status */}
                        <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 flex flex-col justify-between gap-3">
                          <div className="space-y-2">
                            <span className="text-xs text-amber-400 uppercase font-semibold">
                              Evolución de Base (Máx Nivel 20 · 3 Horas / Nivel)
                            </span>
                            <p className="text-xs text-slate-300">
                              Cada nivel añade +5 naves, +4 defensas, sube el Puente Cilíndrico de Nanobots (hasta Nv.12: +1 nanobot, +20% vida, +7% velocidad y +5 cristal por nanobot), +65u de rango alrededor para defensas (hasta 1,500u en Nivel 20), +3,000 energía estructural (comienza en 5,000 en Nivel 1) y mejora tus defensas en <strong className="text-emerald-300">+10% Poder, +10% Vida y +1% Alcance</strong>.
                            </p>
                            {myBase.level < MAX_BASE_LEVEL ? (
                              myBase.upgradeCompletesAt && myBase.upgradeCompletesAt > Date.now() ? (
                                (() => {
                                  const totalMs = Math.max(
                                    1000,
                                    myBase.upgradeCompletesAt - (myBase.upgradeStartedAt || Date.now() - 1000)
                                  );
                                  const remMs = Math.max(0, myBase.upgradeCompletesAt - Date.now());
                                  const pct = Math.min(
                                    100,
                                    Math.max(3, Math.round(((totalMs - remMs) / totalMs) * 100))
                                  );
                                  return (
                                    <div className="p-2.5 rounded-md bg-amber-950/45 border border-amber-500/50 space-y-1.5">
                                      <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                                        <span>
                                          ⏱ Subiendo a Nivel {myBase.upgradeTargetLevel || myBase.level + 1}
                                        </span>
                                        <span className="font-mono-num">
                                          {formatUpgradeCountdown(remMs)}
                                        </span>
                                      </div>
                                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                        <div
                                          className="h-full bg-amber-400 transition-all duration-300"
                                          style={{ width: `${pct}%` }}
                                        />
                                      </div>
                                    </div>
                                  );
                                })()
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onAction('upgrade_base')}
                                  className="w-full py-2 px-3 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors whitespace-nowrap"
                                >
                                  Subir a Nivel {myBase.level + 1} ({upgDurationLabel} · {upgCost.crystals} Cristales + {upgCost.blocks} Block)
                                </button>
                              )
                            ) : (
                              <div className="text-xs font-bold text-emerald-400">
                                Nivel Máximo 20 Alcanzado
                              </div>
                            )}
                          </div>

                          {/* Crystal Settlement Info */}
                          <div className="p-3 rounded bg-slate-950 border border-sky-500/30 space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-sky-300 font-semibold">
                                Mina de Cristal ({mineSpecs.visualClusterCount}x Núcleos)
                              </span>
                              <span className="font-mono-num text-white font-bold">
                                {myBase.crystalNode.remaining} / {maxCrystalCap}
                              </span>
                            </div>
                            {regen.isDepleted ? (
                              <div className="text-xs text-amber-400 font-mono-num">
                                Agotado · Recuperando al 100% en{' '}
                                {Math.ceil(regen.remainingMs / 1000)}s ({regenMinText} min total)
                              </div>
                            ) : (
                              <div className="text-[11px] text-slate-400">
                                Recuperación: {regenMinText} min ({maxCrystalCap.toLocaleString()} Cristal). Nv 10 → 10,000 (+30% tiempo) · Nv 20 → 15,000 (+20% tiempo).
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => onAction('refine_crystals_to_blocks')}
                              className="w-full mt-1 py-1.5 px-2.5 rounded bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300 whitespace-nowrap"
                            >
                              Refinar 250 Cristales → +35 Block
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Country Flag Insignia Checklist + Search Bar + Base Adhesion Placement */}
                      {(() => {
                        const activeFlag = getCountryFlagById(myBase.flagId);
                        const showFlagOnShips = Boolean(activeFlag) && (myBase.flagShowOnShips ?? true);
                        const normalizedQuery = flagSearch
                          .trim()
                          .toLowerCase()
                          .normalize('NFD')
                          .replace(/[\u0300-\u036f]/g, '');
                        const filteredFlags = COUNTRY_FLAGS.filter((f) => {
                          if (!normalizedQuery) return true;
                          const normName = f.name
                            .toLowerCase()
                            .normalize('NFD')
                            .replace(/[\u0300-\u036f]/g, '');
                          const normRegion = f.region
                            .toLowerCase()
                            .normalize('NFD')
                            .replace(/[\u0300-\u036f]/g, '');
                          return (
                            normName.includes(normalizedQuery) ||
                            normRegion.includes(normalizedQuery) ||
                            f.id.includes(normalizedQuery)
                          );
                        });
                        const curOx = typeof myBase.flagOffsetX === 'number' ? myBase.flagOffsetX : 0;
                        const curOy = typeof myBase.flagOffsetY === 'number' ? myBase.flagOffsetY : -56;

                        return (
                          <div
                            data-testid="base-country-flag-section"
                            className="p-4 rounded-lg bg-slate-900/95 border border-sky-500/35 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                                  Insignia de Bandera del País (Base Estelar y Flota de Naves)
                                </h4>
                                <p className="text-[11px] text-slate-400">
                                  Elige cualquier bandera como tu insignia: se adhiere como parte de la superficie en tu Base Estelar y opcionalmente en el lateral superior de tus naves. Para ponerla en las naves debe estar colocada en la Base.
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {/* Option to put flag on ships or not (requires flag on base) */}
                                <label
                                  data-testid="toggle-flag-on-ships-label"
                                  title={
                                    activeFlag
                                      ? 'Activa o desactiva la bandera adherida en la parte lateral superior de tus naves'
                                      : 'Para poner la bandera en las naves primero debe estar colocada en la Base'
                                  }
                                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs select-none transition-colors ${
                                    activeFlag
                                      ? showFlagOnShips
                                        ? 'bg-emerald-950/70 border-emerald-400/70 text-emerald-200 cursor-pointer font-semibold'
                                        : 'bg-slate-950 border-slate-700 text-slate-300 cursor-pointer'
                                      : 'bg-slate-950/60 border-slate-800 text-slate-500 cursor-not-allowed opacity-75'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    data-testid="toggle-flag-on-ships"
                                    disabled={!activeFlag}
                                    checked={showFlagOnShips}
                                    onChange={(e) => {
                                      if (!activeFlag) return;
                                      onAction('set_base_flag', {
                                        flagId: activeFlag.id,
                                        offsetX: curOx,
                                        offsetY: curOy,
                                        showOnShips: e.target.checked,
                                      });
                                    }}
                                    className="w-3.5 h-3.5 accent-emerald-400 rounded cursor-pointer disabled:cursor-not-allowed"
                                  />
                                  <span>
                                    Poner en las naves{' '}
                                    {!activeFlag && (
                                      <span className="text-[10px] text-amber-400/90 font-normal">
                                        (Requiere bandera en Base)
                                      </span>
                                    )}
                                  </span>
                                </label>

                                {activeFlag ? (
                                  <>
                                    <div
                                      data-testid="active-base-flag-badge"
                                      className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-950 border border-sky-500/50"
                                    >
                                      <CountryFlagIcon flagId={activeFlag.id} width={34} height={22} />
                                      <div>
                                        <div className="text-[10px] text-sky-400 uppercase font-semibold leading-none">
                                          Insignia Activa
                                        </div>
                                        <div className="text-xs font-bold text-white leading-tight">
                                          {activeFlag.name}
                                        </div>
                                      </div>
                                    </div>
                                    {onStartFlagPlacement && (
                                      <button
                                        type="button"
                                        data-testid="place-flag-on-base-map-btn"
                                        onClick={() => onStartFlagPlacement(activeFlag.id)}
                                        className="px-3 py-1.5 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                                      >
                                        Ubicar en Cualquier Parte de la Base (Mapa)
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      data-testid="remove-base-flag-btn"
                                      onClick={() =>
                                        onAction('set_base_flag', { flagId: null, showOnShips: false })
                                      }
                                      className="px-3 py-1.5 rounded-md bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                                    >
                                      Quitar Bandera
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-xs text-slate-400 italic">
                                    Ninguna bandera seleccionada
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 items-start">
                              {/* Checklist + Search Bar (3 cols) */}
                              <div className="lg:col-span-3 space-y-2.5">
                                <div className="relative">
                                  <label htmlFor="flag-search-input" className="sr-only">
                                    Buscar país por nombre
                                  </label>
                                  <input
                                    id="flag-search-input"
                                    data-testid="flag-checklist-search"
                                    type="search"
                                    value={flagSearch}
                                    onChange={(e) => setFlagSearch(e.target.value)}
                                    placeholder="Buscar bandera por nombre de país (ej. República Dominicana, España, México, Argentina...)"
                                    className="w-full px-3.5 py-2 rounded-md bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-sky-400"
                                  />
                                </div>

                                <div
                                  data-testid="country-flag-checklist"
                                  className="max-h-44 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5"
                                >
                                  {filteredFlags.map((flag) => {
                                    const isChecked = myBase.flagId === flag.id;
                                    return (
                                      <label
                                        key={flag.id}
                                        data-testid={`flag-checklist-item-${flag.id}`}
                                        className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md border text-xs cursor-pointer transition-colors select-none ${
                                          isChecked
                                            ? 'bg-sky-950/85 border-sky-400 text-white font-bold shadow-sm'
                                            : 'bg-slate-950/85 hover:bg-slate-900 border-slate-800 text-slate-200'
                                        }`}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={isChecked}
                                          onChange={() => {
                                            if (isChecked) {
                                              onAction('set_base_flag', { flagId: null, showOnShips: false });
                                            } else {
                                              onAction('set_base_flag', {
                                                flagId: flag.id,
                                                offsetX: curOx,
                                                offsetY: curOy,
                                                showOnShips: myBase.flagShowOnShips ?? true,
                                              });
                                            }
                                          }}
                                          className="w-3.5 h-3.5 accent-sky-400 rounded cursor-pointer shrink-0"
                                        />
                                        <CountryFlagIcon flagId={flag.id} width={32} height={20} />
                                        <span className="truncate">{flag.name}</span>
                                      </label>
                                    );
                                  })}
                                  {filteredFlags.length === 0 && (
                                    <div className="col-span-full py-4 text-center text-xs text-slate-400">
                                      No se encontró ningún país con "{flagSearch}".
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Interactive Star Base Adhesion Pad (1 col): click any part of the base diagram to adhere the flag there */}
                              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-col items-center gap-1.5">
                                <div className="text-[11px] font-semibold text-sky-300 text-center">
                                  Adherir en Cualquier Parte de la Base
                                </div>
                                <div
                                  data-testid="interactive-base-flag-pad"
                                  onClick={(e) => {
                                    if (!activeFlag) return;
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const clickX = e.clientX - rect.left - rect.width / 2;
                                    const clickY = e.clientY - rect.top - rect.height / 2;
                                    const worldOx = Math.round((clickX / (rect.width / 2)) * 150);
                                    const worldOy = Math.round((clickY / (rect.height / 2)) * 150);
                                    onAction('set_base_flag', {
                                      flagId: activeFlag.id,
                                      offsetX: worldOx,
                                      offsetY: worldOy,
                                      showOnShips: myBase.flagShowOnShips ?? true,
                                    });
                                  }}
                                  title={
                                    activeFlag
                                      ? 'Haz clic en cualquier parte de la base para adherir tu bandera ahí'
                                      : 'Primero selecciona una bandera en el checklist'
                                  }
                                  className={`relative w-32 h-32 rounded-full bg-gradient-to-b from-slate-800 to-slate-950 border-2 border-sky-500/50 shadow-inner flex items-center justify-center overflow-hidden ${
                                    activeFlag ? 'cursor-crosshair' : 'opacity-60 cursor-not-allowed'
                                  }`}
                                >
                                  {/* Stylized Star Base Hull Rings */}
                                  <div className="w-24 h-24 rounded-full border border-sky-400/35 bg-slate-900/80 flex items-center justify-center">
                                    <div className="w-12 h-12 rounded-full border border-sky-300/50 bg-sky-950/60" />
                                  </div>
                                  {activeFlag && (
                                    <div
                                      style={{
                                        transform: `translate(${Math.round((curOx / 152) * 48)}px, ${Math.round((curOy / 152) * 48)}px)`,
                                      }}
                                      className="absolute pointer-events-none transition-transform duration-150 ring-2 ring-white rounded-[3px] shadow-md"
                                    >
                                      <CountryFlagIcon flagId={activeFlag.id} width={26} height={17} />
                                    </div>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-400 text-center leading-tight font-mono-num">
                                  {activeFlag
                                    ? `Posición en Base: (${curOx}, ${curOy}) — Haz clic para mover`
                                    : 'Selecciona un país a la izquierda'}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Defense Construction Grid + Perimeter Distance Selector */}
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-slate-900/90 border border-emerald-500/30">
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                              Seleccionar y Ubicar Defensas en el Rango ({myBase.defenses.length}/{caps.maxDefenses})
                            </h4>
                            <p className="text-[11px] text-slate-400">
                              Puedes seleccionar cualquier arma de defensa y colocarla en cualquier punto dentro de tu rango (<strong className="text-sky-300">72 u</strong> hasta{' '}
                              <strong className="text-emerald-300">{caps.maxDefenseRadius} u</strong>), muy cerca una de otra según su tamaño sin solaparse en el mismo espacio.
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <label
                              htmlFor="defense-distance-slider"
                              className="text-xs font-semibold text-emerald-300 font-mono-num whitespace-nowrap"
                            >
                              Distancia Perimetral: {Math.min(caps.maxDefenseRadius, Math.max(MIN_DEFENSE_PLACEMENT_RADIUS, defensePlacementDist))} u
                            </label>
                            <input
                              id="defense-distance-slider"
                              type="range"
                              min={MIN_DEFENSE_PLACEMENT_RADIUS}
                              max={caps.maxDefenseRadius}
                              step={5}
                              value={Math.min(caps.maxDefenseRadius, Math.max(MIN_DEFENSE_PLACEMENT_RADIUS, defensePlacementDist))}
                              onChange={(e) => setDefensePlacementDist(Number(e.target.value))}
                              className="w-36 accent-emerald-400 cursor-pointer"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                          {(Object.keys(DEFENSE_CATALOG) as DefenseTypeId[]).map((defId) => {
                            const spec = DEFENSE_CATALOG[defId];
                            const defStats = getDefenseStatsForBaseLevel(defId, myBase.level);
                            const effectiveDist =
                              spec.placement === 'attached'
                                ? 88
                                : Math.min(
                                    caps.maxDefenseRadius,
                                    Math.max(MIN_DEFENSE_PLACEMENT_RADIUS, defensePlacementDist)
                                  );
                            return (
                              <div
                                key={defId}
                                className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col justify-between gap-2.5"
                              >
                                <div className="space-y-2">
                                  <DefenseWeaponIllustration defenseId={defId} />
                                  <div>
                                    <div className="flex items-center justify-between gap-1">
                                      <div className="text-xs font-bold text-white">{spec.name}</div>
                                      <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                                        ⏱ {spec.buildTimeSec}s
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-sky-400 mt-0.5 font-mono-num">
                                      {spec.placement === 'attached'
                                        ? `Ubicación: Núcleo o Rango (72u - ${caps.maxDefenseRadius}u)`
                                        : `Ubicación: Rango a ${effectiveDist} u (Máx ${caps.maxDefenseRadius} u)`}
                                    </div>
                                    <p className="text-[11px] text-slate-400 mt-1">{spec.description}</p>
                                    <div className="text-[11px] text-slate-300 font-mono-num mt-1.5">
                                      Poder: {defStats.power} · Alcance: {defStats.range}u · Vida: {defStats.maxEnergy} · Construcción: {spec.buildTimeSec}s · Upgrade: {spec.upgradeTimeSec}s
                                    </div>
                                  </div>
                                </div>
                                <div className="space-y-1.5">
                                  {onStartDefensePlacement && (
                                    <button
                                      type="button"
                                      data-testid={`select-place-defense-${defId}`}
                                      onClick={() => onStartDefensePlacement(defId)}
                                      className="w-full py-1.5 px-3 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                                    >
                                      Seleccionar y Ubicar ({spec.buildTimeSec}s · {spec.costBlocks}B + {spec.buildCrystals}C)
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onAction('buy_defense', {
                                        typeId: defId,
                                        distance: effectiveDist,
                                      })
                                    }
                                    className="w-full py-1.5 px-3 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                                  >
                                    Instalar Rápido ({spec.buildTimeSec}s · {spec.costBlocks} Block + {spec.buildCrystals} Cristal)
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Active Defense Construction Queue */}
                        {myBase.defenseBuildQueue && myBase.defenseBuildQueue.length > 0 && (
                          <div className="p-3 rounded-lg bg-emerald-950/35 border border-emerald-500/40 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                                ⏱ Armas de Defensa en Construcción ({myBase.defenseBuildQueue.length})
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                              {myBase.defenseBuildQueue.map((q) => {
                                const dSpec = DEFENSE_CATALOG[q.typeId];
                                const totalMs = Math.max(1000, q.completesAt - q.startedAt);
                                const remMs = Math.max(0, q.completesAt - Date.now());
                                const remSec = Math.max(1, Math.ceil(remMs / 1000));
                                const pct = Math.min(100, Math.max(5, Math.round(((totalMs - remMs) / totalMs) * 100)));
                                return (
                                  <div
                                    key={q.id}
                                    className="px-3 py-2 rounded bg-slate-950/90 border border-emerald-500/40 space-y-1.5"
                                  >
                                    <div className="flex items-center justify-between text-xs font-semibold text-white">
                                      <span className="truncate">{dSpec?.name || q.typeId}</span>
                                      <span className="text-emerald-300 font-mono-num">{remSec}s</span>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                      <div
                                        className="h-full bg-emerald-400 transition-all duration-300"
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Installed Defenses List (Multi-select for Batch Level Upgrades + Automatic Random Distribution + Individual Move/Upgrade) */}
                        {myBase.defenses.length > 0 &&
                          (() => {
                            const nowMsDef = Date.now();
                            const installedDefIdSet = new Set(myBase.defenses.map((d) => d.id));
                            const validSelectedDefIds = selectedDefenseIds.filter((id) =>
                              installedDefIdSet.has(id)
                            );
                            const selectedDefObjs = myBase.defenses.filter((d) =>
                              validSelectedDefIds.includes(d.id)
                            );
                            const batchDefCost = calculateBatchDefenseUpgradeCost(
                              selectedDefObjs,
                              myBase.level,
                              nowMsDef
                            );
                            const canAffordBatchDef =
                              batchDefCost.eligibleIds.length > 0 &&
                              currentPlayer.blocks >= batchDefCost.totalBlocks &&
                              currentPlayer.crystals >= batchDefCost.totalCrystals;
                            const upgradeableDefIds = myBase.defenses
                              .filter(
                                (d) =>
                                  (d.level || 1) < MAX_DEFENSE_LEVEL &&
                                  !(d.upgradeCompletesAt && d.upgradeCompletesAt > nowMsDef)
                              )
                              .map((d) => d.id);

                            return (
                              <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                                    {lang === 'en'
                                      ? `Installed Defenses (${myBase.defenses.length}) — Select multiple to batch-upgrade or auto-distribute randomly`
                                      : `Defensas Instaladas en tu Base (${myBase.defenses.length}) — Selecciona varias para subir de nivel juntas o distribuirlas al azar`}
                                  </span>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      data-testid="select-all-defenses-btn"
                                      onClick={() =>
                                        setSelectedDefenseIds(myBase.defenses.map((d) => d.id))
                                      }
                                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-sky-200 text-[11px] font-semibold cursor-pointer"
                                    >
                                      {lang === 'en' ? 'Select All' : 'Seleccionar Todas'}
                                    </button>
                                    <button
                                      type="button"
                                      data-testid="select-upgradeable-defenses-btn"
                                      onClick={() => setSelectedDefenseIds(upgradeableDefIds)}
                                      className="px-2 py-1 rounded bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-200 text-[11px] font-semibold cursor-pointer"
                                    >
                                      {lang === 'en'
                                        ? `Upgradeable (${upgradeableDefIds.length})`
                                        : `Mejorables (${upgradeableDefIds.length})`}
                                    </button>
                                    {validSelectedDefIds.length > 0 && (
                                      <button
                                        type="button"
                                        onClick={() => setSelectedDefenseIds([])}
                                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold cursor-pointer"
                                      >
                                        {lang === 'en' ? 'Clear' : 'Limpiar'}
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {validSelectedDefIds.length > 0 && (
                                  <div
                                    data-testid="defense-batch-controls"
                                    className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-950/90 via-slate-900 to-sky-950/90 border border-sky-400/50 flex flex-wrap items-center justify-between gap-2.5"
                                  >
                                    <div className="space-y-0.5 text-xs">
                                      <div className="font-extrabold text-white">
                                        {lang === 'en'
                                          ? `${validSelectedDefIds.length} defense(s) selected`
                                          : `${validSelectedDefIds.length} defensa(s) seleccionadas`}
                                      </div>
                                      <div
                                        data-testid="defense-batch-cost-summary"
                                        className="text-[11px] font-mono-num text-amber-300"
                                      >
                                        {batchDefCost.eligibleIds.length > 0 ? (
                                          <>
                                            {lang === 'en'
                                              ? `Total Upgrade Cost (${batchDefCost.eligibleIds.length} eligible): `
                                              : `Costo Total de Mejora (${batchDefCost.eligibleIds.length} elegibles): `}
                                            <strong>
                                              {batchDefCost.totalBlocks.toLocaleString()} Block
                                            </strong>{' '}
                                            +{' '}
                                            <strong className="text-sky-300">
                                              {batchDefCost.totalCrystals.toLocaleString()} Crystal
                                            </strong>
                                          </>
                                        ) : lang === 'en' ? (
                                          'Selected defenses are max level or already upgrading (you can still auto-distribute them).'
                                        ) : (
                                          'Las defensas seleccionadas ya están en nivel máximo o mejorando (aún puedes distribuirlas al azar).'
                                        )}
                                      </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                      <button
                                        type="button"
                                        data-testid="batch-upgrade-defenses-btn"
                                        disabled={!canAffordBatchDef}
                                        onClick={async () => {
                                          await onAction('upgrade_defenses_batch', {
                                            defenseIds: batchDefCost.eligibleIds,
                                          });
                                          setSelectedDefenseIds([]);
                                        }}
                                        className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-indigo-500 to-indigo-700 hover:from-indigo-400 hover:to-indigo-600 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-extrabold border-t border-t-indigo-200/60 border-b-2 border-b-indigo-950 cursor-pointer whitespace-nowrap"
                                      >
                                        {lang === 'en'
                                          ? `⬆ Upgrade Selected (${batchDefCost.eligibleIds.length})`
                                          : `⬆ Subir Nivel (${batchDefCost.eligibleIds.length})`}
                                      </button>

                                      <button
                                        type="button"
                                        data-testid="auto-distribute-defenses-btn"
                                        onClick={async () => {
                                          await onAction('auto_distribute_defenses', {
                                            defenseIds: validSelectedDefIds,
                                          });
                                          setSelectedDefenseIds([]);
                                        }}
                                        className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-emerald-400 to-teal-600 hover:from-emerald-300 hover:to-teal-500 text-slate-950 text-xs font-extrabold border-t border-t-white/70 border-b-2 border-b-teal-950 cursor-pointer whitespace-nowrap"
                                      >
                                        {lang === 'en'
                                          ? `🎲 Auto-Distribute Randomly (${validSelectedDefIds.length})`
                                          : `🎲 Distribuir al Azar (${validSelectedDefIds.length})`}
                                      </button>
                                    </div>
                                  </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                  {myBase.defenses.map((def, i) => {
                                    const dSpec = DEFENSE_CATALOG[def.typeId];
                                    const curDefLv = def.level || 1;
                                    const dUpgStats = getDefenseStatsForBaseLevel(
                                      def.typeId,
                                      myBase.level,
                                      curDefLv
                                    );
                                    const isDefUpgrading = Boolean(
                                      def.upgradeCompletesAt && def.upgradeCompletesAt > nowMsDef
                                    );
                                    const defRemMs = isDefUpgrading
                                      ? Math.max(0, (def.upgradeCompletesAt || 0) - nowMsDef)
                                      : 0;
                                    const isDefChecked = validSelectedDefIds.includes(def.id);
                                    const toggleDefCheck = (e: React.MouseEvent | React.ChangeEvent) => {
                                      e.stopPropagation();
                                      setSelectedDefenseIds((prev) =>
                                        prev.includes(def.id)
                                          ? prev.filter((id) => id !== def.id)
                                          : [...prev, def.id]
                                      );
                                    };
                                    return (
                                      <div
                                        key={def.id}
                                        onClick={() =>
                                          onStartDefenseRelocate &&
                                          onStartDefenseRelocate(def.id, def.typeId)
                                        }
                                        className={`px-3 py-2 rounded bg-slate-950 hover:bg-slate-900 border flex flex-col justify-between gap-2 cursor-pointer transition-colors ${
                                          isDefChecked
                                            ? 'border-sky-400 ring-1 ring-sky-400/50 bg-sky-950/25'
                                            : 'border-slate-800 hover:border-sky-500/60'
                                        }`}
                                      >
                                        <div className="flex items-start justify-between gap-2">
                                          <div className="flex items-start gap-2 min-w-0">
                                            <input
                                              type="checkbox"
                                              data-testid={`select-defense-checkbox-${i}`}
                                              checked={isDefChecked}
                                              onClick={(e) => e.stopPropagation()}
                                              onChange={toggleDefCheck}
                                              className="mt-0.5 w-4 h-4 accent-sky-400 rounded cursor-pointer shrink-0"
                                            />
                                            <div className="min-w-0">
                                              <div className="text-xs font-semibold text-white truncate">
                                                #{i + 1} {dSpec.name} · {lang === 'en' ? 'Lv' : 'Nv'}{' '}
                                                {curDefLv}/{MAX_DEFENSE_LEVEL}
                                              </div>
                                              <div className="text-[11px] text-slate-400 font-mono-num">
                                                Dist: {Math.round(def.distance || 88)} u ·{' '}
                                                {lang === 'en' ? 'Angle' : 'Ángulo'}:{' '}
                                                {Math.round((def.angleRad * 180) / Math.PI)}° ·{' '}
                                                {dSpec.upgradeTimeSec}s
                                              </div>
                                            </div>
                                          </div>
                                          {onStartDefenseRelocate && (
                                            <button
                                              type="button"
                                              data-testid={`relocate-defense-${i}`}
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                onStartDefenseRelocate(def.id, def.typeId);
                                              }}
                                              className="px-2 py-1 rounded bg-sky-600/90 hover:bg-sky-500 text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                                            >
                                              {lang === 'en' ? 'Move' : 'Ubicar'}
                                            </button>
                                          )}
                                        </div>
                                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                                          {curDefLv < MAX_DEFENSE_LEVEL ? (
                                            isDefUpgrading ? (
                                              <span className="text-[11px] font-bold text-amber-300 font-mono-num">
                                                ⏱ {lang === 'en' ? 'Upgrading to Lv' : 'Mejorando a Nv'}{' '}
                                                {def.upgradeTargetLevel || curDefLv + 1} (
                                                {formatUpgradeCountdown(defRemMs)})
                                              </span>
                                            ) : (
                                              <button
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  onAction('upgrade_defense', { defenseId: def.id });
                                                }}
                                                className="w-full py-1 px-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold whitespace-nowrap cursor-pointer"
                                              >
                                                {lang === 'en'
                                                  ? `Upgrade Lv ${curDefLv + 1} (${dSpec.upgradeTimeSec}s · ${dUpgStats.upgradeCostBlocks}B + ${dUpgStats.upgradeCostCrystals}C)`
                                                  : `Subir a Nv ${curDefLv + 1} (${dSpec.upgradeTimeSec}s · ${dUpgStats.upgradeCostBlocks}B + ${dUpgStats.upgradeCostCrystals}C)`}
                                              </button>
                                            )
                                          ) : (
                                            <span className="text-[11px] font-bold text-emerald-400">
                                              {lang === 'en'
                                                ? `LV ${MAX_DEFENSE_LEVEL} MAX`
                                                : `NV ${MAX_DEFENSE_LEVEL} MÁX`}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}
                      </div>

                      {/* Uso Automático al Azar de las Super Armas de Defensa en Comando de Base Estelar (Por defecto deshabilitado) */}
                      {(() => {
                        const autoCfg = normalizeBaseAutoSuperWeaponConfig(
                          myBase.autoSuperWeaponConfig
                        );
                        const storedSwList = Array.isArray(myBase.superWeapons)
                          ? myBase.superWeapons
                          : [];
                        const autoThreshold = getSuperWeaponRangeThresholdForBaseLevel(
                          myBase.level
                        );
                        const presetCounts = [1, 3, 5, 10, 20, 50];

                        return (
                          <div
                            data-testid="base-auto-super-weapons-panel"
                            className="p-4 rounded-xl bg-slate-900/95 border border-amber-500/40 space-y-3.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="space-y-0.5 flex-1 min-w-[260px]">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                                    ⚡ Uso Automático al Azar de Super Armas de Defensa
                                  </h4>
                                  <span
                                    data-testid="base-auto-super-weapons-status-badge"
                                    className={`px-2 py-0.5 rounded text-[11px] font-extrabold border ${
                                      autoCfg.enabled
                                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                                        : 'bg-slate-800 border-slate-600 text-slate-300'
                                    }`}
                                  >
                                    {autoCfg.enabled
                                      ? `HABILITADO (${autoCfg.remainingAutoActivations}/${autoCfg.maxAutoActivations} veces restantes)`
                                      : 'DESHABILITADO (Por defecto)'}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-300 leading-relaxed">
                                  Cuando está habilitado, la Base Estelar podrá usar automáticamente al azar cualquiera de las Super Armas configuradas para defenderse cuando esté siendo atacada o desde que algún enemigo en guerra entre en su umbral (<strong className="text-sky-300">{autoThreshold} u</strong>). Configura aquí cuáles armas se activan automáticamente por la base y cuáles no, y la cantidad de veces que puede hacerlo.
                                </p>
                              </div>

                              <button
                                type="button"
                                data-testid="toggle-base-auto-super-weapons-btn"
                                onClick={() => {
                                  const nextEnabled = !autoCfg.enabled;
                                  const nextRem =
                                    nextEnabled && autoCfg.remainingAutoActivations <= 0
                                      ? autoCfg.maxAutoActivations
                                      : autoCfg.remainingAutoActivations;
                                  void onAction('configure_base_auto_super_weapons', {
                                    enabled: nextEnabled,
                                    allowedTypeIds: autoCfg.allowedTypeIds,
                                    disabledWeaponIds: autoCfg.disabledWeaponIds,
                                    maxAutoActivations: autoCfg.maxAutoActivations,
                                    remainingAutoActivations: nextRem,
                                  });
                                }}
                                className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer border-t border-b-[3px] whitespace-nowrap ${
                                  autoCfg.enabled
                                    ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-slate-950 border-t-emerald-100 border-b-emerald-950 shadow-md'
                                    : 'bg-gradient-to-b from-slate-700 to-slate-800 hover:from-amber-500 hover:to-amber-600 hover:text-slate-950 text-slate-200 border-t-slate-500 border-b-slate-950'
                                }`}
                              >
                                {autoCfg.enabled
                                  ? 'Desactivar Uso Automático'
                                  : 'Habilitar Uso Automático al Azar'}
                              </button>
                            </div>

                            {/* Configuración de cantidad de veces que la base puede activar automáticamente Super Armas */}
                            <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                              <div className="space-y-0.5">
                                <div className="text-xs font-bold text-white">
                                  Cantidad de veces que la base puede activarla automáticamente:
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono-num">
                                  Restantes:{' '}
                                  <strong className="text-amber-300">
                                    {autoCfg.remainingAutoActivations}
                                  </strong>{' '}
                                  de{' '}
                                  <strong className="text-sky-300">
                                    {autoCfg.maxAutoActivations}
                                  </strong>{' '}
                                  veces configuradas
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                {presetCounts.map((cnt) => {
                                  const isSelected =
                                    autoCfg.maxAutoActivations === cnt &&
                                    autoCfg.remainingAutoActivations === cnt;
                                  return (
                                    <button
                                      key={cnt}
                                      type="button"
                                      data-testid={`auto-super-weapon-count-btn-${cnt}`}
                                      onClick={() => {
                                        void onAction('configure_base_auto_super_weapons', {
                                          enabled: autoCfg.enabled,
                                          allowedTypeIds: autoCfg.allowedTypeIds,
                                          disabledWeaponIds: autoCfg.disabledWeaponIds,
                                          maxAutoActivations: cnt,
                                          remainingAutoActivations: cnt,
                                        });
                                      }}
                                      className={`px-2.5 py-1 rounded text-xs font-mono-num font-bold cursor-pointer transition-colors ${
                                        isSelected
                                          ? 'bg-amber-400 text-slate-950 font-extrabold shadow'
                                          : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200'
                                      }`}
                                    >
                                      {cnt}x
                                    </button>
                                  );
                                })}

                                <label className="flex items-center gap-1.5 ml-1 text-xs text-slate-300">
                                  <span>Personalizar:</span>
                                  <input
                                    type="number"
                                    data-testid="auto-super-weapon-custom-count-input"
                                    min={1}
                                    max={500}
                                    value={autoCfg.maxAutoActivations}
                                    onChange={(e) => {
                                      const val = Math.max(
                                        1,
                                        Math.min(500, Math.floor(Number(e.target.value) || 1))
                                      );
                                      void onAction('configure_base_auto_super_weapons', {
                                        enabled: autoCfg.enabled,
                                        allowedTypeIds: autoCfg.allowedTypeIds,
                                        disabledWeaponIds: autoCfg.disabledWeaponIds,
                                        maxAutoActivations: val,
                                        remainingAutoActivations: val,
                                      });
                                    }}
                                    className="w-16 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono-num text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                                  />
                                </label>
                              </div>
                            </div>

                            {/* Configurar cuáles Super Armas se activan automáticamente por la base y cuáles no */}
                            <div className="space-y-2">
                              <div className="text-xs font-bold text-sky-300">
                                Configurar cuáles Super Armas se activan automáticamente por la base y cuáles no:
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                                {ALL_SUPER_WEAPON_TYPE_IDS.filter((id) => id !== 'atomic_plasma').map((typeId) => {
                                  const spec = SUPER_WEAPON_CATALOG[typeId];
                                  const isAllowed = autoCfg.allowedTypeIds.includes(typeId);
                                  const ownedCount = storedSwList.filter(
                                    (w) => w.typeId === typeId
                                  ).length;
                                  return (
                                    <label
                                      key={typeId}
                                      data-testid={`auto-super-weapon-type-toggle-${typeId}`}
                                      className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border text-xs cursor-pointer select-none transition-colors ${
                                        isAllowed
                                          ? 'bg-emerald-950/55 border-emerald-400/60 text-white'
                                          : 'bg-slate-950/80 border-slate-800 text-slate-400'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <input
                                          type="checkbox"
                                          checked={isAllowed}
                                          onChange={(e) => {
                                            const nextTypes = e.target.checked
                                              ? Array.from(
                                                  new Set([...autoCfg.allowedTypeIds, typeId])
                                                )
                                              : autoCfg.allowedTypeIds.filter((t) => t !== typeId);
                                            void onAction('configure_base_auto_super_weapons', {
                                              enabled: autoCfg.enabled,
                                              allowedTypeIds: nextTypes,
                                              disabledWeaponIds: autoCfg.disabledWeaponIds,
                                              maxAutoActivations: autoCfg.maxAutoActivations,
                                              remainingAutoActivations:
                                                autoCfg.remainingAutoActivations,
                                            });
                                          }}
                                          className="w-3.5 h-3.5 accent-emerald-400 rounded cursor-pointer shrink-0"
                                        />
                                        <div className="min-w-0">
                                          <div className="font-bold truncate">{spec.name}</div>
                                          <div className="text-[10px] font-mono-num text-slate-400">
                                            En base: {ownedCount} ·{' '}
                                            {isAllowed ? 'Auto: SÍ' : 'Auto: NO'}
                                          </div>
                                        </div>
                                      </div>
                                    </label>
                                  );
                                })}
                              </div>

                              {/* Si el usuario tiene Super Armas almacenadas, permitir también activar/desactivar cada unidad individual */}
                              {storedSwList.length > 0 && (
                                <div className="pt-2 space-y-1.5">
                                  <div className="text-[11px] font-semibold text-slate-300">
                                    Super Armas actualmente en tu Base ({storedSwList.length}/5) — Selección individual para uso automático:
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                    {storedSwList
                                      .filter((sw) => sw.typeId !== 'atomic_plasma')
                                      .map((sw, idx) => {
                                      const spec = SUPER_WEAPON_CATALOG[sw.typeId];
                                      const isTypeAllowed = autoCfg.allowedTypeIds.includes(
                                        sw.typeId
                                      );
                                      const isIndividuallyDisabled =
                                        autoCfg.disabledWeaponIds.includes(sw.id);
                                      const isEffectiveAuto =
                                        isTypeAllowed && !isIndividuallyDisabled;
                                      const remUses = sw.remainingUses ?? SUPER_WEAPON_MAX_USES;
                                      const cdRemMs = getSuperWeaponCooldownRemainingMs(
                                        sw.cooldownUntil,
                                        Date.now()
                                      );
                                      const cdRemSec = Math.ceil(cdRemMs / 1000);
                                      return (
                                        <label
                                          key={sw.id}
                                          data-testid={`auto-super-weapon-unit-toggle-${sw.id}`}
                                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer select-none ${
                                            isEffectiveAuto
                                              ? 'bg-sky-950/60 border-sky-400/60 text-white'
                                              : 'bg-slate-950 border-slate-800 text-slate-400'
                                          }`}
                                        >
                                          <div className="flex items-center gap-2 min-w-0">
                                            <input
                                              type="checkbox"
                                              checked={isEffectiveAuto}
                                              onChange={(e) => {
                                                const wantAuto = e.target.checked;
                                                const nextTypes = wantAuto
                                                  ? Array.from(
                                                      new Set([
                                                        ...autoCfg.allowedTypeIds,
                                                        sw.typeId,
                                                      ])
                                                    )
                                                  : autoCfg.allowedTypeIds;
                                                const nextDisabled = wantAuto
                                                  ? autoCfg.disabledWeaponIds.filter(
                                                      (id) => id !== sw.id
                                                    )
                                                  : Array.from(
                                                      new Set([...autoCfg.disabledWeaponIds, sw.id])
                                                    );
                                                void onAction(
                                                  'configure_base_auto_super_weapons',
                                                  {
                                                    enabled: autoCfg.enabled,
                                                    allowedTypeIds: nextTypes,
                                                    disabledWeaponIds: nextDisabled,
                                                    maxAutoActivations:
                                                      autoCfg.maxAutoActivations,
                                                    remainingAutoActivations:
                                                      autoCfg.remainingAutoActivations,
                                                  }
                                                );
                                              }}
                                              className="w-3.5 h-3.5 accent-sky-400 rounded cursor-pointer shrink-0"
                                            />
                                            <div className="min-w-0">
                                              <div className="font-bold truncate">
                                                #{idx + 1} {spec.name} (Nv.{sw.level})
                                              </div>
                                              <div className="text-[10px] font-mono-num text-slate-300">
                                                Usos: {remUses}/{SUPER_WEAPON_MAX_USES}
                                                {cdRemMs > 0
                                                  ? ` · Enfriamiento: ${cdRemSec}s`
                                                  : ' · Lista'}
                                              </div>
                                            </div>
                                          </div>
                                          <span
                                            className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                                              isEffectiveAuto
                                                ? 'bg-emerald-500/25 text-emerald-300'
                                                : 'bg-slate-800 text-slate-400'
                                            }`}
                                          >
                                            {isEffectiveAuto ? 'AUTO' : 'MANUAL'}
                                          </span>
                                        </label>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()
              )}
            </>
          )}

          {/* TAB 2: HANGAR (6 Ship Species with 2.5D Ship & Weapon Images, Cruiser Powers, Defense Weapons) */}
          {activeTab === 'hangar' && (
            <div className="space-y-5">
              {/* Active Ship Construction Queue in Hangar */}
              {myBase?.shipBuildQueue && myBase.shipBuildQueue.length > 0 && (
                <div className="p-3.5 rounded-lg bg-sky-950/35 border border-sky-500/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                      ⏱ Naves en Construcción en el Astillero ({myBase.shipBuildQueue.length}) — Se desplegarán al completar
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {myBase.shipBuildQueue.map((q) => {
                      const sSpec = SHIP_CATALOG[q.typeId];
                      const totalMs = Math.max(1000, q.completesAt - q.startedAt);
                      const remMs = Math.max(0, q.completesAt - Date.now());
                      const remSec = Math.max(1, Math.ceil(remMs / 1000));
                      const pct = Math.min(100, Math.max(5, Math.round(((totalMs - remMs) / totalMs) * 100)));
                      return (
                        <div
                          key={q.id}
                          className="px-3 py-2 rounded bg-slate-950/90 border border-sky-500/40 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs font-semibold text-white">
                            <span style={{ color: sSpec?.secondaryColor }}>{sSpec?.name || q.typeId}</span>
                            <span className="text-sky-300 font-mono-num">Despliegue en {remSec}s</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-sky-400 transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Puente Cilíndrico de Nanobots Recolectores (Sustituye a las Naves Recolectoras) */}
              {myBase &&
                (() => {
                  const bStats = getCrystalBridgeStatsForBaseLevel(myBase.level);
                  const br = myBase.crystalBridge;
                  const isBrDestroyed = Boolean(br && (br.isDestroyed || br.energy <= 0));
                  const curBrEnergy = isBrDestroyed
                    ? 0
                    : Math.round(br?.energy ?? bStats.maxEnergy);
                  const rebuildCheck = canRebuildCrystalBridge({
                    bridge: br,
                    baseIsDestroyed: myBase.isDestroyed,
                    playerBlocks: currentPlayer.blocks,
                    playerCrystals: currentPlayer.crystals,
                  });
                  return (
                    <div
                      data-testid="hangar-crystal-nanobot-bridge-panel"
                      className={`p-4 rounded-lg border space-y-2.5 ${
                        isBrDestroyed
                          ? 'bg-rose-950/40 border-rose-500/60'
                          : 'bg-slate-900/95 border-sky-500/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-400">
                            Sistema de Minería de Cristal · Puente Cilíndrico Semi-Transparente de Nanobots
                          </span>
                          <h3 className="text-sm font-bold text-white">
                            Puente de Nanobots Recolectores · Nivel {bStats.bridgeLevel} / {MAX_CRYSTAL_BRIDGE_LEVEL}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-1 rounded text-xs font-mono-num font-bold border ${
                              isBrDestroyed
                                ? 'bg-rose-950/90 border-rose-400/60 text-rose-200'
                                : 'bg-sky-950/90 border-sky-400/50 text-sky-200'
                            }`}
                          >
                            {isBrDestroyed
                              ? '⚠ PUENTE DESTRUIDO'
                              : `Vida: ${curBrEnergy} / ${bStats.maxEnergy} · ${bStats.nanobotCount} Nanobots Activos`}
                          </span>
                          {isBrDestroyed && (
                            <button
                              type="button"
                              data-testid="hangar-rebuild-crystal-bridge-btn"
                              disabled={!rebuildCheck.allowed}
                              onClick={() => onAction('rebuild_crystal_bridge', {})}
                              className="px-3.5 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Construir Puente ({CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS} Block + {CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS} Cristal)
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        El puente cilíndrico cerrado semi-transparente conecta tu Base con los Cristales. Sus{' '}
                        <strong className="text-sky-300">{bStats.nanobotCount} nanobots</strong> (esferas luminosas que se encienden al llenarse de cristal y se opacan al ir vacías) recolectan{' '}
                        <strong className="text-cyan-300">{bStats.crystalsPerNanobot} Cristal</strong> cada uno (toman 2 segundos recolectando en el cristal) a velocidad{' '}
                        <strong className="text-emerald-300">{bStats.nanobotSpeed} u/s</strong>. Sube automáticamente con tu Base hasta Nivel 12 (+1 nanobot, +20% vida, velocidad de 30 hasta 55 u/s en Nivel 12 y +5 cristal por nivel). Si los enemigos lo destruyen, puedes volver a construirlo por{' '}
                        <strong className="text-amber-300">{CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS} Block + {CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS} Cristal</strong>.
                      </p>
                    </div>
                  );
                })()}

              {/* 5 Warship Species Catalog with Ship 2.5D Preview & Weapon Illustration */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    Astillero Espacial: 5 Especies de Naves de Guerra y sus Sistemas de Armas (Incluyendo Cruser)
                  </h3>
                  <div className="text-[11px] font-mono-num px-2.5 py-1 rounded bg-sky-950/90 border border-sky-500/40 text-sky-200">
                    Atajos Hangar Naves: <strong className="text-white">[Z]</strong> Interceptor · <strong className="text-white">[C]</strong> Caza Solar · <strong className="text-white">[B]</strong> Fragata · <strong className="text-white">[N]</strong> Destructor · <strong className="text-white">[R]</strong> Cruser <span className="text-sky-400/90">(o Numpad 1-5 / Shift+1-5)</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {(Object.keys(SHIP_CATALOG) as ShipTypeId[])
                    .filter((typeId) => !SHIP_CATALOG[typeId].isHarvester)
                    .map((typeId) => {
                    const spec = SHIP_CATALOG[typeId];
                    const shipShortcut = HANGAR_SHIP_PURCHASE_SHORTCUTS[typeId as Exclude<ShipTypeId, 'recolector'>];
                    return (
                      <div
                        key={typeId}
                        data-testid={`hangar-ship-card-${typeId}`}
                        className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="font-bold text-sm"
                                style={{ color: spec.secondaryColor }}
                              >
                                {spec.name}
                              </span>
                              {shipShortcut && (
                                <span
                                  title={`Atajo de teclado en Hangar: Tecla ${shipShortcut.keyLabel} (o ${shipShortcut.altLabel})`}
                                  className="text-[10px] font-mono-num font-bold px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-amber-300"
                                >
                                  Tecla [{shipShortcut.keyLabel}]
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-sky-950/80 border border-sky-500/40 text-sky-300">
                                ⏱ {spec.buildTimeSec}s
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono-num">
                                Tamaño {spec.size}
                              </span>
                            </div>
                          </div>

                          {/* 2.5D Ship Visual Preview + Role */}
                          <div className="flex items-center gap-3">
                            <Ship25DPreviewCanvas typeId={typeId} width={136} height={78} />
                            <div className="space-y-1 text-[11px] font-mono-num text-slate-300">
                              <div className="font-sans font-semibold text-slate-200 leading-tight">
                                {spec.role}
                              </div>
                              <div>Energía/Vida: {spec.baseEnergy}</div>
                              {spec.isHarvester ? (
                                <div>Recolecta Nv 1: 5 Cristal (+2/nivel)</div>
                              ) : (
                                <div>Poder: {spec.basePower} · Alcance: {spec.attackRange}u</div>
                              )}
                              <div>Vel Nv 1: {spec.baseSpeed} (+2%/nivel)</div>
                              <div className="text-sky-300">
                                Construcción: {spec.buildTimeSec}s · Upgrade: {spec.upgradeTimeSec}s
                              </div>
                              <div>
                                Eva: {Math.round(spec.baseEvasion * 100)}% ·{' '}
                                {spec.isHarvester
                                  ? 'Minería'
                                  : `Punt: ${Math.round(spec.baseAccuracy * 100)}%`}
                              </div>
                            </div>
                          </div>

                          {/* Dedicated Weapon Visual Preview & Description */}
                          <div className="flex items-center gap-2.5 p-2 rounded-md bg-slate-950/90 border border-slate-800/90">
                            <ShipWeaponIllustration
                              weaponType={spec.weaponType}
                              primaryColor={spec.primaryColor}
                              secondaryColor={spec.secondaryColor}
                            />
                            <div className="min-w-0">
                              <div className="text-[10px] uppercase tracking-wider text-sky-400 font-semibold">
                                Sistema de Arma
                              </div>
                              <div className="text-xs font-bold text-slate-100 truncate">
                                {spec.weaponName}
                              </div>
                              <div className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                                {spec.strategyHint}
                              </div>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onAction('buy_ship', { typeId })}
                          className="w-full py-2 px-3 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          Construir {shipShortcut ? `[${shipShortcut.keyLabel}] ` : ''}({spec.buildTimeSec}s · {spec.costBlocks} Block + {spec.buildCrystals} Cristal)
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Base Defense Weapons Reference & Quick Installation in Hangar */}
              {myBase && (
                <div className="p-4 rounded-lg bg-slate-900 border border-emerald-500/35 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Armamentos de Defensa de Base Estelar (Rango Actual Nv {myBase.level}: {getBaseCapacities(myBase.level).maxDefenseRadius} u / 1,500 u máx · Construcción: 12s · Upgrade: 30s–120s)
                      </h3>
                      <p className="text-xs text-slate-300">
                        Cada aumento de nivel de la Base o de la defensa incrementa sus estadísticas en +10% Poder, +10% Vida y +1% Alcance. Apuntan automáticamente hacia donde disparan.
                      </p>
                    </div>
                    <div className="text-[11px] font-mono-num px-2.5 py-1 rounded bg-emerald-950/90 border border-emerald-500/40 text-emerald-200">
                      Atajos Hangar Defensas: <strong className="text-white">[T]</strong> Lanzamisiles · <strong className="text-white">[Y]</strong> Torreta Cinética · <strong className="text-white">[O]</strong> Cañón Plasma · <strong className="text-white">[P]</strong> Escudo Iónico <span className="text-emerald-400/90">(o Numpad 6-9 / Shift+6-9)</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {(Object.keys(DEFENSE_CATALOG) as DefenseTypeId[]).map((defId) => {
                      const dSpec = DEFENSE_CATALOG[defId];
                      const dStats = getDefenseStatsForBaseLevel(defId, myBase.level);
                      const maxRad = getBaseCapacities(myBase.level).maxDefenseRadius;
                      const distToUse =
                        dSpec.placement === 'attached'
                          ? 88
                          : Math.min(maxRad, Math.max(MIN_DEFENSE_PLACEMENT_RADIUS, defensePlacementDist));
                      const defShortcut = HANGAR_DEFENSE_PURCHASE_SHORTCUTS[defId];
                      return (
                        <div
                          key={defId}
                          data-testid={`hangar-defense-card-${defId}`}
                          className="p-3 rounded bg-slate-950 border border-slate-800 flex flex-col justify-between gap-2"
                        >
                          <div className="space-y-1.5">
                            <DefenseWeaponIllustration defenseId={defId} />
                            <div className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1.5">
                                <div className="text-xs font-bold text-white">{dSpec.name}</div>
                                {defShortcut && (
                                  <span
                                    title={`Atajo de teclado en Hangar: Tecla ${defShortcut.keyLabel} (o ${defShortcut.altLabel})`}
                                    className="text-[10px] font-mono-num font-bold px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-amber-300"
                                  >
                                    Tecla [{defShortcut.keyLabel}]
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                                ⏱ {dSpec.buildTimeSec}s · Upg {dSpec.upgradeTimeSec}s
                              </span>
                            </div>
                            <div className="text-[11px] text-emerald-400 font-mono-num">
                              Poder: {dStats.power} · Vida: {dStats.maxEnergy} · Alcance: {dStats.range}u
                            </div>
                            <p className="text-[11px] text-slate-400">{dSpec.description}</p>
                          </div>
                          <div className="space-y-1">
                            {onStartDefensePlacement && (
                              <button
                                type="button"
                                onClick={() => onStartDefensePlacement(defId)}
                                className="w-full py-1.5 px-2.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold whitespace-nowrap"
                              >
                                Seleccionar y Ubicar ({dSpec.buildTimeSec}s)
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onAction('buy_defense', {
                                  typeId: defId,
                                  distance: distToUse,
                                })
                              }
                              className="w-full py-1.5 px-2.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap"
                            >
                              Instalar {defShortcut ? `[${defShortcut.keyLabel}] ` : ''}({dSpec.buildTimeSec}s · {dSpec.costBlocks}B + {dSpec.buildCrystals}C)
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Active Fleet List & Ship Leveling (Level 1 to 12) + Auto-Return Option (>3000u & >7h idle -> 300u) */}
              <div className="space-y-2.5">
                <div className="p-3 rounded-lg bg-slate-900/90 border border-sky-500/30 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                        Retorno Automático por Inactividad (&gt; 3,000 u · &gt; 7 Horas)
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          currentPlayer.autoReturnIdleShips
                            ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                            : 'bg-slate-800 border border-slate-700 text-slate-400'
                        }`}
                      >
                        {currentPlayer.autoReturnIdleShips ? 'ACTIVO' : 'DESACTIVADO'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Si está activo, cualquiera de tus naves a más de <strong className="text-sky-300">3,000 u</strong> de distancia de tu base que lleve más de <strong className="text-amber-300">7 horas</strong> sin moverse de ese lugar regresará automáticamente a tu base a una distancia de <strong className="text-emerald-300">300 u</strong>.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="toggle-auto-return-idle-ships-btn"
                    onClick={() =>
                      onAction('toggle_auto_return_idle_ships', {
                        enabled: !currentPlayer.autoReturnIdleShips,
                      })
                    }
                    className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer border-b-2 ${
                      currentPlayer.autoReturnIdleShips
                        ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-900 text-white shadow-[0_0_14px_rgba(16,185,129,0.4)]'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-950 text-slate-200'
                    }`}
                  >
                    {currentPlayer.autoReturnIdleShips
                      ? 'Retorno Automático: ACTIVO (Desactivar)'
                      : 'Activar Retorno Automático (>3000u / 7h → 300u)'}
                  </button>
                </div>

                {(() => {
                  const nowMsShip = Date.now();
                  const ownedShipIdSet = new Set(myShips.map((s) => s.id));
                  const validSelectedShipIds = selectedShipUpgradeIds.filter((id) =>
                    ownedShipIdSet.has(id)
                  );
                  const selectedShipObjs = myShips.filter((s) =>
                    validSelectedShipIds.includes(s.id)
                  );
                  const batchShipCost = calculateBatchShipUpgradeCost(selectedShipObjs, nowMsShip);
                  const canAffordBatchShips =
                    batchShipCost.eligibleIds.length > 0 &&
                    currentPlayer.blocks >= batchShipCost.totalBlocks &&
                    currentPlayer.crystals >= batchShipCost.totalCrystals;
                  const upgradeableShipIds = myShips
                    .filter(
                      (s) =>
                        s.level < MAX_SHIP_LEVEL &&
                        !(s.upgradeCompletesAt && s.upgradeCompletesAt > nowMsShip)
                    )
                    .map((s) => s.id);

                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                          {lang === 'en'
                            ? `Your Deployed Fleet (${myShips.length} Ships · Upgrade up to Lv ${MAX_SHIP_LEVEL})`
                            : `Tu Flota Desplegada (${myShips.length} Naves · Suben hasta Nivel ${MAX_SHIP_LEVEL})`}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            data-testid="select-upgradeable-ships-btn"
                            onClick={() => setSelectedShipUpgradeIds(upgradeableShipIds)}
                            className="px-2.5 py-1 rounded bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            {lang === 'en'
                              ? `Select Upgradeable (${upgradeableShipIds.length})`
                              : `Seleccionar Mejorables (${upgradeableShipIds.length})`}
                          </button>
                          {validSelectedShipIds.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setSelectedShipUpgradeIds([])}
                              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              {lang === 'en' ? 'Clear' : 'Limpiar'}
                            </button>
                          )}
                          {myWarships.length > 0 && (
                            <button
                              type="button"
                              onClick={() => onAction('fleet_order', { order: 'defend' })}
                              className="px-3 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                            >
                              {lang === 'en'
                                ? 'Order All to Defend Base'
                                : 'Ordenar a Todas Defender Base'}
                            </button>
                          )}
                        </div>
                      </div>

                      {validSelectedShipIds.length > 0 && (
                        <div
                          data-testid="ship-batch-upgrade-bar"
                          className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-950/95 via-slate-900 to-sky-950/95 border border-sky-400/50 flex flex-wrap items-center justify-between gap-2.5"
                        >
                          <div className="space-y-0.5 text-xs">
                            <div className="font-extrabold text-white">
                              {lang === 'en'
                                ? `${validSelectedShipIds.length} ship(s) selected for batch upgrade`
                                : `${validSelectedShipIds.length} nave(s) seleccionadas para subir de nivel`}
                            </div>
                            <div
                              data-testid="ship-batch-cost-summary"
                              className="text-[11px] font-mono-num text-amber-300"
                            >
                              {batchShipCost.eligibleIds.length > 0 ? (
                                <>
                                  {lang === 'en'
                                    ? `Total Cost (${batchShipCost.eligibleIds.length} ships): `
                                    : `Gasto Total (${batchShipCost.eligibleIds.length} naves): `}
                                  <strong>
                                    {batchShipCost.totalBlocks.toLocaleString()} Block
                                  </strong>{' '}
                                  +{' '}
                                  <strong className="text-sky-300">
                                    {batchShipCost.totalCrystals.toLocaleString()} Crystal
                                  </strong>
                                </>
                              ) : lang === 'en' ? (
                                'No selected ships are currently eligible for upgrade.'
                              ) : (
                                'Ninguna de las naves seleccionadas puede mejorar en este momento.'
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            data-testid="batch-upgrade-ships-btn"
                            disabled={!canAffordBatchShips}
                            onClick={async () => {
                              await onAction('upgrade_ships_batch', {
                                shipIds: batchShipCost.eligibleIds,
                              });
                              setSelectedShipUpgradeIds([]);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-b from-indigo-400 via-indigo-500 to-indigo-700 hover:from-indigo-300 hover:to-indigo-600 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-extrabold border-t border-t-indigo-200/70 border-b-2 border-b-indigo-950 cursor-pointer whitespace-nowrap"
                          >
                            {lang === 'en'
                              ? `⬆ Upgrade ${batchShipCost.eligibleIds.length} Ship(s) Simultaneously`
                              : `⬆ Subir Nivel a ${batchShipCost.eligibleIds.length} Nave(s) a la Vez`}
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {myShips.map((ship) => {
                          const spec = SHIP_CATALOG[ship.typeId];
                          const stats = getShipStatsForLevel(ship.typeId, ship.level);
                          const isUpgrading = Boolean(
                            ship.upgradeCompletesAt && ship.upgradeCompletesAt > nowMsShip
                          );
                          const remMs = isUpgrading
                            ? Math.max(0, (ship.upgradeCompletesAt || 0) - nowMsShip)
                            : 0;
                          const canBatchSelect = ship.level < MAX_SHIP_LEVEL && !isUpgrading;
                          const isShipChecked = validSelectedShipIds.includes(ship.id);
                          return (
                            <div
                              key={ship.id}
                              className={`p-3 rounded bg-slate-900 border flex items-center justify-between gap-2.5 transition-colors ${
                                isShipChecked
                                  ? 'border-sky-400 ring-1 ring-sky-400/50 bg-sky-950/25'
                                  : 'border-slate-800'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  data-testid={`select-ship-upgrade-${ship.id}`}
                                  disabled={!canBatchSelect}
                                  checked={isShipChecked}
                                  onChange={() =>
                                    setSelectedShipUpgradeIds((prev) =>
                                      prev.includes(ship.id)
                                        ? prev.filter((id) => id !== ship.id)
                                        : [...prev, ship.id]
                                    )
                                  }
                                  className="w-4 h-4 accent-sky-400 rounded cursor-pointer disabled:opacity-30 shrink-0"
                                />
                                <Ship25DPreviewCanvas
                                  typeId={ship.typeId}
                                  level={ship.level}
                                  width={64}
                                  height={42}
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-white truncate">
                                    {spec.name} · {lang === 'en' ? 'Lv' : 'Nv'} {ship.level}/
                                    {MAX_SHIP_LEVEL}
                                  </div>
                                  <div className="text-[11px] text-slate-400 font-mono-num">
                                    {spec.isHarvester
                                      ? `${lang === 'en' ? 'HP' : 'Vida'} ${Math.round(
                                          ship.energy
                                        )}/${ship.maxEnergy} · ${
                                          lang === 'en' ? 'Cargo' : 'Recolecta'
                                        } ${stats.cargoCapacity}`
                                      : `${lang === 'en' ? 'HP' : 'Vida'} ${Math.round(
                                          ship.energy
                                        )}/${ship.maxEnergy} · ${
                                          lang === 'en' ? 'Pwr' : 'Poder'
                                        } ${ship.power}`}
                                  </div>
                                </div>
                              </div>
                              {ship.level < MAX_SHIP_LEVEL ? (
                                isUpgrading ? (
                                  <span className="px-2 py-1 rounded bg-amber-950/70 border border-amber-500/50 text-amber-300 text-[11px] font-bold font-mono-num whitespace-nowrap shrink-0">
                                    ⏱ {lang === 'en' ? 'Lv' : 'Nv'}{' '}
                                    {ship.upgradeTargetLevel || ship.level + 1} (
                                    {formatUpgradeCountdown(remMs)})
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onAction('upgrade_ship', { shipId: ship.id })
                                    }
                                    className="px-2.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    {lang === 'en' ? 'Lv' : 'Nv'} {ship.level + 1} (
                                    {stats.upgradeTimeSec}s · {stats.upgradeCostBlocks}B +{' '}
                                    {stats.upgradeCostCrystals}C)
                                  </button>
                                )
                              ) : (
                                <span className="text-[11px] font-bold text-emerald-400 whitespace-nowrap">
                                  {lang === 'en' ? 'LV 12 MAX' : 'NV 12 MÁX'}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB 3: DIPLOMACY & ALLIANCES (TODOS LOS USUARIOS SIN EXCEPCIÓN + PROPUESTAS DE ALIANZA CON ACEPTACIÓN + BARRA DE FILTROS) */}
          {activeTab === 'diplomacy' &&
            (() => {
              const allOtherUsers = Object.values(world.players).filter(
                (p) => p.id !== currentPlayer.id
              );
              const incomingProposalUsers = allOtherUsers.filter((p) =>
                (currentPlayer.pendingAllianceRequestsFrom || []).includes(p.id)
              );
              const alliesCount = allOtherUsers.filter((p) =>
                areOwnersAllied(currentPlayer.id, p.id, alliancesMap)
              ).length;
              const enemiesAtWarCount = allOtherUsers.filter((p) =>
                areOwnersAtWar(currentPlayer.id, p.id, warsMap)
              ).length;
              const neutralsCount = allOtherUsers.filter(
                (p) =>
                  !areOwnersAllied(currentPlayer.id, p.id, alliancesMap) &&
                  !areOwnersAtWar(currentPlayer.id, p.id, warsMap)
              ).length;

              const cleanDipSearch = diplomacySearch.trim().toLowerCase();
              const filteredOtherUsers = allOtherUsers.filter((other) => {
                const isAllied = areOwnersAllied(currentPlayer.id, other.id, alliancesMap);
                const isAtWar = areOwnersAtWar(currentPlayer.id, other.id, warsMap);
                const isNeutral = !isAllied && !isAtWar;

                if (diplomacyFilter === 'allies' && !isAllied) return false;
                if (diplomacyFilter === 'enemies' && !isAtWar) return false;
                if (diplomacyFilter === 'neutral' && !isNeutral) return false;

                if (cleanDipSearch) {
                  const otherBase = world.bases.find((b) => b.id === other.baseId);
                  const matchesUsername = other.username.toLowerCase().includes(cleanDipSearch);
                  const matchesBase = otherBase
                    ? otherBase.name.toLowerCase().includes(cleanDipSearch)
                    : false;
                  if (!matchesUsername && !matchesBase) return false;
                }
                return true;
              });

              const clanPricing = getEffectiveClanPricing(world.gameplayPricing);
              const allClans: GalaxyClan[] = Array.isArray(world.clans) ? world.clans : [];
              const zoneClans = allClans.filter(
                (c) => normalizeZoneId(c.zoneId, 1) === effectiveZoneId
              );
              const myClan =
                allClans.find(
                  (c) =>
                    c.id === currentPlayer.clanId ||
                    (Array.isArray(c.memberIds) && c.memberIds.includes(currentPlayer.id))
                ) || null;
              const isMyClanOwner = Boolean(myClan && myClan.ownerId === currentPlayer.id);
              const myPendingClanInvites = !myClan
                ? zoneClans.filter(
                    (c) =>
                      Array.isArray(c.pendingInvitePlayerIds) &&
                      c.pendingInvitePlayerIds.includes(currentPlayer.id)
                  )
                : [];
              const invitableZonePlayers =
                myClan && isMyClanOwner
                  ? allOtherUsers.filter((u) => {
                      if (u.clanId) return false;
                      if (u.id.startsWith('faction-')) return false;
                      const uBase = world.bases.find((b) => b.id === u.baseId);
                      const uZone = uBase
                        ? normalizeZoneId(uBase.zoneId, 1)
                        : normalizeZoneId(u.zoneId, 1);
                      return (
                        uZone === normalizeZoneId(myClan.zoneId, 1) &&
                        !myClan.memberIds.includes(u.id)
                      );
                    })
                  : [];
              const myClanEquitablePreview = myClan
                ? calculateClanEquitableBaseRestoreContributions({
                    totalBaseRebuildCostBlocks: BASE_REBUILD_COST_BLOCKS,
                    destroyedPlayerId: '',
                    clanOwnerId: myClan.ownerId,
                    members: myClan.memberIds
                      .map((mid) => world.players[mid])
                      .filter((m): m is PlayerAccount => Boolean(m))
                      .map((m) => ({
                        playerId: m.id,
                        username: m.username,
                        blocks: m.blocks,
                        authorizedRestore:
                          myClan.memberRestoreAuthorizations?.[m.id] ??
                          m.authorizesClanBaseRestore ??
                          true,
                      })),
                  })
                : null;

              return (
                <div className="space-y-4">
                  {/* SECCIÓN PRINCIPAL: CLANES DE LA ZONA (MÁX. 6 CLANES POR ZONA · MÁX. 5 JUGADORES POR CLAN) */}
                  <div
                    data-testid="zone-clans-panel"
                    className="p-4 rounded-xl bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/90 border border-teal-400/50 space-y-4 shadow-lg"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
                      <div className="max-w-3xl space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-md bg-teal-500/20 border border-teal-400/50 text-teal-300 text-xs font-extrabold uppercase tracking-wider">
                            {lang === 'en'
                              ? `Zone ${effectiveZoneId} Clans (${zoneClans.length}/${MAX_CLANS_PER_ZONE})`
                              : `Clanes de la Zona ${effectiveZoneId} (${zoneClans.length}/${MAX_CLANS_PER_ZONE})`}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/40 text-sky-300 text-[11px] font-bold">
                            {lang === 'en'
                              ? `Max ${MAX_PLAYERS_PER_CLAN} Players / Clan (including Owner)`
                              : `Máx. ${MAX_PLAYERS_PER_CLAN} Jugadores por Clan (contando al dueño)`}
                          </span>
                        </div>
                        <h3 className="text-sm font-extrabold text-white">
                          {lang === 'en'
                            ? 'Alliances & Clans System — Mutual Defense & 50% Equitable Base Restoration'
                            : 'Sistema de Alianzas y Clanes — Alianza Mutua y Restauración Solidaria del 50% de Base'}
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          • <strong className="text-teal-300">Crear un Clan:</strong> Requiere tener Base Estelar mínimo en{' '}
                          <strong className="text-white">Nivel {CLAN_CREATE_MIN_BASE_LEVEL}</strong> y adquirir el{' '}
                          <strong className="text-amber-300">Permiso de Clanes</strong> por{' '}
                          <strong className="text-amber-300">
                            {clanPricing.permitCostBlocks.toLocaleString()} Block
                          </strong>{' '}
                          y{' '}
                          <strong className="text-sky-300">
                            {clanPricing.permitCostCrystals.toLocaleString()} Crystal
                          </strong>
                          . El dueño puede poner y editar el nombre del Clan.
                          <br />• <strong className="text-emerald-300">Unirse a un Clan:</strong> Todos los miembros de un Clan son{' '}
                          <strong className="text-emerald-300">aliados entre sí</strong>, no se atacan y se defienden mutuamente. Para entrar al Clan el jugador paga{' '}
                          <strong className="text-amber-300">
                            {clanPricing.joinCostBlocks.toLocaleString()} Block
                          </strong>{' '}
                          que <strong className="text-white">van directamente al dueño del Clan</strong>. Salir del Clan es libre y{' '}
                          <strong className="text-emerald-300">sin costo</strong>.
                          <br />• <strong className="text-sky-300">Beneficio de Restauración del 50% de Base:</strong> Si la base de un miembro es exterminada, el{' '}
                          <strong className="text-white">dueño del Clan</strong> puede seleccionar esa base destruida y pagar el{' '}
                          <strong className="text-emerald-300">
                            50% ({Math.round(BASE_REBUILD_COST_BLOCKS * 0.5).toLocaleString()} Block)
                          </strong>{' '}
                          debitado <strong className="text-amber-300">equitativamente según lo que posee cada miembro</strong> (quien más Block tiene más aporta, incluyendo al dueño), y el otro{' '}
                          <strong className="text-amber-300">50%</strong> lo paga el usuario destruido. Si el dueño sale o deja de existir en el juego, el nuevo dueño es automáticamente el miembro con mayor suma de{' '}
                          <strong className="text-white">Block + Crystal</strong>.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onAction('trade_between_players')}
                        className="px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-amber-500/40 text-amber-300 text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        Verificar Ley de Intercambio
                      </button>
                    </div>

                    {/* INVITACIONES DE CLAN RECIBIDAS POR EL JUGADOR */}
                    {myPendingClanInvites.length > 0 && (
                      <div
                        data-testid="incoming-clan-invites-panel"
                        className="p-3.5 rounded-xl bg-teal-950/50 border border-teal-400/60 space-y-2.5"
                      >
                        <div className="text-xs font-extrabold uppercase tracking-wider text-teal-200">
                          📩 Invitaciones Oficiales de Clan Recibidas ({myPendingClanInvites.length})
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {myPendingClanInvites.map((invClan) => (
                            <div
                              key={invClan.id}
                              data-testid={`incoming-clan-invite-${invClan.id}`}
                              className="p-3 rounded-lg bg-slate-950/90 border border-teal-500/50 flex flex-wrap items-center justify-between gap-2"
                            >
                              <div>
                                <div className="text-xs font-extrabold text-white">
                                  🛡 Clan &ldquo;{invClan.name}&rdquo; ({invClan.memberIds.length}/
                                  {MAX_PLAYERS_PER_CLAN})
                                </div>
                                <div className="text-[11px] text-slate-300">
                                  Dueño: <strong className="text-teal-300">{invClan.ownerName}</strong>{' '}
                                  · Cuota de Entrada:{' '}
                                  <strong className="text-amber-300">
                                    {clanPricing.joinCostBlocks.toLocaleString()} Block
                                  </strong>{' '}
                                  (va al dueño)
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  data-testid={`accept-clan-invite-btn-${invClan.id}`}
                                  onClick={() =>
                                    onAction('respond_clan_invite', {
                                      clanId: invClan.id,
                                      accept: true,
                                      authorizeBaseRestore: clanJoinAuthorizeRestore,
                                    })
                                  }
                                  className="px-2.5 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                                >
                                  Aceptar y Pagar {clanPricing.joinCostBlocks.toLocaleString()} B
                                </button>
                                <button
                                  type="button"
                                  data-testid={`reject-clan-invite-btn-${invClan.id}`}
                                  onClick={() =>
                                    onAction('respond_clan_invite', {
                                      clanId: invClan.id,
                                      accept: false,
                                    })
                                  }
                                  className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                                >
                                  Rechazar
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* PANEL DE MI CLAN ACTUAL O CREACIÓN DE NUEVO CLAN */}
                    {myClan ? (
                      <div
                        data-testid="my-active-clan-card"
                        className="p-4 rounded-xl bg-slate-950/90 border border-teal-400/60 space-y-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded bg-teal-500/20 border border-teal-400/50 text-teal-300 text-[11px] font-extrabold uppercase">
                                {isMyClanOwner ? '👑 Eres el Dueño del Clan' : '🛡 Miembro del Clan'}
                              </span>
                              <h4 className="text-base font-extrabold text-white">
                                Clan &ldquo;{myClan.name}&rdquo;
                              </h4>
                              <span className="text-xs font-mono-num text-sky-300">
                                ({myClan.memberIds.length}/{MAX_PLAYERS_PER_CLAN} Integrantes · Zona{' '}
                                {myClan.zoneId})
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 mt-1">
                              Dueño Actual:{' '}
                              <strong className="text-amber-300">{myClan.ownerName}</strong> · Todos
                              los integrantes son aliados automáticos y no se atacan entre sí.
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 cursor-pointer">
                              <input
                                type="checkbox"
                                data-testid="toggle-clan-restore-auth-checkbox"
                                checked={
                                  myClan.memberRestoreAuthorizations?.[currentPlayer.id] !== false
                                }
                                onChange={(e) =>
                                  onAction('toggle_clan_restore_auth', {
                                    authorized: e.target.checked,
                                  })
                                }
                                className="w-3.5 h-3.5 accent-teal-400 rounded cursor-pointer"
                              />
                              <span>Autorizo Restauración 50% Equitativa</span>
                            </label>

                            <button
                              type="button"
                              data-testid="leave-clan-btn"
                              onClick={() => onAction('leave_clan')}
                              className="px-3 py-1.5 rounded-lg bg-rose-900/80 hover:bg-rose-700 border border-rose-500/50 text-rose-100 text-xs font-extrabold cursor-pointer"
                            >
                              Salir del Clan (Sin Costo)
                            </button>
                          </div>
                        </div>

                        {/* Controles exclusivos del Dueño del Clan: Renombrar, Invitar Jugadores y Aceptar Solicitudes */}
                        {isMyClanOwner && (
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
                            {/* Renombrar Clan */}
                            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2">
                              <div className="text-xs font-bold text-teal-300">
                                ✏️ Cambiar Nombre del Clan
                              </div>
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  data-testid="rename-clan-input"
                                  maxLength={26}
                                  value={renameClanNameInput}
                                  onChange={(e) => setRenameClanNameInput(e.target.value)}
                                  placeholder={myClan.name}
                                  className="flex-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                                />
                                <button
                                  type="button"
                                  data-testid="rename-clan-submit-btn"
                                  disabled={renameClanNameInput.trim().length < 3}
                                  onClick={async () => {
                                    await onAction('rename_clan', {
                                      clanId: myClan.id,
                                      name: renameClanNameInput.trim(),
                                    });
                                    setRenameClanNameInput('');
                                  }}
                                  className="px-3 py-1.5 rounded bg-teal-600 hover:bg-teal-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                                >
                                  Guardar Nombre
                                </button>
                              </div>
                            </div>

                            {/* Invitar Jugador de la Zona al Clan */}
                            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2">
                              <div className="text-xs font-bold text-sky-300">
                                📨 Invitar Comandante de la Zona {myClan.zoneId} al Clan (Recibes +
                                {clanPricing.joinCostBlocks.toLocaleString()} Block al aceptar)
                              </div>
                              {myClan.memberIds.length >= MAX_PLAYERS_PER_CLAN ? (
                                <div className="text-xs text-amber-300">
                                  Tu Clan ya tiene el máximo de {MAX_PLAYERS_PER_CLAN} integrantes.
                                </div>
                              ) : invitableZonePlayers.length === 0 ? (
                                <div className="text-xs text-slate-400">
                                  No hay comandantes sin clan disponibles en esta Zona para invitar.
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <select
                                    data-testid="clan-invite-player-select"
                                    value={
                                      clanInviteTargetPlayerId || invitableZonePlayers[0]?.id || ''
                                    }
                                    onChange={(e) => setClanInviteTargetPlayerId(e.target.value)}
                                    className="flex-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                                  >
                                    {invitableZonePlayers.map((u) => (
                                      <option key={u.id} value={u.id}>
                                        {u.username} ({Math.floor(u.blocks).toLocaleString()} B ·{' '}
                                        {Math.floor(u.crystals).toLocaleString()} C)
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    data-testid="clan-send-invite-btn"
                                    onClick={() => {
                                      const targetId =
                                        clanInviteTargetPlayerId ||
                                        invitableZonePlayers[0]?.id ||
                                        '';
                                      if (targetId) {
                                        onAction('invite_to_clan', { targetPlayerId: targetId });
                                      }
                                    }}
                                    className="px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                                  >
                                    Invitar al Clan
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Solicitudes de Ingreso Pendientes (Solo visibles/accionables por el Dueño del Clan) */}
                        {isMyClanOwner &&
                          Array.isArray(myClan.pendingJoinRequestPlayerIds) &&
                          myClan.pendingJoinRequestPlayerIds.length > 0 && (
                            <div
                              data-testid="clan-pending-join-requests"
                              className="p-3 rounded-lg bg-amber-950/35 border border-amber-400/50 space-y-2"
                            >
                              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                                🔔 Solicitudes para Unirse a tu Clan (
                                {myClan.pendingJoinRequestPlayerIds.length}) — Recibirás +
                                {clanPricing.joinCostBlocks.toLocaleString()} Block por cada miembro
                                aceptado
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {myClan.pendingJoinRequestPlayerIds.map((reqId) => {
                                  const reqPlayer = world.players[reqId];
                                  if (!reqPlayer) return null;
                                  const reqBase = world.bases.find(
                                    (b) => b.id === reqPlayer.baseId
                                  );
                                  return (
                                    <div
                                      key={reqId}
                                      data-testid={`clan-join-request-item-${reqId}`}
                                      className="p-2.5 rounded bg-slate-950 border border-amber-500/40 flex items-center justify-between gap-2"
                                    >
                                      <div className="min-w-0">
                                        <div className="text-xs font-bold text-white truncate">
                                          {reqPlayer.username}
                                        </div>
                                        <div className="text-[11px] text-slate-400 truncate">
                                          {reqBase
                                            ? `${reqBase.name} (Nv.${reqBase.level})`
                                            : 'Sin Base'}{' '}
                                          · {Math.floor(reqPlayer.blocks).toLocaleString()} Block
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                          type="button"
                                          data-testid={`clan-accept-request-btn-${reqId}`}
                                          onClick={() =>
                                            onAction('respond_clan_join_request', {
                                              clanId: myClan.id,
                                              requesterId: reqId,
                                              accept: true,
                                            })
                                          }
                                          className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                                        >
                                          Aceptar (+{clanPricing.joinCostBlocks.toLocaleString()} B)
                                        </button>
                                        <button
                                          type="button"
                                          data-testid={`clan-reject-request-btn-${reqId}`}
                                          onClick={() =>
                                            onAction('respond_clan_join_request', {
                                              clanId: myClan.id,
                                              requesterId: reqId,
                                              accept: false,
                                            })
                                          }
                                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                                        >
                                          Rechazar
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                        {/* Lista de Integrantes del Clan y Restauración Solidaria del 50% de Bases Destruidas */}
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                              Integrantes del Clan ({myClan.memberIds.length}/{MAX_PLAYERS_PER_CLAN}
                              ) y Estado de Bases (Restauración Solidaria 50% ={' '}
                              {Math.round(BASE_REBUILD_COST_BLOCKS * 0.5).toLocaleString()} Block
                              Equitativos)
                            </span>
                            {myClanEquitablePreview?.allowed && (
                              <span className="text-[11px] text-teal-300">
                                Capacidad Solidaria 50%: Lista (Aporte proporcional según Block de
                                cada miembro)
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            {myClan.memberIds.map((memberId) => {
                              const member = world.players[memberId];
                              if (!member) return null;
                              const memberBase = world.bases.find((b) => b.id === member.baseId);
                              const isOwnerMember = member.id === myClan.ownerId;
                              const memberWealth =
                                Math.max(0, Number(member.blocks || 0)) +
                                Math.max(0, Number(member.crystals || 0));
                              const estimatedShare =
                                myClanEquitablePreview?.contributions.find(
                                  (c) => c.playerId === member.id
                                )?.debitBlocks ?? 0;
                              const isBaseDestroyed = Boolean(memberBase?.isDestroyed);
                              const alreadyRestored50 = Boolean(
                                memberBase?.clanRebuild50PaidByClanId
                              );

                              return (
                                <div
                                  key={member.id}
                                  data-testid={`clan-member-card-${member.id}`}
                                  className={`p-3 rounded-lg border flex flex-col justify-between gap-2 ${
                                    isBaseDestroyed
                                      ? 'bg-rose-950/35 border-rose-500/60'
                                      : isOwnerMember
                                      ? 'bg-slate-900 border-amber-400/50'
                                      : 'bg-slate-900 border-slate-800'
                                  }`}
                                >
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span className="text-xs font-extrabold text-white truncate">
                                        {isOwnerMember ? '👑 ' : '🛡 '}
                                        {member.username}
                                      </span>
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                          isBaseDestroyed
                                            ? alreadyRestored50
                                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                              : 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                                            : 'bg-sky-500/15 text-sky-300'
                                        }`}
                                      >
                                        {isBaseDestroyed
                                          ? alreadyRestored50
                                            ? '50% Clan Pagado'
                                            : 'Base Destruida'
                                          : memberBase
                                          ? `Base Nv.${memberBase.level}`
                                          : 'Sin Base'}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-slate-300 font-mono-num">
                                      {Math.floor(member.blocks).toLocaleString()} B ·{' '}
                                      {Math.floor(member.crystals).toLocaleString()} C (Total:{' '}
                                      {Math.floor(memberWealth).toLocaleString()})
                                    </div>
                                    <div className="text-[10.5px] text-teal-300/90">
                                      Aporte equitativo 50% si se restaura una base:{' '}
                                      <strong>{estimatedShare.toLocaleString()} Block</strong>
                                    </div>
                                  </div>

                                  {isBaseDestroyed && memberBase && (
                                    <div className="pt-1">
                                      {alreadyRestored50 ? (
                                        <div className="text-[11px] font-bold text-emerald-300">
                                          ✓ El Clan ya aportó el 50% (
                                          {(
                                            memberBase.clanRebuild50PaidAmountBlocks || 1500
                                          ).toLocaleString()}{' '}
                                          Block). {member.username} solo paga su 50% restante.
                                        </div>
                                      ) : isMyClanOwner ? (
                                        <button
                                          type="button"
                                          data-testid={`clan-restore-50-base-btn-${memberBase.id}`}
                                          disabled={!myClanEquitablePreview?.allowed}
                                          onClick={() =>
                                            onAction('clan_assist_rebuild_base', {
                                              baseId: memberBase.id,
                                            })
                                          }
                                          className="w-full py-1.5 px-2.5 rounded bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-extrabold cursor-pointer"
                                        >
                                          🛡 Restaurar 50% Base con el Clan (-
                                          {Math.round(
                                            BASE_REBUILD_COST_BLOCKS * 0.5
                                          ).toLocaleString()}{' '}
                                          B Equitativo)
                                        </button>
                                      ) : (
                                        <div className="text-[11px] text-amber-300">
                                          El dueño del Clan ({myClan.ownerName}) puede activar la
                                          restauración del 50% para esta base.
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* CREAR UN NUEVO CLAN EN LA ZONA (SI EL JUGADOR NO PERTENECE A NINGUNO) */
                      <div
                        data-testid="create-clan-box"
                        className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-teal-300 uppercase tracking-wider">
                              Fundar un Nuevo Clan en la Zona {effectiveZoneId} (
                              {zoneClans.length}/{MAX_CLANS_PER_ZONE} Clanes Creados)
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Requiere Base Estelar activa en{' '}
                              <strong className="text-white">
                                Nivel {CLAN_CREATE_MIN_BASE_LEVEL} o superior
                              </strong>{' '}
                              (Tu Base:{' '}
                              <strong
                                className={
                                  myBase &&
                                  !myBase.isDestroyed &&
                                  myBase.level >= CLAN_CREATE_MIN_BASE_LEVEL
                                    ? 'text-emerald-300'
                                    : 'text-rose-400'
                                }
                              >
                                {myBase
                                  ? myBase.isDestroyed
                                    ? 'Destruida'
                                    : `Nivel ${myBase.level}`
                                  : 'Sin Base'}
                              </strong>
                              ) y el{' '}
                              <strong className="text-amber-300">Permiso de Clanes</strong> (
                              {clanPricing.permitCostBlocks.toLocaleString()} Block +{' '}
                              {clanPricing.permitCostCrystals.toLocaleString()} Crystal).
                            </p>
                          </div>

                          {currentPlayer.hasClanPermit ? (
                            <span
                              data-testid="clan-permit-owned-badge"
                              className="px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-extrabold"
                            >
                              ✓ Permiso de Clanes Adquirido
                            </span>
                          ) : (
                            <button
                              type="button"
                              data-testid="buy-clan-permit-btn"
                              disabled={
                                !myBase ||
                                myBase.isDestroyed ||
                                myBase.level < CLAN_CREATE_MIN_BASE_LEVEL ||
                                currentPlayer.blocks < clanPricing.permitCostBlocks ||
                                currentPlayer.crystals < clanPricing.permitCostCrystals
                              }
                              onClick={() => onAction('buy_clan_permit')}
                              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                            >
                              Comprar Permiso de Clanes (
                              {clanPricing.permitCostBlocks.toLocaleString()} B +{' '}
                              {clanPricing.permitCostCrystals.toLocaleString()} C)
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            data-testid="create-clan-name-input"
                            maxLength={26}
                            value={newClanNameInput}
                            onChange={(e) => setNewClanNameInput(e.target.value)}
                            placeholder="Nombre para tu nuevo Clan (3 a 26 caracteres)..."
                            className="flex-1 min-w-[220px] px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:border-teal-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            data-testid="create-clan-submit-btn"
                            disabled={
                              newClanNameInput.trim().length < 3 ||
                              zoneClans.length >= MAX_CLANS_PER_ZONE ||
                              !myBase ||
                              myBase.isDestroyed ||
                              myBase.level < CLAN_CREATE_MIN_BASE_LEVEL ||
                              (!currentPlayer.hasClanPermit &&
                                (currentPlayer.blocks < clanPricing.permitCostBlocks ||
                                  currentPlayer.crystals < clanPricing.permitCostCrystals))
                            }
                            onClick={async () => {
                              await onAction('create_clan', { name: newClanNameInput.trim() });
                              setNewClanNameInput('');
                            }}
                            className="px-4 py-2 rounded-lg bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 disabled:opacity-40 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                          >
                            {currentPlayer.hasClanPermit
                              ? '🛡 Crear Clan con mi Permiso'
                              : `🛡 Comprar Permiso y Crear Clan (${clanPricing.permitCostBlocks.toLocaleString()} B + ${clanPricing.permitCostCrystals.toLocaleString()} C)`}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* LISTA DE CLANES DISPONIBLES EN LA ZONA PARA OBSERVAR INTEGRANTES Y SOLICITAR UNIRSE */}
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-teal-300">
                          Clanes Disponibles en la Zona {effectiveZoneId} ({zoneClans.length}/
                          {MAX_CLANS_PER_ZONE})
                        </span>
                        {!myClan && (
                          <label className="flex items-center gap-1.5 text-xs text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              data-testid="join-clan-authorize-restore-checkbox"
                              checked={clanJoinAuthorizeRestore}
                              onChange={(e) => setClanJoinAuthorizeRestore(e.target.checked)}
                              className="w-3.5 h-3.5 accent-teal-400 rounded cursor-pointer"
                            />
                            <span>
                              Al unirme autorizo restaurar el 50% equitativo de bases destruidas del
                              Clan (Cuota de acceso:{' '}
                              <strong className="text-amber-300">
                                {clanPricing.joinCostBlocks.toLocaleString()} Block
                              </strong>{' '}
                              para el dueño)
                            </span>
                          </label>
                        )}
                      </div>

                      {zoneClans.length === 0 ? (
                        <div
                          data-testid="no-zone-clans-message"
                          className="p-4 rounded-xl bg-slate-950/75 border border-slate-800 text-center text-xs text-slate-400"
                        >
                          Aún no se ha formado ningún Clan en la Zona {effectiveZoneId}. Si tu Base
                          Estelar es Nivel {CLAN_CREATE_MIN_BASE_LEVEL} o superior, ¡puedes fundar
                          el primer Clan de la Zona!
                        </div>
                      ) : (
                        <div
                          data-testid="zone-clans-list"
                          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
                        >
                          {zoneClans.map((clan) => {
                            const isMine = myClan?.id === clan.id;
                            const isFull = clan.memberIds.length >= MAX_PLAYERS_PER_CLAN;
                            const hasPendingReq =
                              Array.isArray(clan.pendingJoinRequestPlayerIds) &&
                              clan.pendingJoinRequestPlayerIds.includes(currentPlayer.id);
                            const memberNames = clan.memberIds
                              .map((mid) => world.players[mid]?.username || 'Comandante')
                              .join(', ');

                            return (
                              <div
                                key={clan.id}
                                data-testid={`zone-clan-card-${clan.id}`}
                                className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 ${
                                  isMine
                                    ? 'bg-teal-950/40 border-teal-400'
                                    : 'bg-slate-950/90 border-slate-800'
                                }`}
                              >
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-extrabold text-white truncate">
                                      🛡 {clan.name}
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded text-[11px] font-mono-num font-bold ${
                                        isFull
                                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                      }`}
                                    >
                                      {clan.memberIds.length}/{MAX_PLAYERS_PER_CLAN} Integrantes
                                    </span>
                                  </div>
                                  <div className="text-xs text-slate-300">
                                    Dueño: <strong className="text-amber-300">{clan.ownerName}</strong>
                                  </div>
                                  <div className="text-[11px] text-slate-400">
                                    Miembros: <span className="text-slate-200">{memberNames}</span>
                                  </div>
                                </div>

                                {!myClan && (
                                  <button
                                    type="button"
                                    data-testid={`request-join-clan-btn-${clan.id}`}
                                    disabled={
                                      isFull ||
                                      hasPendingReq ||
                                      !clanJoinAuthorizeRestore ||
                                      currentPlayer.blocks < clanPricing.joinCostBlocks
                                    }
                                    onClick={() =>
                                      onAction('request_join_clan', {
                                        clanId: clan.id,
                                        authorizeBaseRestore: clanJoinAuthorizeRestore,
                                      })
                                    }
                                    className="w-full py-1.5 px-3 rounded-lg bg-teal-500 hover:bg-teal-400 disabled:opacity-40 text-slate-950 text-xs font-extrabold cursor-pointer"
                                  >
                                    {hasPendingReq
                                      ? '⏳ Solicitud Enviada al Dueño'
                                      : isFull
                                      ? 'Clan Completo (5/5)'
                                      : `Solicitar Unirse (${clanPricing.joinCostBlocks.toLocaleString()} Block al dueño)`}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Barra de Filtros de Diplomacia: Todos, Miembros de la Alianza, Enemigos en Guerra y Estados Neutrales */}
                  <div
                    data-testid="diplomacy-filter-bar"
                    className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        data-testid="diplomacy-filter-all"
                        onClick={() => setDiplomacyFilter('all')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer border ${
                          diplomacyFilter === 'all'
                            ? 'bg-sky-600 text-white border-sky-400 shadow-sm'
                            : 'bg-slate-950/80 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {lang === 'en'
                          ? `All Commanders (${allOtherUsers.length})`
                          : `Todos (${allOtherUsers.length})`}
                      </button>
                      <button
                        type="button"
                        data-testid="diplomacy-filter-allies"
                        onClick={() => setDiplomacyFilter('allies')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer border ${
                          diplomacyFilter === 'allies'
                            ? 'bg-emerald-600 text-white border-emerald-400 shadow-sm'
                            : 'bg-slate-950/80 text-emerald-300 hover:text-emerald-200 border-emerald-500/30 hover:border-emerald-500/60'
                        }`}
                      >
                        {lang === 'en'
                          ? `Alliance Members (${alliesCount})`
                          : `Miembros de la Alianza (${alliesCount})`}
                      </button>
                      <button
                        type="button"
                        data-testid="diplomacy-filter-enemies"
                        onClick={() => setDiplomacyFilter('enemies')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer border ${
                          diplomacyFilter === 'enemies'
                            ? 'bg-rose-600 text-white border-rose-400 shadow-sm'
                            : 'bg-slate-950/80 text-rose-300 hover:text-rose-200 border-rose-500/30 hover:border-rose-500/60'
                        }`}
                      >
                        {lang === 'en'
                          ? `Enemies at War (${enemiesAtWarCount})`
                          : `Enemigos en Guerra (${enemiesAtWarCount})`}
                      </button>
                      <button
                        type="button"
                        data-testid="diplomacy-filter-neutral"
                        onClick={() => setDiplomacyFilter('neutral')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer border ${
                          diplomacyFilter === 'neutral'
                            ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-sm'
                            : 'bg-slate-950/80 text-slate-300 hover:text-white border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        {lang === 'en'
                          ? `Neutral States (${neutralsCount})`
                          : `Estados Neutrales (${neutralsCount})`}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        data-testid="diplomacy-search-input"
                        value={diplomacySearch}
                        onChange={(e) => setDiplomacySearch(e.target.value)}
                        placeholder={
                          lang === 'en'
                            ? 'Search commander or base...'
                            : 'Buscar comandante o base...'
                        }
                        className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 w-52"
                      />
                      {(diplomacyFilter !== 'all' || diplomacySearch.trim().length > 0) && (
                        <button
                          type="button"
                          onClick={() => {
                            setDiplomacyFilter('all');
                            setDiplomacySearch('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                        >
                          {lang === 'en' ? 'Reset' : 'Limpiar'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div
                    data-testid="diplomacy-all-users-grid"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[52vh] overflow-y-auto pr-1"
                  >
                    {filteredOtherUsers.length === 0 && (
                      <div className="col-span-full py-8 px-4 rounded-xl bg-slate-900/70 border border-slate-800 text-center text-xs text-slate-400">
                        {diplomacyFilter === 'allies'
                          ? 'No hay aliados de tu Clan que coincidan con el filtro actual.'
                          : diplomacyFilter === 'enemies'
                          ? 'No tienes enemigos en guerra que coincidan con el filtro actual.'
                          : diplomacyFilter === 'neutral'
                          ? 'No hay jugadores en estado neutral que coincidan con el filtro actual.'
                          : 'No se encontraron comandantes para este filtro.'}
                      </div>
                    )}
                    {filteredOtherUsers.map((other) => {
                      const isAllied = areOwnersAllied(
                        currentPlayer.id,
                        other.id,
                        alliancesMap
                      );
                      const isAtWar = areOwnersAtWar(
                        currentPlayer.id,
                        other.id,
                        warsMap
                      );
                      const iDeclaredWar = (currentPlayer.declaredWarOnIds || []).includes(
                        other.id
                      );
                      const otherClan = (world.clans || []).find(
                        (c) =>
                          (other.clanId && c.id === other.clanId) ||
                          (Array.isArray(c.memberIds) && c.memberIds.includes(other.id))
                      );
                      const otherBase = world.bases.find((b) => b.id === other.baseId);
                      return (
                        <div
                          key={other.id}
                          data-testid={`diplomacy-user-card-${other.id}`}
                          className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-white text-sm truncate">
                                {other.username}
                              </span>
                              <span
                                className={`text-xs font-semibold ${
                                  isAtWar
                                    ? 'text-rose-400'
                                    : isAllied
                                    ? 'text-emerald-400'
                                    : 'text-slate-400'
                                }`}
                              >
                                {isAtWar
                                  ? 'EN GUERRA'
                                  : isAllied
                                  ? 'ALIADO DE CLAN'
                                  : 'NEUTRAL'}
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 mt-1">
                              Base:{' '}
                              {otherBase ? `${otherBase.name} (Nv ${otherBase.level})` : 'Sin Base'}
                            </div>
                            {otherClan && (
                              <div className="text-[11px] font-bold text-violet-300 mt-1">
                                🛡 Clan: {otherClan.name}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {isAllied && (
                              <span className="flex-1 py-1.5 px-3 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center whitespace-nowrap">
                                🛡 Compañero de Clan
                              </span>
                            )}
                            {otherBase && !isAllied && !isAtWar && (
                              <button
                                type="button"
                                onClick={() => {
                                  onAction('declare_war', {
                                    targetBaseId: otherBase.id,
                                    targetPlayerId: other.id,
                                  });
                                }}
                                className="flex-1 py-1.5 px-3 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                              >
                                Atacar (Declarar Guerra)
                              </button>
                            )}
                            {otherBase && isAtWar && (
                              <>
                                {world.warModeConfig?.enabled ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onAction('declare_war', {
                                        targetBaseId: otherBase.id,
                                        targetPlayerId: other.id,
                                      });
                                      onClose();
                                    }}
                                    className="flex-1 py-1.5 px-3 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                                  >
                                    Atacar
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onAction('fleet_order', {
                                        order: 'attack_base',
                                        targetBaseId: otherBase.id,
                                      });
                                      onFocusCoords(otherBase.x, otherBase.y, 0.9);
                                      onClose();
                                    }}
                                    className="flex-1 py-1.5 px-3 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                                  >
                                    Atacar Base
                                  </button>
                                )}
                                {iDeclaredWar && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onAction('suspend_war', {
                                        targetBaseId: otherBase.id,
                                        targetPlayerId: other.id,
                                      })
                                    }
                                    className="py-1.5 px-3 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer"
                                  >
                                    Suspender Guerra
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

          {/* TAB 4: GALACTIC ZONES MAP (8 ZONES OF 25 BASES — ONLY PLAYER'S ZONE ACTIVE) */}
          {activeTab === 'galaxy_map' && (
            <div className="space-y-4">
              {/* Vista General de las 8 Zonas: solo la zona del jugador está activa */}
              <div
                data-testid="galaxy-map-zones-overview"
                className="p-3 rounded-xl bg-slate-950/90 border border-sky-500/35 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                    {lang === 'en'
                      ? `Galactic Zones Map (${GALAXY_ZONE_COUNT} Zones × ${BASES_PER_ZONE} Bases) — Only Zone ${effectiveZoneId} Active`
                      : `Mapa de Zonas Galácticas (${GALAXY_ZONE_COUNT} Zonas × ${BASES_PER_ZONE} Bases) — Solo Zona ${effectiveZoneId} Activa`}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {lang === 'en'
                      ? 'Other zones are isolated: no visibility, travel, or attacks across zones.'
                      : 'Las demás zonas están aisladas: sin visibilidad, cruce ni ataques entre zonas.'}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {effectiveZoneSummaries.map((z) => {
                    const isMyZone = z.zoneId === effectiveZoneId;
                    const isZoneActive = Boolean(z.isActive ?? z.openForPurchase);
                    return (
                      <div
                        key={z.zoneId}
                        data-testid={`galaxy-map-zone-${z.zoneId}`}
                        className={`px-3 py-2 rounded-lg border transition-all ${
                          isMyZone
                            ? 'bg-gradient-to-b from-sky-900/80 to-indigo-950/90 border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.28)]'
                            : isZoneActive
                            ? 'bg-slate-900/80 border-emerald-500/40'
                            : 'bg-slate-900/50 border-slate-800/80 opacity-55 select-none'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-xs font-extrabold ${
                              isMyZone ? 'text-white' : isZoneActive ? 'text-slate-200' : 'text-slate-400'
                            }`}
                          >
                            {lang === 'en' ? `Zone ${z.zoneId}` : `Zona ${z.zoneId}`}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9.5px] font-extrabold uppercase ${
                              isMyZone
                                ? 'bg-emerald-400 text-slate-950'
                                : isZoneActive
                                ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {isMyZone
                              ? lang === 'en'
                                ? 'YOUR ZONE'
                                : 'TU ZONA'
                              : isZoneActive
                              ? lang === 'en'
                                ? 'ACTIVE'
                                : 'ACTIVA'
                              : lang === 'en'
                              ? '🔒 INACTIVE'
                              : '🔒 INACTIVA'}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-slate-400 truncate mt-0.5">
                          {lang === 'en' ? z.nameEn : z.nameEs}
                        </div>
                        {isMyZone && (
                          <div className="text-[10px] font-mono-num text-sky-300 mt-1">
                            {lang === 'en'
                              ? `${world.bases.length} bases in sector`
                              : `${world.bases.length} bases en tu sector`}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setMapFilter('all')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mapFilter === 'all'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang === 'en'
                      ? `Zone ${effectiveZoneId} Bases (${world.bases.length})`
                      : `Bases Zona ${effectiveZoneId} (${world.bases.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapFilter('unclaimed')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mapFilter === 'unclaimed'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang === 'en' ? 'Unclaimed' : 'Sin Reclamar'} (
                    {world.bases.filter((b) => !b.ownerId).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapFilter('occupied')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mapFilter === 'occupied'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang === 'en' ? 'Occupied' : 'Ocupadas'} (
                    {world.bases.filter((b) => !!b.ownerId).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapFilter('allies')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mapFilter === 'allies'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang === 'en' ? 'My Allies' : 'Mis Aliados'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="search-bases-input" className="sr-only">
                    {lang === 'en'
                      ? `Search in Zone ${effectiveZoneId}`
                      : `Buscar en Zona ${effectiveZoneId}`}
                  </label>
                  <input
                    id="search-bases-input"
                    type="text"
                    value={mapSearch}
                    onChange={(e) => setMapSearch(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? `Search Zone ${effectiveZoneId} bases...`
                        : `Buscar bases en Zona ${effectiveZoneId}...`
                    }
                    className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const zb = getZoneBounds(effectiveZoneId);
                      onFocusCoords(zb.centerX, zb.centerY, MIN_ZOOM);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    {lang === 'en'
                      ? `View Entire Zone ${effectiveZoneId} (25 Bases)`
                      : `Ver Toda la Zona ${effectiveZoneId} (25 Bases)`}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[42vh] overflow-y-auto pr-1">
                {world.bases
                  .filter((b) => {
                    if (mapFilter === 'unclaimed' && b.ownerId) return false;
                    if (mapFilter === 'occupied' && !b.ownerId) return false;
                    if (
                      mapFilter === 'allies' &&
                      (!b.ownerId || !areOwnersAllied(currentPlayer.id, b.ownerId, alliancesMap))
                    ) {
                      return false;
                    }
                    if (
                      mapSearch.trim() &&
                      !b.name.toLowerCase().includes(mapSearch.toLowerCase()) &&
                      !String(b.index).includes(mapSearch.trim())
                    ) {
                      return false;
                    }
                    return true;
                  })
                  .slice(0, 60)
                  .map((base) => {
                    const isMine = base.ownerId === currentPlayer.id;
                    const isAlly =
                      !isMine &&
                      base.ownerId !== null &&
                      areOwnersAllied(currentPlayer.id, base.ownerId, alliancesMap);
                    const isDestroyed = Boolean(base.isDestroyed || base.energy <= 0);
                    const distFromMyBase =
                      myBase && base.id !== myBase.id
                        ? getDistanceBetweenPoints(myBase, base)
                        : null;

                    return (
                      <div
                        key={base.id}
                        className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            #{base.index} {base.name} (Nv {base.level}){' '}
                            {isDestroyed && (
                              <span className="text-rose-400 font-bold">[DESTRUIDA]</span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate font-mono-num">
                            {base.ownerName || 'Sin reclamar'} · Cristal {base.crystalNode.remaining}/{base.crystalNode.maxCapacity || 5000}
                            {distFromMyBase !== null && (
                              <span className="text-sky-300 font-semibold">
                                {' '}· Dist: {distFromMyBase.toLocaleString()}u
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onFocusCoords(base.x, base.y, 1.1);
                              onClose();
                            }}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 font-medium whitespace-nowrap"
                          >
                            Ir
                          </button>
                          {!base.ownerId && !currentPlayer.baseId && !isDestroyed && (
                            <button
                              type="button"
                              onClick={() =>
                                onAction('acquire_base', { baseId: base.id })
                              }
                              className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-xs text-white font-semibold whitespace-nowrap"
                            >
                              Adquirir
                            </button>
                          )}
                          {base.ownerId && !isMine && !isAlly && !isDestroyed && (
                            <button
                              type="button"
                              onClick={() => {
                                const atWar = areOwnersAtWar(
                                  currentPlayer.id,
                                  base.ownerId!,
                                  warsMap
                                );
                                if (world.warModeConfig?.enabled || !atWar) {
                                  onAction('declare_war', {
                                    targetBaseId: base.id,
                                    targetPlayerId: base.ownerId,
                                  });
                                } else {
                                  onAction('fleet_order', {
                                    order: 'attack_base',
                                    targetBaseId: base.id,
                                  });
                                  onFocusCoords(base.x, base.y, 0.95);
                                }
                                onClose();
                              }}
                              className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-xs text-white font-semibold whitespace-nowrap cursor-pointer"
                            >
                              Atacar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* TAB 5: LIVE HOT-UPDATES & DISK PERSISTENCE */}
          {activeTab === 'live_updates' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-sm font-bold text-white">
                  Desplegar Actualización en Vivo (Sin Reiniciar ni Perder Estado)
                </h3>
                <p className="text-xs text-slate-300">
                  El universo de Bless Galaxy se guarda automáticamente en disco (`data/galaxy-state.json`).
                  Puedes aplicar actualizaciones en vivo en cualquier momento manteniendo intactas las bases, flotas y Block.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onAction('apply_live_update', {
                      title: updateTitle,
                      description: updateDesc,
                      crystalYieldMultiplier: yieldMult,
                      combatSpeedMultiplier: speedMult,
                    });
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label htmlFor="update-title" className="block text-xs text-slate-400 mb-1">
                      Título de la Actualización
                    </label>
                    <input
                      id="update-title"
                      type="text"
                      value={updateTitle}
                      onChange={(e) => setUpdateTitle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="update-desc" className="block text-xs text-slate-400 mb-1">
                      Notas del Parche en Vivo
                    </label>
                    <input
                      id="update-desc"
                      type="text"
                      value={updateDesc}
                      onChange={(e) => setUpdateDesc(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="yield-mult" className="block text-xs text-slate-400 mb-1">
                        Multiplicador de Extracción ({yieldMult}x)
                      </label>
                      <input
                        id="yield-mult"
                        type="range"
                        min="0.5"
                        max="2.5"
                        step="0.25"
                        value={yieldMult}
                        onChange={(e) => setYieldMult(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label htmlFor="speed-mult" className="block text-xs text-slate-400 mb-1">
                        Velocidad Táctica de Flota ({speedMult}x)
                      </label>
                      <input
                        id="speed-mult"
                        type="range"
                        min="0.5"
                        max="2.0"
                        step="0.25"
                        value={speedMult}
                        onChange={(e) => setSpeedMult(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 px-4 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    Aplicar Actualización en Vivo Ahora
                  </button>
                </form>
              </div>

              <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">
                    Historial de Actualizaciones en Vivo ({world.version})
                  </h3>
                  <span className="text-xs text-emerald-400 font-mono-num">
                    Auto-Guardado en Disco Activo
                  </span>
                </div>
                <div className="space-y-2 max-h-[34vh] overflow-y-auto">
                  {world.liveUpdates.map((up) => (
                    <div
                      key={up.id}
                      className="p-2.5 rounded bg-slate-950 border border-slate-800 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-sky-400">{up.version} · {up.title}</span>
                        <span className="text-slate-400 font-mono-num">
                          Cristal {up.crystalYieldMultiplier}x · Vel {up.combatSpeedMultiplier}x
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{up.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: VENTANA DE CONFIGURACIÓN (IDIOMA POR DEFECTO INGLÉS, CREDENCIALES Y METAMASK, AUDIO +50% MÁXIMO POR DEFECTO, MÚSICA ESPACIAL 5 TEMAS Y OPCIONES) */}
          {activeTab === 'config' && (
            <div data-testid="config-drawer-section" className="space-y-4">
              {/* 0. Selector de Idioma (Por Defecto Inglés / Español) */}
              <div
                data-testid="config-language-section"
                className="p-4 rounded-xl bg-slate-900 border border-amber-500/40 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wide">
                    {lang === 'en'
                      ? 'Game Language (Default: English)'
                      : 'Idioma del Juego (Por defecto: Inglés)'}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {lang === 'en'
                      ? 'Choose between English (default) and Spanish for the game interface.'
                      : 'Selecciona entre Inglés (por defecto) y Español para la interfaz del juego.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="config-lang-en-btn"
                    onClick={() => onChangeLang?.('en')}
                    className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer border-b-2 ${
                      lang === 'en'
                        ? 'bg-sky-500 text-slate-950 border-sky-800 ring-2 ring-white'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-950'
                    }`}
                  >
                    🇬🇧 English (Default)
                  </button>
                  <button
                    type="button"
                    data-testid="config-lang-es-btn"
                    onClick={() => onChangeLang?.('es')}
                    className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer border-b-2 ${
                      lang === 'es'
                        ? 'bg-sky-500 text-slate-950 border-sky-800 ring-2 ring-white'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-950'
                    }`}
                  >
                    🇪🇸 Español
                  </button>
                </div>
              </div>

              {/* 0.5. Acceso Dual de Cuenta: Cambiar Clave, Poner Usuario y Vincular Dirección MetaMask */}
              <div
                data-testid="config-account-credentials-section"
                className="p-5 rounded-xl bg-slate-900 border border-emerald-500/45 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white uppercase tracking-wide">
                      {lang === 'en'
                        ? 'Account Security & Dual Access (MetaMask + Username & Password)'
                        : 'Seguridad de Cuenta y Acceso Dual (MetaMask + Usuario y Clave)'}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {lang === 'en'
                        ? 'You can access your account both ways: with your MetaMask wallet address or with your username and password. Set or update your username and change your password anytime below.'
                        : 'Puedes acceder a tu cuenta de las dos formas: con tu dirección de MetaMask o con tu usuario y clave. Aquí puedes cambiar de clave y poner o actualizar tu nombre de usuario si lo deseas.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-sky-500/40 text-sky-300 font-bold">
                      {lang === 'en' ? 'User:' : 'Usuario:'} {currentPlayer.username}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-amber-500/40 text-amber-300 font-bold">
                      🦊{' '}
                      {currentPlayer.metamaskAddress
                        ? `${currentPlayer.metamaskAddress.slice(0, 6)}...${currentPlayer.metamaskAddress.slice(-4)}`
                        : lang === 'en'
                        ? 'Not linked'
                        : 'Sin vincular'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                  {/* Poner / Actualizar Usuario */}
                  <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800 space-y-2">
                    <label className="block text-xs font-bold text-sky-300 uppercase tracking-wide">
                      {lang === 'en'
                        ? 'Set / Change Commander Username'
                        : 'Poner / Cambiar Nombre de Usuario'}
                    </label>
                    <input
                      type="text"
                      data-testid="config-new-username-input"
                      value={customUsernameInput}
                      onChange={(e) => setCustomUsernameInput(e.target.value)}
                      placeholder={
                        lang === 'en'
                          ? `Current: ${currentPlayer.username}`
                          : `Actual: ${currentPlayer.username}`
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400"
                    />
                    <p className="text-[11px] text-slate-400 leading-tight">
                      {lang === 'en'
                        ? 'Optional: set a custom username if you registered with MetaMask or want a new call-sign.'
                        : 'Opcional: pon un nombre de usuario si entraste con MetaMask y no lo tienes o si deseas actualizarlo.'}
                    </p>
                  </div>

                  {/* Cambiar / Configurar Clave */}
                  <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800 space-y-2">
                    <label className="block text-xs font-bold text-emerald-300 uppercase tracking-wide">
                      {lang === 'en'
                        ? 'Change / Set Security Password'
                        : 'Cambiar / Configurar Clave'}
                    </label>
                    <input
                      type="password"
                      data-testid="config-current-password-input"
                      value={currentPassInput}
                      onChange={(e) => setCurrentPassInput(e.target.value)}
                      placeholder={
                        lang === 'en'
                          ? 'Current password (if already set)'
                          : 'Clave actual (si ya tienes una)'
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
                    />
                    <input
                      type="password"
                      data-testid="config-new-password-input"
                      value={newPassInput}
                      onChange={(e) => setNewPassInput(e.target.value)}
                      placeholder={
                        lang === 'en'
                          ? 'New password (min. 3 chars)'
                          : 'Nueva clave (mín. 3 caracteres)'
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Guardar Credenciales + Vincular MetaMask */}
                  <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800 flex flex-col justify-between gap-2">
                    <button
                      type="button"
                      data-testid="config-save-credentials-btn"
                      onClick={() => {
                        onAction('update_account_credentials', {
                          newUsername: customUsernameInput.trim() || undefined,
                          currentPassword: currentPassInput.trim() || undefined,
                          newPassword: newPassInput.trim() || undefined,
                        });
                        setCustomUsernameInput('');
                        setCurrentPassInput('');
                        setNewPassInput('');
                      }}
                      className="w-full py-2 px-3 rounded-lg bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-slate-950 font-extrabold text-xs uppercase tracking-wide border-t border-t-white border-b-[3px] border-b-emerald-950 cursor-pointer transition-all"
                    >
                      {lang === 'en'
                        ? 'Save Username / Password'
                        : 'Guardar Usuario / Nueva Clave'}
                    </button>

                    <button
                      type="button"
                      data-testid="config-link-metamask-btn"
                      disabled={isLinkingMetaMask || world.externalWalletEnabled === false}
                      onClick={async () => {
                        if (world.externalWalletEnabled === false) return;
                        setIsLinkingMetaMask(true);
                        try {
                          const eth = (
                            window as unknown as {
                              ethereum?: {
                                request: (args: {
                                  method: string;
                                  params?: unknown[];
                                }) => Promise<unknown>;
                              };
                            }
                          ).ethereum;
                          if (eth && typeof eth.request === 'function') {
                            const accounts = (await eth.request({
                              method: 'eth_requestAccounts',
                            })) as string[];
                            const addr =
                              Array.isArray(accounts) && accounts.length > 0
                                ? String(accounts[0] || '').trim().toLowerCase()
                                : '';
                            if (addr && /^0x[a-f0-9]{40}$/i.test(addr)) {
                              onAction('update_account_credentials', {
                                metamaskAddress: addr,
                              });
                            }
                          }
                        } catch {
                          // ignore cancel
                        } finally {
                          setIsLinkingMetaMask(false);
                        }
                      }}
                      className="w-full py-2 px-3 rounded-lg bg-gradient-to-b from-amber-300 via-orange-400 to-amber-600 hover:from-amber-200 hover:to-orange-500 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs uppercase tracking-wide border-t border-t-white border-b-[3px] border-b-amber-950 cursor-pointer transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>🦊</span>
                      <span>
                        {world.externalWalletEnabled === false
                          ? lang === 'en'
                            ? 'External Wallet Disabled by Admin'
                            : 'Wallet Externa Desactivada por Admin'
                          : currentPlayer.metamaskAddress
                          ? lang === 'en'
                            ? 'Update Linked MetaMask'
                            : 'Actualizar MetaMask Vinculado'
                          : lang === 'en'
                          ? 'Link MetaMask Address'
                          : 'Vincular Dirección MetaMask'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 1. Control de Audio de Efectos (Disparos, Propulsores y Explosiones · +50% Máximo por Defecto) */}
              <div className="p-5 rounded-xl bg-slate-900 border border-sky-500/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white uppercase tracking-wide">
                      {lang === 'en'
                        ? 'Sound Effects Volume Control (+50% Maximum by Default)'
                        : 'Control de Audio de Efectos (+50% Máximo por Defecto)'}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {lang === 'en'
                        ? 'Controls the volume of shots, thrusters, and space explosions. Can be boosted up to +50% (150% max, active by default), lowered, or muted.'
                        : 'Controla el volumen de los disparos, propulsores y explosiones espaciales. Se puede aumentar hasta +50% (150% máximo, activo por defecto), disminuir o quitar.'}
                    </p>
                  </div>
                  <div
                    data-testid="drawer-audio-volume-readout"
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-sky-500/40 font-mono-num text-sm font-extrabold text-sky-300"
                  >
                    {isMuted || audioVolume <= 0
                      ? lang === 'en'
                        ? 'MUTED (0%)'
                        : 'SILENCIADO (0%)'
                      : lang === 'en'
                      ? `VOLUME: ${audioVolume}%${audioVolume >= 150 ? ' (MAX)' : ''}`
                      : `VOLUMEN: ${audioVolume}%${audioVolume >= 150 ? ' (MÁXIMO)' : ''}`}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    data-testid="drawer-audio-decrease-btn"
                    onClick={onDecreaseAudio}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border-b-2 border-slate-950 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {lang === 'en' ? '- Decrease Audio' : '- Disminuir Audio'}
                  </button>

                  <input
                    type="range"
                    data-testid="drawer-audio-slider"
                    min={0}
                    max={150}
                    step={5}
                    value={isMuted ? 0 : audioVolume}
                    onChange={(e) => onChangeAudioVolume?.(Number(e.target.value))}
                    className="flex-1 min-w-[180px] accent-sky-400 cursor-pointer"
                    aria-label={lang === 'en' ? 'Audio volume level' : 'Nivel de volumen de audio'}
                  />

                  <button
                    type="button"
                    data-testid="drawer-audio-increase-btn"
                    onClick={onIncreaseAudio}
                    className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 border-b-2 border-sky-950 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {lang === 'en' ? '+ Increase Audio' : '+ Aumentar Audio'}
                  </button>

                  <button
                    type="button"
                    data-testid="drawer-audio-mute-btn"
                    onClick={onToggleMuteAudio}
                    className={`px-4 py-2 rounded-lg border-b-2 text-xs font-bold transition-colors cursor-pointer ${
                      isMuted || audioVolume <= 0
                        ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-950 text-white'
                        : 'bg-rose-600 hover:bg-rose-500 border-rose-950 text-white'
                    }`}
                  >
                    {isMuted || audioVolume <= 0
                      ? lang === 'en'
                        ? 'Unmute Audio'
                        : 'Activar Audio'
                      : lang === 'en'
                      ? 'Mute Audio'
                      : 'Quitar Audio (Silenciar)'}
                  </button>
                </div>
              </div>

              {/* 2. Control de Música Espacial (5 Tipos de Música · Selección al Azar al Entrar al Juego) */}
              {(() => {
                const isTitanusMusicLocked =
                  world.titanusState?.phase === 'active' &&
                  world.ships.some((s) => s.isTitanus && s.energy > 0);
                return (
                  <div
                    data-testid="config-music-section"
                    className="p-5 rounded-xl bg-slate-900 border border-indigo-500/40 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-white uppercase tracking-wide">
                          {lang === 'en'
                            ? 'Space Music Control (5 Tracks · 1 Random on Entry)'
                            : 'Música Espacial del Juego (5 Temas · 1 al Azar al Entrar)'}
                        </h3>
                        <p className="text-xs text-slate-300 mt-0.5">
                          {isTitanusMusicLocked
                            ? lang === 'en'
                              ? 'While Titanus is active, battle music plays even if sound or music is muted; volume can only be raised or lowered.'
                              : 'Mientras Titanus esté activo, la música de batalla suena aunque el sonido o la música estén en mute; solo se puede bajar o subir.'
                            : lang === 'en'
                            ? 'When entering the game, 1 of 5 space tracks plays automatically at random. Raise, lower, or mute music here.'
                            : 'Al acceder al juego se reproduce automáticamente 1 de los 5 temas espaciales al azar. Aquí puedes subir, bajar o mutear la música.'}
                        </p>
                      </div>
                      <div
                        data-testid="drawer-music-volume-readout"
                        className="px-3 py-1.5 rounded-lg bg-slate-950 border border-indigo-500/40 font-mono-num text-sm font-extrabold text-indigo-300"
                      >
                        {!isTitanusMusicLocked && (isMusicMuted || musicVolume <= 0)
                          ? lang === 'en'
                            ? 'MUSIC MUTED (0%)'
                            : 'MÚSICA MUTEADA (0%)'
                          : `${lang === 'en' ? 'MUSIC' : 'MÚSICA'}: ${Math.max(
                              isTitanusMusicLocked ? 15 : 0,
                              musicVolume
                            )}%`}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        data-testid="drawer-music-decrease-btn"
                        onClick={onDecreaseMusic}
                        className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border-b-2 border-slate-950 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        {lang === 'en' ? '- Lower Music' : '- Bajar Música'}
                      </button>

                      <input
                        type="range"
                        data-testid="drawer-music-slider"
                        min={isTitanusMusicLocked ? 15 : 0}
                        max={150}
                        step={5}
                        value={
                          !isTitanusMusicLocked && isMusicMuted
                            ? 0
                            : Math.max(isTitanusMusicLocked ? 15 : 0, musicVolume)
                        }
                        onChange={(e) => onChangeMusicVolume?.(Number(e.target.value))}
                        className="flex-1 min-w-[180px] accent-indigo-400 cursor-pointer"
                        aria-label={lang === 'en' ? 'Music volume level' : 'Nivel de volumen de música'}
                      />

                      <button
                        type="button"
                        data-testid="drawer-music-increase-btn"
                        onClick={onIncreaseMusic}
                        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 border-b-2 border-indigo-950 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        {lang === 'en' ? '+ Raise Music' : '+ Subir Música'}
                      </button>

                      <button
                        type="button"
                        data-testid="drawer-music-mute-btn"
                        disabled={isTitanusMusicLocked}
                        onClick={onToggleMuteMusic}
                        className={`px-4 py-2 rounded-lg border-b-2 text-xs font-bold transition-colors ${
                          isTitanusMusicLocked
                            ? 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                            : isMusicMuted || musicVolume <= 0
                            ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-950 text-white cursor-pointer'
                            : 'bg-rose-600 hover:bg-rose-500 border-rose-950 text-white cursor-pointer'
                        }`}
                      >
                        {isTitanusMusicLocked
                          ? lang === 'en'
                            ? 'Locked During Titanus'
                            : 'No Muteable con Titanus'
                          : isMusicMuted || musicVolume <= 0
                          ? lang === 'en'
                            ? 'Unmute Music'
                            : 'Activar Música'
                          : lang === 'en'
                          ? 'Mute Music'
                          : 'Mutear Música'}
                      </button>
                    </div>

                    {/* Selector e Indicador de los 5 Tipos de Música Espacial (bloqueado mientras Titanus esté activo) */}
                    <div className="pt-2 border-t border-slate-800 space-y-2">
                      {isTitanusMusicLocked && (
                        <div
                          data-testid="titanus-battle-music-locked-banner"
                          className="p-2.5 rounded-lg bg-rose-950/75 border border-rose-400/60 text-xs text-rose-100 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-extrabold text-rose-300 uppercase tracking-wide">
                              {lang === 'en'
                                ? `Impact Battle Music Active · ${TITANUS_BATTLE_MUSIC_TRACK.title}`
                                : `Música de Batalla Impactante Activa · ${TITANUS_BATTLE_MUSIC_TRACK.title}`}
                            </div>
                            <div className="text-[11px] text-rose-200/90">
                              {lang === 'en'
                                ? 'Plays even if sound or music is muted; can only be lowered or raised while Titanus is active.'
                                : 'Suena aunque el sonido o la música estén en mute; solo se puede bajar o subir mientras esté Titanus.'}
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold uppercase shrink-0">
                            {lang === 'en' ? 'Locked' : 'Bloqueada'}
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-indigo-300 uppercase tracking-wide">
                          {isTitanusMusicLocked
                            ? lang === 'en'
                              ? `Siege Mode Active: ${TITANUS_BATTLE_MUSIC_TRACK.title}`
                              : `Modo Asedio Activo: ${TITANUS_BATTLE_MUSIC_TRACK.title}`
                            : lang === 'en'
                            ? `5 Space Context Music Tracks (Active: #${musicTrackIndex + 1} ${
                                SPACE_MUSIC_TRACKS[musicTrackIndex]?.title
                              })`
                            : `5 Tipos de Música Conforme al Contexto Espacial (Activo: #${
                                musicTrackIndex + 1
                              } ${SPACE_MUSIC_TRACKS[musicTrackIndex]?.title})`}
                        </span>
                        <button
                          type="button"
                          data-testid="drawer-music-random-btn"
                          disabled={isTitanusMusicLocked}
                          onClick={onRandomizeMusicTrack}
                          className={`px-3 py-1 rounded-md border text-xs font-semibold transition-colors ${
                            isTitanusMusicLocked
                              ? 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed opacity-60'
                              : 'bg-indigo-950 hover:bg-indigo-900 border-indigo-400/40 text-indigo-200 cursor-pointer'
                          }`}
                        >
                          {isTitanusMusicLocked
                            ? lang === 'en'
                              ? 'Locked by Titanus'
                              : 'Bloqueado por Titanus'
                            : lang === 'en'
                            ? 'Play Random Track'
                            : 'Poner Tema al Azar'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                        {SPACE_MUSIC_TRACKS.map((track) => {
                          const isCurrent = !isTitanusMusicLocked && track.index === musicTrackIndex;
                          return (
                            <button
                              key={track.id}
                              type="button"
                              disabled={isTitanusMusicLocked}
                              data-testid={`music-track-btn-${track.index}`}
                              onClick={() => onSelectMusicTrack?.(track.index)}
                              className={`p-2.5 rounded-lg border text-left transition-all ${
                                isTitanusMusicLocked
                                  ? 'bg-slate-950/50 border-slate-800/70 text-slate-500 cursor-not-allowed opacity-60'
                                  : isCurrent
                                  ? 'bg-indigo-950/90 border-indigo-400 text-white shadow-md cursor-pointer'
                                  : 'bg-slate-950/80 hover:bg-slate-900 border-slate-800 text-slate-300 cursor-pointer'
                              }`}
                            >
                              <div className="text-[11px] font-bold text-indigo-300 font-mono-num">
                                {lang === 'en' ? 'Track' : 'Tema'} #{track.index + 1}{' '}
                                {isCurrent ? (lang === 'en' ? '· LIVE' : '· EN VIVO') : ''}
                              </div>
                              <div className="text-xs font-bold text-white truncate mt-0.5">
                                {track.title}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">{track.style}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 2.5 Calidad de Gráficos (Subir / Bajar para mejorar la fluidez y jugabilidad) */}
              {(() => {
                const activeGfx = normalizeGraphicsQuality(graphicsQuality);
                const currentIdx = ALLOWED_GRAPHICS_QUALITY_LEVELS.indexOf(activeGfx);
                const canLower = currentIdx > 0;
                const canRaise = currentIdx < ALLOWED_GRAPHICS_QUALITY_LEVELS.length - 1;
                const gfxMeta: Record<
                  GraphicsQualityLevel,
                  { labelEs: string; labelEn: string; descEs: string; descEn: string }
                > = {
                  low: {
                    labelEs: 'Baja',
                    labelEn: 'Low',
                    descEs: 'Máxima fluidez · Menor resolución, menos estrellas/partículas y sin asteroides ni cuadrícula.',
                    descEn: 'Max smoothness · Lower resolution, fewer stars/particles, no asteroids or grid.',
                  },
                  medium: {
                    labelEs: 'Media',
                    labelEn: 'Medium',
                    descEs: 'Equilibrada · Resolución optimizada, efectos moderados y alto rendimiento.',
                    descEn: 'Balanced · Optimized resolution, moderate effects, and high performance.',
                  },
                  high: {
                    labelEs: 'Alta',
                    labelEn: 'High',
                    descEs: 'Estándar · Detalle completo del escenario con excelente fluidez.',
                    descEn: 'Standard · Full scenario detail with smooth performance.',
                  },
                  ultra: {
                    labelEs: 'Ultra',
                    labelEn: 'Ultra',
                    descEs: 'Máximo detalle · Alta definición, más partículas y resplandores completos.',
                    descEn: 'Maximum detail · High definition, extra particles, and full glow effects.',
                  },
                };

                return (
                  <div
                    data-testid="config-graphics-quality-panel"
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                          {lang === 'en'
                            ? 'Graphics Quality & Performance'
                            : 'Calidad de Gráficos y Rendimiento'}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {lang === 'en'
                            ? 'Lower or raise visual quality anytime to optimize gameplay smoothness on your device.'
                            : 'Baja o sube la calidad gráfica en cualquier momento para mejorar la fluidez y jugabilidad en tu equipo.'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="graphics-quality-decrease-btn"
                          disabled={!canLower}
                          onClick={() => {
                            if (canLower) {
                              onChangeGraphicsQuality?.(ALLOWED_GRAPHICS_QUALITY_LEVELS[currentIdx - 1]);
                            }
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border transition-colors ${
                            canLower
                              ? 'bg-slate-950 border-slate-700 text-white hover:bg-slate-800 cursor-pointer'
                              : 'bg-slate-950/40 border-slate-800 text-slate-600 cursor-not-allowed'
                          }`}
                        >
                          − {lang === 'en' ? 'Lower' : 'Bajar'}
                        </button>
                        <span
                          data-testid="graphics-quality-current-badge"
                          className="px-2.5 py-1.5 rounded-lg bg-cyan-950/70 border border-cyan-400/50 text-cyan-200 text-xs font-extrabold min-w-[68px] text-center"
                        >
                          {lang === 'en' ? gfxMeta[activeGfx].labelEn : gfxMeta[activeGfx].labelEs}
                        </span>
                        <button
                          type="button"
                          data-testid="graphics-quality-increase-btn"
                          disabled={!canRaise}
                          onClick={() => {
                            if (canRaise) {
                              onChangeGraphicsQuality?.(ALLOWED_GRAPHICS_QUALITY_LEVELS[currentIdx + 1]);
                            }
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border transition-colors ${
                            canRaise
                              ? 'bg-slate-950 border-slate-700 text-white hover:bg-slate-800 cursor-pointer'
                              : 'bg-slate-950/40 border-slate-800 text-slate-600 cursor-not-allowed'
                          }`}
                        >
                          + {lang === 'en' ? 'Raise' : 'Subir'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ALLOWED_GRAPHICS_QUALITY_LEVELS.map((lvl) => {
                        const isSelected = activeGfx === lvl;
                        const info = gfxMeta[lvl];
                        return (
                          <button
                            key={lvl}
                            type="button"
                            data-testid={`graphics-quality-option-${lvl}`}
                            onClick={() => onChangeGraphicsQuality?.(lvl)}
                            className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-cyan-950/75 border-cyan-400 text-white shadow-md'
                                : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:text-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-extrabold">
                                {lang === 'en' ? info.labelEn : info.labelEs}
                              </span>
                              {isSelected && (
                                <span className="text-[10px] font-extrabold text-cyan-300">●</span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                              {lang === 'en' ? info.descEn : info.descEs}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* 3. Opciones Adicionales de Configuración de Interfaz */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  data-testid="drawer-toggle-autohide-btn"
                  onClick={onToggleAutoHideHud}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    autoHideHud
                      ? 'bg-emerald-950/70 border-emerald-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>
                      {lang === 'en'
                        ? 'Auto-Hide Menus & Information'
                        : 'Esconder Menús e Información Automáticamente'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-black/40 font-mono-num text-[11px]">
                      {autoHideHud ? (lang === 'en' ? 'ON' : 'ACTIVO') : 'OFF'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {lang === 'en'
                      ? 'Hides panels and reveals them when hovering the top-most strip.'
                      : 'Oculta los paneles y los muestra al pasar el mouse por la franjita superior.'}
                  </p>
                </button>

                <button
                  type="button"
                  data-testid="drawer-toggle-tutorial-btn"
                  onClick={onToggleHideTutorialInfo}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    hideTutorialInfo
                      ? 'bg-emerald-950/70 border-emerald-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>
                      {lang === 'en'
                        ? 'Remove Tutorial & Top Notices'
                        : 'Quitar Tutorial e Información Superior'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-black/40 font-mono-num text-[11px]">
                      {hideTutorialInfo ? (lang === 'en' ? 'ON' : 'ACTIVO') : 'OFF'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {lang === 'en'
                      ? 'Immediately hides non-critical tutorial or contextual top notices.'
                      : 'Oculta inmediatamente cualquier aviso o información contextual superior.'}
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* TAB 7: VENTANA DE HISTORIAL (HISTORIAL DE ATAQUES A LA BASE: QUIÉN ME ATACÓ LA BASE Y A QUIÉN YO LE ATAQUÉ LA BASE, HASTA 30 POR CASO) */}
          {activeTab === 'history' &&
            (() => {
              // Solo se registra cuando se ataca la Base (targetKind === 'base') y máximo 30 por cada caso
              const baseOnlyRecords = (world.attackHistory || [])
                .filter((rec) => rec.targetKind === 'base')
                .slice()
                .sort((a, b) => b.timestamp - a.timestamp);

              const attackedMeList = baseOnlyRecords
                .filter(
                  (rec) =>
                    rec.defenderId === currentPlayer.id ||
                    (myBase && rec.defenderBaseId === myBase.id)
                )
                .slice(0, MAX_ATTACK_HISTORY_PER_CASE);

              const iAttackedList = baseOnlyRecords
                .filter(
                  (rec) =>
                    rec.attackerId === currentPlayer.id ||
                    (myBase && rec.attackerBaseId === myBase.id)
                )
                .slice(0, MAX_ATTACK_HISTORY_PER_CASE);

              const combinedMap = new Map<string, (typeof baseOnlyRecords)[number]>();
              for (const r of attackedMeList) combinedMap.set(r.id, r);
              for (const r of iAttackedList) combinedMap.set(r.id, r);
              const allPlayerAttacks = Array.from(combinedMap.values()).sort(
                (a, b) => b.timestamp - a.timestamp
              );

              const filteredAttacks =
                historyFilter === 'attacked_me'
                  ? attackedMeList
                  : historyFilter === 'i_attacked'
                  ? iAttackedList
                  : allPlayerAttacks;

              const attackedMeCount = attackedMeList.length;
              const iAttackedCount = iAttackedList.length;

              return (
                <div data-testid="history-drawer-section" className="space-y-4">
                  <div
                    data-testid="attack-history-section"
                    className="p-5 rounded-xl bg-slate-900 border border-sky-500/40 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-white uppercase tracking-wide">
                          Historial de Ataques a Bases (Últimos Ataques Arriba · Máx {MAX_ATTACK_HISTORY_PER_CASE} por Caso)
                        </h3>
                        <p className="text-xs text-slate-300 mt-0.5">
                          Se registra exclusivamente cuando atacan tu Base Estelar o cuando tú atacas la Base Estelar de otro jugador (hasta {MAX_ATTACK_HISTORY_PER_CASE} registros en cada caso, borrándose el más antiguo). Presiona{' '}
                          <strong className="text-sky-300">Ver</strong> para ir a la base correspondiente.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="history-filter-all"
                          onClick={() => setHistoryFilter('all')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            historyFilter === 'all'
                              ? 'bg-sky-500 text-slate-950'
                              : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800'
                          }`}
                        >
                          Todos ({allPlayerAttacks.length})
                        </button>
                        <button
                          type="button"
                          data-testid="history-filter-attacked-me"
                          onClick={() => setHistoryFilter('attacked_me')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            historyFilter === 'attacked_me'
                              ? 'bg-rose-500 text-white'
                              : 'bg-slate-950 hover:bg-slate-800 text-rose-300 border border-slate-800'
                          }`}
                        >
                          Quién me atacó ({attackedMeCount}/{MAX_ATTACK_HISTORY_PER_CASE})
                        </button>
                        <button
                          type="button"
                          data-testid="history-filter-i-attacked"
                          onClick={() => setHistoryFilter('i_attacked')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            historyFilter === 'i_attacked'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-slate-950 hover:bg-slate-800 text-amber-300 border border-slate-800'
                          }`}
                        >
                          A quién yo ataqué ({iAttackedCount}/{MAX_ATTACK_HISTORY_PER_CASE})
                        </button>
                      </div>
                    </div>

                    <div
                      data-testid="attack-history-list"
                      className="space-y-2.5 max-h-[42vh] overflow-y-auto pr-1"
                    >
                      {filteredAttacks.map((rec, idx) => {
                        const isIncomingAttack =
                          rec.defenderId === currentPlayer.id ||
                          (myBase && rec.defenderBaseId === myBase.id);

                        const counterpartId = isIncomingAttack ? rec.attackerId : rec.defenderId;
                        const counterpartBaseId = isIncomingAttack
                          ? rec.attackerBaseId
                          : rec.defenderBaseId;
                        const liveBase =
                          (counterpartBaseId
                            ? world.bases.find((b) => b.id === counterpartBaseId)
                            : null) ||
                          world.bases.find((b) => b.ownerId === counterpartId) ||
                          null;

                        const targetBaseId = liveBase?.id ?? counterpartBaseId ?? null;
                        const targetBaseName =
                          liveBase?.name ||
                          (isIncomingAttack ? rec.attackerBaseName : rec.defenderBaseName) ||
                          'Base Estelar';
                        const targetX =
                          liveBase?.x ??
                          (isIncomingAttack ? rec.attackerBaseX : rec.defenderBaseX);
                        const targetY =
                          liveBase?.y ??
                          (isIncomingAttack ? rec.attackerBaseY : rec.defenderBaseY);

                        const formattedDate = new Date(rec.timestamp).toLocaleString('es-ES', {
                          year: 'numeric',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        });

                        return (
                          <div
                            key={rec.id}
                            data-testid={`attack-history-item-${idx}`}
                            className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 transition-colors ${
                              isIncomingAttack
                                ? 'bg-rose-950/25 border-rose-500/40'
                                : 'bg-sky-950/25 border-sky-500/40'
                            }`}
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide ${
                                    isIncomingAttack
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-amber-500 text-slate-950'
                                  }`}
                                >
                                  {isIncomingAttack ? 'Atacó Mi Base' : 'Ataqué Su Base'}
                                </span>
                                <span className="text-sm font-bold text-white">
                                  {isIncomingAttack
                                    ? `${rec.attackerName} atacó tu Base Estelar`
                                    : `Atacaste la Base Estelar de ${rec.defenderName}`}
                                </span>
                                <span className="text-xs text-slate-400 font-mono-num">
                                  · Fecha: {formattedDate}
                                </span>
                              </div>

                              <div className="text-xs text-slate-300 font-mono-num">
                                {isIncomingAttack
                                  ? `Base de quien te atacó: ${targetBaseName}`
                                  : `Base atacada: ${targetBaseName}`}
                                {typeof targetX === 'number' && typeof targetY === 'number'
                                  ? ` · Ubicación Sector (${targetX}, ${targetY})`
                                  : ''}
                              </div>
                            </div>

                            {typeof targetX === 'number' && typeof targetY === 'number' && (
                              <button
                                type="button"
                                data-testid={`attack-history-view-btn-${idx}`}
                                onClick={() => {
                                  if (onViewBaseLocation) {
                                    onViewBaseLocation(targetBaseId, targetX, targetY);
                                  } else {
                                    onFocusCoords(targetX, targetY, 1.15);
                                  }
                                  onClose();
                                }}
                                className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold tracking-wide transition-colors whitespace-nowrap cursor-pointer shadow-md"
                              >
                                Ver
                              </button>
                            )}
                          </div>
                        );
                      })}

                      {filteredAttacks.length === 0 && (
                        <div className="py-8 text-center text-xs text-slate-400">
                          Aún no hay registros de ataques a bases en esta categoría.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

          {/* TAB 8: VENTANA DE GUERRA Y ALIADOS (DEBAJO DE HISTORIAL EN EL MENÚ) */}
          {activeTab === 'war_allies' &&
            (() => {
              const allOtherPlayers = Object.values(world.players).filter(
                (p) => p.id !== currentPlayer.id
              );
              const playersAtWar = allOtherPlayers.filter((p) =>
                areOwnersAtWar(currentPlayer.id, p.id, warsMap)
              );
              const alliedPlayers = allOtherPlayers.filter((p) =>
                areOwnersAllied(currentPlayer.id, p.id, alliancesMap)
              );
              const neutralPlayers = allOtherPlayers.filter(
                (p) =>
                  !areOwnersAtWar(currentPlayer.id, p.id, warsMap) &&
                  !areOwnersAllied(currentPlayer.id, p.id, alliancesMap)
              );
              const incomingAlliancePlayers = allOtherPlayers.filter((p) =>
                (currentPlayer.pendingAllianceRequestsFrom || []).includes(p.id)
              );

              const hasDeclaredWars =
                (currentPlayer.declaredWarOnIds || []).length > 0 || playersAtWar.length > 0;

              return (
                <div data-testid="war-allies-drawer-section" className="space-y-5">
                  <div className="p-4 rounded-xl bg-slate-900 border border-rose-500/35 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1 flex-1 min-w-[260px]">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                        Reglas de Declaración de Guerra, Perímetro de Defensa y Alianzas
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Si no estás en guerra con un usuario, las naves y defensas no se atacan aunque pasen cerca y no pueden cruzar su perímetro de defensa. Para declarar la guerra, tus naves deben estar al menos a <strong className="text-amber-300">4,500 u de la mitad del límite del perímetro de defensa</strong> de esa base antes de declararla. Cuando propones una alianza a otro jugador, <strong className="text-emerald-300">el otro jugador debe aceptarla</strong> para que se ejecute.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        data-testid="declare-war-all-btn"
                        onClick={() => onAction('declare_war_all')}
                        className="px-4 py-2 rounded-lg bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 border-t border-rose-300 border-b-[3px] border-rose-950 text-white text-xs font-extrabold uppercase tracking-wide shadow-[0_0_16px_rgba(244,63,94,0.5)] whitespace-nowrap cursor-pointer transition-all"
                      >
                        Guerra con todos
                      </button>
                      {hasDeclaredWars && (
                        <button
                          type="button"
                          data-testid="suspend-war-all-btn"
                          onClick={() => onAction('suspend_war_all')}
                          className="px-4 py-2 rounded-lg bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 border-t border-amber-200 border-b-[3px] border-amber-900 text-slate-950 text-xs font-extrabold uppercase tracking-wide shadow-md whitespace-nowrap cursor-pointer transition-all"
                        >
                          Suspender guerra
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Sección: Guerras Activas Actualmente (con acceso directo para ayudar a aliados en batalla) */}
                  {(() => {
                    const activeWarsOverview = buildActiveWarsOverview({
                      currentPlayerId: currentPlayer.id,
                      currentPlayerClanId: currentPlayer.clanId,
                      currentPlayerZoneId: currentPlayer.zoneId,
                      currentPlayerHasActiveBase: Boolean(
                        myBase && !myBase.isDestroyed && myBase.energy > 0
                      ),
                      players: world.players,
                      clans: world.clans,
                      activeBattleRooms: world.activeBattleRooms,
                      warModeConfig: world.warModeConfig,
                    });

                    return (
                      <div
                        data-testid="active-wars-overview-section"
                        className="p-4 rounded-xl bg-gradient-to-br from-rose-950/45 via-slate-900 to-slate-950 border border-rose-500/45 space-y-3 shadow-[0_0_20px_rgba(244,63,94,0.12)]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-extrabold text-rose-200 uppercase tracking-wide flex items-center gap-2">
                              <span>
                                {lang === 'en'
                                  ? `⚔ Active Wars Currently Underway (${activeWarsOverview.totalActiveConflicts})`
                                  : `⚔ Guerras Activas Actualmente (${activeWarsOverview.totalActiveConflicts})`}
                              </span>
                            </h4>
                            <p className="text-[11px] text-slate-300 mt-0.5">
                              {lang === 'en'
                                ? 'Live view of commanders and clans fighting right now. If an ally is in battle, you can join directly from here to help them.'
                                : 'Información en vivo de los comandantes y clanes que están en guerra ahora mismo. Si un aliado está en batalla, puedes acceder directamente desde aquí para ayudarlo.'}
                            </p>
                          </div>
                          <span className="px-2.5 py-1 rounded-md bg-rose-500/20 border border-rose-400/45 text-[10px] font-extrabold text-rose-200 uppercase tracking-wider">
                            {activeWarsOverview.totalActiveConflicts > 0
                              ? lang === 'en'
                                ? `${activeWarsOverview.totalActiveConflicts} Live`
                                : `${activeWarsOverview.totalActiveConflicts} En Curso`
                              : lang === 'en'
                              ? 'Sector Quiet'
                              : 'Sector en Calma'}
                          </span>
                        </div>

                        {activeWarsOverview.totalActiveConflicts === 0 ? (
                          <div className="py-4 px-3 rounded-lg bg-slate-950/70 border border-slate-800 text-center text-xs text-slate-400">
                            {lang === 'en'
                              ? 'There are no active wars underway in the sector right now.'
                              : 'No hay jugadores ni clanes en guerra actualmente en este sector.'}
                          </div>
                        ) : (
                          <div className="space-y-3 max-h-[38vh] overflow-y-auto pr-1">
                            {/* Salas de Batalla Activas (Modo Guerra) */}
                            {activeWarsOverview.activeBattles.map((battle) => {
                              const elapsedMin = Math.max(
                                1,
                                Math.floor((Date.now() - battle.startedAt) / 60000)
                              );
                              const allySideLabel =
                                battle.allySide === 'attackers'
                                  ? lang === 'en'
                                    ? 'Attacking Side'
                                    : 'Bando Atacante'
                                  : lang === 'en'
                                  ? 'Defending Side'
                                  : 'Bando Defensor';

                              return (
                                <div
                                  key={battle.battleId}
                                  data-testid={`active-war-battle-card-${battle.battleId}`}
                                  className={`p-3.5 rounded-xl border space-y-2.5 ${
                                    battle.allySide
                                      ? 'bg-emerald-950/25 border-emerald-400/50 shadow-[0_0_16px_rgba(16,185,129,0.16)]'
                                      : 'bg-slate-950/85 border-rose-500/35'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold uppercase">
                                        {lang === 'en' ? '⚔ Live Battle' : '⚔ Batalla en Vivo'}
                                      </span>
                                      <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-bold text-sky-300">
                                        {lang === 'en'
                                          ? `Zone ${battle.zoneId}`
                                          : `Zona ${battle.zoneId}`}
                                      </span>
                                      <span className="text-[10px] font-mono-num text-slate-400">
                                        {lang === 'en' ? `${elapsedMin}m active` : `${elapsedMin} min activa`}
                                      </span>
                                      {battle.allySide && (
                                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-extrabold text-emerald-300 uppercase">
                                          {lang === 'en'
                                            ? `🛡 Ally Fighting (${allySideLabel})`
                                            : `🛡 Aliado en Combate (${allySideLabel})`}
                                        </span>
                                      )}
                                    </div>

                                    {/* Acción directa para que un aliado entre a la batalla a ayudar */}
                                    <div className="flex items-center gap-2">
                                      {battle.isCurrentPlayerInBattle ? (
                                        <span className="px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 text-[11px] font-extrabold">
                                          {lang === 'en'
                                            ? '⚔ You are in this battle'
                                            : '⚔ Estás en esta batalla'}
                                        </span>
                                      ) : battle.canJoinToHelp ? (
                                        <button
                                          type="button"
                                          data-testid={`war-allies-join-battle-btn-${battle.battleId}`}
                                          onClick={() => {
                                            onAction('war_mode_join_battle', {
                                              battleId: battle.battleId,
                                            });
                                            onClose();
                                          }}
                                          className="px-3.5 py-1.5 rounded-lg bg-gradient-to-b from-emerald-400 to-teal-600 hover:from-emerald-300 hover:to-teal-500 border-t border-emerald-100 border-b-[3px] border-b-teal-950 text-slate-950 text-xs font-extrabold uppercase tracking-wide shadow-[0_0_18px_rgba(16,185,129,0.45)] cursor-pointer transition-all"
                                        >
                                          {lang === 'en'
                                            ? `⚔ Enter Battle & Help (${battle.allyNamesInBattle[0] || 'Ally'})`
                                            : `⚔ Entrar a la Batalla y Ayudar (${battle.allyNamesInBattle[0] || 'Aliado'})`}
                                        </button>
                                      ) : battle.allySide ? (
                                        <span className="px-2.5 py-1 rounded-lg bg-amber-950/60 border border-amber-500/40 text-amber-200 text-[10px] font-bold">
                                          {battle.joinBlockedReason === 'side_full'
                                            ? lang === 'en'
                                              ? `Side full (${battle.maxPlayersPerSide}/${battle.maxPlayersPerSide})`
                                              : `Bando lleno (${battle.maxPlayersPerSide}/${battle.maxPlayersPerSide})`
                                            : battle.joinBlockedReason === 'already_in_battle'
                                            ? lang === 'en'
                                              ? 'Already in another battle'
                                              : 'Ya estás en otra batalla'
                                            : battle.joinBlockedReason === 'no_active_base'
                                            ? lang === 'en'
                                              ? 'Active Star Base required'
                                              : 'Requiere Base Estelar activa'
                                            : lang === 'en'
                                            ? 'Different zone'
                                            : 'Otra zona'}
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                    {/* Bando Atacante */}
                                    <div className="p-2.5 rounded-lg bg-rose-950/35 border border-rose-500/35 space-y-1">
                                      <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
                                        <span>{lang === 'en' ? 'Attacking Side' : 'Bando Atacante'}</span>
                                        <span className="font-mono-num">
                                          {battle.attackers.length}/{battle.maxPlayersPerSide}
                                        </span>
                                      </div>
                                      <div className="flex flex-wrap gap-1.5">
                                        {battle.attackers.map((p) => (
                                          <span
                                            key={p.playerId}
                                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border ${
                                              p.isCurrentPlayer
                                                ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                                                : p.isAllyOfCurrentPlayer
                                                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                                                : 'bg-slate-900 border-slate-700 text-white'
                                            }`}
                                          >
                                            {p.isLeader && <span className="text-amber-300">★</span>}
                                            <span>{p.username}</span>
                                            {p.clanName && (
                                              <span className="text-[10px] text-violet-300">
                                                [{p.clanName}]
                                              </span>
                                            )}
                                            {p.isAllyOfCurrentPlayer && (
                                              <span className="text-[9px] font-extrabold text-emerald-300 uppercase">
                                                {lang === 'en' ? 'Ally' : 'Aliado'}
                                              </span>
                                            )}
                                          </span>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Bando Defensor */}
                                    <div className="p-2.5 rounded-lg bg-sky-950/35 border border-sky-500/35 space-y-1">
                                      <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
                                        <span>{lang === 'en' ? 'Defending Side' : 'Bando Defensor'}</span>
                                        <span className="font-mono-num">
                                          {battle.defenders.length}/{battle.maxPlayersPerSide}
                                        </span>
                                      </div>
                                      <div className="flex flex-wrap gap-1.5">
                                        {battle.defenders.map((p) => (
                                          <span
                                            key={p.playerId}
                                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border ${
                                              p.isCurrentPlayer
                                                ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                                                : p.isAllyOfCurrentPlayer
                                                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                                                : 'bg-slate-900 border-slate-700 text-white'
                                            }`}
                                          >
                                            {p.isLeader && <span className="text-amber-300">★</span>}
                                            <span>{p.username}</span>
                                            {p.clanName && (
                                              <span className="text-[10px] text-violet-300">
                                                [{p.clanName}]
                                              </span>
                                            )}
                                            {p.isAllyOfCurrentPlayer && (
                                              <span className="text-[9px] font-extrabold text-emerald-300 uppercase">
                                                {lang === 'en' ? 'Ally' : 'Aliado'}
                                              </span>
                                            )}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}

                            {/* Guerras Declaradas Activas en el Mapa Abierto */}
                            {activeWarsOverview.openMapWars.map((pair) => {
                              const enemyBase = pair.enemyOfAllyBaseId
                                ? world.bases.find((b) => b.id === pair.enemyOfAllyBaseId) || null
                                : null;
                              const canHelpInOpenWar = Boolean(
                                pair.allyPlayerId &&
                                  pair.enemyOfAllyPlayerId &&
                                  enemyBase &&
                                  !enemyBase.isDestroyed
                              );
                              const alreadyAtWarWithEnemy = Boolean(
                                pair.enemyOfAllyPlayerId &&
                                  areOwnersAtWar(currentPlayer.id, pair.enemyOfAllyPlayerId, warsMap)
                              );

                              return (
                                <div
                                  key={pair.pairKey}
                                  data-testid={`active-open-war-card-${pair.pairKey}`}
                                  className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2.5 ${
                                    pair.allyPlayerId
                                      ? 'bg-emerald-950/20 border-emerald-400/45'
                                      : 'bg-slate-950/80 border-rose-500/30'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                                    <span className="px-2 py-0.5 rounded bg-rose-600/85 text-white text-[10px] font-extrabold uppercase">
                                      {pair.isMutual
                                        ? lang === 'en'
                                          ? 'Mutual War'
                                          : 'Guerra Mutua'
                                        : lang === 'en'
                                        ? 'Active War'
                                        : 'Guerra Activa'}
                                    </span>
                                    <span className="text-xs font-extrabold text-white">
                                      {pair.playerA.username}
                                      {pair.playerA.clanName && (
                                        <span className="text-[10px] text-violet-300 ml-1">
                                          [{pair.playerA.clanName}]
                                        </span>
                                      )}
                                      {pair.playerA.isAllyOfCurrentPlayer && (
                                        <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[9px] text-emerald-300 uppercase">
                                          {lang === 'en' ? 'Ally' : 'Aliado'}
                                        </span>
                                      )}
                                    </span>
                                    <span className="text-xs font-black text-rose-400">VS</span>
                                    <span className="text-xs font-extrabold text-white">
                                      {pair.playerB.username}
                                      {pair.playerB.clanName && (
                                        <span className="text-[10px] text-violet-300 ml-1">
                                          [{pair.playerB.clanName}]
                                        </span>
                                      )}
                                      {pair.playerB.isAllyOfCurrentPlayer && (
                                        <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[9px] text-emerald-300 uppercase">
                                          {lang === 'en' ? 'Ally' : 'Aliado'}
                                        </span>
                                      )}
                                    </span>
                                  </div>

                                  {canHelpInOpenWar && enemyBase && pair.enemyOfAllyPlayerId && (
                                    <button
                                      type="button"
                                      data-testid={`war-allies-help-open-war-btn-${pair.pairKey}`}
                                      onClick={() => {
                                        if (world.warModeConfig?.enabled) {
                                          onAction('declare_war', {
                                            targetBaseId: enemyBase.id,
                                            targetPlayerId: pair.enemyOfAllyPlayerId,
                                          });
                                        } else {
                                          if (alreadyAtWarWithEnemy) {
                                            onAction('fleet_order', {
                                              order: 'attack_base',
                                              targetBaseId: enemyBase.id,
                                            });
                                          }
                                          if (onViewBaseLocation) {
                                            onViewBaseLocation(enemyBase.id, enemyBase.x, enemyBase.y);
                                          } else {
                                            onFocusCoords(enemyBase.x, enemyBase.y, 1.0);
                                          }
                                        }
                                        onClose();
                                      }}
                                      className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-emerald-400 to-teal-600 hover:from-emerald-300 hover:to-teal-500 border-t border-emerald-100 border-b-[3px] border-b-teal-950 text-slate-950 text-xs font-extrabold uppercase tracking-wide cursor-pointer whitespace-nowrap"
                                    >
                                      {lang === 'en'
                                        ? '⚔ Go to Battle & Help Ally'
                                        : '⚔ Ir a la Batalla y Ayudar'}
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Las alianzas se establecen exclusivamente perteneciendo a un mismo Clan */}

                  {/* Barra de Filtros: Todos, Miembros de la Alianza, Enemigos en Guerra y Estados Neutrales */}
                  <div
                    data-testid="war-allies-filter-bar"
                    className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDiplomacyFilter('all')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer border ${
                          diplomacyFilter === 'all'
                            ? 'bg-sky-600 text-white border-sky-400 shadow-sm'
                            : 'bg-slate-950/80 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        Todos ({allOtherPlayers.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiplomacyFilter('allies')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer border ${
                          diplomacyFilter === 'allies'
                            ? 'bg-emerald-600 text-white border-emerald-400 shadow-sm'
                            : 'bg-slate-950/80 text-emerald-300 hover:text-emerald-200 border-emerald-500/30 hover:border-emerald-500/60'
                        }`}
                      >
                        Miembros de la Alianza ({alliedPlayers.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiplomacyFilter('enemies')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer border ${
                          diplomacyFilter === 'enemies'
                            ? 'bg-rose-600 text-white border-rose-400 shadow-sm'
                            : 'bg-slate-950/80 text-rose-300 hover:text-rose-200 border-rose-500/30 hover:border-rose-500/60'
                        }`}
                      >
                        Enemigos en Guerra ({playersAtWar.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiplomacyFilter('neutral')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer border ${
                          diplomacyFilter === 'neutral'
                            ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-sm'
                            : 'bg-slate-950/80 text-slate-300 hover:text-white border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        Estados Neutrales ({neutralPlayers.length})
                      </button>
                    </div>
                  </div>

                  {(diplomacyFilter === 'all' ||
                    diplomacyFilter === 'enemies' ||
                    diplomacyFilter === 'allies') && (
                    <div
                      className={`grid grid-cols-1 ${
                        diplomacyFilter === 'all' ? 'lg:grid-cols-2' : ''
                      } gap-4`}
                    >
                      {/* Columna 1: Usuarios con los que estoy en Guerra */}
                      {(diplomacyFilter === 'all' || diplomacyFilter === 'enemies') && (
                        <div
                          data-testid="war-list-section"
                          className="p-4 rounded-xl bg-slate-900 border border-rose-500/45 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-rose-300 uppercase tracking-wide">
                              Usuarios con los que estoy en Guerra ({playersAtWar.length})
                            </h4>
                            <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-500/50 text-[10px] font-bold text-rose-200 uppercase">
                              Combate Activo
                            </span>
                          </div>

                      <div className="space-y-2.5 max-h-[34vh] overflow-y-auto pr-1">
                        {playersAtWar.map((enemy) => {
                          const enemyBase = world.bases.find((b) => b.id === enemy.baseId);
                          const iDeclared = (currentPlayer.declaredWarOnIds || []).includes(
                            enemy.id
                          );
                          const theyDeclared = (enemy.declaredWarOnIds || []).includes(
                            currentPlayer.id
                          );

                          return (
                            <div
                              key={enemy.id}
                              data-testid={`war-item-${enemy.id}`}
                              className="p-3 rounded-lg bg-rose-950/30 border border-rose-500/45 flex flex-wrap items-center justify-between gap-2.5"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-white text-xs">
                                    {enemy.username}
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold uppercase">
                                    {iDeclared && theyDeclared
                                      ? 'Guerra Mutua'
                                      : iDeclared
                                      ? 'Tú declaraste la guerra'
                                      : 'Te declaró la guerra'}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-300 font-mono-num mt-0.5">
                                  {enemyBase
                                    ? `Base: ${enemyBase.name} (Nv ${enemyBase.level}) · Sector (${enemyBase.x}, ${enemyBase.y})`
                                    : 'Sin Base Estelar'}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {enemyBase && !enemyBase.isDestroyed && (
                                  <button
                                    type="button"
                                    data-testid={`war-list-attack-btn-${enemy.id}`}
                                    onClick={() => {
                                      if (world.warModeConfig?.enabled) {
                                        onAction('declare_war', {
                                          targetBaseId: enemyBase.id,
                                          targetPlayerId: enemy.id,
                                        });
                                      } else {
                                        onAction('fleet_order', {
                                          order: 'attack_base',
                                          targetBaseId: enemyBase.id,
                                        });
                                        onFocusCoords(enemyBase.x, enemyBase.y, 0.95);
                                      }
                                      onClose();
                                    }}
                                    className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold whitespace-nowrap cursor-pointer"
                                  >
                                    Atacar
                                  </button>
                                )}
                                {enemyBase && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (onViewBaseLocation) {
                                        onViewBaseLocation(enemyBase.id, enemyBase.x, enemyBase.y);
                                      } else {
                                        onFocusCoords(enemyBase.x, enemyBase.y, 1.15);
                                      }
                                      onClose();
                                    }}
                                    className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold cursor-pointer"
                                  >
                                    Ver
                                  </button>
                                )}
                                {iDeclared && (
                                  <button
                                    type="button"
                                    data-testid={`suspend-war-btn-${enemy.id}`}
                                    onClick={() =>
                                      onAction('suspend_war', {
                                        targetPlayerId: enemy.id,
                                        targetBaseId: enemyBase?.id,
                                      })
                                    }
                                    className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold whitespace-nowrap cursor-pointer"
                                  >
                                    Suspender Guerra
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        {playersAtWar.length === 0 && (
                          <div className="py-6 text-center text-xs text-slate-400">
                            Actualmente no estás en guerra con ningún comandante. Selecciona cualquier base neutral/rival y presiona «Atacar» arriba en el centro para declarar la guerra.
                          </div>
                        )}
                      </div>
                    </div>
                      )}

                      {/* Columna 2: Usuarios con los que soy Aliado */}
                      {(diplomacyFilter === 'all' || diplomacyFilter === 'allies') && (
                        <div
                          data-testid="allies-list-section"
                          className="p-4 rounded-xl bg-slate-900 border border-emerald-500/45 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-emerald-300 uppercase tracking-wide">
                              Usuarios con los que soy Aliado ({alliedPlayers.length})
                            </h4>
                            <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/50 text-[10px] font-bold text-emerald-200 uppercase">
                              Pacto de No Agresión
                            </span>
                          </div>

                          <div className="space-y-2.5 max-h-[34vh] overflow-y-auto pr-1">
                            {alliedPlayers.map((ally) => {
                              const allyBase = world.bases.find((b) => b.id === ally.baseId);
                              return (
                                <div
                                  key={ally.id}
                                  data-testid={`ally-item-${ally.id}`}
                                  className="p-3 rounded-lg bg-emerald-950/25 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-2.5"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-white text-xs">
                                        {ally.username}
                                      </span>
                                      <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-slate-950 text-[10px] font-extrabold uppercase">
                                        Aliado
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-slate-300 font-mono-num mt-0.5">
                                      {allyBase
                                        ? `Base: ${allyBase.name} (Nv ${allyBase.level}) · Sector (${allyBase.x}, ${allyBase.y})`
                                        : 'Sin Base Estelar'}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {allyBase && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (onViewBaseLocation) {
                                            onViewBaseLocation(allyBase.id, allyBase.x, allyBase.y);
                                          } else {
                                            onFocusCoords(allyBase.x, allyBase.y, 1.15);
                                          }
                                          onClose();
                                        }}
                                        className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold cursor-pointer"
                                      >
                                        Ver
                                      </button>
                                    )}
                                    <span className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold whitespace-nowrap">
                                      🛡 Aliado de Clan
                                    </span>
                                  </div>
                                </div>
                              );
                            })}

                            {alliedPlayers.length === 0 && (
                              <div className="py-6 text-center text-xs text-slate-400">
                                No tienes aliados de Clan activos en este momento. Únete o crea un Clan en la sección Clanes para tener aliados.
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Directorio Completo de Todos los Usuarios Neutrales sin Excepción para Declarar Guerra */}
                  {(diplomacyFilter === 'all' || diplomacyFilter === 'neutral') && (
                    <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
                      <h4 className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                        Todos los Comandantes del Sector ({neutralPlayers.length} Neutrales · Todos los Usuarios sin Excepción)
                      </h4>
                      <div
                        data-testid="war-allies-all-neutral-users"
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[38vh] overflow-y-auto pr-1"
                      >
                        {neutralPlayers.map((neutral) => {
                          const nBase = world.bases.find((b) => b.id === neutral.baseId);
                          const minDist = nBase
                            ? Math.round(
                                getMinWarDeclarationDistanceFromBase(nBase.level)
                                  .minCenterDistance
                              )
                            : 4633;
                          const neutralClan = (world.clans || []).find(
                            (c) =>
                              (neutral.clanId && c.id === neutral.clanId) ||
                              (Array.isArray(c.memberIds) && c.memberIds.includes(neutral.id))
                          );
                          return (
                            <div
                              key={neutral.id}
                              data-testid={`neutral-user-item-${neutral.id}`}
                              className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white truncate">
                                  {neutral.username}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate font-mono-num">
                                  {nBase
                                    ? `${nBase.name} · Dist mín guerra: ${minDist}u`
                                    : 'Sin Base'}
                                </div>
                                {neutralClan && (
                                  <div className="text-[10px] font-bold text-violet-300 truncate">
                                    🛡 Clan: {neutralClan.name}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {nBase && (
                                  <button
                                    type="button"
                                    data-testid={`declare-war-btn-${neutral.id}`}
                                    onClick={() => {
                                      onAction('declare_war', {
                                        targetBaseId: nBase.id,
                                        targetPlayerId: neutral.id,
                                      });
                                      if (world.warModeConfig?.enabled) {
                                        onClose();
                                      }
                                    }}
                                    className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-extrabold cursor-pointer"
                                  >
                                    Atacar
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

          {/* TAB 9: VENTANA DE MENSAJERÍA / EMAIL DENTRO DEL JUEGO */}
          {activeTab === 'messages' &&
            (() => {
              const myMessages = (world.messages || [])
                .filter((m) => m.recipientId === currentPlayer.id)
                .slice()
                .sort((a, b) => b.timestamp - a.timestamp)
                .slice(0, MAX_INBOX_MESSAGES);

              const activeMessage =
                myMessages.find((m) => m.id === selectedMessageId) || myMessages[0] || null;

              const otherPlayers = Object.values(world.players).filter(
                (p) => p.id !== currentPlayer.id
              );

              return (
                <div data-testid="messages-drawer-section" className="space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Bandeja de Entrada (5 columnas) */}
                    <div className="lg:col-span-5 p-4 rounded-xl bg-slate-900 border border-sky-500/40 flex flex-col gap-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                            Bandeja de Entrada ({myMessages.length}/{MAX_INBOX_MESSAGES})
                          </h3>
                          <p className="text-[11px] text-slate-400">
                            Límite de hasta {MAX_INBOX_MESSAGES} mensajes (al superar {MAX_INBOX_MESSAGES} se borra el más viejo).
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {myMessages.some((m) => !m.read) && (
                            <button
                              type="button"
                              onClick={() => onAction('mark_message_read', { all: true })}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-sky-300 cursor-pointer"
                            >
                              Leídos
                            </button>
                          )}
                          {myMessages.length > 0 && (
                            <button
                              type="button"
                              data-testid="delete-all-messages-btn"
                              onClick={() => {
                                setSelectedMessageId(null);
                                onAction('delete_all_messages', {});
                              }}
                              className="px-2 py-1 rounded bg-rose-950/90 hover:bg-rose-800 border border-rose-500/40 text-[11px] font-bold text-rose-200 cursor-pointer"
                            >
                              Borrar Todos
                            </button>
                          )}
                        </div>
                      </div>

                      <div
                        data-testid="messages-inbox-list"
                        className="space-y-2 max-h-[38vh] overflow-y-auto pr-1"
                      >
                        {myMessages.map((msg, idx) => {
                          const isSelected = activeMessage?.id === msg.id;
                          const isWar = msg.category === 'war_declared';
                          const isPirate = msg.category === 'pirate_alert';
                          const isAllianceReq = msg.category === 'alliance_request';
                          const isSuspended = msg.category === 'war_suspended';
                          const formattedTime = new Date(msg.timestamp).toLocaleString('es-ES', {
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          });
                          return (
                            <div
                              key={msg.id}
                              data-testid={`message-inbox-item-${idx}`}
                              onClick={() => {
                                setSelectedMessageId(msg.id);
                                if (!msg.read || !msg.alertDismissed) {
                                  onAction('mark_message_read', { messageId: msg.id });
                                }
                              }}
                              className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-sky-950/80 border-sky-400 shadow-md'
                                  : !msg.read
                                  ? 'bg-slate-950 border-rose-500/60'
                                  : 'bg-slate-950/75 hover:bg-slate-900 border-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                                    isWar || isPirate
                                      ? 'bg-rose-600 text-white'
                                      : isAllianceReq
                                      ? 'bg-emerald-500 text-slate-950'
                                      : isSuspended
                                      ? 'bg-amber-500 text-slate-950'
                                      : 'bg-sky-600 text-white'
                                  }`}
                                >
                                  {isWar
                                    ? 'GUERRA'
                                    : isPirate
                                    ? 'ALERTA PIRATA'
                                    : isAllianceReq
                                    ? 'PROPUESTA ALIANZA'
                                    : isSuspended
                                    ? 'PAZ / SUSPENSIÓN'
                                    : 'MENSAJE'}
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] text-slate-400 font-mono-num">
                                    {formattedTime} {!msg.read ? '· NUEVO' : ''}
                                  </span>
                                  <button
                                    type="button"
                                    data-testid={`delete-message-btn-${idx}`}
                                    title="Borrar este mensaje"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (selectedMessageId === msg.id) {
                                        setSelectedMessageId(null);
                                      }
                                      onAction('delete_message', { messageId: msg.id });
                                    }}
                                    className="px-1.5 py-0.5 rounded bg-rose-950/80 hover:bg-rose-700 border border-rose-500/40 text-[10px] font-bold text-rose-200 cursor-pointer"
                                  >
                                    Borrar
                                  </button>
                                </div>
                              </div>
                              <div className="text-xs font-bold text-white truncate mt-1">
                                {msg.subject}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                De: {msg.senderName}
                              </div>
                            </div>
                          );
                        })}

                        {myMessages.length === 0 && (
                          <div className="py-8 text-center text-xs text-slate-400">
                            No tienes mensajes en tu bandeja de entrada.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Visor de Mensaje Abierto + Enviar Mensaje (7 columnas) */}
                    <div className="lg:col-span-7 flex flex-col gap-3">
                      <div
                        data-testid="message-reader-pane"
                        className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 flex-1"
                      >
                        {activeMessage ? (
                          <>
                            <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-slate-800">
                              <div>
                                <div className="text-[11px] font-semibold text-sky-400 uppercase">
                                  Remitente: {activeMessage.senderName}
                                </div>
                                <h4
                                  data-testid="opened-message-subject"
                                  className="text-base font-bold text-white mt-0.5"
                                >
                                  {activeMessage.subject}
                                </h4>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-400 font-mono-num">
                                  {new Date(activeMessage.timestamp).toLocaleString('es-ES')}
                                </span>
                                <button
                                  type="button"
                                  data-testid="delete-opened-message-btn"
                                  onClick={() => {
                                    const idToDelete = activeMessage.id;
                                    setSelectedMessageId(null);
                                    onAction('delete_message', { messageId: idToDelete });
                                  }}
                                  className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                                >
                                  Borrar Mensaje
                                </button>
                              </div>
                            </div>

                            <p
                              data-testid="opened-message-body"
                              className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap"
                            >
                              {activeMessage.body}
                            </p>

                            {/* Las alianzas se establecen exclusivamente mediante Clanes */}

                            {typeof activeMessage.relatedBaseX === 'number' &&
                              typeof activeMessage.relatedBaseY === 'number' && (
                                <div className="pt-2 flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                                  <span className="text-xs text-slate-300 font-mono-num">
                                    Base relacionada: {activeMessage.relatedBaseName || 'Base Estelar'} (
                                    {activeMessage.relatedBaseX}, {activeMessage.relatedBaseY})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (onViewBaseLocation) {
                                        onViewBaseLocation(
                                          activeMessage.relatedBaseId || null,
                                          activeMessage.relatedBaseX!,
                                          activeMessage.relatedBaseY!
                                        );
                                      } else {
                                        onFocusCoords(
                                          activeMessage.relatedBaseX!,
                                          activeMessage.relatedBaseY!,
                                          1.15
                                        );
                                      }
                                      onClose();
                                    }}
                                    className="px-3 py-1 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                                  >
                                    Ver Base
                                  </button>
                                </div>
                              )}
                          </>
                        ) : (
                          <div className="py-10 text-center text-xs text-slate-400">
                            Selecciona un mensaje de la bandeja de entrada para visualizarlo.
                          </div>
                        )}
                      </div>

                      {/* Redactar / Enviar Correo o Mensaje a otro Jugador */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const recipientToUse =
                            composeRecipientId || otherPlayers[0]?.id || '';
                          if (!recipientToUse || !composeBody.trim()) return;
                          onAction('send_message', {
                            recipientId: recipientToUse,
                            subject: composeSubject.trim() || 'Comunicado Diplomático',
                            body: composeBody.trim(),
                          });
                          setComposeSubject('');
                          setComposeBody('');
                        }}
                        className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5"
                      >
                        <div className="text-xs font-bold text-sky-300 uppercase tracking-wide">
                          Enviar Mensaje / Email a otro Comandante
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <select
                            aria-label="Seleccionar destinatario"
                            value={composeRecipientId || otherPlayers[0]?.id || ''}
                            onChange={(e) => setComposeRecipientId(e.target.value)}
                            className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                          >
                            {otherPlayers.map((p) => (
                              <option key={p.id} value={p.id}>
                                Para: {p.username}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={composeSubject}
                            onChange={(e) => setComposeSubject(e.target.value)}
                            placeholder="Asunto del mensaje..."
                            className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={composeBody}
                            onChange={(e) => setComposeBody(e.target.value)}
                            placeholder="Escribe tu mensaje aquí..."
                            className="flex-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white"
                          />
                          <button
                            type="submit"
                            className="px-3.5 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                          >
                            Enviar
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              );
            })()}

          {/* TAB 10: RANKING DE JUGADORES (RANKING DE ZONA CON PREMIOS BLESS 2 + RANKING UNIVERSAL DE TODAS LAS ZONAS) */}
          {activeTab === 'ranking' &&
            (() => {
              const playerRankKey: Exclude<RankingCategoryTab, 'clans'> =
                rankingSectionTab === 'clans' ? 'battles' : rankingSectionTab;
              const zoneRankings = buildGalaxyPlayerRankings({
                players: world.players,
                bases: world.bases,
                ships: world.ships,
                zoneIdFilter: effectiveZoneId,
              });
              const universalRankings =
                world.universalRankings &&
                Array.isArray(world.universalRankings[playerRankKey])
                  ? world.universalRankings
                  : buildGalaxyPlayerRankings({
                      players: world.players,
                      bases: world.bases,
                      ships: world.ships,
                      zoneIdFilter: null,
                    });
              const activeList =
                rankingScope === 'universal'
                  ? universalRankings[playerRankKey] || []
                  : zoneRankings[playerRankKey] || [];

              const clanRankingsForZone = buildZoneClanRankings({
                clans: world.clans,
                players: world.players,
                bases: world.bases,
                ships: world.ships,
                zoneIdFilter: rankingScope === 'universal' ? null : effectiveZoneId,
              });

              const tabs: Array<{
                id: RankingCategoryTab;
                labelEs: string;
                labelEn: string;
                unitEs: string;
                unitEn: string;
              }> = [
                {
                  id: 'battles',
                  labelEs: 'Batallas',
                  labelEn: 'Battles',
                  unitEs: 'pts',
                  unitEn: 'pts',
                },
                {
                  id: 'blocks',
                  labelEs: 'Cantidad de Block',
                  labelEn: 'Block Amount',
                  unitEs: 'Block',
                  unitEn: 'Block',
                },
                {
                  id: 'crystals',
                  labelEs: 'Cantidad de Crystal',
                  labelEn: 'Crystal Amount',
                  unitEs: 'Crystal',
                  unitEn: 'Crystal',
                },
                {
                  id: 'warships',
                  labelEs: 'Cantidad de naves de batalla',
                  labelEn: 'Warship Count',
                  unitEs: 'Naves',
                  unitEn: 'Warships',
                },
                {
                  id: 'destroyed_units',
                  labelEs: 'Naves y defensas destruidas',
                  labelEn: 'Destroyed Ships & Defenses',
                  unitEs: 'Destruidas',
                  unitEn: 'Destroyed',
                },
                {
                  id: 'clans',
                  labelEs: 'Ranking por Clanes',
                  labelEn: 'Clan Ranking',
                  unitEs: 'pts Clan',
                  unitEn: 'Clan pts',
                },
              ];

              const currentTabSpec = tabs.find((t) => t.id === rankingSectionTab) || tabs[0];

              const renderClanRankingSection = () => (
                <div
                  data-testid="ranking-clans-section"
                  className="rounded-xl bg-slate-950/95 border border-emerald-500/40 p-3.5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-extrabold text-emerald-300 uppercase tracking-wide flex items-center gap-2">
                        <span>🛡️ {lang === 'en' ? `Clan Ranking (Zone ${effectiveZoneId})` : `Ranking por Clanes (Zona ${effectiveZoneId})`}</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[10.5px] font-mono-num text-emerald-200">
                          {(() => {
                            const clanRew = getEffectiveBless2ClanRankingRewardsByPlace();
                            return lang === 'en'
                              ? `Bless 2 Top 3: ${clanRew[0]} / ${clanRew[1]} / ${clanRew[2]} BLOCK`
                              : `Premio Bless 2 Top 3: 1º ${clanRew[0]} · 2º ${clanRew[1]} · 3º ${clanRew[2]} BLOCK`;
                          })()}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1">
                        {(() => {
                          const clanRew = getEffectiveBless2ClanRankingRewardsByPlace();
                          return lang === 'en'
                            ? `Each clan earns the sum of Battle Points gained by all its members after forming the clan, plus +${CLAN_DESTROYED_UNITS_TOP7_BONUS_POINTS[0]} to +${CLAN_DESTROYED_UNITS_TOP7_BONUS_POINTS[6]} bonus points for members ranked #1–#7 in Zone Destroyed Ships & Defenses. When Bless 2 appears, 1st (${clanRew[0]} Block), 2nd (${clanRew[1]} Block) and 3rd (${clanRew[2]} Block) clans automatically distribute their Block equitably according to each member's position in the clan (including the creator).`
                            : `Cada clan suma los Puntos de Batalla que ganen todos sus integrantes después de formar el clan + entre ${CLAN_DESTROYED_UNITS_TOP7_BONUS_POINTS[0]} y ${CLAN_DESTROYED_UNITS_TOP7_BONUS_POINTS[6]} puntos por integrantes ubicados entre las posiciones 1 y 7 de Naves y Defensas Destruidas de la zona (1º +10 pts ... 7º +1 pt). Cuando Bless 2 aparece, premia al 1er (${clanRew[0]} Block), 2do (${clanRew[1]} Block) y 3er lugar (${clanRew[2]} Block), distribuidos automáticamente y equitativamente de acuerdo a la posición de cada miembro en el clan incluyendo al creador.`;
                        })()}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-[11px] font-mono-num text-emerald-300 shrink-0">
                      {lang === 'en'
                        ? `Clans: ${clanRankingsForZone.length}`
                        : `Clanes: ${clanRankingsForZone.length}`}
                    </span>
                  </div>

                  {clanRankingsForZone.length === 0 ? (
                    <div className="py-5 text-center text-xs text-slate-400 bg-slate-900/60 rounded-lg border border-slate-800">
                      {lang === 'en'
                        ? `No clans formed yet in Zone ${effectiveZoneId}. Form a clan in [3] Alliances & Clans to compete for Bless 2 Clan rewards!`
                        : `Aún no hay clanes formados en la Zona ${effectiveZoneId}. ¡Forma un clan en [3] Alianzas y Clanes para competir por las recompensas de Bless 2!`}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {clanRankingsForZone.map((clanEntry) => {
                        const isMyClan =
                          currentPlayer.clanId === clanEntry.clanId ||
                          clanEntry.members.some((m) => m.playerId === currentPlayer.id);
                        const rankBadgeColor =
                          clanEntry.rank === 1
                            ? 'bg-amber-400 text-slate-950 border-amber-200'
                            : clanEntry.rank === 2
                            ? 'bg-slate-300 text-slate-950 border-white'
                            : clanEntry.rank === 3
                            ? 'bg-amber-700 text-amber-100 border-amber-500'
                            : 'bg-slate-800 text-slate-300 border-slate-700';

                        return (
                          <div
                            key={`clan-rank-${clanEntry.clanId}`}
                            data-testid={`clan-ranking-row-${clanEntry.clanId}`}
                            className={`rounded-xl border p-3 transition-all ${
                              isMyClan
                                ? 'bg-emerald-950/35 border-emerald-400/60'
                                : 'bg-slate-900/75 border-slate-800'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-7 h-7 rounded-lg border font-mono-num font-extrabold text-xs flex items-center justify-center shrink-0 ${rankBadgeColor}`}
                                >
                                  #{clanEntry.rank}
                                </span>
                                <div className="min-w-0">
                                  <div className="font-extrabold text-white text-xs sm:text-sm flex flex-wrap items-center gap-1.5">
                                    <span>🛡️ {clanEntry.clanName}</span>
                                    <span className="px-1.5 py-0.5 rounded bg-indigo-950 border border-indigo-400/50 text-[10px] font-mono-num text-indigo-200">
                                      Z{clanEntry.zoneId}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono-num text-slate-300">
                                      {clanEntry.memberCount}/{MAX_PLAYERS_PER_CLAN}{' '}
                                      {lang === 'en' ? 'members' : 'integrantes'}
                                    </span>
                                    {isMyClan && (
                                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[10px] text-emerald-300 font-bold">
                                        {lang === 'en' ? 'YOUR CLAN' : 'TU CLAN'}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                                    <span>
                                      {lang === 'en' ? 'Creator/Owner:' : 'Creador/Dueño:'}{' '}
                                      <strong className="text-slate-200">{clanEntry.ownerName}</strong>
                                    </span>
                                    <span>·</span>
                                    <span className="text-sky-300 font-mono-num">
                                      {lang === 'en' ? 'Post-Clan Battle Pts:' : 'Pts Batalla (post-clan):'}{' '}
                                      <strong>+{clanEntry.postFormationBattlePointsSum}</strong>
                                    </span>
                                    <span>·</span>
                                    <span className="text-amber-300 font-mono-num">
                                      {lang === 'en' ? 'Top 1–7 Destroyed Bonus:' : 'Bono Top 1–7 Destruidas:'}{' '}
                                      <strong>+{clanEntry.destroyedUnitsRankBonusSum}</strong>
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2.5 shrink-0">
                                {clanEntry.bless2PotentialClanRewardBlocks > 0 && (
                                  <div className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/50 text-right">
                                    <div className="text-[10px] uppercase font-bold text-amber-200">
                                      {lang === 'en'
                                        ? `Bless 2 #${clanEntry.rank} Prize`
                                        : `Premio Bless 2 #${clanEntry.rank}`}
                                    </div>
                                    <div className="font-mono-num font-extrabold text-xs text-amber-300">
                                      +{clanEntry.bless2PotentialClanRewardBlocks} BLOCK
                                    </div>
                                  </div>
                                )}
                                <div className="px-3 py-1 rounded-lg bg-slate-950 border border-emerald-500/40 text-right">
                                  <div className="text-[10px] uppercase font-bold text-slate-400">
                                    {lang === 'en' ? 'Clan Score' : 'Puntos del Clan'}
                                  </div>
                                  <div className="font-mono-num font-extrabold text-sm text-emerald-300">
                                    {clanEntry.totalClanPoints.toLocaleString()} pts
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Posición de cada integrante dentro del clan y distribución equitativa de Block */}
                            <div className="mt-2.5 pt-2 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-1.5">
                              {clanEntry.members.map((member) => {
                                const isMeMember = member.playerId === currentPlayer.id;
                                return (
                                  <div
                                    key={`${clanEntry.clanId}-member-${member.playerId}`}
                                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] flex flex-col justify-between ${
                                      isMeMember
                                        ? 'bg-sky-950/60 border-sky-400/50 text-sky-100'
                                        : 'bg-slate-950/80 border-slate-800 text-slate-300'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="font-bold truncate text-white">
                                        #{member.positionInClan} {member.username}
                                      </span>
                                      {member.isOwner && (
                                        <span className="px-1 py-0.2 rounded bg-amber-500/20 border border-amber-400/40 text-[9.5px] text-amber-300 font-bold shrink-0">
                                          {lang === 'en' ? 'Creator' : 'Creador'}
                                        </span>
                                      )}
                                    </div>
                                    <div className="mt-1 flex items-center justify-between gap-1 text-[10px] font-mono-num text-slate-400">
                                      <span>
                                        {member.memberTotalPoints} pts ({member.postClanBattlePoints}B
                                        {member.destroyedUnitsBonusPoints > 0
                                          ? ` +${member.destroyedUnitsBonusPoints}D#${member.destroyedUnitsZoneRank}`
                                          : ''}
                                        )
                                      </span>
                                      {member.estimatedBless2ShareBlocks > 0 && (
                                        <span className="text-emerald-300 font-bold">
                                          +{member.estimatedBless2ShareBlocks} BLOCK
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );

              return (
                <div data-testid="ranking-drawer-section" className="space-y-3.5">
                  {/* Selector de Ámbito: Ranking de tu Zona (Premios Bless 2) vs Ranking Universal (Todas las Zonas) */}
                  <div
                    data-testid="ranking-scope-switcher"
                    className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-slate-950 border border-indigo-500/40"
                  >
                    <button
                      type="button"
                      data-testid="ranking-scope-zone-btn"
                      onClick={() => setRankingScope('zone')}
                      className={`px-3 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer border-b-2 ${
                        rankingScope === 'zone'
                          ? 'bg-gradient-to-b from-sky-400 to-sky-600 text-slate-950 border-sky-900 shadow-md'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-950'
                      }`}
                    >
                      {lang === 'en'
                        ? `🛸 Zone ${effectiveZoneId} Ranking (Bless 2 Rewards)`
                        : `🛸 Ranking Zona ${effectiveZoneId} (Premios Bless 2)`}
                    </button>
                    <button
                      type="button"
                      data-testid="ranking-scope-universal-btn"
                      onClick={() => setRankingScope('universal')}
                      className={`px-3 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer border-b-2 ${
                        rankingScope === 'universal'
                          ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 text-slate-950 border-amber-900 shadow-md'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-950'
                      }`}
                    >
                      {lang === 'en'
                        ? `🌌 Universal Ranking (All ${GALAXY_ZONE_COUNT} Zones)`
                        : `🌌 Ranking Universal (Todas las ${GALAXY_ZONE_COUNT} Zonas)`}
                    </button>
                  </div>

                  {/* Pestañas de Categoría una al lado de otra */}
                  <div
                    data-testid="ranking-tabs-row"
                    className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 p-1.5 rounded-xl bg-slate-950 border border-sky-500/35"
                  >
                    {tabs.map((tab) => {
                      const isSelected = rankingSectionTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          data-testid={`ranking-tab-${tab.id}`}
                          onClick={() => setRankingSectionTab(tab.id)}
                          className={`px-3 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer border-b-2 text-center ${
                            isSelected
                              ? 'bg-gradient-to-b from-amber-400 to-amber-600 text-slate-950 border-amber-900 shadow-md'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-950'
                          }`}
                        >
                          {lang === 'en' ? tab.labelEn : tab.labelEs}
                        </button>
                      );
                    })}
                  </div>

                  {rankingSectionTab === 'clans' ? (
                    renderClanRankingSection()
                  ) : (
                    <>
                      {/* Descripción de la pestaña activa */}
                      <div className="px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          {rankingScope === 'universal' && (
                            <span className="inline-block mr-2 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 font-bold text-[10.5px]">
                              {lang === 'en' ? 'UNIVERSAL (8 ZONES)' : 'UNIVERSAL (8 ZONAS)'}
                            </span>
                          )}
                          {rankingScope === 'zone' && (
                            <span className="inline-block mr-2 px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-sky-200 font-bold text-[10.5px]">
                              {lang === 'en'
                                ? `ZONE ${effectiveZoneId} · BLESS 2 TOP 7`
                                : `ZONA ${effectiveZoneId} · BLESS 2 TOP 7`}
                            </span>
                          )}
                          {rankingSectionTab === 'battles' &&
                            (lang === 'en'
                              ? 'Battle Score (Rewarded by Bless 2 per zone every 24h): 1st +10 pts, 2nd +7 pts, 3rd +5 pts, 4th +3 pts, others +1 pt. Solo base destruction +20 pts.'
                              : 'Puntuación de Batallas (Premiada por Bless 2 en cada zona cada 24h): 1º +10 pts, 2º +7 pts, 3º +5 pts, 4º +3 pts y demás +1 pt. Destrucción en solitario +20 pts.')}
                          {rankingSectionTab === 'blocks' &&
                            (lang === 'en'
                              ? 'Players with an active Star Base ranked by total Block (Rewarded by Bless 2 per zone every 24h).'
                              : 'Jugadores con Base Estelar clasificados por su Cantidad de Block (Premiada por Bless 2 en cada zona cada 24h).')}
                          {rankingSectionTab === 'crystals' &&
                            (lang === 'en'
                              ? 'Players with an active Star Base ranked by total Energy Crystal.'
                              : 'Jugadores con Base Estelar clasificados por su Cantidad de Crystal.')}
                          {rankingSectionTab === 'warships' &&
                            (lang === 'en'
                              ? 'Players with an active Star Base ranked by active Warships (Rewarded by Bless 2 per zone every 24h).'
                              : 'Jugadores con Base Estelar clasificados por su Cantidad de naves de batalla (Premiada por Bless 2 en cada zona cada 24h).')}
                          {rankingSectionTab === 'destroyed_units' &&
                            (lang === 'en'
                              ? 'Players with an active Star Base ranked by Destroyed Ships & Defenses (Rewarded by Bless 2 per zone every 24h: Top 1–7 receive 15, 12, 10, 7, 5, 3, and 1 BLOCK; clan members in Top 1–7 also add +10 to +1 pts to their Clan).'
                              : 'Jugadores con Base Estelar clasificados por Naves y defensas destruidas (Premiada por Bless 2 en cada zona cada 24h: puestos 1º al 7º reciben 15, 12, 10, 7, 5, 3 y 1 BLOCK, y suman entre +10 y +1 punto a su Clan).')}
                        </div>
                        <span className="px-2.5 py-0.5 rounded bg-sky-950 border border-sky-500/40 text-[11px] font-mono-num text-sky-300 shrink-0">
                          {lang === 'en'
                            ? `Commanders: ${activeList.length}`
                            : `Comandantes: ${activeList.length}`}
                        </span>
                      </div>

                      {/* Lista debajo de las pestañas con los usuarios y sus puntuaciones */}
                      <div
                        data-testid={`ranking-list-${rankingSectionTab}`}
                        className="rounded-xl bg-slate-950/90 border border-slate-800 divide-y divide-slate-800/80 max-h-[30vh] overflow-y-auto"
                      >
                        {activeList.length === 0 ? (
                          <div className="py-8 text-center text-xs text-slate-400">
                            {lang === 'en'
                              ? 'No players with a Star Base found in this ranking.'
                              : 'No hay jugadores con Base Estelar registrados en esta lista.'}
                          </div>
                        ) : (
                          activeList.map((entry, idx) => {
                            const rankPos = idx + 1;
                            const isMe = entry.playerId === currentPlayer.id;
                            const badgeColor =
                              rankPos === 1
                                ? 'bg-amber-400 text-slate-950 border-amber-200'
                                : rankPos === 2
                                ? 'bg-slate-300 text-slate-950 border-white'
                                : rankPos === 3
                                ? 'bg-amber-700 text-amber-100 border-amber-500'
                                : 'bg-slate-800 text-slate-300 border-slate-700';

                            return (
                              <div
                                key={`${rankingScope}-${entry.playerId}`}
                                data-testid={`ranking-row-${entry.playerId}`}
                                className={`flex items-center justify-between gap-3 px-4 py-2.5 text-xs ${
                                  isMe ? 'bg-sky-950/45' : 'hover:bg-slate-900/60'
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className={`w-7 h-7 rounded-lg border font-mono-num font-extrabold text-xs flex items-center justify-center shrink-0 ${badgeColor}`}
                                  >
                                    #{rankPos}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="font-bold text-white truncate flex items-center gap-1.5">
                                      <span>{entry.username}</span>
                                      {typeof entry.zoneId === 'number' && (
                                        <span className="px-1.5 py-0.2 rounded bg-indigo-950 border border-indigo-400/50 text-[10px] font-mono-num text-indigo-200">
                                          Z{entry.zoneId}
                                        </span>
                                      )}
                                      {isMe && (
                                        <span className="px-1.5 py-0.2 rounded bg-sky-500/20 border border-sky-400/40 text-[10px] text-sky-300">
                                          {lang === 'en' ? 'YOU' : 'TÚ'}
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-slate-400 truncate">
                                      {entry.baseName} · {lang === 'en' ? 'Lv.' : 'Nv.'}
                                      {entry.baseLevel}
                                    </div>
                                  </div>
                                </div>

                                <div className="font-mono-num font-extrabold text-sm text-amber-300 shrink-0">
                                  {entry.score.toLocaleString()}{' '}
                                  <span className="text-xs text-slate-400 font-semibold">
                                    {lang === 'en' ? currentTabSpec.unitEn : currentTabSpec.unitEs}
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* Sección de Ranking por Clanes siempre visible debajo en el Ranking */}
                      {renderClanRankingSection()}
                    </>
                  )}
                </div>
              );
            })()}

          {/* TAB 11: SALA DE COMERCIO ("COMERCIO" — NAVES, DEFENSAS Y VENTAS DE CRYSTAL POR BLOCK + GRÁFICO E HISTORIAL HASTA 40 TRANSACCIONES) */}
          {activeTab === 'comercio' &&
            (() => {
              const allOrders: GalaxyMarketOrder[] = Array.isArray(world.marketOrders)
                ? world.marketOrders
                : [];
              const allHistory: GalaxyMarketTransaction[] = Array.isArray(world.marketHistory)
                ? world.marketHistory
                : [];

              const sellableShips = myShips.filter(
                (s) =>
                  s.energy > 0 &&
                  !s.isPirate &&
                  !s.isTitanus &&
                  !s.isBlessCarrier &&
                  !s.isBless2Carrier &&
                  !s.upgradeCompletesAt &&
                  !s.blessProtectedTransit
              );
              const sellableDefenses =
                myBase && !myBase.isDestroyed && Array.isArray(myBase.defenses)
                  ? myBase.defenses.filter((d) => d.energy > 0 && !d.upgradeCompletesAt)
                  : [];

              const effectiveShipId =
                sellableShips.some((s) => s.id === marketSelectedShipId)
                  ? marketSelectedShipId
                  : sellableShips[0]?.id || '';
              const selectedShipToSell =
                sellableShips.find((s) => s.id === effectiveShipId) || null;

              const effectiveDefenseId =
                sellableDefenses.some((d) => d.id === marketSelectedDefenseId)
                  ? marketSelectedDefenseId
                  : sellableDefenses[0]?.id || '';
              const selectedDefenseToSell =
                sellableDefenses.find((d) => d.id === effectiveDefenseId) || null;

              const rawSegmentOrders = sortMarketOrdersByCheapestFirst(
                allOrders.filter((o) => o.segmentCase === marketSegmentTab)
              );
              const activeSegmentOrders = filterMarketOrdersForView(rawSegmentOrders, {
                categoryView: marketCategoryFilter,
                shipTypeFilter:
                  marketSegmentTab === 'ships_defenses' ? marketShipTypeFilter : 'all',
                defenseTypeFilter:
                  marketSegmentTab === 'ships_defenses' ? marketDefenseTypeFilter : 'all',
              });

              const playerBaseLevelForCap = myBase?.level || 1;
              const playerBaseCaps = getBaseCapacities(playerBaseLevelForCap);
              const myQueuedShipsForCap = Array.isArray(myBase?.shipBuildQueue)
                ? myBase.shipBuildQueue
                : [];
              const myPendingBlessForCap = Array.isArray(world.blessState?.pendingDispatches)
                ? world.blessState.pendingDispatches.filter(
                    (d) => d.buyerPlayerId === currentPlayer.id
                  )
                : [];
              const myOutboundCouriersForCap = Array.isArray(world.blessState?.couriers)
                ? world.blessState.couriers.filter(
                    (c) => c.buyerPlayerId === currentPlayer.id && c.phase === 'outbound'
                  )
                : [];
              const myTotalHarvestersForCap =
                myShips.filter((s) => SHIP_CATALOG[s.typeId]?.isHarvester).length +
                myQueuedShipsForCap.filter((q) => SHIP_CATALOG[q.typeId]?.isHarvester).length +
                myPendingBlessForCap.filter(
                  (d) =>
                    d.reward.kind === 'ship' &&
                    d.reward.shipTypeId &&
                    SHIP_CATALOG[d.reward.shipTypeId]?.isHarvester
                ).length;
              const myTotalWarshipsForCap =
                myShips.filter((s) => !SHIP_CATALOG[s.typeId]?.isHarvester).length +
                myQueuedShipsForCap.filter((q) => !SHIP_CATALOG[q.typeId]?.isHarvester).length +
                myPendingBlessForCap.filter(
                  (d) =>
                    d.reward.kind === 'ship' &&
                    (!d.reward.shipTypeId || !SHIP_CATALOG[d.reward.shipTypeId]?.isHarvester)
                ).length;
              const myTotalDefensesForCap =
                (Array.isArray(myBase?.defenses) ? myBase.defenses.length : 0) +
                (Array.isArray(myBase?.defenseBuildQueue) ? myBase.defenseBuildQueue.length : 0) +
                myPendingBlessForCap.filter((d) => d.reward.kind === 'defense').length +
                myOutboundCouriersForCap.length;

              const clampedOrderScalePct =
                clampMarketOrderViewScalePercent(marketOrderScalePercent);
              const orderScaleRatio = clampedOrderScalePct / 100; // 0.40 (-60%) hasta 1.00 (100% tamaño actual)
              const orderSizeReductionPct = 100 - clampedOrderScalePct;
              const isCompactOrderGrid = clampedOrderScalePct <= 65;

              const parsedCrystalSellAmount = Math.max(
                0,
                Math.floor(Number(marketCrystalAmountInput) || 0)
              );
              const parsedCrystalUnitPrice = Math.max(
                0,
                Number(marketCrystalUnitPriceInput) || 0
              );
              const expectedTotalBlocksFromCrystalSale = calculateCrystalOrderTotalBlocks(
                parsedCrystalSellAmount,
                parsedCrystalUnitPrice
              );
              const isCrystalOrderValidForPublish =
                parsedCrystalSellAmount >= MIN_MARKET_CRYSTAL_ORDER_AMOUNT &&
                parsedCrystalSellAmount <= Math.floor(currentPlayer.crystals) &&
                parsedCrystalUnitPrice > 0 &&
                expectedTotalBlocksFromCrystalSale >= MIN_MARKET_CRYSTAL_BUY_BLOCKS;

              const activeSegmentHistoryDesc = allHistory
                .filter((tx) => tx.segmentCase === marketSegmentTab)
                .sort((a, b) => b.timestamp - a.timestamp)
                .slice(0, MAX_MARKET_HISTORY_PER_CASE);

              // Para el gráfico, mostramos la evolución cronológica (de más antigua a más reciente de las últimas 40)
              const chartPointsChronological = [...activeSegmentHistoryDesc].reverse();
              const chartValues = chartPointsChronological.map((tx) =>
                marketSegmentTab === 'crystal' && tx.crystalAmount && tx.crystalAmount > 0
                  ? Number((tx.priceBlocks / tx.crystalAmount).toFixed(4))
                  : tx.priceBlocks
              );
              const maxChartVal = chartValues.length > 0 ? Math.max(...chartValues, 1) : 100;
              const minChartVal = chartValues.length > 0 ? Math.min(...chartValues) : 0;
              const avgChartVal =
                chartValues.length > 0
                  ? Number(
                      (
                        chartValues.reduce((acc, v) => acc + v, 0) / chartValues.length
                      ).toFixed(2)
                    )
                  : 0;
              const lastTx = activeSegmentHistoryDesc[0] || null;

              const shipCatalogEntries = Object.values(SHIP_CATALOG);
              const defenseCatalogEntries = Object.values(DEFENSE_CATALOG);
              const hasActiveFilters =
                marketCategoryFilter !== 'all' ||
                marketShipTypeFilter !== 'all' ||
                marketDefenseTypeFilter !== 'all';

              return (
                <div
                  data-testid="comercio-drawer-section"
                  className="space-y-4 text-base text-slate-100 leading-relaxed"
                >
                  {/* Encabezado informativo con saldos del jugador, regla tipo Exchange y límites de sobre-capacidad */}
                  <div className="p-4 rounded-xl bg-slate-900/95 border border-sky-500/35 flex flex-wrap items-center justify-between gap-4 shadow-md">
                    <div className="space-y-1.5 flex-1 min-w-[280px]">
                      <div className="text-base font-extrabold text-white flex flex-wrap items-center gap-2">
                        <span>
                          {lang === 'en'
                            ? 'Galactic Trading Hall (BLOCK Exchange)'
                            : 'Sala de Comercio Galáctico (Mercado Tipo Exchange en BLOCK)'}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-xs font-extrabold text-emerald-300">
                          {lang === 'en'
                            ? 'Cheapest Price First (Exchange Order Book)'
                            : 'Precios Más Económicos Arriba · Venta Primero al Más Económico'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300">
                        {lang === 'en'
                          ? 'Orders are sorted with the most economical prices at the top. Just like an exchange, the cheapest order must sell first before more expensive orders can be bought.'
                          : 'Las órdenes colocadas se ordenan con los precios más económicos arriba y debe venderse primero el precio más económico (no se puede comprar a un precio más caro que el más económico disponible, tal como en un exchange).'}
                      </p>
                      <div
                        data-testid="comercio-overcapacity-status-bar"
                        className="flex flex-wrap items-center gap-2 pt-1 text-xs font-mono-num"
                      >
                        <span className="px-2 py-0.5 rounded bg-slate-950 border border-sky-500/40 text-sky-300 font-bold">
                          Naves Combate: {myTotalWarshipsForCap}/
                          {playerBaseCaps.maxShips + MAX_OVER_CAPACITY_WARSHIPS} (Cap.{' '}
                          {playerBaseCaps.maxShips} +{MAX_OVER_CAPACITY_WARSHIPS})
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-950 border border-emerald-500/40 text-emerald-300 font-bold">
                          Defensas: {myTotalDefensesForCap}/
                          {playerBaseCaps.maxDefenses + MAX_OVER_CAPACITY_DEFENSES} (Cap.{' '}
                          {playerBaseCaps.maxDefenses} +{MAX_OVER_CAPACITY_DEFENSES})
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-950 border border-amber-500/40 text-amber-300 font-bold">
                          Recolectoras: {myTotalHarvestersForCap}/
                          {playerBaseCaps.maxHarvesters + MAX_OVER_CAPACITY_HARVESTERS} (Máx Cap.{' '}
                          {playerBaseCaps.maxHarvesters} · Sin Exceso)
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <div className="px-3.5 py-2 rounded-xl bg-slate-950 border border-amber-500/45 flex items-center gap-2">
                        <BlockCoinIcon className="w-5 h-5" />
                        <div>
                          <div className="text-xs text-slate-400 font-semibold">
                            {lang === 'en' ? 'Your BLOCK' : 'Tu Saldo BLOCK'}
                          </div>
                          <div className="text-base font-mono-num font-extrabold text-amber-300">
                            {Math.floor(currentPlayer.blocks).toLocaleString()} BLOCK
                          </div>
                        </div>
                      </div>
                      <div className="px-3.5 py-2 rounded-xl bg-slate-950 border border-sky-500/45 flex items-center gap-2">
                        <EnergyCrystalIcon className="w-5 h-5" />
                        <div>
                          <div className="text-xs text-slate-400 font-semibold">
                            {lang === 'en' ? 'Your Crystal' : 'Tu Crystal Disponible'}
                          </div>
                          <div className="text-base font-mono-num font-extrabold text-sky-300">
                            {Math.floor(currentPlayer.crystals).toLocaleString()} Crystal
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pestañas de Segmentos una al lado de otra: Naves y Defensas | Ventas de Crystal */}
                  <div
                    data-testid="comercio-segment-tabs"
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 rounded-xl bg-slate-950 border border-sky-500/40"
                  >
                    <button
                      type="button"
                      data-testid="comercio-tab-ships-defenses"
                      onClick={() => {
                        setMarketSegmentTab('ships_defenses');
                        if (marketCategoryFilter === 'crystal') {
                          setMarketCategoryFilter('all');
                        }
                      }}
                      className={`px-4 py-3 rounded-lg text-base font-extrabold transition-all cursor-pointer border-b-2 flex items-center justify-center gap-2.5 ${
                        marketSegmentTab === 'ships_defenses'
                          ? 'bg-gradient-to-b from-amber-400 to-amber-600 text-slate-950 border-amber-900 shadow-lg'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-100 border-slate-950'
                      }`}
                    >
                      <span>🛡️🚀</span>
                      <span>
                        {lang === 'en'
                          ? 'Ships & Defenses'
                          : 'Naves y Defensas'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-mono-num font-bold ${
                          marketSegmentTab === 'ships_defenses'
                            ? 'bg-slate-950/20 text-slate-950'
                            : 'bg-slate-800 text-amber-300'
                        }`}
                      >
                        {allOrders.filter((o) => o.segmentCase === 'ships_defenses').length}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="comercio-tab-crystal"
                      onClick={() => {
                        setMarketSegmentTab('crystal');
                        setMarketCategoryFilter('crystal');
                        setMarketShipTypeFilter('all');
                        setMarketDefenseTypeFilter('all');
                      }}
                      className={`px-4 py-3 rounded-lg text-base font-extrabold transition-all cursor-pointer border-b-2 flex items-center justify-center gap-2.5 ${
                        marketSegmentTab === 'crystal'
                          ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-slate-950 border-blue-950 shadow-lg'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-100 border-slate-950'
                      }`}
                    >
                      <EnergyCrystalIcon className="w-5 h-5" />
                      <span>
                        {lang === 'en'
                          ? 'Crystal Sales'
                          : 'Ventas de Crystal'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-mono-num font-bold ${
                          marketSegmentTab === 'crystal'
                            ? 'bg-slate-950/20 text-slate-950'
                            : 'bg-slate-800 text-sky-300'
                        }`}
                      >
                        {allOrders.filter((o) => o.segmentCase === 'crystal').length}
                      </span>
                    </button>
                  </div>

                  {/* BARRA DE FILTROS DE NAVEGACIÓN (Buscar por Tipo de Nave, Tipo de Defensa o Solo Órdenes de Venta de Crystal) + CONTROL DE TAMAÑO DE ÓRDENES (-60% a 100%) */}
                  <div
                    data-testid="comercio-filters-bar"
                    className="p-3.5 rounded-xl bg-slate-900/95 border border-emerald-500/35 space-y-3 shadow-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {/* Botones rápidos de filtro por categoría */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 mr-1">
                          {lang === 'en' ? 'Quick Filter:' : 'Filtrar Vista:'}
                        </span>
                        <button
                          type="button"
                          data-testid="comercio-filter-category-all"
                          onClick={() => {
                            setMarketCategoryFilter('all');
                            setMarketShipTypeFilter('all');
                            setMarketDefenseTypeFilter('all');
                            setMarketSegmentTab('ships_defenses');
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                            marketCategoryFilter === 'all' && marketSegmentTab === 'ships_defenses'
                              ? 'bg-amber-400 text-slate-950 shadow'
                              : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800'
                          }`}
                        >
                          {lang === 'en' ? 'All Ships & Defenses' : 'Todas (Naves y Defensas)'}
                        </button>
                        <button
                          type="button"
                          data-testid="comercio-filter-category-ship"
                          onClick={() => {
                            setMarketSegmentTab('ships_defenses');
                            setMarketCategoryFilter('ship');
                            setMarketDefenseTypeFilter('all');
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                            marketCategoryFilter === 'ship' && marketSegmentTab === 'ships_defenses'
                              ? 'bg-sky-400 text-slate-950 shadow'
                              : 'bg-slate-950 hover:bg-slate-800 text-sky-200 border border-slate-800'
                          }`}
                        >
                          🚀 {lang === 'en' ? 'Only Ships' : 'Solo Naves'} (
                          {allOrders.filter((o) => o.itemKind === 'ship').length})
                        </button>
                        <button
                          type="button"
                          data-testid="comercio-filter-category-defense"
                          onClick={() => {
                            setMarketSegmentTab('ships_defenses');
                            setMarketCategoryFilter('defense');
                            setMarketShipTypeFilter('all');
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                            marketCategoryFilter === 'defense' &&
                            marketSegmentTab === 'ships_defenses'
                              ? 'bg-emerald-400 text-slate-950 shadow'
                              : 'bg-slate-950 hover:bg-slate-800 text-emerald-200 border border-slate-800'
                          }`}
                        >
                          🛡️ {lang === 'en' ? 'Only Defenses' : 'Solo Defensas'} (
                          {allOrders.filter((o) => o.itemKind === 'defense').length})
                        </button>
                        <button
                          type="button"
                          data-testid="comercio-filter-category-crystal"
                          onClick={() => {
                            setMarketSegmentTab('crystal');
                            setMarketCategoryFilter('crystal');
                            setMarketShipTypeFilter('all');
                            setMarketDefenseTypeFilter('all');
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                            marketSegmentTab === 'crystal' || marketCategoryFilter === 'crystal'
                              ? 'bg-sky-400 text-slate-950 shadow'
                              : 'bg-slate-950 hover:bg-slate-800 text-sky-300 border border-slate-800'
                          }`}
                        >
                          <EnergyCrystalIcon className="w-3.5 h-3.5" />
                          <span>
                            {lang === 'en'
                              ? 'Only Crystal Sell Orders'
                              : 'Solo Órdenes de Venta de Crystal'}{' '}
                            ({allOrders.filter((o) => o.itemKind === 'crystal').length})
                          </span>
                        </button>
                        {hasActiveFilters && (
                          <button
                            type="button"
                            data-testid="comercio-clear-filters-btn"
                            onClick={() => {
                              setMarketCategoryFilter('all');
                              setMarketShipTypeFilter('all');
                              setMarketDefenseTypeFilter('all');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-xs font-bold cursor-pointer"
                          >
                            {lang === 'en' ? 'Clear Filters' : 'Limpiar Filtros'}
                          </button>
                        )}
                      </div>

                      {/* Control para ver las órdenes de venta más pequeñas (hasta un 60% menos = 40%) o más grandes (hasta 100% del tamaño actual) */}
                      <div
                        data-testid="comercio-order-size-control"
                        className="flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-sky-500/35"
                      >
                        <span className="text-xs font-bold text-slate-300 whitespace-nowrap">
                          {lang === 'en'
                            ? `Order Size: ${clampedOrderScalePct}%`
                            : `Tamaño de Órdenes: ${clampedOrderScalePct}%${
                                orderSizeReductionPct > 0
                                  ? ` (-${orderSizeReductionPct}%)`
                                  : ' (Actual)'
                              }`}
                        </span>
                        <button
                          type="button"
                          data-testid="comercio-scale-min-40-btn"
                          onClick={() =>
                            setMarketOrderScalePercent(MIN_MARKET_ORDER_VIEW_SCALE_PERCENT)
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-extrabold cursor-pointer ${
                            clampedOrderScalePct === MIN_MARKET_ORDER_VIEW_SCALE_PERCENT
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                          }`}
                          title="Ver órdenes hasta un 60% más pequeñas (40% del tamaño actual)"
                        >
                          -60%
                        </button>
                        <button
                          type="button"
                          data-testid="comercio-scale-mid-70-btn"
                          onClick={() => setMarketOrderScalePercent(70)}
                          className={`px-2 py-0.5 rounded text-[11px] font-extrabold cursor-pointer ${
                            clampedOrderScalePct === 70
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                          }`}
                        >
                          -30%
                        </button>
                        <button
                          type="button"
                          data-testid="comercio-scale-max-100-btn"
                          onClick={() =>
                            setMarketOrderScalePercent(MAX_MARKET_ORDER_VIEW_SCALE_PERCENT)
                          }
                          className={`px-2 py-0.5 rounded text-[11px] font-extrabold cursor-pointer ${
                            clampedOrderScalePct === MAX_MARKET_ORDER_VIEW_SCALE_PERCENT
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                          }`}
                          title="Tamaño actual (100%)"
                        >
                          100%
                        </button>
                        <input
                          type="range"
                          data-testid="comercio-order-scale-slider"
                          min={MIN_MARKET_ORDER_VIEW_SCALE_PERCENT}
                          max={MAX_MARKET_ORDER_VIEW_SCALE_PERCENT}
                          step={5}
                          value={clampedOrderScalePct}
                          onChange={(e) =>
                            setMarketOrderScalePercent(
                              clampMarketOrderViewScalePercent(Number(e.target.value))
                            )
                          }
                          className="w-24 accent-emerald-400 cursor-pointer"
                          aria-label="Ajustar tamaño de visualización de las órdenes de venta"
                        />
                      </div>
                    </div>

                    {/* Selectores específicos por Tipo de Nave y Tipo de Defensa */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="comercio-filter-ship-type"
                          className="text-xs font-bold text-sky-300 whitespace-nowrap"
                        >
                          {lang === 'en' ? 'Filter by Ship Type:' : 'Buscar por Tipo de Nave:'}
                        </label>
                        <select
                          id="comercio-filter-ship-type"
                          data-testid="comercio-filter-ship-type"
                          value={marketShipTypeFilter}
                          onChange={(e) => {
                            const val = e.target.value as 'all' | ShipTypeId;
                            setMarketShipTypeFilter(val);
                            if (val !== 'all') {
                              setMarketSegmentTab('ships_defenses');
                              setMarketCategoryFilter('ship');
                              setMarketDefenseTypeFilter('all');
                            } else if (marketCategoryFilter === 'ship') {
                              setMarketCategoryFilter('all');
                            }
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-sky-500/40 text-xs font-bold text-white"
                        >
                          <option value="all">
                            {lang === 'en' ? 'All Ship Types (6)' : 'Todos los Tipos de Nave (6)'}
                          </option>
                          {shipCatalogEntries.map((spec) => (
                            <option key={spec.id} value={spec.id}>
                              {spec.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="comercio-filter-defense-type"
                          className="text-xs font-bold text-emerald-300 whitespace-nowrap"
                        >
                          {lang === 'en'
                            ? 'Filter by Defense Type:'
                            : 'Buscar por Tipo de Defensa:'}
                        </label>
                        <select
                          id="comercio-filter-defense-type"
                          data-testid="comercio-filter-defense-type"
                          value={marketDefenseTypeFilter}
                          onChange={(e) => {
                            const val = e.target.value as 'all' | DefenseTypeId;
                            setMarketDefenseTypeFilter(val);
                            if (val !== 'all') {
                              setMarketSegmentTab('ships_defenses');
                              setMarketCategoryFilter('defense');
                              setMarketShipTypeFilter('all');
                            } else if (marketCategoryFilter === 'defense') {
                              setMarketCategoryFilter('all');
                            }
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-emerald-500/40 text-xs font-bold text-white"
                        >
                          <option value="all">
                            {lang === 'en'
                              ? 'All Defense Types (4)'
                              : 'Todos los Tipos de Defensa (4)'}
                          </option>
                          {defenseCatalogEntries.map((spec) => (
                            <option key={spec.id} value={spec.id}>
                              {spec.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* SEGMENTO 1: NAVES Y DEFENSAS */}
                  {marketSegmentTab === 'ships_defenses' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      {/* Panel Izquierdo: Colocar Orden de Venta de Nave o Defensa */}
                      <div className="lg:col-span-4 p-4 rounded-xl bg-slate-900/95 border border-amber-500/35 space-y-4">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                          <h3 className="text-base font-extrabold text-amber-300">
                            {lang === 'en'
                              ? 'Place Sell Order (Ship or Defense)'
                              : 'Colocar Orden de Venta (Nave o Defensa)'}
                          </h3>
                        </div>

                        <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-950 border border-slate-800">
                          <button
                            type="button"
                            data-testid="comercio-kind-ship-btn"
                            onClick={() => setMarketCreateKind('ship')}
                            className={`py-2 px-3 rounded-md text-sm font-bold transition-all cursor-pointer ${
                              marketCreateKind === 'ship'
                                ? 'bg-amber-500 text-slate-950 shadow'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            {lang === 'en'
                              ? `Ships (${sellableShips.length})`
                              : `Mis Naves (${sellableShips.length})`}
                          </button>
                          <button
                            type="button"
                            data-testid="comercio-kind-defense-btn"
                            onClick={() => setMarketCreateKind('defense')}
                            className={`py-2 px-3 rounded-md text-sm font-bold transition-all cursor-pointer ${
                              marketCreateKind === 'defense'
                                ? 'bg-amber-500 text-slate-950 shadow'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            {lang === 'en'
                              ? `Defenses (${sellableDefenses.length})`
                              : `Mis Defensas (${sellableDefenses.length})`}
                          </button>
                        </div>

                        {marketCreateKind === 'ship' ? (
                          sellableShips.length === 0 ? (
                            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-300 text-center">
                              {lang === 'en'
                                ? 'You do not have any available ships to put up for sale right now.'
                                : 'No tienes naves disponibles en tu flota para poner en venta en este momento.'}
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <label className="block text-sm font-semibold text-slate-200">
                                {lang === 'en'
                                  ? 'Select Ship from your fleet:'
                                  : 'Selecciona la Nave de tu flota:'}
                              </label>
                              <select
                                data-testid="comercio-select-ship"
                                value={effectiveShipId}
                                onChange={(e) => setMarketSelectedShipId(e.target.value)}
                                className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm font-semibold text-white"
                              >
                                {sellableShips.map((s, idx) => {
                                  const spec = SHIP_CATALOG[s.typeId];
                                  return (
                                    <option key={s.id} value={s.id}>
                                      #{idx + 1} · {spec.name} — Nv.{s.level} (Vida: {Math.round(s.maxEnergy)} · Poder: {Math.round(s.power)})
                                    </option>
                                  );
                                })}
                              </select>

                              {selectedShipToSell && (
                                <div className="p-3.5 rounded-xl bg-slate-950 border border-sky-500/35 flex items-center gap-3.5">
                                  <div className="w-24 h-20 rounded-lg bg-[#050914] border border-slate-800 flex items-center justify-center shrink-0 overflow-hidden">
                                    <Ship25DPreviewCanvas
                                      typeId={selectedShipToSell.typeId}
                                      level={selectedShipToSell.level}
                                      width={88}
                                      height={72}
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1 space-y-1">
                                    <div className="text-base font-extrabold text-white truncate">
                                      {SHIP_CATALOG[selectedShipToSell.typeId].name}
                                    </div>
                                    <div className="text-sm text-sky-300 font-semibold">
                                      Nivel {selectedShipToSell.level} · Vida {Math.round(selectedShipToSell.maxEnergy)} · Poder {Math.round(selectedShipToSell.power)}
                                    </div>
                                    <div className="text-xs text-slate-400">
                                      Velocidad: {selectedShipToSell.speed} · Evasión: {Math.round(selectedShipToSell.evasion * 100)}%
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )
                        ) : sellableDefenses.length === 0 ? (
                          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-300 text-center">
                            {lang === 'en'
                              ? 'You do not have any active defenses on your Star Base to put up for sale.'
                              : 'No tienes defensas activas en tu Base Estelar para poner en venta.'}
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <label className="block text-sm font-semibold text-slate-200">
                              {lang === 'en'
                                ? 'Select Defense from your Star Base:'
                                : 'Selecciona la Defensa de tu Base Estelar:'}
                            </label>
                            <select
                              data-testid="comercio-select-defense"
                              value={effectiveDefenseId}
                              onChange={(e) => setMarketSelectedDefenseId(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm font-semibold text-white"
                            >
                              {sellableDefenses.map((d, idx) => {
                                const spec = DEFENSE_CATALOG[d.typeId];
                                const dStats = getDefenseStatsForBaseLevel(
                                  d.typeId,
                                  myBase?.level || 1,
                                  d.level || 1
                                );
                                return (
                                  <option key={d.id} value={d.id}>
                                    #{idx + 1} · {spec.name} — Nv.{d.level || 1} (Vida: {Math.round(d.maxEnergy)} · Poder: {Math.round(dStats.power)})
                                  </option>
                                );
                              })}
                            </select>

                            {selectedDefenseToSell && (
                              <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/35 flex items-center gap-3.5">
                                <div className="w-24 h-20 rounded-lg bg-[#050914] border border-slate-800 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                                  <DefenseWeaponIllustration
                                    defenseId={selectedDefenseToSell.typeId}
                                    className="w-20 h-16"
                                  />
                                </div>
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="text-base font-extrabold text-white truncate">
                                    {DEFENSE_CATALOG[selectedDefenseToSell.typeId].name}
                                  </div>
                                  <div className="text-sm text-amber-300 font-semibold">
                                    Nivel {selectedDefenseToSell.level || 1} · Vida {Math.round(selectedDefenseToSell.maxEnergy)}
                                  </div>
                                  <div className="text-xs text-slate-400">
                                    Alcance: {DEFENSE_CATALOG[selectedDefenseToSell.typeId].range} u
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="space-y-2 pt-1">
                          <label className="block text-sm font-semibold text-slate-200">
                            {lang === 'en'
                              ? 'Sale Price in BLOCK:'
                              : 'Precio de Venta en BLOCK:'}
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={1}
                              step={1}
                              data-testid="comercio-ship-defense-price-input"
                              value={marketPriceBlocksInput}
                              onChange={(e) => setMarketPriceBlocksInput(e.target.value)}
                              placeholder="Ej: 150"
                              className="flex-1 px-3.5 py-2.5 rounded-lg bg-slate-950 border border-amber-500/50 text-base font-mono-num font-bold text-amber-300"
                            />
                            <span className="px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm font-extrabold text-amber-300">
                              BLOCK
                            </span>
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200">
                          {lang === 'en'
                            ? 'Note: While a ship or defense is listed for sale, it cannot be used and will not be visible on the map until sold or cancelled.'
                            : 'Importante: Cuando una nave o defensa está en venta no puede ser usada y no estará visible para usar en el juego hasta que se venda o canceles la orden.'}
                        </div>

                        <button
                          type="button"
                          data-testid="comercio-publish-ship-defense-btn"
                          disabled={
                            (marketCreateKind === 'ship' && !selectedShipToSell) ||
                            (marketCreateKind === 'defense' && !selectedDefenseToSell)
                          }
                          onClick={() => {
                            const priceBlocks = Math.max(1, Math.floor(Number(marketPriceBlocksInput) || 0));
                            if (marketCreateKind === 'ship' && selectedShipToSell) {
                              void onAction('market_create_order', {
                                itemKind: 'ship',
                                shipId: selectedShipToSell.id,
                                priceBlocks,
                              });
                            } else if (marketCreateKind === 'defense' && selectedDefenseToSell) {
                              void onAction('market_create_order', {
                                itemKind: 'defense',
                                defenseId: selectedDefenseToSell.id,
                                priceBlocks,
                              });
                            }
                          }}
                          className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-base shadow-lg transition-all cursor-pointer"
                        >
                          {marketCreateKind === 'ship'
                            ? lang === 'en'
                              ? 'Put Ship Up for Sale in BLOCK'
                              : 'Poner Nave en Venta por BLOCK'
                            : lang === 'en'
                            ? 'Put Defense Up for Sale in BLOCK'
                            : 'Poner Defensa en Venta por BLOCK'}
                        </button>
                      </div>

                      {/* Panel Derecho: Órdenes de Venta Activas de Naves y Defensas */}
                      <div className="lg:col-span-8 p-4 rounded-xl bg-slate-900/95 border border-sky-500/35 space-y-4 flex flex-col">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                          <h3 className="text-base font-extrabold text-white">
                            {lang === 'en'
                              ? `Active Ship & Defense Orders (${activeSegmentOrders.length})`
                              : `Órdenes de Venta Activas — Naves y Defensas (${activeSegmentOrders.length})`}
                          </h3>
                          <span className="text-xs font-semibold text-slate-400">
                            {lang === 'en' ? 'Buy with BLOCK' : 'Compra directa con BLOCK'}
                          </span>
                        </div>

                        <div
                          data-testid="comercio-orders-list-ships-defenses"
                          className={`${
                            isCompactOrderGrid
                              ? 'grid grid-cols-1 md:grid-cols-2 gap-2.5'
                              : 'space-y-3'
                          } max-h-[450px] overflow-y-auto pr-1`}
                        >
                          {activeSegmentOrders.length === 0 ? (
                            <div className="col-span-full py-10 px-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center text-sm text-slate-400">
                              {hasActiveFilters
                                ? lang === 'en'
                                  ? 'No orders match the selected ship/defense filter.'
                                  : 'No hay órdenes activas que coincidan con el filtro de tipo de nave o defensa seleccionado.'
                                : lang === 'en'
                                ? 'No ships or defenses are currently listed for sale. Be the first to place an order!'
                                : 'No hay naves ni defensas en venta en este momento. ¡Coloca una orden de venta en el panel izquierdo!'}
                            </div>
                          ) : (
                            activeSegmentOrders.map((ord) => {
                              const isMine = ord.sellerId === currentPlayer.id;
                              const isShip = ord.itemKind === 'ship';
                              const shipSpec =
                                isShip && ord.shipTypeId ? SHIP_CATALOG[ord.shipTypeId] : null;
                              const defSpec =
                                !isShip && ord.defenseTypeId
                                  ? DEFENSE_CATALOG[ord.defenseTypeId]
                                  : null;
                              const shipStats =
                                isShip && ord.shipTypeId
                                  ? getShipStatsForLevel(ord.shipTypeId, ord.shipLevel || 1)
                                  : null;
                              const defStats =
                                !isShip && ord.defenseTypeId
                                  ? getDefenseStatsForBaseLevel(
                                      ord.defenseTypeId,
                                      myBase?.level || 1,
                                      ord.defenseLevel || 1
                                    )
                                  : null;
                              const canAfford = currentPlayer.blocks >= ord.priceBlocks;
                              const cheapestCheck = validateMarketOrderCheapestFirstExecution({
                                targetOrder: ord,
                                allActiveOrders: allOrders,
                                buyerPlayerId: isMine ? undefined : currentPlayer.id,
                              });
                              const overCapCheck = canAcquireUnitWithOverCapacityLimit({
                                kind: ord.itemKind === 'defense' ? 'defense' : 'ship',
                                shipTypeId: ord.shipTypeId,
                                baseLevel: playerBaseLevelForCap,
                                currentWarships: myTotalWarshipsForCap,
                                currentHarvesters: myTotalHarvestersForCap,
                                currentDefenses: myTotalDefensesForCap,
                              });
                              const canBuyThisOrder =
                                canAfford && cheapestCheck.allowed && overCapCheck.allowed;

                              const previewBoxW = Math.max(38, Math.round(96 * orderScaleRatio));
                              const previewBoxH = Math.max(32, Math.round(80 * orderScaleRatio));
                              const canvasW = Math.max(34, Math.round(88 * orderScaleRatio));
                              const canvasH = Math.max(28, Math.round(72 * orderScaleRatio));
                              const cardPadPx = Math.max(6, Math.round(14 * orderScaleRatio));
                              const titleFontPx = Math.max(11, Math.round(16 * orderScaleRatio));
                              const subFontPx = Math.max(10, Math.round(13.5 * orderScaleRatio));

                              return (
                                <div
                                  key={ord.id}
                                  data-testid={`market-order-card-${ord.id}`}
                                  style={{ padding: `${cardPadPx}px` }}
                                  className={`rounded-xl bg-slate-950 border transition-all flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 ${
                                    cheapestCheck.allowed
                                      ? 'border-emerald-500/45 hover:border-emerald-400'
                                      : 'border-slate-800/90 opacity-85'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    {/* Imagen Visual de la Nave o Defensa escalable desde -60% (40%) hasta 100% */}
                                    <div
                                      style={{
                                        width: `${previewBoxW}px`,
                                        height: `${previewBoxH}px`,
                                      }}
                                      className="rounded-xl bg-[#050914] border border-slate-800 flex items-center justify-center shrink-0 overflow-hidden p-1"
                                    >
                                      {isShip && ord.shipTypeId ? (
                                        <Ship25DPreviewCanvas
                                          typeId={ord.shipTypeId}
                                          level={ord.shipLevel || 1}
                                          width={canvasW}
                                          height={canvasH}
                                        />
                                      ) : !isShip && ord.defenseTypeId ? (
                                        <DefenseWeaponIllustration
                                          defenseId={ord.defenseTypeId}
                                          className="w-full h-full"
                                        />
                                      ) : null}
                                    </div>

                                    <div className="min-w-0 space-y-0.5">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span
                                          className={`px-1.5 py-0.5 rounded text-[11px] font-extrabold uppercase ${
                                            isShip
                                              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                          }`}
                                        >
                                          {isShip
                                            ? lang === 'en'
                                              ? 'SHIP'
                                              : 'NAVE'
                                            : lang === 'en'
                                            ? 'DEFENSE'
                                            : 'DEFENSA'}
                                        </span>
                                        <span
                                          style={{ fontSize: `${titleFontPx}px` }}
                                          className="font-extrabold text-white leading-tight"
                                        >
                                          {getMarketOrderDisplayTitleEs(ord)}
                                        </span>
                                        {cheapestCheck.allowed ? (
                                          <span
                                            data-testid={`market-cheapest-badge-${ord.id}`}
                                            className="px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/60 text-[10px] font-extrabold text-emerald-300 uppercase"
                                          >
                                            {lang === 'en'
                                              ? '1ST IN SALE · CHEAPEST'
                                              : '1º EN VENTA · MÁS ECONÓMICO'}
                                          </span>
                                        ) : (
                                          <span
                                            data-testid={`market-queued-price-badge-${ord.id}`}
                                            className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[10px] font-extrabold text-amber-300 uppercase"
                                          >
                                            {lang === 'en'
                                              ? `BUY CHEAPEST FIRST (${cheapestCheck.cheapestPriceLabelEs})`
                                              : `VENDER PRIMERO EL MÁS ECONÓMICO (${cheapestCheck.cheapestPriceLabelEs})`}
                                          </span>
                                        )}
                                      </div>

                                      <div
                                        style={{ fontSize: `${subFontPx}px` }}
                                        className="text-slate-300 leading-snug"
                                      >
                                        {isShip && shipStats && shipSpec ? (
                                          <span>
                                            Vida: <strong className="text-emerald-300">{shipStats.maxEnergy}</strong> · Poder:{' '}
                                            <strong className="text-amber-300">{shipStats.power}</strong> · Vel:{' '}
                                            <strong className="text-sky-300">{shipStats.speed}</strong>
                                          </span>
                                        ) : !isShip && defStats && defSpec ? (
                                          <span>
                                            Vida: <strong className="text-emerald-300">{defStats.maxEnergy}</strong> · Poder:{' '}
                                            <strong className="text-amber-300">{defStats.power}</strong> · Alcance:{' '}
                                            <strong className="text-sky-300">{defSpec.range} u</strong>
                                          </span>
                                        ) : null}
                                      </div>

                                      <div className="text-xs text-slate-400">
                                        {lang === 'en' ? 'Seller:' : 'Vendedor:'}{' '}
                                        <strong className="text-slate-200">{ord.sellerName}</strong>
                                        {isMine && (
                                          <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                                            {lang === 'en' ? 'YOUR ORDER' : 'TU ORDEN'}
                                          </span>
                                        )}
                                      </div>
                                      {!isMine && !overCapCheck.allowed && (
                                        <div className="text-[11px] font-bold text-rose-400">
                                          {overCapCheck.reason}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex sm:flex-col items-end justify-between gap-1.5 shrink-0 ml-auto">
                                    <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-amber-500/40 flex items-center gap-1.5">
                                      <BlockCoinIcon className="w-4 h-4" />
                                      <span
                                        style={{ fontSize: `${titleFontPx}px` }}
                                        className="font-mono-num font-extrabold text-amber-300"
                                      >
                                        {ord.priceBlocks.toLocaleString()} BLOCK
                                      </span>
                                    </div>

                                    {isMine ? (
                                      <button
                                        type="button"
                                        data-testid={`market-cancel-btn-${ord.id}`}
                                        disabled={!overCapCheck.allowed}
                                        title={!overCapCheck.allowed ? overCapCheck.reason : undefined}
                                        onClick={() =>
                                          void onAction('market_cancel_order', {
                                            orderId: ord.id,
                                          })
                                        }
                                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold shadow cursor-pointer transition-colors"
                                      >
                                        {lang === 'en' ? 'Cancel Order' : 'Cancelar Orden'}
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        data-testid={`market-buy-btn-${ord.id}`}
                                        disabled={!canBuyThisOrder}
                                        title={
                                          !cheapestCheck.allowed
                                            ? cheapestCheck.reason
                                            : !overCapCheck.allowed
                                            ? overCapCheck.reason
                                            : undefined
                                        }
                                        onClick={() =>
                                          void onAction('market_buy_order', {
                                            orderId: ord.id,
                                          })
                                        }
                                        className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 text-xs font-extrabold shadow cursor-pointer transition-colors"
                                      >
                                        {!cheapestCheck.allowed
                                          ? lang === 'en'
                                            ? 'Buy Cheapest First'
                                            : 'Comprar Primero Más Económico'
                                          : !overCapCheck.allowed
                                          ? lang === 'en'
                                            ? 'Capacity Limit Reached'
                                            : 'Límite de Capacidad'
                                          : lang === 'en'
                                          ? `Buy (${ord.priceBlocks.toLocaleString()} BLOCK)`
                                          : `Comprar (${ord.priceBlocks.toLocaleString()} BLOCK)`}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SEGMENTO 2: VENTAS DE CRYSTAL (Mínimo 500 Crystal para vender · Precio en BLOCK por cada Crystal · Muestra cuánto recibirá al venderse todo · Comprar por cantidad con mínimo 1 BLOCK) */}
                  {marketSegmentTab === 'crystal' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      {/* Panel Izquierdo: Colocar Orden de Venta de Crystal */}
                      <div className="lg:col-span-4 p-4 rounded-xl bg-slate-900/95 border border-sky-500/40 space-y-4">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                          <h3 className="text-base font-extrabold text-sky-300 flex items-center gap-2">
                            <EnergyCrystalIcon className="w-5 h-5" />
                            <span>
                              {lang === 'en'
                                ? 'Place Crystal Sell Order'
                                : 'Colocar Orden de Venta de Crystal'}
                            </span>
                          </h3>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-950 border border-sky-500/35 flex items-center gap-3.5">
                          <div className="w-14 h-14 rounded-xl bg-sky-950/60 border border-sky-500/40 flex items-center justify-center shrink-0">
                            <EnergyCrystalIcon className="w-9 h-9" />
                          </div>
                          <div className="space-y-0.5">
                            <div className="text-xs text-slate-300 font-semibold">
                              {lang === 'en'
                                ? 'Available Energy Crystal:'
                                : 'Tu Crystal Disponible para Vender:'}
                            </div>
                            <div className="text-lg font-mono-num font-extrabold text-sky-300">
                              {Math.floor(currentPlayer.crystals).toLocaleString()} Crystal
                            </div>
                            <div className="text-[11px] text-amber-300 font-bold">
                              {lang === 'en'
                                ? `Minimum to sell: ${MIN_MARKET_CRYSTAL_ORDER_AMOUNT} Crystal`
                                : `Mínimo para poner en venta: ${MIN_MARKET_CRYSTAL_ORDER_AMOUNT} Crystal`}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-sm font-semibold text-slate-200">
                            {lang === 'en'
                              ? `Crystal Quantity to Sell (Min ${MIN_MARKET_CRYSTAL_ORDER_AMOUNT} Crystal):`
                              : `Cantidad de Crystal a Vender (Mínimo ${MIN_MARKET_CRYSTAL_ORDER_AMOUNT} Crystal):`}
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={MIN_MARKET_CRYSTAL_ORDER_AMOUNT}
                              step={1}
                              data-testid="comercio-crystal-amount-input"
                              value={marketCrystalAmountInput}
                              onChange={(e) => setMarketCrystalAmountInput(e.target.value)}
                              placeholder="Mínimo 500"
                              className="flex-1 px-3.5 py-2 rounded-lg bg-slate-950 border border-sky-500/50 text-base font-mono-num font-bold text-sky-300"
                            />
                            <span className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-extrabold text-sky-300">
                              Crystal
                            </span>
                          </div>
                          {parsedCrystalSellAmount > 0 &&
                            parsedCrystalSellAmount < MIN_MARKET_CRYSTAL_ORDER_AMOUNT && (
                              <div className="text-xs text-rose-400 font-bold">
                                {lang === 'en'
                                  ? `Minimum quantity to sell is ${MIN_MARKET_CRYSTAL_ORDER_AMOUNT} Crystal.`
                                  : `El mínimo de cantidad de Crystal para poner en venta es de ${MIN_MARKET_CRYSTAL_ORDER_AMOUNT} Crystal.`}
                              </div>
                            )}
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-sm font-semibold text-slate-200">
                            {lang === 'en'
                              ? 'Price in BLOCK per each Crystal:'
                              : 'Precio en BLOCK por cada Crystal:'}
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={0.001}
                              step="any"
                              data-testid="comercio-crystal-unit-price-input"
                              value={marketCrystalUnitPriceInput}
                              onChange={(e) => setMarketCrystalUnitPriceInput(e.target.value)}
                              placeholder="Ej: 0.2"
                              className="flex-1 px-3.5 py-2 rounded-lg bg-slate-950 border border-amber-500/50 text-base font-mono-num font-bold text-amber-300"
                            />
                            <span className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-extrabold text-amber-300 whitespace-nowrap">
                              BLOCK / Crystal
                            </span>
                          </div>
                        </div>

                        {/* Muestra cuánto recibirá al venderse todo */}
                        <div
                          data-testid="comercio-crystal-total-receive-preview"
                          className="p-3.5 rounded-xl bg-amber-950/35 border border-amber-400/50 space-y-1"
                        >
                          <div className="text-xs font-bold uppercase tracking-wider text-amber-200">
                            {lang === 'en'
                              ? 'Total you will receive when all is sold:'
                              : 'Cuánto recibirás al venderse todo:'}
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-300 font-mono-num">
                              {parsedCrystalSellAmount.toLocaleString()} Crystal ×{' '}
                              {parsedCrystalUnitPrice || 0} BLOCK
                            </span>
                            <span className="text-lg font-mono-num font-extrabold text-amber-300 flex items-center gap-1.5">
                              <BlockCoinIcon className="w-4 h-4" />
                              <span>
                                {expectedTotalBlocksFromCrystalSale.toLocaleString()} BLOCK
                              </span>
                            </span>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-sky-950/35 border border-sky-500/30 text-xs text-sky-200">
                          {lang === 'en'
                            ? 'Note: Listed Crystal is immediately deducted from your balance. Buyers can buy by quantity (minimum 1 BLOCK) or the full order. Cancel anytime to recover unsold Crystal.'
                            : 'Importante: Al colocar tu orden de Crystal se resta inmediatamente de tu saldo. Los compradores pueden comprar por cantidad (mínimo 1 BLOCK) o la orden completa.'}
                        </div>

                        <button
                          type="button"
                          data-testid="comercio-publish-crystal-btn"
                          disabled={!isCrystalOrderValidForPublish}
                          onClick={() => {
                            const crystalAmount = Math.max(
                              MIN_MARKET_CRYSTAL_ORDER_AMOUNT,
                              Math.floor(Number(marketCrystalAmountInput) || 0)
                            );
                            const unitPriceBlocksPerCrystal = Number(
                              marketCrystalUnitPriceInput
                            );
                            const priceBlocks = calculateCrystalOrderTotalBlocks(
                              crystalAmount,
                              unitPriceBlocksPerCrystal
                            );
                            void onAction('market_create_order', {
                              itemKind: 'crystal',
                              crystalAmount,
                              unitPriceBlocksPerCrystal,
                              priceBlocks,
                            });
                          }}
                          className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-sky-400 to-blue-600 hover:from-sky-300 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-base shadow-lg transition-all cursor-pointer"
                        >
                          {lang === 'en'
                            ? `Publish Order (Receive ${expectedTotalBlocksFromCrystalSale.toLocaleString()} BLOCK)`
                            : `Publicar Orden (Recibirás ${expectedTotalBlocksFromCrystalSale.toLocaleString()} BLOCK)`}
                        </button>
                      </div>

                      {/* Panel Derecho: Órdenes de Venta Activas de Crystal */}
                      <div className="lg:col-span-8 p-4 rounded-xl bg-slate-900/95 border border-sky-500/35 space-y-4 flex flex-col">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                          <h3 className="text-base font-extrabold text-white">
                            {lang === 'en'
                              ? `Active Crystal Sell Orders (${activeSegmentOrders.length})`
                              : `Órdenes Activas de Ventas de Crystal (${activeSegmentOrders.length})`}
                          </h3>
                          <span className="text-xs font-semibold text-sky-300">
                            {lang === 'en'
                              ? `Buy by quantity (Min ${MIN_MARKET_CRYSTAL_BUY_BLOCKS} BLOCK)`
                              : `Compra por cantidad (Mínimo ${MIN_MARKET_CRYSTAL_BUY_BLOCKS} BLOCK)`}
                          </span>
                        </div>

                        <div
                          data-testid="comercio-orders-list-crystal"
                          className={`${
                            isCompactOrderGrid
                              ? 'grid grid-cols-1 md:grid-cols-2 gap-2.5'
                              : 'space-y-3'
                          } max-h-[450px] overflow-y-auto pr-1`}
                        >
                          {activeSegmentOrders.length === 0 ? (
                            <div className="col-span-full py-10 px-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center text-sm text-slate-400">
                              {lang === 'en'
                                ? 'No Crystal sell orders are currently active.'
                                : 'No hay órdenes de venta de Crystal activas en este momento.'}
                            </div>
                          ) : (
                            activeSegmentOrders.map((ord) => {
                              const isMine = ord.sellerId === currentPlayer.id;
                              const crystalQty = Math.max(1, Math.floor(ord.crystalAmount || 1));
                              const unitRate =
                                typeof ord.unitPriceBlocksPerCrystal === 'number' &&
                                ord.unitPriceBlocksPerCrystal > 0
                                  ? Number(ord.unitPriceBlocksPerCrystal.toFixed(4))
                                  : Number((ord.priceBlocks / crystalQty).toFixed(4));

                              const rawBuyInput =
                                marketBuyCrystalQtyByOrder[ord.id] !== undefined
                                  ? marketBuyCrystalQtyByOrder[ord.id]
                                  : String(crystalQty);
                              const requestedCrystalNum = Math.floor(Number(rawBuyInput) || 0);

                              const purchasePreview = calculateMarketCrystalPartialPurchase({
                                orderCrystalAmount: crystalQty,
                                orderPriceBlocks: ord.priceBlocks,
                                unitPriceBlocksPerCrystal: ord.unitPriceBlocksPerCrystal,
                                requestedCrystalAmount: requestedCrystalNum,
                                buyerAvailableBlocks: currentPlayer.blocks,
                              });
                              const crystalCheapestCheck =
                                validateMarketOrderCheapestFirstExecution({
                                  targetOrder: ord,
                                  allActiveOrders: allOrders,
                                  buyerPlayerId: isMine ? undefined : currentPlayer.id,
                                });
                              const canBuyThisCrystalOrder =
                                purchasePreview.allowed && crystalCheapestCheck.allowed;

                              const iconBoxSize = Math.max(34, Math.round(64 * orderScaleRatio));
                              const iconInnerSize = Math.max(20, Math.round(40 * orderScaleRatio));
                              const cardPadPx = Math.max(6, Math.round(14 * orderScaleRatio));
                              const titleFontPx = Math.max(11, Math.round(16 * orderScaleRatio));
                              const subFontPx = Math.max(10, Math.round(13.5 * orderScaleRatio));

                              return (
                                <div
                                  key={ord.id}
                                  data-testid={`market-order-card-${ord.id}`}
                                  style={{ padding: `${cardPadPx}px` }}
                                  className={`rounded-xl bg-slate-950 border transition-all flex flex-wrap items-center justify-between gap-3 ${
                                    crystalCheapestCheck.allowed
                                      ? 'border-emerald-500/45 hover:border-emerald-400'
                                      : 'border-slate-800/90 opacity-85'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div
                                      style={{
                                        width: `${iconBoxSize}px`,
                                        height: `${iconBoxSize}px`,
                                      }}
                                      className="rounded-xl bg-[#050914] border border-sky-500/35 flex items-center justify-center shrink-0"
                                    >
                                      <div
                                        style={{
                                          width: `${iconInnerSize}px`,
                                          height: `${iconInnerSize}px`,
                                        }}
                                      >
                                        <EnergyCrystalIcon className="w-full h-full" />
                                      </div>
                                    </div>
                                    <div className="space-y-0.5 min-w-0">
                                      <div
                                        style={{ fontSize: `${titleFontPx}px` }}
                                        className="font-extrabold text-sky-300 flex flex-wrap items-center gap-2 leading-tight"
                                      >
                                        <span>
                                          {crystalQty.toLocaleString()} Crystal{' '}
                                          {lang === 'en' ? 'available' : 'disponibles'}
                                        </span>
                                        {crystalCheapestCheck.allowed ? (
                                          <span
                                            data-testid={`market-cheapest-badge-${ord.id}`}
                                            className="px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/60 text-[10px] font-extrabold text-emerald-300 uppercase"
                                          >
                                            {lang === 'en'
                                              ? '1ST IN SALE · CHEAPEST'
                                              : '1º EN VENTA · MÁS ECONÓMICO'}
                                          </span>
                                        ) : (
                                          <span
                                            data-testid={`market-queued-price-badge-${ord.id}`}
                                            className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[10px] font-extrabold text-amber-300 uppercase"
                                          >
                                            {lang === 'en'
                                              ? `BUY CHEAPEST FIRST (${crystalCheapestCheck.cheapestPriceLabelEs})`
                                              : `VENDER PRIMERO EL MÁS ECONÓMICO (${crystalCheapestCheck.cheapestPriceLabelEs})`}
                                          </span>
                                        )}
                                      </div>
                                      <div
                                        style={{ fontSize: `${subFontPx}px` }}
                                        className="text-slate-300 leading-snug"
                                      >
                                        {lang === 'en' ? 'Price per Crystal:' : 'Precio por cada Crystal:'}{' '}
                                        <strong className="text-amber-300 font-mono-num">
                                          {unitRate} BLOCK / Crystal
                                        </strong>
                                      </div>
                                      <div className="text-xs text-slate-400">
                                        {lang === 'en' ? 'Seller:' : 'Vendedor:'}{' '}
                                        <strong className="text-slate-200">{ord.sellerName}</strong>
                                        {' · '}
                                        <span>
                                          {lang === 'en' ? 'Total order:' : 'Total orden:'}{' '}
                                          <strong className="text-amber-300 font-mono-num">
                                            {ord.priceBlocks.toLocaleString()} BLOCK
                                          </strong>
                                        </span>
                                        {isMine && (
                                          <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                                            {lang === 'en' ? 'YOUR ORDER' : 'TU ORDEN'}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex flex-col items-end justify-between gap-2 shrink-0 ml-auto">
                                    {isMine ? (
                                      <div className="flex items-center gap-2">
                                        <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-amber-500/40 flex items-center gap-1.5">
                                          <BlockCoinIcon className="w-4 h-4" />
                                          <span
                                            style={{ fontSize: `${titleFontPx}px` }}
                                            className="font-mono-num font-extrabold text-amber-300"
                                          >
                                            {ord.priceBlocks.toLocaleString()} BLOCK
                                          </span>
                                        </div>
                                        <button
                                          type="button"
                                          data-testid={`market-cancel-btn-${ord.id}`}
                                          onClick={() =>
                                            void onAction('market_cancel_order', {
                                              orderId: ord.id,
                                            })
                                          }
                                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow cursor-pointer transition-colors"
                                        >
                                          {lang === 'en' ? 'Cancel Order' : 'Cancelar Orden'}
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="flex flex-col items-end gap-1.5 bg-slate-900/90 p-2 rounded-lg border border-sky-500/30">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <span className="text-[11px] font-bold text-slate-300">
                                            {lang === 'en' ? 'Qty to Buy:' : 'Cantidad a comprar:'}
                                          </span>
                                          <input
                                            type="number"
                                            min={purchasePreview.minCrystalForOneBlock}
                                            max={crystalQty}
                                            step={1}
                                            data-testid={`market-buy-crystal-qty-input-${ord.id}`}
                                            value={rawBuyInput}
                                            onChange={(e) =>
                                              setMarketBuyCrystalQtyByOrder((prev) => ({
                                                ...prev,
                                                [ord.id]: e.target.value,
                                              }))
                                            }
                                            className="w-24 px-2 py-1 rounded bg-slate-950 border border-sky-400/50 text-xs font-mono-num font-bold text-sky-300"
                                          />
                                          <button
                                            type="button"
                                            data-testid={`market-buy-crystal-min-btn-${ord.id}`}
                                            onClick={() =>
                                              setMarketBuyCrystalQtyByOrder((prev) => ({
                                                ...prev,
                                                [ord.id]: String(
                                                  purchasePreview.minCrystalForOneBlock
                                                ),
                                              }))
                                            }
                                            className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-amber-300 cursor-pointer"
                                            title="Comprar el mínimo permitido (1 BLOCK)"
                                          >
                                            Mín (1 BLOCK)
                                          </button>
                                          <button
                                            type="button"
                                            data-testid={`market-buy-crystal-half-btn-${ord.id}`}
                                            onClick={() =>
                                              setMarketBuyCrystalQtyByOrder((prev) => ({
                                                ...prev,
                                                [ord.id]: String(
                                                  Math.max(
                                                    purchasePreview.minCrystalForOneBlock,
                                                    Math.floor(crystalQty / 2)
                                                  )
                                                ),
                                              }))
                                            }
                                            className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-sky-300 cursor-pointer"
                                          >
                                            50%
                                          </button>
                                          <button
                                            type="button"
                                            data-testid={`market-buy-crystal-all-btn-${ord.id}`}
                                            onClick={() =>
                                              setMarketBuyCrystalQtyByOrder((prev) => ({
                                                ...prev,
                                                [ord.id]: String(crystalQty),
                                              }))
                                            }
                                            className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-emerald-300 cursor-pointer"
                                          >
                                            Todo
                                          </button>
                                        </div>

                                        <div className="flex items-center justify-between w-full gap-2">
                                          <span
                                            data-testid={`market-buy-crystal-cost-${ord.id}`}
                                            className="text-xs font-mono-num text-amber-300 font-bold"
                                          >
                                            {purchasePreview.costBlocks > 0
                                              ? `${purchasePreview.crystalBought.toLocaleString()} Crystal = ${purchasePreview.costBlocks.toLocaleString()} BLOCK`
                                              : `Mínimo ${MIN_MARKET_CRYSTAL_BUY_BLOCKS} BLOCK (${purchasePreview.minCrystalForOneBlock.toLocaleString()} Crystal)`}
                                          </span>

                                          <button
                                            type="button"
                                            data-testid={`market-buy-btn-${ord.id}`}
                                            disabled={!canBuyThisCrystalOrder}
                                            title={
                                              !crystalCheapestCheck.allowed
                                                ? crystalCheapestCheck.reason
                                                : undefined
                                            }
                                            onClick={() =>
                                              void onAction('market_buy_order', {
                                                orderId: ord.id,
                                                requestedCrystalAmount:
                                                  purchasePreview.crystalBought,
                                              })
                                            }
                                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 text-xs font-extrabold shadow cursor-pointer transition-colors whitespace-nowrap"
                                          >
                                            {!crystalCheapestCheck.allowed
                                              ? lang === 'en'
                                                ? 'Buy Cheapest First'
                                                : 'Comprar Primero Más Económico'
                                              : lang === 'en'
                                              ? `Buy (${purchasePreview.costBlocks.toLocaleString()} BLOCK)`
                                              : `Comprar (${purchasePreview.costBlocks.toLocaleString()} BLOCK)`}
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* GRÁFICO E HISTORIAL DEL MERCADO EN CADA CASO (HASTA 40 TRANSACCIONES, ELIMINANDO LA 41) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
                    {/* Gráfico de Evolución del Mercado */}
                    <div
                      data-testid="comercio-market-chart-panel"
                      className="lg:col-span-5 p-4 rounded-xl bg-slate-900/95 border border-emerald-500/35 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                        <div>
                          <h4 className="text-base font-extrabold text-emerald-300">
                            {marketSegmentTab === 'ships_defenses'
                              ? lang === 'en'
                                ? 'Market Chart — Ships & Defenses'
                                : 'Gráfico del Mercado — Naves y Defensas'
                              : lang === 'en'
                              ? 'Market Chart — Crystal Sales'
                              : 'Gráfico del Mercado — Ventas de Crystal'}
                          </h4>
                          <p className="text-xs text-slate-400">
                            {lang === 'en'
                              ? `Last ${chartPointsChronological.length} / ${MAX_MARKET_HISTORY_PER_CASE} transactions`
                              : `Últimas ${chartPointsChronological.length} de ${MAX_MARKET_HISTORY_PER_CASE} transacciones`}
                          </p>
                        </div>
                        {lastTx && (
                          <div className="text-right">
                            <div className="text-xs text-slate-400">
                              {lang === 'en' ? 'Last Trade' : 'Último Precio'}
                            </div>
                            <div className="text-sm font-mono-num font-extrabold text-amber-300">
                              {lastTx.priceBlocks.toLocaleString()} BLOCK
                            </div>
                          </div>
                        )}
                      </div>

                      {chartPointsChronological.length === 0 ? (
                        <div className="h-44 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-sm text-slate-400 px-4 text-center">
                          {lang === 'en'
                            ? 'Chart will display market price trends as transactions are completed.'
                            : 'El gráfico mostrará el comportamiento de precios a medida que se realicen transacciones en este segmento.'}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="h-44 rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col justify-between">
                            <svg
                              viewBox="0 0 360 120"
                              className="w-full h-28 overflow-visible"
                              aria-label="Gráfico de historial del mercado"
                            >
                              {/* Líneas guía horizontales */}
                              <line x1="0" y1="15" x2="360" y2="15" stroke="#1e293b" strokeDasharray="3 3" />
                              <line x1="0" y1="60" x2="360" y2="60" stroke="#1e293b" strokeDasharray="3 3" />
                              <line x1="0" y1="105" x2="360" y2="105" stroke="#1e293b" />

                              {/* Barras y línea de tendencia */}
                              {(() => {
                                const count = chartValues.length;
                                const span = Math.max(1, maxChartVal - minChartVal);
                                const coords = chartValues.map((val, idx) => {
                                  const x =
                                    count === 1
                                      ? 180
                                      : Math.round(14 + (idx / (count - 1)) * 332);
                                  const norm =
                                    maxChartVal === minChartVal
                                      ? 0.5
                                      : (val - minChartVal) / span;
                                  const y = Math.round(100 - norm * 80);
                                  return { x, y, val };
                                });

                                const polylinePoints = coords
                                  .map((pt) => `${pt.x},${pt.y}`)
                                  .join(' ');

                                return (
                                  <>
                                    {coords.map((pt, idx) => (
                                      <rect
                                        key={`bar-${idx}`}
                                        x={pt.x - 3}
                                        y={pt.y}
                                        width={6}
                                        height={Math.max(4, 105 - pt.y)}
                                        rx={2}
                                        fill={
                                          marketSegmentTab === 'crystal'
                                            ? 'rgba(56, 189, 248, 0.28)'
                                            : 'rgba(251, 191, 36, 0.28)'
                                        }
                                      />
                                    ))}
                                    {coords.length > 1 && (
                                      <polyline
                                        fill="none"
                                        stroke={
                                          marketSegmentTab === 'crystal'
                                            ? '#38bdf8'
                                            : '#fbbf24'
                                        }
                                        strokeWidth="2.5"
                                        points={polylinePoints}
                                      />
                                    )}
                                    {coords.map((pt, idx) => (
                                      <circle
                                        key={`dot-${idx}`}
                                        cx={pt.x}
                                        cy={pt.y}
                                        r="3.8"
                                        fill={
                                          marketSegmentTab === 'crystal'
                                            ? '#7dd3fc'
                                            : '#fde68a'
                                        }
                                        stroke="#090e1f"
                                        strokeWidth="1.5"
                                      />
                                    ))}
                                  </>
                                );
                              })()}
                            </svg>

                            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-xs">
                              <div>
                                <span className="text-slate-400">Mín: </span>
                                <strong className="font-mono-num text-slate-200">
                                  {minChartVal}
                                </strong>
                              </div>
                              <div className="text-center">
                                <span className="text-slate-400">Prom: </span>
                                <strong className="font-mono-num text-emerald-300">
                                  {avgChartVal}
                                </strong>
                              </div>
                              <div className="text-right">
                                <span className="text-slate-400">Máx: </span>
                                <strong className="font-mono-num text-amber-300">
                                  {maxChartVal}
                                </strong>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Historial de Transacciones (Máximo 40 transacciones por caso; la 41 se elimina automáticamente) */}
                    <div
                      data-testid="comercio-market-history-panel"
                      className="lg:col-span-7 p-4 rounded-xl bg-slate-900/95 border border-slate-700/80 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                        <h4 className="text-base font-extrabold text-white">
                          {marketSegmentTab === 'ships_defenses'
                            ? lang === 'en'
                              ? `Market History — Ships & Defenses (${activeSegmentHistoryDesc.length}/${MAX_MARKET_HISTORY_PER_CASE})`
                              : `Historial del Mercado — Naves y Defensas (${activeSegmentHistoryDesc.length}/${MAX_MARKET_HISTORY_PER_CASE})`
                            : lang === 'en'
                            ? `Market History — Crystal Sales (${activeSegmentHistoryDesc.length}/${MAX_MARKET_HISTORY_PER_CASE})`
                            : `Historial del Mercado — Ventas de Crystal (${activeSegmentHistoryDesc.length}/${MAX_MARKET_HISTORY_PER_CASE})`}
                        </h4>
                        <span className="px-2.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-xs text-slate-300 font-semibold">
                          {lang === 'en'
                            ? `Max ${MAX_MARKET_HISTORY_PER_CASE} transactions`
                            : `Máximo ${MAX_MARKET_HISTORY_PER_CASE} transacciones`}
                        </span>
                      </div>

                      <div
                        data-testid={`comercio-history-list-${marketSegmentTab}`}
                        className="rounded-xl bg-slate-950 border border-slate-800 divide-y divide-slate-800/80 max-h-48 overflow-y-auto"
                      >
                        {activeSegmentHistoryDesc.length === 0 ? (
                          <div className="py-8 px-4 text-center text-sm text-slate-400">
                            {lang === 'en'
                              ? 'No completed transactions in this market segment yet.'
                              : 'Aún no hay transacciones registradas en este segmento del mercado.'}
                          </div>
                        ) : (
                          activeSegmentHistoryDesc.map((tx, idx) => (
                            <div
                              key={tx.id}
                              data-testid={`market-history-row-${idx}`}
                              className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm hover:bg-slate-900/60"
                            >
                              <div className="min-w-0 space-y-0.5">
                                <div className="font-bold text-white flex items-center gap-2">
                                  <span className="text-xs font-mono-num text-slate-400">
                                    #{idx + 1}
                                  </span>
                                  <span>{tx.itemNameEs}</span>
                                </div>
                                <div className="text-xs text-slate-300">
                                  {lang === 'en' ? 'Seller:' : 'Vendedor:'}{' '}
                                  <strong className="text-amber-200">{tx.sellerName}</strong> →{' '}
                                  {lang === 'en' ? 'Buyer:' : 'Comprador:'}{' '}
                                  <strong className="text-emerald-300">{tx.buyerName}</strong>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <div className="font-mono-num font-extrabold text-sm text-amber-300">
                                  {tx.priceBlocks.toLocaleString()} BLOCK
                                </div>
                                <div className="text-xs text-slate-400">
                                  {new Date(tx.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                  })}
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

          {/* TAB 12: SUPER ARMAS DE LA BASE (NIVEL DE BASE >= 5 · CAPACIDAD 5 · NIVELES 1-3 (+25% PODER POR NIVEL) · DURACIÓN 2 MINUTOS · ENFRIAMIENTO INDIVIDUAL 2 MIN · TAMAÑO 100 · ALCANCE +10% BASE) */}
          {activeTab === 'super_weapons' &&
            (() => {
              const baseLevel = myBase?.level || 0;
              const storedSuperWeapons = Array.isArray(myBase?.superWeapons)
                ? myBase.superWeapons
                : [];
              const activeSw = myBase?.activeSuperWeapon || null;
              const purchaseCheck = canPurchaseSuperWeaponForBase(
                baseLevel,
                storedSuperWeapons.length
              );
              const baseReach = baseLevel > 0 ? getBaseCapacities(baseLevel).maxDefenseRadius : 265;
              const superWeaponReach =
                baseLevel > 0 ? getSuperWeaponRangeThresholdForBaseLevel(baseLevel) : 292;
              const superWeaponCatalogList = Object.values(SUPER_WEAPON_CATALOG);
              const readyWeaponsCount = storedSuperWeapons.filter(
                (w) =>
                  (w.remainingUses ?? SUPER_WEAPON_MAX_USES) > 0 &&
                  getSuperWeaponCooldownRemainingMs(w.cooldownUntil, Date.now()) <= 0
              ).length;

              return (
                <div
                  data-testid="super-weapons-drawer-section"
                  className="space-y-4 text-sm text-slate-100"
                >
                  {/* Encabezado de Reglas y Estado del Arsenal de Super Armas */}
                  <div className="p-4 rounded-xl bg-slate-900/95 border border-amber-500/40 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 flex-1 min-w-[260px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-amber-300">
                          {lang === 'en'
                            ? 'Base Super Weapons Arsenal'
                            : 'Arsenal de Super Armas de la Base'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-extrabold border ${
                            baseLevel >= SUPER_WEAPON_MIN_BASE_LEVEL
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                              : 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                          }`}
                        >
                          {lang === 'en'
                            ? `Requirement: Base Lv ${SUPER_WEAPON_MIN_BASE_LEVEL}+ (Your Base: Lv ${baseLevel})`
                            : `Requisito: Base Nivel ${SUPER_WEAPON_MIN_BASE_LEVEL}+ (Tu Base: Nivel ${baseLevel})`}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-xs font-mono-num font-extrabold text-sky-300">
                          {lang === 'en'
                            ? `Capacity: ${storedSuperWeapons.length} / ${MAX_BASE_SUPER_WEAPONS} · Ready: ${readyWeaponsCount} · Up to ${SUPER_WEAPON_MAX_USES} uses each`
                            : `Capacidad: ${storedSuperWeapons.length} / ${MAX_BASE_SUPER_WEAPONS} · Hábiles: ${readyWeaponsCount} · Hasta ${SUPER_WEAPON_MAX_USES} usos c/u`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {lang === 'en'
                          ? `Super Weapons only attack enemies with whom you are at war (they do not attack Titanus or Pirate ships). Each reaches up to Level ${SUPER_WEAPON_MAX_LEVEL} (+25% power per level) and can be used up to ${SUPER_WEAPON_MAX_USES} times. Each Super Weapon lasts 2 minutes when used and has an individual 2-minute cooldown after use (other ready Super Weapons can be used without waiting). Size ${SUPER_WEAPON_VISUAL_SIZE} (+20% height & enhanced robustness), 3s light-ray/sparkles/plasma emergence, vanish flash on completion, and range threshold +10% greater than your base reach (${superWeaponReach} u vs ${baseReach} u). Only 1 Super Weapon can be active at a time on your base.`
                          : `Las Super Armas no atacan a la Super Nave Titanus ni a las naves piratas; solo atacan a enemigos con quienes estés en guerra. Cada Super Arma alcanza hasta el Nivel ${SUPER_WEAPON_MAX_LEVEL} (+25% poder por cada nivel) y se puede usar hasta ${SUPER_WEAPON_MAX_USES} veces. Cuando se usa dura 2 minutos activa y luego esa arma específica tiene un enfriamiento individual de 2 minutos para volver a usarse (las demás Super Armas si están hábiles se pueden usar). Tamaño ${SUPER_WEAPON_VISUAL_SIZE} (+20% altura y mayor robustez), aparición de 3s con rayo de luz, destellos y plasma desde un lado al azar de la base, destello de disipación al desaparecer, y umbral de alcance 10% mayor que el de tu base (${superWeaponReach} u vs ${baseReach} u). Solo 1 Super Arma puede estar visible y actuando a la vez en cada base.`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <div className="px-3 py-2 rounded-xl bg-slate-950 border border-amber-500/45 flex items-center gap-2">
                        <BlockCoinIcon className="w-5 h-5" />
                        <div>
                          <div className="text-[11px] text-slate-400 font-semibold">BLOCK</div>
                          <div className="text-sm font-mono-num font-extrabold text-amber-300">
                            {Math.floor(currentPlayer.blocks).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-slate-950 border border-sky-500/45 flex items-center gap-2">
                        <EnergyCrystalIcon className="w-5 h-5" />
                        <div>
                          <div className="text-[11px] text-slate-400 font-semibold">Crystal</div>
                          <div className="text-sm font-mono-num font-extrabold text-sky-300">
                            {Math.floor(currentPlayer.crystals).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Estado si hay una Super Arma Activa ahora mismo en la Base */}
                  {activeSw && (() => {
                    const isActiveAtomic = activeSw.typeId === 'atomic_plasma';
                    const apState = activeSw.atomicPlasmaState || 'ready_to_aim';
                    const isEmerging = Date.now() < activeSw.emergenceEndsAt;
                    return (
                      <div
                        data-testid="active-super-weapon-banner"
                        className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                          isActiveAtomic
                            ? 'bg-sky-950/60 border-sky-300/70'
                            : 'bg-emerald-950/50 border-emerald-400/60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <SuperWeapon25DPreviewCanvas
                            typeId={activeSw.typeId}
                            level={activeSw.level}
                            width={72}
                            height={56}
                          />
                          <div>
                            <div
                              className={`text-sm font-extrabold flex items-center gap-2 ${
                                isActiveAtomic ? 'text-sky-200' : 'text-emerald-300'
                              }`}
                            >
                              <span>
                                {isActiveAtomic
                                  ? `☄️ ${SUPER_WEAPON_CATALOG[activeSw.typeId]?.name} (Nivel ${activeSw.level}) — ${
                                      apState === 'ready_to_aim'
                                        ? lang === 'en'
                                          ? 'DEPLOYED & READY TO AIM'
                                          : 'DESPLEGADO · LISTO PARA APUNTAR'
                                        : apState === 'charging'
                                        ? lang === 'en'
                                          ? 'CHARGING 4s...'
                                          : 'CARGANDO ENERGÍA 4s...'
                                        : apState === 'flying'
                                        ? lang === 'en'
                                          ? 'COMET IN FLIGHT'
                                          : 'COMETA EN VUELO'
                                        : apState === 'expanding'
                                        ? lang === 'en'
                                          ? `PLASMA DOME EXPANDING (${ATOMIC_PLASMA_MAX_DOME_RADIUS.toLocaleString()} u)`
                                          : `CÚPULA DE PLASMA EXPANDIENDO (${ATOMIC_PLASMA_MAX_DOME_RADIUS.toLocaleString()} u)`
                                        : lang === 'en'
                                        ? 'DOME FADING OUT (4s)'
                                        : 'CÚPULA DISIPÁNDOSE (4s)'
                                    }`
                                  : `⚡ ${SUPER_WEAPON_CATALOG[activeSw.typeId]?.name} (Nivel ${activeSw.level}) — ${
                                      lang === 'en'
                                        ? 'ACTIVE ON YOUR BASE (2 MIN DURATION)'
                                        : 'ACTIVA EN TU BASE (2 MIN DURACIÓN)'
                                    }`}
                              </span>
                            </div>
                            <div className="text-xs text-slate-300">
                              {isActiveAtomic
                                ? lang === 'en'
                                  ? `Full-map targeting · Expanding plasma dome up to ${ATOMIC_PLASMA_MAX_DOME_RADIUS.toLocaleString()} u · Can deactivate before firing without losing it.`
                                  : `Alcance global en todo el mapa · Cúpula de plasma hasta ${ATOMIC_PLASMA_MAX_DOME_RADIUS.toLocaleString()} u · Puedes desactivarlo antes de disparar sin perderlo.`
                                : lang === 'en'
                                ? `Active reach: ${activeSw.rangeThreshold} u (+10% base threshold) · Only 1 Super Weapon can act at a time.`
                                : `Alcance activo: ${activeSw.rangeThreshold} u (+10% umbral base) · Solo 1 Super Arma puede actuar a la vez.`}
                            </div>
                          </div>
                        </div>

                        {isActiveAtomic && apState === 'ready_to_aim' && (
                          <div className="flex items-center gap-2 shrink-0">
                            {onStartAtomicPlasmaAim && (
                              <button
                                type="button"
                                data-testid="drawer-select-atomic-plasma-aim-btn"
                                disabled={isEmerging}
                                onClick={() => onStartAtomicPlasmaAim()}
                                className="px-3.5 py-1.5 rounded-lg bg-gradient-to-b from-rose-400 to-rose-600 hover:from-rose-300 hover:to-rose-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-extrabold shadow cursor-pointer"
                              >
                                {lang === 'en' ? '🎯 Select Crosshair' : '🎯 Seleccionar Mira'}
                              </button>
                            )}
                            <button
                              type="button"
                              data-testid="drawer-deactivate-atomic-plasma-btn"
                              onClick={() => void onAction('deactivate_super_weapon', {})}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold cursor-pointer"
                            >
                              {lang === 'en' ? 'Deactivate' : 'Desactivar'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Estado si el Escudo Anti Atomic está activo recubriendo la Base */}
                  {myBase?.activeAntiAtomicShield &&
                    myBase.activeAntiAtomicShield.expiresAt > Date.now() && (() => {
                      const shield = myBase.activeAntiAtomicShield!;
                      const remSec = Math.max(0, Math.ceil((shield.expiresAt - Date.now()) / 1000));
                      return (
                        <div
                          data-testid="active-anti-atomic-shield-banner"
                          className="p-3.5 rounded-xl border bg-emerald-950/65 border-emerald-400/75 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <SuperWeapon25DPreviewCanvas
                              typeId="anti_atomic_shield"
                              level={1}
                              width={72}
                              height={56}
                            />
                            <div>
                              <div className="text-sm font-extrabold text-emerald-300 flex items-center gap-2">
                                <span>
                                  🛡 {lang === 'en' ? 'Anti-Atomic Shield Active on Your Base' : 'Escudo Anti Atomic Activo Recubriendo tu Base'} ({remSec}s)
                                </span>
                              </div>
                              <div className="text-xs text-emerald-100/90">
                                {lang === 'en'
                                  ? 'Transparent green plasma shield coating your base · Reduces every Atomic Plasma damage tick by 40% for the entire impact duration.'
                                  : 'Escudo de plasma color verde y transparente que recubre tu base · Disminuye en un 40% cada daño sufrido por el disparo de Atomic Plasma a la base.'}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                  {/* Mis Super Armas Almacenadas en la Base (Mejorar hasta Nivel 3 o Activar) */}
                  <div className="p-4 rounded-xl bg-slate-900/95 border border-sky-500/35 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                      <h3 className="text-sm font-extrabold text-sky-300 uppercase tracking-wider">
                        {lang === 'en'
                          ? `Your Stored Super Weapons (${storedSuperWeapons.length}/${MAX_BASE_SUPER_WEAPONS})`
                          : `Tus Super Armas en la Base (${storedSuperWeapons.length}/${MAX_BASE_SUPER_WEAPONS}) — Enfriamiento Individual por Arma`}
                      </h3>
                      <span className="text-xs text-slate-400">
                        {lang === 'en'
                          ? 'Also accessible via the round quick-launch buttons next to the Menu button'
                          : 'También disponibles en los botones circulares junto al botón de Menú abajo'}
                      </span>
                    </div>

                    {storedSuperWeapons.length === 0 ? (
                      <div className="py-5 px-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center text-xs text-slate-400">
                        {lang === 'en'
                          ? 'You do not have any Super Weapons stored yet. Buy one from the catalog below (requires Base Level 5+).'
                          : 'Aún no tienes Super Armas almacenadas en tu base. Adquiere una en el catálogo de abajo (requiere Base Nivel 5 o superior).'}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {storedSuperWeapons.map((sw) => {
                          const spec = SUPER_WEAPON_CATALOG[sw.typeId];
                          const effSwPricing = getEffectiveSuperWeaponPricing(
                            sw.typeId,
                            world.gameplayPricing
                          );
                          const stats = getSuperWeaponStatsForLevel(sw.typeId, sw.level);
                          const isAtomicPlasma = sw.typeId === 'atomic_plasma';
                          const isAntiAtomicShield = sw.typeId === 'anti_atomic_shield';
                          const maxUsesForSw = isAtomicPlasma
                            ? ATOMIC_PLASMA_MAX_USES
                            : isAntiAtomicShield
                            ? ANTI_ATOMIC_SHIELD_MAX_USES
                            : SUPER_WEAPON_MAX_USES;
                          const canUpgrade =
                            !isAntiAtomicShield && sw.level < SUPER_WEAPON_MAX_LEVEL;
                          const nextLv = sw.level + 1;
                          const upgBlocks = Math.round(effSwPricing.upgradeCostBlocks * sw.level);
                          const upgCrystals = Math.round(effSwPricing.upgradeCostCrystals * sw.level);
                          const canAffordUpgrade =
                            canUpgrade &&
                            currentPlayer.blocks >= upgBlocks &&
                            currentPlayer.crystals >= upgCrystals &&
                            baseLevel >= SUPER_WEAPON_MIN_BASE_LEVEL;
                          const canAffordUse =
                            currentPlayer.blocks >= effSwPricing.useCostBlocks &&
                            currentPlayer.crystals >= effSwPricing.useCostCrystals;
                          const remUses = sw.remainingUses ?? maxUsesForSw;
                          const swCooldownRemMs = getSuperWeaponCooldownRemainingMs(
                            sw.cooldownUntil,
                            Date.now()
                          );
                          const isThisShieldActive = Boolean(
                            isAntiAtomicShield &&
                              myBase?.activeAntiAtomicShield &&
                              myBase.activeAntiAtomicShield.expiresAt > Date.now()
                          );
                          const isThisWeaponActive =
                            activeSw?.id === sw.id || isThisShieldActive;
                          const isThisAtomicReady =
                            isAtomicPlasma &&
                            activeSw?.id === sw.id &&
                            activeSw?.atomicPlasmaState === 'ready_to_aim';
                          const isSwOnIndividualCooldown =
                            !isThisWeaponActive && !isAntiAtomicShield && swCooldownRemMs > 0;
                          const swCooldownRemSec = Math.ceil(swCooldownRemMs / 1000);

                          return (
                            <div
                              key={sw.id}
                              data-testid={`stored-super-weapon-card-${sw.id}`}
                              className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                                isAtomicPlasma
                                  ? 'bg-gradient-to-br from-slate-950 via-[#0d1a33] to-slate-950 border-sky-400/55'
                                  : isAntiAtomicShield
                                  ? 'bg-gradient-to-br from-slate-950 via-emerald-950/45 to-slate-950 border-emerald-400/60'
                                  : 'bg-slate-950 border-slate-800'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <SuperWeapon25DPreviewCanvas
                                  typeId={sw.typeId}
                                  level={sw.level}
                                  width={82}
                                  height={64}
                                />
                                <div className="space-y-0.5 min-w-0">
                                  <div className="font-extrabold text-white text-sm flex flex-wrap items-center gap-1.5">
                                    <span className="truncate">
                                      {lang === 'en' ? spec.nameEn : spec.name}
                                    </span>
                                    {!isAntiAtomicShield && (
                                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[10px] font-mono-num text-amber-300">
                                        Nv. {sw.level}/{SUPER_WEAPON_MAX_LEVEL}
                                      </span>
                                    )}
                                    <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-[10px] font-mono-num text-sky-300">
                                      {lang === 'en' ? 'Uses' : 'Activaciones'}: {remUses}/{maxUsesForSw}
                                    </span>
                                    {isSwOnIndividualCooldown && (
                                      <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/50 text-[10px] font-mono-num text-rose-300">
                                        {lang === 'en' ? 'Cooldown' : 'Enfriamiento'}: {swCooldownRemSec}s
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-emerald-300 font-semibold">
                                    {sw.typeId === 'orbital_missile_launcher' &&
                                      (lang === 'en'
                                        ? `Missile Power: ${stats.power} (${ORBITAL_MISSILE_SALVO_COUNT} missiles in 3s · 5s rest · 2m active)`
                                        : `Poder Misil: ${stats.power} (${ORBITAL_MISSILE_SALVO_COUNT} misiles en 3s · 5s descanso · 2 min activa)`)}
                                    {sw.typeId === 'freezing_tower' &&
                                      (lang === 'en'
                                        ? `Freezes up to 10 ships (Power ${stats.power} · -30% speed/fire for 5s every 10s · 2m active)`
                                        : `Congela hasta 10 naves (Poder ${stats.power} · -30% vel/disparo por 5s cada 10s · 2 min activa)`)}
                                    {sw.typeId === 'nano_repair_tower' &&
                                      (lang === 'en'
                                        ? `7 Nanobots (size 14): Repair ${stats.repairPerSecond} life/s for 10s (2m active)`
                                        : `7 Nanobots (tamaño 14): Reparan ${stats.repairPerSecond} vida/s por 10s (2 min activa)`)}
                                    {sw.typeId === 'laser_destroyer' &&
                                      (lang === 'en'
                                        ? `Continuous Laser: Power ${stats.power} (up to 15 ships · 4s every 10s · 2m active)`
                                        : `Láser Continuo: Poder ${stats.power} (hasta 15 naves · 4s cada 10s · 2 min activa)`)}
                                    {sw.typeId === 'atomic_plasma' &&
                                      (lang === 'en'
                                        ? `Impact: ${stats.power} · Dome ≤20k: ${Math.round(700 * stats.powerMultiplier)} · >20k–30k: ${Math.round(400 * stats.powerMultiplier)} (every 3s · 1 single use · Manual)`
                                        : `Impacto: ${stats.power} · Cúpula ≤20k: ${Math.round(700 * stats.powerMultiplier)} · >20k–30k: ${Math.round(400 * stats.powerMultiplier)} (cada 3s · 1 solo uso · Manual)`)}
                                    {sw.typeId === 'anti_atomic_shield' &&
                                      (lang === 'en'
                                        ? 'Green transparent plasma shield · -40% Atomic Plasma damage · Manual or Auto on Atomic launch (3 activations)'
                                        : 'Escudo de plasma verde y transparente · -40% daño de Atomic Plasma · Manual o Auto al lanzarse Atomic Plasma (3 activaciones)')}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col items-end gap-1.5 shrink-0">
                                {isThisAtomicReady ? (
                                  <div className="flex items-center gap-1.5">
                                    {onStartAtomicPlasmaAim && (
                                      <button
                                        type="button"
                                        data-testid={`aim-super-weapon-btn-${sw.id}`}
                                        disabled={Boolean(activeSw && Date.now() < activeSw.emergenceEndsAt)}
                                        onClick={() => onStartAtomicPlasmaAim()}
                                        className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-rose-400 to-rose-600 hover:from-rose-300 hover:to-rose-500 disabled:opacity-45 text-white text-xs font-extrabold shadow cursor-pointer"
                                      >
                                        {lang === 'en' ? '🎯 Aim' : '🎯 Mira'}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      data-testid={`deactivate-super-weapon-btn-${sw.id}`}
                                      onClick={() => void onAction('deactivate_super_weapon', {})}
                                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold cursor-pointer"
                                    >
                                      {lang === 'en' ? 'Off' : 'Desactivar'}
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    data-testid={`activate-super-weapon-btn-${sw.id}`}
                                    disabled={
                                      (isAntiAtomicShield ? isThisShieldActive : Boolean(activeSw)) ||
                                      isSwOnIndividualCooldown ||
                                      remUses <= 0 ||
                                      baseLevel < SUPER_WEAPON_MIN_BASE_LEVEL ||
                                      !canAffordUse
                                    }
                                    onClick={() =>
                                      void onAction('activate_super_weapon', {
                                        superWeaponId: sw.id,
                                        typeId: sw.typeId,
                                      })
                                    }
                                    className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 text-xs font-extrabold shadow cursor-pointer"
                                  >
                                    {isAntiAtomicShield
                                      ? isThisShieldActive
                                        ? lang === 'en'
                                          ? 'Shield Active'
                                          : 'Escudo Activo'
                                        : lang === 'en'
                                        ? `Activate Shield (${remUses}/${maxUsesForSw})`
                                        : `Activar Escudo (${remUses}/${maxUsesForSw})`
                                      : activeSw
                                      ? lang === 'en'
                                        ? '1 Active Limit'
                                        : '1 Activa en Curso'
                                      : isSwOnIndividualCooldown
                                      ? lang === 'en'
                                        ? `Cooldown (${swCooldownRemSec}s)`
                                        : `Espera ${swCooldownRemSec}s (2 min)`
                                      : isAtomicPlasma
                                      ? lang === 'en'
                                        ? 'Deploy Atomic (1/1)'
                                        : 'Activar Cañón (1/1)'
                                      : lang === 'en'
                                      ? `Deploy 2m (${remUses}/${maxUsesForSw})`
                                      : `Usar 2 min (${remUses}/${maxUsesForSw})`}
                                  </button>
                                )}

                                {isAntiAtomicShield ? (
                                  <span className="px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-500/45 text-[10px] font-bold text-emerald-300">
                                    {lang === 'en'
                                      ? 'AUTO-ACTIVATES ON ATOMIC LAUNCH IF AUTO IS ON'
                                      : 'SE ACTIVA SÍ O SÍ ANTE ATOMIC PLASMA SI AUTO ESTÁ ACTIVO'}
                                  </span>
                                ) : canUpgrade ? (
                                  <button
                                    type="button"
                                    data-testid={`upgrade-super-weapon-btn-${sw.id}`}
                                    disabled={!canAffordUpgrade || isThisWeaponActive}
                                    onClick={() =>
                                      void onAction('upgrade_super_weapon', {
                                        superWeaponId: sw.id,
                                      })
                                    }
                                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 disabled:opacity-40 disabled:cursor-not-allowed text-amber-200 text-[11px] font-bold cursor-pointer"
                                  >
                                    {lang === 'en' ? `Upgrade Lv.${nextLv}` : `Mejorar Nv.${nextLv}`} (+25%) · {upgBlocks} BL / {upgCrystals} CR
                                  </button>
                                ) : (
                                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-bold text-amber-300">
                                    {lang === 'en' ? 'MAX LEVEL (LV.3 · +50%)' : 'NIVEL MÁXIMO (NV.3 · +50%)'}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* SUPER ARMA COMPRABLE POR CANTIDADES: SALTO GALÁCTICO ("SALTO G" · DESDE NIVEL 5 DE LA BASE · CONSUME 200 DE CRYSTAL AL USARSE · HASTA 35 NAVES EN 3 SEGUNDOS) */}
                  {(() => {
                    const ownedJumps = Math.max(
                      0,
                      Math.floor(Number(currentPlayer.galacticJumps ?? myBase?.galacticJumps ?? 0))
                    );
                    const effJumpPricing = getEffectiveSuperWeaponPricing(
                      'galactic_jump',
                      world.gameplayPricing
                    );
                    const jumpCost = calculateGalacticJumpPurchaseCost(jumpPurchaseQty, {
                      unitCostBlocks: effJumpPricing.costBlocks,
                      unitCostCrystals: effJumpPricing.costCrystals,
                    });
                    const jumpCheck = canPurchaseGalacticJumps({
                      hasBase: Boolean(myBase),
                      baseIsDestroyed: Boolean(myBase?.isDestroyed),
                      baseLevel,
                      quantity: jumpPurchaseQty,
                      playerBlocks: currentPlayer.blocks,
                      playerCrystals: currentPlayer.crystals,
                      unitCostBlocks: effJumpPricing.costBlocks,
                      unitCostCrystals: effJumpPricing.costCrystals,
                    });
                    const jumpUseCrystals =
                      effJumpPricing.useCostCrystals ?? GALACTIC_JUMP_USE_CRYSTAL_COST;
                    const jumpUseBlocks = effJumpPricing.useCostBlocks ?? 0;

                    return (
                      <div
                        data-testid="catalog-super-weapon-card-galactic_jump"
                        className="p-4 rounded-xl border-2 border-fuchsia-400/70 bg-gradient-to-br from-[#1b0e36]/95 via-[#0f172a]/98 to-[#0c233a]/95 shadow-[0_0_24px_rgba(192,132,252,0.28)] space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3.5">
                          <div className="flex items-start gap-3.5 flex-1 min-w-[260px]">
                            <div className="w-[120px] h-[96px] rounded-xl bg-slate-950/90 border border-fuchsia-400/45 flex items-center justify-center shrink-0 relative overflow-hidden">
                              <svg viewBox="0 0 120 96" className="w-full h-full">
                                <defs>
                                  <radialGradient id="gJumpCore" cx="50%" cy="50%" r="50%">
                                    <stop offset="0%" stopColor="#ffffff" />
                                    <stop offset="35%" stopColor="#38bdf8" />
                                    <stop offset="70%" stopColor="#a855f7" />
                                    <stop offset="100%" stopColor="rgba(168,85,247,0)" />
                                  </radialGradient>
                                </defs>
                                <circle cx="34" cy="48" r="24" fill="url(#gJumpCore)" opacity="0.88" />
                                <ellipse cx="34" cy="48" rx="18" ry="26" fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="5 3" />
                                <ellipse cx="34" cy="48" rx="10" ry="16" fill="none" stroke="#e879f9" strokeWidth="1.8" />
                                <path d="M 48 48 C 60 32, 66 32, 76 48" fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeDasharray="4 2" />
                                <path d="M 48 48 C 60 64, 66 64, 76 48" fill="none" stroke="#c084fc" strokeWidth="2.4" strokeDasharray="4 2" />
                                <circle cx="88" cy="48" r="24" fill="url(#gJumpCore)" opacity="0.95" />
                                <ellipse cx="88" cy="48" rx="19" ry="27" fill="none" stroke="#e879f9" strokeWidth="2.4" />
                                <ellipse cx="88" cy="48" rx="11" ry="17" fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="4 3" />
                                <polygon points="94,48 82,42 85,48 82,54" fill="#ffffff" />
                              </svg>
                            </div>
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-base font-extrabold text-white">
                                    {lang === 'en' ? '⚡ Galactic Jump (Salto G)' : '⚡ Salto Galáctico (Salto G)'}
                                  </h4>
                                  <span className="px-2 py-0.5 rounded bg-fuchsia-500/25 border border-fuchsia-300/70 text-[10px] font-black uppercase tracking-wider text-fuchsia-200">
                                    {lang === 'en'
                                      ? `BASE LV.${GALACTIC_JUMP_MIN_BASE_LEVEL}+ · CONSUMES ${jumpUseCrystals} CRYSTAL PER USE · UP TO ${GALACTIC_JUMP_MAX_SHIPS} SHIPS IN ${GALACTIC_JUMP_DURATION_SEC}s`
                                      : `DESDE BASE NV.${GALACTIC_JUMP_MIN_BASE_LEVEL}+ · CONSUME ${jumpUseCrystals} CRYSTAL AL USAR · HASTA ${GALACTIC_JUMP_MAX_SHIPS} NAVES EN ${GALACTIC_JUMP_DURATION_SEC}s`}
                                  </span>
                                </div>
                                <span
                                  data-testid="owned-galactic-jumps-badge"
                                  className="px-2.5 py-1 rounded-lg bg-fuchsia-500/25 border border-fuchsia-300/65 text-xs font-extrabold text-fuchsia-200 font-mono-num"
                                >
                                  {lang === 'en'
                                    ? `Available Jumps: ${ownedJumps}`
                                    : `Saltos Disponibles: ${ownedJumps}`}
                                </span>
                              </div>
                              <p className="text-xs text-slate-200 leading-relaxed">
                                {lang === 'en'
                                  ? `Requires Base Level ${GALACTIC_JUMP_MIN_BASE_LEVEL}+ to purchase and consumes ${jumpUseCrystals} Crystal${jumpUseBlocks > 0 ? ` + ${jumpUseBlocks} Block` : ''} each time a jump is executed. Select your ships and teleport them from one point to another in ${GALACTIC_JUMP_DURATION_SEC} seconds: they vanish from their current location with a quantum implosion effect and materialize ${GALACTIC_JUMP_DURATION_SEC} seconds later at the point you click. Each Galactic Jump carries up to ${GALACTIC_JUMP_MAX_SHIPS} ships (if you select more than ${GALACTIC_JUMP_MAX_SHIPS}, ${GALACTIC_JUMP_MAX_SHIPS} ships are chosen at random).`
                                  : `Solo se puede comprar desde el Nivel ${GALACTIC_JUMP_MIN_BASE_LEVEL} de la Base y cuando se usa consume ${jumpUseCrystals} de Crystal${jumpUseBlocks > 0 ? ` + ${jumpUseBlocks} Block` : ''}. Permite seleccionar tus naves y aparecerlas de un punto a otro en ${GALACTIC_JUMP_DURATION_SEC} segundos: desaparecen con un efecto de vórtice cuántico y aparecen a los ${GALACTIC_JUMP_DURATION_SEC} segundos en el punto que señales con un efecto de materialización combinado. Cada Salto permite llevar hasta ${GALACTIC_JUMP_MAX_SHIPS} naves (si seleccionas más cantidad, toma al azar ${GALACTIC_JUMP_MAX_SHIPS} naves).`}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] font-mono-num">
                                <span
                                  className={`px-2 py-0.5 rounded border ${
                                    baseLevel >= GALACTIC_JUMP_MIN_BASE_LEVEL
                                      ? 'bg-emerald-950/70 border-emerald-400/50 text-emerald-200'
                                      : 'bg-rose-950/70 border-rose-400/60 text-rose-200'
                                  }`}
                                >
                                  {lang === 'en'
                                    ? `Requirement: Base Lv.${GALACTIC_JUMP_MIN_BASE_LEVEL}+ (Your Base: Lv.${baseLevel})`
                                    : `Requisito: Base Nv.${GALACTIC_JUMP_MIN_BASE_LEVEL}+ (Tu Base: Nv.${baseLevel})`}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-slate-950 border border-sky-400/50 text-sky-200">
                                  {lang === 'en'
                                    ? `Consumption per Jump: ${jumpUseCrystals} Crystal${jumpUseBlocks > 0 ? ` + ${jumpUseBlocks} Block` : ''}`
                                    : `Consumo al Usar: ${jumpUseCrystals} Crystal${jumpUseBlocks > 0 ? ` + ${jumpUseBlocks} Block` : ''}`}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-slate-950 border border-fuchsia-400/50 text-fuchsia-200">
                                  {lang === 'en'
                                    ? `Capacity: Up to ${GALACTIC_JUMP_MAX_SHIPS} ships (${GALACTIC_JUMP_DURATION_SEC}s)`
                                    : `Capacidad: Hasta ${GALACTIC_JUMP_MAX_SHIPS} naves (${GALACTIC_JUMP_DURATION_SEC}s)`}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-slate-950 border border-amber-400/50 text-amber-200">
                                  {lang === 'en'
                                    ? `Unit Price: ${effJumpPricing.costBlocks} BLOCK + ${effJumpPricing.costCrystals} Crystal`
                                    : `Precio Unitario: ${effJumpPricing.costBlocks} BLOCK + ${effJumpPricing.costCrystals} Crystal`}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-fuchsia-500/30">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold text-fuchsia-200">
                              {lang === 'en' ? 'Quantity to buy:' : 'Cantidad a comprar:'}
                            </span>
                            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-fuchsia-400/45">
                              <button
                                type="button"
                                data-testid="galactic-jump-qty-dec"
                                onClick={() => setJumpPurchaseQty((q) => Math.max(1, q - 1))}
                                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold cursor-pointer"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min={1}
                                max={GALACTIC_JUMP_MAX_BATCH_PURCHASE}
                                data-testid="galactic-jump-qty-input"
                                value={jumpPurchaseQty}
                                onChange={(e) => {
                                  const v = Math.floor(Number(e.target.value) || 1);
                                  setJumpPurchaseQty(
                                    Math.max(1, Math.min(GALACTIC_JUMP_MAX_BATCH_PURCHASE, v))
                                  );
                                }}
                                className="w-14 text-center bg-transparent text-white font-mono-num font-extrabold text-xs focus:outline-none"
                              />
                              <button
                                type="button"
                                data-testid="galactic-jump-qty-inc"
                                onClick={() =>
                                  setJumpPurchaseQty((q) =>
                                    Math.min(GALACTIC_JUMP_MAX_BATCH_PURCHASE, q + 1)
                                  )
                                }
                                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                            <div className="flex items-center gap-1">
                              {[1, 3, 5, 10].map((presetQty) => (
                                <button
                                  key={presetQty}
                                  type="button"
                                  data-testid={`galactic-jump-preset-${presetQty}`}
                                  onClick={() => setJumpPurchaseQty(presetQty)}
                                  className={`px-2 py-1 rounded text-[11px] font-mono-num font-bold cursor-pointer border ${
                                    jumpPurchaseQty === presetQty
                                      ? 'bg-fuchsia-500 text-slate-950 border-fuchsia-200'
                                      : 'bg-slate-900 hover:bg-slate-800 text-fuchsia-200 border-fuchsia-500/35'
                                  }`}
                                >
                                  x{presetQty}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-3 text-xs font-mono-num font-extrabold">
                              <span className="flex items-center gap-1 text-amber-300">
                                <BlockCoinIcon className="w-4 h-4" />
                                {jumpCost.costBlocks.toLocaleString()} BLOCK
                              </span>
                              <span className="flex items-center gap-1 text-sky-300">
                                <EnergyCrystalIcon className="w-4 h-4" />
                                {jumpCost.costCrystals.toLocaleString()} Crystal
                              </span>
                            </div>

                            <button
                              type="button"
                              data-testid="buy-galactic-jump-btn"
                              disabled={!jumpCheck.allowed}
                              title={!jumpCheck.allowed ? jumpCheck.reason : undefined}
                              onClick={() =>
                                void onAction('buy_galactic_jumps', {
                                  quantity: jumpCost.quantity,
                                })
                              }
                              className="px-4 py-2 rounded-lg bg-gradient-to-b from-fuchsia-300 via-fuchsia-400 to-purple-600 hover:from-white hover:to-fuchsia-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 text-xs font-black shadow-md cursor-pointer transition-all"
                            >
                              {!myBase
                                ? lang === 'en'
                                  ? 'Requires Active Base'
                                  : 'Requiere Base Activa'
                                : baseLevel < GALACTIC_JUMP_MIN_BASE_LEVEL
                                ? lang === 'en'
                                  ? `Requires Base Lv.${GALACTIC_JUMP_MIN_BASE_LEVEL}`
                                  : `Requiere Base Nv.${GALACTIC_JUMP_MIN_BASE_LEVEL}`
                                : lang === 'en'
                                ? `Buy ${jumpCost.quantity} Galactic Jump${jumpCost.quantity > 1 ? 's' : ''}`
                                : `Comprar ${jumpCost.quantity} Salto${jumpCost.quantity > 1 ? 's' : ''} Galáctico${jumpCost.quantity > 1 ? 's' : ''}`}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Catálogo para Comprar las 5 Super Armas de la Base */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {superWeaponCatalogList.map((spec) => {
                      const effSpecPricing = getEffectiveSuperWeaponPricing(
                        spec.id,
                        world.gameplayPricing
                      );
                      const lv1Stats = getSuperWeaponStatsForLevel(spec.id, 1);
                      const lv2Stats = getSuperWeaponStatsForLevel(spec.id, 2);
                      const lv3Stats = getSuperWeaponStatsForLevel(spec.id, 3);
                      const isAtomicSpec = spec.id === 'atomic_plasma';
                      const isAntiAtomicShieldSpec = spec.id === 'anti_atomic_shield';
                      const ownedOfType = storedSuperWeapons.filter(
                        (w) => w.typeId === spec.id
                      ).length;
                      const ownedShieldUsesRemaining = isAntiAtomicShieldSpec
                        ? storedSuperWeapons
                            .filter((w) => w.typeId === 'anti_atomic_shield')
                            .reduce(
                              (sum, w) => sum + Math.max(0, Number(w.remainingUses ?? ANTI_ATOMIC_SHIELD_MAX_USES)),
                              0
                            )
                        : 0;
                      const hasActiveAntiAtomicShieldNow = Boolean(
                        myBase?.activeAntiAtomicShield &&
                          myBase.activeAntiAtomicShield.expiresAt > Date.now()
                      );
                      const atomicCooldownMs = isAtomicSpec
                        ? getAtomicPlasmaRepurchaseCooldownRemainingMs(
                            currentPlayer.lastAtomicPlasmaUsedAt ??
                              currentPlayer.lastAtomicPlasmaPurchasedAt,
                            Date.now()
                          )
                        : 0;
                      const specPurchaseCheck = canPurchaseSuperWeaponForBase(
                        {
                          baseLevel,
                          currentStoredSuperWeaponsCount: storedSuperWeapons.length,
                          typeId: spec.id,
                          lastAtomicPlasmaUsedAt: currentPlayer.lastAtomicPlasmaUsedAt,
                          lastAtomicPlasmaPurchasedAt: currentPlayer.lastAtomicPlasmaPurchasedAt,
                          storedSuperWeapons,
                          activeAntiAtomicShield: myBase?.activeAntiAtomicShield ?? null,
                          nowMs: Date.now(),
                        },
                        undefined,
                        world.gameplayPricing
                      );
                      const alreadyOwnsAtomic = isAtomicSpec && ownedOfType > 0;
                      const alreadyHasActiveOrRemainingShield =
                        isAntiAtomicShieldSpec &&
                        (ownedShieldUsesRemaining > 0 || hasActiveAntiAtomicShieldNow);
                      const canAfford =
                        specPurchaseCheck.allowed &&
                        !alreadyOwnsAtomic &&
                        !alreadyHasActiveOrRemainingShield &&
                        currentPlayer.blocks >= effSpecPricing.costBlocks &&
                        currentPlayer.crystals >= effSpecPricing.costCrystals;
                      const atomicCooldownHours = Math.ceil(atomicCooldownMs / 3_600_000);
                      const atomicCooldownDays = Math.floor(atomicCooldownHours / 24);
                      const atomicCooldownRemHours = atomicCooldownHours % 24;

                      return (
                        <div
                          key={spec.id}
                          data-testid={`catalog-super-weapon-card-${spec.id}`}
                          className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-all ${
                            isAtomicSpec
                              ? 'md:col-span-2 bg-gradient-to-br from-[#0e1b38]/95 via-[#091229]/98 to-[#1a0b1c]/95 border-sky-300/70 shadow-[0_0_24px_rgba(56,189,248,0.28)]'
                              : isAntiAtomicShieldSpec
                              ? 'md:col-span-2 bg-gradient-to-br from-[#052e16]/95 via-[#091b16]/98 to-[#062419]/95 border-emerald-400/75 shadow-[0_0_24px_rgba(74,222,128,0.25)]'
                              : 'bg-slate-900/95 border-slate-700/80 hover:border-sky-500/50'
                          }`}
                        >
                          <div className="flex items-start gap-3.5">
                            <SuperWeapon25DPreviewCanvas
                              typeId={spec.id}
                              level={1}
                              width={isAtomicSpec || isAntiAtomicShieldSpec ? 140 : 124}
                              height={isAtomicSpec || isAntiAtomicShieldSpec ? 108 : 96}
                            />
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-base font-extrabold text-white">
                                    {lang === 'en' ? spec.nameEn : spec.name}
                                  </h4>
                                  {isAtomicSpec && (
                                    <span className="px-2 py-0.5 rounded bg-rose-500/25 border border-rose-400/70 text-[10px] font-black uppercase tracking-wider text-rose-200">
                                      {lang === 'en'
                                        ? 'MOST LETHAL · 1 SINGLE USE · 5-DAY REPURCHASE'
                                        : 'MÁS LETAL · 1 SOLO USO · RECOMPRA CADA 5 DÍAS'}
                                    </span>
                                  )}
                                  {isAntiAtomicShieldSpec && (
                                    <span className="px-2 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/70 text-[10px] font-black uppercase tracking-wider text-emerald-200">
                                      {lang === 'en'
                                        ? 'GREEN TRANSPARENT PLASMA · -40% ATOMIC DAMAGE · 3 ACTIVATIONS'
                                        : 'PLASMA VERDE TRANSPARENTE · -40% DAÑO ATOMIC · 3 ACTIVACIONES'}
                                    </span>
                                  )}
                                </div>
                                {ownedOfType > 0 && (
                                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-xs font-extrabold text-emerald-300">
                                    {isAntiAtomicShieldSpec
                                      ? lang === 'en'
                                        ? `Remaining Activations: ${ownedShieldUsesRemaining}/${ANTI_ATOMIC_SHIELD_MAX_USES}`
                                        : `Activaciones Restantes: ${ownedShieldUsesRemaining}/${ANTI_ATOMIC_SHIELD_MAX_USES}`
                                      : lang === 'en'
                                      ? `In Base: ${ownedOfType}`
                                      : `En Base: ${ownedOfType}`}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed">
                                {lang === 'en' ? spec.descriptionEn : spec.description}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] font-mono-num">
                                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-sky-300">
                                  {isAtomicSpec
                                    ? lang === 'en'
                                      ? `Size: ${ATOMIC_PLASMA_VISUAL_SIZE} (+12% W/H) · Global Aim · Dome ${ATOMIC_PLASMA_MAX_DOME_RADIUS.toLocaleString()} u`
                                      : `Tamaño: ${ATOMIC_PLASMA_VISUAL_SIZE} (+12% Alto/Ancho) · Mira Global · Cúpula ${ATOMIC_PLASMA_MAX_DOME_RADIUS.toLocaleString()} u`
                                    : isAntiAtomicShieldSpec
                                    ? lang === 'en'
                                      ? 'Full Base Coating · Manual or Auto on Atomic Plasma Launch'
                                      : 'Recubre toda la Base · Activación Manual o Automática al lanzarse Atomic Plasma'
                                    : lang === 'en'
                                    ? `Size: ${SUPER_WEAPON_VISUAL_SIZE} · Reach: ${superWeaponReach} u (+10%)`
                                    : `Tamaño: ${SUPER_WEAPON_VISUAL_SIZE} · Alcance: ${superWeaponReach} u (+10%)`}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-amber-300">
                                  {spec.id === 'nano_repair_tower'
                                    ? `Nv.1: ${lv1Stats.repairPerSecond}/s · Nv.2: ${lv2Stats.repairPerSecond}/s · Nv.3: ${lv3Stats.repairPerSecond}/s`
                                    : spec.id === 'freezing_tower'
                                    ? lang === 'en'
                                      ? `Freezes ≤10 ships (-30% for 5s every 10s)`
                                      : `Congela ≤10 naves (-30% por 5s cada 10s)`
                                    : spec.id === 'atomic_plasma'
                                    ? lang === 'en'
                                      ? `Impact Nv.1: ${lv1Stats.power} · Nv.2: ${lv2Stats.power} · Nv.3: ${lv3Stats.power} | Dome: 700 / 400 (every 3s) | 4s Charge`
                                      : `Impacto Nv.1: ${lv1Stats.power} · Nv.2: ${lv2Stats.power} · Nv.3: ${lv3Stats.power} | Cúpula: 700 / 400 (cada 3s) | Carga 4s`
                                    : spec.id === 'anti_atomic_shield'
                                    ? lang === 'en'
                                      ? '-40% Atomic Plasma Damage · 3 Activations per Purchase · Lasts Full Impact Duration'
                                      : '-40% Daño de Atomic Plasma a la Base · Hasta 3 Activaciones por Compra · Dura todo el impacto'
                                    : `Poder Nv.1: ${lv1Stats.power} · Nv.2: ${lv2Stats.power} · Nv.3: ${lv3Stats.power}`}
                                </span>
                                {(effSpecPricing.useCostCrystals > 0 ||
                                  effSpecPricing.useCostBlocks > 0) && (
                                  <span className="px-2 py-0.5 rounded bg-sky-950/85 border border-sky-400/60 text-sky-200">
                                    {lang === 'en'
                                      ? `Activation Cost: ${effSpecPricing.useCostCrystals} Crystal${
                                          effSpecPricing.useCostBlocks > 0
                                            ? ` + ${effSpecPricing.useCostBlocks} Block`
                                            : ''
                                        }`
                                      : `Consumo al Activar: ${effSpecPricing.useCostCrystals} Crystal${
                                          effSpecPricing.useCostBlocks > 0
                                            ? ` + ${effSpecPricing.useCostBlocks} Block`
                                            : ''
                                        }`}
                                  </span>
                                )}
                                {isAtomicSpec && (
                                  <span className="px-2 py-0.5 rounded bg-sky-950/85 border border-sky-400/60 text-sky-200">
                                    {lang === 'en'
                                      ? `Fire Cost: Min ${effSpecPricing.fireMinCrystals.toLocaleString()} Crystal (consumes ${effSpecPricing.fireConsumePercent}% while charging)`
                                      : `Disparo: Mín. ${effSpecPricing.fireMinCrystals.toLocaleString()} Crystal (consume ${effSpecPricing.fireConsumePercent}% al cargar)`}
                                  </span>
                                )}
                                {isAtomicSpec && atomicCooldownMs > 0 && (
                                  <span className="px-2 py-0.5 rounded bg-rose-950/80 border border-rose-400/60 text-rose-200">
                                    {lang === 'en'
                                      ? `Repurchase wait (${ATOMIC_PLASMA_REPURCHASE_COOLDOWN_DAYS}d): ${atomicCooldownDays}d ${atomicCooldownRemHours}h left`
                                      : `Espera recompra (${ATOMIC_PLASMA_REPURCHASE_COOLDOWN_DAYS} días): faltan ${atomicCooldownDays}d ${atomicCooldownRemHours}h`}
                                  </span>
                                )}
                                {alreadyHasActiveOrRemainingShield && (
                                  <span className="px-2 py-0.5 rounded bg-amber-950/85 border border-amber-400/65 text-amber-200">
                                    {lang === 'en'
                                      ? `Cannot buy more until all ${ANTI_ATOMIC_SHIELD_MAX_USES} activations are finished (${ownedShieldUsesRemaining}/${ANTI_ATOMIC_SHIELD_MAX_USES} left)`
                                      : `No puedes comprar más hasta culminar las ${ANTI_ATOMIC_SHIELD_MAX_USES} veces que se active el escudo (${ownedShieldUsesRemaining}/${ANTI_ATOMIC_SHIELD_MAX_USES} restantes)`}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800">
                            <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num font-extrabold">
                              <span className="flex items-center gap-1 text-amber-300">
                                <BlockCoinIcon className="w-4 h-4" />
                                {effSpecPricing.costBlocks.toLocaleString()} BLOCK
                              </span>
                              {effSpecPricing.costCrystals > 0 ? (
                                <span className="flex items-center gap-1 text-sky-300">
                                  <EnergyCrystalIcon className="w-4 h-4" />
                                  {effSpecPricing.costCrystals.toLocaleString()} Crystal
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/45 text-[10px] font-black uppercase tracking-wide text-amber-200">
                                  {lang === 'en' ? 'BLOCK ONLY' : 'SOLO BLOCK'}
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              data-testid={`buy-super-weapon-btn-${spec.id}`}
                              disabled={!canAfford}
                              title={!specPurchaseCheck.allowed ? specPurchaseCheck.reason : undefined}
                              onClick={() =>
                                void onAction('buy_super_weapon', {
                                  typeId: spec.id,
                                })
                              }
                              className={`px-4 py-2 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed text-xs font-extrabold shadow-md cursor-pointer transition-all ${
                                isAtomicSpec
                                  ? 'bg-gradient-to-b from-sky-200 via-sky-400 to-indigo-500 hover:from-white hover:to-sky-400 text-slate-950'
                                  : isAntiAtomicShieldSpec
                                  ? 'bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 hover:from-white hover:to-emerald-400 text-slate-950'
                                  : 'bg-gradient-to-b from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950'
                              }`}
                            >
                              {baseLevel < SUPER_WEAPON_MIN_BASE_LEVEL
                                ? lang === 'en'
                                  ? `Requires Base Lv.${SUPER_WEAPON_MIN_BASE_LEVEL}`
                                  : `Requiere Base Nv.${SUPER_WEAPON_MIN_BASE_LEVEL}`
                                : alreadyOwnsAtomic
                                ? lang === 'en'
                                  ? '1 Owned (Max 1)'
                                  : 'Ya posees 1 (Máx. 1)'
                                : alreadyHasActiveOrRemainingShield
                                ? lang === 'en'
                                  ? `Finish 3 Uses First (${ownedShieldUsesRemaining}/3)`
                                  : `Culmina las 3 Activaciones (${ownedShieldUsesRemaining}/3)`
                                : isAtomicSpec && atomicCooldownMs > 0
                                ? lang === 'en'
                                  ? `Wait ${atomicCooldownDays}d ${atomicCooldownRemHours}h`
                                  : `Espera ${atomicCooldownDays}d ${atomicCooldownRemHours}h`
                                : storedSuperWeapons.length >= MAX_BASE_SUPER_WEAPONS
                                ? lang === 'en'
                                  ? 'Capacity Full (5/5)'
                                  : 'Capacidad Llena (5/5)'
                                : lang === 'en'
                                ? 'Buy Super Weapon'
                                : 'Comprar Super Arma'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

          {/* TAB: MODO AUSENTE (Cúpula Protectora 4h/Día Gratis + Horas Adicionales 4200 Block/h hasta 5 Días con 85% Reparto Proporcional en Zona + Programación 3h Sin Combate) */}
          {activeTab === 'away_mode' &&
            (() => {
              const nowMs = Date.now();
              const isDomeActive = isAwayModeDomeActive(
                myBase?.awayModeUntil ?? currentPlayer.awayModeUntil,
                nowMs
              );
              const domeRem = getAwayModeRemainingTime(
                myBase?.awayModeUntil ?? currentPlayer.awayModeUntil,
                nowMs
              );
              const dailyQuota = syncPlayerDailyAwayModeQuota(
                {
                  awayModeDayKey: currentPlayer.awayModeDayKey,
                  awayModeFreeRemainingMs: currentPlayer.awayModeFreeRemainingMs,
                  awayModeFreePausesUsedToday: currentPlayer.awayModeFreePausesUsedToday,
                },
                nowMs
              );
              const noCombatSt = getAwayModeNoCombatStatus(
                currentPlayer.lastPvpCombatAt,
                nowMs
              );
              const freeRemMin = Math.floor(dailyQuota.awayModeFreeRemainingMs / 60_000);
              const freeRemH = Math.floor(freeRemMin / 60);
              const freeRemM = freeRemMin % 60;
              const pausesLeftToday = Math.max(
                0,
                AWAY_MODE_MAX_DAILY_FREE_PAUSES - dailyQuota.awayModeFreePausesUsedToday
              );

              const clampedPaidHours = Math.max(
                1,
                Math.min(AWAY_MODE_MAX_PAID_HOURS, Math.floor(Number(awayModePaidHoursInput) || 1))
              );

              // Jugadores activos en la misma zona para previsualizar el reparto proporcional del 85%
              const zonePlayersForSplit = world.bases
                .filter(
                  (b) =>
                    !b.isDestroyed &&
                    b.energy > 0 &&
                    b.ownerId &&
                    b.ownerId !== currentPlayer.id &&
                    !b.isAiFaction &&
                    normalizeZoneId(b.zoneId, 1) === effectiveZoneId &&
                    Boolean(world.players[b.ownerId])
                )
                .map((b) => {
                  const pObj = world.players[b.ownerId!];
                  return {
                    id: pObj.id,
                    username: pObj.username,
                    blocks: pObj.blocks || 0,
                  };
                });

              const paidPreview = calculateAwayModePaidCostAndDistribution({
                payerPlayerId: currentPlayer.id,
                hours: clampedPaidHours,
                zonePlayers: zonePlayersForSplit,
              });

              const canAffordPaidHours = currentPlayer.blocks >= paidPreview.totalCostBlocks;
              const scheduled = currentPlayer.awayModeScheduled || null;
              const scheduledRemMs = scheduled
                ? Math.max(0, (scheduled.activateAt || 0) - nowMs)
                : 0;
              const presetHourOptions = [1, 2, 4, 8, 12, 24, 48, 72, 96, 120];

              return (
                <div data-testid="away-mode-panel" className="space-y-4">
                  {/* Encabezado y Estado Actual de la Cúpula del Modo Ausente */}
                  <div
                    className={`p-4 rounded-xl border ${
                      isDomeActive
                        ? 'bg-gradient-to-r from-emerald-950/90 via-teal-950/85 to-slate-900 border-emerald-400/75 shadow-[0_0_24px_rgba(16,185,129,0.28)]'
                        : 'bg-slate-900/95 border-teal-500/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-extrabold text-white">
                            🛡 {lang === 'en' ? 'Away Mode Protective Dome' : 'Cúpula Protectora de Modo Ausente'}
                          </span>
                          <span
                            data-testid="away-mode-status-badge"
                            className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                              isDomeActive
                                ? 'bg-emerald-500/25 border-emerald-300 text-emerald-200 animate-pulse'
                                : 'bg-slate-800 border-slate-600 text-slate-300'
                            }`}
                          >
                            {isDomeActive
                              ? lang === 'en'
                                ? `ACTIVE · ${domeRem.formatted} REMAINING`
                                : `ACTIVA · RESTAN ${domeRem.formatted}`
                              : lang === 'en'
                              ? 'INACTIVE'
                              : 'INACTIVA'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                          {lang === 'en'
                            ? 'When Away Mode is active, your Star Base is covered by an impenetrable energy dome: nobody can attack your base (players, Super Weapons, Atomic Plasma, Pirates, or Titanus) and you cannot attack anyone. If you launch an attack, Away Mode is automatically removed.'
                            : 'Cuando el Modo Ausente está activo, tu Base Estelar queda cubierta por una cúpula de protección: nadie puede atacar tu base (jugadores, Super Armas, Atomic Plasma, Piratas ni Titanus) y tampoco puedes atacar a nadie. Si atacas a alguien, la cúpula se quita automáticamente; también puedes desactivarla manualmente.'}
                        </p>
                      </div>

                      {isDomeActive && (
                        <button
                          type="button"
                          data-testid="deactivate-away-mode-btn"
                          onClick={() => void onAction('deactivate_away_mode', {})}
                          className="px-4 py-2 rounded-xl bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 text-white text-xs font-extrabold border-t border-t-rose-200 border-b-[3px] border-b-rose-950 shadow-lg cursor-pointer whitespace-nowrap"
                        >
                          {lang === 'en' ? 'Deactivate Away Mode Dome' : 'Desactivar Cúpula Ahora'}
                        </button>
                      )}
                    </div>

                    {/* Configuración de Modo Ausente: 50% Nanobots Activos Recolectando + Todo lo Demás Inactivo (0 Consumo de Recursos) */}
                    {(() => {
                      const bridgeStats = getCrystalBridgeStatsForBaseLevel(myBase?.level || 1);
                      const totalNanobots =
                        myBase?.crystalBridge && !myBase.crystalBridge.isDestroyed
                          ? myBase.crystalBridge.nanobotCount || bridgeStats.nanobotCount
                          : bridgeStats.nanobotCount;
                      const halfActiveNanobots = getEffectiveCrystalBridgeNanobotCount(
                        totalNanobots,
                        true
                      );
                      return (
                        <div
                          data-testid="away-mode-resource-hibernation-config"
                          className="mt-3 p-3 rounded-xl bg-slate-950/85 border border-teal-400/35 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs"
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono-num font-extrabold text-[11px] shrink-0">
                              50% NANOBOTS
                            </span>
                            <div className="space-y-0.5">
                              <div className="font-extrabold text-emerald-200">
                                {lang === 'en'
                                  ? `Half of Nanobots Active Harvesting (${halfActiveNanobots} of ${totalNanobots} Nanobots)`
                                  : `Mitad de Nanobots Activos Recolectando (${halfActiveNanobots} de ${totalNanobots} Nanobots)`}
                              </div>
                              <p className="text-[11px] text-slate-300 leading-snug">
                                {lang === 'en'
                                  ? 'During Away Mode, only half of your crystal bridge nanobots remain active so they continue harvesting crystals automatically.'
                                  : 'En el Modo Ausente solo están activos la mitad de los nanobots de tu puente y continúan recolectando cristal automáticamente.'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5">
                            <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-sky-300 font-mono-num font-extrabold text-[11px] shrink-0">
                              0 RECURSOS
                            </span>
                            <div className="space-y-0.5">
                              <div className="font-extrabold text-sky-200">
                                {lang === 'en'
                                  ? 'Everything Else 100% Inactive (Zero Resource Consumption)'
                                  : 'Todo lo Demás Queda Inactivo (0 Carga ni Consumo de Recursos)'}
                              </div>
                              <p className="text-[11px] text-slate-300 leading-snug">
                                {lang === 'en'
                                  ? 'All your ships, defenses, and other systems enter total hibernation as if they did not exist during that time, so they do not load or consume resources.'
                                  : 'Todas tus naves, defensas y demás sistemas quedan inactivos como si no existieran durante ese tiempo, y así no cargan ni consumen recursos.'}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {!myBase || myBase.isDestroyed || myBase.energy <= 0 ? (
                    <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/50 text-xs text-rose-200 font-semibold">
                      {lang === 'en'
                        ? 'You need an active (non-destroyed) Star Base to activate or schedule the Away Mode protective dome.'
                        : 'Necesitas poseer una Base Estelar activa (no destruida) para activar o programar la cúpula del Modo Ausente.'}
                    </div>
                  ) : (
                    <>
                      {/* Estado del Requisito de 3 Horas sin Combate PvP y Cápsula Programada */}
                      <div
                        data-testid="away-mode-nocombat-card"
                        className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                          noCombatSt.canActivateImmediately
                            ? 'bg-emerald-950/35 border-emerald-500/45'
                            : 'bg-amber-950/45 border-amber-500/55'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
                            <span>
                              {noCombatSt.canActivateImmediately
                                ? lang === 'en'
                                  ? '✅ 3-Hour No-Combat Requirement Met'
                                  : '✅ Requisito de 3 Horas Sin Combate Cumplido'
                                : lang === 'en'
                                ? `⏱ Combat Cooldown Active — Wait ${noCombatSt.formattedRemaining} to Activate`
                                : `⏱ Combate Reciente — Faltan ${noCombatSt.formattedRemaining} para cumplir 3 Horas sin combate`}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300">
                            {noCombatSt.canActivateImmediately
                              ? lang === 'en'
                                ? 'You have not attacked or been attacked by any player (base, ship, or defense) in the last 3 hours. You can activate the dome immediately!'
                                : 'Tienes más de 3 horas sin haber atacado ni haber sido atacado por ningún jugador (en base, nave o defensa). ¡Puedes activar la cúpula de inmediato!'
                              : lang === 'en'
                              ? 'To activate the Away Mode dome you must have at least 3 hours without attacking or being attacked by any player. You can schedule the Away Mode capsule below so it activates automatically as soon as the 3 hours are completed.'
                              : 'Para activar la cúpula debes tener mínimo 3 horas sin haber atacado ni haber sido atacado por ningún jugador (base, nave o defensa). Puedes dejar programada la cápsula del Modo Ausente para que se active automáticamente apenas se cumplan las 3 horas.'}
                          </p>
                        </div>

                        {scheduled && (
                          <div
                            data-testid="away-mode-scheduled-banner"
                            className="p-2.5 rounded-lg bg-sky-950/90 border border-sky-400/60 flex items-center gap-3"
                          >
                            <div className="text-xs">
                              <div className="font-extrabold text-sky-200">
                                ⏲{' '}
                                {lang === 'en'
                                  ? `Scheduled (${scheduled.mode === 'free' ? 'Free 4h Quota' : `${scheduled.paidHours}h Paid`}):`
                                  : `Cápsula Programada (${scheduled.mode === 'free' ? 'Cuota Gratuita' : `${scheduled.paidHours}h con Block`}):`}
                              </div>
                              <div className="text-[11px] font-mono-num text-amber-300">
                                {lang === 'en'
                                  ? `Auto-activates in ${formatUpgradeCountdown(scheduledRemMs)}`
                                  : `Se activará automáticamente en ${formatUpgradeCountdown(scheduledRemMs)}`}
                              </div>
                            </div>
                            <button
                              type="button"
                              data-testid="cancel-scheduled-away-mode-btn"
                              onClick={() => void onAction('cancel_scheduled_away_mode', {})}
                              className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                            >
                              {lang === 'en' ? 'Cancel Schedule' : 'Cancelar Programación'}
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* OPCIÓN 1: CUOTA GRATUITA DIARIA (4 HORAS / DÍA, HASTA 2 PAUSAS CONSERVANDO TIEMPO) */}
                        <div
                          data-testid="away-mode-free-card"
                          className="p-4 rounded-xl bg-slate-900/95 border border-teal-500/45 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-sm font-extrabold uppercase tracking-wider text-teal-300">
                                🎁 {lang === 'en' ? 'Free Daily Dome (4 Hours / Day)' : 'Cúpula Gratuita Diaria (4 Horas / Día)'}
                              </h3>
                              <span className="px-2 py-0.5 rounded bg-teal-500/20 border border-teal-400/50 text-xs font-extrabold text-teal-200 font-mono-num">
                                {lang === 'en' ? 'FREE' : 'GRATIS'}
                              </span>
                            </div>

                            <p className="text-xs text-slate-300 leading-relaxed">
                              {lang === 'en'
                                ? 'Every day you receive 4 free hours of Away Mode. If you deactivate the dome on the same day before the free time ends, you keep the remaining time available for that same day (up to 2 times per day).'
                                : 'Cada día tienes 4 horas gratuitas para el Modo Ausente. Si en el mismo día la desactivas y aún no termina el tiempo, conservas ese tiempo restante disponible en ese mismo día (puedes hacer esto hasta 2 veces en el mismo día).'}
                            </p>

                            <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono-num">
                              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                                <div className="text-[10px] uppercase text-slate-400">
                                  {lang === 'en' ? 'Free Time Available Today' : 'Tiempo Gratis Disponible Hoy'}
                                </div>
                                <div
                                  data-testid="away-mode-free-remaining-readout"
                                  className="text-sm font-extrabold text-teal-300 mt-0.5"
                                >
                                  {freeRemH}h {String(freeRemM).padStart(2, '0')}m / 4h 00m
                                </div>
                              </div>
                              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                                <div className="text-[10px] uppercase text-slate-400">
                                  {lang === 'en' ? 'Same-Day Pauses Used' : 'Desactivaciones Conservando Tiempo'}
                                </div>
                                <div
                                  data-testid="away-mode-free-pauses-readout"
                                  className="text-sm font-extrabold text-amber-300 mt-0.5"
                                >
                                  {dailyQuota.awayModeFreePausesUsedToday} / {AWAY_MODE_MAX_DAILY_FREE_PAUSES}{' '}
                                  <span className="text-[11px] text-slate-400">
                                    ({pausesLeftToday} {lang === 'en' ? 'left' : 'disp.'})
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-slate-800">
                            {noCombatSt.canActivateImmediately ? (
                              <button
                                type="button"
                                data-testid="activate-free-away-mode-btn"
                                disabled={dailyQuota.awayModeFreeRemainingMs <= 0 || isDomeActive}
                                onClick={() =>
                                  void onAction('activate_away_mode', {
                                    mode: 'free',
                                  })
                                }
                                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-teal-400 to-emerald-600 hover:from-teal-300 hover:to-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs border-t border-t-white/70 border-b-[3px] border-b-emerald-950 shadow-md cursor-pointer"
                              >
                                {isDomeActive
                                  ? lang === 'en'
                                    ? 'Dome Already Active'
                                    : 'Cúpula Ya Activa'
                                  : dailyQuota.awayModeFreeRemainingMs <= 0
                                  ? lang === 'en'
                                    ? 'Free Daily Quota Exhausted Today'
                                    : 'Cuota Gratuita de Hoy Agotada'
                                  : lang === 'en'
                                  ? `🛡 Activate Free Dome (${freeRemH}h ${freeRemM}m)`
                                  : `🛡 Activar Cúpula Gratuita (${freeRemH}h ${freeRemM}m)`}
                              </button>
                            ) : (
                              <button
                                type="button"
                                data-testid="schedule-free-away-mode-btn"
                                disabled={dailyQuota.awayModeFreeRemainingMs <= 0}
                                onClick={() =>
                                  void onAction('schedule_away_mode', {
                                    mode: 'free',
                                  })
                                }
                                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-sky-400 to-indigo-600 hover:from-sky-300 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-xs border-t border-t-sky-200 border-b-[3px] border-b-indigo-950 shadow-md cursor-pointer"
                              >
                                {lang === 'en'
                                  ? `⏲ Schedule Free Capsule (Auto-activates in ${noCombatSt.formattedRemaining})`
                                  : `⏲ Programar Cápsula Gratuita (Se activa en ${noCombatSt.formattedRemaining})`}
                              </button>
                            )}
                          </div>
                        </div>

                        {/* OPCIÓN 2: HORAS ADICIONALES CON BLOCK (4,200 BLOCK / 1 HORA · HASTA 5 DÍAS = 120 HORAS · 85% REPARTO PROPORCIONAL EN ZONA) */}
                        <div
                          data-testid="away-mode-paid-card"
                          className="p-4 rounded-xl bg-slate-900/95 border border-amber-500/45 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
                                💎 {lang === 'en' ? 'Extra Hours with BLOCK (Up to 5 Days)' : 'Horas Adicionales con BLOCK (Hasta 5 Días)'}
                              </h3>
                              <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-xs font-extrabold text-amber-200 font-mono-num">
                                {AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} BLOCK / 1h
                              </span>
                            </div>

                            <p className="text-xs text-slate-300 leading-relaxed">
                              {lang === 'en'
                                ? `Need more time? Spend ${AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} Block per 1 hour, up to ${AWAY_MODE_MAX_PAID_DAYS} days (${AWAY_MODE_MAX_PAID_HOURS} hours). ${Math.round(AWAY_MODE_ZONE_DISTRIBUTION_RATIO * 100)}% of the Block spent is distributed among players in your Zone (${effectiveZoneId}) proportionally to their Block balance, and each receives an inbox notification.`
                                : `Si necesitas más tiempo, por cada 1 hora gastas ${AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} Block y puedes elegir hasta lo equivalente a ${AWAY_MODE_MAX_PAID_DAYS} días (${AWAY_MODE_MAX_PAID_HOURS} horas). El ${Math.round(AWAY_MODE_ZONE_DISTRIBUTION_RATIO * 100)}% de esa cantidad se reparte automáticamente entre los jugadores de tu Zona (${effectiveZoneId}) de manera proporcional a su cantidad de Block (quien más tenga Block más recibe) y se les informa por mensaje.`}
                            </p>

                            {/* Selector de horas (1 a 120h = 5 días) */}
                            <div className="space-y-2 pt-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-white">
                                  {lang === 'en'
                                    ? 'Select Hours (1h – 120h / 5 Days):'
                                    : 'Selecciona las Horas (1h – 120h / 5 Días):'}
                                </span>
                                <input
                                  type="number"
                                  data-testid="away-mode-paid-hours-input"
                                  min={1}
                                  max={AWAY_MODE_MAX_PAID_HOURS}
                                  value={clampedPaidHours}
                                  onChange={(e) =>
                                    setAwayModePaidHoursInput(
                                      Math.max(
                                        1,
                                        Math.min(
                                          AWAY_MODE_MAX_PAID_HOURS,
                                          Math.floor(Number(e.target.value) || 1)
                                        )
                                      )
                                    )
                                  }
                                  className="w-24 px-2.5 py-1 rounded-lg bg-slate-950 border border-amber-400/60 text-amber-300 font-mono-num font-extrabold text-xs text-right"
                                />
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                {presetHourOptions.map((h) => {
                                  const isSel = clampedPaidHours === h;
                                  const label =
                                    h >= 24 && h % 24 === 0
                                      ? `${h}h (${h / 24}d)`
                                      : `${h}h`;
                                  return (
                                    <button
                                      key={h}
                                      type="button"
                                      data-testid={`away-mode-preset-hour-${h}`}
                                      onClick={() => setAwayModePaidHoursInput(h)}
                                      className={`px-2 py-1 rounded text-[11px] font-mono-num font-bold cursor-pointer transition ${
                                        isSel
                                          ? 'bg-amber-400 text-slate-950 font-extrabold shadow'
                                          : 'bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200'
                                      }`}
                                    >
                                      {label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Resumen de Costo Total y Reparto del 85% en la Zona */}
                            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1 text-xs font-mono-num">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400">
                                  {lang === 'en' ? `Total Cost (${clampedPaidHours}h):` : `Costo Total (${clampedPaidHours}h):`}
                                </span>
                                <span
                                  data-testid="away-mode-paid-total-cost"
                                  className="font-extrabold text-amber-300"
                                >
                                  {paidPreview.totalCostBlocks.toLocaleString()} BLOCK
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400">
                                  {lang === 'en'
                                    ? `85% Distributed in Zone ${effectiveZoneId} (${paidPreview.recipients.length} players):`
                                    : `85% Repartido en Zona ${effectiveZoneId} (${paidPreview.recipients.length} jugadores):`}
                                </span>
                                <span
                                  data-testid="away-mode-paid-pool-85"
                                  className="font-bold text-emerald-300"
                                >
                                  {paidPreview.distributedPoolBlocks.toLocaleString()} BLOCK
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-slate-800">
                            {noCombatSt.canActivateImmediately || isDomeActive ? (
                              <button
                                type="button"
                                data-testid="activate-paid-away-mode-btn"
                                disabled={!canAffordPaidHours}
                                onClick={() =>
                                  void onAction('activate_away_mode', {
                                    mode: 'paid',
                                    paidHours: clampedPaidHours,
                                  })
                                }
                                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 hover:from-amber-200 hover:to-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs border-t border-t-white/80 border-b-[3px] border-b-amber-950 shadow-md cursor-pointer"
                              >
                                {!canAffordPaidHours
                                  ? lang === 'en'
                                    ? `Insufficient BLOCK (${paidPreview.totalCostBlocks.toLocaleString()} needed)`
                                    : `BLOCK Insuficiente (Requiere ${paidPreview.totalCostBlocks.toLocaleString()} BLOCK)`
                                  : isDomeActive
                                  ? lang === 'en'
                                    ? `💎 Extend Dome +${clampedPaidHours}h (${paidPreview.totalCostBlocks.toLocaleString()} BLOCK)`
                                    : `💎 Extender Cúpula +${clampedPaidHours}h (${paidPreview.totalCostBlocks.toLocaleString()} BLOCK)`
                                  : lang === 'en'
                                  ? `💎 Activate Dome for ${clampedPaidHours}h (${paidPreview.totalCostBlocks.toLocaleString()} BLOCK)`
                                  : `💎 Activar Cúpula por ${clampedPaidHours}h (${paidPreview.totalCostBlocks.toLocaleString()} BLOCK)`}
                              </button>
                            ) : (
                              <button
                                type="button"
                                data-testid="schedule-paid-away-mode-btn"
                                disabled={!canAffordPaidHours}
                                onClick={() =>
                                  void onAction('schedule_away_mode', {
                                    mode: 'paid',
                                    paidHours: clampedPaidHours,
                                  })
                                }
                                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-amber-400 to-orange-600 hover:from-amber-300 hover:to-orange-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs border-t border-t-white/80 border-b-[3px] border-b-orange-950 shadow-md cursor-pointer"
                              >
                                {lang === 'en'
                                  ? `⏲ Schedule ${clampedPaidHours}h Capsule (${paidPreview.totalCostBlocks.toLocaleString()} BLOCK · in ${noCombatSt.formattedRemaining})`
                                  : `⏲ Programar Cápsula ${clampedPaidHours}h (${paidPreview.totalCostBlocks.toLocaleString()} BLOCK · en ${noCombatSt.formattedRemaining})`}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            })()}
        </div>
      </div>
    </div>
  );
};
