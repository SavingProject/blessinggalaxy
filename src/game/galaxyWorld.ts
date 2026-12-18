import {
  AdminAccessCountdownConfig,
  AdminBroadcastMessageItem,
  AdminGameplayPricingConfig,
  AdminHttpsNginxConfig,
  AdminWarModeConfig,
  AdminUnitStatsConfig,
  WarModeBattleRoom,
  AdminRenderFpsOption,
  AdminSpecialShipsScheduleConfig,
  AwayModeScheduleConfig,
  BASE_INITIAL_PURCHASE_COST_BLOCKS,
  BASE_SEPARATION_DISTANCE,
  BASES_PER_ZONE,
  createDefaultAdminAccessCountdownConfig,
  createDefaultAdminHttpsNginxConfig,
  createDefaultAdminWarModeConfig,
  createDefaultAdminUnitStatsConfig,
  createDefaultAdminSpecialShipsScheduleConfig,
  DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
  DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
  DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
  DEFAULT_RENDER_2D_MODE_ENABLED,
  DEFAULT_RENDER_FPS,
  DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT,
  GalaxyClan,
  PlayerMenuPreferences,
  BaseAutoSuperWeaponConfig,
  BaseShapeType,
  BaseWaitlistTurnEntry,
  BLESS2_COURIER_SPEED,
  BLESS2_FACTION_OWNER_ID,
  BLESS2_SHIP_NAME,
  BLESS2_SPAWN_INTERVAL_MS,
  Bless2SectionPlaceAward,
  Bless2WinnerDispatchPlan,
  BLESS_FACTION_OWNER_ID,
  BLESS_SHIP_NAME,
  BLESS_STOP_WAIT_DURATION_MS,
  BLESS_TRAVEL_SPEED,
  BlessExchangeRewardResult,
  CruiserSpecialPowerId,
  createInitialCrystalBridgeForBase,
  CRYSTAL_DISTANCE_FROM_BASE_CENTER,
  CrystalNanobotBridgeState,
  CrystalNodeState,
  DEFENSE_CATALOG,
  DefenseTypeId,
  GALAXY_HEIGHT,
  GALAXY_WIDTH,
  GALAXY_ZONE_COUNT,
  GalaxyChatMessage,
  GalaxyMarketOrder,
  GalaxyMarketTransaction,
  GalaxyPlayerRankingsResult,
  GalaxyZoneSummary,
  generateZoneHexBaseCoords,
  getBaseMaxEnergy,
  getBless2CooldownForNextAppearanceMs,
  getBlessCooldownForNextUnitMs,
  getCrystalMineSpecsForBaseLevel,
  getDefenseStatsForBaseLevel,
  getEffectiveBlessFleetCount,
  getEffectiveBlessStopWaitDurationMs,
  getEffectivePirateMaxCount,
  getInitialPirateSpawnTimestamp,
  getPirateStatsForLevel,
  getShipStatsForLevel,
  getTestModeBotBehaviorProfile,
  getTitanusRespawnDelayMs,
  getTitanusStatsForLevel,
  getZoneBounds,
  getZoneIdForBaseIndex,
  getZoneIdForPoint,
  INITIAL_PLAYER_BLOCKS,
  INITIAL_PLAYER_CRYSTALS,
  normalizeZoneId,
  PIRATE_FACTION_OWNER_ID,
  PIRATE_MAX_BASES_ROBBED,
  PIRATE_MAX_COUNT,
  PIRATE_MIN_LEVEL,
  PIRATE_NORMAL_SPEED,
  PIRATE_SHIP_NAMES,
  PIRATE_STEAL_MAX_CRYSTALS,
  rollInitialBasePurchaseKit,
  SHIP_CATALOG,
  ShipTypeId,
  SuperWeaponId,
  TestModeBotDifficulty,
  TITANUS_ACCURACY,
  TITANUS_BIG_CANNON_MAX_ENERGY,
  TITANUS_EVASION,
  TITANUS_FACTION_OWNER_ID,
  TITANUS_GREEN_PLASMA_CANNON_COUNT,
  TITANUS_GREEN_PLASMA_POWER,
  TITANUS_MAX_ENERGY,
  TITANUS_MINI_LASER_COUNT,
  TITANUS_MIN_LEVEL,
  TITANUS_NORMAL_SPEED,
  TITANUS_SHIP_NAME,
  TITANUS_SOLAR_PLASMA_COUNT,
  TITANUS_SPHERE_DURATION_MS,
  TOTAL_STAR_BASES,
  AdminRafagasDisparosConfig,
  createDefaultAdminRafagasDisparosConfig,
} from './rules';

export interface StoredSuperWeaponInstance {
  id: string;
  typeId: SuperWeaponId;
  level: number; // 1..3 (+25% poder por nivel)
  purchasedAt: number;
  remainingUses?: number; // Hasta 10 usos por Super Arma
  maxUses?: number;
  cooldownUntil?: number | null; // Tiempo individual de 2 minutos luego de usar esta Super Arma para volver a usarla
}

export interface ActiveSuperWeaponNanobot {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  orbitAngleRad: number;
  orbitRadius: number;
}

export interface ActiveBaseSuperWeaponInstance {
  id: string;
  typeId: SuperWeaponId;
  level: number; // 1..3 (+25% poder por nivel)
  remainingUses?: number;
  activatedAt: number;
  emergenceEndsAt: number; // activatedAt + 3000 ms (rayo de luz con destellos y plasma durante 3s)
  expiresAt: number; // emergenceEndsAt + 60000 ms (1 minuto activo)
  vanishEndsAt: number; // expiresAt + 1500 ms (destello en la misma arma al desaparecer)
  phase: 'emerging' | 'active' | 'vanishing';
  mountAngleRad: number; // Extremidad aleatoria de la base donde queda adherida como parte de la base
  aimAngleRad: number; // Rotación en su eje apuntando a los enemigos
  rangeThreshold: number; // Umbral de alcance 10% mayor al umbral de alcance de la base al activarse
  // Campos de Lanzamisiles Orbital (10 misiles en 3s uno tras otro, 5s descanso)
  burstMissilesFired?: number;
  lastMissileFiredAt?: number;
  nextBurstStartsAt?: number;
  // Campos de Torre de Congelación (ondas criogénicas cada 10s, hasta 10 naves, -30% velocidad/disparo por 5s)
  lastCryoWaveFiredAt?: number;
  // Campos de Torre de Nanorreparación (7 nanobots luminosos tamaño 14, reparan 3 vida/seg * nivel durante 10s, regresan y salen 5s después)
  nanoPhase?: 'repairing' | 'returning' | 'resting';
  nanoPhaseStartedAt?: number;
  nanoPhaseEndsAt?: number;
  lastNanoHealTickAt?: number;
  nanobots?: ActiveSuperWeaponNanobot[];
  // Campos de Destructor Lazer (láser continuo brillante que se mueve de lado a lado 4s dañando hasta 15 naves, cada 10s después del primer disparo)
  laserFiringStartedAt?: number | null;
  laserFiringEndsAt?: number | null;
  nextLaserFireAt?: number;
  laserSweepCenterAngle?: number;
  laserCurrentAngle?: number;
  laserTargetX?: number;
  laserTargetY?: number;
  laserDamagedShipIds?: string[];
  lastLaserTickAt?: number;
  // Campos de Atomic Plasma (mira roja manual, carga 4s drenando 80% Crystal con mín. 50,000 Crystal, cometa 20->70->850 u/s, cúpula 30->100->400 u/s hasta 15,000 u, fade 4s -70%)
  atomicPlasmaState?: 'ready_to_aim' | 'charging' | 'flying' | 'expanding' | 'fading';
  atomicPlasmaTargetX?: number;
  atomicPlasmaTargetY?: number;
  atomicPlasmaChargeStartedAt?: number | null;
  atomicPlasmaChargeEndsAt?: number | null;
  atomicPlasmaCrystalTotalToConsume?: number;
  atomicPlasmaCrystalConsumedSoFar?: number;
  atomicPlasmaLaunchedAt?: number | null;
  atomicPlasmaProjectileX?: number;
  atomicPlasmaProjectileY?: number;
  atomicPlasmaProjectileSpeed?: number;
  atomicPlasmaImpactAt?: number | null;
  atomicPlasmaDomeRadius?: number;
  atomicPlasmaMaxDomeRadius?: number;
  atomicPlasmaDomeSpeed?: number;
  atomicPlasmaFadeStartedAt?: number | null;
  atomicPlasmaFadeEndsAt?: number | null;
  atomicPlasmaLastDamageTickByTargetId?: Record<string, number>;
}

export interface ActiveAntiAtomicShieldState {
  id: string;
  level: number;
  activatedAt: number;
  expiresAt: number;
  remainingUses: number;
  maxUses: number;
  autoTriggeredByAtomicShot?: boolean;
  linkedAtomicShotBaseId?: string | null;
}

export interface BaseDefenseInstance {
  id: string;
  typeId: DefenseTypeId;
  level?: number;
  placement: 'attached' | 'perimeter';
  angleRad: number;
  aimAngleRad?: number;
  distance: number;
  energy: number;
  maxEnergy: number;
  lastFiredAt: number;
  upgradeStartedAt?: number | null;
  upgradeCompletesAt?: number | null;
  upgradeTargetLevel?: number | null;
}

export interface ShipInstance {
  id: string;
  ownerId: string;
  ownerName: string;
  baseId: string;
  zoneId?: number;
  typeId: ShipTypeId;
  level: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  energy: number;
  maxEnergy: number;
  power: number;
  speed: number;
  evasion: number;
  accuracy: number;
  order:
    | 'defend'
    | 'harvest'
    | 'attack_base'
    | 'attack_move'
    | 'patrol'
    | 'orbit_base'
    | 'move';
  targetBaseId: string | null;
  targetX: number | null;
  targetY: number | null;
  patrolStartX?: number | null;
  patrolStartY?: number | null;
  patrolEndX?: number | null;
  patrolEndY?: number | null;
  patrolDirection?: 'to_end' | 'to_start';
  patrolUntil?: number | null;
  cargoCrystals: number;
  cargoCapacity: number;
  miningStartedAt?: number | null;
  depositingStartedAt?: number | null;
  equippedPowers: CruiserSpecialPowerId[];
  activePowerId: CruiserSpecialPowerId | null;
  activePowerUntil: number;
  powerCooldownUntil: Record<string, number>;
  lastAttackAt: number;
  lastUnderFireAt?: number;
  lastAttackerShipId?: string | null;
  lastAttackerBaseId?: string | null;
  isDisengagingMove?: boolean;
  stationarySince?: number | null;
  lastStationaryAnchorX?: number;
  lastStationaryAnchorY?: number;
  upgradeStartedAt?: number | null;
  upgradeCompletesAt?: number | null;
  upgradeTargetLevel?: number | null;
  // Efecto criogénico de Torre de Congelación (30% más lento en todo lo que hace, incluyendo lo que dispara, durante 5 segundos)
  frozenUntil?: number | null;
  // Estado de disparo por ráfagas (cuando la sección Admin "Ráfagas disparos" está activa)
  burstShotsRemaining?: number;
  burstReloadUntil?: number;
  // Campos exclusivos de Naves Piratas (no pertenecen a ningún jugador)
  isPirate?: boolean;
  pirateSlotIndex?: number;
  pirateName?: string;
  pirateState?: 'roaming' | 'raiding_base' | 'fleeing';
  pirateRoamingAngle?: number;
  pirateStealStartedAt?: number | null;
  piratePlannedStealAmount?: number;
  pirateBasesRobbed?: number;
  pirateConsideredBaseIds?: string[];
  pirateAlertedBaseIds?: string[];
  pirateBoosterActive?: boolean;
  pirateSpawnedAt?: number;
  pirateStoredBlocks?: number;
  pirateHitCounter?: number;
  lastShortLaserAt?: number;
  // Campos exclusivos de la Super Nave Titanus
  isTitanus?: boolean;
  titanusBigCannonEnergy?: number;
  titanusBigCannonMaxEnergy?: number;
  titanusStoredBlocks?: number;
  titanusPhase?: 'roaming' | 'low_hp_charging' | 'low_hp_fleeing' | 'timeout_fleeing';
  titanusLowHpChargeStartedAt?: number | null;
  titanusSpawnedAt?: number;
  titanusTimeoutFleeStartedAt?: number | null;
  titanusTimeoutStartX?: number;
  titanusTimeoutStartY?: number;
  titanusSuperRayChargeStartedAt?: number | null;
  titanusSuperRayTargetAngle?: number;
  titanusLastGreenPlasmaAt?: number;
  titanusLastSolarPlasmaAt?: number;
  titanusLastMiniLaserAt?: number;
  titanusLastSuperRayAt?: number;
  titanusLowHpLootDistributed?: boolean;
  titanusDefeatLootDistributed?: boolean;
  titanusImpactPointsByPlayer?: Record<string, { playerId: string; playerName: string; points: number }>;
  titanusDirectionChangedAt?: number | null;
  titanusLastCourseDecisionAt?: number;
  // Ángulos de apunte independientes para las armas de Titanus además del Cañón Grande (4 cañones verdes, 6 lanzadores solares, 10 láseres cortos)
  titanusGreenCannonAngles?: number[];
  titanusSolarLauncherAngles?: number[];
  titanusMiniLaserAngles?: number[];
  // Campos exclusivos de la Nave de Intercambios "Bless" y sus entregas protegidas
  isBlessCarrier?: boolean;
  blessUnitIndex?: number; // 0, 1, 2 (de las 3 naves Bless en secuencia)
  blessPhase?: 'stopped' | 'traveling' | 'departing';
  blessCurrentStop?: number; // 1..5
  blessPhaseStartedAt?: number;
  blessPhaseEndsAt?: number;
  blessShieldFlashUntil?: number; // Campo anti-disparo semi-transparente cuando algún disparo pasa cerca o intenta impactarla
  blessProtectedTransit?: boolean; // Cubierta de plasma semi-transparente anti-ataques mientras la nave intercambiada viaja hacia la base compradora
  blessDeliveryBaseId?: string | null;
  // Campos exclusivos de la Nave de Recompensas del Ranking "Bless 2" (cada 24 horas)
  isBless2Carrier?: boolean;
  // Campos de Salto Galáctico ("Salto G" · desaparece en el origen y aparece en el destino a los 3 segundos)
  jumpStartedAt?: number | null;
  jumpArrivesAt?: number | null;
  jumpingFromX?: number | null;
  jumpingFromY?: number | null;
  jumpingToX?: number | null;
  jumpingToY?: number | null;
  jumpAppearEffectUntil?: number | null;
}

export interface BlessDefenseCourierInstance {
  id: string;
  blessShipId: string;
  buyerPlayerId: string;
  buyerPlayerName: string;
  targetBaseId: string;
  defenseTypeId: DefenseTypeId;
  phase: 'outbound' | 'returning';
  x: number;
  y: number;
  angle: number;
  speed: number;
  spawnedAt: number;
}

export interface BlessPendingExchangeDispatch {
  id: string;
  blessShipId: string;
  blessShipX?: number;
  blessShipY?: number;
  buyerPlayerId: string;
  buyerPlayerName: string;
  targetBaseId: string;
  dispatchAt: number;
  reward: BlessExchangeRewardResult;
}

export interface BlessWorldState {
  phase: 'cooldown' | 'stopped' | 'traveling' | 'departing';
  currentUnitIndex: number; // 0, 1, 2 (3 naves Bless en ciclo secuencial; solo 1 activa al mismo tiempo)
  cycleCount: number;
  recentCycleSpawnPoints: Array<{ x: number; y: number }>;
  nextSpawnAt: number;
  activeShipId: string | null;
  currentStop: number; // 1..5
  phaseStartedAt: number | null;
  phaseEndsAt: number | null;
  alertedPlayerIds: string[]; // Jugadores que ya recibieron la alerta azul durante la aparición/paradas de esta nave Bless
  inRangeRevealedPlayerIds?: string[]; // Jugadores que han estado en el rango de distancia de esta nave Bless (la ventanita permanece visible hasta que la nave desaparece)
  exchangesByPlayer?: Record<string, Record<string, number>>; // Límite por usuario y por aparición: máximo 2 veces cada segmento (50, 150, 350)
  crystalsReceived: number;
  couriers: BlessDefenseCourierInstance[];
  pendingDispatches: BlessPendingExchangeDispatch[];
}

export interface Bless2RewardCourierInstance {
  id: string;
  bless2ShipId: string;
  winnerPlayerId: string;
  winnerPlayerName: string;
  targetBaseId: string;
  targetBaseName: string;
  targetBaseX: number;
  targetBaseY: number;
  rewardBlocks: number;
  awards: Bless2SectionPlaceAward[];
  phase: 'outbound' | 'returning';
  x: number;
  y: number;
  angle: number;
  speed: number; // 500 u/s
  spawnedAt: number;
  deliveredAt?: number | null;
}

export interface Bless2WorldState {
  phase: 'cooldown' | 'delivering';
  cycleCount: number;
  nextSpawnAt: number;
  activeShipId: string | null;
  spawnedAt: number | null;
  shipX: number;
  shipY: number;
  couriers: Bless2RewardCourierInstance[];
  dispatchesByPlayer: Record<string, Bless2WinnerDispatchPlan>;
  alertedPlayerIds: string[];
}

export interface TitanusSuperRayInstance {
  id: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  angle: number;
  spawnedAt: number;
  distanceTraveled: number;
  radius: number;
  titanusLevel?: number;
  firstBaseImpactAt?: number | null;
  hitEntityLastTickAt: Record<string, number>;
}

export interface TitanusWorldState {
  phase: 'cooldown' | 'sphere_warning' | 'active';
  cycleId?: number;
  nextSpawnLevel?: number;
  lastCycleEndedAt?: number | null;
  lastCycleOutcome?: 'destroyed' | 'fled_low_hp' | 'departed_timeout' | null;
  nextSphereStartAt: number;
  sphereStartedAt: number | null;
  sphereEndsAt: number | null;
  sphereX: number;
  sphereY: number;
  activeShipId: string | null;
  activeSince: number | null;
  carriedOverCrystals: number;
  carriedOverBlocks: number;
  impactPointsByPlayer: Record<string, { playerId: string; playerName: string; points: number }>;
  superRays: TitanusSuperRayInstance[];
  lastEventMessage?: string | null;
}

export interface PirateSlotSchedule {
  slotIndex: number;
  pirateName: string;
  nextSpawnAt: number;
  activeShipId: string | null;
  nextSpawnLevel?: number;
}

export interface PendingShipBuild {
  id: string;
  ownerId: string;
  ownerName: string;
  baseId: string;
  typeId: ShipTypeId;
  startedAt: number;
  completesAt: number;
  durationMs: number;
}

export interface PendingDefenseBuild {
  id: string;
  typeId: DefenseTypeId;
  placement: 'attached' | 'perimeter';
  angleRad: number;
  distance: number;
  startedAt: number;
  completesAt: number;
  durationMs: number;
}

export interface StarBaseInstance {
  id: string;
  index: number;
  zoneId?: number;
  name: string;
  ownerId: string | null;
  ownerName: string | null;
  isAiFaction: boolean;
  level: number;
  x: number;
  y: number;
  shape: BaseShapeType;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  energy: number;
  maxEnergy: number;
  isDestroyed?: boolean;
  destroyedAt?: number | null;
  rebuildStartedAt?: number | null;
  rebuildCompletesAt?: number | null;
  attackerPoints?: Record<string, number>;
  lastAttackedAt?: number | null;
  flagId?: string | null;
  flagOffsetX?: number;
  flagOffsetY?: number;
  flagShowOnShips?: boolean;
  truceUntil?: number | null;
  awayModeUntil?: number | null;
  storedCrystals: number;
  freeRenameUsed: boolean;
  crystalNode: CrystalNodeState;
  crystalBridge?: CrystalNanobotBridgeState | null;
  defenses: BaseDefenseInstance[];
  superWeapons?: StoredSuperWeaponInstance[];
  activeSuperWeapon?: ActiveBaseSuperWeaponInstance | null;
  activeAntiAtomicShield?: ActiveAntiAtomicShieldState | null;
  galacticJumps?: number; // Cantidad de Saltos Galácticos ("Salto G") disponibles
  superWeaponCooldownUntil?: number | null; // Compatibilidad heredada
  autoSuperWeaponConfig?: BaseAutoSuperWeaponConfig; // Configuración de uso automático al azar de super armas de defensa (deshabilitado por defecto)
  shipBuildQueue?: PendingShipBuild[];
  defenseBuildQueue?: PendingDefenseBuild[];
  upgradeStartedAt?: number | null;
  upgradeCompletesAt?: number | null;
  upgradeTargetLevel?: number | null;
  acquireCostBlocks: number;
  // Reserva temporal de 3 días para el usuario en turno de la Lista de Espera cuando se libera la base
  reservedForWaitlistPlayerId?: string | null;
  reservedForWaitlistPlayerName?: string | null;
  reservedForWaitlistExpiresAt?: number | null;
  // Restauración del 50% de la base por el Clan (1,500 Block pagados equitativamente por los miembros del clan, restando solo 50% al usuario destruido)
  clanRebuild50PaidByClanId?: string | null;
  clanRebuild50PaidAmountBlocks?: number;
  clanRebuild50PaidAt?: number | null;
  // Proyección en mapa normal cuando la base está actualmente dentro de una Sala de Batalla activa (Modo Guerra)
  inBattleZone?: boolean;
  activeBattleRoomId?: string | null;
}

export interface PlayerAccount {
  id: string;
  username: string;
  passwordHash: string;
  blocks: number; // Moneda Block (empieza con 200)
  crystals: number; // Cristales energéticos azules
  baseId: string | null;
  zoneId?: number | null;
  clanId?: string | null; // ID del Clan al que pertenece en su zona (máx. 6 clanes por zona, máx. 5 jugadores por clan)
  hasClanPermit?: boolean; // Permiso de Clanes comprado (50,000 Block + 50,000 Crystal por defecto, editable por el Admin)
  authorizesClanBaseRestore?: boolean; // Autorización de aporte equitativo del 50% para restaurar bases destruidas del clan
  unlockedCruiserPowers: CruiserSpecialPowerId[];
  alliedPlayerIds: string[];
  declaredWarOnIds?: string[];
  truceUntil?: number | null; // Campo magnético de tregua por 4 días cuando es nuevo y juega por primera vez
  truceBroken?: boolean;
  pendingAllianceRequestsFrom: string[];
  kills: number;
  destroyedUnitsCount?: number; // Cantidad de naves y defensas destruidas (Ranking y Bless 2)
  basesConquered: number;
  battleScore?: number; // Puntuación en el Ranking de Batallas (20 pts solo; 10, 7, 5, 3, 1 pts por lugar de daño al destruir base)
  createdAt: number;
  lastSeenAt: number;
  isOnline: boolean;
  // Vinculación de wallet y bóveda de recursos encriptadas (AES-256-GCM + HMAC-SHA256 anti-manipulación)
  walletMode?: 'external' | 'ingame' | null;
  encryptedInGameWalletVault?: string | null;
  encryptedWalletBinding?: string | null;
  connectedWalletMasked?: string | null;
  securitySeal?: string | null;
  encryptedResourceVault?: string | null;
  // Opción en el Hangar de Flota (desactivada por defecto): regreso automático a 300u de la base si la nave lleva >7h sin moverse a >3000u de distancia
  autoReturnIdleShips?: boolean;
  // Marca de tiempo del último mensaje enviado en el chat en vivo (cooldown de 3 segundos por jugador)
  lastChatSentAt?: number;
  // Seguimiento de cuenta sin token, ni base, ni block, ni naves, ni defensas (advertencia en bandeja de entrada y eliminación automática a los 5 días)
  emptyAccountSince?: number | null;
  emptyAccountWarningSent?: boolean;
  // Dirección de MetaMask vinculada para inicio de sesión directo y acceso dual (MetaMask + Usuario/Clave)
  metamaskAddress?: string | null;
  hasCustomUsername?: boolean;
  hasPasswordSet?: boolean;
  // Block comprados en la sección de intercambio del Menú Principal (reembolsables al mismo precio exacto de compra por el Token configurado)
  mainMenuPurchasedBlocks?: number;
  mainMenuPurchaseRateBlocksPerToken?: number;
  lastAtomicPlasmaUsedAt?: number | null;
  lastAtomicPlasmaPurchasedAt?: number | null;
  galacticJumps?: number; // Cantidad comprada de Saltos Galácticos ("Salto G") en Super Armas
  // Modo Ausente (Cúpula de protección anti-ataques: 4h gratis/día conservable hasta 2 veces al día, horas extra a 4,200 Block/h con 85% repartido en la zona, requisito 3h sin combate o programación automática)
  awayModeUntil?: number | null;
  awayModeFreePortionEndsAt?: number | null;
  awayModeDayKey?: string | null;
  awayModeFreeRemainingMs?: number;
  awayModeFreePausesUsedToday?: number;
  lastPvpCombatAt?: number | null;
  awayModeScheduled?: AwayModeScheduleConfig | null;
  // Preferencias del menú y ajustes de interfaz guardados en la cuenta del jugador para persistir en cualquier dispositivo
  menuPreferences?: PlayerMenuPreferences | null;
  // Base Gratis (1 sola vez por usuario/equipo/IP) y bloqueo temporal de venta de Block en el Exchange hasta su primera compra de Block
  hasClaimedFreeBase?: boolean;
  exchangeSellBlocksLocked?: boolean;
  hasPurchasedBlocksInExchange?: boolean;
  // Wallet interna DIVI Mainnet y control de venta cruzada de Block comprados con DIVI
  diviPublicAddress?: string | null;
  diviPurchasedBlocks?: number;
  unlockedSellExchangeAssetKeys?: string[];
}

export interface CombatEventFX {
  id: string;
  timestamp: number;
  zoneId?: number;
  /** ID de la Sala de Batalla en Modo Guerra a la que pertenece este efecto (null/undefined = mapa abierto). */
  battleRoomId?: string | null;
  type:
    | 'laser'
    | 'solar_lance'
    | 'emerald_beam'
    | 'torpedo'
    | 'cruiser_salvo'
    | 'pirate_plasma_ball'
    | 'pirate_short_laser'
    | 'titanus_green_plasma'
    | 'titanus_solar_plasma'
    | 'titanus_mini_laser'
    | 'titanus_super_ray_flash'
    | 'titanus_vanish_ray'
    | 'bless2_vanish_flash'
    | 'super_orbital_missile'
    | 'super_freezing_wave'
    | 'super_nano_repair_deploy'
    | 'super_laser_beam'
    | 'super_atomic_plasma_charge'
    | 'super_atomic_plasma_launch'
    | 'super_atomic_plasma_impact'
    | 'super_weapon_vanish_flash'
    | 'base_missile'
    | 'kinetic_shot'
    | 'plasma_bolt'
    | 'ion_bolt'
    | 'nova_blast'
    | 'explosion'
    | 'defense_destruction'
    | 'base_destruction';
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  shipTypeId?: ShipTypeId;
  defenseTypeId?: DefenseTypeId;
  targetBaseId?: string;
  shooterAngle?: number;
  shooterSize?: number;
  color: string;
  secondaryColor?: string;
  damage: number;
  evaded: boolean;
}

export interface LiveUpdateRecord {
  id: string;
  version: string;
  title: string;
  description: string;
  appliedAt: number;
  crystalYieldMultiplier: number;
  combatSpeedMultiplier: number;
}

export interface AttackHistoryRecord {
  id: string;
  timestamp: number;
  attackerId: string;
  attackerName: string;
  attackerBaseId: string | null;
  attackerBaseName: string | null;
  attackerBaseX: number | null;
  attackerBaseY: number | null;
  defenderId: string;
  defenderName: string;
  defenderBaseId: string | null;
  defenderBaseName: string | null;
  defenderBaseX: number | null;
  defenderBaseY: number | null;
  targetKind: 'base' | 'fleet';
}

export interface GalaxyMessage {
  id: string;
  timestamp: number;
  recipientId: string;
  senderId: string;
  senderName: string;
  subject: string;
  body: string;
  category:
    | 'war_declared'
    | 'war_suspended'
    | 'alliance'
    | 'alliance_request'
    | 'pirate_alert'
    | 'titanus_alert'
    | 'bless_alert'
    | 'system';
  urgent: boolean;
  read: boolean;
  alertDismissed: boolean;
  relatedBaseId: string | null;
  relatedBaseName: string | null;
  relatedBaseX: number | null;
  relatedBaseY: number | null;
  isPlayerDirectMessage?: boolean;
}

export interface GalaxyWorldState {
  schemaRev?: number;
  version: string;
  createdAt: number;
  lastSavedAt: number;
  tickCount: number;
  crystalYieldMultiplier: number;
  combatSpeedMultiplier: number;
  liveUpdates: LiveUpdateRecord[];
  players: Record<string, PlayerAccount>;
  bases: StarBaseInstance[];
  ships: ShipInstance[];
  clans?: GalaxyClan[];
  pirateSchedule?: PirateSlotSchedule[];
  titanusState?: TitanusWorldState;
  blessState?: BlessWorldState;
  bless2State?: Bless2WorldState;
  // Estados independientes por Zona (1..8) para Naves Piratas, Titanus, Bless y Bless 2
  pirateScheduleByZone?: Record<number, PirateSlotSchedule[]>;
  titanusByZone?: Record<number, TitanusWorldState>;
  blessByZone?: Record<number, BlessWorldState>;
  bless2ByZone?: Record<number, Bless2WorldState>;
  // Metadatos enviados al cliente para su zona activa, canal activo (mapa abierto vs sala de batalla), selección de zona y ranking universal
  activeZoneId?: number;
  activeChannelId?: string;
  zoneSummaries?: GalaxyZoneSummary[];
  universalRankings?: GalaxyPlayerRankingsResult;
  recentCombatFX: CombatEventFX[];
  attackHistory?: AttackHistoryRecord[];
  messages?: GalaxyMessage[];
  chatMessages?: GalaxyChatMessage[];
  marketOrders?: GalaxyMarketOrder[];
  marketHistory?: GalaxyMarketTransaction[];
  baseWaitlistQueue?: BaseWaitlistTurnEntry[];
  // FPS de renderizado configurados por el Admin (60 | 45 | 30, por defecto 60)
  renderFps?: AdminRenderFpsOption;
  // Sincronización delta-only de naves por WebSocket (por defecto true, editable por el Admin)
  wsShipDeltaOnlyEnabled?: boolean;
  // Si está activo (por defecto true) o desactivado por el Admin el acceso/conexión a MetaMask u otra wallet externa
  externalWalletEnabled?: boolean;
  // Si está activa (por defecto false) por permiso del Admin la Wallet Interna DIVI Mainnet y su uso en el Exchange
  diviWalletEnabledForUsers?: boolean;
  // Controles manuales del Admin para activar (true) o desactivar (false) cada Zona (1..6) aunque esté llena o no la zona anterior
  zoneActivationOverrides?: Record<number, boolean | null>;
  // Precios y tiempo de actualización de la Base + precios y consumo de las Super Armas + precios de Clanes configurados por el Admin
  gameplayPricing?: AdminGameplayPricingConfig;
  // Modo Memoria RAM + Servidor Oficial (sin persistencia local innecesaria en localStorage/sessionStorage, por defecto true)
  ramServerOnlyModeEnabled?: boolean;
  // Modo 2D plano ultraligero (en vez de 2.5D) activable por el Admin para máximo rendimiento y fluidez
  render2DModeEnabled?: boolean;
  // Pestaña y botón MONITOREO exclusivo del Admin en su dashboard (por defecto false)
  performanceMonitorEnabled?: boolean;
  // Sección y botón Websocket2 en el Admin para combate fluido y sincronizado en tiempo real (por defecto false)
  websocket2Enabled?: boolean;
  // Función en el Admin (por defecto false) para que el juego se adapte a pantallas de celular, tablet o semejantes
  mobileAdaptiveModeEnabled?: boolean;
  // Botón websocket3 en el Admin para Arquitectura Multihilo con Web Workers (Worker 1 Comunicaciones, Worker 2 Simulación/Movimiento, Worker 3 Renderizado OffscreenCanvas, por defecto false)
  websocket3Enabled?: boolean;
  // Botón arreglo disparos en el Admin para solucionar la fluidez en las batallas para que los disparos y lo que sucede no tenga pausas (por defecto false)
  arregloDisparosEnabled?: boolean;
  // Sección Ráfagas disparos en Admin (deshabilitado por defecto): soluciona disparos invisibles en batallas grupales/defensas y permite editar ráfagas, recarga e intervalo entre disparos por nave
  rafagasDisparos?: AdminRafagasDisparosConfig;
  // Segmento Configuración HTTPS en Admin (desactivado por defecto): combinación WebSocket + HTTPS + Nginx + limpieza automática de memoria en tiempo real
  httpsConfig?: AdminHttpsNginxConfig;
  // Segmento Modo Guerra del Juego en Admin (desactivado por defecto): salas de batalla aisladas (7000u atacante con poder luminoso, aliados de clan a 700u hasta 3v3, límite 2000u, vista superior hasta 0.14x fuera de batalla)
  warModeConfig?: AdminWarModeConfig;
  // Salas/escenarios de batalla activos del Modo Guerra (desaparecen al culminar la batalla)
  activeBattleRooms?: WarModeBattleRoom[];
  // Segmento de conteo regresivo en Admin (por defecto desactivado; cuando está activado nadie puede acceder al juego hasta terminar, y al terminar se deshabilita automáticamente)
  accessCountdown?: AdminAccessCountdownConfig;
  // Botón para optimización gráfico en el Admin (por defecto false = inactivo; reduce el peso de la imagen de fondo del espacio hasta un 85% menos o porcentaje editable)
  graphicOptimizationEnabled?: boolean;
  spaceBgWeightReductionPercent?: number;
  // Mensajes informativos enviados o programados por el Administrador desde el segmento Mensaje (/admin)
  adminBroadcastMessages?: AdminBroadcastMessageItem[];
  // Configuración editable en Admin de veces que aparecen, cada qué tiempo y tiempo de duración de Titanus, Naves Piratas, Nave Bless y Nave Bless 2
  specialShipsSchedule?: AdminSpecialShipsScheduleConfig;
  // Configuración editable en Admin de estadísticas de defensas y naves de guerra + movimiento en batalla (-65%) y radio (+25%)
  unitStatsConfig?: AdminUnitStatsConfig;
}

const BASE_PREFIXES = [
  'Aegis', 'Valkyria', 'Hyperion', 'Zenith', 'Krono', 'Astral', 'Solarix', 'Vortex',
  'Orion', 'Nebula', 'Polaris', 'Cygnus', 'Draconis', 'Lyra', 'Vega', 'Altair',
  'Sirius', 'Centauri', 'Andromeda', 'Pegasus', 'Cassiopeia', 'Perseus', 'Phoenix', 'Hydra',
  'Titan', 'Helios', 'Selene', 'Nova', 'Quasar', 'Pulsar',
];

const BASE_SUFFIXES = [
  'Prime', 'Bastion', 'Citadel', 'Nexus', 'Sanctum', 'Outpost', 'Core', 'Spire',
  'Horizon', 'Vanguard', 'Aethel', 'Reach', 'Gate', 'Forge', 'Crown',
];

const BASE_SHAPES: BaseShapeType[] = [
  'citadel',
  'bastion',
  'nexus',
  'fortress',
  'orbital_ring',
  'spire',
];

const COLOR_PALETTES: Array<{ primary: string; secondary: string; glow: string }> = [
  { primary: '#2563eb', secondary: '#93c5fd', glow: '#38bdf8' },
  { primary: '#10b981', secondary: '#a7f3d0', glow: '#34d399' },
  { primary: '#f59e0b', secondary: '#fde68a', glow: '#fbbf24' },
  { primary: '#9333ea', secondary: '#e9d5ff', glow: '#c084fc' },
  { primary: '#dc2626', secondary: '#fecaca', glow: '#f87171' },
  { primary: '#0891b2', secondary: '#cffafe', glow: '#22d3ee' },
  { primary: '#db2777', secondary: '#fbcfe8', glow: '#f472b6' },
  { primary: '#4f46e5', secondary: '#c7d2fe', glow: '#818cf8' },
  { primary: '#0d9488', secondary: '#99f6e4', glow: '#2dd4bf' },
  { primary: '#ea580c', secondary: '#fed7aa', glow: '#fb923c' },
];

export function createDefaultDefensesForBase(
  baseId: string,
  baseLevel = 1
): BaseDefenseInstance[] {
  const defenses: BaseDefenseInstance[] = [];
  const missileStats = getDefenseStatsForBaseLevel('missile_launcher', baseLevel);
  // 2 cañones lanzamisiles de largo alcance por defecto (adheridos a la base 2x)
  for (let i = 0; i < 2; i++) {
    const angleRad = i * Math.PI + Math.PI / 4;
    defenses.push({
      id: `${baseId}-def-missile-${i + 1}`,
      typeId: 'missile_launcher',
      placement: 'attached',
      angleRad,
      aimAngleRad: angleRad,
      distance: 88,
      energy: missileStats.maxEnergy,
      maxEnergy: missileStats.maxEnergy,
      lastFiredAt: 0,
    });
  }
  const kineticStats = getDefenseStatsForBaseLevel('kinetic_turret', baseLevel);
  // 2 defensas cinéticas básicas por defecto (alrededor de la base 2x) -> total 4 defensas (capacidad nivel 1 = 4)
  for (let i = 0; i < 2; i++) {
    const angleRad = i * Math.PI + (3 * Math.PI) / 4;
    defenses.push({
      id: `${baseId}-def-kinetic-${i + 1}`,
      typeId: 'kinetic_turret',
      placement: 'perimeter',
      angleRad,
      aimAngleRad: angleRad,
      distance: 216,
      energy: kineticStats.maxEnergy,
      maxEnergy: kineticStats.maxEnergy,
      lastFiredAt: 0,
    });
  }
  return defenses;
}

export function createDefensesFromTypeIdsForBase(
  baseId: string,
  baseLevel = 1,
  defenseTypeIds: DefenseTypeId[] = []
): BaseDefenseInstance[] {
  const defenses: BaseDefenseInstance[] = [];
  const total = Math.max(1, defenseTypeIds.length);
  for (let i = 0; i < defenseTypeIds.length; i++) {
    const typeId = defenseTypeIds[i];
    const spec = DEFENSE_CATALOG[typeId];
    const stats = getDefenseStatsForBaseLevel(typeId, baseLevel, 1);
    const angleRad = Number((((i * Math.PI * 2) / total) + Math.PI / 4).toFixed(4));
    const distance = spec.placement === 'attached' ? 88 : 196 + (i % 2) * 24;
    defenses.push({
      id: `${baseId}-def-${typeId}-${i + 1}-${Date.now() + i}`,
      typeId,
      level: 1,
      placement: spec.placement,
      angleRad,
      aimAngleRad: angleRad,
      distance,
      energy: stats.maxEnergy,
      maxEnergy: stats.maxEnergy,
      lastFiredAt: 0,
    });
  }
  return defenses;
}

export function createShipInstance(params: {
  id: string;
  ownerId: string;
  ownerName: string;
  baseId: string;
  zoneId?: number;
  typeId: ShipTypeId;
  level?: number;
  x: number;
  y: number;
  order?: ShipInstance['order'];
  equippedPowers?: CruiserSpecialPowerId[];
}): ShipInstance {
  const level = params.level ?? 1;
  const stats = getShipStatsForLevel(params.typeId, level);
  const spec = SHIP_CATALOG[params.typeId];
  return {
    id: params.id,
    ownerId: params.ownerId,
    ownerName: params.ownerName,
    baseId: params.baseId,
    zoneId: normalizeZoneId(params.zoneId, getZoneIdForPoint(params.x, params.y)),
    typeId: params.typeId,
    level,
    x: params.x,
    y: params.y,
    vx: 0,
    vy: 0,
    angle: Math.random() * Math.PI * 2,
    energy: stats.maxEnergy,
    maxEnergy: stats.maxEnergy,
    power: stats.power,
    speed: stats.speed,
    evasion: stats.evasion,
    accuracy: stats.accuracy,
    order: params.order ?? (spec.isHarvester ? 'harvest' : 'defend'),
    targetBaseId: null,
    targetX: null,
    targetY: null,
    cargoCrystals: 0,
    cargoCapacity: stats.cargoCapacity,
    miningStartedAt: null,
    depositingStartedAt: null,
    equippedPowers: [],
    activePowerId: null,
    activePowerUntil: 0,
    powerCooldownUntil: {},
    lastAttackAt: 0,
    lastUnderFireAt: 0,
    lastAttackerShipId: null,
    lastAttackerBaseId: null,
    stationarySince: Date.now(),
    lastStationaryAnchorX: params.x,
    lastStationaryAnchorY: params.y,
    frozenUntil: null,
  };
}

export function createInitialPirateSchedule(worldCreatedAtMs: number): PirateSlotSchedule[] {
  const schedule: PirateSlotSchedule[] = [];
  const totalSlots = getEffectivePirateMaxCount();
  for (let slotIndex = 0; slotIndex < totalSlots; slotIndex++) {
    schedule.push({
      slotIndex,
      pirateName: PIRATE_SHIP_NAMES[slotIndex] || `Corsario Pirata ${slotIndex + 1}`,
      nextSpawnAt: getInitialPirateSpawnTimestamp(worldCreatedAtMs, slotIndex),
      activeShipId: null,
      nextSpawnLevel: PIRATE_MIN_LEVEL,
    });
  }
  return schedule;
}

export function createPirateShipInstance(params: {
  slotIndex: number;
  x: number;
  y: number;
  angle: number;
  nowMs?: number;
  level?: number;
  zoneId?: number;
}): ShipInstance {
  const maxSlots = Math.max(PIRATE_MAX_COUNT, getEffectivePirateMaxCount());
  const cleanSlot = Math.max(0, Math.min(maxSlots - 1, Math.floor(params.slotIndex)));
  const pirateName = PIRATE_SHIP_NAMES[cleanSlot] || `Corsario Pirata ${cleanSlot + 1}`;
  const pStats = getPirateStatsForLevel(params.level ?? PIRATE_MIN_LEVEL);
  const zoneId = normalizeZoneId(params.zoneId, getZoneIdForPoint(params.x, params.y));
  const now = params.nowMs ?? Date.now();
  const id = `pirate-ship-z${zoneId}-slot-${cleanSlot + 1}-${now}`;
  return {
    id,
    ownerId: PIRATE_FACTION_OWNER_ID,
    ownerName: pirateName,
    baseId: `pirate-roaming-z${zoneId}`,
    zoneId,
    typeId: 'cruser',
    level: pStats.level,
    x: params.x,
    y: params.y,
    vx: Math.cos(params.angle) * PIRATE_NORMAL_SPEED,
    vy: Math.sin(params.angle) * PIRATE_NORMAL_SPEED,
    angle: params.angle,
    energy: pStats.maxEnergy,
    maxEnergy: pStats.maxEnergy,
    power: pStats.plasmaCannonPower,
    speed: PIRATE_NORMAL_SPEED,
    evasion: 0.16,
    accuracy: 0.9,
    order: 'move',
    targetBaseId: null,
    targetX: null,
    targetY: null,
    cargoCrystals: 0,
    cargoCapacity: PIRATE_STEAL_MAX_CRYSTALS * PIRATE_MAX_BASES_ROBBED,
    miningStartedAt: null,
    depositingStartedAt: null,
    equippedPowers: [],
    activePowerId: null,
    activePowerUntil: 0,
    powerCooldownUntil: {},
    lastAttackAt: 0,
    lastUnderFireAt: 0,
    lastAttackerShipId: null,
    lastAttackerBaseId: null,
    isPirate: true,
    pirateSlotIndex: cleanSlot,
    pirateName,
    pirateState: 'roaming',
    pirateRoamingAngle: params.angle,
    pirateStealStartedAt: null,
    piratePlannedStealAmount: 0,
    pirateBasesRobbed: 0,
    pirateConsideredBaseIds: [],
    pirateAlertedBaseIds: [],
    pirateBoosterActive: false,
    pirateSpawnedAt: now,
    pirateStoredBlocks: pStats.initialBlocks,
    pirateHitCounter: 0,
    lastShortLaserAt: 0,
  };
}

export function createInitialTitanusWorldState(
  worldCreatedAtMs: number,
  zoneId: number = 1
): TitanusWorldState {
  // La primera vez la Super Nave Titanus aparece después de 10 minutos (la esfera se forma 2 minutos antes de que salga la nave)
  const firstSpawnDelayMs = getTitanusRespawnDelayMs(0);
  const bounds = getZoneBounds(zoneId);
  return {
    phase: 'cooldown',
    cycleId: 0,
    nextSpawnLevel: TITANUS_MIN_LEVEL,
    lastCycleEndedAt: null,
    lastCycleOutcome: null,
    nextSphereStartAt:
      worldCreatedAtMs + Math.max(60_000, firstSpawnDelayMs - TITANUS_SPHERE_DURATION_MS),
    sphereStartedAt: null,
    sphereEndsAt: null,
    sphereX: Math.round(bounds.centerX + 5500),
    sphereY: Math.round(bounds.centerY - 5500),
    activeShipId: null,
    activeSince: null,
    carriedOverCrystals: 0,
    carriedOverBlocks: 0,
    impactPointsByPlayer: {},
    superRays: [],
    lastEventMessage: null,
  };
}

export function createTitanusShipInstance(params: {
  x: number;
  y: number;
  angle: number;
  nowMs?: number;
  level?: number;
  initialCrystals?: number;
  initialBlocks?: number;
  zoneId?: number;
}): ShipInstance {
  const now = params.nowMs ?? Date.now();
  const tStats = getTitanusStatsForLevel(params.level ?? TITANUS_MIN_LEVEL);
  const zoneId = normalizeZoneId(params.zoneId, getZoneIdForPoint(params.x, params.y));
  const id = `titanus-dreadnought-z${zoneId}-${now}`;
  return {
    id,
    ownerId: TITANUS_FACTION_OWNER_ID,
    ownerName: `Super Nave ${TITANUS_SHIP_NAME} (Nv.${tStats.level})`,
    baseId: `titanus-roaming-z${zoneId}`,
    zoneId,
    typeId: 'cruser',
    level: tStats.level,
    x: params.x,
    y: params.y,
    vx: Math.cos(params.angle) * TITANUS_NORMAL_SPEED,
    vy: Math.sin(params.angle) * TITANUS_NORMAL_SPEED,
    angle: params.angle,
    energy: tStats.maxEnergy,
    maxEnergy: tStats.maxEnergy,
    power: tStats.greenPlasmaPower,
    speed: TITANUS_NORMAL_SPEED,
    evasion: TITANUS_EVASION,
    accuracy: TITANUS_ACCURACY,
    order: 'move',
    targetBaseId: null,
    targetX: null,
    targetY: null,
    cargoCrystals: Math.max(0, Math.floor(params.initialCrystals ?? 0)),
    cargoCapacity: 999_999_999,
    miningStartedAt: null,
    depositingStartedAt: null,
    equippedPowers: [],
    activePowerId: null,
    activePowerUntil: 0,
    powerCooldownUntil: {},
    lastAttackAt: 0,
    lastUnderFireAt: 0,
    lastAttackerShipId: null,
    lastAttackerBaseId: null,
    isTitanus: true,
    titanusBigCannonEnergy: tStats.bigCannonMaxEnergy,
    titanusBigCannonMaxEnergy: tStats.bigCannonMaxEnergy,
    titanusStoredBlocks: Math.max(0, Math.floor(params.initialBlocks ?? 0)),
    titanusPhase: 'roaming',
    titanusLowHpChargeStartedAt: null,
    titanusSpawnedAt: now,
    titanusTimeoutFleeStartedAt: null,
    titanusTimeoutStartX: params.x,
    titanusTimeoutStartY: params.y,
    titanusSuperRayChargeStartedAt: null,
    titanusSuperRayTargetAngle: params.angle,
    titanusLastGreenPlasmaAt: 0,
    titanusLastSolarPlasmaAt: 0,
    titanusLastMiniLaserAt: 0,
    titanusLastSuperRayAt: now,
    titanusLowHpLootDistributed: false,
    titanusDefeatLootDistributed: false,
    titanusImpactPointsByPlayer: {},
    titanusDirectionChangedAt: null,
    titanusLastCourseDecisionAt: now,
    titanusGreenCannonAngles: Array.from(
      { length: TITANUS_GREEN_PLASMA_CANNON_COUNT },
      () => params.angle
    ),
    titanusSolarLauncherAngles: Array.from(
      { length: TITANUS_SOLAR_PLASMA_COUNT },
      () => params.angle
    ),
    titanusMiniLaserAngles: Array.from(
      { length: TITANUS_MINI_LASER_COUNT },
      () => params.angle
    ),
  };
}

export function createInitialBlessWorldState(worldCreatedAtMs: number): BlessWorldState {
  return {
    phase: 'cooldown',
    currentUnitIndex: 0,
    cycleCount: 0,
    recentCycleSpawnPoints: [],
    nextSpawnAt: worldCreatedAtMs + getBlessCooldownForNextUnitMs(0),
    activeShipId: null,
    currentStop: 0,
    phaseStartedAt: null,
    phaseEndsAt: null,
    alertedPlayerIds: [],
    inRangeRevealedPlayerIds: [],
    exchangesByPlayer: {},
    crystalsReceived: 0,
    couriers: [],
    pendingDispatches: [],
  };
}

export function createBlessCarrierShipInstance(params: {
  unitIndex: number;
  x: number;
  y: number;
  angle: number;
  nowMs?: number;
  zoneId?: number;
}): ShipInstance {
  const now = params.nowMs ?? Date.now();
  const fleetCount = getEffectiveBlessFleetCount();
  const cleanUnit = ((Math.floor(params.unitIndex) % fleetCount) + fleetCount) % fleetCount;
  const zoneId = normalizeZoneId(params.zoneId, getZoneIdForPoint(params.x, params.y));
  const id = `bless-carrier-z${zoneId}-${cleanUnit + 1}-${now}`;
  return {
    id,
    ownerId: BLESS_FACTION_OWNER_ID,
    ownerName: `Nave de Intercambios ${BLESS_SHIP_NAME} #${cleanUnit + 1}`,
    baseId: `bless-roaming-z${zoneId}`,
    zoneId,
    typeId: 'cruser',
    level: 1,
    x: params.x,
    y: params.y,
    vx: 0,
    vy: 0,
    angle: params.angle,
    energy: 999999,
    maxEnergy: 999999,
    power: 0,
    speed: BLESS_TRAVEL_SPEED,
    evasion: 1,
    accuracy: 0,
    order: 'move',
    targetBaseId: null,
    targetX: null,
    targetY: null,
    cargoCrystals: 0,
    cargoCapacity: 999999999,
    miningStartedAt: null,
    depositingStartedAt: null,
    equippedPowers: [],
    activePowerId: null,
    activePowerUntil: 0,
    powerCooldownUntil: {},
    lastAttackAt: 0,
    lastUnderFireAt: 0,
    lastAttackerShipId: null,
    lastAttackerBaseId: null,
    isBlessCarrier: true,
    blessUnitIndex: cleanUnit,
    blessPhase: 'stopped',
    blessCurrentStop: 1,
    blessPhaseStartedAt: now,
    blessPhaseEndsAt: now + getEffectiveBlessStopWaitDurationMs(),
    blessShieldFlashUntil: 0,
  };
}

export function createInitialBless2WorldState(
  worldCreatedAtMs: number,
  zoneId: number = 1
): Bless2WorldState {
  const bounds = getZoneBounds(zoneId);
  return {
    phase: 'cooldown',
    cycleCount: 0,
    nextSpawnAt: worldCreatedAtMs + getBless2CooldownForNextAppearanceMs(0),
    activeShipId: null,
    spawnedAt: null,
    shipX: bounds.centerX,
    shipY: bounds.centerY,
    couriers: [],
    dispatchesByPlayer: {},
    alertedPlayerIds: [],
  };
}

/**
 * Crea la nave "Bless 2" que aparece cada 24 horas en un lugar al azar para repartir
 * recompensas de Block a los lugares 1.º al 7.º de Batallas, Cantidad de Block y Cantidad de Naves de Batalla:
 * - Aspecto como la nave Bless pero un poco más redonda, colores combinados con verde y rojo.
 * - Tamaño 15% más pequeña que la nave Bless (radio visual 220.32 u).
 * - Protegida por un campo anti-impacto (nadie puede atacarla).
 */
export function createBless2CarrierShipInstance(params: {
  x: number;
  y: number;
  angle: number;
  nowMs?: number;
  zoneId?: number;
}): ShipInstance {
  const now = params.nowMs ?? Date.now();
  const zoneId = normalizeZoneId(params.zoneId, getZoneIdForPoint(params.x, params.y));
  const id = `bless2-carrier-z${zoneId}-${now}`;
  return {
    id,
    ownerId: BLESS2_FACTION_OWNER_ID,
    ownerName: `Nave de Recompensas ${BLESS2_SHIP_NAME}`,
    baseId: `bless2-roaming-z${zoneId}`,
    zoneId,
    typeId: 'cruser',
    level: 1,
    x: params.x,
    y: params.y,
    vx: 0,
    vy: 0,
    angle: params.angle,
    energy: 999999,
    maxEnergy: 999999,
    power: 0,
    speed: BLESS2_COURIER_SPEED,
    evasion: 1,
    accuracy: 0,
    order: 'move',
    targetBaseId: null,
    targetX: null,
    targetY: null,
    cargoCrystals: 0,
    cargoCapacity: 999999999,
    miningStartedAt: null,
    depositingStartedAt: null,
    equippedPowers: [],
    activePowerId: null,
    activePowerUntil: 0,
    powerCooldownUntil: {},
    lastAttackAt: 0,
    lastUnderFireAt: 0,
    lastAttackerShipId: null,
    lastAttackerBaseId: null,
    isBless2Carrier: true,
    blessShieldFlashUntil: 0,
  };
}

/**
 * Limpia completamente un Bot que ocupaba una base en Modo Prueba cuando un jugador humano
 * compra esa base, quitando al bot y eliminando todos sus logros, naves, defensas y puntuaciones.
 */
export function purgeBotAndClearAchievementsOnBasePurchase(
  targetWorld: GalaxyWorldState,
  base: StarBaseInstance
): { removedBotId: string | null } {
  const oldOwnerId = base.ownerId;
  const isBotOwner = Boolean(base.isAiFaction || (oldOwnerId && oldOwnerId.startsWith('faction-')));
  if (!isBotOwner) {
    return { removedBotId: null };
  }

  if (oldOwnerId) {
    delete targetWorld.players[oldOwnerId];

    // Quitar referencias diplomáticas o de guerra hacia ese bot en todos los demás jugadores
    for (const p of Object.values(targetWorld.players)) {
      if (!p) continue;
      if (Array.isArray(p.alliedPlayerIds)) {
        p.alliedPlayerIds = p.alliedPlayerIds.filter((id) => id !== oldOwnerId);
      }
      if (Array.isArray(p.declaredWarOnIds)) {
        p.declaredWarOnIds = p.declaredWarOnIds.filter((id) => id !== oldOwnerId);
      }
      if (Array.isArray(p.pendingAllianceRequestsFrom)) {
        p.pendingAllianceRequestsFrom = p.pendingAllianceRequestsFrom.filter(
          (id) => id !== oldOwnerId
        );
      }
    }

    // Quitar logros e historial de ataque del bot
    if (Array.isArray(targetWorld.attackHistory)) {
      targetWorld.attackHistory = targetWorld.attackHistory.filter(
        (h) => h.attackerId !== oldOwnerId && h.defenderId !== oldOwnerId
      );
    }
    if (Array.isArray(targetWorld.messages)) {
      targetWorld.messages = targetWorld.messages.filter(
        (m) => m.recipientId !== oldOwnerId && m.senderId !== oldOwnerId
      );
    }
    if (Array.isArray(targetWorld.marketOrders)) {
      targetWorld.marketOrders = targetWorld.marketOrders.filter(
        (o) => o.sellerId !== oldOwnerId
      );
    }
  }

  // Eliminar todas las naves que pertenecían al bot o a esa base
  targetWorld.ships = targetWorld.ships.filter(
    (s) => s.baseId !== base.id && (!oldOwnerId || s.ownerId !== oldOwnerId)
  );

  // Limpiar estado y logros de la base antes de entregarla al comprador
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
  base.storedCrystals = 0;
  base.defenses = [];
  base.shipBuildQueue = [];
  base.defenseBuildQueue = [];
  base.upgradeStartedAt = null;
  base.upgradeCompletesAt = null;
  base.upgradeTargetLevel = null;
  base.attackerPoints = {};
  base.lastAttackedAt = null;
  base.crystalBridge = null;

  return { removedBotId: oldOwnerId || null };
}

/**
 * Sincroniza el Modo Prueba (activable solo por el Admin, desactivado por defecto):
 * - Si `testModeEnabled === false`: ninguna base libre es usada por bots; cualquier bot activo (`faction-*`)
 *   se retira y su base queda libre sin propietario.
 * - Si `testModeEnabled === true`: toda base que no tenga dueño humano (`!base.ownerId`) pasa a ser usada
 *   por un Bot que juega como si fuera humano según la dificultad configurada (`easy`, `medium`, `hard`).
 */
export function syncTestModeBotsOnWorld(
  targetWorld: GalaxyWorldState,
  testModeEnabled: boolean,
  difficulty: TestModeBotDifficulty = 'medium',
  nowMs: number = Date.now()
): { botsSpawned: number; botsRemoved: number } {
  let botsSpawned = 0;
  let botsRemoved = 0;

  if (!testModeEnabled) {
    for (const base of targetWorld.bases) {
      if (base.isAiFaction || (base.ownerId && base.ownerId.startsWith('faction-'))) {
        purgeBotAndClearAchievementsOnBasePurchase(targetWorld, base);
        botsRemoved += 1;
      }
    }
    // Limpiar cualquier cuenta de bot o nave de bot de bases remanente (preservando Piratas, Titanus, Bless y Bless 2)
    for (const pid of Object.keys(targetWorld.players)) {
      if (pid.startsWith('faction-')) {
        delete targetWorld.players[pid];
      }
    }
    targetWorld.ships = targetWorld.ships.filter(
      (s) =>
        s.isPirate ||
        s.isTitanus ||
        s.isBlessCarrier ||
        s.isBless2Carrier ||
        s.blessProtectedTransit ||
        !s.ownerId.startsWith('faction-')
    );
    return { botsSpawned, botsRemoved };
  }

  const profile = getTestModeBotBehaviorProfile(difficulty);

  for (const base of targetWorld.bases) {
    // Si la base pertenece a un jugador humano, no tocarla jamás
    if (base.ownerId && !base.ownerId.startsWith('faction-') && !base.isAiFaction) {
      continue;
    }

    const botId = `faction-${base.index}`;
    const prefix = BASE_PREFIXES[(base.index - 1) % BASE_PREFIXES.length];
    const botName = `Bot ${prefix}-${base.index}`;

    const existingBot = targetWorld.players[botId];
    if (!existingBot || base.ownerId !== botId) {
      const kit = rollInitialBasePurchaseKit();
      const startLevel = 1;
      base.ownerId = botId;
      base.ownerName = botName;
      base.isAiFaction = true;
      base.isDestroyed = false;
      base.destroyedAt = null;
      base.rebuildStartedAt = null;
      base.rebuildCompletesAt = null;
      base.level = startLevel;
      base.maxEnergy = getBaseMaxEnergy(startLevel);
      base.energy = base.maxEnergy;
      base.storedCrystals =
        profile.difficulty === 'hard' ? 1200 : profile.difficulty === 'medium' ? 600 : 300;
      base.defenses = createDefensesFromTypeIdsForBase(base.id, startLevel, kit.defenseTypeIds);
      base.crystalBridge = createInitialCrystalBridgeForBase(startLevel, nowMs);
      base.shipBuildQueue = [];
      base.defenseBuildQueue = [];
      base.attackerPoints = {};

      const botZoneId = normalizeZoneId(base.zoneId ?? getZoneIdForBaseIndex(base.index - 1), 1);
      targetWorld.players[botId] = {
        id: botId,
        username: botName,
        passwordHash: 'ai-faction-locked',
        blocks: profile.difficulty === 'hard' ? 180 : profile.difficulty === 'medium' ? 90 : 40,
        crystals: base.storedCrystals,
        baseId: base.id,
        zoneId: botZoneId,
        unlockedCruiserPowers: [],
        alliedPlayerIds: [],
        declaredWarOnIds: [],
        pendingAllianceRequestsFrom: [],
        kills: 0,
        basesConquered: 0,
        battleScore: 0,
        createdAt: nowMs,
        lastSeenAt: nowMs,
        isOnline: true,
      };

      // Limpiar naves huérfanas de esta base y generar las 3 naves de batalla (la recolección la realiza el Puente de Nanobots)
      targetWorld.ships = targetWorld.ships.filter(
        (s) => s.baseId !== base.id && s.ownerId !== botId
      );

      const allowedTypes = profile.allowedWarshipTypes;
      for (let idx = 0; idx < 3; idx++) {
        const chosenType =
          allowedTypes[(base.index + idx) % allowedTypes.length] || kit.warshipTypeIds[idx];
        const angle = (idx * Math.PI * 2) / 3;
        targetWorld.ships.push(
          createShipInstance({
            id: `${base.id}-bot-war-${idx + 1}-${nowMs}`,
            ownerId: botId,
            ownerName: botName,
            baseId: base.id,
            zoneId: botZoneId,
            typeId: chosenType,
            level: 1,
            x: Math.round(base.x + Math.cos(angle) * 245),
            y: Math.round(base.y + Math.sin(angle) * 245),
            order: 'defend',
          })
        );
      }

      botsSpawned += 1;
    } else {
      existingBot.baseId = base.id;
      existingBot.zoneId = normalizeZoneId(base.zoneId ?? getZoneIdForBaseIndex(base.index - 1), 1);
      existingBot.isOnline = true;
      base.isAiFaction = true;
    }
  }

  return { botsSpawned, botsRemoved };
}

export function createInitialGalaxyWorld(): GalaxyWorldState {
  const now = Date.now();
  const bases: StarBaseInstance[] = [];
  const ships: ShipInstance[] = [];
  const players: Record<string, PlayerAccount> = {};

  // Generar 8 Zonas aisladas de 30 Bases cada una (240 Bases Estelares en total),
  // manteniendo una separación hexagonal exacta de 15,000 u entre bases vecinas dentro de cada zona.
  const latticeCoords: Array<{ x: number; y: number; zoneId: number }> = [];
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const zoneCoords = generateZoneHexBaseCoords(z);
    for (const pt of zoneCoords) {
      latticeCoords.push({ x: pt.x, y: pt.y, zoneId: z });
    }
  }

  for (let i = 0; i < TOTAL_STAR_BASES; i++) {
    const index = i + 1;
    const { x, y, zoneId } = latticeCoords[i];

    const prefix = BASE_PREFIXES[i % BASE_PREFIXES.length];
    const suffix = BASE_SUFFIXES[(i * 7) % BASE_SUFFIXES.length];
    const name = `${prefix} ${suffix}-${String(index).padStart(3, '0')}`;
    const shape = BASE_SHAPES[i % BASE_SHAPES.length];
    const palette = COLOR_PALETTES[i % COLOR_PALETTES.length];
    const baseId = `base-${index}`;

    // Crystal node keeps its exact clearance distance (~114u) starting from the outer edge of the 2x larger Star Base
    const crystalAngle = i === 0 ? -0.75 : (i * 1.17) % (Math.PI * 2);
    const crystalX = Math.round(x + Math.cos(crystalAngle) * CRYSTAL_DISTANCE_FROM_BASE_CENTER);
    const crystalY = Math.round(y + Math.sin(crystalAngle) * CRYSTAL_DISTANCE_FROM_BASE_CENTER);

    // Local index inside zone (0..29): keep plenty of free bases per zone while seeding AI commanders
    const localInZone = i % BASES_PER_ZONE;
    const isAiCommander = localInZone === 1 || localInZone === 2 || (localInZone >= 4 && localInZone < 25 && localInZone % 3 === 0);
    let ownerId: string | null = null;
    let ownerName: string | null = null;
    const baseLevel = isAiCommander ? ((i % 6) + 4) : 1;

    if (isAiCommander) {
      ownerId = `faction-${index}`;
      ownerName = `Comandante ${prefix}-${index}`;
      players[ownerId] = {
        id: ownerId,
        username: ownerName,
        passwordHash: 'ai-faction-locked',
        blocks: INITIAL_PLAYER_BLOCKS + i * 5,
        crystals: 1200,
        baseId,
        zoneId,
        unlockedCruiserPowers: [],
        alliedPlayerIds: [],
        declaredWarOnIds: [],
        pendingAllianceRequestsFrom: [],
        kills: i % 4,
        basesConquered: 0,
        createdAt: now,
        lastSeenAt: now,
        isOnline: true,
      };
    }

    const maxEnergy = getBaseMaxEnergy(baseLevel);
    const base: StarBaseInstance = {
      id: baseId,
      index,
      zoneId,
      name,
      ownerId,
      ownerName,
      isAiFaction: isAiCommander,
      level: baseLevel,
      x,
      y,
      shape,
      primaryColor: palette.primary,
      secondaryColor: palette.secondary,
      glowColor: palette.glow,
      energy: maxEnergy,
      maxEnergy,
      isDestroyed: false,
      destroyedAt: null,
      storedCrystals: isAiCommander ? 950 : 0,
      freeRenameUsed: false,
      crystalNode: (() => {
        const mineSpecs = getCrystalMineSpecsForBaseLevel(baseLevel);
        return {
          id: `crystal-${index}`,
          baseId,
          x: crystalX,
          y: crystalY,
          remaining: mineSpecs.maxCapacity,
          maxCapacity: mineSpecs.maxCapacity,
          depletedAt: null,
          regenDurationMs: mineSpecs.regenDurationMs,
        };
      })(),
      crystalBridge: isAiCommander ? createInitialCrystalBridgeForBase(baseLevel, now) : null,
      defenses: isAiCommander ? createDefaultDefensesForBase(baseId, baseLevel) : [],
      acquireCostBlocks: BASE_INITIAL_PURCHASE_COST_BLOCKS,
    };

    bases.push(base);

    // If owned by an active garrison faction, spawn its warship fleet (harvesting is handled by its Crystal Nanobot Bridge)
    if (isAiCommander && ownerId && ownerName) {
      const warTypes: ShipTypeId[] = [
        'interceptor',
        'solar_fighter',
        'emerald_frigate',
        'nebula_destroyer',
        'cruser',
      ];
      const shipCount = localInZone <= 3 ? 5 : 3;
      for (let s = 0; s < shipCount; s++) {
        const wType = warTypes[(i + s) % warTypes.length];
        const orbitAngle = (s * Math.PI * 2) / shipCount;
        ships.push(
          createShipInstance({
            id: `${baseId}-ship-war-${s + 1}`,
            ownerId,
            ownerName,
            baseId,
            zoneId,
            typeId: wType,
            level: Math.min(12, 9 + ((i + s) % 4)),
            x: x + Math.cos(orbitAngle) * 255,
            y: y + Math.sin(orbitAngle) * 255,
            order: 'defend',
          })
        );
      }
    }
  }

  const pirateScheduleByZone: Record<number, PirateSlotSchedule[]> = {};
  const titanusByZone: Record<number, TitanusWorldState> = {};
  const blessByZone: Record<number, BlessWorldState> = {};
  const bless2ByZone: Record<number, Bless2WorldState> = {};

  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    pirateScheduleByZone[z] = createInitialPirateSchedule(now);
    titanusByZone[z] = createInitialTitanusWorldState(now, z);
    blessByZone[z] = createInitialBlessWorldState(now);
    bless2ByZone[z] = createInitialBless2WorldState(now, z);
  }

  return {
    schemaRev: 17,
    version: '1.0.0-LIVE',
    createdAt: now,
    lastSavedAt: now,
    tickCount: 0,
    crystalYieldMultiplier: 1.0,
    combatSpeedMultiplier: 1.0,
    liveUpdates: [
      {
        id: 'update-init',
        version: '1.0.0-LIVE',
        title: 'Núcleo Galáctico Bless Galaxy Activo (6 Zonas)',
        description:
          '180 Bases Estelares divididas en 6 Zonas aisladas de 30 bases con sincronización en tiempo real y depósitos de 5,000 Cristales Energéticos.',
        appliedAt: now,
        crystalYieldMultiplier: 1.0,
        combatSpeedMultiplier: 1.0,
      },
    ],
    players,
    bases,
    ships,
    clans: [],
    pirateSchedule: pirateScheduleByZone[1],
    titanusState: titanusByZone[1],
    blessState: blessByZone[1],
    bless2State: bless2ByZone[1],
    pirateScheduleByZone,
    titanusByZone,
    blessByZone,
    bless2ByZone,
    recentCombatFX: [],
    attackHistory: [],
    messages: [],
    chatMessages: [],
    marketOrders: [],
    marketHistory: [],
    ramServerOnlyModeEnabled: DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
    render2DModeEnabled: DEFAULT_RENDER_2D_MODE_ENABLED,
    performanceMonitorEnabled: DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
    accessCountdown: createDefaultAdminAccessCountdownConfig(),
    graphicOptimizationEnabled: DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
    spaceBgWeightReductionPercent: DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT,
    adminBroadcastMessages: [],
    specialShipsSchedule: createDefaultAdminSpecialShipsScheduleConfig(),
    rafagasDisparos: createDefaultAdminRafagasDisparosConfig(),
    httpsConfig: createDefaultAdminHttpsNginxConfig(),
    warModeConfig: createDefaultAdminWarModeConfig(),
    unitStatsConfig: createDefaultAdminUnitStatsConfig(),
    activeBattleRooms: [],
  };
}
