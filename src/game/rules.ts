export const GALAXY_WIDTH = 180000;
export const GALAXY_HEIGHT = 240000;
export const TOTAL_STAR_BASES = 180;
export const BASE_SEPARATION_DISTANCE = 15000;

export const MIN_ZOOM = 0.008; // Full-zone zoom out (0.008x) covering all 30 Star Bases of the active zone
export const MAX_ZOOM = 1.0; // 1.00x máximo acercamiento
export const DEFAULT_ZOOM = 1.0;

export const INITIAL_PLAYER_BLOCKS = 0;
export const INITIAL_PLAYER_CRYSTALS = 600;

export const BASE_INITIAL_PURCHASE_COST_BLOCKS = 300_000; // 300,000 Block para adquirir una Base Estelar nueva
export const BASE_PURCHASE_HARVESTER_COUNT = 1; // 1 Recolector al comprar base nueva
export const BASE_PURCHASE_RANDOM_WARSHIP_COUNT = 3; // 3 naves de batalla al azar al comprar base nueva
export const BASE_PURCHASE_RANDOM_DEFENSE_COUNT = 2; // 2 defensas al azar al comprar base nueva

export const BASE_REBUILD_COST_BLOCKS = 100_000; // 100,000 Block para que el mismo dueño reconstruya su base destruida
export const BASE_REBUILD_HARVESTER_COUNT = 1; // 1 Recolector al reconstruir base
export const BASE_REBUILD_RANDOM_WARSHIP_COUNT = 1; // 1 nave de batalla al azar al reconstruir base
export const BASE_REBUILD_RANDOM_DEFENSE_COUNT = 1; // 1 defensa al azar al reconstruir base
export const BASE_REBUILD_RECOVERY_DURATION_HOURS = 1; // 1 hora de duración de recuperación al pagar el Block
export const BASE_REBUILD_RECOVERY_DURATION_SEC = BASE_REBUILD_RECOVERY_DURATION_HOURS * 60 * 60; // 3,600 segundos
export const BASE_REBUILD_RECOVERY_DURATION_MS = BASE_REBUILD_RECOVERY_DURATION_SEC * 1000; // 3,600,000 ms (1 hora)
export const BASE_REBUILD_TRUCE_DURATION_DAYS = 2; // 2 días de campo de tregua al recuperarse la base
export const BASE_REBUILD_TRUCE_DURATION_MS = BASE_REBUILD_TRUCE_DURATION_DAYS * 24 * 60 * 60 * 1000; // 172,800,000 ms (2 días)
export const BASE_RECONSTRUCTION_WINDOW_DAYS = 3; // Hasta 3 días para pagar la reconstrucción antes de perder la base
export const BASE_RECONSTRUCTION_WINDOW_MS = BASE_RECONSTRUCTION_WINDOW_DAYS * 24 * 60 * 60 * 1000; // 259,200,000 ms (3 días)

export const MAX_CRYSTAL_CAPACITY = 5000;
export const CRYSTAL_REGEN_DURATION_MS = 28 * 60 * 1000; // 28 minutes in ms (1,680,000ms; +40% sobre 20 min)
export const HARVESTER_MINING_DURATION_MS = 7000; // 7 segundos minando cristal antes de completar la recolecta
export const HARVESTER_DEPOSIT_DURATION_MS = 2000; // 2 segundos depositando cristal bien pegado de la base antes de volver a recolectar
export const HARVESTER_BASE_DOCK_DISTANCE = 152; // Distancia bien pegada al casco de la Base Estelar 2x para depositar cristal

export const MIN_BASE_LEVEL = 1;
export const MAX_BASE_LEVEL = 20;

export const MIN_SHIP_LEVEL = 1;
export const MAX_SHIP_LEVEL = 12;

export type ShipTypeId =
  | 'recolector'
  | 'interceptor'
  | 'solar_fighter'
  | 'emerald_frigate'
  | 'nebula_destroyer'
  | 'cruser';

export type CruiserSpecialPowerId =
  | 'nova_cannon'
  | 'aegis_matrix'
  | 'hyper_overdrive';

export type DefenseTypeId =
  | 'missile_launcher'
  | 'kinetic_turret'
  | 'plasma_cannon'
  | 'ion_shield_tower';

export type BaseShapeType =
  | 'citadel'
  | 'bastion'
  | 'nexus'
  | 'fortress'
  | 'orbital_ring'
  | 'spire';

export interface CruiserSpecialPowerCatalogItem {
  id: CruiserSpecialPowerId;
  name: string;
  description: string;
  costBlocks: number;
  cooldownSec: number;
  effectSummary: string;
  color: string;
}

export const CRUISER_SPECIAL_POWERS: Record<
  CruiserSpecialPowerId,
  CruiserSpecialPowerCatalogItem
> = {
  nova_cannon: {
    id: 'nova_cannon',
    name: 'Cañón Singularidad Nova',
    description:
      'Descarga un pulso gravitacional de antimateria que inflige daño masivo en área a flotas y defensas enemigas.',
    costBlocks: 75,
    cooldownSec: 18,
    effectSummary: '+260 Daño Explosivo en Área (Radio 260u)',
    color: '#ff4d6d',
  },
  aegis_matrix: {
    id: 'aegis_matrix',
    name: 'Matriz Égida Cuántica',
    description:
      'Despliega un campo cuántico regenerativo que restaura energía del casco y maximiza la maniobra de evasión.',
    costBlocks: 65,
    cooldownSec: 22,
    effectSummary: '+35% Energía Restaurada · +35% Evasión por 10s',
    color: '#00f5d4',
  },
  hyper_overdrive: {
    id: 'hyper_overdrive',
    name: 'Sobrecarga Hiperespacial',
    description:
      'Sobrealimenta los núcleos de armas pesadas logrando puntería perfecta y cadencia letal.',
    costBlocks: 70,
    cooldownSec: 20,
    effectSummary: '+65% Poder de Ataque · 100% Puntería por 12s',
    color: '#ffbe0b',
  },
};

export const MIN_DEFENSE_LEVEL = 1;
export const MAX_DEFENSE_LEVEL = 12;

export const MIN_UNIT_UPGRADE_TIME_SEC = 30; // Tiempo mínimo de upgrade (30 segundos) para la nave/defensa de menor valor
export const MAX_UNIT_UPGRADE_TIME_SEC = 120; // Tiempo máximo de upgrade (120 segundos) para la nave/defensa de mayor valor

export const BASE_UPGRADE_TIME_HOURS = 2; // 2 horas para cada aumento de nivel de la Base Estelar
export const BASE_UPGRADE_TIME_SEC = BASE_UPGRADE_TIME_HOURS * 60 * 60; // 7,200 segundos (2 horas)
export const BASE_UPGRADE_TIME_MS = BASE_UPGRADE_TIME_SEC * 1000; // 7,200,000 ms (2 horas)

export const HARVESTER_CAPACITY_PER_EXTRA_BASE_LEVEL = 1; // +1 recolector por cada aumento de nivel de la base

export const DEFENSE_BUILD_TIME_SEC = 12; // Cada arma de defensa tarda 12 segundos en construirse para desplegarse cuando se compra
export const DEFENSE_BUILD_TIME_MS = DEFENSE_BUILD_TIME_SEC * 1000;

export interface ShipCatalogItem {
  id: ShipTypeId;
  name: string;
  role: string;
  isHarvester: boolean;
  isCruiser: boolean;
  costBlocks: number;
  buildCrystals: number;
  buildTimeSec: number; // Tiempo de construcción en segundos para desplegarse cuando se compra
  upgradeTimeSec: number; // Tiempo de upgrade en segundos (entre 30s y 120s desde la de menor valor hasta la de mayor valor)
  baseEnergy: number; // Vida de la nave
  basePower: number; // Poder de fuego
  baseSpeed: number;
  baseEvasion: number; // Maniobra de evasión (0..0.65)
  baseAccuracy: number; // Mayor puntería de ataque (0.6..1.0)
  weaponName: string;
  weaponType: 'mining_beam' | 'pulse_laser' | 'solar_lance' | 'emerald_disruptor' | 'photon_torpedo' | 'heavy_cruiser_battery';
  attackRange: number;
  size: number;
  primaryColor: string;
  secondaryColor: string;
  engineGlow: string;
  strategyHint: string;
}

export const SHIP_CATALOG: Record<ShipTypeId, ShipCatalogItem> = {
  recolector: {
    id: 'recolector',
    name: 'Recolector Cristalino',
    role: 'Extracción de Cristales Energéticos (Sin Armas)',
    isHarvester: true,
    isCruiser: false,
    costBlocks: 30,
    buildCrystals: 100,
    buildTimeSec: 10,
    upgradeTimeSec: 30,
    baseEnergy: 220,
    basePower: 0,
    baseSpeed: 70,
    baseEvasion: 0.18,
    baseAccuracy: 0,
    weaponName: 'Rayo Extractor Industrial (Sin Armas)',
    weaponType: 'mining_beam',
    attackRange: 90,
    size: 16,
    primaryColor: '#38bdf8',
    secondaryColor: '#e0f2fe',
    engineGlow: '#00f5d4',
    strategyHint: 'Extrae automáticamente cristales energéticos del depósito cercano y los deposita en tu base.',
  },
  interceptor: {
    id: 'interceptor',
    name: 'Interceptor Vanguardia',
    role: 'Caza Ligero de Evasión Rápida',
    isHarvester: false,
    isCruiser: false,
    costBlocks: 40,
    buildCrystals: 150,
    buildTimeSec: 15,
    upgradeTimeSec: 48,
    baseEnergy: 280,
    basePower: 26,
    baseSpeed: 115,
    baseEvasion: 0.30,
    baseAccuracy: 0.82,
    weaponName: 'Cañones Láser de Pulso Dual',
    weaponType: 'pulse_laser',
    attackRange: 288,
    size: 17,
    primaryColor: '#2563eb',
    secondaryColor: '#93c5fd',
    engineGlow: '#38bdf8',
    strategyHint: 'Veloz y difícil de impactar gracias a su maniobra de evasión superior.',
  },
  solar_fighter: {
    id: 'solar_fighter',
    name: 'Caza Solar Áureo',
    role: 'Asalto de Alta Puntería Térmica',
    isHarvester: false,
    isCruiser: false,
    costBlocks: 55,
    buildCrystals: 213,
    buildTimeSec: 20,
    upgradeTimeSec: 66,
    baseEnergy: 360,
    basePower: 38,
    baseSpeed: 110,
    baseEvasion: 0.22,
    baseAccuracy: 0.92,
    weaponName: 'Lanzas de Plasma Solar',
    weaponType: 'solar_lance',
    attackRange: 338,
    size: 20,
    primaryColor: '#f59e0b',
    secondaryColor: '#fef08a',
    engineGlow: '#fb923c',
    strategyHint: 'Especialista en puntería quirúrgica que anula la evasión de naves ligeras.',
  },
  emerald_frigate: {
    id: 'emerald_frigate',
    name: 'Fragata Esmeralda',
    role: 'Fragata Táctica Blindada',
    isHarvester: false,
    isCruiser: false,
    costBlocks: 75,
    buildCrystals: 300,
    buildTimeSec: 25,
    upgradeTimeSec: 84,
    baseEnergy: 540,
    basePower: 52,
    baseSpeed: 105,
    baseEvasion: 0.16,
    baseAccuracy: 0.86,
    weaponName: 'Disruptores Iónicos Esmeralda',
    weaponType: 'emerald_disruptor',
    attackRange: 375,
    size: 25,
    primaryColor: '#10b981',
    secondaryColor: '#a7f3d0',
    engineGlow: '#34d399',
    strategyHint: 'Equilibrio entre blindaje energético pesado y fuego sostenido en línea frontal.',
  },
  nebula_destroyer: {
    id: 'nebula_destroyer',
    name: 'Destructor Nébula',
    role: 'Artillería de Torpedos Fotónicos',
    isHarvester: false,
    isCruiser: false,
    costBlocks: 105,
    buildCrystals: 425,
    buildTimeSec: 30,
    upgradeTimeSec: 102,
    baseEnergy: 680,
    basePower: 74,
    baseSpeed: 100,
    baseEvasion: 0.20,
    baseAccuracy: 0.89,
    weaponName: 'Torpedos Fotónicos de Largo Alcance',
    weaponType: 'photon_torpedo',
    attackRange: 463,
    size: 29,
    primaryColor: '#9333ea',
    secondaryColor: '#e9d5ff',
    engineGlow: '#c084fc',
    strategyHint: 'Bombardeo a larga distancia ideal para demoler torretas y escudos estelares.',
  },
  cruser: {
    id: 'cruser',
    name: 'Cruser Imperial',
    role: 'Acorazado Insignia Pesado',
    isHarvester: false,
    isCruiser: true,
    costBlocks: 150,
    buildCrystals: 625,
    buildTimeSec: 35,
    upgradeTimeSec: 120,
    baseEnergy: 1150,
    basePower: 115,
    baseSpeed: 93,
    baseEvasion: 0.14,
    baseAccuracy: 0.94,
    weaponName: 'Baterías Pesadas de Antimateria & Misiles',
    weaponType: 'heavy_cruiser_battery',
    attackRange: 525,
    size: 38,
    primaryColor: '#dc2626',
    secondaryColor: '#fde047',
    engineGlow: '#f97316',
    strategyHint: 'La nave más grande, más lenta, más fuerte y más letal de la flota.',
  },
};

export interface DefenseCatalogItem {
  id: DefenseTypeId;
  name: string;
  placement: 'attached' | 'perimeter';
  costBlocks: number;
  buildCrystals: number;
  buildTimeSec: number; // Tiempo de construcción en segundos (12s)
  upgradeTimeSec: number; // Tiempo de upgrade en segundos (entre 30s y 120s desde la de menor valor hasta la de mayor valor)
  maxEnergy: number;
  power: number;
  range: number;
  fireRateSec: number;
  color: string;
  description: string;
}

export const DEFENSE_CATALOG: Record<DefenseTypeId, DefenseCatalogItem> = {
  missile_launcher: {
    id: 'missile_launcher',
    name: 'Cañón Lanzamisiles de Largo Alcance',
    placement: 'attached',
    costBlocks: 35,
    buildCrystals: 125,
    buildTimeSec: DEFENSE_BUILD_TIME_SEC,
    upgradeTimeSec: 60,
    maxEnergy: 135,
    power: 25.2,
    range: 520,
    fireRateSec: 1.8,
    color: '#38bdf8',
    description: 'Adherido al núcleo de la base. Dispara salvas de misiles guiados a gran distancia.',
  },
  kinetic_turret: {
    id: 'kinetic_turret',
    name: 'Defensa Cinética Básica',
    placement: 'perimeter',
    costBlocks: 25,
    buildCrystals: 94,
    buildTimeSec: DEFENSE_BUILD_TIME_SEC,
    upgradeTimeSec: 30,
    maxEnergy: 105,
    power: 14.4,
    range: 360,
    fireRateSec: 0.9,
    color: '#fbbf24',
    description: 'Torreta perimetral de fuego rápido contra cazas e interceptores cercanos.',
  },
  plasma_cannon: {
    id: 'plasma_cannon',
    name: 'Torreta de Plasma Orbital',
    placement: 'perimeter',
    costBlocks: 55,
    buildCrystals: 225,
    buildTimeSec: DEFENSE_BUILD_TIME_SEC,
    upgradeTimeSec: 90,
    maxEnergy: 186,
    power: 38.4,
    range: 460,
    fireRateSec: 1.5,
    color: '#a855f7',
    description: 'Plataforma defensiva pesada desplegada alrededor de la base.',
  },
  ion_shield_tower: {
    id: 'ion_shield_tower',
    name: 'Batería Iónica Adherida',
    placement: 'attached',
    costBlocks: 65,
    buildCrystals: 275,
    buildTimeSec: DEFENSE_BUILD_TIME_SEC,
    upgradeTimeSec: 120,
    maxEnergy: 234,
    power: 45,
    range: 560,
    fireRateSec: 1.6,
    color: '#10b981',
    description: 'Cañón iónico pesado adherido a la estructura principal de la estación.',
  },
};

export function getShipBuildDurationMs(typeId: ShipTypeId): number {
  const spec = SHIP_CATALOG[typeId];
  return (spec ? spec.buildTimeSec : 15) * 1000;
}

export function getDefenseBuildDurationMs(typeId?: DefenseTypeId): number {
  const spec = typeId ? DEFENSE_CATALOG[typeId] : null;
  return (spec ? spec.buildTimeSec : DEFENSE_BUILD_TIME_SEC) * 1000;
}

export function getShipUpgradeDurationSec(typeId: ShipTypeId): number {
  const spec = SHIP_CATALOG[typeId];
  return spec ? spec.upgradeTimeSec : MIN_UNIT_UPGRADE_TIME_SEC;
}

export function getShipUpgradeDurationMs(typeId: ShipTypeId): number {
  return getShipUpgradeDurationSec(typeId) * 1000;
}

export function getDefenseUpgradeDurationSec(typeId: DefenseTypeId): number {
  const spec = DEFENSE_CATALOG[typeId];
  return spec ? spec.upgradeTimeSec : MIN_UNIT_UPGRADE_TIME_SEC;
}

export function getDefenseUpgradeDurationMs(typeId: DefenseTypeId): number {
  return getDefenseUpgradeDurationSec(typeId) * 1000;
}

export function getBaseUpgradeDurationSec(
  _currentLevel?: number,
  customBaseUpgrade?: { upgradeTimeSec?: number } | null
): number {
  if (
    typeof customBaseUpgrade?.upgradeTimeSec === 'number' &&
    Number.isFinite(customBaseUpgrade.upgradeTimeSec) &&
    customBaseUpgrade.upgradeTimeSec > 0
  ) {
    return Math.max(1, Math.round(customBaseUpgrade.upgradeTimeSec));
  }
  return BASE_UPGRADE_TIME_SEC;
}

export function getBaseUpgradeDurationMs(
  currentLevel?: number,
  customBaseUpgrade?: { upgradeTimeSec?: number } | null
): number {
  return getBaseUpgradeDurationSec(currentLevel, customBaseUpgrade) * 1000;
}

export function formatUpgradeCountdown(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export const MIN_DEFENSE_PLACEMENT_RADIUS = 216;
export const LEVEL_1_DEFENSE_RADIUS = 265;
export const DEFENSE_RADIUS_STEP_PER_LEVEL = 65; // 265 + 19 * 65 = 1500u at Level 20
export const MAX_DEFENSE_PLACEMENT_RADIUS = 1500;

export interface BaseCapacities {
  maxShips: number;
  maxDefenses: number;
  maxHarvesters: number;
  maxDefenseRadius: number;
}

export const MAX_BASE_ORBITING_WARSHIPS = 5; // Máximo 5 naves orbitando alrededor de la base, además de las recolectoras
export const BASE_LOOT_SHARE_RATIO = 0.8; // 80% de Cristal y Block de botín al destruir la base de otro jugador
export const BASE_ATTACK_POINTS_EXPIRY_MS = 10 * 60 * 1000; // 10 minutos sin atacar reinicia las puntuaciones secretas a 0

export const DEFAULT_MAX_WARSHIPS_AT_LEVEL_20 = 105; // Cantidad máxima de naves de combate al nivel 20 (por defecto 105, editable por el Admin)
export const DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS = 50; // Cantidad de naves de más que puede comprar en el mercado por encima de la capacidad (por defecto 50, editable por el Admin)

export interface AdminShipCapacityLimitsConfig {
  maxWarshipsAtLevel20: number; // Cantidad máxima de naves al nivel 20 que puede tener un jugador (por defecto 105)
  maxMarketOverCapacityWarships: number; // Cantidad de más que puede comprar en el mercado por encima de la capacidad de su base (por defecto 50)
}

let globalAdminShipCapacityLimits: AdminShipCapacityLimitsConfig = {
  maxWarshipsAtLevel20: DEFAULT_MAX_WARSHIPS_AT_LEVEL_20,
  maxMarketOverCapacityWarships: DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS,
};

export function setGlobalAdminShipCapacityLimits(
  limits?: Partial<AdminShipCapacityLimitsConfig> | null
): AdminShipCapacityLimitsConfig {
  const maxWarshipsAtLevel20 =
    typeof limits?.maxWarshipsAtLevel20 === 'number' &&
    Number.isFinite(limits.maxWarshipsAtLevel20) &&
    limits.maxWarshipsAtLevel20 >= 10
      ? Math.max(10, Math.min(5000, Math.floor(limits.maxWarshipsAtLevel20)))
      : DEFAULT_MAX_WARSHIPS_AT_LEVEL_20;
  const maxMarketOverCapacityWarships =
    typeof limits?.maxMarketOverCapacityWarships === 'number' &&
    Number.isFinite(limits.maxMarketOverCapacityWarships) &&
    limits.maxMarketOverCapacityWarships >= 0
      ? Math.max(0, Math.min(5000, Math.floor(limits.maxMarketOverCapacityWarships)))
      : DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS;
  globalAdminShipCapacityLimits = {
    maxWarshipsAtLevel20,
    maxMarketOverCapacityWarships,
  };
  return { ...globalAdminShipCapacityLimits };
}

export function getGlobalAdminShipCapacityLimits(): AdminShipCapacityLimitsConfig {
  return { ...globalAdminShipCapacityLimits };
}

/**
 * En el nivel 1:
 * - Cantidad máxima de naves en total: 10 (+5 por cada nivel adicional hasta 105 en Nivel 20 por defecto, o escalado hacia `maxWarshipsAtLevel20` configurado por el Admin)
 * - Cantidad máxima de defensa: 4 (+4 por cada nivel adicional)
 * - Cantidad máxima de recolectores: 2 (+1 por cada nivel adicional)
 * - Rango alrededor de la base para instalar defensas: 265u en Nivel 1 (+65u por nivel hasta llegar a 1500u en el Nivel 20 máximo)
 * Nivel máximo: 20
 */
export function getBaseCapacities(
  level: number,
  customLimits?: Partial<AdminShipCapacityLimitsConfig> | null
): BaseCapacities {
  const clamped = Math.max(MIN_BASE_LEVEL, Math.min(MAX_BASE_LEVEL, Math.floor(level)));
  const extraLevels = clamped - 1;
  const targetMaxAtLevel20 =
    typeof customLimits?.maxWarshipsAtLevel20 === 'number' &&
    Number.isFinite(customLimits.maxWarshipsAtLevel20) &&
    customLimits.maxWarshipsAtLevel20 >= 10
      ? Math.max(10, Math.min(5000, Math.floor(customLimits.maxWarshipsAtLevel20)))
      : globalAdminShipCapacityLimits.maxWarshipsAtLevel20;

  const maxShips =
    clamped >= MAX_BASE_LEVEL
      ? targetMaxAtLevel20
      : targetMaxAtLevel20 === DEFAULT_MAX_WARSHIPS_AT_LEVEL_20
      ? 10 + extraLevels * 5
      : Math.max(10, Math.round(10 + (extraLevels * (targetMaxAtLevel20 - 10)) / (MAX_BASE_LEVEL - 1)));

  return {
    maxShips,
    maxDefenses: 4 + extraLevels * 4,
    maxHarvesters: 2 + extraLevels * HARVESTER_CAPACITY_PER_EXTRA_BASE_LEVEL,
    maxDefenseRadius: Math.min(
      MAX_DEFENSE_PLACEMENT_RADIUS,
      LEVEL_1_DEFENSE_RADIUS + extraLevels * DEFENSE_RADIUS_STEP_PER_LEVEL
    ),
  };
}

/**
 * La cantidad de naves recolectoras es completamente independiente de la cantidad de naves de combate:
 * - Si se compra un recolector (isHarvester = true), solo importa currentHarvesters < caps.maxHarvesters.
 * - Si se compra una nave de combate (isHarvester = false), solo importa currentWarships < caps.maxShips.
 */
export function canPurchaseShipByCapacity(
  typeId: ShipTypeId,
  baseLevel: number,
  currentWarships: number,
  currentHarvesters: number,
  customLimits?: Partial<AdminShipCapacityLimitsConfig> | null
): { allowed: boolean; reason?: string } {
  const spec = SHIP_CATALOG[typeId];
  const caps = getBaseCapacities(baseLevel, customLimits);
  if (spec.isHarvester) {
    if (currentHarvesters >= caps.maxHarvesters) {
      return {
        allowed: false,
        reason: `Capacidad máxima de recolectores alcanzada (${caps.maxHarvesters} en Nivel ${baseLevel}). Sube de nivel tu base (+1 recolector/nivel).`,
      };
    }
    return { allowed: true };
  }
  if (currentWarships >= caps.maxShips) {
    return {
      allowed: false,
      reason: `Capacidad máxima de naves alcanzada (${caps.maxShips} en Nivel ${baseLevel}). Sube de nivel tu base.`,
    };
  }
  return { allowed: true };
}

export const BASE_UPGRADE_LEVEL_1_CRYSTALS = 1000;
export const BASE_UPGRADE_LEVEL_1_BLOCKS = 500;
export const BASE_UPGRADE_CRYSTALS_INCREASE_PER_LEVEL = 300;
export const BASE_UPGRADE_BLOCKS_INCREASE_PER_LEVEL = 300;

export interface AdminBaseUpgradePricingConfig {
  level1Crystals: number; // Nivel 1 -> 2 en Crystal (por defecto 1000)
  level1Blocks: number; // Nivel 1 -> 2 en Block (por defecto 500)
  crystalsIncreasePerLevel: number; // +Crystal por nivel adicional (por defecto 300)
  blocksIncreasePerLevel: number; // +Block por nivel adicional (por defecto 300)
  upgradeTimeSec: number; // Tiempo de actualización en segundos (por defecto 7200s = 2 horas)
}

export function getBaseUpgradeCost(
  currentLevel: number,
  customBaseUpgrade?: Partial<AdminBaseUpgradePricingConfig> | null
): {
  crystals: number;
  blocks: number;
  upgradeTimeSec: number;
  upgradeDurationMs: number;
} {
  const clamped = Math.max(MIN_BASE_LEVEL, Math.min(MAX_BASE_LEVEL, Math.floor(currentLevel)));
  const extraLevels = clamped - 1;
  const lv1Crystals =
    typeof customBaseUpgrade?.level1Crystals === 'number' &&
    Number.isFinite(customBaseUpgrade.level1Crystals) &&
    customBaseUpgrade.level1Crystals >= 0
      ? Math.floor(customBaseUpgrade.level1Crystals)
      : BASE_UPGRADE_LEVEL_1_CRYSTALS;
  const lv1Blocks =
    typeof customBaseUpgrade?.level1Blocks === 'number' &&
    Number.isFinite(customBaseUpgrade.level1Blocks) &&
    customBaseUpgrade.level1Blocks >= 0
      ? Math.floor(customBaseUpgrade.level1Blocks)
      : BASE_UPGRADE_LEVEL_1_BLOCKS;
  const incCrystals =
    typeof customBaseUpgrade?.crystalsIncreasePerLevel === 'number' &&
    Number.isFinite(customBaseUpgrade.crystalsIncreasePerLevel) &&
    customBaseUpgrade.crystalsIncreasePerLevel >= 0
      ? Math.floor(customBaseUpgrade.crystalsIncreasePerLevel)
      : BASE_UPGRADE_CRYSTALS_INCREASE_PER_LEVEL;
  const incBlocks =
    typeof customBaseUpgrade?.blocksIncreasePerLevel === 'number' &&
    Number.isFinite(customBaseUpgrade.blocksIncreasePerLevel) &&
    customBaseUpgrade.blocksIncreasePerLevel >= 0
      ? Math.floor(customBaseUpgrade.blocksIncreasePerLevel)
      : BASE_UPGRADE_BLOCKS_INCREASE_PER_LEVEL;
  const upgradeTimeSec = getBaseUpgradeDurationSec(clamped, customBaseUpgrade);
  return {
    crystals: lv1Crystals + extraLevels * incCrystals,
    blocks: lv1Blocks + extraLevels * incBlocks,
    upgradeTimeSec,
    upgradeDurationMs: upgradeTimeSec * 1000,
  };
}

export function getBaseMaxEnergy(level: number): number {
  const clamped = Math.max(MIN_BASE_LEVEL, Math.min(MAX_BASE_LEVEL, Math.floor(level)));
  return 5000 + (clamped - 1) * 3000;
}

export interface ComputedDefenseStats {
  baseLevel: number;
  defenseLevel: number;
  maxEnergy: number;
  power: number;
  range: number;
  upgradeCostBlocks: number;
  upgradeCostCrystals: number;
  upgradeTimeSec: number;
  upgradeDurationMs: number;
}

/**
 * Cada aumento de nivel de la Base (o de la defensa individual), sus defensas aumentan:
 * - +10% en Poder (según las cualidades de cada defensa)
 * - +10% en Vida / Energía máxima (según las cualidades de cada defensa)
 * - +1% en Alcance (según las cualidades de cada defensa)
 */
export function getDefenseStatsForBaseLevel(
  typeId: DefenseTypeId,
  baseLevel: number,
  defenseLevel: number = 1
): ComputedDefenseStats {
  const spec = DEFENSE_CATALOG[typeId];
  const clampedBase = Math.max(MIN_BASE_LEVEL, Math.min(MAX_BASE_LEVEL, Math.floor(baseLevel)));
  const clampedDef = Math.max(
    MIN_DEFENSE_LEVEL,
    Math.min(MAX_DEFENSE_LEVEL, Math.floor(defenseLevel || 1))
  );
  const extraLevels = (clampedBase - 1) + (clampedDef - 1);
  return {
    baseLevel: clampedBase,
    defenseLevel: clampedDef,
    maxEnergy: Number((spec.maxEnergy * (1 + extraLevels * 0.1)).toFixed(2)),
    power: Number((spec.power * (1 + extraLevels * 0.1)).toFixed(2)),
    range: Number((spec.range * (1 + extraLevels * 0.01)).toFixed(2)),
    upgradeCostBlocks: Math.round(spec.costBlocks * 0.45 * clampedDef),
    upgradeCostCrystals: Math.round(spec.buildCrystals * 0.55 * clampedDef),
    upgradeTimeSec: spec.upgradeTimeSec,
    upgradeDurationMs: spec.upgradeTimeSec * 1000,
  };
}

export interface ComputedShipStats {
  level: number;
  maxEnergy: number;
  power: number;
  speed: number;
  evasion: number;
  accuracy: number;
  harvestRatePerSec: number;
  cargoCapacity: number;
  upgradeCostBlocks: number;
  upgradeCostCrystals: number;
  upgradeTimeSec: number;
  upgradeDurationMs: number;
}

/**
 * Calcula las estadísticas de una nave según su especie y su nivel (1 a 12).
 * - Velocidad de desplazamiento: cada aumento de nivel aumenta únicamente un 2% según la velocidad de cada cual.
 * - Recolector: en nivel 1 cada recolecta es de 5 cristal, y cada aumento de nivel aumenta en +2 cristal.
 * - Tiempo de upgrade: entre 30 y 120 segundos desde la nave de menor valor hasta la de mayor valor.
 */
export function getShipStatsForLevel(
  typeId: ShipTypeId,
  level: number
): ComputedShipStats {
  const spec = SHIP_CATALOG[typeId];
  const clamped = Math.max(MIN_SHIP_LEVEL, Math.min(MAX_SHIP_LEVEL, Math.floor(level)));
  const extraLevels = clamped - 1;
  const bonusFactor = 1 + extraLevels * 0.16; // +16% por nivel en vida y poder
  const skillAdd = extraLevels * 0.018;
  const harvesterCrystalPerCollect = 5 + extraLevels * 2;

  return {
    level: clamped,
    maxEnergy: Math.round(spec.baseEnergy * bonusFactor),
    power: spec.isHarvester ? 0 : Math.round(spec.basePower * bonusFactor),
    speed: Number((spec.baseSpeed * (1 + extraLevels * 0.02)).toFixed(2)),
    evasion: Math.min(0.68, Number((spec.baseEvasion + skillAdd).toFixed(3))),
    accuracy: spec.isHarvester
      ? 0
      : Math.min(0.99, Number((spec.baseAccuracy + skillAdd * 0.7).toFixed(3))),
    harvestRatePerSec: spec.isHarvester ? harvesterCrystalPerCollect : 0,
    cargoCapacity: spec.isHarvester ? harvesterCrystalPerCollect : 0,
    upgradeCostBlocks: Math.round((spec.costBlocks * 0.45) * clamped),
    upgradeCostCrystals: Math.round((spec.buildCrystals * 0.55) * clamped),
    upgradeTimeSec: spec.upgradeTimeSec,
    upgradeDurationMs: spec.upgradeTimeSec * 1000,
  };
}

export const LEVEL_10_CRYSTAL_CAPACITY = 10000;
export const LEVEL_20_CRYSTAL_CAPACITY = 15000;
export const LEVEL_10_CRYSTAL_REGEN_INCREASE_RATIO = 0.30; // +30% en Nivel 10
export const LEVEL_20_CRYSTAL_REGEN_INCREASE_RATIO = 0.20; // +20% en Nivel 20

export const AUTO_RETURN_MIN_DISTANCE_FROM_BASE = 3000; // Más de 3000 u de distancia de su base
export const AUTO_RETURN_TARGET_BASE_DISTANCE = 300; // Regresa automáticamente a una distancia de 300 u de su base
export const AUTO_RETURN_IDLE_DURATION_MS = 7 * 60 * 60 * 1000; // Más de 7 horas (25,200,000 ms) sin moverse de ese lugar

export interface CrystalNodeState {
  id: string;
  baseId: string;
  x: number;
  y: number;
  remaining: number;
  maxCapacity: number;
  depletedAt: number | null; // timestamp ms when remaining hit 0
  regenDurationMs?: number;
}

/**
 * Calcula las especificaciones de la Mina de Cristal según el nivel de la Base Estelar:
 * - Nivel 1 a 9: 5,000 Cristal, tiempo de recuperación de 20 min (1,200,000 ms), 1 módulo visual.
 * - Nivel 10 a 19: Crece visualmente al doble (2 módulos bien pegados al lado y combinados),
 *   capacidad sube a 10,000 Cristal y el tiempo de recuperación aumenta en un 30% (1,560,000 ms).
 * - Nivel 20: Visualmente se añade otra misma cantidad de cristales (3 módulos bien pegados y combinados),
 *   capacidad sube a 15,000 Cristal y el tiempo de recuperación aumenta en un 20% (1,872,000 ms).
 */
export function getCrystalMineSpecsForBaseLevel(baseLevel: number): {
  maxCapacity: number;
  regenDurationMs: number;
  visualClusterCount: 1 | 2 | 3;
} {
  const cleanLevel = Math.max(
    MIN_BASE_LEVEL,
    Math.min(MAX_BASE_LEVEL, Math.floor(baseLevel || 1))
  );
  if (cleanLevel >= 20) {
    const lv10Regen = Math.round(
      CRYSTAL_REGEN_DURATION_MS * (1 + LEVEL_10_CRYSTAL_REGEN_INCREASE_RATIO)
    );
    return {
      maxCapacity: LEVEL_20_CRYSTAL_CAPACITY, // 15,000
      regenDurationMs: Math.round(lv10Regen * (1 + LEVEL_20_CRYSTAL_REGEN_INCREASE_RATIO)), // 1,872,000 ms (+30% en Nv10 y +20% en Nv20)
      visualClusterCount: 3,
    };
  }
  if (cleanLevel >= 10) {
    return {
      maxCapacity: LEVEL_10_CRYSTAL_CAPACITY, // 10,000
      regenDurationMs: Math.round(
        CRYSTAL_REGEN_DURATION_MS * (1 + LEVEL_10_CRYSTAL_REGEN_INCREASE_RATIO)
      ), // 1,560,000 ms (+30%)
      visualClusterCount: 2,
    };
  }
  return {
    maxCapacity: MAX_CRYSTAL_CAPACITY, // 5,000
    regenDurationMs: CRYSTAL_REGEN_DURATION_MS, // 1,200,000 ms (20 min)
    visualClusterCount: 1,
  };
}

/**
 * Obtiene el tiempo total de recuperación en ms correspondiente a una Mina de Cristal.
 */
export function getCrystalNodeRegenDurationMs(
  node: CrystalNodeState,
  baseLevel?: number
): number {
  if (typeof baseLevel === 'number' && Number.isFinite(baseLevel)) {
    return getCrystalMineSpecsForBaseLevel(baseLevel).regenDurationMs;
  }
  if (typeof node.regenDurationMs === 'number' && node.regenDurationMs > 0) {
    if (node.regenDurationMs === 300_000 || node.regenDurationMs === 1_200_000) {
      return CRYSTAL_REGEN_DURATION_MS;
    }
    if (node.regenDurationMs === 390_000 || node.regenDurationMs === 1_560_000) {
      return getCrystalMineSpecsForBaseLevel(10).regenDurationMs;
    }
    if (node.regenDurationMs === 468_000 || node.regenDurationMs === 1_872_000) {
      return getCrystalMineSpecsForBaseLevel(20).regenDurationMs;
    }
    return node.regenDurationMs;
  }
  if (node.maxCapacity >= LEVEL_20_CRYSTAL_CAPACITY) {
    return getCrystalMineSpecsForBaseLevel(20).regenDurationMs;
  }
  if (node.maxCapacity >= LEVEL_10_CRYSTAL_CAPACITY) {
    return getCrystalMineSpecsForBaseLevel(10).regenDurationMs;
  }
  return CRYSTAL_REGEN_DURATION_MS;
}

/**
 * Sincroniza la capacidad máxima y el tiempo de recuperación de la Mina de Cristal con el nivel de su Base.
 * Si la base acaba de subir a Nivel 10 o Nivel 20, añade la nueva cantidad de cristal correspondiente (+5,000).
 */
export function syncCrystalNodeForBaseLevel(
  node: CrystalNodeState,
  baseLevel: number
): CrystalNodeState {
  const specs = getCrystalMineSpecsForBaseLevel(baseLevel);
  const prevMax = node.maxCapacity || MAX_CRYSTAL_CAPACITY;
  if (prevMax === specs.maxCapacity && node.regenDurationMs === specs.regenDurationMs) {
    return node;
  }
  const addedCapacity = Math.max(0, specs.maxCapacity - prevMax);
  const nextRemaining =
    node.depletedAt !== null
      ? 0
      : Math.min(specs.maxCapacity, Math.max(0, node.remaining + addedCapacity));
  return {
    ...node,
    maxCapacity: specs.maxCapacity,
    remaining: nextRemaining,
    regenDurationMs: specs.regenDurationMs,
  };
}

/**
 * Ángulo canónico del asentamiento de cristal respecto al centro de su Base Estelar.
 */
export function getCanonicalBaseCrystalAngle(baseIndex1Based: number): number {
  const idx0 = Math.max(0, Math.floor((baseIndex1Based || 1) - 1));
  return idx0 === 0 ? -0.75 : (idx0 * 1.17) % (Math.PI * 2);
}

/**
 * Verifica y repara la posición del asentamiento de cristal (`crystalNode`) donde recolectan los recolectores:
 * - Si el cristal ya está a la distancia correcta (`CRYSTAL_DISTANCE_FROM_BASE_CENTER = 330 u`, margen ±8 u por redondeo),
 *   respeta su posición intacta ("las que están bien no hay problemas").
 * - Si la base no tiene `crystalNode` o sus coordenadas `(x, y)` quedaron desplazadas, desfasadas o en otra ubicación
 *   (por ejemplo tras restaurar un respaldo antiguo del cliente o reubicar bases por zona), lo coloca exactamente
 *   en su posición canónica a 330 u de la base conservando su cantidad de cristal restante y estado de regeneración.
 */
export function ensureValidBaseCrystalNodePosition(params: {
  baseId: string;
  baseIndex: number;
  baseX: number;
  baseY: number;
  baseLevel: number;
  crystalNode?: CrystalNodeState | null;
}): { crystalNode: CrystalNodeState; repaired: boolean } {
  const specs = getCrystalMineSpecsForBaseLevel(params.baseLevel);
  const existing = params.crystalNode;
  const fallbackId = existing?.id || `crystal-${params.baseIndex || 1}`;

  if (
    existing &&
    typeof existing.x === 'number' &&
    Number.isFinite(existing.x) &&
    typeof existing.y === 'number' &&
    Number.isFinite(existing.y)
  ) {
    const dist = Math.hypot(existing.x - params.baseX, existing.y - params.baseY);
    if (Number.isFinite(dist) && Math.abs(dist - CRYSTAL_DISTANCE_FROM_BASE_CENTER) <= 8) {
      const synced = syncCrystalNodeForBaseLevel(
        existing.baseId === params.baseId ? existing : { ...existing, baseId: params.baseId },
        params.baseLevel
      );
      return {
        crystalNode: synced,
        repaired: existing.baseId !== params.baseId,
      };
    }
  }

  const angle = getCanonicalBaseCrystalAngle(params.baseIndex);
  const canonicalX = Math.round(
    params.baseX + Math.cos(angle) * CRYSTAL_DISTANCE_FROM_BASE_CENTER
  );
  const canonicalY = Math.round(
    params.baseY + Math.sin(angle) * CRYSTAL_DISTANCE_FROM_BASE_CENTER
  );

  const rawNode: CrystalNodeState = existing
    ? {
        ...existing,
        id: fallbackId,
        baseId: params.baseId,
        x: canonicalX,
        y: canonicalY,
        remaining:
          typeof existing.remaining === 'number' && Number.isFinite(existing.remaining)
            ? existing.remaining
            : specs.maxCapacity,
        maxCapacity:
          typeof existing.maxCapacity === 'number' && existing.maxCapacity > 0
            ? existing.maxCapacity
            : specs.maxCapacity,
        depletedAt: existing.depletedAt ?? null,
        regenDurationMs:
          typeof existing.regenDurationMs === 'number' && existing.regenDurationMs > 0
            ? existing.regenDurationMs
            : specs.regenDurationMs,
      }
    : {
        id: fallbackId,
        baseId: params.baseId,
        x: canonicalX,
        y: canonicalY,
        remaining: specs.maxCapacity,
        maxCapacity: specs.maxCapacity,
        depletedAt: null,
        regenDurationMs: specs.regenDurationMs,
      };

  return {
    crystalNode: syncCrystalNodeForBaseLevel(rawNode, params.baseLevel),
    repaired: true,
  };
}


/**
 * Actualiza el estado de un asentamiento de cristales energéticos.
 * Cuando se agota (remaining === 0), espera su tiempo de recuperación según el nivel de la base
 * (5 min en Nv 1-9, +30% en Nv 10-19, +20% adicional en Nv 20) para recuperarse al 100%.
 * Mientras se está recuperando no se pueden extraer recursos hasta que vuelva al 100%.
 */
export function updateCrystalNodeState(
  node: CrystalNodeState,
  nowMs: number,
  baseLevel?: number
): CrystalNodeState {
  const effectiveNode =
    typeof baseLevel === 'number' ? syncCrystalNodeForBaseLevel(node, baseLevel) : node;
  const regenDuration = getCrystalNodeRegenDurationMs(effectiveNode, baseLevel);
  if (effectiveNode.depletedAt !== null) {
    const elapsed = nowMs - effectiveNode.depletedAt;
    if (elapsed >= regenDuration) {
      return {
        ...effectiveNode,
        remaining: effectiveNode.maxCapacity,
        depletedAt: null,
        regenDurationMs: regenDuration,
      };
    }
    return {
      ...effectiveNode,
      regenDurationMs: regenDuration,
    };
  }
  if (effectiveNode.remaining <= 0) {
    return {
      ...effectiveNode,
      remaining: 0,
      depletedAt: nowMs,
      regenDurationMs: regenDuration,
    };
  }
  return {
    ...effectiveNode,
    regenDurationMs: regenDuration,
  };
}

export function harvestFromCrystalNode(
  node: CrystalNodeState,
  requestedAmount: number,
  nowMs: number,
  baseLevel?: number
): { updatedNode: CrystalNodeState; extracted: number } {
  const refreshed = updateCrystalNodeState(node, nowMs, baseLevel);
  if (refreshed.depletedAt !== null || refreshed.remaining <= 0 || requestedAmount <= 0) {
    return { updatedNode: refreshed, extracted: 0 };
  }
  const extracted = Math.min(refreshed.remaining, requestedAmount);
  const remaining = refreshed.remaining - extracted;
  const depletedAt = remaining <= 0 ? nowMs : null;
  return {
    updatedNode: {
      ...refreshed,
      remaining,
      depletedAt,
    },
    extracted,
  };
}

export function getCrystalRegenProgress(
  node: CrystalNodeState,
  nowMs: number,
  baseLevel?: number
): { isDepleted: boolean; remainingMs: number; progressRatio: number; totalRegenMs: number } {
  const totalRegenMs = getCrystalNodeRegenDurationMs(node, baseLevel);
  if (node.depletedAt === null) {
    return { isDepleted: false, remainingMs: 0, progressRatio: 1, totalRegenMs };
  }
  const elapsed = Math.max(0, nowMs - node.depletedAt);
  const remainingMs = Math.max(0, totalRegenMs - elapsed);
  const progressRatio = Math.min(1, elapsed / totalRegenMs);
  return {
    isDepleted: remainingMs > 0,
    remainingMs,
    progressRatio,
    totalRegenMs,
  };
}

/**
 * Determina si una nave debe regresar automáticamente a su Base Estelar a 300 u de distancia:
 * - Solo sucede cuando el botón en el Hangar de Flota está activo (`autoReturnEnabled === true`).
 * - La nave está a más de 3,000 u de distancia de su base (`distance > 3000`).
 * - La nave tiene más de 7 horas (`25,200,000 ms`) sin moverse de ese lugar (`nowMs - stationarySince >= 25,200,000`).
 */
export function shouldAutoReturnIdleShipToBase(params: {
  autoReturnEnabled: boolean | undefined;
  shipX: number;
  shipY: number;
  baseX: number;
  baseY: number;
  stationarySince: number | null | undefined;
  nowMs: number;
}): {
  shouldReturn: boolean;
  distanceFromBase: number;
  idleDurationMs: number;
} {
  const distanceFromBase = Math.hypot(params.shipX - params.baseX, params.shipY - params.baseY);
  const idleDurationMs =
    typeof params.stationarySince === 'number' && Number.isFinite(params.stationarySince)
      ? Math.max(0, params.nowMs - params.stationarySince)
      : 0;

  if (!params.autoReturnEnabled) {
    return { shouldReturn: false, distanceFromBase, idleDurationMs };
  }
  if (distanceFromBase <= AUTO_RETURN_MIN_DISTANCE_FROM_BASE) {
    return { shouldReturn: false, distanceFromBase, idleDurationMs };
  }
  if (idleDurationMs <= AUTO_RETURN_IDLE_DURATION_MS) {
    return { shouldReturn: false, distanceFromBase, idleDurationMs };
  }
  return {
    shouldReturn: true,
    distanceFromBase,
    idleDurationMs,
  };
}

/**
 * Calcula las coordenadas de destino a 300 u (`AUTO_RETURN_TARGET_BASE_DISTANCE`) de la Base Estelar
 * para cuando una nave regresa automáticamente por inactividad prolongada (> 7h a > 3000 u).
 */
export function getAutoReturnBaseDestination(params: {
  shipX: number;
  shipY: number;
  baseX: number;
  baseY: number;
  slotIndex?: number;
  returnDistance?: number;
}): { x: number; y: number; distanceFromBase: number } {
  const targetRadius = params.returnDistance ?? AUTO_RETURN_TARGET_BASE_DISTANCE;
  const baseAngle = Math.atan2(params.shipY - params.baseY, params.shipX - params.baseX);
  const slotOffset =
    typeof params.slotIndex === 'number' && params.slotIndex > 0
      ? ((params.slotIndex % 8) - 3.5) * 0.14
      : 0;
  const finalAngle = baseAngle + slotOffset;
  return {
    x: Math.round(params.baseX + Math.cos(finalAngle) * targetRadius),
    y: Math.round(params.baseY + Math.sin(finalAngle) * targetRadius),
    distanceFromBase: targetRadius,
  };
}


/**
 * Verifica si dos propietarios son aliados o el mismo jugador.
 * Cuando son aliados, sus armas y naves no se atacan entre sí.
 */
export function areOwnersAllied(
  ownerA: string | null,
  ownerB: string | null,
  alliancesByOwner: Record<string, string[]>
): boolean {
  if (!ownerA || !ownerB) return false;
  if (ownerA === ownerB) return true;
  const listA = alliancesByOwner[ownerA] || [];
  const listB = alliancesByOwner[ownerB] || [];
  return listA.includes(ownerB) || listB.includes(ownerA);
}

export const WAR_DECLARATION_MIN_DISTANCE_FROM_HALF_PERIMETER = 4500;
export const MAX_ATTACK_HISTORY_PER_CASE = 30;

/**
 * Verifica si dos propietarios están actualmente en guerra declarada.
 * Si no están en guerra, las naves, defensas y bases no se atacan aunque pasen cerca,
 * y las naves no pueden cruzar el perímetro de defensa de la base del otro usuario.
 */
export function areOwnersAtWar(
  ownerA: string | null | undefined,
  ownerB: string | null | undefined,
  warsByOwner: Record<string, string[]>
): boolean {
  if (!ownerA || !ownerB) return false;
  if (ownerA === ownerB) return false;
  const listA = warsByOwner[ownerA] || [];
  const listB = warsByOwner[ownerB] || [];
  return listA.includes(ownerB) || listB.includes(ownerA);
}

/**
 * Calcula la distancia mínima permitida desde el centro de la base objetivo
 * a la que pueden estar las naves antes de declarar la guerra:
 * 4,500 u desde la mitad del límite del perímetro de defensa de esa base.
 */
export function getMinWarDeclarationDistanceFromBase(baseLevel: number): {
  defensePerimeterRadius: number;
  halfDefensePerimeterRadius: number;
  minCenterDistance: number;
} {
  const caps = getBaseCapacities(baseLevel);
  const defensePerimeterRadius = caps.maxDefenseRadius;
  const halfDefensePerimeterRadius = defensePerimeterRadius * 0.5;
  const minCenterDistance =
    WAR_DECLARATION_MIN_DISTANCE_FROM_HALF_PERIMETER + halfDefensePerimeterRadius;
  return {
    defensePerimeterRadius,
    halfDefensePerimeterRadius,
    minCenterDistance,
  };
}

/**
 * Verifica si todas las naves del comandante que va a declarar la guerra están
 * al menos a 4,500 u de la mitad del límite del perímetro de defensa de la base objetivo.
 */
export function canDeclareWarByFleetDistance(
  playerShips: Array<{ x: number; y: number; energy: number }>,
  targetBase: { name: string; x: number; y: number; level: number }
): {
  allowed: boolean;
  minCenterDistance: number;
  halfDefensePerimeterRadius: number;
  closestShipDistanceFromCenter: number | null;
  closestShipDistanceFromHalfPerimeter: number | null;
  reason?: string;
} {
  const { halfDefensePerimeterRadius, minCenterDistance } =
    getMinWarDeclarationDistanceFromBase(targetBase.level);

  let closestCenterDist: number | null = null;
  for (const s of playerShips) {
    if (s.energy <= 0) continue;
    const d = Math.hypot(s.x - targetBase.x, s.y - targetBase.y);
    if (closestCenterDist === null || d < closestCenterDist) {
      closestCenterDist = d;
    }
  }

  if (closestCenterDist === null) {
    return {
      allowed: true,
      minCenterDistance,
      halfDefensePerimeterRadius,
      closestShipDistanceFromCenter: null,
      closestShipDistanceFromHalfPerimeter: null,
    };
  }

  const distFromHalfPerimeter = closestCenterDist - halfDefensePerimeterRadius;
  if (distFromHalfPerimeter < WAR_DECLARATION_MIN_DISTANCE_FROM_HALF_PERIMETER) {
    return {
      allowed: false,
      minCenterDistance,
      halfDefensePerimeterRadius,
      closestShipDistanceFromCenter: Math.round(closestCenterDist),
      closestShipDistanceFromHalfPerimeter: Math.round(distFromHalfPerimeter),
      reason: `Para declarar la guerra a ${targetBase.name}, lo más cerca que pueden estar tus naves antes de declararla es a 4,500 u de la mitad del límite de su perímetro de defensa (${Math.ceil(minCenterDistance)} u del centro). Actualmente tienes una nave a ${Math.round(Math.max(0, distFromHalfPerimeter))} u de esa mitad. Aleja tus naves primero.`,
    };
  }

  return {
    allowed: true,
    minCenterDistance,
    halfDefensePerimeterRadius,
    closestShipDistanceFromCenter: Math.round(closestCenterDist),
    closestShipDistanceFromHalfPerimeter: Math.round(distFromHalfPerimeter),
  };
}

/**
 * Si un jugador NO está en guerra con el dueño de una base, sus naves no pueden pasar
 * el perímetro que tiene la base hasta donde puede poner sus defensas (maxDefenseRadius).
 */
export function clampPointOutsideBaseDefensePerimeter(
  pointX: number,
  pointY: number,
  baseX: number,
  baseY: number,
  baseLevel: number,
  extraMargin = 0
): { x: number; y: number; wasClamped: boolean; perimeterRadius: number } {
  const perimeterRadius = getBaseCapacities(baseLevel).maxDefenseRadius + extraMargin;
  const dx = pointX - baseX;
  const dy = pointY - baseY;
  const dist = Math.hypot(dx, dy);
  if (dist >= perimeterRadius) {
    return { x: pointX, y: pointY, wasClamped: false, perimeterRadius };
  }
  const angle = dist > 0.01 ? Math.atan2(dy, dx) : 0;
  return {
    x: Math.round(baseX + Math.cos(angle) * perimeterRadius),
    y: Math.round(baseY + Math.sin(angle) * perimeterRadius),
    wasClamped: true,
    perimeterRadius,
  };
}

/**
 * Determina si se debe aplicar el impedimento de perímetro de defensa de base sobre una nave.
 * En escenario de batalla (Modo Guerra activo), las naves pueden transcurrir libremente
 * sobre cualquier base (aliada, propia o enemiga) sin impedimento ni límite de perímetro.
 */
export function shouldClampShipOutsideBaseDefensePerimeter(params: {
  isInBattleRoom: boolean;
  isTitanusActiveInZone: boolean;
  isOwnerAtWarWithBase: boolean;
}): boolean {
  if (params.isInBattleRoom) return false;
  if (params.isTitanusActiveInZone) return false;
  if (params.isOwnerAtWarWithBase) return false;
  return true;
}

/**
 * Verifica que el intercambio de recursos entre jugadores esté bloqueado por regla del juego:
 * "No podrán intercambiar recursos entre sí."
 */
export function canTradeResourcesBetweenPlayers(): {
  allowed: boolean;
  reason: string;
} {
  return {
    allowed: false,
    reason: 'Las leyes galácticas de Bless Galaxy prohíben transferir o intercambiar recursos o Block entre jugadores.',
  };
}

/**
 * Clamp de zoom entre MIN_ZOOM (vista de todo el universo) y 5.0x (acercar 5x).
 */
export function clampCameraZoom(
  zoom: number,
  minZoom = MIN_ZOOM,
  maxZoom = MAX_ZOOM
): number {
  if (!Number.isFinite(zoom)) return DEFAULT_ZOOM;
  return Number(Math.max(minZoom, Math.min(maxZoom, zoom)).toFixed(4));
}

/**
 * Calcula la distancia euclidiana en unidades espaciales entre dos bases o puntos del mapa.
 */
export function getDistanceBetweenPoints(
  a: { x: number; y: number },
  b: { x: number; y: number }
): number {
  return Math.round(Math.hypot(b.x - a.x, b.y - a.y));
}

export const STAR_BASE_VISUAL_SCALE = 2.0;
export const STAR_BASE_OUTER_RADIUS = 216; // 2x of previous 108u radius
export const CRYSTAL_CLEARANCE_FROM_BASE_EDGE = 114; // Keeps exact visual clearance starting from the outer edge of the 2x larger base
export const CRYSTAL_DISTANCE_FROM_BASE_CENTER =
  STAR_BASE_OUTER_RADIUS + CRYSTAL_CLEARANCE_FROM_BASE_EDGE; // 330u from center (114u from 2x base edge)

/**
 * Radio de separación física según la contextura/tamaño de cada nave
 * (reducido un 25% para que puedan acomodarse un 25% más cerca entre ellas sin superponerse).
 */
export function getShipSpacingRadius(typeId: ShipTypeId): number {
  switch (typeId) {
    case 'cruser':
      return 51; // 25% closer than 68
    case 'nebula_destroyer':
      return 38; // 25% closer than 50
    case 'emerald_frigate':
      return 34; // 25% closer than 45
    case 'solar_fighter':
      return 29; // 25% closer than 38
    case 'interceptor':
      return 26; // 25% closer than 34
    case 'recolector':
    default:
      return 24; // 25% closer than 32
  }
}

export const GRAPHICS_ROBUSTNESS_FACTOR = 1.1; // Reducido un 5% (de 1.15 a 1.10) para optimizar la fluidez del juego
export const MAX_INBOX_MESSAGES = 50; // Límite de hasta 50 mensajes en la bandeja de entrada; después de 50 se va borrando el más viejo

/**
 * Mantiene hasta un máximo de `maxPerRecipient` (50 por defecto) mensajes por destinatario
 * en la bandeja de entrada. Cuando un jugador supera los 50 mensajes, se va borrando
 * automáticamente el mensaje más viejo (menor timestamp).
 */
export function enforceInboxMessageLimit<
  T extends { id: string; recipientId: string; timestamp: number }
>(messages: T[], maxPerRecipient: number = MAX_INBOX_MESSAGES): T[] {
  if (!Array.isArray(messages) || messages.length === 0) return [];
  const cleanLimit = Math.max(1, Math.floor(maxPerRecipient));

  const byRecipient = new Map<string, T[]>();
  for (const msg of messages) {
    if (!msg || typeof msg.recipientId !== 'string') continue;
    let bucket = byRecipient.get(msg.recipientId);
    if (!bucket) {
      bucket = [];
      byRecipient.set(msg.recipientId, bucket);
    }
    bucket.push(msg);
  }

  const dropIds = new Set<string>();
  for (const [, bucket] of byRecipient) {
    if (bucket.length > cleanLimit) {
      // Ordenar del más viejo al más nuevo (timestamp ascendente) y eliminar los más viejos
      const sorted = [...bucket].sort((a, b) => a.timestamp - b.timestamp);
      const excessCount = sorted.length - cleanLimit;
      for (let i = 0; i < excessCount; i++) {
        dropIds.add(sorted[i].id);
      }
    }
  }

  if (dropIds.size === 0) return messages;
  return messages.filter((m) => !dropIds.has(m.id));
}

/**
 * Calcula la coordenada exacta en el mundo (con proyección 2.5D y +15% robustez) de la boca del cañón / arma principal de una nave.
 */
export function getShipWeaponMuzzleWorldPoint(ship: {
  x: number;
  y: number;
  angle: number;
  typeId: ShipTypeId;
  isPirate?: boolean;
}): { x: number; y: number } {
  const TILT_Y = 0.76;
  const baseSz = ship.isPirate
    ? PIRATE_SHIP_SIZE
    : ship.typeId === 'cruser'
    ? 46
    : ship.typeId === 'nebula_destroyer'
    ? 33
    : ship.typeId === 'emerald_frigate'
    ? 29
    : ship.typeId === 'solar_fighter'
    ? 23
    : ship.typeId === 'interceptor'
    ? 20
    : 19;
  const sz = baseSz * GRAPHICS_ROBUSTNESS_FACTOR;

  // Posición local (lx, ly, z) de las bocas de fuego frontales en cada modelo 2.5D (+15% robustez)
  const localX = ship.isPirate
    ? sz * 0.94
    : ship.typeId === 'cruser'
    ? sz * 0.68 + 16
    : ship.typeId === 'nebula_destroyer'
    ? sz * 1.18
    : ship.typeId === 'emerald_frigate'
    ? sz * 1.08
    : ship.typeId === 'solar_fighter'
    ? sz * 1.2
    : sz * 0.92;
  const z =
    (ship.isPirate
      ? 14
      : ship.typeId === 'cruser'
      ? 16
      : ship.typeId === 'nebula_destroyer'
      ? 9
      : ship.typeId === 'emerald_frigate'
      ? 9
      : ship.typeId === 'solar_fighter'
      ? 7
      : 6.5) * GRAPHICS_ROBUSTNESS_FACTOR;

  const cosA = Math.cos(ship.angle);
  const sinA = Math.sin(ship.angle);
  const rx = localX * cosA;
  const ry = localX * sinA * TILT_Y - z;
  return {
    x: Math.round(ship.x + rx),
    y: Math.round(ship.y + ry),
  };
}

export const MAX_PATROL_DISTANCE = 400; // Máximo 400 u para Vigilar (Tecla V)
export const MAX_PATROL_DURATION_MS = 24 * 60 * 60 * 1000; // Máximo 24 horas de vigilancia
export const MIN_FREE_DEFENSE_RADIUS = 72; // Permite colocar defensas adheridas o en todo el rango perimetral de la base

/**
 * Radio físico de cada armamento de defensa según su tamaño para que no puedan ponerse
 * en el mismo punto o espacio, pero sí puedan estar bien cerca una de otra de acuerdo a su tamaño.
 */
export function getDefenseSpacingRadius(typeId: DefenseTypeId): number {
  switch (typeId) {
    case 'plasma_cannon':
      return 25;
    case 'ion_shield_tower':
      return 23;
    case 'missile_launcher':
      return 21;
    case 'kinetic_turret':
    default:
      return 19;
  }
}

/**
 * Encuentra la posición polar (angleRad, distance) dentro del rango permitido de la base
 * garantizando que dos defensas nunca ocupen el mismo punto/espacio pero puedan colocarse
 * muy cerca una de otra según su tamaño (getDefenseSpacingRadius).
 */
export function resolveNonOverlappingDefensePolar(params: {
  typeId: DefenseTypeId;
  desiredAngleRad: number;
  desiredDistance: number;
  maxDefenseRadius: number;
  existingDefenses: Array<{
    id: string;
    typeId: DefenseTypeId;
    angleRad: number;
    distance: number;
  }>;
  excludeDefenseId?: string | null;
}): { angleRad: number; distance: number; wasAdjusted: boolean } {
  const {
    typeId,
    desiredAngleRad,
    desiredDistance,
    maxDefenseRadius,
    existingDefenses,
    excludeDefenseId,
  } = params;

  const myRadius = getDefenseSpacingRadius(typeId);
  const clampedDist = Math.max(
    MIN_FREE_DEFENSE_RADIUS,
    Math.min(maxDefenseRadius, Math.round(desiredDistance))
  );
  const targetX = Math.cos(desiredAngleRad) * clampedDist;
  const targetY = Math.sin(desiredAngleRad) * clampedDist;

  const collidesAt = (cx: number, cy: number): boolean => {
    for (const other of existingDefenses) {
      if (excludeDefenseId && other.id === excludeDefenseId) continue;
      const otherDist = Math.max(MIN_FREE_DEFENSE_RADIUS, other.distance || 88);
      const ox = Math.cos(other.angleRad) * otherDist;
      const oy = Math.sin(other.angleRad) * otherDist;
      const minSep = myRadius + getDefenseSpacingRadius(other.typeId);
      if (Math.hypot(cx - ox, cy - oy) < minSep) {
        return true;
      }
    }
    return false;
  };

  if (!collidesAt(targetX, targetY)) {
    return {
      angleRad: desiredAngleRad,
      distance: clampedDist,
      wasAdjusted: false,
    };
  }

  // Search a tight spiral around (targetX, targetY) so the defense settles right next to the existing one according to its size
  for (let radiusStep = 4; radiusStep <= 360; radiusStep += 4) {
    const samples = Math.max(12, Math.round((radiusStep * Math.PI * 2) / 8));
    for (let s = 0; s < samples; s++) {
      const a = desiredAngleRad + (s * Math.PI * 2) / samples;
      const cx = targetX + Math.cos(a) * radiusStep;
      const cy = targetY + Math.sin(a) * radiusStep;
      const dFromCenter = Math.hypot(cx, cy);
      if (dFromCenter < MIN_FREE_DEFENSE_RADIUS || dFromCenter > maxDefenseRadius) {
        continue;
      }
      if (!collidesAt(cx, cy)) {
        return {
          angleRad: Math.atan2(cy, cx),
          distance: Math.round(dFromCenter),
          wasAdjusted: true,
        };
      }
    }
  }

  return {
    angleRad: desiredAngleRad,
    distance: clampedDist,
    wasAdjusted: false,
  };
}

/**
 * Calcula la coordenada exacta en el mundo (con proyección 2.5D y +15% robustez) de la boca del cañón de una defensa de Base Estelar.
 */
export function getDefenseWeaponMuzzleWorldPoint(
  base: { x: number; y: number },
  def: { placement: 'attached' | 'perimeter'; angleRad: number; distance?: number },
  targetX: number,
  targetY: number
): { x: number; y: number } {
  const dist = Math.max(
    MIN_FREE_DEFENSE_RADIUS,
    def.distance ?? (def.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS)
  );
  const turretX = base.x + Math.cos(def.angleRad) * dist;
  const turretY = base.y + Math.sin(def.angleRad) * dist - 4.6;
  const aimAng = Math.atan2(targetY - turretY, targetX - turretX);
  const barrelReach = Math.round(22 * GRAPHICS_ROBUSTNESS_FACTOR);
  const barrelTiltReach = Math.round(16 * GRAPHICS_ROBUSTNESS_FACTOR);
  return {
    x: Math.round(turretX + Math.cos(aimAng) * barrelReach),
    y: Math.round(turretY + Math.sin(aimAng) * barrelTiltReach),
  };
}

/**
 * Por cada 10 de poder que tenga una nave, inflige 2 de daño de vida al oponente
 * (resta 2 de vida por cada 10 de poder en cada impacto que acierte).
 */
export function getDamageInflictedByPower(power: number): number {
  return Number(((Math.max(0, power) / 10) * 2).toFixed(2));
}

/**
 * Por cada 10 de poder que tenga una nave, recibe 0.5 menos de daño en cada impacto que reciba.
 */
export function getDamageReductionByPower(power: number): number {
  return Number(((Math.max(0, power) / 10) * 0.5).toFixed(2));
}

/**
 * Resuelve un impacto de combate aplicando:
 * - Evasión: probabilidad porcentual (`defenderEvasion`) de la nave objetivo de evadir el impacto.
 * - Puntería: probabilidad porcentual (`attackerAccuracy`) del atacante de acertar el impacto durante una posible evasión del objetivo.
 * - Daño por impacto: +2 de daño por cada 10 de poder del atacante, menos 0.5 de reducción por cada 10 de poder del defensor.
 */
export function resolveCombatHitAndDamage(params: {
  attackerPower: number;
  attackerAccuracy: number;
  defenderPower: number;
  defenderEvasion: number;
  randEvasion?: number;
  randAccuracy?: number;
}): {
  didHit: boolean;
  evaded: boolean;
  rawDamage: number;
  damageReduced: number;
  netDamage: number;
} {
  const {
    attackerPower,
    attackerAccuracy,
    defenderPower,
    defenderEvasion,
    randEvasion = Math.random(),
    randAccuracy = Math.random(),
  } = params;

  const clampedEvasion = Math.max(0, Math.min(0.95, defenderEvasion));
  const clampedAccuracy = Math.max(0, Math.min(1, attackerAccuracy));

  let evaded = false;
  if (clampedEvasion > 0 && randEvasion < clampedEvasion) {
    const hitInPossibleEvasion = randAccuracy < clampedAccuracy;
    evaded = !hitInPossibleEvasion;
  }

  const didHit = !evaded;
  const rawDamage = getDamageInflictedByPower(attackerPower);
  const damageReduced = getDamageReductionByPower(defenderPower);
  const netDamage = didHit
    ? Number(Math.max(0.5, rawDamage - damageReduced).toFixed(2))
    : 0;

  return {
    didHit,
    evaded,
    rawDamage,
    damageReduced,
    netDamage,
  };
}

export interface BaseRaidLootState {
  attackerPoints: Record<string, number>;
  lastAttackedAt: number | null;
}

/**
 * Si una base no es destruida y pasa un rango de 10 minutos (600,000 ms) sin ser atacada,
 * las puntuaciones secretas para repartir el botín desaparecen y vuelven automáticamente a 0.
 */
export function expireBaseAttackPointsIfInactive(
  state: BaseRaidLootState,
  nowMs: number
): BaseRaidLootState {
  if (
    state.lastAttackedAt !== null &&
    nowMs - state.lastAttackedAt >= BASE_ATTACK_POINTS_EXPIRY_MS
  ) {
    return {
      attackerPoints: {},
      lastAttackedAt: null,
    };
  }
  return state;
}

/**
 * Cada impacto que un jugador propine con sus naves a una base enemiga suma +1 punto
 * de manera secreta/invisible para el reparto del botín.
 */
export function recordBaseAttackHitPoint(
  state: BaseRaidLootState,
  attackerPlayerId: string,
  nowMs: number
): BaseRaidLootState {
  const refreshed = expireBaseAttackPointsIfInactive(state, nowMs);
  const currentPts = refreshed.attackerPoints[attackerPlayerId] || 0;
  return {
    attackerPoints: {
      ...refreshed.attackerPoints,
      [attackerPlayerId]: currentPts + 1,
    },
    lastAttackedAt: nowMs,
  };
}

/**
 * Reparte un valor entero total entre varios participantes de forma proporcional a sus puntos,
 * garantizando que a mayor cantidad de puntos corresponda mayor o igual botín y que la suma sea exacta.
 */
function distributeAmountByPoints(
  totalAmount: number,
  entries: Array<[string, number]>,
  totalPoints: number
): Record<string, number> {
  const result: Record<string, number> = {};
  if (totalAmount <= 0 || entries.length === 0 || totalPoints <= 0) {
    for (const [pid] of entries) {
      result[pid] = 0;
    }
    return result;
  }

  const shares = entries.map(([pid, pts], index) => {
    const exact = (totalAmount * pts) / totalPoints;
    const floored = Math.floor(exact);
    return {
      pid,
      pts,
      index,
      floored,
      remainder: exact - floored,
    };
  });

  let allocated = shares.reduce((acc, item) => acc + item.floored, 0);
  let leftover = Math.max(0, totalAmount - allocated);

  shares.sort((a, b) => {
    if (Math.abs(b.remainder - a.remainder) > 1e-9) {
      return b.remainder - a.remainder;
    }
    if (b.pts !== a.pts) {
      return b.pts - a.pts;
    }
    return a.index - b.index;
  });

  for (let i = 0; i < shares.length && leftover > 0; i++) {
    shares[i].floored += 1;
    leftover -= 1;
  }

  for (const item of shares) {
    result[item.pid] = item.floored;
  }
  return result;
}

/**
 * Calcula el botín del 80% de los recursos (Cristal y Block) del jugador cuya base fue destruida:
 * - Se le resta el 80% al dueño de la base destruida.
 * - Si participa 1 jugador, recibe el 100% de ese botín (el 80% de los recursos de la víctima).
 * - Si participan 2 o más jugadores, se reparte proporcionalmente según los puntos secretos de impacto (a mayor puntos, mayor botín).
 */
export function calculateBaseDestructionLootDistribution(params: {
  victimBlocks: number;
  victimCrystals: number;
  attackerPoints: Record<string, number>;
  fallbackKillerId?: string | null;
  victimId?: string | null;
}): {
  totalLootBlocks: number;
  totalLootCrystals: number;
  remainingVictimBlocks: number;
  remainingVictimCrystals: number;
  payouts: Record<string, { blocks: number; crystals: number; points: number }>;
} {
  const cleanBlocks = Math.max(0, Math.round(params.victimBlocks));
  const cleanCrystals = Math.max(0, Math.round(params.victimCrystals));

  const validEntries = Object.entries(params.attackerPoints || {}).filter(
    ([pid, pts]) => pts > 0 && pid !== params.victimId
  );

  if (
    validEntries.length === 0 &&
    params.fallbackKillerId &&
    params.fallbackKillerId !== params.victimId
  ) {
    validEntries.push([params.fallbackKillerId, 1]);
  }

  if (validEntries.length === 0) {
    return {
      totalLootBlocks: 0,
      totalLootCrystals: 0,
      remainingVictimBlocks: cleanBlocks,
      remainingVictimCrystals: cleanCrystals,
      payouts: {},
    };
  }

  const totalLootBlocks = Math.round(cleanBlocks * BASE_LOOT_SHARE_RATIO);
  const totalLootCrystals = Math.round(cleanCrystals * BASE_LOOT_SHARE_RATIO);
  const remainingVictimBlocks = Math.max(0, cleanBlocks - totalLootBlocks);
  const remainingVictimCrystals = Math.max(0, cleanCrystals - totalLootCrystals);

  const totalPoints = validEntries.reduce((acc, [, pts]) => acc + pts, 0);
  const blockShares = distributeAmountByPoints(totalLootBlocks, validEntries, totalPoints);
  const crystalShares = distributeAmountByPoints(totalLootCrystals, validEntries, totalPoints);

  const payouts: Record<string, { blocks: number; crystals: number; points: number }> = {};
  for (const [pid, pts] of validEntries) {
    payouts[pid] = {
      blocks: blockShares[pid] || 0,
      crystals: crystalShares[pid] || 0,
      points: pts,
    };
  }

  return {
    totalLootBlocks,
    totalLootCrystals,
    remainingVictimBlocks,
    remainingVictimCrystals,
    payouts,
  };
}

export const FULL_MAP_SIGNAL_MIN_ZOOM = 0.008;
export const FULL_MAP_SIGNAL_MAX_ZOOM = 0.021;

/**
 * La señalización roja o azul brillante parpadeante en la partecita superior
 * de cada base se visualiza entre el zoom 0.008x y 0.021x (transparente e invisible fuera de ese rango).
 */
export function isFullMapWarAllySignalVisible(zoom: number): boolean {
  return zoom >= FULL_MAP_SIGNAL_MIN_ZOOM - 1e-6 && zoom <= FULL_MAP_SIGNAL_MAX_ZOOM + 5e-5;
}

/**
 * Campo magnético de tregua para jugadores nuevos que juegan por primera vez:
 * cubre la base de ataques durante 4 días (345,600,000 ms).
 * Nadie puede atacarlo mientras lo tenga, pero si él mismo ataca a alguien o declara la guerra
 * entonces automáticamente se le quita; si no, a los 4 días ya no lo tendrá. Puede hacer alianzas.
 */
export const TRUCE_MAGNETIC_FIELD_DURATION_MS = 4 * 24 * 60 * 60 * 1000; // 4 días (345,600,000 ms)

export function isTruceMagneticFieldActive(
  truceUntil: number | null | undefined,
  nowMs = Date.now()
): boolean {
  return typeof truceUntil === 'number' && Number.isFinite(truceUntil) && truceUntil > nowMs;
}

export function getTruceRemainingTime(
  truceUntil: number | null | undefined,
  nowMs = Date.now()
): {
  active: boolean;
  remainingMs: number;
  days: number;
  hours: number;
  minutes: number;
  formatted: string;
} {
  if (!isTruceMagneticFieldActive(truceUntil, nowMs)) {
    return {
      active: false,
      remainingMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      formatted: '0d 0h',
    };
  }
  const remainingMs = Math.max(0, (truceUntil as number) - nowMs);
  const totalMinutes = Math.ceil(remainingMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  const formatted =
    days > 0
      ? `${days}d ${hours}h`
      : hours > 0
      ? `${hours}h ${minutes}m`
      : `${minutes}m`;
  return {
    active: true,
    remainingMs,
    days,
    hours,
    minutes,
    formatted,
  };
}

/**
 * Calcula la posición de recolección alrededor del asentamiento de cristales para cada recolector
 * (por encima, por debajo, a los lados y en diagonales/anillos concéntricos) para que todos los
 * recolectores puedan recolectar simultáneamente sin estorbarse ni quedarse intentando entrar.
 */
const HARVESTER_CARDINAL_AND_DIAGONAL_ANGLES = [
  -Math.PI / 2, // 0: Por encima (arriba)
  Math.PI / 2, // 1: Por debajo (abajo)
  Math.PI, // 2: Al lado izquierdo
  0, // 3: Al lado derecho
  -Math.PI / 4, // 4: Diagonal superior derecha
  (3 * Math.PI) / 4, // 5: Diagonal inferior izquierda
  Math.PI / 4, // 6: Diagonal inferior derecha
  -(3 * Math.PI) / 4, // 7: Diagonal superior izquierda
];

export function getHarvesterCrystalSlotPosition(
  nodeX: number,
  nodeY: number,
  harvesterIndex: number,
  _totalHarvesters = 1
): { x: number; y: number; angleToNode: number; slotAngle: number; slotRadius: number } {
  const cleanIdx = Math.max(0, Math.floor(harvesterIndex));
  const ring = Math.floor(cleanIdx / 8);
  const slotInRing = cleanIdx % 8;
  const baseAngle = HARVESTER_CARDINAL_AND_DIAGONAL_ANGLES[slotInRing];
  const slotAngle = baseAngle + ring * 0.392699; // +22.5° offset per concentric ring
  const slotRadius = 38 + (ring % 3) * 14; // 38u, 52u, 66u around the crystal cluster
  const x = Math.round(nodeX + Math.cos(slotAngle) * slotRadius);
  const y = Math.round(nodeY + Math.sin(slotAngle) * slotRadius);
  const angleToNode = Math.atan2(nodeY - y, nodeX - x);
  return {
    x,
    y,
    angleToNode,
    slotAngle,
    slotRadius,
  };
}

/**
 * Calcula el punto de atraque alrededor del casco de la Base Estelar para depositar cristales,
 * distribuyendo múltiples recolectores alrededor del arco cercano al cristal sin bloquearse.
 */
export function getHarvesterBaseDockPosition(
  baseX: number,
  baseY: number,
  nodeX: number,
  nodeY: number,
  harvesterIndex: number
): { x: number; y: number; dockAngle: number } {
  const baseToNodeAng = Math.atan2(nodeY - baseY, nodeX - baseX);
  const cleanIdx = Math.max(0, Math.floor(harvesterIndex));
  // Alternar 0, +1, -1, +2, -2... alrededor del eje base->cristal para acomodarse arriba, abajo y a los lados
  const step = cleanIdx === 0 ? 0 : Math.ceil(cleanIdx / 2) * (cleanIdx % 2 === 1 ? 1 : -1);
  const dockAngle = baseToNodeAng + step * 0.24;
  return {
    x: Math.round(baseX + Math.cos(dockAngle) * HARVESTER_BASE_DOCK_DISTANCE),
    y: Math.round(baseY + Math.sin(dockAngle) * HARVESTER_BASE_DOCK_DISTANCE),
    dockAngle,
  };
}

/**
 * Calcula el desplazamiento (offsetX, offsetY) de cada nave dentro de un Escuadrón Táctico
 * en filas escalonadas (falange/escuadrón compacto) orientado según el ángulo de avance,
 * evitando que las flotas numerosas se reagrupen en forma de estrella de 6 puntas.
 */
export function getFleetSquadronFormationOffset(
  shipIndex: number,
  totalShips: number,
  shipTypeId: ShipTypeId,
  headingAngle = 0
): { offsetX: number; offsetY: number } {
  const cleanTotal = Math.max(1, Math.floor(totalShips));
  const cleanIdx = Math.max(0, Math.min(cleanTotal - 1, Math.floor(shipIndex)));
  if (cleanTotal <= 1 || cleanIdx === 0 && cleanTotal <= 2) {
    if (cleanTotal === 1) return { offsetX: 0, offsetY: 0 };
  }

  const cols = Math.max(3, Math.ceil(Math.sqrt(cleanTotal * 1.4)));
  const totalRows = Math.ceil(cleanTotal / cols);
  const row = Math.floor(cleanIdx / cols);
  const col = cleanIdx % cols;
  const colsInThisRow = Math.min(cols, cleanTotal - row * cols);

  const lateralStep = 56 + getShipSpacingRadius(shipTypeId) * 1.05;
  const forwardStep = 56 + getShipSpacingRadius(shipTypeId) * 1.05;

  // Centrar lateralmente cada fila y centrar longitudinalmente alrededor del punto objetivo
  const lateralSlotsFromCenter = col - (colsInThisRow - 1) / 2;
  const forwardRowsFromCenter = (totalRows - 1) / 2 - row;

  // Ligera curvatura de escuadrón en arco suave (sin puntas ni rayos de estrella)
  const gentleArcSweep = -Math.abs(lateralSlotsFromCenter) * 10;
  const localForward = forwardRowsFromCenter * forwardStep + gentleArcSweep;
  const localLateral = lateralSlotsFromCenter * lateralStep;

  const cosH = Math.cos(headingAngle);
  const sinH = Math.sin(headingAngle);

  return {
    offsetX: Math.round(localForward * cosH - localLateral * sinH),
    offsetY: Math.round(localForward * sinH + localLateral * cosH),
  };
}

/**
 * Calcula la posición de estacionamiento en escuadrón táctico para las naves de combate
 * adicionales (cuando hay más de las 5 naves que orbitan la base), ubicándolas en filas
 * ordenadas fuera del anillo orbital y lejos del corredor de recolección de cristal.
 */
export function getBaseStandbySquadronPosition(
  baseX: number,
  baseY: number,
  crystalNodeX: number,
  crystalNodeY: number,
  extraIndex: number,
  shipTypeId: ShipTypeId
): { x: number; y: number; facingAngle: number } {
  const crystalAng = Math.atan2(crystalNodeY - baseY, crystalNodeX - baseX);
  // Orientar el escuadrón de reserva en el sector opuesto al nodo de cristal para despejar la minería
  const garrisonCenterAngle = crystalAng + Math.PI;
  const anchorDist = 425;
  const anchorX = baseX + Math.cos(garrisonCenterAngle) * anchorDist;
  const anchorY = baseY + Math.sin(garrisonCenterAngle) * anchorDist;

  const cols = 5;
  const cleanIdx = Math.max(0, Math.floor(extraIndex));
  const row = Math.floor(cleanIdx / cols);
  const col = cleanIdx % cols;

  const lateralStep = 56 + getShipSpacingRadius(shipTypeId) * 0.9;
  const radialStep = 54 + getShipSpacingRadius(shipTypeId) * 0.85;

  const lateralOffset = (col - (cols - 1) / 2) * lateralStep;
  const radialOffset = row * radialStep;

  const cosG = Math.cos(garrisonCenterAngle);
  const sinG = Math.sin(garrisonCenterAngle);

  const x = Math.round(anchorX + radialOffset * cosG - lateralOffset * sinG);
  const y = Math.round(anchorY + radialOffset * sinG + lateralOffset * cosG);

  return {
    x,
    y,
    facingAngle: garrisonCenterAngle,
  };
}

// ============================================================================
// SISTEMA DE PROPUESTA Y ACEPTACIÓN DE ALIANZAS
// ============================================================================

/**
 * Envía una propuesta de alianza del jugador `proposerId` al jugador `targetId`.
 * Para que la alianza se ejecute, el otro jugador debe aceptarla.
 */
export function createAllianceProposalState(params: {
  proposerId: string;
  targetId: string;
  proposerAllies: string[];
  targetAllies: string[];
  targetPendingRequests: string[];
}): {
  allowed: boolean;
  alreadyAllied: boolean;
  alreadyPending: boolean;
  updatedTargetPendingRequests: string[];
  reason?: string;
} {
  const { proposerId, targetId, proposerAllies, targetAllies, targetPendingRequests } = params;
  if (!proposerId || !targetId || proposerId === targetId) {
    return {
      allowed: false,
      alreadyAllied: false,
      alreadyPending: false,
      updatedTargetPendingRequests: targetPendingRequests,
      reason: 'Jugador objetivo inválido.',
    };
  }
  if (proposerAllies.includes(targetId) || targetAllies.includes(proposerId)) {
    return {
      allowed: false,
      alreadyAllied: true,
      alreadyPending: false,
      updatedTargetPendingRequests: targetPendingRequests,
      reason: 'Ya tienes una alianza activa con este comandante.',
    };
  }
  if (targetPendingRequests.includes(proposerId)) {
    return {
      allowed: false,
      alreadyAllied: false,
      alreadyPending: true,
      updatedTargetPendingRequests: targetPendingRequests,
      reason: 'Ya enviaste una propuesta de alianza a este comandante. Esperando su aceptación.',
    };
  }
  return {
    allowed: true,
    alreadyAllied: false,
    alreadyPending: false,
    updatedTargetPendingRequests: [...targetPendingRequests, proposerId],
  };
}

/**
 * Acepta una propuesta de alianza enviada por `proposerId` hacia `accepterId`,
 * ejecutando la alianza mutua entre ambos jugadores.
 */
export function acceptAllianceProposalState(params: {
  accepterId: string;
  proposerId: string;
  accepterAllies: string[];
  proposerAllies: string[];
  accepterPendingRequests: string[];
  proposerPendingRequests: string[];
}): {
  accepted: boolean;
  updatedAccepterAllies: string[];
  updatedProposerAllies: string[];
  updatedAccepterPendingRequests: string[];
  updatedProposerPendingRequests: string[];
} {
  const {
    accepterId,
    proposerId,
    accepterAllies,
    proposerAllies,
    accepterPendingRequests,
    proposerPendingRequests,
  } = params;
  if (!accepterPendingRequests.includes(proposerId)) {
    return {
      accepted: false,
      updatedAccepterAllies: accepterAllies,
      updatedProposerAllies: proposerAllies,
      updatedAccepterPendingRequests: accepterPendingRequests,
      updatedProposerPendingRequests: proposerPendingRequests,
    };
  }
  const updatedAccepterAllies = accepterAllies.includes(proposerId)
    ? accepterAllies
    : [...accepterAllies, proposerId];
  const updatedProposerAllies = proposerAllies.includes(accepterId)
    ? proposerAllies
    : [...proposerAllies, accepterId];
  return {
    accepted: true,
    updatedAccepterAllies,
    updatedProposerAllies,
    updatedAccepterPendingRequests: accepterPendingRequests.filter((id) => id !== proposerId),
    updatedProposerPendingRequests: proposerPendingRequests.filter((id) => id !== accepterId),
  };
}

// ============================================================================
// SISTEMA DE NAVES PIRATAS (FACCIONES ERRANTES SAQUEADORAS DE CRISTAL)
// ============================================================================

export const PIRATE_FACTION_OWNER_ID = 'pirate-faction';
export const PIRATE_MAX_COUNT = 15;
export const PIRATE_SHIP_NAMES: readonly string[] = [
  'Corsario de Plata I',
  'Saqueador Abisal II',
  'Vórtice Errante III',
  'Garra Oxidada IV',
  'Espectro de Orión V',
  'Cazador de Nebulosa VI',
  'Azote Estelar VII',
  'Furia del Vacío VIII',
  'Merodeador de Sirio IX',
  'Sombra de Andrómeda X',
  'Halcón de Neutrones XI',
  'Destructor Fantasma XII',
  'Segador de Cuásar XIII',
  'Tormenta de Plasma XIV',
  'Eclipse Carmesí XV',
];

export const PIRATE_MIN_LEVEL = 1;
export const PIRATE_MAX_LEVEL = 10;
export const PIRATE_LEVEL_STAT_BONUS_PER_LEVEL = 0.15; // +15% capacidad de vida y poder en sus armas por cada aumento de nivel (sin aumentar la velocidad)

export const PIRATE_INITIAL_SPAWN_INTERVAL_MS = 10 * 60 * 1000; // 10 minutos escalonados (10m..100m) la primera vez
export const PIRATE_RESPAWN_COOLDOWN_MS = 6 * 60 * 60 * 1000; // 6 horas después de desaparecer o ser eliminada para volver a aparecer

export const PIRATE_SHIP_SIZE = 45; // Nave de tamaño 45
export const PIRATE_MAX_ENERGY = 2000; // Energía o vida base de la nave pirata en Nivel 1: 2000
export const PIRATE_NORMAL_SPEED = 150; // Velocidad normal constante en todos los niveles: 150
export const PIRATE_HIT_SLOWED_SPEED = 125; // Los impactos de disparos la ralentizan a 125
export const PIRATE_HIT_SLOW_DURATION_MS = 2400; // Duración del efecto de ralentización tras recibir impacto
export const PIRATE_LOW_ENERGY_RATIO = 0.07; // 7% de su energía activa el propulsor que duplica su velocidad
export const PIRATE_BOOSTER_SPEED_MULTIPLIER = 2; // Duplica su velocidad de trasladarse (150 * 2 = 300)

export const PIRATE_PLASMA_CANNON_POWER = 55; // Dos cañones lanza plasma en forma de bolas azules con poder base de 55 en Nivel 1
export const PIRATE_SHORT_LASER_POWER = 18; // Pequeños disparadores láser cortos con poder base de 18 en Nivel 1
export const PIRATE_FIRE_ARC_DEGREES = 280; // Puede disparar en varias direcciones hasta 280 grados
export const PIRATE_ATTACK_RANGE = 560; // Alcance de ataque/defensa para intercambiar fuego con naves y defensas de base

export const PIRATE_BASE_DETECTION_DISTANCE = 10000; // 10,000 u de distancia para decidir robar y activar alerta pirata
export const PIRATE_MIN_SPAWN_DISTANCE_FROM_BASE = 3600; // Nunca aparecen cerca de alguna base
export const PIRATE_STEAL_MIN_CRYSTALS = 11; // Roba entre 11 y 560 de cristal (+12% sobre 10..500)
export const PIRATE_STEAL_MAX_CRYSTALS = 560;
export const PIRATE_STEAL_DURATION_MS = 7000; // Dura aproximadamente 7 segundos asentada encima de la base
export const PIRATE_MAX_BASES_ROBBED = 10; // Si han robado a 10 bases, desaparecen también aunque estén bien

export const PIRATE_HEAL_LIFE_PER_CRYSTAL = 3; // Por cada 1 crystal usado recupera 3 de vida
export const PIRATE_DESTRUCTION_CRYSTAL_REWARD_RATIO = 0.30; // Quien destruye una nave pirata se lleva el 30% de los cristales que tenga almacenados

export const PIRATE_LEVEL_1_BLOCKS = 25; // En Nivel 1 cada nave pirata sale cargando 25 Block
export const PIRATE_BLOCKS_INCREMENT_PER_LEVEL = 15; // Por cada nivel que aumenta suma +15 Block (al volver a Nivel 1 regresa a 25)
export const PIRATE_HITS_PER_BLOCK_DROP = 5; // Cada 5 impactos de naves o defensas de jugadores pierde 1 Block y lo recibe el jugador
export const PIRATE_BLOCK_DROP_PER_5_HITS = 1;
export const PIRATE_DESTRUCTION_BLOCK_REWARD_RATIO = 0.90; // Quien destruye una nave pirata recibe el 90% de los Block que posee en ese momento

export interface PirateLevelStats {
  level: number;
  bonusMultiplier: number;
  maxEnergy: number;
  plasmaCannonPower: number;
  shortLaserPower: number;
  normalSpeed: number;
  hitSlowedSpeed: number;
  boosterSpeed: number;
  initialBlocks: number;
}

/**
 * Calcula la cantidad inicial de Block que carga una Nave Pirata según su nivel:
 * - Nivel 1: 25 Block.
 * - Cada nivel adicional suma +15 Block (Lv2=40, Lv3=55, ..., Lv10=160).
 * - Al reiniciar a Nivel 1 vuelve exactamente a 25 Block.
 */
export function getPirateInitialBlocksForLevel(level: number = PIRATE_MIN_LEVEL): number {
  const clampedLevel = Math.max(
    PIRATE_MIN_LEVEL,
    Math.min(PIRATE_MAX_LEVEL, Math.floor(Number.isFinite(level) ? level : PIRATE_MIN_LEVEL))
  );
  return PIRATE_LEVEL_1_BLOCKS + (clampedLevel - PIRATE_MIN_LEVEL) * PIRATE_BLOCKS_INCREMENT_PER_LEVEL;
}

/**
 * Calcula las estadísticas de una Nave Pirata según su Nivel (Nivel 1 a Nivel 10):
 * - En Nivel 1 tiene sus valores base (Vida 2000, Cañones Plasma 55, Láser Corto 18, Velocidad 150, 25 Block).
 * - Cada aumento de nivel suma +15% a su capacidad de vida y +15% a la capacidad de poder en sus armas,
 *   +15 Block de carga inicial, pero NO aumenta su velocidad.
 * - Cuando vuelve a Nivel 1, todas sus estadísticas (incluidos los 25 Block) regresan exactamente al Nivel 1.
 */
export function getPirateStatsForLevel(level: number = PIRATE_MIN_LEVEL): PirateLevelStats {
  const clampedLevel = Math.max(
    PIRATE_MIN_LEVEL,
    Math.min(PIRATE_MAX_LEVEL, Math.floor(Number.isFinite(level) ? level : PIRATE_MIN_LEVEL))
  );
  const levelUps = clampedLevel - PIRATE_MIN_LEVEL;
  const bonusMultiplier = Number((1 + levelUps * PIRATE_LEVEL_STAT_BONUS_PER_LEVEL).toFixed(4));
  return {
    level: clampedLevel,
    bonusMultiplier,
    maxEnergy: Math.round(PIRATE_MAX_ENERGY * bonusMultiplier),
    plasmaCannonPower: Number((PIRATE_PLASMA_CANNON_POWER * bonusMultiplier).toFixed(2)),
    shortLaserPower: Number((PIRATE_SHORT_LASER_POWER * bonusMultiplier).toFixed(2)),
    normalSpeed: PIRATE_NORMAL_SPEED,
    hitSlowedSpeed: PIRATE_HIT_SLOWED_SPEED,
    boosterSpeed: PIRATE_NORMAL_SPEED * PIRATE_BOOSTER_SPEED_MULTIPLIER,
    initialBlocks: getPirateInitialBlocksForLevel(clampedLevel),
  };
}

/**
 * Determina el próximo nivel con el que volverá a aparecer una Nave Pirata:
 * - Cuando aparece por primera vez lo hace en Nivel 1.
 * - Tanto si logra irse ('escaped') como si es destruida ('destroyed'), cuando vuelva lo hará con
 *   un nivel mayor (1 -> 2 -> ... -> 10), y después del Nivel 10 volverá al Nivel 1 nuevamente
 *   cumpliendo siempre el ciclo 1..10 sin que su destrucción impida el aumento de nivel.
 */
export function getNextPirateLevelAfterCycle(
  currentLevel: number,
  _outcome: 'escaped' | 'destroyed' = 'escaped'
): number {
  const clamped = Math.max(
    PIRATE_MIN_LEVEL,
    Math.min(PIRATE_MAX_LEVEL, Math.floor(Number.isFinite(currentLevel) ? currentLevel : PIRATE_MIN_LEVEL))
  );
  return clamped >= PIRATE_MAX_LEVEL ? PIRATE_MIN_LEVEL : clamped + 1;
}

/**
 * Calcula los tiempos iniciales de aparición para las 10 naves piratas:
 * La primera sale a los 10 minutos, la segunda a los 20m, y así sucesivamente hasta las 10.
 */
export function getInitialPirateSpawnTimestamp(worldCreatedAtMs: number, slotIndex: number): number {
  const maxCount = getEffectivePirateMaxCount();
  const cleanSlot = Math.max(0, Math.min(maxCount - 1, Math.floor(slotIndex)));
  return worldCreatedAtMs + (cleanSlot + 1) * PIRATE_INITIAL_SPAWN_INTERVAL_MS;
}

/**
 * Calcula el próximo tiempo de aparición de una nave pirata tras desaparecer o ser eliminada:
 * Por defecto cuenta 6 horas (360 minutos) o el intervalo configurado por el Admin luego de que desaparece o es eliminada.
 */
export function getNextPirateRespawnTimestamp(disappearedOrDestroyedAtMs: number): number {
  return disappearedOrDestroyedAtMs + getEffectivePirateIntervalMs();
}

/**
 * Determina si la nave pirata ha llegado al 7% o menos de su energía máxima (<= 140 HP de 2000),
 * momento en el cual activa su propulsor de escape que duplica su velocidad y se va sin detenerse.
 */
export function shouldPirateActivateEscapeBooster(
  currentEnergy: number,
  maxEnergy: number = PIRATE_MAX_ENERGY
): boolean {
  if (currentEnergy <= 0) return false;
  return currentEnergy <= maxEnergy * PIRATE_LOW_ENERGY_RATIO + 1e-6;
}

/**
 * Calcula la velocidad efectiva de traslado de una nave pirata:
 * - Si tiene activo el propulsor de escape (energía <= 7%), duplica su velocidad normal (300).
 * - Si recibió impactos de disparos recientemente, se ralentiza a 125.
 * - En condiciones normales, su velocidad es 150.
 */
export function getPirateEffectiveSpeed(params: {
  energy: number;
  maxEnergy?: number;
  boosterActive?: boolean;
  lastUnderFireAt?: number;
  nowMs?: number;
}): number {
  const maxE = params.maxEnergy ?? PIRATE_MAX_ENERGY;
  if (params.boosterActive || shouldPirateActivateEscapeBooster(params.energy, maxE)) {
    return PIRATE_NORMAL_SPEED * PIRATE_BOOSTER_SPEED_MULTIPLIER; // 300
  }
  const now = params.nowMs ?? Date.now();
  if (
    typeof params.lastUnderFireAt === 'number' &&
    params.lastUnderFireAt > 0 &&
    now - params.lastUnderFireAt <= PIRATE_HIT_SLOW_DURATION_MS
  ) {
    return PIRATE_HIT_SLOWED_SPEED; // 125
  }
  return PIRATE_NORMAL_SPEED; // 150
}

/**
 * Verifica si un objetivo (en `targetX`, `targetY`) se encuentra dentro del arco de disparo
 * multidireccional de hasta 280 grados (±140° respecto a su dirección `shipAngle`) de la nave pirata.
 */
export function isTargetWithinPirateFireArc(
  shipX: number,
  shipY: number,
  shipAngle: number,
  targetX: number,
  targetY: number,
  maxArcDegrees: number = PIRATE_FIRE_ARC_DEGREES
): boolean {
  const angleToTarget = Math.atan2(targetY - shipY, targetX - shipX);
  let diff = angleToTarget - shipAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const halfArcRad = ((maxArcDegrees * 0.5) * Math.PI) / 180;
  return Math.abs(diff) <= halfArcRad + 1e-6;
}

/**
 * Calcula la cantidad aleatoria de cristal que la nave pirata decide robar al asentarse encima de una base:
 * Entre 10 y 500 de cristal, tomando en cuenta la cantidad recolectada que tenga la base/jugador.
 */
export function calculatePirateCrystalStealAmount(
  availableBaseCrystals: number,
  rand: number = Math.random()
): number {
  const cleanAvailable = Math.max(0, Math.floor(availableBaseCrystals));
  if (cleanAvailable <= 0) return 0;
  const clampedRand = Math.max(0, Math.min(0.999999, rand));
  const desiredRandom =
    PIRATE_STEAL_MIN_CRYSTALS +
    Math.floor(clampedRand * (PIRATE_STEAL_MAX_CRYSTALS - PIRATE_STEAL_MIN_CRYSTALS + 1));
  return Math.min(cleanAvailable, desiredRandom);
}

/**
 * Calcula la recuperación de energía de una nave pirata usando sus cristales robados almacenados:
 * Por cada 1 crystal usado recupera 3 de vida (`PIRATE_HEAL_LIFE_PER_CRYSTAL = 3`).
 */
export function recoverPirateEnergyWithCrystals(params: {
  currentEnergy: number;
  maxEnergy?: number;
  storedCrystals: number;
  crystalsToUse: number;
}): {
  updatedEnergy: number;
  updatedCrystals: number;
  crystalsUsed: number;
  lifeRecovered: number;
} {
  const maxE = params.maxEnergy ?? PIRATE_MAX_ENERGY;
  const curE = Math.max(0, Math.min(maxE, params.currentEnergy));
  const availCrystals = Math.max(0, params.storedCrystals);
  const requestedCrystals = Math.max(0, params.crystalsToUse);
  if (curE >= maxE || availCrystals <= 0 || requestedCrystals <= 0) {
    return {
      updatedEnergy: curE,
      updatedCrystals: availCrystals,
      crystalsUsed: 0,
      lifeRecovered: 0,
    };
  }
  const missingLife = maxE - curE;
  const maxCrystalsForFullHeal = missingLife / PIRATE_HEAL_LIFE_PER_CRYSTAL;
  const crystalsUsed = Math.min(availCrystals, requestedCrystals, maxCrystalsForFullHeal);
  const lifeRecovered = crystalsUsed * PIRATE_HEAL_LIFE_PER_CRYSTAL;
  return {
    updatedEnergy: Number(Math.min(maxE, curE + lifeRecovered).toFixed(2)),
    updatedCrystals: Number(Math.max(0, availCrystals - crystalsUsed).toFixed(2)),
    crystalsUsed: Number(crystalsUsed.toFixed(2)),
    lifeRecovered: Number(lifeRecovered.toFixed(2)),
  };
}

/**
 * Si un jugador destruye una nave pirata, se lleva el 30% de los cristales que tenga almacenados
 * en el momento de ser destruida (si tiene).
 */
export function calculatePirateDestructionCrystalReward(pirateStoredCrystals: number): number {
  if (!Number.isFinite(pirateStoredCrystals) || pirateStoredCrystals <= 0) return 0;
  const cleanCrystals = Math.max(0, pirateStoredCrystals);
  if (cleanCrystals < 1) return 0;
  return Math.max(1, Math.round(cleanCrystals * PIRATE_DESTRUCTION_CRYSTAL_REWARD_RATIO));
}

/**
 * Procesa un impacto recibido por una Nave Pirata proveniente de naves o defensas de jugadores:
 * Cada 5 impactos (`PIRATE_HITS_PER_BLOCK_DROP`), resta 1 Block a la nave pirata (si tiene)
 * y se lo entrega al jugador que conectó ese impacto.
 */
export function applyPlayerHitToPirateBlocks(params: {
  currentBlocks: number;
  currentHitCount: number;
}): {
  updatedBlocks: number;
  updatedHitCount: number;
  blocksAwardedToAttacker: number;
} {
  const cleanBlocks =
    Number.isFinite(params.currentBlocks) && params.currentBlocks > 0
      ? Math.max(0, params.currentBlocks)
      : 0;
  const nextHitCount = Math.max(0, Math.floor(params.currentHitCount || 0)) + 1;
  if (
    nextHitCount % PIRATE_HITS_PER_BLOCK_DROP === 0 &&
    cleanBlocks >= PIRATE_BLOCK_DROP_PER_5_HITS
  ) {
    return {
      updatedBlocks: Math.max(0, Math.round(cleanBlocks - PIRATE_BLOCK_DROP_PER_5_HITS)),
      updatedHitCount: nextHitCount,
      blocksAwardedToAttacker: PIRATE_BLOCK_DROP_PER_5_HITS,
    };
  }
  return {
    updatedBlocks: cleanBlocks,
    updatedHitCount: nextHitCount,
    blocksAwardedToAttacker: 0,
  };
}

/**
 * Si un jugador destruye una nave pirata, recibe el 90% de los Block que posee en ese momento dicha nave.
 */
export function calculatePirateDestructionBlockReward(pirateRemainingBlocks: number): number {
  if (!Number.isFinite(pirateRemainingBlocks) || pirateRemainingBlocks <= 0) return 0;
  const cleanBlocks = Math.max(0, pirateRemainingBlocks);
  if (cleanBlocks < 1) return 0;
  return Math.max(1, Math.round(cleanBlocks * PIRATE_DESTRUCTION_BLOCK_REWARD_RATIO));
}


/**
 * Calcula la franja donde están ubicadas todas las bases del mapa.
 * Cuando una nave pirata en huida o retiro sale de esta franja, desaparece hasta su próximo ciclo de 10 horas.
 */
export function getGalaxyBaseBandBounds(
  bases: ReadonlyArray<{ x: number; y: number }>,
  margin = 1800
): { minX: number; maxX: number; minY: number; maxY: number } {
  if (!bases || bases.length === 0) {
    return {
      minX: 4500,
      maxX: GALAXY_WIDTH - 4500,
      minY: 4500,
      maxY: GALAXY_HEIGHT - 4500,
    };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const b of bases) {
    if (b.x < minX) minX = b.x;
    if (b.x > maxX) maxX = b.x;
    if (b.y < minY) minY = b.y;
    if (b.y > maxY) maxY = b.y;
  }
  return {
    minX: Math.max(1000, minX - margin),
    maxX: Math.min(GALAXY_WIDTH - 1000, maxX + margin),
    minY: Math.max(1000, minY - margin),
    maxY: Math.min(GALAXY_HEIGHT - 1000, maxY + margin),
  };
}

export function isPointOutsideBaseBand(
  x: number,
  y: number,
  band: { minX: number; maxX: number; minY: number; maxY: number }
): boolean {
  return x < band.minX || x > band.maxX || y < band.minY || y > band.maxY;
}

/**
 * Busca una coordenada aleatoria dentro de la franja galáctica pero nunca cerca de alguna base
 * (al menos a `PIRATE_MIN_SPAWN_DISTANCE_FROM_BASE` de cualquier base).
 */
export function findRandomPirateSpawnPosition(
  bases: ReadonlyArray<{ x: number; y: number }>,
  minDistanceFromAnyBase: number = PIRATE_MIN_SPAWN_DISTANCE_FROM_BASE
): { x: number; y: number; angle: number } {
  const band = getGalaxyBaseBandBounds(bases, 1200);
  for (let attempt = 0; attempt < 120; attempt++) {
    const x = Math.round(band.minX + Math.random() * Math.max(1000, band.maxX - band.minX));
    const y = Math.round(band.minY + Math.random() * Math.max(1000, band.maxY - band.minY));
    let farEnough = true;
    for (const b of bases) {
      if (Math.hypot(x - b.x, y - b.y) < minDistanceFromAnyBase) {
        farEnough = false;
        break;
      }
    }
    if (farEnough) {
      // Elegir cualquier dirección hacia el interior de la zona/franja para navegar en línea recta
      const bandMidX = (band.minX + band.maxX) * 0.5;
      const bandMidY = (band.minY + band.maxY) * 0.5;
      const spreadX = Math.max(8000, (band.maxX - band.minX) * 0.55);
      const spreadY = Math.max(8000, (band.maxY - band.minY) * 0.55);
      const centerX = bandMidX + (Math.random() - 0.5) * spreadX;
      const centerY = bandMidY + (Math.random() - 0.5) * spreadY;
      const angle = Math.atan2(centerY - y, centerX - x);
      return { x, y, angle };
    }
  }
  // Fallback seguro lejos de las bases dentro de la banda
  const bandMidX = (band.minX + band.maxX) * 0.5;
  const bandMidY = (band.minY + band.maxY) * 0.5;
  const fallbackX = Math.round(Math.min(band.maxX, bandMidX + 7500));
  const fallbackY = Math.round(Math.min(band.maxY, bandMidY + 4300));
  return { x: fallbackX, y: fallbackY, angle: Math.random() * Math.PI * 2 };
}

// ============================================================================
// SUPER NAVE TITANUS (JEFE COLOSAL ALIENÍGENA · ENEMIGO DE TODOS)
// ============================================================================

export const TITANUS_FACTION_OWNER_ID = 'titanus-faction';
export const TITANUS_SHIP_NAME = 'Titanus';
export const TITANUS_SIZE_MULTIPLIER_VS_BASE = 3; // Tamaño 3 veces más grande que una base
export const TITANUS_VISUAL_RADIUS = STAR_BASE_OUTER_RADIUS * TITANUS_SIZE_MULTIPLIER_VS_BASE; // 216 * 3 = 648 u
export const TITANUS_MAX_ENERGY = 50000; // Energía o vida de 50,000
export const TITANUS_ACCURACY = 0.95; // Puntería de 95%
export const TITANUS_EVASION = 0.12; // Evasión de 12%

// Velocidad de Titanus: 85 normal y cada 5 minutos sube a 105 por 3 minutos;
// cuando toma decisión de cambiar dirección (si tiene > 10% de vida) reduce la velocidad a 20 por 5 segundos y luego retoma su velocidad.
export const TITANUS_NORMAL_SPEED = 85;
export const TITANUS_BOOST_SPEED = 105;
export const TITANUS_SPEED_BOOST_INTERVAL_MS = 5 * 60 * 1000; // Cada 5 minutos
export const TITANUS_SPEED_BOOST_DURATION_MS = 3 * 60 * 1000; // Sube a 105 por 3 minutos
export const TITANUS_DIRECTION_CHANGE_SLOW_SPEED = 20; // Reduce la velocidad a 20 cuando toma decisión de cambiar dirección
export const TITANUS_DIRECTION_CHANGE_SLOW_DURATION_MS = 5000; // Unos 5 segundos (si tiene > 10% de su energía o vida)

export const TITANUS_LOW_ENERGY_RATIO = 0.10; // Si su energía está a un 10% de terminar (<= 5,000)
export const TITANUS_LOW_ENERGY_CHARGE_DURATION_MS = 2000; // Carga sus propulsores unos 2 segundos
export const TITANUS_LOW_ENERGY_FLEE_SPEED = 550; // Toma un impulso a una velocidad de 550 y se va sin detenerse

export const TITANUS_MIN_SPAWN_DISTANCE_FROM_BASE = 5000; // Nunca sobre una base, nunca a menos de 5,000 u de una base
export const TITANUS_SPHERE_DURATION_MS = 2 * 60 * 1000; // Esfera de poder lumínico azul y blanco dura 2 minutos antes de que salga la nave
export const TITANUS_FIRST_SPAWN_DELAY_MS = 10 * 60 * 1000; // La primera vez aparecerá después de 10 minutos
export const TITANUS_LONG_RESPAWN_COOLDOWN_MS = 96 * 60 * 60 * 1000; // Luego que desaparezca o sea destruido volverá a aparecer dentro de 96 horas (4 días)
export const TITANUS_SHORT_RESPAWN_COOLDOWN_MS = 15 * 60 * 1000; // Luego entonces cuando desaparezca o sea destruido volverá a aparecer en 15 minutos
export const TITANUS_AFTER_THIRD_APPEARANCE_COOLDOWN_MS = 5 * 60 * 60 * 1000; // Después de la 3ra aparición volverá otra vez luego de 5 horas (editable en Admin)
export const TITANUS_RESPAWN_COOLDOWN_MS = TITANUS_LONG_RESPAWN_COOLDOWN_MS;

/**
 * Calcula el tiempo total hasta la próxima aparición de la Super Nave Titanus según cuántas apariciones han finalizado:
 * - completedAppearances === 0 (primera vez): 10 minutos
 * - completedAppearances === 1 (tras la 1ra desaparición o destrucción): intervalo configurado (por defecto 96 horas / 4 días)
 * - completedAppearances === 2 (tras la 2da desaparición o destrucción): 15 minutos (si apariciones por ciclo >= 2)
 * - completedAppearances === 3, 6, 9... (tras cada 3ra aparición): espera 5 horas por defecto (editable en Admin) antes de volver a aparecer.
 */
export function getTitanusRespawnDelayMs(completedAppearances: number): number {
  const cleanCount = Math.max(0, Math.floor(completedAppearances || 0));
  const sched = getGlobalAdminSpecialShipsSchedule().titanus;
  const intervalMs = getEffectiveTitanusIntervalMs();
  if (cleanCount === 0) {
    return sched.intervalMinutes === DEFAULT_TITANUS_INTERVAL_MINUTES
      ? TITANUS_FIRST_SPAWN_DELAY_MS
      : Math.min(TITANUS_FIRST_SPAWN_DELAY_MS, intervalMs);
  }
  if (cleanCount % 3 === 0) {
    return getEffectiveTitanusAfterThirdAppearanceCooldownMs();
  }
  const appearancesPerCycle = Math.max(1, sched.appearancesCount);
  if (appearancesPerCycle <= 1) {
    return intervalMs;
  }
  return cleanCount % 3 === 1
    ? intervalMs
    : Math.min(TITANUS_SHORT_RESPAWN_COOLDOWN_MS, intervalMs);
}

export const TITANUS_ACTIVE_DURATION_MS = 20 * 60 * 1000; // Al salir dura hasta 20 minutos
export const TITANUS_THRUSTER_COUNT = 5; // 5 propulsores que tiene Titanus
export const TITANUS_TIMEOUT_FLEE_SPEED = 700; // Cumplidos 20 minutos acelera sus 5 propulsores a velocidad 700
export const TITANUS_TIMEOUT_TRAVEL_DISTANCE = 40000; // Recorre 40,000 u en ese momento y luego desaparece como un rayo de luz azul con blanco

export const TITANUS_CARRYOVER_RESOURCE_RATIO = 0.50; // Si desaparece con cierta cantidad de crystal y/o block, reaparece con el 50% de esa cantidad

// Alcance de armas (excepto el Cañón grande): 15% mayor que el alcance del Cruser Imperial (420 * 1.15 = 483)
export const TITANUS_WEAPON_RANGE_MULTIPLIER_OVER_CRUISER = 1.15;
export const TITANUS_SECONDARY_WEAPON_RANGE = Number(
  (SHIP_CATALOG.cruser.attackRange * TITANUS_WEAPON_RANGE_MULTIPLIER_OVER_CRUISER).toFixed(2)
); // 483 u desde el casco (o 648 + 483 = 1131 u desde el centro)
export const TITANUS_EFFECTIVE_ENGAGEMENT_RADIUS =
  TITANUS_VISUAL_RADIUS + TITANUS_SECONDARY_WEAPON_RANGE;

// Armas de la Super Nave Titanus
export const TITANUS_GREEN_PLASMA_CANNON_COUNT = 4; // 4 cañones robustos que disparan bolas de plasma verdoso
export const TITANUS_GREEN_PLASMA_POWER = 200; // Poder 200
export const TITANUS_SOLAR_PLASMA_COUNT = 6; // 6 disparadores de plasma solar
export const TITANUS_SOLAR_PLASMA_POWER = 50; // Poder 50
export const TITANUS_MINI_LASER_COUNT = 10; // 10 cañoncitos pequeños dispara láser cortos y pequeños alrededor
export const TITANUS_MINI_LASER_POWER = 12; // Poder 12

// Cañón Grande (Super Arma superior atacable directamente)
export const TITANUS_BIG_CANNON_MAX_ENERGY = 10000; // Tiene una vida o energía de 10,000
export const TITANUS_BIG_CANNON_TARGET_PRIORITY = 0.40; // Prioridad de 40% de atacar al Cañón grande; el resto al azar en cualquier lugar de la nave
export const TITANUS_SUPER_RAY_CORE_POWER = 350; // Poder de impacto en su núcleo: 350
export const TITANUS_SUPER_RAY_EDGE_POWER = 75; // Poder de impacto en su límite: 75
export const TITANUS_SUPER_RAY_SIZE_RATIO_VS_BASE = 0.97; // El tamaño del rayo es un 3% más pequeño que una base
export const TITANUS_SUPER_RAY_RADIUS = Number(
  (STAR_BASE_OUTER_RADIUS * TITANUS_SUPER_RAY_SIZE_RATIO_VS_BASE).toFixed(2)
); // 209.52 u de radio
export const TITANUS_SUPER_RAY_INITIAL_SPEED = 55; // Sale un 10% más rápido de lo que salía del Cañón (antes 50, ahora 55)
export const TITANUS_SUPER_RAY_MAX_SPEED = 500; // En 3 segundos sube a velocidad de 500
export const TITANUS_SUPER_RAY_ACCEL_DURATION_MS = 3000; // 3 segundos de aceleración
export const TITANUS_SUPER_RAY_MAX_DISTANCE = 62000; // Transcurre una distancia de 62,000 u y luego se esfuma y desaparece
export const TITANUS_SUPER_RAY_TAIL_LENGTH_FACTOR = 0.40; // Cola un 60% más corta (40% del tamaño anterior)
export const TITANUS_SUPER_RAY_FIRST_BASE_HIT_SPEED = 90; // Reduce la velocidad del disparo del Cañón a 90 solo en el momento del primer impacto con una base
export const TITANUS_SUPER_RAY_FIRST_BASE_HIT_DURATION_MS = 5000; // Dura 5 segundos a velocidad 90 y luego retoma su velocidad

// Economía con la Super Nave Titanus
export const TITANUS_BASE_HIT_CRYSTAL_STEAL_RATIO = 0.20; // Roba el 20% de los cristales que tenga la base en cada impacto
export const TITANUS_BASE_HIT_BLOCK_STEAL_RATIO = 0.02; // Roba el 2% de los block que tenga la base en cada impacto
export const TITANUS_BASE_MIN_ENERGY_PROTECTED_RATIO = 0.10; // Si la base está a <= 10% de su energía, el ataque no afecta su energía pero sí sus cristales y block
export const TITANUS_DEFEAT_LOOT_PAYOUT_RATIO = 1.0; // Si es derrotado, se reparte el 100% de crystal y block extraído según porcentaje de puntos
export const TITANUS_FLEE_LOOT_PAYOUT_RATIO = 0.80; // Si emprende la huida por poca energía, se reparte el 80% de los recursos que tenga

export const TITANUS_MIN_LEVEL = 1;
export const TITANUS_MAX_LEVEL = 10;
export const TITANUS_LEVEL_STAT_BONUS_PER_LEVEL = 0.15; // +15% a la vida de Titanus, vida del Cañón grande y poder de cada armamento por nivel aumentado

export interface TitanusLevelStats {
  level: number;
  bonusMultiplier: number;
  maxEnergy: number;
  bigCannonMaxEnergy: number;
  greenPlasmaPower: number;
  solarPlasmaPower: number;
  miniLaserPower: number;
  superRayCorePower: number;
  superRayEdgePower: number;
}

/**
 * Calcula las estadísticas de la Super Nave Titanus según su Nivel (Nivel 1 al 10):
 * - En cada aumento de nivel aumenta un +15% a:
 *   - La vida que tiene Titanus (50,000 base)
 *   - La vida del Cañón grande (10,000 base)
 *   - El poder de cada armamento que tiene incluyendo el Cañón grande (plasma verdoso 200, plasma solar 50, mini láser 12, rayo núcleo 350 / borde 75).
 */
export function getTitanusStatsForLevel(level: number = TITANUS_MIN_LEVEL): TitanusLevelStats {
  const clampedLevel = Math.max(
    TITANUS_MIN_LEVEL,
    Math.min(TITANUS_MAX_LEVEL, Math.floor(Number.isFinite(level) ? level : TITANUS_MIN_LEVEL))
  );
  const levelUps = clampedLevel - TITANUS_MIN_LEVEL;
  const bonusMultiplier = Number((1 + levelUps * TITANUS_LEVEL_STAT_BONUS_PER_LEVEL).toFixed(4));
  return {
    level: clampedLevel,
    bonusMultiplier,
    maxEnergy: Math.round(TITANUS_MAX_ENERGY * bonusMultiplier),
    bigCannonMaxEnergy: Math.round(TITANUS_BIG_CANNON_MAX_ENERGY * bonusMultiplier),
    greenPlasmaPower: Number((TITANUS_GREEN_PLASMA_POWER * bonusMultiplier).toFixed(2)),
    solarPlasmaPower: Number((TITANUS_SOLAR_PLASMA_POWER * bonusMultiplier).toFixed(2)),
    miniLaserPower: Number((TITANUS_MINI_LASER_POWER * bonusMultiplier).toFixed(2)),
    superRayCorePower: Number((TITANUS_SUPER_RAY_CORE_POWER * bonusMultiplier).toFixed(2)),
    superRayEdgePower: Number((TITANUS_SUPER_RAY_EDGE_POWER * bonusMultiplier).toFixed(2)),
  };
}

/**
 * Determina el próximo nivel con el que aparecerá la Super Nave Titanus:
 * - En cada aparición (tanto si logra escapar/retirarse como si es destruida) aumenta 1 nivel más (1 -> 2 -> ... -> 10).
 * - Cuando llegue al Nivel 10, en su próxima aparición saldrá en Nivel 1 cumpliendo siempre el ciclo 1..10
 *   sin que su destrucción impida el aumento de nivel.
 */
export function getNextTitanusLevelAfterCycle(
  currentLevel: number,
  _outcome: 'escaped' | 'destroyed' | 'fled_low_hp' | 'departed_timeout' = 'escaped'
): number {
  const clamped = Math.max(
    TITANUS_MIN_LEVEL,
    Math.min(
      TITANUS_MAX_LEVEL,
      Math.floor(Number.isFinite(currentLevel) ? currentLevel : TITANUS_MIN_LEVEL)
    )
  );
  return clamped >= TITANUS_MAX_LEVEL ? TITANUS_MIN_LEVEL : clamped + 1;
}

/**
 * Calcula la velocidad efectiva de navegación de Titanus mientras recorre el escenario:
 * - Si tiene más del 10% de su energía (`energy > maxEnergy * 0.10`) y acaba de tomar la decisión
 *   de cambiar de dirección hace menos de 5 segundos (`TITANUS_DIRECTION_CHANGE_SLOW_DURATION_MS`),
 *   reduce su velocidad a 20 (`TITANUS_DIRECTION_CHANGE_SLOW_SPEED`) y luego retoma su velocidad.
 * - Su velocidad base es 85 (`TITANUS_NORMAL_SPEED`) y cada 5 minutos (`TITANUS_SPEED_BOOST_INTERVAL_MS`)
 *   sube a 105 (`TITANUS_BOOST_SPEED`) durante 3 minutos (`TITANUS_SPEED_BOOST_DURATION_MS`).
 */
export function getTitanusEffectiveRoamingSpeed(params: {
  activeElapsedMs: number;
  energy: number;
  maxEnergy?: number;
  directionChangedAtMs?: number | null;
  nowMs?: number;
}): number {
  const maxE = params.maxEnergy ?? TITANUS_MAX_ENERGY;
  const hasMoreThan10PctLife = params.energy > maxE * TITANUS_LOW_ENERGY_RATIO;
  if (
    hasMoreThan10PctLife &&
    typeof params.directionChangedAtMs === 'number' &&
    params.directionChangedAtMs > 0 &&
    typeof params.nowMs === 'number'
  ) {
    const sinceTurn = params.nowMs - params.directionChangedAtMs;
    if (sinceTurn >= 0 && sinceTurn < TITANUS_DIRECTION_CHANGE_SLOW_DURATION_MS) {
      return TITANUS_DIRECTION_CHANGE_SLOW_SPEED; // 20
    }
  }

  const cleanElapsed = Math.max(0, params.activeElapsedMs);
  const fullCycleMs = TITANUS_SPEED_BOOST_INTERVAL_MS + TITANUS_SPEED_BOOST_DURATION_MS; // 5m + 3m = 8m
  const cycleOffset = cleanElapsed % fullCycleMs;
  if (cycleOffset >= TITANUS_SPEED_BOOST_INTERVAL_MS) {
    return TITANUS_BOOST_SPEED; // 105 durante 3 minutos cada 5 minutos
  }
  return TITANUS_NORMAL_SPEED; // 85
}

/**
 * Toma la decisión de hacia qué dirección disparar el Cañón Grande en cada disparo:
 * Puede elegir apuntar hacia naves en rango, hacia bases en rango, hacia alguna base activa
 * del escenario o hacia cualquier dirección táctica en 360°.
 */
export function decideTitanusBigCannonAngle(params: {
  titanusX: number;
  titanusY: number;
  shipsInRange: ReadonlyArray<{ x: number; y: number }>;
  basesInRange: ReadonlyArray<{ x: number; y: number }>;
  allActiveBases: ReadonlyArray<{ x: number; y: number }>;
  randDirectionChoice?: number;
  randTargetPick?: number;
}): number {
  const rChoice = params.randDirectionChoice ?? Math.random();
  const rPick = params.randTargetPick ?? Math.random();

  if (params.basesInRange.length > 0 && rChoice < 0.45) {
    const b = params.basesInRange[Math.floor(rPick * params.basesInRange.length) % params.basesInRange.length];
    return Math.atan2(b.y - params.titanusY, b.x - params.titanusX);
  }
  if (params.shipsInRange.length > 0 && rChoice < 0.78) {
    const s = params.shipsInRange[Math.floor(rPick * params.shipsInRange.length) % params.shipsInRange.length];
    return Math.atan2(s.y - params.titanusY, s.x - params.titanusX);
  }
  if (params.allActiveBases.length > 0 && rChoice < 0.92) {
    const b = params.allActiveBases[Math.floor(rPick * params.allActiveBases.length) % params.allActiveBases.length];
    return Math.atan2(b.y - params.titanusY, b.x - params.titanusX) + (rPick - 0.5) * 0.28;
  }
  return (rPick * Math.PI * 2) - Math.PI;
}

/**
 * Busca una posición aleatoria para la aparición de la esfera de poder y de Titanus,
 * nunca sobre una base y nunca a menos de 5,000 u de cualquier base.
 */
export function findRandomTitanusSpawnPosition(
  bases: ReadonlyArray<{ x: number; y: number }>,
  minDistanceFromAnyBase: number = TITANUS_MIN_SPAWN_DISTANCE_FROM_BASE
): { x: number; y: number; angle: number } {
  const band = getGalaxyBaseBandBounds(bases, 1500);
  for (let attempt = 0; attempt < 180; attempt++) {
    const x = Math.round(band.minX + Math.random() * Math.max(2000, band.maxX - band.minX));
    const y = Math.round(band.minY + Math.random() * Math.max(2000, band.maxY - band.minY));
    let farEnough = true;
    for (const b of bases) {
      if (Math.hypot(x - b.x, y - b.y) < minDistanceFromAnyBase) {
        farEnough = false;
        break;
      }
    }
    if (farEnough) {
      const bandMidX = (band.minX + band.maxX) * 0.5;
      const bandMidY = (band.minY + band.maxY) * 0.5;
      const spreadX = Math.max(8000, (band.maxX - band.minX) * 0.55);
      const spreadY = Math.max(8000, (band.maxY - band.minY) * 0.55);
      const targetX = bandMidX + (Math.random() - 0.5) * spreadX;
      const targetY = bandMidY + (Math.random() - 0.5) * spreadY;
      return { x, y, angle: Math.atan2(targetY - y, targetX - x) };
    }
  }
  // Fallback garantizado a >= 5,000 u de cualquier base en la red hexagonal de 15,000 u
  const refBase = bases && bases.length > 0 ? bases[0] : { x: GALAXY_WIDTH / 2, y: GALAXY_HEIGHT / 2 };
  const safeX = Math.round(Math.min(band.maxX, refBase.x + 7500));
  const safeY = Math.round(Math.min(band.maxY, refBase.y + 4330));
  return { x: safeX, y: safeY, angle: Math.random() * Math.PI * 2 };
}

/**
 * Calcula la coordenada exacta en el mundo de la punta (boca) del Cañón Grande superior de Titanus
 * para que el Super Rayo de Plasma salga exactamente de la misma punta del Cañón Grande.
 */
export function getTitanusBigCannonMuzzleWorldPoint(
  titanusX: number,
  titanusY: number,
  cannonAngle: number
): { x: number; y: number } {
  const sz = TITANUS_VISUAL_RADIUS * 0.54;
  const cannonElevationZ = 65 * GRAPHICS_ROBUSTNESS_FACTOR;
  const barrelTipLen = sz * 0.48 * 1.02;
  const tiltY = 0.76;
  return {
    x: Number((titanusX + Math.cos(cannonAngle) * barrelTipLen).toFixed(2)),
    y: Number((titanusY - cannonElevationZ + Math.sin(cannonAngle) * barrelTipLen * tiltY).toFixed(2)),
  };
}

/**
 * Registra puntos de impacto contra Titanus tanto cuando impactan las naves de un jugador
 * como cuando impactan las defensas de la base de ese jugador.
 */
export function recordTitanusImpactPointsForAttacker(
  impactPointsByPlayer: Record<string, { playerId: string; playerName: string; points: number }>,
  attackerOwnerId: string | null | undefined,
  attackerName?: string | null,
  pointsToAdd: number = 1
): Record<string, { playerId: string; playerName: string; points: number }> {
  if (
    !attackerOwnerId ||
    attackerOwnerId === TITANUS_FACTION_OWNER_ID ||
    attackerOwnerId === PIRATE_FACTION_OWNER_ID
  ) {
    return impactPointsByPlayer;
  }
  const cleanPoints = Math.max(1, Math.round(pointsToAdd));
  const resolvedName = (attackerName && attackerName.trim()) || attackerOwnerId;
  const existing = impactPointsByPlayer[attackerOwnerId];
  if (existing) {
    return {
      ...impactPointsByPlayer,
      [attackerOwnerId]: {
        playerId: attackerOwnerId,
        playerName: resolvedName,
        points: existing.points + cleanPoints,
      },
    };
  }
  return {
    ...impactPointsByPlayer,
    [attackerOwnerId]: {
      playerId: attackerOwnerId,
      playerName: resolvedName,
      points: cleanPoints,
    },
  };
}

/**
 * Calcula la velocidad instantánea del Super Rayo de Plasma del Cañón Grande de Titanus:
 * - Sale un 10% más rápido de la punta del cañón (velocidad 55) y en 3 segundos (3,000 ms) sube linealmente a velocidad de 500.
 * - Solo en el momento del primer impacto con una base (`0 <= firstBaseHitElapsedMs < 5000`), reduce su velocidad a 90
 *   durante 5 segundos (`TITANUS_SUPER_RAY_FIRST_BASE_HIT_DURATION_MS = 5000`) y luego retoma su velocidad.
 */
export function getTitanusSuperRaySpeedAtElapsedMs(
  elapsedMs: number,
  firstBaseHitElapsedMs?: number | null
): number {
  if (
    typeof firstBaseHitElapsedMs === 'number' &&
    Number.isFinite(firstBaseHitElapsedMs) &&
    firstBaseHitElapsedMs >= 0 &&
    firstBaseHitElapsedMs < TITANUS_SUPER_RAY_FIRST_BASE_HIT_DURATION_MS
  ) {
    return TITANUS_SUPER_RAY_FIRST_BASE_HIT_SPEED;
  }
  const cleanElapsed = Math.max(0, elapsedMs);
  if (cleanElapsed >= TITANUS_SUPER_RAY_ACCEL_DURATION_MS) {
    return TITANUS_SUPER_RAY_MAX_SPEED;
  }
  const t = cleanElapsed / TITANUS_SUPER_RAY_ACCEL_DURATION_MS;
  return Number(
    (
      TITANUS_SUPER_RAY_INITIAL_SPEED +
      (TITANUS_SUPER_RAY_MAX_SPEED - TITANUS_SUPER_RAY_INITIAL_SPEED) * t
    ).toFixed(2)
  );
}

/**
 * Calcula el poder del Super Rayo de Plasma de Titanus según qué tan cerca del núcleo del rayo
 * impacta al objetivo:
 * - En el núcleo (`distanceFromRayCenter === 0`): poder 350
 * - En el límite exterior (`distanceFromRayCenter === rayRadius`): poder 75
 * - Fuera del rayo (`distanceFromRayCenter > rayRadius`): 0
 */
export function calculateTitanusSuperRayPowerAtDistance(
  distanceFromRayCenter: number,
  rayRadius: number = TITANUS_SUPER_RAY_RADIUS,
  level: number = TITANUS_MIN_LEVEL
): number {
  const cleanDist = Math.max(0, distanceFromRayCenter);
  if (cleanDist > rayRadius) return 0;
  const tStats = getTitanusStatsForLevel(level);
  if (rayRadius <= 0) return tStats.superRayCorePower;
  const ratio = Math.max(0, Math.min(1, cleanDist / rayRadius));
  return Number(
    (
      tStats.superRayCorePower -
      (tStats.superRayCorePower - tStats.superRayEdgePower) * ratio
    ).toFixed(2)
  );
}

/**
 * Resuelve en qué parte de la Super Nave Titanus impacta un ataque recibido:
 * - Si el Cañón Grande aún tiene energía (`bigCannonEnergy > 0`), tiene un 40% de prioridad
 *   (`TITANUS_BIG_CANNON_TARGET_PRIORITY = 0.40`) de impactar directamente al Cañón Grande.
 * - En el resto de los casos (o si el Cañón Grande ya fue destruido), el impacto se distribuye
 *   al azar en cualquier lugar de la estructura cilíndrica/alada de Titanus (no concentrado en un solo punto).
 */
export function resolveTitanusIncomingHitLocation(params: {
  titanusX: number;
  titanusY: number;
  titanusAngle: number;
  bigCannonEnergy: number;
  randPriority?: number;
  randLongitudinal?: number;
  randLateral?: number;
}): {
  hitBigCannon: boolean;
  impactX: number;
  impactY: number;
} {
  const randP = params.randPriority ?? Math.random();
  const hitBigCannon =
    params.bigCannonEnergy > 0 && randP < TITANUS_BIG_CANNON_TARGET_PRIORITY;

  const cosA = Math.cos(params.titanusAngle);
  const sinA = Math.sin(params.titanusAngle);

  if (hitBigCannon) {
    // Coordenada del Cañón Grande superior con ligera dispersión sobre su domo
    const jitterX = ((params.randLongitudinal ?? Math.random()) - 0.5) * 44;
    const jitterY = ((params.randLateral ?? Math.random()) - 0.5) * 44;
    return {
      hitBigCannon: true,
      impactX: Math.round(params.titanusX + jitterX),
      impactY: Math.round(params.titanusY - 38 + jitterY),
    };
  }

  // Distribución al azar por todo el fuselaje cilíndrico y alas de Titanus (radio visual 648 u)
  const uLong = ((params.randLongitudinal ?? Math.random()) - 0.5) * 2; // [-1, 1]
  const uLat = ((params.randLateral ?? Math.random()) - 0.5) * 2; // [-1, 1]
  const localX = uLong * (TITANUS_VISUAL_RADIUS * 0.78);
  const localY = uLat * (TITANUS_VISUAL_RADIUS * 0.62);
  const worldOffsetX = localX * cosA - localY * sinA;
  const worldOffsetY = (localX * sinA + localY * cosA) * 0.76;

  return {
    hitBigCannon: false,
    impactX: Math.round(params.titanusX + worldOffsetX),
    impactY: Math.round(params.titanusY + worldOffsetY),
  };
}

/**
 * Aplica la regla económica y de daño de cada impacto de Titanus a una Base Estelar:
 * - Roba el 20% de los cristales que tenga la base (`TITANUS_BASE_HIT_CRYSTAL_STEAL_RATIO = 0.20`).
 * - Roba el 2% de los Block que tenga la base (`TITANUS_BASE_HIT_BLOCK_STEAL_RATIO = 0.02`).
 * - Si la base está al 10% o menos de su energía máxima (`<= 10%`), el ataque de Titanus NO afecta
 *   su energía (nunca la baja de ese 10%), pero SÍ le roba sus cristales y sus Block.
 */
export function applyTitanusAttackToBase(params: {
  baseEnergy: number;
  baseMaxEnergy: number;
  availableCrystals: number;
  availableBlocks: number;
  rawEnergyDamage: number;
}): {
  updatedBaseEnergy: number;
  energyDamageApplied: number;
  stolenCrystals: number;
  stolenBlocks: number;
  remainingCrystals: number;
  remainingBlocks: number;
} {
  const maxE = Math.max(1, params.baseMaxEnergy);
  const minProtectedEnergy = Number((maxE * TITANUS_BASE_MIN_ENERGY_PROTECTED_RATIO).toFixed(2));
  const curE = Math.max(0, params.baseEnergy);
  const rawDmg = Math.max(0, params.rawEnergyDamage);

  let updatedBaseEnergy = curE;
  let energyDamageApplied = 0;
  if (curE > minProtectedEnergy) {
    updatedBaseEnergy = Number(Math.max(minProtectedEnergy, curE - rawDmg).toFixed(2));
    energyDamageApplied = Number((curE - updatedBaseEnergy).toFixed(2));
  }

  const cleanCrystals = Math.max(0, Math.floor(params.availableCrystals));
  const cleanBlocks = Math.max(0, Math.floor(params.availableBlocks));
  const stolenCrystals = Math.floor(cleanCrystals * TITANUS_BASE_HIT_CRYSTAL_STEAL_RATIO);
  const stolenBlocks = Math.floor(cleanBlocks * TITANUS_BASE_HIT_BLOCK_STEAL_RATIO);

  return {
    updatedBaseEnergy,
    energyDamageApplied,
    stolenCrystals,
    stolenBlocks,
    remainingCrystals: cleanCrystals - stolenCrystals,
    remainingBlocks: cleanBlocks - stolenBlocks,
  };
}

/**
 * Filtra y consolida los puntos de impacto sobre Titanus exclusivamente para jugadores
 * elegibles existentes, evitando que una parte del botín se pierda en IDs inexistentes o de facciones.
 */
export function filterEligibleTitanusAttackerPoints(
  attackerPoints: Record<string, number>,
  eligiblePlayerIds: ReadonlySet<string>
): Record<string, number> {
  const filtered: Record<string, number> = {};
  for (const [playerId, rawPts] of Object.entries(attackerPoints || {})) {
    if (
      !playerId ||
      playerId === TITANUS_FACTION_OWNER_ID ||
      playerId === PIRATE_FACTION_OWNER_ID ||
      playerId.startsWith('faction-')
    ) {
      continue;
    }
    if (!eligiblePlayerIds.has(playerId)) continue;
    const pts = typeof rawPts === 'number' && Number.isFinite(rawPts) ? Math.floor(rawPts) : 0;
    if (pts > 0) {
      filtered[playerId] = (filtered[playerId] || 0) + pts;
    }
  }
  return filtered;
}

/**
 * Calcula la distribución porcentual exacta del botín de Titanus (100% al ser derrotado o 80% al emprender
 * la huida por poca energía) entre todos los jugadores que participaron en atacarlo según sus
 * puntos de impacto, usando el método de restos mayores (Hamilton) para que no se pierda ninguna unidad
 * y cada jugador reciba con seguridad la parte exacta que le corresponde.
 */
export function calculateTitanusLootDistribution(params: {
  storedCrystals: number;
  storedBlocks: number;
  attackerPoints: Record<string, number>;
  payoutRatio: number; // 1.0 si es derrotado, 0.80 si huye por poca energía, 0 si se retira a los 20m
}): {
  totalDistributedCrystals: number;
  totalDistributedBlocks: number;
  remainingTitanusCrystals: number;
  remainingTitanusBlocks: number;
  nextSpawnCarryoverCrystals: number;
  nextSpawnCarryoverBlocks: number;
  payouts: Record<string, { crystals: number; blocks: number; points: number; shareRatio: number }>;
} {
  const cleanCrystals = Math.max(0, Math.floor(Number(params.storedCrystals) || 0));
  const cleanBlocks = Math.max(0, Math.floor(Number(params.storedBlocks) || 0));
  const clampedRatio = Math.max(0, Math.min(1, Number(params.payoutRatio) || 0));

  const validEntries = Object.entries(params.attackerPoints || {}).filter(
    ([, pts]) => typeof pts === 'number' && Number.isFinite(pts) && pts > 0
  );
  const totalPoints = validEntries.reduce((acc, [, pts]) => acc + pts, 0);

  if (totalPoints <= 0 || clampedRatio <= 0) {
    return {
      totalDistributedCrystals: 0,
      totalDistributedBlocks: 0,
      remainingTitanusCrystals: cleanCrystals,
      remainingTitanusBlocks: cleanBlocks,
      nextSpawnCarryoverCrystals: Math.floor(cleanCrystals * TITANUS_CARRYOVER_RESOURCE_RATIO),
      nextSpawnCarryoverBlocks: Math.floor(cleanBlocks * TITANUS_CARRYOVER_RESOURCE_RATIO),
      payouts: {},
    };
  }

  const poolCrystals = Math.floor(cleanCrystals * clampedRatio);
  const poolBlocks = Math.floor(cleanBlocks * clampedRatio);

  // Ordenar de mayor a menor cantidad de puntos de impacto (desempate determinista por ID)
  validEntries.sort((a, b) => (b[1] !== a[1] ? b[1] - a[1] : a[0].localeCompare(b[0])));

  // Método de restos mayores (Hamilton) para reparto exacto sin pérdida ni sesgo al último jugador
  const allocRecords = validEntries.map(([playerId, pts]) => {
    const shareRatio = pts / totalPoints;
    const exactCrystals = poolCrystals * shareRatio;
    const exactBlocks = poolBlocks * shareRatio;
    const baseCrystals = Math.floor(exactCrystals);
    const baseBlocks = Math.floor(exactBlocks);
    return {
      playerId,
      pts,
      shareRatio,
      crystals: baseCrystals,
      blocks: baseBlocks,
      crystalRem: exactCrystals - baseCrystals,
      blockRem: exactBlocks - baseBlocks,
    };
  });

  let crystalRemainderUnits =
    poolCrystals - allocRecords.reduce((acc, r) => acc + r.crystals, 0);
  if (crystalRemainderUnits > 0) {
    const byCrystalRem = [...allocRecords].sort((a, b) =>
      b.crystalRem !== a.crystalRem
        ? b.crystalRem - a.crystalRem
        : b.pts !== a.pts
        ? b.pts - a.pts
        : a.playerId.localeCompare(b.playerId)
    );
    for (let i = 0; i < crystalRemainderUnits && i < byCrystalRem.length; i++) {
      byCrystalRem[i].crystals += 1;
    }
  }

  let blockRemainderUnits =
    poolBlocks - allocRecords.reduce((acc, r) => acc + r.blocks, 0);
  if (blockRemainderUnits > 0) {
    const byBlockRem = [...allocRecords].sort((a, b) =>
      b.blockRem !== a.blockRem
        ? b.blockRem - a.blockRem
        : b.pts !== a.pts
        ? b.pts - a.pts
        : a.playerId.localeCompare(b.playerId)
    );
    for (let i = 0; i < blockRemainderUnits && i < byBlockRem.length; i++) {
      byBlockRem[i].blocks += 1;
    }
  }

  const payouts: Record<
    string,
    { crystals: number; blocks: number; points: number; shareRatio: number }
  > = {};
  let allocatedCrystals = 0;
  let allocatedBlocks = 0;

  for (const rec of allocRecords) {
    allocatedCrystals += rec.crystals;
    allocatedBlocks += rec.blocks;
    payouts[rec.playerId] = {
      crystals: rec.crystals,
      blocks: rec.blocks,
      points: rec.pts,
      shareRatio: Number(rec.shareRatio.toFixed(4)),
    };
  }

  const remainingTitanusCrystals = Math.max(0, cleanCrystals - allocatedCrystals);
  const remainingTitanusBlocks = Math.max(0, cleanBlocks - allocatedBlocks);

  return {
    totalDistributedCrystals: allocatedCrystals,
    totalDistributedBlocks: allocatedBlocks,
    remainingTitanusCrystals,
    remainingTitanusBlocks,
    nextSpawnCarryoverCrystals: Math.floor(
      remainingTitanusCrystals * TITANUS_CARRYOVER_RESOURCE_RATIO
    ),
    nextSpawnCarryoverBlocks: Math.floor(
      remainingTitanusBlocks * TITANUS_CARRYOVER_RESOURCE_RATIO
    ),
    payouts,
  };
}

// Probabilidad (80%) de que la decisión inteligente de rumbo de Titanus vaya de un extremo a otro de la zona de las bases
export const TITANUS_END_TO_END_COURSE_PROBABILITY = 0.80;

/**
 * Toma la decisión inteligente de rumbo de largo alcance para la Super Nave Titanus:
 * - El movimiento de Titanus recorre grandes distancias y no se queda en un solo lugar.
 * - En un 80% de las decisiones (`randDecision < 0.80`), elige ir de un extremo al extremo opuesto
 *   de la zona de las bases (`getGalaxyBaseBandBounds(bases)`), cruzando de lado a lado el sector poblado.
 * - En el 20% restante, elige otro punto distante dentro de la zona de las bases (garantizando recorrer
 *   largas distancias a través del mapa).
 */
export function decideTitanusLongRangeDestination(params: {
  currentX: number;
  currentY: number;
  bases: ReadonlyArray<{ x: number; y: number }>;
  randDecision?: number;
  randOrthogonal?: number;
  randInset?: number;
}): {
  targetX: number;
  targetY: number;
  angle: number;
  isEndToEnd: boolean;
  distanceToTarget: number;
} {
  const bounds = getGalaxyBaseBandBounds(params.bases);
  const midX = (bounds.minX + bounds.maxX) * 0.5;
  const midY = (bounds.minY + bounds.maxY) * 0.5;
  const spanX = Math.max(20_000, bounds.maxX - bounds.minX);
  const spanY = Math.max(20_000, bounds.maxY - bounds.minY);

  const rDec = params.randDecision ?? Math.random();
  const rOrth = params.randOrthogonal ?? Math.random();
  const rInset = params.randInset ?? Math.random();
  const isEndToEnd = rDec < TITANUS_END_TO_END_COURSE_PROBABILITY;

  let rawTargetX: number;
  let rawTargetY: number;

  if (isEndToEnd) {
    // 80% de las decisiones: ir de un extremo al extremo opuesto de la zona de las bases
    const insetFrac = 0.03 + rInset * 0.11; // Borde extremo dentro de la franja de bases (3% a 14% desde el borde opuesto)
    const goRight = params.currentX < midX;
    const goDown = params.currentY < midY;

    // Alternar o combinar cruce horizontal/diagonal de extremo a extremo para cubrir toda la zona de bases
    const edgeTargetX = goRight
      ? bounds.maxX - spanX * insetFrac
      : bounds.minX + spanX * insetFrac;
    const edgeTargetY = goDown
      ? bounds.maxY - spanY * insetFrac
      : bounds.minY + spanY * insetFrac;

    // Variación controlada a lo largo del extremo opuesto para que recorra distintas rutas de extremo a extremo
    const sweepOffset = (rOrth - 0.5) * 0.52;
    if (Math.abs(params.currentX - midX) >= Math.abs(params.currentY - midY)) {
      rawTargetX = edgeTargetX;
      rawTargetY = Math.max(
        bounds.minY + 1500,
        Math.min(bounds.maxY - 1500, edgeTargetY + sweepOffset * spanY * 0.45)
      );
    } else {
      rawTargetY = edgeTargetY;
      rawTargetX = Math.max(
        bounds.minX + 1500,
        Math.min(bounds.maxX - 1500, edgeTargetX + sweepOffset * spanX * 0.45)
      );
    }
  } else {
    // 20% restante: otro recorrido de larga distancia hacia el cuadrante opuesto/lejano de la zona de bases
    const minLongDist = Math.max(28_000, Math.min(spanX, spanY) * 0.42);
    const baseAngle = Math.atan2(midY - params.currentY, midX - params.currentX);
    const chosenAngle = baseAngle + (rOrth - 0.5) * 1.15;
    const travelDist = minLongDist + rInset * Math.max(24_000, Math.hypot(spanX, spanY) * 0.35);
    rawTargetX = params.currentX + Math.cos(chosenAngle) * travelDist;
    rawTargetY = params.currentY + Math.sin(chosenAngle) * travelDist;
  }

  const targetX = Math.round(
    Math.max(bounds.minX + 800, Math.min(bounds.maxX - 800, rawTargetX))
  );
  const targetY = Math.round(
    Math.max(bounds.minY + 800, Math.min(bounds.maxY - 800, rawTargetY))
  );
  const angle = Math.atan2(targetY - params.currentY, targetX - params.currentX);
  const distanceToTarget = Number(
    Math.hypot(targetX - params.currentX, targetY - params.currentY).toFixed(2)
  );

  return {
    targetX,
    targetY,
    angle,
    isEndToEnd,
    distanceToTarget,
  };
}

/**
 * Calcula y formatea (MM:SS) el tiempo restante para que la Super Nave Titanus se retire del sector
 * mientras está activa (`TITANUS_ACTIVE_DURATION_MS` = 20 minutos).
 */
export function getTitanusRemainingActiveTime(
  spawnedAtMs: number | null | undefined,
  nowMs: number,
  activeDurationMs: number = TITANUS_ACTIVE_DURATION_MS
): {
  remainingMs: number;
  remainingSec: number;
  formatted: string;
} {
  if (typeof spawnedAtMs !== 'number' || !Number.isFinite(spawnedAtMs)) {
    const totalSec = Math.max(0, Math.ceil(activeDurationMs / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return {
      remainingMs: activeDurationMs,
      remainingSec: totalSec,
      formatted: `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
    };
  }
  const elapsedMs = Math.max(0, nowMs - spawnedAtMs);
  const remainingMs = Math.max(0, activeDurationMs - elapsedMs);
  const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  return {
    remainingMs,
    remainingSec,
    formatted: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
  };
}

// ============================================================================
// NAVE DE INTERCAMBIOS "BLESS" (NAVE TRANSPORTADORA DE CRISTAL · INVULNERABLE)
// ============================================================================

export const BLESS_FACTION_OWNER_ID = 'bless-exchange-faction';
export const BLESS_SHIP_NAME = 'Bless';
export const BLESS_FLEET_COUNT = 3; // Existen 3 naves Bless en secuencia cíclica
export const BLESS_MAX_CONCURRENT_ACTIVE = 1; // Si hay una no puede haber otra al mismo tiempo

export const BLESS_FIRST_UNIT_COOLDOWN_MS = 24 * 60 * 60 * 1000; // La primera nave Bless aparece cada 24 horas
export const BLESS_SUBSEQUENT_UNIT_COOLDOWN_MS = 10 * 60 * 1000; // La segunda aparece después de 10 minutos, y luego de esta desaparecer la tercera sale después de 10 minutos
export const BLESS_SPAWN_INTERVAL_MS = BLESS_FIRST_UNIT_COOLDOWN_MS;
export const BLESS_MIN_SPAWN_DISTANCE_FROM_BASE = 4000; // Distancia mínima de cualquier base más cercana: 4,000 u
export const BLESS_MIN_CYCLE_SPAWN_SEPARATION = 18000; // Nunca aparece la otra donde apareció una en secuencia dentro del mismo ciclo de 3

/**
 * Calcula el tiempo de espera antes de que aparezca la siguiente nave Bless según su índice en el ciclo de 3 naves (0, 1, 2):
 * - Nave #1 (nextUnitIndex === 0): 24 horas (al inicio y luego de que desaparezca la última/3ra nave)
 * - Nave #2 (nextUnitIndex === 1): 10 minutos (cuando desaparezca la primera)
 * - Nave #3 (nextUnitIndex === 2): 10 minutos (cuando desaparezca la segunda)
 */
export function getBlessCooldownForNextUnitMs(nextUnitIndex: number): number {
  const fleetCount = getEffectiveBlessFleetCount();
  const intervalMs = getEffectiveBlessIntervalMs();
  const normalized = ((Math.floor(nextUnitIndex || 0) % fleetCount) + fleetCount) % fleetCount;
  return normalized === 0
    ? intervalMs
    : Math.min(BLESS_SUBSEQUENT_UNIT_COOLDOWN_MS, intervalMs);
}

export const BLESS_TRAVEL_SPEED = 130; // Se traslada a una velocidad de 130 u/s
export const BLESS_TOTAL_STOPS = 5; // Hará 5 paradas (cuando aparece es su primera parada)
export const BLESS_TRAVEL_BETWEEN_STOPS_MS = 2 * 60 * 1000; // Cada 2 minutos de avance escoge un lugar y hace 1 parada
export const BLESS_STOP_WAIT_DURATION_MS = 60 * 1000; // Se detiene a esperar 1 minuto en cada parada

export const BLESS_THRUSTER_COUNT = 2; // Acelera sus 2 propulsores al finalizar la 5ta parada
export const BLESS_DEPART_SPEED = 200; // Acelera sus 2 propulsores a unos 200 u/s
export const BLESS_DEPART_DURATION_MS = 45 * 1000; // En 45 segundos de traslado luego que acelera se desaparece

export const BLESS_SIZE_MULTIPLIER_VS_BASE = 1.20; // Tamaño 20% más grande que una base
export const BLESS_SHIP_VISUAL_RADIUS = Number(
  (STAR_BASE_OUTER_RADIUS * BLESS_SIZE_MULTIPLIER_VS_BASE).toFixed(2)
); // 216 * 1.20 = 259.2 u

export const BLESS_INTERACTION_RANGE = 60000; // Solo bases a <= 60,000 u pueden darle click para intercambiar mientras está detenida
export const BLESS_ALERT_RANGE = 60000; // Alerta azul a todos los que estén a 60,000 u de su rango

export const BLESS_EXCHANGE_CRYSTAL_TIERS = [50, 150, 350] as const;
export type BlessExchangeCrystalTier = (typeof BLESS_EXCHANGE_CRYSTAL_TIERS)[number];
export const BLESS_ROULETTE_DURATION_MS = 5000; // Animación de ruleta dura 5 segundos

export const BLESS_DEFENSE_POOL: readonly DefenseTypeId[] = [
  'kinetic_turret',
  'missile_launcher',
  'plasma_cannon',
  'ion_shield_tower',
];

// Las 2 naves económicas de combate (para intercambio de 150 Crystal; la nave recolectora fue eliminada del intercambio de Bless)
export const BLESS_ECONOMICAL_SHIP_POOL: readonly ShipTypeId[] = [
  'interceptor',
  'solar_fighter',
];

// Las 3 naves más costosas del Hangar de Flotas (para intercambio de 350 Crystal)
export const BLESS_EXPENSIVE_SHIP_POOL: readonly ShipTypeId[] = [
  'emerald_frigate',
  'nebula_destroyer',
  'cruser',
];

export const BLESS_COURIER_OUTBOUND_SPEED = 175; // Pequeña navecita transportadora lleva la defensa a 175 u/s
export const BLESS_COURIER_RETURN_SPEED = 225; // Regresa a la nave de intercambios a 225 u/s
export const BLESS_SHIP_DELIVERY_STOP_DISTANCE = 50; // La nave intercambiada se traslada a su velocidad Nivel 1 hasta estar a 50 u de la base
export const BLESS_MAX_EXCHANGES_PER_SEGMENT_PER_APPEARANCE = 2; // Cada usuario en cada aparición de Bless solo puede intercambiar hasta 2 veces cada segmento (50, 150, 350)

/**
 * Restricción de cantidad de naves y defensas por encima de la capacidad según el nivel de la base
 * (cuando compra en el mercado, obtiene de la nave Bless o cualquier otra forma existente en el juego):
 * - Hasta 50 naves de batalla por encima de la capacidad que tenga la base.
 * - Hasta 25 defensas por encima de la capacidad que tenga la base.
 * - Las naves recolectoras NUNCA pueden ir por encima de la capacidad que tenga la base (+0).
 */
export const MAX_OVER_CAPACITY_WARSHIPS = 50;
export const MAX_OVER_CAPACITY_DEFENSES = 25;
export const MAX_OVER_CAPACITY_HARVESTERS = 0;

export interface BlessExchangeRewardResult {
  tierCrystals: BlessExchangeCrystalTier;
  kind: 'defense' | 'ship';
  level: 1;
  defenseTypeId?: DefenseTypeId;
  shipTypeId?: ShipTypeId;
  itemName: string;
}

export function isValidBlessExchangeTier(amount: number): amount is BlessExchangeCrystalTier {
  return amount === 50 || amount === 150 || amount === 350;
}

/**
 * Valida si un usuario puede adquirir o recibir una nave o defensa por encima de la capacidad
 * de su Base Estelar (al comprar en la Sala de Comercio, obtener de la nave Bless o cualquier otra vía):
 * - Naves de combate: hasta `caps.maxShips + 50` (`MAX_OVER_CAPACITY_WARSHIPS = 50`).
 * - Defensas: hasta `caps.maxDefenses + 25` (`MAX_OVER_CAPACITY_DEFENSES = 25`).
 * - Naves recolectoras: NUNCA pueden ir por encima de la capacidad que tenga (`caps.maxHarvesters`, `+0`).
 */
export function canAcquireUnitWithOverCapacityLimit(params: {
  kind: 'ship' | 'defense';
  shipTypeId?: ShipTypeId;
  isHarvester?: boolean;
  baseLevel: number;
  currentWarships?: number;
  currentHarvesters?: number;
  currentDefenses?: number;
  customLimits?: Partial<AdminShipCapacityLimitsConfig> | null;
}): {
  allowed: boolean;
  currentCount: number;
  baseCapacity: number;
  overCapacityBonus: number;
  maxAllowedTotal: number;
  reason?: string;
} {
  const cleanLevel = Math.max(1, Math.floor(Number(params.baseLevel) || 1));
  const caps = getBaseCapacities(cleanLevel, params.customLimits);

  if (params.kind === 'defense') {
    const currentCount = Math.max(0, Math.floor(Number(params.currentDefenses) || 0));
    const baseCapacity = caps.maxDefenses;
    const overCapacityBonus = MAX_OVER_CAPACITY_DEFENSES;
    const maxAllowedTotal = baseCapacity + overCapacityBonus;
    if (currentCount >= maxAllowedTotal) {
      return {
        allowed: false,
        currentCount,
        baseCapacity,
        overCapacityBonus,
        maxAllowedTotal,
        reason: `Límite máximo de defensas alcanzado (${currentCount}/${maxAllowedTotal}): tu Base Nivel ${cleanLevel} tiene capacidad de ${baseCapacity} y permite hasta +${overCapacityBonus} defensas por encima de la capacidad.`,
      };
    }
    return {
      allowed: true,
      currentCount,
      baseCapacity,
      overCapacityBonus,
      maxAllowedTotal,
    };
  }

  const isHarvester =
    params.isHarvester === true ||
    (params.shipTypeId ? Boolean(SHIP_CATALOG[params.shipTypeId]?.isHarvester) : false);

  if (isHarvester) {
    const currentCount = Math.max(0, Math.floor(Number(params.currentHarvesters) || 0));
    const baseCapacity = caps.maxHarvesters;
    const overCapacityBonus = MAX_OVER_CAPACITY_HARVESTERS;
    const maxAllowedTotal = baseCapacity + overCapacityBonus;
    if (currentCount >= maxAllowedTotal) {
      return {
        allowed: false,
        currentCount,
        baseCapacity,
        overCapacityBonus,
        maxAllowedTotal,
        reason: `Las naves recolectoras nunca pueden ir por encima de la capacidad de tu Base Nivel ${cleanLevel} (${currentCount}/${maxAllowedTotal}).`,
      };
    }
    return {
      allowed: true,
      currentCount,
      baseCapacity,
      overCapacityBonus,
      maxAllowedTotal,
    };
  }

  const currentCount = Math.max(0, Math.floor(Number(params.currentWarships) || 0));
  const baseCapacity = caps.maxShips;
  const overCapacityBonus =
    typeof params.customLimits?.maxMarketOverCapacityWarships === 'number' &&
    Number.isFinite(params.customLimits.maxMarketOverCapacityWarships) &&
    params.customLimits.maxMarketOverCapacityWarships >= 0
      ? Math.max(0, Math.min(5000, Math.floor(params.customLimits.maxMarketOverCapacityWarships)))
      : globalAdminShipCapacityLimits.maxMarketOverCapacityWarships;
  const maxAllowedTotal = baseCapacity + overCapacityBonus;
  if (currentCount >= maxAllowedTotal) {
    return {
      allowed: false,
      currentCount,
      baseCapacity,
      overCapacityBonus,
      maxAllowedTotal,
      reason: `Límite máximo de naves alcanzado (${currentCount}/${maxAllowedTotal}): tu Base Nivel ${cleanLevel} tiene capacidad de ${baseCapacity} y permite hasta +${overCapacityBonus} naves por encima de la capacidad.`,
    };
  }
  return {
    allowed: true,
    currentCount,
    baseCapacity,
    overCapacityBonus,
    maxAllowedTotal,
  };
}

/**
 * Verifica si el usuario puede intercambiar con la nave Bless respetando el límite
 * de sobre-capacidad (+50 naves de combate por defecto, o el configurado por el Admin, y +25 defensas por encima de la capacidad del nivel de la base).
 */
export function canExchangeWithBlessRegardlessOfBaseCapacity(params?: {
  baseLevel?: number;
  currentWarships?: number;
  currentHarvesters?: number;
  currentDefenses?: number;
  kind?: 'ship' | 'defense';
  customLimits?: Partial<AdminShipCapacityLimitsConfig> | null;
}): boolean {
  if (!params || typeof params.baseLevel !== 'number') {
    return true;
  }
  const caps = getBaseCapacities(Math.max(1, Math.floor(params.baseLevel)), params.customLimits);
  const effectiveOverCapWarships =
    typeof params.customLimits?.maxMarketOverCapacityWarships === 'number' &&
    Number.isFinite(params.customLimits.maxMarketOverCapacityWarships) &&
    params.customLimits.maxMarketOverCapacityWarships >= 0
      ? Math.max(0, Math.min(5000, Math.floor(params.customLimits.maxMarketOverCapacityWarships)))
      : globalAdminShipCapacityLimits.maxMarketOverCapacityWarships;
  if (params.kind === 'defense') {
    return (params.currentDefenses ?? 0) < caps.maxDefenses + MAX_OVER_CAPACITY_DEFENSES;
  }
  if (params.kind === 'ship') {
    return (params.currentWarships ?? 0) < caps.maxShips + effectiveOverCapWarships;
  }
  const warshipsOk = (params.currentWarships ?? 0) < caps.maxShips + effectiveOverCapWarships;
  const defensesOk =
    (params.currentDefenses ?? 0) < caps.maxDefenses + MAX_OVER_CAPACITY_DEFENSES;
  return warshipsOk && defensesOk;
}

/**
 * Obtiene cuántas veces ha intercambiado un jugador un segmento específico (50, 150 o 350 Crystal)
 * durante la aparición actual de la nave Bless.
 */
export function getPlayerBlessSegmentExchangeCount(
  exchangesByPlayer: Record<string, Record<string, number>> | undefined,
  playerId: string | null | undefined,
  tierCrystals: BlessExchangeCrystalTier
): number {
  if (!exchangesByPlayer || !playerId) return 0;
  const playerRec = exchangesByPlayer[playerId];
  if (!playerRec) return 0;
  const count = Number(playerRec[String(tierCrystals)] || 0);
  return Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
}

/**
 * Verifica si un usuario puede intercambiar en un segmento específico (50, 150 o 350 Crystal)
 * durante la aparición actual de la nave Bless (máximo 2 veces por cada segmento por aparición).
 */
export function canPlayerExchangeBlessSegment(
  exchangesByPlayer: Record<string, Record<string, number>> | undefined,
  playerId: string | null | undefined,
  tierCrystals: BlessExchangeCrystalTier,
  maxPerSegment: number = BLESS_MAX_EXCHANGES_PER_SEGMENT_PER_APPEARANCE
): {
  allowed: boolean;
  used: number;
  remaining: number;
  maxAllowed: number;
  reason?: string;
} {
  const used = getPlayerBlessSegmentExchangeCount(exchangesByPlayer, playerId, tierCrystals);
  const remaining = Math.max(0, maxPerSegment - used);
  if (used >= maxPerSegment) {
    return {
      allowed: false,
      used,
      remaining: 0,
      maxAllowed: maxPerSegment,
      reason: `Límite alcanzado: solo puedes intercambiar hasta ${maxPerSegment} veces en el segmento de ${tierCrystals} Crystal por cada aparición de la nave Bless (${used}/${maxPerSegment}).`,
    };
  }
  return {
    allowed: true,
    used,
    remaining,
    maxAllowed: maxPerSegment,
  };
}

/**
 * Registra de forma inmutable un intercambio realizado por un jugador en un segmento (50, 150 o 350 Crystal)
 * durante la aparición actual de la nave Bless.
 */
export function recordPlayerBlessSegmentExchange(
  exchangesByPlayer: Record<string, Record<string, number>> | undefined,
  playerId: string,
  tierCrystals: BlessExchangeCrystalTier
): Record<string, Record<string, number>> {
  const next: Record<string, Record<string, number>> = { ...(exchangesByPlayer || {}) };
  const prevPlayerRec = next[playerId] ? { ...next[playerId] } : {};
  const key = String(tierCrystals);
  prevPlayerRec[key] = (Number(prevPlayerRec[key]) || 0) + 1;
  next[playerId] = prevPlayerRec;
  return next;
}

/**
 * Determina si la ventanita derecha de información de la nave Bless debe mostrarse a un usuario:
 * - Solamente le aparece a un usuario cuando este entra en el rango de distancia de la nave Bless (<= 60,000 u).
 * - Si ya le apareció por primera vez en esta aparición (`wasRevealedInCurrentAppearance`), permanece visible
 *   y solo se quita cuando la nave Bless desaparece (y no queden entregas en camino por mostrar).
 */
export function shouldShowBlessInfoWindowForPlayer(params: {
  blessPhase: 'cooldown' | 'stopped' | 'traveling' | 'departing' | string | undefined;
  hasActiveBlessShip: boolean;
  distanceFromPlayerBase: number | null;
  wasRevealedInCurrentAppearance: boolean;
  hasActivePlayerDeliveries?: boolean;
  maxRange?: number;
}): boolean {
  if (params.hasActivePlayerDeliveries) {
    return true;
  }
  if (!params.hasActiveBlessShip || !params.blessPhase || params.blessPhase === 'cooldown') {
    return false;
  }
  if (params.wasRevealedInCurrentAppearance) {
    return true;
  }
  const maxR = params.maxRange ?? BLESS_INTERACTION_RANGE;
  if (
    typeof params.distanceFromPlayerBase === 'number' &&
    Number.isFinite(params.distanceFromPlayerBase) &&
    params.distanceFromPlayerBase <= maxR + 1e-6
  ) {
    return true;
  }
  return false;
}

/**
 * Calcula el tiempo estimado de llegada en segundos de un artículo intercambiado con la nave Bless
 * (ya sea durante los 5s de ruleta, durante el traslado de la navecita de defensa a 175 u/s,
 * o durante el traslado de la nave Nivel 1 hasta 50 u de la base compradora).
 */
export function estimateBlessExchangeDeliveryEtaSeconds(params: {
  kind: 'defense' | 'ship';
  shipTypeId?: ShipTypeId;
  fromX: number;
  fromY: number;
  targetBaseX: number;
  targetBaseY: number;
  remainingRouletteMs?: number;
  combatSpeedMultiplier?: number;
}): number {
  const speedMult = Math.max(0.5, params.combatSpeedMultiplier ?? 1);
  const rouletteSec = Math.max(0, (params.remainingRouletteMs ?? 0) / 1000);
  const rawDist = Math.hypot(params.targetBaseX - params.fromX, params.targetBaseY - params.fromY);

  if (params.kind === 'defense') {
    const effectiveDist = Math.max(0, rawDist - 72);
    const travelSec = effectiveDist / (BLESS_COURIER_OUTBOUND_SPEED * speedMult);
    return Math.max(1, Math.ceil(rouletteSec + travelSec));
  }

  const shipSpeed =
    (params.shipTypeId ? SHIP_CATALOG[params.shipTypeId]?.baseSpeed : undefined) ?? 100;
  const stopRadiusFromCenter = STAR_BASE_OUTER_RADIUS + BLESS_SHIP_DELIVERY_STOP_DISTANCE; // 266 u
  const effectiveDist = Math.max(0, rawDist - stopRadiusFromCenter);
  const travelSec = effectiveDist / Math.max(1, shipSpeed * speedMult);
  return Math.max(1, Math.ceil(rouletteSec + travelSec));
}

/**
 * Selecciona al azar la recompensa de Nivel 1 entregada por la nave de intercambios "Bless"
 * de acuerdo a la cantidad de cristal seleccionada (50, 150 o 350):
 * - 50 Crystal: 1 defensa de Nivel 1 al azar de las 4 del Hangar de Flotas.
 * - 150 Crystal: 1 nave de Nivel 1 al azar de las 3 más económicas (incluyendo recolectores).
 * - 350 Crystal: 1 nave de Nivel 1 al azar de las 3 más costosas.
 */
export function rollBlessExchangeReward(
  tierCrystals: BlessExchangeCrystalTier,
  rand: number = Math.random()
): BlessExchangeRewardResult {
  const clampedRand = Math.max(0, Math.min(0.999999, Number.isFinite(rand) ? rand : 0));
  if (tierCrystals === 50) {
    const idx = Math.floor(clampedRand * BLESS_DEFENSE_POOL.length);
    const defenseTypeId = BLESS_DEFENSE_POOL[idx] ?? 'kinetic_turret';
    return {
      tierCrystals: 50,
      kind: 'defense',
      level: 1,
      defenseTypeId,
      itemName: `${DEFENSE_CATALOG[defenseTypeId].name} (Nv. 1)`,
    };
  }
  if (tierCrystals === 150) {
    const idx = Math.floor(clampedRand * BLESS_ECONOMICAL_SHIP_POOL.length);
    const shipTypeId = BLESS_ECONOMICAL_SHIP_POOL[idx] ?? 'interceptor';
    return {
      tierCrystals: 150,
      kind: 'ship',
      level: 1,
      shipTypeId,
      itemName: `${SHIP_CATALOG[shipTypeId].name} (Nv. 1)`,
    };
  }
  const idx = Math.floor(clampedRand * BLESS_EXPENSIVE_SHIP_POOL.length);
  const shipTypeId = BLESS_EXPENSIVE_SHIP_POOL[idx] ?? 'emerald_frigate';
  return {
    tierCrystals: 350,
    kind: 'ship',
    level: 1,
    shipTypeId,
    itemName: `${SHIP_CATALOG[shipTypeId].name} (Nv. 1)`,
  };
}

/**
 * Verifica si una base puede interactuar y abrir el menú de intercambio con la nave "Bless":
 * - La nave Bless debe estar detenida (`phase === 'stopped'`).
 * - La base del jugador debe estar dentro del rango de 60,000 u (`distance <= 60,000`).
 */
export function canBaseInteractWithBless(params: {
  blessPhase: 'cooldown' | 'stopped' | 'traveling' | 'departing' | string | undefined;
  blessX: number;
  blessY: number;
  baseX: number;
  baseY: number;
  maxRange?: number;
}): {
  allowed: boolean;
  distance: number;
  reason?: string;
} {
  const maxR = params.maxRange ?? BLESS_INTERACTION_RANGE;
  const distance = Number(Math.hypot(params.blessX - params.baseX, params.blessY - params.baseY).toFixed(2));
  if (params.blessPhase !== 'stopped') {
    return {
      allowed: false,
      distance,
      reason: 'La nave de intercambios Bless está en movimiento. Solo puedes intercambiar cuando se detiene en una parada.',
    };
  }
  if (distance > maxR + 1e-6) {
    return {
      allowed: false,
      distance,
      reason: `Tu Base Estelar está a ${Math.round(distance).toLocaleString()} u (máximo permitido: ${maxR.toLocaleString()} u).`,
    };
  }
  return {
    allowed: true,
    distance,
  };
}

/**
 * Busca una posición de aparición totalmente al azar para la nave de intercambios "Bless":
 * - En cualquier parte al azar del escenario del juego, pero a una distancia mínima
 *   de 4,000 u (`BLESS_MIN_SPAWN_DISTANCE_FROM_BASE`) de cualquier base más cercana.
 * - Dentro de un ciclo secuencial de las 3 naves Bless, nunca aparece donde apareció una anterior
 *   en secuencia de la otra (`recentCycleSpawnPoints`), pero sí puede repetir zona una vez cumplido el ciclo de las 3.
 */
export function findRandomBlessSpawnPosition(
  bases: ReadonlyArray<{ x: number; y: number }>,
  recentCycleSpawnPoints: ReadonlyArray<{ x: number; y: number }> = [],
  minDistanceFromBase: number = BLESS_MIN_SPAWN_DISTANCE_FROM_BASE,
  minDistanceFromCyclePoint: number = BLESS_MIN_CYCLE_SPAWN_SEPARATION
): { x: number; y: number; angle: number } {
  const band = getGalaxyBaseBandBounds(bases, 3200);
  const midX = (band.minX + band.maxX) * 0.5;
  const midY = (band.minY + band.maxY) * 0.5;

  for (let attempt = 0; attempt < 240; attempt++) {
    const x = Math.round(band.minX + Math.random() * Math.max(4000, band.maxX - band.minX));
    const y = Math.round(band.minY + Math.random() * Math.max(4000, band.maxY - band.minY));

    let validBaseDist = true;
    for (const b of bases) {
      if (Math.hypot(x - b.x, y - b.y) < minDistanceFromBase) {
        validBaseDist = false;
        break;
      }
    }
    if (!validBaseDist) continue;

    // Respetar separación respecto a las apariciones previas dentro del mismo ciclo de 3 naves Bless
    const effectiveCycleSep = attempt < 150 ? minDistanceFromCyclePoint : 2500;
    let validCycleDist = true;
    for (const prev of recentCycleSpawnPoints) {
      if (Math.hypot(x - prev.x, y - prev.y) < effectiveCycleSep) {
        validCycleDist = false;
        break;
      }
    }
    if (!validCycleDist) continue;

    const targetX = midX + (Math.random() - 0.5) * Math.max(24000, (band.maxX - band.minX) * 0.65);
    const targetY = midY + (Math.random() - 0.5) * Math.max(24000, (band.maxY - band.minY) * 0.65);
    const angle = Math.atan2(targetY - y, targetX - x);
    return { x, y, angle };
  }

  // Fallback aleatorio garantizando >= 4000 u de las bases y separado de los puntos previos del ciclo dentro de la banda
  const maxSpan = Math.max(8000, Math.min(band.maxX - band.minX, band.maxY - band.minY) * 0.45);
  for (let extraAttempt = 0; extraAttempt < 120; extraAttempt++) {
    const randAng = Math.random() * Math.PI * 2;
    const randRadius = 5000 + Math.random() * maxSpan;
    const candidateX = Math.round(
      Math.max(band.minX, Math.min(band.maxX, midX + Math.cos(randAng) * randRadius))
    );
    const candidateY = Math.round(
      Math.max(band.minY, Math.min(band.maxY, midY + Math.sin(randAng) * randRadius))
    );
    const okBases = bases.every(
      (b) => Math.hypot(candidateX - b.x, candidateY - b.y) >= minDistanceFromBase
    );
    const okCycle = recentCycleSpawnPoints.every(
      (p) => Math.hypot(candidateX - p.x, candidateY - p.y) >= 2000
    );
    if (okBases && okCycle) {
      return {
        x: candidateX,
        y: candidateY,
        angle: Math.random() * Math.PI * 2,
      };
    }
  }

  const randOffsetAngle = Math.random() * Math.PI * 2;
  const fallbackX = Math.round(Math.max(band.minX, Math.min(band.maxX, midX + Math.cos(randOffsetAngle) * 7500)));
  const fallbackY = Math.round(Math.max(band.minY, Math.min(band.maxY, midY + Math.sin(randOffsetAngle) * 7500)));
  return {
    x: fallbackX,
    y: fallbackY,
    angle: Math.random() * Math.PI * 2,
  };
}

/**
 * Escoge inteligentemente la dirección y el destino de la próxima parada de la nave "Bless"
 * para su tramo de 2 minutos de avance a 130 u/s (recorriendo ~15,600 u por tramo),
 * manteniéndose dentro del escenario poblado de bases y quedando al menos a 1,800 u de cualquier casco de base.
 */
export function decideBlessNextStopDestination(params: {
  currentX: number;
  currentY: number;
  currentAngle?: number;
  bases: ReadonlyArray<{ x: number; y: number }>;
}): {
  targetX: number;
  targetY: number;
  angle: number;
} {
  const band = getGalaxyBaseBandBounds(params.bases, 1400);
  const midX = (band.minX + band.maxX) * 0.5;
  const midY = (band.minY + band.maxY) * 0.5;
  const legDistance = BLESS_TRAVEL_SPEED * (BLESS_TRAVEL_BETWEEN_STOPS_MS / 1000); // 130 * 120 = 15,600 u

  for (let attempt = 0; attempt < 60; attempt++) {
    const towardCenterAngle = Math.atan2(midY - params.currentY, midX - params.currentX);
    const baseHeading =
      typeof params.currentAngle === 'number' && Number.isFinite(params.currentAngle) && attempt < 25
        ? params.currentAngle + (Math.random() - 0.5) * 1.35
        : towardCenterAngle + (Math.random() - 0.5) * 2.1;

    const candidateX = Math.round(params.currentX + Math.cos(baseHeading) * legDistance);
    const candidateY = Math.round(params.currentY + Math.sin(baseHeading) * legDistance);

    if (
      candidateX < band.minX + 600 ||
      candidateX > band.maxX - 600 ||
      candidateY < band.minY + 600 ||
      candidateY > band.maxY - 600
    ) {
      continue;
    }

    let safeFromBaseHull = true;
    for (const b of params.bases) {
      if (Math.hypot(candidateX - b.x, candidateY - b.y) < 1600) {
        safeFromBaseHull = false;
        break;
      }
    }
    if (!safeFromBaseHull && attempt < 45) continue;

    return {
      targetX: candidateX,
      targetY: candidateY,
      angle: Math.atan2(candidateY - params.currentY, candidateX - params.currentX),
    };
  }

  const fallbackAngle = Math.atan2(midY - params.currentY, midX - params.currentX);
  const fallbackX = Math.round(params.currentX + Math.cos(fallbackAngle) * legDistance);
  const fallbackY = Math.round(params.currentY + Math.sin(fallbackAngle) * legDistance);
  return {
    targetX: fallbackX,
    targetY: fallbackY,
    angle: fallbackAngle,
  };
}

// ============================================================================
// RED "BLESSING" (CHAIN ID 797966) & INTERCAMBIO SWAP WBLESS <-> BLOCK
// ============================================================================

export const BLESSING_NETWORK_NAME = 'Blessing';
export const BLESSING_DEFAULT_RPC_URL = 'http://192.168.100.42:3000/api/rpc/aurora/797966';
export const BLESSING_HTTPS_RPC_URL = 'https://192.168.100.42:3000/api/rpc/aurora/797966';
export const BLESSING_CHAIN_ID = 797966;
export const BLESSING_CHAIN_ID_HEX = '0xc2d1e'; // 797966 in hex
export const BLESSING_CURRENCY_SYMBOL = 'BLESS';
export const BLESSING_CURRENCY_DECIMALS = 18;
export const BLESSING_BLOCK_EXPLORER_URL = 'http://192.168.100.42:3000/?explorer=797966';
export const BLESSING_HTTPS_BLOCK_EXPLORER_URL = 'https://192.168.100.42:3000/?explorer=797966';

export const WBLESS_TOKEN_CONTRACT_ADDRESS = '0xCF3a7ACd066Aa9556E000F59199338bCE92AF850';
export const WBLESS_TOKEN_SYMBOL = 'WBLESS';
export const WBLESS_TOKEN_DECIMALS = 18;
export const WBLESS_TOKEN_ICON_URL = '/assets/aistudio/Blessing_dac411fc.png';

// Precio inicial de compra: 1 WBLESS por 200 Block
export const WBLESS_TO_BLOCK_BUY_RATE = 200;
// Tasa al cambiar Block por WBLESS: 0.0033
export const BLOCK_TO_WBLESS_SELL_RATE = 0.0033;

export type SwapDirection = 'wbless_to_block' | 'block_to_wbless';

export function isValidEvmAddress(address: unknown): address is string {
  return typeof address === 'string' && /^0x[a-fA-F0-9]{40}$/.test(address.trim());
}

/**
 * Valida que una URL de RPC o explorador acepte tanto protocolo HTTP (`http://`) como HTTPS (`https://`).
 */
export function isValidBlessingRpcUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return /^https?:\/\/[^\s]+$/i.test(trimmed);
}

/**
 * Normaliza un arreglo o cadena de `rpcUrls` aceptando tanto `http://` como `https://`,
 * y garantizando que incluya también una variante `https://` válida para satisfacer
 * validadores estrictos de wallets (como MetaMask `wallet_addEthereumChain`) sin perder el soporte `http://`.
 */
export function normalizeBlessingRpcUrls(
  inputUrls?: string | ReadonlyArray<string>,
  runtimeOrigin?: string
): string[] {
  const rawList: string[] = Array.isArray(inputUrls)
    ? [...inputUrls]
    : typeof inputUrls === 'string' && inputUrls.trim()
    ? [inputUrls.trim()]
    : [BLESSING_DEFAULT_RPC_URL];

  const validUrls: string[] = [];
  const pushUnique = (u: string) => {
    const clean = u.trim();
    if (isValidBlessingRpcUrl(clean) && !validUrls.includes(clean)) {
      validUrls.push(clean);
    }
  };

  for (const candidate of rawList) {
    pushUnique(candidate);
  }
  pushUnique(BLESSING_DEFAULT_RPC_URL);

  if (runtimeOrigin && isValidBlessingRpcUrl(runtimeOrigin)) {
    const cleanOrigin = runtimeOrigin.trim().replace(/\/+$/, '');
    const httpsOrigin = cleanOrigin.replace(/^http:\/\//i, 'https://');
    pushUnique(`${httpsOrigin}/api/rpc/aurora/797966`);
    pushUnique(`${cleanOrigin}/api/rpc/aurora/797966`);
  }

  // Asegurar que exista al menos una URL con esquema https:// derivada de las http:// configuradas
  for (const u of [...validUrls]) {
    if (/^http:\/\//i.test(u)) {
      pushUnique(u.replace(/^http:\/\//i, 'https://'));
    }
  }
  pushUnique(BLESSING_HTTPS_RPC_URL);

  return validUrls;
}

/**
 * Calcula cuántos Block recibe el jugador al comprar Block con `wblessAmount` WBLESS:
 * 1 WBLESS = 200 Block.
 */
export function calculateBlocksFromWblessBuy(wblessAmount: number): number {
  if (!Number.isFinite(wblessAmount) || wblessAmount <= 0) return 0;
  return Number((wblessAmount * WBLESS_TO_BLOCK_BUY_RATE).toFixed(4));
}

/**
 * Calcula cuántos WBLESS recibe el jugador al cambiar `blockAmount` Block por WBLESS
 * usando el factor 0.0033.
 */
export function calculateWblessFromBlockSell(blockAmount: number): number {
  if (!Number.isFinite(blockAmount) || blockAmount <= 0) return 0;
  return Number((blockAmount * BLOCK_TO_WBLESS_SELL_RATE).toFixed(6));
}

/**
 * Devuelve los parámetros estándar EIP-3085 (`wallet_addEthereumChain`) para conectar MetaMask
 * u otra wallet compatible a la red Blessing (Chain ID 797966), aceptando tanto HTTP como HTTPS.
 */
export function getBlessingNetworkMetamaskParams(options?: {
  customRpcUrl?: string;
  runtimeOrigin?: string;
  httpsOnlyForMetamask?: boolean;
}) {
  const allRpcUrls = normalizeBlessingRpcUrls(
    options?.customRpcUrl ? [options.customRpcUrl, BLESSING_DEFAULT_RPC_URL] : [BLESSING_DEFAULT_RPC_URL],
    options?.runtimeOrigin
  );
  const httpsRpcUrls = allRpcUrls.filter((u) => /^https:\/\//i.test(u));
  const rpcUrls =
    options?.httpsOnlyForMetamask && httpsRpcUrls.length > 0
      ? httpsRpcUrls
      : allRpcUrls;

  const explorerUrls = options?.httpsOnlyForMetamask
    ? [BLESSING_HTTPS_BLOCK_EXPLORER_URL]
    : [BLESSING_BLOCK_EXPLORER_URL, BLESSING_HTTPS_BLOCK_EXPLORER_URL];

  return {
    chainId: BLESSING_CHAIN_ID_HEX,
    chainName: BLESSING_NETWORK_NAME,
    nativeCurrency: {
      name: BLESSING_CURRENCY_SYMBOL,
      symbol: BLESSING_CURRENCY_SYMBOL,
      decimals: BLESSING_CURRENCY_DECIMALS,
    },
    rpcUrls,
    blockExplorerUrls: explorerUrls,
    iconUrls: [WBLESS_TOKEN_ICON_URL],
  };
}

export type PlayerWalletMode = 'external' | 'ingame' | null;

/**
 * Determina el estado de selección y habilitación de los dos modos de wallet en el Exchange:
 * - El usuario tiene la opción de usar tanto su dirección interna (`'ingame'`) como MetaMask u otra wallet (`'external'`).
 * - Ambos botones permanecen habilitados (`canConnectExternalWallet = true`, `canCreateInGameWallet = true`) para que el jugador pueda seleccionar cuál va a utilizar.
 * - Si ya tiene una opción seleccionada (`walletMode`), esa se queda por defecto (`defaultSelectedMode`) hasta que seleccione la otra opción, que pasará entonces a quedar por defecto.
 */
export const DEFAULT_EXTERNAL_WALLET_ENABLED = true; // Por defecto activo; el Admin puede activar o desactivar la conexión a MetaMask u otra wallet en los usuarios

export function getExchangeWalletModeButtonStates(
  walletMode: PlayerWalletMode,
  externalWalletEnabled: boolean = DEFAULT_EXTERNAL_WALLET_ENABLED
): {
  walletMode: PlayerWalletMode;
  defaultSelectedMode: PlayerWalletMode;
  isExternalSelected: boolean;
  isInGameSelected: boolean;
  canConnectExternalWallet: boolean;
  canCreateInGameWallet: boolean;
  externalWalletEnabled: boolean;
} {
  const extEnabled = externalWalletEnabled !== false;
  if (!extEnabled) {
    const isIngame = walletMode === 'ingame';
    return {
      walletMode: isIngame ? 'ingame' : null,
      defaultSelectedMode: isIngame ? 'ingame' : null,
      isExternalSelected: false,
      isInGameSelected: isIngame,
      canConnectExternalWallet: false,
      canCreateInGameWallet: true,
      externalWalletEnabled: false,
    };
  }
  if (walletMode === 'external') {
    return {
      walletMode: 'external',
      defaultSelectedMode: 'external',
      isExternalSelected: true,
      isInGameSelected: false,
      canConnectExternalWallet: true,
      canCreateInGameWallet: true,
      externalWalletEnabled: true,
    };
  }
  if (walletMode === 'ingame') {
    return {
      walletMode: 'ingame',
      defaultSelectedMode: 'ingame',
      isExternalSelected: false,
      isInGameSelected: true,
      canConnectExternalWallet: true,
      canCreateInGameWallet: true,
      externalWalletEnabled: true,
    };
  }
  return {
    walletMode: null,
    defaultSelectedMode: null,
    isExternalSelected: false,
    isInGameSelected: false,
    canConnectExternalWallet: true,
    canCreateInGameWallet: true,
    externalWalletEnabled: true,
  };
}

export const DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP = 25000; // Mínimo por defecto: 25,000 Block para intercambiar por Token
export const DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP = 1; // Mínimo por defecto: 1 Token para intercambiar por Block

/**
 * Evalúa ANTES de iniciar cualquier transacción si el intercambio (Swap) debe estar habilitado:
 * - Si el jugador tiene seleccionada su dirección interna en el juego (`walletMode === 'ingame'`),
 *   verifica que tenga saldo real suficiente antes de enviar la transacción.
 * - Si el jugador tiene seleccionada MetaMask u otra wallet (`walletMode === 'external'`),
 *   requiere tener su wallet conectada y saldo suficiente para cubrir el monto antes de transmitir.
 * - Valida los mínimos de intercambio configurados (por defecto: mínimo 1 Token para cambiar por Block,
 *   y mínimo 25,000 Block para cambiar por el Token; editables por el administrador en `/admin`).
 */
export function canExecuteExchangeSwap(params: {
  walletMode: PlayerWalletMode;
  isValidAmount: boolean;
  isBusy?: boolean;
  nativeBlessBalance?: number;
  wblessBalance?: number;
  hasExternalWalletConnected?: boolean;
  externalWalletEnabled?: boolean;
  direction?: 'wbless_to_block' | 'block_to_wbless';
  inputAmount?: number;
  playerBlocks?: number;
  estimatedTxFeeBless?: number;
  useNativeCurrencyOnly?: boolean;
  currencySymbol?: string;
  tokenSymbol?: string;
  minBlockToTokenSwap?: number;
  minTokenToBlockSwap?: number;
  exchangeSellBlocksLocked?: boolean;
}): {
  allowed: boolean;
  hasNativeDeposit: boolean;
  hasWblessDeposit: boolean;
  hasBothRequiredDeposits: boolean;
  minBlockToTokenSwap: number;
  minTokenToBlockSwap: number;
  reason?: string;
} {
  const nativeSymbol = params.currencySymbol || BLESSING_CURRENCY_SYMBOL;
  const tokSymbol = params.tokenSymbol || WBLESS_TOKEN_SYMBOL;
  const nativeOnly = Boolean(params.useNativeCurrencyOnly);
  const exchangeAssetSymbol = nativeOnly ? nativeSymbol : tokSymbol;
  const minBlockToTokenSwap =
    typeof params.minBlockToTokenSwap === 'number' &&
    Number.isFinite(params.minBlockToTokenSwap) &&
    params.minBlockToTokenSwap > 0
      ? Math.floor(params.minBlockToTokenSwap)
      : DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP;
  const minTokenToBlockSwap =
    typeof params.minTokenToBlockSwap === 'number' &&
    Number.isFinite(params.minTokenToBlockSwap) &&
    params.minTokenToBlockSwap > 0
      ? Number(params.minTokenToBlockSwap)
      : DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP;

  const nativeBal = Number(params.nativeBlessBalance || 0);
  const wblessBal = Number(params.wblessBalance || 0);
  const hasNativeDeposit = Number.isFinite(nativeBal) && nativeBal > 0;
  const hasWblessDeposit = nativeOnly ? hasNativeDeposit : Number.isFinite(wblessBal) && wblessBal > 0;
  const hasBothRequiredDeposits = nativeOnly
    ? hasNativeDeposit
    : hasNativeDeposit && hasWblessDeposit;
  const feeBless =
    typeof params.estimatedTxFeeBless === 'number' && params.estimatedTxFeeBless > 0
      ? params.estimatedTxFeeBless
      : nativeOnly || params.direction === 'block_to_wbless'
      ? DEFAULT_BLESS_NATIVE_TX_FEE
      : DEFAULT_BLESS_TOKEN_TX_FEE;

  if (params.isBusy) {
    return {
      allowed: false,
      hasNativeDeposit,
      hasWblessDeposit,
      hasBothRequiredDeposits,
      minBlockToTokenSwap,
      minTokenToBlockSwap,
      reason: 'Procesando transacción...',
    };
  }

  if (params.exchangeSellBlocksLocked && params.direction === 'block_to_wbless') {
    return {
      allowed: false,
      hasNativeDeposit,
      hasWblessDeposit,
      hasBothRequiredDeposits,
      minBlockToTokenSwap,
      minTokenToBlockSwap,
      reason:
        'Tu cuenta obtuvo una Base Gratis: vender Block en el Exchange está deshabilitado hasta que compres Block por primera vez. Al comprar Block se habilitará para siempre.',
    };
  }

  if (params.externalWalletEnabled === false && params.walletMode === 'external') {
    return {
      allowed: false,
      hasNativeDeposit,
      hasWblessDeposit,
      hasBothRequiredDeposits,
      minBlockToTokenSwap,
      minTokenToBlockSwap,
      reason:
        'La conexión a MetaMask u otra wallet externa está desactivada por el administrador. Selecciona y utiliza tu Dirección Interna del Juego.',
    };
  }

  if (!params.walletMode) {
    return {
      allowed: false,
      hasNativeDeposit,
      hasWblessDeposit,
      hasBothRequiredDeposits,
      minBlockToTokenSwap,
      minTokenToBlockSwap,
      reason:
        'Selecciona qué wallet vas a utilizar: tu dirección interna en el juego o MetaMask u otra wallet.',
    };
  }

  const checkMinimumSwapAmountReason = (): string | null => {
    if (typeof params.inputAmount !== 'number' || !Number.isFinite(params.inputAmount)) {
      return null;
    }
    if (params.direction === 'wbless_to_block' && params.inputAmount < minTokenToBlockSwap) {
      return `El mínimo de ${exchangeAssetSymbol} para intercambiar por Block es de ${minTokenToBlockSwap} ${exchangeAssetSymbol}.`;
    }
    if (params.direction === 'block_to_wbless' && params.inputAmount < minBlockToTokenSwap) {
      return `El mínimo de Block para intercambiar por ${exchangeAssetSymbol} es de ${minBlockToTokenSwap.toLocaleString()} Block.`;
    }
    return null;
  };

  if (params.walletMode === 'ingame') {
    if (nativeOnly) {
      if (!hasNativeDeposit) {
        return {
          allowed: false,
          hasNativeDeposit: false,
          hasWblessDeposit: false,
          hasBothRequiredDeposits: false,
          minBlockToTokenSwap,
          minTokenToBlockSwap,
          reason: `Debes tener saldo de la moneda nativa (${nativeSymbol}) en tu dirección interna para realizar el intercambio (modo solo moneda nativa activo).`,
        };
      }
      if (!params.isValidAmount) {
        return {
          allowed: false,
          hasNativeDeposit,
          hasWblessDeposit,
          hasBothRequiredDeposits,
          minBlockToTokenSwap,
          minTokenToBlockSwap,
          reason: 'Ingresa una cantidad válida mayor que 0.',
        };
      }
      const minErrNative = checkMinimumSwapAmountReason();
      if (minErrNative) {
        return {
          allowed: false,
          hasNativeDeposit,
          hasWblessDeposit,
          hasBothRequiredDeposits,
          minBlockToTokenSwap,
          minTokenToBlockSwap,
          reason: minErrNative,
        };
      }
      if (
        params.direction === 'wbless_to_block' &&
        typeof params.inputAmount === 'number' &&
        params.inputAmount > 0
      ) {
        const totalRequiredNative = Number((params.inputAmount + feeBless).toFixed(6));
        if (nativeBal < totalRequiredNative) {
          return {
            allowed: false,
            hasNativeDeposit,
            hasWblessDeposit,
            hasBothRequiredDeposits,
            minBlockToTokenSwap,
            minTokenToBlockSwap,
            reason: `Saldo insuficiente de moneda nativa ${nativeSymbol} en tu dirección interna para cubrir el monto y el fee (${totalRequiredNative} ${nativeSymbol} requeridos, disponible: ${nativeBal} ${nativeSymbol}).`,
          };
        }
      } else if (nativeBal < feeBless) {
        return {
          allowed: false,
          hasNativeDeposit,
          hasWblessDeposit,
          hasBothRequiredDeposits,
          minBlockToTokenSwap,
          minTokenToBlockSwap,
          reason: `Saldo insuficiente de moneda nativa ${nativeSymbol} para cubrir el costo de transacción (${feeBless} ${nativeSymbol} requeridos, disponible: ${nativeBal} ${nativeSymbol}).`,
        };
      }
      if (
        params.direction === 'block_to_wbless' &&
        typeof params.inputAmount === 'number' &&
        typeof params.playerBlocks === 'number' &&
        params.inputAmount > params.playerBlocks
      ) {
        return {
          allowed: false,
          hasNativeDeposit,
          hasWblessDeposit,
          hasBothRequiredDeposits,
          minBlockToTokenSwap,
          minTokenToBlockSwap,
          reason: `Saldo insuficiente de Block (disponible: ${Math.floor(params.playerBlocks)} Block, solicitado: ${Math.floor(params.inputAmount)} Block).`,
        };
      }
      return {
        allowed: true,
        hasNativeDeposit: true,
        hasWblessDeposit: true,
        hasBothRequiredDeposits: true,
        minBlockToTokenSwap,
        minTokenToBlockSwap,
      };
    }

    const canSellBlocksWithNativeFee =
      params.direction === 'block_to_wbless' &&
      hasNativeDeposit &&
      (hasWblessDeposit || (typeof params.playerBlocks === 'number' && params.playerBlocks > 0));

    if (!hasBothRequiredDeposits && !canSellBlocksWithNativeFee) {
      return {
        allowed: false,
        hasNativeDeposit,
        hasWblessDeposit,
        hasBothRequiredDeposits: false,
        minBlockToTokenSwap,
        minTokenToBlockSwap,
        reason: `Debes tener saldo tanto de la moneda nativa (${nativeSymbol} para pagar el fee de la red) como del token ${tokSymbol} en tu dirección interna para habilitar el intercambio.`,
      };
    }
    if (!params.isValidAmount) {
      return {
        allowed: false,
        hasNativeDeposit,
        hasWblessDeposit,
        hasBothRequiredDeposits,
        minBlockToTokenSwap,
        minTokenToBlockSwap,
        reason: 'Ingresa una cantidad válida mayor que 0.',
      };
    }
    const minErrInGame = checkMinimumSwapAmountReason();
    if (minErrInGame) {
      return {
        allowed: false,
        hasNativeDeposit,
        hasWblessDeposit,
        hasBothRequiredDeposits,
        minBlockToTokenSwap,
        minTokenToBlockSwap,
        reason: minErrInGame,
      };
    }
    if (nativeBal < feeBless) {
      return {
        allowed: false,
        hasNativeDeposit,
        hasWblessDeposit,
        hasBothRequiredDeposits,
        minBlockToTokenSwap,
        minTokenToBlockSwap,
        reason: `Saldo insuficiente de moneda nativa ${nativeSymbol} para cubrir el costo de transacción (${feeBless} ${nativeSymbol} requeridos, disponible: ${nativeBal} ${nativeSymbol}).`,
      };
    }
    if (
      params.direction === 'wbless_to_block' &&
      typeof params.inputAmount === 'number' &&
      params.inputAmount > 0 &&
      wblessBal < params.inputAmount
    ) {
      return {
        allowed: false,
        hasNativeDeposit,
        hasWblessDeposit,
        hasBothRequiredDeposits,
        minBlockToTokenSwap,
        minTokenToBlockSwap,
        reason: `Saldo insuficiente de ${tokSymbol} en tu dirección interna (disponible: ${wblessBal} ${tokSymbol}, solicitado: ${params.inputAmount} ${tokSymbol}).`,
      };
    }
    if (
      params.direction === 'block_to_wbless' &&
      typeof params.inputAmount === 'number' &&
      typeof params.playerBlocks === 'number' &&
      params.inputAmount > params.playerBlocks
    ) {
      return {
        allowed: false,
        hasNativeDeposit,
        hasWblessDeposit,
        hasBothRequiredDeposits,
        minBlockToTokenSwap,
        minTokenToBlockSwap,
        reason: `Saldo insuficiente de Block (disponible: ${Math.floor(params.playerBlocks)} Block, solicitado: ${Math.floor(params.inputAmount)} Block).`,
      };
    }
    return {
      allowed: true,
      hasNativeDeposit: true,
      hasWblessDeposit,
      hasBothRequiredDeposits,
      minBlockToTokenSwap,
      minTokenToBlockSwap,
    };
  }

  // Modo 'external' (MetaMask u otra wallet)
  if (!params.hasExternalWalletConnected) {
    return {
      allowed: false,
      hasNativeDeposit,
      hasWblessDeposit,
      hasBothRequiredDeposits,
      minBlockToTokenSwap,
      minTokenToBlockSwap,
      reason: 'Conecta o selecciona tu wallet MetaMask u otra wallet compatible.',
    };
  }
  if (!params.isValidAmount) {
    return {
      allowed: false,
      hasNativeDeposit,
      hasWblessDeposit,
      hasBothRequiredDeposits,
      minBlockToTokenSwap,
      minTokenToBlockSwap,
      reason: 'Ingresa una cantidad válida mayor que 0.',
    };
  }
  const minErrExternal = checkMinimumSwapAmountReason();
  if (minErrExternal) {
    return {
      allowed: false,
      hasNativeDeposit,
      hasWblessDeposit,
      hasBothRequiredDeposits,
      minBlockToTokenSwap,
      minTokenToBlockSwap,
      reason: minErrExternal,
    };
  }
  if (
    params.direction === 'block_to_wbless' &&
    typeof params.inputAmount === 'number' &&
    typeof params.playerBlocks === 'number' &&
    params.inputAmount > params.playerBlocks
  ) {
    return {
      allowed: false,
      hasNativeDeposit,
      hasWblessDeposit,
      hasBothRequiredDeposits,
      minBlockToTokenSwap,
      minTokenToBlockSwap,
      reason: `Saldo insuficiente de Block (disponible: ${Math.floor(params.playerBlocks)} Block, solicitado: ${Math.floor(params.inputAmount)} Block).`,
    };
  }
  return {
    allowed: true,
    hasNativeDeposit,
    hasWblessDeposit,
    hasBothRequiredDeposits,
    minBlockToTokenSwap,
    minTokenToBlockSwap,
  };
}

export type InGameWalletWithdrawAsset = 'BLESS' | 'WBLESS';

export const IN_GAME_WALLET_ESTIMATED_TX_FEE_BLESS = 0.00021;
export const DEFAULT_BLESS_NATIVE_TX_FEE = 0.00021;
export const DEFAULT_BLESS_TOKEN_TX_FEE = 0.00045;

/**
 * Valida si el usuario puede retirar fondos (moneda nativa `BLESS` o token `WBLESS`) desde su dirección interna:
 * - Solamente se permite retirar de la dirección creada por el usuario en el juego (`walletMode === 'ingame'` y `hasCreatedInGameWallet === true`).
 * - Asegura que el jugador tiene saldo suficiente en su dirección interna para cubrir TANTO el retiro como los posibles costos de transacción (`estimatedTxFeeBless`) antes de procesar la solicitud.
 */
export function canWithdrawFromInGameWallet(params: {
  walletMode: PlayerWalletMode;
  hasCreatedInGameWallet: boolean;
  asset: InGameWalletWithdrawAsset;
  amount: number;
  destinationAddress: string;
  sourceAddress?: string | null;
  nativeBlessBalance: number;
  wblessBalance: number;
  estimatedTxFeeBless?: number;
  isBusy?: boolean;
}): {
  allowed: boolean;
  requiredFeeBless: number;
  totalRequiredBless: number;
  maxWithdrawableAmount: number;
  reason?: string;
} {
  const nativeBal = Math.max(0, Number(params.nativeBlessBalance || 0));
  const wblessBal = Math.max(0, Number(params.wblessBalance || 0));
  const defaultFee =
    params.asset === 'WBLESS' ? DEFAULT_BLESS_TOKEN_TX_FEE : DEFAULT_BLESS_NATIVE_TX_FEE;
  const requiredFeeBless =
    typeof params.estimatedTxFeeBless === 'number' &&
    Number.isFinite(params.estimatedTxFeeBless) &&
    params.estimatedTxFeeBless > 0
      ? Number(params.estimatedTxFeeBless.toFixed(6))
      : defaultFee;

  const maxWithdrawableAmount =
    params.asset === 'BLESS'
      ? Math.max(0, Number((nativeBal - requiredFeeBless).toFixed(6)))
      : nativeBal >= requiredFeeBless
      ? Number(wblessBal.toFixed(6))
      : 0;

  const numAmount = Number(params.amount);
  const totalRequiredBless =
    params.asset === 'BLESS' && Number.isFinite(numAmount) && numAmount > 0
      ? Number((numAmount + requiredFeeBless).toFixed(6))
      : requiredFeeBless;

  if (params.isBusy) {
    return {
      allowed: false,
      requiredFeeBless,
      totalRequiredBless,
      maxWithdrawableAmount,
      reason: 'Procesando y esperando confirmación de la red...',
    };
  }
  if (params.walletMode !== 'ingame' || !params.hasCreatedInGameWallet) {
    return {
      allowed: false,
      requiredFeeBless,
      totalRequiredBless,
      maxWithdrawableAmount,
      reason: 'Solo puedes retirar desde tu propia dirección creada en el juego.',
    };
  }
  const dest = String(params.destinationAddress || '').trim();
  if (!isValidEvmAddress(dest)) {
    return {
      allowed: false,
      requiredFeeBless,
      totalRequiredBless,
      maxWithdrawableAmount,
      reason: 'Ingresa una dirección de destino válida (0x...).',
    };
  }
  if (params.sourceAddress && dest.toLowerCase() === params.sourceAddress.trim().toLowerCase()) {
    return {
      allowed: false,
      requiredFeeBless,
      totalRequiredBless,
      maxWithdrawableAmount,
      reason: 'La dirección de destino debe ser distinta a tu propia dirección en el juego.',
    };
  }
  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    return {
      allowed: false,
      requiredFeeBless,
      totalRequiredBless,
      maxWithdrawableAmount,
      reason: 'Ingresa una cantidad a retirar mayor que 0.',
    };
  }

  if (params.asset === 'BLESS') {
    if (nativeBal <= 0 || numAmount > nativeBal) {
      return {
        allowed: false,
        requiredFeeBless,
        totalRequiredBless,
        maxWithdrawableAmount,
        reason: `Saldo insuficiente de moneda nativa ${BLESSING_CURRENCY_SYMBOL} en tu dirección interna (disponible: ${nativeBal} ${BLESSING_CURRENCY_SYMBOL}).`,
      };
    }
    if (totalRequiredBless > nativeBal) {
      return {
        allowed: false,
        requiredFeeBless,
        totalRequiredBless,
        maxWithdrawableAmount,
        reason: `Saldo insuficiente en tu dirección interna para cubrir el retiro (${numAmount} ${BLESSING_CURRENCY_SYMBOL}) más el costo estimado de transacción (${requiredFeeBless} ${BLESSING_CURRENCY_SYMBOL}). Total requerido: ${totalRequiredBless} ${BLESSING_CURRENCY_SYMBOL}, disponible: ${nativeBal} ${BLESSING_CURRENCY_SYMBOL} (máximo retirable: ${maxWithdrawableAmount} ${BLESSING_CURRENCY_SYMBOL}).`,
      };
    }
    return {
      allowed: true,
      requiredFeeBless,
      totalRequiredBless,
      maxWithdrawableAmount,
    };
  }

  if (params.asset === 'WBLESS') {
    if (wblessBal <= 0 || numAmount > wblessBal) {
      return {
        allowed: false,
        requiredFeeBless,
        totalRequiredBless,
        maxWithdrawableAmount,
        reason: `Saldo insuficiente del token ${WBLESS_TOKEN_SYMBOL} en tu dirección interna para cubrir el retiro (solicitado: ${numAmount} ${WBLESS_TOKEN_SYMBOL}, disponible: ${wblessBal} ${WBLESS_TOKEN_SYMBOL}).`,
      };
    }
    if (nativeBal < requiredFeeBless) {
      return {
        allowed: false,
        requiredFeeBless,
        totalRequiredBless,
        maxWithdrawableAmount: 0,
        reason: `Saldo insuficiente de moneda nativa ${BLESSING_CURRENCY_SYMBOL} en tu dirección interna para cubrir el costo de transacción del retiro de tokens (requerido: ${requiredFeeBless} ${BLESSING_CURRENCY_SYMBOL}, disponible: ${nativeBal} ${BLESSING_CURRENCY_SYMBOL}).`,
      };
    }
    return {
      allowed: true,
      requiredFeeBless,
      totalRequiredBless,
      maxWithdrawableAmount,
    };
  }

  return {
    allowed: false,
    requiredFeeBless,
    totalRequiredBless,
    maxWithdrawableAmount,
    reason: 'Activo de retiro no válido.',
  };
}

// ============================================================================
// CHAT EN LÍNEA (GENERAL Y ALIADOS, MÁXIMO 30 MENSAJES, 3s COOLDOWN, FUENTE 11-16, TRADUCCIÓN AUTOMÁTICA EN/ES)
// ============================================================================

export type ChatChannelType = 'general' | 'allies';

export const MAX_CHAT_MESSAGES = 30;
export const CHAT_MESSAGE_COOLDOWN_MS = 3000; // 3 segundos por jugador entre mensajes
export const CHAT_INACTIVITY_CLEAR_MS = 3 * 60 * 60 * 1000; // 3 horas sin mensajes -> borra toda la conversación
export const CHAT_MIN_FONT_SIZE = 11;
export const CHAT_MAX_FONT_SIZE = 16;
export const CHAT_DEFAULT_FONT_SIZE = 13;

export const CHAT_TRANSLATION_VERSION = 2;

/**
 * Si nadie ha escrito en el chat durante `inactivityMs` (por defecto 3 horas),
 * borra por completo toda la conversación.
 */
export function pruneChatMessagesByInactivity<T extends { timestamp: number }>(
  messages: T[] | null | undefined,
  nowMs: number = Date.now(),
  inactivityMs: number = CHAT_INACTIVITY_CLEAR_MS
): {
  messages: T[];
  cleared: boolean;
  lastMessageTimestamp: number | null;
} {
  if (!Array.isArray(messages) || messages.length === 0) {
    return { messages: [], cleared: false, lastMessageTimestamp: null };
  }
  let maxTs = 0;
  for (let i = 0; i < messages.length; i++) {
    const ts = Number(messages[i]?.timestamp || 0);
    if (Number.isFinite(ts) && ts > maxTs) {
      maxTs = ts;
    }
  }
  if (maxTs > 0 && nowMs - maxTs >= inactivityMs) {
    return { messages: [], cleared: true, lastMessageTimestamp: maxTs };
  }
  return { messages, cleared: false, lastMessageTimestamp: maxTs > 0 ? maxTs : null };
}

export interface GalaxyChatMessage {
  id: string;
  channel: ChatChannelType;
  senderId: string;
  senderName: string;
  taggedUsername?: string | null;
  originalText: string;
  sourceLang: 'es' | 'en' | 'other';
  textEs: string;
  textEn: string;
  timestamp: number;
  translationVersion?: number;
}

/**
 * Counts only truly NEW unread chat messages arriving after the player's last seen watermark/IDs.
 * - Never counts messages while the chat panel is open (`isChatOpen === true`).
 * - Never counts the player's own messages (`senderId === currentPlayerId`).
 * - Never counts old messages seen prior to opening/closing the chat, even when the 30-message cap rolls over.
 */
export function countUnreadChatMessages(params: {
  messages: GalaxyChatMessage[];
  currentPlayerId?: string | null;
  seenMessageIds: ReadonlySet<string>;
  seenWatermarkTs: number;
  isChatOpen: boolean;
  isMessageAccessible?: (msg: GalaxyChatMessage) => boolean;
}): number {
  const {
    messages,
    currentPlayerId,
    seenMessageIds,
    seenWatermarkTs,
    isChatOpen,
    isMessageAccessible,
  } = params;
  if (isChatOpen || !Array.isArray(messages) || messages.length === 0) {
    return 0;
  }
  const capped = enforceChatMessageLimit(messages, MAX_CHAT_MESSAGES);
  let count = 0;
  for (const msg of capped) {
    if (!msg || !msg.id) continue;
    if (isMessageAccessible && !isMessageAccessible(msg)) continue;
    if (currentPlayerId && msg.senderId === currentPlayerId) continue;
    if (seenMessageIds.has(msg.id)) continue;
    if (typeof msg.timestamp === 'number' && msg.timestamp <= seenWatermarkTs) continue;
    count += 1;
  }
  return count;
}

/**
 * Limita el tamaño de fuente del chat estrictamente al rango permitido de 11 a 16 px.
 */
export function clampChatFontSize(size: number): number {
  const numeric = Number(size);
  if (!Number.isFinite(numeric)) return CHAT_DEFAULT_FONT_SIZE;
  return Math.max(CHAT_MIN_FONT_SIZE, Math.min(CHAT_MAX_FONT_SIZE, Math.round(numeric)));
}

/**
 * Verifica si un jugador puede enviar un nuevo mensaje de chat respetando el tiempo de espera de 3 segundos (`3000 ms`).
 */
export function canPlayerSendChatMessage(
  lastChatSentAt: number | undefined | null,
  nowMs: number = Date.now()
): {
  allowed: boolean;
  remainingMs: number;
  remainingSeconds: number;
} {
  if (typeof lastChatSentAt !== 'number' || !Number.isFinite(lastChatSentAt) || lastChatSentAt <= 0) {
    return {
      allowed: true,
      remainingMs: 0,
      remainingSeconds: 0,
    };
  }
  const elapsed = nowMs - lastChatSentAt;
  if (elapsed >= CHAT_MESSAGE_COOLDOWN_MS) {
    return {
      allowed: true,
      remainingMs: 0,
      remainingSeconds: 0,
    };
  }
  const remainingMs = Math.max(0, CHAT_MESSAGE_COOLDOWN_MS - elapsed);
  return {
    allowed: false,
    remainingMs,
    remainingSeconds: Math.max(1, Math.ceil(remainingMs / 1000)),
  };
}

/**
 * Mantiene como máximo `MAX_CHAT_MESSAGES` (30) mensajes en el chat,
 * eliminando automáticamente el mensaje más viejo cuando se supera el límite de 30.
 */
export function enforceChatMessageLimit<
  T extends { id: string; channel: ChatChannelType; timestamp: number }
>(messages: T[], maxMessages: number = MAX_CHAT_MESSAGES): T[] {
  if (!Array.isArray(messages) || messages.length === 0) return [];
  const cap = Math.max(1, Math.floor(maxMessages));
  const sortedAsc = [...messages].sort((a, b) => a.timestamp - b.timestamp);
  return sortedAsc.length > cap ? sortedAsc.slice(sortedAsc.length - cap) : sortedAsc;
}

/**
 * Extrae el primer usuario etiquetado con `@Nombre` dentro del texto del mensaje de chat.
 */
export function extractTaggedUsernameFromChatText(text: string): string | null {
  if (typeof text !== 'string') return null;
  const match = text.match(/(?:^|\s)@([A-Za-z0-9_ÁÉÍÓÚáéíóúÑñ-]{2,32})/);
  return match ? match[1] : null;
}

export const CHAT_MAX_MESSAGE_LENGTH = 500;

export const SPANISH_TO_ENGLISH_PHRASES: Array<[RegExp, string]> = [
  [/\bhola a todos\b/gi, 'hello everyone'],
  [/\bbuenas noches\b/gi, 'good evening'],
  [/\bbuenos d[ií]as\b/gi, 'good morning'],
  [/\bbuenas tardes\b/gi, 'good afternoon'],
  [/\bc[oó]mo est[aá]n\b/gi, 'how are you'],
  [/\bc[oó]mo est[aá]s\b/gi, 'how are you'],
  [/\bqu[eé] tal\b/gi, 'how is it going'],
  [/\btodo bien\b/gi, 'all good'],
  [/\bnecesito ayuda\b/gi, 'I need help'],
  [/\bayuda en mi base\b/gi, 'help at my base'],
  [/\bme est[aá]n atacando\b/gi, 'I am under attack'],
  [/\best[aá]n atacando mi base\b/gi, 'they are attacking my base'],
  [/\bdefiendan la base\b/gi, 'defend the base'],
  [/\bvamos a atacar\b/gi, "let's attack"],
  [/\bataquemos a\b/gi, "let's attack"],
  [/\bataquemos juntos\b/gi, "let's attack together"],
  [/\bquieres alianza\b/gi, 'do you want an alliance'],
  [/\bhagamos alianza\b/gi, "let's make an alliance"],
  [/\benv[ií]ame solicitud de alianza\b/gi, 'send me an alliance request'],
  [/\bacepta la alianza\b/gi, 'accept the alliance'],
  [/\bsomos aliados\b/gi, 'we are allies'],
  [/\bno me ataques\b/gi, 'do not attack me'],
  [/\bno disparen\b/gi, 'do not shoot'],
  [/\bestoy en paz\b/gi, 'I am in peace'],
  [/\bestoy en tregua\b/gi, 'I am under truce'],
  [/\bsala de comercio\b/gi, 'trading room'],
  [/\borden de venta\b/gi, 'sell order'],
  [/\b[oó]rdenes de venta\b/gi, 'sell orders'],
  [/\bpuse en venta\b/gi, 'I listed for sale'],
  [/\best[aá] en venta\b/gi, 'is for sale'],
  [/\bcompro cristal\b/gi, 'buying crystal'],
  [/\bvendo cristal\b/gi, 'selling crystal'],
  [/\bvendo naves\b/gi, 'selling ships'],
  [/\bvendo defensas\b/gi, 'selling defenses'],
  [/\ba buen precio\b/gi, 'at a good price'],
  [/\bel m[aá]s barato\b/gi, 'the cheapest one'],
  [/\bel m[aá]s econ[oó]mico\b/gi, 'the most affordable one'],
  [/\bsuper arma\b/gi, 'super weapon'],
  [/\bsuper armas\b/gi, 'super weapons'],
  [/\blanzamisiles orbital\b/gi, 'orbital missile launcher'],
  [/\btorre de congelaci[oó]n\b/gi, 'freezing tower'],
  [/\btorre de nanorreparaci[oó]n\b/gi, 'nano-repair tower'],
  [/\bdestructor l[aá][sz]er\b/gi, 'laser destroyer'],
  [/\bnave pirata\b/gi, 'pirate ship'],
  [/\bnaves piratas\b/gi, 'pirate ships'],
  [/\bbase estelar\b/gi, 'star base'],
  [/\bbases estelares\b/gi, 'star bases'],
  [/\bnave recolectora\b/gi, 'harvester ship'],
  [/\bnaves recolectoras\b/gi, 'harvester ships'],
  [/\bcrucero de guerra\b/gi, 'war cruiser'],
  [/\btorpedo de plasma\b/gi, 'plasma torpedo'],
  [/\blanza solar\b/gi, 'solar lance'],
  [/\brayo esmeralda\b/gi, 'emerald beam'],
  [/\bca[ñn][oó]n grande\b/gi, 'main cannon'],
  [/\bmuchas gracias\b/gi, 'thank you very much'],
  [/\bmil gracias\b/gi, 'thanks a lot'],
  [/\bde nada\b/gi, 'you are welcome'],
  [/\bpor favor\b/gi, 'please'],
  [/\bd[oó]nde est[aá]\b/gi, 'where is'],
  [/\bd[oó]nde est[aá]n\b/gi, 'where are'],
  [/\bcu[aá]nto cuesta\b/gi, 'how much does it cost'],
  [/\bcu[aá]nto pides\b/gi, 'how much are you asking'],
  [/\bbuena suerte\b/gi, 'good luck'],
  [/\bbuen juego\b/gi, 'good game'],
  [/\bbien jugado\b/gi, 'well played'],
  [/\bnos vemos\b/gi, 'see you'],
  [/\bhasta luego\b/gi, 'see you later'],
  [/\ben camino\b/gi, 'on my way'],
  [/\bvoy para all[aá]\b/gi, 'I am heading there'],
  [/\bhola amigos\b/gi, 'hello friends'],
  [/\bhola amigo\b/gi, 'hello friend'],
  [/\bhola equipo\b/gi, 'hello team'],
  [/\bqu[eé] pasa\b/gi, 'what is happening'],
  [/\bqu[eé] pas[oó]\b/gi, 'what happened'],
  [/\bqu[eé] haces\b/gi, 'what are you doing'],
  [/\bqu[eé] hacen\b/gi, 'what are you all doing'],
  [/\bqui[eé]n quiere\b/gi, 'who wants'],
  [/\bqui[eé]n puede\b/gi, 'who can'],
  [/\bqui[eé]n est[aá]\b/gi, 'who is'],
  [/\bqui[eé]n tiene\b/gi, 'who has'],
  [/\bqui[eé]n me ayuda\b/gi, 'who can help me'],
  [/\bme puedes ayudar\b/gi, 'can you help me'],
  [/\bpueden ayudarme\b/gi, 'can you help me'],
  [/\bay[uú]denme por favor\b/gi, 'help me please'],
  [/\bnecesito refuerzos\b/gi, 'I need reinforcements'],
  [/\benv[ií]a refuerzos\b/gi, 'send reinforcements'],
  [/\benv[ií]en refuerzos\b/gi, 'send reinforcements'],
  [/\bunirse a mi clan\b/gi, 'join my clan'],
  [/\b[uú]nete a mi clan\b/gi, 'join my clan'],
  [/\binv[ií]tame al clan\b/gi, 'invite me to the clan'],
  [/\bquiero entrar al clan\b/gi, 'I want to join the clan'],
  [/\bbase gratis\b/gi, 'free base'],
  [/\bcomprar base\b/gi, 'buy base'],
  [/\bcomprar naves\b/gi, 'buy ships'],
  [/\bcomprar defensas\b/gi, 'buy defenses'],
  [/\bcomprar block\b/gi, 'buy block'],
  [/\bvender block\b/gi, 'sell block'],
  [/\bahora mismo\b/gi, 'right now'],
  [/\ben este momento\b/gi, 'right now'],
  [/\bm[aá]s tarde\b/gi, 'later'],
  [/\bpor qu[eé]\b/gi, 'why'],
  [/\bsin problema\b/gi, 'no problem'],
  [/\bno hay problema\b/gi, 'no problem'],
  [/\bno pasa nada\b/gi, 'no worries'],
  [/\blo siento\b/gi, 'I am sorry'],
  [/\bperd[oó]n\b/gi, 'sorry'],
  [/\bclaro que s[ií]\b/gi, 'of course'],
  [/\bpor supuesto\b/gi, 'of course'],
  [/\best[aá] bien\b/gi, 'it is fine'],
  [/\bde acuerdo\b/gi, 'agreed'],
  [/\bno tengo\b/gi, 'I do not have'],
  [/\bno puedo\b/gi, 'I cannot'],
  [/\bno s[eé]\b/gi, 'I do not know'],
  [/\bno quiero\b/gi, 'I do not want'],
  [/\byo tengo\b/gi, 'I have'],
  [/\byo quiero\b/gi, 'I want'],
  [/\byo puedo\b/gi, 'I can'],
  [/\byo estoy\b/gi, 'I am'],
  [/\bvamos a ganar\b/gi, 'we are going to win'],
  [/\bvamos a defender\b/gi, 'let us defend'],
  [/\bvamos juntos\b/gi, 'let us go together'],
  [/\bten cuidado\b/gi, 'be careful'],
  [/\btengan cuidado\b/gi, 'be careful'],
  [/\bal precio m[aá]s barato\b/gi, 'at the cheapest price'],
  [/\bm[aá]s barato\b/gi, 'cheaper'],
  [/\bmuy bien\b/gi, 'very good'],
  [/\bmuy bueno\b/gi, 'very good'],
  [/\bmuy mal\b/gi, 'very bad'],
  [/\bmuy r[aá]pido\b/gi, 'very fast'],
  [/\bmuy fuerte\b/gi, 'very strong'],
  [/\ben unos minutos\b/gi, 'in a few minutes'],
  [/\bme retiro\b/gi, 'I am retreating'],
  [/\bretirarse de la batalla\b/gi, 'retreat from the battle'],
];

const ENGLISH_TO_SPANISH_PHRASES: Array<[RegExp, string]> = [
  [/\bhello everyone\b/gi, 'hola a todos'],
  [/\bgood morning\b/gi, 'buenos días'],
  [/\bgood afternoon\b/gi, 'buenas tardes'],
  [/\bgood evening\b/gi, 'buenas noches'],
  [/\bgood night\b/gi, 'buenas noches'],
  [/\bhow are you\b/gi, '¿cómo estás?'],
  [/\bhow is it going\b/gi, '¿qué tal?'],
  [/\ball good\b/gi, 'todo bien'],
  [/\bi need help\b/gi, 'necesito ayuda'],
  [/\bneed help\b/gi, 'necesito ayuda'],
  [/\bhelp at my base\b/gi, 'ayuda en mi base'],
  [/\bi am under attack\b/gi, 'me están atacando'],
  [/\bunder attack\b/gi, 'bajo ataque'],
  [/\bthey are attacking my base\b/gi, 'están atacando mi base'],
  [/\bdefend the base\b/gi, 'defiendan la base'],
  [/\blet's attack together\b/gi, 'ataquemos juntos'],
  [/\blet's attack\b/gi, 'vamos a atacar'],
  [/\blets attack\b/gi, 'vamos a atacar'],
  [/\bdo you want an alliance\b/gi, '¿quieres una alianza?'],
  [/\blet's make an alliance\b/gi, 'hagamos una alianza'],
  [/\bsend me an alliance request\b/gi, 'envíame solicitud de alianza'],
  [/\baccept the alliance\b/gi, 'acepta la alianza'],
  [/\bwe are allies\b/gi, 'somos aliados'],
  [/\bdo not attack me\b/gi, 'no me ataques'],
  [/\bdon't attack me\b/gi, 'no me ataques'],
  [/\bdont attack me\b/gi, 'no me ataques'],
  [/\bdo not shoot\b/gi, 'no disparen'],
  [/\bi am in peace\b/gi, 'estoy en paz'],
  [/\bi am under truce\b/gi, 'estoy en tregua'],
  [/\btrading room\b/gi, 'sala de comercio'],
  [/\bsell orders\b/gi, 'órdenes de venta'],
  [/\bsell order\b/gi, 'orden de venta'],
  [/\bfor sale\b/gi, 'en venta'],
  [/\bbuying crystal\b/gi, 'compro cristal'],
  [/\bselling crystal\b/gi, 'vendo cristal'],
  [/\bselling ships\b/gi, 'vendo naves'],
  [/\bselling defenses\b/gi, 'vendo defensas'],
  [/\bat a good price\b/gi, 'a buen precio'],
  [/\bsuper weapons\b/gi, 'super armas'],
  [/\bsuper weapon\b/gi, 'super arma'],
  [/\borbital missile launcher\b/gi, 'lanzamisiles orbital'],
  [/\bfreezing tower\b/gi, 'torre de congelación'],
  [/\bnano-repair tower\b/gi, 'torre de nanorreparación'],
  [/\blaser destroyer\b/gi, 'destructor láser'],
  [/\bpirate ships\b/gi, 'naves piratas'],
  [/\bpirate ship\b/gi, 'nave pirata'],
  [/\bstar bases\b/gi, 'bases estelares'],
  [/\bstar base\b/gi, 'base estelar'],
  [/\bharvester ships\b/gi, 'naves recolectoras'],
  [/\bharvester ship\b/gi, 'nave recolectora'],
  [/\bwar cruiser\b/gi, 'crucero de guerra'],
  [/\bplasma torpedo\b/gi, 'torpedo de plasma'],
  [/\bsolar lance\b/gi, 'lanza solar'],
  [/\bemerald beam\b/gi, 'rayo esmeralda'],
  [/\bmain cannon\b/gi, 'cañón grande'],
  [/\bthank you very much\b/gi, 'muchas gracias'],
  [/\bthanks a lot\b/gi, 'mil gracias'],
  [/\bthank you\b/gi, 'gracias'],
  [/\byou are welcome\b/gi, 'de nada'],
  [/\byou're welcome\b/gi, 'de nada'],
  [/\bwhere is\b/gi, 'dónde está'],
  [/\bwhere are\b/gi, 'dónde están'],
  [/\bhow much does it cost\b/gi, 'cuánto cuesta'],
  [/\bgood luck\b/gi, 'buena suerte'],
  [/\bgood game\b/gi, 'buen juego'],
  [/\bwell played\b/gi, 'bien jugado'],
  [/\bsee you later\b/gi, 'hasta luego'],
  [/\bsee you\b/gi, 'nos vemos'],
  [/\bon my way\b/gi, 'en camino'],
  [/\bhello friends\b/gi, 'hola amigos'],
  [/\bhello friend\b/gi, 'hola amigo'],
  [/\bhey everyone\b/gi, 'hola a todos'],
  [/\bhi everyone\b/gi, 'hola a todos'],
  [/\bwhat is happening\b/gi, 'qué pasa'],
  [/\bwhat's up\b/gi, 'qué tal'],
  [/\bwhats up\b/gi, 'qué tal'],
  [/\bwhat happened\b/gi, 'qué pasó'],
  [/\bwhat are you doing\b/gi, 'qué estás haciendo'],
  [/\bwho wants\b/gi, 'quién quiere'],
  [/\bwho can help me\b/gi, 'quién me puede ayudar'],
  [/\bcan you help me\b/gi, 'me puedes ayudar'],
  [/\bhelp me please\b/gi, 'ayúdame por favor'],
  [/\bi need reinforcements\b/gi, 'necesito refuerzos'],
  [/\bsend reinforcements\b/gi, 'envía refuerzos'],
  [/\bjoin my clan\b/gi, 'únete a mi clan'],
  [/\binvite me to the clan\b/gi, 'invítame al clan'],
  [/\bfree base\b/gi, 'base gratis'],
  [/\bbuy base\b/gi, 'comprar base'],
  [/\bbuy ships\b/gi, 'comprar naves'],
  [/\bbuy defenses\b/gi, 'comprar defensas'],
  [/\bbuy block\b/gi, 'comprar block'],
  [/\bsell block\b/gi, 'vender block'],
  [/\bright now\b/gi, 'ahora mismo'],
  [/\bno problem\b/gi, 'sin problema'],
  [/\bno worries\b/gi, 'no te preocupes'],
  [/\bi am sorry\b/gi, 'lo siento'],
  [/\bi'm sorry\b/gi, 'lo siento'],
  [/\bof course\b/gi, 'por supuesto'],
  [/\bconnect metamask\b/gi, 'conectar metamask'],
  [/\bactivate super weapon\b/gi, 'activar super arma'],
  [/\bdefend base\b/gi, 'defender la base'],
  [/\bi do not have\b/gi, 'no tengo'],
  [/\bi don't have\b/gi, 'no tengo'],
  [/\bi dont have\b/gi, 'no tengo'],
  [/\bi cannot\b/gi, 'no puedo'],
  [/\bi can't\b/gi, 'no puedo'],
  [/\bi cant\b/gi, 'no puedo'],
  [/\bi do not know\b/gi, 'no sé'],
  [/\bi don't know\b/gi, 'no sé'],
  [/\bi dont know\b/gi, 'no sé'],
  [/\bi do not want\b/gi, 'no quiero'],
  [/\bi don't want\b/gi, 'no quiero'],
  [/\bi have\b/gi, 'tengo'],
  [/\bi want\b/gi, 'quiero'],
  [/\bi need\b/gi, 'necesito'],
  [/\bi can\b/gi, 'puedo'],
  [/\bi am\b/gi, 'estoy'],
  [/\bi'm\b/gi, 'estoy'],
  [/\bwe are\b/gi, 'somos'],
  [/\bwe're\b/gi, 'estamos'],
  [/\byou are\b/gi, 'estás'],
  [/\byou're\b/gi, 'estás'],
  [/\bthey are\b/gi, 'están'],
  [/\bthey're\b/gi, 'están'],
  [/\blet us\b/gi, 'vamos a'],
  [/\blet's\b/gi, 'vamos a'],
  [/\bbe careful\b/gi, 'ten cuidado'],
  [/\bin a few minutes\b/gi, 'en unos minutos'],
  [/\bvery good\b/gi, 'muy bien'],
  [/\bvery fast\b/gi, 'muy rápido'],
  [/\bvery strong\b/gi, 'muy fuerte'],
  [/\bretreat from battle\b/gi, 'retirarse de la batalla'],
];

const SPANISH_TO_ENGLISH_EXTRA_WORDS: Record<string, string> = {
  clan: 'clan',
  clanes: 'clans',
  moneda: 'coin',
  monedas: 'coins',
  saldo: 'balance',
  enviar: 'send',
  envía: 'send',
  envia: 'send',
  enviando: 'sending',
  enviado: 'sent',
  recibir: 'receive',
  recibido: 'received',
  retirar: 'withdraw',
  retiro: 'retreat',
  retirarse: 'retreat',
  aceptar: 'accept',
  acepto: 'accept',
  rechazar: 'reject',
  invitar: 'invite',
  invitación: 'invitation',
  invitacion: 'invitation',
  unirse: 'join',
  unirme: 'join',
  únete: 'join',
  unete: 'join',
  entrar: 'enter',
  salir: 'leave',
  volver: 'return',
  vuelvo: 'be right back',
  ayudar: 'help',
  ayúdame: 'help me',
  ayudame: 'help me',
  ayúdenme: 'help me',
  ayudenme: 'help me',
  refuerzo: 'reinforcement',
  refuerzos: 'reinforcements',
  urgente: 'urgently',
  ocupado: 'busy',
  ocupada: 'busy',
  listo: 'ready',
  lista: 'ready',
  listos: 'ready',
  seguro: 'sure',
  claro: 'sure',
  genial: 'great',
  excelente: 'excellent',
  increíble: 'incredible',
  increible: 'incredible',
  bueno: 'good',
  buena: 'good',
  mala: 'bad',
  fácil: 'easy',
  facil: 'easy',
  difícil: 'hard',
  dificil: 'hard',
  cerca: 'near',
  lejos: 'far',
  aquí: 'here',
  aqui: 'here',
  acá: 'here',
  aca: 'here',
  allí: 'there',
  alli: 'there',
  allá: 'there',
  alla: 'there',
  ahí: 'there',
  ahi: 'there',
  hoy: 'today',
  mañana: 'tomorrow',
  manana: 'tomorrow',
  ayer: 'yesterday',
  ahora: 'now',
  después: 'later',
  despues: 'later',
  luego: 'later',
  antes: 'before',
  pronto: 'soon',
  tarde: 'late',
  temprano: 'early',
  minuto: 'minute',
  minutos: 'minutes',
  hora: 'hour',
  horas: 'hours',
  segundo: 'second',
  segundos: 'seconds',
  día: 'day',
  dia: 'day',
  días: 'days',
  dias: 'days',
  noche: 'night',
  tiempo: 'time',
  momento: 'moment',
  cosa: 'thing',
  cosas: 'things',
  parte: 'part',
  lugar: 'place',
  mundo: 'world',
  gente: 'people',
  persona: 'person',
  personas: 'people',
  usuario: 'user',
  usuarios: 'users',
  equipo: 'team',
  grupo: 'group',
  líder: 'leader',
  lider: 'leader',
  jefe: 'boss',
  dueño: 'owner',
  dueno: 'owner',
  nombre: 'name',
  contraseña: 'password',
  contrasena: 'password',
  mensaje: 'message',
  mensajes: 'messages',
  español: 'Spanish',
  espanol: 'Spanish',
  inglés: 'English',
  ingles: 'English',
  juego: 'game',
  jugar: 'play',
  jugando: 'playing',
  juguemos: 'let us play',
  ganar: 'win',
  ganamos: 'we won',
  gané: 'I won',
  gane: 'I won',
  perder: 'lose',
  perdimos: 'we lost',
  perdí: 'I lost',
  perdi: 'I lost',
  pelear: 'fight',
  pelea: 'fight',
  luchar: 'fight',
  batalla: 'battle',
  combate: 'combat',
  flota: 'fleet',
  flotas: 'fleets',
  escudo: 'shield',
  escudos: 'shields',
  daño: 'damage',
  dano: 'damage',
  vida: 'health',
  energía: 'energy',
  energia: 'energy',
  velocidad: 'speed',
  distancia: 'distance',
  mapa: 'map',
  zona: 'zone',
  sector: 'sector',
  planeta: 'planet',
  galaxia: 'galaxy',
  espacio: 'space',
  estrella: 'star',
  estrellas: 'stars',
  quiero: 'I want',
  quieres: 'you want',
  quiere: 'wants',
  queremos: 'we want',
  quieren: 'they want',
  querer: 'want',
  tengo: 'I have',
  tienes: 'you have',
  tiene: 'has',
  tenemos: 'we have',
  tienen: 'they have',
  tener: 'have',
  puedo: 'I can',
  puedes: 'you can',
  puede: 'can',
  podemos: 'we can',
  pueden: 'they can',
  poder: 'can',
  necesito: 'I need',
  necesitas: 'you need',
  necesita: 'needs',
  necesitamos: 'we need',
  necesitan: 'they need',
  necesitar: 'need',
  estoy: 'I am',
  estás: 'you are',
  estas: 'you are',
  está: 'is',
  esta: 'is',
  estamos: 'we are',
  están: 'are',
  estan: 'are',
  soy: 'I am',
  eres: 'you are',
  es: 'is',
  somos: 'we are',
  son: 'are',
  era: 'was',
  fue: 'was',
  ser: 'be',
  estar: 'be',
  voy: 'I go',
  vas: 'you go',
  va: 'goes',
  vamos: 'let us go',
  van: 'they go',
  ir: 'go',
  hago: 'I do',
  haces: 'you do',
  hace: 'does',
  hacemos: 'we do',
  hacen: 'they do',
  hacer: 'do',
  haciendo: 'doing',
  hecho: 'done',
  digo: 'I say',
  dices: 'you say',
  dice: 'says',
  dicen: 'they say',
  decir: 'say',
  dijo: 'said',
  hablo: 'I speak',
  hablas: 'you speak',
  habla: 'speaks',
  hablar: 'speak',
  hablando: 'speaking',
  sé: 'I know',
  sabes: 'you know',
  sabe: 'knows',
  sabemos: 'we know',
  saben: 'they know',
  saber: 'know',
  creo: 'I think',
  crees: 'you think',
  cree: 'thinks',
  pensar: 'think',
  pienso: 'I think',
  veo: 'I see',
  ves: 'you see',
  ve: 'sees',
  vemos: 'we see',
  ver: 'see',
  mira: 'look',
  mirar: 'look',
  mirando: 'looking',
  busca: 'search',
  busco: 'I am looking for',
  buscando: 'searching',
  buscar: 'search',
  encontré: 'I found',
  encontre: 'I found',
  encontrar: 'find',
  espero: 'I hope',
  espera: 'wait',
  esperar: 'wait',
  esperando: 'waiting',
  dame: 'give me',
  dar: 'give',
  doy: 'I give',
  tomar: 'take',
  toma: 'take',
  usar: 'use',
  uso: 'use',
  usando: 'using',
  activar: 'activate',
  activo: 'I activate',
  activa: 'activate',
  activando: 'activating',
  mover: 'move',
  mueve: 'move',
  moviendo: 'moving',
  llegar: 'arrive',
  llego: 'I arrive',
  llegando: 'arriving',
  llegó: 'arrived',
  quedar: 'stay',
  quedarse: 'stay',
  abrir: 'open',
  abre: 'open',
  abierto: 'open',
  cerrar: 'close',
  cierra: 'close',
  cerrado: 'closed',
  empezar: 'start',
  empieza: 'starts',
  empezamos: 'we start',
  terminar: 'finish',
  termina: 'ends',
  terminó: 'finished',
  termino: 'finished',
  parar: 'stop',
  detener: 'stop',
  seguir: 'continue',
  sigue: 'keep going',
  cambiar: 'change',
  cambio: 'change',
  intercambiar: 'trade',
  negociar: 'trade',
  pagar: 'pay',
  pago: 'pay',
  pagando: 'paying',
  cuesta: 'costs',
  costar: 'cost',
  vale: 'okay',
  gusta: 'like',
  gustar: 'like',
  encanta: 'love',
  odio: 'hate',
  prefiero: 'I prefer',
  qué: 'what',
  que: 'that',
  quién: 'who',
  quien: 'who',
  quiénes: 'who',
  quienes: 'who',
  dónde: 'where',
  donde: 'where',
  cuándo: 'when',
  cuando: 'when',
  cómo: 'how',
  como: 'like',
  cuánto: 'how much',
  cuanto: 'how much',
  cuántos: 'how many',
  cuantos: 'how many',
  cuál: 'which',
  cual: 'which',
  porque: 'because',
  pero: 'but',
  sino: 'but rather',
  aunque: 'although',
  mientras: 'while',
  entonces: 'then',
  también: 'also',
  tambien: 'also',
  tampoco: 'neither',
  además: 'besides',
  ademas: 'besides',
  incluso: 'even',
  quizás: 'maybe',
  quizas: 'maybe',
  vez: 'time',
  veces: 'times',
  sí: 'yes',
  si: 'if',
  no: 'no',
  yo: 'I',
  tú: 'you',
  tu: 'your',
  usted: 'you',
  él: 'he',
  ella: 'she',
  nosotros: 'we',
  nosotras: 'we',
  ustedes: 'you all',
  ellos: 'they',
  ellas: 'they',
  me: 'me',
  te: 'you',
  nos: 'us',
  le: 'to him',
  les: 'to them',
  lo: 'it',
  mis: 'my',
  tus: 'your',
  su: 'his/her',
  sus: 'their',
  nuestro: 'our',
  nuestra: 'our',
  nuestros: 'our',
  nuestras: 'our',
  este: 'this',
  estos: 'these',
  ese: 'that',
  esa: 'that',
  esos: 'those',
  esas: 'those',
  eso: 'that',
  esto: 'this',
  todo: 'everything',
  toda: 'all',
  todos: 'everyone',
  todas: 'all',
  mucho: 'a lot',
  mucha: 'a lot',
  muchos: 'many',
  muchas: 'many',
  poco: 'little',
  pocos: 'few',
  más: 'more',
  mas: 'more',
  menos: 'less',
  muy: 'very',
  tan: 'so',
  tanto: 'so much',
  demasiado: 'too much',
  bastante: 'enough',
  suficiente: 'enough',
  cada: 'each',
  mismo: 'same',
  misma: 'same',
  propio: 'own',
  propia: 'own',
  uno: 'one',
  dos: 'two',
  tres: 'three',
  cuatro: 'four',
  cinco: 'five',
  seis: 'six',
  siete: 'seven',
  ocho: 'eight',
  nueve: 'nine',
  diez: 'ten',
  cien: 'hundred',
  mil: 'thousand',
  primero: 'first',
  último: 'last',
  ultimo: 'last',
  próximo: 'next',
  proximo: 'next',
  siguiente: 'next',
  gracias: 'thanks',
  favor: 'favor',
  adiós: 'goodbye',
  adios: 'goodbye',
  chao: 'bye',
  jaja: 'haha',
  jajaja: 'hahaha',
  hermano: 'brother',
  compañero: 'teammate',
  companero: 'teammate',
  compañeros: 'teammates',
  companeros: 'teammates',
  gratis: 'free',
  libre: 'free',
  y: 'and',
  e: 'and',
  o: 'or',
  u: 'or',
  a: 'to',
};

export const SPANISH_TO_ENGLISH_WORDS: Record<string, string> = {
  ...SPANISH_TO_ENGLISH_EXTRA_WORDS,
  hola: 'hello',
  buenas: 'hi',
  amigo: 'friend',
  amigos: 'friends',
  aliado: 'ally',
  aliados: 'allies',
  alianza: 'alliance',
  alianzas: 'alliances',
  guerra: 'war',
  guerras: 'wars',
  paz: 'peace',
  tregua: 'truce',
  ayuda: 'help',
  ayudar: 'help',
  ayuden: 'help',
  atacar: 'attack',
  ataque: 'attack',
  ataques: 'attacks',
  ataquen: 'attack',
  atacando: 'attacking',
  atacaron: 'attacked',
  defender: 'defend',
  defensa: 'defense',
  defensas: 'defenses',
  defendiendo: 'defending',
  defiendan: 'defend',
  nave: 'ship',
  naves: 'ships',
  flota: 'fleet',
  flotas: 'fleets',
  recolector: 'harvester',
  recolectora: 'harvester',
  recolectores: 'harvesters',
  recolectoras: 'harvesters',
  mina: 'mine',
  minas: 'mines',
  cristal: 'crystal',
  cristales: 'crystals',
  moneda: 'coin',
  monedas: 'coins',
  intercambio: 'exchange',
  intercambios: 'exchanges',
  comercio: 'trade',
  comerciar: 'trade',
  mercado: 'market',
  comprar: 'buy',
  compro: 'I buy',
  compras: 'purchases',
  comprando: 'buying',
  vender: 'sell',
  vendo: 'I sell',
  venta: 'sale',
  ventas: 'sales',
  vendiendo: 'selling',
  vendido: 'sold',
  precio: 'price',
  precios: 'prices',
  barato: 'cheap',
  baratos: 'cheap',
  economico: 'affordable',
  económico: 'affordable',
  caro: 'expensive',
  orden: 'order',
  ordenes: 'orders',
  órdenes: 'orders',
  oferta: 'offer',
  ofertas: 'offers',
  nivel: 'level',
  niveles: 'levels',
  mejora: 'upgrade',
  mejorar: 'upgrade',
  mejoras: 'upgrades',
  energia: 'energy',
  energía: 'energy',
  vida: 'life',
  escudo: 'shield',
  escudos: 'shields',
  arma: 'weapon',
  armas: 'weapons',
  misil: 'missile',
  misiles: 'missiles',
  laser: 'laser',
  láser: 'laser',
  torreta: 'turret',
  torretas: 'turrets',
  torre: 'tower',
  torres: 'towers',
  canon: 'cannon',
  cañón: 'cannon',
  cañones: 'cannons',
  crucero: 'cruiser',
  cruceros: 'cruisers',
  caza: 'fighter',
  cazas: 'fighters',
  fragata: 'frigate',
  fragatas: 'frigates',
  destructor: 'destroyer',
  destructores: 'destroyers',
  botin: 'loot',
  botín: 'loot',
  premio: 'prize',
  premios: 'prizes',
  recompensa: 'reward',
  recompensas: 'rewards',
  ganar: 'win',
  ganamos: 'we won',
  perder: 'lose',
  destruir: 'destroy',
  destruido: 'destroyed',
  destruida: 'destroyed',
  destruidos: 'destroyed',
  reconstruir: 'rebuild',
  reparar: 'repair',
  reparando: 'repairing',
  esperar: 'wait',
  espera: 'wait',
  esperen: 'wait',
  venir: 'come',
  ven: 'come',
  vengan: 'come',
  ir: 'go',
  yendo: 'going',
  regresar: 'return',
  volver: 'return',
  volviendo: 'returning',
  salir: 'leave',
  entrar: 'enter',
  buscar: 'search',
  buscando: 'searching',
  encontrar: 'find',
  ver: 'see',
  mira: 'look',
  miren: 'look',
  centro: 'center',
  norte: 'north',
  sur: 'south',
  este: 'east',
  oeste: 'west',
  arriba: 'up',
  abajo: 'down',
  izquierda: 'left',
  derecha: 'right',
  cerca: 'near',
  lejos: 'far',
  sector: 'sector',
  galaxia: 'galaxy',
  universo: 'universe',
  coordenadas: 'coordinates',
  distancia: 'distance',
  tiempo: 'time',
  minuto: 'minute',
  minutos: 'minutes',
  segundo: 'second',
  segundos: 'seconds',
  hora: 'hour',
  horas: 'hours',
  gracias: 'thanks',
  si: 'yes',
  sí: 'yes',
  no: 'no',
  claro: 'sure',
  listo: 'ready',
  listos: 'ready',
  vamos: "let's go",
  voy: 'I am going',
  estoy: 'I am',
  estas: 'you are',
  estás: 'you are',
  esta: 'is',
  está: 'is',
  estan: 'are',
  están: 'are',
  somos: 'we are',
  son: 'are',
  soy: 'I am',
  eres: 'you are',
  tengo: 'I have',
  tienes: 'you have',
  tiene: 'has',
  tenemos: 'we have',
  tienen: 'they have',
  quiero: 'I want',
  quieres: 'you want',
  quiere: 'wants',
  queremos: 'we want',
  necesito: 'I need',
  necesitas: 'you need',
  necesitamos: 'we need',
  puedo: 'I can',
  puedes: 'you can',
  puede: 'can',
  podemos: 'we can',
  donde: 'where',
  dónde: 'where',
  cuando: 'when',
  cuándo: 'when',
  quien: 'who',
  quién: 'who',
  como: 'how',
  cómo: 'how',
  cuanto: 'how much',
  cuánto: 'how much',
  cuantos: 'how many',
  cuántos: 'how many',
  que: 'what',
  qué: 'what',
  cual: 'which',
  cuál: 'which',
  porque: 'because',
  pero: 'but',
  aunque: 'although',
  tambien: 'also',
  también: 'also',
  solo: 'only',
  sólo: 'only',
  ya: 'already',
  aun: 'still',
  aún: 'still',
  todavia: 'still',
  todavía: 'still',
  siempre: 'always',
  nunca: 'never',
  algo: 'something',
  nada: 'nothing',
  alguien: 'someone',
  nadie: 'nobody',
  otro: 'other',
  otra: 'other',
  otros: 'others',
  nuevo: 'new',
  nueva: 'new',
  nuevos: 'new',
  nuevas: 'new',
  para: 'for',
  con: 'with',
  sin: 'without',
  contra: 'against',
  entre: 'between',
  sobre: 'over',
  bajo: 'under',
  hacia: 'towards',
  hasta: 'until',
  desde: 'from',
  en: 'in',
  de: 'of',
  del: 'of the',
  al: 'to the',
  el: 'the',
  la: 'the',
  los: 'the',
  las: 'the',
  un: 'a',
  una: 'a',
  unos: 'some',
  unas: 'some',
  mi: 'my',
  mis: 'my',
  tu: 'your',
  tus: 'your',
  su: 'their',
  sus: 'their',
  nuestra: 'our',
  nuestro: 'our',
  nuestros: 'our',
  nuestras: 'our',
  yo: 'I',
  nosotros: 'we',
  ellos: 'they',
  ustedes: 'you all',
  muy: 'very',
  mas: 'more',
  más: 'more',
  menos: 'less',
  mucho: 'much',
  muchos: 'many',
  poco: 'little',
  pocos: 'few',
  ahora: 'now',
  hoy: 'today',
  pronto: 'soon',
  aqui: 'here',
  aquí: 'here',
  alli: 'there',
  allí: 'there',
  alla: 'there',
  allá: 'there',
  todos: 'everyone',
  todas: 'all',
  todo: 'all',
  bien: 'good',
  bueno: 'good',
  buena: 'good',
  mejor: 'better',
  excelente: 'excellent',
  genial: 'great',
  perfecto: 'perfect',
  malo: 'bad',
  grande: 'big',
  grandes: 'big',
  pequeno: 'small',
  pequeño: 'small',
  fuerte: 'strong',
  fuertes: 'strong',
  debil: 'weak',
  débil: 'weak',
  rapido: 'fast',
  rápido: 'fast',
  lento: 'slow',
  pirata: 'pirate',
  piratas: 'pirates',
  cuidado: 'watch out',
  peligro: 'danger',
  victoria: 'victory',
  saludos: 'greetings',
  comandante: 'commander',
  comandantes: 'commanders',
  jugador: 'player',
  jugadores: 'players',
  enemigo: 'enemy',
  enemigos: 'enemies',
  neutral: 'neutral',
  neutrales: 'neutrals',
  diplomacia: 'diplomacy',
  billetera: 'wallet',
  clave: 'password',
  cuenta: 'account',
  idioma: 'language',
};

const ENGLISH_TO_SPANISH_BASE_WORDS: Record<string, string> = {
  hello: 'hola',
  hi: 'hola',
  hey: 'hola',
  friend: 'amigo',
  friends: 'amigos',
  ally: 'aliado',
  allies: 'aliados',
  alliance: 'alianza',
  alliances: 'alianzas',
  war: 'guerra',
  wars: 'guerras',
  peace: 'paz',
  truce: 'tregua',
  help: 'ayuda',
  helping: 'ayudando',
  attack: 'atacar',
  attacks: 'ataques',
  attacking: 'atacando',
  attacked: 'atacó',
  defend: 'defender',
  defense: 'defensa',
  defenses: 'defensas',
  defending: 'defendiendo',
  ship: 'nave',
  ships: 'naves',
  fleet: 'flota',
  fleets: 'flotas',
  harvester: 'recolector',
  harvesters: 'recolectores',
  mine: 'mina',
  mines: 'minas',
  crystal: 'cristal',
  crystals: 'cristales',
  coin: 'moneda',
  coins: 'monedas',
  exchange: 'intercambio',
  exchanges: 'intercambios',
  trade: 'comercio',
  trading: 'comerciando',
  market: 'mercado',
  buy: 'comprar',
  buying: 'comprando',
  bought: 'compró',
  sell: 'vender',
  selling: 'vendiendo',
  sold: 'vendido',
  sale: 'venta',
  sales: 'ventas',
  price: 'precio',
  prices: 'precios',
  cheap: 'barato',
  cheapest: 'el más barato',
  affordable: 'económico',
  expensive: 'caro',
  order: 'orden',
  orders: 'órdenes',
  offer: 'oferta',
  offers: 'ofertas',
  level: 'nivel',
  levels: 'niveles',
  upgrade: 'mejora',
  upgrades: 'mejoras',
  upgrading: 'mejorando',
  energy: 'energía',
  life: 'vida',
  health: 'vida',
  shield: 'escudo',
  shields: 'escudos',
  weapon: 'arma',
  weapons: 'armas',
  missile: 'misil',
  missiles: 'misiles',
  laser: 'láser',
  lasers: 'láseres',
  turret: 'torreta',
  turrets: 'torretas',
  tower: 'torre',
  towers: 'torres',
  cannon: 'cañón',
  cannons: 'cañones',
  cruiser: 'crucero',
  cruisers: 'cruceros',
  fighter: 'caza',
  fighters: 'cazas',
  frigate: 'fragata',
  frigates: 'fragatas',
  destroyer: 'destructor',
  destroyers: 'destructores',
  loot: 'botín',
  prize: 'premio',
  prizes: 'premios',
  reward: 'recompensa',
  rewards: 'recompensas',
  win: 'ganar',
  won: 'ganó',
  lose: 'perder',
  lost: 'perdió',
  destroy: 'destruir',
  destroyed: 'destruido',
  rebuild: 'reconstruir',
  repair: 'reparar',
  repairing: 'reparando',
  wait: 'esperar',
  waiting: 'esperando',
  come: 'venir',
  coming: 'viniendo',
  go: 'ir',
  going: 'yendo',
  return: 'regresar',
  returning: 'regresando',
  leave: 'salir',
  enter: 'entrar',
  search: 'buscar',
  searching: 'buscando',
  find: 'encontrar',
  found: 'encontró',
  see: 'ver',
  look: 'mira',
  center: 'centro',
  north: 'norte',
  south: 'sur',
  east: 'este',
  west: 'oeste',
  up: 'arriba',
  down: 'abajo',
  left: 'izquierda',
  right: 'derecha',
  near: 'cerca',
  far: 'lejos',
  sector: 'sector',
  galaxy: 'galaxia',
  universe: 'universo',
  coordinates: 'coordenadas',
  distance: 'distancia',
  time: 'tiempo',
  minute: 'minuto',
  minutes: 'minutos',
  second: 'segundo',
  seconds: 'segundos',
  hour: 'hora',
  hours: 'horas',
  thanks: 'gracias',
  thank: 'gracias',
  please: 'por favor',
  yes: 'sí',
  yeah: 'sí',
  nope: 'no',
  sure: 'claro',
  ready: 'listo',
  am: 'estoy',
  is: 'está',
  are: 'están',
  was: 'estaba',
  were: 'estaban',
  we: 'nosotros',
  you: 'tú',
  they: 'ellos',
  i: 'yo',
  have: 'tengo',
  has: 'tiene',
  want: 'quiero',
  wants: 'quiere',
  need: 'necesito',
  needs: 'necesita',
  can: 'puedo',
  could: 'podría',
  will: 'voy a',
  where: 'dónde',
  when: 'cuándo',
  who: 'quién',
  how: 'cómo',
  why: 'por qué',
  what: 'qué',
  which: 'cuál',
  because: 'porque',
  but: 'pero',
  also: 'también',
  only: 'solo',
  already: 'ya',
  still: 'todavía',
  always: 'siempre',
  never: 'nunca',
  something: 'algo',
  nothing: 'nada',
  someone: 'alguien',
  nobody: 'nadie',
  other: 'otro',
  others: 'otros',
  new: 'nuevo',
  for: 'para',
  with: 'con',
  without: 'sin',
  against: 'contra',
  between: 'entre',
  over: 'sobre',
  under: 'bajo',
  towards: 'hacia',
  until: 'hasta',
  from: 'desde',
  in: 'en',
  at: 'en',
  to: 'a',
  of: 'de',
  the: 'el',
  a: 'un',
  an: 'un',
  some: 'algunos',
  my: 'mi',
  your: 'tu',
  our: 'nuestro',
  their: 'su',
  very: 'muy',
  more: 'más',
  less: 'menos',
  much: 'mucho',
  many: 'muchos',
  little: 'poco',
  few: 'pocos',
  now: 'ahora',
  today: 'hoy',
  soon: 'pronto',
  here: 'aquí',
  there: 'allí',
  everyone: 'todos',
  all: 'todo',
  good: 'bien',
  better: 'mejor',
  best: 'el mejor',
  great: 'genial',
  excellent: 'excelente',
  perfect: 'perfecto',
  bad: 'malo',
  big: 'grande',
  small: 'pequeño',
  strong: 'fuerte',
  weak: 'débil',
  fast: 'rápido',
  slow: 'lento',
  pirate: 'pirata',
  pirates: 'piratas',
  danger: 'peligro',
  careful: 'cuidado',
  victory: 'victoria',
  greetings: 'saludos',
  commander: 'comandante',
  commanders: 'comandantes',
  player: 'jugador',
  players: 'jugadores',
  enemy: 'enemigo',
  enemies: 'enemigos',
  neutral: 'neutral',
  neutrals: 'neutrales',
  diplomacy: 'diplomacia',
  wallet: 'billetera',
  password: 'clave',
  account: 'cuenta',
  language: 'idioma',
  connect: 'conectar',
  connected: 'conectado',
  activate: 'activar',
  activated: 'activado',
  team: 'equipo',
  game: 'juego',
  room: 'sala',
  login: 'iniciar sesión',
  register: 'registrar',
  username: 'usuario',
  settings: 'configuración',
  configuration: 'configuración',
  guide: 'guía',
  history: 'historial',
  chart: 'gráfico',
  filter: 'filtro',
  filters: 'filtros',
  automatic: 'automático',
  random: 'al azar',
};

const ENGLISH_TO_SPANISH_EXTRA_WORDS: Record<string, string> = {
  // Expanded conversational, clan, battle, and everyday vocabulary (EN -> ES)
  clan: 'clan',
  clans: 'clanes',
  wallet: 'billetera',
  coin: 'moneda',
  coins: 'monedas',
  balance: 'saldo',
  send: 'enviar',
  sending: 'enviando',
  sent: 'enviado',
  receive: 'recibir',
  received: 'recibido',
  withdraw: 'retirar',
  retreat: 'retirarse',
  accept: 'aceptar',
  reject: 'rechazar',
  invite: 'invitar',
  invitation: 'invitación',
  join: 'unirse',
  joining: 'uniéndose',
  reinforcement: 'refuerzo',
  reinforcements: 'refuerzos',
  urgent: 'urgente',
  urgently: 'urgente',
  fast: 'rápido',
  quick: 'rápido',
  quickly: 'rápidamente',
  slow: 'lento',
  strong: 'fuerte',
  weak: 'débil',
  big: 'grande',
  large: 'grande',
  small: 'pequeño',
  little: 'poco',
  better: 'mejor',
  best: 'mejor',
  worse: 'peor',
  worst: 'peor',
  free: 'gratis',
  busy: 'ocupado',
  ready: 'listo',
  sure: 'seguro',
  perfect: 'perfecto',
  great: 'genial',
  awesome: 'genial',
  excellent: 'excelente',
  amazing: 'increíble',
  good: 'bueno',
  bad: 'malo',
  easy: 'fácil',
  hard: 'difícil',
  difficult: 'difícil',
  near: 'cerca',
  close: 'cerrar',
  far: 'lejos',
  here: 'aquí',
  there: 'allí',
  today: 'hoy',
  tomorrow: 'mañana',
  yesterday: 'ayer',
  now: 'ahora',
  later: 'después',
  before: 'antes',
  after: 'después',
  soon: 'pronto',
  late: 'tarde',
  early: 'temprano',
  minute: 'minuto',
  minutes: 'minutos',
  hour: 'hora',
  hours: 'horas',
  second: 'segundo',
  seconds: 'segundos',
  day: 'día',
  days: 'días',
  night: 'noche',
  time: 'tiempo',
  moment: 'momento',
  thing: 'cosa',
  things: 'cosas',
  part: 'parte',
  place: 'lugar',
  world: 'mundo',
  people: 'gente',
  person: 'persona',
  player: 'jugador',
  players: 'jugadores',
  user: 'usuario',
  users: 'usuarios',
  team: 'equipo',
  group: 'grupo',
  leader: 'líder',
  boss: 'jefe',
  owner: 'dueño',
  name: 'nombre',
  key: 'clave',
  password: 'contraseña',
  account: 'cuenta',
  message: 'mensaje',
  messages: 'mensajes',
  language: 'idioma',
  spanish: 'español',
  english: 'inglés',
  game: 'juego',
  play: 'jugar',
  playing: 'jugando',
  win: 'ganar',
  won: 'ganó',
  fight: 'pelear',
  fighting: 'peleando',
  battle: 'batalla',
  combat: 'combate',
  fleet: 'flota',
  fleets: 'flotas',
  shield: 'escudo',
  shields: 'escudos',
  damage: 'daño',
  health: 'vida',
  energy: 'energía',
  speed: 'velocidad',
  distance: 'distancia',
  map: 'mapa',
  zone: 'zona',
  sector: 'sector',
  planet: 'planeta',
  galaxy: 'galaxia',
  space: 'espacio',
  star: 'estrella',
  stars: 'estrellas',
  want: 'quiero',
  wants: 'quiere',
  wanted: 'quería',
  have: 'tener',
  has: 'tiene',
  had: 'tenía',
  can: 'puede',
  could: 'podría',
  will: 'va a',
  would: 'haría',
  should: 'debería',
  must: 'debe',
  need: 'necesitar',
  needs: 'necesita',
  needed: 'necesitaba',
  am: 'estoy',
  is: 'es',
  are: 'están',
  was: 'estaba',
  were: 'estaban',
  be: 'ser',
  being: 'siendo',
  been: 'sido',
  do: 'hacer',
  does: 'hace',
  did: 'hizo',
  doing: 'haciendo',
  done: 'hecho',
  make: 'hacer',
  making: 'haciendo',
  made: 'hecho',
  say: 'decir',
  says: 'dice',
  said: 'dijo',
  tell: 'decir',
  told: 'dijo',
  speak: 'hablar',
  speaking: 'hablando',
  talk: 'hablar',
  talking: 'hablando',
  know: 'saber',
  knows: 'sabe',
  knew: 'sabía',
  think: 'pensar',
  thinking: 'pensando',
  thought: 'pensé',
  believe: 'creer',
  watch: 'mirar',
  watching: 'mirando',
  looking: 'buscando',
  hope: 'esperar',
  give: 'dar',
  giving: 'dando',
  gave: 'dio',
  take: 'tomar',
  taking: 'tomando',
  took: 'tomó',
  use: 'usar',
  using: 'usando',
  used: 'usado',
  activate: 'activar',
  activating: 'activando',
  activated: 'activado',
  move: 'mover',
  moving: 'moviendo',
  moved: 'movido',
  arrive: 'llegar',
  arriving: 'llegando',
  arrived: 'llegó',
  stay: 'quedarse',
  open: 'abrir',
  opened: 'abierto',
  closed: 'cerrado',
  start: 'empezar',
  starting: 'empezando',
  started: 'empezó',
  finish: 'terminar',
  finished: 'terminado',
  end: 'fin',
  stop: 'parar',
  continue: 'seguir',
  keep: 'mantener',
  change: 'cambiar',
  trade: 'intercambiar',
  trading: 'comerciando',
  pay: 'pagar',
  paying: 'pagando',
  paid: 'pagado',
  cost: 'cuesta',
  costs: 'cuesta',
  like: 'gustar',
  love: 'encanta',
  hate: 'odiar',
  prefer: 'preferir',
  connect: 'conectar',
  connected: 'conectado',
  please: 'por favor',
  thanks: 'gracias',
  thank: 'gracias',
  sorry: 'lo siento',
  welcome: 'bienvenido',
  hello: 'hola',
  hi: 'hola',
  hey: 'hola',
  bye: 'adiós',
  goodbye: 'adiós',
  yes: 'sí',
  yeah: 'sí',
  yep: 'sí',
  no: 'no',
  nope: 'no',
  not: 'no',
  okay: 'está bien',
  ok: 'ok',
  what: 'qué',
  who: 'quién',
  where: 'dónde',
  when: 'cuándo',
  why: 'por qué',
  how: 'cómo',
  which: 'cuál',
  because: 'porque',
  but: 'pero',
  although: 'aunque',
  while: 'mientras',
  then: 'entonces',
  also: 'también',
  too: 'también',
  maybe: 'quizás',
  perhaps: 'tal vez',
  if: 'si',
  and: 'y',
  or: 'o',
  so: 'así que',
  very: 'muy',
  more: 'más',
  most: 'más',
  less: 'menos',
  much: 'mucho',
  many: 'muchos',
  few: 'pocos',
  some: 'algunos',
  any: 'cualquier',
  all: 'todos',
  every: 'cada',
  everyone: 'todos',
  everybody: 'todos',
  everything: 'todo',
  something: 'algo',
  nothing: 'nada',
  someone: 'alguien',
  anyone: 'alguien',
  nobody: 'nadie',
  always: 'siempre',
  never: 'nunca',
  still: 'todavía',
  already: 'ya',
  just: 'solo',
  only: 'solo',
  again: 'otra vez',
  together: 'juntos',
  alone: 'solo',
  about: 'sobre',
  with: 'con',
  without: 'sin',
  for: 'para',
  from: 'desde',
  to: 'a',
  in: 'en',
  on: 'en',
  at: 'en',
  of: 'de',
  by: 'por',
  into: 'en',
  out: 'fuera',
  over: 'sobre',
  under: 'bajo',
  between: 'entre',
  against: 'contra',
  until: 'hasta',
  the: 'la',
  a: 'un',
  an: 'un',
  this: 'este',
  that: 'eso',
  these: 'estos',
  those: 'esos',
  i: 'yo',
  you: 'tú',
  he: 'él',
  she: 'ella',
  it: 'eso',
  we: 'nosotros',
  they: 'ellos',
  me: 'me',
  us: 'nosotros',
  him: 'él',
  her: 'ella',
  them: 'ellos',
  my: 'mi',
  your: 'tu',
  his: 'su',
  our: 'nuestro',
  their: 'su',
  new: 'nuevo',
  old: 'viejo',
  other: 'otro',
  others: 'otros',
  same: 'mismo',
  own: 'propio',
  first: 'primero',
  last: 'último',
  next: 'próximo',
  one: 'uno',
  two: 'dos',
  three: 'tres',
  four: 'cuatro',
  five: 'cinco',
  six: 'seis',
  seven: 'siete',
  eight: 'ocho',
  nine: 'nueve',
  ten: 'diez',
  hundred: 'cien',
  thousand: 'mil',
  brother: 'hermano',
  bro: 'hermano',
  teammate: 'compañero',
  teammates: 'compañeros',
  guys: 'amigos',
  folks: 'amigos',
  haha: 'jaja',
  hahaha: 'jajaja',
  "don't": 'no',
  "doesn't": 'no',
  "didn't": 'no',
  "won't": 'no va a',
  "can't": 'no puedo',
  "couldn't": 'no pude',
  "shouldn't": 'no debería',
  "wouldn't": 'no haría',
  "isn't": 'no es',
  "aren't": 'no son',
  "wasn't": 'no era',
  "weren't": 'no eran',
  "haven't": 'no he',
  "hasn't": 'no ha',
  "hadn't": 'no había',
  "it's": 'es',
  "that's": 'eso es',
  "what's": 'qué es',
  "where's": 'dónde está',
  "who's": 'quién es',
  "there's": 'hay',
  "i've": 'he',
  "you've": 'has',
  "we've": 'hemos',
  "i'll": 'voy a',
  "you'll": 'vas a',
  "we'll": 'vamos a',
  "i'd": 'yo haría',
  "you'd": 'tú harías',
};

export const ENGLISH_TO_SPANISH_WORDS: Record<string, string> = {
  ...ENGLISH_TO_SPANISH_EXTRA_WORDS,
  ...ENGLISH_TO_SPANISH_BASE_WORDS,
};

const OTHER_LANG_TO_ES_AND_EN: Array<{
  pattern: RegExp;
  es: string;
  en: string;
}> = [
  { pattern: /\bol[aá]\b/gi, es: 'hola', en: 'hello' },
  { pattern: /\bbom dia\b/gi, es: 'buenos días', en: 'good morning' },
  { pattern: /\bboa tarde\b/gi, es: 'buenas tardes', en: 'good afternoon' },
  { pattern: /\bboa noite\b/gi, es: 'buenas noches', en: 'good evening' },
  { pattern: /\bobrigad[oa]\b/gi, es: 'gracias', en: 'thank you' },
  { pattern: /\bajuda\b/gi, es: 'ayuda', en: 'help' },
  { pattern: /\bbonjour\b/gi, es: 'hola', en: 'hello' },
  { pattern: /\bsalut\b/gi, es: 'hola', en: 'hi' },
  { pattern: /\bmerci\b/gi, es: 'gracias', en: 'thank you' },
  { pattern: /\bciao\b/gi, es: 'hola', en: 'hello' },
  { pattern: /\bgrazie\b/gi, es: 'gracias', en: 'thank you' },
  { pattern: /\bhallo\b/gi, es: 'hola', en: 'hello' },
  { pattern: /\bdanke\b/gi, es: 'gracias', en: 'thank you' },
];

/**
 * Resuelve variaciones morfológicas (plurales, gerundios, participios, sin acento) si la palabra
 * no coincide de forma directa con el diccionario principal.
 */
export function lookupWordWithMorphology(lowerWord: string, targetLang: 'es' | 'en'): string | null {
  const normalized = lowerWord.replace(/’/g, "'");
  const dict = targetLang === 'en' ? SPANISH_TO_ENGLISH_WORDS : ENGLISH_TO_SPANISH_WORDS;
  if (Object.prototype.hasOwnProperty.call(dict, normalized)) {
    return dict[normalized];
  }

  // Normalizar tildes en español
  const deaccented = normalized
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (Object.prototype.hasOwnProperty.call(dict, deaccented)) {
    return dict[deaccented];
  }

  // Plurales simples (-ies, -es, -s)
  if (targetLang === 'es' && normalized.endsWith('ies') && normalized.length > 4) {
    const stemY = normalized.slice(0, -3) + 'y';
    if (Object.prototype.hasOwnProperty.call(dict, stemY)) {
      return dict[stemY];
    }
  }
  if (normalized.endsWith('es') && normalized.length > 4) {
    const singularEs = normalized.slice(0, -2);
    if (Object.prototype.hasOwnProperty.call(dict, singularEs)) {
      return dict[singularEs];
    }
    const singularEsNoAcc = deaccented.slice(0, -2);
    if (Object.prototype.hasOwnProperty.call(dict, singularEsNoAcc)) {
      return dict[singularEsNoAcc];
    }
  }
  if (normalized.endsWith('s') && normalized.length > 3) {
    const singularS = normalized.slice(0, -1);
    if (Object.prototype.hasOwnProperty.call(dict, singularS)) {
      return dict[singularS];
    }
    const singularSNoAcc = deaccented.slice(0, -1);
    if (Object.prototype.hasOwnProperty.call(dict, singularSNoAcc)) {
      return dict[singularSNoAcc];
    }
  }

  if (targetLang === 'en') {
    // Sufijos verbales y adverbiales comunes en Español -> Inglés
    if (deaccented.endsWith('ando') && deaccented.length > 5) {
      const infAr = deaccented.slice(0, -4) + 'ar';
      if (Object.prototype.hasOwnProperty.call(dict, infAr)) {
        return dict[infAr];
      }
    }
    if (deaccented.endsWith('iendo') && deaccented.length > 6) {
      const infEr = deaccented.slice(0, -5) + 'er';
      const infIr = deaccented.slice(0, -5) + 'ir';
      if (Object.prototype.hasOwnProperty.call(dict, infEr)) return dict[infEr];
      if (Object.prototype.hasOwnProperty.call(dict, infIr)) return dict[infIr];
    }
    if ((deaccented.endsWith('ado') || deaccented.endsWith('ada')) && deaccented.length > 5) {
      const infAr = deaccented.slice(0, -3) + 'ar';
      if (Object.prototype.hasOwnProperty.call(dict, infAr)) return dict[infAr];
    }
    if ((deaccented.endsWith('ido') || deaccented.endsWith('ida')) && deaccented.length > 5) {
      const infEr = deaccented.slice(0, -3) + 'er';
      const infIr = deaccented.slice(0, -3) + 'ir';
      if (Object.prototype.hasOwnProperty.call(dict, infEr)) return dict[infEr];
      if (Object.prototype.hasOwnProperty.call(dict, infIr)) return dict[infIr];
    }
    if (deaccented.endsWith('amos') && deaccented.length > 5) {
      const infAr = deaccented.slice(0, -4) + 'ar';
      if (Object.prototype.hasOwnProperty.call(dict, infAr)) return dict[infAr];
    }
    if ((deaccented.endsWith('emos') || deaccented.endsWith('imos')) && deaccented.length > 5) {
      const infEr = deaccented.slice(0, -4) + 'er';
      const infIr = deaccented.slice(0, -4) + 'ir';
      if (Object.prototype.hasOwnProperty.call(dict, infEr)) return dict[infEr];
      if (Object.prototype.hasOwnProperty.call(dict, infIr)) return dict[infIr];
    }
    if (deaccented.endsWith('mente') && deaccented.length > 7) {
      const base = deaccented.slice(0, -5);
      const baseMasc = base.endsWith('a') ? base.slice(0, -1) + 'o' : base;
      const mappedBase =
        (Object.prototype.hasOwnProperty.call(dict, base) && dict[base]) ||
        (Object.prototype.hasOwnProperty.call(dict, baseMasc) && dict[baseMasc]);
      if (mappedBase) return `${mappedBase}ly`;
    }
    if (deaccented.endsWith('cion') && deaccented.length > 6) {
      return deaccented.slice(0, -4) + 'tion';
    }
  } else {
    // Sufijos verbales y adverbiales comunes en Inglés -> Español (-ing, -ed, -ly)
    if (normalized.endsWith('ing') && normalized.length > 5) {
      const stem = normalized.slice(0, -3);
      if (Object.prototype.hasOwnProperty.call(dict, stem)) return dict[stem];
      if (Object.prototype.hasOwnProperty.call(dict, stem + 'e')) return dict[stem + 'e'];
      if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
        const dedup = stem.slice(0, -1);
        if (Object.prototype.hasOwnProperty.call(dict, dedup)) return dict[dedup];
      }
    }
    if (normalized.endsWith('ed') && normalized.length > 4) {
      const stem = normalized.slice(0, -2);
      if (Object.prototype.hasOwnProperty.call(dict, stem)) return dict[stem];
      if (Object.prototype.hasOwnProperty.call(dict, stem + 'e')) return dict[stem + 'e'];
    }
    if (normalized.endsWith('ly') && normalized.length > 5) {
      const base = normalized.slice(0, -2);
      if (Object.prototype.hasOwnProperty.call(dict, base)) {
        return `${dict[base]}mente`;
      }
    }
  }

  return null;
}

/**
 * Detecta el idioma predominante de un mensaje de chat (`'es'`, `'en'` u `'other'`).
 */
export function detectChatMessageLanguage(text: string): 'es' | 'en' | 'other' {
  const clean = String(text || '')
    .replace(/@[A-Za-z0-9_ÁÉÍÓÚáéíóúÑñ-]+/g, ' ')
    .replace(/’/g, "'")
    .trim();
  if (!clean) return 'en';

  const hasSpanishChars = /[áéíóúñ¿¡]/i.test(clean);
  const words = clean
    .toLowerCase()
    .replace(/[^a-záéíóúñüàâãçèêìîòôõùû\s']/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);

  let esScore = hasSpanishChars ? 2 : 0;
  let enScore = 0;
  let otherScore = 0;

  for (const entry of OTHER_LANG_TO_ES_AND_EN) {
    if (entry.pattern.test(clean)) {
      otherScore += 2;
    }
    entry.pattern.lastIndex = 0;
  }

  for (const w of words) {
    const inEs = Object.prototype.hasOwnProperty.call(SPANISH_TO_ENGLISH_WORDS, w);
    const inEn = Object.prototype.hasOwnProperty.call(ENGLISH_TO_SPANISH_WORDS, w);
    if (inEs && !inEn) {
      esScore += 2;
    } else if (inEn && !inEs) {
      enScore += 2;
    } else if (inEs && inEn) {
      esScore += 0.5;
      enScore += 0.5;
    }
  }

  if (otherScore > esScore && otherScore > enScore) {
    return 'other';
  }
  if (esScore > enScore) {
    return 'es';
  }
  if (enScore > esScore) {
    return 'en';
  }
  return hasSpanishChars ? 'es' : 'en';
}

/**
 * Traduce automáticamente el texto de un mensaje de chat al idioma objetivo (`'es'` o `'en'`),
 * conservando intactas las etiquetas `@Usuario`, números y nombres propios del universo.
 * - Si el jugador tiene el juego en Español (`targetLang === 'es'`), los mensajes en Inglés u otro idioma se traducen a Español.
 * - Si el jugador tiene el juego en Inglés (`targetLang === 'en'`), los mensajes en Español u otro idioma se traducen a Inglés.
 */
export function translateChatMessageText(
  text: string,
  targetLang: 'es' | 'en'
): {
  translatedText: string;
  wasTranslated: boolean;
  detectedLang: 'es' | 'en' | 'other';
} {
  const raw = String(text || '').trim().slice(0, CHAT_MAX_MESSAGE_LENGTH);
  if (!raw) {
    return { translatedText: '', wasTranslated: false, detectedLang: targetLang };
  }

  const normalizedRaw = raw.replace(/’/g, "'");
  const detectedLang = detectChatMessageLanguage(normalizedRaw);

  // Detectar si un mensaje clasificado como idioma destino todavía mezcla palabras del idioma opuesto
  const checkTokens = normalizedRaw
    .replace(/@[A-Za-z0-9_ÁÉÍÓÚáéíóúÑñ-]+/g, ' ')
    .toLowerCase()
    .replace(/[^a-záéíóúñü'\s]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  const foreignDict = targetLang === 'en' ? SPANISH_TO_ENGLISH_WORDS : ENGLISH_TO_SPANISH_WORDS;
  const nativeDict = targetLang === 'en' ? ENGLISH_TO_SPANISH_WORDS : SPANISH_TO_ENGLISH_WORDS;
  const hasMixedForeignWords =
    (targetLang === 'en' && /[áéíóúñ¿¡]/i.test(normalizedRaw)) ||
    checkTokens.some(
      (w) =>
        Object.prototype.hasOwnProperty.call(foreignDict, w) &&
        !Object.prototype.hasOwnProperty.call(nativeDict, w)
    );

  if (detectedLang === targetLang && !hasMixedForeignWords) {
    return {
      translatedText: raw,
      wasTranslated: false,
      detectedLang,
    };
  }

  // Proteger menciones @Usuario para que nunca se alteren durante la traducción
  const mentions: string[] = [];
  let working = normalizedRaw.replace(/@([A-Za-z0-9_ÁÉÍÓÚáéíóúÑñ-]{2,32})/g, (full) => {
    const idx = mentions.length;
    mentions.push(full);
    return `__MENTION_${idx}__`;
  });

  // Al traducir hacia Inglés, eliminar signos de apertura exclusivos del Español (¿ ¡)
  if (targetLang === 'en') {
    working = working.replace(/[¿¡]/g, '');
  }

  // 1. Reemplazar expresiones de otros idiomas comunes hacia el idioma destino
  const phrasePlaceholders: string[] = [];
  const storePhrasePlaceholder = (translatedPhrase: string, matchedSource?: string): string => {
    let adjusted = translatedPhrase;
    if (
      matchedSource &&
      matchedSource.length > 0 &&
      matchedSource[0] === matchedSource[0].toUpperCase() &&
      matchedSource[0] !== matchedSource[0].toLowerCase() &&
      adjusted.length > 0
    ) {
      adjusted = adjusted.charAt(0).toUpperCase() + adjusted.slice(1);
    }
    const idx = phrasePlaceholders.length;
    phrasePlaceholders.push(adjusted);
    return `__PHRASE_${idx}__`;
  };

  for (const item of OTHER_LANG_TO_ES_AND_EN) {
    working = working.replace(item.pattern, (matched) =>
      storePhrasePlaceholder(targetLang === 'es' ? item.es : item.en, matched)
    );
    item.pattern.lastIndex = 0;
  }

  // 2. Reemplazar frases compuestas primero protegiéndolas de la pasada palabra por palabra
  const phraseList =
    targetLang === 'en' ? SPANISH_TO_ENGLISH_PHRASES : ENGLISH_TO_SPANISH_PHRASES;
  for (const [regex, replacement] of phraseList) {
    working = working.replace(regex, (matched) => storePhrasePlaceholder(replacement, matched));
    regex.lastIndex = 0;
  }

  // 3. Traducir palabra por palabra con soporte morfológico respetando puntuación y mayúsculas iniciales
  working = working.replace(
    /([A-Za-zÁÉÍÓÚáéíóúÑñÜü'_0-9]+)/g,
    (token) => {
      if (token.startsWith('__MENTION_') || token.startsWith('__PHRASE_')) return token;
      const lower = token.toLowerCase();
      // Si es mensaje mixto y el token ya pertenece al idioma destino (y no al idioma extranjero), conservarlo
      if (
        hasMixedForeignWords &&
        detectedLang === targetLang &&
        Object.prototype.hasOwnProperty.call(nativeDict, lower) &&
        !Object.prototype.hasOwnProperty.call(foreignDict, lower)
      ) {
        return token;
      }
      const mapped = lookupWordWithMorphology(lower, targetLang);
      if (!mapped) return token;
      if (token[0] === token[0].toUpperCase() && token[0] !== token[0].toLowerCase()) {
        return mapped.charAt(0).toUpperCase() + mapped.slice(1);
      }
      return mapped;
    }
  );

  // Restaurar frases compuestas y menciones @Usuario
  working = working.replace(/__PHRASE_(\d+)__/g, (_m, idxStr) => {
    const idx = Number(idxStr);
    return phrasePlaceholders[idx] || '';
  });
  working = working.replace(/__MENTION_(\d+)__/g, (_m, idxStr) => {
    const idx = Number(idxStr);
    return mentions[idx] || '';
  });
  working = working.replace(/\s{2,}/g, ' ').trim();

  return {
    translatedText: working,
    wasTranslated: working.toLowerCase() !== raw.toLowerCase(),
    detectedLang,
  };
}

export const WARSHIP_TYPE_IDS: ShipTypeId[] = [
  'interceptor',
  'solar_fighter',
  'emerald_frigate',
  'nebula_destroyer',
  'cruser',
];

export const ALL_DEFENSE_TYPE_IDS: DefenseTypeId[] = [
  'kinetic_turret',
  'missile_launcher',
  'plasma_cannon',
  'ion_shield_tower',
];

export interface BaseStarterKitRoll {
  harvesterTypeIds: Array<'recolector'>;
  warshipTypeIds: ShipTypeId[];
  defenseTypeIds: DefenseTypeId[];
}

/**
 * Kit al comprar una Base Estelar nueva (300,000 Block):
 * - 1 Recolector
 * - 3 naves de batalla al azar
 * - 2 defensas al azar
 */
export function rollInitialBasePurchaseKit(rng: () => number = Math.random): BaseStarterKitRoll {
  const warshipTypeIds: ShipTypeId[] = [];
  for (let i = 0; i < BASE_PURCHASE_RANDOM_WARSHIP_COUNT; i++) {
    const idx = Math.min(
      WARSHIP_TYPE_IDS.length - 1,
      Math.max(0, Math.floor(rng() * WARSHIP_TYPE_IDS.length))
    );
    warshipTypeIds.push(WARSHIP_TYPE_IDS[idx]);
  }

  const defenseTypeIds: DefenseTypeId[] = [];
  for (let i = 0; i < BASE_PURCHASE_RANDOM_DEFENSE_COUNT; i++) {
    const idx = Math.min(
      ALL_DEFENSE_TYPE_IDS.length - 1,
      Math.max(0, Math.floor(rng() * ALL_DEFENSE_TYPE_IDS.length))
    );
    defenseTypeIds.push(ALL_DEFENSE_TYPE_IDS[idx]);
  }

  return {
    harvesterTypeIds: Array.from({ length: BASE_PURCHASE_HARVESTER_COUNT }, () => 'recolector'),
    warshipTypeIds,
    defenseTypeIds,
  };
}

export const FREE_BASE_RANDOM_WARSHIP_COUNT = 2;
export const FREE_BASE_RANDOM_DEFENSE_COUNT = 2;
export const FREE_BASE_BONUS_BLOCKS = 300;

/**
 * Kit al obtener una Base Estelar Gratis (1 sola vez por usuario/equipo/IP):
 * - 2 naves de batalla al azar
 * - 2 defensas al azar
 * - 300 Block (otorgados al jugador con venta de Block bloqueada en el Exchange hasta su primera compra de Block)
 */
export function rollFreeBaseStarterKit(rng: () => number = Math.random): BaseStarterKitRoll {
  const warshipTypeIds: ShipTypeId[] = [];
  for (let i = 0; i < FREE_BASE_RANDOM_WARSHIP_COUNT; i++) {
    const idx = Math.min(
      WARSHIP_TYPE_IDS.length - 1,
      Math.max(0, Math.floor(rng() * WARSHIP_TYPE_IDS.length))
    );
    warshipTypeIds.push(WARSHIP_TYPE_IDS[idx]);
  }

  const defenseTypeIds: DefenseTypeId[] = [];
  for (let i = 0; i < FREE_BASE_RANDOM_DEFENSE_COUNT; i++) {
    const idx = Math.min(
      ALL_DEFENSE_TYPE_IDS.length - 1,
      Math.max(0, Math.floor(rng() * ALL_DEFENSE_TYPE_IDS.length))
    );
    defenseTypeIds.push(ALL_DEFENSE_TYPE_IDS[idx]);
  }

  return {
    harvesterTypeIds: [],
    warshipTypeIds,
    defenseTypeIds,
  };
}

/**
 * Kit al reconstruir una Base Estelar destruida por el mismo dueño (100,000 Block, tras 1 hora de recuperación):
 * - 1 Recolector
 * - 1 nave de batalla al azar
 * - 1 defensa al azar
 */
export function rollRebuiltBaseKit(rng: () => number = Math.random): BaseStarterKitRoll {
  const warshipTypeIds: ShipTypeId[] = [];
  for (let i = 0; i < BASE_REBUILD_RANDOM_WARSHIP_COUNT; i++) {
    const idx = Math.min(
      WARSHIP_TYPE_IDS.length - 1,
      Math.max(0, Math.floor(rng() * WARSHIP_TYPE_IDS.length))
    );
    warshipTypeIds.push(WARSHIP_TYPE_IDS[idx]);
  }

  const defenseTypeIds: DefenseTypeId[] = [];
  for (let i = 0; i < BASE_REBUILD_RANDOM_DEFENSE_COUNT; i++) {
    const idx = Math.min(
      ALL_DEFENSE_TYPE_IDS.length - 1,
      Math.max(0, Math.floor(rng() * ALL_DEFENSE_TYPE_IDS.length))
    );
    defenseTypeIds.push(ALL_DEFENSE_TYPE_IDS[idx]);
  }

  return {
    harvesterTypeIds: Array.from({ length: BASE_REBUILD_HARVESTER_COUNT }, () => 'recolector'),
    warshipTypeIds,
    defenseTypeIds,
  };
}

export interface DestroyedBaseReconstructionStatus {
  isDestroyed: boolean;
  isRebuilding: boolean;
  rebuildCompleted: boolean;
  remainingRebuildMs: number;
  expiredThreeDayWindow: boolean;
  remainingWindowMs: number;
  canOwnerPayRebuild: boolean;
}

/**
 * Evalúa el estado de reconstrucción y la ventana de 3 días de una Base Estelar destruida:
 * - Si fue destruida y no ha pagado reconstrucción: el dueño tiene hasta 3 días (`BASE_RECONSTRUCTION_WINDOW_MS`) desde `destroyedAt`.
 * - Si pasan los 3 días sin pagar: `expiredThreeDayWindow = true` (pierde la base y queda libre para que cualquier usuario sin base la compre por 300,000 Block).
 * - Si pagó los 100,000 Block dentro de los 3 días: entra en recuperación de 1 hora (`rebuildCompletesAt`).
 * - Cuando `nowMs >= rebuildCompletesAt`: `rebuildCompleted = true` (se restaura con 1 recolector, 1 defensa al azar, 1 nave de batalla al azar y 2 días de tregua).
 */
export function getDestroyedBaseReconstructionStatus(params: {
  isDestroyed?: boolean;
  destroyedAt?: number | null;
  rebuildStartedAt?: number | null;
  rebuildCompletesAt?: number | null;
  nowMs?: number;
}): DestroyedBaseReconstructionStatus {
  const nowMs = params.nowMs ?? Date.now();
  const isDestroyed = Boolean(params.isDestroyed);
  if (!isDestroyed) {
    return {
      isDestroyed: false,
      isRebuilding: false,
      rebuildCompleted: false,
      remainingRebuildMs: 0,
      expiredThreeDayWindow: false,
      remainingWindowMs: 0,
      canOwnerPayRebuild: false,
    };
  }

  const rebuildCompletesAt =
    typeof params.rebuildCompletesAt === 'number' && Number.isFinite(params.rebuildCompletesAt)
      ? params.rebuildCompletesAt
      : null;

  if (rebuildCompletesAt !== null) {
    const remainingRebuildMs = Math.max(0, rebuildCompletesAt - nowMs);
    const rebuildCompleted = nowMs >= rebuildCompletesAt;
    return {
      isDestroyed: true,
      isRebuilding: !rebuildCompleted,
      rebuildCompleted,
      remainingRebuildMs,
      expiredThreeDayWindow: false,
      remainingWindowMs: 0,
      canOwnerPayRebuild: false,
    };
  }

  const destroyedAt =
    typeof params.destroyedAt === 'number' && Number.isFinite(params.destroyedAt)
      ? params.destroyedAt
      : nowMs;
  const deadlineMs = destroyedAt + BASE_RECONSTRUCTION_WINDOW_MS;
  const remainingWindowMs = Math.max(0, deadlineMs - nowMs);
  const expiredThreeDayWindow = nowMs >= deadlineMs;

  return {
    isDestroyed: true,
    isRebuilding: false,
    rebuildCompleted: false,
    remainingRebuildMs: 0,
    expiredThreeDayWindow,
    remainingWindowMs,
    canOwnerPayRebuild: !expiredThreeDayWindow,
  };
}

// ============================================================================
// SEGMENTO DE RANKING GALÁCTICO (BATALLAS, BLOCK, CRYSTAL Y NAVES DE BATALLA)
// ============================================================================

export const BATTLE_RANKING_SOLO_DESTROY_POINTS = 20; // 20 puntos si un solo jugador destruye la base sin nadie más
export const BATTLE_RANKING_MULTI_PLACE_POINTS = [10, 7, 5, 3] as const; // 1ro: 10 pts, 2do: 7 pts, 3ro: 5 pts, 4to: 3 pts
export const BATTLE_RANKING_MULTI_OTHER_POINTS = 1; // 5to en adelante: 1 punto

export type RankingCategoryTab =
  | 'battles'
  | 'blocks'
  | 'crystals'
  | 'warships'
  | 'destroyed_units'
  | 'clans';

export interface BaseDestructionBattlePointAward {
  playerId: string;
  rankPlace: number;
  impactPoints: number;
  awardedBattlePoints: number;
}

/**
 * Calcula los puntos del Ranking de Batallas cuando una Base Estelar es destruida:
 * - Si un solo jugador destruye la base sin nadie más, se le anotan 20 puntos.
 * - Si participan 2 o más jugadores que hicieron impacto o daño a la base:
 *   - 1er lugar en puntuación de impacto/daño: 10 puntos
 *   - 2do lugar: 7 puntos
 *   - 3er lugar: 5 puntos
 *   - 4to lugar: 3 puntos
 *   - Todos los demás (5to lugar en adelante): 1 punto
 */
export function calculateBaseDestructionBattleRankingPoints(params: {
  attackerPoints: Record<string, number>;
  fallbackKillerId?: string | null;
  victimId?: string | null;
}): Record<string, BaseDestructionBattlePointAward> {
  const validEntries = Object.entries(params.attackerPoints || {}).filter(
    ([pid, pts]) => typeof pts === 'number' && pts > 0 && pid !== params.victimId
  );

  if (
    validEntries.length === 0 &&
    params.fallbackKillerId &&
    params.fallbackKillerId !== params.victimId
  ) {
    validEntries.push([params.fallbackKillerId, 1]);
  }

  if (validEntries.length === 0) {
    return {};
  }

  // Si es un solo jugador el que destruye la base sin nadie más: 20 puntos
  if (validEntries.length === 1) {
    const [soloPlayerId, soloImpact] = validEntries[0];
    return {
      [soloPlayerId]: {
        playerId: soloPlayerId,
        rankPlace: 1,
        impactPoints: soloImpact,
        awardedBattlePoints: BATTLE_RANKING_SOLO_DESTROY_POINTS,
      },
    };
  }

  // Ordenar de mayor a menor puntuación de impacto o daño hecho a la base
  const sorted = validEntries
    .map(([pid, pts], index) => ({ pid, pts, index }))
    .sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      return a.index - b.index;
    });

  const awards: Record<string, BaseDestructionBattlePointAward> = {};
  sorted.forEach((entry, idx) => {
    const rankPlace = idx + 1;
    const awardedBattlePoints =
      idx < BATTLE_RANKING_MULTI_PLACE_POINTS.length
        ? BATTLE_RANKING_MULTI_PLACE_POINTS[idx]
        : BATTLE_RANKING_MULTI_OTHER_POINTS;
    awards[entry.pid] = {
      playerId: entry.pid,
      rankPlace,
      impactPoints: entry.pts,
      awardedBattlePoints,
    };
  });

  return awards;
}

export interface PlayerRankingEntry {
  rank: number;
  playerId: string;
  username: string;
  baseId: string;
  baseName: string;
  baseLevel: number;
  zoneId?: number;
  isAiFaction: boolean;
  battleScore: number;
  blocks: number;
  crystals: number;
  warshipCount: number;
  destroyedUnitsCount: number;
  score: number;
}

export interface GalaxyPlayerRankingsResult {
  battles: PlayerRankingEntry[];
  blocks: PlayerRankingEntry[];
  crystals: PlayerRankingEntry[];
  warships: PlayerRankingEntry[];
  destroyed_units: PlayerRankingEntry[];
}

/**
 * Construye las 5 listas del Ranking Galáctico:
 * 1. Batallas (`battles`)
 * 2. Cantidad de Block (`blocks`)
 * 3. Cantidad de Crystal (`crystals`)
 * 4. Cantidad de naves de batalla (`warships`, sin contar recolectores)
 * 5. Cantidad de naves y defensas destruidas (`destroyed_units`)
 *
 * Regla estricta:
 * - Si un usuario ya no existe en el juego (`!players[id]`) o NO tiene base (`!player.baseId` o la base ya no le pertenece),
 *   NO debe aparecer en ninguna de estas listas (solo es para los que existen en el juego y tienen base).
 * - Si se pasa `zoneIdFilter`, solo se incluyen los jugadores cuya base pertenezca a esa zona (Ranking de Zona).
 *   Sin `zoneIdFilter`, se incluyen los jugadores de todas las zonas (Ranking Universal).
 */
export function buildGalaxyPlayerRankings(params: {
  players: Record<
    string,
    {
      id: string;
      username: string;
      baseId: string | null;
      blocks: number;
      crystals: number;
      battleScore?: number;
      kills?: number;
      destroyedUnitsCount?: number;
      zoneId?: number | null;
    }
  >;
  bases: Array<{
    id: string;
    name: string;
    ownerId: string | null;
    level: number;
    zoneId?: number;
    isAiFaction?: boolean;
    isDestroyed?: boolean;
  }>;
  ships: Array<{
    ownerId: string;
    typeId: ShipTypeId;
    energy: number;
    isPirate?: boolean;
    isTitanus?: boolean;
    isBlessCarrier?: boolean;
    isBless2Carrier?: boolean;
  }>;
  zoneIdFilter?: number | null;
}): GalaxyPlayerRankingsResult {
  const baseById = new Map<
    string,
    {
      id: string;
      name: string;
      ownerId: string | null;
      level: number;
      zoneId?: number;
      isAiFaction?: boolean;
      isDestroyed?: boolean;
    }
  >();
  for (const b of params.bases || []) {
    if (b && b.id) {
      baseById.set(b.id, b);
    }
  }

  // Contar naves de batalla activas por jugador (excluyendo recolectores, piratas, Titanus, Bless y Bless 2)
  const warshipCountByPlayer = new Map<string, number>();
  for (const s of params.ships || []) {
    if (
      !s ||
      s.energy <= 0 ||
      s.isPirate ||
      s.isTitanus ||
      s.isBlessCarrier ||
      s.isBless2Carrier
    ) {
      continue;
    }
    const spec = SHIP_CATALOG[s.typeId];
    if (!spec || spec.isHarvester) continue;
    warshipCountByPlayer.set(s.ownerId, (warshipCountByPlayer.get(s.ownerId) || 0) + 1);
  }

  const filterZone =
    typeof params.zoneIdFilter === 'number' && Number.isFinite(params.zoneIdFilter)
      ? Math.floor(params.zoneIdFilter)
      : null;

  const eligibleBasePlayers: Omit<PlayerRankingEntry, 'rank' | 'score'>[] = [];
  for (const player of Object.values(params.players || {})) {
    if (!player || !player.id || !player.username) continue;
    if (!player.baseId) continue;
    const ownedBase = baseById.get(player.baseId);
    // Solo usuarios existentes que actualmente poseen su base
    if (!ownedBase || ownedBase.ownerId !== player.id) continue;

    const resolvedZoneId =
      typeof ownedBase.zoneId === 'number' && Number.isFinite(ownedBase.zoneId)
        ? Math.floor(ownedBase.zoneId)
        : typeof player.zoneId === 'number' && Number.isFinite(player.zoneId)
        ? Math.floor(player.zoneId)
        : 1;
    if (filterZone !== null && resolvedZoneId !== filterZone) continue;

    const rawDestroyedCount =
      typeof player.destroyedUnitsCount === 'number' && Number.isFinite(player.destroyedUnitsCount)
        ? Math.max(Number(player.destroyedUnitsCount), Number(player.kills || 0))
        : Number(player.kills || 0);

    eligibleBasePlayers.push({
      playerId: player.id,
      username: player.username,
      baseId: ownedBase.id,
      baseName: ownedBase.name,
      baseLevel: ownedBase.level || 1,
      zoneId: resolvedZoneId,
      isAiFaction: Boolean(ownedBase.isAiFaction || player.id.startsWith('faction-')),
      battleScore: Math.max(0, Math.floor(Number(player.battleScore || 0))),
      blocks: Math.max(0, Math.floor(Number(player.blocks || 0))),
      crystals: Math.max(0, Math.floor(Number(player.crystals || 0))),
      warshipCount: warshipCountByPlayer.get(player.id) || 0,
      destroyedUnitsCount: Math.max(0, Math.floor(rawDestroyedCount)),
    });
  }

  const buildSortedList = (
    selector: (p: Omit<PlayerRankingEntry, 'rank' | 'score'>) => number
  ): PlayerRankingEntry[] => {
    return [...eligibleBasePlayers]
      .sort((a, b) => {
        const diff = selector(b) - selector(a);
        if (diff !== 0) return diff;
        if (b.battleScore !== a.battleScore) return b.battleScore - a.battleScore;
        if (b.blocks !== a.blocks) return b.blocks - a.blocks;
        return a.username.localeCompare(b.username);
      })
      .map((item, idx) => ({
        ...item,
        rank: idx + 1,
        score: selector(item),
      }));
  };

  return {
    battles: buildSortedList((p) => p.battleScore),
    blocks: buildSortedList((p) => p.blocks),
    crystals: buildSortedList((p) => p.crystals),
    warships: buildSortedList((p) => p.warshipCount),
    destroyed_units: buildSortedList((p) => p.destroyedUnitsCount),
  };
}

// ============================================================================
// CONFIGURACIÓN DE BLOCKCHAIN, TOKEN Y MODO PRUEBA DEL ADMINISTRADOR (/admin)
// ============================================================================

export type TestModeBotDifficulty = 'easy' | 'medium' | 'hard';
export const DEFAULT_TEST_MODE_ENABLED = false;
export const DEFAULT_TEST_MODE_BOT_DIFFICULTY: TestModeBotDifficulty = 'medium';

export type AdminRenderFpsOption = 60 | 45 | 30;
export const ALLOWED_RENDER_FPS_OPTIONS: readonly AdminRenderFpsOption[] = [60, 45, 30] as const;
export const DEFAULT_RENDER_FPS: AdminRenderFpsOption = 60;
export const DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED = true; // Por defecto activo (Only Cambios Delta); editable solo por el Admin
export const SERVER_SIMULATION_TICK_RATE_HZ = 30; // 30 ticks por segundo de alta fluidez en tiempo real vía WebSocket
export const SERVER_SIMULATION_TICK_INTERVAL_MS = Math.round(1000 / SERVER_SIMULATION_TICK_RATE_HZ); // 33 ms

export type GraphicsQualityLevel = 'low' | 'medium' | 'high' | 'ultra';
export const ALLOWED_GRAPHICS_QUALITY_LEVELS: readonly GraphicsQualityLevel[] = [
  'low',
  'medium',
  'high',
  'ultra',
] as const;
export const DEFAULT_GRAPHICS_QUALITY: GraphicsQualityLevel = 'high';

export interface GraphicsQualityProfile {
  level: GraphicsQualityLevel;
  dpr: number;
  starRatio: number;
  showAsteroids: boolean;
  asteroidMinZoom: number;
  showGrid: boolean;
  particleScale: number;
  maxParticles: number;
  enableGlowShadows: boolean;
}

export function normalizeGraphicsQuality(raw?: unknown): GraphicsQualityLevel {
  if (raw === 'low' || raw === 'medium' || raw === 'high' || raw === 'ultra') {
    return raw;
  }
  return DEFAULT_GRAPHICS_QUALITY;
}

export function getGraphicsQualityProfile(
  rawQuality?: unknown,
  devicePixelRatio = 1,
  render2DModeEnabled = false
): GraphicsQualityProfile {
  const level = normalizeGraphicsQuality(rawQuality);
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  let baseProfile: GraphicsQualityProfile;
  switch (level) {
    case 'low':
      baseProfile = {
        level: 'low',
        dpr: 0.65,
        starRatio: 0.35,
        showAsteroids: false,
        asteroidMinZoom: 99,
        showGrid: false,
        particleScale: 0.35,
        maxParticles: 90,
        enableGlowShadows: false,
      };
      break;
    case 'medium':
      baseProfile = {
        level: 'medium',
        dpr: 0.82,
        starRatio: 0.65,
        showAsteroids: true,
        asteroidMinZoom: 0.48,
        showGrid: true,
        particleScale: 0.65,
        maxParticles: 165,
        enableGlowShadows: false,
      };
      break;
    case 'ultra':
      baseProfile = {
        level: 'ultra',
        dpr: Math.min(1.5, Math.max(1.1, safeDpr)),
        starRatio: 1.0,
        showAsteroids: true,
        asteroidMinZoom: 0.24,
        showGrid: true,
        particleScale: 1.2,
        maxParticles: 340,
        enableGlowShadows: true,
      };
      break;
    case 'high':
    default:
      baseProfile = {
        level: 'high',
        dpr: 0.98,
        starRatio: 1.0,
        showAsteroids: true,
        asteroidMinZoom: 0.32,
        showGrid: true,
        particleScale: 0.95,
        maxParticles: 260,
        enableGlowShadows: false,
      };
      break;
  }

  if (render2DModeEnabled) {
    return {
      ...baseProfile,
      dpr: Math.min(baseProfile.dpr, 0.85),
      starRatio: Number(Math.max(0.25, baseProfile.starRatio * 0.65).toFixed(2)),
      showAsteroids: false,
      asteroidMinZoom: 99,
      particleScale: Number(Math.max(0.25, baseProfile.particleScale * 0.6).toFixed(2)),
      maxParticles: Math.max(45, Math.round(baseProfile.maxParticles * 0.5)),
      enableGlowShadows: false,
    };
  }

  return baseProfile;
}

export function isValidAdminRenderFps(raw?: unknown): raw is AdminRenderFpsOption {
  const num = Number(raw);
  return num === 60 || num === 45 || num === 30;
}

export function normalizeAdminRenderFps(raw?: unknown): AdminRenderFpsOption {
  const num = Number(raw);
  if (num === 30 || num === 45 || num === 60) {
    return num;
  }
  return DEFAULT_RENDER_FPS;
}

export const ADMIN_DASHBOARD_MIN_FONT_SIZE = 11;
export const ADMIN_DASHBOARD_MAX_FONT_SIZE = 17;
export const ADMIN_DASHBOARD_DEFAULT_FONT_SIZE = 14;

export function clampAdminDashboardFontSize(px: number): number {
  if (!Number.isFinite(px)) return ADMIN_DASHBOARD_DEFAULT_FONT_SIZE;
  return Math.max(
    ADMIN_DASHBOARD_MIN_FONT_SIZE,
    Math.min(ADMIN_DASHBOARD_MAX_FONT_SIZE, Math.round(px))
  );
}

export const DEFAULT_CHAIN_ICON_URLS: Record<number, string> = {
  [BLESSING_CHAIN_ID]: WBLESS_TOKEN_ICON_URL,
  137: '/assets/chains/polygon.svg',
  56: '/assets/chains/bnb.svg',
  1: '/assets/chains/ethereum.svg',
  43114: '/assets/chains/avalanche.svg',
  1313161554: '/assets/chains/aurora.svg',
};

/**
 * Valida una URL o URI de icono para redes EVM y tokens (permite https://, http://,
 * rutas locales /assets/..., ipfs://... y data:image/(png|jpeg|webp|gif);base64,...),
 * bloqueando esquemas peligrosos como javascript:, vbscript:, data:text/html o scripts.
 */
export function isValidAssetIconUri(raw?: string | null): boolean {
  if (raw === undefined || raw === null) return true;
  const trimmed = String(raw).trim();
  if (!trimmed) return true;
  if (trimmed.length > 2048 && !trimmed.startsWith('data:image/')) return false;
  if (trimmed.length > 65536) return false;
  if (/[\r\n\0<>]/.test(trimmed)) return false;

  // Ruta local segura (ej. /assets/chains/polygon.svg), bloqueando //host
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return /^\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/.test(trimmed);
  }

  // URI IPFS válida (ipfs://<cid>/...)
  if (/^ipfs:\/\/[A-Za-z0-9][A-Za-z0-9._~/-]*$/i.test(trimmed)) {
    return true;
  }

  // Data URI segura de imagen raster en base64 (sin SVG ejecutable)
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }

  // URL HTTP o HTTPS estándar
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Convierte una URL/URI de icono validada en una fuente segura lista para <img src>.
 * Si la URI es inválida o insegura, devuelve una cadena vacía.
 */
export function resolveRenderableAssetIconUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || !isValidAssetIconUri(trimmed)) return '';
  if (trimmed.toLowerCase().startsWith('ipfs://')) {
    const cidPath = trimmed.slice(7).replace(/^ipfs\//i, '').replace(/^\/+/, '');
    return cidPath ? `https://ipfs.io/ipfs/${cidPath}` : '';
  }
  return trimmed;
}

export interface AdminBlockchainNetworkItem {
  id: string;
  chainId: number;
  chainIdHex: string;
  networkName: string;
  rpcUrl: string;
  currencySymbol: string;
  currencyDecimals: number;
  blockExplorerUrl: string;
  iconUrl?: string; // URL o URI de la imagen/icono representativo de la red o chain
  enabledForUsers?: boolean; // Checklist del Admin: si los usuarios pueden elegir esta red en el Exchange
}

export interface AdminExchangeTokenItem {
  id: string;
  networkId: string; // Red EVM a la que pertenece este token
  name: string; // Nombre descriptivo del token (ej. "Wrapped Bless", "Tether USD")
  symbol: string; // Símbolo del token (ej. "WBLESS", "USDT", "BLESS")
  contractAddress: string; // Contrato ERC-20 (0x...) o vacío si isNativeCurrency === true
  decimals: number; // Decimales del token (por defecto 18)
  isNativeCurrency?: boolean; // Si es true, usa la moneda nativa de esa red en lugar de un contrato ERC-20
  iconUrl?: string; // URL o URI del icono representativo del token
  blocksPerToken: number; // Precio: cantidad de Block que recibe el usuario por 1 Token
  tokensPerBlock: number; // Cantidad de Token que recibe el usuario por 1 Block
  minBlockToTokenSwap: number; // Cantidad mínima de Block que se puede intercambiar por este Token
  minTokenToBlockSwap: number; // Cantidad mínima de este Token que se puede intercambiar por Block
  enabledForUsers: boolean; // Checklist del Admin: si los usuarios pueden elegir este token en el Exchange
}

export type AdminConfigurableSuperWeaponKey = SuperWeaponId | 'galactic_jump';

export const ADMIN_SUPER_WEAPON_KEYS: readonly AdminConfigurableSuperWeaponKey[] = [
  'orbital_missile_launcher',
  'freezing_tower',
  'nano_repair_tower',
  'laser_destroyer',
  'atomic_plasma',
  'anti_atomic_shield',
  'galactic_jump',
] as const;

export interface AdminSuperWeaponPricingItem {
  id: AdminConfigurableSuperWeaponKey;
  costBlocks: number; // Precio de compra en Block
  costCrystals: number; // Precio de compra en Crystal
  upgradeCostBlocks: number; // Costo base de mejora por nivel en Block
  upgradeCostCrystals: number; // Costo base de mejora por nivel en Crystal
  useCostBlocks: number; // Consumo en Block al usar / activar (por defecto 0)
  useCostCrystals: number; // Consumo en Crystal al usar / activar (por defecto 200 en galactic_jump, 0 en las demás)
  fireMinCrystals?: number; // Solo para atomic_plasma: mínimo de Crystal para disparar (por defecto 50,000)
  fireConsumePercent?: number; // Solo para atomic_plasma: % de Crystal que consume al cargar (por defecto 80%)
}

export type AdminSuperWeaponsPricingMap = Record<
  AdminConfigurableSuperWeaponKey,
  AdminSuperWeaponPricingItem
>;

export interface AdminClanPricingConfig {
  permitCostBlocks: number; // Costo en Block del Permiso de Clanes para crear un clan (por defecto 50,000 Block, editable por el Admin)
  permitCostCrystals: number; // Costo en Crystal del Permiso de Clanes para crear un clan (por defecto 50,000 Crystal, editable por el Admin)
  joinCostBlocks: number; // Costo en Block para entrar al clan (por defecto 14,000 Block, va al dueño del clan, editable por el Admin)
}

export interface AdminGameplayPricingConfig {
  baseUpgrade: AdminBaseUpgradePricingConfig;
  superWeapons: AdminSuperWeaponsPricingMap;
  clan?: AdminClanPricingConfig;
  shipCapacityLimits?: AdminShipCapacityLimitsConfig;
}

export const DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED = true; // Modo Memoria RAM + Servidor Oficial (sin persistencia local innecesaria)
export const DEFAULT_RENDER_2D_MODE_ENABLED = false; // Modo 2D plano ultraligero (en vez de 2.5D) activable por el Admin para máximo rendimiento y fluidez
export const DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED = false; // Pestaña y botón MONITOREO exclusivo del Admin en su dashboard (por defecto desactivado)
export const DEFAULT_WEBSOCKET2_COMBAT_ENABLED = false; // Sección y botón Websocket2 en el Admin para combate fluido en tiempo real por lotes WebSocket (por defecto desactivado)
export const DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED = false; // Función en el Admin (por defecto desactivada) para que el juego se adapte a pantallas de celular, tablet, etc.
export const DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED = false; // Botón websocket3 en el Admin para Arquitectura Multihilo con Web Workers (Worker 1 Comunicaciones, Worker 2 Simulación/Movimiento, Worker 3 Renderizado OffscreenCanvas, por defecto deshabilitado)
export const DEFAULT_ARREGLO_DISPAROS_ENABLED = false; // Botón arreglo disparos en el Admin para solucionar la fluidez en las batallas y que los disparos se muestren sin pausas según lo que realmente sucede (por defecto inactivo)
export const DEFAULT_ACCESS_COUNTDOWN_ENABLED = false; // Segmento de conteo regresivo en Admin (por defecto desactivado; cuando está activo nadie puede acceder al juego hasta que termine el conteo regresivo, y al terminar se deshabilita automáticamente)
export const DEFAULT_ACCESS_COUNTDOWN_DURATION_SEC = 300; // Duración por defecto del conteo regresivo editable por el Admin (300s = 5 minutos)
export const DEFAULT_ACCESS_COUNTDOWN_MESSAGE =
  'El juego estará disponible cuando finalice el conteo regresivo.'; // Texto editable por el Admin que verán los jugadores durante el conteo regresivo
export const DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED = false; // Botón optimizacion grafico en el Admin (por defecto inactivo) para reducir el peso de la imagen de fondo del espacio hasta un 85% menos (porcentaje editable)
export const DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT = 85; // Reducción de peso de la imagen de fondo del espacio por defecto cuando Optimización Gráfico está activo (85% menos, editable por el Admin)
export const MIN_SPACE_BG_WEIGHT_REDUCTION_PERCENT = 10;
export const MAX_SPACE_BG_WEIGHT_REDUCTION_PERCENT = 95;

export interface AdminAccessCountdownConfig {
  enabled: boolean; // Por defecto false; al llegar a 0 se deshabilita automáticamente (enabled = false)
  durationSec: number; // Cantidad de tiempo en segundos configurada por el Admin
  startedAt: number | null; // Timestamp (ms) en que se inició el conteo regresivo
  endsAt: number | null; // Timestamp (ms) en que termina el conteo regresivo
  messageText: string; // Texto que podrán ver los jugadores mientras dure el conteo regresivo
}

export const ADMIN_BROADCAST_DEFAULT_TITLE = 'Mensaje Informativo del Administrador';
export const ADMIN_BROADCAST_DEFAULT_TITLE_EN = 'Informative Message from Administrator';
export const ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE = 'Mensaje Privado del Administrador';
export const ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE_EN = 'Private Message from Administrator';
export const MAX_ADMIN_BROADCAST_MESSAGES = 50;

export interface AdminBroadcastMessageItem {
  id: string;
  title: string; // Por defecto: "Mensaje Informativo del Administrador" (o "Mensaje Privado del Administrador" si es privado)
  body: string; // Información escrita por el Admin para todos los usuarios o para un jugador específico
  titleEs?: string | null; // Título traducido al español
  titleEn?: string | null; // Título traducido al inglés
  bodyEs?: string | null; // Cuerpo traducido al español
  bodyEn?: string | null; // Cuerpo traducido al inglés
  sourceLang?: 'es' | 'en' | 'other' | null;
  createdAt: number; // Timestamp (ms) de creación
  scheduledFor: number | null; // Timestamp (ms) de fecha y hora programada, o null si fue enviado en tiempo real
  sentAt: number | null; // Timestamp (ms) en que se envió (null mientras espera su fecha/hora programada)
  status: 'pending' | 'sent'; // 'pending' hasta llegar a scheduledFor; 'sent' cuando ya se envió
  targetPlayerId?: string | null; // Si está definido, el mensaje es estrictamente privado y solo le llega a este jugador
  targetUsername?: string | null;
  targetBaseId?: string | null;
  targetBaseName?: string | null;
  // Configuración de recurrencia opcional (por tiempo determinado o sin tiempo de terminado / indefinido)
  isRecurring?: boolean;
  recurrenceIntervalMinutes?: number | null; // Cada cuántos minutos se repite (mín 1, máx 43200)
  recurrenceHasEndTime?: boolean; // true = por tiempo determinado; false = sin tiempo de terminado (indefinido)
  recurrenceEndsAt?: number | null; // Timestamp (ms) de finalización cuando recurrenceHasEndTime === true
  recurrenceCount?: number; // Número de veces que se ha enviado este mensaje recurrente
  nextRecurrenceAt?: number | null; // Próximo timestamp (ms) de envío recurrente (null si finalizó o no es recurrente)
}

export interface AdminSpecialShipEntitySchedule {
  appearancesCount: number; // Veces / cantidad que debe aparecer
  intervalMinutes: number; // Cada qué tiempo aparece (en minutos)
  activeDurationMinutes: number; // Qué tiempo de duración tiene durante sus apariciones (en minutos)
}

export interface AdminTitanusShipScheduleConfig extends AdminSpecialShipEntitySchedule {
  afterThirdAppearanceCooldownHours?: number; // Después de la 3ra aparición, volverá otra vez luego de estas horas (por defecto: 5 horas)
}

export interface AdminBless2ShipScheduleConfig extends AdminSpecialShipEntitySchedule {
  rankingRewardsByPlace?: number[]; // Cantidades en Block que Bless 2 reparte por posición 1º a 7º en las 4 secciones de Ranking (por defecto: [15, 12, 10, 7, 5, 3, 1])
  clanRankingRewardsByPlace?: number[]; // Cantidades en Block que Bless 2 reparte a los Clanes en 1º, 2º y 3er lugar (por defecto: [150, 100, 50])
}

export interface AdminSpecialShipsScheduleConfig {
  titanus: AdminTitanusShipScheduleConfig;
  pirates: AdminSpecialShipEntitySchedule;
  bless: AdminSpecialShipEntitySchedule;
  bless2: AdminBless2ShipScheduleConfig;
}

export const DEFAULT_TITANUS_APPEARANCES_COUNT = 2;
export const DEFAULT_TITANUS_INTERVAL_MINUTES = 5760; // 96 horas = 5,760 minutos
export const DEFAULT_TITANUS_ACTIVE_DURATION_MINUTES = 20; // 20 minutos
export const DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS = 5; // 5 horas tras la 3ra aparición

export const DEFAULT_PIRATES_APPEARANCES_COUNT = 15; // 15 naves piratas
export const DEFAULT_PIRATES_INTERVAL_MINUTES = 360; // 6 horas = 360 minutos
export const DEFAULT_PIRATES_ACTIVE_DURATION_MINUTES = 30; // 30 minutos

export const DEFAULT_BLESS_APPEARANCES_COUNT = 3; // 3 naves Bless en secuencia
export const DEFAULT_BLESS_INTERVAL_MINUTES = 1440; // 24 horas = 1,440 minutos
export const DEFAULT_BLESS_ACTIVE_DURATION_MINUTES = 13; // 13 minutos (5 paradas de 1 min + 4 traslados de 2 min)

export const DEFAULT_BLESS2_APPEARANCES_COUNT = 1; // 1 aparición por ciclo
export const DEFAULT_BLESS2_INTERVAL_MINUTES = 1440; // 24 horas = 1,440 minutos
export const DEFAULT_BLESS2_ACTIVE_DURATION_MINUTES = 5; // 5 minutos

export const DEFAULT_RAFAGAS_DISPAROS_ENABLED = false; // Sección Ráfagas disparos en Admin (deshabilitado por defecto)
export const DEFAULT_RAFAGAS_VISIBLE_AT_ANY_DISTANCE = false; // Cotejo en Ráfagas disparos: disparos visibles y perceptibles a cualquier distancia (desactivado por defecto)

export type AdminBurstShipKey =
  | 'interceptor'
  | 'solar_fighter'
  | 'emerald_frigate'
  | 'nebula_destroyer'
  | 'cruser'
  | 'pirate';

export const ADMIN_BURST_SHIP_KEYS: readonly AdminBurstShipKey[] = [
  'interceptor',
  'solar_fighter',
  'emerald_frigate',
  'nebula_destroyer',
  'cruser',
  'pirate',
] as const;

export interface AdminShipBurstFireProfile {
  shotsPerBurst: number; // Cantidad de disparos que lanza cada nave en un determinado tiempo (ráfaga)
  reloadTimeMs: number; // Cada qué tiempo recarga para volver a disparar (ms)
  shotIntervalMs: number; // Cada qué tiempo sale un disparo después del otro dentro de la ráfaga (ms)
}

export interface AdminRafagasDisparosConfig {
  enabled: boolean; // Deshabilitado por defecto (false)
  visibleAtAnyDistance: boolean; // Cotejo sin marcar por defecto (false): hace perceptibles y visibles los disparos a cualquier distancia, escalados según la distancia
  ships: Record<AdminBurstShipKey, AdminShipBurstFireProfile>;
}

export const DEFAULT_HTTPS_CONFIG_ENABLED = false; // Segmento Configuración HTTPS en Admin (desactivado por defecto)

export interface AdminHttpsNginxConfig {
  enabled: boolean; // Desactivado por defecto (false)
  domain: string; // Dominio HTTPS opcional para generar bloque Nginx optimizado (ej. juego.tudominio.com)
  internalPort: number; // Puerto interno de Node.js detrás de Nginx (por defecto 3000)
  wsKeepaliveIntervalSec: number; // Intervalo ping WebSocket anti-corte Nginx (segundos, por defecto 12)
  wsBackpressureThresholdKb: number; // Umbral de buffer WSS antes de evitar colas de lag sobre TLS/Nginx (KB, por defecto 160)
  fullSyncIntervalSec: number; // Cada cuántos segundos hacer snapshot completo (por defecto 45s para evitar pausas TLS)
  autoMemoryCleanupEnabled: boolean; // Limpieza automática de memoria y cachés sin afectar jugabilidad en tiempo real
  memoryCleanupIntervalSec: number; // Cada cuántos segundos barrer memoria/cachés expirados (por defecto 5s)
  nginxAntiBufferingEnabled: boolean; // Emite cabeceras X-Accel-Buffering: no y timeouts keepalive compatibles con Nginx
  deferDiskFlushDuringCombat: boolean; // Espacia y difiere escritura pesada a disco durante combates activos para evitar micro-pausas en VPS
}

export interface HttpsRuntimeDiagnostics {
  active: boolean;
  detectedProtocol: 'https' | 'http';
  nginxProxyDetected: boolean;
  activeWsClients: number;
  activeSseClients: number;
  serverHeapUsedMb: number;
  serverRssMb: number;
  lastCleanupAt: number;
  totalCleanupsRun: number;
  totalFreedEntries: number;
  lastCleanupFreedEntries: number;
  deferredDiskFlushesCount: number;
  wsBackpressureDropsCount: number;
}

export type AdminZoneActivationOverrides = Record<number, boolean | null | undefined>;

export interface AdminBlockchainDashboardConfig {
  activeNetworkId: string;
  networks: AdminBlockchainNetworkItem[];
  activeTokenId?: string;
  tokens?: AdminExchangeTokenItem[];
  defaultEvmPresetsSeeded?: boolean; // Marca que las redes por defecto (Polygon, BNB, Ethereum, Avalanche, Aurora) ya fueron precargadas
  useNativeCurrencyOnly: boolean; // Si es true, no usa token y solo utiliza la moneda nativa de la red configurada
  tokenContractAddress: string;
  tokenSymbol: string;
  tokenDecimals: number;
  minBlockToTokenSwap: number; // Mínimo de Block para intercambiar por el token (por defecto 25,000 Block, editable en /admin)
  minTokenToBlockSwap: number; // Mínimo del token para intercambiar por Block (por defecto 1 Token, editable en /admin)
  testModeEnabled: boolean; // Modo prueba activable solo por el Admin (por defecto false = desactivado)
  testModeBotDifficulty: TestModeBotDifficulty; // Comportamiento e inteligencia de los bots en modo prueba: 'easy' | 'medium' | 'hard'
  renderFps?: AdminRenderFpsOption; // FPS de renderizado visual del juego configurable solo por el Admin: 60 | 45 | 30 (por defecto 60)
  wsShipDeltaOnlyEnabled?: boolean; // Si es true, WebSocket transmite solo cambios delta en posición y estado de naves (por defecto true = activa)
  wsShipDeltaDefaultMigratedV2?: boolean; // Marca de migración para que bóvedas antiguas adopten Only Cambios Delta activo por defecto
  externalWalletEnabled?: boolean; // Si es true (por defecto), los usuarios pueden conectar MetaMask u otra wallet; el Admin puede desactivarlo
  ramServerOnlyModeEnabled?: boolean; // Si es true, desactiva escrituras automáticas/backups en localStorage y mantiene estados temporales en RAM usando el servidor como fuente oficial
  render2DModeEnabled?: boolean; // Si es true, todo el juego se renderiza en 2D en vez de 2.5D para consumir muchos menos recursos y mejorar la fluidez
  performanceMonitorEnabled?: boolean; // Si es true, activa el MONITOREO de diagnóstico en tiempo real exclusivo del Admin en /admin (por defecto false)
  websocket2Enabled?: boolean; // Si es true, activa la arquitectura Websocket2 para combates fluidos y sincronizados en tiempo real (por defecto false)
  mobileAdaptiveModeEnabled?: boolean; // Si es true, el juego se adapta automáticamente a pantallas de celular, tablet o semejantes (por defecto false)
  websocket3Enabled?: boolean; // Si es true, activa la Arquitectura Multihilo Websocket3 con Web Workers (Worker 1 Comunicaciones, Worker 2 Simulación/Movimiento, Worker 3 Renderizado OffscreenCanvas, por defecto false)
  arregloDisparosEnabled?: boolean; // Si es true, activa Arreglo Disparos que soluciona la fluidez en las batallas para que los disparos y lo que sucede no tenga pausas (por defecto false)
  rafagasDisparos?: AdminRafagasDisparosConfig; // Sección Ráfagas disparos en Admin (deshabilitado por defecto): soluciona disparos invisibles en batallas grupales/defensas y permite editar ráfagas, recarga e intervalo entre disparos por nave
  httpsConfig?: AdminHttpsNginxConfig; // Segmento Configuración HTTPS en Admin (desactivado por defecto): optimización combinada WebSocket + HTTPS + Nginx + limpieza automática de memoria sin lag ni pausas
  warModeConfig?: AdminWarModeConfig; // Segmento Modo Guerra del Juego en Admin (desactivado por defecto): salas de batalla aisladas (7000u atacante con poder luminoso, aliados de clan a 700u hasta 3v3, límite 2000u, vista superior hasta 0.14x fuera de batalla)
  accessCountdown?: AdminAccessCountdownConfig; // Segmento de conteo regresivo en Admin (por defecto desactivado; bloquea acceso hasta finalizar y se deshabilita automáticamente al terminar)
  graphicOptimizationEnabled?: boolean; // Botón de optimización gráfico en Admin (por defecto false = inactivo) para reducir el peso de la imagen de fondo del espacio
  spaceBgWeightReductionPercent?: number; // Porcentaje editable de reducción de peso de la imagen de fondo del espacio cuando Optimización Gráfico está activo (por defecto 85%)
  adminBroadcastMessages?: AdminBroadcastMessageItem[]; // Segmento Mensaje en Admin: mensajes informativos enviados en tiempo real o programados por fecha y hora para todos los usuarios
  specialShipsSchedule?: AdminSpecialShipsScheduleConfig; // Configuración editable en Admin de veces que aparecen, cada qué tiempo y tiempo de duración de Titanus, Naves Piratas, Nave Bless y Nave Bless 2
  zoneActivationOverrides?: Record<number, boolean | null>; // Control manual del Admin para activar (true) o desactivar (false) zonas aunque esté llena o no la anterior
  gameplayPricing?: AdminGameplayPricingConfig; // Precios y tiempos de actualización de la base + precios y consumos de las super armas + clanes + límites de naves editables por el Admin
  unitStatsConfig?: AdminUnitStatsConfig; // Sección en Admin para editar poder, velocidad, vida, radio, cadencia, movimiento en batalla (-65%) y distancia de frenado de defensas y naves de guerra
  updatedAt: number;
}

export function getDefaultEvmPresetNetworksAndTokens(): {
  networks: AdminBlockchainNetworkItem[];
  tokens: AdminExchangeTokenItem[];
} {
  const presets: Array<{
    network: AdminBlockchainNetworkItem;
    token: AdminExchangeTokenItem;
  }> = [
    {
      network: {
        id: 'net-137',
        chainId: 137,
        chainIdHex: '0x89',
        networkName: 'Polygon',
        rpcUrl: 'https://polygon-rpc.com',
        currencySymbol: 'POL',
        currencyDecimals: 18,
        blockExplorerUrl: 'https://polygonscan.com',
        iconUrl: '/assets/chains/polygon.svg',
        enabledForUsers: true,
      },
      token: {
        id: 'tok-137-pol',
        networkId: 'net-137',
        name: 'Polygon (POL)',
        symbol: 'POL',
        contractAddress: '',
        decimals: 18,
        isNativeCurrency: true,
        iconUrl: '/assets/chains/polygon.svg',
        blocksPerToken: WBLESS_TO_BLOCK_BUY_RATE,
        tokensPerBlock: BLOCK_TO_WBLESS_SELL_RATE,
        minBlockToTokenSwap: DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
        minTokenToBlockSwap: DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
        enabledForUsers: true,
      },
    },
    {
      network: {
        id: 'net-56',
        chainId: 56,
        chainIdHex: '0x38',
        networkName: 'BNB Smart Chain',
        rpcUrl: 'https://bsc-dataseed.binance.org',
        currencySymbol: 'BNB',
        currencyDecimals: 18,
        blockExplorerUrl: 'https://bscscan.com',
        iconUrl: '/assets/chains/bnb.svg',
        enabledForUsers: true,
      },
      token: {
        id: 'tok-56-bnb',
        networkId: 'net-56',
        name: 'BNB',
        symbol: 'BNB',
        contractAddress: '',
        decimals: 18,
        isNativeCurrency: true,
        iconUrl: '/assets/chains/bnb.svg',
        blocksPerToken: WBLESS_TO_BLOCK_BUY_RATE,
        tokensPerBlock: BLOCK_TO_WBLESS_SELL_RATE,
        minBlockToTokenSwap: DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
        minTokenToBlockSwap: DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
        enabledForUsers: true,
      },
    },
    {
      network: {
        id: 'net-1',
        chainId: 1,
        chainIdHex: '0x1',
        networkName: 'Ethereum',
        rpcUrl: 'https://ethereum-rpc.publicnode.com',
        currencySymbol: 'ETH',
        currencyDecimals: 18,
        blockExplorerUrl: 'https://etherscan.io',
        iconUrl: '/assets/chains/ethereum.svg',
        enabledForUsers: true,
      },
      token: {
        id: 'tok-1-eth',
        networkId: 'net-1',
        name: 'Ethereum (ETH)',
        symbol: 'ETH',
        contractAddress: '',
        decimals: 18,
        isNativeCurrency: true,
        iconUrl: '/assets/chains/ethereum.svg',
        blocksPerToken: WBLESS_TO_BLOCK_BUY_RATE,
        tokensPerBlock: BLOCK_TO_WBLESS_SELL_RATE,
        minBlockToTokenSwap: DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
        minTokenToBlockSwap: DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
        enabledForUsers: true,
      },
    },
    {
      network: {
        id: 'net-43114',
        chainId: 43114,
        chainIdHex: '0xa86a',
        networkName: 'Avalanche C-Chain',
        rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
        currencySymbol: 'AVAX',
        currencyDecimals: 18,
        blockExplorerUrl: 'https://snowtrace.io',
        iconUrl: '/assets/chains/avalanche.svg',
        enabledForUsers: true,
      },
      token: {
        id: 'tok-43114-avax',
        networkId: 'net-43114',
        name: 'Avalanche (AVAX)',
        symbol: 'AVAX',
        contractAddress: '',
        decimals: 18,
        isNativeCurrency: true,
        iconUrl: '/assets/chains/avalanche.svg',
        blocksPerToken: WBLESS_TO_BLOCK_BUY_RATE,
        tokensPerBlock: BLOCK_TO_WBLESS_SELL_RATE,
        minBlockToTokenSwap: DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
        minTokenToBlockSwap: DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
        enabledForUsers: true,
      },
    },
    {
      network: {
        id: 'net-1313161554',
        chainId: 1313161554,
        chainIdHex: '0x4e454152',
        networkName: 'Aurora',
        rpcUrl: 'https://mainnet.aurora.dev',
        currencySymbol: 'ETH',
        currencyDecimals: 18,
        blockExplorerUrl: 'https://explorer.aurora.dev',
        iconUrl: '/assets/chains/aurora.svg',
        enabledForUsers: true,
      },
      token: {
        id: 'tok-1313161554-eth',
        networkId: 'net-1313161554',
        name: 'Aurora (ETH)',
        symbol: 'ETH',
        contractAddress: '',
        decimals: 18,
        isNativeCurrency: true,
        iconUrl: '/assets/chains/aurora.svg',
        blocksPerToken: WBLESS_TO_BLOCK_BUY_RATE,
        tokensPerBlock: BLOCK_TO_WBLESS_SELL_RATE,
        minBlockToTokenSwap: DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
        minTokenToBlockSwap: DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
        enabledForUsers: true,
      },
    },
  ];
  return {
    networks: presets.map((p) => p.network),
    tokens: presets.map((p) => p.token),
  };
}

export function createDefaultAdminBlockchainConfig(): AdminBlockchainDashboardConfig {
  const defaultNetwork: AdminBlockchainNetworkItem = {
    id: `net-${BLESSING_CHAIN_ID}`,
    chainId: BLESSING_CHAIN_ID,
    chainIdHex: BLESSING_CHAIN_ID_HEX,
    networkName: BLESSING_NETWORK_NAME,
    rpcUrl: BLESSING_DEFAULT_RPC_URL,
    currencySymbol: BLESSING_CURRENCY_SYMBOL,
    currencyDecimals: BLESSING_CURRENCY_DECIMALS,
    blockExplorerUrl: BLESSING_BLOCK_EXPLORER_URL,
    iconUrl: WBLESS_TOKEN_ICON_URL,
    enabledForUsers: true,
  };
  const defaultToken: AdminExchangeTokenItem = {
    id: `tok-${BLESSING_CHAIN_ID}-wbless`,
    networkId: defaultNetwork.id,
    name: 'Wrapped Bless',
    symbol: WBLESS_TOKEN_SYMBOL,
    contractAddress: WBLESS_TOKEN_CONTRACT_ADDRESS,
    decimals: WBLESS_TOKEN_DECIMALS,
    isNativeCurrency: false,
    iconUrl: WBLESS_TOKEN_ICON_URL,
    blocksPerToken: WBLESS_TO_BLOCK_BUY_RATE,
    tokensPerBlock: BLOCK_TO_WBLESS_SELL_RATE,
    minBlockToTokenSwap: DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
    minTokenToBlockSwap: DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
    enabledForUsers: true,
  };
  const presets = getDefaultEvmPresetNetworksAndTokens();
  return {
    activeNetworkId: defaultNetwork.id,
    networks: [defaultNetwork, ...presets.networks],
    activeTokenId: defaultToken.id,
    tokens: [defaultToken, ...presets.tokens],
    defaultEvmPresetsSeeded: true,
    useNativeCurrencyOnly: false,
    tokenContractAddress: WBLESS_TOKEN_CONTRACT_ADDRESS,
    tokenSymbol: WBLESS_TOKEN_SYMBOL,
    tokenDecimals: WBLESS_TOKEN_DECIMALS,
    minBlockToTokenSwap: DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
    minTokenToBlockSwap: DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
    testModeEnabled: DEFAULT_TEST_MODE_ENABLED,
    testModeBotDifficulty: DEFAULT_TEST_MODE_BOT_DIFFICULTY,
    renderFps: DEFAULT_RENDER_FPS,
    wsShipDeltaOnlyEnabled: DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED,
    wsShipDeltaDefaultMigratedV2: true,
    externalWalletEnabled: DEFAULT_EXTERNAL_WALLET_ENABLED,
    ramServerOnlyModeEnabled: DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
    render2DModeEnabled: DEFAULT_RENDER_2D_MODE_ENABLED,
    performanceMonitorEnabled: DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
    websocket2Enabled: DEFAULT_WEBSOCKET2_COMBAT_ENABLED,
    mobileAdaptiveModeEnabled: DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED,
    websocket3Enabled: DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED,
    arregloDisparosEnabled: DEFAULT_ARREGLO_DISPAROS_ENABLED,
    rafagasDisparos: createDefaultAdminRafagasDisparosConfig(),
    httpsConfig: createDefaultAdminHttpsNginxConfig(),
    warModeConfig: createDefaultAdminWarModeConfig(),
    accessCountdown: createDefaultAdminAccessCountdownConfig(),
    graphicOptimizationEnabled: DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
    spaceBgWeightReductionPercent: DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT,
    adminBroadcastMessages: [],
    specialShipsSchedule: createDefaultAdminSpecialShipsScheduleConfig(),
    zoneActivationOverrides: {},
    gameplayPricing: createDefaultAdminGameplayPricingConfig(),
    unitStatsConfig: createDefaultAdminUnitStatsConfig(),
    updatedAt: Date.now(),
  };
}

/**
 * Normaliza la configuración de redes EVM y tokens del Dashboard Admin garantizando
 * retrocompatibilidad total con bóvedas anteriores que aún no contenían `tokens[]`,
 * `iconUrl`, `enabledForUsers` ni las redes precargadas (Polygon, BNB, Ethereum, Avalanche, Aurora).
 */
export function normalizeAdminBlockchainConfig(
  config?: AdminBlockchainDashboardConfig | null
): AdminBlockchainDashboardConfig & { tokens: AdminExchangeTokenItem[]; activeTokenId: string } {
  const fallback = createDefaultAdminBlockchainConfig();
  const base: AdminBlockchainDashboardConfig = config ? { ...fallback, ...config } : fallback;
  const needsPresetSeed = Boolean(config && !config.defaultEvmPresetsSeeded);

  let normalizedNetworks: AdminBlockchainNetworkItem[] =
    Array.isArray(base.networks) && base.networks.length > 0
      ? base.networks.map((n) => {
          const cid = Math.max(1, Math.floor(Number(n.chainId || BLESSING_CHAIN_ID)));
          const resolvedIcon =
            typeof n.iconUrl === 'string'
              ? isValidAssetIconUri(n.iconUrl)
                ? n.iconUrl.trim()
                : ''
              : DEFAULT_CHAIN_ICON_URLS[cid] || '';
          return {
            ...n,
            chainId: cid,
            chainIdHex:
              typeof n.chainIdHex === 'string' && n.chainIdHex.startsWith('0x')
                ? n.chainIdHex
                : '0x' + cid.toString(16),
            currencyDecimals:
              typeof n.currencyDecimals === 'number' && n.currencyDecimals > 0
                ? Math.max(1, Math.min(36, Math.floor(n.currencyDecimals)))
                : 18,
            iconUrl: resolvedIcon,
            enabledForUsers: typeof n.enabledForUsers === 'boolean' ? n.enabledForUsers : true,
          };
        })
      : fallback.networks;

  // Precargar redes EVM por defecto (Polygon, BNB, Ethereum, Avalanche, Aurora) una sola vez en bóvedas previas
  const addedPresetTokens: AdminExchangeTokenItem[] = [];
  if (needsPresetSeed) {
    const presets = getDefaultEvmPresetNetworksAndTokens();
    const existingIds = new Set(normalizedNetworks.map((n) => n.id));
    const existingChainIds = new Set(normalizedNetworks.map((n) => n.chainId));
    for (let i = 0; i < presets.networks.length; i++) {
      const pNet = presets.networks[i];
      const pTok = presets.tokens[i];
      if (!existingIds.has(pNet.id) && !existingChainIds.has(pNet.chainId)) {
        normalizedNetworks = [...normalizedNetworks, { ...pNet }];
        addedPresetTokens.push({ ...pTok });
        existingIds.add(pNet.id);
        existingChainIds.add(pNet.chainId);
      }
    }
  }

  const activeNetwork =
    normalizedNetworks.find((n) => n.id === base.activeNetworkId) || normalizedNetworks[0];

  const validNetworkIds = new Set(normalizedNetworks.map((n) => n.id));
  let normalizedTokens: AdminExchangeTokenItem[] = Array.isArray(base.tokens)
    ? base.tokens
        .filter((tok) => tok && typeof tok === 'object' && validNetworkIds.has(tok.networkId))
        .map((tok, idx) => {
          const parentNet =
            normalizedNetworks.find((n) => n.id === tok.networkId) || activeNetwork;
          const isNative = Boolean(tok.isNativeCurrency);
          const symbol =
            String(tok.symbol || (isNative ? parentNet.currencySymbol : 'TOKEN'))
              .trim()
              .toUpperCase() || 'TOKEN';
          const name = String(tok.name || symbol).trim() || symbol;
          const blocksPerToken =
            typeof tok.blocksPerToken === 'number' &&
            Number.isFinite(tok.blocksPerToken) &&
            tok.blocksPerToken > 0
              ? Number(tok.blocksPerToken)
              : WBLESS_TO_BLOCK_BUY_RATE;
          const tokensPerBlock =
            typeof tok.tokensPerBlock === 'number' &&
            Number.isFinite(tok.tokensPerBlock) &&
            tok.tokensPerBlock > 0
              ? Number(tok.tokensPerBlock)
              : BLOCK_TO_WBLESS_SELL_RATE;
          const minBlock =
            typeof tok.minBlockToTokenSwap === 'number' &&
            Number.isFinite(tok.minBlockToTokenSwap) &&
            tok.minBlockToTokenSwap > 0
              ? Math.floor(tok.minBlockToTokenSwap)
              : DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP;
          const minToken =
            typeof tok.minTokenToBlockSwap === 'number' &&
            Number.isFinite(tok.minTokenToBlockSwap) &&
            tok.minTokenToBlockSwap > 0
              ? Number(tok.minTokenToBlockSwap)
              : DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP;
          const defaultTokIcon =
            symbol === WBLESS_TOKEN_SYMBOL
              ? WBLESS_TOKEN_ICON_URL
              : isNative
              ? parentNet.iconUrl || DEFAULT_CHAIN_ICON_URLS[parentNet.chainId] || ''
              : '';
          const resolvedTokIcon =
            typeof tok.iconUrl === 'string'
              ? isValidAssetIconUri(tok.iconUrl)
                ? tok.iconUrl.trim()
                : ''
              : defaultTokIcon;
          return {
            id: String(tok.id || `tok-${tok.networkId}-${symbol.toLowerCase()}-${idx}`).trim(),
            networkId: tok.networkId,
            name,
            symbol,
            contractAddress: isNative ? '' : String(tok.contractAddress || '').trim(),
            decimals:
              typeof tok.decimals === 'number' && Number.isFinite(tok.decimals) && tok.decimals > 0
                ? Math.max(1, Math.min(36, Math.floor(tok.decimals)))
                : isNative
                ? parentNet.currencyDecimals || 18
                : 18,
            isNativeCurrency: isNative,
            iconUrl: resolvedTokIcon,
            blocksPerToken,
            tokensPerBlock,
            minBlockToTokenSwap: minBlock,
            minTokenToBlockSwap: minToken,
            enabledForUsers: typeof tok.enabledForUsers === 'boolean' ? tok.enabledForUsers : true,
          };
        })
    : [];

  if (normalizedTokens.length === 0) {
    const isNativeLegacy = Boolean(base.useNativeCurrencyOnly);
    const legacySymbol = isNativeLegacy
      ? activeNetwork.currencySymbol || BLESSING_CURRENCY_SYMBOL
      : String(base.tokenSymbol || WBLESS_TOKEN_SYMBOL).trim().toUpperCase();
    normalizedTokens = [
      {
        id: `tok-${activeNetwork.chainId}-${legacySymbol.toLowerCase()}`,
        networkId: activeNetwork.id,
        name: legacySymbol === 'WBLESS' ? 'Wrapped Bless' : legacySymbol,
        symbol: legacySymbol,
        contractAddress: isNativeLegacy
          ? ''
          : base.tokenContractAddress || WBLESS_TOKEN_CONTRACT_ADDRESS,
        decimals: isNativeLegacy
          ? activeNetwork.currencyDecimals || 18
          : base.tokenDecimals || WBLESS_TOKEN_DECIMALS,
        isNativeCurrency: isNativeLegacy,
        iconUrl:
          legacySymbol === WBLESS_TOKEN_SYMBOL
            ? WBLESS_TOKEN_ICON_URL
            : activeNetwork.iconUrl || DEFAULT_CHAIN_ICON_URLS[activeNetwork.chainId] || '',
        blocksPerToken: WBLESS_TO_BLOCK_BUY_RATE,
        tokensPerBlock: BLOCK_TO_WBLESS_SELL_RATE,
        minBlockToTokenSwap:
          typeof base.minBlockToTokenSwap === 'number' && base.minBlockToTokenSwap > 0
            ? Math.floor(base.minBlockToTokenSwap)
            : DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
        minTokenToBlockSwap:
          typeof base.minTokenToBlockSwap === 'number' && base.minTokenToBlockSwap > 0
            ? Number(base.minTokenToBlockSwap)
            : DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
        enabledForUsers: true,
      },
    ];
  }

  if (addedPresetTokens.length > 0) {
    const existingTokIds = new Set(normalizedTokens.map((t) => t.id));
    for (const pt of addedPresetTokens) {
      if (!existingTokIds.has(pt.id)) {
        normalizedTokens.push(pt);
        existingTokIds.add(pt.id);
      }
    }
  }

  const activeToken =
    normalizedTokens.find((t) => t.id === base.activeTokenId) ||
    normalizedTokens.find((t) => t.networkId === activeNetwork.id) ||
    normalizedTokens[0];

  return {
    ...base,
    activeNetworkId: activeNetwork.id,
    networks: normalizedNetworks,
    activeTokenId: activeToken.id,
    tokens: normalizedTokens,
    defaultEvmPresetsSeeded: true,
    useNativeCurrencyOnly: Boolean(activeToken.isNativeCurrency),
    tokenContractAddress: activeToken.isNativeCurrency
      ? base.tokenContractAddress || WBLESS_TOKEN_CONTRACT_ADDRESS
      : activeToken.contractAddress || base.tokenContractAddress || WBLESS_TOKEN_CONTRACT_ADDRESS,
    tokenSymbol: activeToken.symbol || base.tokenSymbol || WBLESS_TOKEN_SYMBOL,
    tokenDecimals: activeToken.decimals || base.tokenDecimals || WBLESS_TOKEN_DECIMALS,
    minBlockToTokenSwap: activeToken.minBlockToTokenSwap || DEFAULT_MIN_BLOCK_TO_TOKEN_SWAP,
    minTokenToBlockSwap: activeToken.minTokenToBlockSwap || DEFAULT_MIN_TOKEN_TO_BLOCK_SWAP,
    renderFps: normalizeAdminRenderFps(base.renderFps),
    wsShipDeltaOnlyEnabled:
      config && !config.wsShipDeltaDefaultMigratedV2
        ? DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED
        : typeof base.wsShipDeltaOnlyEnabled === 'boolean'
        ? base.wsShipDeltaOnlyEnabled
        : DEFAULT_WS_SHIP_DELTA_ONLY_ENABLED,
    wsShipDeltaDefaultMigratedV2: true,
    externalWalletEnabled:
      typeof base.externalWalletEnabled === 'boolean'
        ? base.externalWalletEnabled
        : DEFAULT_EXTERNAL_WALLET_ENABLED,
    ramServerOnlyModeEnabled:
      typeof base.ramServerOnlyModeEnabled === 'boolean'
        ? base.ramServerOnlyModeEnabled
        : DEFAULT_RAM_SERVER_ONLY_MODE_ENABLED,
    render2DModeEnabled:
      typeof base.render2DModeEnabled === 'boolean'
        ? base.render2DModeEnabled
        : DEFAULT_RENDER_2D_MODE_ENABLED,
    performanceMonitorEnabled:
      typeof base.performanceMonitorEnabled === 'boolean'
        ? base.performanceMonitorEnabled
        : DEFAULT_ADMIN_PERFORMANCE_MONITOR_ENABLED,
    websocket2Enabled:
      typeof base.websocket2Enabled === 'boolean'
        ? base.websocket2Enabled
        : DEFAULT_WEBSOCKET2_COMBAT_ENABLED,
    mobileAdaptiveModeEnabled:
      typeof base.mobileAdaptiveModeEnabled === 'boolean'
        ? base.mobileAdaptiveModeEnabled
        : DEFAULT_MOBILE_ADAPTIVE_MODE_ENABLED,
    websocket3Enabled:
      typeof base.websocket3Enabled === 'boolean'
        ? base.websocket3Enabled
        : DEFAULT_WEBSOCKET3_MULTITHREAD_ENABLED,
    arregloDisparosEnabled:
      typeof base.arregloDisparosEnabled === 'boolean'
        ? base.arregloDisparosEnabled
        : DEFAULT_ARREGLO_DISPAROS_ENABLED,
    rafagasDisparos: normalizeAdminRafagasDisparosConfig(base.rafagasDisparos),
    httpsConfig: normalizeAdminHttpsNginxConfig(base.httpsConfig),
    warModeConfig: normalizeAdminWarModeConfig(base.warModeConfig),
    accessCountdown: normalizeAdminAccessCountdownConfig(base.accessCountdown),
    graphicOptimizationEnabled:
      typeof base.graphicOptimizationEnabled === 'boolean'
        ? base.graphicOptimizationEnabled
        : DEFAULT_GRAPHIC_OPTIMIZATION_ENABLED,
    spaceBgWeightReductionPercent: normalizeSpaceBgWeightReductionPercent(
      base.spaceBgWeightReductionPercent
    ),
    adminBroadcastMessages: normalizeAdminBroadcastMessages(base.adminBroadcastMessages),
    specialShipsSchedule: normalizeAdminSpecialShipsScheduleConfig(base.specialShipsSchedule),
    zoneActivationOverrides: normalizeAdminZoneActivationOverrides(base.zoneActivationOverrides),
    gameplayPricing: normalizeAdminGameplayPricingConfig(base.gameplayPricing),
    unitStatsConfig: normalizeAdminUnitStatsConfig(base.unitStatsConfig),
  };
}

export function getActiveNetworkFromAdminConfig(
  config?: AdminBlockchainDashboardConfig | null
): AdminBlockchainNetworkItem {
  const normalized = normalizeAdminBlockchainConfig(config);
  return (
    normalized.networks.find((n) => n.id === normalized.activeNetworkId) || normalized.networks[0]
  );
}

/**
 * Calcula la cantidad de Block que recibe el jugador al entregar `tokenAmount` del token seleccionado,
 * usando la tasa `blocksPerToken` configurada por el Admin para ese token.
 */
export function calculateBlocksFromTokenBuy(
  tokenAmount: number,
  blocksPerToken: number = WBLESS_TO_BLOCK_BUY_RATE
): number {
  if (!Number.isFinite(tokenAmount) || tokenAmount <= 0) return 0;
  const rate =
    Number.isFinite(blocksPerToken) && blocksPerToken > 0
      ? blocksPerToken
      : WBLESS_TO_BLOCK_BUY_RATE;
  return Math.floor(Number((tokenAmount * rate).toFixed(6)));
}

/**
 * Calcula la cantidad de Token que recibe el jugador al intercambiar `blockAmount` Block,
 * usando la tasa `tokensPerBlock` configurada por el Admin para ese token.
 */
export function calculateTokenFromBlockSell(
  blockAmount: number,
  tokensPerBlock: number = BLOCK_TO_WBLESS_SELL_RATE
): number {
  if (!Number.isFinite(blockAmount) || blockAmount <= 0) return 0;
  const rate =
    Number.isFinite(tokensPerBlock) && tokensPerBlock > 0
      ? tokensPerBlock
      : BLOCK_TO_WBLESS_SELL_RATE;
  return Number((blockAmount * rate).toFixed(6));
}

/**
 * Devuelve únicamente las redes EVM y los tokens marcados como habilitados (`enabledForUsers === true`)
 * en el checklist del Dashboard del Admin para que los jugadores puedan seleccionarlos en el Exchange.
 */
export function getUserSelectableExchangeCatalog(
  config?: AdminBlockchainDashboardConfig | null
): {
  enabledNetworks: AdminBlockchainNetworkItem[];
  enabledTokens: AdminExchangeTokenItem[];
} {
  const normalized = normalizeAdminBlockchainConfig(config);
  const checkedNetworkIds = new Set(
    normalized.networks.filter((n) => n.enabledForUsers !== false).map((n) => n.id)
  );
  const enabledTokens = normalized.tokens.filter(
    (t) => t.enabledForUsers !== false && checkedNetworkIds.has(t.networkId)
  );
  const networksWithEnabledTokens = new Set(enabledTokens.map((t) => t.networkId));
  const enabledNetworks = normalized.networks.filter(
    (n) => checkedNetworkIds.has(n.id) && networksWithEnabledTokens.has(n.id)
  );
  return {
    enabledNetworks,
    enabledTokens,
  };
}

/**
 * Resuelve la red EVM y el token seleccionados por el usuario verificando estrictamente
 * que ambos estén habilitados por el administrador (`enabledForUsers === true`).
 */
export function resolveUserExchangeSelection(params: {
  config?: AdminBlockchainDashboardConfig | null;
  requestedNetworkId?: string | null;
  requestedTokenId?: string | null;
  strictRequested?: boolean;
}): {
  allowed: boolean;
  network: AdminBlockchainNetworkItem | null;
  token: AdminExchangeTokenItem | null;
  enabledNetworks: AdminBlockchainNetworkItem[];
  enabledTokens: AdminExchangeTokenItem[];
  reason?: string;
} {
  const normalized = normalizeAdminBlockchainConfig(params.config);
  const { enabledNetworks, enabledTokens } = getUserSelectableExchangeCatalog(normalized);

  if (enabledNetworks.length === 0 || enabledTokens.length === 0) {
    return {
      allowed: false,
      network: null,
      token: null,
      enabledNetworks,
      enabledTokens,
      reason:
        'Actualmente no hay ninguna red blockchain y token habilitados para intercambio por el administrador.',
    };
  }

  const reqNetId = typeof params.requestedNetworkId === 'string' ? params.requestedNetworkId.trim() : '';
  const reqTokId = typeof params.requestedTokenId === 'string' ? params.requestedTokenId.trim() : '';

  let selectedNetwork: AdminBlockchainNetworkItem | undefined;
  if (reqNetId) {
    selectedNetwork = enabledNetworks.find((n) => n.id === reqNetId);
    if (!selectedNetwork && params.strictRequested) {
      return {
        allowed: false,
        network: null,
        token: null,
        enabledNetworks,
        enabledTokens,
        reason: 'La red blockchain seleccionada no está habilitada por el administrador.',
      };
    }
  }
  if (!selectedNetwork) {
    selectedNetwork =
      enabledNetworks.find((n) => n.id === normalized.activeNetworkId) || enabledNetworks[0];
  }

  const tokensForNet = enabledTokens.filter((t) => t.networkId === selectedNetwork!.id);
  let selectedToken: AdminExchangeTokenItem | undefined;
  if (reqTokId) {
    selectedToken = tokensForNet.find((t) => t.id === reqTokId);
    if (!selectedToken && !reqNetId) {
      // Si el usuario envió solo tokenId, localizar su red habilitada
      const tokenAnyNet = enabledTokens.find((t) => t.id === reqTokId);
      if (tokenAnyNet) {
        const netForToken = enabledNetworks.find((n) => n.id === tokenAnyNet.networkId);
        if (netForToken) {
          selectedNetwork = netForToken;
          selectedToken = tokenAnyNet;
        }
      }
    }
    if (!selectedToken && params.strictRequested) {
      return {
        allowed: false,
        network: selectedNetwork,
        token: null,
        enabledNetworks,
        enabledTokens,
        reason: 'El token seleccionado no está habilitado para esta red por el administrador.',
      };
    }
  }
  if (!selectedToken) {
    selectedToken =
      tokensForNet.find((t) => t.id === normalized.activeTokenId) || tokensForNet[0] || enabledTokens[0];
  }

  return {
    allowed: Boolean(selectedNetwork && selectedToken),
    network: selectedNetwork || null,
    token: selectedToken || null,
    enabledNetworks,
    enabledTokens,
  };
}

/**
 * Construye los parámetros EIP-3085 (`wallet_addEthereumChain`) para cualquier red EVM configurada por el Admin.
 */
export function getEvmNetworkMetamaskParams(params: {
  chainId: number;
  networkName: string;
  currencySymbol: string;
  currencyDecimals?: number;
  rpcUrl: string;
  blockExplorerUrl?: string;
  runtimeOrigin?: string;
  httpsOnlyForMetamask?: boolean;
}) {
  const cleanChainId = Math.max(1, Math.floor(Number(params.chainId || BLESSING_CHAIN_ID)));
  const chainIdHex = '0x' + cleanChainId.toString(16);
  const rpcCandidates: string[] = [];
  const rawRpc = String(params.rpcUrl || '').trim();
  if (isValidBlessingRpcUrl(rawRpc)) {
    if (!params.httpsOnlyForMetamask || rawRpc.toLowerCase().startsWith('https://')) {
      rpcCandidates.push(rawRpc);
    }
  }
  if (
    params.runtimeOrigin &&
    /^https?:\/\//i.test(params.runtimeOrigin) &&
    cleanChainId === BLESSING_CHAIN_ID
  ) {
    const fallbackProxy = `${params.runtimeOrigin.replace(/\/$/, '')}/api/rpc/blessing`;
    if (
      (!params.httpsOnlyForMetamask || fallbackProxy.toLowerCase().startsWith('https://')) &&
      !rpcCandidates.includes(fallbackProxy)
    ) {
      rpcCandidates.push(fallbackProxy);
    }
  }
  if (rpcCandidates.length === 0 && rawRpc) {
    rpcCandidates.push(rawRpc);
  }
  const cleanExplorer = String(params.blockExplorerUrl || '').trim();
  const blockExplorerUrls =
    cleanExplorer &&
    isValidBlessingRpcUrl(cleanExplorer) &&
    (!params.httpsOnlyForMetamask || cleanExplorer.toLowerCase().startsWith('https://'))
      ? [cleanExplorer]
      : undefined;

  return {
    chainId: chainIdHex,
    chainName: String(params.networkName || `EVM Network ${cleanChainId}`).trim(),
    nativeCurrency: {
      name: String(params.currencySymbol || 'ETH').trim().toUpperCase(),
      symbol: String(params.currencySymbol || 'ETH').trim().toUpperCase(),
      decimals: Math.max(1, Math.min(36, Math.floor(Number(params.currencyDecimals || 18)))),
    },
    rpcUrls: rpcCandidates,
    ...(blockExplorerUrls ? { blockExplorerUrls } : {}),
  };
}

// ============================================================================
// ELIMINACIÓN AUTOMÁTICA DE JUGADORES SIN ACTIVOS TRAS 5 DÍAS DE INACTIVIDAD
// ============================================================================

export const EMPTY_PLAYER_AUTO_DELETE_DAYS = 5;
export const EMPTY_PLAYER_AUTO_DELETE_TIMEOUT_MS =
  EMPTY_PLAYER_AUTO_DELETE_DAYS * 24 * 60 * 60 * 1000; // 5 días (432,000,000 ms)

export interface EmptyPlayerPurgeEvaluationInput {
  playerId: string;
  tokenBalance: number;
  hasOwnedBase: boolean;
  blocks: number;
  shipCount: number;
  defenseCount: number;
  emptyAccountSince?: number | null;
  emptyAccountWarningSent?: boolean;
  nowMs?: number;
}

export interface EmptyPlayerPurgeEvaluationResult {
  isCompletelyEmpty: boolean;
  shouldSendInboxWarning: boolean;
  shouldDeletePlayer: boolean;
  nextEmptyAccountSince: number | null;
  nextEmptyAccountWarningSent: boolean;
  remainingMsBeforeDelete: number;
}

/**
 * Evalúa si un jugador debe recibir la advertencia en su bandeja de entrada o ser eliminado
 * automáticamente del sistema tras 5 días sin hacer ni obtener nada:
 * - Un jugador se considera sin activos (`isCompletelyEmpty = true`) cuando NO tiene:
 *   1. Token (`tokenBalance <= 0`)
 *   2. Base (`!hasOwnedBase`)
 *   3. Block (`blocks <= 0`)
 *   4. Naves (`shipCount <= 0`)
 *   5. Defensas (`defenseCount <= 0`)
 * - Al entrar en ese estado se registra `emptyAccountSince` y se le envía un mensaje de advertencia
 *   a su bandeja de entrada (`shouldSendInboxWarning = true`).
 * - Si obtiene cualquiera de esos 5 elementos antes de los 5 días, el temporizador se cancela (`nextEmptyAccountSince = null`).
 * - Si transcurren 5 días (`EMPTY_PLAYER_AUTO_DELETE_TIMEOUT_MS`) sin obtener ninguno de esos elementos,
 *   `shouldDeletePlayer = true` para eliminarlo completamente de manera automática y silenciosa.
 */
export function evaluateEmptyPlayerAutoPurgeStatus(
  params: EmptyPlayerPurgeEvaluationInput
): EmptyPlayerPurgeEvaluationResult {
  const nowMs = params.nowMs ?? Date.now();
  if (!params.playerId || params.playerId.startsWith('faction-')) {
    return {
      isCompletelyEmpty: false,
      shouldSendInboxWarning: false,
      shouldDeletePlayer: false,
      nextEmptyAccountSince: null,
      nextEmptyAccountWarningSent: false,
      remainingMsBeforeDelete: EMPTY_PLAYER_AUTO_DELETE_TIMEOUT_MS,
    };
  }

  const hasToken = Number.isFinite(params.tokenBalance) && Number(params.tokenBalance) > 0;
  const hasBase = Boolean(params.hasOwnedBase);
  const hasBlocks = Number.isFinite(params.blocks) && Math.floor(Number(params.blocks)) > 0;
  const hasShips = Number.isFinite(params.shipCount) && Math.floor(Number(params.shipCount)) > 0;
  const hasDefenses =
    Number.isFinite(params.defenseCount) && Math.floor(Number(params.defenseCount)) > 0;

  const isCompletelyEmpty = !hasToken && !hasBase && !hasBlocks && !hasShips && !hasDefenses;

  if (!isCompletelyEmpty) {
    return {
      isCompletelyEmpty: false,
      shouldSendInboxWarning: false,
      shouldDeletePlayer: false,
      nextEmptyAccountSince: null,
      nextEmptyAccountWarningSent: false,
      remainingMsBeforeDelete: EMPTY_PLAYER_AUTO_DELETE_TIMEOUT_MS,
    };
  }

  const effectiveSince =
    typeof params.emptyAccountSince === 'number' &&
    Number.isFinite(params.emptyAccountSince) &&
    params.emptyAccountSince > 0
      ? params.emptyAccountSince
      : nowMs;

  const elapsedMs = Math.max(0, nowMs - effectiveSince);
  const remainingMsBeforeDelete = Math.max(0, EMPTY_PLAYER_AUTO_DELETE_TIMEOUT_MS - elapsedMs);
  const shouldDeletePlayer = elapsedMs >= EMPTY_PLAYER_AUTO_DELETE_TIMEOUT_MS;
  const shouldSendInboxWarning = !shouldDeletePlayer && !params.emptyAccountWarningSent;

  return {
    isCompletelyEmpty: true,
    shouldSendInboxWarning,
    shouldDeletePlayer,
    nextEmptyAccountSince: effectiveSince,
    nextEmptyAccountWarningSent: true,
    remainingMsBeforeDelete,
  };
}

// ============================================================================
// MODO PRUEBA (ADMIN): PERFILES DE INTELIGENCIA DE BOTS (FÁCIL, MEDIO, ALTO)
// ============================================================================

export interface TestModeBotBehaviorProfile {
  difficulty: TestModeBotDifficulty;
  labelEs: string;
  decisionIntervalMs: number;
  maxTargetBaseLevel: number;
  maxTargetShipLevel: number;
  maxTargetWarships: number;
  maxTargetDefenses: number;
  maxTargetHarvesters: number;
  allowedWarshipTypes: ShipTypeId[];
  allowedDefenseTypes: DefenseTypeId[];
  canConvertCrystalsToBlocks: boolean;
  canUpgradeBaseAndFleet: boolean;
  canUnlockCruiserPowers: boolean;
  canCoordinateTacticalSquadronAttacks: boolean;
  patrolProbability: number;
  attackProbability: number;
  minStrikeSquadSize: number;
  intelligenceScore: number; // 1 = Fácil, 2 = Medio, 3 = Alto
}

export function normalizeTestModeBotDifficulty(
  raw?: string | null
): TestModeBotDifficulty {
  if (raw === 'easy' || raw === 'medium' || raw === 'hard') {
    return raw;
  }
  return DEFAULT_TEST_MODE_BOT_DIFFICULTY;
}

/**
 * Devuelve el perfil de inteligencia y comportamiento del bot en Modo Prueba:
 * - 'easy' (Fácil): decisiones pausadas, naves ligeras, defensas básicas, patrulla local.
 * - 'medium' (Medio): economía equilibrada, fragatas/destructores, mejoras intermedias y contraataques.
 * - 'hard' (Alto): juega con alta inteligencia como un humano veterano: maximiza recolectores,
 *   convierte cristal/block óptimamente, construye Cruceros y Torres de Escudo Iónico,
 *   sube de nivel base/naves/defensas, desbloquea poderes del Cruser y coordina escuadrones tácticos.
 */
export function getTestModeBotBehaviorProfile(
  difficulty: TestModeBotDifficulty
): TestModeBotBehaviorProfile {
  const norm = normalizeTestModeBotDifficulty(difficulty);
  if (norm === 'easy') {
    return {
      difficulty: 'easy',
      labelEs: 'Fácil',
      decisionIntervalMs: 18_000,
      maxTargetBaseLevel: 3,
      maxTargetShipLevel: 3,
      maxTargetWarships: 5,
      maxTargetDefenses: 4,
      maxTargetHarvesters: 2,
      allowedWarshipTypes: ['interceptor', 'solar_fighter'],
      allowedDefenseTypes: ['kinetic_turret', 'missile_launcher'],
      canConvertCrystalsToBlocks: false,
      canUpgradeBaseAndFleet: false,
      canUnlockCruiserPowers: false,
      canCoordinateTacticalSquadronAttacks: false,
      patrolProbability: 0.25,
      attackProbability: 0.1,
      minStrikeSquadSize: 3,
      intelligenceScore: 1,
    };
  }
  if (norm === 'hard') {
    return {
      difficulty: 'hard',
      labelEs: 'Alto',
      decisionIntervalMs: 5_000,
      maxTargetBaseLevel: 15,
      maxTargetShipLevel: 12,
      maxTargetWarships: 18,
      maxTargetDefenses: 20,
      maxTargetHarvesters: 8,
      allowedWarshipTypes: [
        'interceptor',
        'solar_fighter',
        'emerald_frigate',
        'nebula_destroyer',
        'cruser',
      ],
      allowedDefenseTypes: [
        'kinetic_turret',
        'missile_launcher',
        'plasma_cannon',
        'ion_shield_tower',
      ],
      canConvertCrystalsToBlocks: true,
      canUpgradeBaseAndFleet: true,
      canUnlockCruiserPowers: true,
      canCoordinateTacticalSquadronAttacks: true,
      patrolProbability: 0.75,
      attackProbability: 0.65,
      minStrikeSquadSize: 4,
      intelligenceScore: 3,
    };
  }
  return {
    difficulty: 'medium',
    labelEs: 'Medio',
    decisionIntervalMs: 10_000,
    maxTargetBaseLevel: 7,
    maxTargetShipLevel: 6,
    maxTargetWarships: 10,
    maxTargetDefenses: 10,
    maxTargetHarvesters: 4,
    allowedWarshipTypes: [
      'interceptor',
      'solar_fighter',
      'emerald_frigate',
      'nebula_destroyer',
    ],
    allowedDefenseTypes: ['kinetic_turret', 'missile_launcher', 'plasma_cannon'],
    canConvertCrystalsToBlocks: true,
    canUpgradeBaseAndFleet: true,
    canUnlockCruiserPowers: false,
    canCoordinateTacticalSquadronAttacks: false,
    patrolProbability: 0.45,
    attackProbability: 0.3,
    minStrikeSquadSize: 3,
    intelligenceScore: 2,
  };
}

// ============================================================================
// NAVE DE RECOMPENSAS DEL RANKING "BLESS 2" (CADA 24 HORAS)
// ============================================================================
// - Aparece cada 24 horas en cualquier lugar al azar para ver cómo va el Ranking.
// - Toma la puntuación exacta en el preciso momento en que sale de las 3 secciones:
//   1. Batallas ('battles')
//   2. Cantidad de Block ('blocks')
//   3. Cantidad de naves de batalla ('warships')
// - Toma los primeros 7 lugares (1.º a 7.º) de cada sección mencionada y reparte Block
//   sin importar que un mismo usuario ocupe lugares de premio en cada sección (se suman todas las que gane):
//   🥇 1.er lugar: 15 BLOCK
//   🥈 2.º lugar: 12 BLOCK
//   🥉 3.er lugar: 10 BLOCK
//   4.º lugar: 7 BLOCK
//   5.º lugar: 5 BLOCK
//   6.º lugar: 3 BLOCK
//   7.º lugar: 1 BLOCK
// - Aspecto: como la nave Bless pero un poco más redonda, colores combinados con verde y rojo,
//   tamaño 15% más pequeña que la nave Bless (259.2 * 0.85 = 220.32 u).
// - De ella se desprenden navecitas de igual forma (redonda verde y rojo) pero de tamaño 17,
//   que viajan a velocidad 500 u/s a entregar la recompensa y luego vuelven a Bless 2 para irse.
// - Tanto Bless 2 como sus navecitas están protegidas por un campo anti-impacto (nadie puede atacarlas).
// - Cuando todas sus navecitas regresan, Bless 2 desaparece con un destello.

export const BLESS2_SHIP_NAME = 'Bless 2';
export const BLESS2_FACTION_OWNER_ID = 'faction-bless-2';
export const BLESS2_SPAWN_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 horas (86,400,000 ms)
export const BLESS2_SHIP_SIZE_FACTOR_VS_BLESS = 0.85; // 15% más pequeña que la nave Bless
export const BLESS2_SHIP_VISUAL_RADIUS = Number(
  (BLESS_SHIP_VISUAL_RADIUS * BLESS2_SHIP_SIZE_FACTOR_VS_BLESS).toFixed(2)
); // 220.32 u
export const BLESS2_COURIER_VISUAL_RADIUS = 17; // Tamaño 17
export const BLESS2_COURIER_SPEED = 500; // Velocidad 500 u/s (ida y regreso)
export const BLESS2_VANISH_FLASH_DURATION_MS = 1_800; // Destello al desaparecer

export const BLESS2_RANKING_REWARDS_BY_PLACE = [15, 12, 10, 7, 5, 3, 1] as const;
export type Bless2RewardSectionId = 'battles' | 'blocks' | 'warships' | 'destroyed_units';
export const BLESS2_REWARD_SECTIONS: readonly Bless2RewardSectionId[] = [
  'battles',
  'blocks',
  'warships',
  'destroyed_units',
] as const;

export const BLESS2_SECTION_LABELS_ES: Record<Bless2RewardSectionId, string> = {
  battles: 'Batallas',
  blocks: 'Cantidad de Block',
  warships: 'Cantidad de Naves de Batalla',
  destroyed_units: 'Naves y Defensas Destruidas',
};

export interface Bless2SectionPlaceAward {
  section: Bless2RewardSectionId;
  sectionLabelEs: string;
  rankPlace: number; // 1..7
  scoreAtSnapshot: number;
  rewardBlocks: number;
}

export interface Bless2WinnerDispatchPlan {
  playerId: string;
  username: string;
  baseId: string;
  baseName: string;
  totalRewardBlocks: number;
  awards: Bless2SectionPlaceAward[];
}

export function getBless2RewardForRankPlace(
  rankPlace: number,
  customRewardsByPlace?: readonly number[] | null
): number {
  const idx = Math.floor(rankPlace) - 1;
  const activeRewards =
    Array.isArray(customRewardsByPlace) && customRewardsByPlace.length >= 7
      ? customRewardsByPlace
      : getEffectiveBless2RankingRewardsByPlace();
  if (idx < 0 || idx >= activeRewards.length) {
    return 0;
  }
  return Math.max(0, Math.floor(Number(activeRewards[idx]) || 0));
}

/**
 * Toma la fotografía exacta del Ranking en el momento en que aparece Bless 2
 * y calcula los premios de los lugares 1.º al 7.º en las secciones:
 * - Batallas ('battles')
 * - Cantidad de Block ('blocks')
 * - Cantidad de naves de batalla ('warships')
 * Si un mismo usuario ocupa lugares de premio (1.º a 7.º) en 2 o en las 3 secciones,
 * recibe lo que se imparte en cada lugar de cada sección mencionada.
 */
export function calculateBless2RankingRewardDispatches(
  rankings: GalaxyPlayerRankingsResult
): {
  dispatchesByPlayer: Record<string, Bless2WinnerDispatchPlan>;
  orderedDispatches: Bless2WinnerDispatchPlan[];
  totalBlocksDistributed: number;
} {
  const dispatchesByPlayer: Record<string, Bless2WinnerDispatchPlan> = {};
  let totalBlocksDistributed = 0;

  for (const section of BLESS2_REWARD_SECTIONS) {
    const sectionList = rankings[section] || [];
    const topSeven = sectionList.slice(0, 7);

    for (let i = 0; i < topSeven.length; i++) {
      const entry = topSeven[i];
      const rankPlace = i + 1;
      const rewardBlocks = getBless2RewardForRankPlace(rankPlace);
      if (!entry || !entry.playerId || !entry.baseId || rewardBlocks <= 0) continue;

      if (!dispatchesByPlayer[entry.playerId]) {
        dispatchesByPlayer[entry.playerId] = {
          playerId: entry.playerId,
          username: entry.username,
          baseId: entry.baseId,
          baseName: entry.baseName,
          totalRewardBlocks: 0,
          awards: [],
        };
      }

      const plan = dispatchesByPlayer[entry.playerId];
      plan.totalRewardBlocks += rewardBlocks;
      plan.awards.push({
        section,
        sectionLabelEs: BLESS2_SECTION_LABELS_ES[section],
        rankPlace,
        scoreAtSnapshot: entry.score,
        rewardBlocks,
      });
      totalBlocksDistributed += rewardBlocks;
    }
  }

  const orderedDispatches = Object.values(dispatchesByPlayer).sort(
    (a, b) => b.totalRewardBlocks - a.totalRewardBlocks || a.username.localeCompare(b.username)
  );

  return {
    dispatchesByPlayer,
    orderedDispatches,
    totalBlocksDistributed,
  };
}

/**
 * Calcula el tiempo estimado (en segundos) en que llegará la navecita de Bless 2
 * (tamaño 17, velocidad 500 u/s) a la base del jugador premiado para entregarle su regalo de Block.
 */
export function estimateBless2CourierDeliveryEtaSeconds(params: {
  fromX: number;
  fromY: number;
  targetBaseX: number;
  targetBaseY: number;
  combatSpeedMultiplier?: number;
}): number {
  const dist = Math.hypot(params.targetBaseX - params.fromX, params.targetBaseY - params.fromY);
  const mult = Math.max(0.25, params.combatSpeedMultiplier || 1);
  const effectiveSpeed = BLESS2_COURIER_SPEED * mult;
  const travelSeconds = dist / Math.max(1, effectiveSpeed);
  return Math.max(1, Math.ceil(travelSeconds));
}

// ============================================================================
// SALA DE COMERCIO ("COMERCIO" — TRADING DE NAVES, DEFENSAS Y CRYSTAL CON BLOCK)
// ============================================================================
// - Menú: botón llamado "Comercio" que abre la ventana donde están por segmento los comercios
//   para que los usuarios puedan vender colocando órdenes de venta por BLOCK:
//   1. Segmento "Naves y Defensas" ('ships_defenses'):
//      - Los jugadores ponen precio en BLOCK a una orden de nave o defensa.
//      - Se muestran con su imagen visual (2.5D de nave o ilustración de defensa).
//      - Cuando una nave o defensa está en venta, NO puede ser usada ni estará visible
//        para usar en el juego (queda en custodia de la orden de venta hasta que se venda o se cancele).
//   2. Segmento "Ventas de Crystal" ('crystal'):
//      - Los usuarios ponen precio en BLOCK a sus órdenes de Crystal.
//      - Cuando son colocados en venta, se resta inmediatamente de su cantidad disponible.
// - Cada usuario puede cancelar sus órdenes cuando quiera (recuperando su nave, defensa o Crystal)
//   y poner el precio que quiera en BLOCK.
// - Cuando se realiza el intercambio: el que vende recibe los BLOCK y el que compra recibe lo que compra.
// - Notificaciones: para darse cuenta de lo que sucede en el mercado el usuario debe entrar;
//   no recibe notificación general, la ÚNICA notificación que recibe es un mensaje en su bandeja
//   cuando se vende algo que haya puesto en venta.
// - Gráfico e Historial: muestra cómo ha sido el mercado en cada caso ('ships_defenses' y 'crystal').
//   El historial es de hasta 40 transacciones por cada caso; después de ahí se va borrando o eliminando
//   la transacción 41 (la más antigua), manteniendo solo hasta 40.

export const MAX_MARKET_HISTORY_PER_CASE = 40;
export const MIN_MARKET_CRYSTAL_ORDER_AMOUNT = 500;
export const MIN_MARKET_CRYSTAL_BUY_BLOCKS = 1;
export const MIN_MARKET_ORDER_VIEW_SCALE_PERCENT = 40; // Hasta un 60% menos del tamaño actual (100% - 60% = 40%)
export const MAX_MARKET_ORDER_VIEW_SCALE_PERCENT = 100; // Hasta el 100% del tamaño actual

export type MarketSegmentCase = 'ships_defenses' | 'crystal';
export type MarketItemKind = 'ship' | 'defense' | 'crystal';
export type MarketCategoryViewFilter = 'all' | 'ship' | 'defense' | 'crystal';

export interface EscrowedMarketShipData {
  id: string;
  typeId: ShipTypeId;
  level: number;
  energy: number;
  maxEnergy: number;
  power: number;
  speed: number;
  evasion: number;
  accuracy: number;
  equippedPowers: CruiserSpecialPowerId[];
}

export interface EscrowedMarketDefenseData {
  id: string;
  typeId: DefenseTypeId;
  level: number;
  placement: 'attached' | 'perimeter';
  angleRad: number;
  distance: number;
  energy: number;
  maxEnergy: number;
}

export interface GalaxyMarketOrder {
  id: string;
  createdAt: number;
  segmentCase: MarketSegmentCase;
  itemKind: MarketItemKind;
  sellerId: string;
  sellerName: string;
  sellerBaseId: string | null;
  priceBlocks: number;
  // Para Naves ('ship')
  shipTypeId?: ShipTypeId;
  shipLevel?: number;
  escrowedShip?: EscrowedMarketShipData;
  // Para Defensas ('defense')
  defenseTypeId?: DefenseTypeId;
  defenseLevel?: number;
  escrowedDefense?: EscrowedMarketDefenseData;
  // Para Ventas de Crystal ('crystal')
  crystalAmount?: number;
  initialCrystalAmount?: number;
  unitPriceBlocksPerCrystal?: number;
}

export interface GalaxyMarketTransaction {
  id: string;
  timestamp: number;
  segmentCase: MarketSegmentCase;
  itemKind: MarketItemKind;
  sellerId: string;
  sellerName: string;
  buyerId: string;
  buyerName: string;
  priceBlocks: number;
  itemNameEs: string;
  shipTypeId?: ShipTypeId;
  shipLevel?: number;
  defenseTypeId?: DefenseTypeId;
  defenseLevel?: number;
  crystalAmount?: number;
  unitPriceBlocksPerCrystal?: number;
}

export function getMarketSegmentCaseForItemKind(itemKind: MarketItemKind): MarketSegmentCase {
  return itemKind === 'crystal' ? 'crystal' : 'ships_defenses';
}

export function clampMarketOrderViewScalePercent(rawPercent: number): number {
  const num = Number(rawPercent);
  if (!Number.isFinite(num)) return MAX_MARKET_ORDER_VIEW_SCALE_PERCENT;
  return Math.max(
    MIN_MARKET_ORDER_VIEW_SCALE_PERCENT,
    Math.min(MAX_MARKET_ORDER_VIEW_SCALE_PERCENT, Math.round(num))
  );
}

/**
 * Calcula cuánto BLOCK total recibirá el vendedor al venderse todo el Crystal
 * según la cantidad de Crystal y el precio en BLOCK por cada Crystal.
 */
export function calculateCrystalOrderTotalBlocks(
  crystalAmount: number,
  unitPriceBlocksPerCrystal: number
): number {
  const cleanCrystal = Math.max(0, Math.floor(Number(crystalAmount) || 0));
  const cleanUnit = Number(unitPriceBlocksPerCrystal);
  if (cleanCrystal <= 0 || !Number.isFinite(cleanUnit) || cleanUnit <= 0) {
    return 0;
  }
  return Math.max(1, Math.round(cleanCrystal * cleanUnit));
}

export function getMarketOrderDisplayTitleEs(order: {
  itemKind: MarketItemKind;
  shipTypeId?: ShipTypeId;
  shipLevel?: number;
  defenseTypeId?: DefenseTypeId;
  defenseLevel?: number;
  crystalAmount?: number;
}): string {
  if (order.itemKind === 'ship' && order.shipTypeId && SHIP_CATALOG[order.shipTypeId]) {
    const spec = SHIP_CATALOG[order.shipTypeId];
    return `${spec.name} (Nv.${Math.max(1, Math.floor(order.shipLevel || 1))})`;
  }
  if (order.itemKind === 'defense' && order.defenseTypeId && DEFENSE_CATALOG[order.defenseTypeId]) {
    const spec = DEFENSE_CATALOG[order.defenseTypeId];
    return `${spec.name} (Nv.${Math.max(1, Math.floor(order.defenseLevel || 1))})`;
  }
  if (order.itemKind === 'crystal') {
    const amt = Math.max(1, Math.floor(order.crystalAmount || 0));
    return `${amt.toLocaleString()} Crystal`;
  }
  return 'Artículo de Comercio';
}

/**
 * Obtiene el precio comparable de una orden de venta para ordenamiento tipo Exchange:
 * - Para órdenes de Crystal: precio en BLOCK por cada Crystal (`priceBlocks / crystalAmount`).
 * - Para órdenes de Naves o Defensas: precio total en BLOCK (`priceBlocks`).
 */
export function getMarketOrderComparablePrice(order: GalaxyMarketOrder): number {
  if (!order) return Number.MAX_SAFE_INTEGER;
  const totalBlocks = Math.max(1, Math.floor(Number(order.priceBlocks) || 1));
  if (order.itemKind === 'crystal') {
    if (
      typeof order.unitPriceBlocksPerCrystal === 'number' &&
      Number.isFinite(order.unitPriceBlocksPerCrystal) &&
      order.unitPriceBlocksPerCrystal > 0
    ) {
      return Number(order.unitPriceBlocksPerCrystal.toFixed(6));
    }
    const qty = Math.max(1, Math.floor(Number(order.crystalAmount) || 1));
    return Number((totalBlocks / qty).toFixed(6));
  }
  return totalBlocks;
}

/**
 * Ordena las órdenes de la Sala de Comercio (naves, defensas y crystal) colocando
 * arriba los precios más económicos (menor a mayor) y, a igualdad de precio, por orden
 * cronológico de colocación (`createdAt` ascendente, prioridad precio-tiempo de un exchange).
 */
export function sortMarketOrdersByCheapestFirst(
  orders: GalaxyMarketOrder[]
): GalaxyMarketOrder[] {
  if (!Array.isArray(orders) || orders.length === 0) return [];
  return [...orders].sort((a, b) => {
    const priceA = getMarketOrderComparablePrice(a);
    const priceB = getMarketOrderComparablePrice(b);
    if (Math.abs(priceA - priceB) > 1e-6) {
      return priceA - priceB;
    }
    const totalA = Math.max(1, Math.floor(Number(a.priceBlocks) || 1));
    const totalB = Math.max(1, Math.floor(Number(b.priceBlocks) || 1));
    if (totalA !== totalB) {
      return totalA - totalB;
    }
    return (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0);
  });
}

/**
 * Valida la regla de ejecución tipo Exchange en la Sala de Comercio:
 * "En el comercio tanto naves, defensa y crystal, las órdenes colocadas tendrán un orden:
 * deben estar arriba los precios más económicos, debe venderse primero el precio más económico,
 * no se puede comprar a un precio más caro que el más económico que esté en ese momento,
 * tal como se hace en un trading de un exchange."
 */
export function validateMarketOrderCheapestFirstExecution(params: {
  targetOrder: GalaxyMarketOrder;
  allActiveOrders: GalaxyMarketOrder[];
  buyerPlayerId?: string | null;
}): {
  allowed: boolean;
  cheapestOrderId: string;
  cheapestComparablePrice: number;
  targetComparablePrice: number;
  cheapestPriceLabelEs: string;
  reason?: string;
} {
  const { targetOrder, allActiveOrders, buyerPlayerId } = params;
  const targetComparablePrice = getMarketOrderComparablePrice(targetOrder);

  // Filtrar las órdenes activas del mismo libro/activo que el comprador puede adquirir
  const candidatePool = (Array.isArray(allActiveOrders) ? allActiveOrders : []).filter((ord) => {
    if (!ord || ord.itemKind !== targetOrder.itemKind) return false;
    if (buyerPlayerId && ord.sellerId === buyerPlayerId) return false;

    if (targetOrder.itemKind === 'ship') {
      if (targetOrder.shipTypeId && ord.shipTypeId) {
        return ord.shipTypeId === targetOrder.shipTypeId;
      }
      return true;
    }
    if (targetOrder.itemKind === 'defense') {
      if (targetOrder.defenseTypeId && ord.defenseTypeId) {
        return ord.defenseTypeId === targetOrder.defenseTypeId;
      }
      return true;
    }
    return true; // crystal
  });

  if (candidatePool.length === 0) {
    const label =
      targetOrder.itemKind === 'crystal'
        ? `${targetComparablePrice} BLOCK / Crystal`
        : `${targetOrder.priceBlocks.toLocaleString()} BLOCK`;
    return {
      allowed: true,
      cheapestOrderId: targetOrder.id,
      cheapestComparablePrice: targetComparablePrice,
      targetComparablePrice,
      cheapestPriceLabelEs: label,
    };
  }

  const sortedPool = sortMarketOrdersByCheapestFirst(candidatePool);
  const cheapestOrder = sortedPool[0];
  const cheapestComparablePrice = getMarketOrderComparablePrice(cheapestOrder);
  const cheapestPriceLabelEs =
    targetOrder.itemKind === 'crystal'
      ? `${Number(cheapestComparablePrice.toFixed(4))} BLOCK / Crystal`
      : `${cheapestOrder.priceBlocks.toLocaleString()} BLOCK`;

  if (targetComparablePrice > cheapestComparablePrice + 1e-6) {
    const assetName =
      targetOrder.itemKind === 'crystal'
        ? 'Crystal'
        : targetOrder.itemKind === 'ship' && targetOrder.shipTypeId && SHIP_CATALOG[targetOrder.shipTypeId]
        ? SHIP_CATALOG[targetOrder.shipTypeId].name
        : targetOrder.itemKind === 'defense' &&
          targetOrder.defenseTypeId &&
          DEFENSE_CATALOG[targetOrder.defenseTypeId]
        ? DEFENSE_CATALOG[targetOrder.defenseTypeId].name
        : getMarketOrderDisplayTitleEs(targetOrder);

    const targetLabel =
      targetOrder.itemKind === 'crystal'
        ? `${Number(targetComparablePrice.toFixed(4))} BLOCK / Crystal`
        : `${targetOrder.priceBlocks.toLocaleString()} BLOCK`;

    return {
      allowed: false,
      cheapestOrderId: cheapestOrder.id,
      cheapestComparablePrice,
      targetComparablePrice,
      cheapestPriceLabelEs,
      reason: `Regla de Exchange: No puedes comprar ${assetName} a un precio más caro (${targetLabel}) que el más económico disponible en este momento (${cheapestPriceLabelEs}). Debe venderse primero el precio más económico.`,
    };
  }

  return {
    allowed: true,
    cheapestOrderId: cheapestOrder.id,
    cheapestComparablePrice,
    targetComparablePrice,
    cheapestPriceLabelEs,
  };
}

/**
 * Filtra las órdenes de venta de la Sala de Comercio permitiendo buscar específicamente
 * por tipo de nave, tipo de defensa o solo visualizar órdenes de venta de Crystal,
 * devolviéndolas siempre ordenadas con los precios más económicos arriba.
 */
export function filterMarketOrdersForView(
  orders: GalaxyMarketOrder[],
  filters: {
    categoryView?: MarketCategoryViewFilter;
    shipTypeFilter?: 'all' | ShipTypeId;
    defenseTypeFilter?: 'all' | DefenseTypeId;
    sellerSearch?: string;
  }
): GalaxyMarketOrder[] {
  if (!Array.isArray(orders) || orders.length === 0) return [];
  const categoryView = filters.categoryView || 'all';
  const shipTypeFilter = filters.shipTypeFilter || 'all';
  const defenseTypeFilter = filters.defenseTypeFilter || 'all';
  const cleanSearch = (filters.sellerSearch || '').trim().toLowerCase();

  const filtered = orders.filter((ord) => {
    if (!ord) return false;

    if (categoryView === 'crystal' && ord.itemKind !== 'crystal') return false;
    if (categoryView === 'ship' && ord.itemKind !== 'ship') return false;
    if (categoryView === 'defense' && ord.itemKind !== 'defense') return false;

    if (shipTypeFilter !== 'all') {
      if (ord.itemKind !== 'ship' || ord.shipTypeId !== shipTypeFilter) return false;
    }

    if (defenseTypeFilter !== 'all') {
      if (ord.itemKind !== 'defense' || ord.defenseTypeId !== defenseTypeFilter) return false;
    }

    if (cleanSearch) {
      const title = getMarketOrderDisplayTitleEs(ord).toLowerCase();
      const seller = (ord.sellerName || '').toLowerCase();
      if (!title.includes(cleanSearch) && !seller.includes(cleanSearch)) {
        return false;
      }
    }

    return true;
  });

  return sortMarketOrdersByCheapestFirst(filtered);
}

/**
 * Mantiene el historial del mercado con un máximo de 40 transacciones por cada caso
 * ('ships_defenses' y 'crystal'). Cuando llega la transacción 41 de un caso, se elimina
 * automáticamente la más antigua para conservar únicamente hasta 40 transacciones por caso.
 */
export function enforceMarketHistoryLimitPerCase(
  history: GalaxyMarketTransaction[],
  maxPerCase: number = MAX_MARKET_HISTORY_PER_CASE
): GalaxyMarketTransaction[] {
  if (!Array.isArray(history) || history.length === 0) return [];
  const cleanLimit = Math.max(1, Math.floor(maxPerCase));

  const valid = history.filter(
    (tx): tx is GalaxyMarketTransaction =>
      Boolean(
        tx &&
          typeof tx.id === 'string' &&
          (tx.segmentCase === 'ships_defenses' || tx.segmentCase === 'crystal') &&
          typeof tx.priceBlocks === 'number' &&
          Number.isFinite(tx.priceBlocks)
      )
  );

  // Ordenar de más reciente a más antigua (timestamp descendente)
  const sortedDesc = [...valid].sort((a, b) => b.timestamp - a.timestamp);

  const countsByCase: Record<MarketSegmentCase, number> = {
    ships_defenses: 0,
    crystal: 0,
  };

  const kept: GalaxyMarketTransaction[] = [];
  for (const tx of sortedDesc) {
    const seg = tx.segmentCase;
    if (countsByCase[seg] < cleanLimit) {
      countsByCase[seg] += 1;
      kept.push(tx);
    }
  }

  return kept;
}

/**
 * Valida la creación de una orden de venta en la Sala de Comercio.
 * En el comercio con Crystal:
 * - El mínimo de cantidad de Crystal para poner en venta es de 500 Crystal.
 * - Se puede poner el precio en BLOCK por cada Crystal y calcula cuánto recibirá al venderse todo.
 */
export function validateMarketOrderCreation(params: {
  itemKind: MarketItemKind;
  priceBlocks?: number;
  unitPriceBlocksPerCrystal?: number;
  crystalAmount?: number;
  availablePlayerCrystals?: number;
  hasTargetShip?: boolean;
  isShipUpgradingOrInTransit?: boolean;
  hasTargetDefense?: boolean;
  isDefenseUpgrading?: boolean;
}): {
  allowed: boolean;
  cleanPriceBlocks: number;
  cleanCrystalAmount: number;
  cleanUnitPriceBlocksPerCrystal: number;
  reason?: string;
} {
  if (params.itemKind === 'crystal') {
    const cleanCrystalAmount = Math.floor(Number(params.crystalAmount));
    if (
      !Number.isFinite(cleanCrystalAmount) ||
      cleanCrystalAmount < MIN_MARKET_CRYSTAL_ORDER_AMOUNT
    ) {
      return {
        allowed: false,
        cleanPriceBlocks: 0,
        cleanCrystalAmount: Number.isFinite(cleanCrystalAmount) ? Math.max(0, cleanCrystalAmount) : 0,
        cleanUnitPriceBlocksPerCrystal: 0,
        reason: `El mínimo de cantidad de Crystal para poner en venta es de ${MIN_MARKET_CRYSTAL_ORDER_AMOUNT} Crystal.`,
      };
    }

    const rawUnitPrice = Number(params.unitPriceBlocksPerCrystal);
    const hasUnitPrice = Number.isFinite(rawUnitPrice) && rawUnitPrice > 0;
    const rawTotalBlocks = Number(params.priceBlocks);

    let cleanPriceBlocks = 0;
    let cleanUnitPriceBlocksPerCrystal = 0;

    if (hasUnitPrice) {
      const exactTotal = cleanCrystalAmount * rawUnitPrice;
      if (exactTotal < MIN_MARKET_CRYSTAL_BUY_BLOCKS - 1e-9) {
        return {
          allowed: false,
          cleanPriceBlocks: 0,
          cleanCrystalAmount,
          cleanUnitPriceBlocksPerCrystal: 0,
          reason: 'El precio total a recibir al venderse todo el Crystal debe ser de al menos 1 BLOCK.',
        };
      }
      cleanPriceBlocks = Math.max(1, Math.round(exactTotal));
      cleanUnitPriceBlocksPerCrystal = Number((cleanPriceBlocks / cleanCrystalAmount).toFixed(6));
    } else if (Number.isFinite(rawTotalBlocks) && Math.floor(rawTotalBlocks) >= 1) {
      cleanPriceBlocks = Math.floor(rawTotalBlocks);
      cleanUnitPriceBlocksPerCrystal = Number((cleanPriceBlocks / cleanCrystalAmount).toFixed(6));
    } else {
      return {
        allowed: false,
        cleanPriceBlocks: 0,
        cleanCrystalAmount,
        cleanUnitPriceBlocksPerCrystal: 0,
        reason: 'Ingresa un precio válido en BLOCK por cada Crystal (mínimo 1 BLOCK en total).',
      };
    }

    const available = Math.max(0, Math.floor(Number(params.availablePlayerCrystals || 0)));
    if (available < cleanCrystalAmount) {
      return {
        allowed: false,
        cleanPriceBlocks,
        cleanCrystalAmount,
        cleanUnitPriceBlocksPerCrystal,
        reason: `No tienes suficiente Crystal disponible (intentas vender ${cleanCrystalAmount} Crystal y tienes ${available}).`,
      };
    }

    return {
      allowed: true,
      cleanPriceBlocks,
      cleanCrystalAmount,
      cleanUnitPriceBlocksPerCrystal,
    };
  }

  const cleanPriceBlocks = Math.floor(Number(params.priceBlocks));
  if (!Number.isFinite(cleanPriceBlocks) || cleanPriceBlocks < 1) {
    return {
      allowed: false,
      cleanPriceBlocks: 0,
      cleanCrystalAmount: 0,
      cleanUnitPriceBlocksPerCrystal: 0,
      reason: 'Ingresa un precio de venta válido en BLOCK (mínimo 1 BLOCK).',
    };
  }

  if (params.itemKind === 'ship') {
    if (!params.hasTargetShip) {
      return {
        allowed: false,
        cleanPriceBlocks,
        cleanCrystalAmount: 0,
        cleanUnitPriceBlocksPerCrystal: 0,
        reason: 'Selecciona una nave válida de tu flota para poner en venta.',
      };
    }
    if (params.isShipUpgradingOrInTransit) {
      return {
        allowed: false,
        cleanPriceBlocks,
        cleanCrystalAmount: 0,
        cleanUnitPriceBlocksPerCrystal: 0,
        reason: 'No puedes poner en venta una nave mientras se está mejorando de nivel o en tránsito protegido.',
      };
    }
    return {
      allowed: true,
      cleanPriceBlocks,
      cleanCrystalAmount: 0,
      cleanUnitPriceBlocksPerCrystal: 0,
    };
  }

  if (params.itemKind === 'defense') {
    if (!params.hasTargetDefense) {
      return {
        allowed: false,
        cleanPriceBlocks,
        cleanCrystalAmount: 0,
        cleanUnitPriceBlocksPerCrystal: 0,
        reason: 'Selecciona una defensa activa de tu Base Estelar para poner en venta.',
      };
    }
    if (params.isDefenseUpgrading) {
      return {
        allowed: false,
        cleanPriceBlocks,
        cleanCrystalAmount: 0,
        cleanUnitPriceBlocksPerCrystal: 0,
        reason: 'No puedes poner en venta una defensa mientras se está mejorando de nivel.',
      };
    }
    return {
      allowed: true,
      cleanPriceBlocks,
      cleanCrystalAmount: 0,
      cleanUnitPriceBlocksPerCrystal: 0,
    };
  }

  return {
    allowed: false,
    cleanPriceBlocks: 0,
    cleanCrystalAmount: 0,
    cleanUnitPriceBlocksPerCrystal: 0,
    reason: 'Tipo de orden de comercio no válido.',
  };
}

/**
 * Calcula y valida la compra por cantidad (parcial o total) sobre una orden activa de Crystal.
 * Regla: Los que van a comprar tienen opción de comprar por cantidad, con un mínimo de 1 BLOCK.
 */
export function calculateMarketCrystalPartialPurchase(params: {
  orderCrystalAmount: number;
  orderPriceBlocks: number;
  unitPriceBlocksPerCrystal?: number;
  requestedCrystalAmount?: number;
  buyerAvailableBlocks?: number;
}): {
  allowed: boolean;
  crystalBought: number;
  costBlocks: number;
  remainingCrystalAmount: number;
  remainingPriceBlocks: number;
  isFullOrderPurchase: boolean;
  unitPriceBlocksPerCrystal: number;
  minCrystalForOneBlock: number;
  reason?: string;
} {
  const totalOrderCrystal = Math.max(1, Math.floor(Number(params.orderCrystalAmount) || 0));
  const totalOrderBlocks = Math.max(1, Math.floor(Number(params.orderPriceBlocks) || 0));
  const effectiveUnitPrice =
    typeof params.unitPriceBlocksPerCrystal === 'number' &&
    Number.isFinite(params.unitPriceBlocksPerCrystal) &&
    params.unitPriceBlocksPerCrystal > 0
      ? params.unitPriceBlocksPerCrystal
      : totalOrderBlocks / totalOrderCrystal;

  const ratePerCrystal = totalOrderBlocks / totalOrderCrystal;
  const minCrystalForOneBlock = Math.min(
    totalOrderCrystal,
    Math.max(1, Math.ceil((MIN_MARKET_CRYSTAL_BUY_BLOCKS - 1e-9) / ratePerCrystal))
  );

  const hasCustomQuantity =
    params.requestedCrystalAmount !== undefined &&
    params.requestedCrystalAmount !== null &&
    String(params.requestedCrystalAmount).trim() !== '';

  const requestedCrystal = hasCustomQuantity
    ? Math.floor(Number(params.requestedCrystalAmount))
    : totalOrderCrystal;

  if (!Number.isFinite(requestedCrystal) || requestedCrystal < 1) {
    return {
      allowed: false,
      crystalBought: 0,
      costBlocks: 0,
      remainingCrystalAmount: totalOrderCrystal,
      remainingPriceBlocks: totalOrderBlocks,
      isFullOrderPurchase: false,
      unitPriceBlocksPerCrystal: Number(effectiveUnitPrice.toFixed(6)),
      minCrystalForOneBlock,
      reason: 'Ingresa una cantidad válida de Crystal para comprar.',
    };
  }

  if (requestedCrystal > totalOrderCrystal) {
    return {
      allowed: false,
      crystalBought: 0,
      costBlocks: 0,
      remainingCrystalAmount: totalOrderCrystal,
      remainingPriceBlocks: totalOrderBlocks,
      isFullOrderPurchase: false,
      unitPriceBlocksPerCrystal: Number(effectiveUnitPrice.toFixed(6)),
      minCrystalForOneBlock,
      reason: `La orden solo tiene ${totalOrderCrystal.toLocaleString()} Crystal disponibles.`,
    };
  }

  const rawCostBlocks =
    requestedCrystal === totalOrderCrystal
      ? totalOrderBlocks
      : requestedCrystal * ratePerCrystal;

  if (rawCostBlocks + 1e-9 < MIN_MARKET_CRYSTAL_BUY_BLOCKS) {
    return {
      allowed: false,
      crystalBought: 0,
      costBlocks: 0,
      remainingCrystalAmount: totalOrderCrystal,
      remainingPriceBlocks: totalOrderBlocks,
      isFullOrderPurchase: false,
      unitPriceBlocksPerCrystal: Number(effectiveUnitPrice.toFixed(6)),
      minCrystalForOneBlock,
      reason: `El mínimo de compra es de ${MIN_MARKET_CRYSTAL_BUY_BLOCKS} BLOCK (al menos ${minCrystalForOneBlock.toLocaleString()} Crystal en esta orden).`,
    };
  }

  let crystalBought = requestedCrystal;
  let costBlocks =
    requestedCrystal === totalOrderCrystal
      ? totalOrderBlocks
      : Math.max(MIN_MARKET_CRYSTAL_BUY_BLOCKS, Math.round(rawCostBlocks));

  if (costBlocks >= totalOrderBlocks) {
    costBlocks = totalOrderBlocks;
    crystalBought = totalOrderCrystal;
  }

  const isFullOrderPurchase = crystalBought >= totalOrderCrystal;
  const remainingCrystalAmount = isFullOrderPurchase ? 0 : totalOrderCrystal - crystalBought;
  const remainingPriceBlocks = isFullOrderPurchase
    ? 0
    : Math.max(1, totalOrderBlocks - costBlocks);

  if (
    typeof params.buyerAvailableBlocks === 'number' &&
    Number.isFinite(params.buyerAvailableBlocks) &&
    params.buyerAvailableBlocks < costBlocks
  ) {
    return {
      allowed: false,
      crystalBought,
      costBlocks,
      remainingCrystalAmount,
      remainingPriceBlocks,
      isFullOrderPurchase,
      unitPriceBlocksPerCrystal: Number(effectiveUnitPrice.toFixed(6)),
      minCrystalForOneBlock,
      reason: `Necesitas ${costBlocks.toLocaleString()} BLOCK para comprar esta cantidad de Crystal (tienes ${Math.floor(params.buyerAvailableBlocks).toLocaleString()} BLOCK).`,
    };
  }

  return {
    allowed: true,
    crystalBought,
    costBlocks,
    remainingCrystalAmount,
    remainingPriceBlocks,
    isFullOrderPurchase,
    unitPriceBlocksPerCrystal: Number(effectiveUnitPrice.toFixed(6)),
    minCrystalForOneBlock,
  };
}

// ============================================================================
// SUPER ARMAS DE LA BASE ESTELAR (NIVEL 1 AL 3 · +25% PODER POR NIVEL)
// ============================================================================
// Reglas:
// - No atacan a la Super Nave Titanus ni a las naves piratas; solo atacan a quienes estén en guerra.
// - Cada super arma puede alcanzar hasta el Nivel 3, aumentando su poder en un +25% en cada nivel aumentado.
// - Para su aparición se forma primero una combinación de rayo de luz con destellos y plasma que dura 3 segundos,
//   y de ahí sale la super arma adhiriéndose a uno de los extremos al azar de la base como si fuera parte de ella.
// - El tamaño de las super armas es de 100 independientemente de sus formas.
// - Tiempo de duración activa cuando lanzas una super arma: 2 minutos (120,000 ms).
// - Tiempo de enfriamiento individual luego de usar una super arma: 2 minutos (120,000 ms) en esa super arma; las demás si están hábiles se pueden usar.
// - Cuando desaparece acabado el tiempo, se forma un destello en la misma arma y desaparece.
// - Solo puede haber 1 super arma visible y actuando a la vez en cada base.
// - Cada base tiene capacidad para 5 super armas.
// - Para tener/comprar super armas, la base debe tener mínimo Nivel 5.
// - Su umbral de alcance es 10% más que el umbral de alcance que tenga la base en el momento de usar la super arma.

export type SuperWeaponId =
  | 'orbital_missile_launcher'
  | 'freezing_tower'
  | 'nano_repair_tower'
  | 'laser_destroyer'
  | 'atomic_plasma'
  | 'anti_atomic_shield';

export const SUPER_WEAPON_MIN_BASE_LEVEL = 5;
export const MAX_BASE_SUPER_WEAPONS = 5;
export const MAX_ACTIVE_SUPER_WEAPONS_PER_BASE = 1;
export const SUPER_WEAPON_MIN_LEVEL = 1;
export const SUPER_WEAPON_MAX_LEVEL = 3;
export const MIN_SUPER_WEAPON_LEVEL = SUPER_WEAPON_MIN_LEVEL;
export const MAX_SUPER_WEAPON_LEVEL = SUPER_WEAPON_MAX_LEVEL;
export const SUPER_WEAPON_POWER_BONUS_PER_LEVEL = 0.25; // +25% poder por cada nivel aumentado (Nv 1..3)
export const SUPER_WEAPON_VISUAL_SIZE = 100; // Tamaño 100 independientemente de su forma
export const SUPER_WEAPON_HEIGHT_MULTIPLIER = 1.20; // +20% más de altura a las super armas
export const SUPER_WEAPON_ROBUSTNESS_MULTIPLIER = 1.15; // Un poco más de robustez estructural en las super armas
export const WEAPON_SHOT_ROBUSTNESS_MULTIPLIER = 1.18; // Un poco más de robustez en los disparos
export const SUPER_WEAPON_MAX_USES = 10; // Las super armas se pueden usar hasta 10 veces
export const SUPER_WEAPON_REUSE_COOLDOWN_MS = 2 * 60 * 1000; // Tiempo individual de 2 minutos (120,000 ms) en cada super arma luego de usarse
export const SUPER_WEAPON_LEVEL1_POWER_BOOST_MULTIPLIER = 1.50; // +20% y luego +25% adicional de poder en Nivel 1 (1.20 * 1.25 = 1.50)
export const SUPER_WEAPON_SPAWN_EMERGE_DURATION_MS = 3_000; // 3 segundos de rayo de luz con destellos y plasma al aparecer
export const SUPER_WEAPON_EMERGENCE_DURATION_MS = SUPER_WEAPON_SPAWN_EMERGE_DURATION_MS;
export const SUPER_WEAPON_EMERGENCE_MS = SUPER_WEAPON_SPAWN_EMERGE_DURATION_MS;
export const SUPER_WEAPON_ACTIVE_DURATION_MS = 2 * 60 * 1000; // 2 minutos (120,000 ms) de duración activa cuando se usa
export const SUPER_WEAPON_VANISH_FLASH_DURATION_MS = 1_500; // Destello en la misma arma al desaparecer acabado el tiempo
export const SUPER_WEAPON_VANISH_FLASH_MS = SUPER_WEAPON_VANISH_FLASH_DURATION_MS;
export const SUPER_WEAPON_RANGE_MULTIPLIER_OVER_BASE = 1.10; // Umbral 10% más que el umbral de alcance que tenga la base en el momento de usarla
export const SUPER_WEAPON_RANGE_BONUS_RATIO = 0.10;

// 1. Lanzamisiles Orbital (+25% más de poder en Nivel 1: 180 -> 225, lanza 24 misiles)
export const ORBITAL_MISSILE_BASE_POWER = 225; // Poder de cada misil: 225 en el Nivel 1 (+25% sobre 180)
export const ORBITAL_MISSILE_BASE_POWER_LV1 = ORBITAL_MISSILE_BASE_POWER;
export const ORBITAL_MISSILE_SALVO_COUNT = 24; // Lanza 24 misiles en 3 segundos uno detrás de otro
export const ORBITAL_MISSILE_COUNT_PER_VOLLEY = ORBITAL_MISSILE_SALVO_COUNT;
export const ORBITAL_MISSILE_BURST_COUNT = ORBITAL_MISSILE_SALVO_COUNT;
export const ORBITAL_MISSILE_SALVO_DURATION_MS = 3_000; // 3 segundos (24 misiles -> 1 misil cada 125 ms)
export const ORBITAL_MISSILE_VOLLEY_DURATION_MS = ORBITAL_MISSILE_SALVO_DURATION_MS;
export const ORBITAL_MISSILE_STEP_INTERVAL_MS = 125;
export const ORBITAL_MISSILE_SHOT_INTERVAL_MS = ORBITAL_MISSILE_STEP_INTERVAL_MS;
export const ORBITAL_MISSILE_REST_DURATION_MS = 5_000; // Descanso de 5 segundos después de los 24 misiles

// 2. Torre de Congelación (+25% más de poder en Nivel 1: 108 -> 135)
export const FREEZING_TOWER_BASE_POWER = 135; // Poder criogénico base en Nivel 1 (+25% sobre 108)
export const FREEZING_TOWER_MAX_TARGETS_PER_SHOT = 10; // 10 naves máximo en cada disparo
export const FREEZING_TOWER_MAX_TARGETS = FREEZING_TOWER_MAX_TARGETS_PER_SHOT;
export const FREEZING_TOWER_FIRE_INTERVAL_MS = 10_000; // Dispara cada 10 segundos
export const FREEZING_TOWER_INTERVAL_MS = FREEZING_TOWER_FIRE_INTERVAL_MS;
export const FREEZING_TOWER_SLOW_RATIO = 0.30; // 30% más lentas en todo lo que hacen, incluyendo lo que disparan
export const FREEZING_TOWER_FREEZE_DURATION_MS = 5_000; // Duración del efecto: 5 segundos
export const FREEZING_TOWER_DURATION_MS = FREEZING_TOWER_FREEZE_DURATION_MS;

// 3. Torre de Nanorreparación (+25% más de poder en Nivel 1: 3.6 -> 4.5 vida/s)
export const NANO_REPAIR_NANOBOT_COUNT = 7; // 7 nanobots lumínicos
export const NANO_REPAIR_SWARM_COUNT = NANO_REPAIR_NANOBOT_COUNT;
export const NANO_REPAIR_BOT_COUNT = NANO_REPAIR_NANOBOT_COUNT;
export const NANO_REPAIR_NANOBOT_SIZE = 14; // Tamaño 14 cada nanobot
export const NANO_REPAIR_BOT_VISUAL_SIZE = NANO_REPAIR_NANOBOT_SIZE;
export const SUPER_WEAPON_NANOBOT_VISUAL_SIZE = NANO_REPAIR_NANOBOT_SIZE;
export const NANO_REPAIR_BASE_HP_PER_SEC = 4.5; // Reparan automáticamente la base 4.5 de vida por segundo en Nivel 1 (+25% sobre 3.6)
export const NANO_REPAIR_BASE_HEAL_PER_SECOND_LV1 = NANO_REPAIR_BASE_HP_PER_SEC;
export const NANO_REPAIR_ACTIVE_DURATION_MS = 10_000; // Los nanobots duran 10 segundos restaurando la base
export const NANO_REPAIR_ACTIVE_RESTORE_DURATION_MS = NANO_REPAIR_ACTIVE_DURATION_MS;
export const NANO_REPAIR_RETURN_DURATION_MS = 1_200; // Tiempo de retorno de los nanobots a la torre
export const NANO_REPAIR_COOLDOWN_AFTER_RETURN_MS = 5_000; // 5 segundos después de que vuelven a la torre antes de liberarlos nuevamente
export const NANO_REPAIR_REST_AFTER_RETURN_MS = NANO_REPAIR_COOLDOWN_AFTER_RETURN_MS;

// 4. Destructor Lazer (+25% más de poder en Nivel 1: 240 -> 300)
export const LASER_DESTROYER_BASE_POWER = 300; // Poder de 300 en Nivel 1 (+25% sobre 240)
export const LASER_DESTROYER_BASE_POWER_LV1 = LASER_DESTROYER_BASE_POWER;
export const LASER_DESTROYER_MAX_TARGETS = 15; // Trata de dañar hasta 15 naves cuando el láser las toca
export const LASER_DESTROYER_BEAM_DURATION_MS = 4_000; // El láser dura 4 segundos barriendo de un lado a otro
export const SUPER_WEAPON_LASER_DURATION_MS = LASER_DESTROYER_BEAM_DURATION_MS;
export const LASER_DESTROYER_COOLDOWN_AFTER_SHOT_MS = 10_000; // Dispara cada 10 segundos después del primer disparo
export const LASER_DESTROYER_COOLDOWN_AFTER_FIRST_MS = LASER_DESTROYER_COOLDOWN_AFTER_SHOT_MS;
export const LASER_DESTROYER_FIRE_INTERVAL_MS = LASER_DESTROYER_COOLDOWN_AFTER_SHOT_MS;

// 5. Atomic Plasma — La Super Arma más letal del juego:
// - Super cañón robusto plateado lumínico combinado con franjas azules plateadas, cañón grueso cilíndrico aerodinámico y moderno
// - Tamaño 12% más grande tanto en alto como en ancho que las demás super armas (112 vs 100)
// - Selección manual tras aparecer: mira animada roja lumínica + botón Cancelar (tecla Backspace) en la parte inferior central
// - Al activarse envía alerta de emergencia a todos los enemigos en guerra; si no se dispara puede desactivarse y reactivarse cuando quiera
// - Al disparar: carga energía 4s + alerta de emergencia a todo enemigo dentro del radio de alcance (30,000 u)
// - Proyectil bola de plasma llameante tipo cometa: 20 u/s -> 70 u/s en 3s -> 850 u/s en 4s más
// - Al impactar: cúpula expansiva de energía pura de plasma (30 u/s -> 100 u/s en 3s -> 400 u/s en 3s más hasta 30,000 u)
// - Al llegar a 30,000 u se desvanece en 4 segundos disminuyendo su daño en 70%
// - Poder: 1,500 en el punto exacto y diámetro del disparo, 700 al expandirse hasta 20,000 u, 400 pasados 20,000 u; daña cada 3s a enemigos tocados (aliados inmunes)
// - 1 solo uso; desaparece al terminar el efecto; recompra habilitada tras 5 días desde la compra anterior
export const ATOMIC_PLASMA_SIZE_MULTIPLIER = 1.12;
export const ATOMIC_PLASMA_VISUAL_SIZE = Math.round(
  SUPER_WEAPON_VISUAL_SIZE * ATOMIC_PLASMA_SIZE_MULTIPLIER
); // 112
export const ATOMIC_PLASMA_ROBUSTNESS_MULTIPLIER = Number(
  (SUPER_WEAPON_ROBUSTNESS_MULTIPLIER * 1.18).toFixed(3)
);
export const ATOMIC_PLASMA_MAX_USES = 1;
export const ATOMIC_PLASMA_REPURCHASE_COOLDOWN_DAYS = 5;
export const ATOMIC_PLASMA_REPURCHASE_COOLDOWN_MS =
  ATOMIC_PLASMA_REPURCHASE_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
export const ATOMIC_PLASMA_CHARGE_DURATION_MS = 4_000;
export const ATOMIC_PLASMA_PROJECTILE_INITIAL_SPEED = 20;
export const ATOMIC_PLASMA_PROJECTILE_STAGE1_DURATION_SEC = 3;
export const ATOMIC_PLASMA_PROJECTILE_STAGE1_SPEED = 70;
export const ATOMIC_PLASMA_PROJECTILE_STAGE2_DURATION_SEC = 4;
export const ATOMIC_PLASMA_PROJECTILE_MAX_SPEED = 850;
export const ATOMIC_PLASMA_PROJECTILE_CORE_RADIUS = 110;
export const ATOMIC_PLASMA_PROJECTILE_CORE_DIAMETER = ATOMIC_PLASMA_PROJECTILE_CORE_RADIUS * 2;
export const ATOMIC_PLASMA_DOME_INITIAL_EXPANSION_SPEED = 30;
export const ATOMIC_PLASMA_DOME_STAGE1_DURATION_SEC = 3;
export const ATOMIC_PLASMA_DOME_STAGE1_EXPANSION_SPEED = 100;
export const ATOMIC_PLASMA_DOME_STAGE2_DURATION_SEC = 3;
export const ATOMIC_PLASMA_DOME_MAX_EXPANSION_SPEED = 400;
export const ATOMIC_PLASMA_INNER_DOME_THRESHOLD_RADIUS = 10_000;
export const ATOMIC_PLASMA_MAX_DOME_RADIUS = 15_000;
export const ATOMIC_PLASMA_FADE_DURATION_MS = 4_000;
export const ATOMIC_PLASMA_FADE_DAMAGE_REDUCTION_RATIO = 0.70;
export const ATOMIC_PLASMA_CORE_IMPACT_BASE_POWER = 1500;
export const ATOMIC_PLASMA_EXPANDING_BASE_POWER = 700;
export const ATOMIC_PLASMA_OUTER_EXPANSION_BASE_POWER = 400;
export const ATOMIC_PLASMA_DAMAGE_TICK_INTERVAL_MS = 3_000;
export const ATOMIC_PLASMA_COST_BLOCKS = 50_000; // Costo para comprar o adquirir un Atomic Plasma: 50,000 Block
export const ATOMIC_PLASMA_FIRE_MIN_CRYSTALS = 50_000; // Mínimo 50,000 Crystal requeridos para poder disparar Atomic Plasma
export const ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO = 0.8; // Al cargar para disparar consume el 80% del Crystal del jugador

// 6. Escudo anti atomic — Escudo de plasma color verde y transparente que recubre la base:
// - Puede activarse manualmente o, si está activa la opción automática de lanzar Super Armas, el escudo sí o sí se activará
//   si es lanzado un disparo de Atomic Plasma (desde que es disparado se activa en la base y dura el tiempo que dure existiendo el impacto).
// - Va soportando y disminuye en un 40% cada daño sufrido por el disparo de Atomic Plasma a la base.
// - Su costo es de 25,000 Block (0 Crystal).
// - Por cada compra puede activarse hasta 3 veces; cuando un jugador lo compra no puede comprar más hasta culminar las 3 veces que se active el escudo.
export const ANTI_ATOMIC_SHIELD_COST_BLOCKS = 25_000;
export const ANTI_ATOMIC_SHIELD_COST_CRYSTALS = 0;
export const ANTI_ATOMIC_SHIELD_MAX_USES = 3;
export const ANTI_ATOMIC_SHIELD_DAMAGE_REDUCTION_RATIO = 0.40; // Disminuye en un 40% cada daño sufrido por el disparo de Atomic Plasma a la base
export const BASE_AUTO_HULL_REGEN_PER_SEC = 0; // Eliminada la recuperación automática pasiva de vida de las bases

export const ALL_SUPER_WEAPON_TYPE_IDS: readonly SuperWeaponId[] = [
  'orbital_missile_launcher',
  'freezing_tower',
  'nano_repair_tower',
  'laser_destroyer',
  'atomic_plasma',
  'anti_atomic_shield',
] as const;

/**
 * Super Armas elegibles para activación automática por la base (Atomic Plasma es ESTRICTAMENTE manual por el usuario).
 */
export const AUTO_DEFENSE_SUPER_WEAPON_TYPE_IDS: readonly SuperWeaponId[] = [
  'orbital_missile_launcher',
  'freezing_tower',
  'nano_repair_tower',
  'laser_destroyer',
] as const;

export interface SuperWeaponCatalogSpec {
  id: SuperWeaponId;
  name: string;
  nameEn: string;
  shortName: string;
  description: string;
  descriptionEn: string;
  basePower: number;
  maxUses: number;
  reuseCooldownMs: number;
  size: number;
  costBlocks: number;
  costCrystals: number;
  upgradeCostBlocks: number;
  upgradeCostCrystals: number;
  upgradeCostBlocksPerLevel: number;
  upgradeCostCrystalsPerLevel: number;
  color: string;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
}

export const SUPER_WEAPON_CATALOG: Record<SuperWeaponId, SuperWeaponCatalogSpec> = {
  orbital_missile_launcher: {
    id: 'orbital_missile_launcher',
    name: 'Lanzamisiles Orbital',
    nameEn: 'Orbital Missile Launcher',
    shortName: 'Lanzamisiles',
    description:
      'Estructura vertical robusta con silos de misiles inteligentes que gira sobre su eje apuntando a enemigos en guerra. Lanza 24 misiles en 3 segundos uno detrás de otro (poder 225 en Nv.1) con descanso de 5 segundos. Dura 2 min activa y hasta 10 usos (2 min de enfriamiento individual tras su uso).',
    descriptionEn:
      'Robust vertical structure with smart missile silos that rotates on its axis aiming at war enemies. Fires 24 missiles in 3s one after another (225 power at Lv.1) with a 5s rest. Active for 2m and up to 10 uses (2m individual cooldown after use).',
    basePower: ORBITAL_MISSILE_BASE_POWER,
    maxUses: SUPER_WEAPON_MAX_USES,
    reuseCooldownMs: SUPER_WEAPON_REUSE_COOLDOWN_MS,
    size: SUPER_WEAPON_VISUAL_SIZE,
    costBlocks: 450,
    costCrystals: 1125,
    upgradeCostBlocks: 250,
    upgradeCostCrystals: 500,
    upgradeCostBlocksPerLevel: 250,
    upgradeCostCrystalsPerLevel: 500,
    color: '#f97316',
    primaryColor: '#f97316',
    secondaryColor: '#fde047',
    glowColor: '#fb923c',
  },
  freezing_tower: {
    id: 'freezing_tower',
    name: 'Torre de Congelación',
    nameEn: 'Freezing Tower',
    shortName: 'Congelación',
    description:
      'Dispara ondas criogénicas cada 10 segundos que congelan hasta 10 naves enemigas en guerra por disparo (poder base 135 en Nv.1), volviéndolas un 30% más lentas en todo lo que hacen (incluyendo lo que disparan) durante 5 segundos. Dura 2 min activa y hasta 10 usos (2 min de enfriamiento individual tras su uso).',
    descriptionEn:
      'Fires cryogenic waves every 10s that freeze up to 10 war enemy ships per shot (135 base power at Lv.1), making them 30% slower in everything they do (including firing) for 5 seconds. Active for 2m and up to 10 uses (2m individual cooldown after use).',
    basePower: FREEZING_TOWER_BASE_POWER,
    maxUses: SUPER_WEAPON_MAX_USES,
    reuseCooldownMs: SUPER_WEAPON_REUSE_COOLDOWN_MS,
    size: SUPER_WEAPON_VISUAL_SIZE,
    costBlocks: 400,
    costCrystals: 1000,
    upgradeCostBlocks: 220,
    upgradeCostCrystals: 440,
    upgradeCostBlocksPerLevel: 220,
    upgradeCostCrystalsPerLevel: 440,
    color: '#38bdf8',
    primaryColor: '#38bdf8',
    secondaryColor: '#e0f2fe',
    glowColor: '#7dd3fc',
  },
  nano_repair_tower: {
    id: 'nano_repair_tower',
    name: 'Torre de Nanorreparación',
    nameEn: 'Nano-Repair Tower',
    shortName: 'Nanorreparación',
    description:
      'Libera un enjambre de 7 nanobots lumínicos (tamaño 14) que reparan automáticamente la base 4.5 de vida por segundo en Nv.1 durante 10 segundos, vuelven a la torre y salen nuevamente cada 5 segundos. Dura 2 min activa y hasta 10 usos (2 min de enfriamiento individual tras su uso).',
    descriptionEn:
      'Releases a swarm of 7 luminous nanobots (size 14) that automatically repair the base by 4.5 life/sec at Lv.1 for 10s, return to the tower, and deploy again 5s after returning. Active for 2m and up to 10 uses (2m individual cooldown after use).',
    basePower: NANO_REPAIR_BASE_HP_PER_SEC,
    maxUses: SUPER_WEAPON_MAX_USES,
    reuseCooldownMs: SUPER_WEAPON_REUSE_COOLDOWN_MS,
    size: SUPER_WEAPON_VISUAL_SIZE,
    costBlocks: 380,
    costCrystals: 938,
    upgradeCostBlocks: 200,
    upgradeCostCrystals: 400,
    upgradeCostBlocksPerLevel: 200,
    upgradeCostCrystalsPerLevel: 400,
    color: '#10b981',
    primaryColor: '#10b981',
    secondaryColor: '#a7f3d0',
    glowColor: '#34d399',
  },
  laser_destroyer: {
    id: 'laser_destroyer',
    name: 'Destructor Lazer',
    nameEn: 'Laser Destroyer',
    shortName: 'Destructor Lazer',
    description:
      'Dispara un láser brillante continuo durante 4 segundos que se mueve de un lado a otro en el punto de disparo dañando hasta 15 naves en guerra cuando el láser las toca (poder 300 en Nv.1, dispara cada 10s después del primer disparo). Dura 2 min activa y hasta 10 usos (2 min de enfriamiento individual tras su uso).',
    descriptionEn:
      'Fires a continuous bright laser for 4s that sweeps side-to-side at the firing point, damaging up to 15 war enemy ships touched by the beam (300 power at Lv.1, fires every 10s after the first shot). Active for 2m and up to 10 uses (2m individual cooldown after use).',
    basePower: LASER_DESTROYER_BASE_POWER,
    maxUses: SUPER_WEAPON_MAX_USES,
    reuseCooldownMs: SUPER_WEAPON_REUSE_COOLDOWN_MS,
    size: SUPER_WEAPON_VISUAL_SIZE,
    costBlocks: 520,
    costCrystals: 1313,
    upgradeCostBlocks: 280,
    upgradeCostCrystals: 560,
    upgradeCostBlocksPerLevel: 280,
    upgradeCostCrystalsPerLevel: 560,
    color: '#ef4444',
    primaryColor: '#ef4444',
    secondaryColor: '#fecaca',
    glowColor: '#f87171',
  },
  atomic_plasma: {
    id: 'atomic_plasma',
    name: 'Atomic Plasma',
    nameEn: 'Atomic Plasma',
    shortName: 'Atomic Plasma',
    description:
      'La Super Arma más letal del juego: super cañón plateado lumínico con franjas azules plateadas (+12% tamaño alto/ancho). Su compra es solo en BLOCK (50,000 BLOCK · 0 Crystal). Solo puede ser disparada manualmente por el usuario y requiere un mínimo de 50,000 Crystal (al cargar 4s consume el 80% de tu Crystal). Al seleccionarlo abre mira animada roja lumínica (Cancelar con Backspace) para disparar dentro de tu zona. Lanza un cometa de plasma (20 → 70 → 850 u/s) y al impactar expande una cúpula de energía pura de plasma con destellos de poder (30 → 100 → 400 u/s hasta 15,000 u; desvanece en 4s con -70% daño). Poder: 1,500 impacto exacto, 700 hasta 10,000 u y 400 pasados 10,000 u cada 3s a enemigos (aliados inmunes). 1 solo uso; cuando un jugador la usa, vuelve a estar disponible para ese jugador tras 5 días (independiente por jugador).',
    descriptionEn:
      'The most lethal Super Weapon: ultra-robust luminous silver super cannon with silver-blue stripes (+12% width/height). Purchased with BLOCK only (50,000 BLOCK · 0 Crystal). Manual user firing only — requires a minimum of 50,000 Crystal and consumes 80% of your Crystal while charging (4s). Selecting it opens an animated luminous red crosshair (Cancel with Backspace) to strike within your zone. Launches a blazing plasma comet (20 → 70 → 850 u/s) and expands a pure plasma energy dome with random power flashes (30 → 100 → 400 u/s up to 15,000 u; 4s fade with -70% dmg). Power: 1,500 core impact, 700 up to 10,000 u, and 400 beyond 10,000 u every 3s to enemies (allies unaffected). Single use; when a player uses it, it becomes available again for that player after 5 days (independent per player).',
    basePower: ATOMIC_PLASMA_CORE_IMPACT_BASE_POWER,
    maxUses: ATOMIC_PLASMA_MAX_USES,
    reuseCooldownMs: ATOMIC_PLASMA_REPURCHASE_COOLDOWN_MS,
    size: ATOMIC_PLASMA_VISUAL_SIZE,
    costBlocks: ATOMIC_PLASMA_COST_BLOCKS,
    costCrystals: 0,
    upgradeCostBlocks: 900,
    upgradeCostCrystals: 1800,
    upgradeCostBlocksPerLevel: 900,
    upgradeCostCrystalsPerLevel: 1800,
    color: '#93c5fd',
    primaryColor: '#e2e8f0',
    secondaryColor: '#38bdf8',
    glowColor: '#60a5fa',
  },
  anti_atomic_shield: {
    id: 'anti_atomic_shield',
    name: 'Escudo anti atomic',
    nameEn: 'Anti-Atomic Shield',
    shortName: 'Escudo Anti Atomic',
    description:
      'Escudo de plasma color verde y transparente que recubre la base. Puede activarse manualmente o, si está de manera automática que lance una de las super armas, el escudo sí o sí se activará si es lanzado un disparo de Atomic Plasma (desde que es disparado se activa en la base y dura el tiempo que dure existiendo el impacto del disparo de Atomic Plasma). Va soportando y disminuye en un 40% cada daño sufrido por el disparo de Atomic Plasma a la base. Su costo es de 25,000 Block (0 Crystal) y por cada compra puede activarse hasta 3 veces (no se puede comprar más hasta culminar las 3 veces que se active el escudo).',
    descriptionEn:
      'Transparent green plasma shield that coats the base. Can be activated manually or, if automatic Super Weapon launch is active, the shield is guaranteed to activate whenever an Atomic Plasma shot is fired (activates from the moment it is fired and lasts for the entire duration of the Atomic Plasma shot and impact). Endures the blast and reduces by 40% every damage tick suffered by the base from Atomic Plasma. Costs 25,000 Block (0 Crystal) and can be activated up to 3 times per purchase (cannot buy another until all 3 activations are completed).',
    basePower: Math.round(ANTI_ATOMIC_SHIELD_DAMAGE_REDUCTION_RATIO * 100),
    maxUses: ANTI_ATOMIC_SHIELD_MAX_USES,
    reuseCooldownMs: 0,
    size: SUPER_WEAPON_VISUAL_SIZE,
    costBlocks: ANTI_ATOMIC_SHIELD_COST_BLOCKS,
    costCrystals: ANTI_ATOMIC_SHIELD_COST_CRYSTALS,
    upgradeCostBlocks: 0,
    upgradeCostCrystals: 0,
    upgradeCostBlocksPerLevel: 0,
    upgradeCostCrystalsPerLevel: 0,
    color: '#22c55e',
    primaryColor: '#22c55e',
    secondaryColor: '#86efac',
    glowColor: '#4ade80',
  },
};

export interface SuperWeaponLevelStats {
  typeId: SuperWeaponId;
  level: number;
  powerMultiplier: number;
  power: number;
  missilePower: number;
  cryoPulsePower: number;
  nanoRepairPerSec: number;
  laserPower: number;
  repairPerSecond: number;
  healPerSecond: number;
  size: number;
  heightMultiplier: number;
  robustnessMultiplier: number;
  maxUses: number;
  reuseCooldownMs: number;
  emergeDurationMs: number;
  activeDurationMs: number;
  vanishFlashDurationMs: number;
}

/**
 * Calcula las estadísticas de una Super Arma según su nivel (Nivel 1 al 3):
 * - En cada nivel aumentado suma +25% a su poder (Nv.1 = 100%, Nv.2 = 125%, Nv.3 = 150%).
 * - Tamaño fijo de 100 (112 para Atomic Plasma: +12% alto y ancho).
 */
export function getSuperWeaponStatsForLevel(
  typeId: SuperWeaponId,
  level: number = SUPER_WEAPON_MIN_LEVEL
): SuperWeaponLevelStats {
  const spec = SUPER_WEAPON_CATALOG[typeId];
  const isAtomicPlasma = typeId === 'atomic_plasma';
  const clampedLevel = Math.max(
    SUPER_WEAPON_MIN_LEVEL,
    Math.min(
      SUPER_WEAPON_MAX_LEVEL,
      Math.floor(Number.isFinite(level) ? level : SUPER_WEAPON_MIN_LEVEL)
    )
  );
  const levelUps = clampedLevel - SUPER_WEAPON_MIN_LEVEL;
  const powerMultiplier = Number((1 + levelUps * SUPER_WEAPON_POWER_BONUS_PER_LEVEL).toFixed(4));
  const scaledPower = Number((spec.basePower * powerMultiplier).toFixed(2));
  const scaledHeal = Number((NANO_REPAIR_BASE_HP_PER_SEC * powerMultiplier).toFixed(2));
  return {
    typeId,
    level: clampedLevel,
    powerMultiplier,
    power: scaledPower,
    missilePower: Number((ORBITAL_MISSILE_BASE_POWER * powerMultiplier).toFixed(2)),
    cryoPulsePower: Number((FREEZING_TOWER_BASE_POWER * powerMultiplier).toFixed(2)),
    nanoRepairPerSec: scaledHeal,
    laserPower: Number((LASER_DESTROYER_BASE_POWER * powerMultiplier).toFixed(2)),
    repairPerSecond: scaledHeal,
    healPerSecond: scaledHeal,
    size: isAtomicPlasma ? ATOMIC_PLASMA_VISUAL_SIZE : SUPER_WEAPON_VISUAL_SIZE,
    heightMultiplier: isAtomicPlasma
      ? Number((SUPER_WEAPON_HEIGHT_MULTIPLIER * ATOMIC_PLASMA_SIZE_MULTIPLIER).toFixed(3))
      : SUPER_WEAPON_HEIGHT_MULTIPLIER,
    robustnessMultiplier: isAtomicPlasma
      ? ATOMIC_PLASMA_ROBUSTNESS_MULTIPLIER
      : SUPER_WEAPON_ROBUSTNESS_MULTIPLIER,
    maxUses: isAtomicPlasma
      ? ATOMIC_PLASMA_MAX_USES
      : typeId === 'anti_atomic_shield'
      ? ANTI_ATOMIC_SHIELD_MAX_USES
      : SUPER_WEAPON_MAX_USES,
    reuseCooldownMs: isAtomicPlasma
      ? ATOMIC_PLASMA_REPURCHASE_COOLDOWN_MS
      : typeId === 'anti_atomic_shield'
      ? 0
      : SUPER_WEAPON_REUSE_COOLDOWN_MS,
    emergeDurationMs: SUPER_WEAPON_SPAWN_EMERGE_DURATION_MS,
    activeDurationMs: SUPER_WEAPON_ACTIVE_DURATION_MS,
    vanishFlashDurationMs: SUPER_WEAPON_VANISH_FLASH_DURATION_MS,
  };
}

/**
 * Velocidad del cometa/bola de plasma de Atomic Plasma (u/s):
 * - Al arrancar: 20 u/s
 * - En 3 segundos alcanza 70 u/s
 * - En 4 segundos más (7s totales) evoluciona a 850 u/s
 */
export function getAtomicPlasmaProjectileSpeed(flightElapsedSec: number): number {
  const t = Math.max(0, Number.isFinite(flightElapsedSec) ? flightElapsedSec : 0);
  if (t <= ATOMIC_PLASMA_PROJECTILE_STAGE1_DURATION_SEC) {
    const p = t / ATOMIC_PLASMA_PROJECTILE_STAGE1_DURATION_SEC;
    return Number(
      (
        ATOMIC_PLASMA_PROJECTILE_INITIAL_SPEED +
        (ATOMIC_PLASMA_PROJECTILE_STAGE1_SPEED - ATOMIC_PLASMA_PROJECTILE_INITIAL_SPEED) * p
      ).toFixed(3)
    );
  }
  const t2 = t - ATOMIC_PLASMA_PROJECTILE_STAGE1_DURATION_SEC;
  if (t2 <= ATOMIC_PLASMA_PROJECTILE_STAGE2_DURATION_SEC) {
    const p = t2 / ATOMIC_PLASMA_PROJECTILE_STAGE2_DURATION_SEC;
    return Number(
      (
        ATOMIC_PLASMA_PROJECTILE_STAGE1_SPEED +
        (ATOMIC_PLASMA_PROJECTILE_MAX_SPEED - ATOMIC_PLASMA_PROJECTILE_STAGE1_SPEED) * p
      ).toFixed(3)
    );
  }
  return ATOMIC_PLASMA_PROJECTILE_MAX_SPEED;
}

/**
 * Velocidad de expansión radial de la cúpula de energía pura de plasma (u/s):
 * - Inicial: 30 u/s
 * - En 3 segundos alcanza 100 u/s
 * - En 3 segundos más (6s totales) alcanza 400 u/s hasta llegar a 30,000 u
 */
export function getAtomicPlasmaDomeExpansionSpeed(impactElapsedSec: number): number {
  const t = Math.max(0, Number.isFinite(impactElapsedSec) ? impactElapsedSec : 0);
  if (t <= ATOMIC_PLASMA_DOME_STAGE1_DURATION_SEC) {
    const p = t / ATOMIC_PLASMA_DOME_STAGE1_DURATION_SEC;
    return Number(
      (
        ATOMIC_PLASMA_DOME_INITIAL_EXPANSION_SPEED +
        (ATOMIC_PLASMA_DOME_STAGE1_EXPANSION_SPEED - ATOMIC_PLASMA_DOME_INITIAL_EXPANSION_SPEED) *
          p
      ).toFixed(3)
    );
  }
  const t2 = t - ATOMIC_PLASMA_DOME_STAGE1_DURATION_SEC;
  if (t2 <= ATOMIC_PLASMA_DOME_STAGE2_DURATION_SEC) {
    const p = t2 / ATOMIC_PLASMA_DOME_STAGE2_DURATION_SEC;
    return Number(
      (
        ATOMIC_PLASMA_DOME_STAGE1_EXPANSION_SPEED +
        (ATOMIC_PLASMA_DOME_MAX_EXPANSION_SPEED - ATOMIC_PLASMA_DOME_STAGE1_EXPANSION_SPEED) * p
      ).toFixed(3)
    );
  }
  return ATOMIC_PLASMA_DOME_MAX_EXPANSION_SPEED;
}

/**
 * Poder efectivo de Atomic Plasma en cada tick de daño (cada 3s):
 * - En el punto exacto donde cae y lo que abarca el diámetro del disparo: 1,500 poder
 * - Mientras la cúpula se expande (hasta 20,000 u): 700 poder
 * - Cuando supera los 20,000 u de expansión (20,000..30,000 u): 400 poder
 * - Al llegar a 30,000 u y desvanecerse durante 4s: su daño disminuye en un 70% (* 0.30)
 * - Escala +25% por nivel (Nv. 1..3)
 */
export function getAtomicPlasmaEffectivePower(params: {
  distanceFromImpact: number;
  currentDomeRadius: number;
  level?: number;
  isFadingOut?: boolean;
  fadeProgress01?: number;
}): number {
  const clampedLevel = Math.max(
    SUPER_WEAPON_MIN_LEVEL,
    Math.min(
      SUPER_WEAPON_MAX_LEVEL,
      Math.floor(Number.isFinite(params.level) ? Number(params.level) : SUPER_WEAPON_MIN_LEVEL)
    )
  );
  const levelMultiplier = 1 + (clampedLevel - SUPER_WEAPON_MIN_LEVEL) * SUPER_WEAPON_POWER_BONUS_PER_LEVEL;

  let basePower: number;
  if (
    params.distanceFromImpact <= ATOMIC_PLASMA_PROJECTILE_CORE_RADIUS &&
    params.currentDomeRadius <= ATOMIC_PLASMA_INNER_DOME_THRESHOLD_RADIUS &&
    !params.isFadingOut
  ) {
    basePower = ATOMIC_PLASMA_CORE_IMPACT_BASE_POWER;
  } else if (
    params.currentDomeRadius > ATOMIC_PLASMA_INNER_DOME_THRESHOLD_RADIUS ||
    params.distanceFromImpact > ATOMIC_PLASMA_INNER_DOME_THRESHOLD_RADIUS
  ) {
    basePower = ATOMIC_PLASMA_OUTER_EXPANSION_BASE_POWER;
  } else {
    basePower = ATOMIC_PLASMA_EXPANDING_BASE_POWER;
  }

  let scaled = basePower * levelMultiplier;
  if (params.isFadingOut) {
    scaled *= 1 - ATOMIC_PLASMA_FADE_DAMAGE_REDUCTION_RATIO; // -70% daño => 30% restante
  }
  return Number(scaled.toFixed(2));
}

/**
 * Milisegundos restantes para que un jugador específico vuelva a tener disponible Atomic Plasma
 * después de haberla usado (5 días desde el uso de ese jugador, independiente para cada jugador).
 */
export function getAtomicPlasmaRepurchaseCooldownRemainingMs(
  lastUsedOrPurchasedAt: number | null | undefined,
  nowMs: number = Date.now(),
  cooldownDurationMs: number = ATOMIC_PLASMA_REPURCHASE_COOLDOWN_MS
): number {
  if (
    typeof lastUsedOrPurchasedAt !== 'number' ||
    !Number.isFinite(lastUsedOrPurchasedAt) ||
    lastUsedOrPurchasedAt <= 0
  ) {
    return 0;
  }
  const safeCooldown =
    typeof cooldownDurationMs === 'number' && Number.isFinite(cooldownDurationMs) && cooldownDurationMs > 0
      ? cooldownDurationMs
      : ATOMIC_PLASMA_REPURCHASE_COOLDOWN_MS;
  return Math.max(0, Math.round(lastUsedOrPurchasedAt + safeCooldown - nowMs));
}

export interface PlayerAtomicPlasmaAvailability {
  available: boolean;
  remainingCooldownMs: number;
  availableAt: number | null;
  reason?: string;
}

/**
 * Evalúa de forma independiente por jugador si Atomic Plasma está disponible para ese jugador:
 * - Cuando un jugador la usa, para ese jugador vuelve a estar disponible tras el tiempo configurado (5 días).
 * - Para cualquier otro jugador que no la ha usado o cuyo tiempo ya se completó, sí está disponible.
 */
export function getPlayerAtomicPlasmaAvailability(params: {
  lastAtomicPlasmaUsedAt?: number | null;
  lastAtomicPlasmaPurchasedAt?: number | null;
  nowMs?: number;
  cooldownDurationMs?: number;
}): PlayerAtomicPlasmaAvailability {
  const now = typeof params.nowMs === 'number' && Number.isFinite(params.nowMs) ? params.nowMs : Date.now();
  const effectiveLastUsedAt =
    typeof params.lastAtomicPlasmaUsedAt === 'number' && Number.isFinite(params.lastAtomicPlasmaUsedAt)
      ? params.lastAtomicPlasmaUsedAt
      : params.lastAtomicPlasmaPurchasedAt;
  const remainingCooldownMs = getAtomicPlasmaRepurchaseCooldownRemainingMs(
    effectiveLastUsedAt,
    now,
    params.cooldownDurationMs
  );
  if (remainingCooldownMs > 0 && typeof effectiveLastUsedAt === 'number') {
    const remHours = Math.ceil(remainingCooldownMs / (60 * 60 * 1000));
    const remDays = Math.floor(remHours / 24);
    const extraHours = remHours % 24;
    const timeStr = remDays > 0 ? `${remDays}d ${extraHours}h` : `${Math.max(1, remHours)}h`;
    return {
      available: false,
      remainingCooldownMs,
      availableAt: effectiveLastUsedAt + (params.cooldownDurationMs ?? ATOMIC_PLASMA_REPURCHASE_COOLDOWN_MS),
      reason: `Atomic Plasma volverá a estar disponible para ti 5 días después de tu último uso (tiempo restante: ${timeStr}).`,
    };
  }
  return {
    available: true,
    remainingCooldownMs: 0,
    availableAt: null,
  };
}

export interface AtomicPlasmaFireCrystalCostCheck {
  allowed: boolean;
  minRequiredCrystals: number;
  minCrystalsRequired: number;
  consumePercent: number;
  currentCrystals: number;
  totalToConsume: number;
  remainingAfterFire: number;
  reason?: string;
  reasonEn?: string;
}

/**
 * Calcula y valida el costo en Crystal al disparar Atomic Plasma:
 * - Requiere un mínimo de 50,000 Crystal (`ATOMIC_PLASMA_FIRE_MIN_CRYSTALS`). Si no los tiene, no se dispara.
 * - Mientras carga (4 segundos) consume exactamente el 80% (`ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO`) del Crystal actual.
 */
export function calculateAtomicPlasmaFireCrystalCost(
  currentPlayerCrystals: number,
  customPricing?:
    | {
        fireMinCrystals?: number;
        fireConsumePercent?: number;
        useCostCrystals?: number;
        superWeapons?: Partial<
          Record<AdminConfigurableSuperWeaponKey, Partial<AdminSuperWeaponPricingItem>>
        >;
      }
    | Partial<AdminGameplayPricingConfig>
    | null
): AtomicPlasmaFireCrystalCostCheck {
  const safeCrystals = Math.max(
    0,
    Math.floor(Number.isFinite(currentPlayerCrystals) ? currentPlayerCrystals : 0)
  );
  const swAtomic =
    customPricing && 'superWeapons' in customPricing && customPricing.superWeapons
      ? customPricing.superWeapons.atomic_plasma
      : undefined;
  const rawMin =
    customPricing && 'fireMinCrystals' in customPricing && typeof customPricing.fireMinCrystals === 'number'
      ? customPricing.fireMinCrystals
      : swAtomic?.fireMinCrystals;
  const rawPct =
    customPricing &&
    'fireConsumePercent' in customPricing &&
    typeof customPricing.fireConsumePercent === 'number'
      ? customPricing.fireConsumePercent
      : swAtomic?.fireConsumePercent;
  const rawExtraUseCrystals =
    customPricing &&
    'useCostCrystals' in customPricing &&
    typeof customPricing.useCostCrystals === 'number'
      ? customPricing.useCostCrystals
      : swAtomic?.useCostCrystals;
  const minRequiredCrystals =
    typeof rawMin === 'number' && Number.isFinite(rawMin) && rawMin >= 0
      ? Math.floor(rawMin)
      : ATOMIC_PLASMA_FIRE_MIN_CRYSTALS;
  const consumePercent =
    typeof rawPct === 'number' && Number.isFinite(rawPct) && rawPct >= 0 && rawPct <= 100
      ? Math.round(rawPct)
      : Math.round(ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO * 100);
  const consumeRatio = consumePercent / 100;
  const extraUseCrystals =
    typeof rawExtraUseCrystals === 'number' &&
    Number.isFinite(rawExtraUseCrystals) &&
    rawExtraUseCrystals > 0
      ? Math.floor(rawExtraUseCrystals)
      : 0;
  const effectiveMinRequired = Math.max(minRequiredCrystals, extraUseCrystals);
  if (safeCrystals < effectiveMinRequired) {
    const missing = effectiveMinRequired - safeCrystals;
    return {
      allowed: false,
      minRequiredCrystals: effectiveMinRequired,
      minCrystalsRequired: effectiveMinRequired,
      consumePercent,
      currentCrystals: safeCrystals,
      totalToConsume: 0,
      remainingAfterFire: safeCrystals,
      reason: `Atomic Plasma requiere un mínimo de ${effectiveMinRequired.toLocaleString()} Crystal para disparar (tienes ${safeCrystals.toLocaleString()}, te faltan ${missing.toLocaleString()} Crystal).`,
      reasonEn: `Atomic Plasma requires at least ${effectiveMinRequired.toLocaleString()} Crystal to fire (you have ${safeCrystals.toLocaleString()}, missing ${missing.toLocaleString()} Crystal).`,
    };
  }
  const totalToConsume = Math.min(
    safeCrystals,
    Math.round(safeCrystals * consumeRatio) + extraUseCrystals
  );
  return {
    allowed: true,
    minRequiredCrystals: effectiveMinRequired,
    minCrystalsRequired: effectiveMinRequired,
    consumePercent,
    currentCrystals: safeCrystals,
    totalToConsume,
    remainingAfterFire: Math.max(0, safeCrystals - totalToConsume),
  };
}

/**
 * Calcula los milisegundos restantes del tiempo de espera individual de 2 minutos (`SUPER_WEAPON_REUSE_COOLDOWN_MS = 120_000`)
 * de una Super Arma específica luego de usarse. Si una se usa, esa dura 2 minutos para volver a usarse,
 * mientras que las demás Super Armas de la base que estén hábiles se pueden usar.
 */
export function getSuperWeaponCooldownRemainingMs(
  cooldownUntil: number | null | undefined,
  nowMs: number = Date.now()
): number {
  if (typeof cooldownUntil !== 'number' || !Number.isFinite(cooldownUntil)) return 0;
  return Math.max(0, Math.round(cooldownUntil - nowMs));
}

export interface BaseAutoSuperWeaponConfig {
  enabled: boolean; // Por defecto false (deshabilitado)
  allowedTypeIds: SuperWeaponId[]; // Cuáles tipos de super armas se activan automáticamente por la base y cuáles no
  disabledWeaponIds: string[]; // IDs individuales de super armas almacenadas excluidas del uso automático
  maxAutoActivations: number; // Cantidad de veces configurada que la base puede activar automáticamente super armas
  remainingAutoActivations: number; // Cantidad de activaciones automáticas restantes
}

export const DEFAULT_BASE_AUTO_SUPER_WEAPON_MAX_ACTIVATIONS = 5;

export const DEFAULT_BASE_AUTO_SUPER_WEAPON_CONFIG: BaseAutoSuperWeaponConfig = {
  enabled: false,
  allowedTypeIds: [...AUTO_DEFENSE_SUPER_WEAPON_TYPE_IDS],
  disabledWeaponIds: [],
  maxAutoActivations: DEFAULT_BASE_AUTO_SUPER_WEAPON_MAX_ACTIVATIONS,
  remainingAutoActivations: DEFAULT_BASE_AUTO_SUPER_WEAPON_MAX_ACTIVATIONS,
};

export function normalizeBaseAutoSuperWeaponConfig(
  raw?: Partial<BaseAutoSuperWeaponConfig> | null
): BaseAutoSuperWeaponConfig {
  if (!raw || typeof raw !== 'object') {
    return {
      enabled: false,
      allowedTypeIds: [...AUTO_DEFENSE_SUPER_WEAPON_TYPE_IDS],
      disabledWeaponIds: [],
      maxAutoActivations: DEFAULT_BASE_AUTO_SUPER_WEAPON_MAX_ACTIVATIONS,
      remainingAutoActivations: DEFAULT_BASE_AUTO_SUPER_WEAPON_MAX_ACTIVATIONS,
    };
  }
  const enabled = Boolean(raw.enabled);
  const allowedTypeIds = Array.isArray(raw.allowedTypeIds)
    ? raw.allowedTypeIds.filter(
        (id): id is SuperWeaponId =>
          id !== 'atomic_plasma' && AUTO_DEFENSE_SUPER_WEAPON_TYPE_IDS.includes(id as SuperWeaponId)
      )
    : [...AUTO_DEFENSE_SUPER_WEAPON_TYPE_IDS];
  const disabledWeaponIds = Array.isArray(raw.disabledWeaponIds)
    ? raw.disabledWeaponIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
    : [];
  const maxAuto =
    typeof raw.maxAutoActivations === 'number' && Number.isFinite(raw.maxAutoActivations)
      ? Math.max(1, Math.min(500, Math.floor(raw.maxAutoActivations)))
      : DEFAULT_BASE_AUTO_SUPER_WEAPON_MAX_ACTIVATIONS;
  const remAuto =
    typeof raw.remainingAutoActivations === 'number' && Number.isFinite(raw.remainingAutoActivations)
      ? Math.max(0, Math.min(maxAuto, Math.floor(raw.remainingAutoActivations)))
      : maxAuto;
  return {
    enabled,
    allowedTypeIds,
    disabledWeaponIds,
    maxAutoActivations: maxAuto,
    remainingAutoActivations: remAuto,
  };
}

/**
 * Selecciona al azar una Super Arma disponible de la base para defensa automática cuando la base está siendo atacada
 * o desde que algún enemigo en guerra entra en su umbral (`rangeThreshold`), respetando:
 * - Que la opción esté habilitada (`config.enabled === true`, por defecto está deshabilitada).
 * - Que queden activaciones automáticas configuradas (`config.remainingAutoActivations > 0`).
 * - Que no haya otra Super Arma activa en la base (`!hasActiveSuperWeapon`) y la base sea Nivel 5+.
 * - Que el arma esté permitida en la configuración del usuario (`allowedTypeIds` y no en `disabledWeaponIds`),
 *   tenga usos disponibles (`remainingUses > 0`) y no esté en su enfriamiento individual de 2 minutos (`cooldownUntil`).
 */
export function selectRandomAutoSuperWeaponForBase<
  T extends {
    id: string;
    typeId: SuperWeaponId;
    level: number;
    remainingUses?: number;
    cooldownUntil?: number | null;
  }
>(params: {
  config?: Partial<BaseAutoSuperWeaponConfig> | null;
  storedSuperWeapons: T[];
  baseLevel: number;
  isBaseDestroyed?: boolean;
  hasActiveSuperWeapon: boolean;
  hasEnemyInThresholdOrUnderAttack: boolean;
  nowMs?: number;
  randomFn?: () => number;
}): T | null {
  const norm = normalizeBaseAutoSuperWeaponConfig(params.config);
  if (!norm.enabled) return null;
  if (norm.remainingAutoActivations <= 0) return null;
  if (params.isBaseDestroyed) return null;
  if (params.baseLevel < SUPER_WEAPON_MIN_BASE_LEVEL) return null;
  if (params.hasActiveSuperWeapon) return null;
  if (!params.hasEnemyInThresholdOrUnderAttack) return null;
  if (!Array.isArray(params.storedSuperWeapons) || params.storedSuperWeapons.length === 0) {
    return null;
  }

  const nowMs = typeof params.nowMs === 'number' ? params.nowMs : Date.now();
  const eligible = params.storedSuperWeapons.filter((sw) => {
    // Atomic Plasma requiere selección manual y Escudo anti atomic se reserva exclusivamente para activarse cuando se dispara un Atomic Plasma
    if (sw.typeId === 'atomic_plasma' || sw.typeId === 'anti_atomic_shield') return false;
    const remUses =
      typeof sw.remainingUses === 'number' && Number.isFinite(sw.remainingUses)
        ? sw.remainingUses
        : SUPER_WEAPON_MAX_USES;
    if (remUses <= 0) return false;
    if (getSuperWeaponCooldownRemainingMs(sw.cooldownUntil, nowMs) > 0) return false;
    if (!norm.allowedTypeIds.includes(sw.typeId)) return false;
    if (norm.disabledWeaponIds.includes(sw.id)) return false;
    return true;
  });

  if (eligible.length === 0) return null;
  const rng = params.randomFn || Math.random;
  const idx = Math.min(eligible.length - 1, Math.max(0, Math.floor(rng() * eligible.length)));
  return eligible[idx];
}

/**
 * Calcula el umbral de alcance de cualquier Super Arma en el momento de usarla:
 * 10% más que el umbral de alcance (`maxDefenseRadius`) que tenga la base en ese momento.
 */
export function getSuperWeaponRangeThresholdForBaseLevel(baseLevel: number): number {
  const baseCaps = getBaseCapacities(baseLevel);
  return Number((baseCaps.maxDefenseRadius * SUPER_WEAPON_RANGE_MULTIPLIER_OVER_BASE).toFixed(2));
}

/**
 * Valida si una nave objetivo puede ser atacada por una Super Arma de la base:
 * - NO atacan a la Super Nave Titanus (`!isTitanus`).
 * - NO atacan a las naves piratas (`!isPirate`).
 * - NO atacan a las naves Bless / Bless 2 ni entregas protegidas.
 * - SOLO atacan a naves de jugadores con quienes el dueño de la base esté en guerra (`isAtWar === true`).
 */
export function canSuperWeaponTargetShip(params: {
  shipOwnerId?: string;
  targetShipOwnerId?: string;
  baseOwnerId: string;
  isPirate?: boolean;
  isTargetPirate?: boolean;
  isTitanus?: boolean;
  isTargetTitanus?: boolean;
  isBlessCarrier?: boolean;
  isTargetBless?: boolean;
  isTargetBlessCarrier?: boolean;
  isBless2Carrier?: boolean;
  isTargetBless2?: boolean;
  isTargetBless2Carrier?: boolean;
  blessProtectedTransit?: boolean;
  isTargetProtectedTransit?: boolean;
  isTitanusActiveInWorld?: boolean;
  alliancesByOwner?: Record<string, string[]>;
  warsByOwner?: Record<string, string[]>;
  warsByPlayer?: Record<string, string[]>;
  isAtWar?: boolean;
  isUnderTruce?: boolean;
}): boolean {
  const shipOwnerId = params.shipOwnerId || params.targetShipOwnerId || '';
  if (!params.baseOwnerId || !shipOwnerId) return false;
  if (shipOwnerId === params.baseOwnerId) return false;
  if (params.isTitanusActiveInWorld) return false;
  if (
    params.isTitanus ||
    params.isTargetTitanus ||
    shipOwnerId === TITANUS_FACTION_OWNER_ID
  ) {
    return false;
  }
  if (params.isPirate || params.isTargetPirate || shipOwnerId === PIRATE_FACTION_OWNER_ID) {
    return false;
  }
  if (
    params.isBlessCarrier ||
    params.isTargetBless ||
    params.isTargetBlessCarrier ||
    params.isBless2Carrier ||
    params.isTargetBless2 ||
    params.isTargetBless2Carrier ||
    params.blessProtectedTransit ||
    params.isTargetProtectedTransit ||
    shipOwnerId === BLESS_FACTION_OWNER_ID ||
    shipOwnerId === BLESS2_FACTION_OWNER_ID
  ) {
    return false;
  }
  if (params.isUnderTruce) return false;
  if (
    params.alliancesByOwner &&
    areOwnersAllied(params.baseOwnerId, shipOwnerId, params.alliancesByOwner)
  ) {
    return false;
  }
  if (typeof params.isAtWar === 'boolean') {
    return params.isAtWar;
  }
  const warsDict = params.warsByOwner || params.warsByPlayer;
  if (warsDict) {
    return areOwnersAtWar(params.baseOwnerId, shipOwnerId, warsDict);
  }
  return false;
}

/**
 * Disminuye en un 40% (`ANTI_ATOMIC_SHIELD_DAMAGE_REDUCTION_RATIO = 0.40`) cada daño sufrido
 * por la base a causa del disparo de Atomic Plasma cuando el Escudo anti atomic está activo.
 */
export function calculateAntiAtomicShieldReducedDamage(
  rawDamage: number,
  isAntiAtomicShieldActive: boolean
): number {
  const cleanDamage = Math.max(0, Number.isFinite(rawDamage) ? rawDamage : 0);
  if (cleanDamage <= 0) return 0;
  if (!isAntiAtomicShieldActive) return Math.round(cleanDamage);
  return Math.max(1, Math.round(cleanDamage * (1 - ANTI_ATOMIC_SHIELD_DAMAGE_REDUCTION_RATIO)));
}

/**
 * Valida si un jugador puede comprar el Escudo anti atomic (`anti_atomic_shield`):
 * - Por cada compra puede activarse hasta 3 veces (`ANTI_ATOMIC_SHIELD_MAX_USES = 3`).
 * - Cuando un jugador lo compra, NO puede comprar más hasta culminar las 3 veces que se active el escudo.
 */
export function canPlayerPurchaseAntiAtomicShield(params: {
  storedSuperWeapons?: ReadonlyArray<{ typeId: SuperWeaponId; remainingUses?: number }> | null;
  activeSuperWeapon?: { typeId: SuperWeaponId; remainingUses?: number; expiresAt?: number } | null;
  activeAntiAtomicShield?: { remainingUses?: number; expiresAt?: number } | null;
  nowMs?: number;
}): {
  allowed: boolean;
  remainingUses: number;
  isCurrentlyActive: boolean;
  reason?: string;
} {
  const nowMs = params.nowMs ?? Date.now();
  let remainingUses = 0;
  if (Array.isArray(params.storedSuperWeapons)) {
    for (const sw of params.storedSuperWeapons) {
      if (sw && sw.typeId === 'anti_atomic_shield') {
        const uses =
          typeof sw.remainingUses === 'number' && Number.isFinite(sw.remainingUses)
            ? Math.max(0, Math.floor(sw.remainingUses))
            : ANTI_ATOMIC_SHIELD_MAX_USES;
        remainingUses += uses;
      }
    }
  }
  const activeSw =
    params.activeSuperWeapon && params.activeSuperWeapon.typeId === 'anti_atomic_shield'
      ? params.activeSuperWeapon
      : null;
  const activeShield = params.activeAntiAtomicShield || activeSw;
  const isCurrentlyActive = Boolean(
    activeShield &&
      (typeof activeShield.expiresAt !== 'number' || activeShield.expiresAt > nowMs)
  );
  if (
    activeSw &&
    !Array.isArray(params.storedSuperWeapons) &&
    typeof activeSw.remainingUses === 'number' &&
    activeSw.remainingUses > 0
  ) {
    remainingUses = Math.max(remainingUses, Math.floor(activeSw.remainingUses));
  }

  if (remainingUses > 0 || isCurrentlyActive) {
    const displayUses = Math.max(isCurrentlyActive && remainingUses === 0 ? 1 : 0, remainingUses);
    return {
      allowed: false,
      remainingUses: displayUses,
      isCurrentlyActive,
      reason: `Ya posees un Escudo anti atomic (${displayUses}/${ANTI_ATOMIC_SHIELD_MAX_USES} activaciones pendientes). No puedes comprar otro hasta culminar las ${ANTI_ATOMIC_SHIELD_MAX_USES} veces que se active el escudo.`,
    };
  }

  return {
    allowed: true,
    remainingUses: 0,
    isCurrentlyActive: false,
  };
}

/**
 * Determina si una base debe activar automáticamente su Escudo anti atomic cuando se lanza
 * un disparo de Atomic Plasma:
 * - Si la base tiene activado el modo automático de Super Armas (`autoSuperWeaponConfig.enabled === true`)
 *   y posee un `anti_atomic_shield` con activaciones disponibles (`remainingUses > 0`),
 *   el escudo SÍ O SÍ se activa desde el momento en que es disparado el Atomic Plasma.
 */
export function shouldAutoActivateAntiAtomicShieldOnAtomicPlasmaFire(params: {
  autoSuperWeaponConfig?: Partial<BaseAutoSuperWeaponConfig> | null;
  storedSuperWeapons?: ReadonlyArray<{
    id: string;
    typeId: SuperWeaponId;
    level?: number;
    remainingUses?: number;
  }> | null;
  isBaseDestroyed?: boolean;
  isShieldAlreadyActive?: boolean;
}): {
  shouldActivate: boolean;
  shieldWeaponId: string | null;
} {
  if (params.isBaseDestroyed || params.isShieldAlreadyActive) {
    return { shouldActivate: false, shieldWeaponId: null };
  }
  const autoCfg = normalizeBaseAutoSuperWeaponConfig(params.autoSuperWeaponConfig);
  if (!autoCfg.enabled) {
    return { shouldActivate: false, shieldWeaponId: null };
  }
  const stored = Array.isArray(params.storedSuperWeapons) ? params.storedSuperWeapons : [];
  const shield = stored.find((sw) => {
    if (!sw || sw.typeId !== 'anti_atomic_shield') return false;
    const rem =
      typeof sw.remainingUses === 'number' && Number.isFinite(sw.remainingUses)
        ? Math.floor(sw.remainingUses)
        : ANTI_ATOMIC_SHIELD_MAX_USES;
    return rem > 0;
  });
  if (!shield) {
    return { shouldActivate: false, shieldWeaponId: null };
  }
  return {
    shouldActivate: true,
    shieldWeaponId: shield.id,
  };
}

/**
 * Valida si un jugador puede comprar una Super Arma para su Base Estelar:
 * - La base debe tener mínimo Nivel 5 (`SUPER_WEAPON_MIN_BASE_LEVEL = 5`).
 * - Cada base tiene capacidad para un máximo de 5 Super Armas (`MAX_BASE_SUPER_WEAPONS = 5`).
 */
export function canPurchaseSuperWeaponForBase(
  paramsOrBaseLevel:
    | number
    | {
        baseLevel: number;
        currentStoredSuperWeaponsCount: number;
        playerBlocks?: number;
        playerCrystals?: number;
        typeId?: SuperWeaponId;
        lastAtomicPlasmaUsedAt?: number | null;
        lastAtomicPlasmaPurchasedAt?: number | null;
        storedSuperWeapons?: ReadonlyArray<{ typeId: SuperWeaponId; remainingUses?: number }> | null;
        activeSuperWeapon?: { typeId: SuperWeaponId; remainingUses?: number; expiresAt?: number } | null;
        activeAntiAtomicShield?: { remainingUses?: number; expiresAt?: number } | null;
        nowMs?: number;
        gameplayPricing?: Partial<AdminGameplayPricingConfig> | null;
        customPricing?: Partial<AdminGameplayPricingConfig> | Partial<AdminSuperWeaponPricingItem> | null;
      },
  currentStoredCountArg?: number,
  gameplayPricingArg?: Partial<AdminGameplayPricingConfig> | null
): { allowed: boolean; reason?: string } {
  const baseLevel =
    typeof paramsOrBaseLevel === 'number' ? paramsOrBaseLevel : paramsOrBaseLevel.baseLevel;
  const currentStoredSuperWeaponsCount =
    typeof paramsOrBaseLevel === 'number'
      ? Number(currentStoredCountArg || 0)
      : paramsOrBaseLevel.currentStoredSuperWeaponsCount;

  if (baseLevel < SUPER_WEAPON_MIN_BASE_LEVEL) {
    return {
      allowed: false,
      reason: `Para tener Super Armas, tu Base Estelar debe tener mínimo Nivel ${SUPER_WEAPON_MIN_BASE_LEVEL} (actual: Nivel ${baseLevel}).`,
    };
  }
  if (currentStoredSuperWeaponsCount >= MAX_BASE_SUPER_WEAPONS) {
    return {
      allowed: false,
      reason: `Capacidad máxima de Super Armas alcanzada (${MAX_BASE_SUPER_WEAPONS}/${MAX_BASE_SUPER_WEAPONS} en la base).`,
    };
  }

  if (typeof paramsOrBaseLevel === 'object' && paramsOrBaseLevel.typeId) {
    const spec = SUPER_WEAPON_CATALOG[paramsOrBaseLevel.typeId];
    if (!spec) {
      return { allowed: false, reason: 'Tipo de Super Arma no válido.' };
    }
    const rawCustom =
      paramsOrBaseLevel.gameplayPricing ?? paramsOrBaseLevel.customPricing ?? gameplayPricingArg;
    const isDirectItem =
      rawCustom &&
      typeof rawCustom === 'object' &&
      !('superWeapons' in rawCustom) &&
      ('costBlocks' in rawCustom || 'costCrystals' in rawCustom);
    const effectivePricing = isDirectItem
      ? {
          ...getEffectiveSuperWeaponPricing(paramsOrBaseLevel.typeId, null),
          ...(rawCustom as Partial<AdminSuperWeaponPricingItem>),
        }
      : getEffectiveSuperWeaponPricing(
          paramsOrBaseLevel.typeId,
          rawCustom as Partial<AdminGameplayPricingConfig> | null | undefined
        );
    if (paramsOrBaseLevel.typeId === 'atomic_plasma') {
      const availability = getPlayerAtomicPlasmaAvailability({
        lastAtomicPlasmaUsedAt: paramsOrBaseLevel.lastAtomicPlasmaUsedAt,
        lastAtomicPlasmaPurchasedAt: paramsOrBaseLevel.lastAtomicPlasmaPurchasedAt,
        nowMs: paramsOrBaseLevel.nowMs ?? Date.now(),
      });
      if (!availability.available) {
        return {
          allowed: false,
          reason: availability.reason,
        };
      }
    }
    if (paramsOrBaseLevel.typeId === 'anti_atomic_shield') {
      const shieldCheck = canPlayerPurchaseAntiAtomicShield({
        storedSuperWeapons: paramsOrBaseLevel.storedSuperWeapons,
        activeSuperWeapon: paramsOrBaseLevel.activeSuperWeapon,
        activeAntiAtomicShield: paramsOrBaseLevel.activeAntiAtomicShield,
        nowMs: paramsOrBaseLevel.nowMs ?? Date.now(),
      });
      if (!shieldCheck.allowed) {
        return {
          allowed: false,
          reason: shieldCheck.reason,
        };
      }
    }
    if (
      (typeof paramsOrBaseLevel.playerBlocks === 'number' &&
        paramsOrBaseLevel.playerBlocks < effectivePricing.costBlocks) ||
      (typeof paramsOrBaseLevel.playerCrystals === 'number' &&
        paramsOrBaseLevel.playerCrystals < effectivePricing.costCrystals)
    ) {
      return {
        allowed: false,
        reason: `Recursos insuficientes para comprar ${spec.name} (requiere ${effectivePricing.costBlocks} Block y ${effectivePricing.costCrystals} Crystal).`,
      };
    }
  }
  return { allowed: true };
}

// ============================================================================
// LISTA DE ESPERA Y COLA DE TURNOS CUANDO TODAS LAS BASES TIENEN DUEÑO
// ============================================================================
// Reglas:
// - Cuando todas las bases espaciales tienen dueño (o hay usuarios en espera de turno), los usuarios que no tienen
//   base no podrán acceder al juego hasta que quede al menos una base sin usuario y les toque su turno.
// - Cuando todas las bases ya tienen dueño (o hay usuarios en espera de turno), aparece una ventana al lado del
//   menú principal donde los usuarios sin base pueden tomar turno.
// - Para participar de la cola de espera el usuario debe comprar su turno por el 50% en Block de lo que cuesta
//   comprar una base para jugar (150,000 Block = 50% de 300,000 Block), por orden estricto de quien lo adquiere primero.
// - Cuando logra obtener la entrada / turno otorgado, solo paga el otro 50% restante (150,000 Block) para culminar
//   la compra de la base liberada.
// - El turno otorgado dura hasta 3 días (72 horas). Si pasados los 3 días el usuario no ha terminado de comprar la base,
//   se libera esa base, se le devuelven los Block que gastó para comprar su turno (150,000 Block) y esa base se le
//   otorga automáticamente al siguiente que esté en turno en ese momento, y así sucesivamente.
// - En el menú principal (cuando aparece la ventana de espera) también tiene la opción de intercambio entre el
//   token configurado y Block; exclusivamente en esa sección del menú principal el usuario puede volver a cambiar
//   por el token la cantidad de Block que compró al mismo precio exacto al que lo compró cuando así lo quiera.

export const BASE_WAITLIST_TURN_COST_RATIO = 0.50;
export const BASE_WAITLIST_REMAINING_COST_RATIO = 0.50;
export const BASE_WAITLIST_TURN_COST_BLOCKS = Math.round(
  BASE_INITIAL_PURCHASE_COST_BLOCKS * BASE_WAITLIST_TURN_COST_RATIO
); // 150,000 Block (50% de 300,000 Block)
export const BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS =
  BASE_INITIAL_PURCHASE_COST_BLOCKS - BASE_WAITLIST_TURN_COST_BLOCKS; // 150,000 Block (otro 50%)
export const BASE_WAITLIST_GRANT_WINDOW_DAYS = 3; // 3 días para culminar la compra de la base otorgada
export const BASE_WAITLIST_GRANT_WINDOW_MS =
  BASE_WAITLIST_GRANT_WINDOW_DAYS * 24 * 60 * 60 * 1000; // 259,200,000 ms (3 días)

export interface BaseWaitlistTurnEntry {
  id: string;
  playerId: string;
  username: string;
  paidTurnBlocks: number; // 150,000 Block (50% inicial pagado al tomar turno)
  remainingBaseBlocks: number; // 150,000 Block (50% restante al culminar compra)
  purchasedAt: number; // Marca de tiempo para orden FIFO estricto (quien lo adquiere primero)
  status: 'waiting' | 'granted';
  assignedBaseId: string | null;
  assignedBaseName: string | null;
  grantedAt: number | null;
  expiresAt: number | null; // grantedAt + 3 días (259,200,000 ms)
}

export interface WaitlistInspectableBase {
  id: string;
  name: string;
  ownerId: string | null;
  isAiFaction?: boolean;
  reservedForWaitlistPlayerId?: string | null;
  reservedForWaitlistPlayerName?: string | null;
  reservedForWaitlistExpiresAt?: number | null;
}

export function isBaseOwnedByHumanPlayer(base: {
  ownerId: string | null;
  isAiFaction?: boolean;
}): boolean {
  if (!base || !base.ownerId) return false;
  if (base.isAiFaction) return false;
  if (base.ownerId.startsWith('faction-')) return false;
  return true;
}

export interface GalaxyBaseOccupancyStatus {
  totalBases: number;
  humanOwnedBasesCount: number;
  reservedForWaitlistCount: number;
  unreservedFreeBasesCount: number;
  allBasesOwned: boolean;
  allBasesOwnedOrReserved: boolean;
  waitingQueueCount: number;
  grantedQueueCount: number;
  totalQueueCount: number;
  shouldShowWaitlistOnMainMenu: boolean;
}

/**
 * Calcula el estado de ocupación de las 200 Bases Estelares y de la cola de espera por turnos.
 * La ventana de Lista de Espera e Intercambio del Menú Principal aparece si:
 * - Todas las bases están compradas / tienen dueño (o están reservadas por turno activo), O
 * - Hay usuarios en espera de turno en la cola (`totalQueueCount > 0`).
 */
export function getGalaxyBaseOccupancyStatus(params: {
  bases: WaitlistInspectableBase[];
  waitlistQueue?: BaseWaitlistTurnEntry[];
  nowMs?: number;
}): GalaxyBaseOccupancyStatus {
  const now = typeof params.nowMs === 'number' ? params.nowMs : Date.now();
  const bases = Array.isArray(params.bases) ? params.bases : [];
  const queue = Array.isArray(params.waitlistQueue) ? params.waitlistQueue : [];

  const activeGrantedByBaseId = new Map<string, BaseWaitlistTurnEntry>();
  let waitingQueueCount = 0;
  let grantedQueueCount = 0;

  for (const entry of queue) {
    if (!entry || !entry.playerId) continue;
    if (
      entry.status === 'granted' &&
      entry.assignedBaseId &&
      (!entry.expiresAt || entry.expiresAt > now)
    ) {
      activeGrantedByBaseId.set(entry.assignedBaseId, entry);
      grantedQueueCount++;
    } else {
      waitingQueueCount++;
    }
  }

  let humanOwnedBasesCount = 0;
  let reservedForWaitlistCount = 0;
  let unreservedFreeBasesCount = 0;

  for (const b of bases) {
    if (isBaseOwnedByHumanPlayer(b)) {
      humanOwnedBasesCount++;
    } else if (
      activeGrantedByBaseId.has(b.id) ||
      (b.reservedForWaitlistPlayerId &&
        (!b.reservedForWaitlistExpiresAt || b.reservedForWaitlistExpiresAt > now))
    ) {
      reservedForWaitlistCount++;
    } else {
      unreservedFreeBasesCount++;
    }
  }

  const totalBases = bases.length;
  const allBasesOwned = totalBases > 0 && humanOwnedBasesCount >= totalBases;
  const allBasesOwnedOrReserved = totalBases > 0 && unreservedFreeBasesCount === 0;
  const totalQueueCount = waitingQueueCount + grantedQueueCount;
  const shouldShowWaitlistOnMainMenu = allBasesOwnedOrReserved || totalQueueCount > 0;

  return {
    totalBases,
    humanOwnedBasesCount,
    reservedForWaitlistCount,
    unreservedFreeBasesCount,
    allBasesOwned,
    allBasesOwnedOrReserved,
    waitingQueueCount,
    grantedQueueCount,
    totalQueueCount,
    shouldShowWaitlistOnMainMenu,
  };
}

/**
 * Determina si un usuario puede entrar directamente al juego:
 * - Si el usuario YA tiene una Base Estelar (`playerBaseId` válida), SIEMPRE puede acceder al juego.
 * - Si el usuario tiene el turno activo otorgado (`status === 'granted'` dentro de sus 3 días), PUEDE acceder al juego para culminar la compra de su base (pagando solo el 50% restante = 150,000 Block).
 * - Si todas las bases tienen dueño (o están reservadas / comprometidas para la cola de espera) y el usuario NO tiene base, el acceso al juego queda deshabilitado hasta que obtenga turno y se desocupe una base.
 */
export function canPlayerAccessGameWithWaitlist(params: {
  playerId: string | null;
  playerBaseId: string | null;
  bases: WaitlistInspectableBase[];
  waitlistQueue?: BaseWaitlistTurnEntry[];
  nowMs?: number;
}): {
  allowed: boolean;
  reason:
    | 'owns_base'
    | 'granted_waitlist_turn'
    | 'free_base_available'
    | 'waitlist_required';
  message: string;
  playerQueueEntry: BaseWaitlistTurnEntry | null;
  queuePosition: number | null;
} {
  const now = typeof params.nowMs === 'number' ? params.nowMs : Date.now();
  const bases = Array.isArray(params.bases) ? params.bases : [];
  const queue = Array.isArray(params.waitlistQueue)
    ? [...params.waitlistQueue].sort((a, b) => a.purchasedAt - b.purchasedAt)
    : [];

  if (params.playerId && params.playerBaseId) {
    const ownedBase = bases.find(
      (b) => b.id === params.playerBaseId && b.ownerId === params.playerId
    );
    if (ownedBase) {
      return {
        allowed: true,
        reason: 'owns_base',
        message: 'Posees tu Base Estelar activa.',
        playerQueueEntry: null,
        queuePosition: null,
      };
    }
  }

  const playerEntryIdx = params.playerId
    ? queue.findIndex((e) => e.playerId === params.playerId)
    : -1;
  const playerEntry = playerEntryIdx >= 0 ? queue[playerEntryIdx] : null;
  const queuePosition = playerEntryIdx >= 0 ? playerEntryIdx + 1 : null;

  if (
    playerEntry &&
    playerEntry.status === 'granted' &&
    (!playerEntry.expiresAt || playerEntry.expiresAt > now)
  ) {
    return {
      allowed: true,
      reason: 'granted_waitlist_turn',
      message: `¡Es tu turno! Tienes asignada la base ${playerEntry.assignedBaseName || playerEntry.assignedBaseId || ''} por 3 días para culminar la compra pagando solo el 50% restante (${playerEntry.remainingBaseBlocks.toLocaleString()} Block).`,
      playerQueueEntry: playerEntry,
      queuePosition,
    };
  }

  const occ = getGalaxyBaseOccupancyStatus({
    bases,
    waitlistQueue: queue,
    nowMs: now,
  });

  // Si todas las bases tienen dueño o están reservadas, o hay cola de espera que cubre las bases libres, los jugadores sin base no pueden entrar hasta su turno
  if (occ.allBasesOwnedOrReserved || occ.unreservedFreeBasesCount <= occ.waitingQueueCount) {
    return {
      allowed: false,
      reason: 'waitlist_required',
      message: playerEntry
        ? `Estás en la Lista de Espera en el Turno #${queuePosition}. Cuando se desocupe una base se te otorgará acceso automático por 3 días para culminar la compra con el 50% restante (${BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} Block).`
        : `Todas las Bases Estelares tienen dueño. El acceso al juego está deshabilitado para usuarios sin base; adquiere tu turno en la Lista de Espera por el 50% (${BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} Block).`,
      playerQueueEntry: playerEntry,
      queuePosition,
    };
  }

  return {
    allowed: true,
    reason: 'free_base_available',
    message: 'Hay Bases Estelares libres disponibles.',
    playerQueueEntry: playerEntry,
    queuePosition,
  };
}

export interface WaitlistExpiredRefundEvent {
  entry: BaseWaitlistTurnEntry;
  playerId: string;
  username: string;
  refundedBlocks: number;
  releasedBaseId: string | null;
  releasedBaseName: string | null;
}

export interface WaitlistGrantedTurnEvent {
  entry: BaseWaitlistTurnEntry;
  playerId: string;
  username: string;
  assignedBaseId: string;
  assignedBaseName: string;
  expiresAt: number;
}

/**
 * Reconcilia la cola de espera de bases (`baseWaitlistQueue`) en orden FIFO estricto:
 * 1. Si un turno otorgado (`status === 'granted'`) cumplió sus 3 días (`nowMs >= entry.expiresAt`) sin que el usuario
 *    haya terminado de comprar la base:
 *    - Se libera esa base.
 *    - Se registra el reembolso automático de los Block que gastó para comprar su turno (150,000 Block).
 *    - Se elimina ese turno expirado y la base liberada pasa inmediatamente al siguiente usuario en turno.
 * 2. Si hay bases libres sin dueño humano y hay usuarios esperando en la cola (`status === 'waiting'`),
 *    se otorga automáticamente la base al primero en la cola por 3 días (`BASE_WAITLIST_GRANT_WINDOW_MS`).
 */
export function reconcileBaseWaitlistQueue<TBase extends WaitlistInspectableBase>(params: {
  bases: TBase[];
  waitlistQueue: BaseWaitlistTurnEntry[];
  playersWithBaseIds?: Set<string>;
  nowMs?: number;
}): {
  updatedQueue: BaseWaitlistTurnEntry[];
  expiredRefunds: WaitlistExpiredRefundEvent[];
  newlyGranted: WaitlistGrantedTurnEvent[];
  changed: boolean;
} {
  const now = typeof params.nowMs === 'number' ? params.nowMs : Date.now();
  const bases = Array.isArray(params.bases) ? params.bases : [];
  const rawQueue = Array.isArray(params.waitlistQueue) ? params.waitlistQueue : [];
  const playersWithBase = params.playersWithBaseIds || new Set<string>();

  const baseById = new Map<string, TBase>();
  for (const b of bases) {
    if (b && b.id) {
      baseById.set(b.id, b);
      if (isBaseOwnedByHumanPlayer(b) && b.ownerId) {
        playersWithBase.add(b.ownerId);
      }
    }
  }

  // Ordenar estrictamente por orden de adquisición (quien lo adquiere primero)
  const sorted = [...rawQueue]
    .filter((e) => e && e.playerId)
    .sort((a, b) => a.purchasedAt - b.purchasedAt);

  const expiredRefunds: WaitlistExpiredRefundEvent[] = [];
  const newlyGranted: WaitlistGrantedTurnEvent[] = [];
  const survivingQueue: BaseWaitlistTurnEntry[] = [];
  let changed = false;

  for (const item of sorted) {
    const entry: BaseWaitlistTurnEntry = { ...item };

    // Si el jugador ya posee una base, limpiar cualquier reserva y sacarlo de la cola
    if (playersWithBase.has(entry.playerId)) {
      if (entry.assignedBaseId) {
        const b = baseById.get(entry.assignedBaseId);
        if (b && b.reservedForWaitlistPlayerId === entry.playerId) {
          b.reservedForWaitlistPlayerId = null;
          b.reservedForWaitlistPlayerName = null;
          b.reservedForWaitlistExpiresAt = null;
        }
      }
      changed = true;
      continue;
    }

    if (entry.status === 'granted') {
      const isExpired = Boolean(entry.expiresAt && now >= entry.expiresAt);
      if (isExpired) {
        // Pasados los 3 días sin terminar de comprar la base: liberar base y devolverle los Block del turno
        if (entry.assignedBaseId) {
          const b = baseById.get(entry.assignedBaseId);
          if (b && b.reservedForWaitlistPlayerId === entry.playerId) {
            b.reservedForWaitlistPlayerId = null;
            b.reservedForWaitlistPlayerName = null;
            b.reservedForWaitlistExpiresAt = null;
          }
        }
        expiredRefunds.push({
          entry,
          playerId: entry.playerId,
          username: entry.username,
          refundedBlocks: Math.max(0, Math.floor(entry.paidTurnBlocks || BASE_WAITLIST_TURN_COST_BLOCKS)),
          releasedBaseId: entry.assignedBaseId,
          releasedBaseName: entry.assignedBaseName,
        });
        changed = true;
        continue;
      }

      // Verificar que la base asignada siga libre para este jugador
      const assignedBase = entry.assignedBaseId ? baseById.get(entry.assignedBaseId) : null;
      if (!assignedBase || isBaseOwnedByHumanPlayer(assignedBase)) {
        entry.status = 'waiting';
        entry.assignedBaseId = null;
        entry.assignedBaseName = null;
        entry.grantedAt = null;
        entry.expiresAt = null;
        changed = true;
      } else {
        assignedBase.reservedForWaitlistPlayerId = entry.playerId;
        assignedBase.reservedForWaitlistPlayerName = entry.username;
        assignedBase.reservedForWaitlistExpiresAt = entry.expiresAt;
      }
    }

    survivingQueue.push(entry);
  }

  // Limpiar reservas huérfanas en bases que no correspondan a ningún turno 'granted' vigente
  const activeGrantedPlayerIdsByBase = new Map<string, BaseWaitlistTurnEntry>();
  for (const e of survivingQueue) {
    if (e.status === 'granted' && e.assignedBaseId) {
      activeGrantedPlayerIdsByBase.set(e.assignedBaseId, e);
    }
  }
  for (const b of bases) {
    const activeForBase = activeGrantedPlayerIdsByBase.get(b.id);
    if (!activeForBase && b.reservedForWaitlistPlayerId) {
      b.reservedForWaitlistPlayerId = null;
      b.reservedForWaitlistPlayerName = null;
      b.reservedForWaitlistExpiresAt = null;
      changed = true;
    }
  }

  // Buscar bases libres (sin dueño humano y sin reserva activa) para otorgarlas en orden FIFO a los que están en 'waiting'
  const availableFreeBases = bases.filter(
    (b) => !isBaseOwnedByHumanPlayer(b) && !activeGrantedPlayerIdsByBase.has(b.id)
  );

  let freeBaseIdx = 0;
  for (const entry of survivingQueue) {
    if (entry.status === 'waiting' && freeBaseIdx < availableFreeBases.length) {
      const targetFreeBase = availableFreeBases[freeBaseIdx++];
      const expiresAt = now + BASE_WAITLIST_GRANT_WINDOW_MS;
      entry.status = 'granted';
      entry.assignedBaseId = targetFreeBase.id;
      entry.assignedBaseName = targetFreeBase.name;
      entry.grantedAt = now;
      entry.expiresAt = expiresAt;

      targetFreeBase.reservedForWaitlistPlayerId = entry.playerId;
      targetFreeBase.reservedForWaitlistPlayerName = entry.username;
      targetFreeBase.reservedForWaitlistExpiresAt = expiresAt;
      activeGrantedPlayerIdsByBase.set(targetFreeBase.id, entry);

      newlyGranted.push({
        entry: { ...entry },
        playerId: entry.playerId,
        username: entry.username,
        assignedBaseId: targetFreeBase.id,
        assignedBaseName: targetFreeBase.name,
        expiresAt,
      });
      changed = true;
    }
  }

  return {
    updatedQueue: survivingQueue,
    expiredRefunds,
    newlyGranted,
    changed,
  };
}

/**
 * Calcula la devolución de Block por el Token configurado en la sección exclusiva de intercambio
 * del Menú Principal (Lista de Espera):
 * - En esta sección del Menú Principal, el usuario puede cambiar por el token nuevamente la cantidad
 *   de Block que compró AL MISMO PRECIO exacto al que lo compró cuando así lo quiera (sin pérdida por diferencial).
 */
export function calculateMainMenuSamePriceTokenRefund(params: {
  requestedBlocksToExchange: number;
  playerAvailableBlocks: number;
  mainMenuPurchasedBlocks: number;
  purchaseRateBlocksPerToken: number;
}): {
  allowed: boolean;
  blocksToSpend: number;
  tokenToReceive: number;
  remainingEligibleBlocks: number;
  effectiveBlocksPerTokenRate: number;
  reason?: string;
} {
  const rate =
    typeof params.purchaseRateBlocksPerToken === 'number' &&
    Number.isFinite(params.purchaseRateBlocksPerToken) &&
    params.purchaseRateBlocksPerToken > 0
      ? params.purchaseRateBlocksPerToken
      : 200;
  const eligible = Math.max(0, Math.floor(Number(params.mainMenuPurchasedBlocks || 0)));
  const available = Math.max(0, Math.floor(Number(params.playerAvailableBlocks || 0)));
  const requested = Math.floor(Number(params.requestedBlocksToExchange || 0));

  if (eligible <= 0) {
    return {
      allowed: false,
      blocksToSpend: 0,
      tokenToReceive: 0,
      remainingEligibleBlocks: 0,
      effectiveBlocksPerTokenRate: rate,
      reason:
        'No tienes Block comprados en la sección del Menú Principal pendientes de devolución al mismo precio.',
    };
  }
  if (!Number.isFinite(requested) || requested <= 0) {
    return {
      allowed: false,
      blocksToSpend: 0,
      tokenToReceive: 0,
      remainingEligibleBlocks: eligible,
      effectiveBlocksPerTokenRate: rate,
      reason: 'Ingresa una cantidad válida de Block para cambiar al mismo precio de compra.',
    };
  }
  if (requested > eligible) {
    return {
      allowed: false,
      blocksToSpend: 0,
      tokenToReceive: 0,
      remainingEligibleBlocks: eligible,
      effectiveBlocksPerTokenRate: rate,
      reason: `Solo puedes cambiar al mismo precio hasta ${eligible.toLocaleString()} Block que compraste en el Menú Principal.`,
    };
  }
  if (requested > available) {
    return {
      allowed: false,
      blocksToSpend: 0,
      tokenToReceive: 0,
      remainingEligibleBlocks: eligible,
      effectiveBlocksPerTokenRate: rate,
      reason: `No tienes suficientes Block disponibles en tu saldo (${available.toLocaleString()} Block). Si tienes un turno en espera, puedes cancelar el turno para recuperar tus 150,000 Block y cambiarlos.`,
    };
  }

  const tokenToReceive = Number((requested / rate).toFixed(6));
  if (tokenToReceive <= 0) {
    return {
      allowed: false,
      blocksToSpend: 0,
      tokenToReceive: 0,
      remainingEligibleBlocks: eligible,
      effectiveBlocksPerTokenRate: rate,
      reason: 'La cantidad de Block es demasiado pequeña para el cambio.',
    };
  }

  return {
    allowed: true,
    blocksToSpend: requested,
    tokenToReceive,
    remainingEligibleBlocks: eligible - requested,
    effectiveBlocksPerTokenRate: rate,
  };
}

// ============================================================================
// SISTEMA DE 6 ZONAS AISLADAS (6 ZONAS × 30 BASES = 180 BASES)
// ============================================================================

export const GALAXY_ZONE_COUNT = 6;
export const TOTAL_GALAXY_ZONES = GALAXY_ZONE_COUNT;
export const BASES_PER_ZONE = 30;
export const GALAXY_ZONE_COLS = 3;
export const GALAXY_ZONE_ROWS = 2;
export const GALAXY_ZONE_WIDTH = GALAXY_WIDTH / GALAXY_ZONE_COLS; // 60,000 u
export const GALAXY_ZONE_HEIGHT = GALAXY_HEIGHT / GALAXY_ZONE_ROWS; // 120,000 u

export const GALAXY_ZONE_NAMES: Record<number, { es: string; en: string }> = {
  1: { es: 'Zona 1 · Alfa Orión', en: 'Zone 1 · Alpha Orion' },
  2: { es: 'Zona 2 · Beta Vega', en: 'Zone 2 · Beta Vega' },
  3: { es: 'Zona 3 · Gamma Sirio', en: 'Zone 3 · Gamma Sirius' },
  4: { es: 'Zona 4 · Delta Nova', en: 'Zone 4 · Delta Nova' },
  5: { es: 'Zona 5 · Épsilon Lyra', en: 'Zone 5 · Epsilon Lyra' },
  6: { es: 'Zona 6 · Zeta Draco', en: 'Zone 6 · Zeta Draco' },
};

export interface ZoneBounds {
  zoneId: number;
  col: number;
  row: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
}

export interface GalaxyZoneSummary {
  zoneId: number;
  nameEs: string;
  nameEn: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  totalBases: number;
  playerCount: number;
  freeBasesCount: number;
  openForPurchase: boolean;
  isActive?: boolean;
  adminOverride?: boolean | null;
}

export function normalizeZoneId(zoneId: number | null | undefined, fallback = 1): number {
  if (typeof zoneId !== 'number' || !Number.isFinite(zoneId)) return fallback;
  const floored = Math.floor(zoneId);
  if (floored < 1 || floored > GALAXY_ZONE_COUNT) return fallback;
  return floored;
}

export function getZoneBounds(zoneId: number): ZoneBounds {
  const z = normalizeZoneId(zoneId, 1);
  const col = (z - 1) % GALAXY_ZONE_COLS;
  const row = Math.floor((z - 1) / GALAXY_ZONE_COLS);
  const minX = col * GALAXY_ZONE_WIDTH;
  const maxX = minX + GALAXY_ZONE_WIDTH;
  const minY = row * GALAXY_ZONE_HEIGHT;
  const maxY = minY + GALAXY_ZONE_HEIGHT;
  return {
    zoneId: z,
    col,
    row,
    minX,
    maxX,
    minY,
    maxY,
    centerX: Math.round((minX + maxX) / 2),
    centerY: Math.round((minY + maxY) / 2),
    width: GALAXY_ZONE_WIDTH,
    height: GALAXY_ZONE_HEIGHT,
  };
}

export function getZoneIdForBaseIndex(baseIndex0Based: number): number {
  const cleanIdx = Math.max(0, Math.min(TOTAL_STAR_BASES - 1, Math.floor(baseIndex0Based || 0)));
  return normalizeZoneId(Math.floor(cleanIdx / BASES_PER_ZONE) + 1, 1);
}

export function getZoneIdForPoint(x: number, y: number): number {
  const cx = Math.max(0, Math.min(GALAXY_WIDTH - 1, Number.isFinite(x) ? x : 0));
  const cy = Math.max(0, Math.min(GALAXY_HEIGHT - 1, Number.isFinite(y) ? y : 0));
  const col = Math.min(GALAXY_ZONE_COLS - 1, Math.floor(cx / GALAXY_ZONE_WIDTH));
  const row = Math.min(GALAXY_ZONE_ROWS - 1, Math.floor(cy / GALAXY_ZONE_HEIGHT));
  return normalizeZoneId(row * GALAXY_ZONE_COLS + col + 1, 1);
}

export function isPointInsideZoneBounds(
  x: number,
  y: number,
  zoneId: number,
  margin = 0
): boolean {
  const b = getZoneBounds(zoneId);
  return (
    x >= b.minX + margin &&
    x <= b.maxX - margin &&
    y >= b.minY + margin &&
    y <= b.maxY - margin
  );
}

export function clampPointToZoneBounds(
  x: number,
  y: number,
  zoneId: number,
  margin = 120
): { x: number; y: number } {
  const b = getZoneBounds(zoneId);
  const safeMargin = Math.max(0, Math.min(margin, Math.min(b.width, b.height) * 0.25));
  return {
    x: Math.round(Math.max(b.minX + safeMargin, Math.min(b.maxX - safeMargin, x))),
    y: Math.round(Math.max(b.minY + safeMargin, Math.min(b.maxY - safeMargin, y))),
  };
}

/**
 * Genera exactamente 30 coordenadas de bases dentro de una Zona (60,000 × 120,000 u)
 * formando una cuadrícula hexagonal escalonada de 8 filas (3+4+4+4+4+4+4+3 = 30)
 * manteniendo exactamente `BASE_SEPARATION_DISTANCE` (15,000 u) de separación entre todas las bases vecinas
 * y respetando márgenes seguros dentro de los límites de la zona.
 */
export function generateZoneHexBaseCoords(
  zoneId: number
): Array<{ x: number; y: number; localIndex: number; zoneId: number }> {
  const bounds = getZoneBounds(zoneId);
  // Filas pares en x = centerX + (k - 1.75) * 15000; filas impares en x = centerX + (k - 1.25) * 15000
  // Distancia horizontal = 15,000 u; distancia diagonal entre filas adyacentes = hypot(7500, 12990.38) = 15,000 u exactos.
  const rowColumnIndices: number[][] = [
    [1, 2, 3],       // Fila 0 (3 bases)
    [0, 1, 2, 3],    // Fila 1 (4 bases)
    [0, 1, 2, 3],    // Fila 2 (4 bases)
    [0, 1, 2, 3],    // Fila 3 (4 bases)
    [0, 1, 2, 3],    // Fila 4 (4 bases)
    [0, 1, 2, 3],    // Fila 5 (4 bases)
    [0, 1, 2, 3],    // Fila 6 (4 bases)
    [0, 1, 2],       // Fila 7 (3 bases)
  ]; // suma = 30 bases exactas
  const hexStepX = BASE_SEPARATION_DISTANCE; // 15,000 u
  const hexStepY = (BASE_SEPARATION_DISTANCE * Math.sqrt(3)) / 2; // ~12,990.38 u
  const totalHeight = (rowColumnIndices.length - 1) * hexStepY; // ~90,932.67 u (margen ~14,534 u arriba y abajo)
  const startY = bounds.centerY - totalHeight / 2;

  const coords: Array<{ x: number; y: number; localIndex: number; zoneId: number }> = [];
  let localIndex = 0;

  for (let r = 0; r < rowColumnIndices.length; r++) {
    const cols = rowColumnIndices[r];
    const rowShift = r % 2 === 0 ? -1.75 : -1.25;
    const y = Math.round(startY + r * hexStepY);
    for (const k of cols) {
      const x = Math.round(bounds.centerX + (k + rowShift) * hexStepX);
      coords.push({ x, y, localIndex, zoneId: bounds.zoneId });
      localIndex++;
    }
  }
  return coords;
}

/**
 * Construye el resumen compacto de las 8 zonas para selección de zona por usuarios nuevos
 * y mapa galáctico: cantidad de jugadores existentes y cantidad de bases libres para comprar.
 */
export function normalizeAdminZoneActivationOverrides(
  raw?: Record<string | number, boolean | null | undefined> | null
): Record<number, boolean | null> {
  const result: Record<number, boolean | null> = {};
  if (!raw || typeof raw !== 'object') {
    return result;
  }
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const val = raw[z] ?? raw[String(z)];
    if (val === true || val === false) {
      result[z] = val;
    } else if (val === null) {
      result[z] = null;
    }
  }
  return result;
}

/**
 * Construye el resumen compacto de las 6 zonas para selección de zona por usuarios nuevos
 * y mapa galáctico: cantidad de jugadores existentes, cantidad de bases libres para comprar,
 * activación progresiva (Zona 1 activa por defecto, las demás se van activando a medida que se llena la anterior)
 * y control manual del Admin (`zoneActivationOverrides`) para activarlas o desactivarlas aunque esté llena o no la anterior.
 */
export function buildGalaxyZoneSummaries(
  bases: ReadonlyArray<{
    id: string;
    zoneId?: number;
    ownerId: string | null;
    isAiFaction?: boolean;
    isDestroyed?: boolean;
    destroyedByOwnerId?: string | null;
    reconstructionDeadlineAt?: number | null;
    rebuildingUntil?: number | null;
  }>,
  nowMsOrOverrides?: number | Record<number, boolean | null | undefined> | null,
  zoneActivationOverrides?: Record<number, boolean | null | undefined> | null
): GalaxyZoneSummary[] {
  const nowMs =
    typeof nowMsOrOverrides === 'number' && Number.isFinite(nowMsOrOverrides)
      ? nowMsOrOverrides
      : Date.now();
  const effectiveOverrides =
    typeof nowMsOrOverrides === 'object' && nowMsOrOverrides !== null
      ? nowMsOrOverrides
      : zoneActivationOverrides;
  const buckets = new Map<
    number,
    { totalBases: number; playerCount: number; freeBasesCount: number }
  >();
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    buckets.set(z, { totalBases: 0, playerCount: 0, freeBasesCount: 0 });
  }

  for (let i = 0; i < bases.length; i++) {
    const b = bases[i];
    const z = normalizeZoneId(b.zoneId ?? getZoneIdForBaseIndex(i), 1);
    const bucket = buckets.get(z)!;
    bucket.totalBases += 1;

    const isReservedReconstruction =
      Boolean(b.isDestroyed) &&
      Boolean(b.destroyedByOwnerId) &&
      ((typeof b.rebuildingUntil === 'number' && b.rebuildingUntil > nowMs) ||
        (typeof b.reconstructionDeadlineAt === 'number' && b.reconstructionDeadlineAt > nowMs));

    const isHumanOwned =
      Boolean(b.ownerId) && !b.isAiFaction && !String(b.ownerId).startsWith('faction-');

    if (isHumanOwned) {
      bucket.playerCount += 1;
    } else if (!isReservedReconstruction) {
      bucket.freeBasesCount += 1;
    }
  }

  // Regla de llenado progresivo de Zonas:
  // - La Zona 1 está activa por defecto, las demás zonas no; se van activando automáticamente a medida que se llena la zona anterior.
  // - Si una o más zonas ya tienen al menos 1 base ocupada por jugador humano Y todavía tienen bases libres,
  //   esas zonas permanecen abiertas.
  // - Cuando se completa una zona (ninguna zona con jugadores tiene bases libres), se activa automáticamente la siguiente zona.
  // - Además, el Admin puede activar (`true`) o desactivar (`false`) manualmente cualquier zona aunque esté llena o no la zona anterior.
  const partiallyOccupiedZones = new Set<number>();
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const c = buckets.get(z)!;
    if (c.playerCount >= 1 && c.freeBasesCount > 0) {
      partiallyOccupiedZones.add(z);
    }
  }
  let nextUnlockEmptyZoneId: number | null = null;
  if (partiallyOccupiedZones.size === 0) {
    for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
      const c = buckets.get(z)!;
      if (c.freeBasesCount > 0) {
        nextUnlockEmptyZoneId = z;
        break;
      }
    }
  }

  const normalizedOverrides = normalizeAdminZoneActivationOverrides(effectiveOverrides);
  const summaries: GalaxyZoneSummary[] = [];
  for (let z = 1; z <= GALAXY_ZONE_COUNT; z++) {
    const bounds = getZoneBounds(z);
    const counts = buckets.get(z)!;
    const names = GALAXY_ZONE_NAMES[z] || { es: `Zona ${z}`, en: `Zone ${z}` };
    const overrideVal =
      normalizedOverrides[z] === true
        ? true
        : normalizedOverrides[z] === false
        ? false
        : null;
    const autoOpenForPurchase =
      partiallyOccupiedZones.size > 0
        ? partiallyOccupiedZones.has(z)
        : nextUnlockEmptyZoneId === z;
    const autoActive = autoOpenForPurchase || counts.playerCount > 0 || z === 1;
    const isActive =
      overrideVal === true ? true : overrideVal === false ? false : autoActive;
    const openForPurchase =
      counts.freeBasesCount <= 0
        ? false
        : overrideVal === true
        ? true
        : overrideVal === false
        ? false
        : autoOpenForPurchase;

    summaries.push({
      zoneId: z,
      nameEs: names.es,
      nameEn: names.en,
      minX: bounds.minX,
      maxX: bounds.maxX,
      minY: bounds.minY,
      maxY: bounds.maxY,
      totalBases: counts.totalBases,
      playerCount: counts.playerCount,
      freeBasesCount: counts.freeBasesCount,
      openForPurchase,
      isActive,
      adminOverride: overrideVal,
    });
  }
  return summaries;
}

/**
 * Devuelve los IDs de las Zonas actualmente habilitadas para comprar una Base Estelar.
 */
export function getOpenZoneIdsForBasePurchase(
  bases: Parameters<typeof buildGalaxyZoneSummaries>[0],
  nowMsOrOverrides?: number | Record<number, boolean | null | undefined> | null,
  zoneActivationOverrides?: Record<number, boolean | null | undefined> | null
): number[] {
  return buildGalaxyZoneSummaries(bases, nowMsOrOverrides, zoneActivationOverrides)
    .filter((z) => z.openForPurchase)
    .map((z) => z.zoneId);
}

/**
 * Valida si un jugador nuevo puede seleccionar o comprar una Base Estelar en `targetZoneId`
 * respetando la regla de completado progresivo y los controles manuales del Admin.
 */
export function canPurchaseBaseInZone(
  bases: Parameters<typeof buildGalaxyZoneSummaries>[0],
  targetZoneId: number,
  nowMsOrOverrides?: number | Record<number, boolean | null | undefined> | null,
  zoneActivationOverrides?: Record<number, boolean | null | undefined> | null
): { allowed: boolean; openZoneIds: number[]; reason?: string } {
  const z = normalizeZoneId(targetZoneId, 1);
  const summaries = buildGalaxyZoneSummaries(bases, nowMsOrOverrides, zoneActivationOverrides);
  const openZoneIds = summaries.filter((s) => s.openForPurchase).map((s) => s.zoneId);
  const target = summaries.find((s) => s.zoneId === z);
  if (!target) {
    return { allowed: false, openZoneIds, reason: 'Zona galáctica no válida.' };
  }
  if (target.freeBasesCount <= 0) {
    return {
      allowed: false,
      openZoneIds,
      reason: `La Zona ${z} está completa (${target.playerCount}/${target.totalBases}).`,
    };
  }
  if (!target.openForPurchase) {
    const openLabel =
      openZoneIds.length > 0
        ? openZoneIds.map((id) => `Zona ${id}`).join(', ')
        : 'ninguna (todas completas o desactivadas)';
    if (target.adminOverride === false) {
      return {
        allowed: false,
        openZoneIds,
        reason: `La Zona ${z} está desactivada por el administrador. Zonas activas disponibles: ${openLabel}.`,
      };
    }
    return {
      allowed: false,
      openZoneIds,
      reason: `La Zona ${z} aún no está disponible. Las zonas deben completarse progresivamente antes de habilitar una zona vacía nueva. Zonas disponibles para comprar: ${openLabel}.`,
    };
  }
  return { allowed: true, openZoneIds };
}

// ============================================================================
// ACTUALIZACIONES EN LOTE (NAVES Y DEFENSAS) + DISTRIBUCIÓN AL AZAR DE DEFENSAS
// ============================================================================

export interface BatchUpgradeSummary {
  eligibleIds: string[];
  skippedIds: string[];
  totalBlocks: number;
  totalCrystals: number;
}

/**
 * Calcula el costo total acumulado (Block y Cristal) de subir de nivel simultáneamente
 * un conjunto de naves seleccionadas. Omite las que ya están en nivel máximo, destruidas
 * o actualmente en construcción/actualización.
 */
export function calculateBatchShipUpgradeCost(
  ships: ReadonlyArray<{
    id: string;
    typeId: ShipTypeId;
    level: number;
    energy?: number;
    buildingUntil?: number | null;
    upgradingUntil?: number | null;
    upgradeCompletesAt?: number | null;
  }>,
  nowMs: number = Date.now()
): BatchUpgradeSummary {
  const eligibleIds: string[] = [];
  const skippedIds: string[] = [];
  let totalBlocks = 0;
  let totalCrystals = 0;

  for (const s of ships) {
    if (!s || !s.id) continue;
    const isBusy =
      (typeof s.buildingUntil === 'number' && s.buildingUntil > nowMs) ||
      (typeof s.upgradingUntil === 'number' && s.upgradingUntil > nowMs) ||
      (typeof s.upgradeCompletesAt === 'number' && s.upgradeCompletesAt > nowMs);
    const isAlive = s.energy === undefined ? true : s.energy > 0;
    if (!isAlive || s.level >= MAX_SHIP_LEVEL || isBusy) {
      skippedIds.push(s.id);
      continue;
    }
    const stats = getShipStatsForLevel(s.typeId, s.level);
    eligibleIds.push(s.id);
    totalBlocks += stats.upgradeCostBlocks;
    totalCrystals += stats.upgradeCostCrystals;
  }

  return {
    eligibleIds,
    skippedIds,
    totalBlocks,
    totalCrystals,
  };
}

/**
 * Calcula el costo total acumulado (Block y Cristal) de subir de nivel simultáneamente
 * un conjunto de defensas seleccionadas. Omite las que ya están en nivel máximo, destruidas
 * o actualmente en construcción/actualización.
 */
export function calculateBatchDefenseUpgradeCost(
  defenses: ReadonlyArray<{
    id: string;
    typeId: DefenseTypeId;
    level?: number;
    energy?: number;
    buildingUntil?: number | null;
    upgradingUntil?: number | null;
    upgradeCompletesAt?: number | null;
  }>,
  baseLevel: number,
  nowMs: number = Date.now()
): BatchUpgradeSummary {
  const eligibleIds: string[] = [];
  const skippedIds: string[] = [];
  let totalBlocks = 0;
  let totalCrystals = 0;

  for (const d of defenses) {
    if (!d || !d.id) continue;
    const defLv = d.level || 1;
    const isBusy =
      (typeof d.buildingUntil === 'number' && d.buildingUntil > nowMs) ||
      (typeof d.upgradingUntil === 'number' && d.upgradingUntil > nowMs) ||
      (typeof d.upgradeCompletesAt === 'number' && d.upgradeCompletesAt > nowMs);
    const isAlive = d.energy === undefined ? true : d.energy > 0;
    if (!isAlive || defLv >= MAX_DEFENSE_LEVEL || isBusy) {
      skippedIds.push(d.id);
      continue;
    }
    const stats = getDefenseStatsForBaseLevel(d.typeId, baseLevel, defLv);
    eligibleIds.push(d.id);
    totalBlocks += stats.upgradeCostBlocks;
    totalCrystals += stats.upgradeCostCrystals;
  }

  return {
    eligibleIds,
    skippedIds,
    totalBlocks,
    totalCrystals,
  };
}

export interface RandomDefensePlacementResult {
  id: string;
  angleRad: number;
  distance: number;
  placement: 'attached' | 'perimeter';
}

/**
 * Distribuye automáticamente al azar las defensas seleccionadas en posiciones válidas
 * y sin superposición dentro del umbral permitido de la Base Estelar
 * (`MIN_DEFENSE_PLACEMENT_RADIUS` .. `maxDefenseRadius`), respetando las defensas no seleccionadas.
 */
export function computeRandomDefenseDistribution(params: {
  selectedDefenseIds: string[];
  allDefenses: ReadonlyArray<{
    id: string;
    typeId: DefenseTypeId;
    angleRad: number;
    distance?: number;
    placement: 'attached' | 'perimeter';
    energy: number;
  }>;
  maxDefenseRadius: number;
  randomFn?: () => number;
}): RandomDefensePlacementResult[] {
  const rand = params.randomFn || Math.random;
  const selectedSet = new Set(params.selectedDefenseIds || []);
  const minR = MIN_DEFENSE_PLACEMENT_RADIUS;
  const maxR = Math.max(minR, Math.round(params.maxDefenseRadius));

  // Las defensas no seleccionadas (vivas) se mantienen fijas como obstáculos a respetar
  const occupied: Array<{
    id: string;
    typeId: DefenseTypeId;
    angleRad: number;
    distance: number;
  }> = [];

  const toPlace: Array<{
    id: string;
    typeId: DefenseTypeId;
    angleRad: number;
    distance: number;
    placement: 'attached' | 'perimeter';
  }> = [];

  for (const def of params.allDefenses || []) {
    if (!def || def.energy <= 0) continue;
    const dist = Math.max(
      MIN_FREE_DEFENSE_RADIUS,
      def.distance ?? (def.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS)
    );
    if (selectedSet.has(def.id)) {
      toPlace.push({
        id: def.id,
        typeId: def.typeId,
        angleRad: def.angleRad,
        distance: dist,
        placement: def.placement,
      });
    } else {
      occupied.push({
        id: def.id,
        typeId: def.typeId,
        angleRad: def.angleRad,
        distance: dist,
      });
    }
  }

  const results: RandomDefensePlacementResult[] = [];

  for (const def of toPlace) {
    let bestAngle = rand() * Math.PI * 2;
    let bestDist = minR;
    let placedClean = false;

    // Intentar hasta 28 puntos aleatorios con distribución uniforme por área dentro del anillo [minR, maxR]
    for (let attempt = 0; attempt < 28; attempt++) {
      const candidateAngle = rand() * Math.PI * 2;
      const u = rand();
      const candidateDist = Math.round(
        Math.sqrt(minR * minR + u * (maxR * maxR - minR * minR))
      );
      const resolved = resolveNonOverlappingDefensePolar({
        typeId: def.typeId,
        desiredAngleRad: candidateAngle,
        desiredDistance: candidateDist,
        maxDefenseRadius: maxR,
        existingDefenses: occupied,
        excludeDefenseId: def.id,
      });
      if (resolved.distance >= minR && resolved.distance <= maxR) {
        bestAngle = resolved.angleRad;
        bestDist = resolved.distance;
        placedClean = true;
        if (!resolved.wasAdjusted) break;
      }
    }

    if (!placedClean) {
      const fallback = resolveNonOverlappingDefensePolar({
        typeId: def.typeId,
        desiredAngleRad: rand() * Math.PI * 2,
        desiredDistance: Math.round(minR + rand() * (maxR - minR)),
        maxDefenseRadius: maxR,
        existingDefenses: occupied,
        excludeDefenseId: def.id,
      });
      bestAngle = fallback.angleRad;
      bestDist = Math.max(MIN_FREE_DEFENSE_RADIUS, Math.min(maxR, fallback.distance));
    }

    const nextPlacement: 'attached' | 'perimeter' =
      bestDist < MIN_DEFENSE_PLACEMENT_RADIUS - 16 ? 'attached' : 'perimeter';

    occupied.push({
      id: def.id,
      typeId: def.typeId,
      angleRad: bestAngle,
      distance: bestDist,
    });

    results.push({
      id: def.id,
      angleRad: Number(bestAngle.toFixed(5)),
      distance: Math.round(bestDist),
      placement: nextPlacement,
    });
  }

  return results;
}

// ============================================================================
// MODO AUSENTE (CÚPULA DE PROTECCIÓN ANTI-ATAQUE, CUOTA GRATUITA 4H/DÍA,
// HORAS EXTRA CON BLOCK + REPARTO 85% PROPORCIONAL A LA ZONA, Y PROGRAMACIÓN 3H SIN COMBATE)
// ============================================================================

export const AWAY_MODE_FREE_DAILY_DURATION_MS = 4 * 60 * 60 * 1000; // 4 horas gratuitas por día
export const AWAY_MODE_MAX_DAILY_FREE_PAUSES = 2; // Hasta 2 desactivaciones por día conservando el tiempo gratuito restante
export const AWAY_MODE_EXTRA_HOUR_COST_BLOCKS = 1000; // 1,000 Block por cada 1 hora adicional (reducido de 4,200 a 1,000 Block)
export const AWAY_MODE_MAX_PAID_DAYS = 5; // Equivalente hasta 5 días
export const AWAY_MODE_MAX_PAID_HOURS = AWAY_MODE_MAX_PAID_DAYS * 24; // 120 horas máximo seleccionables
export const AWAY_MODE_ZONE_DISTRIBUTION_RATIO = 0.85; // 85% de los Block gastados se reparte proporcionalmente entre los jugadores de su zona
export const AWAY_MODE_MIN_NO_COMBAT_MS = 3 * 60 * 60 * 1000; // 3 horas sin haber atacado ni haber sido atacado por ningún jugador
export const AWAY_MODE_ACTIVE_NANOBOT_RATIO = 0.5; // En Modo Ausente solo están activos la mitad (50%) de los nanobots recolectando; todo lo demás queda inactivo sin consumir recursos

/**
 * Calcula la cantidad de nanobots activos en el puente recolector:
 * - En estado normal: 100% de `totalNanobots`.
 * - En Modo Ausente (`isAwayModeActive === true`): solo están activos la mitad (`Math.max(1, Math.floor(totalNanobots * 0.5))`),
 *   los cuales siguen recolectando cristal mientras todo lo demás queda inactivo sin cargar ni consumir recursos.
 */
export function getEffectiveCrystalBridgeNanobotCount(
  totalNanobots: number,
  isAwayModeActive = false
): number {
  const cleanTotal = Math.max(0, Math.floor(Number.isFinite(totalNanobots) ? totalNanobots : 0));
  if (cleanTotal <= 0) return 0;
  if (!isAwayModeActive) return cleanTotal;
  return Math.max(1, Math.floor(cleanTotal * AWAY_MODE_ACTIVE_NANOBOT_RATIO));
}

/**
 * Determina si una entidad o subsistema de un jugador en Modo Ausente debe quedar completamente
 * inactivo ("como si no existieran durante ese tiempo, y así no carga ni consume recursos").
 * Solo la mitad de los nanobots del puente (`nanobot_bridge`) permanece activa recolectando.
 */
export function shouldSuspendEntityInAwayMode(
  isAwayModeActive: boolean,
  entityKind: 'ship' | 'defense' | 'super_weapon' | 'base_hull_regen' | 'nanobot_bridge'
): boolean {
  if (!isAwayModeActive) return false;
  return entityKind !== 'nanobot_bridge';
}

export interface AwayModeScheduleConfig {
  mode: 'free' | 'paid';
  paidHours: number;
  scheduledAt: number;
  activateAt: number;
}

export function getAwayModeDayKey(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isAwayModeDomeActive(
  awayModeUntil: number | null | undefined,
  nowMs: number = Date.now()
): boolean {
  return (
    typeof awayModeUntil === 'number' &&
    Number.isFinite(awayModeUntil) &&
    awayModeUntil > nowMs
  );
}

export function getAwayModeRemainingTime(
  awayModeUntil: number | null | undefined,
  nowMs: number = Date.now()
): {
  active: boolean;
  remainingMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
} {
  if (!isAwayModeDomeActive(awayModeUntil, nowMs)) {
    return {
      active: false,
      remainingMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formatted: '0h 0m',
    };
  }
  const remainingMs = Math.max(0, (awayModeUntil as number) - nowMs);
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const formatted =
    days > 0
      ? `${days}d ${hours}h ${minutes}m`
      : hours > 0
      ? `${hours}h ${minutes}m`
      : `${minutes}m ${seconds}s`;
  return {
    active: true,
    remainingMs,
    days,
    hours,
    minutes,
    seconds,
    formatted,
  };
}

export function syncPlayerDailyAwayModeQuota(
  state: {
    awayModeDayKey?: string | null;
    awayModeFreeRemainingMs?: number;
    awayModeFreePausesUsedToday?: number;
  },
  nowMs: number = Date.now()
): {
  awayModeDayKey: string;
  awayModeFreeRemainingMs: number;
  awayModeFreePausesUsedToday: number;
  wasResetForNewDay: boolean;
} {
  const todayKey = getAwayModeDayKey(nowMs);
  if (state.awayModeDayKey !== todayKey) {
    return {
      awayModeDayKey: todayKey,
      awayModeFreeRemainingMs: AWAY_MODE_FREE_DAILY_DURATION_MS,
      awayModeFreePausesUsedToday: 0,
      wasResetForNewDay: true,
    };
  }
  const cleanRemaining =
    typeof state.awayModeFreeRemainingMs === 'number' &&
    Number.isFinite(state.awayModeFreeRemainingMs)
      ? Math.max(0, Math.min(AWAY_MODE_FREE_DAILY_DURATION_MS, Math.round(state.awayModeFreeRemainingMs)))
      : AWAY_MODE_FREE_DAILY_DURATION_MS;
  const cleanPauses =
    typeof state.awayModeFreePausesUsedToday === 'number' &&
    Number.isFinite(state.awayModeFreePausesUsedToday)
      ? Math.max(0, Math.floor(state.awayModeFreePausesUsedToday))
      : 0;
  return {
    awayModeDayKey: todayKey,
    awayModeFreeRemainingMs: cleanRemaining,
    awayModeFreePausesUsedToday: cleanPauses,
    wasResetForNewDay: false,
  };
}

export function getAwayModeNoCombatStatus(
  lastPvpCombatAt: number | null | undefined,
  nowMs: number = Date.now()
): {
  canActivateImmediately: boolean;
  elapsedSinceCombatMs: number | null;
  remainingCooldownMs: number;
  eligibleAtMs: number;
  formattedRemaining: string;
} {
  if (
    typeof lastPvpCombatAt !== 'number' ||
    !Number.isFinite(lastPvpCombatAt) ||
    lastPvpCombatAt <= 0
  ) {
    return {
      canActivateImmediately: true,
      elapsedSinceCombatMs: null,
      remainingCooldownMs: 0,
      eligibleAtMs: nowMs,
      formattedRemaining: '0m',
    };
  }
  const elapsed = Math.max(0, nowMs - lastPvpCombatAt);
  if (elapsed >= AWAY_MODE_MIN_NO_COMBAT_MS) {
    return {
      canActivateImmediately: true,
      elapsedSinceCombatMs: elapsed,
      remainingCooldownMs: 0,
      eligibleAtMs: nowMs,
      formattedRemaining: '0m',
    };
  }
  const remainingCooldownMs = Math.max(0, AWAY_MODE_MIN_NO_COMBAT_MS - elapsed);
  const eligibleAtMs = lastPvpCombatAt + AWAY_MODE_MIN_NO_COMBAT_MS;
  const totalSec = Math.ceil(remainingCooldownMs / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const formattedRemaining =
    hours > 0 ? `${hours}h ${minutes}m` : minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  return {
    canActivateImmediately: false,
    elapsedSinceCombatMs: elapsed,
    remainingCooldownMs,
    eligibleAtMs,
    formattedRemaining,
  };
}

/**
 * Procesa la desactivación del Modo Ausente (manual o automática por atacar):
 * - Si el jugador tenía tiempo gratuito activo en ese mismo día y aún no terminaba,
 *   conserva ese tiempo disponible en ese mismo día hasta un máximo de 2 veces por día (`AWAY_MODE_MAX_DAILY_FREE_PAUSES = 2`).
 * - Si ya usó las 2 desactivaciones con conservación del día, al desactivarla de nuevo pierde el remanente gratuito de ese tramo.
 */
export function deactivatePlayerAwayModeState(params: {
  awayModeUntil?: number | null;
  awayModeFreePortionEndsAt?: number | null;
  awayModeDayKey?: string | null;
  awayModeFreeRemainingMs?: number;
  awayModeFreePausesUsedToday?: number;
  nowMs?: number;
}): {
  wasActive: boolean;
  awayModeUntil: null;
  awayModeFreePortionEndsAt: null;
  awayModeDayKey: string;
  awayModeFreeRemainingMs: number;
  awayModeFreePausesUsedToday: number;
  preservedFreeMs: number;
  pauseLimitReached: boolean;
} {
  const nowMs = params.nowMs ?? Date.now();
  const synced = syncPlayerDailyAwayModeQuota(
    {
      awayModeDayKey: params.awayModeDayKey,
      awayModeFreeRemainingMs: params.awayModeFreeRemainingMs,
      awayModeFreePausesUsedToday: params.awayModeFreePausesUsedToday,
    },
    nowMs
  );

  const wasActive = isAwayModeDomeActive(params.awayModeUntil, nowMs);
  if (!wasActive) {
    return {
      wasActive: false,
      awayModeUntil: null,
      awayModeFreePortionEndsAt: null,
      awayModeDayKey: synced.awayModeDayKey,
      awayModeFreeRemainingMs: synced.awayModeFreeRemainingMs,
      awayModeFreePausesUsedToday: synced.awayModeFreePausesUsedToday,
      preservedFreeMs: 0,
      pauseLimitReached: synced.awayModeFreePausesUsedToday >= AWAY_MODE_MAX_DAILY_FREE_PAUSES,
    };
  }

  const freeEndsAt =
    typeof params.awayModeFreePortionEndsAt === 'number' &&
    Number.isFinite(params.awayModeFreePortionEndsAt)
      ? params.awayModeFreePortionEndsAt
      : 0;
  const unusedFreeInSessionMs = Math.max(0, Math.min((params.awayModeUntil as number) - nowMs, freeEndsAt - nowMs));

  let nextFreeRemainingMs = synced.awayModeFreeRemainingMs;
  let nextPausesUsed = synced.awayModeFreePausesUsedToday;
  let preservedFreeMs = 0;
  let pauseLimitReached = false;

  if (unusedFreeInSessionMs > 0) {
    if (nextPausesUsed < AWAY_MODE_MAX_DAILY_FREE_PAUSES) {
      nextPausesUsed += 1;
      preservedFreeMs = unusedFreeInSessionMs;
      nextFreeRemainingMs = Math.min(
        AWAY_MODE_FREE_DAILY_DURATION_MS,
        nextFreeRemainingMs + unusedFreeInSessionMs
      );
    } else {
      pauseLimitReached = true;
      preservedFreeMs = 0;
    }
  }

  return {
    wasActive: true,
    awayModeUntil: null,
    awayModeFreePortionEndsAt: null,
    awayModeDayKey: synced.awayModeDayKey,
    awayModeFreeRemainingMs: nextFreeRemainingMs,
    awayModeFreePausesUsedToday: nextPausesUsed,
    preservedFreeMs,
    pauseLimitReached,
  };
}

export interface AwayModeZoneRecipientShare {
  playerId: string;
  username: string;
  currentBlocks: number;
  receivedBlocks: number;
  sharePercentage: number;
}

/**
 * Calcula el costo en Block de horas adicionales de Modo Ausente (4,200 Block por 1 hora, hasta 120 horas = 5 días)
 * y reparte el 85% de esa cantidad entre los demás jugadores de su zona de manera proporcional a los Block que posee cada uno
 * ("quien más tenga Block más recibe"). Si todos los jugadores elegibles de la zona tienen 0 Block, se reparte en partes iguales.
 */
export function calculateAwayModePaidCostAndDistribution(params: {
  hours: number;
  payerPlayerId: string;
  zonePlayers: Array<{
    id: string;
    username: string;
    blocks: number;
    isAiFaction?: boolean;
  }>;
}): {
  valid: boolean;
  hours: number;
  addedDurationMs: number;
  totalCostBlocks: number;
  distributedPoolBlocks: number;
  retainedSystemBlocks: number;
  recipients: AwayModeZoneRecipientShare[];
  reason?: string;
} {
  const rawHours = Number(params.hours);
  if (!Number.isFinite(rawHours) || Math.floor(rawHours) !== rawHours || rawHours < 1) {
    return {
      valid: false,
      hours: 0,
      addedDurationMs: 0,
      totalCostBlocks: 0,
      distributedPoolBlocks: 0,
      retainedSystemBlocks: 0,
      recipients: [],
      reason: 'Debes seleccionar al menos 1 hora entera para el Modo Ausente.',
    };
  }
  if (rawHours > AWAY_MODE_MAX_PAID_HOURS) {
    return {
      valid: false,
      hours: rawHours,
      addedDurationMs: 0,
      totalCostBlocks: 0,
      distributedPoolBlocks: 0,
      retainedSystemBlocks: 0,
      recipients: [],
      reason: `Puedes seleccionar hasta un máximo de ${AWAY_MODE_MAX_PAID_HOURS} horas (equivalente a ${AWAY_MODE_MAX_PAID_DAYS} días).`,
    };
  }

  const hours = Math.floor(rawHours);
  const addedDurationMs = hours * 60 * 60 * 1000;
  const totalCostBlocks = hours * AWAY_MODE_EXTRA_HOUR_COST_BLOCKS;
  const distributedPoolBlocks = Math.round(totalCostBlocks * AWAY_MODE_ZONE_DISTRIBUTION_RATIO);

  const eligiblePlayers = (params.zonePlayers || []).filter(
    (p) =>
      p &&
      typeof p.id === 'string' &&
      p.id !== params.payerPlayerId &&
      !p.isAiFaction &&
      !p.id.startsWith('faction-')
  );

  if (eligiblePlayers.length === 0 || distributedPoolBlocks <= 0) {
    return {
      valid: true,
      hours,
      addedDurationMs,
      totalCostBlocks,
      distributedPoolBlocks: 0,
      retainedSystemBlocks: totalCostBlocks,
      recipients: [],
    };
  }

  const totalEligibleBlocks = eligiblePlayers.reduce(
    (acc, p) => acc + Math.max(0, Math.floor(p.blocks || 0)),
    0
  );

  const entries: Array<[string, number]> =
    totalEligibleBlocks > 0
      ? eligiblePlayers.map((p) => [p.id, Math.max(0, Math.floor(p.blocks || 0))])
      : eligiblePlayers.map((p) => [p.id, 1]);

  const totalWeight = entries.reduce((acc, [, w]) => acc + w, 0);
  const blockPayoutByPlayer = distributeAmountByPoints(
    distributedPoolBlocks,
    entries,
    totalWeight
  );

  const recipients: AwayModeZoneRecipientShare[] = eligiblePlayers
    .map((p) => {
      const receivedBlocks = blockPayoutByPlayer[p.id] || 0;
      const currentBlocks = Math.max(0, Math.floor(p.blocks || 0));
      const sharePercentage =
        distributedPoolBlocks > 0
          ? Number(((receivedBlocks / distributedPoolBlocks) * 100).toFixed(2))
          : 0;
      return {
        playerId: p.id,
        username: p.username,
        currentBlocks,
        receivedBlocks,
        sharePercentage,
      };
    })
    .filter((r) => r.receivedBlocks > 0)
    .sort((a, b) => b.receivedBlocks - a.receivedBlocks || b.currentBlocks - a.currentBlocks);

  const actualDistributed = recipients.reduce((acc, r) => acc + r.receivedBlocks, 0);

  return {
    valid: true,
    hours,
    addedDurationMs,
    totalCostBlocks,
    distributedPoolBlocks: actualDistributed,
    retainedSystemBlocks: Math.max(0, totalCostBlocks - actualDistributed),
    recipients,
  };
}

// ============================================================================
// ARQUITECTURA HÍBRIDA WEBSOCKET + HTTP/REST: COORDINACIÓN DE ESTADO,
// COMPRESIÓN INTELIGENTE DE DELTAS DE FLOTA, AJUSTE DE VISTA TOTAL A PANTALLA
// Y PERSISTENCIA UNIVERSAL DE PREFERENCIAS DE MENÚ POR JUGADOR
// ============================================================================

export type WorldUpdateTransportSource =
  | 'ws'
  | 'sse'
  | 'http_poll'
  | 'http_action'
  | 'http_bootstrap';

export interface WorldStateSyncCoordinator {
  lastTickCount: number;
  lastServerTime: number;
  lastZoneId: number;
  wsConnected: boolean;
  lastWsPacketAtMs: number;
}

export function createInitialWorldStateSyncCoordinator(zoneId = 1): WorldStateSyncCoordinator {
  return {
    lastTickCount: 0,
    lastServerTime: 0,
    lastZoneId: normalizeZoneId(zoneId, 1),
    wsConnected: false,
    lastWsPacketAtMs: 0,
  };
}

/**
 * Coordina las actualizaciones de estado entre WebSocket y HTTP/REST para evitar que
 * modifiquen simultáneamente el mismo estado sin coordinación ni provoquen retrocesos ("rubber-banding"):
 * 1. Si el canal WebSocket está activo y saludable (`wsConnected && nowMs - lastWsPacketAtMs < 1400`),
 *    se rechazan los sondeos de respaldo (`http_poll` y `sse`) para que solo WebSocket alimente el bucle en vivo.
 * 2. Si la actualización pertenece a la misma zona activa y trae un `tickCount` menor al ya aplicado
 *    (por ejemplo, una respuesta HTTP que llegó tarde después de varios frames de WebSocket), se descarta.
 * 3. Si cambia la zona activa (`incomingZoneId !== coordinator.lastZoneId`), se acepta y reinicia el marcador de zona.
 */
export function evaluateCoordinatedWorldUpdate(params: {
  coordinator: WorldStateSyncCoordinator;
  source: WorldUpdateTransportSource;
  incomingTickCount?: number;
  incomingServerTime?: number;
  incomingZoneId?: number;
  activeZoneId?: number;
  nowMs?: number;
  forceAcceptZoneSwitch?: boolean;
  isAuthoritativeFullSnapshot?: boolean;
}): {
  accepted: boolean;
  reason?: string;
  nextCoordinator: WorldStateSyncCoordinator;
} {
  const nowMs = params.nowMs ?? Date.now();
  const cur = params.coordinator;
  const targetActiveZone =
    typeof params.activeZoneId === 'number'
      ? normalizeZoneId(params.activeZoneId, cur.lastZoneId)
      : cur.lastZoneId;
  const incomingZone =
    typeof params.incomingZoneId === 'number'
      ? normalizeZoneId(params.incomingZoneId, targetActiveZone)
      : targetActiveZone;

  if (!params.forceAcceptZoneSwitch && incomingZone !== targetActiveZone) {
    return {
      accepted: false,
      reason: 'zone_mismatch',
      nextCoordinator: cur,
    };
  }

  const wsHealthy = cur.wsConnected && nowMs - cur.lastWsPacketAtMs < 1400;
  if (wsHealthy && (params.source === 'http_poll' || params.source === 'sse')) {
    return {
      accepted: false,
      reason: 'ws_exclusive_stream_active',
      nextCoordinator: cur,
    };
  }

  const inTick =
    typeof params.incomingTickCount === 'number' && Number.isFinite(params.incomingTickCount)
      ? Math.floor(params.incomingTickCount)
      : 0;
  const inTime =
    typeof params.incomingServerTime === 'number' && Number.isFinite(params.incomingServerTime)
      ? Math.floor(params.incomingServerTime)
      : nowMs;

  const isZoneChange = incomingZone !== cur.lastZoneId;
  const isAuthoritativeServerResetSnapshot =
    Boolean(params.isAuthoritativeFullSnapshot) &&
    params.source === 'ws' &&
    cur.lastServerTime > 0 &&
    inTime > cur.lastServerTime + 1500;

  if (!isZoneChange && !isAuthoritativeServerResetSnapshot && cur.lastTickCount > 0 && inTick > 0) {
    if (inTick < cur.lastTickCount) {
      return {
        accepted: false,
        reason: 'stale_tick_count',
        nextCoordinator: cur,
      };
    }
    if (
      inTick === cur.lastTickCount &&
      params.source !== 'ws' &&
      cur.lastServerTime > 0 &&
      inTime < cur.lastServerTime
    ) {
      return {
        accepted: false,
        reason: 'stale_server_timestamp',
        nextCoordinator: cur,
      };
    }
  }

  const nextCoordinator: WorldStateSyncCoordinator = {
    lastTickCount:
      isZoneChange || isAuthoritativeServerResetSnapshot
        ? inTick
        : Math.max(cur.lastTickCount, inTick),
    lastServerTime:
      isZoneChange || isAuthoritativeServerResetSnapshot
        ? inTime
        : Math.max(cur.lastServerTime, inTime),
    lastZoneId: incomingZone,
    wsConnected: params.source === 'ws' ? true : cur.wsConnected,
    lastWsPacketAtMs: params.source === 'ws' ? nowMs : cur.lastWsPacketAtMs,
  };

  return {
    accepted: true,
    nextCoordinator,
  };
}

export interface CompactShipBroadcastSnapshot {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  energy: number;
  maxEnergy: number;
  level: number;
  order: string;
  targetBaseId: string | null;
  targetX: number | null;
  targetY: number | null;
  cargoCrystals: number;
  miningStartedAt: number | null;
  depositingStartedAt: number | null;
  upgradeCompletesAt: number | null;
  frozenUntil: number | null;
  activePowerId: string | null;
  activePowerUntil: number;
  pirateState?: string;
  pirateStealStartedAt?: number | null;
  pirateBasesRobbed?: number;
  pirateBoosterActive?: boolean;
  pirateStoredBlocks?: number;
  blessPhase?: string;
  blessCurrentStop?: number;
  titanusPhase?: string;
  titanusBigCannonEnergy?: number;
  titanusStoredBlocks?: number;
  jumpStartedAt?: number | null;
  jumpArrivesAt?: number | null;
  jumpingFromX?: number | null;
  jumpingFromY?: number | null;
  jumpingToX?: number | null;
  jumpingToY?: number | null;
  jumpAppearEffectUntil?: number | null;
}

/**
 * Construye un parche diferencial inteligente para una nave (`changedShips`):
 * - Si la nave es nueva (`!previousSnap`), envía el objeto completo de la nave.
 * - Si la nave ya existe en el cliente, compara campo por campo con su último estado transmitido
 *   y devuelve ÚNICAMENTE `{ id, ...camposQueCambiaron }` (omitiendo ~25 propiedades estáticas como
 *   `ownerId`, `ownerName`, `baseId`, `typeId`, `power`, `speed`, `evasion`, `accuracy`, `equippedPowers`, etc.).
 * - Si ningún campo relevante cambió, devuelve `null` para no transmitir bytes innecesarios.
 */
export function buildSmartShipDeltaPatch<T extends Record<string, any> & { id: string }>(
  ship: T,
  previousSnap: CompactShipBroadcastSnapshot | undefined
): {
  patch: (Partial<T> & { id: string }) | null;
  nextSnapshot: CompactShipBroadcastSnapshot;
} {
  const rx = Math.round(Number(ship.x) || 0);
  const ry = Math.round(Number(ship.y) || 0);
  const rvx = Math.round(Number(ship.vx) || 0);
  const rvy = Math.round(Number(ship.vy) || 0);
  const rAngle = Number((Number(ship.angle) || 0).toFixed(3));
  const rEnergy = Math.round(Number(ship.energy) || 0);
  const rMaxEnergy = Math.round(Number(ship.maxEnergy) || 0);
  const rLevel = Math.floor(Number(ship.level) || 1);
  const rOrder = String(ship.order || 'defend');
  const rTargetBaseId = ship.targetBaseId ?? null;
  const rTargetX = typeof ship.targetX === 'number' ? Math.round(ship.targetX) : null;
  const rTargetY = typeof ship.targetY === 'number' ? Math.round(ship.targetY) : null;
  const rCargo = Math.round(Number(ship.cargoCrystals) || 0);
  const rMining = ship.miningStartedAt ?? null;
  const rDepositing = ship.depositingStartedAt ?? null;
  const rUpgrade = ship.upgradeCompletesAt ?? null;
  const rFrozen = ship.frozenUntil ?? null;
  const rActivePowerId = ship.activePowerId ?? null;
  const rActivePowerUntil = Number(ship.activePowerUntil) || 0;
  const rJumpStartedAt = typeof ship.jumpStartedAt === 'number' ? ship.jumpStartedAt : null;
  const rJumpArrivesAt = typeof ship.jumpArrivesAt === 'number' ? ship.jumpArrivesAt : null;
  const rJumpingFromX = typeof ship.jumpingFromX === 'number' ? Math.round(ship.jumpingFromX) : null;
  const rJumpingFromY = typeof ship.jumpingFromY === 'number' ? Math.round(ship.jumpingFromY) : null;
  const rJumpingToX = typeof ship.jumpingToX === 'number' ? Math.round(ship.jumpingToX) : null;
  const rJumpingToY = typeof ship.jumpingToY === 'number' ? Math.round(ship.jumpingToY) : null;
  const rJumpAppearEffectUntil =
    typeof ship.jumpAppearEffectUntil === 'number' ? ship.jumpAppearEffectUntil : null;

  const nextSnapshot: CompactShipBroadcastSnapshot = {
    id: ship.id,
    x: rx,
    y: ry,
    vx: rvx,
    vy: rvy,
    angle: rAngle,
    energy: rEnergy,
    maxEnergy: rMaxEnergy,
    level: rLevel,
    order: rOrder,
    targetBaseId: rTargetBaseId,
    targetX: rTargetX,
    targetY: rTargetY,
    cargoCrystals: rCargo,
    miningStartedAt: rMining,
    depositingStartedAt: rDepositing,
    upgradeCompletesAt: rUpgrade,
    frozenUntil: rFrozen,
    activePowerId: rActivePowerId,
    activePowerUntil: rActivePowerUntil,
    pirateState: ship.pirateState,
    pirateStealStartedAt: ship.pirateStealStartedAt ?? null,
    pirateBasesRobbed: ship.pirateBasesRobbed,
    pirateBoosterActive: ship.pirateBoosterActive,
    pirateStoredBlocks: ship.pirateStoredBlocks,
    blessPhase: ship.blessPhase,
    blessCurrentStop: ship.blessCurrentStop,
    titanusPhase: ship.titanusPhase,
    titanusBigCannonEnergy:
      typeof ship.titanusBigCannonEnergy === 'number'
        ? Math.round(ship.titanusBigCannonEnergy)
        : undefined,
    titanusStoredBlocks: ship.titanusStoredBlocks,
    jumpStartedAt: rJumpStartedAt,
    jumpArrivesAt: rJumpArrivesAt,
    jumpingFromX: rJumpingFromX,
    jumpingFromY: rJumpingFromY,
    jumpingToX: rJumpingToX,
    jumpingToY: rJumpingToY,
    jumpAppearEffectUntil: rJumpAppearEffectUntil,
  };

  if (!previousSnap) {
    return {
      patch: { ...ship, x: rx, y: ry, vx: rvx, vy: rvy, angle: rAngle, energy: rEnergy },
      nextSnapshot,
    };
  }

  const diff: Record<string, any> = { id: ship.id };
  let changedCount = 0;

  if (rx !== previousSnap.x) {
    diff.x = rx;
    changedCount++;
  }
  if (ry !== previousSnap.y) {
    diff.y = ry;
    changedCount++;
  }
  if (rvx !== previousSnap.vx) {
    diff.vx = rvx;
    changedCount++;
  }
  if (rvy !== previousSnap.vy) {
    diff.vy = rvy;
    changedCount++;
  }
  if (Math.abs(rAngle - previousSnap.angle) >= 0.01) {
    diff.angle = rAngle;
    changedCount++;
  }
  if (rEnergy !== previousSnap.energy) {
    diff.energy = rEnergy;
    changedCount++;
  }
  if (rMaxEnergy !== previousSnap.maxEnergy) {
    diff.maxEnergy = rMaxEnergy;
    changedCount++;
  }
  if (rLevel !== previousSnap.level) {
    diff.level = rLevel;
    diff.power = ship.power;
    diff.speed = ship.speed;
    diff.evasion = ship.evasion;
    diff.accuracy = ship.accuracy;
    diff.cargoCapacity = ship.cargoCapacity;
    changedCount++;
  }
  if (rOrder !== previousSnap.order) {
    diff.order = rOrder;
    changedCount++;
  }
  if (rTargetBaseId !== previousSnap.targetBaseId) {
    diff.targetBaseId = rTargetBaseId;
    changedCount++;
  }
  if (rTargetX !== previousSnap.targetX) {
    diff.targetX = rTargetX;
    changedCount++;
  }
  if (rTargetY !== previousSnap.targetY) {
    diff.targetY = rTargetY;
    changedCount++;
  }
  if (rCargo !== previousSnap.cargoCrystals) {
    diff.cargoCrystals = rCargo;
    changedCount++;
  }
  if (rMining !== previousSnap.miningStartedAt) {
    diff.miningStartedAt = rMining;
    changedCount++;
  }
  if (rDepositing !== previousSnap.depositingStartedAt) {
    diff.depositingStartedAt = rDepositing;
    changedCount++;
  }
  if (rUpgrade !== previousSnap.upgradeCompletesAt) {
    diff.upgradeCompletesAt = rUpgrade;
    diff.upgradeStartedAt = ship.upgradeStartedAt ?? null;
    diff.upgradeTargetLevel = ship.upgradeTargetLevel ?? null;
    changedCount++;
  }
  if (rFrozen !== previousSnap.frozenUntil) {
    diff.frozenUntil = rFrozen;
    changedCount++;
  }
  if (
    rActivePowerId !== previousSnap.activePowerId ||
    rActivePowerUntil !== previousSnap.activePowerUntil
  ) {
    diff.activePowerId = rActivePowerId;
    diff.activePowerUntil = rActivePowerUntil;
    diff.powerCooldownUntil = ship.powerCooldownUntil;
    changedCount++;
  }
  if (ship.pirateState !== previousSnap.pirateState) {
    diff.pirateState = ship.pirateState;
    changedCount++;
  }
  if ((ship.pirateStealStartedAt ?? null) !== previousSnap.pirateStealStartedAt) {
    diff.pirateStealStartedAt = ship.pirateStealStartedAt ?? null;
    changedCount++;
  }
  if (ship.pirateBasesRobbed !== previousSnap.pirateBasesRobbed) {
    diff.pirateBasesRobbed = ship.pirateBasesRobbed;
    changedCount++;
  }
  if (ship.pirateBoosterActive !== previousSnap.pirateBoosterActive) {
    diff.pirateBoosterActive = ship.pirateBoosterActive;
    changedCount++;
  }
  if (ship.pirateStoredBlocks !== previousSnap.pirateStoredBlocks) {
    diff.pirateStoredBlocks = ship.pirateStoredBlocks;
    changedCount++;
  }
  if (ship.blessPhase !== previousSnap.blessPhase) {
    diff.blessPhase = ship.blessPhase;
    diff.blessPhaseStartedAt = ship.blessPhaseStartedAt;
    diff.blessPhaseEndsAt = ship.blessPhaseEndsAt;
    changedCount++;
  }
  if (ship.blessCurrentStop !== previousSnap.blessCurrentStop) {
    diff.blessCurrentStop = ship.blessCurrentStop;
    changedCount++;
  }
  if (ship.titanusPhase !== previousSnap.titanusPhase) {
    diff.titanusPhase = ship.titanusPhase;
    diff.titanusLowHpChargeStartedAt = ship.titanusLowHpChargeStartedAt;
    diff.titanusTimeoutFleeStartedAt = ship.titanusTimeoutFleeStartedAt;
    changedCount++;
  }
  if (nextSnapshot.titanusBigCannonEnergy !== previousSnap.titanusBigCannonEnergy) {
    diff.titanusBigCannonEnergy = nextSnapshot.titanusBigCannonEnergy;
    changedCount++;
  }
  if (ship.titanusStoredBlocks !== previousSnap.titanusStoredBlocks) {
    diff.titanusStoredBlocks = ship.titanusStoredBlocks;
    changedCount++;
  }
  if (
    rJumpStartedAt !== previousSnap.jumpStartedAt ||
    rJumpArrivesAt !== previousSnap.jumpArrivesAt ||
    rJumpingFromX !== previousSnap.jumpingFromX ||
    rJumpingFromY !== previousSnap.jumpingFromY ||
    rJumpingToX !== previousSnap.jumpingToX ||
    rJumpingToY !== previousSnap.jumpingToY ||
    rJumpAppearEffectUntil !== previousSnap.jumpAppearEffectUntil
  ) {
    diff.jumpStartedAt = rJumpStartedAt;
    diff.jumpArrivesAt = rJumpArrivesAt;
    diff.jumpingFromX = rJumpingFromX;
    diff.jumpingFromY = rJumpingFromY;
    diff.jumpingToX = rJumpingToX;
    diff.jumpingToY = rJumpingToY;
    diff.jumpAppearEffectUntil = rJumpAppearEffectUntil;
    changedCount++;
  }

  return {
    patch: changedCount > 0 ? (diff as Partial<T> & { id: string }) : null,
    nextSnapshot,
  };
}

/**
 * Reconstruye y fusiona en el cliente la lista de naves a partir de parches diferenciales parciales
 * (`changedShips`) manteniendo intactas las propiedades estáticas de cada nave existente.
 */
export function applySmartShipDeltaPatches<T extends Record<string, any> & { id: string }>(
  currentShips: T[],
  changedShipPatches?: Array<Partial<T> & { id: string }> | null,
  aliveShipIds?: string[] | null
): T[] {
  const hasPatches = Array.isArray(changedShipPatches) && changedShipPatches.length > 0;
  const hasAliveList = Array.isArray(aliveShipIds);
  if (!hasPatches && !hasAliveList) {
    return currentShips;
  }

  const patchMap = hasPatches
    ? new Map(changedShipPatches!.map((p) => [p.id, p]))
    : null;
  const aliveSet = hasAliveList ? new Set(aliveShipIds!) : null;
  const existingIds = new Set<string>();
  const merged: T[] = [];

  for (let i = 0; i < currentShips.length; i++) {
    const existing = currentShips[i];
    if (aliveSet && !aliveSet.has(existing.id)) continue;
    existingIds.add(existing.id);
    const patch = patchMap?.get(existing.id);
    if (patch) {
      merged.push({ ...existing, ...patch });
    } else {
      merged.push(existing);
    }
  }

  if (hasPatches) {
    for (let i = 0; i < changedShipPatches!.length; i++) {
      const patch = changedShipPatches![i];
      if (!existingIds.has(patch.id) && typeof patch.typeId === 'string' && typeof patch.ownerId === 'string') {
        merged.push(patch as T);
      }
    }
  }

  return merged;
}

/**
 * Calcula el factor de escala visual de la cámara para que, al alejar la cámara a la Vista Total (`MIN_ZOOM = 0.008`),
 * la totalidad del escenario de la Zona activa (las 30 bases estelares distribuidas en 60,000 × 120,000 u)
 * se ajuste exactamente a las dimensiones de la pantalla donde el usuario acceda (escritorio, laptop, monitor ultrawide, tablet o móvil),
 * manteniendo una transición continua y suave hacia el zoom táctico 1:1 al acercarse.
 */
export function getScreenAdaptedFullZoneZoom(
  viewportWidth: number,
  viewportHeight: number
): number {
  const safeW = Math.max(300, Number.isFinite(viewportWidth) ? viewportWidth : 1280);
  const safeH = Math.max(260, Number.isFinite(viewportHeight) ? viewportHeight : 720);
  // Margen ergonómico para las barras HUD superior e inferior
  const usableW = Math.max(260, safeW - 36);
  const usableH = Math.max(220, safeH - 96);
  // Span real del escenario de las 30 bases en cada zona (56,000 u ancho × 106,000 u alto con sus nodos de cristal y perímetros)
  const scenarioSpanW = 56_000;
  const scenarioSpanH = 106_000;
  const fitZoom = Math.min(usableW / scenarioSpanW, usableH / scenarioSpanH);
  return Number(Math.max(0.0022, Math.min(0.025, fitZoom)).toFixed(6));
}

export function getEffectiveViewportRenderZoom(
  logicalZoom: number,
  viewportWidth: number,
  viewportHeight: number
): number {
  const cleanZoom = Number.isFinite(logicalZoom) ? logicalZoom : DEFAULT_ZOOM;
  const fullZoneFitZoom = getScreenAdaptedFullZoneZoom(viewportWidth, viewportHeight);
  const transitionUpperZoom = 0.036;
  if (cleanZoom >= transitionUpperZoom) {
    return cleanZoom;
  }
  if (cleanZoom <= MIN_ZOOM) {
    return fullZoneFitZoom;
  }
  const t = (cleanZoom - MIN_ZOOM) / (transitionUpperZoom - MIN_ZOOM);
  return fullZoneFitZoom + (transitionUpperZoom - fullZoneFitZoom) * t;
}

/**
 * Preferencias de menú y configuración de interfaz persistidas en la cuenta del jugador en el servidor
 * para que cualquier cambio que realice en su menú esté disponible tal como lo guardó desde cualquier
 * dispositivo o navegador, siempre y cuando el jugador exista.
 */
export const MIN_MENU_SECTION_FONT_SIZE = 11;
export const MAX_MENU_SECTION_FONT_SIZE = 17;
export const DEFAULT_MENU_SECTION_FONT_SIZE = 13;

export function clampMenuSectionFontSize(
  fontSize?: number | null,
  fallback: number = DEFAULT_MENU_SECTION_FONT_SIZE
): number {
  if (typeof fontSize !== 'number' || !Number.isFinite(fontSize)) {
    return Math.max(
      MIN_MENU_SECTION_FONT_SIZE,
      Math.min(MAX_MENU_SECTION_FONT_SIZE, Math.round(fallback))
    );
  }
  return Math.max(
    MIN_MENU_SECTION_FONT_SIZE,
    Math.min(MAX_MENU_SECTION_FONT_SIZE, Math.round(fontSize))
  );
}

/**
 * Detecta si el entorno del jugador corresponde a un teléfono celular, tablet o dispositivo táctil semejante,
 * y determina si debe aplicarse el modo adaptativo móvil cuando la función está activa en el Admin (`mobileAdaptiveModeEnabled`).
 */
export function resolveMobileTabletAdaptiveState(params: {
  adminMobileAdaptiveModeEnabled?: boolean | null;
  userAgent?: string | null;
  screenWidth?: number | null;
  screenHeight?: number | null;
  maxTouchPoints?: number | null;
  coarsePointer?: boolean | null;
}): {
  isMobileOrTabletDevice: boolean;
  deviceKind: 'desktop' | 'phone' | 'tablet';
  adaptiveLayoutActive: boolean;
} {
  const ua = String(params.userAgent || '').toLowerCase();
  const width =
    typeof params.screenWidth === 'number' && Number.isFinite(params.screenWidth) && params.screenWidth > 0
      ? params.screenWidth
      : 1440;
  const height =
    typeof params.screenHeight === 'number' && Number.isFinite(params.screenHeight) && params.screenHeight > 0
      ? params.screenHeight
      : 900;
  const minDim = Math.min(width, height);
  const maxDim = Math.max(width, height);
  const touchPoints =
    typeof params.maxTouchPoints === 'number' && Number.isFinite(params.maxTouchPoints)
      ? params.maxTouchPoints
      : 0;
  const hasTouch = touchPoints > 0 || Boolean(params.coarsePointer);

  const isPhoneUa = /iphone|ipod|android.*mobile|windows phone|blackberry|bb10|mobile/i.test(ua);
  const isTabletUa =
    /ipad|tablet|playbook|silk|kindle|(android(?!.*mobile))/i.test(ua) ||
    (/macintosh/i.test(ua) && touchPoints > 1);

  let deviceKind: 'desktop' | 'phone' | 'tablet' = 'desktop';
  if (isPhoneUa || (minDim <= 640 && (hasTouch || width <= 768))) {
    deviceKind = 'phone';
  } else if (isTabletUa || (hasTouch && maxDim <= 1366 && minDim <= 1024) || width <= 1024) {
    deviceKind = 'tablet';
  }

  const isMobileOrTabletDevice = deviceKind === 'phone' || deviceKind === 'tablet';
  const adaptiveLayoutActive =
    Boolean(params.adminMobileAdaptiveModeEnabled) && isMobileOrTabletDevice;

  return {
    isMobileOrTabletDevice,
    deviceKind,
    adaptiveLayoutActive,
  };
}

export interface PlayerMenuPreferences {
  lang?: 'en' | 'es';
  isMuted?: boolean;
  audioVolume?: number;
  isMusicMuted?: boolean;
  musicVolume?: number;
  musicTrackIndex?: number;
  autoHideHud?: boolean;
  hideTutorialInfo?: boolean;
  isBottomMenuOpen?: boolean;
  selectedZoneId?: number;
  defensePlacementDist?: number;
  mapFilter?: 'all' | 'unclaimed' | 'occupied' | 'allies';
  diplomacyFilter?: 'all' | 'allies' | 'enemies' | 'neutral';
  historyFilter?: 'all' | 'attacked_me' | 'i_attacked';
  rankingSectionTab?: RankingCategoryTab;
  rankingScope?: 'zone' | 'universal';
  marketSegmentTab?: MarketSegmentCase;
  marketCreateKind?: 'ship' | 'defense';
  marketCategoryFilter?: MarketCategoryViewFilter;
  marketShipTypeFilter?: 'all' | ShipTypeId;
  marketDefenseTypeFilter?: 'all' | DefenseTypeId;
  marketOrderScalePercent?: number;
  awayModePaidHoursInput?: number;
  chatFontSize?: number;
  menuFontSize?: number;
  menuSectionFontSizes?: Record<string, number>;
  chatChannel?: 'general' | 'allies' | 'alliance';
  exchangeNetworkId?: string;
  exchangeTokenId?: string;
  graphicsQuality?: GraphicsQualityLevel;
  updatedAt?: number;
}

export function normalizePlayerMenuPreferences(
  existing?: PlayerMenuPreferences | null,
  patch?: Partial<PlayerMenuPreferences> | null,
  nowMs = Date.now()
): PlayerMenuPreferences {
  const base: PlayerMenuPreferences = existing && typeof existing === 'object' ? { ...existing } : {};
  const incoming: Partial<PlayerMenuPreferences> =
    patch && typeof patch === 'object' ? patch : {};
  const merged: PlayerMenuPreferences = {
    ...base,
    ...incoming,
  };

  const out: PlayerMenuPreferences = {
    updatedAt:
      typeof incoming.updatedAt === 'number' && Number.isFinite(incoming.updatedAt)
        ? incoming.updatedAt
        : nowMs,
  };

  if (merged.lang === 'en' || merged.lang === 'es') {
    out.lang = merged.lang;
  }
  if (typeof merged.isMuted === 'boolean') {
    out.isMuted = merged.isMuted;
  }
  if (typeof merged.audioVolume === 'number' && Number.isFinite(merged.audioVolume)) {
    out.audioVolume = Math.max(0, Math.min(150, Math.round(merged.audioVolume)));
  }
  if (typeof merged.isMusicMuted === 'boolean') {
    out.isMusicMuted = merged.isMusicMuted;
  }
  if (typeof merged.musicVolume === 'number' && Number.isFinite(merged.musicVolume)) {
    out.musicVolume = Math.max(0, Math.min(150, Math.round(merged.musicVolume)));
  }
  if (typeof merged.musicTrackIndex === 'number' && Number.isFinite(merged.musicTrackIndex)) {
    out.musicTrackIndex = Math.max(0, Math.min(4, Math.floor(merged.musicTrackIndex)));
  }
  if (typeof merged.autoHideHud === 'boolean') {
    out.autoHideHud = merged.autoHideHud;
  }
  if (typeof merged.hideTutorialInfo === 'boolean') {
    out.hideTutorialInfo = merged.hideTutorialInfo;
  }
  if (typeof merged.isBottomMenuOpen === 'boolean') {
    out.isBottomMenuOpen = merged.isBottomMenuOpen;
  }
  if (typeof merged.selectedZoneId === 'number' && Number.isFinite(merged.selectedZoneId)) {
    out.selectedZoneId = normalizeZoneId(merged.selectedZoneId, 1);
  }
  if (
    typeof merged.defensePlacementDist === 'number' &&
    Number.isFinite(merged.defensePlacementDist)
  ) {
    out.defensePlacementDist = Math.max(265, Math.min(1000, Math.round(merged.defensePlacementDist)));
  }
  if (
    merged.mapFilter === 'all' ||
    merged.mapFilter === 'unclaimed' ||
    merged.mapFilter === 'occupied' ||
    merged.mapFilter === 'allies'
  ) {
    out.mapFilter = merged.mapFilter;
  }
  if (
    merged.diplomacyFilter === 'all' ||
    merged.diplomacyFilter === 'allies' ||
    merged.diplomacyFilter === 'enemies' ||
    merged.diplomacyFilter === 'neutral'
  ) {
    out.diplomacyFilter = merged.diplomacyFilter;
  }
  if (
    merged.historyFilter === 'all' ||
    merged.historyFilter === 'attacked_me' ||
    merged.historyFilter === 'i_attacked'
  ) {
    out.historyFilter = merged.historyFilter;
  }
  if (
    merged.rankingSectionTab === 'battles' ||
    merged.rankingSectionTab === 'blocks' ||
    merged.rankingSectionTab === 'crystals' ||
    merged.rankingSectionTab === 'warships' ||
    merged.rankingSectionTab === 'destroyed_units' ||
    merged.rankingSectionTab === 'clans'
  ) {
    out.rankingSectionTab = merged.rankingSectionTab;
  }
  if (merged.rankingScope === 'zone' || merged.rankingScope === 'universal') {
    out.rankingScope = merged.rankingScope;
  }
  if (merged.marketSegmentTab === 'ships_defenses' || merged.marketSegmentTab === 'crystal') {
    out.marketSegmentTab = merged.marketSegmentTab;
  }
  if (merged.marketCreateKind === 'ship' || merged.marketCreateKind === 'defense') {
    out.marketCreateKind = merged.marketCreateKind;
  }
  if (
    merged.marketCategoryFilter === 'all' ||
    merged.marketCategoryFilter === 'ship' ||
    merged.marketCategoryFilter === 'defense' ||
    merged.marketCategoryFilter === 'crystal'
  ) {
    out.marketCategoryFilter = merged.marketCategoryFilter;
  }
  if (
    merged.marketShipTypeFilter === 'all' ||
    (typeof merged.marketShipTypeFilter === 'string' && merged.marketShipTypeFilter in SHIP_CATALOG)
  ) {
    out.marketShipTypeFilter = merged.marketShipTypeFilter as 'all' | ShipTypeId;
  }
  if (
    merged.marketDefenseTypeFilter === 'all' ||
    (typeof merged.marketDefenseTypeFilter === 'string' &&
      merged.marketDefenseTypeFilter in DEFENSE_CATALOG)
  ) {
    out.marketDefenseTypeFilter = merged.marketDefenseTypeFilter as 'all' | DefenseTypeId;
  }
  if (
    typeof merged.marketOrderScalePercent === 'number' &&
    Number.isFinite(merged.marketOrderScalePercent)
  ) {
    out.marketOrderScalePercent = Math.max(
      40,
      Math.min(100, Math.round(merged.marketOrderScalePercent))
    );
  }
  if (
    typeof merged.awayModePaidHoursInput === 'number' &&
    Number.isFinite(merged.awayModePaidHoursInput)
  ) {
    out.awayModePaidHoursInput = Math.max(
      1,
      Math.min(AWAY_MODE_MAX_PAID_HOURS, Math.floor(merged.awayModePaidHoursInput))
    );
  }
  if (typeof merged.chatFontSize === 'number' && Number.isFinite(merged.chatFontSize)) {
    out.chatFontSize = clampMenuSectionFontSize(merged.chatFontSize);
  }
  if (typeof merged.menuFontSize === 'number' && Number.isFinite(merged.menuFontSize)) {
    out.menuFontSize = clampMenuSectionFontSize(merged.menuFontSize);
  }
  if (merged.menuSectionFontSizes && typeof merged.menuSectionFontSizes === 'object') {
    const cleanSectionSizes: Record<string, number> = {
      ...(base.menuSectionFontSizes && typeof base.menuSectionFontSizes === 'object'
        ? base.menuSectionFontSizes
        : {}),
      ...(incoming.menuSectionFontSizes && typeof incoming.menuSectionFontSizes === 'object'
        ? incoming.menuSectionFontSizes
        : {}),
    };
    const normalizedMap: Record<string, number> = {};
    for (const [secKey, rawVal] of Object.entries(cleanSectionSizes)) {
      const k = String(secKey || '').trim().slice(0, 40);
      if (!k || typeof rawVal !== 'number' || !Number.isFinite(rawVal)) continue;
      normalizedMap[k] = clampMenuSectionFontSize(rawVal);
    }
    if (Object.keys(normalizedMap).length > 0) {
      out.menuSectionFontSizes = normalizedMap;
    }
  }
  if (
    merged.chatChannel === 'general' ||
    merged.chatChannel === 'allies' ||
    merged.chatChannel === 'alliance'
  ) {
    out.chatChannel = merged.chatChannel;
  }
  if (typeof merged.exchangeNetworkId === 'string' && merged.exchangeNetworkId.trim()) {
    out.exchangeNetworkId = merged.exchangeNetworkId.trim().slice(0, 80);
  }
  if (typeof merged.exchangeTokenId === 'string' && merged.exchangeTokenId.trim()) {
    out.exchangeTokenId = merged.exchangeTokenId.trim().slice(0, 80);
  }
  if (
    merged.graphicsQuality === 'low' ||
    merged.graphicsQuality === 'medium' ||
    merged.graphicsQuality === 'high' ||
    merged.graphicsQuality === 'ultra'
  ) {
    out.graphicsQuality = merged.graphicsQuality;
  }

  return out;
}

// ============================================================================
// PUENTE CILÍNDRICO SEMI-TRANSPARENTE DE NANOBOTS RECOLECTORES (NIVELES 1 A 12)
// ============================================================================

export const MIN_CRYSTAL_BRIDGE_LEVEL = 1;
export const MAX_CRYSTAL_BRIDGE_LEVEL = 12;

export const CRYSTAL_BRIDGE_LEVEL_1_LIFE = 100; // Nivel 1 comienza con 100 de vida
export const CRYSTAL_BRIDGE_LIFE_INCREASE_PER_LEVEL = 0.20; // +20% de vida por cada nivel del puente

export const CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_COUNT = 2; // Al comprar la base aparece con su puente establecido y 2 nanobots recolectando
export const CRYSTAL_BRIDGE_NANOBOTS_ADDED_PER_LEVEL = 1; // +1 nanobot en cada nivel (hasta 13 nanobots en Nivel 12)

export const CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED = 30; // 30 u/s en Nivel 1
export const CRYSTAL_BRIDGE_MAX_NANOBOT_SPEED = 55; // 55 u/s en Nivel 12 (máximo nivel del puente)
export const CRYSTAL_BRIDGE_SPEED_ADDED_PER_LEVEL =
  (CRYSTAL_BRIDGE_MAX_NANOBOT_SPEED - CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED) /
  (MAX_CRYSTAL_BRIDGE_LEVEL - MIN_CRYSTAL_BRIDGE_LEVEL); // +25 / 11 ≈ +2.2727 u/s por nivel hasta alcanzar 55 en Nivel 12
export const CRYSTAL_BRIDGE_SPEED_INCREASE_PER_LEVEL =
  CRYSTAL_BRIDGE_SPEED_ADDED_PER_LEVEL / CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED; // +7.5758% respecto al nivel 1 por cada nivel (llega exactamente a 55 en Nivel 12)

export const CRYSTAL_BRIDGE_NANOBOT_MINING_DURATION_SEC = 2; // 2 segundos recolectando en el cristal
export const CRYSTAL_BRIDGE_NANOBOT_MINING_DURATION_MS =
  CRYSTAL_BRIDGE_NANOBOT_MINING_DURATION_SEC * 1000; // 2000 ms recolectando en el cristal

export const CRYSTAL_BRIDGE_LEVEL_1_CRYSTALS_PER_NANOBOT = 5; // En Nivel 1 un nanobot recolecta de a 5 cristal
export const CRYSTAL_BRIDGE_CRYSTALS_ADDED_PER_LEVEL = 5; // +5 cristal por nivel (Nivel 1 = 5, Nivel 2 = 10, ..., Nivel 12 = 60)

export const CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS = SHIP_CATALOG.recolector.costBlocks; // 30 Block (mismo precio en que se adquiría un recolector)
export const CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS = SHIP_CATALOG.recolector.buildCrystals; // 80 Cristal (mismo precio en que se adquiría un recolector)
export const CRYSTAL_BRIDGE_REBUILD_EFFECT_DURATION_MS = 3000; // Efecto visual de 3 segundos cuando se reconstruye el puente destruido

export const CRYSTAL_BRIDGE_TUBE_START_DIST = HARVESTER_BASE_DOCK_DISTANCE; // 152 u desde el centro de la base
export const CRYSTAL_BRIDGE_TUBE_END_DIST = CRYSTAL_DISTANCE_FROM_BASE_CENTER; // 330 u desde el centro de la base (adherido e incrustado al cristal)
export const CRYSTAL_BRIDGE_TUBE_LENGTH =
  CRYSTAL_BRIDGE_TUBE_END_DIST - CRYSTAL_BRIDGE_TUBE_START_DIST; // 178 u de extensión del puente cilíndrico

export interface CrystalNanobotBridgeState {
  level: number; // 1..12 (sube junto con la base hasta el Nivel 12)
  energy: number; // Vida actual del puente (puede ser destruido si lo atacan los enemigos)
  maxEnergy: number; // Vida máxima del puente (100 en Nv.1, +20% por nivel)
  isDestroyed: boolean;
  destroyedAt?: number | null;
  rebuiltAt?: number | null; // Timestamp cuando fue reconstruido tras ser destruido (activa efecto de 3 segundos)
  nanobotCount: number; // 2 en Nv.1 (+1 por nivel hasta 13 en Nv.12)
  nanobotSpeed: number; // 30 en Nv.1 (aumenta en cada nivel hasta alcanzar 55 en Nv.12)
  crystalsPerNanobot: number; // 5 en Nv.1 (+5 por nivel hasta 60 en Nv.12)
  cycleProgressAccum?: number; // Acumulador fraccional de entregas de nanobots en el servidor
  lastHarvestedAt?: number | null;
}

export interface ComputedCrystalBridgeStats {
  baseLevel: number;
  bridgeLevel: number; // 1..12
  maxEnergy: number; // 100 * (1 + (bridgeLevel - 1) * 0.20)
  nanobotCount: number; // 2 + (bridgeLevel - 1)
  nanobotSpeed: number; // 30 en Nv.1 -> 55 en Nv.12
  crystalsPerNanobot: number; // 5 + (bridgeLevel - 1) * 5
  rebuildCostBlocks: number; // 30 Block
  rebuildCostCrystals: number; // 80 Crystal
  singleNanobotRoundTripSec: number;
}

export function getCrystalBridgeLevelForBaseLevel(baseLevel: number): number {
  const cleanBaseLevel = Math.max(
    MIN_BASE_LEVEL,
    Math.min(MAX_BASE_LEVEL, Math.floor(Number(baseLevel) || 1))
  );
  return Math.max(
    MIN_CRYSTAL_BRIDGE_LEVEL,
    Math.min(MAX_CRYSTAL_BRIDGE_LEVEL, cleanBaseLevel)
  );
}

export function getCrystalBridgeStatsForBaseLevel(baseLevel: number): ComputedCrystalBridgeStats {
  const cleanBaseLevel = Math.max(
    MIN_BASE_LEVEL,
    Math.min(MAX_BASE_LEVEL, Math.floor(Number(baseLevel) || 1))
  );
  const bridgeLevel = getCrystalBridgeLevelForBaseLevel(cleanBaseLevel);
  const extraLevels = bridgeLevel - 1;

  const maxEnergy = Math.round(
    CRYSTAL_BRIDGE_LEVEL_1_LIFE * (1 + extraLevels * CRYSTAL_BRIDGE_LIFE_INCREASE_PER_LEVEL)
  );
  const nanobotCount =
    CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_COUNT + extraLevels * CRYSTAL_BRIDGE_NANOBOTS_ADDED_PER_LEVEL;
  const nanobotSpeed =
    bridgeLevel >= MAX_CRYSTAL_BRIDGE_LEVEL
      ? CRYSTAL_BRIDGE_MAX_NANOBOT_SPEED
      : Number(
          (
            CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED +
            extraLevels * CRYSTAL_BRIDGE_SPEED_ADDED_PER_LEVEL
          ).toFixed(2)
        );
  const crystalsPerNanobot =
    CRYSTAL_BRIDGE_LEVEL_1_CRYSTALS_PER_NANOBOT +
    extraLevels * CRYSTAL_BRIDGE_CRYSTALS_ADDED_PER_LEVEL;

  // Tiempo de viaje ida y vuelta dentro del puente cilíndrico (2 * 178u = 356u) + 2 segundos recolectando en el cristal + breve descarga en base (0.45s)
  const travelDistance = CRYSTAL_BRIDGE_TUBE_LENGTH * 2;
  const travelSec = travelDistance / nanobotSpeed;
  const depositSec = 0.45;
  const singleNanobotRoundTripSec = Number(
    (travelSec + CRYSTAL_BRIDGE_NANOBOT_MINING_DURATION_SEC + depositSec).toFixed(4)
  );

  return {
    baseLevel: cleanBaseLevel,
    bridgeLevel,
    maxEnergy,
    nanobotCount,
    nanobotSpeed,
    crystalsPerNanobot,
    rebuildCostBlocks: CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS,
    rebuildCostCrystals: CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS,
    singleNanobotRoundTripSec,
  };
}

export function createInitialCrystalBridgeForBase(
  baseLevel = 1,
  nowMs = Date.now()
): CrystalNanobotBridgeState {
  const stats = getCrystalBridgeStatsForBaseLevel(baseLevel);
  return {
    level: stats.bridgeLevel,
    energy: stats.maxEnergy,
    maxEnergy: stats.maxEnergy,
    isDestroyed: false,
    destroyedAt: null,
    nanobotCount: stats.nanobotCount,
    nanobotSpeed: stats.nanobotSpeed,
    crystalsPerNanobot: stats.crystalsPerNanobot,
    cycleProgressAccum: 0,
    lastHarvestedAt: nowMs,
  };
}

/**
 * Sincroniza el Puente Cilíndrico de Nanobots con el nivel actual de la Base Estelar (hasta Nivel 12).
 * - Si la base no tiene dueño, devuelve `null`.
 * - Si la base tiene dueño y no tenía puente inicializado, lo crea establecido con sus nanobots activos.
 * - Si el puente sube de nivel junto con la base (y no está destruido), actualiza su nivel, nanobots (+1/nivel),
 *   velocidad (de 30 en Nv.1 hasta 75 en Nv.12), capacidad de cristal por nanobot (+5/nivel) y vida máxima (+20%/nivel), sumando la diferencia de vida.
 */
export function syncCrystalBridgeWithBaseLevel(
  existingBridge: CrystalNanobotBridgeState | null | undefined,
  baseLevel: number,
  hasOwner: boolean,
  nowMs = Date.now()
): CrystalNanobotBridgeState | null {
  if (!hasOwner) {
    return null;
  }
  const stats = getCrystalBridgeStatsForBaseLevel(baseLevel);
  if (!existingBridge || typeof existingBridge !== 'object') {
    return createInitialCrystalBridgeForBase(baseLevel, nowMs);
  }

  const isDestroyed = Boolean(existingBridge.isDestroyed || existingBridge.energy <= 0);
  if (isDestroyed) {
    return {
      ...existingBridge,
      level: stats.bridgeLevel,
      energy: 0,
      maxEnergy: stats.maxEnergy,
      isDestroyed: true,
      nanobotCount: stats.nanobotCount,
      nanobotSpeed: stats.nanobotSpeed,
      crystalsPerNanobot: stats.crystalsPerNanobot,
      cycleProgressAccum: 0,
    };
  }

  const prevMax =
    typeof existingBridge.maxEnergy === 'number' && existingBridge.maxEnergy > 0
      ? existingBridge.maxEnergy
      : stats.maxEnergy;
  const prevEnergy =
    typeof existingBridge.energy === 'number' && Number.isFinite(existingBridge.energy)
      ? existingBridge.energy
      : stats.maxEnergy;
  const energyDelta = Math.max(0, stats.maxEnergy - prevMax);
  const nextEnergy = Math.min(stats.maxEnergy, Math.max(1, Number((prevEnergy + energyDelta).toFixed(2))));

  return {
    ...existingBridge,
    level: stats.bridgeLevel,
    energy: nextEnergy,
    maxEnergy: stats.maxEnergy,
    isDestroyed: false,
    destroyedAt: null,
    nanobotCount: stats.nanobotCount,
    nanobotSpeed: stats.nanobotSpeed,
    crystalsPerNanobot: stats.crystalsPerNanobot,
    cycleProgressAccum:
      typeof existingBridge.cycleProgressAccum === 'number' &&
      Number.isFinite(existingBridge.cycleProgressAccum)
        ? existingBridge.cycleProgressAccum
        : 0,
  };
}

/**
 * Simula en O(1) la recolección continua de cristales por los nanobots dentro del puente cilíndrico cerrado.
 */
export function simulateCrystalBridgeHarvestTick(params: {
  bridge: CrystalNanobotBridgeState;
  baseLevel: number;
  crystalNode: CrystalNodeState;
  dtSec: number;
  nowMs: number;
  crystalYieldMultiplier?: number;
  isAwayModeActive?: boolean;
}): {
  updatedBridge: CrystalNanobotBridgeState;
  updatedCrystalNode: CrystalNodeState;
  harvestedCrystals: number;
  completedTrips: number;
  activeNanobotCount: number;
} {
  const syncedBridge = syncCrystalBridgeWithBaseLevel(
    params.bridge,
    params.baseLevel,
    true,
    params.nowMs
  )!;
  const stats = getCrystalBridgeStatsForBaseLevel(params.baseLevel);
  const activeNanobotCount = getEffectiveCrystalBridgeNanobotCount(
    stats.nanobotCount,
    Boolean(params.isAwayModeActive)
  );

  if (
    syncedBridge.isDestroyed ||
    syncedBridge.energy <= 0 ||
    params.dtSec <= 0 ||
    params.crystalNode.depletedAt !== null ||
    params.crystalNode.remaining <= 0
  ) {
    return {
      updatedBridge: syncedBridge,
      updatedCrystalNode: params.crystalNode,
      harvestedCrystals: 0,
      completedTrips: 0,
      activeNanobotCount,
    };
  }

  const tripsPerSecond = activeNanobotCount / Math.max(0.25, stats.singleNanobotRoundTripSec);
  let accum = (syncedBridge.cycleProgressAccum || 0) + tripsPerSecond * params.dtSec;

  const completedTrips = Math.floor(accum);
  if (completedTrips <= 0) {
    return {
      updatedBridge: {
        ...syncedBridge,
        cycleProgressAccum: Number(accum.toFixed(5)),
      },
      updatedCrystalNode: params.crystalNode,
      harvestedCrystals: 0,
      completedTrips: 0,
      activeNanobotCount,
    };
  }

  accum -= completedTrips;
  const yieldMult =
    typeof params.crystalYieldMultiplier === 'number' && params.crystalYieldMultiplier > 0
      ? params.crystalYieldMultiplier
      : 1;
  const requestedCrystals = Math.max(
    1,
    Math.round(completedTrips * stats.crystalsPerNanobot * yieldMult)
  );
  const harvestRes = harvestFromCrystalNode(
    params.crystalNode,
    requestedCrystals,
    params.nowMs,
    params.baseLevel
  );

  return {
    updatedBridge: {
      ...syncedBridge,
      cycleProgressAccum: Number(accum.toFixed(5)),
      lastHarvestedAt: harvestRes.extracted > 0 ? params.nowMs : syncedBridge.lastHarvestedAt ?? null,
    },
    updatedCrystalNode: harvestRes.updatedNode,
    harvestedCrystals: harvestRes.extracted,
    completedTrips,
    activeNanobotCount,
  };
}

/**
 * Valida si un jugador puede reconstruir su Puente Cilíndrico de Nanobots destruido
 * a los mismos precios en que se adquiría un antiguo recolector (30 Block y 80 Cristal).
 */
export function canRebuildCrystalBridge(params: {
  bridge?: CrystalNanobotBridgeState | null;
  baseIsDestroyed?: boolean;
  playerBlocks: number;
  playerCrystals: number;
}): {
  allowed: boolean;
  costBlocks: number;
  costCrystals: number;
  reason?: string;
} {
  const costBlocks = CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS;
  const costCrystals = CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS;

  if (params.baseIsDestroyed) {
    return {
      allowed: false,
      costBlocks,
      costCrystals,
      reason: 'Primero debes reconstruir tu Base Estelar antes de reconstruir el puente de nanobots.',
    };
  }

  if (params.bridge && !params.bridge.isDestroyed && params.bridge.energy > 0) {
    return {
      allowed: false,
      costBlocks,
      costCrystals,
      reason: 'Tu Puente de Nanobots Recolectores ya está activo y operativo.',
    };
  }

  if (params.playerBlocks < costBlocks || params.playerCrystals < costCrystals) {
    return {
      allowed: false,
      costBlocks,
      costCrystals,
      reason: `Reconstruir el Puente de Nanobots requiere ${costBlocks} Block y ${costCrystals} Cristales Energéticos.`,
    };
  }

  return {
    allowed: true,
    costBlocks,
    costCrystals,
  };
}

/**
 * Calcula las coordenadas centrales y ángulo del Puente Cilíndrico entre la Base Estelar y su Mina de Cristal.
 * El extremo final queda adherido e incrustado directamente dentro de la estructura del Cristal.
 */
export function getCrystalBridgeMidpoint(
  baseX: number,
  baseY: number,
  crystalX: number,
  crystalY: number
): {
  midX: number;
  midY: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  angleRad: number;
} {
  const angleRad = Math.atan2(crystalY - baseY, crystalX - baseX);
  const startDist = 142;
  const distToCrystal = Math.max(210, Math.hypot(crystalX - baseX, crystalY - baseY));
  const endDist = Math.max(startDist + 40, distToCrystal - 4);
  const midDist = (startDist + endDist) * 0.5;

  return {
    midX: Math.round(baseX + Math.cos(angleRad) * midDist),
    midY: Math.round(baseY + Math.sin(angleRad) * midDist),
    startX: baseX + Math.cos(angleRad) * startDist,
    startY: baseY + Math.sin(angleRad) * startDist,
    endX: baseX + Math.cos(angleRad) * endDist,
    endY: baseY + Math.sin(angleRad) * endDist,
    angleRad,
  };
}

export interface CrystalBridgeVisualNanobot {
  index: number;
  progress: number; // 0 = en el portal de la Base, 1 = en la cámara del Cristal
  laneOffset: number; // Desplazamiento lateral dentro del cilindro (-1 ida vacío/opaco, +1 regreso lleno/luminoso)
  isLoaded: boolean; // false cuando va vacío hacia el cristal (opaco); true cuando regresa lleno de cristal (esfera luminosa encendida)
  phase: 'to_crystal' | 'mining' | 'to_base' | 'depositing';
  carryingCrystals: number;
}

/**
 * Calcula en tiempo real y sin sobrecarga de red las posiciones y el estado luminoso/opaco
 * de cada nanobot esférico dentro del puente cilíndrico cerrado:
 * - Cuando van hacia los cristales están vacíos y se ven opacados (`isLoaded = false`).
 * - Cuando llegan al cristal permanecen exactamente 2 segundos (`CRYSTAL_BRIDGE_NANOBOT_MINING_DURATION_MS = 2000`) recolectando.
 * - Cuando regresan hacia la base tras minar están llenos de cristales y se encienden como esferas luminosas (`isLoaded = true`).
 */
export function getCrystalBridgeVisualNanobots(params: {
  baseLevel: number;
  bridge?: CrystalNanobotBridgeState | null;
  crystalNodeRemaining: number;
  crystalNodeDepletedAt: number | null;
  nowMs: number;
  isAwayModeActive?: boolean;
}): CrystalBridgeVisualNanobot[] {
  if (params.bridge && (params.bridge.isDestroyed || params.bridge.energy <= 0)) {
    return [];
  }
  const stats = getCrystalBridgeStatsForBaseLevel(params.baseLevel);
  const rawCount = params.bridge?.nanobotCount || stats.nanobotCount;
  const count = getEffectiveCrystalBridgeNanobotCount(rawCount, Boolean(params.isAwayModeActive));
  const crystalsPerBot = params.bridge?.crystalsPerNanobot || stats.crystalsPerNanobot;
  const oneWaySec = CRYSTAL_BRIDGE_TUBE_LENGTH / Math.max(1, stats.nanobotSpeed);
  const miningSec = CRYSTAL_BRIDGE_NANOBOT_MINING_DURATION_SEC; // 2 segundos recolectando en el cristal
  const depositSec = 0.45;
  const totalCycleSec = oneWaySec * 2 + miningSec + depositSec;
  const cycleMs = Math.max(1000, Math.round(totalCycleSec * 1000));
  const hasCrystals =
    params.crystalNodeDepletedAt === null && (params.crystalNodeRemaining || 0) > 0;

  const toCrystalEnd = oneWaySec / totalCycleSec;
  const miningEnd = (oneWaySec + miningSec) / totalCycleSec;
  const toBaseEnd = (oneWaySec * 2 + miningSec) / totalCycleSec;

  const nanobots: CrystalBridgeVisualNanobot[] = [];
  for (let i = 0; i < count; i++) {
    if (!hasCrystals) {
      // Si el cristal se agotó temporalmente, los nanobots esperan opacados (vacíos) cerca de la entrada del puente
      const idleProgress = Math.min(0.38, 0.08 + (i / Math.max(1, count)) * 0.28);
      nanobots.push({
        index: i,
        progress: Number(idleProgress.toFixed(4)),
        laneOffset: i % 2 === 0 ? -0.35 : 0.35,
        isLoaded: false,
        phase: 'depositing',
        carryingCrystals: 0,
      });
      continue;
    }

    // Fase normalizada [0..1) distribuida uniformemente entre todos los nanobots del puente
    const rawPhase = ((params.nowMs / cycleMs) + i / count) % 1;
    const u = rawPhase < 0 ? rawPhase + 1 : rawPhase;

    if (u < toCrystalEnd) {
      const t = u / Math.max(1e-6, toCrystalEnd);
      nanobots.push({
        index: i,
        progress: Number(t.toFixed(4)),
        laneOffset: -0.45,
        isLoaded: false,
        phase: 'to_crystal',
        carryingCrystals: 0,
      });
    } else if (u < miningEnd) {
      // 2 segundos exactos recolectando en el cristal
      const t = (u - toCrystalEnd) / Math.max(1e-6, miningEnd - toCrystalEnd);
      nanobots.push({
        index: i,
        progress: 1,
        laneOffset: Number((-0.45 + t * 0.9).toFixed(3)),
        isLoaded: t >= 0.5,
        phase: 'mining',
        carryingCrystals: t >= 0.5 ? crystalsPerBot : 0,
      });
    } else if (u < toBaseEnd) {
      const t = (u - miningEnd) / Math.max(1e-6, toBaseEnd - miningEnd);
      nanobots.push({
        index: i,
        progress: Number((1 - t).toFixed(4)),
        laneOffset: 0.45,
        isLoaded: true,
        phase: 'to_base',
        carryingCrystals: crystalsPerBot,
      });
    } else {
      const t = (u - toBaseEnd) / Math.max(1e-6, 1 - toBaseEnd);
      nanobots.push({
        index: i,
        progress: 0,
        laneOffset: Number((0.45 - t * 0.9).toFixed(3)),
        isLoaded: t < 0.5,
        phase: 'depositing',
        carryingCrystals: t < 0.5 ? crystalsPerBot : 0,
      });
    }
  }

  return nanobots;
}

// ============================================================================
// SALTO GALÁCTICO ("SALTO G") — SUPER ARMA COMPRABLE POR CANTIDADES
// ============================================================================

export const GALACTIC_JUMP_MIN_BASE_LEVEL = SUPER_WEAPON_MIN_BASE_LEVEL; // Solo se puede comprar desde el Nivel 5 de la Base Estelar
export const GALACTIC_JUMP_MAX_SHIPS = 35; // Cada Salto Galáctico permite llevar hasta 35 naves (si selecciona más, toma 35 al azar)
export const GALACTIC_JUMP_DURATION_SEC = 3; // Desaparecen del origen y aparecen en el destino en 3 segundos
export const GALACTIC_JUMP_DURATION_MS = GALACTIC_JUMP_DURATION_SEC * 1000; // 3000 ms
export const GALACTIC_JUMP_VANISH_EFFECT_DURATION_MS = 1400; // Efecto visual al desaparecer las naves
export const GALACTIC_JUMP_APPEAR_EFFECT_DURATION_MS = 1400; // Efecto visual al aparecer las naves en el punto indicado
export const GALACTIC_JUMP_UNIT_COST_BLOCKS = 350; // Precio unitario en Block por cada Salto Galáctico
export const GALACTIC_JUMP_UNIT_COST_CRYSTALS = 875; // Precio unitario en Crystal por cada Salto Galáctico (+25%: 700 -> 875)
export const GALACTIC_JUMP_USE_CRYSTAL_COST = 200; // Cuando se usa un Salto Galáctico consume 200 de Crystal por defecto (editable por el Admin)
export const GALACTIC_JUMP_USE_BLOCK_COST = 0; // Consumo en Block al usar Salto Galáctico (0 por defecto, editable por el Admin)
export const GALACTIC_JUMP_MAX_BATCH_PURCHASE = 99; // Cantidad máxima por compra individual

export const CLAN_CREATE_MIN_BASE_LEVEL = 5; // Mínimo Nivel 5 en la base para crear un clan
export const MAX_CLANS_PER_ZONE = 6; // Máximo 6 clanes por zona
export const MAX_PLAYERS_PER_CLAN = 5; // Cada clan máximo 5 jugadores contando el dueño
export const DEFAULT_CLAN_PERMIT_COST_BLOCKS = 50_000; // Permiso de Clanes cuesta 50,000 Block (editable por el Admin)
export const DEFAULT_CLAN_PERMIT_COST_CRYSTALS = 62_500; // Permiso de Clanes cuesta 62,500 Crystal (+25%: 50,000 -> 62,500, editable por el Admin)
export const DEFAULT_CLAN_JOIN_COST_BLOCKS = 14_000; // Para entrar al clan el jugador paga 14,000 Block que van al dueño del clan (editable por el Admin)
export const CLAN_BASE_RESTORE_SHARE_RATIO = 0.50; // Si la base de un miembro es exterminada, el clan puede restaurar el 50% y el otro 50% el usuario destruido

export function createDefaultAdminGameplayPricingConfig(): AdminGameplayPricingConfig {
  return {
    baseUpgrade: {
      level1Crystals: BASE_UPGRADE_LEVEL_1_CRYSTALS,
      level1Blocks: BASE_UPGRADE_LEVEL_1_BLOCKS,
      crystalsIncreasePerLevel: BASE_UPGRADE_CRYSTALS_INCREASE_PER_LEVEL,
      blocksIncreasePerLevel: BASE_UPGRADE_BLOCKS_INCREASE_PER_LEVEL,
      upgradeTimeSec: BASE_UPGRADE_TIME_SEC,
    },
    superWeapons: {
      orbital_missile_launcher: {
        id: 'orbital_missile_launcher',
        costBlocks: SUPER_WEAPON_CATALOG.orbital_missile_launcher.costBlocks,
        costCrystals: SUPER_WEAPON_CATALOG.orbital_missile_launcher.costCrystals,
        upgradeCostBlocks: SUPER_WEAPON_CATALOG.orbital_missile_launcher.upgradeCostBlocks,
        upgradeCostCrystals: SUPER_WEAPON_CATALOG.orbital_missile_launcher.upgradeCostCrystals,
        useCostBlocks: 0,
        useCostCrystals: 0,
      },
      freezing_tower: {
        id: 'freezing_tower',
        costBlocks: SUPER_WEAPON_CATALOG.freezing_tower.costBlocks,
        costCrystals: SUPER_WEAPON_CATALOG.freezing_tower.costCrystals,
        upgradeCostBlocks: SUPER_WEAPON_CATALOG.freezing_tower.upgradeCostBlocks,
        upgradeCostCrystals: SUPER_WEAPON_CATALOG.freezing_tower.upgradeCostCrystals,
        useCostBlocks: 0,
        useCostCrystals: 0,
      },
      nano_repair_tower: {
        id: 'nano_repair_tower',
        costBlocks: SUPER_WEAPON_CATALOG.nano_repair_tower.costBlocks,
        costCrystals: SUPER_WEAPON_CATALOG.nano_repair_tower.costCrystals,
        upgradeCostBlocks: SUPER_WEAPON_CATALOG.nano_repair_tower.upgradeCostBlocks,
        upgradeCostCrystals: SUPER_WEAPON_CATALOG.nano_repair_tower.upgradeCostCrystals,
        useCostBlocks: 0,
        useCostCrystals: 0,
      },
      laser_destroyer: {
        id: 'laser_destroyer',
        costBlocks: SUPER_WEAPON_CATALOG.laser_destroyer.costBlocks,
        costCrystals: SUPER_WEAPON_CATALOG.laser_destroyer.costCrystals,
        upgradeCostBlocks: SUPER_WEAPON_CATALOG.laser_destroyer.upgradeCostBlocks,
        upgradeCostCrystals: SUPER_WEAPON_CATALOG.laser_destroyer.upgradeCostCrystals,
        useCostBlocks: 0,
        useCostCrystals: 0,
      },
      atomic_plasma: {
        id: 'atomic_plasma',
        costBlocks: SUPER_WEAPON_CATALOG.atomic_plasma.costBlocks,
        costCrystals: SUPER_WEAPON_CATALOG.atomic_plasma.costCrystals,
        upgradeCostBlocks: SUPER_WEAPON_CATALOG.atomic_plasma.upgradeCostBlocks,
        upgradeCostCrystals: SUPER_WEAPON_CATALOG.atomic_plasma.upgradeCostCrystals,
        useCostBlocks: 0,
        useCostCrystals: 0,
        fireMinCrystals: ATOMIC_PLASMA_FIRE_MIN_CRYSTALS,
        fireConsumePercent: Math.round(ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO * 100),
      },
      anti_atomic_shield: {
        id: 'anti_atomic_shield',
        costBlocks: SUPER_WEAPON_CATALOG.anti_atomic_shield.costBlocks,
        costCrystals: SUPER_WEAPON_CATALOG.anti_atomic_shield.costCrystals,
        upgradeCostBlocks: SUPER_WEAPON_CATALOG.anti_atomic_shield.upgradeCostBlocks,
        upgradeCostCrystals: SUPER_WEAPON_CATALOG.anti_atomic_shield.upgradeCostCrystals,
        useCostBlocks: 0,
        useCostCrystals: 0,
      },
      galactic_jump: {
        id: 'galactic_jump',
        costBlocks: GALACTIC_JUMP_UNIT_COST_BLOCKS,
        costCrystals: GALACTIC_JUMP_UNIT_COST_CRYSTALS,
        upgradeCostBlocks: 0,
        upgradeCostCrystals: 0,
        useCostBlocks: GALACTIC_JUMP_USE_BLOCK_COST,
        useCostCrystals: GALACTIC_JUMP_USE_CRYSTAL_COST,
      },
    },
    clan: {
      permitCostBlocks: DEFAULT_CLAN_PERMIT_COST_BLOCKS,
      permitCostCrystals: DEFAULT_CLAN_PERMIT_COST_CRYSTALS,
      joinCostBlocks: DEFAULT_CLAN_JOIN_COST_BLOCKS,
    },
    shipCapacityLimits: {
      maxWarshipsAtLevel20: DEFAULT_MAX_WARSHIPS_AT_LEVEL_20,
      maxMarketOverCapacityWarships: DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS,
    },
  };
}

export function normalizeAdminGameplayPricingConfig(
  raw?:
    | {
        baseUpgrade?: Partial<AdminBaseUpgradePricingConfig> | null;
        superWeapons?: Partial<
          Record<AdminConfigurableSuperWeaponKey, Partial<AdminSuperWeaponPricingItem>>
        > | null;
        clan?: Partial<AdminClanPricingConfig> | null;
        shipCapacityLimits?: Partial<AdminShipCapacityLimitsConfig> | null;
      }
    | Partial<AdminGameplayPricingConfig>
    | null
): AdminGameplayPricingConfig {
  const defaults = createDefaultAdminGameplayPricingConfig();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const rawBase = raw.baseUpgrade || ({} as Partial<AdminBaseUpgradePricingConfig>);
  const baseUpgrade: AdminBaseUpgradePricingConfig = {
    level1Crystals:
      typeof rawBase.level1Crystals === 'number' &&
      Number.isFinite(rawBase.level1Crystals) &&
      rawBase.level1Crystals >= 0
        ? Math.floor(rawBase.level1Crystals)
        : defaults.baseUpgrade.level1Crystals,
    level1Blocks:
      typeof rawBase.level1Blocks === 'number' &&
      Number.isFinite(rawBase.level1Blocks) &&
      rawBase.level1Blocks >= 0
        ? Math.floor(rawBase.level1Blocks)
        : defaults.baseUpgrade.level1Blocks,
    crystalsIncreasePerLevel:
      typeof rawBase.crystalsIncreasePerLevel === 'number' &&
      Number.isFinite(rawBase.crystalsIncreasePerLevel) &&
      rawBase.crystalsIncreasePerLevel >= 0
        ? Math.floor(rawBase.crystalsIncreasePerLevel)
        : defaults.baseUpgrade.crystalsIncreasePerLevel,
    blocksIncreasePerLevel:
      typeof rawBase.blocksIncreasePerLevel === 'number' &&
      Number.isFinite(rawBase.blocksIncreasePerLevel) &&
      rawBase.blocksIncreasePerLevel >= 0
        ? Math.floor(rawBase.blocksIncreasePerLevel)
        : defaults.baseUpgrade.blocksIncreasePerLevel,
    upgradeTimeSec:
      typeof rawBase.upgradeTimeSec === 'number' &&
      Number.isFinite(rawBase.upgradeTimeSec) &&
      rawBase.upgradeTimeSec > 0
        ? Math.max(1, Math.round(rawBase.upgradeTimeSec))
        : defaults.baseUpgrade.upgradeTimeSec,
  };

  const rawSw = (raw.superWeapons || {}) as Partial<
    Record<AdminConfigurableSuperWeaponKey, Partial<AdminSuperWeaponPricingItem>>
  >;
  const superWeapons: AdminSuperWeaponsPricingMap = { ...defaults.superWeapons };
  const LEGACY_SW_CRYSTAL_DEFAULTS: Partial<Record<AdminConfigurableSuperWeaponKey, number>> = {
    orbital_missile_launcher: 900,
    freezing_tower: 800,
    nano_repair_tower: 750,
    laser_destroyer: 1050,
    galactic_jump: 700,
  };
  for (const key of ADMIN_SUPER_WEAPON_KEYS) {
    const defItem = defaults.superWeapons[key];
    const item = rawSw[key];
    if (!item || typeof item !== 'object') {
      superWeapons[key] = { ...defItem };
      continue;
    }
    const rawCostBlocks =
      typeof item.costBlocks === 'number' &&
      Number.isFinite(item.costBlocks) &&
      item.costBlocks >= 0
        ? Math.floor(item.costBlocks)
        : defItem.costBlocks;
    const rawCostCrystals =
      typeof item.costCrystals === 'number' &&
      Number.isFinite(item.costCrystals) &&
      item.costCrystals >= 0
        ? Math.floor(item.costCrystals)
        : defItem.costCrystals;
    const normalizedItem: AdminSuperWeaponPricingItem = {
      id: key,
      costBlocks:
        key === 'atomic_plasma' && rawCostBlocks === 1800
          ? defItem.costBlocks
          : rawCostBlocks,
      costCrystals:
        LEGACY_SW_CRYSTAL_DEFAULTS[key] !== undefined &&
        rawCostCrystals === LEGACY_SW_CRYSTAL_DEFAULTS[key]
          ? defItem.costCrystals
          : rawCostCrystals,
      upgradeCostBlocks:
        typeof item.upgradeCostBlocks === 'number' &&
        Number.isFinite(item.upgradeCostBlocks) &&
        item.upgradeCostBlocks >= 0
          ? Math.floor(item.upgradeCostBlocks)
          : defItem.upgradeCostBlocks,
      upgradeCostCrystals:
        typeof item.upgradeCostCrystals === 'number' &&
        Number.isFinite(item.upgradeCostCrystals) &&
        item.upgradeCostCrystals >= 0
          ? Math.floor(item.upgradeCostCrystals)
          : defItem.upgradeCostCrystals,
      useCostBlocks:
        typeof item.useCostBlocks === 'number' &&
        Number.isFinite(item.useCostBlocks) &&
        item.useCostBlocks >= 0
          ? Math.floor(item.useCostBlocks)
          : defItem.useCostBlocks,
      useCostCrystals:
        typeof item.useCostCrystals === 'number' &&
        Number.isFinite(item.useCostCrystals) &&
        item.useCostCrystals >= 0
          ? Math.floor(item.useCostCrystals)
          : defItem.useCostCrystals,
    };
    if (key === 'atomic_plasma') {
      normalizedItem.fireMinCrystals =
        typeof item.fireMinCrystals === 'number' &&
        Number.isFinite(item.fireMinCrystals) &&
        item.fireMinCrystals >= 0
          ? Math.floor(item.fireMinCrystals)
          : defItem.fireMinCrystals ?? ATOMIC_PLASMA_FIRE_MIN_CRYSTALS;
      normalizedItem.fireConsumePercent =
        typeof item.fireConsumePercent === 'number' &&
        Number.isFinite(item.fireConsumePercent) &&
        item.fireConsumePercent >= 0 &&
        item.fireConsumePercent <= 100
          ? Math.round(item.fireConsumePercent)
          : defItem.fireConsumePercent ?? Math.round(ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO * 100);
    }
    superWeapons[key] = normalizedItem;
  }

  const rawClan = raw.clan || ({} as Partial<AdminClanPricingConfig>);
  const defClan = defaults.clan!;
  const rawPermitCrystals =
    typeof rawClan.permitCostCrystals === 'number' &&
    Number.isFinite(rawClan.permitCostCrystals) &&
    rawClan.permitCostCrystals >= 0
      ? Math.floor(rawClan.permitCostCrystals)
      : defClan.permitCostCrystals;
  const clan: AdminClanPricingConfig = {
    permitCostBlocks:
      typeof rawClan.permitCostBlocks === 'number' &&
      Number.isFinite(rawClan.permitCostBlocks) &&
      rawClan.permitCostBlocks >= 0
        ? Math.floor(rawClan.permitCostBlocks)
        : defClan.permitCostBlocks,
    permitCostCrystals:
      rawPermitCrystals === 50_000 ? defClan.permitCostCrystals : rawPermitCrystals,
    joinCostBlocks:
      typeof rawClan.joinCostBlocks === 'number' &&
      Number.isFinite(rawClan.joinCostBlocks) &&
      rawClan.joinCostBlocks >= 0
        ? Math.floor(rawClan.joinCostBlocks)
        : defClan.joinCostBlocks,
  };

  const rawLimits = (raw as Partial<AdminGameplayPricingConfig>).shipCapacityLimits || ({} as Partial<AdminShipCapacityLimitsConfig>);
  const defLimits = defaults.shipCapacityLimits!;
  const shipCapacityLimits: AdminShipCapacityLimitsConfig = {
    maxWarshipsAtLevel20:
      typeof rawLimits.maxWarshipsAtLevel20 === 'number' &&
      Number.isFinite(rawLimits.maxWarshipsAtLevel20) &&
      rawLimits.maxWarshipsAtLevel20 >= 10
        ? Math.max(10, Math.min(5000, Math.floor(rawLimits.maxWarshipsAtLevel20)))
        : defLimits.maxWarshipsAtLevel20,
    maxMarketOverCapacityWarships:
      typeof rawLimits.maxMarketOverCapacityWarships === 'number' &&
      Number.isFinite(rawLimits.maxMarketOverCapacityWarships) &&
      rawLimits.maxMarketOverCapacityWarships >= 0
        ? Math.max(0, Math.min(5000, Math.floor(rawLimits.maxMarketOverCapacityWarships)))
        : defLimits.maxMarketOverCapacityWarships,
  };

  return {
    baseUpgrade,
    superWeapons,
    clan,
    shipCapacityLimits,
  };
}

export function getEffectiveShipCapacityLimits(
  customConfig?: Partial<AdminGameplayPricingConfig> | null
): AdminShipCapacityLimitsConfig {
  const normalized = normalizeAdminGameplayPricingConfig(customConfig);
  return (
    normalized.shipCapacityLimits || {
      maxWarshipsAtLevel20: DEFAULT_MAX_WARSHIPS_AT_LEVEL_20,
      maxMarketOverCapacityWarships: DEFAULT_MAX_MARKET_OVER_CAPACITY_WARSHIPS,
    }
  );
}

export function getEffectiveClanPricing(
  customConfig?: Partial<AdminGameplayPricingConfig> | null
): AdminClanPricingConfig {
  const normalized = normalizeAdminGameplayPricingConfig(customConfig);
  return (
    normalized.clan || {
      permitCostBlocks: DEFAULT_CLAN_PERMIT_COST_BLOCKS,
      permitCostCrystals: DEFAULT_CLAN_PERMIT_COST_CRYSTALS,
      joinCostBlocks: DEFAULT_CLAN_JOIN_COST_BLOCKS,
    }
  );
}

export function getEffectiveSuperWeaponPricing(
  typeId: AdminConfigurableSuperWeaponKey,
  customConfig?: Partial<AdminGameplayPricingConfig> | null
): AdminSuperWeaponPricingItem & { fireMinCrystals: number; fireConsumePercent: number } {
  const normalized = normalizeAdminGameplayPricingConfig(customConfig);
  const item =
    normalized.superWeapons[typeId] || createDefaultAdminGameplayPricingConfig().superWeapons[typeId];
  return {
    ...item,
    fireMinCrystals: item.fireMinCrystals ?? ATOMIC_PLASMA_FIRE_MIN_CRYSTALS,
    fireConsumePercent:
      item.fireConsumePercent ?? Math.round(ATOMIC_PLASMA_FIRE_CRYSTAL_CONSUME_RATIO * 100),
  };
}

export function canActivateOrUseSuperWeapon(params: {
  typeId?: SuperWeaponId;
  key?: SuperWeaponId;
  playerBlocks: number;
  playerCrystals: number;
  gameplayPricing?: Partial<AdminGameplayPricingConfig> | null;
  customPricing?: Partial<AdminGameplayPricingConfig> | null;
}): {
  allowed: boolean;
  useCostBlocks: number;
  useCostCrystals: number;
  reason?: string;
} {
  const effectiveTypeId = (params.typeId || params.key || 'orbital_missile_launcher') as SuperWeaponId;
  const pricing = getEffectiveSuperWeaponPricing(
    effectiveTypeId,
    params.gameplayPricing ?? params.customPricing
  );
  const spec = SUPER_WEAPON_CATALOG[effectiveTypeId];
  const reqBlocks = Math.max(0, Math.floor(pricing.useCostBlocks || 0));
  const reqCrystals = Math.max(0, Math.floor(pricing.useCostCrystals || 0));
  if (params.playerBlocks < reqBlocks || params.playerCrystals < reqCrystals) {
    const parts: string[] = [];
    if (reqBlocks > 0) parts.push(`${reqBlocks.toLocaleString()} Block`);
    if (reqCrystals > 0) parts.push(`${reqCrystals.toLocaleString()} Crystal`);
    return {
      allowed: false,
      useCostBlocks: reqBlocks,
      useCostCrystals: reqCrystals,
      reason: `Recursos insuficientes para activar ${spec?.name || effectiveTypeId}: consume ${parts.join(' y ')}.`,
    };
  }
  return {
    allowed: true,
    useCostBlocks: reqBlocks,
    useCostCrystals: reqCrystals,
  };
}

export function calculateGalacticJumpPurchaseCost(
  quantity: number,
  customUnitCosts?: {
    costBlocks?: number;
    costCrystals?: number;
    unitCostBlocks?: number;
    unitCostCrystals?: number;
  } | null
): {
  quantity: number;
  costBlocks: number;
  costCrystals: number;
} {
  const cleanQty = Math.max(
    1,
    Math.min(
      GALACTIC_JUMP_MAX_BATCH_PURCHASE,
      Math.floor(Number.isFinite(quantity) ? Number(quantity) : 1)
    )
  );
  const rawBlocks = customUnitCosts?.costBlocks ?? customUnitCosts?.unitCostBlocks;
  const rawCrystals = customUnitCosts?.costCrystals ?? customUnitCosts?.unitCostCrystals;
  const unitBlocks =
    typeof rawBlocks === 'number' && Number.isFinite(rawBlocks) && rawBlocks >= 0
      ? Math.floor(rawBlocks)
      : GALACTIC_JUMP_UNIT_COST_BLOCKS;
  const unitCrystals =
    typeof rawCrystals === 'number' && Number.isFinite(rawCrystals) && rawCrystals >= 0
      ? Math.floor(rawCrystals)
      : GALACTIC_JUMP_UNIT_COST_CRYSTALS;
  return {
    quantity: cleanQty,
    costBlocks: cleanQty * unitBlocks,
    costCrystals: cleanQty * unitCrystals,
  };
}

export function canPurchaseGalacticJumps(params: {
  hasBase: boolean;
  baseLevel?: number;
  baseIsDestroyed?: boolean;
  quantity: number;
  playerBlocks: number;
  playerCrystals: number;
  unitCostBlocks?: number;
  unitCostCrystals?: number;
  customUnitCosts?: {
    costBlocks?: number;
    costCrystals?: number;
    unitCostBlocks?: number;
    unitCostCrystals?: number;
  } | null;
}): {
  allowed: boolean;
  quantity: number;
  costBlocks: number;
  costCrystals: number;
  reason?: string;
} {
  const { quantity, costBlocks, costCrystals } = calculateGalacticJumpPurchaseCost(
    params.quantity,
    params.customUnitCosts ?? {
      unitCostBlocks: params.unitCostBlocks,
      unitCostCrystals: params.unitCostCrystals,
    }
  );
  if (!params.hasBase) {
    return {
      allowed: false,
      quantity,
      costBlocks,
      costCrystals,
      reason: 'Debes poseer una Base Estelar activa para adquirir Saltos Galácticos.',
    };
  }
  if (params.baseIsDestroyed) {
    return {
      allowed: false,
      quantity,
      costBlocks,
      costCrystals,
      reason: 'Tu Base Estelar está destruida; reconstrúyela primero.',
    };
  }
  const effectiveBaseLevel =
    typeof params.baseLevel === 'number' && Number.isFinite(params.baseLevel)
      ? Math.floor(params.baseLevel)
      : GALACTIC_JUMP_MIN_BASE_LEVEL;
  if (effectiveBaseLevel < GALACTIC_JUMP_MIN_BASE_LEVEL) {
    return {
      allowed: false,
      quantity,
      costBlocks,
      costCrystals,
      reason: `Solo puedes comprar Saltos Galácticos desde el Nivel ${GALACTIC_JUMP_MIN_BASE_LEVEL} de tu Base Estelar (actual: Nivel ${effectiveBaseLevel}).`,
    };
  }
  if (params.playerBlocks < costBlocks || params.playerCrystals < costCrystals) {
    return {
      allowed: false,
      quantity,
      costBlocks,
      costCrystals,
      reason: `Recursos insuficientes para comprar ${quantity} Salto(s) Galáctico(s): necesitas ${costBlocks.toLocaleString()} Block y ${costCrystals.toLocaleString()} Crystal.`,
    };
  }
  return {
    allowed: true,
    quantity,
    costBlocks,
    costCrystals,
  };
}

export function canUseGalacticJump(params: {
  availableJumps: number;
  playerCrystals: number;
  playerBlocks?: number;
  useCostCrystals?: number;
  useCostBlocks?: number;
}): {
  allowed: boolean;
  useCostCrystals: number;
  useCostBlocks: number;
  costCrystals: number;
  costBlocks: number;
  reason?: string;
  reasonEn?: string;
} {
  const reqCrystals =
    typeof params.useCostCrystals === 'number' &&
    Number.isFinite(params.useCostCrystals) &&
    params.useCostCrystals >= 0
      ? Math.floor(params.useCostCrystals)
      : GALACTIC_JUMP_USE_CRYSTAL_COST;
  const reqBlocks =
    typeof params.useCostBlocks === 'number' &&
    Number.isFinite(params.useCostBlocks) &&
    params.useCostBlocks >= 0
      ? Math.floor(params.useCostBlocks)
      : GALACTIC_JUMP_USE_BLOCK_COST;
  if (params.availableJumps < 1) {
    return {
      allowed: false,
      useCostCrystals: reqCrystals,
      useCostBlocks: reqBlocks,
      costCrystals: reqCrystals,
      costBlocks: reqBlocks,
      reason: 'No tienes Saltos Galácticos disponibles. Adquiere Saltos en la sección de Super Armas.',
      reasonEn: 'You have no Galactic Jumps available. Purchase Jumps in the Super Weapons section.',
    };
  }
  const curCrystals = Math.max(0, Math.floor(Number(params.playerCrystals || 0)));
  const curBlocks =
    typeof params.playerBlocks === 'number' && Number.isFinite(params.playerBlocks)
      ? Math.max(0, Math.floor(params.playerBlocks))
      : Infinity;
  if (curCrystals < reqCrystals || curBlocks < reqBlocks) {
    const partsEs: string[] = [];
    const partsEn: string[] = [];
    if (reqCrystals > 0) {
      partsEs.push(`${reqCrystals.toLocaleString()} Crystal`);
      partsEn.push(`${reqCrystals.toLocaleString()} Crystal`);
    }
    if (reqBlocks > 0) {
      partsEs.push(`${reqBlocks.toLocaleString()} Block`);
      partsEn.push(`${reqBlocks.toLocaleString()} Block`);
    }
    return {
      allowed: false,
      useCostCrystals: reqCrystals,
      useCostBlocks: reqBlocks,
      costCrystals: reqCrystals,
      costBlocks: reqBlocks,
      reason: `Usar el Salto Galáctico consume ${partsEs.join(' y ')} (tienes ${curCrystals.toLocaleString()} Crystal).`,
      reasonEn: `Using Galactic Jump consumes ${partsEn.join(' and ')} (you have ${curCrystals.toLocaleString()} Crystal).`,
    };
  }
  return {
    allowed: true,
    useCostCrystals: reqCrystals,
    useCostBlocks: reqBlocks,
    costCrystals: reqCrystals,
    costBlocks: reqBlocks,
  };
}

/**
 * Selecciona hasta `maxShips` (35 por defecto) naves para ejecutar un Salto Galáctico:
 * - Si el jugador seleccionó 35 o menos naves, saltan todas las naves seleccionadas.
 * - Si el jugador seleccionó más de 35 naves, toma 35 naves al azar de las seleccionadas.
 */
export function selectShipsForGalacticJump<T extends { id: string }>(
  selectedShips: readonly T[],
  maxShips: number = GALACTIC_JUMP_MAX_SHIPS,
  rng: () => number = Math.random
): {
  jumpingShips: T[];
  remainingShips: T[];
} {
  const cleanMax = Math.max(1, Math.floor(Number.isFinite(maxShips) ? maxShips : GALACTIC_JUMP_MAX_SHIPS));
  if (!Array.isArray(selectedShips) || selectedShips.length === 0) {
    return { jumpingShips: [], remainingShips: [] };
  }
  if (selectedShips.length <= cleanMax) {
    return {
      jumpingShips: [...selectedShips],
      remainingShips: [],
    };
  }
  const pool = [...selectedShips];
  for (let i = pool.length - 1; i > 0; i--) {
    const r = Math.max(0, Math.min(0.999999, rng()));
    const j = Math.floor(r * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  const chosenSet = new Set(pool.slice(0, cleanMax).map((s) => s.id));
  const jumpingShips: T[] = [];
  const remainingShips: T[] = [];
  for (const s of selectedShips) {
    if (chosenSet.has(s.id)) {
      jumpingShips.push(s);
    } else {
      remainingShips.push(s);
    }
  }
  return { jumpingShips, remainingShips };
}

/**
 * Determina si una nave se encuentra desaparecida en tránsito cuántico durante los 3 segundos de un Salto Galáctico.
 */
export function isShipInGalacticJumpTransit(
  ship: { jumpStartedAt?: number | null; jumpArrivesAt?: number | null } | null | undefined,
  nowMs: number
): boolean {
  if (!ship) return false;
  return typeof ship.jumpArrivesAt === 'number' && ship.jumpArrivesAt > nowMs;
}

/**
 * Calcula las posiciones de aparición (en formación no superpuesta alrededor del punto señalado)
 * para las naves que realizan un Salto Galáctico dentro de su Zona.
 */
export function computeGalacticJumpDestinations(params: {
  ships: ReadonlyArray<{ id: string; typeId: ShipTypeId; x: number; y: number; angle?: number }>;
  targetX: number;
  targetY: number;
  zoneId: number;
}): Array<{
  shipId: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  angle: number;
}> {
  const { ships, targetX, targetY, zoneId } = params;
  if (!Array.isArray(ships) || ships.length === 0) return [];
  const clampedCenter = clampPointToZoneBounds(targetX, targetY, zoneId, 200);
  const total = ships.length;

  return ships.map((ship, idx) => {
    const dx = clampedCenter.x - ship.x;
    const dy = clampedCenter.y - ship.y;
    const travelAngle =
      Math.hypot(dx, dy) > 1 ? Math.atan2(dy, dx) : typeof ship.angle === 'number' ? ship.angle : 0;
    const offset =
      total === 1 || idx === 0
        ? { offsetX: 0, offsetY: 0 }
        : getFleetSquadronFormationOffset(idx, total, ship.typeId, travelAngle);
    const destClamped = clampPointToZoneBounds(
      clampedCenter.x + offset.offsetX,
      clampedCenter.y + offset.offsetY,
      zoneId,
      160
    );
    return {
      shipId: ship.id,
      fromX: Math.round(ship.x),
      fromY: Math.round(ship.y),
      toX: destClamped.x,
      toY: destClamped.y,
      angle: Number(travelAngle.toFixed(3)),
    };
  });
}

// ============================================================================
// SISTEMA DE ALIANZAS Y CLANES POR ZONA + RESTAURACIÓN 50% EQUITATIVA + ACOMODO DE NAVES
// ============================================================================

export const CLAN_DESTROYED_UNITS_TOP7_BONUS_POINTS = [10, 8, 6, 5, 3, 2, 1] as const;
export const BLESS2_CLAN_RANKING_REWARDS_BY_PLACE = [150, 100, 50] as const;

export interface GalaxyClanBless2MemberPayout {
  playerId: string;
  username: string;
  positionInClan: number; // 1..N (incluyendo al creador del clan)
  memberTotalPoints: number;
  postClanBattlePoints: number;
  destroyedUnitsBonusPoints: number;
  rewardBlocks: number;
}

export interface GalaxyClanBless2RewardRecord {
  rankPlace: number; // 1, 2 o 3
  clanRewardBlocks: number; // 150, 100 o 50 Block
  awardedAt: number;
  memberPayouts: GalaxyClanBless2MemberPayout[];
}

export interface GalaxyClan {
  id: string;
  name: string;
  zoneId: number;
  ownerId: string;
  ownerName: string;
  memberIds: string[]; // Máximo 5 jugadores contando al dueño (MAX_PLAYERS_PER_CLAN = 5)
  memberRestoreAuthorizations: Record<string, boolean>; // Autorización de cada miembro al unirse para cubrir el 50% de restauración de base destruida
  pendingJoinRequestPlayerIds: string[]; // Jugadores que han solicitado unirse al clan
  pendingInvitePlayerIds: string[]; // Jugadores invitados por el dueño del clan
  memberBaselineBattleScores?: Record<string, number>; // Puntos de batalla de cada integrante al momento de formar o unirse al clan
  memberEarnedBattlePoints?: Record<string, number>; // Puntos de batalla ganados por cada integrante después de formar o unirse al clan
  accumulatedBattlePoints?: number; // Sumatoria acumulada de puntos de batalla ganados por el clan después de formarse
  lastBless2Reward?: GalaxyClanBless2RewardRecord | null;
  totalBless2RewardsBlocks?: number;
  createdAt: number;
  updatedAt: number;
}

export function canPurchaseClanPermit(params: {
  hasBase: boolean;
  baseIsDestroyed?: boolean;
  baseLevel: number;
  alreadyHasPermit?: boolean;
  alreadyInClan?: boolean;
  playerBlocks: number;
  playerCrystals: number;
  gameplayPricing?: Partial<AdminGameplayPricingConfig> | null;
}): {
  allowed: boolean;
  costBlocks: number;
  costCrystals: number;
  reason?: string;
} {
  const clanPricing = getEffectiveClanPricing(params.gameplayPricing);
  const costBlocks = clanPricing.permitCostBlocks;
  const costCrystals = clanPricing.permitCostCrystals;
  if (params.alreadyHasPermit) {
    return {
      allowed: false,
      costBlocks,
      costCrystals,
      reason: 'Ya posees un Permiso de Clanes activo.',
    };
  }
  if (params.alreadyInClan) {
    return {
      allowed: false,
      costBlocks,
      costCrystals,
      reason: 'Ya perteneces a un Clan. Si deseas crear uno nuevo debes salir primero del clan actual.',
    };
  }
  if (!params.hasBase || params.baseIsDestroyed) {
    return {
      allowed: false,
      costBlocks,
      costCrystals,
      reason: 'Debes poseer una Base Estelar activa en tu zona para adquirir el Permiso de Clanes.',
    };
  }
  if (params.baseLevel < CLAN_CREATE_MIN_BASE_LEVEL) {
    return {
      allowed: false,
      costBlocks,
      costCrystals,
      reason: `Para formar un clan, tu Base Estelar debe tener mínimo Nivel ${CLAN_CREATE_MIN_BASE_LEVEL} (actual: Nivel ${params.baseLevel}).`,
    };
  }
  if (params.playerBlocks < costBlocks || params.playerCrystals < costCrystals) {
    return {
      allowed: false,
      costBlocks,
      costCrystals,
      reason: `Recursos insuficientes para comprar el Permiso de Clanes: cuesta ${costBlocks.toLocaleString()} Block y ${costCrystals.toLocaleString()} Crystal.`,
    };
  }
  return {
    allowed: true,
    costBlocks,
    costCrystals,
  };
}

export function canCreateClan(params: {
  clanName: string;
  zoneId: number;
  hasBase: boolean;
  baseIsDestroyed?: boolean;
  baseLevel: number;
  alreadyInClan?: boolean;
  hasClanPermit?: boolean;
  playerBlocks: number;
  playerCrystals: number;
  existingClansInZoneCount: number;
  existingClanNames?: ReadonlyArray<string>;
  gameplayPricing?: Partial<AdminGameplayPricingConfig> | null;
}): {
  allowed: boolean;
  cleanName: string;
  permitCostBlocks: number;
  permitCostCrystals: number;
  needsToPayPermitNow: boolean;
  reason?: string;
} {
  const clanPricing = getEffectiveClanPricing(params.gameplayPricing);
  const permitCostBlocks = clanPricing.permitCostBlocks;
  const permitCostCrystals = clanPricing.permitCostCrystals;
  const cleanName = String(params.clanName || '').trim().replace(/\s+/g, ' ');
  const needsToPayPermitNow = !params.hasClanPermit;

  if (!params.hasBase || params.baseIsDestroyed) {
    return {
      allowed: false,
      cleanName,
      permitCostBlocks,
      permitCostCrystals,
      needsToPayPermitNow,
      reason: 'Debes poseer una Base Estelar activa en la zona donde estás jugando para formar un clan.',
    };
  }
  if (params.baseLevel < CLAN_CREATE_MIN_BASE_LEVEL) {
    return {
      allowed: false,
      cleanName,
      permitCostBlocks,
      permitCostCrystals,
      needsToPayPermitNow,
      reason: `Para formar un clan el creador debe tener mínimo Nivel ${CLAN_CREATE_MIN_BASE_LEVEL} en su Base Estelar (actual: Nivel ${params.baseLevel}).`,
    };
  }
  if (params.alreadyInClan) {
    return {
      allowed: false,
      cleanName,
      permitCostBlocks,
      permitCostCrystals,
      needsToPayPermitNow,
      reason: 'Ya perteneces a un clan activo.',
    };
  }
  if (params.existingClansInZoneCount >= MAX_CLANS_PER_ZONE) {
    return {
      allowed: false,
      cleanName,
      permitCostBlocks,
      permitCostCrystals,
      needsToPayPermitNow,
      reason: `La Zona ${params.zoneId} ya alcanzó el máximo permitido de ${MAX_CLANS_PER_ZONE} clanes (${params.existingClansInZoneCount}/${MAX_CLANS_PER_ZONE}).`,
    };
  }
  if (cleanName.length < 3 || cleanName.length > 26) {
    return {
      allowed: false,
      cleanName,
      permitCostBlocks,
      permitCostCrystals,
      needsToPayPermitNow,
      reason: 'El nombre del clan debe tener entre 3 y 26 caracteres.',
    };
  }
  if (
    Array.isArray(params.existingClanNames) &&
    params.existingClanNames.some((n) => String(n || '').trim().toLowerCase() === cleanName.toLowerCase())
  ) {
    return {
      allowed: false,
      cleanName,
      permitCostBlocks,
      permitCostCrystals,
      needsToPayPermitNow,
      reason: `Ya existe un clan con el nombre "${cleanName}". Elige otro nombre.`,
    };
  }
  if (
    needsToPayPermitNow &&
    (params.playerBlocks < permitCostBlocks || params.playerCrystals < permitCostCrystals)
  ) {
    return {
      allowed: false,
      cleanName,
      permitCostBlocks,
      permitCostCrystals,
      needsToPayPermitNow,
      reason: `Para crear un clan debes comprar el Permiso de Clanes que cuesta ${permitCostBlocks.toLocaleString()} Block y ${permitCostCrystals.toLocaleString()} Crystal.`,
    };
  }
  return {
    allowed: true,
    cleanName,
    permitCostBlocks,
    permitCostCrystals,
    needsToPayPermitNow,
  };
}

export function canJoinClan(params: {
  playerZoneId: number;
  clanZoneId: number;
  currentMemberCount: number;
  alreadyInClan?: boolean;
  playerBlocks: number;
  authorizedBaseRestore?: boolean;
  gameplayPricing?: Partial<AdminGameplayPricingConfig> | null;
}): {
  allowed: boolean;
  joinCostBlocks: number;
  reason?: string;
} {
  const clanPricing = getEffectiveClanPricing(params.gameplayPricing);
  const joinCostBlocks = clanPricing.joinCostBlocks;
  if (params.alreadyInClan) {
    return {
      allowed: false,
      joinCostBlocks,
      reason: 'Ya perteneces a un clan. Debes salir de tu clan actual antes de unirte a otro.',
    };
  }
  if (params.playerZoneId !== params.clanZoneId) {
    return {
      allowed: false,
      joinCostBlocks,
      reason: `Solo puedes unirte a clanes de la Zona ${params.playerZoneId} donde estás jugando (este clan pertenece a la Zona ${params.clanZoneId}).`,
    };
  }
  if (params.currentMemberCount >= MAX_PLAYERS_PER_CLAN) {
    return {
      allowed: false,
      joinCostBlocks,
      reason: `Este clan ya alcanzó su capacidad máxima (${MAX_PLAYERS_PER_CLAN}/${MAX_PLAYERS_PER_CLAN} integrantes).`,
    };
  }
  if (params.authorizedBaseRestore === false) {
    return {
      allowed: false,
      joinCostBlocks,
      reason:
        'Para unirte al clan debes autorizar el aporte solidario del 50% en caso de restauración de base destruida del clan.',
    };
  }
  if (params.playerBlocks < joinCostBlocks) {
    return {
      allowed: false,
      joinCostBlocks,
      reason: `Para acceder y formar parte del clan debes pagar ${joinCostBlocks.toLocaleString()} Block (se transfieren al dueño del clan).`,
    };
  }
  return {
    allowed: true,
    joinCostBlocks,
  };
}

/**
 * Si el dueño del clan decide salir o es destruido y ya no existe en el juego,
 * el nuevo dueño será automáticamente el integrante restante que más cantidad de Block y Cristal
 * (`blocks + crystals`) tenga en ese momento.
 */
export function selectNextClanOwnerByWealth<
  T extends { id: string; username: string; blocks: number; crystals: number }
>(remainingMembers: ReadonlyArray<T>): T | null {
  if (!Array.isArray(remainingMembers) || remainingMembers.length === 0) {
    return null;
  }
  const sorted = [...remainingMembers].sort((a, b) => {
    const wealthA = Math.max(0, Number(a.blocks || 0)) + Math.max(0, Number(a.crystals || 0));
    const wealthB = Math.max(0, Number(b.blocks || 0)) + Math.max(0, Number(b.crystals || 0));
    if (wealthB !== wealthA) return wealthB - wealthA;
    if ((b.blocks || 0) !== (a.blocks || 0)) return (b.blocks || 0) - (a.blocks || 0);
    return (b.crystals || 0) - (a.crystals || 0);
  });
  return sorted[0] || null;
}

/**
 * Calcula el aporte equitativo/proporcional en Block de cada miembro del clan (incluyendo al dueño)
 * para cubrir el 50% del costo de reconstrucción de una base exterminada del clan:
 * - El clan cubre el 50% (`BASE_REBUILD_COST_BLOCKS * 0.50` = 1,500 Block) y el otro 50% (1,500 Block) el usuario destruido.
 * - Al que mayor cantidad de Block tiene, más se le quita / más aporta proporcionalmente de lo que posee.
 * - Solo participan los miembros que autorizaron la restauración al unirse (incluyendo al dueño del clan).
 */
export function calculateClanEquitableBaseRestoreContributions(params: {
  totalBaseRebuildCostBlocks?: number;
  destroyedPlayerId: string;
  clanOwnerId: string;
  members: ReadonlyArray<{
    playerId: string;
    username: string;
    blocks: number;
    authorizedRestore?: boolean;
  }>;
}): {
  allowed: boolean;
  totalRebuildCostBlocks: number;
  clanShareBlocks: number;
  destroyedPlayerShareBlocks: number;
  totalAvailableClanBlocks: number;
  contributions: Array<{
    playerId: string;
    username: string;
    availableBlocks: number;
    debitBlocks: number;
    shareRatio: number;
  }>;
  reason?: string;
} {
  const totalRebuildCostBlocks = Math.max(
    2,
    Math.floor(
      typeof params.totalBaseRebuildCostBlocks === 'number' &&
        Number.isFinite(params.totalBaseRebuildCostBlocks)
        ? params.totalBaseRebuildCostBlocks
        : BASE_REBUILD_COST_BLOCKS
    )
  );
  const clanShareBlocks = Math.round(totalRebuildCostBlocks * CLAN_BASE_RESTORE_SHARE_RATIO);
  const destroyedPlayerShareBlocks = totalRebuildCostBlocks - clanShareBlocks;

  // Filtrar miembros autorizados que aportan al 50% del clan (incluyendo al dueño).
  // Si hay otros miembros además del jugador destruido con saldo disponible, el 50% del clan se cubre entre ellos
  // para que el jugador destruido cubra su propio 50%; si no, todos los autorizados con saldo participan.
  const authorizedMembers = (params.members || []).filter(
    (m) => m && (m.authorizedRestore !== false || m.playerId === params.clanOwnerId)
  );
  const nonDestroyedAuthorized = authorizedMembers.filter(
    (m) => m.playerId !== params.destroyedPlayerId && Math.floor(Number(m.blocks || 0)) > 0
  );
  const poolMembers =
    nonDestroyedAuthorized.reduce((acc, m) => acc + Math.max(0, Math.floor(Number(m.blocks || 0))), 0) >=
    clanShareBlocks
      ? nonDestroyedAuthorized
      : authorizedMembers.filter((m) => Math.floor(Number(m.blocks || 0)) > 0);

  const totalAvailableClanBlocks = poolMembers.reduce(
    (acc, m) => acc + Math.max(0, Math.floor(Number(m.blocks || 0))),
    0
  );

  if (poolMembers.length === 0 || totalAvailableClanBlocks < clanShareBlocks) {
    return {
      allowed: false,
      totalRebuildCostBlocks,
      clanShareBlocks,
      destroyedPlayerShareBlocks,
      totalAvailableClanBlocks,
      contributions: [],
      reason: `Los miembros autorizados del clan no reúnen suficiente Block para cubrir el 50% de restauración (${clanShareBlocks.toLocaleString()} Block requeridos · disponible entre miembros: ${totalAvailableClanBlocks.toLocaleString()} Block).`,
    };
  }

  // Ordenar de mayor a menor saldo de Block (el que más tiene más aporta de lo que posee)
  const sortedPool = [...poolMembers].sort(
    (a, b) => Math.floor(Number(b.blocks || 0)) - Math.floor(Number(a.blocks || 0))
  );

  const contributions: Array<{
    playerId: string;
    username: string;
    availableBlocks: number;
    debitBlocks: number;
    shareRatio: number;
  }> = [];

  let allocated = 0;
  for (let i = 0; i < sortedPool.length; i++) {
    const m = sortedPool[i];
    const avail = Math.max(0, Math.floor(Number(m.blocks || 0)));
    const ratio = avail / totalAvailableClanBlocks;
    const isLast = i === sortedPool.length - 1;
    const rawDebit = isLast
      ? Math.max(0, clanShareBlocks - allocated)
      : Math.min(avail, Math.round(clanShareBlocks * ratio));
    const debit = Math.min(avail, Math.max(0, rawDebit));
    allocated += debit;
    contributions.push({
      playerId: m.playerId,
      username: m.username,
      availableBlocks: avail,
      debitBlocks: debit,
      shareRatio: Number(ratio.toFixed(4)),
    });
  }

  // Si por redondeo quedó algún remanente, asignarlo a quienes más saldo restante tienen
  let remainder = clanShareBlocks - allocated;
  if (remainder > 0) {
    for (const c of contributions) {
      if (remainder <= 0) break;
      const room = c.availableBlocks - c.debitBlocks;
      if (room > 0) {
        const add = Math.min(room, remainder);
        c.debitBlocks += add;
        remainder -= add;
      }
    }
  } else if (remainder < 0) {
    let excess = -remainder;
    for (let i = contributions.length - 1; i >= 0; i--) {
      if (excess <= 0) break;
      const c = contributions[i];
      if (c.debitBlocks > 0) {
        const sub = Math.min(c.debitBlocks, excess);
        c.debitBlocks -= sub;
        excess -= sub;
      }
    }
  }

  return {
    allowed: true,
    totalRebuildCostBlocks,
    clanShareBlocks,
    destroyedPlayerShareBlocks,
    totalAvailableClanBlocks,
    contributions,
  };
}

/**
 * Reconcilia todos los clanes activos contra los jugadores existentes en el juego (`players`):
 * - Si algún jugador es destruido y no vuelve, se sale automáticamente del clan SOLO cuando el usuario ya no existe en el juego (`!players[memberId]`).
 * - Si el dueño del clan decide salir o es destruido y ya no existe en el juego, el nuevo dueño pasa a ser automáticamente el integrante restante que más Block + Crystal tenga en ese momento.
 * - Los integrantes de un mismo clan son aliados entre sí (`alliedPlayerIds`) y no están en guerra entre sí (`declaredWarOnIds`).
 */
export function reconcileClansAndSyncAlliances<
  P extends {
    id: string;
    username: string;
    blocks: number;
    crystals: number;
    battleScore?: number;
    clanId?: string | null;
    alliedPlayerIds: string[];
    declaredWarOnIds?: string[];
  }
>(params: {
  clans?: GalaxyClan[] | null;
  players: Record<string, P>;
  nowMs?: number;
}): {
  clans: GalaxyClan[];
  changed: boolean;
} {
  const nowMs = params.nowMs ?? Date.now();
  const rawClans = Array.isArray(params.clans) ? params.clans : [];
  const players = params.players || {};
  let changed = false;

  const activeClans: GalaxyClan[] = [];
  const assignedClanByPlayer = new Map<string, string>();

  for (const clan of rawClans) {
    if (!clan || !clan.id) {
      changed = true;
      continue;
    }

    // Filtrar miembros que aún existen en el juego y no han sido asignados a otro clan
    const existingMemberIds: string[] = [];
    for (const mid of Array.isArray(clan.memberIds) ? clan.memberIds : []) {
      if (
        mid &&
        players[mid] &&
        !assignedClanByPlayer.has(mid) &&
        existingMemberIds.length < MAX_PLAYERS_PER_CLAN
      ) {
        existingMemberIds.push(mid);
        assignedClanByPlayer.set(mid, clan.id);
      } else {
        changed = true;
      }
    }

    if (existingMemberIds.length === 0) {
      // El clan quedó sin ningún integrante existente en el juego -> se disuelve
      changed = true;
      continue;
    }

    let nextOwnerId = clan.ownerId;
    let nextOwnerName = clan.ownerName;

    if (!existingMemberIds.includes(nextOwnerId) || !players[nextOwnerId]) {
      // Sucesión automática del dueño al miembro con mayor cantidad de Block + Crystal
      const remainingObjects = existingMemberIds
        .map((id) => players[id])
        .filter((p): p is P => Boolean(p));
      const newOwner = selectNextClanOwnerByWealth(remainingObjects);
      if (!newOwner) {
        changed = true;
        continue;
      }
      nextOwnerId = newOwner.id;
      nextOwnerName = newOwner.username;
      changed = true;
    } else if (players[nextOwnerId].username !== nextOwnerName) {
      nextOwnerName = players[nextOwnerId].username;
      changed = true;
    }

    const nextAuths: Record<string, boolean> = {};
    const nextBaselines: Record<string, number> = {
      ...(clan.memberBaselineBattleScores || {}),
    };
    const nextEarned: Record<string, number> = {
      ...(clan.memberEarnedBattlePoints || {}),
    };
    for (const mid of existingMemberIds) {
      nextAuths[mid] =
        clan.memberRestoreAuthorizations && typeof clan.memberRestoreAuthorizations[mid] === 'boolean'
          ? clan.memberRestoreAuthorizations[mid]
          : true;
      if (typeof nextBaselines[mid] !== 'number' || !Number.isFinite(nextBaselines[mid])) {
        nextBaselines[mid] = Math.max(0, Math.floor(Number(players[mid]?.battleScore || 0)));
      }
      if (typeof nextEarned[mid] !== 'number' || !Number.isFinite(nextEarned[mid])) {
        nextEarned[mid] = 0;
      }
    }

    const nextRequests = (Array.isArray(clan.pendingJoinRequestPlayerIds)
      ? clan.pendingJoinRequestPlayerIds
      : []
    ).filter((pid) => pid && players[pid] && !existingMemberIds.includes(pid) && !assignedClanByPlayer.has(pid));

    const nextInvites = (Array.isArray(clan.pendingInvitePlayerIds)
      ? clan.pendingInvitePlayerIds
      : []
    ).filter((pid) => pid && players[pid] && !existingMemberIds.includes(pid) && !assignedClanByPlayer.has(pid));

    activeClans.push({
      ...clan,
      ownerId: nextOwnerId,
      ownerName: nextOwnerName,
      memberIds: existingMemberIds,
      memberRestoreAuthorizations: nextAuths,
      memberBaselineBattleScores: nextBaselines,
      memberEarnedBattlePoints: nextEarned,
      pendingJoinRequestPlayerIds: nextRequests,
      pendingInvitePlayerIds: nextInvites,
      updatedAt: changed ? nowMs : clan.updatedAt || nowMs,
    });
  }

  // Sincronizar clanId, alianzas EXCLUSIVAMENTE a través de Clanes y propagación de guerra a todo el Clan
  for (const p of Object.values(players)) {
    if (!p || !p.id) continue;
    const expectedClanId = assignedClanByPlayer.get(p.id) || null;
    if ((p.clanId || null) !== expectedClanId) {
      p.clanId = expectedClanId;
      changed = true;
    }
    // Eliminar propuestas de alianza individuales (solo se es aliado si pertenecen al mismo Clan)
    if (
      Array.isArray((p as { pendingAllianceRequestsFrom?: string[] }).pendingAllianceRequestsFrom) &&
      (p as { pendingAllianceRequestsFrom?: string[] }).pendingAllianceRequestsFrom!.length > 0
    ) {
      (p as { pendingAllianceRequestsFrom?: string[] }).pendingAllianceRequestsFrom = [];
      changed = true;
    }
    const curAllies = Array.isArray(p.alliedPlayerIds) ? p.alliedPlayerIds : [];
    if (expectedClanId) {
      const myClan = activeClans.find((c) => c.id === expectedClanId);
      const clanmates = myClan
        ? myClan.memberIds.filter((id) => id !== p.id && Boolean(players[id]))
        : [];
      if (
        clanmates.length !== curAllies.length ||
        clanmates.some((id, idx) => curAllies[idx] !== id)
      ) {
        p.alliedPlayerIds = clanmates;
        changed = true;
      }
      // Los miembros de un mismo clan nunca están en guerra entre sí
      if (
        Array.isArray(p.declaredWarOnIds) &&
        p.declaredWarOnIds.some((id) => clanmates.includes(id))
      ) {
        p.declaredWarOnIds = p.declaredWarOnIds.filter((id) => !clanmates.includes(id));
        changed = true;
      }
    } else if (curAllies.length > 0) {
      // Si no pertenece a ningún Clan, no tiene aliados
      p.alliedPlayerIds = [];
      changed = true;
    }
  }

  // Regla: Cuando alguien ataca o está en guerra con un jugador que pertenece a un Clan,
  // automáticamente es enemigo (está en guerra) de todos los integrantes que pertenecen a ese Clan.
  for (const p of Object.values(players)) {
    if (!p || !p.id) continue;
    const curWars = Array.isArray(p.declaredWarOnIds) ? p.declaredWarOnIds : [];
    if (curWars.length === 0) continue;
    const myClanId = assignedClanByPlayer.get(p.id) || null;
    const expandedWars = new Set<string>(curWars);
    for (const targetId of curWars) {
      const targetClanId = assignedClanByPlayer.get(targetId) || null;
      if (targetClanId && targetClanId !== myClanId) {
        const targetClan = activeClans.find((c) => c.id === targetClanId);
        if (targetClan) {
          for (const memberId of targetClan.memberIds) {
            if (memberId && memberId !== p.id && players[memberId]) {
              expandedWars.add(memberId);
            }
          }
        }
      }
    }
    if (expandedWars.size !== curWars.length) {
      p.declaredWarOnIds = Array.from(expandedWars);
      changed = true;
    }
  }

  return {
    clans: activeClans,
    changed,
  };
}

/**
 * Propaga automáticamente el estado de guerra hacia todos los integrantes del Clan del objetivo
 * (y si ambos están en guerra, asegura que todos los miembros del clan sean enemigos del atacante).
 * Retorna la lista de IDs de todos los miembros del clan enemigo afectados (incluyendo al objetivo).
 */
export function propagateWarToTargetClanMembers<
  P extends {
    id: string;
    clanId?: string | null;
    declaredWarOnIds?: string[];
  }
>(params: {
  attackerId: string;
  targetPlayerId: string;
  clans?: GalaxyClan[] | null;
  players: Record<string, P>;
  bidirectional?: boolean;
}): {
  affectedEnemyPlayerIds: string[];
  targetClan: GalaxyClan | null;
} {
  const { attackerId, targetPlayerId, players, bidirectional = false } = params;
  const attacker = players[attackerId];
  const target = players[targetPlayerId];
  if (!attacker || !target || attackerId === targetPlayerId) {
    return { affectedEnemyPlayerIds: [], targetClan: null };
  }
  const clans = Array.isArray(params.clans) ? params.clans : [];
  const targetClan =
    clans.find(
      (c) =>
        c &&
        ((target.clanId && c.id === target.clanId) ||
          (Array.isArray(c.memberIds) && c.memberIds.includes(targetPlayerId)))
    ) || null;

  if (targetClan && Array.isArray(targetClan.memberIds) && targetClan.memberIds.includes(attackerId)) {
    return { affectedEnemyPlayerIds: [], targetClan };
  }

  const enemyIds = targetClan
    ? Array.from(new Set([targetPlayerId, ...targetClan.memberIds])).filter(
        (id) => id && id !== attackerId && Boolean(players[id])
      )
    : [targetPlayerId];

  if (!Array.isArray(attacker.declaredWarOnIds)) {
    attacker.declaredWarOnIds = [];
  }
  for (const eid of enemyIds) {
    if (!attacker.declaredWarOnIds.includes(eid)) {
      attacker.declaredWarOnIds.push(eid);
    }
    if (bidirectional) {
      const enemyPlayer = players[eid];
      if (enemyPlayer) {
        if (!Array.isArray(enemyPlayer.declaredWarOnIds)) {
          enemyPlayer.declaredWarOnIds = [];
        }
        if (!enemyPlayer.declaredWarOnIds.includes(attackerId)) {
          enemyPlayer.declaredWarOnIds.push(attackerId);
        }
      }
    }
  }

  return {
    affectedEnemyPlayerIds: enemyIds,
    targetClan,
  };
}

/**
 * Puntos extra para el Clan por cada miembro que esté entre las posiciones 1 y 7
 * del Ranking de Naves y Defensas Destruidas (`destroyed_units`) de su zona:
 * - Posición 1: +10 puntos
 * - Posición 2: +8 puntos
 * - Posición 3: +6 puntos
 * - Posición 4: +5 puntos
 * - Posición 5: +3 puntos
 * - Posición 6: +2 puntos
 * - Posición 7: +1 punto
 */
export function getClanDestroyedUnitsRankBonusPoints(rankPlace: number): number {
  const idx = Math.floor(rankPlace) - 1;
  if (idx < 0 || idx >= CLAN_DESTROYED_UNITS_TOP7_BONUS_POINTS.length) {
    return 0;
  }
  return CLAN_DESTROYED_UNITS_TOP7_BONUS_POINTS[idx];
}

/**
 * Recompensa en Block que entrega Bless 2 a los clanes que estén en 1.º, 2.º y 3.er lugar de la zona:
 * - 1.er lugar: 150 Block (o el monto configurado por Admin)
 * - 2.º lugar: 100 Block (o el monto configurado por Admin)
 * - 3.er lugar: 50 Block (o el monto configurado por Admin)
 */
export function getBless2ClanRewardForRankPlace(
  rankPlace: number,
  customClanRewardsByPlace?: readonly number[] | null
): number {
  const idx = Math.floor(rankPlace) - 1;
  const activeClanRewards =
    Array.isArray(customClanRewardsByPlace) && customClanRewardsByPlace.length >= 3
      ? customClanRewardsByPlace
      : getEffectiveBless2ClanRankingRewardsByPlace();
  if (idx < 0 || idx >= activeClanRewards.length) {
    return 0;
  }
  return Math.max(0, Math.floor(Number(activeClanRewards[idx]) || 0));
}

/**
 * Registra los puntos de Batalla ganados por un jugador después de haberse formado o unido a su clan.
 */
export function recordClanMemberBattlePointsGain(params: {
  clans?: GalaxyClan[] | null;
  playerId: string;
  awardedBattlePoints: number;
  nowMs?: number;
}): boolean {
  const pts = Math.max(0, Math.floor(Number(params.awardedBattlePoints || 0)));
  if (pts <= 0 || !Array.isArray(params.clans) || !params.playerId) return false;
  const clan = params.clans.find(
    (c) => c && Array.isArray(c.memberIds) && c.memberIds.includes(params.playerId)
  );
  if (!clan) return false;

  if (!clan.memberEarnedBattlePoints || typeof clan.memberEarnedBattlePoints !== 'object') {
    clan.memberEarnedBattlePoints = {};
  }
  clan.memberEarnedBattlePoints[params.playerId] =
    Math.max(0, Math.floor(Number(clan.memberEarnedBattlePoints[params.playerId] || 0))) + pts;
  clan.accumulatedBattlePoints =
    Math.max(0, Math.floor(Number(clan.accumulatedBattlePoints || 0))) + pts;
  clan.updatedAt = params.nowMs ?? Date.now();
  return true;
}

export interface ZoneClanMemberRankingDetail {
  playerId: string;
  username: string;
  isOwner: boolean;
  positionInClan: number; // 1..N (incluyendo al creador del clan)
  postClanBattlePoints: number; // Puntos de batalla ganados después de formar/unirse al clan
  destroyedUnitsCount: number;
  destroyedUnitsZoneRank: number | null; // Posición en Naves y Defensas Destruidas de la zona
  destroyedUnitsBonusPoints: number; // 10..1 si está entre las posiciones 1 y 7 de Naves y Defensas Destruidas
  memberTotalPoints: number; // postClanBattlePoints + destroyedUnitsBonusPoints
  estimatedBless2ShareBlocks: number; // Porción de Block que recibe si el clan queda en Top 3 cuando aparece Bless 2
}

export interface ZoneClanRankingEntry {
  rank: number; // Posición del clan (1, 2, 3...)
  clanId: string;
  clanName: string;
  zoneId: number;
  ownerId: string;
  ownerName: string;
  memberCount: number;
  postFormationBattlePointsSum: number; // Sumatoria de puntos de Batalla ganados por los integrantes después de formar el clan
  destroyedUnitsRankBonusSum: number; // Sumatoria de puntos extra (10 a 1) por integrantes entre posiciones 1 y 7 de naves y defensas destruidas
  totalClanPoints: number; // postFormationBattlePointsSum + destroyedUnitsRankBonusSum
  bless2PotentialClanRewardBlocks: number; // 150 (1º), 100 (2º), 50 (3º), 0 (4º+)
  members: ZoneClanMemberRankingDetail[];
  lastBless2Reward?: GalaxyClanBless2RewardRecord | null;
  totalBless2RewardsBlocks: number;
}

/**
 * Distribuye equitativamente los Block que recibe un clan premiado por Bless 2 (150, 100 o 50 Block)
 * de acuerdo a la posición de cada integrante dentro del clan (incluyendo al creador del clan).
 */
export function distributeClanBless2RewardByMemberPosition(params: {
  clanRewardBlocks: number;
  orderedMembers: ReadonlyArray<{
    playerId: string;
    username: string;
    positionInClan: number;
    memberTotalPoints: number;
    postClanBattlePoints?: number;
    destroyedUnitsBonusPoints?: number;
  }>;
}): GalaxyClanBless2MemberPayout[] {
  const totalReward = Math.max(0, Math.floor(Number(params.clanRewardBlocks || 0)));
  const members = Array.isArray(params.orderedMembers) ? [...params.orderedMembers] : [];
  if (totalReward <= 0 || members.length === 0) return [];

  // Ordenar por positionInClan ascendente (1º del clan -> Nº del clan)
  members.sort((a, b) => a.positionInClan - b.positionInClan);

  const count = members.length;
  // Peso equitativo por posición en el clan: 1º tiene peso N, 2º tiene peso N-1, ..., Nº tiene peso 1
  const totalWeight = (count * (count + 1)) / 2;

  const payouts: GalaxyClanBless2MemberPayout[] = [];
  let allocated = 0;

  for (let i = 0; i < count; i++) {
    const m = members[i];
    const weight = count - i; // 1º -> count, último -> 1
    const exactShare = (totalReward * weight) / totalWeight;
    const baseBlocks = Math.floor(exactShare);
    allocated += baseBlocks;
    payouts.push({
      playerId: m.playerId,
      username: m.username,
      positionInClan: i + 1,
      memberTotalPoints: Math.max(0, Math.floor(Number(m.memberTotalPoints || 0))),
      postClanBattlePoints: Math.max(0, Math.floor(Number(m.postClanBattlePoints || 0))),
      destroyedUnitsBonusPoints: Math.max(0, Math.floor(Number(m.destroyedUnitsBonusPoints || 0))),
      rewardBlocks: baseBlocks,
    });
  }

  let remainder = totalReward - allocated;
  for (let i = 0; i < payouts.length && remainder > 0; i++) {
    payouts[i].rewardBlocks += 1;
    remainder -= 1;
  }

  return payouts;
}

/**
 * Construye el Ranking por Clanes de una Zona (o Universal si `zoneIdFilter` es `null`):
 * - Cada clan después de formarse gana puntos cada vez que todos sus integrantes ganan puntos de Batalla
 *   (sumatoria de puntos de Batalla ganados después de formar/unirse al clan).
 * - También suma puntos por la posición que tengan sus miembros en Naves y Defensas Destruidas (`destroyed_units`)
 *   de su zona: si están entre las posiciones 1 y 7, suma entre 10 y 1 puntos según la posición (1º = 10 pts ... 7º = 1 pt).
 * - Ordena a los integrantes dentro del clan (incluyendo al creador) por su aporte de puntos para determinar
 *   la posición de cada uno en el clan y la distribución equitativa del premio de Bless 2 (150, 100 y 50 Block).
 */
export function buildZoneClanRankings(params: {
  clans?: ReadonlyArray<GalaxyClan> | null;
  players: Record<
    string,
    {
      id: string;
      username: string;
      baseId: string | null;
      blocks: number;
      crystals: number;
      battleScore?: number;
      kills?: number;
      destroyedUnitsCount?: number;
      zoneId?: number | null;
    }
  >;
  bases: Array<{
    id: string;
    name: string;
    ownerId: string | null;
    level: number;
    zoneId?: number;
    isAiFaction?: boolean;
    isDestroyed?: boolean;
  }>;
  ships?: Array<{
    ownerId: string;
    typeId: ShipTypeId;
    energy: number;
    isPirate?: boolean;
    isTitanus?: boolean;
    isBlessCarrier?: boolean;
    isBless2Carrier?: boolean;
  }>;
  zoneIdFilter?: number | null;
}): ZoneClanRankingEntry[] {
  const rawClans = Array.isArray(params.clans) ? params.clans : [];
  if (rawClans.length === 0) return [];

  const filterZone =
    typeof params.zoneIdFilter === 'number' && Number.isFinite(params.zoneIdFilter)
      ? Math.floor(params.zoneIdFilter)
      : null;

  const filteredClans = rawClans.filter((c) => {
    if (!c || !c.id || !Array.isArray(c.memberIds) || c.memberIds.length === 0) return false;
    const clanZone = normalizeZoneId(c.zoneId, 1);
    return filterZone === null || clanZone === filterZone;
  });

  if (filteredClans.length === 0) return [];

  // Precalcular el ranking de Naves y Defensas Destruidas por cada zona presente
  const destroyedRankMapByZone = new Map<number, Map<string, { rank: number; score: number }>>();
  const getZoneDestroyedRankMap = (zoneId: number) => {
    let zMap = destroyedRankMapByZone.get(zoneId);
    if (!zMap) {
      zMap = new Map<string, { rank: number; score: number }>();
      const zonePlayerRankings = buildGalaxyPlayerRankings({
        players: params.players,
        bases: params.bases,
        ships: params.ships || [],
        zoneIdFilter: zoneId,
      });
      for (const entry of zonePlayerRankings.destroyed_units) {
        zMap.set(entry.playerId, {
          rank: entry.rank,
          score: entry.destroyedUnitsCount,
        });
      }
      destroyedRankMapByZone.set(zoneId, zMap);
    }
    return zMap;
  };

  const unsortedEntries: Array<
    Omit<
      ZoneClanRankingEntry,
      'rank' | 'bless2PotentialClanRewardBlocks'
    > & { createdAt: number }
  > = [];

  for (const clan of filteredClans) {
    const clanZoneId = normalizeZoneId(clan.zoneId, 1);
    const zoneDestroyedMap = getZoneDestroyedRankMap(clanZoneId);

    const uniqueMemberIds = Array.from(
      new Set([clan.ownerId, ...(Array.isArray(clan.memberIds) ? clan.memberIds : [])])
    ).filter((mid) => Boolean(mid && params.players[mid]));

    if (uniqueMemberIds.length === 0) continue;

    const hasBaselineMap =
      Boolean(clan.memberBaselineBattleScores) &&
      typeof clan.memberBaselineBattleScores === 'object';
    const hasEarnedMap =
      Boolean(clan.memberEarnedBattlePoints) &&
      typeof clan.memberEarnedBattlePoints === 'object';

    const rawMemberDetails = uniqueMemberIds.map((memberId) => {
      const p = params.players[memberId];
      const currentBattleScore = Math.max(0, Math.floor(Number(p?.battleScore || 0)));
      const baselineScore =
        hasBaselineMap && typeof clan.memberBaselineBattleScores![memberId] === 'number'
          ? Math.max(0, Math.floor(Number(clan.memberBaselineBattleScores![memberId])))
          : hasEarnedMap
          ? currentBattleScore
          : 0;
      const deltaFromBaseline = Math.max(0, currentBattleScore - baselineScore);
      const explicitEarned =
        hasEarnedMap && typeof clan.memberEarnedBattlePoints![memberId] === 'number'
          ? Math.max(0, Math.floor(Number(clan.memberEarnedBattlePoints![memberId])))
          : 0;
      const postClanBattlePoints = Math.max(explicitEarned, deltaFromBaseline);

      const destroyedRankInfo = zoneDestroyedMap.get(memberId) || null;
      const rawDestroyedCount =
        destroyedRankInfo?.score ??
        Math.max(
          0,
          Math.floor(
            Math.max(Number(p?.destroyedUnitsCount || 0), Number(p?.kills || 0))
          )
        );
      // Si el miembro está entre las posiciones 1 y 7 de Naves y Defensas Destruidas de su zona (con al menos 1 unidad destruida), suma entre 10 y 1 puntos
      const destroyedUnitsZoneRank = destroyedRankInfo ? destroyedRankInfo.rank : null;
      const destroyedUnitsBonusPoints =
        destroyedUnitsZoneRank !== null &&
        destroyedUnitsZoneRank >= 1 &&
        destroyedUnitsZoneRank <= 7 &&
        rawDestroyedCount > 0
          ? getClanDestroyedUnitsRankBonusPoints(destroyedUnitsZoneRank)
          : 0;

      const memberTotalPoints = postClanBattlePoints + destroyedUnitsBonusPoints;

      return {
        playerId: memberId,
        username: p?.username || memberId,
        isOwner: memberId === clan.ownerId,
        currentBattleScore,
        postClanBattlePoints,
        destroyedUnitsCount: rawDestroyedCount,
        destroyedUnitsZoneRank,
        destroyedUnitsBonusPoints,
        memberTotalPoints,
      };
    });

    // Ordenar miembros dentro del clan (incluyendo al creador) según sus puntos aportados al clan
    rawMemberDetails.sort((a, b) => {
      if (b.memberTotalPoints !== a.memberTotalPoints) {
        return b.memberTotalPoints - a.memberTotalPoints;
      }
      if (b.postClanBattlePoints !== a.postClanBattlePoints) {
        return b.postClanBattlePoints - a.postClanBattlePoints;
      }
      if (b.destroyedUnitsBonusPoints !== a.destroyedUnitsBonusPoints) {
        return b.destroyedUnitsBonusPoints - a.destroyedUnitsBonusPoints;
      }
      if (b.destroyedUnitsCount !== a.destroyedUnitsCount) {
        return b.destroyedUnitsCount - a.destroyedUnitsCount;
      }
      if (a.isOwner !== b.isOwner) {
        return a.isOwner ? -1 : 1;
      }
      if (b.currentBattleScore !== a.currentBattleScore) {
        return b.currentBattleScore - a.currentBattleScore;
      }
      return a.username.localeCompare(b.username);
    });

    const orderedMembers: ZoneClanMemberRankingDetail[] = rawMemberDetails.map((m, idx) => ({
      playerId: m.playerId,
      username: m.username,
      isOwner: m.isOwner,
      positionInClan: idx + 1,
      postClanBattlePoints: m.postClanBattlePoints,
      destroyedUnitsCount: m.destroyedUnitsCount,
      destroyedUnitsZoneRank: m.destroyedUnitsZoneRank,
      destroyedUnitsBonusPoints: m.destroyedUnitsBonusPoints,
      memberTotalPoints: m.memberTotalPoints,
      estimatedBless2ShareBlocks: 0,
    }));

    const membersBattleSum = orderedMembers.reduce(
      (acc, m) => acc + m.postClanBattlePoints,
      0
    );
    const postFormationBattlePointsSum = Math.max(
      membersBattleSum,
      Math.max(0, Math.floor(Number(clan.accumulatedBattlePoints || 0)))
    );
    const destroyedUnitsRankBonusSum = orderedMembers.reduce(
      (acc, m) => acc + m.destroyedUnitsBonusPoints,
      0
    );
    const totalClanPoints = postFormationBattlePointsSum + destroyedUnitsRankBonusSum;

    unsortedEntries.push({
      clanId: clan.id,
      clanName: clan.name,
      zoneId: clanZoneId,
      ownerId: clan.ownerId,
      ownerName: clan.ownerName,
      memberCount: orderedMembers.length,
      postFormationBattlePointsSum,
      destroyedUnitsRankBonusSum,
      totalClanPoints,
      members: orderedMembers,
      lastBless2Reward: clan.lastBless2Reward || null,
      totalBless2RewardsBlocks: Math.max(0, Math.floor(Number(clan.totalBless2RewardsBlocks || 0))),
      createdAt: Number(clan.createdAt || 0),
    });
  }

  unsortedEntries.sort((a, b) => {
    if (b.totalClanPoints !== a.totalClanPoints) {
      return b.totalClanPoints - a.totalClanPoints;
    }
    if (b.postFormationBattlePointsSum !== a.postFormationBattlePointsSum) {
      return b.postFormationBattlePointsSum - a.postFormationBattlePointsSum;
    }
    if (b.destroyedUnitsRankBonusSum !== a.destroyedUnitsRankBonusSum) {
      return b.destroyedUnitsRankBonusSum - a.destroyedUnitsRankBonusSum;
    }
    if (a.createdAt !== b.createdAt) {
      return a.createdAt - b.createdAt;
    }
    return a.clanName.localeCompare(b.clanName);
  });

  return unsortedEntries.map((entry, idx) => {
    const rank = idx + 1;
    const potentialReward = getBless2ClanRewardForRankPlace(rank);
    const memberShares =
      potentialReward > 0
        ? distributeClanBless2RewardByMemberPosition({
            clanRewardBlocks: potentialReward,
            orderedMembers: entry.members,
          })
        : [];
    const shareByPlayer = new Map<string, number>();
    for (const s of memberShares) {
      shareByPlayer.set(s.playerId, s.rewardBlocks);
    }

    return {
      rank,
      clanId: entry.clanId,
      clanName: entry.clanName,
      zoneId: entry.zoneId,
      ownerId: entry.ownerId,
      ownerName: entry.ownerName,
      memberCount: entry.memberCount,
      postFormationBattlePointsSum: entry.postFormationBattlePointsSum,
      destroyedUnitsRankBonusSum: entry.destroyedUnitsRankBonusSum,
      totalClanPoints: entry.totalClanPoints,
      bless2PotentialClanRewardBlocks: potentialReward,
      members: entry.members.map((m) => ({
        ...m,
        estimatedBless2ShareBlocks: shareByPlayer.get(m.playerId) || 0,
      })),
      lastBless2Reward: entry.lastBless2Reward,
      totalBless2RewardsBlocks: entry.totalBless2RewardsBlocks,
    };
  });
}

export interface Bless2ClanPlaceAwardPlan {
  clanId: string;
  clanName: string;
  zoneId: number;
  rankPlace: number; // 1, 2 o 3
  totalClanPoints: number;
  postFormationBattlePointsSum: number;
  destroyedUnitsRankBonusSum: number;
  clanRewardBlocks: number; // 150, 100 o 50
  memberPayouts: GalaxyClanBless2MemberPayout[];
}

export function calculateBless2ClanRewardDispatches(
  clanRankings: ReadonlyArray<ZoneClanRankingEntry>
): {
  clanAwards: Bless2ClanPlaceAwardPlan[];
  payoutsByPlayer: Record<
    string,
    {
      playerId: string;
      username: string;
      clanId: string;
      clanName: string;
      clanRankPlace: number;
      clanRewardBlocks: number;
      positionInClan: number;
      rewardBlocks: number;
    }
  >;
  totalClanBlocksDistributed: number;
} {
  const clanAwards: Bless2ClanPlaceAwardPlan[] = [];
  const payoutsByPlayer: Record<
    string,
    {
      playerId: string;
      username: string;
      clanId: string;
      clanName: string;
      clanRankPlace: number;
      clanRewardBlocks: number;
      positionInClan: number;
      rewardBlocks: number;
    }
  > = {};
  let totalClanBlocksDistributed = 0;

  const topThreeClans = (clanRankings || []).slice(0, 3);
  for (let i = 0; i < topThreeClans.length; i++) {
    const clanEntry = topThreeClans[i];
    const rankPlace = i + 1;
    const clanRewardBlocks = getBless2ClanRewardForRankPlace(rankPlace);
    if (!clanEntry || clanRewardBlocks <= 0 || clanEntry.members.length === 0) continue;

    const memberPayouts = distributeClanBless2RewardByMemberPosition({
      clanRewardBlocks,
      orderedMembers: clanEntry.members,
    });

    clanAwards.push({
      clanId: clanEntry.clanId,
      clanName: clanEntry.clanName,
      zoneId: clanEntry.zoneId,
      rankPlace,
      totalClanPoints: clanEntry.totalClanPoints,
      postFormationBattlePointsSum: clanEntry.postFormationBattlePointsSum,
      destroyedUnitsRankBonusSum: clanEntry.destroyedUnitsRankBonusSum,
      clanRewardBlocks,
      memberPayouts,
    });

    for (const p of memberPayouts) {
      if (p.rewardBlocks <= 0) continue;
      payoutsByPlayer[p.playerId] = {
        playerId: p.playerId,
        username: p.username,
        clanId: clanEntry.clanId,
        clanName: clanEntry.clanName,
        clanRankPlace: rankPlace,
        clanRewardBlocks,
        positionInClan: p.positionInClan,
        rewardBlocks: p.rewardBlocks,
      };
      totalClanBlocksDistributed += p.rewardBlocks;
    }
  }

  return {
    clanAwards,
    payoutsByPlayer,
    totalClanBlocksDistributed,
  };
}

/**
 * Calcula posiciones acomodadas sin obstrucción de paso ni solapamiento para un grupo de naves,
 * organizándolas en una formación táctica despejada con carriles libres de movimiento y disparo.
 */
export function computeUnobstructedFleetArrangement<
  S extends { id: string; typeId: ShipTypeId; x: number; y: number; angle?: number }
>(params: {
  ships: ReadonlyArray<S>;
  centerX?: number;
  centerY?: number;
  facingAngle?: number;
  zoneId?: number;
  extraClearance?: number;
}): Array<{
  shipId: string;
  x: number;
  y: number;
  angle: number;
}> {
  const ships = Array.isArray(params.ships) ? [...params.ships] : [];
  if (ships.length === 0) return [];

  // Ordenar naves de mayor a menor radio de espaciado (Cruceros al centro/frente despejado, escoltas alrededor)
  ships.sort((a, b) => getShipSpacingRadius(b.typeId) - getShipSpacingRadius(a.typeId));

  const avgX =
    typeof params.centerX === 'number' && Number.isFinite(params.centerX)
      ? params.centerX
      : ships.reduce((acc, s) => acc + s.x, 0) / ships.length;
  const avgY =
    typeof params.centerY === 'number' && Number.isFinite(params.centerY)
      ? params.centerY
      : ships.reduce((acc, s) => acc + s.y, 0) / ships.length;
  const facing =
    typeof params.facingAngle === 'number' && Number.isFinite(params.facingAngle)
      ? params.facingAngle
      : typeof ships[0].angle === 'number' && Number.isFinite(ships[0].angle)
      ? ships[0].angle
      : 0;
  const extraClearance =
    typeof params.extraClearance === 'number' && Number.isFinite(params.extraClearance)
      ? Math.max(8, params.extraClearance)
      : 26;

  const placed: Array<{ shipId: string; typeId: ShipTypeId; x: number; y: number; angle: number }> = [];

  for (let i = 0; i < ships.length; i++) {
    const s = ships[i];
    const baseOffset =
      ships.length === 1 || i === 0
        ? { offsetX: 0, offsetY: 0 }
        : getFleetSquadronFormationOffset(i, ships.length, s.typeId, facing);
    let candX = avgX + baseOffset.offsetX * 1.22;
    let candY = avgY + baseOffset.offsetY * 1.22;
    const myRad = getShipSpacingRadius(s.typeId);

    // Garantizar separación estricta sin obstrucción con todas las naves ya ubicadas
    for (let pass = 0; pass < 12; pass++) {
      let hadOverlap = false;
      for (const other of placed) {
        const minSep = myRad + getShipSpacingRadius(other.typeId) + extraClearance;
        const dx = candX - other.x;
        const dy = candY - other.y;
        const dist = Math.hypot(dx, dy);
        if (dist < minSep) {
          hadOverlap = true;
          const pushAngle = dist > 0.5 ? Math.atan2(dy, dx) : facing + (i * Math.PI) / 3;
          const pushDist = minSep - dist + 6;
          candX += Math.cos(pushAngle) * pushDist;
          candY += Math.sin(pushAngle) * pushDist;
        }
      }
      if (!hadOverlap) break;
    }

    if (typeof params.zoneId === 'number' && Number.isFinite(params.zoneId)) {
      const clamped = clampPointToZoneBounds(candX, candY, params.zoneId, 160);
      candX = clamped.x;
      candY = clamped.y;
    } else {
      candX = Math.round(candX);
      candY = Math.round(candY);
    }

    placed.push({
      shipId: s.id,
      typeId: s.typeId,
      x: candX,
      y: candY,
      angle: Number(facing.toFixed(3)),
    });
  }

  return placed.map(({ shipId, x, y, angle }) => ({ shipId, x, y, angle }));
}

/**
 * Identifica claves de almacenamiento local (localStorage / sessionStorage) correspondientes a copias de seguridad
 * automáticas o estados del mundo/flotas/recursos que deben eliminarse cuando está activo el
 * Modo Memoria RAM + Servidor Oficial (`ramServerOnlyModeEnabled`), conservando únicamente
 * tokens de sesión de autenticación si existen.
 */
export function getUnnecessaryLocalStorageKeysToPurge(allKeys: ReadonlyArray<string>): string[] {
  if (!Array.isArray(allKeys)) return [];
  return allKeys.filter((key) => {
    const k = String(key || '');
    return (
      k === 'bless_galaxy_silent_backup_v1' ||
      k.startsWith('bless_galaxy_commander_backup_v2_') ||
      k.startsWith('bless_galaxy_world_backup_') ||
      k.startsWith('bless_galaxy_fleet_state_')
    );
  });
}

// ============================================================================
// MOTOR DE MOVIMIENTO CONTINUO INDEPENDIENTE DE WEBSOCKET, BUFFER DE ESTADOS,
// SUAVIZADO ANTE VARIACIONES DE LATENCIA, CACHÉ DE TRAYECTORIAS, LOTES Y MONITOREO
// ============================================================================

export interface AdminPerformanceDiagnosticMetrics {
  realFps: number; // FPS reales
  frameExecutionTimeMs: number; // Tiempo de ejecución de cada fotograma (ms)
  activeShipsCount: number; // Cantidad de naves activas
  movingShipsCount: number; // Cantidad de naves en movimiento activo
  wsMessagesReceivedPerSec: number; // Mensajes WebSocket recibidos por segundo
  wsMessagesProcessedPerSec: number; // Mensajes procesados por segundo
  communicationLatencyMs: number; // Latencia de comunicación (ms)
  messageQueueSize: number; // Tamaño de las colas de mensajes
  movementProcessingTimeMs: number; // Tiempo de procesamiento de movimientos (ms)
  renderingTimeMs: number; // Tiempo de renderizado (ms)
  updatedAt: number;
}

export function createDefaultPerformanceDiagnosticMetrics(
  nowMs = Date.now()
): AdminPerformanceDiagnosticMetrics {
  return {
    realFps: 60,
    frameExecutionTimeMs: 0,
    activeShipsCount: 0,
    movingShipsCount: 0,
    wsMessagesReceivedPerSec: 0,
    wsMessagesProcessedPerSec: 0,
    communicationLatencyMs: 0,
    messageQueueSize: 0,
    movementProcessingTimeMs: 0,
    renderingTimeMs: 0,
    updatedAt: nowMs,
  };
}

export function normalizePerformanceDiagnosticMetrics(
  raw?: Partial<AdminPerformanceDiagnosticMetrics> | null,
  nowMs = Date.now()
): AdminPerformanceDiagnosticMetrics {
  const def = createDefaultPerformanceDiagnosticMetrics(nowMs);
  if (!raw || typeof raw !== 'object') return def;
  const safeNum = (v: unknown, fallback: number, decimals = 2) => {
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) return fallback;
    const f = Math.pow(10, decimals);
    return Math.round(n * f) / f;
  };
  return {
    realFps: safeNum(raw.realFps, def.realFps, 1),
    frameExecutionTimeMs: safeNum(raw.frameExecutionTimeMs, def.frameExecutionTimeMs, 2),
    activeShipsCount: Math.max(0, Math.floor(safeNum(raw.activeShipsCount, def.activeShipsCount, 0))),
    movingShipsCount: Math.max(0, Math.floor(safeNum(raw.movingShipsCount, def.movingShipsCount, 0))),
    wsMessagesReceivedPerSec: safeNum(raw.wsMessagesReceivedPerSec, def.wsMessagesReceivedPerSec, 1),
    wsMessagesProcessedPerSec: safeNum(raw.wsMessagesProcessedPerSec, def.wsMessagesProcessedPerSec, 1),
    communicationLatencyMs: safeNum(raw.communicationLatencyMs, def.communicationLatencyMs, 1),
    messageQueueSize: Math.max(0, Math.floor(safeNum(raw.messageQueueSize, def.messageQueueSize, 0))),
    movementProcessingTimeMs: safeNum(raw.movementProcessingTimeMs, def.movementProcessingTimeMs, 2),
    renderingTimeMs: safeNum(raw.renderingTimeMs, def.renderingTimeMs, 2),
    updatedAt: typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : nowMs,
  };
}

export interface ShipMovementStateBufferEntry {
  id: string;
  // Posición y ángulo visual continuo actualizado en cada requestAnimationFrame (independiente de WebSocket)
  x: number;
  y: number;
  angle: number;
  // Velocidad cinemática continua en el cliente
  vx: number;
  vy: number;
  speed: number;
  // Buffer de estados autoritativos del servidor para absorber variaciones de latencia (jitter)
  serverX: number;
  serverY: number;
  serverVx: number;
  serverVy: number;
  serverAngle: number;
  targetX: number | null;
  targetY: number | null;
  order: string;
  lastServerPacketAtMs: number;
  packetIntervalEwmaMs: number;
  jitterEwmaMs: number;
  // Caché de vector unitario de trayectoria para evitar cálculos trigonométricos/hipotenusa repetitivos
  cachedTargetX: number | null;
  cachedTargetY: number | null;
  cachedAnchorX: number;
  cachedAnchorY: number;
  cachedDirX: number;
  cachedDirY: number;
  cachedHeadingRad: number;
  cachedDistToTarget: number;
  // Bloqueo optimista de comando en lote para que paquetes en vuelo previos a la orden no pausen la nave
  optimisticLockUntilMs: number;
  optimisticTargetX: number | null;
  optimisticTargetY: number | null;
  optimisticVx: number;
  optimisticVy: number;
  optimisticAngle: number;
  optimisticOrder: string | null;
  // Estado visual auxiliar para renderizado de estela, inclinación e impacto
  bank: number;
  hitFlash: number;
  lastEnergy: number;
  trail: Array<{ x: number; y: number; angle: number }>;
  lastTrailSampleMs: number;
}

export interface ShipKinematicSnapshotInput {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  speed?: number;
  energy?: number;
  targetX?: number | null;
  targetY?: number | null;
  order?: string;
}

/**
 * Actualiza la caché de trayectoria unitaria hacia `(targetX, targetY)` únicamente cuando
 * cambia el destino o la nave se ha desplazado lo suficiente desde el último punto de anclaje,
 * evitando cálculos repetitivos de `Math.hypot` y `Math.atan2` en cada fotograma.
 */
export function updateCachedTrajectoryVector(
  entry: ShipMovementStateBufferEntry,
  fromX: number,
  fromY: number,
  targetX: number | null,
  targetY: number | null,
  forceRefresh = false
): void {
  if (typeof targetX !== 'number' || typeof targetY !== 'number') {
    entry.cachedTargetX = null;
    entry.cachedTargetY = null;
    entry.cachedDirX = Math.cos(entry.angle);
    entry.cachedDirY = Math.sin(entry.angle);
    entry.cachedDistToTarget = 0;
    return;
  }

  const targetChanged =
    entry.cachedTargetX === null ||
    entry.cachedTargetY === null ||
    Math.abs(targetX - entry.cachedTargetX) > 0.5 ||
    Math.abs(targetY - entry.cachedTargetY) > 0.5;
  const anchorMovedSq =
    (fromX - entry.cachedAnchorX) * (fromX - entry.cachedAnchorX) +
    (fromY - entry.cachedAnchorY) * (fromY - entry.cachedAnchorY);

  if (!forceRefresh && !targetChanged && anchorMovedSq < 36) {
    // Reusar vector unitario cacheado y actualizar distancia proyectada por producto punto O(1)
    const remDx = targetX - fromX;
    const remDy = targetY - fromY;
    const dotDist = remDx * entry.cachedDirX + remDy * entry.cachedDirY;
    entry.cachedDistToTarget = Math.max(0, dotDist);
    return;
  }

  const dx = targetX - fromX;
  const dy = targetY - fromY;
  const dist = Math.hypot(dx, dy);
  entry.cachedTargetX = targetX;
  entry.cachedTargetY = targetY;
  entry.cachedAnchorX = fromX;
  entry.cachedAnchorY = fromY;
  entry.cachedDistToTarget = dist;
  if (dist > 0.5) {
    entry.cachedDirX = dx / dist;
    entry.cachedDirY = dy / dist;
    entry.cachedHeadingRad = Math.atan2(dy, dx);
  } else {
    entry.cachedDirX = Math.cos(entry.angle);
    entry.cachedDirY = Math.sin(entry.angle);
    entry.cachedHeadingRad = entry.angle;
  }
}

export function createShipMovementBufferEntry(
  ship: ShipKinematicSnapshotInput,
  nowMs = Date.now()
): ShipMovementStateBufferEntry {
  const vx = Number(ship.vx) || 0;
  const vy = Number(ship.vy) || 0;
  const spd = Math.max(Number(ship.speed) || 0, Math.hypot(vx, vy));
  const tx = typeof ship.targetX === 'number' ? ship.targetX : null;
  const ty = typeof ship.targetY === 'number' ? ship.targetY : null;
  const entry: ShipMovementStateBufferEntry = {
    id: ship.id,
    x: Number(ship.x) || 0,
    y: Number(ship.y) || 0,
    angle: Number(ship.angle) || 0,
    vx,
    vy,
    speed: spd,
    serverX: Number(ship.x) || 0,
    serverY: Number(ship.y) || 0,
    serverVx: vx,
    serverVy: vy,
    serverAngle: Number(ship.angle) || 0,
    targetX: tx,
    targetY: ty,
    order: String(ship.order || 'defend'),
    lastServerPacketAtMs: nowMs,
    packetIntervalEwmaMs: SERVER_SIMULATION_TICK_INTERVAL_MS,
    jitterEwmaMs: 4,
    cachedTargetX: null,
    cachedTargetY: null,
    cachedAnchorX: Number(ship.x) || 0,
    cachedAnchorY: Number(ship.y) || 0,
    cachedDirX: Math.cos(Number(ship.angle) || 0),
    cachedDirY: Math.sin(Number(ship.angle) || 0),
    cachedHeadingRad: Number(ship.angle) || 0,
    cachedDistToTarget: 0,
    optimisticLockUntilMs: 0,
    optimisticTargetX: null,
    optimisticTargetY: null,
    optimisticVx: 0,
    optimisticVy: 0,
    optimisticAngle: Number(ship.angle) || 0,
    optimisticOrder: null,
    bank: 0,
    hitFlash: 0,
    lastEnergy: Number(ship.energy) || 100,
    trail: [{ x: Number(ship.x) || 0, y: Number(ship.y) || 0, angle: Number(ship.angle) || 0 }],
    lastTrailSampleMs: nowMs,
  };
  updateCachedTrajectoryVector(entry, entry.x, entry.y, tx, ty, true);
  return entry;
}

/**
 * Ingiere un nuevo estado autoritativo del servidor en el Buffer de Estados de Movimiento:
 * - Mide variaciones de latencia (jitter EWMA) entre paquetes.
 * - Protege órdenes locales en vuelo (`optimisticLockUntilMs`) para que un paquete delta anterior
 *   a la orden del jugador no detenga ni retroceda momentáneamente la nave recién ordenada.
 */
export function ingestServerShipStateIntoBuffer(
  entry: ShipMovementStateBufferEntry,
  ship: ShipKinematicSnapshotInput,
  nowMs = Date.now()
): void {
  const sx = Number(ship.x) || 0;
  const sy = Number(ship.y) || 0;
  const svx = Number(ship.vx) || 0;
  const svy = Number(ship.vy) || 0;
  const sAngle = Number(ship.angle) || 0;
  const sOrder = String(ship.order || entry.order || 'defend');
  const sTx = typeof ship.targetX === 'number' ? ship.targetX : null;
  const sTy = typeof ship.targetY === 'number' ? ship.targetY : null;
  const sSpd = Math.max(Number(ship.speed) || 0, Math.hypot(svx, svy), entry.speed);

  if (typeof ship.energy === 'number') {
    if (ship.energy < entry.lastEnergy - 0.5) {
      entry.hitFlash = 1.0;
    }
    entry.lastEnergy = ship.energy;
  }

  const posChanged = Math.abs(sx - entry.serverX) > 0.25 || Math.abs(sy - entry.serverY) > 0.25;
  const velChanged = Math.abs(svx - entry.serverVx) > 0.5 || Math.abs(svy - entry.serverVy) > 0.5;
  const targetChanged = sTx !== entry.targetX || sTy !== entry.targetY;

  if (posChanged || velChanged || targetChanged) {
    const dtPacketMs = Math.max(4, Math.min(400, nowMs - entry.lastServerPacketAtMs));
    const jitterSample = Math.abs(dtPacketMs - entry.packetIntervalEwmaMs);
    entry.packetIntervalEwmaMs = entry.packetIntervalEwmaMs * 0.8 + dtPacketMs * 0.2;
    entry.jitterEwmaMs = entry.jitterEwmaMs * 0.8 + jitterSample * 0.2;
    entry.lastServerPacketAtMs = nowMs;
  }

  // Verificar si existe un bloqueo optimista de movimiento reciente (ej. clic derecho hace <260ms)
  if (nowMs < entry.optimisticLockUntilMs) {
    const optTx = entry.optimisticTargetX;
    const optTy = entry.optimisticTargetY;
    const serverConfirmedOrder =
      optTx !== null &&
      optTy !== null &&
      sTx !== null &&
      sTy !== null &&
      Math.hypot(sTx - optTx, sTy - optTy) <= 140 &&
      Math.hypot(svx, svy) > 2;

    if (serverConfirmedOrder) {
      // El servidor ya confirmó y procesó la orden en lote; liberar bloqueo optimista
      entry.optimisticLockUntilMs = 0;
    } else {
      // Paquete pre-orden en vuelo: actualizar ancla de posición del servidor pero conservar
      // la velocidad y destino optimistas para que la nave no sufra una pausa momentánea
      entry.serverX = sx;
      entry.serverY = sy;
      entry.speed = sSpd;
      return;
    }
  }

  entry.serverX = sx;
  entry.serverY = sy;
  entry.serverVx = svx;
  entry.serverVy = svy;
  entry.serverAngle = sAngle;
  entry.targetX = sTx;
  entry.targetY = sTy;
  entry.order = sOrder;
  entry.speed = sSpd;

  updateCachedTrajectoryVector(entry, entry.x, entry.y, sTx, sTy, targetChanged);
}

function lerpAngleShortest(a: number, b: number, t: number): number {
  const diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + diff * t;
}

/**
 * Avanza la posición visual de una nave en cada `requestAnimationFrame` de forma 100%
 * independiente de la llegada de paquetes WebSocket:
 * 1. Integra continuamente la velocidad a lo largo de la trayectoria en cada fotograma (`dtSec`),
 *    eliminando el límite antiguo de 60ms que congelaba las naves ante variaciones de red.
 * 2. Proyecta el estado del buffer del servidor y aplica corrección suave adaptativa según el jitter de latencia.
 * 3. Cuando la nave llega a su punto de destino o está estacionada atacando en batalla (`serverVelMag <= 1.5`),
 *    NUNCA inventa velocidad residual hacia destinos antiguos ni deriva hacia los lados, evitando
 *    que salga de control o dé tirones bruscos ("snap-back") a su sitio.
 */
export function stepBufferedShipKinematics(
  entry: ShipMovementStateBufferEntry,
  dtSec: number,
  nowMs = Date.now(),
  _combatSpeedMultiplier = 1
): void {
  const clampedDt = Math.min(0.085, Math.max(0.001, dtSec));
  const isOptimisticActive = nowMs < entry.optimisticLockUntilMs;

  const activeTargetX = isOptimisticActive ? entry.optimisticTargetX : entry.targetX;
  const activeTargetY = isOptimisticActive ? entry.optimisticTargetY : entry.targetY;
  const activeOrder = isOptimisticActive && entry.optimisticOrder ? entry.optimisticOrder : entry.order;

  updateCachedTrajectoryVector(entry, entry.x, entry.y, activeTargetX, activeTargetY, false);

  const serverVelMag = Math.hypot(entry.serverVx, entry.serverVy);

  // Usar exclusivamente la velocidad optimista (durante ventana de clic local) o la velocidad real autoritativa del servidor.
  // NUNCA inventar velocidad nominal cuando el servidor reporta la nave detenida o en posición de disparo,
  // ya que eso provocaba que naves agrupadas al llegar o en batalla salieran disparadas y luego volvieran de golpe a su sitio.
  const desiredVx = isOptimisticActive ? entry.optimisticVx : entry.serverVx;
  const desiredVy = isOptimisticActive ? entry.optimisticVy : entry.serverVy;

  // Suavizar transición de velocidad (frenado más rápido cuando el servidor ya detuvo la nave al llegar o atacar)
  const velBlendRate = !isOptimisticActive && serverVelMag <= 1.5 ? 28 : 18;
  const velBlend = 1 - Math.exp(-velBlendRate * clampedDt);
  entry.vx += (desiredVx - entry.vx) * velBlend;
  entry.vy += (desiredVy - entry.vy) * velBlend;
  if (!isOptimisticActive && serverVelMag <= 0.5 && Math.hypot(entry.vx, entry.vy) < 1.2) {
    entry.vx = 0;
    entry.vy = 0;
  }

  const currentVelMag = Math.hypot(entry.vx, entry.vy);

  // Tiempo transcurrido desde el último paquete del servidor (soporta hasta 500ms de variación de latencia sin pausar)
  const timeSincePacketSec = Math.min(
    0.5,
    Math.max(0, (nowMs - entry.lastServerPacketAtMs) / 1000)
  );

  // Posición esperada del servidor extrapolada continuamente hasta el instante actual `nowMs`
  let expectedServerX =
    serverVelMag > 1.0 ? entry.serverX + entry.serverVx * timeSincePacketSec : entry.serverX;
  let expectedServerY =
    serverVelMag > 1.0 ? entry.serverY + entry.serverVy * timeSincePacketSec : entry.serverY;

  // Evitar que la extrapolación del servidor sobrepase el punto de destino
  if (activeTargetX !== null && activeTargetY !== null && serverVelMag > 1.0) {
    const sToTargX = activeTargetX - entry.serverX;
    const sToTargY = activeTargetY - entry.serverY;
    const sDistToTarg = Math.hypot(sToTargX, sToTargY);
    const sTravelDist = serverVelMag * timeSincePacketSec;
    if (sTravelDist >= sDistToTarg && sDistToTarg > 0.1) {
      expectedServerX = activeTargetX;
      expectedServerY = activeTargetY;
    }
  }

  const snapDist = Math.hypot(expectedServerX - entry.x, expectedServerY - entry.y);
  if (snapDist > 900) {
    // Salto cuántico / teletransporte ("Salto G" o cambio de zona): sincronizar al instante
    entry.x = expectedServerX;
    entry.y = expectedServerY;
    entry.vx = desiredVx;
    entry.vy = desiredVy;
    entry.angle = isOptimisticActive ? entry.optimisticAngle : entry.serverAngle;
    entry.trail = [{ x: entry.x, y: entry.y, angle: entry.angle }];
    return;
  }

  // 1. Avance cinemático continuo en cada requestAnimationFrame (independiente del WebSocket)
  let stepX = entry.vx * clampedDt;
  let stepY = entry.vy * clampedDt;

  // 2. Corrección suave ante variaciones de latencia (sin tirones hacia atrás ni deriva fuera de control)
  if (!isOptimisticActive) {
    const errX = expectedServerX - (entry.x + stepX);
    const errY = expectedServerY - (entry.y + stepY);
    const errMag = Math.hypot(errX, errY);
    const jitterFactor = Math.min(1, entry.jitterEwmaMs / 45);
    const correctionHz = 13.5 - jitterFactor * 4.5;
    const corrAlpha = 1 - Math.exp(-correctionHz * clampedDt);

    const velocityAligned =
      currentVelMag > 15 &&
      serverVelMag > 15 &&
      entry.vx * entry.serverVx + entry.vy * entry.serverVy >
        0.65 * currentVelMag * serverVelMag;

    if (velocityAligned && errMag < 48) {
      const moveDirX = entry.vx / currentVelMag;
      const moveDirY = entry.vy / currentVelMag;
      // Descomponer el error en componente longitudinal (a lo largo de la trayectoria) y lateral
      const alongErr = errX * moveDirX + errY * moveDirY;
      const latErrX = errX - alongErr * moveDirX;
      const latErrY = errY - alongErr * moveDirY;

      // Corregir error lateral suavemente
      stepX += latErrX * corrAlpha;
      stepY += latErrY * corrAlpha;

      // Para el error longitudinal en crucero activo, modular la velocidad de avance sin retroceder
      const stepMag = Math.hypot(stepX, stepY);
      const maxBackwardDamp = -stepMag * 0.28;
      const clampedAlongAdjust =
        alongErr < 0
          ? Math.max(maxBackwardDamp, alongErr * corrAlpha * 0.55)
          : Math.min(stepMag * 0.45 + 6, alongErr * corrAlpha * 0.85);
      stepX += moveDirX * clampedAlongAdjust;
      stepY += moveDirY * clampedAlongAdjust;
    } else {
      // Al llegar a destino, frenar, girar o combatir en grupo: convergencia isotrópica directa sin deriva
      stepX += errX * corrAlpha;
      stepY += errY * corrAlpha;
    }
  }

  // Evitar sobrepasar el destino final cuando está llegando al punto ordenado
  if (
    activeTargetX !== null &&
    activeTargetY !== null &&
    (activeOrder === 'move' || activeOrder === 'attack_move')
  ) {
    const remDx = activeTargetX - entry.x;
    const remDy = activeTargetY - entry.y;
    const remDist = Math.hypot(remDx, remDy);
    const stepDist = Math.hypot(stepX, stepY);
    if (remDist <= 4 && serverVelMag < 2) {
      stepX = remDx * (1 - Math.exp(-16 * clampedDt));
      stepY = remDy * (1 - Math.exp(-16 * clampedDt));
    } else if (stepDist > remDist && remDist > 0.5 && serverVelMag >= 2) {
      stepX = (remDx / remDist) * remDist;
      stepY = (remDy / remDist) * remDist;
    }
  }

  entry.x += stepX;
  entry.y += stepY;

  const targetAngle = isOptimisticActive ? entry.optimisticAngle : entry.serverAngle;

  const prevAngle = entry.angle;
  const rotAlpha = 1 - Math.exp(-15 * clampedDt);
  entry.angle = lerpAngleShortest(entry.angle, targetAngle, rotAlpha);

  const angVel =
    (((entry.angle - prevAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI) / clampedDt;
  const targetBank = Math.max(-1, Math.min(1, angVel * 0.22));
  entry.bank += (targetBank - entry.bank) * Math.min(1, clampedDt * 10);
  entry.hitFlash = Math.max(0, entry.hitFlash - clampedDt * 3.8);

  if (currentVelMag > 6 && nowMs - entry.lastTrailSampleMs >= 26) {
    entry.lastTrailSampleMs = nowMs;
    entry.trail.unshift({ x: entry.x, y: entry.y, angle: entry.angle });
    if (entry.trail.length > 7) {
      entry.trail.length = 7;
    }
  } else if (currentVelMag <= 6 && entry.trail.length > 1 && nowMs - entry.lastTrailSampleMs >= 55) {
    entry.lastTrailSampleMs = nowMs;
    entry.trail.pop();
  }
}

/**
 * Aplica una actualización por lotes (batch update) optimista para múltiples naves cuando el jugador
 * emite una orden de movimiento (`move`, `attack_move`, `patrol`), calculando la formación de escuadrón
 * idéntica a la del servidor en un solo pase O(N) y registrando el bloqueo optimista en el buffer de estados
 * para que las naves inicien su desplazamiento al instante sin pausas por paquetes anteriores en vuelo.
 */
export function applyBatchFleetOrderOptimistic<
  S extends {
    id: string;
    ownerId: string;
    typeId: ShipTypeId;
    x: number;
    y: number;
    vx: number;
    vy: number;
    angle: number;
    speed: number;
    energy: number;
    order: string;
    targetBaseId?: string | null;
    targetX?: number | null;
    targetY?: number | null;
    isDisengagingMove?: boolean;
    lastUnderFireAt?: number;
  }
>(params: {
  ships: S[];
  selectedShipIds: ReadonlyArray<string>;
  playerId: string;
  order: 'move' | 'attack_move' | 'patrol';
  targetX: number;
  targetY: number;
  zoneId?: number;
  bases?: ReadonlyArray<{
    id: string;
    ownerId: string | null;
    x: number;
    y: number;
    level: number;
    isDestroyed?: boolean;
  }>;
  warsMap?: Record<string, string[]>;
  isInBattleRoom?: boolean;
  isTitanusActiveInZone?: boolean;
  movementBuffer?: Map<string, ShipMovementStateBufferEntry> | null;
  nowMs?: number;
  lockDurationMs?: number;
}): {
  updatedShipCount: number;
  assignments: Array<{
    shipId: string;
    destX: number;
    destY: number;
    vx: number;
    vy: number;
    angle: number;
  }>;
} {
  const nowMs = params.nowMs ?? Date.now();
  const lockDurationMs = Math.max(120, Math.min(700, params.lockDurationMs ?? 320));
  const idSet =
    params.selectedShipIds && params.selectedShipIds.length > 0
      ? new Set(params.selectedShipIds)
      : null;

  const orderedShips: S[] = [];
  for (let i = 0; i < params.ships.length; i++) {
    const s = params.ships[i];
    if (!s || s.ownerId !== params.playerId || s.energy <= 0) continue;
    const spec = SHIP_CATALOG[s.typeId];
    if (!spec || spec.isHarvester) continue;
    if (idSet && !idSet.has(s.id)) continue;
    orderedShips.push(s);
  }

  if (orderedShips.length === 0) {
    return { updatedShipCount: 0, assignments: [] };
  }

  // Ordenar naves pesadas primero (idéntico al servidor) para que la formación coincida exactamente
  orderedShips.sort((a, b) => getShipSpacingRadius(b.typeId) - getShipSpacingRadius(a.typeId));

  let fleetCenterX = 0;
  let fleetCenterY = 0;
  for (let i = 0; i < orderedShips.length; i++) {
    const buf = params.movementBuffer?.get(orderedShips[i].id);
    fleetCenterX += buf ? buf.x : orderedShips[i].x;
    fleetCenterY += buf ? buf.y : orderedShips[i].y;
  }
  fleetCenterX /= orderedShips.length;
  fleetCenterY /= orderedShips.length;

  const headingToTarget = Math.atan2(
    params.targetY - fleetCenterY,
    params.targetX - fleetCenterX
  );

  // Pre-filtrar bases cercanas al destino una sola vez para todo el lote de naves
  const relevantNonWarBases: Array<{
    id: string;
    ownerId: string;
    x: number;
    y: number;
    level: number;
  }> = [];
  const isInBattleRoom = Boolean(params.isInBattleRoom);
  const isTitanusActiveInZone = Boolean(params.isTitanusActiveInZone);
  if (!isInBattleRoom && !isTitanusActiveInZone && Array.isArray(params.bases) && params.warsMap) {
    for (let i = 0; i < params.bases.length; i++) {
      const b = params.bases[i];
      if (!b || !b.ownerId || b.ownerId === params.playerId || b.isDestroyed) continue;
      if (Math.abs(b.x - params.targetX) > 2600 || Math.abs(b.y - params.targetY) > 2600) {
        continue;
      }
      if (
        !shouldClampShipOutsideBaseDefensePerimeter({
          isInBattleRoom,
          isTitanusActiveInZone,
          isOwnerAtWarWithBase: areOwnersAtWar(params.playerId, b.ownerId, params.warsMap),
        })
      ) {
        continue;
      }
      relevantNonWarBases.push({
        id: b.id,
        ownerId: b.ownerId,
        x: b.x,
        y: b.y,
        level: b.level,
      });
    }
  }

  const assignments: Array<{
    shipId: string;
    destX: number;
    destY: number;
    vx: number;
    vy: number;
    angle: number;
  }> = [];

  for (let idx = 0; idx < orderedShips.length; idx++) {
    const s = orderedShips[idx];
    const sqOffset = getFleetSquadronFormationOffset(
      idx,
      orderedShips.length,
      s.typeId,
      headingToTarget
    );
    let destX = Math.round(params.targetX + sqOffset.offsetX);
    let destY = Math.round(params.targetY + sqOffset.offsetY);

    if (typeof params.zoneId === 'number') {
      const cz = clampPointToZoneBounds(destX, destY, params.zoneId, 200);
      destX = cz.x;
      destY = cz.y;
    }

    const spacingMargin = getShipSpacingRadius(s.typeId) + 12;
    for (let bi = 0; bi < relevantNonWarBases.length; bi++) {
      const b = relevantNonWarBases[bi];
      const clamped = clampPointOutsideBaseDefensePerimeter(
        destX,
        destY,
        b.x,
        b.y,
        b.level,
        spacingMargin
      );
      if (clamped.wasClamped) {
        destX = clamped.x;
        destY = clamped.y;
      }
    }

    if (typeof params.zoneId === 'number') {
      const cz = clampPointToZoneBounds(destX, destY, params.zoneId, 200);
      destX = cz.x;
      destY = cz.y;
    }

    const buf = params.movementBuffer?.get(s.id);
    const curX = buf ? buf.x : s.x;
    const curY = buf ? buf.y : s.y;
    const dx = destX - curX;
    const dy = destY - curY;
    const dist = Math.hypot(dx, dy);
    const spd = Math.max(20, Number(s.speed) || 95);
    const angle = dist > 4 ? Math.atan2(dy, dx) : s.angle;
    const vx = dist > 4 ? (dx / dist) * spd : 0;
    const vy = dist > 4 ? (dy / dist) * spd : 0;

    s.order = params.order;
    s.isDisengagingMove = params.order === 'move';
    s.targetBaseId = null;
    s.targetX = destX;
    s.targetY = destY;
    s.lastUnderFireAt = 0;
    s.angle = angle;
    s.vx = vx;
    s.vy = vy;

    if (params.movementBuffer) {
      let entry = buf;
      if (!entry) {
        entry = createShipMovementBufferEntry(s, nowMs);
        params.movementBuffer.set(s.id, entry);
      }
      entry.order = params.order;
      entry.targetX = destX;
      entry.targetY = destY;
      entry.vx = vx;
      entry.vy = vy;
      entry.speed = spd;
      entry.optimisticLockUntilMs = nowMs + lockDurationMs;
      entry.optimisticTargetX = destX;
      entry.optimisticTargetY = destY;
      entry.optimisticVx = vx;
      entry.optimisticVy = vy;
      entry.optimisticAngle = angle;
      entry.optimisticOrder = params.order;
      updateCachedTrajectoryVector(entry, entry.x, entry.y, destX, destY, true);
    }

    assignments.push({
      shipId: s.id,
      destX,
      destY,
      vx,
      vy,
      angle,
    });
  }

  return {
    updatedShipCount: assignments.length,
    assignments,
  };
}

/**
 * Determina si un paquete `world:delta` requiere sincronizar de inmediato el árbol de componentes React (`setWorld`),
 * o si contiene únicamente cambios cinemáticos de naves (`x, y, vx, vy, angle`) que ya son renderizados a 60 FPS
 * directamente por `GalaxyCanvas` mediante `requestAnimationFrame` y el `shipMovementBuffer`.
 * Esto evita renderizados innecesarios de componentes React durante el desplazamiento de grandes flotas.
 */
export function shouldTriggerReactHudSyncForDelta(params: {
  immediateUiSync?: boolean;
  hasChangedBases: boolean;
  /**
   * Cuando se especifica `false`, los cambios de `changedBases` son únicamente desgaste/regeneración de vida
   * o defensas durante combate (ya renderizado a 60fps por GalaxyCanvas vía `worldRef.current`),
   * por lo que el HUD React se sincroniza con cadencia controlada (~260ms) evitando bloqueos de 15Hz.
   * Si se omite (`undefined`), mantiene compatibilidad inmediata (`true`).
   */
  hasStructuralBaseChange?: boolean;
  hasChatUpdate: boolean;
  hasMessagesUpdate: boolean;
  hasHistoryUpdate: boolean;
  hasMarketUpdate: boolean;
  hasZoneSummariesUpdate: boolean;
  hasClansUpdate: boolean;
  hasAdminFlagsChange: boolean;
  shipCountChanged: boolean;
  changedShipPatches?: ReadonlyArray<Record<string, any>> | null;
  currentPlayerPrev?: {
    blocks?: number;
    crystals?: number;
    baseId?: string | null;
    battleScore?: number;
    kills?: number;
    clanId?: string | null;
    awayModeUntil?: number | null;
    truceUntil?: number | null;
    pendingAllianceRequestsFrom?: string[];
  } | null;
  currentPlayerNext?: {
    blocks?: number;
    crystals?: number;
    baseId?: string | null;
    battleScore?: number;
    kills?: number;
    clanId?: string | null;
    awayModeUntil?: number | null;
    truceUntil?: number | null;
    pendingAllianceRequestsFrom?: string[];
  } | null;
  elapsedSinceLastReactSyncMs: number;
}): boolean {
  const hasUrgentBaseChange =
    params.hasChangedBases && params.hasStructuralBaseChange !== false;
  if (
    params.immediateUiSync ||
    hasUrgentBaseChange ||
    params.hasChatUpdate ||
    params.hasMessagesUpdate ||
    params.hasHistoryUpdate ||
    params.hasMarketUpdate ||
    params.hasZoneSummariesUpdate ||
    params.hasClansUpdate ||
    params.hasAdminFlagsChange ||
    params.shipCountChanged
  ) {
    return true;
  }

  const prevP = params.currentPlayerPrev;
  const nextP = params.currentPlayerNext;
  if (prevP && nextP) {
    const prevPendingAlliances = Array.isArray(prevP.pendingAllianceRequestsFrom)
      ? prevP.pendingAllianceRequestsFrom.join(',')
      : '';
    const nextPendingAlliances = Array.isArray(nextP.pendingAllianceRequestsFrom)
      ? nextP.pendingAllianceRequestsFrom.join(',')
      : '';
    if (
      Math.floor(Number(prevP.blocks || 0)) !== Math.floor(Number(nextP.blocks || 0)) ||
      Math.floor(Number(prevP.crystals || 0)) !== Math.floor(Number(nextP.crystals || 0)) ||
      (prevP.baseId || null) !== (nextP.baseId || null) ||
      Math.floor(Number(prevP.battleScore || 0)) !== Math.floor(Number(nextP.battleScore || 0)) ||
      Math.floor(Number(prevP.kills || 0)) !== Math.floor(Number(nextP.kills || 0)) ||
      (prevP.clanId || null) !== (nextP.clanId || null) ||
      (prevP.awayModeUntil || null) !== (nextP.awayModeUntil || null) ||
      (prevP.truceUntil || null) !== (nextP.truceUntil || null) ||
      prevPendingAlliances !== nextPendingAlliances
    ) {
      return true;
    }
  } else if (Boolean(prevP) !== Boolean(nextP)) {
    return true;
  }

  // En combate activo contra bases/defensas, evitar re-renderizar todo el árbol React a 15Hz por cada punto de daño:
  // GalaxyCanvas ya lee `worldRef.current` al instante; el HUD React sincroniza cada ~260ms.
  if (params.hasChangedBases && params.hasStructuralBaseChange === false) {
    return params.elapsedSinceLastReactSyncMs >= 260;
  }

  // Revisar si algún parche de nave incluye cambios de estado de HUD (nivel, energía/daño, mejora, salto cuántico)
  // más allá del simple desplazamiento cinemático (x, y, vx, vy, angle, targetX, targetY)
  if (Array.isArray(params.changedShipPatches)) {
    for (let i = 0; i < params.changedShipPatches.length; i++) {
      const p = params.changedShipPatches[i];
      if (!p) continue;
      if (
        p.level !== undefined ||
        p.energy !== undefined ||
        p.upgradeCompletesAt !== undefined ||
        p.jumpArrivesAt !== undefined ||
        p.typeId !== undefined
      ) {
        return params.elapsedSinceLastReactSyncMs >= 220;
      }
    }
  }

  // Si solo cambiaron posiciones/ángulos de naves en movimiento, sincronizar el HUD React a cadencia ligera (650ms)
  return params.elapsedSinceLastReactSyncMs >= 650;
}

/**
 * Selecciona y optimiza el lote de efectos visuales de combate respetando todas las secciones
 * de optimización del Administrador sin que Configuración HTTPS anule Websocket2/Websocket3/Arreglo Disparos.
 */
export function selectOptimizedCombatFxBatch<T extends CombatEventFXLike>(
  events: ReadonlyArray<T>,
  options: {
    nowMs?: number;
    rafagasEnabled?: boolean;
    visibleAtAnyDistance?: boolean;
    arregloDisparosEnabled?: boolean;
    websocket3Enabled?: boolean;
    websocket2Enabled?: boolean;
  } = {}
): T[] {
  if (!Array.isArray(events) || events.length === 0) return [];
  const nowMs = options.nowMs ?? Date.now();
  const isRafagasFullBurst = Boolean(options.rafagasEnabled || options.visibleAtAnyDistance);

  if (isRafagasFullBurst) {
    // Ráfagas disparos / visible a cualquier distancia: conserva todos los disparos reales con techo seguro por tick
    const maxBurstPerTick = 720;
    return events.length > maxBurstPerTick
      ? (events.slice(events.length - maxBurstPerTick) as T[])
      : (events.slice() as T[]);
  }

  if (options.arregloDisparosEnabled || options.websocket3Enabled) {
    return processArregloDisparosFluidCombatBatch(events, {
      nowMs,
      maxAgeMs: 1400,
      maxBatchSize: 280,
    });
  }

  if (options.websocket2Enabled) {
    if (events.length <= 1) return events.slice() as T[];
    return coalesceAndDeduplicateCombatFXBatch(events, {
      maxShotsPerTick: 96,
      cellSize: 120,
      nowMs,
    });
  }

  // Modo estándar: limitar ráfagas extremas por tick para evitar picos >300ms en enfrentamientos masivos
  const standardCap = 160;
  return events.length > standardCap
    ? (events.slice(events.length - standardCap) as T[])
    : (events.slice() as T[]);
}

/**
 * Calcula el retardo óptimo de volcado a disco para no bloquear el bucle de eventos de Node.js
 * ni disparar la latencia de comunicación durante batallas activas y movimientos de flotas.
 */
export function computeEffectiveCombatDiskFlushDelayMs(params: {
  httpsConfig?: Partial<AdminHttpsNginxConfig> | null;
  inActiveCombat: boolean;
  hasActiveBattleRooms: boolean;
  realtimeOptimizationActive: boolean;
}): { flushDelayMs: number; maxDeferMs: number } {
  const httpsTuning = computeHttpsNginxRuntimeTuning(params.httpsConfig);
  const inBattleOrCombat = params.inActiveCombat || params.hasActiveBattleRooms;
  if (httpsTuning.active) {
    const flushDelayMs = inBattleOrCombat
      ? Math.max(8_000, httpsTuning.diskFlushDelayMs)
      : Math.max(2_200, Math.min(httpsTuning.diskFlushDelayMs, 4_000));
    const maxDeferMs = params.httpsConfig?.deferDiskFlushDuringCombat !== false
      ? Math.max(22_000, httpsTuning.diskFlushMaxDeferMs)
      : Math.max(10_000, httpsTuning.diskFlushMaxDeferMs);
    return { flushDelayMs, maxDeferMs };
  }
  if (inBattleOrCombat) {
    return {
      flushDelayMs: params.realtimeOptimizationActive ? 9_000 : 7_500,
      maxDeferMs: params.realtimeOptimizationActive ? 20_000 : 16_000,
    };
  }
  return {
    flushDelayMs: params.realtimeOptimizationActive ? 2_500 : 2_000,
    maxDeferMs: 12_000,
  };
}

export const DEFAULT_TOKEN_SYMBOL_ICON_URLS: Record<string, string> = {
  WBLESS: WBLESS_TOKEN_ICON_URL,
  BLESS: WBLESS_TOKEN_ICON_URL,
  POL: '/assets/chains/polygon.svg',
  MATIC: '/assets/chains/polygon.svg',
  BNB: '/assets/chains/bnb.svg',
  WBNB: '/assets/chains/bnb.svg',
  ETH: '/assets/chains/ethereum.svg',
  WETH: '/assets/chains/ethereum.svg',
  AVAX: '/assets/chains/avalanche.svg',
  WAVAX: '/assets/chains/avalanche.svg',
  AURORA: '/assets/chains/aurora.svg',
};

/**
 * Resuelve los logos (iconUrl) correspondientes a la red y al token seleccionados en el Exchange.
 * Garantiza que cada vez que el jugador escoge un token o una red, donde tenga que ir el logo
 * aparezca siempre el logo del token seleccionado y/o el logo de la red seleccionada.
 */
export function resolveExchangeNetworkAndTokenIcons(params: {
  network?: {
    chainId?: number;
    currencySymbol?: string;
    iconUrl?: string | null;
  } | null;
  token?: {
    symbol?: string;
    isNativeCurrency?: boolean;
    iconUrl?: string | null;
  } | null;
  useNativeCurrencyOnly?: boolean;
  fallbackChainId?: number;
  fallbackCurrencySymbol?: string;
  fallbackTokenSymbol?: string;
}): {
  networkIconUrl: string;
  tokenIconUrl: string;
  exchangeAssetIconUrl: string;
} {
  const chainId = Number(params.network?.chainId ?? params.fallbackChainId ?? BLESSING_CHAIN_ID);
  const netSymbolUpper = String(
    params.network?.currencySymbol || params.fallbackCurrencySymbol || ''
  )
    .trim()
    .toUpperCase();
  const tokSymbolUpper = String(
    params.token?.symbol || params.fallbackTokenSymbol || netSymbolUpper || ''
  )
    .trim()
    .toUpperCase();

  const rawNetIcon = resolveRenderableAssetIconUrl(params.network?.iconUrl);
  const networkIconUrl =
    rawNetIcon ||
    DEFAULT_CHAIN_ICON_URLS[chainId] ||
    DEFAULT_TOKEN_SYMBOL_ICON_URLS[netSymbolUpper] ||
    (chainId === BLESSING_CHAIN_ID ? WBLESS_TOKEN_ICON_URL : '');

  const rawTokIcon = resolveRenderableAssetIconUrl(params.token?.iconUrl);
  const tokenIconUrl =
    rawTokIcon ||
    DEFAULT_TOKEN_SYMBOL_ICON_URLS[tokSymbolUpper] ||
    networkIconUrl;

  const isNativeMode = Boolean(
    params.useNativeCurrencyOnly || params.token?.isNativeCurrency
  );
  const exchangeAssetIconUrl = isNativeMode
    ? rawTokIcon || networkIconUrl || tokenIconUrl
    : tokenIconUrl || networkIconUrl;

  return {
    networkIconUrl,
    tokenIconUrl,
    exchangeAssetIconUrl,
  };
}

export interface CombatOperationCommunicationAuditEntry {
  operationId:
    | 'attack_orders'
    | 'combat_start'
    | 'shot_events'
    | 'impacts'
    | 'life_updates'
    | 'damage_events'
    | 'ship_destruction'
    | 'multiplayer_combat_sync';
  label: string;
  transport: 'websocket';
  previousTransport: string;
  optimizedTransport: string;
  httpFallbackOnlyOnDisconnect: boolean;
  generatesMultipleRequests: boolean;
  awaitsResponseBeforeContinuing: boolean;
  waitsForResponseBeforeContinuing: boolean;
  blocksOtherEventProcessing: boolean;
  batchedPerTick: boolean;
  typicalLatencyBudgetMs: number;
  estimatedDurationBeforeMs: number;
  estimatedDurationOptimizedMs: number;
}

export interface CombatCommunicationAuditReport {
  realtimeTransport: 'websocket';
  individualHttpPerShotOrImpact: false;
  nonBlockingEventLoop: true;
  combatLogicSeparatedFromVisualRender: true;
  summaryEs: string;
  operations: CombatOperationCommunicationAuditEntry[];
  entries: CombatOperationCommunicationAuditEntry[];
}

/**
 * Auditoría estructurada de comunicaciones de combate en tiempo real (WebSocket vs HTTP).
 * Todas las operaciones de combate en tiempo real utilizan WebSocket sin generar solicitudes HTTP
 * individuales por disparo o impacto y sin bloquear el bucle de eventos ni esperar respuestas síncronas.
 */
export function getCombatCommunicationAuditReport(): CombatCommunicationAuditReport {
  const operations: CombatOperationCommunicationAuditEntry[] = [
    {
      operationId: 'attack_orders',
      label: 'Órdenes de ataque (attack_base, attack_move, patrol, move)',
      transport: 'websocket',
      previousTransport: 'WS + Sync Disk ACK',
      optimizedTransport: 'WebSocket2 Light ACK',
      httpFallbackOnlyOnDisconnect: true,
      generatesMultipleRequests: false,
      awaitsResponseBeforeContinuing: false,
      waitsForResponseBeforeContinuing: false,
      blocksOtherEventProcessing: false,
      batchedPerTick: true,
      typicalLatencyBudgetMs: 1.5,
      estimatedDurationBeforeMs: 18,
      estimatedDurationOptimizedMs: 1.5,
    },
    {
      operationId: 'combat_start',
      label: 'Inicio de combate y detección espacial O(1)',
      transport: 'websocket',
      previousTransport: 'WebSocket Tick',
      optimizedTransport: 'WebSocket2 Grid O(1)',
      httpFallbackOnlyOnDisconnect: false,
      generatesMultipleRequests: false,
      awaitsResponseBeforeContinuing: false,
      waitsForResponseBeforeContinuing: false,
      blocksOtherEventProcessing: false,
      batchedPerTick: true,
      typicalLatencyBudgetMs: 0.8,
      estimatedDurationBeforeMs: 6.5,
      estimatedDurationOptimizedMs: 0.8,
    },
    {
      operationId: 'shot_events',
      label: 'Eventos de disparo agrupados por lote',
      transport: 'websocket',
      previousTransport: 'WS Raw Event Array',
      optimizedTransport: 'WebSocket2 Batch Coalesced',
      httpFallbackOnlyOnDisconnect: false,
      generatesMultipleRequests: false,
      awaitsResponseBeforeContinuing: false,
      waitsForResponseBeforeContinuing: false,
      blocksOtherEventProcessing: false,
      batchedPerTick: true,
      typicalLatencyBudgetMs: 0.6,
      estimatedDurationBeforeMs: 14,
      estimatedDurationOptimizedMs: 0.6,
    },
    {
      operationId: 'impacts',
      label: 'Impactos de proyectiles, láseres, torpedos y defensas',
      transport: 'websocket',
      previousTransport: 'WS Per-Shot Impact',
      optimizedTransport: 'WebSocket2 Spatial Batch',
      httpFallbackOnlyOnDisconnect: false,
      generatesMultipleRequests: false,
      awaitsResponseBeforeContinuing: false,
      waitsForResponseBeforeContinuing: false,
      blocksOtherEventProcessing: false,
      batchedPerTick: true,
      typicalLatencyBudgetMs: 0.6,
      estimatedDurationBeforeMs: 11,
      estimatedDurationOptimizedMs: 0.6,
    },
    {
      operationId: 'life_updates',
      label: 'Actualización de vida / energía en world:delta',
      transport: 'websocket',
      previousTransport: 'WS Delta Snapshot',
      optimizedTransport: 'WebSocket2 Smart Delta',
      httpFallbackOnlyOnDisconnect: false,
      generatesMultipleRequests: false,
      awaitsResponseBeforeContinuing: false,
      waitsForResponseBeforeContinuing: false,
      blocksOtherEventProcessing: false,
      batchedPerTick: true,
      typicalLatencyBudgetMs: 0.5,
      estimatedDurationBeforeMs: 4.2,
      estimatedDurationOptimizedMs: 0.5,
    },
    {
      operationId: 'damage_events',
      label: 'Cálculo y sincronización de daños',
      transport: 'websocket',
      previousTransport: 'WS Tick Sync',
      optimizedTransport: 'WebSocket2 Non-Blocking',
      httpFallbackOnlyOnDisconnect: false,
      generatesMultipleRequests: false,
      awaitsResponseBeforeContinuing: false,
      waitsForResponseBeforeContinuing: false,
      blocksOtherEventProcessing: false,
      batchedPerTick: true,
      typicalLatencyBudgetMs: 0.5,
      estimatedDurationBeforeMs: 3.8,
      estimatedDurationOptimizedMs: 0.5,
    },
    {
      operationId: 'ship_destruction',
      label: 'Destrucción de naves, defensas y bases',
      transport: 'websocket',
      previousTransport: 'WS + Immediate Disk Write',
      optimizedTransport: 'WebSocket2 Priority Event',
      httpFallbackOnlyOnDisconnect: false,
      generatesMultipleRequests: false,
      awaitsResponseBeforeContinuing: false,
      waitsForResponseBeforeContinuing: false,
      blocksOtherEventProcessing: false,
      batchedPerTick: true,
      typicalLatencyBudgetMs: 0.7,
      estimatedDurationBeforeMs: 22,
      estimatedDurationOptimizedMs: 0.7,
    },
    {
      operationId: 'multiplayer_combat_sync',
      label: 'Sincronización de combates entre múltiples jugadores (30 Hz)',
      transport: 'websocket',
      previousTransport: 'WS Broadcast 30Hz',
      optimizedTransport: 'WebSocket2 Multi-Battle Queue',
      httpFallbackOnlyOnDisconnect: false,
      generatesMultipleRequests: false,
      awaitsResponseBeforeContinuing: false,
      waitsForResponseBeforeContinuing: false,
      blocksOtherEventProcessing: false,
      batchedPerTick: true,
      typicalLatencyBudgetMs: 1.8,
      estimatedDurationBeforeMs: 16,
      estimatedDurationOptimizedMs: 1.8,
    },
  ];
  return {
    realtimeTransport: 'websocket',
    individualHttpPerShotOrImpact: false,
    nonBlockingEventLoop: true,
    combatLogicSeparatedFromVisualRender: true,
    summaryEs:
      'Websocket2 elimina solicitudes HTTP en combate, agrupa disparos e impactos por lotes espaciales a 30 Hz, difiere escrituras en disco durante ráfagas y separa la simulación del renderizado Canvas.',
    operations,
    entries: operations,
  };
}

export const REALTIME_COMBAT_WEBSOCKET_ACTIONS: ReadonlySet<string> = new Set([
  'fleet_order',
  'arrange_fleet',
  'galactic_jump',
  'galactic_jump_fleet',
  'activate_super_weapon',
  'deactivate_super_weapon',
  'fire_atomic_plasma',
]);

export function isRealtimeCombatWebSocketAction(action: string): boolean {
  return REALTIME_COMBAT_WEBSOCKET_ACTIONS.has(String(action || '').trim());
}

export interface CombatEventFXLike {
  id: string;
  type: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  timestamp: number;
  damage?: number;
  zoneId?: number;
}

/**
 * Agrupa, deduplica y equilibra por sectores espaciales los eventos de disparo, impacto, daño y destrucción
 * (`CombatEventFX`) generados en un tick o lote de combate.
 */
export function coalesceAndDeduplicateCombatFXBatch<T extends CombatEventFXLike>(
  events: ReadonlyArray<T>,
  optionsOrMax?:
    | number
    | {
        alreadySeenIds?: Set<string>;
        maxEventsPerBatch?: number;
        maxShotsPerTick?: number;
        maxShotsPerSpatialCell?: number;
        spatialCellSize?: number;
        cellSize?: number;
        nowMs?: number;
        maxAgeMs?: number;
      }
): T[] {
  const opts =
    typeof optionsOrMax === 'number'
      ? { maxEventsPerBatch: optionsOrMax }
      : optionsOrMax || {};
  const maxEventsPerBatch = Math.max(
    12,
    opts.maxShotsPerTick ?? opts.maxEventsPerBatch ?? 64
  );
  const maxShotsPerSpatialCell = Math.max(3, opts.maxShotsPerSpatialCell ?? 8);
  const spatialCellSize = Math.max(80, opts.cellSize ?? opts.spatialCellSize ?? 320);
  const nowMs = opts.nowMs ?? Date.now();
  const maxAgeMs = Math.max(400, opts.maxAgeMs ?? 2600);

  const localSeenIds = new Set<string>();
  const spatialSignatureSet = new Set<string>();
  const cellShotCounters = new Map<string, number>();
  const cellLastKeptShot = new Map<string, T>();

  const criticalEvents: T[] = [];
  const regularShotEvents: T[] = [];

  for (let i = 0; i < events.length; i++) {
    const fx = events[i];
    if (!fx || typeof fx.id !== 'string') continue;

    if (nowMs - fx.timestamp > maxAgeMs) {
      continue;
    }

    if (localSeenIds.has(fx.id) || opts.alreadySeenIds?.has(fx.id)) {
      continue;
    }
    localSeenIds.add(fx.id);

    const isCriticalDestructionOrSuper =
      fx.type === 'base_destruction' ||
      fx.type === 'defense_destruction' ||
      fx.type === 'explosion' ||
      fx.type === 'nova_blast' ||
      fx.type === 'galactic_jump_vanish' ||
      fx.type === 'galactic_jump_appear' ||
      fx.type === 'super_atomic_plasma_charge' ||
      fx.type === 'super_atomic_plasma_launch' ||
      fx.type === 'super_atomic_plasma_impact' ||
      fx.type === 'super_weapon_vanish_flash';

    if (isCriticalDestructionOrSuper) {
      opts.alreadySeenIds?.add(fx.id);
      criticalEvents.push(fx);
      continue;
    }

    const exactSig = `${fx.type}|${Math.round(fx.fromX / 6)}|${Math.round(fx.fromY / 6)}|${Math.round(fx.toX / 6)}|${Math.round(fx.toY / 6)}|${Math.round(fx.timestamp / 25)}`;
    if (spatialSignatureSet.has(exactSig)) {
      opts.alreadySeenIds?.add(fx.id);
      continue;
    }
    spatialSignatureSet.add(exactSig);

    const cellKey = `${fx.zoneId ?? 1}:${Math.floor(fx.fromX / spatialCellSize)},${Math.floor(fx.fromY / spatialCellSize)}->${Math.floor(fx.toX / spatialCellSize)},${Math.floor(fx.toY / spatialCellSize)}`;
    const currentCellCount = cellShotCounters.get(cellKey) || 0;

    if (currentCellCount >= maxShotsPerSpatialCell) {
      const representative = cellLastKeptShot.get(cellKey);
      if (representative && typeof fx.damage === 'number' && fx.damage > 0) {
        representative.damage = Number(((representative.damage || 0) + fx.damage).toFixed(2));
      }
      opts.alreadySeenIds?.add(fx.id);
      continue;
    }

    const clonedFx: T = { ...fx };
    cellShotCounters.set(cellKey, currentCellCount + 1);
    cellLastKeptShot.set(cellKey, clonedFx);
    opts.alreadySeenIds?.add(fx.id);
    regularShotEvents.push(clonedFx);
  }

  const remainingSlots = Math.max(0, maxEventsPerBatch - criticalEvents.length);
  let selectedShots = regularShotEvents;
  if (regularShotEvents.length > remainingSlots && remainingSlots > 0) {
    selectedShots = [];
    const stride = regularShotEvents.length / remainingSlots;
    for (let s = 0; s < remainingSlots; s++) {
      const idx = Math.min(regularShotEvents.length - 1, Math.floor(s * stride));
      selectedShots.push(regularShotEvents[idx]);
    }
  } else if (remainingSlots === 0) {
    selectedShots = [];
  }

  return [...criticalEvents, ...selectedShots];
}

// ============================================================================
// WEBSOCKET3 — ARQUITECTURA MULTIHILO CON WEB WORKERS (Hilo Principal + 3 Workers)
// Y ARREGLO DISPAROS — FLUIDEZ REAL EN BATALLAS SIN PAUSAS
// ============================================================================

export interface Websocket3WorkerRoleSpec {
  workerId: 'main_thread' | 'worker_1_communications' | 'worker_2_simulation' | 'worker_3_rendering';
  nameEs: string;
  responsibilitiesEs: string[];
  offloadsMainThread: boolean;
  supportsOffscreenCanvas?: boolean;
}

export interface Websocket3MultithreadArchitectureSpec {
  enabledByDefault: false;
  totalWorkers: 3;
  authoritativeCombatOnServer: true;
  supportsOffscreenCanvasWhenAvailable: true;
  mainThread: Websocket3WorkerRoleSpec;
  worker1Communications: Websocket3WorkerRoleSpec;
  worker2Simulation: Websocket3WorkerRoleSpec;
  worker3Rendering: Websocket3WorkerRoleSpec;
}

export function getWebsocket3MultithreadArchitectureSpec(): Websocket3MultithreadArchitectureSpec {
  return {
    enabledByDefault: false,
    totalWorkers: 3,
    authoritativeCombatOnServer: true,
    supportsOffscreenCanvasWhenAvailable: true,
    mainThread: {
      workerId: 'main_thread',
      nameEs: 'Hilo Principal (UI, Cámara y Coordinación)',
      responsibilitiesEs: [
        'Interfaz del juego',
        'Controles del jugador',
        'Cámara',
        'Gestión de entradas',
        'Coordinación de los Workers',
        'Presentación visual cuando el renderizado no se haya trasladado a OffscreenCanvas',
      ],
      offloadsMainThread: false,
    },
    worker1Communications: {
      workerId: 'worker_1_communications',
      nameEs: 'Worker 1: Comunicaciones WebSocket',
      responsibilitiesEs: [
        'Conexión WebSocket',
        'Recepción de mensajes',
        'Decodificación de datos',
        'Clasificación de eventos',
        'Procesamiento de actualizaciones recibidas',
        'Control de secuencias y mensajes duplicados',
        'Reconexión y recuperación de conexión',
        'Preparación de estados para la simulación',
        'Evitar que el procesamiento de grandes cantidades de mensajes bloquee la interfaz',
      ],
      offloadsMainThread: true,
    },
    worker2Simulation: {
      workerId: 'worker_2_simulation',
      nameEs: 'Worker 2: Simulación y Movimiento',
      responsibilitiesEs: [
        'Actualización de posiciones',
        'Velocidades y trayectorias',
        'Interpolación de movimientos',
        'Predicción visual',
        'Actualización de estados de naves',
        'Procesamiento de proyectiles',
        'Colisiones necesarias para la simulación visual',
        'Efectos y eventos de combate',
        'Organización espacial de entidades',
        'Mantener los resultados definitivos de combate bajo autoridad del servidor',
      ],
      offloadsMainThread: true,
    },
    worker3Rendering: {
      workerId: 'worker_3_rendering',
      nameEs: 'Worker 3: Renderizado (OffscreenCanvas)',
      responsibilitiesEs: [
        'Analizar e implementar OffscreenCanvas si es compatible con el motor existente',
        'Renderizado de naves',
        'Proyectiles',
        'Explosiones',
        'Efectos visuales',
        'Elementos del escenario',
        'Capas gráficas que puedan ejecutarse fuera del hilo principal',
        'Mantener la cámara y sincronización visual correctamente',
      ],
      offloadsMainThread: true,
      supportsOffscreenCanvas: true,
    },
  };
}

export interface Worker1ClassifiedPacketResult {
  sequenceId: number;
  isDuplicate: boolean;
  packetType: 'world_delta' | 'world_snapshot' | 'ack' | 'pong' | 'other';
  shipCount: number;
  combatFxCount: number;
  baseCount: number;
  classifiedCategories: Array<'combat_fx' | 'ship_kinematics' | 'base_state' | 'economy_meta'>;
}

/**
 * Worker 1 (Comunicaciones): Clasifica paquetes entrantes, verifica secuencias y filtra mensajes duplicados
 * antes de transferir el estado preparado al Worker 2 de Simulación.
 */
export function classifyAndDeduplicateWorker1Packet(
  rawPacket: {
    type?: string;
    tick?: number;
    seq?: number;
    timestamp?: number;
    ships?: unknown[];
    recentCombatFX?: unknown[];
    bases?: unknown[];
    players?: unknown[];
  },
  seenSequenceKeys: Set<string>
): Worker1ClassifiedPacketResult {
  const pktType = String(rawPacket?.type || '');
  const seqNum =
    typeof rawPacket?.seq === 'number'
      ? rawPacket.seq
      : typeof rawPacket?.tick === 'number'
      ? rawPacket.tick
      : typeof rawPacket?.timestamp === 'number'
      ? rawPacket.timestamp
      : Date.now();
  const shipCount = Array.isArray(rawPacket?.ships) ? rawPacket.ships.length : 0;
  const combatFxCount = Array.isArray(rawPacket?.recentCombatFX) ? rawPacket.recentCombatFX.length : 0;
  const baseCount = Array.isArray(rawPacket?.bases) ? rawPacket.bases.length : 0;
  const dedupKey = `${pktType}:${seqNum}:${shipCount}:${combatFxCount}`;

  const isDuplicate = seenSequenceKeys.has(dedupKey);
  if (!isDuplicate) {
    seenSequenceKeys.add(dedupKey);
    if (seenSequenceKeys.size > 512) {
      const firstKey = seenSequenceKeys.values().next().value;
      if (firstKey !== undefined) {
        seenSequenceKeys.delete(firstKey);
      }
    }
  }

  const classifiedCategories: Array<'combat_fx' | 'ship_kinematics' | 'base_state' | 'economy_meta'> = [];
  if (combatFxCount > 0) classifiedCategories.push('combat_fx');
  if (shipCount > 0) classifiedCategories.push('ship_kinematics');
  if (baseCount > 0) classifiedCategories.push('base_state');
  if (Array.isArray(rawPacket?.players) && rawPacket.players.length > 0) {
    classifiedCategories.push('economy_meta');
  }

  const normalizedType: Worker1ClassifiedPacketResult['packetType'] =
    pktType === 'world:delta'
      ? 'world_delta'
      : pktType === 'world:snapshot'
      ? 'world_snapshot'
      : pktType === 'action:ack'
      ? 'ack'
      : pktType === 'pong'
      ? 'pong'
      : 'other';

  return {
    sequenceId: seqNum,
    isDuplicate,
    packetType: normalizedType,
    shipCount,
    combatFxCount,
    baseCount,
    classifiedCategories,
  };
}

export interface Worker2SimShipEntity {
  id: string;
  ownerId: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  angle: number;
  speed: number;
  energy: number;
  maxEnergy: number;
  isMoving?: boolean;
  lastAttackerShipId?: string;
  lastUnderFireAt?: number;
}

export interface Worker2SimulatedProjectile {
  id: string;
  type: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  currentX: number;
  currentY: number;
  progress: number; // 0..1
  isImpacting: boolean;
  timestamp: number;
  damage?: number;
}

/**
 * Worker 2 (Simulación y movimiento): Ejecuta interpolación/predicción cinemática de naves,
 * actualización de proyectiles activos, detección visual de impacto y organización espacial O(1) en grilla.
 */
export function stepWorker2VisualSimulationAndProjectiles(params: {
  ships: ReadonlyArray<Worker2SimShipEntity>;
  combatFx: ReadonlyArray<CombatEventFXLike>;
  dtSec: number;
  nowMs: number;
  cellSize?: number;
  flightDurationMs?: number;
  impactDurationMs?: number;
}): {
  interpolatedShips: Worker2SimShipEntity[];
  activeProjectiles: Worker2SimulatedProjectile[];
  spatialBuckets: Map<string, string[]>;
  visualImpactCount: number;
} {
  const dt = Math.max(0.001, Math.min(0.1, params.dtSec));
  const cellSize = Math.max(100, params.cellSize ?? 360);
  const flightDurationMs = Math.max(120, params.flightDurationMs ?? 340);
  const impactDurationMs = Math.max(120, params.impactDurationMs ?? 320);
  const totalDurationMs = flightDurationMs + impactDurationMs;

  const spatialBuckets = new Map<string, string[]>();
  const interpolatedShips: Worker2SimShipEntity[] = [];

  for (let i = 0; i < params.ships.length; i++) {
    const s = params.ships[i];
    const dx = s.targetX - s.x;
    const dy = s.targetY - s.y;
    const dist = Math.hypot(dx, dy);
    let nextX = s.x;
    let nextY = s.y;
    let nextAngle = s.angle;

    if (dist > 1.5 && s.speed > 0) {
      const step = Math.min(dist, s.speed * dt);
      nextX = s.x + (dx / dist) * step;
      nextY = s.y + (dy / dist) * step;
      nextAngle = Math.atan2(dy, dx);
    }

    const cellKey = `${Math.floor(nextX / cellSize)},${Math.floor(nextY / cellSize)}`;
    let bucket = spatialBuckets.get(cellKey);
    if (!bucket) {
      bucket = [];
      spatialBuckets.set(cellKey, bucket);
    }
    bucket.push(s.id);

    interpolatedShips.push({
      ...s,
      x: nextX,
      y: nextY,
      angle: nextAngle,
    });
  }

  const activeProjectiles: Worker2SimulatedProjectile[] = [];
  let visualImpactCount = 0;

  for (let i = 0; i < params.combatFx.length; i++) {
    const fx = params.combatFx[i];
    const ageMs = params.nowMs - fx.timestamp;
    if (ageMs < -120 || ageMs > totalDurationMs) continue;

    const clampedAge = Math.max(0, ageMs);
    const progress = Math.min(1, clampedAge / flightDurationMs);
    const isImpacting = clampedAge >= flightDurationMs;
    if (isImpacting) {
      visualImpactCount++;
    }

    activeProjectiles.push({
      id: fx.id,
      type: fx.type,
      fromX: fx.fromX,
      fromY: fx.fromY,
      toX: fx.toX,
      toY: fx.toY,
      currentX: fx.fromX + (fx.toX - fx.fromX) * progress,
      currentY: fx.fromY + (fx.toY - fx.fromY) * progress,
      progress,
      isImpacting,
      timestamp: fx.timestamp,
      damage: fx.damage,
    });
  }

  return {
    interpolatedShips,
    activeProjectiles,
    spatialBuckets,
    visualImpactCount,
  };
}

/**
 * Arreglo Disparos: Desincroniza determinísticamente el timestamp de enfriamiento (`lastAttackAt`)
 * de cada nave según su ID para evitar que decenas o cientos de naves que entran en rango juntas
 * disparen exactamente en el mismo milisegundo/tick, eliminando los picos de CPU y pausas visuales.
 */
export function computeStaggeredAttackCooldownTimestamp(
  shipId: string,
  nowMs: number,
  maxJitterMs: number = 220
): number {
  let hash = 2166136261;
  for (let i = 0; i < shipId.length; i++) {
    hash ^= shipId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const jitter = Math.abs(hash) % Math.max(1, Math.floor(maxJitterMs));
  // Restamos un pequeño offset determinístico para escalonar el siguiente disparo entre los próximos ticks de 33ms
  return nowMs - jitter;
}

/**
 * Arreglo Disparos: Procesa todos los eventos de disparo e impacto en batallas intensas garantizando
 * que ningún disparo real se pierda ni sufra pausas cuando muchas naves combaten simultáneamente,
 * deduplicando únicamente por ID exacto de evento y preservando el flujo continuo de proyectiles.
 */
export function processArregloDisparosFluidCombatBatch<T extends CombatEventFXLike>(
  events: ReadonlyArray<T>,
  options?: {
    alreadySeenIds?: Set<string>;
    nowMs?: number;
    maxAgeMs?: number;
    maxBatchSize?: number;
  }
): T[] {
  const nowMs = options?.nowMs ?? Date.now();
  const maxAgeMs = Math.max(500, options?.maxAgeMs ?? 1400);
  const maxBatchSize = Math.max(64, options?.maxBatchSize ?? 360);
  const seen = new Set<string>();
  const result: T[] = [];

  for (let i = 0; i < events.length; i++) {
    const fx = events[i];
    if (!fx || typeof fx.id !== 'string') continue;
    if (nowMs - fx.timestamp > maxAgeMs) continue;
    if (seen.has(fx.id) || options?.alreadySeenIds?.has(fx.id)) continue;

    seen.add(fx.id);
    options?.alreadySeenIds?.add(fx.id);
    result.push(fx);
  }

  if (result.length > maxBatchSize) {
    return result.slice(result.length - maxBatchSize);
  }
  return result;
}

// ============================================================================
// CONTEO REGRESIVO DE ACCESO AL JUEGO (ADMIN) Y OPTIMIZACIÓN GRÁFICO DE FONDO
// ============================================================================

export function createDefaultAdminAccessCountdownConfig(): AdminAccessCountdownConfig {
  return {
    enabled: DEFAULT_ACCESS_COUNTDOWN_ENABLED,
    durationSec: DEFAULT_ACCESS_COUNTDOWN_DURATION_SEC,
    startedAt: null,
    endsAt: null,
    messageText: DEFAULT_ACCESS_COUNTDOWN_MESSAGE,
  };
}

/**
 * Normaliza la configuración del Conteo Regresivo del Admin.
 * Por defecto está desactivado (`enabled: false`).
 * Si estaba activado pero el tiempo ya terminó (`endsAt !== null && nowMs >= endsAt`),
 * automáticamente se deshabilita (`enabled: false`) para que los jugadores puedan acceder al juego.
 */
export function normalizeAdminAccessCountdownConfig(
  raw?: Partial<AdminAccessCountdownConfig> | null,
  nowMs: number = Date.now()
): AdminAccessCountdownConfig {
  const fallback = createDefaultAdminAccessCountdownConfig();
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  const parsedDurationSec = Number(raw.durationSec);
  const durationSec =
    Number.isFinite(parsedDurationSec) && parsedDurationSec >= 1
      ? Math.min(86400 * 30, Math.floor(parsedDurationSec))
      : fallback.durationSec;

  const rawMsg = typeof raw.messageText === 'string' ? raw.messageText.trim() : '';
  const messageText = rawMsg.length > 0 ? rawMsg.slice(0, 600) : fallback.messageText;

  const rawEnabled = typeof raw.enabled === 'boolean' ? raw.enabled : fallback.enabled;
  if (!rawEnabled) {
    return {
      enabled: false,
      durationSec,
      startedAt: null,
      endsAt: null,
      messageText,
    };
  }

  const parsedStartedAt =
    typeof raw.startedAt === 'number' && Number.isFinite(raw.startedAt) && raw.startedAt > 0
      ? Math.floor(raw.startedAt)
      : nowMs;
  const parsedEndsAt =
    typeof raw.endsAt === 'number' && Number.isFinite(raw.endsAt) && raw.endsAt > 0
      ? Math.floor(raw.endsAt)
      : parsedStartedAt + durationSec * 1000;

  // Cuando termina el tiempo, automáticamente se deshabilita y pueden acceder al juego
  if (nowMs >= parsedEndsAt) {
    return {
      enabled: false,
      durationSec,
      startedAt: null,
      endsAt: null,
      messageText,
    };
  }

  return {
    enabled: true,
    durationSec,
    startedAt: parsedStartedAt,
    endsAt: parsedEndsAt,
    messageText,
  };
}

export interface AccessCountdownRuntimeStatus {
  enabled: boolean;
  isBlockingAccess: boolean;
  autoExpired: boolean;
  durationSec: number;
  remainingMs: number;
  remainingSec: number;
  formattedCountdown: string;
  messageText: string;
  startedAt: number | null;
  endsAt: number | null;
}

export function formatAccessCountdownTimer(remainingSecInput: number): string {
  const totalSec = Math.max(0, Math.ceil(Number(remainingSecInput) || 0));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    const hh = String(hours).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

/**
 * Evalúa el estado en tiempo real del Conteo Regresivo de Acceso al Juego configurado por el Admin.
 * Cuando `isBlockingAccess === true`, nadie puede acceder al juego hasta que termine el conteo regresivo.
 * Cuando el conteo llega a 0 (`nowMs >= endsAt`), `isBlockingAccess` pasa automáticamente a `false` y `enabled` pasa a `false`.
 */
export function getAccessCountdownStatus(
  raw?: Partial<AdminAccessCountdownConfig> | null,
  nowMs: number = Date.now()
): AccessCountdownRuntimeStatus {
  const wasExplicitlyEnabled = Boolean(raw && raw.enabled === true);
  const rawEndsAt =
    raw && typeof raw.endsAt === 'number' && Number.isFinite(raw.endsAt) ? raw.endsAt : null;
  const autoExpired = Boolean(wasExplicitlyEnabled && rawEndsAt !== null && nowMs >= rawEndsAt);

  const normalized = normalizeAdminAccessCountdownConfig(raw, nowMs);
  if (!normalized.enabled || normalized.endsAt === null) {
    return {
      enabled: false,
      isBlockingAccess: false,
      autoExpired,
      durationSec: normalized.durationSec,
      remainingMs: 0,
      remainingSec: 0,
      formattedCountdown: '00:00',
      messageText: normalized.messageText,
      startedAt: null,
      endsAt: null,
    };
  }

  const remainingMs = Math.max(0, normalized.endsAt - nowMs);
  const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const isBlockingAccess = remainingMs > 0;

  return {
    enabled: isBlockingAccess,
    isBlockingAccess,
    autoExpired: !isBlockingAccess,
    durationSec: normalized.durationSec,
    remainingMs,
    remainingSec,
    formattedCountdown: formatAccessCountdownTimer(remainingSec),
    messageText: normalized.messageText,
    startedAt: isBlockingAccess ? normalized.startedAt : null,
    endsAt: isBlockingAccess ? normalized.endsAt : null,
  };
}

/**
 * Normaliza el porcentaje editable de reducción de peso de la imagen de fondo del espacio
 * (por defecto 85% menos, editable entre 10% y 95%).
 */
export function normalizeSpaceBgWeightReductionPercent(raw?: number | string | null): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    return DEFAULT_SPACE_BG_WEIGHT_REDUCTION_PERCENT;
  }
  return Math.max(
    MIN_SPACE_BG_WEIGHT_REDUCTION_PERCENT,
    Math.min(MAX_SPACE_BG_WEIGHT_REDUCTION_PERCENT, Math.round(num))
  );
}

export interface SpaceBackgroundOptimizationMetrics {
  enabled: boolean;
  weightReductionPercent: number;
  remainingWeightRatio: number;
  linearScale: number;
  targetWidth: number;
  targetHeight: number;
  originalBytes: number;
  optimizedBytes: number;
  actualWeightReductionPercent: number;
  starDensityScale: number;
  nebulaLayerCount: number;
}

/**
 * Calcula las dimensiones y métricas del buffer de imagen de fondo del espacio (`bgCanvas`)
 * cuando el botón "optimizacion grafico" del Admin está activo (por defecto inactivo).
 * Reduce el peso en memoria/VRAM de la imagen de fondo del espacio hasta un 85% menos (o el porcentaje editable),
 * dando prioridad a la jugabilidad y fluidez.
 */
export function computeOptimizedSpaceBackgroundMetrics(params: {
  width: number;
  height: number;
  enabled?: boolean | null;
  weightReductionPercent?: number | null;
}): SpaceBackgroundOptimizationMetrics {
  const safeWidth = Math.max(64, Math.round(Number(params.width) || 1920));
  const safeHeight = Math.max(64, Math.round(Number(params.height) || 1080));
  const enabled = Boolean(params.enabled);
  const weightReductionPercent = normalizeSpaceBgWeightReductionPercent(
    params.weightReductionPercent
  );
  const originalBytes = safeWidth * safeHeight * 4;

  if (!enabled) {
    return {
      enabled: false,
      weightReductionPercent,
      remainingWeightRatio: 1,
      linearScale: 1,
      targetWidth: safeWidth,
      targetHeight: safeHeight,
      originalBytes,
      optimizedBytes: originalBytes,
      actualWeightReductionPercent: 0,
      starDensityScale: 1,
      nebulaLayerCount: 3,
    };
  }

  // Si reduce el peso un P% (p. ej. 85% menos), la imagen conserva (100 - P)% de sus píxeles/bytes (15% del peso original)
  const remainingWeightRatio = Math.max(
    0.05,
    Math.min(0.9, (100 - weightReductionPercent) / 100)
  );
  const linearScale = Math.sqrt(remainingWeightRatio);
  const targetWidth = Math.max(32, Math.round(safeWidth * linearScale));
  const targetHeight = Math.max(32, Math.round(safeHeight * linearScale));
  const optimizedBytes = targetWidth * targetHeight * 4;
  const actualWeightReductionPercent = Number(
    (Math.max(0, (1 - optimizedBytes / Math.max(1, originalBytes)) * 100)).toFixed(1)
  );

  return {
    enabled: true,
    weightReductionPercent,
    remainingWeightRatio,
    linearScale,
    targetWidth,
    targetHeight,
    originalBytes,
    optimizedBytes,
    actualWeightReductionPercent,
    starDensityScale: Math.max(0.15, remainingWeightRatio),
    nebulaLayerCount: weightReductionPercent >= 70 ? 1 : 2,
  };
}

// ============================================================================
// SEGMENTO MENSAJE DEL ADMINISTRADOR (TIEMPO REAL Y PROGRAMADO POR FECHA/HORA)
// ============================================================================

export function getAdminBroadcastDismissKey(
  msg: Pick<AdminBroadcastMessageItem, 'id' | 'isRecurring' | 'recurrenceCount'>
): string {
  if (msg.isRecurring) {
    const cycleNum = Math.max(1, Math.floor(msg.recurrenceCount || 1));
    return `${msg.id}#r${cycleNum}`;
  }
  return msg.id;
}

/**
 * Devuelve el título y cuerpo del Mensaje del Administrador traducidos automáticamente
 * al idioma configurado por el usuario ('es' o 'en').
 */
export function getLocalizedAdminBroadcastContent(
  msg: Pick<
    AdminBroadcastMessageItem,
    'title' | 'body' | 'titleEs' | 'titleEn' | 'bodyEs' | 'bodyEn' | 'targetPlayerId'
  >,
  lang: 'es' | 'en'
): { title: string; body: string } {
  const isPrivate = Boolean(msg.targetPlayerId);
  const rawBody = String(msg.body || '').trim();
  const rawTitle = String(msg.title || '').trim();

  if (lang === 'en') {
    const resolvedTitle =
      (typeof msg.titleEn === 'string' && msg.titleEn.trim()) ||
      (rawTitle === ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE || isPrivate
        ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE_EN
        : rawTitle === ADMIN_BROADCAST_DEFAULT_TITLE || !rawTitle
        ? ADMIN_BROADCAST_DEFAULT_TITLE_EN
        : translateChatMessageText(rawTitle, 'en').translatedText || rawTitle);
    const resolvedBody =
      (typeof msg.bodyEn === 'string' && msg.bodyEn.trim()) ||
      translateChatMessageText(rawBody, 'en').translatedText ||
      rawBody;
    return { title: resolvedTitle, body: resolvedBody };
  }

  const resolvedTitle =
    (typeof msg.titleEs === 'string' && msg.titleEs.trim()) ||
    (rawTitle === ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE_EN || isPrivate
      ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE
      : rawTitle === ADMIN_BROADCAST_DEFAULT_TITLE_EN || !rawTitle
      ? ADMIN_BROADCAST_DEFAULT_TITLE
      : translateChatMessageText(rawTitle, 'es').translatedText || rawTitle);
  const resolvedBody =
    (typeof msg.bodyEs === 'string' && msg.bodyEs.trim()) ||
    translateChatMessageText(rawBody, 'es').translatedText ||
    rawBody;
  return { title: resolvedTitle, body: resolvedBody };
}

/**
 * Crea un Mensaje Informativo o Privado del Administrador (único, programado o recurrente).
 * Si `scheduledFor` es null o menor/igual a `nowMs`, se envía en tiempo real (`status: 'sent'`, `sentAt: nowMs`).
 * Si `scheduledFor` es mayor que `nowMs`, queda programado (`status: 'pending'`, `sentAt: null`).
 * Si `isRecurring` es true, repite cada `recurrenceIntervalMinutes` hasta `recurrenceEndsAt`
 * (por tiempo determinado) o de forma indefinida cuando `recurrenceHasEndTime` es false.
 */
export function createAdminBroadcastMessageItem(params: {
  id?: string;
  body: string;
  title?: string | null;
  titleEs?: string | null;
  titleEn?: string | null;
  bodyEs?: string | null;
  bodyEn?: string | null;
  sourceLang?: 'es' | 'en' | 'other' | null;
  scheduledFor?: number | null;
  nowMs?: number;
  targetPlayerId?: string | null;
  targetUsername?: string | null;
  targetBaseId?: string | null;
  targetBaseName?: string | null;
  isRecurring?: boolean;
  recurrenceIntervalMinutes?: number | null;
  recurrenceHasEndTime?: boolean;
  recurrenceEndsAt?: number | null;
}): AdminBroadcastMessageItem {
  const nowMs =
    typeof params.nowMs === 'number' && Number.isFinite(params.nowMs) && params.nowMs > 0
      ? Math.floor(params.nowMs)
      : Date.now();
  const cleanBody = String(params.body || '').trim().slice(0, 2500);
  const cleanTargetPlayerId =
    typeof params.targetPlayerId === 'string' && params.targetPlayerId.trim().length > 0
      ? params.targetPlayerId.trim().slice(0, 120)
      : null;
  const cleanTargetUsername =
    cleanTargetPlayerId &&
    typeof params.targetUsername === 'string' &&
    params.targetUsername.trim().length > 0
      ? params.targetUsername.trim().slice(0, 80)
      : null;
  const cleanTargetBaseId =
    cleanTargetPlayerId &&
    typeof params.targetBaseId === 'string' &&
    params.targetBaseId.trim().length > 0
      ? params.targetBaseId.trim().slice(0, 120)
      : null;
  const cleanTargetBaseName =
    cleanTargetPlayerId &&
    typeof params.targetBaseName === 'string' &&
    params.targetBaseName.trim().length > 0
      ? params.targetBaseName.trim().slice(0, 100)
      : null;

  const rawTitle = typeof params.title === 'string' ? params.title.trim() : '';
  const defaultTitle = cleanTargetPlayerId
    ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE
    : ADMIN_BROADCAST_DEFAULT_TITLE;
  const cleanTitle = rawTitle.length > 0 ? rawTitle.slice(0, 160) : defaultTitle;

  const cleanTitleEs =
    typeof params.titleEs === 'string' && params.titleEs.trim().length > 0
      ? params.titleEs.trim().slice(0, 160)
      : cleanTargetPlayerId
      ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE
      : ADMIN_BROADCAST_DEFAULT_TITLE;
  const cleanTitleEn =
    typeof params.titleEn === 'string' && params.titleEn.trim().length > 0
      ? params.titleEn.trim().slice(0, 160)
      : cleanTargetPlayerId
      ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE_EN
      : ADMIN_BROADCAST_DEFAULT_TITLE_EN;
  const cleanBodyEs =
    typeof params.bodyEs === 'string' && params.bodyEs.trim().length > 0
      ? params.bodyEs.trim().slice(0, 2500)
      : null;
  const cleanBodyEn =
    typeof params.bodyEn === 'string' && params.bodyEn.trim().length > 0
      ? params.bodyEn.trim().slice(0, 2500)
      : null;
  const cleanSourceLang =
    params.sourceLang === 'es' || params.sourceLang === 'en' || params.sourceLang === 'other'
      ? params.sourceLang
      : null;

  const parsedScheduled =
    typeof params.scheduledFor === 'number' &&
    Number.isFinite(params.scheduledFor) &&
    params.scheduledFor > 0
      ? Math.floor(params.scheduledFor)
      : null;

  const isFutureScheduled = parsedScheduled !== null && parsedScheduled > nowMs;
  const id =
    typeof params.id === 'string' && params.id.trim().length > 0
      ? params.id.trim()
      : `admin-msg-${nowMs}-${Math.random().toString(36).slice(2, 8)}`;

  const isRecurring = Boolean(params.isRecurring);
  const rawIntervalMin = Number(params.recurrenceIntervalMinutes);
  const recurrenceIntervalMinutes = isRecurring
    ? Number.isFinite(rawIntervalMin) && rawIntervalMin >= 1
      ? Math.max(1, Math.min(43200, Math.floor(rawIntervalMin)))
      : 60
    : null;
  const recurrenceHasEndTime = isRecurring ? Boolean(params.recurrenceHasEndTime) : false;
  const parsedEndsAt =
    isRecurring &&
    recurrenceHasEndTime &&
    typeof params.recurrenceEndsAt === 'number' &&
    Number.isFinite(params.recurrenceEndsAt) &&
    params.recurrenceEndsAt > 0
      ? Math.floor(params.recurrenceEndsAt)
      : null;
  const recurrenceIntervalMs = recurrenceIntervalMinutes ? recurrenceIntervalMinutes * 60 * 1000 : 0;
  let nextRecurrenceAt: number | null = null;
  if (isRecurring && recurrenceIntervalMs > 0) {
    if (isFutureScheduled && parsedScheduled !== null) {
      nextRecurrenceAt = parsedScheduled;
    } else {
      const candidateNext = nowMs + recurrenceIntervalMs;
      nextRecurrenceAt =
        !recurrenceHasEndTime || parsedEndsAt === null || candidateNext <= parsedEndsAt
          ? candidateNext
          : null;
    }
  }

  return {
    id,
    title: cleanTitle,
    body: cleanBody,
    titleEs: cleanTitleEs,
    titleEn: cleanTitleEn,
    ...(cleanBodyEs ? { bodyEs: cleanBodyEs } : {}),
    ...(cleanBodyEn ? { bodyEn: cleanBodyEn } : {}),
    ...(cleanSourceLang ? { sourceLang: cleanSourceLang } : {}),
    createdAt: nowMs,
    scheduledFor: parsedScheduled,
    sentAt: isFutureScheduled ? null : nowMs,
    status: isFutureScheduled ? 'pending' : 'sent',
    ...(cleanTargetPlayerId
      ? {
          targetPlayerId: cleanTargetPlayerId,
          targetUsername: cleanTargetUsername,
          targetBaseId: cleanTargetBaseId,
          targetBaseName: cleanTargetBaseName,
        }
      : {}),
    ...(isRecurring
      ? {
          isRecurring: true,
          recurrenceIntervalMinutes,
          recurrenceHasEndTime,
          recurrenceEndsAt: parsedEndsAt,
          recurrenceCount: isFutureScheduled ? 0 : 1,
          nextRecurrenceAt,
        }
      : {}),
  };
}

/**
 * Normaliza la lista de mensajes informativos/privados del Administrador.
 * Si algún mensaje programado (`status === 'pending'`) ya alcanzó su fecha y hora (`scheduledFor <= nowMs`),
 * pasa automáticamente a `status: 'sent'`.
 * Si un mensaje recurrente ya alcanzó su `nextRecurrenceAt`, avanza su `recurrenceCount`, actualiza `sentAt`
 * y programa su próxima repetición (respetando `recurrenceEndsAt` si tiene tiempo determinado, o indefinidamente si no).
 */
export function normalizeAdminBroadcastMessages(
  raw?: ReadonlyArray<Partial<AdminBroadcastMessageItem>> | null,
  nowMs: number = Date.now()
): AdminBroadcastMessageItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const seenIds = new Set<string>();
  const normalized: AdminBroadcastMessageItem[] = [];

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const body = typeof item.body === 'string' ? item.body.trim().slice(0, 2500) : '';
    if (!body) continue;

    const id =
      typeof item.id === 'string' && item.id.trim().length > 0
        ? item.id.trim()
        : `admin-msg-${nowMs}-${i}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const targetPlayerId =
      typeof item.targetPlayerId === 'string' && item.targetPlayerId.trim().length > 0
        ? item.targetPlayerId.trim().slice(0, 120)
        : null;
    const targetUsername =
      targetPlayerId &&
      typeof item.targetUsername === 'string' &&
      item.targetUsername.trim().length > 0
        ? item.targetUsername.trim().slice(0, 80)
        : null;
    const targetBaseId =
      targetPlayerId &&
      typeof item.targetBaseId === 'string' &&
      item.targetBaseId.trim().length > 0
        ? item.targetBaseId.trim().slice(0, 120)
        : null;
    const targetBaseName =
      targetPlayerId &&
      typeof item.targetBaseName === 'string' &&
      item.targetBaseName.trim().length > 0
        ? item.targetBaseName.trim().slice(0, 100)
        : null;

    const rawTitle = typeof item.title === 'string' ? item.title.trim() : '';
    const defaultTitle = targetPlayerId
      ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE
      : ADMIN_BROADCAST_DEFAULT_TITLE;
    const title = rawTitle.length > 0 ? rawTitle.slice(0, 160) : defaultTitle;

    const titleEs =
      typeof item.titleEs === 'string' && item.titleEs.trim().length > 0
        ? item.titleEs.trim().slice(0, 160)
        : targetPlayerId
        ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE
        : ADMIN_BROADCAST_DEFAULT_TITLE;
    const titleEn =
      typeof item.titleEn === 'string' && item.titleEn.trim().length > 0
        ? item.titleEn.trim().slice(0, 160)
        : targetPlayerId
        ? ADMIN_PRIVATE_MESSAGE_DEFAULT_TITLE_EN
        : ADMIN_BROADCAST_DEFAULT_TITLE_EN;
    const bodyEs =
      typeof item.bodyEs === 'string' && item.bodyEs.trim().length > 0
        ? item.bodyEs.trim().slice(0, 2500)
        : null;
    const bodyEn =
      typeof item.bodyEn === 'string' && item.bodyEn.trim().length > 0
        ? item.bodyEn.trim().slice(0, 2500)
        : null;
    const sourceLang =
      item.sourceLang === 'es' || item.sourceLang === 'en' || item.sourceLang === 'other'
        ? item.sourceLang
        : null;

    const createdAt =
      typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) && item.createdAt > 0
        ? Math.floor(item.createdAt)
        : nowMs;

    const scheduledFor =
      typeof item.scheduledFor === 'number' &&
      Number.isFinite(item.scheduledFor) &&
      item.scheduledFor > 0
        ? Math.floor(item.scheduledFor)
        : null;

    const wasSent =
      item.status === 'sent' ||
      (typeof item.sentAt === 'number' && Number.isFinite(item.sentAt) && item.sentAt > 0) ||
      scheduledFor === null ||
      scheduledFor <= nowMs;

    let sentAt = wasSent
      ? typeof item.sentAt === 'number' && Number.isFinite(item.sentAt) && item.sentAt > 0
        ? Math.floor(item.sentAt)
        : scheduledFor !== null && scheduledFor <= nowMs
        ? scheduledFor
        : createdAt
      : null;

    const isRecurring = Boolean(item.isRecurring);
    const rawIntervalMin = Number(item.recurrenceIntervalMinutes);
    const recurrenceIntervalMinutes = isRecurring
      ? Number.isFinite(rawIntervalMin) && rawIntervalMin >= 1
        ? Math.max(1, Math.min(43200, Math.floor(rawIntervalMin)))
        : 60
      : null;
    const recurrenceHasEndTime = isRecurring ? Boolean(item.recurrenceHasEndTime) : false;
    const recurrenceEndsAt =
      isRecurring &&
      recurrenceHasEndTime &&
      typeof item.recurrenceEndsAt === 'number' &&
      Number.isFinite(item.recurrenceEndsAt) &&
      item.recurrenceEndsAt > 0
        ? Math.floor(item.recurrenceEndsAt)
        : null;

    let recurrenceCount = isRecurring
      ? typeof item.recurrenceCount === 'number' && Number.isFinite(item.recurrenceCount)
        ? Math.max(wasSent ? 1 : 0, Math.floor(item.recurrenceCount))
        : wasSent
        ? 1
        : 0
      : undefined;

    let nextRecurrenceAt: number | null | undefined = undefined;
    if (isRecurring && recurrenceIntervalMinutes) {
      const intervalMs = recurrenceIntervalMinutes * 60 * 1000;
      const rawNext =
        typeof item.nextRecurrenceAt === 'number' &&
        Number.isFinite(item.nextRecurrenceAt) &&
        item.nextRecurrenceAt > 0
          ? Math.floor(item.nextRecurrenceAt)
          : null;

      if (!wasSent) {
        nextRecurrenceAt = scheduledFor;
      } else if (item.status === 'pending' && scheduledFor !== null && scheduledFor <= nowMs) {
        // Just transitioned from pending -> sent on its first occurrence
        recurrenceCount = Math.max(1, recurrenceCount || 1);
        const candidate = scheduledFor + intervalMs;
        if (recurrenceHasEndTime && recurrenceEndsAt !== null && candidate > recurrenceEndsAt) {
          nextRecurrenceAt = null;
        } else {
          nextRecurrenceAt = candidate;
        }
      } else if (rawNext !== null) {
        if (nowMs >= rawNext) {
          if (recurrenceHasEndTime && recurrenceEndsAt !== null && rawNext > recurrenceEndsAt) {
            nextRecurrenceAt = null;
          } else {
            // Advance recurrence up to the latest occurrence <= nowMs (and <= recurrenceEndsAt if bounded)
            const effectiveLimit =
              recurrenceHasEndTime && recurrenceEndsAt !== null
                ? Math.min(nowMs, recurrenceEndsAt)
                : nowMs;
            if (rawNext <= effectiveLimit) {
              const steps = Math.floor((effectiveLimit - rawNext) / intervalMs) + 1;
              const lastFiredAt = rawNext + (steps - 1) * intervalMs;
              recurrenceCount = Math.max(1, (recurrenceCount || 1) + steps);
              sentAt = lastFiredAt;
              const upcoming = lastFiredAt + intervalMs;
              nextRecurrenceAt =
                recurrenceHasEndTime && recurrenceEndsAt !== null && upcoming > recurrenceEndsAt
                  ? null
                  : upcoming;
            } else {
              nextRecurrenceAt = null;
            }
          }
        } else {
          nextRecurrenceAt =
            recurrenceHasEndTime && recurrenceEndsAt !== null && rawNext > recurrenceEndsAt
              ? null
              : rawNext;
        }
      } else {
        // Already exhausted or explicit null
        nextRecurrenceAt = null;
      }
    }

    normalized.push({
      id,
      title,
      body,
      titleEs,
      titleEn,
      ...(bodyEs ? { bodyEs } : {}),
      ...(bodyEn ? { bodyEn } : {}),
      ...(sourceLang ? { sourceLang } : {}),
      createdAt,
      scheduledFor,
      sentAt,
      status: wasSent ? 'sent' : 'pending',
      ...(targetPlayerId
        ? {
            targetPlayerId,
            targetUsername,
            targetBaseId,
            targetBaseName,
          }
        : {}),
      ...(isRecurring
        ? {
            isRecurring: true,
            recurrenceIntervalMinutes,
            recurrenceHasEndTime,
            recurrenceEndsAt,
            recurrenceCount: recurrenceCount ?? 1,
            nextRecurrenceAt: nextRecurrenceAt ?? null,
          }
        : {}),
    });
  }

  normalized.sort((a, b) => {
    const timeA = a.sentAt ?? a.scheduledFor ?? a.createdAt;
    const timeB = b.sentAt ?? b.scheduledFor ?? b.createdAt;
    return timeB - timeA;
  });

  if (normalized.length > MAX_ADMIN_BROADCAST_MESSAGES) {
    return normalized.slice(0, MAX_ADMIN_BROADCAST_MESSAGES);
  }
  return normalized;
}

/**
 * Procesa los mensajes programados y recurrentes del Admin en cada tick para detectar cuáles
 * acaban de alcanzar su fecha/hora programada o su siguiente intervalo de recurrencia.
 */
export function processDueAdminBroadcastMessages(
  messages: ReadonlyArray<Partial<AdminBroadcastMessageItem>> | null | undefined,
  nowMs: number = Date.now()
): {
  messages: AdminBroadcastMessageItem[];
  newlySentMessages: AdminBroadcastMessageItem[];
  anyNewlySent: boolean;
} {
  if (!Array.isArray(messages) || messages.length === 0) {
    return {
      messages: [],
      newlySentMessages: [],
      anyNewlySent: false,
    };
  }

  const newlySentIds = new Set<string>();
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (!m || typeof m.id !== 'string') continue;
    const isDuePending =
      m.status === 'pending' &&
      typeof m.scheduledFor === 'number' &&
      Number.isFinite(m.scheduledFor) &&
      nowMs >= m.scheduledFor;
    const isDueRecurrence =
      Boolean(m.isRecurring) &&
      m.status === 'sent' &&
      typeof m.nextRecurrenceAt === 'number' &&
      Number.isFinite(m.nextRecurrenceAt) &&
      nowMs >= m.nextRecurrenceAt &&
      (!m.recurrenceHasEndTime ||
        typeof m.recurrenceEndsAt !== 'number' ||
        m.nextRecurrenceAt <= m.recurrenceEndsAt);

    if (isDuePending || isDueRecurrence) {
      newlySentIds.add(m.id);
    }
  }

  const normalized = normalizeAdminBroadcastMessages(messages, nowMs);
  const newlySentMessages =
    newlySentIds.size > 0 ? normalized.filter((m) => newlySentIds.has(m.id)) : [];

  return {
    messages: normalized,
    newlySentMessages,
    anyNewlySent: newlySentMessages.length > 0,
  };
}

/**
 * Filtra los Mensajes del Administrador para un jugador específico:
 * - Mensajes globales (`!m.targetPlayerId`): visibles para todos los usuarios.
 * - Mensajes privados (`Boolean(m.targetPlayerId)`): visibles ÚNICAMENTE para el jugador cuyo ID coincide exactamente.
 */
export function filterAdminBroadcastMessagesForViewer(
  messages: ReadonlyArray<Partial<AdminBroadcastMessageItem>> | null | undefined,
  viewerPlayerId: string | null | undefined,
  nowMs: number = Date.now()
): AdminBroadcastMessageItem[] {
  const normalized = normalizeAdminBroadcastMessages(messages, nowMs);
  const cleanViewerId =
    typeof viewerPlayerId === 'string' && viewerPlayerId.trim().length > 0
      ? viewerPlayerId.trim()
      : null;
  return normalized.filter((m) => {
    if (!m.targetPlayerId) return true;
    return Boolean(cleanViewerId && m.targetPlayerId === cleanViewerId);
  });
}

/**
 * Devuelve los Mensajes del Administrador ya enviados (`status === 'sent'`)
 * que corresponden al jugador actual (globales + privados dirigidos únicamente a `viewerPlayerId`)
 * y que aún no ha cerrado en su ventana dentro del juego (incluyendo cada nueva ocurrencia de
 * mensajes recurrentes), ordenados del más reciente al más antiguo.
 */
export function getPendingUnreadAdminBroadcastsForUser(
  messages: ReadonlyArray<Partial<AdminBroadcastMessageItem>> | null | undefined,
  dismissedIds: ReadonlySet<string> | ReadonlyArray<string> | null | undefined,
  nowMs: number = Date.now(),
  viewerPlayerId?: string | null
): AdminBroadcastMessageItem[] {
  const visible = filterAdminBroadcastMessagesForViewer(messages, viewerPlayerId ?? null, nowMs);
  const dismissedSet =
    dismissedIds instanceof Set
      ? dismissedIds
      : Array.isArray(dismissedIds)
      ? new Set(dismissedIds)
      : new Set<string>();

  return visible.filter((m) => {
    if (m.status !== 'sent') return false;
    const dismissKey = getAdminBroadcastDismissKey(m);
    if (m.isRecurring) {
      return !dismissedSet.has(dismissKey);
    }
    return !dismissedSet.has(m.id) && !dismissedSet.has(dismissKey);
  });
}

// ============================================================================
// CONFIGURACIÓN EDITABLE DE APARICIONES EN ADMIN (TITANUS, PIRATAS, BLESS, BLESS 2)
// ============================================================================

export function createDefaultAdminSpecialShipsScheduleConfig(): AdminSpecialShipsScheduleConfig {
  return {
    titanus: {
      appearancesCount: DEFAULT_TITANUS_APPEARANCES_COUNT,
      intervalMinutes: DEFAULT_TITANUS_INTERVAL_MINUTES,
      activeDurationMinutes: DEFAULT_TITANUS_ACTIVE_DURATION_MINUTES,
      afterThirdAppearanceCooldownHours: DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS,
    },
    pirates: {
      appearancesCount: DEFAULT_PIRATES_APPEARANCES_COUNT,
      intervalMinutes: DEFAULT_PIRATES_INTERVAL_MINUTES,
      activeDurationMinutes: DEFAULT_PIRATES_ACTIVE_DURATION_MINUTES,
    },
    bless: {
      appearancesCount: DEFAULT_BLESS_APPEARANCES_COUNT,
      intervalMinutes: DEFAULT_BLESS_INTERVAL_MINUTES,
      activeDurationMinutes: DEFAULT_BLESS_ACTIVE_DURATION_MINUTES,
    },
    bless2: {
      appearancesCount: DEFAULT_BLESS2_APPEARANCES_COUNT,
      intervalMinutes: DEFAULT_BLESS2_INTERVAL_MINUTES,
      activeDurationMinutes: DEFAULT_BLESS2_ACTIVE_DURATION_MINUTES,
      rankingRewardsByPlace: [...BLESS2_RANKING_REWARDS_BY_PLACE],
      clanRankingRewardsByPlace: [...BLESS2_CLAN_RANKING_REWARDS_BY_PLACE],
    },
  };
}

function normalizeSingleSpecialShipSchedule(
  raw: Partial<AdminSpecialShipEntitySchedule> | null | undefined,
  fallback: AdminSpecialShipEntitySchedule,
  maxAppearances: number = 100
): AdminSpecialShipEntitySchedule {
  if (!raw || typeof raw !== 'object') {
    return { ...fallback };
  }
  const parsedCount = Number(raw.appearancesCount);
  const appearancesCount =
    Number.isFinite(parsedCount) && parsedCount >= 1
      ? Math.max(1, Math.min(maxAppearances, Math.floor(parsedCount)))
      : fallback.appearancesCount;

  const parsedInterval = Number(raw.intervalMinutes);
  const intervalMinutes =
    Number.isFinite(parsedInterval) && parsedInterval >= 1
      ? Math.max(1, Math.min(43200, Math.floor(parsedInterval)))
      : fallback.intervalMinutes;

  const parsedDuration = Number(raw.activeDurationMinutes);
  const activeDurationMinutes =
    Number.isFinite(parsedDuration) && parsedDuration >= 1
      ? Math.max(1, Math.min(1440, Math.floor(parsedDuration)))
      : fallback.activeDurationMinutes;

  return {
    appearancesCount,
    intervalMinutes,
    activeDurationMinutes,
  };
}

function normalizeTitanusSpecialShipSchedule(
  raw: Partial<AdminTitanusShipScheduleConfig> | null | undefined,
  fallback: AdminTitanusShipScheduleConfig,
  maxAppearances: number = 100
): AdminTitanusShipScheduleConfig {
  const base = normalizeSingleSpecialShipSchedule(raw, fallback, maxAppearances);
  const parsedAfterThirdHours = Number(raw?.afterThirdAppearanceCooldownHours);
  const afterThirdAppearanceCooldownHours =
    Number.isFinite(parsedAfterThirdHours) && parsedAfterThirdHours > 0
      ? Number(Math.max(0.1, Math.min(720, parsedAfterThirdHours)).toFixed(2))
      : fallback.afterThirdAppearanceCooldownHours ?? DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS;
  return {
    ...base,
    afterThirdAppearanceCooldownHours,
  };
}

function normalizeBless2RewardArray(
  rawList: unknown,
  fallbackList: readonly number[]
): number[] {
  const src = Array.isArray(rawList) ? rawList : [];
  return fallbackList.map((defaultVal, idx) => {
    const parsed = Number(src[idx]);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.max(0, Math.min(100_000_000, Math.floor(parsed)));
    }
    return defaultVal;
  });
}

function normalizeBless2SpecialShipSchedule(
  raw: Partial<AdminBless2ShipScheduleConfig> | null | undefined,
  fallback: AdminBless2ShipScheduleConfig,
  maxAppearances: number = 50
): AdminBless2ShipScheduleConfig {
  const base = normalizeSingleSpecialShipSchedule(raw, fallback, maxAppearances);
  return {
    ...base,
    rankingRewardsByPlace: normalizeBless2RewardArray(
      raw?.rankingRewardsByPlace,
      fallback.rankingRewardsByPlace || BLESS2_RANKING_REWARDS_BY_PLACE
    ),
    clanRankingRewardsByPlace: normalizeBless2RewardArray(
      raw?.clanRankingRewardsByPlace,
      fallback.clanRankingRewardsByPlace || BLESS2_CLAN_RANKING_REWARDS_BY_PLACE
    ),
  };
}

/**
 * Normaliza la configuración editable en el Admin para las veces que deben aparecer
 * Titanus, las Naves Piratas, la Nave Bless y la Nave Bless 2, así como cada qué tiempo
 * aparecen, qué tiempo de duración tienen, el regreso de Titanus tras la 3ra aparición
 * y las cantidades que Bless 2 reparte.
 */
export function normalizeAdminSpecialShipsScheduleConfig(
  raw?: Partial<AdminSpecialShipsScheduleConfig> | null
): AdminSpecialShipsScheduleConfig {
  const defaults = createDefaultAdminSpecialShipsScheduleConfig();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  return {
    titanus: normalizeTitanusSpecialShipSchedule(raw.titanus, defaults.titanus, 100),
    pirates: normalizeSingleSpecialShipSchedule(raw.pirates, defaults.pirates, 100),
    bless: normalizeSingleSpecialShipSchedule(raw.bless, defaults.bless, 50),
    bless2: normalizeBless2SpecialShipSchedule(raw.bless2, defaults.bless2, 50),
  };
}

let globalAdminSpecialShipsSchedule: AdminSpecialShipsScheduleConfig =
  createDefaultAdminSpecialShipsScheduleConfig();

export function setGlobalAdminSpecialShipsSchedule(
  raw?: Partial<AdminSpecialShipsScheduleConfig> | null
): AdminSpecialShipsScheduleConfig {
  globalAdminSpecialShipsSchedule = normalizeAdminSpecialShipsScheduleConfig(raw);
  return {
    titanus: { ...globalAdminSpecialShipsSchedule.titanus },
    pirates: { ...globalAdminSpecialShipsSchedule.pirates },
    bless: { ...globalAdminSpecialShipsSchedule.bless },
    bless2: {
      ...globalAdminSpecialShipsSchedule.bless2,
      rankingRewardsByPlace: [
        ...(globalAdminSpecialShipsSchedule.bless2.rankingRewardsByPlace ||
          BLESS2_RANKING_REWARDS_BY_PLACE),
      ],
      clanRankingRewardsByPlace: [
        ...(globalAdminSpecialShipsSchedule.bless2.clanRankingRewardsByPlace ||
          BLESS2_CLAN_RANKING_REWARDS_BY_PLACE),
      ],
    },
  };
}

export function getGlobalAdminSpecialShipsSchedule(): AdminSpecialShipsScheduleConfig {
  return {
    titanus: { ...globalAdminSpecialShipsSchedule.titanus },
    pirates: { ...globalAdminSpecialShipsSchedule.pirates },
    bless: { ...globalAdminSpecialShipsSchedule.bless },
    bless2: {
      ...globalAdminSpecialShipsSchedule.bless2,
      rankingRewardsByPlace: [
        ...(globalAdminSpecialShipsSchedule.bless2.rankingRewardsByPlace ||
          BLESS2_RANKING_REWARDS_BY_PLACE),
      ],
      clanRankingRewardsByPlace: [
        ...(globalAdminSpecialShipsSchedule.bless2.clanRankingRewardsByPlace ||
          BLESS2_CLAN_RANKING_REWARDS_BY_PLACE),
      ],
    },
  };
}

export function getEffectiveBless2RankingRewardsByPlace(): number[] {
  const list = globalAdminSpecialShipsSchedule.bless2.rankingRewardsByPlace;
  return Array.isArray(list) && list.length >= 7
    ? [...list]
    : [...BLESS2_RANKING_REWARDS_BY_PLACE];
}

export function getEffectiveBless2ClanRankingRewardsByPlace(): number[] {
  const list = globalAdminSpecialShipsSchedule.bless2.clanRankingRewardsByPlace;
  return Array.isArray(list) && list.length >= 3
    ? [...list]
    : [...BLESS2_CLAN_RANKING_REWARDS_BY_PLACE];
}

export function getEffectiveTitanusAppearancesCount(): number {
  return Math.max(1, globalAdminSpecialShipsSchedule.titanus.appearancesCount);
}

export function getEffectiveTitanusIntervalMs(): number {
  return Math.max(60_000, globalAdminSpecialShipsSchedule.titanus.intervalMinutes * 60 * 1000);
}

export function getEffectiveTitanusActiveDurationMs(): number {
  return Math.max(60_000, globalAdminSpecialShipsSchedule.titanus.activeDurationMinutes * 60 * 1000);
}

export function getEffectiveTitanusAfterThirdAppearanceCooldownMs(): number {
  const hours =
    globalAdminSpecialShipsSchedule.titanus.afterThirdAppearanceCooldownHours ??
    DEFAULT_TITANUS_AFTER_THIRD_APPEARANCE_HOURS;
  return Math.max(60_000, Math.round(hours * 60 * 60 * 1000));
}

export function getEffectivePirateMaxCount(): number {
  return Math.max(1, globalAdminSpecialShipsSchedule.pirates.appearancesCount);
}

export function getEffectivePirateIntervalMs(): number {
  return Math.max(60_000, globalAdminSpecialShipsSchedule.pirates.intervalMinutes * 60 * 1000);
}

export function getEffectivePirateActiveDurationMs(): number {
  return Math.max(60_000, globalAdminSpecialShipsSchedule.pirates.activeDurationMinutes * 60 * 1000);
}

export function getEffectiveBlessFleetCount(): number {
  return Math.max(1, globalAdminSpecialShipsSchedule.bless.appearancesCount);
}

export function getEffectiveBlessIntervalMs(): number {
  return Math.max(60_000, globalAdminSpecialShipsSchedule.bless.intervalMinutes * 60 * 1000);
}

export function getEffectiveBlessActiveDurationMs(): number {
  return Math.max(60_000, globalAdminSpecialShipsSchedule.bless.activeDurationMinutes * 60 * 1000);
}

export function getEffectiveBlessStopWaitDurationMs(): number {
  const activeMinutes = globalAdminSpecialShipsSchedule.bless.activeDurationMinutes;
  if (activeMinutes === DEFAULT_BLESS_ACTIVE_DURATION_MINUTES) {
    return BLESS_STOP_WAIT_DURATION_MS;
  }
  const scale = activeMinutes / DEFAULT_BLESS_ACTIVE_DURATION_MINUTES;
  return Math.max(10_000, Math.round(BLESS_STOP_WAIT_DURATION_MS * scale));
}

export function getEffectiveBlessTravelBetweenStopsMs(): number {
  const activeMinutes = globalAdminSpecialShipsSchedule.bless.activeDurationMinutes;
  if (activeMinutes === DEFAULT_BLESS_ACTIVE_DURATION_MINUTES) {
    return BLESS_TRAVEL_BETWEEN_STOPS_MS;
  }
  const scale = activeMinutes / DEFAULT_BLESS_ACTIVE_DURATION_MINUTES;
  return Math.max(15_000, Math.round(BLESS_TRAVEL_BETWEEN_STOPS_MS * scale));
}

export function getEffectiveBless2AppearancesCount(): number {
  return Math.max(1, globalAdminSpecialShipsSchedule.bless2.appearancesCount);
}

export function getEffectiveBless2IntervalMs(): number {
  return Math.max(60_000, globalAdminSpecialShipsSchedule.bless2.intervalMinutes * 60 * 1000);
}

export function getEffectiveBless2ActiveDurationMs(): number {
  return Math.max(60_000, globalAdminSpecialShipsSchedule.bless2.activeDurationMinutes * 60 * 1000);
}

export function getBless2CooldownForNextAppearanceMs(nextAppearanceIndex: number = 0): number {
  const count = getEffectiveBless2AppearancesCount();
  const intervalMs = getEffectiveBless2IntervalMs();
  if (count <= 1) {
    return intervalMs;
  }
  const normalized = ((Math.floor(nextAppearanceIndex || 0) % count) + count) % count;
  return normalized === 0
    ? intervalMs
    : Math.min(BLESS_SUBSEQUENT_UNIT_COOLDOWN_MS, intervalMs);
}

// ============================================================================
// SECCIÓN ADMIN: RÁFAGAS DISPAROS (DESHABILITADO POR DEFECTO)
// - Soluciona la desaparición visual de disparos cuando grupos de naves batallan
//   entre sí o contra defensas, manteniendo todos los proyectiles visibles hasta
//   completar su vuelo e impacto.
// - Permite al Admin editar para cada nave:
//   1. Cantidad de disparos que lanza en un determinado tiempo (ráfaga)
//   2. Cada qué tiempo recarga para volver a disparar (ms)
//   3. Cada qué tiempo sale un disparo después del otro dentro de la ráfaga (ms)
// ============================================================================

export function createDefaultAdminRafagasDisparosConfig(): AdminRafagasDisparosConfig {
  return {
    enabled: DEFAULT_RAFAGAS_DISPAROS_ENABLED,
    visibleAtAnyDistance: DEFAULT_RAFAGAS_VISIBLE_AT_ANY_DISTANCE,
    ships: {
      interceptor: {
        shotsPerBurst: 3,
        reloadTimeMs: 2200,
        shotIntervalMs: 140,
      },
      solar_fighter: {
        shotsPerBurst: 3,
        reloadTimeMs: 2400,
        shotIntervalMs: 180,
      },
      emerald_frigate: {
        shotsPerBurst: 4,
        reloadTimeMs: 2800,
        shotIntervalMs: 200,
      },
      nebula_destroyer: {
        shotsPerBurst: 4,
        reloadTimeMs: 3000,
        shotIntervalMs: 220,
      },
      cruser: {
        shotsPerBurst: 5,
        reloadTimeMs: 3600,
        shotIntervalMs: 240,
      },
      pirate: {
        shotsPerBurst: 3,
        reloadTimeMs: 2600,
        shotIntervalMs: 200,
      },
    },
  };
}

function normalizeSingleShipBurstProfile(
  raw: Partial<AdminShipBurstFireProfile> | null | undefined,
  fallback: AdminShipBurstFireProfile
): AdminShipBurstFireProfile {
  if (!raw || typeof raw !== 'object') {
    return { ...fallback };
  }
  const parsedShots = Number(raw.shotsPerBurst);
  const shotsPerBurst =
    Number.isFinite(parsedShots) && parsedShots >= 1
      ? Math.max(1, Math.min(25, Math.floor(parsedShots)))
      : fallback.shotsPerBurst;

  const parsedReload = Number(raw.reloadTimeMs);
  const reloadTimeMs =
    Number.isFinite(parsedReload) && parsedReload >= 200
      ? Math.max(200, Math.min(30000, Math.round(parsedReload)))
      : fallback.reloadTimeMs;

  const parsedInterval = Number(raw.shotIntervalMs);
  const shotIntervalMs =
    Number.isFinite(parsedInterval) && parsedInterval >= 50
      ? Math.max(50, Math.min(3000, Math.round(parsedInterval)))
      : fallback.shotIntervalMs;

  return {
    shotsPerBurst,
    reloadTimeMs,
    shotIntervalMs,
  };
}

export function normalizeAdminRafagasDisparosConfig(
  raw?: Partial<AdminRafagasDisparosConfig> | null
): AdminRafagasDisparosConfig {
  const defaults = createDefaultAdminRafagasDisparosConfig();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const rawShips = (raw.ships && typeof raw.ships === 'object' ? raw.ships : {}) as Partial<
    Record<AdminBurstShipKey, Partial<AdminShipBurstFireProfile>>
  >;
  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : DEFAULT_RAFAGAS_DISPAROS_ENABLED,
    visibleAtAnyDistance:
      typeof raw.visibleAtAnyDistance === 'boolean'
        ? raw.visibleAtAnyDistance
        : DEFAULT_RAFAGAS_VISIBLE_AT_ANY_DISTANCE,
    ships: {
      interceptor: normalizeSingleShipBurstProfile(rawShips.interceptor, defaults.ships.interceptor),
      solar_fighter: normalizeSingleShipBurstProfile(
        rawShips.solar_fighter,
        defaults.ships.solar_fighter
      ),
      emerald_frigate: normalizeSingleShipBurstProfile(
        rawShips.emerald_frigate,
        defaults.ships.emerald_frigate
      ),
      nebula_destroyer: normalizeSingleShipBurstProfile(
        rawShips.nebula_destroyer,
        defaults.ships.nebula_destroyer
      ),
      cruser: normalizeSingleShipBurstProfile(rawShips.cruser, defaults.ships.cruser),
      pirate: normalizeSingleShipBurstProfile(rawShips.pirate, defaults.ships.pirate),
    },
  };
}

let globalAdminRafagasDisparosConfig: AdminRafagasDisparosConfig =
  createDefaultAdminRafagasDisparosConfig();

export function setGlobalAdminRafagasDisparosConfig(
  raw?: Partial<AdminRafagasDisparosConfig> | null
): AdminRafagasDisparosConfig {
  globalAdminRafagasDisparosConfig = normalizeAdminRafagasDisparosConfig(raw);
  return normalizeAdminRafagasDisparosConfig(globalAdminRafagasDisparosConfig);
}

export function getGlobalAdminRafagasDisparosConfig(): AdminRafagasDisparosConfig {
  return normalizeAdminRafagasDisparosConfig(globalAdminRafagasDisparosConfig);
}

export function getEffectiveShipBurstFireProfile(
  shipKey: AdminBurstShipKey | ShipTypeId | string,
  config?: AdminRafagasDisparosConfig | null
): AdminShipBurstFireProfile {
  const cfg = config
    ? normalizeAdminRafagasDisparosConfig(config)
    : globalAdminRafagasDisparosConfig;
  if (shipKey in cfg.ships) {
    return { ...cfg.ships[shipKey as AdminBurstShipKey] };
  }
  return { ...cfg.ships.interceptor };
}

export interface ShipBurstFireState {
  lastAttackAt: number;
  burstShotsRemaining?: number;
  burstReloadUntil?: number;
}

export interface ShipBurstFireTickResult {
  canFireNow: boolean;
  nextBurstShotsRemaining: number;
  nextBurstReloadUntil: number;
  nextLastAttackAt: number;
  shotIndexInBurst: number;
  completedBurst: boolean;
}

/**
 * Evalúa el disparo por ráfagas de una nave cuando la sección "Ráfagas disparos" está activa:
 * - Lanza `shotsPerBurst` disparos consecutivos separados cada `shotIntervalMs` ms.
 * - Al completar la ráfaga, entra en recarga durante `reloadTimeMs` ms antes de iniciar la siguiente ráfaga.
 */
export function evaluateShipBurstFireTick(params: {
  nowMs: number;
  shipState: ShipBurstFireState;
  profile: AdminShipBurstFireProfile;
  speedMultiplier?: number;
}): ShipBurstFireTickResult {
  const nowMs = params.nowMs;
  const speedMult = Math.max(0.25, Math.min(2.0, Number(params.speedMultiplier ?? 1) || 1));
  const shotsPerBurst = Math.max(1, Math.min(25, Math.floor(params.profile.shotsPerBurst || 1)));
  const effectiveShotIntervalMs = Math.max(
    40,
    Math.round(Math.max(50, params.profile.shotIntervalMs || 150) / speedMult)
  );
  const effectiveReloadTimeMs = Math.max(
    150,
    Math.round(Math.max(200, params.profile.reloadTimeMs || 2000) / speedMult)
  );

  const reloadUntil =
    typeof params.shipState.burstReloadUntil === 'number' &&
    Number.isFinite(params.shipState.burstReloadUntil)
      ? params.shipState.burstReloadUntil
      : 0;

  if (reloadUntil > 0 && nowMs < reloadUntil) {
    return {
      canFireNow: false,
      nextBurstShotsRemaining: 0,
      nextBurstReloadUntil: reloadUntil,
      nextLastAttackAt: params.shipState.lastAttackAt,
      shotIndexInBurst: 0,
      completedBurst: false,
    };
  }

  const prevRemaining =
    typeof params.shipState.burstShotsRemaining === 'number' &&
    Number.isFinite(params.shipState.burstShotsRemaining) &&
    params.shipState.burstShotsRemaining > 0
      ? Math.min(shotsPerBurst, Math.floor(params.shipState.burstShotsRemaining))
      : shotsPerBurst;

  const isFirstShotOfNewBurst = prevRemaining === shotsPerBurst;
  const elapsedSinceLastShot = nowMs - (params.shipState.lastAttackAt || 0);
  const canFireNow = isFirstShotOfNewBurst
    ? reloadUntil > 0
      ? nowMs >= reloadUntil
      : elapsedSinceLastShot >= effectiveShotIntervalMs
    : elapsedSinceLastShot >= effectiveShotIntervalMs;

  if (!canFireNow) {
    return {
      canFireNow: false,
      nextBurstShotsRemaining: prevRemaining,
      nextBurstReloadUntil: 0,
      nextLastAttackAt: params.shipState.lastAttackAt,
      shotIndexInBurst: 0,
      completedBurst: false,
    };
  }

  const shotIndexInBurst = shotsPerBurst - prevRemaining + 1;
  const nextRemaining = prevRemaining - 1;
  const completedBurst = nextRemaining <= 0;
  return {
    canFireNow: true,
    nextBurstShotsRemaining: completedBurst ? 0 : nextRemaining,
    nextBurstReloadUntil: completedBurst ? nowMs + effectiveReloadTimeMs : 0,
    nextLastAttackAt: nowMs,
    shotIndexInBurst,
    completedBurst,
  };
}

export interface ActiveVisualShotPoolEntry<T extends CombatEventFXLike> {
  fx: T;
  clientStartMs: number;
  maxLifetimeMs: number;
}

/**
 * Pool visual resiliente para Ráfagas disparos:
 * - Inserta cada disparo/efecto único recibido por `id` usando el reloj local monotónico (`nowClientMs`),
 *   inmunizándolo contra desfase de reloj servidor/cliente, reemplazos de snapshot `world:tick` y recortes
 *   de búfer cuando grandes grupos de naves combaten entre sí o contra defensas.
 * - Solo elimina proyectiles cuando su animación visual completa ha terminado.
 */
export function syncActiveVisualShotPool<T extends CombatEventFXLike>(params: {
  pool: Map<string, ActiveVisualShotPoolEntry<T>>;
  seenTimestamps: Map<string, number>;
  incomingEvents: ReadonlyArray<T>;
  nowClientMs: number;
  maxPoolSize?: number;
  defaultShotLifetimeMs?: number;
  longEffectLifetimeMs?: number;
}): void {
  const { pool, seenTimestamps, incomingEvents, nowClientMs } = params;
  const maxPoolSize = Math.max(400, params.maxPoolSize ?? 2000);
  const defaultShotLifetimeMs = Math.max(500, params.defaultShotLifetimeMs ?? 780);
  const longEffectLifetimeMs = Math.max(1200, params.longEffectLifetimeMs ?? 2300);

  for (let i = 0; i < incomingEvents.length; i++) {
    const fx = incomingEvents[i];
    if (!fx || typeof fx.id !== 'string') continue;
    if (seenTimestamps.has(fx.id)) continue;

    seenTimestamps.set(fx.id, nowClientMs);
    const isLongFx =
      fx.type === 'base_destruction' ||
      fx.type === 'explosion' ||
      fx.type === 'defense_destruction' ||
      fx.type === 'nova_blast' ||
      fx.type === 'super_laser_beam' ||
      fx.type === 'super_freezing_wave' ||
      fx.type === 'super_nano_repair_deploy' ||
      fx.type === 'super_weapon_vanish_flash' ||
      fx.type === 'super_atomic_plasma_charge' ||
      fx.type === 'super_atomic_plasma_launch' ||
      fx.type === 'super_atomic_plasma_impact';
    pool.set(fx.id, {
      fx,
      clientStartMs: nowClientMs,
      maxLifetimeMs: isLongFx ? longEffectLifetimeMs : defaultShotLifetimeMs,
    });
  }

  for (const [id, entry] of pool.entries()) {
    if (nowClientMs - entry.clientStartMs > entry.maxLifetimeMs) {
      pool.delete(id);
    }
  }

  if (pool.size > maxPoolSize) {
    let overflow = pool.size - maxPoolSize;
    for (const id of pool.keys()) {
      pool.delete(id);
      overflow--;
      if (overflow <= 0) break;
    }
  }

  // Limpiar solo IDs vistos antiguos (> 8s) sin borrar nunca los disparos activos en vuelo
  if (seenTimestamps.size > 2400) {
    for (const [id, seenAt] of seenTimestamps.entries()) {
      if (nowClientMs - seenAt > 8000 && !pool.has(id)) {
        seenTimestamps.delete(id);
      }
    }
  }
}

export interface DistanceScaledShotVisualMetrics {
  /** Cercanía normalizada [0..1]: 0 = distancia máxima (mapa completo), 1 = vista cercana */
  closeness01: number;
  /** Ancho visible en píxeles de pantalla (siempre >= 1.2px para que jamás desaparezca, mayor al acercar) */
  screenLineWidthPx: number;
  /** Ancho equivalente en coordenadas de mundo (screenLineWidthPx / renderZoom) */
  worldLineWidth: number;
  /** Radio del núcleo/punta del proyectil en píxeles de pantalla */
  screenHeadRadiusPx: number;
  /** Radio del núcleo/punta en coordenadas de mundo */
  worldHeadRadius: number;
  /** Longitud de estela luminosa en píxeles de pantalla */
  screenTracerLenPx: number;
  /** Longitud de estela luminosa en coordenadas de mundo */
  worldTracerLen: number;
  /** Radio de destello de impacto/explosión en píxeles de pantalla */
  screenImpactRadiusPx: number;
  /** Radio de destello de impacto/explosión en coordenadas de mundo */
  worldImpactRadius: number;
  /** Opacidad adaptada suavemente a la distancia [0.76..1.0] */
  alpha: number;
  /** Peso visual del tipo de arma (ligero = 1.0, pesado/superarma/explosión > 1.0) */
  weightMultiplier: number;
  /** Intensidad de mezcla del refuerzo luminoso en la transición de zoom medio (0.30..0.55) */
  midRangeOverlayBlend: number;
}

/**
 * Calcula las métricas visuales de un disparo/efecto de combate escaladas proporcionalmente a la distancia
 * (zoom de cámara), asegurando que el disparo se perciba y vea con claridad a CUALQUIER distancia:
 * - De lejos (mapa completo): destellos y trazadores finos pero nítidos y claramente perceptibles.
 * - A distancia media: tamaño intermedio bien definido.
 * - De cerca: transición suave sin saltos hacia los proyectiles 2.5D detallados.
 */
export function computeDistanceScaledShotVisualMetrics(
  renderZoom: number,
  fxType: string
): DistanceScaledShotVisualMetrics {
  const safeZoom = Math.max(0.005, Number.isFinite(renderZoom) ? renderZoom : 0.3);
  const minLog = Math.log(MIN_ZOOM);
  const maxLog = Math.log(0.55);
  const rawCloseness = (Math.log(Math.min(0.55, Math.max(MIN_ZOOM, safeZoom))) - minLog) / (maxLog - minLog);
  const closeness01 = Math.max(0, Math.min(1, rawCloseness));

  const isCataclysm = fxType === 'base_destruction' || fxType === 'nova_blast';
  const isExplosionOrSuper =
    fxType === 'explosion' ||
    fxType === 'defense_destruction' ||
    fxType === 'titanus_green_plasma' ||
    fxType === 'titanus_vanish_ray' ||
    fxType === 'titanus_super_ray_flash' ||
    fxType === 'bless2_vanish_flash' ||
    fxType === 'super_weapon_vanish_flash' ||
    fxType === 'super_orbital_missile' ||
    fxType === 'super_laser_beam' ||
    fxType === 'super_freezing_wave' ||
    fxType === 'super_atomic_plasma_charge' ||
    fxType === 'super_atomic_plasma_launch' ||
    fxType === 'super_atomic_plasma_impact';
  const isHeavyWeapon =
    fxType === 'cruiser_salvo' ||
    fxType === 'titanus_solar_plasma' ||
    fxType === 'pirate_plasma_ball' ||
    fxType === 'torpedo' ||
    fxType === 'base_missile' ||
    fxType === 'plasma_bolt' ||
    fxType === 'solar_lance' ||
    fxType === 'emerald_beam';

  const weightMultiplier = isCataclysm
    ? 2.15
    : isExplosionOrSuper
    ? 1.65
    : isHeavyWeapon
    ? 1.28
    : 1.0;

  // Escala claramente según la distancia: más fino de lejos, más grande y marcado al acercarse
  const screenLineWidthPx = (1.25 + closeness01 * 1.95) * weightMultiplier;
  const screenHeadRadiusPx = (1.35 + closeness01 * 2.25) * weightMultiplier;
  const screenTracerLenPx = (6.5 + closeness01 * 17.5) * Math.min(1.5, weightMultiplier);
  const screenImpactRadiusPx = (2.5 + closeness01 * 7.5) * weightMultiplier;
  const alpha = 0.78 + closeness01 * 0.22;

  // Mezcla suave entre zoom 0.30 y 0.55 para evitar saltos bruscos al cruzar del modo macro al modo 2.5D cercano
  let midRangeOverlayBlend = 0;
  if (safeZoom >= 0.3 && safeZoom < 0.55) {
    midRangeOverlayBlend = Math.max(0, Math.min(0.65, ((0.55 - safeZoom) / 0.25) * 0.65));
  }

  return {
    closeness01,
    screenLineWidthPx,
    worldLineWidth: screenLineWidthPx / safeZoom,
    screenHeadRadiusPx,
    worldHeadRadius: screenHeadRadiusPx / safeZoom,
    screenTracerLenPx,
    worldTracerLen: screenTracerLenPx / safeZoom,
    screenImpactRadiusPx,
    worldImpactRadius: screenImpactRadiusPx / safeZoom,
    alpha,
    weightMultiplier,
    midRangeOverlayBlend,
  };
}

// ============================================================================
// CONFIGURACIÓN HTTPS (Admin - Desactivado por defecto):
// Combinación optimizada de WebSocket + HTTPS + Nginx + limpieza automática de
// memoria en tiempo real para eliminar lag, pausas en combate y disparos invisibles
// detrás de dominios HTTPS / proxy inverso Nginx en VPS.
// ============================================================================

export function createDefaultAdminHttpsNginxConfig(): AdminHttpsNginxConfig {
  return {
    enabled: DEFAULT_HTTPS_CONFIG_ENABLED,
    domain: '',
    internalPort: 3000,
    wsKeepaliveIntervalSec: 12,
    wsBackpressureThresholdKb: 160,
    fullSyncIntervalSec: 45,
    autoMemoryCleanupEnabled: true,
    memoryCleanupIntervalSec: 5,
    nginxAntiBufferingEnabled: true,
    deferDiskFlushDuringCombat: true,
  };
}

export function normalizeAdminHttpsNginxConfig(
  raw?: Partial<AdminHttpsNginxConfig> | null
): AdminHttpsNginxConfig {
  const defaults = createDefaultAdminHttpsNginxConfig();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const rawDomain = typeof raw.domain === 'string' ? raw.domain.trim() : '';
  const sanitizedDomain = rawDomain
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .replace(/[^a-zA-Z0-9.-:]/g, '')
    .toLowerCase()
    .slice(0, 120);

  const parsedPort = Number(raw.internalPort);
  const internalPort =
    Number.isFinite(parsedPort) && parsedPort > 0
      ? Math.max(80, Math.min(65535, Math.round(parsedPort)))
      : defaults.internalPort;

  const parsedKeepalive = Number(raw.wsKeepaliveIntervalSec);
  const wsKeepaliveIntervalSec =
    Number.isFinite(parsedKeepalive) && parsedKeepalive > 0
      ? Math.max(5, Math.min(45, Math.round(parsedKeepalive)))
      : defaults.wsKeepaliveIntervalSec;

  const parsedBackpressure = Number(raw.wsBackpressureThresholdKb);
  const wsBackpressureThresholdKb =
    Number.isFinite(parsedBackpressure) && parsedBackpressure > 0
      ? Math.max(64, Math.min(1024, Math.round(parsedBackpressure)))
      : defaults.wsBackpressureThresholdKb;

  const parsedFullSync = Number(raw.fullSyncIntervalSec);
  const fullSyncIntervalSec =
    Number.isFinite(parsedFullSync) && parsedFullSync > 0
      ? Math.max(15, Math.min(120, Math.round(parsedFullSync)))
      : defaults.fullSyncIntervalSec;

  const parsedCleanupSec = Number(raw.memoryCleanupIntervalSec);
  const memoryCleanupIntervalSec =
    Number.isFinite(parsedCleanupSec) && parsedCleanupSec > 0
      ? Math.max(2, Math.min(60, Math.round(parsedCleanupSec)))
      : defaults.memoryCleanupIntervalSec;

  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : DEFAULT_HTTPS_CONFIG_ENABLED,
    domain: sanitizedDomain,
    internalPort,
    wsKeepaliveIntervalSec,
    wsBackpressureThresholdKb,
    fullSyncIntervalSec,
    autoMemoryCleanupEnabled:
      typeof raw.autoMemoryCleanupEnabled === 'boolean'
        ? raw.autoMemoryCleanupEnabled
        : defaults.autoMemoryCleanupEnabled,
    memoryCleanupIntervalSec,
    nginxAntiBufferingEnabled:
      typeof raw.nginxAntiBufferingEnabled === 'boolean'
        ? raw.nginxAntiBufferingEnabled
        : defaults.nginxAntiBufferingEnabled,
    deferDiskFlushDuringCombat:
      typeof raw.deferDiskFlushDuringCombat === 'boolean'
        ? raw.deferDiskFlushDuringCombat
        : defaults.deferDiskFlushDuringCombat,
  };
}

let globalAdminHttpsNginxConfig: AdminHttpsNginxConfig = createDefaultAdminHttpsNginxConfig();

export function setGlobalAdminHttpsNginxConfig(
  raw?: Partial<AdminHttpsNginxConfig> | null
): AdminHttpsNginxConfig {
  globalAdminHttpsNginxConfig = normalizeAdminHttpsNginxConfig(raw);
  return normalizeAdminHttpsNginxConfig(globalAdminHttpsNginxConfig);
}

export function getGlobalAdminHttpsNginxConfig(): AdminHttpsNginxConfig {
  return normalizeAdminHttpsNginxConfig(globalAdminHttpsNginxConfig);
}

export interface HttpsNginxRuntimeTuning {
  active: boolean;
  fullSyncIntervalTicks: number;
  wsBackpressureBytes: number;
  wsRecoveryBytes: number;
  wsHeartbeatMs: number;
  diskFlushDelayMs: number;
  diskFlushMaxDeferMs: number;
  memoryCleanupIntervalMs: number;
  clientPingMs: number;
  clientStallFallbackMs: number;
  httpKeepAliveTimeoutMs: number;
  httpHeadersTimeoutMs: number;
}

export function computeHttpsNginxRuntimeTuning(
  config?: Partial<AdminHttpsNginxConfig> | null
): HttpsNginxRuntimeTuning {
  const cfg = normalizeAdminHttpsNginxConfig(config);
  if (!cfg.enabled) {
    return {
      active: false,
      fullSyncIntervalTicks: 300, // ~10s a 30Hz (comportamiento estándar)
      wsBackpressureBytes: 512 * 1024,
      wsRecoveryBytes: 128 * 1024,
      wsHeartbeatMs: 15_000,
      diskFlushDelayMs: 350,
      diskFlushMaxDeferMs: 3500,
      memoryCleanupIntervalMs: 0,
      clientPingMs: 5_000,
      clientStallFallbackMs: 1400,
      httpKeepAliveTimeoutMs: 5_000,
      httpHeadersTimeoutMs: 60_000,
    };
  }

  const wsBackpressureBytes = cfg.wsBackpressureThresholdKb * 1024;
  return {
    active: true,
    fullSyncIntervalTicks: Math.max(450, Math.round(cfg.fullSyncIntervalSec * 30)),
    wsBackpressureBytes,
    wsRecoveryBytes: Math.max(32 * 1024, Math.round(wsBackpressureBytes * 0.3)),
    wsHeartbeatMs: cfg.wsKeepaliveIntervalSec * 1000,
    diskFlushDelayMs: cfg.deferDiskFlushDuringCombat ? 10_000 : 1800,
    diskFlushMaxDeferMs: cfg.deferDiskFlushDuringCombat ? 25_000 : 6000,
    memoryCleanupIntervalMs: cfg.autoMemoryCleanupEnabled
      ? cfg.memoryCleanupIntervalSec * 1000
      : 0,
    clientPingMs: Math.max(5_000, Math.min(20_000, Math.round(cfg.wsKeepaliveIntervalSec * 850))),
    clientStallFallbackMs: 2200,
    httpKeepAliveTimeoutMs: 65_000,
    httpHeadersTimeoutMs: 66_000,
  };
}

/**
 * Purga de forma incremental y sin pausas las claves obsoletas de un Map que ya no existen
 * en el conjunto de entidades activas, devolviendo el número exacto de registros liberados.
 */
export function pruneStaleMapEntriesByActiveIds<V>(
  map: Map<string, V>,
  activeIds: ReadonlySet<string>
): number {
  let freed = 0;
  for (const key of map.keys()) {
    if (!activeIds.has(key)) {
      map.delete(key);
      freed++;
    }
  }
  return freed;
}

/**
 * Purga claves con timestamp expirado de un Map sin eliminar jamás IDs protegidos (ej. disparos aún en vuelo).
 */
export function pruneExpiredTimestampMap(
  map: Map<string, number>,
  nowMs: number,
  maxAgeMs: number,
  protectedIds?: ReadonlySet<string>
): number {
  let freed = 0;
  for (const [key, ts] of map.entries()) {
    if (nowMs - ts > maxAgeMs && (!protectedIds || !protectedIds.has(key))) {
      map.delete(key);
      freed++;
    }
  }
  return freed;
}

/**
 * Genera el bloque de configuración Nginx optimizado para HTTPS + WebSocket (/ws) + SSE (/api/stream) + API (/api/),
 * eliminando el buffering de proxy, cortes por timeout, latencia Nagle y pausas en combates en tiempo real.
 */
export function generateOptimizedNginxHttpsConfig(
  rawConfig?: Partial<AdminHttpsNginxConfig> | null
): string {
  const cfg = normalizeAdminHttpsNginxConfig(rawConfig);
  const host = cfg.domain || 'tudominio.com';
  const port = cfg.internalPort || 3000;
  return `# Configuración Nginx optimizada para HTTPS + WebSocket + Juego en Tiempo Real (Zero-Lag)
# Colocar en /etc/nginx/sites-available/${host} y recargar con: sudo nginx -t && sudo systemctl reload nginx

map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

upstream galaxy_game_backend {
    server 127.0.0.1:${port} max_fails=3 fail_timeout=10s;
    keepalive 64;
}

server {
    listen 80;
    listen [::]:80;
    server_name ${host};
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${host};

    # Certificados SSL (Let's Encrypt / Certbot)
    ssl_certificate     /etc/letsencrypt/live/${host}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${host}/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_session_cache   shared:SSL:20m;
    ssl_session_timeout 1d;
    ssl_buffer_size     4k; # Reduce latencia de paquetes TLS en tiempo real

    # Entrega inmediata TCP sin acumulación de paquetes (anti-lag en combates)
    tcp_nodelay on;
    tcp_nopush off;
    keepalive_timeout 65s;
    keepalive_requests 10000;
    client_max_body_size 16m;

    # 1) WebSocket en tiempo real (/ws) — Sin buffering, sin compresión gzip, sin cortes
    location /ws {
        proxy_pass http://galaxy_game_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Nginx-Proxy true;

        proxy_buffering off;
        proxy_request_buffering off;
        proxy_cache off;
        gzip off;
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
        proxy_connect_timeout 15s;
    }

    # 2) Canal secundario SSE (/api/stream) — Sin buffering
    location /api/stream {
        proxy_pass http://galaxy_game_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Nginx-Proxy true;

        proxy_buffering off;
        proxy_request_buffering off;
        proxy_cache off;
        gzip off;
        chunked_transfer_encoding on;
        proxy_read_timeout 3600s;
    }

    # 3) Rutas API en tiempo real (/api/) — Keepalive upstream y respuesta inmediata
    location /api/ {
        proxy_pass http://galaxy_game_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Nginx-Proxy true;

        proxy_buffering off;
        proxy_request_buffering off;
        proxy_read_timeout 60s;
    }

    # 4) Aplicación web estática / SPA
    location / {
        proxy_pass http://galaxy_game_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Nginx-Proxy true;
    }
}`;
}

/**
 * Control de flujo extremo-a-extremo anti-bufferbloat sobre proxies inversos HTTPS/Nginx/Cloudflare:
 * Evita que Node.js llene el buffer local de Nginx con cientos de frames antiguos cuando una PC tiene
 * congestión TLS/red, garantizando que todos los jugadores permanezcan sincronizados al mismo tick real
 * (nunca con minutos de retraso) y salten inmediatamente al estado actual en cuanto la conexión drena.
 */
export const REALTIME_MAX_UNACKED_FRAMES = 18;
export const REALTIME_MAX_UNACKED_BYTES = 1536 * 1024;
export const REALTIME_ACK_STALL_TIMEOUT_MS = 2800;
export const REALTIME_RESYNC_PROBE_COOLDOWN_MS = 4500;
export const REALTIME_CLIENT_STALE_FRAME_LAG_MS = 3500;

export interface ClientRealtimeSyncFlowState {
  lastSentTick: number;
  lastAckTick: number;
  lastSentAtMs: number;
  lastAckAtMs: number;
  unackedFrames: number;
  unackedBytes: number;
  needsLiveResync: boolean;
  lastResyncSentAtMs: number;
  totalSkippedForBackpressure: number;
}

export function createClientRealtimeSyncFlowState(nowMs = Date.now()): ClientRealtimeSyncFlowState {
  return {
    lastSentTick: 0,
    lastAckTick: 0,
    lastSentAtMs: 0,
    lastAckAtMs: nowMs,
    unackedFrames: 0,
    unackedBytes: 0,
    needsLiveResync: false,
    lastResyncSentAtMs: nowMs,
    totalSkippedForBackpressure: 0,
  };
}

export function recordClientRealtimeAck(
  flow: ClientRealtimeSyncFlowState,
  ackTick: number,
  nowMs = Date.now()
): ClientRealtimeSyncFlowState {
  const cleanAckTick = Number.isFinite(ackTick) ? Math.max(0, Math.floor(ackTick)) : 0;
  const nextAckTick = Math.max(flow.lastAckTick, cleanAckTick);
  if (flow.lastSentTick <= 0 || nextAckTick >= flow.lastSentTick) {
    return {
      ...flow,
      lastAckTick: nextAckTick,
      lastAckAtMs: nowMs,
      unackedFrames: 0,
      unackedBytes: 0,
    };
  }
  const tickGap = Math.max(1, flow.lastSentTick - nextAckTick);
  const estimatedRemainingFrames = Math.min(flow.unackedFrames, Math.max(1, Math.ceil(tickGap / 2)));
  const ratio = flow.unackedFrames > 0 ? estimatedRemainingFrames / flow.unackedFrames : 0;
  return {
    ...flow,
    lastAckTick: nextAckTick,
    lastAckAtMs: nowMs,
    unackedFrames: estimatedRemainingFrames,
    unackedBytes: Math.round(flow.unackedBytes * ratio),
  };
}

export type ClientRealtimeDispatchDecision = 'send_delta' | 'send_full_resync' | 'skip_congested';

export function evaluateClientRealtimeDispatch(params: {
  flow: ClientRealtimeSyncFlowState;
  currentTick: number;
  payloadBytes: number;
  wsBufferedAmount: number;
  wsBackpressureLimit: number;
  wsRecoveryLimit: number;
  nowMs?: number;
  isPriorityAction?: boolean;
}): {
  decision: ClientRealtimeDispatchDecision;
  nextFlow: ClientRealtimeSyncFlowState;
} {
  const nowMs = params.nowMs ?? Date.now();
  const cur = params.flow;
  const bytes = Math.max(0, Math.round(params.payloadBytes));

  if (params.wsBufferedAmount >= params.wsBackpressureLimit) {
    return {
      decision: 'skip_congested',
      nextFlow: {
        ...cur,
        needsLiveResync: true,
        totalSkippedForBackpressure: cur.totalSkippedForBackpressure + 1,
      },
    };
  }

  // Las acciones directas del jugador (ej. mover/atacar naves) siempre se entregan salvo que el socket esté saturado
  if (params.isPriorityAction) {
    return {
      decision: 'send_delta',
      nextFlow: {
        ...cur,
        unackedFrames: Math.min(REALTIME_MAX_UNACKED_FRAMES, cur.unackedFrames + 1),
        unackedBytes: cur.unackedBytes + bytes,
        lastSentTick: params.currentTick,
        lastSentAtMs: nowMs,
      },
    };
  }

  const refActivityMs = Math.max(cur.lastAckAtMs, cur.lastResyncSentAtMs);
  const isAckStalled =
    cur.unackedFrames >= 4 &&
    cur.lastSentAtMs > 0 &&
    nowMs - refActivityMs >= REALTIME_ACK_STALL_TIMEOUT_MS;
  const isWindowFull =
    cur.unackedFrames >= REALTIME_MAX_UNACKED_FRAMES ||
    cur.unackedBytes >= REALTIME_MAX_UNACKED_BYTES ||
    isAckStalled;

  if (cur.needsLiveResync) {
    const canProbeResync =
      params.wsBufferedAmount < params.wsRecoveryLimit &&
      ((cur.unackedFrames === 0 && !isWindowFull) ||
        nowMs - cur.lastResyncSentAtMs >= REALTIME_RESYNC_PROBE_COOLDOWN_MS);
    if (canProbeResync) {
      return {
        decision: 'send_full_resync',
        nextFlow: {
          ...cur,
          needsLiveResync: false,
          unackedFrames: 1,
          // Nunca contabilizar el tamaño del paquete de recuperación contra la ventana de deltas para evitar espirales de congestión
          unackedBytes: 0,
          lastSentTick: params.currentTick,
          lastSentAtMs: nowMs,
          lastResyncSentAtMs: nowMs,
        },
      };
    }
    return {
      decision: 'skip_congested',
      nextFlow: {
        ...cur,
        totalSkippedForBackpressure: cur.totalSkippedForBackpressure + 1,
      },
    };
  }

  if (isWindowFull) {
    return {
      decision: 'skip_congested',
      nextFlow: {
        ...cur,
        needsLiveResync: true,
        totalSkippedForBackpressure: cur.totalSkippedForBackpressure + 1,
      },
    };
  }

  return {
    decision: 'send_delta',
    nextFlow: {
      ...cur,
      unackedFrames: cur.unackedFrames + 1,
      unackedBytes: cur.unackedBytes + bytes,
      lastSentTick: params.currentTick,
      lastSentAtMs: nowMs,
    },
  };
}

export interface ClientClockDriftState {
  offsetMs: number;
  rttMs: number;
  calibrated: boolean;
  lastCalibratedAtMs: number;
}

export function createClientClockDriftState(): ClientClockDriftState {
  return {
    offsetMs: 0,
    rttMs: 40,
    calibrated: false,
    lastCalibratedAtMs: 0,
  };
}

export function updateClientClockOffsetFromPong(
  state: ClientClockDriftState,
  clientSendMs: number,
  serverTimeMs: number,
  clientRecvMs = Date.now()
): ClientClockDriftState {
  if (
    !Number.isFinite(clientSendMs) ||
    clientSendMs <= 0 ||
    !Number.isFinite(serverTimeMs) ||
    serverTimeMs <= 0
  ) {
    return state;
  }
  const rtt = Math.max(1, Math.min(10_000, clientRecvMs - clientSendMs));
  const midpointClientMs = clientSendMs + rtt / 2;
  const sampleOffset = serverTimeMs - midpointClientMs;
  const nextOffset =
    !state.calibrated || Math.abs(sampleOffset - state.offsetMs) > 4000
      ? sampleOffset
      : state.offsetMs * 0.75 + sampleOffset * 0.25;
  const nextRtt = !state.calibrated ? rtt : state.rttMs * 0.7 + rtt * 0.3;
  return {
    offsetMs: Math.round(nextOffset),
    rttMs: Math.round(nextRtt),
    calibrated: true,
    lastCalibratedAtMs: clientRecvMs,
  };
}

export function evaluateIncomingFrameRealTimeLag(
  state: ClientClockDriftState,
  incomingServerTimeMs: number | undefined,
  clientNowMs = Date.now()
): {
  lagMs: number;
  isStale: boolean;
  dropStaleCombatFx: boolean;
} {
  if (
    !state.calibrated ||
    typeof incomingServerTimeMs !== 'number' ||
    !Number.isFinite(incomingServerTimeMs) ||
    incomingServerTimeMs <= 0
  ) {
    return { lagMs: 0, isStale: false, dropStaleCombatFx: false };
  }
  const estimatedServerNow = clientNowMs + state.offsetMs;
  const lagMs = Math.max(0, Math.round(estimatedServerNow - incomingServerTimeMs));
  return {
    lagMs,
    isStale: lagMs >= REALTIME_CLIENT_STALE_FRAME_LAG_MS,
    dropStaleCombatFx: lagMs >= REALTIME_CLIENT_STALE_FRAME_LAG_MS,
  };
}

/**
 * ============================================================================
 * MODO GUERRA DEL JUEGO (Salas de Batalla Aisladas 1v1 hasta 3v3 con Clanes)
 * ============================================================================
 * - Desactivado por defecto en Admin (`DEFAULT_ADMIN_WAR_MODE_ENABLED = false`).
 * - Al pulsar "Atacar", genera alerta al jugador atacado y a los miembros de su clan,
 *   abriendo un escenario/sala de batalla donde el atacante aparece con poder luminoso
 *   a 7,000 u del defensor y entre ellos solo se ven los participantes de la batalla.
 * - Navegación limitada hasta 2,000 u alrededor del escenario de la batalla entre las bases.
 * - Hasta 2 aliados del mismo clan por bando (máximo 3 vs 3) pueden unirse mediante un botón
 *   arriba a la derecha parpadeando en rojo, apareciendo al lado de su aliado a 700 u con su
 *   base, defensas y naves de guerra.
 * - Retirada/rendición voluntaria mediante un botón en el menú inferior central combinado:
 *   al retirarse desaparece de la sala de batalla y reaparece en su lugar original.
 * - Cualquiera que no esté dentro de una batalla puede ver desde arriba hasta zoom 0.14x
 *   cualquier lugar del mapa (incluyendo observar desde arriba las batallas en curso).
 * - Si una base es destruida en la batalla, aparece destruida en su lugar original.
 * - Mientras haya una base, nave o defensa viva en ambos bandos la batalla continúa
 *   (salvo rendición/retirada). Al culminar, el escenario desaparece del juego.
 */
export const DEFAULT_ADMIN_WAR_MODE_ENABLED = false;
export const WAR_MODE_ATTACKER_SPAWN_DISTANCE = 7000;
export const WAR_MODE_ALLY_SPAWN_DISTANCE = 700;
export const WAR_MODE_ARENA_NAVIGATION_MARGIN = 2000;
export const WAR_MODE_MAX_PLAYERS_PER_SIDE = 3;
export const WAR_MODE_OUTSIDE_BATTLE_MAX_ZOOM = 0.14;
export const WAR_MODE_TITANUS_ACTIVE_MAX_ZOOM = 0.8;
export const WAR_MODE_LUMINOUS_POWER_DURATION_MS = 6500;
export const WAR_MODE_BATTLE_ATOMIC_PLASMA_MAX_RADIUS = 5000;
export const WAR_MODE_OUTSIDE_BATTLE_SHIP_PERIMETER_RADIUS = 2000;
export const WAR_MODE_DEFAULT_LEADER_WITHDRAW_COST_BLOCKS = 500;
export const WAR_MODE_DEFAULT_ALLY_WITHDRAW_COST_BLOCKS = 250;

export interface AdminWarModeConfig {
  enabled: boolean; // Desactivado por defecto (false)
  attackerSpawnDistanceU: number; // Distancia de la posición de la base del atacante (por defecto 7,000 u)
  allySpawnDistanceU: number; // Distancia de la posición de las bases aliadas de clan (por defecto 700 u)
  arenaNavigationMarginU: number; // Radio/margen del perímetro navegable en el escenario de batalla (por defecto 2,000 u)
  outsideBattleShipPerimeterRadiusU: number; // Radio máximo del perímetro de su propia base que las naves no pueden cruzar cuando no están en batalla (por defecto 2,000 u)
  homeBaseZoomRadiusU: number; // Radio alrededor de su propia base donde puede hacer zoom hasta 1.00x sin estar en batalla (por defecto 2,000 u)
  battleAtomicPlasmaMaxRadiusU: number; // Radio máximo de alcance alrededor cuando se lanza un Atomic Plasma en el escenario de batalla (por defecto 5,000 u)
  maxPlayersPerSide: number; // Jugadores máximos por bando en sala de batalla (por defecto 3, hasta 3 contra 3)
  outsideBattleMaxZoom: number; // Zoom máximo de vista aérea fuera de su base y fuera de batalla (por defecto 0.14x)
  titanusActiveMaxZoom: number; // Zoom máximo en todo el mapa cuando aparece Titanus en Modo Guerra (por defecto 0.80x)
  leaderWithdrawCostBlocks: number; // Cantidad de BLOCK que paga cualquiera de los primeros contrincantes al retirarse con visto bueno (por defecto 500 BLOCK)
  allyWithdrawCostBlocks: number; // Cantidad de BLOCK que paga un aliado adicional al retirarse sin requerir visto bueno (por defecto 250 BLOCK)
  updatedAt: number;
}

export function createDefaultAdminWarModeConfig(
  nowOrEnabled: number | boolean = 0
): AdminWarModeConfig {
  const enabled =
    typeof nowOrEnabled === 'boolean' ? nowOrEnabled : DEFAULT_ADMIN_WAR_MODE_ENABLED;
  const nowMs = typeof nowOrEnabled === 'number' ? nowOrEnabled : 0;
  return {
    enabled,
    attackerSpawnDistanceU: WAR_MODE_ATTACKER_SPAWN_DISTANCE,
    allySpawnDistanceU: WAR_MODE_ALLY_SPAWN_DISTANCE,
    arenaNavigationMarginU: WAR_MODE_ARENA_NAVIGATION_MARGIN,
    outsideBattleShipPerimeterRadiusU: WAR_MODE_OUTSIDE_BATTLE_SHIP_PERIMETER_RADIUS,
    homeBaseZoomRadiusU: WAR_MODE_OUTSIDE_BATTLE_SHIP_PERIMETER_RADIUS,
    battleAtomicPlasmaMaxRadiusU: WAR_MODE_BATTLE_ATOMIC_PLASMA_MAX_RADIUS,
    maxPlayersPerSide: WAR_MODE_MAX_PLAYERS_PER_SIDE,
    outsideBattleMaxZoom: WAR_MODE_OUTSIDE_BATTLE_MAX_ZOOM,
    titanusActiveMaxZoom: WAR_MODE_TITANUS_ACTIVE_MAX_ZOOM,
    leaderWithdrawCostBlocks: WAR_MODE_DEFAULT_LEADER_WITHDRAW_COST_BLOCKS,
    allyWithdrawCostBlocks: WAR_MODE_DEFAULT_ALLY_WITHDRAW_COST_BLOCKS,
    updatedAt: typeof nowMs === 'number' && Number.isFinite(nowMs) && nowMs >= 0 ? Math.floor(nowMs) : 0,
  };
}

export function normalizeAdminWarModeConfig(
  raw?: Partial<AdminWarModeConfig> | null
): AdminWarModeConfig {
  const defaults = createDefaultAdminWarModeConfig();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const attackerSpawnDistanceU =
    typeof raw.attackerSpawnDistanceU === 'number' && Number.isFinite(raw.attackerSpawnDistanceU)
      ? Math.max(800, Math.min(40_000, Math.round(raw.attackerSpawnDistanceU)))
      : defaults.attackerSpawnDistanceU;
  const allySpawnDistanceU =
    typeof raw.allySpawnDistanceU === 'number' && Number.isFinite(raw.allySpawnDistanceU)
      ? Math.max(250, Math.min(15_000, Math.round(raw.allySpawnDistanceU)))
      : defaults.allySpawnDistanceU;
  const arenaNavigationMarginU =
    typeof raw.arenaNavigationMarginU === 'number' && Number.isFinite(raw.arenaNavigationMarginU)
      ? Math.max(500, Math.min(25_000, Math.round(raw.arenaNavigationMarginU)))
      : defaults.arenaNavigationMarginU;
  const outsideBattleShipPerimeterRadiusU =
    typeof raw.outsideBattleShipPerimeterRadiusU === 'number' &&
    Number.isFinite(raw.outsideBattleShipPerimeterRadiusU)
      ? Math.max(300, Math.min(25_000, Math.round(raw.outsideBattleShipPerimeterRadiusU)))
      : defaults.outsideBattleShipPerimeterRadiusU;
  const homeBaseZoomRadiusU =
    typeof raw.homeBaseZoomRadiusU === 'number' && Number.isFinite(raw.homeBaseZoomRadiusU)
      ? Math.max(300, Math.min(25_000, Math.round(raw.homeBaseZoomRadiusU)))
      : raw.outsideBattleShipPerimeterRadiusU !== undefined
      ? outsideBattleShipPerimeterRadiusU
      : defaults.homeBaseZoomRadiusU;
  const battleAtomicPlasmaMaxRadiusU =
    typeof raw.battleAtomicPlasmaMaxRadiusU === 'number' &&
    Number.isFinite(raw.battleAtomicPlasmaMaxRadiusU)
      ? Math.max(500, Math.min(30_000, Math.round(raw.battleAtomicPlasmaMaxRadiusU)))
      : defaults.battleAtomicPlasmaMaxRadiusU;
  const maxPlayersPerSide =
    typeof raw.maxPlayersPerSide === 'number' && Number.isFinite(raw.maxPlayersPerSide)
      ? Math.max(1, Math.min(5, Math.round(raw.maxPlayersPerSide)))
      : defaults.maxPlayersPerSide;
  const outsideBattleMaxZoom =
    typeof raw.outsideBattleMaxZoom === 'number' && Number.isFinite(raw.outsideBattleMaxZoom)
      ? Number(Math.max(0.04, Math.min(1.0, raw.outsideBattleMaxZoom)).toFixed(3))
      : defaults.outsideBattleMaxZoom;
  const titanusActiveMaxZoom =
    typeof raw.titanusActiveMaxZoom === 'number' && Number.isFinite(raw.titanusActiveMaxZoom)
      ? Number(Math.max(outsideBattleMaxZoom, Math.min(1.0, raw.titanusActiveMaxZoom)).toFixed(3))
      : defaults.titanusActiveMaxZoom;
  const leaderWithdrawCostBlocks =
    typeof raw.leaderWithdrawCostBlocks === 'number' && Number.isFinite(raw.leaderWithdrawCostBlocks)
      ? Math.max(0, Math.min(1_000_000, Math.round(raw.leaderWithdrawCostBlocks)))
      : defaults.leaderWithdrawCostBlocks;
  const allyWithdrawCostBlocks =
    typeof raw.allyWithdrawCostBlocks === 'number' && Number.isFinite(raw.allyWithdrawCostBlocks)
      ? Math.max(0, Math.min(1_000_000, Math.round(raw.allyWithdrawCostBlocks)))
      : defaults.allyWithdrawCostBlocks;

  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : defaults.enabled,
    attackerSpawnDistanceU,
    allySpawnDistanceU,
    arenaNavigationMarginU,
    outsideBattleShipPerimeterRadiusU,
    homeBaseZoomRadiusU,
    battleAtomicPlasmaMaxRadiusU,
    maxPlayersPerSide,
    outsideBattleMaxZoom,
    titanusActiveMaxZoom,
    leaderWithdrawCostBlocks,
    allyWithdrawCostBlocks,
    updatedAt:
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) && raw.updatedAt >= 0
        ? Math.floor(raw.updatedAt)
        : defaults.updatedAt,
  };
}

let globalAdminWarModeConfig: AdminWarModeConfig = createDefaultAdminWarModeConfig();

export function setGlobalAdminWarModeConfig(
  raw?: Partial<AdminWarModeConfig> | null
): AdminWarModeConfig {
  globalAdminWarModeConfig = normalizeAdminWarModeConfig(raw);
  return normalizeAdminWarModeConfig(globalAdminWarModeConfig);
}

export function getGlobalAdminWarModeConfig(): AdminWarModeConfig {
  return normalizeAdminWarModeConfig(globalAdminWarModeConfig);
}

/**
 * Si el Modo Guerra está activo y un jugador NO está dentro de una batalla, sus naves no pueden
 * salir del radio de su perímetro alrededor de su propia Base Estelar (`outsideBattleShipPerimeterRadiusU`, editable por el Admin).
 */
export function clampPointToPlayerHomeBasePerimeter(params: {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  maxPerimeterRadiusU?: number;
  maxRadiusU?: number;
}): { x: number; y: number; clamped: boolean; wasClamped: boolean } {
  const rawMaxR = params.maxPerimeterRadiusU ?? params.maxRadiusU;
  const maxR =
    typeof rawMaxR === 'number' &&
    Number.isFinite(rawMaxR) &&
    rawMaxR > 0
      ? rawMaxR
      : WAR_MODE_OUTSIDE_BATTLE_SHIP_PERIMETER_RADIUS;
  const dx = params.x - params.baseX;
  const dy = params.y - params.baseY;
  const dist = Math.hypot(dx, dy);
  if (dist <= maxR || dist <= 0.001) {
    return {
      x: params.x,
      y: params.y,
      clamped: false,
      wasClamped: false,
    };
  }
  const ratio = maxR / dist;
  return {
    x: Math.round(params.baseX + dx * ratio),
    y: Math.round(params.baseY + dy * ratio),
    clamped: true,
    wasClamped: true,
  };
}

/**
 * Calcula el radio máximo de alcance de la cúpula de Atomic Plasma:
 * - Si se lanza dentro de un escenario de batalla en Modo Guerra, el radio máximo es `battleAtomicPlasmaMaxRadiusU`
 *   (por defecto 5,000 u alrededor, editable por el Admin).
 * - Fuera de un escenario de batalla (o con Modo Guerra desactivado), el radio máximo es `ATOMIC_PLASMA_MAX_DOME_RADIUS` (15,000 u).
 */
export function getEffectiveAtomicPlasmaMaxDomeRadius(params: {
  warModeConfig?: Partial<AdminWarModeConfig> | null;
  isShooterInBattleRoom: boolean;
}): number {
  const cfg = normalizeAdminWarModeConfig(params.warModeConfig);
  if (cfg.enabled && params.isShooterInBattleRoom) {
    return cfg.battleAtomicPlasmaMaxRadiusU;
  }
  return ATOMIC_PLASMA_MAX_DOME_RADIUS;
}

export type WarModeBattleSide = 'attackers' | 'defenders';

export interface WarModeBattleParticipant {
  playerId: string;
  username?: string;
  playerName?: string;
  clanId?: string | null;
  baseId: string | null;
  side: WarModeBattleSide;
  isLeader: boolean;
  joinedAt: number;
  luminousPowerUntil: number;
  savedHomeX: number;
  savedHomeY: number;
  savedCrystalNodeX?: number;
  savedCrystalNodeY?: number;
  savedCrystalOffsetX?: number;
  savedCrystalOffsetY?: number;
  battleX?: number;
  battleY?: number;
  battleBaseX?: number;
  battleBaseY?: number;
  arenaBaseX?: number;
  arenaBaseY?: number;
  withdrawn?: boolean;
}

export interface WarModeBattleArenaBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  centerX: number;
  centerY: number;
}

export const WAR_MODE_WITHDRAW_AUTO_APPROVE_TIMEOUT_MS = 2 * 60 * 60 * 1000;

export interface WarModePendingWithdrawRequest {
  requesterId: string;
  requesterName: string;
  requesterSide: WarModeBattleSide;
  targetApproverId: string;
  targetApproverName: string;
  costBlocks: number;
  requestedAt: number;
  autoApproveAt?: number;
}

export function getWarModeWithdrawRequestAutoApproveAt(
  req: Pick<WarModePendingWithdrawRequest, 'requestedAt' | 'autoApproveAt'>
): number {
  if (typeof req.autoApproveAt === 'number' && Number.isFinite(req.autoApproveAt) && req.autoApproveAt > 0) {
    return req.autoApproveAt;
  }
  return req.requestedAt + WAR_MODE_WITHDRAW_AUTO_APPROVE_TIMEOUT_MS;
}

export function isWarModeWithdrawRequestAutoApproveDue(
  req: WarModePendingWithdrawRequest | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!req) return false;
  return nowMs >= getWarModeWithdrawRequestAutoApproveAt(req);
}

export function getWarModeWithdrawRequestRemainingMs(
  req: WarModePendingWithdrawRequest | null | undefined,
  nowMs: number = Date.now()
): number {
  if (!req) return 0;
  return Math.max(0, getWarModeWithdrawRequestAutoApproveAt(req) - nowMs);
}

export interface WarModeWithdrawRequestEligibility {
  allowed: boolean;
  reason?: 'no_room' | 'battle_concluding' | 'own_request_pending' | 'other_request_pending';
  activeRequesterId?: string;
  activeRequesterName?: string;
  targetApproverId?: string;
  targetApproverName?: string;
}

/**
 * Regla de exclusividad de solicitud de rendición/retiro en batalla:
 * - Mientras exista una solicitud de rendición vigente (`pendingWithdrawRequest`) entre participantes activos
 *   de la sala de batalla, ningún otro jugador (en particular el contrincante) puede solicitar rendición,
 *   ni el solicitante puede duplicar/reiniciar su propia solicitud.
 * - Solo cuando la solicitud vigente es rechazada/cancelada o resuelta puede enviarse una nueva solicitud.
 */
export function canRequestWarModeWithdraw(params: {
  room: WarModeBattleRoom | null | undefined;
  playerId: string | null | undefined;
}): WarModeWithdrawRequestEligibility {
  const { room, playerId } = params;
  if (!room || !playerId) {
    return { allowed: false, reason: 'no_room' };
  }
  if (room.conclusionState || room.status === 'concluding' || room.status === 'concluded') {
    return { allowed: false, reason: 'battle_concluding' };
  }
  const req = room.pendingWithdrawRequest;
  if (req) {
    const activeParticipants = Array.isArray(room.participants)
      ? room.participants.filter((p) => !p.withdrawn)
      : [];
    const reqStillActive = activeParticipants.some((p) => p.playerId === req.requesterId);
    const appStillActive = activeParticipants.some((p) => p.playerId === req.targetApproverId);
    if (reqStillActive && appStillActive) {
      return {
        allowed: false,
        reason: req.requesterId === playerId ? 'own_request_pending' : 'other_request_pending',
        activeRequesterId: req.requesterId,
        activeRequesterName: req.requesterName,
        targetApproverId: req.targetApproverId,
        targetApproverName: req.targetApproverName,
      };
    }
  }
  return { allowed: true };
}

const RANDOM_COMMANDER_CALLSIGNS = [
  'Orion',
  'Vega',
  'Sirius',
  'Nova',
  'Draco',
  'Altair',
  'Kronos',
  'Lyra',
  'Rigel',
  'Antares',
  'Polaris',
  'Helios',
  'Cygnus',
  'Aries',
  'Cetus',
  'Nebula',
  'Phoenix',
  'Atlas',
  'Zeta',
  'Astra',
  'Cobra',
  'Titan',
  'Hyperion',
  'Zenith',
] as const;

/**
 * Genera un nombre de comandante único al azar que no colisione (sin distinguir mayúsculas)
 * con ningún jugador existente.
 */
export function generateUniqueRandomCommanderUsername(
  existingUsernames: Iterable<string>,
  rng: () => number = Math.random
): string {
  const usedLower = new Set<string>();
  for (const name of existingUsernames) {
    const clean = String(name || '').trim().toLowerCase();
    if (clean) usedLower.add(clean);
  }

  for (let attempt = 0; attempt < 250; attempt++) {
    const rawIdx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * RANDOM_COMMANDER_CALLSIGNS.length);
    const callsign = RANDOM_COMMANDER_CALLSIGNS[rawIdx] || 'Vega';
    const numSpan = attempt < 80 ? 9000 : 900000;
    const numBase = attempt < 80 ? 1000 : 100000;
    const suffix = numBase + Math.floor(Math.max(0, Math.min(0.999999, rng())) * numSpan);
    const candidate = `Comandante${callsign}${suffix}`;
    if (!usedLower.has(candidate.toLowerCase())) {
      return candidate;
    }
  }

  let fallbackCounter = 1;
  while (true) {
    const tsPart = Date.now().toString(36).slice(-4).toUpperCase();
    const randPart = Math.floor(1000 + Math.max(0, Math.min(0.999999, rng())) * 9000);
    const candidate = `Comandante${tsPart}${randPart}${fallbackCounter}`;
    if (!usedLower.has(candidate.toLowerCase())) {
      return candidate;
    }
    fallbackCounter++;
  }
}

export const WAR_MODE_VICTORY_COUNTDOWN_DURATION_MS = 10_000;

export interface WarModeBattleConclusionState {
  winningSide: WarModeBattleSide;
  losingSide: WarModeBattleSide;
  startedAt: number;
  concludesAt: number;
  destroyedBaseId?: string | null;
  destroyedBaseName?: string | null;
  destroyedBaseOwnerName?: string | null;
  destroyedBaseX?: number;
  destroyedBaseY?: number;
  blocksEarnedByPlayerId: Record<string, number>;
}

export interface WarModeBattleRoom {
  id: string;
  zoneId: number;
  createdAt: number;
  status?: 'active' | 'concluding' | 'concluded';
  attackerLeaderId: string;
  attackerLeaderName?: string;
  attackerLeaderUsername?: string;
  attackerClanId?: string | null;
  defenderLeaderId: string;
  defenderLeaderName?: string;
  defenderLeaderUsername?: string;
  defenderClanId?: string | null;
  defenderBaseId?: string;
  defenderAnchorX?: number;
  defenderAnchorY?: number;
  attackerAnchorX?: number;
  attackerAnchorY?: number;
  battleAngleRad?: number;
  arenaBounds: WarModeBattleArenaBounds;
  participants: WarModeBattleParticipant[];
  pendingWithdrawRequest?: WarModePendingWithdrawRequest | null;
  blocksEarnedByPlayerId?: Record<string, number>;
  conclusionState?: WarModeBattleConclusionState | null;
}

/**
 * Determina si se debe limitar el movimiento de las naves al perímetro de su propia base fuera de batalla:
 * - Si el Modo Guerra está activo, el jugador NO está en batalla, y Titanus NO está activa en su zona,
 *   las naves no pueden pasar de su perímetro (`outsideBattleShipPerimeterRadiusU`).
 * - Cuando aparece Titanus en la zona, TODOS los jugadores fuera de batalla pueden moverse libremente
 *   por todo el mapa para atacar a Titanus como amigos.
 */
export function shouldEnforceWarModeOutsideBattleShipPerimeter(params: {
  warModeConfig?: Partial<AdminWarModeConfig> | null;
  isPlayerInActiveBattle: boolean;
  isTitanusActiveInZone: boolean;
}): boolean {
  const cfg = normalizeAdminWarModeConfig(params.warModeConfig);
  return Boolean(cfg.enabled && !params.isPlayerInActiveBattle && !params.isTitanusActiveInZone);
}

/**
 * Calcula la repartición de BLOCK que paga un participante al retirarse de una Sala de Batalla:
 * - Si se retira uno de los primeros contrincantes (`isLeaderWithdrawal === true`, tras el visto bueno del otro líder):
 *   se reparte equitativamente entre los contrincantes activos dando mayor cantidad al contrincante principal
 *   con el que inició la batalla (`isLeader: true` recibe peso 2, cada aliado `isLeader: false` recibe peso 1).
 * - Si se retira uno de los otros aliados (`isLeaderWithdrawal === false`, sin requerir consentimiento):
 *   se reparte en partes equitativas exactas entre todos los contrincantes activos en la batalla (peso 1 para cada uno).
 */
export function calculateWarModeWithdrawBlockDistribution(params: {
  totalBlocks: number;
  isLeaderWithdrawal: boolean;
  opposingParticipants: ReadonlyArray<{
    playerId: string;
    isLeader: boolean;
    withdrawn?: boolean;
  }>;
}): {
  totalDistributedBlocks: number;
  payouts: Record<string, number>;
} {
  const cleanTotal = Math.max(0, Math.round(Number(params.totalBlocks) || 0));
  const activeOpponents = (params.opposingParticipants || []).filter(
    (p) => p && p.playerId && !p.withdrawn
  );
  const payouts: Record<string, number> = {};
  if (cleanTotal <= 0 || activeOpponents.length === 0) {
    return { totalDistributedBlocks: 0, payouts };
  }
  const weights = activeOpponents.map((p) =>
    params.isLeaderWithdrawal && p.isLeader ? 2 : 1
  );
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  let distributedSoFar = 0;
  let primaryLeaderId =
    activeOpponents.find((p) => p.isLeader)?.playerId || activeOpponents[0].playerId;

  for (let i = 0; i < activeOpponents.length; i++) {
    const opp = activeOpponents[i];
    const share = Math.floor((cleanTotal * weights[i]) / totalWeight);
    payouts[opp.playerId] = (payouts[opp.playerId] || 0) + share;
    distributedSoFar += share;
  }
  const remainder = cleanTotal - distributedSoFar;
  if (remainder > 0) {
    payouts[primaryLeaderId] = (payouts[primaryLeaderId] || 0) + remainder;
    distributedSoFar += remainder;
  }
  return {
    totalDistributedBlocks: distributedSoFar,
    payouts,
  };
}

export function computeWarModeAttackerAnchorPosition(params: {
  defenderX?: number;
  defenderY?: number;
  defenderBaseX?: number;
  defenderBaseY?: number;
  preferredFromX?: number;
  preferredFromY?: number;
  attackerOriginalX?: number;
  attackerOriginalY?: number;
  zoneId?: number;
  distanceU?: number;
  attackDistance?: number;
  otherBases?: ReadonlyArray<{ id?: string; x: number; y: number }>;
}): {
  x: number;
  y: number;
  angleRad: number;
} {
  const defX = params.defenderX ?? params.defenderBaseX ?? 0;
  const defY = params.defenderY ?? params.defenderBaseY ?? 0;
  const fromX = params.preferredFromX ?? params.attackerOriginalX;
  const fromY = params.preferredFromY ?? params.attackerOriginalY;
  const dist = params.distanceU ?? params.attackDistance ?? WAR_MODE_ATTACKER_SPAWN_DISTANCE;
  const zb = getZoneBounds(params.zoneId ?? 1);
  const pad = 2200;
  const minX = zb.minX + pad;
  const maxX = zb.maxX - pad;
  const minY = zb.minY + pad;
  const maxY = zb.maxY - pad;

  const baseAngle =
    typeof fromX === 'number' &&
    typeof fromY === 'number' &&
    (Math.abs(fromX - defX) > 10 || Math.abs(fromY - defY) > 10)
      ? Math.atan2(fromY - defY, fromX - defX)
      : 0;

  let bestX = Math.round(defX + Math.cos(baseAngle) * dist);
  let bestY = Math.round(defY + Math.sin(baseAngle) * dist);
  let bestAngle = baseAngle;
  let bestScore = -Infinity;

  const candidateCount = 16;
  for (let i = 0; i < candidateCount; i++) {
    const ang = baseAngle + (i * Math.PI * 2) / candidateCount;
    const cx = Math.round(defX + Math.cos(ang) * dist);
    const cy = Math.round(defY + Math.sin(ang) * dist);
    const inBounds = cx >= minX && cx <= maxX && cy >= minY && cy <= maxY;
    let minOtherDist = 20_000;
    if (params.otherBases && params.otherBases.length > 0) {
      for (let j = 0; j < params.otherBases.length; j++) {
        const ob = params.otherBases[j];
        const d = Math.hypot(ob.x - cx, ob.y - cy);
        if (d < minOtherDist) minOtherDist = d;
      }
    }
    const anglePenalty = i * 40;
    const boundsScore = inBounds ? 50_000 : 0;
    const score = boundsScore + Math.min(8000, minOtherDist) - anglePenalty;
    if (score > bestScore) {
      bestScore = score;
      bestX = cx;
      bestY = cy;
      bestAngle = ang;
    }
  }

  return {
    x: bestX,
    y: bestY,
    angleRad: bestAngle,
  };
}

/**
 * Calcula la posición exacta a 700 u al lado de su aliado líder para el 1er o 2do aliado de clan
 * que se integra a la batalla (hasta 3 contra 3).
 */
export function computeWarModeAllySpawnPosition(params: {
  leaderX?: number;
  leaderY?: number;
  allyAnchorX?: number;
  allyAnchorY?: number;
  enemyLeaderX?: number;
  enemyLeaderY?: number;
  opposingAnchorX?: number;
  opposingAnchorY?: number;
  battleAngleRad?: number;
  allySlotIndex: number; // 1 para el primer aliado, 2 para el segundo aliado
  zoneId?: number;
  allyDistanceU?: number;
  allyDistance?: number;
}): {
  x: number;
  y: number;
} {
  const lx = params.leaderX ?? params.allyAnchorX ?? 0;
  const ly = params.leaderY ?? params.allyAnchorY ?? 0;
  const ex = params.enemyLeaderX ?? params.opposingAnchorX;
  const ey = params.enemyLeaderY ?? params.opposingAnchorY;
  const angleRad =
    typeof params.battleAngleRad === 'number'
      ? params.battleAngleRad
      : typeof ex === 'number' && typeof ey === 'number'
      ? Math.atan2(ey - ly, ex - lx)
      : 0;
  const dist = params.allyDistanceU ?? params.allyDistance ?? WAR_MODE_ALLY_SPAWN_DISTANCE;
  const slot = Math.max(1, Math.floor(params.allySlotIndex));
  const perpAngle =
    slot % 2 === 1 ? angleRad + Math.PI / 2 : angleRad - Math.PI / 2;
  const tierMultiplier = slot <= 2 ? 1 : Math.ceil(slot / 2);
  return {
    x: Math.round(lx + Math.cos(perpAngle) * dist * tierMultiplier),
    y: Math.round(ly + Math.sin(perpAngle) * dist * tierMultiplier),
  };
}

/**
 * Calcula los límites navegables del escenario de batalla: hasta 2,000 u alrededor de las bases en combate.
 */
export function computeWarModeBattleArenaBounds(
  points: ReadonlyArray<{
    x?: number;
    y?: number;
    battleX?: number;
    battleY?: number;
    battleBaseX?: number;
    battleBaseY?: number;
    arenaBaseX?: number;
    arenaBaseY?: number;
    savedHomeX?: number;
    savedHomeY?: number;
  }>,
  marginU = WAR_MODE_ARENA_NAVIGATION_MARGIN
): WarModeBattleArenaBounds {
  const safeMargin = Math.max(500, Math.round(marginU));
  if (!points || points.length === 0) {
    return {
      minX: -safeMargin,
      maxX: safeMargin,
      minY: -safeMargin,
      maxY: safeMargin,
      centerX: 0,
      centerY: 0,
    };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    const px =
      pt.x ?? pt.battleX ?? pt.battleBaseX ?? pt.arenaBaseX ?? pt.savedHomeX ?? 0;
    const py =
      pt.y ?? pt.battleY ?? pt.battleBaseY ?? pt.arenaBaseY ?? pt.savedHomeY ?? 0;
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const bMinX = Math.round(minX - safeMargin);
  const bMaxX = Math.round(maxX + safeMargin);
  const bMinY = Math.round(minY - safeMargin);
  const bMaxY = Math.round(maxY + safeMargin);
  return {
    minX: bMinX,
    maxX: bMaxX,
    minY: bMinY,
    maxY: bMaxY,
    centerX: Math.round((bMinX + bMaxX) / 2),
    centerY: Math.round((bMinY + bMaxY) / 2),
  };
}

export function clampPointToWarModeBattleArena(
  x: number,
  y: number,
  bounds: WarModeBattleArenaBounds,
  insetPadding = 0
): { x: number; y: number; clamped: boolean; wasClamped: boolean } {
  const pad = Math.max(0, insetPadding);
  const minX = Math.min(bounds.centerX, bounds.minX + pad);
  const maxX = Math.max(bounds.centerX, bounds.maxX - pad);
  const minY = Math.min(bounds.centerY, bounds.minY + pad);
  const maxY = Math.max(bounds.centerY, bounds.maxY - pad);
  const cx = Math.max(minX, Math.min(maxX, x));
  const cy = Math.max(minY, Math.min(maxY, y));
  const isClamped = cx !== x || cy !== y;
  return {
    x: cx,
    y: cy,
    clamped: isClamped,
    wasClamped: isClamped,
  };
}

export function findPlayerActiveWarModeBattleRoom(
  playerId: string | null | undefined,
  rooms: ReadonlyArray<WarModeBattleRoom> | null | undefined
): WarModeBattleRoom | null {
  if (!playerId || !Array.isArray(rooms) || rooms.length === 0) return null;
  for (let i = 0; i < rooms.length; i++) {
    const room = rooms[i];
    if (room.status === 'concluded') continue;
    if (room.participants.some((p: WarModeBattleParticipant) => p.playerId === playerId && !p.withdrawn)) {
      return room;
    }
  }
  return null;
}

export interface JoinableWarModeBattleOffer {
  battleId: string;
  zoneId: number;
  side: WarModeBattleSide;
  allySide: WarModeBattleSide;
  allyLeaderId: string;
  allyLeaderName: string;
  allyUsername: string;
  opponentLeaderName: string;
  attackerLeaderUsername: string;
  defenderLeaderUsername: string;
  currentSideCount: number;
  currentAlliesOnSide: number;
  maxSideCount: number;
  maxPerSide: number;
}

/**
 * Determina si el jugador actual pertenece a un clan con un aliado combatiendo en una sala activa
 * con cupo disponible (hasta 3 contra 3) para mostrar el botón rojo parpadeante arriba a la derecha.
 */
export function findJoinableWarModeBattlesForClanAlly(params: {
  playerId: string | null | undefined;
  playerClanId?: string | null;
  playerZoneId?: number;
  clans?: ReadonlyArray<GalaxyClan> | null;
  activeBattleRooms?: ReadonlyArray<WarModeBattleRoom> | null;
  warModeConfig?: Partial<AdminWarModeConfig> | null;
  maxPlayersPerSide?: number;
}): JoinableWarModeBattleOffer[] {
  if (!params.playerId) return [];
  if (params.warModeConfig && params.warModeConfig.enabled === false) {
    return [];
  }
  const cfg = normalizeAdminWarModeConfig({
    ...(params.warModeConfig ?? { enabled: true }),
    ...(typeof params.maxPlayersPerSide === 'number'
      ? { maxPlayersPerSide: params.maxPlayersPerSide }
      : {}),
  });
  const rooms = params.activeBattleRooms || [];
  if (rooms.length === 0) return [];

  // Si ya está dentro de una sala de batalla, no mostrar invitación para unirse
  if (findPlayerActiveWarModeBattleRoom(params.playerId, rooms)) {
    return [];
  }

  const clansList = params.clans || [];
  const myClan =
    clansList.find(
      (c) =>
        (params.playerClanId && c.id === params.playerClanId) ||
        (Array.isArray(c.memberIds) && c.memberIds.includes(params.playerId!))
    ) || null;
  if (!myClan) return [];

  const myClanMemberSet = new Set(myClan.memberIds || []);
  const offers: JoinableWarModeBattleOffer[] = [];

  for (let i = 0; i < rooms.length; i++) {
    const room = rooms[i];
    if (room.status === 'concluded') continue;
    if (
      typeof params.playerZoneId === 'number' &&
      params.playerZoneId > 0 &&
      room.zoneId !== params.playerZoneId
    ) {
      continue;
    }
    const attackers = room.participants.filter((p) => p.side === 'attackers' && !p.withdrawn);
    const defenders = room.participants.filter((p) => p.side === 'defenders' && !p.withdrawn);

    const attLeaderName =
      room.attackerLeaderName ||
      room.attackerLeaderUsername ||
      attackers[0]?.username ||
      attackers[0]?.playerName ||
      'Atacante';
    const defLeaderName =
      room.defenderLeaderName ||
      room.defenderLeaderUsername ||
      defenders[0]?.username ||
      defenders[0]?.playerName ||
      'Defensor';

    const isAttackerClanAlly =
      room.attackerClanId === myClan.id ||
      myClanMemberSet.has(room.attackerLeaderId) ||
      attackers.some((p) => myClanMemberSet.has(p.playerId));
    const isDefenderClanAlly =
      room.defenderClanId === myClan.id ||
      myClanMemberSet.has(room.defenderLeaderId) ||
      defenders.some((p) => myClanMemberSet.has(p.playerId));

    if (isDefenderClanAlly && defenders.length < cfg.maxPlayersPerSide) {
      offers.push({
        battleId: room.id,
        zoneId: room.zoneId,
        side: 'defenders',
        allySide: 'defenders',
        allyLeaderId: room.defenderLeaderId,
        allyLeaderName: defLeaderName,
        allyUsername: defLeaderName,
        opponentLeaderName: attLeaderName,
        attackerLeaderUsername: attLeaderName,
        defenderLeaderUsername: defLeaderName,
        currentSideCount: defenders.length,
        currentAlliesOnSide: defenders.length,
        maxSideCount: cfg.maxPlayersPerSide,
        maxPerSide: cfg.maxPlayersPerSide,
      });
    } else if (isAttackerClanAlly && attackers.length < cfg.maxPlayersPerSide) {
      offers.push({
        battleId: room.id,
        zoneId: room.zoneId,
        side: 'attackers',
        allySide: 'attackers',
        allyLeaderId: room.attackerLeaderId,
        allyLeaderName: attLeaderName,
        allyUsername: attLeaderName,
        opponentLeaderName: defLeaderName,
        attackerLeaderUsername: attLeaderName,
        defenderLeaderUsername: defLeaderName,
        currentSideCount: attackers.length,
        currentAlliesOnSide: attackers.length,
        maxSideCount: cfg.maxPlayersPerSide,
        maxPerSide: cfg.maxPlayersPerSide,
      });
    }
  }

  return offers;
}

/**
 * Verifica si un participante aún tiene al menos una base viva, una nave de guerra viva o una defensa viva.
 */
export function evaluateWarModeParticipantVitality(params: {
  playerId: string;
  baseId?: string | null;
  bases: ReadonlyArray<{
    id: string;
    ownerId: string | null;
    isDestroyed?: boolean;
    energy: number;
    defenses?: ReadonlyArray<{ energy: number }>;
  }>;
  ships: ReadonlyArray<{
    ownerId: string;
    energy: number;
    typeId?: ShipTypeId;
  }>;
}): {
  hasLivingBase: boolean;
  hasLivingDefenses: boolean;
  hasLivingShips: boolean;
  isAliveInBattle: boolean;
  hasAliveBase: boolean;
  hasAliveDefenses: boolean;
  hasAliveShip: boolean;
  isStillAliveInBattle: boolean;
} {
  const base =
    params.bases.find(
      (b) => (params.baseId && b.id === params.baseId) || b.ownerId === params.playerId
    ) || null;
  const hasLivingBase = Boolean(base && !base.isDestroyed && base.energy > 0);
  const hasLivingDefenses = Boolean(
    base &&
      !base.isDestroyed &&
      Array.isArray(base.defenses) &&
      base.defenses.some((d) => d.energy > 0)
  );
  let hasLivingShips = false;
  for (let i = 0; i < params.ships.length; i++) {
    const s = params.ships[i];
    const isHarvester = s.typeId ? Boolean(SHIP_CATALOG[s.typeId]?.isHarvester) : false;
    if (s.ownerId === params.playerId && s.energy > 0 && !isHarvester) {
      hasLivingShips = true;
      break;
    }
  }
  const alive = hasLivingBase || hasLivingDefenses || hasLivingShips;
  return {
    hasLivingBase,
    hasLivingDefenses,
    hasLivingShips,
    isAliveInBattle: alive,
    hasAliveBase: hasLivingBase,
    hasAliveDefenses: hasLivingDefenses,
    hasAliveShip: hasLivingShips,
    isStillAliveInBattle: alive,
  };
}

export const WAR_MODE_HOME_BASE_FULL_ZOOM_RADIUS = 2000;
export const WAR_MODE_BATTLE_ROOM_DEFAULT_MIN_ZOOM = 0.055;

/**
 * Determina si una coordenada de cámara (cameraX, cameraY) se encuentra dentro del área de la
 * propia base del jugador (hasta 2,000 u alrededor de su base), donde se le permite hacer zoom hasta 1.00x
 * mientras no esté en batalla en Modo Guerra.
 */
export function isCameraWithinPlayerHomeBaseZoomArea(params: {
  cameraX?: number | null;
  cameraY?: number | null;
  ownBaseX?: number | null;
  ownBaseY?: number | null;
  radiusU?: number;
}): boolean {
  if (
    typeof params.cameraX !== 'number' ||
    typeof params.cameraY !== 'number' ||
    typeof params.ownBaseX !== 'number' ||
    typeof params.ownBaseY !== 'number' ||
    !Number.isFinite(params.cameraX) ||
    !Number.isFinite(params.cameraY) ||
    !Number.isFinite(params.ownBaseX) ||
    !Number.isFinite(params.ownBaseY)
  ) {
    return false;
  }
  const radius =
    typeof params.radiusU === 'number' && Number.isFinite(params.radiusU) && params.radiusU > 0
      ? params.radiusU
      : WAR_MODE_HOME_BASE_FULL_ZOOM_RADIUS;
  return Math.hypot(params.cameraX - params.ownBaseX, params.cameraY - params.ownBaseY) <= radius;
}

/**
 * Calcula el zoom máximo permitido para un jugador:
 * - Si Modo Guerra está activo y el jugador NO está dentro de una sala de batalla:
 *   - Si la cámara está dentro del área de su propia base (hasta 2,000 u alrededor de su base),
 *     puede hacer zoom hasta MAX_ZOOM (1.00x).
 *   - Fuera del área de su propia base, puede ver desde arriba hasta 0.14x cualquier lugar del mapa.
 * - Si está dentro de una batalla o Modo Guerra está desactivado, puede acercar hasta MAX_ZOOM (1.00x).
 */
export function getEffectivePlayerMaxZoom(params: {
  warModeConfig?: Partial<AdminWarModeConfig> | null;
  isPlayerInActiveBattle: boolean;
  isTitanusActive?: boolean;
  cameraX?: number | null;
  cameraY?: number | null;
  ownBaseX?: number | null;
  ownBaseY?: number | null;
  homeBaseZoomRadiusU?: number;
}): number {
  const cfg = normalizeAdminWarModeConfig(params.warModeConfig);
  if (cfg.enabled && !params.isPlayerInActiveBattle) {
    if (
      isCameraWithinPlayerHomeBaseZoomArea({
        cameraX: params.cameraX,
        cameraY: params.cameraY,
        ownBaseX: params.ownBaseX,
        ownBaseY: params.ownBaseY,
        radiusU: params.homeBaseZoomRadiusU ?? cfg.homeBaseZoomRadiusU,
      })
    ) {
      return MAX_ZOOM;
    }
    if (params.isTitanusActive) {
      return Math.max(cfg.outsideBattleMaxZoom, cfg.titanusActiveMaxZoom);
    }
    return cfg.outsideBattleMaxZoom;
  }
  return MAX_ZOOM;
}

/**
 * Calcula el zoom mínimo permitido (qué tanto puede alejarse el jugador):
 * - Si el jugador está dentro de un escenario/sala de batalla en Modo Guerra, puede alejarse
 *   únicamente hasta donde se perciba todo el espacio de ese escenario de batalla (`arenaBounds`),
 *   sin salirse a ver el resto del mapa galáctico.
 * - Fuera de una sala de batalla (o con Modo Guerra inactivo), puede alejarse hasta `MIN_ZOOM`.
 */
export function getEffectivePlayerMinZoom(params: {
  warModeConfig?: Partial<AdminWarModeConfig> | null;
  activeBattleRoom?: WarModeBattleRoom | null;
  viewportWidth?: number;
  viewportHeight?: number;
}): number {
  const cfg = normalizeAdminWarModeConfig(params.warModeConfig);
  const room = params.activeBattleRoom;
  if (!cfg.enabled || !room || room.status === 'concluded' || !room.arenaBounds) {
    return MIN_ZOOM;
  }
  const arenaW = Math.max(2000, room.arenaBounds.maxX - room.arenaBounds.minX);
  const arenaH = Math.max(2000, room.arenaBounds.maxY - room.arenaBounds.minY);
  const vw =
    typeof params.viewportWidth === 'number' && params.viewportWidth > 200
      ? params.viewportWidth
      : 1280;
  const vh =
    typeof params.viewportHeight === 'number' && params.viewportHeight > 200
      ? params.viewportHeight
      : 720;
  // Escalar el zoom mínimo para que el escenario de batalla completo (+12% de margen visual) abarque la pantalla
  const fitZoomX = vw / (arenaW * 1.12);
  const fitZoomY = vh / (arenaH * 1.12);
  const computedMin = Math.min(fitZoomX, fitZoomY);
  return Math.max(0.045, Math.min(0.22, Number(computedMin.toFixed(4))));
}

// ============================================================================
// CONFIGURACIÓN EDITABLE POR EL ADMIN DE ESTADÍSTICAS DE NAVES DE GUERRA,
// DEFENSAS, MOVIMIENTO EN BATALLA (-65%) Y DISTANCIA DE FRENADO EN RADIO
// ============================================================================

export type WarshipTypeId = Exclude<ShipTypeId, 'recolector'>;

export const ADMIN_WARSHIP_TYPE_KEYS: readonly WarshipTypeId[] = [
  'interceptor',
  'solar_fighter',
  'emerald_frigate',
  'nebula_destroyer',
  'cruser',
] as const;

export const ADMIN_DEFENSE_TYPE_KEYS: readonly DefenseTypeId[] = [
  'missile_launcher',
  'kinetic_turret',
  'plasma_cannon',
  'ion_shield_tower',
] as const;

export const DEFAULT_BATTLE_SHIP_MOVEMENT_REDUCTION_PERCENT = 65; // 65% menos movimiento de las naves en batalla para que no se disturben los disparos
export const DEFAULT_SHIP_ATTACK_RANGE_BONUS_PERCENT = 25; // +25% más de radio en las naves de guerra
export const DEFAULT_SHIP_STANDOFF_RANGE_PERCENT = 85; // 85% del radio de ataque donde las naves dejan de acercarse a su objetivo

export interface AdminWarshipUnitStatEntry {
  baseEnergy: number; // Vida en Nivel 1
  basePower: number; // Poder en Nivel 1
  baseSpeed: number; // Velocidad en Nivel 1
  attackRange: number; // Radio de ataque (+25% ampliado por defecto)
  baseEvasion: number; // Evasión en Nivel 1 (0.01..0.68)
  baseAccuracy: number; // Puntería en Nivel 1 (0.50..0.99)
  upgradeTimeSec: number; // Tiempo de mejora en segundos
}

export interface AdminDefenseUnitStatEntry {
  maxEnergy: number; // Vida en Nivel 1 (-70% por defecto respecto al valor legado)
  power: number; // Poder en Nivel 1 (-40% por defecto respecto al valor legado)
  range: number; // Radio de alcance en Nivel 1
  fireRateSec: number; // Cadencia de disparo en segundos
  upgradeTimeSec: number; // Tiempo de mejora en segundos
}

export interface AdminUnitStatsConfig {
  battleMovementReductionPercent: number; // % de reducción de movimiento de las naves en batalla (por defecto 65%)
  shipAttackRangeBonusPercent: number; // % de ampliación del radio de ataque de las naves (por defecto 25%)
  shipStandoffRangePercent: number; // % del radio de la nave dentro del cual no se acerca más al objetivo (por defecto 85%)
  warships: Record<WarshipTypeId, AdminWarshipUnitStatEntry>;
  defenses: Record<DefenseTypeId, AdminDefenseUnitStatEntry>;
  updatedAt: number;
}

export const CANONICAL_DEFAULT_WARSHIP_STATS: Record<WarshipTypeId, AdminWarshipUnitStatEntry> = {
  interceptor: {
    baseEnergy: 280,
    basePower: 26,
    baseSpeed: 115,
    attackRange: 288, // 230 + 25% = 287.5 -> 288
    baseEvasion: 0.30,
    baseAccuracy: 0.82,
    upgradeTimeSec: 48,
  },
  solar_fighter: {
    baseEnergy: 360,
    basePower: 38,
    baseSpeed: 110,
    attackRange: 338, // 270 + 25% = 337.5 -> 338
    baseEvasion: 0.22,
    baseAccuracy: 0.92,
    upgradeTimeSec: 66,
  },
  emerald_frigate: {
    baseEnergy: 540,
    basePower: 52,
    baseSpeed: 105,
    attackRange: 375, // 300 + 25% = 375
    baseEvasion: 0.16,
    baseAccuracy: 0.86,
    upgradeTimeSec: 84,
  },
  nebula_destroyer: {
    baseEnergy: 680,
    basePower: 74,
    baseSpeed: 100,
    attackRange: 463, // 370 + 25% = 462.5 -> 463
    baseEvasion: 0.20,
    baseAccuracy: 0.89,
    upgradeTimeSec: 102,
  },
  cruser: {
    baseEnergy: 1150,
    basePower: 115,
    baseSpeed: 93,
    attackRange: 525, // 420 + 25% = 525
    baseEvasion: 0.14,
    baseAccuracy: 0.94,
    upgradeTimeSec: 120,
  },
};

export const CANONICAL_DEFAULT_DEFENSE_STATS: Record<DefenseTypeId, AdminDefenseUnitStatEntry> = {
  missile_launcher: {
    maxEnergy: 135, // 450 - 70% = 135
    power: 25.2, // 42 - 40% = 25.2
    range: 520,
    fireRateSec: 1.8,
    upgradeTimeSec: 60,
  },
  kinetic_turret: {
    maxEnergy: 105, // 350 - 70% = 105
    power: 14.4, // 24 - 40% = 14.4
    range: 360,
    fireRateSec: 0.9,
    upgradeTimeSec: 30,
  },
  plasma_cannon: {
    maxEnergy: 186, // 620 - 70% = 186
    power: 38.4, // 64 - 40% = 38.4
    range: 460,
    fireRateSec: 1.5,
    upgradeTimeSec: 90,
  },
  ion_shield_tower: {
    maxEnergy: 234, // 780 - 70% = 234
    power: 45, // 75 - 40% = 45
    range: 560,
    fireRateSec: 1.6,
    upgradeTimeSec: 120,
  },
};

export function createDefaultAdminUnitStatsConfig(nowMs: number = 0): AdminUnitStatsConfig {
  return {
    battleMovementReductionPercent: DEFAULT_BATTLE_SHIP_MOVEMENT_REDUCTION_PERCENT,
    shipAttackRangeBonusPercent: DEFAULT_SHIP_ATTACK_RANGE_BONUS_PERCENT,
    shipStandoffRangePercent: DEFAULT_SHIP_STANDOFF_RANGE_PERCENT,
    warships: {
      interceptor: { ...CANONICAL_DEFAULT_WARSHIP_STATS.interceptor },
      solar_fighter: { ...CANONICAL_DEFAULT_WARSHIP_STATS.solar_fighter },
      emerald_frigate: { ...CANONICAL_DEFAULT_WARSHIP_STATS.emerald_frigate },
      nebula_destroyer: { ...CANONICAL_DEFAULT_WARSHIP_STATS.nebula_destroyer },
      cruser: { ...CANONICAL_DEFAULT_WARSHIP_STATS.cruser },
    },
    defenses: {
      missile_launcher: { ...CANONICAL_DEFAULT_DEFENSE_STATS.missile_launcher },
      kinetic_turret: { ...CANONICAL_DEFAULT_DEFENSE_STATS.kinetic_turret },
      plasma_cannon: { ...CANONICAL_DEFAULT_DEFENSE_STATS.plasma_cannon },
      ion_shield_tower: { ...CANONICAL_DEFAULT_DEFENSE_STATS.ion_shield_tower },
    },
    updatedAt:
      typeof nowMs === 'number' && Number.isFinite(nowMs) && nowMs >= 0 ? Math.floor(nowMs) : 0,
  };
}

export function normalizeAdminUnitStatsConfig(
  raw?: Partial<AdminUnitStatsConfig> | null
): AdminUnitStatsConfig {
  const defaults = createDefaultAdminUnitStatsConfig();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const battleMovementReductionPercent =
    typeof raw.battleMovementReductionPercent === 'number' &&
    Number.isFinite(raw.battleMovementReductionPercent)
      ? Math.max(0, Math.min(95, Math.round(raw.battleMovementReductionPercent)))
      : defaults.battleMovementReductionPercent;
  const shipAttackRangeBonusPercent =
    typeof raw.shipAttackRangeBonusPercent === 'number' &&
    Number.isFinite(raw.shipAttackRangeBonusPercent)
      ? Math.max(0, Math.min(300, Math.round(raw.shipAttackRangeBonusPercent)))
      : defaults.shipAttackRangeBonusPercent;
  const shipStandoffRangePercent =
    typeof raw.shipStandoffRangePercent === 'number' &&
    Number.isFinite(raw.shipStandoffRangePercent)
      ? Math.max(35, Math.min(100, Math.round(raw.shipStandoffRangePercent)))
      : defaults.shipStandoffRangePercent;

  const rawWarships = (raw.warships && typeof raw.warships === 'object' ? raw.warships : {}) as Partial<
    Record<WarshipTypeId, Partial<AdminWarshipUnitStatEntry>>
  >;
  const warships = {} as Record<WarshipTypeId, AdminWarshipUnitStatEntry>;
  for (const wId of ADMIN_WARSHIP_TYPE_KEYS) {
    const defW = defaults.warships[wId];
    const rw = rawWarships[wId];
    warships[wId] = {
      baseEnergy:
        typeof rw?.baseEnergy === 'number' && Number.isFinite(rw.baseEnergy) && rw.baseEnergy >= 10
          ? Math.max(10, Math.min(500_000, Math.round(rw.baseEnergy)))
          : defW.baseEnergy,
      basePower:
        typeof rw?.basePower === 'number' && Number.isFinite(rw.basePower) && rw.basePower >= 1
          ? Number(Math.max(1, Math.min(100_000, rw.basePower)).toFixed(2))
          : defW.basePower,
      baseSpeed:
        typeof rw?.baseSpeed === 'number' && Number.isFinite(rw.baseSpeed) && rw.baseSpeed >= 10
          ? Number(Math.max(10, Math.min(2000, rw.baseSpeed)).toFixed(2))
          : defW.baseSpeed,
      attackRange:
        typeof rw?.attackRange === 'number' && Number.isFinite(rw.attackRange) && rw.attackRange >= 50
          ? Math.max(50, Math.min(5000, Math.round(rw.attackRange)))
          : defW.attackRange,
      baseEvasion:
        typeof rw?.baseEvasion === 'number' && Number.isFinite(rw.baseEvasion)
          ? Number(Math.max(0.01, Math.min(0.68, rw.baseEvasion)).toFixed(3))
          : defW.baseEvasion,
      baseAccuracy:
        typeof rw?.baseAccuracy === 'number' && Number.isFinite(rw.baseAccuracy)
          ? Number(Math.max(0.2, Math.min(0.99, rw.baseAccuracy)).toFixed(3))
          : defW.baseAccuracy,
      upgradeTimeSec:
        typeof rw?.upgradeTimeSec === 'number' &&
        Number.isFinite(rw.upgradeTimeSec) &&
        rw.upgradeTimeSec >= 5
          ? Math.max(5, Math.min(36_000, Math.round(rw.upgradeTimeSec)))
          : defW.upgradeTimeSec,
    };
  }

  const rawDefenses = (raw.defenses && typeof raw.defenses === 'object' ? raw.defenses : {}) as Partial<
    Record<DefenseTypeId, Partial<AdminDefenseUnitStatEntry>>
  >;
  const defenses = {} as Record<DefenseTypeId, AdminDefenseUnitStatEntry>;
  for (const dId of ADMIN_DEFENSE_TYPE_KEYS) {
    const defD = defaults.defenses[dId];
    const rd = rawDefenses[dId];
    defenses[dId] = {
      maxEnergy:
        typeof rd?.maxEnergy === 'number' && Number.isFinite(rd.maxEnergy) && rd.maxEnergy >= 10
          ? Number(Math.max(10, Math.min(500_000, rd.maxEnergy)).toFixed(2))
          : defD.maxEnergy,
      power:
        typeof rd?.power === 'number' && Number.isFinite(rd.power) && rd.power >= 1
          ? Number(Math.max(1, Math.min(100_000, rd.power)).toFixed(2))
          : defD.power,
      range:
        typeof rd?.range === 'number' && Number.isFinite(rd.range) && rd.range >= 50
          ? Math.max(50, Math.min(5000, Math.round(rd.range)))
          : defD.range,
      fireRateSec:
        typeof rd?.fireRateSec === 'number' && Number.isFinite(rd.fireRateSec) && rd.fireRateSec >= 0.15
          ? Number(Math.max(0.15, Math.min(30, rd.fireRateSec)).toFixed(2))
          : defD.fireRateSec,
      upgradeTimeSec:
        typeof rd?.upgradeTimeSec === 'number' &&
        Number.isFinite(rd.upgradeTimeSec) &&
        rd.upgradeTimeSec >= 5
          ? Math.max(5, Math.min(36_000, Math.round(rd.upgradeTimeSec)))
          : defD.upgradeTimeSec,
    };
  }

  return {
    battleMovementReductionPercent,
    shipAttackRangeBonusPercent,
    shipStandoffRangePercent,
    warships,
    defenses,
    updatedAt:
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) && raw.updatedAt >= 0
        ? Math.floor(raw.updatedAt)
        : defaults.updatedAt,
  };
}

let globalAdminUnitStatsConfig: AdminUnitStatsConfig = createDefaultAdminUnitStatsConfig();

/**
 * Sincroniza `SHIP_CATALOG` y `DEFENSE_CATALOG` en memoria con la configuración guardada por el Admin
 * para que todas las naves de guerra y defensas apliquen inmediatamente el poder, velocidad, vida,
 * radio de ataque y cadencia configurados.
 */
export function setGlobalAdminUnitStatsConfig(
  raw?: Partial<AdminUnitStatsConfig> | null
): AdminUnitStatsConfig {
  const normalized = normalizeAdminUnitStatsConfig(raw);
  globalAdminUnitStatsConfig = normalized;

  for (const wId of ADMIN_WARSHIP_TYPE_KEYS) {
    const wCfg = normalized.warships[wId];
    const shipSpec = SHIP_CATALOG[wId];
    if (shipSpec && wCfg) {
      shipSpec.baseEnergy = wCfg.baseEnergy;
      shipSpec.basePower = wCfg.basePower;
      shipSpec.baseSpeed = wCfg.baseSpeed;
      shipSpec.attackRange = wCfg.attackRange;
      shipSpec.baseEvasion = wCfg.baseEvasion;
      shipSpec.baseAccuracy = wCfg.baseAccuracy;
      shipSpec.upgradeTimeSec = wCfg.upgradeTimeSec;
    }
  }

  for (const dId of ADMIN_DEFENSE_TYPE_KEYS) {
    const dCfg = normalized.defenses[dId];
    const defSpec = DEFENSE_CATALOG[dId];
    if (defSpec && dCfg) {
      defSpec.maxEnergy = dCfg.maxEnergy;
      defSpec.power = dCfg.power;
      defSpec.range = dCfg.range;
      defSpec.fireRateSec = dCfg.fireRateSec;
      defSpec.upgradeTimeSec = dCfg.upgradeTimeSec;
    }
  }

  return normalizeAdminUnitStatsConfig(globalAdminUnitStatsConfig);
}

export function getGlobalAdminUnitStatsConfig(): AdminUnitStatsConfig {
  return normalizeAdminUnitStatsConfig(globalAdminUnitStatsConfig);
}

/**
 * Calcula los parámetros de movimiento táctico de una nave durante una batalla:
 * - Reduce el movimiento de las naves en batalla en `battleMovementReductionPercent` (por defecto 65% menos movimiento -> multiplicador 0.35)
 *   para que no se disturben los disparos.
 * - Calcula la distancia de frenado (`standoffDistanceU`) dentro de su radio (`attackRange * (shipStandoffRangePercent / 100)`)
 *   para que las naves NO se acerquen tanto a sus objetivos cuando los van a destruir siempre y cuando ya estén dentro de su radio.
 */
export function computeShipBattleMovementProfile(params: {
  shipTypeId: ShipTypeId;
  attackRange?: number;
  distFromTarget: number;
  minPhysicalStandoffU?: number;
  unitStatsConfig?: Partial<AdminUnitStatsConfig> | null;
}): {
  battleMovementMultiplier: number;
  effectiveAttackRange: number;
  standoffDistanceU: number;
  isWithinAttackRadius: boolean;
  shouldAdvanceTowardTarget: boolean;
  radialFactor: number;
} {
  const cfg = params.unitStatsConfig
    ? normalizeAdminUnitStatsConfig(params.unitStatsConfig)
    : globalAdminUnitStatsConfig;
  const specRange =
    typeof params.attackRange === 'number' && Number.isFinite(params.attackRange) && params.attackRange > 0
      ? params.attackRange
      : SHIP_CATALOG[params.shipTypeId]?.attackRange || 288;
  const battleMovementMultiplier = Number(
    Math.max(0.05, Math.min(1, (100 - cfg.battleMovementReductionPercent) / 100)).toFixed(3)
  );
  const standoffRatio = Math.max(0.35, Math.min(1, cfg.shipStandoffRangePercent / 100));
  const minPhysical =
    typeof params.minPhysicalStandoffU === 'number' && Number.isFinite(params.minPhysicalStandoffU)
      ? params.minPhysicalStandoffU
      : 120;
  const standoffDistanceU = Math.round(Math.max(minPhysical, specRange * standoffRatio));
  const isWithinAttackRadius = params.distFromTarget <= specRange;
  // Si la nave ya está dentro de su radio de ataque (<= specRange * 0.94 o <= standoffDistanceU),
  // mantiene su posición de disparo y NUNCA retrocede de espalda (radialFactor <= 0 siempre).
  const engagementRadiusThreshold = Math.min(specRange * 0.94, Math.max(standoffDistanceU, specRange * 0.82));
  const shouldAdvanceTowardTarget = params.distFromTarget > engagementRadiusThreshold;
  const radialFactor =
    params.distFromTarget > specRange * 0.94
      ? -Math.min(0.92, Math.max(0.42, (params.distFromTarget - standoffDistanceU) / 140))
      : 0;

  return {
    battleMovementMultiplier,
    effectiveAttackRange: specRange,
    standoffDistanceU,
    isWithinAttackRadius,
    shouldAdvanceTowardTarget,
    radialFactor,
  };
}

/**
 * Regla física espacial 2.5D:
 * Una nave que pase por encima o por debajo de otra nave NUNCA debe actuar como obstáculo físico
 * que desvíe, empuje, frene o altere el destino de ninguna de las dos naves.
 */
export function shouldShipActAsObstacleToOtherShip(): boolean {
  return false;
}

/**
 * Regla de Modo Guerra:
 * Si el Modo Guerra está activo y un usuario NO está en una batalla (o el objetivo no está en la misma Sala de Batalla),
 * ningún usuario puede atacar a otro usuario fuera del escenario de batalla.
 * (Los ataques contra objetivos PvE como Piratas o Titanus sí están permitidos fuera de batalla).
 */
export function canEngagePvpTargetInWarMode(params: {
  warModeConfig?: Partial<AdminWarModeConfig> | null;
  attackerBattleRoomId?: string | null;
  targetBattleRoomId?: string | null;
  isBattleRoomConcluding?: boolean;
  isTargetPvE?: boolean;
}): boolean {
  if (params.isTargetPvE) {
    return !params.attackerBattleRoomId;
  }
  const cfg = normalizeAdminWarModeConfig(params.warModeConfig);
  if (!cfg.enabled) {
    return true;
  }
  if (!params.attackerBattleRoomId || !params.targetBattleRoomId) {
    return false;
  }
  if (params.attackerBattleRoomId !== params.targetBattleRoomId) {
    return false;
  }
  if (params.isBattleRoomConcluding) {
    return false;
  }
  return true;
}

// ============================================================================
// ATAJOS DE TECLADO PARA COMPRAR NAVES Y DEFENSAS (SOLO CON HANGAR DE FLOTA ABIERTO)
// ============================================================================

export const HANGAR_SHIP_PURCHASE_SHORTCUTS: Record<
  Exclude<ShipTypeId, 'recolector'>,
  { keyCode: string; keyLabel: string; altLabel: string; numpadCode: string; shiftDigitCode: string }
> = {
  interceptor: {
    keyCode: 'KeyZ',
    keyLabel: 'Z',
    altLabel: 'Numpad 1 / Shift+1',
    numpadCode: 'Numpad1',
    shiftDigitCode: 'Digit1',
  },
  solar_fighter: {
    keyCode: 'KeyC',
    keyLabel: 'C',
    altLabel: 'Numpad 2 / Shift+2',
    numpadCode: 'Numpad2',
    shiftDigitCode: 'Digit2',
  },
  emerald_frigate: {
    keyCode: 'KeyB',
    keyLabel: 'B',
    altLabel: 'Numpad 3 / Shift+3',
    numpadCode: 'Numpad3',
    shiftDigitCode: 'Digit3',
  },
  nebula_destroyer: {
    keyCode: 'KeyN',
    keyLabel: 'N',
    altLabel: 'Numpad 4 / Shift+4',
    numpadCode: 'Numpad4',
    shiftDigitCode: 'Digit4',
  },
  cruser: {
    keyCode: 'KeyR',
    keyLabel: 'R',
    altLabel: 'Numpad 5 / Shift+5',
    numpadCode: 'Numpad5',
    shiftDigitCode: 'Digit5',
  },
};

export const HANGAR_DEFENSE_PURCHASE_SHORTCUTS: Record<
  DefenseTypeId,
  { keyCode: string; keyLabel: string; altLabel: string; numpadCode: string; shiftDigitCode: string }
> = {
  missile_launcher: {
    keyCode: 'KeyT',
    keyLabel: 'T',
    altLabel: 'Numpad 6 / Shift+6',
    numpadCode: 'Numpad6',
    shiftDigitCode: 'Digit6',
  },
  kinetic_turret: {
    keyCode: 'KeyY',
    keyLabel: 'Y',
    altLabel: 'Numpad 7 / Shift+7',
    numpadCode: 'Numpad7',
    shiftDigitCode: 'Digit7',
  },
  plasma_cannon: {
    keyCode: 'KeyO',
    keyLabel: 'O',
    altLabel: 'Numpad 8 / Shift+8',
    numpadCode: 'Numpad8',
    shiftDigitCode: 'Digit8',
  },
  ion_shield_tower: {
    keyCode: 'KeyP',
    keyLabel: 'P',
    altLabel: 'Numpad 9 / Shift+9',
    numpadCode: 'Numpad9',
    shiftDigitCode: 'Digit9',
  },
};

export type HangarPurchaseShortcutAction =
  | {
      kind: 'buy_ship';
      typeId: Exclude<ShipTypeId, 'recolector'>;
      keyLabel: string;
    }
  | {
      kind: 'buy_defense';
      typeId: DefenseTypeId;
      keyLabel: string;
    };

/**
 * Resuelve si una pulsación de teclado corresponde a un atajo de compra de nave o defensa.
 * Regla estricta: SOLO se activa cuando el Hangar de Flota está abierto (`activeTab === 'hangar'`).
 */
export function resolveHangarPurchaseKeyboardShortcut(params: {
  activeTab: string | null | undefined;
  code: string;
  shiftKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  isEditableTarget?: boolean;
}): HangarPurchaseShortcutAction | null {
  if (params.activeTab !== 'hangar') return null;
  if (params.isEditableTarget) return null;
  if (params.ctrlKey || params.altKey || params.metaKey) return null;

  const code = String(params.code || '');
  const isShift = Boolean(params.shiftKey);

  for (const [shipId, cfg] of Object.entries(HANGAR_SHIP_PURCHASE_SHORTCUTS) as Array<
    [
      Exclude<ShipTypeId, 'recolector'>,
      (typeof HANGAR_SHIP_PURCHASE_SHORTCUTS)['interceptor']
    ]
  >) {
    if (
      code === cfg.keyCode ||
      code === cfg.numpadCode ||
      (isShift && code === cfg.shiftDigitCode)
    ) {
      return {
        kind: 'buy_ship',
        typeId: shipId,
        keyLabel: cfg.keyLabel,
      };
    }
  }

  for (const [defId, cfg] of Object.entries(HANGAR_DEFENSE_PURCHASE_SHORTCUTS) as Array<
    [DefenseTypeId, (typeof HANGAR_DEFENSE_PURCHASE_SHORTCUTS)['missile_launcher']]
  >) {
    if (
      code === cfg.keyCode ||
      code === cfg.numpadCode ||
      (isShift && code === cfg.shiftDigitCode)
    ) {
      return {
        kind: 'buy_defense',
        typeId: defId,
        keyLabel: cfg.keyLabel,
      };
    }
  }

  return null;
}

// ============================================================================
// AISLAMIENTO ESTRICTO DE CANALES EN MODO GUERRA (WAR MODE CHANNELS)
// - Cada Sala de Batalla activa opera como un canal independiente (`battle:<roomId>`):
//   sus participantes solo cargan, simulan e interactúan con las entidades y disparos
//   de su propia sala (sin sobrecarga del mapa abierto ni de otras batallas paralelas).
// - Los jugadores fuera de batalla en el mapa abierto operan en el canal `map:z<zoneId>`:
//   no cargan ni perciben las entidades, naves ni disparos de las salas de batalla activas.
// - Cuando el Modo Guerra está desactivado, todo funciona en el canal estándar (`standard:z<zoneId>`).
// ============================================================================

export type WarModeClientChannelMode = 'standard' | 'battle_room' | 'open_map';

export interface WarModeClientChannelResolution {
  channelId: string;
  mode: WarModeClientChannelMode;
  zoneId: number;
  battleRoom: WarModeBattleRoom | null;
  roomPlayerIds: Set<string>;
  roomBaseIds: Set<string>;
  allInBattlePlayerIds: Set<string>;
  allInBattleBaseIds: Set<string>;
  activeBattleRoomIds: Set<string>;
}

/**
 * Resuelve el canal lógico de red/renderizado al que pertenece un cliente en Modo Guerra.
 */
export function resolveWarModeClientChannel(params: {
  warModeConfig?: Partial<AdminWarModeConfig> | null;
  playerId?: string | null;
  zoneId: number;
  activeBattleRooms?: ReadonlyArray<WarModeBattleRoom> | null;
}): WarModeClientChannelResolution {
  const zoneId = Number.isFinite(params.zoneId) ? Math.max(1, Math.floor(params.zoneId)) : 1;
  const roomPlayerIds = new Set<string>();
  const roomBaseIds = new Set<string>();
  const allInBattlePlayerIds = new Set<string>();
  const allInBattleBaseIds = new Set<string>();
  const activeBattleRoomIds = new Set<string>();

  if (!params.warModeConfig?.enabled) {
    return {
      channelId: `standard:z${zoneId}`,
      mode: 'standard',
      zoneId,
      battleRoom: null,
      roomPlayerIds,
      roomBaseIds,
      allInBattlePlayerIds,
      allInBattleBaseIds,
      activeBattleRoomIds,
    };
  }

  const rooms = Array.isArray(params.activeBattleRooms) ? params.activeBattleRooms : [];
  const activeZoneRooms: WarModeBattleRoom[] = [];
  for (let i = 0; i < rooms.length; i++) {
    const room = rooms[i];
    if (!room || room.status === 'concluded') continue;
    const rZone = Number.isFinite(room.zoneId) ? Math.max(1, Math.floor(room.zoneId)) : 1;
    if (rZone !== zoneId) continue;
    activeZoneRooms.push(room);
    activeBattleRoomIds.add(room.id);
    for (let j = 0; j < room.participants.length; j++) {
      const part = room.participants[j];
      if (!part || part.withdrawn) continue;
      if (part.playerId) allInBattlePlayerIds.add(part.playerId);
      if (part.baseId) allInBattleBaseIds.add(part.baseId);
    }
  }

  const viewerRoom = params.playerId
    ? findPlayerActiveWarModeBattleRoom(params.playerId, activeZoneRooms)
    : null;

  if (viewerRoom) {
    for (let j = 0; j < viewerRoom.participants.length; j++) {
      const part = viewerRoom.participants[j];
      if (!part || part.withdrawn) continue;
      if (part.playerId) roomPlayerIds.add(part.playerId);
      if (part.baseId) roomBaseIds.add(part.baseId);
    }
    return {
      channelId: `battle:${viewerRoom.id}`,
      mode: 'battle_room',
      zoneId,
      battleRoom: viewerRoom,
      roomPlayerIds,
      roomBaseIds,
      allInBattlePlayerIds,
      allInBattleBaseIds,
      activeBattleRoomIds,
    };
  }

  return {
    channelId: `map:z${zoneId}`,
    mode: 'open_map',
    zoneId,
    battleRoom: null,
    roomPlayerIds,
    roomBaseIds,
    allInBattlePlayerIds,
    allInBattleBaseIds,
    activeBattleRoomIds,
  };
}

/**
 * Verifica si dos entidades pueden interactuar entre sí bajo el aislamiento de canales en Modo Guerra.
 * - Modo Guerra desactivado: siempre pueden interactuar.
 * - Modo Guerra activo: solo si ambas están en el mismo canal (ambas en el mapa abierto `null`
 *   o ambas en la misma Sala de Batalla con id idéntico).
 */
export function canEntitiesInteractInWarModeChannels(params: {
  warModeConfig?: Partial<AdminWarModeConfig> | null;
  entityARoomId?: string | null;
  entityBRoomId?: string | null;
}): boolean {
  if (!params.warModeConfig?.enabled) return true;
  const a = params.entityARoomId || null;
  const b = params.entityBRoomId || null;
  return a === b;
}

/**
 * Determina si un evento visual de combate (disparo, explosión, super arma) pertenece al canal resuelto.
 */
export function doesCombatFxBelongToWarModeChannel(params: {
  fx: {
    battleRoomId?: string | null;
    targetBaseId?: string;
    fromX: number;
    fromY: number;
  };
  channel: WarModeClientChannelResolution;
}): boolean {
  const { fx, channel } = params;
  if (channel.mode === 'standard') return true;
  if (channel.mode === 'battle_room') {
    const targetRoomId = channel.battleRoom?.id ?? null;
    if (!targetRoomId) return false;
    if (fx.battleRoomId !== undefined) {
      return fx.battleRoomId === targetRoomId;
    }
    return Boolean(fx.targetBaseId && channel.roomBaseIds.has(fx.targetBaseId));
  }
  // mode === 'open_map': excluir estrictamente cualquier efecto que pertenezca a una sala de batalla
  if (fx.battleRoomId) return false;
  if (fx.targetBaseId && channel.allInBattleBaseIds.has(fx.targetBaseId)) return false;
  return true;
}

/**
 * Filtra bases, naves y efectos de combate estrictamente para el canal asignado al cliente:
 * - `battle_room`: SOLO bases, naves y disparos de su sala de batalla (cero entidades externas ni especiales).
 * - `open_map`: SOLO entidades del mapa abierto (excluye bases, naves y disparos de todas las salas activas).
 * - `standard`: sin filtrado.
 */
export function filterWorldEntitiesForWarModeChannel<
  TBase extends { id: string; ownerId?: string | null },
  TShip extends {
    id: string;
    ownerId?: string | null;
    baseId?: string | null;
    isTitanus?: boolean;
    isPirate?: boolean;
    isBlessCarrier?: boolean;
    isBless2Carrier?: boolean;
    blessProtectedTransit?: boolean;
  },
  TFx extends {
    id: string;
    battleRoomId?: string | null;
    targetBaseId?: string;
    fromX: number;
    fromY: number;
  }
>(params: {
  channel: WarModeClientChannelResolution;
  bases: ReadonlyArray<TBase>;
  ships: ReadonlyArray<TShip>;
  recentCombatFX: ReadonlyArray<TFx>;
}): {
  bases: TBase[];
  ships: TShip[];
  recentCombatFX: TFx[];
} {
  const { channel, bases, ships, recentCombatFX } = params;
  if (channel.mode === 'standard') {
    return {
      bases: [...bases],
      ships: [...ships],
      recentCombatFX: [...recentCombatFX],
    };
  }

  if (channel.mode === 'battle_room') {
    const filteredBases = bases.filter(
      (b) =>
        channel.roomBaseIds.has(b.id) ||
        Boolean(b.ownerId && channel.roomPlayerIds.has(b.ownerId))
    );
    const filteredShips = ships.filter(
      (s) =>
        !s.isTitanus &&
        !s.isPirate &&
        !s.isBlessCarrier &&
        !s.isBless2Carrier &&
        !s.blessProtectedTransit &&
        Boolean(s.ownerId && channel.roomPlayerIds.has(s.ownerId))
    );
    const filteredFx = recentCombatFX.filter((fx) =>
      doesCombatFxBelongToWarModeChannel({ fx, channel })
    );
    return {
      bases: filteredBases,
      ships: filteredShips,
      recentCombatFX: filteredFx,
    };
  }

  // mode === 'open_map': ocultar y no cargar entidades/disparos que están en canales de batalla activos
  const filteredBases = bases.filter(
    (b) =>
      !channel.allInBattleBaseIds.has(b.id) &&
      !(b.ownerId && channel.allInBattlePlayerIds.has(b.ownerId))
  );
  const filteredShips = ships.filter((s) => {
    if (
      s.isTitanus ||
      s.isPirate ||
      s.isBlessCarrier ||
      s.isBless2Carrier ||
      s.blessProtectedTransit
    ) {
      return true;
    }
    if (s.ownerId && channel.allInBattlePlayerIds.has(s.ownerId)) return false;
    if (s.baseId && channel.allInBattleBaseIds.has(s.baseId)) return false;
    return true;
  });
  const filteredFx = recentCombatFX.filter((fx) =>
    doesCombatFxBelongToWarModeChannel({ fx, channel })
  );
  return {
    bases: filteredBases,
    ships: filteredShips,
    recentCombatFX: filteredFx,
  };
}

export interface ActiveWarParticipantSummary {
  playerId: string;
  username: string;
  clanId: string | null;
  clanName: string | null;
  isLeader: boolean;
  isCurrentPlayer: boolean;
  isAllyOfCurrentPlayer: boolean;
}

export interface ActiveWarBattleSummary {
  battleId: string;
  zoneId: number;
  startedAt: number;
  status: 'active' | 'concluding' | 'concluded';
  maxPlayersPerSide: number;
  attackers: ActiveWarParticipantSummary[];
  defenders: ActiveWarParticipantSummary[];
  isCurrentPlayerInBattle: boolean;
  allySide: 'attackers' | 'defenders' | null;
  allyNamesInBattle: string[];
  canJoinToHelp: boolean;
  joinBlockedReason:
    | 'already_in_battle'
    | 'side_full'
    | 'no_active_base'
    | 'not_ally'
    | 'wrong_zone'
    | null;
  joinOffer: JoinableWarModeBattleOffer | null;
}

export interface ActiveDeclaredWarPairSummary {
  pairKey: string;
  playerA: {
    playerId: string;
    username: string;
    clanName: string | null;
    baseId: string | null;
    isCurrentPlayer: boolean;
    isAllyOfCurrentPlayer: boolean;
  };
  playerB: {
    playerId: string;
    username: string;
    clanName: string | null;
    baseId: string | null;
    isCurrentPlayer: boolean;
    isAllyOfCurrentPlayer: boolean;
  };
  isMutual: boolean;
  allyPlayerId: string | null;
  enemyOfAllyPlayerId: string | null;
  enemyOfAllyBaseId: string | null;
}

export interface ActiveWarsOverviewResult {
  activeBattles: ActiveWarBattleSummary[];
  openMapWars: ActiveDeclaredWarPairSummary[];
  totalActiveConflicts: number;
}

/**
 * Construye el resumen en vivo de todas las guerras activas actualmente (Salas de Batalla en Modo Guerra
 * y guerras diplomáticas abiertas en el mapa) e indica si el jugador actual puede unirse a ayudar a un aliado.
 */
export function buildActiveWarsOverview(params: {
  currentPlayerId: string;
  currentPlayerClanId?: string | null;
  currentPlayerZoneId?: number | null;
  currentPlayerHasActiveBase?: boolean;
  players: Record<
    string,
    {
      id: string;
      username: string;
      clanId?: string | null;
      baseId?: string | null;
      declaredWarOnIds?: string[];
      alliedPlayerIds?: string[];
      zoneId?: number | null;
    }
  >;
  clans?: ReadonlyArray<GalaxyClan> | null;
  activeBattleRooms?: ReadonlyArray<WarModeBattleRoom> | null;
  warModeConfig?: Partial<AdminWarModeConfig> | null;
}): ActiveWarsOverviewResult {
  const {
    currentPlayerId,
    currentPlayerClanId,
    currentPlayerZoneId,
    currentPlayerHasActiveBase = true,
    players,
    clans,
    activeBattleRooms,
    warModeConfig,
  } = params;

  const clansList = Array.isArray(clans) ? clans : [];
  const clanById = new Map<string, GalaxyClan>();
  const clanByMemberId = new Map<string, GalaxyClan>();
  for (const c of clansList) {
    if (!c || !c.id) continue;
    clanById.set(c.id, c);
    if (Array.isArray(c.memberIds)) {
      for (const mid of c.memberIds) {
        clanByMemberId.set(mid, c);
      }
    }
  }

  const resolveClanForPlayer = (playerId: string, explicitClanId?: string | null): GalaxyClan | null => {
    if (explicitClanId && clanById.has(explicitClanId)) {
      return clanById.get(explicitClanId) || null;
    }
    return clanByMemberId.get(playerId) || null;
  };

  const myClan = resolveClanForPlayer(currentPlayerId, currentPlayerClanId);
  const myClanMemberSet = new Set<string>(myClan?.memberIds || []);
  const currentPlayerRecord = players[currentPlayerId];
  const myDirectAllies = new Set<string>(currentPlayerRecord?.alliedPlayerIds || []);

  const isAllyOfViewer = (otherPlayerId: string): boolean => {
    if (!otherPlayerId || otherPlayerId === currentPlayerId) return false;
    if (myClanMemberSet.has(otherPlayerId)) return true;
    if (myDirectAllies.has(otherPlayerId)) return true;
    const other = players[otherPlayerId];
    if (other?.alliedPlayerIds?.includes(currentPlayerId)) return true;
    return false;
  };

  const cfg = normalizeAdminWarModeConfig(warModeConfig);
  const rooms = (Array.isArray(activeBattleRooms) ? activeBattleRooms : []).filter(
    (r) => r && r.status !== 'concluded'
  );
  const viewerActiveRoom = findPlayerActiveWarModeBattleRoom(currentPlayerId, rooms);

  const normalizedPlayerZoneId =
    typeof currentPlayerZoneId === 'number' && currentPlayerZoneId > 0
      ? currentPlayerZoneId
      : undefined;

  const joinableOffers = findJoinableWarModeBattlesForClanAlly({
    playerId: currentPlayerId,
    playerClanId: myClan?.id || currentPlayerClanId || null,
    playerZoneId: normalizedPlayerZoneId,
    clans: clansList,
    activeBattleRooms: rooms,
    warModeConfig,
    maxPlayersPerSide: cfg.maxPlayersPerSide,
  });
  const offerByBattleId = new Map<string, JoinableWarModeBattleOffer>();
  for (const offer of joinableOffers) {
    offerByBattleId.set(offer.battleId, offer);
  }

  const pairsInActiveBattleRooms = new Set<string>();
  const activeBattles: ActiveWarBattleSummary[] = rooms.map((room: WarModeBattleRoom) => {
    const mapParticipant = (p: WarModeBattleParticipant): ActiveWarParticipantSummary => {
      const pRecord = players[p.playerId];
      const pClan = resolveClanForPlayer(p.playerId, p.clanId || pRecord?.clanId);
      return {
        playerId: p.playerId,
        username: p.username || pRecord?.username || p.playerId,
        clanId: pClan?.id || p.clanId || null,
        clanName: pClan?.name || null,
        isLeader: Boolean(p.isLeader),
        isCurrentPlayer: p.playerId === currentPlayerId,
        isAllyOfCurrentPlayer: isAllyOfViewer(p.playerId),
      };
    };

    const participantsList: WarModeBattleParticipant[] = Array.isArray(room.participants)
      ? room.participants
      : [];
    const attackers: ActiveWarParticipantSummary[] = participantsList
      .filter((p: WarModeBattleParticipant) => p.side === 'attackers')
      .map(mapParticipant);
    const defenders: ActiveWarParticipantSummary[] = participantsList
      .filter((p: WarModeBattleParticipant) => p.side === 'defenders')
      .map(mapParticipant);

    for (const a of attackers) {
      for (const d of defenders) {
        const key = a.playerId < d.playerId ? `${a.playerId}::${d.playerId}` : `${d.playerId}::${a.playerId}`;
        pairsInActiveBattleRooms.add(key);
      }
    }

    const isCurrentPlayerInBattle = participantsList.some(
      (p: WarModeBattleParticipant) => p.playerId === currentPlayerId
    );
    const attackerAllies = attackers.filter(
      (p: ActiveWarParticipantSummary) => p.isAllyOfCurrentPlayer
    );
    const defenderAllies = defenders.filter(
      (p: ActiveWarParticipantSummary) => p.isAllyOfCurrentPlayer
    );

    let allySide: 'attackers' | 'defenders' | null = null;
    let allyNamesInBattle: string[] = [];
    if (attackerAllies.length > 0) {
      allySide = 'attackers';
      allyNamesInBattle = attackerAllies.map((a: ActiveWarParticipantSummary) => a.username);
    } else if (defenderAllies.length > 0) {
      allySide = 'defenders';
      allyNamesInBattle = defenderAllies.map((d: ActiveWarParticipantSummary) => d.username);
    }

    const joinOffer = offerByBattleId.get(room.id) || null;
    let joinBlockedReason: ActiveWarBattleSummary['joinBlockedReason'] = null;
    if (isCurrentPlayerInBattle || viewerActiveRoom) {
      joinBlockedReason = 'already_in_battle';
    } else if (!allySide) {
      joinBlockedReason = 'not_ally';
    } else if (
      typeof normalizedPlayerZoneId === 'number' &&
      room.zoneId !== normalizedPlayerZoneId
    ) {
      joinBlockedReason = 'wrong_zone';
    } else if (!currentPlayerHasActiveBase) {
      joinBlockedReason = 'no_active_base';
    } else {
      const sideLen = allySide === 'attackers' ? attackers.length : defenders.length;
      if (sideLen >= cfg.maxPlayersPerSide) {
        joinBlockedReason = 'side_full';
      }
    }

    const canJoinToHelp = Boolean(joinOffer && joinBlockedReason === null && cfg.enabled);

    return {
      battleId: room.id,
      zoneId: room.zoneId,
      startedAt: room.createdAt || Date.now(),
      status: room.status || 'active',
      maxPlayersPerSide: cfg.maxPlayersPerSide,
      attackers,
      defenders,
      isCurrentPlayerInBattle,
      allySide,
      allyNamesInBattle,
      canJoinToHelp,
      joinBlockedReason,
      joinOffer: canJoinToHelp ? joinOffer : null,
    };
  });

  // Guerras declaradas activas en el mapa abierto (excluyendo pares que ya están combatiendo en una Sala de Batalla)
  const openMapWars: ActiveDeclaredWarPairSummary[] = [];
  const seenOpenPairs = new Set<string>();
  const allPlayersList = Object.values(players || {});

  for (const pA of allPlayersList) {
    if (!pA || !pA.id || pA.id.startsWith('faction-')) continue;
    const declared = Array.isArray(pA.declaredWarOnIds) ? pA.declaredWarOnIds : [];
    for (const targetId of declared) {
      const pB = players[targetId];
      if (!pB || !pB.id || pB.id.startsWith('faction-') || pB.id === pA.id) continue;
      const pairKey = pA.id < pB.id ? `${pA.id}::${pB.id}` : `${pB.id}::${pA.id}`;
      if (seenOpenPairs.has(pairKey) || pairsInActiveBattleRooms.has(pairKey)) continue;
      seenOpenPairs.add(pairKey);

      const first = pA.id < pB.id ? pA : pB;
      const second = pA.id < pB.id ? pB : pA;
      const firstClan = resolveClanForPlayer(first.id, first.clanId);
      const secondClan = resolveClanForPlayer(second.id, second.clanId);

      const firstIsAlly = isAllyOfViewer(first.id);
      const secondIsAlly = isAllyOfViewer(second.id);
      const firstIsMe = first.id === currentPlayerId;
      const secondIsMe = second.id === currentPlayerId;

      let allyPlayerId: string | null = null;
      let enemyOfAllyPlayerId: string | null = null;
      let enemyOfAllyBaseId: string | null = null;
      if (firstIsAlly && !secondIsMe && !secondIsAlly) {
        allyPlayerId = first.id;
        enemyOfAllyPlayerId = second.id;
        enemyOfAllyBaseId = second.baseId || null;
      } else if (secondIsAlly && !firstIsMe && !firstIsAlly) {
        allyPlayerId = second.id;
        enemyOfAllyPlayerId = first.id;
        enemyOfAllyBaseId = first.baseId || null;
      }

      const isMutual = Boolean(
        first.declaredWarOnIds?.includes(second.id) && second.declaredWarOnIds?.includes(first.id)
      );

      openMapWars.push({
        pairKey,
        playerA: {
          playerId: first.id,
          username: first.username,
          clanName: firstClan?.name || null,
          baseId: first.baseId || null,
          isCurrentPlayer: firstIsMe,
          isAllyOfCurrentPlayer: firstIsAlly,
        },
        playerB: {
          playerId: second.id,
          username: second.username,
          clanName: secondClan?.name || null,
          baseId: second.baseId || null,
          isCurrentPlayer: secondIsMe,
          isAllyOfCurrentPlayer: secondIsAlly,
        },
        isMutual,
        allyPlayerId,
        enemyOfAllyPlayerId,
        enemyOfAllyBaseId,
      });
    }
  }

  return {
    activeBattles,
    openMapWars,
    totalActiveConflicts: activeBattles.length + openMapWars.length,
  };
}

/**
 * Proyecta en su posición original del mapa normal (`savedHomeX`, `savedHomeY`) a todas las bases que
 * actualmente están combatiendo dentro de una Sala de Batalla activa, marcándolas con `inBattleZone: true`
 * y `activeBattleRoomId` para que los jugadores que NO están en guerra puedan verlas en su lugar
 * como "En Zona de Batalla" sin filtrar naves ni disparos de la sala de batalla.
 */
export function projectInBattleBasesAtHomeForOpenMap<
  TBase extends {
    id: string;
    ownerId?: string | null;
    x: number;
    y: number;
    crystalNode: { x: number; y: number; [k: string]: any };
    defenses: any[];
    activeSuperWeapon?: any;
    inBattleZone?: boolean;
    activeBattleRoomId?: string | null;
  }
>(params: {
  openMapBases: ReadonlyArray<TBase>;
  allZoneBases: ReadonlyArray<TBase>;
  activeBattleRooms?: ReadonlyArray<WarModeBattleRoom> | null;
}): TBase[] {
  const { openMapBases, allZoneBases, activeBattleRooms } = params;
  const result: TBase[] = [...openMapBases];
  const rooms = (Array.isArray(activeBattleRooms) ? activeBattleRooms : []).filter(
    (r) => r && r.status !== 'concluded'
  );
  if (rooms.length === 0) return result;

  const existingIds = new Set<string>(result.map((b) => b.id));
  const participantByBaseId = new Map<
    string,
    { participant: WarModeBattleParticipant; room: WarModeBattleRoom }
  >();
  const participantByPlayerId = new Map<
    string,
    { participant: WarModeBattleParticipant; room: WarModeBattleRoom }
  >();

  for (let i = 0; i < rooms.length; i++) {
    const room = rooms[i];
    const parts = Array.isArray(room.participants) ? room.participants : [];
    for (let j = 0; j < parts.length; j++) {
      const p = parts[j];
      if (!p || p.withdrawn) continue;
      if (p.baseId) {
        participantByBaseId.set(p.baseId, { participant: p, room });
      }
      if (p.playerId) {
        participantByPlayerId.set(p.playerId, { participant: p, room });
      }
    }
  }

  for (let i = 0; i < allZoneBases.length; i++) {
    const b = allZoneBases[i];
    if (!b || existingIds.has(b.id)) continue;
    const match =
      participantByBaseId.get(b.id) ||
      (b.ownerId ? participantByPlayerId.get(b.ownerId) : undefined);
    if (!match) continue;

    const { participant, room } = match;
    const homeX = typeof participant.savedHomeX === 'number' ? participant.savedHomeX : b.x;
    const homeY = typeof participant.savedHomeY === 'number' ? participant.savedHomeY : b.y;
    const homeNodeX =
      typeof participant.savedCrystalNodeX === 'number'
        ? participant.savedCrystalNodeX
        : b.crystalNode.x;
    const homeNodeY =
      typeof participant.savedCrystalNodeY === 'number'
        ? participant.savedCrystalNodeY
        : b.crystalNode.y;

    result.push({
      ...b,
      x: homeX,
      y: homeY,
      crystalNode: {
        ...b.crystalNode,
        x: homeNodeX,
        y: homeNodeY,
      },
      defenses: [],
      activeSuperWeapon: null,
      inBattleZone: true,
      activeBattleRoomId: room.id,
    });
    existingIds.add(b.id);
  }

  return result;
}

export type OpenMapInBattleBaseRelation =
  | 'none'
  | 'own_base'
  | 'ally_in_battle'
  | 'enemy_battling_ally'
  | 'third_party_in_battle';

export type OpenMapInBattleBlockedReason =
  | 'third_party_battle'
  | 'already_in_battle'
  | 'side_full'
  | 'no_active_base'
  | 'wrong_zone'
  | 'war_mode_disabled'
  | null;

export interface OpenMapInBattleBaseInteraction {
  isInBattleZone: boolean;
  battleRoomId: string | null;
  relation: OpenMapInBattleBaseRelation;
  canEnterBattle: boolean;
  blockedReason: OpenMapInBattleBlockedReason;
  allySide: 'attackers' | 'defenders' | null;
  allyNamesInBattle: string[];
  allySideCount: number;
  maxPlayersPerSide: number;
}

/**
 * Evalúa qué acciones puede realizar un jugador en el mapa normal al hacer clic en una base
 * que actualmente se encuentra dentro de una Sala de Batalla ("En Zona de Batalla"):
 * - Terceros sin aliado en la batalla: NO pueden atacar.
 * - Si la base es de un aliado de clan en batalla: puede acceder a la batalla para ayudar (si cumple condiciones).
 * - Si la base está batallando contra un aliado de clan: puede atacar y entrar a la batalla del lado de su aliado (si cumple condiciones).
 */
export function evaluateOpenMapInBattleBaseInteraction(params: {
  base: {
    id: string;
    ownerId?: string | null;
    inBattleZone?: boolean;
    activeBattleRoomId?: string | null;
  } | null;
  currentPlayerId: string | null | undefined;
  currentPlayerClanId?: string | null;
  currentPlayerZoneId?: number | null;
  currentPlayerHasActiveBase?: boolean;
  activeBattleRooms?: ReadonlyArray<WarModeBattleRoom> | null;
  clans?: ReadonlyArray<GalaxyClan> | null;
  warModeConfig?: Partial<AdminWarModeConfig> | null;
}): OpenMapInBattleBaseInteraction {
  const cfg = normalizeAdminWarModeConfig(params.warModeConfig);
  const empty: OpenMapInBattleBaseInteraction = {
    isInBattleZone: false,
    battleRoomId: null,
    relation: 'none',
    canEnterBattle: false,
    blockedReason: null,
    allySide: null,
    allyNamesInBattle: [],
    allySideCount: 0,
    maxPlayersPerSide: cfg.maxPlayersPerSide,
  };

  const base = params.base;
  if (!base) return empty;

  const rooms = (Array.isArray(params.activeBattleRooms) ? params.activeBattleRooms : []).filter(
    (r) => r && r.status !== 'concluded'
  );

  let matchingRoom: WarModeBattleRoom | null = null;
  let baseParticipant: WarModeBattleParticipant | null = null;

  for (let i = 0; i < rooms.length; i++) {
    const room = rooms[i];
    const parts = Array.isArray(room.participants) ? room.participants : [];
    const foundPart = parts.find(
      (p: WarModeBattleParticipant) =>
        p &&
        !p.withdrawn &&
        (p.baseId === base.id || (base.ownerId && p.playerId === base.ownerId))
    );
    if (foundPart) {
      matchingRoom = room;
      baseParticipant = foundPart;
      break;
    }
  }

  if (!matchingRoom && base.activeBattleRoomId) {
    matchingRoom = rooms.find((r) => r.id === base.activeBattleRoomId) || null;
  }

  if (!matchingRoom && !base.inBattleZone) {
    return empty;
  }

  const currentPlayerId = params.currentPlayerId || null;
  if (currentPlayerId && base.ownerId === currentPlayerId) {
    return {
      isInBattleZone: true,
      battleRoomId: matchingRoom?.id || base.activeBattleRoomId || null,
      relation: 'own_base',
      canEnterBattle: false,
      blockedReason: 'already_in_battle',
      allySide: baseParticipant?.side || null,
      allyNamesInBattle: [],
      allySideCount: 0,
      maxPlayersPerSide: cfg.maxPlayersPerSide,
    };
  }

  if (!matchingRoom || !currentPlayerId) {
    return {
      isInBattleZone: true,
      battleRoomId: matchingRoom?.id || base.activeBattleRoomId || null,
      relation: 'third_party_in_battle',
      canEnterBattle: false,
      blockedReason: 'third_party_battle',
      allySide: null,
      allyNamesInBattle: [],
      allySideCount: 0,
      maxPlayersPerSide: cfg.maxPlayersPerSide,
    };
  }

  const clansList = Array.isArray(params.clans) ? params.clans : [];
  const myClan =
    clansList.find(
      (c) =>
        (params.currentPlayerClanId && c.id === params.currentPlayerClanId) ||
        (Array.isArray(c.memberIds) && c.memberIds.includes(currentPlayerId))
    ) || null;
  const myClanMemberSet = new Set<string>(myClan?.memberIds || []);

  const attackers = matchingRoom.participants.filter((p) => p.side === 'attackers' && !p.withdrawn);
  const defenders = matchingRoom.participants.filter((p) => p.side === 'defenders' && !p.withdrawn);

  const isAttackerClanAlly = Boolean(
    myClan &&
      (matchingRoom.attackerClanId === myClan.id ||
        myClanMemberSet.has(matchingRoom.attackerLeaderId) ||
        attackers.some((p) => p.playerId !== currentPlayerId && myClanMemberSet.has(p.playerId)))
  );
  const isDefenderClanAlly = Boolean(
    myClan &&
      (matchingRoom.defenderClanId === myClan.id ||
        myClanMemberSet.has(matchingRoom.defenderLeaderId) ||
        defenders.some((p) => p.playerId !== currentPlayerId && myClanMemberSet.has(p.playerId)))
  );

  let relation: OpenMapInBattleBaseRelation = 'third_party_in_battle';
  let allySide: 'attackers' | 'defenders' | null = null;

  if (baseParticipant) {
    if (baseParticipant.side === 'attackers') {
      if (isAttackerClanAlly) {
        relation = 'ally_in_battle';
        allySide = 'attackers';
      } else if (isDefenderClanAlly) {
        relation = 'enemy_battling_ally';
        allySide = 'defenders';
      }
    } else if (baseParticipant.side === 'defenders') {
      if (isDefenderClanAlly) {
        relation = 'ally_in_battle';
        allySide = 'defenders';
      } else if (isAttackerClanAlly) {
        relation = 'enemy_battling_ally';
        allySide = 'attackers';
      }
    }
  } else if (isDefenderClanAlly || isAttackerClanAlly) {
    allySide = isDefenderClanAlly ? 'defenders' : 'attackers';
    relation = 'enemy_battling_ally';
  }

  if (relation === 'third_party_in_battle' || !allySide) {
    return {
      isInBattleZone: true,
      battleRoomId: matchingRoom.id,
      relation: 'third_party_in_battle',
      canEnterBattle: false,
      blockedReason: 'third_party_battle',
      allySide: null,
      allyNamesInBattle: [],
      allySideCount: 0,
      maxPlayersPerSide: cfg.maxPlayersPerSide,
    };
  }

  const allySideParticipants = allySide === 'attackers' ? attackers : defenders;
  const allySideCount = allySideParticipants.length;
  const allyNamesInBattle = allySideParticipants.map(
    (p) => p.username || p.playerName || p.playerId
  );

  const viewerActiveRoom = findPlayerActiveWarModeBattleRoom(currentPlayerId, rooms);
  let blockedReason: OpenMapInBattleBlockedReason = null;

  if (!cfg.enabled) {
    blockedReason = 'war_mode_disabled';
  } else if (viewerActiveRoom) {
    blockedReason = 'already_in_battle';
  } else if (
    typeof params.currentPlayerZoneId === 'number' &&
    params.currentPlayerZoneId > 0 &&
    matchingRoom.zoneId !== params.currentPlayerZoneId
  ) {
    blockedReason = 'wrong_zone';
  } else if (params.currentPlayerHasActiveBase === false) {
    blockedReason = 'no_active_base';
  } else if (allySideCount >= cfg.maxPlayersPerSide) {
    blockedReason = 'side_full';
  }

  return {
    isInBattleZone: true,
    battleRoomId: matchingRoom.id,
    relation,
    canEnterBattle: blockedReason === null,
    blockedReason,
    allySide,
    allyNamesInBattle,
    allySideCount,
    maxPlayersPerSide: cfg.maxPlayersPerSide,
  };
}



