import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TOTAL_STAR_BASES,
  INITIAL_PLAYER_BLOCKS,
  MAX_CRYSTAL_CAPACITY,
  CRYSTAL_REGEN_DURATION_MS,
  HARVESTER_MINING_DURATION_MS,
  HARVESTER_DEPOSIT_DURATION_MS,
  HARVESTER_BASE_DOCK_DISTANCE,
  MIN_BASE_LEVEL,
  MAX_BASE_LEVEL,
  MAX_BASE_ORBITING_WARSHIPS,
  BASE_LOOT_SHARE_RATIO,
  BASE_ATTACK_POINTS_EXPIRY_MS,
  MAX_SHIP_LEVEL,
  MIN_ZOOM,
  MAX_ZOOM,
  SHIP_CATALOG,
  DEFENSE_CATALOG,
  getBaseCapacities,
  canPurchaseShipByCapacity,
  getBaseMaxEnergy,
  getShipStatsForLevel,
  getDefenseStatsForBaseLevel,
  getDamageInflictedByPower,
  getDamageReductionByPower,
  resolveCombatHitAndDamage,
  expireBaseAttackPointsIfInactive,
  recordBaseAttackHitPoint,
  calculateBaseDestructionLootDistribution,
  harvestFromCrystalNode,
  updateCrystalNodeState,
  areOwnersAllied,
  canTradeResourcesBetweenPlayers,
  clampCameraZoom,
  shouldClampShipOutsideBaseDefensePerimeter,
  getBaseStandbySquadronPosition,
  getDistanceBetweenPoints,
  getFleetSquadronFormationOffset,
  getHarvesterBaseDockPosition,
  getHarvesterCrystalSlotPosition,
  getShipSpacingRadius,
  BASE_SEPARATION_DISTANCE,
  STAR_BASE_VISUAL_SCALE,
  STAR_BASE_OUTER_RADIUS,
  CRYSTAL_CLEARANCE_FROM_BASE_EDGE,
  CRYSTAL_DISTANCE_FROM_BASE_CENTER,
  CrystalNodeState,
  ensureValidBaseCrystalNodePosition,
  getCanonicalBaseCrystalAngle,
  createAllianceProposalState,
  acceptAllianceProposalState,
  PIRATE_MAX_COUNT,
  PIRATE_SHIP_NAMES,
  PIRATE_MIN_LEVEL,
  PIRATE_MAX_LEVEL,
  PIRATE_LEVEL_STAT_BONUS_PER_LEVEL,
  PIRATE_INITIAL_SPAWN_INTERVAL_MS,
  PIRATE_RESPAWN_COOLDOWN_MS,
  PIRATE_SHIP_SIZE,
  PIRATE_MAX_ENERGY,
  PIRATE_NORMAL_SPEED,
  PIRATE_HIT_SLOWED_SPEED,
  PIRATE_PLASMA_CANNON_POWER,
  PIRATE_SHORT_LASER_POWER,
  PIRATE_FIRE_ARC_DEGREES,
  PIRATE_BASE_DETECTION_DISTANCE,
  PIRATE_STEAL_MIN_CRYSTALS,
  PIRATE_STEAL_MAX_CRYSTALS,
  PIRATE_STEAL_DURATION_MS,
  PIRATE_MAX_BASES_ROBBED,
  PIRATE_HEAL_LIFE_PER_CRYSTAL,
  PIRATE_DESTRUCTION_CRYSTAL_REWARD_RATIO,
  PIRATE_LEVEL_1_BLOCKS,
  PIRATE_BLOCKS_INCREMENT_PER_LEVEL,
  PIRATE_HITS_PER_BLOCK_DROP,
  PIRATE_DESTRUCTION_BLOCK_REWARD_RATIO,
  getInitialPirateSpawnTimestamp,
  getNextPirateLevelAfterCycle,
  getNextPirateRespawnTimestamp,
  getPirateInitialBlocksForLevel,
  getPirateStatsForLevel,
  shouldPirateActivateEscapeBooster,
  getPirateEffectiveSpeed,
  isTargetWithinPirateFireArc,
  calculatePirateCrystalStealAmount,
  recoverPirateEnergyWithCrystals,
  calculatePirateDestructionCrystalReward,
  applyPlayerHitToPirateBlocks,
  calculatePirateDestructionBlockReward,
  getCrystalNodeRegenDurationMs,
  getGalaxyBaseBandBounds,
  isPointOutsideBaseBand,
  findRandomPirateSpawnPosition,
  GALAXY_ZONE_COUNT,
  BASES_PER_ZONE,
  getZoneBounds,
  getZoneIdForBaseIndex,
  getZoneIdForPoint,
  clampPointToZoneBounds,
  generateZoneHexBaseCoords,
  buildGalaxyZoneSummaries,
  canPurchaseBaseInZone,
  getOpenZoneIdsForBasePurchase,
  calculateBatchShipUpgradeCost,
  calculateBatchDefenseUpgradeCost,
  computeRandomDefenseDistribution,
  getDefenseSpacingRadius,
  MIN_DEFENSE_PLACEMENT_RADIUS,
  calculateBlocksFromTokenBuy,
  calculateTokenFromBlockSell,
  createDefaultAdminBlockchainConfig,
  normalizeAdminBlockchainConfig,
  getUserSelectableExchangeCatalog,
  resolveUserExchangeSelection,
  getEvmNetworkMetamaskParams,
  MIN_CRYSTAL_BRIDGE_LEVEL,
  MAX_CRYSTAL_BRIDGE_LEVEL,
  CRYSTAL_BRIDGE_LEVEL_1_LIFE,
  CRYSTAL_BRIDGE_LIFE_INCREASE_PER_LEVEL,
  CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_COUNT,
  CRYSTAL_BRIDGE_NANOBOTS_ADDED_PER_LEVEL,
  CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED,
  CRYSTAL_BRIDGE_MAX_NANOBOT_SPEED,
  CRYSTAL_BRIDGE_SPEED_INCREASE_PER_LEVEL,
  CRYSTAL_BRIDGE_NANOBOT_MINING_DURATION_SEC,
  CRYSTAL_BRIDGE_NANOBOT_MINING_DURATION_MS,
  CRYSTAL_BRIDGE_LEVEL_1_CRYSTALS_PER_NANOBOT,
  CRYSTAL_BRIDGE_CRYSTALS_ADDED_PER_LEVEL,
  CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS,
  CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS,
  CRYSTAL_BRIDGE_REBUILD_EFFECT_DURATION_MS,
  BASE_UPGRADE_LEVEL_1_CRYSTALS,
  BASE_UPGRADE_LEVEL_1_BLOCKS,
  BASE_UPGRADE_CRYSTALS_INCREASE_PER_LEVEL,
  BASE_UPGRADE_BLOCKS_INCREASE_PER_LEVEL,
  getCrystalBridgeLevelForBaseLevel,
  getCrystalBridgeStatsForBaseLevel,
  createInitialCrystalBridgeForBase,
  syncCrystalBridgeWithBaseLevel,
  simulateCrystalBridgeHarvestTick,
  canRebuildCrystalBridge,
  getCrystalBridgeMidpoint,
  getCrystalBridgeVisualNanobots,
  GALACTIC_JUMP_MAX_SHIPS,
  GALACTIC_JUMP_DURATION_SEC,
  GALACTIC_JUMP_DURATION_MS,
  GALACTIC_JUMP_VANISH_EFFECT_DURATION_MS,
  GALACTIC_JUMP_APPEAR_EFFECT_DURATION_MS,
  GALACTIC_JUMP_UNIT_COST_BLOCKS,
  GALACTIC_JUMP_UNIT_COST_CRYSTALS,
  calculateGalacticJumpPurchaseCost,
  canPurchaseGalacticJumps,
  selectShipsForGalacticJump,
  isShipInGalacticJumpTransit,
  computeGalacticJumpDestinations,
  createDefaultAdminSpecialShipsScheduleConfig,
  normalizeAdminSpecialShipsScheduleConfig,
  setGlobalAdminSpecialShipsSchedule,
  getGlobalAdminSpecialShipsSchedule,
  getEffectiveTitanusAppearancesCount,
  getEffectiveTitanusIntervalMs,
  getEffectiveTitanusActiveDurationMs,
  getEffectivePirateMaxCount,
  getEffectivePirateIntervalMs,
  getEffectivePirateActiveDurationMs,
  getEffectiveBlessFleetCount,
  getEffectiveBlessIntervalMs,
  getEffectiveBlessActiveDurationMs,
  getEffectiveBlessStopWaitDurationMs,
  getEffectiveBlessTravelBetweenStopsMs,
  getEffectiveBless2AppearancesCount,
  getEffectiveBless2IntervalMs,
  getEffectiveBless2ActiveDurationMs,
  getBless2CooldownForNextAppearanceMs,
  DEFAULT_RAFAGAS_DISPAROS_ENABLED,
  DEFAULT_RAFAGAS_VISIBLE_AT_ANY_DISTANCE,
  ADMIN_BURST_SHIP_KEYS,
  createDefaultAdminRafagasDisparosConfig,
  normalizeAdminRafagasDisparosConfig,
  setGlobalAdminRafagasDisparosConfig,
  getGlobalAdminRafagasDisparosConfig,
  getEffectiveShipBurstFireProfile,
  evaluateShipBurstFireTick,
  syncActiveVisualShotPool,
  ActiveVisualShotPoolEntry,
  CombatEventFXLike,
  computeDistanceScaledShotVisualMetrics,
  DEFAULT_HTTPS_CONFIG_ENABLED,
  createDefaultAdminHttpsNginxConfig,
  normalizeAdminHttpsNginxConfig,
  setGlobalAdminHttpsNginxConfig,
  getGlobalAdminHttpsNginxConfig,
  computeHttpsNginxRuntimeTuning,
  pruneStaleMapEntriesByActiveIds,
  pruneExpiredTimestampMap,
  generateOptimizedNginxHttpsConfig,
  REALTIME_MAX_UNACKED_FRAMES,
  REALTIME_CLIENT_STALE_FRAME_LAG_MS,
  createClientRealtimeSyncFlowState,
  recordClientRealtimeAck,
  evaluateClientRealtimeDispatch,
  createClientClockDriftState,
  updateClientClockOffsetFromPong,
  evaluateIncomingFrameRealTimeLag,
  DEFAULT_ADMIN_WAR_MODE_ENABLED,
  WAR_MODE_ATTACKER_SPAWN_DISTANCE,
  WAR_MODE_ALLY_SPAWN_DISTANCE,
  WAR_MODE_ARENA_NAVIGATION_MARGIN,
  WAR_MODE_MAX_PLAYERS_PER_SIDE,
  WAR_MODE_OUTSIDE_BATTLE_MAX_ZOOM,
  WAR_MODE_LUMINOUS_POWER_DURATION_MS,
  createDefaultAdminWarModeConfig,
  normalizeAdminWarModeConfig,
  setGlobalAdminWarModeConfig,
  getGlobalAdminWarModeConfig,
  computeWarModeAttackerAnchorPosition,
  computeWarModeAllySpawnPosition,
  computeWarModeBattleArenaBounds,
  clampPointToWarModeBattleArena,
  findPlayerActiveWarModeBattleRoom,
  findJoinableWarModeBattlesForClanAlly,
  evaluateWarModeParticipantVitality,
  getEffectivePlayerMaxZoom,
  getEffectivePlayerMinZoom,
  isCameraWithinPlayerHomeBaseZoomArea,
  WAR_MODE_HOME_BASE_FULL_ZOOM_RADIUS,
  WAR_MODE_VICTORY_COUNTDOWN_DURATION_MS,
  DEFAULT_BATTLE_SHIP_MOVEMENT_REDUCTION_PERCENT,
  DEFAULT_SHIP_ATTACK_RANGE_BONUS_PERCENT,
  DEFAULT_SHIP_STANDOFF_RANGE_PERCENT,
  createDefaultAdminUnitStatsConfig,
  normalizeAdminUnitStatsConfig,
  setGlobalAdminUnitStatsConfig,
  getGlobalAdminUnitStatsConfig,
  computeShipBattleMovementProfile,
  shouldShipActAsObstacleToOtherShip,
  canEngagePvpTargetInWarMode,
  type WarModeBattleRoom,
} from './rules';
import {
  createBless2CarrierShipInstance,
  createDefaultDefensesForBase,
  createInitialBless2WorldState,
  createInitialGalaxyWorld,
  createInitialPirateSchedule,
  createPirateShipInstance,
  purgeBotAndClearAchievementsOnBasePurchase,
  syncTestModeBotsOnWorld,
} from './galaxyWorld';
import { SPACE_MUSIC_TRACKS, soundEngine } from './sound';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import {
  BLESSING_BLOCK_EXPLORER_URL,
  BLESSING_CHAIN_ID,
  BLESSING_CHAIN_ID_HEX,
  BLESSING_CURRENCY_SYMBOL,
  BLESSING_DEFAULT_RPC_URL,
  BLESSING_NETWORK_NAME,
  BLOCK_TO_WBLESS_SELL_RATE,
  calculateBlocksFromWblessBuy,
  calculateWblessFromBlockSell,
  getBlessingNetworkMetamaskParams,
  isValidBlessingRpcUrl,
  isValidEvmAddress,
  normalizeBlessingRpcUrls,
  WBLESS_TO_BLOCK_BUY_RATE,
  WBLESS_TOKEN_CONTRACT_ADDRESS,
  WBLESS_TOKEN_ICON_URL,
  LEVEL_10_CRYSTAL_CAPACITY,
  LEVEL_20_CRYSTAL_CAPACITY,
  LEVEL_10_CRYSTAL_REGEN_INCREASE_RATIO,
  LEVEL_20_CRYSTAL_REGEN_INCREASE_RATIO,
  getCrystalMineSpecsForBaseLevel,
  syncCrystalNodeForBaseLevel,
  AUTO_RETURN_MIN_DISTANCE_FROM_BASE,
  AUTO_RETURN_TARGET_BASE_DISTANCE,
  AUTO_RETURN_IDLE_DURATION_MS,
  shouldAutoReturnIdleShipToBase,
  getAutoReturnBaseDestination,
  getExchangeWalletModeButtonStates,
  canExecuteExchangeSwap,
  canWithdrawFromInGameWallet,
  DEFAULT_BLESS_NATIVE_TX_FEE,
  DEFAULT_BLESS_TOKEN_TX_FEE,
  MAX_CHAT_MESSAGES,
  CHAT_MESSAGE_COOLDOWN_MS,
  CHAT_MIN_FONT_SIZE,
  CHAT_MAX_FONT_SIZE,
  clampChatFontSize,
  canPlayerSendChatMessage,
  enforceChatMessageLimit,
  extractTaggedUsernameFromChatText,
  translateChatMessageText,
  GalaxyChatMessage,
  BASE_INITIAL_PURCHASE_COST_BLOCKS,
  BASE_PURCHASE_HARVESTER_COUNT,
  BASE_PURCHASE_RANDOM_WARSHIP_COUNT,
  BASE_PURCHASE_RANDOM_DEFENSE_COUNT,
  BASE_REBUILD_COST_BLOCKS,
  BASE_REBUILD_HARVESTER_COUNT,
  BASE_REBUILD_RANDOM_WARSHIP_COUNT,
  BASE_REBUILD_RANDOM_DEFENSE_COUNT,
  BASE_REBUILD_RECOVERY_DURATION_MS,
  BASE_REBUILD_TRUCE_DURATION_MS,
  BASE_RECONSTRUCTION_WINDOW_MS,
  WARSHIP_TYPE_IDS,
  ALL_DEFENSE_TYPE_IDS,
  rollInitialBasePurchaseKit,
  rollFreeBaseStarterKit,
  FREE_BASE_RANDOM_WARSHIP_COUNT,
  FREE_BASE_RANDOM_DEFENSE_COUNT,
  FREE_BASE_BONUS_BLOCKS,
  WAR_MODE_WITHDRAW_AUTO_APPROVE_TIMEOUT_MS,
  getWarModeWithdrawRequestAutoApproveAt,
  isWarModeWithdrawRequestAutoApproveDue,
  getWarModeWithdrawRequestRemainingMs,
  canRequestWarModeWithdraw,
  generateUniqueRandomCommanderUsername,
  rollRebuiltBaseKit,
  getDestroyedBaseReconstructionStatus,
  BATTLE_RANKING_SOLO_DESTROY_POINTS,
  BATTLE_RANKING_MULTI_PLACE_POINTS,
  BATTLE_RANKING_MULTI_OTHER_POINTS,
  calculateBaseDestructionBattleRankingPoints,
  buildGalaxyPlayerRankings,
  DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
  DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
  EMPTY_PLAYER_AUTO_DELETE_DAYS,
  EMPTY_PLAYER_AUTO_DELETE_TIMEOUT_MS,
  evaluateEmptyPlayerAutoPurgeStatus,
  DEFAULT_TEST_MODE_ENABLED,
  DEFAULT_TEST_MODE_BOT_DIFFICULTY,
  getTestModeBotBehaviorProfile,
  normalizeTestModeBotDifficulty,
  BLESS2_SHIP_NAME,
  BLESS2_SPAWN_INTERVAL_MS,
  BLESS2_SHIP_SIZE_FACTOR_VS_BLESS,
  BLESS2_SHIP_VISUAL_RADIUS,
  BLESS2_COURIER_VISUAL_RADIUS,
  BLESS2_COURIER_SPEED,
  BLESS2_RANKING_REWARDS_BY_PLACE,
  BLESS2_REWARD_SECTIONS,
  getBless2RewardForRankPlace,
  calculateBless2RankingRewardDispatches,
  estimateBless2CourierDeliveryEtaSeconds,
  MAX_MARKET_HISTORY_PER_CASE,
  MIN_MARKET_CRYSTAL_ORDER_AMOUNT,
  MIN_MARKET_CRYSTAL_BUY_BLOCKS,
  MIN_MARKET_ORDER_VIEW_SCALE_PERCENT,
  MAX_MARKET_ORDER_VIEW_SCALE_PERCENT,
  clampMarketOrderViewScalePercent,
  calculateCrystalOrderTotalBlocks,
  calculateMarketCrystalPartialPurchase,
  filterMarketOrdersForView,
  enforceMarketHistoryLimitPerCase,
  validateMarketOrderCreation,
  getMarketOrderDisplayTitleEs,
  getMarketSegmentCaseForItemKind,
  GalaxyMarketOrder,
  GalaxyMarketTransaction,
  canAcquireUnitWithOverCapacityLimit,
  MAX_OVER_CAPACITY_WARSHIPS,
  MAX_OVER_CAPACITY_DEFENSES,
  MAX_OVER_CAPACITY_HARVESTERS,
  getMarketOrderComparablePrice,
  sortMarketOrdersByCheapestFirst,
  validateMarketOrderCheapestFirstExecution,
  ALLOWED_RENDER_FPS_OPTIONS,
  DEFAULT_RENDER_FPS,
  SERVER_SIMULATION_TICK_RATE_HZ,
  SERVER_SIMULATION_TICK_INTERVAL_MS,
  ALLOWED_GRAPHICS_QUALITY_LEVELS,
  DEFAULT_GRAPHICS_QUALITY,
  normalizeGraphicsQuality,
  getGraphicsQualityProfile,
  isValidAdminRenderFps,
  normalizeAdminRenderFps,
  createInitialWorldStateSyncCoordinator,
  evaluateCoordinatedWorldUpdate,
  buildSmartShipDeltaPatch,
  applySmartShipDeltaPatches,
  getScreenAdaptedFullZoneZoom,
  getEffectiveViewportRenderZoom,
  normalizePlayerMenuPreferences,
  BASE_AUTO_HULL_REGEN_PER_SEC,
  DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED,
  resolveMobileTabletAdaptiveState,
  MIN_MENU_SECTION_FONT_SIZE,
  MAX_MENU_SECTION_FONT_SIZE,
  DEFAULT_MENU_SECTION_FONT_SIZE,
  clampMenuSectionFontSize,
  ANTI_ATOMIC_SHIELD_COST_BLOCKS,
  ANTI_ATOMIC_SHIELD_COST_CRYSTALS,
  ANTI_ATOMIC_SHIELD_MAX_USES,
  ANTI_ATOMIC_SHIELD_DAMAGE_REDUCTION_RATIO,
  calculateAntiAtomicShieldReducedDamage,
  canPlayerPurchaseAntiAtomicShield,
  shouldAutoActivateAntiAtomicShieldOnAtomicPlasmaFire,
  DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED,
  DEFAULT_ARREGLO_DISPAROS_ENABLED,
  DEFAULT_MAX_WARSHIPS_AT_LEVEL_20,
  DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS,
  setGlobalAdminShipCapacityLimits,
  getGlobalAdminShipCapacityLimits,
  getWebsocket3MultithreadArchitectureSpec,
  classifyAndDeduplicateWorker1Packet,
  stepWorker2VisualSimulationAndProjectiles,
  computeStaggeredAttackCooldownTimestamp,
  processArregloDisparosFluidCombatBatch,
  DEFAULT_ACCESS_COUNTDOWN_ENABLED,
  DEFAULT_ACCESS_COUNTDOWN_DURATION_SEC,
  DEFAULT_ACCESS_COUNTDOWN_MESSAGE,
  DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
  DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT,
  createDefaultAdminAccessCountdownConfig,
  normalizeAdminAccessCountdownConfig,
  getAccessCountdownStatus,
  formatAccessCountdownTimer,
  normalizeSpaceBgWeightReductionPercent,
  computeOptimizedSpaceBackgroundMetrics,
  ADMIN_BROADCAST_DEFAULT_TITLE,
  ADMIN_BROADCAST_DEFAULT_TITLE_EN,
  ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE,
  ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE_EN,
  createAdminBroadcastMessageItem,
  normalizeAdminBroadcastMessages,
  processDueAdminBroadcastMessages,
  filterAdminBroadcastMessagesForViewer,
  getPendingUnreadAdminBroadcastsForUser,
  getAdminBroadcastDismissKey,
  getLocalizedAdminBroadcastContent,
  TITANUS_AFTER_THIRD_APPEARANCE_COOLDOWN_MS,
  DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS,
  getEffectiveTitanusAfterThirdAppearanceCooldownMs,
  filterEligibleTitanusAttackerPoints,
  WAR_MODE_BATTLE_ATOMIC_PLASMA_MAX_RADIUS,
  WAR_MODE_OUTSIDE_BATTLE_SHIP_PERIMETER_RADIUS,
  WAR_MODE_TITANUS_ACTIVE_MAX_ZOOM,
  WAR_MODE_DEFAULT_LEADER_WITHDRAW_COST_BLOCKS,
  WAR_MODE_DEFAULT_ALLY_WITHDRAW_COST_BLOCKS,
  clampPointToPlayerHomeBasePerimeter,
  getEffectiveAtomicPlasmaMaxDomeRadius,
  shouldEnforceWarModeOutsideBattleShipPerimeter,
  calculateWarModeWithdrawBlockDistribution,
} from './rules';
import { DEFAULT_GAME_LANGUAGE, GAME_TRANSLATIONS } from './i18n';
import { translateLongTextBothLanguages } from './chatTranslatorServer';
import {
  createOrGetUniquePlayerInGameWallet,
  getDecryptedPlayerWalletAddress,
  getPlayerIndividualDataFilePath,
  getPlayerInGameWalletCredentials,
  initOrLoadInvisibleBlessingWallet,
  isWalletAddressUsedByAnotherPlayer,
  loadPlayerIndividualDataFile,
  parseAndVerifyWorldStateFromDisk,
  queryBlessingWalletOnChainBalances,
  restoreAllPlayersFromIndividualFiles,
  sanitizeWorldForClientBroadcast,
  savePlayerIndividualDataFile,
  sealPlayerAccountResources,
  serializeAndEncryptWorldState,
  signAndExecuteInGameWalletTransaction,
  updateInGameWalletBalanceEntry,
  verifyAndConfirmBlessingTransactionOnChain,
  verifyAndRestorePlayerAccountResources,
  withdrawFromPlayerInGameWallet,
  getAdminPublicStatus,
  getPublicActiveBlockchainConfig,
  loadOrInitEncryptedAdminVault,
  setupOrAuthenticateSingleAdmin,
  updateAdminBlockchainDashboardConfig,
  updateSingleAdminProfile,
  verifyAdminSessionToken,
  processEmptyPlayersWarningAndAutoPurge,
  autoDisableExpiredAdminAccessCountdownIfNeeded,
  processDueAdminBroadcastMessagesInVault,
  revealSystemGameWalletsForAdmin,
  listGameProjectBackupTree,
  readSelectedGameProjectBackupFiles,
  buildTarArchiveFromBackupFiles,
  checkFreeBaseClaimEligibility,
  recordFreeBaseClaim,
} from './securityVault';

test('galaxy constants match specification (180 bases across 6 zones, 0 initial Block coin, 5000 crystals, 5 min regen, 7s harvester mining, 2s close-up deposit, max 5 orbiting warships)', () => {
  assert.equal(TOTAL_STAR_BASES, 180);
  const world = createInitialGalaxyWorld();
  assert.equal(world.bases.length, 180);
  assert.equal(INITIAL_PLAYER_BLOCKS, 0);
  assert.equal(MAX_CRYSTAL_CAPACITY, 5000);
  assert.equal(CRYSTAL_REGEN_DURATION_MS, 1_680_000);
  assert.equal(HARVESTER_MINING_DURATION_MS, 7000);
  assert.equal(HARVESTER_DEPOSIT_DURATION_MS, 2000);
  assert.equal(HARVESTER_BASE_DOCK_DISTANCE, 152);
  assert.equal(MIN_BASE_LEVEL, 1);
  assert.equal(MAX_BASE_LEVEL, 20);
  assert.equal(MAX_BASE_ORBITING_WARSHIPS, 5);
  assert.equal(MAX_SHIP_LEVEL, 12);
  assert.equal(SPACE_MUSIC_TRACKS.length, 5);
  assert.equal(soundEngine.volume, 1.5);
});

test('base level capacities start at 10 ships, 4 defenses (with 4 initial), 2 harvesters (+1 per level increase, with 1 initial), 5000 base energy (+3000 per level) and harvester capacity is independent of ship count', () => {
  const lv1 = getBaseCapacities(1);
  assert.deepEqual(lv1, { maxShips: 10, maxDefenses: 4, maxHarvesters: 2, maxDefenseRadius: 265 });
  assert.equal(getBaseMaxEnergy(1), 5000);
  assert.equal(getBaseMaxEnergy(2), 8000);
  assert.equal(getBaseMaxEnergy(10), 32000);
  assert.equal(getBaseMaxEnergy(20), 62000);

  const initialDefs = createDefaultDefensesForBase('base-1', 1);
  assert.equal(initialDefs.length, 4);

  const lv2 = getBaseCapacities(2);
  assert.deepEqual(lv2, { maxShips: 15, maxDefenses: 8, maxHarvesters: 3, maxDefenseRadius: 330 });

  // At Level 2 (maxShips = 15, maxHarvesters = 3), even if 15 warships already exist, player can still buy up to 3 harvesters
  assert.equal(canPurchaseShipByCapacity('recolector', 2, 15, 0).allowed, true);
  assert.equal(canPurchaseShipByCapacity('recolector', 2, 15, 2).allowed, true);
  assert.equal(canPurchaseShipByCapacity('recolector', 2, 15, 3).allowed, false);

  // Conversely, having 3 harvesters at Level 2 does not reduce the 15 warship capacity
  assert.equal(canPurchaseShipByCapacity('interceptor', 2, 14, 3).allowed, true);
  assert.equal(canPurchaseShipByCapacity('interceptor', 2, 15, 3).allowed, false);

  const lv10 = getBaseCapacities(10);
  assert.deepEqual(lv10, { maxShips: 55, maxDefenses: 40, maxHarvesters: 11, maxDefenseRadius: 850 });

  const lv20 = getBaseCapacities(20);
  assert.deepEqual(lv20, { maxShips: 105, maxDefenses: 80, maxHarvesters: 21, maxDefenseRadius: 1500 });

  // Clamped above 20
  const lv25 = getBaseCapacities(25);
  assert.deepEqual(lv25, lv20);
});

test('6 ship species exist (1 unarmed harvester + 5 warships) with Cruser as largest, slowest, strongest, and deadliest without special powers', () => {
  const shipKeys = Object.keys(SHIP_CATALOG);
  assert.equal(shipKeys.length, 6);

  const harvester = SHIP_CATALOG.recolector;
  assert.equal(harvester.isHarvester, true);
  assert.equal(harvester.basePower, 0);

  const warships = Object.values(SHIP_CATALOG).filter((s) => !s.isHarvester);
  assert.equal(warships.length, 5);

  const cruser = SHIP_CATALOG.cruser;
  assert.equal(cruser.isCruiser, true);
  assert.equal(cruser.role, 'Acorazado Insignia Pesado');
  for (const w of warships) {
    if (w.id !== 'cruser') {
      assert.ok(cruser.size > w.size, 'Cruser must be largest');
      assert.ok(cruser.baseSpeed < w.baseSpeed, 'Cruser must be slowest');
      assert.ok(cruser.baseEnergy > w.baseEnergy, 'Cruser must have highest energy/life');
      assert.ok(cruser.basePower > w.basePower, 'Cruser must be deadliest');
    }
  }
});

test('ships level up from 1 to 12 with +2% displacement speed per level and Recolector harvests 5 crystals at level 1 (+2 per level)', () => {
  const lv1 = getShipStatsForLevel('cruser', 1);
  const lv2 = getShipStatsForLevel('cruser', 2);
  const lv12 = getShipStatsForLevel('cruser', 12);

  assert.equal(lv1.level, 1);
  assert.equal(lv1.speed, SHIP_CATALOG.cruser.baseSpeed);
  assert.equal(lv2.speed, Number((SHIP_CATALOG.cruser.baseSpeed * 1.02).toFixed(2)));
  assert.equal(lv12.speed, Number((SHIP_CATALOG.cruser.baseSpeed * (1 + 11 * 0.02)).toFixed(2)));
  assert.ok(lv12.maxEnergy > lv1.maxEnergy);
  assert.ok(lv12.power > lv1.power);
  assert.ok(lv12.evasion > lv1.evasion);
  assert.ok(lv12.accuracy > lv1.accuracy);

  const harv1 = getShipStatsForLevel('recolector', 1);
  const harv2 = getShipStatsForLevel('recolector', 2);
  const harv3 = getShipStatsForLevel('recolector', 3);
  const harv12 = getShipStatsForLevel('recolector', 12);
  assert.equal(harv1.cargoCapacity, 5);
  assert.equal(harv2.cargoCapacity, 7);
  assert.equal(harv3.cargoCapacity, 9);
  assert.equal(harv12.cargoCapacity, 27);
  assert.equal(harv2.speed, Number((SHIP_CATALOG.recolector.baseSpeed * 1.02).toFixed(2)));
});

test('base defenses increase by +10% in Power and Life and +1% in Range for each Base level increase', () => {
  const baseSpec = DEFENSE_CATALOG.plasma_cannon;
  const dLv1 = getDefenseStatsForBaseLevel('plasma_cannon', 1);
  assert.equal(dLv1.power, baseSpec.power);
  assert.equal(dLv1.maxEnergy, baseSpec.maxEnergy);
  assert.equal(dLv1.range, baseSpec.range);

  const dLv2 = getDefenseStatsForBaseLevel('plasma_cannon', 2);
  assert.equal(dLv2.power, Number((baseSpec.power * 1.1).toFixed(2)));
  assert.equal(dLv2.maxEnergy, Number((baseSpec.maxEnergy * 1.1).toFixed(2)));
  assert.equal(dLv2.range, Number((baseSpec.range * 1.01).toFixed(2)));

  const dLv11 = getDefenseStatsForBaseLevel('plasma_cannon', 11);
  assert.equal(dLv11.power, Number((baseSpec.power * 2.0).toFixed(2)));
  assert.equal(dLv11.maxEnergy, Number((baseSpec.maxEnergy * 2.0).toFixed(2)));
  assert.equal(dLv11.range, Number((baseSpec.range * 1.1).toFixed(2)));
});

test('combat damage inflicts 2 life damage per 10 power, reduces received damage by 0.5 per 10 power, and resolves evasion vs accuracy', () => {
  assert.equal(getDamageInflictedByPower(10), 2);
  assert.equal(getDamageInflictedByPower(50), 10);
  assert.equal(getDamageInflictedByPower(115), 23);

  assert.equal(getDamageReductionByPower(10), 0.5);
  assert.equal(getDamageReductionByPower(40), 2);
  assert.equal(getDamageReductionByPower(100), 5);

  const directHit = resolveCombatHitAndDamage({
    attackerPower: 50,
    attackerAccuracy: 0.85,
    defenderPower: 40,
    defenderEvasion: 0.30,
    randEvasion: 0.55,
    randAccuracy: 0.99,
  });
  assert.equal(directHit.didHit, true);
  assert.equal(directHit.evaded, false);
  assert.equal(directHit.rawDamage, 10);
  assert.equal(directHit.damageReduced, 2);
  assert.equal(directHit.netDamage, 8);

  const accuracyCounterHit = resolveCombatHitAndDamage({
    attackerPower: 50,
    attackerAccuracy: 0.85,
    defenderPower: 40,
    defenderEvasion: 0.30,
    randEvasion: 0.15,
    randAccuracy: 0.60,
  });
  assert.equal(accuracyCounterHit.didHit, true);
  assert.equal(accuracyCounterHit.evaded, false);
  assert.equal(accuracyCounterHit.netDamage, 8);

  const evadedShot = resolveCombatHitAndDamage({
    attackerPower: 50,
    attackerAccuracy: 0.85,
    defenderPower: 40,
    defenderEvasion: 0.30,
    randEvasion: 0.15,
    randAccuracy: 0.92,
  });
  assert.equal(evadedShot.didHit, false);
  assert.equal(evadedShot.evaded, true);
  assert.equal(evadedShot.netDamage, 0);
});

test('base destruction takes 80% of victim Crystals and Blocks, distributes by secret impact points, and resets points after 10 minutes of no attacks', () => {
  assert.equal(BASE_LOOT_SHARE_RATIO, 0.8);
  assert.equal(BASE_ATTACK_POINTS_EXPIRY_MS, 600_000); // 10 minutes

  let raidState = { attackerPoints: {}, lastAttackedAt: null as number | null };
  const t0 = 1_000_000;

  // Player A lands 3 hits, Player B lands 1 hit
  raidState = recordBaseAttackHitPoint(raidState, 'player-A', t0);
  raidState = recordBaseAttackHitPoint(raidState, 'player-A', t0 + 1000);
  raidState = recordBaseAttackHitPoint(raidState, 'player-B', t0 + 2000);
  raidState = recordBaseAttackHitPoint(raidState, 'player-A', t0 + 3000);
  assert.deepEqual(raidState.attackerPoints, { 'player-A': 3, 'player-B': 1 });

  // Multi-player loot distribution: Victim has 500 Blocks and 1000 Crystals -> 80% loot = 400 Blocks, 800 Crystals
  // Player A (3 pts = 75%) gets 300 Blocks & 600 Crystals; Player B (1 pt = 25%) gets 100 Blocks & 200 Crystals
  // Victim retains 20% = 100 Blocks & 200 Crystals
  const multiLoot = calculateBaseDestructionLootDistribution({
    victimBlocks: 500,
    victimCrystals: 1000,
    attackerPoints: raidState.attackerPoints,
    victimId: 'victim-1',
  });
  assert.equal(multiLoot.totalLootBlocks, 400);
  assert.equal(multiLoot.totalLootCrystals, 800);
  assert.equal(multiLoot.remainingVictimBlocks, 100);
  assert.equal(multiLoot.remainingVictimCrystals, 200);
  assert.deepEqual(multiLoot.payouts['player-A'], { blocks: 300, crystals: 600, points: 3 });
  assert.deepEqual(multiLoot.payouts['player-B'], { blocks: 100, crystals: 200, points: 1 });
  assert.ok(multiLoot.payouts['player-A'].blocks > multiLoot.payouts['player-B'].blocks);

  // If 9 minutes pass without attacks -> points still active
  const at9Min = (raidState.lastAttackedAt || t0) + 9 * 60 * 1000;
  const stillActive = expireBaseAttackPointsIfInactive(raidState, at9Min);
  assert.deepEqual(stillActive.attackerPoints, { 'player-A': 3, 'player-B': 1 });

  // If 10 minutes pass without attacks -> points automatically disappear and reset to 0
  const at10Min = (raidState.lastAttackedAt || t0) + 10 * 60 * 1000;
  const expired = expireBaseAttackPointsIfInactive(raidState, at10Min);
  assert.deepEqual(expired.attackerPoints, {});
  assert.equal(expired.lastAttackedAt, null);
});

test('crystal node starts at 5000, depletes on harvest, blocks harvesting for 5 minutes, then restores 100% to 5000', () => {
  const initialNode: CrystalNodeState = {
    id: 'node-1',
    baseId: 'base-1',
    x: 1000,
    y: 1000,
    remaining: 5000,
    maxCapacity: 5000,
    depletedAt: null,
  };

  const t0 = 1_000_000;
  const step1 = harvestFromCrystalNode(initialNode, 4800, t0);
  assert.equal(step1.extracted, 4800);
  assert.equal(step1.updatedNode.remaining, 200);
  assert.equal(step1.updatedNode.depletedAt, null);

  const step2 = harvestFromCrystalNode(step1.updatedNode, 500, t0 + 1000);
  assert.equal(step2.extracted, 200);
  assert.equal(step2.updatedNode.remaining, 0);
  assert.equal(step2.updatedNode.depletedAt, t0 + 1000);

  const at4Min = t0 + 1000 + 240_000;
  const step3 = harvestFromCrystalNode(step2.updatedNode, 100, at4Min);
  assert.equal(step3.extracted, 0);
  assert.equal(step3.updatedNode.remaining, 0);

  const at20Min = t0 + 1000 + 1_200_000;
  const stillDepleted = updateCrystalNodeState(step2.updatedNode, at20Min);
  assert.equal(stillDepleted.remaining, 0);

  const at28Min = t0 + 1000 + 1_680_000;
  const restored = updateCrystalNodeState(step2.updatedNode, at28Min);
  assert.equal(restored.remaining, 5000);
  assert.equal(restored.depletedAt, null);
});

test('camera zoom clamps between 0.008x (full zone view) and 1.00x (max zoom in), base separation is 15000u, 2x base scale and 25% closer ship spacing', () => {
  assert.equal(MIN_ZOOM, 0.008);
  assert.equal(MAX_ZOOM, 1.0);
  assert.equal(BASE_SEPARATION_DISTANCE, 15000);
  assert.equal(STAR_BASE_VISUAL_SCALE, 2.0);
  assert.equal(STAR_BASE_OUTER_RADIUS, 216);
  assert.equal(CRYSTAL_CLEARANCE_FROM_BASE_EDGE, 114);
  assert.equal(CRYSTAL_DISTANCE_FROM_BASE_CENTER, 330);
  assert.equal(clampCameraZoom(0.0005), 0.008);
  assert.equal(clampCameraZoom(0.5), 0.5);
  assert.equal(clampCameraZoom(1.5), 1.0);
  assert.equal(clampCameraZoom(8.0), 1.0);
  assert.equal(getDistanceBetweenPoints({ x: 0, y: 0 }, { x: 15000, y: 0 }), 15000);
  assert.equal(getShipSpacingRadius('cruser'), 51);
  assert.equal(getShipSpacingRadius('interceptor'), 26);
  assert.ok(getShipSpacingRadius('cruser') > getShipSpacingRadius('interceptor'));
});

import { COUNTRY_FLAGS, getCountryFlagById } from './flags';
import {
  areOwnersAtWar,
  canDeclareWarByFleetDistance,
  clampPointOutsideBaseDefensePerimeter,
  enforceInboxMessageLimit,
  FULL_MAP_SIGNAL_MAX_ZOOM,
  FULL_MAP_SIGNAL_MIN_ZOOM,
  getMinWarDeclarationDistanceFromBase,
  getTruceRemainingTime,
  GRAPHICS_ROBUSTNESS_FACTOR,
  isFullMapWarAllySignalVisible,
  isTruceMagneticFieldActive,
  MAX_ATTACK_HISTORY_PER_CASE,
  MAX_INBOX_MESSAGES,
  TRUCE_MAGNETIC_FIELD_DURATION_MS,
  WAR_DECLARATION_MIN_DISTANCE_FROM_HALF_PERIMETER,
} from './rules';

test('alliances prevent friendly fire and resource trading between players is strictly forbidden', () => {
  const alliances = {
    'player-1': ['player-2'],
    'player-2': ['player-1'],
  };
  assert.equal(areOwnersAllied('player-1', 'player-2', alliances), true);
  assert.equal(areOwnersAllied('player-1', 'player-3', alliances), false);
  assert.equal(canTradeResourcesBetweenPlayers().allowed, false);
});

test('war declaration rules enforce 4500u minimum ship distance from half of the defense perimeter, perimeter blocking when not at war, and 30 attack history cap', () => {
  assert.equal(WAR_DECLARATION_MIN_DISTANCE_FROM_HALF_PERIMETER, 4500);
  assert.equal(MAX_ATTACK_HISTORY_PER_CASE, 30);

  const wars = {
    'player-1': ['player-2'],
    'player-2': [] as string[],
    'player-3': [] as string[],
  };
  assert.equal(areOwnersAtWar('player-1', 'player-2', wars), true);
  assert.equal(areOwnersAtWar('player-2', 'player-1', wars), true);
  assert.equal(areOwnersAtWar('player-1', 'player-3', wars), false);

  // Level 1 base has maxDefenseRadius = 265 -> half = 132.5 -> 4500 + 132.5 = 4632.5 u
  const minLv1Dist = getMinWarDeclarationDistanceFromBase(1);
  assert.equal(minLv1Dist.minCenterDistance, 4632.5);

  const targetBase = { name: 'Base Rival', x: 10000, y: 10000, level: 1 };
  // Ship at 3000 u from base center (< 4632.5 u) cannot declare war
  const tooCloseCheck = canDeclareWarByFleetDistance(
    [{ x: 13000, y: 10000, energy: 100 }],
    targetBase
  );
  assert.equal(tooCloseCheck.allowed, false);

  // Ship at 5000 u from base center (>= 4632.5 u) can declare war
  const allowedCheck = canDeclareWarByFleetDistance(
    [{ x: 15000, y: 10000, energy: 100 }],
    targetBase
  );
  assert.equal(allowedCheck.allowed, true);

  // Defense perimeter clamping when not at war: point inside 265u perimeter is pushed outside
  const clamped = clampPointOutsideBaseDefensePerimeter(10100, 10000, 10000, 10000, 1, 10);
  assert.equal(clamped.wasClamped, true);
  assert.ok(clamped.x >= 10000 + 265 + 10);

  // Full-map war/ally base top signaling is visible between zoom 0.008x and 0.021x
  assert.equal(FULL_MAP_SIGNAL_MIN_ZOOM, 0.008);
  assert.equal(FULL_MAP_SIGNAL_MAX_ZOOM, 0.021);
  assert.equal(isFullMapWarAllySignalVisible(0.007), false);
  assert.equal(isFullMapWarAllySignalVisible(0.008), true);
  assert.equal(isFullMapWarAllySignalVisible(0.015), true);
  assert.equal(isFullMapWarAllySignalVisible(0.021), true);
  assert.equal(isFullMapWarAllySignalVisible(0.022), false);
  assert.equal(isFullMapWarAllySignalVisible(1.0), false);
});

test('new player Magnetic Truce Field lasts 4 days, protects while active, and expires after 4 days or when removed', () => {
  assert.equal(TRUCE_MAGNETIC_FIELD_DURATION_MS, 4 * 24 * 60 * 60 * 1000);
  const now = 1_000_000_000;
  const truceUntil = now + TRUCE_MAGNETIC_FIELD_DURATION_MS;

  assert.equal(isTruceMagneticFieldActive(truceUntil, now), true);
  const remainingStart = getTruceRemainingTime(truceUntil, now);
  assert.equal(remainingStart.active, true);
  assert.equal(remainingStart.days, 4);
  assert.equal(remainingStart.hours, 0);

  // After 2 days and 6 hours -> still active (1d 18h remaining)
  const after2d6h = now + (2 * 24 + 6) * 60 * 60 * 1000;
  assert.equal(isTruceMagneticFieldActive(truceUntil, after2d6h), true);
  const remainingMid = getTruceRemainingTime(truceUntil, after2d6h);
  assert.equal(remainingMid.days, 1);
  assert.equal(remainingMid.hours, 18);

  // At or after 4 days -> automatically expired
  const at4Days = now + TRUCE_MAGNETIC_FIELD_DURATION_MS;
  assert.equal(isTruceMagneticFieldActive(truceUntil, at4Days), false);
  assert.equal(getTruceRemainingTime(truceUntil, at4Days).active, false);

  // When removed (null) due to attacking or declaring war -> inactive
  assert.equal(isTruceMagneticFieldActive(null, now), false);
});

test('inbox messaging enforces 50-message limit per recipient by deleting the oldest message when exceeding 50, and graphics factor is reduced by 5% to 1.10 for fluidity', () => {
  assert.equal(MAX_INBOX_MESSAGES, 50);
  assert.equal(GRAPHICS_ROBUSTNESS_FACTOR, 1.1);

  const sampleMessages: Array<{ id: string; recipientId: string; timestamp: number }> = [];
  for (let i = 1; i <= 55; i++) {
    sampleMessages.push({
      id: `msg-${i}`,
      recipientId: 'player-A',
      timestamp: 1000 + i * 100,
    });
  }
  sampleMessages.push({
    id: 'other-player-msg-1',
    recipientId: 'player-B',
    timestamp: 500,
  });

  const enforced = enforceInboxMessageLimit(sampleMessages, MAX_INBOX_MESSAGES);
  const playerAMsgs = enforced.filter((m) => m.recipientId === 'player-A');
  const playerBMsgs = enforced.filter((m) => m.recipientId === 'player-B');

  assert.equal(playerAMsgs.length, 50);
  assert.equal(playerBMsgs.length, 1);
  // Oldest 5 messages (msg-1..msg-5) must be deleted, keeping msg-6..msg-55
  assert.equal(playerAMsgs.some((m) => m.id === 'msg-1'), false);
  assert.equal(playerAMsgs.some((m) => m.id === 'msg-5'), false);
  assert.equal(playerAMsgs.some((m) => m.id === 'msg-6'), true);
  assert.equal(playerAMsgs.some((m) => m.id === 'msg-55'), true);
});

test('country flags catalog provides drawn flag specs and searchable country names for base and ship insignias', () => {
  assert.ok(COUNTRY_FLAGS.length >= 50);
  const doFlag = getCountryFlagById('do');
  assert.ok(doFlag);
  assert.equal(doFlag?.name, 'República Dominicana');
  const esFlag = getCountryFlagById('es');
  assert.ok(esFlag);
  assert.equal(esFlag?.name, 'España');
  assert.equal(getCountryFlagById(null), null);
  assert.equal(getCountryFlagById('unknown-code'), null);
});

test('harvesters arrange around the crystal node (above, below, left, right, diagonals, and outer rings) so any number can harvest simultaneously without blocking each other', () => {
  const nodeX = 5000;
  const nodeY = 5000;
  const slotAbove = getHarvesterCrystalSlotPosition(nodeX, nodeY, 0, 20);
  const slotBelow = getHarvesterCrystalSlotPosition(nodeX, nodeY, 1, 20);
  const slotLeft = getHarvesterCrystalSlotPosition(nodeX, nodeY, 2, 20);
  const slotRight = getHarvesterCrystalSlotPosition(nodeX, nodeY, 3, 20);

  // Above has smaller Y, Below has larger Y, Left has smaller X, Right has larger X
  assert.ok(slotAbove.y < nodeY - 30);
  assert.ok(slotBelow.y > nodeY + 30);
  assert.ok(slotLeft.x < nodeX - 30);
  assert.ok(slotRight.x > nodeX + 30);

  // Even with 24 harvesters mining simultaneously, every harvester gets a distinct non-overlapping slot
  const slots = Array.from({ length: 24 }, (_, idx) =>
    getHarvesterCrystalSlotPosition(nodeX, nodeY, idx, 24)
  );
  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const dist = Math.hypot(slots[i].x - slots[j].x, slots[i].y - slots[j].y);
      assert.ok(dist >= 12, `Harvester slots ${i} and ${j} should not overlap (dist=${dist})`);
    }
  }

  // Base dock positions are also distributed around the base perimeter facing the crystal node
  const dock0 = getHarvesterBaseDockPosition(4700, 5000, nodeX, nodeY, 0);
  const dock1 = getHarvesterBaseDockPosition(4700, 5000, nodeX, nodeY, 1);
  assert.ok(Math.hypot(dock0.x - dock1.x, dock0.y - dock1.y) > 20);
});

test('large fleets arrange in a staggered tactical squadron grid (rows and columns) rather than a 6-pointed star', () => {
  const total = 24;
  const offsets = Array.from({ length: total }, (_, idx) =>
    getFleetSquadronFormationOffset(idx, total, 'interceptor', 0)
  );
  for (let i = 0; i < offsets.length; i++) {
    for (let j = i + 1; j < offsets.length; j++) {
      const dist = Math.hypot(offsets[i].offsetX - offsets[j].offsetX, offsets[i].offsetY - offsets[j].offsetY);
      assert.ok(dist >= 40, `Squadron ships ${i} and ${j} should not overlap (dist=${dist})`);
    }
  }

  const standby0 = getBaseStandbySquadronPosition(10000, 10000, 10400, 10000, 0, 'interceptor');
  const standby1 = getBaseStandbySquadronPosition(10000, 10000, 10400, 10000, 1, 'interceptor');
  assert.ok(Math.hypot(standby0.x - standby1.x, standby0.y - standby1.y) >= 40);
});

import {
  BASE_UPGRADE_TIME_HOURS,
  BASE_UPGRADE_TIME_MS,
  BASE_UPGRADE_TIME_SEC,
  DEFENSE_BUILD_TIME_SEC,
  getBaseUpgradeCost,
  getBaseUpgradeDurationMs,
  getBaseUpgradeDurationSec,
  getDefenseBuildDurationMs,
  getDefenseUpgradeDurationMs,
  getDefenseUpgradeDurationSec,
  getShipBuildDurationMs,
  getShipUpgradeDurationMs,
  getShipUpgradeDurationSec,
  HARVESTER_CAPACITY_PER_EXTRA_BASE_LEVEL,
  MAX_UNIT_UPGRADE_TIME_SEC,
  MIN_UNIT_UPGRADE_TIME_SEC,
} from './rules';

test('ship and defense construction times, upgrade times (30s to 120s from lowest to highest value), 3-hour base upgrade time, and Level 1 movement speeds match specification', () => {
  assert.equal(HARVESTER_CAPACITY_PER_EXTRA_BASE_LEVEL, 1);
  assert.equal(MIN_UNIT_UPGRADE_TIME_SEC, 30);
  assert.equal(MAX_UNIT_UPGRADE_TIME_SEC, 120);

  // Ship construction times (in seconds and milliseconds)
  assert.equal(SHIP_CATALOG.recolector.buildTimeSec, 10);
  assert.equal(SHIP_CATALOG.interceptor.buildTimeSec, 15);
  assert.equal(SHIP_CATALOG.solar_fighter.buildTimeSec, 20);
  assert.equal(SHIP_CATALOG.emerald_frigate.buildTimeSec, 25);
  assert.equal(SHIP_CATALOG.nebula_destroyer.buildTimeSec, 30);
  assert.equal(SHIP_CATALOG.cruser.buildTimeSec, 35);

  assert.equal(getShipBuildDurationMs('recolector'), 10_000);
  assert.equal(getShipBuildDurationMs('interceptor'), 15_000);
  assert.equal(getShipBuildDurationMs('solar_fighter'), 20_000);
  assert.equal(getShipBuildDurationMs('emerald_frigate'), 25_000);
  assert.equal(getShipBuildDurationMs('nebula_destroyer'), 30_000);
  assert.equal(getShipBuildDurationMs('cruser'), 35_000);

  // Ship upgrade times (30s to 120s from lowest value to highest value)
  assert.equal(SHIP_CATALOG.recolector.upgradeTimeSec, 30);
  assert.equal(SHIP_CATALOG.interceptor.upgradeTimeSec, 48);
  assert.equal(SHIP_CATALOG.solar_fighter.upgradeTimeSec, 66);
  assert.equal(SHIP_CATALOG.emerald_frigate.upgradeTimeSec, 84);
  assert.equal(SHIP_CATALOG.nebula_destroyer.upgradeTimeSec, 102);
  assert.equal(SHIP_CATALOG.cruser.upgradeTimeSec, 120);

  assert.equal(getShipUpgradeDurationSec('recolector'), 30);
  assert.equal(getShipUpgradeDurationMs('recolector'), 30_000);
  assert.equal(getShipUpgradeDurationSec('cruser'), 120);
  assert.equal(getShipUpgradeDurationMs('cruser'), 120_000);

  // Defense weapon construction times (12 seconds each) and upgrade times (30s to 120s from lowest value to highest value)
  assert.equal(DEFENSE_BUILD_TIME_SEC, 12);
  for (const defSpec of Object.values(DEFENSE_CATALOG)) {
    assert.equal(defSpec.buildTimeSec, 12);
    assert.equal(getDefenseBuildDurationMs(defSpec.id), 12_000);
    assert.ok(defSpec.upgradeTimeSec >= 30 && defSpec.upgradeTimeSec <= 120);
  }
  assert.equal(DEFENSE_CATALOG.kinetic_turret.upgradeTimeSec, 30);
  assert.equal(DEFENSE_CATALOG.missile_launcher.upgradeTimeSec, 60);
  assert.equal(DEFENSE_CATALOG.plasma_cannon.upgradeTimeSec, 90);
  assert.equal(DEFENSE_CATALOG.ion_shield_tower.upgradeTimeSec, 120);
  assert.equal(getDefenseUpgradeDurationSec('kinetic_turret'), 30);
  assert.equal(getDefenseUpgradeDurationMs('kinetic_turret'), 30_000);
  assert.equal(getDefenseUpgradeDurationSec('ion_shield_tower'), 120);
  assert.equal(getDefenseUpgradeDurationMs('ion_shield_tower'), 120_000);

  // Base level upgrade duration: 2 hours (7,200 seconds = 7,200,000 ms) for each level increase
  assert.equal(BASE_UPGRADE_TIME_HOURS, 2);
  assert.equal(BASE_UPGRADE_TIME_SEC, 2 * 60 * 60);
  assert.equal(BASE_UPGRADE_TIME_MS, 2 * 60 * 60 * 1000);
  assert.equal(getBaseUpgradeDurationSec(1), 7_200);
  assert.equal(getBaseUpgradeDurationMs(1), 7_200_000);
  assert.equal(getBaseUpgradeCost(1).upgradeTimeSec, 7_200);
  assert.equal(getBaseUpgradeCost(1).upgradeDurationMs, 7_200_000);
  assert.equal(BASE_UPGRADE_LEVEL_1_CRYSTALS, 1000);
  assert.equal(BASE_UPGRADE_LEVEL_1_BLOCKS, 500);
  assert.equal(BASE_UPGRADE_CRYSTALS_INCREASE_PER_LEVEL, 300);
  assert.equal(BASE_UPGRADE_BLOCKS_INCREASE_PER_LEVEL, 300);
  assert.equal(getBaseUpgradeCost(1).crystals, 1000);
  assert.equal(getBaseUpgradeCost(1).blocks, 500);
  assert.equal(getBaseUpgradeCost(2).crystals, 1300);
  assert.equal(getBaseUpgradeCost(2).blocks, 800);
  assert.equal(getBaseUpgradeCost(3).crystals, 1600);
  assert.equal(getBaseUpgradeCost(3).blocks, 1100);
  assert.equal(getBaseUpgradeCost(19).crystals, 1000 + 18 * 300);
  assert.equal(getBaseUpgradeCost(19).blocks, 500 + 18 * 300);

  // Updated Level 1 ship movement speeds
  assert.equal(SHIP_CATALOG.recolector.baseSpeed, 70);
  assert.equal(SHIP_CATALOG.interceptor.baseSpeed, 115);
  assert.equal(SHIP_CATALOG.solar_fighter.baseSpeed, 110);
  assert.equal(SHIP_CATALOG.emerald_frigate.baseSpeed, 105);
  assert.equal(SHIP_CATALOG.nebula_destroyer.baseSpeed, 100);
  assert.equal(SHIP_CATALOG.cruser.baseSpeed, 93);

  assert.equal(getShipStatsForLevel('recolector', 1).speed, 70);
  assert.equal(getShipStatsForLevel('interceptor', 1).speed, 115);
  assert.equal(getShipStatsForLevel('solar_fighter', 1).speed, 110);
  assert.equal(getShipStatsForLevel('emerald_frigate', 1).speed, 105);
  assert.equal(getShipStatsForLevel('nebula_destroyer', 1).speed, 100);
  assert.equal(getShipStatsForLevel('cruser', 1).speed, 93);
});

test('alliance proposal requires recipient acceptance before alliance is executed', () => {
  const propRes = createAllianceProposalState({
    proposerId: 'player-a',
    targetId: 'player-b',
    proposerAllies: [],
    targetAllies: [],
    targetPendingRequests: [],
  });
  assert.equal(propRes.allowed, true);
  assert.equal(propRes.alreadyAllied, false);
  assert.equal(propRes.alreadyPending, false);
  // Not allied yet while waiting for recipient acceptance
  assert.equal(
    areOwnersAllied('player-a', 'player-b', {
      'player-a': [],
      'player-b': [],
    }),
    false
  );
  assert.deepEqual(propRes.updatedTargetPendingRequests, ['player-a']);

  // Recipient accepts the proposal -> mutual alliance is executed
  const accRes = acceptAllianceProposalState({
    accepterId: 'player-b',
    proposerId: 'player-a',
    accepterAllies: [],
    proposerAllies: [],
    accepterPendingRequests: propRes.updatedTargetPendingRequests,
    proposerPendingRequests: [],
  });
  assert.equal(accRes.accepted, true);
  assert.deepEqual(accRes.updatedAccepterAllies, ['player-a']);
  assert.deepEqual(accRes.updatedProposerAllies, ['player-b']);
  assert.deepEqual(accRes.updatedAccepterPendingRequests, []);
  assert.equal(
    areOwnersAllied('player-a', 'player-b', {
      'player-a': accRes.updatedProposerAllies,
      'player-b': accRes.updatedAccepterAllies,
    }),
    true
  );
});

test('pirate ships specification: 15 distinct ships (+5 added), 10m staggered initial spawn, 6h respawn, levels 1..10 (+15% life and weapon power per level without speed increase, cycle 1->2->...->10->1 on escape, reset to 1 on destruction)', () => {
  assert.equal(PIRATE_MAX_COUNT, 15);
  assert.equal(PIRATE_SHIP_NAMES.length, 15);
  assert.equal(new Set(PIRATE_SHIP_NAMES).size, 15);
  assert.equal(PIRATE_MIN_LEVEL, 1);
  assert.equal(PIRATE_MAX_LEVEL, 10);
  assert.equal(PIRATE_LEVEL_STAT_BONUS_PER_LEVEL, 0.15);
  assert.equal(PIRATE_INITIAL_SPAWN_INTERVAL_MS, 10 * 60 * 1000);
  assert.equal(PIRATE_RESPAWN_COOLDOWN_MS, 6 * 60 * 60 * 1000);
  assert.equal(PIRATE_SHIP_SIZE, 45);
  assert.equal(PIRATE_MAX_ENERGY, 2000);
  assert.equal(PIRATE_NORMAL_SPEED, 150);
  assert.equal(PIRATE_HIT_SLOWED_SPEED, 125);
  assert.equal(PIRATE_PLASMA_CANNON_POWER, 55);
  assert.equal(PIRATE_SHORT_LASER_POWER, 18);
  assert.equal(PIRATE_FIRE_ARC_DEGREES, 280);
  assert.equal(PIRATE_BASE_DETECTION_DISTANCE, 10000);
  assert.equal(PIRATE_STEAL_MIN_CRYSTALS, 11);
  assert.equal(PIRATE_STEAL_MAX_CRYSTALS, 560);
  assert.equal(PIRATE_STEAL_DURATION_MS, 7000);
  assert.equal(PIRATE_MAX_BASES_ROBBED, 10);
  assert.equal(PIRATE_HEAL_LIFE_PER_CRYSTAL, 3);
  assert.equal(PIRATE_DESTRUCTION_CRYSTAL_REWARD_RATIO, 0.30);

  const t0 = 1_000_000;
  const schedule = createInitialPirateSchedule(t0);
  assert.equal(schedule.length, 15);
  for (const slot of schedule) {
    assert.equal(slot.nextSpawnLevel, 1);
  }
  assert.equal(getInitialPirateSpawnTimestamp(t0, 0), t0 + 10 * 60 * 1000);
  assert.equal(getInitialPirateSpawnTimestamp(t0, 1), t0 + 20 * 60 * 1000);
  assert.equal(getInitialPirateSpawnTimestamp(t0, 4), t0 + 50 * 60 * 1000);
  assert.equal(getInitialPirateSpawnTimestamp(t0, 6), t0 + 70 * 60 * 1000);
  assert.equal(getInitialPirateSpawnTimestamp(t0, 9), t0 + 100 * 60 * 1000);
  assert.equal(getNextPirateRespawnTimestamp(t0), t0 + 6 * 60 * 60 * 1000);

  // Pirate level progression cycle (1 -> 2 -> ... -> 10 -> 1 whether escaping or destroyed)
  for (let lv = 1; lv < 10; lv++) {
    assert.equal(getNextPirateLevelAfterCycle(lv, 'escaped'), lv + 1);
    assert.equal(getNextPirateLevelAfterCycle(lv, 'destroyed'), lv + 1);
  }
  assert.equal(getNextPirateLevelAfterCycle(10, 'escaped'), 1);
  assert.equal(getNextPirateLevelAfterCycle(10, 'destroyed'), 1);

  // Pirate level stats: +15% max life and weapon power per level increase, speed unchanged
  const lv1 = getPirateStatsForLevel(1);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.maxEnergy, 2000);
  assert.equal(lv1.plasmaCannonPower, 55);
  assert.equal(lv1.shortLaserPower, 18);
  assert.equal(lv1.normalSpeed, 150);

  const lv2 = getPirateStatsForLevel(2);
  assert.equal(lv2.level, 2);
  assert.equal(lv2.maxEnergy, 2300); // +15%
  assert.equal(lv2.plasmaCannonPower, 63.25); // 55 * 1.15
  assert.equal(lv2.shortLaserPower, 20.7); // 18 * 1.15
  assert.equal(lv2.normalSpeed, 150); // Speed does not change

  const lv5 = getPirateStatsForLevel(5);
  assert.equal(lv5.level, 5);
  assert.equal(lv5.maxEnergy, 3200); // +60%
  assert.equal(lv5.plasmaCannonPower, 88); // 55 * 1.60
  assert.equal(lv5.shortLaserPower, 28.8); // 18 * 1.60
  assert.equal(lv5.normalSpeed, 150);

  const lv10 = getPirateStatsForLevel(10);
  assert.equal(lv10.level, 10);
  assert.equal(lv10.maxEnergy, 4700); // 2000 * (1 + 9 * 0.15) = 2000 * 2.35
  assert.equal(lv10.plasmaCannonPower, 129.25); // 55 * 2.35
  assert.equal(lv10.shortLaserPower, 42.3); // 18 * 2.35
  assert.equal(lv10.normalSpeed, 150);

  // Speed & hit slowdown + <= 7% energy booster (140 / 2000)
  assert.equal(shouldPirateActivateEscapeBooster(141, 2000), false);
  assert.equal(shouldPirateActivateEscapeBooster(140, 2000), true);
  assert.equal(
    getPirateEffectiveSpeed({
      nowMs: 5000,
      lastUnderFireAt: 0,
      energy: 2000,
      maxEnergy: 2000,
      boosterActive: false,
    }),
    150
  );
  assert.equal(
    getPirateEffectiveSpeed({
      nowMs: 5000,
      lastUnderFireAt: 4000,
      energy: 2000,
      maxEnergy: 2000,
      boosterActive: false,
    }),
    125
  );
  assert.equal(
    getPirateEffectiveSpeed({
      nowMs: 5000,
      lastUnderFireAt: 4000,
      energy: 140,
      maxEnergy: 2000,
      boosterActive: true,
    }),
    300
  );

  // 280 degree firing arc (±140 degrees from heading)
  assert.equal(isTargetWithinPirateFireArc(100, 100, 0, 200, 100), true); // 0 deg
  assert.equal(isTargetWithinPirateFireArc(100, 100, 0, 150, 180), true); // ~58 deg
  assert.equal(isTargetWithinPirateFireArc(100, 100, 0, 20, 180), true); // ~135 deg (within ±140°)
  assert.equal(isTargetWithinPirateFireArc(100, 100, 0, 0, 100), false); // 180 deg directly behind

  // Crystal stealing amount between 11 and 560 (+12%), capped by base owner's crystals
  assert.equal(calculatePirateCrystalStealAmount(0, 0.5), 0);
  assert.equal(calculatePirateCrystalStealAmount(7, 0.9), 7);
  assert.equal(calculatePirateCrystalStealAmount(1000, 0), 11);
  assert.equal(calculatePirateCrystalStealAmount(1000, 0.99999), 560);
  assert.equal(calculatePirateCrystalStealAmount(120, 0.99999), 120);

  // Pirate self-healing: 1 crystal recovers 3 life
  const healRes = recoverPirateEnergyWithCrystals({
    currentEnergy: 1500,
    maxEnergy: 2000,
    storedCrystals: 100,
    crystalsToUse: 10,
  });
  assert.equal(healRes.crystalsUsed, 10);
  assert.equal(healRes.lifeRecovered, 30);
  assert.equal(healRes.updatedEnergy, 1530);
  assert.equal(healRes.updatedCrystals, 90);

  // 30% crystal reward when destroying a pirate ship
  assert.equal(calculatePirateDestructionCrystalReward(0), 0);
  assert.equal(calculatePirateDestructionCrystalReward(100), 30);
  assert.equal(calculatePirateDestructionCrystalReward(250), 75);

  // Spawn away from bases and base band bounds
  const world = createInitialGalaxyWorld();
  const spawnPt = findRandomPirateSpawnPosition(world.bases);
  for (const b of world.bases) {
    assert.ok(Math.hypot(spawnPt.x - b.x, spawnPt.y - b.y) >= 2400);
  }
  const pirateShip = createPirateShipInstance({
    slotIndex: 0,
    x: spawnPt.x,
    y: spawnPt.y,
    angle: spawnPt.angle,
  });
  assert.equal(pirateShip.isPirate, true);
  assert.equal(pirateShip.level, 1);
  assert.equal(pirateShip.energy, 2000);
  assert.equal(pirateShip.maxEnergy, 2000);
  assert.equal(pirateShip.power, 55);
  assert.equal(pirateShip.speed, 150);

  const pirateShipLv5 = createPirateShipInstance({
    slotIndex: 9,
    x: spawnPt.x,
    y: spawnPt.y,
    angle: spawnPt.angle,
    level: 5,
  });
  assert.equal(pirateShipLv5.isPirate, true);
  assert.equal(pirateShipLv5.level, 5);
  assert.equal(pirateShipLv5.energy, 3200);
  assert.equal(pirateShipLv5.maxEnergy, 3200);
  assert.equal(pirateShipLv5.power, 88);
  assert.equal(pirateShipLv5.speed, 150);

  const bounds = getGalaxyBaseBandBounds(world.bases);
  assert.equal(isPointOutsideBaseBand(bounds.minX - 900, bounds.minY, bounds), true);
});

import {
  TITANUS_SHIP_NAME,
  TITANUS_VISUAL_RADIUS,
  TITANUS_MAX_ENERGY,
  TITANUS_BIG_CANNON_MAX_ENERGY,
  TITANUS_ACCURACY,
  TITANUS_EVASION,
  TITANUS_NORMAL_SPEED,
  TITANUS_BOOST_SPEED,
  TITANUS_SPEED_BOOST_INTERVAL_MS,
  TITANUS_SPEED_BOOST_DURATION_MS,
  TITANUS_DIRECTION_CHANGE_SLOW_SPEED,
  TITANUS_DIRECTION_CHANGE_SLOW_DURATION_MS,
  TITANUS_LOW_ENERGY_RATIO,
  TITANUS_LOW_ENERGY_CHARGE_DURATION_MS,
  TITANUS_LOW_ENERGY_FLEE_SPEED,
  TITANUS_FIRST_SPAWN_DELAY_MS,
  TITANUS_LONG_RESPAWN_COOLDOWN_MS,
  TITANUS_SHORT_RESPAWN_COOLDOWN_MS,
  TITANUS_RESPAWN_COOLDOWN_MS,
  TITANUS_SPHERE_DURATION_MS,
  TITANUS_ACTIVE_DURATION_MS,
  TITANUS_THRUSTER_COUNT,
  TITANUS_TIMEOUT_FLEE_SPEED,
  TITANUS_TIMEOUT_TRAVEL_DISTANCE,
  TITANUS_MIN_SPAWN_DISTANCE_FROM_BASE,
  TITANUS_SECONDARY_WEAPON_RANGE,
  TITANUS_GREEN_PLASMA_CANNON_COUNT,
  TITANUS_GREEN_PLASMA_POWER,
  TITANUS_SOLAR_PLASMA_COUNT,
  TITANUS_SOLAR_PLASMA_POWER,
  TITANUS_MINI_LASER_COUNT,
  TITANUS_MINI_LASER_POWER,
  TITANUS_BIG_CANNON_TARGET_PRIORITY,
  TITANUS_SUPER_RAY_RADIUS,
  TITANUS_SUPER_RAY_CORE_POWER,
  TITANUS_SUPER_RAY_EDGE_POWER,
  TITANUS_SUPER_RAY_INITIAL_SPEED,
  TITANUS_SUPER_RAY_MAX_SPEED,
  TITANUS_SUPER_RAY_ACCEL_DURATION_MS,
  TITANUS_SUPER_RAY_MAX_DISTANCE,
  TITANUS_SUPER_RAY_TAIL_LENGTH_FACTOR,
  TITANUS_SUPER_RAY_FIRST_BASE_HIT_SPEED,
  TITANUS_SUPER_RAY_FIRST_BASE_HIT_DURATION_MS,
  TITANUS_BASE_HIT_CRYSTAL_STEAL_RATIO,
  TITANUS_BASE_HIT_BLOCK_STEAL_RATIO,
  TITANUS_CARRYOVER_RESOURCE_RATIO,
  TITANUS_DEFEAT_LOOT_PAYOUT_RATIO,
  TITANUS_FLEE_LOOT_PAYOUT_RATIO,
  TITANUS_END_TO_END_COURSE_PROBABILITY,
  findRandomTitanusSpawnPosition,
  getTitanusRespawnDelayMs,
  getTitanusEffectiveRoamingSpeed,
  decideTitanusLongRangeDestination,
  getTitanusRemainingActiveTime,
  decideTitanusBigCannonAngle,
  getTitanusBigCannonMuzzleWorldPoint,
  getTitanusSuperRaySpeedAtElapsedMs,
  calculateTitanusSuperRayPowerAtDistance,
  resolveTitanusIncomingHitLocation,
  recordTitanusImpactPointsForAttacker,
  applyTitanusAttackToBase,
  calculateTitanusLootDistribution,
} from './rules';
import {
  createInitialTitanusWorldState,
  createTitanusShipInstance,
} from './galaxyWorld';

test('Super Nave Titanus specification: 3x base size, 50000 HP, 95% accuracy, 12% evasion, speed 85 (105 every 5m for 3m, 20 for 5s on direction change if >10% HP), 5m first spawn, 10m respawn, 2m power sphere, 20m active limit, 4 weapon systems + 10000 HP Big Cannon (40% hit priority), super plasma ray, 20% crystal & 2% block base steal, 50% carryover, and 100%/80% impact point payouts', () => {
  // Size & core stats
  assert.equal(TITANUS_SHIP_NAME, 'Titanus');
  assert.equal(TITANUS_VISUAL_RADIUS, STAR_BASE_OUTER_RADIUS * 3); // 648 u (3x base size)
  assert.equal(TITANUS_MAX_ENERGY, 50_000);
  assert.equal(TITANUS_BIG_CANNON_MAX_ENERGY, 10_000);
  assert.equal(TITANUS_ACCURACY, 0.95);
  assert.equal(TITANUS_EVASION, 0.12);
  assert.equal(TITANUS_NORMAL_SPEED, 85);
  assert.equal(TITANUS_BOOST_SPEED, 105);
  assert.equal(TITANUS_SPEED_BOOST_INTERVAL_MS, 5 * 60 * 1000); // 5 minutes
  assert.equal(TITANUS_SPEED_BOOST_DURATION_MS, 3 * 60 * 1000); // 3 minutes
  assert.equal(TITANUS_DIRECTION_CHANGE_SLOW_SPEED, 20);
  assert.equal(TITANUS_DIRECTION_CHANGE_SLOW_DURATION_MS, 5_000); // 5 seconds

  // Speed cycle & direction-change slowdown verification
  const spawnT0 = 1_000_000;
  assert.equal(
    getTitanusEffectiveRoamingSpeed({
      activeElapsedMs: 60_000, // 1 min after spawn -> normal speed 85
      energy: 40_000,
      maxEnergy: 50_000,
      directionChangedAtMs: null,
      nowMs: spawnT0 + 60_000,
    }),
    85
  );
  assert.equal(
    getTitanusEffectiveRoamingSpeed({
      activeElapsedMs: 5 * 60_000 + 30_000, // 5m30s after spawn -> inside 3-minute boost window (105)
      energy: 40_000,
      maxEnergy: 50_000,
      directionChangedAtMs: null,
      nowMs: spawnT0 + 5 * 60_000 + 30_000,
    }),
    105
  );
  assert.equal(
    getTitanusEffectiveRoamingSpeed({
      activeElapsedMs: 8 * 60_000 + 10_000, // 8m10s after spawn -> boost ended, back to 85
      energy: 40_000,
      maxEnergy: 50_000,
      directionChangedAtMs: null,
      nowMs: spawnT0 + 8 * 60_000 + 10_000,
    }),
    85
  );
  // Direction change reduces speed to 20 for 5 seconds when energy > 10%
  assert.equal(
    getTitanusEffectiveRoamingSpeed({
      activeElapsedMs: 62_500,
      energy: 40_000,
      maxEnergy: 50_000,
      directionChangedAtMs: spawnT0 + 60_000,
      nowMs: spawnT0 + 62_500,
    }),
    20
  );
  // After 5 seconds, resumes normal/boost speed
  assert.equal(
    getTitanusEffectiveRoamingSpeed({
      activeElapsedMs: 65_500,
      energy: 40_000,
      maxEnergy: 50_000,
      directionChangedAtMs: spawnT0 + 60_000,
      nowMs: spawnT0 + 65_500,
    }),
    85
  );
  // If energy <= 10% (5,000 / 50,000), does not slow to 20
  assert.equal(
    getTitanusEffectiveRoamingSpeed({
      activeElapsedMs: 62_000,
      energy: 5_000,
      maxEnergy: 50_000,
      directionChangedAtMs: spawnT0 + 60_000,
      nowMs: spawnT0 + 62_000,
    }),
    85
  );

  // Big Cannon autonomous direction decision on each shot
  const aimedAtTarget = decideTitanusBigCannonAngle({
    titanusX: 1000,
    titanusY: 1000,
    shipsInRange: [{ x: 2000, y: 1000 }],
    basesInRange: [],
    allActiveBases: [{ x: 2000, y: 1000 }],
    randDirectionChoice: 0.2,
    randTargetPick: 0,
  });
  assert.equal(aimedAtTarget, 0);
  const freeSectorAngle = decideTitanusBigCannonAngle({
    titanusX: 1000,
    titanusY: 1000,
    shipsInRange: [],
    basesInRange: [],
    allActiveBases: [],
    randDirectionChoice: 0.9,
    randTargetPick: 0.5,
  });
  assert.equal(typeof freeSectorAngle, 'number');

  // Timing & escape constants: 10m first spawn -> 96h (4 days) -> 15m -> 5h after 3rd appearance (editable in Admin)
  assert.equal(TITANUS_FIRST_SPAWN_DELAY_MS, 10 * 60 * 1000); // 10 minutes first time
  assert.equal(TITANUS_LONG_RESPAWN_COOLDOWN_MS, 96 * 60 * 60 * 1000); // 96 hours (4 days)
  assert.equal(TITANUS_SHORT_RESPAWN_COOLDOWN_MS, 15 * 60 * 1000); // 15 minutes
  assert.equal(TITANUS_AFTER_THIRD_APPEARANCE_COOLDOWN_MS, 5 * 60 * 60 * 1000); // 5 hours after 3rd appearance
  assert.equal(TITANUS_RESPAWN_COOLDOWN_MS, 96 * 60 * 60 * 1000);
  assert.equal(getTitanusRespawnDelayMs(0), 10 * 60 * 1000); // First time: 10 minutes
  assert.equal(getTitanusRespawnDelayMs(1), 96 * 60 * 60 * 1000); // After 1st vanish/defeat: 96 hours
  assert.equal(getTitanusRespawnDelayMs(2), 15 * 60 * 1000); // After 2nd vanish/defeat: 15 minutes
  assert.equal(getTitanusRespawnDelayMs(3), 5 * 60 * 60 * 1000); // After 3rd vanish/defeat: 5 hours
  assert.equal(getTitanusRespawnDelayMs(4), 96 * 60 * 60 * 1000); // Next cycle 1st -> 96h
  assert.equal(getTitanusRespawnDelayMs(5), 15 * 60 * 1000); // Next cycle 2nd -> 15m
  assert.equal(getTitanusRespawnDelayMs(6), 5 * 60 * 60 * 1000); // Next cycle 3rd -> 5h
  assert.equal(TITANUS_SPHERE_DURATION_MS, 2 * 60 * 1000); // 2 minutes
  assert.equal(TITANUS_ACTIVE_DURATION_MS, 20 * 60 * 1000); // 20 minutes
  assert.equal(TITANUS_THRUSTER_COUNT, 5);
  assert.equal(TITANUS_LOW_ENERGY_RATIO, 0.10);
  assert.equal(TITANUS_LOW_ENERGY_CHARGE_DURATION_MS, 2_000); // 2 seconds thruster charge
  assert.equal(TITANUS_LOW_ENERGY_FLEE_SPEED, 550);
  assert.equal(TITANUS_TIMEOUT_FLEE_SPEED, 700);
  assert.equal(TITANUS_TIMEOUT_TRAVEL_DISTANCE, 40_000);
  assert.equal(TITANUS_MIN_SPAWN_DISTANCE_FROM_BASE, 5_000);

  // Weapons & range (15% more than Cruser range 420 = 483)
  assert.equal(TITANUS_SECONDARY_WEAPON_RANGE, Number((SHIP_CATALOG.cruser.attackRange * 1.15).toFixed(2)));
  assert.equal(TITANUS_GREEN_PLASMA_CANNON_COUNT, 4);
  assert.equal(TITANUS_GREEN_PLASMA_POWER, 200);
  assert.equal(TITANUS_SOLAR_PLASMA_COUNT, 6);
  assert.equal(TITANUS_SOLAR_PLASMA_POWER, 50);
  assert.equal(TITANUS_MINI_LASER_COUNT, 10);
  assert.equal(TITANUS_MINI_LASER_POWER, 12);

  // Super Plasma Ray (3% smaller than base, 350 core -> 75 edge, speed 55 (+10% faster emergence) -> 500 in 3s, 62000 u distance, 60% shorter tail = 0.40)
  assert.equal(TITANUS_SUPER_RAY_RADIUS, Number((STAR_BASE_OUTER_RADIUS * 0.97).toFixed(2)));
  assert.equal(TITANUS_SUPER_RAY_CORE_POWER, 350);
  assert.equal(TITANUS_SUPER_RAY_EDGE_POWER, 75);
  assert.equal(TITANUS_SUPER_RAY_INITIAL_SPEED, 55);
  assert.equal(TITANUS_SUPER_RAY_MAX_SPEED, 500);
  assert.equal(TITANUS_SUPER_RAY_ACCEL_DURATION_MS, 3_000);
  assert.equal(TITANUS_SUPER_RAY_MAX_DISTANCE, 62_000);
  assert.equal(TITANUS_SUPER_RAY_TAIL_LENGTH_FACTOR, 0.40);
  assert.equal(TITANUS_SUPER_RAY_FIRST_BASE_HIT_SPEED, 90);
  assert.equal(TITANUS_SUPER_RAY_FIRST_BASE_HIT_DURATION_MS, 5_000);

  assert.equal(getTitanusSuperRaySpeedAtElapsedMs(0), 55);
  assert.equal(getTitanusSuperRaySpeedAtElapsedMs(1500), 277.5);
  assert.equal(getTitanusSuperRaySpeedAtElapsedMs(3000), 500);
  assert.equal(getTitanusSuperRaySpeedAtElapsedMs(5000), 500);
  // First impact on a base slows the Big Cannon shot to 90 for 5 seconds, then resumes normal speed (500)
  assert.equal(getTitanusSuperRaySpeedAtElapsedMs(4000, 0), 90);
  assert.equal(getTitanusSuperRaySpeedAtElapsedMs(6500, 2500), 90);
  assert.equal(getTitanusSuperRaySpeedAtElapsedMs(8999, 4999), 90);
  assert.equal(getTitanusSuperRaySpeedAtElapsedMs(9000, 5000), 500);
  assert.equal(getTitanusSuperRaySpeedAtElapsedMs(12000, 8000), 500);

  // Exact Big Cannon tip (punta) emergence coordinates
  const muzzleEast = getTitanusBigCannonMuzzleWorldPoint(10_000, 10_000, 0);
  assert.ok(muzzleEast.x > 10_140);
  assert.ok(muzzleEast.y < 10_000); // elevated dorsal mount at z = 65 * GRAPHICS_ROBUSTNESS_FACTOR
  const muzzleSouth = getTitanusBigCannonMuzzleWorldPoint(10_000, 10_000, Math.PI / 2);
  assert.equal(muzzleSouth.x, 10_000);
  assert.ok(muzzleSouth.y > 10_040);

  assert.equal(calculateTitanusSuperRayPowerAtDistance(0, TITANUS_SUPER_RAY_RADIUS), 350);
  assert.equal(calculateTitanusSuperRayPowerAtDistance(TITANUS_SUPER_RAY_RADIUS, TITANUS_SUPER_RAY_RADIUS), 75);
  assert.equal(calculateTitanusSuperRayPowerAtDistance(TITANUS_SUPER_RAY_RADIUS * 0.5, TITANUS_SUPER_RAY_RADIUS), 212.5);
  assert.equal(calculateTitanusSuperRayPowerAtDistance(TITANUS_SUPER_RAY_RADIUS + 10, TITANUS_SUPER_RAY_RADIUS), 0);

  // 40% priority of incoming hits targeting the Big Cannon while Big Cannon HP > 0
  assert.equal(TITANUS_BIG_CANNON_TARGET_PRIORITY, 0.40);
  assert.equal(
    resolveTitanusIncomingHitLocation({
      titanusX: 1000,
      titanusY: 1000,
      titanusAngle: 0,
      bigCannonEnergy: 10000,
      randPriority: 0.15,
    }).hitBigCannon,
    true
  );
  assert.equal(
    resolveTitanusIncomingHitLocation({
      titanusX: 1000,
      titanusY: 1000,
      titanusAngle: 0,
      bigCannonEnergy: 10000,
      randPriority: 0.39,
    }).hitBigCannon,
    true
  );
  assert.equal(
    resolveTitanusIncomingHitLocation({
      titanusX: 1000,
      titanusY: 1000,
      titanusAngle: 0,
      bigCannonEnergy: 10000,
      randPriority: 0.40,
    }).hitBigCannon,
    false
  );
  assert.equal(
    resolveTitanusIncomingHitLocation({
      titanusX: 1000,
      titanusY: 1000,
      titanusAngle: 0,
      bigCannonEnergy: 0,
      randPriority: 0.10,
    }).hitBigCannon,
    false
  ); // Big cannon destroyed -> hits hull

  // Spawn distance >= 5000 u from all bases
  const world = createInitialGalaxyWorld();
  const titanusSpawn = findRandomTitanusSpawnPosition(world.bases);
  for (const b of world.bases) {
    assert.ok(Math.hypot(titanusSpawn.x - b.x, titanusSpawn.y - b.y) >= TITANUS_MIN_SPAWN_DISTANCE_FROM_BASE);
  }

  const titanusState = createInitialTitanusWorldState(1_000_000);
  assert.equal(titanusState.phase, 'cooldown');
  assert.equal(
    titanusState.nextSphereStartAt,
    1_000_000 + TITANUS_FIRST_SPAWN_DELAY_MS - TITANUS_SPHERE_DURATION_MS
  );

  const titanusShip = createTitanusShipInstance({
    x: titanusSpawn.x,
    y: titanusSpawn.y,
    angle: titanusSpawn.angle,
    initialCrystals: 250,
    initialBlocks: 40,
  });
  assert.equal(titanusShip.isTitanus, true);
  assert.equal(titanusShip.energy, 50_000);
  assert.equal(titanusShip.titanusBigCannonEnergy, 10_000);
  assert.equal(titanusShip.cargoCrystals, 250);
  assert.equal(titanusShip.titanusStoredBlocks, 40);
  assert.equal(titanusShip.titanusGreenCannonAngles?.length, 4);
  assert.equal(titanusShip.titanusSolarLauncherAngles?.length, 6);
  assert.equal(titanusShip.titanusMiniLaserAngles?.length, 10);

  // Intelligent 80% end-to-end traversal across base zone & remaining active time helper
  assert.equal(TITANUS_END_TO_END_COURSE_PROBABILITY, 0.80);
  const baseBounds = getGalaxyBaseBandBounds(world.bases);
  const leftToRightCourse = decideTitanusLongRangeDestination({
    currentX: baseBounds.minX + 500,
    currentY: baseBounds.minY + 500,
    bases: world.bases,
    randDecision: 0.25, // < 0.80 -> end-to-end opposite extreme
    randOrthogonal: 0.2,
    randInset: 0.5,
  });
  assert.equal(leftToRightCourse.isEndToEnd, true);
  assert.ok(
    Math.hypot(
      leftToRightCourse.targetX - (baseBounds.minX + 500),
      leftToRightCourse.targetY - (baseBounds.minY + 500)
    ) >
      (baseBounds.maxX - baseBounds.minX) * 0.55
  );

  const remStart = getTitanusRemainingActiveTime(1_000_000, 1_000_000);
  assert.equal(remStart.formatted, '20:00');
  const remMid = getTitanusRemainingActiveTime(1_000_000, 1_000_000 + 5 * 60_000 + 30_000);
  assert.equal(remMid.formatted, '14:30');

  // Base attack extraction: steals 20% crystals and 2% blocks; does not reduce base energy if base <= 10% maxEnergy
  assert.equal(TITANUS_BASE_HIT_CRYSTAL_STEAL_RATIO, 0.20);
  assert.equal(TITANUS_BASE_HIT_BLOCK_STEAL_RATIO, 0.02);

  const normalHitOnBase = applyTitanusAttackToBase({
    baseEnergy: 3000,
    baseMaxEnergy: 5000,
    rawEnergyDamage: 40,
    availableCrystals: 1000,
    availableBlocks: 500,
  });
  assert.equal(normalHitOnBase.energyDamageApplied, 40);
  assert.equal(normalHitOnBase.updatedBaseEnergy, 2960);
  assert.equal(normalHitOnBase.stolenCrystals, 200);
  assert.equal(normalHitOnBase.stolenBlocks, 10);
  assert.equal(normalHitOnBase.remainingCrystals, 800);
  assert.equal(normalHitOnBase.remainingBlocks, 490);

  // Base at <= 10% energy (500 / 5000): energy not reduced, but crystals & blocks are still stolen
  const lowEnergyHitOnBase = applyTitanusAttackToBase({
    baseEnergy: 500,
    baseMaxEnergy: 5000,
    rawEnergyDamage: 40,
    availableCrystals: 1000,
    availableBlocks: 500,
  });
  assert.equal(lowEnergyHitOnBase.energyDamageApplied, 0);
  assert.equal(lowEnergyHitOnBase.updatedBaseEnergy, 500);
  assert.equal(lowEnergyHitOnBase.stolenCrystals, 200);
  assert.equal(lowEnergyHitOnBase.stolenBlocks, 10);

  // Proportional loot distribution: 100% on defeat, 80% on low-energy escape, and 50% carryover
  assert.equal(TITANUS_CARRYOVER_RESOURCE_RATIO, 0.50);
  assert.equal(TITANUS_DEFEAT_LOOT_PAYOUT_RATIO, 1.0);
  assert.equal(TITANUS_FLEE_LOOT_PAYOUT_RATIO, 0.80);

  const defeatPayout = calculateTitanusLootDistribution({
    storedCrystals: 1000,
    storedBlocks: 100,
    payoutRatio: TITANUS_DEFEAT_LOOT_PAYOUT_RATIO,
    attackerPoints: { 'cmd-1': 30, 'cmd-2': 10 },
  });
  assert.equal(defeatPayout.totalDistributedCrystals, 1000);
  assert.equal(defeatPayout.totalDistributedBlocks, 100);
  assert.deepEqual(defeatPayout.payouts['cmd-1'], { crystals: 750, blocks: 75, points: 30, shareRatio: 0.75 });
  assert.deepEqual(defeatPayout.payouts['cmd-2'], { crystals: 250, blocks: 25, points: 10, shareRatio: 0.25 });

  const escapePayout = calculateTitanusLootDistribution({
    storedCrystals: 1000,
    storedBlocks: 100,
    payoutRatio: TITANUS_FLEE_LOOT_PAYOUT_RATIO,
    attackerPoints: { 'cmd-1': 30, 'cmd-2': 10 },
  });
  assert.equal(escapePayout.totalDistributedCrystals, 800);
  assert.equal(escapePayout.totalDistributedBlocks, 80);
  assert.equal(escapePayout.remainingTitanusCrystals, 200);
  assert.equal(escapePayout.remainingTitanusBlocks, 20);
  assert.equal(escapePayout.nextSpawnCarryoverCrystals, 100);
  assert.equal(escapePayout.nextSpawnCarryoverBlocks, 10);
  assert.deepEqual(escapePayout.payouts['cmd-1'], { crystals: 600, blocks: 60, points: 30, shareRatio: 0.75 });
  assert.deepEqual(escapePayout.payouts['cmd-2'], { crystals: 200, blocks: 20, points: 10, shareRatio: 0.25 });

  // Impact points count both ship hits and base defense hits on Titanus
  let impactPoints: Record<string, { playerId: string; playerName: string; points: number }> = {};
  impactPoints = recordTitanusImpactPointsForAttacker(impactPoints, 'player-base-1', 'Base Defensora', 1); // base defense hit
  impactPoints = recordTitanusImpactPointsForAttacker(impactPoints, 'player-base-1', 'Base Defensora', 1); // ship hit
  impactPoints = recordTitanusImpactPointsForAttacker(impactPoints, 'titanus-faction', 'Titanus', 1); // ignored
  impactPoints = recordTitanusImpactPointsForAttacker(impactPoints, 'pirate-faction', 'Pirata', 1); // ignored
  assert.equal(impactPoints['player-base-1']?.points, 2);
  assert.equal(impactPoints['titanus-faction'], undefined);
  assert.equal(impactPoints['pirate-faction'], undefined);

  // Titanus battle music plays even if sound or music is muted, and can only be lowered or raised while Titanus is active
  soundEngine.setMuted(true);
  soundEngine.setMusicMuted(true);
  assert.equal(soundEngine.muted, true);
  assert.equal(soundEngine.musicMuted, true);

  soundEngine.setTitanusBattleMusicActive(true);
  assert.equal(soundEngine.titanusBattleMusicActive, true);
  assert.equal(soundEngine.musicMuted, false);
  assert.equal(soundEngine.toggleMusicMute(), false);
  assert.equal(soundEngine.setMusicMuted(true), false);
  assert.equal(soundEngine.setMusicVolume(0), 0.15);
  assert.equal(soundEngine.setMusicVolume(1.35), 1.35);

  soundEngine.setTitanusBattleMusicActive(false);
  assert.equal(soundEngine.titanusBattleMusicActive, false);
  assert.equal(soundEngine.musicMuted, true);
  soundEngine.setMuted(false);
  soundEngine.setMusicMuted(false);
});

import {
  BLESS_SHIP_NAME,
  BLESS_FLEET_COUNT,
  BLESS_FIRST_UNIT_COOLDOWN_MS,
  BLESS_SUBSEQUENT_UNIT_COOLDOWN_MS,
  BLESS_SPAWN_INTERVAL_MS,
  BLESS_MIN_SPAWN_DISTANCE_FROM_BASE,
  BLESS_MIN_CYCLE_SPAWN_SEPARATION,
  BLESS_TRAVEL_SPEED,
  BLESS_TOTAL_STOPS,
  BLESS_TRAVEL_BETWEEN_STOPS_MS,
  BLESS_STOP_WAIT_DURATION_MS,
  BLESS_THRUSTER_COUNT,
  BLESS_DEPART_SPEED,
  BLESS_DEPART_DURATION_MS,
  BLESS_SHIP_VISUAL_RADIUS,
  BLESS_INTERACTION_RANGE,
  BLESS_ALERT_RANGE,
  BLESS_ROULETTE_DURATION_MS,
  BLESS_COURIER_OUTBOUND_SPEED,
  BLESS_COURIER_RETURN_SPEED,
  BLESS_SHIP_DELIVERY_STOP_DISTANCE,
  BLESS_MAX_EXCHANGES_PER_SEGMENT_PER_APPEARANCE,
  BLESS_DEFENSE_POOL,
  BLESS_ECONOMICAL_SHIP_POOL,
  BLESS_EXPENSIVE_SHIP_POOL,
  getBlessCooldownForNextUnitMs,
  isValidBlessExchangeTier,
  rollBlessExchangeReward,
  canBaseInteractWithBless,
  canExchangeWithBlessRegardlessOfBaseCapacity,
  getPlayerBlessSegmentExchangeCount,
  canPlayerExchangeBlessSegment,
  recordPlayerBlessSegmentExchange,
  shouldShowBlessInfoWindowForPlayer,
  estimateBlessExchangeDeliveryEtaSeconds,
  findRandomBlessSpawnPosition,
  decideBlessNextStopDestination,
} from './rules';
import {
  createInitialBlessWorldState,
  createBlessCarrierShipInstance,
} from './galaxyWorld';

test('Nave de Intercambios Bless specification: 3 ships in sequence (1 at a time), 24h -> 10m -> 10m -> 24h spawn schedule, >= 4000 u from bases, non-repeating cycle spawn locations, 130 u/s travel, 5 stops (2m travel / 1m wait), 2 thrusters at 200 u/s for 45s departure, 20% larger than base, 60000 u click & blue alert range, 50/150/350 crystal exchange with 5s roulette, 175/225 u/s defense courier, 50 u ship delivery, max 2 per segment per appearance, capacity bypass, and ETA', () => {
  assert.equal(BLESS_SHIP_NAME, 'Bless');
  assert.equal(BLESS_FLEET_COUNT, 3);
  assert.equal(BLESS_FIRST_UNIT_COOLDOWN_MS, 24 * 60 * 60 * 1000); // 24 hours for 1st ship
  assert.equal(BLESS_SUBSEQUENT_UNIT_COOLDOWN_MS, 10 * 60 * 1000); // 10 minutes for 2nd and 3rd ships
  assert.equal(BLESS_SPAWN_INTERVAL_MS, 24 * 60 * 60 * 1000);
  assert.equal(getBlessCooldownForNextUnitMs(0), 24 * 60 * 60 * 1000); // 1st ship: 24 hours
  assert.equal(getBlessCooldownForNextUnitMs(1), 10 * 60 * 1000); // 2nd ship: 10 minutes
  assert.equal(getBlessCooldownForNextUnitMs(2), 10 * 60 * 1000); // 3rd ship: 10 minutes
  assert.equal(getBlessCooldownForNextUnitMs(3), 24 * 60 * 60 * 1000); // wraps back to 1st ship: 24 hours
  assert.equal(BLESS_MIN_SPAWN_DISTANCE_FROM_BASE, 4_000);
  assert.equal(BLESS_TRAVEL_SPEED, 130);
  assert.equal(BLESS_TOTAL_STOPS, 5);
  assert.equal(BLESS_TRAVEL_BETWEEN_STOPS_MS, 2 * 60 * 1000);
  assert.equal(BLESS_STOP_WAIT_DURATION_MS, 60 * 1000);
  assert.equal(BLESS_THRUSTER_COUNT, 2);
  assert.equal(BLESS_DEPART_SPEED, 200);
  assert.equal(BLESS_DEPART_DURATION_MS, 45 * 1000);
  assert.equal(BLESS_SHIP_VISUAL_RADIUS, Number((STAR_BASE_OUTER_RADIUS * 1.20).toFixed(2))); // 259.2 u (20% larger than base)
  assert.equal(BLESS_INTERACTION_RANGE, 60_000);
  assert.equal(BLESS_ALERT_RANGE, 60_000);
  assert.equal(BLESS_ROULETTE_DURATION_MS, 5_000);
  assert.equal(BLESS_COURIER_OUTBOUND_SPEED, 175);
  assert.equal(BLESS_COURIER_RETURN_SPEED, 225);
  assert.equal(BLESS_SHIP_DELIVERY_STOP_DISTANCE, 50);
  assert.equal(BLESS_MAX_EXCHANGES_PER_SEGMENT_PER_APPEARANCE, 2);

  // Independently of base limits on ships, harvesters, or defenses, exchanging with Bless is always allowed
  assert.equal(
    canExchangeWithBlessRegardlessOfBaseCapacity({
      baseLevel: 1,
      currentWarships: 25,
      currentHarvesters: 10,
      currentDefenses: 15,
    }),
    true
  );

  // Valid exchange tiers: 50, 150, 350 Crystal
  assert.equal(isValidBlessExchangeTier(50), true);
  assert.equal(isValidBlessExchangeTier(150), true);
  assert.equal(isValidBlessExchangeTier(350), true);
  assert.equal(isValidBlessExchangeTier(100), false);

  // Per-player, per-appearance segment limit: max 2 exchanges per segment (50, 150, 350)
  let exchangesByPlayer: Record<string, Record<string, number>> = {};
  assert.equal(getPlayerBlessSegmentExchangeCount(exchangesByPlayer, 'p1', 50), 0);
  assert.equal(canPlayerExchangeBlessSegment(exchangesByPlayer, 'p1', 50).allowed, true);
  exchangesByPlayer = recordPlayerBlessSegmentExchange(exchangesByPlayer, 'p1', 50);
  assert.equal(getPlayerBlessSegmentExchangeCount(exchangesByPlayer, 'p1', 50), 1);
  assert.equal(canPlayerExchangeBlessSegment(exchangesByPlayer, 'p1', 50).allowed, true);
  exchangesByPlayer = recordPlayerBlessSegmentExchange(exchangesByPlayer, 'p1', 50);
  assert.equal(getPlayerBlessSegmentExchangeCount(exchangesByPlayer, 'p1', 50), 2);
  assert.equal(canPlayerExchangeBlessSegment(exchangesByPlayer, 'p1', 50).allowed, false); // 2/2 reached on 50
  // Other segments (150, 350) and other players remain available
  assert.equal(canPlayerExchangeBlessSegment(exchangesByPlayer, 'p1', 150).allowed, true);
  assert.equal(canPlayerExchangeBlessSegment(exchangesByPlayer, 'p1', 350).allowed, true);
  assert.equal(canPlayerExchangeBlessSegment(exchangesByPlayer, 'p2', 50).allowed, true);

  // Right-hand Bless info window visibility: only appears when user enters range (<= 60,000 u),
  // stays visible once revealed until Bless disappears
  assert.equal(
    shouldShowBlessInfoWindowForPlayer({
      blessPhase: 'stopped',
      hasActiveBlessShip: true,
      distanceFromPlayerBase: 75_000,
      wasRevealedInCurrentAppearance: false,
    }),
    false
  );
  assert.equal(
    shouldShowBlessInfoWindowForPlayer({
      blessPhase: 'stopped',
      hasActiveBlessShip: true,
      distanceFromPlayerBase: 55_000,
      wasRevealedInCurrentAppearance: false,
    }),
    true
  );
  assert.equal(
    shouldShowBlessInfoWindowForPlayer({
      blessPhase: 'traveling',
      hasActiveBlessShip: true,
      distanceFromPlayerBase: 82_000,
      wasRevealedInCurrentAppearance: true,
    }),
    true
  );
  assert.equal(
    shouldShowBlessInfoWindowForPlayer({
      blessPhase: 'cooldown',
      hasActiveBlessShip: false,
      distanceFromPlayerBase: null,
      wasRevealedInCurrentAppearance: false,
    }),
    false
  );

  // Delivery ETA calculation for exchanged defense (175 u/s) and ship (Level 1 speed)
  const defEtaSec = estimateBlessExchangeDeliveryEtaSeconds({
    kind: 'defense',
    fromX: 0,
    fromY: 0,
    targetBaseX: 17_572,
    targetBaseY: 0,
    remainingRouletteMs: 5_000,
    combatSpeedMultiplier: 1,
  });
  assert.equal(defEtaSec, 105); // 5s roulette + 100s at 175 u/s

  const shipEtaSec = estimateBlessExchangeDeliveryEtaSeconds({
    kind: 'ship',
    shipTypeId: 'nebula_destroyer',
    fromX: 0,
    fromY: 0,
    targetBaseX: 10_266,
    targetBaseY: 0,
    remainingRouletteMs: 0,
    combatSpeedMultiplier: 1,
  });
  assert.equal(shipEtaSec, 100); // 10,000 u at 100 u/s

  // 50 Crystal -> random Level 1 defense
  const defReward0 = rollBlessExchangeReward(50, 0.0);
  assert.equal(defReward0.kind, 'defense');
  assert.ok(BLESS_DEFENSE_POOL.includes(defReward0.defenseTypeId!));
  const defRewardLast = rollBlessExchangeReward(50, 0.99);
  assert.equal(defRewardLast.kind, 'defense');
  assert.equal(defRewardLast.defenseTypeId, 'ion_shield_tower');

  // 150 Crystal -> random Level 1 ship from the 2 economical combat ships (harvester removed from Bless)
  assert.deepEqual(BLESS_ECONOMICAL_SHIP_POOL, ['interceptor', 'solar_fighter']);
  assert.equal(BLESS_ECONOMICAL_SHIP_POOL.includes('recolector'), false);
  const ecoShip0 = rollBlessExchangeReward(150, 0.0);
  assert.equal(ecoShip0.kind, 'ship');
  assert.equal(ecoShip0.shipTypeId, 'interceptor');
  const ecoShip2 = rollBlessExchangeReward(150, 0.95);
  assert.equal(ecoShip2.kind, 'ship');
  assert.equal(ecoShip2.shipTypeId, 'solar_fighter');

  // 350 Crystal -> random Level 1 ship from the 3 most expensive ships
  assert.deepEqual(BLESS_EXPENSIVE_SHIP_POOL, ['emerald_frigate', 'nebula_destroyer', 'cruser']);
  const expShip0 = rollBlessExchangeReward(350, 0.0);
  assert.equal(expShip0.kind, 'ship');
  assert.equal(expShip0.shipTypeId, 'emerald_frigate');
  const expShip2 = rollBlessExchangeReward(350, 0.95);
  assert.equal(expShip2.kind, 'ship');
  assert.equal(expShip2.shipTypeId, 'cruser');

  // Interaction check: only when Bless is stopped and base is within 60,000 u
  assert.equal(
    canBaseInteractWithBless({
      baseX: 10_000,
      baseY: 10_000,
      blessX: 50_000,
      blessY: 10_000,
      blessPhase: 'stopped',
    }).allowed,
    true
  ); // 40,000 u <= 60,000 u
  assert.equal(
    canBaseInteractWithBless({
      baseX: 10_000,
      baseY: 10_000,
      blessX: 50_000,
      blessY: 10_000,
      blessPhase: 'traveling',
    }).allowed,
    false
  ); // not stopped
  assert.equal(
    canBaseInteractWithBless({
      baseX: 10_000,
      baseY: 10_000,
      blessX: 80_000,
      blessY: 10_000,
      blessPhase: 'stopped',
    }).allowed,
    false
  ); // 70,000 u > 60,000 u

  // Spawn >= 4000 u from all bases and away from previous spawn points in the 3-ship cycle
  const world = createInitialGalaxyWorld();
  const spawn1 = findRandomBlessSpawnPosition(world.bases, []);
  for (const b of world.bases) {
    assert.ok(Math.hypot(spawn1.x - b.x, spawn1.y - b.y) >= BLESS_MIN_SPAWN_DISTANCE_FROM_BASE);
  }
  const spawn2 = findRandomBlessSpawnPosition(world.bases, [{ x: spawn1.x, y: spawn1.y }]);
  assert.ok(
    Math.hypot(spawn2.x - spawn1.x, spawn2.y - spawn1.y) >= BLESS_MIN_CYCLE_SPAWN_SEPARATION * 0.5
  );

  const nextStop = decideBlessNextStopDestination({
    currentX: spawn1.x,
    currentY: spawn1.y,
    currentAngle: spawn1.angle,
    bases: world.bases,
  });
  assert.equal(typeof nextStop.targetX, 'number');
  assert.equal(typeof nextStop.targetY, 'number');

  const blessState = createInitialBlessWorldState(1_000_000);
  assert.equal(blessState.phase, 'cooldown');
  assert.equal(blessState.nextSpawnAt, 1_000_000 + BLESS_SPAWN_INTERVAL_MS);

  const blessCarrier = createBlessCarrierShipInstance({
    unitIndex: 0,
    x: spawn1.x,
    y: spawn1.y,
    angle: spawn1.angle,
    nowMs: 1_000_000,
  });
  assert.equal(blessCarrier.isBlessCarrier, true);
  assert.equal(blessCarrier.blessPhase, 'stopped');
  assert.equal(blessCarrier.blessCurrentStop, 1);
});

test('Blessing network (Chain ID 797966), WBLESS token (0xCF3a7ACd066Aa9556E000F59199338bCE92AF850), swap rates (1 WBLESS -> 200 Block, 0.0033 Block -> WBLESS), default English language, and AES-256-GCM encrypted vault', () => {
  // 1. Default language is English ('en') with both English and Spanish available
  assert.equal(DEFAULT_GAME_LANGUAGE, 'en');
  assert.equal(typeof GAME_TRANSLATIONS.en.menuExchange, 'string');
  assert.equal(typeof GAME_TRANSLATIONS.es.menuExchange, 'string');

  // 2. Blessing Network & WBLESS Contract specification
  assert.equal(BLESSING_NETWORK_NAME, 'Blessing');
  assert.equal(BLESSING_DEFAULT_RPC_URL, 'http://192.168.100.42:3000/api/rpc/aurora/797966');
  assert.equal(BLESSING_CHAIN_ID, 797966);
  assert.equal(BLESSING_CHAIN_ID_HEX, '0xc2d1e');
  assert.equal(BLESSING_CURRENCY_SYMBOL, 'BLESS');
  assert.equal(BLESSING_BLOCK_EXPLORER_URL, 'http://192.168.100.42:3000/?explorer=797966');
  assert.equal(WBLESS_TOKEN_CONTRACT_ADDRESS, '0xCF3a7ACd066Aa9556E000F59199338bCE92AF850');
  assert.equal(isValidEvmAddress(WBLESS_TOKEN_CONTRACT_ADDRESS), true);
  assert.equal(isValidEvmAddress('invalid-address'), false);

  const mmParams = getBlessingNetworkMetamaskParams();
  assert.equal(mmParams.chainId, '0xc2d1e');
  assert.equal(mmParams.chainName, 'Blessing');
  assert.equal(mmParams.nativeCurrency.symbol, 'BLESS');
  assert.equal(WBLESS_TOKEN_ICON_URL, '/assets/aistudio/Blessing_dac411fc.png');
  assert.ok(mmParams.iconUrls.includes('/assets/aistudio/Blessing_dac411fc.png'));

  // HTTP and HTTPS RPC URL acceptance & MetaMask rpcUrls compatibility
  assert.equal(isValidBlessingRpcUrl('http://192.168.100.42:3000/api/rpc/aurora/797966'), true);
  assert.equal(isValidBlessingRpcUrl('https://192.168.100.42:3000/api/rpc/aurora/797966'), true);
  assert.equal(isValidBlessingRpcUrl('ftp://invalid'), false);
  const normalizedRpcList = normalizeBlessingRpcUrls('http://192.168.100.42:3000/api/rpc/aurora/797966');
  assert.ok(normalizedRpcList.some((u) => u.startsWith('http://')));
  assert.ok(normalizedRpcList.some((u) => u.startsWith('https://')));
  assert.ok(mmParams.rpcUrls.includes('http://192.168.100.42:3000/api/rpc/aurora/797966'));
  assert.ok(mmParams.rpcUrls.some((u) => u.startsWith('https://')));
  const mmHttpsOnlyParams = getBlessingNetworkMetamaskParams({ httpsOnlyForMetamask: true });
  assert.ok(mmHttpsOnlyParams.rpcUrls.every((u) => u.startsWith('https://')));

  // 3. Swap rates: 1 WBLESS -> 200 Block; Sell Block -> WBLESS at 0.0033
  assert.equal(WBLESS_TO_BLOCK_BUY_RATE, 200);
  assert.equal(BLOCK_TO_WBLESS_SELL_RATE, 0.0033);
  assert.equal(calculateBlocksFromWblessBuy(1), 200);
  assert.equal(calculateBlocksFromWblessBuy(2.5), 500);
  assert.equal(calculateWblessFromBlockSell(1), 0.0033);
  assert.equal(calculateWblessFromBlockSell(200), 0.66);
  assert.equal(calculateWblessFromBlockSell(1000), 3.3);

  // 4. Invisible system wallet & AES-256-GCM encrypted state / resource vault
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-vault-test-'));
  try {
    const sysWallet1 = initOrLoadInvisibleBlessingWallet(tmpDir);
    const sysWallet2 = initOrLoadInvisibleBlessingWallet(tmpDir);
    assert.equal(isValidEvmAddress(sysWallet1.address), true);
    // Single unique address persisted across restarts
    assert.equal(sysWallet1.address, sysWallet2.address);
    assert.equal(sysWallet1.chainId, 797966);
    assert.equal(sysWallet1.tokenContractAddress, '0xCF3a7ACd066Aa9556E000F59199338bCE92AF850');

    const world = createInitialGalaxyWorld();
    const samplePlayer = Object.values(world.players)[0];
    const playerWallet = '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
    samplePlayer.blocks = 1400;
    samplePlayer.crystals = 850;

    sealPlayerAccountResources(samplePlayer, tmpDir, playerWallet);
    assert.ok(
      samplePlayer.encryptedWalletBinding &&
        samplePlayer.encryptedWalletBinding.startsWith('BLESS_ENC_V1:')
    );
    assert.ok(
      samplePlayer.encryptedResourceVault &&
        samplePlayer.encryptedResourceVault.startsWith('BLESS_ENC_V1:')
    );
    assert.equal(getDecryptedPlayerWalletAddress(samplePlayer, tmpDir), playerWallet);

    // If someone tampers with blocks or crystals in memory/disk, verifyAndRestorePlayerAccountResources returns false (tampered) and restores the sealed values
    samplePlayer.blocks = 9999999;
    samplePlayer.crystals = 8888888;
    const sealWasUntouched = verifyAndRestorePlayerAccountResources(samplePlayer, tmpDir);
    assert.equal(sealWasUntouched, false);
    assert.equal(samplePlayer.blocks, 1400);
    assert.equal(samplePlayer.crystals, 850);

    // Full world file encryption & decryption
    const encryptedDiskPayload = serializeAndEncryptWorldState(world, tmpDir);
    assert.equal(encryptedDiskPayload.includes('"blocks":1400'), false); // Not plain JSON on disk
    const restoredWorld = parseAndVerifyWorldStateFromDisk(encryptedDiskPayload, tmpDir);
    assert.ok(restoredWorld);
    assert.equal(restoredWorld.players[samplePlayer.id].blocks, 1400);
    assert.equal(restoredWorld.players[samplePlayer.id].crystals, 850);

    // Client broadcast sanitization strips encrypted vault & passwordHash
    const sanitized = sanitizeWorldForClientBroadcast(restoredWorld);
    assert.equal(sanitized.players[samplePlayer.id].passwordHash, '');
    assert.equal(sanitized.players[samplePlayer.id].encryptedWalletBinding, 'ENCRYPTED_BOUND');
    assert.equal(sanitized.players[samplePlayer.id].encryptedResourceVault, null);
    assert.equal(sanitized.players[samplePlayer.id].connectedWalletMasked, '0x71C7...976F');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Crystal Mine expansion at Base Level 10 (10,000 Crystal, 2x visual, +30% regen) and Level 20 (15,000 Crystal, 3x visual, +20% regen)', () => {
  assert.equal(LEVEL_10_CRYSTAL_CAPACITY, 10000);
  assert.equal(LEVEL_20_CRYSTAL_CAPACITY, 15000);
  assert.equal(LEVEL_10_CRYSTAL_REGEN_INCREASE_RATIO, 0.30);
  assert.equal(LEVEL_20_CRYSTAL_REGEN_INCREASE_RATIO, 0.20);

  // Base Levels 1..9 -> 5000 capacity, 1 visual cluster, 1,680,000 ms (28 min; +40%) recovery
  const specsLv1 = getCrystalMineSpecsForBaseLevel(1);
  assert.equal(specsLv1.maxCapacity, 5000);
  assert.equal(specsLv1.visualClusterCount, 1);
  assert.equal(specsLv1.regenDurationMs, 1_680_000);

  const specsLv9 = getCrystalMineSpecsForBaseLevel(9);
  assert.equal(specsLv9.maxCapacity, 5000);
  assert.equal(specsLv9.visualClusterCount, 1);
  assert.equal(specsLv9.regenDurationMs, 1_680_000);

  // Base Levels 10..19 -> 10,000 capacity, 2 visual clusters, +30% recovery time (2,184,000 ms)
  const specsLv10 = getCrystalMineSpecsForBaseLevel(10);
  assert.equal(specsLv10.maxCapacity, 10000);
  assert.equal(specsLv10.visualClusterCount, 2);
  assert.equal(specsLv10.regenDurationMs, 2_184_000);

  // Base Level 20 -> 15,000 capacity, 3 visual clusters, +20% additional recovery time (2,620,800 ms)
  const specsLv20 = getCrystalMineSpecsForBaseLevel(20);
  assert.equal(specsLv20.maxCapacity, 15000);
  assert.equal(specsLv20.visualClusterCount, 3);
  assert.equal(specsLv20.regenDurationMs, 2_620_800);

  // Upgrading base from Lv 9 -> Lv 10 adds +5,000 crystals and sets maxCapacity = 10,000
  let node: CrystalNodeState = {
    id: 'crystal-test-1',
    baseId: 'base-test-1',
    x: 1000,
    y: 1000,
    remaining: 4200,
    maxCapacity: 5000,
    regenDurationMs: 1_680_000,
    depletedAt: null,
  };
  node = syncCrystalNodeForBaseLevel(node, 10);
  assert.equal(node.maxCapacity, 10000);
  assert.equal(node.remaining, 9200);
  assert.equal(node.regenDurationMs, 2_184_000);

  // Upgrading base to Lv 20 adds +5,000 crystals and sets maxCapacity = 15,000
  node = syncCrystalNodeForBaseLevel(node, 20);
  assert.equal(node.maxCapacity, 15000);
  assert.equal(node.remaining, 14200);
  assert.equal(node.regenDurationMs, 2_620_800);

  // Depletion and regeneration at Level 20 takes 2,620,800 ms and restores 15,000 crystals
  const depletedRes = harvestFromCrystalNode(node, 20000, 1000, 20);
  assert.equal(depletedRes.updatedNode.remaining, 0);
  assert.equal(depletedRes.updatedNode.depletedAt, 1000);

  const midCheck = updateCrystalNodeState(depletedRes.updatedNode, 1000 + 2_184_000, 20);
  assert.equal(midCheck.remaining, 0);
  assert.equal(midCheck.depletedAt, 1000);

  const fullCheck = updateCrystalNodeState(depletedRes.updatedNode, 1000 + 2_620_800, 20);
  assert.equal(fullCheck.remaining, 15000);
  assert.equal(fullCheck.depletedAt, null);
});

test('Fleet Hangar Auto-Return Idle Ships (> 3000 u from base and > 7 hours stationary returns to 300 u, off by default)', () => {
  assert.equal(AUTO_RETURN_MIN_DISTANCE_FROM_BASE, 3000);
  assert.equal(AUTO_RETURN_TARGET_BASE_DISTANCE, 300);
  assert.equal(AUTO_RETURN_IDLE_DURATION_MS, 7 * 60 * 60 * 1000);

  const world = createInitialGalaxyWorld();
  const samplePlayer = Object.values(world.players)[0];
  assert.equal(Boolean(samplePlayer.autoReturnIdleShips), false);

  const now = 100_000_000;
  const sevenHoursAndOneSecAgo = now - (AUTO_RETURN_IDLE_DURATION_MS + 1000);

  // 1. Disabled button -> never auto-returns even if >3000u and >7h idle
  const disabledCheck = shouldAutoReturnIdleShipToBase({
    autoReturnEnabled: false,
    shipX: 5000,
    shipY: 1000,
    baseX: 1000,
    baseY: 1000,
    stationarySince: sevenHoursAndOneSecAgo,
    nowMs: now,
  });
  assert.equal(disabledCheck.shouldReturn, false);

  // 2. Enabled button, distance <= 3000 u -> does not auto-return
  const closeCheck = shouldAutoReturnIdleShipToBase({
    autoReturnEnabled: true,
    shipX: 3500, // 2500 u from (1000, 1000)
    shipY: 1000,
    baseX: 1000,
    baseY: 1000,
    stationarySince: sevenHoursAndOneSecAgo,
    nowMs: now,
  });
  assert.equal(closeCheck.shouldReturn, false);

  // 3. Enabled button, distance > 3000 u, but idle <= 7 hours -> does not auto-return yet
  const recentCheck = shouldAutoReturnIdleShipToBase({
    autoReturnEnabled: true,
    shipX: 5000, // 4000 u from (1000, 1000)
    shipY: 1000,
    baseX: 1000,
    baseY: 1000,
    stationarySince: now - (6 * 60 * 60 * 1000),
    nowMs: now,
  });
  assert.equal(recentCheck.shouldReturn, false);

  // 4. Enabled button, distance > 3000 u AND idle > 7 hours -> returns to 300 u from base
  const activeCheck = shouldAutoReturnIdleShipToBase({
    autoReturnEnabled: true,
    shipX: 5000, // 4000 u from (1000, 1000)
    shipY: 1000,
    baseX: 1000,
    baseY: 1000,
    stationarySince: sevenHoursAndOneSecAgo,
    nowMs: now,
  });
  assert.equal(activeCheck.shouldReturn, true);

  const dest = getAutoReturnBaseDestination({
    shipX: 5000,
    shipY: 1000,
    baseX: 1000,
    baseY: 1000,
    returnDistance: AUTO_RETURN_TARGET_BASE_DISTANCE,
  });
  assert.equal(Math.round(Math.hypot(dest.x - 1000, dest.y - 1000)), 300);
});

test('Exchange Dual Wallet Modes: selectable internal address and MetaMask/external wallet with persisted default, private key exclusive access, and strictly pre-transaction balance validation', async () => {
  // 1. Both wallet options remain selectable; selected mode stays as default until the user selects the other option
  const initialStates = getExchangeWalletModeButtonStates(null);
  assert.equal(initialStates.canConnectExternalWallet, true);
  assert.equal(initialStates.canCreateInGameWallet, true);
  assert.equal(initialStates.defaultSelectedMode, null);
  assert.equal(initialStates.isExternalSelected, false);
  assert.equal(initialStates.isInGameSelected, false);

  const externalChosen = getExchangeWalletModeButtonStates('external');
  assert.equal(externalChosen.canConnectExternalWallet, true);
  assert.equal(externalChosen.canCreateInGameWallet, true);
  assert.equal(externalChosen.defaultSelectedMode, 'external');
  assert.equal(externalChosen.isExternalSelected, true);
  assert.equal(externalChosen.isInGameSelected, false);

  const inGameChosen = getExchangeWalletModeButtonStates('ingame');
  assert.equal(inGameChosen.canConnectExternalWallet, true);
  assert.equal(inGameChosen.canCreateInGameWallet, true);
  assert.equal(inGameChosen.defaultSelectedMode, 'ingame');
  assert.equal(inGameChosen.isExternalSelected, false);
  assert.equal(inGameChosen.isInGameSelected, true);

  // 2. Unique In-Game Wallet creation & private key exclusivity per user + dual wallet coexistence
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-ingame-wallet-test-'));
  try {
    const world = createInitialGalaxyWorld();
    const playerA = Object.values(world.players)[0];
    const playerB = {
      ...playerA,
      id: 'commander-rival',
      username: 'Rival',
      walletMode: null as 'external' | 'ingame' | null,
      encryptedInGameWalletVault: null,
      encryptedWalletBinding: null,
    };
    world.players[playerB.id] = playerB;

    const createdA = createOrGetUniquePlayerInGameWallet({
      player: playerA,
      allPlayers: world.players,
      dataDir: tmpDir,
    });
    assert.equal(createdA.createdNew, true);
    assert.equal(isValidEvmAddress(createdA.address), true);
    assert.ok(createdA.privateKey.startsWith('0x') && createdA.privateKey.length === 66);
    assert.equal(playerA.walletMode, 'ingame');

    // Calling again for same user returns their exact same unique wallet
    const createdAgain = createOrGetUniquePlayerInGameWallet({
      player: playerA,
      allPlayers: world.players,
      dataDir: tmpDir,
    });
    assert.equal(createdAgain.createdNew, false);
    assert.equal(createdAgain.address, createdA.address);
    assert.equal(createdAgain.privateKey, createdA.privateKey);

    // PlayerA can also connect an external wallet (MetaMask) and select 'external' as default without losing their internal wallet
    const externalMetaMaskAddr = '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
    playerA.walletMode = 'external';
    sealPlayerAccountResources(playerA, externalMetaMaskAddr);
    assert.equal(playerA.walletMode, 'external');

    // Internal wallet credentials remain intact even while 'external' is selected as default
    const ownerCredsWhileExternal = getPlayerInGameWalletCredentials(playerA, playerA.id, tmpDir);
    assert.ok(ownerCredsWhileExternal);
    assert.equal(ownerCredsWhileExternal.address, createdA.address);
    assert.equal(ownerCredsWhileExternal.privateKey, createdA.privateKey);

    // Switching back to 'ingame' restores 'ingame' as default and keeps internal address intact
    const switchedBackToInGame = createOrGetUniquePlayerInGameWallet({
      player: playerA,
      allPlayers: world.players,
      dataDir: tmpDir,
    });
    assert.equal(switchedBackToInGame.createdNew, false);
    assert.equal(switchedBackToInGame.address, createdA.address);
    assert.equal(playerA.walletMode, 'ingame');

    // No other user can access playerA's wallet or private key
    const intruderCreds = getPlayerInGameWalletCredentials(playerA, playerB.id, tmpDir);
    assert.equal(intruderCreds, null);

    // Address is marked as used by another player if playerB tries to claim it
    assert.equal(
      isWalletAddressUsedByAnotherPlayer(createdA.address, playerB.id, world.players, tmpDir),
      true
    );
    assert.equal(
      isWalletAddressUsedByAnotherPlayer(createdA.address, playerA.id, world.players, tmpDir),
      false
    );

    // PlayerB creates their own unique wallet -> must have a strictly different address & private key
    const createdB = createOrGetUniquePlayerInGameWallet({
      player: playerB,
      allPlayers: world.players,
      dataDir: tmpDir,
    });
    assert.notEqual(createdB.address.toLowerCase(), createdA.address.toLowerCase());
    assert.notEqual(createdB.privateKey, createdA.privateKey);

    // Broadcast sanitization never exposes the private key
    const sanitized = sanitizeWorldForClientBroadcast(world);
    assert.equal(
      sanitized.players[playerA.id].encryptedInGameWalletVault,
      'ENCRYPTED_INGAME_WALLET'
    );
    assert.equal(
      JSON.stringify(sanitized.players[playerA.id]).includes(createdA.privateKey),
      false
    );

    // 3. Pre-transaction validation: Swap button is disabled until BOTH native BLESS (network fee) and WBLESS are available before tx
    const initialBalances = await queryBlessingWalletOnChainBalances({
      dataDir: tmpDir,
      playerId: playerA.id,
      walletAddress: createdA.address,
      rpcUrl: 'http://127.0.0.1:59999/offline',
    });
    assert.equal(initialBalances.nativeBlessBalance, 0);
    assert.equal(initialBalances.wblessBalance, 0);

    const checkNoDeposits = canExecuteExchangeSwap({
      walletMode: 'ingame',
      isValidAmount: true,
      nativeBlessBalance: 0,
      wblessBalance: 0,
    });
    assert.equal(checkNoDeposits.allowed, false);
    assert.equal(checkNoDeposits.hasBothRequiredDeposits, false);

    // Only native BLESS deposited -> still disabled
    const checkOnlyNative = canExecuteExchangeSwap({
      walletMode: 'ingame',
      isValidAmount: true,
      nativeBlessBalance: 1.5,
      wblessBalance: 0,
    });
    assert.equal(checkOnlyNative.allowed, false);
    assert.equal(checkOnlyNative.hasNativeDeposit, true);
    assert.equal(checkOnlyNative.hasWblessDeposit, false);

    // Only WBLESS deposited -> still disabled
    const checkOnlyWbless = canExecuteExchangeSwap({
      walletMode: 'ingame',
      isValidAmount: true,
      nativeBlessBalance: 0,
      wblessBalance: 25,
    });
    assert.equal(checkOnlyWbless.allowed, false);
    assert.equal(checkOnlyWbless.hasNativeDeposit, false);
    assert.equal(checkOnlyWbless.hasWblessDeposit, true);

    // Pre-tx amount check: requesting 15 WBLESS when only 10 WBLESS is available is rejected BEFORE transaction
    const checkExceedsWbless = canExecuteExchangeSwap({
      walletMode: 'ingame',
      isValidAmount: true,
      nativeBlessBalance: 2,
      wblessBalance: 10,
      direction: 'wbless_to_block',
      inputAmount: 15,
    });
    assert.equal(checkExceedsWbless.allowed, false);

    // BOTH native BLESS and WBLESS deposited -> Swap button enabled!
    updateInGameWalletBalanceEntry({
      dataDir: tmpDir,
      playerId: playerA.id,
      address: createdA.address,
      addNativeBless: 2,
      addWbless: 10,
    });
    const afterDeposit = await queryBlessingWalletOnChainBalances({
      dataDir: tmpDir,
      playerId: playerA.id,
      walletAddress: createdA.address,
      rpcUrl: 'http://127.0.0.1:59999/offline',
    });
    assert.equal(afterDeposit.nativeBlessBalance, 2);
    assert.equal(afterDeposit.wblessBalance, 10);

    const checkBothDeposited = canExecuteExchangeSwap({
      walletMode: 'ingame',
      isValidAmount: true,
      nativeBlessBalance: afterDeposit.nativeBlessBalance,
      wblessBalance: afterDeposit.wblessBalance,
    });
    assert.equal(checkBothDeposited.allowed, true);
    assert.equal(checkBothDeposited.hasBothRequiredDeposits, true);

    // Execute swap using the player's In-Game Wallet -> deducts network fee in BLESS and swapped WBLESS
    const txRes = await signAndExecuteInGameWalletTransaction({
      dataDir: tmpDir,
      player: playerA,
      direction: 'wbless_to_block',
      wblessAmount: 3,
      rpcUrl: 'http://127.0.0.1:59999/offline',
    });
    assert.ok(txRes.txHash.startsWith('0x'));
    assert.ok(txRes.updatedNativeBlessBalance < 2 && txRes.updatedNativeBlessBalance > 1.99);
    assert.equal(txRes.updatedWblessBalance, 7);

    // CRITICAL REGRESSION TEST: When browser already broadcast and confirmed a transfer of all remaining 7 WBLESS
    // (so post-tx on-chain WBLESS balance is 0), post-tx confirmation MUST NOT re-validate against the depleted 0 balance!
    const confirmedFullBalanceSwap = await signAndExecuteInGameWalletTransaction({
      dataDir: tmpDir,
      player: playerA,
      direction: 'wbless_to_block',
      wblessAmount: 7,
      rpcUrl: 'http://127.0.0.1:59999/offline',
      clientConfirmedTxHash: '0x' + 'a'.repeat(64),
      clientPostTxNativeBless: 1.99,
      clientPostTxWbless: 0,
    });
    assert.equal(confirmedFullBalanceSwap.txHash, '0x' + 'a'.repeat(64));
    assert.equal(confirmedFullBalanceSwap.updatedWblessBalance, 0);

    // Restore 7 WBLESS for withdrawal tests
    updateInGameWalletBalanceEntry({
      dataDir: tmpDir,
      playerId: playerA.id,
      address: createdA.address,
      setWbless: 7,
    });

    // 4. Withdrawal from Created In-Game Address (both native BLESS and WBLESS token, strictly only from user's own created address)
    const externalCannotWithdraw = canWithdrawFromInGameWallet({
      walletMode: 'external',
      hasCreatedInGameWallet: false,
      asset: 'BLESS',
      amount: 0.5,
      destinationAddress: createdB.address,
      nativeBlessBalance: 1.99,
      wblessBalance: 7,
    });
    assert.equal(externalCannotWithdraw.allowed, false);

    // Another user (playerB) cannot withdraw from playerA's created wallet
    await assert.rejects(
      async () =>
        withdrawFromPlayerInGameWallet({
          dataDir: tmpDir,
          player: playerA,
          requestingPlayerId: playerB.id,
          asset: 'WBLESS',
          amount: 1,
          destinationAddress: createdB.address,
          rpcUrl: 'http://127.0.0.1:59999/offline',
        }),
      /Acceso denegado/
    );

    // PlayerA withdraws WBLESS token from their created address
    const withdrawWblessRes = await withdrawFromPlayerInGameWallet({
      dataDir: tmpDir,
      player: playerA,
      requestingPlayerId: playerA.id,
      asset: 'WBLESS',
      amount: 2.5,
      destinationAddress: createdB.address,
      rpcUrl: 'http://127.0.0.1:59999/offline',
    });
    assert.equal(withdrawWblessRes.asset, 'WBLESS');
    assert.equal(withdrawWblessRes.amountSent, 2.5);
    assert.equal(withdrawWblessRes.fromAddress, createdA.address);
    assert.equal(withdrawWblessRes.updatedWblessBalance, 4.5);

    // PlayerA withdraws native BLESS from their created address
    const withdrawBlessRes = await withdrawFromPlayerInGameWallet({
      dataDir: tmpDir,
      player: playerA,
      requestingPlayerId: playerA.id,
      asset: 'BLESS',
      amount: 0.5,
      destinationAddress: createdB.address,
      rpcUrl: 'http://127.0.0.1:59999/offline',
    });
    assert.equal(withdrawBlessRes.asset, 'BLESS');
    assert.equal(withdrawBlessRes.amountSent, 0.5);
    assert.equal(withdrawBlessRes.fromAddress, createdA.address);
    assert.ok(withdrawBlessRes.updatedNativeBlessBalance < 1.5 && withdrawBlessRes.updatedNativeBlessBalance > 1.48);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('online chat enforces 30 max messages (oldest deleted), 3-second cooldown per player, font size 11 to 16, @tagging, and automatic EN/ES translation', () => {
  assert.equal(MAX_CHAT_MESSAGES, 30);
  assert.equal(CHAT_MESSAGE_COOLDOWN_MS, 3000);
  assert.equal(CHAT_MIN_FONT_SIZE, 11);
  assert.equal(CHAT_MAX_FONT_SIZE, 16);

  // Font size clamping from 11 to 16
  assert.equal(clampChatFontSize(8), 11);
  assert.equal(clampChatFontSize(11), 11);
  assert.equal(clampChatFontSize(14), 14);
  assert.equal(clampChatFontSize(16), 16);
  assert.equal(clampChatFontSize(22), 16);

  // 3-second cooldown per player
  const now = 1_000_000;
  assert.equal(canPlayerSendChatMessage(undefined, now).allowed, true);
  const block1s = canPlayerSendChatMessage(now - 1000, now);
  assert.equal(block1s.allowed, false);
  assert.equal(block1s.remainingMs, 2000);
  const allow3s = canPlayerSendChatMessage(now - 3000, now);
  assert.equal(allow3s.allowed, true);
  assert.equal(allow3s.remainingMs, 0);

  // Tagging (@username)
  assert.equal(extractTaggedUsernameFromChatText('Hola @ComandanteVega necesito ayuda'), 'ComandanteVega');
  assert.equal(extractTaggedUsernameFromChatText('Hello everyone'), null);

  // Automatic translation between Spanish and English
  const esToEn = translateChatMessageText('@ComandanteOrion hola aliado necesito ayuda en la base', 'en');
  assert.equal(esToEn.detectedLang, 'es');
  assert.ok(esToEn.translatedText.toLowerCase().includes('hello'));
  assert.ok(esToEn.translatedText.includes('@ComandanteOrion'));

  const enToEs = translateChatMessageText('@ComandanteOrion hello friend attack the enemy ships', 'es');
  assert.equal(enToEs.detectedLang, 'en');
  assert.ok(enToEs.translatedText.toLowerCase().includes('hola'));
  assert.ok(enToEs.translatedText.includes('@ComandanteOrion'));

  // Max 30 messages cap: oldest message is deleted when 31st arrives
  const thirtyFiveMessages: GalaxyChatMessage[] = Array.from({ length: 35 }, (_, idx) => ({
    id: `msg-${idx + 1}`,
    channel: idx % 2 === 0 ? 'general' : 'allies',
    senderId: 'p-1',
    senderName: 'ComandanteOrion',
    originalText: `Mensaje ${idx + 1}`,
    sourceLang: 'es',
    textEs: `Mensaje ${idx + 1}`,
    textEn: `Message ${idx + 1}`,
    timestamp: now + idx * 3000,
  }));
  const capped = enforceChatMessageLimit(thirtyFiveMessages);
  assert.equal(capped.length, 30);
  assert.equal(capped[0].id, 'msg-6');
  assert.equal(capped[29].id, 'msg-35');
});

test('withdrawal validation ensures sufficient internal address balance for withdrawal amount plus transaction fee, waits for network confirmation, and reflects true address balances', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'galaxy-withdraw-fee-test-'));
  try {
    initOrLoadInvisibleBlessingWallet(tmpDir);
    const world = createInitialGalaxyWorld();
    const player = Object.values(world.players)[0];
    const destPlayer = {
      ...player,
      id: 'commander-dest',
      username: 'DestCommander',
      walletMode: null as 'external' | 'ingame' | null,
      encryptedInGameWalletVault: null,
      encryptedWalletBinding: null,
    };
    world.players[destPlayer.id] = destPlayer;

    const createdWallet = createOrGetUniquePlayerInGameWallet({
      player,
      allPlayers: world.players,
      dataDir: tmpDir,
    });
    const destWallet = createOrGetUniquePlayerInGameWallet({
      player: destPlayer,
      allPlayers: world.players,
      dataDir: tmpDir,
    });

    // 1. Native BLESS withdrawal: trying to withdraw full balance (1.0 BLESS) without leaving room for network fee (0.00021 BLESS) is blocked
    const fullBlessAttempt = canWithdrawFromInGameWallet({
      walletMode: 'ingame',
      hasCreatedInGameWallet: true,
      asset: 'BLESS',
      amount: 1.0,
      destinationAddress: destWallet.address,
      nativeBlessBalance: 1.0,
      wblessBalance: 50,
    });
    assert.equal(fullBlessAttempt.allowed, false);
    assert.ok(fullBlessAttempt.reason?.includes('Saldo insuficiente en tu dirección interna para cubrir el retiro'));
    assert.equal(fullBlessAttempt.requiredFeeBless, DEFAULT_BLESS_NATIVE_TX_FEE);
    assert.equal(fullBlessAttempt.totalRequiredBless, Number((1.0 + DEFAULT_BLESS_NATIVE_TX_FEE).toFixed(6)));
    assert.equal(fullBlessAttempt.maxWithdrawableAmount, Number((1.0 - DEFAULT_BLESS_NATIVE_TX_FEE).toFixed(6)));

    // 2. WBLESS token withdrawal: having >0 BLESS (e.g. 0.0001 BLESS) but less than token tx fee (0.00045 BLESS) is blocked
    const lowGasForTokenAttempt = canWithdrawFromInGameWallet({
      walletMode: 'ingame',
      hasCreatedInGameWallet: true,
      asset: 'WBLESS',
      amount: 10,
      destinationAddress: destWallet.address,
      nativeBlessBalance: 0.0001,
      wblessBalance: 50,
    });
    assert.equal(lowGasForTokenAttempt.allowed, false);
    assert.ok(lowGasForTokenAttempt.reason?.includes('para cubrir el costo de transacción del retiro de tokens'));
    assert.equal(lowGasForTokenAttempt.requiredFeeBless, DEFAULT_BLESS_TOKEN_TX_FEE);

    // 3. Server-side withdrawFromPlayerInGameWallet enforces balance + fee before processing
    updateInGameWalletBalanceEntry({
      dataDir: tmpDir,
      playerId: player.id,
      address: createdWallet.address,
      addNativeBless: 1.0,
      addWbless: 20,
    });
    await assert.rejects(
      async () =>
        withdrawFromPlayerInGameWallet({
          dataDir: tmpDir,
          player,
          requestingPlayerId: player.id,
          asset: 'BLESS',
          amount: 1.0, // leaves 0 for gas fee!
          destinationAddress: destWallet.address,
          rpcUrl: 'http://127.0.0.1:59999/offline',
        }),
      /Saldo insuficiente en tu dirección interna para cubrir el retiro/
    );

    // 4. Valid withdrawal leaving enough for fee succeeds, waits for confirmation, and reflects true balance
    const validWithdraw = await withdrawFromPlayerInGameWallet({
      dataDir: tmpDir,
      player,
      requestingPlayerId: player.id,
      asset: 'BLESS',
      amount: 0.5,
      destinationAddress: destWallet.address,
      rpcUrl: 'http://127.0.0.1:59999/offline',
    });
    assert.equal(validWithdraw.confirmedOnNetwork, true);
    assert.equal(validWithdraw.networkFeeBless, DEFAULT_BLESS_NATIVE_TX_FEE);
    const expectedRemainingBless = Number((1.0 - 0.5 - DEFAULT_BLESS_NATIVE_TX_FEE).toFixed(6));
    assert.equal(validWithdraw.updatedNativeBlessBalance, expectedRemainingBless);

    const queriedTrueBalances = await queryBlessingWalletOnChainBalances({
      dataDir: tmpDir,
      playerId: player.id,
      walletAddress: createdWallet.address,
      rpcUrl: 'http://127.0.0.1:59999/offline',
    });
    assert.equal(queriedTrueBalances.nativeBlessBalance, expectedRemainingBless);
    assert.equal(queriedTrueBalances.wblessBalance, 20);

    // 5. On-chain confirmation & true balance reflection via Blessing RPC
    const offlineConfirmRes = await verifyAndConfirmBlessingTransactionOnChain({
      txHash: validWithdraw.txHash,
      rpcUrl: 'http://127.0.0.1:59999/offline',
    });
    assert.equal(offlineConfirmRes.confirmedOnChain, false);

    // Start a lightweight mock Blessing RPC node to verify on-chain receipt confirmation and true balance sync
    const http = await import('node:http');
    const handleSingle = (payload: { id?: unknown; method?: string; params?: unknown[] }) => {
      const id = payload?.id ?? 1;
      if (payload.method === 'eth_chainId') {
        return { jsonrpc: '2.0', id, result: BLESSING_CHAIN_ID_HEX };
      }
      if (payload.method === 'eth_getBalance') {
        // True on-chain balance: 3.25 BLESS in wei
        return { jsonrpc: '2.0', id, result: '0x' + 3250000000000000000n.toString(16) };
      }
      if (payload.method === 'eth_call') {
        // True on-chain WBLESS balance: 150 WBLESS in 18 decimals (0x821ab0d4414980000 padded to 32 bytes)
        return {
          jsonrpc: '2.0',
          id,
          result: '0x00000000000000000000000000000000000000000000000821ab0d4414980000',
        };
      }
      if (payload.method === 'eth_getTransactionReceipt') {
        const txHashParam =
          Array.isArray(payload.params) && typeof payload.params[0] === 'string'
            ? payload.params[0]
            : validWithdraw.txHash;
        return {
          jsonrpc: '2.0',
          id,
          result: {
            transactionHash: txHashParam,
            transactionIndex: '0x0',
            blockHash: '0x' + 'a'.repeat(64),
            blockNumber: '0x10',
            from: createdWallet.address,
            to: destWallet.address,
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
      return { jsonrpc: '2.0', id, result: '0x1' };
    };

    const rpcServer = http.createServer((req, res) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });
      req.on('end', () => {
        const parsed = JSON.parse(body || '{}');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        if (Array.isArray(parsed)) {
          res.end(JSON.stringify(parsed.map((item) => handleSingle(item))));
        } else {
          res.end(JSON.stringify(handleSingle(parsed)));
        }
      });
    });

    await new Promise<void>((resolve) => rpcServer.listen(0, '127.0.0.1', () => resolve()));
    const addrInfo = rpcServer.address() as { port: number };
    const liveRpcUrl = `http://127.0.0.1:${addrInfo.port}`;

    try {
      const liveConfirm = await verifyAndConfirmBlessingTransactionOnChain({
        txHash: validWithdraw.txHash,
        rpcUrl: liveRpcUrl,
      });
      assert.equal(liveConfirm.confirmedOnChain, true);
      assert.equal(liveConfirm.blockNumber, 16);

      const trueOnChainBalances = await queryBlessingWalletOnChainBalances({
        dataDir: tmpDir,
        playerId: player.id,
        walletAddress: createdWallet.address,
        rpcUrl: liveRpcUrl,
      });
      assert.equal(trueOnChainBalances.syncedFromRpc, true);
      assert.equal(trueOnChainBalances.nativeBlessBalance, 3.25);
      assert.equal(trueOnChainBalances.wblessBalance, 150);
    } finally {
      await new Promise<void>((resolve) => rpcServer.close(() => resolve()));
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Strictly Real On-Chain Balances (BLESS & WBLESS), Self-Healing Credentials, and Per-User Individual File Persistence (player-<uniqueId>.json)', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-per-user-persistence-'));
  try {
    const world = createInitialGalaxyWorld();
    const player = Object.values(world.players)[0];
    assert.ok(player);

    // 1. Create unique in-game wallet for the player
    const walletInfo = createOrGetUniquePlayerInGameWallet({
      player,
      allPlayers: world.players,
      dataDir: tmpDir,
    });
    assert.equal(isValidEvmAddress(walletInfo.address), true);

    // 1b. Verify that if the system shuts down and restarts (or even initializes in a brand-new directory for the same user),
    // the player's internal wallet address and private key NEVER change.
    const restartDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-system-restart-check-'));
    try {
      const worldAfterRestart = createInitialGalaxyWorld();
      const playerAfterRestart = Object.values(worldAfterRestart.players).find(
        (p) => p.id === player.id
      )!;
      assert.ok(playerAfterRestart);

      const walletAfterRestart = createOrGetUniquePlayerInGameWallet({
        player: playerAfterRestart,
        allPlayers: worldAfterRestart.players,
        dataDir: restartDir,
      });
      assert.equal(
        walletAfterRestart.address.toLowerCase(),
        walletInfo.address.toLowerCase(),
        'Player internal wallet address must remain permanently identical after system shutdown/restart'
      );
      assert.equal(
        walletAfterRestart.privateKey.toLowerCase(),
        walletInfo.privateKey.toLowerCase(),
        'Player internal wallet private key must remain permanently identical after system shutdown/restart'
      );
    } finally {
      fs.rmSync(restartDir, { recursive: true, force: true });
    }

    // 2. Simulate a corrupted/stale encrypted envelope while walletMode === 'ingame' -> must self-heal and return the exact same permanent credentials
    player.encryptedInGameWalletVault = 'v1-wallet-corrupted:00:00:00';
    const healedCreds = getPlayerInGameWalletCredentials(player, player.id, tmpDir);
    assert.ok(healedCreds);
    assert.equal(isValidEvmAddress(healedCreds.address), true);
    assert.equal(healedCreds.address.toLowerCase(), walletInfo.address.toLowerCase());
    assert.equal(healedCreds.privateKey.toLowerCase(), walletInfo.privateKey.toLowerCase());
    assert.ok(healedCreds.privateKey.startsWith('0x') && healedCreds.privateKey.length === 66);

    // 3. Verify strictly real on-chain balances: when the configured network returns 0, balances must be 0 even if local cache had stale values
    updateInGameWalletBalanceEntry({
      dataDir: tmpDir,
      playerId: player.id,
      address: healedCreds.address,
      setNativeBless: 999,
      setWbless: 999,
    });

    const zeroRpcBalances = await queryBlessingWalletOnChainBalances({
      dataDir: tmpDir,
      playerId: player.id,
      walletAddress: healedCreds.address,
      rpcUrl: 'http://127.0.0.1:1',
      clientObservedNativeBless: 0,
      clientObservedWbless: 0,
    });
    assert.equal(zeroRpcBalances.nativeBlessBalance, 0);
    assert.equal(zeroRpcBalances.wblessBalance, 0);

    const swapGateAtZero = canExecuteExchangeSwap({
      walletMode: 'ingame',
      isValidAmount: true,
      isBusy: false,
      nativeBlessBalance: zeroRpcBalances.nativeBlessBalance,
      wblessBalance: zeroRpcBalances.wblessBalance,
    });
    assert.equal(swapGateAtZero.allowed, false);

    // When the configured network reports real on-chain balances (e.g. 5.5 BLESS and 120 WBLESS), exact real network amounts are reflected
    const realNetworkBalances = await queryBlessingWalletOnChainBalances({
      dataDir: tmpDir,
      playerId: player.id,
      walletAddress: healedCreds.address,
      rpcUrl: 'http://127.0.0.1:1',
      clientObservedNativeBless: 5.5,
      clientObservedWbless: 120,
    });
    assert.equal(realNetworkBalances.nativeBlessBalance, 5.5);
    assert.equal(realNetworkBalances.wblessBalance, 120);

    // Verify swap gate and withdraw gate are both enabled now that real on-chain BLESS & WBLESS are present on the address
    const swapGate = canExecuteExchangeSwap({
      walletMode: 'ingame',
      isValidAmount: true,
      isBusy: false,
      nativeBlessBalance: realNetworkBalances.nativeBlessBalance,
      wblessBalance: realNetworkBalances.wblessBalance,
    });
    assert.equal(swapGate.allowed, true);
    assert.equal(swapGate.hasBothRequiredDeposits, true);

    const withdrawGate = canWithdrawFromInGameWallet({
      walletMode: 'ingame',
      hasCreatedInGameWallet: true,
      asset: 'WBLESS',
      amount: 50,
      destinationAddress: '0x1111111111111111111111111111111111111111',
      sourceAddress: healedCreds.address,
      nativeBlessBalance: realNetworkBalances.nativeBlessBalance,
      wblessBalance: realNetworkBalances.wblessBalance,
      isBusy: false,
    });
    assert.equal(withdrawGate.allowed, true);

    // 4. Add ships to the player and save the player's individual data file identified by unique ID
    player.blocks = 950;
    player.crystals = 4200;
    world.ships.push({
      ...world.ships[0],
      id: 'ship-custom-persisted-1',
      ownerId: player.id,
      ownerName: player.username,
      baseId: player.baseId || world.bases[0].id,
      energy: 1400,
      maxEnergy: 1400,
      isPirate: false,
      isTitanus: false,
      isBlessCarrier: false,
    });

    const savedRecord = savePlayerIndividualDataFile({
      world,
      playerId: player.id,
      dataDir: tmpDir,
      activityAction: 'test_save_individual',
    });
    assert.ok(savedRecord);

    const expectedFilePath = getPlayerIndividualDataFilePath(tmpDir, player.id);
    assert.equal(fs.existsSync(expectedFilePath), true);

    const loadedBundle = loadPlayerIndividualDataFile(tmpDir, player.id);
    assert.ok(loadedBundle);
    assert.equal(loadedBundle.uniquePlayerId, player.id);
    assert.equal(loadedBundle.account.blocks, 950);
    assert.equal(loadedBundle.account.crystals, 4200);
    assert.equal(loadedBundle.walletData.nativeBlessBalance, 5.5);
    assert.equal(loadedBundle.walletData.wblessBalance, 120);
    assert.ok(loadedBundle.ownedShips.some((s) => s.id === 'ship-custom-persisted-1'));

    // 5. Simulate a fresh world reset and restore from the per-user individual files -> player's ships, base, resources, and wallet balances must be restored intact!
    const freshWorld = createInitialGalaxyWorld();
    const restoredCount = restoreAllPlayersFromIndividualFiles(freshWorld, tmpDir);
    assert.ok(restoredCount >= 1);
    assert.equal(freshWorld.players[player.id].blocks, 950);
    assert.equal(freshWorld.players[player.id].crystals, 4200);
    assert.ok(freshWorld.ships.some((s) => s.id === 'ship-custom-persisted-1'));

    const restoredBalances = await queryBlessingWalletOnChainBalances({
      dataDir: tmpDir,
      playerId: player.id,
      walletAddress: healedCreds.address,
      rpcUrl: 'http://127.0.0.1:1',
    });
    assert.equal(restoredBalances.nativeBlessBalance, 5.5);
    assert.equal(restoredBalances.wblessBalance, 120);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('initial base purchase costs 300,000 Block (1 Harvester, 3 random warships, 2 random defenses), new players start with 0 Block, and destroyed base reconstruction costs 100,000 Block (1h recovery, 1 Harvester, 1 random defense, 1 random warship, 2-day truce, 3-day deadline)', () => {
  // 1. New player starts with 0 Block (removed 200 Block start)
  assert.equal(INITIAL_PLAYER_BLOCKS, 0);

  // 2. Initial base purchase costs 300,000 Block and spawns 1 Recolector, 3 random warships, and 2 random defenses
  assert.equal(BASE_INITIAL_PURCHASE_COST_BLOCKS, 300_000);
  assert.equal(BASE_PURCHASE_HARVESTER_COUNT, 1);
  assert.equal(BASE_PURCHASE_RANDOM_WARSHIP_COUNT, 3);
  assert.equal(BASE_PURCHASE_RANDOM_DEFENSE_COUNT, 2);

  const world = createInitialGalaxyWorld();
  const unclaimedBase = world.bases.find((b) => !b.ownerId);
  assert.ok(unclaimedBase);
  assert.equal(unclaimedBase.acquireCostBlocks, 300_000);

  const purchaseKit = rollInitialBasePurchaseKit();
  assert.deepEqual(purchaseKit.harvesterTypeIds, ['recolector']);
  assert.equal(purchaseKit.warshipTypeIds.length, 3);
  for (const wType of purchaseKit.warshipTypeIds) {
    assert.ok(WARSHIP_TYPE_IDS.includes(wType));
  }
  assert.equal(purchaseKit.defenseTypeIds.length, 2);
  for (const dType of purchaseKit.defenseTypeIds) {
    assert.ok(ALL_DEFENSE_TYPE_IDS.includes(dType));
  }

  // 3. Rebuilding a destroyed base by the same owner costs 100,000 Block, takes 1 hour recovery, grants 2-day truce, and has a 3-day window
  assert.equal(BASE_REBUILD_COST_BLOCKS, 100_000);
  assert.equal(BASE_REBUILD_HARVESTER_COUNT, 1);
  assert.equal(BASE_REBUILD_RANDOM_WARSHIP_COUNT, 1);
  assert.equal(BASE_REBUILD_RANDOM_DEFENSE_COUNT, 1);
  assert.equal(BASE_REBUILD_RECOVERY_DURATION_MS, 60 * 60 * 1000); // 1 hour
  assert.equal(BASE_REBUILD_TRUCE_DURATION_MS, 2 * 24 * 60 * 60 * 1000); // 2 days
  assert.equal(BASE_RECONSTRUCTION_WINDOW_MS, 3 * 24 * 60 * 60 * 1000); // 3 days

  const rebuildKit = rollRebuiltBaseKit();
  assert.deepEqual(rebuildKit.harvesterTypeIds, ['recolector']);
  assert.equal(rebuildKit.warshipTypeIds.length, 1);
  assert.ok(WARSHIP_TYPE_IDS.includes(rebuildKit.warshipTypeIds[0]));
  assert.equal(rebuildKit.defenseTypeIds.length, 1);
  assert.ok(ALL_DEFENSE_TYPE_IDS.includes(rebuildKit.defenseTypeIds[0]));

  // 4. Lifecycle of destroyed base: within 3-day window -> can pay rebuild
  const destroyedAt = 1_000_000_000;
  const withinWindow = getDestroyedBaseReconstructionStatus({
    isDestroyed: true,
    destroyedAt,
    rebuildStartedAt: null,
    rebuildCompletesAt: null,
    nowMs: destroyedAt + 2 * 24 * 60 * 60 * 1000, // 2 days elapsed
  });
  assert.equal(withinWindow.canOwnerPayRebuild, true);
  assert.equal(withinWindow.expiredThreeDayWindow, false);
  assert.equal(withinWindow.remainingWindowMs, 1 * 24 * 60 * 60 * 1000);

  // After paying 100,000 Block: 1-hour recovery in progress
  const paidAt = destroyedAt + 1 * 24 * 60 * 60 * 1000;
  const rebuildCompletesAt = paidAt + BASE_REBUILD_RECOVERY_DURATION_MS;
  const duringRecovery = getDestroyedBaseReconstructionStatus({
    isDestroyed: true,
    destroyedAt,
    rebuildStartedAt: paidAt,
    rebuildCompletesAt,
    nowMs: paidAt + 30 * 60 * 1000, // 30 minutes into 1h recovery
  });
  assert.equal(duringRecovery.isRebuilding, true);
  assert.equal(duringRecovery.rebuildCompleted, false);
  assert.equal(duringRecovery.remainingRebuildMs, 30 * 60 * 1000);

  // After 1 hour completes -> rebuildCompleted is true
  const afterOneHour = getDestroyedBaseReconstructionStatus({
    isDestroyed: true,
    destroyedAt,
    rebuildStartedAt: paidAt,
    rebuildCompletesAt,
    nowMs: rebuildCompletesAt,
  });
  assert.equal(afterOneHour.isRebuilding, false);
  assert.equal(afterOneHour.rebuildCompleted, true);

  // If 3 days pass without paying -> expiredThreeDayWindow is true (owner loses base and it becomes free)
  const expiredWindow = getDestroyedBaseReconstructionStatus({
    isDestroyed: true,
    destroyedAt,
    rebuildStartedAt: null,
    rebuildCompletesAt: null,
    nowMs: destroyedAt + BASE_RECONSTRUCTION_WINDOW_MS,
  });
  assert.equal(expiredWindow.expiredThreeDayWindow, true);
  assert.equal(expiredWindow.canOwnerPayRebuild, false);
  assert.equal(expiredWindow.remainingWindowMs, 0);
});

test('Ranking system: Battle points (solo destroy = 20 pts; multi-attacker = 10, 7, 5, 3, 1 pts) and 4 sections filtering strictly to existing players who own a base', () => {
  assert.equal(BATTLE_RANKING_SOLO_DESTROY_POINTS, 20);
  assert.deepEqual(BATTLE_RANKING_MULTI_PLACE_POINTS, [10, 7, 5, 3]);
  assert.equal(BATTLE_RANKING_MULTI_OTHER_POINTS, 1);

  // 1. Solo attacker destroying a base with nobody else -> receives 20 points
  const soloAwards = calculateBaseDestructionBattleRankingPoints({
    attackerPoints: { 'player-solo': 140 },
    fallbackKillerId: 'player-solo',
    victimId: 'victim-1',
  });
  const soloList = Object.values(soloAwards);
  assert.equal(soloList.length, 1);
  assert.equal(soloList[0].playerId, 'player-solo');
  assert.equal(soloList[0].rankPlace, 1);
  assert.equal(soloList[0].awardedBattlePoints, 20);

  // 2. Multiple attackers damaging a base -> 1st gets 10, 2nd gets 7, 3rd gets 5, 4th gets 3, 5th and 6th get 1
  const multiAwards = calculateBaseDestructionBattleRankingPoints({
    attackerPoints: {
      'p-third': 90,
      'p-first': 320,
      'p-fifth': 25,
      'p-second': 180,
      'p-sixth': 10,
      'p-fourth': 50,
      'victim-1': 999, // Victim self-entry is ignored
    },
    fallbackKillerId: 'p-first',
    victimId: 'victim-1',
  });
  const multiList = Object.values(multiAwards).sort((a, b) => a.rankPlace - b.rankPlace);
  assert.equal(multiList.length, 6);
  assert.deepEqual(
    multiList.map((a) => ({
      playerId: a.playerId,
      rankPlace: a.rankPlace,
      pts: a.awardedBattlePoints,
    })),
    [
      { playerId: 'p-first', rankPlace: 1, pts: 10 },
      { playerId: 'p-second', rankPlace: 2, pts: 7 },
      { playerId: 'p-third', rankPlace: 3, pts: 5 },
      { playerId: 'p-fourth', rankPlace: 4, pts: 3 },
      { playerId: 'p-fifth', rankPlace: 5, pts: 1 },
      { playerId: 'p-sixth', rankPlace: 6, pts: 1 },
    ]
  );

  // 3. Ranking lists (Batallas, Cantidad de Block, Cantidad de Crystal, Cantidad de naves de batalla)
  // Only include players that currently exist in the game AND own a base
  const world = createInitialGalaxyWorld();
  const baseA = world.bases[0];
  const baseB = world.bases[1];
  baseA.ownerId = 'cmd-alpha';
  baseA.ownerName = 'Alpha';
  baseB.ownerId = 'cmd-beta';
  baseB.ownerName = 'Beta';

  const templatePlayer = Object.values(world.players)[0];
  world.players = {
    'cmd-alpha': {
      ...templatePlayer,
      id: 'cmd-alpha',
      username: 'Alpha',
      baseId: baseA.id,
      battleScore: 37,
      blocks: 500_000,
      crystals: 4_000,
    },
    'cmd-beta': {
      ...templatePlayer,
      id: 'cmd-beta',
      username: 'Beta',
      baseId: baseB.id,
      battleScore: 60,
      blocks: 120_000,
      crystals: 9_500,
    },
    'cmd-baseless': {
      ...templatePlayer,
      id: 'cmd-baseless',
      username: 'SinBase',
      baseId: null, // No base -> must NOT appear in any ranking list
      battleScore: 999,
      blocks: 9_999_999,
      crystals: 9_999_999,
    },
  };

  world.ships = [
    {
      ...world.ships[0],
      id: 'ship-a-1',
      ownerId: 'cmd-alpha',
      baseId: baseA.id,
      typeId: 'interceptor',
      energy: 500,
      isPirate: false,
      isTitanus: false,
      isBlessCarrier: false,
    },
    {
      ...world.ships[0],
      id: 'ship-a-2',
      ownerId: 'cmd-alpha',
      baseId: baseA.id,
      typeId: 'cruser',
      energy: 1500,
      isPirate: false,
      isTitanus: false,
      isBlessCarrier: false,
    },
    {
      ...world.ships[0],
      id: 'ship-a-harv',
      ownerId: 'cmd-alpha',
      baseId: baseA.id,
      typeId: 'recolector', // Harvester is NOT counted as warship
      energy: 600,
      isPirate: false,
      isTitanus: false,
      isBlessCarrier: false,
    },
    {
      ...world.ships[0],
      id: 'ship-b-1',
      ownerId: 'cmd-beta',
      baseId: baseB.id,
      typeId: 'nebula_destroyer',
      energy: 900,
      isPirate: false,
      isTitanus: false,
      isBlessCarrier: false,
    },
  ];

  const rankings = buildGalaxyPlayerRankings({
    players: world.players,
    bases: [baseA, baseB],
    ships: world.ships,
  });

  // Player without base ('cmd-baseless') must never appear in any of the 4 lists
  for (const list of [rankings.battles, rankings.blocks, rankings.crystals, rankings.warships]) {
    assert.equal(list.length, 2);
    assert.equal(
      list.some((item) => item.playerId === 'cmd-baseless'),
      false
    );
  }

  // Battles order: Beta (60) > Alpha (37)
  assert.equal(rankings.battles[0].playerId, 'cmd-beta');
  assert.equal(rankings.battles[0].score, 60);
  assert.equal(rankings.battles[1].playerId, 'cmd-alpha');
  assert.equal(rankings.battles[1].score, 37);

  // Blocks order: Alpha (500,000) > Beta (120,000)
  assert.equal(rankings.blocks[0].playerId, 'cmd-alpha');
  assert.equal(rankings.blocks[0].score, 500_000);

  // Crystals order: Beta (9,500) > Alpha (4,000)
  assert.equal(rankings.crystals[0].playerId, 'cmd-beta');
  assert.equal(rankings.crystals[0].score, 9_500);

  // Warships order: Alpha (2 warships; harvester excluded) > Beta (1 warship)
  assert.equal(rankings.warships[0].playerId, 'cmd-alpha');
  assert.equal(rankings.warships[0].score, 2);
  assert.equal(rankings.warships[1].playerId, 'cmd-beta');
  assert.equal(rankings.warships[1].score, 1);
});

test('Single Admin User & Encrypted /admin Dashboard: single admin root, username change, blockchain network edit/add, token contract edit, native-currency-only mode, and encrypted disk storage', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-single-admin-vault-test-'));
  try {
    // 1. Default status before password is set: default network is Blessing (797966)
    const initialStatus = getAdminPublicStatus(tmpDir);
    assert.equal(initialStatus.hasPasswordSet, false);
    assert.equal(initialStatus.username, 'admin');
    const initialBc = getPublicActiveBlockchainConfig(tmpDir);
    assert.equal(initialBc.chainId, BLESSING_CHAIN_ID);
    assert.equal(initialBc.useNativeCurrencyOnly, false);

    // 2. First login sets and locks the single admin password encrypted on disk
    const setupRes = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      password: 'MasterKey9988!',
      username: 'admin',
    });
    assert.equal(setupRes.authenticated, true);
    assert.equal(setupRes.isInitialSetup, true);
    assert.ok(setupRes.sessionToken && setupRes.sessionToken.length > 20);

    // Wrong password must be rejected
    const badRes = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      password: 'WrongPassword123',
    });
    assert.equal(badRes.authenticated, false);
    assert.ok(badRes.error?.includes('Clave de administrador incorrecta'));

    // Verify encrypted file on disk is NOT plaintext JSON
    const encFilePath = path.join(tmpDir, 'admin-dashboard-vault.enc');
    assert.equal(fs.existsSync(encFilePath), true);
    const rawDiskContent = fs.readFileSync(encFilePath, 'utf8');
    assert.equal(rawDiskContent.includes('MasterKey9988!'), false);
    assert.equal(rawDiskContent.includes('SINGLE_ADMIN_ROOT'), false);

    // 3. Single admin can change username to any other username
    const profileUpdated = updateSingleAdminProfile({
      dataDir: tmpDir,
      sessionToken: setupRes.sessionToken || '',
      newUsername: 'SupremoAdminGalactico',
    });
    assert.equal(profileUpdated.ok, true);
    assert.equal(profileUpdated.username, 'SupremoAdminGalactico');
    assert.equal(getAdminPublicStatus(tmpDir).username, 'SupremoAdminGalactico');

    // 4. Single admin can edit and add blockchain networks, change token contract, or set useNativeCurrencyOnly = true
    const activeToken = profileUpdated.sessionToken || setupRes.sessionToken || '';
    const netUpdated = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: activeToken,
      upsertNetwork: {
        id: 'custom-aurora-net',
        networkName: 'Blessing Custom Node',
        chainId: 797966,
        rpcUrl: 'http://192.168.100.35:3000/api/rpc/aurora/797966',
        currencySymbol: 'BLESS',
        blockExplorerUrl: 'http://192.168.100.42:4000',
      },
      activeNetworkId: 'custom-aurora-net',
      tokenContractAddress: '0x1234567890123456789012345678901234567890',
      tokenSymbol: 'XBLESS',
      tokenDecimals: 18,
      useNativeCurrencyOnly: true,
    });
    assert.equal(netUpdated.ok, true);
    assert.equal(netUpdated.config.activeNetworkId, 'custom-aurora-net');
    assert.equal(netUpdated.config.useNativeCurrencyOnly, true);

    const publicBc = getPublicActiveBlockchainConfig(tmpDir);
    assert.equal(publicBc.networkName, 'Blessing Custom Node');
    assert.equal(publicBc.useNativeCurrencyOnly, true);

    // 5. When useNativeCurrencyOnly is true, canExecuteExchangeSwap does NOT require any token balance—only native currency!
    const nativeOnlySwapCheck = canExecuteExchangeSwap({
      walletMode: 'ingame',
      isValidAmount: true,
      nativeBlessBalance: 10,
      wblessBalance: 0, // 0 token balance!
      direction: 'wbless_to_block',
      inputAmount: 5,
      useNativeCurrencyOnly: true,
      currencySymbol: 'BLESS',
    });
    assert.equal(nativeOnlySwapCheck.allowed, true);
    assert.equal(nativeOnlySwapCheck.hasWblessDeposit, true);
    assert.equal(nativeOnlySwapCheck.hasBothRequiredDeposits, true);

    // Reload vault from disk to verify persistence and cryptographic seal
    const reloadedVault = loadOrInitEncryptedAdminVault(tmpDir);
    assert.equal(reloadedVault.adminId, 'SINGLE_ADMIN_ROOT');
    assert.equal(reloadedVault.username, 'SupremoAdminGalactico');
    assert.equal(reloadedVault.config.useNativeCurrencyOnly, true);
    assert.equal(verifyAdminSessionToken(tmpDir, activeToken), true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Exchange minimums (25,000 Block -> Token, 1 Token -> Block, editable by admin in /admin) and 5-day automatic silent deletion of empty players (no Token, Base, Block, Ships, or Defenses) with prior Inbox warning message', () => {
  // 1. Default exchange minimums: 25,000 Block to exchange for Token, 1 Token to exchange for Block
  assert.equal(DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP, 25_000);
  assert.equal(DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP, 1);

  // Below 25,000 Block for block_to_wbless is rejected in both ingame and external modes
  const belowMinBlockIngame = canExecuteExchangeSwap({
    walletMode: 'ingame',
    isValidAmount: true,
    nativeBlessBalance: 5,
    wblessBalance: 10,
    direction: 'block_to_wbless',
    inputAmount: 24_999,
    playerBlocks: 100_000,
  });
  assert.equal(belowMinBlockIngame.allowed, false);
  assert.ok(belowMinBlockIngame.reason?.includes('25,000'));

  const atMinBlockIngame = canExecuteExchangeSwap({
    walletMode: 'ingame',
    isValidAmount: true,
    nativeBlessBalance: 5,
    wblessBalance: 10,
    direction: 'block_to_wbless',
    inputAmount: 25_000,
    playerBlocks: 100_000,
  });
  assert.equal(atMinBlockIngame.allowed, true);

  // Below 1 Token for wbless_to_block is rejected in both ingame and external modes
  const belowMinTokenExternal = canExecuteExchangeSwap({
    walletMode: 'external',
    isValidAmount: true,
    hasExternalWalletConnected: true,
    nativeBlessBalance: 2,
    wblessBalance: 5,
    direction: 'wbless_to_block',
    inputAmount: 0.5,
  });
  assert.equal(belowMinTokenExternal.allowed, false);
  assert.ok(belowMinTokenExternal.reason?.includes('1'));

  const atMinTokenExternal = canExecuteExchangeSwap({
    walletMode: 'external',
    isValidAmount: true,
    hasExternalWalletConnected: true,
    nativeBlessBalance: 2,
    wblessBalance: 5,
    direction: 'wbless_to_block',
    inputAmount: 1,
  });
  assert.equal(atMinTokenExternal.allowed, true);

  // 2. Admin can edit minBlockToTokenSwap and minTokenToBlockSwap in encrypted /admin dashboard
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-min-swap-and-purge-test-'));
  try {
    const authRes = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      password: 'AdminVaultKey777!',
    });
    assert.equal(authRes.authenticated, true);
    const defaultPublicCfg = getPublicActiveBlockchainConfig(tmpDir);
    assert.equal(defaultPublicCfg.minBlockToTokenSwap, 25_000);
    assert.equal(defaultPublicCfg.minTokenToBlockSwap, 1);

    const updatedMinCfg = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: authRes.sessionToken || '',
      minBlockToTokenSwap: 50_000,
      minTokenToBlockSwap: 2.5,
    });
    assert.equal(updatedMinCfg.ok, true);
    assert.equal(updatedMinCfg.config.minBlockToTokenSwap, 50_000);
    assert.equal(updatedMinCfg.config.minTokenToBlockSwap, 2.5);

    const updatedPublicCfg = getPublicActiveBlockchainConfig(tmpDir);
    assert.equal(updatedPublicCfg.minBlockToTokenSwap, 50_000);
    assert.equal(updatedPublicCfg.minTokenToBlockSwap, 2.5);

    // Custom admin minimums are enforced by canExecuteExchangeSwap
    const customBlockCheck = canExecuteExchangeSwap({
      walletMode: 'external',
      isValidAmount: true,
      hasExternalWalletConnected: true,
      direction: 'block_to_wbless',
      inputAmount: 30_000,
      playerBlocks: 100_000,
      minBlockToTokenSwap: updatedPublicCfg.minBlockToTokenSwap,
      minTokenToBlockSwap: updatedPublicCfg.minTokenToBlockSwap,
    });
    assert.equal(customBlockCheck.allowed, false);

    // 3. 5-day automatic silent deletion of empty players (no Token, no Base, no Block, no Ships, no Defenses) with prior Inbox warning
    assert.equal(EMPTY_PLAYER_AUTO_DELETE_DAYS, 5);
    assert.equal(EMPTY_PLAYER_AUTO_DELETE_TIMEOUT_MS, 5 * 24 * 60 * 60 * 1000);

    const t0 = 1_700_000_000_000;
    const world = createInitialGalaxyWorld();
    const baseTemplatePlayer = Object.values(world.players)[0];

    // Add an empty player (0 Token, no Base, 0 Block, 0 Ships, 0 Defenses)
    const emptyPlayerId = 'player-empty-test-1';
    world.players[emptyPlayerId] = {
      ...baseTemplatePlayer,
      id: emptyPlayerId,
      username: 'InactivoSinNada',
      baseId: null,
      blocks: 0,
      crystals: 0,
      emptyAccountSince: null,
      emptyAccountWarningSent: false,
    };

    // Save their individual file on disk to verify complete disk removal after 5 days
    savePlayerIndividualDataFile({
      dataDir: tmpDir,
      world,
      playerId: emptyPlayerId,
      activityAction: 'register_empty_player',
    });
    const emptyPlayerDiskFile = getPlayerIndividualDataFilePath(tmpDir, emptyPlayerId);
    assert.equal(fs.existsSync(emptyPlayerDiskFile), true);

    // First evaluation at t0: player has no Token, Base, Block, Ships, or Defenses -> receives Inbox warning and starts 5-day timer
    const firstPass = processEmptyPlayersWarningAndAutoPurge({
      world,
      dataDir: tmpDir,
      nowMs: t0,
    });
    assert.deepEqual(firstPass.warnedPlayerIds, [emptyPlayerId]);
    assert.equal(firstPass.deletedPlayerIds.length, 0);
    assert.equal(world.players[emptyPlayerId].emptyAccountSince, t0);
    assert.equal(world.players[emptyPlayerId].emptyAccountWarningSent, true);

    const inboxWarningMsg = (world.messages || []).find(
      (m) => m.id === `empty-account-warning-${emptyPlayerId}` && m.recipientId === emptyPlayerId
    );
    assert.ok(inboxWarningMsg, 'Player must receive a warning message in their personal Inbox');
    assert.ok(inboxWarningMsg.body.includes('5 días'));

    // After 3 days (still empty): player is not yet deleted
    const day3Pass = processEmptyPlayersWarningAndAutoPurge({
      world,
      dataDir: tmpDir,
      nowMs: t0 + 3 * 24 * 60 * 60 * 1000,
    });
    assert.equal(day3Pass.deletedPlayerIds.length, 0);
    assert.ok(world.players[emptyPlayerId]);

    // If the player obtains any asset (e.g. 100 Block or 1 Token) before 5 days, timer resets and warning is cleared
    world.players[emptyPlayerId].blocks = 100;
    const recoveredPass = processEmptyPlayersWarningAndAutoPurge({
      world,
      dataDir: tmpDir,
      nowMs: t0 + 4 * 24 * 60 * 60 * 1000,
    });
    assert.equal(recoveredPass.deletedPlayerIds.length, 0);
    assert.equal(world.players[emptyPlayerId].emptyAccountSince, null);
    assert.equal(world.players[emptyPlayerId].emptyAccountWarningSent, false);

    // Player loses all assets again at t1 -> new warning sent -> 5 full days pass with 0 assets -> silently and completely deleted from world and disk!
    const t1 = t0 + 5 * 24 * 60 * 60 * 1000;
    world.players[emptyPlayerId].blocks = 0;
    processEmptyPlayersWarningAndAutoPurge({
      world,
      dataDir: tmpDir,
      nowMs: t1,
    });
    assert.equal(world.players[emptyPlayerId].emptyAccountSince, t1);

    const purgePass = processEmptyPlayersWarningAndAutoPurge({
      world,
      dataDir: tmpDir,
      nowMs: t1 + EMPTY_PLAYER_AUTO_DELETE_TIMEOUT_MS,
    });
    assert.deepEqual(purgePass.deletedPlayerIds, [emptyPlayerId]);
    assert.equal(world.players[emptyPlayerId], undefined);
    assert.equal(fs.existsSync(emptyPlayerDiskFile), false);
    assert.equal(
      (world.messages || []).some(
        (m) => m.recipientId === emptyPlayerId || m.senderId === emptyPlayerId
      ),
      false
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Admin Test Mode (bots on unowned bases, disabled by default, Easy/Medium/Hard intelligence, bot removal & achievement purge on purchase) and Bless 2 (24h Ranking Reward Ship, top 7 in Batallas/Block/Warships, 15/12/10/7/5/3/1 BLOCK, 15% smaller rounded green-red hull, size-17 speed-500 couriers)', () => {
  // 1. Test Mode defaults & Admin configuration persistence
  assert.equal(DEFAULT_TEST_MODE_ENABLED, false);
  assert.equal(DEFAULT_TEST_MODE_BOT_DIFFICULTY, 'medium');
  assert.equal(normalizeTestModeBotDifficulty('easy'), 'easy');
  assert.equal(normalizeTestModeBotDifficulty('hard'), 'hard');
  assert.equal(normalizeTestModeBotDifficulty('invalid'), 'medium');

  const easyProfile = getTestModeBotBehaviorProfile('easy');
  const mediumProfile = getTestModeBotBehaviorProfile('medium');
  const hardProfile = getTestModeBotBehaviorProfile('hard');

  assert.ok(hardProfile.intelligenceScore > mediumProfile.intelligenceScore);
  assert.ok(mediumProfile.intelligenceScore > easyProfile.intelligenceScore);
  assert.ok(hardProfile.decisionIntervalMs < mediumProfile.decisionIntervalMs);
  assert.ok(mediumProfile.decisionIntervalMs < easyProfile.decisionIntervalMs);
  assert.ok(hardProfile.maxTargetWarships > mediumProfile.maxTargetWarships);
  assert.ok(mediumProfile.maxTargetWarships > easyProfile.maxTargetWarships);
  assert.equal(easyProfile.canUpgradeBaseAndFleet, false);
  assert.equal(mediumProfile.canUpgradeBaseAndFleet, true);
  assert.equal(hardProfile.canUpgradeBaseAndFleet, true);
  assert.equal(hardProfile.canUnlockCruiserPowers, true);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-test-mode-and-bless2-'));
  try {
    const authRes = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      password: 'AdminTestModeKey888!',
    });
    assert.equal(authRes.authenticated, true);
    assert.equal(getPublicActiveBlockchainConfig(tmpDir).testModeEnabled, false);
    assert.equal(getPublicActiveBlockchainConfig(tmpDir).testModeBotDifficulty, 'medium');

    const updatedAdmin = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: authRes.sessionToken || '',
      testModeEnabled: true,
      testModeBotDifficulty: 'hard',
    });
    assert.equal(updatedAdmin.ok, true);
    assert.equal(updatedAdmin.config.testModeEnabled, true);
    assert.equal(updatedAdmin.config.testModeBotDifficulty, 'hard');
    assert.equal(getPublicActiveBlockchainConfig(tmpDir).testModeEnabled, true);
    assert.equal(getPublicActiveBlockchainConfig(tmpDir).testModeBotDifficulty, 'hard');

    // 2. Test Mode bot synchronization & bot removal + achievement purge when a human buys the base
    const world = createInitialGalaxyWorld();
    const firstBase = world.bases[0];

    // When Test Mode is disabled (default), syncTestModeBotsOnWorld removes all bots from unowned bases
    syncTestModeBotsOnWorld(world, false, 'medium');
    assert.equal(firstBase.ownerId, null);
    assert.equal(firstBase.isAiFaction, false);
    assert.equal(
      Object.keys(world.players).filter((id) => id.startsWith('faction-')).length,
      0
    );

    // When Test Mode is enabled by Admin, every free base gets a bot playing like a human
    syncTestModeBotsOnWorld(world, true, 'hard');
    const refreshedFirstBase = world.bases[0];
    assert.equal(refreshedFirstBase.isAiFaction, true);
    const botId = String(refreshedFirstBase.ownerId || '');
    assert.ok(botId.startsWith('faction-'));
    const botAccount = world.players[botId];
    assert.ok(botAccount);
    botAccount.battleScore = 85;
    botAccount.kills = 19;
    botAccount.basesConquered = 3;

    // Human buys the bot-occupied base -> bot is removed and all bot achievements/ships/defenses are cleared
    purgeBotAndClearAchievementsOnBasePurchase(world, refreshedFirstBase);
    assert.equal(world.players[botId], undefined);
    assert.equal(refreshedFirstBase.ownerId, null);
    assert.equal(refreshedFirstBase.isAiFaction, false);
    assert.equal(refreshedFirstBase.defenses.length, 0);
    assert.equal(
      world.ships.filter((s) => s.baseId === refreshedFirstBase.id || s.ownerId === botId).length,
      0
    );

    // 3. Bless 2 (Every 24h Ranking Reward Ship) specifications & reward calculation
    assert.equal(BLESS2_SHIP_NAME, 'Bless 2');
    assert.equal(BLESS2_SPAWN_INTERVAL_MS, 24 * 60 * 60 * 1000);
    assert.equal(BLESS2_SHIP_SIZE_FACTOR_VS_BLESS, 0.85);
    assert.equal(
      BLESS2_SHIP_VISUAL_RADIUS,
      Number((BLESS_SHIP_VISUAL_RADIUS * 0.85).toFixed(2))
    );
    assert.equal(BLESS2_COURIER_VISUAL_RADIUS, 17);
    assert.equal(BLESS2_COURIER_SPEED, 500);
    assert.deepEqual(BLESS2_RANKING_REWARDS_BY_PLACE, [15, 12, 10, 7, 5, 3, 1]);
    assert.deepEqual(BLESS2_REWARD_SECTIONS, ['battles', 'blocks', 'warships', 'destroyed_units']);

    assert.equal(getBless2RewardForRankPlace(1), 15);
    assert.equal(getBless2RewardForRankPlace(2), 12);
    assert.equal(getBless2RewardForRankPlace(3), 10);
    assert.equal(getBless2RewardForRankPlace(4), 7);
    assert.equal(getBless2RewardForRankPlace(5), 5);
    assert.equal(getBless2RewardForRankPlace(6), 3);
    assert.equal(getBless2RewardForRankPlace(7), 1);
    assert.equal(getBless2RewardForRankPlace(8), 0);

    // Build 8 players with bases and distinct scores in Batallas, Block, Warships, and Destroyed Units
    syncTestModeBotsOnWorld(world, false, 'medium');
    for (let idx = 0; idx < 8; idx++) {
      const pid = `rank-cmd-${idx + 1}`;
      const base = world.bases[idx];
      base.ownerId = pid;
      base.ownerName = `Commander${idx + 1}`;
      base.isAiFaction = false;
      world.players[pid] = {
        id: pid,
        username: `Commander${idx + 1}`,
        passwordHash: 'hash',
        blocks: (8 - idx) * 1000, // Commander1 has 8000 (1st in Block), Commander7 has 2000 (7th), Commander8 has 1000 (8th)
        crystals: 500,
        baseId: base.id,
        kills: (8 - idx) * 5,
        destroyedUnitsCount: (8 - idx) * 5, // Commander1 has 40 (1st in Destroyed Units) .. Commander7 has 10 (7th), Commander8 has 5 (8th)
        basesConquered: 0,
        battleScore: (8 - idx) * 10, // Commander1 has 80 (1st in Batallas) .. Commander7 has 20 (7th), Commander8 has 10 (8th)
        unlockedCruiserPowers: [],
        declaredWarOnIds: [],
        alliedPlayerIds: [],
        pendingAllianceRequestsFrom: [],
        createdAt: 1000,
        lastSeenAt: 1000,
        isOnline: true,
      };
      // Give each player (8 - idx) warships
      for (let w = 0; w < 8 - idx; w++) {
        world.ships.push({
          id: `ship-${pid}-${w}`,
          ownerId: pid,
          ownerName: `Commander${idx + 1}`,
          baseId: base.id,
          typeId: 'interceptor',
          level: 1,
          x: base.x + 120,
          y: base.y + 120,
          vx: 0,
          vy: 0,
          angle: 0,
          targetX: null,
          targetY: null,
          targetBaseId: null,
          order: 'defend',
          energy: 100,
          maxEnergy: 100,
          power: 20,
          speed: 150,
          evasion: 0.1,
          accuracy: 0.85,
          cargoCrystals: 0,
          cargoCapacity: 0,
          miningStartedAt: null,
          depositingStartedAt: null,
          equippedPowers: [],
          activePowerId: null,
          activePowerUntil: 0,
          powerCooldownUntil: {},
          lastAttackAt: 0,
        });
      }
    }

    const rankingSnap = buildGalaxyPlayerRankings({
      players: world.players,
      bases: world.bases,
      ships: world.ships,
    });
    assert.equal(rankingSnap.destroyed_units.length, 8);
    assert.equal(rankingSnap.destroyed_units[0].playerId, 'rank-cmd-1');
    assert.equal(rankingSnap.destroyed_units[0].destroyedUnitsCount, 40);

    const dispatches = calculateBless2RankingRewardDispatches(rankingSnap);

    // Commander 1 holds 1st place in all 4 sections (15 * 4 = 60 BLOCK)
    assert.equal(dispatches.dispatchesByPlayer['rank-cmd-1']?.totalRewardBlocks, 60);
    // Commander 2 holds 2nd place in all 4 sections (12 * 4 = 48 BLOCK)
    assert.equal(dispatches.dispatchesByPlayer['rank-cmd-2']?.totalRewardBlocks, 48);
    // Commander 3 holds 3rd place in all 4 sections (10 * 4 = 40 BLOCK)
    assert.equal(dispatches.dispatchesByPlayer['rank-cmd-3']?.totalRewardBlocks, 40);
    // Commander 4 holds 4th place in all 4 sections (7 * 4 = 28 BLOCK)
    assert.equal(dispatches.dispatchesByPlayer['rank-cmd-4']?.totalRewardBlocks, 28);
    // Commander 5 holds 5th place in all 4 sections (5 * 4 = 20 BLOCK)
    assert.equal(dispatches.dispatchesByPlayer['rank-cmd-5']?.totalRewardBlocks, 20);
    // Commander 6 holds 6th place in all 4 sections (3 * 4 = 12 BLOCK)
    assert.equal(dispatches.dispatchesByPlayer['rank-cmd-6']?.totalRewardBlocks, 12);
    // Commander 7 holds 7th place in all 4 sections (1 * 4 = 4 BLOCK)
    assert.equal(dispatches.dispatchesByPlayer['rank-cmd-7']?.totalRewardBlocks, 4);
    // Commander 8 is in 8th place -> 0 BLOCK and no courier dispatch
    assert.equal(dispatches.dispatchesByPlayer['rank-cmd-8'], undefined);
    assert.equal(dispatches.orderedDispatches.length, 7);

    // Verify Bless 2 carrier ship instance and courier ETA at speed 500 u/s
    const b2Ship = createBless2CarrierShipInstance({
      x: 10_000,
      y: 10_000,
      angle: 0,
      nowMs: 1_700_000_000_000,
    });
    assert.equal(b2Ship.isBless2Carrier, true);
    assert.ok(b2Ship.ownerName.includes(BLESS2_SHIP_NAME));

    const b2State = createInitialBless2WorldState(1_700_000_000_000);
    assert.equal(b2State.phase, 'cooldown');
    assert.equal(b2State.nextSpawnAt, 1_700_000_000_000 + BLESS2_SPAWN_INTERVAL_MS);

    // Distance 5,000 u at speed 500 u/s => 10 seconds ETA
    const eta10 = estimateBless2CourierDeliveryEtaSeconds({
      fromX: 0,
      fromY: 0,
      targetBaseX: 5000,
      targetBaseY: 0,
      combatSpeedMultiplier: 1,
    });
    assert.equal(eta10, 10);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Trading Hall (Sala de Comercio): Ships & Defenses segment, Crystal Sales segment (500 min Crystal, unit price in BLOCK/Crystal, partial buy min 1 BLOCK), filters, view scale (-60% to 100%), and 40-transaction history limit per case', () => {
  assert.equal(MAX_MARKET_HISTORY_PER_CASE, 40);
  assert.equal(MIN_MARKET_CRYSTAL_ORDER_AMOUNT, 500);
  assert.equal(MIN_MARKET_CRYSTAL_BUY_BLOCKS, 1);
  assert.equal(MIN_MARKET_ORDER_VIEW_SCALE_PERCENT, 40);
  assert.equal(MAX_MARKET_ORDER_VIEW_SCALE_PERCENT, 100);
  assert.equal(getMarketSegmentCaseForItemKind('ship'), 'ships_defenses');
  assert.equal(getMarketSegmentCaseForItemKind('defense'), 'ships_defenses');
  assert.equal(getMarketSegmentCaseForItemKind('crystal'), 'crystal');

  // 1. Order view scale clamping (up to 60% smaller = 40%, up to 100% current size)
  assert.equal(clampMarketOrderViewScalePercent(10), 40);
  assert.equal(clampMarketOrderViewScalePercent(40), 40);
  assert.equal(clampMarketOrderViewScalePercent(75), 75);
  assert.equal(clampMarketOrderViewScalePercent(100), 100);
  assert.equal(clampMarketOrderViewScalePercent(140), 100);

  // 2. Display titles
  assert.equal(
    getMarketOrderDisplayTitleEs({
      itemKind: 'ship',
      shipTypeId: 'cruser',
      shipLevel: 4,
    }),
    `${SHIP_CATALOG.cruser.name} (Nv.4)`
  );
  assert.equal(
    getMarketOrderDisplayTitleEs({
      itemKind: 'defense',
      defenseTypeId: 'plasma_cannon',
      defenseLevel: 3,
    }),
    `${DEFENSE_CATALOG.plasma_cannon.name} (Nv.3)`
  );
  assert.equal(
    getMarketOrderDisplayTitleEs({
      itemKind: 'crystal',
      crystalAmount: 500,
    }),
    '500 Crystal'
  );

  // 3. Order creation validation (Ship, Defense, and Crystal with 500 min Crystal & unit price in BLOCK per Crystal)
  const validShipOrder = validateMarketOrderCreation({
    itemKind: 'ship',
    priceBlocks: 180,
    hasTargetShip: true,
    isShipUpgradingOrInTransit: false,
  });
  assert.equal(validShipOrder.allowed, true);
  assert.equal(validShipOrder.cleanPriceBlocks, 180);

  const upgradingShipOrder = validateMarketOrderCreation({
    itemKind: 'ship',
    priceBlocks: 180,
    hasTargetShip: true,
    isShipUpgradingOrInTransit: true,
  });
  assert.equal(upgradingShipOrder.allowed, false);

  const validDefenseOrder = validateMarketOrderCreation({
    itemKind: 'defense',
    priceBlocks: 95,
    hasTargetDefense: true,
    isDefenseUpgrading: false,
  });
  assert.equal(validDefenseOrder.allowed, true);
  assert.equal(validDefenseOrder.cleanPriceBlocks, 95);

  // Below 500 Crystal minimum must be rejected
  const belowMinCrystalOrder = validateMarketOrderCreation({
    itemKind: 'crystal',
    unitPriceBlocksPerCrystal: 0.2,
    crystalAmount: 499,
    availablePlayerCrystals: 1000,
  });
  assert.equal(belowMinCrystalOrder.allowed, false);

  // Insufficient player balance for 600 Crystal must be rejected
  const insufficientCrystalOrder = validateMarketOrderCreation({
    itemKind: 'crystal',
    unitPriceBlocksPerCrystal: 0.2,
    crystalAmount: 600,
    availablePlayerCrystals: 500,
  });
  assert.equal(insufficientCrystalOrder.allowed, false);

  // Valid Crystal order: 500 Crystal at 0.2 BLOCK per Crystal => 100 BLOCK total to receive
  assert.equal(calculateCrystalOrderTotalBlocks(500, 0.2), 100);
  const validCrystalOrder = validateMarketOrderCreation({
    itemKind: 'crystal',
    unitPriceBlocksPerCrystal: 0.2,
    crystalAmount: 500,
    availablePlayerCrystals: 500,
  });
  assert.equal(validCrystalOrder.allowed, true);
  assert.equal(validCrystalOrder.cleanCrystalAmount, 500);
  assert.equal(validCrystalOrder.cleanPriceBlocks, 100);
  assert.equal(validCrystalOrder.cleanUnitPriceBlocksPerCrystal, 0.2);

  // 4. Partial purchase by quantity on Crystal order (minimum 1 BLOCK)
  // Order: 1000 Crystal at 0.1 BLOCK/Crystal (100 BLOCK total). 1 BLOCK = 10 Crystal.
  // Buying 5 Crystal (= 0.5 BLOCK < 1 BLOCK minimum) must be rejected:
  const belowOneBlockBuy = calculateMarketCrystalPartialPurchase({
    orderCrystalAmount: 1000,
    orderPriceBlocks: 100,
    unitPriceBlocksPerCrystal: 0.1,
    requestedCrystalAmount: 5,
    buyerAvailableBlocks: 500,
  });
  assert.equal(belowOneBlockBuy.allowed, false);
  assert.equal(belowOneBlockBuy.minCrystalForOneBlock, 10);

  // Buying 10 Crystal (= 1 BLOCK minimum) must succeed as partial purchase:
  const minOneBlockBuy = calculateMarketCrystalPartialPurchase({
    orderCrystalAmount: 1000,
    orderPriceBlocks: 100,
    unitPriceBlocksPerCrystal: 0.1,
    requestedCrystalAmount: 10,
    buyerAvailableBlocks: 500,
  });
  assert.equal(minOneBlockBuy.allowed, true);
  assert.equal(minOneBlockBuy.crystalBought, 10);
  assert.equal(minOneBlockBuy.costBlocks, 1);
  assert.equal(minOneBlockBuy.remainingCrystalAmount, 990);
  assert.equal(minOneBlockBuy.remainingPriceBlocks, 99);
  assert.equal(minOneBlockBuy.isFullOrderPurchase, false);

  // Buying all 1000 Crystal (= 100 BLOCK) completes the full order:
  const fullCrystalBuy = calculateMarketCrystalPartialPurchase({
    orderCrystalAmount: 1000,
    orderPriceBlocks: 100,
    unitPriceBlocksPerCrystal: 0.1,
    requestedCrystalAmount: 1000,
    buyerAvailableBlocks: 500,
  });
  assert.equal(fullCrystalBuy.allowed, true);
  assert.equal(fullCrystalBuy.crystalBought, 1000);
  assert.equal(fullCrystalBuy.costBlocks, 100);
  assert.equal(fullCrystalBuy.remainingCrystalAmount, 0);
  assert.equal(fullCrystalBuy.remainingPriceBlocks, 0);
  assert.equal(fullCrystalBuy.isFullOrderPurchase, true);

  // 5. Filtering orders by Ship Type, Defense Type, or Crystal-only
  const sampleOrders: GalaxyMarketOrder[] = [
    {
      id: 'ord-1',
      createdAt: 1000,
      segmentCase: 'ships_defenses',
      itemKind: 'ship',
      sellerId: 'p1',
      sellerName: 'Alpha',
      sellerBaseId: 'b1',
      priceBlocks: 150,
      shipTypeId: 'cruser',
      shipLevel: 2,
    },
    {
      id: 'ord-2',
      createdAt: 1001,
      segmentCase: 'ships_defenses',
      itemKind: 'ship',
      sellerId: 'p2',
      sellerName: 'Beta',
      sellerBaseId: 'b2',
      priceBlocks: 40,
      shipTypeId: 'interceptor',
      shipLevel: 1,
    },
    {
      id: 'ord-3',
      createdAt: 1002,
      segmentCase: 'ships_defenses',
      itemKind: 'defense',
      sellerId: 'p1',
      sellerName: 'Alpha',
      sellerBaseId: 'b1',
      priceBlocks: 85,
      defenseTypeId: 'plasma_cannon',
      defenseLevel: 3,
    },
    {
      id: 'ord-4',
      createdAt: 1003,
      segmentCase: 'crystal',
      itemKind: 'crystal',
      sellerId: 'p3',
      sellerName: 'Gamma',
      sellerBaseId: 'b3',
      priceBlocks: 100,
      crystalAmount: 500,
      unitPriceBlocksPerCrystal: 0.2,
    },
  ];

  const onlyCruser = filterMarketOrdersForView(sampleOrders, {
    categoryView: 'ship',
    shipTypeFilter: 'cruser',
  });
  assert.equal(onlyCruser.length, 1);
  assert.equal(onlyCruser[0].id, 'ord-1');

  const onlyPlasmaDefense = filterMarketOrdersForView(sampleOrders, {
    categoryView: 'defense',
    defenseTypeFilter: 'plasma_cannon',
  });
  assert.equal(onlyPlasmaDefense.length, 1);
  assert.equal(onlyPlasmaDefense[0].id, 'ord-3');

  const onlyCrystal = filterMarketOrdersForView(sampleOrders, {
    categoryView: 'crystal',
  });
  assert.equal(onlyCrystal.length, 1);
  assert.equal(onlyCrystal[0].id, 'ord-4');

  // 6. Market history cap: up to 40 transactions per case ('ships_defenses' and 'crystal'); 41st oldest is deleted
  const rawHistory: GalaxyMarketTransaction[] = [];
  for (let i = 1; i <= 45; i++) {
    rawHistory.push({
      id: `tx-sd-${i}`,
      timestamp: 1000 + i * 10,
      segmentCase: 'ships_defenses',
      itemKind: i % 2 === 0 ? 'ship' : 'defense',
      sellerId: 'p1',
      sellerName: 'Seller1',
      buyerId: 'p2',
      buyerName: 'Buyer2',
      priceBlocks: 100 + i,
      itemNameEs: `Item ${i}`,
    });
    rawHistory.push({
      id: `tx-cr-${i}`,
      timestamp: 1000 + i * 10 + 1,
      segmentCase: 'crystal',
      itemKind: 'crystal',
      sellerId: 'p1',
      sellerName: 'Seller1',
      buyerId: 'p2',
      buyerName: 'Buyer2',
      priceBlocks: 20 + i,
      crystalAmount: 500,
      itemNameEs: '500 Crystal',
    });
  }

  const trimmed = enforceMarketHistoryLimitPerCase(rawHistory, MAX_MARKET_HISTORY_PER_CASE);
  const sdKept = trimmed.filter((tx) => tx.segmentCase === 'ships_defenses');
  const crKept = trimmed.filter((tx) => tx.segmentCase === 'crystal');

  assert.equal(sdKept.length, 40);
  assert.equal(crKept.length, 40);

  // Oldest 5 transactions (1..5) in each case must be deleted; transactions 6..45 must remain
  assert.equal(sdKept.some((tx) => tx.id === 'tx-sd-5'), false);
  assert.equal(sdKept.some((tx) => tx.id === 'tx-sd-6'), true);
  assert.equal(sdKept[0].id, 'tx-sd-45');
  assert.equal(sdKept[39].id, 'tx-sd-6');

  assert.equal(crKept.some((tx) => tx.id === 'tx-cr-5'), false);
  assert.equal(crKept.some((tx) => tx.id === 'tx-cr-6'), true);
  assert.equal(crKept[0].id, 'tx-cr-45');
  assert.equal(crKept[39].id, 'tx-cr-6');

  // 7. Exchange-style price ordering (cheapest prices at the top) and cheapest-first execution rule
  const exchangeOrders: GalaxyMarketOrder[] = [
    {
      id: 'ship-expensive',
      createdAt: 1000,
      segmentCase: 'ships_defenses',
      itemKind: 'ship',
      sellerId: 'p1',
      sellerName: 'Alpha',
      sellerBaseId: 'b1',
      priceBlocks: 180,
      shipTypeId: 'interceptor',
      shipLevel: 1,
    },
    {
      id: 'ship-cheap',
      createdAt: 1005,
      segmentCase: 'ships_defenses',
      itemKind: 'ship',
      sellerId: 'p2',
      sellerName: 'Beta',
      sellerBaseId: 'b2',
      priceBlocks: 75,
      shipTypeId: 'interceptor',
      shipLevel: 1,
    },
    {
      id: 'def-expensive',
      createdAt: 1001,
      segmentCase: 'ships_defenses',
      itemKind: 'defense',
      sellerId: 'p1',
      sellerName: 'Alpha',
      sellerBaseId: 'b1',
      priceBlocks: 210,
      defenseTypeId: 'plasma_cannon',
      defenseLevel: 1,
    },
    {
      id: 'def-cheap',
      createdAt: 1006,
      segmentCase: 'ships_defenses',
      itemKind: 'defense',
      sellerId: 'p2',
      sellerName: 'Beta',
      sellerBaseId: 'b2',
      priceBlocks: 95,
      defenseTypeId: 'plasma_cannon',
      defenseLevel: 1,
    },
    {
      id: 'crys-expensive',
      createdAt: 1002,
      segmentCase: 'crystal',
      itemKind: 'crystal',
      sellerId: 'p1',
      sellerName: 'Alpha',
      sellerBaseId: 'b1',
      priceBlocks: 250,
      crystalAmount: 500,
      unitPriceBlocksPerCrystal: 0.5,
    },
    {
      id: 'crys-cheap',
      createdAt: 1008,
      segmentCase: 'crystal',
      itemKind: 'crystal',
      sellerId: 'p2',
      sellerName: 'Beta',
      sellerBaseId: 'b2',
      priceBlocks: 100,
      crystalAmount: 500,
      unitPriceBlocksPerCrystal: 0.2,
    },
  ];

  const sortedCrystal = sortMarketOrdersByCheapestFirst(
    exchangeOrders.filter((o) => o.itemKind === 'crystal')
  );
  assert.equal(sortedCrystal[0].id, 'crys-cheap');
  assert.equal(sortedCrystal[1].id, 'crys-expensive');
  assert.equal(getMarketOrderComparablePrice(sortedCrystal[0]), 0.2);

  const sortedShipsAndDefs = sortMarketOrdersByCheapestFirst(
    exchangeOrders.filter((o) => o.segmentCase === 'ships_defenses')
  );
  assert.deepEqual(
    sortedShipsAndDefs.map((o) => o.id),
    ['ship-cheap', 'def-cheap', 'ship-expensive', 'def-expensive']
  );

  // Cheapest order can be bought; more expensive order cannot be bought while cheaper one is active
  const buyCheapShipCheck = validateMarketOrderCheapestFirstExecution({
    targetOrder: exchangeOrders[1], // ship-cheap (75 BLOCK)
    allActiveOrders: exchangeOrders,
    buyerPlayerId: 'p3',
  });
  assert.equal(buyCheapShipCheck.allowed, true);

  const buyExpensiveShipCheck = validateMarketOrderCheapestFirstExecution({
    targetOrder: exchangeOrders[0], // ship-expensive (180 BLOCK)
    allActiveOrders: exchangeOrders,
    buyerPlayerId: 'p3',
  });
  assert.equal(buyExpensiveShipCheck.allowed, false);
  assert.equal(buyExpensiveShipCheck.cheapestOrderId, 'ship-cheap');

  const buyExpensiveDefCheck = validateMarketOrderCheapestFirstExecution({
    targetOrder: exchangeOrders[2], // def-expensive (210 BLOCK)
    allActiveOrders: exchangeOrders,
    buyerPlayerId: 'p3',
  });
  assert.equal(buyExpensiveDefCheck.allowed, false);
  assert.equal(buyExpensiveDefCheck.cheapestOrderId, 'def-cheap');

  const buyExpensiveCrystalCheck = validateMarketOrderCheapestFirstExecution({
    targetOrder: exchangeOrders[4], // crys-expensive (0.5 BLOCK/Crystal)
    allActiveOrders: exchangeOrders,
    buyerPlayerId: 'p3',
  });
  assert.equal(buyExpensiveCrystalCheck.allowed, false);
  assert.equal(buyExpensiveCrystalCheck.cheapestOrderId, 'crys-cheap');

  // 8. Over-capacity restrictions (+50 warships, +25 defenses, +0 harvesters over base capacity)
  assert.equal(MAX_OVER_CAPACITY_WARSHIPS, 50);
  assert.equal(MAX_OVER_CAPACITY_DEFENSES, 25);
  assert.equal(MAX_OVER_CAPACITY_HARVESTERS, 0);

  const lv1Caps = getBaseCapacities(1); // maxShips=4, maxDefenses=3, maxHarvesters=3
  // Warships: allowed up to 4 + 50 = 54 (so 53 is allowed, 54 is blocked)
  const warshipAt53 = canAcquireUnitWithOverCapacityLimit({
    kind: 'ship',
    shipTypeId: 'interceptor',
    baseLevel: 1,
    currentWarships: lv1Caps.maxShips + 49,
  });
  assert.equal(warshipAt53.allowed, true);
  assert.equal(warshipAt53.maxAllowedTotal, lv1Caps.maxShips + 50);

  const warshipAt54 = canAcquireUnitWithOverCapacityLimit({
    kind: 'ship',
    shipTypeId: 'interceptor',
    baseLevel: 1,
    currentWarships: lv1Caps.maxShips + 50,
  });
  assert.equal(warshipAt54.allowed, false);

  // Defenses: allowed up to 3 + 25 = 28 (so 27 is allowed, 28 is blocked)
  const defAt27 = canAcquireUnitWithOverCapacityLimit({
    kind: 'defense',
    baseLevel: 1,
    currentDefenses: lv1Caps.maxDefenses + 24,
  });
  assert.equal(defAt27.allowed, true);
  assert.equal(defAt27.maxAllowedTotal, lv1Caps.maxDefenses + 25);

  const defAt28 = canAcquireUnitWithOverCapacityLimit({
    kind: 'defense',
    baseLevel: 1,
    currentDefenses: lv1Caps.maxDefenses + 25,
  });
  assert.equal(defAt28.allowed, false);

  // Harvesters: never allowed above base capacity (+0; at 3/3 in Level 1 it is blocked)
  const harvAt2 = canAcquireUnitWithOverCapacityLimit({
    kind: 'ship',
    shipTypeId: 'recolector',
    baseLevel: 1,
    currentHarvesters: lv1Caps.maxHarvesters - 1,
  });
  assert.equal(harvAt2.allowed, true);
  assert.equal(harvAt2.maxAllowedTotal, lv1Caps.maxHarvesters);

  const harvAt3 = canAcquireUnitWithOverCapacityLimit({
    kind: 'ship',
    shipTypeId: 'recolector',
    baseLevel: 1,
    currentHarvesters: lv1Caps.maxHarvesters,
  });
  assert.equal(harvAt3.allowed, false);
});

import {
  TITANUS_MIN_LEVEL,
  TITANUS_MAX_LEVEL,
  TITANUS_LEVEL_STAT_BONUS_PER_LEVEL,
  getTitanusStatsForLevel,
  getNextTitanusLevelAfterCycle,
  SUPER_WEAPON_MIN_BASE_LEVEL,
  MAX_BASE_SUPER_WEAPONS,
  MAX_ACTIVE_SUPER_WEAPONS_PER_BASE,
  MIN_SUPER_WEAPON_LEVEL,
  MAX_SUPER_WEAPON_LEVEL,
  SUPER_WEAPON_POWER_BONUS_PER_LEVEL,
  SUPER_WEAPON_VISUAL_SIZE,
  SUPER_WEAPON_HEIGHT_MULTIPLIER,
  SUPER_WEAPON_ROBUSTNESS_MULTIPLIER,
  WEAPON_SHOT_ROBUSTNESS_MULTIPLIER,
  SUPER_WEAPON_MAX_USES,
  SUPER_WEAPON_REUSE_COOLDOWN_MS,
  SUPER_WEAPON_EMERGENCE_DURATION_MS,
  SUPER_WEAPON_ACTIVE_DURATION_MS,
  SUPER_WEAPON_RANGE_BONUS_RATIO,
  ORBITAL_MISSILE_COUNT_PER_VOLLEY,
  ORBITAL_MISSILE_VOLLEY_DURATION_MS,
  ORBITAL_MISSILE_REST_DURATION_MS,
  ORBITAL_MISSILE_BASE_POWER_LV1,
  FREEZING_TOWER_BASE_POWER,
  FREEZING_TOWER_INTERVAL_MS,
  FREEZING_TOWER_MAX_TARGETS,
  FREEZING_TOWER_SLOW_RATIO,
  FREEZING_TOWER_FREEZE_DURATION_MS,
  NANO_REPAIR_SWARM_COUNT,
  NANO_REPAIR_BOT_VISUAL_SIZE,
  NANO_REPAIR_BASE_HEAL_PER_SECOND_LV1,
  NANO_REPAIR_ACTIVE_RESTORE_DURATION_MS,
  NANO_REPAIR_REST_AFTER_RETURN_MS,
  LASER_DESTROYER_MAX_TARGETS,
  LASER_DESTROYER_BASE_POWER_LV1,
  LASER_DESTROYER_BEAM_DURATION_MS,
  LASER_DESTROYER_FIRE_INTERVAL_MS,
  SUPER_WEAPON_CATALOG,
  ALL_SUPER_WEAPON_TYPE_IDS,
  getSuperWeaponStatsForLevel,
  getSuperWeaponCooldownRemainingMs,
  getSuperWeaponRangeThresholdForBaseLevel,
  canPurchaseSuperWeaponForBase,
  canSuperWeaponTargetShip,
  DEFAULT_BASE_AUTO_SUPER_WEAPON_CONFIG,
  normalizeBaseAutoSuperWeaponConfig,
  selectRandomAutoSuperWeaponForBase,
} from './rules';

test('Titanus level progression (1..10): +15% to Titanus life, Big Cannon life, and all weapon powers including Big Cannon per level; resets to 1 after Level 10; drops 1 level if destroyed down to Level 1', () => {
  assert.equal(TITANUS_MIN_LEVEL, 1);
  assert.equal(TITANUS_MAX_LEVEL, 10);
  assert.equal(TITANUS_LEVEL_STAT_BONUS_PER_LEVEL, 0.15);

  const lv1 = getTitanusStatsForLevel(1);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.maxEnergy, 50_000);
  assert.equal(lv1.bigCannonMaxEnergy, 10_000);
  assert.equal(lv1.greenPlasmaPower, 200);
  assert.equal(lv1.solarPlasmaPower, 50);
  assert.equal(lv1.miniLaserPower, 12);
  assert.equal(lv1.superRayCorePower, 350);
  assert.equal(lv1.superRayEdgePower, 75);

  const lv2 = getTitanusStatsForLevel(2);
  assert.equal(lv2.level, 2);
  assert.equal(lv2.maxEnergy, 57_500); // 50000 * 1.15
  assert.equal(lv2.bigCannonMaxEnergy, 11_500); // 10000 * 1.15
  assert.equal(lv2.greenPlasmaPower, 230); // 200 * 1.15
  assert.equal(lv2.solarPlasmaPower, 57.5); // 50 * 1.15
  assert.equal(lv2.miniLaserPower, 13.8); // 12 * 1.15
  assert.equal(lv2.superRayCorePower, 402.5); // 350 * 1.15
  assert.equal(lv2.superRayEdgePower, 86.25); // 75 * 1.15

  const lv10 = getTitanusStatsForLevel(10);
  assert.equal(lv10.level, 10);
  assert.equal(lv10.maxEnergy, 117_500); // 50000 * 2.35
  assert.equal(lv10.bigCannonMaxEnergy, 23_500); // 10000 * 2.35
  assert.equal(lv10.greenPlasmaPower, 470); // 200 * 2.35
  assert.equal(lv10.superRayCorePower, 822.5); // 350 * 2.35

  // Cycle when survived/escaped OR destroyed: 1->2->...->9->10->1 (destruction does not stop the 1..10 cycle)
  for (let lv = 1; lv < 10; lv++) {
    assert.equal(getNextTitanusLevelAfterCycle(lv, 'escaped'), lv + 1);
    assert.equal(getNextTitanusLevelAfterCycle(lv, 'destroyed'), lv + 1);
  }
  assert.equal(getNextTitanusLevelAfterCycle(10, 'escaped'), 1);
  assert.equal(getNextTitanusLevelAfterCycle(10, 'destroyed'), 1);

  // Verify createTitanusShipInstance applies level stats
  const titanusLv3 = createTitanusShipInstance({
    x: 5000,
    y: 5000,
    angle: 0,
    nowMs: 1000,
    level: 3,
  });
  assert.equal(titanusLv3.level, 3);
  assert.equal(titanusLv3.maxEnergy, 65_000);
  assert.equal(titanusLv3.titanusBigCannonMaxEnergy, 13_000);
});

test('Base Super Weapons specification: 4 weapons, Base Level 5+ required, max 5 capacity, 1 active at a time, size 100 (+20% height & robustness), up to 10 uses, individual 2m reuse cooldown per weapon, 3s emergence, 2m active duration, +10% range threshold, +25% extra Level 1 power, 24 orbital missiles, levels 1..3 (+25% power/level), war-only targeting, and automatic random defense config', () => {
  assert.equal(SUPER_WEAPON_MIN_BASE_LEVEL, 5);
  assert.equal(MAX_BASE_SUPER_WEAPONS, 5);
  assert.equal(MAX_ACTIVE_SUPER_WEAPONS_PER_BASE, 1);
  assert.equal(MIN_SUPER_WEAPON_LEVEL, 1);
  assert.equal(MAX_SUPER_WEAPON_LEVEL, 3);
  assert.equal(SUPER_WEAPON_POWER_BONUS_PER_LEVEL, 0.25);
  assert.equal(SUPER_WEAPON_VISUAL_SIZE, 100);
  assert.equal(SUPER_WEAPON_HEIGHT_MULTIPLIER, 1.20);
  assert.equal(SUPER_WEAPON_ROBUSTNESS_MULTIPLIER, 1.15);
  assert.equal(WEAPON_SHOT_ROBUSTNESS_MULTIPLIER, 1.18);
  assert.equal(SUPER_WEAPON_MAX_USES, 10);
  assert.equal(SUPER_WEAPON_REUSE_COOLDOWN_MS, 120_000);
  assert.equal(SUPER_WEAPON_EMERGENCE_DURATION_MS, 3_000);
  assert.equal(SUPER_WEAPON_ACTIVE_DURATION_MS, 120_000); // 2 minutes active duration
  assert.equal(SUPER_WEAPON_RANGE_BONUS_RATIO, 0.10);
  assert.equal(ALL_SUPER_WEAPON_TYPE_IDS.length, 6);

  // Cooldown helper validation
  assert.equal(getSuperWeaponCooldownRemainingMs(null, 50_000), 0);
  assert.equal(getSuperWeaponCooldownRemainingMs(170_000, 50_000), 120_000);
  assert.equal(getSuperWeaponCooldownRemainingMs(170_000, 180_000), 0);

  // Specific parameters for each of the 4 Super Weapons (+25% additional Level 1 power increase & 24 missiles)
  assert.equal(ORBITAL_MISSILE_COUNT_PER_VOLLEY, 24);
  assert.equal(ORBITAL_MISSILE_VOLLEY_DURATION_MS, 3_000);
  assert.equal(ORBITAL_MISSILE_REST_DURATION_MS, 5_000);
  assert.equal(ORBITAL_MISSILE_BASE_POWER_LV1, 225); // 180 * 1.25

  assert.equal(FREEZING_TOWER_BASE_POWER, 135); // 108 * 1.25
  assert.equal(FREEZING_TOWER_INTERVAL_MS, 10_000);
  assert.equal(FREEZING_TOWER_MAX_TARGETS, 10);
  assert.equal(FREEZING_TOWER_SLOW_RATIO, 0.30);
  assert.equal(FREEZING_TOWER_FREEZE_DURATION_MS, 5_000);

  assert.equal(NANO_REPAIR_SWARM_COUNT, 7);
  assert.equal(NANO_REPAIR_BOT_VISUAL_SIZE, 14);
  assert.equal(NANO_REPAIR_BASE_HEAL_PER_SECOND_LV1, 4.5); // 3.6 * 1.25
  assert.equal(NANO_REPAIR_ACTIVE_RESTORE_DURATION_MS, 10_000);
  assert.equal(NANO_REPAIR_REST_AFTER_RETURN_MS, 5_000);

  assert.equal(LASER_DESTROYER_MAX_TARGETS, 15);
  assert.equal(LASER_DESTROYER_BASE_POWER_LV1, 300); // 240 * 1.25
  assert.equal(LASER_DESTROYER_BEAM_DURATION_MS, 4_000);
  assert.equal(LASER_DESTROYER_FIRE_INTERVAL_MS, 10_000);

  // Level scaling (+25% power per level increase up to Level 3, starting from new Level 1 power)
  const missileLv1 = getSuperWeaponStatsForLevel('orbital_missile_launcher', 1);
  const missileLv2 = getSuperWeaponStatsForLevel('orbital_missile_launcher', 2);
  const missileLv3 = getSuperWeaponStatsForLevel('orbital_missile_launcher', 3);
  assert.equal(missileLv1.power, 225);
  assert.equal(missileLv2.power, 281.25); // 225 * 1.25
  assert.equal(missileLv3.power, 337.5); // 225 * 1.50
  assert.equal(missileLv1.maxUses, 10);
  assert.equal(missileLv1.reuseCooldownMs, 120_000);
  assert.equal(missileLv1.heightMultiplier, 1.20);

  const freezingLv1 = getSuperWeaponStatsForLevel('freezing_tower', 1);
  const freezingLv2 = getSuperWeaponStatsForLevel('freezing_tower', 2);
  const freezingLv3 = getSuperWeaponStatsForLevel('freezing_tower', 3);
  assert.equal(freezingLv1.power, 135);
  assert.equal(freezingLv2.power, 168.75);
  assert.equal(freezingLv3.power, 202.5);

  const laserLv1 = getSuperWeaponStatsForLevel('laser_destroyer', 1);
  const laserLv2 = getSuperWeaponStatsForLevel('laser_destroyer', 2);
  const laserLv3 = getSuperWeaponStatsForLevel('laser_destroyer', 3);
  assert.equal(laserLv1.power, 300);
  assert.equal(laserLv2.power, 375);
  assert.equal(laserLv3.power, 450);

  const nanoLv1 = getSuperWeaponStatsForLevel('nano_repair_tower', 1);
  const nanoLv2 = getSuperWeaponStatsForLevel('nano_repair_tower', 2);
  const nanoLv3 = getSuperWeaponStatsForLevel('nano_repair_tower', 3);
  assert.equal(nanoLv1.healPerSecond, 4.5);
  assert.equal(nanoLv2.healPerSecond, 5.63);
  assert.equal(nanoLv3.healPerSecond, 6.75);

  // Range threshold is 10% greater than the base's reach threshold at the moment of using the Super Weapon
  const lv5BaseRadius = getBaseCapacities(5).maxDefenseRadius;
  assert.equal(
    getSuperWeaponRangeThresholdForBaseLevel(5),
    Number((lv5BaseRadius * 1.1).toFixed(2))
  );

  // Base Level 5+ and capacity 5 validation
  assert.equal(canPurchaseSuperWeaponForBase(4, 0).allowed, false);
  assert.equal(canPurchaseSuperWeaponForBase(5, 0).allowed, true);
  assert.equal(canPurchaseSuperWeaponForBase(5, 4).allowed, true);
  assert.equal(canPurchaseSuperWeaponForBase(5, 5).allowed, false);

  // Targeting rule: ONLY attacks enemy ships at war; NEVER attacks Titanus or Pirate ships
  assert.equal(
    canSuperWeaponTargetShip({
      baseOwnerId: 'cmd-1',
      shipOwnerId: 'cmd-2',
      isAtWar: true,
    }),
    true
  );
  assert.equal(
    canSuperWeaponTargetShip({
      baseOwnerId: 'cmd-1',
      shipOwnerId: 'cmd-3', // Not at war
      isAtWar: false,
    }),
    false
  );
  assert.equal(
    canSuperWeaponTargetShip({
      baseOwnerId: 'cmd-1',
      shipOwnerId: 'cmd-2',
      isTitanus: true,
      isAtWar: true,
    }),
    false
  );
  assert.equal(
    canSuperWeaponTargetShip({
      baseOwnerId: 'cmd-1',
      shipOwnerId: 'cmd-2',
      isPirate: true,
      isAtWar: true,
    }),
    false
  );

  // Automatic random Super Weapon defense config (disabled by default, respects individual cooldowns & allowed weapon types)
  assert.equal(DEFAULT_BASE_AUTO_SUPER_WEAPON_CONFIG.enabled, false);
  const storedSuperWeapons = [
    {
      id: 'sw-1',
      typeId: 'orbital_missile_launcher' as const,
      level: 1,
      remainingUses: 8,
      cooldownUntil: 200_000, // On cooldown at t = 100_000
    },
    {
      id: 'sw-2',
      typeId: 'freezing_tower' as const,
      level: 2,
      remainingUses: 5,
      cooldownUntil: null, // Ready!
    },
    {
      id: 'sw-3',
      typeId: 'laser_destroyer' as const,
      level: 1,
      remainingUses: 10,
      cooldownUntil: null, // Ready, but excluded in allowedTypeIds below
    },
  ];

  // Disabled by default -> returns null
  assert.equal(
    selectRandomAutoSuperWeaponForBase({
      config: DEFAULT_BASE_AUTO_SUPER_WEAPON_CONFIG,
      storedSuperWeapons,
      baseLevel: 5,
      hasActiveSuperWeapon: false,
      hasEnemyInThresholdOrUnderAttack: true,
      nowMs: 100_000,
    }),
    null
  );

  // Enabled with orbital_missile_launcher (on cooldown) and freezing_tower (ready) allowed, laser_destroyer not allowed
  const enabledCfg = normalizeBaseAutoSuperWeaponConfig({
    enabled: true,
    allowedTypeIds: ['orbital_missile_launcher', 'freezing_tower'],
    maxAutoActivations: 3,
    remainingAutoActivations: 2,
  });

  const chosen = selectRandomAutoSuperWeaponForBase({
    config: enabledCfg,
    storedSuperWeapons,
    baseLevel: 5,
    hasActiveSuperWeapon: false,
    hasEnemyInThresholdOrUnderAttack: true,
    nowMs: 100_000,
    randomFn: () => 0.5,
  });
  assert.ok(chosen);
  assert.equal(chosen?.id, 'sw-2'); // sw-1 is on its individual cooldown, sw-3 is disabled in config
});

import {
  CHAT_MAX_MESSAGE_LENGTH,
} from './rules';
import { translateUiTextToEnglish } from './i18n';

test('Expanded Chat Translator Capacity (500 chars, phrase + morphological dictionary) and English UI translator', () => {
  assert.equal(CHAT_MAX_MESSAGE_LENGTH, 500);

  // Bilingual phrase and vocabulary translation ES -> EN
  const esMsg =
    'Hola amigos, vendo cristal en la sala de comercio al precio mas barato y activo mis super armas para defender nuestra base estelar';
  const enTranslated = translateChatMessageText(esMsg, 'en').translatedText;
  assert.ok(enTranslated.toLowerCase().includes('hello friends'));
  assert.ok(enTranslated.toLowerCase().includes('selling crystal'));
  assert.ok(enTranslated.toLowerCase().includes('trading room'));
  assert.ok(enTranslated.toLowerCase().includes('super weapons'));
  assert.ok(enTranslated.toLowerCase().includes('star base'));

  // Bilingual phrase and vocabulary translation EN -> ES
  const enMsg =
    'Good game team, connect metamask in the trading room and activate super weapon to defend base';
  const esTranslated = translateChatMessageText(enMsg, 'es').translatedText;
  assert.ok(esTranslated.toLowerCase().includes('buen juego'));
  assert.ok(esTranslated.toLowerCase().includes('conectar metamask'));
  assert.ok(esTranslated.toLowerCase().includes('sala de comercio'));
  assert.ok(esTranslated.toLowerCase().includes('activar super arma'));

  // Supports long messages up to 500 chars
  const longInput = Array.from({ length: 18 }, () => 'defendiendo la base estelar con super armas').join(', ');
  assert.ok(longInput.length > 350);
  const longOut = translateChatMessageText(longInput, 'en').translatedText;
  assert.ok(longOut.length > 200);
  assert.ok(longOut.toLowerCase().includes('star base'));

  // UI English translator helper
  assert.equal(translateUiTextToEnglish('Recolector Cristalino'), 'Crystal Harvester');
  assert.equal(translateUiTextToEnglish('Lanzamisiles Orbital'), 'Orbital Missile Launcher');
  assert.equal(translateUiTextToEnglish('Sala de Comercio'), 'Trading Room');
});

import {
  BASE_WAITLIST_TURN_COST_RATIO,
  BASE_WAITLIST_REMAINING_COST_RATIO,
  BASE_WAITLIST_TURN_COST_BLOCKS,
  BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS,
  BASE_WAITLIST_GRANT_WINDOW_DAYS,
  BASE_WAITLIST_GRANT_WINDOW_MS,
  BaseWaitlistTurnEntry,
  getGalaxyBaseOccupancyStatus,
  canPlayerAccessGameWithWaitlist,
  reconcileBaseWaitlistQueue,
  calculateMainMenuSamePriceTokenRefund,
} from './rules';

test('Base Waiting Queue & Turn System (50% Turn Cost = 150,000 Block + 50% Remaining = 150,000 Block, FIFO ordering, 3-Day Grant Window with Auto-Refund & Next-in-Line Reassignment, and Main Menu Same-Price Token Refund)', () => {
  assert.equal(BASE_WAITLIST_TURN_COST_RATIO, 0.50);
  assert.equal(BASE_WAITLIST_REMAINING_COST_RATIO, 0.50);
  assert.equal(BASE_WAITLIST_TURN_COST_BLOCKS, 150_000);
  assert.equal(BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS, 150_000);
  assert.equal(
    BASE_WAITLIST_TURN_COST_BLOCKS + BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS,
    BASE_INITIAL_PURCHASE_COST_BLOCKS
  );
  assert.equal(BASE_WAITLIST_GRANT_WINDOW_DAYS, 3);
  assert.equal(BASE_WAITLIST_GRANT_WINDOW_MS, 3 * 24 * 60 * 60 * 1000);

  // 1. Occupancy check when free bases exist vs when all bases are owned by human players
  const twoBasesPartial = [
    { id: 'base-1', name: 'Base Alpha', ownerId: 'player-1', isAiFaction: false },
    { id: 'base-2', name: 'Base Beta', ownerId: null, isAiFaction: false },
  ];
  const occPartial = getGalaxyBaseOccupancyStatus({
    bases: twoBasesPartial,
    waitlistQueue: [],
    nowMs: 1_000_000,
  });
  assert.equal(occPartial.allBasesOwned, false);
  assert.equal(occPartial.shouldShowWaitlistOnMainMenu, false);
  assert.equal(occPartial.unreservedFreeBasesCount, 1);

  const twoBasesAllOwned = [
    { id: 'base-1', name: 'Base Alpha', ownerId: 'player-1', isAiFaction: false },
    { id: 'base-2', name: 'Base Beta', ownerId: 'player-2', isAiFaction: false },
  ];
  const occAllOwned = getGalaxyBaseOccupancyStatus({
    bases: twoBasesAllOwned,
    waitlistQueue: [],
    nowMs: 1_000_000,
  });
  assert.equal(occAllOwned.allBasesOwned, true);
  assert.equal(occAllOwned.shouldShowWaitlistOnMainMenu, true);

  // 2. Access control: players who already own a base can enter; baseless players are blocked when all bases are owned
  const ownerAccess = canPlayerAccessGameWithWaitlist({
    playerId: 'player-1',
    playerBaseId: 'base-1',
    bases: twoBasesAllOwned,
    waitlistQueue: [],
    nowMs: 1_000_000,
  });
  assert.equal(ownerAccess.allowed, true);
  assert.equal(ownerAccess.reason, 'owns_base');

  const baselessAccessBlocked = canPlayerAccessGameWithWaitlist({
    playerId: 'player-3',
    playerBaseId: null,
    bases: twoBasesAllOwned,
    waitlistQueue: [],
    nowMs: 1_000_000,
  });
  assert.equal(baselessAccessBlocked.allowed, false);
  assert.equal(baselessAccessBlocked.reason, 'waitlist_required');

  // 3. FIFO Queue reconciliation, 3-day grant when a base is freed, and auto-refund + reassignment after 3 days
  const t0 = 10_000_000;
  const initialQueue: BaseWaitlistTurnEntry[] = [
    {
      id: 'turn-2',
      playerId: 'waiter-2',
      username: 'WaiterTwo',
      paidTurnBlocks: 150_000,
      remainingBaseBlocks: 150_000,
      purchasedAt: t0 + 5000, // bought second
      status: 'waiting',
      assignedBaseId: null,
      assignedBaseName: null,
      grantedAt: null,
      expiresAt: null,
    },
    {
      id: 'turn-1',
      playerId: 'waiter-1',
      username: 'WaiterOne',
      paidTurnBlocks: 150_000,
      remainingBaseBlocks: 150_000,
      purchasedAt: t0 + 1000, // bought first -> must be #1 in FIFO order
      status: 'waiting',
      assignedBaseId: null,
      assignedBaseName: null,
      grantedAt: null,
      expiresAt: null,
    },
  ];

  // Now base-2 becomes free! Reconcile at t1: waiter-1 (#1 in FIFO) gets base-2 granted for 3 days
  const t1 = t0 + 20_000;
  const basesWhenBase2Freed = [
    { id: 'base-1', name: 'Base Alpha', ownerId: 'player-1', isAiFaction: false },
    { id: 'base-2', name: 'Base Beta', ownerId: null, isAiFaction: false },
  ];
  const step1 = reconcileBaseWaitlistQueue({
    waitlistQueue: initialQueue,
    bases: basesWhenBase2Freed,
    playersWithBaseIds: new Set(['player-1']),
    nowMs: t1,
  });
  assert.equal(step1.newlyGranted.length, 1);
  assert.equal(step1.newlyGranted[0].playerId, 'waiter-1');
  assert.equal(step1.newlyGranted[0].assignedBaseId, 'base-2');
  assert.equal(step1.newlyGranted[0].expiresAt, t1 + BASE_WAITLIST_GRANT_WINDOW_MS);
  assert.equal(step1.updatedQueue[0].playerId, 'waiter-1');
  assert.equal(step1.updatedQueue[0].status, 'granted');
  assert.equal(step1.updatedQueue[1].playerId, 'waiter-2');
  assert.equal(step1.updatedQueue[1].status, 'waiting');

  // After 3 days + 1 ms, waiter-1 has NOT completed the remaining 50% purchase:
  // base-2 is automatically released, waiter-1 gets 150,000 Block refunded, and base-2 is automatically granted to waiter-2!
  const tExpired = t1 + BASE_WAITLIST_GRANT_WINDOW_MS + 1;
  const basesWithReservation = [
    { id: 'base-1', name: 'Base Alpha', ownerId: 'player-1', isAiFaction: false },
    {
      id: 'base-2',
      name: 'Base Beta',
      ownerId: null,
      isAiFaction: false,
      reservedForWaitlistPlayerId: 'waiter-1',
      reservedForWaitlistExpiresAt: t1 + BASE_WAITLIST_GRANT_WINDOW_MS,
    },
  ];
  const step2 = reconcileBaseWaitlistQueue({
    waitlistQueue: step1.updatedQueue,
    bases: basesWithReservation,
    playersWithBaseIds: new Set(['player-1']),
    nowMs: tExpired,
  });
  assert.equal(step2.expiredRefunds.length, 1);
  assert.equal(step2.expiredRefunds[0].playerId, 'waiter-1');
  assert.equal(step2.expiredRefunds[0].refundedBlocks, 150_000);
  assert.equal(step2.newlyGranted.length, 1);
  assert.equal(step2.newlyGranted[0].playerId, 'waiter-2');
  assert.equal(step2.newlyGranted[0].assignedBaseId, 'base-2');
  assert.equal(step2.updatedQueue.length, 1);
  assert.equal(step2.updatedQueue[0].playerId, 'waiter-2');
  assert.equal(step2.updatedQueue[0].status, 'granted');

  // 4. Main Menu Same-Price Token Refund Guarantee (200 Block = 1 Token both ways)
  const refundRes = calculateMainMenuSamePriceTokenRefund({
    requestedBlocksToExchange: 150_000,
    mainMenuPurchasedBlocks: 150_000,
    playerAvailableBlocks: 150_000,
    purchaseRateBlocksPerToken: 200,
  });
  assert.equal(refundRes.allowed, true);
  assert.equal(refundRes.blocksToSpend, 150_000);
  assert.equal(refundRes.tokenToReceive, 750); // 150,000 / 200 = 750 Token (exact same price!)
  assert.equal(refundRes.remainingEligibleBlocks, 0);

  // Rejects returning more Block at same price than what was bought in the Main Menu
  const excessRefund = calculateMainMenuSamePriceTokenRefund({
    requestedBlocksToExchange: 200_000,
    mainMenuPurchasedBlocks: 150_000,
    playerAvailableBlocks: 250_000,
    purchaseRateBlocksPerToken: 200,
  });
  assert.equal(excessRefund.allowed, false);
});

import {
  ATOMIC_PLASMA_VISUAL_SIZE,
  ATOMIC_PLASMA_MAX_USES,
  ATOMIC_PLASMA_REPURCHASE_COOLDOWN_MS,
  ATOMIC_PLASMA_CHARGE_DURATION_MS,
  ATOMIC_PLASMA_MAX_DOME_RADIUS,
  ATOMIC_PLASMA_INNER_DOME_THRESHOLD_RADIUS,
  ATOMIC_PLASMA_FADE_DURATION_MS,
  ATOMIC_PLASMA_FADE_DAMAGE_REDUCTION_RATIO,
  ATOMIC_PLASMA_DAMAGE_TICK_INTERVAL_MS,
  ATOMIC_PLASMA_FIRE_MIN_CRYSTALS,
  ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO,
  calculateAtomicPlasmaFireCrystalCost,
  getAtomicPlasmaProjectileSpeed,
  getAtomicPlasmaDomeExpansionSpeed,
  getAtomicPlasmaEffectivePower,
  getAtomicPlasmaRepurchaseCooldownRemainingMs,
} from './rules';

test('Atomic Plasma Super Weapon: +12% size (112), BLOCK-only purchase, >=50,000 Crystal min & 80% Crystal drain while charging, 1 single use, 4s charge, comet speed 20->70->850, dome speed 30->100->400 up to 15,000u, tiered 1500/700/400 damage + 4s fade -70%, 5-day repurchase cooldown, and manual-only exclusion from auto-defense', () => {
  assert.equal(ATOMIC_PLASMA_VISUAL_SIZE, 112);
  assert.equal(SUPER_WEAPON_CATALOG.atomic_plasma.size, 112);
  // Purchase cost is strictly BLOCK only (0 Crystal)
  assert.ok(SUPER_WEAPON_CATALOG.atomic_plasma.costBlocks > 0);
  assert.equal(SUPER_WEAPON_CATALOG.atomic_plasma.costCrystals, 0);
  // Firing requires >= 50,000 Crystal and consumes 80% of player's Crystal during the 4s charge
  assert.equal(ATOMIC_PLASMA_FIRE_MIN_CRYSTALS, 50_000);
  assert.equal(ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO, 0.8);
  const deniedFire = calculateAtomicPlasmaFireCrystalCost(49_999);
  assert.equal(deniedFire.allowed, false);
  assert.equal(deniedFire.totalToConsume, 0);
  const minAllowedFire = calculateAtomicPlasmaFireCrystalCost(50_000);
  assert.equal(minAllowedFire.allowed, true);
  assert.equal(minAllowedFire.totalToConsume, 40_000);
  assert.equal(minAllowedFire.remainingAfterFire, 10_000);
  const highCrystalFire = calculateAtomicPlasmaFireCrystalCost(125_000);
  assert.equal(highCrystalFire.allowed, true);
  assert.equal(highCrystalFire.totalToConsume, 100_000);
  assert.equal(highCrystalFire.remainingAfterFire, 25_000);

  assert.equal(ATOMIC_PLASMA_MAX_USES, 1);
  assert.equal(ATOMIC_PLASMA_CHARGE_DURATION_MS, 4_000);
  assert.equal(ATOMIC_PLASMA_MAX_DOME_RADIUS, 15_000);
  assert.equal(ATOMIC_PLASMA_INNER_DOME_THRESHOLD_RADIUS, 10_000);
  assert.equal(ATOMIC_PLASMA_FADE_DURATION_MS, 4_000);
  assert.equal(ATOMIC_PLASMA_FADE_DAMAGE_REDUCTION_RATIO, 0.7);
  assert.equal(ATOMIC_PLASMA_DAMAGE_TICK_INTERVAL_MS, 3_000);
  assert.equal(ATOMIC_PLASMA_REPURCHASE_COOLDOWN_MS, 5 * 24 * 60 * 60 * 1000);

  // Comet/meteor projectile acceleration curve: 20 u/s -> 70 u/s at 3s -> 850 u/s at 7s+
  assert.equal(getAtomicPlasmaProjectileSpeed(0), 20);
  assert.equal(getAtomicPlasmaProjectileSpeed(3), 70);
  assert.equal(getAtomicPlasmaProjectileSpeed(7), 850);
  assert.equal(getAtomicPlasmaProjectileSpeed(12), 850);

  // Expanding plasma dome speed curve: 30 u/s -> 100 u/s at 3s -> 400 u/s at 6s+
  assert.equal(getAtomicPlasmaDomeExpansionSpeed(0), 30);
  assert.equal(getAtomicPlasmaDomeExpansionSpeed(3), 100);
  assert.equal(getAtomicPlasmaDomeExpansionSpeed(6), 400);
  assert.equal(getAtomicPlasmaDomeExpansionSpeed(20), 400);

  // Tiered damage at Level 1: exact impact core = 1500, expanding <=10,000u = 700, >10,000u = 400
  assert.equal(
    getAtomicPlasmaEffectivePower({
      distanceFromImpact: 50,
      currentDomeRadius: 500,
      level: 1,
      isFadingOut: false,
    }),
    1500
  );
  assert.equal(
    getAtomicPlasmaEffectivePower({
      distanceFromImpact: 6_000,
      currentDomeRadius: 8_000,
      level: 1,
      isFadingOut: false,
    }),
    700
  );
  assert.equal(
    getAtomicPlasmaEffectivePower({
      distanceFromImpact: 12_000,
      currentDomeRadius: 13_000,
      level: 1,
      isFadingOut: false,
    }),
    400
  );
  // During 4-second fade out after reaching 15,000u: damage reduced by 70% (* 0.30) -> 400 * 0.3 = 120
  assert.equal(
    getAtomicPlasmaEffectivePower({
      distanceFromImpact: 12_000,
      currentDomeRadius: 15_000,
      level: 1,
      isFadingOut: true,
    }),
    120
  );
  // Level scaling (+25% per level up to Level 3)
  assert.equal(getSuperWeaponStatsForLevel('atomic_plasma', 1).power, 1500);
  assert.equal(getSuperWeaponStatsForLevel('atomic_plasma', 2).power, 1875);
  assert.equal(getSuperWeaponStatsForLevel('atomic_plasma', 3).power, 2250);

  // 5-day repurchase cooldown enforcement
  const purchaseTs = 1_700_000_000_000;
  assert.equal(
    getAtomicPlasmaRepurchaseCooldownRemainingMs(purchaseTs, purchaseTs + 2 * 24 * 60 * 60 * 1000),
    3 * 24 * 60 * 60 * 1000
  );
  assert.equal(
    canPurchaseSuperWeaponForBase({
      baseLevel: 5,
      currentStoredSuperWeaponsCount: 0,
      typeId: 'atomic_plasma',
      lastAtomicPlasmaPurchasedAt: purchaseTs,
      nowMs: purchaseTs + 4 * 24 * 60 * 60 * 1000,
    }).allowed,
    false
  );
  assert.equal(
    canPurchaseSuperWeaponForBase({
      baseLevel: 5,
      currentStoredSuperWeaponsCount: 0,
      typeId: 'atomic_plasma',
      lastAtomicPlasmaPurchasedAt: purchaseTs,
      nowMs: purchaseTs + ATOMIC_PLASMA_REPURCHASE_COOLDOWN_MS,
    }).allowed,
    true
  );

  // Manual-only: strictly stripped from auto-defense config and excluded from random automatic base defense
  const normAuto = normalizeBaseAutoSuperWeaponConfig({
    enabled: true,
    allowedTypeIds: ['atomic_plasma', 'orbital_missile_launcher'],
    disabledWeaponIds: [],
    maxAutoActivations: 5,
    remainingAutoActivations: 5,
  });
  assert.equal(normAuto.allowedTypeIds.includes('atomic_plasma'), false);
  const pickedAuto = selectRandomAutoSuperWeaponForBase({
    config: {
      enabled: true,
      allowedTypeIds: ['atomic_plasma'],
      disabledWeaponIds: [],
      maxAutoActivations: 5,
      remainingAutoActivations: 5,
    },
    storedSuperWeapons: [
      { id: 'sw-ap-1', typeId: 'atomic_plasma', level: 1, remainingUses: 1, cooldownUntil: null },
    ],
    baseLevel: 5,
    hasActiveSuperWeapon: false,
    hasEnemyInThresholdOrUnderAttack: true,
    nowMs: Date.now(),
  });
  assert.equal(pickedAuto, null);
});

test('6-Zone × 30-Base Galactic Partitioning (180 Total Bases), Exact 15,000 u Hex Spacing, Non-Overlapping Bounds, Per-Zone NPC Maps & Zone Summaries', () => {
  assert.equal(GALAXY_ZONE_COUNT, 6);
  assert.equal(BASES_PER_ZONE, 30);
  assert.equal(GALAXY_ZONE_COUNT * BASES_PER_ZONE, TOTAL_STAR_BASES);

  const world = createInitialGalaxyWorld();
  assert.equal(world.bases.length, 180);

  // Verify each of the 6 zones has exactly 30 bases strictly inside its zone bounds
  for (let z = 1; z <= 6; z++) {
    const zb = getZoneBounds(z);
    const zoneBases = world.bases.filter((b) => b.zoneId === z);
    assert.equal(zoneBases.length, 30, `Zone ${z} must contain exactly 30 bases`);
    for (const b of zoneBases) {
      assert.equal(getZoneIdForBaseIndex(b.index - 1), z);
      assert.equal(getZoneIdForPoint(b.x, b.y), z);
      assert.ok(b.x >= zb.minX + 3000 && b.x <= zb.maxX - 3000);
      assert.ok(b.y >= zb.minY + 3000 && b.y <= zb.maxY - 3000);
    }
    // Verify per-zone independent NPC maps exist for all 6 zones
    assert.ok(world.pirateScheduleByZone?.[z], `Zone ${z} must have independent pirateSchedule`);
    assert.ok(world.titanusByZone?.[z], `Zone ${z} must have independent titanusState`);
    assert.ok(world.blessByZone?.[z], `Zone ${z} must have independent blessState`);
    assert.ok(world.bless2ByZone?.[z], `Zone ${z} must have independent bless2State`);
  }

  // Verify exact hex spacing inside a zone (nearest neighbor distance == 15,000 u ± 5)
  const z1Coords = generateZoneHexBaseCoords(1);
  assert.equal(z1Coords.length, 30);
  let minPairDist = Infinity;
  for (let i = 0; i < z1Coords.length; i++) {
    for (let j = i + 1; j < z1Coords.length; j++) {
      const d = Math.hypot(z1Coords[i].x - z1Coords[j].x, z1Coords[i].y - z1Coords[j].y);
      if (d < minPairDist) minPairDist = d;
    }
  }
  assert.ok(
    minPairDist >= BASE_SEPARATION_DISTANCE - 5 && minPairDist <= BASE_SEPARATION_DISTANCE + 5,
    `Minimum distance between bases in a zone (${minPairDist}) must respect exact 15,000 u spacing`
  );

  // Verify clampPointToZoneBounds strictly traps coordinates inside target zone
  const z3 = getZoneBounds(3);
  const clamped = clampPointToZoneBounds(-9999, 999999, 3, 200);
  assert.equal(clamped.x, z3.minX + 200);
  assert.equal(clamped.y, z3.maxY - 200);

  // Verify zone summaries accurately count human players and free bases per zone
  const bZ2 = world.bases.find((b) => b.zoneId === 2)!;
  bZ2.ownerId = 'human-test-z2';
  bZ2.ownerName = 'CmdZ2';
  bZ2.isAiFaction = false;
  world.players['human-test-z2'] = {
    id: 'human-test-z2',
    username: 'CmdZ2',
    passwordHash: 'x',
    blocks: 5000,
    crystals: 1000,
    baseId: bZ2.id,
    zoneId: 2,
    alliedPlayerIds: [],
    pendingAllianceRequestsFrom: [],
    declaredWarOnIds: [],
    unlockedCruiserPowers: [],
    isOnline: true,
    lastSeenAt: Date.now(),
    battlePoints: 50,
    destroyedUnitsCount: 3,
  } as any;
  const summaries = buildGalaxyZoneSummaries(world.bases);
  assert.equal(summaries.length, 6);
  const sumZ2 = summaries.find((s) => s.zoneId === 2)!;
  assert.equal(sumZ2.playerCount, 1);
  assert.equal(sumZ2.freeBasesCount, 29);
  const sumZ5 = summaries.find((s) => s.zoneId === 5)!;
  assert.equal(sumZ5.playerCount, 0);
  assert.equal(sumZ5.freeBasesCount, 30);
});

test('Batch Ship & Defense Upgrade Cost Calculations & Automatic Random Defense Distribution', () => {
  const now = 1_700_000_000_000;
  const s1Cost = getShipStatsForLevel('interceptor', 1);
  const s2Cost = getShipStatsForLevel('solar_fighter', 3);
  const shipBatch = calculateBatchShipUpgradeCost(
    [
      { id: 'sh-1', typeId: 'interceptor', level: 1, energy: 100, upgradeCompletesAt: null },
      { id: 'sh-2', typeId: 'solar_fighter', level: 3, energy: 100, upgradeCompletesAt: null },
      { id: 'sh-max', typeId: 'cruser', level: MAX_SHIP_LEVEL, energy: 100, upgradeCompletesAt: null },
      { id: 'sh-busy', typeId: 'emerald_frigate', level: 2, energy: 100, upgradeCompletesAt: now + 30_000 },
    ],
    now
  );
  assert.equal(shipBatch.eligibleIds.length, 2);
  assert.equal(shipBatch.skippedIds.length, 2);
  assert.deepEqual(shipBatch.eligibleIds, ['sh-1', 'sh-2']);
  assert.equal(shipBatch.totalBlocks, s1Cost.upgradeCostBlocks + s2Cost.upgradeCostBlocks);
  assert.equal(shipBatch.totalCrystals, s1Cost.upgradeCostCrystals + s2Cost.upgradeCostCrystals);

  const d1Cost = getDefenseStatsForBaseLevel('kinetic_turret', 3, 1);
  const d2Cost = getDefenseStatsForBaseLevel('plasma_cannon', 3, 2);
  const defBatch = calculateBatchDefenseUpgradeCost(
    [
      { id: 'df-1', typeId: 'kinetic_turret', level: 1, energy: 100, upgradeCompletesAt: null },
      { id: 'df-2', typeId: 'plasma_cannon', level: 2, energy: 100, upgradeCompletesAt: null },
      { id: 'df-busy', typeId: 'missile_launcher', level: 1, energy: 100, upgradeCompletesAt: now + 15_000 },
    ],
    3,
    now
  );
  assert.equal(defBatch.eligibleIds.length, 2);
  assert.equal(defBatch.skippedIds.length, 1);
  assert.equal(defBatch.totalBlocks, d1Cost.upgradeCostBlocks + d2Cost.upgradeCostBlocks);
  assert.equal(defBatch.totalCrystals, d1Cost.upgradeCostCrystals + d2Cost.upgradeCostCrystals);

  // Automatic random distribution of selected defenses inside placement threshold without overlapping
  const maxR = getBaseCapacities(5).maxDefenseRadius;
  const fixedDef = {
    id: 'fixed-0',
    typeId: 'kinetic_turret' as const,
    angleRad: 0.4,
    distance: 170,
    placement: 'perimeter' as const,
    energy: 100,
  };
  const allDefs = [
    fixedDef,
    { id: 'mv-1', typeId: 'missile_launcher' as const, angleRad: 0.5, distance: 120, placement: 'perimeter' as const, energy: 100 },
    { id: 'mv-2', typeId: 'plasma_cannon' as const, angleRad: 0.6, distance: 120, placement: 'perimeter' as const, energy: 100 },
    { id: 'mv-3', typeId: 'ion_shield_tower' as const, angleRad: 0.7, distance: 120, placement: 'perimeter' as const, energy: 100 },
    { id: 'mv-4', typeId: 'kinetic_turret' as const, angleRad: 0.8, distance: 120, placement: 'perimeter' as const, energy: 100 },
  ];
  const distributed = computeRandomDefenseDistribution({
    allDefenses: allDefs,
    selectedDefenseIds: ['mv-1', 'mv-2', 'mv-3', 'mv-4'],
    maxDefenseRadius: maxR,
  });
  assert.equal(distributed.length, 4);

  const finalPositions = [
    { id: fixedDef.id, typeId: fixedDef.typeId, angleRad: fixedDef.angleRad, distance: fixedDef.distance },
    ...distributed.map((p) => {
      const src = allDefs.find((d) => d.id === p.id)!;
      return { id: p.id, typeId: src.typeId, angleRad: p.angleRad, distance: p.distance };
    }),
  ];
  for (const p of distributed) {
    assert.ok(
      p.distance >= MIN_DEFENSE_PLACEMENT_RADIUS && p.distance <= maxR,
      `Placed distance ${p.distance} must stay inside [${MIN_DEFENSE_PLACEMENT_RADIUS}, ${maxR}]`
    );
  }
  for (let i = 0; i < finalPositions.length; i++) {
    for (let j = i + 1; j < finalPositions.length; j++) {
      const a = finalPositions[i];
      const b = finalPositions[j];
      const ax = Math.cos(a.angleRad) * a.distance;
      const ay = Math.sin(a.angleRad) * a.distance;
      const bx = Math.cos(b.angleRad) * b.distance;
      const by = Math.sin(b.angleRad) * b.distance;
      const dist = Math.hypot(ax - bx, ay - by);
      const minSep = getDefenseSpacingRadius(a.typeId) + getDefenseSpacingRadius(b.typeId) + 4;
      assert.ok(
        dist >= minSep - 0.5,
        `Defenses ${a.id} and ${b.id} must not overlap (dist=${dist.toFixed(1)}, minSep=${minSep})`
      );
    }
  }
});

test('Per-Zone Ranking vs Universal Ranking across 8 Zones', () => {
  const world = createInitialGalaxyWorld();
  const baseZ1 = world.bases.find((b) => b.zoneId === 1)!;
  const baseZ4 = world.bases.find((b) => b.zoneId === 4)!;
  baseZ1.ownerId = 'p-z1';
  baseZ1.ownerName = 'AlphaZ1';
  baseZ1.isAiFaction = false;
  baseZ4.ownerId = 'p-z4';
  baseZ4.ownerName = 'OmegaZ4';
  baseZ4.isAiFaction = false;

  const players: Record<string, any> = {
    'p-z1': {
      id: 'p-z1',
      username: 'AlphaZ1',
      blocks: 25000,
      crystals: 1200,
      baseId: baseZ1.id,
      zoneId: 1,
      battlePoints: 80,
      destroyedUnitsCount: 12,
    },
    'p-z4': {
      id: 'p-z4',
      username: 'OmegaZ4',
      blocks: 90000,
      crystals: 5000,
      baseId: baseZ4.id,
      zoneId: 4,
      battlePoints: 140,
      destroyedUnitsCount: 30,
    },
  };

  const z1Only = buildGalaxyPlayerRankings({
    players,
    bases: world.bases,
    ships: [],
    zoneIdFilter: 1,
  });
  assert.equal(z1Only.battles.length, 1);
  assert.equal(z1Only.battles[0].playerId, 'p-z1');
  assert.equal(z1Only.battles[0].zoneId, 1);

  const universal = buildGalaxyPlayerRankings({
    players,
    bases: world.bases,
    ships: [],
    zoneIdFilter: null,
  });
  assert.equal(universal.battles.length, 2);
  assert.equal(universal.battles[0].playerId, 'p-z4');
  assert.equal(universal.battles[0].zoneId, 4);
  assert.equal(universal.battles[1].playerId, 'p-z1');
  assert.equal(universal.battles[1].zoneId, 1);
});

test('Progressive Zone Unlocking with Active Occupied-Zone Choice & Canonical Zone Preservation on Restore', () => {
  const world = createInitialGalaxyWorld();

  // 1. Fresh galaxy (all 8 zones empty): ONLY Zone 1 is open; Zones 2..8 are locked
  assert.deepEqual(getOpenZoneIdsForBasePurchase(world.bases), [1]);
  assert.equal(canPurchaseBaseInZone(world.bases, 1).allowed, true);
  assert.equal(canPurchaseBaseInZone(world.bases, 2).allowed, false);

  // 2. Partially occupied Zone 1 (5 players): still ONLY Zone 1 is open until filled
  const z1Bases = world.bases.filter((b) => b.zoneId === 1);
  for (let i = 0; i < 5; i++) {
    z1Bases[i].ownerId = `human-z1-${i}`;
    z1Bases[i].isAiFaction = false;
  }
  assert.deepEqual(getOpenZoneIdsForBasePurchase(world.bases), [1]);
  assert.equal(canPurchaseBaseInZone(world.bases, 2).allowed, false);

  // 3. Zone 1 completely filled (30/30): Zone 2 unlocks automatically while Zones 3..8 stay locked
  for (let i = 5; i < BASES_PER_ZONE; i++) {
    z1Bases[i].ownerId = `human-z1-${i}`;
    z1Bases[i].isAiFaction = false;
  }
  assert.deepEqual(getOpenZoneIdsForBasePurchase(world.bases), [2]);
  assert.equal(canPurchaseBaseInZone(world.bases, 1).allowed, false);
  assert.equal(canPurchaseBaseInZone(world.bases, 2).allowed, true);
  assert.equal(canPurchaseBaseInZone(world.bases, 3).allowed, false);

  // 4. Zone 2 gets 1 player, and a player in Zone 1 leaves/loses base -> BOTH Zone 1 and Zone 2 are selectable (Zones 3..8 stay locked)
  const z2Bases = world.bases.filter((b) => b.zoneId === 2);
  z2Bases[0].ownerId = 'human-z2-0';
  z2Bases[0].isAiFaction = false;
  z1Bases[BASES_PER_ZONE - 1].ownerId = null;
  assert.deepEqual(getOpenZoneIdsForBasePurchase(world.bases), [1, 2]);
  assert.equal(canPurchaseBaseInZone(world.bases, 1).allowed, true);
  assert.equal(canPurchaseBaseInZone(world.bases, 2).allowed, true);
  assert.equal(canPurchaseBaseInZone(world.bases, 3).allowed, false);

  // 5. If Zone 3 also had 1 player left after others left, player can choose between Zones 1, 2, or 3 (4..8 stay locked)
  const z3Bases = world.bases.filter((b) => b.zoneId === 3);
  z3Bases[0].ownerId = 'human-z3-survivor';
  z3Bases[0].isAiFaction = false;
  assert.deepEqual(getOpenZoneIdsForBasePurchase(world.bases), [1, 2, 3]);
  assert.equal(canPurchaseBaseInZone(world.bases, 3).allowed, true);
  assert.equal(canPurchaseBaseInZone(world.bases, 4).allowed, false);

  // 6. Verify restoreAllPlayersFromIndividualFiles NEVER overwrites canonical zone coordinates with stale pre-zone x/y
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-zone-restore-'));
  try {
    const freshWorld = createInitialGalaxyWorld();
    const targetBase = freshWorld.bases.find((b) => b.zoneId === 2)!;
    const canonicalX = targetBase.x;
    const canonicalY = targetBase.y;
    const canonicalZone = targetBase.zoneId!;

    // Simulate legacy individual player file with stale pre-zone coordinates (far outside Zone 2)
    const playersDir = path.join(tmpDir, 'players');
    fs.mkdirSync(playersDir, { recursive: true });
    const legacyRecord = {
      uniquePlayerId: 'legacy-owner-1',
      savedAt: Date.now(),
      account: {
        id: 'legacy-owner-1',
        username: 'LegacyCmd',
        passwordHash: 'hash',
        blocks: 5000,
        crystals: 1200,
        baseId: targetBase.id,
        alliedPlayerIds: [],
        pendingAllianceRequestsFrom: [],
        declaredWarOnIds: [],
        unlockedCruiserPowers: [],
        isOnline: false,
        lastSeenAt: Date.now(),
      },
      ownedBase: {
        ...targetBase,
        ownerId: 'legacy-owner-1',
        ownerName: 'LegacyCmd',
        level: 4,
        x: 230000, // stale pre-zone coordinate outside Zone 2!
        y: 230000,
        zoneId: undefined,
      },
      ownedShips: [],
    };
    fs.writeFileSync(
      path.join(playersDir, 'player-legacy-owner-1.json'),
      JSON.stringify(legacyRecord),
      'utf8'
    );

    restoreAllPlayersFromIndividualFiles(freshWorld, tmpDir);
    const restoredBase = freshWorld.bases.find((b) => b.id === targetBase.id)!;
    assert.equal(restoredBase.ownerId, 'legacy-owner-1');
    assert.equal(restoredBase.level, 4);
    assert.equal(restoredBase.x, canonicalX, 'Restored base must keep canonical zone X');
    assert.equal(restoredBase.y, canonicalY, 'Restored base must keep canonical zone Y');
    assert.equal(restoredBase.zoneId, canonicalZone, 'Restored base must keep canonical zoneId');
    assert.equal(getZoneIdForPoint(restoredBase.x, restoredBase.y), canonicalZone);
    assert.equal(freshWorld.players['legacy-owner-1'].zoneId, canonicalZone);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Multi-Network EVM & Multi-Token Exchange: Admin config persistence, dynamic buy/sell rates, minimum Block, checklists, and strict validation', async () => {
  const {
    setupOrAuthenticateSingleAdmin,
    updateAdminBlockchainDashboardConfig,
    getPublicActiveBlockchainConfig,
    loadOrInitEncryptedAdminVault,
  } = await import('./securityVault');

  // 1. Default config normalization and buy/sell rate calculation
  const defaultCfg = normalizeAdminBlockchainConfig(createDefaultAdminBlockchainConfig());
  assert.equal(defaultCfg.networks.length >= 1, true);
  assert.equal((defaultCfg.tokens || []).length >= 1, true);
  assert.equal(defaultCfg.networks[0].enabledForUsers, true);
  assert.equal(defaultCfg.tokens![0].enabledForUsers, true);
  assert.equal(calculateBlocksFromTokenBuy(2, 500), 1000);
  assert.equal(calculateTokenFromBlockSell(1000, 0.0018), 1.8);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-multi-net-exchange-'));
  try {
    const setupAdmin = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      username: 'MultiNetAdmin',
      password: 'StrongPassword99!',
    });
    assert.equal(setupAdmin.authenticated, true);
    const sessionToken = setupAdmin.sessionToken || '';

    // 2. Admin adds a second EVM network (Polygon Mainnet) and custom ERC-20 token (USDT)
    const addNetRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      upsertNetwork: {
        id: 'polygon-mainnet',
        networkName: 'Polygon PoS',
        chainId: 137,
        rpcUrl: 'https://polygon-rpc.com',
        blockExplorerUrl: 'https://polygonscan.com',
        currencySymbol: 'POL',
        currencyDecimals: 18,
        enabledForUsers: true,
      },
    });
    assert.equal(addNetRes.ok, true);

    const addTokenRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      upsertToken: {
        id: 'polygon-usdt',
        networkId: 'polygon-mainnet',
        name: 'Tether USD',
        symbol: 'USDT',
        contractAddress: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
        decimals: 6,
        isNativeCurrency: false,
        blocksPerToken: 500,
        tokensPerBlock: 0.0018,
        minBlockToTokenSwap: 10000,
        minTokenToBlockSwap: 2,
        enabledForUsers: true,
      },
    });
    assert.equal(addTokenRes.ok, true);

    // 3. Reload from encrypted disk vault and verify persistence + dynamic user selection
    const reloadedVault = loadOrInitEncryptedAdminVault(tmpDir);
    const catalog = getUserSelectableExchangeCatalog(reloadedVault.config);
    // 6 default preset networks (Blessing, Polygon, BNB, Ethereum, Avalanche, Aurora) + polygon-mainnet = 7
    assert.equal(catalog.enabledNetworks.length, 7);
    assert.equal(catalog.enabledTokens.length, 7);
    assert.equal(catalog.enabledNetworks.some((n) => n.id === 'polygon-mainnet'), true);
    assert.equal(catalog.enabledTokens.some((t) => t.id === 'polygon-usdt'), true);

    const pubPolygon = getPublicActiveBlockchainConfig(tmpDir, {
      networkId: 'polygon-mainnet',
      tokenId: 'polygon-usdt',
      strictRequested: true,
    });
    assert.equal(pubPolygon.selectionAllowed, true);
    assert.equal(pubPolygon.hasEnabledExchangeOptions, true);
    assert.equal(pubPolygon.networkName, 'Polygon PoS');
    assert.equal(pubPolygon.chainId, 137);
    assert.equal(pubPolygon.tokenName, 'Tether USD');
    assert.equal(pubPolygon.tokenSymbol, 'USDT');
    assert.equal(pubPolygon.tokenDecimals, 6);
    assert.equal(pubPolygon.blocksPerToken, 500);
    assert.equal(pubPolygon.tokensPerBlock, 0.0018);
    assert.equal(pubPolygon.minBlockToTokenSwap, 10000);
    assert.equal(pubPolygon.minTokenToBlockSwap, 2);

    // MetaMask network parameters helper works for arbitrary EVM network
    const mmParams = getEvmNetworkMetamaskParams({
      chainId: pubPolygon.chainId,
      networkName: pubPolygon.networkName,
      currencySymbol: pubPolygon.currencySymbol,
      currencyDecimals: pubPolygon.currencyDecimals,
      rpcUrl: pubPolygon.rpcUrl,
      blockExplorerUrl: pubPolygon.blockExplorerUrl,
    });
    assert.equal(mmParams.chainId, '0x89');
    assert.equal(mmParams.chainName, 'Polygon PoS');
    assert.equal(mmParams.nativeCurrency.symbol, 'POL');

    // 4. Checklist enforcement: Admin unchecks polygon-usdt -> hidden from users & blocked on strict selection
    const uncheckTokenRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      tokensEnabledMap: { 'polygon-usdt': false },
    });
    assert.equal(uncheckTokenRes.ok, true);

    const pubUncheckedToken = getPublicActiveBlockchainConfig(tmpDir, {
      networkId: 'polygon-mainnet',
      tokenId: 'polygon-usdt',
      strictRequested: true,
    });
    assert.equal(pubUncheckedToken.selectionAllowed, false);
    assert.equal(
      pubUncheckedToken.enabledTokens.some((t) => t.id === 'polygon-usdt'),
      false
    );

    // 5. Re-enable token, uncheck entire Polygon network -> Polygon and its tokens unavailable to users
    updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      tokensEnabledMap: { 'polygon-usdt': true },
      networksEnabledMap: { 'polygon-mainnet': false },
    });
    const pubUncheckedNet = getPublicActiveBlockchainConfig(tmpDir, {
      networkId: 'polygon-mainnet',
      tokenId: 'polygon-usdt',
      strictRequested: true,
    });
    assert.equal(pubUncheckedNet.selectionAllowed, false);
    assert.equal(
      pubUncheckedNet.enabledNetworks.some((n) => n.id === 'polygon-mainnet'),
      false
    );
    assert.equal(
      pubUncheckedNet.enabledTokens.some((t) => t.id === 'polygon-usdt'),
      false
    );

    // 6. resolveUserExchangeSelection falls back to enabled Blessing network when not strict
    const fallbackSel = resolveUserExchangeSelection({
      config: loadOrInitEncryptedAdminVault(tmpDir).config,
      requestedNetworkId: 'polygon-mainnet',
      requestedTokenId: 'polygon-usdt',
      strictRequested: false,
    });
    assert.equal(fallbackSel.allowed, true);
    assert.equal(fallbackSel.network?.id, 'net-797966');

    // 7. Strict server-side input validation rejects malicious RPC URLs, invalid contracts, and non-positive rates
    const badRpcRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      upsertNetwork: {
        id: 'bad-net',
        networkName: 'Bad Net',
        chainId: 999,
        rpcUrl: 'javascript:alert(1)',
        currencySymbol: 'BAD',
        currencyDecimals: 18,
      },
    });
    assert.equal(badRpcRes.ok, false);

    const badContractRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      upsertToken: {
        id: 'bad-tok',
        networkId: 'net-797966',
        name: 'Bad Token',
        symbol: 'BAD',
        contractAddress: 'not-an-address',
        decimals: 18,
        isNativeCurrency: false,
        blocksPerToken: 100,
        tokensPerBlock: 0.01,
        minBlockToTokenSwap: 1000,
        minTokenToBlockSwap: 1,
        enabledForUsers: true,
      },
    });
    assert.equal(badContractRes.ok, false);

    const badRateRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      upsertToken: {
        id: 'bad-rate',
        networkId: 'net-797966',
        name: 'Zero Rate Token',
        symbol: 'ZRT',
        contractAddress: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
        decimals: 18,
        isNativeCurrency: false,
        blocksPerToken: 0,
        tokensPerBlock: -5,
        minBlockToTokenSwap: 1000,
        minTokenToBlockSwap: 1,
        enabledForUsers: true,
      },
    });
    assert.equal(badRateRes.ok, false);

    // 8. Unauthorized session token is rejected server-side
    const unauthRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: 'invalid-session-token',
      networksEnabledMap: { 'net-797966': false },
    });
    assert.equal(unauthRes.ok, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('45. Default EVM networks (Polygon, BNB, Ethereum, Avalanche, Aurora) with icons, custom icon URL/URI persistence & security validation, Admin font-size max 17, and Game Wallet balance supervision', async () => {
  const {
    ADMIN_DASHBOARD_DEFAULT_FONT_SIZE,
    ADMIN_DASHBOARD_MAX_FONT_SIZE,
    ADMIN_DASHBOARD_MIN_FONT_SIZE,
    clampAdminDashboardFontSize,
    createDefaultAdminBlockchainConfig,
    DEFAULT_CHAIN_ICON_URLS,
    isValidAssetIconUri,
    normalizeAdminBlockchainConfig,
    resolveRenderableAssetIconUrl,
  } = await import('./rules');
  const {
    getPublicActiveBlockchainConfig,
    initOrLoadInvisibleBlessingWallet,
    querySystemGameWalletBalancesAcrossNetworks,
    setupOrAuthenticateSingleAdmin,
    updateAdminBlockchainDashboardConfig,
  } = await import('./securityVault');

  // 1. Default presets include Polygon, BNB Smart Chain, Ethereum, Avalanche C-Chain, and Aurora with their representative icons
  const defaultCfg = normalizeAdminBlockchainConfig(createDefaultAdminBlockchainConfig());
  const expectedChainChecks = [
    { id: 'net-137', chainId: 137, iconUrl: DEFAULT_CHAIN_ICON_URLS[137] },
    { id: 'net-56', chainId: 56, iconUrl: DEFAULT_CHAIN_ICON_URLS[56] },
    { id: 'net-1', chainId: 1, iconUrl: DEFAULT_CHAIN_ICON_URLS[1] },
    { id: 'net-43114', chainId: 43114, iconUrl: DEFAULT_CHAIN_ICON_URLS[43114] },
    { id: 'net-1313161554', chainId: 1313161554, iconUrl: DEFAULT_CHAIN_ICON_URLS[1313161554] },
  ];
  for (const exp of expectedChainChecks) {
    const net = defaultCfg.networks.find((n) => n.id === exp.id);
    assert.ok(net, `Expected default network ${exp.id}`);
    assert.equal(net.chainId, exp.chainId);
    assert.equal(net.iconUrl, exp.iconUrl);
    const defaultTok = (defaultCfg.tokens || []).find((t) => t.networkId === exp.id);
    assert.ok(defaultTok, `Expected default token for ${exp.id}`);
    assert.equal(defaultTok.iconUrl, exp.iconUrl);
  }

  // 2. Safe asset icon URI validator & IPFS resolver
  assert.equal(isValidAssetIconUri('https://example.com/token.png'), true);
  assert.equal(isValidAssetIconUri('/assets/chains/polygon.svg'), true);
  assert.equal(isValidAssetIconUri('ipfs://QmTestHash123/icon.png'), true);
  assert.equal(
    resolveRenderableAssetIconUrl('ipfs://QmTestHash123/icon.png'),
    'https://ipfs.io/ipfs/QmTestHash123/icon.png'
  );
  assert.equal(isValidAssetIconUri('javascript:alert(1)'), false);
  assert.equal(isValidAssetIconUri('data:text/html;base64,PHNjcmlwdD4='), false);
  assert.equal(isValidAssetIconUri('//evil.example/x.png'), false);

  // 3. Admin dashboard font-size clamping (strict maximum 17, minimum 11)
  assert.equal(ADMIN_DASHBOARD_MIN_FONT_SIZE, 11);
  assert.equal(ADMIN_DASHBOARD_MAX_FONT_SIZE, 17);
  assert.equal(clampAdminDashboardFontSize(24), 17);
  assert.equal(clampAdminDashboardFontSize(17), 17);
  assert.equal(clampAdminDashboardFontSize(5), 11);
  assert.equal(clampAdminDashboardFontSize(NaN), ADMIN_DASHBOARD_DEFAULT_FONT_SIZE);

  // 4. Custom icon URL/URI persistence on both networks & tokens + server-side rejection of unsafe URIs
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-icons-wallet-test-'));
  try {
    const setupAdmin = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      username: 'IconWalletAdmin',
      password: 'SecureAdminPassword123!',
    });
    assert.equal(setupAdmin.authenticated, true);
    const sessionToken = setupAdmin.sessionToken || '';

    const customNetRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      upsertNetwork: {
        id: 'arbitrum-one',
        networkName: 'Arbitrum One',
        chainId: 42161,
        rpcUrl: 'https://arb1.arbitrum.io/rpc',
        blockExplorerUrl: 'https://arbiscan.io',
        currencySymbol: 'ETH',
        currencyDecimals: 18,
        iconUrl: 'https://icons.example.org/arbitrum.png',
        enabledForUsers: true,
      },
    });
    assert.equal(customNetRes.ok, true);

    const customTokRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      upsertToken: {
        id: 'arb-usdc',
        networkId: 'arbitrum-one',
        name: 'USD Coin',
        symbol: 'USDC',
        contractAddress: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
        decimals: 6,
        isNativeCurrency: false,
        iconUrl: 'ipfs://QmUsdcIconHash/usdc.png',
        blocksPerToken: 250,
        tokensPerBlock: 0.0035,
        minBlockToTokenSwap: 5000,
        minTokenToBlockSwap: 1,
        enabledForUsers: true,
      },
    });
    assert.equal(customTokRes.ok, true);

    const pubArb = getPublicActiveBlockchainConfig(tmpDir, {
      networkId: 'arbitrum-one',
      tokenId: 'arb-usdc',
      strictRequested: true,
    });
    assert.equal(pubArb.networkIconUrl, 'https://icons.example.org/arbitrum.png');
    assert.equal(pubArb.tokenIconUrl, 'ipfs://QmUsdcIconHash/usdc.png');

    // Reject malicious iconUrl on network and token
    const badNetIcon = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      upsertNetwork: {
        id: 'arbitrum-one',
        networkName: 'Arbitrum One',
        chainId: 42161,
        rpcUrl: 'https://arb1.arbitrum.io/rpc',
        currencySymbol: 'ETH',
        currencyDecimals: 18,
        iconUrl: 'javascript:alert(1)',
      },
    });
    assert.equal(badNetIcon.ok, false);

    const badTokIcon = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      upsertToken: {
        id: 'arb-usdc',
        networkId: 'arbitrum-one',
        name: 'USD Coin',
        symbol: 'USDC',
        contractAddress: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
        decimals: 6,
        isNativeCurrency: false,
        iconUrl: 'data:text/html;base64,PHNjcmlwdD4=',
        blocksPerToken: 250,
        tokensPerBlock: 0.0035,
        minBlockToTokenSwap: 5000,
        minTokenToBlockSwap: 1,
      },
    });
    assert.equal(badTokIcon.ok, false);

    // 5. Game Wallet supervision returns public wallet address + structured network/token snapshot without exposing private keys
    const sysWallet = initOrLoadInvisibleBlessingWallet(tmpDir);
    // Point a local unreachable RPC network to verify fast timeout & clean snapshot structure
    updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken,
      upsertNetwork: {
        id: 'local-offline-net',
        networkName: 'Offline Test Chain',
        chainId: 31337,
        rpcUrl: 'http://127.0.0.1:1',
        currencySymbol: 'TEST',
        currencyDecimals: 18,
        iconUrl: '/assets/chains/ethereum.svg',
      },
      upsertToken: {
        id: 'local-offline-tok',
        networkId: 'local-offline-net',
        name: 'Test Token',
        symbol: 'TTK',
        contractAddress: '0x000000000000000000000000000000000000dEaD',
        decimals: 18,
        isNativeCurrency: false,
        iconUrl: '/assets/chains/polygon.svg',
        blocksPerToken: 100,
        tokensPerBlock: 0.01,
        minBlockToTokenSwap: 1000,
        minTokenToBlockSwap: 1,
      },
    });

    const walletSnap = await querySystemGameWalletBalancesAcrossNetworks({
      dataDir: tmpDir,
      walletAddress: sysWallet.address,
      networkId: 'local-offline-net',
    });
    assert.equal(walletSnap.walletAddress, sysWallet.address);
    assert.equal(walletSnap.networks.length, 1);
    assert.equal(walletSnap.networks[0].networkId, 'local-offline-net');
    assert.equal(walletSnap.networks[0].iconUrl, '/assets/chains/ethereum.svg');
    assert.equal(walletSnap.networks[0].tokens.length, 1);
    assert.equal(walletSnap.networks[0].tokens[0].symbol, 'TTK');
    assert.equal(walletSnap.networks[0].tokens[0].iconUrl, '/assets/chains/polygon.svg');
    assert.equal(JSON.stringify(walletSnap).toLowerCase().includes('privatekey'), false);
    assert.equal('privateKey' in sysWallet, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// TEST 46: Away Mode ("Modo Ausente") — 4h/Day Free Quota, 2 Same-Day Pauses,
// 4,200 Block/h Extra Hours up to 5 Days (120h), 85% Proportional Zone Distribution,
// and 3-Hour No-Combat Requirement & Scheduled Activation
// ============================================================================
import {
  AWAY_MODE_FREE_DAILY_DURATION_MS,
  AWAY_MODE_MAX_DAILY_FREE_PAUSES,
  AWAY_MODE_EXTRA_HOUR_COST_BLOCKS,
  AWAY_MODE_MAX_PAID_DAYS,
  AWAY_MODE_MAX_PAID_HOURS,
  AWAY_MODE_ZONE_DISTRIBUTION_RATIO,
  AWAY_MODE_MIN_NO_COMBAT_MS,
  getAwayModeDayKey,
  isAwayModeDomeActive,
  getAwayModeRemainingTime,
  syncPlayerDailyAwayModeQuota,
  getAwayModeNoCombatStatus,
  deactivatePlayerAwayModeState,
  calculateAwayModePaidCostAndDistribution,
} from './rules';

test('Away Mode (Modo Ausente): 4h daily free dome, up to 2 same-day pauses retaining remaining time, 1000 Block/h up to 5 days (120h), 85% proportional zone Block distribution, and 3-hour no-combat validation', () => {
  assert.equal(AWAY_MODE_FREE_DAILY_DURATION_MS, 4 * 60 * 60 * 1000);
  assert.equal(AWAY_MODE_MAX_DAILY_FREE_PAUSES, 2);
  assert.equal(AWAY_MODE_EXTRA_HOUR_COST_BLOCKS, 1_000);
  assert.equal(AWAY_MODE_MAX_PAID_DAYS, 5);
  assert.equal(AWAY_MODE_MAX_PAID_HOURS, 120);
  assert.equal(AWAY_MODE_ZONE_DISTRIBUTION_RATIO, 0.85);
  assert.equal(AWAY_MODE_MIN_NO_COMBAT_MS, 3 * 60 * 60 * 1000);

  const now = Date.UTC(2026, 10, 25, 12, 0, 0);
  const todayKey = getAwayModeDayKey(now);
  assert.equal(todayKey, '2026-11-25');

  // 1. Fresh daily quota grants 4 hours (14,400,000 ms) and 0 pauses used
  const initialQuota = syncPlayerDailyAwayModeQuota(
    {
      awayModeDayKey: undefined,
      awayModeFreeRemainingMs: undefined,
      awayModeFreePausesUsedToday: undefined,
    },
    now
  );
  assert.equal(initialQuota.wasResetForNewDay, true);
  assert.equal(initialQuota.awayModeDayKey, '2026-11-25');
  assert.equal(initialQuota.awayModeFreeRemainingMs, 4 * 3600 * 1000);
  assert.equal(initialQuota.awayModeFreePausesUsedToday, 0);

  // 2. Activate free dome for 4 hours, then pause after 1 hour (3h remaining) -> Pause #1 preserves 3h
  const firstStart = now;
  const firstFreeEnd = firstStart + initialQuota.awayModeFreeRemainingMs;
  assert.equal(isAwayModeDomeActive(firstFreeEnd, firstStart + 1000), true);
  assert.equal(getAwayModeRemainingTime(firstFreeEnd, firstStart).hours, 4);

  const after1Hour = firstStart + 1 * 3600 * 1000;
  const pause1 = deactivatePlayerAwayModeState({
    awayModeUntil: firstFreeEnd,
    awayModeFreePortionEndsAt: firstFreeEnd,
    awayModeDayKey: todayKey,
    awayModeFreeRemainingMs: 0,
    awayModeFreePausesUsedToday: 0,
    nowMs: after1Hour,
  });
  assert.equal(pause1.preservedFreeMs, 3 * 3600 * 1000);
  assert.equal(pause1.awayModeFreeRemainingMs, 3 * 3600 * 1000);
  assert.equal(pause1.awayModeFreePausesUsedToday, 1);

  // 3. Re-activate with 3h remaining, pause after another 1h (2h remaining) -> Pause #2 preserves 2h
  const secondStart = after1Hour + 600_000;
  const secondFreeEnd = secondStart + pause1.awayModeFreeRemainingMs;
  const after2ndHour = secondStart + 1 * 3600 * 1000;
  const pause2 = deactivatePlayerAwayModeState({
    awayModeUntil: secondFreeEnd,
    awayModeFreePortionEndsAt: secondFreeEnd,
    awayModeDayKey: todayKey,
    awayModeFreeRemainingMs: 0,
    awayModeFreePausesUsedToday: pause1.awayModeFreePausesUsedToday,
    nowMs: after2ndHour,
  });
  assert.equal(pause2.preservedFreeMs, 2 * 3600 * 1000);
  assert.equal(pause2.awayModeFreeRemainingMs, 2 * 3600 * 1000);
  assert.equal(pause2.awayModeFreePausesUsedToday, 2);

  // 4. Third activation on the same day: since 2 pauses were already used today, deactivating early forfeits remaining free time for today
  const thirdStart = after2ndHour + 600_000;
  const thirdFreeEnd = thirdStart + pause2.awayModeFreeRemainingMs;
  const after30Min = thirdStart + 30 * 60 * 1000;
  const pause3 = deactivatePlayerAwayModeState({
    awayModeUntil: thirdFreeEnd,
    awayModeFreePortionEndsAt: thirdFreeEnd,
    awayModeDayKey: todayKey,
    awayModeFreeRemainingMs: 0,
    awayModeFreePausesUsedToday: pause2.awayModeFreePausesUsedToday,
    nowMs: after30Min,
  });
  assert.equal(pause3.preservedFreeMs, 0);
  assert.equal(pause3.awayModeFreeRemainingMs, 0);
  assert.equal(pause3.awayModeFreePausesUsedToday, 2);

  // 5. Next UTC day resets quota back to 4h and 0 pauses
  const nextDayNow = now + 24 * 3600 * 1000;
  const nextDayQuota = syncPlayerDailyAwayModeQuota(
    {
      awayModeDayKey: todayKey,
      awayModeFreeRemainingMs: 0,
      awayModeFreePausesUsedToday: 2,
    },
    nextDayNow
  );
  assert.equal(nextDayQuota.wasResetForNewDay, true);
  assert.equal(nextDayQuota.awayModeFreeRemainingMs, 4 * 3600 * 1000);
  assert.equal(nextDayQuota.awayModeFreePausesUsedToday, 0);

  // 6. Paid extra hours: 1,000 Block per hour up to 120 hours (5 days), 85% distributed proportionally to zone players' Block balance
  const paidCalc = calculateAwayModePaidCostAndDistribution({
    payerPlayerId: 'p-payer',
    hours: 10,
    zonePlayers: [
      { id: 'p-payer', username: 'Payer', blocks: 500_000 },
      { id: 'p-rich', username: 'RichCmd', blocks: 30_000 },
      { id: 'p-mid', username: 'MidCmd', blocks: 10_000 },
    ],
  });
  assert.equal(paidCalc.hours, 10);
  assert.equal(paidCalc.totalCostBlocks, 10_000); // 10 * 1000
  assert.equal(paidCalc.distributedPoolBlocks, 8_500); // 85% of 10000
  assert.equal(paidCalc.recipients.length, 2); // Only active zone players excluding payer
  const richRec = paidCalc.recipients.find((r) => r.playerId === 'p-rich')!;
  const midRec = paidCalc.recipients.find((r) => r.playerId === 'p-mid')!;
  // Rich has 30,000 (75%) and Mid has 10,000 (25%) of 40,000 total zone blocks
  assert.equal(richRec.receivedBlocks > midRec.receivedBlocks, true);
  assert.equal(richRec.receivedBlocks, Math.round(8_500 * 0.75));
  assert.equal(richRec.receivedBlocks + midRec.receivedBlocks, 8_500);

  // Hours exceeding maximum 120h (5 days) are rejected
  const maxPaidCalc = calculateAwayModePaidCostAndDistribution({
    payerPlayerId: 'p-payer',
    hours: 999,
    zonePlayers: [],
  });
  assert.equal(maxPaidCalc.valid, false);

  const exactMaxPaidCalc = calculateAwayModePaidCostAndDistribution({
    payerPlayerId: 'p-payer',
    hours: 120,
    zonePlayers: [],
  });
  assert.equal(exactMaxPaidCalc.valid, true);
  assert.equal(exactMaxPaidCalc.hours, 120);
  assert.equal(exactMaxPaidCalc.totalCostBlocks, 120 * 1_000);

  // 7. 3-hour no-combat requirement check
  const noCombatFresh = getAwayModeNoCombatStatus(null, now);
  assert.equal(noCombatFresh.canActivateImmediately, true);
  assert.equal(noCombatFresh.remainingCooldownMs, 0);

  const combat1HourAgo = now - 1 * 3600 * 1000;
  const noCombatCooldown = getAwayModeNoCombatStatus(combat1HourAgo, now);
  assert.equal(noCombatCooldown.canActivateImmediately, false);
  assert.equal(noCombatCooldown.remainingCooldownMs, 2 * 3600 * 1000);
  assert.equal(noCombatCooldown.eligibleAtMs, combat1HourAgo + 3 * 3600 * 1000);

  const combat3HoursAgo = now - 3 * 3600 * 1000;
  const noCombatReady = getAwayModeNoCombatStatus(combat3HoursAgo, now);
  assert.equal(noCombatReady.canActivateImmediately, true);
  assert.equal(noCombatReady.remainingCooldownMs, 0);
});

test('Base Crystal Node Position Verification: preserves valid crystal node positions and repairs misplaced or stale coordinates to exact 330 u from base', () => {
  const baseX = 75_000;
  const baseY = 45_000;
  const baseIndex = 35;
  const angle = getCanonicalBaseCrystalAngle(baseIndex);
  const validX = Math.round(baseX + Math.cos(angle) * CRYSTAL_DISTANCE_FROM_BASE_CENTER);
  const validY = Math.round(baseY + Math.sin(angle) * CRYSTAL_DISTANCE_FROM_BASE_CENTER);

  // 1. A crystal node already properly positioned at 330 u from its base is left untouched
  const validNode: CrystalNodeState = {
    id: 'crystal-35',
    baseId: 'base-35',
    x: validX,
    y: validY,
    remaining: 3200,
    maxCapacity: 5000,
    depletedAt: null,
    regenDurationMs: CRYSTAL_REGEN_DURATION_MS,
  };
  const checkValid = ensureValidBaseCrystalNodePosition({
    baseId: 'base-35',
    baseIndex,
    baseX,
    baseY,
    baseLevel: 1,
    crystalNode: validNode,
  });
  assert.equal(checkValid.repaired, false);
  assert.equal(checkValid.crystalNode.x, validX);
  assert.equal(checkValid.crystalNode.y, validY);
  assert.equal(checkValid.crystalNode.remaining, 3200);

  // 2. A crystal node with stale/displaced coordinates (e.g. from an old layout or client backup) is repaired to exact 330 u from its base while preserving remaining crystals
  const displacedNode: CrystalNodeState = {
    id: 'crystal-35',
    baseId: 'base-35',
    x: 12_300,
    y: 88_400,
    remaining: 4100,
    maxCapacity: 5000,
    depletedAt: null,
    regenDurationMs: CRYSTAL_REGEN_DURATION_MS,
  };
  const checkDisplaced = ensureValidBaseCrystalNodePosition({
    baseId: 'base-35',
    baseIndex,
    baseX,
    baseY,
    baseLevel: 10,
    crystalNode: displacedNode,
  });
  assert.equal(checkDisplaced.repaired, true);
  assert.equal(checkDisplaced.crystalNode.x, validX);
  assert.equal(checkDisplaced.crystalNode.y, validY);
  const repairedDist = Math.hypot(
    checkDisplaced.crystalNode.x - baseX,
    checkDisplaced.crystalNode.y - baseY
  );
  assert.ok(Math.abs(repairedDist - CRYSTAL_DISTANCE_FROM_BASE_CENTER) <= 2);
  // Base Level 10 upgrades capacity from 5000 -> 10000 (+5000 added to 4100 = 9100)
  assert.equal(checkDisplaced.crystalNode.maxCapacity, 10_000);
  assert.equal(checkDisplaced.crystalNode.remaining, 9_100);
});

test('Hybrid WebSocket + HTTP Architecture: Coordinated state arbitration, Admin Render FPS (60/45/30 default 60), 30 Hz high-fluidity server ticks, User Graphics Quality levels, Smart Partial Fleet Delta Patches, Screen-Adapted Scenario View, and Persisted Player Menu Preferences', () => {
  // 1. Admin Render FPS (60 | 45 | 30, default 60) and High-Fluidity Real-Time Server Tick Rate (30 Hz)
  assert.deepEqual(ALLOWED_RENDER_FPS_OPTIONS, [60, 45, 30]);
  assert.equal(DEFAULT_RENDER_FPS, 60);
  assert.equal(SERVER_SIMULATION_TICK_RATE_HZ, 30);
  assert.equal(SERVER_SIMULATION_TICK_INTERVAL_MS, Math.round(1000 / SERVER_SIMULATION_TICK_RATE_HZ));

  // 1b. User-configurable Graphics Quality profiles (low / medium / high / ultra)
  assert.deepEqual(ALLOWED_GRAPHICS_QUALITY_LEVELS, ['low', 'medium', 'high', 'ultra']);
  assert.equal(DEFAULT_GRAPHICS_QUALITY, 'high');
  assert.equal(normalizeGraphicsQuality('low'), 'low');
  assert.equal(normalizeGraphicsQuality('ultra'), 'ultra');
  assert.equal(normalizeGraphicsQuality('invalid_tier'), 'high');
  const lowProfile = getGraphicsQualityProfile('low', 2);
  const mediumProfile = getGraphicsQualityProfile('medium', 2);
  const highProfile = getGraphicsQualityProfile('high', 2);
  const ultraProfile = getGraphicsQualityProfile('ultra', 2);
  assert.ok(lowProfile.dpr < mediumProfile.dpr && mediumProfile.dpr < highProfile.dpr && highProfile.dpr < ultraProfile.dpr);
  assert.equal(lowProfile.showAsteroids, false);
  assert.equal(lowProfile.showGrid, false);
  assert.equal(ultraProfile.enableGlowShadows, true);
  assert.ok(lowProfile.maxParticles < mediumProfile.maxParticles && highProfile.maxParticles < ultraProfile.maxParticles);
  assert.equal(isValidAdminRenderFps(60), true);
  assert.equal(isValidAdminRenderFps(45), true);
  assert.equal(isValidAdminRenderFps(30), true);
  assert.equal(isValidAdminRenderFps(120), false);
  assert.equal(normalizeAdminRenderFps(undefined), 60);
  assert.equal(normalizeAdminRenderFps(45), 45);
  assert.equal(normalizeAdminRenderFps(30), 30);
  assert.equal(normalizeAdminRenderFps(99), 60);

  // Verify admin vault persistence for renderFps
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'admin-render-fps-test-'));
  try {
    const authRes = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      username: 'AdminFpsCommander',
      password: 'SecureAdminPassword#2026',
    });
    assert.equal(authRes.authenticated, true);
    assert.ok(authRes.sessionToken);

    const initialConfig = getPublicActiveBlockchainConfig(tmpDir);
    assert.equal(initialConfig.renderFps, 60);
    assert.equal(initialConfig.wsShipDeltaOnlyEnabled, true);
    assert.equal(initialConfig.externalWalletEnabled, true);

    const updatedDeltaOn = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: authRes.sessionToken!,
      wsShipDeltaOnlyEnabled: true,
    });
    assert.equal(updatedDeltaOn.ok, true);
    assert.equal(updatedDeltaOn.config.wsShipDeltaOnlyEnabled, true);
    assert.equal(getPublicActiveBlockchainConfig(tmpDir).wsShipDeltaOnlyEnabled, true);

    const updated45 = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: authRes.sessionToken!,
      renderFps: 45,
    });
    assert.equal(updated45.ok, true);
    assert.equal(updated45.config.renderFps, 45);
    assert.equal(getPublicActiveBlockchainConfig(tmpDir).renderFps, 45);
    assert.equal(getPublicActiveBlockchainConfig(tmpDir).wsShipDeltaOnlyEnabled, true);

    const updated30 = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: authRes.sessionToken!,
      renderFps: 30,
      wsShipDeltaOnlyEnabled: false,
    });
    assert.equal(updated30.ok, true);
    assert.equal(updated30.config.renderFps, 30);
    assert.equal(updated30.config.wsShipDeltaOnlyEnabled, false);
    assert.equal(getPublicActiveBlockchainConfig(tmpDir).renderFps, 30);
    assert.equal(getPublicActiveBlockchainConfig(tmpDir).wsShipDeltaOnlyEnabled, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 2. Coordinated Hybrid WebSocket + HTTP state arbitration
  let coordinator = createInitialWorldStateSyncCoordinator(1);
  const wsUpdate1 = evaluateCoordinatedWorldUpdate({
    coordinator,
    source: 'ws',
    incomingTickCount: 1000,
    incomingServerTime: 1000,
    nowMs: 1000,
  });
  assert.equal(wsUpdate1.accepted, true);
  coordinator = wsUpdate1.nextCoordinator;

  // Stale HTTP response from an older tick must be rejected so HTTP and WS never overwrite each other out of order
  const staleHttpAction = evaluateCoordinatedWorldUpdate({
    coordinator,
    source: 'http_action',
    incomingTickCount: 950,
    incomingServerTime: 950,
    nowMs: 1010,
  });
  assert.equal(staleHttpAction.accepted, false);

  // Background HTTP poll while WebSocket is connected and healthy is skipped
  const redundantHttpPoll = evaluateCoordinatedWorldUpdate({
    coordinator,
    source: 'http_poll',
    incomingTickCount: 1020,
    incomingServerTime: 1020,
    nowMs: 1020,
  });
  assert.equal(redundantHttpPoll.accepted, false);

  // Fresh authoritative HTTP action response (>= lastTickCount) is accepted and advances coordinator
  const freshHttpAction = evaluateCoordinatedWorldUpdate({
    coordinator,
    source: 'http_action',
    incomingTickCount: 1050,
    incomingServerTime: 1050,
    nowMs: 1050,
  });
  assert.equal(freshHttpAction.accepted, true);
  coordinator = freshHttpAction.nextCoordinator;

  // Older WS packet that arrived late after fresh HTTP action is rejected
  const lateWsDelta = evaluateCoordinatedWorldUpdate({
    coordinator,
    source: 'ws',
    incomingTickCount: 1030,
    incomingServerTime: 1030,
    nowMs: 1055,
  });
  assert.equal(lateWsDelta.accepted, false);

  // 3. Smart Partial Fleet Delta Patches (transmit only changed properties for existing ships)
  const world = createInitialGalaxyWorld();
  const sampleShip = {
    ...world.ships[0],
    id: 'ship-delta-test-1',
    x: 10_000,
    y: 20_000,
    angle: 0.5,
    targetX: 15_000,
    targetY: 20_000,
    energy: 1200,
  };
  const firstPatch = buildSmartShipDeltaPatch(sampleShip, undefined);
  assert.ok(firstPatch.patch);
  // First snapshot for a new ship includes full object
  assert.equal(firstPatch.patch?.typeId, sampleShip.typeId);

  // Same state -> no changes transmitted
  const unchangedPatch = buildSmartShipDeltaPatch(sampleShip, firstPatch.nextSnapshot);
  assert.equal(unchangedPatch.patch, null);

  // Ship moves slightly -> only id, x, y, angle are transmitted in patch!
  const movedShip = {
    ...sampleShip,
    x: 10_120,
    y: 20_045,
    angle: 0.55,
  };
  const moveOnlyPatch = buildSmartShipDeltaPatch(movedShip, firstPatch.nextSnapshot);
  assert.ok(moveOnlyPatch.patch);
  assert.deepEqual(Object.keys(moveOnlyPatch.patch!).sort(), ['angle', 'id', 'x', 'y']);

  // Applying partial patch on client merges cleanly onto existing ship state
  const mergedShips = applySmartShipDeltaPatches([sampleShip], [moveOnlyPatch.patch!], null);
  assert.equal(mergedShips.length, 1);
  assert.equal(mergedShips[0].id, sampleShip.id);
  assert.equal(mergedShips[0].typeId, sampleShip.typeId);
  assert.equal(mergedShips[0].x, 10_120);
  assert.equal(mergedShips[0].y, 20_045);
  assert.equal(mergedShips[0].angle, 0.55);

  // 4. Screen-Adapted Full Zone Scenario View
  const desktopFullZoom = getScreenAdaptedFullZoneZoom(1920, 1080);
  const mobileFullZoom = getScreenAdaptedFullZoneZoom(390, 844);
  assert.ok(desktopFullZoom > 0 && desktopFullZoom <= 0.025);
  assert.ok(mobileFullZoom > 0 && mobileFullZoom < desktopFullZoom);
  // At MIN_ZOOM, effective viewport render zoom equals screen-adapted full zone zoom
  assert.equal(getEffectiveViewportRenderZoom(MIN_ZOOM, 1366, 768), getScreenAdaptedFullZoneZoom(1366, 768));
  // At MAX_ZOOM, effective viewport render zoom equals MAX_ZOOM
  assert.equal(getEffectiveViewportRenderZoom(MAX_ZOOM, 1366, 768), MAX_ZOOM);

  // 5. Persisted Player Menu Preferences normalization & merge
  const mergedPrefs = normalizePlayerMenuPreferences(
    null,
    {
      lang: 'en',
      isMuted: true,
      audioVolume: 45,
      musicTrackIndex: 2,
      chatChannel: 'alliance',
      chatFontSize: 15,
      marketSegmentTab: 'crystal',
      selectedZoneId: 4,
      graphicsQuality: 'low',
    },
    123456
  );
  assert.equal(mergedPrefs.lang, 'en');
  assert.equal(mergedPrefs.isMuted, true);
  assert.equal(mergedPrefs.audioVolume, 45);
  assert.equal(mergedPrefs.musicTrackIndex, 2);
  assert.equal(mergedPrefs.chatChannel, 'alliance');
  assert.equal(mergedPrefs.chatFontSize, 15);
  assert.equal(mergedPrefs.marketSegmentTab, 'crystal');
  assert.equal(mergedPrefs.selectedZoneId, 4);
  assert.equal(mergedPrefs.graphicsQuality, 'low');

  // Partial update preserves previous preferences (including graphicsQuality)
  const partialUpdate = normalizePlayerMenuPreferences(
    mergedPrefs,
    {
      autoHideHud: true,
      mapFilter: 'allies',
    },
    123999
  );
  assert.equal(partialUpdate.lang, 'en');
  assert.equal(partialUpdate.chatChannel, 'alliance');
  assert.equal(partialUpdate.autoHideHud, true);
  assert.equal(partialUpdate.mapFilter, 'allies');
});

test('Crystal Nanobot Bridge replaces harvester ships: closed semi-transparent cylinder with luminous/opaque nanobots, Lv 1..12 scaling (+1 bot, +20% life, speed 30->55, +5 crystal/level, 2s mining), 100 base life, 30 Block + 80 Crystal rebuild, and Salto Galáctico (Salto G) up to 35 ships in 3s', () => {
  // 1. Constants & Level 1 baseline
  assert.equal(MIN_CRYSTAL_BRIDGE_LEVEL, 1);
  assert.equal(MAX_CRYSTAL_BRIDGE_LEVEL, 12);
  assert.equal(CRYSTAL_BRIDGE_LEVEL_1_LIFE, 100);
  assert.equal(CRYSTAL_BRIDGE_LIFE_INCREASE_PER_LEVEL, 0.20);
  assert.equal(CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_COUNT, 2);
  assert.equal(CRYSTAL_BRIDGE_NANOBOTS_ADDED_PER_LEVEL, 1);
  assert.equal(CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED, 30);
  assert.equal(CRYSTAL_BRIDGE_MAX_NANOBOT_SPEED, 55);
  assert.equal(CRYSTAL_BRIDGE_NANOBOT_MINING_DURATION_SEC, 2);
  assert.equal(CRYSTAL_BRIDGE_NANOBOT_MINING_DURATION_MS, 2000);
  assert.equal(CRYSTAL_BRIDGE_LEVEL_1_CRYSTALS_PER_NANOBOT, 5);
  assert.equal(CRYSTAL_BRIDGE_CRYSTALS_ADDED_PER_LEVEL, 5);
  assert.equal(CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS, SHIP_CATALOG.recolector.costBlocks);
  assert.equal(CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS, SHIP_CATALOG.recolector.buildCrystals);
  assert.equal(CRYSTAL_BRIDGE_REBUILD_EFFECT_DURATION_MS, 3000);

  const lv1 = getCrystalBridgeStatsForBaseLevel(1);
  assert.equal(lv1.bridgeLevel, 1);
  assert.equal(lv1.maxEnergy, 100);
  assert.equal(lv1.nanobotCount, 2);
  assert.equal(lv1.nanobotSpeed, 30);
  assert.equal(lv1.crystalsPerNanobot, 5);

  // 2. Scaling per level up to Level 12 (and capped at Level 12 when base reaches Level 13..20)
  const lv2 = getCrystalBridgeStatsForBaseLevel(2);
  assert.equal(lv2.bridgeLevel, 2);
  assert.equal(lv2.maxEnergy, 120); // +20% life
  assert.equal(lv2.nanobotCount, 3); // +1 nanobot
  assert.equal(lv2.nanobotSpeed, Number((30 + (55 - 30) / 11).toFixed(2))); // 32.27 u/s
  assert.equal(lv2.crystalsPerNanobot, 10); // +5 crystal

  // Every bridge level from 2..12 increases nanobot speed monotonically up to 55 at Level 12
  for (let lvl = 2; lvl <= MAX_CRYSTAL_BRIDGE_LEVEL; lvl++) {
    const prevStats = getCrystalBridgeStatsForBaseLevel(lvl - 1);
    const currStats = getCrystalBridgeStatsForBaseLevel(lvl);
    assert.ok(currStats.nanobotSpeed > prevStats.nanobotSpeed);
  }

  const lv12 = getCrystalBridgeStatsForBaseLevel(12);
  assert.equal(lv12.bridgeLevel, 12);
  assert.equal(lv12.maxEnergy, Math.round(100 * (1 + 11 * 0.20))); // 320 life
  assert.equal(lv12.nanobotCount, 13); // 2 + 11 = 13 nanobots
  assert.equal(lv12.nanobotSpeed, 55); // reaches max speed 55 at Level 12
  assert.equal(lv12.crystalsPerNanobot, 60); // 5 + 11*5 = 60 crystals

  // Embedded endpoint inside crystal
  const bridgeMid = getCrystalBridgeMidpoint(1000, 1000, 1330, 1000);
  assert.equal(Math.round(bridgeMid.endX), 1326);
  assert.equal(Math.round(bridgeMid.endY), 1000);

  const lv20Capped = getCrystalBridgeStatsForBaseLevel(20);
  assert.equal(getCrystalBridgeLevelForBaseLevel(20), 12);
  assert.equal(lv20Capped.bridgeLevel, lv12.bridgeLevel);
  assert.equal(lv20Capped.maxEnergy, lv12.maxEnergy);
  assert.equal(lv20Capped.nanobotCount, lv12.nanobotCount);
  assert.equal(lv20Capped.nanobotSpeed, lv12.nanobotSpeed);
  assert.equal(lv20Capped.crystalsPerNanobot, lv12.crystalsPerNanobot);

  // 3. Initial world and base purchase establish the bridge with 2 nanobots and zero harvester ships
  const world = createInitialGalaxyWorld();
  syncTestModeBotsOnWorld(world, true, 'easy');
  assert.equal(
    world.ships.some((s) => s.typeId === 'recolector'),
    false,
    'No harvester ships should exist in world.ships'
  );
  const purchasedLv1Bridge = createInitialCrystalBridgeForBase(1, 1000);
  assert.equal(purchasedLv1Bridge.isDestroyed, false);
  assert.equal(purchasedLv1Bridge.energy, 100);
  assert.equal(purchasedLv1Bridge.nanobotCount, 2);

  // Upgrading base level upgrades the bridge automatically up to Level 12
  const syncedLv5 = syncCrystalBridgeWithBaseLevel(purchasedLv1Bridge, 5, true, 2000)!;
  assert.ok(syncedLv5);
  assert.equal(syncedLv5.level, 5);
  assert.equal(syncedLv5.nanobotCount, 6);
  assert.equal(syncedLv5.maxEnergy, 180);
  assert.equal(syncedLv5.energy, 180);
  assert.equal(syncedLv5.crystalsPerNanobot, 25);

  // 4. O(1) nanobot harvesting simulation & visual luminous/opaque nanobots inside the bridge
  let bridge = createInitialCrystalBridgeForBase(1, 1000);
  let node: CrystalNodeState = {
    id: 'crystal-bridge-test',
    baseId: 'base-1',
    x: 1000 + CRYSTAL_DISTANCE_FROM_BASE_CENTER,
    y: 1000,
    remaining: 5000,
    maxCapacity: 5000,
    regenDurationMs: 300_000,
    depletedAt: null,
  };
  const tickRes = simulateCrystalBridgeHarvestTick({
    bridge,
    baseLevel: 1,
    crystalNode: node,
    dtSec: 20,
    nowMs: 21_000,
    crystalYieldMultiplier: 1,
  });
  bridge = tickRes.updatedBridge;
  node = tickRes.updatedCrystalNode;
  assert.ok(tickRes.harvestedCrystals >= 10);
  assert.equal(node.remaining, 5000 - tickRes.harvestedCrystals);

  // Visual nanobots: outgoing nanobots are empty/opaque (isLoaded=false), returning nanobots are full/luminous (isLoaded=true)
  const visBotsT0 = getCrystalBridgeVisualNanobots({
    baseLevel: 4, // 5 nanobots staggered across the cycle
    bridge: createInitialCrystalBridgeForBase(4, 1000),
    crystalNodeRemaining: 5000,
    crystalNodeDepletedAt: null,
    nowMs: 12_500,
  });
  assert.equal(visBotsT0.length, 5);
  assert.ok(visBotsT0.some((b) => b.isLoaded === true), 'Returning nanobots full of crystals must be luminous');
  assert.ok(visBotsT0.some((b) => b.isLoaded === false), 'Outgoing empty nanobots must be opaque/dimmed');

  // 5. Bridge destruction & rebuild at old harvester price (30 Block + 80 Crystal)
  const activeCannotRebuild = canRebuildCrystalBridge({
    bridge,
    baseIsDestroyed: false,
    playerBlocks: 500,
    playerCrystals: 500,
  });
  assert.equal(activeCannotRebuild.allowed, false);

  bridge.energy = 0;
  bridge.isDestroyed = true;
  bridge.destroyedAt = 25_000;

  // Destroyed bridge produces 0 crystals and 0 visual nanobots
  const deadTick = simulateCrystalBridgeHarvestTick({
    bridge,
    baseLevel: 1,
    crystalNode: node,
    dtSec: 20,
    nowMs: 45_000,
  });
  assert.equal(deadTick.harvestedCrystals, 0);

  const insufficientRebuild = canRebuildCrystalBridge({
    bridge,
    baseIsDestroyed: false,
    playerBlocks: 20,
    playerCrystals: 100,
  });
  assert.equal(insufficientRebuild.allowed, false);

  const validRebuild = canRebuildCrystalBridge({
    bridge,
    baseIsDestroyed: false,
    playerBlocks: 30,
    playerCrystals: 100,
  });
  assert.equal(validRebuild.allowed, true);
  assert.equal(validRebuild.costBlocks, 30);
  assert.equal(validRebuild.costCrystals, 100);

  // 6. Salto Galáctico (Salto G): requires Base Level 5+, consumes 200 Crystal on use, quantity purchase in Super Weapons, 3s teleport, max 35 ships (random 35 if >35 selected)
  assert.equal(GALACTIC_JUMP_MAX_SHIPS, 35);
  assert.equal(GALACTIC_JUMP_DURATION_SEC, 3);
  assert.equal(GALACTIC_JUMP_DURATION_MS, 3000);
  assert.equal(GALACTIC_JUMP_MIN_BASE_LEVEL, 5);
  assert.equal(GALACTIC_JUMP_USE_CRYSTAL_COST, 200);
  assert.equal(GALACTIC_JUMP_VANISH_EFFECT_DURATION_MS, 1400);
  assert.equal(GALACTIC_JUMP_APPEAR_EFFECT_DURATION_MS, 1400);

  const cost5 = calculateGalacticJumpPurchaseCost(5);
  assert.equal(cost5.quantity, 5);
  assert.equal(cost5.costBlocks, 5 * GALACTIC_JUMP_UNIT_COST_BLOCKS);
  assert.equal(cost5.costCrystals, 5 * GALACTIC_JUMP_UNIT_COST_CRYSTALS);

  // Base Level < 5 cannot purchase Galactic Jump
  const cannotBuyBelowLv5 = canPurchaseGalacticJumps({
    hasBase: true,
    baseIsDestroyed: false,
    baseLevel: 4,
    quantity: 1,
    playerBlocks: 5000,
    playerCrystals: 5000,
  });
  assert.equal(cannotBuyBelowLv5.allowed, false);

  const canBuy = canPurchaseGalacticJumps({
    hasBase: true,
    baseIsDestroyed: false,
    baseLevel: 5,
    quantity: 3,
    playerBlocks: 3 * GALACTIC_JUMP_UNIT_COST_BLOCKS,
    playerCrystals: 3 * GALACTIC_JUMP_UNIT_COST_CRYSTALS,
  });
  assert.equal(canBuy.allowed, true);

  const cannotBuy = canPurchaseGalacticJumps({
    hasBase: true,
    baseIsDestroyed: false,
    baseLevel: 5,
    quantity: 3,
    playerBlocks: 100,
    playerCrystals: 100,
  });
  assert.equal(cannotBuy.allowed, false);

  // Using a Galactic Jump consumes 200 Crystal by default
  const cannotUseWithout200Crystal = canUseGalacticJump({
    availableJumps: 2,
    playerCrystals: 199,
  });
  assert.equal(cannotUseWithout200Crystal.allowed, false);
  assert.equal(cannotUseWithout200Crystal.useCostCrystals, 200);

  const canUseWith200Crystal = canUseGalacticJump({
    availableJumps: 2,
    playerCrystals: 200,
  });
  assert.equal(canUseWith200Crystal.allowed, true);
  assert.equal(canUseWith200Crystal.useCostCrystals, 200);

  // When <= 35 ships selected, all selected ships jump
  const twentyShips = Array.from({ length: 20 }, (_, i) => ({
    id: `ship-${i + 1}`,
    typeId: 'interceptor' as const,
    x: 10_000 + i * 20,
    y: 12_000,
  }));
  const pick20 = selectShipsForGalacticJump(twentyShips);
  assert.equal(pick20.remainingShips.length, 0);
  assert.equal(pick20.jumpingShips.length, 20);

  // When > 35 ships selected (e.g. 50 ships), takes 35 at random
  const fiftyShips = Array.from({ length: 50 }, (_, i) => ({
    id: `ship-${i + 1}`,
    typeId: 'solar_fighter' as const,
    x: 10_000 + i * 20,
    y: 12_000,
  }));
  const pick35 = selectShipsForGalacticJump(fiftyShips, GALACTIC_JUMP_MAX_SHIPS, () => 0.42);
  assert.equal(pick35.remainingShips.length, 15);
  assert.equal(pick35.jumpingShips.length, 35);
  assert.equal(new Set(pick35.jumpingShips.map((s) => s.id)).size, 35);

  // 3-second transit status & non-overlapping destination formation
  assert.equal(isShipInGalacticJumpTransit({ jumpStartedAt: 1000, jumpArrivesAt: 4000 }, 2500), true);
  assert.equal(isShipInGalacticJumpTransit({ jumpStartedAt: 1000, jumpArrivesAt: 4000 }, 4000), false);

  const destList = computeGalacticJumpDestinations({
    ships: pick20.jumpingShips,
    targetX: 25_000,
    targetY: 30_000,
    zoneId: 1,
  });
  assert.equal(destList.length, 20);
  const firstDest = destList.find((d) => d.shipId === 'ship-1')!;
  assert.equal(firstDest.toX, 25_000);
  assert.equal(firstDest.toY, 30_000);
});

import {
  DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED,
  DEFAULT_EXTERNAL_WALLET_ENABLED,
  GALACTIC_JUMP_MIN_BASE_LEVEL,
  GALACTIC_JUMP_USE_CRYSTAL_COST,
  canUseGalacticJump,
  getEffectiveSuperWeaponPricing,
  canActivateOrUseSuperWeapon,
  normalizeAdminGameplayPricingConfig,
} from './rules';

test('Admin New Controls: Only Cambios Delta active by default, External Wallet (MetaMask) toggle, Progressive Zone 1..6 activation + Admin manual zone overrides, and Admin editable Base Upgrade & Super Weapons pricing/consumption', () => {
  // 1. Only Cambios Delta and External Wallet are active by default
  assert.equal(DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED, true);
  assert.equal(DEFAULT_EXTERNAL_WALLET_ENABLED, true);

  // External wallet toggle in exchange wallet mode & swap execution
  const statesWhenEnabled = getExchangeWalletModeButtonStates('external', true);
  assert.equal(statesWhenEnabled.externalWalletEnabled, true);
  assert.equal(statesWhenEnabled.canConnectExternalWallet, true);
  assert.equal(statesWhenEnabled.defaultSelectedMode, 'external');
  assert.equal(statesWhenEnabled.isExternalSelected, true);

  const statesWhenDisabled = getExchangeWalletModeButtonStates('external', false);
  assert.equal(statesWhenDisabled.externalWalletEnabled, false);
  assert.equal(statesWhenDisabled.canConnectExternalWallet, false);
  assert.equal(statesWhenDisabled.defaultSelectedMode, null);
  assert.equal(statesWhenDisabled.isExternalSelected, false);

  const statesIngameWhenDisabled = getExchangeWalletModeButtonStates('ingame', false);
  assert.equal(statesIngameWhenDisabled.defaultSelectedMode, 'ingame');
  assert.equal(statesIngameWhenDisabled.isInGameSelected, true);

  const swapRejectedWhenMetamaskDisabled = canExecuteExchangeSwap({
    walletMode: 'external',
    externalWalletEnabled: false,
    isValidAmount: true,
    hasExternalWalletConnected: true,
  });
  assert.equal(swapRejectedWhenMetamaskDisabled.allowed, false);

  // 2. Progressive Zone activation: Zone 1 active initially, Zone 2 activates when Zone 1 is full, plus Admin manual override
  const world = createInitialGalaxyWorld();
  // Ensure all bases start unclaimed for progressive test
  for (const b of world.bases) {
    b.ownerId = null;
    b.ownerName = null;
    b.isAiFaction = false;
    b.isDestroyed = false;
  }

  const initialZones = buildGalaxyZoneSummaries(world.bases);
  assert.equal(initialZones.length, 6);
  assert.equal(initialZones[0].zoneId, 1);
  assert.equal(initialZones[0].isActive, true);
  assert.equal(initialZones[0].openForPurchase, true);
  for (let z = 2; z <= 6; z++) {
    assert.equal(initialZones[z - 1].isActive, false);
    assert.equal(initialZones[z - 1].openForPurchase, false);
  }

  // Fill Zone 1 completely (all 30 bases owned) -> Zone 2 automatically activates!
  for (const b of world.bases) {
    if (b.zoneId === 1) {
      b.ownerId = `p-z1-${b.index}`;
      b.ownerName = `CmdZ1_${b.index}`;
    }
  }
  const afterZ1Full = buildGalaxyZoneSummaries(world.bases);
  assert.equal(afterZ1Full[0].freeBasesCount, 0);
  assert.equal(afterZ1Full[1].zoneId, 2);
  assert.equal(afterZ1Full[1].isActive, true);
  assert.equal(afterZ1Full[1].openForPurchase, true);
  assert.equal(afterZ1Full[2].isActive, false);

  // Admin manual overrides: activate Zone 5 even though Zone 2..4 aren't full, and deactivate Zone 2
  const withOverrides = buildGalaxyZoneSummaries(world.bases, { 2: false, 5: true });
  assert.equal(withOverrides[1].isActive, false);
  assert.equal(withOverrides[1].openForPurchase, false);
  assert.equal(withOverrides[4].zoneId, 5);
  assert.equal(withOverrides[4].isActive, true);
  assert.equal(withOverrides[4].openForPurchase, true);

  assert.equal(canPurchaseBaseInZone(world.bases, 2, { 2: false, 5: true }).allowed, false);
  assert.equal(canPurchaseBaseInZone(world.bases, 5, { 2: false, 5: true }).allowed, true);

  // 3. Admin editable Base Upgrade price & duration and Super Weapons price & consumption
  const customPricing = normalizeAdminGameplayPricingConfig({
    baseUpgrade: {
      level1Crystals: 1500,
      level1Blocks: 800,
      crystalsIncreasePerLevel: 400,
      blocksIncreasePerLevel: 350,
      upgradeTimeSec: 3600,
    },
    superWeapons: {
      galactic_jump: {
        costBlocks: 250,
        costCrystals: 600,
        upgradeCostBlocks: 0,
        upgradeCostCrystals: 0,
        useCostBlocks: 50,
        useCostCrystals: 300,
      },
      orbital_missile_launcher: {
        costBlocks: 450,
        costCrystals: 1100,
        upgradeCostBlocks: 300,
        upgradeCostCrystals: 700,
        useCostBlocks: 0,
        useCostCrystals: 150,
      },
      atomic_plasma: {
        costBlocks: 9000,
        costCrystals: 0,
        upgradeCostBlocks: 3000,
        upgradeCostCrystals: 5000,
        useCostBlocks: 0,
        useCostCrystals: 0,
        fireMinCrystals: 40000,
        fireConsumePercent: 75,
      },
    },
  });

  const lv1Cost = getBaseUpgradeCost(1, customPricing.baseUpgrade);
  assert.equal(lv1Cost.crystals, 1500);
  assert.equal(lv1Cost.blocks, 800);
  const lv2Cost = getBaseUpgradeCost(2, customPricing.baseUpgrade);
  assert.equal(lv2Cost.crystals, 1900);
  assert.equal(lv2Cost.blocks, 1150);
  assert.equal(getBaseUpgradeDurationSec(1, customPricing.baseUpgrade), 3600);

  const effJump = getEffectiveSuperWeaponPricing('galactic_jump', customPricing);
  assert.equal(effJump.costBlocks, 250);
  assert.equal(effJump.costCrystals, 600);
  assert.equal(effJump.useCostCrystals, 300);
  assert.equal(effJump.useCostBlocks, 50);

  const effOrbital = getEffectiveSuperWeaponPricing('orbital_missile_launcher', customPricing);
  assert.equal(effOrbital.costBlocks, 450);
  assert.equal(effOrbital.useCostCrystals, 150);
  assert.equal(
    canActivateOrUseSuperWeapon({
      typeId: 'orbital_missile_launcher',
      playerBlocks: 100,
      playerCrystals: 100,
      customPricing,
    }).allowed,
    false
  );
  assert.equal(
    canActivateOrUseSuperWeapon({
      typeId: 'orbital_missile_launcher',
      playerBlocks: 100,
      playerCrystals: 150,
      customPricing,
    }).allowed,
    true
  );

  const atomicCheck = calculateAtomicPlasmaFireCrystalCost(40000, customPricing);
  assert.equal(atomicCheck.allowed, true);
  assert.equal(atomicCheck.minCrystalsRequired, 40000);
  assert.equal(atomicCheck.consumePercent, 75);
  assert.equal(atomicCheck.totalToConsume, 30000);
});

import {
  CLAN_CREATE_MIN_BASE_LEVEL,
  MAX_CLANS_PER_ZONE,
  MAX_PLAYERS_PER_CLAN,
  DEFAULT_CLAN_PERMIT_COST_BLOCKS,
  DEFAULT_CLAN_PERMIT_COST_CRYSTALS,
  DEFAULT_CLAN_JOIN_COST_BLOCKS,
  CLAN_BASE_RESTORE_SHARE_RATIO,
  DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
  GalaxyClan,
  getEffectiveClanPricing,
  canPurchaseClanPermit,
  canCreateClan,
  canJoinClan,
  selectNextClanOwnerByWealth,
  calculateClanEquitableBaseRestoreContributions,
  reconcileClansAndSyncAlliances,
  propagateWarToTargetClanMembers,
  getEffectiveBless2RankingRewardsByPlace,
  getEffectiveBless2ClanRankingRewardsByPlace,
  computeUnobstructedFleetArrangement,
  getUnnecessaryLocalStorageKeysToPurge,
} from './rules';

test('Alianzas y Clanes system: min Base Lv 5, 50000B+50000C permit (admin editable), max 6 clans/zone, max 5 members/clan, 14000B join fee to owner (admin editable), mutual alliance, 50% equitable base restore by wealth, auto-removal only when player ceases to exist in game, wealth succession, ship accommodation, and RAM+Server mode', () => {
  // Constants verification
  assert.equal(CLAN_CREATE_MIN_BASE_LEVEL, 5);
  assert.equal(MAX_CLANS_PER_ZONE, 6);
  assert.equal(MAX_PLAYERS_PER_CLAN, 5);
  assert.equal(DEFAULT_CLAN_PERMIT_COST_BLOCKS, 50_000);
  assert.equal(DEFAULT_CLAN_PERMIT_COST_CRYSTALS, 62_500);
  assert.equal(DEFAULT_CLAN_JOIN_COST_BLOCKS, 14_000);
  assert.equal(CLAN_BASE_RESTORE_SHARE_RATIO, 0.50);
  assert.equal(DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED, true);

  // 1. Permit purchase & clan creation requires Base Level >= 5 and 50,000 Block + 62,500 Crystal (+25%, editable by Admin)
  assert.equal(
    canPurchaseClanPermit({
      hasBase: true,
      baseLevel: 4,
      alreadyHasPermit: false,
      alreadyInClan: false,
      playerBlocks: 60_000,
      playerCrystals: 70_000,
    }).allowed,
    false
  );
  assert.equal(
    canPurchaseClanPermit({
      hasBase: true,
      baseLevel: 5,
      alreadyHasPermit: false,
      alreadyInClan: false,
      playerBlocks: 49_999,
      playerCrystals: 62_500,
    }).allowed,
    false
  );
  const permitOk = canPurchaseClanPermit({
    hasBase: true,
    baseLevel: 5,
    alreadyHasPermit: false,
    alreadyInClan: false,
    playerBlocks: 50_000,
    playerCrystals: 62_500,
  });
  assert.equal(permitOk.allowed, true);
  assert.equal(permitOk.costBlocks, 50_000);
  assert.equal(permitOk.costCrystals, 62_500);

  // Max 6 clans per zone
  assert.equal(
    canCreateClan({
      clanName: 'Titanes Z1',
      zoneId: 1,
      hasBase: true,
      baseLevel: 5,
      hasClanPermit: true,
      alreadyInClan: false,
      playerBlocks: 0,
      playerCrystals: 0,
      existingClansInZoneCount: 6,
    }).allowed,
    false
  );
  assert.equal(
    canCreateClan({
      clanName: 'Titanes Z1',
      zoneId: 1,
      hasBase: true,
      baseLevel: 5,
      hasClanPermit: true,
      alreadyInClan: false,
      playerBlocks: 0,
      playerCrystals: 0,
      existingClansInZoneCount: 5,
    }).allowed,
    true
  );

  // 2. Joining a clan: max 5 players counting owner, requires 14,000 Block (paid to owner) and 50% restore authorization
  assert.equal(
    canJoinClan({
      playerZoneId: 1,
      clanZoneId: 1,
      alreadyInClan: false,
      currentMemberCount: 5,
      playerBlocks: 20_000,
      authorizedBaseRestore: true,
    }).allowed,
    false
  );
  assert.equal(
    canJoinClan({
      playerZoneId: 1,
      clanZoneId: 1,
      alreadyInClan: false,
      currentMemberCount: 3,
      playerBlocks: 14_000,
      authorizedBaseRestore: false,
    }).allowed,
    false
  );
  assert.equal(
    canJoinClan({
      playerZoneId: 1,
      clanZoneId: 1,
      alreadyInClan: false,
      currentMemberCount: 3,
      playerBlocks: 13_999,
      authorizedBaseRestore: true,
    }).allowed,
    false
  );
  const joinOk = canJoinClan({
    playerZoneId: 1,
    clanZoneId: 1,
    alreadyInClan: false,
    currentMemberCount: 4,
    playerBlocks: 14_000,
    authorizedBaseRestore: true,
  });
  assert.equal(joinOk.allowed, true);
  assert.equal(joinOk.joinCostBlocks, 14_000);

  // Admin custom pricing for clans
  const customClanPricing = normalizeAdminGameplayPricingConfig({
    clan: {
      permitCostBlocks: 35_000,
      permitCostCrystals: 40_000,
      joinCostBlocks: 10_000,
    },
  });
  const effClan = getEffectiveClanPricing(customClanPricing);
  assert.equal(effClan.permitCostBlocks, 35_000);
  assert.equal(effClan.permitCostCrystals, 40_000);
  assert.equal(effClan.joinCostBlocks, 10_000);

  // 3. 50% Equitable Base Restoration Benefit (1,500 Block out of 3,000 Block split proportionally by wealth across authorized members including owner)
  const restoreSplit = calculateClanEquitableBaseRestoreContributions({
    totalBaseRebuildCostBlocks: 3000,
    destroyedPlayerId: 'member-3',
    clanOwnerId: 'owner-1',
    members: [
      { playerId: 'owner-1', username: 'Owner1', blocks: 4000, authorizedRestore: true },
      { playerId: 'member-2', username: 'Member2', blocks: 2000, authorizedRestore: true },
      { playerId: 'member-3', username: 'Member3', blocks: 0, authorizedRestore: true },
    ],
  });
  assert.equal(restoreSplit.allowed, true);
  assert.equal(restoreSplit.clanShareBlocks, 1500);
  assert.equal(restoreSplit.destroyedPlayerShareBlocks, 1500);
  const ownerContrib = restoreSplit.contributions.find((c) => c.playerId === 'owner-1')?.debitBlocks ?? 0;
  const member2Contrib = restoreSplit.contributions.find((c) => c.playerId === 'member-2')?.debitBlocks ?? 0;
  // Owner has 4000 (2/3 of 6000) -> pays 1000 Block; Member 2 has 2000 (1/3 of 6000) -> pays 500 Block
  assert.equal(ownerContrib, 1000);
  assert.equal(member2Contrib, 500);
  assert.equal(ownerContrib + member2Contrib, 1500);

  // 4. Clan member retention while destroyed vs auto-removal when player no longer exists in game + wealth succession
  const playersMap: Record<
    string,
    {
      id: string;
      username: string;
      blocks: number;
      crystals: number;
      clanId?: string | null;
      alliedPlayerIds: string[];
      declaredWarOnIds?: string[];
    }
  > = {
    'p-owner': {
      id: 'p-owner',
      username: 'LeaderAlpha',
      blocks: 5000,
      crystals: 5000,
      clanId: 'clan-1',
      alliedPlayerIds: [],
      declaredWarOnIds: ['p-m2'],
    },
    'p-m2': {
      id: 'p-m2',
      username: 'RichMember',
      blocks: 25000,
      crystals: 30000,
      clanId: 'clan-1',
      alliedPlayerIds: [],
      declaredWarOnIds: [],
    },
    'p-m3-destroyed': {
      id: 'p-m3-destroyed',
      username: 'DestroyedButStillInGame',
      blocks: 1200,
      crystals: 800,
      clanId: 'clan-1',
      alliedPlayerIds: [],
      declaredWarOnIds: [],
    },
  };

  const initialClan: GalaxyClan = {
    id: 'clan-1',
    name: 'Escuadrón Orion',
    zoneId: 1,
    ownerId: 'p-owner',
    ownerName: 'LeaderAlpha',
    memberIds: ['p-owner', 'p-m2', 'p-m3-destroyed'],
    pendingJoinRequestPlayerIds: [],
    pendingInvitePlayerIds: [],
    memberRestoreAuthorizations: {
      'p-owner': true,
      'p-m2': true,
      'p-m3-destroyed': true,
    },
    createdAt: 1000,
    updatedAt: 1000,
  };

  // Reconcile while all 3 exist in playersMap (even though p-m3-destroyed has a destroyed base)
  const reconciled1 = reconcileClansAndSyncAlliances({
    clans: [initialClan],
    players: playersMap,
  });
  assert.equal(reconciled1.clans.length, 1);
  assert.deepEqual(reconciled1.clans[0].memberIds, ['p-owner', 'p-m2', 'p-m3-destroyed']);
  // Clanmates are automatically mutual allies and cannot be at war with each other
  assert.equal(playersMap['p-owner'].alliedPlayerIds.includes('p-m2'), true);
  assert.equal(playersMap['p-owner'].alliedPlayerIds.includes('p-m3-destroyed'), true);
  assert.equal(playersMap['p-owner'].declaredWarOnIds?.includes('p-m2'), false);

  // Now simulate p-owner ceasing to exist in the game (deleted from world.players)
  delete playersMap['p-owner'];
  const afterOwnerPurged = reconcileClansAndSyncAlliances({
    clans: reconciled1.clans,
    players: playersMap,
  });
  assert.equal(afterOwnerPurged.clans.length, 1);
  assert.deepEqual(afterOwnerPurged.clans[0].memberIds, ['p-m2', 'p-m3-destroyed']);
  // RichMember (25000B + 30000C = 55000) has more combined Block+Crystal than DestroyedButStillInGame (2000) -> becomes new owner
  assert.equal(afterOwnerPurged.clans[0].ownerId, 'p-m2');
  assert.equal(afterOwnerPurged.clans[0].ownerName, 'RichMember');
  assert.equal(
    selectNextClanOwnerByWealth([playersMap['p-m2'], playersMap['p-m3-destroyed']])?.id,
    'p-m2'
  );

  // 5. Ship non-obstruction tactical fleet arrangement
  const overlappingShips = [
    { id: 's1', x: 5000, y: 5000, typeId: 'cruser' as const, angle: 0 },
    { id: 's2', x: 5000, y: 5000, typeId: 'cruser' as const, angle: 0 },
    { id: 's3', x: 5001, y: 5000, typeId: 'nebula_destroyer' as const, angle: 0 },
    { id: 's4', x: 5000, y: 5001, typeId: 'interceptor' as const, angle: 0 },
  ];
  const arranged = computeUnobstructedFleetArrangement({ ships: overlappingShips });
  assert.equal(arranged.length, 4);
  for (let i = 0; i < arranged.length; i += 1) {
    for (let j = i + 1; j < arranged.length; j += 1) {
      const dist = Math.hypot(
        arranged[i].x - arranged[j].x,
        arranged[i].y - arranged[j].y
      );
      assert.ok(dist >= 38, `Expected non-obstructed distance >= 38, got ${dist}`);
    }
  }

  // 6. RAM + Official Server Mode purges unnecessary local backup keys while keeping session/graphics preference keys
  const keysToPurge = getUnnecessaryLocalStorageKeysToPurge([
    'bless_galaxy_silent_backup_v1',
    'bless_galaxy_commander_backup_v2_comandanteorion',
    'bless_galaxy_commander_session_v1',
    'bless_galaxy_graphics_quality_v1',
  ]);
  assert.deepEqual(keysToPurge, [
    'bless_galaxy_silent_backup_v1',
    'bless_galaxy_commander_backup_v2_comandanteorion',
  ]);
});

import {
  DEFAULT_RENDER_2D_MODE_ENABLED,
} from './rules';
import {
  isGlobalRender2DMode,
  setGlobalRender2DMode,
} from '../components/render25DModels';

test('Admin 2D Mode button (render2DModeEnabled): defaults to false (2.5D), toggles 2D mode in config and renderer, and optimizes graphics profile to consume far fewer resources', () => {
  assert.equal(DEFAULT_RENDER_2D_MODE_ENABLED, false);

  const defaultCfg = createDefaultAdminBlockchainConfig();
  assert.equal(defaultCfg.render2DModeEnabled, false);

  const enabled2DCfg = normalizeAdminBlockchainConfig({
    ...defaultCfg,
    render2DModeEnabled: true,
  });
  assert.equal(enabled2DCfg.render2DModeEnabled, true);

  const profile25D = getGraphicsQualityProfile('high', 1.5, false);
  const profile2D = getGraphicsQualityProfile('high', 1.5, true);
  assert.equal(profile25D.showAsteroids, true);
  assert.equal(profile2D.showAsteroids, false);
  assert.ok(profile2D.dpr <= profile25D.dpr);
  assert.ok(profile2D.maxParticles < profile25D.maxParticles);
  assert.equal(profile2D.enableGlowShadows, false);

  assert.equal(isGlobalRender2DMode(), false);
  setGlobalRender2DMode(true);
  assert.equal(isGlobalRender2DMode(), true);
  setGlobalRender2DMode(false);
  assert.equal(isGlobalRender2DMode(), false);
});

import {
  DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
  createDefaultPerformanceDiagnosticMetrics,
  normalizePerformanceDiagnosticMetrics,
  createShipMovementBufferEntry,
  ingestServerShipStateIntoBuffer,
  stepBufferedShipKinematics,
  updateCachedTrajectoryVector,
  applyBatchFleetOrderOptimistic,
  shouldTriggerReactHudSyncForDelta,
  ShipMovementStateBufferEntry,
} from './rules';

test('Ship movement performance optimization & Admin MONITOREO: WebSocket-independent interpolation, movement state buffer, latency jitter smoothing, batch optimistic fleet orders, React render avoidance, and 9 diagnostic metrics', () => {
  // 1. Admin MONITOREO is disabled by default and normalizes all 9 diagnostic metrics
  assert.equal(DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED, false);
  const defaultCfg = createDefaultAdminBlockchainConfig();
  assert.equal(defaultCfg.performanceMonitorEnabled, false);

  const enabledMonCfg = normalizeAdminBlockchainConfig({
    ...defaultCfg,
    performanceMonitorEnabled: true,
  });
  assert.equal(enabledMonCfg.performanceMonitorEnabled, true);

  const defMetrics = createDefaultPerformanceDiagnosticMetrics();
  assert.equal(defMetrics.realFps, 60);
  assert.equal(defMetrics.activeShipsCount, 0);
  assert.equal(defMetrics.messageQueueSize, 0);

  const normMetrics = normalizePerformanceDiagnosticMetrics({
    realFps: 59.8,
    frameExecutionTimeMs: 4.327,
    activeShipsCount: 420,
    movingShipsCount: 380,
    wsMessagesReceivedPerSec: 18,
    wsMessagesProcessedPerSec: 18,
    communicationLatencyMs: 24,
    messageQueueSize: 2,
    movementProcessingTimeMs: 0.412,
    renderingTimeMs: 3.15,
  });
  assert.equal(normMetrics.realFps, 59.8);
  assert.equal(normMetrics.frameExecutionTimeMs, 4.33);
  assert.equal(normMetrics.activeShipsCount, 420);
  assert.equal(normMetrics.movingShipsCount, 380);
  assert.equal(normMetrics.wsMessagesReceivedPerSec, 18);
  assert.equal(normMetrics.wsMessagesProcessedPerSec, 18);
  assert.equal(normMetrics.communicationLatencyMs, 24);
  assert.equal(normMetrics.messageQueueSize, 2);
  assert.equal(normMetrics.movementProcessingTimeMs, 0.41);
  assert.equal(normMetrics.renderingTimeMs, 3.15);

  // 2. WebSocket-independent interpolation: ship never pauses when packet intervals exceed 60ms (e.g. 250ms network jitter)
  const buf = createShipMovementBufferEntry(
    {
      id: 'ship-interp-1',
      x: 1000,
      y: 1000,
      vx: 150,
      vy: 0,
      targetX: 2500,
      targetY: 1000,
      speed: 150,
      angle: 0,
      order: 'move',
    },
    1000
  );

  // Simulate 20 consecutive 16.67ms rAF frames (333ms total) WITHOUT a single WebSocket packet arriving:
  // Previously, the 60ms dead-reckoning cap froze the ship at x = 1000 + 150 * 0.06 = 1009 after 60ms!
  // Now, the ship advances monotonically on every single frame.
  let prevX = buf.x;
  for (let frame = 1; frame <= 20; frame++) {
    stepBufferedShipKinematics(buf, 1 / 60, 1000 + frame * 16.67);
    assert.ok(
      buf.x > prevX,
      `Frame ${frame}: ship must continue advancing monotonically (${buf.x} > ${prevX}) without freezing`
    );
    prevX = buf.x;
  }
  assert.ok(buf.x > 1040, `Expected continuous travel > 1040 over 333ms, got ${buf.x}`);

  // When a slightly delayed WebSocket packet arrives behind our smooth visual progression along the same trajectory,
  // latency jitter smoothing blends forward without snapping the ship backward or causing a pause.
  const xBeforeDelayedPacket = buf.x;
  ingestServerShipStateIntoBuffer(
    buf,
    {
      id: 'ship-interp-1',
      x: xBeforeDelayedPacket - 6, // slightly behind due to network transit latency
      y: 1000,
      vx: 150,
      vy: 0,
      targetX: 2500,
      targetY: 1000,
      speed: 150,
      angle: 0,
      order: 'move',
    },
    1340
  );
  stepBufferedShipKinematics(buf, 1 / 60, 1356);
  assert.ok(
    buf.x >= xBeforeDelayedPacket,
    `Ship must not snap backward or pause when delayed packet arrives (${buf.x} >= ${xBeforeDelayedPacket})`
  );

  // 3. Batch fleet orders + Optimistic lock prevents stale in-flight packets from causing a momentary pause right after ordering ships
  const movementBuffer = new Map<string, ShipMovementStateBufferEntry>();
  const fleetShips: any[] = [];
  for (let i = 0; i < 200; i++) {
    fleetShips.push({
      id: `ship-${i}`,
      ownerId: 'p1',
      ownerName: 'Commander',
      typeId: 'interceptor',
      x: 2000 + (i % 15) * 30,
      y: 2000 + Math.floor(i / 15) * 30,
      vx: 0,
      vy: 0,
      angle: 0,
      energy: 500,
      maxEnergy: 500,
      power: 45,
      speed: 170,
      evasion: 0.25,
      cargoCapacity: 0,
      cargoCrystals: 0,
      level: 3,
      kills: 0,
      order: 'idle',
      targetX: 2000,
      targetY: 2000,
      targetShipId: null,
      targetBaseId: null,
      patrolOriginX: 2000,
      patrolOriginY: 2000,
      lastShotAt: 0,
    });
  }

  const batchRes = applyBatchFleetOrderOptimistic({
    ships: fleetShips,
    selectedShipIds: fleetShips.map((s) => s.id),
    playerId: 'p1',
    order: 'move',
    targetX: 5000,
    targetY: 5000,
    bases: [],
    warsMap: {},
    movementBuffer,
    nowMs: 2000,
  });
  assert.equal(batchRes.updatedShipCount, 200);

  // Verify ships received distinct squadron formation offsets and cached unit trajectory vectors
  const firstEntry = movementBuffer.get('ship-0')!;
  const secondEntry = movementBuffer.get('ship-1')!;
  assert.ok(firstEntry && secondEntry);
  assert.ok(
    firstEntry.targetX !== secondEntry.targetX || firstEntry.targetY !== secondEntry.targetY
  );
  assert.ok(firstEntry.optimisticLockUntilMs > 2000);

  // Step 2 frames after ordering
  stepBufferedShipKinematics(firstEntry, 1 / 60, 2016);
  stepBufferedShipKinematics(firstEntry, 1 / 60, 2033);
  const progressedX = firstEntry.x;
  assert.ok(progressedX > 2000);

  // Simulate an old in-flight WebSocket packet arriving at t=2050ms still reporting the ship as 'idle' at (2000, 2000)
  ingestServerShipStateIntoBuffer(
    firstEntry,
    {
      id: 'ship-0',
      x: 2000,
      y: 2000,
      vx: 0,
      vy: 0,
      targetX: 2000,
      targetY: 2000,
      speed: 170,
      angle: 0,
      order: 'idle',
    },
    2050
  );
  stepBufferedShipKinematics(firstEntry, 1 / 60, 2066);
  assert.ok(
    firstEntry.x > progressedX,
    'Optimistic lock must ignore stale in-flight idle packet and keep ship moving smoothly without a momentary pause'
  );

  // 4. Large fleet scalability without artificial ship limits: stepping 600 simultaneous ships takes well under 25ms
  for (let i = 200; i < 600; i++) {
    const e = createShipMovementBufferEntry(
      {
        id: `ship-${i}`,
        x: 1000 + i,
        y: 1500 + i,
        vx: 120,
        vy: 90,
        targetX: 8000,
        targetY: 7500,
        speed: 150,
        angle: 0.64,
        order: 'move',
      },
      2000
    );
    updateCachedTrajectoryVector(e, e.x, e.y, 8000, 7500, true);
    movementBuffer.set(`ship-${i}`, e);
  }
  assert.equal(movementBuffer.size, 600);
  const tStart = performance.now();
  movementBuffer.forEach((entry) => {
    stepBufferedShipKinematics(entry, 1 / 60, 2080);
  });
  const elapsedBatchMs = performance.now() - tStart;
  assert.ok(
    elapsedBatchMs < 25,
    `Expected 600 simultaneous moving ships to step kinematics rapidly (<25ms), took ${elapsedBatchMs.toFixed(2)}ms`
  );

  // 5. Avoid unnecessary React re-renders on movement-only delta frames
  assert.equal(
    shouldTriggerReactHudSyncForDelta({
      immediateUiSync: false,
      hasChangedBases: false,
      hasChatUpdate: false,
      hasMessagesUpdate: false,
      hasHistoryUpdate: false,
      hasMarketUpdate: false,
      hasZoneSummariesUpdate: false,
      hasClansUpdate: false,
      hasAdminFlagsChange: false,
      shipCountChanged: false,
      changedShipPatches: [
        { id: 'ship-0', x: 2045, y: 2045, vx: 120, vy: 120, angle: 0.78 },
        { id: 'ship-1', x: 2080, y: 2045, vx: 120, vy: 120, angle: 0.78 },
      ],
      currentPlayerPrev: { blocks: 10000, crystals: 5000, baseId: 'b1' },
      currentPlayerNext: { blocks: 10000, crystals: 5000, baseId: 'b1' },
      elapsedSinceLastReactSyncMs: 250,
    }),
    false
  );
  // Whereas an urgent UI update (e.g., player resource change) triggers React sync immediately
  assert.equal(
    shouldTriggerReactHudSyncForDelta({
      immediateUiSync: false,
      hasChangedBases: false,
      hasChatUpdate: false,
      hasMessagesUpdate: false,
      hasHistoryUpdate: false,
      hasMarketUpdate: false,
      hasZoneSummariesUpdate: false,
      hasClansUpdate: false,
      hasAdminFlagsChange: false,
      shipCountChanged: false,
      changedShipPatches: [
        { id: 'ship-0', x: 2045, y: 2045, vx: 120, vy: 120, angle: 0.78 },
      ],
      currentPlayerPrev: { blocks: 10000, crystals: 5000, baseId: 'b1' },
      currentPlayerNext: { blocks: 10500, crystals: 5200, baseId: 'b1' },
      elapsedSinceLastReactSyncMs: 250,
    }),
    true
  );
});

import {
  AWAY_MODE_ACTIVE_NANOBOT_RATIO,
  getEffectiveCrystalBridgeNanobotCount,
  shouldSuspendEntityInAwayMode,
  resolveExchangeNetworkAndTokenIcons,
  DEFAULT_WEBSOCKET2_COMBAT_ENABLED,
  getCombatCommunicationAuditReport,
  isRealtimeCombatWebSocketAction,
  coalesceAndDeduplicateCombatFXBatch,
} from './rules';

test('Away Mode Resource Hibernation: 50% active nanobots continue harvesting while ships, defenses, and super weapons remain 100% inactive', () => {
  assert.equal(AWAY_MODE_ACTIVE_NANOBOT_RATIO, 0.5);
  assert.equal(AWAY_MODE_EXTRA_HOUR_COST_BLOCKS, 1000);

  // Level 1 base has 2 nanobots -> 1 active in Away Mode; Level 12 base has 13 nanobots -> 6 active in Away Mode
  assert.equal(getEffectiveCrystalBridgeNanobotCount(2, false), 2);
  assert.equal(getEffectiveCrystalBridgeNanobotCount(2, true), 1);
  assert.equal(getEffectiveCrystalBridgeNanobotCount(10, true), 5);
  assert.equal(getEffectiveCrystalBridgeNanobotCount(13, true), 6);

  // Visual nanobots in the crystal bridge also reduce to 50% in Away Mode
  const normalBots = getCrystalBridgeVisualNanobots({
    baseLevel: 7,
    crystalNodeRemaining: 5000,
    crystalNodeDepletedAt: null,
    nowMs: 10000,
    isAwayModeActive: false,
  });
  const awayBots = getCrystalBridgeVisualNanobots({
    baseLevel: 7,
    crystalNodeRemaining: 5000,
    crystalNodeDepletedAt: null,
    nowMs: 10000,
    isAwayModeActive: true,
  });
  assert.equal(normalBots.length, 8);
  assert.equal(awayBots.length, 4);

  // Harvest tick in Away Mode harvests at 50% rate while keeping nanobots active
  const bridgeNormal = createInitialCrystalBridgeForBase(5, 1000); // 6 nanobots
  const bridgeAway = createInitialCrystalBridgeForBase(5, 1000);
  const nodeNormal = {
    id: 'cn-1',
    baseId: 'base-1',
    x: 1200,
    y: 1000,
    capacity: 50000,
    maxCapacity: 50000,
    remaining: 50000,
    depletedAt: null,
  };
  const nodeAway = {
    id: 'cn-1',
    baseId: 'base-1',
    x: 1200,
    y: 1000,
    capacity: 50000,
    maxCapacity: 50000,
    remaining: 50000,
    depletedAt: null,
  };

  const tickNormal = simulateCrystalBridgeHarvestTick({
    bridge: bridgeNormal,
    baseLevel: 5,
    crystalNode: nodeNormal,
    dtSec: 30,
    nowMs: 31000,
    isAwayModeActive: false,
  });
  const tickAway = simulateCrystalBridgeHarvestTick({
    bridge: bridgeAway,
    baseLevel: 5,
    crystalNode: nodeAway,
    dtSec: 30,
    nowMs: 31000,
    isAwayModeActive: true,
  });
  assert.ok(tickAway.harvestedCrystals > 0);
  assert.ok(
    Math.abs(tickAway.harvestedCrystals - tickNormal.harvestedCrystals * 0.5) <= 25,
    `Expected Away Mode harvest (${tickAway.harvestedCrystals}) to be ~50% of normal harvest (${tickNormal.harvestedCrystals})`
  );

  // Everything else (ships, defenses, super weapons) is suspended in Away Mode
  assert.equal(shouldSuspendEntityInAwayMode(true, 'nanobot_bridge'), false);
  assert.equal(shouldSuspendEntityInAwayMode(true, 'ship'), true);
  assert.equal(shouldSuspendEntityInAwayMode(true, 'defense'), true);
  assert.equal(shouldSuspendEntityInAwayMode(true, 'super_weapon'), true);
  assert.equal(shouldSuspendEntityInAwayMode(false, 'ship'), false);
});

test('Exchange Network & Token Selection + Logo Resolution: assumes chosen network and token with automatic fallback logos', () => {
  const defaultCfg = normalizeAdminBlockchainConfig(createDefaultAdminBlockchainConfig());
  defaultCfg.networks.push({
    id: 'net-polygon',
    chainId: 137,
    chainIdHex: '0x89',
    networkName: 'Polygon Mainnet',
    rpcUrl: 'https://polygon-rpc.com',
    currencySymbol: 'POL',
    currencyDecimals: 18,
    blockExplorerUrl: 'https://polygonscan.com',
    iconUrl: '',
    enabledForUsers: true,
  });
  defaultCfg.tokens = defaultCfg.tokens || [];
  defaultCfg.tokens.push({
    id: 'tok-usdt-polygon',
    networkId: 'net-polygon',
    name: 'Tether USD',
    symbol: 'USDT',
    contractAddress: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
    decimals: 6,
    iconUrl: '',
    isNativeCurrency: false,
    blocksPerToken: 1000,
    tokensPerBlock: 0.001,
    minBlockToTokenSwap: 1000,
    minTokenToBlockSwap: 1,
    enabledForUsers: true,
  });

  // Choosing the token automatically assumes its network and resolves both logos
  const sel = resolveUserExchangeSelection({
    config: defaultCfg,
    requestedTokenId: 'tok-usdt-polygon',
  });
  assert.equal(sel.allowed, true);
  assert.equal(sel.network?.id, 'net-polygon');
  assert.equal(sel.token?.id, 'tok-usdt-polygon');

  const icons = resolveExchangeNetworkAndTokenIcons({
    network: sel.network,
    token: sel.token,
  });
  assert.ok(icons.networkIconUrl.length > 0, 'Network logo must resolve for Polygon (chainId 137)');
  assert.ok(icons.tokenIconUrl.length > 0, 'Token logo must resolve for USDT symbol');
});

test('Websocket2 Admin Combat Optimization: defaults to disabled, audits HTTP vs WebSocket combat communications, and batches/deduplicates simultaneous shots', () => {
  assert.equal(DEFAULT_WEBSOCKET2_COMBAT_ENABLED, false);
  const cfg = normalizeAdminBlockchainConfig(createDefaultAdminBlockchainConfig());
  assert.equal(cfg.websocket2Enabled, false);

  const enabledCfg = normalizeAdminBlockchainConfig({
    ...cfg,
    websocket2Enabled: true,
  });
  assert.equal(enabledCfg.websocket2Enabled, true);

  // 1. Audit report covers HTTP vs WebSocket combat operations
  const audit = getCombatCommunicationAuditReport();
  assert.ok(audit.entries.length >= 6);
  assert.ok(audit.summaryEs.includes('Websocket2'));

  // 2. Real-time combat actions are identified for non-blocking WebSocket dispatch
  assert.equal(isRealtimeCombatWebSocketAction('fleet_order'), true);
  assert.equal(isRealtimeCombatWebSocketAction('fire_atomic_plasma'), true);
  assert.equal(isRealtimeCombatWebSocketAction('galactic_jump'), true);
  assert.equal(isRealtimeCombatWebSocketAction('update_account_credentials'), false);

  // 3. Coalescing a large cluster of 220 simultaneous shots preserves all critical events and bounds redundant overlapping shots
  const rawEvents = [
    {
      id: 'fx-exp-1',
      type: 'explosion',
      fromX: 5000,
      fromY: 5000,
      toX: 5000,
      toY: 5000,
      color: '#ef4444',
      damage: 45,
      evaded: false,
      timestamp: 1000,
      zoneId: 1,
    },
  ];
  for (let i = 0; i < 220; i++) {
    rawEvents.push({
      id: `fx-shot-${i}`,
      type: 'laser',
      fromX: 4800 + (i % 4) * 10,
      fromY: 4800 + (i % 4) * 10,
      toX: 5000 + (i % 3) * 15,
      toY: 5000 + (i % 3) * 15,
      color: '#38bdf8',
      damage: 12,
      evaded: false,
      timestamp: 1000,
      zoneId: 1,
    });
  }
  const coalesced = coalesceAndDeduplicateCombatFXBatch(rawEvents, {
    maxShotsPerTick: 64,
    cellSize: 120,
    nowMs: 1000,
  });
  assert.ok(coalesced.some((e) => e.id === 'fx-exp-1'), 'Destruction/explosion events are always preserved');
  assert.ok(coalesced.length <= 65, `Expected coalesced batch <= 65 events, got ${coalesced.length}`);
});

import {
  ATOMIC_PLASMA_COST_BLOCKS,
  BLESS2_CLAN_RANKING_REWARDS_BY_PLACE,
  buildZoneClanRankings,
  calculateBless2ClanRewardDispatches,
  CLAN_DESTROYED_UNITS_TOP7_BONUS_POINTS,
  distributeClanBless2RewardByMemberPosition,
  getBless2ClanRewardForRankPlace,
  getClanDestroyedUnitsRankBonusPoints,
  getPlayerAtomicPlasmaAvailability,
  recordClanMemberBattlePointsGain,
} from './rules';

test('Crystal Mine 20-minute recovery, +25% Crystal cost on all Crystal purchases, Atomic Plasma 50,000 Block cost, and per-player independent Atomic Plasma cooldown on use', () => {
  // 1. Crystal Mine recovery time is 28 minutes (1,680,000 ms; +40% sobre 20 min)
  assert.equal(CRYSTAL_REGEN_DURATION_MS, 28 * 60 * 1000);
  assert.equal(getCrystalMineSpecsForBaseLevel(1).regenDurationMs, 1_680_000);
  assert.equal(getCrystalMineSpecsForBaseLevel(10).regenDurationMs, 2_184_000);
  assert.equal(getCrystalMineSpecsForBaseLevel(20).regenDurationMs, 2_620_800);

  // 2. +25% Crystal cost on all items where Crystal is spent to purchase (Block costs unchanged)
  assert.equal(SHIP_CATALOG.recolector.buildCrystals, 100);
  assert.equal(SHIP_CATALOG.interceptor.buildCrystals, 150);
  assert.equal(SHIP_CATALOG.solar_fighter.buildCrystals, 213);
  assert.equal(SHIP_CATALOG.emerald_frigate.buildCrystals, 300);
  assert.equal(SHIP_CATALOG.nebula_destroyer.buildCrystals, 425);
  assert.equal(SHIP_CATALOG.cruser.buildCrystals, 625);

  assert.equal(DEFENSE_CATALOG.missile_launcher.buildCrystals, 125);
  assert.equal(DEFENSE_CATALOG.kinetic_turret.buildCrystals, 94);
  assert.equal(DEFENSE_CATALOG.plasma_cannon.buildCrystals, 225);
  assert.equal(DEFENSE_CATALOG.ion_shield_tower.buildCrystals, 275);

  assert.equal(SUPER_WEAPON_CATALOG.orbital_missile_launcher.costCrystals, 1125);
  assert.equal(SUPER_WEAPON_CATALOG.freezing_tower.costCrystals, 1000);
  assert.equal(SUPER_WEAPON_CATALOG.nano_repair_tower.costCrystals, 938);
  assert.equal(SUPER_WEAPON_CATALOG.laser_destroyer.costCrystals, 1313);
  assert.equal(GALACTIC_JUMP_UNIT_COST_CRYSTALS, 875);
  assert.equal(CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS, 100);
  assert.equal(DEFAULT_CLAN_PERMIT_COST_CRYSTALS, 62_500);

  // 3. Atomic Plasma purchase cost is 50,000 Block (0 Crystal)
  assert.equal(ATOMIC_PLASMA_COST_BLOCKS, 50_000);
  assert.equal(SUPER_WEAPON_CATALOG.atomic_plasma.costBlocks, 50_000);
  assert.equal(SUPER_WEAPON_CATALOG.atomic_plasma.costCrystals, 0);
  assert.equal(getEffectiveSuperWeaponPricing('atomic_plasma', null).costBlocks, 50_000);

  // 4. Per-player independent Atomic Plasma cooldown when used
  const tUsePlayerA = 1_710_000_000_000;
  // Player A just used Atomic Plasma at tUsePlayerA -> on cooldown for 5 days for Player A
  const availPlayerADuring = getPlayerAtomicPlasmaAvailability({
    lastAtomicPlasmaUsedAt: tUsePlayerA,
    nowMs: tUsePlayerA + 2 * 24 * 60 * 60 * 1000,
  });
  assert.equal(availPlayerADuring.available, false);
  assert.equal(availPlayerADuring.remainingCooldownMs, 3 * 24 * 60 * 60 * 1000);

  // Player B has NOT used Atomic Plasma -> available immediately for Player B
  const availPlayerBUnused = getPlayerAtomicPlasmaAvailability({
    lastAtomicPlasmaUsedAt: null,
    nowMs: tUsePlayerA + 2 * 24 * 60 * 60 * 1000,
  });
  assert.equal(availPlayerBUnused.available, true);
  assert.equal(availPlayerBUnused.remainingCooldownMs, 0);
  assert.equal(
    canPurchaseSuperWeaponForBase({
      baseLevel: 5,
      currentStoredSuperWeaponsCount: 0,
      typeId: 'atomic_plasma',
      lastAtomicPlasmaUsedAt: null,
      playerBlocks: 50_000,
      playerCrystals: 0,
      nowMs: tUsePlayerA + 2 * 24 * 60 * 60 * 1000,
    }).allowed,
    true
  );

  // Player C used Atomic Plasma earlier and their 5-day time has completed -> available for Player C
  const tUsePlayerC = tUsePlayerA - ATOMIC_PLASMA_REPURCHASE_COOLDOWN_MS;
  const availPlayerCCompleted = getPlayerAtomicPlasmaAvailability({
    lastAtomicPlasmaUsedAt: tUsePlayerC,
    nowMs: tUsePlayerA,
  });
  assert.equal(availPlayerCCompleted.available, true);
  assert.equal(availPlayerCCompleted.remainingCooldownMs, 0);
});

test('Volver a Base button label, Zone Clan Ranking (post-formation battle points + Top 1-7 Destroyed Units 10..1 bonus points), and Bless 2 Top 3 Clan rewards (150/100/50 Block) equitable distribution by member position', () => {
  // 1. Tactical button label changed from Girar to Volver a Base
  assert.equal(GAME_TRANSLATIONS.es.orbitBtn, 'Volver a Base');
  assert.equal(GAME_TRANSLATIONS.es.orbitOrderBtn, 'Volver a Base [G]');
  assert.equal(GAME_TRANSLATIONS.en.orbitBtn, 'Return to Base');

  // 2. Top 1..7 Destroyed Ships & Defenses bonus points table (1st = 10 pts down to 7th = 1 pt)
  assert.deepEqual(CLAN_DESTROYED_UNITS_TOP7_BONUS_POINTS, [10, 8, 6, 5, 3, 2, 1]);
  assert.equal(getClanDestroyedUnitsRankBonusPoints(1), 10);
  assert.equal(getClanDestroyedUnitsRankBonusPoints(2), 8);
  assert.equal(getClanDestroyedUnitsRankBonusPoints(3), 6);
  assert.equal(getClanDestroyedUnitsRankBonusPoints(4), 5);
  assert.equal(getClanDestroyedUnitsRankBonusPoints(5), 3);
  assert.equal(getClanDestroyedUnitsRankBonusPoints(6), 2);
  assert.equal(getClanDestroyedUnitsRankBonusPoints(7), 1);
  assert.equal(getClanDestroyedUnitsRankBonusPoints(8), 0);

  // 3. Bless 2 Top 3 Clan rewards table (1st = 150 Block, 2nd = 100 Block, 3rd = 50 Block)
  assert.deepEqual(BLESS2_CLAN_RANKING_REWARDS_BY_PLACE, [150, 100, 50]);
  assert.equal(getBless2ClanRewardForRankPlace(1), 150);
  assert.equal(getBless2ClanRewardForRankPlace(2), 100);
  assert.equal(getBless2ClanRewardForRankPlace(3), 50);
  assert.equal(getBless2ClanRewardForRankPlace(4), 0);

  // 4. Zone-scoped Clan Ranking calculation with post-formation battle points and Top 1-7 Destroyed Units bonus
  const players = {
    p1: {
      id: 'p1',
      username: 'AlphaOwner',
      baseId: 'b1',
      blocks: 1000,
      crystals: 1000,
      battleScore: 150, // had 100 before forming clan -> +50 post-clan
      destroyedUnitsCount: 90, // #1 in Zone 1 destroyed_units -> +10 bonus pts
      zoneId: 1,
    },
    p2: {
      id: 'p2',
      username: 'AlphaMember2',
      baseId: 'b2',
      blocks: 1000,
      crystals: 1000,
      battleScore: 60, // had 40 before joining -> +20 post-clan
      destroyedUnitsCount: 70, // #3 in Zone 1 destroyed_units -> +6 bonus pts
      zoneId: 1,
    },
    p3: {
      id: 'p3',
      username: 'AlphaMember3',
      baseId: 'b3',
      blocks: 1000,
      crystals: 1000,
      battleScore: 25, // had 20 before joining -> +5 post-clan
      destroyedUnitsCount: 10, // #7 in Zone 1 destroyed_units -> +1 bonus pt
      zoneId: 1,
    },
    p4: {
      id: 'p4',
      username: 'BravoOwner',
      baseId: 'b4',
      blocks: 1000,
      crystals: 1000,
      battleScore: 45, // had 5 before forming clan -> +40 post-clan
      destroyedUnitsCount: 80, // #2 in Zone 1 destroyed_units -> +8 bonus pts
      zoneId: 1,
    },
    p5: {
      id: 'p5',
      username: 'BravoMember2',
      baseId: 'b5',
      blocks: 1000,
      crystals: 1000,
      battleScore: 30, // had 20 before joining -> +10 post-clan
      destroyedUnitsCount: 50, // #4 in Zone 1 destroyed_units -> +5 bonus pts
      zoneId: 1,
    },
    p6: {
      id: 'p6',
      username: 'CharlieOwner',
      baseId: 'b6',
      blocks: 1000,
      crystals: 1000,
      battleScore: 22, // had 10 before forming clan -> +12 post-clan
      destroyedUnitsCount: 40, // #5 in Zone 1 destroyed_units -> +3 bonus pts
      zoneId: 1,
    },
    p7: {
      id: 'p7',
      username: 'DeltaOwner',
      baseId: 'b7',
      blocks: 1000,
      crystals: 1000,
      battleScore: 15, // had 10 before forming clan -> +5 post-clan
      destroyedUnitsCount: 25, // #6 in Zone 1 destroyed_units -> +2 bonus pts
      zoneId: 1,
    },
  };

  const bases = [
    { id: 'b1', name: 'Base 1', ownerId: 'p1', level: 6, zoneId: 1 },
    { id: 'b2', name: 'Base 2', ownerId: 'p2', level: 5, zoneId: 1 },
    { id: 'b3', name: 'Base 3', ownerId: 'p3', level: 5, zoneId: 1 },
    { id: 'b4', name: 'Base 4', ownerId: 'p4', level: 6, zoneId: 1 },
    { id: 'b5', name: 'Base 5', ownerId: 'p5', level: 5, zoneId: 1 },
    { id: 'b6', name: 'Base 6', ownerId: 'p6', level: 5, zoneId: 1 },
    { id: 'b7', name: 'Base 7', ownerId: 'p7', level: 5, zoneId: 1 },
  ];

  const clans: GalaxyClan[] = [
    {
      id: 'clan-alpha',
      name: 'Alpha Guardians',
      zoneId: 1,
      ownerId: 'p1',
      ownerName: 'AlphaOwner',
      memberIds: ['p1', 'p2', 'p3'],
      memberRestoreAuthorizations: { p1: true, p2: true, p3: true },
      memberBaselineBattleScores: { p1: 100, p2: 40, p3: 20 },
      memberEarnedBattlePoints: { p1: 50, p2: 20, p3: 5 },
      accumulatedBattlePoints: 75,
      pendingJoinRequestPlayerIds: [],
      pendingInvitePlayerIds: [],
      createdAt: 1000,
      updatedAt: 1000,
    },
    {
      id: 'clan-bravo',
      name: 'Bravo Squadron',
      zoneId: 1,
      ownerId: 'p4',
      ownerName: 'BravoOwner',
      memberIds: ['p4', 'p5'],
      memberRestoreAuthorizations: { p4: true, p5: true },
      memberBaselineBattleScores: { p4: 5, p5: 20 },
      memberEarnedBattlePoints: { p4: 40, p5: 10 },
      accumulatedBattlePoints: 50,
      pendingJoinRequestPlayerIds: [],
      pendingInvitePlayerIds: [],
      createdAt: 2000,
      updatedAt: 2000,
    },
    {
      id: 'clan-charlie',
      name: 'Charlie Vanguards',
      zoneId: 1,
      ownerId: 'p6',
      ownerName: 'CharlieOwner',
      memberIds: ['p6'],
      memberRestoreAuthorizations: { p6: true },
      memberBaselineBattleScores: { p6: 10 },
      memberEarnedBattlePoints: { p6: 12 },
      accumulatedBattlePoints: 12,
      pendingJoinRequestPlayerIds: [],
      pendingInvitePlayerIds: [],
      createdAt: 3000,
      updatedAt: 3000,
    },
    {
      id: 'clan-delta',
      name: 'Delta Outriders',
      zoneId: 1,
      ownerId: 'p7',
      ownerName: 'DeltaOwner',
      memberIds: ['p7'],
      memberRestoreAuthorizations: { p7: true },
      memberBaselineBattleScores: { p7: 10 },
      memberEarnedBattlePoints: { p7: 5 },
      accumulatedBattlePoints: 5,
      pendingJoinRequestPlayerIds: [],
      pendingInvitePlayerIds: [],
      createdAt: 4000,
      updatedAt: 4000,
    },
  ];

  const zone1ClanRankings = buildZoneClanRankings({
    clans,
    players,
    bases,
    ships: [],
    zoneIdFilter: 1,
  });

  assert.equal(zone1ClanRankings.length, 4);

  // 1st place: Alpha Guardians -> Post-clan Battle = 50 + 20 + 5 = 75; Destroyed Top 1-7 Bonus = 10 (#1) + 6 (#3) + 1 (#7) = 17; Total = 92
  assert.equal(zone1ClanRankings[0].rank, 1);
  assert.equal(zone1ClanRankings[0].clanId, 'clan-alpha');
  assert.equal(zone1ClanRankings[0].postFormationBattlePointsSum, 75);
  assert.equal(zone1ClanRankings[0].destroyedUnitsRankBonusSum, 17);
  assert.equal(zone1ClanRankings[0].totalClanPoints, 92);
  assert.equal(zone1ClanRankings[0].bless2PotentialClanRewardBlocks, 150);

  // 2nd place: Bravo Squadron -> Post-clan Battle = 40 + 10 = 50; Destroyed Top 1-7 Bonus = 8 (#2) + 5 (#4) = 13; Total = 63
  assert.equal(zone1ClanRankings[1].rank, 2);
  assert.equal(zone1ClanRankings[1].clanId, 'clan-bravo');
  assert.equal(zone1ClanRankings[1].postFormationBattlePointsSum, 50);
  assert.equal(zone1ClanRankings[1].destroyedUnitsRankBonusSum, 13);
  assert.equal(zone1ClanRankings[1].totalClanPoints, 63);
  assert.equal(zone1ClanRankings[1].bless2PotentialClanRewardBlocks, 100);

  // 3rd place: Charlie Vanguards -> Post-clan Battle = 12; Destroyed Top 1-7 Bonus = 3 (#5); Total = 15
  assert.equal(zone1ClanRankings[2].rank, 3);
  assert.equal(zone1ClanRankings[2].clanId, 'clan-charlie');
  assert.equal(zone1ClanRankings[2].totalClanPoints, 15);
  assert.equal(zone1ClanRankings[2].bless2PotentialClanRewardBlocks, 50);

  // 4th place: Delta Outriders -> Total = 7 (outside Top 3 -> 0 Bless 2 clan reward)
  assert.equal(zone1ClanRankings[3].rank, 4);
  assert.equal(zone1ClanRankings[3].clanId, 'clan-delta');
  assert.equal(zone1ClanRankings[3].totalClanPoints, 7);
  assert.equal(zone1ClanRankings[3].bless2PotentialClanRewardBlocks, 0);

  // 5. Bless 2 Clan Rewards Dispatch & Equitable Distribution by Member Position in the Clan (including Creator)
  const bless2ClanDispatches = calculateBless2ClanRewardDispatches(zone1ClanRankings);
  assert.equal(bless2ClanDispatches.clanAwards.length, 3);
  assert.equal(bless2ClanDispatches.totalClanBlocksDistributed, 150 + 100 + 50);

  // Clan #1 (150 Block among 3 members: positions #1, #2, #3 -> weights 3, 2, 1 -> 75, 50, 25 Block)
  const alphaAward = bless2ClanDispatches.clanAwards[0];
  assert.equal(alphaAward.clanRewardBlocks, 150);
  assert.deepEqual(
    alphaAward.memberPayouts.map((m) => ({
      playerId: m.playerId,
      positionInClan: m.positionInClan,
      rewardBlocks: m.rewardBlocks,
    })),
    [
      { playerId: 'p1', positionInClan: 1, rewardBlocks: 75 },
      { playerId: 'p2', positionInClan: 2, rewardBlocks: 50 },
      { playerId: 'p3', positionInClan: 3, rewardBlocks: 25 },
    ]
  );

  // Clan #2 (100 Block among 2 members: positions #1, #2 -> weights 2, 1 -> 67, 33 Block)
  const bravoAward = bless2ClanDispatches.clanAwards[1];
  assert.equal(bravoAward.clanRewardBlocks, 100);
  assert.deepEqual(
    bravoAward.memberPayouts.map((m) => ({
      playerId: m.playerId,
      positionInClan: m.positionInClan,
      rewardBlocks: m.rewardBlocks,
    })),
    [
      { playerId: 'p4', positionInClan: 1, rewardBlocks: 67 },
      { playerId: 'p5', positionInClan: 2, rewardBlocks: 33 },
    ]
  );

  // Clan #3 (50 Block for 1 member [creator]: position #1 -> 50 Block)
  const charlieAward = bless2ClanDispatches.clanAwards[2];
  assert.equal(charlieAward.clanRewardBlocks, 50);
  assert.deepEqual(
    charlieAward.memberPayouts.map((m) => ({
      playerId: m.playerId,
      positionInClan: m.positionInClan,
      rewardBlocks: m.rewardBlocks,
    })),
    [{ playerId: 'p6', positionInClan: 1, rewardBlocks: 50 }]
  );

  // Verify 5-member clan distribution of 150 Block -> 50, 40, 30, 20, 10 Block
  const fiveMemberDistribution = distributeClanBless2RewardByMemberPosition({
    clanRewardBlocks: 150,
    orderedMembers: [
      { playerId: 'm1', username: 'M1', positionInClan: 1, memberTotalPoints: 50 },
      { playerId: 'm2', username: 'M2', positionInClan: 2, memberTotalPoints: 40 },
      { playerId: 'm3', username: 'M3', positionInClan: 3, memberTotalPoints: 30 },
      { playerId: 'm4', username: 'M4', positionInClan: 4, memberTotalPoints: 20 },
      { playerId: 'm5', username: 'M5', positionInClan: 5, memberTotalPoints: 10 },
    ],
  });
  assert.deepEqual(
    fiveMemberDistribution.map((p) => p.rewardBlocks),
    [50, 40, 30, 20, 10]
  );

  // Verify recordClanMemberBattlePointsGain increments post-clan battle points
  const recorded = recordClanMemberBattlePointsGain({
    clans,
    playerId: 'p2',
    awardedBattlePoints: 10,
    nowMs: 5000,
  });
  assert.equal(recorded, true);
  assert.equal(clans[0].memberEarnedBattlePoints?.p2, 30);
  assert.equal(clans[0].accumulatedBattlePoints, 85);
});

test('mobile/tablet adaptive mode, zero automatic base life recovery, +5 pirate ships (15 total), menu section font size up to 17, and Escudo anti atomic super weapon', () => {
  // 1. Admin Mobile/Tablet Adaptive Mode (disabled by default)
  assert.equal(DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED, false);
  const defaultCfg = createDefaultAdminBlockchainConfig();
  assert.equal(defaultCfg.mobileAdaptiveModeEnabled, false);

  const mobileOffState = resolveMobileTabletAdaptiveState({
    adminMobileAdaptiveModeEnabled: false,
    screenWidth: 390,
    screenHeight: 844,
    maxTouchPoints: 5,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
  });
  assert.equal(mobileOffState.isMobileOrTabletDevice, true);
  assert.equal(mobileOffState.deviceKind, 'phone');
  assert.equal(mobileOffState.adaptiveLayoutActive, false);

  const mobileOnState = resolveMobileTabletAdaptiveState({
    adminMobileAdaptiveModeEnabled: true,
    screenWidth: 390,
    screenHeight: 844,
    maxTouchPoints: 5,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
  });
  assert.equal(mobileOnState.adaptiveLayoutActive, true);
  assert.equal(mobileOnState.deviceKind, 'phone');

  const tabletOnState = resolveMobileTabletAdaptiveState({
    adminMobileAdaptiveModeEnabled: true,
    screenWidth: 820,
    screenHeight: 1180,
    maxTouchPoints: 5,
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)',
  });
  assert.equal(tabletOnState.adaptiveLayoutActive, true);
  assert.equal(tabletOnState.deviceKind, 'tablet');

  const desktopOnState = resolveMobileTabletAdaptiveState({
    adminMobileAdaptiveModeEnabled: true,
    screenWidth: 1920,
    screenHeight: 1080,
    maxTouchPoints: 0,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
  });
  assert.equal(desktopOnState.isMobileOrTabletDevice, false);
  assert.equal(desktopOnState.adaptiveLayoutActive, false);

  // 2. Automatic base life recovery removed
  assert.equal(BASE_AUTO_HULL_REGEN_PER_SEC, 0);

  // 3. 5 more pirate ships added (15 total)
  assert.equal(PIRATE_MAX_COUNT, 15);
  assert.equal(PIRATE_SHIP_NAMES.length, 15);

  // 4. Menu section text size controls with limit up to 17
  assert.equal(MIN_MENU_SECTION_FONT_SIZE, 11);
  assert.equal(MAX_MENU_SECTION_FONT_SIZE, 17);
  assert.equal(DEFAULT_MENU_SECTION_FONT_SIZE, 13);
  assert.equal(clampMenuSectionFontSize(8), 11);
  assert.equal(clampMenuSectionFontSize(15), 15);
  assert.equal(clampMenuSectionFontSize(17), 17);
  assert.equal(clampMenuSectionFontSize(22), 17);

  const normalizedPrefs = normalizePlayerMenuPreferences(undefined, {
    menuFontSize: 20,
    menuSectionFontSizes: {
      base: 16,
      super_weapons: 19,
      hangar: 9,
    },
  });
  assert.equal(normalizedPrefs.menuFontSize, 17);
  assert.equal(normalizedPrefs.menuSectionFontSizes?.base, 16);
  assert.equal(normalizedPrefs.menuSectionFontSizes?.super_weapons, 17);
  assert.equal(normalizedPrefs.menuSectionFontSizes?.hangar, 11);

  // 5. Escudo anti atomic super weapon: 25,000 Block, 0 Crystal, up to 3 activations per purchase, cannot repurchase until all 3 uses are finished, -40% Atomic Plasma damage, auto-activates on Atomic Plasma launch when auto super weapons is active
  const shieldSpec = SUPER_WEAPON_CATALOG.anti_atomic_shield;
  assert.ok(shieldSpec);
  assert.equal(shieldSpec.name, 'Escudo anti atomic');
  assert.equal(ANTI_ATOMIC_SHIELD_COST_BLOCKS, 25_000);
  assert.equal(ANTI_ATOMIC_SHIELD_COST_CRYSTALS, 0);
  assert.equal(ANTI_ATOMIC_SHIELD_MAX_USES, 3);
  assert.equal(ANTI_ATOMIC_SHIELD_DAMAGE_REDUCTION_RATIO, 0.40);
  assert.equal(shieldSpec.costBlocks, 25_000);
  assert.equal(shieldSpec.costCrystals, 0);

  // -40% damage reduction on Atomic Plasma impact and dome ticks
  assert.equal(calculateAntiAtomicShieldReducedDamage(4000, false), 4000);
  assert.equal(calculateAntiAtomicShieldReducedDamage(4000, true), 2400);
  assert.equal(calculateAntiAtomicShieldReducedDamage(700, true), 420);
  assert.equal(calculateAntiAtomicShieldReducedDamage(400, true), 240);

  // Cannot buy another Escudo anti atomic while any of the 3 uses remain or while currently active
  const canBuyInitial = canPurchaseSuperWeaponForBase({
    baseLevel: 5,
    currentStoredSuperWeaponsCount: 0,
    typeId: 'anti_atomic_shield',
    storedSuperWeapons: [],
    activeAntiAtomicShield: null,
  });
  assert.equal(canBuyInitial.allowed, true);

  const blockedWhileUsesRemain = canPurchaseSuperWeaponForBase({
    baseLevel: 5,
    currentStoredSuperWeaponsCount: 1,
    typeId: 'anti_atomic_shield',
    storedSuperWeapons: [{ typeId: 'anti_atomic_shield', remainingUses: 2 }],
    activeAntiAtomicShield: null,
  });
  assert.equal(blockedWhileUsesRemain.allowed, false);

  const blockedWhileActiveOnBase = canPlayerPurchaseAntiAtomicShield({
    storedSuperWeapons: [],
    activeAntiAtomicShield: { remainingUses: 0, expiresAt: 50_000 },
    nowMs: 10_000,
  });
  assert.equal(blockedWhileActiveOnBase.allowed, false);

  const allowedAfter3UsesFinished = canPurchaseSuperWeaponForBase({
    baseLevel: 5,
    currentStoredSuperWeaponsCount: 0,
    typeId: 'anti_atomic_shield',
    storedSuperWeapons: [{ typeId: 'anti_atomic_shield', remainingUses: 0 }],
    activeAntiAtomicShield: null,
  });
  assert.equal(allowedAfter3UsesFinished.allowed, true);

  // Auto-activation when Atomic Plasma is fired and base has autoSuperWeaponConfig.enabled
  const autoCheck = shouldAutoActivateAntiAtomicShieldOnAtomicPlasmaFire({
    isBaseDestroyed: false,
    autoSuperWeaponConfig: { enabled: true },
    isShieldAlreadyActive: false,
    storedSuperWeapons: [
      { id: 'sw-1', typeId: 'orbital_missile_launcher', remainingUses: 3 },
      { id: 'sw-shield', typeId: 'anti_atomic_shield', remainingUses: 3 },
    ],
  });
  assert.equal(autoCheck.shouldActivate, true);
  assert.equal(autoCheck.shieldWeaponId, 'sw-shield');
});

test('admin websocket3 multi-thread Web Worker architecture, arreglo disparos battle fluidity fix, and configurable max ships at Level 20 + market over-capacity limit', () => {
  // 1. websocket3 and arreglo disparos default to disabled (false)
  assert.equal(DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED, false);
  assert.equal(DEFAULT_ARREGLO_DISPAROS_ENABLED, false);
  const defaultCfg = createDefaultAdminBlockchainConfig();
  assert.equal(defaultCfg.websocket3Enabled, false);
  assert.equal(defaultCfg.arregloDisparosEnabled, false);

  // 2. Websocket3 Multi-Thread Architecture specification (Main Thread + Worker 1 + Worker 2 + Worker 3 OffscreenCanvas)
  const ws3Spec = getWebsocket3MultithreadArchitectureSpec();
  assert.equal(ws3Spec.enabledByDefault, false);
  assert.equal(ws3Spec.totalWorkers, 3);
  assert.equal(ws3Spec.authoritativeCombatOnServer, true);
  assert.equal(ws3Spec.supportsOffscreenCanvasWhenAvailable, true);
  assert.equal(ws3Spec.mainThread.offloadsMainThread, false);
  assert.equal(ws3Spec.worker1Communications.offloadsMainThread, true);
  assert.equal(ws3Spec.worker2Simulation.offloadsMainThread, true);
  assert.equal(ws3Spec.worker3Rendering.offloadsMainThread, true);
  assert.equal(ws3Spec.worker3Rendering.supportsOffscreenCanvas, true);

  // Worker 1 packet classification and deduplication
  const seenSeqs = new Set<string>();
  const pkt1 = classifyAndDeduplicateWorker1Packet(
    {
      type: 'world:delta',
      tick: 120,
      ships: [{ id: 's1' }, { id: 's2' }],
      recentCombatFX: [{ id: 'fx-1' }],
    },
    seenSeqs
  );
  assert.equal(pkt1.isDuplicate, false);
  assert.equal(pkt1.packetType, 'world_delta');
  assert.equal(pkt1.shipCount, 2);
  assert.equal(pkt1.combatFxCount, 1);
  assert.ok(pkt1.classifiedCategories.includes('combat_fx'));
  assert.ok(pkt1.classifiedCategories.includes('ship_kinematics'));

  const pkt1Dup = classifyAndDeduplicateWorker1Packet(
    {
      type: 'world:delta',
      tick: 120,
      ships: [{ id: 's1' }, { id: 's2' }],
      recentCombatFX: [{ id: 'fx-1' }],
    },
    seenSeqs
  );
  assert.equal(pkt1Dup.isDuplicate, true);

  // Worker 2 visual simulation, interpolation, projectile processing, and spatial grid organization
  const nowMs = 50_000;
  const simOut = stepWorker2VisualSimulationAndProjectiles({
    ships: [
      {
        id: 'ship-a',
        ownerId: 'p1',
        x: 100,
        y: 100,
        targetX: 200,
        targetY: 100,
        angle: 0,
        speed: 100,
        energy: 300,
        maxEnergy: 300,
        isMoving: true,
      },
    ],
    combatFx: [
      {
        id: 'shot-1',
        type: 'laser',
        fromX: 100,
        fromY: 100,
        toX: 300,
        toY: 100,
        timestamp: nowMs - 170, // 50% of 340ms flight
        damage: 25,
      },
      {
        id: 'shot-2',
        type: 'torpedo',
        fromX: 100,
        fromY: 100,
        toX: 300,
        toY: 100,
        timestamp: nowMs - 400, // Impacting (>340ms)
        damage: 45,
      },
    ],
    dtSec: 0.05,
    nowMs,
  });
  assert.equal(simOut.interpolatedShips.length, 1);
  assert.ok(simOut.interpolatedShips[0].x > 100);
  assert.equal(simOut.activeProjectiles.length, 2);
  assert.equal(simOut.activeProjectiles[0].isImpacting, false);
  assert.equal(simOut.activeProjectiles[0].currentX, 200);
  assert.equal(simOut.activeProjectiles[1].isImpacting, true);
  assert.equal(simOut.visualImpactCount, 1);
  assert.equal(simOut.spatialBuckets.size, 1);

  // 3. Arreglo Disparos: deterministic staggered attack cooldown & zero-drop fluid combat shot batching
  const tA = computeStaggeredAttackCooldownTimestamp('ship-alpha-1', 10_000, 180);
  const tB = computeStaggeredAttackCooldownTimestamp('ship-beta-2', 10_000, 180);
  assert.ok(tA <= 10_000 && tA > 10_000 - 180);
  assert.ok(tB <= 10_000 && tB > 10_000 - 180);
  assert.notEqual(tA, tB);

  const manyShots = Array.from({ length: 45 }, (_, idx) => ({
    id: `fx-burst-${idx}`,
    type: 'laser',
    fromX: 1000 + (idx % 3),
    fromY: 1000 + (idx % 3),
    toX: 1200,
    toY: 1200,
    timestamp: 20_000,
    damage: 20,
  }));
  const fluidShots = processArregloDisparosFluidCombatBatch(manyShots, {
    nowMs: 20_100,
  });
  // Unlike spatial coalescing, Arreglo Disparos preserves every distinct real shot ID without dropping close-proximity salvoes
  assert.equal(fluidShots.length, 45);

  // 4. Admin configurable max ships at Level 20 and extra market over-capacity ships
  assert.equal(DEFAULT_MAX_WARSHIPS_AT_LEVEL_20, 105);
  assert.equal(DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS, 50);

  try {
    // Update global limits as saved by the Admin in /admin
    const updatedPricing = normalizeAdminGameplayPricingConfig({
      shipCapacityLimits: {
        maxWarshipsAtLevel20: 180,
        maxMarketOverCapacityWarships: 75,
      },
    });
    assert.equal(updatedPricing.shipCapacityLimits?.maxWarshipsAtLevel20, 180);
    assert.equal(updatedPricing.shipCapacityLimits?.maxMarketOverCapacityWarships, 75);

    setGlobalAdminShipCapacityLimits(updatedPricing.shipCapacityLimits);
    assert.deepEqual(getGlobalAdminShipCapacityLimits(), {
      maxWarshipsAtLevel20: 180,
      maxMarketOverCapacityWarships: 75,
    });

    const lv20Custom = getBaseCapacities(20);
    assert.equal(lv20Custom.maxShips, 180);

    const marketCheckAllowed = canAcquireUnitWithOverCapacityLimit({
      kind: 'ship',
      shipTypeId: 'interceptor',
      baseLevel: 20,
      currentWarships: 254, // 180 + 75 = 255 max allowed
    });
    assert.equal(marketCheckAllowed.allowed, true);
    assert.equal(marketCheckAllowed.baseCapacity, 180);
    assert.equal(marketCheckAllowed.overCapacityBonus, 75);
    assert.equal(marketCheckAllowed.maxAllowedTotal, 255);

    const marketCheckBlocked = canAcquireUnitWithOverCapacityLimit({
      kind: 'ship',
      shipTypeId: 'interceptor',
      baseLevel: 20,
      currentWarships: 255,
    });
    assert.equal(marketCheckBlocked.allowed, false);

    // Persistence in encrypted admin vault
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'admin-ws3-limits-test-'));
    try {
      const auth = setupOrAuthenticateSingleAdmin({
        dataDir: tmpDir,
        username: 'admin',
        password: 'TestAdminPassword123!',
      });
      assert.equal(auth.authenticated, true);
      const savedRes = updateAdminBlockchainDashboardConfig({
        dataDir: tmpDir,
        sessionToken: auth.sessionToken!,
        websocket3Enabled: true,
        arregloDisparosEnabled: true,
        gameplayPricing: updatedPricing,
      });
      assert.equal(savedRes.ok, true);
      assert.equal(savedRes.config.websocket3Enabled, true);
      assert.equal(savedRes.config.arregloDisparosEnabled, true);
      assert.equal(
        savedRes.config.gameplayPricing?.shipCapacityLimits?.maxWarshipsAtLevel20,
        180
      );
      assert.equal(
        savedRes.config.gameplayPricing?.shipCapacityLimits?.maxMarketOverCapacityWarships,
        75
      );

      const pubCfg = getPublicActiveBlockchainConfig(tmpDir);
      assert.equal(pubCfg.websocket3Enabled, true);
      assert.equal(pubCfg.arregloDisparosEnabled, true);
      assert.equal(pubCfg.gameplayPricing.shipCapacityLimits?.maxWarshipsAtLevel20, 180);
      assert.equal(pubCfg.gameplayPricing.shipCapacityLimits?.maxMarketOverCapacityWarships, 75);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  } finally {
    // Restore default limits for any subsequent tests
    setGlobalAdminShipCapacityLimits({
      maxWarshipsAtLevel20: DEFAULT_MAX_WARSHIPS_AT_LEVEL_20,
      maxMarketOverCapacityWarships: DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS,
    });
  }
});

test('Admin Conteo Regresivo (default disabled, blocks access with custom duration & message, auto-disables on expiration) and Admin Optimización Gráfico (default inactive, space background image weighs 85% less by default or editable percentage)', () => {
  // 1. Default values
  assert.equal(DEFAULT_ACCESS_COUNTDOWN_ENABLED, false);
  assert.equal(DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED, false);
  assert.equal(DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT, 85);

  const defaultCfg = createDefaultAdminBlockchainConfig();
  assert.equal(defaultCfg.accessCountdown?.enabled, false);
  assert.equal(defaultCfg.accessCountdown?.durationSec, DEFAULT_ACCESS_COUNTDOWN_DURATION_SEC);
  assert.equal(defaultCfg.accessCountdown?.messageText, DEFAULT_ACCESS_COUNTDOWN_MESSAGE);
  assert.equal(defaultCfg.graphicOptimizationEnabled, false);
  assert.equal(defaultCfg.spaceBgWeightReductionPercent, 85);

  // 2. Conteo Regresivo active state & automatic deactivation when time finishes
  const defaultCountdown = createDefaultAdminAccessCountdownConfig();
  const inactiveStatus = getAccessCountdownStatus(defaultCountdown, 1_000_000);
  assert.equal(inactiveStatus.enabled, false);
  assert.equal(inactiveStatus.isBlockingAccess, false);
  assert.equal(inactiveStatus.autoExpired, false);

  const startMs = 2_000_000;
  const durationSec = 120; // 2 minutes
  const customMessage = 'Mantenimiento galáctico programado: apertura en breve.';
  const activeCountdown = normalizeAdminAccessCountdownConfig(
    {
      enabled: true,
      durationSec,
      startedAt: startMs,
      endsAt: startMs + durationSec * 1000,
      messageText: customMessage,
    },
    startMs + 30_000 // 30s elapsed
  );
  assert.equal(activeCountdown.enabled, true);
  assert.equal(activeCountdown.messageText, customMessage);

  const blockingStatus = getAccessCountdownStatus(activeCountdown, startMs + 30_000);
  assert.equal(blockingStatus.enabled, true);
  assert.equal(blockingStatus.isBlockingAccess, true);
  assert.equal(blockingStatus.remainingSec, 90);
  assert.equal(blockingStatus.formattedCountdown, '01:30');
  assert.equal(blockingStatus.messageText, customMessage);
  assert.equal(formatAccessCountdownTimer(3665), '01:01:05');

  // When time reaches or exceeds endsAt, it automatically disables itself and allows access
  const expiredStatus = getAccessCountdownStatus(activeCountdown, startMs + 120_000);
  assert.equal(expiredStatus.enabled, false);
  assert.equal(expiredStatus.isBlockingAccess, false);
  assert.equal(expiredStatus.autoExpired, true);
  assert.equal(expiredStatus.remainingSec, 0);

  const autoDisabledConfig = normalizeAdminAccessCountdownConfig(
    activeCountdown,
    startMs + 125_000
  );
  assert.equal(autoDisabledConfig.enabled, false);
  assert.equal(autoDisabledConfig.startedAt, null);
  assert.equal(autoDisabledConfig.endsAt, null);

  // 3. Optimización Gráfico: space background image weight reduction (85% default, editable)
  const unoptimizedBg = computeOptimizedSpaceBackgroundMetrics({
    width: 1920,
    height: 1080,
    enabled: false,
    weightReductionPercent: 85,
  });
  assert.equal(unoptimizedBg.enabled, false);
  assert.equal(unoptimizedBg.targetWidth, 1920);
  assert.equal(unoptimizedBg.targetHeight, 1080);
  assert.equal(unoptimizedBg.actualWeightReductionPercent, 0);

  const optimized85Bg = computeOptimizedSpaceBackgroundMetrics({
    width: 1920,
    height: 1080,
    enabled: true,
    weightReductionPercent: 85,
  });
  assert.equal(optimized85Bg.enabled, true);
  assert.equal(optimized85Bg.weightReductionPercent, 85);
  // Pixel/byte weight must be ~85% less than originalBytes
  assert.ok(
    optimized85Bg.actualWeightReductionPercent >= 84 &&
      optimized85Bg.actualWeightReductionPercent <= 86,
    `Expected ~85% weight reduction, got ${optimized85Bg.actualWeightReductionPercent}%`
  );
  assert.ok(optimized85Bg.optimizedBytes <= optimized85Bg.originalBytes * 0.16);

  // Editable percentage (e.g. 70% reduction)
  const optimized70Bg = computeOptimizedSpaceBackgroundMetrics({
    width: 1920,
    height: 1080,
    enabled: true,
    weightReductionPercent: 70,
  });
  assert.equal(optimized70Bg.weightReductionPercent, 70);
  assert.ok(
    optimized70Bg.actualWeightReductionPercent >= 69 &&
      optimized70Bg.actualWeightReductionPercent <= 71
  );
  assert.equal(normalizeSpaceBgWeightReductionPercent(85), 85);
  assert.equal(normalizeSpaceBgWeightReductionPercent(50), 50);

  // 4. Encrypted Admin Vault persistence & automatic expiration helper
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'admin-countdown-gfx-test-'));
  try {
    const auth = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      username: 'admin',
      password: 'TestAdminPassword123!',
    });
    assert.equal(auth.authenticated, true);

    const nowMs = Date.now();
    const savedActive = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: auth.sessionToken!,
      accessCountdown: {
        enabled: true,
        durationSec: 180,
        startedAt: nowMs,
        endsAt: nowMs + 180_000,
        messageText: 'Apertura oficial del servidor en 3 minutos.',
      },
      graphicOptimizationEnabled: true,
      spaceBgWeightReductionPercent: 80,
    });
    assert.equal(savedActive.ok, true);
    assert.equal(savedActive.config.accessCountdown?.enabled, true);
    assert.equal(savedActive.config.accessCountdown?.durationSec, 180);
    assert.equal(
      savedActive.config.accessCountdown?.messageText,
      'Apertura oficial del servidor en 3 minutos.'
    );
    assert.equal(savedActive.config.graphicOptimizationEnabled, true);
    assert.equal(savedActive.config.spaceBgWeightReductionPercent, 80);

    // Simulate time passing beyond endsAt -> autoDisableExpiredAdminAccessCountdownIfNeeded disables it automatically
    const autoExpireRes = autoDisableExpiredAdminAccessCountdownIfNeeded(
      tmpDir,
      nowMs + 185_000
    );
    assert.equal(autoExpireRes.autoDisabled, true);
    assert.equal(autoExpireRes.accessCountdown.enabled, false);

    const pubAfterExpire = getPublicActiveBlockchainConfig(tmpDir);
    assert.equal(pubAfterExpire.accessCountdown.enabled, false);
    assert.equal(pubAfterExpire.graphicOptimizationEnabled, true);
    assert.equal(pubAfterExpire.spaceBgWeightReductionPercent, 80);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Admin Segmento Mensaje: real-time and scheduled date/time informative messages ("Mensaje Informativo del Administrador") to all users', () => {
  assert.equal(ADMIN_BROADCAST_DEFAULT_TITLE, 'Mensaje Informativo del Administrador');

  const baseNow = 1_700_000_000_000;

  // 1. Real-time message is immediately marked as 'sent'
  const realtimeMsg = createAdminBroadcastMessageItem({
    id: 'msg-rt-1',
    body: 'Mantenimiento preventivo completado. ¡Buen combate a todos los comandantes!',
    scheduledFor: null,
    nowMs: baseNow,
  });
  assert.ok(realtimeMsg);
  assert.equal(realtimeMsg.title, 'Mensaje Informativo del Administrador');
  assert.equal(realtimeMsg.status, 'sent');
  assert.equal(realtimeMsg.sentAt, baseNow);

  // 2. Scheduled messages with future date & time remain 'pending' until their configured time arrives
  const scheduledMsg1 = createAdminBroadcastMessageItem({
    id: 'msg-sched-1',
    body: 'Evento galáctico de clanes inicia hoy a las 18:00 UTC.',
    scheduledFor: baseNow + 60_000, // +1 min
    nowMs: baseNow,
  });
  const scheduledMsg2 = createAdminBroadcastMessageItem({
    id: 'msg-sched-2',
    body: 'Doble recompensa en Bless2 mañana a las 20:00 UTC.',
    scheduledFor: baseNow + 3_600_000, // +1 hour
    nowMs: baseNow,
  });
  assert.ok(scheduledMsg1 && scheduledMsg2);
  assert.equal(scheduledMsg1.status, 'pending');
  assert.equal(scheduledMsg1.sentAt, null);
  assert.equal(scheduledMsg2.status, 'pending');

  // Only sent messages appear to users before the scheduled timestamps arrive
  const listAtStart = [scheduledMsg2, scheduledMsg1, realtimeMsg];
  const unreadAtStart = getPendingUnreadAdminBroadcastsForUser(listAtStart, [], baseNow);
  assert.equal(unreadAtStart.length, 1);
  assert.equal(unreadAtStart[0].id, 'msg-rt-1');
  assert.equal(unreadAtStart[0].title, 'Mensaje Informativo del Administrador');

  // When user closes/acknowledges the real-time popup window, it no longer appears for that user
  const unreadAfterDismissRt = getPendingUnreadAdminBroadcastsForUser(
    listAtStart,
    ['msg-rt-1'],
    baseNow
  );
  assert.equal(unreadAfterDismissRt.length, 0);

  // 3. When time reaches baseNow + 60_000, scheduledMsg1 transitions automatically to 'sent' and appears to users
  const dueStep1 = processDueAdminBroadcastMessages(listAtStart, baseNow + 60_000);
  assert.equal(dueStep1.anyNewlySent, true);
  assert.equal(dueStep1.newlySentMessages.length, 1);
  assert.equal(dueStep1.newlySentMessages[0].id, 'msg-sched-1');

  const unreadAtStep1 = getPendingUnreadAdminBroadcastsForUser(
    dueStep1.messages,
    ['msg-rt-1'],
    baseNow + 60_000
  );
  assert.equal(unreadAtStep1.length, 1);
  assert.equal(unreadAtStep1[0].id, 'msg-sched-1');
  assert.equal(
    unreadAtStep1[0].body,
    'Evento galáctico de clanes inicia hoy a las 18:00 UTC.'
  );

  // 4. Vault integration: Admin can send real-time and multiple scheduled messages and delete/cancel them
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'admin-broadcast-msg-test-'));
  try {
    const auth = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      username: 'admin',
      password: 'TestAdminPassword123!',
    });
    assert.equal(auth.authenticated, true);

    const sendRtRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: auth.sessionToken!,
      addAdminBroadcastMessage: {
        body: 'Comunicado en tiempo real para todos los usuarios.',
        scheduledFor: null,
      },
    });
    assert.equal(sendRtRes.ok, true);
    assert.equal(sendRtRes.config.adminBroadcastMessages?.length, 1);
    assert.equal(sendRtRes.config.adminBroadcastMessages?.[0].status, 'sent');
    assert.equal(
      sendRtRes.config.adminBroadcastMessages?.[0].title,
      'Mensaje Informativo del Administrador'
    );

    const futureTime = Date.now() + 120_000;
    const sendSchedRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: auth.sessionToken!,
      addAdminBroadcastMessage: {
        body: 'Comunicado programado con fecha y hora.',
        scheduledFor: futureTime,
      },
    });
    assert.equal(sendSchedRes.ok, true);
    assert.equal(sendSchedRes.config.adminBroadcastMessages?.length, 2);
    const pendingItem = sendSchedRes.config.adminBroadcastMessages?.find(
      (m) => m.scheduledFor === futureTime
    );
    assert.ok(pendingItem);
    assert.equal(pendingItem.status, 'pending');

    // Simulate time reaching futureTime -> processDueAdminBroadcastMessagesInVault transitions it to 'sent'
    const vaultDueRes = processDueAdminBroadcastMessagesInVault(tmpDir, futureTime + 1000);
    assert.equal(vaultDueRes.anyNewlySent, true);
    assert.equal(vaultDueRes.newlySentMessages.length, 1);
    assert.equal(vaultDueRes.newlySentMessages[0].id, pendingItem.id);

    // Delete message
    const delRes = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: auth.sessionToken!,
      deleteAdminBroadcastMessageId: pendingItem.id,
    });
    assert.equal(delRes.ok, true);
    assert.equal(delRes.config.adminBroadcastMessages?.length, 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Admin can edit and save appearancesCount, intervalMinutes, and activeDurationMinutes for Titanus, Naves Piratas, Nave Bless, and Nave Bless 2', () => {
  const defaults = createDefaultAdminSpecialShipsScheduleConfig();
  assert.equal(defaults.titanus.appearancesCount, 2);
  assert.equal(defaults.titanus.intervalMinutes, 5760);
  assert.equal(defaults.titanus.activeDurationMinutes, 20);
  assert.equal(defaults.pirates.appearancesCount, 15);
  assert.equal(defaults.pirates.intervalMinutes, 360);
  assert.equal(defaults.pirates.activeDurationMinutes, 30);
  assert.equal(defaults.bless.appearancesCount, 3);
  assert.equal(defaults.bless.intervalMinutes, 1440);
  assert.equal(defaults.bless.activeDurationMinutes, 13);
  assert.equal(defaults.bless2.appearancesCount, 1);
  assert.equal(defaults.bless2.intervalMinutes, 1440);
  assert.equal(defaults.bless2.activeDurationMinutes, 5);

  try {
    const customSchedule = normalizeAdminSpecialShipsScheduleConfig({
      titanus: {
        appearancesCount: 3,
        intervalMinutes: 120,
        activeDurationMinutes: 45,
      },
      pirates: {
        appearancesCount: 20,
        intervalMinutes: 5,
        activeDurationMinutes: 30,
      },
      bless: {
        appearancesCount: 8,
        intervalMinutes: 60,
        activeDurationMinutes: 26,
      },
      bless2: {
        appearancesCount: 2,
        intervalMinutes: 360,
        activeDurationMinutes: 40,
      },
    });
    setGlobalAdminSpecialShipsSchedule(customSchedule);

    // Titanus effective getters
    assert.equal(getEffectiveTitanusAppearancesCount(), 3);
    assert.equal(getEffectiveTitanusIntervalMs(), 120 * 60 * 1000);
    assert.equal(getEffectiveTitanusActiveDurationMs(), 45 * 60 * 1000);
    assert.equal(getTitanusRespawnDelayMs(1), 120 * 60 * 1000);

    // Pirates effective getters
    assert.equal(getEffectivePirateMaxCount(), 20);
    assert.equal(getEffectivePirateIntervalMs(), 5 * 60 * 1000);
    assert.equal(getEffectivePirateActiveDurationMs(), 30 * 60 * 1000);
    const pirateSched = createInitialPirateSchedule(1000);
    assert.equal(pirateSched.length, 20);

    // Bless effective getters (activeDurationMinutes = 26 -> 2x default 13 min)
    assert.equal(getEffectiveBlessFleetCount(), 8);
    assert.equal(getEffectiveBlessIntervalMs(), 60 * 60 * 1000);
    assert.equal(getEffectiveBlessActiveDurationMs(), 26 * 60 * 1000);
    assert.equal(getBlessCooldownForNextUnitMs(0), 60 * 60 * 1000);
    // 5 stops + 4 travels sum to activeDurationMs (26 minutes)
    assert.equal(
      getEffectiveBlessStopWaitDurationMs() * 5 + getEffectiveBlessTravelBetweenStopsMs() * 4,
      26 * 60 * 1000
    );

    // Bless 2 effective getters
    assert.equal(getEffectiveBless2AppearancesCount(), 2);
    assert.equal(getEffectiveBless2IntervalMs(), 360 * 60 * 1000);
    assert.equal(getEffectiveBless2ActiveDurationMs(), 40 * 60 * 1000);
    assert.equal(getBless2CooldownForNextAppearanceMs(0), 360 * 60 * 1000);

    // Verify encrypted Admin Vault persistence
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'admin-special-ships-schedule-test-'));
    try {
      const auth = setupOrAuthenticateSingleAdmin({
        dataDir: tmpDir,
        username: 'admin',
        password: 'TestAdminPassword123!',
      });
      assert.equal(auth.authenticated, true);

      const updateRes = updateAdminBlockchainDashboardConfig({
        dataDir: tmpDir,
        sessionToken: auth.sessionToken!,
        specialShipsSchedule: customSchedule,
      });
      assert.equal(updateRes.ok, true);
      assert.deepEqual(updateRes.config.specialShipsSchedule, customSchedule);
      assert.deepEqual(getGlobalAdminSpecialShipsSchedule(), customSchedule);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  } finally {
    // Always restore default schedule after test so subsequent tests see factory defaults
    setGlobalAdminSpecialShipsSchedule(defaults);
  }
});

test('Admin Ráfagas disparos is disabled by default, supports per-ship burst/reload/interval config, preserves all visual shots in dense ship-vs-ship and ship-vs-defense battles, and persists in Admin Vault', () => {
  const defaults = createDefaultAdminRafagasDisparosConfig();
  assert.equal(DEFAULT_RAFAGAS_DISPAROS_ENABLED, false);
  assert.equal(DEFAULT_RAFAGAS_VISIBLE_AT_ANY_DISTANCE, false);
  assert.equal(defaults.enabled, false);
  assert.equal(defaults.visibleAtAnyDistance, false);
  assert.equal(ADMIN_BURST_SHIP_KEYS.length, 6);
  for (const key of ADMIN_BURST_SHIP_KEYS) {
    const profile = defaults.ships[key];
    assert.ok(profile.shotsPerBurst >= 1 && profile.shotsPerBurst <= 25);
    assert.ok(profile.reloadTimeMs >= 200);
    assert.ok(profile.shotIntervalMs >= 50);
  }

  // Default admin blockchain config also includes rafagasDisparos & visibleAtAnyDistance disabled by default
  const defaultAdminCfg = createDefaultAdminBlockchainConfig();
  assert.equal(defaultAdminCfg.rafagasDisparos?.enabled, false);
  assert.equal(defaultAdminCfg.rafagasDisparos?.visibleAtAnyDistance, false);

  try {
    // 1. Normalization clamps extreme values and preserves valid per-ship overrides
    const customConfig = normalizeAdminRafagasDisparosConfig({
      enabled: true,
      ships: {
        interceptor: { shotsPerBurst: 4, reloadTimeMs: 1200, shotIntervalMs: 140 },
        solar_fighter: { shotsPerBurst: 3, reloadTimeMs: 1500, shotIntervalMs: 180 },
        emerald_frigate: { shotsPerBurst: 2, reloadTimeMs: 1800, shotIntervalMs: 220 },
        nebula_destroyer: { shotsPerBurst: 3, reloadTimeMs: 2100, shotIntervalMs: 200 },
        cruser: { shotsPerBurst: 5, reloadTimeMs: 2600, shotIntervalMs: 120 },
        pirate: { shotsPerBurst: 4, reloadTimeMs: 1600, shotIntervalMs: 150 },
      },
    });
    assert.equal(customConfig.enabled, true);
    setGlobalAdminRafagasDisparosConfig(customConfig);
    assert.deepEqual(getGlobalAdminRafagasDisparosConfig(), customConfig);
    assert.deepEqual(getEffectiveShipBurstFireProfile('interceptor'), {
      shotsPerBurst: 4,
      reloadTimeMs: 1200,
      shotIntervalMs: 140,
    });

    // 2. Burst firing state machine: fires exact shotsPerBurst separated by shotIntervalMs, then reloads for reloadTimeMs
    const interceptorProfile = getEffectiveShipBurstFireProfile('interceptor', customConfig);
    let shipState = { lastAttackAt: 0, burstShotsRemaining: undefined as number | undefined, burstReloadUntil: 0 };

    // Shot 1 at t = 1000
    const s1 = evaluateShipBurstFireTick({ nowMs: 1000, shipState, profile: interceptorProfile });
    assert.equal(s1.canFireNow, true);
    assert.equal(s1.shotIndexInBurst, 1);
    assert.equal(s1.nextBurstShotsRemaining, 3);
    assert.equal(s1.completedBurst, false);
    shipState = {
      lastAttackAt: s1.nextLastAttackAt,
      burstShotsRemaining: s1.nextBurstShotsRemaining,
      burstReloadUntil: s1.nextBurstReloadUntil,
    };

    // Too soon (t = 1100, < 140ms interval) -> must NOT fire
    const tooSoon = evaluateShipBurstFireTick({ nowMs: 1100, shipState, profile: interceptorProfile });
    assert.equal(tooSoon.canFireNow, false);

    // Shot 2 at t = 1140, Shot 3 at t = 1280, Shot 4 (final shot of burst) at t = 1420
    const s2 = evaluateShipBurstFireTick({ nowMs: 1140, shipState, profile: interceptorProfile });
    assert.equal(s2.canFireNow, true);
    assert.equal(s2.shotIndexInBurst, 2);
    shipState = { lastAttackAt: s2.nextLastAttackAt, burstShotsRemaining: s2.nextBurstShotsRemaining, burstReloadUntil: s2.nextBurstReloadUntil };

    const s3 = evaluateShipBurstFireTick({ nowMs: 1280, shipState, profile: interceptorProfile });
    assert.equal(s3.canFireNow, true);
    assert.equal(s3.shotIndexInBurst, 3);
    shipState = { lastAttackAt: s3.nextLastAttackAt, burstShotsRemaining: s3.nextBurstShotsRemaining, burstReloadUntil: s3.nextBurstReloadUntil };

    const s4 = evaluateShipBurstFireTick({ nowMs: 1420, shipState, profile: interceptorProfile });
    assert.equal(s4.canFireNow, true);
    assert.equal(s4.shotIndexInBurst, 4);
    assert.equal(s4.completedBurst, true);
    assert.equal(s4.nextBurstShotsRemaining, 0);
    assert.equal(s4.nextBurstReloadUntil, 1420 + 1200);
    shipState = { lastAttackAt: s4.nextLastAttackAt, burstShotsRemaining: s4.nextBurstShotsRemaining, burstReloadUntil: s4.nextBurstReloadUntil };

    // During reload (t = 2000 < 2620) -> must NOT fire
    const reloading = evaluateShipBurstFireTick({ nowMs: 2000, shipState, profile: interceptorProfile });
    assert.equal(reloading.canFireNow, false);

    // Reload complete (t = 2620) -> new burst starts cleanly at shot 1
    const nextBurstS1 = evaluateShipBurstFireTick({ nowMs: 2620, shipState, profile: interceptorProfile });
    assert.equal(nextBurstS1.canFireNow, true);
    assert.equal(nextBurstS1.shotIndexInBurst, 1);
    assert.equal(nextBurstS1.nextBurstShotsRemaining, 3);

    // Cryo/slowdown multiplier (0.5x speed) doubles interval & reload smoothly
    const slowS1 = evaluateShipBurstFireTick({
      nowMs: 5000,
      shipState: { lastAttackAt: 0, burstShotsRemaining: undefined, burstReloadUntil: 0 },
      profile: { shotsPerBurst: 2, reloadTimeMs: 1000, shotIntervalMs: 150 },
      speedMultiplier: 0.5,
    });
    assert.equal(slowS1.canFireNow, true);
    const slowTooSoon = evaluateShipBurstFireTick({
      nowMs: 5200, // only 200ms elapsed, needs 300ms at 0.5x speed
      shipState: { lastAttackAt: slowS1.nextLastAttackAt, burstShotsRemaining: slowS1.nextBurstShotsRemaining, burstReloadUntil: 0 },
      profile: { shotsPerBurst: 2, reloadTimeMs: 1000, shotIntervalMs: 150 },
      speedMultiplier: 0.5,
    });
    assert.equal(slowTooSoon.canFireNow, false);
    const slowS2 = evaluateShipBurstFireTick({
      nowMs: 5300,
      shipState: { lastAttackAt: slowS1.nextLastAttackAt, burstShotsRemaining: slowS1.nextBurstShotsRemaining, burstReloadUntil: 0 },
      profile: { shotsPerBurst: 2, reloadTimeMs: 1000, shotIntervalMs: 150 },
      speedMultiplier: 0.5,
    });
    assert.equal(slowS2.canFireNow, true);
    assert.equal(slowS2.completedBurst, true);
    assert.equal(slowS2.nextBurstReloadUntil, 5300 + 2000);

    // 3. Resilient active visual shot pool: dense ship-vs-ship & ship-vs-defense battles NEVER drop in-flight shots
    const pool = new Map<string, ActiveVisualShotPoolEntry<CombatEventFXLike>>();
    const seen = new Map<string, number>();

    const batch1: CombatEventFXLike[] = Array.from({ length: 450 }, (_, idx) => ({
      id: `fx-ship-vs-def-${idx + 1}`,
      type: idx % 3 === 0 ? 'defense_turret' : idx % 3 === 1 ? 'laser' : 'plasma',
      fromX: 1000 + (idx % 30) * 10,
      fromY: 2000 + Math.floor(idx / 30) * 10,
      toX: 1400,
      toY: 2200,
      color: idx % 3 === 0 ? '#38bdf8' : '#f43f5e',
      timestamp: 900_000, // deliberately skewed server clock vs client clock
    }));

    syncActiveVisualShotPool({
      pool,
      seenTimestamps: seen,
      incomingEvents: batch1,
      nowClientMs: 10_000,
    });
    assert.equal(pool.size, 450);

    // Simulate periodic world:tick snapshot replacing incomingEvents with an empty array 200ms later:
    // all 450 in-flight shots MUST remain visible in the pool!
    syncActiveVisualShotPool({
      pool,
      seenTimestamps: seen,
      incomingEvents: [],
      nowClientMs: 10_200,
    });
    assert.equal(pool.size, 450);

    // Re-delivering duplicate IDs must not duplicate entries or reset clientStartMs
    syncActiveVisualShotPool({
      pool,
      seenTimestamps: seen,
      incomingEvents: batch1.slice(0, 50),
      nowClientMs: 10_300,
    });
    assert.equal(pool.size, 450);
    assert.equal(pool.get('fx-ship-vs-def-1')?.clientStartMs, 10_000);

    // Adding a second massive wave of 400 shots at t = 10_400 keeps all 850 active shots visible simultaneously
    const batch2: CombatEventFXLike[] = Array.from({ length: 400 }, (_, idx) => ({
      id: `fx-wave2-${idx + 1}`,
      type: 'missile',
      fromX: 1500,
      fromY: 2200,
      toX: 1100,
      toY: 2050,
      color: '#a855f7',
      timestamp: 900_400,
    }));
    syncActiveVisualShotPool({
      pool,
      seenTimestamps: seen,
      incomingEvents: batch2,
      nowClientMs: 10_400,
    });
    assert.equal(pool.size, 850);

    // At t = 10_900 (> 780ms after wave 1, < 780ms after wave 2), wave 1 expires cleanly while wave 2 stays intact
    syncActiveVisualShotPool({
      pool,
      seenTimestamps: seen,
      incomingEvents: [],
      nowClientMs: 10_900,
    });
    assert.equal(pool.size, 400);
    assert.equal(pool.has('fx-ship-vs-def-1'), false);
    assert.equal(pool.has('fx-wave2-1'), true);

    // 4. Distance-scaled shot visibility metrics (for checkbox visibleAtAnyDistance)
    const farLaser = computeDistanceScaledShotVisualMetrics(MIN_ZOOM, 'laser');
    const midLaser = computeDistanceScaledShotVisualMetrics(0.12, 'laser');
    const nearLaser = computeDistanceScaledShotVisualMetrics(0.45, 'laser');
    const closeLaser = computeDistanceScaledShotVisualMetrics(0.85, 'laser');
    const farHeavy = computeDistanceScaledShotVisualMetrics(MIN_ZOOM, 'titanus_green_plasma');

    // Perceptible even at maximum cosmic distance (MIN_ZOOM = 0.008)
    assert.ok(farLaser.screenLineWidthPx >= 1.2);
    assert.ok(farLaser.screenHeadRadiusPx >= 1.3);
    assert.ok(farLaser.screenTracerLenPx >= 6.0);
    assert.ok(farLaser.alpha >= 0.75);

    // Strictly scales proportionally with distance ("claramente según la distancia")
    assert.ok(farLaser.screenLineWidthPx < midLaser.screenLineWidthPx);
    assert.ok(midLaser.screenLineWidthPx < nearLaser.screenLineWidthPx);
    assert.ok(farLaser.screenTracerLenPx < midLaser.screenTracerLenPx);
    assert.ok(midLaser.screenTracerLenPx < nearLaser.screenTracerLenPx);
    assert.ok(farLaser.screenImpactRadiusPx < midLaser.screenImpactRadiusPx);
    assert.ok(midLaser.screenImpactRadiusPx < nearLaser.screenImpactRadiusPx);
    assert.ok(farHeavy.screenLineWidthPx > farLaser.screenLineWidthPx);

    // Smooth mid-range overlay transition between 0.30 and 0.55, zero above 0.55
    assert.ok(nearLaser.midRangeOverlayBlend > 0 && nearLaser.midRangeOverlayBlend < 0.65);
    assert.equal(closeLaser.midRangeOverlayBlend, 0);

    // 5. Encrypted Admin Vault persistence (including visibleAtAnyDistance checkbox)
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'admin-rafagas-disparos-test-'));
    try {
      const auth = setupOrAuthenticateSingleAdmin({
        dataDir: tmpDir,
        username: 'admin',
        password: 'TestAdminPassword123!',
      });
      assert.equal(auth.authenticated, true);

      const configWithAnyDist = normalizeAdminRafagasDisparosConfig({
        ...customConfig,
        visibleAtAnyDistance: true,
      });
      const updateRes = updateAdminBlockchainDashboardConfig({
        dataDir: tmpDir,
        sessionToken: auth.sessionToken!,
        rafagasDisparos: configWithAnyDist,
      });
      assert.equal(updateRes.ok, true);
      assert.equal(updateRes.config.rafagasDisparos?.visibleAtAnyDistance, true);
      assert.deepEqual(updateRes.config.rafagasDisparos, configWithAnyDist);
      assert.deepEqual(getGlobalAdminRafagasDisparosConfig(), configWithAnyDist);

      // Unchecking visibleAtAnyDistance persists cleanly back to false without losing ship burst values
      const uncheckRes = updateAdminBlockchainDashboardConfig({
        dataDir: tmpDir,
        sessionToken: auth.sessionToken!,
        rafagasDisparos: { visibleAtAnyDistance: false },
      });
      assert.equal(uncheckRes.ok, true);
      assert.equal(uncheckRes.config.rafagasDisparos?.visibleAtAnyDistance, false);
      assert.equal(uncheckRes.config.rafagasDisparos?.enabled, true);
      assert.equal(uncheckRes.config.rafagasDisparos?.ships.interceptor.shotsPerBurst, 4);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  } finally {
    setGlobalAdminRafagasDisparosConfig(defaults);
  }
});

test('Configuración HTTPS (disabled by default): WebSocket + HTTPS + Nginx tuning, real-time non-blocking memory pruning, Nginx generator, and Admin Vault persistence', () => {
  const defaults = createDefaultAdminHttpsNginxConfig();
  try {
    // 1. Disabled by default so existing behavior stays untouched until Admin enables it
    assert.equal(DEFAULT_HTTPS_CONFIG_ENABLED, false);
    assert.equal(defaults.enabled, false);
    assert.equal(defaults.internalPort, 3000);
    assert.equal(defaults.wsKeepaliveIntervalSec, 12);
    assert.equal(defaults.wsBackpressureThresholdKb, 160);
    assert.equal(defaults.fullSyncIntervalSec, 45);
    assert.equal(defaults.autoMemoryCleanupEnabled, true);
    assert.equal(defaults.memoryCleanupIntervalSec, 5);
    assert.equal(defaults.nginxAntiBufferingEnabled, true);
    assert.equal(defaults.deferDiskFlushDuringCombat, true);

    const freshWorld = createInitialGalaxyWorld();
    assert.equal(freshWorld.httpsConfig?.enabled, false);

    // 2. Normalization clamps extreme values and sanitizes domain
    const normalized = normalizeAdminHttpsNginxConfig({
      enabled: true,
      domain: 'https://MiJuego.Ejemplo.com/ruta?x=1',
      internalPort: 99999,
      wsKeepaliveIntervalSec: 1,
      wsBackpressureThresholdKb: 10,
      fullSyncIntervalSec: 500,
      memoryCleanupIntervalSec: 1,
      autoMemoryCleanupEnabled: true,
      nginxAntiBufferingEnabled: true,
      deferDiskFlushDuringCombat: true,
    });
    assert.equal(normalized.enabled, true);
    assert.equal(normalized.domain, 'mijuego.ejemplo.com');
    assert.equal(normalized.internalPort, 65535);
    assert.equal(normalized.wsKeepaliveIntervalSec, 5);
    assert.equal(normalized.wsBackpressureThresholdKb, 64);
    assert.equal(normalized.fullSyncIntervalSec, 120);
    assert.equal(normalized.memoryCleanupIntervalSec, 2);

    // 3. Runtime tuning: off preserves standard behavior; on optimizes WSS + Nginx + disk flush + memory cleanup
    const offTuning = computeHttpsNginxRuntimeTuning({ enabled: false });
    assert.equal(offTuning.active, false);
    assert.equal(offTuning.fullSyncIntervalTicks, 300);
    assert.equal(offTuning.wsBackpressureBytes, 512 * 1024);
    assert.equal(offTuning.memoryCleanupIntervalMs, 0);
    assert.equal(offTuning.clientStallFallbackMs, 1400);
    assert.equal(offTuning.httpKeepAliveTimeoutMs, 5_000);

    const onTuning = computeHttpsNginxRuntimeTuning({ enabled: true });
    assert.equal(onTuning.active, true);
    assert.equal(onTuning.fullSyncIntervalTicks, 45 * 30);
    assert.equal(onTuning.wsBackpressureBytes, 160 * 1024);
    assert.equal(onTuning.wsHeartbeatMs, 12_000);
    assert.equal(onTuning.memoryCleanupIntervalMs, 5_000);
    assert.equal(onTuning.diskFlushDelayMs, 10_000);
    assert.equal(onTuning.diskFlushMaxDeferMs, 25_000);
    assert.equal(onTuning.clientStallFallbackMs, 2200);
    assert.equal(onTuning.httpKeepAliveTimeoutMs, 65_000);
    assert.equal(onTuning.httpHeadersTimeoutMs, 66_000);

    // 4. Non-blocking real-time memory cleanup helpers prune stale entries while preserving active gameplay entities & in-flight shots
    const shipCache = new Map<string, { x: number }>([
      ['ship-alive-1', { x: 100 }],
      ['ship-alive-2', { x: 200 }],
      ['ship-dead-1', { x: 300 }],
      ['ship-dead-2', { x: 400 }],
    ]);
    const freedShips = pruneStaleMapEntriesByActiveIds(
      shipCache,
      new Set(['ship-alive-1', 'ship-alive-2'])
    );
    assert.equal(freedShips, 2);
    assert.equal(shipCache.size, 2);
    assert.equal(shipCache.has('ship-alive-1'), true);
    assert.equal(shipCache.has('ship-dead-1'), false);

    const fxTimestamps = new Map<string, number>([
      ['fx-fresh', 9_500],
      ['fx-expired-unprotected', 1_000],
      ['fx-expired-but-in-flight', 1_000],
    ]);
    const freedFx = pruneExpiredTimestampMap(
      fxTimestamps,
      10_000,
      4_000,
      new Set(['fx-expired-but-in-flight'])
    );
    assert.equal(freedFx, 1);
    assert.equal(fxTimestamps.has('fx-fresh'), true);
    assert.equal(fxTimestamps.has('fx-expired-but-in-flight'), true);
    assert.equal(fxTimestamps.has('fx-expired-unprotected'), false);

    // 5. Generated Nginx HTTPS + WebSocket config contains critical anti-lag directives
    const nginxBlock = generateOptimizedNginxHttpsConfig({
      enabled: true,
      domain: 'play.blessgalaxy.com',
      internalPort: 3000,
    });
    assert.ok(nginxBlock.includes('server_name play.blessgalaxy.com;'));
    assert.ok(nginxBlock.includes('server 127.0.0.1:3000'));
    assert.ok(nginxBlock.includes('keepalive 64;'));
    assert.ok(nginxBlock.includes('location /ws'));
    assert.ok(nginxBlock.includes('proxy_set_header Upgrade $http_upgrade;'));
    assert.ok(nginxBlock.includes('proxy_buffering off;'));
    assert.ok(nginxBlock.includes('proxy_set_header X-Nginx-Proxy true;'));
    assert.ok(nginxBlock.includes('ssl_buffer_size     4k;'));
    assert.ok(nginxBlock.includes('TLSv1.2 TLSv1.3;'));

    // 6. Encrypted Admin Vault persistence
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'admin-https-config-test-'));
    try {
      const auth = setupOrAuthenticateSingleAdmin({
        dataDir: tmpDir,
        username: 'admin',
        password: 'TestAdminPassword123!',
      });
      assert.equal(auth.authenticated, true);

      const customHttps = normalizeAdminHttpsNginxConfig({
        enabled: true,
        domain: 'arena.example.com',
        internalPort: 3000,
        wsKeepaliveIntervalSec: 10,
        memoryCleanupIntervalSec: 4,
      });
      const updateRes = updateAdminBlockchainDashboardConfig({
        dataDir: tmpDir,
        sessionToken: auth.sessionToken!,
        httpsConfig: customHttps,
      });
      assert.equal(updateRes.ok, true);
      assert.equal(updateRes.config.httpsConfig?.enabled, true);
      assert.equal(updateRes.config.httpsConfig?.domain, 'arena.example.com');
      assert.equal(updateRes.config.httpsConfig?.wsKeepaliveIntervalSec, 10);
      assert.deepEqual(getGlobalAdminHttpsNginxConfig(), customHttps);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  } finally {
    setGlobalAdminHttpsNginxConfig(defaults);
  }
});

test('HTTPS/Nginx Reverse-Proxy Anti-Bufferbloat: end-to-end ws:ack flow control prevents multi-minute PC desync, avoids snapshot congestion spirals, prioritizes player orders, calibrates server clock offset, and detects stale frames', () => {
  // 1. Even when Node->Nginx loopback wsBufferedAmount === 0, unacked window allows healthy HTTPS internet RTT
  //    (REALTIME_MAX_UNACKED_FRAMES = 18) and stops bufferbloat cleanly on the next frame
  let flow = createClientRealtimeSyncFlowState(10_000);
  for (let i = 1; i <= REALTIME_MAX_UNACKED_FRAMES; i++) {
    const res = evaluateClientRealtimeDispatch({
      flow,
      currentTick: 100 + i * 2,
      payloadBytes: 8_000,
      wsBufferedAmount: 0, // Local Nginx loopback reports 0 buffered bytes!
      wsBackpressureLimit: 384 * 1024,
      wsRecoveryLimit: 128 * 1024,
      nowMs: 10_000 + i * 66,
    });
    assert.equal(res.decision, 'send_delta');
    flow = res.nextFlow;
  }

  // Next frame MUST be skipped (not stuffed into Nginx buffer) and flagged for lightweight live resync
  const congested = evaluateClientRealtimeDispatch({
    flow,
    currentTick: 100 + (REALTIME_MAX_UNACKED_FRAMES + 1) * 2,
    payloadBytes: 8_000,
    wsBufferedAmount: 0,
    wsBackpressureLimit: 384 * 1024,
    wsRecoveryLimit: 128 * 1024,
    nowMs: 11_300,
  });
  assert.equal(congested.decision, 'skip_congested');
  assert.equal(congested.nextFlow.needsLiveResync, true);
  assert.equal(congested.nextFlow.totalSkippedForBackpressure, 1);

  // Player priority action (e.g. fleet_order click) MUST still be delivered immediately if socket is not saturated
  const priorityOrder = evaluateClientRealtimeDispatch({
    flow: congested.nextFlow,
    currentTick: 100 + (REALTIME_MAX_UNACKED_FRAMES + 2) * 2,
    payloadBytes: 2_400,
    wsBufferedAmount: 0,
    wsBackpressureLimit: 384 * 1024,
    wsRecoveryLimit: 128 * 1024,
    nowMs: 11_320,
    isPriorityAction: true,
  });
  assert.equal(priorityOrder.decision, 'send_delta');

  // 2. As soon as the player's browser sends ws:ack for the latest sent tick, the server sends a lightweight catch-up
  //    delta and resets unackedBytes = 0 so the very next delta NEVER falsely trips congestion again!
  const ackedFlow = recordClientRealtimeAck(
    congested.nextFlow,
    congested.nextFlow.lastSentTick,
    11_500
  );
  assert.equal(ackedFlow.unackedFrames, 0);
  assert.equal(ackedFlow.unackedBytes, 0);
  assert.equal(ackedFlow.needsLiveResync, true);

  const catchup = evaluateClientRealtimeDispatch({
    flow: ackedFlow,
    currentTick: 250,
    payloadBytes: 420_000,
    wsBufferedAmount: 0,
    wsBackpressureLimit: 384 * 1024,
    wsRecoveryLimit: 128 * 1024,
    nowMs: 11_566,
  });
  assert.equal(catchup.decision, 'send_full_resync');
  assert.equal(catchup.nextFlow.needsLiveResync, false);
  assert.equal(catchup.nextFlow.unackedBytes, 0);
  assert.equal(catchup.nextFlow.unackedFrames, 1);
  assert.equal(catchup.nextFlow.lastSentTick, 250);

  // Immediately following delta tick MUST proceed smoothly (no death spiral!)
  const afterCatchup = evaluateClientRealtimeDispatch({
    flow: catchup.nextFlow,
    currentTick: 252,
    payloadBytes: 6_000,
    wsBufferedAmount: 0,
    wsBackpressureLimit: 384 * 1024,
    wsRecoveryLimit: 128 * 1024,
    nowMs: 11_632,
  });
  assert.equal(afterCatchup.decision, 'send_delta');

  // 3. NTP clock offset calibration & stale-frame detection (handles different PC clocks cleanly!)
  let clock = createClientClockDriftState();
  // Suppose client PC clock is 5000ms behind server clock, RTT = 60ms
  clock = updateClientClockOffsetFromPong(clock, 100_000, 105_030, 100_060);
  assert.equal(clock.calibrated, true);
  assert.equal(clock.rttMs, 60);
  assert.equal(clock.offsetMs, 5000);

  // Live packet arriving with 50ms latency is NOT stale
  const liveEval = evaluateIncomingFrameRealTimeLag(clock, 105_150, 100_200);
  assert.equal(liveEval.isStale, false);
  assert.equal(liveEval.dropStaleCombatFx, false);
  assert.ok(liveEval.lagMs <= 100);

  // Delayed packet that sat in an HTTPS proxy buffer for 3500ms IS detected as stale & drops stale combat FX
  const staleEval = evaluateIncomingFrameRealTimeLag(
    clock,
    105_200 - 3500,
    100_200
  );
  assert.ok(staleEval.lagMs >= REALTIME_CLIENT_STALE_FRAME_LAG_MS);
  assert.equal(staleEval.isStale, true);
  assert.equal(staleEval.dropStaleCombatFx, true);

  // 4. Authoritative WS full snapshot recovers cleanly even if server tick counter reset after restart
  const coord = {
    lastTickCount: 50_000,
    lastServerTime: 1_000_000,
    lastZoneId: 1,
    wsConnected: true,
    lastWsPacketAtMs: 1_000_000,
  };
  const resetSnap = evaluateCoordinatedWorldUpdate({
    coordinator: coord,
    source: 'ws',
    incomingTickCount: 42,
    incomingServerTime: 1_005_000,
    incomingZoneId: 1,
    activeZoneId: 1,
    nowMs: 1_005_000,
    isAuthoritativeFullSnapshot: true,
  });
  assert.equal(resetSnap.accepted, true);
  assert.equal(resetSnap.nextCoordinator.lastTickCount, 42);
});

test('Admin Modo Guerra del Juego (disabled by default): opens isolated 7,000 u battle room with luminous power, enforces 2,000 u navigation limit, supports up to 3v3 clan allies at 700 u, caps outside zoom at 0.14x, and persists in Admin Vault', () => {
  // 1. Default state is disabled
  assert.equal(DEFAULT_ADMIN_WAR_MODE_ENABLED, false);
  assert.equal(WAR_MODE_ATTACKER_SPAWN_DISTANCE, 7000);
  assert.equal(WAR_MODE_ALLY_SPAWN_DISTANCE, 700);
  assert.equal(WAR_MODE_ARENA_NAVIGATION_MARGIN, 2000);
  assert.equal(WAR_MODE_MAX_PLAYERS_PER_SIDE, 3);
  assert.equal(WAR_MODE_OUTSIDE_BATTLE_MAX_ZOOM, 0.14);
  assert.equal(WAR_MODE_LUMINOUS_POWER_DURATION_MS, 6500);

  const defCfg = createDefaultAdminWarModeConfig(10_000);
  assert.equal(defCfg.enabled, false);

  const activeCfg = normalizeAdminWarModeConfig({ enabled: true, updatedAt: 20_000 });
  assert.equal(activeCfg.enabled, true);
  setGlobalAdminWarModeConfig(activeCfg);
  assert.equal(getGlobalAdminWarModeConfig().enabled, true);

  // 2. Attacker spawns at 7,000 u from defender base
  const defenderPos = { x: 50_000, y: 50_000 };
  const attackerHomePos = { x: 20_000, y: 50_000 };
  const attackerSpawn = computeWarModeAttackerAnchorPosition({
    defenderBaseX: defenderPos.x,
    defenderBaseY: defenderPos.y,
    attackerOriginalX: attackerHomePos.x,
    attackerOriginalY: attackerHomePos.y,
    zoneId: 1,
  });
  const distAttackerToDefender = Math.hypot(
    attackerSpawn.x - defenderPos.x,
    attackerSpawn.y - defenderPos.y
  );
  assert.ok(
    Math.abs(distAttackerToDefender - WAR_MODE_ATTACKER_SPAWN_DISTANCE) <= 2,
    `Expected ~7000 u distance, got ${distAttackerToDefender}`
  );

  // 3. Clan allies spawn at 700 u beside their ally leader (slot 1 and slot 2 for up to 3 vs 3)
  const ally1Pos = computeWarModeAllySpawnPosition({
    leaderX: attackerSpawn.x,
    leaderY: attackerSpawn.y,
    enemyLeaderX: defenderPos.x,
    enemyLeaderY: defenderPos.y,
    allySlotIndex: 1,
    zoneId: 1,
  });
  const ally2Pos = computeWarModeAllySpawnPosition({
    leaderX: attackerSpawn.x,
    leaderY: attackerSpawn.y,
    enemyLeaderX: defenderPos.x,
    enemyLeaderY: defenderPos.y,
    allySlotIndex: 2,
    zoneId: 1,
  });
  assert.ok(
    Math.abs(Math.hypot(ally1Pos.x - attackerSpawn.x, ally1Pos.y - attackerSpawn.y) - 700) <= 2
  );
  assert.ok(
    Math.abs(Math.hypot(ally2Pos.x - attackerSpawn.x, ally2Pos.y - attackerSpawn.y) - 700) <= 2
  );
  assert.ok(Math.hypot(ally1Pos.x - ally2Pos.x, ally1Pos.y - ally2Pos.y) >= 1200);

  // 4. 2,000 u navigation limit around the battle scenario between the bases
  const arenaBounds = computeWarModeBattleArenaBounds(
    [defenderPos, attackerSpawn],
    WAR_MODE_ARENA_NAVIGATION_MARGIN
  );
  assert.equal(arenaBounds.minX, Math.min(defenderPos.x, attackerSpawn.x) - 2000);
  assert.equal(arenaBounds.maxX, Math.max(defenderPos.x, attackerSpawn.x) + 2000);
  assert.equal(arenaBounds.minY, Math.min(defenderPos.y, attackerSpawn.y) - 2000);
  assert.equal(arenaBounds.maxY, Math.max(defenderPos.y, attackerSpawn.y) + 2000);

  const clampedOutside = clampPointToWarModeBattleArena(
    arenaBounds.maxX + 4500,
    arenaBounds.minY - 3200,
    arenaBounds
  );
  assert.equal(clampedOutside.x, arenaBounds.maxX);
  assert.equal(clampedOutside.y, arenaBounds.minY);

  // 5. Up to 3 vs 3 clan ally join offers & vitality evaluation while base, ship, or defense lives
  const mockRoom: WarModeBattleRoom = {
    id: 'war-room-1',
    zoneId: 1,
    createdAt: 100_000,
    status: 'active',
    attackerLeaderId: 'p-att-1',
    attackerLeaderUsername: 'AtacanteAlfa',
    defenderLeaderId: 'p-def-1',
    defenderLeaderUsername: 'DefensorBeta',
    arenaBounds,
    participants: [
      {
        playerId: 'p-att-1',
        username: 'AtacanteAlfa',
        side: 'attackers',
        isLeader: true,
        clanId: 'clan-red',
        baseId: 'base-att-1',
        savedHomeX: attackerHomePos.x,
        savedHomeY: attackerHomePos.y,
        savedCrystalOffsetX: 300,
        savedCrystalOffsetY: 0,
        battleBaseX: attackerSpawn.x,
        battleBaseY: attackerSpawn.y,
        joinedAt: 100_000,
        luminousPowerUntil: 100_000 + WAR_MODE_LUMINOUS_POWER_DURATION_MS,
        withdrawn: false,
      },
      {
        playerId: 'p-def-1',
        username: 'DefensorBeta',
        side: 'defenders',
        isLeader: true,
        clanId: 'clan-blue',
        baseId: 'base-def-1',
        savedHomeX: defenderPos.x,
        savedHomeY: defenderPos.y,
        savedCrystalOffsetX: -300,
        savedCrystalOffsetY: 0,
        battleBaseX: defenderPos.x,
        battleBaseY: defenderPos.y,
        joinedAt: 100_000,
        luminousPowerUntil: 0,
        withdrawn: false,
      },
    ],
  };

  assert.equal(findPlayerActiveWarModeBattleRoom('p-att-1', [mockRoom])?.id, 'war-room-1');
  assert.equal(findPlayerActiveWarModeBattleRoom('p-spectator', [mockRoom]), null);

  // Clan ally of defender sees the joinable battle offer (1/3 on defenders side)
  const offersForDefAlly = findJoinableWarModeBattlesForClanAlly({
    playerId: 'p-def-ally-1',
    clans: [
      {
        id: 'clan-blue',
        name: 'Guardianes Azules',
        zoneId: 1,
        ownerId: 'p-def-1',
        ownerName: 'DefensorBeta',
        memberIds: ['p-def-1', 'p-def-ally-1', 'p-def-ally-2'],
        memberRestoreAuthorizations: {},
        pendingJoinRequestPlayerIds: [],
        pendingInvitePlayerIds: [],
        createdAt: 50_000,
        updatedAt: 50_000,
      },
    ],
    activeBattleRooms: [mockRoom],
  });
  assert.equal(offersForDefAlly.length, 1);
  assert.equal(offersForDefAlly[0].battleId, 'war-room-1');
  assert.equal(offersForDefAlly[0].allySide, 'defenders');
  assert.equal(offersForDefAlly[0].currentAlliesOnSide, 1);
  assert.equal(offersForDefAlly[0].maxPerSide, 3);

  // Vitality: even if a base is destroyed, if the participant still has 1 living ship or 1 living defense, they are still alive in the battle
  const vitalityWithShipOnly = evaluateWarModeParticipantVitality({
    playerId: 'p-def-1',
    baseId: 'base-def-1',
    bases: [{ id: 'base-def-1', ownerId: 'p-def-1', isDestroyed: true, energy: 0, defenses: [] }],
    ships: [{ ownerId: 'p-def-1', energy: 120 }],
  });
  assert.equal(vitalityWithShipOnly.hasAliveBase, false);
  assert.equal(vitalityWithShipOnly.hasAliveShip, true);
  assert.equal(vitalityWithShipOnly.isStillAliveInBattle, true);

  const vitalityEliminated = evaluateWarModeParticipantVitality({
    playerId: 'p-def-1',
    baseId: 'base-def-1',
    bases: [{ id: 'base-def-1', ownerId: 'p-def-1', isDestroyed: true, energy: 0, defenses: [] }],
    ships: [{ ownerId: 'p-def-1', energy: 0 }],
  });
  assert.equal(vitalityEliminated.isStillAliveInBattle, false);

  // 6. Outside battle max zoom is 0.14x when Modo Guerra is active (outside own base area),
  //    1.00x when viewing within 2,000 u around own base while outside battle,
  //    and 1.00x when inside a battle or when Modo Guerra is disabled
  assert.equal(WAR_MODE_HOME_BASE_FULL_ZOOM_RADIUS, 2000);
  assert.equal(
    isCameraWithinPlayerHomeBaseZoomArea({
      cameraX: 10_000,
      cameraY: 11_800,
      ownBaseX: 10_000,
      ownBaseY: 10_000,
    }),
    true
  );
  assert.equal(
    isCameraWithinPlayerHomeBaseZoomArea({
      cameraX: 10_000,
      cameraY: 12_100,
      ownBaseX: 10_000,
      ownBaseY: 10_000,
    }),
    false
  );
  assert.equal(
    getEffectivePlayerMaxZoom({
      warModeConfig: { enabled: true, updatedAt: 1000 },
      isPlayerInActiveBattle: false,
      cameraX: 10_500,
      cameraY: 11_200,
      ownBaseX: 10_000,
      ownBaseY: 10_000,
    }),
    MAX_ZOOM
  );
  assert.equal(
    getEffectivePlayerMaxZoom({
      warModeConfig: { enabled: true, updatedAt: 1000 },
      isPlayerInActiveBattle: false,
      cameraX: 15_000,
      cameraY: 10_000,
      ownBaseX: 10_000,
      ownBaseY: 10_000,
    }),
    0.14
  );
  assert.equal(
    getEffectivePlayerMaxZoom({
      warModeConfig: { enabled: true, updatedAt: 1000 },
      isPlayerInActiveBattle: false,
    }),
    0.14
  );
  assert.equal(
    getEffectivePlayerMaxZoom({
      warModeConfig: { enabled: true, updatedAt: 1000 },
      isPlayerInActiveBattle: true,
    }),
    MAX_ZOOM
  );
  assert.equal(
    getEffectivePlayerMaxZoom({
      warModeConfig: { enabled: false, updatedAt: 1000 },
      isPlayerInActiveBattle: false,
    }),
    MAX_ZOOM
  );

  // Inside battle room, min zoom lets the player zoom out only to perceive the full battle arena (not the entire galaxy map)
  const battleMinZoom = getEffectivePlayerMinZoom({
    warModeConfig: { enabled: true, updatedAt: 1000 },
    activeBattleRoom: mockRoom,
    viewportWidth: 1280,
    viewportHeight: 720,
  });
  assert.ok(battleMinZoom >= 0.045 && battleMinZoom <= 0.22);
  assert.equal(
    getEffectivePlayerMinZoom({
      warModeConfig: { enabled: true, updatedAt: 1000 },
      activeBattleRoom: null,
    }),
    0.008
  );

  // 7. Outside-battle ship perimeter clamping (default 2,000 u, editable by Admin)
  assert.equal(WAR_MODE_OUTSIDE_BATTLE_SHIP_PERIMETER_RADIUS, 2000);
  const insidePerim = clampPointToPlayerHomeBasePerimeter({
    x: 11_200,
    y: 10_000,
    baseX: 10_000,
    baseY: 10_000,
    maxRadiusU: 2000,
  });
  assert.equal(insidePerim.wasClamped, false);
  assert.equal(insidePerim.x, 11_200);
  assert.equal(insidePerim.y, 10_000);

  const outsidePerim = clampPointToPlayerHomeBasePerimeter({
    x: 15_000,
    y: 10_000,
    baseX: 10_000,
    baseY: 10_000,
    maxRadiusU: 2000,
  });
  assert.equal(outsidePerim.wasClamped, true);
  assert.equal(outsidePerim.x, 12_000);
  assert.equal(outsidePerim.y, 10_000);

  // 8. Atomic Plasma maximum dome radius in Battle Room is 5,000 u (editable by Admin) vs 15,000 u outside
  assert.equal(WAR_MODE_BATTLE_ATOMIC_PLASMA_MAX_RADIUS, 5000);
  assert.equal(
    getEffectiveAtomicPlasmaMaxDomeRadius({
      warModeConfig: { enabled: true },
      isShooterInBattleRoom: true,
    }),
    5000
  );
  assert.equal(
    getEffectiveAtomicPlasmaMaxDomeRadius({
      warModeConfig: { enabled: true, battleAtomicPlasmaMaxRadiusU: 6500 },
      isShooterInBattleRoom: true,
    }),
    6500
  );
  assert.equal(
    getEffectiveAtomicPlasmaMaxDomeRadius({
      warModeConfig: { enabled: true },
      isShooterInBattleRoom: false,
    }),
    15_000
  );
  assert.equal(
    getEffectiveAtomicPlasmaMaxDomeRadius({
      warModeConfig: { enabled: false },
      isShooterInBattleRoom: true,
    }),
    15_000
  );

  // 8b. When Titanus appears in Modo Guerra, all players can move across the map and zoom up to 0.80x
  assert.equal(WAR_MODE_TITANUS_ACTIVE_MAX_ZOOM, 0.8);
  assert.equal(
    getEffectivePlayerMaxZoom({
      warModeConfig: { enabled: true },
      isPlayerInActiveBattle: false,
      isTitanusActive: true,
      cameraX: 30_000,
      cameraY: 30_000,
      ownBaseX: 10_000,
      ownBaseY: 10_000,
    }),
    0.8
  );
  assert.equal(
    shouldEnforceWarModeOutsideBattleShipPerimeter({
      warModeConfig: { enabled: true },
      isPlayerInActiveBattle: false,
      isTitanusActiveInZone: false,
    }),
    true
  );
  assert.equal(
    shouldEnforceWarModeOutsideBattleShipPerimeter({
      warModeConfig: { enabled: true },
      isPlayerInActiveBattle: false,
      isTitanusActiveInZone: true,
    }),
    false
  );

  // 8c. Battle Room withdrawal Block payment distribution (leader gives more to primary opponent; ally splits equally)
  assert.equal(WAR_MODE_DEFAULT_LEADER_WITHDRAW_COST_BLOCKS, 500);
  assert.equal(WAR_MODE_DEFAULT_ALLY_WITHDRAW_COST_BLOCKS, 250);
  const leaderDist = calculateWarModeWithdrawBlockDistribution({
    totalBlocks: 600,
    isLeaderWithdrawal: true,
    opposingParticipants: [
      { playerId: 'def-leader', isLeader: true },
      { playerId: 'def-ally-1', isLeader: false },
      { playerId: 'def-ally-2', isLeader: false },
    ],
  });
  assert.equal(leaderDist.totalDistributedBlocks, 600);
  assert.equal(leaderDist.payouts['def-leader'], 300);
  assert.equal(leaderDist.payouts['def-ally-1'], 150);
  assert.equal(leaderDist.payouts['def-ally-2'], 150);
  assert.ok(leaderDist.payouts['def-leader'] > leaderDist.payouts['def-ally-1']);

  const allyDist = calculateWarModeWithdrawBlockDistribution({
    totalBlocks: 300,
    isLeaderWithdrawal: false,
    opposingParticipants: [
      { playerId: 'def-leader', isLeader: true },
      { playerId: 'def-ally-1', isLeader: false },
      { playerId: 'def-ally-2', isLeader: false },
    ],
  });
  assert.equal(allyDist.totalDistributedBlocks, 300);
  assert.equal(allyDist.payouts['def-leader'], 100);
  assert.equal(allyDist.payouts['def-ally-1'], 100);
  assert.equal(allyDist.payouts['def-ally-2'], 100);

  // 9. Admin Vault persistence for warModeConfig including all editable Battle Mode parameters
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'war-mode-vault-test-'));
  try {
    initOrLoadInvisibleBlessingWallet(tmpDir);
    assert.equal(getPublicActiveBlockchainConfig(tmpDir).warModeConfig.enabled, false);
    const auth = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      username: 'admin',
      password: 'TestAdminPassword123!',
    });
    assert.equal(auth.authenticated, true);
    const updated = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: auth.sessionToken!,
      warModeConfig: {
        enabled: true,
        attackerSpawnDistanceU: 8500,
        allySpawnDistanceU: 900,
        arenaNavigationMarginU: 2800,
        outsideBattleShipPerimeterRadiusU: 2400,
        battleAtomicPlasmaMaxRadiusU: 4500,
        homeBaseZoomRadiusU: 2200,
        maxPlayersPerSide: 4,
        outsideBattleMaxZoom: 0.16,
        titanusActiveMaxZoom: 0.85,
        leaderWithdrawCostBlocks: 750,
        allyWithdrawCostBlocks: 300,
      },
    });
    assert.equal(updated.ok, true);
    assert.equal(updated.config?.warModeConfig?.enabled, true);
    assert.equal(updated.config?.warModeConfig?.attackerSpawnDistanceU, 8500);
    assert.equal(updated.config?.warModeConfig?.allySpawnDistanceU, 900);
    assert.equal(updated.config?.warModeConfig?.arenaNavigationMarginU, 2800);
    assert.equal(updated.config?.warModeConfig?.outsideBattleShipPerimeterRadiusU, 2400);
    assert.equal(updated.config?.warModeConfig?.battleAtomicPlasmaMaxRadiusU, 4500);
    assert.equal(updated.config?.warModeConfig?.homeBaseZoomRadiusU, 2200);
    assert.equal(updated.config?.warModeConfig?.maxPlayersPerSide, 4);
    assert.equal(updated.config?.warModeConfig?.outsideBattleMaxZoom, 0.16);
    assert.equal(updated.config?.warModeConfig?.titanusActiveMaxZoom, 0.85);
    assert.equal(updated.config?.warModeConfig?.leaderWithdrawCostBlocks, 750);
    assert.equal(updated.config?.warModeConfig?.allyWithdrawCostBlocks, 300);
    const pubWarCfg = getPublicActiveBlockchainConfig(tmpDir).warModeConfig;
    assert.equal(pubWarCfg.enabled, true);
    assert.equal(pubWarCfg.attackerSpawnDistanceU, 8500);
    assert.equal(pubWarCfg.allySpawnDistanceU, 900);
    assert.equal(pubWarCfg.arenaNavigationMarginU, 2800);
    assert.equal(pubWarCfg.outsideBattleShipPerimeterRadiusU, 2400);
    assert.equal(pubWarCfg.battleAtomicPlasmaMaxRadiusU, 4500);
    assert.equal(pubWarCfg.titanusActiveMaxZoom, 0.85);
    assert.equal(pubWarCfg.leaderWithdrawCostBlocks, 750);
    assert.equal(pubWarCfg.allyWithdrawCostBlocks, 300);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    setGlobalAdminWarModeConfig(createDefaultAdminWarModeConfig());
  }
});

test('War Mode 10s base destruction countdown, -65% ship battle movement, +25% ship attack range, standoff distance, -70% defense Lv1 life / -40% power, Admin unit stats config, and no-PvP outside battle', () => {
  // 1. 10-second base destruction auto-exit countdown in Modo Guerra
  assert.equal(WAR_MODE_VICTORY_COUNTDOWN_DURATION_MS, 10_000);

  // 2. Warships have +25% expanded attack range by default
  const defaults = createDefaultAdminUnitStatsConfig();
  setGlobalAdminUnitStatsConfig(defaults);
  assert.equal(DEFAULT_SHIP_ATTACK_RANGE_BONUS_PERCENT, 25);
  assert.equal(SHIP_CATALOG.interceptor.attackRange, 288); // 230 * 1.25 = 287.5 -> 288
  assert.equal(SHIP_CATALOG.solar_fighter.attackRange, 338); // 270 * 1.25 = 337.5 -> 338
  assert.equal(SHIP_CATALOG.emerald_frigate.attackRange, 375); // 300 * 1.25 = 375
  assert.equal(SHIP_CATALOG.nebula_destroyer.attackRange, 463); // 370 * 1.25 = 462.5 -> 463
  assert.equal(SHIP_CATALOG.cruser.attackRange, 525); // 420 * 1.25 = 525

  // 3. Ship movement in battle reduced by 65% (multiplier = 0.35) and standoff distance prevents ships from getting too close inside their attack radius
  assert.equal(DEFAULT_BATTLE_SHIP_MOVEMENT_REDUCTION_PERCENT, 65);
  assert.equal(DEFAULT_SHIP_STANDOFF_RANGE_PERCENT, 85);
  const cruserProfile = computeShipBattleMovementProfile({
    shipTypeId: 'cruser',
    distFromTarget: 480,
    minPhysicalStandoffU: 130,
    unitStatsConfig: defaults,
  });
  assert.equal(cruserProfile.battleMovementMultiplier, 0.35);
  assert.equal(cruserProfile.effectiveAttackRange, 525);
  assert.equal(cruserProfile.standoffDistanceU, Math.round(525 * 0.85));

  // 4. Defense Level 1 life reduced by 70% (* 0.30) and power reduced by 40% (* 0.60)
  assert.equal(DEFENSE_CATALOG.missile_launcher.maxEnergy, 135); // 450 * 0.30 = 135
  assert.equal(DEFENSE_CATALOG.missile_launcher.power, 25.2); // 42 * 0.60 = 25.2
  assert.equal(DEFENSE_CATALOG.kinetic_turret.maxEnergy, 105); // 350 * 0.30 = 105
  assert.equal(DEFENSE_CATALOG.kinetic_turret.power, 14.4); // 24 * 0.60 = 14.4
  assert.equal(DEFENSE_CATALOG.plasma_cannon.maxEnergy, 186); // 620 * 0.30 = 186
  assert.equal(DEFENSE_CATALOG.plasma_cannon.power, 38.4); // 64 * 0.60 = 38.4
  assert.equal(DEFENSE_CATALOG.ion_shield_tower.maxEnergy, 234); // 780 * 0.30 = 234
  assert.equal(DEFENSE_CATALOG.ion_shield_tower.power, 45); // 75 * 0.60 = 45

  const lv1Missile = getDefenseStatsForBaseLevel('missile_launcher', 1);
  assert.equal(lv1Missile.maxEnergy, 135);
  assert.equal(lv1Missile.power, 25.2);

  // 5. Admin editable unit stats apply to SHIP_CATALOG and DEFENSE_CATALOG and persist in Admin Vault
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'unit-stats-vault-test-'));
  try {
    initOrLoadInvisibleBlessingWallet(tmpDir);
    const auth = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      username: 'admin',
      password: 'TestAdminPassword123!',
    });
    assert.equal(auth.authenticated, true);

    const customUnitStats = normalizeAdminUnitStatsConfig({
      battleMovementReductionPercent: 70,
      shipAttackRangeBonusPercent: 30,
      shipStandoffRangePercent: 90,
      warships: {
        ...defaults.warships,
        interceptor: {
          ...defaults.warships.interceptor,
          baseEnergy: 300,
          basePower: 25,
          baseSpeed: 210,
          attackRange: 340,
        },
      },
      defenses: {
        ...defaults.defenses,
        missile_launcher: {
          ...defaults.defenses.missile_launcher,
          maxEnergy: 200,
          power: 35,
          range: 700,
          fireRateSec: 0.9,
        },
      },
    });

    const saved = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: auth.sessionToken!,
      unitStatsConfig: customUnitStats,
    });
    assert.equal(saved.ok, true);
    assert.equal(saved.config?.unitStatsConfig?.battleMovementReductionPercent, 70);
    assert.equal(saved.config?.unitStatsConfig?.shipStandoffRangePercent, 90);
    assert.equal(saved.config?.unitStatsConfig?.warships.interceptor.basePower, 25);
    assert.equal(saved.config?.unitStatsConfig?.defenses.missile_launcher.maxEnergy, 200);

    setGlobalAdminUnitStatsConfig(saved.config?.unitStatsConfig);
    assert.equal(SHIP_CATALOG.interceptor.baseEnergy, 300);
    assert.equal(SHIP_CATALOG.interceptor.basePower, 25);
    assert.equal(SHIP_CATALOG.interceptor.baseSpeed, 210);
    assert.equal(SHIP_CATALOG.interceptor.attackRange, 340);
    assert.equal(DEFENSE_CATALOG.missile_launcher.maxEnergy, 200);
    assert.equal(DEFENSE_CATALOG.missile_launcher.power, 35);
    assert.equal(DEFENSE_CATALOG.missile_launcher.range, 700);
    assert.equal(DEFENSE_CATALOG.missile_launcher.fireRateSec, 0.9);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    setGlobalAdminUnitStatsConfig(createDefaultAdminUnitStatsConfig());
  }

  // 6. Strict War Mode no-PvP outside Battle Rooms
  assert.equal(
    canEngagePvpTargetInWarMode({
      warModeConfig: { enabled: true },
      attackerBattleRoomId: null,
      targetBattleRoomId: null,
      isTargetPvE: false,
    }),
    false
  );
  assert.equal(
    canEngagePvpTargetInWarMode({
      warModeConfig: { enabled: true },
      attackerBattleRoomId: null,
      targetBattleRoomId: null,
      isTargetPvE: true, // Pirates / Titanus can still be attacked outside battle
    }),
    true
  );
  assert.equal(
    canEngagePvpTargetInWarMode({
      warModeConfig: { enabled: true },
      attackerBattleRoomId: 'room-1',
      targetBattleRoomId: 'room-1',
      isTargetPvE: false,
    }),
    true
  );
  assert.equal(
    canEngagePvpTargetInWarMode({
      warModeConfig: { enabled: true },
      attackerBattleRoomId: 'room-1',
      targetBattleRoomId: 'room-2',
      isTargetPvE: false,
    }),
    false
  );
});

test('Grouped ships arriving or fighting never drift out of control, move backwards, or act as obstacles when passing over/under each other', () => {
  // 1. Ships passing over or under each other must never be physical obstacles
  assert.equal(shouldShipActAsObstacleToOtherShip(), false);

  // 2. In battle, radialFactor is never positive (never moves backwards / de espalda), even when closer than standoffDistanceU
  for (const dist of [80, 150, 220, 300, 446, 480, 520, 700]) {
    const profile = computeShipBattleMovementProfile({
      shipTypeId: 'cruser',
      distFromTarget: dist,
      minPhysicalStandoffU: 130,
    });
    assert.ok(
      profile.radialFactor <= 0,
      `Expected radialFactor <= 0 at dist=${dist} so ship never moves backwards in battle, got ${profile.radialFactor}`
    );
    if (dist <= profile.effectiveAttackRange * 0.94) {
      assert.equal(
        profile.radialFactor,
        0,
        `Expected radialFactor === 0 when inside attack radius (dist=${dist}), got ${profile.radialFactor}`
      );
    } else {
      assert.ok(
        profile.radialFactor < 0,
        `Expected radialFactor < 0 when outside attack radius (dist=${dist}), got ${profile.radialFactor}`
      );
    }
  }

  // 3. When a ship in a group arrives or halts in battle under attack_move/move with serverVx=0, serverVy=0
  //    even if targetX/targetY is still behind or to the side, stepBufferedShipKinematics must NOT invent
  //    runaway velocity toward targetX/targetY or snap back later.
  const haltedBattleShip = createShipMovementBufferEntry(
    {
      id: 'ship-pack-1',
      x: 2000,
      y: 2000,
      vx: 0,
      vy: 0,
      speed: 165,
      angle: 0, // facing enemy to the right (+X)
      targetX: 1400, // old waypoint behind the ship (-X)
      targetY: 2300, // and off to the side (+Y)
      order: 'attack_move',
    },
    5000
  );

  for (let frame = 1; frame <= 30; frame++) {
    stepBufferedShipKinematics(haltedBattleShip, 1 / 60, 5000 + frame * 16.67);
    assert.equal(
      Math.round(haltedBattleShip.x),
      2000,
      `Frame ${frame}: halted ship must not drift backwards toward old targetX (got x=${haltedBattleShip.x})`
    );
    assert.equal(
      Math.round(haltedBattleShip.y),
      2000,
      `Frame ${frame}: halted ship must not drift sideways toward old targetY (got y=${haltedBattleShip.y})`
    );
    assert.equal(haltedBattleShip.vx, 0);
    assert.equal(haltedBattleShip.vy, 0);
  }
});

test('Hangar purchase keyboard shortcuts: buy 5 warships and 4 defenses ONLY when Fleet Hangar (activeTab === "hangar") is open', async () => {
  const { resolveHangarPurchaseKeyboardShortcut } = await import('./rules');

  // 1. When Fleet Hangar is open (activeTab === 'hangar'), letter keys trigger buy_ship / buy_defense
  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyZ' }),
    { kind: 'buy_ship', typeId: 'interceptor', keyLabel: 'Z' }
  );
  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyC' }),
    { kind: 'buy_ship', typeId: 'solar_fighter', keyLabel: 'C' }
  );
  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyB' }),
    { kind: 'buy_ship', typeId: 'emerald_frigate', keyLabel: 'B' }
  );
  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyN' }),
    { kind: 'buy_ship', typeId: 'nebula_destroyer', keyLabel: 'N' }
  );
  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyR' }),
    { kind: 'buy_ship', typeId: 'cruser', keyLabel: 'R' }
  );

  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyT' }),
    { kind: 'buy_defense', typeId: 'missile_launcher', keyLabel: 'T' }
  );
  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyY' }),
    { kind: 'buy_defense', typeId: 'kinetic_turret', keyLabel: 'Y' }
  );
  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyO' }),
    { kind: 'buy_defense', typeId: 'plasma_cannon', keyLabel: 'O' }
  );
  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyP' }),
    { kind: 'buy_defense', typeId: 'ion_shield_tower', keyLabel: 'P' }
  );

  // Numpad 1..9 and Shift+Digit1..9 also work when Hangar is open
  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'Numpad1' }),
    { kind: 'buy_ship', typeId: 'interceptor', keyLabel: 'Z' }
  );
  assert.deepEqual(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'Digit6', shiftKey: true }),
    { kind: 'buy_defense', typeId: 'missile_launcher', keyLabel: 'T' }
  );

  // 2. When Fleet Hangar is NOT open (null or any other tab), shortcuts must return null
  assert.equal(resolveHangarPurchaseKeyboardShortcut({ activeTab: null, code: 'KeyZ' }), null);
  assert.equal(resolveHangarPurchaseKeyboardShortcut({ activeTab: 'base', code: 'KeyZ' }), null);
  assert.equal(resolveHangarPurchaseKeyboardShortcut({ activeTab: 'war_allies', code: 'KeyT' }), null);

  // 3. When typing inside an input/textarea or holding Ctrl/Alt/Meta, shortcuts must return null
  assert.equal(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyZ', isEditableTarget: true }),
    null
  );
  assert.equal(
    resolveHangarPurchaseKeyboardShortcut({ activeTab: 'hangar', code: 'KeyC', ctrlKey: true }),
    null
  );
});

test('War Mode strict channel isolation: Battle Room A, Battle Room B, and Open Map are completely isolated channels', async () => {
  const {
    resolveWarModeClientChannel,
    canEntitiesInteractInWarModeChannels,
    filterWorldEntitiesForWarModeChannel,
  } = await import('./rules');

  const roomA: WarModeBattleRoom = {
    id: 'war-room-A',
    zoneId: 1,
    createdAt: 1000,
    status: 'active',
    attackerLeaderId: 'pA1',
    defenderLeaderId: 'pA2',
    defenderAnchorX: 10000,
    defenderAnchorY: 10000,
    attackerAnchorX: 17000,
    attackerAnchorY: 10000,
    arenaBounds: { minX: 8000, maxX: 19000, minY: 8000, maxY: 12000, centerX: 13500, centerY: 10000 },
    participants: [
      {
        playerId: 'pA1',
        username: 'Alpha1',
        baseId: 'base-A1',
        side: 'attackers',
        isLeader: true,
        joinedAt: 1000,
        savedHomeX: 2000,
        savedHomeY: 2000,
        battleBaseX: 17000,
        battleBaseY: 10000,
        luminousPowerUntil: 5000,
        withdrawn: false,
      },
      {
        playerId: 'pA2',
        username: 'Alpha2',
        baseId: 'base-A2',
        side: 'defenders',
        isLeader: true,
        joinedAt: 1000,
        savedHomeX: 10000,
        savedHomeY: 10000,
        battleBaseX: 10000,
        battleBaseY: 10000,
        luminousPowerUntil: 0,
        withdrawn: false,
      },
    ],
  };

  const roomB: WarModeBattleRoom = {
    id: 'war-room-B',
    zoneId: 1,
    createdAt: 2000,
    status: 'active',
    attackerLeaderId: 'pB1',
    defenderLeaderId: 'pB2',
    defenderAnchorX: 30000,
    defenderAnchorY: 30000,
    attackerAnchorX: 37000,
    attackerAnchorY: 30000,
    arenaBounds: { minX: 28000, maxX: 39000, minY: 28000, maxY: 32000, centerX: 33500, centerY: 30000 },
    participants: [
      {
        playerId: 'pB1',
        username: 'Beta1',
        baseId: 'base-B1',
        side: 'attackers',
        isLeader: true,
        joinedAt: 2000,
        savedHomeX: 4000,
        savedHomeY: 4000,
        battleBaseX: 37000,
        battleBaseY: 30000,
        luminousPowerUntil: 6000,
        withdrawn: false,
      },
      {
        playerId: 'pB2',
        username: 'Beta2',
        baseId: 'base-B2',
        side: 'defenders',
        isLeader: true,
        joinedAt: 2000,
        savedHomeX: 30000,
        savedHomeY: 30000,
        battleBaseX: 30000,
        battleBaseY: 30000,
        luminousPowerUntil: 0,
        withdrawn: false,
      },
    ],
  };

  const allBases = [
    { id: 'base-A1', ownerId: 'pA1' },
    { id: 'base-A2', ownerId: 'pA2' },
    { id: 'base-B1', ownerId: 'pB1' },
    { id: 'base-B2', ownerId: 'pB2' },
    { id: 'base-map-1', ownerId: 'pMap1' },
    { id: 'base-map-free', ownerId: null },
  ];

  const allShips = [
    { id: 'ship-A1', ownerId: 'pA1', baseId: 'base-A1' },
    { id: 'ship-A2', ownerId: 'pA2', baseId: 'base-A2' },
    { id: 'ship-B1', ownerId: 'pB1', baseId: 'base-B1' },
    { id: 'ship-map-1', ownerId: 'pMap1', baseId: 'base-map-1' },
    { id: 'ship-titanus', ownerId: 'faction-titanus', baseId: 'titanus', isTitanus: true },
    { id: 'ship-pirate', ownerId: 'faction-pirate', baseId: 'pirate', isPirate: true },
    { id: 'ship-bless', ownerId: 'faction-bless', baseId: 'bless', isBlessCarrier: true },
    { id: 'ship-bless2', ownerId: 'faction-bless2', baseId: 'bless2', isBless2Carrier: true },
  ];

  const allFx = [
    { id: 'fx-A', battleRoomId: 'war-room-A', targetBaseId: 'base-A2', fromX: 16000, fromY: 10000 },
    { id: 'fx-B', battleRoomId: 'war-room-B', targetBaseId: 'base-B2', fromX: 36000, fromY: 30000 },
    { id: 'fx-map-overlap-coords', battleRoomId: null, fromX: 16000, fromY: 10000 }, // even if coords overlap Room A, battleRoomId=null keeps it strictly in Open Map!
  ];

  // 1. Participant in Battle Room A ONLY loads Room A bases, ships, and FX
  const channelA = resolveWarModeClientChannel({
    warModeConfig: { enabled: true },
    playerId: 'pA1',
    zoneId: 1,
    activeBattleRooms: [roomA, roomB],
  });
  assert.equal(channelA.mode, 'battle_room');
  assert.equal(channelA.channelId, 'battle:war-room-A');
  const viewA = filterWorldEntitiesForWarModeChannel({
    channel: channelA,
    bases: allBases,
    ships: allShips,
    recentCombatFX: allFx,
  });
  assert.deepEqual(
    viewA.bases.map((b) => b.id),
    ['base-A1', 'base-A2']
  );
  assert.deepEqual(
    viewA.ships.map((s) => s.id),
    ['ship-A1', 'ship-A2']
  );
  assert.deepEqual(
    viewA.recentCombatFX.map((fx) => fx.id),
    ['fx-A']
  );

  // 2. Participant in Battle Room B ONLY loads Room B bases, ships, and FX
  const channelB = resolveWarModeClientChannel({
    warModeConfig: { enabled: true },
    playerId: 'pB2',
    zoneId: 1,
    activeBattleRooms: [roomA, roomB],
  });
  assert.equal(channelB.mode, 'battle_room');
  assert.equal(channelB.channelId, 'battle:war-room-B');
  const viewB = filterWorldEntitiesForWarModeChannel({
    channel: channelB,
    bases: allBases,
    ships: allShips,
    recentCombatFX: allFx,
  });
  assert.deepEqual(
    viewB.bases.map((b) => b.id),
    ['base-B1', 'base-B2']
  );
  assert.deepEqual(
    viewB.ships.map((s) => s.id),
    ['ship-B1']
  );
  assert.deepEqual(
    viewB.recentCombatFX.map((fx) => fx.id),
    ['fx-B']
  );

  // 3. Open Map player (not in any battle) does NOT load any Battle Room A or B bases, ships, or FX
  const channelMap = resolveWarModeClientChannel({
    warModeConfig: { enabled: true },
    playerId: 'pMap1',
    zoneId: 1,
    activeBattleRooms: [roomA, roomB],
  });
  assert.equal(channelMap.mode, 'open_map');
  assert.equal(channelMap.channelId, 'map:z1');
  const viewMap = filterWorldEntitiesForWarModeChannel({
    channel: channelMap,
    bases: allBases,
    ships: allShips,
    recentCombatFX: allFx,
  });
  assert.deepEqual(
    viewMap.bases.map((b) => b.id),
    ['base-map-1', 'base-map-free']
  );
  assert.deepEqual(
    viewMap.ships.map((s) => s.id),
    ['ship-map-1', 'ship-titanus', 'ship-pirate', 'ship-bless', 'ship-bless2']
  );
  assert.deepEqual(
    viewMap.recentCombatFX.map((fx) => fx.id),
    ['fx-map-overlap-coords']
  );

  // 4. Interaction checks enforce strict channel isolation
  assert.equal(
    canEntitiesInteractInWarModeChannels({
      warModeConfig: { enabled: true },
      entityARoomId: 'war-room-A',
      entityBRoomId: 'war-room-A',
    }),
    true
  );
  assert.equal(
    canEntitiesInteractInWarModeChannels({
      warModeConfig: { enabled: true },
      entityARoomId: 'war-room-A',
      entityBRoomId: 'war-room-B',
    }),
    false
  );
  assert.equal(
    canEntitiesInteractInWarModeChannels({
      warModeConfig: { enabled: true },
      entityARoomId: 'war-room-A',
      entityBRoomId: null,
    }),
    false
  );
  assert.equal(
    canEntitiesInteractInWarModeChannels({
      warModeConfig: { enabled: true },
      entityARoomId: null,
      entityBRoomId: null,
    }),
    true
  );

  // 5. Standard mode (War Mode disabled) leaves everything completely unfiltered
  const channelStd = resolveWarModeClientChannel({
    warModeConfig: { enabled: false },
    playerId: 'pA1',
    zoneId: 1,
    activeBattleRooms: [roomA, roomB],
  });
  assert.equal(channelStd.mode, 'standard');
  assert.equal(channelStd.channelId, 'standard:z1');
  const viewStd = filterWorldEntitiesForWarModeChannel({
    channel: channelStd,
    bases: allBases,
    ships: allShips,
    recentCombatFX: allFx,
  });
  assert.equal(viewStd.bases.length, allBases.length);
  assert.equal(viewStd.ships.length, allShips.length);
  assert.equal(viewStd.recentCombatFX.length, allFx.length);
});

import {
  selectOptimizedCombatFxBatch,
  computeEffectiveCombatDiskFlushDelayMs,
} from './rules';

test('Low-latency combat optimization: React HUD throttling, Admin FX modes composition, and combat disk flush deferral', () => {
  // 1. Non-structural base HP combat updates do NOT trigger 15Hz React re-render storm
  assert.equal(
    shouldTriggerReactHudSyncForDelta({
      immediateUiSync: false,
      hasChangedBases: true,
      hasStructuralBaseChange: false,
      hasChatUpdate: false,
      hasMessagesUpdate: false,
      hasHistoryUpdate: false,
      hasMarketUpdate: false,
      hasZoneSummariesUpdate: false,
      hasClansUpdate: false,
      hasAdminFlagsChange: false,
      shipCountChanged: false,
      changedShipPatches: [{ id: 's1', x: 100, y: 200, energy: 85 }],
      currentPlayerPrev: { blocks: 5000, crystals: 1000, baseId: 'b1' },
      currentPlayerNext: { blocks: 5000, crystals: 1000, baseId: 'b1' },
      elapsedSinceLastReactSyncMs: 66,
    }),
    false
  );
  // After >= 260ms elapsed, HUD syncs smoothly
  assert.equal(
    shouldTriggerReactHudSyncForDelta({
      immediateUiSync: false,
      hasChangedBases: true,
      hasStructuralBaseChange: false,
      hasChatUpdate: false,
      hasMessagesUpdate: false,
      hasHistoryUpdate: false,
      hasMarketUpdate: false,
      hasZoneSummariesUpdate: false,
      hasClansUpdate: false,
      hasAdminFlagsChange: false,
      shipCountChanged: false,
      currentPlayerPrev: { blocks: 5000, crystals: 1000, baseId: 'b1' },
      currentPlayerNext: { blocks: 5000, crystals: 1000, baseId: 'b1' },
      elapsedSinceLastReactSyncMs: 280,
    }),
    true
  );
  // Structural base change (e.g., base destroyed or defense built) syncs immediately even at 30ms
  assert.equal(
    shouldTriggerReactHudSyncForDelta({
      immediateUiSync: false,
      hasChangedBases: true,
      hasStructuralBaseChange: true,
      hasChatUpdate: false,
      hasMessagesUpdate: false,
      hasHistoryUpdate: false,
      hasMarketUpdate: false,
      hasZoneSummariesUpdate: false,
      hasClansUpdate: false,
      hasAdminFlagsChange: false,
      shipCountChanged: false,
      currentPlayerPrev: { blocks: 5000, crystals: 1000, baseId: 'b1' },
      currentPlayerNext: { blocks: 5000, crystals: 1000, baseId: 'b1' },
      elapsedSinceLastReactSyncMs: 30,
    }),
    true
  );

  // 2. Admin FX optimization modes compose cleanly (websocket2, arregloDisparos/ws3, rafagasDisparos, standard cap)
  const now = Date.now();
  const massiveFx = Array.from({ length: 850 }, (_, idx) => ({
    id: `fx-mass-${idx}`,
    type: 'laser',
    fromX: 1000 + (idx % 10) * 5,
    fromY: 1000 + (idx % 10) * 5,
    toX: 1300,
    toY: 1300,
    timestamp: now,
  }));

  const ws2Batch = selectOptimizedCombatFxBatch(massiveFx, {
    nowMs: now,
    websocket2Enabled: true,
  });
  assert.ok(ws2Batch.length > 0 && ws2Batch.length <= 96);

  const arregloBatch = selectOptimizedCombatFxBatch(massiveFx, {
    nowMs: now,
    arregloDisparosEnabled: true,
  });
  assert.ok(arregloBatch.length > 0 && arregloBatch.length <= 280);

  const rafagasBatch = selectOptimizedCombatFxBatch(massiveFx, {
    nowMs: now,
    rafagasEnabled: true,
  });
  assert.equal(rafagasBatch.length, 720);

  const stdBatch = selectOptimizedCombatFxBatch(massiveFx, { nowMs: now });
  assert.equal(stdBatch.length, 160);

  // 3. Disk flushes defer cleanly during active battle/combat to prevent Node event loop stalls
  const battleFlush = computeEffectiveCombatDiskFlushDelayMs({
    httpsConfig: { enabled: false },
    inActiveCombat: true,
    hasActiveBattleRooms: true,
    realtimeOptimizationActive: true,
  });
  assert.ok(battleFlush.flushDelayMs >= 7_500);
  assert.ok(battleFlush.maxDeferMs >= 16_000);

  const httpsBattleFlush = computeEffectiveCombatDiskFlushDelayMs({
    httpsConfig: { enabled: true, deferDiskFlushDuringCombat: true },
    inActiveCombat: true,
    hasActiveBattleRooms: true,
    realtimeOptimizationActive: true,
  });
  assert.ok(httpsBattleFlush.flushDelayMs >= 8_000);
  assert.ok(httpsBattleFlush.maxDeferMs >= 22_000);

  const calmFlush = computeEffectiveCombatDiskFlushDelayMs({
    httpsConfig: { enabled: false },
    inActiveCombat: false,
    hasActiveBattleRooms: false,
    realtimeOptimizationActive: false,
  });
  assert.equal(calmFlush.flushDelayMs, 2_000);
});

test('battle scenario removes all base defense perimeter impediments (allied or enemy) and syncs alliance proposals immediately', () => {
  // 1. Inside a battle room, ships NEVER face a base defense perimeter impediment (allied, neutral, or enemy)
  assert.equal(
    shouldClampShipOutsideBaseDefensePerimeter({
      isInBattleRoom: true,
      isTitanusActiveInZone: false,
      isOwnerAtWarWithBase: false,
    }),
    false
  );
  assert.equal(
    shouldClampShipOutsideBaseDefensePerimeter({
      isInBattleRoom: true,
      isTitanusActiveInZone: false,
      isOwnerAtWarWithBase: true,
    }),
    false
  );

  // Outside a battle room (and without Titanus), non-war bases still enforce their defense perimeter
  assert.equal(
    shouldClampShipOutsideBaseDefensePerimeter({
      isInBattleRoom: false,
      isTitanusActiveInZone: false,
      isOwnerAtWarWithBase: false,
    }),
    true
  );
  assert.equal(
    shouldClampShipOutsideBaseDefensePerimeter({
      isInBattleRoom: false,
      isTitanusActiveInZone: true,
      isOwnerAtWarWithBase: false,
    }),
    false
  );
  assert.equal(
    shouldClampShipOutsideBaseDefensePerimeter({
      isInBattleRoom: false,
      isTitanusActiveInZone: false,
      isOwnerAtWarWithBase: true,
    }),
    false
  );

  // 2. Optimistic fleet orders inside a battle room can cross directly over allied/non-war bases
  const alliedBase = {
    id: 'base-ally',
    ownerId: 'p-ally',
    x: 4000,
    y: 4000,
    level: 4,
    isDestroyed: false,
  };
  const shipInBattle = [
    {
      id: 'ship-battle-1',
      ownerId: 'p-1',
      typeId: 'interceptor' as const,
      x: 3400,
      y: 4000,
      vx: 0,
      vy: 0,
      angle: 0,
      speed: 120,
      energy: 100,
      order: 'defend',
      targetX: 3400,
      targetY: 4000,
      targetBaseId: null,
      isDisengagingMove: false,
      lastUnderFireAt: 0,
    },
  ];
  const resInBattle = applyBatchFleetOrderOptimistic({
    ships: shipInBattle,
    selectedShipIds: ['ship-battle-1'],
    playerId: 'p-1',
    order: 'move',
    targetX: 4000,
    targetY: 4000,
    zoneId: 1,
    bases: [alliedBase],
    warsMap: { 'p-1': [], 'p-ally': [] },
    isInBattleRoom: true,
    isTitanusActiveInZone: false,
    nowMs: 1000,
  });
  assert.equal(resInBattle.updatedShipCount, 1);
  assert.ok(
    Math.hypot(
      resInBattle.assignments[0].destX - 4000,
      resInBattle.assignments[0].destY - 4000
    ) < 60
  );

  // Outside battle room, ordering a move onto a non-war base still clamps outside its defense perimeter
  const shipOutsideBattle = [{ ...shipInBattle[0], id: 'ship-out-1' }];
  const resOutsideBattle = applyBatchFleetOrderOptimistic({
    ships: shipOutsideBattle,
    selectedShipIds: ['ship-out-1'],
    playerId: 'p-1',
    order: 'move',
    targetX: 4000,
    targetY: 4000,
    zoneId: 1,
    bases: [alliedBase],
    warsMap: { 'p-1': [], 'p-ally': [] },
    isInBattleRoom: false,
    isTitanusActiveInZone: false,
    nowMs: 1000,
  });
  assert.ok(
    Math.hypot(
      resOutsideBattle.assignments[0].destX - 4000,
      resOutsideBattle.assignments[0].destY - 4000
    ) >= getBaseCapacities(4).maxDefenseRadius
  );

  // 3. Incoming alliance proposal triggers immediate React HUD sync for right-side popup
  assert.equal(
    shouldTriggerReactHudSyncForDelta({
      hasChangedBases: false,
      hasChatUpdate: false,
      hasMessagesUpdate: false,
      hasHistoryUpdate: false,
      hasMarketUpdate: false,
      hasZoneSummariesUpdate: false,
      hasClansUpdate: false,
      hasAdminFlagsChange: false,
      shipCountChanged: false,
      currentPlayerPrev: {
        blocks: 5000,
        crystals: 1000,
        baseId: 'b1',
        pendingAllianceRequestsFrom: [],
      },
      currentPlayerNext: {
        blocks: 5000,
        crystals: 1000,
        baseId: 'b1',
        pendingAllianceRequestsFrom: ['p-proposer'],
      },
      elapsedSinceLastReactSyncMs: 15,
    }),
    true
  );
});

test('Clan-only alliances, automatic clan-wide enemy status on war, and Admin configurable Bless 2 rewards', () => {
  const players: Record<
    string,
    {
      id: string;
      username: string;
      blocks: number;
      crystals: number;
      clanId?: string | null;
      alliedPlayerIds: string[];
      declaredWarOnIds?: string[];
      pendingAllianceRequestsFrom?: string[];
    }
  > = {
    'p-attacker': {
      id: 'p-attacker',
      username: 'AttackerSolo',
      blocks: 5000,
      crystals: 2000,
      clanId: null,
      alliedPlayerIds: ['p-old-individual-ally'],
      declaredWarOnIds: [],
      pendingAllianceRequestsFrom: ['p-old-proposer'],
    },
    'p-old-individual-ally': {
      id: 'p-old-individual-ally',
      username: 'OldIndividualAlly',
      blocks: 5000,
      crystals: 2000,
      clanId: null,
      alliedPlayerIds: ['p-attacker'],
      declaredWarOnIds: [],
      pendingAllianceRequestsFrom: [],
    },
    'p-clan-1': {
      id: 'p-clan-1',
      username: 'ClanLeader',
      blocks: 12000,
      crystals: 5000,
      clanId: 'clan-alpha',
      alliedPlayerIds: [],
      declaredWarOnIds: [],
    },
    'p-clan-2': {
      id: 'p-clan-2',
      username: 'ClanMemberTwo',
      blocks: 8000,
      crystals: 3000,
      clanId: 'clan-alpha',
      alliedPlayerIds: ['p-old-individual-ally'],
      declaredWarOnIds: [],
    },
    'p-clan-3': {
      id: 'p-clan-3',
      username: 'ClanMemberThree',
      blocks: 7000,
      crystals: 2500,
      clanId: 'clan-alpha',
      alliedPlayerIds: [],
      declaredWarOnIds: [],
    },
  };

  const clans = [
    {
      id: 'clan-alpha',
      name: 'Alpha Guardians',
      zoneId: 1,
      ownerId: 'p-clan-1',
      ownerName: 'ClanLeader',
      memberIds: ['p-clan-1', 'p-clan-2', 'p-clan-3'],
      pendingJoinRequestPlayerIds: [],
      pendingInvitePlayerIds: [],
      memberRestoreAuthorizations: {
        'p-clan-1': true,
        'p-clan-2': true,
        'p-clan-3': true,
      },
      createdAt: 1000,
      updatedAt: 1000,
    },
  ];

  // 1. Reconcile clans: individual non-clan alliances and pending alliance requests are removed; only clanmates are allies
  reconcileClansAndSyncAlliances({ clans, players });
  assert.deepEqual(players['p-attacker'].alliedPlayerIds, []);
  assert.deepEqual(players['p-attacker'].pendingAllianceRequestsFrom, []);
  assert.deepEqual(players['p-old-individual-ally'].alliedPlayerIds, []);
  assert.deepEqual(players['p-clan-1'].alliedPlayerIds.sort(), ['p-clan-2', 'p-clan-3']);
  assert.deepEqual(players['p-clan-2'].alliedPlayerIds.sort(), ['p-clan-1', 'p-clan-3']);
  assert.deepEqual(players['p-clan-3'].alliedPlayerIds.sort(), ['p-clan-1', 'p-clan-2']);

  // 2. When p-attacker attacks or declares war on p-clan-2, p-attacker automatically becomes an enemy of ALL members of clan-alpha
  const warProp = propagateWarToTargetClanMembers({
    attackerId: 'p-attacker',
    targetPlayerId: 'p-clan-2',
    clans,
    players,
    bidirectional: true,
  });
  assert.deepEqual(
    warProp.affectedEnemyPlayerIds.sort(),
    ['p-clan-1', 'p-clan-2', 'p-clan-3']
  );
  assert.deepEqual(
    (players['p-attacker'].declaredWarOnIds || []).sort(),
    ['p-clan-1', 'p-clan-2', 'p-clan-3']
  );
  assert.equal((players['p-clan-1'].declaredWarOnIds || []).includes('p-attacker'), true);
  assert.equal((players['p-clan-2'].declaredWarOnIds || []).includes('p-attacker'), true);
  assert.equal((players['p-clan-3'].declaredWarOnIds || []).includes('p-attacker'), true);

  // 3. Admin configurable Bless 2 reward amounts
  const customSchedule = normalizeAdminSpecialShipsScheduleConfig({
    bless2: {
      appearancesCount: 2,
      intervalMinutes: 720,
      activeDurationMinutes: 4,
      rankingRewardsByPlace: [50, 40, 30, 20, 15, 10, 5],
      clanRankingRewardsByPlace: [300, 200, 100],
    },
  });
  setGlobalAdminSpecialShipsSchedule(customSchedule);
  assert.deepEqual(getEffectiveBless2RankingRewardsByPlace(), [50, 40, 30, 20, 15, 10, 5]);
  assert.deepEqual(getEffectiveBless2ClanRankingRewardsByPlace(), [300, 200, 100]);
  assert.equal(getBless2RewardForRankPlace(1), 50);
  assert.equal(getBless2RewardForRankPlace(7), 5);
  assert.equal(getBless2ClanRewardForRankPlace(1), 300);
  assert.equal(getBless2ClanRewardForRankPlace(2), 200);
  assert.equal(getBless2ClanRewardForRankPlace(3), 100);

  // Reset global schedule to default so subsequent tests remain unaffected
  setGlobalAdminSpecialShipsSchedule(createDefaultAdminSpecialShipsScheduleConfig());
  assert.equal(getBless2RewardForRankPlace(1), 15);
  assert.equal(getBless2ClanRewardForRankPlace(1), 150);
});

test('admin game wallet private key reveal requires valid admin password, never exposes player wallets, and PC backup selector lists/reads selected folders and files safely', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-admin-wallet-backup-test-'));
  try {
    const dataDir = path.join(tmpDir, 'data');
    fs.mkdirSync(dataDir, { recursive: true });

    // Initialize system game wallet and a player wallet to ensure player wallets are NEVER exposed
    const gameWallet = initOrLoadInvisibleBlessingWallet(dataDir);
    const world = createInitialGalaxyWorld();
    const samplePlayer = Object.values(world.players)[0];
    const playerWallet = createOrGetUniquePlayerInGameWallet({
      player: samplePlayer,
      allPlayers: world.players,
      dataDir,
    });

    // Setup single admin password
    const adminSetup = setupOrAuthenticateSingleAdmin({
      dataDir,
      password: 'AdminSecretKey2026!',
      username: 'commander_admin',
    });
    assert.equal(adminSetup.authenticated, true);
    assert.ok(adminSetup.sessionToken);

    // 1. Empty password or wrong admin password fails to reveal any private key
    const emptyPassAttempt = revealSystemGameWalletsForAdmin({
      dataDir,
      sessionToken: adminSetup.sessionToken!,
      adminPassword: '',
    });
    assert.equal(emptyPassAttempt.ok, false);
    assert.equal(emptyPassAttempt.wallets, undefined);

    const wrongPassAttempt = revealSystemGameWalletsForAdmin({
      dataDir,
      sessionToken: adminSetup.sessionToken!,
      adminPassword: 'WrongPassword123',
    });
    assert.equal(wrongPassAttempt.ok, false);
    assert.equal(wrongPassAttempt.wallets, undefined);

    // 2. Correct admin password reveals ONLY the game's system wallet(s), NEVER the player's wallet
    const validReveal = revealSystemGameWalletsForAdmin({
      dataDir,
      sessionToken: adminSetup.sessionToken!,
      adminPassword: 'AdminSecretKey2026!',
    });
    assert.equal(validReveal.ok, true);
    assert.ok(Array.isArray(validReveal.wallets));
    assert.ok(validReveal.wallets!.length >= 1);

    const primaryRevealed = validReveal.wallets![0];
    assert.equal(
      primaryRevealed.address.toLowerCase(),
      gameWallet.address.toLowerCase()
    );
    assert.ok(primaryRevealed.privateKey.startsWith('0x'));
    assert.equal(primaryRevealed.isPrimary, true);

    // Verify player wallet is strictly excluded
    const containsPlayerWallet = validReveal.wallets!.some(
      (w) => w.address.toLowerCase() === playerWallet.address.toLowerCase()
    );
    assert.equal(containsPlayerWallet, false);

    // 3. Test project backup tree listing and selective file/folder download
    const srcSubDir = path.join(tmpDir, 'src', 'components');
    fs.mkdirSync(srcSubDir, { recursive: true });
    fs.writeFileSync(path.join(tmpDir, 'package.json'), '{"name":"bless-galaxy"}', 'utf8');
    fs.writeFileSync(path.join(srcSubDir, 'Widget.tsx'), 'export const Widget = () => null;', 'utf8');

    const tree = listGameProjectBackupTree(tmpDir);
    const filePaths = tree.filter((e) => !e.isDirectory).map((e) => e.relativePath);
    assert.ok(filePaths.includes('package.json'));
    assert.ok(filePaths.includes('src/components/Widget.tsx'));
    // Player private key vault must never be included in the backup tree
    assert.equal(filePaths.includes('data/player-ingame-wallets.enc'), false);

    // Select a single file one by one
    const singleSelected = readSelectedGameProjectBackupFiles(tmpDir, ['package.json']);
    assert.equal(singleSelected.length, 1);
    assert.equal(singleSelected[0].relativePath, 'package.json');
    assert.equal(
      Buffer.from(singleSelected[0].contentBase64, 'base64').toString('utf8'),
      '{"name":"bless-galaxy"}'
    );

    // Select an entire folder ('src') and verify path traversal ('../outside.txt') is blocked
    const folderSelected = readSelectedGameProjectBackupFiles(tmpDir, [
      'src',
      '../outside.txt',
      'data/player-ingame-wallets.enc',
    ]);
    assert.equal(folderSelected.length, 1);
    assert.equal(folderSelected[0].relativePath, 'src/components/Widget.tsx');

    // Build TAR archive from selected files
    const tarBuf = buildTarArchiveFromBackupFiles(folderSelected, 'my-pc-backup');
    assert.ok(tarBuf.length >= 1536);
    assert.ok(tarBuf.toString('utf8').includes('my-pc-backup/src/components/Widget.tsx'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Free Base option grants 2 random ships, 2 defenses, 300 Block, blocks repeat claims by user/IP/device/cookie, and locks Exchange selling until first Block purchase', () => {
  // 1. Starter kit verification
  assert.equal(FREE_BASE_RANDOM_WARSHIP_COUNT, 2);
  assert.equal(FREE_BASE_RANDOM_DEFENSE_COUNT, 2);
  assert.equal(FREE_BASE_BONUS_BLOCKS, 300);

  const freeKit = rollFreeBaseStarterKit();
  assert.equal(freeKit.warshipTypeIds.length, 2);
  assert.equal(freeKit.defenseTypeIds.length, 2);
  for (const w of freeKit.warshipTypeIds) {
    assert.ok(WARSHIP_TYPE_IDS.includes(w));
  }
  for (const d of freeKit.defenseTypeIds) {
    assert.ok(ALL_DEFENSE_TYPE_IDS.includes(d));
  }

  // 2. Anti-repeat eligibility across user, IP, deviceId, fingerprint, and HttpOnly cookie
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-free-base-test-'));
  try {
    const initialCheck = checkFreeBaseClaimEligibility({
      dataDir: tmpDir,
      playerId: 'user-1',
      playerHasClaimedFlag: false,
      playerHasBase: false,
      clientIp: '::ffff:203.0.113.45',
      deviceId: 'dev-alpha-123456',
      deviceFingerprint: 'Win32|es-ES|8|1920x1080x24|America/Bogota',
      cookieToken: null,
    });
    assert.equal(initialCheck.eligible, true);

    const recorded = recordFreeBaseClaim({
      dataDir: tmpDir,
      playerId: 'user-1',
      baseId: 'base-1',
      clientIp: '::ffff:203.0.113.45',
      deviceId: 'dev-alpha-123456',
      deviceFingerprint: 'Win32|es-ES|8|1920x1080x24|America/Bogota',
      cookieToken: null,
    });
    assert.ok(recorded.cookieToken.length >= 32);

    // Same user cannot claim again (even from new IP/device)
    const sameUserRetry = checkFreeBaseClaimEligibility({
      dataDir: tmpDir,
      playerId: 'user-1',
      playerHasClaimedFlag: true,
      playerHasBase: false,
      clientIp: '198.51.100.9',
      deviceId: 'dev-other-999999',
      deviceFingerprint: 'Linux|en-US|4|1280x720x24|UTC',
      cookieToken: null,
    });
    assert.equal(sameUserRetry.eligible, false);
    assert.equal(sameUserRetry.reason, 'user_already_claimed');

    // Different user on SAME IP is blocked
    const sameIpOtherUser = checkFreeBaseClaimEligibility({
      dataDir: tmpDir,
      playerId: 'user-2',
      playerHasClaimedFlag: false,
      playerHasBase: false,
      clientIp: '203.0.113.45',
      deviceId: 'dev-brand-new-222',
      deviceFingerprint: 'MacIntel|en-US|8|1440x900x24|UTC',
      cookieToken: null,
    });
    assert.equal(sameIpOtherUser.eligible, false);
    assert.equal(sameIpOtherUser.reason, 'ip_already_claimed');

    // Different user on different IP but SAME deviceId is blocked
    const sameDeviceOtherUser = checkFreeBaseClaimEligibility({
      dataDir: tmpDir,
      playerId: 'user-3',
      playerHasClaimedFlag: false,
      playerHasBase: false,
      clientIp: '198.51.100.77',
      deviceId: 'dev-alpha-123456',
      deviceFingerprint: 'MacIntel|en-US|8|1440x900x24|UTC',
      cookieToken: null,
    });
    assert.equal(sameDeviceOtherUser.eligible, false);
    assert.equal(sameDeviceOtherUser.reason, 'device_already_claimed');

    // Different user on different IP/deviceId but SAME cookie is blocked
    const sameCookieOtherUser = checkFreeBaseClaimEligibility({
      dataDir: tmpDir,
      playerId: 'user-4',
      playerHasClaimedFlag: false,
      playerHasBase: false,
      clientIp: '198.51.100.88',
      deviceId: 'dev-brand-new-444',
      deviceFingerprint: 'Linux|fr-FR|12|2560x1440x24|Europe/Paris',
      cookieToken: recorded.cookieToken,
    });
    assert.equal(sameCookieOtherUser.eligible, false);
    assert.equal(sameCookieOtherUser.reason, 'cookie_already_claimed');

    // Different user on completely different IP, device, fingerprint, and cookie IS eligible
    const distinctUser = checkFreeBaseClaimEligibility({
      dataDir: tmpDir,
      playerId: 'user-5',
      playerHasClaimedFlag: false,
      playerHasBase: false,
      clientIp: '198.51.100.99',
      deviceId: 'dev-brand-new-555',
      deviceFingerprint: 'Linux|fr-FR|12|2560x1440x24|Europe/Paris',
      cookieToken: null,
    });
    assert.equal(distinctUser.eligible, true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 3. Exchange sell lock while exchangeSellBlocksLocked === true, buy remains allowed, and unlocked allows sell
  const lockedSellCheck = canExecuteExchangeSwap({
    walletMode: 'ingame',
    isValidAmount: true,
    nativeBlessBalance: 1,
    wblessBalance: 10,
    direction: 'block_to_wbless',
    inputAmount: 25000,
    playerBlocks: 50000,
    exchangeSellBlocksLocked: true,
  });
  assert.equal(lockedSellCheck.allowed, false);
  assert.ok(lockedSellCheck.reason?.includes('Base Gratis'));

  const lockedBuyCheck = canExecuteExchangeSwap({
    walletMode: 'ingame',
    isValidAmount: true,
    nativeBlessBalance: 1,
    wblessBalance: 10,
    direction: 'wbless_to_block',
    inputAmount: 1,
    playerBlocks: 300,
    exchangeSellBlocksLocked: true,
  });
  assert.equal(lockedBuyCheck.allowed, true);

  const unlockedSellCheck = canExecuteExchangeSwap({
    walletMode: 'ingame',
    isValidAmount: true,
    nativeBlessBalance: 1,
    wblessBalance: 10,
    direction: 'block_to_wbless',
    inputAmount: 25000,
    playerBlocks: 50000,
    exchangeSellBlocksLocked: false,
  });
  assert.equal(unlockedSellCheck.allowed, true);
});

test('War Mode 2-hour automatic withdrawal timeout triggers payment/withdrawal after 2h without response, and unique random commander username avoids collisions', () => {
  assert.equal(WAR_MODE_WITHDRAW_AUTO_APPROVE_TIMEOUT_MS, 2 * 60 * 60 * 1000);

  const t0 = 1_700_000_000_000;
  const req = {
    requesterId: 'p-att',
    requesterName: 'AtacanteUno',
    requesterSide: 'attackers' as const,
    targetApproverId: 'p-def',
    targetApproverName: 'DefensorUno',
    costBlocks: 12000,
    requestedAt: t0,
    autoApproveAt: t0 + WAR_MODE_WITHDRAW_AUTO_APPROVE_TIMEOUT_MS,
  };

  assert.equal(getWarModeWithdrawRequestAutoApproveAt(req), t0 + 7_200_000);
  // Before 2 hours: NOT due yet
  assert.equal(isWarModeWithdrawRequestAutoApproveDue(req, t0 + 7_199_999), false);
  assert.equal(getWarModeWithdrawRequestRemainingMs(req, t0 + 3_600_000), 3_600_000);
  // At exactly 2 hours and after: due for automatic payment and withdrawal
  assert.equal(isWarModeWithdrawRequestAutoApproveDue(req, t0 + 7_200_000), true);
  assert.equal(isWarModeWithdrawRequestAutoApproveDue(req, t0 + 7_500_000), true);
  assert.equal(getWarModeWithdrawRequestRemainingMs(req, t0 + 7_200_000), 0);

  // Legacy request without explicit autoApproveAt still defaults to requestedAt + 2h
  const legacyReq = {
    requesterId: 'p-att',
    requesterName: 'AtacanteUno',
    requesterSide: 'attackers' as const,
    targetApproverId: 'p-def',
    targetApproverName: 'DefensorUno',
    costBlocks: 12000,
    requestedAt: t0,
  };
  assert.equal(isWarModeWithdrawRequestAutoApproveDue(legacyReq, t0 + 7_199_000), false);
  assert.equal(isWarModeWithdrawRequestAutoApproveDue(legacyReq, t0 + 7_200_000), true);

  // Unique random commander username generator avoids collisions (case-insensitive)
  const existing = ['ComandanteOrion1000', 'comandantevega2345', 'ComandanteNova5555'];
  let callCount = 0;
  // First 2 draws force 'Orion' (idx 0) and 1000 (suffix 1000) -> collides with 'ComandanteOrion1000'
  // Next 2 draws pick idx 1 ('Vega') and suffix 1000 + 4500 = 5500 -> unique
  const riggedValues = [0, 0, 1 / 24, 0.5];
  const generated = generateUniqueRandomCommanderUsername(existing, () => {
    const val = riggedValues[callCount] ?? 0.42;
    callCount++;
    return val;
  });
  assert.notEqual(generated.toLowerCase(), 'comandanteorion1000');
  assert.equal(generated, 'ComandanteVega5500');

  // Generating 100 random names produces 100 completely distinct names
  const pool = new Set<string>(existing.map((n) => n.toLowerCase()));
  for (let i = 0; i < 100; i++) {
    const nextName = generateUniqueRandomCommanderUsername(pool);
    assert.ok(nextName.length >= 6);
    assert.equal(pool.has(nextName.toLowerCase()), false);
    pool.add(nextName.toLowerCase());
  }
});

test('Pirate ships carry level-scaled Block (25 at Lv1, +15/level, reset to 25 at Lv1), drop 1 Block every 5 player hits, grant 90% remaining Block on destruction, steal +12% crystals, and crystal mines take +40% longer to regenerate', () => {
  assert.equal(PIRATE_LEVEL_1_BLOCKS, 25);
  assert.equal(PIRATE_BLOCKS_INCREMENT_PER_LEVEL, 15);
  assert.equal(PIRATE_HITS_PER_BLOCK_DROP, 5);
  assert.equal(PIRATE_DESTRUCTION_BLOCK_REWARD_RATIO, 0.9);

  // Level-scaled Block progression and reset to Lv1
  assert.equal(getPirateInitialBlocksForLevel(1), 25);
  assert.equal(getPirateInitialBlocksForLevel(2), 40);
  assert.equal(getPirateInitialBlocksForLevel(3), 55);
  assert.equal(getPirateInitialBlocksForLevel(10), 160);
  assert.equal(getPirateStatsForLevel(1).initialBlocks, 25);
  assert.equal(getPirateStatsForLevel(4).initialBlocks, 70);
  const nextAfterMax = getNextPirateLevelAfterCycle(10, 'destroyed');
  assert.equal(nextAfterMax, 1);
  assert.equal(getPirateInitialBlocksForLevel(nextAfterMax), 25);

  // Spawned pirate ship carries initial Block and +12% crystal cargo capacity
  const lv1Pirate = createPirateShipInstance({ slotIndex: 0, x: 5000, y: 5000, angle: 0, level: 1 });
  const lv3Pirate = createPirateShipInstance({ slotIndex: 1, x: 6000, y: 6000, angle: 0, level: 3 });
  assert.equal(lv1Pirate.pirateStoredBlocks, 25);
  assert.equal(lv1Pirate.pirateHitCounter, 0);
  assert.equal(lv1Pirate.cargoCapacity, 5600);
  assert.equal(lv3Pirate.pirateStoredBlocks, 55);

  // Every 5 player hits subtracts 1 Block from pirate and awards 1 Block to hitting player
  let pBlocks = 25;
  let pHits = 0;
  let playerEarnedFromHits = 0;
  for (let i = 1; i <= 12; i++) {
    const res = applyPlayerHitToPirateBlocks({ currentBlocks: pBlocks, currentHitCount: pHits });
    pBlocks = res.updatedBlocks;
    pHits = res.updatedHitCount;
    playerEarnedFromHits += res.blocksAwardedToAttacker;
    if (i === 4) {
      assert.equal(playerEarnedFromHits, 0);
      assert.equal(pBlocks, 25);
    }
    if (i === 5) {
      assert.equal(res.blocksAwardedToAttacker, 1);
      assert.equal(pBlocks, 24);
    }
    if (i === 10) {
      assert.equal(res.blocksAwardedToAttacker, 1);
      assert.equal(pBlocks, 23);
    }
  }
  assert.equal(playerEarnedFromHits, 2);
  assert.equal(pBlocks, 23);
  assert.equal(pHits, 12);

  // Pirate with 0 Block left awards 0 on 5th hit
  const zeroHit = applyPlayerHitToPirateBlocks({ currentBlocks: 0, currentHitCount: 4 });
  assert.equal(zeroHit.blocksAwardedToAttacker, 0);
  assert.equal(zeroHit.updatedBlocks, 0);

  // Destruction reward is 90% of pirate's remaining Block at that moment
  assert.equal(calculatePirateDestructionBlockReward(0), 0);
  assert.equal(calculatePirateDestructionBlockReward(20), 18);
  assert.equal(calculatePirateDestructionBlockReward(40), 36);
  assert.equal(calculatePirateDestructionBlockReward(23), 21);

  // +12% pirate crystal steal range (11..560)
  assert.equal(PIRATE_STEAL_MIN_CRYSTALS, 11);
  assert.equal(PIRATE_STEAL_MAX_CRYSTALS, 560);
  assert.equal(calculatePirateCrystalStealAmount(1000, 0), 11);
  assert.equal(calculatePirateCrystalStealAmount(1000, 0.99999), 560);

  // +40% crystal mine regeneration time + legacy persisted duration migration
  assert.equal(CRYSTAL_REGEN_DURATION_MS, 1_680_000);
  assert.equal(
    getCrystalNodeRegenDurationMs({
      id: 'c-old-1',
      baseId: 'b-old-1',
      x: 0,
      y: 0,
      remaining: 0,
      maxCapacity: 5000,
      depletedAt: 1000,
      regenDurationMs: 1_200_000,
    }),
    1_680_000
  );
  assert.equal(
    getCrystalNodeRegenDurationMs({
      id: 'c-old-10',
      baseId: 'b-old-10',
      x: 0,
      y: 0,
      remaining: 0,
      maxCapacity: 10000,
      depletedAt: 1000,
      regenDurationMs: 1_560_000,
    }),
    2_184_000
  );
  assert.equal(
    getCrystalNodeRegenDurationMs({
      id: 'c-old-20',
      baseId: 'b-old-20',
      x: 0,
      y: 0,
      remaining: 0,
      maxCapacity: 15000,
      depletedAt: 1000,
      regenDurationMs: 1_872_000,
    }),
    2_620_800
  );
});

test('War Mode surrender request is mutually exclusive while active, and allows new request only after resolution/cancellation', () => {
  const baseRoom: WarModeBattleRoom = {
    id: 'war-room-surrender-test',
    zoneId: 1,
    createdAt: 1_700_000_000_000,
    status: 'active',
    attackerLeaderId: 'p-att',
    attackerLeaderName: 'AtacanteAlfa',
    defenderLeaderId: 'p-def',
    defenderLeaderName: 'DefensorBeta',
    arenaBounds: { minX: 0, maxX: 10000, minY: 0, maxY: 10000, centerX: 5000, centerY: 5000 },
    participants: [
      {
        playerId: 'p-att',
        username: 'AtacanteAlfa',
        side: 'attackers',
        isLeader: true,
        baseId: 'b-att',
        savedHomeX: 1000,
        savedHomeY: 1000,
        battleX: 3000,
        battleY: 5000,
        joinedAt: 1_700_000_000_000,
        luminousPowerUntil: 0,
      },
      {
        playerId: 'p-def',
        username: 'DefensorBeta',
        side: 'defenders',
        isLeader: true,
        baseId: 'b-def',
        savedHomeX: 8000,
        savedHomeY: 5000,
        battleX: 8000,
        battleY: 5000,
        joinedAt: 1_700_000_000_000,
        luminousPowerUntil: 0,
      },
      {
        playerId: 'p-ally',
        username: 'AliadoGamma',
        side: 'defenders',
        isLeader: false,
        baseId: 'b-ally',
        savedHomeX: 9000,
        savedHomeY: 9000,
        battleX: 8700,
        battleY: 5000,
        joinedAt: 1_700_000_005_000,
        luminousPowerUntil: 0,
      },
    ],
    pendingWithdrawRequest: null,
  };

  // Before any request: both sides may request surrender
  assert.equal(canRequestWarModeWithdraw({ room: baseRoom, playerId: 'p-att' }).allowed, true);
  assert.equal(canRequestWarModeWithdraw({ room: baseRoom, playerId: 'p-def' }).allowed, true);

  // Attacker submits a surrender request
  const roomWithPending: WarModeBattleRoom = {
    ...baseRoom,
    pendingWithdrawRequest: {
      requesterId: 'p-att',
      requesterName: 'AtacanteAlfa',
      requesterSide: 'attackers',
      targetApproverId: 'p-def',
      targetApproverName: 'DefensorBeta',
      costBlocks: 500,
      requestedAt: 1_700_000_010_000,
      autoApproveAt: 1_700_000_010_000 + WAR_MODE_WITHDRAW_AUTO_APPROVE_TIMEOUT_MS,
    },
  };

  // While active, Defender CANNOT request surrender
  const defCheck = canRequestWarModeWithdraw({ room: roomWithPending, playerId: 'p-def' });
  assert.equal(defCheck.allowed, false);
  assert.equal(defCheck.reason, 'other_request_pending');
  assert.equal(defCheck.activeRequesterName, 'AtacanteAlfa');

  // Ally ALSO cannot submit a competing surrender request while one is active
  const allyCheck = canRequestWarModeWithdraw({ room: roomWithPending, playerId: 'p-ally' });
  assert.equal(allyCheck.allowed, false);
  assert.equal(allyCheck.reason, 'other_request_pending');

  // Requester cannot duplicate/reset their own active request
  const attCheck = canRequestWarModeWithdraw({ room: roomWithPending, playerId: 'p-att' });
  assert.equal(attCheck.allowed, false);
  assert.equal(attCheck.reason, 'own_request_pending');

  // Once cancelled/rejected (pendingWithdrawRequest = null), Defender can request surrender
  const roomAfterReject: WarModeBattleRoom = {
    ...roomWithPending,
    pendingWithdrawRequest: null,
  };
  assert.equal(canRequestWarModeWithdraw({ room: roomAfterReject, playerId: 'p-def' }).allowed, true);

  // While battle is concluding, surrender is not allowed
  const concludingRoom: WarModeBattleRoom = {
    ...baseRoom,
    status: 'concluding',
  };
  const conclCheck = canRequestWarModeWithdraw({ room: concludingRoom, playerId: 'p-att' });
  assert.equal(conclCheck.allowed, false);
  assert.equal(conclCheck.reason, 'battle_concluding');
});

test('Admin Mensaje private messaging targets a single player with a base and strictly isolates visibility from all other players', () => {
  const now = 1_760_000_000_000;
  const globalMsg = createAdminBroadcastMessageItem({
    id: 'msg-global-1',
    body: 'Mantenimiento programado para toda la galaxia.',
    nowMs: now,
  });
  const privateMsg = createAdminBroadcastMessageItem({
    id: 'msg-priv-1',
    body: 'Hola ComandanteOrion, este aviso es estrictamente privado para ti.',
    nowMs: now + 1000,
    targetPlayerId: 'player-orion',
    targetUsername: 'ComandanteOrion',
    targetBaseId: 'base-orion',
    targetBaseName: 'Estación Orión',
  });
  const scheduledPrivateMsg = createAdminBroadcastMessageItem({
    id: 'msg-priv-sched-2',
    body: 'Recordatorio privado futuro.',
    scheduledFor: now + 60_000,
    nowMs: now + 2000,
    targetPlayerId: 'player-orion',
    targetUsername: 'ComandanteOrion',
    targetBaseId: 'base-orion',
    targetBaseName: 'Estación Orión',
  });

  assert.equal(globalMsg.title, ADMIN_BROADCAST_DEFAULT_TITLE);
  assert.equal(globalMsg.targetPlayerId, undefined);
  assert.equal(privateMsg.title, ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE);
  assert.equal(privateMsg.targetPlayerId, 'player-orion');
  assert.equal(privateMsg.targetUsername, 'ComandanteOrion');
  assert.equal(privateMsg.targetBaseName, 'Estación Orión');
  assert.equal(scheduledPrivateMsg.status, 'pending');

  const allMsgs = normalizeAdminBroadcastMessages([globalMsg, privateMsg, scheduledPrivateMsg], now + 5000);

  // Anonymous / shared delta (viewerPlayerId = null): ONLY global message
  const publicOnly = filterAdminBroadcastMessagesForViewer(allMsgs, null, now + 5000);
  assert.deepEqual(publicOnly.map((m) => m.id), ['msg-global-1']);

  // Another player ('player-vega'): ONLY global message, NEVER Orion's private message
  const vegaVisible = filterAdminBroadcastMessagesForViewer(allMsgs, 'player-vega', now + 5000);
  assert.deepEqual(vegaVisible.map((m) => m.id), ['msg-global-1']);
  const vegaUnread = getPendingUnreadAdminBroadcastsForUser(allMsgs, [], now + 5000, 'player-vega');
  assert.deepEqual(vegaUnread.map((m) => m.id), ['msg-global-1']);

  // Targeted player ('player-orion'): receives BOTH global AND their own private message (excluding future pending)
  const orionUnread = getPendingUnreadAdminBroadcastsForUser(allMsgs, [], now + 5000, 'player-orion');
  assert.deepEqual(orionUnread.map((m) => m.id), ['msg-priv-1', 'msg-global-1']);

  // After scheduled timestamp passes, scheduled private message reaches ONLY Orion
  const orionUnreadLater = getPendingUnreadAdminBroadcastsForUser(
    allMsgs,
    ['msg-priv-1', 'msg-global-1'],
    now + 65_000,
    'player-orion'
  );
  assert.deepEqual(orionUnreadLater.map((m) => m.id), ['msg-priv-sched-2']);
  const vegaUnreadLater = getPendingUnreadAdminBroadcastsForUser(
    allMsgs,
    ['msg-global-1'],
    now + 65_000,
    'player-vega'
  );
  assert.deepEqual(vegaUnreadLater.map((m) => m.id), []);

  // Persist private message in encrypted Admin Vault
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-admin-priv-msg-'));
  try {
    const login = setupOrAuthenticateSingleAdmin({
      dataDir: tmpDir,
      username: 'admin',
      password: 'AdminPrivPass2026!',
    });
    assert.equal(login.authenticated, true);
    const saved = updateAdminBlockchainDashboardConfig({
      dataDir: tmpDir,
      sessionToken: login.sessionToken!,
      addAdminBroadcastMessage: {
        body: 'Mensaje confidencial de soporte.',
        targetPlayerId: 'player-orion',
        targetUsername: 'ComandanteOrion',
        targetBaseId: 'base-orion',
        targetBaseName: 'Estación Orión',
      },
    });
    assert.equal(saved.ok, true);
    assert.equal(saved.addedAdminBroadcastMessage?.targetPlayerId, 'player-orion');
    assert.equal(saved.addedAdminBroadcastMessage?.title, ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE);
    assert.equal(saved.config.adminBroadcastMessages?.length, 1);
    assert.equal(saved.config.adminBroadcastMessages?.[0].targetUsername, 'ComandanteOrion');
    assert.equal(saved.config.adminBroadcastMessages?.[0].targetBaseName, 'Estación Orión');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Titanus loot distribution guarantees 100% defeat and 80% flee payouts to eligible players with Hamilton remainder distribution and zero lost shares', () => {
  const rawPoints: Record<string, number> = {
    'player-a': 10,
    'player-b': 10,
    'player-c': 10,
    'faction-pirate': 500,
    'ghost-deleted': 250,
  };
  const eligible = filterEligibleTitanusAttackerPoints(
    rawPoints,
    new Set(['player-a', 'player-b', 'player-c'])
  );
  assert.deepEqual(Object.keys(eligible).sort(), ['player-a', 'player-b', 'player-c']);

  // 100 crystals & 10 blocks split evenly across 3 equal players -> zero units lost
  const defeatDist = calculateTitanusLootDistribution({
    attackerPoints: eligible,
    storedCrystals: 100,
    storedBlocks: 10,
    payoutRatio: 1.0,
  });
  const defeatEntries = Object.values(defeatDist.payouts);
  assert.equal(defeatEntries.length, 3);
  assert.equal(defeatDist.totalDistributedCrystals, 100);
  assert.equal(defeatDist.totalDistributedBlocks, 10);
  assert.equal(
    defeatEntries.reduce((s, x) => s + x.crystals, 0),
    100
  );
  assert.equal(
    defeatEntries.reduce((s, x) => s + x.blocks, 0),
    10
  );

  // 80% flee loot when Titanus leaves at <= 10% energy -> 80% of 10000 crystals & 500 blocks = 8000 / 400
  const fleeDist = calculateTitanusLootDistribution({
    attackerPoints: {
      'player-a': 75,
      'player-b': 25,
    },
    storedCrystals: 10_000,
    storedBlocks: 500,
    payoutRatio: 0.8,
  });
  assert.equal(fleeDist.totalDistributedCrystals, 8000);
  assert.equal(fleeDist.totalDistributedBlocks, 400);
  assert.equal(fleeDist.payouts['player-a']?.crystals, 6000);
  assert.equal(fleeDist.payouts['player-a']?.blocks, 300);
  assert.equal(fleeDist.payouts['player-b']?.crystals, 2000);
  assert.equal(fleeDist.payouts['player-b']?.blocks, 100);
});

test('Titanus returns after 5 hours by default after 3rd appearance and Admin can customize and persist this cooldown', () => {
  const defaultSched = createDefaultAdminSpecialShipsScheduleConfig();
  assert.equal(
    defaultSched.titanus.afterThirdAppearanceCooldownHours,
    DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS
  );
  assert.equal(DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS, 5);
  assert.equal(getEffectiveTitanusAfterThirdAppearanceCooldownMs(), 5 * 60 * 60 * 1000);

  try {
    setGlobalAdminSpecialShipsSchedule({
      ...defaultSched,
      titanus: {
        ...defaultSched.titanus,
        afterThirdAppearanceCooldownHours: 8.5,
      },
    });
    assert.equal(getEffectiveTitanusAfterThirdAppearanceCooldownMs(), 8.5 * 60 * 60 * 1000);
    assert.equal(getTitanusRespawnDelayMs(3), 8.5 * 60 * 60 * 1000);
    assert.equal(getTitanusRespawnDelayMs(6), 8.5 * 60 * 60 * 1000);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bless-titanus-3rd-cooldown-'));
    try {
      const login = setupOrAuthenticateSingleAdmin({
        dataDir: tmpDir,
        username: 'admin',
        password: 'TitanusCooldown2026!',
      });
      const updated = updateAdminBlockchainDashboardConfig({
        dataDir: tmpDir,
        sessionToken: login.sessionToken!,
        specialShipsSchedule: {
          ...defaultSched,
          titanus: {
            ...defaultSched.titanus,
            afterThirdAppearanceCooldownHours: 7,
          },
        },
      });
      assert.equal(updated.ok, true);
      assert.equal(updated.config.specialShipsSchedule?.titanus.afterThirdAppearanceCooldownHours, 7);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  } finally {
    setGlobalAdminSpecialShipsSchedule(defaultSched);
  }
});

test('Admin recurring messages support indefinite and fixed end times, re-appear on each cycle, and auto-translate ES/EN for players and Admin dashboard', async () => {
  const t0 = 1_800_000_000_000;

  // 1. Indefinite recurring message (every 30 minutes, no end time)
  const indefiniteMsg = createAdminBroadcastMessageItem({
    id: 'rec-indef-1',
    body: 'Mantenimiento programado de servidores hoy.',
    bodyEs: 'Mantenimiento programado de servidores hoy.',
    bodyEn: 'Scheduled server maintenance today.',
    sourceLang: 'es',
    isRecurring: true,
    recurrenceIntervalMinutes: 30,
    recurrenceHasEndTime: false,
    nowMs: t0,
  });
  assert.equal(indefiniteMsg.status, 'sent');
  assert.equal(indefiniteMsg.recurrenceCount, 1);
  assert.equal(indefiniteMsg.nextRecurrenceAt, t0 + 30 * 60 * 1000);
  assert.equal(getAdminBroadcastDismissKey(indefiniteMsg), 'rec-indef-1#r1');

  const esView = getLocalizedAdminBroadcastContent(indefiniteMsg, 'es');
  const enView = getLocalizedAdminBroadcastContent(indefiniteMsg, 'en');
  assert.equal(esView.title, ADMIN_BROADCAST_DEFAULT_TITLE);
  assert.equal(enView.title, ADMIN_BROADCAST_DEFAULT_TITLE_EN);
  assert.equal(esView.body, 'Mantenimiento programado de servidores hoy.');
  assert.equal(enView.body, 'Scheduled server maintenance today.');

  const dismissedKeys = [getAdminBroadcastDismissKey(indefiniteMsg)];
  assert.equal(
    getPendingUnreadAdminBroadcastsForUser([indefiniteMsg], dismissedKeys, t0 + 5_000, 'player-1').length,
    0
  );

  const after30m = processDueAdminBroadcastMessages([indefiniteMsg], t0 + 30 * 60 * 1000);
  assert.equal(after30m.anyNewlySent, true);
  assert.equal(after30m.messages[0].recurrenceCount, 2);
  assert.equal(after30m.messages[0].nextRecurrenceAt, t0 + 60 * 60 * 1000);
  assert.equal(getAdminBroadcastDismissKey(after30m.messages[0]), 'rec-indef-1#r2');
  const unreadCycle2 = getPendingUnreadAdminBroadcastsForUser(
    after30m.messages,
    dismissedKeys,
    t0 + 30 * 60 * 1000 + 1000,
    'player-1'
  );
  assert.equal(unreadCycle2.length, 1);

  // 2. Fixed end-time recurring message (every 10 minutes, ends after 25 minutes)
  const boundedMsg = createAdminBroadcastMessageItem({
    id: 'rec-bounded-1',
    body: 'Event active now!',
    bodyEs: '¡Evento activo ahora!',
    bodyEn: 'Event active now!',
    sourceLang: 'en',
    targetPlayerId: 'player-vip',
    targetUsername: 'CommanderVIP',
    isRecurring: true,
    recurrenceIntervalMinutes: 10,
    recurrenceHasEndTime: true,
    recurrenceEndsAt: t0 + 25 * 60 * 1000,
    nowMs: t0,
  });
  assert.equal(getLocalizedAdminBroadcastContent(boundedMsg, 'en').title, ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE_EN);
  assert.equal(boundedMsg.recurrenceCount, 1);
  assert.equal(boundedMsg.nextRecurrenceAt, t0 + 10 * 60 * 1000);

  const boundedStep2 = processDueAdminBroadcastMessages([boundedMsg], t0 + 10 * 60 * 1000);
  assert.equal(boundedStep2.messages[0].recurrenceCount, 2);
  assert.equal(boundedStep2.messages[0].nextRecurrenceAt, t0 + 20 * 60 * 1000);

  const boundedStep3 = processDueAdminBroadcastMessages(boundedStep2.messages, t0 + 20 * 60 * 1000);
  assert.equal(boundedStep3.messages[0].recurrenceCount, 3);
  assert.equal(boundedStep3.messages[0].nextRecurrenceAt, null);

  // 3. Long-text offline translator fallback produces both ES & EN without external network
  const translatedPair = await translateLongTextBothLanguages(
    'Hola comandante, protege tu base ahora.',
    2500,
    { disableExternal: true }
  );
  assert.equal(translatedPair.sourceLang, 'es');
  assert.ok(translatedPair.textEs.includes('Hola comandante'));
  assert.ok(translatedPair.textEn.toLowerCase().includes('hello'));

  // 4. Admin Dashboard English UI translations cover key Admin labels
  assert.equal(translateUiTextToEnglish('Dashboard de Administrador'), 'Admin Dashboard');
  assert.equal(
    translateUiTextToEnglish('Panel de Control del Administrador Único'),
    'Single Administrator Control Panel'
  );
  assert.equal(
    translateUiTextToEnglish('Regreso tras 3ra aparición (Horas)'),
    'Return After 3rd Appearance (Hours)'
  );
  assert.equal(
    translateUiTextToEnglish('Sin tiempo de terminado (Indefinido)'),
    'No End Time (Indefinite)'
  );
});





