import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { translateChatMessageBothLanguages } from './src/game/chatTranslatorServer';
import {
  acceptAllianceProposalState,
  applyTitanusAttackToBase,
  areOwnersAllied,
  areOwnersAtWar,
  propagateWarToTargetClanMembers,
  BLESS_ALERT_RANGE,
  BLESS_COURIER_OUTBOUND_SPEED,
  BLESS_COURIER_RETURN_SPEED,
  BLESS_DEPART_DURATION_MS,
  BLESS_DEPART_SPEED,
  BLESS_FACTION_OWNER_ID,
  BLESS_FLEET_COUNT,
  BLESS_INTERACTION_RANGE,
  BLESS_ROULETTE_DURATION_MS,
  BLESS_SHIP_DELIVERY_STOP_DISTANCE,
  BLESS_SHIP_NAME,
  BLESS_SHIP_VISUAL_RADIUS,
  BLESS_SPAWN_INTERVAL_MS,
  BLESS_STOP_WAIT_DURATION_MS,
  BLESS_TOTAL_STOPS,
  BLESS_TRAVEL_BETWEEN_STOPS_MS,
  BLESS_TRAVEL_SPEED,
  calculateBaseDestructionLootDistribution,
  calculatePirateCrystalStealAmount,
  calculatePirateDestructionBlockReward,
  calculatePirateDestructionCrystalReward,
  applyPlayerHitToPirateBlocks,
  getPirateInitialBlocksForLevel,
  calculateTitanusLootDistribution,
  calculateTitanusSuperRayPowerAtDistance,
  canBaseInteractWithBless,
  canDeclareWarByFleetDistance,
  canPlayerExchangeBlessSegment,
  canPurchaseShipByCapacity,
  canTradeResourcesBetweenPlayers,
  clampPointOutsideBaseDefensePerimeter,
  shouldClampShipOutsideBaseDefensePerimeter,
  createAllianceProposalState,
  CRUISER_SPECIAL_POWERS,
  CruiserSpecialPowerId,
  decideBlessNextStopDestination,
  DEFENSE_CATALOG,
  DefenseTypeId,
  enforceInboxMessageLimit,
  expireBaseAttackPointsIfInactive,
  findRandomBlessSpawnPosition,
  findRandomPirateSpawnPosition,
  findRandomTitanusSpawnPosition,
  formatUpgradeCountdown,
  GALAXY_HEIGHT,
  GALAXY_WIDTH,
  GALAXY_ZONE_COUNT,
  BASES_PER_ZONE,
  normalizeZoneId,
  getZoneBounds,
  getZoneIdForBaseIndex,
  getZoneIdForPoint,
  clampPointToZoneBounds,
  generateZoneHexBaseCoords,
  buildGalaxyZoneSummaries,
  canPurchaseBaseInZone,
  getOpenZoneIdsForBasePurchase,
  CRYSTAL_DISTANCE_FROM_BASE_CENTER,
  ensureValidBaseCrystalNodePosition,
  getCanonicalBaseCrystalAngle,
  GalaxyZoneSummary,
  GalaxyPlayerRankingsResult,
  calculateBatchShipUpgradeCost,
  calculateBatchDefenseUpgradeCost,
  computeRandomDefenseDistribution,
  getBaseCapacities,
  getBaseMaxEnergy,
  getBaseStandbySquadronPosition,
  getBaseUpgradeCost,
  getBaseUpgradeDurationMs,
  getDamageInflictedByPower,
  getDamageReductionByPower,
  getDefenseBuildDurationMs,
  getDefenseSpacingRadius,
  getDefenseStatsForBaseLevel,
  getDefenseUpgradeDurationMs,
  getDefenseUpgradeDurationSec,
  getDefenseWeaponMuzzleWorldPoint,
  getBlessCooldownForNextUnitMs,
  getFleetSquadronFormationOffset,
  getGalaxyBaseBandBounds,
  getHarvesterBaseDockPosition,
  getHarvesterCrystalSlotPosition,
  getInitialPirateSpawnTimestamp,
  getNextPirateLevelAfterCycle,
  getNextPirateRespawnTimestamp,
  getPirateEffectiveSpeed,
  getPirateStatsForLevel,
  getShipBuildDurationMs,
  getShipSpacingRadius,
  getShipStatsForLevel,
  getShipUpgradeDurationMs,
  getShipUpgradeDurationSec,
  getShipWeaponMuzzleWorldPoint,
  getTitanusRespawnDelayMs,
  getTitanusSuperRaySpeedAtElapsedMs,
  HARVESTER_BASE_DOCK_DISTANCE,
  HARVESTER_DEPOSIT_DURATION_MS,
  HARVESTER_MINING_DURATION_MS,
  harvestFromCrystalNode,
  INITIAL_PLAYER_BLOCKS,
  INITIAL_PLAYER_CRYSTALS,
  isPointOutsideBaseBand,
  isTargetWithinPirateFireArc,
  isTruceMagneticFieldActive,
  isValidBlessExchangeTier,
  MAX_ATTACK_HISTORY_PER_CASE,
  MAX_BASE_LEVEL,
  MAX_BASE_ORBITING_WARSHIPS,
  MAX_DEFENSE_LEVEL,
  MAX_INBOX_MESSAGES,
  MAX_PATROL_DISTANCE,
  MAX_PATROL_DURATION_MS,
  MAX_SHIP_LEVEL,
  MIN_DEFENSE_PLACEMENT_RADIUS,
  MIN_FREE_DEFENSE_RADIUS,
  PIRATE_ATTACK_RANGE,
  PIRATE_BASE_DETECTION_DISTANCE,
  PIRATE_FIRE_ARC_DEGREES,
  PIRATE_MAX_BASES_ROBBED,
  PIRATE_MAX_COUNT,
  PIRATE_MAX_ENERGY,
  PIRATE_MAX_LEVEL,
  PIRATE_MIN_LEVEL,
  PIRATE_PLASMA_CANNON_POWER,
  PIRATE_RESPAWN_COOLDOWN_MS,
  PIRATE_SHIP_NAMES,
  PIRATE_SHIP_SIZE,
  PIRATE_SHORT_LASER_POWER,
  PIRATE_STEAL_DURATION_MS,
  PIRATE_STEAL_MAX_CRYSTALS,
  PIRATE_STEAL_MIN_CRYSTALS,
  recordBaseAttackHitPoint,
  recordPlayerBlessSegmentExchange,
  recoverPirateEnergyWithCrystals,
  resolveCombatHitAndDamage,
  resolveNonOverlappingDefensePolar,
  resolveTitanusIncomingHitLocation,
  rollBlessExchangeReward,
  SHIP_CATALOG,
  ShipTypeId,
  shouldPirateActivateEscapeBooster,
  STAR_BASE_OUTER_RADIUS,
  decideTitanusBigCannonAngle,
  decideTitanusLongRangeDestination,
  getTitanusBigCannonMuzzleWorldPoint,
  getTitanusEffectiveRoamingSpeed,
  recordTitanusImpactPointsForAttacker,
  TITANUS_ACCURACY,
  TITANUS_ACTIVE_DURATION_MS,
  TITANUS_BIG_CANNON_MAX_ENERGY,
  TITANUS_BOOST_SPEED,
  TITANUS_CARRYOVER_RESOURCE_RATIO,
  TITANUS_DEFEAT_LOOT_PAYOUT_RATIO,
  TITANUS_DIRECTION_CHANGE_SLOW_DURATION_MS,
  TITANUS_DIRECTION_CHANGE_SLOW_SPEED,
  TITANUS_EFFECTIVE_ENGAGEMENT_RADIUS,
  TITANUS_EVASION,
  TITANUS_FACTION_OWNER_ID,
  PIRATE_FACTION_OWNER_ID,
  TITANUS_FIRST_SPAWN_DELAY_MS,
  TITANUS_FLEE_LOOT_PAYOUT_RATIO,
  TITANUS_GREEN_PLASMA_CANNON_COUNT,
  TITANUS_GREEN_PLASMA_POWER,
  TITANUS_LOW_ENERGY_CHARGE_DURATION_MS,
  TITANUS_LOW_ENERGY_FLEE_SPEED,
  TITANUS_LOW_ENERGY_RATIO,
  TITANUS_MAX_ENERGY,
  TITANUS_MINI_LASER_COUNT,
  TITANUS_MINI_LASER_POWER,
  TITANUS_NORMAL_SPEED,
  TITANUS_RESPAWN_COOLDOWN_MS,
  TITANUS_SHIP_NAME,
  TITANUS_SOLAR_PLASMA_COUNT,
  TITANUS_SOLAR_PLASMA_POWER,
  TITANUS_SPHERE_DURATION_MS,
  TITANUS_SUPER_RAY_MAX_DISTANCE,
  TITANUS_SUPER_RAY_RADIUS,
  TITANUS_TIMEOUT_FLEE_SPEED,
  TITANUS_TIMEOUT_TRAVEL_DISTANCE,
  TITANUS_VISUAL_RADIUS,
  TOTAL_STAR_BASES,
  TRUCE_MAGNETIC_FIELD_DURATION_MS,
  updateCrystalNodeState,
  AUTO_RETURN_TARGET_BASE_DISTANCE,
  getAutoReturnBaseDestination,
  getCrystalMineSpecsForBaseLevel,
  shouldAutoReturnIdleShipToBase,
  syncCrystalNodeForBaseLevel,
  BLESSING_CHAIN_ID,
  BLESSING_DEFAULT_RPC_URL,
  WBLESS_TOKEN_CONTRACT_ADDRESS,
  WBLESS_TOKEN_DECIMALS,
  calculateBlocksFromTokenBuy,
  calculateBlocksFromWblessBuy,
  calculateTokenFromBlockSell,
  calculateWblessFromBlockSell,
  canExecuteExchangeSwap,
  canPlayerSendChatMessage,
  CHAT_TRANSLATION_VERSION,
  ChatChannelType,
  detectChatMessageLanguage,
  enforceChatMessageLimit,
  extractTaggedUsernameFromChatText,
  GalaxyChatMessage,
  getExchangeWalletModeButtonStates,
  isValidEvmAddress,
  MAX_CHAT_MESSAGES,
  pruneChatMessagesByInactivity,
  translateChatMessageText,
  BASE_INITIAL_PURCHASE_COST_BLOCKS,
  BASE_REBUILD_COST_BLOCKS,
  BASE_REBUILD_RECOVERY_DURATION_MS,
  BASE_REBUILD_TRUCE_DURATION_MS,
  BASE_RECONSTRUCTION_WINDOW_MS,
  BLESS2_COURIER_SPEED,
  BLESS2_FACTION_OWNER_ID,
  BLESS2_SHIP_NAME,
  BLESS2_SHIP_VISUAL_RADIUS,
  BLESS2_SPAWN_INTERVAL_MS,
  buildGalaxyPlayerRankings,
  buildZoneClanRankings,
  calculateBaseDestructionBattleRankingPoints,
  calculateBless2ClanRewardDispatches,
  calculateBless2RankingRewardDispatches,
  recordClanMemberBattlePointsGain,
  getDestroyedBaseReconstructionStatus,
  getTestModeBotBehaviorProfile,
  rollInitialBasePurchaseKit,
  rollFreeBaseStarterKit,
  FREE_BASE_BONUS_BLOCKS,
  rollRebuiltBaseKit,
  TestModeBotDifficulty,
  enforceMarketHistoryLimitPerCase,
  calculateMarketCrystalPartialPurchase,
  canAcquireUnitWithOverCapacityLimit,
  GalaxyMarketOrder,
  GalaxyMarketTransaction,
  getMarketOrderDisplayTitleEs,
  getMarketSegmentCaseForItemKind,
  MarketItemKind,
  MAX_MARKET_HISTORY_PER_CASE,
  MAX_OVER_CAPACITY_DEFENSES,
  MAX_OVER_CAPACITY_HARVESTERS,
  MAX_OVER_CAPACITY_WARSHIPS,
  sortMarketOrdersByCheapestFirst,
  validateMarketOrderCheapestFirstExecution,
  validateMarketOrderCreation,
  canRebuildCrystalBridge,
  createInitialCrystalBridgeForBase,
  CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS,
  CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS,
  getCrystalBridgeMidpoint,
  getCrystalBridgeStatsForBaseLevel,
  simulateCrystalBridgeHarvestTick,
  syncCrystalBridgeWithBaseLevel,
  GALACTIC_JUMP_MAX_SHIPS,
  GALACTIC_JUMP_MIN_BASE_LEVEL,
  GALACTIC_JUMP_USE_CRYSTAL_COST,
  GALACTIC_JUMP_USE_BLOCK_COST,
  GALACTIC_JUMP_DURATION_MS,
  GALACTIC_JUMP_APPEAR_EFFECT_DURATION_MS,
  GALACTIC_JUMP_UNIT_COST_BLOCKS,
  GALACTIC_JUMP_UNIT_COST_CRYSTALS,
  calculateGalacticJumpPurchaseCost,
  canPurchaseGalacticJumps,
  canUseGalacticJump,
  selectShipsForGalacticJump,
  isShipInGalacticJumpTransit,
  computeGalacticJumpDestinations,
  getNextTitanusLevelAfterCycle,
  getTitanusStatsForLevel,
  TITANUS_MAX_LEVEL,
  TITANUS_MIN_LEVEL,
  ATOMIC_PLASMA_CHARGE_DURATION_MS,
  ATOMIC_PLASMA_DAMAGE_TICK_INTERVAL_MS,
  ATOMIC_PLASMA_FADE_DURATION_MS,
  ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO,
  ATOMIC_PLASMA_FIRE_MIN_CRYSTALS,
  ATOMIC_PLASMA_MAX_DOME_RADIUS,
  ATOMIC_PLASMA_MAX_USES,
  ATOMIC_PLASMA_PROJECTILE_CORE_RADIUS,
  ATOMIC_PLASMA_VISUAL_SIZE,
  calculateAtomicPlasmaFireCrystalCost,
  canPurchaseSuperWeaponForBase,
  canSuperWeaponTargetShip,
  ALL_SUPER_WEAPON_TYPE_IDS,
  AUTO_DEFENSE_SUPER_WEAPON_TYPE_IDS,
  BaseAutoSuperWeaponConfig,
  FREEZING_TOWER_DURATION_MS,
  FREEZING_TOWER_INTERVAL_MS,
  FREEZING_TOWER_MAX_TARGETS,
  FREEZING_TOWER_SLOW_RATIO,
  getAtomicPlasmaDomeExpansionSpeed,
  getAtomicPlasmaEffectivePower,
  getAtomicPlasmaProjectileSpeed,
  getSuperWeaponCooldownRemainingMs,
  getSuperWeaponRangeThresholdForBaseLevel,
  getSuperWeaponStatsForLevel,
  LASER_DESTROYER_BEAM_DURATION_MS,
  LASER_DESTROYER_COOLDOWN_AFTER_FIRST_MS,
  LASER_DESTROYER_MAX_TARGETS,
  MAX_BASE_SUPER_WEAPONS,
  MAX_SUPER_WEAPON_LEVEL,
  NANO_REPAIR_ACTIVE_DURATION_MS,
  NANO_REPAIR_BOT_COUNT,
  NANO_REPAIR_REST_AFTER_RETURN_MS,
  normalizeBaseAutoSuperWeaponConfig,
  ORBITAL_MISSILE_BURST_COUNT,
  ORBITAL_MISSILE_REST_DURATION_MS,
  ORBITAL_MISSILE_SHOT_INTERVAL_MS,
  selectRandomAutoSuperWeaponForBase,
  SUPER_WEAPON_ACTIVE_DURATION_MS,
  SUPER_WEAPON_CATALOG,
  SUPER_WEAPON_EMERGENCE_DURATION_MS,
  SUPER_WEAPON_EMERGENCE_MS,
  SUPER_WEAPON_MAX_LEVEL,
  SUPER_WEAPON_MAX_USES,
  SUPER_WEAPON_MIN_BASE_LEVEL,
  SUPER_WEAPON_REUSE_COOLDOWN_MS,
  SUPER_WEAPON_VANISH_FLASH_DURATION_MS,
  SUPER_WEAPON_VANISH_FLASH_MS,
  SUPER_WEAPON_VISUAL_SIZE,
  SuperWeaponId,
  BASE_WAITLIST_TURN_COST_BLOCKS,
  BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS,
  BASE_WAITLIST_GRANT_WINDOW_DAYS,
  BASE_WAITLIST_GRANT_WINDOW_MS,
  BaseWaitlistTurnEntry,
  canPlayerAccessGameWithWaitlist,
  getGalaxyBaseOccupancyStatus,
  isBaseOwnedByHumanPlayer,
  reconcileBaseWaitlistQueue,
  calculateMainMenuSamePriceTokenRefund,
  AWAY_MODE_EXTRA_HOUR_COST_BLOCKS,
  AWAY_MODE_FREE_DAILY_DURATION_MS,
  AWAY_MODE_MAX_DAILY_FREE_PAUSES,
  AWAY_MODE_MAX_PAID_DAYS,
  AWAY_MODE_MAX_PAID_HOURS,
  AWAY_MODE_MIN_NO_COMBAT_MS,
  AWAY_MODE_ZONE_DISTRIBUTION_RATIO,
  AwayModeScheduleConfig,
  calculateAwayModePaidCostAndDistribution,
  deactivatePlayerAwayModeState,
  getAwayModeDayKey,
  getAwayModeNoCombatStatus,
  getAwayModeRemainingTime,
  isAwayModeDomeActive,
  syncPlayerDailyAwayModeQuota,
  AdminRenderFpsOption,
  buildSmartShipDeltaPatch,
  CompactShipBroadcastSnapshot,
  DEFAULT_RENDER_FPS,
  DEFAULT_EXTERNAL_WALLET_ENABLED,
  isValidAdminRenderFps,
  normalizeAdminRenderFps,
  normalizeAdminZoneActivationOverrides,
  normalizeAdminGameplayPricingConfig,
  getEffectiveSuperWeaponPricing,
  canActivateOrUseSuperWeapon,
  getPlayerAtomicPlasmaAvailability,
  normalizePlayerMenuPreferences,
  PlayerMenuPreferences,
  SERVER_SIMULATION_TICK_INTERVAL_MS,
  SERVER_SIMULATION_TICK_RATE_HZ,
  DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
  DEFAULT_RENDER_2D_MODE_ENABLED,
  DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
  DEFAULT_WEBSOCKET2_COMBAT_ENABLED,
  DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED,
  DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED,
  DEFAULT_ARREGLO_DISPAROS_ENABLED,
  DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
  DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT,
  normalizeAdminAccessCountdownConfig,
  getAccessCountdownStatus,
  normalizeSpaceBgWeightReductionPercent,
  AdminBroadcastMessageItem,
  AdminSpecialShipsScheduleConfig,
  DEFAULT_BLESS2_ACTIVE_DURATION_MINUTES,
  getBless2CooldownForNextAppearanceMs,
  getEffectiveBless2ActiveDurationMs,
  getEffectiveBlessFleetCount,
  getEffectiveBlessStopWaitDurationMs,
  getEffectiveBlessTravelBetweenStopsMs,
  getEffectivePirateActiveDurationMs,
  getEffectivePirateIntervalMs,
  getEffectivePirateMaxCount,
  getEffectiveTitanusActiveDurationMs,
  ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE,
  filterAdminBroadcastMessagesForViewer,
  normalizeAdminBroadcastMessages,
  normalizeAdminSpecialShipsScheduleConfig,
  processDueAdminBroadcastMessages,
  setGlobalAdminShipCapacityLimits,
  setGlobalAdminSpecialShipsSchedule,
  AdminRafagasDisparosConfig,
  evaluateShipBurstFireTick,
  getEffectiveShipBurstFireProfile,
  normalizeAdminRafagasDisparosConfig,
  setGlobalAdminRafagasDisparosConfig,
  AdminHttpsNginxConfig,
  HttpsRuntimeDiagnostics,
  normalizeAdminHttpsNginxConfig,
  setGlobalAdminHttpsNginxConfig,
  computeHttpsNginxRuntimeTuning,
  generateOptimizedNginxHttpsConfig,
  pruneStaleMapEntriesByActiveIds,
  computeStaggeredAttackCooldownTimestamp,
  ANTI_ATOMIC_SHIELD_MAX_USES,
  calculateAntiAtomicShieldReducedDamage,
  canPlayerPurchaseAntiAtomicShield,
  shouldAutoActivateAntiAtomicShieldOnAtomicPlasmaFire,
  getCombatCommunicationAuditReport,
  isRealtimeCombatWebSocketAction,
  AdminPerformanceDiagnosticMetrics,
  createDefaultPerformanceDiagnosticMetrics,
  normalizePerformanceDiagnosticMetrics,
  CLAN_CREATE_MIN_BASE_LEVEL,
  MAX_CLANS_PER_ZONE,
  MAX_PLAYERS_PER_CLAN,
  DEFAULT_CLAN_PERMIT_COST_BLOCKS,
  DEFAULT_CLAN_PERMIT_COST_CRYSTALS,
  DEFAULT_CLAN_JOIN_COST_BLOCKS,
  CLAN_BASE_RESTORE_SHARE_RATIO,
  GalaxyClan,
  getEffectiveClanPricing,
  canPurchaseClanPermit,
  canCreateClan,
  canJoinClan,
  selectNextClanOwnerByWealth,
  calculateClanEquitableBaseRestoreContributions,
  reconcileClansAndSyncAlliances,
  computeUnobstructedFleetArrangement,
  ClientRealtimeSyncFlowState,
  createClientRealtimeSyncFlowState,
  recordClientRealtimeAck,
  evaluateClientRealtimeDispatch,
  REALTIME_RESYNC_PROBE_COOLDOWN_MS,
  AdminWarModeConfig,
  WarModeBattleRoom,
  WarModeBattleParticipant,
  WarModeBattleSide,
  normalizeAdminWarModeConfig,
  setGlobalAdminWarModeConfig,
  computeWarModeAttackerAnchorPosition,
  computeWarModeAllySpawnPosition,
  computeWarModeBattleArenaBounds,
  clampPointToWarModeBattleArena,
  findPlayerActiveWarModeBattleRoom,
  findJoinableWarModeBattlesForClanAlly,
  evaluateWarModeParticipantVitality,
  WAR_MODE_ATTACKER_SPAWN_DISTANCE,
  WAR_MODE_ALLY_SPAWN_DISTANCE,
  WAR_MODE_ARENA_NAVIGATION_MARGIN,
  WAR_MODE_MAX_PLAYERS_PER_SIDE,
  WAR_MODE_LUMINOUS_POWER_DURATION_MS,
  WAR_MODE_BATTLE_ATOMIC_PLASMA_MAX_RADIUS,
  WAR_MODE_OUTSIDE_BATTLE_SHIP_PERIMETER_RADIUS,
  WAR_MODE_TITANUS_ACTIVE_MAX_ZOOM,
  WAR_MODE_DEFAULT_LEADER_WITHDRAW_COST_BLOCKS,
  WAR_MODE_DEFAULT_ALLY_WITHDRAW_COST_BLOCKS,
  WAR_MODE_WITHDRAW_AUTO_APPROVE_TIMEOUT_MS,
  WarModePendingWithdrawRequest,
  isWarModeWithdrawRequestAutoApproveDue,
  canRequestWarModeWithdraw,
  generateUniqueRandomCommanderUsername,
  clampPointToPlayerHomeBasePerimeter,
  getEffectiveAtomicPlasmaMaxDomeRadius,
  shouldEnforceWarModeOutsideBattleShipPerimeter,
  calculateWarModeWithdrawBlockDistribution,
  WAR_MODE_VICTORY_COUNTDOWN_DURATION_MS,
  WarModeBattleConclusionState,
  AdminUnitStatsConfig,
  normalizeAdminUnitStatsConfig,
  setGlobalAdminUnitStatsConfig,
  computeShipBattleMovementProfile,
  canEngagePvpTargetInWarMode,
  resolveWarModeClientChannel,
  canEntitiesInteractInWarModeChannels,
  doesCombatFxBelongToWarModeChannel,
  filterWorldEntitiesForWarModeChannel,
  projectInBattleBasesAtHomeForOpenMap,
  evaluateOpenMapInBattleBaseInteraction,
  selectOptimizedCombatFxBatch,
  computeEffectiveCombatDiskFlushDelayMs,
} from './src/game/rules';
import {
  ActiveBaseSuperWeaponInstance,
  ActiveSuperWeaponNanobot,
  AttackHistoryRecord,
  Bless2RewardCourierInstance,
  Bless2WorldState,
  BlessWorldState,
  CombatEventFX,
  createBless2CarrierShipInstance,
  createBlessCarrierShipInstance,
  createDefaultDefensesForBase,
  createDefensesFromTypeIdsForBase,
  createInitialBless2WorldState,
  createInitialBlessWorldState,
  createInitialGalaxyWorld,
  createInitialPirateSchedule,
  createInitialTitanusWorldState,
  createPirateShipInstance,
  createShipInstance,
  createTitanusShipInstance,
  GalaxyMessage,
  GalaxyWorldState,
  PirateSlotSchedule,
  PlayerAccount,
  purgeBotAndClearAchievementsOnBasePurchase,
  ShipInstance,
  StarBaseInstance,
  StoredSuperWeaponInstance,
  syncTestModeBotsOnWorld,
  TitanusWorldState,
} from './src/game/galaxyWorld';
import { getCountryFlagById } from './src/game/flags';
import {
  appendEncryptedSwapLedger,
  createOrGetUniquePlayerInGameWallet,
  getDecryptedPlayerWalletAddress,
  getPlayerInGameWalletCredentials,
  initOrLoadInvisibleBlessingWallet,
  isWalletAddressUsedByAnotherPlayer,
  loadEncryptedInGameWalletBalances,
  loadEncryptedSwapLedger,
  parseAndVerifyWorldStateFromDisk,
  queryBlessingWalletOnChainBalances,
  querySystemGameWalletBalancesAcrossNetworks,
  restoreAllPlayersFromIndividualFiles,
  sanitizeWorldForClientBroadcast,
  saveAllPlayersIndividualDataFiles,
  saveAllPlayersIndividualDataFilesAsync,
  savePlayerIndividualDataFile,
  sealPlayerAccountResources,
  sendWblessFromCommonPoolToPlayer,
  serializeAndEncryptWorldState,
  serializeAndEncryptWorldStateWithPlain,
  signAndExecuteInGameWalletTransaction,
  updateInGameWalletBalanceEntry,
  verifyAndConfirmBlessingTransactionOnChain,
  withdrawFromPlayerInGameWallet,
  getAdminPublicStatus,
  getPublicActiveBlockchainConfig,
  autoDisableExpiredAdminAccessCountdownIfNeeded,
  processDueAdminBroadcastMessagesInVault,
  loadOrInitEncryptedAdminVault,
  processEmptyPlayersWarningAndAutoPurge,
  setupOrAuthenticateSingleAdmin,
  updateAdminBlockchainDashboardConfig,
  updateSingleAdminProfile,
  verifyAdminSessionToken,
  revealSystemGameWalletsForAdmin,
  listGameProjectBackupTree,
  readSelectedGameProjectBackupFiles,
  buildTarArchiveFromBackupFiles,
  writeUploadedGameProjectFiles,
  checkFreeBaseClaimEligibility,
  recordFreeBaseClaim,
  normalizeClientIpForFreeBase,
} from './src/game/securityVault';
import {
  DIVI_MAINNET_RPC_URL,
  DiviGameAddressManager,
  DiviGameBalanceService,
  DiviGameDepositMonitor,
  DiviGameHistoryService,
  DiviGameNetworkProvider,
  DiviGamePlayerIsolation,
  DiviGameSecurityManager,
  DiviGameTransactionSigner,
  DiviGameUTXOManager,
} from './src/divi';
import {
  buildExchangeAssetSellLockKey,
  canPlayerSellBlocksIntoTargetAsset,
  DiviServerDatabaseStore,
  initOrLoadGameDiviPoolWallet,
  sendDiviFromGamePoolToPlayer,
} from './src/divi/DiviServerStore';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STATE_FILE = path.join(DATA_DIR, 'galaxy-state.json');
const BACKUP_STATE_FILE = path.join(DATA_DIR, 'galaxy-state.backup.json');
const MIRROR_STATE_FILE = path.join(DATA_DIR, 'galaxy-state.mirror.json');
const TMP_MIRROR_STATE_FILE = path.join('/tmp', 'bless-galaxy-state.mirror.json');

// Inicializa al arrancar el sistema del juego la Wallet interna invisible en la red Blessing (ID 797966)
// como dirección única de fondo común para el token WBLESS (0xCF3a7ACd066Aa9556E000F59199338bCE92AF850)
const systemBlessingPoolWallet = initOrLoadInvisibleBlessingWallet(DATA_DIR);
// Inicializa la bóveda cifrada en disco del único usuario administrador y su dashboard de red blockchain
loadOrInitEncryptedAdminVault(DATA_DIR);

// Inicializa arquitectura modular DIVI Mainnet (exclusivamente Mainnet via IronDivi, sin afectar redes EVM)
const diviDbStore = new DiviServerDatabaseStore(DATA_DIR);
const diviNetworkProvider = new DiviGameNetworkProvider();
const diviBalanceService = new DiviGameBalanceService(diviNetworkProvider);
const diviUtxoManager = new DiviGameUTXOManager(diviNetworkProvider);
const diviHistoryService = new DiviGameHistoryService(diviNetworkProvider);
const diviDepositMonitor = new DiviGameDepositMonitor(diviNetworkProvider);
const diviPlayerIsolation = new DiviGamePlayerIsolation();
const systemDiviGamePoolWallet = initOrLoadGameDiviPoolWallet(DATA_DIR);

function hashPassword(raw: string): string {
  return crypto.createHash('sha256').update(`bless-galaxy:${raw}`).digest('hex');
}

function lerpAngle(current: number, target: number, factor: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * factor;
}

function tryReadWorldFile(filePath: string): GalaxyWorldState | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf-8');
    if (!raw || !raw.trim()) return null;
    const parsed = parseAndVerifyWorldStateFromDisk(raw, DATA_DIR);
    if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray(parsed.bases) &&
      parsed.bases.length > 0 &&
      parsed.players &&
      typeof parsed.players === 'object'
    ) {
      return parsed;
    }
  } catch {
    // Fallback to backup or mirror file if primary was interrupted mid-write
  }
  return null;
}

function getBaseZoneId(base: Pick<StarBaseInstance, 'zoneId' | 'index' | 'x' | 'y'> | null | undefined): number {
  if (!base) return 1;
  if (typeof base.zoneId === 'number' && Number.isFinite(base.zoneId)) {
    return normalizeZoneId(base.zoneId, 1);
  }
  if (typeof base.index === 'number' && Number.isFinite(base.index) && base.index >= 1) {
    return getZoneIdForBaseIndex(base.index - 1);
  }
  return getZoneIdForPoint(base.x, base.y);
}

function getShipZoneId(ship: Pick<ShipInstance, 'zoneId' | 'baseId' | 'x' | 'y'> | null | undefined): number {
  if (!ship) return 1;
  if (typeof ship.zoneId === 'number' && Number.isFinite(ship.zoneId)) {
    return normalizeZoneId(ship.zoneId, 1);
  }
  return getZoneIdForPoint(ship.x, ship.y);
}

function getPlayerZoneId(
  player: Pick<PlayerAccount, 'zoneId' | 'baseId'> | null | undefined,
  targetWorld: GalaxyWorldState = world
): number {
  if (!player) return 1;
  if (player.baseId && targetWorld?.bases) {
    const ownedBase = targetWorld.bases.find((b) => b.id === player.baseId);
    if (ownedBase) return getBaseZoneId(ownedBase);
  }
  if (typeof player.zoneId === 'number' && Number.isFinite(player.zoneId)) {
    return normalizeZoneId(player.zoneId, 1);
  }
  return 1;
}

function ensurePerZoneWorldMaps(targetWorld: GalaxyWorldState, nowMs: number): void {
  if (!targetWorld.pirateScheduleByZone || typeof targetWorld.pirateScheduleByZone !== 'object') {
    targetWorld.pirateScheduleByZone = {};
  }
  if (!targetWorld.titanusByZone || typeof targetWorld.titanusByZone !== 'object') {
    targetWorld.titanusByZone = {};
  }
  if (!targetWorld.blessByZone || typeof targetWorld.blessByZone !== 'object') {
    targetWorld.blessByZone = {};
  }
  if (!targetWorld.bless2ByZone || typeof targetWorld.bless2ByZone !== 'object') {
    targetWorld.bless2ByZone = {};
  }

  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    if (!Array.isArray(targetWorld.pirateScheduleByZone[z])) {
      targetWorld.pirateScheduleByZone[z] =
        z === 1 && Array.isArray(targetWorld.pirateSchedule)
          ? targetWorld.pirateSchedule
          : createInitialPirateSchedule(targetWorld.createdAt || nowMs);
    }
    const pSched = targetWorld.pirateScheduleByZone[z];
    for (let i = 0; i < PIRATE_MAX_COUNT; i++) {
      const slot = pSched[i];
      if (!slot) {
        pSched[i] = {
          slotIndex: i,
          pirateName: PIRATE_SHIP_NAMES[i] || `Corsario Pirata ${i + 1}`,
          nextSpawnAt: getInitialPirateSpawnTimestamp(targetWorld.createdAt || nowMs, i),
          activeShipId: null,
          nextSpawnLevel: PIRATE_MIN_LEVEL,
        };
      } else {
        slot.slotIndex = i;
        slot.pirateName = PIRATE_SHIP_NAMES[i] || slot.pirateName || `Corsario Pirata ${i + 1}`;
        if (typeof slot.nextSpawnAt !== 'number' || !Number.isFinite(slot.nextSpawnAt)) {
          slot.nextSpawnAt = getInitialPirateSpawnTimestamp(targetWorld.createdAt || nowMs, i);
        }
        if (typeof slot.nextSpawnLevel !== 'number' || !Number.isFinite(slot.nextSpawnLevel)) {
          slot.nextSpawnLevel = PIRATE_MIN_LEVEL;
        } else {
          slot.nextSpawnLevel = Math.max(
            PIRATE_MIN_LEVEL,
            Math.min(PIRATE_MAX_LEVEL, Math.floor(slot.nextSpawnLevel))
          );
        }
      }
    }
    if (pSched.length > PIRATE_MAX_COUNT) pSched.length = PIRATE_MAX_COUNT;

    if (!targetWorld.titanusByZone[z] || typeof targetWorld.titanusByZone[z] !== 'object') {
      targetWorld.titanusByZone[z] =
        z === 1 && targetWorld.titanusState
          ? targetWorld.titanusState
          : createInitialTitanusWorldState(targetWorld.createdAt || nowMs, z);
    }
    const ts = targetWorld.titanusByZone[z];
    if (!ts.impactPointsByPlayer || typeof ts.impactPointsByPlayer !== 'object') {
      ts.impactPointsByPlayer = {};
    }
    if (!Array.isArray(ts.superRays)) ts.superRays = [];
    if (typeof ts.carriedOverCrystals !== 'number') ts.carriedOverCrystals = 0;
    if (typeof ts.carriedOverBlocks !== 'number') ts.carriedOverBlocks = 0;

    if (!targetWorld.blessByZone[z] || typeof targetWorld.blessByZone[z] !== 'object') {
      targetWorld.blessByZone[z] =
        z === 1 && targetWorld.blessState
          ? targetWorld.blessState
          : createInitialBlessWorldState(targetWorld.createdAt || nowMs);
    }
    const bs = targetWorld.blessByZone[z];
    if (!Array.isArray(bs.recentCycleSpawnPoints)) bs.recentCycleSpawnPoints = [];
    if (!Array.isArray(bs.alertedPlayerIds)) bs.alertedPlayerIds = [];
    if (!Array.isArray(bs.inRangeRevealedPlayerIds)) {
      bs.inRangeRevealedPlayerIds = [...bs.alertedPlayerIds];
    }
    if (!bs.exchangesByPlayer || typeof bs.exchangesByPlayer !== 'object') bs.exchangesByPlayer = {};
    if (!Array.isArray(bs.couriers)) bs.couriers = [];
    if (!Array.isArray(bs.pendingDispatches)) bs.pendingDispatches = [];
    if (typeof bs.crystalsReceived !== 'number') bs.crystalsReceived = 0;
    if (typeof bs.currentUnitIndex !== 'number') bs.currentUnitIndex = 0;

    if (!targetWorld.bless2ByZone[z] || typeof targetWorld.bless2ByZone[z] !== 'object') {
      targetWorld.bless2ByZone[z] =
        z === 1 && targetWorld.bless2State
          ? targetWorld.bless2State
          : createInitialBless2WorldState(targetWorld.createdAt || nowMs, z);
    }
    const b2s = targetWorld.bless2ByZone[z];
    if (!Array.isArray(b2s.couriers)) b2s.couriers = [];
    if (!Array.isArray(b2s.alertedPlayerIds)) b2s.alertedPlayerIds = [];
    if (!b2s.dispatchesByPlayer || typeof b2s.dispatchesByPlayer !== 'object') {
      b2s.dispatchesByPlayer = {};
    }
    if (typeof b2s.nextSpawnAt !== 'number' || !Number.isFinite(b2s.nextSpawnAt)) {
      b2s.nextSpawnAt = nowMs + BLESS2_SPAWN_INTERVAL_MS;
    }
  }

  targetWorld.pirateSchedule = targetWorld.pirateScheduleByZone[1];
  targetWorld.titanusState = targetWorld.titanusByZone[1];
  targetWorld.blessState = targetWorld.blessByZone[1];
  targetWorld.bless2State = targetWorld.bless2ByZone[1];
}

function getZoneTitanusState(zoneId: number): TitanusWorldState {
  const z = normalizeZoneId(zoneId, 1);
  if (!world.titanusByZone) world.titanusByZone = {};
  if (!world.titanusByZone[z]) {
    world.titanusByZone[z] = createInitialTitanusWorldState(world.createdAt || Date.now(), z);
  }
  return world.titanusByZone[z];
}

function getZonePirateSchedule(zoneId: number): PirateSlotSchedule[] {
  const z = normalizeZoneId(zoneId, 1);
  if (!world.pirateScheduleByZone) world.pirateScheduleByZone = {};
  if (!Array.isArray(world.pirateScheduleByZone[z])) {
    world.pirateScheduleByZone[z] = createInitialPirateSchedule(world.createdAt || Date.now());
  }
  const desiredCount = getEffectivePirateMaxCount();
  const current = world.pirateScheduleByZone[z];
  if (current.length < desiredCount) {
    const now = Date.now();
    for (let slotIndex = current.length; slotIndex < desiredCount; slotIndex++) {
      current.push({
        slotIndex,
        pirateName: PIRATE_SHIP_NAMES[slotIndex] || `Corsario Pirata ${slotIndex + 1}`,
        nextSpawnAt: now + (slotIndex - current.length + 1) * 60_000,
        activeShipId: null,
        nextSpawnLevel: PIRATE_MIN_LEVEL,
      });
    }
  }
  return current;
}

function getZoneBlessState(zoneId: number): BlessWorldState {
  const z = normalizeZoneId(zoneId, 1);
  if (!world.blessByZone) world.blessByZone = {};
  if (!world.blessByZone[z]) {
    world.blessByZone[z] = createInitialBlessWorldState(world.createdAt || Date.now());
  }
  return world.blessByZone[z];
}

function getZoneBless2State(zoneId: number): Bless2WorldState {
  const z = normalizeZoneId(zoneId, 1);
  if (!world.bless2ByZone) world.bless2ByZone = {};
  if (!world.bless2ByZone[z]) {
    world.bless2ByZone[z] = createInitialBless2WorldState(world.createdAt || Date.now(), z);
  }
  return world.bless2ByZone[z];
}

/**
 * Garantiza que TODAS las 240 bases (incluyendo bases ya compradas o restauradas desde archivos individuales)
 * permanezcan exactamente en sus coordenadas hexagonales canónicas de su Zona (30 bases × 8 Zonas,
 * separación exacta de 15,000 u entre bases vecinas), preservando SIEMPRE la zona original de cada base
 * existente y reubicando suavemente su nodo de cristal, el `zoneId` de su dueño y las naves asociadas sin pérdida de progreso.
 */
function enforceCanonicalEightZoneBasePositions(targetWorld: GalaxyWorldState): boolean {
  const zoneCoordsByZone = new Map<number, Array<{ x: number; y: number; zoneId: number }>>();
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    zoneCoordsByZone.set(z, generateZoneHexBaseCoords(z));
  }

  // Agrupar bases respetando estrictamente su zoneId actual para nunca mover jugadores de zona
  const buckets = new Map<number, StarBaseInstance[]>();
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    buckets.set(z, []);
  }
  const overflow: StarBaseInstance[] = [];

  const prioritizedBases = [...targetWorld.bases].sort((a, b) => {
    const aHuman = Boolean(a.ownerId) && !a.isAiFaction && !String(a.ownerId).startsWith('faction-') ? 1 : 0;
    const bHuman = Boolean(b.ownerId) && !b.isAiFaction && !String(b.ownerId).startsWith('faction-') ? 1 : 0;
    if (aHuman !== bHuman) return bHuman - aHuman;
    return (a.index || 0) - (b.index || 0);
  });

  for (let i = 0; i < prioritizedBases.length; i++) {
    const b = prioritizedBases[i];
    const preferredZ =
      typeof b.zoneId === 'number' &&
      Number.isFinite(b.zoneId) &&
      b.zoneId >= 1 &&
      b.zoneId <= GALAXY_ZONE_COUNT
        ? Math.floor(b.zoneId)
        : getZoneIdForBaseIndex(
            typeof b.index === 'number' && Number.isFinite(b.index) ? b.index - 1 : i
          );
    const list = buckets.get(preferredZ)!;
    if (list.length < BASES_PER_ZONE) {
      list.push(b);
    } else {
      overflow.push(b);
    }
  }

  for (const b of overflow) {
    for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
      const list = buckets.get(z)!;
      if (list.length < BASES_PER_ZONE) {
        list.push(b);
        break;
      }
    }
  }

  const orderedBases: StarBaseInstance[] = [];
  const baseDeltaById = new Map<string, { dx: number; dy: number; zoneId: number }>();
  const baseZoneById = new Map<string, number>();
  let anyMoved = false;

  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const list = buckets.get(z)!;
    const coords = zoneCoordsByZone.get(z)!;
    for (let localIdx = 0; localIdx < list.length; localIdx++) {
      const b = list[localIdx];
      const slot = coords[localIdx] || coords[localIdx % coords.length];
      const canonicalIndex = (z - 1) * BASES_PER_ZONE + localIdx + 1;
      const dx = slot.x - b.x;
      const dy = slot.y - b.y;
      const needsRelocate =
        Math.abs(dx) > 1 ||
        Math.abs(dy) > 1 ||
        b.zoneId !== z ||
        b.index !== canonicalIndex;

      if (needsRelocate) {
        b.zoneId = z;
        b.index = canonicalIndex;
        b.x = slot.x;
        b.y = slot.y;
        baseDeltaById.set(b.id, { dx, dy, zoneId: z });
        anyMoved = true;
      }
      baseZoneById.set(b.id, z);

      if (b.crystalNode && needsRelocate) {
        b.crystalNode.x = Math.round(b.crystalNode.x + dx);
        b.crystalNode.y = Math.round(b.crystalNode.y + dy);
      }
      const crystalValidation = ensureValidBaseCrystalNodePosition({
        baseId: b.id,
        baseIndex: canonicalIndex,
        baseX: b.x,
        baseY: b.y,
        baseLevel: b.level,
        crystalNode: b.crystalNode,
      });
      b.crystalNode = crystalValidation.crystalNode;
      if (crystalValidation.repaired) {
        anyMoved = true;
      }

      orderedBases.push(b);
    }
  }

  if (targetWorld.bases.length !== orderedBases.length) {
    anyMoved = true;
  }
  targetWorld.bases = orderedBases;

  // Filtrar naves cuyas bases ya no existen tras reducción de zonas
  const beforeShipsCount = targetWorld.ships.length;
  targetWorld.ships = targetWorld.ships.filter((s) => {
    if (s.isPirate || s.isTitanus || s.isBlessCarrier || s.isBless2Carrier) {
      return typeof s.zoneId !== 'number' || (s.zoneId >= 1 && s.zoneId <= GALAXY_ZONE_COUNT);
    }
    return baseZoneById.has(s.baseId);
  });
  if (targetWorld.ships.length !== beforeShipsCount) {
    anyMoved = true;
  }

  for (const s of targetWorld.ships) {
    if (s.isPirate || s.isTitanus || s.isBlessCarrier || s.isBless2Carrier) {
      const z = normalizeZoneId(s.zoneId, 1);
      if (getZoneIdForPoint(s.x, s.y) !== z || s.zoneId !== z) {
        const clamped = clampPointToZoneBounds(s.x, s.y, z, 1200);
        s.zoneId = z;
        s.x = clamped.x;
        s.y = clamped.y;
        anyMoved = true;
      }
      continue;
    }
    const delta = baseDeltaById.get(s.baseId);
    const targetZoneId = baseZoneById.get(s.baseId) ?? normalizeZoneId(s.zoneId, getZoneIdForPoint(s.x, s.y));
    if (delta) {
      const clamped = clampPointToZoneBounds(s.x + delta.dx, s.y + delta.dy, delta.zoneId, 200);
      s.zoneId = delta.zoneId;
      s.x = clamped.x;
      s.y = clamped.y;
      if (typeof s.targetX === 'number' && typeof s.targetY === 'number') {
        const ct = clampPointToZoneBounds(s.targetX + delta.dx, s.targetY + delta.dy, delta.zoneId, 200);
        s.targetX = ct.x;
        s.targetY = ct.y;
      }
      if (typeof s.patrolStartX === 'number' && typeof s.patrolStartY === 'number' && s.order === 'patrol') {
        const cs = clampPointToZoneBounds(s.patrolStartX + delta.dx, s.patrolStartY + delta.dy, delta.zoneId, 200);
        s.patrolStartX = cs.x;
        s.patrolStartY = cs.y;
      }
      if (typeof s.patrolEndX === 'number' && typeof s.patrolEndY === 'number') {
        const ce = clampPointToZoneBounds(s.patrolEndX + delta.dx, s.patrolEndY + delta.dy, delta.zoneId, 200);
        s.patrolEndX = ce.x;
        s.patrolEndY = ce.y;
      }
      anyMoved = true;
    } else if (s.zoneId !== targetZoneId || getZoneIdForPoint(s.x, s.y) !== targetZoneId) {
      const clamped = clampPointToZoneBounds(s.x, s.y, targetZoneId, 200);
      s.zoneId = targetZoneId;
      s.x = clamped.x;
      s.y = clamped.y;
      if (typeof s.targetX === 'number' && typeof s.targetY === 'number') {
        const ct = clampPointToZoneBounds(s.targetX, s.targetY, targetZoneId, 200);
        s.targetX = ct.x;
        s.targetY = ct.y;
      }
      anyMoved = true;
    }
    if (s.typeId === 'recolector') {
      const homeB = orderedBases.find((b) => b.id === s.baseId);
      if (homeB && homeB.crystalNode && Math.hypot(s.x - homeB.x, s.y - homeB.y) > 950) {
        s.zoneId = homeB.zoneId;
        s.x = homeB.crystalNode.x;
        s.y = homeB.crystalNode.y;
        anyMoved = true;
      }
    }
  }

  for (const p of Object.values(targetWorld.players || {})) {
    if (p.baseId && baseZoneById.has(p.baseId)) {
      const canonicalZ = baseZoneById.get(p.baseId)!;
      if (p.zoneId !== canonicalZ) {
        p.zoneId = canonicalZ;
        anyMoved = true;
      }
    }
  }

  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const zBounds = getZoneBounds(z);
    const ts = targetWorld.titanusByZone?.[z];
    if (ts && getZoneIdForPoint(ts.sphereX, ts.sphereY) !== z) {
      const cs = clampPointToZoneBounds(ts.sphereX, ts.sphereY, z, 4000);
      ts.sphereX = cs.x;
      ts.sphereY = cs.y;
      anyMoved = true;
    }
    const b2s = targetWorld.bless2ByZone?.[z];
    if (b2s && getZoneIdForPoint(b2s.shipX, b2s.shipY) !== z) {
      b2s.shipX = zBounds.centerX;
      b2s.shipY = zBounds.centerY;
      anyMoved = true;
    }
  }

  return anyMoved;
}

function migrateAndNormalizeWorld(parsed: GalaxyWorldState): GalaxyWorldState {
  const previousSchemaRev = typeof parsed.schemaRev === 'number' ? parsed.schemaRev : 0;
  parsed.schemaRev = 17;
  if (!Array.isArray(parsed.ships)) parsed.ships = [];
  if (!Array.isArray(parsed.recentCombatFX)) parsed.recentCombatFX = [];

  // Migración segura por zona (25 -> 30 bases/zona = 240 bases totales):
  // preserva TODAS las bases existentes en su zona original y agrega las 5 bases libres nuevas dentro de CADA zona.
  if (parsed.bases.length < TOTAL_STAR_BASES) {
    const templateWorld = createInitialGalaxyWorld();
    const existingBaseIds = new Set(parsed.bases.map((b) => b.id));
    let maxNumericBaseNum = parsed.bases.length;
    for (const b of parsed.bases) {
      const m = /^base-(\d+)$/i.exec(b.id);
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n > maxNumericBaseNum) maxNumericBaseNum = n;
      }
    }

    const byZone = new Map<number, StarBaseInstance[]>();
    for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) byZone.set(z, []);

    for (let i = 0; i < parsed.bases.length; i++) {
      const b = parsed.bases[i];
      let z: number;
      if (typeof b.zoneId === 'number' && Number.isFinite(b.zoneId) && b.zoneId >= 1 && b.zoneId <= GALAXY_ZONE_COUNT) {
        z = Math.floor(b.zoneId);
      } else if (previousSchemaRev < 17 && typeof b.index === 'number' && b.index >= 1 && b.index <= 200) {
        z = normalizeZoneId(Math.floor((b.index - 1) / 25) + 1, 1);
      } else {
        z = getZoneIdForPoint(b.x, b.y);
      }
      b.zoneId = z;
      byZone.get(z)!.push(b);
    }

    for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
      const list = byZone.get(z)!;
      const zoneCoords = generateZoneHexBaseCoords(z);
      const templateZoneBases = templateWorld.bases.filter((tb) => tb.zoneId === z);

      while (list.length < BASES_PER_ZONE) {
        const localIdx = list.length;
        const coord = zoneCoords[localIdx] || zoneCoords[localIdx % zoneCoords.length];
        const tmpl = templateZoneBases[localIdx] || templateZoneBases[templateZoneBases.length - 1];
        maxNumericBaseNum++;
        let newBaseId = `base-${maxNumericBaseNum}`;
        while (existingBaseIds.has(newBaseId)) {
          maxNumericBaseNum++;
          newBaseId = `base-${maxNumericBaseNum}`;
        }
        existingBaseIds.add(newBaseId);

        const canonicalIdx = (z - 1) * BASES_PER_ZONE + localIdx + 1;
        const crystalAngle = getCanonicalBaseCrystalAngle(canonicalIdx);
        const crystalX = Math.round(coord.x + Math.cos(crystalAngle) * CRYSTAL_DISTANCE_FROM_BASE_CENTER);
        const crystalY = Math.round(coord.y + Math.sin(crystalAngle) * CRYSTAL_DISTANCE_FROM_BASE_CENTER);
        const mineSpecs = getCrystalMineSpecsForBaseLevel(1);
        const maxEnergy = getBaseMaxEnergy(1);

        list.push({
          id: newBaseId,
          index: canonicalIdx,
          zoneId: z,
          name: tmpl ? `${tmpl.name.replace(/-\d+$/, '')}-${String(maxNumericBaseNum).padStart(3, '0')}` : `Nova Citadel-${String(maxNumericBaseNum).padStart(3, '0')}`,
          ownerId: null,
          ownerName: null,
          isAiFaction: false,
          level: 1,
          x: coord.x,
          y: coord.y,
          shape: tmpl ? tmpl.shape : 'citadel',
          primaryColor: tmpl ? tmpl.primaryColor : '#38bdf8',
          secondaryColor: tmpl ? tmpl.secondaryColor : '#0ea5e9',
          glowColor: tmpl ? tmpl.glowColor : '#7dd3fc',
          energy: maxEnergy,
          maxEnergy,
          isDestroyed: false,
          destroyedAt: null,
          storedCrystals: 0,
          freeRenameUsed: false,
          crystalNode: {
            id: `crystal-${maxNumericBaseNum}`,
            baseId: newBaseId,
            x: crystalX,
            y: crystalY,
            remaining: mineSpecs.maxCapacity,
            maxCapacity: mineSpecs.maxCapacity,
            depletedAt: null,
            regenDurationMs: mineSpecs.regenDurationMs,
          },
          defenses: [],
          acquireCostBlocks: BASE_INITIAL_PURCHASE_COST_BLOCKS,
        });
      }
    }

    const rebuilt: StarBaseInstance[] = [];
    for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
      rebuilt.push(...byZone.get(z)!);
    }
    parsed.bases = rebuilt;
  }

  if (!Array.isArray(parsed.attackHistory)) {
    parsed.attackHistory = [];
  } else {
    parsed.attackHistory = parsed.attackHistory.filter((r) => r && r.targetKind === 'base');
  }

  if (!Array.isArray(parsed.messages)) {
    parsed.messages = [];
  } else {
    parsed.messages = enforceInboxMessageLimit(parsed.messages, MAX_INBOX_MESSAGES);
  }

  if (!Array.isArray(parsed.chatMessages)) {
    parsed.chatMessages = [];
  } else {
    const limitedChats = enforceChatMessageLimit(parsed.chatMessages, MAX_CHAT_MESSAGES);
    parsed.chatMessages = pruneChatMessagesByInactivity(limitedChats, Date.now()).messages;
  }

  if (!Array.isArray(parsed.marketOrders)) {
    parsed.marketOrders = [];
  } else {
    parsed.marketOrders = parsed.marketOrders.filter(
      (o) =>
        o &&
        typeof o.id === 'string' &&
        typeof o.sellerId === 'string' &&
        Boolean(parsed.players && parsed.players[o.sellerId]) &&
        typeof o.priceBlocks === 'number' &&
        o.priceBlocks >= 1
    );
  }

  if (!Array.isArray(parsed.marketHistory)) {
    parsed.marketHistory = [];
  } else {
    parsed.marketHistory = enforceMarketHistoryLimitPerCase(
      parsed.marketHistory,
      MAX_MARKET_HISTORY_PER_CASE
    );
  }

  const loadNow = Date.now();
  if (!Array.isArray(parsed.pirateSchedule)) {
    parsed.pirateSchedule = createInitialPirateSchedule(loadNow);
  } else {
    for (let i = 0; i < PIRATE_MAX_COUNT; i++) {
      const slot = parsed.pirateSchedule[i];
      if (!slot) {
        parsed.pirateSchedule[i] = {
          slotIndex: i,
          pirateName: PIRATE_SHIP_NAMES[i] || `Corsario Pirata ${i + 1}`,
          nextSpawnAt: getInitialPirateSpawnTimestamp(parsed.createdAt || loadNow, i),
          activeShipId: null,
          nextSpawnLevel: PIRATE_MIN_LEVEL,
        };
      } else {
        slot.slotIndex = i;
        slot.pirateName = PIRATE_SHIP_NAMES[i] || slot.pirateName || `Corsario Pirata ${i + 1}`;
        if (typeof slot.nextSpawnAt !== 'number' || !Number.isFinite(slot.nextSpawnAt)) {
          slot.nextSpawnAt = getInitialPirateSpawnTimestamp(parsed.createdAt || loadNow, i);
        }
        if (typeof slot.nextSpawnLevel !== 'number' || !Number.isFinite(slot.nextSpawnLevel)) {
          slot.nextSpawnLevel = PIRATE_MIN_LEVEL;
        } else {
          slot.nextSpawnLevel = Math.max(
            PIRATE_MIN_LEVEL,
            Math.min(PIRATE_MAX_LEVEL, Math.floor(slot.nextSpawnLevel))
          );
        }
      }
    }
    if (parsed.pirateSchedule.length > PIRATE_MAX_COUNT) {
      parsed.pirateSchedule.length = PIRATE_MAX_COUNT;
    }
  }

  if (!parsed.titanusState || typeof parsed.titanusState !== 'object') {
    parsed.titanusState = createInitialTitanusWorldState(loadNow);
  } else {
    if (!parsed.titanusState.impactPointsByPlayer || typeof parsed.titanusState.impactPointsByPlayer !== 'object') {
      parsed.titanusState.impactPointsByPlayer = {};
    }
    if (!Array.isArray(parsed.titanusState.superRays)) {
      parsed.titanusState.superRays = [];
    }
    if (typeof parsed.titanusState.carriedOverCrystals !== 'number') {
      parsed.titanusState.carriedOverCrystals = 0;
    }
    if (typeof parsed.titanusState.carriedOverBlocks !== 'number') {
      parsed.titanusState.carriedOverBlocks = 0;
    }
  }

  if (!parsed.blessState || typeof parsed.blessState !== 'object') {
    parsed.blessState = createInitialBlessWorldState(loadNow);
  } else {
    if (!Array.isArray(parsed.blessState.recentCycleSpawnPoints)) {
      parsed.blessState.recentCycleSpawnPoints = [];
    }
    if (!Array.isArray(parsed.blessState.alertedPlayerIds)) {
      parsed.blessState.alertedPlayerIds = [];
    }
    if (!Array.isArray(parsed.blessState.inRangeRevealedPlayerIds)) {
      parsed.blessState.inRangeRevealedPlayerIds = [...parsed.blessState.alertedPlayerIds];
    }
    if (!parsed.blessState.exchangesByPlayer || typeof parsed.blessState.exchangesByPlayer !== 'object') {
      parsed.blessState.exchangesByPlayer = {};
    }
    if (!Array.isArray(parsed.blessState.couriers)) {
      parsed.blessState.couriers = [];
    }
    if (!Array.isArray(parsed.blessState.pendingDispatches)) {
      parsed.blessState.pendingDispatches = [];
    }
    if (typeof parsed.blessState.crystalsReceived !== 'number') {
      parsed.blessState.crystalsReceived = 0;
    }
    if (typeof parsed.blessState.currentUnitIndex !== 'number') {
      parsed.blessState.currentUnitIndex = 0;
    }
  }

  if (!parsed.bless2State || typeof parsed.bless2State !== 'object') {
    parsed.bless2State = createInitialBless2WorldState(loadNow);
  } else {
    if (!Array.isArray(parsed.bless2State.couriers)) {
      parsed.bless2State.couriers = [];
    }
    if (!Array.isArray(parsed.bless2State.alertedPlayerIds)) {
      parsed.bless2State.alertedPlayerIds = [];
    }
    if (!parsed.bless2State.dispatchesByPlayer || typeof parsed.bless2State.dispatchesByPlayer !== 'object') {
      parsed.bless2State.dispatchesByPlayer = {};
    }
    if (typeof parsed.bless2State.nextSpawnAt !== 'number' || !Number.isFinite(parsed.bless2State.nextSpawnAt)) {
      parsed.bless2State.nextSpawnAt = loadNow + BLESS2_SPAWN_INTERVAL_MS;
    }
  }
  ensurePerZoneWorldMaps(parsed, loadNow);

  // Migración y verificación canónica sin pérdida de progreso hacia las 8 Zonas × 25 Bases (15,000 u exactas)
  void previousSchemaRev;
  enforceCanonicalEightZoneBasePositions(parsed);

  const baseZoneByIdForPlayers = new Map<string, number>();
  for (let i = 0; i < parsed.bases.length; i++) {
    const b = parsed.bases[i];
    if (typeof b.zoneId !== 'number' || b.zoneId < 1 || b.zoneId > GALAXY_ZONE_COUNT) {
      b.zoneId = getZoneIdForBaseIndex(i);
    }
    baseZoneByIdForPlayers.set(b.id, b.zoneId);
  }
  for (const s of parsed.ships) {
    if (typeof s.zoneId !== 'number' || s.zoneId < 1 || s.zoneId > GALAXY_ZONE_COUNT) {
      s.zoneId = baseZoneByIdForPlayers.get(s.baseId) ?? getZoneIdForPoint(s.x, s.y);
    }
  }

  for (const p of Object.values(parsed.players || {})) {
    if (p.baseId && baseZoneByIdForPlayers.has(p.baseId)) {
      p.zoneId = baseZoneByIdForPlayers.get(p.baseId)!;
    } else if (typeof p.zoneId === 'number' && Number.isFinite(p.zoneId)) {
      p.zoneId = normalizeZoneId(p.zoneId, 1);
    }
    if (!Array.isArray(p.declaredWarOnIds)) {
      p.declaredWarOnIds = [];
    }
    if (!Array.isArray(p.alliedPlayerIds)) {
      p.alliedPlayerIds = [];
    }
    if (!Array.isArray(p.pendingAllianceRequestsFrom)) {
      p.pendingAllianceRequestsFrom = [];
    }
    if (!Array.isArray(p.unlockedCruiserPowers)) {
      p.unlockedCruiserPowers = [];
    }
    if (typeof p.autoReturnIdleShips !== 'boolean') {
      p.autoReturnIdleShips = false;
    }
    if (typeof p.battleScore !== 'number' || !Number.isFinite(p.battleScore)) {
      p.battleScore = 0;
    }
    if (
      !p.id.startsWith('faction-') &&
      typeof p.truceUntil === 'undefined' &&
      !p.truceBroken
    ) {
      p.truceUntil = loadNow + TRUCE_MAGNETIC_FIELD_DURATION_MS;
      p.truceBroken = false;
      p.declaredWarOnIds = [];
    }
  }

  for (const b of parsed.bases) {
    b.acquireCostBlocks = BASE_INITIAL_PURCHASE_COST_BLOCKS;
    const targetMax = getBaseMaxEnergy(b.level);
    if (b.maxEnergy !== targetMax) {
      const ratio = b.maxEnergy > 0 ? b.energy / b.maxEnergy : 1;
      b.maxEnergy = targetMax;
      b.energy = b.isDestroyed ? 0 : Math.min(targetMax, Math.round(ratio * targetMax));
    }
    const crystalValid = ensureValidBaseCrystalNodePosition({
      baseId: b.id,
      baseIndex: b.index,
      baseX: b.x,
      baseY: b.y,
      baseLevel: b.level,
      crystalNode: b.crystalNode,
    });
    b.crystalNode = crystalValid.crystalNode;
    if (!Array.isArray(b.defenses)) {
      b.defenses = b.isAiFaction ? createDefaultDefensesForBase(b.id, b.level) : [];
    }
    if (!Array.isArray(b.shipBuildQueue)) {
      b.shipBuildQueue = [];
    }
    if (!Array.isArray(b.defenseBuildQueue)) {
      b.defenseBuildQueue = [];
    }
    if (b.isDestroyed) {
      const rebuildSt = getDestroyedBaseReconstructionStatus({
        isDestroyed: b.isDestroyed,
        destroyedAt: b.destroyedAt,
        rebuildStartedAt: b.rebuildStartedAt,
        rebuildCompletesAt: b.rebuildCompletesAt,
        nowMs: loadNow,
      });
      if (rebuildSt.rebuildCompleted) {
        completeDestroyedBaseReconstructionOnWorld(parsed, b, loadNow);
      } else if (rebuildSt.expiredThreeDayWindow && !b.isAiFaction) {
        releaseExpiredDestroyedBaseToFreePool(parsed, b);
      }
    }
    const owner = b.ownerId ? parsed.players[b.ownerId] : null;
    b.truceUntil =
      owner && !owner.truceBroken && isTruceMagneticFieldActive(owner.truceUntil, loadNow)
        ? owner.truceUntil
        : null;
    b.crystalBridge = syncCrystalBridgeWithBaseLevel(
      b.crystalBridge,
      b.level,
      Boolean(b.ownerId && !b.isDestroyed),
      loadNow
    );

    // Filtrar antiguos recolectores de la cola de construcción y materializar naves de combate cuyo tiempo ya se cumplió
    if (Array.isArray(b.shipBuildQueue) && b.shipBuildQueue.length > 0 && !b.isDestroyed) {
      b.shipBuildQueue = b.shipBuildQueue.filter((q) => q && q.typeId !== 'recolector');
      const remainingQueue = [];
      for (const item of b.shipBuildQueue) {
        if (loadNow >= item.completesAt) {
          const spec = SHIP_CATALOG[item.typeId];
          if (spec && !spec.isHarvester) {
            const ownerPlayer = parsed.players[item.ownerId];
            const myShipsNow = parsed.ships.filter((s) => s.ownerId === item.ownerId && s.energy > 0);
            const myWarshipsNow = myShipsNow.filter((s) => !SHIP_CATALOG[s.typeId].isHarvester);
            const currentOrbitingWarships = myWarshipsNow.filter(
              (s) => s.order === 'orbit_base' || s.order === 'defend'
            ).length;
            const canJoinBaseOrbit =
              spec.isHarvester || currentOrbitingWarships < MAX_BASE_ORBITING_WARSHIPS;

            const spawnAngle = Math.random() * Math.PI * 2;
            let spawnX = Math.round(b.x + Math.cos(spawnAngle) * 250);
            let spawnY = Math.round(b.y + Math.sin(spawnAngle) * 250);
            if (!canJoinBaseOrbit) {
              const extraIdx = Math.max(0, myWarshipsNow.length - MAX_BASE_ORBITING_WARSHIPS);
              const standbyPos = getBaseStandbySquadronPosition(
                b.x,
                b.y,
                b.crystalNode.x,
                b.crystalNode.y,
                extraIdx,
                item.typeId
              );
              spawnX = standbyPos.x;
              spawnY = standbyPos.y;
            }
            const newShip = createShipInstance({
              id: `${b.id}-ship-${loadNow}-${Math.random().toString(36).slice(2, 5)}`,
              ownerId: item.ownerId,
              ownerName: ownerPlayer?.username || item.ownerName,
              baseId: b.id,
              typeId: item.typeId,
              level: 1,
              x: spawnX,
              y: spawnY,
              order: spec.isHarvester ? 'harvest' : canJoinBaseOrbit ? 'defend' : 'move',
              equippedPowers:
                spec.isCruiser && ownerPlayer ? [...ownerPlayer.unlockedCruiserPowers] : [],
            });
            if (!canJoinBaseOrbit) {
              newShip.targetX = spawnX;
              newShip.targetY = spawnY;
            }
            parsed.ships.push(newShip);
          }
        } else {
          remainingQueue.push(item);
        }
      }
      b.shipBuildQueue = remainingQueue;
    }

    if (Array.isArray(b.defenseBuildQueue) && b.defenseBuildQueue.length > 0 && !b.isDestroyed) {
      const remainingDefQueue = [];
      for (const defItem of b.defenseBuildQueue) {
        if (loadNow >= defItem.completesAt) {
          const defStats = getDefenseStatsForBaseLevel(defItem.typeId, b.level, 1);
          b.defenses.push({
            id: defItem.id,
            typeId: defItem.typeId,
            level: 1,
            placement: defItem.placement,
            angleRad: defItem.angleRad,
            aimAngleRad: defItem.angleRad,
            distance: defItem.distance,
            energy: defStats.maxEnergy,
            maxEnergy: defStats.maxEnergy,
            lastFiredAt: 0,
          });
        } else {
          remainingDefQueue.push(defItem);
        }
      }
      b.defenseBuildQueue = remainingDefQueue;
    }

    b.crystalNode = syncCrystalNodeForBaseLevel(b.crystalNode, b.level);
    if (b.ownerId && parsed.players && parsed.players[b.ownerId]) {
      const ownerP = parsed.players[b.ownerId];
      const hasUnfiredAtomic =
        (Array.isArray(b.superWeapons) &&
          b.superWeapons.some((w) => w.typeId === 'atomic_plasma')) ||
        (b.activeSuperWeapon?.typeId === 'atomic_plasma' &&
          (!b.activeSuperWeapon.atomicPlasmaState ||
            b.activeSuperWeapon.atomicPlasmaState === 'ready_to_aim'));
      if (hasUnfiredAtomic && !ownerP.lastAtomicPlasmaUsedAt) {
        ownerP.lastAtomicPlasmaPurchasedAt = null;
      }
    }

    // Completar upgrade de nivel de Base (3 horas) si el tiempo ya se cumplió mientras el servidor estuvo apagado
    if (!b.isDestroyed && b.upgradeCompletesAt && loadNow >= b.upgradeCompletesAt) {
      b.level = Math.min(MAX_BASE_LEVEL, b.upgradeTargetLevel || b.level + 1);
      b.upgradeStartedAt = null;
      b.upgradeCompletesAt = null;
      b.upgradeTargetLevel = null;
      b.maxEnergy = getBaseMaxEnergy(b.level);
      b.energy = b.maxEnergy;
      b.crystalNode = syncCrystalNodeForBaseLevel(b.crystalNode, b.level);
      b.crystalBridge = syncCrystalBridgeWithBaseLevel(
        b.crystalBridge,
        b.level,
        Boolean(b.ownerId),
        loadNow
      );
      for (const def of b.defenses) {
        const dStats = getDefenseStatsForBaseLevel(def.typeId, b.level, def.level || 1);
        def.maxEnergy = dStats.maxEnergy;
        def.energy = dStats.maxEnergy;
      }
    }

    // Completar upgrades individuales de defensas (30s a 120s) si ya se cumplieron
    for (const def of b.defenses) {
      if (def.upgradeCompletesAt && loadNow >= def.upgradeCompletesAt) {
        def.level = Math.min(MAX_DEFENSE_LEVEL, def.upgradeTargetLevel || (def.level || 1) + 1);
        def.upgradeStartedAt = null;
        def.upgradeCompletesAt = null;
        def.upgradeTargetLevel = null;
        const dStats = getDefenseStatsForBaseLevel(def.typeId, b.level, def.level);
        def.maxEnergy = dStats.maxEnergy;
        def.energy = dStats.maxEnergy;
      }
    }
  }

  // Eliminar cualquier antigua nave recolectora persistida (sustituida por el Puente Cilíndrico de Nanobots)
  parsed.ships = parsed.ships.filter((s) => s && s.typeId !== 'recolector');

  // Completar upgrades de naves (30s a 120s) si ya se cumplieron mientras el servidor estuvo apagado
  for (const ship of parsed.ships) {
    if (ship.isPirate) {
      const pStats = getPirateStatsForLevel(ship.level || PIRATE_MIN_LEVEL);
      ship.level = pStats.level;
      ship.maxEnergy = pStats.maxEnergy;
      ship.power = pStats.plasmaCannonPower;
      ship.energy = Math.min(pStats.maxEnergy, Math.max(1, ship.energy || pStats.maxEnergy));
      continue;
    }
    if (ship.upgradeCompletesAt && loadNow >= ship.upgradeCompletesAt && ship.energy > 0) {
      ship.level = Math.min(MAX_SHIP_LEVEL, ship.upgradeTargetLevel || ship.level + 1);
      ship.upgradeStartedAt = null;
      ship.upgradeCompletesAt = null;
      ship.upgradeTargetLevel = null;
      const nextStats = getShipStatsForLevel(ship.typeId, ship.level);
      ship.maxEnergy = nextStats.maxEnergy;
      ship.energy = nextStats.maxEnergy;
      ship.power = nextStats.power;
      ship.speed = nextStats.speed;
      ship.evasion = nextStats.evasion;
      ship.accuracy = nextStats.accuracy;
      ship.cargoCapacity = nextStats.cargoCapacity;
    }
  }

  // Evaluar y depurar automáticamente jugadores sin Token, ni Base, ni Block, ni Naves, ni Defensas (advertencia en bandeja y eliminación a los 5 días)
  processEmptyPlayersWarningAndAutoPurge({
    world: parsed,
    dataDir: DATA_DIR,
    nowMs: loadNow,
  });

  // Sincronizar Modo Prueba según la configuración del Admin (por defecto desactivado: sin bots en bases libres)
  const activeAdminCfg = getPublicActiveBlockchainConfig(DATA_DIR);
  parsed.ramServerOnlyModeEnabled =
    typeof activeAdminCfg.ramServerOnlyModeEnabled === 'boolean'
      ? activeAdminCfg.ramServerOnlyModeEnabled
      : DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED;
  parsed.render2DModeEnabled =
    typeof activeAdminCfg.render2DModeEnabled === 'boolean'
      ? activeAdminCfg.render2DModeEnabled
      : DEFAULT_RENDER_2D_MODE_ENABLED;
  parsed.performanceMonitorEnabled =
    typeof activeAdminCfg.performanceMonitorEnabled === 'boolean'
      ? activeAdminCfg.performanceMonitorEnabled
      : DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED;
  parsed.websocket2Enabled =
    typeof activeAdminCfg.websocket2Enabled === 'boolean'
      ? activeAdminCfg.websocket2Enabled
      : DEFAULT_WEBSOCKET2_COMBAT_ENABLED;
  parsed.mobileAdaptiveModeEnabled =
    typeof activeAdminCfg.mobileAdaptiveModeEnabled === 'boolean'
      ? activeAdminCfg.mobileAdaptiveModeEnabled
      : DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED;
  parsed.websocket3Enabled =
    typeof activeAdminCfg.websocket3Enabled === 'boolean'
      ? activeAdminCfg.websocket3Enabled
      : DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED;
  parsed.arregloDisparosEnabled =
    typeof activeAdminCfg.arregloDisparosEnabled === 'boolean'
      ? activeAdminCfg.arregloDisparosEnabled
      : DEFAULT_ARREGLO_DISPAROS_ENABLED;
  parsed.accessCountdown = normalizeAdminAccessCountdownConfig(
    activeAdminCfg.accessCountdown,
    loadNow
  );
  parsed.graphicOptimizationEnabled =
    typeof activeAdminCfg.graphicOptimizationEnabled === 'boolean'
      ? activeAdminCfg.graphicOptimizationEnabled
      : DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED;
  parsed.spaceBgWeightReductionPercent = normalizeSpaceBgWeightReductionPercent(
    activeAdminCfg.spaceBgWeightReductionPercent
  );
  parsed.adminBroadcastMessages = normalizeAdminBroadcastMessages(
    activeAdminCfg.adminBroadcastMessages,
    loadNow
  );
  parsed.specialShipsSchedule = normalizeAdminSpecialShipsScheduleConfig(
    activeAdminCfg.specialShipsSchedule
  );
  setGlobalAdminSpecialShipsSchedule(parsed.specialShipsSchedule);
  parsed.rafagasDisparos = normalizeAdminRafagasDisparosConfig(activeAdminCfg.rafagasDisparos);
  setGlobalAdminRafagasDisparosConfig(parsed.rafagasDisparos);
  parsed.httpsConfig = normalizeAdminHttpsNginxConfig(activeAdminCfg.httpsConfig);
  setGlobalAdminHttpsNginxConfig(parsed.httpsConfig);
  parsed.warModeConfig = normalizeAdminWarModeConfig(activeAdminCfg.warModeConfig);
  setGlobalAdminWarModeConfig(parsed.warModeConfig);
  parsed.unitStatsConfig = normalizeAdminUnitStatsConfig(activeAdminCfg.unitStatsConfig);
  setGlobalAdminUnitStatsConfig(parsed.unitStatsConfig);
  applyAdminUnitStatsToWorld(parsed);
  if (!Array.isArray(parsed.activeBattleRooms)) {
    parsed.activeBattleRooms = [];
  }
  setGlobalAdminShipCapacityLimits(activeAdminCfg.gameplayPricing?.shipCapacityLimits);
  parsed.clans = reconcileClansAndSyncAlliances({
    clans: Array.isArray(parsed.clans) ? parsed.clans : [],
    players: parsed.players,
    nowMs: loadNow,
  }).clans;
  syncTestModeBotsOnWorld(
    parsed,
    Boolean(activeAdminCfg.testModeEnabled),
    activeAdminCfg.testModeBotDifficulty,
    loadNow
  );

  return parsed;
}

function loadOrCreateWorld(): GalaxyWorldState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const primaryCandidate =
      tryReadWorldFile(STATE_FILE) ||
      tryReadWorldFile(BACKUP_STATE_FILE) ||
      tryReadWorldFile(MIRROR_STATE_FILE) ||
      tryReadWorldFile(TMP_MIRROR_STATE_FILE);

    if (primaryCandidate) {
      const normalized = migrateAndNormalizeWorld(primaryCandidate);
      restoreAllPlayersFromIndividualFiles(normalized, DATA_DIR);
      enforceCanonicalEightZoneBasePositions(normalized);
      const activeCfg = getPublicActiveBlockchainConfig(DATA_DIR);
      normalized.renderFps = normalizeAdminRenderFps(activeCfg.renderFps);
      normalized.wsShipDeltaOnlyEnabled = Boolean(activeCfg.wsShipDeltaOnlyEnabled);
      normalized.externalWalletEnabled =
        typeof activeCfg.externalWalletEnabled === 'boolean'
          ? activeCfg.externalWalletEnabled
          : DEFAULT_EXTERNAL_WALLET_ENABLED;
      normalized.zoneActivationOverrides = normalizeAdminZoneActivationOverrides(
        activeCfg.zoneActivationOverrides
      );
      normalized.gameplayPricing = normalizeAdminGameplayPricingConfig(activeCfg.gameplayPricing);
      normalized.ramServerOnlyModeEnabled =
        typeof activeCfg.ramServerOnlyModeEnabled === 'boolean'
          ? activeCfg.ramServerOnlyModeEnabled
          : DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED;
      normalized.render2DModeEnabled =
        typeof activeCfg.render2DModeEnabled === 'boolean'
          ? activeCfg.render2DModeEnabled
          : DEFAULT_RENDER_2D_MODE_ENABLED;
      normalized.performanceMonitorEnabled =
        typeof activeCfg.performanceMonitorEnabled === 'boolean'
          ? activeCfg.performanceMonitorEnabled
          : DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED;
      normalized.websocket2Enabled =
        typeof activeCfg.websocket2Enabled === 'boolean'
          ? activeCfg.websocket2Enabled
          : DEFAULT_WEBSOCKET2_COMBAT_ENABLED;
      normalized.mobileAdaptiveModeEnabled =
        typeof activeCfg.mobileAdaptiveModeEnabled === 'boolean'
          ? activeCfg.mobileAdaptiveModeEnabled
          : DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED;
      normalized.websocket3Enabled =
        typeof activeCfg.websocket3Enabled === 'boolean'
          ? activeCfg.websocket3Enabled
          : DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED;
      normalized.arregloDisparosEnabled =
        typeof activeCfg.arregloDisparosEnabled === 'boolean'
          ? activeCfg.arregloDisparosEnabled
          : DEFAULT_ARREGLO_DISPAROS_ENABLED;
      normalized.accessCountdown = normalizeAdminAccessCountdownConfig(
        activeCfg.accessCountdown
      );
      normalized.graphicOptimizationEnabled =
        typeof activeCfg.graphicOptimizationEnabled === 'boolean'
          ? activeCfg.graphicOptimizationEnabled
          : DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED;
      normalized.spaceBgWeightReductionPercent = normalizeSpaceBgWeightReductionPercent(
        activeCfg.spaceBgWeightReductionPercent
      );
      normalized.adminBroadcastMessages = normalizeAdminBroadcastMessages(
        activeCfg.adminBroadcastMessages
      );
      normalized.specialShipsSchedule = normalizeAdminSpecialShipsScheduleConfig(
        activeCfg.specialShipsSchedule
      );
      setGlobalAdminSpecialShipsSchedule(normalized.specialShipsSchedule);
      normalized.rafagasDisparos = normalizeAdminRafagasDisparosConfig(activeCfg.rafagasDisparos);
      setGlobalAdminRafagasDisparosConfig(normalized.rafagasDisparos);
      normalized.httpsConfig = normalizeAdminHttpsNginxConfig(activeCfg.httpsConfig);
      setGlobalAdminHttpsNginxConfig(normalized.httpsConfig);
      normalized.warModeConfig = normalizeAdminWarModeConfig(activeCfg.warModeConfig);
      setGlobalAdminWarModeConfig(normalized.warModeConfig);
      normalized.unitStatsConfig = normalizeAdminUnitStatsConfig(activeCfg.unitStatsConfig);
      setGlobalAdminUnitStatsConfig(normalized.unitStatsConfig);
      applyAdminUnitStatsToWorld(normalized);
      if (!Array.isArray(normalized.activeBattleRooms)) {
        normalized.activeBattleRooms = [];
      }
      setGlobalAdminShipCapacityLimits(normalized.gameplayPricing?.shipCapacityLimits);
      normalized.clans = reconcileClansAndSyncAlliances({
        clans: Array.isArray(normalized.clans) ? normalized.clans : [],
        players: normalized.players,
        nowMs: Date.now(),
      }).clans;
      syncTestModeBotsOnWorld(
        normalized,
        Boolean(activeCfg.testModeEnabled),
        activeCfg.testModeBotDifficulty,
        Date.now()
      );
      worldDirty = true;
      return normalized;
    }
  } catch (err) {
    console.error('Error loading persisted state, creating fresh galaxy:', err);
  }
  const fresh = createInitialGalaxyWorld();
  restoreAllPlayersFromIndividualFiles(fresh, DATA_DIR);
  enforceCanonicalEightZoneBasePositions(fresh);
  const activeCfg = getPublicActiveBlockchainConfig(DATA_DIR);
  fresh.renderFps = normalizeAdminRenderFps(activeCfg.renderFps);
  fresh.wsShipDeltaOnlyEnabled = Boolean(activeCfg.wsShipDeltaOnlyEnabled);
  fresh.externalWalletEnabled =
    typeof activeCfg.externalWalletEnabled === 'boolean'
      ? activeCfg.externalWalletEnabled
      : DEFAULT_EXTERNAL_WALLET_ENABLED;
  fresh.zoneActivationOverrides = normalizeAdminZoneActivationOverrides(
    activeCfg.zoneActivationOverrides
  );
  fresh.gameplayPricing = normalizeAdminGameplayPricingConfig(activeCfg.gameplayPricing);
  fresh.ramServerOnlyModeEnabled =
    typeof activeCfg.ramServerOnlyModeEnabled === 'boolean'
      ? activeCfg.ramServerOnlyModeEnabled
      : DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED;
  fresh.render2DModeEnabled =
    typeof activeCfg.render2DModeEnabled === 'boolean'
      ? activeCfg.render2DModeEnabled
      : DEFAULT_RENDER_2D_MODE_ENABLED;
  fresh.performanceMonitorEnabled =
    typeof activeCfg.performanceMonitorEnabled === 'boolean'
      ? activeCfg.performanceMonitorEnabled
      : DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED;
  fresh.websocket2Enabled =
    typeof activeCfg.websocket2Enabled === 'boolean'
      ? activeCfg.websocket2Enabled
      : DEFAULT_WEBSOCKET2_COMBAT_ENABLED;
  fresh.mobileAdaptiveModeEnabled =
    typeof activeCfg.mobileAdaptiveModeEnabled === 'boolean'
      ? activeCfg.mobileAdaptiveModeEnabled
      : DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED;
  fresh.websocket3Enabled =
    typeof activeCfg.websocket3Enabled === 'boolean'
      ? activeCfg.websocket3Enabled
      : DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED;
  fresh.arregloDisparosEnabled =
    typeof activeCfg.arregloDisparosEnabled === 'boolean'
      ? activeCfg.arregloDisparosEnabled
      : DEFAULT_ARREGLO_DISPAROS_ENABLED;
  fresh.accessCountdown = normalizeAdminAccessCountdownConfig(activeCfg.accessCountdown);
  fresh.graphicOptimizationEnabled =
    typeof activeCfg.graphicOptimizationEnabled === 'boolean'
      ? activeCfg.graphicOptimizationEnabled
      : DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED;
  fresh.spaceBgWeightReductionPercent = normalizeSpaceBgWeightReductionPercent(
    activeCfg.spaceBgWeightReductionPercent
  );
  fresh.adminBroadcastMessages = normalizeAdminBroadcastMessages(
    activeCfg.adminBroadcastMessages
  );
  fresh.specialShipsSchedule = normalizeAdminSpecialShipsScheduleConfig(
    activeCfg.specialShipsSchedule
  );
  setGlobalAdminSpecialShipsSchedule(fresh.specialShipsSchedule);
  fresh.rafagasDisparos = normalizeAdminRafagasDisparosConfig(activeCfg.rafagasDisparos);
  setGlobalAdminRafagasDisparosConfig(fresh.rafagasDisparos);
  fresh.httpsConfig = normalizeAdminHttpsNginxConfig(activeCfg.httpsConfig);
  setGlobalAdminHttpsNginxConfig(fresh.httpsConfig);
  fresh.warModeConfig = normalizeAdminWarModeConfig(activeCfg.warModeConfig);
  setGlobalAdminWarModeConfig(fresh.warModeConfig);
  fresh.unitStatsConfig = normalizeAdminUnitStatsConfig(activeCfg.unitStatsConfig);
  setGlobalAdminUnitStatsConfig(fresh.unitStatsConfig);
  applyAdminUnitStatsToWorld(fresh);
  fresh.activeBattleRooms = [];
  setGlobalAdminShipCapacityLimits(fresh.gameplayPricing?.shipCapacityLimits);
  fresh.clans = reconcileClansAndSyncAlliances({
    clans: Array.isArray(fresh.clans) ? fresh.clans : [],
    players: fresh.players,
    nowMs: Date.now(),
  }).clans;
  syncTestModeBotsOnWorld(
    fresh,
    Boolean(activeCfg.testModeEnabled),
    activeCfg.testModeBotDifficulty,
    Date.now()
  );
  worldDirty = true;
  return fresh;
}

let isSavingAsync = false;
let worldDirty = false;
let pendingAsyncFlushTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Guardado síncrono de emergencia: se usa al inicializar o cuando el proceso recibe señales de apagado/actualización.
 * Escribe en STATE_FILE, BACKUP_STATE_FILE, espejos de redundancia y en los archivos individuales de cada jugador.
 */
function saveWorldToDiskSync(targetWorld: GalaxyWorldState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    targetWorld.lastSavedAt = Date.now();
    saveAllPlayersIndividualDataFiles(targetWorld, DATA_DIR);
    const encryptedEnvelope = serializeAndEncryptWorldState(targetWorld, DATA_DIR);
    const plainMirror = JSON.stringify(targetWorld);
    fs.writeFileSync(STATE_FILE, encryptedEnvelope, 'utf-8');
    fs.writeFileSync(BACKUP_STATE_FILE, encryptedEnvelope, 'utf-8');
    fs.writeFileSync(MIRROR_STATE_FILE, plainMirror, 'utf-8');
    try {
      fs.writeFileSync(TMP_MIRROR_STATE_FILE, plainMirror, 'utf-8');
    } catch {
      // ignore /tmp mirror errors
    }
    worldDirty = false;
  } catch (err) {
    console.error('Failed to synchronously persist galaxy state:', err);
  }
}

/**
 * Volcado asíncrono inteligente en segundo plano que no bloquea el bucle de juego (10Hz) ni las peticiones HTTP,
 * y escribe directamente en STATE_FILE, BACKUP_STATE_FILE, espejos y archivos individuales de cada jugador.
 */
let lastSuccessfulDiskFlushAt = Date.now();
let deferredDiskFlushesCount = 0;

async function flushWorldToDiskAsync(targetWorld: GalaxyWorldState): Promise<void> {
  if (isSavingAsync || !worldDirty) return;
  isSavingAsync = true;
  worldDirty = false;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      await fs.promises.mkdir(DATA_DIR, { recursive: true });
    }
    targetWorld.lastSavedAt = Date.now();
    // Guardado individual asíncrono y por cambios: no bloquea el event loop ni dispara latencia WS durante batallas
    await saveAllPlayersIndividualDataFilesAsync(targetWorld, DATA_DIR);
    // Nunca serializar recentCombatFX volátil a disco y evitar doble JSON.stringify del mundo completo
    const snapshotForDisk = { ...targetWorld, recentCombatFX: [] };
    const { plainJson: plainMirror, encryptedEnvelope } = serializeAndEncryptWorldStateWithPlain(
      snapshotForDisk,
      DATA_DIR
    );
    await fs.promises.writeFile(STATE_FILE, encryptedEnvelope, 'utf-8');
    await fs.promises.writeFile(BACKUP_STATE_FILE, encryptedEnvelope, 'utf-8');
    await fs.promises.writeFile(MIRROR_STATE_FILE, plainMirror, 'utf-8');
    try {
      await fs.promises.writeFile(TMP_MIRROR_STATE_FILE, plainMirror, 'utf-8');
    } catch {
      // ignore /tmp mirror errors
    }
    lastSuccessfulDiskFlushAt = Date.now();
  } catch (err) {
    worldDirty = true;
    console.error('Failed to asynchronously persist galaxy state:', err);
  } finally {
    isSavingAsync = false;
  }
}

/**
 * Marca el estado como modificado y ejecuta un respaldo inteligente en segundo plano sin pausar combates en tiempo real.
 */
function saveWorldToDisk(targetWorld: GalaxyWorldState): void {
  worldDirty = true;
  targetWorld.lastSavedAt = Date.now();
  if (pendingAsyncFlushTimer) return;
  const inActiveCombat =
    Array.isArray(targetWorld.recentCombatFX) && targetWorld.recentCombatFX.length > 0;
  const hasActiveBattleRooms =
    Array.isArray(targetWorld.activeBattleRooms) &&
    targetWorld.activeBattleRooms.some((r) => r.status !== 'concluded');
  const { flushDelayMs } = computeEffectiveCombatDiskFlushDelayMs({
    httpsConfig: targetWorld.httpsConfig,
    inActiveCombat,
    hasActiveBattleRooms,
    realtimeOptimizationActive: Boolean(
      targetWorld.websocket2Enabled ||
        targetWorld.websocket3Enabled ||
        targetWorld.arregloDisparosEnabled
    ),
  });
  pendingAsyncFlushTimer = setTimeout(() => {
    pendingAsyncFlushTimer = null;
    void flushWorldToDiskAsync(targetWorld);
  }, flushDelayMs);
}

const world: GalaxyWorldState = loadOrCreateWorld();

function buildAlliancesMap(): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const [id, player] of Object.entries(world.players)) {
    map[id] = player.alliedPlayerIds || [];
  }
  return map;
}

function buildWarsMap(): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const [id, player] of Object.entries(world.players)) {
    map[id] = player.declaredWarOnIds || [];
  }
  return map;
}

function isOwnerUnderTruce(ownerId: string | null | undefined, now = Date.now()): boolean {
  if (!ownerId) return false;
  const p = world.players[ownerId];
  if (!p || p.truceBroken) return false;
  return isTruceMagneticFieldActive(p.truceUntil, now);
}

/**
 * Si un jugador que tiene el Campo Magnético de Tregua (4 días) ataca a alguien o declara la guerra,
 * automáticamente se le quita el campo magnético de tregua.
 */
function breakPlayerTruceField(player: PlayerAccount): boolean {
  const wasActive = !player.truceBroken && isTruceMagneticFieldActive(player.truceUntil);
  player.truceUntil = null;
  player.truceBroken = true;
  if (player.baseId) {
    const myBase = world.bases.find((b) => b.id === player.baseId);
    if (myBase) {
      myBase.truceUntil = null;
    }
  }
  return wasActive;
}

function isOwnerUnderAwayMode(ownerId: string | null | undefined, now = Date.now()): boolean {
  if (!ownerId) return false;
  const p = world.players[ownerId];
  if (!p) return false;
  return isAwayModeDomeActive(p.awayModeUntil, now);
}

function isNpcSpecialFactionOwnerId(ownerId: string | null | undefined): boolean {
  if (!ownerId) return true;
  return (
    ownerId === PIRATE_FACTION_OWNER_ID ||
    ownerId === TITANUS_FACTION_OWNER_ID ||
    ownerId === BLESS_FACTION_OWNER_ID ||
    ownerId === BLESS2_FACTION_OWNER_ID
  );
}

/**
 * Registra actividad de combate entre jugadores (PvP) cuando un jugador ataca o es atacado
 * por otro jugador (ya sea en la base, en alguna nave o en alguna defensa).
 * Esto actualiza `lastPvpCombatAt` para el requisito de 3 horas sin combate antes de activar el Modo Ausente.
 */
function recordPvpCombatActivity(
  attackerOwnerId: string | null | undefined,
  defenderOwnerId: string | null | undefined,
  now = Date.now()
): void {
  if (!attackerOwnerId || !defenderOwnerId || attackerOwnerId === defenderOwnerId) return;
  if (isNpcSpecialFactionOwnerId(attackerOwnerId) || isNpcSpecialFactionOwnerId(defenderOwnerId)) {
    return;
  }
  const atk = world.players[attackerOwnerId];
  const def = world.players[defenderOwnerId];
  if (atk) {
    atk.lastPvpCombatAt = now;
    if (atk.awayModeScheduled) {
      atk.awayModeScheduled.activateAt = Math.max(
        atk.awayModeScheduled.activateAt,
        now + AWAY_MODE_MIN_NO_COMBAT_MS
      );
    }
  }
  if (def) {
    def.lastPvpCombatAt = now;
    if (def.awayModeScheduled) {
      def.awayModeScheduled.activateAt = Math.max(
        def.awayModeScheduled.activateAt,
        now + AWAY_MODE_MIN_NO_COMBAT_MS
      );
    }
  }
}

/**
 * Si un jugador que tiene activo el Modo Ausente inicia un ataque o declara la guerra,
 * automáticamente se le quita la cúpula de Modo Ausente (aplicando la regla diaria de conservación hasta 2 veces/día).
 */
function breakPlayerAwayModeOnAttack(player: PlayerAccount, now = Date.now()): boolean {
  const hadScheduled = Boolean(player.awayModeScheduled);
  player.awayModeScheduled = null;
  const res = deactivatePlayerAwayModeState({
    awayModeUntil: player.awayModeUntil,
    awayModeFreePortionEndsAt: player.awayModeFreePortionEndsAt,
    awayModeDayKey: player.awayModeDayKey,
    awayModeFreeRemainingMs: player.awayModeFreeRemainingMs,
    awayModeFreePausesUsedToday: player.awayModeFreePausesUsedToday,
    nowMs: now,
  });
  player.awayModeUntil = res.awayModeUntil;
  player.awayModeFreePortionEndsAt = res.awayModeFreePortionEndsAt;
  player.awayModeDayKey = res.awayModeDayKey;
  player.awayModeFreeRemainingMs = res.awayModeFreeRemainingMs;
  player.awayModeFreePausesUsedToday = res.awayModeFreePausesUsedToday;
  if (player.baseId) {
    const myBase = world.bases.find((b) => b.id === player.baseId);
    if (myBase) {
      myBase.awayModeUntil = null;
    }
  }
  return res.wasActive || hadScheduled;
}

function pushGalaxyMessage(params: {
  recipientId: string;
  senderId: string;
  senderName: string;
  subject: string;
  body: string;
  category: GalaxyMessage['category'];
  urgent?: boolean;
  read?: boolean;
  alertDismissed?: boolean;
  relatedBase?: StarBaseInstance | null;
  relatedBaseId?: string | null;
  relatedBaseName?: string | null;
  relatedBaseX?: number | null;
  relatedBaseY?: number | null;
  timestampOverride?: number;
}): GalaxyMessage {
  if (!Array.isArray(world.messages)) {
    world.messages = [];
  }
  const now = params.timestampOverride ?? Date.now();
  const msg: GalaxyMessage = {
    id: `msg-${now}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now,
    recipientId: params.recipientId,
    senderId: params.senderId,
    senderName: params.senderName,
    subject: params.subject,
    body: params.body,
    category: params.category,
    urgent: Boolean(params.urgent),
    read: Boolean(params.read),
    alertDismissed: params.alertDismissed ?? !params.urgent,
    relatedBaseId: params.relatedBaseId ?? params.relatedBase?.id ?? null,
    relatedBaseName: params.relatedBaseName ?? params.relatedBase?.name ?? null,
    relatedBaseX:
      params.relatedBaseX ?? (params.relatedBase ? params.relatedBase.x : null),
    relatedBaseY:
      params.relatedBaseY ?? (params.relatedBase ? params.relatedBase.y : null),
  };
  world.messages.unshift(msg);
  world.messages.sort((a, b) => b.timestamp - a.timestamp);
  // Límite de hasta 50 mensajes en la bandeja de entrada por cada destinatario; después de 50 se va borrando el mensaje más viejo
  world.messages = enforceInboxMessageLimit(world.messages, MAX_INBOX_MESSAGES);
  return msg;
}

function ensureStarterMessagesForPlayer(
  player: PlayerAccount,
  myBase?: StarBaseInstance | null
): void {
  if (!Array.isArray(world.messages)) {
    world.messages = [];
  }
  const hasAnyForPlayer = world.messages.some((m) => m.recipientId === player.id);
  if (hasAnyForPlayer) return;

  const base =
    myBase || (player.baseId ? world.bases.find((b) => b.id === player.baseId) || null : null);

  pushGalaxyMessage({
    recipientId: player.id,
    senderId: 'galactic-command',
    senderName: 'Alto Mando Bless Galaxy',
    subject: 'Directiva Oficial de Guerra, Perímetro y Diplomacia',
    body: `Bienvenido, ${player.username}. Tu canal de Mensajería Galáctica está activo. Recuerda que las naves y defensas no se atacan ni pueden cruzar el perímetro de defensa de otro comandante a menos que exista una Declaración de Guerra activa (con tus naves a mínimo 4,500 u de la mitad del límite del perímetro de defensa enemigo antes de declararla). Aquí recibirás notificaciones urgentes de guerra, suspensiones de guerra y comunicados de tus aliados.`,
    category: 'system',
    urgent: false,
    alertDismissed: true,
    relatedBase: base,
    timestampOverride: Date.now() - 120_000,
  });
}

/**
 * Libera una Base Estelar destruida cuando su dueño no pagó la reconstrucción en el plazo máximo de 3 días.
 * El usuario pierde la base y la base queda libre en Nivel 1 (300,000 Block) para que cualquier usuario sin base la compre.
 */
function releaseExpiredDestroyedBaseToFreePool(
  targetWorld: GalaxyWorldState,
  base: StarBaseInstance
): void {
  const previousOwnerId = base.ownerId;
  if (previousOwnerId && targetWorld.players[previousOwnerId]) {
    const prevOwner = targetWorld.players[previousOwnerId];
    if (prevOwner.baseId === base.id) {
      prevOwner.baseId = null;
    }
  }
  targetWorld.ships = targetWorld.ships.filter((s) => s.baseId !== base.id);
  base.ownerId = null;
  base.ownerName = null;
  base.isAiFaction = false;
  base.isDestroyed = false;
  base.destroyedAt = null;
  base.rebuildStartedAt = null;
  base.rebuildCompletesAt = null;
  base.level = 1;
  base.maxEnergy = getBaseMaxEnergy(1);
  base.energy = base.maxEnergy;
  base.defenses = [];
  base.shipBuildQueue = [];
  base.defenseBuildQueue = [];
  base.upgradeStartedAt = null;
  base.upgradeCompletesAt = null;
  base.upgradeTargetLevel = null;
  base.truceUntil = null;
  base.attackerPoints = {};
  base.lastAttackedAt = null;
  base.acquireCostBlocks = BASE_INITIAL_PURCHASE_COST_BLOCKS;
  base.reservedForWaitlistPlayerId = null;
  base.reservedForWaitlistPlayerName = null;
  base.reservedForWaitlistExpiresAt = null;
  base.clanRebuild50PaidByClanId = null;
  base.clanRebuild50PaidAmountBlocks = 0;
  base.clanRebuild50PaidAt = null;
  processWorldBaseWaitlistOnServer(targetWorld);
}

/**
 * Reconcilia la Cola de Espera de Bases (`baseWaitlistQueue`) en el servidor:
 * - Si un turno otorgado expiró tras sus 3 días sin culminar la compra, libera la base, devuelve los 150,000 Block
 *   al jugador y otorga automáticamente esa base al siguiente jugador en turno en la cola.
 * - Si hay una base libre y usuarios en espera, otorga automáticamente el acceso por 3 días al primero en la cola.
 */
function processWorldBaseWaitlistOnServer(
  targetWorld: GalaxyWorldState,
  nowMs: number = Date.now()
): boolean {
  if (!Array.isArray(targetWorld.baseWaitlistQueue)) {
    targetWorld.baseWaitlistQueue = [];
  }
  const playersWithBase = new Set<string>();
  for (const p of Object.values(targetWorld.players || {})) {
    if (p && p.id && p.baseId) {
      const owned = targetWorld.bases.find((b) => b.id === p.baseId && b.ownerId === p.id);
      if (owned) playersWithBase.add(p.id);
    }
  }

  const res = reconcileBaseWaitlistQueue({
    bases: targetWorld.bases,
    waitlistQueue: targetWorld.baseWaitlistQueue,
    playersWithBaseIds: playersWithBase,
    nowMs,
  });

  if (!res.changed && res.expiredRefunds.length === 0 && res.newlyGranted.length === 0) {
    return false;
  }

  targetWorld.baseWaitlistQueue = res.updatedQueue;

  if (!Array.isArray(targetWorld.messages)) {
    targetWorld.messages = [];
  }

  for (const exp of res.expiredRefunds) {
    const p = targetWorld.players[exp.playerId];
    if (p) {
      p.blocks = Math.round((p.blocks || 0) + exp.refundedBlocks);
    }
    targetWorld.messages.unshift({
      id: `msg-waitlist-expired-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: nowMs,
      recipientId: exp.playerId,
      senderId: 'galactic-command',
      senderName: 'Lista de Espera · Comando Galáctico',
      subject: `Plazo de 3 Días Expirado: Reembolso de +${exp.refundedBlocks.toLocaleString()} Block`,
      body: `Pasaron los 3 días de tu turno otorgado para la Base Estelar ${exp.releasedBaseName || exp.releasedBaseId || ''} sin culminar la compra del 50% restante. Se liberó la base para el siguiente comandante en turno y se te devolvieron automáticamente tus +${exp.refundedBlocks.toLocaleString()} Block que gastaste para comprar tu turno.`,
      category: 'system',
      urgent: true,
      read: false,
      alertDismissed: false,
      relatedBaseId: exp.releasedBaseId,
      relatedBaseName: exp.releasedBaseName,
      relatedBaseX: null,
      relatedBaseY: null,
    });
  }

  for (const gr of res.newlyGranted) {
    const assignedBase = targetWorld.bases.find((b) => b.id === gr.assignedBaseId);
    targetWorld.messages.unshift({
      id: `msg-waitlist-granted-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: nowMs,
      recipientId: gr.playerId,
      senderId: 'galactic-command',
      senderName: 'Lista de Espera · Comando Galáctico',
      subject: `¡Es tu Turno! Base Estelar ${gr.assignedBaseName} Otorgada por 3 Días`,
      body: `Se ha desocupado la Base Estelar ${gr.assignedBaseName} y se te ha otorgado acceso automático por estar primero en la cola de espera. Tienes 3 días para culminar la compra pagando únicamente el otro 50% restante (${BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} Block). Si en 3 días no culminas la compra, se te devolverán tus ${BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} Block y la base pasará al siguiente en turno.`,
      category: 'system',
      urgent: true,
      read: false,
      alertDismissed: false,
      relatedBaseId: gr.assignedBaseId,
      relatedBaseName: gr.assignedBaseName,
      relatedBaseX: assignedBase ? assignedBase.x : null,
      relatedBaseY: assignedBase ? assignedBase.y : null,
    });
  }

  return true;
}

/**
 * Completa la recuperación de 1 hora de una Base Estelar reconstruida por su mismo dueño (100,000 Block):
 * - Aparece con 1 Recolector, 1 defensa al azar y 1 nave de batalla al azar.
 * - Activa el Campo Magnético de Tregua por 2 días donde no puede ser atacada a menos que declare la guerra a alguien, y puede formar alianzas.
 */
function completeDestroyedBaseReconstructionOnWorld(
  targetWorld: GalaxyWorldState,
  base: StarBaseInstance,
  nowMs: number = Date.now()
): void {
  const owner = base.ownerId ? targetWorld.players[base.ownerId] : null;
  const kit = rollRebuiltBaseKit();
  base.isDestroyed = false;
  base.destroyedAt = null;
  base.rebuildStartedAt = null;
  base.rebuildCompletesAt = null;
  base.clanRebuild50PaidByClanId = null;
  base.clanRebuild50PaidAmountBlocks = 0;
  base.clanRebuild50PaidAt = null;
  base.level = Math.max(1, base.level);
  base.maxEnergy = getBaseMaxEnergy(base.level);
  base.energy = base.maxEnergy;
  base.attackerPoints = {};
  base.lastAttackedAt = null;
  base.shipBuildQueue = [];
  base.defenseBuildQueue = [];
  base.defenses = createDefensesFromTypeIdsForBase(base.id, base.level, kit.defenseTypeIds);
  base.crystalBridge = createInitialCrystalBridgeForBase(base.level, nowMs);
  base.acquireCostBlocks = BASE_INITIAL_PURCHASE_COST_BLOCKS;

  // Limpiar naves anteriores de esta base y generar 1 nave de batalla al azar (la recolección la realiza el Puente de Nanobots)
  targetWorld.ships = targetWorld.ships.filter((s) => s.baseId !== base.id);

  if (owner) {
    owner.baseId = base.id;
    // Activar Campo de Tregua de 2 días al recuperarse la base; limpiar guerras previas para que nadie pueda atacarla salvo que declare la guerra
    owner.truceUntil = nowMs + BASE_REBUILD_TRUCE_DURATION_MS;
    owner.truceBroken = false;
    owner.declaredWarOnIds = [];
    for (const otherPlayer of Object.values(targetWorld.players)) {
      if (otherPlayer && Array.isArray(otherPlayer.declaredWarOnIds)) {
        otherPlayer.declaredWarOnIds = otherPlayer.declaredWarOnIds.filter(
          (wid) => wid !== owner.id
        );
      }
    }
    base.truceUntil = owner.truceUntil;

    kit.warshipTypeIds.forEach((wTypeId, idx) => {
      const angle = (idx * Math.PI * 2) / Math.max(1, kit.warshipTypeIds.length);
      const warship = createShipInstance({
        id: `${base.id}-war-rebuilt-${idx + 1}-${nowMs + idx + 1}`,
        ownerId: owner.id,
        ownerName: owner.username,
        baseId: base.id,
        typeId: wTypeId,
        level: 1,
        x: Math.round(base.x + Math.cos(angle) * 245),
        y: Math.round(base.y + Math.sin(angle) * 245),
        order: 'defend',
        equippedPowers:
          SHIP_CATALOG[wTypeId].isCruiser ? [...(owner.unlockedCruiserPowers || [])] : [],
      });
      targetWorld.ships.push(warship);
    });
  }
}

function assignBaseToPlayer(
  player: PlayerAccount,
  base: StarBaseInstance,
  mode: 'purchase' | 'rebuild_complete' | 'free_base' = 'purchase'
): void {
  const now = Date.now();
  if (mode === 'rebuild_complete') {
    completeDestroyedBaseReconstructionOnWorld(world, base, now);
    return;
  }

  if (
    !player.id.startsWith('faction-') &&
    !player.truceBroken &&
    !isTruceMagneticFieldActive(player.truceUntil, now)
  ) {
    player.truceUntil = now + TRUCE_MAGNETIC_FIELD_DURATION_MS;
    player.truceBroken = false;
  }

  const purchaseKit =
    mode === 'free_base' ? rollFreeBaseStarterKit() : rollInitialBasePurchaseKit();
  base.ownerId = player.id;
  base.ownerName = player.username;
  base.isAiFaction = false;
  base.isDestroyed = false;
  base.destroyedAt = null;
  base.rebuildStartedAt = null;
  base.rebuildCompletesAt = null;
  base.level = 1;
  base.maxEnergy = getBaseMaxEnergy(base.level);
  base.energy = base.maxEnergy;
  base.attackerPoints = {};
  base.lastAttackedAt = null;
  base.truceUntil = !player.truceBroken ? player.truceUntil ?? null : null;
  base.acquireCostBlocks = BASE_INITIAL_PURCHASE_COST_BLOCKS;
  base.reservedForWaitlistPlayerId = null;
  base.reservedForWaitlistPlayerName = null;
  base.reservedForWaitlistExpiresAt = null;
  const baseZoneId = getBaseZoneId(base);
  base.zoneId = baseZoneId;
  base.defenses = createDefensesFromTypeIdsForBase(base.id, base.level, purchaseKit.defenseTypeIds);
  base.crystalBridge = createInitialCrystalBridgeForBase(base.level, now);
  player.baseId = base.id;
  player.zoneId = baseZoneId;
  if (Array.isArray(world.baseWaitlistQueue) && world.baseWaitlistQueue.length > 0) {
    world.baseWaitlistQueue = world.baseWaitlistQueue.filter((e) => e.playerId !== player.id);
  }

  // Eliminar cualquier nave huérfana previa en esta base
  world.ships = world.ships.filter((s) => s.baseId !== base.id);

  // Aparece con su Puente Cilíndrico establecido (2 nanobots recolectando) + 3 naves de batalla al azar
  purchaseKit.warshipTypeIds.forEach((wTypeId, idx) => {
    const angle = (idx * Math.PI * 2) / Math.max(1, purchaseKit.warshipTypeIds.length);
    const randomWarship = createShipInstance({
      id: `${base.id}-war-${idx + 1}-${now + idx + 1}`,
      ownerId: player.id,
      ownerName: player.username,
      baseId: base.id,
      zoneId: baseZoneId,
      typeId: wTypeId,
      level: 1,
      x: Math.round(base.x + Math.cos(angle) * 245),
      y: Math.round(base.y + Math.sin(angle) * 245),
      order: 'defend',
      equippedPowers:
        SHIP_CATALOG[wTypeId].isCruiser ? [...(player.unlockedCruiserPowers || [])] : [],
    });
    world.ships.push(randomWarship);
  });

  ensureStarterAttackHistoryForPlayer(player, base);
  ensureStarterMessagesForPlayer(player, base);
}

/**
 * Registra en el historial de ataques ÚNICAMENTE cuando se ataca una Base Estelar (targetKind === 'base').
 * Mantiene hasta un máximo de 30 registros en cada caso ("quién me atacó" y "a quién yo ataqué"),
 * borrando automáticamente el registro más antiguo cuando supera los 30.
 */
function recordAttackHistoryEngagement(params: {
  attackerId: string;
  attackerBaseOverride?: StarBaseInstance | null;
  defenderId: string;
  defenderBaseOverride?: StarBaseInstance | null;
  targetKind: 'base' | 'fleet';
  timestampOverride?: number;
}): void {
  const {
    attackerId,
    attackerBaseOverride,
    defenderId,
    defenderBaseOverride,
    targetKind,
    timestampOverride,
  } = params;
  // Solo se registra en el historial cuando se ataca la base
  if (targetKind !== 'base') return;
  if (!attackerId || !defenderId || attackerId === defenderId) return;

  if (!Array.isArray(world.attackHistory)) {
    world.attackHistory = [];
  }

  // Asegurar que cualquier registro previo sea exclusivamente de ataque a base
  world.attackHistory = world.attackHistory.filter((r) => r.targetKind === 'base');

  const now = timestampOverride ?? Date.now();
  const attackerPlayer = world.players[attackerId];
  const defenderPlayer = world.players[defenderId];

  const attackerBase =
    attackerBaseOverride ||
    (attackerPlayer?.baseId
      ? world.bases.find((b) => b.id === attackerPlayer.baseId) || null
      : world.bases.find((b) => b.ownerId === attackerId) || null);

  const defenderBase =
    defenderBaseOverride ||
    (defenderPlayer?.baseId
      ? world.bases.find((b) => b.id === defenderPlayer.baseId) || null
      : world.bases.find((b) => b.id === defenderId || b.ownerId === defenderId) || null);

  const attackerName =
    attackerPlayer?.username || attackerBase?.ownerName || attackerBase?.name || 'Comandante';
  const defenderName =
    defenderPlayer?.username || defenderBase?.ownerName || defenderBase?.name || 'Sector Estelar';

  // Deduplicate rapid consecutive shots in the same base attack (within 45s) by refreshing timestamp & moving to top
  const existingIdx = world.attackHistory.findIndex(
    (rec) =>
      rec.targetKind === 'base' &&
      rec.attackerId === attackerId &&
      rec.defenderId === defenderId &&
      Math.abs(now - rec.timestamp) < 45_000
  );

  if (existingIdx !== -1) {
    const updated: AttackHistoryRecord = {
      ...world.attackHistory[existingIdx],
      timestamp: now,
      attackerName,
      attackerBaseId: attackerBase?.id ?? world.attackHistory[existingIdx].attackerBaseId,
      attackerBaseName: attackerBase?.name ?? world.attackHistory[existingIdx].attackerBaseName,
      attackerBaseX: attackerBase?.x ?? world.attackHistory[existingIdx].attackerBaseX,
      attackerBaseY: attackerBase?.y ?? world.attackHistory[existingIdx].attackerBaseY,
      defenderName,
      defenderBaseId: defenderBase?.id ?? world.attackHistory[existingIdx].defenderBaseId,
      defenderBaseName: defenderBase?.name ?? world.attackHistory[existingIdx].defenderBaseName,
      defenderBaseX: defenderBase?.x ?? world.attackHistory[existingIdx].defenderBaseX,
      defenderBaseY: defenderBase?.y ?? world.attackHistory[existingIdx].defenderBaseY,
      targetKind: 'base',
    };
    world.attackHistory.splice(existingIdx, 1);
    world.attackHistory.unshift(updated);
  } else {
    const newRec: AttackHistoryRecord = {
      id: `atk-${now}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: now,
      attackerId,
      attackerName,
      attackerBaseId: attackerBase?.id ?? null,
      attackerBaseName: attackerBase?.name ?? null,
      attackerBaseX: attackerBase ? attackerBase.x : null,
      attackerBaseY: attackerBase ? attackerBase.y : null,
      defenderId,
      defenderName,
      defenderBaseId: defenderBase?.id ?? null,
      defenderBaseName: defenderBase?.name ?? null,
      defenderBaseX: defenderBase ? defenderBase.x : null,
      defenderBaseY: defenderBase ? defenderBase.y : null,
      targetKind: 'base',
    };
    world.attackHistory.unshift(newRec);
  }

  world.attackHistory.sort((a, b) => b.timestamp - a.timestamp);

  // En cada caso ("a quién yo ataqué" y "quién me atacó") mantener máximo 30 registros por jugador,
  // borrando el registro más antiguo cuando supere los 30.
  const outgoingCounts = new Map<string, number>();
  const incomingCounts = new Map<string, number>();
  world.attackHistory = world.attackHistory.filter((rec) => {
    const outC = (outgoingCounts.get(rec.attackerId) || 0) + 1;
    const inC = (incomingCounts.get(rec.defenderId) || 0) + 1;
    if (outC > MAX_ATTACK_HISTORY_PER_CASE && inC > MAX_ATTACK_HISTORY_PER_CASE) {
      return false;
    }
    if (rec.attackerId === attackerId && outC > MAX_ATTACK_HISTORY_PER_CASE) {
      return false;
    }
    if (rec.defenderId === defenderId && inC > MAX_ATTACK_HISTORY_PER_CASE) {
      return false;
    }
    outgoingCounts.set(rec.attackerId, outC);
    incomingCounts.set(rec.defenderId, inC);
    return true;
  });
}

function ensureStarterAttackHistoryForPlayer(
  player: PlayerAccount,
  myBase?: StarBaseInstance | null
): void {
  if (!Array.isArray(world.attackHistory)) {
    world.attackHistory = [];
  }
  const hasAnyForPlayer = world.attackHistory.some(
    (r) =>
      r.targetKind === 'base' && (r.attackerId === player.id || r.defenderId === player.id)
  );
  if (hasAnyForPlayer) return;

  const base =
    myBase || (player.baseId ? world.bases.find((b) => b.id === player.baseId) || null : null);
  if (!base) return;

  const otherOwnedBases = world.bases
    .filter((b) => b.id !== base.id && b.ownerId && b.ownerId !== player.id)
    .sort(
      (a, b) =>
        Math.hypot(a.x - base.x, a.y - base.y) - Math.hypot(b.x - base.x, b.y - base.y)
    );

  const enemyBase1 = otherOwnedBases[0];
  const enemyBase2 = otherOwnedBases[1] || otherOwnedBases[0];
  const now = Date.now();

  if (enemyBase2 && enemyBase2.ownerId) {
    recordAttackHistoryEngagement({
      attackerId: player.id,
      attackerBaseOverride: base,
      defenderId: enemyBase2.ownerId,
      defenderBaseOverride: enemyBase2,
      targetKind: 'base',
      timestampOverride: now - 180_000,
    });
  }
  if (enemyBase1 && enemyBase1.ownerId) {
    recordAttackHistoryEngagement({
      attackerId: enemyBase1.ownerId,
      attackerBaseOverride: enemyBase1,
      defenderId: player.id,
      defenderBaseOverride: base,
      targetKind: 'base',
      timestampOverride: now - 60_000,
    });
  }
}

let combatFxSequenceCounter = 0;

function pushCombatFX(fx: Omit<CombatEventFX, 'id' | 'timestamp'>): void {
  const fxNow = Date.now();
  const isRafagasActive = Boolean(
    world.rafagasDisparos?.enabled || world.rafagasDisparos?.visibleAtAnyDistance
  );
  world.recentCombatFX.push({
    ...fx,
    zoneId: fx.zoneId ?? getZoneIdForPoint(fx.fromX, fx.fromY),
    id: isRafagasActive
      ? `fx-${fxNow}-${++combatFxSequenceCounter}`
      : `fx-${fxNow}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: fxNow,
  });
  const maxBuffer = isRafagasActive
    ? 1200
    : world.arregloDisparosEnabled || world.websocket3Enabled
    ? 480
    : world.websocket2Enabled
    ? 260
    : 200;
  if (world.recentCombatFX.length > maxBuffer) {
    world.recentCombatFX.splice(0, world.recentCombatFX.length - maxBuffer);
  }
}

function recordTitanusImpactPoint(
  attackerOwnerId: string | null | undefined,
  fallbackName?: string | null,
  zoneId: number = 1
): void {
  if (!attackerOwnerId || attackerOwnerId === TITANUS_FACTION_OWNER_ID) return;
  const ts = getZoneTitanusState(zoneId);
  if (!ts.impactPointsByPlayer) {
    ts.impactPointsByPlayer = {};
  }
  const player = world.players[attackerOwnerId];
  const playerName = player?.username || fallbackName || attackerOwnerId;
  ts.impactPointsByPlayer = recordTitanusImpactPointsForAttacker(
    ts.impactPointsByPlayer,
    attackerOwnerId,
    playerName,
    1
  );
  worldDirty = true;
}

function recordPlayerHitOnPirateShip(
  pirateShip: ShipInstance,
  attackerOwnerId: string | null | undefined
): number {
  if (!pirateShip.isPirate) return 0;
  if (
    !attackerOwnerId ||
    attackerOwnerId === PIRATE_FACTION_OWNER_ID ||
    attackerOwnerId.startsWith('faction-')
  ) {
    return 0;
  }
  const attackerPlayer = world.players[attackerOwnerId];
  if (!attackerPlayer) return 0;

  if (
    typeof pirateShip.pirateStoredBlocks !== 'number' ||
    !Number.isFinite(pirateShip.pirateStoredBlocks)
  ) {
    pirateShip.pirateStoredBlocks = getPirateInitialBlocksForLevel(
      pirateShip.level || PIRATE_MIN_LEVEL
    );
  }
  const hitRes = applyPlayerHitToPirateBlocks({
    currentBlocks: pirateShip.pirateStoredBlocks,
    currentHitCount: pirateShip.pirateHitCounter || 0,
  });
  pirateShip.pirateStoredBlocks = hitRes.updatedBlocks;
  pirateShip.pirateHitCounter = hitRes.updatedHitCount;
  if (hitRes.blocksAwardedToAttacker > 0) {
    attackerPlayer.blocks = Math.round(
      (attackerPlayer.blocks || 0) + hitRes.blocksAwardedToAttacker
    );
    worldDirty = true;
  }
  return hitRes.blocksAwardedToAttacker;
}

function awardPirateDestructionRewardsToPlayer(params: {
  pirateShip: ShipInstance;
  destroyerPlayer: PlayerAccount;
  relatedBase?: StarBaseInstance | null;
  destroyedByLabel: 'flota' | 'defensas';
}): { blockReward: number; crystalReward: number } {
  const { pirateShip, destroyerPlayer, relatedBase, destroyedByLabel } = params;
  const remainingBlocks =
    typeof pirateShip.pirateStoredBlocks === 'number' &&
    Number.isFinite(pirateShip.pirateStoredBlocks)
      ? Math.max(0, pirateShip.pirateStoredBlocks)
      : getPirateInitialBlocksForLevel(pirateShip.level || PIRATE_MIN_LEVEL);
  const blockReward = calculatePirateDestructionBlockReward(remainingBlocks);
  pirateShip.pirateStoredBlocks = 0;

  if (blockReward > 0) {
    destroyerPlayer.blocks = Math.round((destroyerPlayer.blocks || 0) + blockReward);
  }

  const crystalReward =
    pirateShip.cargoCrystals > 0
      ? calculatePirateDestructionCrystalReward(pirateShip.cargoCrystals)
      : 0;
  if (crystalReward > 0) {
    destroyerPlayer.crystals = Math.round((destroyerPlayer.crystals || 0) + crystalReward);
    if (relatedBase) {
      relatedBase.storedCrystals = Math.round((relatedBase.storedCrystals || 0) + crystalReward);
    }
  }

  if (!destroyerPlayer.id.startsWith('faction-') && (blockReward > 0 || crystalReward > 0)) {
    const lootSummaryParts: string[] = [];
    if (blockReward > 0) lootSummaryParts.push(`+${blockReward} Block (90%)`);
    if (crystalReward > 0) lootSummaryParts.push(`+${crystalReward} Cristal (30%)`);
    const titlePrefix =
      destroyedByLabel === 'defensas'
        ? '¡Nave Pirata Destruida por Defensas!'
        : '¡Nave Pirata Destruida!';
    const actorDesc =
      destroyedByLabel === 'defensas' && relatedBase
        ? `Las defensas de tu base ${relatedBase.name} destruyeron`
        : 'Tu flota destruyó';
    pushGalaxyMessage({
      recipientId: destroyerPlayer.id,
      senderId: pirateShip.ownerId,
      senderName: pirateShip.pirateName || pirateShip.ownerName,
      subject: `${titlePrefix} (${lootSummaryParts.join(' · ')})`,
      body: `${actorDesc} a la nave pirata ${pirateShip.pirateName || 'Corsario Pirata'} (Nv ${pirateShip.level || 1}) y obtuviste el botín: ${lootSummaryParts.join(' y ')}.`,
      category: 'pirate_alert',
      urgent: false,
      read: false,
      alertDismissed: true,
      relatedBaseId: relatedBase?.id,
      relatedBaseName: relatedBase?.name,
      relatedBaseX: Math.round(pirateShip.x),
      relatedBaseY: Math.round(pirateShip.y),
    });
  }

  worldDirty = true;
  return { blockReward, crystalReward };
}

function distributeTitanusLootToAttackers(params: {
  totalCrystals: number;
  totalBlocks: number;
  payoutRatio: number;
  reasonTitle: string;
  titanusX: number;
  titanusY: number;
  zoneId?: number;
}): { remainingCrystals: number; remainingBlocks: number } {
  const z = normalizeZoneId(params.zoneId, getZoneIdForPoint(params.titanusX, params.titanusY));
  const ts = getZoneTitanusState(z);
  const pointsMap: Record<string, number> = {};
  for (const [pid, rec] of Object.entries(ts.impactPointsByPlayer || {})) {
    if (rec && rec.points > 0) {
      pointsMap[pid] = rec.points;
    }
  }
  const loot = calculateTitanusLootDistribution({
    storedCrystals: params.totalCrystals,
    storedBlocks: params.totalBlocks,
    attackerPoints: pointsMap,
    payoutRatio: params.payoutRatio,
  });

  for (const [pid, share] of Object.entries(loot.payouts)) {
    const p = world.players[pid];
    if (!p) continue;
    if (share.crystals > 0) {
      p.crystals = Math.round(p.crystals + share.crystals);
      if (p.baseId) {
        const hb = world.bases.find((b) => b.id === p.baseId);
        if (hb) {
          hb.storedCrystals = Math.round(hb.storedCrystals + share.crystals);
        }
      }
    }
    if (share.blocks > 0) {
      p.blocks = Math.round(p.blocks + share.blocks);
    }
    if (!pid.startsWith('faction-') && (share.crystals > 0 || share.blocks > 0)) {
      const myPts = pointsMap[pid] || 0;
      const pctLabel = Math.round((share.shareRatio || 0) * 100);
      pushGalaxyMessage({
        recipientId: pid,
        senderId: TITANUS_FACTION_OWNER_ID,
        senderName: `Botín · Super Nave ${TITANUS_SHIP_NAME}`,
        subject: `Botín de ${TITANUS_SHIP_NAME} Recibido: +${share.crystals.toLocaleString()} Cristal y +${share.blocks.toLocaleString()} Block`,
        body: `${params.reasonTitle} — Has recibido en tu cuenta el botín de la Super Nave ${TITANUS_SHIP_NAME} (Zona ${z}): +${share.crystals.toLocaleString()} Cristales Energéticos y +${share.blocks.toLocaleString()} Block (correspondiente al ${pctLabel}% del reparto por tus ${myPts.toLocaleString()} puntos de impacto).`,
        category: 'titanus_alert',
        urgent: false,
        read: false,
        alertDismissed: true,
        relatedBaseId: p.baseId,
        relatedBaseName: `Zona ${z} · [${Math.round(params.titanusX)}, ${Math.round(params.titanusY)}]`,
        relatedBaseX: Math.round(params.titanusX),
        relatedBaseY: Math.round(params.titanusY),
      });
    }
  }

  return {
    remainingCrystals: loot.remainingTitanusCrystals,
    remainingBlocks: loot.remainingTitanusBlocks,
  };
}

function broadcastGlobalTitanusAlert(
  subject: string,
  body: string,
  x: number,
  y: number,
  zoneId?: number
): void {
  const targetZoneId = normalizeZoneId(zoneId, getZoneIdForPoint(x, y));
  for (const p of Object.values(world.players)) {
    if (p.id.startsWith('faction-')) continue;
    if (getPlayerZoneId(p) !== targetZoneId) continue;
    pushGalaxyMessage({
      recipientId: p.id,
      senderId: TITANUS_FACTION_OWNER_ID,
      senderName: `Alerta Galáctica · ${TITANUS_SHIP_NAME} (Zona ${targetZoneId})`,
      subject,
      body,
      category: 'titanus_alert',
      urgent: true,
      read: false,
      alertDismissed: false,
      relatedBaseId: null,
      relatedBaseName: `Zona ${targetZoneId} · [${Math.round(x)}, ${Math.round(y)}]`,
      relatedBaseX: Math.round(x),
      relatedBaseY: Math.round(y),
    });
  }
}

function inflictTitanusAttackOnBase(
  titanusShip: ShipInstance,
  targetBase: StarBaseInstance,
  attackPower: number
): number {
  const owner = targetBase.ownerId ? world.players[targetBase.ownerId] : null;
  const currentCrystals = owner
    ? Math.max(owner.crystals, targetBase.storedCrystals)
    : targetBase.storedCrystals;
  const currentBlocks = owner ? owner.blocks : 0;
  const rawDamage = getDamageInflictedByPower(attackPower);

  const res = applyTitanusAttackToBase({
    baseEnergy: targetBase.energy,
    baseMaxEnergy: targetBase.maxEnergy,
    availableCrystals: currentCrystals,
    availableBlocks: currentBlocks,
    rawEnergyDamage: rawDamage,
  });

  targetBase.energy = res.updatedBaseEnergy;
  if (owner) {
    owner.crystals = Math.max(0, owner.crystals - res.stolenCrystals);
    owner.blocks = Math.max(0, owner.blocks - res.stolenBlocks);
  }
  targetBase.storedCrystals = Math.max(0, targetBase.storedCrystals - res.stolenCrystals);

  titanusShip.cargoCrystals = Math.round((titanusShip.cargoCrystals || 0) + res.stolenCrystals);
  titanusShip.titanusStoredBlocks = Math.round(
    (titanusShip.titanusStoredBlocks || 0) + res.stolenBlocks
  );

  return res.energyDamageApplied;
}

let serverLastMovementProcessingTimeMs = 0.25;
let serverLastActiveShipsCount = 0;
let serverLastMovingShipsCount = 0;
let serverWsPacketsDispatchedWindow = 0;
let serverWsPacketsReceivedWindow = 0;
let serverWsPacketsPerSec = SERVER_SIMULATION_TICK_RATE_HZ;
let serverWsWindowStartedAt = Date.now();
let latestClientReportedMetrics: AdminPerformanceDiagnosticMetrics | null = null;

/**
 * Traslada una Base Estelar, su nodo de cristal, sus defensas y todas las naves vivas del jugador
 * hacia su posición asignada dentro de una Sala de Batalla del Modo Guerra (7,000 u para atacante o 700 u para aliado).
 */
function relocatePlayerEntitiesToBattleArena(params: {
  playerId: string;
  base: StarBaseInstance;
  targetX: number;
  targetY: number;
}): void {
  const { playerId, base } = params;
  const nextX = Math.round(params.targetX);
  const nextY = Math.round(params.targetY);
  const prevX = base.x;
  const prevY = base.y;
  const dx = nextX - prevX;
  const dy = nextY - prevY;

  base.x = nextX;
  base.y = nextY;
  if (base.crystalNode) {
    base.crystalNode.x = Math.round(base.crystalNode.x + dx);
    base.crystalNode.y = Math.round(base.crystalNode.y + dy);
  }
  if (base.activeSuperWeapon) {
    if (typeof base.activeSuperWeapon.atomicPlasmaProjectileX === 'number') {
      base.activeSuperWeapon.atomicPlasmaProjectileX = Math.round(
        base.activeSuperWeapon.atomicPlasmaProjectileX + dx
      );
    }
    if (typeof base.activeSuperWeapon.atomicPlasmaProjectileY === 'number') {
      base.activeSuperWeapon.atomicPlasmaProjectileY = Math.round(
        base.activeSuperWeapon.atomicPlasmaProjectileY + dy
      );
    }
    if (Array.isArray(base.activeSuperWeapon.nanobots)) {
      for (const nb of base.activeSuperWeapon.nanobots) {
        nb.x = Math.round(nb.x + dx);
        nb.y = Math.round(nb.y + dy);
      }
    }
  }

  const playerShips = world.ships.filter((s) => s.ownerId === playerId && s.energy > 0);
  let warshipIdx = 0;
  let harvesterIdx = 0;
  const totalHarvesters = Math.max(
    1,
    playerShips.filter((s) => SHIP_CATALOG[s.typeId]?.isHarvester).length
  );
  for (const s of playerShips) {
    s.jumpStartedAt = null;
    s.jumpArrivesAt = null;
    s.jumpingToX = null;
    s.jumpingToY = null;
    const spec = SHIP_CATALOG[s.typeId];
    if (spec?.isHarvester && base.crystalNode) {
      const slot = getHarvesterCrystalSlotPosition(
        base.crystalNode.x,
        base.crystalNode.y,
        harvesterIdx++,
        totalHarvesters
      );
      s.x = slot.x;
      s.y = slot.y;
      s.vx = 0;
      s.vy = 0;
      s.targetX = null;
      s.targetY = null;
      continue;
    }

    const distFromOldBase = Math.hypot(s.x - prevX, s.y - prevY);
    if (distFromOldBase <= 950) {
      s.x = Math.round(s.x + dx);
      s.y = Math.round(s.y + dy);
    } else {
      const ringAng = (warshipIdx * Math.PI * 2) / Math.max(1, Math.min(8, playerShips.length));
      const ringRad = 240 + (warshipIdx % 3) * 32;
      s.x = Math.round(nextX + Math.cos(ringAng) * ringRad);
      s.y = Math.round(nextY + Math.sin(ringAng) * ringRad);
    }
    if (typeof s.targetX === 'number' && typeof s.targetY === 'number') {
      if (Math.hypot(s.targetX - prevX, s.targetY - prevY) <= 1200) {
        s.targetX = Math.round(s.targetX + dx);
        s.targetY = Math.round(s.targetY + dy);
      } else {
        s.targetX = s.x;
        s.targetY = s.y;
      }
    }
    if (s.order === 'patrol') {
      if (typeof s.patrolStartX === 'number') s.patrolStartX = Math.round(s.patrolStartX + dx);
      if (typeof s.patrolStartY === 'number') s.patrolStartY = Math.round(s.patrolStartY + dy);
      if (typeof s.patrolEndX === 'number') s.patrolEndX = Math.round(s.patrolEndX + dx);
      if (typeof s.patrolEndY === 'number') s.patrolEndY = Math.round(s.patrolEndY + dy);
    }
    warshipIdx++;
  }
  worldDirty = true;
}

/**
 * Restaura únicamente la Base Estelar (y su nodo de cristal) a su coordenada original antes de la batalla.
 * Si la base fue destruida en medio de la guerra, aparece destruida inmediatamente en su lugar original.
 */
function restoreBattleParticipantBaseOnlyToHome(part: WarModeBattleParticipant): StarBaseInstance | null {
  const base = world.bases.find((b) => b.id === part.baseId) || null;
  if (!base) return null;
  const homeX = Math.round(part.savedHomeX);
  const homeY = Math.round(part.savedHomeY);
  const nodeX = Math.round(part.savedCrystalNodeX ?? homeX - 300);
  const nodeY = Math.round(part.savedCrystalNodeY ?? homeY);
  if (
    base.x !== homeX ||
    base.y !== homeY ||
    base.crystalNode?.x !== nodeX ||
    base.crystalNode?.y !== nodeY
  ) {
    base.x = homeX;
    base.y = homeY;
    if (base.crystalNode) {
      base.crystalNode.x = nodeX;
      base.crystalNode.y = nodeY;
    }
    const crystalValid = ensureValidBaseCrystalNodePosition({
      baseId: base.id,
      baseIndex: base.index,
      baseX: base.x,
      baseY: base.y,
      baseLevel: base.level,
      crystalNode: base.crystalNode,
    });
    base.crystalNode = crystalValid.crystalNode;
    worldDirty = true;
  }
  // Restaurar la base a su estado normal en el mapa abierto conservando intactos su vida, defensas y estado tras la batalla
  if (base.inBattleZone) {
    base.inBattleZone = false;
    worldDirty = true;
  }
  if (base.activeBattleRoomId) {
    base.activeBattleRoomId = null;
    worldDirty = true;
  }
  if (base.activeSuperWeapon) {
    base.activeSuperWeapon = null;
    worldDirty = true;
  }
  if (base.attackerPoints && Object.keys(base.attackerPoints).length > 0) {
    base.attackerPoints = {};
    worldDirty = true;
  }
  if (base.lastAttackedAt) {
    base.lastAttackedAt = null;
    worldDirty = true;
  }
  return base;
}

/**
 * Restaura a un participante de Sala de Batalla (su Base Estelar, nodo de cristal, defensas y naves vivas)
 * de regreso a su ubicación original en el mapa al retirarse o al culminar la batalla.
 */
function restoreBattleParticipantToHomeLocation(part: WarModeBattleParticipant): void {
  const base = restoreBattleParticipantBaseOnlyToHome(part);
  const homeX = Math.round(part.savedHomeX);
  const homeY = Math.round(part.savedHomeY);
  const nodeX = base?.crystalNode ? base.crystalNode.x : Math.round(part.savedCrystalNodeX ?? homeX - 300);
  const nodeY = base?.crystalNode ? base.crystalNode.y : Math.round(part.savedCrystalNodeY ?? homeY);

  const playerShips = world.ships.filter((s) => s.ownerId === part.playerId && s.energy > 0);
  const totalHarvesters = Math.max(
    1,
    playerShips.filter((s) => SHIP_CATALOG[s.typeId]?.isHarvester).length
  );
  let harvesterIdx = 0;
  let warshipIdx = 0;
  for (const s of playerShips) {
    s.jumpStartedAt = null;
    s.jumpArrivesAt = null;
    s.jumpingToX = null;
    s.jumpingToY = null;
    s.lastUnderFireAt = 0;
    s.lastAttackerShipId = null;
    s.lastAttackerBaseId = null;
    delete s.patrolStartX;
    delete s.patrolStartY;
    delete s.patrolEndX;
    delete s.patrolEndY;
    delete s.patrolDirection;
    delete s.patrolUntil;

    const spec = SHIP_CATALOG[s.typeId];
    if (spec?.isHarvester) {
      const slot = getHarvesterCrystalSlotPosition(nodeX, nodeY, harvesterIdx++, totalHarvesters);
      s.x = slot.x;
      s.y = slot.y;
      s.vx = 0;
      s.vy = 0;
      s.order = 'harvest';
      s.targetBaseId = null;
      s.targetX = null;
      s.targetY = null;
      continue;
    }

    if (warshipIdx < MAX_BASE_ORBITING_WARSHIPS) {
      const ang = (warshipIdx * Math.PI * 2) / Math.max(1, Math.min(MAX_BASE_ORBITING_WARSHIPS, playerShips.length));
      const rad = 248 + getShipSpacingRadius(s.typeId) * 0.85;
      s.x = Math.round(homeX + Math.cos(ang) * rad);
      s.y = Math.round(homeY + Math.sin(ang) * rad);
      s.vx = 0;
      s.vy = 0;
      s.order = 'defend';
      s.targetBaseId = null;
      s.targetX = null;
      s.targetY = null;
    } else {
      const standbyPos = getBaseStandbySquadronPosition(
        homeX,
        homeY,
        nodeX,
        nodeY,
        warshipIdx - MAX_BASE_ORBITING_WARSHIPS,
        s.typeId
      );
      s.x = standbyPos.x;
      s.y = standbyPos.y;
      s.vx = 0;
      s.vy = 0;
      s.order = 'move';
      s.isDisengagingMove = false;
      s.targetBaseId = null;
      s.targetX = standbyPos.x;
      s.targetY = standbyPos.y;
    }
    warshipIdx++;
  }
  worldDirty = true;
}

function clearWarDeclarationsBetweenPlayers(playerAId: string, playerBId: string): void {
  const pA = world.players[playerAId];
  if (pA && Array.isArray(pA.declaredWarOnIds)) {
    pA.declaredWarOnIds = pA.declaredWarOnIds.filter((id) => id !== playerBId);
  }
  const pB = world.players[playerBId];
  if (pB && Array.isArray(pB.declaredWarOnIds)) {
    pB.declaredWarOnIds = pB.declaredWarOnIds.filter((id) => id !== playerAId);
  }
}

function applyAdminUnitStatsToWorld(
  targetWorld: GalaxyWorldState,
  configOverride?: Partial<AdminUnitStatsConfig> | null
): void {
  setGlobalAdminUnitStatsConfig(configOverride ?? targetWorld.unitStatsConfig);
  if (Array.isArray(targetWorld.ships)) {
    for (const s of targetWorld.ships) {
      if (
        !s ||
        s.isPirate ||
        s.isTitanus ||
        s.isBlessCarrier ||
        s.isBless2Carrier ||
        !SHIP_CATALOG[s.typeId]
      ) {
        continue;
      }
      const nextStats = getShipStatsForLevel(s.typeId, s.level || 1);
      const prevMax = Math.max(1, s.maxEnergy || nextStats.maxEnergy);
      const hpRatio = s.energy > 0 ? Math.max(0.05, Math.min(1, s.energy / prevMax)) : 0;
      s.maxEnergy = nextStats.maxEnergy;
      s.energy = s.energy > 0 ? Math.max(1, Number((nextStats.maxEnergy * hpRatio).toFixed(2))) : 0;
      s.power = nextStats.power;
      s.speed = nextStats.speed;
      s.evasion = nextStats.evasion;
      s.accuracy = nextStats.accuracy;
      s.cargoCapacity = nextStats.cargoCapacity;
    }
  }
  if (Array.isArray(targetWorld.bases)) {
    for (const b of targetWorld.bases) {
      if (!b || !Array.isArray(b.defenses)) continue;
      for (const def of b.defenses) {
        if (!def || !DEFENSE_CATALOG[def.typeId]) continue;
        const dStats = getDefenseStatsForBaseLevel(def.typeId, b.level || 1, def.level || 1);
        const prevMax = Math.max(1, def.maxEnergy || dStats.maxEnergy);
        const hpRatio = def.energy > 0 ? Math.max(0.05, Math.min(1, def.energy / prevMax)) : 0;
        def.maxEnergy = dStats.maxEnergy;
        def.energy =
          def.energy > 0 ? Math.max(1, Number((dStats.maxEnergy * hpRatio).toFixed(2))) : 0;
      }
    }
  }
}

function recordWarModeBattleBlocksEarned(
  room: WarModeBattleRoom | null | undefined,
  playerId: string | null | undefined,
  amountBlocks: number
): void {
  if (!room || !playerId || !Number.isFinite(amountBlocks) || amountBlocks <= 0) return;
  if (!room.blocksEarnedByPlayerId) {
    room.blocksEarnedByPlayerId = {};
  }
  room.blocksEarnedByPlayerId[playerId] = Math.round(
    (room.blocksEarnedByPlayerId[playerId] || 0) + amountBlocks
  );
  if (room.conclusionState) {
    room.conclusionState.blocksEarnedByPlayerId[playerId] = room.blocksEarnedByPlayerId[playerId];
  }
}

/**
 * Inicia la fase de conclusión de 10 segundos cuando se destruye una base en Modo Guerra:
 * - Mantiene la base destruida y las naves dentro del escenario de batalla durante 10 segundos para que se vea la explosión.
 * - Activa `room.conclusionState` para mostrar el diálogo automático ("¡VICTORIA!" / "PERDISTE" + salida en 10s).
 * - Envía un mensaje a la bandeja de entrada del ganador o los ganadores informando la cantidad de BLOCK que obtuvo en esa batalla.
 */
function triggerWarModeBattleRoomConclusion(params: {
  room: WarModeBattleRoom;
  winningSide?: WarModeBattleSide;
  destroyedBase?: StarBaseInstance | null;
  destroyedPart?: WarModeBattleParticipant | null;
  nowMs?: number;
}): void {
  const { room, destroyedBase } = params;
  if (room.conclusionState) return;
  const nowMs = params.nowMs ?? Date.now();
  const destroyedPart =
    params.destroyedPart ??
    (destroyedBase
      ? room.participants.find((p) => p.baseId === destroyedBase.id) ?? null
      : null);
  const winningSide: WarModeBattleSide =
    params.winningSide ??
    (destroyedPart?.side === 'attackers' ? 'defenders' : 'attackers');
  const losingSide: WarModeBattleSide = winningSide === 'attackers' ? 'defenders' : 'attackers';
  if (!room.blocksEarnedByPlayerId) {
    room.blocksEarnedByPlayerId = {};
  }

  const conclusionState: WarModeBattleConclusionState = {
    winningSide,
    losingSide,
    startedAt: nowMs,
    concludesAt: nowMs + WAR_MODE_VICTORY_COUNTDOWN_DURATION_MS,
    destroyedBaseId: destroyedBase?.id ?? destroyedPart?.baseId ?? null,
    destroyedBaseName: destroyedBase?.name ?? null,
    destroyedBaseOwnerName:
      destroyedBase?.ownerName ?? destroyedPart?.username ?? destroyedPart?.playerName ?? null,
    destroyedBaseX: destroyedBase?.x ?? destroyedPart?.battleX ?? room.defenderAnchorX ?? 0,
    destroyedBaseY: destroyedBase?.y ?? destroyedPart?.battleY ?? room.defenderAnchorY ?? 0,
    blocksEarnedByPlayerId: { ...room.blocksEarnedByPlayerId },
  };

  room.status = 'concluding';
  room.pendingWithdrawRequest = null;
  room.conclusionState = conclusionState;

  // Detener las órdenes de ataque de las naves dentro de la sala mientras transcurren los 10s de explosión y diálogo
  const participantIds = new Set(room.participants.map((p) => p.playerId));
  for (const s of world.ships) {
    if (!participantIds.has(s.ownerId) || s.energy <= 0) continue;
    if (SHIP_CATALOG[s.typeId]?.isHarvester) continue;
    s.order = 'move';
    s.targetBaseId = null;
    s.isDisengagingMove = false;
    s.targetX = s.x;
    s.targetY = s.y;
    s.vx = 0;
    s.vy = 0;
  }

  // Enviar mensaje a cada ganador informando la victoria y la cantidad de BLOCK que obtuvo en esa batalla
  const winners = room.participants.filter((p) => p.side === winningSide && !p.withdrawn);
  const losers = room.participants.filter((p) => p.side === losingSide);
  const loserNames =
    losers.map((l) => l.username || l.playerName || 'Adversario').join(', ') || 'Adversario';
  const targetLabel = destroyedBase?.name
    ? `${destroyedBase.name} (${destroyedBase.ownerName || loserNames})`
    : loserNames;

  for (const winPart of winners) {
    const winPlayer = world.players[winPart.playerId];
    if (!winPlayer || winPlayer.id.startsWith('faction-')) continue;
    const earnedBlocks = Math.max(0, Math.round(room.blocksEarnedByPlayerId[winPart.playerId] || 0));
    pushGalaxyMessage({
      recipientId: winPlayer.id,
      senderId: 'system-war-mode',
      senderName: 'Comando de Guerra Galáctico',
      subject: `¡VICTORIA EN BATALLA! — Obtuviste +${earnedBlocks.toLocaleString()} BLOCK`,
      body: `¡VICTORIA! Tu bando derrotó a ${targetLabel} en la Sala de Batalla del Modo Guerra. Cantidad total de BLOCK obtenida en esta batalla: +${earnedBlocks.toLocaleString()} BLOCK. Saliendo automáticamente del Modo Batalla tras los 10 segundos de conclusión.`,
      category: 'system',
      urgent: true,
      read: false,
      alertDismissed: false,
      relatedBaseId: winPart.baseId,
      relatedBaseName: destroyedBase?.name || winPlayer.username,
      relatedBaseX: winPart.savedHomeX,
      relatedBaseY: winPart.savedHomeY,
    });
  }

  worldDirty = true;
}

function concludeWarModeBattleRoom(room: WarModeBattleRoom): void {
  room.pendingWithdrawRequest = null;
  room.status = 'concluded';
  const attackers = room.participants.filter((p) => p.side === 'attackers');
  const defenders = room.participants.filter((p) => p.side === 'defenders');
  for (const a of attackers) {
    for (const d of defenders) {
      clearWarDeclarationsBetweenPlayers(a.playerId, d.playerId);
    }
  }
  for (const part of room.participants) {
    restoreBattleParticipantToHomeLocation(part);
  }
  if (Array.isArray(world.activeBattleRooms)) {
    world.activeBattleRooms = world.activeBattleRooms.filter((r) => r.id !== room.id);
  }
  worldDirty = true;
}

function executeWarModeLeaderWithdrawApproval(
  room: WarModeBattleRoom,
  req: WarModePendingWithdrawRequest,
  opts: {
    autoApprovedByTimeout: boolean;
    respondingPlayerId?: string;
  }
): {
  ok: boolean;
  error?: string;
  requesterPlayer?: PlayerAccount;
  paidBlocks?: number;
  respondingAward?: number;
  roomConcluded?: boolean;
} {
  const requesterPart = room.participants.find((p) => p.playerId === req.requesterId);
  const requesterPlayer = world.players[req.requesterId];
  if (!requesterPart || !requesterPlayer) {
    room.pendingWithdrawRequest = null;
    return {
      ok: false,
      error: 'El comandante solicitante ya no se encuentra en la Sala de Batalla.',
    };
  }

  const warCfg = normalizeAdminWarModeConfig(world.warModeConfig);
  const requiredCostBlocks = Math.max(
    0,
    Math.round(req.costBlocks ?? warCfg.leaderWithdrawCostBlocks)
  );
  const availableBlocks = Math.max(0, Math.floor(requesterPlayer.blocks || 0));

  if (!opts.autoApprovedByTimeout && availableBlocks < requiredCostBlocks) {
    room.pendingWithdrawRequest = null;
    return {
      ok: false,
      error: `${requesterPlayer.username} ya no dispone de los ${requiredCostBlocks.toLocaleString()} BLOCK requeridos para retirarse.`,
    };
  }

  const effectiveCostBlocks = opts.autoApprovedByTimeout
    ? Math.min(availableBlocks, requiredCostBlocks)
    : requiredCostBlocks;

  const opposingParticipants = room.participants.filter(
    (p) => p.side !== requesterPart.side && !p.withdrawn
  );
  const dist = calculateWarModeWithdrawBlockDistribution({
    totalBlocks: effectiveCostBlocks,
    isLeaderWithdrawal: true,
    opposingParticipants,
  });

  if (effectiveCostBlocks > 0 && dist.totalDistributedBlocks > 0) {
    requesterPlayer.blocks = Math.max(
      0,
      Math.round((requesterPlayer.blocks || 0) - effectiveCostBlocks)
    );
    sealPlayerAccountResources(requesterPlayer, DATA_DIR);
    for (const [oppPlayerId, amountBlocks] of Object.entries(dist.payouts)) {
      const oppPlayer = world.players[oppPlayerId];
      if (oppPlayer && amountBlocks > 0) {
        oppPlayer.blocks = Math.round((oppPlayer.blocks || 0) + amountBlocks);
        sealPlayerAccountResources(oppPlayer, DATA_DIR);
        pushGalaxyMessage({
          recipientId: oppPlayer.id,
          senderId: requesterPlayer.id,
          senderName: requesterPlayer.username,
          subject: opts.autoApprovedByTimeout
            ? `Retiro Automático (2h sin respuesta): +${amountBlocks.toLocaleString()} BLOCK de ${requesterPlayer.username}`
            : `Retiro Aceptado: Recibiste +${amountBlocks.toLocaleString()} BLOCK de ${requesterPlayer.username}`,
          body: opts.autoApprovedByTimeout
            ? `Pasaron 2 horas sin respuesta a la solicitud de retiro de ${requesterPlayer.username}. Automáticamente pagó ${effectiveCostBlocks.toLocaleString()} BLOCK (repartidos dando mayor cantidad al contrincante principal) y se retiró de la Sala de Batalla. Has recibido +${amountBlocks.toLocaleString()} BLOCK.`
            : `Se aceptó el retiro de ${requesterPlayer.username} de la Sala de Batalla por ${effectiveCostBlocks.toLocaleString()} BLOCK (repartidos dando mayor cantidad al contrincante principal). Has recibido +${amountBlocks.toLocaleString()} BLOCK.`,
          category: 'war_suspended',
          urgent: false,
          read: false,
          alertDismissed: true,
          relatedBaseId: requesterPart.baseId,
          relatedBaseName: requesterPlayer.username,
          relatedBaseX: requesterPart.savedHomeX,
          relatedBaseY: requesterPart.savedHomeY,
        });
      }
    }
  }

  if (opts.autoApprovedByTimeout) {
    pushGalaxyMessage({
      recipientId: requesterPlayer.id,
      senderId: req.targetApproverId,
      senderName: req.targetApproverName || 'Sala de Batalla',
      subject: `Retiro Automático Completado (${effectiveCostBlocks.toLocaleString()} BLOCK)`,
      body: `${req.targetApproverName || 'Tu contrincante'} no respondió tu solicitud de retiro en 2 horas. Se pagaron automáticamente ${effectiveCostBlocks.toLocaleString()} BLOCK y tu Base Estelar, defensas y naves han regresado a su ubicación original.`,
      category: 'war_suspended',
      urgent: false,
      read: false,
      alertDismissed: true,
      relatedBaseId: requesterPart.baseId,
      relatedBaseName: requesterPlayer.username,
      relatedBaseX: requesterPart.savedHomeX,
      relatedBaseY: requesterPart.savedHomeY,
    });
  }

  const respondingAward = opts.respondingPlayerId ? dist.payouts[opts.respondingPlayerId] || 0 : 0;
  room.pendingWithdrawRequest = null;

  // Notificar también a los aliados del bando que se rindió que la batalla terminó y sus bases regresan al estado normal
  for (const allyPart of room.participants) {
    if (allyPart.side === requesterPart.side && allyPart.playerId !== requesterPart.playerId) {
      pushGalaxyMessage({
        recipientId: allyPart.playerId,
        senderId: requesterPlayer.id,
        senderName: requesterPlayer.username,
        subject: opts.autoApprovedByTimeout
          ? `Rendición Automática Completada — ${requesterPlayer.username}`
          : `Rendición Aceptada — ${requesterPlayer.username}`,
        body: `Se cumplió la rendición de ${requesterPlayer.username} en la Sala de Batalla. Todas las bases involucradas han salido automáticamente de la batalla y regresado a su estado normal en el mapa.`,
        category: 'war_suspended',
        urgent: false,
        read: false,
        alertDismissed: true,
        relatedBaseId: allyPart.baseId,
        relatedBaseName: allyPart.username,
        relatedBaseX: allyPart.savedHomeX,
        relatedBaseY: allyPart.savedHomeY,
      });
    }
  }

  // Cuando se cumple la rendición (ya sea aceptada o ejecutada automáticamente tras 2h),
  // todas las bases involucradas en la rendición salen automáticamente de la batalla y vuelven a su estado normal
  // conservando exactamente cómo quedaron después de la batalla.
  concludeWarModeBattleRoom(room);

  worldDirty = true;
  return {
    ok: true,
    requesterPlayer,
    paidBlocks: effectiveCostBlocks,
    respondingAward,
    roomConcluded: true,
  };
}

function isTitanusActiveInZoneOnServer(zoneId: number): boolean {
  const zState = world.titanusByZone?.[zoneId] || (zoneId === 1 ? world.titanusState : null);
  const phaseActive = zState?.phase === 'active';
  const hasLivingTitanus = world.ships.some(
    (s) => s.isTitanus && s.energy > 0 && getShipZoneId(s) === zoneId
  );
  return Boolean(phaseActive && hasLivingTitanus);
}

function reconcileWarModeBattleRooms(): void {
  if (!Array.isArray(world.activeBattleRooms)) {
    world.activeBattleRooms = [];
  }
  const warCfg = normalizeAdminWarModeConfig(world.warModeConfig);
  if (!warCfg.enabled) {
    if (world.activeBattleRooms.length > 0) {
      const roomsCopy = [...world.activeBattleRooms];
      for (const room of roomsCopy) {
        concludeWarModeBattleRoom(room);
      }
      world.activeBattleRooms = [];
    }
    return;
  }

  const nowMs = Date.now();
  if (world.activeBattleRooms.length > 0) {
    const roomsSnapshot = [...world.activeBattleRooms];
    for (const room of roomsSnapshot) {
      room.arenaBounds = computeWarModeBattleArenaBounds(
        room.participants,
        warCfg.arenaNavigationMarginU
      );

      // Si la sala ya está en su cuenta regresiva de 10 segundos tras la destrucción de una base:
      // mantener a los participantes viendo la explosión y el diálogo hasta cumplir los 10 segundos
      if (room.conclusionState) {
        if (nowMs >= room.conclusionState.concludesAt) {
          concludeWarModeBattleRoom(room);
        }
        continue;
      }

      // Verificar si alguna base de los participantes acaba de ser destruida en esta sala
      let newlyDestroyedPart: WarModeBattleParticipant | null = null;
      let newlyDestroyedBase: StarBaseInstance | null = null;
      for (const part of room.participants) {
        const base = world.bases.find((b) => b.id === part.baseId) || null;
        if (base && (base.isDestroyed || base.energy <= 0)) {
          newlyDestroyedPart = part;
          newlyDestroyedBase = base;
          break;
        }
      }

      if (newlyDestroyedPart) {
        const winningSide: WarModeBattleSide =
          newlyDestroyedPart.side === 'attackers' ? 'defenders' : 'attackers';
        triggerWarModeBattleRoomConclusion({
          room,
          winningSide,
          destroyedBase: newlyDestroyedBase,
          destroyedPart: newlyDestroyedPart,
          nowMs,
        });
        continue;
      }

      const removedParticipants: WarModeBattleParticipant[] = [];
      const survivingParticipants: WarModeBattleParticipant[] = [];

      for (const part of room.participants) {
        // Acotar las naves de los participantes al límite alrededor del escenario de batalla
        for (const s of world.ships) {
          if (s.ownerId !== part.playerId || s.energy <= 0 || s.blessProtectedTransit) continue;
          const clampedPos = clampPointToWarModeBattleArena(s.x, s.y, room.arenaBounds, 40);
          if (clampedPos.wasClamped) {
            s.x = clampedPos.x;
            s.y = clampedPos.y;
          }
          if (typeof s.targetX === 'number' && typeof s.targetY === 'number') {
            const clampedTarget = clampPointToWarModeBattleArena(
              s.targetX,
              s.targetY,
              room.arenaBounds,
              40
            );
            if (clampedTarget.wasClamped) {
              s.targetX = clampedTarget.x;
              s.targetY = clampedTarget.y;
            }
          }
        }

        // En una batalla mientras haya una base o una nave o una defensa viva, esa batalla no ha culminado
        const vitality = evaluateWarModeParticipantVitality({
          playerId: part.playerId,
          baseId: part.baseId,
          bases: world.bases,
          ships: world.ships,
        });
        if (vitality.isStillAliveInBattle) {
          survivingParticipants.push(part);
        } else {
          removedParticipants.push(part);
        }
      }

      if (removedParticipants.length > 0) {
        const survivingAttackers = survivingParticipants.filter((p) => p.side === 'attackers');
        const survivingDefenders = survivingParticipants.filter((p) => p.side === 'defenders');
        if (survivingAttackers.length === 0 || survivingDefenders.length === 0) {
          const winningSide: WarModeBattleSide =
            survivingAttackers.length > 0 ? 'attackers' : 'defenders';
          const deadPart = removedParticipants[0];
          const deadBase = deadPart
            ? world.bases.find((b) => b.id === deadPart.baseId) || null
            : null;
          triggerWarModeBattleRoomConclusion({
            room,
            winningSide,
            destroyedBase: deadBase,
            destroyedPart: deadPart,
            nowMs,
          });
          continue;
        }

        for (const deadPart of removedParticipants) {
          restoreBattleParticipantToHomeLocation(deadPart);
          for (const other of room.participants) {
            if (other.side !== deadPart.side) {
              clearWarDeclarationsBetweenPlayers(deadPart.playerId, other.playerId);
            }
          }
        }
        room.participants = survivingParticipants;
        worldDirty = true;
      }

      if (room.pendingWithdrawRequest) {
        const reqStillInRoom = room.participants.some(
          (p) => p.playerId === room.pendingWithdrawRequest?.requesterId
        );
        const appStillInRoom = room.participants.some(
          (p) => p.playerId === room.pendingWithdrawRequest?.targetApproverId
        );
        if (!reqStillInRoom || !appStillInRoom) {
          room.pendingWithdrawRequest = null;
        } else if (isWarModeWithdrawRequestAutoApproveDue(room.pendingWithdrawRequest, nowMs)) {
          const autoRes = executeWarModeLeaderWithdrawApproval(
            room,
            room.pendingWithdrawRequest,
            { autoApprovedByTimeout: true }
          );
          if (autoRes.ok) {
            worldDirty = true;
            saveWorldToDisk(world);
            if (autoRes.roomConcluded) {
              continue;
            }
          }
        }
      }

      const remAttackers = room.participants.filter((p) => p.side === 'attackers');
      const remDefenders = room.participants.filter((p) => p.side === 'defenders');
      if (remAttackers.length === 0 || remDefenders.length === 0) {
        // Cuando termina una batalla por cualquier motivo, ese escenario desaparece del juego para no sobrecargarlo
        concludeWarModeBattleRoom(room);
      } else {
        if (!remAttackers.some((p) => p.isLeader)) remAttackers[0].isLeader = true;
        if (!remDefenders.some((p) => p.isLeader)) remDefenders[0].isLeader = true;
        room.arenaBounds = computeWarModeBattleArenaBounds(
          room.participants,
          warCfg.arenaNavigationMarginU
        );
      }
    }
  }

  // Si el Modo Guerra está activo y un jugador NO está en batalla (y Titanus NO está activo en su zona), sus naves no pueden pasar del perímetro de su base
  const playersInActiveBattle = new Set<string>();
  for (const room of world.activeBattleRooms) {
    for (const part of room.participants) {
      playersInActiveBattle.add(part.playerId);
    }
  }
  const baseByOwnerOrId = new Map<string, StarBaseInstance>();
  for (const b of world.bases) {
    baseByOwnerOrId.set(b.id, b);
    if (b.ownerId) baseByOwnerOrId.set(b.ownerId, b);
  }
  const maxOutsidePerimeterU = warCfg.outsideBattleShipPerimeterRadiusU;
  for (const s of world.ships) {
    if (
      s.energy <= 0 ||
      s.isPirate ||
      s.isTitanus ||
      s.isBlessCarrier ||
      s.isBless2Carrier ||
      s.blessProtectedTransit ||
      playersInActiveBattle.has(s.ownerId)
    ) {
      continue;
    }
    const homeBase = baseByOwnerOrId.get(s.baseId) || baseByOwnerOrId.get(s.ownerId);
    if (!homeBase) continue;
    const baseZoneId = getBaseZoneId(homeBase);
    if (
      !shouldEnforceWarModeOutsideBattleShipPerimeter({
        warModeConfig: warCfg,
        isPlayerInActiveBattle: false,
        isTitanusActiveInZone: isTitanusActiveInZoneOnServer(baseZoneId),
      })
    ) {
      continue;
    }
    const clampedPos = clampPointToPlayerHomeBasePerimeter({
      x: s.x,
      y: s.y,
      baseX: homeBase.x,
      baseY: homeBase.y,
      maxRadiusU: maxOutsidePerimeterU,
    });
    if (clampedPos.wasClamped) {
      s.x = clampedPos.x;
      s.y = clampedPos.y;
    }
    if (typeof s.targetX === 'number' && typeof s.targetY === 'number') {
      const clampedTarget = clampPointToPlayerHomeBasePerimeter({
        x: s.targetX,
        y: s.targetY,
        baseX: homeBase.x,
        baseY: homeBase.y,
        maxRadiusU: maxOutsidePerimeterU,
      });
      if (clampedTarget.wasClamped) {
        s.targetX = clampedTarget.x;
        s.targetY = clampedTarget.y;
      }
    }
    if (typeof s.patrolEndX === 'number' && typeof s.patrolEndY === 'number') {
      const clampedPatrol = clampPointToPlayerHomeBasePerimeter({
        x: s.patrolEndX,
        y: s.patrolEndY,
        baseX: homeBase.x,
        baseY: homeBase.y,
        maxRadiusU: maxOutsidePerimeterU,
      });
      if (clampedPatrol.wasClamped) {
        s.patrolEndX = clampedPatrol.x;
        s.patrolEndY = clampedPatrol.y;
      }
    }
  }
}

function simulateWorldTick(dtSec: number): void {
  const now = Date.now();
  world.tickCount += 1;
  reconcileWarModeBattleRooms();
  const warModeActive = Boolean(world.warModeConfig?.enabled);
  const battleRoomByPlayerId = new Map<string, WarModeBattleRoom>();
  const battleRoomByBaseId = new Map<string, WarModeBattleRoom>();
  if (warModeActive && Array.isArray(world.activeBattleRooms)) {
    for (const room of world.activeBattleRooms) {
      if (room.status === 'concluded') continue;
      for (const part of room.participants) {
        if (part.withdrawn) continue;
        battleRoomByPlayerId.set(part.playerId, room);
        if (part.baseId) battleRoomByBaseId.set(part.baseId, room);
      }
    }
  }
  const alliances = buildAlliancesMap();
  const warsMap = buildWarsMap();
  const baseById = new Map<string, StarBaseInstance>();
  for (const p of Object.values(world.players)) {
    if (p.truceUntil && (p.truceBroken || !isTruceMagneticFieldActive(p.truceUntil, now))) {
      p.truceUntil = null;
    }
    const syncedQuota = syncPlayerDailyAwayModeQuota(
      {
        awayModeDayKey: p.awayModeDayKey,
        awayModeFreeRemainingMs: p.awayModeFreeRemainingMs,
        awayModeFreePausesUsedToday: p.awayModeFreePausesUsedToday,
      },
      now
    );
    if (syncedQuota.wasResetForNewDay) {
      p.awayModeDayKey = syncedQuota.awayModeDayKey;
      p.awayModeFreeRemainingMs = syncedQuota.awayModeFreeRemainingMs;
      p.awayModeFreePausesUsedToday = syncedQuota.awayModeFreePausesUsedToday;
      worldDirty = true;
    }
    if (p.awayModeUntil && !isAwayModeDomeActive(p.awayModeUntil, now)) {
      p.awayModeUntil = null;
      p.awayModeFreePortionEndsAt = null;
      worldDirty = true;
    }
    if (!isAwayModeDomeActive(p.awayModeUntil, now) && p.awayModeScheduled) {
      const noCombatSt = getAwayModeNoCombatStatus(p.lastPvpCombatAt, now);
      if (noCombatSt.canActivateImmediately && now >= p.awayModeScheduled.activateAt) {
        const sched = p.awayModeScheduled;
        p.awayModeScheduled = null;
        const pBase = p.baseId
          ? world.bases.find((b) => b.id === p.baseId && !b.isDestroyed && b.energy > 0) || null
          : null;
        if (pBase) {
          if (sched.mode === 'free') {
            const availFreeMs = Math.max(0, p.awayModeFreeRemainingMs ?? AWAY_MODE_FREE_DAILY_DURATION_MS);
            if (availFreeMs > 0) {
              p.awayModeUntil = now + availFreeMs;
              p.awayModeFreePortionEndsAt = p.awayModeUntil;
              p.awayModeFreeRemainingMs = 0;
              pBase.awayModeUntil = p.awayModeUntil;
              for (const s of world.ships) {
                if (s.ownerId === p.id && (s.order === 'attack_base' || s.order === 'attack_move')) {
                  s.order = 'defend';
                  s.targetBaseId = null;
                }
              }
              const remFmt = getAwayModeRemainingTime(p.awayModeUntil, now).formatted;
              pushGalaxyMessage({
                recipientId: p.id,
                senderId: 'galactic-command',
                senderName: 'Sistema de Modo Ausente',
                subject: `🛡 ¡Cúpula de Modo Ausente Programada Activada! (${remFmt})`,
                body: `Se cumplieron las 3 horas sin combate y tu Cúpula de Modo Ausente gratuita programada se ha activado automáticamente sobre tu base ${pBase.name} durante ${remFmt}.`,
                category: 'system',
                urgent: false,
                read: false,
                alertDismissed: true,
                relatedBase: pBase,
              });
            }
          } else {
            const pZoneId = getBaseZoneId(pBase);
            const zonePlayersList = Object.values(world.players).filter((cand) => {
              if (!cand || cand.id === p.id || cand.id.startsWith('faction-')) return false;
              const cb = cand.baseId ? world.bases.find((b) => b.id === cand.baseId) : null;
              const cz = cb ? getBaseZoneId(cb) : normalizeZoneId(cand.zoneId, 1);
              return cz === pZoneId;
            });
            const distPlan = calculateAwayModePaidCostAndDistribution({
              hours: sched.paidHours,
              payerPlayerId: p.id,
              zonePlayers: zonePlayersList.map((zp) => ({
                id: zp.id,
                username: zp.username,
                blocks: zp.blocks,
                isAiFaction: zp.id.startsWith('faction-'),
              })),
            });
            if (distPlan.valid && p.blocks >= distPlan.totalCostBlocks) {
              p.blocks = Math.max(0, Math.round(p.blocks - distPlan.totalCostBlocks));
              p.awayModeUntil = now + distPlan.addedDurationMs;
              pBase.awayModeUntil = p.awayModeUntil;
              for (const s of world.ships) {
                if (s.ownerId === p.id && (s.order === 'attack_base' || s.order === 'attack_move')) {
                  s.order = 'defend';
                  s.targetBaseId = null;
                }
              }
              for (const rec of distPlan.recipients) {
                const recPlayer = world.players[rec.playerId];
                if (recPlayer) {
                  recPlayer.blocks = Math.round((recPlayer.blocks || 0) + rec.receivedBlocks);
                  pushGalaxyMessage({
                    recipientId: recPlayer.id,
                    senderId: p.id,
                    senderName: 'Fondo de Modo Ausente de Zona',
                    subject: `💎 +${rec.receivedBlocks.toLocaleString()} Block recibidos por Modo Ausente en Zona ${pZoneId}`,
                    body: `El comandante ${p.username} activó ${distPlan.hours}h de Modo Ausente en la Zona ${pZoneId} (gastando ${distPlan.totalCostBlocks.toLocaleString()} Block). Del 85% repartido proporcionalmente entre los jugadores de la zona según su cantidad de Block, has recibido +${rec.receivedBlocks.toLocaleString()} Block (${rec.sharePercentage}%).`,
                    category: 'system',
                    urgent: false,
                    read: false,
                    alertDismissed: true,
                    relatedBase: pBase,
                  });
                }
              }
              pushGalaxyMessage({
                recipientId: p.id,
                senderId: 'galactic-command',
                senderName: 'Sistema de Modo Ausente',
                subject: `🛡 ¡Cúpula de Modo Ausente Programada Activada! (+${distPlan.hours}h)`,
                body: `Se cumplieron las 3 horas sin combate y tu Cúpula de Modo Ausente programada de ${distPlan.hours} hora(s) (${distPlan.totalCostBlocks.toLocaleString()} Block) se activó automáticamente sobre tu base ${pBase.name}. Se repartieron ${distPlan.distributedPoolBlocks.toLocaleString()} Block (85%) entre ${distPlan.recipients.length} jugador(es) de la Zona ${pZoneId}.`,
                category: 'system',
                urgent: false,
                read: false,
                alertDismissed: true,
                relatedBase: pBase,
              });
            } else {
              pushGalaxyMessage({
                recipientId: p.id,
                senderId: 'galactic-command',
                senderName: 'Sistema de Modo Ausente',
                subject: '⚠️ No se pudo activar el Modo Ausente programado (Block insuficientes)',
                body: `Se cumplieron las 3 horas sin combate, pero no contabas con los ${distPlan.totalCostBlocks.toLocaleString()} Block requeridos para activar las ${sched.paidHours}h programadas.`,
                category: 'system',
                urgent: false,
                read: false,
                alertDismissed: true,
                relatedBase: pBase,
              });
            }
          }
          saveWorldToDisk(world);
        }
      }
    }
  }
  // Cada 3 segundos (30 ticks), evaluar jugadores sin Token, ni Base, ni Block, ni Naves, ni Defensas:
  // enviar advertencia a su bandeja de entrada o eliminarlos automáticamente en silencio tras 5 días
  if (world.tickCount % 30 === 0) {
    const emptyPurgeRes = processEmptyPlayersWarningAndAutoPurge({
      world,
      dataDir: DATA_DIR,
      nowMs: now,
    });
    if (emptyPurgeRes.changed) {
      saveWorldToDisk(world);
    }
  }
  for (const b of world.bases) {
    baseById.set(b.id, b);
    const owner = b.ownerId ? world.players[b.ownerId] : null;
    b.truceUntil =
      owner && !owner.truceBroken && isTruceMagneticFieldActive(owner.truceUntil, now)
        ? owner.truceUntil
        : null;
    b.awayModeUntil =
      owner && isAwayModeDomeActive(owner.awayModeUntil, now)
        ? owner.awayModeUntil
        : null;
    // Update crystal node regeneration state according to Base Level (5 min base, +30% at Lv 10 -> 10,000, +20% at Lv 20 -> 15,000)
    b.crystalNode = updateCrystalNodeState(b.crystalNode, now, b.level);
    const liveCrystalCheck = ensureValidBaseCrystalNodePosition({
      baseId: b.id,
      baseIndex: b.index,
      baseX: b.x,
      baseY: b.y,
      baseLevel: b.level,
      crystalNode: b.crystalNode,
    });
    if (liveCrystalCheck.repaired) {
      b.crystalNode = liveCrystalCheck.crystalNode;
      worldDirty = true;
    }
    // Si la base no ha sido atacada en un rango de 10 minutos, las puntuaciones secretas de botín vuelven a 0 automáticamente
    if (b.lastAttackedAt) {
      const checkedLoot = expireBaseAttackPointsIfInactive(
        {
          attackerPoints: b.attackerPoints || {},
          lastAttackedAt: b.lastAttackedAt ?? null,
        },
        now
      );
      b.attackerPoints = checkedLoot.attackerPoints;
      b.lastAttackedAt = checkedLoot.lastAttackedAt;
    }
    // Procesar reconstrucción de 1 hora o expiración de 3 días de una Base Estelar destruida
    if (b.isDestroyed) {
      const rebuildSt = getDestroyedBaseReconstructionStatus({
        isDestroyed: b.isDestroyed,
        destroyedAt: b.destroyedAt,
        rebuildStartedAt: b.rebuildStartedAt,
        rebuildCompletesAt: b.rebuildCompletesAt,
        nowMs: now,
      });
      if (rebuildSt.rebuildCompleted) {
        completeDestroyedBaseReconstructionOnWorld(world, b, now);
        saveWorldToDisk(world);
      } else if (rebuildSt.expiredThreeDayWindow && !b.isAiFaction) {
        releaseExpiredDestroyedBaseToFreePool(world, b);
        saveWorldToDisk(world);
      }
    }
    if (
      Array.isArray(world.baseWaitlistQueue) &&
      world.baseWaitlistQueue.length > 0 &&
      processWorldBaseWaitlistOnServer(world, now)
    ) {
      saveWorldToDisk(world);
    }
    const isBaseOwnerInAwayMode = isOwnerUnderAwayMode(b.ownerId, now);

    // Eliminada la recuperación automática pasiva de vida de las bases (solo se reparan mediante Torre de Nanorreparación o reconstrucción)
    // Completar upgrade de nivel de la Base Estelar (2 horas) cuando se cumpla el temporizador
    if (!b.isDestroyed && !isBaseOwnerInAwayMode && b.upgradeCompletesAt && now >= b.upgradeCompletesAt) {
      b.level = Math.min(MAX_BASE_LEVEL, b.upgradeTargetLevel || b.level + 1);
      b.upgradeStartedAt = null;
      b.upgradeCompletesAt = null;
      b.upgradeTargetLevel = null;
      b.maxEnergy = getBaseMaxEnergy(b.level);
      b.energy = b.maxEnergy;
      b.crystalNode = syncCrystalNodeForBaseLevel(b.crystalNode, b.level);
      b.crystalBridge = syncCrystalBridgeWithBaseLevel(
        b.crystalBridge,
        b.level,
        Boolean(b.ownerId),
        now
      );
      for (const def of b.defenses) {
        const dStats = getDefenseStatsForBaseLevel(def.typeId, b.level, def.level || 1);
        def.maxEnergy = dStats.maxEnergy;
        def.energy = dStats.maxEnergy;
      }
      if (b.isAiFaction) worldDirty = true;
      else saveWorldToDisk(world);
    }

    // Sincronizar y simular el Puente Cilíndrico de Nanobots Recolectores (en Modo Ausente solo el 50% de los nanobots siguen recolectando)
    if (b.ownerId && !b.isDestroyed && b.energy > 0) {
      if (!b.crystalBridge) {
        b.crystalBridge = createInitialCrystalBridgeForBase(b.level, now);
      } else {
        b.crystalBridge = syncCrystalBridgeWithBaseLevel(b.crystalBridge, b.level, true, now);
      }
      if (b.crystalBridge && !b.crystalBridge.isDestroyed && b.crystalBridge.energy > 0) {
        const bridgeTick = simulateCrystalBridgeHarvestTick({
          bridge: b.crystalBridge,
          baseLevel: b.level,
          crystalNode: b.crystalNode,
          dtSec,
          nowMs: now,
          crystalYieldMultiplier: world.crystalYieldMultiplier || 1,
          isAwayModeActive: isBaseOwnerInAwayMode,
        });
        b.crystalBridge = bridgeTick.updatedBridge;
        if (bridgeTick.harvestedCrystals > 0) {
          b.crystalNode = bridgeTick.updatedCrystalNode;
          b.storedCrystals = Math.round(b.storedCrystals + bridgeTick.harvestedCrystals);
          if (owner) {
            owner.crystals = Math.round(owner.crystals + bridgeTick.harvestedCrystals);
          }
          worldDirty = true;
        }
      }
    } else if (!b.ownerId) {
      b.crystalBridge = null;
    }

    // En Modo Ausente todo lo demás (defensas, colas de naves, super armas) queda 100% inactivo como si no existiera
    if (isBaseOwnerInAwayMode) {
      continue;
    }

    // Sync defense maxEnergy with Base level (+10% Vida per Base/Defense level increase) and process defense level upgrades (30s..120s)
    for (const def of b.defenses) {
      if (def.upgradeCompletesAt && now >= def.upgradeCompletesAt) {
        def.level = Math.min(MAX_DEFENSE_LEVEL, def.upgradeTargetLevel || (def.level || 1) + 1);
        def.upgradeStartedAt = null;
        def.upgradeCompletesAt = null;
        def.upgradeTargetLevel = null;
        const upgradedStats = getDefenseStatsForBaseLevel(def.typeId, b.level, def.level);
        def.maxEnergy = upgradedStats.maxEnergy;
        def.energy = upgradedStats.maxEnergy;
        if (b.isAiFaction) worldDirty = true;
        else saveWorldToDisk(world);
      }
      const dStats = getDefenseStatsForBaseLevel(def.typeId, b.level, def.level || 1);
      if (def.maxEnergy !== dStats.maxEnergy) {
        const ratio = def.maxEnergy > 0 ? def.energy / def.maxEnergy : 1;
        def.maxEnergy = dStats.maxEnergy;
        def.energy = Number(Math.min(dStats.maxEnergy, Math.max(1, dStats.maxEnergy * ratio)).toFixed(2));
      }
      if (typeof def.aimAngleRad !== 'number' || !Number.isFinite(def.aimAngleRad)) {
        def.aimAngleRad = def.angleRad;
      }
    }

    // Procesar cola de construcción de Naves (Recolector 10s, Interceptor 15s, Caza Solar 20s, Fragata 25s, Destructor 30s, Cruser 35s)
    if (Array.isArray(b.shipBuildQueue) && b.shipBuildQueue.length > 0 && !b.isDestroyed) {
      const remainingQueue = [];
      for (const item of b.shipBuildQueue) {
        if (now >= item.completesAt) {
          const spec = SHIP_CATALOG[item.typeId];
          if (spec) {
            const ownerPlayer = world.players[item.ownerId];
            let myWarshipsCount = 0;
            let currentOrbitingWarships = 0;
            for (let si = 0; si < world.ships.length; si++) {
              const s = world.ships[si];
              if (s.ownerId === item.ownerId && s.energy > 0 && !SHIP_CATALOG[s.typeId].isHarvester) {
                myWarshipsCount++;
                if (s.order === 'orbit_base' || s.order === 'defend') {
                  currentOrbitingWarships++;
                }
              }
            }
            const canJoinBaseOrbit =
              spec.isHarvester || currentOrbitingWarships < MAX_BASE_ORBITING_WARSHIPS;

            const spawnAngle = Math.random() * Math.PI * 2;
            let spawnX = Math.round(b.x + Math.cos(spawnAngle) * 250);
            let spawnY = Math.round(b.y + Math.sin(spawnAngle) * 250);
            if (!canJoinBaseOrbit) {
              const extraIdx = Math.max(0, myWarshipsCount - MAX_BASE_ORBITING_WARSHIPS);
              const standbyPos = getBaseStandbySquadronPosition(
                b.x,
                b.y,
                b.crystalNode.x,
                b.crystalNode.y,
                extraIdx,
                item.typeId
              );
              spawnX = standbyPos.x;
              spawnY = standbyPos.y;
            }
            const newShip = createShipInstance({
              id: `${b.id}-ship-${now}-${Math.random().toString(36).slice(2, 5)}`,
              ownerId: item.ownerId,
              ownerName: ownerPlayer?.username || item.ownerName,
              baseId: b.id,
              zoneId: getBaseZoneId(b),
              typeId: item.typeId,
              level: 1,
              x: spawnX,
              y: spawnY,
              order: spec.isHarvester ? 'harvest' : canJoinBaseOrbit ? 'defend' : 'move',
              equippedPowers:
                spec.isCruiser && ownerPlayer ? [...ownerPlayer.unlockedCruiserPowers] : [],
            });
            if (!canJoinBaseOrbit) {
              newShip.targetX = spawnX;
              newShip.targetY = spawnY;
            }
            world.ships.push(newShip);
            if (b.isAiFaction) worldDirty = true;
            else saveWorldToDisk(world);
          }
        } else {
          remainingQueue.push(item);
        }
      }
      b.shipBuildQueue = remainingQueue;
    }

    // Procesar cola de construcción de Defensas (Cada arma de defensa: 12 segundos)
    if (Array.isArray(b.defenseBuildQueue) && b.defenseBuildQueue.length > 0 && !b.isDestroyed) {
      const remainingDefQueue = [];
      for (const defItem of b.defenseBuildQueue) {
        if (now >= defItem.completesAt) {
          const defStats = getDefenseStatsForBaseLevel(defItem.typeId, b.level);
          b.defenses.push({
            id: defItem.id,
            typeId: defItem.typeId,
            placement: defItem.placement,
            angleRad: defItem.angleRad,
            aimAngleRad: defItem.angleRad,
            distance: defItem.distance,
            energy: defStats.maxEnergy,
            maxEnergy: defStats.maxEnergy,
            lastFiredAt: 0,
          });
          if (b.isAiFaction) worldDirty = true;
          else saveWorldToDisk(world);
        } else {
          remainingDefQueue.push(defItem);
        }
      }
      b.defenseBuildQueue = remainingDefQueue;
    }
  }

  // Regla: Alrededor de la Base solo pueden estar orbitando máximo 5 naves, además de las recolectoras (Agrupado en O(N))
  const orbitingWarshipsByBaseId = new Map<string, ShipInstance[]>();
  for (let si = 0; si < world.ships.length; si++) {
    const s = world.ships[si];
    if (
      s.energy > 0 &&
      !s.isPirate &&
      !s.isTitanus &&
      !s.isBlessCarrier &&
      !s.isBless2Carrier &&
      !SHIP_CATALOG[s.typeId].isHarvester &&
      (s.order === 'orbit_base' || s.order === 'defend')
    ) {
      const list = orbitingWarshipsByBaseId.get(s.baseId);
      if (list) list.push(s);
      else orbitingWarshipsByBaseId.set(s.baseId, [s]);
    }
  }
  for (const b of world.bases) {
    const orbitingWarships = orbitingWarshipsByBaseId.get(b.id);
    if (orbitingWarships && orbitingWarships.length > MAX_BASE_ORBITING_WARSHIPS) {
      orbitingWarships.sort((s1, s2) => {
        if (s1.order === s2.order) return 0;
        return s1.order === 'orbit_base' ? -1 : 1;
      });
      for (let i = MAX_BASE_ORBITING_WARSHIPS; i < orbitingWarships.length; i++) {
        const extraShip = orbitingWarships[i];
        const standbyPos = getBaseStandbySquadronPosition(
          b.x,
          b.y,
          b.crystalNode.x,
          b.crystalNode.y,
          i - MAX_BASE_ORBITING_WARSHIPS,
          extraShip.typeId
        );
        extraShip.order = 'move';
        extraShip.isDisengagingMove = false;
        extraShip.targetX = standbyPos.x;
        extraShip.targetY = standbyPos.y;
        delete extraShip.patrolStartX;
        delete extraShip.patrolStartY;
      }
    }
  }

  // Agrupar bases y franjas por Zona (8 Zonas × 25 Bases completamente independientes)
  ensurePerZoneWorldMaps(world, now);
  const basesByZone = new Map<number, StarBaseInstance[]>();
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    basesByZone.set(z, []);
  }
  for (const b of world.bases) {
    const z = getBaseZoneId(b);
    b.zoneId = z;
    basesByZone.get(z)!.push(b);
  }
  const zoneBaseBandBounds = new Map<number, { minX: number; maxX: number; minY: number; maxY: number }>();
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const zBases = basesByZone.get(z) || [];
    const zb = getZoneBounds(z);
    const rawBand = getGalaxyBaseBandBounds(zBases, 1800);
    zoneBaseBandBounds.set(z, {
      minX: Math.max(zb.minX + 400, rawBand.minX),
      maxX: Math.min(zb.maxX - 400, rawBand.maxX),
      minY: Math.max(zb.minY + 400, rawBand.minY),
      maxY: Math.min(zb.maxY - 400, rawBand.maxY),
    });
  }

  // Filter out destroyed ships and emit synchronized explosion + ship-specific piece disintegration FX (2s)
  const destroyedShips = world.ships.filter((s) => s.energy <= 0);
  for (const dead of destroyedShips) {
    const deadZoneId = getShipZoneId(dead);
    if (dead.isTitanus) {
      const deadTState = getZoneTitanusState(deadZoneId);
      distributeTitanusLootToAttackers({
        totalCrystals: dead.cargoCrystals || 0,
        totalBlocks: dead.titanusStoredBlocks || 0,
        payoutRatio: TITANUS_DEFEAT_LOOT_PAYOUT_RATIO,
        reasonTitle: `¡SUPER NAVE ${TITANUS_SHIP_NAME} DERROTADA! (100% Botín Repartido)`,
        titanusX: dead.x,
        titanusY: dead.y,
        zoneId: deadZoneId,
      });
      deadTState.carriedOverCrystals = 0;
      deadTState.carriedOverBlocks = 0;
      deadTState.phase = 'cooldown';
      deadTState.cycleId = Math.max(1, deadTState.cycleId || 1);
      deadTState.lastCycleEndedAt = now;
      deadTState.lastCycleOutcome = 'destroyed';
      deadTState.nextSpawnLevel = getNextTitanusLevelAfterCycle(
        dead.level || deadTState.nextSpawnLevel || TITANUS_MIN_LEVEL,
        'destroyed'
      );
      deadTState.activeShipId = null;
      deadTState.activeSince = null;
      deadTState.superRays = [];
      deadTState.nextSphereStartAt =
        now + getTitanusRespawnDelayMs(deadTState.cycleId) - TITANUS_SPHERE_DURATION_MS;
      deadTState.lastEventMessage = `¡Super Nave ${TITANUS_SHIP_NAME} destruida! En su próxima aparición saldrá en Nivel ${deadTState.nextSpawnLevel}.`;
      worldDirty = true;
    } else if (dead.isPirate) {
      const deadPirateSchedule = getZonePirateSchedule(deadZoneId);
      const slot = deadPirateSchedule.find(
        (sl) => sl.slotIndex === dead.pirateSlotIndex || sl.activeShipId === dead.id
      );
      if (slot) {
        slot.activeShipId = null;
        slot.nextSpawnAt = getNextPirateRespawnTimestamp(now);
        slot.nextSpawnLevel = getNextPirateLevelAfterCycle(
          dead.level || slot.nextSpawnLevel || PIRATE_MIN_LEVEL,
          'destroyed'
        );
        worldDirty = true;
      }
    }
    const deadSpec = SHIP_CATALOG[dead.typeId];
    const deadBattleRoomId =
      dead.isTitanus || dead.isPirate || dead.isBlessCarrier || dead.isBless2Carrier
        ? null
        : battleRoomByPlayerId.get(dead.ownerId)?.id ?? null;
    pushCombatFX({
      type: dead.isTitanus ? 'base_destruction' : 'explosion',
      fromX: dead.x,
      fromY: dead.y,
      toX: dead.x,
      toY: dead.y,
      shipTypeId: dead.typeId,
      shooterAngle: dead.angle,
      battleRoomId: deadBattleRoomId,
      zoneId: deadZoneId,
      shooterSize: dead.isTitanus
        ? TITANUS_VISUAL_RADIUS
        : dead.isPirate
        ? PIRATE_SHIP_SIZE
        : deadSpec
        ? deadSpec.size
        : 24,
      color: dead.isTitanus
        ? '#38bdf8'
        : dead.isPirate
        ? '#cbd5e1'
        : deadSpec
        ? deadSpec.primaryColor
        : '#ff9f1c',
      secondaryColor: dead.isTitanus
        ? '#e2e8f0'
        : dead.isPirate
        ? '#92400e'
        : deadSpec
        ? deadSpec.secondaryColor
        : '#e2e8f0',
      damage: 0,
      evaded: false,
    });
  }
  world.ships = world.ships.filter((s) => s.energy > 0);

  // ==========================================================================
  // CICLO DE APARICIÓN INDEPENDIENTE DE TITANUS EN CADA UNA DE LAS 8 ZONAS
  // ==========================================================================
  const titanusActiveByZone = new Set<number>();
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const zoneBases = basesByZone.get(z) || [];
    const zBounds = getZoneBounds(z);
    const tState = getZoneTitanusState(z);
    if (typeof tState.cycleId !== 'number') {
      tState.cycleId = tState.phase === 'cooldown' ? 0 : 1;
    }
    if (
      typeof tState.nextSpawnLevel !== 'number' ||
      !Number.isFinite(tState.nextSpawnLevel) ||
      tState.nextSpawnLevel < TITANUS_MIN_LEVEL ||
      tState.nextSpawnLevel > TITANUS_MAX_LEVEL
    ) {
      tState.nextSpawnLevel = TITANUS_MIN_LEVEL;
    }
    const expectedMaxTitanusDelay = getTitanusRespawnDelayMs(tState.cycleId || 0);
    if (
      tState.phase === 'cooldown' &&
      tState.nextSphereStartAt > now + expectedMaxTitanusDelay
    ) {
      tState.nextSphereStartAt =
        now + Math.max(30_000, expectedMaxTitanusDelay - TITANUS_SPHERE_DURATION_MS);
      worldDirty = true;
    }
    if (tState.phase === 'active' && tState.activeShipId) {
      const aliveTitanus = world.ships.find(
        (s) => s.id === tState.activeShipId && s.energy > 0 && getShipZoneId(s) === z
      );
      if (!aliveTitanus) {
        tState.phase = 'cooldown';
        tState.cycleId = Math.max(1, tState.cycleId || 1);
        tState.lastCycleEndedAt = now;
        if (!tState.lastCycleOutcome) {
          tState.lastCycleOutcome = 'destroyed';
        }
        tState.activeShipId = null;
        tState.activeSince = null;
        tState.superRays = [];
        tState.nextSphereStartAt =
          now + getTitanusRespawnDelayMs(tState.cycleId) - TITANUS_SPHERE_DURATION_MS;
        worldDirty = true;
      }
    }
    if (tState.phase === 'cooldown' && now >= tState.nextSphereStartAt) {
      const spawnPos = findRandomTitanusSpawnPosition(zoneBases);
      const clampedSpawn = clampPointToZoneBounds(spawnPos.x, spawnPos.y, z, 1500);
      const upcomingLevel = tState.nextSpawnLevel || TITANUS_MIN_LEVEL;
      const upcomingStats = getTitanusStatsForLevel(upcomingLevel);
      tState.phase = 'sphere_warning';
      tState.cycleId = (tState.cycleId || 0) + 1;
      tState.lastCycleEndedAt = null;
      tState.lastCycleOutcome = null;
      tState.impactPointsByPlayer = {};
      tState.sphereX = clampedSpawn.x;
      tState.sphereY = clampedSpawn.y;
      tState.sphereStartedAt = now;
      tState.sphereEndsAt = now + TITANUS_SPHERE_DURATION_MS;
      tState.activeShipId = null;
      tState.superRays = [];
      tState.lastEventMessage = `¡Esfera de poder lumínico detectada en [${clampedSpawn.x}, ${clampedSpawn.y}] (Zona ${z})! ${TITANUS_SHIP_NAME} (Nivel ${upcomingStats.level}/${TITANUS_MAX_LEVEL}) está pronto a salir en 2 minutos.`;
      broadcastGlobalTitanusAlert(
        `¡ALERTA ZONA ${z}: ${TITANUS_SHIP_NAME.toUpperCase()} NV.${upcomingStats.level} ESTÁ PRONTO A SALIR (2 MIN)!`,
        `Se ha formado una Esfera de Poder Lumínico azul y blanco con destellos en las coordenadas [${clampedSpawn.x}, ${clampedSpawn.y}] de la Zona ${z} (a más de 5,000 u de toda base). En 2 minutos emergerá la Super Nave ${TITANUS_SHIP_NAME} en Nivel ${upcomingStats.level}/${TITANUS_MAX_LEVEL} (${upcomingStats.maxEnergy.toLocaleString()} Energía · Cañón Grande ${upcomingStats.bigCannonMaxEnergy.toLocaleString()} Energía). Cuando ${TITANUS_SHIP_NAME} salga, todas las bases y flotas de la Zona ${z} serán amigas y solo podrán atacar a ${TITANUS_SHIP_NAME}.`,
        clampedSpawn.x,
        clampedSpawn.y,
        z
      );
      worldDirty = true;
    } else if (
      tState.phase === 'sphere_warning' &&
      typeof tState.sphereEndsAt === 'number' &&
      now >= tState.sphereEndsAt
    ) {
      const initialAngle = Math.random() * Math.PI * 2;
      const spawnLevel = tState.nextSpawnLevel || TITANUS_MIN_LEVEL;
      const titanusShip = createTitanusShipInstance({
        x: tState.sphereX,
        y: tState.sphereY,
        angle: initialAngle,
        nowMs: now,
        level: spawnLevel,
        initialCrystals: tState.carriedOverCrystals || 0,
        initialBlocks: tState.carriedOverBlocks || 0,
        zoneId: z,
      });
      tState.carriedOverCrystals = 0;
      tState.carriedOverBlocks = 0;
      tState.superRays = [];
      tState.phase = 'active';
      tState.activeShipId = titanusShip.id;
      tState.activeSince = now;
      tState.sphereStartedAt = null;
      tState.sphereEndsAt = null;
      tState.lastEventMessage = `¡La Super Nave ${TITANUS_SHIP_NAME} (Nivel ${titanusShip.level}/${TITANUS_MAX_LEVEL}) ha emergido en Zona ${z}! Todas las bases de tu zona son amigas mientras ${TITANUS_SHIP_NAME} esté activa.`;
      world.ships.push(titanusShip);

      pushCombatFX({
        type: 'titanus_super_ray_flash',
        fromX: titanusShip.x,
        fromY: titanusShip.y,
        toX: titanusShip.x,
        toY: titanusShip.y,
        shooterAngle: titanusShip.angle,
        shooterSize: TITANUS_VISUAL_RADIUS,
        color: '#38bdf8',
        secondaryColor: '#ffffff',
        damage: 0,
        evaded: false,
        zoneId: z,
      });

      broadcastGlobalTitanusAlert(
        `¡SUPER NAVE ${TITANUS_SHIP_NAME.toUpperCase()} NV.${titanusShip.level} HA EMERGIDO EN ZONA ${z}! (TREGUA ACTIVA)`,
        `La Super Nave ${TITANUS_SHIP_NAME} (Nivel ${titanusShip.level}/${TITANUS_MAX_LEVEL}) ha salido de la Esfera de Poder en [${titanusShip.x}, ${titanusShip.y}] (Zona ${z}). Mientras ${TITANUS_SHIP_NAME} esté en tu zona, todas las bases y naves son amigas entre sí y solo pueden atacar a ${TITANUS_SHIP_NAME}. ¡Suma puntos de impacto para el reparto de Cristal y Block!`,
        titanusShip.x,
        titanusShip.y,
        z
      );
      worldDirty = true;
    }

    const activeTitanusShip =
      tState.phase === 'active'
        ? world.ships.find((s) => s.isTitanus && s.energy > 0 && getShipZoneId(s) === z) || null
        : null;
    if (activeTitanusShip) {
      titanusActiveByZone.add(z);
    }

    // SIMULACIÓN DEL SUPER RAYO DE PLASMA AZUL CON BLANCO DEL CAÑÓN GRANDE DE TITANUS EN ESTA ZONA
    if (Array.isArray(tState.superRays) && tState.superRays.length > 0) {
      const remainingRays = [];
      for (const ray of tState.superRays) {
        const rayRadius = ray.radius || TITANUS_SUPER_RAY_RADIUS;
        const rayTitanusLevel =
          ray.titanusLevel || activeTitanusShip?.level || tState.nextSpawnLevel || TITANUS_MIN_LEVEL;
        if (!ray.firstBaseImpactAt) {
          for (const b of zoneBases) {
            if (b.isDestroyed || b.energy <= 0) continue;
            if (warModeActive && battleRoomByBaseId.has(b.id)) continue;
            if (Math.hypot(b.x - ray.x, b.y - ray.y) <= rayRadius + STAR_BASE_OUTER_RADIUS * 0.65) {
              ray.firstBaseImpactAt = now;
              break;
            }
          }
        }
        const elapsedMs = Math.max(0, now - ray.spawnedAt);
        const firstBaseHitElapsedMs =
          typeof ray.firstBaseImpactAt === 'number' && ray.firstBaseImpactAt > 0
            ? Math.max(0, now - ray.firstBaseImpactAt)
            : null;
        const currentSpeed =
          getTitanusSuperRaySpeedAtElapsedMs(elapsedMs, firstBaseHitElapsedMs) *
          world.combatSpeedMultiplier;
        const stepDist = currentSpeed * dtSec;
        ray.x += Math.cos(ray.angle) * stepDist;
        ray.y += Math.sin(ray.angle) * stepDist;
        ray.distanceTraveled += stepDist;
        if (!ray.hitEntityLastTickAt) ray.hitEntityLastTickAt = {};

        // Si el rayo sale de los límites de su zona se disipa para respetar la frontera
        if (
          ray.x < zBounds.minX - 600 ||
          ray.x > zBounds.maxX + 600 ||
          ray.y < zBounds.minY - 600 ||
          ray.y > zBounds.maxY + 600
        ) {
          continue;
        }

        // Impacta naves de ESTA ZONA a su paso (excluye canales aislados de Sala de Batalla en Modo Guerra)
        for (const s of world.ships) {
          if (s.isTitanus || s.energy <= 0 || getShipZoneId(s) !== z) continue;
          if (warModeActive && battleRoomByPlayerId.has(s.ownerId)) continue;
          if (isOwnerUnderAwayMode(s.ownerId, now)) continue;
          const distToRayCore = Math.hypot(s.x - ray.x, s.y - ray.y);
          if (s.isBlessCarrier || s.isBless2Carrier) {
            const shieldVisualRad = s.isBless2Carrier
              ? BLESS2_SHIP_VISUAL_RADIUS
              : BLESS_SHIP_VISUAL_RADIUS;
            if (distToRayCore <= rayRadius + shieldVisualRad) {
              s.blessShieldFlashUntil = now + 950;
            }
            continue;
          }
          if (s.blessProtectedTransit) {
            continue;
          }
          if (distToRayCore <= rayRadius) {
            const lastHit = ray.hitEntityLastTickAt[s.id] || 0;
            if (now - lastHit >= 380) {
              ray.hitEntityLastTickAt[s.id] = now;
              const impactPower = calculateTitanusSuperRayPowerAtDistance(
                distToRayCore,
                rayRadius,
                rayTitanusLevel
              );
              const { didHit, netDamage } = resolveCombatHitAndDamage({
                attackerPower: impactPower,
                attackerAccuracy: TITANUS_ACCURACY,
                defenderPower: s.power,
                defenderEvasion: s.evasion,
              });
              if (didHit) {
                s.energy = Math.max(0, Number((s.energy - netDamage).toFixed(2)));
                s.lastUnderFireAt = now;
              }
            }
          }
        }

        // Impacta bases y defensas de ESTA ZONA a su paso (excluye canales aislados de Sala de Batalla en Modo Guerra)
        for (const b of zoneBases) {
          if (b.isDestroyed || b.energy <= 0) continue;
          if (warModeActive && battleRoomByBaseId.has(b.id)) continue;
          if (isOwnerUnderAwayMode(b.ownerId, now)) continue;
          const distBaseToCore = Math.hypot(b.x - ray.x, b.y - ray.y);
          if (distBaseToCore <= rayRadius + STAR_BASE_OUTER_RADIUS * 0.65) {
            if (!ray.firstBaseImpactAt) {
              ray.firstBaseImpactAt = now;
            }
            const lastBaseHit = ray.hitEntityLastTickAt[b.id] || 0;
            if (now - lastBaseHit >= 480) {
              ray.hitEntityLastTickAt[b.id] = now;
              const coreDist = Math.min(rayRadius, Math.max(0, distBaseToCore));
              const impactPower = calculateTitanusSuperRayPowerAtDistance(
                coreDist,
                rayRadius,
                rayTitanusLevel
              );
              if (activeTitanusShip) {
                const appliedDmg = inflictTitanusAttackOnBase(activeTitanusShip, b, impactPower);
                pushCombatFX({
                  type: 'titanus_super_ray_flash',
                  fromX: ray.x,
                  fromY: ray.y,
                  toX: b.x,
                  toY: b.y,
                  targetBaseId: b.id,
                  color: '#38bdf8',
                  secondaryColor: '#ffffff',
                  damage: appliedDmg,
                  evaded: false,
                  zoneId: z,
                });
              }
            }
          }
          for (const def of b.defenses) {
            if (def.energy <= 0) continue;
            const defDist = Math.max(
              MIN_FREE_DEFENSE_RADIUS,
              def.distance || (def.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS)
            );
            const dx = b.x + Math.cos(def.angleRad) * defDist;
            const dy = b.y + Math.sin(def.angleRad) * defDist;
            const dDef = Math.hypot(dx - ray.x, dy - ray.y);
            if (dDef <= rayRadius) {
              const lastDefHit = ray.hitEntityLastTickAt[def.id] || 0;
              if (now - lastDefHit >= 420) {
                ray.hitEntityLastTickAt[def.id] = now;
                const impactPower = calculateTitanusSuperRayPowerAtDistance(
                  dDef,
                  rayRadius,
                  rayTitanusLevel
                );
                const defStats = getDefenseStatsForBaseLevel(def.typeId, b.level);
                const rawDmg = getDamageInflictedByPower(impactPower);
                const red = getDamageReductionByPower(defStats.power);
                const netDmg = Math.max(0.5, Number((rawDmg - red).toFixed(2)));
                def.energy = Math.max(0, Number((def.energy - netDmg).toFixed(2)));
                if (def.energy <= 0) {
                  const defSpec = DEFENSE_CATALOG[def.typeId];
                  pushCombatFX({
                    type: 'defense_destruction',
                    fromX: dx,
                    fromY: dy,
                    toX: dx,
                    toY: dy,
                    defenseTypeId: def.typeId,
                    shooterAngle: def.angleRad,
                    shooterSize: getDefenseSpacingRadius(def.typeId),
                    color: defSpec.color,
                    secondaryColor: '#e2e8f0',
                    damage: netDmg,
                    evaded: false,
                    zoneId: z,
                  });
                }
              }
            }
          }
          b.defenses = b.defenses.filter((d) => d.energy > 0);
        }

        if (ray.distanceTraveled < TITANUS_SUPER_RAY_MAX_DISTANCE) {
          remainingRays.push(ray);
        }
      }
      tState.superRays = remainingRays;
    }
  }

  // ==========================================================================
  // CRONOGRAMA INDEPENDIENTE DE LAS 10 NAVES PIRATAS EN CADA UNA DE LAS 8 ZONAS
  // ==========================================================================
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const zoneBases = basesByZone.get(z) || [];
    const zonePirateSchedule = getZonePirateSchedule(z);
    const maxPirateCount = getEffectivePirateMaxCount();
    const pirateIntervalMs = getEffectivePirateIntervalMs();
    for (const slot of zonePirateSchedule) {
      if (typeof slot.nextSpawnLevel !== 'number' || !Number.isFinite(slot.nextSpawnLevel)) {
        slot.nextSpawnLevel = PIRATE_MIN_LEVEL;
      }
      if (slot.slotIndex >= maxPirateCount) {
        if (slot.activeShipId) {
          world.ships = world.ships.filter((s) => s.id !== slot.activeShipId);
          slot.activeShipId = null;
          worldDirty = true;
        }
        continue;
      }
      if (!slot.activeShipId && slot.nextSpawnAt > now + pirateIntervalMs) {
        slot.nextSpawnAt = now + pirateIntervalMs;
        worldDirty = true;
      }
      if (slot.activeShipId) {
        const stillAlive = world.ships.some(
          (s) => s.id === slot.activeShipId && s.energy > 0 && getShipZoneId(s) === z
        );
        if (!stillAlive) {
          slot.activeShipId = null;
          slot.nextSpawnAt = getNextPirateRespawnTimestamp(now);
          slot.nextSpawnLevel = getNextPirateLevelAfterCycle(
            slot.nextSpawnLevel || PIRATE_MIN_LEVEL,
            'destroyed'
          );
          worldDirty = true;
        }
      }
      if (!slot.activeShipId && now >= slot.nextSpawnAt) {
        const spawnPos = findRandomPirateSpawnPosition(zoneBases);
        const clamped = clampPointToZoneBounds(spawnPos.x, spawnPos.y, z, 1200);
        const pirateShip = createPirateShipInstance({
          slotIndex: slot.slotIndex,
          x: clamped.x,
          y: clamped.y,
          angle: spawnPos.angle,
          nowMs: now,
          level: slot.nextSpawnLevel || PIRATE_MIN_LEVEL,
          zoneId: z,
        });
        world.ships.push(pirateShip);
        slot.activeShipId = pirateShip.id;
        worldDirty = true;
      }
    }
  }

  // ==========================================================================
  // NAVE DE INTERCAMBIOS "BLESS" INDEPENDIENTE POR CADA UNA DE LAS 8 ZONAS
  // ==========================================================================
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const zoneBases = basesByZone.get(z) || [];
    const zBounds = getZoneBounds(z);
    const bState = getZoneBlessState(z);
    if (!Array.isArray(bState.inRangeRevealedPlayerIds)) {
      bState.inRangeRevealedPlayerIds = [...(bState.alertedPlayerIds || [])];
    }
    if (!bState.exchangesByPlayer || typeof bState.exchangesByPlayer !== 'object') {
      bState.exchangesByPlayer = {};
    }

    const getEffectiveBlessDistanceToPlayerBase = (
      b: StarBaseInstance,
      blessX: number,
      blessY: number
    ): number => {
      let dist = Math.hypot(b.x - blessX, b.y - blessY);
      if (world.warModeConfig?.enabled && b.ownerId) {
        const room = findPlayerActiveWarModeBattleRoom(b.ownerId, world.activeBattleRooms);
        const part = room?.participants.find((p) => p.playerId === b.ownerId);
        if (part) {
          const homeDist = Math.hypot(part.savedHomeX - blessX, part.savedHomeY - blessY);
          dist = Math.min(dist, homeDist);
        }
      }
      return dist;
    };

    const markPlayersInRangeOfBless = (blessX: number, blessY: number) => {
      for (const b of zoneBases) {
        if (!b.ownerId || b.ownerId.startsWith('faction-') || b.isDestroyed) continue;
        const dist = getEffectiveBlessDistanceToPlayerBase(b, blessX, blessY);
        const inBattleRoom = Boolean(
          world.warModeConfig?.enabled &&
            findPlayerActiveWarModeBattleRoom(b.ownerId, world.activeBattleRooms)
        );
        if (
          (dist <= BLESS_ALERT_RANGE || inBattleRoom) &&
          !bState.inRangeRevealedPlayerIds!.includes(b.ownerId)
        ) {
          bState.inRangeRevealedPlayerIds!.push(b.ownerId);
          worldDirty = true;
        }
      }
    };

    const emitBlessProximityAlertsForRange = (
      blessX: number,
      blessY: number,
      stopNum: number,
      unitIdx: number
    ) => {
      markPlayersInRangeOfBless(blessX, blessY);
      for (const b of zoneBases) {
        if (!b.ownerId || b.ownerId.startsWith('faction-') || b.isDestroyed) continue;
        const dist = getEffectiveBlessDistanceToPlayerBase(b, blessX, blessY);
        if (dist <= BLESS_ALERT_RANGE && !bState.alertedPlayerIds.includes(b.ownerId)) {
          bState.alertedPlayerIds.push(b.ownerId);
          pushGalaxyMessage({
            recipientId: b.ownerId,
            senderId: BLESS_FACTION_OWNER_ID,
            senderName: `Nave de Intercambios ${BLESS_SHIP_NAME} #${unitIdx + 1}`,
            subject: `¡NAVE DE INTERCAMBIOS ${BLESS_SHIP_NAME.toUpperCase()} EN TU RANGO (${Math.round(dist).toLocaleString()} U · PARADA ${stopNum}/${BLESS_TOTAL_STOPS})!`,
            body: `La Nave Transportadora de Intercambios "${BLESS_SHIP_NAME}" (#${unitIdx + 1} de 3 · Zona ${z}) se ha detenido en [${Math.round(blessX)}, ${Math.round(blessY)}] a ${Math.round(dist).toLocaleString()} u de tu Base Estelar ${b.name} (Parada ${stopNum} de ${BLESS_TOTAL_STOPS} · Espera 1 minuto). Mientras esté detenida puedes darle click para intercambiar 50, 150 o 350 de Cristal por Defensas y Naves Nivel 1 del Hangar de Flotas.`,
            category: 'bless_alert',
            urgent: true,
            read: false,
            alertDismissed: false,
            relatedBaseId: b.id,
            relatedBaseName: `Parada #${stopNum} · [${Math.round(blessX)}, ${Math.round(blessY)}]`,
            relatedBaseX: Math.round(blessX),
            relatedBaseY: Math.round(blessY),
          });
        }
      }
    };

    const activeBlessShipForDeliveries =
      world.ships.find((s) => s.isBlessCarrier && getShipZoneId(s) === z && s.id === bState.activeShipId) ||
      world.ships.find((s) => s.isBlessCarrier && getShipZoneId(s) === z) ||
      null;

    if (bState.pendingDispatches.length > 0) {
      const remainingDispatches = [];
      for (const disp of bState.pendingDispatches) {
        if (now >= disp.dispatchAt) {
          const buyerBase = baseById.get(disp.targetBaseId);
          const buyerPlayer = world.players[disp.buyerPlayerId];
          const originX = activeBlessShipForDeliveries?.x ?? disp.blessShipX ?? zBounds.centerX;
          const originY = activeBlessShipForDeliveries?.y ?? disp.blessShipY ?? zBounds.centerY;
          if (buyerBase && !buyerBase.isDestroyed && getBaseZoneId(buyerBase) === z) {
            if (disp.reward.kind === 'defense' && disp.reward.defenseTypeId) {
              const outAng = Math.atan2(buyerBase.y - originY, buyerBase.x - originX);
              bState.couriers.push({
                id: `bless-courier-z${z}-${now}-${Math.random().toString(36).slice(2, 6)}`,
                blessShipId: activeBlessShipForDeliveries?.id || disp.blessShipId,
                buyerPlayerId: disp.buyerPlayerId,
                buyerPlayerName: disp.buyerPlayerName,
                targetBaseId: buyerBase.id,
                defenseTypeId: disp.reward.defenseTypeId,
                phase: 'outbound',
                x: originX,
                y: originY,
                angle: outAng,
                speed: BLESS_COURIER_OUTBOUND_SPEED,
                spawnedAt: now,
              });
            } else if (disp.reward.kind === 'ship' && disp.reward.shipTypeId) {
              const buyerShipsNow = world.ships.filter(
                (s) =>
                  s.ownerId === disp.buyerPlayerId &&
                  s.energy > 0 &&
                  !s.isPirate &&
                  !s.isTitanus &&
                  !s.isBlessCarrier &&
                  !s.isBless2Carrier
              );
              const isRewardHarvester = Boolean(SHIP_CATALOG[disp.reward.shipTypeId]?.isHarvester);
              const currentHarvestersCount = buyerShipsNow.filter(
                (s) => SHIP_CATALOG[s.typeId]?.isHarvester
              ).length;
              const currentWarshipsCount = buyerShipsNow.filter(
                (s) => !SHIP_CATALOG[s.typeId]?.isHarvester
              ).length;
              const overCapCheck = canAcquireUnitWithOverCapacityLimit({
                kind: 'ship',
                shipTypeId: disp.reward.shipTypeId,
                isHarvester: isRewardHarvester,
                baseLevel: buyerBase.level,
                currentWarships: currentWarshipsCount,
                currentHarvesters: currentHarvestersCount,
              });
              if (overCapCheck.allowed) {
                const approachAng = Math.atan2(originY - buyerBase.y, originX - buyerBase.x);
                const stopRadiusFromCenter =
                  STAR_BASE_OUTER_RADIUS + BLESS_SHIP_DELIVERY_STOP_DISTANCE;
                const destX = Math.round(buyerBase.x + Math.cos(approachAng) * stopRadiusFromCenter);
                const destY = Math.round(buyerBase.y + Math.sin(approachAng) * stopRadiusFromCenter);
                const deliveredShip = createShipInstance({
                  id: `${buyerBase.id}-bless-ship-${now}-${Math.random().toString(36).slice(2, 6)}`,
                  ownerId: disp.buyerPlayerId,
                  ownerName: buyerPlayer?.username || disp.buyerPlayerName,
                  baseId: buyerBase.id,
                  zoneId: z,
                  typeId: disp.reward.shipTypeId,
                  level: 1,
                  x: originX,
                  y: originY,
                  order: 'move',
                });
                deliveredShip.targetX = destX;
                deliveredShip.targetY = destY;
                deliveredShip.angle = Math.atan2(destY - originY, destX - originX);
                deliveredShip.vx = Math.cos(deliveredShip.angle) * deliveredShip.speed;
                deliveredShip.vy = Math.sin(deliveredShip.angle) * deliveredShip.speed;
                deliveredShip.blessProtectedTransit = true;
                deliveredShip.blessDeliveryBaseId = buyerBase.id;
                world.ships.push(deliveredShip);
              }
            }
            worldDirty = true;
          }
        } else {
          remainingDispatches.push(disp);
        }
      }
      bState.pendingDispatches = remainingDispatches;
    }

    if (bState.couriers.length > 0) {
      const remainingCouriers = [];
      for (const courier of bState.couriers) {
        if (courier.phase === 'outbound') {
          const targetBase = baseById.get(courier.targetBaseId);
          if (!targetBase || targetBase.isDestroyed) {
            if (activeBlessShipForDeliveries) {
              courier.phase = 'returning';
              courier.speed = BLESS_COURIER_RETURN_SPEED;
              remainingCouriers.push(courier);
            }
            continue;
          }
          const dx = targetBase.x - courier.x;
          const dy = targetBase.y - courier.y;
          const dist = Math.hypot(dx, dy);
          const step = BLESS_COURIER_OUTBOUND_SPEED * world.combatSpeedMultiplier * dtSec;
          courier.speed = BLESS_COURIER_OUTBOUND_SPEED;
          courier.angle = Math.atan2(dy, dx);
          if (dist <= Math.max(72, step + 18)) {
            const caps = getBaseCapacities(targetBase.level);
            const defOverCapCheck = canAcquireUnitWithOverCapacityLimit({
              kind: 'defense',
              baseLevel: targetBase.level,
              currentDefenses: targetBase.defenses.length,
            });
            if (!defOverCapCheck.allowed) {
              if (activeBlessShipForDeliveries) {
                courier.phase = 'returning';
                courier.speed = BLESS_COURIER_RETURN_SPEED;
                remainingCouriers.push(courier);
              }
              worldDirty = true;
              continue;
            }
            const defSpec = DEFENSE_CATALOG[courier.defenseTypeId];
            const desiredDist =
              defSpec.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS + 40;
            const desiredAng = activeBlessShipForDeliveries
              ? Math.atan2(
                  activeBlessShipForDeliveries.y - targetBase.y,
                  activeBlessShipForDeliveries.x - targetBase.x
                )
              : courier.angle + Math.PI;
            const resolved = resolveNonOverlappingDefensePolar({
              typeId: courier.defenseTypeId,
              desiredAngleRad: desiredAng,
              desiredDistance: desiredDist,
              maxDefenseRadius: caps.maxDefenseRadius,
              existingDefenses: targetBase.defenses,
            });
            const lv1Stats = getDefenseStatsForBaseLevel(
              courier.defenseTypeId,
              targetBase.level
            );
            targetBase.defenses.push({
              id: `${targetBase.id}-bless-def-${now}-${Math.random().toString(36).slice(2, 6)}`,
              typeId: courier.defenseTypeId,
              placement: resolved.distance <= 115 ? 'attached' : 'perimeter',
              angleRad: resolved.angleRad,
              aimAngleRad: resolved.angleRad,
              distance: resolved.distance,
              energy: lv1Stats.maxEnergy,
              maxEnergy: lv1Stats.maxEnergy,
              lastFiredAt: 0,
            });
            worldDirty = true;
            if (activeBlessShipForDeliveries) {
              courier.phase = 'returning';
              courier.speed = BLESS_COURIER_RETURN_SPEED;
              courier.angle = Math.atan2(
                activeBlessShipForDeliveries.y - courier.y,
                activeBlessShipForDeliveries.x - courier.x
              );
              remainingCouriers.push(courier);
            }
          } else {
            courier.x += (dx / dist) * step;
            courier.y += (dy / dist) * step;
            remainingCouriers.push(courier);
          }
        } else {
          if (activeBlessShipForDeliveries) {
            const dx = activeBlessShipForDeliveries.x - courier.x;
            const dy = activeBlessShipForDeliveries.y - courier.y;
            const dist = Math.hypot(dx, dy);
            const step = BLESS_COURIER_RETURN_SPEED * world.combatSpeedMultiplier * dtSec;
            courier.speed = BLESS_COURIER_RETURN_SPEED;
            courier.angle = Math.atan2(dy, dx);
            if (dist > Math.max(85, step + 15)) {
              courier.x += (dx / dist) * step;
              courier.y += (dy / dist) * step;
              remainingCouriers.push(courier);
            }
          }
        }
      }
      bState.couriers = remainingCouriers;
    }

    if (bState.phase === 'cooldown') {
      world.ships = world.ships.filter((s) => !(s.isBlessCarrier && getShipZoneId(s) === z));
      bState.couriers = bState.couriers.filter((c) => c.phase === 'outbound');
      const expectedBlessDelay = getBlessCooldownForNextUnitMs(bState.currentUnitIndex);
      if (bState.nextSpawnAt > now + expectedBlessDelay) {
        bState.nextSpawnAt = now + expectedBlessDelay;
        worldDirty = true;
      }
      if (now >= bState.nextSpawnAt) {
        const spawnPos = findRandomBlessSpawnPosition(
          zoneBases,
          bState.recentCycleSpawnPoints
        );
        const clamped = clampPointToZoneBounds(spawnPos.x, spawnPos.y, z, 1600);
        bState.recentCycleSpawnPoints.push({ x: clamped.x, y: clamped.y });
        const blessShip = createBlessCarrierShipInstance({
          unitIndex: bState.currentUnitIndex,
          x: clamped.x,
          y: clamped.y,
          angle: spawnPos.angle,
          nowMs: now,
          zoneId: z,
        });
        world.ships = world.ships.filter((s) => !(s.isBlessCarrier && getShipZoneId(s) === z));
        world.ships.push(blessShip);

        bState.phase = 'stopped';
        bState.activeShipId = blessShip.id;
        bState.currentStop = 1;
        bState.phaseStartedAt = now;
        bState.phaseEndsAt = now + getEffectiveBlessStopWaitDurationMs();
        bState.alertedPlayerIds = [];
        bState.inRangeRevealedPlayerIds = [];
        bState.exchangesByPlayer = {};

        emitBlessProximityAlertsForRange(
          blessShip.x,
          blessShip.y,
          1,
          bState.currentUnitIndex
        );
        worldDirty = true;
      }
    } else {
      const activeBlessShip = activeBlessShipForDeliveries;

      if (!activeBlessShip) {
        const fallbackCooldownMs = getBlessCooldownForNextUnitMs(bState.currentUnitIndex);
        bState.phase = 'cooldown';
        bState.activeShipId = null;
        bState.currentStop = 0;
        bState.phaseStartedAt = now;
        bState.phaseEndsAt = now + fallbackCooldownMs;
        bState.nextSpawnAt = now + fallbackCooldownMs;
        bState.alertedPlayerIds = [];
        bState.inRangeRevealedPlayerIds = [];
        bState.exchangesByPlayer = {};
        bState.couriers = bState.couriers.filter((c) => c.phase === 'outbound');
        worldDirty = true;
      } else {
        activeBlessShip.energy = 999999;
        activeBlessShip.maxEnergy = 999999;

        markPlayersInRangeOfBless(activeBlessShip.x, activeBlessShip.y);

        for (const fx of world.recentCombatFX) {
          if (now - fx.timestamp > 450) continue;
          if (typeof fx.zoneId === 'number' && fx.zoneId !== z) continue;
          const dToShotEnd = Math.hypot(fx.toX - activeBlessShip.x, fx.toY - activeBlessShip.y);
          if (dToShotEnd <= BLESS_SHIP_VISUAL_RADIUS + 150) {
            activeBlessShip.blessShieldFlashUntil = now + 900;
            break;
          }
        }

        if (bState.phase === 'stopped') {
          activeBlessShip.vx = 0;
          activeBlessShip.vy = 0;
          activeBlessShip.speed = 0;
          activeBlessShip.blessPhase = 'stopped';
          activeBlessShip.blessCurrentStop = bState.currentStop;
          activeBlessShip.blessPhaseStartedAt = bState.phaseStartedAt ?? now;
          activeBlessShip.blessPhaseEndsAt = bState.phaseEndsAt ?? now + getEffectiveBlessStopWaitDurationMs();

          emitBlessProximityAlertsForRange(
            activeBlessShip.x,
            activeBlessShip.y,
            bState.currentStop,
            bState.currentUnitIndex
          );

          if (bState.phaseEndsAt && now >= bState.phaseEndsAt) {
            if (bState.currentStop < BLESS_TOTAL_STOPS) {
              const nextDest = decideBlessNextStopDestination({
                currentX: activeBlessShip.x,
                currentY: activeBlessShip.y,
                currentAngle: activeBlessShip.angle,
                bases: zoneBases,
              });
              const clampedDest = clampPointToZoneBounds(nextDest.targetX, nextDest.targetY, z, 1600);
              activeBlessShip.targetX = clampedDest.x;
              activeBlessShip.targetY = clampedDest.y;
              activeBlessShip.angle = Math.atan2(
                clampedDest.y - activeBlessShip.y,
                clampedDest.x - activeBlessShip.x
              );
              bState.phase = 'traveling';
              bState.phaseStartedAt = now;
              bState.phaseEndsAt = now + getEffectiveBlessTravelBetweenStopsMs();
              activeBlessShip.blessPhase = 'traveling';
              activeBlessShip.blessPhaseStartedAt = now;
              activeBlessShip.blessPhaseEndsAt = bState.phaseEndsAt;
              worldDirty = true;
            } else {
              activeBlessShip.angle = Math.random() * Math.PI * 2;
              bState.phase = 'departing';
              bState.phaseStartedAt = now;
              bState.phaseEndsAt = now + BLESS_DEPART_DURATION_MS;
              activeBlessShip.blessPhase = 'departing';
              activeBlessShip.blessPhaseStartedAt = now;
              activeBlessShip.blessPhaseEndsAt = bState.phaseEndsAt;
              worldDirty = true;
            }
          }
        } else if (bState.phase === 'traveling') {
          activeBlessShip.speed = BLESS_TRAVEL_SPEED;
          activeBlessShip.blessPhase = 'traveling';
          activeBlessShip.blessCurrentStop = bState.currentStop;
          activeBlessShip.blessPhaseStartedAt = bState.phaseStartedAt ?? now;
          activeBlessShip.blessPhaseEndsAt = bState.phaseEndsAt ?? now;

          if (activeBlessShip.targetX !== null && activeBlessShip.targetY !== null) {
            const desiredAng = Math.atan2(
              activeBlessShip.targetY - activeBlessShip.y,
              activeBlessShip.targetX - activeBlessShip.x
            );
            activeBlessShip.angle = lerpAngle(activeBlessShip.angle, desiredAng, 0.18);
          }
          const travelSpd = BLESS_TRAVEL_SPEED * world.combatSpeedMultiplier;
          activeBlessShip.vx = Math.cos(activeBlessShip.angle) * travelSpd;
          activeBlessShip.vy = Math.sin(activeBlessShip.angle) * travelSpd;
          const nextClamped = clampPointToZoneBounds(
            activeBlessShip.x + activeBlessShip.vx * dtSec,
            activeBlessShip.y + activeBlessShip.vy * dtSec,
            z,
            1600
          );
          activeBlessShip.x = nextClamped.x;
          activeBlessShip.y = nextClamped.y;

          if (bState.phaseEndsAt && now >= bState.phaseEndsAt) {
            bState.currentStop = Math.min(BLESS_TOTAL_STOPS, bState.currentStop + 1);
            bState.phase = 'stopped';
            bState.phaseStartedAt = now;
            bState.phaseEndsAt = now + getEffectiveBlessStopWaitDurationMs();
            activeBlessShip.vx = 0;
            activeBlessShip.vy = 0;
            activeBlessShip.speed = 0;
            activeBlessShip.blessPhase = 'stopped';
            activeBlessShip.blessCurrentStop = bState.currentStop;
            activeBlessShip.blessPhaseStartedAt = now;
            activeBlessShip.blessPhaseEndsAt = bState.phaseEndsAt;

            emitBlessProximityAlertsForRange(
              activeBlessShip.x,
              activeBlessShip.y,
              bState.currentStop,
              bState.currentUnitIndex
            );
            worldDirty = true;
          }
        } else if (bState.phase === 'departing') {
          activeBlessShip.speed = BLESS_DEPART_SPEED;
          activeBlessShip.blessPhase = 'departing';
          activeBlessShip.blessCurrentStop = bState.currentStop;
          activeBlessShip.blessPhaseStartedAt = bState.phaseStartedAt ?? now;
          activeBlessShip.blessPhaseEndsAt = bState.phaseEndsAt ?? now;

          const departSpd = BLESS_DEPART_SPEED * world.combatSpeedMultiplier;
          activeBlessShip.vx = Math.cos(activeBlessShip.angle) * departSpd;
          activeBlessShip.vy = Math.sin(activeBlessShip.angle) * departSpd;
          activeBlessShip.x += activeBlessShip.vx * dtSec;
          activeBlessShip.y += activeBlessShip.vy * dtSec;

          if (bState.phaseEndsAt && now >= bState.phaseEndsAt) {
            world.ships = world.ships.filter(
              (s) => s.id !== activeBlessShip.id && !(s.isBlessCarrier && getShipZoneId(s) === z)
            );
            bState.couriers = bState.couriers.filter((c) => c.phase === 'outbound');
            const fleetCount = getEffectiveBlessFleetCount();
            const nextUnit = (bState.currentUnitIndex + 1) % fleetCount;
            if (nextUnit === 0) {
              bState.recentCycleSpawnPoints = [];
              bState.cycleCount = (bState.cycleCount || 0) + 1;
            }
            const nextCooldownMs = getBlessCooldownForNextUnitMs(nextUnit);
            bState.currentUnitIndex = nextUnit;
            bState.phase = 'cooldown';
            bState.activeShipId = null;
            bState.currentStop = 0;
            bState.phaseStartedAt = now;
            bState.phaseEndsAt = now + nextCooldownMs;
            bState.nextSpawnAt = now + nextCooldownMs;
            bState.alertedPlayerIds = [];
            bState.inRangeRevealedPlayerIds = [];
            bState.exchangesByPlayer = {};
            worldDirty = true;
          }
        }
      }
    }
  }

  // ==========================================================================
  // NAVE DE RECOMPENSAS DEL RANKING "BLESS 2" INDEPENDIENTE POR CADA ZONA
  // Premia a los primeros 7 lugares del Ranking de CADA ZONA de forma independiente.
  // ==========================================================================
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const zoneBases = basesByZone.get(z) || [];
    const b2State = getZoneBless2State(z);
    if (!Array.isArray(b2State.couriers)) {
      b2State.couriers = [];
    }
    if (!Array.isArray(b2State.alertedPlayerIds)) {
      b2State.alertedPlayerIds = [];
    }
    if (!b2State.dispatchesByPlayer || typeof b2State.dispatchesByPlayer !== 'object') {
      b2State.dispatchesByPlayer = {};
    }

    if (b2State.phase === 'cooldown') {
      const expectedBless2Delay = getBless2CooldownForNextAppearanceMs(b2State.cycleCount || 0);
      if (b2State.nextSpawnAt > now + expectedBless2Delay) {
        b2State.nextSpawnAt = now + expectedBless2Delay;
        worldDirty = true;
      }
      if (now >= b2State.nextSpawnAt) {
        world.ships = world.ships.filter((s) => !(s.isBless2Carrier && getShipZoneId(s) === z));
        const spawnPos = findRandomBlessSpawnPosition(zoneBases);
        const clamped = clampPointToZoneBounds(spawnPos.x, spawnPos.y, z, 1600);
        const bless2Ship = createBless2CarrierShipInstance({
          x: clamped.x,
          y: clamped.y,
          angle: spawnPos.angle,
          nowMs: now,
          zoneId: z,
        });
        world.ships.push(bless2Ship);

        // Ranking exclusivo de la Zona z para repartir los premios Bless 2 a los Top 7 de esta zona
        const rankingSnapshot = buildGalaxyPlayerRankings({
          players: world.players,
          bases: world.bases,
          ships: world.ships,
          zoneIdFilter: z,
        });
        const dispatchPlan = calculateBless2RankingRewardDispatches(rankingSnapshot);

        b2State.phase = 'delivering';
        b2State.activeShipId = bless2Ship.id;
        b2State.spawnedAt = now;
        b2State.shipX = bless2Ship.x;
        b2State.shipY = bless2Ship.y;
        b2State.cycleCount = (b2State.cycleCount || 0) + 1;
        b2State.couriers = [];
        b2State.alertedPlayerIds = [];
        b2State.dispatchesByPlayer = { ...dispatchPlan.dispatchesByPlayer };

        for (const plan of dispatchPlan.orderedDispatches) {
          const winnerPlayer = world.players[plan.playerId];
          const targetBase =
            zoneBases.find((b) => b.id === plan.baseId) ||
            (winnerPlayer?.baseId ? zoneBases.find((b) => b.id === winnerPlayer.baseId) : null);
          if (!winnerPlayer || !targetBase) continue;

          const breakdownStrings = plan.awards.map(
            (a) => `${a.sectionLabelEs}: #${a.rankPlace} (+${a.rewardBlocks} BLOCK)`
          );

          const outAng = Math.atan2(targetBase.y - bless2Ship.y, targetBase.x - bless2Ship.x);
          const courier: Bless2RewardCourierInstance = {
            id: `bless2-courier-z${z}-${now}-${plan.playerId}-${Math.random().toString(36).slice(2, 6)}`,
            bless2ShipId: bless2Ship.id,
            winnerPlayerId: plan.playerId,
            winnerPlayerName: plan.username,
            targetBaseId: targetBase.id,
            targetBaseName: targetBase.name,
            targetBaseX: targetBase.x,
            targetBaseY: targetBase.y,
            rewardBlocks: plan.totalRewardBlocks,
            awards: plan.awards,
            phase: 'outbound',
            x: Math.round(bless2Ship.x + Math.cos(outAng) * 110),
            y: Math.round(bless2Ship.y + Math.sin(outAng) * 110),
            angle: outAng,
            speed: BLESS2_COURIER_SPEED,
            spawnedAt: now,
            deliveredAt: null,
          };
          b2State.couriers.push(courier);
          b2State.alertedPlayerIds.push(plan.playerId);

          if (!winnerPlayer.id.startsWith('faction-')) {
            pushGalaxyMessage({
              recipientId: winnerPlayer.id,
              senderId: BLESS2_FACTION_OWNER_ID,
              senderName: `Nave de Recompensas ${BLESS2_SHIP_NAME} (Zona ${z})`,
              subject: `🎁 ¡${BLESS2_SHIP_NAME} te envía +${plan.totalRewardBlocks} BLOCK de Regalo del Ranking Zona ${z}!`,
              body: `La nave ${BLESS2_SHIP_NAME} ha aparecido en Zona ${z} (${Math.round(bless2Ship.x)}, ${Math.round(bless2Ship.y)}) para premiar a los primeros 7 lugares del Ranking de tu zona. Has ganado un total de +${plan.totalRewardBlocks} BLOCK [${breakdownStrings.join(' | ')}]. Una navecita mensajera (tamaño 17 · velocidad 500 u/s · campo anti-impacto) va en camino hacia tu Base Estelar ${targetBase.name} para entregarte tu regalo.`,
              category: 'bless_alert',
              urgent: true,
              read: false,
              alertDismissed: false,
              relatedBaseId: targetBase.id,
              relatedBaseName: `${BLESS2_SHIP_NAME} (${targetBase.name})`,
              relatedBaseX: Math.round(bless2Ship.x),
              relatedBaseY: Math.round(bless2Ship.y),
            });
          }
        }

        // Premiar a los Clanes en 1.º, 2.º y 3.er lugar del Ranking por Clanes de la Zona z (150, 100 y 50 Block)
        // distribuidos automáticamente y equitativamente según la posición de cada miembro en el clan (incluyendo al creador)
        const zoneClanRankings = buildZoneClanRankings({
          clans: world.clans,
          players: world.players,
          bases: world.bases,
          ships: world.ships,
          zoneIdFilter: z,
        });
        const clanRewardPlan = calculateBless2ClanRewardDispatches(zoneClanRankings);
        for (const clanAward of clanRewardPlan.clanAwards) {
          const clanObj = Array.isArray(world.clans)
            ? world.clans.find((c) => c.id === clanAward.clanId)
            : null;
          if (clanObj) {
            clanObj.lastBless2Reward = {
              rankPlace: clanAward.rankPlace,
              clanRewardBlocks: clanAward.clanRewardBlocks,
              awardedAt: now,
              memberPayouts: clanAward.memberPayouts,
            };
            clanObj.totalBless2RewardsBlocks =
              Math.max(0, Math.floor(Number(clanObj.totalBless2RewardsBlocks || 0))) +
              clanAward.clanRewardBlocks;
            clanObj.updatedAt = now;
          }

          for (const payout of clanAward.memberPayouts) {
            const memberPlayer = world.players[payout.playerId];
            if (!memberPlayer || payout.rewardBlocks <= 0) continue;
            memberPlayer.blocks = Math.round(memberPlayer.blocks + payout.rewardBlocks);
            sealPlayerAccountResources(memberPlayer, DATA_DIR);

            if (!memberPlayer.id.startsWith('faction-')) {
              const memberBase = memberPlayer.baseId
                ? zoneBases.find((b) => b.id === memberPlayer.baseId) || null
                : null;
              pushGalaxyMessage({
                recipientId: memberPlayer.id,
                senderId: BLESS2_FACTION_OWNER_ID,
                senderName: `Recompensa de Clanes ${BLESS2_SHIP_NAME} (Zona ${z})`,
                subject: `🏆 ¡Clan "${clanAward.clanName}" #${clanAward.rankPlace} en Zona ${z}! Recibiste +${payout.rewardBlocks} BLOCK`,
                body: `La nave ${BLESS2_SHIP_NAME} premió a tu Clan "${clanAward.clanName}" por ocupar el #${clanAward.rankPlace} lugar en el Ranking por Clanes de la Zona ${z} (${clanAward.totalClanPoints} pts totales: ${clanAward.postFormationBattlePointsSum} pts de Batalla + ${clanAward.destroyedUnitsRankBonusSum} pts Top 1-7 Destruidas) con +${clanAward.clanRewardBlocks} BLOCK para el clan. Por tu posición #${payout.positionInClan} dentro del clan (${payout.memberTotalPoints} pts), recibiste automáticamente +${payout.rewardBlocks} BLOCK.`,
                category: 'bless_alert',
                urgent: true,
                read: false,
                alertDismissed: false,
                relatedBaseId: memberBase?.id,
                relatedBaseName: memberBase?.name || clanAward.clanName,
                relatedBaseX: Math.round(bless2Ship.x),
                relatedBaseY: Math.round(bless2Ship.y),
              });
            }
          }
        }

        worldDirty = true;
      }
    } else if (b2State.phase === 'delivering') {
      const activeBless2Ship = b2State.activeShipId
        ? world.ships.find((s) => s.id === b2State.activeShipId && s.isBless2Carrier && getShipZoneId(s) === z)
        : world.ships.find((s) => s.isBless2Carrier && getShipZoneId(s) === z);

      if (!activeBless2Ship) {
        b2State.phase = 'cooldown';
        b2State.activeShipId = null;
        b2State.couriers = [];
        b2State.nextSpawnAt = now + getBless2CooldownForNextAppearanceMs(b2State.cycleCount || 0);
        worldDirty = true;
      } else {
        activeBless2Ship.vx = 0;
        activeBless2Ship.vy = 0;
        activeBless2Ship.speed = 0;
        b2State.shipX = activeBless2Ship.x;
        b2State.shipY = activeBless2Ship.y;

        const courierStepSpeed = BLESS2_COURIER_SPEED * world.combatSpeedMultiplier;
        const remainingCouriers: Bless2RewardCourierInstance[] = [];

        for (const c of b2State.couriers) {
          const latestBase = baseById.get(c.targetBaseId);
          if (latestBase) {
            c.targetBaseX = latestBase.x;
            c.targetBaseY = latestBase.y;
          }
          c.speed = BLESS2_COURIER_SPEED;

          if (c.phase === 'outbound') {
            const dx = c.targetBaseX - c.x;
            const dy = c.targetBaseY - c.y;
            const dist = Math.hypot(dx, dy);
            const step = courierStepSpeed * dtSec;
            if (dist > Math.max(42, step)) {
              c.angle = Math.atan2(dy, dx);
              c.x += Math.cos(c.angle) * step;
              c.y += Math.sin(c.angle) * step;
              remainingCouriers.push(c);
            } else {
              c.x = c.targetBaseX;
              c.y = c.targetBaseY;
              c.deliveredAt = now;
              c.phase = 'returning';
              const winner = world.players[c.winnerPlayerId];
              if (winner && c.rewardBlocks > 0) {
                winner.blocks = Math.round(winner.blocks + c.rewardBlocks);
                sealPlayerAccountResources(winner, DATA_DIR);
                if (!winner.id.startsWith('faction-')) {
                  const breakdownText = (c.awards || [])
                    .map((a) => `${a.sectionLabelEs}: #${a.rankPlace} (+${a.rewardBlocks} BLOCK)`)
                    .join(' · ');
                  pushGalaxyMessage({
                    recipientId: winner.id,
                    senderId: BLESS2_FACTION_OWNER_ID,
                    senderName: `Navecita Mensajera ${BLESS2_SHIP_NAME}`,
                    subject: `✅ ¡Regalo Entregado! +${c.rewardBlocks} BLOCK acreditados por ${BLESS2_SHIP_NAME}`,
                    body: `La navecita mensajera de ${BLESS2_SHIP_NAME} llegó a tu Base Estelar ${c.targetBaseName} y entregó tu recompensa de +${c.rewardBlocks} BLOCK (${breakdownText}). Ahora regresa a ${BLESS2_SHIP_NAME}.`,
                    category: 'bless_alert',
                    urgent: false,
                    read: false,
                    alertDismissed: true,
                    relatedBaseId: c.targetBaseId,
                    relatedBaseName: c.targetBaseName,
                    relatedBaseX: Math.round(c.targetBaseX),
                    relatedBaseY: Math.round(c.targetBaseY),
                  });
                }
              }
              c.angle = Math.atan2(activeBless2Ship.y - c.y, activeBless2Ship.x - c.x);
              remainingCouriers.push(c);
              worldDirty = true;
            }
          } else {
            const dx = activeBless2Ship.x - c.x;
            const dy = activeBless2Ship.y - c.y;
            const dist = Math.hypot(dx, dy);
            const step = courierStepSpeed * dtSec;
            if (dist > Math.max(55, step)) {
              c.angle = Math.atan2(dy, dx);
              c.x += Math.cos(c.angle) * step;
              c.y += Math.sin(c.angle) * step;
              remainingCouriers.push(c);
            } else {
              worldDirty = true;
            }
          }
        }

        b2State.couriers = remainingCouriers;

        const customBless2DurationMs = getEffectiveBless2ActiveDurationMs();
        const defaultBless2DurationMs = DEFAULT_BLESS2_ACTIVE_DURATION_MINUTES * 60 * 1000;
        const requiredPresenceMs =
          customBless2DurationMs !== defaultBless2DurationMs ? customBless2DurationMs : 3500;
        const elapsedPresenceMs = now - (b2State.spawnedAt || now);
        const minPresenceElapsed = elapsedPresenceMs >= requiredPresenceMs;
        const maxDurationReached = elapsedPresenceMs >= customBless2DurationMs;
        if ((b2State.couriers.length === 0 && minPresenceElapsed) || maxDurationReached) {
          pushCombatFX({
            type: 'bless2_vanish_flash',
            fromX: activeBless2Ship.x,
            fromY: activeBless2Ship.y,
            toX: activeBless2Ship.x,
            toY: activeBless2Ship.y,
            shooterAngle: activeBless2Ship.angle,
            shooterSize: BLESS2_SHIP_VISUAL_RADIUS,
            color: '#10b981',
            secondaryColor: '#ef4444',
            damage: 0,
            evaded: false,
            zoneId: z,
          });
          world.ships = world.ships.filter(
            (s) => s.id !== activeBless2Ship.id && !(s.isBless2Carrier && getShipZoneId(s) === z)
          );
          b2State.phase = 'cooldown';
          b2State.activeShipId = null;
          b2State.spawnedAt = null;
          b2State.nextSpawnAt = now + getBless2CooldownForNextAppearanceMs(b2State.cycleCount || 0);
          b2State.couriers = [];
          worldDirty = true;
        }
      }
    }
  }

  // Mantener punteros de compatibilidad en el nivel superior apuntando a Zona 1
  world.titanusState = getZoneTitanusState(1);
  world.pirateSchedule = getZonePirateSchedule(1);
  world.blessState = getZoneBlessState(1);
  world.bless2State = getZoneBless2State(1);

  // ==========================================================================
  // MODO PRUEBA (ADMIN): IA DE BOTS EN BASES LIBRES (FÁCIL, MEDIO Y ALTO)
  // - Solo activo si el Admin lo activa en su dashboard (desactivado por defecto).
  // - Las bases que no tiene un humano las usa un bot y juega como si fuera humano.
  // - Si alguien compra una de esas bases, se quita el bot y sus logros.
  // - Nivel Alto juega con más inteligencia táctica y económica que Medio y Fácil.
  // ==========================================================================
  const currentAdminConfig = getPublicActiveBlockchainConfig(DATA_DIR);
  if (currentAdminConfig.testModeEnabled) {
    const botDifficulty: TestModeBotDifficulty =
      currentAdminConfig.testModeBotDifficulty || 'medium';
    const botProfile = getTestModeBotBehaviorProfile(botDifficulty);

    // Cada ~12 segundos asegurar que cualquier base libre sin dueño humano tenga su bot activo
    if (world.tickCount % 120 === 0) {
      if (syncTestModeBotsOnWorld(world, true, botDifficulty, now)) {
        worldDirty = true;
      }
    }

    const decisionTickInterval = Math.max(
      15,
      Math.round(botProfile.decisionIntervalMs / 100)
    );
    const botBucketCount = 5;
    const bucketStepTicks = Math.max(3, Math.round(decisionTickInterval / botBucketCount));
    if (world.tickCount % bucketStepTicks === 0) {
      const activeBotBucket = Math.floor(world.tickCount / bucketStepTicks) % botBucketCount;
      const botShipsByOwnerId = new Map<string, ShipInstance[]>();
      const activePirates: ShipInstance[] = [];
      const humanFocusPoints: Array<{ x: number; y: number }> = [];

      for (let si = 0; si < world.ships.length; si++) {
        const s = world.ships[si];
        if (s.energy <= 0) continue;
        if (s.isPirate) {
          activePirates.push(s);
          continue;
        }
        if (s.isTitanus) {
          humanFocusPoints.push({ x: s.x, y: s.y });
          continue;
        }
        if (!s.ownerId.startsWith('faction-')) {
          humanFocusPoints.push({ x: s.x, y: s.y });
        }
        const list = botShipsByOwnerId.get(s.ownerId);
        if (list) list.push(s);
        else botShipsByOwnerId.set(s.ownerId, [s]);
      }

      for (let bi = 0; bi < world.bases.length; bi++) {
        const hb = world.bases[bi];
        if (hb.ownerId && !hb.ownerId.startsWith('faction-') && !hb.isDestroyed) {
          humanFocusPoints.push({ x: hb.x, y: hb.y });
        }
      }

      for (const botBase of world.bases) {
        if (
          !botBase.isAiFaction ||
          !botBase.ownerId ||
          !botBase.ownerId.startsWith('faction-') ||
          botBase.isDestroyed
        ) {
          continue;
        }
        if (botBase.index % botBucketCount !== activeBotBucket) {
          continue;
        }
        const botPlayer = world.players[botBase.ownerId];
        if (!botPlayer) continue;
        if (!Array.isArray(botBase.shipBuildQueue)) botBase.shipBuildQueue = [];
        if (!Array.isArray(botBase.defenseBuildQueue)) botBase.defenseBuildQueue = [];

        // 1) Economía de Cristal y conversión a Block según inteligencia (Medio/Alto convierten excedentes)
        botPlayer.crystals = Math.max(botPlayer.crystals, botBase.storedCrystals);
        const crystalReserve = botProfile.intelligenceScore >= 3 ? 250 : 400;
        const crystalsPerBlockRate = 250;
        if (
          botProfile.canConvertCrystalsToBlocks &&
          botPlayer.crystals >= crystalsPerBlockRate + crystalReserve
        ) {
          const convertibleCrystals = botPlayer.crystals - crystalReserve;
          const blocksToMint = Math.floor(convertibleCrystals / crystalsPerBlockRate);
          if (blocksToMint > 0) {
            const crystalsSpent = blocksToMint * crystalsPerBlockRate;
            botPlayer.crystals = Math.max(0, botPlayer.crystals - crystalsSpent);
            botBase.storedCrystals = Math.max(0, botBase.storedCrystals - crystalsSpent);
            botPlayer.blocks += blocksToMint;
            worldDirty = true;
          }
        }

        const capacities = getBaseCapacities(botBase.level);
        const botShips = botShipsByOwnerId.get(botPlayer.id) || [];
        const botHarvesters = botShips.filter((s) => SHIP_CATALOG[s.typeId].isHarvester);
        const botWarships = botShips.filter((s) => !SHIP_CATALOG[s.typeId].isHarvester);
        const queuedHarvesters = botBase.shipBuildQueue.filter(
          (q) => SHIP_CATALOG[q.typeId]?.isHarvester
        ).length;
        const queuedWarships = botBase.shipBuildQueue.filter(
          (q) => !SHIP_CATALOG[q.typeId]?.isHarvester
        ).length;

        // 2) Reconstrucción del Puente de Nanobots si fue destruido en combate (30 Block + 80 Cristal)
        if (
          botBase.crystalBridge &&
          (botBase.crystalBridge.isDestroyed || botBase.crystalBridge.energy <= 0) &&
          botPlayer.blocks >= CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS &&
          botPlayer.crystals >= CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS
        ) {
          botPlayer.blocks -= CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS;
          botPlayer.crystals -= CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS;
          botBase.storedCrystals = Math.max(0, botPlayer.crystals);
          botBase.crystalBridge = {
            ...createInitialCrystalBridgeForBase(botBase.level, now),
            rebuiltAt: now,
          };
          worldDirty = true;
        }

        // 3) Construcción de Naves de Batalla según repertorio de dificultad (Fácil/Medio/Alto)
        const maxBotWarships = Math.min(
          capacities.maxShips,
          botProfile.maxTargetWarships
        );
        if (
          botWarships.length + queuedWarships < maxBotWarships &&
          botBase.shipBuildQueue.length < 2
        ) {
          // Alto escoge las naves más potentes que pueda costear; Fácil escoge naves básicas
          const candidateTypes = [...botProfile.allowedWarshipTypes];
          if (botProfile.intelligenceScore >= 3) {
            candidateTypes.sort(
              (a, b) => SHIP_CATALOG[b].buildCrystals - SHIP_CATALOG[a].buildCrystals
            );
          }
          const chosenType = candidateTypes.find(
            (tId) => botPlayer.crystals >= SHIP_CATALOG[tId].buildCrystals
          );
          if (chosenType) {
            const cost = SHIP_CATALOG[chosenType].buildCrystals;
            botPlayer.crystals -= cost;
            botBase.storedCrystals = Math.max(0, botPlayer.crystals);
            const buildMs = getShipBuildDurationMs(chosenType);
            botBase.shipBuildQueue.push({
              id: `${botBase.id}-botq-war-${now}-${Math.random().toString(36).slice(2, 5)}`,
              baseId: botBase.id,
              typeId: chosenType,
              ownerId: botPlayer.id,
              ownerName: botPlayer.username,
              startedAt: now,
              completesAt: now + buildMs,
              durationMs: buildMs,
            });
            worldDirty = true;
          }
        }

        // 4) Construcción de Defensas dentro del perímetro de la base
        const maxBotDefenses = Math.min(
          capacities.maxDefenses,
          botProfile.maxTargetDefenses
        );
        const totalDefCount =
          botBase.defenses.length + botBase.defenseBuildQueue.length;
        if (totalDefCount < maxBotDefenses && botBase.defenseBuildQueue.length === 0) {
          const defCandidates = [...botProfile.allowedDefenseTypes];
          if (botProfile.intelligenceScore >= 3) {
            defCandidates.sort(
              (a, b) =>
                DEFENSE_CATALOG[b].buildCrystals - DEFENSE_CATALOG[a].buildCrystals
            );
          }
          const chosenDef = defCandidates.find(
            (dId) => botPlayer.crystals >= DEFENSE_CATALOG[dId].buildCrystals
          );
          if (chosenDef) {
            const defSpec = DEFENSE_CATALOG[chosenDef];
            const cost = defSpec.buildCrystals;
            botPlayer.crystals -= cost;
            botBase.storedCrystals = Math.max(0, botPlayer.crystals);
            const buildMs = getDefenseBuildDurationMs(chosenDef);
            const resolvedPolar = resolveNonOverlappingDefensePolar({
              typeId: chosenDef,
              desiredAngleRad: Math.random() * Math.PI * 2,
              desiredDistance:
                defSpec.placement === 'attached'
                  ? 88
                  : MIN_DEFENSE_PLACEMENT_RADIUS + Math.random() * 160,
              maxDefenseRadius: capacities.maxDefenseRadius,
              existingDefenses: botBase.defenses,
            });
            botBase.defenseBuildQueue.push({
              id: `${botBase.id}-botq-def-${now}-${Math.random().toString(36).slice(2, 5)}`,
              typeId: chosenDef,
              placement: defSpec.placement,
              angleRad: resolvedPolar.angleRad,
              distance: resolvedPolar.distance,
              startedAt: now,
              completesAt: now + buildMs,
              durationMs: buildMs,
            });
            worldDirty = true;
          }
        }

        // 5) Mejora de Nivel de Base, Naves y Defensas (Medio y Alto)
        if (botProfile.canUpgradeBaseAndFleet) {
          if (
            botBase.level < botProfile.maxTargetBaseLevel &&
            !botBase.upgradeCompletesAt
          ) {
            const upgCost = getBaseUpgradeCost(botBase.level, world.gameplayPricing?.baseUpgrade);
            if (botPlayer.crystals >= upgCost.crystals) {
              botPlayer.crystals -= upgCost.crystals;
              botBase.storedCrystals = Math.max(0, botPlayer.crystals);
              const durMs = getBaseUpgradeDurationMs(botBase.level, world.gameplayPricing?.baseUpgrade);
              botBase.upgradeStartedAt = now;
              botBase.upgradeCompletesAt = now + durMs;
              botBase.upgradeTargetLevel = Math.min(MAX_BASE_LEVEL, botBase.level + 1);
              worldDirty = true;
            }
          }

          const upgradableShip = botWarships.find(
            (s) => s.level < botProfile.maxTargetShipLevel && !s.upgradeCompletesAt
          );
          if (upgradableShip) {
            const sStats = getShipStatsForLevel(
              upgradableShip.typeId,
              upgradableShip.level
            );
            if (botPlayer.crystals >= sStats.upgradeCostCrystals) {
              botPlayer.crystals -= sStats.upgradeCostCrystals;
              botBase.storedCrystals = Math.max(0, botPlayer.crystals);
              const durMs = getShipUpgradeDurationMs(upgradableShip.typeId);
              upgradableShip.upgradeStartedAt = now;
              upgradableShip.upgradeCompletesAt = now + durMs;
              upgradableShip.upgradeTargetLevel = Math.min(
                MAX_SHIP_LEVEL,
                upgradableShip.level + 1
              );
              worldDirty = true;
            }
          }

          const upgradableDef = botBase.defenses.find(
            (d) =>
              (d.level || 1) < botProfile.maxTargetShipLevel &&
              !d.upgradeCompletesAt
          );
          if (upgradableDef) {
            const curDefLvl = upgradableDef.level || 1;
            const dStats = getDefenseStatsForBaseLevel(
              upgradableDef.typeId,
              botBase.level,
              curDefLvl
            );
            if (botPlayer.crystals >= dStats.upgradeCostCrystals) {
              botPlayer.crystals -= dStats.upgradeCostCrystals;
              botBase.storedCrystals = Math.max(0, botPlayer.crystals);
              const durMs = getDefenseUpgradeDurationMs(upgradableDef.typeId);
              upgradableDef.upgradeStartedAt = now;
              upgradableDef.upgradeCompletesAt = now + durMs;
              upgradableDef.upgradeTargetLevel = Math.min(
                MAX_DEFENSE_LEVEL,
                curDefLvl + 1
              );
              worldDirty = true;
            }
          }
        }

        // 6) Táctica de Flota y Patrullaje / Ataque Coordinado según nivel de inteligencia
        if (botWarships.length > 0) {
          const pirateDetectRange = botProfile.intelligenceScore >= 3 ? 2800 : 1800;
          let nearbyPirate: ShipInstance | undefined;
          for (let pi = 0; pi < activePirates.length; pi++) {
            const p = activePirates[pi];
            if (
              Math.abs(p.x - botBase.x) <= pirateDetectRange &&
              Math.abs(p.y - botBase.y) <= pirateDetectRange &&
              Math.hypot(p.x - botBase.x, p.y - botBase.y) <= pirateDetectRange
            ) {
              nearbyPirate = p;
              break;
            }
          }

          if (nearbyPirate) {
            for (const ws of botWarships) {
              ws.order = 'attack_move';
              ws.targetX = nearbyPirate.x;
              ws.targetY = nearbyPirate.y;
            }
            worldDirty = true;
          } else {
            // Si alguna nave del bot terminó su patrulla o quedó detenida lejos sin enemigos, regresarla a defender su base
            for (let wi = 0; wi < Math.min(botWarships.length, MAX_BASE_ORBITING_WARSHIPS); wi++) {
              const ws = botWarships[wi];
              if (ws.order === 'move' && Math.hypot(ws.vx, ws.vy) < 4) {
                ws.order = 'defend';
                ws.targetX = null;
                ws.targetY = null;
              }
            }

            let isNearActiveSector = (botPlayer.declaredWarOnIds?.length || 0) > 0;
            if (!isNearActiveSector) {
              for (let hi = 0; hi < humanFocusPoints.length; hi++) {
                const hp = humanFocusPoints[hi];
                if (Math.abs(hp.x - botBase.x) <= 7500 && Math.abs(hp.y - botBase.y) <= 7500) {
                  isNearActiveSector = true;
                  break;
                }
              }
            }

            if (
              isNearActiveSector &&
              botWarships.length >= botProfile.minStrikeSquadSize &&
              Math.random() < botProfile.patrolProbability
            ) {
              // Enviar escuadrón táctico a patrullar alrededor del sector de la base
              const patrolSlice = botWarships.slice(
                0,
                Math.min(botWarships.length, botProfile.minStrikeSquadSize)
              );
              const patrolAng = Math.random() * Math.PI * 2;
              const patrolRadius = Math.min(
                MAX_PATROL_DISTANCE,
                240 + botProfile.intelligenceScore * 45
              );
              const botPatrolClamped = clampPointToZoneBounds(
                Math.round(botBase.x + Math.cos(patrolAng) * patrolRadius),
                Math.round(botBase.y + Math.sin(patrolAng) * patrolRadius),
                getBaseZoneId(botBase),
                1200
              );
              const destX = botPatrolClamped.x;
              const destY = botPatrolClamped.y;
              for (const ws of patrolSlice) {
                if (ws.order === 'defend') {
                  ws.order = 'patrol';
                  ws.patrolStartX = botBase.x;
                  ws.patrolStartY = botBase.y;
                  ws.patrolEndX = destX;
                  ws.patrolEndY = destY;
                  ws.patrolDirection = 'to_end';
                  ws.patrolUntil = now + MAX_PATROL_DURATION_MS;
                  ws.targetX = destX;
                  ws.targetY = destY;
                }
              }
              worldDirty = true;
            }
          }
        }
      }
    }
  }

  const disappearedPirateIds = new Set<string>();

  // Agrupar recolectores por base, cohortes de formación por dueño/orden y grilla espacial 2D (celdas de 1500u) en un solo pase O(N)
  const movementPerfStartMs = performance.now();
  const harvestersByBaseId = new Map<string, ShipInstance[]>();
  const harvesterSlotIndexByShipId = new Map<string, number>();
  const cohortsByKey = new Map<string, ShipInstance[]>();
  const cohortSlotIndexByShipId = new Map<string, number>();
  const SHIP_GRID_CELL = 1500;
  const shipSpatialGrid = new Map<number, ShipInstance[]>();
  const activeTitanusShipsByZone = new Map<number, ShipInstance>();
  const shipByIdMap = new Map<string, ShipInstance>();
  let currentTickActiveShips = 0;
  let currentTickMovingShips = 0;

  for (let si = 0; si < world.ships.length; si++) {
    const s = world.ships[si];
    if (s.energy <= 0) continue;
    // En Modo Ausente las naves quedan 100% inactivas como si no existieran para no consumir CPU ni grilla espacial
    if (!s.isTitanus && !s.isPirate && !s.isBlessCarrier && !s.isBless2Carrier && isOwnerUnderAwayMode(s.ownerId, now)) {
      continue;
    }
    currentTickActiveShips++;
    if (Math.abs(s.vx) > 2 || Math.abs(s.vy) > 2) {
      currentTickMovingShips++;
    }
    shipByIdMap.set(s.id, s);

    if (s.isTitanus) {
      activeTitanusShipsByZone.set(getShipZoneId(s), s);
    }

    const sInJumpTransit = isShipInGalacticJumpTransit(s, now);

    if (!s.isBlessCarrier && !s.isBless2Carrier && !s.blessProtectedTransit && !sInJumpTransit) {
      const gx = Math.floor(s.x / SHIP_GRID_CELL) & 0xffff;
      const gy = Math.floor(s.y / SHIP_GRID_CELL) & 0xffff;
      const gKey = (gx << 16) | gy;
      const cellList = shipSpatialGrid.get(gKey);
      if (cellList) cellList.push(s);
      else shipSpatialGrid.set(gKey, [s]);
    }

    if (
      !s.isPirate &&
      !s.isTitanus &&
      !s.isBlessCarrier &&
      !s.isBless2Carrier &&
      !s.blessProtectedTransit &&
      !sInJumpTransit
    ) {
      if (SHIP_CATALOG[s.typeId].isHarvester) {
        const list = harvestersByBaseId.get(s.baseId);
        if (list) list.push(s);
        else harvestersByBaseId.set(s.baseId, [s]);
      } else {
        const cKey = `${s.ownerId}|${s.order}|${s.targetBaseId || ''}`;
        const cList = cohortsByKey.get(cKey);
        if (cList) {
          cohortSlotIndexByShipId.set(s.id, cList.length);
          cList.push(s);
        } else {
          cohortSlotIndexByShipId.set(s.id, 0);
          cohortsByKey.set(cKey, [s]);
        }
      }
    }
  }
  for (const list of harvestersByBaseId.values()) {
    list.sort((a, b) => a.id.localeCompare(b.id));
    for (let hi = 0; hi < list.length; hi++) {
      harvesterSlotIndexByShipId.set(list[hi].id, hi);
    }
  }

  const getNearbyShipsFromGrid = (qx: number, qy: number, radiusCells = 1): ShipInstance[] => {
    const qZoneId = getZoneIdForPoint(qx, qy);
    const cx = Math.floor(qx / SHIP_GRID_CELL);
    const cy = Math.floor(qy / SHIP_GRID_CELL);
    const results: ShipInstance[] = [];
    for (let dx = -radiusCells; dx <= radiusCells; dx++) {
      const gx = ((cx + dx) & 0xffff) << 16;
      for (let dy = -radiusCells; dy <= radiusCells; dy++) {
        const cell = shipSpatialGrid.get(gx | ((cy + dy) & 0xffff));
        if (cell) {
          for (let k = 0; k < cell.length; k++) {
            const candidate = cell[k];
            if (getShipZoneId(candidate) === qZoneId) {
              results.push(candidate);
            }
          }
        }
      }
    }
    const zoneTitanus = activeTitanusShipsByZone.get(qZoneId);
    if (zoneTitanus && zoneTitanus.energy > 0 && !results.includes(zoneTitanus)) {
      results.push(zoneTitanus);
    }
    return results;
  };

  // Process ships movement, harvesting, Titanus dreadnought behavior, pirate behavior, and combat
  for (const ship of world.ships) {
    if (ship.energy <= 0 && !ship.isBlessCarrier && !ship.isBless2Carrier) continue;
    if (ship.isBlessCarrier || ship.isBless2Carrier) {
      ship.energy = 999999;
      ship.maxEnergy = 999999;
      continue;
    }
    if (!ship.isTitanus && !ship.isPirate && isOwnerUnderAwayMode(ship.ownerId, now)) {
      ship.vx = 0;
      ship.vy = 0;
      continue;
    }
    const shipZoneId = getShipZoneId(ship);
    ship.zoneId = shipZoneId;
    const shipZoneBounds = getZoneBounds(shipZoneId);
    const shipZoneBases = basesByZone.get(shipZoneId) || [];
    const shipZoneBandBounds = zoneBaseBandBounds.get(shipZoneId) || shipZoneBounds;
    const isTitanusActiveInShipZone = titanusActiveByZone.has(shipZoneId);

    // ========================================================================
    // LÓGICA DE SALTO GALÁCTICO ("SALTO G" · 3 SEGUNDOS EN TRÁNSITO CUÁNTICO)
    // ========================================================================
    if (typeof ship.jumpArrivesAt === 'number' && ship.jumpArrivesAt > 0) {
      if (now < ship.jumpArrivesAt) {
        ship.vx = 0;
        ship.vy = 0;
        continue;
      } else {
        if (typeof ship.jumpingToX === 'number' && typeof ship.jumpingToY === 'number') {
          ship.x = ship.jumpingToX;
          ship.y = ship.jumpingToY;
          ship.targetX = ship.jumpingToX;
          ship.targetY = ship.jumpingToY;
        }
        ship.vx = 0;
        ship.vy = 0;
        ship.jumpStartedAt = null;
        ship.jumpArrivesAt = null;
        ship.jumpingFromX = null;
        ship.jumpingFromY = null;
        ship.jumpingToX = null;
        ship.jumpingToY = null;
        worldDirty = true;
      }
    }
    if (
      typeof ship.jumpAppearEffectUntil === 'number' &&
      ship.jumpAppearEffectUntil > 0 &&
      now >= ship.jumpAppearEffectUntil
    ) {
      ship.jumpAppearEffectUntil = null;
    }

    // ========================================================================
    // LÓGICA DE LA SUPER NAVE TITANUS (Enemiga de todos · Niveles 1 a 10 · +15% por nivel)
    // ========================================================================
    if (ship.isTitanus) {
      const tState = getZoneTitanusState(shipZoneId);
      const tStats = getTitanusStatsForLevel(
        ship.level || tState.nextSpawnLevel || TITANUS_MIN_LEVEL
      );
      ship.level = tStats.level;
      ship.ownerName = `Super Nave ${TITANUS_SHIP_NAME} (Nv.${tStats.level})`;
      ship.maxEnergy = tStats.maxEnergy;
      ship.power = tStats.greenPlasmaPower;
      ship.titanusBigCannonMaxEnergy = tStats.bigCannonMaxEnergy;
      if (typeof ship.titanusBigCannonEnergy !== 'number') {
        ship.titanusBigCannonEnergy = tStats.bigCannonMaxEnergy;
      }
      if (typeof ship.titanusStoredBlocks !== 'number') {
        ship.titanusStoredBlocks = 0;
      }
      if (!ship.titanusSpawnedAt) {
        ship.titanusSpawnedAt = now;
      }
      if (!ship.titanusPhase) {
        ship.titanusPhase = 'roaming';
      }

      if (
        ship.energy <= ship.maxEnergy * TITANUS_LOW_ENERGY_RATIO &&
        ship.titanusPhase === 'roaming'
      ) {
        ship.titanusPhase = 'low_hp_charging';
        ship.titanusLowHpChargeStartedAt = now;
        ship.titanusSuperRayChargeStartedAt = null;
        const centerX = shipZoneBounds.centerX;
        const centerY = shipZoneBounds.centerY;
        if (Math.hypot(ship.x - centerX, ship.y - centerY) > 400) {
          ship.angle = Math.atan2(ship.y - centerY, ship.x - centerX);
        }
        if (!ship.titanusLowHpLootDistributed) {
          ship.titanusLowHpLootDistributed = true;
          const afterFleeLoot = distributeTitanusLootToAttackers({
            totalCrystals: ship.cargoCrystals || 0,
            totalBlocks: ship.titanusStoredBlocks || 0,
            payoutRatio: TITANUS_FLEE_LOOT_PAYOUT_RATIO,
            reasonTitle: `¡${TITANUS_SHIP_NAME} HUYE AL 10% DE ENERGÍA! (80% Botín Repartido)`,
            titanusX: ship.x,
            titanusY: ship.y,
            zoneId: shipZoneId,
          });
          ship.cargoCrystals = afterFleeLoot.remainingCrystals;
          ship.titanusStoredBlocks = afterFleeLoot.remainingBlocks;
        }
        worldDirty = true;
      }

      if (
        ship.titanusPhase === 'roaming' &&
        now - ship.titanusSpawnedAt >= getEffectiveTitanusActiveDurationMs()
      ) {
        ship.titanusPhase = 'timeout_fleeing';
        ship.titanusTimeoutFleeStartedAt = now;
        ship.titanusTimeoutStartX = ship.x;
        ship.titanusTimeoutStartY = ship.y;
        ship.titanusSuperRayChargeStartedAt = null;
        worldDirty = true;
      }

      if (ship.titanusPhase === 'low_hp_charging') {
        ship.speed = TITANUS_NORMAL_SPEED;
        const spd = ship.speed * world.combatSpeedMultiplier;
        ship.vx = Math.cos(ship.angle) * spd;
        ship.vy = Math.sin(ship.angle) * spd;
        ship.x += ship.vx * dtSec;
        ship.y += ship.vy * dtSec;
        if (
          ship.titanusLowHpChargeStartedAt &&
          now - ship.titanusLowHpChargeStartedAt >= TITANUS_LOW_ENERGY_CHARGE_DURATION_MS
        ) {
          ship.titanusPhase = 'low_hp_fleeing';
          ship.speed = TITANUS_LOW_ENERGY_FLEE_SPEED;
        }
      } else if (ship.titanusPhase === 'low_hp_fleeing') {
        ship.speed = TITANUS_LOW_ENERGY_FLEE_SPEED;
        const spd = ship.speed * world.combatSpeedMultiplier;
        ship.vx = Math.cos(ship.angle) * spd;
        ship.vy = Math.sin(ship.angle) * spd;
        ship.x += ship.vx * dtSec;
        ship.y += ship.vy * dtSec;

        if (isPointOutsideBaseBand(ship.x, ship.y, shipZoneBandBounds)) {
          pushCombatFX({
            type: 'titanus_vanish_ray',
            fromX: ship.x,
            fromY: ship.y,
            toX: ship.x + Math.cos(ship.angle) * 2400,
            toY: ship.y + Math.sin(ship.angle) * 2400,
            shooterAngle: ship.angle,
            shooterSize: TITANUS_VISUAL_RADIUS,
            color: '#38bdf8',
            secondaryColor: '#ffffff',
            damage: 0,
            evaded: false,
            zoneId: shipZoneId,
          });
          tState.carriedOverCrystals = Math.floor(
            (ship.cargoCrystals || 0) * TITANUS_CARRYOVER_RESOURCE_RATIO
          );
          tState.carriedOverBlocks = Math.floor(
            (ship.titanusStoredBlocks || 0) * TITANUS_CARRYOVER_RESOURCE_RATIO
          );
          tState.phase = 'cooldown';
          tState.cycleId = Math.max(1, tState.cycleId || 1);
          tState.lastCycleEndedAt = now;
          tState.lastCycleOutcome = 'fled_low_hp';
          tState.nextSpawnLevel = getNextTitanusLevelAfterCycle(tStats.level, 'escaped');
          tState.activeShipId = null;
          tState.activeSince = null;
          tState.superRays = [];
          tState.nextSphereStartAt =
            now + getTitanusRespawnDelayMs(tState.cycleId) - TITANUS_SPHERE_DURATION_MS;
          tState.lastEventMessage = `${TITANUS_SHIP_NAME} escapó al 10% de energía (80% del botín repartido). En su próxima aparición saldrá en Nivel ${tState.nextSpawnLevel}.`;
          disappearedPirateIds.add(ship.id);
          worldDirty = true;
          continue;
        }
      } else if (ship.titanusPhase === 'timeout_fleeing') {
        ship.speed = TITANUS_TIMEOUT_FLEE_SPEED;
        const spd = ship.speed * world.combatSpeedMultiplier;
        ship.vx = Math.cos(ship.angle) * spd;
        ship.vy = Math.sin(ship.angle) * spd;
        ship.x += ship.vx * dtSec;
        ship.y += ship.vy * dtSec;

        const startX = ship.titanusTimeoutStartX ?? ship.x;
        const startY = ship.titanusTimeoutStartY ?? ship.y;
        const traveled = Math.hypot(ship.x - startX, ship.y - startY);
        if (
          traveled >= TITANUS_TIMEOUT_TRAVEL_DISTANCE ||
          ship.x < shipZoneBounds.minX - 2400 ||
          ship.x > shipZoneBounds.maxX + 2400 ||
          ship.y < shipZoneBounds.minY - 2400 ||
          ship.y > shipZoneBounds.maxY + 2400
        ) {
          pushCombatFX({
            type: 'titanus_vanish_ray',
            fromX: ship.x,
            fromY: ship.y,
            toX: ship.x + Math.cos(ship.angle) * 2800,
            toY: ship.y + Math.sin(ship.angle) * 2800,
            shooterAngle: ship.angle,
            shooterSize: TITANUS_VISUAL_RADIUS,
            color: '#38bdf8',
            secondaryColor: '#ffffff',
            damage: 0,
            evaded: false,
            zoneId: shipZoneId,
          });
          tState.carriedOverCrystals = Math.floor(
            (ship.cargoCrystals || 0) * TITANUS_CARRYOVER_RESOURCE_RATIO
          );
          tState.carriedOverBlocks = Math.floor(
            (ship.titanusStoredBlocks || 0) * TITANUS_CARRYOVER_RESOURCE_RATIO
          );
          tState.phase = 'cooldown';
          tState.cycleId = Math.max(1, tState.cycleId || 1);
          tState.lastCycleEndedAt = now;
          tState.lastCycleOutcome = 'departed_timeout';
          tState.nextSpawnLevel = getNextTitanusLevelAfterCycle(tStats.level, 'escaped');
          tState.activeShipId = null;
          tState.activeSince = null;
          tState.superRays = [];
          tState.nextSphereStartAt =
            now + getTitanusRespawnDelayMs(tState.cycleId) - TITANUS_SPHERE_DURATION_MS;
          tState.lastEventMessage = `${TITANUS_SHIP_NAME} se retiró tras 20 minutos a velocidad 700. En su próxima aparición saldrá en Nivel ${tState.nextSpawnLevel}.`;
          disappearedPirateIds.add(ship.id);
          worldDirty = true;
          continue;
        }
      } else {
        const needsInitialTarget = ship.targetX === null || ship.targetY === null;
        const reachedCurrentTarget =
          ship.targetX !== null &&
          ship.targetY !== null &&
          Math.hypot(ship.targetX - ship.x, ship.targetY - ship.y) < 1250;
        const longTraversalDecision =
          now - (ship.titanusLastCourseDecisionAt || ship.titanusSpawnedAt || now) >= 110_000;

        if (needsInitialTarget || reachedCurrentTarget || longTraversalDecision) {
          const course = decideTitanusLongRangeDestination({
            currentX: ship.x,
            currentY: ship.y,
            bases: shipZoneBases,
          });
          const clampedCourse = clampPointToZoneBounds(course.targetX, course.targetY, shipZoneId, 1600);
          const nextTargetX = clampedCourse.x;
          const nextTargetY = clampedCourse.y;
          const newHeading = Math.atan2(nextTargetY - ship.y, nextTargetX - ship.x);
          let angleDelta = newHeading - ship.angle;
          while (angleDelta > Math.PI) angleDelta -= Math.PI * 2;
          while (angleDelta < -Math.PI) angleDelta += Math.PI * 2;

          if (
            !needsInitialTarget &&
            Math.abs(angleDelta) > 0.14 &&
            ship.energy > ship.maxEnergy * TITANUS_LOW_ENERGY_RATIO
          ) {
            ship.titanusDirectionChangedAt = now;
          }

          ship.targetX = nextTargetX;
          ship.targetY = nextTargetY;
          ship.titanusLastCourseDecisionAt = now;
        }

        const activeElapsedMs = Math.max(0, now - (ship.titanusSpawnedAt || now));
        ship.speed = getTitanusEffectiveRoamingSpeed({
          activeElapsedMs,
          energy: ship.energy,
          maxEnergy: ship.maxEnergy,
          directionChangedAtMs: ship.titanusDirectionChangedAt,
          nowMs: now,
        });
        const spd = ship.speed * world.combatSpeedMultiplier;
        const desiredAng = Math.atan2(
          (ship.targetY ?? ship.y) - ship.y,
          (ship.targetX ?? ship.x) - ship.x
        );
        ship.angle = lerpAngle(ship.angle, desiredAng, 0.09);
        ship.vx = Math.cos(ship.angle) * spd;
        ship.vy = Math.sin(ship.angle) * spd;
        const nextTitPos = clampPointToZoneBounds(
          ship.x + ship.vx * dtSec,
          ship.y + ship.vy * dtSec,
          shipZoneId,
          1000
        );
        ship.x = nextTitPos.x;
        ship.y = nextTitPos.y;
      }

      const titanusEngageRadius = TITANUS_EFFECTIVE_ENGAGEMENT_RADIUS;
      const shipsInRange: ShipInstance[] = [];
      for (const other of world.ships) {
        if (
          other.id === ship.id ||
          other.isTitanus ||
          other.isBlessCarrier ||
          other.isBless2Carrier ||
          other.blessProtectedTransit ||
          other.energy <= 0 ||
          getShipZoneId(other) !== shipZoneId ||
          isOwnerUnderAwayMode(other.ownerId, now) ||
          battleRoomByPlayerId.has(other.ownerId)
        ) {
          continue;
        }
        if (Math.hypot(other.x - ship.x, other.y - ship.y) <= titanusEngageRadius + 40) {
          shipsInRange.push(other);
        }
      }

      const basesInRange: StarBaseInstance[] = [];
      const defsInRange: Array<{
        base: StarBaseInstance;
        def: StarBaseInstance['defenses'][number];
        x: number;
        y: number;
      }> = [];
      for (const b of shipZoneBases) {
        if (
          b.isDestroyed ||
          b.energy <= 0 ||
          isOwnerUnderAwayMode(b.ownerId, now) ||
          battleRoomByBaseId.has(b.id)
        ) {
          continue;
        }
        const dBase = Math.hypot(b.x - ship.x, b.y - ship.y);
        if (dBase <= titanusEngageRadius + STAR_BASE_OUTER_RADIUS) {
          basesInRange.push(b);
        }
        if (dBase <= titanusEngageRadius + 1600) {
          for (const def of b.defenses) {
            if (def.energy <= 0) continue;
            const defDist = Math.max(
              MIN_FREE_DEFENSE_RADIUS,
              def.distance || (def.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS)
            );
            const dx = b.x + Math.cos(def.angleRad) * defDist;
            const dy = b.y + Math.sin(def.angleRad) * defDist;
            if (Math.hypot(dx - ship.x, dy - ship.y) <= titanusEngageRadius) {
              defsInRange.push({ base: b, def, x: dx, y: dy });
            }
          }
        }
      }

      const hasAnyTargetInRange =
        shipsInRange.length > 0 || basesInRange.length > 0 || defsInRange.length > 0;

      // Inicializar y actualizar suavemente los ángulos de apunte de todas las armas de Titanus además del Cañón Grande
      if (
        !Array.isArray(ship.titanusGreenCannonAngles) ||
        ship.titanusGreenCannonAngles.length !== TITANUS_GREEN_PLASMA_CANNON_COUNT
      ) {
        ship.titanusGreenCannonAngles = Array.from(
          { length: TITANUS_GREEN_PLASMA_CANNON_COUNT },
          (_, idx) => ship.angle + [-0.65, 0.65, -2.35, 2.35][idx % 4]
        );
      }
      if (
        !Array.isArray(ship.titanusSolarLauncherAngles) ||
        ship.titanusSolarLauncherAngles.length !== TITANUS_SOLAR_PLASMA_COUNT
      ) {
        ship.titanusSolarLauncherAngles = Array.from(
          { length: TITANUS_SOLAR_PLASMA_COUNT },
          (_, idx) => ship.angle + (idx * Math.PI * 2) / TITANUS_SOLAR_PLASMA_COUNT
        );
      }
      if (
        !Array.isArray(ship.titanusMiniLaserAngles) ||
        ship.titanusMiniLaserAngles.length !== TITANUS_MINI_LASER_COUNT
      ) {
        ship.titanusMiniLaserAngles = Array.from(
          { length: TITANUS_MINI_LASER_COUNT },
          (_, idx) => ship.angle + (idx * Math.PI * 2) / TITANUS_MINI_LASER_COUNT
        );
      }

      // Actualizar apunte continuo de las 4 torretas de plasma verdoso, 6 lanzadores solares y 10 láseres cortos hacia su objetivo
      const greenMountAngles = [-0.65, 0.65, -2.35, 2.35];
      for (let c = 0; c < TITANUS_GREEN_PLASMA_CANNON_COUNT; c++) {
        const mAng = ship.angle + greenMountAngles[c % greenMountAngles.length];
        const fromX = ship.x + Math.cos(mAng) * (TITANUS_VISUAL_RADIUS * 0.62);
        const fromY = ship.y + Math.sin(mAng) * (TITANUS_VISUAL_RADIUS * 0.62);
        let aimAng = ship.angle + greenMountAngles[c % greenMountAngles.length] * 0.35;
        if (basesInRange.length > 0 && (c === 0 || shipsInRange.length === 0)) {
          const tb = basesInRange[c % basesInRange.length];
          aimAng = Math.atan2(tb.y - fromY, tb.x - fromX);
        } else if (shipsInRange.length > 0) {
          const ts = shipsInRange[c % shipsInRange.length];
          aimAng = Math.atan2(ts.y - fromY, ts.x - fromX);
        } else if (defsInRange.length > 0) {
          const td = defsInRange[c % defsInRange.length];
          aimAng = Math.atan2(td.y - fromY, td.x - fromX);
        }
        ship.titanusGreenCannonAngles[c] = lerpAngle(
          ship.titanusGreenCannonAngles[c] ?? aimAng,
          aimAng,
          0.32
        );
      }

      for (let sIdx = 0; sIdx < TITANUS_SOLAR_PLASMA_COUNT; sIdx++) {
        const mAng = ship.angle + (sIdx * Math.PI * 2) / TITANUS_SOLAR_PLASMA_COUNT;
        const fromX = ship.x + Math.cos(mAng) * (TITANUS_VISUAL_RADIUS * 0.54);
        const fromY = ship.y + Math.sin(mAng) * (TITANUS_VISUAL_RADIUS * 0.54);
        let aimAng = ship.angle + (sIdx % 2 === 0 ? -0.25 : 0.25);
        if (shipsInRange.length > 0) {
          const ts = shipsInRange[sIdx % shipsInRange.length];
          aimAng = Math.atan2(ts.y - fromY, ts.x - fromX);
        } else if (defsInRange.length > 0) {
          const td = defsInRange[sIdx % defsInRange.length];
          aimAng = Math.atan2(td.y - fromY, td.x - fromX);
        } else if (basesInRange.length > 0) {
          const tb = basesInRange[sIdx % basesInRange.length];
          aimAng = Math.atan2(tb.y - fromY, tb.x - fromX);
        }
        ship.titanusSolarLauncherAngles[sIdx] = lerpAngle(
          ship.titanusSolarLauncherAngles[sIdx] ?? aimAng,
          aimAng,
          0.35
        );
      }

      for (let lIdx = 0; lIdx < TITANUS_MINI_LASER_COUNT; lIdx++) {
        const mAng = ship.angle + (lIdx * Math.PI * 2) / TITANUS_MINI_LASER_COUNT;
        const fromX = ship.x + Math.cos(mAng) * (TITANUS_VISUAL_RADIUS * 0.78);
        const fromY = ship.y + Math.sin(mAng) * (TITANUS_VISUAL_RADIUS * 0.78);
        let aimAng = mAng;
        if (shipsInRange.length > 0) {
          const ts = shipsInRange[lIdx % shipsInRange.length];
          aimAng = Math.atan2(ts.y - fromY, ts.x - fromX);
        } else if (defsInRange.length > 0) {
          const td = defsInRange[lIdx % defsInRange.length];
          aimAng = Math.atan2(td.y - fromY, td.x - fromX);
        } else if (basesInRange.length > 0) {
          const tb = basesInRange[lIdx % basesInRange.length];
          aimAng = Math.atan2(tb.y - fromY, tb.x - fromX);
        }
        ship.titanusMiniLaserAngles[lIdx] = lerpAngle(
          ship.titanusMiniLaserAngles[lIdx] ?? aimAng,
          aimAng,
          0.38
        );
      }

      // Arma 1: 4 Cañones Robustos combinados con la forma de la nave (lanzan bolas de plasma verdoso con poder base 200 + 15%/nivel)
      if (hasAnyTargetInRange && now - (ship.titanusLastGreenPlasmaAt || 0) >= 1850) {
        ship.titanusLastGreenPlasmaAt = now;
        for (let c = 0; c < TITANUS_GREEN_PLASMA_CANNON_COUNT; c++) {
          const mAng = ship.angle + greenMountAngles[c % greenMountAngles.length];
          const fromX = ship.x + Math.cos(mAng) * (TITANUS_VISUAL_RADIUS * 0.62);
          const fromY = ship.y + Math.sin(mAng) * (TITANUS_VISUAL_RADIUS * 0.62);

          if (basesInRange.length > 0 && (c === 0 || shipsInRange.length === 0)) {
            const tb = basesInRange[c % basesInRange.length];
            const shotAng = Math.atan2(tb.y - fromY, tb.x - fromX);
            ship.titanusGreenCannonAngles[c] = shotAng;
            const appliedDmg = inflictTitanusAttackOnBase(ship, tb, tStats.greenPlasmaPower);
            pushCombatFX({
              type: 'titanus_green_plasma',
              fromX,
              fromY,
              toX: tb.x + (Math.random() - 0.5) * 90,
              toY: tb.y + (Math.random() - 0.5) * 90,
              targetBaseId: tb.id,
              shooterAngle: shotAng,
              shooterSize: TITANUS_VISUAL_RADIUS,
              color: '#4ade80',
              secondaryColor: '#16a34a',
              damage: appliedDmg,
              evaded: false,
            });
          } else if (shipsInRange.length > 0) {
            const ts = shipsInRange[c % shipsInRange.length];
            const shotAng = Math.atan2(ts.y - fromY, ts.x - fromX);
            ship.titanusGreenCannonAngles[c] = shotAng;
            ts.lastUnderFireAt = now;
            ts.lastAttackerShipId = ship.id;
            const { didHit, evaded, netDamage } = resolveCombatHitAndDamage({
              attackerPower: tStats.greenPlasmaPower,
              attackerAccuracy: TITANUS_ACCURACY,
              defenderPower: ts.power,
              defenderEvasion: ts.evasion,
            });
            if (didHit) {
              ts.energy = Math.max(0, Number((ts.energy - netDamage).toFixed(2)));
            }
            pushCombatFX({
              type: 'titanus_green_plasma',
              fromX,
              fromY,
              toX: ts.x,
              toY: ts.y - 6,
              shooterAngle: shotAng,
              shooterSize: TITANUS_VISUAL_RADIUS,
              color: '#4ade80',
              secondaryColor: '#16a34a',
              damage: netDamage,
              evaded,
            });
          } else if (defsInRange.length > 0) {
            const td = defsInRange[c % defsInRange.length];
            const shotAng = Math.atan2(td.y - fromY, td.x - fromX);
            ship.titanusGreenCannonAngles[c] = shotAng;
            const defStats = getDefenseStatsForBaseLevel(td.def.typeId, td.base.level);
            const rawDmg = getDamageInflictedByPower(tStats.greenPlasmaPower);
            const red = getDamageReductionByPower(defStats.power);
            const netDmg = Math.max(0.5, Number((rawDmg - red).toFixed(2)));
            td.def.energy = Math.max(0, Number((td.def.energy - netDmg).toFixed(2)));
            pushCombatFX({
              type: 'titanus_green_plasma',
              fromX,
              fromY,
              toX: td.x,
              toY: td.y,
              shooterAngle: shotAng,
              shooterSize: TITANUS_VISUAL_RADIUS,
              color: '#4ade80',
              secondaryColor: '#16a34a',
              damage: netDmg,
              evaded: false,
            });
            if (td.def.energy <= 0) {
              td.base.defenses = td.base.defenses.filter((d) => d.id !== td.def.id);
            }
          }
        }
      }

      // Arma 2: 6 Lanzadores de Plasma Solar (poder base 50 + 15%/nivel)
      if (hasAnyTargetInRange && now - (ship.titanusLastSolarPlasmaAt || 0) >= 1250) {
        ship.titanusLastSolarPlasmaAt = now;
        for (let sIdx = 0; sIdx < TITANUS_SOLAR_PLASMA_COUNT; sIdx++) {
          const mAng = ship.angle + (sIdx * Math.PI * 2) / TITANUS_SOLAR_PLASMA_COUNT;
          const fromX = ship.x + Math.cos(mAng) * (TITANUS_VISUAL_RADIUS * 0.54);
          const fromY = ship.y + Math.sin(mAng) * (TITANUS_VISUAL_RADIUS * 0.54);

          if (shipsInRange.length > 0) {
            const ts = shipsInRange[sIdx % shipsInRange.length];
            const shotAng = Math.atan2(ts.y - fromY, ts.x - fromX);
            ship.titanusSolarLauncherAngles[sIdx] = shotAng;
            ts.lastUnderFireAt = now;
            ts.lastAttackerShipId = ship.id;
            const { didHit, evaded, netDamage } = resolveCombatHitAndDamage({
              attackerPower: tStats.solarPlasmaPower,
              attackerAccuracy: TITANUS_ACCURACY,
              defenderPower: ts.power,
              defenderEvasion: ts.evasion,
            });
            if (didHit) {
              ts.energy = Math.max(0, Number((ts.energy - netDamage).toFixed(2)));
            }
            pushCombatFX({
              type: 'titanus_solar_plasma',
              fromX,
              fromY,
              toX: ts.x,
              toY: ts.y - 6,
              shooterAngle: shotAng,
              shooterSize: TITANUS_VISUAL_RADIUS,
              color: '#facc15',
              secondaryColor: '#fb923c',
              damage: netDamage,
              evaded,
            });
          } else if (defsInRange.length > 0) {
            const td = defsInRange[sIdx % defsInRange.length];
            const shotAng = Math.atan2(td.y - fromY, td.x - fromX);
            ship.titanusSolarLauncherAngles[sIdx] = shotAng;
            const defStats = getDefenseStatsForBaseLevel(td.def.typeId, td.base.level);
            const rawDmg = getDamageInflictedByPower(tStats.solarPlasmaPower);
            const red = getDamageReductionByPower(defStats.power);
            const netDmg = Math.max(0.5, Number((rawDmg - red).toFixed(2)));
            td.def.energy = Math.max(0, Number((td.def.energy - netDmg).toFixed(2)));
            pushCombatFX({
              type: 'titanus_solar_plasma',
              fromX,
              fromY,
              toX: td.x,
              toY: td.y,
              shooterAngle: shotAng,
              shooterSize: TITANUS_VISUAL_RADIUS,
              color: '#facc15',
              secondaryColor: '#fb923c',
              damage: netDmg,
              evaded: false,
            });
            if (td.def.energy <= 0) {
              td.base.defenses = td.base.defenses.filter((d) => d.id !== td.def.id);
            }
          } else if (basesInRange.length > 0 && sIdx < 2) {
            const tb = basesInRange[sIdx % basesInRange.length];
            const shotAng = Math.atan2(tb.y - fromY, tb.x - fromX);
            ship.titanusSolarLauncherAngles[sIdx] = shotAng;
            const appliedDmg = inflictTitanusAttackOnBase(ship, tb, tStats.solarPlasmaPower);
            pushCombatFX({
              type: 'titanus_solar_plasma',
              fromX,
              fromY,
              toX: tb.x + (Math.random() - 0.5) * 80,
              toY: tb.y + (Math.random() - 0.5) * 80,
              targetBaseId: tb.id,
              shooterAngle: shotAng,
              shooterSize: TITANUS_VISUAL_RADIUS,
              color: '#facc15',
              secondaryColor: '#fb923c',
              damage: appliedDmg,
              evaded: false,
            });
          }
        }
      }

      // Arma 3: 10 Pequeños Disparadores Láser Cortos alrededor en puntos estratégicos (poder base 12 + 15%/nivel)
      if (hasAnyTargetInRange && now - (ship.titanusLastMiniLaserAt || 0) >= 760) {
        ship.titanusLastMiniLaserAt = now;
        for (let lIdx = 0; lIdx < TITANUS_MINI_LASER_COUNT; lIdx++) {
          const mAng = ship.angle + (lIdx * Math.PI * 2) / TITANUS_MINI_LASER_COUNT;
          const fromX = ship.x + Math.cos(mAng) * (TITANUS_VISUAL_RADIUS * 0.78);
          const fromY = ship.y + Math.sin(mAng) * (TITANUS_VISUAL_RADIUS * 0.78);

          if (shipsInRange.length > 0) {
            const ts = shipsInRange[lIdx % shipsInRange.length];
            const shotAng = Math.atan2(ts.y - fromY, ts.x - fromX);
            ship.titanusMiniLaserAngles[lIdx] = shotAng;
            ts.lastUnderFireAt = now;
            ts.lastAttackerShipId = ship.id;
            const { didHit, evaded, netDamage } = resolveCombatHitAndDamage({
              attackerPower: tStats.miniLaserPower,
              attackerAccuracy: TITANUS_ACCURACY,
              defenderPower: ts.power,
              defenderEvasion: ts.evasion,
            });
            if (didHit) {
              ts.energy = Math.max(0, Number((ts.energy - netDamage).toFixed(2)));
            }
            pushCombatFX({
              type: 'titanus_mini_laser',
              fromX,
              fromY,
              toX: ts.x,
              toY: ts.y - 4,
              shooterAngle: shotAng,
              shooterSize: TITANUS_VISUAL_RADIUS,
              color: '#38bdf8',
              secondaryColor: '#e0f2fe',
              damage: netDamage,
              evaded,
            });
          } else if (defsInRange.length > 0) {
            const td = defsInRange[lIdx % defsInRange.length];
            const shotAng = Math.atan2(td.y - fromY, td.x - fromX);
            ship.titanusMiniLaserAngles[lIdx] = shotAng;
            const defStats = getDefenseStatsForBaseLevel(td.def.typeId, td.base.level);
            const rawDmg = getDamageInflictedByPower(tStats.miniLaserPower);
            const red = getDamageReductionByPower(defStats.power);
            const netDmg = Math.max(0.4, Number((rawDmg - red).toFixed(2)));
            td.def.energy = Math.max(0, Number((td.def.energy - netDmg).toFixed(2)));
            pushCombatFX({
              type: 'titanus_mini_laser',
              fromX,
              fromY,
              toX: td.x,
              toY: td.y,
              shooterAngle: shotAng,
              shooterSize: TITANUS_VISUAL_RADIUS,
              color: '#38bdf8',
              secondaryColor: '#e0f2fe',
              damage: netDmg,
              evaded: false,
            });
            if (td.def.energy <= 0) {
              td.base.defenses = td.base.defenses.filter((d) => d.id !== td.def.id);
            }
          }
        }
      }

      // Arma 4: Super Arma en la parte superior (Cañón Grande con 10,000 de vida base + 15%/nivel)
      // Carga energía y lanza un Super Rayo de Plasma azul con blanco hacia cualquier dirección que decida
      // (No lo dispara si está huyendo al <= 10% de vida o si el Cañón Grande fue destruido)
      const canUseBigCannon =
        ship.titanusPhase === 'roaming' && (ship.titanusBigCannonEnergy || 0) > 0;
      if (canUseBigCannon) {
        if (!ship.titanusSuperRayChargeStartedAt) {
          if (now - (ship.titanusLastSuperRayAt || 0) >= 13_500) {
            ship.titanusSuperRayChargeStartedAt = now;
            // En cada disparo del Cañón Grande, Titanus toma la decisión de hacia dónde disparar
            const allActiveBases = shipZoneBases.filter((b) => !b.isDestroyed && b.energy > 0);
            ship.titanusSuperRayTargetAngle = decideTitanusBigCannonAngle({
              titanusX: ship.x,
              titanusY: ship.y,
              shipsInRange,
              basesInRange,
              allActiveBases,
            });
          }
        } else if (now - ship.titanusSuperRayChargeStartedAt >= 2200) {
          const fireAngle =
            typeof ship.titanusSuperRayTargetAngle === 'number'
              ? ship.titanusSuperRayTargetAngle
              : ship.angle;
          ship.titanusSuperRayChargeStartedAt = null;
          ship.titanusLastSuperRayAt = now;
          const bigCannonMuzzle = getTitanusBigCannonMuzzleWorldPoint(ship.x, ship.y, fireAngle);
          tState.superRays.push({
            id: `titanus-super-ray-${now}-${Math.random().toString(36).slice(2, 6)}`,
            x: bigCannonMuzzle.x,
            y: bigCannonMuzzle.y,
            startX: bigCannonMuzzle.x,
            startY: bigCannonMuzzle.y,
            angle: fireAngle,
            spawnedAt: now,
            distanceTraveled: 0,
            radius: TITANUS_SUPER_RAY_RADIUS,
            titanusLevel: tStats.level,
            firstBaseImpactAt: null,
            hitEntityLastTickAt: {},
          });
          pushCombatFX({
            type: 'titanus_super_ray_flash',
            fromX: bigCannonMuzzle.x,
            fromY: bigCannonMuzzle.y,
            toX: bigCannonMuzzle.x + Math.cos(fireAngle) * 180,
            toY: bigCannonMuzzle.y + Math.sin(fireAngle) * 180,
            shooterAngle: fireAngle,
            shooterSize: TITANUS_SUPER_RAY_RADIUS,
            color: '#38bdf8',
            secondaryColor: '#ffffff',
            damage: tStats.superRayCorePower,
            evaded: false,
          });
        }
      } else {
        ship.titanusSuperRayChargeStartedAt = null;
      }

      continue;
    }

    // ========================================================================
    // LÓGICA DE NAVE PIRATA (No pertenece a ningún jugador · Tamaño 45 · Niveles 1 a 5: +15% Vida y Poder por nivel)
    // ========================================================================
    if (ship.isPirate) {
      const zonePirateSchedule = getZonePirateSchedule(shipZoneId);
      const pirateStats = getPirateStatsForLevel(ship.level || PIRATE_MIN_LEVEL);
      ship.level = pirateStats.level;
      ship.maxEnergy = pirateStats.maxEnergy;
      ship.power = pirateStats.plasmaCannonPower;
      if (!Array.isArray(ship.pirateAlertedBaseIds)) ship.pirateAlertedBaseIds = [];
      if (!Array.isArray(ship.pirateConsideredBaseIds)) ship.pirateConsideredBaseIds = [];
      if (typeof ship.pirateBasesRobbed !== 'number') ship.pirateBasesRobbed = 0;
      if (
        typeof ship.pirateStoredBlocks !== 'number' ||
        !Number.isFinite(ship.pirateStoredBlocks)
      ) {
        ship.pirateStoredBlocks = pirateStats.initialBlocks;
      }
      if (
        typeof ship.pirateHitCounter !== 'number' ||
        !Number.isFinite(ship.pirateHitCounter)
      ) {
        ship.pirateHitCounter = 0;
      }
      const minPirateCargoCap = PIRATE_STEAL_MAX_CRYSTALS * PIRATE_MAX_BASES_ROBBED;
      if (!ship.cargoCapacity || ship.cargoCapacity < minPirateCargoCap) {
        ship.cargoCapacity = minPirateCargoCap;
      }
      if (typeof ship.pirateRoamingAngle !== 'number' || !Number.isFinite(ship.pirateRoamingAngle)) {
        ship.pirateRoamingAngle = ship.angle;
      }

      if (shouldPirateActivateEscapeBooster(ship.energy, ship.maxEnergy)) {
        ship.pirateBoosterActive = true;
        ship.pirateState = 'fleeing';
        ship.pirateStealStartedAt = null;
        ship.targetBaseId = null;
      }

      if (!ship.pirateSpawnedAt) {
        ship.pirateSpawnedAt = now;
      }
      const pirateActiveElapsedMs = Math.max(0, now - ship.pirateSpawnedAt);
      if (
        ship.pirateBasesRobbed >= PIRATE_MAX_BASES_ROBBED ||
        pirateActiveElapsedMs >= getEffectivePirateActiveDurationMs()
      ) {
        disappearedPirateIds.add(ship.id);
        const slot = zonePirateSchedule.find(
          (sl) => sl.slotIndex === ship.pirateSlotIndex || sl.activeShipId === ship.id
        );
        if (slot) {
          slot.activeShipId = null;
          slot.nextSpawnAt = getNextPirateRespawnTimestamp(now);
          slot.nextSpawnLevel = getNextPirateLevelAfterCycle(
            ship.level || slot.nextSpawnLevel || PIRATE_MIN_LEVEL,
            'escaped'
          );
        }
        worldDirty = true;
        continue;
      }

      // 3. Cuando han robado crystal, lo tienen almacenado y se van restableciendo con él
      // mientras tienen, mientras no están robando y mientras van recorriendo:
      // Por cada 1 crystal usado recupera 3 de vida.
      const isCurrentlyStealingOnBase =
        ship.pirateState === 'raiding_base' &&
        typeof ship.pirateStealStartedAt === 'number' &&
        ship.pirateStealStartedAt > 0;

      if (
        !isCurrentlyStealingOnBase &&
        !ship.pirateBoosterActive &&
        ship.cargoCrystals > 0 &&
        ship.energy < ship.maxEnergy &&
        Math.hypot(ship.vx, ship.vy) > 10
      ) {
        const crystalsToConsume = Math.max(0.25, 3.0 * dtSec);
        const healRes = recoverPirateEnergyWithCrystals({
          currentEnergy: ship.energy,
          maxEnergy: ship.maxEnergy,
          storedCrystals: ship.cargoCrystals,
          crystalsToUse: crystalsToConsume,
        });
        if (healRes.crystalsUsed > 0) {
          ship.cargoCrystals = healRes.updatedCrystals;
          ship.energy = healRes.updatedEnergy;
        }
      }

      // 4. Velocidad normal 150, impactos de disparos la ralentizan a 125, propulsor al 7% la duplica a 300
      const basePirateSpeed = getPirateEffectiveSpeed({
        energy: ship.energy,
        maxEnergy: ship.maxEnergy,
        boosterActive: ship.pirateBoosterActive,
        lastUnderFireAt: ship.lastUnderFireAt,
        nowMs: now,
      });
      ship.speed = basePirateSpeed;
      const pirateSpeed = basePirateSpeed * world.combatSpeedMultiplier;

      // 5. Detección de bases a 10,000 u mientras va navegando:
      // - Envía alerta de pirata con sonido de advertencia a esa base
      // - La nave pirata decide sí o no ir a robarle a esa base (cualquiera que sea la base)
      for (const b of shipZoneBases) {
        if (
          b.isDestroyed ||
          b.energy <= 0 ||
          isOwnerUnderAwayMode(b.ownerId, now) ||
          battleRoomByBaseId.has(b.id)
        ) {
          continue;
        }
        const distToBase = Math.hypot(b.x - ship.x, b.y - ship.y);
        if (distToBase <= PIRATE_BASE_DETECTION_DISTANCE) {
          if (!ship.pirateAlertedBaseIds.includes(b.id)) {
            ship.pirateAlertedBaseIds.push(b.id);
            if (b.ownerId && world.players[b.ownerId] && !b.ownerId.startsWith('faction-')) {
              pushGalaxyMessage({
                recipientId: b.ownerId,
                senderId: ship.ownerId,
                senderName: ship.pirateName || ship.ownerName,
                subject: `¡ALERTA DE NAVE PIRATA A 10,000 U! — ${ship.pirateName || 'Corsario Pirata'}`,
                body: `¡Advertencia de incursión pirata! La nave pirata ${ship.pirateName || 'Corsario Pirata'} ha sido detectada a ${Math.round(distToBase)} u de tu Base Estelar ${b.name} [${Math.round(ship.x)}, ${Math.round(ship.y)}]. Busca posarse sobre las bases para robar entre ${PIRATE_STEAL_MIN_CRYSTALS} y ${PIRATE_STEAL_MAX_CRYSTALS} de Cristal. ¡Es enemiga de todos y puedes atacarla sin declarar la guerra!`,
                category: 'pirate_alert',
                urgent: true,
                read: false,
                alertDismissed: false,
                relatedBaseId: b.id,
                relatedBaseName: b.name,
                relatedBaseX: Math.round(ship.x),
                relatedBaseY: Math.round(ship.y),
              });
            }
          }

          if (
            ship.pirateState === 'roaming' &&
            !ship.pirateBoosterActive &&
            !ship.pirateConsideredBaseIds.includes(b.id)
          ) {
            ship.pirateConsideredBaseIds.push(b.id);
            // Decide aleatoriamente sí o no ir a asentarse encima de esta base para robarle cristal, cualquiera que sea la base
            const decidesToSteal = Math.random() < 0.65;
            if (decidesToSteal) {
              ship.pirateState = 'raiding_base';
              ship.targetBaseId = b.id;
              ship.pirateStealStartedAt = null;
            }
          }
        } else if (distToBase > PIRATE_BASE_DETECTION_DISTANCE + 3000) {
          ship.pirateAlertedBaseIds = ship.pirateAlertedBaseIds.filter((id) => id !== b.id);
          ship.pirateConsideredBaseIds = ship.pirateConsideredBaseIds.filter((id) => id !== b.id);
        }
      }

      // 6. Movimiento de la nave pirata:
      // - 'fleeing': con propulsor activo al <=7% de vida, se va en línea recta sin detenerse hasta salir de la franja de bases y desaparece
      // - 'raiding_base': va directo a asentarse encima de la base elegida (cualquiera que sea la base), dura ~7 segundos encima robando entre 10 y 500 de cristal, luego sale y sigue su ruta
      // - 'roaming': navega en línea recta en la dirección que eligió
      if (ship.pirateState === 'fleeing') {
        ship.pirateStealStartedAt = null;
        ship.targetBaseId = null;
        const centerX = shipZoneBounds.centerX;
        const centerY = shipZoneBounds.centerY;
        const outwardAng =
          Math.hypot(ship.x - centerX, ship.y - centerY) > 500
            ? Math.atan2(ship.y - centerY, ship.x - centerX)
            : ship.pirateRoamingAngle;
        ship.pirateRoamingAngle = outwardAng;
        ship.angle = lerpAngle(ship.angle, outwardAng, 0.45);
        ship.vx = Math.cos(ship.angle) * pirateSpeed;
        ship.vy = Math.sin(ship.angle) * pirateSpeed;
        ship.x += ship.vx * dtSec;
        ship.y += ship.vy * dtSec;

        if (isPointOutsideBaseBand(ship.x, ship.y, shipZoneBandBounds)) {
          disappearedPirateIds.add(ship.id);
          const slot = zonePirateSchedule.find(
            (sl) => sl.slotIndex === ship.pirateSlotIndex || sl.activeShipId === ship.id
          );
          if (slot) {
            slot.activeShipId = null;
            slot.nextSpawnAt = getNextPirateRespawnTimestamp(now);
            slot.nextSpawnLevel = getNextPirateLevelAfterCycle(
              ship.level || slot.nextSpawnLevel || PIRATE_MIN_LEVEL,
              'escaped'
            );
          }
          worldDirty = true;
          continue;
        }
      } else if (ship.pirateState === 'raiding_base' && ship.targetBaseId) {
        const raidBase = baseById.get(ship.targetBaseId);
        if (!raidBase || raidBase.isDestroyed || raidBase.energy <= 0 || isOwnerUnderAwayMode(raidBase.ownerId, now)) {
          ship.pirateState = 'roaming';
          ship.targetBaseId = null;
          ship.pirateStealStartedAt = null;
        } else {
          const dxBase = raidBase.x - ship.x;
          const dyBase = raidBase.y - ship.y;
          const distToBaseCenter = Math.hypot(dxBase, dyBase);

          if (distToBaseCenter > 22 && !ship.pirateStealStartedAt) {
            const desiredAng = Math.atan2(dyBase, dxBase);
            ship.angle = lerpAngle(ship.angle, desiredAng, 0.48);
            const stepDist = Math.min(distToBaseCenter, pirateSpeed * dtSec);
            ship.vx = Math.cos(ship.angle) * pirateSpeed;
            ship.vy = Math.sin(ship.angle) * pirateSpeed;
            ship.x += (dxBase / Math.max(1, distToBaseCenter)) * stepDist;
            ship.y += (dyBase / Math.max(1, distToBaseCenter)) * stepDist;
          } else {
            // La nave pirata DEBE asentarse directamente encima de la base para poder robarle crystal, cualquiera que sea la base
            ship.x = raidBase.x;
            ship.y = raidBase.y;
            ship.vx = 0;
            ship.vy = 0;
            if (!ship.pirateStealStartedAt) {
              ship.pirateStealStartedAt = now;
              const ownerP = raidBase.ownerId ? world.players[raidBase.ownerId] : null;
              const availableCrystals = ownerP
                ? Math.max(ownerP.crystals, raidBase.storedCrystals)
                : Math.max(raidBase.storedCrystals, raidBase.crystalNode?.remaining || 0);
              ship.piratePlannedStealAmount = calculatePirateCrystalStealAmount(availableCrystals);
            }
            if (now - ship.pirateStealStartedAt >= PIRATE_STEAL_DURATION_MS) {
              const ownerP = raidBase.ownerId ? world.players[raidBase.ownerId] : null;
              const currentAvailable = ownerP
                ? Math.max(ownerP.crystals, raidBase.storedCrystals)
                : Math.max(raidBase.storedCrystals, raidBase.crystalNode?.remaining || 0);
              const planned =
                ship.piratePlannedStealAmount && ship.piratePlannedStealAmount > 0
                  ? ship.piratePlannedStealAmount
                  : calculatePirateCrystalStealAmount(currentAvailable);
              const stolen = Math.max(0, Math.min(Math.floor(currentAvailable), planned));
              if (stolen > 0) {
                if (ownerP) {
                  ownerP.crystals = Math.max(0, ownerP.crystals - stolen);
                }
                if (raidBase.storedCrystals > 0) {
                  raidBase.storedCrystals = Math.max(0, raidBase.storedCrystals - stolen);
                } else if (!ownerP && raidBase.crystalNode && raidBase.crystalNode.remaining > 0) {
                  raidBase.crystalNode.remaining = Math.max(
                    0,
                    raidBase.crystalNode.remaining - stolen
                  );
                }
                ship.cargoCrystals = Math.round(ship.cargoCrystals + stolen);
                if (ownerP && !ownerP.id.startsWith('faction-')) {
                  pushGalaxyMessage({
                    recipientId: ownerP.id,
                    senderId: ship.ownerId,
                    senderName: ship.pirateName || ship.ownerName,
                    subject: `¡Saqueo Pirata en ${raidBase.name}! (-${stolen} Cristal)`,
                    body: `La nave pirata ${ship.pirateName || 'Corsario Pirata'} se asentó encima de tu base ${raidBase.name} durante 7 segundos y robó ${stolen} Cristales Energéticos antes de continuar su ruta.`,
                    category: 'pirate_alert',
                    urgent: false,
                    read: false,
                    alertDismissed: true,
                    relatedBaseId: raidBase.id,
                    relatedBaseName: raidBase.name,
                    relatedBaseX: raidBase.x,
                    relatedBaseY: raidBase.y,
                  });
                }
              }
              ship.pirateBasesRobbed = (ship.pirateBasesRobbed || 0) + 1;
              ship.pirateStealStartedAt = null;
              ship.piratePlannedStealAmount = 0;
              ship.targetBaseId = null;

              if (ship.pirateBasesRobbed >= PIRATE_MAX_BASES_ROBBED) {
                disappearedPirateIds.add(ship.id);
                const slot = zonePirateSchedule.find(
                  (sl) => sl.slotIndex === ship.pirateSlotIndex || sl.activeShipId === ship.id
                );
                if (slot) {
                  slot.activeShipId = null;
                  slot.nextSpawnAt = getNextPirateRespawnTimestamp(now);
                  slot.nextSpawnLevel = getNextPirateLevelAfterCycle(
                    ship.level || slot.nextSpawnLevel || PIRATE_MIN_LEVEL,
                    'escaped'
                  );
                }
                worldDirty = true;
                continue;
              }

              // Cuando termina los ~7s encima de la base, sale y sigue su ruta en línea recta
              ship.pirateState = 'roaming';
              ship.angle = ship.pirateRoamingAngle;
            }
          }
        }
      } else {
        // Navegación en línea recta dentro de su zona
        if (
          ship.x < shipZoneBandBounds.minX + 600 ||
          ship.x > shipZoneBandBounds.maxX - 600 ||
          ship.y < shipZoneBandBounds.minY + 600 ||
          ship.y > shipZoneBandBounds.maxY - 600
        ) {
          const spanX = Math.max(8000, (shipZoneBandBounds.maxX - shipZoneBandBounds.minX) * 0.5);
          const spanY = Math.max(8000, (shipZoneBandBounds.maxY - shipZoneBandBounds.minY) * 0.5);
          const targetInwardX = shipZoneBounds.centerX + (Math.random() - 0.5) * spanX;
          const targetInwardY = shipZoneBounds.centerY + (Math.random() - 0.5) * spanY;
          ship.pirateRoamingAngle = Math.atan2(targetInwardY - ship.y, targetInwardX - ship.x);
          ship.pirateConsideredBaseIds = [];
        }
        ship.angle = lerpAngle(ship.angle, ship.pirateRoamingAngle, 0.35);
        ship.vx = Math.cos(ship.angle) * pirateSpeed;
        ship.vy = Math.sin(ship.angle) * pirateSpeed;
        const clampedPiratePos = clampPointToZoneBounds(
          ship.x + ship.vx * dtSec,
          ship.y + ship.vy * dtSec,
          shipZoneId,
          300
        );
        ship.x = clampedPiratePos.x;
        ship.y = clampedPiratePos.y;
      }

      // 7. Combate de la nave pirata contra naves Y defensas de base (con +15% poder en sus armas por cada nivel encima del Nivel 1):
      let pirateTargetShip: ShipInstance | null = null;
      let pirateMinShipDist = PIRATE_ATTACK_RANGE;
      const nearbyPirateCandidates = getNearbyShipsFromGrid(ship.x, ship.y, 1);
      for (let pi = 0; pi < nearbyPirateCandidates.length; pi++) {
        const other = nearbyPirateCandidates[pi];
        if (
          other.id === ship.id ||
          other.isPirate ||
          other.isTitanus ||
          other.isBlessCarrier ||
          other.isBless2Carrier ||
          other.blessProtectedTransit ||
          other.energy <= 0 ||
          isOwnerUnderAwayMode(other.ownerId, now) ||
          battleRoomByPlayerId.has(other.ownerId)
        ) {
          continue;
        }
        const d = Math.hypot(other.x - ship.x, other.y - ship.y);
        if (
          d <= pirateMinShipDist &&
          isTargetWithinPirateFireArc(
            ship.x,
            ship.y,
            ship.angle,
            other.x,
            other.y,
            PIRATE_FIRE_ARC_DEGREES
          )
        ) {
          pirateMinShipDist = d;
          pirateTargetShip = other;
        }
      }

      let pirateTargetDef: {
        base: StarBaseInstance;
        def: StarBaseInstance['defenses'][number];
        x: number;
        y: number;
        dist: number;
      } | null = null;
      let minDefDist = PIRATE_ATTACK_RANGE;
      for (const b of shipZoneBases) {
        if (
          b.isDestroyed ||
          b.energy <= 0 ||
          isOwnerUnderAwayMode(b.ownerId, now) ||
          battleRoomByBaseId.has(b.id)
        ) {
          continue;
        }
        if (
          Math.abs(b.x - ship.x) > PIRATE_ATTACK_RANGE + 1600 ||
          Math.abs(b.y - ship.y) > PIRATE_ATTACK_RANGE + 1600
        ) {
          continue;
        }
        for (const def of b.defenses) {
          if (def.energy <= 0) continue;
          const defDist = Math.max(
            MIN_FREE_DEFENSE_RADIUS,
            def.distance || (def.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS)
          );
          const dx = b.x + Math.cos(def.angleRad) * defDist;
          const dy = b.y + Math.sin(def.angleRad) * defDist;
          const d = Math.hypot(dx - ship.x, dy - ship.y);
          if (
            d <= minDefDist &&
            isTargetWithinPirateFireArc(
              ship.x,
              ship.y,
              ship.angle,
              dx,
              dy,
              PIRATE_FIRE_ARC_DEGREES
            )
          ) {
            minDefDist = d;
            pirateTargetDef = { base: b, def, x: dx, y: dy, dist: d };
          }
        }
      }

      // Disparo 1: Dos cañones lanza plasma en forma de bolas azules con plasma (Poder base 55 + 15% por nivel) en arco de 280°
      const pirateRafagasActive = Boolean(world.rafagasDisparos?.enabled);
      const pirateBurstEval = pirateRafagasActive
        ? evaluateShipBurstFireTick({
            nowMs: now,
            shipState: ship,
            profile: getEffectiveShipBurstFireProfile('pirate', world.rafagasDisparos),
            speedMultiplier: 1,
          })
        : null;
      const pirateCanFirePlasma = pirateRafagasActive
        ? Boolean(pirateBurstEval?.canFireNow)
        : now - ship.lastAttackAt >= 1150;
      if ((pirateTargetShip || pirateTargetDef) && pirateCanFirePlasma) {
        if (pirateRafagasActive && pirateBurstEval) {
          ship.lastAttackAt = pirateBurstEval.nextLastAttackAt;
          ship.burstShotsRemaining = pirateBurstEval.nextBurstShotsRemaining;
          ship.burstReloadUntil = pirateBurstEval.nextBurstReloadUntil;
        } else {
          ship.lastAttackAt = now;
        }
        const muzzle = getShipWeaponMuzzleWorldPoint(ship);
        const preferDefForPlasma =
          pirateTargetDef !== null &&
          (!pirateTargetShip || pirateTargetDef.dist <= pirateMinShipDist + 40);

        if (!preferDefForPlasma && pirateTargetShip) {
          pirateTargetShip.lastUnderFireAt = now;
          pirateTargetShip.lastAttackerShipId = ship.id;
          const { didHit, evaded, netDamage: dmg } = resolveCombatHitAndDamage({
            attackerPower: pirateStats.plasmaCannonPower,
            attackerAccuracy: 0.9,
            defenderPower: pirateTargetShip.power,
            defenderEvasion: pirateTargetShip.evasion,
          });
          if (didHit) {
            pirateTargetShip.energy = Math.max(
              0,
              Number((pirateTargetShip.energy - dmg).toFixed(2))
            );
          }
          pushCombatFX({
            type: 'pirate_plasma_ball',
            fromX: muzzle.x,
            fromY: muzzle.y,
            toX: pirateTargetShip.x,
            toY: pirateTargetShip.y - 8,
            shooterAngle: Math.atan2(pirateTargetShip.y - ship.y, pirateTargetShip.x - ship.x),
            shooterSize: PIRATE_SHIP_SIZE,
            color: '#38bdf8',
            secondaryColor: '#60a5fa',
            damage: dmg,
            evaded,
          });
        } else if (pirateTargetDef) {
          const { base: tb, def: tDef, x: tdx, y: tdy } = pirateTargetDef;
          const defStats = getDefenseStatsForBaseLevel(tDef.typeId, tb.level);
          const rawDmg = getDamageInflictedByPower(pirateStats.plasmaCannonPower);
          const red = getDamageReductionByPower(defStats.power);
          const netDmg = Math.max(0.5, Number((rawDmg - red).toFixed(2)));
          tDef.energy = Math.max(0, Number((tDef.energy - netDmg).toFixed(2)));
          pushCombatFX({
            type: 'pirate_plasma_ball',
            fromX: muzzle.x,
            fromY: muzzle.y,
            toX: tdx,
            toY: tdy - 6,
            shooterAngle: Math.atan2(tdy - ship.y, tdx - ship.x),
            shooterSize: PIRATE_SHIP_SIZE,
            color: '#38bdf8',
            secondaryColor: '#60a5fa',
            damage: netDmg,
            evaded: false,
          });
          if (tDef.energy <= 0) {
            const defSpec = DEFENSE_CATALOG[tDef.typeId];
            pushCombatFX({
              type: 'defense_destruction',
              fromX: tdx,
              fromY: tdy,
              toX: tdx,
              toY: tdy,
              defenseTypeId: tDef.typeId,
              shooterAngle: tDef.angleRad,
              shooterSize: getDefenseSpacingRadius(tDef.typeId),
              color: defSpec.color,
              secondaryColor: '#e2e8f0',
              damage: netDmg,
              evaded: false,
            });
            tb.defenses = tb.defenses.filter((d) => d.id !== tDef.id);
          }
        }
      }

      // Disparo 2: Pequeños disparadores láser cortos (Poder base 18 + 15% por nivel) en varias direcciones hasta 280 grados
      if ((pirateTargetDef || pirateTargetShip) && now - (ship.lastShortLaserAt || 0) >= 680) {
        ship.lastShortLaserAt = now;
        const muzzle = getShipWeaponMuzzleWorldPoint(ship);
        if (pirateTargetDef && pirateTargetDef.def.energy > 0) {
          const { base: tb, def: tDef, x: tdx, y: tdy } = pirateTargetDef;
          const defStats = getDefenseStatsForBaseLevel(tDef.typeId, tb.level);
          const rawDmg = getDamageInflictedByPower(pirateStats.shortLaserPower);
          const red = getDamageReductionByPower(defStats.power);
          const netDmg = Math.max(0.5, Number((rawDmg - red).toFixed(2)));
          tDef.energy = Math.max(0, Number((tDef.energy - netDmg).toFixed(2)));
          pushCombatFX({
            type: 'pirate_short_laser',
            fromX: muzzle.x,
            fromY: muzzle.y,
            toX: tdx,
            toY: tdy - 6,
            shooterAngle: Math.atan2(tdy - ship.y, tdx - ship.x),
            shooterSize: PIRATE_SHIP_SIZE,
            color: '#67e8f9',
            secondaryColor: '#bae6fd',
            damage: netDmg,
            evaded: false,
          });
          if (tDef.energy <= 0) {
            const defSpec = DEFENSE_CATALOG[tDef.typeId];
            pushCombatFX({
              type: 'defense_destruction',
              fromX: tdx,
              fromY: tdy,
              toX: tdx,
              toY: tdy,
              defenseTypeId: tDef.typeId,
              shooterAngle: tDef.angleRad,
              shooterSize: getDefenseSpacingRadius(tDef.typeId),
              color: defSpec.color,
              secondaryColor: '#e2e8f0',
              damage: netDmg,
              evaded: false,
            });
            tb.defenses = tb.defenses.filter((d) => d.id !== tDef.id);
          }
        } else if (pirateTargetShip && pirateTargetShip.energy > 0) {
          pirateTargetShip.lastUnderFireAt = now;
          pirateTargetShip.lastAttackerShipId = ship.id;
          const { didHit, evaded, netDamage: dmg } = resolveCombatHitAndDamage({
            attackerPower: pirateStats.shortLaserPower,
            attackerAccuracy: 0.92,
            defenderPower: pirateTargetShip.power,
            defenderEvasion: pirateTargetShip.evasion,
          });
          if (didHit) {
            pirateTargetShip.energy = Math.max(
              0,
              Number((pirateTargetShip.energy - dmg).toFixed(2))
            );
          }
          pushCombatFX({
            type: 'pirate_short_laser',
            fromX: muzzle.x,
            fromY: muzzle.y,
            toX: pirateTargetShip.x,
            toY: pirateTargetShip.y - 8,
            shooterAngle: Math.atan2(pirateTargetShip.y - ship.y, pirateTargetShip.x - ship.x),
            shooterSize: PIRATE_SHIP_SIZE,
            color: '#67e8f9',
            secondaryColor: '#bae6fd',
            damage: dmg,
            evaded,
          });
        }
      }

      continue;
    }

    if (ship.upgradeCompletesAt && now >= ship.upgradeCompletesAt) {
      ship.level = Math.min(MAX_SHIP_LEVEL, ship.upgradeTargetLevel || ship.level + 1);
      ship.upgradeStartedAt = null;
      ship.upgradeCompletesAt = null;
      ship.upgradeTargetLevel = null;
      const nextStats = getShipStatsForLevel(ship.typeId, ship.level);
      ship.maxEnergy = nextStats.maxEnergy;
      ship.energy = nextStats.maxEnergy;
      ship.power = nextStats.power;
      ship.speed = nextStats.speed;
      ship.evasion = nextStats.evasion;
      ship.accuracy = nextStats.accuracy;
      ship.cargoCapacity = nextStats.cargoCapacity;
      worldDirty = true;
    }

    const spec = SHIP_CATALOG[ship.typeId];
    const stats = getShipStatsForLevel(ship.typeId, ship.level);
    const homeBase = baseById.get(ship.baseId);
    if (!homeBase) continue;
    const homeBaseZoneId = getBaseZoneId(homeBase);
    if (ship.zoneId !== homeBaseZoneId) {
      ship.zoneId = homeBaseZoneId;
      worldDirty = true;
    }
    if (!spec.isHarvester && getZoneIdForPoint(ship.x, ship.y) !== homeBaseZoneId) {
      const clampedPos = clampPointToZoneBounds(ship.x, ship.y, homeBaseZoneId, 240);
      ship.x = clampedPos.x;
      ship.y = clampedPos.y;
      worldDirty = true;
    }

    // Sync ship speed (+2% per level), harvester crystal capacity (5 + 2*(level-1)), and ensure Cruiser has no special powers
    ship.speed = stats.speed;
    ship.cargoCapacity = stats.cargoCapacity;
    ship.activePowerId = null;
    ship.activePowerUntil = 0;
    if (ship.equippedPowers.length > 0) {
      ship.equippedPowers = [];
    }

    const isShipCryoFrozen =
      typeof ship.frozenUntil === 'number' && ship.frozenUntil > now;
    const cryoSpeedMult = isShipCryoFrozen ? 1 - FREEZING_TOWER_SLOW_RATIO : 1;
    const effectiveSpeed = ship.speed * world.combatSpeedMultiplier * cryoSpeedMult;
    const effectivePower = ship.power;
    const effectiveAccuracy = ship.accuracy;

    // 0. Tránsito protegido de nave intercambiada desde la Nave "Bless" hacia la base compradora:
    // Viaja a su velocidad de Nivel 1 cubierta por un escudo de plasma semi-transparente anti-ataques
    // hasta llegar a 50 u de la base compradora.
    if (ship.blessProtectedTransit) {
      const stopRadius = STAR_BASE_OUTER_RADIUS + BLESS_SHIP_DELIVERY_STOP_DISTANCE; // 216 + 50 = 266 u
      const approachAng = Math.atan2(ship.y - homeBase.y, ship.x - homeBase.x);
      const destX =
        ship.targetX ?? Math.round(homeBase.x + Math.cos(approachAng) * stopRadius);
      const destY =
        ship.targetY ?? Math.round(homeBase.y + Math.sin(approachAng) * stopRadius);
      const dx = destX - ship.x;
      const dy = destY - ship.y;
      const distToDest = Math.hypot(dx, dy);
      const distToBaseEdge = Math.max(
        0,
        Math.hypot(ship.x - homeBase.x, ship.y - homeBase.y) - STAR_BASE_OUTER_RADIUS
      );

      if (distToDest > 20 && distToBaseEdge > BLESS_SHIP_DELIVERY_STOP_DISTANCE + 12) {
        ship.angle = lerpAngle(ship.angle, Math.atan2(dy, dx), 0.45);
        ship.vx = Math.cos(ship.angle) * effectiveSpeed;
        ship.vy = Math.sin(ship.angle) * effectiveSpeed;
        ship.x += ship.vx * dtSec;
        ship.y += ship.vy * dtSec;
      } else {
        // Llegó a 50 u de la base: desactivar cubierta de plasma de tránsito e integrarse a la flota de la base
        ship.blessProtectedTransit = false;
        ship.blessDeliveryBaseId = null;
        ship.vx = 0;
        ship.vy = 0;
        ship.order = spec.isHarvester ? 'harvest' : 'defend';
        ship.targetX = null;
        ship.targetY = null;
        worldDirty = true;
      }
      continue;
    }

    // 1. Harvester Logic (Recolector: Nivel 1 recolecta 5 cristal, +2 cristal por nivel, 7s minando, acomodándose alrededor del nodo por encima, debajo y a los lados sin importar la cantidad de recolectores)
    if (spec.isHarvester) {
      const node = homeBase.crystalNode;
      const isNodeReady = node.depletedAt === null && node.remaining > 0;
      const baseHarvesters = harvestersByBaseId.get(homeBase.id) || [ship];
      const harvesterIdx = harvesterSlotIndexByShipId.get(ship.id) ?? 0;
      const totalBaseHarvesters = Math.max(1, baseHarvesters.length);
      const effectiveMiningDurationMs = Math.round(HARVESTER_MINING_DURATION_MS / cryoSpeedMult);
      const effectiveDepositDurationMs = Math.round(HARVESTER_DEPOSIT_DURATION_MS / cryoSpeedMult);
      if (Math.hypot(ship.x - homeBase.x, ship.y - homeBase.y) > 950) {
        const snapSlot = getHarvesterCrystalSlotPosition(
          node.x,
          node.y,
          harvesterIdx,
          totalBaseHarvesters
        );
        ship.x = snapSlot.x;
        ship.y = snapSlot.y;
        ship.vx = 0;
        ship.vy = 0;
        worldDirty = true;
      }

      if (ship.cargoCrystals < ship.cargoCapacity && isNodeReady && !ship.depositingStartedAt) {
        const slot = getHarvesterCrystalSlotPosition(
          node.x,
          node.y,
          harvesterIdx,
          totalBaseHarvesters
        );
        const dxSlot = slot.x - ship.x;
        const dySlot = slot.y - ship.y;
        const distToSlot = Math.hypot(dxSlot, dySlot);
        const distToNodeCenter = Math.hypot(node.x - ship.x, node.y - ship.y);

        if (distToSlot > 18 && distToNodeCenter > slot.slotRadius + 24) {
          ship.miningStartedAt = null;
          ship.angle = lerpAngle(ship.angle, Math.atan2(dySlot, dxSlot), 0.45 * cryoSpeedMult);
          ship.vx = Math.cos(ship.angle) * effectiveSpeed;
          ship.vy = Math.sin(ship.angle) * effectiveSpeed;
          ship.x += ship.vx * dtSec;
          ship.y += ship.vy * dtSec;
        } else {
          ship.x += (slot.x - ship.x) * 0.42;
          ship.y += (slot.y - ship.y) * 0.42;
          ship.vx = 0;
          ship.vy = 0;
          ship.angle = lerpAngle(
            ship.angle,
            Math.atan2(node.y - ship.y, node.x - ship.x),
            0.45 * cryoSpeedMult
          );
          if (typeof ship.miningStartedAt !== 'number' || !ship.miningStartedAt) {
            ship.miningStartedAt = now;
          }
          if (now - ship.miningStartedAt >= effectiveMiningDurationMs) {
            const spaceLeft = Math.max(0, ship.cargoCapacity - ship.cargoCrystals);
            const res = harvestFromCrystalNode(node, spaceLeft, now, homeBase.level);
            homeBase.crystalNode = res.updatedNode;
            ship.cargoCrystals += res.extracted;
            ship.miningStartedAt = null;
          }
        }
      } else if (ship.cargoCrystals > 0 || ship.depositingStartedAt) {
        ship.miningStartedAt = null;
        const dockPos = getHarvesterBaseDockPosition(
          homeBase.x,
          homeBase.y,
          node.x,
          node.y,
          harvesterIdx
        );
        const dxDock = dockPos.x - ship.x;
        const dyDock = dockPos.y - ship.y;
        const distToDock = Math.hypot(dxDock, dyDock);
        const distToBaseCenter = Math.hypot(homeBase.x - ship.x, homeBase.y - ship.y);

        if (distToDock > 16 && distToBaseCenter > HARVESTER_BASE_DOCK_DISTANCE + 16) {
          ship.depositingStartedAt = null;
          ship.angle = lerpAngle(ship.angle, Math.atan2(dyDock, dxDock), 0.45 * cryoSpeedMult);
          ship.vx = Math.cos(ship.angle) * effectiveSpeed;
          ship.vy = Math.sin(ship.angle) * effectiveSpeed;
          ship.x += ship.vx * dtSec;
          ship.y += ship.vy * dtSec;
        } else {
          ship.x += (dockPos.x - ship.x) * 0.45;
          ship.y += (dockPos.y - ship.y) * 0.45;
          ship.vx = 0;
          ship.vy = 0;
          ship.angle = lerpAngle(
            ship.angle,
            Math.atan2(homeBase.y - ship.y, homeBase.x - ship.x),
            0.45 * cryoSpeedMult
          );
          if (typeof ship.depositingStartedAt !== 'number' || !ship.depositingStartedAt) {
            ship.depositingStartedAt = now;
          }
          if (now - ship.depositingStartedAt >= effectiveDepositDurationMs) {
            if (ship.cargoCrystals > 0) {
              const owner = world.players[ship.ownerId];
              if (owner) {
                owner.crystals += ship.cargoCrystals;
              }
              homeBase.storedCrystals += ship.cargoCrystals;
              ship.cargoCrystals = 0;
            }
            ship.depositingStartedAt = null;
          }
        }
      } else {
        ship.miningStartedAt = null;
        ship.depositingStartedAt = null;
        const dx = homeBase.x - ship.x;
        const dy = homeBase.y - ship.y;
        const dist = Math.hypot(dx, dy);

        const slowOrbitRadius = 228;
        const slowAngularSpeed = 0.28 * cryoSpeedMult;

        if (dist > slowOrbitRadius + 24) {
          ship.angle = lerpAngle(ship.angle, Math.atan2(dy, dx), 0.4 * cryoSpeedMult);
          const returnSpeed = isNodeReady ? effectiveSpeed : effectiveSpeed * 0.6;
          ship.vx = Math.cos(ship.angle) * returnSpeed;
          ship.vy = Math.sin(ship.angle) * returnSpeed;
          ship.x += ship.vx * dtSec;
          ship.y += ship.vy * dtSec;
        } else {
          const curOrbitAng = Math.atan2(ship.y - homeBase.y, ship.x - homeBase.x);
          const nextOrbitAng = curOrbitAng + slowAngularSpeed * dtSec;
          ship.x = homeBase.x + Math.cos(nextOrbitAng) * slowOrbitRadius;
          ship.y = homeBase.y + Math.sin(nextOrbitAng) * slowOrbitRadius;
          ship.angle = nextOrbitAng + Math.PI / 2;
          const slowLinearSpeed = slowOrbitRadius * slowAngularSpeed;
          ship.vx = Math.cos(ship.angle) * slowLinearSpeed;
          ship.vy = Math.sin(ship.angle) * slowLinearSpeed;
        }
      }
      continue;
    }

    // 1.5 Pre-scan hostile ships and hostile bases with smart tactical target selection & retaliation awareness
    // Regla Titanus: Cuando Titanus sale, todas las bases son amigas, no se atacan entre sí, sus naves no se atacan entre sí, solo pueden atacar a Titanus.
    const isRecentlyUnderFire = now - (ship.lastUnderFireAt || 0) < 6500;
    const battleSensorRange = Math.max(
      spec.attackRange + 320,
      isRecentlyUnderFire ? 850 : 540
    );

    let bestTargetShip: ShipInstance | null = null;
    let bestShipScore = -Infinity;

    const candidateTargetShips = getNearbyShipsFromGrid(ship.x, ship.y, 1);
    if (
      isRecentlyUnderFire &&
      ship.lastAttackerShipId &&
      shipByIdMap.has(ship.lastAttackerShipId)
    ) {
      const directAtk = shipByIdMap.get(ship.lastAttackerShipId)!;
      if (!candidateTargetShips.includes(directAtk)) {
        candidateTargetShips.push(directAtk);
      }
    }

    const isShipOwnerInAwayMode = isOwnerUnderAwayMode(ship.ownerId, now);
    if (isShipOwnerInAwayMode && (ship.order === 'attack_base' || ship.order === 'attack_move')) {
      ship.order = 'defend';
      ship.targetBaseId = null;
    }

    const warModeStrictlyActive = Boolean(world.warModeConfig?.enabled);
    const shipBattleRoom = battleRoomByPlayerId.get(ship.ownerId) || null;
    const isBattleRoomConcluding = Boolean(shipBattleRoom?.conclusionState);
    for (
      let ci = 0;
      ci < (isShipOwnerInAwayMode || isBattleRoomConcluding ? 0 : candidateTargetShips.length);
      ci++
    ) {
      const other = candidateTargetShips[ci];
      if (
        other.id === ship.id ||
        other.energy <= 0 ||
        other.isBlessCarrier ||
        other.isBless2Carrier ||
        other.blessProtectedTransit ||
        isOwnerUnderAwayMode(other.ownerId, now)
      ) {
        continue;
      }
      if (shipBattleRoom) {
        if (other.isPirate || other.isTitanus) continue;
        if (battleRoomByPlayerId.get(other.ownerId)?.id !== shipBattleRoom.id) continue;
      } else if (battleRoomByPlayerId.has(other.ownerId)) {
        continue;
      } else if (warModeStrictlyActive && !other.isPirate && !other.isTitanus) {
        // En Modo Guerra activo, si no está en batalla ningún usuario puede atacar a otro fuera del escenario de batalla
        continue;
      }
      if (isTitanusActiveInShipZone && !shipBattleRoom) {
        // Mientras Titanus está activa en esta zona, las naves no se atacan entre sí; solo atacan a Titanus (y piratas)
        if (!other.isTitanus && !other.isPirate) continue;
      } else if (!other.isPirate && !other.isTitanus) {
        if (getShipZoneId(other) !== shipZoneId) continue;
        if (areOwnersAllied(ship.ownerId, other.ownerId, alliances)) continue;
        if (!areOwnersAtWar(ship.ownerId, other.ownerId, warsMap)) continue;
        if (isOwnerUnderTruce(other.ownerId, now)) continue;
      }

      const rawDist = Math.hypot(other.x - ship.x, other.y - ship.y);
      const hullAllowance = other.isTitanus ? TITANUS_VISUAL_RADIUS * 0.85 : 0;
      const d = Math.max(10, rawDist - hullAllowance);
      const isDirectAttacker =
        isRecentlyUnderFire && ship.lastAttackerShipId === other.id && d <= 1350;

      // Defending ships engage enemies within 520u of home base, OR any enemy within sensor range / attacking them
      if (
        ship.order === 'defend' &&
        !isDirectAttacker &&
        d > spec.attackRange + 160 &&
        Math.hypot(other.x - homeBase.x, other.y - homeBase.y) - hullAllowance > 520
      ) {
        continue;
      }

      if (d <= battleSensorRange || isDirectAttacker) {
        const titanusPriorityBonus = other.isTitanus ? 420 : 0;
        const inWeaponRangeBonus = d <= spec.attackRange + 20 ? 280 : 0;
        const attackerRetaliationBonus = isDirectAttacker ? 240 : 0;
        const hpRatio = other.energy / Math.max(1, other.maxEnergy);
        const woundedFocusBonus = (1 - hpRatio) * 95;
        const otherSize = other.isTitanus
          ? TITANUS_VISUAL_RADIUS
          : other.isPirate
          ? PIRATE_SHIP_SIZE
          : SHIP_CATALOG[other.typeId].size;
        const classMatchupBonus =
          ship.typeId === 'interceptor' || ship.typeId === 'solar_fighter'
            ? otherSize <= 24
              ? 35
              : 10
            : other.power >= 28
            ? 45
            : 15;
        const score =
          titanusPriorityBonus +
          inWeaponRangeBonus +
          attackerRetaliationBonus +
          woundedFocusBonus +
          classMatchupBonus -
          d * 0.65;

        if (score > bestShipScore) {
          bestShipScore = score;
          bestTargetShip = other;
        }
      }
    }

    let bestTargetBase: StarBaseInstance | null = null;
    const getClosestBaseOrDefensePoint = (
      b: StarBaseInstance
    ): { x: number; y: number; dist: number } => {
      let minX = b.x;
      let minY = b.y;
      let minDist = Math.hypot(b.x - ship.x, b.y - ship.y);
      for (const def of b.defenses) {
        if (def.energy <= 0) continue;
        const defDist = Math.max(
          MIN_FREE_DEFENSE_RADIUS,
          def.distance || (def.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS)
        );
        const defX = b.x + Math.cos(def.angleRad) * defDist;
        const defY = b.y + Math.sin(def.angleRad) * defDist;
        const d = Math.hypot(defX - ship.x, defY - ship.y);
        if (d < minDist) {
          minDist = d;
          minX = defX;
          minY = defY;
        }
      }
      return { x: minX, y: minY, dist: minDist };
    };

    // Mientras Titanus está activa en esta zona (fuera de sala de batalla), el dueño está en Modo Ausente,
    // la sala de batalla ya concluyó (10s de explosión), o el Modo Guerra está activo y no está en batalla, no ataca bases
    const canAttackEnemyBasesNow =
      (!isTitanusActiveInShipZone || Boolean(shipBattleRoom)) &&
      !isShipOwnerInAwayMode &&
      !isBattleRoomConcluding &&
      (!warModeStrictlyActive || Boolean(shipBattleRoom));
    if (canAttackEnemyBasesNow) {
      if (ship.order === 'attack_base' && ship.targetBaseId) {
        const tb = baseById.get(ship.targetBaseId);
        const tbInSameRoom = shipBattleRoom
          ? battleRoomByBaseId.get(tb?.id || '')?.id === shipBattleRoom.id
          : !battleRoomByBaseId.has(tb?.id || '');
        if (
          tb &&
          tbInSameRoom &&
          getBaseZoneId(tb) === shipZoneId &&
          !tb.isDestroyed &&
          tb.energy > 0 &&
          !isOwnerUnderTruce(tb.ownerId, now) &&
          !isOwnerUnderAwayMode(tb.ownerId, now) &&
          !areOwnersAllied(ship.ownerId, tb.ownerId, alliances) &&
          areOwnersAtWar(ship.ownerId, tb.ownerId, warsMap)
        ) {
          const closestPt = getClosestBaseOrDefensePoint(tb);
          if (
            closestPt.dist <= spec.attackRange + 360 ||
            (isRecentlyUnderFire && ship.lastAttackerBaseId === tb.id)
          ) {
            bestTargetBase = tb;
          }
        }
      }

      if (!bestTargetBase) {
        let minBaseDist = spec.attackRange + 260;
        for (const b of shipZoneBases) {
          if (!b.ownerId || b.isDestroyed || b.energy <= 0) continue;
          if (shipBattleRoom) {
            if (battleRoomByBaseId.get(b.id)?.id !== shipBattleRoom.id) continue;
          } else if (battleRoomByBaseId.has(b.id)) {
            continue;
          }
          if (Math.abs(b.x - ship.x) > 2900 || Math.abs(b.y - ship.y) > 2900) continue;
          if (isOwnerUnderTruce(b.ownerId, now) || isOwnerUnderAwayMode(b.ownerId, now)) continue;
          if (areOwnersAllied(ship.ownerId, b.ownerId, alliances)) continue;
          if (!areOwnersAtWar(ship.ownerId, b.ownerId, warsMap)) continue;
          const isAttackerBase =
            isRecentlyUnderFire && ship.lastAttackerBaseId === b.id;
          const closestPt = getClosestBaseOrDefensePoint(b);
          if (closestPt.dist <= minBaseDist || (isAttackerBase && closestPt.dist <= 1350)) {
            minBaseDist = Math.min(minBaseDist, closestPt.dist);
            bestTargetBase = b;
          }
        }
      }
    }

    // 2. Warship Movement Logic (with formation slot spacing by ship build/contextura, 25% closer!)
    const myCohort =
      cohortsByKey.get(`${ship.ownerId}|${ship.order}|${ship.targetBaseId || ''}`) || [ship];
    const slotIdx = cohortSlotIndexByShipId.get(ship.id) ?? 0;
    const cohortCount = Math.max(1, myCohort.length);
    const shipRadius = getShipSpacingRadius(ship.typeId);

    let shipPhaseSeed = 0;
    for (let c = 0; c < ship.id.length; c++) {
      shipPhaseSeed = (shipPhaseSeed * 33 + ship.id.charCodeAt(c)) % 1024;
    }
    const shipPhase = (shipPhaseSeed / 1024) * Math.PI * 2;

    const crystalAng = Math.atan2(
      homeBase.crystalNode.y - homeBase.y,
      homeBase.crystalNode.x - homeBase.x
    );
    const usableArc = Math.PI * 1.65;
    const startAng = crystalAng + (Math.PI * 2 - usableArc) / 2;
    const slotAngle =
      cohortCount === 1
        ? crystalAng + Math.PI
        : startAng + (slotIdx / Math.max(1, cohortCount - 1)) * usableArc;
    const defendRingRadius = 242 + shipRadius * 0.85;

    let destX =
      ship.order === 'defend'
        ? homeBase.x + Math.cos(slotAngle) * defendRingRadius
        : ship.targetX ?? ship.x;
    let destY =
      ship.order === 'defend'
        ? homeBase.y + Math.sin(slotAngle) * defendRingRadius
        : ship.targetY ?? ship.y;
    let arrivalThreshold = 14;
    let handledOrbitDirectly = false;

    const combatFocus = bestTargetShip ?? bestTargetBase;

    if (ship.order === 'orbit_base') {
      const orbitRad =
        typeof ship.patrolStartY === 'number' && ship.patrolStartY >= 220
          ? ship.patrolStartY
          : 268 + (slotIdx % 2) * 34 + shipRadius * 0.5;
      const distFromHome = Math.hypot(ship.x - homeBase.x, ship.y - homeBase.y);
      const angularSpeed = Math.max(0.58 * cryoSpeedMult, Math.min(0.95 * cryoSpeedMult, effectiveSpeed / orbitRad));

      if (typeof ship.patrolStartX !== 'number' || !Number.isFinite(ship.patrolStartX)) {
        ship.patrolStartX =
          Math.atan2(ship.y - homeBase.y, ship.x - homeBase.x) +
          (cohortCount > 1 ? (slotIdx * Math.PI * 2) / cohortCount : 0);
      }

      if (distFromHome > orbitRad + 75) {
        const entryAng = ship.patrolStartX;
        destX = homeBase.x + Math.cos(entryAng) * orbitRad;
        destY = homeBase.y + Math.sin(entryAng) * orbitRad;
        arrivalThreshold = 20;
      } else {
        handledOrbitDirectly = true;
        ship.patrolStartX = (ship.patrolStartX + angularSpeed * dtSec) % (Math.PI * 2);
        const nextOrbitAng = ship.patrolStartX;
        const targetOrbX = homeBase.x + Math.cos(nextOrbitAng) * orbitRad;
        const targetOrbY = homeBase.y + Math.sin(nextOrbitAng) * orbitRad;
        ship.x += (targetOrbX - ship.x) * 0.45;
        ship.y += (targetOrbY - ship.y) * 0.45;
        const tangentAng = nextOrbitAng + Math.PI / 2;
        ship.angle = lerpAngle(ship.angle, tangentAng, 0.48 * cryoSpeedMult);
        const linSpeed = orbitRad * angularSpeed;
        ship.vx = Math.cos(tangentAng) * linSpeed;
        ship.vy = Math.sin(tangentAng) * linSpeed;
      }
    } else if (ship.order === 'patrol') {
      if (ship.patrolUntil && now > ship.patrolUntil) {
        ship.order = 'move';
        ship.isDisengagingMove = false;
        ship.targetX = ship.x;
        ship.targetY = ship.y;
        destX = ship.x;
        destY = ship.y;
      } else {
        const pStartX = ship.patrolStartX ?? ship.x;
        const pStartY = ship.patrolStartY ?? ship.y;
        const pEndX = ship.patrolEndX ?? (ship.targetX ?? ship.x + 260);
        const pEndY = ship.patrolEndY ?? (ship.targetY ?? ship.y);
        const goingToStart = ship.patrolDirection === 'to_start';
        let activeTargetX = goingToStart ? pStartX : pEndX;
        let activeTargetY = goingToStart ? pStartY : pEndY;
        const otherEndX = goingToStart ? pEndX : pStartX;
        const otherEndY = goingToStart ? pEndY : pStartY;

        const distToWaypoint = Math.hypot(activeTargetX - ship.x, activeTargetY - ship.y);
        const segDx = activeTargetX - otherEndX;
        const segDy = activeTargetY - otherEndY;
        const remainingDot = (activeTargetX - ship.x) * segDx + (activeTargetY - ship.y) * segDy;

        if (distToWaypoint <= 28 || remainingDot <= 0) {
          ship.patrolDirection = goingToStart ? 'to_end' : 'to_start';
          activeTargetX = ship.patrolDirection === 'to_start' ? pStartX : pEndX;
          activeTargetY = ship.patrolDirection === 'to_start' ? pStartY : pEndY;
        }
        destX = activeTargetX;
        destY = activeTargetY;
        ship.targetX = activeTargetX;
        ship.targetY = activeTargetY;
        arrivalThreshold = 8;
      }
    } else if (ship.order === 'attack_move' && ship.targetX !== null && ship.targetY !== null) {
      destX = ship.targetX;
      destY = ship.targetY;
      arrivalThreshold = 12;
    } else if (ship.order === 'attack_base' && ship.targetBaseId) {
      const targetBase = baseById.get(ship.targetBaseId);
      const targetInSameBattleRoom = shipBattleRoom
        ? battleRoomByBaseId.get(targetBase?.id || '')?.id === shipBattleRoom.id
        : !warModeStrictlyActive && !battleRoomByBaseId.has(targetBase?.id || '');
      if (
        (!isTitanusActiveInShipZone || Boolean(shipBattleRoom)) &&
        !isBattleRoomConcluding &&
        targetInSameBattleRoom &&
        targetBase &&
        getBaseZoneId(targetBase) === shipZoneId &&
        !targetBase.isDestroyed &&
        targetBase.energy > 0 &&
        !areOwnersAllied(ship.ownerId, targetBase.ownerId, alliances) &&
        areOwnersAtWar(ship.ownerId, targetBase.ownerId, warsMap)
      ) {
        const siegeProfile = computeShipBattleMovementProfile({
          shipTypeId: ship.typeId,
          attackRange: spec.attackRange,
          distFromTarget: Math.hypot(targetBase.x - ship.x, targetBase.y - ship.y),
          minPhysicalStandoffU: 255 + shipRadius * 0.85,
          unitStatsConfig: world.unitStatsConfig,
        });
        const siegeRadius = Math.max(255 + shipRadius * 0.85, siegeProfile.standoffDistanceU);
        if (ship.targetX !== null && ship.targetY !== null) {
          destX = ship.targetX;
          destY = ship.targetY;
        } else {
          const approachAng = Math.atan2(ship.y - targetBase.y, ship.x - targetBase.x);
          const maxArc = Math.min(Math.PI * 0.65, (cohortCount - 1) * 0.12);
          const arcOffset =
            cohortCount <= 1 ? 0 : (slotIdx / Math.max(1, cohortCount - 1) - 0.5) * maxArc;
          destX = Math.round(targetBase.x + Math.cos(approachAng + arcOffset) * siegeRadius);
          destY = Math.round(targetBase.y + Math.sin(approachAng + arcOffset) * siegeRadius);
        }
        arrivalThreshold = 18;
      } else {
        ship.order = 'move';
        ship.targetBaseId = null;
        ship.isDisengagingMove = false;
        let stopX = ship.x;
        let stopY = ship.y;
        if (
          shouldClampShipOutsideBaseDefensePerimeter({
            isInBattleRoom: Boolean(shipBattleRoom),
            isTitanusActiveInZone: isTitanusActiveInShipZone,
            isOwnerAtWarWithBase: false,
          }) &&
          targetBase &&
          !targetBase.isDestroyed &&
          targetBase.ownerId &&
          targetBase.ownerId !== ship.ownerId
        ) {
          const clamped = clampPointOutsideBaseDefensePerimeter(
            stopX,
            stopY,
            targetBase.x,
            targetBase.y,
            targetBase.level,
            shipRadius + 14
          );
          stopX = clamped.x;
          stopY = clamped.y;
        }
        ship.targetX = stopX;
        ship.targetY = stopY;
        destX = stopX;
        destY = stopY;
      }
    } else if (ship.order === 'move') {
      if (ship.targetX === null || ship.targetY === null) {
        ship.targetX = ship.x;
        ship.targetY = ship.y;
      }
      destX = ship.targetX;
      destY = ship.targetY;
      arrivalThreshold = 14;
    }

    // Asegurar que ninguna nave salga de los límites de su Zona (ni del límite de 2,000 u de la Sala de Batalla si está en Modo Guerra)
    const clampedDestZone = clampPointToZoneBounds(destX, destY, shipZoneId, 200);
    destX = clampedDestZone.x;
    destY = clampedDestZone.y;
    if (shipBattleRoom) {
      const clampedArenaDest = clampPointToWarModeBattleArena(
        destX,
        destY,
        shipBattleRoom.arenaBounds,
        40
      );
      destX = clampedArenaDest.x;
      destY = clampedArenaDest.y;
    }

    // Regla: En escenario de batalla NO hay impedimento para transcurrir por bases (aliadas o no).
    // Fuera de batalla (y sin Titanus activo en su zona), las naves no pueden pasar el perímetro de defensa de bases sin guerra declarada.
    if (!shipBattleRoom && !isTitanusActiveInShipZone) {
      for (const b of shipZoneBases) {
        if (!b.ownerId || b.ownerId === ship.ownerId || b.isDestroyed) continue;
        if (Math.abs(b.x - destX) > 1650 || Math.abs(b.y - destY) > 1650) continue;
        if (
          !shouldClampShipOutsideBaseDefensePerimeter({
            isInBattleRoom: false,
            isTitanusActiveInZone: isTitanusActiveInShipZone,
            isOwnerAtWarWithBase: areOwnersAtWar(ship.ownerId, b.ownerId, warsMap),
          })
        ) {
          continue;
        }
        const clampedDest = clampPointOutsideBaseDefensePerimeter(
          destX,
          destY,
          b.x,
          b.y,
          b.level,
          shipRadius + 12
        );
        if (clampedDest.wasClamped) {
          destX = clampedDest.x;
          destY = clampedDest.y;
          if (ship.targetX !== null && ship.targetY !== null) {
            ship.targetX = clampedDest.x;
            ship.targetY = clampedDest.y;
          }
        }
      }
    }

    const isExecutingDirectMove =
      ship.order === 'move' &&
      Boolean(ship.isDisengagingMove) &&
      ship.targetX !== null &&
      ship.targetY !== null &&
      Math.hypot(ship.targetX - ship.x, ship.targetY - ship.y) > 20;

    const isDirectOrderOverridingCombat =
      ship.order === 'orbit_base' || isExecutingDirectMove;

    let executedCombatManeuver = false;

    if (combatFocus && !handledOrbitDirectly && !isDirectOrderOverridingCombat) {
      let focusX = combatFocus.x;
      let focusY = combatFocus.y;
      let isFocusTurret = false;
      if (!bestTargetShip && bestTargetBase) {
        const pt = getClosestBaseOrDefensePoint(bestTargetBase);
        focusX = pt.x;
        focusY = pt.y;
        isFocusTurret = pt.x !== bestTargetBase.x || pt.y !== bestTargetBase.y;
      }

      const relX = ship.x - focusX;
      const relY = ship.y - focusY;
      const rawDistFromFocus = Math.max(1, Math.hypot(relX, relY));
      const titanusHullOffset = bestTargetShip?.isTitanus ? TITANUS_VISUAL_RADIUS * 0.85 : 0;
      const distFromFocus = Math.max(1, rawDistFromFocus - titanusHullOffset);

      const shouldExecuteCombatManeuver =
        ship.order !== 'patrol' || distFromFocus > spec.attackRange * 0.88;

      if (shouldExecuteCombatManeuver) {
        executedCombatManeuver = true;
        const rx = relX / rawDistFromFocus;
        const ry = relY / rawDistFromFocus;
        const orbitDir = slotIdx % 2 === 0 ? 1 : -1;
        const tx = -ry * orbitDir;
        const ty = rx * orbitDir;

        const isMediumWarship =
          ship.typeId === 'emerald_frigate' || ship.typeId === 'nebula_destroyer';

        const moveProfile = computeShipBattleMovementProfile({
          shipTypeId: ship.typeId,
          attackRange: spec.attackRange,
          distFromTarget: distFromFocus,
          minPhysicalStandoffU:
            bestTargetBase && !isFocusTurret
              ? 244 + shipRadius * 0.8
              : 74 + shipRadius * 1.15,
          unitStatsConfig: world.unitStatsConfig,
        });
        const battleMoveMult = moveProfile.battleMovementMultiplier;

        // radialFactor es SIEMPRE <= 0:
        // - Cuando está fuera de su radio de ataque (> attackRange * 0.94), avanza de frente hacia el objetivo (radialFactor < 0).
        // - Cuando ya entró en su radio de ataque (<= attackRange * 0.94), radialFactor = 0 para que NUNCA se mueva de espalda
        //   ni derive involuntariamente hacia los lados cuando las naves atacan agrupadas.
        const radialFactor = moveProfile.radialFactor;

        if (radialFactor < 0) {
          const radialSpeed = effectiveSpeed * radialFactor;
          const weaveFreq = isMediumWarship ? 0.0014 : 0.002;
          const primaryWave = Math.sin(now * weaveFreq + shipPhase);
          const approachLateralSpeed =
            effectiveSpeed * 0.08 * primaryWave * battleMoveMult;
          const manVx = tx * approachLateralSpeed + rx * radialSpeed;
          const manVy = ty * approachLateralSpeed + ry * radialSpeed;
          const inertiaBlend = spec.isCruiser ? 0.22 : isMediumWarship ? 0.3 : 0.38;
          ship.vx += (manVx - ship.vx) * inertiaBlend;
          ship.vy += (manVy - ship.vy) * inertiaBlend;
        } else {
          // Ya se encuentra dentro de su radio de disparo: frena suavemente y mantiene su posición firme sin derivar ni retroceder de espalda
          ship.vx *= 0.38;
          ship.vy *= 0.38;
          if (Math.hypot(ship.vx, ship.vy) < 1.8) {
            ship.vx = 0;
            ship.vy = 0;
          }
        }

        if (ship.vx !== 0 || ship.vy !== 0) {
          const clampedCombatPos = clampPointToZoneBounds(
            ship.x + ship.vx * dtSec,
            ship.y + ship.vy * dtSec,
            shipZoneId,
            200
          );
          if (shipBattleRoom) {
            const clampedArenaCombat = clampPointToWarModeBattleArena(
              clampedCombatPos.x,
              clampedCombatPos.y,
              shipBattleRoom.arenaBounds,
              40
            );
            ship.x = clampedArenaCombat.x;
            ship.y = clampedArenaCombat.y;
          } else {
            ship.x = clampedCombatPos.x;
            ship.y = clampedCombatPos.y;
          }
        }

        if (ship.order === 'move' || ship.order === 'defend') {
          ship.order = 'move';
          ship.isDisengagingMove = false;
          ship.targetX = ship.x;
          ship.targetY = ship.y;
        } else if (
          ship.order === 'attack_move' &&
          radialFactor === 0 &&
          ship.targetX !== null &&
          ship.targetY !== null &&
          Math.hypot(ship.targetX - ship.x, ship.targetY - ship.y) <=
            Math.max(160, spec.attackRange * 0.75)
        ) {
          ship.targetX = ship.x;
          ship.targetY = ship.y;
        }

        const targetVx = bestTargetShip ? bestTargetShip.vx : 0;
        const targetVy = bestTargetShip ? bestTargetShip.vy : 0;
        const leadTime = Math.min(0.35, distFromFocus / 950) * effectiveAccuracy;
        const aimAngle = Math.atan2(
          focusY + targetVy * leadTime - ship.y,
          focusX + targetVx * leadTime - ship.x
        );
        const turnRate = (spec.isCruiser ? 0.28 : isMediumWarship ? 0.38 : 0.5) * cryoSpeedMult;
        ship.angle = lerpAngle(ship.angle, aimAngle, turnRate);
      }
    }

    if (!executedCombatManeuver && !handledOrbitDirectly) {
      const dx = destX - ship.x;
      const dy = destY - ship.y;
      const distToDest = Math.hypot(dx, dy);
      const curSpeed = Math.hypot(ship.vx, ship.vy);
      const effectiveThreshold =
        ship.order === 'patrol' || ship.order === 'orbit_base'
          ? arrivalThreshold
          : curSpeed < 3
          ? arrivalThreshold + 16
          : arrivalThreshold;

      if (distToDest > effectiveThreshold) {
        const desiredAngle = Math.atan2(dy, dx);
        ship.angle = lerpAngle(ship.angle, desiredAngle, 0.38 * cryoSpeedMult);
        const approachFactor =
          ship.order === 'patrol' || ship.order === 'orbit_base'
            ? 1
            : distToDest < 60
            ? Math.max(0.32, distToDest / 60)
            : 1;
        ship.vx = (dx / distToDest) * effectiveSpeed * approachFactor;
        ship.vy = (dy / distToDest) * effectiveSpeed * approachFactor;
        const stepDist = Math.hypot(ship.vx * dtSec, ship.vy * dtSec);
        const reachedThisStep =
          stepDist >= distToDest &&
          ship.order !== 'patrol' &&
          ship.order !== 'orbit_base';
        const nextRawX = reachedThisStep ? destX : ship.x + ship.vx * dtSec;
        const nextRawY = reachedThisStep ? destY : ship.y + ship.vy * dtSec;
        const clampedMovePos = clampPointToZoneBounds(
          nextRawX,
          nextRawY,
          shipZoneId,
          200
        );
        if (shipBattleRoom) {
          const clampedArenaMove = clampPointToWarModeBattleArena(
            clampedMovePos.x,
            clampedMovePos.y,
            shipBattleRoom.arenaBounds,
            40
          );
          ship.x = clampedArenaMove.x;
          ship.y = clampedArenaMove.y;
        } else {
          ship.x = clampedMovePos.x;
          ship.y = clampedMovePos.y;
        }
        if (reachedThisStep) {
          ship.vx = 0;
          ship.vy = 0;
          if (ship.order === 'move' || ship.order === 'attack_move') {
            ship.isDisengagingMove = false;
            ship.targetX = ship.x;
            ship.targetY = ship.y;
          }
        }
      } else {
        if (ship.order === 'move' || ship.order === 'attack_move') {
          ship.isDisengagingMove = false;
          ship.targetX = ship.x;
          ship.targetY = ship.y;
        }
        ship.vx = 0;
        ship.vy = 0;
        if (ship.order === 'defend') {
          ship.angle = lerpAngle(ship.angle, slotAngle + Math.PI / 2, 0.22 * cryoSpeedMult);
        }
      }
    }

    // En escenario de batalla no hay impedimento físico para cruzar bases (aliadas o no).
    // Fuera de batalla (y sin Titanus), impedir físicamente cruzar el perímetro de defensa de bases sin guerra declarada.
    if (!shipBattleRoom && !isTitanusActiveInShipZone) {
      for (const b of shipZoneBases) {
        if (!b.ownerId || b.ownerId === ship.ownerId || b.isDestroyed) continue;
        if (Math.abs(b.x - ship.x) > 1650 || Math.abs(b.y - ship.y) > 1650) continue;
        if (
          !shouldClampShipOutsideBaseDefensePerimeter({
            isInBattleRoom: false,
            isTitanusActiveInZone: isTitanusActiveInShipZone,
            isOwnerAtWarWithBase: areOwnersAtWar(ship.ownerId, b.ownerId, warsMap),
          })
        ) {
          continue;
        }
        const clampedPos = clampPointOutsideBaseDefensePerimeter(
          ship.x,
          ship.y,
          b.x,
          b.y,
          b.level,
          shipRadius + 8
        );
        if (clampedPos.wasClamped) {
          ship.x = clampedPos.x;
          ship.y = clampedPos.y;
          const radNx = (ship.x - b.x) / Math.max(1, Math.hypot(ship.x - b.x, ship.y - b.y));
          const radNy = (ship.y - b.y) / Math.max(1, Math.hypot(ship.x - b.x, ship.y - b.y));
          const inwardDot = ship.vx * radNx + ship.vy * radNy;
          if (inwardDot < 0) {
            ship.vx -= radNx * inwardDot;
            ship.vy -= radNy * inwardDot;
          }
        }
      }
    }

    // 3. Warship Combat Logic (Fire whenever target ship or target base/defense is within weapon reach)
    const rafagasActiveForShip = Boolean(world.rafagasDisparos?.enabled);
    const shipBurstEval = rafagasActiveForShip
      ? evaluateShipBurstFireTick({
          nowMs: now,
          shipState: ship,
          profile: getEffectiveShipBurstFireProfile(ship.typeId, world.rafagasDisparos),
          speedMultiplier: cryoSpeedMult,
        })
      : null;
    const baseAttackCooldownMs = spec.isCruiser ? 1250 : 950;
    const attackCooldownMs = Math.round(baseAttackCooldownMs / cryoSpeedMult);
    const shipReadyToFireNow = rafagasActiveForShip
      ? Boolean(shipBurstEval?.canFireNow)
      : now - ship.lastAttackAt >= attackCooldownMs;
    if (shipReadyToFireNow) {
      const rawDistToBestShip = bestTargetShip
        ? Math.hypot(bestTargetShip.x - ship.x, bestTargetShip.y - ship.y)
        : Infinity;
      const distToBestShip = bestTargetShip?.isTitanus
        ? Math.max(10, rawDistToBestShip - TITANUS_VISUAL_RADIUS * 0.85)
        : rawDistToBestShip;
      const canFireAtShip =
        bestTargetShip !== null && distToBestShip <= spec.attackRange + 35;

      const closestBasePt = bestTargetBase
        ? getClosestBaseOrDefensePoint(bestTargetBase)
        : null;
      const canFireAtBase =
        !isTitanusActiveInShipZone &&
        bestTargetBase !== null &&
        closestBasePt !== null &&
        closestBasePt.dist <= spec.attackRange + 240;

      if (canFireAtShip && bestTargetShip) {
        if (rafagasActiveForShip && shipBurstEval) {
          ship.lastAttackAt = shipBurstEval.nextLastAttackAt;
          ship.burstShotsRemaining = shipBurstEval.nextBurstShotsRemaining;
          ship.burstReloadUntil = shipBurstEval.nextBurstReloadUntil;
        } else {
          ship.lastAttackAt =
            world.arregloDisparosEnabled || world.websocket3Enabled
              ? computeStaggeredAttackCooldownTimestamp(ship.id, now, 180)
              : now;
        }
        bestTargetShip.lastUnderFireAt = now;
        bestTargetShip.lastAttackerShipId = ship.id;
        recordPvpCombatActivity(ship.ownerId, bestTargetShip.ownerId, now);

        let targetHitX = bestTargetShip.x;
        let targetHitY = bestTargetShip.y - 8;
        let hitTitanusBigCannon = false;
        if (bestTargetShip.isTitanus) {
          const hitLoc = resolveTitanusIncomingHitLocation({
            titanusX: bestTargetShip.x,
            titanusY: bestTargetShip.y,
            titanusAngle: bestTargetShip.angle,
            bigCannonEnergy: bestTargetShip.titanusBigCannonEnergy || 0,
          });
          targetHitX = hitLoc.impactX;
          targetHitY = hitLoc.impactY;
          hitTitanusBigCannon = hitLoc.hitBigCannon;
        }

        const targetAimAngle = Math.atan2(targetHitY - ship.y, targetHitX - ship.x);
        ship.angle = lerpAngle(ship.angle, targetAimAngle, (spec.isCruiser ? 0.28 : 0.48) * cryoSpeedMult);
        const muzzle = getShipWeaponMuzzleWorldPoint(ship);

        const targetEffectivePower = bestTargetShip.power;
        const targetSpeed = Math.hypot(bestTargetShip.vx, bestTargetShip.vy);
        const dynamicTargetEvasion = Math.min(
          0.95,
          bestTargetShip.evasion * (targetSpeed > 6 ? 1 + bestTargetShip.evasion * 0.14 : 1)
        );
        const dynamicAttackerAccuracy = Math.min(
          0.99,
          effectiveAccuracy * (1 + effectiveAccuracy * 0.04)
        );
        const { didHit, evaded, netDamage: dmg } = resolveCombatHitAndDamage({
          attackerPower: effectivePower,
          attackerAccuracy: dynamicAttackerAccuracy,
          defenderPower: targetEffectivePower,
          defenderEvasion: dynamicTargetEvasion,
        });
        if (didHit) {
          if (bestTargetShip.isTitanus) {
            recordTitanusImpactPoint(ship.ownerId, undefined, shipZoneId);
            if (hitTitanusBigCannon && (bestTargetShip.titanusBigCannonEnergy || 0) > 0) {
              bestTargetShip.titanusBigCannonEnergy = Math.max(
                0,
                Number(((bestTargetShip.titanusBigCannonEnergy || 0) - dmg).toFixed(2))
              );
              if (bestTargetShip.titanusBigCannonEnergy <= 0) {
                bestTargetShip.titanusSuperRayChargeStartedAt = null;
                pushCombatFX({
                  type: 'defense_destruction',
                  fromX: bestTargetShip.x,
                  fromY: bestTargetShip.y - 36,
                  toX: bestTargetShip.x,
                  toY: bestTargetShip.y - 36,
                  shooterAngle: bestTargetShip.angle,
                  shooterSize: 64,
                  color: '#38bdf8',
                  secondaryColor: '#ffffff',
                  damage: dmg,
                  evaded: false,
                });
              }
            } else {
              bestTargetShip.energy = Math.max(0, Number((bestTargetShip.energy - dmg).toFixed(2)));
            }
          } else {
            if (bestTargetShip.isPirate) {
              recordPlayerHitOnPirateShip(bestTargetShip, ship.ownerId);
            }
            bestTargetShip.energy = Math.max(0, Number((bestTargetShip.energy - dmg).toFixed(2)));
          }

          if (bestTargetShip.energy <= 0) {
            const attacker = world.players[ship.ownerId];
            if (attacker) {
              attacker.kills += 1;
              attacker.destroyedUnitsCount = Math.max(
                attacker.kills,
                (attacker.destroyedUnitsCount || 0) + 1
              );
              if (bestTargetShip.isPirate) {
                awardPirateDestructionRewardsToPlayer({
                  pirateShip: bestTargetShip,
                  destroyerPlayer: attacker,
                  relatedBase: homeBase,
                  destroyedByLabel: 'flota',
                });
              } else {
                const shipKillBlocks = bestTargetShip.isTitanus ? 120 : 15;
                attacker.blocks += shipKillBlocks;
                if (shipBattleRoom && !bestTargetShip.isTitanus) {
                  recordWarModeBattleBlocksEarned(shipBattleRoom, attacker.id, shipKillBlocks);
                }
              }
            }
          }
        }
        pushCombatFX({
          type:
            spec.weaponType === 'solar_lance'
              ? 'solar_lance'
              : spec.weaponType === 'emerald_disruptor'
              ? 'emerald_beam'
              : spec.weaponType === 'photon_torpedo'
              ? 'torpedo'
              : spec.weaponType === 'heavy_cruiser_battery'
              ? 'cruiser_salvo'
              : 'laser',
          fromX: muzzle.x,
          fromY: muzzle.y,
          toX: targetHitX,
          toY: targetHitY,
          shipTypeId: ship.typeId,
          shooterAngle: ship.angle,
          shooterSize: spec.size,
          color: spec.primaryColor,
          damage: dmg,
          evaded,
          zoneId: shipZoneId,
          battleRoomId: shipBattleRoom?.id ?? null,
        });
      } else if (canFireAtBase && bestTargetBase) {
        const targetBase = bestTargetBase;
        if (rafagasActiveForShip && shipBurstEval) {
          ship.lastAttackAt = shipBurstEval.nextLastAttackAt;
          ship.burstShotsRemaining = shipBurstEval.nextBurstShotsRemaining;
          ship.burstReloadUntil = shipBurstEval.nextBurstReloadUntil;
        } else {
          ship.lastAttackAt =
            world.arregloDisparosEnabled || world.websocket3Enabled
              ? computeStaggeredAttackCooldownTimestamp(ship.id, now, 180)
              : now;
        }
        recordPvpCombatActivity(ship.ownerId, targetBase.ownerId, now);
        const shipHitDamage = getDamageInflictedByPower(effectivePower);
        if (
          !ship.ownerId.startsWith('faction-') ||
          (targetBase.ownerId && !targetBase.ownerId.startsWith('faction-'))
        ) {
          recordAttackHistoryEngagement({
            attackerId: ship.ownerId,
            defenderId: targetBase.ownerId || targetBase.id,
            defenderBaseOverride: targetBase,
            targetKind: 'base',
          });
        }

        const updatedRaidLoot = recordBaseAttackHitPoint(
          {
            attackerPoints: targetBase.attackerPoints || {},
            lastAttackedAt: targetBase.lastAttackedAt ?? null,
          },
          ship.ownerId,
          now
        );
        targetBase.attackerPoints = updatedRaidLoot.attackerPoints;
        targetBase.lastAttackedAt = updatedRaidLoot.lastAttackedAt;

        let targetDef: StarBaseInstance['defenses'][number] | null = null;
        let targetDefX = targetBase.x;
        let targetDefY = targetBase.y;
        let minDefDist = spec.attackRange + 240;

        for (const def of targetBase.defenses) {
          if (def.energy <= 0) continue;
          const defDist = Math.max(
            MIN_FREE_DEFENSE_RADIUS,
            def.distance || (def.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS)
          );
          const dx = targetBase.x + Math.cos(def.angleRad) * defDist;
          const dy = targetBase.y + Math.sin(def.angleRad) * defDist;
          const d = Math.hypot(dx - ship.x, dy - ship.y);
          if (d <= minDefDist) {
            minDefDist = d;
            targetDef = def;
            targetDefX = dx;
            targetDefY = dy;
          }
        }

        const bridgeGeo = getCrystalBridgeMidpoint(
          targetBase.x,
          targetBase.y,
          targetBase.crystalNode.x,
          targetBase.crystalNode.y
        );
        const hasAliveBridge = Boolean(
          targetBase.crystalBridge &&
            !targetBase.crystalBridge.isDestroyed &&
            targetBase.crystalBridge.energy > 0
        );
        const distToBridge = Math.hypot(bridgeGeo.midX - ship.x, bridgeGeo.midY - ship.y);
        const shipAimedNearBridge =
          typeof ship.targetX === 'number' &&
          typeof ship.targetY === 'number' &&
          Math.hypot(bridgeGeo.midX - ship.targetX, bridgeGeo.midY - ship.targetY) <= 170;
        const shouldHitBridge =
          hasAliveBridge &&
          distToBridge <= spec.attackRange + 175 &&
          (shipAimedNearBridge || !targetDef || distToBridge <= minDefDist);

        const aimX = shouldHitBridge
          ? bridgeGeo.midX + (Math.random() - 0.5) * 18
          : targetDef
          ? targetDefX
          : targetBase.x + (Math.random() - 0.5) * 38;
        const aimY = shouldHitBridge
          ? bridgeGeo.midY + (Math.random() - 0.5) * 18
          : targetDef
          ? targetDefY - 6
          : targetBase.y - 14 + (Math.random() - 0.5) * 28;
        ship.angle = lerpAngle(
          ship.angle,
          Math.atan2(aimY - ship.y, aimX - ship.x),
          (spec.isCruiser ? 0.28 : 0.48) * cryoSpeedMult
        );
        const muzzle = getShipWeaponMuzzleWorldPoint(ship);

        let recordedDmg = shipHitDamage;
        if (shouldHitBridge && targetBase.crystalBridge) {
          const bridgeDmg = Math.max(1, Number(shipHitDamage.toFixed(2)));
          recordedDmg = bridgeDmg;
          targetBase.crystalBridge.energy = Math.max(
            0,
            Number((targetBase.crystalBridge.energy - bridgeDmg).toFixed(2))
          );
          if (Math.hypot(targetBase.x - ship.x, targetBase.y - ship.y) <= spec.attackRange + 225) {
            targetBase.energy = Math.max(
              0,
              Number((targetBase.energy - shipHitDamage * 0.35).toFixed(2))
            );
          }
          if (targetBase.crystalBridge.energy <= 0) {
            targetBase.crystalBridge.energy = 0;
            targetBase.crystalBridge.isDestroyed = true;
            targetBase.crystalBridge.destroyedAt = now;
            targetBase.crystalBridge.cycleProgressAccum = 0;
            pushCombatFX({
              type: 'defense_destruction',
              fromX: bridgeGeo.midX,
              fromY: bridgeGeo.midY,
              toX: bridgeGeo.midX,
              toY: bridgeGeo.midY,
              shooterAngle: bridgeGeo.angleRad,
              shooterSize: 34,
              color: '#38bdf8',
              secondaryColor: '#e0f2fe',
              damage: bridgeDmg,
              evaded: false,
              zoneId: shipZoneId,
              battleRoomId: shipBattleRoom?.id ?? null,
            });
            const attacker = world.players[ship.ownerId];
            if (attacker) {
              attacker.kills += 1;
              attacker.destroyedUnitsCount = Math.max(
                attacker.kills,
                (attacker.destroyedUnitsCount || 0) + 1
              );
            }
          }
        } else if (targetDef) {
          const defSpec = DEFENSE_CATALOG[targetDef.typeId];
          const defStats = getDefenseStatsForBaseLevel(targetDef.typeId, targetBase.level);
          const defReduction = getDamageReductionByPower(defStats.power);
          const defNetDmg = Math.max(0.5, Number((shipHitDamage - defReduction).toFixed(2)));
          recordedDmg = defNetDmg;
          targetDef.energy = Math.max(0, Number((targetDef.energy - defNetDmg).toFixed(2)));
          if (Math.hypot(targetBase.x - ship.x, targetBase.y - ship.y) <= spec.attackRange + 225) {
            targetBase.energy = Math.max(
              0,
              Number((targetBase.energy - shipHitDamage * 0.45).toFixed(2))
            );
          }
          if (targetDef.energy <= 0) {
            pushCombatFX({
              type: 'defense_destruction',
              fromX: targetDefX,
              fromY: targetDefY,
              toX: targetDefX,
              toY: targetDefY,
              defenseTypeId: targetDef.typeId,
              shooterAngle: targetDef.angleRad,
              shooterSize: getDefenseSpacingRadius(targetDef.typeId),
              color: defSpec.color,
              secondaryColor: '#e2e8f0',
              damage: defNetDmg,
              evaded: false,
              zoneId: shipZoneId,
              battleRoomId: shipBattleRoom?.id ?? null,
            });
            targetBase.defenses = targetBase.defenses.filter((d) => d.id !== targetDef!.id);
            const attacker = world.players[ship.ownerId];
            if (attacker) {
              attacker.kills += 1;
              attacker.destroyedUnitsCount = Math.max(
                attacker.kills,
                (attacker.destroyedUnitsCount || 0) + 1
              );
            }
          }
        } else {
          targetBase.energy = Math.max(0, Number((targetBase.energy - shipHitDamage).toFixed(2)));
        }

        const shotType: CombatEventFX['type'] =
          spec.weaponType === 'solar_lance'
            ? 'solar_lance'
            : spec.weaponType === 'emerald_disruptor'
            ? 'emerald_beam'
            : spec.weaponType === 'photon_torpedo'
            ? 'torpedo'
            : spec.weaponType === 'heavy_cruiser_battery'
            ? 'cruiser_salvo'
            : 'laser';

        pushCombatFX({
          type: shotType,
          fromX: muzzle.x,
          fromY: muzzle.y,
          toX: aimX,
          toY: aimY,
          shipTypeId: ship.typeId,
          targetBaseId: targetDef ? undefined : targetBase.id,
          shooterAngle: ship.angle,
          shooterSize: spec.size,
          color: spec.primaryColor,
          damage: recordedDmg,
          evaded: false,
          zoneId: shipZoneId,
          battleRoomId: shipBattleRoom?.id ?? null,
        });

        if (targetBase.energy <= 0 && !targetBase.isDestroyed) {
          targetBase.energy = 0;
          targetBase.isDestroyed = true;
          targetBase.destroyedAt = now;
          targetBase.rebuildStartedAt = null;
          targetBase.rebuildCompletesAt = null;
          targetBase.shipBuildQueue = [];
          targetBase.defenseBuildQueue = [];
          targetBase.upgradeStartedAt = null;
          targetBase.upgradeCompletesAt = null;
          targetBase.upgradeTargetLevel = null;
          targetBase.activeSuperWeapon = null;
          if (targetBase.crystalBridge) {
            targetBase.crystalBridge.energy = 0;
            targetBase.crystalBridge.isDestroyed = true;
            targetBase.crystalBridge.destroyedAt = now;
          }

          const remDefCount = targetBase.defenses.length;
          for (const remDef of targetBase.defenses) {
            const remSpec = DEFENSE_CATALOG[remDef.typeId];
            const remDist = Math.max(
              MIN_FREE_DEFENSE_RADIUS,
              remDef.distance || (remDef.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS)
            );
            const remX = targetBase.x + Math.cos(remDef.angleRad) * remDist;
            const remY = targetBase.y + Math.sin(remDef.angleRad) * remDist;
            pushCombatFX({
              type: 'defense_destruction',
              fromX: remX,
              fromY: remY,
              toX: remX,
              toY: remY,
              defenseTypeId: remDef.typeId,
              shooterAngle: remDef.angleRad,
              shooterSize: getDefenseSpacingRadius(remDef.typeId),
              color: remSpec.color,
              secondaryColor: '#e2e8f0',
              damage: shipHitDamage,
              evaded: false,
              zoneId: shipZoneId,
              battleRoomId: shipBattleRoom?.id ?? null,
            });
          }
          targetBase.defenses = [];
          const destroyedBaseShipsCount = world.ships.filter((s) => s.baseId === targetBase.id).length;
          world.ships = world.ships.filter((s) => s.baseId !== targetBase.id);

          if (remDefCount + destroyedBaseShipsCount > 0) {
            const attacker = world.players[ship.ownerId];
            if (attacker) {
              const bonusUnits = remDefCount + destroyedBaseShipsCount;
              attacker.kills += bonusUnits;
              attacker.destroyedUnitsCount = Math.max(
                attacker.kills,
                (attacker.destroyedUnitsCount || 0) + bonusUnits
              );
            }
          }

          // Puntuación del Ranking de Batallas al destruir una base:
          // - Si un solo jugador destruye la base sin nadie más: +20 puntos.
          // - Si participaron varios jugadores según puntuación de impacto/daño: 1º +10, 2º +7, 3º +5, 4º +3, demás +1.
          const battleRankingAwards = calculateBaseDestructionBattleRankingPoints({
            attackerPoints: targetBase.attackerPoints || {},
            fallbackKillerId: ship.ownerId,
            victimId: targetBase.ownerId,
          });
          for (const award of Object.values(battleRankingAwards)) {
            const rankedAttacker = world.players[award.playerId];
            if (rankedAttacker) {
              rankedAttacker.battleScore =
                (typeof rankedAttacker.battleScore === 'number' ? rankedAttacker.battleScore : 0) +
                award.awardedBattlePoints;
              recordClanMemberBattlePointsGain({
                clans: world.clans,
                playerId: rankedAttacker.id,
                awardedBattlePoints: award.awardedBattlePoints,
                nowMs: now,
              });
            }
          }

          const destroyedBaseBattleRoom =
            battleRoomByBaseId.get(targetBase.id) || shipBattleRoom || null;
          const victimPlayer = targetBase.ownerId ? world.players[targetBase.ownerId] : null;
          if (victimPlayer) {
            const lootResult = calculateBaseDestructionLootDistribution({
              victimBlocks: victimPlayer.blocks,
              victimCrystals: victimPlayer.crystals,
              attackerPoints: targetBase.attackerPoints || {},
              fallbackKillerId: ship.ownerId,
              victimId: victimPlayer.id,
            });
            victimPlayer.blocks = lootResult.remainingVictimBlocks;
            victimPlayer.crystals = lootResult.remainingVictimCrystals;

            for (const [attackerId, share] of Object.entries(lootResult.payouts)) {
              const pAttacker = world.players[attackerId];
              if (pAttacker) {
                pAttacker.blocks += share.blocks;
                pAttacker.crystals += share.crystals;
                pAttacker.basesConquered += 1;
                if (destroyedBaseBattleRoom) {
                  recordWarModeBattleBlocksEarned(
                    destroyedBaseBattleRoom,
                    attackerId,
                    share.blocks
                  );
                }
              }
            }
          } else {
            const attacker = world.players[ship.ownerId];
            if (attacker) {
              attacker.blocks += 65;
              attacker.crystals += 300;
              attacker.basesConquered += 1;
              if (destroyedBaseBattleRoom) {
                recordWarModeBattleBlocksEarned(destroyedBaseBattleRoom, attacker.id, 65);
              }
            }
          }
          targetBase.attackerPoints = {};
          targetBase.lastAttackedAt = null;

          pushCombatFX({
            type: 'base_destruction',
            fromX: targetBase.x,
            fromY: targetBase.y,
            toX: targetBase.x,
            toY: targetBase.y,
            targetBaseId: targetBase.id,
            color: '#f97316',
            damage: shipHitDamage * 3,
            evaded: false,
            zoneId: shipZoneId,
            battleRoomId: destroyedBaseBattleRoom?.id ?? null,
          });

          if (world.warModeConfig?.enabled && destroyedBaseBattleRoom) {
            triggerWarModeBattleRoomConclusion({
              room: destroyedBaseBattleRoom,
              destroyedBase: targetBase,
              nowMs: now,
            });
          }

          for (const otherShip of world.ships) {
            if (otherShip.targetBaseId === targetBase.id) {
              otherShip.order = 'move';
              otherShip.targetBaseId = null;
              otherShip.isDisengagingMove = false;
              otherShip.targetX = otherShip.x;
              otherShip.targetY = otherShip.y;
            }
          }
        }
      }
    }

    // 3a-bis. Retorno Automático a 300 u de la Base si el botón del Hangar de Flota está ACTIVO,
    // la nave está a más de 3,000 u de su base y lleva más de 7 horas sin moverse de ese lugar.
    if (
      typeof ship.stationarySince !== 'number' ||
      typeof ship.lastStationaryAnchorX !== 'number' ||
      typeof ship.lastStationaryAnchorY !== 'number'
    ) {
      ship.stationarySince = now;
      ship.lastStationaryAnchorX = ship.x;
      ship.lastStationaryAnchorY = ship.y;
    } else {
      const movedDist = Math.hypot(
        ship.x - ship.lastStationaryAnchorX,
        ship.y - ship.lastStationaryAnchorY
      );
      const curVel = Math.hypot(ship.vx, ship.vy);
      if (movedDist > 12 || curVel > 4) {
        ship.stationarySince = now;
        ship.lastStationaryAnchorX = ship.x;
        ship.lastStationaryAnchorY = ship.y;
      }
    }

    const ownerPlayer = world.players[ship.ownerId];
    if (ownerPlayer?.autoReturnIdleShips) {
      const autoReturnCheck = shouldAutoReturnIdleShipToBase({
        autoReturnEnabled: true,
        shipX: ship.x,
        shipY: ship.y,
        baseX: homeBase.x,
        baseY: homeBase.y,
        stationarySince: ship.stationarySince,
        nowMs: now,
      });
      if (autoReturnCheck.shouldReturn) {
        const returnDest = getAutoReturnBaseDestination({
          shipX: ship.x,
          shipY: ship.y,
          baseX: homeBase.x,
          baseY: homeBase.y,
          returnDistance: AUTO_RETURN_TARGET_BASE_DISTANCE,
        });
        ship.order = 'move';
        ship.targetBaseId = null;
        ship.isDisengagingMove = true;
        ship.targetX = returnDest.x;
        ship.targetY = returnDest.y;
        ship.stationarySince = now;
        ship.lastStationaryAnchorX = ship.x;
        ship.lastStationaryAnchorY = ship.y;
        worldDirty = true;
      }
    }
  }

  // 3b. Smooth Pairwise Ship Accommodation & Overtaking Pass (zero flicker · O(N log N) X-sorted sweep)
  const spacingShips: ShipInstance[] = [];
  for (let i = 0; i < world.ships.length; i++) {
    const s = world.ships[i];
    if (
      s.energy <= 0 ||
      s.isTitanus ||
      s.isBlessCarrier ||
      s.isBless2Carrier ||
      s.blessProtectedTransit ||
      SHIP_CATALOG[s.typeId].isHarvester ||
      (!s.isPirate && isOwnerUnderAwayMode(s.ownerId, now))
    ) {
      continue;
    }
    if (s.isPirate && s.pirateState === 'raiding_base' && s.pirateStealStartedAt) continue;
    spacingShips.push(s);
  }
  spacingShips.sort((s1, s2) => s1.x - s2.x);

  const spacingLen = spacingShips.length;
  for (let i = 0; i < spacingLen; i++) {
    const a = spacingShips[i];
    const radA = getShipSpacingRadius(a.typeId);
    const spdA = Math.hypot(a.vx, a.vy);

    for (let j = i + 1; j < spacingLen; j++) {
      const b = spacingShips[j];
      if (b.x - a.x > 160) break;
      if (Math.abs(a.y - b.y) > 160) continue;

      const radB = getShipSpacingRadius(b.typeId);
      const minSep = radA + radB;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);

      if (dist < minSep) {
        const overlap = minSep - Math.max(1, dist);
        const nx = dist > 0.5 ? dx / dist : Math.cos(i + j);
        const ny = dist > 0.5 ? dy / dist : Math.sin(i + j);
        const sideSign = (i + j) % 2 === 0 ? 1 : -1;
        const tx = -ny * sideSign;
        const ty = nx * sideSign;

        const spdB = Math.hypot(b.vx, b.vy);
        const aInTransit =
          spdA > 24 || a.order === 'orbit_base' || a.order === 'patrol';
        const bInTransit =
          spdB > 24 || b.order === 'orbit_base' || b.order === 'patrol';

        const totalRad = radA + radB;
        const shareA = radB / totalRad;
        const shareB = radA / totalRad;

        if (aInTransit && bInTransit) {
          if (a.order !== 'orbit_base' || b.order !== 'orbit_base') {
            const lateralGlide = Math.min(overlap * 0.22, 4.2);
            const radialYield = Math.min(overlap * 0.18, 3.4);
            if (a.order !== 'orbit_base') {
              a.x -= (tx * lateralGlide + nx * radialYield) * shareA;
              a.y -= (ty * lateralGlide + ny * radialYield) * shareA;
            }
            if (b.order !== 'orbit_base') {
              b.x += (tx * lateralGlide + nx * radialYield) * shareB;
              b.y += (ty * lateralGlide + ny * radialYield) * shareB;
            }
          }
        } else if (aInTransit && !bInTransit) {
          const lateralGlide = Math.min(overlap * 0.28, 4.8);
          const radialYield = Math.min(overlap * 0.22, 3.8);
          if (a.order !== 'orbit_base') {
            a.x += tx * lateralGlide * 0.65 - nx * radialYield * 0.5;
            a.y += ty * lateralGlide * 0.65 - ny * radialYield * 0.5;
          }
          // Stationary ship b also gently accommodates to clear the lane for moving ship a
          if (b.order !== 'orbit_base') {
            const yieldBx = (nx * radialYield * 0.5 - tx * lateralGlide * 0.35) * shareB;
            const yieldBy = (ny * radialYield * 0.5 - ty * lateralGlide * 0.35) * shareB;
            b.x += yieldBx;
            b.y += yieldBy;
            if (
              (b.order === 'move' || b.order === 'attack_move') &&
              b.targetX !== null &&
              b.targetY !== null
            ) {
              b.targetX += yieldBx;
              b.targetY += yieldBy;
            }
          }
        } else if (!aInTransit && bInTransit) {
          const lateralGlide = Math.min(overlap * 0.28, 4.8);
          const radialYield = Math.min(overlap * 0.22, 3.8);
          if (b.order !== 'orbit_base') {
            b.x += tx * lateralGlide * 0.65 + nx * radialYield * 0.5;
            b.y += ty * lateralGlide * 0.65 + ny * radialYield * 0.5;
          }
          // Stationary ship a also gently accommodates to clear the lane for moving ship b
          if (a.order !== 'orbit_base') {
            const yieldAx = (-nx * radialYield * 0.5 - tx * lateralGlide * 0.35) * shareA;
            const yieldAy = (-ny * radialYield * 0.5 - ty * lateralGlide * 0.35) * shareA;
            a.x += yieldAx;
            a.y += yieldAy;
            if (
              (a.order === 'move' || a.order === 'attack_move') &&
              a.targetX !== null &&
              a.targetY !== null
            ) {
              a.targetX += yieldAx;
              a.targetY += yieldAy;
            }
          }
        } else {
          const push = Math.min(overlap * 0.35, 6.0);
          const pushAx = nx * push * shareA;
          const pushAy = ny * push * shareA;
          const pushBx = nx * push * shareB;
          const pushBy = ny * push * shareB;

          a.x -= pushAx;
          a.y -= pushAy;
          b.x += pushBx;
          b.y += pushBy;

          if (
            (a.order === 'move' || a.order === 'attack_move') &&
            a.targetX !== null &&
            a.targetY !== null
          ) {
            a.targetX -= pushAx;
            a.targetY -= pushAy;
          }
          if (
            (b.order === 'move' || b.order === 'attack_move') &&
            b.targetX !== null &&
            b.targetY !== null
          ) {
            b.targetX += pushBx;
            b.targetY += pushBy;
          }
        }
      }
    }
  }

  if (disappearedPirateIds.size > 0) {
    world.ships = world.ships.filter((s) => !disappearedPirateIds.has(s.id));
  }

  const movementElapsedMs = Math.max(0.01, performance.now() - movementPerfStartMs);
  serverLastMovementProcessingTimeMs =
    serverLastMovementProcessingTimeMs * 0.75 + movementElapsedMs * 0.25;
  serverLastActiveShipsCount = currentTickActiveShips;
  serverLastMovingShipsCount = currentTickMovingShips;

  // 4. Process Base Defenses (4 Long-Range Missile Launchers + Kinetic/Plasma/Ion Turrets up to 1500u perimeter)
  // Defenses on ANY non-destroyed base attack pirate ships AND Titanus!
  for (const base of world.bases) {
    if (base.isDestroyed || base.energy <= 0 || base.defenses.length === 0) continue;
    if (isOwnerUnderAwayMode(base.ownerId, now)) continue;
    const baseZoneId = getBaseZoneId(base);
    const isTitanusActiveInBaseZone = titanusActiveByZone.has(baseZoneId);

    // Pre-filtrar naves hostiles de la misma zona dentro del radio máximo de alcance de las defensas de esta base (2450u)
    const candidateBaseShips = getNearbyShipsFromGrid(base.x, base.y, 2);
    const hostileShipsNearBase: ShipInstance[] = [];
    const baseBattleRoom =
      battleRoomByBaseId.get(base.id) ||
      (base.ownerId ? battleRoomByPlayerId.get(base.ownerId) || null : null);
    if (baseBattleRoom?.conclusionState) continue;
    const warModeStrictlyActiveForDef = Boolean(world.warModeConfig?.enabled);
    for (let si = 0; si < candidateBaseShips.length; si++) {
      const s = candidateBaseShips[si];
      if (
        s.energy <= 0 ||
        s.isBlessCarrier ||
        s.isBless2Carrier ||
        s.blessProtectedTransit ||
        getShipZoneId(s) !== baseZoneId ||
        isOwnerUnderAwayMode(s.ownerId, now)
      ) {
        continue;
      }
      if (baseBattleRoom) {
        if (s.isPirate || s.isTitanus) continue;
        if (battleRoomByPlayerId.get(s.ownerId)?.id !== baseBattleRoom.id) continue;
      } else if (battleRoomByPlayerId.has(s.ownerId)) {
        continue;
      } else if (warModeStrictlyActiveForDef && !s.isPirate && !s.isTitanus) {
        continue;
      }
      if (isTitanusActiveInBaseZone && !baseBattleRoom) {
        if (!s.isTitanus && !s.isPirate) continue;
      } else if (!s.isPirate && !s.isTitanus) {
        if (!base.ownerId) continue;
        if (isOwnerUnderTruce(s.ownerId, now)) continue;
        if (areOwnersAllied(base.ownerId, s.ownerId, alliances)) continue;
        if (!areOwnersAtWar(base.ownerId, s.ownerId, warsMap)) continue;
      }
      const hullAllowance = s.isTitanus ? TITANUS_VISUAL_RADIUS : 0;
      if (
        Math.abs(s.x - base.x) - hullAllowance <= 2450 &&
        Math.abs(s.y - base.y) - hullAllowance <= 2450 &&
        Math.hypot(s.x - base.x, s.y - base.y) - hullAllowance <= 2450
      ) {
        hostileShipsNearBase.push(s);
      }
    }

    if (hostileShipsNearBase.length === 0) continue;

    for (const def of base.defenses) {
      if (def.energy <= 0) continue;
      const defSpec = DEFENSE_CATALOG[def.typeId];
      const defStats = getDefenseStatsForBaseLevel(def.typeId, base.level);

      const defDist = Math.max(
        MIN_FREE_DEFENSE_RADIUS,
        def.distance || (def.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS)
      );
      const turretX = base.x + Math.cos(def.angleRad) * defDist;
      const turretY = base.y + Math.sin(def.angleRad) * defDist;

      let targetShip: ShipInstance | null = null;
      let minDist = Infinity;

      for (let hi = 0; hi < hostileShipsNearBase.length; hi++) {
        const s = hostileShipsNearBase[hi];
        if (s.energy <= 0) continue;
        const hullAllowance = s.isTitanus ? TITANUS_VISUAL_RADIUS : 0;
        const maxEngageRange = s.isTitanus
          ? Math.max(defStats.range + 110, 660)
          : defStats.range + 110;
        const d = Math.max(10, Math.hypot(s.x - turretX, s.y - turretY) - hullAllowance);
        if (d <= maxEngageRange && d <= minDist) {
          minDist = d;
          targetShip = s;
        }
      }

      if (targetShip) {
        let targetHitX = targetShip.x;
        let targetHitY = targetShip.y - 8;
        let hitTitanusBigCannon = false;
        if (targetShip.isTitanus) {
          const hitLoc = resolveTitanusIncomingHitLocation({
            titanusX: targetShip.x,
            titanusY: targetShip.y,
            titanusAngle: targetShip.angle,
            bigCannonEnergy: targetShip.titanusBigCannonEnergy || 0,
          });
          targetHitX = hitLoc.impactX;
          targetHitY = hitLoc.impactY;
          hitTitanusBigCannon = hitLoc.hitBigCannon;
        }

        def.aimAngleRad = Math.atan2(targetHitY - turretY, targetHitX - turretX);

        if (now - def.lastFiredAt >= defSpec.fireRateSec * 1000) {
          def.lastFiredAt = now;
          targetShip.lastUnderFireAt = now;
          targetShip.lastAttackerBaseId = base.id;
          recordPvpCombatActivity(base.ownerId, targetShip.ownerId, now);
          const targetEffectivePower = targetShip.power;
          const targetEvasion = Math.min(0.95, targetShip.evasion);
          const { didHit, evaded, netDamage: dmg } = resolveCombatHitAndDamage({
            attackerPower: defStats.power,
            attackerAccuracy: targetShip.isTitanus ? 0.96 : 0.85,
            defenderPower: targetEffectivePower,
            defenderEvasion: targetEvasion,
          });
          if (didHit) {
            if (targetShip.isTitanus) {
              // Cuando las defensas de la base impactan a Titanus también cuenta puntos para el comandante dueño de la base
              recordTitanusImpactPoint(
                base.ownerId || base.id,
                base.ownerName || base.name,
                baseZoneId
              );
              if (hitTitanusBigCannon && (targetShip.titanusBigCannonEnergy || 0) > 0) {
                targetShip.titanusBigCannonEnergy = Math.max(
                  0,
                  Number(((targetShip.titanusBigCannonEnergy || 0) - dmg).toFixed(2))
                );
                if (targetShip.titanusBigCannonEnergy <= 0) {
                  targetShip.titanusSuperRayChargeStartedAt = null;
                  pushCombatFX({
                    type: 'defense_destruction',
                    fromX: targetShip.x,
                    fromY: targetShip.y - 36,
                    toX: targetShip.x,
                    toY: targetShip.y - 36,
                    shooterAngle: targetShip.angle,
                    shooterSize: 64,
                    color: '#38bdf8',
                    secondaryColor: '#ffffff',
                    damage: dmg,
                    evaded: false,
                  });
                }
              } else {
                targetShip.energy = Math.max(0, Number((targetShip.energy - dmg).toFixed(2)));
              }
            } else {
              if (targetShip.isPirate) {
                recordPlayerHitOnPirateShip(targetShip, base.ownerId);
              }
              targetShip.energy = Math.max(0, Number((targetShip.energy - dmg).toFixed(2)));
            }

            if (targetShip.energy <= 0 && base.ownerId) {
              const baseOwner = world.players[base.ownerId];
              if (baseOwner) {
                baseOwner.kills += 1;
                baseOwner.destroyedUnitsCount = Math.max(
                  baseOwner.kills,
                  (baseOwner.destroyedUnitsCount || 0) + 1
                );
                if (targetShip.isPirate) {
                  awardPirateDestructionRewardsToPlayer({
                    pirateShip: targetShip,
                    destroyerPlayer: baseOwner,
                    relatedBase: base,
                    destroyedByLabel: 'defensas',
                  });
                } else {
                  const defKillBlocks = targetShip.isTitanus ? 120 : 15;
                  baseOwner.blocks += defKillBlocks;
                  if (baseBattleRoom && !targetShip.isTitanus) {
                    recordWarModeBattleBlocksEarned(baseBattleRoom, baseOwner.id, defKillBlocks);
                  }
                }
              }
            }
          }
          const defShotType: CombatEventFX['type'] =
            def.typeId === 'missile_launcher'
              ? 'base_missile'
              : def.typeId === 'plasma_cannon'
              ? 'plasma_bolt'
              : def.typeId === 'ion_shield_tower'
              ? 'ion_bolt'
              : 'kinetic_shot';

          const muzzle = getDefenseWeaponMuzzleWorldPoint(base, def, targetHitX, targetHitY);
          pushCombatFX({
            type: defShotType,
            fromX: muzzle.x,
            fromY: muzzle.y,
            toX: targetHitX,
            toY: targetHitY,
            shooterAngle: def.aimAngleRad,
            color: defSpec.color,
            damage: dmg,
            evaded,
            zoneId: baseZoneId,
            battleRoomId: baseBattleRoom?.id ?? null,
          });
        }
      }
    }
  }

  // ==========================================================================
  // 4b. SIMULACIÓN DE LAS SUPER ARMAS DE LA BASE ("SUPER ARMAS")
  // - Solo 1 Super Arma puede estar visible y actuando a la vez en cada base.
  // - Estas armas NO atacan a la Super Nave Titanus ni a las naves piratas; SOLO atacan a con quien estén en guerra.
  // - Su aparición forma primero una combinación de rayo de luz con destellos y plasma durante 3 segundos,
  //   y de ahí sale la Super Arma como si saliera de algún lado al azar de la base, quedando adherida a una
  //   de las extremidades de la base con animación continua.
  // - Tamaño visual de 100 sin importar la forma.
  // - Duración activa de 2 minutos (120,000 ms). Al terminar su tiempo se forma un destello en la misma arma y desaparece.
  // - Enfriamiento de 2 minutos individual por cada Super Arma luego de usarse (las demás si están hábiles se pueden usar).
  // - Umbral de alcance: 10% mayor al umbral de alcance de la base al momento de usarla.
  // - Uso automático al azar (en Comando de base estelar, deshabilitado por defecto): cuando está habilitado y la base
  //   está siendo atacada o algún enemigo en guerra entra en su umbral, la base puede activar automáticamente al azar
  //   una de las super armas configuradas como permitidas hasta la cantidad de veces configurada.
  // ==========================================================================
  for (const base of world.bases) {
    if (isOwnerUnderAwayMode(base.ownerId, now)) continue;
    const baseZoneId = getBaseZoneId(base);
    const isTitanusActiveInBaseZone = titanusActiveByZone.has(baseZoneId);
    // 1. Verificar activación automática al azar si no hay Super Arma activa y el modo automático está habilitado en Comando de Base Estelar
    if (
      !base.activeSuperWeapon &&
      !base.isDestroyed &&
      base.energy > 0 &&
      base.ownerId &&
      !isOwnerUnderAwayMode(base.ownerId, now) &&
      base.level >= SUPER_WEAPON_MIN_BASE_LEVEL &&
      !isTitanusActiveInBaseZone &&
      base.autoSuperWeaponConfig?.enabled &&
      (base.autoSuperWeaponConfig?.remainingAutoActivations ?? 0) > 0 &&
      Array.isArray(base.superWeapons) &&
      base.superWeapons.length > 0
    ) {
      const autoThreshold = getSuperWeaponRangeThresholdForBaseLevel(base.level);
      const gridRad = Math.max(2, Math.ceil(autoThreshold / 1200));
      const candidatesNearBase = getNearbyShipsFromGrid(base.x, base.y, gridRad);
      const autoSwBattleRoom =
        battleRoomByBaseId.get(base.id) ||
        (base.ownerId ? battleRoomByPlayerId.get(base.ownerId) || null : null);
      const warModeBlocksAutoOutsideRoom =
        Boolean(world.warModeConfig?.enabled) && !autoSwBattleRoom;
      let hasWarEnemyInThreshold = false;
      for (
        let i = 0;
        i < (warModeBlocksAutoOutsideRoom || autoSwBattleRoom?.conclusionState ? 0 : candidatesNearBase.length);
        i++
      ) {
        const cand = candidatesNearBase[i];
        if (cand.energy <= 0 || getShipZoneId(cand) !== baseZoneId) continue;
        if (isOwnerUnderTruce(cand.ownerId, now) || isOwnerUnderAwayMode(cand.ownerId, now)) continue;
        if (autoSwBattleRoom) {
          if (battleRoomByPlayerId.get(cand.ownerId)?.id !== autoSwBattleRoom.id) continue;
        } else if (battleRoomByPlayerId.has(cand.ownerId)) {
          continue;
        }
        const canTarget = canSuperWeaponTargetShip({
          baseOwnerId: base.ownerId,
          targetShipOwnerId: cand.ownerId,
          isTargetTitanus: cand.isTitanus,
          isTargetPirate: cand.isPirate,
          isTargetBlessCarrier: cand.isBlessCarrier,
          isTargetBless2Carrier: cand.isBless2Carrier,
          isTargetProtectedTransit: cand.blessProtectedTransit,
          isTitanusActiveInWorld: isTitanusActiveInBaseZone,
          alliancesByOwner: alliances,
          warsByOwner: warsMap,
        });
        if (!canTarget) continue;
        if (Math.hypot(cand.x - base.x, cand.y - base.y) <= autoThreshold) {
          hasWarEnemyInThreshold = true;
          break;
        }
      }

      const isUnderRecentAttack =
        typeof base.lastAttackedAt === 'number' &&
        now - base.lastAttackedAt <= 8000 &&
        hasWarEnemyInThreshold;

      if (hasWarEnemyInThreshold || isUnderRecentAttack) {
        const autoChosen = selectRandomAutoSuperWeaponForBase({
          config: base.autoSuperWeaponConfig,
          storedSuperWeapons: base.superWeapons,
          baseLevel: base.level,
          isBaseDestroyed: base.isDestroyed,
          hasActiveSuperWeapon: Boolean(base.activeSuperWeapon),
          hasEnemyInThresholdOrUnderAttack: true,
          nowMs: now,
        });
        if (autoChosen && autoChosen.typeId !== 'atomic_plasma') {
          const autoIdx = base.superWeapons.findIndex((w) => w.id === autoChosen.id);
          if (autoIdx >= 0) {
            const prevUses =
              typeof autoChosen.remainingUses === 'number' &&
              Number.isFinite(autoChosen.remainingUses)
                ? autoChosen.remainingUses
                : SUPER_WEAPON_MAX_USES;
            const nextUses = Math.max(0, prevUses - 1);
            autoChosen.remainingUses = nextUses;
            autoChosen.maxUses = autoChosen.maxUses || SUPER_WEAPON_MAX_USES;

            const randomExtremityAngle = Math.random() * Math.PI * 2;
            const emergenceEndsAt = now + SUPER_WEAPON_EMERGENCE_MS;
            const expiresAt = emergenceEndsAt + SUPER_WEAPON_ACTIVE_DURATION_MS;
            const vanishEndsAt = expiresAt + SUPER_WEAPON_VANISH_FLASH_MS;

            // Enfriamiento individual de 2 minutos para esta Super Arma específica luego de su uso
            autoChosen.cooldownUntil = expiresAt + SUPER_WEAPON_REUSE_COOLDOWN_MS;

            if (nextUses <= 0) {
              base.superWeapons.splice(autoIdx, 1);
            }

            const normCfg = normalizeBaseAutoSuperWeaponConfig(base.autoSuperWeaponConfig);
            normCfg.remainingAutoActivations = Math.max(0, normCfg.remainingAutoActivations - 1);
            if (normCfg.remainingAutoActivations <= 0) {
              normCfg.enabled = false;
            }
            base.autoSuperWeaponConfig = normCfg;

            base.activeSuperWeapon = {
              id: autoChosen.id,
              typeId: autoChosen.typeId,
              level: autoChosen.level,
              remainingUses: nextUses,
              mountAngleRad: randomExtremityAngle,
              aimAngleRad: randomExtremityAngle,
              activatedAt: now,
              emergenceEndsAt,
              expiresAt,
              vanishEndsAt,
              phase: 'emerging',
              rangeThreshold: autoThreshold,
            };
            worldDirty = true;
          }
        }
      }
    }

    // Verificar y sincronizar Escudo anti atomic (`activeAntiAtomicShield`) en la base
    if (base.activeAntiAtomicShield) {
      if (base.isDestroyed || base.energy <= 0) {
        base.activeAntiAtomicShield = null;
        worldDirty = true;
      } else {
        // Si existe un disparo de Atomic Plasma activo en la zona (cargando, volando, expandiendo o desvaneciendo),
        // el Escudo anti atomic dura todo el tiempo que dure existiendo el impacto del disparo de Atomic Plasma.
        const activeAtomicBaseInZone = (basesByZone.get(baseZoneId) || []).find(
          (ob) =>
            !ob.isDestroyed &&
            ob.activeSuperWeapon?.typeId === 'atomic_plasma' &&
            (ob.activeSuperWeapon.atomicPlasmaState === 'charging' ||
              ob.activeSuperWeapon.atomicPlasmaState === 'flying' ||
              ob.activeSuperWeapon.atomicPlasmaState === 'expanding' ||
              ob.activeSuperWeapon.atomicPlasmaState === 'fading')
        );
        if (activeAtomicBaseInZone) {
          base.activeAntiAtomicShield.linkedAtomicShotBaseId = activeAtomicBaseInZone.id;
          if (base.activeAntiAtomicShield.expiresAt < now + 1500) {
            base.activeAntiAtomicShield.expiresAt = now + 1500;
            worldDirty = true;
          }
        } else if (
          base.activeAntiAtomicShield.linkedAtomicShotBaseId ||
          now >= base.activeAntiAtomicShield.expiresAt
        ) {
          // El disparo e impacto de Atomic Plasma ya culminó o venció la activación manual sin disparo
          base.activeAntiAtomicShield = null;
          worldDirty = true;
        }
      }
    }

    const sw = base.activeSuperWeapon;
    if (!sw) continue;
    if (base.isDestroyed || base.energy <= 0) {
      base.activeSuperWeapon = null;
      base.activeAntiAtomicShield = null;
      worldDirty = true;
      continue;
    }

    const mountDist = STAR_BASE_OUTER_RADIUS * 0.76;
    const swX = base.x + Math.cos(sw.mountAngleRad) * mountDist;
    const swY = base.y + Math.sin(sw.mountAngleRad) * mountDist;
    const swStats = getSuperWeaponStatsForLevel(sw.typeId, sw.level);
    const swSpec = SUPER_WEAPON_CATALOG[sw.typeId];
    const rangeThreshold =
      typeof sw.rangeThreshold === 'number' && sw.rangeThreshold > 0
        ? sw.rangeThreshold
        : getSuperWeaponRangeThresholdForBaseLevel(base.level);

    // Fase 1: Emergencia (3 segundos de rayo de luz con destellos y plasma)
    if (now < sw.emergenceEndsAt) {
      sw.phase = 'emerging';
      continue;
    }

    const swChannelBattleRoom =
      battleRoomByBaseId.get(base.id) ||
      (base.ownerId ? battleRoomByPlayerId.get(base.ownerId) || null : null);
    const swChannelRoomId = swChannelBattleRoom?.id ?? null;

    // Fase 3: Desaparición al terminar los 2 minutos de duración activa (solo para las 4 Super Armas defensivas; Atomic Plasma persiste hasta disparar o desactivarse)
    if (sw.typeId !== 'atomic_plasma' && now >= sw.expiresAt) {
      if (sw.phase !== 'vanishing') {
        sw.phase = 'vanishing';
        if (Array.isArray(base.superWeapons)) {
          const matchingStored = base.superWeapons.find((w) => w.id === sw.id);
          if (matchingStored) {
            matchingStored.cooldownUntil = Math.max(
              matchingStored.cooldownUntil || 0,
              sw.expiresAt + SUPER_WEAPON_REUSE_COOLDOWN_MS
            );
          }
        }
        pushCombatFX({
          type: 'super_weapon_vanish_flash',
          fromX: swX,
          fromY: swY,
          toX: swX,
          toY: swY,
          shooterAngle: sw.aimAngleRad,
          shooterSize: SUPER_WEAPON_VISUAL_SIZE,
          color: swSpec.primaryColor,
          secondaryColor: swSpec.glowColor,
          damage: 0,
          evaded: false,
          zoneId: baseZoneId,
          battleRoomId: swChannelRoomId,
        });
        worldDirty = true;
      }
      if (now >= sw.vanishEndsAt) {
        base.activeSuperWeapon = null;
        worldDirty = true;
      }
      continue;
    }

    // Fase 2: Activa (2 minutos = 120 segundos)
    if (sw.phase !== 'active') {
      sw.phase = 'active';
      worldDirty = true;
    }

    // Buscar naves enemigas en guerra dentro del umbral de alcance (+10% sobre el alcance de la base).
    // Regla estricta: NO atacan a Titanus ni a naves piratas; solo a naves de comandantes en guerra (y nunca durante tregua global de Titanus).
    const warEnemyShipsInRange: ShipInstance[] = [];
    const swBattleRoom =
      battleRoomByBaseId.get(base.id) ||
      (base.ownerId ? battleRoomByPlayerId.get(base.ownerId) || null : null);
    const canSwEngagePvpNow =
      !swBattleRoom?.conclusionState &&
      (!world.warModeConfig?.enabled || Boolean(swBattleRoom));
    if (
      canSwEngagePvpNow &&
      (!isTitanusActiveInBaseZone || Boolean(swBattleRoom)) &&
      base.ownerId &&
      !isOwnerUnderAwayMode(base.ownerId, now)
    ) {
      const gridRadius = Math.max(2, Math.ceil(rangeThreshold / 1200));
      const nearbyCandidates = getNearbyShipsFromGrid(base.x, base.y, gridRadius);
      for (let i = 0; i < nearbyCandidates.length; i++) {
        const candidate = nearbyCandidates[i];
        if (candidate.energy <= 0 || getShipZoneId(candidate) !== baseZoneId) continue;
        if (isOwnerUnderTruce(candidate.ownerId, now) || isOwnerUnderAwayMode(candidate.ownerId, now)) continue;
        if (swBattleRoom) {
          if (battleRoomByPlayerId.get(candidate.ownerId)?.id !== swBattleRoom.id) continue;
        } else if (battleRoomByPlayerId.has(candidate.ownerId)) {
          continue;
        }
        const canTarget = canSuperWeaponTargetShip({
          baseOwnerId: base.ownerId,
          targetShipOwnerId: candidate.ownerId,
          isTargetTitanus: candidate.isTitanus,
          isTargetPirate: candidate.isPirate,
          isTargetBlessCarrier: candidate.isBlessCarrier,
          isTargetBless2Carrier: candidate.isBless2Carrier,
          isTargetProtectedTransit: candidate.blessProtectedTransit,
          isTitanusActiveInWorld: isTitanusActiveInBaseZone,
          alliancesByOwner: alliances,
          warsByOwner: warsMap,
        });
        if (!canTarget) continue;
        const distFromBase = Math.hypot(candidate.x - base.x, candidate.y - base.y);
        if (distFromBase <= rangeThreshold) {
          warEnemyShipsInRange.push(candidate);
        }
      }
      warEnemyShipsInRange.sort(
        (a, b) =>
          Math.hypot(a.x - swX, a.y - swY) - Math.hypot(b.x - swX, b.y - swY)
      );
    }

    // 1) LANZAMISILES ORBITAL:
    // Estructura vertical con silos de misiles inteligentes. Gira en su eje apuntando a los enemigos cuando dispara.
    // Lanza 10 misiles en 3 segundos uno tras otro (1 cada 300ms), descanso de 5 segundos. Poder de cada misil: 150 en Nivel 1 (+25%/nivel).
    if (sw.typeId === 'orbital_missile_launcher') {
      const burstFired = sw.burstMissilesFired ?? 0;
      const lastShotAt = sw.lastMissileFiredAt ?? 0;
      const nextBurstAt = sw.nextBurstStartsAt ?? sw.emergenceEndsAt;

      if (warEnemyShipsInRange.length > 0) {
        const primaryTarget = warEnemyShipsInRange[burstFired % warEnemyShipsInRange.length];
        sw.aimAngleRad = Math.atan2(primaryTarget.y - swY, primaryTarget.x - swX);

        if (now >= nextBurstAt && now - lastShotAt >= ORBITAL_MISSILE_SHOT_INTERVAL_MS) {
          sw.lastMissileFiredAt = now;
          const nextBurstCount = burstFired + 1;
          if (nextBurstCount >= ORBITAL_MISSILE_BURST_COUNT) {
            sw.burstMissilesFired = 0;
            sw.nextBurstStartsAt = now + ORBITAL_MISSILE_REST_DURATION_MS; // 5 segundos de descanso
          } else {
            sw.burstMissilesFired = nextBurstCount;
            sw.nextBurstStartsAt = now;
          }

          primaryTarget.lastUnderFireAt = now;
          primaryTarget.lastAttackerBaseId = base.id;
          recordPvpCombatActivity(base.ownerId, primaryTarget.ownerId, now);
          const { didHit, evaded, netDamage: dmg } = resolveCombatHitAndDamage({
            attackerPower: swStats.missilePower,
            attackerAccuracy: 0.94,
            defenderPower: primaryTarget.power,
            defenderEvasion: Math.min(0.9, primaryTarget.evasion),
          });
          if (didHit) {
            if (primaryTarget.isPirate) {
              recordPlayerHitOnPirateShip(primaryTarget, base.ownerId);
            }
            primaryTarget.energy = Math.max(0, Number((primaryTarget.energy - dmg).toFixed(2)));
            if (primaryTarget.energy <= 0 && base.ownerId) {
              const baseOwner = world.players[base.ownerId];
              if (baseOwner) {
                baseOwner.kills += 1;
                baseOwner.destroyedUnitsCount = Math.max(
                  baseOwner.kills,
                  (baseOwner.destroyedUnitsCount || 0) + 1
                );
                if (primaryTarget.isPirate) {
                  awardPirateDestructionRewardsToPlayer({
                    pirateShip: primaryTarget,
                    destroyerPlayer: baseOwner,
                    relatedBase: base,
                    destroyedByLabel: 'defensas',
                  });
                } else {
                  baseOwner.blocks += 15;
                  if (swBattleRoom) {
                    recordWarModeBattleBlocksEarned(swBattleRoom, baseOwner.id, 15);
                  }
                }
              }
            }
          }

          const siloOffsetAng = sw.aimAngleRad + (burstFired % 2 === 0 ? 0.25 : -0.25);
          const fromX = swX + Math.cos(siloOffsetAng) * 24;
          const fromY = swY + Math.sin(siloOffsetAng) * 24;
          pushCombatFX({
            type: 'super_orbital_missile',
            fromX,
            fromY,
            toX: primaryTarget.x,
            toY: primaryTarget.y - 6,
            shooterAngle: sw.aimAngleRad,
            shooterSize: SUPER_WEAPON_VISUAL_SIZE,
            color: swSpec.primaryColor,
            secondaryColor: swSpec.glowColor,
            damage: dmg,
            evaded,
            zoneId: baseZoneId,
            battleRoomId: swChannelRoomId,
          });
          worldDirty = true;
        }
      } else {
        // Rotación suave de vigilancia en su eje cuando no hay objetivos en guerra dentro del alcance
        sw.aimAngleRad = (sw.aimAngleRad + 0.55 * dtSec) % (Math.PI * 2);
      }
    }

    // 2) TORRE DE CONGELACIÓN:
    // Dispara ondas criogénicas cada 10 segundos que congelan temporalmente a las naves enemigas (hasta 10 naves máximo por disparo).
    // Las naves alcanzadas son un 30% más lentas en todo lo que hacen, incluyendo lo que disparan, con una duración de 5 segundos.
    else if (sw.typeId === 'freezing_tower') {
      sw.aimAngleRad = (sw.aimAngleRad + 0.85 * dtSec) % (Math.PI * 2);
      const lastWaveAt = sw.lastCryoWaveFiredAt ?? 0;
      if (
        warEnemyShipsInRange.length > 0 &&
        (lastWaveAt === 0 || now - lastWaveAt >= FREEZING_TOWER_INTERVAL_MS)
      ) {
        sw.lastCryoWaveFiredAt = now;
        const targetsToFreeze = warEnemyShipsInRange.slice(0, FREEZING_TOWER_MAX_TARGETS);
        const freezeDamage = getDamageInflictedByPower(swStats.cryoPulsePower);
        for (const enemyShip of targetsToFreeze) {
          enemyShip.frozenUntil = now + FREEZING_TOWER_DURATION_MS; // 5 segundos (-30% velocidad y cadencia)
          enemyShip.lastUnderFireAt = now;
          enemyShip.lastAttackerBaseId = base.id;
          recordPvpCombatActivity(base.ownerId, enemyShip.ownerId, now);
          const red = getDamageReductionByPower(enemyShip.power);
          const netDmg = Math.max(1, Number((freezeDamage * 0.45 - red * 0.3).toFixed(2)));
          if (enemyShip.isPirate) {
            recordPlayerHitOnPirateShip(enemyShip, base.ownerId);
          }
          enemyShip.energy = Math.max(0, Number((enemyShip.energy - netDmg).toFixed(2)));
          if (enemyShip.energy <= 0 && base.ownerId) {
            const baseOwner = world.players[base.ownerId];
            if (baseOwner) {
              baseOwner.kills += 1;
              baseOwner.destroyedUnitsCount = Math.max(
                baseOwner.kills,
                (baseOwner.destroyedUnitsCount || 0) + 1
              );
              if (enemyShip.isPirate) {
                awardPirateDestructionRewardsToPlayer({
                  pirateShip: enemyShip,
                  destroyerPlayer: baseOwner,
                  relatedBase: base,
                  destroyedByLabel: 'defensas',
                });
              } else {
                baseOwner.blocks += 15;
                if (swBattleRoom) {
                  recordWarModeBattleBlocksEarned(swBattleRoom, baseOwner.id, 15);
                }
              }
            }
          }
          pushCombatFX({
            type: 'super_freezing_wave',
            fromX: swX,
            fromY: swY,
            toX: enemyShip.x,
            toY: enemyShip.y,
            shooterAngle: Math.atan2(enemyShip.y - swY, enemyShip.x - swX),
            shooterSize: rangeThreshold,
            color: '#38bdf8',
            secondaryColor: '#e0f2fe',
            damage: netDmg,
            evaded: false,
            zoneId: baseZoneId,
            battleRoomId: swChannelRoomId,
          });
        }
        worldDirty = true;
      }
    }

    // 3) TORRE DE NANORREPARACIÓN:
    // Libera enjambres de 7 nanobots luminosos de tamaño 14 que reparan la base automáticamente 4.5 de vida por segundo en Nv.1 (+25%/nivel).
    // Los nanobots duran 10 segundos restableciendo la base y vuelven a la torre, y la torre los vuelve a liberar 5 segundos después de que regresan.
    else if (sw.typeId === 'nano_repair_tower') {
      const RETURN_FLIGHT_DURATION_MS = 1200;
      if (!sw.nanoPhase || !sw.nanoPhaseStartedAt || !sw.nanoPhaseEndsAt) {
        sw.nanoPhase = 'repairing';
        sw.nanoPhaseStartedAt = now;
        sw.nanoPhaseEndsAt = now + NANO_REPAIR_ACTIVE_DURATION_MS; // 10s reparando
        sw.lastNanoHealTickAt = now;
        pushCombatFX({
          type: 'super_nano_repair_deploy',
          fromX: swX,
          fromY: swY,
          toX: base.x,
          toY: base.y,
          shooterAngle: sw.aimAngleRad,
          shooterSize: SUPER_WEAPON_VISUAL_SIZE,
          color: '#10b981',
          secondaryColor: '#a7f3d0',
          damage: 0,
          evaded: false,
          zoneId: baseZoneId,
          battleRoomId: swChannelRoomId,
        });
      }

      if (!Array.isArray(sw.nanobots) || sw.nanobots.length !== NANO_REPAIR_BOT_COUNT) {
        const bots: ActiveSuperWeaponNanobot[] = [];
        for (let nb = 0; nb < NANO_REPAIR_BOT_COUNT; nb++) {
          const ang = (nb * Math.PI * 2) / NANO_REPAIR_BOT_COUNT;
          const rad = 75 + (nb % 3) * 38;
          bots.push({
            id: `${sw.id}-nanobot-${nb + 1}`,
            x: Math.round(swX),
            y: Math.round(swY),
            targetX: Math.round(base.x + Math.cos(ang) * rad),
            targetY: Math.round(base.y + Math.sin(ang) * rad),
            orbitAngleRad: ang,
            orbitRadius: rad,
          });
        }
        sw.nanobots = bots;
      }

      if (sw.nanoPhase === 'repairing') {
        for (let nb = 0; nb < sw.nanobots.length; nb++) {
          const bot = sw.nanobots[nb];
          bot.orbitAngleRad = (bot.orbitAngleRad + (1.45 + (nb % 3) * 0.25) * dtSec) % (Math.PI * 2);
          const dynamicRadius = bot.orbitRadius + Math.sin(now * 0.004 + nb) * 18;
          bot.targetX = Math.round(base.x + Math.cos(bot.orbitAngleRad) * dynamicRadius);
          bot.targetY = Math.round(base.y + Math.sin(bot.orbitAngleRad) * dynamicRadius);
          bot.x = Math.round(bot.x + (bot.targetX - bot.x) * 0.35);
          bot.y = Math.round(bot.y + (bot.targetY - bot.y) * 0.35);
        }

        // Reparar la base automáticamente (4.5 de vida por segundo en Nivel 1, +25% por nivel)
        const healAmount = swStats.nanoRepairPerSec * dtSec;
        if (base.energy < base.maxEnergy) {
          base.energy = Math.min(base.maxEnergy, Number((base.energy + healAmount).toFixed(2)));
        }
        // También repara ligeramente las defensas dañadas de la base
        for (const def of base.defenses) {
          if (def.energy > 0 && def.energy < def.maxEnergy) {
            def.energy = Math.min(
              def.maxEnergy,
              Number((def.energy + healAmount * 0.35).toFixed(2))
            );
          }
        }

        if (now >= sw.nanoPhaseEndsAt) {
          sw.nanoPhase = 'returning';
          sw.nanoPhaseStartedAt = now;
          sw.nanoPhaseEndsAt = now + RETURN_FLIGHT_DURATION_MS;
          worldDirty = true;
        }
      } else if (sw.nanoPhase === 'returning') {
        for (const bot of sw.nanobots) {
          bot.targetX = Math.round(swX);
          bot.targetY = Math.round(swY);
          bot.x = Math.round(bot.x + (swX - bot.x) * 0.45);
          bot.y = Math.round(bot.y + (swY - bot.y) * 0.45);
        }
        if (now >= sw.nanoPhaseEndsAt) {
          // Los nanobots ya regresaron a la torre: 5 segundos después la torre los vuelve a liberar
          sw.nanoPhase = 'resting';
          sw.nanoPhaseStartedAt = now;
          sw.nanoPhaseEndsAt = now + NANO_REPAIR_REST_AFTER_RETURN_MS; // 5 segundos
          worldDirty = true;
        }
      } else if (sw.nanoPhase === 'resting') {
        for (const bot of sw.nanobots) {
          bot.x = Math.round(swX);
          bot.y = Math.round(swY);
          bot.targetX = Math.round(swX);
          bot.targetY = Math.round(swY);
        }
        if (now >= sw.nanoPhaseEndsAt) {
          sw.nanoPhase = 'repairing';
          sw.nanoPhaseStartedAt = now;
          sw.nanoPhaseEndsAt = now + NANO_REPAIR_ACTIVE_DURATION_MS; // 10 segundos
          pushCombatFX({
            type: 'super_nano_repair_deploy',
            fromX: swX,
            fromY: swY,
            toX: base.x,
            toY: base.y,
            shooterAngle: sw.aimAngleRad,
            shooterSize: SUPER_WEAPON_VISUAL_SIZE,
            color: '#10b981',
            secondaryColor: '#a7f3d0',
            damage: 0,
            evaded: false,
            zoneId: baseZoneId,
            battleRoomId: swChannelRoomId,
          });
          worldDirty = true;
        }
      }
    }

    // 4) DESTRUCTOR LAZER:
    // Dispara un láser continuo brillante que se mueve de lado a lado en el punto de disparo tratando de dañar
    // a las naves cuando el láser las toca (hasta 15 naves), poder de 300 en Nivel 1 (+25%/nivel), dura 4 segundos el láser,
    // y dispara cada 10 segundos después del primer disparo.
    else if (sw.typeId === 'laser_destroyer') {
      const nextFireAt = sw.nextLaserFireAt ?? sw.emergenceEndsAt;
      const isCurrentlyFiring =
        typeof sw.laserFiringStartedAt === 'number' &&
        typeof sw.laserFiringEndsAt === 'number' &&
        now < sw.laserFiringEndsAt;

      if (!isCurrentlyFiring) {
        sw.laserFiringStartedAt = null;
        sw.laserFiringEndsAt = null;
        if (warEnemyShipsInRange.length > 0) {
          const focusShip = warEnemyShipsInRange[0];
          const desiredAng = Math.atan2(focusShip.y - swY, focusShip.x - swX);
          sw.aimAngleRad = lerpAngle(sw.aimAngleRad, desiredAng, 0.35);

          if (now >= nextFireAt) {
            sw.laserFiringStartedAt = now;
            sw.laserFiringEndsAt = now + LASER_DESTROYER_BEAM_DURATION_MS; // 4 segundos de láser continuo
            // Dispara cada 10 segundos después del primer disparo
            sw.nextLaserFireAt = now + LASER_DESTROYER_COOLDOWN_AFTER_FIRST_MS;
            sw.laserSweepCenterAngle = desiredAng;
            sw.laserCurrentAngle = desiredAng;
            sw.laserDamagedShipIds = [];
            sw.lastLaserTickAt = 0;
            pushCombatFX({
              type: 'super_laser_beam',
              fromX: swX,
              fromY: swY,
              toX: focusShip.x,
              toY: focusShip.y,
              shooterAngle: desiredAng,
              shooterSize: SUPER_WEAPON_VISUAL_SIZE,
              color: '#f43f5e',
              secondaryColor: '#fde047',
              damage: 0,
              evaded: false,
              zoneId: baseZoneId,
              battleRoomId: swChannelRoomId,
            });
            worldDirty = true;
          }
        } else {
          sw.aimAngleRad = (sw.aimAngleRad + 0.45 * dtSec) % (Math.PI * 2);
        }
      }

      if (
        typeof sw.laserFiringStartedAt === 'number' &&
        typeof sw.laserFiringEndsAt === 'number' &&
        now < sw.laserFiringEndsAt
      ) {
        if (warEnemyShipsInRange.length > 0) {
          const liveTarget = warEnemyShipsInRange[0];
          const angToLive = Math.atan2(liveTarget.y - swY, liveTarget.x - swX);
          sw.laserSweepCenterAngle = lerpAngle(
            sw.laserSweepCenterAngle ?? angToLive,
            angToLive,
            0.12
          );
        }
        const centerAng = sw.laserSweepCenterAngle ?? sw.aimAngleRad;
        const beamElapsedMs = Math.max(0, now - sw.laserFiringStartedAt);
        // Oscilación continua de lado a lado (~±28 grados) durante los 4 segundos del disparo
        const sweepOffset = Math.sin((beamElapsedMs / 1000) * Math.PI * 2.2) * 0.48;
        const beamAngle = centerAng + sweepOffset;
        sw.laserCurrentAngle = beamAngle;
        sw.aimAngleRad = beamAngle;
        sw.laserTargetX = Math.round(swX + Math.cos(beamAngle) * rangeThreshold);
        sw.laserTargetY = Math.round(swY + Math.sin(beamAngle) * rangeThreshold);

        if (!Array.isArray(sw.laserDamagedShipIds)) {
          sw.laserDamagedShipIds = [];
        }

        // Aplicar daño cuando el láser toca a las naves en guerra (hasta 15 naves durante el barrido)
        if (now - (sw.lastLaserTickAt || 0) >= 250 && warEnemyShipsInRange.length > 0) {
          sw.lastLaserTickAt = now;
          const beamDirX = Math.cos(beamAngle);
          const beamDirY = Math.sin(beamAngle);

          for (const enemyShip of warEnemyShipsInRange) {
            if (enemyShip.energy <= 0) continue;
            const alreadyCounted = sw.laserDamagedShipIds.includes(enemyShip.id);
            if (!alreadyCounted && sw.laserDamagedShipIds.length >= LASER_DESTROYER_MAX_TARGETS) {
              continue;
            }

            const relX = enemyShip.x - swX;
            const relY = enemyShip.y - swY;
            const projLen = relX * beamDirX + relY * beamDirY;
            if (projLen < 0 || projLen > rangeThreshold + 40) continue;
            const perpDist = Math.abs(relX * beamDirY - relY * beamDirX);
            const shipHitRad = getShipSpacingRadius(enemyShip.typeId) + 46;

            if (perpDist <= shipHitRad) {
              if (!alreadyCounted) {
                sw.laserDamagedShipIds.push(enemyShip.id);
              }
              enemyShip.lastUnderFireAt = now;
              enemyShip.lastAttackerBaseId = base.id;
              recordPvpCombatActivity(base.ownerId, enemyShip.ownerId, now);
              const rawLaserTickDmg = getDamageInflictedByPower(swStats.laserPower) * 0.34;
              const red = getDamageReductionByPower(enemyShip.power) * 0.25;
              const netDmg = Math.max(2, Number((rawLaserTickDmg - red).toFixed(2)));
              if (enemyShip.isPirate) {
                recordPlayerHitOnPirateShip(enemyShip, base.ownerId);
              }
              enemyShip.energy = Math.max(0, Number((enemyShip.energy - netDmg).toFixed(2)));

              if (enemyShip.energy <= 0 && base.ownerId) {
                const baseOwner = world.players[base.ownerId];
                if (baseOwner) {
                  baseOwner.kills += 1;
                  baseOwner.destroyedUnitsCount = Math.max(
                    baseOwner.kills,
                    (baseOwner.destroyedUnitsCount || 0) + 1
                  );
                  if (enemyShip.isPirate) {
                    awardPirateDestructionRewardsToPlayer({
                      pirateShip: enemyShip,
                      destroyerPlayer: baseOwner,
                      relatedBase: base,
                      destroyedByLabel: 'defensas',
                    });
                  } else {
                    baseOwner.blocks += 15;
                    if (swBattleRoom) {
                      recordWarModeBattleBlocksEarned(swBattleRoom, baseOwner.id, 15);
                    }
                  }
                }
              }

              pushCombatFX({
                type: 'super_laser_beam',
                fromX: swX,
                fromY: swY,
                toX: enemyShip.x,
                toY: enemyShip.y,
                shooterAngle: beamAngle,
                shooterSize: SUPER_WEAPON_VISUAL_SIZE,
                color: '#f43f5e',
                secondaryColor: '#fde047',
                damage: netDmg,
                evaded: false,
                zoneId: baseZoneId,
                battleRoomId: swChannelRoomId,
              });
            }
          }
        }
      }
    } else if (sw.typeId === 'atomic_plasma') {
      // 5) ATOMIC PLASMA — La Super Arma más letal del juego
      const apState = sw.atomicPlasmaState || 'ready_to_aim';
      const targetX = typeof sw.atomicPlasmaTargetX === 'number' ? sw.atomicPlasmaTargetX : swX;
      const targetY = typeof sw.atomicPlasmaTargetY === 'number' ? sw.atomicPlasmaTargetY : swY;

      const applyAtomicPlasmaDomeDamageTick = (
        domeRadius: number,
        isFadingOut: boolean
      ) => {
        if (!base.ownerId) return;
        const shooterOwnerId = base.ownerId;
        const shooterPlayer = world.players[shooterOwnerId];
        const atomicBattleRoom =
          battleRoomByBaseId.get(base.id) || battleRoomByPlayerId.get(shooterOwnerId) || null;
        if (atomicBattleRoom?.conclusionState) return;
        if (world.warModeConfig?.enabled && !atomicBattleRoom) return;
        if (!sw.atomicPlasmaLastDamageTickByTargetId) {
          sw.atomicPlasmaLastDamageTickByTargetId = {};
        }
        const tickMap = sw.atomicPlasmaLastDamageTickByTargetId;

        // 1. Naves enemigas en guerra de la MISMA ZONA tocadas por la cúpula
        for (const ship of world.ships) {
          if (ship.energy <= 0 || getShipZoneId(ship) !== baseZoneId) continue;
          if (isOwnerUnderAwayMode(ship.ownerId, now)) continue;
          if (atomicBattleRoom) {
            if (battleRoomByPlayerId.get(ship.ownerId)?.id !== atomicBattleRoom.id) continue;
          } else if (battleRoomByPlayerId.has(ship.ownerId)) {
            continue;
          }
          if (
            !canSuperWeaponTargetShip({
              baseOwnerId: shooterOwnerId,
              shipOwnerId: ship.ownerId,
              isPirate: Boolean(ship.isPirate),
              isTitanus: Boolean(ship.isTitanus),
              isBlessCarrier: Boolean(ship.isBlessCarrier),
              isBless2Carrier: Boolean(ship.isBless2Carrier),
              blessProtectedTransit: Boolean(ship.blessProtectedTransit),
              alliancesByOwner: alliances,
              warsByOwner: warsMap,
              isUnderTruce:
                Boolean(world.players[ship.ownerId]?.truceUntil) &&
                now < (world.players[ship.ownerId]?.truceUntil || 0),
            })
          ) {
            continue;
          }
          const dist = Math.hypot(ship.x - targetX, ship.y - targetY);
          if (dist > domeRadius) continue;

          const lastTick = tickMap[`ship:${ship.id}`] || 0;
          if (now - lastTick < ATOMIC_PLASMA_DAMAGE_TICK_INTERVAL_MS) continue;
          tickMap[`ship:${ship.id}`] = now;
          recordPvpCombatActivity(shooterOwnerId, ship.ownerId, now);

          const dmg = getAtomicPlasmaEffectivePower({
            distanceFromImpact: dist,
            currentDomeRadius: domeRadius,
            level: sw.level,
            isFadingOut,
          });
          ship.energy = Math.max(0, ship.energy - dmg);
          worldDirty = true;

          if (ship.energy <= 0 && shooterPlayer) {
            shooterPlayer.kills += 1;
            shooterPlayer.destroyedUnitsCount = Math.max(
              shooterPlayer.kills,
              (shooterPlayer.destroyedUnitsCount || 0) + 1
            );
            shooterPlayer.blocks += 15;
            if (atomicBattleRoom) {
              recordWarModeBattleBlocksEarned(atomicBattleRoom, shooterPlayer.id, 15);
            }
            pushCombatFX({
              type: 'explosion',
              fromX: ship.x,
              fromY: ship.y,
              toX: ship.x,
              toY: ship.y,
              shooterAngle: ship.angle,
              shooterSize: 28,
              color: '#60a5fa',
              secondaryColor: '#ffffff',
              damage: dmg,
              evaded: false,
              zoneId: baseZoneId,
              battleRoomId: atomicBattleRoom?.id ?? null,
            });
          }
        }

        // 2. Defensas y Bases enemigas en guerra de la MISMA ZONA tocadas por la cúpula
        const atomicZoneBases = basesByZone.get(baseZoneId) || [];
        for (const otherBase of atomicZoneBases) {
          if (!otherBase.ownerId || otherBase.ownerId === shooterOwnerId) continue;
          if (otherBase.isDestroyed || otherBase.energy <= 0) continue;
          if (atomicBattleRoom) {
            if (battleRoomByBaseId.get(otherBase.id)?.id !== atomicBattleRoom.id) continue;
          } else if (battleRoomByBaseId.has(otherBase.id)) {
            continue;
          }
          if (areOwnersAllied(shooterOwnerId, otherBase.ownerId, alliances)) continue;
          if (!areOwnersAtWar(shooterOwnerId, otherBase.ownerId, warsMap)) continue;
          if (otherBase.truceUntil && now < otherBase.truceUntil) continue;
          if (isOwnerUnderAwayMode(otherBase.ownerId, now)) continue;

          // 2a. Defensas de la base enemiga
          if (Array.isArray(otherBase.defenses)) {
            for (const def of otherBase.defenses) {
              if (def.energy <= 0) continue;
              const defX = otherBase.x + Math.cos(def.angleRad) * def.distance;
              const defY = otherBase.y + Math.sin(def.angleRad) * def.distance;
              const distDef = Math.hypot(defX - targetX, defY - targetY);
              if (distDef > domeRadius) continue;

              const lastTick = tickMap[`def:${def.id}`] || 0;
              if (now - lastTick < ATOMIC_PLASMA_DAMAGE_TICK_INTERVAL_MS) continue;
              tickMap[`def:${def.id}`] = now;
              recordPvpCombatActivity(shooterOwnerId, otherBase.ownerId, now);

              const dmg = getAtomicPlasmaEffectivePower({
                distanceFromImpact: distDef,
                currentDomeRadius: domeRadius,
                level: sw.level,
                isFadingOut,
              });
              def.energy = Math.max(0, def.energy - dmg);
              worldDirty = true;

              if (def.energy <= 0 && shooterPlayer) {
                shooterPlayer.destroyedUnitsCount =
                  (shooterPlayer.destroyedUnitsCount || shooterPlayer.kills || 0) + 1;
                pushCombatFX({
                  type: 'defense_destruction',
                  fromX: defX,
                  fromY: defY,
                  toX: defX,
                  toY: defY,
                  defenseTypeId: def.typeId,
                  shooterAngle: def.angleRad,
                  shooterSize: 28,
                  color: '#60a5fa',
                  secondaryColor: '#ffffff',
                  damage: dmg,
                  evaded: false,
                  zoneId: baseZoneId,
                  battleRoomId: atomicBattleRoom?.id ?? null,
                });
              }
            }
            otherBase.defenses = otherBase.defenses.filter((d) => d.energy > 0);
          }

          // 2b. Casco de la Base Estelar enemiga (si tiene Escudo anti atomic activo, disminuye en un 40% cada daño sufrido)
          const distBaseCenter = Math.hypot(otherBase.x - targetX, otherBase.y - targetY);
          if (distBaseCenter <= domeRadius + STAR_BASE_OUTER_RADIUS) {
            const lastTick = tickMap[`base:${otherBase.id}`] || 0;
            if (now - lastTick >= ATOMIC_PLASMA_DAMAGE_TICK_INTERVAL_MS) {
              tickMap[`base:${otherBase.id}`] = now;
              recordPvpCombatActivity(shooterOwnerId, otherBase.ownerId, now);
              const effectiveDist = Math.max(0, distBaseCenter - STAR_BASE_OUTER_RADIUS * 0.5);
              const rawDmg = getAtomicPlasmaEffectivePower({
                distanceFromImpact: effectiveDist,
                currentDomeRadius: domeRadius,
                level: sw.level,
                isFadingOut,
              });
              const hasActiveAntiAtomicShield = Boolean(
                (otherBase.activeAntiAtomicShield && otherBase.activeAntiAtomicShield.expiresAt > now) ||
                  otherBase.activeSuperWeapon?.typeId === 'anti_atomic_shield'
              );
              const dmg = calculateAntiAtomicShieldReducedDamage(
                rawDmg,
                hasActiveAntiAtomicShield
              );
              otherBase.energy = Math.max(0, otherBase.energy - dmg);
              const updatedRaidLoot = recordBaseAttackHitPoint(
                {
                  attackerPoints: otherBase.attackerPoints || {},
                  lastAttackedAt: otherBase.lastAttackedAt ?? null,
                },
                shooterOwnerId,
                now
              );
              otherBase.attackerPoints = updatedRaidLoot.attackerPoints;
              otherBase.lastAttackedAt = updatedRaidLoot.lastAttackedAt;
              worldDirty = true;

              if (otherBase.energy <= 0 && !otherBase.isDestroyed) {
                otherBase.energy = 0;
                otherBase.isDestroyed = true;
                otherBase.destroyedAt = now;
                otherBase.activeSuperWeapon = null;
                otherBase.activeAntiAtomicShield = null;
                const victimPlayer = otherBase.ownerId ? world.players[otherBase.ownerId] : null;
                if (victimPlayer) {
                  const lootResult = calculateBaseDestructionLootDistribution({
                    victimBlocks: victimPlayer.blocks,
                    victimCrystals: victimPlayer.crystals,
                    attackerPoints: otherBase.attackerPoints || {},
                    fallbackKillerId: shooterOwnerId,
                    victimId: victimPlayer.id,
                  });
                  victimPlayer.blocks = lootResult.remainingVictimBlocks;
                  victimPlayer.crystals = lootResult.remainingVictimCrystals;
                  for (const [attackerId, share] of Object.entries(lootResult.payouts)) {
                    const pAttacker = world.players[attackerId];
                    if (pAttacker) {
                      pAttacker.blocks += share.blocks;
                      pAttacker.crystals += share.crystals;
                      pAttacker.basesConquered = (pAttacker.basesConquered || 0) + 1;
                      if (atomicBattleRoom) {
                        recordWarModeBattleBlocksEarned(atomicBattleRoom, attackerId, share.blocks);
                      }
                    }
                  }
                } else if (shooterPlayer) {
                  shooterPlayer.blocks += 65;
                  shooterPlayer.crystals += 300;
                  shooterPlayer.basesConquered = (shooterPlayer.basesConquered || 0) + 1;
                  if (atomicBattleRoom) {
                    recordWarModeBattleBlocksEarned(atomicBattleRoom, shooterPlayer.id, 65);
                  }
                }
                otherBase.attackerPoints = {};
                otherBase.lastAttackedAt = null;
                pushCombatFX({
                  type: 'base_destruction',
                  fromX: otherBase.x,
                  fromY: otherBase.y,
                  toX: otherBase.x,
                  toY: otherBase.y,
                  targetBaseId: otherBase.id,
                  shooterAngle: 0,
                  shooterSize: STAR_BASE_OUTER_RADIUS,
                  color: '#60a5fa',
                  secondaryColor: '#ffffff',
                  damage: dmg,
                  evaded: false,
                  zoneId: baseZoneId,
                  battleRoomId: atomicBattleRoom?.id ?? null,
                });
                if (world.warModeConfig?.enabled && atomicBattleRoom) {
                  triggerWarModeBattleRoomConclusion({
                    room: atomicBattleRoom,
                    destroyedBase: otherBase,
                    nowMs: now,
                  });
                }
              }
            }
          }
        }
      };

      if (apState === 'charging') {
        const chargeStart = sw.atomicPlasmaChargeStartedAt || now;
        const chargeEndsAt = sw.atomicPlasmaChargeEndsAt || now;
        sw.aimAngleRad = Math.atan2(targetY - swY, targetX - swX);

        // Drenar progresivamente el 80% del Crystal del jugador durante los 4s de carga
        const chargingPlayer = base.ownerId ? world.players[base.ownerId] : null;
        const totalDrain = Math.max(0, Math.round(sw.atomicPlasmaCrystalTotalToConsume || 0));
        const consumedSoFar = Math.max(0, Math.round(sw.atomicPlasmaCrystalConsumedSoFar || 0));
        if (chargingPlayer && totalDrain > consumedSoFar) {
          const chargeProgress = Math.max(
            0,
            Math.min(1, (now - chargeStart) / Math.max(1, ATOMIC_PLASMA_CHARGE_DURATION_MS))
          );
          const targetConsumed =
            now >= chargeEndsAt ? totalDrain : Math.round(totalDrain * chargeProgress);
          const deltaDrain = Math.max(0, targetConsumed - consumedSoFar);
          if (deltaDrain > 0) {
            chargingPlayer.crystals = Math.max(0, chargingPlayer.crystals - deltaDrain);
            base.storedCrystals = chargingPlayer.crystals;
            sw.atomicPlasmaCrystalConsumedSoFar = consumedSoFar + deltaDrain;
            worldDirty = true;
          }
        }

        if (now >= chargeEndsAt) {
          if (chargingPlayer && totalDrain > 0) {
            sealPlayerAccountResources(chargingPlayer, DATA_DIR);
          }
          sw.atomicPlasmaState = 'flying';
          sw.atomicPlasmaLaunchedAt = now;
          const muzzleDist = ATOMIC_PLASMA_VISUAL_SIZE * 0.58;
          sw.atomicPlasmaProjectileX = swX + Math.cos(sw.aimAngleRad) * muzzleDist;
          sw.atomicPlasmaProjectileY = swY + Math.sin(sw.aimAngleRad) * muzzleDist;
          sw.atomicPlasmaProjectileSpeed = getAtomicPlasmaProjectileSpeed(0);
          pushCombatFX({
            type: 'super_atomic_plasma_launch',
            fromX: sw.atomicPlasmaProjectileX,
            fromY: sw.atomicPlasmaProjectileY,
            toX: targetX,
            toY: targetY,
            shooterAngle: sw.aimAngleRad,
            shooterSize: ATOMIC_PLASMA_VISUAL_SIZE,
            color: '#60a5fa',
            secondaryColor: '#ffffff',
            damage: 0,
            evaded: false,
            zoneId: baseZoneId,
            battleRoomId: swChannelRoomId,
          });
          worldDirty = true;
        }
      } else if (apState === 'flying') {
        const launchedAt = sw.atomicPlasmaLaunchedAt || now;
        const flightElapsedSec = Math.max(0, (now - launchedAt) / 1000);
        const speed = getAtomicPlasmaProjectileSpeed(flightElapsedSec);
        sw.atomicPlasmaProjectileSpeed = speed;

        const curProjX =
          typeof sw.atomicPlasmaProjectileX === 'number' ? sw.atomicPlasmaProjectileX : swX;
        const curProjY =
          typeof sw.atomicPlasmaProjectileY === 'number' ? sw.atomicPlasmaProjectileY : swY;
        const dx = targetX - curProjX;
        const dy = targetY - curProjY;
        const dist = Math.hypot(dx, dy);
        const step = speed * dtSec;

        if (dist <= step || dist <= 8) {
          sw.atomicPlasmaProjectileX = targetX;
          sw.atomicPlasmaProjectileY = targetY;
          sw.atomicPlasmaState = 'expanding';
          sw.atomicPlasmaImpactAt = now;
          sw.atomicPlasmaDomeRadius = ATOMIC_PLASMA_PROJECTILE_CORE_RADIUS;
          sw.atomicPlasmaDomeSpeed = getAtomicPlasmaDomeExpansionSpeed(0);
          pushCombatFX({
            type: 'super_atomic_plasma_impact',
            fromX: targetX,
            fromY: targetY,
            toX: targetX,
            toY: targetY,
            shooterAngle: sw.aimAngleRad,
            shooterSize: ATOMIC_PLASMA_PROJECTILE_CORE_RADIUS * 2,
            color: '#38bdf8',
            secondaryColor: '#ffffff',
            damage: getAtomicPlasmaEffectivePower({
              distanceFromImpact: 0,
              currentDomeRadius: ATOMIC_PLASMA_PROJECTILE_CORE_RADIUS,
              level: sw.level,
              isFadingOut: false,
            }),
            evaded: false,
            zoneId: baseZoneId,
            battleRoomId: swChannelRoomId,
          });
          applyAtomicPlasmaDomeDamageTick(ATOMIC_PLASMA_PROJECTILE_CORE_RADIUS, false);
        } else {
          sw.atomicPlasmaProjectileX = curProjX + (dx / dist) * step;
          sw.atomicPlasmaProjectileY = curProjY + (dy / dist) * step;
        }
        worldDirty = true;
      } else if (apState === 'expanding') {
        const maxDomeRadius =
          typeof sw.atomicPlasmaMaxDomeRadius === 'number' &&
          Number.isFinite(sw.atomicPlasmaMaxDomeRadius) &&
          sw.atomicPlasmaMaxDomeRadius > 0
            ? sw.atomicPlasmaMaxDomeRadius
            : getEffectiveAtomicPlasmaMaxDomeRadius({
                warModeConfig: world.warModeConfig,
                isShooterInBattleRoom: Boolean(
                  base.ownerId && battleRoomByPlayerId.has(base.ownerId)
                ),
              });
        sw.atomicPlasmaMaxDomeRadius = maxDomeRadius;
        const impactAt = sw.atomicPlasmaImpactAt || now;
        const impactElapsedSec = Math.max(0, (now - impactAt) / 1000);
        const expSpeed = getAtomicPlasmaDomeExpansionSpeed(impactElapsedSec);
        sw.atomicPlasmaDomeSpeed = expSpeed;
        const nextRadius = Math.min(
          maxDomeRadius,
          (sw.atomicPlasmaDomeRadius || ATOMIC_PLASMA_PROJECTILE_CORE_RADIUS) + expSpeed * dtSec
        );
        sw.atomicPlasmaDomeRadius = nextRadius;
        applyAtomicPlasmaDomeDamageTick(nextRadius, false);

        if (nextRadius >= maxDomeRadius) {
          sw.atomicPlasmaState = 'fading';
          sw.atomicPlasmaFadeStartedAt = now;
          sw.atomicPlasmaFadeEndsAt = now + ATOMIC_PLASMA_FADE_DURATION_MS;
        }
        worldDirty = true;
      } else if (apState === 'fading') {
        const maxDomeRadius =
          typeof sw.atomicPlasmaMaxDomeRadius === 'number' &&
          Number.isFinite(sw.atomicPlasmaMaxDomeRadius) &&
          sw.atomicPlasmaMaxDomeRadius > 0
            ? sw.atomicPlasmaMaxDomeRadius
            : getEffectiveAtomicPlasmaMaxDomeRadius({
                warModeConfig: world.warModeConfig,
                isShooterInBattleRoom: Boolean(
                  base.ownerId && battleRoomByPlayerId.has(base.ownerId)
                ),
              });
        sw.atomicPlasmaMaxDomeRadius = maxDomeRadius;
        const fadeEndsAt = sw.atomicPlasmaFadeEndsAt || now;
        applyAtomicPlasmaDomeDamageTick(maxDomeRadius, true);
        if (now >= fadeEndsAt) {
          pushCombatFX({
            type: 'super_weapon_vanish_flash',
            fromX: swX,
            fromY: swY,
            toX: swX,
            toY: swY,
            shooterAngle: sw.aimAngleRad,
            shooterSize: ATOMIC_PLASMA_VISUAL_SIZE,
            color: '#60a5fa',
            secondaryColor: '#ffffff',
            damage: 0,
            evaded: false,
            zoneId: baseZoneId,
            battleRoomId: swChannelRoomId,
          });
          if (Array.isArray(base.superWeapons)) {
            base.superWeapons = base.superWeapons.filter((w) => w.id !== sw.id);
          }
          base.activeSuperWeapon = null;
          // Al culminar la existencia del impacto de Atomic Plasma, desactivar los Escudos anti atomic vinculados a este disparo
          const zoneBasesOnFadeEnd = basesByZone.get(baseZoneId) || [];
          for (const zb of zoneBasesOnFadeEnd) {
            if (
              zb.activeAntiAtomicShield &&
              zb.activeAntiAtomicShield.linkedAtomicShotBaseId === base.id
            ) {
              zb.activeAntiAtomicShield = null;
            }
            if (zb.activeSuperWeapon?.typeId === 'anti_atomic_shield') {
              zb.activeSuperWeapon = null;
            }
          }
        }
        worldDirty = true;
      }
    }
  }

  // Si alguna Titanus en cualquiera de las 8 zonas fue reducida a <= 0 HP durante los disparos de este mismo tick, procesar su derrota de inmediato
  const defeatedTitanusShipsNow = world.ships.filter((s) => s.isTitanus && s.energy <= 0);
  if (defeatedTitanusShipsNow.length > 0) {
    const defeatedIds = new Set<string>();
    for (const defeatedTitanusNow of defeatedTitanusShipsNow) {
      const dZone = getShipZoneId(defeatedTitanusNow);
      const dTState = getZoneTitanusState(dZone);
      if (dTState && dTState.phase === 'active') {
        distributeTitanusLootToAttackers({
          totalCrystals: defeatedTitanusNow.cargoCrystals || 0,
          totalBlocks: defeatedTitanusNow.titanusStoredBlocks || 0,
          payoutRatio: TITANUS_DEFEAT_LOOT_PAYOUT_RATIO,
          reasonTitle: `¡SUPER NAVE ${TITANUS_SHIP_NAME} DERROTADA! (100% Botín Repartido)`,
          titanusX: defeatedTitanusNow.x,
          titanusY: defeatedTitanusNow.y,
          zoneId: dZone,
        });
        dTState.carriedOverCrystals = 0;
        dTState.carriedOverBlocks = 0;
        dTState.phase = 'cooldown';
        dTState.cycleId = Math.max(1, dTState.cycleId || 1);
        dTState.lastCycleEndedAt = now;
        dTState.lastCycleOutcome = 'destroyed';
        dTState.nextSpawnLevel = getNextTitanusLevelAfterCycle(
          defeatedTitanusNow.level || dTState.nextSpawnLevel || TITANUS_MIN_LEVEL,
          'destroyed'
        );
        dTState.activeShipId = null;
        dTState.activeSince = null;
        dTState.superRays = [];
        dTState.nextSphereStartAt =
          now + getTitanusRespawnDelayMs(dTState.cycleId) - TITANUS_SPHERE_DURATION_MS;
        dTState.lastEventMessage = `¡Super Nave ${TITANUS_SHIP_NAME} destruida! En su próxima aparición saldrá en Nivel ${dTState.nextSpawnLevel}.`;
        pushCombatFX({
          type: 'base_destruction',
          fromX: defeatedTitanusNow.x,
          fromY: defeatedTitanusNow.y,
          toX: defeatedTitanusNow.x,
          toY: defeatedTitanusNow.y,
          shooterAngle: defeatedTitanusNow.angle,
          shooterSize: TITANUS_VISUAL_RADIUS,
          color: '#38bdf8',
          secondaryColor: '#ffffff',
          damage: 500,
          evaded: false,
          zoneId: dZone,
        });
        defeatedIds.add(defeatedTitanusNow.id);
        worldDirty = true;
      }
    }
    if (defeatedIds.size > 0) {
      world.ships = world.ships.filter((s) => !defeatedIds.has(s.id));
    }
  }
  reconcileWarModeBattleRooms();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  let httpsDetectedProtocol: 'https' | 'http' = 'http';
  let httpsNginxProxyDetected = false;
  let httpsLastCleanupAt = 0;
  let httpsTotalCleanupsRun = 0;
  let httpsTotalFreedEntries = 0;
  let httpsLastCleanupFreedEntries = 0;
  let httpsWsBackpressureDropsCount = 0;

  // Middleware ligero compatible con Nginx + HTTPS: detecta proxy inverso y evita buffering en /api/* cuando Configuración HTTPS está activa
  app.use((req, res, next) => {
    const fwdProto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
    if (fwdProto.includes('https') || req.secure) {
      httpsDetectedProtocol = 'https';
    }
    if (
      req.headers['x-nginx-proxy'] ||
      req.headers['x-real-ip'] ||
      req.headers['x-forwarded-for']
    ) {
      httpsNginxProxyDetected = true;
    }
    const shouldDisableProxyBuffering =
      req.path.startsWith('/api/') &&
      ((world.httpsConfig?.enabled && world.httpsConfig.nginxAntiBufferingEnabled) ||
        httpsDetectedProtocol === 'https' ||
        httpsNginxProxyDetected);
    if (shouldDisableProxyBuffering) {
      res.setHeader('X-Accel-Buffering', 'no');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
    }
    next();
  });

  const server = http.createServer(app);
  function applyHttpsServerTimeouts() {
    const tuning = computeHttpsNginxRuntimeTuning(world.httpsConfig);
    // Mantener siempre keepAliveTimeout >= 65s para evitar cortes TCP prematuros con Nginx/Cloudflare sobre HTTPS
    server.keepAliveTimeout = Math.max(65_000, tuning.httpKeepAliveTimeoutMs);
    server.headersTimeout = Math.max(66_000, tuning.httpHeadersTimeoutMs);
    server.requestTimeout = tuning.active || httpsDetectedProtocol === 'https' ? 0 : 300_000;
  }
  applyHttpsServerTimeouts();

  server.on('connection', (socket) => {
    socket.setNoDelay(true);
    socket.setKeepAlive(true, 15_000);
  });
  const wss = new WebSocketServer({
    server,
    path: '/ws',
    perMessageDeflate: {
      zlibDeflateOptions: {
        level: 1,
        memLevel: 7,
      },
      zlibInflateOptions: {
        chunkSize: 16 * 1024,
      },
      clientNoContextTakeover: true,
      serverNoContextTakeover: true,
      concurrencyLimit: 10,
      // Solo comprimir frames grandes (>= 4KB); los deltas rápidos de combate vuelan sin latencia zlib sobre TCP_NODELAY
      threshold: 4096,
    },
    maxPayload: 15 * 1024 * 1024,
  });
  // Emitir X-Accel-Buffering: no en el propio handshake 101 de WebSocket para desactivar el buffering del proxy Nginx inmediatamente sobre HTTPS
  wss.on('headers', (headers) => {
    headers.push('X-Accel-Buffering: no');
    headers.push('Cache-Control: no-store, no-transform');
  });

  const clients = new Map<
    WebSocket,
    {
      playerId: string | null;
      zoneId: number;
      channelId?: string;
      isAlive: boolean;
      needsFullSync?: boolean;
      flow: ClientRealtimeSyncFlowState;
    }
  >();
  const sseClients = new Map<
    express.Response,
    { playerId: string | null; zoneId: number; channelId?: string }
  >();

  let cachedZoneSummariesAt = 0;
  let cachedZoneSummaries: GalaxyZoneSummary[] = [];
  function getCachedZoneSummaries(nowMs = Date.now(), force = false): GalaxyZoneSummary[] {
    if (force || cachedZoneSummaries.length === 0 || nowMs - cachedZoneSummariesAt >= 1000) {
      cachedZoneSummaries = buildGalaxyZoneSummaries(
        world.bases,
        nowMs,
        world.zoneActivationOverrides
      );
      cachedZoneSummariesAt = nowMs;
    }
    return cachedZoneSummaries;
  }

  let cachedUniversalRankingsAt = 0;
  let cachedUniversalRankings: GalaxyPlayerRankingsResult | null = null;
  function getCachedUniversalRankings(
    nowMs = Date.now(),
    force = false
  ): GalaxyPlayerRankingsResult {
    if (force || !cachedUniversalRankings || nowMs - cachedUniversalRankingsAt >= 2500) {
      cachedUniversalRankings = buildGalaxyPlayerRankings({
        players: world.players,
        bases: world.bases,
        ships: world.ships,
      });
      cachedUniversalRankingsAt = nowMs;
    }
    return cachedUniversalRankings;
  }

  function resolveClientZoneId(playerId?: string | null, requestedZoneId?: unknown): number {
    const parsedReqZone =
      requestedZoneId !== undefined && requestedZoneId !== null && requestedZoneId !== ''
        ? Number(requestedZoneId)
        : undefined;
    // El Administrador en Modo Observador (__ADMIN_OBSERVER__) puede acceder y observar cualquiera de las 6 zonas (1..6) libremente sin base
    if (playerId === '__ADMIN_OBSERVER__') {
      return normalizeZoneId(parsedReqZone, 1);
    }
    const openZoneIds = getOpenZoneIdsForBasePurchase(
      world.bases,
      Date.now(),
      world.zoneActivationOverrides
    );
    const defaultOpenZone = openZoneIds[0] ?? 1;
    if (playerId && world.players[playerId]) {
      const p = world.players[playerId];
      if (p.baseId) {
        return getPlayerZoneId(p);
      }
      const candidate =
        parsedReqZone !== undefined
          ? normalizeZoneId(parsedReqZone, p.zoneId || defaultOpenZone)
          : normalizeZoneId(p.zoneId, defaultOpenZone);
      if (openZoneIds.length > 0 && !openZoneIds.includes(candidate)) {
        return defaultOpenZone;
      }
      return candidate;
    }
    const fallbackCandidate = normalizeZoneId(parsedReqZone, defaultOpenZone);
    if (openZoneIds.length > 0 && !openZoneIds.includes(fallbackCandidate)) {
      return defaultOpenZone;
    }
    return fallbackCandidate;
  }

  function buildFullWorldObject(zoneId = 1, viewerPlayerId?: string | null) {
    const nowMs = Date.now();
    const z = normalizeZoneId(zoneId, 1);
    ensurePerZoneWorldMaps(world, nowMs);

    const zoneBases = world.bases.filter((b) => getBaseZoneId(b) === z);
    const zoneBaseIds = new Set(zoneBases.map((b) => b.id));
    const zoneShips = world.ships.filter((s) => getShipZoneId(s) === z);

    const sanitizedPlayers: Record<string, PlayerAccount> = {};
    const zonePlayerIds = new Set<string>();
    for (const [k, p] of Object.entries(world.players)) {
      const pZone = p.baseId
        ? zoneBaseIds.has(p.baseId)
          ? z
          : getPlayerZoneId(p)
        : normalizeZoneId(p.zoneId, 1);
      if (pZone === z || (viewerPlayerId && k === viewerPlayerId)) {
        zonePlayerIds.add(k);
        sanitizedPlayers[k] = {
          ...p,
          zoneId: pZone,
          passwordHash: '',
          encryptedWalletBinding: null,
          encryptedResourceVault: null,
          securitySeal: null,
        };
      }
    }

    const zoneCombatFX = (world.recentCombatFX || []).filter((fx) =>
      typeof fx.zoneId === 'number' ? fx.zoneId === z : getZoneIdForPoint(fx.fromX, fx.fromY) === z
    );
    const zoneActiveBattleRooms = (world.activeBattleRooms || []).filter(
      (r) => normalizeZoneId(r.zoneId, 1) === z
    );
    const viewerChannel = resolveWarModeClientChannel({
      warModeConfig: world.warModeConfig,
      playerId: viewerPlayerId,
      zoneId: z,
      activeBattleRooms: zoneActiveBattleRooms,
    });
    const channelEntities = filterWorldEntitiesForWarModeChannel({
      channel: viewerChannel,
      bases: zoneBases,
      ships: zoneShips,
      recentCombatFX: zoneCombatFX,
    });
    const isBattleChannel = viewerChannel.mode === 'battle_room';
    const channelBases = isBattleChannel
      ? channelEntities.bases
      : projectInBattleBasesAtHomeForOpenMap({
          openMapBases: channelEntities.bases,
          allZoneBases: zoneBases,
          activeBattleRooms: zoneActiveBattleRooms,
        });
    const zTitanusRaw = getZoneTitanusState(z);
    const zBlessRaw = getZoneBlessState(z);
    const zBless2Raw = getZoneBless2State(z);
    const channelTitanusState = isBattleChannel
      ? { ...zTitanusRaw, phase: 'cooldown' as const, activeShipId: null, superRays: [] }
      : zTitanusRaw;
    const channelBlessState = isBattleChannel ? { ...zBlessRaw, couriers: [] } : zBlessRaw;
    const channelBless2State = isBattleChannel ? { ...zBless2Raw, couriers: [] } : zBless2Raw;
    const channelActiveBattleRooms = isBattleChannel
      ? viewerChannel.battleRoom
        ? [viewerChannel.battleRoom]
        : []
      : zoneActiveBattleRooms;

    const zoneMessages = (world.messages || []).filter((m) => zonePlayerIds.has(m.recipientId));
    const zoneAttackHistory = (world.attackHistory || []).filter(
      (h) => zonePlayerIds.has(h.attackerId) || zonePlayerIds.has(h.defenderId)
    );
    const zoneChatMessages = (world.chatMessages || []).filter((c) =>
      zonePlayerIds.has(c.senderId)
    );
    const zoneMarketOrders = (world.marketOrders || []).filter((o) =>
      zonePlayerIds.has(o.sellerId)
    );
    const zoneMarketHistory = (world.marketHistory || []).filter(
      (h) => zonePlayerIds.has(h.sellerId) || zonePlayerIds.has(h.buyerId)
    );

    const {
      pirateScheduleByZone: _omitP,
      titanusByZone: _omitT,
      blessByZone: _omitB,
      bless2ByZone: _omitB2,
      ...baseWorldFields
    } = world;

    return {
      ...baseWorldFields,
      activeZoneId: z,
      activeChannelId: viewerChannel.channelId,
      renderFps: normalizeAdminRenderFps(world.renderFps),
      wsShipDeltaOnlyEnabled: Boolean(world.wsShipDeltaOnlyEnabled),
      externalWalletEnabled:
        typeof world.externalWalletEnabled === 'boolean'
          ? world.externalWalletEnabled
          : DEFAULT_EXTERNAL_WALLET_ENABLED,
      diviWalletEnabledForUsers: Boolean(diviDbStore.getAdminDiviConfig().enabledForUsers),
      zoneActivationOverrides: normalizeAdminZoneActivationOverrides(world.zoneActivationOverrides),
      gameplayPricing: normalizeAdminGameplayPricingConfig(world.gameplayPricing),
      ramServerOnlyModeEnabled:
        typeof world.ramServerOnlyModeEnabled === 'boolean'
          ? world.ramServerOnlyModeEnabled
          : DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
      render2DModeEnabled:
        typeof world.render2DModeEnabled === 'boolean'
          ? world.render2DModeEnabled
          : DEFAULT_RENDER_2D_MODE_ENABLED,
      performanceMonitorEnabled:
        typeof world.performanceMonitorEnabled === 'boolean'
          ? world.performanceMonitorEnabled
          : DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
      websocket2Enabled:
        typeof world.websocket2Enabled === 'boolean'
          ? world.websocket2Enabled
          : DEFAULT_WEBSOCKET2_COMBAT_ENABLED,
      mobileAdaptiveModeEnabled:
        typeof world.mobileAdaptiveModeEnabled === 'boolean'
          ? world.mobileAdaptiveModeEnabled
          : DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED,
      websocket3Enabled:
        typeof world.websocket3Enabled === 'boolean'
          ? world.websocket3Enabled
          : DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED,
      arregloDisparosEnabled:
        typeof world.arregloDisparosEnabled === 'boolean'
          ? world.arregloDisparosEnabled
          : DEFAULT_ARREGLO_DISPAROS_ENABLED,
      rafagasDisparos: normalizeAdminRafagasDisparosConfig(world.rafagasDisparos),
      httpsConfig: normalizeAdminHttpsNginxConfig(world.httpsConfig),
      warModeConfig: normalizeAdminWarModeConfig(world.warModeConfig),
      activeBattleRooms: channelActiveBattleRooms,
      accessCountdown: normalizeAdminAccessCountdownConfig(world.accessCountdown, nowMs),
      graphicOptimizationEnabled:
        typeof world.graphicOptimizationEnabled === 'boolean'
          ? world.graphicOptimizationEnabled
          : DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
      spaceBgWeightReductionPercent: normalizeSpaceBgWeightReductionPercent(
        world.spaceBgWeightReductionPercent
      ),
      adminBroadcastMessages: filterAdminBroadcastMessagesForViewer(
        world.adminBroadcastMessages,
        viewerPlayerId,
        nowMs
      ),
      specialShipsSchedule: normalizeAdminSpecialShipsScheduleConfig(world.specialShipsSchedule),
      unitStatsConfig: normalizeAdminUnitStatsConfig(world.unitStatsConfig),
      clans: (world.clans || []).filter((c) => normalizeZoneId(c.zoneId, 1) === z),
      zoneSummaries: getCachedZoneSummaries(nowMs, false),
      universalRankings: getCachedUniversalRankings(nowMs, false),
      bases: channelBases,
      ships: channelEntities.ships,
      players: sanitizedPlayers,
      recentCombatFX: channelEntities.recentCombatFX,
      messages: zoneMessages,
      attackHistory: zoneAttackHistory,
      chatMessages: zoneChatMessages,
      marketOrders: zoneMarketOrders,
      marketHistory: zoneMarketHistory,
      pirateSchedule: isBattleChannel ? [] : getZonePirateSchedule(z),
      titanusState: channelTitanusState,
      blessState: channelBlessState,
      bless2State: channelBless2State,
    };
  }

  const lastBroadcastShipCountByZone = new Map<number, number>();
  const lastBroadcastBaseIdsKeyByZone = new Map<number, string>();
  const lastBroadcastShipSnap = new Map<string, CompactShipBroadcastSnapshot>();
  const lastBroadcastBaseSig = new Map<string, string>();
  const lastBroadcastPlayerSig = new Map<string, string>();
  const lastBroadcastShipFullSig = new Map<string, string>();
  const broadcastedCombatFxIds = new Set<string>();
  const lastBroadcastHistorySigByZone = new Map<number, string>();
  const lastBroadcastMessagesSigByZone = new Map<number, string>();
  const lastBroadcastChatSigByZone = new Map<number, string>();
  const lastBroadcastTitanusSigByZone = new Map<number, string>();
  const lastBroadcastBlessSigByZone = new Map<number, string>();
  const lastBroadcastBless2SigByZone = new Map<number, string>();
  const lastBroadcastMarketSigByZone = new Map<number, string>();
  const lastBroadcastRenderFpsByZone = new Map<number, number>();
  const lastBroadcastWarModeSigByZone = new Map<number, string>();
  const lastBroadcastBattleRoomsSigByZone = new Map<number, string>();
  const lastBroadcastWaitlistSigByZone = new Map<number, string>();

  // Deduplicación independiente por Sala de Batalla en Modo Guerra (`battle:<roomId>`):
  // respeta `wsShipDeltaOnlyEnabled`, evita duplicar bases/naves en cada tick de 15Hz y reduce ~80% el payload en batalla.
  const lastBroadcastRoomBaseIdsKeyByRoomId = new Map<string, string>();
  const lastBroadcastRoomShipCountByRoomId = new Map<string, number>();
  const lastBroadcastRoomBaseSigByRoomId = new Map<string, Map<string, string>>();
  const lastBroadcastRoomShipSnapByRoomId = new Map<
    string,
    Map<string, CompactShipBroadcastSnapshot>
  >();
  const lastBroadcastRoomShipFullSigByRoomId = new Map<string, Map<string, string>>();
  const lastBroadcastRoomPlayerSigByRoomId = new Map<string, Map<string, string>>();
  const lastBroadcastRoomMetaSigByRoomId = new Map<string, string>();
  const lastBroadcastRoomMessagesSigByRoomId = new Map<string, string>();

  function getWarModeConfigBroadcastSignature(cfg: GalaxyWorldState['warModeConfig']): string {
    const n = normalizeAdminWarModeConfig(cfg);
    return `${n.enabled ? 1 : 0}|${n.attackerSpawnDistanceU}|${n.allySpawnDistanceU}|${n.arenaNavigationMarginU}|${n.outsideBattleShipPerimeterRadiusU}|${n.homeBaseZoomRadiusU}|${n.battleAtomicPlasmaMaxRadiusU}|${n.maxPlayersPerSide}|${n.outsideBattleMaxZoom}|${n.titanusActiveMaxZoom}|${n.leaderWithdrawCostBlocks}|${n.allyWithdrawCostBlocks}|${n.updatedAt}`;
  }

  function getBattleRoomsBroadcastSignature(rooms: GalaxyWorldState['activeBattleRooms']): string {
    if (!Array.isArray(rooms) || rooms.length === 0) return '0';
    return rooms
      .map((r) => {
        const partsSig = (r.participants || [])
          .map(
            (p) =>
              `${p.playerId}:${p.side}:${p.baseId || ''}:${p.withdrawn ? 1 : 0}:${p.luminousPowerUntil || 0}`
          )
          .join(',');
        const wReq = r.pendingWithdrawRequest
          ? `${r.pendingWithdrawRequest.requesterId}:${r.pendingWithdrawRequest.targetApproverId}:${r.pendingWithdrawRequest.requestedAt}:${r.pendingWithdrawRequest.costBlocks}`
          : '';
        const concl = r.conclusionState
          ? `${r.conclusionState.winningSide}:${r.conclusionState.startedAt}:${r.conclusionState.concludesAt}:${r.conclusionState.destroyedBaseId || ''}`
          : '';
        const blocksSig = r.blocksEarnedByPlayerId
          ? Object.entries(r.blocksEarnedByPlayerId)
              .map(([k, v]) => `${k}=${v}`)
              .join(',')
          : '';
        return `${r.id}:${r.status || 'active'}:${r.zoneId}:${partsSig}:${wReq}:${concl}:${blocksSig}`;
      })
      .join('|');
  }

  function getWaitlistBroadcastSignature(queue: GalaxyWorldState['baseWaitlistQueue']): string {
    if (!Array.isArray(queue) || queue.length === 0) return '0';
    return `${queue.length}:${queue.map((q) => `${q.id}:${q.playerId}:${q.status}:${q.assignedBaseId || ''}:${q.expiresAt || 0}`).join(',')}`;
  }

  function pruneInactiveBattleRoomBroadcastCaches(): number {
    const activeIds = new Set(
      (world.activeBattleRooms || [])
        .filter((r) => r.status !== 'concluded')
        .map((r) => r.id)
    );
    let freed = 0;
    const maps: Array<Map<string, unknown>> = [
      lastBroadcastRoomBaseIdsKeyByRoomId,
      lastBroadcastRoomShipCountByRoomId,
      lastBroadcastRoomBaseSigByRoomId,
      lastBroadcastRoomShipSnapByRoomId,
      lastBroadcastRoomShipFullSigByRoomId,
      lastBroadcastRoomPlayerSigByRoomId,
      lastBroadcastRoomMetaSigByRoomId,
      lastBroadcastRoomMessagesSigByRoomId,
    ];
    for (const m of maps) {
      for (const key of m.keys()) {
        if (!activeIds.has(key)) {
          m.delete(key);
          freed++;
        }
      }
    }
    return freed;
  }

  function getMarketBroadcastSignature(
    orders: GalaxyMarketOrder[] | undefined,
    history: GalaxyMarketTransaction[] | undefined
  ): string {
    const oList = Array.isArray(orders) ? orders : [];
    const hList = Array.isArray(history) ? history : [];
    const oSig = oList
      .map((o) => `${o.id}:${o.priceBlocks}:${o.crystalAmount || 0}:${o.unitPriceBlocksPerCrystal || 0}`)
      .join(',');
    const hSig = hList.length > 0 ? `${hList.length}:${hList[0].id}:${hList[hList.length - 1].id}` : '0';
    return `${oList.length}|${oSig}|${hSig}`;
  }

  function getShipBroadcastSignature(s: ShipInstance): string {
    return `${Math.round(s.x)}|${Math.round(s.y)}|${Math.round(s.vx)}|${Math.round(s.vy)}|${s.angle.toFixed(2)}|${Math.round(s.energy)}|${s.maxEnergy}|${s.level}|${s.order}|${s.targetBaseId || ''}|${s.targetX ?? ''}|${s.targetY ?? ''}|${Math.round(s.cargoCrystals)}|${s.miningStartedAt || 0}|${s.depositingStartedAt || 0}|${s.upgradeCompletesAt || 0}|${s.frozenUntil || 0}|${s.pirateState || ''}|${s.pirateStealStartedAt || 0}|${s.pirateBasesRobbed || 0}|${s.pirateBoosterActive ? 1 : 0}|${Math.round(s.pirateStoredBlocks || 0)}|${s.blessPhase || ''}|${s.blessCurrentStop || 0}|${s.titanusPhase || ''}|${Math.round(s.titanusBigCannonEnergy || 0)}|${s.titanusStoredBlocks || 0}|${s.jumpStartedAt || 0}|${s.jumpArrivesAt || 0}|${s.jumpingToX ?? ''}|${s.jumpingToY ?? ''}|${s.jumpAppearEffectUntil || 0}`;
  }

  function getBaseBroadcastSignature(b: StarBaseInstance): string {
    let defSig = `${b.defenses.length}`;
    for (let i = 0; i < b.defenses.length; i++) {
      const d = b.defenses[i];
      defSig += `,${d.id}:${d.level || 1}:${Math.round(d.energy)}:${d.upgradeCompletesAt || 0}:${d.angleRad.toFixed(2)}:${Math.round(d.distance || 0)}`;
    }
    const storedSw = Array.isArray(b.superWeapons)
      ? b.superWeapons
          .map(
            (w) =>
              `${w.id}:${w.typeId}:${w.level}:${w.remainingUses ?? SUPER_WEAPON_MAX_USES}:${w.cooldownUntil || 0}`
          )
          .join(',')
      : '';
    const activeSw = b.activeSuperWeapon
      ? `${b.activeSuperWeapon.id}:${b.activeSuperWeapon.typeId}:${b.activeSuperWeapon.level}:${b.activeSuperWeapon.remainingUses ?? 0}:${b.activeSuperWeapon.phase}:${b.activeSuperWeapon.aimAngleRad.toFixed(2)}:${b.activeSuperWeapon.nanoPhase || ''}:${b.activeSuperWeapon.laserFiringStartedAt || 0}:${b.activeSuperWeapon.atomicPlasmaState || ''}:${Math.round(b.activeSuperWeapon.atomicPlasmaProjectileX || 0)},${Math.round(b.activeSuperWeapon.atomicPlasmaProjectileY || 0)}:${Math.round(b.activeSuperWeapon.atomicPlasmaDomeRadius || 0)}:${(b.activeSuperWeapon.nanobots || []).map((nb) => `${nb.x},${nb.y}`).join(';')}`
      : '';
    const autoSwSig = b.autoSuperWeaponConfig
      ? `${b.autoSuperWeaponConfig.enabled ? 1 : 0}:${(b.autoSuperWeaponConfig.allowedTypeIds || []).join(',')}:${(b.autoSuperWeaponConfig.disabledWeaponIds || []).join(',')}:${b.autoSuperWeaponConfig.maxAutoActivations}:${b.autoSuperWeaponConfig.remainingAutoActivations}`
      : '0';
    const bridgeSig = b.crystalBridge
      ? `${b.crystalBridge.level}:${Math.round(b.crystalBridge.energy)}:${b.crystalBridge.maxEnergy}:${b.crystalBridge.isDestroyed ? 1 : 0}:${b.crystalBridge.nanobotCount}:${b.crystalBridge.rebuiltAt || 0}`
      : '0';
    const antiAtomicSig = b.activeAntiAtomicShield
      ? `${b.activeAntiAtomicShield.id}:${b.activeAntiAtomicShield.remainingUses}:${b.activeAntiAtomicShield.expiresAt}:${b.activeAntiAtomicShield.linkedAtomicShotBaseId || ''}`
      : '0';
    const crystalNodeBucket = Math.floor((b.crystalNode?.remaining || 0) / 10);
    return `${b.zoneId || 1}|${Math.round(b.x)}|${Math.round(b.y)}|${Math.round(b.crystalNode?.x || 0)}|${Math.round(b.crystalNode?.y || 0)}|${b.ownerId || ''}|${b.ownerName || ''}|${b.name}|${b.level}|${Math.round(b.energy)}|${b.maxEnergy}|${b.isDestroyed ? 1 : 0}|${b.destroyedAt || 0}|${b.rebuildCompletesAt || 0}|${b.clanRebuild50PaidByClanId || ''}:${b.clanRebuild50PaidAmountBlocks || 0}|${b.upgradeCompletesAt || 0}|${Math.round(b.storedCrystals)}|${crystalNodeBucket}|${b.crystalNode?.depletedAt || 0}|${b.truceUntil || 0}|${b.awayModeUntil || 0}|${b.flagId || ''}|${b.flagShowOnShips ? 1 : 0}|${b.shipBuildQueue?.length || 0}|${b.defenseBuildQueue?.length || 0}|${b.superWeaponCooldownUntil || 0}|${b.galacticJumps || 0}|${b.reservedForWaitlistPlayerId || ''}|${b.reservedForWaitlistExpiresAt || 0}|${b.inBattleZone ? 1 : 0}|${b.activeBattleRoomId || ''}|${autoSwSig}|${bridgeSig}|${defSig}|${storedSw}|${activeSw}|${antiAtomicSig}`;
  }

  function getPlayerBroadcastSignature(p: PlayerAccount): string {
    const schedSig = p.awayModeScheduled
      ? `${p.awayModeScheduled.mode}:${p.awayModeScheduled.paidHours}:${p.awayModeScheduled.activateAt}`
      : '';
    return `${p.username}|${Math.round(p.blocks)}|${Math.round(p.crystals)}|${p.baseId || ''}|${p.zoneId || 1}|${p.clanId || ''}:${p.hasClanPermit ? 1 : 0}:${p.authorizesClanBaseRestore ? 1 : 0}|${p.kills}|${p.destroyedUnitsCount || p.kills}|${p.basesConquered}|${p.battleScore || 0}|${p.truceUntil || 0}|${p.truceBroken ? 1 : 0}|${p.awayModeUntil || 0}|${p.awayModeFreeRemainingMs ?? AWAY_MODE_FREE_DAILY_DURATION_MS}|${p.awayModeFreePausesUsedToday || 0}|${p.lastPvpCombatAt || 0}|${schedSig}|${p.isOnline ? 1 : 0}|${p.autoReturnIdleShips ? 1 : 0}|${p.mainMenuPurchasedBlocks || 0}|${p.mainMenuPurchaseRateBlocksPerToken || 200}|${p.lastAtomicPlasmaUsedAt || p.lastAtomicPlasmaPurchasedAt || 0}|${p.galacticJumps || 0}|${(p.unlockedCruiserPowers || []).join(',')}|${(p.alliedPlayerIds || []).join(',')}|${(p.declaredWarOnIds || []).join(',')}|${(p.pendingAllianceRequestsFrom || []).join(',')}|${p.emptyAccountWarningSent ? 1 : 0}|${p.menuPreferences?.updatedAt || 0}`;
  }

  function getMessagesBroadcastSignature(msgs: GalaxyMessage[] | undefined): string {
    if (!Array.isArray(msgs) || msgs.length === 0) return '0';
    let stateSum = 0;
    for (let i = 0; i < msgs.length; i++) {
      const m = msgs[i];
      stateSum += (m.read ? 1 : 0) + (m.alertDismissed ? 2 : 0);
    }
    return `${msgs.length}:${msgs[0].id}:${stateSum}`;
  }

  function getAttackHistoryBroadcastSignature(hist: AttackHistoryRecord[] | undefined): string {
    if (!Array.isArray(hist) || hist.length === 0) return '0';
    return `${hist.length}:${hist[0].id}:${hist[0].timestamp}`;
  }

  function getChatBroadcastSignature(chats: GalaxyChatMessage[] | undefined): string {
    if (!Array.isArray(chats) || chats.length === 0) return '0';
    const last = chats[chats.length - 1];
    let upgradedCount = 0;
    for (let i = 0; i < chats.length; i++) {
      if (chats[i].translationVersion === CHAT_TRANSLATION_VERSION) {
        upgradedCount += 1;
      }
    }
    return `${chats.length}:${last.id}:${last.timestamp}:${upgradedCount}`;
  }

  const inFlightChatTranslationUpgrades = new Map<
    string,
    Promise<{
      textEs: string;
      textEn: string;
      sourceLang: 'es' | 'en' | 'other';
      translationVersion: number;
    } | null>
  >();

  async function upgradeChatMessageTranslationById(messageId: string): Promise<{
    textEs: string;
    textEn: string;
    sourceLang: 'es' | 'en' | 'other';
    translationVersion: number;
  } | null> {
    if (!messageId || !Array.isArray(world.chatMessages)) return null;
    const existing = world.chatMessages.find((m) => m.id === messageId);
    if (!existing) return null;
    if (existing.translationVersion === CHAT_TRANSLATION_VERSION) {
      return {
        textEs: existing.textEs,
        textEn: existing.textEn,
        sourceLang: existing.sourceLang,
        translationVersion: CHAT_TRANSLATION_VERSION,
      };
    }

    const activePromise = inFlightChatTranslationUpgrades.get(messageId);
    if (activePromise) return activePromise;

    const job = (async () => {
      try {
        const result = await translateChatMessageBothLanguages(existing.originalText);
        const target = (world.chatMessages || []).find((m) => m.id === messageId);
        if (target) {
          target.sourceLang = result.sourceLang;
          target.textEs = result.textEs;
          target.textEn = result.textEn;
          target.translationVersion = CHAT_TRANSLATION_VERSION;
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
        }
        return result;
      } catch {
        return null;
      } finally {
        inFlightChatTranslationUpgrades.delete(messageId);
      }
    })();

    inFlightChatTranslationUpgrades.set(messageId, job);
    return job;
  }

  function getTitanusBroadcastSignature(ts: GalaxyWorldState['titanusState']): string {
    if (!ts) return 'none';
    const raysSig = Array.isArray(ts.superRays)
      ? ts.superRays.map((r) => `${r.id}:${Math.round(r.x)}:${Math.round(r.y)}`).join(',')
      : '';
    const impactKeys = ts.impactPointsByPlayer ? Object.keys(ts.impactPointsByPlayer).length : 0;
    const impactTotal = ts.impactPointsByPlayer
      ? Object.values(ts.impactPointsByPlayer).reduce((acc, v) => acc + (v?.points || 0), 0)
      : 0;
    return `${ts.phase}|${ts.cycleId || 0}|${ts.nextSpawnLevel || 1}|${ts.activeShipId || ''}|${ts.nextSphereStartAt}|${ts.sphereEndsAt || 0}|${Math.round(ts.sphereX)}|${Math.round(ts.sphereY)}|${impactKeys}:${impactTotal}|${raysSig}|${ts.lastEventMessage || ''}`;
  }

  function getBlessBroadcastSignature(bs: GalaxyWorldState['blessState']): string {
    if (!bs) return 'none';
    const couriersSig = Array.isArray(bs.couriers)
      ? bs.couriers.map((c) => `${c.id}:${c.phase}:${Math.round(c.x)}:${Math.round(c.y)}`).join(',')
      : '';
    return `${bs.phase}|${bs.currentUnitIndex}|${bs.activeShipId || ''}|${bs.currentStop}|${bs.phaseEndsAt || 0}|${bs.nextSpawnAt}|${bs.crystalsReceived}|${bs.pendingDispatches?.length || 0}|${bs.inRangeRevealedPlayerIds?.length || 0}|${couriersSig}`;
  }

  function getBless2BroadcastSignature(b2: GalaxyWorldState['bless2State']): string {
    if (!b2) return 'none';
    const couriersSig = Array.isArray(b2.couriers)
      ? b2.couriers.map((c) => `${c.id}:${c.phase}:${Math.round(c.x)}:${Math.round(c.y)}`).join(',')
      : '';
    return `${b2.phase}|${b2.cycleCount}|${b2.activeShipId || ''}|${b2.nextSpawnAt}|${Math.round(b2.shipX)}|${Math.round(b2.shipY)}|${b2.alertedPlayerIds?.length || 0}|${couriersSig}`;
  }

  function syncBroadcastSignaturesWithCurrentWorld() {
    lastBroadcastShipSnap.clear();
    lastBroadcastShipFullSig.clear();
    const countsByZone = new Map<number, number>();
    for (let i = 0; i < world.ships.length; i++) {
      const s = world.ships[i];
      const sz = getShipZoneId(s);
      countsByZone.set(sz, (countsByZone.get(sz) || 0) + 1);
      lastBroadcastShipSnap.set(s.id, buildSmartShipDeltaPatch(s, undefined).nextSnapshot);
      lastBroadcastShipFullSig.set(s.id, getShipBroadcastSignature(s));
    }
    lastBroadcastShipCountByZone.clear();
    for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
      lastBroadcastShipCountByZone.set(z, countsByZone.get(z) || 0);
      lastBroadcastTitanusSigByZone.set(z, getTitanusBroadcastSignature(getZoneTitanusState(z)));
      lastBroadcastBlessSigByZone.set(z, getBlessBroadcastSignature(getZoneBlessState(z)));
      lastBroadcastBless2SigByZone.set(z, getBless2BroadcastSignature(getZoneBless2State(z)));
    }
    lastBroadcastBaseSig.clear();
    for (let i = 0; i < world.bases.length; i++) {
      const b = world.bases[i];
      lastBroadcastBaseSig.set(b.id, getBaseBroadcastSignature(b));
    }
    lastBroadcastPlayerSig.clear();
    for (const [k, p] of Object.entries(world.players)) {
      lastBroadcastPlayerSig.set(k, getPlayerBroadcastSignature(p));
    }
    if (
      !world.arregloDisparosEnabled &&
      !world.websocket3Enabled &&
      !world.rafagasDisparos?.enabled &&
      !world.rafagasDisparos?.visibleAtAnyDistance
    ) {
      broadcastedCombatFxIds.clear();
      for (let i = 0; i < world.recentCombatFX.length; i++) {
        broadcastedCombatFxIds.add(world.recentCombatFX[i].id);
      }
    }
    lastBroadcastHistorySigByZone.clear();
    lastBroadcastMessagesSigByZone.clear();
    lastBroadcastChatSigByZone.clear();
    lastBroadcastMarketSigByZone.clear();
    lastBroadcastRenderFpsByZone.clear();
    lastBroadcastWarModeSigByZone.clear();
    lastBroadcastBattleRoomsSigByZone.clear();
    lastBroadcastWaitlistSigByZone.clear();
    lastBroadcastRoomBaseIdsKeyByRoomId.clear();
    lastBroadcastRoomShipCountByRoomId.clear();
    lastBroadcastRoomBaseSigByRoomId.clear();
    lastBroadcastRoomShipSnapByRoomId.clear();
    lastBroadcastRoomShipFullSigByRoomId.clear();
    lastBroadcastRoomPlayerSigByRoomId.clear();
    lastBroadcastRoomMetaSigByRoomId.clear();
    lastBroadcastRoomMessagesSigByRoomId.clear();
  }

  function buildDeltaObject(zoneId = 1, commitDeduplication = false, forceImmediateMeta = false) {
    const nowMs = Date.now();
    const z = normalizeZoneId(zoneId, 1);
    const zoneBasesAll = world.bases.filter((b) => getBaseZoneId(b) === z);
    const zoneBaseIds = new Set(zoneBasesAll.map((b) => b.id));
    const zoneShipsAll = world.ships.filter((s) => getShipZoneId(s) === z);
    const zoneActiveBattleRooms = (world.activeBattleRooms || []).filter(
      (r) => normalizeZoneId(r.zoneId, 1) === z
    );
    const zoneCombatFXAll = (world.recentCombatFX || []).filter((fx) =>
      typeof fx.zoneId === 'number' ? fx.zoneId === z : getZoneIdForPoint(fx.fromX, fx.fromY) === z
    );

    // En Modo Guerra, este delta de zona alimenta únicamente al canal de mapa abierto (`map:z<z>`):
    // excluye bases, naves y disparos de cualquier Sala de Batalla activa para no sobrecargar a quienes no batallan.
    const openMapChannel = resolveWarModeClientChannel({
      warModeConfig: world.warModeConfig,
      playerId: null,
      zoneId: z,
      activeBattleRooms: zoneActiveBattleRooms,
    });
    const openMapEntities = filterWorldEntitiesForWarModeChannel({
      channel: openMapChannel,
      bases: zoneBasesAll,
      ships: zoneShipsAll,
      recentCombatFX: zoneCombatFXAll,
    });
    const zoneBases = projectInBattleBasesAtHomeForOpenMap({
      openMapBases: openMapEntities.bases,
      allZoneBases: zoneBasesAll,
      activeBattleRooms: zoneActiveBattleRooms,
    });
    const zoneShips = openMapEntities.ships;
    const zoneCombatFX = openMapEntities.recentCombatFX;

    const currentBaseIdsKey = zoneBases.map((b) => `${b.id}:${b.inBattleZone ? 1 : 0}`).join(',');
    const prevBaseIdsKey = lastBroadcastBaseIdsKeyByZone.get(z);
    const openMapBaseMembershipChanged =
      prevBaseIdsKey !== undefined && prevBaseIdsKey !== currentBaseIdsKey;
    if (commitDeduplication) {
      lastBroadcastBaseIdsKeyByZone.set(z, currentBaseIdsKey);
    }

    const activePlayers: Record<string, PlayerAccount> = {};
    const zonePlayerIds = new Set<string>();
    for (const [k, p] of Object.entries(world.players)) {
      const pZone = p.baseId
        ? zoneBaseIds.has(p.baseId)
          ? z
          : getPlayerZoneId(p)
        : normalizeZoneId(p.zoneId, 1);
      if (pZone !== z) continue;
      zonePlayerIds.add(k);
      if (
        !k.startsWith('faction-') ||
        p.kills > 4 ||
        p.basesConquered > 0 ||
        (p.alliedPlayerIds && p.alliedPlayerIds.length > 0) ||
        (p.pendingAllianceRequestsFrom && p.pendingAllianceRequestsFrom.length > 0) ||
        (p.declaredWarOnIds && p.declaredWarOnIds.length > 0)
      ) {
        if (commitDeduplication) {
          const pSig = getPlayerBroadcastSignature(p);
          if (lastBroadcastPlayerSig.get(k) === pSig) {
            continue;
          }
          lastBroadcastPlayerSig.set(k, pSig);
        }
        activePlayers[k] = {
          ...p,
          zoneId: pZone,
          passwordHash: '',
          encryptedWalletBinding: null,
          encryptedResourceVault: null,
          securitySeal: null,
        };
      }
    }

    const humanShips = zoneShips.filter((s) => !s.ownerId.startsWith('faction-'));
    const humanBases = zoneBases.filter(
      (b) => b.ownerId && !b.ownerId.startsWith('faction-') && !b.isDestroyed
    );
    const targetedBaseIds = new Set<string>();
    for (const s of humanShips) {
      if (s.targetBaseId) targetedBaseIds.add(s.targetBaseId);
    }

    const candidateBases = zoneBases;

    const activeBaseIds = new Set(candidateBases.map((b) => b.id));
    const changedBases = commitDeduplication
      ? candidateBases.filter((b) => {
          const bSig = getBaseBroadcastSignature(b);
          if (lastBroadcastBaseSig.get(b.id) === bSig) {
            return false;
          }
          lastBroadcastBaseSig.set(b.id, bSig);
          return true;
        })
      : candidateBases;

    const includeDistantMovingBotShipsThisTick = world.tickCount % 12 === 0;
    const candidateShips = zoneShips.filter((s) => {
      if (
        s.isTitanus ||
        s.isPirate ||
        s.isBlessCarrier ||
        s.isBless2Carrier ||
        s.blessProtectedTransit
      ) {
        return true;
      }
      if (!s.ownerId.startsWith('faction-')) return true;
      if (s.energy < s.maxEnergy || s.order === 'attack_base') {
        return true;
      }
      if (activeBaseIds.has(s.baseId)) return true;
      for (let i = 0; i < humanShips.length; i++) {
        const hs = humanShips[i];
        if (Math.abs(hs.x - s.x) < 4200 && Math.abs(hs.y - s.y) < 4200) return true;
      }
      for (let i = 0; i < humanBases.length; i++) {
        const hb = humanBases[i];
        if (Math.abs(hb.x - s.x) < 4500 && Math.abs(hb.y - s.y) < 4500) return true;
      }
      if (
        includeDistantMovingBotShipsThisTick &&
        (s.order === 'attack_move' ||
          s.order === 'patrol' ||
          s.order === 'orbit_base' ||
          s.order === 'move')
      ) {
        return true;
      }
      return false;
    });

    const useShipDeltaOnly = Boolean(world.wsShipDeltaOnlyEnabled);
    const changedShips: Array<Partial<ShipInstance> & { id: string }> = [];
    if (commitDeduplication && useShipDeltaOnly) {
      // Modo Delta-Only activado por el Admin: transmite únicamente cambios delta en posición y estado de las naves
      for (let i = 0; i < candidateShips.length; i++) {
        const s = candidateShips[i];
        const prevSnap = lastBroadcastShipSnap.get(s.id);
        const { patch, nextSnapshot } = buildSmartShipDeltaPatch(s, prevSnap);
        lastBroadcastShipSnap.set(s.id, nextSnapshot);
        if (patch) {
          changedShips.push(patch);
        }
      }
    } else if (commitDeduplication) {
      // Modo estándar optimizado: transmite el estado completo únicamente de las naves que realmente cambiaron
      // (movimiento, rotación, vida, orden, carga, salto, etc.), evitando re-serializar cientos de naves estacionarias
      for (let i = 0; i < candidateShips.length; i++) {
        const s = candidateShips[i];
        const sig = getShipBroadcastSignature(s);
        if (forceImmediateMeta || lastBroadcastShipFullSig.get(s.id) !== sig) {
          lastBroadcastShipFullSig.set(s.id, sig);
          changedShips.push(s);
        }
      }
    } else {
      for (let i = 0; i < candidateShips.length; i++) {
        changedShips.push(candidateShips[i]);
      }
    }

    const currentShipCount = zoneShips.length;
    const prevZoneShipCount = lastBroadcastShipCountByZone.get(z) ?? -1;
    const shouldIncludeAliveShipIds =
      openMapBaseMembershipChanged ||
      currentShipCount !== prevZoneShipCount ||
      world.tickCount % 30 === 0;
    if (commitDeduplication) {
      lastBroadcastShipCountByZone.set(z, currentShipCount);
    }

    let deltaCombatFX = zoneCombatFX;
    if (commitDeduplication) {
      deltaCombatFX = [];
      for (let i = 0; i < zoneCombatFX.length; i++) {
        const fx = zoneCombatFX[i];
        if (!broadcastedCombatFxIds.has(fx.id)) {
          broadcastedCombatFxIds.add(fx.id);
          deltaCombatFX.push(fx);
        }
      }
      const isFullDeliveryFx = Boolean(
        world.rafagasDisparos?.enabled || world.rafagasDisparos?.visibleAtAnyDistance
      );
      const maxTrackedBroadcastFxIds = isFullDeliveryFx ? 2400 : 1200;
      if (broadcastedCombatFxIds.size > maxTrackedBroadcastFxIds) {
        const activeFxIds = new Set(world.recentCombatFX.map((fx) => fx.id));
        for (const id of broadcastedCombatFxIds) {
          if (!activeFxIds.has(id)) broadcastedCombatFxIds.delete(id);
        }
      }
    }
    deltaCombatFX = selectOptimizedCombatFxBatch(deltaCombatFX, {
      nowMs,
      rafagasEnabled: Boolean(world.rafagasDisparos?.enabled),
      visibleAtAnyDistance: Boolean(world.rafagasDisparos?.visibleAtAnyDistance),
      arregloDisparosEnabled: Boolean(world.arregloDisparosEnabled),
      websocket3Enabled: Boolean(world.websocket3Enabled),
      websocket2Enabled: Boolean(world.websocket2Enabled),
    });

    // Evaluar canales de interfaz secundarios cada 30 ticks (~1 Hz) o inmediatamente tras acciones de jugador
    // para evitar inundar HTTPS/Nginx con 300 registros de historial en medio de combates intensos
    const checkSlowUiChannels =
      !commitDeduplication || forceImmediateMeta || world.tickCount % 30 === 0;

    let includeHistory = false;
    let zoneAttackHistory: typeof world.attackHistory = [];
    let includeMessages = false;
    let zoneMessages: typeof world.messages = [];
    let includeChat = false;
    let zoneChatMessages: typeof world.chatMessages = [];
    let includeMarket = false;
    let zoneMarketOrders: typeof world.marketOrders = [];
    let zoneMarketHistory: typeof world.marketHistory = [];

    if (checkSlowUiChannels) {
      zoneAttackHistory = (world.attackHistory || [])
        .filter((h) => zonePlayerIds.has(h.attackerId) || zonePlayerIds.has(h.defenderId))
        .slice(0, 60);
      const curHistorySig = getAttackHistoryBroadcastSignature(zoneAttackHistory);
      includeHistory =
        !commitDeduplication || curHistorySig !== lastBroadcastHistorySigByZone.get(z);
      if (commitDeduplication) lastBroadcastHistorySigByZone.set(z, curHistorySig);

      zoneMessages = (world.messages || []).filter((m) => zonePlayerIds.has(m.recipientId));
      const curMessagesSig = getMessagesBroadcastSignature(zoneMessages);
      includeMessages =
        !commitDeduplication || curMessagesSig !== lastBroadcastMessagesSigByZone.get(z);
      if (commitDeduplication) lastBroadcastMessagesSigByZone.set(z, curMessagesSig);

      zoneChatMessages = (world.chatMessages || []).filter((c) => zonePlayerIds.has(c.senderId));
      const curChatSig = getChatBroadcastSignature(zoneChatMessages);
      includeChat = !commitDeduplication || curChatSig !== lastBroadcastChatSigByZone.get(z);
      if (commitDeduplication) lastBroadcastChatSigByZone.set(z, curChatSig);

      zoneMarketOrders = (world.marketOrders || []).filter((o) => zonePlayerIds.has(o.sellerId));
      zoneMarketHistory = (world.marketHistory || []).filter(
        (h) => zonePlayerIds.has(h.sellerId) || zonePlayerIds.has(h.buyerId)
      );
      const curMarketSig = getMarketBroadcastSignature(zoneMarketOrders, zoneMarketHistory);
      includeMarket =
        !commitDeduplication || curMarketSig !== lastBroadcastMarketSigByZone.get(z);
      if (commitDeduplication) lastBroadcastMarketSigByZone.set(z, curMarketSig);
    }

    const zTitanus = getZoneTitanusState(z);
    const curTitanusSig = getTitanusBroadcastSignature(zTitanus);
    const includeTitanus =
      !commitDeduplication || curTitanusSig !== lastBroadcastTitanusSigByZone.get(z);
    if (commitDeduplication) lastBroadcastTitanusSigByZone.set(z, curTitanusSig);

    const zBless = getZoneBlessState(z);
    const curBlessSig = getBlessBroadcastSignature(zBless);
    const includeBless =
      !commitDeduplication || curBlessSig !== lastBroadcastBlessSigByZone.get(z);
    if (commitDeduplication) lastBroadcastBlessSigByZone.set(z, curBlessSig);

    const zBless2 = getZoneBless2State(z);
    const curBless2Sig = getBless2BroadcastSignature(zBless2);
    const includeBless2 =
      !commitDeduplication || curBless2Sig !== lastBroadcastBless2SigByZone.get(z);
    if (commitDeduplication) lastBroadcastBless2SigByZone.set(z, curBless2Sig);

    const curRenderFps = normalizeAdminRenderFps(world.renderFps);
    const includeRenderFps =
      !commitDeduplication || forceImmediateMeta || lastBroadcastRenderFpsByZone.get(z) !== curRenderFps;
    if (commitDeduplication) {
      lastBroadcastRenderFpsByZone.set(z, curRenderFps);
    }

    const includeZoneMeta = !commitDeduplication || forceImmediateMeta || world.tickCount % 30 === 0;
    const includeUniversalRankings = !commitDeduplication || world.tickCount % 60 === 0;

    const curWarModeSig = getWarModeConfigBroadcastSignature(world.warModeConfig);
    const includeWarModeConfig =
      !commitDeduplication || forceImmediateMeta || lastBroadcastWarModeSigByZone.get(z) !== curWarModeSig;
    if (commitDeduplication) lastBroadcastWarModeSigByZone.set(z, curWarModeSig);

    const curBattleRoomsSig = getBattleRoomsBroadcastSignature(zoneActiveBattleRooms);
    const includeBattleRooms =
      !commitDeduplication ||
      forceImmediateMeta ||
      lastBroadcastBattleRoomsSigByZone.get(z) !== curBattleRoomsSig;
    if (commitDeduplication) lastBroadcastBattleRoomsSigByZone.set(z, curBattleRoomsSig);

    const curWaitlistSig = getWaitlistBroadcastSignature(world.baseWaitlistQueue);
    const includeWaitlist =
      !commitDeduplication ||
      forceImmediateMeta ||
      (includeZoneMeta && lastBroadcastWaitlistSigByZone.get(z) !== curWaitlistSig);
    if (commitDeduplication && includeWaitlist) lastBroadcastWaitlistSigByZone.set(z, curWaitlistSig);

    return {
      version: world.version,
      lastSavedAt: world.lastSavedAt,
      tickCount: world.tickCount,
      activeZoneId: z,
      activeChannelId: openMapChannel.channelId,
      ...(includeRenderFps ? { renderFps: curRenderFps } : {}),
      crystalYieldMultiplier: world.crystalYieldMultiplier,
      combatSpeedMultiplier: world.combatSpeedMultiplier,
      ...(includeWarModeConfig
        ? { warModeConfig: normalizeAdminWarModeConfig(world.warModeConfig) }
        : {}),
      ...(includeBattleRooms ? { activeBattleRooms: zoneActiveBattleRooms } : {}),
      players: activePlayers,
      ...(openMapBaseMembershipChanged ? { bases: zoneBases } : {}),
      ...(openMapChannel.mode === 'open_map' && (openMapBaseMembershipChanged || world.tickCount % 30 === 0)
        ? { aliveBaseIds: zoneBases.map((b) => b.id) }
        : {}),
      changedBases,
      changedShips,
      ...(shouldIncludeAliveShipIds ? { aliveShipIds: zoneShips.map((s) => s.id) } : {}),
      ...(includeTitanus ? { titanusState: zTitanus } : {}),
      ...(includeBless ? { blessState: zBless } : {}),
      ...(includeBless2 ? { bless2State: zBless2 } : {}),
      recentCombatFX: deltaCombatFX,
      ...(includeHistory ? { attackHistory: zoneAttackHistory } : {}),
      ...(includeMessages ? { messages: zoneMessages } : {}),
      ...(includeChat ? { chatMessages: zoneChatMessages } : {}),
      ...(includeMarket
        ? {
            marketOrders: zoneMarketOrders,
            marketHistory: zoneMarketHistory,
          }
        : {}),
      ...(includeZoneMeta
        ? {
            zoneSummaries: getCachedZoneSummaries(nowMs, forceImmediateMeta),
            externalWalletEnabled:
              typeof world.externalWalletEnabled === 'boolean'
                ? world.externalWalletEnabled
                : DEFAULT_EXTERNAL_WALLET_ENABLED,
            diviWalletEnabledForUsers: Boolean(diviDbStore.getAdminDiviConfig().enabledForUsers),
            ramServerOnlyModeEnabled:
              typeof world.ramServerOnlyModeEnabled === 'boolean'
                ? world.ramServerOnlyModeEnabled
                : DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
            render2DModeEnabled:
              typeof world.render2DModeEnabled === 'boolean'
                ? world.render2DModeEnabled
                : DEFAULT_RENDER_2D_MODE_ENABLED,
            performanceMonitorEnabled:
              typeof world.performanceMonitorEnabled === 'boolean'
                ? world.performanceMonitorEnabled
                : DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
            websocket2Enabled:
              typeof world.websocket2Enabled === 'boolean'
                ? world.websocket2Enabled
                : DEFAULT_WEBSOCKET2_COMBAT_ENABLED,
            mobileAdaptiveModeEnabled:
              typeof world.mobileAdaptiveModeEnabled === 'boolean'
                ? world.mobileAdaptiveModeEnabled
                : DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED,
            websocket3Enabled:
              typeof world.websocket3Enabled === 'boolean'
                ? world.websocket3Enabled
                : DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED,
            arregloDisparosEnabled:
              typeof world.arregloDisparosEnabled === 'boolean'
                ? world.arregloDisparosEnabled
                : DEFAULT_ARREGLO_DISPAROS_ENABLED,
            rafagasDisparos: normalizeAdminRafagasDisparosConfig(world.rafagasDisparos),
            httpsConfig: normalizeAdminHttpsNginxConfig(world.httpsConfig),
            accessCountdown: normalizeAdminAccessCountdownConfig(world.accessCountdown, nowMs),
            graphicOptimizationEnabled:
              typeof world.graphicOptimizationEnabled === 'boolean'
                ? world.graphicOptimizationEnabled
                : DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
            spaceBgWeightReductionPercent: normalizeSpaceBgWeightReductionPercent(
              world.spaceBgWeightReductionPercent
            ),
            adminBroadcastMessages: filterAdminBroadcastMessagesForViewer(
              world.adminBroadcastMessages,
              null,
              nowMs
            ),
            specialShipsSchedule: normalizeAdminSpecialShipsScheduleConfig(
              world.specialShipsSchedule
            ),
            zoneActivationOverrides: normalizeAdminZoneActivationOverrides(
              world.zoneActivationOverrides
            ),
            gameplayPricing: normalizeAdminGameplayPricingConfig(world.gameplayPricing),
            unitStatsConfig: normalizeAdminUnitStatsConfig(world.unitStatsConfig),
            clans: (world.clans || []).filter((c) => normalizeZoneId(c.zoneId, 1) === z),
          }
        : {}),
      ...(includeUniversalRankings
        ? { universalRankings: getCachedUniversalRankings(nowMs, false) }
        : {}),
      ...(includeWaitlist ? { baseWaitlistQueue: world.baseWaitlistQueue || [] } : {}),
    };
  }

  /**
   * Delta ligero de recuperación en vivo (catch-up): contiene SOLO estado de combate y movimiento actual
   * de la zona (naves, bases, jugadores activos, FX frescos <= 1.4s y jefes especiales), sin rankings globales,
   * historiales ni catálogos pesados. Es 10-20x más pequeño que buildFullWorldObject y evita colapsos por congestión.
   */
  function buildLiveCatchupDeltaObject(
    zoneId = 1,
    nowMs = Date.now(),
    viewerPlayerId?: string | null
  ) {
    const z = normalizeZoneId(zoneId, 1);
    const zoneBasesAll = world.bases.filter((b) => getBaseZoneId(b) === z);
    const zoneBaseIds = new Set(zoneBasesAll.map((b) => b.id));
    const zoneShipsAll = world.ships.filter((s) => getShipZoneId(s) === z);
    const zoneActiveBattleRooms = (world.activeBattleRooms || []).filter(
      (r) => normalizeZoneId(r.zoneId, 1) === z
    );
    const activePlayers: Record<string, PlayerAccount> = {};
    for (const [k, p] of Object.entries(world.players)) {
      const pZone = p.baseId
        ? zoneBaseIds.has(p.baseId)
          ? z
          : getPlayerZoneId(p)
        : normalizeZoneId(p.zoneId, 1);
      if (pZone !== z) continue;
      if (
        !k.startsWith('faction-') ||
        p.kills > 4 ||
        p.basesConquered > 0 ||
        (p.alliedPlayerIds && p.alliedPlayerIds.length > 0) ||
        (p.declaredWarOnIds && p.declaredWarOnIds.length > 0)
      ) {
        activePlayers[k] = {
          ...p,
          zoneId: pZone,
          passwordHash: '',
          encryptedWalletBinding: null,
          encryptedResourceVault: null,
          securitySeal: null,
        };
      }
    }
    const freshZoneFxAll = (world.recentCombatFX || []).filter(
      (fx) =>
        nowMs - fx.timestamp <= 1400 &&
        (typeof fx.zoneId === 'number' ? fx.zoneId === z : getZoneIdForPoint(fx.fromX, fx.fromY) === z)
    );
    const channel = resolveWarModeClientChannel({
      warModeConfig: world.warModeConfig,
      playerId: viewerPlayerId,
      zoneId: z,
      activeBattleRooms: zoneActiveBattleRooms,
    });
    const channelEntities = filterWorldEntitiesForWarModeChannel({
      channel,
      bases: zoneBasesAll,
      ships: zoneShipsAll,
      recentCombatFX: freshZoneFxAll,
    });
    const isBattleChannel = channel.mode === 'battle_room';
    const catchupBases = isBattleChannel
      ? channelEntities.bases
      : projectInBattleBasesAtHomeForOpenMap({
          openMapBases: channelEntities.bases,
          allZoneBases: zoneBasesAll,
          activeBattleRooms: zoneActiveBattleRooms,
        });
    const zTitanusRaw = getZoneTitanusState(z);
    const zBlessRaw = getZoneBlessState(z);
    const zBless2Raw = getZoneBless2State(z);
    const filteredFx = channelEntities.recentCombatFX;
    return {
      version: world.version,
      lastSavedAt: world.lastSavedAt,
      tickCount: world.tickCount,
      activeZoneId: z,
      activeChannelId: channel.channelId,
      crystalYieldMultiplier: world.crystalYieldMultiplier,
      combatSpeedMultiplier: world.combatSpeedMultiplier,
      warModeConfig: normalizeAdminWarModeConfig(world.warModeConfig),
      activeBattleRooms: isBattleChannel
        ? channel.battleRoom
          ? [channel.battleRoom]
          : []
        : zoneActiveBattleRooms,
      players: activePlayers,
      bases: catchupBases,
      ships: channelEntities.ships,
      recentCombatFX: filteredFx.length > 280 ? filteredFx.slice(filteredFx.length - 280) : filteredFx,
      titanusState: isBattleChannel
        ? { ...zTitanusRaw, phase: 'cooldown' as const, activeShipId: null, superRays: [] }
        : zTitanusRaw,
      blessState: isBattleChannel ? { ...zBlessRaw, couriers: [] } : zBlessRaw,
      bless2State: isBattleChannel ? { ...zBless2Raw, couriers: [] } : zBless2Raw,
    };
  }

  let lastImmediateBroadcastAtMs = 0;
  let pendingImmediateBroadcast = false;
  let pendingImmediateIncludeSlowMeta = false;

  function broadcastStateSnapshot(
    immediateActionSync = false,
    includeSlowMeta = immediateActionSync
  ) {
    const now = Date.now();
    // Coalescer ráfagas de broadcastStateSnapshot(true) (<25ms) para que múltiples clics simultáneos
    // no serialicen el mundo entero 10 veces seguidas sobre HTTPS/Nginx
    if (immediateActionSync && now - lastImmediateBroadcastAtMs < 25) {
      pendingImmediateBroadcast = true;
      if (includeSlowMeta) pendingImmediateIncludeSlowMeta = true;
      return;
    }
    if (immediateActionSync) {
      lastImmediateBroadcastAtMs = now;
      pendingImmediateBroadcast = false;
      if (pendingImmediateIncludeSlowMeta) {
        includeSlowMeta = true;
        pendingImmediateIncludeSlowMeta = false;
      }
    }

    // Si el conteo regresivo estaba activo y el tiempo terminó, deshabilitarlo automáticamente
    if (world.accessCountdown?.enabled) {
      const countdownSt = getAccessCountdownStatus(world.accessCountdown, now);
      if (countdownSt.autoExpired) {
        const autoRes = autoDisableExpiredAdminAccessCountdownIfNeeded(DATA_DIR, now);
        world.accessCountdown = autoRes.accessCountdown;
        immediateActionSync = true;
        includeSlowMeta = true;
        saveWorldToDisk(world);
      }
    }
    // Si hay mensajes informativos/privados del Administrador programados cuya fecha y hora ya se cumplió, enviarlos automáticamente
    if (
      Array.isArray(world.adminBroadcastMessages) &&
      world.adminBroadcastMessages.some((m) => m.status === 'pending')
    ) {
      const dueCheck = processDueAdminBroadcastMessages(world.adminBroadcastMessages, now);
      if (dueCheck.anyNewlySent) {
        const vaultProcessed = processDueAdminBroadcastMessagesInVault(DATA_DIR, now);
        world.adminBroadcastMessages = vaultProcessed.adminBroadcastMessages;
        for (const newlySent of dueCheck.newlySentMessages) {
          if (newlySent.targetPlayerId) {
            deliverPrivateAdminMessageToPlayer(newlySent.targetPlayerId, newlySent);
          }
        }
        immediateActionSync = true;
        includeSlowMeta = true;
        saveWorldToDisk(world);
      }
    }
    const maxFxRetentionMs =
      world.rafagasDisparos?.enabled || world.rafagasDisparos?.visibleAtAnyDistance
        ? 1800
        : world.arregloDisparosEnabled || world.websocket3Enabled
        ? 1200
        : 2200;
    world.recentCombatFX = world.recentCombatFX.filter((fx) => now - fx.timestamp <= maxFxRetentionMs);

    const hasActiveWsClients = clients.size > 0;
    const hasActiveSseClients = sseClients.size > 0;
    if (!hasActiveWsClients && !hasActiveSseClients) {
      return;
    }

    // Recolectar separadamente zonas con clientes en mapa abierto y Salas de Batalla con clientes conectados
    // para evitar construir payloads de mapa abierto si todos los jugadores de esa zona están en batalla
    const openMapActiveZones = new Set<number>();
    const activeBattleRoomIdsWithClients = new Set<string>();
    const warModeEnabledNow = Boolean(world.warModeConfig?.enabled);
    for (const [ws, info] of clients.entries()) {
      const resolvedZ = resolveClientZoneId(info.playerId, info.zoneId);
      if (resolvedZ !== info.zoneId) {
        info.zoneId = resolvedZ;
        clients.set(ws, info);
      }
      const room =
        warModeEnabledNow && info.playerId
          ? findPlayerActiveWarModeBattleRoom(info.playerId, world.activeBattleRooms)
          : null;
      if (room) {
        activeBattleRoomIdsWithClients.add(room.id);
      } else {
        openMapActiveZones.add(resolvedZ);
      }
    }
    for (const [res, info] of sseClients.entries()) {
      const resolvedZ = resolveClientZoneId(info.playerId, info.zoneId);
      if (resolvedZ !== info.zoneId) {
        info.zoneId = resolvedZ;
        sseClients.set(res, info);
      }
      const room =
        warModeEnabledNow && info.playerId
          ? findPlayerActiveWarModeBattleRoom(info.playerId, world.activeBattleRooms)
          : null;
      if (room) {
        activeBattleRoomIdsWithClients.add(room.id);
      } else {
        openMapActiveZones.add(resolvedZ);
      }
    }

    const httpsTuning = computeHttpsNginxRuntimeTuning(world.httpsConfig);
    // Nunca enviar un snapshot completo gigante de 400KB+ en medio de una batalla activa;
    // solo enviarlo en calma cada ~120s (3600 ticks). La recuperación por congestión usa buildLiveCatchupDeltaObject ligero.
    const fullSyncInterval = Math.max(3600, httpsTuning.fullSyncIntervalTicks);
    const isPeriodicFull =
      !immediateActionSync &&
      world.recentCombatFX.length === 0 &&
      activeBattleRoomIdsWithClients.size === 0 &&
      world.tickCount > 0 &&
      world.tickCount % fullSyncInterval === 0;
    if (isPeriodicFull) {
      getCachedZoneSummaries(now, true);
      getCachedUniversalRankings(now, true);
      syncBroadcastSignaturesWithCurrentWorld();
    } else if (includeSlowMeta) {
      getCachedZoneSummaries(now, true);
    }

    const payloadByZone = new Map<number, string>();
    const payloadBytesByZone = new Map<number, number>();
    const catchupPayloadByChannelKey = new Map<string, string>();
    const getLiveCatchupDeltaPayload = (z: number, viewerPlayerId?: string | null): string => {
      const ch = resolveWarModeClientChannel({
        warModeConfig: world.warModeConfig,
        playerId: viewerPlayerId,
        zoneId: z,
        activeBattleRooms: world.activeBattleRooms,
      });
      let cached = catchupPayloadByChannelKey.get(ch.channelId);
      if (!cached) {
        cached = JSON.stringify({
          type: 'world:delta',
          serverTime: now,
          immediateUiSync: false,
          delta: buildLiveCatchupDeltaObject(z, now, viewerPlayerId),
        });
        catchupPayloadByChannelKey.set(ch.channelId, cached);
      }
      return cached;
    };

    for (const z of openMapActiveZones) {
      if (isPeriodicFull) {
        const fullStr = JSON.stringify({
          type: 'world:tick',
          serverTime: now,
          world: buildFullWorldObject(z, null),
        });
        payloadByZone.set(z, fullStr);
        // No penalizar la ventana de deltas con el tamaño del snapshot periódico de calma
        payloadBytesByZone.set(z, 0);
      } else {
        const deltaObj = buildDeltaObject(z, true, includeSlowMeta);
        const deltaStr = JSON.stringify({
          type: 'world:delta',
          serverTime: now,
          immediateUiSync: includeSlowMeta,
          delta: deltaObj,
        });
        payloadByZone.set(z, deltaStr);
        payloadBytesByZone.set(z, Buffer.byteLength(deltaStr, 'utf8'));
      }
    }

    // Canales independientes y ultraligeros por cada Sala de Batalla activa en Modo Guerra (`battle:<roomId>`):
    // - Cero duplicación de bases/naves
    // - Respeta `wsShipDeltaOnlyEnabled` (`buildSmartShipDeltaPatch`), `websocket2Enabled`, `websocket3Enabled`,
    //   `arregloDisparosEnabled`, `rafagasDisparos` y `httpsConfig`
    // - Serializa exclusivamente cambios reales dentro de la sala
    const battleRoomPayloadByRoomId = new Map<string, { payload: string; bytes: number }>();
    if (
      warModeEnabledNow &&
      activeBattleRoomIdsWithClients.size > 0 &&
      Array.isArray(world.activeBattleRooms) &&
      world.activeBattleRooms.length > 0
    ) {
      const useShipDeltaOnly = Boolean(world.wsShipDeltaOnlyEnabled);
      const checkRoomSlowChannels = includeSlowMeta || world.tickCount % 30 === 0;
      const curWarModeSigGlobal = getWarModeConfigBroadcastSignature(world.warModeConfig);

      for (const room of world.activeBattleRooms) {
        if (room.status === 'concluded' || !activeBattleRoomIdsWithClients.has(room.id)) {
          continue;
        }
        const roomZoneId = normalizeZoneId(room.zoneId, 1);
        const firstActivePart = room.participants.find((p) => !p.withdrawn) || room.participants[0];
        if (!firstActivePart) continue;
        if (isPeriodicFull) {
          const roomFullStr = JSON.stringify({
            type: 'world:tick',
            serverTime: now,
            world: buildFullWorldObject(roomZoneId, firstActivePart.playerId),
          });
          battleRoomPayloadByRoomId.set(room.id, {
            payload: roomFullStr,
            bytes: 0,
          });
          continue;
        }

        const roomChannel = resolveWarModeClientChannel({
          warModeConfig: world.warModeConfig,
          playerId: firstActivePart.playerId,
          zoneId: roomZoneId,
          activeBattleRooms: [room],
        });

        // 1) Efectos de combate exclusivos de esta Sala de Batalla (deduplicados + respetando ajustes de Admin)
        const rawRoomFx: CombatEventFX[] = [];
        const allFx = world.recentCombatFX || [];
        for (let i = 0; i < allFx.length; i++) {
          const fx = allFx[i];
          if (broadcastedCombatFxIds.has(fx.id)) continue;
          if (!doesCombatFxBelongToWarModeChannel({ fx, channel: roomChannel })) continue;
          broadcastedCombatFxIds.add(fx.id);
          rawRoomFx.push(fx);
        }
        const roomFx = selectOptimizedCombatFxBatch(rawRoomFx, {
          nowMs: now,
          rafagasEnabled: Boolean(world.rafagasDisparos?.enabled),
          visibleAtAnyDistance: Boolean(world.rafagasDisparos?.visibleAtAnyDistance),
          arregloDisparosEnabled: Boolean(world.arregloDisparosEnabled),
          websocket3Enabled: Boolean(world.websocket3Enabled),
          websocket2Enabled: Boolean(world.websocket2Enabled),
        });

        // 2) Bases y naves exclusivas de esta Sala de Batalla
        const roomEntities = filterWorldEntitiesForWarModeChannel({
          channel: roomChannel,
          bases: world.bases,
          ships: world.ships.filter((s) => s.energy > 0),
          recentCombatFX: roomFx,
        });

        // 3) Deduplicación de bases por sala (sin enviar jamás bases + changedBases duplicados)
        let roomBaseSigMap = lastBroadcastRoomBaseSigByRoomId.get(room.id);
        if (!roomBaseSigMap) {
          roomBaseSigMap = new Map<string, string>();
          lastBroadcastRoomBaseSigByRoomId.set(room.id, roomBaseSigMap);
        }
        const roomBaseIdsKey = roomEntities.bases.map((b) => b.id).join(',');
        const prevRoomBaseIdsKey = lastBroadcastRoomBaseIdsKeyByRoomId.get(room.id);
        const roomBaseMembershipChanged =
          prevRoomBaseIdsKey !== undefined && prevRoomBaseIdsKey !== roomBaseIdsKey;
        lastBroadcastRoomBaseIdsKeyByRoomId.set(room.id, roomBaseIdsKey);

        const roomChangedBases: StarBaseInstance[] = [];
        for (let i = 0; i < roomEntities.bases.length; i++) {
          const b = roomEntities.bases[i];
          const bSig = getBaseBroadcastSignature(b);
          if (roomBaseMembershipChanged || roomBaseSigMap.get(b.id) !== bSig) {
            roomBaseSigMap.set(b.id, bSig);
            roomChangedBases.push(b);
          }
        }

        // 4) Deduplicación de naves por sala respetando `wsShipDeltaOnlyEnabled` (`buildSmartShipDeltaPatch`)
        const roomChangedShips: Array<Partial<ShipInstance> & { id: string }> = [];
        if (useShipDeltaOnly) {
          let roomShipSnapMap = lastBroadcastRoomShipSnapByRoomId.get(room.id);
          if (!roomShipSnapMap) {
            roomShipSnapMap = new Map<string, CompactShipBroadcastSnapshot>();
            lastBroadcastRoomShipSnapByRoomId.set(room.id, roomShipSnapMap);
          }
          for (let i = 0; i < roomEntities.ships.length; i++) {
            const s = roomEntities.ships[i];
            const prevSnap = roomShipSnapMap.get(s.id);
            const { patch, nextSnapshot } = buildSmartShipDeltaPatch(s, prevSnap);
            roomShipSnapMap.set(s.id, nextSnapshot);
            if (patch) {
              roomChangedShips.push(patch);
            }
          }
        } else {
          let roomShipFullSigMap = lastBroadcastRoomShipFullSigByRoomId.get(room.id);
          if (!roomShipFullSigMap) {
            roomShipFullSigMap = new Map<string, string>();
            lastBroadcastRoomShipFullSigByRoomId.set(room.id, roomShipFullSigMap);
          }
          for (let i = 0; i < roomEntities.ships.length; i++) {
            const s = roomEntities.ships[i];
            const sig = getShipBroadcastSignature(s);
            if (includeSlowMeta || roomShipFullSigMap.get(s.id) !== sig) {
              roomShipFullSigMap.set(s.id, sig);
              roomChangedShips.push(s);
            }
          }
        }

        const curRoomShipCount = roomEntities.ships.length;
        const prevRoomShipCount = lastBroadcastRoomShipCountByRoomId.get(room.id) ?? -1;
        const includeRoomAliveShipIds =
          roomBaseMembershipChanged ||
          curRoomShipCount !== prevRoomShipCount ||
          world.tickCount % 30 === 0;
        lastBroadcastRoomShipCountByRoomId.set(room.id, curRoomShipCount);

        // 5) Jugadores participantes deduplicados (solo los de la sala que realmente cambiaron)
        let roomPlayerSigMap = lastBroadcastRoomPlayerSigByRoomId.get(room.id);
        if (!roomPlayerSigMap) {
          roomPlayerSigMap = new Map<string, string>();
          lastBroadcastRoomPlayerSigByRoomId.set(room.id, roomPlayerSigMap);
        }
        const roomChangedPlayers: Record<string, PlayerAccount> = {};
        const roomParticipantIdSet = new Set<string>();
        for (let i = 0; i < room.participants.length; i++) {
          const pid = room.participants[i].playerId;
          roomParticipantIdSet.add(pid);
          const p = world.players[pid];
          if (!p) continue;
          const pSig = getPlayerBroadcastSignature(p);
          if (includeSlowMeta || roomPlayerSigMap.get(pid) !== pSig) {
            roomPlayerSigMap.set(pid, pSig);
            roomChangedPlayers[pid] = {
              ...p,
              zoneId: roomZoneId,
              passwordHash: '',
              encryptedWalletBinding: null,
              encryptedResourceVault: null,
              securitySeal: null,
            };
          }
        }

        // 6) Metadatos de sala y flags de Admin (solo cuando cambian o en includeSlowMeta)
        const roomMetaSig = `${curWarModeSigGlobal}|${getBattleRoomsBroadcastSignature([room])}|${normalizeAdminRenderFps(world.renderFps)}|${world.wsShipDeltaOnlyEnabled ? 1 : 0}|${world.websocket2Enabled ? 1 : 0}|${world.websocket3Enabled ? 1 : 0}|${world.arregloDisparosEnabled ? 1 : 0}|${world.performanceMonitorEnabled ? 1 : 0}|${world.render2DModeEnabled ? 1 : 0}|${world.graphicOptimizationEnabled ? 1 : 0}|${world.httpsConfig?.enabled ? 1 : 0}|${world.rafagasDisparos?.enabled ? 1 : 0}|${world.rafagasDisparos?.visibleAtAnyDistance ? 1 : 0}`;
        const roomMetaChanged =
          includeSlowMeta || lastBroadcastRoomMetaSigByRoomId.get(room.id) !== roomMetaSig;
        lastBroadcastRoomMetaSigByRoomId.set(room.id, roomMetaSig);

        const roomDelta: Record<string, unknown> = {
          version: world.version,
          lastSavedAt: world.lastSavedAt,
          tickCount: world.tickCount,
          activeZoneId: roomZoneId,
          activeChannelId: roomChannel.channelId,
          crystalYieldMultiplier: world.crystalYieldMultiplier,
          combatSpeedMultiplier: world.combatSpeedMultiplier,
          players: roomChangedPlayers,
          ...(roomBaseMembershipChanged
            ? {
                bases: roomEntities.bases,
                aliveBaseIds: roomEntities.bases.map((b) => b.id),
              }
            : {
                changedBases: roomChangedBases,
              }),
          changedShips: roomChangedShips,
          ...(includeRoomAliveShipIds
            ? { aliveShipIds: roomEntities.ships.map((s) => s.id) }
            : {}),
          recentCombatFX: roomEntities.recentCombatFX,
        };

        if (roomMetaChanged) {
          roomDelta.warModeConfig = normalizeAdminWarModeConfig(world.warModeConfig);
          roomDelta.activeBattleRooms = [room];
          roomDelta.renderFps = normalizeAdminRenderFps(world.renderFps);
          roomDelta.render2DModeEnabled =
            typeof world.render2DModeEnabled === 'boolean'
              ? world.render2DModeEnabled
              : DEFAULT_RENDER_2D_MODE_ENABLED;
          roomDelta.performanceMonitorEnabled =
            typeof world.performanceMonitorEnabled === 'boolean'
              ? world.performanceMonitorEnabled
              : DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED;
          roomDelta.websocket2Enabled =
            typeof world.websocket2Enabled === 'boolean'
              ? world.websocket2Enabled
              : DEFAULT_WEBSOCKET2_COMBAT_ENABLED;
          roomDelta.websocket3Enabled =
            typeof world.websocket3Enabled === 'boolean'
              ? world.websocket3Enabled
              : DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED;
          roomDelta.arregloDisparosEnabled =
            typeof world.arregloDisparosEnabled === 'boolean'
              ? world.arregloDisparosEnabled
              : DEFAULT_ARREGLO_DISPAROS_ENABLED;
          roomDelta.rafagasDisparos = normalizeAdminRafagasDisparosConfig(world.rafagasDisparos);
          roomDelta.httpsConfig = normalizeAdminHttpsNginxConfig(world.httpsConfig);
          roomDelta.graphicOptimizationEnabled =
            typeof world.graphicOptimizationEnabled === 'boolean'
              ? world.graphicOptimizationEnabled
              : DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED;
          roomDelta.unitStatsConfig = normalizeAdminUnitStatsConfig(world.unitStatsConfig);
        }

        if (checkRoomSlowChannels) {
          const roomMessages = (world.messages || []).filter((m) =>
            roomParticipantIdSet.has(m.recipientId)
          );
          const roomMessagesSig = getMessagesBroadcastSignature(roomMessages);
          if (
            includeSlowMeta ||
            lastBroadcastRoomMessagesSigByRoomId.get(room.id) !== roomMessagesSig
          ) {
            lastBroadcastRoomMessagesSigByRoomId.set(room.id, roomMessagesSig);
            roomDelta.messages = roomMessages;
          }
          if (includeSlowMeta) {
            roomDelta.chatMessages = (world.chatMessages || []).filter((c) =>
              roomParticipantIdSet.has(c.senderId)
            );
            roomDelta.clans = (world.clans || []).filter(
              (c) => normalizeZoneId(c.zoneId, 1) === roomZoneId
            );
          }
        }

        const roomPayloadStr = JSON.stringify({
          type: 'world:delta',
          serverTime: now,
          immediateUiSync: includeSlowMeta || roomBaseMembershipChanged,
          delta: roomDelta,
        });
        battleRoomPayloadByRoomId.set(room.id, {
          payload: roomPayloadStr,
          bytes: Buffer.byteLength(roomPayloadStr, 'utf8'),
        });
      }
      if (world.tickCount % 60 === 0) {
        pruneInactiveBattleRoomBroadcastCaches();
      }
    } else if (lastBroadcastRoomBaseIdsKeyByRoomId.size > 0 && world.tickCount % 60 === 0) {
      pruneInactiveBattleRoomBroadcastCaches();
    }

    // Caché por canal de snapshots de cambio de canal (entrar/salir de una Sala de Batalla)
    const privateAdminTargetIdSet = new Set<string>(
      (world.adminBroadcastMessages || [])
        .filter((m) => Boolean(m.targetPlayerId))
        .map((m) => String(m.targetPlayerId))
    );
    const channelSwitchFullPayloadCache = new Map<string, string>();
    const getChannelSwitchFullPayload = (
      z: number,
      viewerPlayerId: string | null,
      channelId: string
    ): string => {
      const cacheKey =
        viewerPlayerId && privateAdminTargetIdSet.has(viewerPlayerId)
          ? `${channelId}::priv::${viewerPlayerId}`
          : channelId;
      let cached = channelSwitchFullPayloadCache.get(cacheKey);
      if (!cached) {
        cached = JSON.stringify({
          type: 'world:tick',
          serverTime: now,
          world: buildFullWorldObject(z, viewerPlayerId),
        });
        channelSwitchFullPayloadCache.set(cacheKey, cached);
      }
      return cached;
    };

    // Control de flujo extremo-a-extremo (ws:ack + bufferedAmount):
    // Impide que proxies HTTPS/Nginx acumulen frames antiguos en buffer local sin jamás inundar
    // con snapshots completos gigantes; las acciones del jugador tienen prioridad inmediata.
    const wsBackpressureLimit = httpsTuning.active
      ? httpsTuning.wsBackpressureBytes
      : 384 * 1024;
    const wsRecoveryLimit = httpsTuning.active
      ? httpsTuning.wsRecoveryBytes
      : 128 * 1024;
    for (const [ws, info] of clients.entries()) {
      if (ws.readyState !== WebSocket.OPEN) continue;
      const clientChannel = resolveWarModeClientChannel({
        warModeConfig: world.warModeConfig,
        playerId: info.playerId,
        zoneId: info.zoneId,
        activeBattleRooms: world.activeBattleRooms,
      });
      const prevChannelId = info.channelId;
      if (prevChannelId !== clientChannel.channelId) {
        info.channelId = clientChannel.channelId;
        if (prevChannelId !== undefined) {
          // Cambio de canal (entró a batalla, se unió aliado, se retiró o culminó la batalla):
          // enviar inmediatamente snapshot limpio y aislado del nuevo canal sin arrastre del anterior.
          const switchPayload = getChannelSwitchFullPayload(
            info.zoneId,
            info.playerId,
            clientChannel.channelId
          );
          info.needsFullSync = false;
          info.flow.needsLiveResync = false;
          info.flow.unackedFrames = 1;
          info.flow.unackedBytes = 0;
          info.flow.lastSentTick = world.tickCount;
          info.flow.lastSentAtMs = now;
          ws.send(switchPayload);
          serverWsPacketsDispatchedWindow++;
          continue;
        }
      }
      const roomScopedPacket =
        clientChannel.mode === 'battle_room' && clientChannel.battleRoom
          ? battleRoomPayloadByRoomId.get(clientChannel.battleRoom.id)
          : null;
      const zPayload = roomScopedPacket ? roomScopedPacket.payload : payloadByZone.get(info.zoneId);
      if (!zPayload) continue;
      const zBytes = roomScopedPacket
        ? roomScopedPacket.bytes
        : payloadBytesByZone.get(info.zoneId) ?? 0;
      if (info.needsFullSync) {
        info.flow.needsLiveResync = true;
        info.needsFullSync = false;
      }
      const dispatch = evaluateClientRealtimeDispatch({
        flow: info.flow,
        currentTick: world.tickCount,
        payloadBytes: zBytes,
        wsBufferedAmount: ws.bufferedAmount,
        wsBackpressureLimit,
        wsRecoveryLimit,
        nowMs: now,
        isPriorityAction: immediateActionSync,
      });
      info.flow = dispatch.nextFlow;
      if (dispatch.decision === 'skip_congested') {
        httpsWsBackpressureDropsCount++;
        continue;
      }
      if (dispatch.decision === 'send_full_resync') {
        const catchupPayload = roomScopedPacket
          ? roomScopedPacket.payload
          : getLiveCatchupDeltaPayload(info.zoneId, info.playerId);
        info.flow.unackedBytes = 0;
        ws.send(catchupPayload);
        serverWsPacketsDispatchedWindow++;
        continue;
      }
      ws.send(zPayload);
      serverWsPacketsDispatchedWindow++;
    }

    const windowElapsedMs = now - serverWsWindowStartedAt;
    if (windowElapsedMs >= 1000) {
      serverWsPacketsPerSec = Number(
        ((serverWsPacketsDispatchedWindow * 1000) / Math.max(1, windowElapsedMs)).toFixed(1)
      );
      serverWsPacketsDispatchedWindow = 0;
      serverWsPacketsReceivedWindow = 0;
      serverWsWindowStartedAt = now;
    }

    if (hasActiveSseClients) {
      for (const [res, info] of sseClients.entries()) {
        const sseChannel = resolveWarModeClientChannel({
          warModeConfig: world.warModeConfig,
          playerId: info.playerId,
          zoneId: info.zoneId,
          activeBattleRooms: world.activeBattleRooms,
        });
        let ssePayload: string | undefined;
        if (info.channelId !== sseChannel.channelId) {
          const hadPrev = info.channelId !== undefined;
          info.channelId = sseChannel.channelId;
          if (hadPrev) {
            ssePayload = getChannelSwitchFullPayload(
              info.zoneId,
              info.playerId,
              sseChannel.channelId
            );
          }
        }
        if (!ssePayload) {
          const roomScopedPacket =
            sseChannel.mode === 'battle_room' && sseChannel.battleRoom
              ? battleRoomPayloadByRoomId.get(sseChannel.battleRoom.id)
              : null;
          ssePayload = roomScopedPacket
            ? roomScopedPacket.payload
            : payloadByZone.get(info.zoneId);
        }
        if (!ssePayload) continue;
        try {
          res.write(`data: ${ssePayload}\n\n`);
        } catch {
          sseClients.delete(res);
        }
      }
    }
  }

  function runHttpsRealTimeMemoryCleanup(): number {
    const cleanNow = Date.now();
    let freed = 0;

    // 1. Limpiar firmas de naves destruidas o inexistentes
    const activeShipIds = new Set<string>();
    for (let i = 0; i < world.ships.length; i++) {
      activeShipIds.add(world.ships[i].id);
    }
    freed += pruneStaleMapEntriesByActiveIds(lastBroadcastShipSnap, activeShipIds);
    freed += pruneStaleMapEntriesByActiveIds(lastBroadcastShipFullSig, activeShipIds);

    // 2. Limpiar firmas de bases o jugadores inexistentes
    const activeBaseIds = new Set<string>();
    for (let i = 0; i < world.bases.length; i++) {
      activeBaseIds.add(world.bases[i].id);
    }
    freed += pruneStaleMapEntriesByActiveIds(lastBroadcastBaseSig, activeBaseIds);

    const activePlayerIds = new Set<string>(Object.keys(world.players));
    freed += pruneStaleMapEntriesByActiveIds(lastBroadcastPlayerSig, activePlayerIds);
    freed += pruneInactiveBattleRoomBroadcastCaches();

    // 3. Limpiar IDs de FX ya expirados del conjunto de deduplicación (sin tocar disparos en vuelo)
    const activeFxIds = new Set<string>();
    for (let i = 0; i < world.recentCombatFX.length; i++) {
      activeFxIds.add(world.recentCombatFX[i].id);
    }
    for (const id of broadcastedCombatFxIds) {
      if (!activeFxIds.has(id)) {
        broadcastedCombatFxIds.delete(id);
        freed++;
      }
    }

    // 4. Purgar sockets WS/SSE cerrados o rotos
    for (const [ws] of clients.entries()) {
      if (ws.readyState !== WebSocket.OPEN && ws.readyState !== WebSocket.CONNECTING) {
        clients.delete(ws);
        freed++;
      }
    }
    for (const [res] of sseClients.entries()) {
      if (res.writableEnded || res.destroyed) {
        sseClients.delete(res);
        freed++;
      }
    }

    // 5. Acotar historiales transitorios largos sin afectar estado activo del juego
    if (Array.isArray(world.attackHistory) && world.attackHistory.length > 300) {
      const removed = world.attackHistory.length - 300;
      world.attackHistory = world.attackHistory.slice(0, 300);
      freed += removed;
    }
    if (Array.isArray(world.marketHistory) && world.marketHistory.length > 300) {
      const removed = world.marketHistory.length - 300;
      world.marketHistory = world.marketHistory.slice(0, 300);
      freed += removed;
    }
    if (Array.isArray(world.chatMessages) && world.chatMessages.length > 30) {
      const removed = world.chatMessages.length - 30;
      world.chatMessages = world.chatMessages.slice(world.chatMessages.length - 30);
      freed += removed;
    }

    httpsLastCleanupAt = cleanNow;
    httpsTotalCleanupsRun++;
    httpsLastCleanupFreedEntries = freed;
    httpsTotalFreedEntries += freed;
    return freed;
  }

  function getHttpsRuntimeDiagnostics(): HttpsRuntimeDiagnostics {
    const mem = process.memoryUsage();
    return {
      active: Boolean(world.httpsConfig?.enabled),
      detectedProtocol: httpsDetectedProtocol,
      nginxProxyDetected: httpsNginxProxyDetected,
      activeWsClients: clients.size,
      activeSseClients: sseClients.size,
      serverHeapUsedMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(1)),
      serverRssMb: Number((mem.rss / (1024 * 1024)).toFixed(1)),
      lastCleanupAt: httpsLastCleanupAt,
      totalCleanupsRun: httpsTotalCleanupsRun,
      totalFreedEntries: httpsTotalFreedEntries,
      lastCleanupFreedEntries: httpsLastCleanupFreedEntries,
      deferredDiskFlushesCount,
      wsBackpressureDropsCount: httpsWsBackpressureDropsCount,
    };
  }

  let lastWsHeartbeatPingAt = Date.now();
  const wsHeartbeatTimer = setInterval(() => {
    const nowHb = Date.now();
    const hbTuning = computeHttpsNginxRuntimeTuning(world.httpsConfig);

    // Limpieza automática de memoria y cachés en tiempo real (solo si Configuración HTTPS + autoMemoryCleanupEnabled están activos)
    if (
      hbTuning.active &&
      hbTuning.memoryCleanupIntervalMs > 0 &&
      nowHb - httpsLastCleanupAt >= hbTuning.memoryCleanupIntervalMs
    ) {
      runHttpsRealTimeMemoryCleanup();
    }

    // Borrar toda la conversación del chat automáticamente si nadie escribe tras 3 horas
    if (Array.isArray(world.chatMessages) && world.chatMessages.length > 0) {
      const chatInactivityCheck = pruneChatMessagesByInactivity(world.chatMessages, nowHb);
      if (chatInactivityCheck.cleared) {
        world.chatMessages = [];
        saveWorldToDisk(world);
        broadcastStateSnapshot(true);
      }
    }

    if (nowHb - lastWsHeartbeatPingAt < hbTuning.wsHeartbeatMs) {
      return;
    }
    lastWsHeartbeatPingAt = nowHb;

    for (const [ws, info] of clients.entries()) {
      if (ws.readyState !== WebSocket.OPEN) {
        clients.delete(ws);
        continue;
      }
      if (!info.isAlive) {
        try {
          ws.terminate();
        } catch {
          // ignore
        }
        clients.delete(ws);
        continue;
      }
      info.isAlive = false;
      try {
        ws.ping();
      } catch {
        // ignore
      }
    }
  }, 2_000);
  wss.on('close', () => {
    clearInterval(wsHeartbeatTimer);
  });

  wss.on('connection', (ws, req) => {
    try {
      (
        ws as unknown as {
          _socket?: {
            setNoDelay?: (noDelay: boolean) => void;
            setKeepAlive?: (enable: boolean, initialDelay?: number) => void;
          };
        }
      )._socket?.setNoDelay?.(true);
      (
        ws as unknown as {
          _socket?: {
            setKeepAlive?: (enable: boolean, initialDelay?: number) => void;
          };
        }
      )._socket?.setKeepAlive?.(true, 15_000);
    } catch {
      // ignore socket option errors
    }

    let initialZoneId = 1;
    let initialPlayerId: string | null = null;
    try {
      const parsedUrl = new URL(req.url || '/ws', 'http://localhost');
      const qpPlayer = parsedUrl.searchParams.get('playerId');
      const qpZone = parsedUrl.searchParams.get('zoneId');
      initialPlayerId = qpPlayer || null;
      initialZoneId = resolveClientZoneId(initialPlayerId, qpZone);
    } catch {
      initialZoneId = 1;
    }
    const connNow = Date.now();
    const initialFlow = createClientRealtimeSyncFlowState(connNow);
    const initialChannel = resolveWarModeClientChannel({
      warModeConfig: world.warModeConfig,
      playerId: initialPlayerId,
      zoneId: initialZoneId,
      activeBattleRooms: world.activeBattleRooms,
    });
    clients.set(ws, {
      playerId: initialPlayerId,
      zoneId: initialZoneId,
      channelId: initialChannel.channelId,
      isAlive: true,
      flow: initialFlow,
    });
    if (initialPlayerId && world.players[initialPlayerId]) {
      world.players[initialPlayerId].isOnline = true;
      world.players[initialPlayerId].lastSeenAt = connNow;
    }
    if (ws.readyState === WebSocket.OPEN) {
      const initPayload = JSON.stringify({
        type: 'world:tick',
        serverTime: Date.now(),
        world: buildFullWorldObject(initialZoneId, initialPlayerId),
      });
      initialFlow.lastSentTick = world.tickCount;
      initialFlow.lastSentAtMs = connNow;
      initialFlow.unackedFrames = 1;
      // No contar el snapshot inicial de conexión contra la ventana de congestión de deltas
      initialFlow.unackedBytes = 0;
      ws.send(initPayload);
    }

    ws.on('pong', () => {
      const info = clients.get(ws);
      if (info) {
        info.isAlive = true;
        if (info.playerId && world.players[info.playerId]) {
          world.players[info.playerId].isOnline = true;
          world.players[info.playerId].lastSeenAt = Date.now();
        }
      }
    });

    ws.on('message', (raw) => {
      try {
        const curInfo = clients.get(ws);
        if (curInfo) {
          curInfo.isAlive = true;
        }
        const msg = JSON.parse(String(raw));
        serverWsPacketsReceivedWindow++;
        if (msg.type === 'ws:ack') {
          if (curInfo) {
            const ackNow = Date.now();
            const ackTick = Number(msg.tick) || 0;
            curInfo.flow = recordClientRealtimeAck(curInfo.flow, ackTick, ackNow);
            // Si el cliente estuvo retenido por congestión y ya drenó completamente su ventana,
            // enviar un delta ligero de recuperación (nunca un snapshot gigante de 400KB) respetando cooldown.
            if (
              curInfo.flow.needsLiveResync &&
              curInfo.flow.unackedFrames === 0 &&
              ackNow - curInfo.flow.lastResyncSentAtMs >= REALTIME_RESYNC_PROBE_COOLDOWN_MS &&
              ws.readyState === WebSocket.OPEN &&
              ws.bufferedAmount < 64 * 1024
            ) {
              const catchupPayload = JSON.stringify({
                type: 'world:delta',
                serverTime: ackNow,
                immediateUiSync: false,
                delta: buildLiveCatchupDeltaObject(curInfo.zoneId, ackNow, curInfo.playerId),
              });
              curInfo.flow.needsLiveResync = false;
              curInfo.flow.unackedFrames = 1;
              curInfo.flow.unackedBytes = 0;
              curInfo.flow.lastSentTick = world.tickCount;
              curInfo.flow.lastSentAtMs = ackNow;
              curInfo.flow.lastResyncSentAtMs = ackNow;
              ws.send(catchupPayload);
              serverWsPacketsDispatchedWindow++;
            }
          }
          return;
        }
        if (msg.type === 'ws:perf_telemetry' && msg.metrics && typeof msg.metrics === 'object') {
          latestClientReportedMetrics = normalizePerformanceDiagnosticMetrics(
            msg.metrics as Partial<AdminPerformanceDiagnosticMetrics>,
            Date.now()
          );
          return;
        }
        if (msg.type === 'ws:ping') {
          const pingNow = Date.now();
          if (curInfo && typeof msg.lastTick === 'number' && msg.lastTick > 0) {
            curInfo.flow = recordClientRealtimeAck(curInfo.flow, msg.lastTick, pingNow);
          }
          if (curInfo?.playerId && world.players[curInfo.playerId]) {
            world.players[curInfo.playerId].isOnline = true;
            world.players[curInfo.playerId].lastSeenAt = pingNow;
          }
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                type: 'ws:pong',
                clientTime: msg.clientTime || 0,
                clientPerfTime: typeof msg.clientPerfTime === 'number' ? msg.clientPerfTime : 0,
                serverTime: pingNow,
                serverTick: world.tickCount,
                zoneId: curInfo?.zoneId ?? 1,
              }),
              { compress: false }
            );
          }
          return;
        }
        if (msg.type === 'ws:request_sync') {
          const syncNow = Date.now();
          const z = resolveClientZoneId(
            curInfo?.playerId ?? null,
            msg.zoneId ?? curInfo?.zoneId ?? 1
          );
          const reason = typeof msg.reason === 'string' ? msg.reason : '';
          const isCatchupReason =
            reason === 'stale_delta_buffer' ||
            reason === 'pong_tick_drift' ||
            reason === 'tab_visible_catchup' ||
            reason === 'catchup';
          if (
            isCatchupReason &&
            curInfo &&
            syncNow - curInfo.flow.lastResyncSentAtMs < 4000
          ) {
            return;
          }
          const syncChannel = resolveWarModeClientChannel({
            warModeConfig: world.warModeConfig,
            playerId: curInfo?.playerId ?? null,
            zoneId: z,
            activeBattleRooms: world.activeBattleRooms,
          });
          if (curInfo) {
            curInfo.zoneId = z;
            curInfo.channelId = syncChannel.channelId;
            curInfo.needsFullSync = false;
            curInfo.flow.needsLiveResync = false;
            curInfo.flow.unackedFrames = 1;
            curInfo.flow.unackedBytes = 0;
            curInfo.flow.lastSentTick = world.tickCount;
            curInfo.flow.lastSentAtMs = syncNow;
            curInfo.flow.lastResyncSentAtMs = syncNow;
            curInfo.flow.lastAckAtMs = syncNow;
          }
          if (ws.readyState === WebSocket.OPEN) {
            if (isCatchupReason) {
              ws.send(
                JSON.stringify({
                  type: 'world:delta',
                  serverTime: syncNow,
                  immediateUiSync: false,
                  delta: buildLiveCatchupDeltaObject(z, syncNow, curInfo?.playerId),
                })
              );
            } else {
              ws.send(
                JSON.stringify({
                  type: 'world:tick',
                  serverTime: syncNow,
                  world: buildFullWorldObject(z, curInfo?.playerId),
                })
              );
            }
          }
          return;
        }
        if (msg.type === 'ws:action') {
          const requestId = typeof msg.requestId === 'string' ? msg.requestId : '';
          const useWs2LightAck =
            Boolean(msg.ws2LightAck) ||
            (Boolean(world.websocket2Enabled) && isRealtimeCombatWebSocketAction(msg.action));
          let statusCode = 200;
          const syntheticReq = {
            body: {
              playerId: msg.playerId ?? curInfo?.playerId ?? null,
              action: msg.action,
              payload: msg.payload,
            },
          } as unknown as express.Request;
          const syntheticRes = {
            status(code: number) {
              statusCode = code;
              return this;
            },
            json(data: unknown) {
              if (ws.readyState === WebSocket.OPEN) {
                const isOk = statusCode >= 200 && statusCode < 300;
                const payloadData =
                  useWs2LightAck && isOk && data && typeof data === 'object'
                    ? {
                        ok: true,
                        ws2RealtimeBatch: true,
                        message: (data as { message?: string }).message,
                      }
                    : data;
                ws.send(
                  JSON.stringify({
                    type: 'ws:action:result',
                    requestId,
                    status: statusCode,
                    ok: isOk,
                    data: payloadData,
                  }),
                  { compress: false }
                );
              }
              return this;
            },
          } as unknown as express.Response;
          handleAuthoritativeAction(syntheticReq, syntheticRes);
          return;
        }
        if (msg.type === 'auth:bind') {
          const bindNow = Date.now();
          const boundPlayerId = typeof msg.playerId === 'string' && msg.playerId ? msg.playerId : null;
          const prevInfo = clients.get(ws);
          const resolvedZone = resolveClientZoneId(boundPlayerId, msg.zoneId ?? prevInfo?.zoneId ?? 1);
          const boundChannel = resolveWarModeClientChannel({
            warModeConfig: world.warModeConfig,
            playerId: boundPlayerId,
            zoneId: resolvedZone,
            activeBattleRooms: world.activeBattleRooms,
          });
          const zoneChanged =
            !prevInfo ||
            prevInfo.zoneId !== resolvedZone ||
            prevInfo.playerId !== boundPlayerId ||
            prevInfo.channelId !== boundChannel.channelId;
          const nextFlow = zoneChanged
            ? createClientRealtimeSyncFlowState(bindNow)
            : prevInfo.flow;
          clients.set(ws, {
            playerId: boundPlayerId,
            zoneId: resolvedZone,
            channelId: boundChannel.channelId,
            isAlive: true,
            flow: nextFlow,
          });
          if (boundPlayerId) {
            const p = world.players[boundPlayerId];
            if (p) {
              p.isOnline = true;
              p.lastSeenAt = bindNow;
            }
          }
          if (zoneChanged && ws.readyState === WebSocket.OPEN) {
            const bindPayload = JSON.stringify({
              type: 'world:tick',
              serverTime: bindNow,
              world: buildFullWorldObject(resolvedZone, boundPlayerId),
            });
            nextFlow.lastSentTick = world.tickCount;
            nextFlow.lastSentAtMs = bindNow;
            nextFlow.unackedFrames = 1;
            nextFlow.unackedBytes = 0;
            ws.send(bindPayload);
          }
        }
      } catch {
        // ignore malformed message
      }
    });

    ws.on('close', () => {
      const info = clients.get(ws);
      clients.delete(ws);
      if (info?.playerId && world.players[info.playerId]) {
        let hasOtherConnection = false;
        for (const other of clients.values()) {
          if (other.playerId === info.playerId) {
            hasOtherConnection = true;
            break;
          }
        }
        if (!hasOtherConnection) {
          world.players[info.playerId].isOnline = false;
        }
        world.players[info.playerId].lastSeenAt = Date.now();
      }
    });
  });

  /**
   * Restaura de forma íntegra el progreso de un jugador (naves creadas, recolectores, niveles, colas de construcción,
   * base, defensas, cristales, blocks, poderes y mensajes) a partir de su respaldo del cliente cuando el contenedor
   * se despierta o reinicia tras un periodo de inactividad.
   */
  function restorePlayerStateFromClientSnapshot(
    backup: {
      savedAt?: number;
      playerSnapshot?: Partial<PlayerAccount>;
      baseSnapshot?: Partial<StarBaseInstance>;
      shipsSnapshot?: ShipInstance[];
      messagesSnapshot?: GalaxyMessage[];
      historySnapshot?: AttackHistoryRecord[];
    } | null | undefined,
    targetPlayerId?: string,
    passHashOverride?: string
  ): { restored: boolean; player: PlayerAccount | null } {
    const isRamServerOnly =
      typeof world.ramServerOnlyModeEnabled === 'boolean'
        ? world.ramServerOnlyModeEnabled
        : DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED;
    if (isRamServerOnly) {
      return {
        restored: false,
        player: targetPlayerId ? world.players[targetPlayerId] || null : null,
      };
    }
    if (!backup || !backup.playerSnapshot || typeof backup.playerSnapshot !== 'object') {
      return { restored: false, player: null };
    }
    const snapPlayer = backup.playerSnapshot;
    const pid = targetPlayerId || String(snapPlayer.id || '').trim();
    if (!pid) {
      return { restored: false, player: null };
    }

    const nowTs = Date.now();
    let restored = false;
    let player = world.players[pid];

    if (!player) {
      player = {
        id: pid,
        username: String(snapPlayer.username || 'Comandante'),
        passwordHash: passHashOverride || String(snapPlayer.passwordHash || ''),
        blocks: typeof snapPlayer.blocks === 'number' ? snapPlayer.blocks : INITIAL_PLAYER_BLOCKS,
        crystals:
          typeof snapPlayer.crystals === 'number' ? snapPlayer.crystals : INITIAL_PLAYER_CRYSTALS,
        baseId: snapPlayer.baseId ?? (backup.baseSnapshot?.id || null),
        unlockedCruiserPowers: Array.isArray(snapPlayer.unlockedCruiserPowers)
          ? [...snapPlayer.unlockedCruiserPowers]
          : [],
        alliedPlayerIds: Array.isArray(snapPlayer.alliedPlayerIds)
          ? [...snapPlayer.alliedPlayerIds]
          : [],
        declaredWarOnIds: Array.isArray(snapPlayer.declaredWarOnIds)
          ? [...snapPlayer.declaredWarOnIds]
          : [],
        truceUntil:
          typeof snapPlayer.truceUntil === 'number' || snapPlayer.truceUntil === null
            ? snapPlayer.truceUntil
            : nowTs + TRUCE_MAGNETIC_FIELD_DURATION_MS,
        truceBroken: Boolean(snapPlayer.truceBroken),
        pendingAllianceRequestsFrom: Array.isArray(snapPlayer.pendingAllianceRequestsFrom)
          ? [...snapPlayer.pendingAllianceRequestsFrom]
          : [],
        kills: Number(snapPlayer.kills || 0),
        basesConquered: Number(snapPlayer.basesConquered || 0),
        battleScore: Number(snapPlayer.battleScore || 0),
        createdAt: Number(snapPlayer.createdAt || nowTs),
        lastSeenAt: nowTs,
        isOnline: true,
        walletMode: snapPlayer.walletMode ?? null,
        connectedWalletMasked: snapPlayer.connectedWalletMasked ?? null,
        autoReturnIdleShips: Boolean(snapPlayer.autoReturnIdleShips),
        menuPreferences: snapPlayer.menuPreferences
          ? normalizePlayerMenuPreferences(null, snapPlayer.menuPreferences, nowTs)
          : null,
      };
      world.players[pid] = player;
      restored = true;
    } else {
      // Si el servidor se reinició con valores iniciales por defecto pero el respaldo tiene más progreso (más naves, nivel, recursos o colas), restaurar
      const currentMyShipsCount = world.ships.filter(
        (s) => s.ownerId === pid && s.energy > 0
      ).length;
      const snapShipsCount = Array.isArray(backup.shipsSnapshot)
        ? backup.shipsSnapshot.filter((s) => s && s.energy > 0).length
        : 0;
      const snapQueueCount = Array.isArray(backup.baseSnapshot?.shipBuildQueue)
        ? backup.baseSnapshot!.shipBuildQueue!.length
        : 0;
      const currentBase = player.baseId ? world.bases.find((b) => b.id === player!.baseId) : null;
      const snapBaseLevel = Number(backup.baseSnapshot?.level || 1);
      const currentBaseLevel = Number(currentBase?.level || 1);

      const isServerFreshStarter =
        world.tickCount < 600 &&
        currentBaseLevel === 1 &&
        currentMyShipsCount <= 6 &&
        player.blocks === INITIAL_PLAYER_BLOCKS &&
        player.crystals === INITIAL_PLAYER_CRYSTALS;

      const backupHasMoreProgress =
        isServerFreshStarter ||
        snapShipsCount > currentMyShipsCount ||
        snapQueueCount > 0 ||
        snapBaseLevel > currentBaseLevel ||
        (typeof snapPlayer.crystals === 'number' && snapPlayer.crystals > player.crystals) ||
        (typeof snapPlayer.blocks === 'number' && snapPlayer.blocks > player.blocks);

      if (backupHasMoreProgress) {
        if (typeof snapPlayer.blocks === 'number') {
          player.blocks = Math.max(player.blocks, snapPlayer.blocks);
        }
        if (typeof snapPlayer.crystals === 'number') {
          player.crystals = Math.max(player.crystals, snapPlayer.crystals);
        }
        if (Array.isArray(snapPlayer.unlockedCruiserPowers)) {
          const mergedPowers = new Set([
            ...(player.unlockedCruiserPowers || []),
            ...snapPlayer.unlockedCruiserPowers,
          ]);
          player.unlockedCruiserPowers = Array.from(mergedPowers);
        }
        if (typeof snapPlayer.autoReturnIdleShips === 'boolean') {
          player.autoReturnIdleShips = snapPlayer.autoReturnIdleShips;
        }
        if (typeof snapPlayer.kills === 'number') {
          player.kills = Math.max(player.kills, snapPlayer.kills);
        }
        if (typeof snapPlayer.basesConquered === 'number') {
          player.basesConquered = Math.max(player.basesConquered, snapPlayer.basesConquered);
        }
        if (!player.walletMode && snapPlayer.walletMode) {
          player.walletMode = snapPlayer.walletMode;
        }
        if (!player.connectedWalletMasked && snapPlayer.connectedWalletMasked) {
          player.connectedWalletMasked = snapPlayer.connectedWalletMasked;
        }
        if (snapPlayer.menuPreferences) {
          const snapUpdated = snapPlayer.menuPreferences.updatedAt || 0;
          const curUpdated = player.menuPreferences?.updatedAt || 0;
          player.menuPreferences =
            snapUpdated >= curUpdated
              ? normalizePlayerMenuPreferences(
                  player.menuPreferences,
                  snapPlayer.menuPreferences,
                  snapUpdated || nowTs
                )
              : normalizePlayerMenuPreferences(
                  snapPlayer.menuPreferences,
                  player.menuPreferences,
                  curUpdated || nowTs
                );
        }
        restored = true;
      } else if (snapPlayer.menuPreferences && !player.menuPreferences) {
        player.menuPreferences = normalizePlayerMenuPreferences(
          null,
          snapPlayer.menuPreferences,
          snapPlayer.menuPreferences.updatedAt || nowTs
        );
        restored = true;
      }
    }

    const baseSnap = backup.baseSnapshot;
    let baseShiftDx = 0;
    let baseShiftDy = 0;
    if (baseSnap && typeof baseSnap.id === 'string') {
      const targetBase = world.bases.find((b) => b.id === baseSnap.id);
      if (
        targetBase &&
        (!targetBase.ownerId ||
          targetBase.ownerId.startsWith('faction-') ||
          targetBase.ownerId === pid)
      ) {
        if (typeof baseSnap.x === 'number' && Number.isFinite(baseSnap.x)) {
          baseShiftDx = targetBase.x - baseSnap.x;
        }
        if (typeof baseSnap.y === 'number' && Number.isFinite(baseSnap.y)) {
          baseShiftDy = targetBase.y - baseSnap.y;
        }
        player.baseId = targetBase.id;
        player.zoneId = getBaseZoneId(targetBase);
        targetBase.ownerId = pid;
        targetBase.ownerName = player.username || targetBase.ownerName;
        targetBase.isAiFaction = false;
        if (baseSnap.name) targetBase.name = baseSnap.name;
        if (typeof baseSnap.level === 'number' && baseSnap.level >= targetBase.level) {
          targetBase.level = baseSnap.level;
        }
        targetBase.maxEnergy = getBaseMaxEnergy(targetBase.level);
        if (targetBase.isDestroyed || baseSnap.isDestroyed) {
          targetBase.isDestroyed = true;
          targetBase.energy = 0;
          targetBase.destroyedAt = targetBase.destroyedAt || baseSnap.destroyedAt || nowTs;
          targetBase.rebuildStartedAt =
            targetBase.rebuildStartedAt ?? baseSnap.rebuildStartedAt ?? null;
          targetBase.rebuildCompletesAt =
            targetBase.rebuildCompletesAt ?? baseSnap.rebuildCompletesAt ?? null;
        } else {
          targetBase.energy = Math.min(
            targetBase.maxEnergy,
            Math.max(1, baseSnap.energy ?? targetBase.maxEnergy)
          );
        }
        if (typeof baseSnap.storedCrystals === 'number') {
          targetBase.storedCrystals = Math.max(targetBase.storedCrystals, baseSnap.storedCrystals);
        }
        if (baseSnap.flagId !== undefined) {
          targetBase.flagId = baseSnap.flagId;
        }
        if (typeof baseSnap.flagShowOnShips === 'boolean') {
          targetBase.flagShowOnShips = baseSnap.flagShowOnShips;
        }
        if (Array.isArray(baseSnap.defenses) && baseSnap.defenses.length > 0) {
          targetBase.defenses = baseSnap.defenses;
        }
        // Preservar siempre la posición canónica del nodo de cristal junto a la base (330 u),
        // restaurando únicamente la cantidad restante y el estado de regeneración sin sobrescribir (x, y) con coordenadas viejas.
        const mergedCrystalCandidate = baseSnap.crystalNode
          ? {
              ...baseSnap.crystalNode,
              id: targetBase.crystalNode?.id || baseSnap.crystalNode.id || `crystal-${targetBase.index}`,
              baseId: targetBase.id,
              x:
                targetBase.crystalNode?.x ??
                Math.round((baseSnap.crystalNode.x || targetBase.x) + baseShiftDx),
              y:
                targetBase.crystalNode?.y ??
                Math.round((baseSnap.crystalNode.y || targetBase.y) + baseShiftDy),
            }
          : targetBase.crystalNode;
        targetBase.crystalNode = ensureValidBaseCrystalNodePosition({
          baseId: targetBase.id,
          baseIndex: targetBase.index,
          baseX: targetBase.x,
          baseY: targetBase.y,
          baseLevel: targetBase.level,
          crystalNode: mergedCrystalCandidate,
        }).crystalNode;
        targetBase.crystalBridge = syncCrystalBridgeWithBaseLevel(
          baseSnap.crystalBridge ?? targetBase.crystalBridge,
          targetBase.level,
          !targetBase.isDestroyed,
          nowTs
        );
        if (
          Array.isArray(baseSnap.shipBuildQueue) &&
          baseSnap.shipBuildQueue.length > 0 &&
          (!targetBase.shipBuildQueue || targetBase.shipBuildQueue.length === 0)
        ) {
          targetBase.shipBuildQueue = baseSnap.shipBuildQueue
            .filter((q) => q && q.typeId !== 'recolector')
            .map((q) => ({
              ...q,
              ownerId: pid,
              ownerName: player!.username,
            }));
        }
        if (
          Array.isArray(baseSnap.defenseBuildQueue) &&
          baseSnap.defenseBuildQueue.length > 0 &&
          (!targetBase.defenseBuildQueue || targetBase.defenseBuildQueue.length === 0)
        ) {
          targetBase.defenseBuildQueue = baseSnap.defenseBuildQueue.map((q) => ({
            ...q,
            ownerId: pid,
          }));
        }
        restored = true;
      }
    }

    if (Array.isArray(backup.shipsSnapshot) && backup.shipsSnapshot.length > 0) {
      const ownerHomeBase = player.baseId
        ? world.bases.find((b) => b.id === player!.baseId) || null
        : null;
      const targetZoneId = ownerHomeBase
        ? getBaseZoneId(ownerHomeBase)
        : normalizeZoneId(player.zoneId, 1);
      const validSnapShips = backup.shipsSnapshot
        .filter((s) => s && s.typeId !== 'recolector' && s.energy > 0 && SHIP_CATALOG[s.typeId])
        .map((s) => {
          const spec = SHIP_CATALOG[s.typeId];
          const shifted = clampPointToZoneBounds(
            Math.round((s.x || 0) + baseShiftDx),
            Math.round((s.y || 0) + baseShiftDy),
            targetZoneId,
            200
          );
          let finalX = shifted.x;
          let finalY = shifted.y;
          if (
            spec?.isHarvester &&
            ownerHomeBase?.crystalNode &&
            Math.hypot(finalX - ownerHomeBase.x, finalY - ownerHomeBase.y) > 950
          ) {
            finalX = ownerHomeBase.crystalNode.x;
            finalY = ownerHomeBase.crystalNode.y;
          }
          const shiftedTarget =
            typeof s.targetX === 'number' && typeof s.targetY === 'number'
              ? clampPointToZoneBounds(
                  Math.round(s.targetX + baseShiftDx),
                  Math.round(s.targetY + baseShiftDy),
                  targetZoneId,
                  200
                )
              : null;
          return {
            ...s,
            ownerId: pid,
            ownerName: player!.username,
            baseId: player!.baseId || s.baseId,
            zoneId: targetZoneId,
            x: finalX,
            y: finalY,
            targetX: shiftedTarget ? shiftedTarget.x : s.targetX,
            targetY: shiftedTarget ? shiftedTarget.y : s.targetY,
          };
        });

      const currentMyShips = world.ships.filter((s) => s.ownerId === pid && s.energy > 0);
      const isDefaultStarterFleetOnly =
        currentMyShips.length <= 6 &&
        currentMyShips.every(
          (s) =>
            s.id.includes('-harv-') ||
            s.id.includes('-int1-') ||
            s.id.includes('-sol-') ||
            s.id.includes('-eme-') ||
            s.id.includes('-neb-') ||
            s.id.includes('-cru-') ||
            s.id.includes('-ship-war-')
        );

      if (
        validSnapShips.length > 0 &&
        (currentMyShips.length === 0 ||
          validSnapShips.length > currentMyShips.length ||
          isDefaultStarterFleetOnly)
      ) {
        // Reemplazar la flota inicial por defecto con todas las naves reales creadas por el jugador
        world.ships = world.ships.filter(
          (s) =>
            s.ownerId !== pid &&
            !(player!.baseId && s.baseId === player!.baseId && s.ownerId.startsWith('faction-'))
        );
        const addedIds = new Set<string>();
        for (const s of validSnapShips) {
          if (!addedIds.has(s.id)) {
            addedIds.add(s.id);
            world.ships.push(s);
          }
        }
        restored = true;
      }
    }

    // Materializar cualquier nave en cola de construcción cuyo tiempo ya haya concluido
    if (player.baseId) {
      const myBase = world.bases.find((b) => b.id === player!.baseId);
      if (myBase && Array.isArray(myBase.shipBuildQueue) && myBase.shipBuildQueue.length > 0) {
        const remainingQueue = [];
        for (const item of myBase.shipBuildQueue) {
          if (nowTs >= item.completesAt) {
            const spec = SHIP_CATALOG[item.typeId];
            if (spec) {
              const spawnAngle = Math.random() * Math.PI * 2;
              const newShip = createShipInstance({
                id: `${myBase.id}-ship-${nowTs}-${Math.random().toString(36).slice(2, 5)}`,
                ownerId: pid,
                ownerName: player.username,
                baseId: myBase.id,
                typeId: item.typeId,
                level: 1,
                x: Math.round(myBase.x + Math.cos(spawnAngle) * 250),
                y: Math.round(myBase.y + Math.sin(spawnAngle) * 250),
                order: spec.isHarvester ? 'harvest' : 'defend',
                equippedPowers: spec.isCruiser ? [...(player.unlockedCruiserPowers || [])] : [],
              });
              world.ships.push(newShip);
              restored = true;
            }
          } else {
            remainingQueue.push(item);
          }
        }
        myBase.shipBuildQueue = remainingQueue;
      }
    }

    if (Array.isArray(backup.messagesSnapshot) && backup.messagesSnapshot.length > 0) {
      if (!Array.isArray(world.messages)) world.messages = [];
      const existingMsgIds = new Set(world.messages.map((m) => m.id));
      for (const m of backup.messagesSnapshot) {
        if (m && !existingMsgIds.has(m.id)) {
          world.messages.push({ ...m, recipientId: pid });
          restored = true;
        }
      }
      world.messages = enforceInboxMessageLimit(world.messages, MAX_INBOX_MESSAGES);
    }

    if (Array.isArray(backup.historySnapshot) && backup.historySnapshot.length > 0) {
      if (!Array.isArray(world.attackHistory)) world.attackHistory = [];
      const existingHistIds = new Set(world.attackHistory.map((h) => h.id));
      for (const h of backup.historySnapshot) {
        if (h && h.targetKind === 'base' && !existingHistIds.has(h.id)) {
          world.attackHistory.push(h);
          restored = true;
        }
      }
    }

    sealPlayerAccountResources(player, DATA_DIR);
    return { restored, player };
  }

  // Authentication & Registration Endpoint (with MetaMask + Username/Password Dual Access & Auto-Save + Automatic Client Snapshot Recovery)
  app.post('/api/auth/login', (req, res) => {
    const loginNow = Date.now();
    if (world.accessCountdown?.enabled) {
      const countdownSt = getAccessCountdownStatus(world.accessCountdown, loginNow);
      if (countdownSt.autoExpired) {
        const autoRes = autoDisableExpiredAdminAccessCountdownIfNeeded(DATA_DIR, loginNow);
        world.accessCountdown = autoRes.accessCountdown;
        saveWorldToDisk(world);
      } else if (countdownSt.isBlockingAccess) {
        res.status(423).json({
          error: `${countdownSt.messageText} (Tiempo restante: ${countdownSt.formattedCountdown})`,
          accessCountdown: world.accessCountdown,
        });
        return;
      }
    }
    const { username, password, metamaskAddress, autoClaimStarterBase, clientBackup } = req.body || {};
    const cleanName = String(username || '').trim();
    const cleanPass = String(password || '').trim();
    const cleanMetaMask = String(metamaskAddress || '').trim().toLowerCase();
    const hasValidMetaMask = /^0x[a-f0-9]{40}$/i.test(cleanMetaMask);
    const isExternalWalletAllowed =
      typeof world.externalWalletEnabled === 'boolean'
        ? world.externalWalletEnabled
        : DEFAULT_EXTERNAL_WALLET_ENABLED;

    if (hasValidMetaMask && !isExternalWalletAllowed) {
      res.status(403).json({
        error:
          'El administrador ha desactivado la conexión a MetaMask u otra wallet externa. Inicia sesión con usuario y clave y usa tu dirección interna del juego.',
      });
      return;
    }

    if (!hasValidMetaMask) {
      if (cleanName.length > 0 && cleanName.length < 2) {
        res.status(400).json({
          error:
            'El nombre de comandante debe tener mínimo 2 caracteres (o déjalo vacío para crear uno al azar).',
        });
        return;
      }
      if (cleanPass.length > 0 && cleanPass.length < 3) {
        res.status(400).json({
          error:
            'La clave de seguridad debe tener mínimo 3 caracteres (o déjala vacía para entrar sin clave).',
        });
        return;
      }
    }

    const passHash = cleanPass && cleanPass.length >= 3 ? hashPassword(cleanPass) : '';

    // 1. Buscar cuenta existente por dirección de MetaMask o por nombre de usuario
    let existing = hasValidMetaMask
      ? Object.values(world.players).find(
          (p) =>
            !p.id.startsWith('faction-') &&
            typeof p.metamaskAddress === 'string' &&
            p.metamaskAddress.toLowerCase() === cleanMetaMask
        )
      : undefined;

    const existingByName = cleanName
      ? Object.values(world.players).find(
          (p) => !p.id.startsWith('faction-') && p.username.toLowerCase() === cleanName.toLowerCase()
        )
      : undefined;

    if (!existing && existingByName) {
      if (hasValidMetaMask) {
        // Si inicia con MetaMask y además puso un usuario existente: verificar su clave si tenía clave o si no tenía dirección aún
        if (existingByName.passwordHash && passHash && existingByName.passwordHash === passHash) {
          existing = existingByName;
          existing.metamaskAddress = cleanMetaMask;
        } else if (
          existingByName.metamaskAddress &&
          existingByName.metamaskAddress.toLowerCase() === cleanMetaMask
        ) {
          existing = existingByName;
        } else {
          res.status(401).json({
            error:
              'Ese nombre de comandante ya está registrado. Ingresa su clave correcta para vincular tu dirección de MetaMask o deja el usuario vacío para entrar directo con tu wallet.',
          });
          return;
        }
      } else {
        existing = existingByName;
      }
    }

    if (existing) {
      if (!hasValidMetaMask) {
        // Acceso mediante Usuario y Clave (o cuenta sin clave si el jugador fue creado sin contraseña)
        const accountHasPassword = Boolean(existing.passwordHash);
        if (accountHasPassword) {
          if (!passHash || existing.passwordHash !== passHash) {
            res.status(401).json({ error: 'Clave incorrecta para este comandante.' });
            return;
          }
        } else if (cleanPass.length > 0) {
          res.status(401).json({
            error:
              'Esta cuenta fue creada sin clave. Déjala vacía para acceder o configúrala dentro de Ajustes de Cuenta.',
          });
          return;
        }
      } else {
        // Acceso mediante MetaMask: permitir configurar usuario y/o clave si los ingresó en el formulario
        existing.metamaskAddress = cleanMetaMask;
        if (cleanName && cleanName.length >= 2 && existing.username.toLowerCase() !== cleanName.toLowerCase()) {
          const collision = Object.values(world.players).find(
            (other) =>
              other.id !== existing!.id &&
              !other.id.startsWith('faction-') &&
              other.username.toLowerCase() === cleanName.toLowerCase()
          );
          if (!collision) {
            existing.username = cleanName;
            existing.hasCustomUsername = true;
          }
        }
        if (passHash) {
          existing.passwordHash = passHash;
          existing.hasPasswordSet = true;
        }
      }

      if (typeof existing.hasPasswordSet !== 'boolean') {
        existing.hasPasswordSet = Boolean(existing.passwordHash);
      }
      if (typeof existing.hasCustomUsername !== 'boolean') {
        existing.hasCustomUsername = !/^0x[a-f0-9]{4}\.\.\.[a-f0-9]{4}$/i.test(existing.username);
      }

      existing.isOnline = true;
      existing.lastSeenAt = Date.now();
      if (typeof existing.truceUntil === 'undefined' && !existing.truceBroken) {
        existing.truceUntil = Date.now() + TRUCE_MAGNETIC_FIELD_DURATION_MS;
        existing.truceBroken = false;
        existing.declaredWarOnIds = [];
      }

      // Si el cliente envía su respaldo local y el servidor se había reiniciado, restaurar todas sus naves y progreso
      if (clientBackup && typeof clientBackup === 'object') {
        restorePlayerStateFromClientSnapshot(
          clientBackup,
          existing.id,
          existing.passwordHash || passHash || hashPassword(cleanMetaMask)
        );
      }

      if (existing.baseId) {
        const myBase = world.bases.find((b) => b.id === existing.baseId);
        if (myBase) {
          if (myBase.isDestroyed) {
            const rebuildSt = getDestroyedBaseReconstructionStatus({
              isDestroyed: myBase.isDestroyed,
              destroyedAt: myBase.destroyedAt,
              rebuildStartedAt: myBase.rebuildStartedAt,
              rebuildCompletesAt: myBase.rebuildCompletesAt,
              nowMs: Date.now(),
            });
            if (rebuildSt.rebuildCompleted) {
              completeDestroyedBaseReconstructionOnWorld(world, myBase, Date.now());
            } else if (rebuildSt.expiredThreeDayWindow) {
              releaseExpiredDestroyedBaseToFreePool(world, myBase);
            }
          }
          if (existing.baseId === myBase.id) {
            myBase.name = `Base de ${existing.username}`;
            myBase.ownerName = existing.username;
            myBase.truceUntil =
              !existing.truceBroken && isTruceMagneticFieldActive(existing.truceUntil)
                ? existing.truceUntil
                : null;
            ensureStarterAttackHistoryForPlayer(existing, myBase);
            ensureStarterMessagesForPlayer(existing, myBase);
          }
        }
      }
      processEmptyPlayersWarningAndAutoPurge({
        world,
        dataDir: DATA_DIR,
        nowMs: Date.now(),
      });
      sealPlayerAccountResources(existing, DATA_DIR);
      saveWorldToDisk(world);
      broadcastStateSnapshot(true);
      const existingSession = diviPlayerIsolation.issuePlayerSession(
        existing.id,
        existing.username
      );
      res.json({
        player: {
          ...existing,
          passwordHash: '',
          encryptedWalletBinding: null,
          encryptedResourceVault: null,
          securitySeal: null,
        },
        playerSessionToken: existingSession.token,
        isNewAccount: false,
      });
      return;
    }

    // Nombre por defecto:
    // - Si entra con MetaMask sin nombre -> formato corto de wallet
    // - Si entra como jugador nuevo sin nombre (campos vacíos) -> genera un usuario único al azar diferente a todos los demás
    const existingHumanUsernames = Object.values(world.players)
      .filter((p) => !p.id.startsWith('faction-'))
      .map((p) => p.username);
    const defaultUsername = hasValidMetaMask
      ? `${cleanMetaMask.slice(0, 6)}...${cleanMetaMask.slice(-4)}`
      : generateUniqueRandomCommanderUsername(existingHumanUsernames);
    const finalUsername = cleanName && cleanName.length >= 2 ? cleanName : defaultUsername;

    // Si el contenedor se reinició en limpio pero el jugador ya tenía su partida guardada en el navegador, restaurarla íntegra
    if (
      clientBackup &&
      typeof clientBackup === 'object' &&
      clientBackup.playerSnapshot &&
      ((cleanName.length >= 2 &&
        String(clientBackup.playerSnapshot.username || '').toLowerCase() === finalUsername.toLowerCase()) ||
        (hasValidMetaMask &&
          String(clientBackup.playerSnapshot.metamaskAddress || '').toLowerCase() === cleanMetaMask))
    ) {
      const restoredRes = restorePlayerStateFromClientSnapshot(
        clientBackup,
        String(clientBackup.playerSnapshot.id || `pilot-${Date.now()}`),
        passHash || (hasValidMetaMask ? hashPassword(cleanMetaMask) : '')
      );
      if (restoredRes.player) {
        const p = restoredRes.player;
        p.username = finalUsername;
        if (passHash) {
          p.passwordHash = passHash;
          p.hasPasswordSet = true;
        } else if (!hasValidMetaMask && !p.passwordHash) {
          p.hasPasswordSet = false;
        }
        if (hasValidMetaMask) {
          p.metamaskAddress = cleanMetaMask;
        }
        p.hasCustomUsername = Boolean(cleanName && cleanName.length >= 2);
        p.isOnline = true;
        p.lastSeenAt = Date.now();
        sealPlayerAccountResources(p, DATA_DIR);
        saveWorldToDisk(world);
        broadcastStateSnapshot(true);
        const restoredSession = diviPlayerIsolation.issuePlayerSession(p.id, p.username);
        res.json({
          player: {
            ...p,
            passwordHash: '',
            encryptedWalletBinding: null,
            encryptedResourceVault: null,
            securitySeal: null,
          },
          playerSessionToken: restoredSession.token,
          isNewAccount: false,
        });
        return;
      }
    }

    // Crear nuevo jugador con 0 Block (debe adquirir su primera Base Estelar por 300,000 Block o Base Gratis)
    const nowTs = Date.now();
    const identitySeed = hasValidMetaMask ? cleanMetaMask : finalUsername.toLowerCase();
    const deterministicUserHash = crypto
      .createHash('sha256')
      .update(`bless-commander-id:${identitySeed}`)
      .digest('hex')
      .slice(0, 12);
    let playerId = `pilot-${deterministicUserHash}`;
    while (world.players[playerId]) {
      playerId = `pilot-${crypto.randomBytes(6).toString('hex')}`;
    }
    const newPlayer: PlayerAccount = {
      id: playerId,
      username: finalUsername,
      passwordHash: passHash,
      metamaskAddress: hasValidMetaMask ? cleanMetaMask : null,
      hasCustomUsername: Boolean(cleanName && cleanName.length >= 2),
      hasPasswordSet: Boolean(passHash),
      blocks: INITIAL_PLAYER_BLOCKS, // 0 Block al comenzar
      crystals: INITIAL_PLAYER_CRYSTALS,
      baseId: null,
      unlockedCruiserPowers: [],
      alliedPlayerIds: [],
      declaredWarOnIds: [],
      truceUntil: nowTs + TRUCE_MAGNETIC_FIELD_DURATION_MS,
      truceBroken: false,
      pendingAllianceRequestsFrom: [],
      kills: 0,
      basesConquered: 0,
      createdAt: nowTs,
      lastSeenAt: nowTs,
      isOnline: true,
    };

    sealPlayerAccountResources(newPlayer, DATA_DIR);
    world.players[playerId] = newPlayer;

    // Solo si el jugador ya cuenta con los 300,000 Block para adquirir una base inicial y solicitó autoClaimStarterBase
    if (autoClaimStarterBase && newPlayer.blocks >= BASE_INITIAL_PURCHASE_COST_BLOCKS) {
      const unclaimed = world.bases.find((b) => !b.ownerId && !b.isDestroyed);
      if (unclaimed) {
        newPlayer.blocks -= BASE_INITIAL_PURCHASE_COST_BLOCKS;
        assignBaseToPlayer(newPlayer, unclaimed, 'purchase');
      }
    }

    // Evaluar estado inicial del jugador (si comienza sin Token, Base, Block, Naves ni Defensas, recibe advertencia en su bandeja de entrada sobre el plazo de 5 días)
    processEmptyPlayersWarningAndAutoPurge({
      world,
      dataDir: DATA_DIR,
      nowMs: nowTs,
    });

    saveWorldToDisk(world);
    broadcastStateSnapshot(true);

    const newPlayerSession = diviPlayerIsolation.issuePlayerSession(
      newPlayer.id,
      newPlayer.username
    );
    res.json({
      player: {
        ...newPlayer,
        passwordHash: '',
        encryptedWalletBinding: null,
        encryptedResourceVault: null,
        securitySeal: null,
      },
      playerSessionToken: newPlayerSession.token,
      isNewAccount: true,
    });
  });

  // ============================================================================
  // BLESSING NETWORK (Chain ID 797966) INVISIBLE COMMON-POOL WALLET & SWAP API
  // ============================================================================

  // Puente JSON-RPC HTTP/HTTPS en `/api/rpc/aurora/797966`:
  // Permite que wallets que exigen HTTPS (como MetaMask en `wallet_addEthereumChain`) o conexiones HTTP directas
  // se comuniquen sin error con la red Blessing (Chain ID 797966 / 0xc2d1e).
  app.options('/api/rpc/aurora/797966', (_req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.status(204).end();
  });

  app.all('/api/rpc/aurora/797966', async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    const body = req.body;
    const reqHost = String(req.headers.host || '').toLowerCase();
    const isSelfLoop = reqHost.includes('192.168.100.42:3000');

    // Si el nodo upstream HTTP (http://192.168.100.42:3000/api/rpc/aurora/797966) es externo a este proceso, intentar proxy primero
    if (!isSelfLoop && req.method === 'POST' && body) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 1800);
        const upstreamRes = await fetch(BLESSING_DEFAULT_RPC_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (upstreamRes.ok) {
          const upstreamJson = await upstreamRes.json();
          res.json(upstreamJson);
          return;
        }
      } catch {
        // Fallback local JSON-RPC 2.0 response para la red Blessing (797966 / 0xc2d1e)
      }
    }

    const handleSingleRpc = (rpcReq: { id?: unknown; method?: string; params?: unknown[] }) => {
      const id = rpcReq?.id ?? 1;
      const method = String(rpcReq?.method || '');
      switch (method) {
        case 'eth_chainId':
          return { jsonrpc: '2.0', id, result: '0xc2d1e' };
        case 'net_version':
          return { jsonrpc: '2.0', id, result: String(BLESSING_CHAIN_ID) };
        case 'eth_blockNumber':
          return {
            jsonrpc: '2.0',
            id,
            result: '0x' + Math.max(1000, Math.floor(Date.now() / 2000)).toString(16),
          };
        case 'eth_gasPrice':
        case 'eth_maxPriorityFeePerGas':
          return { jsonrpc: '2.0', id, result: '0x3b9aca00' };
        case 'eth_estimateGas':
          return { jsonrpc: '2.0', id, result: '0x15f90' };
        case 'eth_getBalance': {
          const rawAddr =
            Array.isArray(rpcReq?.params) && typeof rpcReq.params[0] === 'string'
              ? rpcReq.params[0].trim().toLowerCase()
              : '';
          const inGameBalances = loadEncryptedInGameWalletBalances(DATA_DIR);
          if (rawAddr && inGameBalances[rawAddr]) {
            const wei = BigInt(
              Math.max(0, Math.round(inGameBalances[rawAddr].nativeBlessBalance * 1e6))
            ) * 1000000000000n;
            return { jsonrpc: '2.0', id, result: '0x' + wei.toString(16) };
          }
          return { jsonrpc: '2.0', id, result: '0x0' };
        }
        case 'eth_getTransactionCount':
          return { jsonrpc: '2.0', id, result: '0x1' };
        case 'eth_getCode':
          return { jsonrpc: '2.0', id, result: '0x6080604052' };
        case 'eth_call': {
          const callObj = (Array.isArray(rpcReq?.params) ? rpcReq.params[0] : {}) as {
            data?: string;
          };
          const dataHex = String(callObj?.data || '').toLowerCase();
          // decimals() -> 0x313ce567 -> 18
          if (dataHex.startsWith('0x313ce567')) {
            return {
              jsonrpc: '2.0',
              id,
              result: '0x0000000000000000000000000000000000000000000000000000000000000012',
            };
          }
          // balanceOf(address) -> 0x70a08231 + 24 zero hex + 40 addr hex
          if (dataHex.startsWith('0x70a08231')) {
            if (dataHex.length >= 74) {
              const queriedAddr = '0x' + dataHex.slice(34, 74).toLowerCase();
              const inGameBalances = loadEncryptedInGameWalletBalances(DATA_DIR);
              if (inGameBalances[queriedAddr]) {
                const wei =
                  BigInt(
                    Math.max(0, Math.round(inGameBalances[queriedAddr].wblessBalance * 1e6))
                  ) * 1000000000000n;
                return {
                  jsonrpc: '2.0',
                  id,
                  result: '0x' + wei.toString(16).padStart(64, '0'),
                };
              }
            }
            return {
              jsonrpc: '2.0',
              id,
              result: '0x' + '0'.repeat(64),
            };
          }
          // transfer(address,uint256) -> true
          return {
            jsonrpc: '2.0',
            id,
            result: '0x0000000000000000000000000000000000000000000000000000000000000001',
          };
        }
        case 'eth_sendRawTransaction':
        case 'eth_sendTransaction': {
          const rawParam = Array.isArray(rpcReq?.params) ? JSON.stringify(rpcReq.params[0]) : '';
          // Si una transferencia por RPC va dirigida a una wallet del juego, acreditar depósito
          if (Array.isArray(rpcReq?.params) && rpcReq.params[0] && typeof rpcReq.params[0] === 'object') {
            const txObj = rpcReq.params[0] as { to?: string; value?: string; data?: string };
            const toAddr = String(txObj.to || '').trim().toLowerCase();
            const inGameBalances = loadEncryptedInGameWalletBalances(DATA_DIR);
            if (toAddr && inGameBalances[toAddr] && txObj.value) {
              try {
                const valWei = BigInt(txObj.value);
                const addBless = Number(valWei) / 1e18;
                if (addBless > 0) {
                  updateInGameWalletBalanceEntry({
                    dataDir: DATA_DIR,
                    playerId: inGameBalances[toAddr].playerId,
                    address: inGameBalances[toAddr].address,
                    addNativeBless: addBless,
                  });
                }
              } catch {
                // ignore malformed value
              }
            } else if (
              toAddr === WBLESS_TOKEN_CONTRACT_ADDRESS.toLowerCase() &&
              typeof txObj.data === 'string' &&
              txObj.data.toLowerCase().startsWith('0xa9059cbb') &&
              txObj.data.length >= 138
            ) {
              const recipientLower = '0x' + txObj.data.slice(34, 74).toLowerCase();
              if (inGameBalances[recipientLower]) {
                try {
                  const amountWei = BigInt('0x' + txObj.data.slice(74, 138));
                  const addWbless = Number(amountWei) / Math.pow(10, WBLESS_TOKEN_DECIMALS);
                  if (addWbless > 0) {
                    updateInGameWalletBalanceEntry({
                      dataDir: DATA_DIR,
                      playerId: inGameBalances[recipientLower].playerId,
                      address: inGameBalances[recipientLower].address,
                      addWbless,
                    });
                  }
                } catch {
                  // ignore malformed data
                }
              }
            }
          }
          const hash =
            '0x' +
            crypto
              .createHash('sha256')
              .update(`bless-797966-tx:${rawParam}:${Date.now()}`)
              .digest('hex');
          return { jsonrpc: '2.0', id, result: hash };
        }
        case 'eth_getTransactionReceipt': {
          const txHash =
            Array.isArray(rpcReq?.params) && typeof rpcReq.params[0] === 'string'
              ? rpcReq.params[0]
              : '0x' + '1'.repeat(64);
          return {
            jsonrpc: '2.0',
            id,
            result: {
              transactionHash: txHash,
              transactionIndex: '0x0',
              blockHash: '0x' + 'a'.repeat(64),
              blockNumber: '0x100',
              from: systemBlessingPoolWallet.address,
              to: WBLESS_TOKEN_CONTRACT_ADDRESS,
              cumulativeGasUsed: '0x5208',
              gasUsed: '0x5208',
              contractAddress: null,
              logs: [],
              logsBloom: '0x' + '0'.repeat(512),
              status: '0x1',
              effectiveGasPrice: '0x3b9aca00',
              type: '0x2',
            },
          };
        }
        default:
          return { jsonrpc: '2.0', id, result: '0x1' };
      }
    };

    if (Array.isArray(body)) {
      res.json(body.map((item) => handleSingleRpc(item)));
      return;
    }
    res.json(handleSingleRpc(body || { id: 1, method: 'eth_chainId' }));
  });

  app.get('/api/exchange/config', async (req, res) => {
    const playerId = typeof req.query.playerId === 'string' ? req.query.playerId : '';
    const requestedNetworkId =
      typeof req.query.networkId === 'string' ? req.query.networkId.trim() : undefined;
    const requestedTokenId =
      typeof req.query.tokenId === 'string' ? req.query.tokenId.trim() : undefined;
    const player = playerId ? world.players[playerId] : null;
    const externalWalletAddress = player ? getDecryptedPlayerWalletAddress(player, DATA_DIR) : null;
    let inGameCreds = player ? getPlayerInGameWalletCredentials(player, player.id, DATA_DIR) : null;

    const activeBc = getPublicActiveBlockchainConfig(DATA_DIR, {
      networkId: requestedNetworkId,
      tokenId: requestedTokenId,
    });

    const externalWalletEnabled =
      typeof activeBc.externalWalletEnabled === 'boolean'
        ? activeBc.externalWalletEnabled
        : DEFAULT_EXTERNAL_WALLET_ENABLED;

    const inferredWalletMode: 'external' | 'ingame' | null = player
      ? !externalWalletEnabled
        ? 'ingame'
        : player.walletMode === 'external'
        ? 'external'
        : player.walletMode === 'ingame'
        ? 'ingame'
        : inGameCreds
        ? 'ingame'
        : externalWalletAddress
        ? 'external'
        : null
      : null;
    const modeStates = getExchangeWalletModeButtonStates(
      inferredWalletMode,
      externalWalletEnabled
    );

    let inGameWalletAddress: string | null = inGameCreds?.address || null;
    let nativeBlessBalance = 0;
    let wblessBalance = 0;
    if (player && inferredWalletMode === 'ingame') {
      if (!inGameCreds) {
        const created = createOrGetUniquePlayerInGameWallet({
          player,
          allPlayers: world.players,
          dataDir: DATA_DIR,
        });
        inGameCreds = { address: created.address, privateKey: created.privateKey };
      }
      if (inGameCreds) {
        inGameWalletAddress = inGameCreds.address;
        const balances = await queryBlessingWalletOnChainBalances({
          dataDir: DATA_DIR,
          playerId: player.id,
          walletAddress: inGameCreds.address,
          networkId: activeBc.activeNetworkId,
          tokenId: activeBc.activeTokenId,
        });
        nativeBlessBalance = balances.nativeBlessBalance;
        wblessBalance = balances.wblessBalance;
        savePlayerIndividualDataFile({
          world,
          playerId: player.id,
          dataDir: DATA_DIR,
        });
      }
    } else if (player && externalWalletAddress && isValidEvmAddress(externalWalletAddress)) {
      const balances = await queryBlessingWalletOnChainBalances({
        dataDir: DATA_DIR,
        playerId: player.id,
        walletAddress: externalWalletAddress,
        networkId: activeBc.activeNetworkId,
        tokenId: activeBc.activeTokenId,
      });
      nativeBlessBalance = balances.nativeBlessBalance;
      wblessBalance = balances.wblessBalance;
    }

    const activeAddress =
      inferredWalletMode === 'ingame'
        ? inGameWalletAddress
        : inferredWalletMode === 'external'
        ? externalWalletAddress
        : inGameWalletAddress || externalWalletAddress;

    res.json({
      ok: true,
      activeNetworkId: activeBc.activeNetworkId,
      activeTokenId: activeBc.activeTokenId,
      networkName: activeBc.networkName,
      chainId: activeBc.chainId,
      chainIdHex: activeBc.chainIdHex,
      rpcUrl: activeBc.rpcUrl,
      currencySymbol: activeBc.currencySymbol,
      blockExplorerUrl: activeBc.blockExplorerUrl,
      networkIconUrl: activeBc.networkIconUrl,
      useNativeCurrencyOnly: activeBc.useNativeCurrencyOnly,
      tokenContractAddress: activeBc.tokenContractAddress,
      tokenName: activeBc.tokenName,
      tokenSymbol: activeBc.tokenSymbol,
      tokenDecimals: activeBc.tokenDecimals,
      tokenIconUrl: activeBc.tokenIconUrl,
      blocksPerToken: activeBc.blocksPerToken,
      tokensPerBlock: activeBc.tokensPerBlock,
      minBlockToTokenSwap: activeBc.minBlockToTokenSwap,
      minTokenToBlockSwap: activeBc.minTokenToBlockSwap,
      enabledNetworks: activeBc.enabledNetworks,
      enabledTokens: activeBc.enabledTokens,
      hasEnabledExchangeOptions: activeBc.hasEnabledExchangeOptions,
      updatedAt: activeBc.updatedAt,
      blockchainConfig: activeBc,
      commonPoolAddress: systemBlessingPoolWallet.address,
      walletMode: inferredWalletMode,
      externalWalletEnabled,
      canConnectExternalWallet: modeStates.canConnectExternalWallet,
      canCreateInGameWallet: modeStates.canCreateInGameWallet,
      boundWalletAddress: activeAddress,
      inGameWalletAddress,
      externalWalletAddress,
      nativeBlessBalance,
      wblessBalance,
      maskedWallet: player?.connectedWalletMasked || null,
      diviConfig: {
        ...diviDbStore.getAdminDiviConfig(),
        gameDiviAddress: systemDiviGamePoolWallet.address,
        rpcUrl: DIVI_MAINNET_RPC_URL,
        networkName: 'DIVI Mainnet',
        currencySymbol: 'DIVI',
      },
      playerDiviPurchasedBlocks: Math.max(0, Math.floor(player?.diviPurchasedBlocks || 0)),
      playerUnlockedSellExchangeAssetKeys: Array.isArray(player?.unlockedSellExchangeAssetKeys)
        ? player.unlockedSellExchangeAssetKeys
        : [],
    });
  });

  // ============================================================================
  // ENDPOINTS DEL USUARIO ADMINISTRADOR ÚNICO (/admin) CIFRADOS EN DISCO
  // ============================================================================
  app.get('/api/admin/status', (_req, res) => {
    try {
      const status = getAdminPublicStatus(DATA_DIR);
      res.json({
        ok: true,
        ...status,
        publicBlockchainConfig: getPublicActiveBlockchainConfig(DATA_DIR),
      });
    } catch (err) {
      res.status(500).json({
        error: (err as Error)?.message || 'No se pudo consultar el estado del administrador.',
      });
    }
  });

  app.post('/api/admin/login', (req, res) => {
    try {
      const { password, username } = req.body || {};
      const result = setupOrAuthenticateSingleAdmin({
        dataDir: DATA_DIR,
        password: String(password || ''),
        username: typeof username === 'string' ? username : undefined,
      });
      if (!result.authenticated) {
        res.status(401).json({
          ok: false,
          error: result.error || 'Clave de administrador incorrecta.',
        });
        return;
      }
      res.json({
        ok: true,
        ...result,
        gameWalletAddress: systemBlessingPoolWallet.address,
      });
    } catch (err) {
      res.status(401).json({
        error: (err as Error)?.message || 'Clave de administrador incorrecta.',
      });
    }
  });

  app.get('/api/admin/config', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken = authHeader || tokenHeader;
      const isValid = verifyAdminSessionToken(DATA_DIR, sessionToken);
      if (!isValid) {
        res.status(401).json({
          error: 'Sesión de administrador no válida o expirada. Ingresa tu clave de administrador.',
        });
        return;
      }
      const vault = loadOrInitEncryptedAdminVault(DATA_DIR);
      res.json({
        ok: true,
        username: vault.username,
        config: vault.config,
        gameWalletAddress: systemBlessingPoolWallet.address,
        publicBlockchainConfig: getPublicActiveBlockchainConfig(DATA_DIR),
        combatCommunicationAudit: getCombatCommunicationAuditReport(),
        httpsDiagnostics: getHttpsRuntimeDiagnostics(),
      });
    } catch (err) {
      res.status(401).json({
        error: (err as Error)?.message || 'Acceso denegado al dashboard de administrador.',
      });
    }
  });

  app.post('/api/admin/profile', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken =
        authHeader || tokenHeader || String(req.body?.sessionToken || '').trim();
      const { newUsername, newPassword } = req.body || {};
      const updated = updateSingleAdminProfile({
        dataDir: DATA_DIR,
        sessionToken,
        newUsername: typeof newUsername === 'string' ? newUsername : undefined,
        newPassword: typeof newPassword === 'string' ? newPassword : undefined,
      });
      if (!updated.ok) {
        res.status(400).json({
          ok: false,
          error: updated.error || 'No se pudo actualizar el perfil del administrador.',
        });
        return;
      }
      const vault = loadOrInitEncryptedAdminVault(DATA_DIR);
      res.json({
        ok: true,
        username: updated.username,
        sessionToken: updated.sessionToken,
        config: vault.config,
        message: `Perfil del único administrador actualizado (${updated.username}) y guardado cifrado en disco.`,
      });
    } catch (err) {
      res.status(400).json({
        error: (err as Error)?.message || 'No se pudo actualizar el perfil del administrador.',
      });
    }
  });

  function deliverPrivateAdminMessageToPlayer(
    targetPlayerId: string,
    newlySentMessage: AdminBroadcastMessageItem | null
  ): void {
    const cleanTargetId = String(targetPlayerId || '').trim();
    if (!cleanTargetId) return;
    const nowDelivery = Date.now();
    if (newlySentMessage && newlySentMessage.status === 'sent') {
      const targetPlayer = world.players[cleanTargetId] || null;
      const targetBase = targetPlayer?.baseId
        ? world.bases.find((b) => b.id === targetPlayer.baseId) || null
        : null;
      pushGalaxyMessage({
        recipientId: cleanTargetId,
        senderId: 'system-admin',
        senderName: 'Administración Central',
        subject: newlySentMessage.title || ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE,
        body: newlySentMessage.body,
        category: 'system',
        urgent: true,
        read: false,
        alertDismissed: false,
        relatedBaseId: targetBase?.id,
        relatedBaseName: targetBase?.name,
        relatedBaseX: targetBase?.x,
        relatedBaseY: targetBase?.y,
      });
    }
    const viewerMessages = filterAdminBroadcastMessagesForViewer(
      world.adminBroadcastMessages,
      cleanTargetId,
      nowDelivery
    );
    const playerInboxMessages = (world.messages || []).filter(
      (m) => m.recipientId === cleanTargetId
    );
    const privatePayload = JSON.stringify({
      type: 'world:delta',
      serverTime: nowDelivery,
      immediateUiSync: true,
      delta: {
        adminBroadcastMessages: viewerMessages,
        adminBroadcastMessagesIncludesPrivate: true,
        messages: playerInboxMessages,
      },
    });
    for (const [ws, info] of clients.entries()) {
      if (ws.readyState === WebSocket.OPEN && info.playerId === cleanTargetId) {
        try {
          ws.send(privatePayload);
        } catch {
          // ignore closed socket
        }
      }
    }
    for (const [sseRes, info] of sseClients.entries()) {
      if (info.playerId === cleanTargetId) {
        try {
          sseRes.write(`data: ${privatePayload}\n\n`);
        } catch {
          sseClients.delete(sseRes);
        }
      }
    }
  }

  app.get('/api/admin/players-with-bases', (req, res) => {
    const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
    const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
    const sessionToken = authHeader || tokenHeader;
    if (!verifyAdminSessionToken(DATA_DIR, sessionToken)) {
      res.status(401).json({ ok: false, error: 'Sesión de administrador requerida.' });
      return;
    }
    const baseById = new Map<string, StarBaseInstance>();
    for (const b of world.bases) {
      baseById.set(b.id, b);
    }
    const playersWithBases: Array<{
      playerId: string;
      username: string;
      baseId: string;
      baseName: string;
      zoneId: number;
      baseLevel: number;
      isDestroyed: boolean;
    }> = [];
    for (const p of Object.values(world.players)) {
      if (!p || !p.id || p.id.startsWith('faction-') || !p.baseId) continue;
      const b = baseById.get(p.baseId);
      if (!b || b.isAiFaction || b.ownerId !== p.id) continue;
      playersWithBases.push({
        playerId: p.id,
        username: p.username,
        baseId: b.id,
        baseName: b.name,
        zoneId: getBaseZoneId(b),
        baseLevel: b.level || 1,
        isDestroyed: Boolean(b.isDestroyed),
      });
    }
    playersWithBases.sort((a, b) => a.username.localeCompare(b.username, 'es', { sensitivity: 'base' }));
    res.json({ ok: true, players: playersWithBases });
  });

  app.post('/api/admin/config', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken =
        authHeader || tokenHeader || String(req.body?.sessionToken || '').trim();
      const {
        activeNetworkId,
        activeTokenId,
        useNativeCurrencyOnly,
        tokenContractAddress,
        tokenSymbol,
        tokenDecimals,
        minBlockToTokenSwap,
        minTokenToBlockSwap,
        testModeEnabled,
        testModeBotDifficulty,
        renderFps,
        wsShipDeltaOnlyEnabled,
        externalWalletEnabled,
        ramServerOnlyModeEnabled,
        render2DModeEnabled,
        performanceMonitorEnabled,
        websocket2Enabled,
        mobileAdaptiveModeEnabled,
        websocket3Enabled,
        arregloDisparosEnabled,
        rafagasDisparos,
        httpsConfig,
        warModeConfig,
        accessCountdown,
        graphicOptimizationEnabled,
        spaceBgWeightReductionPercent,
        addAdminBroadcastMessage,
        deleteAdminBroadcastMessageId,
        adminBroadcastMessages,
        specialShipsSchedule,
        zoneActivationOverrides,
        setZoneActivationOverride,
        gameplayPricing,
        unitStatsConfig,
        upsertNetwork,
        deleteNetworkId,
        toggleNetworkEnabled,
        networksEnabledMap,
        upsertToken,
        deleteTokenId,
        toggleTokenEnabled,
        tokensEnabledMap,
      } = req.body || {};
      let resolvedAddAdminBroadcastMessage:
        | {
            body: string;
            title?: string | null;
            scheduledFor?: number | null;
            targetPlayerId?: string | null;
            targetUsername?: string | null;
            targetBaseId?: string | null;
            targetBaseName?: string | null;
          }
        | undefined = undefined;
      if (addAdminBroadcastMessage && typeof addAdminBroadcastMessage === 'object') {
        const rawTargetPlayerId =
          typeof addAdminBroadcastMessage.targetPlayerId === 'string' &&
          addAdminBroadcastMessage.targetPlayerId.trim().length > 0
            ? addAdminBroadcastMessage.targetPlayerId.trim()
            : null;
        if (rawTargetPlayerId) {
          const targetPlayer = world.players[rawTargetPlayerId] || null;
          const targetBase =
            targetPlayer && targetPlayer.baseId
              ? world.bases.find(
                  (b) => b.id === targetPlayer.baseId && b.ownerId === targetPlayer.id && !b.isAiFaction
                ) || null
              : null;
          if (!targetPlayer || targetPlayer.id.startsWith('faction-') || !targetBase) {
            res.status(400).json({
              ok: false,
              error: 'El jugador seleccionado no existe o no posee una Base Estelar activa.',
            });
            return;
          }
          resolvedAddAdminBroadcastMessage = {
            body: String(addAdminBroadcastMessage.body ?? ''),
            title:
              typeof addAdminBroadcastMessage.title === 'string' &&
              addAdminBroadcastMessage.title.trim().length > 0
                ? addAdminBroadcastMessage.title.trim()
                : ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE,
            scheduledFor: addAdminBroadcastMessage.scheduledFor ?? null,
            targetPlayerId: targetPlayer.id,
            targetUsername: targetPlayer.username,
            targetBaseId: targetBase.id,
            targetBaseName: targetBase.name,
          };
        } else {
          resolvedAddAdminBroadcastMessage = {
            body: String(addAdminBroadcastMessage.body ?? ''),
            title: addAdminBroadcastMessage.title ?? null,
            scheduledFor: addAdminBroadcastMessage.scheduledFor ?? null,
          };
        }
      }
      const deletedPrivateTargetPlayerId =
        typeof deleteAdminBroadcastMessageId === 'string' && deleteAdminBroadcastMessageId.trim()
          ? (world.adminBroadcastMessages || []).find(
              (m) => m.id === deleteAdminBroadcastMessageId.trim() && Boolean(m.targetPlayerId)
            )?.targetPlayerId || null
          : null;
      const updated = updateAdminBlockchainDashboardConfig({
        dataDir: DATA_DIR,
        sessionToken,
        activeNetworkId,
        activeTokenId,
        useNativeCurrencyOnly,
        tokenContractAddress,
        tokenSymbol,
        tokenDecimals,
        minBlockToTokenSwap:
          typeof minBlockToTokenSwap !== 'undefined' ? Number(minBlockToTokenSwap) : undefined,
        minTokenToBlockSwap:
          typeof minTokenToBlockSwap !== 'undefined' ? Number(minTokenToBlockSwap) : undefined,
        testModeEnabled:
          typeof testModeEnabled === 'boolean' ? testModeEnabled : undefined,
        testModeBotDifficulty:
          typeof testModeBotDifficulty === 'string'
            ? (testModeBotDifficulty as TestModeBotDifficulty)
            : undefined,
        renderFps:
          typeof renderFps !== 'undefined' ? Number(renderFps) : undefined,
        wsShipDeltaOnlyEnabled:
          typeof wsShipDeltaOnlyEnabled === 'boolean' ? wsShipDeltaOnlyEnabled : undefined,
        externalWalletEnabled:
          typeof externalWalletEnabled === 'boolean' ? externalWalletEnabled : undefined,
        ramServerOnlyModeEnabled:
          typeof ramServerOnlyModeEnabled === 'boolean' ? ramServerOnlyModeEnabled : undefined,
        render2DModeEnabled:
          typeof render2DModeEnabled === 'boolean' ? render2DModeEnabled : undefined,
        performanceMonitorEnabled:
          typeof performanceMonitorEnabled === 'boolean' ? performanceMonitorEnabled : undefined,
        websocket2Enabled:
          typeof websocket2Enabled === 'boolean' ? websocket2Enabled : undefined,
        mobileAdaptiveModeEnabled:
          typeof mobileAdaptiveModeEnabled === 'boolean' ? mobileAdaptiveModeEnabled : undefined,
        websocket3Enabled:
          typeof websocket3Enabled === 'boolean' ? websocket3Enabled : undefined,
        arregloDisparosEnabled:
          typeof arregloDisparosEnabled === 'boolean' ? arregloDisparosEnabled : undefined,
        rafagasDisparos:
          rafagasDisparos && typeof rafagasDisparos === 'object'
            ? (rafagasDisparos as Partial<AdminRafagasDisparosConfig>)
            : undefined,
        httpsConfig:
          httpsConfig && typeof httpsConfig === 'object'
            ? (httpsConfig as Partial<AdminHttpsNginxConfig>)
            : undefined,
        warModeConfig:
          warModeConfig && typeof warModeConfig === 'object'
            ? (warModeConfig as Partial<AdminWarModeConfig>)
            : undefined,
        accessCountdown:
          accessCountdown && typeof accessCountdown === 'object' ? accessCountdown : undefined,
        graphicOptimizationEnabled:
          typeof graphicOptimizationEnabled === 'boolean' ? graphicOptimizationEnabled : undefined,
        spaceBgWeightReductionPercent:
          typeof spaceBgWeightReductionPercent !== 'undefined'
            ? Number(spaceBgWeightReductionPercent)
            : undefined,
        addAdminBroadcastMessage: resolvedAddAdminBroadcastMessage,
        deleteAdminBroadcastMessageId:
          typeof deleteAdminBroadcastMessageId === 'string'
            ? deleteAdminBroadcastMessageId
            : undefined,
        adminBroadcastMessages: Array.isArray(adminBroadcastMessages)
          ? (adminBroadcastMessages as AdminBroadcastMessageItem[])
          : undefined,
        specialShipsSchedule:
          specialShipsSchedule && typeof specialShipsSchedule === 'object'
            ? (specialShipsSchedule as Partial<AdminSpecialShipsScheduleConfig>)
            : undefined,
        zoneActivationOverrides:
          zoneActivationOverrides && typeof zoneActivationOverrides === 'object'
            ? zoneActivationOverrides
            : undefined,
        setZoneActivationOverride:
          setZoneActivationOverride && typeof setZoneActivationOverride === 'object'
            ? setZoneActivationOverride
            : undefined,
        gameplayPricing:
          gameplayPricing && typeof gameplayPricing === 'object' ? gameplayPricing : undefined,
        unitStatsConfig:
          unitStatsConfig && typeof unitStatsConfig === 'object'
            ? (unitStatsConfig as Partial<AdminUnitStatsConfig>)
            : undefined,
        upsertNetwork,
        deleteNetworkId,
        toggleNetworkEnabled,
        networksEnabledMap,
        upsertToken,
        deleteTokenId,
        toggleTokenEnabled,
        tokensEnabledMap,
      });
      if (!updated.ok) {
        res.status(400).json({
          ok: false,
          error: updated.error || 'No se pudo guardar la configuración del administrador.',
        });
        return;
      }
      const nextRenderFps = normalizeAdminRenderFps(updated.config?.renderFps);
      const renderFpsChanged = world.renderFps !== nextRenderFps;
      world.renderFps = nextRenderFps;
      const nextWsShipDeltaOnly = Boolean(updated.config?.wsShipDeltaOnlyEnabled);
      const wsShipDeltaOnlyChanged = Boolean(world.wsShipDeltaOnlyEnabled) !== nextWsShipDeltaOnly;
      world.wsShipDeltaOnlyEnabled = nextWsShipDeltaOnly;
      if (wsShipDeltaOnlyChanged) {
        lastBroadcastShipSnap.clear();
      }
      const nextExternalWalletEnabled =
        typeof updated.config?.externalWalletEnabled === 'boolean'
          ? updated.config.externalWalletEnabled
          : DEFAULT_EXTERNAL_WALLET_ENABLED;
      const externalWalletChanged = world.externalWalletEnabled !== nextExternalWalletEnabled;
      world.externalWalletEnabled = nextExternalWalletEnabled;
      if (!nextExternalWalletEnabled) {
        for (const p of Object.values(world.players)) {
          if (p.walletMode === 'external') {
            p.walletMode = 'ingame';
          }
        }
      }
      const nextRamServerOnly =
        typeof updated.config?.ramServerOnlyModeEnabled === 'boolean'
          ? updated.config.ramServerOnlyModeEnabled
          : DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED;
      const ramServerOnlyChanged = world.ramServerOnlyModeEnabled !== nextRamServerOnly;
      world.ramServerOnlyModeEnabled = nextRamServerOnly;
      const nextRender2DMode =
        typeof updated.config?.render2DModeEnabled === 'boolean'
          ? updated.config.render2DModeEnabled
          : DEFAULT_RENDER_2D_MODE_ENABLED;
      const render2DModeChanged = Boolean(world.render2DModeEnabled) !== nextRender2DMode;
      world.render2DModeEnabled = nextRender2DMode;
      const nextPerformanceMonitor =
        typeof updated.config?.performanceMonitorEnabled === 'boolean'
          ? updated.config.performanceMonitorEnabled
          : DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED;
      const performanceMonitorChanged =
        Boolean(world.performanceMonitorEnabled) !== nextPerformanceMonitor;
      world.performanceMonitorEnabled = nextPerformanceMonitor;
      const nextWebsocket2Enabled =
        typeof updated.config?.websocket2Enabled === 'boolean'
          ? updated.config.websocket2Enabled
          : DEFAULT_WEBSOCKET2_COMBAT_ENABLED;
      const websocket2Changed = Boolean(world.websocket2Enabled) !== nextWebsocket2Enabled;
      world.websocket2Enabled = nextWebsocket2Enabled;
      const nextMobileAdaptiveMode =
        typeof updated.config?.mobileAdaptiveModeEnabled === 'boolean'
          ? updated.config.mobileAdaptiveModeEnabled
          : DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED;
      const mobileAdaptiveModeChanged =
        Boolean(world.mobileAdaptiveModeEnabled) !== nextMobileAdaptiveMode;
      world.mobileAdaptiveModeEnabled = nextMobileAdaptiveMode;
      const nextWebsocket3Enabled =
        typeof updated.config?.websocket3Enabled === 'boolean'
          ? updated.config.websocket3Enabled
          : DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED;
      const websocket3Changed = Boolean(world.websocket3Enabled) !== nextWebsocket3Enabled;
      world.websocket3Enabled = nextWebsocket3Enabled;
      const nextArregloDisparosEnabled =
        typeof updated.config?.arregloDisparosEnabled === 'boolean'
          ? updated.config.arregloDisparosEnabled
          : DEFAULT_ARREGLO_DISPAROS_ENABLED;
      const arregloDisparosChanged =
        Boolean(world.arregloDisparosEnabled) !== nextArregloDisparosEnabled;
      world.arregloDisparosEnabled = nextArregloDisparosEnabled;
      const nextRafagasDisparos = normalizeAdminRafagasDisparosConfig(
        updated.config?.rafagasDisparos
      );
      const rafagasDisparosChanged =
        JSON.stringify(world.rafagasDisparos || null) !== JSON.stringify(nextRafagasDisparos);
      world.rafagasDisparos = nextRafagasDisparos;
      setGlobalAdminRafagasDisparosConfig(nextRafagasDisparos);
      if (rafagasDisparosChanged) {
        for (const s of world.ships) {
          s.burstShotsRemaining = undefined;
          s.burstReloadUntil = 0;
        }
      }
      const nextHttpsConfig = normalizeAdminHttpsNginxConfig(updated.config?.httpsConfig);
      const httpsConfigChanged =
        JSON.stringify(world.httpsConfig || null) !== JSON.stringify(nextHttpsConfig);
      world.httpsConfig = nextHttpsConfig;
      setGlobalAdminHttpsNginxConfig(nextHttpsConfig);
      if (httpsConfigChanged) {
        applyHttpsServerTimeouts();
        if (nextHttpsConfig.enabled && nextHttpsConfig.autoMemoryCleanupEnabled) {
          runHttpsRealTimeMemoryCleanup();
        }
      }
      const nextWarModeConfig = normalizeAdminWarModeConfig(updated.config?.warModeConfig);
      const warModeConfigChanged =
        JSON.stringify(world.warModeConfig || null) !== JSON.stringify(nextWarModeConfig);
      world.warModeConfig = nextWarModeConfig;
      setGlobalAdminWarModeConfig(nextWarModeConfig);
      if (warModeConfigChanged && !nextWarModeConfig.enabled) {
        reconcileWarModeBattleRooms();
      }
      const nextAccessCountdown = normalizeAdminAccessCountdownConfig(
        updated.config?.accessCountdown
      );
      const accessCountdownChanged =
        JSON.stringify(world.accessCountdown || null) !== JSON.stringify(nextAccessCountdown);
      world.accessCountdown = nextAccessCountdown;
      const nextGraphicOptimizationEnabled =
        typeof updated.config?.graphicOptimizationEnabled === 'boolean'
          ? updated.config.graphicOptimizationEnabled
          : DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED;
      const graphicOptimizationChanged =
        Boolean(world.graphicOptimizationEnabled) !== nextGraphicOptimizationEnabled;
      world.graphicOptimizationEnabled = nextGraphicOptimizationEnabled;
      const nextSpaceBgReductionPercent = normalizeSpaceBgWeightReductionPercent(
        updated.config?.spaceBgWeightReductionPercent
      );
      const spaceBgReductionChanged =
        world.spaceBgWeightReductionPercent !== nextSpaceBgReductionPercent;
      world.spaceBgWeightReductionPercent = nextSpaceBgReductionPercent;
      const nextAdminBroadcastMessages = normalizeAdminBroadcastMessages(
        updated.config?.adminBroadcastMessages
      );
      const adminBroadcastChanged =
        JSON.stringify(world.adminBroadcastMessages || []) !==
        JSON.stringify(nextAdminBroadcastMessages);
      world.adminBroadcastMessages = nextAdminBroadcastMessages;
      if (updated.addedAdminBroadcastMessage?.targetPlayerId) {
        if (updated.addedAdminBroadcastMessage.status === 'sent') {
          deliverPrivateAdminMessageToPlayer(
            updated.addedAdminBroadcastMessage.targetPlayerId,
            updated.addedAdminBroadcastMessage
          );
        }
      } else if (deletedPrivateTargetPlayerId) {
        deliverPrivateAdminMessageToPlayer(deletedPrivateTargetPlayerId, null);
      }
      const nextSpecialShipsSchedule = normalizeAdminSpecialShipsScheduleConfig(
        updated.config?.specialShipsSchedule
      );
      const specialShipsScheduleChanged =
        JSON.stringify(world.specialShipsSchedule || null) !==
        JSON.stringify(nextSpecialShipsSchedule);
      world.specialShipsSchedule = nextSpecialShipsSchedule;
      setGlobalAdminSpecialShipsSchedule(nextSpecialShipsSchedule);
      if (specialShipsScheduleChanged) {
        const applyNow = Date.now();
        const nextPirateIntervalMs = getEffectivePirateIntervalMs();
        for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
          const pSched = getZonePirateSchedule(z);
          for (const slot of pSched) {
            if (!slot.activeShipId && slot.nextSpawnAt > applyNow + nextPirateIntervalMs) {
              slot.nextSpawnAt = applyNow + nextPirateIntervalMs;
            }
          }
          const tSt = getZoneTitanusState(z);
          if (tSt.phase === 'cooldown') {
            const delayMs = getTitanusRespawnDelayMs(tSt.cycleId || 0);
            tSt.nextSphereStartAt =
              applyNow + Math.max(30_000, delayMs - TITANUS_SPHERE_DURATION_MS);
          }
          const bSt = getZoneBlessState(z);
          if (bSt.phase === 'cooldown') {
            bSt.nextSpawnAt = applyNow + getBlessCooldownForNextUnitMs(bSt.currentUnitIndex);
          }
          const b2St = getZoneBless2State(z);
          if (b2St.phase === 'cooldown') {
            b2St.nextSpawnAt =
              applyNow + getBless2CooldownForNextAppearanceMs(b2St.cycleCount || 0);
          }
        }
      }
      world.zoneActivationOverrides = normalizeAdminZoneActivationOverrides(
        updated.config?.zoneActivationOverrides
      );
      world.gameplayPricing = normalizeAdminGameplayPricingConfig(
        updated.config?.gameplayPricing
      );
      setGlobalAdminShipCapacityLimits(world.gameplayPricing?.shipCapacityLimits);
      const nextUnitStatsConfig = normalizeAdminUnitStatsConfig(updated.config?.unitStatsConfig);
      const unitStatsConfigChanged =
        JSON.stringify(world.unitStatsConfig || null) !== JSON.stringify(nextUnitStatsConfig);
      world.unitStatsConfig = nextUnitStatsConfig;
      setGlobalAdminUnitStatsConfig(nextUnitStatsConfig);
      if (unitStatsConfigChanged || typeof unitStatsConfig !== 'undefined') {
        applyAdminUnitStatsToWorld(world, nextUnitStatsConfig);
        lastBroadcastShipSnap.clear();
        lastBroadcastShipFullSig.clear();
        lastBroadcastBaseSig.clear();
      }
      getCachedZoneSummaries(Date.now(), true);
      // Sincronizar en vivo los bots del Modo Prueba en todas las bases libres
      const botsChanged = syncTestModeBotsOnWorld(
        world,
        Boolean(updated.config?.testModeEnabled),
        updated.config?.testModeBotDifficulty || 'medium',
        Date.now()
      );
      if (
        botsChanged ||
        renderFpsChanged ||
        wsShipDeltaOnlyChanged ||
        externalWalletChanged ||
        ramServerOnlyChanged ||
        render2DModeChanged ||
        performanceMonitorChanged ||
        websocket2Changed ||
        mobileAdaptiveModeChanged ||
        websocket3Changed ||
        arregloDisparosChanged ||
        rafagasDisparosChanged ||
        httpsConfigChanged ||
        warModeConfigChanged ||
        accessCountdownChanged ||
        graphicOptimizationChanged ||
        spaceBgReductionChanged ||
        adminBroadcastChanged ||
        specialShipsScheduleChanged ||
        unitStatsConfigChanged ||
        typeof zoneActivationOverrides !== 'undefined' ||
        typeof setZoneActivationOverride !== 'undefined' ||
        typeof gameplayPricing !== 'undefined' ||
        typeof unitStatsConfig !== 'undefined'
      ) {
        saveWorldToDisk(world);
        broadcastStateSnapshot(true);
      }
      res.json({
        ok: true,
        config: updated.config,
        gameWalletAddress: systemBlessingPoolWallet.address,
        publicBlockchainConfig: getPublicActiveBlockchainConfig(DATA_DIR),
        combatCommunicationAudit: getCombatCommunicationAuditReport(),
        httpsDiagnostics: getHttpsRuntimeDiagnostics(),
        zoneSummaries: getCachedZoneSummaries(Date.now(), true),
        message: 'Configuración de red blockchain, token, FPS de renderizado, sincronización delta WebSocket, Websocket2 de combate, modo memoria RAM + servidor oficial, wallet externa, zonas y precios guardada cifrada en disco.',
      });
    } catch (err) {
      res.status(400).json({
        error: (err as Error)?.message || 'No se pudo guardar la configuración del administrador.',
      });
    }
  });

  app.get('/api/admin/https-diagnostics', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken = authHeader || tokenHeader;
      if (!verifyAdminSessionToken(DATA_DIR, sessionToken)) {
        res.status(401).json({ error: 'Sesión de administrador no válida.' });
        return;
      }
      res.json({
        ok: true,
        diagnostics: getHttpsRuntimeDiagnostics(),
        nginxConfig: generateOptimizedNginxHttpsConfig(world.httpsConfig),
      });
    } catch (err) {
      res.status(400).json({ error: (err as Error)?.message || 'Error consultando diagnóstico HTTPS.' });
    }
  });

  app.post('/api/admin/https-cleanup-now', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken =
        authHeader || tokenHeader || String(req.body?.sessionToken || '').trim();
      if (!verifyAdminSessionToken(DATA_DIR, sessionToken)) {
        res.status(401).json({ error: 'Sesión de administrador no válida.' });
        return;
      }
      const freed = runHttpsRealTimeMemoryCleanup();
      res.json({
        ok: true,
        freed,
        diagnostics: getHttpsRuntimeDiagnostics(),
        message: `Limpieza de memoria en tiempo real completada (${freed} registros obsoletos liberados sin afectar la jugabilidad).`,
      });
    } catch (err) {
      res.status(400).json({ error: (err as Error)?.message || 'Error al ejecutar limpieza de memoria.' });
    }
  });

  app.post('/api/admin/performance-metrics', (req, res) => {
    try {
      if (req.body && typeof req.body === 'object') {
        latestClientReportedMetrics = normalizePerformanceDiagnosticMetrics(
          req.body as Partial<AdminPerformanceDiagnosticMetrics>,
          Date.now()
        );
      }
      res.json({ ok: true });
    } catch {
      res.status(400).json({ ok: false });
    }
  });

  app.get('/api/admin/performance-metrics', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken = authHeader || tokenHeader;
      const isValid = verifyAdminSessionToken(DATA_DIR, sessionToken);
      if (!isValid) {
        res.status(401).json({
          ok: false,
          error: 'Sesión de administrador no válida o expirada.',
        });
        return;
      }

      const nowMs = Date.now();
      const hasFreshClientMetrics =
        latestClientReportedMetrics !== null &&
        nowMs - latestClientReportedMetrics.updatedAt < 4500;
      const targetFps = normalizeAdminRenderFps(world.renderFps);
      const serverWsRate =
        clients.size > 0
          ? Math.max(serverWsPacketsPerSec, SERVER_SIMULATION_TICK_RATE_HZ)
          : SERVER_SIMULATION_TICK_RATE_HZ;

      const combinedMetrics = normalizePerformanceDiagnosticMetrics(
        {
          realFps: hasFreshClientMetrics ? latestClientReportedMetrics!.realFps : targetFps,
          frameExecutionTimeMs: hasFreshClientMetrics
            ? latestClientReportedMetrics!.frameExecutionTimeMs
            : Number((serverLastMovementProcessingTimeMs + 1.2).toFixed(2)),
          activeShipsCount: Math.max(
            serverLastActiveShipsCount,
            hasFreshClientMetrics ? latestClientReportedMetrics!.activeShipsCount : 0
          ),
          movingShipsCount: Math.max(
            serverLastMovingShipsCount,
            hasFreshClientMetrics ? latestClientReportedMetrics!.movingShipsCount : 0
          ),
          wsMessagesReceivedPerSec: hasFreshClientMetrics
            ? Math.max(latestClientReportedMetrics!.wsMessagesReceivedPerSec, serverWsPacketsPerSec)
            : serverWsRate,
          wsMessagesProcessedPerSec: hasFreshClientMetrics
            ? Math.max(latestClientReportedMetrics!.wsMessagesProcessedPerSec, serverWsPacketsPerSec)
            : serverWsRate,
          communicationLatencyMs: hasFreshClientMetrics
            ? latestClientReportedMetrics!.communicationLatencyMs
            : 4.5,
          messageQueueSize: hasFreshClientMetrics
            ? latestClientReportedMetrics!.messageQueueSize
            : 0,
          movementProcessingTimeMs: hasFreshClientMetrics
            ? Number(
                Math.max(
                  latestClientReportedMetrics!.movementProcessingTimeMs,
                  serverLastMovementProcessingTimeMs
                ).toFixed(2)
              )
            : Number(serverLastMovementProcessingTimeMs.toFixed(2)),
          renderingTimeMs: hasFreshClientMetrics
            ? latestClientReportedMetrics!.renderingTimeMs
            : 0.85,
          updatedAt: nowMs,
        },
        nowMs
      );

      res.json({
        ok: true,
        performanceMonitorEnabled: Boolean(world.performanceMonitorEnabled),
        metrics: combinedMetrics,
        serverSimulationMetrics: {
          tickRateHz: SERVER_SIMULATION_TICK_RATE_HZ,
          activeShipsCount: serverLastActiveShipsCount,
          movingShipsCount: serverLastMovingShipsCount,
          movementProcessingTimeMs: Number(serverLastMovementProcessingTimeMs.toFixed(2)),
          connectedWsClients: clients.size,
        },
      });
    } catch (err) {
      res.status(401).json({
        ok: false,
        error: (err as Error)?.message || 'Acceso denegado.',
      });
    }
  });

  app.get('/api/admin/game-wallet-balances', async (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken = authHeader || tokenHeader;
      if (!verifyAdminSessionToken(DATA_DIR, sessionToken)) {
        res.status(401).json({
          ok: false,
          error: 'Sesión de administrador no válida o expirada.',
        });
        return;
      }
      const requestedNetworkId =
        typeof req.query.networkId === 'string' && req.query.networkId.trim()
          ? req.query.networkId.trim()
          : undefined;
      const snapshot = await querySystemGameWalletBalancesAcrossNetworks({
        dataDir: DATA_DIR,
        walletAddress: systemBlessingPoolWallet.address,
        networkId: requestedNetworkId,
      });
      res.json({
        ok: true,
        ...snapshot,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error:
          (err as Error)?.message ||
          'No se pudieron consultar los saldos de la wallet del juego.',
      });
    }
  });

  // Revela exclusivamente la(s) clave(s) privada(s) de la(s) dirección(es) propia(s) del juego
  // (nunca de ningún usuario o jugador), exigiendo sesión de admin activa + clave de acceso a admin.
  app.post('/api/admin/game-wallets-reveal', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken =
        authHeader || tokenHeader || String(req.body?.sessionToken || '').trim();
      const adminPassword =
        typeof req.body?.adminPassword === 'string'
          ? req.body.adminPassword
          : typeof req.body?.password === 'string'
          ? req.body.password
          : '';

      const result = revealSystemGameWalletsForAdmin({
        dataDir: DATA_DIR,
        sessionToken,
        adminPassword,
      });

      if (!result.ok) {
        res.status(401).json({
          ok: false,
          error:
            result.error ||
            'Clave de acceso a admin incorrecta. No se mostrará la clave privada.',
        });
        return;
      }

      res.json({
        ok: true,
        wallets: result.wallets || [],
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error:
          (err as Error)?.message ||
          'No se pudo verificar la clave de administrador.',
      });
    }
  });

  // ============================================================================
  // ADMIN: CONFIGURACIÓN DIVI MAINNET (Permiso ON/OFF, Precios y Wallet del Juego en DIVI)
  // ============================================================================
  app.get('/api/admin/divi/config', async (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken = authHeader || tokenHeader;
      if (!verifyAdminSessionToken(DATA_DIR, sessionToken)) {
        res.status(401).json({ ok: false, error: 'Sesión de administrador no válida o expirada.' });
        return;
      }
      const diviConfig = diviDbStore.getAdminDiviConfig();
      let gameDiviBalance = {
        confirmedDivi: 0,
        pendingDivi: 0,
        totalDivi: 0,
        blockHeight: 0,
        connected: false,
      };
      try {
        const bal = await diviBalanceService.getAddressBalance(systemDiviGamePoolWallet.address);
        gameDiviBalance = {
          confirmedDivi: bal.confirmedDivi,
          pendingDivi: bal.pendingDivi,
          totalDivi: bal.totalDivi,
          blockHeight: bal.blockHeight,
          connected: bal.connected,
        };
      } catch {
        // Keep default balance when IronDivi RPC is temporarily unreachable
      }
      res.json({
        ok: true,
        diviConfig,
        gameDiviAddress: systemDiviGamePoolWallet.address,
        gameDiviBalance,
        rpcUrl: DIVI_MAINNET_RPC_URL,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: (err as Error)?.message || 'No se pudo consultar la configuración DIVI.',
      });
    }
  });

  app.post('/api/admin/divi/config', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken = authHeader || tokenHeader || String(req.body?.sessionToken || '').trim();
      if (!verifyAdminSessionToken(DATA_DIR, sessionToken)) {
        res.status(401).json({ ok: false, error: 'Sesión de administrador no válida o expirada.' });
        return;
      }
      const body = req.body || {};
      const updated = diviDbStore.updateAdminDiviConfig({
        enabledForUsers:
          typeof body.enabledForUsers === 'boolean'
            ? body.enabledForUsers
            : undefined,
        blocksPerDivi:
          typeof body.blocksPerDivi !== 'undefined' ? Number(body.blocksPerDivi) : undefined,
        diviPerBlock:
          typeof body.diviPerBlock !== 'undefined' ? Number(body.diviPerBlock) : undefined,
        minDiviToBlockSwap:
          typeof body.minDiviToBlockSwap !== 'undefined'
            ? Number(body.minDiviToBlockSwap)
            : undefined,
        minBlockToDiviSwap:
          typeof body.minBlockToDiviSwap !== 'undefined'
            ? Number(body.minBlockToDiviSwap)
            : undefined,
      });
      world.diviWalletEnabledForUsers = Boolean(updated.enabledForUsers);
      saveWorldToDisk(world);
      broadcastStateSnapshot(true);
      res.json({
        ok: true,
        diviConfig: updated,
        gameDiviAddress: systemDiviGamePoolWallet.address,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: (err as Error)?.message || 'No se pudo guardar la configuración DIVI.',
      });
    }
  });

  // ============================================================================
  // WALLET INTERNA DIVI MAINNET NON-CUSTODIAL (Aislamiento Estricto por Sesión de Jugador)
  // ============================================================================
  const authenticateDiviPlayerRequest = (
    req: express.Request,
    res: express.Response,
    rateBucketPrefix: string,
    maxPerMin = 40
  ): { player: PlayerAccount; playerId: string } | null => {
    const authHeader = String(req.headers.authorization || '');
    const session = diviPlayerIsolation.verifySessionToken(authHeader);
    if (!session) {
      res.status(401).json({
        ok: false,
        error: 'Autenticación requerida: inicia sesión nuevamente para usar tu Wallet DIVI.',
      });
      return null;
    }
    const clientSuppliedId =
      typeof req.query.playerId === 'string'
        ? req.query.playerId
        : typeof req.body?.playerId === 'string'
        ? req.body.playerId
        : typeof req.params?.playerId === 'string'
        ? req.params.playerId
        : undefined;
    const isolation = diviPlayerIsolation.assertStrictPlayerOwnership({
      authenticatedPlayerId: session.playerId,
      clientSuppliedPlayerId: clientSuppliedId,
      resourceLabel: 'la Wallet DIVI',
    });
    if (!isolation.allowed) {
      res.status(isolation.statusCode || 403).json({ ok: false, error: isolation.error });
      return null;
    }
    const rl = diviPlayerIsolation.checkRateLimit(
      `${rateBucketPrefix}:${session.playerId}`,
      maxPerMin
    );
    if (!rl.allowed) {
      res.status(rl.statusCode || 429).json({ ok: false, error: rl.error });
      return null;
    }
    const player = world.players[session.playerId];
    if (!player) {
      res.status(404).json({ ok: false, error: 'Cuenta de comandante no encontrada.' });
      return null;
    }
    return { player, playerId: session.playerId };
  };

  app.get('/api/divi/status', async (_req, res) => {
    const diviConfig = diviDbStore.getAdminDiviConfig();
    let blockHeight = 0;
    let connected = false;
    try {
      const info = await diviNetworkProvider.getBlockchainInfo();
      blockHeight = Number(info?.blocks) || 0;
      connected = true;
    } catch {
      connected = false;
    }
    res.json({
      ok: true,
      enabledForUsers: diviConfig.enabledForUsers,
      diviConfig,
      gameDiviAddress: systemDiviGamePoolWallet.address,
      networkName: 'DIVI Mainnet',
      rpcUrl: DIVI_MAINNET_RPC_URL,
      blockHeight,
      connected,
    });
  });

  app.get('/api/divi/wallet', (req, res) => {
    const auth = authenticateDiviPlayerRequest(req, res, 'divi_get_wallet', 60);
    if (!auth) return;
    const diviConfig = diviDbStore.getAdminDiviConfig();
    if (!diviConfig.enabledForUsers) {
      res.status(403).json({
        ok: false,
        error: 'La Wallet DIVI Mainnet está desactivada actualmente por el administrador.',
      });
      return;
    }
    const wallet = diviDbStore.getActiveWalletByPlayerId(auth.playerId);
    res.json({
      ok: true,
      hasWallet: Boolean(wallet),
      wallet: wallet ? DiviGamePlayerIsolation.sanitizeWalletForPlayerResponse(wallet) : null,
      diviConfig,
      gameDiviAddress: systemDiviGamePoolWallet.address,
    });
  });

  app.post('/api/divi/wallet/register', (req, res) => {
    const auth = authenticateDiviPlayerRequest(req, res, 'divi_register_wallet', 15);
    if (!auth) return;
    const diviConfig = diviDbStore.getAdminDiviConfig();
    if (!diviConfig.enabledForUsers) {
      res.status(403).json({
        ok: false,
        error: 'La Wallet DIVI Mainnet está desactivada actualmente por el administrador.',
      });
      return;
    }
    try {
      // Bloquear inmediatamente cualquier envío accidental de clave privada o frase semilla sin cifrar
      DiviGameSecurityManager.assertNoPrivateKeyLeak(req.body);
      const { publicAddress, derivationPath, encryptedWalletData, allowReplace } = req.body || {};
      const registered = diviDbStore.registerOrReplacePlayerWallet({
        playerId: auth.playerId,
        publicAddress: String(publicAddress || '').trim(),
        derivationPath: String(derivationPath || "m/44'/301'/0'/0/0"),
        encryptedWalletData: encryptedWalletData || null,
        allowReplaceExisting: Boolean(allowReplace),
      });
      auth.player.diviPublicAddress = registered.public_address;
      saveWorldToDisk(world);
      res.json({
        ok: true,
        wallet: DiviGamePlayerIsolation.sanitizeWalletForPlayerResponse(registered),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: (err as Error)?.message || 'No se pudo registrar la Wallet DIVI Mainnet.',
      });
    }
  });

  app.get('/api/divi/wallet/balance', async (req, res) => {
    const auth = authenticateDiviPlayerRequest(req, res, 'divi_balance', 40);
    if (!auth) return;
    const diviConfig = diviDbStore.getAdminDiviConfig();
    if (!diviConfig.enabledForUsers) {
      res.status(403).json({
        ok: false,
        error: 'La Wallet DIVI Mainnet está desactivada por el administrador.',
      });
      return;
    }
    const wallet = diviDbStore.getActiveWalletByPlayerId(auth.playerId);
    if (!wallet) {
      res.status(404).json({ ok: false, error: 'Aún no tienes una Wallet DIVI creada.' });
      return;
    }
    const ownerCheck = diviPlayerIsolation.assertStrictPlayerOwnership({
      authenticatedPlayerId: auth.playerId,
      resourceOwnerPlayerId: wallet.player_id,
      resourceLabel: 'el balance de Wallet DIVI',
    });
    if (!ownerCheck.allowed) {
      res.status(ownerCheck.statusCode || 403).json({ ok: false, error: ownerCheck.error });
      return;
    }
    try {
      const balance = await diviBalanceService.getAddressBalance(wallet.public_address);
      res.json({ ok: true, balance });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error:
          (err as Error)?.message ||
          'No se pudo consultar el balance en DIVI Mainnet (IronDivi RPC).',
      });
    }
  });

  app.get('/api/divi/wallet/utxos', async (req, res) => {
    const auth = authenticateDiviPlayerRequest(req, res, 'divi_utxos', 30);
    if (!auth) return;
    const diviConfig = diviDbStore.getAdminDiviConfig();
    if (!diviConfig.enabledForUsers) {
      res.status(403).json({
        ok: false,
        error: 'La Wallet DIVI Mainnet está desactivada por el administrador.',
      });
      return;
    }
    const wallet = diviDbStore.getActiveWalletByPlayerId(auth.playerId);
    if (!wallet) {
      res.status(404).json({ ok: false, error: 'Aún no tienes una Wallet DIVI creada.' });
      return;
    }
    try {
      const utxos = await diviUtxoManager.getSpendableUtxos(wallet.public_address, 1);
      res.json({ ok: true, address: wallet.public_address, utxos });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: (err as Error)?.message || 'No se pudieron consultar los UTXOs en DIVI Mainnet.',
      });
    }
  });

  app.get('/api/divi/wallet/history', async (req, res) => {
    const auth = authenticateDiviPlayerRequest(req, res, 'divi_history', 30);
    if (!auth) return;
    const diviConfig = diviDbStore.getAdminDiviConfig();
    if (!diviConfig.enabledForUsers) {
      res.status(403).json({
        ok: false,
        error: 'La Wallet DIVI Mainnet está desactivada por el administrador.',
      });
      return;
    }
    const wallet = diviDbStore.getActiveWalletByPlayerId(auth.playerId);
    if (!wallet) {
      res.status(404).json({ ok: false, error: 'Aún no tienes una Wallet DIVI creada.' });
      return;
    }
    try {
      const existingTxs = diviDbStore.getTransactionsByPlayerId(auth.playerId);
      const existingDeps = diviDbStore.getDepositsByPlayerId(auth.playerId);
      const [syncedTxs, depositScan] = await Promise.all([
        diviHistoryService.syncAddressHistory({
          playerId: auth.playerId,
          walletId: wallet.id,
          address: wallet.public_address,
          existingTransactions: existingTxs,
        }),
        diviDepositMonitor.scanPlayerDeposits({
          playerId: auth.playerId,
          walletId: wallet.id,
          address: wallet.public_address,
          existingDeposits: existingDeps,
        }),
      ]);
      const savedTxs = diviDbStore.upsertPlayerTransactions(auth.playerId, syncedTxs);
      const savedDeps = diviDbStore.upsertPlayerDeposits(auth.playerId, depositScan.deposits);
      res.json({
        ok: true,
        transactions: savedTxs,
        deposits: savedDeps,
        confirmedDepositsDivi: depositScan.confirmedTotalDivi,
        pendingDepositsDivi: depositScan.pendingTotalDivi,
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error:
          (err as Error)?.message || 'No se pudo sincronizar el historial desde DIVI Mainnet.',
      });
    }
  });

  app.post('/api/divi/wallet/broadcast', async (req, res) => {
    const auth = authenticateDiviPlayerRequest(req, res, 'divi_broadcast', 15);
    if (!auth) return;
    const diviConfig = diviDbStore.getAdminDiviConfig();
    if (!diviConfig.enabledForUsers) {
      res.status(403).json({
        ok: false,
        error: 'La Wallet DIVI Mainnet está desactivada por el administrador.',
      });
      return;
    }
    try {
      DiviGameSecurityManager.assertNoPrivateKeyLeak(req.body);
      const wallet = diviDbStore.getActiveWalletByPlayerId(auth.playerId);
      if (!wallet) {
        res.status(404).json({ ok: false, error: 'Aún no tienes una Wallet DIVI creada.' });
        return;
      }
      const { rawTxHex, recipientAddress, amountDivi, networkFeeDivi, spentOutpoints, transactionType } =
        req.body || {};
      const cleanHex = String(rawTxHex || '').trim().toLowerCase();
      if (!DiviGameTransactionSigner.verifySignedTransactionStructure(cleanHex)) {
        res.status(400).json({ ok: false, error: 'Transacción DIVI firmada con estructura inválida.' });
        return;
      }
      const cleanRecip = String(recipientAddress || '').trim();
      if (!DiviGameAddressManager.isValidDiviMainnetAddress(cleanRecip)) {
        res.status(400).json({ ok: false, error: 'Dirección de destino DIVI Mainnet inválida.' });
        return;
      }

      const txid = await diviNetworkProvider.sendRawTransaction(cleanHex);
      if (Array.isArray(spentOutpoints) && spentOutpoints.length > 0) {
        diviUtxoManager.markUtxosAsSpentInFlight(
          spentOutpoints.filter(
            (u: unknown): u is { txid: string; vout: number } =>
              Boolean(u && typeof (u as { txid?: unknown }).txid === 'string')
          )
        );
      }

      const txRecord = {
        id: `divi-tx-${txid.slice(0, 16)}-${auth.playerId.slice(0, 8)}`,
        player_id: auth.playerId,
        wallet_id: wallet.id,
        txid,
        transaction_type:
          transactionType === 'exchange_buy_block' ? ('exchange_buy_block' as const) : ('send' as const),
        amount: Math.max(0, Number(amountDivi) || 0),
        network_fee: Math.max(0, Number(networkFeeDivi) || 0),
        sender_address: wallet.public_address,
        recipient_address: cleanRecip,
        confirmations: 0,
        transaction_status: 'pending' as const,
        created_at: Date.now(),
      };
      diviDbStore.upsertPlayerTransactions(auth.playerId, [txRecord]);
      res.json({ ok: true, txid, transaction: txRecord });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error:
          (err as Error)?.message ||
          'No se pudo transmitir la transacción a DIVI Mainnet.',
      });
    }
  });

  // EXCHANGE DIVI: Comprar Block pagando con DIVI nativo hacia la dirección interna del juego en DIVI
  app.post('/api/divi/exchange/buy-block', async (req, res) => {
    const auth = authenticateDiviPlayerRequest(req, res, 'divi_exchange_buy', 15);
    if (!auth) return;
    const diviConfig = diviDbStore.getAdminDiviConfig();
    if (!diviConfig.enabledForUsers) {
      res.status(403).json({
        ok: false,
        error: 'El uso de DIVI en el Exchange está desactivado por el administrador.',
      });
      return;
    }
    try {
      DiviGameSecurityManager.assertNoPrivateKeyLeak(req.body);
      const wallet = diviDbStore.getActiveWalletByPlayerId(auth.playerId);
      if (!wallet) {
        res.status(404).json({ ok: false, error: 'Crea primero tu Wallet DIVI interna.' });
        return;
      }
      const cleanTxid = String(req.body?.txid || '').trim().toLowerCase();
      if (!/^[0-9a-f]{64}$/.test(cleanTxid)) {
        res.status(400).json({ ok: false, error: 'TXID de DIVI Mainnet inválido.' });
        return;
      }
      if (diviDbStore.isExchangeTxConsumed(cleanTxid)) {
        res.status(400).json({
          ok: false,
          error: 'Esta transacción DIVI ya fue acreditada anteriormente.',
        });
        return;
      }
      const verified = await diviDepositMonitor.verifyOnChainPaymentToAddress({
        txid: cleanTxid,
        expectedRecipientAddress: systemDiviGamePoolWallet.address,
        minAmountDivi: diviConfig.minDiviToBlockSwap,
        minConfirmations: 1,
      });
      if (!verified.verified) {
        res.status(verified.confirmed === false && verified.amountDivi > 0 ? 202 : 400).json({
          ok: false,
          pendingConfirmation: verified.confirmed === false && verified.amountDivi > 0,
          confirmations: verified.confirmations,
          error:
            verified.error ||
            'No se pudo verificar el depósito DIVI en blockchain todavía.',
        });
        return;
      }

      const blocksCredited = Math.floor(verified.amountDivi * diviConfig.blocksPerDivi);
      if (blocksCredited <= 0) {
        res.status(400).json({ ok: false, error: 'Cantidad de DIVI insuficiente para acreditar Block.' });
        return;
      }

      diviDbStore.markExchangeTxConsumed(cleanTxid);
      const player = auth.player;
      player.blocks = Math.round(player.blocks + blocksCredited);
      player.hasPurchasedBlocksInExchange = true;
      player.diviPurchasedBlocks =
        Math.max(0, Math.floor(player.diviPurchasedBlocks || 0)) + blocksCredited;
      const unlocked = new Set<string>(
        Array.isArray(player.unlockedSellExchangeAssetKeys)
          ? player.unlockedSellExchangeAssetKeys
          : []
      );
      unlocked.add('divi:DIVI');
      player.unlockedSellExchangeAssetKeys = Array.from(unlocked);
      if (player.exchangeSellBlocksLocked) {
        player.exchangeSellBlocksLocked = false;
      }
      sealPlayerAccountResources(player, DATA_DIR);

      diviDbStore.upsertPlayerTransactions(auth.playerId, [
        {
          id: `divi-tx-${cleanTxid.slice(0, 16)}-${auth.playerId.slice(0, 8)}`,
          player_id: auth.playerId,
          wallet_id: wallet.id,
          txid: cleanTxid,
          transaction_type: 'exchange_buy_block',
          amount: verified.amountDivi,
          network_fee: 0,
          sender_address: wallet.public_address,
          recipient_address: systemDiviGamePoolWallet.address,
          confirmations: verified.confirmations,
          transaction_status: 'confirmed',
          created_at: Date.now(),
        },
      ]);

      pushGalaxyMessage({
        recipientId: player.id,
        senderId: 'divi-exchange-vault',
        senderName: 'Exchange DIVI ⇄ Block',
        subject: `Compra DIVI Confirmada: +${blocksCredited.toLocaleString()} Block`,
        body: `Tu envío de ${verified.amountDivi} DIVI en DIVI Mainnet fue confirmado (${verified.confirmations} conf., Tx: ${cleanTxid.slice(0, 18)}...). Se acreditaron +${blocksCredited.toLocaleString()} Block. Nota: para vender Block por otra moneda o token distinto a DIVI, primero deberás comprar Block con esa otra moneda/token.`,
        category: 'system',
        urgent: false,
        read: false,
        alertDismissed: true,
      });

      saveWorldToDisk(world);
      broadcastStateSnapshot(true);
      res.json({
        ok: true,
        txid: cleanTxid,
        diviAmount: verified.amountDivi,
        blocksCredited,
        newBlocksBalance: player.blocks,
        world: buildFullWorldObject(getPlayerZoneId(player), player.id),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error:
          (err as Error)?.message ||
          'No se pudo confirmar la compra de Block con DIVI.',
      });
    }
  });

  // EXCHANGE DIVI: Vender Block recibiendo DIVI nativo desde la wallet interna del juego en DIVI
  app.post('/api/divi/exchange/sell-block', async (req, res) => {
    const auth = authenticateDiviPlayerRequest(req, res, 'divi_exchange_sell', 10);
    if (!auth) return;
    const diviConfig = diviDbStore.getAdminDiviConfig();
    if (!diviConfig.enabledForUsers) {
      res.status(403).json({
        ok: false,
        error: 'El uso de DIVI en el Exchange está desactivado por el administrador.',
      });
      return;
    }
    try {
      const player = auth.player;
      if (player.exchangeSellBlocksLocked) {
        res.status(403).json({
          ok: false,
          error:
            'Tu cuenta obtuvo una Base Gratis: vender Block está deshabilitado hasta que compres Block por primera vez.',
        });
        return;
      }
      const wallet = diviDbStore.getActiveWalletByPlayerId(auth.playerId);
      if (!wallet) {
        res.status(404).json({ ok: false, error: 'Crea primero tu Wallet DIVI interna para recibir DIVI.' });
        return;
      }
      const numBlocks = Math.floor(Number(req.body?.blockAmount));
      if (!Number.isFinite(numBlocks) || numBlocks <= 0) {
        res.status(400).json({ ok: false, error: 'Ingresa una cantidad entera positiva de Block.' });
        return;
      }
      if (numBlocks < diviConfig.minBlockToDiviSwap) {
        res.status(400).json({
          ok: false,
          error: `El mínimo de Block para intercambiar por DIVI es de ${diviConfig.minBlockToDiviSwap.toLocaleString()} Block.`,
        });
        return;
      }
      if (player.blocks < numBlocks) {
        res.status(400).json({
          ok: false,
          error: `Saldo insuficiente de Block (tienes ${Math.floor(player.blocks).toLocaleString()} Block).`,
        });
        return;
      }
      const diviOut = Number((numBlocks * diviConfig.diviPerBlock).toFixed(8));
      if (diviOut < 0.0001) {
        res.status(400).json({ ok: false, error: 'Cantidad de Block demasiado baja para enviar DIVI.' });
        return;
      }

      const payout = await sendDiviFromGamePoolToPlayer({
        dataDir: DATA_DIR,
        recipientAddress: wallet.public_address,
        amountDivi: diviOut,
        network: diviNetworkProvider,
      });

      player.blocks = Math.max(0, Math.round(player.blocks - numBlocks));
      sealPlayerAccountResources(player, DATA_DIR);

      diviDbStore.upsertPlayerTransactions(auth.playerId, [
        {
          id: `divi-tx-${payout.txid.slice(0, 16)}-${auth.playerId.slice(0, 8)}`,
          player_id: auth.playerId,
          wallet_id: wallet.id,
          txid: payout.txid,
          transaction_type: 'exchange_sell_block',
          amount: payout.amountSentDivi,
          network_fee: payout.feeDivi,
          sender_address: payout.fromAddress,
          recipient_address: wallet.public_address,
          confirmations: 0,
          transaction_status: 'pending',
          created_at: Date.now(),
        },
      ]);

      pushGalaxyMessage({
        recipientId: player.id,
        senderId: 'divi-exchange-vault',
        senderName: 'Exchange DIVI ⇄ Block',
        subject: `Retiro DIVI Enviado: +${payout.amountSentDivi} DIVI por ${numBlocks.toLocaleString()} Block`,
        body: `Cambiaste ${numBlocks.toLocaleString()} Block por ${payout.amountSentDivi} DIVI en DIVI Mainnet hacia tu dirección ${wallet.public_address} (Tx: ${payout.txid.slice(0, 18)}...).`,
        category: 'system',
        urgent: false,
        read: false,
        alertDismissed: true,
      });

      saveWorldToDisk(world);
      broadcastStateSnapshot(true);
      res.json({
        ok: true,
        txid: payout.txid,
        diviSent: payout.amountSentDivi,
        networkFeeDivi: payout.feeDivi,
        newBlocksBalance: player.blocks,
        world: buildFullWorldObject(getPlayerZoneId(player), player.id),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error:
          (err as Error)?.message ||
          'No se pudo enviar el pago DIVI desde la wallet interna del juego.',
      });
    }
  });

  // Lista el árbol de carpetas y archivos del juego para seleccionar qué incluir en el backup a la PC
  app.get('/api/admin/backup/tree', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken = authHeader || tokenHeader;
      if (!verifyAdminSessionToken(DATA_DIR, sessionToken)) {
        res.status(401).json({
          ok: false,
          error: 'Sesión de administrador no válida o expirada.',
        });
        return;
      }

      const entries = listGameProjectBackupTree(process.cwd());
      res.json({
        ok: true,
        entries,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error:
          (err as Error)?.message ||
          'No se pudo obtener la lista de carpetas y archivos para el backup.',
      });
    }
  });

  // Descarga los archivos y carpetas seleccionados por el administrador hacia su PC
  app.post('/api/admin/backup/download', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken =
        authHeader || tokenHeader || String(req.body?.sessionToken || '').trim();
      if (!verifyAdminSessionToken(DATA_DIR, sessionToken)) {
        res.status(401).json({
          ok: false,
          error: 'Sesión de administrador no válida o expirada.',
        });
        return;
      }

      const rawSelected = Array.isArray(req.body?.selectedPaths)
        ? req.body.selectedPaths
        : [];
      const selectedPaths = rawSelected
        .filter((p: unknown): p is string => typeof p === 'string')
        .map((p: string) => p.trim())
        .filter(Boolean);

      if (selectedPaths.length === 0) {
        res.status(400).json({
          ok: false,
          error: 'Selecciona al menos una carpeta o archivo para descargar el backup.',
        });
        return;
      }

      const files = readSelectedGameProjectBackupFiles(process.cwd(), selectedPaths);
      if (files.length === 0) {
        res.status(400).json({
          ok: false,
          error: 'No se encontraron archivos válidos dentro de la selección.',
        });
        return;
      }

      const format = req.body?.format === 'tar' ? 'tar' : 'json';
      const folderName =
        typeof req.body?.folderName === 'string' && req.body.folderName.trim()
          ? req.body.folderName.trim()
          : 'bless-galaxy-backup';

      if (format === 'tar') {
        const tarBuffer = buildTarArchiveFromBackupFiles(files, folderName);
        const safeFileName =
          folderName.replace(/[^a-zA-Z0-9._-]/g, '-') || 'bless-galaxy-backup';
        res.setHeader('Content-Type', 'application/x-tar');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${safeFileName}.tar"`
        );
        res.send(tarBuffer);
        return;
      }

      res.json({
        ok: true,
        fileCount: files.length,
        files,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error:
          (err as Error)?.message ||
          'No se pudo preparar la descarga del backup seleccionado.',
      });
    }
  });

  // Permite al administrador enviar o copiar uno o varios archivos y carpetas al juego sustituyendo los existentes
  app.post('/api/admin/files/upload', (req, res) => {
    try {
      const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const tokenHeader = String(req.headers['x-admin-token'] || '').trim();
      const sessionToken =
        authHeader || tokenHeader || String(req.body?.sessionToken || '').trim();
      if (!verifyAdminSessionToken(DATA_DIR, sessionToken)) {
        res.status(401).json({
          ok: false,
          error: 'Sesión de administrador no válida o expirada.',
        });
        return;
      }

      const rawFiles = Array.isArray(req.body?.files) ? req.body.files : [];
      if (rawFiles.length === 0) {
        res.status(400).json({
          ok: false,
          error: 'Selecciona al menos un archivo o carpeta para enviar al juego.',
        });
        return;
      }

      const sanitizedInput = rawFiles
        .filter(
          (item: unknown): item is { relativePath: string; contentBase64: string } =>
            Boolean(
              item &&
                typeof item === 'object' &&
                typeof (item as { relativePath?: unknown }).relativePath === 'string' &&
                typeof (item as { contentBase64?: unknown }).contentBase64 === 'string'
            )
        )
        .map((item: { relativePath: string; contentBase64: string }) => ({
          relativePath: item.relativePath,
          contentBase64: item.contentBase64,
        }));

      if (sanitizedInput.length === 0) {
        res.status(400).json({
          ok: false,
          error: 'No se recibieron archivos válidos para subir.',
        });
        return;
      }

      const targetBaseDir =
        typeof req.body?.targetBaseDir === 'string' ? req.body.targetBaseDir.trim() : '';

      const result = writeUploadedGameProjectFiles(
        process.cwd(),
        sanitizedInput,
        targetBaseDir
      );

      const overwrittenCount = result.overwrittenPaths.length;
      const createdCount = result.createdPaths.length;
      const skippedCount = result.skipped.length;

      res.json({
        ok: true,
        overwrittenCount,
        createdCount,
        skippedCount,
        totalWrittenCount: overwrittenCount + createdCount,
        totalBytesWritten: result.totalBytesWritten,
        overwrittenPaths: result.overwrittenPaths,
        createdPaths: result.createdPaths,
        skipped: result.skipped,
        message: `Actualización completada: ${overwrittenCount} archivo(s) sustituido(s), ${createdCount} nuevo(s)${
          skippedCount > 0 ? `, ${skippedCount} omitido(s)` : ''
        }.`,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error:
          (err as Error)?.message ||
          'No se pudieron copiar los archivos y carpetas seleccionados al juego.',
      });
    }
  });

  app.post('/api/wallet/connect', async (req, res) => {
    const { playerId, walletAddress, rpcUrl } = req.body || {};
    const player = world.players[String(playerId || '')];
    if (!player) {
      res.status(404).json({ error: 'Sesión de comandante no encontrada.' });
      return;
    }
    const isExternalWalletAllowed =
      typeof world.externalWalletEnabled === 'boolean'
        ? world.externalWalletEnabled
        : DEFAULT_EXTERNAL_WALLET_ENABLED;
    if (!isExternalWalletAllowed) {
      res.status(403).json({
        error:
          'El administrador ha desactivado la conexión a MetaMask u otra wallet externa. Utiliza tu dirección interna del juego.',
      });
      return;
    }
    const cleanAddr = String(walletAddress || '').trim();
    if (!isValidEvmAddress(cleanAddr)) {
      res.status(400).json({ error: 'Dirección de wallet EVM no válida.' });
      return;
    }
    if (isWalletAddressUsedByAnotherPlayer(cleanAddr, player.id, world.players, DATA_DIR)) {
      res.status(403).json({
        error: 'Esta dirección de wallet ya pertenece a otro usuario y no puede ser utilizada.',
      });
      return;
    }
    // El jugador selecciona MetaMask / Wallet Externa como su modo activo por defecto
    player.walletMode = 'external';
    sealPlayerAccountResources(player, DATA_DIR, cleanAddr);
    const balances = await queryBlessingWalletOnChainBalances({
      dataDir: DATA_DIR,
      playerId: player.id,
      walletAddress: cleanAddr,
      rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : undefined,
    });
    const inGameCreds = getPlayerInGameWalletCredentials(player, player.id, DATA_DIR);
    savePlayerIndividualDataFile({
      world,
      playerId: player.id,
      dataDir: DATA_DIR,
      activityAction: 'wallet_select_external',
      activityDetails: `Seleccionó y conectó wallet externa ${cleanAddr} como opción por defecto`,
    });
    saveWorldToDisk(world);
    broadcastStateSnapshot(true);
    res.json({
      ok: true,
      walletMode: 'external',
      walletAddress: cleanAddr,
      externalWalletAddress: cleanAddr,
      inGameWalletAddress: inGameCreds?.address || null,
      nativeBlessBalance: balances.nativeBlessBalance,
      wblessBalance: balances.wblessBalance,
      maskedWallet: player.connectedWalletMasked,
      world: buildFullWorldObject(getPlayerZoneId(player), player.id),
    });
  });

  app.post('/api/wallet/create-ingame', async (req, res) => {
    try {
      const { playerId, rpcUrl, preferredWallet } = req.body || {};
      const player = world.players[String(playerId || '')];
      if (!player) {
        res.status(404).json({ error: 'Sesión de comandante no encontrada.' });
        return;
      }

      const created = createOrGetUniquePlayerInGameWallet({
        player,
        allPlayers: world.players,
        dataDir: DATA_DIR,
        preferredWallet:
          preferredWallet && typeof preferredWallet === 'object' ? preferredWallet : null,
      });

      const balances = await queryBlessingWalletOnChainBalances({
        dataDir: DATA_DIR,
        playerId: player.id,
        walletAddress: created.address,
        rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : undefined,
      });
      const externalWalletAddress = getDecryptedPlayerWalletAddress(player, DATA_DIR);

      savePlayerIndividualDataFile({
        world,
        playerId: player.id,
        dataDir: DATA_DIR,
        activityAction: 'wallet_select_ingame',
        activityDetails: `Seleccionó dirección interna permanente ${created.address} como opción por defecto`,
      });
      // Guardado síncrono inmediato para que la dirección interna creada jamás se pierda ante un apagado o reinicio
      saveWorldToDiskSync(world);
      broadcastStateSnapshot(true);
      res.json({
        ok: true,
        walletMode: 'ingame',
        walletAddress: created.address,
        inGameWalletAddress: created.address,
        externalWalletAddress: externalWalletAddress || null,
        privateKey: created.privateKey,
        createdNew: created.createdNew,
        nativeBlessBalance: balances.nativeBlessBalance,
        wblessBalance: balances.wblessBalance,
        maskedWallet: player.connectedWalletMasked,
        world: buildFullWorldObject(getPlayerZoneId(player), player.id),
      });
    } catch (err) {
      res.status(400).json({
        error: (err as Error)?.message || 'No se pudo activar la wallet en el juego.',
      });
    }
  });

  app.post('/api/wallet/select-mode', async (req, res) => {
    try {
      const { playerId, walletMode, walletAddress, rpcUrl, preferredWallet } = req.body || {};
      const player = world.players[String(playerId || '')];
      if (!player) {
        res.status(404).json({ error: 'Sesión de comandante no encontrada.' });
        return;
      }
      if (walletMode !== 'external' && walletMode !== 'ingame') {
        res.status(400).json({ error: 'Modo de wallet no válido.' });
        return;
      }

      if (walletMode === 'ingame') {
        const created = createOrGetUniquePlayerInGameWallet({
          player,
          allPlayers: world.players,
          dataDir: DATA_DIR,
          preferredWallet:
            preferredWallet && typeof preferredWallet === 'object' ? preferredWallet : null,
        });
        const balances = await queryBlessingWalletOnChainBalances({
          dataDir: DATA_DIR,
          playerId: player.id,
          walletAddress: created.address,
          rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : undefined,
        });
        const externalWalletAddress = getDecryptedPlayerWalletAddress(player, DATA_DIR);
        savePlayerIndividualDataFile({
          world,
          playerId: player.id,
          dataDir: DATA_DIR,
          activityAction: 'wallet_select_ingame',
          activityDetails: `Seleccionó su dirección interna permanente ${created.address} por defecto`,
        });
        saveWorldToDiskSync(world);
        broadcastStateSnapshot(true);
        res.json({
          ok: true,
          walletMode: 'ingame',
          walletAddress: created.address,
          inGameWalletAddress: created.address,
          externalWalletAddress: externalWalletAddress || null,
          nativeBlessBalance: balances.nativeBlessBalance,
          wblessBalance: balances.wblessBalance,
          maskedWallet: player.connectedWalletMasked,
          world: buildFullWorldObject(getPlayerZoneId(player), player.id),
        });
        return;
      }

      // Modo 'external'
      const isExternalWalletAllowed =
        typeof world.externalWalletEnabled === 'boolean'
          ? world.externalWalletEnabled
          : DEFAULT_EXTERNAL_WALLET_ENABLED;
      if (!isExternalWalletAllowed) {
        res.status(403).json({
          error:
            'El administrador ha desactivado la conexión a MetaMask u otra wallet externa. Utiliza tu dirección interna del juego.',
        });
        return;
      }
      let targetExternal = getDecryptedPlayerWalletAddress(player, DATA_DIR);
      if (typeof walletAddress === 'string' && isValidEvmAddress(walletAddress.trim())) {
        const candidate = walletAddress.trim();
        if (!isWalletAddressUsedByAnotherPlayer(candidate, player.id, world.players, DATA_DIR)) {
          targetExternal = candidate;
        }
      }
      player.walletMode = 'external';
      sealPlayerAccountResources(player, DATA_DIR, targetExternal);

      let nativeBlessBalance = 0;
      let wblessBalance = 0;
      if (targetExternal && isValidEvmAddress(targetExternal)) {
        const balances = await queryBlessingWalletOnChainBalances({
          dataDir: DATA_DIR,
          playerId: player.id,
          walletAddress: targetExternal,
          rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : undefined,
        });
        nativeBlessBalance = balances.nativeBlessBalance;
        wblessBalance = balances.wblessBalance;
      }
      const inGameCreds = getPlayerInGameWalletCredentials(player, player.id, DATA_DIR);
      savePlayerIndividualDataFile({
        world,
        playerId: player.id,
        dataDir: DATA_DIR,
        activityAction: 'wallet_select_external',
        activityDetails: `Seleccionó MetaMask / wallet externa ${targetExternal || ''} por defecto`,
      });
      saveWorldToDisk(world);
      broadcastStateSnapshot(true);
      res.json({
        ok: true,
        walletMode: 'external',
        walletAddress: targetExternal || null,
        inGameWalletAddress: inGameCreds?.address || null,
        externalWalletAddress: targetExternal || null,
        nativeBlessBalance,
        wblessBalance,
        maskedWallet: player.connectedWalletMasked,
        world: buildFullWorldObject(getPlayerZoneId(player), player.id),
      });
    } catch (err) {
      res.status(400).json({
        error: (err as Error)?.message || 'No se pudo cambiar el modo de wallet.',
      });
    }
  });

  app.post('/api/wallet/reveal-private-key', (req, res) => {
    const { playerId, requesterPlayerId } = req.body || {};
    const targetPlayerId = String(playerId || '');
    const callerId = typeof requesterPlayerId === 'string' ? requesterPlayerId : targetPlayerId;
    if (!targetPlayerId || callerId !== targetPlayerId) {
      res.status(403).json({
        error: 'Acceso denegado: ningún otro usuario puede acceder a esta dirección ni a su clave privada.',
      });
      return;
    }
    const player = world.players[targetPlayerId];
    if (!player) {
      res.status(404).json({ error: 'Comandante no encontrado.' });
      return;
    }
    const creds = getPlayerInGameWalletCredentials(player, targetPlayerId, DATA_DIR);
    if (!creds) {
      res.status(404).json({
        error: 'No tienes una wallet creada en el juego o no tienes permiso para accederla.',
      });
      return;
    }
    res.json({
      ok: true,
      walletAddress: creds.address,
      privateKey: creds.privateKey,
    });
  });

  app.post('/api/wallet/ingame-status', async (req, res) => {
    try {
      const {
        playerId,
        rpcUrl,
        networkId,
        tokenId,
        clientObservedNativeBless,
        clientObservedWbless,
        walletAddressOverride,
        walletModeOverride,
      } = req.body || {};
      const player = world.players[String(playerId || '')];
      if (!player) {
        res.status(404).json({ error: 'Comandante no encontrado.' });
        return;
      }
      let creds = getPlayerInGameWalletCredentials(player, player.id, DATA_DIR);
      if (!creds && (player.walletMode === 'ingame' || player.encryptedInGameWalletVault)) {
        const recovered = createOrGetUniquePlayerInGameWallet({
          player,
          allPlayers: world.players,
          dataDir: DATA_DIR,
        });
        creds = { address: recovered.address, privateKey: recovered.privateKey };
      }
      const boundExternalAddr = getDecryptedPlayerWalletAddress(player, DATA_DIR);

      const effectiveMode: 'external' | 'ingame' =
        walletModeOverride === 'external' || walletModeOverride === 'ingame'
          ? walletModeOverride
          : player.walletMode === 'external'
          ? 'external'
          : player.walletMode === 'ingame'
          ? 'ingame'
          : creds
          ? 'ingame'
          : 'external';

      const targetAddr =
        typeof walletAddressOverride === 'string' && isValidEvmAddress(walletAddressOverride)
          ? walletAddressOverride.trim()
          : effectiveMode === 'ingame'
          ? creds?.address || boundExternalAddr
          : boundExternalAddr || creds?.address;

      if (!targetAddr || !isValidEvmAddress(targetAddr)) {
        res.status(400).json({ error: 'El usuario no tiene una dirección de wallet activa.' });
        return;
      }

      const activeBc = getPublicActiveBlockchainConfig(DATA_DIR, {
        networkId: typeof networkId === 'string' ? networkId : undefined,
        tokenId: typeof tokenId === 'string' ? tokenId : undefined,
      });

      const balances = await queryBlessingWalletOnChainBalances({
        dataDir: DATA_DIR,
        playerId: player.id,
        walletAddress: targetAddr,
        rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
        networkId: activeBc.activeNetworkId,
        tokenId: activeBc.activeTokenId,
        clientObservedNativeBless:
          typeof clientObservedNativeBless === 'number' ? clientObservedNativeBless : undefined,
        clientObservedWbless:
          typeof clientObservedWbless === 'number' ? clientObservedWbless : undefined,
      });

      savePlayerIndividualDataFile({
        world,
        playerId: player.id,
        dataDir: DATA_DIR,
      });

      const swapCheck = canExecuteExchangeSwap({
        walletMode: effectiveMode,
        externalWalletEnabled: activeBc.externalWalletEnabled,
        isValidAmount: true,
        nativeBlessBalance: balances.nativeBlessBalance,
        wblessBalance: balances.wblessBalance,
        hasExternalWalletConnected: effectiveMode === 'external' && Boolean(boundExternalAddr || targetAddr),
        useNativeCurrencyOnly: activeBc.useNativeCurrencyOnly,
        currencySymbol: activeBc.currencySymbol,
        tokenSymbol: activeBc.tokenSymbol,
      });

      res.json({
        ok: true,
        walletMode: effectiveMode,
        walletAddress: targetAddr,
        inGameWalletAddress: creds?.address || null,
        externalWalletAddress: boundExternalAddr || null,
        nativeBlessBalance: balances.nativeBlessBalance,
        wblessBalance: balances.wblessBalance,
        syncedFromRpc: balances.syncedFromRpc,
        hasNativeDeposit: swapCheck.hasNativeDeposit,
        hasWblessDeposit: swapCheck.hasWblessDeposit,
        hasBothRequiredDeposits: swapCheck.hasBothRequiredDeposits,
        blockchainConfig: activeBc,
      });
    } catch (err) {
      res.status(500).json({
        error: (err as Error)?.message || 'Error al verificar saldos de la wallet en el juego.',
      });
    }
  });

  app.post('/api/exchange/ingame-swap', async (req, res) => {
    try {
      const {
        playerId,
        direction,
        amount,
        rpcUrl,
        networkId,
        tokenId,
        clientObservedNativeBless,
        clientObservedWbless,
        clientConfirmedTxHash,
        clientActualFeeBless,
        clientPostTxNativeBless,
        clientPostTxWbless,
        isMainMenuWaitlistExchange,
      } = req.body || {};
      const player = world.players[String(playerId || '')];
      if (!player) {
        res.status(404).json({ error: 'Comandante no encontrado.' });
        return;
      }
      const creds = getPlayerInGameWalletCredentials(player, player.id, DATA_DIR);
      if (!creds) {
        res.status(403).json({
          error: 'No se pudo verificar la propiedad exclusiva de tu wallet en el juego.',
        });
        return;
      }
      // Asegurar que la dirección interna quede como seleccionada por defecto al operar con ella
      player.walletMode = 'ingame';

      const hasConfirmedClientTx =
        typeof clientConfirmedTxHash === 'string' &&
        /^0x[0-9a-fA-F]{64}$/.test(clientConfirmedTxHash.trim());

      const activeBc = getPublicActiveBlockchainConfig(DATA_DIR, {
        networkId: typeof networkId === 'string' ? networkId : undefined,
        tokenId: typeof tokenId === 'string' ? tokenId : undefined,
        strictRequested: true,
      });
      if (!activeBc.hasEnabledExchangeOptions || !activeBc.selectionAllowed) {
        res.status(400).json({
          error:
            activeBc.selectionError ||
            'La red blockchain o el token seleccionado no está habilitado por el administrador.',
        });
        return;
      }
      const exchangeAssetSymbol = activeBc.useNativeCurrencyOnly
        ? activeBc.currencySymbol
        : activeBc.tokenSymbol;

      if (direction === 'block_to_wbless' && player.exchangeSellBlocksLocked) {
        res.status(403).json({
          error:
            'Tu cuenta obtuvo una Base Gratis: vender Block en el Exchange está deshabilitado hasta que compres Block por primera vez. Al comprar Block se habilitará para siempre.',
        });
        return;
      }

      if (hasConfirmedClientTx) {
        const cleanTx = clientConfirmedTxHash.trim();
        const existingLedger = loadEncryptedSwapLedger(DATA_DIR);
        if (existingLedger.some((item) => item.txHash.toLowerCase() === cleanTx.toLowerCase())) {
          res.status(400).json({ error: 'Esta transacción ya fue acreditada anteriormente.' });
          return;
        }
      } else {
        // Solo validar contra la consulta de saldo ANTES de que la transacción se haya ejecutado en la red
        const balances = await queryBlessingWalletOnChainBalances({
          dataDir: DATA_DIR,
          playerId: player.id,
          walletAddress: creds.address,
          rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
          networkId: activeBc.activeNetworkId,
          tokenId: activeBc.activeTokenId,
          clientObservedNativeBless:
            typeof clientObservedNativeBless === 'number' ? clientObservedNativeBless : undefined,
          clientObservedWbless:
            typeof clientObservedWbless === 'number' ? clientObservedWbless : undefined,
        });

        const swapEligibility = canExecuteExchangeSwap({
          walletMode: 'ingame',
          isValidAmount: Number(amount) > 0,
          nativeBlessBalance: balances.nativeBlessBalance,
          wblessBalance: balances.wblessBalance,
          direction: direction === 'block_to_wbless' ? 'block_to_wbless' : 'wbless_to_block',
          inputAmount: Number(amount),
          playerBlocks: player.blocks,
          useNativeCurrencyOnly: activeBc.useNativeCurrencyOnly,
          currencySymbol: activeBc.currencySymbol,
          tokenSymbol: activeBc.tokenSymbol,
          minBlockToTokenSwap:
            isMainMenuWaitlistExchange && direction === 'block_to_wbless'
              ? 1
              : activeBc.minBlockToTokenSwap,
          minTokenToBlockSwap: activeBc.minTokenToBlockSwap,
          exchangeSellBlocksLocked: Boolean(player.exchangeSellBlocksLocked),
        });

        if (!swapEligibility.allowed) {
          res.status(400).json({
            error:
              swapEligibility.reason ||
              'Saldo insuficiente en tu dirección interna para realizar el intercambio.',
          });
          return;
        }
      }

      if (direction === 'wbless_to_block') {
        const numWbless = Number(amount);
        if (!Number.isFinite(numWbless) || numWbless <= 0) {
          res.status(400).json({ error: `Cantidad de ${exchangeAssetSymbol} no válida.` });
          return;
        }
        if (numWbless < activeBc.minTokenToBlockSwap) {
          res.status(400).json({
            error: `El mínimo de ${exchangeAssetSymbol} para intercambiar por Block es de ${activeBc.minTokenToBlockSwap} ${exchangeAssetSymbol}.`,
          });
          return;
        }
        const blocksCredited = calculateBlocksFromTokenBuy(numWbless, activeBc.blocksPerToken);
        if (blocksCredited <= 0) {
          res.status(400).json({
            error: `Cantidad de ${exchangeAssetSymbol} insuficiente para comprar Block.`,
          });
          return;
        }

        const txResult = await signAndExecuteInGameWalletTransaction({
          dataDir: DATA_DIR,
          player,
          direction: 'wbless_to_block',
          wblessAmount: numWbless,
          rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
          networkId: activeBc.activeNetworkId,
          tokenId: activeBc.activeTokenId,
          clientObservedNativeBless:
            typeof clientObservedNativeBless === 'number' ? clientObservedNativeBless : undefined,
          clientObservedWbless:
            typeof clientObservedWbless === 'number' ? clientObservedWbless : undefined,
          clientConfirmedTxHash:
            typeof clientConfirmedTxHash === 'string' ? clientConfirmedTxHash : undefined,
          clientActualFeeBless:
            typeof clientActualFeeBless === 'number' ? clientActualFeeBless : undefined,
          clientPostTxNativeBless:
            typeof clientPostTxNativeBless === 'number' ? clientPostTxNativeBless : undefined,
          clientPostTxWbless:
            typeof clientPostTxWbless === 'number' ? clientPostTxWbless : undefined,
        });

        player.blocks = Math.round(player.blocks + blocksCredited);
        player.hasPurchasedBlocksInExchange = true;
        const boughtAssetKey = buildExchangeAssetSellLockKey({
          networkId: activeBc.activeNetworkId,
          tokenId: activeBc.activeTokenId,
          useNativeCurrencyOnly: activeBc.useNativeCurrencyOnly,
        });
        const unlockedKeys = new Set<string>(
          Array.isArray(player.unlockedSellExchangeAssetKeys)
            ? player.unlockedSellExchangeAssetKeys
            : []
        );
        unlockedKeys.add(boughtAssetKey);
        player.unlockedSellExchangeAssetKeys = Array.from(unlockedKeys);
        if (player.exchangeSellBlocksLocked) {
          player.exchangeSellBlocksLocked = false;
        }
        if (isMainMenuWaitlistExchange) {
          const buyRate =
            Number((blocksCredited / numWbless).toFixed(4)) || activeBc.blocksPerToken;
          player.mainMenuPurchasedBlocks =
            Math.max(0, Math.floor(player.mainMenuPurchasedBlocks || 0)) + blocksCredited;
          player.mainMenuPurchaseRateBlocksPerToken = buyRate;
        }
        sealPlayerAccountResources(player, DATA_DIR);

        appendEncryptedSwapLedger(DATA_DIR, {
          txHash: txResult.txHash,
          playerId: player.id,
          direction: 'wbless_to_block',
          wblessAmount: numWbless,
          blockAmount: blocksCredited,
          walletAddress: creds.address,
          timestamp: Date.now(),
        });

        pushGalaxyMessage({
          recipientId: player.id,
          senderId: 'bless-exchange-vault',
          senderName: `Exchange ${exchangeAssetSymbol} ⇄ Block`,
          subject: `Compra Confirmada (Wallet del Juego): +${blocksCredited.toLocaleString()} Block`,
          body: `En ${activeBc.networkName}, desde tu wallet única del juego (${creds.address.slice(0, 8)}...) enviaste ${numWbless} ${exchangeAssetSymbol} pagando el fee en ${activeBc.currencySymbol} (Tx: ${txResult.txHash.slice(0, 18)}...) y recibiste +${blocksCredited.toLocaleString()} Block.`,
          category: 'system',
          urgent: false,
          read: false,
          alertDismissed: true,
        });

        savePlayerIndividualDataFile({
          world,
          playerId: player.id,
          dataDir: DATA_DIR,
          activityAction: 'ingame_swap_buy_block',
          activityDetails: `Intercambió ${numWbless} ${exchangeAssetSymbol} (${activeBc.networkName}) por +${blocksCredited} Block (Tx: ${txResult.txHash})`,
        });
        saveWorldToDisk(world);
        broadcastStateSnapshot(true);
        res.json({
          ok: true,
          txHash: txResult.txHash,
          blocksCredited,
          tokenSymbol: exchangeAssetSymbol,
          networkName: activeBc.networkName,
          newBlocksBalance: player.blocks,
          nativeBlessBalance: txResult.updatedNativeBlessBalance,
          wblessBalance: txResult.updatedWblessBalance,
          world: buildFullWorldObject(getPlayerZoneId(player), player.id),
        });
        return;
      }

      if (direction === 'block_to_wbless') {
        const targetAssetKey = buildExchangeAssetSellLockKey({
          networkId: activeBc.activeNetworkId,
          tokenId: activeBc.activeTokenId,
          useNativeCurrencyOnly: activeBc.useNativeCurrencyOnly,
        });
        const crossAssetSellCheck = canPlayerSellBlocksIntoTargetAsset({
          playerBlocks: player.blocks,
          requestedSellBlocks: Math.floor(Number(amount) || 0),
          diviPurchasedBlocks: player.diviPurchasedBlocks,
          unlockedSellExchangeAssetKeys: player.unlockedSellExchangeAssetKeys,
          targetAssetKey,
          targetAssetSymbol: exchangeAssetSymbol,
        });
        if (!crossAssetSellCheck.allowed) {
          res.status(403).json({ error: crossAssetSellCheck.reason });
          return;
        }
        const numBlocks = Math.floor(Number(amount));
        if (!Number.isFinite(numBlocks) || numBlocks <= 0) {
          res.status(400).json({ error: 'Ingresa una cantidad entera positiva de Block.' });
          return;
        }

        let wblessOut = 0;
        let nextMainMenuEligibleBlocks: number | null = null;

        if (isMainMenuWaitlistExchange) {
          const samePriceRefund = calculateMainMenuSamePriceTokenRefund({
            requestedBlocksToExchange: numBlocks,
            playerAvailableBlocks: player.blocks,
            mainMenuPurchasedBlocks: player.mainMenuPurchasedBlocks || 0,
            purchaseRateBlocksPerToken:
              player.mainMenuPurchaseRateBlocksPerToken || activeBc.blocksPerToken,
          });
          if (!samePriceRefund.allowed) {
            res.status(400).json({
              error:
                samePriceRefund.reason ||
                'No se pudo procesar la devolución al mismo precio en el Menú Principal.',
            });
            return;
          }
          wblessOut = samePriceRefund.tokenToReceive;
          nextMainMenuEligibleBlocks = samePriceRefund.remainingEligibleBlocks;
        } else {
          if (numBlocks < activeBc.minBlockToTokenSwap) {
            res.status(400).json({
              error: `El mínimo de Block para intercambiar por ${exchangeAssetSymbol} es de ${activeBc.minBlockToTokenSwap.toLocaleString()} Block.`,
            });
            return;
          }
          if (player.blocks < numBlocks) {
            res.status(400).json({
              error: `Saldo insuficiente de Block (tienes ${Math.floor(player.blocks)} Block).`,
            });
            return;
          }
          wblessOut = calculateTokenFromBlockSell(numBlocks, activeBc.tokensPerBlock);
        }

        if (wblessOut <= 0) {
          res.status(400).json({ error: 'Cantidad de Block demasiado baja para el swap.' });
          return;
        }

        // Firma y paga el fee de red con la moneda nativa de la red elegida y recibe el token del fondo común
        const txResult = await signAndExecuteInGameWalletTransaction({
          dataDir: DATA_DIR,
          player,
          direction: 'block_to_wbless',
          wblessAmount: wblessOut,
          rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
          networkId: activeBc.activeNetworkId,
          tokenId: activeBc.activeTokenId,
          clientObservedNativeBless:
            typeof clientObservedNativeBless === 'number' ? clientObservedNativeBless : undefined,
          clientObservedWbless:
            typeof clientObservedWbless === 'number' ? clientObservedWbless : undefined,
          clientConfirmedTxHash:
            typeof clientConfirmedTxHash === 'string' ? clientConfirmedTxHash : undefined,
          clientActualFeeBless:
            typeof clientActualFeeBless === 'number' ? clientActualFeeBless : undefined,
          clientPostTxNativeBless:
            typeof clientPostTxNativeBless === 'number' ? clientPostTxNativeBless : undefined,
          clientPostTxWbless:
            typeof clientPostTxWbless === 'number' ? clientPostTxWbless : undefined,
        });

        const transferResult = await sendWblessFromCommonPoolToPlayer({
          dataDir: DATA_DIR,
          recipientAddress: creds.address,
          wblessAmount: wblessOut,
          rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
          networkId: activeBc.activeNetworkId,
          tokenId: activeBc.activeTokenId,
        });

        // Actualizar saldo tras la transferencia desde el fondo común
        const finalBalances = await queryBlessingWalletOnChainBalances({
          dataDir: DATA_DIR,
          playerId: player.id,
          walletAddress: creds.address,
          rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
          networkId: activeBc.activeNetworkId,
          tokenId: activeBc.activeTokenId,
          clientObservedNativeBless: txResult.updatedNativeBlessBalance,
          clientObservedWbless: txResult.updatedWblessBalance,
        });

        player.blocks = Math.max(0, Math.round(player.blocks - numBlocks));
        if (nextMainMenuEligibleBlocks !== null) {
          player.mainMenuPurchasedBlocks = nextMainMenuEligibleBlocks;
        }
        sealPlayerAccountResources(player, DATA_DIR);

        appendEncryptedSwapLedger(DATA_DIR, {
          txHash: txResult.txHash,
          playerId: player.id,
          direction: 'block_to_wbless',
          wblessAmount: wblessOut,
          blockAmount: numBlocks,
          walletAddress: creds.address,
          settlementTxHash: transferResult.txHash,
          timestamp: Date.now(),
        });

        pushGalaxyMessage({
          recipientId: player.id,
          senderId: 'bless-exchange-vault',
          senderName: `Exchange ${exchangeAssetSymbol} ⇄ Block`,
          subject: `Retiro ${exchangeAssetSymbol} Enviado a tu Wallet del Juego: +${wblessOut} ${exchangeAssetSymbol}`,
          body: `En ${activeBc.networkName}, cambiaste ${numBlocks.toLocaleString()} Block por +${wblessOut} ${exchangeAssetSymbol} pagando el fee en ${activeBc.currencySymbol} desde tu wallet del juego ${creds.address} (Tx: ${transferResult.txHash.slice(0, 18)}...).`,
          category: 'system',
          urgent: false,
          read: false,
          alertDismissed: true,
        });

        savePlayerIndividualDataFile({
          world,
          playerId: player.id,
          dataDir: DATA_DIR,
          activityAction: 'ingame_swap_sell_block',
          activityDetails: `Intercambió ${numBlocks} Block por +${wblessOut} ${exchangeAssetSymbol} (${activeBc.networkName}) (Tx: ${transferResult.txHash})`,
        });
        saveWorldToDisk(world);
        broadcastStateSnapshot(true);
        res.json({
          ok: true,
          txHash: transferResult.txHash || txResult.txHash,
          wblessSent: wblessOut,
          tokenSymbol: exchangeAssetSymbol,
          networkName: activeBc.networkName,
          newBlocksBalance: player.blocks,
          nativeBlessBalance: finalBalances.nativeBlessBalance,
          wblessBalance: finalBalances.wblessBalance,
          world: buildFullWorldObject(getPlayerZoneId(player), player.id),
        });
        return;
      }

      res.status(400).json({ error: 'Dirección de swap inválida.' });
    } catch (err) {
      res.status(400).json({
        error:
          (err as Error)?.message || 'Error al ejecutar el intercambio con tu wallet del juego.',
      });
    }
  });

  app.post('/api/wallet/ingame-withdraw', async (req, res) => {
    try {
      const {
        playerId,
        requesterPlayerId,
        asset,
        amount,
        destinationAddress,
        rpcUrl,
        networkId,
        tokenId,
        clientObservedNativeBless,
        clientObservedWbless,
        clientConfirmedTxHash,
        clientActualFeeBless,
        clientPostTxNativeBless,
        clientPostTxWbless,
      } = req.body || {};
      const targetPlayerId = String(playerId || '');
      const callerId = typeof requesterPlayerId === 'string' ? requesterPlayerId : targetPlayerId;
      if (!targetPlayerId || callerId !== targetPlayerId) {
        res.status(403).json({
          error:
            'Acceso denegado: solamente puedes retirar desde tu propia dirección creada en el juego.',
        });
        return;
      }
      const player = world.players[targetPlayerId];
      if (!player) {
        res.status(404).json({ error: 'Comandante no encontrado.' });
        return;
      }
      if (!player.encryptedInGameWalletVault && player.walletMode !== 'ingame') {
        res.status(400).json({
          error:
            'Solamente puedes retirar desde tu propia dirección creada en el juego, si está creada.',
        });
        return;
      }

      const normalizedAsset = asset === 'WBLESS' ? 'WBLESS' : 'BLESS';
      const withdrawResult = await withdrawFromPlayerInGameWallet({
        dataDir: DATA_DIR,
        player,
        requestingPlayerId: callerId,
        asset: normalizedAsset,
        amount: Number(amount),
        destinationAddress: String(destinationAddress || ''),
        rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : undefined,
        networkId: typeof networkId === 'string' ? networkId : undefined,
        tokenId: typeof tokenId === 'string' ? tokenId : undefined,
        clientObservedNativeBless:
          typeof clientObservedNativeBless === 'number' ? clientObservedNativeBless : undefined,
        clientObservedWbless:
          typeof clientObservedWbless === 'number' ? clientObservedWbless : undefined,
        clientConfirmedTxHash:
          typeof clientConfirmedTxHash === 'string' ? clientConfirmedTxHash : undefined,
        clientActualFeeBless:
          typeof clientActualFeeBless === 'number' ? clientActualFeeBless : undefined,
        clientPostTxNativeBless:
          typeof clientPostTxNativeBless === 'number' ? clientPostTxNativeBless : undefined,
        clientPostTxWbless:
          typeof clientPostTxWbless === 'number' ? clientPostTxWbless : undefined,
      });

      pushGalaxyMessage({
        recipientId: player.id,
        senderId: 'bless-exchange-vault',
        senderName: 'Wallet del Juego · Retiro',
        subject: `Retiro Confirmado: -${withdrawResult.amountSent} ${withdrawResult.asset}`,
        body: `Retiraste ${withdrawResult.amountSent} ${withdrawResult.asset} desde tu dirección creada en el juego (${withdrawResult.fromAddress.slice(0, 8)}...) hacia ${withdrawResult.destinationAddress} (Tx: ${withdrawResult.txHash.slice(0, 18)}...).`,
        category: 'system',
        urgent: false,
        read: false,
        alertDismissed: true,
      });

      savePlayerIndividualDataFile({
        world,
        playerId: player.id,
        dataDir: DATA_DIR,
        activityAction: 'ingame_wallet_withdraw',
        activityDetails: `Retiró ${withdrawResult.amountSent} ${withdrawResult.asset} hacia ${withdrawResult.destinationAddress} (Tx: ${withdrawResult.txHash})`,
      });
      saveWorldToDisk(world);
      broadcastStateSnapshot(true);
      res.json({
        ok: true,
        txHash: withdrawResult.txHash,
        asset: withdrawResult.asset,
        amountSent: withdrawResult.amountSent,
        networkFeeBless: withdrawResult.networkFeeBless,
        confirmedOnNetwork: withdrawResult.confirmedOnNetwork,
        fromAddress: withdrawResult.fromAddress,
        destinationAddress: withdrawResult.destinationAddress,
        nativeBlessBalance: withdrawResult.updatedNativeBlessBalance,
        wblessBalance: withdrawResult.updatedWblessBalance,
        world: buildFullWorldObject(getPlayerZoneId(player), player.id),
      });
    } catch (err) {
      res.status(400).json({
        error:
          (err as Error)?.message ||
          'No se pudo procesar el retiro desde tu dirección creada en el juego.',
      });
    }
  });

  app.post('/api/exchange/confirm-buy', async (req, res) => {
    try {
      const {
        playerId,
        walletAddress,
        wblessAmount,
        txHash,
        rpcUrl,
        networkId,
        tokenId,
        isMainMenuWaitlistExchange,
      } = req.body || {};
      const player = world.players[String(playerId || '')];
      if (!player) {
        res.status(404).json({ error: 'Comandante no encontrado.' });
        return;
      }
      const isExternalWalletAllowed =
        typeof world.externalWalletEnabled === 'boolean'
          ? world.externalWalletEnabled
          : DEFAULT_EXTERNAL_WALLET_ENABLED;
      if (!isExternalWalletAllowed) {
        res.status(403).json({
          error:
            'El administrador ha desactivado la conexión a MetaMask u otra wallet externa. Utiliza tu dirección interna del juego.',
        });
        return;
      }
      const cleanAddr = String(walletAddress || '').trim();
      if (!isValidEvmAddress(cleanAddr)) {
        res.status(400).json({ error: 'Debes conectar tu wallet MetaMask antes de comprar Block.' });
        return;
      }
      const activeBc = getPublicActiveBlockchainConfig(DATA_DIR, {
        networkId: typeof networkId === 'string' ? networkId : undefined,
        tokenId: typeof tokenId === 'string' ? tokenId : undefined,
        strictRequested: true,
      });
      if (!activeBc.hasEnabledExchangeOptions || !activeBc.selectionAllowed) {
        res.status(400).json({
          error:
            activeBc.selectionError ||
            'La red blockchain o el token seleccionado no está habilitado por el administrador.',
        });
        return;
      }
      const exchangeAssetSymbol = activeBc.useNativeCurrencyOnly
        ? activeBc.currencySymbol
        : activeBc.tokenSymbol;
      const numWbless = Number(wblessAmount);
      if (!Number.isFinite(numWbless) || numWbless <= 0) {
        res.status(400).json({ error: `Cantidad de ${exchangeAssetSymbol} no válida.` });
        return;
      }
      if (numWbless < activeBc.minTokenToBlockSwap) {
        res.status(400).json({
          error: `El mínimo de ${exchangeAssetSymbol} para intercambiar por Block es de ${activeBc.minTokenToBlockSwap} ${exchangeAssetSymbol}.`,
        });
        return;
      }
      const cleanTxHash = String(txHash || '').trim();
      if (!cleanTxHash || cleanTxHash.length < 10) {
        res.status(400).json({ error: 'Hash de transacción de compra no válido.' });
        return;
      }
      const ledger = loadEncryptedSwapLedger(DATA_DIR);
      if (ledger.some((item) => item.txHash.toLowerCase() === cleanTxHash.toLowerCase())) {
        res.status(400).json({ error: 'Esta transacción ya fue acreditada anteriormente.' });
        return;
      }

      const blocksCredited = calculateBlocksFromTokenBuy(numWbless, activeBc.blocksPerToken);
      if (blocksCredited <= 0) {
        res.status(400).json({
          error: `La cantidad de ${exchangeAssetSymbol} es insuficiente para generar Block.`,
        });
        return;
      }

      // Esperar y verificar que la red confirme la transacción antes de acreditar los Block
      await verifyAndConfirmBlessingTransactionOnChain({
        txHash: cleanTxHash,
        rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
        chainId: activeBc.chainId,
        networkName: activeBc.networkName,
      });

      player.blocks = Math.round(player.blocks + blocksCredited);
      player.hasPurchasedBlocksInExchange = true;
      const boughtAssetKey = buildExchangeAssetSellLockKey({
        networkId: activeBc.activeNetworkId,
        tokenId: activeBc.activeTokenId,
        useNativeCurrencyOnly: activeBc.useNativeCurrencyOnly,
      });
      const unlockedKeys = new Set<string>(
        Array.isArray(player.unlockedSellExchangeAssetKeys)
          ? player.unlockedSellExchangeAssetKeys
          : []
      );
      unlockedKeys.add(boughtAssetKey);
      player.unlockedSellExchangeAssetKeys = Array.from(unlockedKeys);
      if (player.exchangeSellBlocksLocked) {
        player.exchangeSellBlocksLocked = false;
      }
      if (isMainMenuWaitlistExchange) {
        const buyRate = Number((blocksCredited / numWbless).toFixed(4)) || activeBc.blocksPerToken;
        player.mainMenuPurchasedBlocks =
          Math.max(0, Math.floor(player.mainMenuPurchasedBlocks || 0)) + blocksCredited;
        player.mainMenuPurchaseRateBlocksPerToken = buyRate;
      }
      sealPlayerAccountResources(player, DATA_DIR, cleanAddr);
      appendEncryptedSwapLedger(DATA_DIR, {
        txHash: cleanTxHash,
        playerId: player.id,
        direction: 'wbless_to_block',
        wblessAmount: numWbless,
        blockAmount: blocksCredited,
        walletAddress: cleanAddr,
        timestamp: Date.now(),
      });

      // Consultar el saldo verdadero actualizado según la dirección del jugador
      const updatedBalances = await queryBlessingWalletOnChainBalances({
        dataDir: DATA_DIR,
        playerId: player.id,
        walletAddress: cleanAddr,
        rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
        networkId: activeBc.activeNetworkId,
        tokenId: activeBc.activeTokenId,
      });

      pushGalaxyMessage({
        recipientId: player.id,
        senderId: 'bless-exchange-vault',
        senderName: `Exchange ${exchangeAssetSymbol} ⇄ Block`,
        subject: `Compra Confirmada: +${blocksCredited.toLocaleString()} Block por ${numWbless} ${exchangeAssetSymbol}`,
        body: `Tu envío de ${numWbless} ${exchangeAssetSymbol} en la red ${activeBc.networkName} fue confirmado (Tx: ${cleanTxHash.slice(0, 18)}...). Se acreditaron +${blocksCredited.toLocaleString()} Block en tu cuenta encriptada.`,
        category: 'system',
        urgent: false,
        read: false,
        alertDismissed: true,
      });

      saveWorldToDisk(world);
      broadcastStateSnapshot(true);
      res.json({
        ok: true,
        confirmedOnNetwork: true,
        blocksCredited,
        tokenSymbol: exchangeAssetSymbol,
        networkName: activeBc.networkName,
        newBlocksBalance: player.blocks,
        nativeBlessBalance: updatedBalances.nativeBlessBalance,
        wblessBalance: updatedBalances.wblessBalance,
        world: buildFullWorldObject(getPlayerZoneId(player), player.id),
      });
    } catch (err) {
      res.status(400).json({
        error:
          (err as Error)?.message ||
          'No se pudo confirmar la transacción de compra en la red seleccionada.',
      });
    }
  });

  app.post('/api/exchange/confirm-sell', async (req, res) => {
    try {
      const {
        playerId,
        walletAddress,
        blockAmount,
        playerGasTxHash,
        rpcUrl,
        networkId,
        tokenId,
        isMainMenuWaitlistExchange,
      } = req.body || {};
      const player = world.players[String(playerId || '')];
      if (!player) {
        res.status(404).json({ error: 'Comandante no encontrado.' });
        return;
      }
      if (player.exchangeSellBlocksLocked) {
        res.status(403).json({
          error:
            'Tu cuenta obtuvo una Base Gratis: vender Block en el Exchange está deshabilitado hasta que compres Block por primera vez. Al comprar Block se habilitará para siempre.',
        });
        return;
      }
      const isExternalWalletAllowed =
        typeof world.externalWalletEnabled === 'boolean'
          ? world.externalWalletEnabled
          : DEFAULT_EXTERNAL_WALLET_ENABLED;
      if (!isExternalWalletAllowed) {
        res.status(403).json({
          error:
            'El administrador ha desactivado la conexión a MetaMask u otra wallet externa. Utiliza tu dirección interna del juego.',
        });
        return;
      }
      const cleanAddr = String(walletAddress || '').trim();
      if (!isValidEvmAddress(cleanAddr)) {
        res.status(400).json({ error: 'Debes conectar tu wallet MetaMask para recibir tokens.' });
        return;
      }
      const activeBc = getPublicActiveBlockchainConfig(DATA_DIR, {
        networkId: typeof networkId === 'string' ? networkId : undefined,
        tokenId: typeof tokenId === 'string' ? tokenId : undefined,
        strictRequested: true,
      });
      if (!activeBc.hasEnabledExchangeOptions || !activeBc.selectionAllowed) {
        res.status(400).json({
          error:
            activeBc.selectionError ||
            'La red blockchain o el token seleccionado no está habilitado por el administrador.',
        });
        return;
      }
      const exchangeAssetSymbol = activeBc.useNativeCurrencyOnly
        ? activeBc.currencySymbol
        : activeBc.tokenSymbol;
      const targetAssetKey = buildExchangeAssetSellLockKey({
        networkId: activeBc.activeNetworkId,
        tokenId: activeBc.activeTokenId,
        useNativeCurrencyOnly: activeBc.useNativeCurrencyOnly,
      });
      const crossAssetSellCheck = canPlayerSellBlocksIntoTargetAsset({
        playerBlocks: player.blocks,
        requestedSellBlocks: Math.floor(Number(blockAmount) || 0),
        diviPurchasedBlocks: player.diviPurchasedBlocks,
        unlockedSellExchangeAssetKeys: player.unlockedSellExchangeAssetKeys,
        targetAssetKey,
        targetAssetSymbol: exchangeAssetSymbol,
      });
      if (!crossAssetSellCheck.allowed) {
        res.status(403).json({ error: crossAssetSellCheck.reason });
        return;
      }
      const numBlocks = Math.floor(Number(blockAmount));
      if (!Number.isFinite(numBlocks) || numBlocks <= 0) {
        res.status(400).json({ error: 'Ingresa una cantidad entera positiva de Block.' });
        return;
      }

      let wblessOut = 0;
      let nextMainMenuEligibleBlocks: number | null = null;

      if (isMainMenuWaitlistExchange) {
        const samePriceRefund = calculateMainMenuSamePriceTokenRefund({
          requestedBlocksToExchange: numBlocks,
          playerAvailableBlocks: player.blocks,
          mainMenuPurchasedBlocks: player.mainMenuPurchasedBlocks || 0,
          purchaseRateBlocksPerToken:
            player.mainMenuPurchaseRateBlocksPerToken || activeBc.blocksPerToken,
        });
        if (!samePriceRefund.allowed) {
          res.status(400).json({
            error:
              samePriceRefund.reason ||
              'No se pudo procesar la devolución al mismo precio en el Menú Principal.',
          });
          return;
        }
        wblessOut = samePriceRefund.tokenToReceive;
        nextMainMenuEligibleBlocks = samePriceRefund.remainingEligibleBlocks;
      } else {
        if (numBlocks < activeBc.minBlockToTokenSwap) {
          res.status(400).json({
            error: `El mínimo de Block para intercambiar por ${exchangeAssetSymbol} es de ${activeBc.minBlockToTokenSwap.toLocaleString()} Block.`,
          });
          return;
        }
        if (player.blocks < numBlocks) {
          res.status(400).json({
            error: `Saldo insuficiente de Block (tienes ${Math.floor(player.blocks)} Block).`,
          });
          return;
        }
        wblessOut = calculateTokenFromBlockSell(numBlocks, activeBc.tokensPerBlock);
      }

      const cleanGasTx = String(playerGasTxHash || '').trim();
      if (!cleanGasTx || cleanGasTx.length < 10) {
        res.status(400).json({
          error: 'Se requiere la confirmación de pago de gas desde tu wallet conectada.',
        });
        return;
      }

      const ledger = loadEncryptedSwapLedger(DATA_DIR);
      if (ledger.some((item) => item.txHash.toLowerCase() === cleanGasTx.toLowerCase())) {
        res.status(400).json({ error: 'Esta transacción ya fue procesada anteriormente.' });
        return;
      }

      if (wblessOut <= 0) {
        res.status(400).json({ error: 'Cantidad de Block demasiado baja para el swap.' });
        return;
      }

      // Esperar y verificar que la transacción de la wallet del jugador esté confirmada por la red
      await verifyAndConfirmBlessingTransactionOnChain({
        txHash: cleanGasTx,
        rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
        chainId: activeBc.chainId,
        networkName: activeBc.networkName,
      });

      // La wallet interna invisible del sistema envía el token seleccionado a la wallet del jugador y espera confirmación
      const transferResult = await sendWblessFromCommonPoolToPlayer({
        dataDir: DATA_DIR,
        recipientAddress: cleanAddr,
        wblessAmount: wblessOut,
        rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
        networkId: activeBc.activeNetworkId,
        tokenId: activeBc.activeTokenId,
      });

      // Descontar Block y sellar bóveda encriptada del jugador una vez confirmada la transacción
      player.blocks = Math.max(0, Math.round(player.blocks - numBlocks));
      if (nextMainMenuEligibleBlocks !== null) {
        player.mainMenuPurchasedBlocks = nextMainMenuEligibleBlocks;
      }
      sealPlayerAccountResources(player, DATA_DIR, cleanAddr);

      // Consultar el saldo verdadero actualizado según la dirección del jugador
      const updatedBalances = await queryBlessingWalletOnChainBalances({
        dataDir: DATA_DIR,
        playerId: player.id,
        walletAddress: cleanAddr,
        rpcUrl: typeof rpcUrl === 'string' ? rpcUrl : activeBc.rpcUrl,
        networkId: activeBc.activeNetworkId,
        tokenId: activeBc.activeTokenId,
      });

      appendEncryptedSwapLedger(DATA_DIR, {
        txHash: cleanGasTx,
        playerId: player.id,
        direction: 'block_to_wbless',
        wblessAmount: wblessOut,
        blockAmount: numBlocks,
        walletAddress: cleanAddr,
        settlementTxHash: transferResult.txHash,
        timestamp: Date.now(),
      });

      pushGalaxyMessage({
        recipientId: player.id,
        senderId: 'bless-exchange-vault',
        senderName: `Exchange ${exchangeAssetSymbol} ⇄ Block`,
        subject: `Retiro ${exchangeAssetSymbol} Enviado: +${wblessOut} ${exchangeAssetSymbol} por ${numBlocks.toLocaleString()} Block`,
        body: `En ${activeBc.networkName}, cambiaste ${numBlocks.toLocaleString()} Block por ${wblessOut} ${exchangeAssetSymbol}. La wallet interna del fondo común envió ${wblessOut} ${exchangeAssetSymbol} a tu dirección ${cleanAddr} (Tx: ${transferResult.txHash.slice(0, 18)}...).`,
        category: 'system',
        urgent: false,
        read: false,
        alertDismissed: true,
      });

      saveWorldToDisk(world);
      broadcastStateSnapshot(true);
      res.json({
        ok: true,
        confirmedOnNetwork: true,
        wblessSent: wblessOut,
        tokenSymbol: exchangeAssetSymbol,
        networkName: activeBc.networkName,
        settlementTxHash: transferResult.txHash,
        onChain: transferResult.broadcastedOnRpc,
        nativeBlessBalance: updatedBalances.nativeBlessBalance,
        wblessBalance: updatedBalances.wblessBalance,
        newBlocksBalance: player.blocks,
        world: buildFullWorldObject(getPlayerZoneId(player), player.id),
      });
    } catch (err) {
      console.error('Exchange confirm-sell error:', err);
      res.status(500).json({ error: 'Error al procesar el envío del token desde el fondo común.' });
    }
  });

  // Silent, unannounced state recovery endpoint if host container ever restarts on an ephemeral filesystem
  app.post('/api/state/silent-restore', (req, res) => {
    try {
      const result = restorePlayerStateFromClientSnapshot(req.body);
      if (result.restored) {
        saveWorldToDisk(world);
        broadcastStateSnapshot(true);
      }
      res.json({ ok: true, restored: result.restored });
    } catch {
      res.json({ ok: false });
    }
  });

  const FREE_BASE_CLAIM_COOKIE_NAME = 'bg_free_base_claimed';

  function extractClientIpForFreeBase(req: express.Request): string | null {
    const xff = req.headers['x-forwarded-for'];
    const rawXff = Array.isArray(xff) ? xff[0] : typeof xff === 'string' ? xff : '';
    const realIp = typeof req.headers['x-real-ip'] === 'string' ? req.headers['x-real-ip'] : '';
    const candidate = rawXff || realIp || req.ip || req.socket?.remoteAddress || '';
    return normalizeClientIpForFreeBase(candidate);
  }

  function extractCookieValueFromReq(req: express.Request, cookieName: string): string | null {
    const rawCookie = typeof req.headers.cookie === 'string' ? req.headers.cookie : '';
    if (!rawCookie) return null;
    const segments = rawCookie.split(';');
    for (const seg of segments) {
      const eqIdx = seg.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = seg.slice(0, eqIdx).trim();
      if (key === cookieName) {
        try {
          return decodeURIComponent(seg.slice(eqIdx + 1).trim());
        } catch {
          return seg.slice(eqIdx + 1).trim();
        }
      }
    }
    return null;
  }

  function isValidSameOriginFreeBasePost(req: express.Request): boolean {
    const xrw = String(req.headers['x-requested-with'] || '').trim();
    if (xrw === 'BlessGalaxyClient') return true;
    const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
    if (!origin) return true;
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').trim().toLowerCase();
    try {
      const originHost = new URL(origin).host.toLowerCase();
      return Boolean(host && originHost === host);
    } catch {
      return false;
    }
  }

  // Consulta si el usuario actual (y su equipo/IP/cookie) es elegible para ver y reclamar la opción Base Gratis
  app.get('/api/free-base/eligibility', (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      const playerId = typeof req.query.playerId === 'string' ? req.query.playerId.trim() : '';
      const deviceId = typeof req.query.deviceId === 'string' ? req.query.deviceId.trim() : '';
      const deviceFingerprint =
        typeof req.query.deviceFingerprint === 'string' ? req.query.deviceFingerprint.trim() : '';
      const player = playerId ? world.players[playerId] : null;
      if (!player) {
        res.json({ ok: true, eligible: false, reason: 'player_not_found' });
        return;
      }

      if (player.baseId) {
        const currentBase = world.bases.find((b) => b.id === player.baseId);
        if (currentBase && currentBase.isDestroyed) {
          const rebuildSt = getDestroyedBaseReconstructionStatus({
            isDestroyed: currentBase.isDestroyed,
            destroyedAt: currentBase.destroyedAt,
            rebuildStartedAt: currentBase.rebuildStartedAt,
            rebuildCompletesAt: currentBase.rebuildCompletesAt,
            nowMs: Date.now(),
          });
          if (rebuildSt.expiredThreeDayWindow) {
            releaseExpiredDestroyedBaseToFreePool(world, currentBase);
          }
        }
      }

      const clientIp = extractClientIpForFreeBase(req);
      const cookieToken = extractCookieValueFromReq(req, FREE_BASE_CLAIM_COOKIE_NAME);
      const check = checkFreeBaseClaimEligibility({
        dataDir: DATA_DIR,
        playerId: player.id,
        playerHasClaimedFlag: Boolean(player.hasClaimedFreeBase),
        playerHasBase: Boolean(player.baseId),
        clientIp,
        deviceId,
        deviceFingerprint,
        cookieToken,
      });

      res.json({
        ok: true,
        eligible: check.eligible,
        reason: check.reason || null,
        message: check.message || null,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        eligible: false,
        error: (err as Error)?.message || 'No se pudo verificar la elegibilidad de Base Gratis.',
      });
    }
  });

  // Reclama una única Base Estelar Gratis libre (1 sola vez por usuario/equipo/IP)
  // Otorga: 2 naves al azar, 2 defensas, +300 Block y bloquea venta de Block en el Exchange hasta su primera compra de Block
  app.post('/api/base/claim-free', (req, res) => {
    try {
      if (!isValidSameOriginFreeBasePost(req)) {
        res.status(403).json({ error: 'Solicitud de origen no autorizado.' });
        return;
      }

      const { playerId, baseId, zoneId, deviceId, deviceFingerprint } = req.body || {};
      const player = world.players[String(playerId || '')];
      if (!player) {
        res.status(404).json({ error: 'Sesión de comandante no encontrada.' });
        return;
      }

      if (player.baseId) {
        const currentBase = world.bases.find((b) => b.id === player.baseId);
        if (currentBase && currentBase.isDestroyed) {
          const rebuildSt = getDestroyedBaseReconstructionStatus({
            isDestroyed: currentBase.isDestroyed,
            destroyedAt: currentBase.destroyedAt,
            rebuildStartedAt: currentBase.rebuildStartedAt,
            rebuildCompletesAt: currentBase.rebuildCompletesAt,
            nowMs: Date.now(),
          });
          if (rebuildSt.expiredThreeDayWindow) {
            releaseExpiredDestroyedBaseToFreePool(world, currentBase);
          }
        }
      }

      const clientIp = extractClientIpForFreeBase(req);
      const cookieToken = extractCookieValueFromReq(req, FREE_BASE_CLAIM_COOKIE_NAME);
      const eligibility = checkFreeBaseClaimEligibility({
        dataDir: DATA_DIR,
        playerId: player.id,
        playerHasClaimedFlag: Boolean(player.hasClaimedFreeBase),
        playerHasBase: Boolean(player.baseId),
        clientIp,
        deviceId: typeof deviceId === 'string' ? deviceId : null,
        deviceFingerprint: typeof deviceFingerprint === 'string' ? deviceFingerprint : null,
        cookieToken,
      });

      if (!eligibility.eligible) {
        res.status(403).json({
          ok: false,
          eligible: false,
          error:
            eligibility.message ||
            'La opción Base Gratis solo está disponible una vez por usuario, equipo o IP.',
        });
        return;
      }

      const now = Date.now();
      processWorldBaseWaitlistOnServer(world, now);
      const waitlistQueue = Array.isArray(world.baseWaitlistQueue) ? world.baseWaitlistQueue : [];
      const occ = getGalaxyBaseOccupancyStatus({
        bases: world.bases,
        waitlistQueue,
        nowMs: now,
      });
      if (occ.allBasesOwnedOrReserved || occ.unreservedFreeBasesCount <= occ.waitingQueueCount) {
        res.status(400).json({
          error:
            'No hay bases estelares libres disponibles en este momento (las bases disponibles están comprometidas para la Lista de Espera).',
        });
        return;
      }

      const isBaseEligibleAsFree = (b: StarBaseInstance): boolean => {
        if (b.isDestroyed) return false;
        const ownedByHuman = Boolean(
          b.ownerId && !b.isAiFaction && !b.ownerId.startsWith('faction-')
        );
        if (ownedByHuman) return false;
        if (
          b.reservedForWaitlistPlayerId &&
          b.reservedForWaitlistPlayerId !== player.id &&
          (!b.reservedForWaitlistExpiresAt || b.reservedForWaitlistExpiresAt > now)
        ) {
          return false;
        }
        const zCheck = canPurchaseBaseInZone(
          world.bases,
          getBaseZoneId(b),
          now,
          world.zoneActivationOverrides
        );
        return zCheck.allowed;
      };

      let targetBase: StarBaseInstance | undefined;
      if (typeof baseId === 'string' && baseId.trim()) {
        const candidate = world.bases.find((b) => b.id === baseId.trim());
        if (!candidate) {
          res.status(404).json({ error: 'Base Estelar no encontrada.' });
          return;
        }
        if (candidate.isDestroyed && !candidate.isAiFaction) {
          const targetSt = getDestroyedBaseReconstructionStatus({
            isDestroyed: candidate.isDestroyed,
            destroyedAt: candidate.destroyedAt,
            rebuildStartedAt: candidate.rebuildStartedAt,
            rebuildCompletesAt: candidate.rebuildCompletesAt,
            nowMs: now,
          });
          if (targetSt.expiredThreeDayWindow) {
            releaseExpiredDestroyedBaseToFreePool(world, candidate);
          }
        }
        if (!isBaseEligibleAsFree(candidate)) {
          res.status(400).json({
            error: 'Esta Base Estelar no está libre o su zona aún no está habilitada.',
          });
          return;
        }
        targetBase = candidate;
      } else {
        const preferredZoneId =
          typeof zoneId === 'number' || typeof zoneId === 'string'
            ? normalizeZoneId(Number(zoneId), 1)
            : null;
        if (preferredZoneId !== null) {
          targetBase = world.bases.find(
            (b) => getBaseZoneId(b) === preferredZoneId && isBaseEligibleAsFree(b)
          );
        }
        if (!targetBase) {
          targetBase = world.bases.find((b) => isBaseEligibleAsFree(b));
        }
      }

      if (!targetBase) {
        res.status(400).json({
          error: 'No se encontró ninguna Base Estelar libre disponible para reclamar gratis.',
        });
        return;
      }

      if (
        targetBase.isAiFaction ||
        (targetBase.ownerId && targetBase.ownerId.startsWith('faction-'))
      ) {
        purgeBotAndClearAchievementsOnBasePurchase(world, targetBase);
      }

      assignBaseToPlayer(player, targetBase, 'free_base');
      player.blocks = Math.round((player.blocks || 0) + FREE_BASE_BONUS_BLOCKS);
      player.hasClaimedFreeBase = true;
      if (!player.hasPurchasedBlocksInExchange) {
        player.exchangeSellBlocksLocked = true;
      }

      const recorded = recordFreeBaseClaim({
        dataDir: DATA_DIR,
        playerId: player.id,
        baseId: targetBase.id,
        clientIp,
        deviceId: typeof deviceId === 'string' ? deviceId : null,
        deviceFingerprint: typeof deviceFingerprint === 'string' ? deviceFingerprint : null,
        cookieToken,
      });

      res.setHeader(
        'Set-Cookie',
        `${FREE_BASE_CLAIM_COOKIE_NAME}=${encodeURIComponent(recorded.cookieToken)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=315360000`
      );

      processWorldBaseWaitlistOnServer(world, now);
      sealPlayerAccountResources(player, DATA_DIR);
      savePlayerIndividualDataFile({
        world,
        playerId: player.id,
        dataDir: DATA_DIR,
        activityAction: 'claim_free_base',
        activityDetails: `Reclamó Base Gratis ${targetBase.name} (+${FREE_BASE_BONUS_BLOCKS} Block, 2 naves al azar y 2 defensas).`,
      });
      saveWorldToDisk(world);
      broadcastStateSnapshot(true);

      const acquiredZoneId = getBaseZoneId(targetBase);
      res.json({
        ok: true,
        eligible: false,
        zoneId: acquiredZoneId,
        baseId: targetBase.id,
        world: buildFullWorldObject(acquiredZoneId, player.id),
        message: `¡Base Gratis ${targetBase.name} (Zona ${acquiredZoneId}) asignada! Empiezas con 2 naves al azar, 2 defensas y +${FREE_BASE_BONUS_BLOCKS} Block. La venta de Block en el Exchange se habilitará para siempre cuando realices tu primera compra de Block.`,
      });
    } catch (err) {
      console.error('Free base claim error:', err);
      res.status(500).json({
        error: 'Error interno al procesar la obtención de Base Gratis.',
      });
    }
  });

  // Authoritative Action Endpoint (shared between HTTP POST /api/action and low-latency WebSocket ws:action)
  function handleAuthoritativeAction(req: express.Request, res: express.Response) {
    const actionNow = Date.now();
    if (world.accessCountdown?.enabled) {
      const countdownSt = getAccessCountdownStatus(world.accessCountdown, actionNow);
      if (countdownSt.autoExpired) {
        const autoRes = autoDisableExpiredAdminAccessCountdownIfNeeded(DATA_DIR, actionNow);
        world.accessCountdown = autoRes.accessCountdown;
        saveWorldToDisk(world);
      } else if (countdownSt.isBlockingAccess) {
        res.status(423).json({
          error: `${countdownSt.messageText} (Tiempo restante: ${countdownSt.formattedCountdown})`,
          accessCountdown: world.accessCountdown,
        });
        return;
      }
    }
    const { playerId, action, payload } = req.body || {};
    const player = world.players[playerId];
    if (!player) {
      res.status(404).json({ error: 'Sesión de comandante no encontrada.' });
      return;
    }
    player.lastSeenAt = Date.now();
    player.isOnline = true;

    try {
      switch (action) {
        case 'acquire_base': {
          if (player.baseId) {
            const currentBase = world.bases.find((b) => b.id === player.baseId);
            if (currentBase && currentBase.isDestroyed) {
              const rebuildSt = getDestroyedBaseReconstructionStatus({
                isDestroyed: currentBase.isDestroyed,
                destroyedAt: currentBase.destroyedAt,
                rebuildStartedAt: currentBase.rebuildStartedAt,
                rebuildCompletesAt: currentBase.rebuildCompletesAt,
                nowMs: Date.now(),
              });
              if (rebuildSt.expiredThreeDayWindow) {
                releaseExpiredDestroyedBaseToFreePool(world, currentBase);
              }
            }
          }
          if (player.baseId) {
            res.status(400).json({
              error:
                'Cada jugador puede adquirir y poseer una sola Base Estelar. Si tu base fue destruida, puedes reconstruirla por 100,000 Block dentro del plazo de 3 días.',
            });
            return;
          }
          const targetBase = world.bases.find((b) => b.id === payload?.baseId);
          if (!targetBase) {
            res.status(404).json({ error: 'Base Estelar no encontrada.' });
            return;
          }
          if (targetBase.isDestroyed && !targetBase.isAiFaction) {
            const targetSt = getDestroyedBaseReconstructionStatus({
              isDestroyed: targetBase.isDestroyed,
              destroyedAt: targetBase.destroyedAt,
              rebuildStartedAt: targetBase.rebuildStartedAt,
              rebuildCompletesAt: targetBase.rebuildCompletesAt,
              nowMs: Date.now(),
            });
            if (targetSt.expiredThreeDayWindow) {
              releaseExpiredDestroyedBaseToFreePool(world, targetBase);
            }
          }
          // Si la base está ocupada por otro jugador humano, no puede comprarse.
          // En Modo Prueba, las bases libres las usa un bot (isAiFaction / faction-*); si alguien la compra, se quita ese bot y sus logros.
          if (
            targetBase.ownerId &&
            !targetBase.isAiFaction &&
            !targetBase.ownerId.startsWith('faction-')
          ) {
            res.status(400).json({ error: 'Esta Base Estelar ya pertenece a otro comandante.' });
            return;
          }

          processWorldBaseWaitlistOnServer(world, Date.now());
          const waitlistQueue = Array.isArray(world.baseWaitlistQueue) ? world.baseWaitlistQueue : [];
          const myWaitlistEntry = waitlistQueue.find((e) => e.playerId === player.id) || null;
          const isMyGrantedTurn = Boolean(
            myWaitlistEntry &&
              myWaitlistEntry.status === 'granted' &&
              (!myWaitlistEntry.expiresAt || myWaitlistEntry.expiresAt > Date.now())
          );

          // Si la base está reservada para otro comandante en turno de la Lista de Espera, respetarla
          if (
            targetBase.reservedForWaitlistPlayerId &&
            targetBase.reservedForWaitlistPlayerId !== player.id &&
            (!targetBase.reservedForWaitlistExpiresAt ||
              targetBase.reservedForWaitlistExpiresAt > Date.now())
          ) {
            res.status(400).json({
              error: `Esta Base Estelar está reservada por turno (3 días) para el comandante ${targetBase.reservedForWaitlistPlayerName || 'en turno'} de la Lista de Espera.`,
            });
            return;
          }

          // Si no tiene el turno otorgado y las bases libres están comprometidas para la Lista de Espera, no puede saltarse la cola
          if (!isMyGrantedTurn) {
            const occ = getGalaxyBaseOccupancyStatus({
              bases: world.bases,
              waitlistQueue,
              nowMs: Date.now(),
            });
            if (occ.allBasesOwnedOrReserved || occ.unreservedFreeBasesCount <= occ.waitingQueueCount) {
              res.status(400).json({
                error:
                  'Hay comandantes en la Lista de Espera por turno. Debes tomar turno en la Lista de Espera del Menú Principal.',
              });
              return;
            }
          }

          // Regla de completado progresivo de Zonas: no permitir comprar en una zona vacía bloqueada
          // mientras existan zonas anteriores sin completar o zonas con al menos 1 base ocupada y espacios libres
          const isReservedSpecificallyForMe = Boolean(
            isMyGrantedTurn &&
              targetBase.reservedForWaitlistPlayerId === player.id
          );
          if (!isReservedSpecificallyForMe) {
            const zonePurchaseCheck = canPurchaseBaseInZone(
              world.bases,
              getBaseZoneId(targetBase),
              Date.now(),
              world.zoneActivationOverrides
            );
            if (!zonePurchaseCheck.allowed) {
              res.status(400).json({
                error:
                  zonePurchaseCheck.reason ||
                  'Esta zona aún no está habilitada para comprar base.',
              });
              return;
            }
          }

          // Si el usuario tiene el turno otorgado en la Lista de Espera (o ya pagó el 50% de su turno), solo paga el otro 50% restante (150,000 Block)
          const purchaseCost = myWaitlistEntry
            ? Math.max(
                0,
                Math.floor(
                  myWaitlistEntry.remainingBaseBlocks || BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS
                )
              )
            : BASE_INITIAL_PURCHASE_COST_BLOCKS;
          targetBase.acquireCostBlocks = BASE_INITIAL_PURCHASE_COST_BLOCKS;
          if (player.blocks < purchaseCost) {
            res.status(400).json({
              error: myWaitlistEntry
                ? `Necesitas ${purchaseCost.toLocaleString()} Block (el 50% restante de tu turno) para culminar la compra de esta Base Estelar.`
                : `Necesitas ${purchaseCost.toLocaleString()} Block para comprar esta Base Estelar.`,
            });
            return;
          }
          player.blocks -= purchaseCost;
          if (
            targetBase.isAiFaction ||
            (targetBase.ownerId && targetBase.ownerId.startsWith('faction-'))
          ) {
            purgeBotAndClearAchievementsOnBasePurchase(world, targetBase);
          }
          assignBaseToPlayer(player, targetBase, 'purchase');
          processWorldBaseWaitlistOnServer(world, Date.now());
          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          const acquiredZoneId = getBaseZoneId(targetBase);
          res.json({
            ok: true,
            zoneId: acquiredZoneId,
            world: buildFullWorldObject(acquiredZoneId, player.id),
            message: myWaitlistEntry
              ? `¡Turno de Lista de Espera completado! Base Estelar ${targetBase.name} (Zona ${acquiredZoneId}) adquirida pagando el 50% restante (-${purchaseCost.toLocaleString()} Block) con 1 Recolector, 3 naves de batalla al azar y 2 defensas al azar.`
              : `Base Estelar ${targetBase.name} (Zona ${acquiredZoneId}) comprada (-${purchaseCost.toLocaleString()} Block) con 1 Recolector, 3 naves de batalla al azar y 2 defensas al azar.`,
          });
          return;
        }

        case 'rebuild_base': {
          const base = world.bases.find(
            (b) =>
              (payload?.baseId ? b.id === payload.baseId : b.id === player.baseId) &&
              b.ownerId === player.id
          );
          if (!base) {
            res.status(400).json({
              error:
                'No posees una Base Estelar destruida pendiente de reconstrucción. Si expiró el plazo de 3 días, debes comprar una base nueva por 300,000 Block.',
            });
            return;
          }
          if (!base.isDestroyed && base.energy > 0) {
            res.status(400).json({ error: 'Tu Base Estelar está activa y no necesita reconstrucción.' });
            return;
          }
          const now = Date.now();
          const rebuildStatus = getDestroyedBaseReconstructionStatus({
            isDestroyed: base.isDestroyed,
            destroyedAt: base.destroyedAt,
            rebuildStartedAt: base.rebuildStartedAt,
            rebuildCompletesAt: base.rebuildCompletesAt,
            nowMs: now,
          });
          if (rebuildStatus.rebuildCompleted) {
            completeDestroyedBaseReconstructionOnWorld(world, base, now);
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              message: `¡Tu Base Estelar ${base.name} ha completado su recuperación con 1 Recolector, 1 defensa al azar, 1 nave de batalla al azar y 2 días de Campo de Tregua!`,
            });
            return;
          }
          if (rebuildStatus.isRebuilding) {
            res.status(400).json({
              error: `Tu Base Estelar ya está en recuperación (${formatUpgradeCountdown(rebuildStatus.remainingRebuildMs)} restantes).`,
            });
            return;
          }
          if (rebuildStatus.expiredThreeDayWindow) {
            releaseExpiredDestroyedBaseToFreePool(world, base);
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.status(400).json({
              error:
                'El plazo de 3 días para pagar la reconstrucción ha expirado. Perdiste la base y ahora queda libre; debes comprar una base nueva por 300,000 Block.',
            });
            return;
          }
          const hasClan50Support = Boolean(base.clanRebuild50PaidByClanId);
          const clanPaidBlocks = hasClan50Support
            ? Math.max(
                0,
                Math.min(
                  BASE_REBUILD_COST_BLOCKS,
                  Math.floor(base.clanRebuild50PaidAmountBlocks || Math.round(BASE_REBUILD_COST_BLOCKS * 0.5))
                )
              )
            : 0;
          const requiredOwnerBlocks = Math.max(0, BASE_REBUILD_COST_BLOCKS - clanPaidBlocks);

          if (player.blocks < requiredOwnerBlocks) {
            res.status(400).json({
              error: hasClan50Support
                ? `Tu Clan ya restauró el 50% (${clanPaidBlocks.toLocaleString()} Block). Necesitas ${requiredOwnerBlocks.toLocaleString()} Block para cubrir tu 50% restante y reconstruir tu Base Estelar.`
                : `Necesitas ${BASE_REBUILD_COST_BLOCKS.toLocaleString()} Block para reconstruir tu Base Estelar destruida (o que el dueño de tu Clan restaure el 50% primero).`,
            });
            return;
          }
          player.blocks -= requiredOwnerBlocks;
          base.clanRebuild50PaidByClanId = null;
          base.clanRebuild50PaidAmountBlocks = 0;
          base.clanRebuild50PaidAt = null;
          base.rebuildStartedAt = now;
          base.rebuildCompletesAt = now + BASE_REBUILD_RECOVERY_DURATION_MS;
          world.ships = world.ships.filter((s) => s.baseId !== base.id);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: hasClan50Support
              ? `¡Reconstrucción con apoyo de Clan completada! Pagaste tu 50% (-${requiredOwnerBlocks.toLocaleString()} Block) sumado al 50% aportado por tu Clan (${clanPaidBlocks.toLocaleString()} Block). Tu Base Estelar ${base.name} se recuperará en 1 hora con 1 Recolector, 1 defensa al azar, 1 nave de batalla al azar y 2 días de Campo de Tregua.`
              : `Reconstrucción pagada (-${BASE_REBUILD_COST_BLOCKS.toLocaleString()} Block). Tu Base Estelar ${base.name} se recuperará en 1 hora con 1 Recolector, 1 defensa al azar, 1 nave de batalla al azar y 2 días de Campo de Tregua.`,
          });
          return;
        }

        case 'rename_base': {
          const base = world.bases.find((b) => b.id === player.baseId);
          if (!base) {
            res.status(400).json({ error: 'Aún no posees una Base Estelar.' });
            return;
          }
          const newName = String(payload?.newName || '').trim();
          if (newName.length < 3 || newName.length > 28) {
            res.status(400).json({ error: 'El nombre de la base debe tener entre 3 y 28 caracteres.' });
            return;
          }
          const renameCost = base.freeRenameUsed ? 25 : 0;
          if (player.blocks < renameCost) {
            res.status(400).json({ error: `Necesitas ${renameCost} Block para renombrar nuevamente.` });
            return;
          }
          player.blocks -= renameCost;
          base.name = newName;
          base.freeRenameUsed = true;
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: renameCost === 0
              ? `Nombre cambiado gratis a "${newName}".`
              : `Nombre cambiado a "${newName}" (-${renameCost} Block).`,
          });
          return;
        }

        case 'set_base_flag': {
          const base = world.bases.find((b) => b.id === player.baseId);
          if (!base) {
            res.status(400).json({ error: 'Primero adquiere una Base Estelar.' });
            return;
          }
          const rawFlagId = payload?.flagId;
          if (rawFlagId === null || rawFlagId === '') {
            base.flagId = null;
            base.flagShowOnShips = false;
            delete base.flagOffsetX;
            delete base.flagOffsetY;
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              message: 'Insignia de bandera retirada de tu Base Estelar y de todas tus naves.',
            });
            return;
          }

          const effectiveFlagId =
            typeof rawFlagId === 'string' && rawFlagId.length > 0
              ? rawFlagId
              : base.flagId || '';
          const flagSpec = getCountryFlagById(effectiveFlagId);
          if (!flagSpec) {
            res.status(400).json({
              error: 'Para poner la bandera en las naves primero debes colocar una bandera en tu Base Estelar.',
            });
            return;
          }

          base.flagId = flagSpec.id;
          if (typeof payload?.showOnShips === 'boolean') {
            base.flagShowOnShips = payload.showOnShips;
          } else if (typeof base.flagShowOnShips !== 'boolean') {
            base.flagShowOnShips = true;
          }

          if (
            typeof payload?.offsetX === 'number' &&
            Number.isFinite(payload.offsetX) &&
            typeof payload?.offsetY === 'number' &&
            Number.isFinite(payload.offsetY)
          ) {
            const rawOx = payload.offsetX;
            const rawOy = payload.offsetY;
            const dist = Math.hypot(rawOx, rawOy);
            const maxBaseRadius = 152;
            const scale = dist > maxBaseRadius ? maxBaseRadius / dist : 1;
            base.flagOffsetX = Math.round(rawOx * scale);
            base.flagOffsetY = Math.round(rawOy * scale);
          } else if (
            typeof base.flagOffsetX !== 'number' ||
            typeof base.flagOffsetY !== 'number'
          ) {
            base.flagOffsetX = 0;
            base.flagOffsetY = -56;
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: base.flagShowOnShips
              ? `Bandera de ${flagSpec.name} adherida a tu Base Estelar y activa como insignia en tus naves.`
              : `Bandera de ${flagSpec.name} adherida a tu Base Estelar (oculta en las naves).`,
          });
          return;
        }

        case 'upgrade_base': {
          const base = world.bases.find((b) => b.id === player.baseId);
          if (!base) {
            res.status(400).json({ error: 'Primero adquiere una Base Estelar.' });
            return;
          }
          if (base.level >= MAX_BASE_LEVEL) {
            res.status(400).json({ error: 'Tu Base Estelar ya alcanzó el nivel máximo (Nivel 20).' });
            return;
          }
          const nowTs = Date.now();
          if (base.upgradeCompletesAt && nowTs < base.upgradeCompletesAt) {
            const remText = formatUpgradeCountdown(base.upgradeCompletesAt - nowTs);
            res.status(400).json({
              error: `Tu Base Estelar ya está subiendo a Nivel ${base.upgradeTargetLevel || base.level + 1} (${remText} restantes).`,
            });
            return;
          }
          const cost = getBaseUpgradeCost(base.level, world.gameplayPricing?.baseUpgrade);
          if (player.crystals < cost.crystals || player.blocks < cost.blocks) {
            res.status(400).json({
              error: `Requiere ${cost.crystals} Cristales Energéticos y ${cost.blocks} Block.`,
            });
            return;
          }
          player.crystals -= cost.crystals;
          player.blocks -= cost.blocks;
          const durationMs = getBaseUpgradeDurationMs(base.level, world.gameplayPricing?.baseUpgrade);
          const durationText = formatUpgradeCountdown(durationMs);
          const targetLevel = base.level + 1;
          base.upgradeStartedAt = nowTs;
          base.upgradeCompletesAt = nowTs + durationMs;
          base.upgradeTargetLevel = targetLevel;
          const nextCaps = getBaseCapacities(targetLevel);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Evolución de Base Estelar a Nivel ${targetLevel} iniciada (Tiempo de mejora: ${durationText} · Al completarse: ${nextCaps.maxShips} naves, ${nextCaps.maxDefenses} defensas, ${nextCaps.maxHarvesters} recolectores, Rango ${nextCaps.maxDefenseRadius} u).`,
          });
          return;
        }

        case 'toggle_auto_return_idle_ships': {
          const nextState =
            typeof payload?.enabled === 'boolean'
              ? payload.enabled
              : !player.autoReturnIdleShips;
          player.autoReturnIdleShips = nextState;
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: nextState
              ? 'Retorno Automático activado en Hangar de Flota: cualquier nave a más de 3,000 u de tu base con más de 7 horas sin moverse regresará automáticamente a 300 u de tu base.'
              : 'Retorno Automático por inactividad desactivado en Hangar de Flota.',
          });
          return;
        }

        case 'rebuild_crystal_bridge': {
          const base = world.bases.find((b) => b.id === player.baseId);
          if (!base) {
            res.status(400).json({ error: 'Primero adquiere una Base Estelar.' });
            return;
          }
          const rebuildCheck = canRebuildCrystalBridge({
            bridge: base.crystalBridge,
            baseIsDestroyed: Boolean(base.isDestroyed),
            playerBlocks: player.blocks,
            playerCrystals: player.crystals,
          });
          if (!rebuildCheck.allowed) {
            res.status(400).json({
              error: rebuildCheck.reason || 'No se puede reconstruir el puente en este momento.',
            });
            return;
          }

          player.blocks -= rebuildCheck.costBlocks;
          player.crystals -= rebuildCheck.costCrystals;
          base.storedCrystals = Math.max(0, player.crystals);
          const nowTs = Date.now();
          base.crystalBridge = {
            ...createInitialCrystalBridgeForBase(base.level, nowTs),
            rebuiltAt: nowTs,
          };
          const bStats = getCrystalBridgeStatsForBaseLevel(base.level);

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            crystalBridge: base.crystalBridge,
            message: `Puente Cilíndrico de Nanobots reconstruido (Nivel ${bStats.bridgeLevel} · ${bStats.maxEnergy} Vida · ${bStats.nanobotCount} Nanobots recolectando a ${bStats.nanobotSpeed} u/s · ${bStats.crystalsPerNanobot} Cristal/nanobot).`,
          });
          return;
        }

        case 'buy_ship': {
          const base = world.bases.find((b) => b.id === player.baseId);
          if (!base) {
            res.status(400).json({ error: 'Primero adquiere una Base Estelar.' });
            return;
          }
          const typeId = payload?.typeId as ShipTypeId;
          const spec = SHIP_CATALOG[typeId];
          if (!spec) {
            res.status(400).json({ error: 'Tipo de nave inválido.' });
            return;
          }
          // Si solicita 'recolector', redirigir a la reconstrucción del Puente Cilíndrico de Nanobots (mismo precio: 30 Block + 80 Cristal)
          if (spec.isHarvester) {
            const rebuildCheck = canRebuildCrystalBridge({
              bridge: base.crystalBridge,
              baseIsDestroyed: Boolean(base.isDestroyed),
              playerBlocks: player.blocks,
              playerCrystals: player.crystals,
            });
            if (!rebuildCheck.allowed) {
              res.status(400).json({
                error:
                  rebuildCheck.reason ||
                  'Las naves recolectoras fueron sustituidas por el Puente Cilíndrico de Nanobots Recolectores.',
              });
              return;
            }
            player.blocks -= rebuildCheck.costBlocks;
            player.crystals -= rebuildCheck.costCrystals;
            base.storedCrystals = Math.max(0, player.crystals);
            const nowTs = Date.now();
            base.crystalBridge = {
              ...createInitialCrystalBridgeForBase(base.level, nowTs),
              rebuiltAt: nowTs,
            };
            const bStats = getCrystalBridgeStatsForBaseLevel(base.level);
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              crystalBridge: base.crystalBridge,
              message: `Puente Cilíndrico de Nanobots reconstruido (Nivel ${bStats.bridgeLevel} · ${bStats.maxEnergy} Vida · ${bStats.nanobotCount} Nanobots recolectando).`,
            });
            return;
          }
          const myShips = world.ships.filter((s) => s.ownerId === player.id);
          const myWarships = myShips.filter((s) => !SHIP_CATALOG[s.typeId].isHarvester);
          if (!Array.isArray(base.shipBuildQueue)) {
            base.shipBuildQueue = [];
          }
          const pendingWarships = base.shipBuildQueue.filter(
            (q) => !SHIP_CATALOG[q.typeId]?.isHarvester
          );

          const capCheck = canPurchaseShipByCapacity(
            typeId,
            base.level,
            myWarships.length + pendingWarships.length,
            0
          );
          if (!capCheck.allowed) {
            res.status(400).json({
              error: capCheck.reason,
            });
            return;
          }
          if (player.blocks < spec.costBlocks || player.crystals < spec.buildCrystals) {
            res.status(400).json({
              error: `Requiere ${spec.costBlocks} Block y ${spec.buildCrystals} Cristales Energéticos.`,
            });
            return;
          }

          player.blocks -= spec.costBlocks;
          player.crystals -= spec.buildCrystals;

          const nowTs = Date.now();
          const durationMs = getShipBuildDurationMs(typeId);
          base.shipBuildQueue.push({
            id: `${base.id}-shipbuild-${nowTs}-${Math.random().toString(36).slice(2, 5)}`,
            ownerId: player.id,
            ownerName: player.username,
            baseId: base.id,
            typeId,
            startedAt: nowTs,
            completesAt: nowTs + durationMs,
            durationMs,
          });
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `${spec.name} en construcción: se desplegará en tu base en ${spec.buildTimeSec} segundos.`,
          });
          return;
        }

        case 'upgrade_ship': {
          const ship = world.ships.find(
            (s) => s.id === payload?.shipId && s.ownerId === player.id
          );
          if (!ship) {
            res.status(404).json({ error: 'Nave no encontrada en tu flota.' });
            return;
          }
          if (ship.level >= MAX_SHIP_LEVEL) {
            res.status(400).json({ error: 'Esta nave ya alcanzó su nivel máximo (Nivel 12).' });
            return;
          }
          const nowTs = Date.now();
          if (ship.upgradeCompletesAt && nowTs < ship.upgradeCompletesAt) {
            const remText = formatUpgradeCountdown(ship.upgradeCompletesAt - nowTs);
            res.status(400).json({
              error: `Esta nave ya está mejorando a Nivel ${ship.upgradeTargetLevel || ship.level + 1} (${remText} restantes).`,
            });
            return;
          }
          const currentStats = getShipStatsForLevel(ship.typeId, ship.level);
          if (
            player.blocks < currentStats.upgradeCostBlocks ||
            player.crystals < currentStats.upgradeCostCrystals
          ) {
            res.status(400).json({
              error: `Requiere ${currentStats.upgradeCostBlocks} Block y ${currentStats.upgradeCostCrystals} Cristales.`,
            });
            return;
          }
          player.blocks -= currentStats.upgradeCostBlocks;
          player.crystals -= currentStats.upgradeCostCrystals;
          const durationMs = getShipUpgradeDurationMs(ship.typeId);
          const durationSec = getShipUpgradeDurationSec(ship.typeId);
          const targetLevel = ship.level + 1;
          ship.upgradeStartedAt = nowTs;
          ship.upgradeCompletesAt = nowTs + durationMs;
          ship.upgradeTargetLevel = targetLevel;

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `${SHIP_CATALOG[ship.typeId].name} mejorando a Nivel ${targetLevel} (${durationSec}s para completar aumento de nivel).`,
          });
          return;
        }

        case 'upgrade_defense': {
          const base = world.bases.find((b) => b.id === player.baseId);
          if (!base) {
            res.status(400).json({ error: 'Primero adquiere una Base Estelar.' });
            return;
          }
          const def = base.defenses.find((d) => d.id === payload?.defenseId);
          if (!def) {
            res.status(404).json({ error: 'Arma de defensa no encontrada en tu base.' });
            return;
          }
          const curLevel = def.level || 1;
          if (curLevel >= MAX_DEFENSE_LEVEL) {
            res.status(400).json({
              error: `Esta defensa ya alcanzó su nivel máximo (Nivel ${MAX_DEFENSE_LEVEL}).`,
            });
            return;
          }
          const nowTs = Date.now();
          if (def.upgradeCompletesAt && nowTs < def.upgradeCompletesAt) {
            const remText = formatUpgradeCountdown(def.upgradeCompletesAt - nowTs);
            res.status(400).json({
              error: `Esta defensa ya está mejorando a Nivel ${def.upgradeTargetLevel || curLevel + 1} (${remText} restantes).`,
            });
            return;
          }
          const currentDefStats = getDefenseStatsForBaseLevel(def.typeId, base.level, curLevel);
          if (
            player.blocks < currentDefStats.upgradeCostBlocks ||
            player.crystals < currentDefStats.upgradeCostCrystals
          ) {
            res.status(400).json({
              error: `Requiere ${currentDefStats.upgradeCostBlocks} Block y ${currentDefStats.upgradeCostCrystals} Cristales.`,
            });
            return;
          }
          player.blocks -= currentDefStats.upgradeCostBlocks;
          player.crystals -= currentDefStats.upgradeCostCrystals;
          const durationMs = getDefenseUpgradeDurationMs(def.typeId);
          const durationSec = getDefenseUpgradeDurationSec(def.typeId);
          const targetLevel = curLevel + 1;
          def.upgradeStartedAt = nowTs;
          def.upgradeCompletesAt = nowTs + durationMs;
          def.upgradeTargetLevel = targetLevel;

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `${DEFENSE_CATALOG[def.typeId].name} mejorando a Nivel ${targetLevel} (${durationSec}s para completar aumento de nivel).`,
          });
          return;
        }

        case 'select_zone': {
          if (player.baseId) {
            const ownedBase = world.bases.find(
              (b) => b.id === player.baseId && b.ownerId === player.id && !b.isDestroyed
            );
            if (ownedBase) {
              res.status(400).json({
                error: `Ya perteneces a la Zona ${getBaseZoneId(ownedBase)} con tu Base Estelar ${ownedBase.name}. No puedes cambiar de zona.`,
              });
              return;
            }
          }
          const targetZoneId = normalizeZoneId(payload?.zoneId, 1);
          const zoneOpenCheck = canPurchaseBaseInZone(
            world.bases,
            targetZoneId,
            Date.now(),
            world.zoneActivationOverrides
          );
          if (!zoneOpenCheck.allowed) {
            res.status(400).json({
              error:
                zoneOpenCheck.reason ||
                `La Zona ${targetZoneId} aún no está habilitada para comprar base.`,
            });
            return;
          }
          player.zoneId = targetZoneId;
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            zoneId: targetZoneId,
            world: buildFullWorldObject(targetZoneId, player.id),
            message: `Zona ${targetZoneId} seleccionada para explorar y adquirir tu Base Estelar.`,
          });
          return;
        }

        case 'upgrade_ships_batch': {
          const rawIds: string[] = Array.isArray(payload?.shipIds)
            ? payload.shipIds.map((id: unknown) => String(id || '').trim()).filter(Boolean)
            : [];
          const uniqueIds: string[] = Array.from(new Set(rawIds));
          if (uniqueIds.length === 0) {
            res.status(400).json({ error: 'Selecciona al menos una nave para subir de nivel.' });
            return;
          }
          const nowTs = Date.now();
          const ownedMap = new Map<string, ShipInstance>();
          for (const s of world.ships) {
            if (s.ownerId === player.id && s.energy > 0) {
              ownedMap.set(s.id, s);
            }
          }
          const selectedShips: ShipInstance[] = [];
          for (const sid of uniqueIds) {
            const found = ownedMap.get(sid);
            if (found) selectedShips.push(found);
          }
          if (selectedShips.length === 0) {
            res.status(404).json({ error: 'No se encontraron naves válidas en tu flota.' });
            return;
          }
          const batchSummary = calculateBatchShipUpgradeCost(selectedShips, nowTs);
          const eligibleCount = batchSummary.eligibleIds.length;
          const skippedCount = batchSummary.skippedIds.length;
          if (eligibleCount === 0) {
            res.status(400).json({
              error: 'Ninguna de las naves seleccionadas puede subir de nivel (ya están en nivel máximo o mejorando).',
            });
            return;
          }
          if (
            player.blocks < batchSummary.totalBlocks ||
            player.crystals < batchSummary.totalCrystals
          ) {
            res.status(400).json({
              error: `Requiere ${batchSummary.totalBlocks.toLocaleString()} Block y ${batchSummary.totalCrystals.toLocaleString()} Cristales para mejorar ${eligibleCount} naves.`,
            });
            return;
          }
          player.blocks -= batchSummary.totalBlocks;
          player.crystals -= batchSummary.totalCrystals;
          const eligibleSet = new Set(batchSummary.eligibleIds);
          for (const ship of selectedShips) {
            if (!eligibleSet.has(ship.id)) continue;
            const durationMs = getShipUpgradeDurationMs(ship.typeId);
            ship.upgradeStartedAt = nowTs;
            ship.upgradeCompletesAt = nowTs + durationMs;
            ship.upgradeTargetLevel = ship.level + 1;
          }
          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            upgradedCount: eligibleCount,
            skippedCount,
            totalBlocks: batchSummary.totalBlocks,
            totalCrystals: batchSummary.totalCrystals,
            message: `Iniciado aumento de nivel simultáneo para ${eligibleCount} nave(s) (-${batchSummary.totalBlocks.toLocaleString()} Block, -${batchSummary.totalCrystals.toLocaleString()} Cristales).`,
          });
          return;
        }

        case 'upgrade_defenses_batch': {
          const base = world.bases.find((b) => b.id === player.baseId && b.ownerId === player.id);
          if (!base || base.isDestroyed) {
            res.status(400).json({ error: 'Primero adquiere una Base Estelar operativa.' });
            return;
          }
          const rawIds: string[] = Array.isArray(payload?.defenseIds)
            ? payload.defenseIds.map((id: unknown) => String(id || '').trim()).filter(Boolean)
            : [];
          const uniqueIds: string[] = Array.from(new Set(rawIds));
          if (uniqueIds.length === 0) {
            res.status(400).json({ error: 'Selecciona al menos una defensa para subir de nivel.' });
            return;
          }
          const nowTs = Date.now();
          const defMap = new Map(base.defenses.map((d) => [d.id, d]));
          const selectedDefs = uniqueIds
            .map((id) => defMap.get(id))
            .filter((d): d is NonNullable<typeof d> => Boolean(d));
          if (selectedDefs.length === 0) {
            res.status(404).json({ error: 'No se encontraron defensas válidas en tu base.' });
            return;
          }
          const batchSummary = calculateBatchDefenseUpgradeCost(selectedDefs, base.level, nowTs);
          const eligibleCount = batchSummary.eligibleIds.length;
          const skippedCount = batchSummary.skippedIds.length;
          if (eligibleCount === 0) {
            res.status(400).json({
              error: 'Ninguna de las defensas seleccionadas puede subir de nivel (ya están en nivel máximo o mejorando).',
            });
            return;
          }
          if (
            player.blocks < batchSummary.totalBlocks ||
            player.crystals < batchSummary.totalCrystals
          ) {
            res.status(400).json({
              error: `Requiere ${batchSummary.totalBlocks.toLocaleString()} Block y ${batchSummary.totalCrystals.toLocaleString()} Cristales para mejorar ${eligibleCount} defensas.`,
            });
            return;
          }
          player.blocks -= batchSummary.totalBlocks;
          player.crystals -= batchSummary.totalCrystals;
          const eligibleSet = new Set(batchSummary.eligibleIds);
          for (const def of selectedDefs) {
            if (!eligibleSet.has(def.id)) continue;
            const durationMs = getDefenseUpgradeDurationMs(def.typeId);
            def.upgradeStartedAt = nowTs;
            def.upgradeCompletesAt = nowTs + durationMs;
            def.upgradeTargetLevel = (def.level || 1) + 1;
          }
          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            upgradedCount: eligibleCount,
            skippedCount,
            totalBlocks: batchSummary.totalBlocks,
            totalCrystals: batchSummary.totalCrystals,
            message: `Iniciado aumento de nivel simultáneo para ${eligibleCount} defensa(s) (-${batchSummary.totalBlocks.toLocaleString()} Block, -${batchSummary.totalCrystals.toLocaleString()} Cristales).`,
          });
          return;
        }

        case 'auto_distribute_defenses': {
          const base = world.bases.find((b) => b.id === player.baseId && b.ownerId === player.id);
          if (!base || base.isDestroyed) {
            res.status(400).json({ error: 'Primero adquiere una Base Estelar operativa.' });
            return;
          }
          const rawIds: string[] = Array.isArray(payload?.defenseIds)
            ? payload.defenseIds.map((id: unknown) => String(id || '').trim()).filter(Boolean)
            : [];
          const uniqueIds: string[] = Array.from(new Set(rawIds));
          if (uniqueIds.length === 0) {
            res.status(400).json({
              error: 'Selecciona al menos una defensa para distribuir automáticamente en el umbral de tu base.',
            });
            return;
          }
          const caps = getBaseCapacities(base.level);
          const placements = computeRandomDefenseDistribution({
            selectedDefenseIds: uniqueIds,
            allDefenses: base.defenses,
            maxDefenseRadius: caps.maxDefenseRadius,
          });
          if (placements.length === 0) {
            res.status(404).json({ error: 'No se encontraron defensas válidas para reubicar.' });
            return;
          }
          const placementMap = new Map(placements.map((p) => [p.id, p]));
          let movedCount = 0;
          for (const def of base.defenses) {
            const nextPos = placementMap.get(def.id);
            if (!nextPos) continue;
            def.angleRad = nextPos.angleRad;
            def.aimAngleRad = nextPos.angleRad;
            def.distance = nextPos.distance;
            def.placement = nextPos.placement;
            movedCount += 1;
          }
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            movedCount,
            message: `${movedCount} defensa(s) distribuidas automáticamente al azar dentro del umbral de tu base (radio ${caps.maxDefenseRadius} u).`,
          });
          return;
        }

        case 'buy_defense': {
          const base = world.bases.find((b) => b.id === player.baseId);
          if (!base) {
            res.status(400).json({ error: 'Primero adquiere una Base Estelar.' });
            return;
          }
          const typeId = payload?.typeId as DefenseTypeId;
          const spec = DEFENSE_CATALOG[typeId];
          if (!spec) {
            res.status(400).json({ error: 'Tipo de defensa inválido.' });
            return;
          }
          if (!Array.isArray(base.defenseBuildQueue)) {
            base.defenseBuildQueue = [];
          }
          const caps = getBaseCapacities(base.level);
          const totalDefensesCount = base.defenses.length + base.defenseBuildQueue.length;
          if (totalDefensesCount >= caps.maxDefenses) {
            res.status(400).json({
              error: `Capacidad máxima de defensas alcanzada (${caps.maxDefenses} en Nivel ${base.level}). Sube de nivel tu base (+4 defensas/nivel).`,
            });
            return;
          }
          if (player.blocks < spec.costBlocks || player.crystals < spec.buildCrystals) {
            res.status(400).json({
              error: `Requiere ${spec.costBlocks} Block y ${spec.buildCrystals} Cristales Energéticos.`,
            });
            return;
          }
          player.blocks -= spec.costBlocks;
          player.crystals -= spec.buildCrystals;

          const idx = totalDefensesCount;
          const requestedDistance =
            typeof payload?.distance === 'number' && Number.isFinite(payload.distance)
              ? payload.distance
              : null;
          const requestedAngle =
            typeof payload?.angleRad === 'number' && Number.isFinite(payload.angleRad)
              ? payload.angleRad
              : (idx * Math.PI * 2) / Math.max(6, Math.min(18, totalDefensesCount + 1));

          let defaultDistance = 88;
          if (spec.placement === 'perimeter') {
            const perimCount =
              base.defenses.filter((d) => d.placement === 'perimeter').length +
              base.defenseBuildQueue.filter((d) => d.placement === 'perimeter').length;
            const ringSpan = Math.max(0, caps.maxDefenseRadius - MIN_DEFENSE_PLACEMENT_RADIUS);
            const ringFactor = perimCount <= 1 ? 0 : ((perimCount * 0.37) % 1);
            defaultDistance = Math.round(
              MIN_DEFENSE_PLACEMENT_RADIUS + ringSpan * Math.min(1, 0.35 + ringFactor * 0.65)
            );
          }

          const combinedExistingDefenses = [
            ...base.defenses,
            ...base.defenseBuildQueue.map((q) => ({
              id: q.id,
              typeId: q.typeId,
              angleRad: q.angleRad,
              distance: q.distance,
            })),
          ];

          const resolved = resolveNonOverlappingDefensePolar({
            typeId,
            desiredAngleRad: requestedAngle,
            desiredDistance: requestedDistance !== null ? requestedDistance : defaultDistance,
            maxDefenseRadius: caps.maxDefenseRadius,
            existingDefenses: combinedExistingDefenses,
          });

          const nowTs = Date.now();
          const durationMs = getDefenseBuildDurationMs(typeId);
          const newDefId = `${base.id}-def-${nowTs}-${idx}`;
          base.defenseBuildQueue.push({
            id: newDefId,
            typeId,
            placement: resolved.distance <= 115 ? 'attached' : 'perimeter',
            angleRad: resolved.angleRad,
            distance: resolved.distance,
            startedAt: nowTs,
            completesAt: nowTs + durationMs,
            durationMs,
          });
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            defenseId: newDefId,
            message: `${spec.name} en construcción (${spec.buildTimeSec}s para desplegarse a ${resolved.distance} u de tu base).`,
          });
          return;
        }

        case 'relocate_defense': {
          const base = world.bases.find((b) => b.id === player.baseId);
          if (!base) {
            res.status(400).json({ error: 'Primero adquiere una Base Estelar.' });
            return;
          }
          const defenseId = String(payload?.defenseId || '');
          const def = base.defenses.find((d) => d.id === defenseId);
          if (!def) {
            res.status(404).json({ error: 'Arma de defensa no encontrada en tu base.' });
            return;
          }
          const caps = getBaseCapacities(base.level);
          const requestedAngle =
            typeof payload?.angleRad === 'number' && Number.isFinite(payload.angleRad)
              ? payload.angleRad
              : def.angleRad;
          const requestedDistance =
            typeof payload?.distance === 'number' && Number.isFinite(payload.distance)
              ? payload.distance
              : def.distance;

          const resolved = resolveNonOverlappingDefensePolar({
            typeId: def.typeId,
            desiredAngleRad: requestedAngle,
            desiredDistance: requestedDistance,
            maxDefenseRadius: caps.maxDefenseRadius,
            existingDefenses: base.defenses,
            excludeDefenseId: def.id,
          });

          def.angleRad = resolved.angleRad;
          def.aimAngleRad = resolved.angleRad;
          def.distance = resolved.distance;
          def.placement = resolved.distance <= 115 ? 'attached' : 'perimeter';

          const spec = DEFENSE_CATALOG[def.typeId];
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `${spec.name} reubicada a ${resolved.distance} u dentro del rango defensivo (${caps.maxDefenseRadius} u).`,
          });
          return;
        }

        case 'buy_cruiser_power':
        case 'activate_cruiser_power': {
          res.status(400).json({ error: 'La nave Cruser no cuenta con poderes especiales.' });
          return;
        }

        case 'fleet_order': {
          const order = payload?.order as
            | 'defend'
            | 'attack_base'
            | 'attack_move'
            | 'patrol'
            | 'orbit_base'
            | 'move';
          const targetBaseId = payload?.targetBaseId || null;
          const targetX = typeof payload?.targetX === 'number' ? payload.targetX : null;
          const targetY = typeof payload?.targetY === 'number' ? payload.targetY : null;
          const shipIds: string[] | null = Array.isArray(payload?.shipIds) ? payload.shipIds : null;

          const alliances = buildAlliancesMap();
          const warsMap = buildWarsMap();
          const playerZoneId = getPlayerZoneId(player);
          const zoneTitanus = getZoneTitanusState(playerZoneId);
          const isTitanusCurrentlyActive =
            zoneTitanus.phase === 'active' &&
            world.ships.some(
              (s) => s.isTitanus && s.energy > 0 && getShipZoneId(s) === playerZoneId
            );
          const activePlayerBattleRoomForOrder = world.warModeConfig?.enabled
            ? findPlayerActiveWarModeBattleRoom(player.id, world.activeBattleRooms)
            : null;
          if (order === 'attack_base' && targetBaseId) {
            if (isTitanusCurrentlyActive && !activePlayerBattleRoomForOrder) {
              res.status(400).json({
                error:
                  'Mientras la Super Nave Titanus está en la galaxia, todas las Bases Estelares son amigas y no se atacan entre sí. ¡Solo pueden atacar a Titanus!',
              });
              return;
            }
            const targetBase = world.bases.find((b) => b.id === targetBaseId);
            if (!targetBase) {
              res.status(404).json({ error: 'Base objetivo no encontrada.' });
              return;
            }
            if (world.warModeConfig?.enabled) {
              if (!activePlayerBattleRoomForOrder) {
                res.status(400).json({
                  error:
                    'En Modo Guerra activo, ningún usuario puede atacar a otro fuera del escenario de batalla. Selecciona la base y presiona "Atacar (Modo Guerra)" para entrar a la Sala de Batalla.',
                });
                return;
              }
              if (activePlayerBattleRoomForOrder.conclusionState) {
                res.status(400).json({
                  error: 'La batalla ya ha concluido y saldrás automáticamente en unos segundos.',
                });
                return;
              }
              const targetInSameRoom = activePlayerBattleRoomForOrder.participants.some(
                (p) => p.baseId === targetBase.id
              );
              if (!targetInSameRoom) {
                res.status(400).json({
                  error: 'Solo puedes atacar a bases enemigas que estén dentro de tu Sala de Batalla activa.',
                });
                return;
              }
            }
            if (getBaseZoneId(targetBase) !== playerZoneId) {
              res.status(400).json({
                error: 'No puedes atacar ni enviar naves hacia una Base Estelar de otra zona galáctica.',
              });
              return;
            }
            if (targetBase.isDestroyed || targetBase.energy <= 0) {
              res.status(400).json({
                error: 'Esta Base Estelar ya fue destruida y no puede ser atacada.',
              });
              return;
            }
            if (isOwnerUnderTruce(targetBase.ownerId)) {
              res.status(400).json({
                error: 'Esta Base Estelar está protegida por el Campo Magnético de Tregua (4 días). Nadie puede atacarla mientras lo tenga.',
              });
              return;
            }
            if (isOwnerUnderAwayMode(targetBase.ownerId)) {
              res.status(400).json({
                error: 'Esta Base Estelar está protegida por la Cúpula de Modo Ausente. No puede ser atacada mientras esté activa.',
              });
              return;
            }
            if (areOwnersAllied(player.id, targetBase.ownerId, alliances)) {
              res.status(400).json({
                error: 'Los miembros de un mismo Clan son aliados y no se atacan entre sí.',
              });
              return;
            }
            if (targetBase.ownerId && !areOwnersAtWar(player.id, targetBase.ownerId, warsMap)) {
              res.status(400).json({
                error: 'Para atacar una base primero debes declarar la guerra.',
              });
              return;
            }
          }

          if (order === 'attack_base' || (order === 'attack_move' && !isTitanusCurrentlyActive)) {
            breakPlayerTruceField(player);
            breakPlayerAwayModeOnAttack(player);
          }

          const orderedShips = world.ships.filter((s) => {
            if (s.ownerId !== player.id || s.energy <= 0) return false;
            if (SHIP_CATALOG[s.typeId].isHarvester) return false; // Recolectores siempre recolectan
            if (shipIds && shipIds.length > 0 && !shipIds.includes(s.id)) return false;
            return true;
          });

          // Sort heavy ships first (Cruser at center of formation, escorts around)
          orderedShips.sort(
            (a, b) => getShipSpacingRadius(b.typeId) - getShipSpacingRadius(a.typeId)
          );

          const targetBaseObj =
            order === 'attack_base' && targetBaseId
              ? world.bases.find((b) => b.id === targetBaseId) || null
              : null;

          if (targetBaseObj && orderedShips.length > 0) {
            if (targetBaseObj.ownerId) {
              propagateWarToTargetClanMembers({
                attackerId: player.id,
                targetPlayerId: targetBaseObj.ownerId,
                clans: world.clans || [],
                players: world.players,
                bidirectional: true,
              });
            }
            recordAttackHistoryEngagement({
              attackerId: player.id,
              defenderId: targetBaseObj.ownerId || targetBaseObj.id,
              defenderBaseOverride: targetBaseObj,
              targetKind: 'base',
            });
          }

          // Pre-compute patrol vector (clamped to MAX_PATROL_DISTANCE = 400 u) if order === 'patrol'
          let patrolDeltaX = 320;
          let patrolDeltaY = 0;
          let fleetCenterX = 0;
          let fleetCenterY = 0;
          if (orderedShips.length > 0) {
            fleetCenterX =
              orderedShips.reduce((acc, s) => acc + s.x, 0) / Math.max(1, orderedShips.length);
            fleetCenterY =
              orderedShips.reduce((acc, s) => acc + s.y, 0) / Math.max(1, orderedShips.length);
          }
          if (order === 'patrol' && orderedShips.length > 0) {
            if (targetX !== null && targetY !== null) {
              const rawDx = targetX - fleetCenterX;
              const rawDy = targetY - fleetCenterY;
              const rawLen = Math.hypot(rawDx, rawDy);
              const clampedLen = Math.min(MAX_PATROL_DISTANCE, Math.max(85, rawLen));
              const dirX = rawLen > 1 ? rawDx / rawLen : 1;
              const dirY = rawLen > 1 ? rawDy / rawLen : 0;
              patrolDeltaX = dirX * clampedLen;
              patrolDeltaY = dirY * clampedLen;
            }
          }

          // Si la orden es orbit_base o defend, garantizar que máximo 5 naves de combate orbiten alrededor de la base (además de recolectoras)
          if (order === 'orbit_base' || order === 'defend') {
            const orderedSet = new Set(orderedShips.map((s) => s.id));
            const otherOrbiting = world.ships.filter(
              (s) =>
                s.ownerId === player.id &&
                s.energy > 0 &&
                !SHIP_CATALOG[s.typeId].isHarvester &&
                !orderedSet.has(s.id) &&
                (s.order === 'orbit_base' || s.order === 'defend')
            );
            const slotsForOrdered = Math.min(MAX_BASE_ORBITING_WARSHIPS, orderedShips.length);
            const allowedRemainingOther = Math.max(0, MAX_BASE_ORBITING_WARSHIPS - slotsForOrdered);
            if (otherOrbiting.length > allowedRemainingOther) {
              for (let k = allowedRemainingOther; k < otherOrbiting.length; k++) {
                const demoted = otherOrbiting[k];
                const hb = world.bases.find((b) => b.id === demoted.baseId);
                const ang = hb
                  ? Math.atan2(demoted.y - hb.y, demoted.x - hb.x)
                  : (k * Math.PI) / 3;
                demoted.order = 'move';
                demoted.isDisengagingMove = false;
                demoted.targetX = hb ? Math.round(hb.x + Math.cos(ang) * 410) : demoted.x;
                demoted.targetY = hb ? Math.round(hb.y + Math.sin(ang) * 410) : demoted.y;
                delete demoted.patrolStartX;
                delete demoted.patrolStartY;
              }
            }
          }

          const now = Date.now();
          let updatedCount = 0;
          for (let idx = 0; idx < orderedShips.length; idx++) {
            const s = orderedShips[idx];
            const exceedsBaseOrbitLimit =
              (order === 'orbit_base' || order === 'defend') && idx >= MAX_BASE_ORBITING_WARSHIPS;
            const effectiveOrder = exceedsBaseOrbitLimit ? 'move' : order;

            s.order = effectiveOrder;
            s.targetBaseId = effectiveOrder === 'attack_base' ? targetBaseId : null;
            s.lastUnderFireAt = 0;
            s.lastAttackerShipId = null;
            s.lastAttackerBaseId = null;
            s.isDisengagingMove = effectiveOrder === 'move';

            // Reset patrol/orbit fields when switching out of patrol or orbit_base
            if (effectiveOrder !== 'patrol' && effectiveOrder !== 'orbit_base') {
              delete s.patrolStartX;
              delete s.patrolStartY;
              delete s.patrolEndX;
              delete s.patrolEndY;
              delete s.patrolDirection;
              delete s.patrolUntil;
            }

            if (exceedsBaseOrbitLimit) {
              // Las naves adicionales por encima del límite de 5 que orbitan la base se estacionan en un Escuadrón Táctico ordenado en filas
              const homeBase = world.bases.find((b) => b.id === s.baseId);
              if (homeBase) {
                const extraIdx = idx - MAX_BASE_ORBITING_WARSHIPS;
                const standbyPos = getBaseStandbySquadronPosition(
                  homeBase.x,
                  homeBase.y,
                  homeBase.crystalNode.x,
                  homeBase.crystalNode.y,
                  extraIdx,
                  s.typeId
                );
                const tx = standbyPos.x;
                const ty = standbyPos.y;
                s.targetX = tx;
                s.targetY = ty;
                const dx = tx - s.x;
                const dy = ty - s.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 5) {
                  s.angle = Math.atan2(dy, dx);
                  s.vx = (dx / dist) * s.speed;
                  s.vy = (dy / dist) * s.speed;
                }
              } else {
                s.targetX = s.x;
                s.targetY = s.y;
              }
            } else if ((effectiveOrder === 'move' || effectiveOrder === 'attack_move') && targetX !== null && targetY !== null) {
              const headingToTarget = Math.atan2(targetY - fleetCenterY, targetX - fleetCenterX);
              const sqOffset = getFleetSquadronFormationOffset(
                idx,
                orderedShips.length,
                s.typeId,
                headingToTarget
              );
              const clampedDest = clampPointToZoneBounds(
                targetX + sqOffset.offsetX,
                targetY + sqOffset.offsetY,
                playerZoneId,
                200
              );
              let tx = clampedDest.x;
              let ty = clampedDest.y;
              const activePlayerBattleRoom = world.warModeConfig?.enabled
                ? findPlayerActiveWarModeBattleRoom(player.id, world.activeBattleRooms)
                : null;
              // En escenario de batalla NO hay impedimento de perímetro de base (aliada o no).
              // Fuera de batalla (y sin tregua global de Titanus), impedir entrar al perímetro de una base sin guerra declarada.
              if (!activePlayerBattleRoom && !isTitanusCurrentlyActive) {
                for (const b of world.bases) {
                  if (getBaseZoneId(b) !== playerZoneId) continue;
                  if (!b.ownerId || b.ownerId === player.id || b.isDestroyed) continue;
                  if (
                    !shouldClampShipOutsideBaseDefensePerimeter({
                      isInBattleRoom: false,
                      isTitanusActiveInZone: isTitanusCurrentlyActive,
                      isOwnerAtWarWithBase: areOwnersAtWar(player.id, b.ownerId, warsMap),
                    })
                  ) {
                    continue;
                  }
                  const clamped = clampPointOutsideBaseDefensePerimeter(
                    tx,
                    ty,
                    b.x,
                    b.y,
                    b.level,
                    getShipSpacingRadius(s.typeId) + 12
                  );
                  if (clamped.wasClamped) {
                    tx = clamped.x;
                    ty = clamped.y;
                  }
                }
              }
              const finalClampedDest = clampPointToZoneBounds(tx, ty, playerZoneId, 200);
              tx = finalClampedDest.x;
              ty = finalClampedDest.y;
              if (activePlayerBattleRoom) {
                const arenaClamped = clampPointToWarModeBattleArena(
                  tx,
                  ty,
                  activePlayerBattleRoom.arenaBounds,
                  40
                );
                tx = arenaClamped.x;
                ty = arenaClamped.y;
              } else if (
                shouldEnforceWarModeOutsideBattleShipPerimeter({
                  warModeConfig: world.warModeConfig,
                  isPlayerInActiveBattle: false,
                  isTitanusActiveInZone: isTitanusCurrentlyActive,
                })
              ) {
                const homeBase = world.bases.find(
                  (b) => b.id === s.baseId || b.ownerId === player.id
                );
                if (homeBase) {
                  const perimClamped = clampPointToPlayerHomeBasePerimeter({
                    x: tx,
                    y: ty,
                    baseX: homeBase.x,
                    baseY: homeBase.y,
                    maxRadiusU: normalizeAdminWarModeConfig(world.warModeConfig)
                      .outsideBattleShipPerimeterRadiusU,
                  });
                  tx = perimClamped.x;
                  ty = perimClamped.y;
                }
              }
              s.targetX = tx;
              s.targetY = ty;
              const dx = tx - s.x;
              const dy = ty - s.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 5) {
                s.angle = Math.atan2(dy, dx);
                s.vx = (dx / dist) * s.speed;
                s.vy = (dy / dist) * s.speed;
              }
            } else if (effectiveOrder === 'patrol') {
              const patrolHeading = Math.atan2(patrolDeltaY, patrolDeltaX);
              const sqOffset = getFleetSquadronFormationOffset(
                idx,
                orderedShips.length,
                s.typeId,
                patrolHeading
              );
              const formOffsetX = sqOffset.offsetX;
              const formOffsetY = sqOffset.offsetY;
              const startX = Math.round(
                orderedShips.length === 1 ? s.x : fleetCenterX + formOffsetX
              );
              const startY = Math.round(
                orderedShips.length === 1 ? s.y : fleetCenterY + formOffsetY
              );
              const clampedPatrolEnd = clampPointToZoneBounds(
                Math.round(startX + patrolDeltaX),
                Math.round(startY + patrolDeltaY),
                playerZoneId,
                200
              );
              let endX = Math.round(clampedPatrolEnd.x);
              let endY = Math.round(clampedPatrolEnd.y);
              const activePlayerBattleRoom = world.warModeConfig?.enabled
                ? findPlayerActiveWarModeBattleRoom(player.id, world.activeBattleRooms)
                : null;
              if (activePlayerBattleRoom) {
                const arenaClamped = clampPointToWarModeBattleArena(
                  endX,
                  endY,
                  activePlayerBattleRoom.arenaBounds,
                  40
                );
                endX = Math.round(arenaClamped.x);
                endY = Math.round(arenaClamped.y);
              } else if (
                shouldEnforceWarModeOutsideBattleShipPerimeter({
                  warModeConfig: world.warModeConfig,
                  isPlayerInActiveBattle: false,
                  isTitanusActiveInZone: isTitanusCurrentlyActive,
                })
              ) {
                const homeBase = world.bases.find(
                  (b) => b.id === s.baseId || b.ownerId === player.id
                );
                if (homeBase) {
                  const perimClamped = clampPointToPlayerHomeBasePerimeter({
                    x: endX,
                    y: endY,
                    baseX: homeBase.x,
                    baseY: homeBase.y,
                    maxRadiusU: normalizeAdminWarModeConfig(world.warModeConfig)
                      .outsideBattleShipPerimeterRadiusU,
                  });
                  endX = Math.round(perimClamped.x);
                  endY = Math.round(perimClamped.y);
                }
              }
              s.patrolStartX = startX;
              s.patrolStartY = startY;
              s.patrolEndX = endX;
              s.patrolEndY = endY;
              s.patrolDirection = 'to_end';
              s.patrolUntil = now + MAX_PATROL_DURATION_MS;
              s.targetX = endX;
              s.targetY = endY;
              const dx = endX - s.x;
              const dy = endY - s.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 5) {
                s.angle = Math.atan2(dy, dx);
                s.vx = (dx / dist) * s.speed;
                s.vy = (dy / dist) * s.speed;
              }
            } else if (effectiveOrder === 'orbit_base') {
              s.targetX = null;
              s.targetY = null;
              delete s.patrolEndX;
              delete s.patrolEndY;
              delete s.patrolDirection;
              delete s.patrolUntil;
              const homeBase = world.bases.find((b) => b.id === s.baseId);
              if (homeBase) {
                const orbitCohortCount = Math.min(MAX_BASE_ORBITING_WARSHIPS, orderedShips.length);
                const baseAngle = Math.atan2(s.y - homeBase.y, s.x - homeBase.x);
                const initialOrbitAngle =
                  orbitCohortCount <= 1
                    ? baseAngle
                    : baseAngle + (idx * Math.PI * 2) / orbitCohortCount;
                const orbitRad = 268 + (idx % 2) * 34 + getShipSpacingRadius(s.typeId) * 0.5;
                s.patrolStartX = initialOrbitAngle;
                s.patrolStartY = orbitRad;
                const dx = homeBase.x - s.x;
                const dy = homeBase.y - s.y;
                const dist = Math.hypot(dx, dy);
                if (dist > orbitRad + 90) {
                  s.angle = Math.atan2(dy, dx);
                  s.vx = (dx / dist) * s.speed;
                  s.vy = (dy / dist) * s.speed;
                } else {
                  const tangentAng = initialOrbitAngle + Math.PI / 2;
                  s.angle = tangentAng;
                  s.vx = Math.cos(tangentAng) * s.speed;
                  s.vy = Math.sin(tangentAng) * s.speed;
                }
              }
            } else if (order === 'attack_base' && targetBaseObj) {
              const shipRad = getShipSpacingRadius(s.typeId);
              const distToTargetBase = Math.hypot(targetBaseObj.x - s.x, targetBaseObj.y - s.y);
              const moveProfile = computeShipBattleMovementProfile({
                shipTypeId: s.typeId,
                distFromTarget: distToTargetBase,
                minPhysicalStandoffU: 240 + shipRad,
                unitStatsConfig: world.unitStatsConfig,
              });
              const standoff = Math.max(240 + shipRad, moveProfile.standoffDistanceU);
              if (distToTargetBase <= moveProfile.effectiveAttackRange * 0.94) {
                // La nave ya está dentro de su radio de ataque frente a la base: mantiene su posición sin retroceder ni desviarse
                s.targetX = Math.round(s.x);
                s.targetY = Math.round(s.y);
                s.angle = Math.atan2(targetBaseObj.y - s.y, targetBaseObj.x - s.x);
                s.vx = 0;
                s.vy = 0;
              } else {
                const approachAng = Math.atan2(
                  fleetCenterY - targetBaseObj.y,
                  fleetCenterX - targetBaseObj.x
                );
                const maxArc = Math.min(Math.PI * 0.65, (orderedShips.length - 1) * 0.12);
                const arcOffset =
                  orderedShips.length <= 1
                    ? 0
                    : (idx / Math.max(1, orderedShips.length - 1) - 0.5) * maxArc;
                const rowRingOffset = Math.floor(idx / 7) * (48 + shipRad * 0.6);
                const tx = Math.round(
                  targetBaseObj.x + Math.cos(approachAng + arcOffset) * (standoff + rowRingOffset)
                );
                const ty = Math.round(
                  targetBaseObj.y + Math.sin(approachAng + arcOffset) * (standoff + rowRingOffset)
                );
                s.targetX = tx;
                s.targetY = ty;
                const dx = tx - s.x;
                const dy = ty - s.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 5) {
                  s.angle = Math.atan2(dy, dx);
                  s.vx = (dx / dist) * s.speed;
                  s.vy = (dy / dist) * s.speed;
                }
              }
            } else {
              s.targetX = null;
              s.targetY = null;
            }
            updatedCount += 1;
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true, false);
          const orderLabel =
            order === 'attack_base'
              ? 'Ataque a Base'
              : order === 'attack_move'
              ? 'Atacar en Ruta [F]'
              : order === 'patrol'
              ? 'Vigilar Sector (máx 400 u · 24h) [V]'
              : order === 'orbit_base'
              ? 'Girar alrededor de la Base [G]'
              : order === 'move'
              ? 'Desplazamiento'
              : 'Defensa de Base';
          res.json({
            ok: true,
            message: `Orden táctica (${orderLabel}) enviada a ${updatedCount} naves de guerra.`,
          });
          return;
        }

        case 'declare_war': {
          const rawBaseId = payload?.targetBaseId ? String(payload.targetBaseId) : null;
          const rawPlayerId = payload?.targetPlayerId ? String(payload.targetPlayerId) : null;
          let targetBase = rawBaseId
            ? world.bases.find((b) => b.id === rawBaseId) || null
            : null;
          let targetPlayer = rawPlayerId ? world.players[rawPlayerId] || null : null;

          if (!targetPlayer && targetBase?.ownerId) {
            targetPlayer = world.players[targetBase.ownerId] || null;
          }
          if (!targetBase && targetPlayer?.baseId) {
            targetBase = world.bases.find((b) => b.id === targetPlayer!.baseId) || null;
          }

          if (!targetPlayer || targetPlayer.id === player.id) {
            res.status(400).json({ error: 'Selecciona la base o comandante de otro usuario para declarar la guerra.' });
            return;
          }
          if (!targetBase) {
            res.status(400).json({ error: 'El comandante objetivo no posee una Base Estelar activa.' });
            return;
          }
          if (getBaseZoneId(targetBase) !== getPlayerZoneId(player)) {
            res.status(400).json({
              error: 'Solo puedes declarar la guerra a comandantes dentro de tu misma zona galáctica.',
            });
            return;
          }
          if (targetBase.isDestroyed || targetBase.energy <= 0) {
            res.status(400).json({ error: 'Esta Base Estelar ya fue destruida.' });
            return;
          }

          const alliances = buildAlliancesMap();
          if (areOwnersAllied(player.id, targetPlayer.id, alliances)) {
            res.status(400).json({
              error: 'Los jugadores de un mismo Clan son aliados y no se atacan entre sí.',
            });
            return;
          }

          if (isOwnerUnderTruce(targetPlayer.id)) {
            res.status(400).json({
              error: `${targetPlayer.username} está cubierto por el Campo Magnético de Tregua (4 días). Nadie puede atacarlo mientras lo tenga.`,
            });
            return;
          }
          if (isOwnerUnderAwayMode(targetPlayer.id)) {
            res.status(400).json({
              error: `${targetPlayer.username} tiene activa la Cúpula de Modo Ausente. No puede ser atacado mientras esté en Modo Ausente.`,
            });
            return;
          }

          if (!Array.isArray(player.declaredWarOnIds)) {
            player.declaredWarOnIds = [];
          }
          const alreadyDeclaredByMe = player.declaredWarOnIds.includes(targetPlayer.id);
          const alreadyAtWar = areOwnersAtWar(player.id, targetPlayer.id, buildWarsMap());

          const isWarModeEnabled = Boolean(world.warModeConfig?.enabled);
          const myBase = player.baseId
            ? world.bases.find((b) => b.id === player.baseId) || null
            : null;

          if (isWarModeEnabled) {
            if (!myBase || myBase.isDestroyed || myBase.energy <= 0) {
              res.status(400).json({
                error:
                  'Debes poseer una Base Estelar activa para atacar y entrar al escenario de batalla del Modo Guerra.',
              });
              return;
            }
            const existingMyRoom = findPlayerActiveWarModeBattleRoom(
              player.id,
              world.activeBattleRooms
            );
            const existingTargetRoom = findPlayerActiveWarModeBattleRoom(
              targetPlayer.id,
              world.activeBattleRooms
            );
            if (
              existingMyRoom &&
              (!existingTargetRoom || existingMyRoom.id !== existingTargetRoom.id)
            ) {
              res.status(400).json({
                error:
                  'Ya te encuentras dentro de una Sala de Batalla activa. Debes culminar o retirarte de tu batalla actual antes de abrir otra.',
              });
              return;
            }
            if (
              existingTargetRoom &&
              (!existingMyRoom || existingMyRoom.id !== existingTargetRoom.id)
            ) {
              const warCfgJoin = normalizeAdminWarModeConfig(world.warModeConfig);
              const battleInteraction = evaluateOpenMapInBattleBaseInteraction({
                base: targetBase,
                currentPlayerId: player.id,
                currentPlayerClanId: player.clanId,
                currentPlayerZoneId: getPlayerZoneId(player),
                currentPlayerHasActiveBase: Boolean(myBase && !myBase.isDestroyed && myBase.energy > 0),
                activeBattleRooms: world.activeBattleRooms,
                clans: world.clans,
                warModeConfig: warCfgJoin,
              });

              if (
                battleInteraction.relation === 'enemy_battling_ally' &&
                battleInteraction.canEnterBattle &&
                battleInteraction.allySide &&
                myBase
              ) {
                const allySide = battleInteraction.allySide;
                const sideParticipants = existingTargetRoom.participants.filter(
                  (p) => p.side === allySide && !p.withdrawn
                );
                const opposingParticipants = existingTargetRoom.participants.filter(
                  (p) => p.side !== allySide && !p.withdrawn
                );
                const allyLeader =
                  sideParticipants.find((p) => p.isLeader) || sideParticipants[0];
                const opposingLeader =
                  opposingParticipants.find((p) => p.isLeader) || opposingParticipants[0];
                if (
                  allyLeader &&
                  opposingLeader &&
                  sideParticipants.length < warCfgJoin.maxPlayersPerSide
                ) {
                  const existingAlliesCount = sideParticipants.filter((p) => !p.isLeader).length;
                  const allySpawnPos = computeWarModeAllySpawnPosition({
                    allyAnchorX: allyLeader.battleX,
                    allyAnchorY: allyLeader.battleY,
                    opposingAnchorX: opposingLeader.battleX,
                    opposingAnchorY: opposingLeader.battleY,
                    allySlotIndex: existingAlliesCount + 1,
                    zoneId: existingTargetRoom.zoneId,
                    allyDistance: warCfgJoin.allySpawnDistanceU,
                  });

                  const joinNow = Date.now();
                  breakPlayerTruceField(player);
                  breakPlayerAwayModeOnAttack(player);

                  const newParticipant: WarModeBattleParticipant = {
                    playerId: player.id,
                    username: player.username,
                    clanId: player.clanId || null,
                    side: allySide,
                    isLeader: false,
                    baseId: myBase.id,
                    savedHomeX: myBase.x,
                    savedHomeY: myBase.y,
                    savedCrystalNodeX: myBase.crystalNode.x,
                    savedCrystalNodeY: myBase.crystalNode.y,
                    battleX: allySpawnPos.x,
                    battleY: allySpawnPos.y,
                    joinedAt: joinNow,
                    luminousPowerUntil: joinNow + WAR_MODE_LUMINOUS_POWER_DURATION_MS,
                  };

                  relocatePlayerEntitiesToBattleArena({
                    playerId: player.id,
                    base: myBase,
                    targetX: allySpawnPos.x,
                    targetY: allySpawnPos.y,
                  });

                  existingTargetRoom.participants.push(newParticipant);
                  existingTargetRoom.arenaBounds = computeWarModeBattleArenaBounds(
                    existingTargetRoom.participants,
                    warCfgJoin.arenaNavigationMarginU
                  );

                  if (!Array.isArray(player.declaredWarOnIds)) player.declaredWarOnIds = [];
                  for (const opp of opposingParticipants) {
                    if (!player.declaredWarOnIds.includes(opp.playerId)) {
                      player.declaredWarOnIds.push(opp.playerId);
                    }
                    const oppPlayer = world.players[opp.playerId];
                    if (oppPlayer) {
                      if (!Array.isArray(oppPlayer.declaredWarOnIds)) oppPlayer.declaredWarOnIds = [];
                      if (!oppPlayer.declaredWarOnIds.includes(player.id)) {
                        oppPlayer.declaredWarOnIds.push(player.id);
                      }
                    }
                    recordPvpCombatActivity(player.id, opp.playerId, joinNow);
                  }

                  for (const p of existingTargetRoom.participants) {
                    if (p.playerId === player.id) continue;
                    pushGalaxyMessage({
                      recipientId: p.playerId,
                      senderId: player.id,
                      senderName: player.username,
                      subject: `¡Refuerzo de Clan en Batalla! — ${player.username} se unió a 700 u`,
                      body: `El Comandante ${player.username} se ha integrado a la Sala de Batalla para apoyar a su aliado ${allyLeader.username} contra ${targetPlayer.username}.`,
                      category: 'war_declared',
                      urgent: p.side !== allySide,
                      read: false,
                      alertDismissed: p.side === allySide,
                      relatedBaseId: myBase.id,
                      relatedBaseName: myBase.name,
                      relatedBaseX: allySpawnPos.x,
                      relatedBaseY: allySpawnPos.y,
                    });
                  }

                  saveWorldToDisk(world);
                  broadcastStateSnapshot(true);
                  res.json({
                    ok: true,
                    battleRoomId: existingTargetRoom.id,
                    battleX: allySpawnPos.x,
                    battleY: allySpawnPos.y,
                    message: `¡Has ingresado a la Zona de Batalla contra ${targetPlayer.username} para apoyar a tu aliado ${allyLeader.username}!`,
                  });
                  return;
                }
              }

              if (battleInteraction.relation === 'enemy_battling_ally') {
                const blockedMsg =
                  battleInteraction.blockedReason === 'side_full'
                    ? `Esta base está en Zona de Batalla contra tu aliado, pero tu bando ya está lleno (${battleInteraction.allySideCount}/${battleInteraction.maxPlayersPerSide}).`
                    : battleInteraction.blockedReason === 'wrong_zone'
                    ? 'Esta base está en Zona de Batalla en otra zona galáctica.'
                    : 'No cumples las condiciones actuales de la batalla para ingresar.';
                res.status(400).json({ error: blockedMsg });
                return;
              }

              res.status(400).json({
                error: `${targetBase.name} (${targetPlayer.username}) está en Zona de Batalla. No se puede atacar a menos que esté combatiendo contra un aliado de tu clan y haya cupo disponible.`,
              });
              return;
            }
          } else {
            // Modo estándar: validar distancia mínima de declaración de guerra (4500 u de la mitad del límite del perímetro de defensa) antes de declararla
            if (!alreadyAtWar) {
              const myShips = world.ships.filter((s) => s.ownerId === player.id && s.energy > 0);
              const distCheck = canDeclareWarByFleetDistance(myShips, targetBase);
              if (!distCheck.allowed) {
                res.status(400).json({ error: distCheck.reason });
                return;
              }
            }
          }

          // Al declarar la guerra, si el jugador tenía activo su propio Campo Magnético de Tregua o Modo Ausente, se le quita automáticamente
          const brokeOwnTruce = breakPlayerTruceField(player);
          breakPlayerAwayModeOnAttack(player);
          const nowWarMs = Date.now();
          recordPvpCombatActivity(player.id, targetPlayer.id, nowWarMs);

          if (!alreadyDeclaredByMe) {
            player.declaredWarOnIds.push(targetPlayer.id);
          }

          // Si el jugador objetivo pertenece a un Clan, automáticamente entra en guerra con todos los integrantes de ese Clan
          const clanWarProp = propagateWarToTargetClanMembers({
            attackerId: player.id,
            targetPlayerId: targetPlayer.id,
            clans: world.clans || [],
            players: world.players,
            bidirectional: true,
          });
          for (const clanEnemyId of clanWarProp.affectedEnemyPlayerIds) {
            if (clanEnemyId !== targetPlayer.id) {
              recordPvpCombatActivity(player.id, clanEnemyId, nowWarMs);
            }
          }

          let openedBattleRoom: WarModeBattleRoom | null = null;
          if (isWarModeEnabled && myBase) {
            if (!Array.isArray(world.activeBattleRooms)) {
              world.activeBattleRooms = [];
            }
            if (!Array.isArray(targetPlayer.declaredWarOnIds)) {
              targetPlayer.declaredWarOnIds = [];
            }
            if (!targetPlayer.declaredWarOnIds.includes(player.id)) {
              targetPlayer.declaredWarOnIds.push(player.id);
            }
            const existingSharedRoom = findPlayerActiveWarModeBattleRoom(
              player.id,
              world.activeBattleRooms
            );
            if (!existingSharedRoom) {
              const battleZoneId = getBaseZoneId(targetBase);
              const defenderAnchorX = targetBase.x;
              const defenderAnchorY = targetBase.y;
              const otherBasesInZone = world.bases
                .filter(
                  (b) =>
                    getBaseZoneId(b) === battleZoneId &&
                    b.id !== myBase.id &&
                    b.id !== targetBase!.id
                )
                .map((b) => ({ id: b.id, x: b.x, y: b.y }));
              const warCfg = normalizeAdminWarModeConfig(world.warModeConfig);
              const attackerAnchor = computeWarModeAttackerAnchorPosition({
                defenderX: defenderAnchorX,
                defenderY: defenderAnchorY,
                preferredFromX: myBase.x,
                preferredFromY: myBase.y,
                zoneId: battleZoneId,
                attackDistance: warCfg.attackerSpawnDistanceU,
                otherBases: otherBasesInZone,
              });

              const attackerParticipant: WarModeBattleParticipant = {
                playerId: player.id,
                username: player.username,
                clanId: player.clanId || null,
                side: 'attackers',
                isLeader: true,
                baseId: myBase.id,
                savedHomeX: myBase.x,
                savedHomeY: myBase.y,
                savedCrystalNodeX: myBase.crystalNode.x,
                savedCrystalNodeY: myBase.crystalNode.y,
                battleX: attackerAnchor.x,
                battleY: attackerAnchor.y,
                joinedAt: nowWarMs,
                luminousPowerUntil: nowWarMs + WAR_MODE_LUMINOUS_POWER_DURATION_MS,
              };
              const defenderParticipant: WarModeBattleParticipant = {
                playerId: targetPlayer.id,
                username: targetPlayer.username,
                clanId: targetPlayer.clanId || null,
                side: 'defenders',
                isLeader: true,
                baseId: targetBase.id,
                savedHomeX: targetBase.x,
                savedHomeY: targetBase.y,
                savedCrystalNodeX: targetBase.crystalNode.x,
                savedCrystalNodeY: targetBase.crystalNode.y,
                battleX: defenderAnchorX,
                battleY: defenderAnchorY,
                joinedAt: nowWarMs,
                luminousPowerUntil: nowWarMs + WAR_MODE_LUMINOUS_POWER_DURATION_MS,
              };

              // Trasladar al atacante con su base, defensas y naves de guerra a la distancia configurada del defensor con poder luminoso
              relocatePlayerEntitiesToBattleArena({
                playerId: player.id,
                base: myBase,
                targetX: attackerAnchor.x,
                targetY: attackerAnchor.y,
              });

              const participants = [attackerParticipant, defenderParticipant];
              const arenaBounds = computeWarModeBattleArenaBounds(
                participants,
                warCfg.arenaNavigationMarginU
              );
              openedBattleRoom = {
                id: `war-room-${nowWarMs}-${Math.random().toString(36).slice(2, 7)}`,
                zoneId: battleZoneId,
                createdAt: nowWarMs,
                attackerLeaderId: player.id,
                attackerLeaderName: player.username,
                attackerClanId: player.clanId || null,
                defenderLeaderId: targetPlayer.id,
                defenderLeaderName: targetPlayer.username,
                defenderClanId: targetPlayer.clanId || null,
                attackerAnchorX: attackerAnchor.x,
                attackerAnchorY: attackerAnchor.y,
                defenderAnchorX,
                defenderAnchorY,
                arenaBounds,
                participants,
              };
              world.activeBattleRooms.push(openedBattleRoom);
            } else {
              openedBattleRoom = existingSharedRoom;
            }
          }

          if (!alreadyDeclaredByMe || openedBattleRoom) {
            // 1. Mensaje urgente y alerta parpadeante al usuario al que van a atacar
            pushGalaxyMessage({
              recipientId: targetPlayer.id,
              senderId: player.id,
              senderName: player.username,
              subject: isWarModeEnabled
                ? `¡ALERTA DE ATAQUE EN MODO GUERRA! — ${player.username} a 7,000 u`
                : `¡DECLARACIÓN DE GUERRA URGENTE! — ${player.username}`,
              body: isWarModeEnabled
                ? `¡Alerta de Batalla! El Comandante ${player.username}${myBase ? ` (Base ${myBase.name})` : ''} ha iniciado un ataque contra tu base ${targetBase.name} [${targetBase.x}, ${targetBase.y}] y ha aparecido con Poder Luminoso a 7,000 u en una Sala de Batalla dedicada. Si tienes aliados de clan, pueden integrarse a tu lado a 700 u (hasta 3 contra 3).`
                : `El Comandante ${player.username}${myBase ? ` (Base ${myBase.name} [${myBase.x}, ${myBase.y}])` : ''} te ha declarado formalmente la guerra contra tu base ${targetBase.name} [${targetBase.x}, ${targetBase.y}]. El perímetro defensivo ahora está abierto para combate directo.`,
              category: 'war_declared',
              urgent: true,
              read: false,
              alertDismissed: false,
              relatedBaseId: myBase ? myBase.id : targetBase.id,
              relatedBaseName: myBase ? myBase.name : targetBase.name,
              relatedBaseX: myBase ? myBase.x : targetBase.x,
              relatedBaseY: myBase ? myBase.y : targetBase.y,
            });

            if (targetPlayer.id.startsWith('faction-')) {
              pushGalaxyMessage({
                recipientId: player.id,
                senderId: targetPlayer.id,
                senderName: targetPlayer.username,
                subject: `¡ALERTA DE GUERRA ACTIVA! — ${targetPlayer.username}`,
                body: `Alerta de Guerra Confirmada: Has entrado en estado de guerra contra el Comandante ${targetPlayer.username} en la base ${targetBase.name} [${targetBase.x}, ${targetBase.y}]. Sus defensas y flotas responderán con fuego real.`,
                category: 'war_declared',
                urgent: true,
                read: false,
                alertDismissed: false,
                relatedBaseId: targetBase.id,
                relatedBaseName: targetBase.name,
                relatedBaseX: targetBase.x,
                relatedBaseY: targetBase.y,
              });
            }

            // 2. Alerta urgente a los miembros del Clan del defensor (y aliados diplomáticos)
            const notifiedDefenderSideIds = new Set<string>();
            const defenderClan = (world.clans || []).find(
              (c) =>
                (targetPlayer.clanId && c.id === targetPlayer.clanId) ||
                (Array.isArray(c.memberIds) && c.memberIds.includes(targetPlayer.id))
            );
            if (defenderClan && Array.isArray(defenderClan.memberIds)) {
              for (const clanMemberId of defenderClan.memberIds) {
                if (clanMemberId === player.id || clanMemberId === targetPlayer.id) continue;
                notifiedDefenderSideIds.add(clanMemberId);
                pushGalaxyMessage({
                  recipientId: clanMemberId,
                  senderId: player.id,
                  senderName: `Alerta de Clan · ${defenderClan.name}`,
                  subject: `¡ALERTA DE CLAN! Están atacando a tu aliado ${targetPlayer.username}`,
                  body: isWarModeEnabled
                    ? `¡Alerta Urgente de Clan! El Comandante ${player.username} está atacando a tu compañero de clan ${targetPlayer.username} en la Base ${targetBase.name} [${targetBase.x}, ${targetBase.y}]. Puedes integrarte a la Sala de Batalla (hasta 3 vs 3) con tu base, defensas y naves a 700 u de tu aliado pulsando el botón rojo parpadeante arriba a la derecha.`
                    : `¡Alerta de Clan! El Comandante ${player.username} ha declarado la guerra a tu compañero de clan ${targetPlayer.username} en la Base ${targetBase.name} [${targetBase.x}, ${targetBase.y}].`,
                  category: 'war_declared',
                  urgent: true,
                  read: false,
                  alertDismissed: false,
                  relatedBaseId: targetBase.id,
                  relatedBaseName: targetBase.name,
                  relatedBaseX: targetBase.x,
                  relatedBaseY: targetBase.y,
                });
              }
            }

            const targetAllies = Array.isArray(targetPlayer.alliedPlayerIds)
              ? targetPlayer.alliedPlayerIds
              : [];
            for (const allyId of targetAllies) {
              if (
                allyId === player.id ||
                allyId === targetPlayer.id ||
                notifiedDefenderSideIds.has(allyId)
              ) {
                continue;
              }
              pushGalaxyMessage({
                recipientId: allyId,
                senderId: player.id,
                senderName: 'Consejo Diplomático Galáctico',
                subject: `Aviso de Aliado: ${player.username} declaró la guerra a tu aliado ${targetPlayer.username}`,
                body: `Para tu conocimiento: El Comandante ${player.username} ha declarado la guerra a tu aliado ${targetPlayer.username} en la Base ${targetBase.name} [${targetBase.x}, ${targetBase.y}].`,
                category: 'war_declared',
                urgent: isWarModeEnabled,
                read: false,
                alertDismissed: !isWarModeEnabled,
                relatedBaseId: targetBase.id,
                relatedBaseName: targetBase.name,
                relatedBaseX: targetBase.x,
                relatedBaseY: targetBase.y,
              });
            }

            // 3. Alerta a los miembros del Clan del atacante (y aliados diplomáticos)
            const notifiedAttackerSideIds = new Set<string>();
            const attackerClan = (world.clans || []).find(
              (c) =>
                (player.clanId && c.id === player.clanId) ||
                (Array.isArray(c.memberIds) && c.memberIds.includes(player.id))
            );
            if (attackerClan && Array.isArray(attackerClan.memberIds)) {
              for (const clanMemberId of attackerClan.memberIds) {
                if (clanMemberId === player.id || clanMemberId === targetPlayer.id) continue;
                notifiedAttackerSideIds.add(clanMemberId);
                pushGalaxyMessage({
                  recipientId: clanMemberId,
                  senderId: player.id,
                  senderName: `Alerta de Clan · ${attackerClan.name}`,
                  subject: `¡BATALLA DE CLAN! Tu aliado ${player.username} atacó a ${targetPlayer.username}`,
                  body: isWarModeEnabled
                    ? `Tu compañero de clan ${player.username} ha iniciado una batalla en Modo Guerra contra ${targetPlayer.username} (${targetBase.name}). Puedes integrarte a la Sala de Batalla a 700 u de tu aliado con tu base, defensas y naves pulsando el botón rojo parpadeante arriba a la derecha (máximo 3 vs 3).`
                    : `Tu compañero de clan ${player.username} ha declarado la guerra contra ${targetPlayer.username} en la Base ${targetBase.name} [${targetBase.x}, ${targetBase.y}].`,
                  category: 'war_declared',
                  urgent: isWarModeEnabled,
                  read: false,
                  alertDismissed: !isWarModeEnabled,
                  relatedBaseId: targetBase.id,
                  relatedBaseName: targetBase.name,
                  relatedBaseX: targetBase.x,
                  relatedBaseY: targetBase.y,
                });
              }
            }

            const myAllies = Array.isArray(player.alliedPlayerIds) ? player.alliedPlayerIds : [];
            for (const allyId of myAllies) {
              if (
                allyId === player.id ||
                allyId === targetPlayer.id ||
                notifiedAttackerSideIds.has(allyId)
              ) {
                continue;
              }
              pushGalaxyMessage({
                recipientId: allyId,
                senderId: player.id,
                senderName: player.username,
                subject: `Aviso de Aliado: Tu aliado ${player.username} declaró la guerra a ${targetPlayer.username}`,
                body: `Para tu conocimiento: Tu aliado el Comandante ${player.username} ha declarado la guerra contra ${targetPlayer.username} en la Base ${targetBase.name} [${targetBase.x}, ${targetBase.y}].`,
                category: 'war_declared',
                urgent: false,
                read: false,
                alertDismissed: true,
                relatedBaseId: targetBase.id,
                relatedBaseName: targetBase.name,
                relatedBaseX: targetBase.x,
                relatedBaseY: targetBase.y,
              });
            }
          }

          // Si se solicita enviar la flota a atacar inmediatamente tras declarar la guerra (cuando no se acaba de reubicar a 7000u en Modo Guerra o si sendFleet=true explícito fuera de reubicación)
          let dispatchedCount = 0;
          if (payload?.sendFleet && !isWarModeEnabled) {
            const shipIds: string[] | null = Array.isArray(payload?.shipIds) ? payload.shipIds : null;
            const orderedShips = world.ships.filter((s) => {
              if (s.ownerId !== player.id || s.energy <= 0) return false;
              if (SHIP_CATALOG[s.typeId].isHarvester) return false;
              if (shipIds && shipIds.length > 0 && !shipIds.includes(s.id)) return false;
              return true;
            });
            for (let idx = 0; idx < orderedShips.length; idx++) {
              const s = orderedShips[idx];
              s.order = 'attack_base';
              s.targetBaseId = targetBase.id;
              s.isDisengagingMove = false;
              const ang = (idx * Math.PI * 2) / Math.max(1, orderedShips.length);
              const standoff = 240 + getShipSpacingRadius(s.typeId);
              s.targetX = Math.round(targetBase.x + Math.cos(ang) * standoff);
              s.targetY = Math.round(targetBase.y + Math.sin(ang) * standoff);
              dispatchedCount += 1;
            }
            if (dispatchedCount > 0) {
              recordAttackHistoryEngagement({
                attackerId: player.id,
                defenderId: targetPlayer.id,
                defenderBaseOverride: targetBase,
                targetKind: 'base',
              });
            }
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          const truceNote = brokeOwnTruce
            ? ' Tu Campo Magnético de Tregua se desactivó automáticamente al declarar la guerra.'
            : '';
          res.json({
            ok: true,
            battleRoomId: openedBattleRoom?.id || null,
            battleX: openedBattleRoom ? openedBattleRoom.attackerAnchorX : myBase?.x ?? null,
            battleY: openedBattleRoom ? openedBattleRoom.attackerAnchorY : myBase?.y ?? null,
            message:
              (openedBattleRoom
                ? `¡Modo Batalla Activado contra ${targetPlayer.username} (${targetBase.name})! Has aparecido con Poder Luminoso a 7,000 u en la Sala de Batalla (límite táctico 2,000 u).`
                : dispatchedCount > 0
                ? `¡Guerra declarada contra ${targetPlayer.username} (${targetBase.name})! ${dispatchedCount} naves enviadas al ataque.`
                : `¡Guerra declarada contra ${targetPlayer.username} (${targetBase.name})! Ahora puedes atacar su base y cruzar su perímetro.`) +
              truceNote,
          });
          return;
        }

        case 'war_mode_join_battle': {
          if (!world.warModeConfig?.enabled) {
            res.status(400).json({ error: 'El Modo Guerra no está activado actualmente.' });
            return;
          }
          const myBase = player.baseId
            ? world.bases.find((b) => b.id === player.baseId) || null
            : null;
          if (!myBase || myBase.isDestroyed || myBase.energy <= 0) {
            res.status(400).json({
              error: 'Necesitas una Base Estelar activa para integrarte a la batalla de tu aliado.',
            });
            return;
          }
          const alreadyInRoom = findPlayerActiveWarModeBattleRoom(
            player.id,
            world.activeBattleRooms
          );
          if (alreadyInRoom) {
            res.status(400).json({
              error: 'Ya te encuentras participando dentro de una Sala de Batalla activa.',
            });
            return;
          }

          const warCfg = normalizeAdminWarModeConfig(world.warModeConfig);
          const joinableOffers = findJoinableWarModeBattlesForClanAlly({
            playerId: player.id,
            playerClanId: player.clanId,
            playerZoneId: getPlayerZoneId(player),
            activeBattleRooms: world.activeBattleRooms,
            clans: world.clans,
            maxPlayersPerSide: warCfg.maxPlayersPerSide,
          });
          const requestedBattleId = payload?.battleId ? String(payload.battleId) : null;
          const chosenOffer = requestedBattleId
            ? joinableOffers.find((o) => o.battleId === requestedBattleId) || joinableOffers[0]
            : joinableOffers[0];
          if (!chosenOffer) {
            res.status(400).json({
              error:
                `No hay una Sala de Batalla de tu clan disponible con cupo libre (máximo ${warCfg.maxPlayersPerSide} contra ${warCfg.maxPlayersPerSide}).`,
            });
            return;
          }

          const room = (world.activeBattleRooms || []).find((r) => r.id === chosenOffer.battleId);
          if (!room) {
            res.status(404).json({ error: 'La Sala de Batalla ya ha culminado.' });
            return;
          }
          const sideParticipants = room.participants.filter((p) => p.side === chosenOffer.side);
          if (sideParticipants.length >= warCfg.maxPlayersPerSide) {
            res.status(400).json({
              error: `Tu bando ya alcanzó el límite máximo de ${warCfg.maxPlayersPerSide} jugadores en esta Sala de Batalla.`,
            });
            return;
          }

          const allyLeader =
            sideParticipants.find((p) => p.isLeader) || sideParticipants[0];
          const opposingParticipants = room.participants.filter((p) => p.side !== chosenOffer.side);
          const opposingLeader =
            opposingParticipants.find((p) => p.isLeader) || opposingParticipants[0];
          if (!allyLeader || !opposingLeader) {
            res.status(400).json({ error: 'La Sala de Batalla ya no tiene líderes activos.' });
            return;
          }

          const existingAlliesCount = sideParticipants.filter((p) => !p.isLeader).length;
          const allySpawnPos = computeWarModeAllySpawnPosition({
            allyAnchorX: allyLeader.battleX,
            allyAnchorY: allyLeader.battleY,
            opposingAnchorX: opposingLeader.battleX,
            opposingAnchorY: opposingLeader.battleY,
            allySlotIndex: existingAlliesCount + 1,
            zoneId: room.zoneId,
            allyDistance: warCfg.allySpawnDistanceU,
          });

          const joinNow = Date.now();
          breakPlayerTruceField(player);
          breakPlayerAwayModeOnAttack(player);

          const newParticipant: WarModeBattleParticipant = {
            playerId: player.id,
            username: player.username,
            clanId: player.clanId || null,
            side: chosenOffer.side,
            isLeader: false,
            baseId: myBase.id,
            savedHomeX: myBase.x,
            savedHomeY: myBase.y,
            savedCrystalNodeX: myBase.crystalNode.x,
            savedCrystalNodeY: myBase.crystalNode.y,
            battleX: allySpawnPos.x,
            battleY: allySpawnPos.y,
            joinedAt: joinNow,
            luminousPowerUntil: joinNow + WAR_MODE_LUMINOUS_POWER_DURATION_MS,
          };

          relocatePlayerEntitiesToBattleArena({
            playerId: player.id,
            base: myBase,
            targetX: allySpawnPos.x,
            targetY: allySpawnPos.y,
          });

          room.participants.push(newParticipant);
          room.arenaBounds = computeWarModeBattleArenaBounds(
            room.participants,
            warCfg.arenaNavigationMarginU
          );

          if (!Array.isArray(player.declaredWarOnIds)) player.declaredWarOnIds = [];
          for (const opp of opposingParticipants) {
            if (!player.declaredWarOnIds.includes(opp.playerId)) {
              player.declaredWarOnIds.push(opp.playerId);
            }
            const oppPlayer = world.players[opp.playerId];
            if (oppPlayer) {
              if (!Array.isArray(oppPlayer.declaredWarOnIds)) oppPlayer.declaredWarOnIds = [];
              if (!oppPlayer.declaredWarOnIds.includes(player.id)) {
                oppPlayer.declaredWarOnIds.push(player.id);
              }
            }
            recordPvpCombatActivity(player.id, opp.playerId, joinNow);
          }

          for (const p of room.participants) {
            if (p.playerId === player.id) continue;
            pushGalaxyMessage({
              recipientId: p.playerId,
              senderId: player.id,
              senderName: player.username,
              subject: `¡Refuerzo de Clan en Batalla! — ${player.username} se unió a 700 u`,
              body: `El Comandante ${player.username} se ha integrado a la Sala de Batalla con su Base Estelar, defensas y naves de guerra a 700 u del Comandante ${allyLeader.username}.`,
              category: 'war_declared',
              urgent: p.side !== chosenOffer.side,
              read: false,
              alertDismissed: p.side === chosenOffer.side,
              relatedBaseId: myBase.id,
              relatedBaseName: myBase.name,
              relatedBaseX: allySpawnPos.x,
              relatedBaseY: allySpawnPos.y,
            });
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            battleRoomId: room.id,
            battleX: allySpawnPos.x,
            battleY: allySpawnPos.y,
            message: `¡Te has integrado a la batalla junto a tu aliado ${allyLeader.username} a 700 u con toda tu base, defensas y flota!`,
          });
          return;
        }

        case 'war_mode_leave_battle': {
          const room = findPlayerActiveWarModeBattleRoom(player.id, world.activeBattleRooms);
          if (!room) {
            res.status(400).json({
              error: 'No te encuentras dentro de ninguna Sala de Batalla activa.',
            });
            return;
          }
          const myPart = room.participants.find((p) => p.playerId === player.id);
          if (!myPart) {
            res.status(400).json({
              error: 'No se encontró tu registro en la Sala de Batalla.',
            });
            return;
          }

          const withdrawEligibility = canRequestWarModeWithdraw({
            room,
            playerId: player.id,
          });
          if (!withdrawEligibility.allowed) {
            const errMsg =
              withdrawEligibility.reason === 'battle_concluding'
                ? 'La batalla ya está concluyendo.'
                : withdrawEligibility.reason === 'own_request_pending'
                ? `Ya tienes una solicitud de rendición vigente esperando respuesta de ${withdrawEligibility.targetApproverName || 'tu contrincante'}.`
                : `No puedes solicitar rendición mientras la solicitud de rendición de ${withdrawEligibility.activeRequesterName || 'tu contrincante'} esté vigente. Primero debes responderla.`;
            res.status(400).json({ error: errMsg });
            return;
          }

          const warCfg = normalizeAdminWarModeConfig(world.warModeConfig);
          const opposingParticipants = room.participants.filter(
            (p) => p.side !== myPart.side && !p.withdrawn
          );
          let concludeAllBasesOnLeaderSurrender = false;

          // Caso 1: Uno de los dos primeros contrincantes principales (isLeader === true) solicita retirarse ->
          // Debe esperar el visto bueno de su contrincante principal y pagar leaderWithdrawCostBlocks BLOCK
          if (myPart.isLeader && opposingParticipants.length > 0) {
            const requiredBlocks = warCfg.leaderWithdrawCostBlocks;
            if ((player.blocks || 0) < requiredBlocks) {
              res.status(400).json({
                error: `Para retirarte de la batalla necesitas pagar ${requiredBlocks.toLocaleString()} BLOCK a tus contrincantes (tienes ${Math.floor(player.blocks || 0).toLocaleString()} BLOCK).`,
              });
              return;
            }
            const opposingLeader =
              opposingParticipants.find((p) => p.isLeader) || opposingParticipants[0];

            // Si el contrincante principal es una facción IA/bot, acepta automáticamente y cobra los BLOCK
            if (opposingLeader.playerId.startsWith('faction-')) {
              const dist = calculateWarModeWithdrawBlockDistribution({
                totalBlocks: requiredBlocks,
                isLeaderWithdrawal: true,
                opposingParticipants,
              });
              player.blocks = Math.max(0, Math.round((player.blocks || 0) - requiredBlocks));
              sealPlayerAccountResources(player, DATA_DIR);
              for (const [oppPlayerId, amountBlocks] of Object.entries(dist.payouts)) {
                const oppPlayer = world.players[oppPlayerId];
                if (oppPlayer && amountBlocks > 0) {
                  oppPlayer.blocks = Math.round((oppPlayer.blocks || 0) + amountBlocks);
                  sealPlayerAccountResources(oppPlayer, DATA_DIR);
                }
              }
              concludeAllBasesOnLeaderSurrender = true;
            } else {
              const requestedAt = Date.now();
              room.pendingWithdrawRequest = {
                requesterId: player.id,
                requesterName: player.username,
                requesterSide: myPart.side,
                targetApproverId: opposingLeader.playerId,
                targetApproverName: opposingLeader.username || 'Contrincante',
                costBlocks: requiredBlocks,
                requestedAt,
                autoApproveAt: requestedAt + WAR_MODE_WITHDRAW_AUTO_APPROVE_TIMEOUT_MS,
              };
              saveWorldToDisk(world);
              broadcastStateSnapshot(true);
              res.json({
                ok: true,
                pendingApproval: true,
                message: `Solicitud de retiro enviada a ${opposingLeader.username} (Pago: ${requiredBlocks.toLocaleString()} BLOCK). Si no responde en 2 horas, se pagará automáticamente y te retirarás. La batalla continúa mientras responde.`,
              });
              return;
            }
          } else if (!myPart.isLeader && opposingParticipants.length > 0) {
            // Caso 2: Un aliado que se integró (no es de los 2 primeros contrincantes) puede retirarse sin consentimiento,
            // pero debe pagar allyWithdrawCostBlocks BLOCK que se reparten en partes equitativas entre los contrincantes en guerra
            const requiredBlocks = warCfg.allyWithdrawCostBlocks;
            if (requiredBlocks > 0) {
              if ((player.blocks || 0) < requiredBlocks) {
                res.status(400).json({
                  error: `Para retirarte de la batalla necesitas pagar ${requiredBlocks.toLocaleString()} BLOCK a tus contrincantes (tienes ${Math.floor(player.blocks || 0).toLocaleString()} BLOCK).`,
                });
                return;
              }
              const dist = calculateWarModeWithdrawBlockDistribution({
                totalBlocks: requiredBlocks,
                isLeaderWithdrawal: false,
                opposingParticipants,
              });
              player.blocks = Math.max(0, Math.round((player.blocks || 0) - requiredBlocks));
              sealPlayerAccountResources(player, DATA_DIR);
              for (const [oppPlayerId, amountBlocks] of Object.entries(dist.payouts)) {
                const oppPlayer = world.players[oppPlayerId];
                if (oppPlayer && amountBlocks > 0) {
                  oppPlayer.blocks = Math.round((oppPlayer.blocks || 0) + amountBlocks);
                  sealPlayerAccountResources(oppPlayer, DATA_DIR);
                  pushGalaxyMessage({
                    recipientId: oppPlayer.id,
                    senderId: player.id,
                    senderName: player.username,
                    subject: `Pago por Retiro de Batalla: +${amountBlocks.toLocaleString()} BLOCK de ${player.username}`,
                    body: `El comandante aliado ${player.username} se retiró de la Sala de Batalla pagando ${requiredBlocks.toLocaleString()} BLOCK en partes equitativas a los contrincantes. Has recibido +${amountBlocks.toLocaleString()} BLOCK.`,
                    category: 'war_suspended',
                    urgent: false,
                    read: false,
                    alertDismissed: true,
                    relatedBaseId: myPart.baseId,
                    relatedBaseName: player.username,
                    relatedBaseX: myPart.savedHomeX,
                    relatedBaseY: myPart.savedHomeY,
                  });
                }
              }
            }
          }

          if (room.pendingWithdrawRequest?.requesterId === player.id) {
            room.pendingWithdrawRequest = null;
          }

          if (concludeAllBasesOnLeaderSurrender) {
            concludeWarModeBattleRoom(room);
          } else {
            // Restaurar al jugador a su lugar original (base, defensas y naves) y limpiar guerra con el bando contrario
            restoreBattleParticipantToHomeLocation(myPart);
            for (const other of room.participants) {
              if (other.side !== myPart.side) {
                clearWarDeclarationsBetweenPlayers(player.id, other.playerId);
              }
            }
            room.participants = room.participants.filter((p) => p.playerId !== player.id);

            const remainingMySide = room.participants.filter((p) => p.side === myPart.side);
            const remainingOppSide = room.participants.filter((p) => p.side !== myPart.side);

            for (const other of room.participants) {
              pushGalaxyMessage({
                recipientId: other.playerId,
                senderId: player.id,
                senderName: player.username,
                subject: `Retirada de Sala de Batalla — ${player.username}`,
                body: `El Comandante ${player.username} se ha retirado de la Sala de Batalla y ha regresado a su ubicación original.`,
                category: 'war_suspended',
                urgent: false,
                read: false,
                alertDismissed: true,
                relatedBaseId: myPart.baseId,
                relatedBaseName: player.username,
                relatedBaseX: myPart.savedHomeX,
                relatedBaseY: myPart.savedHomeY,
              });
            }

            if (remainingMySide.length === 0 || remainingOppSide.length === 0) {
              // Al no quedar participantes en uno de los bandos, la batalla culmina y el escenario desaparece del juego
              concludeWarModeBattleRoom(room);
            } else {
              if (!remainingMySide.some((p) => p.isLeader)) {
                remainingMySide[0].isLeader = true;
              }
              room.arenaBounds = computeWarModeBattleArenaBounds(
                room.participants,
                warCfg.arenaNavigationMarginU
              );
            }
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            homeX: myPart.savedHomeX,
            homeY: myPart.savedHomeY,
            message: !myPart.isLeader && warCfg.allyWithdrawCostBlocks > 0
              ? `Te has retirado de la Sala de Batalla pagando ${warCfg.allyWithdrawCostBlocks.toLocaleString()} BLOCK a tus contrincantes. Tu Base Estelar, defensas y naves han regresado a su ubicación original.`
              : 'Te has retirado de la Sala de Batalla. Tu Base Estelar, defensas y naves han regresado a su ubicación original.',
          });
          return;
        }

        case 'war_mode_respond_withdraw_request': {
          const battleId = payload?.battleId ? String(payload.battleId) : null;
          const accept = Boolean(payload?.accept);
          const room =
            (battleId && Array.isArray(world.activeBattleRooms)
              ? world.activeBattleRooms.find((r) => r.id === battleId) || null
              : null) ||
            findPlayerActiveWarModeBattleRoom(player.id, world.activeBattleRooms);

          if (!room || !room.pendingWithdrawRequest) {
            res.status(400).json({
              error: 'No hay ninguna solicitud de retiro activa en esta Sala de Batalla.',
            });
            return;
          }

          const req = room.pendingWithdrawRequest;
          const isApprover =
            player.id === req.targetApproverId ||
            room.participants.some(
              (p) => p.playerId === player.id && p.side !== req.requesterSide && p.isLeader
            );
          const isRequesterCancelling = !accept && player.id === req.requesterId;

          if (!isApprover && !isRequesterCancelling) {
            res.status(403).json({
              error: 'Solo el contrincante principal puede dar el visto bueno o cancelar esta solicitud de retiro.',
            });
            return;
          }

          if (!accept) {
            room.pendingWithdrawRequest = null;
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              accepted: false,
              message: isRequesterCancelling
                ? 'Solicitud de retiro cancelada. La batalla continúa.'
                : `Rechazaste el retiro de ${req.requesterName}. ¡La batalla continúa!`,
            });
            return;
          }

          const approvalResult = executeWarModeLeaderWithdrawApproval(room, req, {
            autoApprovedByTimeout: false,
            respondingPlayerId: player.id,
          });
          if (!approvalResult.ok || !approvalResult.requesterPlayer) {
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.status(400).json({
              error:
                approvalResult.error ||
                'No se pudo completar la aprobación del retiro en la Sala de Batalla.',
            });
            return;
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            accepted: true,
            message: `Aceptaste el retiro de ${approvalResult.requesterPlayer.username}. Recibiste +${(approvalResult.respondingAward || 0).toLocaleString()} BLOCK y los combatientes se han retirado de la batalla.`,
          });
          return;
        }

        case 'suspend_war': {
          const activeRoomForSuspend = findPlayerActiveWarModeBattleRoom(
            player.id,
            world.activeBattleRooms
          );
          if (world.warModeConfig?.enabled && activeRoomForSuspend) {
            res.status(400).json({
              error:
                'En Modo Guerra debes usar el botón "Retirarse" arriba a la derecha para solicitar el retiro de la Sala de Batalla.',
            });
            return;
          }

          const rawBaseId = payload?.targetBaseId ? String(payload.targetBaseId) : null;
          const rawPlayerId = payload?.targetPlayerId ? String(payload.targetPlayerId) : null;
          let targetBase = rawBaseId
            ? world.bases.find((b) => b.id === rawBaseId) || null
            : null;
          let targetPlayer = rawPlayerId ? world.players[rawPlayerId] || null : null;

          if (!targetPlayer && targetBase?.ownerId) {
            targetPlayer = world.players[targetBase.ownerId] || null;
          }
          if (!targetBase && targetPlayer?.baseId) {
            targetBase = world.bases.find((b) => b.id === targetPlayer!.baseId) || null;
          }

          if (!targetPlayer || targetPlayer.id === player.id) {
            res.status(400).json({ error: 'Comandante objetivo no válido.' });
            return;
          }

          const myDeclared = Array.isArray(player.declaredWarOnIds) ? player.declaredWarOnIds : [];
          if (!myDeclared.includes(targetPlayer.id)) {
            res.status(400).json({
              error: 'Solo quien declaró la guerra puede suspender la declaración de guerra.',
            });
            return;
          }

          player.declaredWarOnIds = myDeclared.filter((id) => id !== targetPlayer!.id);
          if (targetPlayer.id.startsWith('faction-') && Array.isArray(targetPlayer.declaredWarOnIds)) {
            targetPlayer.declaredWarOnIds = targetPlayer.declaredWarOnIds.filter((id) => id !== player.id);
          }

          const stillAtWar = areOwnersAtWar(player.id, targetPlayer.id, buildWarsMap());
          const myBase = player.baseId
            ? world.bases.find((b) => b.id === player.baseId) || null
            : null;

          // Si ya no están en guerra, retirar naves fuera del perímetro de defensa y cancelar orden attack_base
          if (!stillAtWar) {
            for (const s of world.ships) {
              if (s.ownerId === player.id && targetBase && s.targetBaseId === targetBase.id) {
                s.order = 'move';
                s.targetBaseId = null;
                s.isDisengagingMove = true;
                const clamped = clampPointOutsideBaseDefensePerimeter(
                  s.x,
                  s.y,
                  targetBase.x,
                  targetBase.y,
                  targetBase.level,
                  getShipSpacingRadius(s.typeId) + 18
                );
                s.targetX = clamped.x;
                s.targetY = clamped.y;
              } else if (s.ownerId === targetPlayer.id && myBase && s.targetBaseId === myBase.id) {
                s.order = 'move';
                s.targetBaseId = null;
                s.isDisengagingMove = true;
                const clamped = clampPointOutsideBaseDefensePerimeter(
                  s.x,
                  s.y,
                  myBase.x,
                  myBase.y,
                  myBase.level,
                  getShipSpacingRadius(s.typeId) + 18
                );
                s.targetX = clamped.x;
                s.targetY = clamped.y;
              }
            }
          }

          const baseNameInfo = targetBase ? `${targetBase.name} [${targetBase.x}, ${targetBase.y}]` : targetPlayer.username;

          // Enviar mensaje de suspensión de guerra al jugador objetivo, a los aliados de ambos y confirmación
          pushGalaxyMessage({
            recipientId: targetPlayer.id,
            senderId: player.id,
            senderName: player.username,
            subject: `Guerra Suspendida — ${player.username} ha retirado la declaración de guerra`,
            body: `El Comandante ${player.username} ha suspendido la declaración de guerra contra ${targetPlayer.username} (${baseNameInfo}). Las hostilidades han cesado.`,
            category: 'war_suspended',
            urgent: false,
            read: false,
            alertDismissed: true,
            relatedBaseId: myBase?.id || targetBase?.id,
            relatedBaseName: myBase?.name || targetBase?.name,
            relatedBaseX: myBase?.x ?? targetBase?.x,
            relatedBaseY: myBase?.y ?? targetBase?.y,
          });

          pushGalaxyMessage({
            recipientId: player.id,
            senderId: player.id,
            senderName: 'Consejo Diplomático Galáctico',
            subject: `Guerra Suspendida con ${targetPlayer.username}`,
            body: `Has suspendido oficialmente la declaración de guerra contra ${targetPlayer.username} (${baseNameInfo}). Se ha enviado notificación al comandante y a los aliados de ambas partes.`,
            category: 'war_suspended',
            urgent: false,
            read: false,
            alertDismissed: true,
            relatedBaseId: targetBase?.id,
            relatedBaseName: targetBase?.name,
            relatedBaseX: targetBase?.x,
            relatedBaseY: targetBase?.y,
          });

          const targetAllies = Array.isArray(targetPlayer.alliedPlayerIds)
            ? targetPlayer.alliedPlayerIds
            : [];
          for (const allyId of targetAllies) {
            if (allyId === player.id || allyId === targetPlayer.id) continue;
            pushGalaxyMessage({
              recipientId: allyId,
              senderId: player.id,
              senderName: 'Consejo Diplomático Galáctico',
              subject: `Guerra Suspendida: ${player.username} suspendió la guerra con tu aliado ${targetPlayer.username}`,
              body: `Para tu conocimiento: El Comandante ${player.username} ha suspendido la declaración de guerra contra tu aliado ${targetPlayer.username} (${baseNameInfo}).`,
              category: 'war_suspended',
              urgent: false,
              read: false,
              alertDismissed: true,
              relatedBaseId: targetBase?.id,
              relatedBaseName: targetBase?.name,
              relatedBaseX: targetBase?.x,
              relatedBaseY: targetBase?.y,
            });
          }

          const myAllies = Array.isArray(player.alliedPlayerIds) ? player.alliedPlayerIds : [];
          for (const allyId of myAllies) {
            if (allyId === player.id || allyId === targetPlayer.id) continue;
            pushGalaxyMessage({
              recipientId: allyId,
              senderId: player.id,
              senderName: player.username,
              subject: `Guerra Suspendida: Tu aliado ${player.username} suspendió la guerra con ${targetPlayer.username}`,
              body: `Para tu conocimiento: Tu aliado el Comandante ${player.username} ha suspendido la declaración de guerra contra ${targetPlayer.username} (${baseNameInfo}).`,
              category: 'war_suspended',
              urgent: false,
              read: false,
              alertDismissed: true,
              relatedBaseId: targetBase?.id,
              relatedBaseName: targetBase?.name,
              relatedBaseX: targetBase?.x,
              relatedBaseY: targetBase?.y,
            });
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Declaración de guerra contra ${targetPlayer.username} suspendida. Se notificó a ambas partes y a sus aliados.`,
          });
          return;
        }

        case 'declare_war_all': {
          if (!Array.isArray(player.declaredWarOnIds)) player.declaredWarOnIds = [];
          const alliances: Record<string, string[]> = {};
          for (const [pid, p] of Object.entries(world.players)) {
            alliances[pid] = p.alliedPlayerIds || [];
          }

          // Al declarar Guerra con todos, si el jugador tenía Campo Magnético de Tregua o Modo Ausente, se le quita automáticamente
          const brokeOwnTruce = breakPlayerTruceField(player);
          breakPlayerAwayModeOnAttack(player);

          const myBase = world.bases.find((b) => b.id === player.baseId) || null;
          const newlyDeclaredNames: string[] = [];
          const newlyDeclaredAiPlayers: PlayerAccount[] = [];

          const playerZoneId = getPlayerZoneId(player);
          for (const other of Object.values(world.players)) {
            if (!other || other.id === player.id) continue;
            if (getPlayerZoneId(other) !== playerZoneId) continue;
            if (areOwnersAllied(player.id, other.id, alliances)) continue;
            if (isOwnerUnderTruce(other.id) || isOwnerUnderAwayMode(other.id)) continue;

            if (!player.declaredWarOnIds.includes(other.id)) {
              player.declaredWarOnIds.push(other.id);
              newlyDeclaredNames.push(other.username);
              if (other.id.startsWith('faction-') || other.id.startsWith('ai-faction-')) {
                newlyDeclaredAiPlayers.push(other);
              }

              const targetBase = world.bases.find((b) => b.id === other.baseId) || null;
              const baseNameInfo = targetBase ? targetBase.name : 'su Base Estelar';

              pushGalaxyMessage({
                recipientId: other.id,
                senderId: player.id,
                senderName: player.username,
                subject: `¡ALERTA URGENTE DE GUERRA! ${player.username} declaró Guerra con Todos`,
                body: `El Comandante ${player.username} ha activado Guerra con Todos y te ha declarado la guerra (${baseNameInfo}). Tus defensas y flotas están autorizadas para responder al fuego.`,
                category: 'war_declared',
                urgent: true,
                read: false,
                alertDismissed: false,
                relatedBaseId: myBase?.id || targetBase?.id,
                relatedBaseName: myBase?.name || targetBase?.name,
                relatedBaseX: myBase?.x ?? targetBase?.x,
                relatedBaseY: myBase?.y ?? targetBase?.y,
              });
            }
          }

          // When declaring war against all non-allied commanders, up to 3 closest AI commanders reciprocate with urgent war declaration alerts so stacked alerts appear at top-center
          if (newlyDeclaredAiPlayers.length > 0) {
            const sortedAi = newlyDeclaredAiPlayers.slice().sort((a, b) => {
              const ba = world.bases.find((bs) => bs.id === a.baseId);
              const bb = world.bases.find((bs) => bs.id === b.baseId);
              const da = ba && myBase ? Math.hypot(ba.x - myBase.x, ba.y - myBase.y) : 999999;
              const db = bb && myBase ? Math.hypot(bb.x - myBase.x, bb.y - myBase.y) : 999999;
              return da - db;
            });

            for (const aiCommander of sortedAi.slice(0, 3)) {
              if (!Array.isArray(aiCommander.declaredWarOnIds)) {
                aiCommander.declaredWarOnIds = [];
              }
              if (!aiCommander.declaredWarOnIds.includes(player.id)) {
                aiCommander.declaredWarOnIds.push(player.id);
              }
              const aiBase = world.bases.find((b) => b.id === aiCommander.baseId) || null;
              pushGalaxyMessage({
                recipientId: player.id,
                senderId: aiCommander.id,
                senderName: aiCommander.username,
                subject: `¡ALERTA DE GUERRA ACTIVA! — ${aiCommander.username}`,
                body: `El Comandante ${aiCommander.username}${aiBase ? ` (${aiBase.name} [${aiBase.x}, ${aiBase.y}])` : ''} ha respondido declarando la guerra contra tu Base Estelar. ¡Prepara tus defensas y tu flota!`,
                category: 'war_declared',
                urgent: true,
                read: false,
                alertDismissed: false,
                relatedBaseId: aiBase?.id,
                relatedBaseName: aiBase?.name,
                relatedBaseX: aiBase?.x,
                relatedBaseY: aiBase?.y,
              });
            }
          }

          const myAllies = Array.isArray(player.alliedPlayerIds) ? player.alliedPlayerIds : [];
          for (const allyId of myAllies) {
            if (allyId === player.id) continue;
            pushGalaxyMessage({
              recipientId: allyId,
              senderId: player.id,
              senderName: player.username,
              subject: `Aviso de Alianza: Tu aliado ${player.username} declaró Guerra con Todos`,
              body: `Para tu conocimiento: Tu aliado el Comandante ${player.username} ha declarado la guerra a todos los comandantes no aliados de la galaxia.`,
              category: 'war_declared',
              urgent: false,
              read: false,
              alertDismissed: true,
              relatedBaseId: myBase?.id,
              relatedBaseName: myBase?.name,
              relatedBaseX: myBase?.x,
              relatedBaseY: myBase?.y,
            });
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          const truceNote = brokeOwnTruce
            ? ' Tu Campo Magnético de Tregua se desactivó automáticamente al declarar la guerra.'
            : '';
          res.json({
            ok: true,
            message:
              (newlyDeclaredNames.length > 0
                ? `¡Guerra con todos activada! Estás en guerra con todos los comandantes (${player.declaredWarOnIds.length}), excepto tus aliados.`
                : 'Ya estás en guerra con todos los comandantes no aliados.') + truceNote,
          });
          return;
        }

        case 'suspend_war_all': {
          const previousWarTargets = Array.isArray(player.declaredWarOnIds)
            ? [...player.declaredWarOnIds]
            : [];
          player.declaredWarOnIds = [];

          // Also clear AI faction counter-declarations against this player so "Suspender guerra" cleanly ends war with all
          for (const other of Object.values(world.players)) {
            if (!other || other.id === player.id) continue;
            if (
              (other.id.startsWith('faction-') || other.id.startsWith('ai-faction-')) &&
              Array.isArray(other.declaredWarOnIds) &&
              other.declaredWarOnIds.includes(player.id)
            ) {
              other.declaredWarOnIds = other.declaredWarOnIds.filter((id) => id !== player.id);
              if (!previousWarTargets.includes(other.id)) {
                previousWarTargets.push(other.id);
              }
            }
          }

          const myBase = world.bases.find((b) => b.id === player.baseId) || null;
          for (const s of world.ships) {
            if (s.ownerId === player.id && s.order === 'attack_base') {
              s.order = 'defend';
              s.targetBaseId = null;
              s.targetX = null;
              s.targetY = null;
              s.vx = 0;
              s.vy = 0;
            }
          }

          for (const targetId of previousWarTargets) {
            const targetPlayer = world.players[targetId];
            if (!targetPlayer) continue;
            const targetBase = world.bases.find((b) => b.id === targetPlayer.baseId) || null;
            pushGalaxyMessage({
              recipientId: targetPlayer.id,
              senderId: player.id,
              senderName: player.username,
              subject: `Guerra Suspendida: ${player.username} ha suspendido la guerra`,
              body: `El Comandante ${player.username} ha suspendido la declaración de guerra con todos. El alto al fuego está activo.`,
              category: 'war_suspended',
              urgent: false,
              read: false,
              alertDismissed: true,
              relatedBaseId: myBase?.id || targetBase?.id,
              relatedBaseName: myBase?.name || targetBase?.name,
              relatedBaseX: myBase?.x ?? targetBase?.x,
              relatedBaseY: myBase?.y ?? targetBase?.y,
            });
          }

          const myAllies = Array.isArray(player.alliedPlayerIds) ? player.alliedPlayerIds : [];
          for (const allyId of myAllies) {
            if (allyId === player.id) continue;
            pushGalaxyMessage({
              recipientId: allyId,
              senderId: player.id,
              senderName: player.username,
              subject: `Guerra Suspendida: Tu aliado ${player.username} suspendió la guerra con todos`,
              body: `Para tu conocimiento: Tu aliado el Comandante ${player.username} ha suspendido la declaración de guerra con todos los comandantes.`,
              category: 'war_suspended',
              urgent: false,
              read: false,
              alertDismissed: true,
              relatedBaseId: myBase?.id,
              relatedBaseName: myBase?.name,
              relatedBaseX: myBase?.x,
              relatedBaseY: myBase?.y,
            });
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: 'Declaración de guerra con todos suspendida.',
          });
          return;
        }

        case 'dismiss_war_alert': {
          const messageId = payload?.messageId ? String(payload.messageId) : null;
          if (!Array.isArray(world.messages)) world.messages = [];
          for (const m of world.messages) {
            if (m.recipientId === player.id && m.urgent && !m.alertDismissed) {
              if (!messageId || m.id === messageId) {
                m.alertDismissed = true;
                m.read = true;
              }
            }
          }
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({ ok: true, message: 'Alerta de guerra atendida.' });
          return;
        }

        case 'mark_message_read': {
          const messageId = payload?.messageId ? String(payload.messageId) : null;
          const markAll = Boolean(payload?.all);
          if (!Array.isArray(world.messages)) world.messages = [];
          for (const m of world.messages) {
            if (m.recipientId === player.id && (markAll || m.id === messageId)) {
              m.read = true;
              m.alertDismissed = true;
            }
          }
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({ ok: true });
          return;
        }

        case 'delete_message': {
          const messageId = payload?.messageId ? String(payload.messageId) : '';
          if (!messageId) {
            res.status(400).json({ error: 'Identificador de mensaje no válido.' });
            return;
          }
          if (!Array.isArray(world.messages)) world.messages = [];
          world.messages = world.messages.filter(
            (m) => !(m.recipientId === player.id && m.id === messageId)
          );
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({ ok: true, message: 'Mensaje eliminado de tu bandeja de entrada.' });
          return;
        }

        case 'delete_all_messages': {
          if (!Array.isArray(world.messages)) world.messages = [];
          world.messages = world.messages.filter((m) => m.recipientId !== player.id);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({ ok: true, message: 'Todos los mensajes de tu bandeja de entrada fueron eliminados.' });
          return;
        }

        case 'send_message': {
          const recipientId = String(payload?.recipientId || '').trim();
          const recipient = world.players[recipientId];
          if (!recipient || recipientId === player.id) {
            res.status(400).json({ error: 'Selecciona un comandante destinatario válido.' });
            return;
          }
          const subject = String(payload?.subject || 'Comunicado Diplomático').trim().slice(0, 80);
          const body = String(payload?.body || '').trim().slice(0, 600);
          if (!body) {
            res.status(400).json({ error: 'Escribe el contenido del mensaje.' });
            return;
          }
          const myBase = player.baseId
            ? world.bases.find((b) => b.id === player.baseId) || null
            : null;
          pushGalaxyMessage({
            recipientId: recipient.id,
            senderId: player.id,
            senderName: player.username,
            subject: subject || `Mensaje de ${player.username}`,
            body,
            category: 'system',
            urgent: false,
            read: false,
            alertDismissed: true,
            relatedBaseId: myBase?.id,
            relatedBaseName: myBase?.name,
            relatedBaseX: myBase?.x,
            relatedBaseY: myBase?.y,
          });
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Mensaje enviado a ${recipient.username}.`,
          });
          return;
        }

        case 'propose_alliance':
        case 'toggle_alliance':
        case 'accept_alliance':
        case 'reject_alliance': {
          player.pendingAllianceRequestsFrom = [];
          reconcileClansAndSyncAlliances({
            clans: world.clans || [],
            players: world.players,
          });
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.status(400).json({
            error:
              'Las alianzas individuales han sido eliminadas. Solamente pueden ser aliados los jugadores que pertenecen a un mismo Clan.',
          });
          return;
        }

        case 'refine_crystals_to_blocks': {
          // Comercio Galáctico interno del jugador (NO entre jugadores, ya que está prohibido intercambiar recursos entre jugadores)
          const crystalAmount = 250;
          const blockGain = 35;
          if (player.crystals < crystalAmount) {
            res.status(400).json({
              error: `Necesitas ${crystalAmount} Cristales Energéticos para refinar ${blockGain} Block.`,
            });
            return;
          }
          player.crystals -= crystalAmount;
          player.blocks += blockGain;
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Refinaste ${crystalAmount} Cristales Energéticos en +${blockGain} Block.`,
          });
          return;
        }

        case 'trade_between_players': {
          const check = canTradeResourcesBetweenPlayers();
          res.status(403).json({ error: check.reason });
          return;
        }

        // ====================================================================
        // SALA DE COMERCIO ("COMERCIO" — TRADING DE NAVES, DEFENSAS Y CRYSTAL CON BLOCK)
        // ====================================================================
        case 'market_create_order': {
          const myBase = player.baseId
            ? world.bases.find((b) => b.id === player.baseId) || null
            : null;
          if (!myBase || myBase.isDestroyed) {
            res.status(400).json({
              error: 'Necesitas una Base Estelar activa para colocar órdenes de venta en la Sala de Comercio.',
            });
            return;
          }

          const rawKind = String(payload?.itemKind || '').trim();
          const itemKind: MarketItemKind | null =
            rawKind === 'ship' || rawKind === 'defense' || rawKind === 'crystal'
              ? rawKind
              : null;
          if (!itemKind) {
            res.status(400).json({ error: 'Selecciona un tipo de artículo válido (Nave, Defensa o Crystal).' });
            return;
          }

          if (!Array.isArray(world.marketOrders)) {
            world.marketOrders = [];
          }

          const nowTs = Date.now();
          const rawPriceBlocks = Number(payload?.priceBlocks);

          if (itemKind === 'ship') {
            const shipId = String(payload?.shipId || '').trim();
            const targetShipIdx = world.ships.findIndex(
              (s) =>
                s.id === shipId &&
                s.ownerId === player.id &&
                s.energy > 0 &&
                !s.isPirate &&
                !s.isTitanus &&
                !s.isBlessCarrier &&
                !s.isBless2Carrier
            );
            const targetShip = targetShipIdx >= 0 ? world.ships[targetShipIdx] : null;
            const isUpgradingOrTransit = Boolean(
              targetShip &&
                (targetShip.upgradeCompletesAt || targetShip.blessProtectedTransit)
            );
            const check = validateMarketOrderCreation({
              itemKind: 'ship',
              priceBlocks: rawPriceBlocks,
              hasTargetShip: Boolean(targetShip),
              isShipUpgradingOrInTransit: isUpgradingOrTransit,
            });
            if (!check.allowed || !targetShip) {
              res.status(400).json({
                error: check.reason || 'No se pudo colocar la nave en venta.',
              });
              return;
            }

            // Cuando una nave está en venta no puede ser usada ni estará visible para usar en el juego
            world.ships.splice(targetShipIdx, 1);

            const newOrder: GalaxyMarketOrder = {
              id: `mkt-ord-${nowTs}-${Math.random().toString(36).slice(2, 7)}`,
              createdAt: nowTs,
              segmentCase: 'ships_defenses',
              itemKind: 'ship',
              sellerId: player.id,
              sellerName: player.username,
              sellerBaseId: myBase.id,
              priceBlocks: check.cleanPriceBlocks,
              shipTypeId: targetShip.typeId,
              shipLevel: targetShip.level || 1,
              escrowedShip: {
                id: targetShip.id,
                typeId: targetShip.typeId,
                level: targetShip.level || 1,
                energy: targetShip.maxEnergy,
                maxEnergy: targetShip.maxEnergy,
                power: targetShip.power,
                speed: targetShip.speed,
                evasion: targetShip.evasion,
                accuracy: targetShip.accuracy,
                equippedPowers: Array.isArray(targetShip.equippedPowers)
                  ? [...targetShip.equippedPowers]
                  : [],
              },
            };

            world.marketOrders.push(newOrder);
            world.marketOrders = sortMarketOrdersByCheapestFirst(world.marketOrders);
            sealPlayerAccountResources(player, DATA_DIR);
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              order: newOrder,
              message: `Orden de venta publicada: ${getMarketOrderDisplayTitleEs(newOrder)} por ${newOrder.priceBlocks.toLocaleString()} BLOCK. La nave permanece en venta y no estará visible en el mapa hasta que se venda o canceles la orden.`,
            });
            return;
          }

          if (itemKind === 'defense') {
            const defenseId = String(payload?.defenseId || '').trim();
            const targetDefIdx = myBase.defenses.findIndex(
              (d) => d.id === defenseId && d.energy > 0
            );
            const targetDef = targetDefIdx >= 0 ? myBase.defenses[targetDefIdx] : null;
            const isDefUpgrading = Boolean(targetDef && targetDef.upgradeCompletesAt);

            const check = validateMarketOrderCreation({
              itemKind: 'defense',
              priceBlocks: rawPriceBlocks,
              hasTargetDefense: Boolean(targetDef),
              isDefenseUpgrading: isDefUpgrading,
            });
            if (!check.allowed || !targetDef) {
              res.status(400).json({
                error: check.reason || 'No se pudo colocar la defensa en venta.',
              });
              return;
            }

            // Cuando una defensa está en venta no puede ser usada ni estará visible para usar en el juego
            myBase.defenses.splice(targetDefIdx, 1);

            const newOrder: GalaxyMarketOrder = {
              id: `mkt-ord-${nowTs}-${Math.random().toString(36).slice(2, 7)}`,
              createdAt: nowTs,
              segmentCase: 'ships_defenses',
              itemKind: 'defense',
              sellerId: player.id,
              sellerName: player.username,
              sellerBaseId: myBase.id,
              priceBlocks: check.cleanPriceBlocks,
              defenseTypeId: targetDef.typeId,
              defenseLevel: targetDef.level || 1,
              escrowedDefense: {
                id: targetDef.id,
                typeId: targetDef.typeId,
                level: targetDef.level || 1,
                placement: targetDef.placement,
                angleRad: targetDef.angleRad,
                distance: targetDef.distance,
                energy: targetDef.maxEnergy,
                maxEnergy: targetDef.maxEnergy,
              },
            };

            world.marketOrders.push(newOrder);
            world.marketOrders = sortMarketOrdersByCheapestFirst(world.marketOrders);
            sealPlayerAccountResources(player, DATA_DIR);
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              order: newOrder,
              message: `Orden de venta publicada: ${getMarketOrderDisplayTitleEs(newOrder)} por ${newOrder.priceBlocks.toLocaleString()} BLOCK. La defensa permanece en venta y no estará visible en tu base hasta que se venda o canceles la orden.`,
            });
            return;
          }

          // itemKind === 'crystal'
          const rawCrystalAmount = Number(payload?.crystalAmount);
          const rawUnitPriceBlocksPerCrystal =
            payload?.unitPriceBlocksPerCrystal !== undefined &&
            payload?.unitPriceBlocksPerCrystal !== null &&
            String(payload?.unitPriceBlocksPerCrystal).trim() !== ''
              ? Number(payload.unitPriceBlocksPerCrystal)
              : undefined;

          const check = validateMarketOrderCreation({
            itemKind: 'crystal',
            priceBlocks: rawPriceBlocks,
            unitPriceBlocksPerCrystal: rawUnitPriceBlocksPerCrystal,
            crystalAmount: rawCrystalAmount,
            availablePlayerCrystals: player.crystals,
          });
          if (!check.allowed) {
            res.status(400).json({
              error: check.reason || 'No se pudo colocar la orden de venta de Crystal.',
            });
            return;
          }

          // Cuando el Crystal es colocado en venta aquí se le resta inmediatamente de su cantidad
          player.crystals = Math.max(0, player.crystals - check.cleanCrystalAmount);
          myBase.storedCrystals = Math.max(0, myBase.storedCrystals - check.cleanCrystalAmount);

          const newOrder: GalaxyMarketOrder = {
            id: `mkt-ord-${nowTs}-${Math.random().toString(36).slice(2, 7)}`,
            createdAt: nowTs,
            segmentCase: 'crystal',
            itemKind: 'crystal',
            sellerId: player.id,
            sellerName: player.username,
            sellerBaseId: myBase.id,
            priceBlocks: check.cleanPriceBlocks,
            crystalAmount: check.cleanCrystalAmount,
            initialCrystalAmount: check.cleanCrystalAmount,
            unitPriceBlocksPerCrystal: check.cleanUnitPriceBlocksPerCrystal,
          };

          world.marketOrders.push(newOrder);
          world.marketOrders = sortMarketOrdersByCheapestFirst(world.marketOrders);
          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            order: newOrder,
            message: `Orden de venta publicada: ${check.cleanCrystalAmount.toLocaleString()} Crystal (${check.cleanUnitPriceBlocksPerCrystal} BLOCK / Crystal · Recibirás ${newOrder.priceBlocks.toLocaleString()} BLOCK al venderse todo).`,
          });
          return;
        }

        case 'market_cancel_order': {
          const orderId = String(payload?.orderId || '').trim();
          if (!Array.isArray(world.marketOrders)) {
            world.marketOrders = [];
          }
          const orderIdx = world.marketOrders.findIndex((o) => o.id === orderId);
          if (orderIdx < 0) {
            res.status(404).json({ error: 'La orden de venta ya no existe o ya fue ejecutada.' });
            return;
          }
          const order = world.marketOrders[orderIdx];
          if (order.sellerId !== player.id) {
            res.status(403).json({ error: 'Solo puedes cancelar tus propias órdenes de venta.' });
            return;
          }

          const myBase = player.baseId
            ? world.bases.find((b) => b.id === player.baseId) || null
            : null;
          if ((order.itemKind === 'ship' || order.itemKind === 'defense') && (!myBase || myBase.isDestroyed)) {
            res.status(400).json({
              error: 'Necesitas que tu Base Estelar esté activa para reincorporar esta nave o defensa a tu base.',
            });
            return;
          }

          if (myBase && (order.itemKind === 'ship' || order.itemKind === 'defense')) {
            const myActiveShips = world.ships.filter(
              (s) =>
                s.ownerId === player.id &&
                s.energy > 0 &&
                !s.isPirate &&
                !s.isTitanus &&
                !s.isBlessCarrier &&
                !s.isBless2Carrier
            );
            const myQueuedShips = Array.isArray(myBase.shipBuildQueue)
              ? myBase.shipBuildQueue
              : [];
            const myZoneBless = getZoneBlessState(getBaseZoneId(myBase));
            const myPendingBless = Array.isArray(myZoneBless?.pendingDispatches)
              ? myZoneBless.pendingDispatches.filter((d) => d.buyerPlayerId === player.id)
              : [];
            const myOutboundCouriers = Array.isArray(myZoneBless?.couriers)
              ? myZoneBless.couriers.filter(
                  (c) => c.buyerPlayerId === player.id && c.phase === 'outbound'
                )
              : [];
            const totalHarvesters =
              myActiveShips.filter((s) => SHIP_CATALOG[s.typeId]?.isHarvester).length +
              myQueuedShips.filter((q) => SHIP_CATALOG[q.typeId]?.isHarvester).length +
              myPendingBless.filter(
                (d) =>
                  d.reward.kind === 'ship' &&
                  d.reward.shipTypeId &&
                  SHIP_CATALOG[d.reward.shipTypeId]?.isHarvester
              ).length;
            const totalWarships =
              myActiveShips.filter((s) => !SHIP_CATALOG[s.typeId]?.isHarvester).length +
              myQueuedShips.filter((q) => !SHIP_CATALOG[q.typeId]?.isHarvester).length +
              myPendingBless.filter(
                (d) =>
                  d.reward.kind === 'ship' &&
                  (!d.reward.shipTypeId || !SHIP_CATALOG[d.reward.shipTypeId]?.isHarvester)
              ).length;
            const totalDefenses =
              (Array.isArray(myBase.defenses) ? myBase.defenses.length : 0) +
              (Array.isArray(myBase.defenseBuildQueue) ? myBase.defenseBuildQueue.length : 0) +
              myPendingBless.filter((d) => d.reward.kind === 'defense').length +
              myOutboundCouriers.length;

            const sTypeForCheck =
              order.itemKind === 'ship'
                ? order.shipTypeId || order.escrowedShip?.typeId || 'interceptor'
                : undefined;

            const overCapCheck = canAcquireUnitWithOverCapacityLimit({
              kind: order.itemKind,
              shipTypeId: sTypeForCheck,
              baseLevel: myBase.level,
              currentWarships: totalWarships,
              currentHarvesters: totalHarvesters,
              currentDefenses: totalDefenses,
            });
            if (!overCapCheck.allowed) {
              res.status(400).json({
                error:
                  overCapCheck.reason ||
                  'Has alcanzado el límite máximo de unidades permitido por encima de la capacidad de tu base.',
              });
              return;
            }
          }

          world.marketOrders.splice(orderIdx, 1);
          world.marketOrders = sortMarketOrdersByCheapestFirst(world.marketOrders);
          const nowTs = Date.now();

          if (order.itemKind === 'ship' && myBase) {
            const sType = order.shipTypeId || order.escrowedShip?.typeId || 'interceptor';
            const sLevel = Math.max(1, Math.min(MAX_SHIP_LEVEL, order.shipLevel || order.escrowedShip?.level || 1));
            const spec = SHIP_CATALOG[sType];
            const myShipsNow = world.ships.filter((s) => s.ownerId === player.id && s.energy > 0);
            const myWarshipsNow = myShipsNow.filter((s) => !SHIP_CATALOG[s.typeId].isHarvester);
            const currentOrbitingWarships = myWarshipsNow.filter(
              (s) => s.order === 'orbit_base' || s.order === 'defend'
            ).length;
            const canJoinBaseOrbit =
              spec.isHarvester || currentOrbitingWarships < MAX_BASE_ORBITING_WARSHIPS;

            const spawnAngle = Math.random() * Math.PI * 2;
            let spawnX = Math.round(myBase.x + Math.cos(spawnAngle) * 250);
            let spawnY = Math.round(myBase.y + Math.sin(spawnAngle) * 250);
            if (!canJoinBaseOrbit) {
              const extraIdx = Math.max(0, myWarshipsNow.length - MAX_BASE_ORBITING_WARSHIPS);
              const standbyPos = getBaseStandbySquadronPosition(
                myBase.x,
                myBase.y,
                myBase.crystalNode.x,
                myBase.crystalNode.y,
                extraIdx,
                sType
              );
              spawnX = standbyPos.x;
              spawnY = standbyPos.y;
            }

            const restoredShip = createShipInstance({
              id: order.escrowedShip?.id || `${myBase.id}-ship-mkt-${nowTs}`,
              ownerId: player.id,
              ownerName: player.username,
              baseId: myBase.id,
              typeId: sType,
              level: sLevel,
              x: spawnX,
              y: spawnY,
              order: spec.isHarvester ? 'harvest' : canJoinBaseOrbit ? 'defend' : 'move',
              equippedPowers:
                spec.isCruiser ? [...(player.unlockedCruiserPowers || [])] : [],
            });
            if (!canJoinBaseOrbit) {
              restoredShip.targetX = spawnX;
              restoredShip.targetY = spawnY;
            }
            world.ships.push(restoredShip);
          } else if (order.itemKind === 'defense' && myBase) {
            const dType = order.defenseTypeId || order.escrowedDefense?.typeId || 'kinetic_turret';
            const dLevel = Math.max(
              1,
              Math.min(MAX_DEFENSE_LEVEL, order.defenseLevel || order.escrowedDefense?.level || 1)
            );
            const defSpec = DEFENSE_CATALOG[dType];
            const dStats = getDefenseStatsForBaseLevel(dType, myBase.level, dLevel);
            const caps = getBaseCapacities(myBase.level);
            const desiredAngle =
              typeof order.escrowedDefense?.angleRad === 'number'
                ? order.escrowedDefense.angleRad
                : Math.random() * Math.PI * 2;
            const desiredDist =
              typeof order.escrowedDefense?.distance === 'number'
                ? order.escrowedDefense.distance
                : defSpec.placement === 'attached'
                ? 88
                : 200;
            const resolvedPolar = resolveNonOverlappingDefensePolar({
              typeId: dType,
              desiredAngleRad: desiredAngle,
              desiredDistance: desiredDist,
              maxDefenseRadius: caps.maxDefenseRadius,
              existingDefenses: myBase.defenses.map((d) => ({
                id: d.id,
                typeId: d.typeId,
                angleRad: d.angleRad,
                distance: d.distance || 88,
              })),
            });
            myBase.defenses.push({
              id: order.escrowedDefense?.id || `${myBase.id}-def-mkt-${nowTs}`,
              typeId: dType,
              level: dLevel,
              placement: order.escrowedDefense?.placement || defSpec.placement,
              angleRad: resolvedPolar.angleRad,
              aimAngleRad: resolvedPolar.angleRad,
              distance: resolvedPolar.distance,
              energy: dStats.maxEnergy,
              maxEnergy: dStats.maxEnergy,
              lastFiredAt: 0,
            });
          } else if (order.itemKind === 'crystal') {
            const refundCrystals = Math.max(0, Math.floor(order.crystalAmount || 0));
            player.crystals += refundCrystals;
            if (myBase) {
              myBase.storedCrystals += refundCrystals;
            }
          }

          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Orden de venta cancelada: ${getMarketOrderDisplayTitleEs(order)} ha sido devuelto a tu inventario.`,
          });
          return;
        }

        case 'market_buy_order': {
          const orderId = String(payload?.orderId || '').trim();
          if (!Array.isArray(world.marketOrders)) {
            world.marketOrders = [];
          }
          const orderIdx = world.marketOrders.findIndex((o) => o.id === orderId);
          if (orderIdx < 0) {
            res.status(404).json({ error: 'Esta orden de venta ya fue comprada o cancelada.' });
            return;
          }
          const order = world.marketOrders[orderIdx];
          if (order.sellerId === player.id) {
            res.status(400).json({
              error: 'No puedes comprar tu propia orden de venta. Si deseas recuperar tu artículo, haz clic en Cancelar Orden.',
            });
            return;
          }

          const buyerBase = player.baseId
            ? world.bases.find((b) => b.id === player.baseId) || null
            : null;
          if (!buyerBase || buyerBase.isDestroyed) {
            res.status(400).json({
              error: 'Necesitas una Base Estelar activa para comprar en la Sala de Comercio.',
            });
            return;
          }

          const buyerZoneId = getBaseZoneId(buyerBase);
          const sellerCheck = world.players[order.sellerId] || null;
          if (sellerCheck && getPlayerZoneId(sellerCheck) !== buyerZoneId) {
            res.status(400).json({
              error: `Solo puedes comerciar con comandantes dentro de tu misma Zona (Zona ${buyerZoneId}).`,
            });
            return;
          }
          const zoneActiveOrders = world.marketOrders.filter((o) => {
            const oSeller = world.players[o.sellerId];
            return oSeller ? getPlayerZoneId(oSeller) === buyerZoneId : true;
          });

          // Regla de trading tipo Exchange:
          // "deben estar arriba los precios mas economicos, debe venderse primero el precio mas economico,
          // no se puede comprar a un precio mas caro que el mas economico que este en ese momento, tal como se hace en un trading de un exchange."
          const cheapestExecutionCheck = validateMarketOrderCheapestFirstExecution({
            targetOrder: order,
            allActiveOrders: zoneActiveOrders,
            buyerPlayerId: player.id,
          });
          if (!cheapestExecutionCheck.allowed) {
            res.status(400).json({
              error:
                cheapestExecutionCheck.reason ||
                'Debe venderse primero la orden con el precio más económico disponible en este momento.',
            });
            return;
          }

          // Restricción de cantidad de naves y defensas por encima de la capacidad según el nivel de la base:
          // - Hasta +50 naves de batalla por encima de la capacidad que tenga.
          // - Hasta +25 defensas por encima de la capacidad que tenga.
          // - Las naves recolectoras NUNCA pueden ir por encima de la capacidad que tenga (+0).
          if (order.itemKind === 'ship' || order.itemKind === 'defense') {
            const buyerActiveShips = world.ships.filter(
              (s) =>
                s.ownerId === player.id &&
                s.energy > 0 &&
                !s.isPirate &&
                !s.isTitanus &&
                !s.isBlessCarrier &&
                !s.isBless2Carrier
            );
            const buyerQueuedShips = Array.isArray(buyerBase.shipBuildQueue)
              ? buyerBase.shipBuildQueue
              : [];
            const buyerZoneBless = getZoneBlessState(getBaseZoneId(buyerBase));
            const buyerPendingBless = Array.isArray(buyerZoneBless?.pendingDispatches)
              ? buyerZoneBless.pendingDispatches.filter((d) => d.buyerPlayerId === player.id)
              : [];
            const buyerOutboundCouriers = Array.isArray(buyerZoneBless?.couriers)
              ? buyerZoneBless.couriers.filter(
                  (c) => c.buyerPlayerId === player.id && c.phase === 'outbound'
                )
              : [];

            const totalHarvesters =
              buyerActiveShips.filter((s) => SHIP_CATALOG[s.typeId]?.isHarvester).length +
              buyerQueuedShips.filter((q) => SHIP_CATALOG[q.typeId]?.isHarvester).length +
              buyerPendingBless.filter(
                (d) =>
                  d.reward.kind === 'ship' &&
                  d.reward.shipTypeId &&
                  SHIP_CATALOG[d.reward.shipTypeId]?.isHarvester
              ).length;
            const totalWarships =
              buyerActiveShips.filter((s) => !SHIP_CATALOG[s.typeId]?.isHarvester).length +
              buyerQueuedShips.filter((q) => !SHIP_CATALOG[q.typeId]?.isHarvester).length +
              buyerPendingBless.filter(
                (d) =>
                  d.reward.kind === 'ship' &&
                  (!d.reward.shipTypeId || !SHIP_CATALOG[d.reward.shipTypeId]?.isHarvester)
              ).length;
            const totalDefenses =
              (Array.isArray(buyerBase.defenses) ? buyerBase.defenses.length : 0) +
              (Array.isArray(buyerBase.defenseBuildQueue) ? buyerBase.defenseBuildQueue.length : 0) +
              buyerPendingBless.filter((d) => d.reward.kind === 'defense').length +
              buyerOutboundCouriers.length;

            const sTypeForCheck =
              order.itemKind === 'ship'
                ? order.shipTypeId || order.escrowedShip?.typeId || 'interceptor'
                : undefined;

            const overCapCheck = canAcquireUnitWithOverCapacityLimit({
              kind: order.itemKind,
              shipTypeId: sTypeForCheck,
              baseLevel: buyerBase.level,
              currentWarships: totalWarships,
              currentHarvesters: totalHarvesters,
              currentDefenses: totalDefenses,
            });
            if (!overCapCheck.allowed) {
              res.status(400).json({
                error:
                  overCapCheck.reason ||
                  'Has alcanzado el límite máximo de naves o defensas por encima de la capacidad de tu base.',
              });
              return;
            }
          }

          const nowTs = Date.now();
          let paidPriceBlocks = Math.max(1, Math.floor(order.priceBlocks));
          let boughtCrystalsAmount = 0;
          let itemTitle = getMarketOrderDisplayTitleEs(order);
          let isPartialCrystalSale = false;

          if (order.itemKind === 'crystal') {
            const rawRequestedCrystals =
              payload?.requestedCrystalAmount !== undefined &&
              payload?.requestedCrystalAmount !== null &&
              String(payload?.requestedCrystalAmount).trim() !== ''
                ? Number(payload.requestedCrystalAmount)
                : undefined;

            const crystalPurchaseCheck = calculateMarketCrystalPartialPurchase({
              orderCrystalAmount: Math.max(1, Math.floor(order.crystalAmount || 1)),
              orderPriceBlocks: Math.max(1, Math.floor(order.priceBlocks)),
              unitPriceBlocksPerCrystal: order.unitPriceBlocksPerCrystal,
              requestedCrystalAmount: rawRequestedCrystals,
              buyerAvailableBlocks: player.blocks,
            });

            if (!crystalPurchaseCheck.allowed) {
              res.status(400).json({
                error:
                  crystalPurchaseCheck.reason ||
                  'No se pudo completar la compra de Crystal.',
              });
              return;
            }

            paidPriceBlocks = crystalPurchaseCheck.costBlocks;
            boughtCrystalsAmount = crystalPurchaseCheck.crystalBought;
            itemTitle = `${boughtCrystalsAmount.toLocaleString()} Crystal`;
            isPartialCrystalSale = !crystalPurchaseCheck.isFullOrderPurchase;

            if (crystalPurchaseCheck.isFullOrderPurchase) {
              world.marketOrders.splice(orderIdx, 1);
            } else {
              order.crystalAmount = crystalPurchaseCheck.remainingCrystalAmount;
              order.priceBlocks = crystalPurchaseCheck.remainingPriceBlocks;
            }
          } else {
            if (player.blocks < paidPriceBlocks) {
              res.status(400).json({
                error: `Necesitas ${paidPriceBlocks.toLocaleString()} BLOCK para comprar esta orden (tienes ${Math.floor(player.blocks).toLocaleString()} BLOCK).`,
              });
              return;
            }
            world.marketOrders.splice(orderIdx, 1);
          }

          world.marketOrders = sortMarketOrdersByCheapestFirst(world.marketOrders);

          // Transferir BLOCK del comprador al vendedor
          player.blocks -= paidPriceBlocks;

          const seller = world.players[order.sellerId] || null;
          if (seller) {
            seller.blocks += paidPriceBlocks;
            sealPlayerAccountResources(seller, DATA_DIR);
          }

          // Entregar el artículo comprado al comprador
          if (order.itemKind === 'ship') {
            const sType = order.shipTypeId || order.escrowedShip?.typeId || 'interceptor';
            const sLevel = Math.max(
              1,
              Math.min(MAX_SHIP_LEVEL, order.shipLevel || order.escrowedShip?.level || 1)
            );
            const spec = SHIP_CATALOG[sType];
            const buyerShipsNow = world.ships.filter((s) => s.ownerId === player.id && s.energy > 0);
            const buyerWarshipsNow = buyerShipsNow.filter((s) => !SHIP_CATALOG[s.typeId].isHarvester);
            const currentOrbitingWarships = buyerWarshipsNow.filter(
              (s) => s.order === 'orbit_base' || s.order === 'defend'
            ).length;
            const canJoinBaseOrbit =
              spec.isHarvester || currentOrbitingWarships < MAX_BASE_ORBITING_WARSHIPS;

            const spawnAngle = Math.random() * Math.PI * 2;
            let spawnX = Math.round(buyerBase.x + Math.cos(spawnAngle) * 250);
            let spawnY = Math.round(buyerBase.y + Math.sin(spawnAngle) * 250);
            if (!canJoinBaseOrbit) {
              const extraIdx = Math.max(0, buyerWarshipsNow.length - MAX_BASE_ORBITING_WARSHIPS);
              const standbyPos = getBaseStandbySquadronPosition(
                buyerBase.x,
                buyerBase.y,
                buyerBase.crystalNode.x,
                buyerBase.crystalNode.y,
                extraIdx,
                sType
              );
              spawnX = standbyPos.x;
              spawnY = standbyPos.y;
            }

            const purchasedShip = createShipInstance({
              id: `${buyerBase.id}-ship-mkt-${nowTs}-${Math.random().toString(36).slice(2, 6)}`,
              ownerId: player.id,
              ownerName: player.username,
              baseId: buyerBase.id,
              zoneId: buyerZoneId,
              typeId: sType,
              level: sLevel,
              x: spawnX,
              y: spawnY,
              order: spec.isHarvester ? 'harvest' : canJoinBaseOrbit ? 'defend' : 'move',
              equippedPowers:
                spec.isCruiser ? [...(player.unlockedCruiserPowers || [])] : [],
            });
            if (!canJoinBaseOrbit) {
              purchasedShip.targetX = spawnX;
              purchasedShip.targetY = spawnY;
            }
            world.ships.push(purchasedShip);
          } else if (order.itemKind === 'defense') {
            const dType = order.defenseTypeId || order.escrowedDefense?.typeId || 'kinetic_turret';
            const dLevel = Math.max(
              1,
              Math.min(MAX_DEFENSE_LEVEL, order.defenseLevel || order.escrowedDefense?.level || 1)
            );
            const defSpec = DEFENSE_CATALOG[dType];
            const dStats = getDefenseStatsForBaseLevel(dType, buyerBase.level, dLevel);
            const caps = getBaseCapacities(buyerBase.level);
            const desiredAngle = Math.random() * Math.PI * 2;
            const desiredDist = defSpec.placement === 'attached' ? 88 : 204;
            const resolvedPolar = resolveNonOverlappingDefensePolar({
              typeId: dType,
              desiredAngleRad: desiredAngle,
              desiredDistance: desiredDist,
              maxDefenseRadius: caps.maxDefenseRadius,
              existingDefenses: buyerBase.defenses.map((d) => ({
                id: d.id,
                typeId: d.typeId,
                angleRad: d.angleRad,
                distance: d.distance || 88,
              })),
            });
            buyerBase.defenses.push({
              id: `${buyerBase.id}-def-mkt-${nowTs}-${Math.random().toString(36).slice(2, 6)}`,
              typeId: dType,
              level: dLevel,
              placement: defSpec.placement,
              angleRad: resolvedPolar.angleRad,
              aimAngleRad: resolvedPolar.angleRad,
              distance: resolvedPolar.distance,
              energy: dStats.maxEnergy,
              maxEnergy: dStats.maxEnergy,
              lastFiredAt: 0,
            });
          } else if (order.itemKind === 'crystal') {
            player.crystals += boughtCrystalsAmount;
            buyerBase.storedCrystals += boughtCrystalsAmount;
          }

          // Registrar la transacción en el historial del mercado (hasta 40 transacciones por cada caso, eliminando la 41)
          if (!Array.isArray(world.marketHistory)) {
            world.marketHistory = [];
          }
          const segmentCase = getMarketSegmentCaseForItemKind(order.itemKind);
          const crystalAmt =
            order.itemKind === 'crystal' ? Math.max(1, boughtCrystalsAmount) : undefined;
          const newTx: GalaxyMarketTransaction = {
            id: `mkt-tx-${nowTs}-${Math.random().toString(36).slice(2, 7)}`,
            timestamp: nowTs,
            segmentCase,
            itemKind: order.itemKind,
            sellerId: order.sellerId,
            sellerName: seller?.username || order.sellerName,
            buyerId: player.id,
            buyerName: player.username,
            priceBlocks: paidPriceBlocks,
            itemNameEs: itemTitle,
            shipTypeId: order.shipTypeId,
            shipLevel: order.shipLevel,
            defenseTypeId: order.defenseTypeId,
            defenseLevel: order.defenseLevel,
            crystalAmount: crystalAmt,
            unitPriceBlocksPerCrystal:
              crystalAmt && crystalAmt > 0
                ? Number((paidPriceBlocks / crystalAmt).toFixed(4))
                : undefined,
          };
          world.marketHistory.unshift(newTx);
          world.marketHistory = enforceMarketHistoryLimitPerCase(
            world.marketHistory,
            MAX_MARKET_HISTORY_PER_CASE
          );

          // Regla de notificación del mercado:
          // "la unica notificacion que recibe es un mensaje cuando se vende algo que haya puesto."
          if (seller) {
            const sellerBase = seller.baseId
              ? world.bases.find((b) => b.id === seller.baseId) || null
              : null;
            pushGalaxyMessage({
              recipientId: seller.id,
              senderId: 'galaxy-market',
              senderName: 'Sala de Comercio Galáctico',
              subject: isPartialCrystalSale
                ? `Venta Parcial: ${itemTitle} (+${paidPriceBlocks.toLocaleString()} BLOCK)`
                : `Venta Completada: ${itemTitle} (+${paidPriceBlocks.toLocaleString()} BLOCK)`,
              body: isPartialCrystalSale
                ? `Comandante ${seller.username}: El Comandante ${player.username} compró ${itemTitle} de tu orden de venta en la Sala de Comercio. Has recibido +${paidPriceBlocks.toLocaleString()} BLOCK en tu saldo (quedan ${(order.crystalAmount || 0).toLocaleString()} Crystal activos en tu orden por ${(order.priceBlocks || 0).toLocaleString()} BLOCK).`
                : `Comandante ${seller.username}: Tu orden de venta de ${itemTitle} en la Sala de Comercio fue comprada por el Comandante ${player.username}. Has recibido +${paidPriceBlocks.toLocaleString()} BLOCK en tu saldo.`,
              category: 'system',
              urgent: false,
              read: false,
              alertDismissed: true,
              relatedBaseId: sellerBase?.id ?? null,
              relatedBaseName: sellerBase?.name ?? null,
              relatedBaseX: sellerBase?.x ?? null,
              relatedBaseY: sellerBase?.y ?? null,
            });
          }

          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            transaction: newTx,
            message: `¡Compra realizada con éxito! Recibiste ${itemTitle} por ${paidPriceBlocks.toLocaleString()} BLOCK.`,
          });
          return;
        }

        case 'bless_exchange': {
          const base = world.bases.find((b) => b.id === player.baseId);
          if (!base || base.isDestroyed) {
            res.status(400).json({ error: 'Primero necesitas una Base Estelar activa para intercambiar con la nave Bless.' });
            return;
          }
          const tierCrystals = Number(payload?.tierCrystals ?? payload?.crystalAmount);
          if (!isValidBlessExchangeTier(tierCrystals)) {
            res.status(400).json({ error: 'Selecciona una opción válida de intercambio: 50, 150 o 350 de Cristal.' });
            return;
          }
          const baseZoneId = getBaseZoneId(base);
          const bState = getZoneBlessState(baseZoneId);
          const activeBlessShip =
            world.ships.find((s) => s.isBlessCarrier && getShipZoneId(s) === baseZoneId) || null;
          if (!bState || !activeBlessShip) {
            res.status(400).json({ error: 'La nave de intercambios Bless no se encuentra en el escenario en este momento.' });
            return;
          }
          const activeBattleRoomForBless = world.warModeConfig?.enabled
            ? findPlayerActiveWarModeBattleRoom(player.id, world.activeBattleRooms)
            : null;
          const battlePartForBless = activeBattleRoomForBless?.participants.find(
            (p) => p.playerId === player.id
          );
          const effectiveBaseXForBless =
            battlePartForBless &&
            Math.hypot(battlePartForBless.savedHomeX - activeBlessShip.x, battlePartForBless.savedHomeY - activeBlessShip.y) <
              Math.hypot(base.x - activeBlessShip.x, base.y - activeBlessShip.y)
              ? battlePartForBless.savedHomeX
              : base.x;
          const effectiveBaseYForBless =
            battlePartForBless &&
            Math.hypot(battlePartForBless.savedHomeX - activeBlessShip.x, battlePartForBless.savedHomeY - activeBlessShip.y) <
              Math.hypot(base.x - activeBlessShip.x, base.y - activeBlessShip.y)
              ? battlePartForBless.savedHomeY
              : base.y;
          const interactionCheck = canBaseInteractWithBless({
            blessPhase: bState.phase,
            blessX: activeBlessShip.x,
            blessY: activeBlessShip.y,
            baseX: effectiveBaseXForBless,
            baseY: effectiveBaseYForBless,
            maxRange: activeBattleRoomForBless ? Math.max(BLESS_INTERACTION_RANGE, 100000) : BLESS_INTERACTION_RANGE,
          });
          if (!interactionCheck.allowed) {
            res.status(400).json({ error: interactionCheck.reason || 'No puedes intercambiar en este momento.' });
            return;
          }
          // Restricción: cada usuario en cada aparición de Bless solo puede intercambiar hasta 2 veces cada segmento (50, 150, 350)
          const segmentCheck = canPlayerExchangeBlessSegment(
            bState.exchangesByPlayer,
            player.id,
            tierCrystals
          );
          if (!segmentCheck.allowed) {
            res.status(400).json({
              error:
                segmentCheck.reason ||
                `Solo puedes intercambiar hasta 2 veces en el segmento de ${tierCrystals} Crystal por cada aparición de Bless.`,
            });
            return;
          }
          if (player.crystals < tierCrystals) {
            res.status(400).json({
              error: `Necesitas ${tierCrystals} Cristales Energéticos para este intercambio (tienes ${player.crystals}).`,
            });
            return;
          }

          // Restricción de sobre-capacidad según el nivel de la base al obtener de la nave Bless:
          // - Hasta +50 naves por encima de la capacidad que tenga (segmentos 150 y 350 Crystal).
          // - Hasta +25 defensas por encima de la capacidad que tenga (segmento 50 Crystal).
          const playerActiveShips = world.ships.filter(
            (s) =>
              s.ownerId === player.id &&
              s.energy > 0 &&
              !s.isPirate &&
              !s.isTitanus &&
              !s.isBlessCarrier &&
              !s.isBless2Carrier
          );
          const playerQueuedShips = Array.isArray(base.shipBuildQueue) ? base.shipBuildQueue : [];
          const playerPendingBless = Array.isArray(bState.pendingDispatches)
            ? bState.pendingDispatches.filter((d) => d.buyerPlayerId === player.id)
            : [];
          const playerOutboundCouriers = Array.isArray(bState.couriers)
            ? bState.couriers.filter(
                (c) => c.buyerPlayerId === player.id && c.phase === 'outbound'
              )
            : [];

          const totalWarships =
            playerActiveShips.filter((s) => !SHIP_CATALOG[s.typeId]?.isHarvester).length +
            playerQueuedShips.filter((q) => !SHIP_CATALOG[q.typeId]?.isHarvester).length +
            playerPendingBless.filter(
              (d) =>
                d.reward.kind === 'ship' &&
                (!d.reward.shipTypeId || !SHIP_CATALOG[d.reward.shipTypeId]?.isHarvester)
            ).length;
          const totalDefenses =
            (Array.isArray(base.defenses) ? base.defenses.length : 0) +
            (Array.isArray(base.defenseBuildQueue) ? base.defenseBuildQueue.length : 0) +
            playerPendingBless.filter((d) => d.reward.kind === 'defense').length +
            playerOutboundCouriers.length;

          const blessOverCapCheck = canAcquireUnitWithOverCapacityLimit({
            kind: tierCrystals === 50 ? 'defense' : 'ship',
            shipTypeId: tierCrystals === 50 ? undefined : 'interceptor',
            baseLevel: base.level,
            currentWarships: totalWarships,
            currentDefenses: totalDefenses,
          });
          if (!blessOverCapCheck.allowed) {
            res.status(400).json({
              error:
                blessOverCapCheck.reason ||
                'Has alcanzado el límite máximo de unidades por encima de la capacidad de tu base.',
            });
            return;
          }

          player.crystals -= tierCrystals;
          base.storedCrystals = Math.max(0, base.storedCrystals - tierCrystals);
          bState.crystalsReceived = (bState.crystalsReceived || 0) + tierCrystals;
          bState.exchangesByPlayer = recordPlayerBlessSegmentExchange(
            bState.exchangesByPlayer,
            player.id,
            tierCrystals
          );
          if (!Array.isArray(bState.inRangeRevealedPlayerIds)) {
            bState.inRangeRevealedPlayerIds = [];
          }
          if (!bState.inRangeRevealedPlayerIds.includes(player.id)) {
            bState.inRangeRevealedPlayerIds.push(player.id);
          }

          const reward = rollBlessExchangeReward(tierCrystals);
          const nowTs = Date.now();
          bState.pendingDispatches.push({
            id: `bless-disp-${nowTs}-${Math.random().toString(36).slice(2, 6)}`,
            blessShipId: activeBlessShip.id,
            blessShipX: activeBlessShip.x,
            blessShipY: activeBlessShip.y,
            buyerPlayerId: player.id,
            buyerPlayerName: player.username,
            targetBaseId: base.id,
            dispatchAt: nowTs + BLESS_ROULETTE_DURATION_MS,
            reward,
          });

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            reward,
            rouletteDurationMs: BLESS_ROULETTE_DURATION_MS,
            exchangesUsedInSegment: segmentCheck.used + 1,
            maxExchangesPerSegment: segmentCheck.maxAllowed,
            message: `¡Intercambio con Bless completado (-${tierCrystals} Cristal)! Ganaste: ${reward.itemName}.`,
          });
          return;
        }

        case 'apply_live_update': {
          const title = String(payload?.title || 'Parche Galáctico en Vivo').trim();
          const description = String(
            payload?.description || 'Optimización de recolectores y telemetría de combate en vivo.'
          ).trim();
          const yieldMult = Number(payload?.crystalYieldMultiplier ?? world.crystalYieldMultiplier);
          const speedMult = Number(payload?.combatSpeedMultiplier ?? world.combatSpeedMultiplier);

          world.crystalYieldMultiplier = Math.max(0.5, Math.min(3.0, yieldMult));
          world.combatSpeedMultiplier = Math.max(0.5, Math.min(2.5, speedMult));
          const patchNum = world.liveUpdates.length + 1;
          world.version = `1.${patchNum}.0-LIVE`;

          world.liveUpdates.unshift({
            id: `update-${Date.now()}`,
            version: world.version,
            title,
            description,
            appliedAt: Date.now(),
            crystalYieldMultiplier: world.crystalYieldMultiplier,
            combatSpeedMultiplier: world.combatSpeedMultiplier,
          });
          if (world.liveUpdates.length > 15) {
            world.liveUpdates.length = 15;
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Actualización en vivo ${world.version} aplicada sin interrumpir el universo ni perder progreso.`,
          });
          return;
        }

        case 'buy_galactic_jumps': {
          const requestedQty = Number(payload?.quantity ?? 1);
          const base = player.baseId
            ? world.bases.find((b) => b.id === player.baseId && b.ownerId === player.id) || null
            : null;
          const jumpPricing = getEffectiveSuperWeaponPricing(
            'galactic_jump',
            world.gameplayPricing
          );
          const check = canPurchaseGalacticJumps({
            hasBase: Boolean(base),
            baseIsDestroyed: Boolean(base?.isDestroyed),
            baseLevel: base?.level ?? 0,
            quantity: requestedQty,
            playerBlocks: player.blocks,
            playerCrystals: player.crystals,
            customUnitCosts: {
              costBlocks: jumpPricing.costBlocks,
              costCrystals: jumpPricing.costCrystals,
            },
          });
          if (!check.allowed || !base) {
            res.status(400).json({
              error: check.reason || 'No puedes adquirir Saltos Galácticos en este momento.',
            });
            return;
          }

          player.blocks = Math.max(0, player.blocks - check.costBlocks);
          player.crystals = Math.max(0, player.crystals - check.costCrystals);
          base.storedCrystals = player.crystals;
          const currentJumps = Math.max(0, Math.floor(Number(player.galacticJumps ?? base.galacticJumps ?? 0)));
          const nextJumps = currentJumps + check.quantity;
          player.galacticJumps = nextJumps;
          base.galacticJumps = nextJumps;
          sealPlayerAccountResources(player, DATA_DIR);

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            galacticJumps: nextJumps,
            message: `⚡ ¡Has adquirido ${check.quantity} Salto(s) Galáctico(s)! Ahora dispones de ${nextJumps} Salto(s) G (cada salto teletransporta hasta ${GALACTIC_JUMP_MAX_SHIPS} naves seleccionadas en 3 segundos y consume ${jumpPricing.useCostCrystals.toLocaleString()} Crystal al usarse).`,
          });
          return;
        }

        case 'galactic_jump_fleet': {
          const nowTs = Date.now();
          const base = player.baseId
            ? world.bases.find((b) => b.id === player.baseId && b.ownerId === player.id) || null
            : null;
          const availableJumps = Math.max(
            0,
            Math.floor(Number(player.galacticJumps ?? base?.galacticJumps ?? 0))
          );
          const jumpPricing = getEffectiveSuperWeaponPricing(
            'galactic_jump',
            world.gameplayPricing
          );
          const jumpUseCheck = canUseGalacticJump({
            availableJumps,
            playerCrystals: player.crystals,
            playerBlocks: player.blocks,
            useCostCrystals: jumpPricing.useCostCrystals,
            useCostBlocks: jumpPricing.useCostBlocks,
          });
          if (!jumpUseCheck.allowed) {
            res.status(400).json({
              error:
                jumpUseCheck.reason ||
                'No cumples los requisitos para ejecutar el Salto Galáctico.',
            });
            return;
          }

          const rawTargetX = Number(payload?.targetX);
          const rawTargetY = Number(payload?.targetY);
          if (!Number.isFinite(rawTargetX) || !Number.isFinite(rawTargetY)) {
            res.status(400).json({
              error: 'Debes indicar un punto válido del mapa para realizar el Salto Galáctico.',
            });
            return;
          }

          const requestedIds = Array.isArray(payload?.shipIds)
            ? new Set(payload.shipIds.map(String))
            : null;
          const candidateShips = world.ships.filter(
            (s) =>
              s.ownerId === player.id &&
              s.energy > 0 &&
              !s.isPirate &&
              !s.isTitanus &&
              !s.isBlessCarrier &&
              !s.isBless2Carrier &&
              !SHIP_CATALOG[s.typeId].isHarvester &&
              !(typeof s.upgradeCompletesAt === 'number' && s.upgradeCompletesAt > nowTs) &&
              !isShipInGalacticJumpTransit(s, nowTs) &&
              (!requestedIds || requestedIds.size === 0 || requestedIds.has(s.id))
          );

          if (candidateShips.length === 0) {
            res.status(400).json({
              error: 'Selecciona al menos 1 nave operativa para ejecutar el Salto Galáctico.',
            });
            return;
          }

          const { jumpingShips } = selectShipsForGalacticJump(
            candidateShips,
            GALACTIC_JUMP_MAX_SHIPS
          );
          const playerZoneId = getPlayerZoneId(player);
          let effectiveJumpTargetX = rawTargetX;
          let effectiveJumpTargetY = rawTargetY;
          if (world.warModeConfig?.enabled) {
            const activeBattleRoom = findPlayerActiveWarModeBattleRoom(
              player.id,
              world.activeBattleRooms
            );
            if (activeBattleRoom) {
              const clampedJump = clampPointToWarModeBattleArena(
                effectiveJumpTargetX,
                effectiveJumpTargetY,
                activeBattleRoom.arenaBounds,
                40
              );
              effectiveJumpTargetX = clampedJump.x;
              effectiveJumpTargetY = clampedJump.y;
            } else if (
              base &&
              shouldEnforceWarModeOutsideBattleShipPerimeter({
                warModeConfig: world.warModeConfig,
                isPlayerInActiveBattle: false,
                isTitanusActiveInZone: isTitanusActiveInZoneOnServer(playerZoneId),
              })
            ) {
              const clampedJump = clampPointToPlayerHomeBasePerimeter({
                x: effectiveJumpTargetX,
                y: effectiveJumpTargetY,
                baseX: base.x,
                baseY: base.y,
                maxRadiusU: normalizeAdminWarModeConfig(world.warModeConfig)
                  .outsideBattleShipPerimeterRadiusU,
              });
              effectiveJumpTargetX = clampedJump.x;
              effectiveJumpTargetY = clampedJump.y;
            }
          }
          const destinations = computeGalacticJumpDestinations({
            ships: jumpingShips,
            targetX: effectiveJumpTargetX,
            targetY: effectiveJumpTargetY,
            zoneId: playerZoneId,
          });
          const destById = new Map(destinations.map((d) => [d.shipId, d]));

          for (const ship of jumpingShips) {
            const dest = destById.get(ship.id);
            if (!dest) continue;
            ship.jumpingFromX = dest.fromX;
            ship.jumpingFromY = dest.fromY;
            ship.jumpingToX = dest.toX;
            ship.jumpingToY = dest.toY;
            ship.jumpStartedAt = nowTs;
            ship.jumpArrivesAt = nowTs + GALACTIC_JUMP_DURATION_MS;
            ship.jumpAppearEffectUntil =
              nowTs + GALACTIC_JUMP_DURATION_MS + GALACTIC_JUMP_APPEAR_EFFECT_DURATION_MS;
            ship.angle = dest.angle;
            ship.vx = 0;
            ship.vy = 0;
            ship.order = 'attack_move';
            ship.targetBaseId = null;
            ship.targetX = dest.toX;
            ship.targetY = dest.toY;
            delete ship.patrolStartX;
            delete ship.patrolStartY;
            delete ship.patrolEndX;
            delete ship.patrolEndY;
            delete ship.patrolDirection;
            delete ship.patrolUntil;
          }

          const nextJumps = Math.max(0, availableJumps - 1);
          player.galacticJumps = nextJumps;
          if (jumpUseCheck.costBlocks > 0) {
            player.blocks = Math.max(0, player.blocks - jumpUseCheck.costBlocks);
          }
          if (jumpUseCheck.costCrystals > 0) {
            player.crystals = Math.max(0, player.crystals - jumpUseCheck.costCrystals);
          }
          if (base) {
            base.galacticJumps = nextJumps;
            base.storedCrystals = player.crystals;
          }
          sealPlayerAccountResources(player, DATA_DIR);

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          const randomCapNote =
            candidateShips.length > GALACTIC_JUMP_MAX_SHIPS
              ? ` (${GALACTIC_JUMP_MAX_SHIPS} seleccionadas al azar de ${candidateShips.length})`
              : '';
          const crystalCostNote =
            jumpUseCheck.costCrystals > 0
              ? ` (-${jumpUseCheck.costCrystals.toLocaleString()} Crystal)`
              : '';
          res.json({
            ok: true,
            galacticJumps: nextJumps,
            jumpedShipIds: jumpingShips.map((s) => s.id),
            message: `⚡ ¡SALTO GALÁCTICO INICIADO!${crystalCostNote} ${jumpingShips.length} nave(s)${randomCapNote} han desaparecido y aparecerán en el punto señalado en 3 segundos. (Saltos G restantes: ${nextJumps})`,
          });
          return;
        }

        case 'buy_super_weapon': {
          const typeId = String(payload?.typeId || '').trim() as SuperWeaponId;
          const spec = SUPER_WEAPON_CATALOG[typeId];
          if (!spec) {
            res.status(400).json({ error: 'Tipo de super arma no válido.' });
            return;
          }

          if (!player.baseId) {
            res.status(400).json({ error: 'Debes poseer una base espacial para adquirir Super Armas.' });
            return;
          }

          const base = world.bases.find((b) => b.id === player.baseId && b.ownerId === player.id);
          if (!base || base.isDestroyed) {
            res.status(400).json({ error: 'Tu base no está operativa en este momento.' });
            return;
          }

          if (!Array.isArray(base.superWeapons)) {
            base.superWeapons = [];
          }

          const nowTs = Date.now();
          if (typeId === 'atomic_plasma') {
            const alreadyOwnsAtomic =
              base.superWeapons.some((w) => w.typeId === 'atomic_plasma') ||
              base.activeSuperWeapon?.typeId === 'atomic_plasma';
            if (alreadyOwnsAtomic) {
              res.status(400).json({
                error: 'Ya posees una Atomic Plasma en tu base. Solo puedes tener 1 a la vez.',
              });
              return;
            }
          }

          const swPricing = getEffectiveSuperWeaponPricing(typeId, world.gameplayPricing);
          const check = canPurchaseSuperWeaponForBase({
            baseLevel: base.level,
            currentStoredSuperWeaponsCount: base.superWeapons.length,
            typeId,
            lastAtomicPlasmaUsedAt: player.lastAtomicPlasmaUsedAt,
            lastAtomicPlasmaPurchasedAt: player.lastAtomicPlasmaPurchasedAt,
            storedSuperWeapons: base.superWeapons,
            activeSuperWeapon: base.activeSuperWeapon,
            activeAntiAtomicShield: base.activeAntiAtomicShield,
            nowMs: nowTs,
            customPricing: swPricing,
          });
          if (!check.allowed) {
            res.status(400).json({ error: check.reason || 'No puedes adquirir más Super Armas.' });
            return;
          }

          if (player.blocks < swPricing.costBlocks) {
            res.status(400).json({
              error: `Blocks insuficientes. Necesitas ${swPricing.costBlocks} BLOCK (tienes ${Math.floor(player.blocks)} BLOCK).`,
            });
            return;
          }

          if (swPricing.costCrystals > 0 && player.crystals < swPricing.costCrystals) {
            res.status(400).json({
              error: `Cristal insuficiente. Necesitas ${swPricing.costCrystals} Cristal (tienes ${Math.floor(player.crystals)}).`,
            });
            return;
          }

          player.blocks = Math.max(0, player.blocks - swPricing.costBlocks);
          if (swPricing.costCrystals > 0) {
            player.crystals = Math.max(0, player.crystals - swPricing.costCrystals);
          }
          base.storedCrystals = player.crystals;
          sealPlayerAccountResources(player, DATA_DIR);

          const weaponMaxUses =
            spec.id === 'atomic_plasma'
              ? ATOMIC_PLASMA_MAX_USES
              : spec.id === 'anti_atomic_shield'
              ? ANTI_ATOMIC_SHIELD_MAX_USES
              : SUPER_WEAPON_MAX_USES;
          if (spec.id === 'atomic_plasma') {
            // El enfriamiento individual por jugador inicia cuando el usuario la usa (fire_atomic_plasma)
            player.lastAtomicPlasmaUsedAt = null;
            player.lastAtomicPlasmaPurchasedAt = null;
          }

          base.superWeapons.push({
            id: `sw-${nowTs}-${Math.random().toString(36).slice(2, 7)}`,
            typeId: spec.id,
            level: 1,
            purchasedAt: nowTs,
            remainingUses: weaponMaxUses,
            maxUses: weaponMaxUses,
          });

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          const atomicMinCrystals =
            swPricing.fireMinCrystals ?? ATOMIC_PLASMA_FIRE_MIN_CRYSTALS;
          const atomicConsumePct =
            swPricing.fireConsumePercent ?? Math.round(ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO * 100);
          res.json({
            ok: true,
            message:
              spec.id === 'atomic_plasma'
                ? `☢️ ATOMIC PLASMA (Nv. 1 · 1 solo uso) adquirida y acoplada a tu base (${base.superWeapons.length}/${MAX_BASE_SUPER_WEAPONS}). Para dispararla necesitarás mínimo ${atomicMinCrystals.toLocaleString()} Crystal (consumirá el ${atomicConsumePct}% al cargar). Cuando la uses, volverá a estar disponible para ti tras 5 días (independiente por jugador).`
                : spec.id === 'anti_atomic_shield'
                ? `🛡️ ESCUDO ANTI ATOMIC (${ANTI_ATOMIC_SHIELD_MAX_USES}/${ANTI_ATOMIC_SHIELD_MAX_USES} activaciones · -40% daño de Atomic Plasma) adquirido para tu base (${base.superWeapons.length}/${MAX_BASE_SUPER_WEAPONS}). Puede activarse manualmente o automáticamente cuando se dispare un Atomic Plasma. No podrás comprar otro hasta culminar las ${ANTI_ATOMIC_SHIELD_MAX_USES} activaciones.`
                : `${spec.name} (Nv. 1 · ${weaponMaxUses}/${weaponMaxUses} usos) adquirida y acoplada al arsenal de Super Armas de tu base (${base.superWeapons.length}/${MAX_BASE_SUPER_WEAPONS}).`,
          });
          return;
        }

        case 'upgrade_super_weapon': {
          const superWeaponId = String(payload?.superWeaponId || '').trim();
          if (!player.baseId) {
            res.status(400).json({ error: 'Debes poseer una base espacial.' });
            return;
          }

          const base = world.bases.find((b) => b.id === player.baseId && b.ownerId === player.id);
          if (!base || base.isDestroyed) {
            res.status(400).json({ error: 'Tu base no está operativa en este momento.' });
            return;
          }

          if (base.level < SUPER_WEAPON_MIN_BASE_LEVEL) {
            res.status(400).json({
              error: `La base debe ser al menos Nivel ${SUPER_WEAPON_MIN_BASE_LEVEL} para operar Super Armas.`,
            });
            return;
          }

          if (!Array.isArray(base.superWeapons)) {
            base.superWeapons = [];
          }

          const swItem = base.superWeapons.find((w) => w.id === superWeaponId);
          if (!swItem) {
            res.status(404).json({ error: 'Super arma no encontrada en el arsenal de tu base.' });
            return;
          }

          if (swItem.level >= SUPER_WEAPON_MAX_LEVEL) {
            res.status(400).json({
              error: `Esta Super Arma ya alcanzó su nivel máximo (Nivel ${SUPER_WEAPON_MAX_LEVEL}).`,
            });
            return;
          }

          const spec = SUPER_WEAPON_CATALOG[swItem.typeId];
          const swPricing = getEffectiveSuperWeaponPricing(
            swItem.typeId,
            world.gameplayPricing
          );
          const nextLevel = swItem.level + 1;
          const upgBlocks = Math.round(swPricing.upgradeCostBlocks * swItem.level);
          const upgCrystals = Math.round(swPricing.upgradeCostCrystals * swItem.level);

          if (player.blocks < upgBlocks) {
            res.status(400).json({
              error: `Blocks insuficientes para mejorar a Nivel ${nextLevel}. Necesitas ${upgBlocks} BLOCK.`,
            });
            return;
          }
          if (player.crystals < upgCrystals) {
            res.status(400).json({
              error: `Cristal insuficiente para mejorar a Nivel ${nextLevel}. Necesitas ${upgCrystals} Cristal.`,
            });
            return;
          }

          player.blocks = Math.max(0, player.blocks - upgBlocks);
          player.crystals = Math.max(0, player.crystals - upgCrystals);
          base.storedCrystals = player.crystals;
          swItem.level = nextLevel;

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `${spec.name} mejorada a Nivel ${nextLevel} (+${Math.round((nextLevel - 1) * 25)}% Poder).`,
          });
          return;
        }

        case 'activate_super_weapon': {
          const superWeaponId = String(payload?.superWeaponId || '').trim();
          const typeIdFallback = String(payload?.typeId || '').trim() as SuperWeaponId;

          if (!player.baseId) {
            res.status(400).json({ error: 'Debes poseer una base espacial para desplegar una Super Arma.' });
            return;
          }

          const base = world.bases.find((b) => b.id === player.baseId && b.ownerId === player.id);
          if (!base || base.isDestroyed) {
            res.status(400).json({ error: 'Tu base no está operativa en este momento.' });
            return;
          }

          if (base.level < SUPER_WEAPON_MIN_BASE_LEVEL) {
            res.status(400).json({
              error: `Para desplegar Super Armas, tu base debe ser al menos Nivel ${SUPER_WEAPON_MIN_BASE_LEVEL}.`,
            });
            return;
          }

          const nowTs = Date.now();

          if (!Array.isArray(base.superWeapons) || base.superWeapons.length === 0) {
            res.status(400).json({ error: 'No tienes Super Armas almacenadas en tu base.' });
            return;
          }

          let swIdx = base.superWeapons.findIndex((w) => w.id === superWeaponId);
          if (swIdx < 0 && typeIdFallback) {
            // Find the highest level stored super weapon of that type that is ready (or fallback to any of that type)
            let bestReadyIdx = -1;
            let bestReadyLv = -1;
            let bestAnyIdx = -1;
            let bestAnyLv = -1;
            for (let i = 0; i < base.superWeapons.length; i++) {
              const cand = base.superWeapons[i];
              if (cand.typeId === typeIdFallback) {
                if (cand.level > bestAnyLv) {
                  bestAnyLv = cand.level;
                  bestAnyIdx = i;
                }
                if (
                  getSuperWeaponCooldownRemainingMs(cand.cooldownUntil, nowTs) <= 0 &&
                  cand.level > bestReadyLv
                ) {
                  bestReadyLv = cand.level;
                  bestReadyIdx = i;
                }
              }
            }
            swIdx = bestReadyIdx >= 0 ? bestReadyIdx : bestAnyIdx;
          }

          if (swIdx < 0) {
            res.status(404).json({ error: 'No se encontró esa Super Arma en tu base.' });
            return;
          }

          const chosen = base.superWeapons[swIdx];
          const spec = SUPER_WEAPON_CATALOG[chosen.typeId];

          if (chosen.typeId === 'anti_atomic_shield') {
            if (base.activeAntiAtomicShield && base.activeAntiAtomicShield.expiresAt > nowTs) {
              res.status(400).json({
                error: 'El Escudo anti atomic ya se encuentra activo recubriendo tu base.',
              });
              return;
            }
          } else if (base.activeSuperWeapon) {
            res.status(400).json({
              error: 'Solo puede haber 1 Super Arma visible y actuando a la vez en tu base.',
            });
            return;
          }

          // Enfriamiento individual en cada Super Arma: si esta se usó, dura 2 minutos para volver a usar; las demás si están hábiles se pueden usar
          const individualCooldownRemMs =
            chosen.typeId === 'anti_atomic_shield'
              ? 0
              : getSuperWeaponCooldownRemainingMs(chosen.cooldownUntil, nowTs);
          if (individualCooldownRemMs > 0) {
            const remSec = Math.ceil(individualCooldownRemMs / 1000);
            res.status(400).json({
              error: `${spec.name} (Nv. ${chosen.level}) está en enfriamiento individual (${remSec}s restantes de 2 minutos). Si tienes otras Super Armas hábiles puedes usarlas.`,
            });
            return;
          }

          if (chosen.typeId !== 'atomic_plasma') {
            const activateCostCheck = canActivateOrUseSuperWeapon({
              key: chosen.typeId,
              playerBlocks: player.blocks,
              playerCrystals: player.crystals,
              customPricing: world.gameplayPricing,
            });
            if (!activateCostCheck.allowed) {
              res.status(400).json({
                error:
                  activateCostCheck.reason ||
                  `Recursos insuficientes para usar ${spec.name}.`,
              });
              return;
            }
            if (activateCostCheck.useCostBlocks > 0) {
              player.blocks = Math.max(0, player.blocks - activateCostCheck.useCostBlocks);
            }
            if (activateCostCheck.useCostCrystals > 0) {
              player.crystals = Math.max(0, player.crystals - activateCostCheck.useCostCrystals);
              base.storedCrystals = player.crystals;
            }
            if (activateCostCheck.useCostBlocks > 0 || activateCostCheck.useCostCrystals > 0) {
              sealPlayerAccountResources(player, DATA_DIR);
            }
          }

          const randomExtremityAngle = Math.random() * Math.PI * 2;
          const emergenceEndsAt = nowTs + SUPER_WEAPON_EMERGENCE_MS;
          const rangeThreshold = getSuperWeaponRangeThresholdForBaseLevel(base.level);

          // Caso especial: ATOMIC PLASMA
          // - Si se activa y no se dispara, se puede desactivar y activar nuevamente cuando quiera.
          // - Cuando el cañón es activado en la base se envía una alerta de emergencia a todos los enemigos en guerra del que la activó.
          if (chosen.typeId === 'atomic_plasma') {
            chosen.remainingUses = ATOMIC_PLASMA_MAX_USES;
            chosen.maxUses = ATOMIC_PLASMA_MAX_USES;
            const farFutureExpiresAt = nowTs + 365 * 24 * 60 * 60 * 1000;
            base.activeSuperWeapon = {
              id: chosen.id,
              typeId: chosen.typeId,
              level: chosen.level,
              remainingUses: ATOMIC_PLASMA_MAX_USES,
              mountAngleRad: randomExtremityAngle,
              aimAngleRad: randomExtremityAngle,
              activatedAt: nowTs,
              emergenceEndsAt,
              expiresAt: farFutureExpiresAt,
              vanishEndsAt: farFutureExpiresAt + SUPER_WEAPON_VANISH_FLASH_MS,
              phase: 'emerging',
              rangeThreshold,
              atomicPlasmaState: 'ready_to_aim',
            };

            // Alerta de emergencia 1: a todos los enemigos en guerra del jugador que la activó
            const warsMap: Record<string, string[]> = {};
            for (const p of Object.values(world.players)) {
              warsMap[p.id] = p.declaredWarOnIds || [];
            }
            for (const otherPlayer of Object.values(world.players)) {
              if (otherPlayer.id === player.id) continue;
              if (areOwnersAtWar(player.id, otherPlayer.id, warsMap)) {
                pushGalaxyMessage({
                  recipientId: otherPlayer.id,
                  senderId: player.id,
                  senderName: player.username,
                  subject: `☢️ ALERTA DE EMERGENCIA: ${player.username} ACTIVÓ ATOMIC PLASMA`,
                  body: `¡ALERTA ROJA DE EMERGENCIA! Tu enemigo en guerra ${player.username} acaba de activar el super cañón letal ATOMIC PLASMA (Nv. ${chosen.level}) en su Base Estelar ${base.name} [${Math.round(base.x)}, ${Math.round(base.y)}]. ¡Prepárate para maniobras evasivas!`,
                  category: 'war_declared',
                  urgent: true,
                  relatedBase: base,
                  timestampOverride: nowTs,
                });
              }
            }

            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              message: `¡ATOMIC PLASMA (Nv. ${chosen.level}) desplegada en tu base! Haz clic sobre el cañón o el botón de apuntar para activar la mira roja lumínica (o desactívala si decides no disparar). Se ha emitido alerta de emergencia a tus enemigos.`,
            });
            return;
          }

          if (chosen.typeId === 'anti_atomic_shield') {
            const prevShieldUses =
              typeof chosen.remainingUses === 'number' && Number.isFinite(chosen.remainingUses)
                ? chosen.remainingUses
                : ANTI_ATOMIC_SHIELD_MAX_USES;
            const nextShieldUses = Math.max(0, prevShieldUses - 1);
            chosen.remainingUses = nextShieldUses;
            chosen.maxUses = ANTI_ATOMIC_SHIELD_MAX_USES;
            chosen.cooldownUntil = null;

            if (nextShieldUses <= 0) {
              base.superWeapons.splice(swIdx, 1);
            }

            const baseZoneId = getBaseZoneId(base);
            const activeAtomicBaseInZone = world.bases.find(
              (ob) =>
                !ob.isDestroyed &&
                getBaseZoneId(ob) === baseZoneId &&
                ob.activeSuperWeapon?.typeId === 'atomic_plasma' &&
                (ob.activeSuperWeapon.atomicPlasmaState === 'charging' ||
                  ob.activeSuperWeapon.atomicPlasmaState === 'flying' ||
                  ob.activeSuperWeapon.atomicPlasmaState === 'expanding' ||
                  ob.activeSuperWeapon.atomicPlasmaState === 'fading')
            );

            base.activeAntiAtomicShield = {
              id: chosen.id,
              level: chosen.level,
              activatedAt: nowTs,
              expiresAt: nowTs + SUPER_WEAPON_ACTIVE_DURATION_MS,
              remainingUses: nextShieldUses,
              maxUses: ANTI_ATOMIC_SHIELD_MAX_USES,
              autoTriggeredByAtomicShot: false,
              linkedAtomicShotBaseId: activeAtomicBaseInZone?.id || null,
            };

            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              message: `🛡️ ¡Escudo anti atomic activado! El escudo de plasma verde y transparente recubre tu base y disminuye en un 40% cada daño sufrido por disparos de Atomic Plasma durante todo el tiempo que dure el impacto. Activaciones restantes: ${nextShieldUses}/${ANTI_ATOMIC_SHIELD_MAX_USES}.`,
            });
            return;
          }

          const prevUses =
            typeof chosen.remainingUses === 'number' && Number.isFinite(chosen.remainingUses)
              ? chosen.remainingUses
              : SUPER_WEAPON_MAX_USES;
          const nextUses = Math.max(0, prevUses - 1);
          chosen.remainingUses = nextUses;
          chosen.maxUses = chosen.maxUses || SUPER_WEAPON_MAX_USES;

          const expiresAt = emergenceEndsAt + SUPER_WEAPON_ACTIVE_DURATION_MS;
          const vanishEndsAt = expiresAt + SUPER_WEAPON_VANISH_FLASH_MS;

          // Luego de que se usa esta Super Arma, ella dura 2 minutos para volver a usarse (individual por arma)
          chosen.cooldownUntil = expiresAt + SUPER_WEAPON_REUSE_COOLDOWN_MS;

          if (nextUses <= 0) {
            base.superWeapons.splice(swIdx, 1);
          }

          base.activeSuperWeapon = {
            id: chosen.id,
            typeId: chosen.typeId,
            level: chosen.level,
            remainingUses: nextUses,
            mountAngleRad: randomExtremityAngle,
            aimAngleRad: randomExtremityAngle,
            activatedAt: nowTs,
            emergenceEndsAt,
            expiresAt,
            vanishEndsAt,
            phase: 'emerging',
            rangeThreshold,
          };

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `¡${spec.name} (Nv. ${chosen.level}) emergiendo en tu base! (3s aparición + 2 min activa · Usos restantes: ${nextUses}/${SUPER_WEAPON_MAX_USES} · Enfriamiento individual posterior: 2 min).`,
          });
          return;
        }

        case 'deactivate_super_weapon': {
          if (!player.baseId) {
            res.status(400).json({ error: 'Debes poseer una base espacial.' });
            return;
          }
          const base = world.bases.find((b) => b.id === player.baseId && b.ownerId === player.id);
          if (!base || !base.activeSuperWeapon) {
            res.status(400).json({ error: 'No tienes una Super Arma activa en tu base.' });
            return;
          }
          const sw = base.activeSuperWeapon;
          if (sw.typeId !== 'atomic_plasma') {
            res.status(400).json({
              error: 'Solo Atomic Plasma puede desactivarse antes de ser disparada.',
            });
            return;
          }
          if (sw.atomicPlasmaState && sw.atomicPlasmaState !== 'ready_to_aim') {
            res.status(400).json({
              error: 'Atomic Plasma ya fue disparada y está en curso; ya no puede desactivarse.',
            });
            return;
          }

          if (!Array.isArray(base.superWeapons)) {
            base.superWeapons = [];
          }
          const existingStored = base.superWeapons.find((w) => w.id === sw.id);
          if (existingStored) {
            existingStored.remainingUses = ATOMIC_PLASMA_MAX_USES;
            existingStored.cooldownUntil = null;
          } else {
            base.superWeapons.push({
              id: sw.id,
              typeId: 'atomic_plasma',
              level: sw.level,
              purchasedAt: Date.now(),
              remainingUses: ATOMIC_PLASMA_MAX_USES,
              maxUses: ATOMIC_PLASMA_MAX_USES,
              cooldownUntil: null,
            });
          }
          base.activeSuperWeapon = null;

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message:
              'Atomic Plasma desactivada. Como no se disparó, queda guardada en tu base y puedes volver a activarla cuando quieras.',
          });
          return;
        }

        case 'fire_atomic_plasma': {
          // Atomic Plasma solo puede ser disparado manualmente por un usuario humano dueño de la base
          if (player.id.startsWith('faction-')) {
            res.status(403).json({
              error: 'Atomic Plasma solo puede ser disparada manualmente por el usuario.',
            });
            return;
          }
          if (!player.baseId) {
            res.status(400).json({ error: 'Debes poseer una base espacial.' });
            return;
          }
          const base = world.bases.find(
            (b) => b.id === player.baseId && b.ownerId === player.id && !b.isAiFaction
          );
          if (!base || base.isDestroyed || base.energy <= 0) {
            res.status(400).json({ error: 'Tu base no está operativa en este momento.' });
            return;
          }
          const sw = base.activeSuperWeapon;
          if (!sw || sw.typeId !== 'atomic_plasma') {
            res.status(400).json({
              error: 'Debes activar primero el cañón Atomic Plasma en tu base.',
            });
            return;
          }
          if (sw.atomicPlasmaState && sw.atomicPlasmaState !== 'ready_to_aim') {
            res.status(400).json({
              error: 'Atomic Plasma ya fue disparada y está ejecutando su ataque.',
            });
            return;
          }
          if (world.warModeConfig?.enabled) {
            const shooterRoom = findPlayerActiveWarModeBattleRoom(
              player.id,
              world.activeBattleRooms
            );
            if (!shooterRoom) {
              res.status(400).json({
                error:
                  'En Modo Guerra activo, ningún usuario puede atacar a otro fuera del escenario de batalla.',
              });
              return;
            }
            if (shooterRoom.conclusionState) {
              res.status(400).json({
                error: 'La batalla ya ha concluido y saldrás automáticamente en unos segundos.',
              });
              return;
            }
          }

          const nowTs = Date.now();
          const playerAtomicAvailability = getPlayerAtomicPlasmaAvailability({
            lastAtomicPlasmaUsedAt: player.lastAtomicPlasmaUsedAt,
            lastAtomicPlasmaPurchasedAt: player.lastAtomicPlasmaPurchasedAt,
            nowMs: nowTs,
          });
          if (!playerAtomicAvailability.available) {
            res.status(400).json({
              error:
                playerAtomicAvailability.reason ||
                'Atomic Plasma aún está en tiempo de espera para tu jugador.',
            });
            return;
          }

          // Requisito de disparo: mínimo configurado (por defecto 50,000 Crystal); al cargar consume el porcentaje configurado (por defecto 80%) + consumo adicional si fue configurado
          const atomicPricing = getEffectiveSuperWeaponPricing(
            'atomic_plasma',
            world.gameplayPricing
          );
          if (atomicPricing.useCostBlocks > 0 && player.blocks < atomicPricing.useCostBlocks) {
            res.status(400).json({
              error: `Disparar Atomic Plasma requiere ${atomicPricing.useCostBlocks.toLocaleString()} Block adicionales (tienes ${Math.floor(player.blocks).toLocaleString()} Block).`,
            });
            return;
          }
          const fireCrystalCheck = calculateAtomicPlasmaFireCrystalCost(player.crystals, {
            fireMinCrystals: atomicPricing.fireMinCrystals,
            fireConsumePercent: atomicPricing.fireConsumePercent,
            useCostCrystals: atomicPricing.useCostCrystals,
          });
          if (!fireCrystalCheck.allowed) {
            res.status(400).json({
              error:
                fireCrystalCheck.reason ||
                `Atomic Plasma requiere un mínimo de ${(atomicPricing.fireMinCrystals ?? ATOMIC_PLASMA_FIRE_MIN_CRYSTALS).toLocaleString()} Crystal para disparar.`,
            });
            return;
          }
          if (atomicPricing.useCostBlocks > 0) {
            player.blocks = Math.max(0, player.blocks - atomicPricing.useCostBlocks);
            sealPlayerAccountResources(player, DATA_DIR);
          }

          const rawTargetX = Number(payload?.targetX);
          const rawTargetY = Number(payload?.targetY);
          if (!Number.isFinite(rawTargetX) || !Number.isFinite(rawTargetY)) {
            res.status(400).json({ error: 'Coordenadas de impacto no válidas.' });
            return;
          }
          const baseZoneId = getBaseZoneId(base);
          const clampedAtomicTarget = clampPointToZoneBounds(rawTargetX, rawTargetY, baseZoneId, 0);
          const targetX = Math.round(clampedAtomicTarget.x);
          const targetY = Math.round(clampedAtomicTarget.y);
          breakPlayerTruceField(player);
          breakPlayerAwayModeOnAttack(player, nowTs);

          // Cuando el usuario usa Atomic Plasma, inicia el tiempo configurado (5 días) independiente para este jugador
          player.lastAtomicPlasmaUsedAt = nowTs;
          player.lastAtomicPlasmaPurchasedAt = nowTs;

          const shooterInBattleRoom = Boolean(
            world.warModeConfig?.enabled &&
              findPlayerActiveWarModeBattleRoom(player.id, world.activeBattleRooms)
          );
          const effectiveAtomicMaxDomeRadius = getEffectiveAtomicPlasmaMaxDomeRadius({
            warModeConfig: world.warModeConfig,
            isShooterInBattleRoom: shooterInBattleRoom,
          });

          const mountDist = STAR_BASE_OUTER_RADIUS * 0.76;
          const swX = base.x + Math.cos(sw.mountAngleRad) * mountDist;
          const swY = base.y + Math.sin(sw.mountAngleRad) * mountDist;
          sw.aimAngleRad = Math.atan2(targetY - swY, targetX - swX);
          sw.atomicPlasmaState = 'charging';
          sw.atomicPlasmaTargetX = targetX;
          sw.atomicPlasmaTargetY = targetY;
          sw.atomicPlasmaChargeStartedAt = nowTs;
          sw.atomicPlasmaChargeEndsAt = nowTs + ATOMIC_PLASMA_CHARGE_DURATION_MS;
          sw.atomicPlasmaCrystalTotalToConsume = fireCrystalCheck.totalToConsume;
          sw.atomicPlasmaCrystalConsumedSoFar = 0;
          sw.atomicPlasmaLaunchedAt = null;
          sw.atomicPlasmaImpactAt = null;
          sw.atomicPlasmaDomeRadius = 0;
          sw.atomicPlasmaMaxDomeRadius = effectiveAtomicMaxDomeRadius;
          sw.atomicPlasmaFadeStartedAt = null;
          sw.atomicPlasmaFadeEndsAt = null;
          sw.atomicPlasmaLastDamageTickByTargetId = {};
          sw.remainingUses = 0;

          // Consumir su único uso del inventario para que desaparezca al terminar el efecto
          if (Array.isArray(base.superWeapons)) {
            base.superWeapons = base.superWeapons.filter((w) => w.id !== sw.id);
          }

          const shooterAtomicRoomId = world.warModeConfig?.enabled
            ? findPlayerActiveWarModeBattleRoom(player.id, world.activeBattleRooms)?.id ?? null
            : null;
          pushCombatFX({
            type: 'super_atomic_plasma_charge',
            fromX: swX,
            fromY: swY,
            toX: targetX,
            toY: targetY,
            shooterAngle: sw.aimAngleRad,
            shooterSize: ATOMIC_PLASMA_VISUAL_SIZE,
            color: '#60a5fa',
            secondaryColor: '#e2e8f0',
            damage: 0,
            evaded: false,
            zoneId: baseZoneId,
            battleRoomId: shooterAtomicRoomId,
          });

          // Alerta de emergencia 2: cuando es disparado y comienza a cargar (4s) avisa a todo usuario enemigo en el mismo canal/zona en el rango de alcance
          const warsMap: Record<string, string[]> = {};
          for (const p of Object.values(world.players)) {
            warsMap[p.id] = p.declaredWarOnIds || [];
          }
          const alertedEnemyIds = new Set<string>();
          for (const otherPlayer of Object.values(world.players)) {
            if (otherPlayer.id === player.id) continue;
            if (getPlayerZoneId(otherPlayer) !== baseZoneId) continue;
            const otherAtomicRoomId = world.warModeConfig?.enabled
              ? findPlayerActiveWarModeBattleRoom(otherPlayer.id, world.activeBattleRooms)?.id ?? null
              : null;
            if (
              !canEntitiesInteractInWarModeChannels({
                warModeConfig: world.warModeConfig,
                entityARoomId: shooterAtomicRoomId,
                entityBRoomId: otherAtomicRoomId,
              })
            ) {
              continue;
            }
            if (!areOwnersAtWar(player.id, otherPlayer.id, warsMap)) continue;

            const enemyBase = otherPlayer.baseId
              ? world.bases.find((b) => b.id === otherPlayer.baseId && !b.isDestroyed)
              : null;
            const baseInReach =
              enemyBase &&
              Math.hypot(enemyBase.x - targetX, enemyBase.y - targetY) <=
                effectiveAtomicMaxDomeRadius + STAR_BASE_OUTER_RADIUS;
            const shipInReach = world.ships.some(
              (s) =>
                s.ownerId === otherPlayer.id &&
                s.energy > 0 &&
                getShipZoneId(s) === baseZoneId &&
                Math.hypot(s.x - targetX, s.y - targetY) <= effectiveAtomicMaxDomeRadius
            );

            if (baseInReach || shipInReach) {
              alertedEnemyIds.add(otherPlayer.id);
              pushGalaxyMessage({
                recipientId: otherPlayer.id,
                senderId: player.id,
                senderName: player.username,
                subject: `☄️ ¡IMPACTO ATOMIC PLASMA EN CAMINO A TU SECTOR!`,
                body: `¡ALERTA DE EMERGENCIA MÁXIMA! ${player.username} ha disparado ATOMIC PLASMA (Nv. ${sw.level}) hacia las coordenadas [${targetX}, ${targetY}] (cargando energía 4s). Tu ${
                  baseInReach && shipInReach
                    ? 'Base Estelar y tu flota están'
                    : baseInReach
                    ? 'Base Estelar está'
                    : 'flota está'
                } dentro del radio de expansión de ${effectiveAtomicMaxDomeRadius.toLocaleString()} u de la cúpula de plasma letal.`,
                category: 'war_declared',
                urgent: true,
                relatedBaseId: enemyBase?.id ?? base.id,
                relatedBaseName: `Impacto Atomic Plasma [${targetX}, ${targetY}]`,
                relatedBaseX: targetX,
                relatedBaseY: targetY,
                timestampOverride: nowTs,
              });
            }
          }

          // Activación automática garantizada del Escudo anti atomic:
          // Si una base de la zona tiene habilitada la opción automática de lanzar Super Armas (`autoSuperWeaponConfig.enabled`),
          // su Escudo anti atomic SÍ O SÍ se activa desde el momento en que es disparado el Atomic Plasma y dura todo el tiempo que dure existiendo el impacto.
          for (const candidateBase of world.bases) {
            if (!candidateBase || candidateBase.id === base.id || candidateBase.isDestroyed) continue;
            if (getBaseZoneId(candidateBase) !== baseZoneId) continue;
            const isShieldAlreadyActive = Boolean(
              candidateBase.activeAntiAtomicShield &&
                candidateBase.activeAntiAtomicShield.expiresAt > nowTs
            );
            if (isShieldAlreadyActive && candidateBase.activeAntiAtomicShield) {
              candidateBase.activeAntiAtomicShield.linkedAtomicShotBaseId = base.id;
              continue;
            }
            const autoShieldDecision = shouldAutoActivateAntiAtomicShieldOnAtomicPlasmaFire({
              autoSuperWeaponConfig: candidateBase.autoSuperWeaponConfig,
              storedSuperWeapons: candidateBase.superWeapons,
              isBaseDestroyed: candidateBase.isDestroyed,
              isShieldAlreadyActive,
            });
            if (autoShieldDecision.shouldActivate && autoShieldDecision.shieldWeaponId && Array.isArray(candidateBase.superWeapons)) {
              const shieldIdx = candidateBase.superWeapons.findIndex(
                (w) => w.id === autoShieldDecision.shieldWeaponId
              );
              if (shieldIdx >= 0) {
                const shieldItem = candidateBase.superWeapons[shieldIdx];
                const prevUses =
                  typeof shieldItem.remainingUses === 'number' && Number.isFinite(shieldItem.remainingUses)
                    ? shieldItem.remainingUses
                    : ANTI_ATOMIC_SHIELD_MAX_USES;
                const nextUses = Math.max(0, prevUses - 1);
                shieldItem.remainingUses = nextUses;
                shieldItem.maxUses = ANTI_ATOMIC_SHIELD_MAX_USES;
                shieldItem.cooldownUntil = null;
                if (nextUses <= 0) {
                  candidateBase.superWeapons.splice(shieldIdx, 1);
                }
                candidateBase.activeAntiAtomicShield = {
                  id: shieldItem.id,
                  level: shieldItem.level || 1,
                  activatedAt: nowTs,
                  expiresAt: nowTs + SUPER_WEAPON_ACTIVE_DURATION_MS,
                  remainingUses: nextUses,
                  maxUses: ANTI_ATOMIC_SHIELD_MAX_USES,
                  autoTriggeredByAtomicShot: true,
                  linkedAtomicShotBaseId: base.id,
                };
              }
            }
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `¡ATOMIC PLASMA cargando energía (4s · consumiendo ${fireCrystalCheck.totalToConsume.toLocaleString()} Crystal / 80%) hacia [${targetX}, ${targetY}]! La gran bola de plasma saldrá a 20 → 70 → 850 u/s y formará la cúpula de ${effectiveAtomicMaxDomeRadius.toLocaleString()} u.${
              alertedEnemyIds.size > 0
                ? ` Alerta de emergencia enviada a ${alertedEnemyIds.size} enemigo(s) en rango.`
                : ''
            }`,
          });
          return;
        }

        case 'configure_base_auto_super_weapons': {
          if (!player.baseId) {
            res.status(400).json({ error: 'Debes poseer una base estelar.' });
            return;
          }
          const base = world.bases.find((b) => b.id === player.baseId && b.ownerId === player.id);
          if (!base) {
            res.status(404).json({ error: 'Base estelar no encontrada.' });
            return;
          }

          const currentCfg = normalizeBaseAutoSuperWeaponConfig(base.autoSuperWeaponConfig);
          const nextEnabled =
            typeof payload?.enabled === 'boolean' ? payload.enabled : currentCfg.enabled;
          const nextAllowedTypes = Array.isArray(payload?.allowedTypeIds)
            ? (payload.allowedTypeIds as string[]).filter(
                (id): id is SuperWeaponId =>
                  id !== 'atomic_plasma' &&
                  AUTO_DEFENSE_SUPER_WEAPON_TYPE_IDS.includes(id as SuperWeaponId)
              )
            : currentCfg.allowedTypeIds;
          const nextDisabledWeapons = Array.isArray(payload?.disabledWeaponIds)
            ? (payload.disabledWeaponIds as string[]).filter(
                (id): id is string => typeof id === 'string' && id.trim().length > 0
              )
            : currentCfg.disabledWeaponIds;
          const nextMaxActivations =
            typeof payload?.maxAutoActivations === 'number' &&
            Number.isFinite(payload.maxAutoActivations)
              ? Math.max(1, Math.min(500, Math.floor(payload.maxAutoActivations)))
              : currentCfg.maxAutoActivations;
          const nextRemainingActivations =
            typeof payload?.remainingAutoActivations === 'number' &&
            Number.isFinite(payload.remainingAutoActivations)
              ? Math.max(0, Math.min(nextMaxActivations, Math.floor(payload.remainingAutoActivations)))
              : typeof payload?.maxAutoActivations === 'number'
              ? nextMaxActivations
              : Math.min(nextMaxActivations, currentCfg.remainingAutoActivations);

          base.autoSuperWeaponConfig = normalizeBaseAutoSuperWeaponConfig({
            enabled: nextEnabled && nextRemainingActivations > 0,
            allowedTypeIds: nextAllowedTypes,
            disabledWeaponIds: nextDisabledWeapons,
            maxAutoActivations: nextMaxActivations,
            remainingAutoActivations:
              nextEnabled && nextRemainingActivations <= 0
                ? nextMaxActivations
                : nextRemainingActivations,
          });

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            autoSuperWeaponConfig: base.autoSuperWeaponConfig,
            message: base.autoSuperWeaponConfig.enabled
              ? `Defensa automática al azar con Super Armas ACTIVADA (${base.autoSuperWeaponConfig.remainingAutoActivations}/${base.autoSuperWeaponConfig.maxAutoActivations} activaciones disponibles).`
              : 'Defensa automática al azar con Super Armas DESHABILITADA.',
          });
          return;
        }

        case 'send_chat_message': {
          const rawChannel = String(payload?.channel || 'general').trim();
          const channel: ChatChannelType = rawChannel === 'allies' ? 'allies' : 'general';
          const rawText = String(payload?.text || '').trim().slice(0, 500);
          if (!rawText) {
            res.status(400).json({ error: 'Escribe un mensaje para enviar al chat.' });
            return;
          }

          const nowTs = Date.now();
          const cooldownCheck = canPlayerSendChatMessage(player.lastChatSentAt, nowTs);
          if (!cooldownCheck.allowed) {
            res.status(429).json({
              error: `Debes esperar ${cooldownCheck.remainingSeconds}s antes de volver a escribir en el chat.`,
              remainingMs: cooldownCheck.remainingMs,
            });
            return;
          }

          const explicitTag =
            typeof payload?.taggedUsername === 'string' && payload.taggedUsername.trim()
              ? payload.taggedUsername.trim().replace(/^@/, '')
              : null;
          const parsedTag = extractTaggedUsernameFromChatText(rawText);
          const finalTag = explicitTag || parsedTag || null;
          const finalRawText =
            explicitTag && !rawText.toLowerCase().includes(`@${explicitTag.toLowerCase()}`)
              ? `@${explicitTag} ${rawText}`
              : rawText;

          const sourceLang = detectChatMessageLanguage(finalRawText);
          const esRes = translateChatMessageText(finalRawText, 'es');
          const enRes = translateChatMessageText(finalRawText, 'en');

          if (!Array.isArray(world.chatMessages)) {
            world.chatMessages = [];
          } else {
            const inactivityCheck = pruneChatMessagesByInactivity(world.chatMessages, nowTs);
            if (inactivityCheck.cleared) {
              world.chatMessages = [];
            }
          }

          const newChatMsg: GalaxyChatMessage = {
            id: `chat-${nowTs}-${Math.random().toString(36).slice(2, 7)}`,
            channel,
            senderId: player.id,
            senderName: player.username,
            taggedUsername: finalTag,
            originalText: finalRawText,
            sourceLang,
            textEs: esRes.translatedText,
            textEn: enRes.translatedText,
            timestamp: nowTs,
          };

          world.chatMessages.push(newChatMsg);
          world.chatMessages = enforceChatMessageLimit(world.chatMessages, MAX_CHAT_MESSAGES);
          player.lastChatSentAt = nowTs;

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);

          // Non-blocking full-sentence bidirectional translation upgrade (~150ms), keeping combat/WS latency at 0ms
          void upgradeChatMessageTranslationById(newChatMsg.id);

          res.json({
            ok: true,
            chatMessage: newChatMsg,
            chatMessages: world.chatMessages,
          });
          return;
        }

        case 'update_account_credentials': {
          const newUsername = String(payload?.newUsername || '').trim();
          const currentPassword = String(payload?.currentPassword || '').trim();
          const newPassword = String(payload?.newPassword || '').trim();
          const newMetaMaskAddress = String(payload?.metamaskAddress || '').trim().toLowerCase();

          let updatedUsername = false;
          let updatedPassword = false;
          let updatedMetaMask = false;

          if (newUsername) {
            if (newUsername.length < 2 || newUsername.length > 24) {
              res.status(400).json({
                error: 'El nombre de usuario debe tener entre 2 y 24 caracteres.',
              });
              return;
            }
            const nameTaken = Object.values(world.players).find(
              (other) =>
                other.id !== player.id &&
                !other.id.startsWith('faction-') &&
                other.username.toLowerCase() === newUsername.toLowerCase()
            );
            if (nameTaken) {
              res.status(400).json({
                error: 'Ese nombre de comandante ya está en uso por otro jugador.',
              });
              return;
            }
            if (player.username !== newUsername) {
              player.username = newUsername;
              player.hasCustomUsername = true;
              updatedUsername = true;
              if (player.baseId) {
                const myBase = world.bases.find((b) => b.id === player.baseId);
                if (myBase) {
                  myBase.name = `Base de ${newUsername}`;
                  myBase.ownerName = newUsername;
                }
              }
              for (const s of world.ships) {
                if (s.ownerId === player.id) {
                  s.ownerName = newUsername;
                }
              }
            }
          }

          if (newPassword) {
            if (newPassword.length < 3) {
              res.status(400).json({
                error: 'La nueva clave debe tener mínimo 3 caracteres.',
              });
              return;
            }
            const hasExistingPassword = Boolean(player.passwordHash);
            // Si ya tiene clave configurada y no está autenticado por MetaMask en esta petición, verificar clave actual si fue provista
            if (
              hasExistingPassword &&
              currentPassword &&
              hashPassword(currentPassword) !== player.passwordHash
            ) {
              res.status(401).json({
                error: 'La clave actual ingresada no es correcta.',
              });
              return;
            }
            player.passwordHash = hashPassword(newPassword);
            player.hasPasswordSet = true;
            updatedPassword = true;
          }

          if (newMetaMaskAddress) {
            const isExternalWalletAllowed =
              typeof world.externalWalletEnabled === 'boolean'
                ? world.externalWalletEnabled
                : DEFAULT_EXTERNAL_WALLET_ENABLED;
            if (!isExternalWalletAllowed) {
              res.status(403).json({
                error:
                  'El administrador ha desactivado la conexión a MetaMask u otra wallet externa.',
              });
              return;
            }
            if (!/^0x[a-f0-9]{40}$/i.test(newMetaMaskAddress)) {
              res.status(400).json({
                error: 'Dirección de MetaMask inválida.',
              });
              return;
            }
            const addrTaken = Object.values(world.players).find(
              (other) =>
                other.id !== player.id &&
                !other.id.startsWith('faction-') &&
                typeof other.metamaskAddress === 'string' &&
                other.metamaskAddress.toLowerCase() === newMetaMaskAddress
            );
            if (addrTaken) {
              res.status(400).json({
                error: 'Esa dirección de MetaMask ya está vinculada a otra cuenta de comandante.',
              });
              return;
            }
            player.metamaskAddress = newMetaMaskAddress;
            updatedMetaMask = true;
          }

          if (!updatedUsername && !updatedPassword && !updatedMetaMask) {
            res.status(400).json({
              error: 'Ingresa un nuevo nombre de usuario, una nueva clave o vincula tu dirección de MetaMask.',
            });
            return;
          }

          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);

          res.json({
            ok: true,
            player: {
              ...player,
              passwordHash: '',
              encryptedWalletBinding: null,
              encryptedResourceVault: null,
              securitySeal: null,
            },
            updatedUsername,
            updatedPassword,
            updatedMetaMask,
            message: 'Credenciales de acceso actualizadas correctamente.',
          });
          return;
        }

        case 'buy_waitlist_turn': {
          const now = Date.now();
          processWorldBaseWaitlistOnServer(world, now);
          if (player.baseId) {
            const ownedBase = world.bases.find(
              (b) => b.id === player.baseId && b.ownerId === player.id
            );
            if (ownedBase) {
              res.status(400).json({
                error: 'Ya posees una Base Estelar activa; no necesitas entrar a la Lista de Espera.',
              });
              return;
            }
          }

          if (!Array.isArray(world.baseWaitlistQueue)) {
            world.baseWaitlistQueue = [];
          }

          const existingEntry = world.baseWaitlistQueue.find((e) => e.playerId === player.id);
          if (existingEntry) {
            res.status(400).json({
              error:
                existingEntry.status === 'granted'
                  ? `Ya tienes tu turno otorgado para la base ${existingEntry.assignedBaseName || ''}. Culmina la compra pagando el 50% restante (${existingEntry.remainingBaseBlocks.toLocaleString()} Block).`
                  : 'Ya tienes un turno activo registrado en la Lista de Espera.',
            });
            return;
          }

          const turnCost = BASE_WAITLIST_TURN_COST_BLOCKS;
          if (player.blocks < turnCost) {
            res.status(400).json({
              error: `Necesitas ${turnCost.toLocaleString()} Block (50% del valor de una Base Estelar) para comprar tu turno en la Lista de Espera.`,
            });
            return;
          }

          player.blocks = Math.max(0, Math.round(player.blocks - turnCost));
          const newEntry: BaseWaitlistTurnEntry = {
            id: `waitlist-${now}-${Math.random().toString(36).slice(2, 8)}`,
            playerId: player.id,
            username: player.username,
            paidTurnBlocks: turnCost,
            remainingBaseBlocks: BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS,
            purchasedAt: now,
            status: 'waiting',
            assignedBaseId: null,
            assignedBaseName: null,
            grantedAt: null,
            expiresAt: null,
          };
          world.baseWaitlistQueue.push(newEntry);

          processWorldBaseWaitlistOnServer(world, now);
          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);

          const updatedEntry =
            world.baseWaitlistQueue.find((e) => e.playerId === player.id) || newEntry;
          const queuePos =
            world.baseWaitlistQueue
              .sort((a, b) => a.purchasedAt - b.purchasedAt)
              .findIndex((e) => e.playerId === player.id) + 1;

          res.json({
            ok: true,
            entry: updatedEntry,
            queuePosition: queuePos,
            newBlocksBalance: player.blocks,
            world: buildFullWorldObject(getPlayerZoneId(player), player.id),
            message:
              updatedEntry.status === 'granted'
                ? `¡Turno adquirido (-${turnCost.toLocaleString()} Block) y Base ${updatedEntry.assignedBaseName} asignada inmediatamente por 3 días! Solo resta pagar el otro 50% (${updatedEntry.remainingBaseBlocks.toLocaleString()} Block) para culminar la compra.`
                : `Turno #${queuePos} adquirido en la Lista de Espera (-${turnCost.toLocaleString()} Block = 50% de la base). Cuando se desocupe una base se te otorgará acceso por 3 días pagando solo el otro 50% (${BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} Block).`,
          });
          return;
        }

        case 'complete_waitlist_base_purchase': {
          const now = Date.now();
          processWorldBaseWaitlistOnServer(world, now);
          if (!Array.isArray(world.baseWaitlistQueue)) {
            world.baseWaitlistQueue = [];
          }
          const myEntry = world.baseWaitlistQueue.find((e) => e.playerId === player.id);
          if (!myEntry) {
            res.status(400).json({
              error: 'No tienes un turno registrado en la Lista de Espera.',
            });
            return;
          }
          if (myEntry.status !== 'granted') {
            res.status(400).json({
              error:
                'Tu turno aún está en espera de que se desocupe una Base Estelar.',
            });
            return;
          }
          if (myEntry.expiresAt && now >= myEntry.expiresAt) {
            processWorldBaseWaitlistOnServer(world, now);
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.status(400).json({
              error:
                'El plazo de 3 días de tu turno ha expirado. Se liberó la base para el siguiente en turno y se te devolvieron tus 150,000 Block.',
            });
            return;
          }

          let targetBase = myEntry.assignedBaseId
            ? world.bases.find((b) => b.id === myEntry.assignedBaseId)
            : null;
          if (!targetBase || isBaseOwnedByHumanPlayer(targetBase)) {
            targetBase =
              world.bases.find(
                (b) =>
                  !isBaseOwnedByHumanPlayer(b) &&
                  (!b.reservedForWaitlistPlayerId || b.reservedForWaitlistPlayerId === player.id)
              ) || null;
          }
          if (!targetBase) {
            res.status(400).json({
              error: 'No se encontró la Base Estelar asignada a tu turno.',
            });
            return;
          }

          const remainingCost = Math.max(
            0,
            Math.floor(myEntry.remainingBaseBlocks || BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS)
          );
          if (player.blocks < remainingCost) {
            res.status(400).json({
              error: `Necesitas ${remainingCost.toLocaleString()} Block (el 50% restante) para culminar la compra de tu Base Estelar.`,
            });
            return;
          }

          player.blocks = Math.max(0, Math.round(player.blocks - remainingCost));
          if (
            targetBase.isAiFaction ||
            (targetBase.ownerId && targetBase.ownerId.startsWith('faction-'))
          ) {
            purgeBotAndClearAchievementsOnBasePurchase(world, targetBase);
          }
          assignBaseToPlayer(player, targetBase, 'purchase');
          processWorldBaseWaitlistOnServer(world, now);
          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);

          res.json({
            ok: true,
            baseId: targetBase.id,
            baseName: targetBase.name,
            newBlocksBalance: player.blocks,
            zoneId: getBaseZoneId(targetBase),
            world: buildFullWorldObject(getBaseZoneId(targetBase), player.id),
            message: `¡Compra de Base Estelar ${targetBase.name} culminada (-${remainingCost.toLocaleString()} Block del 50% restante)! Tu base incluye 1 Recolector, 3 naves de batalla al azar y 2 defensas al azar.`,
          });
          return;
        }

        case 'cancel_waitlist_turn': {
          const now = Date.now();
          if (!Array.isArray(world.baseWaitlistQueue)) {
            world.baseWaitlistQueue = [];
          }
          const myEntry = world.baseWaitlistQueue.find((e) => e.playerId === player.id);
          if (!myEntry) {
            res.status(400).json({
              error: 'No tienes un turno activo en la Lista de Espera.',
            });
            return;
          }

          const refunded = Math.max(
            0,
            Math.floor(myEntry.paidTurnBlocks || BASE_WAITLIST_TURN_COST_BLOCKS)
          );
          if (myEntry.assignedBaseId) {
            const b = world.bases.find((base) => base.id === myEntry.assignedBaseId);
            if (b && b.reservedForWaitlistPlayerId === player.id) {
              b.reservedForWaitlistPlayerId = null;
              b.reservedForWaitlistPlayerName = null;
              b.reservedForWaitlistExpiresAt = null;
            }
          }

          world.baseWaitlistQueue = world.baseWaitlistQueue.filter(
            (e) => e.playerId !== player.id
          );
          player.blocks = Math.round((player.blocks || 0) + refunded);
          processWorldBaseWaitlistOnServer(world, now);
          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);

          res.json({
            ok: true,
            refundedBlocks: refunded,
            newBlocksBalance: player.blocks,
            world: buildFullWorldObject(getPlayerZoneId(player), player.id),
            message: `Turno cancelado. Se te devolvieron +${refunded.toLocaleString()} Block a tu saldo.`,
          });
          return;
        }

        case 'activate_away_mode': {
          const now = Date.now();
          if (!player.baseId) {
            res.status(400).json({
              error: 'Debes poseer una Base Estelar activa para activar la Cúpula de Modo Ausente.',
            });
            return;
          }
          const myBase = world.bases.find(
            (b) => b.id === player.baseId && b.ownerId === player.id
          );
          if (!myBase || myBase.isDestroyed || myBase.energy <= 0) {
            res.status(400).json({
              error: 'Tu Base Estelar está destruida. Debes reconstruirla antes de activar el Modo Ausente.',
            });
            return;
          }

          const syncedQuota = syncPlayerDailyAwayModeQuota(
            {
              awayModeDayKey: player.awayModeDayKey,
              awayModeFreeRemainingMs: player.awayModeFreeRemainingMs,
              awayModeFreePausesUsedToday: player.awayModeFreePausesUsedToday,
            },
            now
          );
          player.awayModeDayKey = syncedQuota.awayModeDayKey;
          player.awayModeFreeRemainingMs = syncedQuota.awayModeFreeRemainingMs;
          player.awayModeFreePausesUsedToday = syncedQuota.awayModeFreePausesUsedToday;

          const alreadyActive = isAwayModeDomeActive(player.awayModeUntil, now);
          const noCombatSt = getAwayModeNoCombatStatus(player.lastPvpCombatAt, now);
          if (!alreadyActive && !noCombatSt.canActivateImmediately) {
            res.status(400).json({
              error: `Para activar el Modo Ausente debes tener al menos 3 horas sin haber atacado ni haber sido atacado por ningún jugador (te faltan ${noCombatSt.formattedRemaining}). Puedes programar la cápsula para que se active automáticamente en cuanto se cumpla el tiempo.`,
              canSchedule: true,
              remainingCooldownMs: noCombatSt.remainingCooldownMs,
              eligibleAtMs: noCombatSt.eligibleAtMs,
            });
            return;
          }

          const mode: 'free' | 'paid' = payload?.mode === 'paid' ? 'paid' : 'free';
          const baseZoneId = getBaseZoneId(myBase);

          if (mode === 'free') {
            if (syncedQuota.awayModeFreeRemainingMs <= 0) {
              res.status(400).json({
                error:
                  'Ya utilizaste tus 4 horas gratuitas de Modo Ausente de hoy (o alcanzaste el límite de 2 desactivaciones diarias). Si necesitas más tiempo, puedes adquirir horas adicionales por 4,200 Block cada hora (hasta 5 días).',
              });
              return;
            }
            const addedFreeMs = syncedQuota.awayModeFreeRemainingMs;
            const currentEnd = alreadyActive ? (player.awayModeUntil as number) : now;
            player.awayModeUntil = currentEnd + addedFreeMs;
            player.awayModeFreePortionEndsAt = currentEnd + addedFreeMs;
            player.awayModeFreeRemainingMs = 0;
            player.awayModeScheduled = null;
            myBase.awayModeUntil = player.awayModeUntil;

            // Cancelar órdenes de ataque de las naves propias mientras está en Modo Ausente
            for (const s of world.ships) {
              if (s.ownerId === player.id && (s.order === 'attack_base' || s.order === 'attack_move')) {
                s.order = 'defend';
                s.targetBaseId = null;
              }
            }

            const remInfo = getAwayModeRemainingTime(player.awayModeUntil, now);
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              awayModeUntil: player.awayModeUntil,
              awayModeFreeRemainingMs: player.awayModeFreeRemainingMs,
              awayModeFreePausesUsedToday: player.awayModeFreePausesUsedToday,
              world: buildFullWorldObject(baseZoneId, player.id),
              message: `🛡 ¡Cúpula de Modo Ausente gratuita activada sobre ${myBase.name}! Tiempo total protegido: ${remInfo.formatted}. (Recuerda que si la desactivas hoy antes de que termine, conservas el tiempo restante hasta 2 veces en el mismo día).`,
            });
            return;
          }

          // Modo Pagado con Block (4,200 Block por 1 hora, hasta 120 horas = 5 días; 85% repartido proporcionalmente en su zona)
          const rawHours = Number(payload?.paidHours ?? payload?.hours ?? 1);
          const zonePlayersList = Object.values(world.players).filter((cand) => {
            if (!cand || cand.id === player.id || cand.id.startsWith('faction-')) return false;
            const cb = cand.baseId ? world.bases.find((b) => b.id === cand.baseId) : null;
            const cz = cb ? getBaseZoneId(cb) : normalizeZoneId(cand.zoneId, 1);
            return cz === baseZoneId;
          });

          const distPlan = calculateAwayModePaidCostAndDistribution({
            hours: rawHours,
            payerPlayerId: player.id,
            zonePlayers: zonePlayersList.map((zp) => ({
              id: zp.id,
              username: zp.username,
              blocks: zp.blocks,
              isAiFaction: zp.id.startsWith('faction-'),
            })),
          });

          if (!distPlan.valid) {
            res.status(400).json({
              error: distPlan.reason || 'Cantidad de horas de Modo Ausente no válida.',
            });
            return;
          }

          if (player.blocks < distPlan.totalCostBlocks) {
            res.status(400).json({
              error: `Block insuficientes. Para activar ${distPlan.hours} hora(s) de Modo Ausente necesitas ${distPlan.totalCostBlocks.toLocaleString()} Block (${AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} Block/h) y tienes ${Math.floor(player.blocks).toLocaleString()} Block.`,
            });
            return;
          }

          player.blocks = Math.max(0, Math.round(player.blocks - distPlan.totalCostBlocks));
          const currentEnd = alreadyActive ? (player.awayModeUntil as number) : now;
          player.awayModeUntil = currentEnd + distPlan.addedDurationMs;
          player.awayModeScheduled = null;
          myBase.awayModeUntil = player.awayModeUntil;

          for (const s of world.ships) {
            if (s.ownerId === player.id && (s.order === 'attack_base' || s.order === 'attack_move')) {
              s.order = 'defend';
              s.targetBaseId = null;
            }
          }

          // Repartir el 85% de los Block gastados proporcionalmente entre los jugadores de su zona (quien más tenga Block más recibe) e informar por mensaje
          for (const rec of distPlan.recipients) {
            const recPlayer = world.players[rec.playerId];
            if (!recPlayer) continue;
            recPlayer.blocks = Math.round((recPlayer.blocks || 0) + rec.receivedBlocks);
            sealPlayerAccountResources(recPlayer, DATA_DIR);
            pushGalaxyMessage({
              recipientId: recPlayer.id,
              senderId: player.id,
              senderName: 'Fondo de Modo Ausente de Zona',
              subject: `💎 +${rec.receivedBlocks.toLocaleString()} Block recibidos por Modo Ausente en Zona ${baseZoneId}`,
              body: `El comandante ${player.username} adquirió ${distPlan.hours} hora(s) de Cúpula de Modo Ausente en la Zona ${baseZoneId} (invirtiendo ${distPlan.totalCostBlocks.toLocaleString()} Block). Del 85% (${distPlan.distributedPoolBlocks.toLocaleString()} Block) repartido automáticamente de manera proporcional según la cantidad de Block de cada comandante en la zona, has recibido +${rec.receivedBlocks.toLocaleString()} Block (${rec.sharePercentage}%).`,
              category: 'system',
              urgent: false,
              read: false,
              alertDismissed: true,
              relatedBase: myBase,
            });
          }

          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);

          const remInfo = getAwayModeRemainingTime(player.awayModeUntil, now);
          res.json({
            ok: true,
            awayModeUntil: player.awayModeUntil,
            totalCostBlocks: distPlan.totalCostBlocks,
            distributedPoolBlocks: distPlan.distributedPoolBlocks,
            recipientsCount: distPlan.recipients.length,
            world: buildFullWorldObject(baseZoneId, player.id),
            message:
              distPlan.recipients.length > 0
                ? `🛡 ¡Cúpula de Modo Ausente activada por +${distPlan.hours}h (${distPlan.totalCostBlocks.toLocaleString()} Block)! Tiempo total protegido: ${remInfo.formatted}. Se repartió el 85% (${distPlan.distributedPoolBlocks.toLocaleString()} Block) proporcionalmente entre ${distPlan.recipients.length} jugador(es) de la Zona ${baseZoneId} y se les notificó por mensaje.`
                : `🛡 ¡Cúpula de Modo Ausente activada por +${distPlan.hours}h (${distPlan.totalCostBlocks.toLocaleString()} Block)! Tiempo total protegido: ${remInfo.formatted}.`,
          });
          return;
        }

        case 'deactivate_away_mode': {
          const now = Date.now();
          if (!isAwayModeDomeActive(player.awayModeUntil, now)) {
            res.status(400).json({
              error: 'El Modo Ausente no está activo actualmente.',
            });
            return;
          }

          const deactRes = deactivatePlayerAwayModeState({
            awayModeUntil: player.awayModeUntil,
            awayModeFreePortionEndsAt: player.awayModeFreePortionEndsAt,
            awayModeDayKey: player.awayModeDayKey,
            awayModeFreeRemainingMs: player.awayModeFreeRemainingMs,
            awayModeFreePausesUsedToday: player.awayModeFreePausesUsedToday,
            nowMs: now,
          });

          player.awayModeUntil = deactRes.awayModeUntil;
          player.awayModeFreePortionEndsAt = deactRes.awayModeFreePortionEndsAt;
          player.awayModeDayKey = deactRes.awayModeDayKey;
          player.awayModeFreeRemainingMs = deactRes.awayModeFreeRemainingMs;
          player.awayModeFreePausesUsedToday = deactRes.awayModeFreePausesUsedToday;

          const myBase = player.baseId
            ? world.bases.find((b) => b.id === player.baseId) || null
            : null;
          if (myBase) {
            myBase.awayModeUntil = null;
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);

          const preservedMinutes = Math.floor(deactRes.preservedFreeMs / 60000);
          const preservedHours = Math.floor(preservedMinutes / 60);
          const remMins = preservedMinutes % 60;
          const preservedLabel =
            preservedHours > 0 ? `${preservedHours}h ${remMins}m` : `${remMins}m`;

          res.json({
            ok: true,
            awayModeUntil: null,
            awayModeFreeRemainingMs: player.awayModeFreeRemainingMs,
            awayModeFreePausesUsedToday: player.awayModeFreePausesUsedToday,
            world: buildFullWorldObject(getPlayerZoneId(player), player.id),
            message:
              deactRes.preservedFreeMs > 0
                ? `Cúpula de Modo Ausente desactivada. Conservaste ${preservedLabel} de tiempo gratuito disponible para hoy (${player.awayModeFreePausesUsedToday}/${AWAY_MODE_MAX_DAILY_FREE_PAUSES} desactivaciones con conservación usadas hoy).`
                : deactRes.pauseLimitReached
                ? `Cúpula de Modo Ausente desactivada. Ya habías utilizado las ${AWAY_MODE_MAX_DAILY_FREE_PAUSES} desactivaciones con conservación de tiempo gratuito permitidas por día.`
                : 'Cúpula de Modo Ausente desactivada. Tu base y flota pueden volver a combatir.',
          });
          return;
        }

        case 'schedule_away_mode': {
          const now = Date.now();
          if (!player.baseId) {
            res.status(400).json({
              error: 'Debes poseer una Base Estelar activa para programar la Cúpula de Modo Ausente.',
            });
            return;
          }
          const myBase = world.bases.find(
            (b) => b.id === player.baseId && b.ownerId === player.id
          );
          if (!myBase || myBase.isDestroyed || myBase.energy <= 0) {
            res.status(400).json({
              error: 'Tu Base Estelar está destruida. Debes reconstruirla primero.',
            });
            return;
          }

          const syncedQuota = syncPlayerDailyAwayModeQuota(
            {
              awayModeDayKey: player.awayModeDayKey,
              awayModeFreeRemainingMs: player.awayModeFreeRemainingMs,
              awayModeFreePausesUsedToday: player.awayModeFreePausesUsedToday,
            },
            now
          );
          player.awayModeDayKey = syncedQuota.awayModeDayKey;
          player.awayModeFreeRemainingMs = syncedQuota.awayModeFreeRemainingMs;
          player.awayModeFreePausesUsedToday = syncedQuota.awayModeFreePausesUsedToday;

          const mode: 'free' | 'paid' = payload?.mode === 'paid' ? 'paid' : 'free';
          let paidHours = 0;

          if (mode === 'free') {
            if (syncedQuota.awayModeFreeRemainingMs <= 0) {
              res.status(400).json({
                error: 'No tienes tiempo gratuito de Modo Ausente disponible hoy para programar. Selecciona horas con Block.',
              });
              return;
            }
          } else {
            const rawHours = Number(payload?.paidHours ?? payload?.hours ?? 1);
            if (!Number.isFinite(rawHours) || Math.floor(rawHours) !== rawHours || rawHours < 1 || rawHours > AWAY_MODE_MAX_PAID_HOURS) {
              res.status(400).json({
                error: `Selecciona entre 1 y ${AWAY_MODE_MAX_PAID_HOURS} horas (equivalente hasta 5 días).`,
              });
              return;
            }
            paidHours = Math.floor(rawHours);
            const neededBlocks = paidHours * AWAY_MODE_EXTRA_HOUR_COST_BLOCKS;
            if (player.blocks < neededBlocks) {
              res.status(400).json({
                error: `Necesitas al menos ${neededBlocks.toLocaleString()} Block para programar ${paidHours} hora(s) de Modo Ausente.`,
              });
              return;
            }
          }

          const noCombatSt = getAwayModeNoCombatStatus(player.lastPvpCombatAt, now);
          const activateAt = noCombatSt.canActivateImmediately ? now : noCombatSt.eligibleAtMs;
          const scheduleCfg: AwayModeScheduleConfig = {
            mode,
            paidHours,
            scheduledAt: now,
            activateAt,
          };
          player.awayModeScheduled = scheduleCfg;

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            awayModeScheduled: player.awayModeScheduled,
            world: buildFullWorldObject(getPlayerZoneId(player), player.id),
            message: noCombatSt.canActivateImmediately
              ? 'Cápsula de Modo Ausente programada para activación inmediata.'
              : `⏱️ ¡Cápsula de Modo Ausente programada! Se activará automáticamente en ${noCombatSt.formattedRemaining} en cuanto se cumplan las 3 horas sin haber atacado ni haber sido atacado.`,
          });
          return;
        }

        case 'cancel_scheduled_away_mode': {
          if (!player.awayModeScheduled) {
            res.status(400).json({
              error: 'No tienes ninguna programación activa de Modo Ausente.',
            });
            return;
          }
          player.awayModeScheduled = null;
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            awayModeScheduled: null,
            world: buildFullWorldObject(getPlayerZoneId(player), player.id),
            message: 'Programación de Cúpula de Modo Ausente cancelada.',
          });
          return;
        }

        case 'buy_clan_permit': {
          const myBase = player.baseId ? world.bases.find((b) => b.id === player.baseId) || null : null;
          const validation = canPurchaseClanPermit({
            hasBase: Boolean(myBase),
            baseIsDestroyed: Boolean(myBase?.isDestroyed),
            baseLevel: myBase?.level || 0,
            alreadyHasPermit: Boolean(player.hasClanPermit),
            alreadyInClan: Boolean(player.clanId),
            playerBlocks: player.blocks,
            playerCrystals: player.crystals,
            gameplayPricing: world.gameplayPricing,
          });
          if (!validation.allowed) {
            res.status(400).json({ error: validation.reason || 'No puedes adquirir el Permiso de Clanes.' });
            return;
          }
          player.blocks -= validation.costBlocks;
          player.crystals -= validation.costCrystals;
          player.hasClanPermit = true;
          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Permiso de Clanes adquirido (-${validation.costBlocks.toLocaleString()} Block y -${validation.costCrystals.toLocaleString()} Crystal). Ya puedes fundar y nombrar tu Clan en tu Zona.`,
          });
          return;
        }

        case 'create_clan': {
          const clanName = String(payload?.name || '').trim();
          const myBase = player.baseId ? world.bases.find((b) => b.id === player.baseId) || null : null;
          const playerZoneId = myBase ? getBaseZoneId(myBase) : getPlayerZoneId(player);
          const allClans = Array.isArray(world.clans) ? world.clans : [];
          const zoneClans = allClans.filter((c) => normalizeZoneId(c.zoneId, 1) === playerZoneId);

          const validation = canCreateClan({
            clanName,
            zoneId: playerZoneId,
            hasBase: Boolean(myBase),
            baseIsDestroyed: Boolean(myBase?.isDestroyed),
            baseLevel: myBase?.level || 0,
            hasClanPermit: Boolean(player.hasClanPermit),
            alreadyInClan: Boolean(player.clanId),
            existingClansInZoneCount: zoneClans.length,
            existingClanNames: zoneClans.map((c) => c.name),
            playerBlocks: player.blocks,
            playerCrystals: player.crystals,
            gameplayPricing: world.gameplayPricing,
          });
          if (!validation.allowed) {
            res.status(400).json({ error: validation.reason || 'No se pudo crear el Clan.' });
            return;
          }

          if (validation.needsToPayPermitNow) {
            player.blocks -= validation.permitCostBlocks;
            player.crystals -= validation.permitCostCrystals;
          }
          player.hasClanPermit = false;

          const now = Date.now();
          const creatorBattleScore = Math.max(0, Math.floor(Number(player.battleScore || 0)));
          const newClan: GalaxyClan = {
            id: `clan-z${playerZoneId}-${now}-${Math.random().toString(36).slice(2, 6)}`,
            name: validation.cleanName,
            zoneId: playerZoneId,
            ownerId: player.id,
            ownerName: player.username,
            memberIds: [player.id],
            memberRestoreAuthorizations: { [player.id]: true },
            memberBaselineBattleScores: { [player.id]: creatorBattleScore },
            memberEarnedBattlePoints: { [player.id]: 0 },
            accumulatedBattlePoints: 0,
            pendingJoinRequestPlayerIds: [],
            pendingInvitePlayerIds: [],
            createdAt: now,
            updatedAt: now,
          };
          player.clanId = newClan.id;
          player.authorizesClanBaseRestore = true;

          world.clans = reconcileClansAndSyncAlliances({
            clans: [...allClans, newClan],
            players: world.players,
            nowMs: now,
          }).clans;

          sealPlayerAccountResources(player, DATA_DIR);
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            clan: newClan,
            message: validation.needsToPayPermitNow
              ? `¡Clan "${newClan.name}" fundado en la Zona ${playerZoneId}! Se adquirió y activó tu Permiso de Clanes (-${validation.permitCostBlocks.toLocaleString()} Block y -${validation.permitCostCrystals.toLocaleString()} Crystal).`
              : `¡Clan "${newClan.name}" fundado en la Zona ${playerZoneId} usando tu Permiso de Clanes!`,
          });
          return;
        }

        case 'rename_clan': {
          const nextName = String(payload?.name || '').trim();
          if (nextName.length < 3 || nextName.length > 26) {
            res.status(400).json({ error: 'El nombre del Clan debe tener entre 3 y 26 caracteres.' });
            return;
          }
          const allClans = Array.isArray(world.clans) ? world.clans : [];
          const clan = allClans.find((c) => c.id === (payload?.clanId || player.clanId));
          if (!clan) {
            res.status(404).json({ error: 'Clan no encontrado.' });
            return;
          }
          if (clan.ownerId !== player.id) {
            res.status(403).json({ error: 'Solamente el dueño del Clan puede cambiar el nombre del Clan.' });
            return;
          }
          const collision = allClans.some(
            (c) =>
              c.id !== clan.id &&
              normalizeZoneId(c.zoneId, 1) === normalizeZoneId(clan.zoneId, 1) &&
              c.name.trim().toLowerCase() === nextName.toLowerCase()
          );
          if (collision) {
            res.status(400).json({ error: 'Ya existe otro Clan con ese nombre en esta Zona.' });
            return;
          }
          const prevName = clan.name;
          clan.name = nextName;
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            clan,
            message: `Nombre del Clan actualizado de "${prevName}" a "${nextName}".`,
          });
          return;
        }

        case 'request_join_clan': {
          const clanId = String(payload?.clanId || '').trim();
          const authorizeBaseRestore = payload?.authorizeBaseRestore !== false;
          const allClans = Array.isArray(world.clans) ? world.clans : [];
          const clan = allClans.find((c) => c.id === clanId);
          if (!clan) {
            res.status(404).json({ error: 'El Clan seleccionado ya no existe.' });
            return;
          }
          if (player.clanId) {
            res.status(400).json({ error: 'Ya perteneces a un Clan. Debes salir de tu Clan actual antes de solicitar unirte a otro.' });
            return;
          }
          if (!authorizeBaseRestore) {
            res.status(400).json({
              error: 'Para unirte a un Clan debes autorizar la regla solidaria del 50% de restauración equitativa de bases del Clan.',
            });
            return;
          }
          const myBase = player.baseId ? world.bases.find((b) => b.id === player.baseId) || null : null;
          const playerZoneId = myBase ? getBaseZoneId(myBase) : getPlayerZoneId(player);
          if (normalizeZoneId(clan.zoneId, 1) !== playerZoneId) {
            res.status(400).json({
              error: `Solamente puedes solicitar unirte a un Clan de tu misma Zona (Zona ${playerZoneId}).`,
            });
            return;
          }
          if (clan.memberIds.length >= MAX_PLAYERS_PER_CLAN) {
            res.status(400).json({
              error: `El Clan "${clan.name}" ya alcanzó el máximo de ${MAX_PLAYERS_PER_CLAN} integrantes.`,
            });
            return;
          }
          const pricing = getEffectiveClanPricing(world.gameplayPricing);
          if (player.blocks < pricing.joinCostBlocks) {
            res.status(400).json({
              error: `Necesitas tener al menos ${pricing.joinCostBlocks.toLocaleString()} Block disponibles para pagar la cuota de acceso al dueño del Clan cuando acepte tu solicitud.`,
            });
            return;
          }
          if (!Array.isArray(clan.pendingJoinRequestPlayerIds)) {
            clan.pendingJoinRequestPlayerIds = [];
          }
          if (clan.pendingJoinRequestPlayerIds.includes(player.id)) {
            res.status(400).json({ error: `Ya enviaste una solicitud para unirte al Clan "${clan.name}".` });
            return;
          }
          clan.pendingJoinRequestPlayerIds.push(player.id);
          player.authorizesClanBaseRestore = true;

          pushGalaxyMessage({
            recipientId: clan.ownerId,
            senderId: player.id,
            senderName: player.username,
            subject: `Solicitud de Ingreso al Clan "${clan.name}"`,
            body: `El comandante ${player.username} solicita unirse a tu Clan "${clan.name}" en la Zona ${clan.zoneId}. Ha autorizado el aporte solidario del 50% de restauración de bases y pagará ${pricing.joinCostBlocks.toLocaleString()} Block directamente a tu cuenta al ser aceptado. Abre [3] Alianzas y Clanes para aceptar o rechazar.`,
            category: 'alliance',
            urgent: true,
            relatedBase: myBase,
          });

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Solicitud enviada al dueño del Clan "${clan.name}" (${clan.ownerName}). Al ser aceptada se transferirán ${pricing.joinCostBlocks.toLocaleString()} Block al dueño del Clan.`,
          });
          return;
        }

        case 'invite_to_clan': {
          const targetPlayerId = String(payload?.targetPlayerId || '').trim();
          const targetPlayer = world.players[targetPlayerId];
          if (!targetPlayer) {
            res.status(404).json({ error: 'Comandante objetivo no encontrado.' });
            return;
          }
          const allClans = Array.isArray(world.clans) ? world.clans : [];
          const clan = allClans.find((c) => c.id === player.clanId);
          if (!clan) {
            res.status(400).json({ error: 'No perteneces a ningún Clan.' });
            return;
          }
          if (clan.ownerId !== player.id) {
            res.status(403).json({ error: 'Solamente el dueño del Clan puede invitar a otros jugadores a unirse.' });
            return;
          }
          if (clan.memberIds.length >= MAX_PLAYERS_PER_CLAN) {
            res.status(400).json({
              error: `Tu Clan "${clan.name}" ya alcanzó el límite máximo de ${MAX_PLAYERS_PER_CLAN} jugadores.`,
            });
            return;
          }
          if (targetPlayer.clanId) {
            res.status(400).json({ error: `${targetPlayer.username} ya pertenece a un Clan.` });
            return;
          }
          const targetBase = targetPlayer.baseId
            ? world.bases.find((b) => b.id === targetPlayer.baseId) || null
            : null;
          const targetZoneId = targetBase ? getBaseZoneId(targetBase) : getPlayerZoneId(targetPlayer);
          if (targetZoneId !== normalizeZoneId(clan.zoneId, 1)) {
            res.status(400).json({
              error: `${targetPlayer.username} no pertenece a la Zona ${clan.zoneId} de tu Clan.`,
            });
            return;
          }
          if (!Array.isArray(clan.pendingInvitePlayerIds)) {
            clan.pendingInvitePlayerIds = [];
          }
          if (clan.pendingInvitePlayerIds.includes(targetPlayer.id)) {
            res.status(400).json({ error: `Ya enviaste una invitación de Clan a ${targetPlayer.username}.` });
            return;
          }
          clan.pendingInvitePlayerIds.push(targetPlayer.id);
          const pricing = getEffectiveClanPricing(world.gameplayPricing);
          const ownerBase = player.baseId ? world.bases.find((b) => b.id === player.baseId) || null : null;

          pushGalaxyMessage({
            recipientId: targetPlayer.id,
            senderId: player.id,
            senderName: player.username,
            subject: `Invitación oficial al Clan "${clan.name}" (Zona ${clan.zoneId})`,
            body: `El comandante ${player.username}, dueño del Clan "${clan.name}", te ha invitado a unirte a su Clan (${clan.memberIds.length}/${MAX_PLAYERS_PER_CLAN} integrantes). Al aceptar en [3] Alianzas y Clanes, autorizas el 50% de restauración solidaria de bases y abonas la cuota de entrada de ${pricing.joinCostBlocks.toLocaleString()} Block al dueño del Clan.`,
            category: 'alliance',
            urgent: true,
            relatedBase: ownerBase,
          });

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Invitación al Clan "${clan.name}" enviada a ${targetPlayer.username}.`,
          });
          return;
        }

        case 'respond_clan_join_request': {
          const requesterId = String(payload?.requesterId || '').trim();
          const accept = Boolean(payload?.accept);
          const allClans = Array.isArray(world.clans) ? world.clans : [];
          const clan = allClans.find((c) => c.id === (payload?.clanId || player.clanId));
          if (!clan) {
            res.status(404).json({ error: 'Clan no encontrado.' });
            return;
          }
          if (clan.ownerId !== player.id) {
            res.status(403).json({ error: 'Solamente el dueño del Clan puede aceptar o rechazar solicitudes de ingreso.' });
            return;
          }
          if (!Array.isArray(clan.pendingJoinRequestPlayerIds) || !clan.pendingJoinRequestPlayerIds.includes(requesterId)) {
            res.status(400).json({ error: 'La solicitud de ingreso ya no está pendiente.' });
            return;
          }

          clan.pendingJoinRequestPlayerIds = clan.pendingJoinRequestPlayerIds.filter((id) => id !== requesterId);
          const requester = world.players[requesterId];
          if (!requester) {
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.status(404).json({ error: 'El comandante solicitante ya no existe en el juego.' });
            return;
          }

          if (!accept) {
            pushGalaxyMessage({
              recipientId: requester.id,
              senderId: player.id,
              senderName: player.username,
              subject: `Solicitud al Clan "${clan.name}" Rechazada`,
              body: `El dueño del Clan "${clan.name}" (${player.username}) no aprobó tu solicitud de ingreso en este momento.`,
              category: 'alliance',
              urgent: false,
            });
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              message: `Solicitud de ${requester.username} rechazada.`,
            });
            return;
          }

          const requesterBase = requester.baseId
            ? world.bases.find((b) => b.id === requester.baseId) || null
            : null;
          const requesterZoneId = requesterBase ? getBaseZoneId(requesterBase) : getPlayerZoneId(requester);

          const joinValidation = canJoinClan({
            playerZoneId: requesterZoneId,
            clanZoneId: normalizeZoneId(clan.zoneId, 1),
            alreadyInClan: Boolean(requester.clanId),
            currentMemberCount: clan.memberIds.length,
            authorizedBaseRestore: true,
            playerBlocks: requester.blocks,
            gameplayPricing: world.gameplayPricing,
          });
          if (!joinValidation.allowed) {
            res.status(400).json({
              error: joinValidation.reason || `No se pudo completar el ingreso de ${requester.username} al Clan.`,
            });
            return;
          }

          // Transferir los 14,000 Block (o el monto configurado por Admin) del jugador ingresante al dueño del Clan
          requester.blocks -= joinValidation.joinCostBlocks;
          player.blocks += joinValidation.joinCostBlocks;
          requester.clanId = clan.id;
          requester.authorizesClanBaseRestore = true;
          clan.memberIds = Array.from(new Set([...clan.memberIds, requester.id]));
          clan.memberRestoreAuthorizations = {
            ...(clan.memberRestoreAuthorizations || {}),
            [requester.id]: true,
          };
          clan.memberBaselineBattleScores = {
            ...(clan.memberBaselineBattleScores || {}),
            [requester.id]: Math.max(0, Math.floor(Number(requester.battleScore || 0))),
          };
          clan.memberEarnedBattlePoints = {
            ...(clan.memberEarnedBattlePoints || {}),
            [requester.id]: Math.max(0, Math.floor(Number(clan.memberEarnedBattlePoints?.[requester.id] || 0))),
          };
          clan.pendingInvitePlayerIds = (clan.pendingInvitePlayerIds || []).filter((id) => id !== requester.id);

          // Limpiar solicitudes del nuevo integrante en otros clanes
          for (const otherClan of allClans) {
            if (otherClan.id !== clan.id) {
              otherClan.pendingJoinRequestPlayerIds = (otherClan.pendingJoinRequestPlayerIds || []).filter(
                (id) => id !== requester.id
              );
              otherClan.pendingInvitePlayerIds = (otherClan.pendingInvitePlayerIds || []).filter(
                (id) => id !== requester.id
              );
            }
          }

          world.clans = reconcileClansAndSyncAlliances({
            clans: allClans,
            players: world.players,
            nowMs: Date.now(),
          }).clans;

          sealPlayerAccountResources(requester, DATA_DIR);
          sealPlayerAccountResources(player, DATA_DIR);

          pushGalaxyMessage({
            recipientId: requester.id,
            senderId: player.id,
            senderName: player.username,
            subject: `¡Bienvenido al Clan "${clan.name}"!`,
            body: `${player.username} aceptó tu solicitud de ingreso al Clan "${clan.name}" (${clan.memberIds.length}/${MAX_PLAYERS_PER_CLAN}). Se abonaron -${joinValidation.joinCostBlocks.toLocaleString()} Block al dueño del Clan. Todos los miembros del Clan son aliados automáticos, se defienden mutuamente y cuentan con restauración solidaria del 50% de base.`,
            category: 'alliance',
            urgent: true,
          });

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Aceptaste a ${requester.username} en el Clan "${clan.name}" (+${joinValidation.joinCostBlocks.toLocaleString()} Block recibidos por cuota de entrada).`,
          });
          return;
        }

        case 'respond_clan_invite': {
          const clanId = String(payload?.clanId || '').trim();
          const accept = Boolean(payload?.accept);
          const authorizeBaseRestore = payload?.authorizeBaseRestore !== false;
          const allClans = Array.isArray(world.clans) ? world.clans : [];
          const clan = allClans.find((c) => c.id === clanId);
          if (!clan) {
            res.status(404).json({ error: 'El Clan ya no existe.' });
            return;
          }
          if (!Array.isArray(clan.pendingInvitePlayerIds) || !clan.pendingInvitePlayerIds.includes(player.id)) {
            res.status(400).json({ error: 'No tienes una invitación pendiente para este Clan.' });
            return;
          }

          if (!accept) {
            clan.pendingInvitePlayerIds = clan.pendingInvitePlayerIds.filter((id) => id !== player.id);
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.json({
              ok: true,
              message: `Rechazaste la invitación al Clan "${clan.name}".`,
            });
            return;
          }

          const myBase = player.baseId ? world.bases.find((b) => b.id === player.baseId) || null : null;
          const playerZoneId = myBase ? getBaseZoneId(myBase) : getPlayerZoneId(player);

          const joinValidation = canJoinClan({
            playerZoneId,
            clanZoneId: normalizeZoneId(clan.zoneId, 1),
            alreadyInClan: Boolean(player.clanId),
            currentMemberCount: clan.memberIds.length,
            authorizedBaseRestore: authorizeBaseRestore,
            playerBlocks: player.blocks,
            gameplayPricing: world.gameplayPricing,
          });
          if (!joinValidation.allowed) {
            res.status(400).json({ error: joinValidation.reason || 'No puedes unirte al Clan.' });
            return;
          }

          const clanOwner = world.players[clan.ownerId];
          player.blocks -= joinValidation.joinCostBlocks;
          if (clanOwner) {
            clanOwner.blocks += joinValidation.joinCostBlocks;
            sealPlayerAccountResources(clanOwner, DATA_DIR);
          }

          player.clanId = clan.id;
          player.authorizesClanBaseRestore = true;
          clan.pendingInvitePlayerIds = clan.pendingInvitePlayerIds.filter((id) => id !== player.id);
          clan.pendingJoinRequestPlayerIds = (clan.pendingJoinRequestPlayerIds || []).filter(
            (id) => id !== player.id
          );
          clan.memberIds = Array.from(new Set([...clan.memberIds, player.id]));
          clan.memberRestoreAuthorizations = {
            ...(clan.memberRestoreAuthorizations || {}),
            [player.id]: true,
          };
          clan.memberBaselineBattleScores = {
            ...(clan.memberBaselineBattleScores || {}),
            [player.id]: Math.max(0, Math.floor(Number(player.battleScore || 0))),
          };
          clan.memberEarnedBattlePoints = {
            ...(clan.memberEarnedBattlePoints || {}),
            [player.id]: Math.max(0, Math.floor(Number(clan.memberEarnedBattlePoints?.[player.id] || 0))),
          };

          for (const otherClan of allClans) {
            if (otherClan.id !== clan.id) {
              otherClan.pendingJoinRequestPlayerIds = (otherClan.pendingJoinRequestPlayerIds || []).filter(
                (id) => id !== player.id
              );
              otherClan.pendingInvitePlayerIds = (otherClan.pendingInvitePlayerIds || []).filter(
                (id) => id !== player.id
              );
            }
          }

          world.clans = reconcileClansAndSyncAlliances({
            clans: allClans,
            players: world.players,
            nowMs: Date.now(),
          }).clans;

          sealPlayerAccountResources(player, DATA_DIR);

          if (clanOwner) {
            pushGalaxyMessage({
              recipientId: clanOwner.id,
              senderId: player.id,
              senderName: player.username,
              subject: `${player.username} se unió a tu Clan "${clan.name}" (+${joinValidation.joinCostBlocks.toLocaleString()} Block)`,
              body: `El comandante ${player.username} aceptó tu invitación al Clan "${clan.name}" (${clan.memberIds.length}/${MAX_PLAYERS_PER_CLAN}), autorizó el 50% de restauración solidaria de bases y te transfirió +${joinValidation.joinCostBlocks.toLocaleString()} Block por derecho de entrada.`,
              category: 'alliance',
              urgent: true,
              relatedBase: myBase,
            });
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `¡Te has unido al Clan "${clan.name}"! Pagaste -${joinValidation.joinCostBlocks.toLocaleString()} Block al dueño del Clan (${clan.ownerName}).`,
          });
          return;
        }

        case 'toggle_clan_restore_auth': {
          const allClans = Array.isArray(world.clans) ? world.clans : [];
          const clan = allClans.find((c) => c.id === player.clanId);
          if (!clan) {
            res.status(400).json({ error: 'No perteneces a ningún Clan.' });
            return;
          }
          const nextAuth = payload?.authorized !== undefined ? Boolean(payload.authorized) : !player.authorizesClanBaseRestore;
          player.authorizesClanBaseRestore = nextAuth;
          clan.memberRestoreAuthorizations = {
            ...(clan.memberRestoreAuthorizations || {}),
            [player.id]: nextAuth,
          };
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            authorized: nextAuth,
            message: nextAuth
              ? `Autorizaste participar en la restauración solidaria del 50% de bases destruidas del Clan "${clan.name}".`
              : `Pausaste tu autorización de restauración de bases del Clan "${clan.name}".`,
          });
          return;
        }

        case 'leave_clan': {
          const allClans = Array.isArray(world.clans) ? world.clans : [];
          const clan = allClans.find((c) => c.id === player.clanId || c.memberIds.includes(player.id));
          if (!clan) {
            res.status(400).json({ error: 'No perteneces a ningún Clan actualmente.' });
            return;
          }
          const clanName = clan.name;
          const wasOwner = clan.ownerId === player.id;
          const formerClanmateIds = clan.memberIds.filter((id) => id !== player.id);

          clan.memberIds = formerClanmateIds;
          if (clan.memberRestoreAuthorizations) {
            delete clan.memberRestoreAuthorizations[player.id];
          }
          player.clanId = null;
          // Desvincular alianzas con ex-compañeros de clan al salir
          player.alliedPlayerIds = (player.alliedPlayerIds || []).filter(
            (aid) => !formerClanmateIds.includes(aid)
          );
          for (const mateId of formerClanmateIds) {
            const mate = world.players[mateId];
            if (mate && Array.isArray(mate.alliedPlayerIds)) {
              mate.alliedPlayerIds = mate.alliedPlayerIds.filter((aid) => aid !== player.id);
            }
          }

          let nextOwnerMsg = '';
          if (formerClanmateIds.length === 0) {
            world.clans = allClans.filter((c) => c.id !== clan.id);
          } else {
            if (wasOwner) {
              const remainingObjects = formerClanmateIds
                .map((id) => world.players[id])
                .filter((p): p is PlayerAccount => Boolean(p));
              const nextOwner = selectNextClanOwnerByWealth(remainingObjects);
              if (nextOwner && world.players[nextOwner.id]) {
                clan.ownerId = nextOwner.id;
                clan.ownerName = nextOwner.username;
                nextOwnerMsg = ` El nuevo dueño automático del Clan es ${clan.ownerName} por poseer la mayor cantidad combinada de Block y Crystal.`;
                pushGalaxyMessage({
                  recipientId: nextOwner.id,
                  senderId: 'galactic-command',
                  senderName: `Clan "${clanName}" · Sucesión Automática`,
                  subject: `Ahora eres el Dueño del Clan "${clanName}"`,
                  body: `El anterior dueño (${player.username}) salió del Clan "${clanName}". Por tener la mayor cantidad combinada de Block y Crystal entre los integrantes, has sido designado automáticamente como nuevo Dueño del Clan.`,
                  category: 'alliance',
                  urgent: true,
                });
              }
            }
            world.clans = reconcileClansAndSyncAlliances({
              clans: allClans,
              players: world.players,
              nowMs: Date.now(),
            }).clans;
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            message: `Has salido del Clan "${clanName}" sin costo.${nextOwnerMsg}`,
          });
          return;
        }

        case 'clan_assist_rebuild_base': {
          const allClans = Array.isArray(world.clans) ? world.clans : [];
          const clan = allClans.find((c) => c.id === player.clanId);
          if (!clan) {
            res.status(400).json({ error: 'No perteneces a ningún Clan.' });
            return;
          }
          if (clan.ownerId !== player.id) {
            res.status(403).json({
              error: 'Solamente el dueño del Clan puede seleccionar una base destruida del Clan y activar la restauración solidaria del 50%.',
            });
            return;
          }
          const targetBaseId = String(payload?.baseId || '').trim();
          const targetBase = world.bases.find(
            (b) =>
              (targetBaseId ? b.id === targetBaseId : Boolean(b.ownerId && clan.memberIds.includes(b.ownerId) && b.isDestroyed))
          );
          if (!targetBase || !targetBase.ownerId || !clan.memberIds.includes(targetBase.ownerId)) {
            res.status(404).json({
              error: 'Selecciona una Base Estelar destruida que pertenezca a un integrante de tu Clan.',
            });
            return;
          }
          if (!targetBase.isDestroyed) {
            res.status(400).json({ error: `La Base Estelar ${targetBase.name} está activa y no requiere restauración.` });
            return;
          }
          if (targetBase.clanRebuild50PaidByClanId) {
            res.status(400).json({
              error: `El Clan ya cubrió el 50% de restauración para la Base Estelar ${targetBase.name}. Ahora su dueño (${targetBase.ownerName}) solo debe pagar su 50% restante.`,
            });
            return;
          }

          const now = Date.now();
          const rebuildStatus = getDestroyedBaseReconstructionStatus({
            isDestroyed: targetBase.isDestroyed,
            destroyedAt: targetBase.destroyedAt,
            rebuildStartedAt: targetBase.rebuildStartedAt,
            rebuildCompletesAt: targetBase.rebuildCompletesAt,
            nowMs: now,
          });
          if (rebuildStatus.isRebuilding || rebuildStatus.rebuildCompleted) {
            res.status(400).json({ error: `La Base Estelar ${targetBase.name} ya se encuentra en proceso de recuperación.` });
            return;
          }
          if (rebuildStatus.expiredThreeDayWindow) {
            releaseExpiredDestroyedBaseToFreePool(world, targetBase);
            saveWorldToDisk(world);
            broadcastStateSnapshot(true);
            res.status(400).json({
              error: 'El plazo de 3 días para reconstruir esta Base Estelar ya expiró.',
            });
            return;
          }

          const contribPlan = calculateClanEquitableBaseRestoreContributions({
            totalBaseRebuildCostBlocks: BASE_REBUILD_COST_BLOCKS,
            destroyedPlayerId: targetBase.ownerId,
            clanOwnerId: clan.ownerId,
            members: clan.memberIds
              .map((mid) => world.players[mid])
              .filter((m): m is PlayerAccount => Boolean(m))
              .map((m) => ({
                playerId: m.id,
                username: m.username,
                blocks: m.blocks,
                authorizedRestore:
                  clan.memberRestoreAuthorizations?.[m.id] ??
                  m.authorizesClanBaseRestore ??
                  true,
              })),
          });
          if (!contribPlan.allowed) {
            res.status(400).json({
              error: contribPlan.reason || 'El Clan no cuenta con suficientes Block entre sus miembros autorizados para cubrir el 50%.',
            });
            return;
          }

          const breakdownLines: string[] = [];
          for (const contrib of contribPlan.contributions) {
            const member = world.players[contrib.playerId];
            if (member && contrib.debitBlocks > 0) {
              member.blocks = Math.max(0, member.blocks - contrib.debitBlocks);
              sealPlayerAccountResources(member, DATA_DIR);
              breakdownLines.push(`${member.username}: -${contrib.debitBlocks.toLocaleString()} Block`);
            }
          }

          targetBase.clanRebuild50PaidByClanId = clan.id;
          targetBase.clanRebuild50PaidAmountBlocks = contribPlan.clanShareBlocks;
          targetBase.clanRebuild50PaidAt = now;

          const breakdownText = breakdownLines.join(', ');
          const destroyedOwner = world.players[targetBase.ownerId];
          if (destroyedOwner) {
            pushGalaxyMessage({
              recipientId: destroyedOwner.id,
              senderId: player.id,
              senderName: `Clan "${clan.name}" · Restauración 50%`,
              subject: `¡Tu Clan "${clan.name}" restauró el 50% de tu Base ${targetBase.name}!`,
              body: `El dueño del Clan (${player.username}) activó el beneficio de restauración del 50% para tu Base Estelar ${targetBase.name} (-${contribPlan.clanShareBlocks.toLocaleString()} Block aportados equitativamente según riqueza: ${breakdownText}). Ahora solo debes pagar tu 50% restante (${contribPlan.destroyedPlayerShareBlocks.toLocaleString()} Block) para iniciar la recuperación.`,
              category: 'alliance',
              urgent: true,
              relatedBase: targetBase,
            });
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            clanShareBlocks: contribPlan.clanShareBlocks,
            ownerRemainingShareBlocks: contribPlan.destroyedPlayerShareBlocks,
            contributions: contribPlan.contributions,
            message: `¡Restauración solidaria del 50% aplicada a ${targetBase.name} (-${contribPlan.clanShareBlocks.toLocaleString()} Block equitativos: ${breakdownText})! El dueño (${targetBase.ownerName}) ahora solo paga el 50% restante (${contribPlan.destroyedPlayerShareBlocks.toLocaleString()} Block).`,
          });
          return;
        }

        case 'arrange_fleet': {
          const requestedIds: string[] = Array.isArray(payload?.shipIds)
            ? payload.shipIds.map((id: unknown) => String(id))
            : [];
          const candidateShips = world.ships.filter(
            (s) =>
              s.ownerId === player.id &&
              s.energy > 0 &&
              !SHIP_CATALOG[s.typeId]?.isHarvester &&
              !isShipInGalacticJumpTransit(s, Date.now()) &&
              (requestedIds.length > 0 ? requestedIds.includes(s.id) : true)
          );
          if (candidateShips.length === 0) {
            res.status(400).json({ error: 'Selecciona al menos 1 nave para acomodar su formación.' });
            return;
          }

          const myBase = player.baseId ? world.bases.find((b) => b.id === player.baseId) || null : null;
          const zoneId = myBase ? getBaseZoneId(myBase) : getPlayerZoneId(player);
          const centerX =
            typeof payload?.targetX === 'number' && Number.isFinite(payload.targetX)
              ? payload.targetX
              : undefined;
          const centerY =
            typeof payload?.targetY === 'number' && Number.isFinite(payload.targetY)
              ? payload.targetY
              : undefined;

          const arrangedList = computeUnobstructedFleetArrangement({
            ships: candidateShips.map((s) => ({
              id: s.id,
              x: s.x,
              y: s.y,
              typeId: s.typeId,
              angle: s.angle,
            })),
            centerX,
            centerY,
            zoneId,
          });
          const arrangedMap = new Map(arrangedList.map((a) => [a.shipId, a]));

          for (const ship of candidateShips) {
            const slot = arrangedMap.get(ship.id);
            if (!slot) continue;
            const clamped = clampPointToZoneBounds(slot.x, slot.y, zoneId, 180);
            ship.order = 'move';
            ship.targetBaseId = null;
            ship.targetX = clamped.x;
            ship.targetY = clamped.y;
            ship.angle = slot.angle;
          }

          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            arrangedCount: candidateShips.length,
            message: `${candidateShips.length} nave(s) acomodadas en formación táctica despejada sin obstrucción de paso.`,
          });
          return;
        }

        case 'save_menu_preferences': {
          const incomingPrefs =
            payload && typeof payload === 'object' && payload.preferences && typeof payload.preferences === 'object'
              ? (payload.preferences as Partial<PlayerMenuPreferences>)
              : (payload as Partial<PlayerMenuPreferences>);
          player.menuPreferences = normalizePlayerMenuPreferences(
            player.menuPreferences,
            incomingPrefs,
            Date.now()
          );
          if (typeof incomingPrefs?.selectedZoneId === 'number' && !player.baseId) {
            player.zoneId = resolveClientZoneId(player.id, incomingPrefs.selectedZoneId);
          }
          saveWorldToDisk(world);
          broadcastStateSnapshot(true);
          res.json({
            ok: true,
            menuPreferences: player.menuPreferences,
            tickCount: world.tickCount,
            serverTime: Date.now(),
          });
          return;
        }

        default:
          res.status(400).json({ error: `Acción desconocida: ${action}` });
          return;
      }
    } catch (err) {
      console.error('Action error:', err);
      res.status(500).json({ error: 'Error interno al procesar la orden.' });
    }
  }
  app.post('/api/action', handleAuthoritativeAction);

  // Upgrades existing world chat messages to full-sentence EN/ES translations (strictly scoped to stored message IDs)
  app.post('/api/chat/translate', async (req, res) => {
    try {
      const rawIds = Array.isArray(req.body?.messageIds) ? req.body.messageIds : [];
      const uniqueIds: string[] = [];
      const seen = new Set<string>();
      for (const raw of rawIds) {
        if (typeof raw !== 'string') continue;
        const id = raw.trim().slice(0, 80);
        if (!id || seen.has(id)) continue;
        seen.add(id);
        uniqueIds.push(id);
        if (uniqueIds.length >= MAX_CHAT_MESSAGES) break;
      }

      const translations: Record<
        string,
        {
          textEs: string;
          textEn: string;
          sourceLang: 'es' | 'en' | 'other';
          translationVersion: number;
        }
      > = {};

      await Promise.all(
        uniqueIds.map(async (id) => {
          const upgraded = await upgradeChatMessageTranslationById(id);
          if (upgraded) {
            translations[id] = upgraded;
          }
        })
      );

      res.json({ ok: true, translations });
    } catch {
      res.status(500).json({ error: 'Unable to translate chat messages.' });
    }
  });

  app.get('/api/state', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const qpPlayerId = typeof req.query?.playerId === 'string' ? req.query.playerId : null;
    const qpZoneId = req.query?.zoneId;
    const resolvedZoneId = resolveClientZoneId(qpPlayerId, qpZoneId);
    res.json({
      serverTime: Date.now(),
      ...buildFullWorldObject(resolvedZoneId, qpPlayerId),
    });
  });

  // Lightweight high-frequency delta endpoint for zero-lag multi-device sync even behind proxies that buffer WebSockets
  app.get('/api/delta', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const qpPlayerId = typeof req.query?.playerId === 'string' ? req.query.playerId : null;
    const qpZoneId = req.query?.zoneId;
    const resolvedZoneId = resolveClientZoneId(qpPlayerId, qpZoneId);
    const nowDelta = Date.now();
    res.json({
      type: 'world:delta',
      serverTime: nowDelta,
      delta: buildLiveCatchupDeltaObject(resolvedZoneId, nowDelta, qpPlayerId),
    });
  });

  // Server-Sent Events (SSE) real-time stream as secondary push channel alongside WebSockets
  app.get('/api/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const qpPlayerId = typeof req.query?.playerId === 'string' ? req.query.playerId : null;
    const qpZoneId = req.query?.zoneId;
    const resolvedZoneId = resolveClientZoneId(qpPlayerId, qpZoneId);
    const initialSseChannel = resolveWarModeClientChannel({
      warModeConfig: world.warModeConfig,
      playerId: qpPlayerId,
      zoneId: resolvedZoneId,
      activeBattleRooms: world.activeBattleRooms,
    });
    sseClients.set(res, {
      playerId: qpPlayerId,
      zoneId: resolvedZoneId,
      channelId: initialSseChannel.channelId,
    });
    res.write(
      `data: ${JSON.stringify({
        type: 'world:tick',
        serverTime: Date.now(),
        world: buildFullWorldObject(resolvedZoneId, qpPlayerId),
      })}\n\n`
    );

    req.on('close', () => {
      sseClients.delete(res);
    });
  });

  // Simulación autoritativa a 30 Hz (33ms) + transmisión de red desacoplada a 15 Hz (66ms)
  // con entrega inmediata de acciones (coalescidas) para evitar saturar proxies HTTPS/Nginx en combate
  let lastSimulationStepAt = Date.now();
  setInterval(() => {
    const nowSim = Date.now();
    const elapsedSec = Math.min(0.1, Math.max(0.008, (nowSim - lastSimulationStepAt) / 1000));
    lastSimulationStepAt = nowSim;
    simulateWorldTick(elapsedSec);
    if (pendingImmediateBroadcast) {
      const includeMeta = pendingImmediateIncludeSlowMeta;
      pendingImmediateBroadcast = false;
      pendingImmediateIncludeSlowMeta = false;
      broadcastStateSnapshot(true, includeMeta);
    } else if (world.tickCount % 2 === 0) {
      broadcastStateSnapshot(false, false);
    }
    if (world.tickCount % 105 === 0) {
      worldDirty = true;
    }
  }, SERVER_SIMULATION_TICK_INTERVAL_MS);

  // Respaldo y guardado automático inteligente en segundo plano (asíncrono y sin bloquear la jugabilidad ni causar lag)
  setInterval(() => {
    if (!worldDirty) return;
    const nowFlush = Date.now();
    const inActiveCombat = world.recentCombatFX.length > 0;
    const hasActiveBattleRooms =
      Array.isArray(world.activeBattleRooms) &&
      world.activeBattleRooms.some((r) => r.status !== 'concluded');
    const { maxDeferMs } = computeEffectiveCombatDiskFlushDelayMs({
      httpsConfig: world.httpsConfig,
      inActiveCombat,
      hasActiveBattleRooms,
      realtimeOptimizationActive: Boolean(
        world.websocket2Enabled || world.websocket3Enabled || world.arregloDisparosEnabled
      ),
    });
    if ((inActiveCombat || hasActiveBattleRooms) && nowFlush - lastSuccessfulDiskFlushAt < maxDeferMs) {
      deferredDiskFlushesCount++;
      return;
    }
    void flushWorldToDiskAsync(world);
  }, 3500);

  const flushStateAndExit = (signal?: string) => {
    saveWorldToDiskSync(world);
    if (signal === 'SIGINT' || signal === 'SIGTERM') {
      process.exit(0);
    }
  };
  process.on('SIGINT', () => flushStateAndExit('SIGINT'));
  process.on('SIGTERM', () => flushStateAndExit('SIGTERM'));
  process.on('beforeExit', () => flushStateAndExit());
  process.on('uncaughtException', (err) => {
    console.error('Uncaught exception, saving state before exit:', err);
    saveWorldToDiskSync(world);
  });

  // Bind port 3000 immediately so dev server readiness checks succeed without waiting on Vite warmup
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Bless Galaxy MMO Server running on http://localhost:${PORT}`);
    // Non-blocking background pass to upgrade any legacy chat messages on disk to full-sentence EN/ES translations
    setTimeout(() => {
      const legacyIds = (world.chatMessages || [])
        .filter((m) => m && m.id && m.translationVersion !== CHAT_TRANSLATION_VERSION)
        .map((m) => m.id);
      if (legacyIds.length > 0) {
        void Promise.all(legacyIds.map((id) => upgradeChatMessageTranslationById(id)));
      }
    }, 1000);
  });

  // Mount Vite middleware in development (ignoring runtime data/ persistence files so auto-save never reloads the client)
  if (process.env.NODE_ENV !== 'production') {
    const vitePromise = createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch:
          process.env.DISABLE_HMR === 'true'
            ? null
            : {
                ignored: ['**/data/**', '**/*.tmp', '**/*.enc', '**/galaxy-state*'],
              },
      },
      appType: 'spa',
    });
    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

startServer();
