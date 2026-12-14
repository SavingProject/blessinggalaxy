import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_SUPER_WEAPON_TYPE_IDS,
  AWAY_MODE_EXTRA_HOUR_COST_BLOCKS,
  AWAY_MODE_FREE_DAILY_DURATION_MS,
  AWAY_MODE_MAX_DAILY_FREE_PAUSES as AWAY_MODE_MAX_FREE_PAUSES_PER_DAY,
  AWAY_MODE_MAX_PAID_HOURS,
  AWAY_MODE_MIN_NO_COMBAT_MS as AWAY_MODE_MIN_NO_COMBAT_DURATION_MS,
  AWAY_MODE_ZONE_DISTRIBUTION_RATIO as AWAY_MODE_ZONE_REWARD_SHARE_RATIO,
  BASE_UPGRADE_BLOCKS_INCREASE_PER_LEVEL,
  BASE_UPGRADE_CRYSTALS_INCREASE_PER_LEVEL,
  BASE_UPGRADE_LEVEL_1_BLOCKS,
  BASE_UPGRADE_LEVEL_1_CRYSTALS,
  BASE_WAITLIST_GRANT_WINDOW_DAYS,
  BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS,
  BASE_WAITLIST_TURN_COST_BLOCKS,
  BASES_PER_ZONE as BASES_PER_GALACTIC_ZONE,
  BLESS_COURIER_OUTBOUND_SPEED,
  BLESS_COURIER_RETURN_SPEED,
  BLESS_DEPART_DURATION_MS,
  BLESS_DEPART_SPEED,
  BLESS_EXCHANGE_CRYSTAL_TIERS,
  BLESS_FIRST_UNIT_COOLDOWN_MS,
  BLESS_FLEET_COUNT,
  BLESS_INTERACTION_RANGE,
  BLESS_MAX_EXCHANGES_PER_SEGMENT_PER_APPEARANCE,
  BLESS_STOP_WAIT_DURATION_MS,
  BLESS_SUBSEQUENT_UNIT_COOLDOWN_MS,
  BLESS_TOTAL_STOPS,
  BLESS_TRAVEL_BETWEEN_STOPS_MS,
  BLESS_TRAVEL_SPEED,
  BLOCK_TO_WBLESS_SELL_RATE,
  createInitialCrystalBridgeForBase,
  CRUISER_SPECIAL_POWERS,
  CRYSTAL_BRIDGE_CRYSTALS_ADDED_PER_LEVEL,
  CRYSTAL_BRIDGE_LEVEL_1_CRYSTALS_PER_NANOBOT,
  CRYSTAL_BRIDGE_LEVEL_1_LIFE,
  CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_COUNT,
  CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED,
  CRYSTAL_BRIDGE_NANOBOTS_ADDED_PER_LEVEL,
  CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS,
  CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS,
  CRYSTAL_BRIDGE_REBUILD_EFFECT_DURATION_MS,
  DEFENSE_CATALOG,
  DefenseTypeId,
  getBaseCapacities,
  getBaseUpgradeCost,
  getCrystalBridgeStatsForBaseLevel,
  getDefenseStatsForBaseLevel,
  getShipStatsForLevel,
  getSuperWeaponStatsForLevel,
  GRAPHICS_ROBUSTNESS_FACTOR,
  INITIAL_PLAYER_BLOCKS,
  MAX_BASE_LEVEL,
  MAX_CRYSTAL_BRIDGE_LEVEL,
  MAX_CRYSTAL_CAPACITY,
  MAX_SHIP_LEVEL,
  PIRATE_BOOSTER_SPEED_MULTIPLIER,
  PIRATE_DESTRUCTION_CRYSTAL_REWARD_RATIO,
  PIRATE_FIRE_ARC_DEGREES,
  PIRATE_HEAL_LIFE_PER_CRYSTAL,
  PIRATE_MAX_BASES_ROBBED,
  PIRATE_MAX_COUNT,
  PIRATE_MAX_ENERGY,
  PIRATE_NORMAL_SPEED,
  PIRATE_PLASMA_CANNON_POWER,
  PIRATE_RESPAWN_COOLDOWN_MS,
  PIRATE_SHIP_NAMES,
  PIRATE_SHORT_LASER_POWER,
  SHIP_CATALOG,
  ShipTypeId,
  SUPER_WEAPON_CATALOG,
  SuperWeaponId,
  TITANUS_ACCURACY,
  TITANUS_ACTIVE_DURATION_MS,
  TITANUS_BIG_CANNON_MAX_ENERGY,
  TITANUS_BIG_CANNON_TARGET_PRIORITY,
  TITANUS_BOOST_SPEED,
  TITANUS_DIRECTION_CHANGE_SLOW_DURATION_MS,
  TITANUS_DIRECTION_CHANGE_SLOW_SPEED,
  TITANUS_EVASION,
  TITANUS_FIRST_SPAWN_DELAY_MS,
  TITANUS_GREEN_PLASMA_CANNON_COUNT,
  TITANUS_GREEN_PLASMA_POWER,
  TITANUS_LONG_RESPAWN_COOLDOWN_MS,
  TITANUS_LOW_ENERGY_FLEE_SPEED,
  TITANUS_MAX_ENERGY,
  TITANUS_MINI_LASER_COUNT,
  TITANUS_MINI_LASER_POWER,
  TITANUS_MIN_SPAWN_DISTANCE_FROM_BASE,
  TITANUS_NORMAL_SPEED,
  TITANUS_SHORT_RESPAWN_COOLDOWN_MS,
  TITANUS_SOLAR_PLASMA_COUNT,
  TITANUS_SOLAR_PLASMA_POWER,
  TITANUS_SUPER_RAY_CORE_POWER,
  TITANUS_SUPER_RAY_EDGE_POWER,
  TITANUS_TIMEOUT_FLEE_SPEED,
  TRUCE_MAGNETIC_FIELD_DURATION_MS,
  WBLESS_TO_BLOCK_BUY_RATE,
  GALACTIC_JUMP_DURATION_SEC,
  GALACTIC_JUMP_MAX_SHIPS,
  GALACTIC_JUMP_UNIT_COST_BLOCKS,
  GALACTIC_JUMP_UNIT_COST_CRYSTALS,
} from '../game/rules';
import {
  ActiveBaseSuperWeaponInstance,
  Bless2RewardCourierInstance,
  BlessDefenseCourierInstance,
  createBless2CarrierShipInstance,
  createBlessCarrierShipInstance,
  createDefaultDefensesForBase,
  createPirateShipInstance,
  createShipInstance,
  createTitanusShipInstance,
  LiveUpdateRecord,
  ShipInstance,
  StarBaseInstance,
} from '../game/galaxyWorld';
import {
  draw25DBaseActiveSuperWeapon,
  draw25DBless2RewardCourier,
  draw25DBlessDefenseCourier,
  draw25DCrystalNanobotBridge,
  draw25DCrystalSettlement,
  draw25DShip,
  draw25DStarBase,
  draw25DTitanusPowerSphere,
} from './render25DModels';
import { WblessTokenIcon } from './GameIcons';
import { GameLanguage } from '../game/i18n';

export type EncyclopediaCategoryId =
  | 'all'
  | 'howto'
  | 'bases_economy'
  | 'ships'
  | 'defenses'
  | 'pirates_titanus'
  | 'bless_exchange';

type PreviewRenderKind =
  | { type: 'story_panorama' }
  | { type: 'star_base'; withTruceDome?: boolean; withAwayDome?: boolean }
  | { type: 'crystal_nanobot_bridge' }
  | { type: 'crystal_deposit' }
  | { type: 'block_currency' }
  | { type: 'galactic_zones' }
  | { type: 'ship'; shipTypeId: ShipTypeId }
  | { type: 'defense'; defenseTypeId: DefenseTypeId }
  | { type: 'super_weapon'; weaponTypeId: SuperWeaponId }
  | { type: 'pirate_ship'; onTopOfBase?: boolean }
  | { type: 'titanus_ship' }
  | { type: 'titanus_sphere' }
  | { type: 'bless_carrier' }
  | { type: 'bless_courier' }
  | { type: 'bless2_carrier' }
  | { type: 'bless2_courier' }
  | { type: 'diplomacy_war' };

function drawStandalone25DDefenseTurret(
  ctx: CanvasRenderingContext2D,
  defenseTypeId: DefenseTypeId,
  nowMs: number
) {
  const defSpec = DEFENSE_CATALOG[defenseTypeId];
  ctx.save();

  ctx.fillStyle = 'rgba(43, 24, 10, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 68, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  const deckGrad = ctx.createRadialGradient(-12, -8, 6, 0, 8, 62);
  deckGrad.addColorStop(0, '#334155');
  deckGrad.addColorStop(0.65, '#1e293b');
  deckGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = deckGrad;
  ctx.strokeStyle = defSpec.color;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 12, 60, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 8, 44, 22, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.scale(3.4 * GRAPHICS_ROBUSTNESS_FACTOR, 3.4 * GRAPHICS_ROBUSTNESS_FACTOR);

  ctx.fillStyle = '#090d1a';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 3.2, 10.8, 7.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = defSpec.color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 1.8, 9.8, 7.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const aimAng = -0.35;
  ctx.save();
  ctx.translate(0, -1.8);
  ctx.rotate(aimAng);

  if (defenseTypeId === 'missile_launcher') {
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-7.2, -6.8, 14.4, 13.6, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3.8, -5.6, 14.5, 4.0);
    ctx.fillRect(-3.8, 1.6, 14.5, 4.0);
    ctx.strokeRect(-3.8, -5.6, 14.5, 4.0);
    ctx.strokeRect(-3.8, 1.6, 14.5, 4.0);

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(10.8, -3.6, 1.8, 0, Math.PI * 2);
    ctx.arc(10.8, 3.6, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (defenseTypeId === 'kinetic_turret') {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(2, -2.8);
    ctx.lineTo(14.5, -2.8);
    ctx.moveTo(2, 2.8);
    ctx.lineTo(14.5, 2.8);
    ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 6.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (defenseTypeId === 'plasma_cannon') {
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.5;
    ctx.fillRect(2, -3.0, 14, 6.0);
    ctx.strokeRect(2, -3.0, 14, 6.0);

    ctx.beginPath();
    ctx.roundRect(-7.4, -6.4, 12.5, 12.8, 3.2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(15.5, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#064e3b';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(3, -4.8);
    ctx.lineTo(14.5, -3.2);
    ctx.moveTo(3, 4.8);
    ctx.lineTo(14.5, 3.2);
    ctx.moveTo(3, 0);
    ctx.lineTo(15.5, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6ee7b7';
    ctx.beginPath();
    ctx.arc(15.2, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = defSpec.color;
  ctx.beginPath();
  ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

function drawBlockCurrency25D(ctx: CanvasRenderingContext2D, _nowMs: number) {
  ctx.save();

  ctx.fillStyle = 'rgba(43, 24, 10, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 42, 52, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  const r = 42;
  const hexPts: Array<[number, number]> = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    hexPts.push([Math.cos(a) * r, Math.sin(a) * r * 0.82]);
  }

  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const [x, y] = hexPts[i];
    if (i === 0) ctx.moveTo(x, y + 12);
    else ctx.lineTo(x, y + 12);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const faceGrad = ctx.createLinearGradient(-r, -r, r, r);
  faceGrad.addColorStop(0, '#e2e8f0');
  faceGrad.addColorStop(0.45, '#94a3b8');
  faceGrad.addColorStop(0.85, '#475569');
  faceGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = faceGrad;
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const [x, y] = hexPts[i];
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '800 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BLOCK', 0, 1);

  ctx.restore();
}

function drawGalacticZonesDiagram25D(ctx: CanvasRenderingContext2D) {
  ctx.save();
  // Symbolic Galactic Zone portals without disclosing total zone quantity
  const portals = [
    { x: -46, y: -12, label: 'ZONA', active: true },
    { x: 0, y: 12, label: 'GALÁCTICA', active: true },
    { x: 46, y: -12, label: 'ACTIVA', active: false },
  ];

  for (let i = 0; i < portals.length; i++) {
    const p = portals[i];
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 24);
    glow.addColorStop(0, p.active ? 'rgba(56, 189, 248, 0.95)' : 'rgba(125, 211, 252, 0.7)');
    glow.addColorStop(0.6, p.active ? 'rgba(14, 165, 233, 0.35)' : 'rgba(100, 116, 139, 0.25)');
    glow.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.active ? '#0c4a6e' : '#0f172a';
    ctx.strokeStyle = p.active ? '#38bdf8' : '#64748b';
    ctx.lineWidth = p.active ? 2 : 1.4;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 21, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.active ? '#e0f2fe' : '#cbd5e1';
    ctx.font = '800 7px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.label, p.x, p.y - 1);
  }
  ctx.restore();
}

const STATIC_GUIDE_PREVIEW_TIME_MS = 1200;

interface Entity25DCanvasPreviewProps {
  renderKind: PreviewRenderKind;
  width?: number;
  height?: number;
  labelBadge?: string;
}

const Entity25DCanvasPreview: React.FC<Entity25DCanvasPreviewProps> = React.memo(
  ({ renderKind, width = 260, height = 165, labelBadge }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const renderKey = JSON.stringify(renderKind);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const parsedKind = JSON.parse(renderKey) as PreviewRenderKind;
      const nowMs = STATIC_GUIDE_PREVIEW_TIME_MS;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      12,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.75
    );
    bgGrad.addColorStop(0, '#13203d');
    bgGrad.addColorStop(0.65, '#091124');
    bgGrad.addColorStop(1, '#050914');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(212, 180, 140, 0.12)';
    ctx.lineWidth = 1;
    for (let x = -height; x < width + height; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - height * 0.6, height);
      ctx.stroke();
    }
    for (let y = 18; y < height; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const starPositions = [
      [24, 22, 1.4],
      [width - 32, 28, 1.6],
      [48, height - 26, 1.2],
      [width - 44, height - 28, 1.5],
      [width * 0.25, 34, 1.1],
      [width * 0.78, 42, 1.3],
    ];
    ctx.fillStyle = '#fef3c7';
    for (const [sx, sy, sr] of starPositions) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    const mockBase: StarBaseInstance = {
      id: 'preview-base-1',
      index: 1,
      name: 'Aegis Prime-001',
      x: 0,
      y: 0,
      level: 5,
      energy: 6800,
      maxEnergy: 6800,
      ownerId: 'preview-commander',
      ownerName: 'Comandante',
      isAiFaction: false,
      storedCrystals: 1200,
      freeRenameUsed: false,
      acquireCostBlocks: 300000,
      shape: 'citadel',
      primaryColor: '#2563eb',
      secondaryColor: '#93c5fd',
      glowColor: '#38bdf8',
      truceUntil:
        parsedKind.type === 'star_base' && parsedKind.withTruceDome
          ? nowMs + 3 * 86400000
          : 0,
      awayModeUntil:
        parsedKind.type === 'star_base' && parsedKind.withAwayDome
          ? nowMs + 4 * 3600000
          : 0,
      crystalNode: {
        id: 'preview-crystal-1',
        baseId: 'preview-base-1',
        x: 330,
        y: 0,
        maxCapacity: MAX_CRYSTAL_CAPACITY,
        remaining: MAX_CRYSTAL_CAPACITY,
        depletedAt: null,
      },
      crystalBridge: createInitialCrystalBridgeForBase(5, nowMs),
      defenses: createDefaultDefensesForBase('preview-base-1', 5),
    };

    ctx.save();
    ctx.translate(width / 2, height / 2);

    if (parsedKind.type === 'story_panorama') {
      const bridgeSceneBase: StarBaseInstance = {
        ...mockBase,
        x: -165,
        y: 12,
        crystalNode: {
          ...mockBase.crystalNode,
          x: 165,
          y: 12,
        },
      };
      ctx.save();
      ctx.translate(-35, 0);
      ctx.scale(0.32, 0.32);
      draw25DCrystalSettlement(ctx, bridgeSceneBase, nowMs);
      draw25DCrystalNanobotBridge(ctx, bridgeSceneBase, true, false, nowMs);
      draw25DStarBase(ctx, bridgeSceneBase, true, false, false, nowMs);
      ctx.restore();

      ctx.save();
      ctx.translate(width * 0.28, -6);
      ctx.scale(0.34, 0.34);
      const blessShip = createBlessCarrierShipInstance({
        unitIndex: 0,
        x: 0,
        y: 0,
        angle: -0.25,
        nowMs,
      });
      draw25DShip(ctx, blessShip, false, true, false, nowMs);
      ctx.restore();
    } else if (parsedKind.type === 'star_base') {
      ctx.scale(0.34, 0.34);
      draw25DStarBase(ctx, mockBase, true, false, false, nowMs);
    } else if (parsedKind.type === 'crystal_nanobot_bridge') {
      // Vista 2.5D dedicada del Puente Cilíndrico adherido e incrustado al Cristal con sus Nanobots luminosos y opacos
      const bridgeBase: StarBaseInstance = {
        ...mockBase,
        level: 6,
        x: -170,
        y: 10,
        crystalNode: {
          ...mockBase.crystalNode,
          x: 160,
          y: 10,
        },
        crystalBridge: createInitialCrystalBridgeForBase(6, nowMs),
      };
      ctx.save();
      ctx.scale(0.52, 0.52);
      draw25DCrystalSettlement(ctx, bridgeBase, nowMs);
      draw25DCrystalNanobotBridge(ctx, bridgeBase, true, false, nowMs);
      draw25DStarBase(ctx, bridgeBase, true, false, false, nowMs);
      ctx.restore();
    } else if (parsedKind.type === 'crystal_deposit') {
      const crystalOnlyBase: StarBaseInstance = {
        ...mockBase,
        crystalNode: {
          ...mockBase.crystalNode,
          x: 0,
          y: 0,
        },
      };
      ctx.translate(0, -4);
      ctx.scale(1.12, 1.12);
      draw25DCrystalSettlement(ctx, crystalOnlyBase, nowMs);
    } else if (parsedKind.type === 'block_currency') {
      drawBlockCurrency25D(ctx, nowMs);
    } else if (parsedKind.type === 'galactic_zones') {
      drawGalacticZonesDiagram25D(ctx);
    } else if (parsedKind.type === 'ship') {
      const ship = createShipInstance({
        id: `preview-ship-${parsedKind.shipTypeId}`,
        ownerId: 'preview-commander',
        ownerName: 'Comandante',
        baseId: 'preview-base-1',
        typeId: parsedKind.shipTypeId,
        level: 1,
        x: 0,
        y: 6,
      });
      ship.angle = -0.32;
      const scaleMap: Record<ShipTypeId, number> = {
        recolector: 1.55,
        interceptor: 1.5,
        solar_fighter: 1.42,
        emerald_frigate: 1.25,
        nebula_destroyer: 1.15,
        cruser: 0.92,
      };
      const sc = scaleMap[parsedKind.shipTypeId] || 1.2;
      ctx.scale(sc, sc);
      draw25DShip(ctx, ship, true, false, false, nowMs);
    } else if (parsedKind.type === 'defense') {
      drawStandalone25DDefenseTurret(ctx, parsedKind.defenseTypeId, nowMs);
    } else if (parsedKind.type === 'super_weapon') {
      const swBase: StarBaseInstance = {
        ...mockBase,
        x: -152,
        y: 12,
      };
      const activeSw: ActiveBaseSuperWeaponInstance = {
        id: `preview-sw-${parsedKind.weaponTypeId}`,
        typeId: parsedKind.weaponTypeId,
        level: 3,
        activatedAt: nowMs - 10000,
        emergenceEndsAt: nowMs - 7000,
        expiresAt: nowMs + 50000,
        vanishEndsAt: nowMs + 51500,
        mountAngleRad: 0,
        aimAngleRad: -0.25,
        rangeThreshold: 1200,
        phase: 'active',
        nanoPhase: 'repairing',
        nanoPhaseStartedAt: nowMs - 2000,
        nanobots: [
          { id: 'nb-0', x: -24, y: -18, targetX: -20, targetY: -15, orbitAngleRad: 0.3, orbitRadius: 24 },
          { id: 'nb-1', x: 26, y: -14, targetX: 22, targetY: -12, orbitAngleRad: 1.4, orbitRadius: 26 },
          { id: 'nb-2', x: 18, y: 22, targetX: 16, targetY: 18, orbitAngleRad: 2.5, orbitRadius: 22 },
        ],
      };
      ctx.save();
      ctx.scale(0.88, 0.88);
      draw25DBaseActiveSuperWeapon(ctx, swBase, activeSw, nowMs);
      ctx.restore();
    } else if (parsedKind.type === 'pirate_ship') {
      const pirate = createPirateShipInstance({
        slotIndex: 0,
        x: 0,
        y: parsedKind.onTopOfBase ? 0 : 10,
        angle: -0.28,
        nowMs,
      });
      pirate.cargoCrystals = 420;
      if (parsedKind.onTopOfBase) {
        pirate.pirateState = 'raiding_base';
        pirate.pirateStealStartedAt = nowMs - 2000;
        ctx.save();
        ctx.scale(0.32, 0.32);
        draw25DStarBase(ctx, mockBase, false, false, false, nowMs);
        ctx.restore();
        ctx.save();
        ctx.scale(0.75, 0.75);
        draw25DShip(ctx, pirate, false, false, false, nowMs);
        ctx.restore();
      } else {
        ctx.scale(0.95, 0.95);
        draw25DShip(ctx, pirate, false, false, false, nowMs);
      }
    } else if (parsedKind.type === 'titanus_ship') {
      const titanus = createTitanusShipInstance({
        x: 0,
        y: 12,
        angle: -0.24,
        nowMs,
        initialCrystals: 1500,
        initialBlocks: 320,
      });
      ctx.scale(0.16, 0.16);
      draw25DShip(ctx, titanus, false, false, false, nowMs);
    } else if (parsedKind.type === 'titanus_sphere') {
      ctx.scale(0.24, 0.24);
      draw25DTitanusPowerSphere(ctx, 0, 0, nowMs - 30000, nowMs + 90000, nowMs);
    } else if (parsedKind.type === 'bless_carrier') {
      const bless = createBlessCarrierShipInstance({
        unitIndex: 0,
        x: 0,
        y: 12,
        angle: -0.22,
        nowMs,
      });
      ctx.scale(0.37, 0.37);
      draw25DShip(ctx, bless, false, true, false, nowMs);
    } else if (parsedKind.type === 'bless_courier') {
      const courier: BlessDefenseCourierInstance = {
        id: 'preview-courier',
        blessShipId: 'preview-bless',
        buyerPlayerId: 'preview-commander',
        buyerPlayerName: 'Comandante',
        targetBaseId: 'preview-base-1',
        defenseTypeId: 'plasma_cannon',
        phase: 'outbound',
        x: 0,
        y: 8,
        angle: -0.25,
        speed: BLESS_COURIER_OUTBOUND_SPEED,
        spawnedAt: nowMs,
      };
      ctx.scale(1.38, 1.38);
      draw25DBlessDefenseCourier(ctx, courier, nowMs);
    } else if (parsedKind.type === 'bless2_carrier') {
      const bless2 = createBless2CarrierShipInstance({
        x: 0,
        y: 10,
        angle: -0.22,
        nowMs,
      });
      ctx.scale(0.39, 0.39);
      draw25DShip(ctx, bless2, false, true, false, nowMs);
    } else if (parsedKind.type === 'bless2_courier') {
      const courier2: Bless2RewardCourierInstance = {
        id: 'preview-bless2-courier',
        bless2ShipId: 'preview-bless2',
        winnerPlayerId: 'preview-commander',
        winnerPlayerName: 'Comandante',
        targetBaseId: 'preview-base-1',
        targetBaseName: 'Aegis Prime-001',
        targetBaseX: 0,
        targetBaseY: 0,
        rewardBlocks: 15,
        awards: [],
        phase: 'outbound',
        x: 0,
        y: 8,
        angle: -0.25,
        speed: 500,
        spawnedAt: nowMs,
      };
      ctx.scale(1.38, 1.38);
      draw25DBless2RewardCourier(ctx, courier2, nowMs);
    } else if (parsedKind.type === 'diplomacy_war') {
      const shipLeft: ShipInstance = createShipInstance({
        id: 'preview-ally',
        ownerId: 'p1',
        ownerName: 'Aliado',
        baseId: 'b1',
        typeId: 'emerald_frigate',
        level: 3,
        x: -44,
        y: 10,
      });
      shipLeft.angle = -0.15;
      const shipRight: ShipInstance = createShipInstance({
        id: 'preview-enemy',
        ownerId: 'p2',
        ownerName: 'Rival',
        baseId: 'b2',
        typeId: 'nebula_destroyer',
        level: 3,
        x: 44,
        y: 10,
      });
      shipRight.angle = Math.PI + 0.15;
      ctx.scale(0.95, 0.95);
      draw25DShip(ctx, shipLeft, true, false, false, nowMs);
      draw25DShip(ctx, shipRight, false, false, false, nowMs);
    }

      ctx.restore();
    }, [renderKey, width, height]);

    return (
      <div className="relative rounded-xl overflow-hidden border-2 border-[#C69C6D] border-b-[4px] border-b-[#7A4E24] shadow-[0_6px_14px_rgba(61,35,14,0.22)] bg-[#081022] shrink-0">
        <canvas
          ref={canvasRef}
          style={{ width: `${width}px`, height: `${height}px` }}
          className="block w-full h-auto"
        />
        {labelBadge && (
          <div className="absolute bottom-1.5 right-2 px-2 py-0.5 rounded-md bg-[#FAF3E8]/95 border border-[#B88958] text-[#3B210D] font-extrabold text-[10px] tracking-wide uppercase shadow">
            {labelBadge}
          </div>
        )}
      </div>
    );
  },
  (prev, next) =>
    prev.width === next.width &&
    prev.height === next.height &&
    prev.labelBadge === next.labelBadge &&
    JSON.stringify(prev.renderKind) === JSON.stringify(next.renderKind)
);

interface GameEncyclopediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  liveUpdates?: LiveUpdateRecord[];
  lang?: GameLanguage;
  onChangeLang?: (next: GameLanguage) => void;
}

export const GameEncyclopediaModal: React.FC<GameEncyclopediaModalProps> = ({
  isOpen,
  onClose,
  lang = 'en',
  onChangeLang,
}) => {
  const [fontSizeMode, setFontSizeMode] = useState<'large' | 'small'>('large');
  const [activeCategory, setActiveCategory] = useState<EncyclopediaCategoryId>('all');
  const isEn = lang === 'en';
  const isLarge = fontSizeMode === 'large';

  const textClasses = useMemo(
    () => ({
      sectionTitle: isLarge
        ? 'text-xl md:text-2xl font-extrabold tracking-tight text-[#2D1808]'
        : 'text-base md:text-lg font-extrabold tracking-tight text-[#2D1808]',
      cardTitle: isLarge
        ? 'text-lg md:text-xl font-extrabold text-[#2D1808]'
        : 'text-sm md:text-base font-extrabold text-[#2D1808]',
      body: isLarge
        ? 'text-base md:text-[17px] leading-relaxed text-[#3E2410] font-medium'
        : 'text-xs md:text-sm leading-snug text-[#3E2410] font-medium',
      badge: isLarge
        ? 'text-xs md:text-sm font-bold px-2.5 py-1'
        : 'text-[11px] font-bold px-2 py-0.5',
      storyText: isLarge
        ? 'text-base md:text-lg leading-relaxed text-[#2F1A0B] font-semibold'
        : 'text-xs md:text-sm leading-relaxed text-[#2F1A0B] font-semibold',
    }),
    [isLarge]
  );

  if (!isOpen) return null;

  // Exclude old harvester ship from combat fleet list since it was replaced by the Cylindrical Nanobot Bridge
  const combatShipEntries = Object.values(SHIP_CATALOG).filter((s) => !s.isHarvester);
  const defenseEntries = Object.values(DEFENSE_CATALOG);
  const superWeaponEntries = ALL_SUPER_WEAPON_TYPE_IDS.map((id) => SUPER_WEAPON_CATALOG[id]);

  const baseLv1Caps = getBaseCapacities(1);
  const baseLv20Caps = getBaseCapacities(MAX_BASE_LEVEL);
  const baseUpgradeLv1 = getBaseUpgradeCost(1);
  const baseUpgradeLv2 = getBaseUpgradeCost(2);
  const baseUpgradeLv19 = getBaseUpgradeCost(19);
  const bridgeLv1Stats = getCrystalBridgeStatsForBaseLevel(1);
  const bridgeLv12Stats = getCrystalBridgeStatsForBaseLevel(MAX_CRYSTAL_BRIDGE_LEVEL);

  const pirateRespawnHours = Math.round(PIRATE_RESPAWN_COOLDOWN_MS / (60 * 60 * 1000));
  const titanusFirstMinutes = Math.round(TITANUS_FIRST_SPAWN_DELAY_MS / (60 * 1000));
  const titanusLongHours = Math.round(TITANUS_LONG_RESPAWN_COOLDOWN_MS / (60 * 60 * 1000));
  const titanusLongDays = Math.round(titanusLongHours / 24);
  const titanusShortMinutes = Math.round(TITANUS_SHORT_RESPAWN_COOLDOWN_MS / (60 * 1000));
  const blessFirstHours = Math.round(BLESS_FIRST_UNIT_COOLDOWN_MS / (60 * 60 * 1000));
  const blessSubsequentMinutes = Math.round(BLESS_SUBSEQUENT_UNIT_COOLDOWN_MS / (60 * 1000));
  const truceDays = Math.round(TRUCE_MAGNETIC_FIELD_DURATION_MS / (24 * 60 * 60 * 1000));
  const awayFreeHours = Math.round(AWAY_MODE_FREE_DAILY_DURATION_MS / (60 * 60 * 1000));
  const awayNoCombatHours = Math.round(AWAY_MODE_MIN_NO_COMBAT_DURATION_MS / (60 * 60 * 1000));
  const awayMaxPaidDays = Math.round(AWAY_MODE_MAX_PAID_HOURS / 24);

  const categories: Array<{ id: EncyclopediaCategoryId; label: string }> = [
    { id: 'all', label: isEn ? 'All Guide' : 'Toda la Guía' },
    { id: 'howto', label: isEn ? '1. Start, Zones & Away Mode' : '1. Inicio, Zonas y Modo Ausente' },
    {
      id: 'bases_economy',
      label: isEn
        ? '2. Base, Nanobot Bridge & Token'
        : '2. Base, Puente de Nanobots y Token',
    },
    {
      id: 'ships',
      label: isEn
        ? `3. Combat Fleet (${combatShipEntries.length})`
        : `3. Flota de Combate (${combatShipEntries.length})`,
    },
    {
      id: 'defenses',
      label: isEn
        ? `4. Defenses (${defenseEntries.length}) & Super Weapons (${superWeaponEntries.length})`
        : `4. Defensas (${defenseEntries.length}) y Super Armas (${superWeaponEntries.length})`,
    },
    { id: 'pirates_titanus', label: isEn ? '5. Pirates & Titanus' : '5. Piratas y Titanus' },
    {
      id: 'bless_exchange',
      label: isEn
        ? '6. Bless, Bless 2, Trade & Ranking'
        : '6. Bless, Bless 2, Comercio y Ranking',
    },
  ];

  const showSection = (sec: EncyclopediaCategoryId) =>
    activeCategory === 'all' || activeCategory === sec;

  return (
    <div
      data-testid="game-encyclopedia-modal"
      className="fixed inset-0 z-[10050] flex items-center justify-center p-2.5 md:p-6 bg-black/75 backdrop-blur-sm pointer-events-auto select-text"
    >
      <div className="relative w-full max-w-6xl max-h-[94vh] flex flex-col rounded-3xl bg-gradient-to-b from-[#FFFDF9] via-[#F7EFE4] to-[#EADACA] border-t-[3px] border-t-[#FFFFFF] border-x-[2px] border-x-[#C89F72] border-b-[7px] border-b-[#7A4E24] shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* ENCABEZADO */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-gradient-to-b from-[#EAD7C0] via-[#DEC3A4] to-[#CFA982] border-b-[4px] border-b-[#8C5B30] shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFFDF9] border-t-2 border-t-white border-x border-x-[#B88958] border-b-[4px] border-b-[#7A4E24] flex items-center justify-center shadow-sm shrink-0">
              <span className="font-display font-extrabold text-lg text-[#5C3414]">📘</span>
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#693D18]">
                {isEn
                  ? 'Official Didactic Game Guide · Live Illustrated Manual'
                  : 'Guía Oficial Didáctica del Juego · Manual Ilustrado en Tiempo Real'}
              </div>
              <h2 className="font-display text-lg md:text-2xl font-extrabold text-[#261305] tracking-wide">
                {isEn
                  ? 'Bless Galaxy Complete Guide & Tactical Reference'
                  : 'Guía Completa y Referencia Táctica de Bless Galaxy'}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onChangeLang && (
              <div
                data-testid="encyclopedia-lang-toggle-group"
                className="flex items-center rounded-xl bg-[#FFFDF9] p-1 border border-[#B88958] border-b-[3px] border-b-[#7A4E24] shadow-sm"
              >
                <button
                  type="button"
                  data-testid="encyclopedia-lang-en-btn"
                  onClick={() => onChangeLang('en')}
                  className={`px-2.5 py-1 rounded-lg font-extrabold text-xs transition-all cursor-pointer ${
                    isEn
                      ? 'bg-gradient-to-b from-[#B37D4B] to-[#8C5A2B] text-white shadow border-b-2 border-b-[#4A2C11]'
                      : 'text-[#5C3414] hover:bg-[#F3E6D6]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  data-testid="encyclopedia-lang-es-btn"
                  onClick={() => onChangeLang('es')}
                  className={`px-2.5 py-1 rounded-lg font-extrabold text-xs transition-all cursor-pointer ${
                    !isEn
                      ? 'bg-gradient-to-b from-[#B37D4B] to-[#8C5A2B] text-white shadow border-b-2 border-b-[#4A2C11]'
                      : 'text-[#5C3414] hover:bg-[#F3E6D6]'
                  }`}
                >
                  ES
                </button>
              </div>
            )}

            <div
              data-testid="encyclopedia-font-toggle-group"
              className="flex items-center rounded-xl bg-[#FFFDF9] p-1 border border-[#B88958] border-b-[3px] border-b-[#7A4E24] shadow-sm"
            >
              <button
                type="button"
                data-testid="encyclopedia-font-large-btn"
                onClick={() => setFontSizeMode('large')}
                className={`px-3 py-1 rounded-lg font-extrabold text-xs md:text-sm transition-all cursor-pointer ${
                  isLarge
                    ? 'bg-gradient-to-b from-[#B37D4B] to-[#8C5A2B] text-white shadow border-b-2 border-b-[#4A2C11]'
                    : 'text-[#5C3414] hover:bg-[#F3E6D6]'
                }`}
              >
                {isEn ? 'A+ Large Text' : 'A+ Letras Grandes'}
              </button>
              <button
                type="button"
                data-testid="encyclopedia-font-small-btn"
                onClick={() => setFontSizeMode('small')}
                className={`px-3 py-1 rounded-lg font-extrabold text-xs md:text-sm transition-all cursor-pointer ${
                  !isLarge
                    ? 'bg-gradient-to-b from-[#B37D4B] to-[#8C5A2B] text-white shadow border-b-2 border-b-[#4A2C11]'
                    : 'text-[#5C3414] hover:bg-[#F3E6D6]'
                }`}
              >
                {isEn ? 'A- Small Text' : 'A- Letras Pequeñas'}
              </button>
            </div>

            <button
              type="button"
              data-testid="close-encyclopedia-btn"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-gradient-to-b from-[#FFFFFF] to-[#F2E5D5] hover:from-[#FFFDF9] hover:to-[#E6D2BA] text-[#2D1808] font-extrabold text-xs md:text-sm border-t border-t-white border-x border-x-[#B88958] border-b-[4px] border-b-[#7A4E24] shadow cursor-pointer active:translate-y-[1px]"
            >
              {isEn ? 'Close Guide ✕' : 'Cerrar Guía ✕'}
            </button>
          </div>
        </header>

        {/* PESTAÑAS DE NAVEGACIÓN INTUITIVA */}
        <nav className="scrollbar-parchment flex items-center gap-1.5 px-4 md:px-6 py-2.5 bg-[#F4E8D8] border-b-2 border-[#C89F72] overflow-x-auto shrink-0">
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                data-testid={`encyclopedia-tab-${cat.id}`}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl font-extrabold whitespace-nowrap transition-all cursor-pointer border-t border-x border-b-[3px] ${
                  isLarge ? 'text-xs md:text-sm' : 'text-[11px] md:text-xs'
                } ${
                  active
                    ? 'bg-gradient-to-b from-[#9E6B3B] to-[#7A4E24] text-white border-t-[#DFB992] border-x-[#8C5B30] border-b-[#3D230E] shadow translate-y-[1px]'
                    : 'bg-gradient-to-b from-[#FFFFFF] to-[#EFE2D0] hover:from-[#FFFFFF] hover:to-[#E5D1B8] text-[#3E2410] border-t-white border-x-[#C89F72] border-b-[#9A6B3E]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </nav>

        {/* CONTENIDO PRINCIPAL */}
        <div className="scrollbar-parchment flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {/* RESUMEN RÁPIDO VISUAL E HISTORIA */}
          <section
            data-testid="encyclopedia-story-section"
            className="rounded-2xl bg-gradient-to-br from-[#FFFFFF] via-[#FCF7F0] to-[#F0E0CC] border-t-2 border-t-white border-x-2 border-x-[#C89F72] border-b-[6px] border-b-[#87582C] p-4 md:p-6 shadow-[0_10px_25px_rgba(92,52,20,0.14)] space-y-4"
          >
            <div className="flex flex-col lg:flex-row items-center gap-5">
              <Entity25DCanvasPreview
                renderKind={{ type: 'story_panorama' }}
                width={320}
                height={185}
                labelBadge={
                  isEn
                    ? `Galactic Zones · ${BASES_PER_GALACTIC_ZONE} Bases / Zone`
                    : `Zonas Galácticas · ${BASES_PER_GALACTIC_ZONE} Bases / Zona`
                }
              />
              <div className="flex-1 space-y-2.5">
                <div className="inline-block px-3 py-1 rounded-lg bg-[#E8D3B9] border border-[#B58554] text-[#4A290E] font-extrabold text-xs uppercase tracking-wider">
                  {isEn
                    ? `Quick Overview · Galactic Zones (${BASES_PER_GALACTIC_ZONE} Bases per Zone)`
                    : `Resumen Rápido · Zonas Galácticas (${BASES_PER_GALACTIC_ZONE} Bases por Zona)`}
                </div>
                <h3 className={textClasses.sectionTitle}>
                  {isEn
                    ? 'A Living Galaxy Where Every Crystal Decides Your Empire'
                    : 'Una Galaxia Viva Donde Cada Cristal Decide Tu Imperio'}
                </h3>
                {isEn ? (
                  <p className={textClasses.storyText}>
                    The universe is organized into <strong>independent Galactic Zones</strong>{' '}
                    (each acting as its own live battle room with <strong>{BASES_PER_GALACTIC_ZONE} Star Bases</strong>). Each base connects directly to its{' '}
                    <strong>Blue Energy Crystal</strong> through an embedded{' '}
                    <strong>Cylindrical Nanobot Bridge</strong> where luminous spherical nanobots mine
                    crystals automatically. Build your fleet, deploy orbital defenses and Super Weapons,
                    protect your base with the <strong>Away Mode Dome</strong>, trade in the{' '}
                    <strong>Galactic Trading Room</strong>, and exchange <strong>BLOCK</strong> with the{' '}
                    <strong>Configured Token or Native Currency</strong>!
                  </p>
                ) : (
                  <p className={textClasses.storyText}>
                    El universo está organizado en <strong>Zonas Galácticas independientes</strong>{' '}
                    (cada zona funciona como su propia sala en tiempo real con{' '}
                    <strong>{BASES_PER_GALACTIC_ZONE} Bases Estelares</strong>). Cada base se conecta directamente a su{' '}
                    <strong>Cristal Energético Azul</strong> mediante un{' '}
                    <strong>Puente Cilíndrico de Nanobots</strong> adherido e incrustado al cristal, donde
                    esferas nanobot luminosas extraen cristales de forma continua. ¡Construye tu flota,
                    despliega defensas orbitales y Super Armas, protege tu base con la{' '}
                    <strong>Cúpula del Modo Ausente</strong>, comercia en la{' '}
                    <strong>Sala de Comercio Galáctico</strong> e intercambia <strong>BLOCK</strong> con el{' '}
                    <strong>Token Configurado o Moneda Nativa</strong>!
                  </p>
                )}
              </div>
            </div>

            {/* Tarjetas de Vistazo Rápido para Lectura Fácil */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              <div className="rounded-xl bg-[#FFFDF9] border border-[#C89F72] border-b-[3px] border-b-[#8C5B30] p-2.5">
                <div className="text-[11px] font-extrabold uppercase text-[#7A4E24]">
                  {isEn ? '1. Buy Star Base' : '1. Compra de Base'}
                </div>
                <div className="font-extrabold text-sm md:text-base text-[#2D1808]">
                  300,000 BLOCK
                </div>
                <div className="text-xs text-[#4A290E]">
                  {isEn
                    ? `Bridge + 2 Nanobots, 3 Ships, 2 Defenses & ${truceDays}d Truce`
                    : `Puente + 2 Nanobots, 3 Naves, 2 Defensas y ${truceDays}d Tregua`}
                </div>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] border border-[#C89F72] border-b-[3px] border-b-[#8C5B30] p-2.5">
                <div className="text-[11px] font-extrabold uppercase text-[#7A4E24]">
                  {isEn ? '2. Nanobot Bridge' : '2. Puente de Nanobots'}
                </div>
                <div className="font-extrabold text-sm md:text-base text-[#2D1808]">
                  {isEn
                    ? `Lv 1–${MAX_CRYSTAL_BRIDGE_LEVEL} · Speed ${CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED}`
                    : `Nv 1–${MAX_CRYSTAL_BRIDGE_LEVEL} · Vel. ${CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED}`}
                </div>
                <div className="text-xs text-[#4A290E]">
                  {isEn
                    ? 'Embedded in Crystal · +1 bot, +20% HP, +7% spd, +5 crystal/lv'
                    : 'Incrustado al Cristal · +1 bot, +20% vida, +7% vel, +5 cristal/nv'}
                </div>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] border border-[#C89F72] border-b-[3px] border-b-[#8C5B30] p-2.5">
                <div className="text-[11px] font-extrabold uppercase text-[#7A4E24]">
                  {isEn ? '3. Base Upgrade Price' : '3. Subir Nivel de Base'}
                </div>
                <div className="font-extrabold text-sm md:text-base text-[#2D1808]">
                  {BASE_UPGRADE_LEVEL_1_CRYSTALS} Cristal + {BASE_UPGRADE_LEVEL_1_BLOCKS} Block
                </div>
                <div className="text-xs text-[#4A290E]">
                  {isEn
                    ? `Lv 1→2 base price, then +${BASE_UPGRADE_CRYSTALS_INCREASE_PER_LEVEL} Crystal & +${BASE_UPGRADE_BLOCKS_INCREASE_PER_LEVEL} Block/lv`
                    : `En Nv 1→2, y aumenta +${BASE_UPGRADE_CRYSTALS_INCREASE_PER_LEVEL} Cristal y +${BASE_UPGRADE_BLOCKS_INCREASE_PER_LEVEL} Block por nivel`}
                </div>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] border border-[#C89F72] border-b-[3px] border-b-[#8C5B30] p-2.5">
                <div className="text-[11px] font-extrabold uppercase text-[#7A4E24]">
                  {isEn ? '4. Away Mode Dome' : '4. Cúpula Modo Ausente'}
                </div>
                <div className="font-extrabold text-sm md:text-base text-[#2D1808]">
                  {isEn ? `${awayFreeHours}h Free / Day` : `${awayFreeHours}h Gratis / Día`}
                </div>
                <div className="text-xs text-[#4A290E]">
                  {isEn
                    ? `+${AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} Block/h (up to ${awayMaxPaidDays}d · 85% shared in Zone)`
                    : `+${AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} Block/h (hasta ${awayMaxPaidDays}d · 85% repartido en tu Zona)`}
                </div>
              </div>
            </div>
          </section>

          {/* SECCIÓN 1: CÓMO JUGAR, ZONAS GALÁCTICAS, MODO AUSENTE Y REGLAS */}
          {showSection('howto') && (
            <section data-testid="encyclopedia-howto-section" className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#C89F72] pb-2">
                <h3 className={textClasses.sectionTitle}>
                  {isEn
                    ? '1. How to Play, Galactic Zones, Away Mode & Essential Rules'
                    : '1. Cómo Jugar, Zonas Galácticas, Modo Ausente y Reglas Esenciales'}
                </h3>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#6E421C]">
                  {isEn ? 'Step-by-Step Tactical Guide' : 'Guía Táctica Paso a Paso'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Tarjeta 1: Inicio, Compra de Base, Reconstrucción y Tregua */}
                <div className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-center">
                  <Entity25DCanvasPreview
                    renderKind={{ type: 'star_base', withTruceDome: true }}
                    width={210}
                    height={150}
                    labelBadge={isEn ? `${truceDays}-Day Truce` : `Tregua ${truceDays} Días`}
                  />
                  <div className="space-y-1.5">
                    <h4 className={textClasses.cardTitle}>
                      {isEn
                        ? '1. Base Purchase (300,000 BLOCK), Reconstruction (100,000 BLOCK) & Truce'
                        : '1. Compra de Base (300,000 BLOCK), Reconstrucción (100,000 BLOCK) y Tregua'}
                    </h4>
                    {isEn ? (
                      <p className={textClasses.body}>
                        You start with <strong>{INITIAL_PLAYER_BLOCKS} BLOCK</strong>. Acquiring an
                        unclaimed Star Base costs <strong>300,000 BLOCK</strong> and comes with its{' '}
                        <strong>Cylindrical Nanobot Bridge already established with 2 nanobots mining</strong>,{' '}
                        <strong>3 random Level 1 warships</strong>,{' '}
                        <strong>2 random Level 1 defenses</strong>, and a{' '}
                        <strong>Magnetic Truce Field for {truceDays} days</strong>. If your base is
                        destroyed, you have <strong>3 days to rebuild it for 100,000 BLOCK</strong> (1 hour
                        recovery, re-establishing your Nanobot Bridge, 1 random warship, 1 random defense,
                        and <strong>2 days of Truce</strong>).
                      </p>
                    ) : (
                      <p className={textClasses.body}>
                        Inicias con <strong>{INITIAL_PLAYER_BLOCKS} BLOCK</strong>. Adquirir una Base
                        Estelar libre cuesta <strong>300,000 BLOCK</strong> e incluye su{' '}
                        <strong>
                          Puente Cilíndrico de Nanobots ya establecido con 2 nanobots recolectando
                        </strong>
                        , <strong>3 Naves de combate Nivel 1 al azar</strong>,{' '}
                        <strong>2 Defensas Nivel 1 al azar</strong> y un{' '}
                        <strong>Campo Magnético de Tregua por {truceDays} días</strong>. Si destruyen tu
                        base, tienes <strong>3 días para reconstruirla por 100,000 BLOCK</strong> (tarda 1
                        hora en recuperarse e incluye su Puente de Nanobots, 1 Nave de combate al azar, 1
                        Defensa al azar y <strong>2 días de Tregua</strong>).
                      </p>
                    )}
                  </div>
                </div>

                {/* Tarjeta 2: Zonas Galácticas Independientes */}
                <div className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-center">
                  <Entity25DCanvasPreview
                    renderKind={{ type: 'galactic_zones' }}
                    width={210}
                    height={150}
                    labelBadge={
                      isEn
                        ? `Galactic Zones · ${BASES_PER_GALACTIC_ZONE} Bases / Zone`
                        : `Zonas Galácticas · ${BASES_PER_GALACTIC_ZONE} Bases / Zona`
                    }
                  />
                  <div className="space-y-1.5">
                    <h4 className={textClasses.cardTitle}>
                      {isEn
                        ? `2. Independent Galactic Zones (${BASES_PER_GALACTIC_ZONE} Bases per Zone)`
                        : `2. Zonas Galácticas Independientes (${BASES_PER_GALACTIC_ZONE} Bases por Zona)`}
                    </h4>
                    {isEn ? (
                      <p className={textClasses.body}>
                        The galaxy is divided into <strong>independent Galactic Zones</strong>, each with{' '}
                        <strong>{BASES_PER_GALACTIC_ZONE} Star Bases</strong>.
                        Each zone acts like a separate game room with its own map, fleets, pirates,
                        Titanus, and Bless events. New zones unlock progressively once all{' '}
                        {BASES_PER_GALACTIC_ZONE} bases in the current zone have owners. All user menus
                        and preferences are automatically saved to your account so they persist from any
                        device.
                      </p>
                    ) : (
                      <p className={textClasses.body}>
                        La galaxia se divide en <strong>Zonas Galácticas independientes</strong> con{' '}
                        <strong>{BASES_PER_GALACTIC_ZONE} Bases Estelares</strong>{' '}
                        en cada una. Cada zona funciona como una sala independiente con su propio escenario,
                        flotas, piratas, Titanus y naves Bless. Las zonas se habilitan progresivamente a
                        medida que las {BASES_PER_GALACTIC_ZONE} bases de la zona anterior tienen dueño.
                        Además, todo lo que configures en tu menú queda guardado en tu cuenta para cuando
                        accedas desde cualquier lugar.
                      </p>
                    )}
                  </div>
                </div>

                {/* Tarjeta 3: Modo Ausente (Cúpula Protectora) */}
                <div
                  data-testid="encyclopedia-away-mode-card"
                  className="md:col-span-2 rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm flex flex-col lg:flex-row gap-4 items-center"
                >
                  <Entity25DCanvasPreview
                    renderKind={{ type: 'star_base', withAwayDome: true }}
                    width={240}
                    height={155}
                    labelBadge={isEn ? 'Away Mode Dome' : 'Cúpula Modo Ausente'}
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="text-xs font-extrabold uppercase text-[#7A4E24]">
                      {isEn
                        ? `Protective Dome · ${awayFreeHours}h Free Daily · +${AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} BLOCK/Hour · Requires ${awayNoCombatHours}h Without Combat`
                        : `Cúpula Protectora · ${awayFreeHours}h Gratis al Día · +${AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} BLOCK/Hora · Requiere ${awayNoCombatHours}h Sin Batallar`}
                    </div>
                    <h4 className={textClasses.cardTitle}>
                      {isEn
                        ? '3. Away Mode (Protective Base Dome, Free Daily Hours, Paid Extension & Auto-Schedule)'
                        : '3. Modo Ausente (Cúpula de Protección, Horas Gratis Diarias, Horas Extra y Programación)'}
                    </h4>
                    {isEn ? (
                      <p className={textClasses.body}>
                        From the <strong>Away Mode</strong> button in the menu you can cover your base with
                        an impenetrable protective dome: nobody can attack your base and you cannot attack
                        anyone (if you attack or deactivate it manually, the dome is removed):
                        <br />• <strong>{awayFreeHours} Free Hours per Day (Up to {AWAY_MODE_MAX_FREE_PAUSES_PER_DAY} Pauses):</strong>{' '}
                        Every day you have <strong>{awayFreeHours} free hours</strong>. If you deactivate
                        it before time expires, you keep the remaining time available for that same day (you
                        can pause and resume up to <strong>{AWAY_MODE_MAX_FREE_PAUSES_PER_DAY} times</strong>{' '}
                        in the same day).
                        <br />• <strong>Extra Paid Hours ({AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} BLOCK/h up to {awayMaxPaidDays} Days):</strong>{' '}
                        You can add extra hours for <strong>{AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} BLOCK per hour</strong>{' '}
                        up to <strong>{awayMaxPaidDays} days ({AWAY_MODE_MAX_PAID_HOURS}h)</strong>.{' '}
                        <strong>{Math.round(AWAY_MODE_ZONE_REWARD_SHARE_RATIO * 100)}%</strong> of the BLOCK
                        spent is automatically distributed among active players in your same Galactic Zone
                        proportionally to who holds more BLOCK (each recipient receives an Inbox message
                        with their exact share).
                        <br />• <strong>{awayNoCombatHours}-Hour No-Combat Requirement & Auto-Scheduling:</strong>{' '}
                        To activate the dome you must have at least <strong>{awayNoCombatHours} hours</strong>{' '}
                        without attacking or being attacked by another player (in base, ships, or defenses).
                        If you were recently in combat, you can <strong>schedule the Away Mode capsule</strong>{' '}
                        so it activates automatically as soon as the {awayNoCombatHours} no-combat hours are
                        completed.
                      </p>
                    ) : (
                      <p className={textClasses.body}>
                        Desde el botón <strong>Modo Ausente</strong> del menú puedes cubrir tu base con una
                        cúpula protectora: mientras está activa nadie puede atacar tu base ni tú puedes
                        atacar a nadie (si atacas se quita automáticamente, o puedes desactivarla cuando
                        quieras):
                        <br />• <strong>{awayFreeHours} Horas Gratis por Día (Hasta {AWAY_MODE_MAX_FREE_PAUSES_PER_DAY} Pausas):</strong>{' '}
                        Cada día dispones de <strong>{awayFreeHours} horas gratuitas</strong>. Si la
                        desactivas el mismo día antes de que termine el tiempo, conservas ese tiempo
                        restante disponible durante ese mismo día (puedes hacer esto hasta{' '}
                        <strong>{AWAY_MODE_MAX_FREE_PAUSES_PER_DAY} veces</strong> en el mismo día).
                        <br />• <strong>Horas Adicionales ({AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} BLOCK por Hora hasta {awayMaxPaidDays} Días):</strong>{' '}
                        Si necesitas más tiempo, por cada 1 hora puedes adquirirla por{' '}
                        <strong>{AWAY_MODE_EXTRA_HOUR_COST_BLOCKS.toLocaleString()} BLOCK</strong> hasta lo
                        equivalente a <strong>{awayMaxPaidDays} días ({AWAY_MODE_MAX_PAID_HOURS} horas)</strong>.
                        El <strong>{Math.round(AWAY_MODE_ZONE_REWARD_SHARE_RATIO * 100)}%</strong> de los
                        BLOCK gastados se reparte de manera automática y equitativa entre los jugadores de
                        tu misma Zona (quien más tenga BLOCK más recibe, notificándose a cada uno por
                        mensaje en su Bandeja de Mensajería).
                        <br />• <strong>Mínimo {awayNoCombatHours} Horas Sin Batallar y Programación Automática:</strong>{' '}
                        Para activar la cúpula debes tener mínimo <strong>{awayNoCombatHours} horas</strong>{' '}
                        sin haber atacado ni haber sido atacado por ningún jugador (ya sea en la base,
                        cualquier nave o cualquier defensa). Si aún no cumples las {awayNoCombatHours}{' '}
                        horas, puedes <strong>programar la cápsula del Modo Ausente</strong> para que se
                        active automáticamente apenas se cumpla el tiempo mínimo requerido sin batallar.
                      </p>
                    )}
                  </div>
                </div>

                {/* Tarjeta 4: Controles, Alianzas y Declaración de Guerra */}
                <div className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-center">
                  <Entity25DCanvasPreview
                    renderKind={{ type: 'diplomacy_war' }}
                    width={210}
                    height={145}
                    labelBadge={isEn ? 'Orders & Diplomacy' : 'Órdenes y Diplomacia'}
                  />
                  <div className="space-y-1.5">
                    <h4 className={textClasses.cardTitle}>
                      {isEn
                        ? '4. Controls, Alliances & War Declaration (Minimum Distance 4,500 u)'
                        : '4. Controles, Alianzas y Declaración de Guerra (Distancia Mínima 4,500 u)'}
                    </h4>
                    {isEn ? (
                      <p className={textClasses.body}>
                        Move the camera with <strong>WASD</strong> or by dragging, select ships with{' '}
                        <strong>Left Click</strong> (double-click selects all of the same type), and command
                        with <strong>Right Click</strong> or <strong>Attack [F]</strong>,{' '}
                        <strong>Patrol [V]</strong>, and <strong>Orbit [G]</strong>. Alliances require Inbox
                        acceptance. To declare <strong>War</strong> (or cancel an alliance), none of your
                        ships may be within <strong>4,500 units</strong> of half the defensive perimeter of
                        that base.
                      </p>
                    ) : (
                      <p className={textClasses.body}>
                        Mueve la cámara con <strong>WASD</strong> o arrastrando, selecciona naves con{' '}
                        <strong>Clic Izquierdo</strong> (doble clic selecciona todas las del mismo tipo) y
                        ordena con <strong>Clic Derecho</strong> o <strong>Atacar [F]</strong>,{' '}
                        <strong>Vigilar [V]</strong> y <strong>Girar [G]</strong>. Las Alianzas requieren
                        aceptación en Bandeja de Entrada. Para declarar la <strong>Guerra</strong> (o
                        cancelar una alianza), ninguna de tus naves puede estar a menos de{' '}
                        <strong>4,500 unidades</strong> de la mitad del perímetro defensivo de esa base.
                      </p>
                    )}
                  </div>
                </div>

                {/* Tarjeta 5: Historial, Chat, Banderas y Limpieza a los 5 Días */}
                <div
                  data-testid="encyclopedia-empty-account-auto-delete-card"
                  className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm space-y-1.5"
                >
                  <div className="text-xs font-extrabold uppercase text-[#7A4E24]">
                    {isEn
                      ? 'Battle Log, Live Chat & 5-Day Inactive Account Cleanup'
                      : 'Historial, Chat en Línea y Limpieza Automática a los 5 Días'}
                  </div>
                  <h4 className={textClasses.cardTitle}>
                    {isEn
                      ? '5. Attack History (30/Case), Chat (30 Messages) & Empty Account Removal'
                      : '5. Historial de Ataques (30/Caso), Chat (30 Mensajes) y Cuentas Sin Activos'}
                  </h4>
                  {isEn ? (
                    <p className={textClasses.body}>
                      Choose your <strong>Country Flag</strong> in your profile, review up to{' '}
                      <strong>30 records per section</strong> in the <strong>Base Attack History</strong>,
                      and coordinate in <strong>Live Chat</strong> (General & Allies, EN/ES auto-translator).
                      If an account has{' '}
                      <strong>no Token, no Base, no Block, no Ships, and no Defenses</strong>, it receives
                      an Inbox warning and is <strong>automatically deleted after 5 days</strong> of
                      inactivity.
                    </p>
                  ) : (
                    <p className={textClasses.body}>
                      Elige la <strong>Bandera de tu País</strong> en tu perfil, consulta hasta{' '}
                      <strong>30 registros por caso</strong> en el <strong>Historial de Ataques</strong> y
                      coordina en el <strong>Chat en Línea</strong> (General y Aliados, traductor EN/ES). Si
                      un jugador <strong>no tiene Token, ni Base, ni Block, ni Naves, ni Defensas</strong>,
                      recibe una advertencia en su Bandeja y tras <strong>5 días</strong> sin actividad es{' '}
                      <strong>eliminado automáticamente del servidor</strong>.
                    </p>
                  )}
                </div>

                {/* Tarjeta 6: Lista de Espera de Bases */}
                <div
                  data-testid="encyclopedia-base-waitlist-queue-card"
                  className="md:col-span-2 rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm space-y-1.5"
                >
                  <div className="text-xs font-extrabold uppercase text-[#7A4E24]">
                    {isEn
                      ? `Base Waiting Queue · 50% Turn Cost (${BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} BLOCK) · ${BASE_WAITLIST_GRANT_WINDOW_DAYS}-Day Window & Main Menu Same-Price Exchange`
                      : `Cola de Espera de Bases · Turno al 50% (${BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} BLOCK) · Plazo de ${BASE_WAITLIST_GRANT_WINDOW_DAYS} Días e Intercambio al Mismo Precio`}
                  </div>
                  <h4 className={textClasses.cardTitle}>
                    {isEn
                      ? '6. Base Waiting Queue When All Star Bases Have Owners & Main Menu Same-Price Token Exchange'
                      : '6. Lista de Espera Cuando Todas las Bases Tienen Dueño e Intercambio del Menú Principal al Mismo Precio'}
                  </h4>
                  {isEn ? (
                    <p className={textClasses.body}>
                      When all <strong>available Star Bases</strong> have owners, players without a
                      base can buy a queue turn for{' '}
                      <strong>50% ({BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} BLOCK)</strong> and pay
                      the remaining{' '}
                      <strong>50% ({BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} BLOCK)</strong>{' '}
                      within <strong>{BASE_WAITLIST_GRANT_WINDOW_DAYS} days</strong> when a base is freed
                      (otherwise the base passes to the next player and the{' '}
                      {BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} BLOCK are refunded). Exclusively in
                      that Main Menu exchange window, any BLOCK bought there with the{' '}
                      <strong>Configured Token or Native Currency</strong> can be exchanged back{' '}
                      <strong>at the exact same purchase price</strong> whenever the user wishes.
                    </p>
                  ) : (
                    <p className={textClasses.body}>
                      Cuando todas las <strong>Bases Estelares disponibles</strong> tienen dueño, los
                      usuarios sin base pueden comprar su turno en la cola por el{' '}
                      <strong>50% ({BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} BLOCK)</strong> y pagar
                      el <strong>50% restante ({BASE_WAITLIST_REMAINING_BASE_COST_BLOCKS.toLocaleString()} BLOCK)</strong>{' '}
                      dentro de <strong>{BASE_WAITLIST_GRANT_WINDOW_DAYS} días</strong> al liberarse una
                      base (si no culmina la compra en {BASE_WAITLIST_GRANT_WINDOW_DAYS} días, se le
                      devuelven sus {BASE_WAITLIST_TURN_COST_BLOCKS.toLocaleString()} BLOCK y el turno pasa
                      al siguiente). Exclusivamente en esa sección del Menú Principal, el usuario puede
                      cambiar nuevamente por el <strong>Token Configurado o Moneda Nativa</strong> la
                      cantidad de BLOCK que compró ahí <strong>al mismo precio que lo compró</strong>.
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* SECCIÓN 2: BASES ESTELARES, PUENTE CILÍNDRICO DE NANOBOTS, MINAS DE CRISTAL, BLOCK Y TOKEN CONFIGURADO */}
          {showSection('bases_economy') && (
            <section data-testid="encyclopedia-economy-section" className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#C89F72] pb-2">
                <h3 className={textClasses.sectionTitle}>
                  {isEn
                    ? '2. Star Bases, Cylindrical Nanobot Bridge, Crystal Mines, Block & Configured Token'
                    : '2. Bases Estelares, Puente Cilíndrico de Nanobots, Minas de Cristal, Block y Token Configurado'}
                </h3>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#6E421C]">
                  {isEn
                    ? `Base Lv 1–${MAX_BASE_LEVEL} · Nanobot Bridge Lv 1–${MAX_CRYSTAL_BRIDGE_LEVEL}`
                    : `Base Nv 1–${MAX_BASE_LEVEL} · Puente de Nanobots Nv 1–${MAX_CRYSTAL_BRIDGE_LEVEL}`}
                </span>
              </div>

              {/* TARJETA DESTACADA: PUENTE CILÍNDRICO DE NANOBOTS RECOLECTORES (SUSTITUYE A LAS ANTIGUAS NAVES RECOLECTORAS) */}
              <div
                data-testid="encyclopedia-crystal-nanobot-bridge-card"
                className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 md:p-5 shadow-sm flex flex-col lg:flex-row gap-5 items-center"
              >
                <Entity25DCanvasPreview
                  renderKind={{ type: 'crystal_nanobot_bridge' }}
                  width={310}
                  height={180}
                  labelBadge={
                    isEn
                      ? `Embedded Bridge Lv 1–${MAX_CRYSTAL_BRIDGE_LEVEL}`
                      : `Puente Incrustado Nv 1–${MAX_CRYSTAL_BRIDGE_LEVEL}`
                  }
                />
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className={textClasses.cardTitle}>
                      {isEn
                        ? `Closed Semi-Transparent Cylindrical Nanobot Bridge (Embedded in Crystal · Levels 1 to ${MAX_CRYSTAL_BRIDGE_LEVEL})`
                        : `Puente Cilíndrico Cerrado Semi-Transparente de Nanobots Recolectores (Incrustado al Cristal · Nivel 1 al ${MAX_CRYSTAL_BRIDGE_LEVEL})`}
                    </h4>
                    <span className="px-3 py-1 rounded-lg bg-[#E6F4F1] border border-[#4B9B8E] text-[#11423B] font-extrabold text-xs">
                      {isEn
                        ? `Rebuild if Destroyed: ${CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS} Block + ${CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS} Crystal (${Math.round(CRYSTAL_BRIDGE_REBUILD_EFFECT_DURATION_MS / 1000)}s Effect)`
                        : `Reconstrucción si es Destruido: ${CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS} Block + ${CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS} Cristal (Efecto de ${Math.round(CRYSTAL_BRIDGE_REBUILD_EFFECT_DURATION_MS / 1000)}s)`}
                    </span>
                  </div>
                  {isEn ? (
                    <p className={textClasses.body}>
                      Harvester ships have been replaced by a high-efficiency{' '}
                      <strong>closed semi-transparent cylindrical bridge</strong> that extends from your
                      Star Base and stays <strong>directly adhered and embedded into the Crystal</strong>:
                      <br />• <strong>Luminous & Opaque Nanobot Spheres (2-Second Collection):</strong> Inside the cylinder,
                      spherical nanobots travel back and forth mining crystals. When going empty toward the
                      crystal they appear <strong>dimmed/opaque</strong>, take <strong>2 seconds collecting at the crystal</strong>, and when returning full of crystal
                      to the base they <strong>light up as bright glowing spheres</strong>.
                      <br />• <strong>Automatic Scaling with Base Level (Up to Level {MAX_CRYSTAL_BRIDGE_LEVEL}):</strong>{' '}
                      When you buy a base, its bridge is already established at <strong>Level 1</strong>{' '}
                      with <strong>{CRYSTAL_BRIDGE_LEVEL_1_LIFE} Life</strong>,{' '}
                      <strong>{CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_COUNT} nanobots</strong>, speed{' '}
                      <strong>{CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED} u/s</strong>, and{' '}
                      <strong>{CRYSTAL_BRIDGE_LEVEL_1_CRYSTALS_PER_NANOBOT} Crystal per nanobot</strong>. As
                      your base levels up (up to Bridge Level {MAX_CRYSTAL_BRIDGE_LEVEL}), each level adds{' '}
                      <strong>+{CRYSTAL_BRIDGE_NANOBOTS_ADDED_PER_LEVEL} nanobot</strong> (up to{' '}
                      {bridgeLv12Stats.nanobotCount}), <strong>+20% life</strong> (up to{' '}
                      {bridgeLv12Stats.maxEnergy} HP), <strong>increasing nanobot speed every level from {bridgeLv1Stats.nanobotSpeed} up to {bridgeLv12Stats.nanobotSpeed} u/s at Level {MAX_CRYSTAL_BRIDGE_LEVEL}</strong>, and{' '}
                      <strong>+{CRYSTAL_BRIDGE_CRYSTALS_ADDED_PER_LEVEL} Crystal per nanobot</strong> (from{' '}
                      {bridgeLv1Stats.crystalsPerNanobot} to {bridgeLv12Stats.crystalsPerNanobot} Crystal).
                      <br />• <strong>Destruction & 3-Second Reconstruction Effect:</strong> The bridge has
                      its own life bar and can be destroyed by enemy attacks. If destroyed, you can rebuild
                      it anytime in <strong>Star Base Command</strong> for{' '}
                      <strong>
                        {CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS} Block and{' '}
                        {CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS} Crystal
                      </strong>
                      , triggering a <strong>3-second holographic plasma reconstruction effect</strong>!
                    </p>
                  ) : (
                    <p className={textClasses.body}>
                      Las antiguas naves recolectoras fueron sustituidas por un{' '}
                      <strong>puente cilíndrico cerrado semi-transparente</strong> que se extiende desde la
                      base y queda <strong>adherido e incrustado directamente al Cristal</strong> para mayor
                      fluidez del juego:
                      <br />• <strong>Nanobots Esféricos Luminosos y Opacos (2 Segundos Recolectando):</strong> Dentro del puente
                      viajan nanobots esféricos minando los cristales. Cuando van vacíos hacia el cristal se
                      ven <strong>opacos</strong>, al llegar al cristal <strong>toman 2 segundos recolectando</strong>, y cuando regresan llenos de cristales hacia la base{' '}
                      <strong>se encienden como pequeñas esferas luminosas</strong>.
                      <br />• <strong>Evolución con el Nivel de la Base (Hasta Nivel {MAX_CRYSTAL_BRIDGE_LEVEL}):</strong>{' '}
                      Al comprar una base aparece con su puente ya establecido en <strong>Nivel 1</strong>{' '}
                      con <strong>{CRYSTAL_BRIDGE_LEVEL_1_LIFE} de vida</strong>,{' '}
                      <strong>{CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_COUNT} nanobots recolectando</strong>,
                      velocidad de <strong>{CRYSTAL_BRIDGE_LEVEL_1_NANOBOT_SPEED} u/s</strong> y recolectando
                      de a <strong>{CRYSTAL_BRIDGE_LEVEL_1_CRYSTALS_PER_NANOBOT} Cristal por nanobot</strong>.
                      A medida que sube de nivel la base así sube el puente hasta el{' '}
                      <strong>Nivel {MAX_CRYSTAL_BRIDGE_LEVEL}</strong>: en cada nivel aumenta{' '}
                      <strong>+{CRYSTAL_BRIDGE_NANOBOTS_ADDED_PER_LEVEL} nanobot</strong> (hasta{' '}
                      {bridgeLv12Stats.nanobotCount} nanobots), <strong>+20% de vida</strong> (hasta{' '}
                      {bridgeLv12Stats.maxEnergy} de vida), <strong>aumenta la velocidad de sus nanobots en cada nivel desde {bridgeLv1Stats.nanobotSpeed} hasta alcanzar {bridgeLv12Stats.nanobotSpeed} u/s en el Nivel {MAX_CRYSTAL_BRIDGE_LEVEL}</strong> y{' '}
                      <strong>+{CRYSTAL_BRIDGE_CRYSTALS_ADDED_PER_LEVEL} Cristal por nanobot</strong> (de{' '}
                      {bridgeLv1Stats.crystalsPerNanobot} a {bridgeLv12Stats.crystalsPerNanobot} Cristal).
                      <br />• <strong>Vida del Puente y Efecto de Reconstrucción de 3 Segundos:</strong> El
                      puente tiene vida y puede ser destruido si lo atacan los enemigos. Si es destruido,
                      puedes volver a construirlo en el <strong>Comando de Base Estelar</strong> por{' '}
                      <strong>
                        {CRYSTAL_BRIDGE_REBUILD_COST_BLOCKS} Block y{' '}
                        {CRYSTAL_BRIDGE_REBUILD_COST_CRYSTALS} Cristal
                      </strong>
                      , activando un <strong>efecto visual de reconstrucción que dura 3 segundos</strong>.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Base Estelar y Nueva Tabla/Fórmula de Precios de Mejora */}
                <div className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm space-y-3">
                  <Entity25DCanvasPreview
                    renderKind={{ type: 'star_base' }}
                    width={260}
                    height={155}
                    labelBadge={
                      isEn
                        ? `Levels 1 to ${MAX_BASE_LEVEL} · 2h`
                        : `Niveles 1 al ${MAX_BASE_LEVEL} · 2h`
                    }
                  />
                  <h4 className={textClasses.cardTitle}>
                    {isEn
                      ? `Star Citadel (Lv 1→2: ${baseUpgradeLv1.crystals} Crystal + ${baseUpgradeLv1.blocks} Block, +300/+300 per Level)`
                      : `Ciudadela Estelar (Nv 1→2: ${baseUpgradeLv1.crystals} Cristal + ${baseUpgradeLv1.blocks} Block, +300/+300 por Nivel)`}
                  </h4>
                  {isEn ? (
                    <p className={textClasses.body}>
                      Upgrades from <strong>Level 1 to {MAX_BASE_LEVEL}</strong> (2 hours per level).
                      <br />• <strong>Upgrade Price Formula:</strong> Upgrading from{' '}
                      <strong>Level 1 to Level 2</strong> starts at{' '}
                      <strong>
                        {baseUpgradeLv1.crystals.toLocaleString()} Crystal and{' '}
                        {baseUpgradeLv1.blocks.toLocaleString()} Block
                      </strong>
                      , and each subsequent level increases the price by{' '}
                      <strong>
                        +{BASE_UPGRADE_CRYSTALS_INCREASE_PER_LEVEL} Crystal and +
                        {BASE_UPGRADE_BLOCKS_INCREASE_PER_LEVEL} Block
                      </strong>{' '}
                      (e.g., Lv 2→3 costs {baseUpgradeLv2.crystals.toLocaleString()} Crystal +{' '}
                      {baseUpgradeLv2.blocks.toLocaleString()} Block; Lv 19→20 costs{' '}
                      {baseUpgradeLv19.crystals.toLocaleString()} Crystal +{' '}
                      {baseUpgradeLv19.blocks.toLocaleString()} Block).
                      <br />• <strong>Capacities & Over-Capacity:</strong> Expands capacity from{' '}
                      <strong>
                        {baseLv1Caps.maxShips} to {baseLv20Caps.maxShips} warships
                      </strong>{' '}
                      and{' '}
                      <strong>
                        {baseLv1Caps.maxDefenses} to {baseLv20Caps.maxDefenses} defenses
                      </strong>
                      . Through Trading or Bless you can hold up to <strong>+50 warships</strong> and{' '}
                      <strong>+25 defenses</strong> over capacity. If destroyed,{' '}
                      <strong>80% of your resources</strong> go to the attackers.
                    </p>
                  ) : (
                    <p className={textClasses.body}>
                      Sube del <strong>Nivel 1 al {MAX_BASE_LEVEL}</strong> (2 horas por nivel).
                      <br />• <strong>Precio para Subir de Nivel:</strong> Para subir del{' '}
                      <strong>Nivel 1 al Nivel 2</strong> comienza en{' '}
                      <strong>
                        {baseUpgradeLv1.crystals.toLocaleString()} Cristal y{' '}
                        {baseUpgradeLv1.blocks.toLocaleString()} Block
                      </strong>
                      , y luego en cada nivel aumenta{' '}
                      <strong>
                        +{BASE_UPGRADE_CRYSTALS_INCREASE_PER_LEVEL} Cristal y +
                        {BASE_UPGRADE_BLOCKS_INCREASE_PER_LEVEL} Block
                      </strong>{' '}
                      al precio (ej.: Nv 2→3 cuesta {baseUpgradeLv2.crystals.toLocaleString()} Cristal y{' '}
                      {baseUpgradeLv2.blocks.toLocaleString()} Block; Nv 19→20 cuesta{' '}
                      {baseUpgradeLv19.crystals.toLocaleString()} Cristal y{' '}
                      {baseUpgradeLv19.blocks.toLocaleString()} Block).
                      <br />• <strong>Capacidad y Sobre-Capacidad:</strong> Amplía tu capacidad de{' '}
                      <strong>
                        {baseLv1Caps.maxShips} a {baseLv20Caps.maxShips} naves de combate
                      </strong>{' '}
                      y{' '}
                      <strong>
                        {baseLv1Caps.maxDefenses} a {baseLv20Caps.maxDefenses} defensas
                      </strong>
                      . Al comerciar u obtener unidades en Bless puedes tener hasta{' '}
                      <strong>+50 naves de combate</strong> y <strong>+25 defensas</strong> sobre la
                      capacidad. Si tu base es destruida, el <strong>80% de tus recursos</strong> se reparte
                      entre los atacantes.
                    </p>
                  )}
                </div>

                {/* Cristales Azules */}
                <div className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm space-y-3">
                  <Entity25DCanvasPreview
                    renderKind={{ type: 'crystal_deposit' }}
                    width={260}
                    height={155}
                    labelBadge={
                      isEn
                        ? `${MAX_CRYSTAL_CAPACITY} → 15,000 Crystal`
                        : `${MAX_CRYSTAL_CAPACITY} → 15,000 Cristal`
                    }
                  />
                  <h4 className={textClasses.cardTitle}>
                    {isEn
                      ? 'Blue Crystal Mine (Lv 10: 10,000 · Lv 20: 15,000) & Fleet Auto-Return'
                      : 'Mina de Cristal Azul (Nv 10: 10,000 · Nv 20: 15,000) y Retorno Automático'}
                  </h4>
                  {isEn ? (
                    <p className={textClasses.body}>
                      Each base&apos;s crystal node is positioned right next to the base and connected to
                      the embedded Nanobot Bridge, starting with{' '}
                      <strong>{MAX_CRYSTAL_CAPACITY.toLocaleString()} Crystals</strong>. At{' '}
                      <strong>Level 10</strong> the mine doubles in size with{' '}
                      <strong>10,000 Crystal</strong> (+30% recovery time) and at{' '}
                      <strong>Level 20</strong> adds a third cluster reaching{' '}
                      <strong>15,000 Crystal</strong> (+20% recovery time). In the{' '}
                      <strong>Fleet Hangar</strong> you can enable <strong>Auto-Return</strong> so ships
                      more than <strong>3,000 u</strong> away and idle for over <strong>7 hours</strong>{' '}
                      automatically return to <strong>300 u</strong> from your base.
                    </p>
                  ) : (
                    <p className={textClasses.body}>
                      El cristal de cada base está ubicado en su posición exacta junto a la base y adherido
                      al Puente de Nanobots, iniciando con{' '}
                      <strong>{MAX_CRYSTAL_CAPACITY.toLocaleString()} Cristales</strong>. En{' '}
                      <strong>Nivel 10</strong> la mina crece al doble con{' '}
                      <strong>10,000 Cristal</strong> (+30% tiempo de recuperación) y en{' '}
                      <strong>Nivel 20</strong> suma otro bloque alcanzando{' '}
                      <strong>15,000 Cristal</strong> (+20% tiempo de recuperación). En el{' '}
                      <strong>Hangar de Flota</strong> puedes activar el <strong>Retorno Automático</strong>{' '}
                      para que cualquier nave a más de <strong>3,000 u</strong> con más de{' '}
                      <strong>7 horas</strong> sin moverse regrese automáticamente a <strong>300 u</strong>{' '}
                      de tu base.
                    </p>
                  )}
                </div>

                {/* Moneda Block y Token Configurado / Moneda Nativa (Genérico) */}
                <div
                  data-testid="encyclopedia-wbless-swap-card"
                  className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm space-y-3"
                >
                  <Entity25DCanvasPreview
                    renderKind={{ type: 'block_currency' }}
                    width={260}
                    height={155}
                    labelBadge={
                      isEn ? 'Block & Configured Token' : 'Block y Token Configurado'
                    }
                  />
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#7A4E24]">
                    <WblessTokenIcon className="w-5 h-5" />
                    <span>
                      {isEn
                        ? 'Configured Blockchain Network · Token or Native Currency'
                        : 'Red Blockchain Configurada · Token o Moneda Nativa'}
                    </span>
                  </div>
                  <h4 className={textClasses.cardTitle}>
                    {isEn
                      ? 'Block Currency & Exchange with Configured Token or Native Currency ⇄ BLOCK'
                      : 'Moneda Block e Intercambio con el Token Configurado o Moneda Nativa ⇄ BLOCK'}
                  </h4>
                  {isEn ? (
                    <p className={textClasses.body}>
                      At your base you can convert <strong>100 Crystal = 40 Block</strong> or{' '}
                      <strong>100 Block = 40 Crystal</strong>, and send resources to allies. In the{' '}
                      <strong>Exchange</strong> you can swap between <strong>BLOCK</strong> and the{' '}
                      <strong>Configured Token or Native Currency</strong> using either your{' '}
                      <strong>Permanent Internal In-Game Address</strong> or an{' '}
                      <strong>external Web3 wallet (MetaMask)</strong>. Default minimums:{' '}
                      <strong>25,000 Block</strong> to swap for the configured token/currency and{' '}
                      <strong>1 Token / Native Currency unit</strong> to swap for Block (the network,
                      contract or native currency, rates such as{' '}
                      <strong>1 Token = {WBLESS_TO_BLOCK_BUY_RATE} Block</strong> /{' '}
                      <strong>1 Block = {BLOCK_TO_WBLESS_SELL_RATE} Token</strong>, and minimums are fully
                      configurable by the Admin in <code>/admin</code>).
                    </p>
                  ) : (
                    <p className={textClasses.body}>
                      En tu base puedes convertir <strong>100 Cristal = 40 Block</strong> o{' '}
                      <strong>100 Block = 40 Cristal</strong>, además de enviar recursos a tus aliados. En
                      el <strong>Exchange</strong> puedes intercambiar entre <strong>BLOCK</strong> y el{' '}
                      <strong>Token Configurado o Moneda Nativa</strong> usando tu{' '}
                      <strong>Dirección Interna Permanente en el Juego</strong> o tu{' '}
                      <strong>billetera externa (MetaMask)</strong>. Mínimos por defecto:{' '}
                      <strong>25,000 Block</strong> para cambiar por el token/moneda y{' '}
                      <strong>1 unidad del Token o Moneda Nativa</strong> para cambiar por Block (la red,
                      el token o moneda nativa a utilizar, las tasas como{' '}
                      <strong>1 Token = {WBLESS_TO_BLOCK_BUY_RATE} Block</strong> /{' '}
                      <strong>1 Block = {BLOCK_TO_WBLESS_SELL_RATE} Token</strong> y los mínimos son
                      totalmente configurables por el Admin en <code>/admin</code>).
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* SECCIÓN 3: LAS 5 NAVES DE COMBATE DEL HANGAR DE FLOTAS */}
          {showSection('ships') && (
            <section data-testid="encyclopedia-ships-section" className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#C89F72] pb-2">
                <h3 className={textClasses.sectionTitle}>
                  {isEn
                    ? `3. Fleet Hangar: The ${combatShipEntries.length} Combat Ships (Level 1 to ${MAX_SHIP_LEVEL})`
                    : `3. Hangar de Flotas: Las ${combatShipEntries.length} Naves de Combate (Nivel 1 al ${MAX_SHIP_LEVEL})`}
                </h3>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#6E421C]">
                  {isEn
                    ? '12s Build · 30s to 2m Upgrades · Over-Capacity up to +50 Warships'
                    : 'Construcción en 12s · Mejoras de 30s a 2m · Sobre-Capacidad hasta +50 Naves de Combate'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {combatShipEntries.map((ship) => {
                  const lv1 = getShipStatsForLevel(ship.id, 1);
                  const lv12 = getShipStatsForLevel(ship.id, MAX_SHIP_LEVEL);
                  return (
                    <div
                      key={ship.id}
                      data-testid={`encyclopedia-ship-card-${ship.id}`}
                      className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-center"
                    >
                      <Entity25DCanvasPreview
                        renderKind={{ type: 'ship', shipTypeId: ship.id }}
                        width={210}
                        height={150}
                        labelBadge={
                          ship.isCruiser
                            ? isEn
                              ? 'Capital Ship'
                              : 'Nave Capital'
                            : isEn
                            ? 'Combat Ship'
                            : 'Nave de Combate'
                        }
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <h4 className={textClasses.cardTitle}>{ship.name}</h4>
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#EFE1CE] border border-[#B88958] text-[#4A290E] font-mono-num font-extrabold text-xs">
                            {isEn ? 'Cost' : 'Costo'}: {ship.costBlocks} Block / {ship.buildCrystals}{' '}
                            {isEn ? 'Crystal' : 'Cristal'}
                          </span>
                        </div>
                        <p className={textClasses.body}>
                          <strong>{ship.role}:</strong> {ship.strategyHint} ({ship.weaponName} ·{' '}
                          {isEn ? 'Upgrade' : 'Mejora'}: {ship.upgradeTimeSec}s)
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <span
                            className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D] font-mono-num`}
                          >
                            {isEn ? 'Life Lv1–12' : 'Vida Nv1–12'}: {lv1.maxEnergy} → {lv12.maxEnergy}
                          </span>
                          <span
                            className={`${textClasses.badge} rounded-lg bg-[#FDECE6] border border-[#D97757] text-[#69230D] font-mono-num`}
                          >
                            {isEn ? 'Power' : 'Poder'}: {lv1.power} → {lv12.power} ·{' '}
                            {isEn ? 'Range' : 'Rango'} {ship.attackRange}u
                          </span>
                          <span
                            className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D] font-mono-num`}
                          >
                            {isEn ? 'Speed' : 'Vel'}: {lv1.speed} → {lv12.speed} u/s ·{' '}
                            {isEn ? 'Evasion' : 'Evasión'} {Math.round(lv1.evasion * 100)}%
                          </span>
                        </div>
                        {ship.isCruiser && (
                          <div className="pt-1 text-xs font-bold text-[#6E421C]">
                            {isEn ? 'Equippable Powers' : 'Poderes Equipables'} (
                            {Object.values(CRUISER_SPECIAL_POWERS).length}):{' '}
                            {Object.values(CRUISER_SPECIAL_POWERS)
                              .map((p) => p.name)
                              .join(' · ')}
                            .
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* SECCIÓN 4: LAS 4 DEFENSAS ORBITALES Y LAS 5 SUPER ARMAS CON IMÁGENES 2.5D */}
          {showSection('defenses') && (
            <section data-testid="encyclopedia-defenses-section" className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#C89F72] pb-2">
                <h3 className={textClasses.sectionTitle}>
                  {isEn
                    ? `4. Orbital Defenses (${defenseEntries.length} Classes) & Super Weapons (${superWeaponEntries.length} Classes)`
                    : `4. Defensas Orbitales (${defenseEntries.length} Clases) y Super Armas (${superWeaponEntries.length} Clases)`}
                </h3>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#6E421C]">
                  {isEn
                    ? '12s Build · 1-Click Relocate · Over-Capacity up to +25 Defenses'
                    : 'Construcción en 12s · Reubicación con 1 Clic · Sobre-Capacidad hasta +25 Defensas'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {defenseEntries.map((def) => {
                  const lv1 = getDefenseStatsForBaseLevel(def.id, 1);
                  const lv20 = getDefenseStatsForBaseLevel(def.id, MAX_BASE_LEVEL);
                  return (
                    <div
                      key={def.id}
                      data-testid={`encyclopedia-defense-card-${def.id}`}
                      className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-center"
                    >
                      <Entity25DCanvasPreview
                        renderKind={{ type: 'defense', defenseTypeId: def.id }}
                        width={200}
                        height={145}
                        labelBadge={`${isEn ? 'Range' : 'Rango'} ${def.range} u`}
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <h4 className={textClasses.cardTitle}>{def.name}</h4>
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#EFE1CE] border border-[#B88958] text-[#4A290E] font-mono-num font-extrabold text-xs">
                            {isEn ? 'Cost' : 'Costo'}: {def.costBlocks} Block / {def.buildCrystals}{' '}
                            {isEn ? 'Crystal' : 'Cristal'}
                          </span>
                        </div>
                        <p className={textClasses.body}>
                          {def.description} ({isEn ? 'Level upgrade' : 'Mejora de nivel'}:{' '}
                          {def.upgradeTimeSec}s)
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <span
                            className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D] font-mono-num`}
                          >
                            {isEn ? 'Life (Lv1–12)' : 'Vida (Nv1–12)'}: {lv1.maxEnergy} →{' '}
                            {lv20.maxEnergy}
                          </span>
                          <span
                            className={`${textClasses.badge} rounded-lg bg-[#FDECE6] border border-[#D97757] text-[#69230D] font-mono-num`}
                          >
                            {isEn ? 'Power' : 'Poder'}: {lv1.power} → {lv20.power} ·{' '}
                            {isEn ? 'Fire Rate' : 'Cadencia'} {def.fireRateSec.toFixed(1)}s
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Super Armas de la Base con Vista 2.5D de Cada Una */}
              <div
                data-testid="encyclopedia-super-weapons-card"
                className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 md:p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className={textClasses.cardTitle}>
                    {isEn
                      ? 'Base Super Weapons (5 Illustrated Classes · Levels 1 to 3 · Requires Base Level 5+)'
                      : 'Super Armas de la Base (5 Clases Ilustradas · Niveles 1 al 3 · Requiere Base Nivel 5+)'}
                  </h4>
                  <span className="px-3 py-1 rounded-lg bg-[#EFE1CE] border border-[#B88958] text-[#4A290E] font-extrabold text-xs">
                    {isEn
                      ? 'Capacity: 5 per Base · 1 Active at a Time · 3s Plasma Emergence'
                      : 'Capacidad: 5 por Base · 1 Activa a la Vez · Aparición de Plasma en 3s'}
                  </span>
                </div>

                {isEn ? (
                  <p className={textClasses.body}>
                    Requires <strong>Base Level 5+</strong>. Each standard Super Weapon has{' '}
                    <strong>10 uses</strong>, lasts <strong>2 minutes</strong> when activated (forming over{' '}
                    <strong>3 seconds</strong> on a random extremity of your base), and has an{' '}
                    <strong>individual 2-minute cooldown</strong>. In <strong>Star Base Command</strong>{' '}
                    you can also enable <strong>Automatic Defense Activation</strong> for the first 4
                    Super Weapons. They only target war enemies (+10% over your base defense range) and
                    scale <strong>+25% power per level</strong> up to Level 3:
                  </p>
                ) : (
                  <p className={textClasses.body}>
                    Requiere <strong>Base Nivel 5+</strong>. Cada Super Arma estándar tiene{' '}
                    <strong>10 usos</strong>, dura <strong>2 minutos</strong> activa (formándose con rayos
                    y plasma durante <strong>3 segundos</strong> en una extremidad de tu base) y tiene un{' '}
                    <strong>enfriamiento individual de 2 minutos</strong>. En el{' '}
                    <strong>Comando de Base Estelar</strong> puedes habilitar el{' '}
                    <strong>uso automático de defensa</strong> para las 4 primeras Super Armas. Solo atacan
                    a enemigos en guerra (+10% sobre el alcance defensivo de tu base) y aumentan{' '}
                    <strong>+25% de poder por nivel</strong> hasta Nivel 3:
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {superWeaponEntries.map((sw) => {
                    const lv1 = getSuperWeaponStatsForLevel(sw.id, 1);
                    const lv3 = getSuperWeaponStatsForLevel(sw.id, 3);
                    const isAtomic = sw.id === 'atomic_plasma';
                    const isAntiAtomicShield = sw.id === 'anti_atomic_shield';
                    return (
                      <div
                        key={sw.id}
                        className={`rounded-xl bg-[#FCF8F2] border border-[#C89F72] border-b-[4px] border-b-[#8C5B30] p-3.5 flex flex-col sm:flex-row gap-3.5 items-center ${
                          isAtomic || isAntiAtomicShield ? 'md:col-span-2' : ''
                        }`}
                      >
                        <Entity25DCanvasPreview
                          renderKind={{ type: 'super_weapon', weaponTypeId: sw.id }}
                          width={185}
                          height={130}
                          labelBadge={
                            isAtomic
                              ? isEn
                                ? '1 Use · 30,000u Dome'
                                : '1 Uso · Cúpula 30,000u'
                              : isAntiAtomicShield
                              ? isEn
                                ? '3 Uses · -40% Atomic Dmg'
                                : '3 Activaciones · -40% Daño Atomic'
                              : isEn
                              ? '10 Uses · 2m Active'
                              : '10 Usos · 2m Activa'
                          }
                        />
                        <div className="flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <h5 className={textClasses.cardTitle}>
                              {isEn ? sw.nameEn : sw.name}
                            </h5>
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#EFE1CE] border border-[#B88958] text-[#4A290E] font-mono-num font-extrabold text-xs">
                              {sw.costBlocks.toLocaleString()} Block +{' '}
                              {sw.costCrystals.toLocaleString()} {isEn ? 'Crystal' : 'Cristal'}
                            </span>
                          </div>
                          <p className={textClasses.body}>
                            {isEn ? sw.descriptionEn : sw.description}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            <span
                              className={`${textClasses.badge} rounded-lg bg-[#FDECE6] border border-[#D97757] text-[#69230D] font-mono-num`}
                            >
                              {sw.id === 'nano_repair_tower'
                                ? `${isEn ? 'Repair Lv1–3' : 'Reparación Nv1–3'}: ${lv1.repairPerSecond} → ${lv3.repairPerSecond} HP/s`
                                : isAntiAtomicShield
                                ? isEn
                                  ? 'Shield Effect: -40% Atomic Plasma Damage to Base'
                                  : 'Protección: Disminuye en 40% cada daño de Atomic Plasma a la Base'
                                : `${isEn ? 'Power Lv1–3' : 'Poder Nv1–3'}: ${lv1.power} → ${lv3.power}`}
                            </span>
                            <span
                              className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D] font-mono-num`}
                            >
                              {isAtomic
                                ? isEn
                                  ? '4s Charge · Comet 20→70→850 u/s · 5-Day Repurchase Cooldown'
                                  : 'Carga 4s · Cometa 20→70→850 u/s · Recompra cada 5 Días'
                                : isAntiAtomicShield
                                ? isEn
                                  ? '3 Activations per Purchase · Manual or Auto on Atomic Plasma Launch'
                                  : 'Hasta 3 Activaciones por Compra · Manual o Automático al dispararse Atomic Plasma'
                                : isEn
                                ? `Upgrade Lv2/Lv3: +25% Power per Level`
                                : `Mejora Nv2/Nv3: +25% Poder por Nivel`}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Salto Galáctico (Salto G) por Cantidades */}
                <div
                  data-testid="encyclopedia-galactic-jump-card"
                  className="rounded-xl bg-[#F0F9FF] border border-[#38BDF8] border-b-[4px] border-b-[#0284C7] p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <h5 className={textClasses.cardTitle}>
                      {isEn
                        ? `⚡ Galactic Jump (Salto G) — Requires Base Level 5+ · Purchased by Quantity · Up to ${GALACTIC_JUMP_MAX_SHIPS} Ships in ${GALACTIC_JUMP_DURATION_SEC}s`
                        : `⚡ Salto Galáctico (Salto G) — Desde Base Nivel 5+ · Compra por Cantidades · Hasta ${GALACTIC_JUMP_MAX_SHIPS} Naves en ${GALACTIC_JUMP_DURATION_SEC}s`}
                    </h5>
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#E0F2FE] border border-[#0284C7] text-[#0C4A6E] font-mono-num font-extrabold text-xs">
                      {GALACTIC_JUMP_UNIT_COST_BLOCKS} Block + {GALACTIC_JUMP_UNIT_COST_CRYSTALS}{' '}
                      {isEn ? 'Crystal / Jump · Uses 200 Crystal' : 'Cristal / Salto · Consume 200 Crystal al usar'}
                    </span>
                  </div>
                  <p className={textClasses.body}>
                    {isEn ? (
                      <>
                        Requires <strong>Base Level 5+</strong> to purchase in{' '}
                        <strong>Super Weapons</strong> and consumes <strong>200 Crystal</strong> each
                        time a jump is used. When you own at least <strong>1 Galactic Jump</strong>{' '}
                        and select 1 or more of your ships, the <strong>⚡ Salto G</strong> button
                        appears right next to the <strong>Orbit (Girar)</strong> button. Click{' '}
                        <strong>Salto G</strong> and click your destination on the map: your ships
                        disappear with a quantum implosion effect and materialize{' '}
                        <strong>{GALACTIC_JUMP_DURATION_SEC} seconds later</strong> at the indicated
                        point with a combined quantum appearance effect. Each jump carries up to{' '}
                        <strong>{GALACTIC_JUMP_MAX_SHIPS} ships</strong> (if more than{' '}
                        {GALACTIC_JUMP_MAX_SHIPS} are selected, it randomly takes{' '}
                        {GALACTIC_JUMP_MAX_SHIPS} ships).
                      </>
                    ) : (
                      <>
                        Solo se puede comprar desde el <strong>Nivel 5 de la Base</strong> en la
                        sección de <strong>Super Armas</strong> y cada vez que se usa consume{' '}
                        <strong>200 de Crystal</strong>. Cuando tienes comprado al menos{' '}
                        <strong>1 Salto Galáctico</strong> y seleccionas al menos 1 nave, aparece el
                        botón <strong>⚡ Salto G</strong> justo al lado del botón{' '}
                        <strong>Girar</strong>. Al presionarlo e indicar el punto de destino en el
                        mapa, las naves desaparecen de su punto actual con un efecto de implosión
                        cuántica y aparecen <strong>en {GALACTIC_JUMP_DURATION_SEC} segundos</strong>{' '}
                        en el punto señalado con un efecto de aparición combinado. Cada salto permite
                        llevar hasta <strong>{GALACTIC_JUMP_MAX_SHIPS} naves</strong> (si seleccionas
                        más cantidad, toma al azar {GALACTIC_JUMP_MAX_SHIPS} naves y las aparece en el
                        punto indicado).
                      </>
                    )}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* SECCIÓN 5: AMENAZAS GALÁCTICAS: LAS 10 NAVES PIRATAS (ENCIMA DE LA BASE) Y TITANUS */}
          {showSection('pirates_titanus') && (
            <section data-testid="encyclopedia-pirates-titanus-section" className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#C89F72] pb-2">
                <h3 className={textClasses.sectionTitle}>
                  {isEn
                    ? `5. Galactic Threats: The ${PIRATE_MAX_COUNT} Pirate Ships (Levels 1–10) & Titanus (Levels 1–10)`
                    : `5. Amenazas Galácticas: Las ${PIRATE_MAX_COUNT} Naves Piratas (Niveles 1–10) y Titanus (Niveles 1–10)`}
                </h3>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#6E421C]">
                  {isEn ? 'Combat Events & Galactic Loot' : 'Eventos de Combate y Botín Galáctico'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {/* Naves Piratas (Mostrando también cómo se asienta encima de la base) */}
                <div
                  data-testid="encyclopedia-pirates-card"
                  className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 md:p-5 shadow-sm flex flex-col lg:flex-row gap-5 items-center"
                >
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                    <Entity25DCanvasPreview
                      renderKind={{ type: 'pirate_ship' }}
                      width={250}
                      height={145}
                      labelBadge={
                        isEn
                          ? `${PIRATE_MAX_COUNT} Pirates · Lv 1–10`
                          : `${PIRATE_MAX_COUNT} Piratas · Nv 1–10`
                      }
                    />
                    <Entity25DCanvasPreview
                      renderKind={{ type: 'pirate_ship', onTopOfBase: true }}
                      width={250}
                      height={125}
                      labelBadge={
                        isEn
                          ? 'Settles ON TOP of Base to Steal'
                          : 'Se Asienta ENCIMA de la Base'
                      }
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className={textClasses.cardTitle}>
                        {isEn
                          ? `The ${PIRATE_MAX_COUNT} Corsair Pirate Ships (Levels 1 to 10 · Every ${pirateRespawnHours} Hours)`
                          : `Las ${PIRATE_MAX_COUNT} Naves Piratas Corsarias (Niveles 1 al 10 · Cada ${pirateRespawnHours} Horas)`}
                      </h4>
                      <span className="px-3 py-1 rounded-lg bg-[#FDECE6] border border-[#D97757] text-[#69230D] font-extrabold text-xs">
                        {isEn
                          ? `Arc: ${PIRATE_FIRE_ARC_DEGREES}° · Base Life Lv.1: ${PIRATE_MAX_ENERGY} (+15% Life & Power per Level)`
                          : `Ángulo: ${PIRATE_FIRE_ARC_DEGREES}° · Vida Base Nv.1: ${PIRATE_MAX_ENERGY} (+15% Vida y Poder por Nivel)`}
                      </span>
                    </div>
                    {isEn ? (
                      <>
                        <p className={textClasses.body}>
                          There are <strong>{PIRATE_MAX_COUNT} Pirate Ships</strong> (
                          {PIRATE_SHIP_NAMES.join(', ')}) per Galactic Zone. When a pirate ship raids a
                          base to rob it, it <strong>settles directly ON TOP of the Star Base</strong> for
                          7 seconds to steal between <strong>15% and 35% of its Crystal</strong> (robbing
                          up to {PIRATE_MAX_BASES_ROBBED} bases). They fire with 2 blue plasma ball cannons
                          (base power {PIRATE_PLASMA_CANNON_POWER}) and short lasers (base power{' '}
                          {PIRATE_SHORT_LASER_POWER}) in a <strong>{PIRATE_FIRE_ARC_DEGREES}°</strong> arc.
                        </p>
                        <p className={textClasses.body}>
                          <strong>Level Evolution (Levels 1 to 10):</strong> Starts at{' '}
                          <strong>Level 1</strong> and advances 1 level on every appearance (whether it
                          escapes or is destroyed) up to <strong>Level 10</strong>, then restarts at Level
                          1. Each level adds <strong>+15% life and +15% weapon power</strong>.
                        </p>
                      </>
                    ) : (
                      <>
                        <p className={textClasses.body}>
                          Existen <strong>{PIRATE_MAX_COUNT} Naves Piratas</strong> (
                          {PIRATE_SHIP_NAMES.join(', ')}) en cada Zona Galáctica. Cuando una nave pirata se
                          asienta en una base para robarle, se coloca{' '}
                          <strong>directamente ENCIMA de la Base Estelar</strong> durante 7 segundos para
                          robar entre el <strong>15% y 35% de su Cristal</strong> (hasta{' '}
                          {PIRATE_MAX_BASES_ROBBED} bases). Disparan con 2 cañones de bolas de plasma azul
                          (poder base {PIRATE_PLASMA_CANNON_POWER}) y láseres cortos (poder base{' '}
                          {PIRATE_SHORT_LASER_POWER}) en un ángulo de{' '}
                          <strong>{PIRATE_FIRE_ARC_DEGREES}°</strong>.
                        </p>
                        <p className={textClasses.body}>
                          <strong>Evolución de Nivel (Nivel 1 al 10):</strong> Aparece por primera vez en{' '}
                          <strong>Nivel 1</strong> y en cada nueva aparición (escape o sea destruida) sube
                          1 nivel hasta el <strong>Nivel 10</strong>, reiniciando luego en Nivel 1. Cada
                          nivel suma <strong>+15% de vida y +15% de poder en sus armas</strong>.
                        </p>
                      </>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span
                        className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D]`}
                      >
                        {isEn
                          ? `Loot on destruction: Claim ${Math.round(PIRATE_DESTRUCTION_CRYSTAL_REWARD_RATIO * 100)}% of its carried Crystal`
                          : `Botín al destruirla: Te llevas el ${Math.round(PIRATE_DESTRUCTION_CRYSTAL_REWARD_RATIO * 100)}% del Cristal que lleve`}
                      </span>
                      <span
                        className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D]`}
                      >
                        {isEn
                          ? `Healing: 1 Crystal = +${PIRATE_HEAL_LIFE_PER_CRYSTAL} Life`
                          : `Recuperación: 1 Cristal = +${PIRATE_HEAL_LIFE_PER_CRYSTAL} de Vida`}
                      </span>
                      <span
                        className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D]`}
                      >
                        {isEn
                          ? `Fixed Speed: ${PIRATE_NORMAL_SPEED} u/s (Escapes at ${PIRATE_NORMAL_SPEED * PIRATE_BOOSTER_SPEED_MULTIPLIER} u/s at ≤7% life)`
                          : `Velocidad fija: ${PIRATE_NORMAL_SPEED} u/s (Escape a ${PIRATE_NORMAL_SPEED * PIRATE_BOOSTER_SPEED_MULTIPLIER} u/s al ≤7% vida)`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Super Nave Titanus + Esfera Lumínica */}
                <div
                  data-testid="encyclopedia-titanus-card"
                  className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 md:p-5 shadow-sm flex flex-col lg:flex-row gap-5 items-center"
                >
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                    <Entity25DCanvasPreview
                      renderKind={{ type: 'titanus_ship' }}
                      width={250}
                      height={150}
                      labelBadge={
                        isEn ? 'Titanus Super Ship (3x Base)' : 'Super Nave Titanus (3x Base)'
                      }
                    />
                    <Entity25DCanvasPreview
                      renderKind={{ type: 'titanus_sphere' }}
                      width={250}
                      height={115}
                      labelBadge={
                        isEn ? 'Luminous Sphere (2m prior)' : 'Esfera Lumínica (2m antes)'
                      }
                    />
                  </div>
                  <div className="flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className={textClasses.cardTitle}>
                        {isEn
                          ? `Alien Super Ship “Titanus” (Levels 1 to 10 · Base Lv.1: ${TITANUS_MAX_ENERGY.toLocaleString()} Life)`
                          : `Super Nave Alienígena “Titanus” (Niveles 1 al 10 · Base Nv.1: ${TITANUS_MAX_ENERGY.toLocaleString()} Vida)`}
                      </h4>
                      <span className="px-3 py-1 rounded-lg bg-[#E6F4F1] border border-[#4B9B8E] text-[#11423B] font-extrabold text-xs">
                        {isEn
                          ? `Cycle: ${titanusFirstMinutes}m → ${titanusLongHours}h (${titanusLongDays}d) → ${titanusShortMinutes}m → ${titanusLongHours}h`
                          : `Ciclo: ${titanusFirstMinutes} min → ${titanusLongHours} horas (${titanusLongDays} días) → ${titanusShortMinutes} min → ${titanusLongHours} horas`}
                      </span>
                    </div>
                    {isEn ? (
                      <>
                        <p className={textClasses.body}>
                          <strong>Spawn Schedule:</strong> Spawns after{' '}
                          <strong>{titanusFirstMinutes} minutes</strong>; then alternates{' '}
                          <strong>
                            {titanusLongHours} hours ({titanusLongDays} days)
                          </strong>{' '}
                          and <strong>{titanusShortMinutes} minutes</strong>. Two minutes before emerging
                          (at &ge; {TITANUS_MIN_SPAWN_DISTANCE_FROM_BASE.toLocaleString()} u from any base)
                          a <strong>blue and white Luminous Power Sphere</strong> forms. While Titanus is
                          active (max {Math.round(TITANUS_ACTIVE_DURATION_MS / 60000)} minutes),{' '}
                          <strong>all bases and fleets become allies</strong> against it.
                        </p>
                        <p className={textClasses.body}>
                          <strong>Weaponry & Level 1–10 Evolution:</strong> Moves at{' '}
                          <strong>{TITANUS_NORMAL_SPEED} u/s</strong> (boosting to{' '}
                          <strong>{TITANUS_BOOST_SPEED} u/s</strong> and slowing on turns to{' '}
                          <strong>{TITANUS_DIRECTION_CHANGE_SLOW_SPEED} u/s</strong> for{' '}
                          {Math.round(TITANUS_DIRECTION_CHANGE_SLOW_DURATION_MS / 1000)}s). Armed with{' '}
                          <strong>{TITANUS_GREEN_PLASMA_CANNON_COUNT} green plasma cannons</strong> (power{' '}
                          {TITANUS_GREEN_PLASMA_POWER}),{' '}
                          <strong>{TITANUS_SOLAR_PLASMA_COUNT} solar plasma launchers</strong> (power{' '}
                          {TITANUS_SOLAR_PLASMA_POWER}),{' '}
                          <strong>{TITANUS_MINI_LASER_COUNT} short lasers</strong> (power{' '}
                          {TITANUS_MINI_LASER_POWER}), and a{' '}
                          <strong>
                            Main Top Cannon ({TITANUS_BIG_CANNON_MAX_ENERGY.toLocaleString()} life,{' '}
                            {Math.round(TITANUS_BIG_CANNON_TARGET_PRIORITY * 100)}% hit priority)
                          </strong>{' '}
                          firing a Super Ray every 45s ({TITANUS_SUPER_RAY_CORE_POWER} core /{' '}
                          {TITANUS_SUPER_RAY_EDGE_POWER} edge). Advances <strong>1 level</strong> per
                          appearance (<strong>+15% life and weapon power per level</strong> up to Level 10,
                          then restarts at Level 1).
                        </p>
                      </>
                    ) : (
                      <>
                        <p className={textClasses.body}>
                          <strong>Horario de Aparición:</strong> Aparece a los{' '}
                          <strong>{titanusFirstMinutes} minutos</strong>; luego alterna{' '}
                          <strong>{titanusLongHours} horas ({titanusLongDays} días)</strong> y{' '}
                          <strong>{titanusShortMinutes} minutos</strong>. Dos minutos antes de emerger (a
                          &ge; {TITANUS_MIN_SPAWN_DISTANCE_FROM_BASE.toLocaleString()} u de toda base) se
                          forma una <strong>Esfera de Poder Lumínico azul y blanco</strong>. Mientras está
                          activa (máx. {Math.round(TITANUS_ACTIVE_DURATION_MS / 60000)} min),{' '}
                          <strong>todas las bases y flotas son aliadas</strong> contra ella.
                        </p>
                        <p className={textClasses.body}>
                          <strong>Armamento y Evolución Nivel 1–10:</strong> Viaja a{' '}
                          <strong>{TITANUS_NORMAL_SPEED} u/s</strong> (acelera a{' '}
                          <strong>{TITANUS_BOOST_SPEED} u/s</strong> y al girar baja a{' '}
                          <strong>{TITANUS_DIRECTION_CHANGE_SLOW_SPEED} u/s</strong> por{' '}
                          {Math.round(TITANUS_DIRECTION_CHANGE_SLOW_DURATION_MS / 1000)}s). Posee{' '}
                          <strong>{TITANUS_GREEN_PLASMA_CANNON_COUNT} cañones de plasma verdoso</strong>{' '}
                          (poder {TITANUS_GREEN_PLASMA_POWER}),{' '}
                          <strong>{TITANUS_SOLAR_PLASMA_COUNT} lanzadores de plasma solar</strong> (poder{' '}
                          {TITANUS_SOLAR_PLASMA_POWER}),{' '}
                          <strong>{TITANUS_MINI_LASER_COUNT} láseres cortos</strong> (poder{' '}
                          {TITANUS_MINI_LASER_POWER}) y un{' '}
                          <strong>
                            Cañón Grande superior ({TITANUS_BIG_CANNON_MAX_ENERGY.toLocaleString()} de vida,{' '}
                            {Math.round(TITANUS_BIG_CANNON_TARGET_PRIORITY * 100)}% prioridad)
                          </strong>{' '}
                          que dispara un Super Rayo cada 45s ({TITANUS_SUPER_RAY_CORE_POWER} núcleo /{' '}
                          {TITANUS_SUPER_RAY_EDGE_POWER} borde). Sube <strong>1 nivel</strong> en cada
                          aparición (<strong>+15% vida y poder por nivel</strong> hasta Nivel 10, volviendo
                          luego a Nivel 1).
                        </p>
                      </>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span
                        className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D]`}
                      >
                        {isEn
                          ? `Accuracy ${Math.round(TITANUS_ACCURACY * 100)}% · Evasion ${Math.round(TITANUS_EVASION * 100)}%`
                          : `Puntería ${Math.round(TITANUS_ACCURACY * 100)}% · Evasión ${Math.round(TITANUS_EVASION * 100)}%`}
                      </span>
                      <span
                        className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D]`}
                      >
                        {isEn
                          ? 'If destroyed: Distributes 100% of its Crystal & Block by impact points'
                          : 'Si es destruida: Reparte el 100% de su Cristal y Block según puntos de impacto'}
                      </span>
                      <span
                        className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D]`}
                      >
                        {isEn
                          ? `At ≤10% life: Flees at ${TITANUS_LOW_ENERGY_FLEE_SPEED} u/s & distributes 80% loot (retreats at 20m at ${TITANUS_TIMEOUT_FLEE_SPEED} u/s)`
                          : `Si baja al 10% de vida: Huye a ${TITANUS_LOW_ENERGY_FLEE_SPEED} u/s y reparte el 80% del botín (a los 20m se retira a ${TITANUS_TIMEOUT_FLEE_SPEED} u/s)`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SECCIÓN 6: NAVES "BLESS", "BLESS 2", SALA DE COMERCIO GALÁCTICO Y RANKING */}
          {showSection('bless_exchange') && (
            <section data-testid="encyclopedia-bless-section" className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#C89F72] pb-2">
                <h3 className={textClasses.sectionTitle}>
                  {isEn
                    ? '6. “Bless” & “Bless 2” Ships, Galactic Trading Room & Ranking'
                    : '6. Naves “Bless” y “Bless 2”, Sala de Comercio Galáctico y Ranking'}
                </h3>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#6E421C]">
                  {isEn
                    ? 'Crystal Exchanges, BLOCK Trading & Prizes Every 24 Hours'
                    : 'Intercambios por Cristal, Trading en BLOCK y Premios Cada 24 Horas'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {/* Nave Bless */}
                <div
                  data-testid="encyclopedia-bless-card"
                  className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 md:p-5 shadow-sm flex flex-col lg:flex-row gap-5 items-center"
                >
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                    <Entity25DCanvasPreview
                      renderKind={{ type: 'bless_carrier' }}
                      width={250}
                      height={150}
                      labelBadge={
                        isEn ? 'Bless Ship (+20% Base Size)' : 'Nave Bless (+20% Tamaño Base)'
                      }
                    />
                    <Entity25DCanvasPreview
                      renderKind={{ type: 'bless_courier' }}
                      width={250}
                      height={115}
                      labelBadge={
                        isEn
                          ? 'Delivery with Anti-Attack Shield'
                          : 'Entrega con Escudo Anti-Ataques'
                      }
                    />
                  </div>

                  <div className="flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className={textClasses.cardTitle}>
                        {isEn
                          ? `1. Cycle of the ${BLESS_FLEET_COUNT} Bless Ships and Their ${BLESS_TOTAL_STOPS} Stops`
                          : `1. Ciclo de las ${BLESS_FLEET_COUNT} Naves Bless y Sus ${BLESS_TOTAL_STOPS} Paradas`}
                      </h4>
                      <span className="px-3 py-1 rounded-lg bg-[#E6F4F1] border border-[#4B9B8E] text-[#11423B] font-extrabold text-xs">
                        {isEn
                          ? `Schedule: 1st every ${blessFirstHours}h → 2nd in ${blessSubsequentMinutes}m → 3rd in ${blessSubsequentMinutes}m → 1st in ${blessFirstHours}h`
                          : `Horario: 1ra cada ${blessFirstHours}h → 2da en ${blessSubsequentMinutes}m → 3ra en ${blessSubsequentMinutes}m → 1ra en ${blessFirstHours}h`}
                      </span>
                    </div>

                    {isEn ? (
                      <>
                        <p className={textClasses.body}>
                          <strong>Sequential Spawn Time & {BLESS_TOTAL_STOPS} Stops:</strong> There are{' '}
                          <strong>{BLESS_FLEET_COUNT} Bless ships</strong> (never two at once). The{' '}
                          <strong>first appears every {blessFirstHours} hours</strong>; then the{' '}
                          <strong>second in {blessSubsequentMinutes} minutes</strong> and the{' '}
                          <strong>third in {blessSubsequentMinutes} minutes</strong>. It makes{' '}
                          <strong>{BLESS_TOTAL_STOPS} stops</strong>, waiting{' '}
                          <strong>{Math.round(BLESS_STOP_WAIT_DURATION_MS / 60000)} minute</strong> per stop
                          (alerting bases within &le; {BLESS_INTERACTION_RANGE.toLocaleString()} u) and
                          traveling for{' '}
                          <strong>{Math.round(BLESS_TRAVEL_BETWEEN_STOPS_MS / 60000)} minutes</strong> at{' '}
                          <strong>{BLESS_TRAVEL_SPEED} u/s</strong> between stops before departing at{' '}
                          <strong>{BLESS_DEPART_SPEED} u/s</strong> in{' '}
                          {Math.round(BLESS_DEPART_DURATION_MS / 1000)}s.
                        </p>
                        <p className={textClasses.body}>
                          <strong>Exchange Options (5-Second Roulette):</strong> While stopped within &le;{' '}
                          {BLESS_INTERACTION_RANGE.toLocaleString()} u of your base, click on it to
                          exchange:
                          <br />• <strong>{BLESS_EXCHANGE_CRYSTAL_TIERS[0]} Crystal:</strong> 1 random Level
                          1 Defense (delivered by courier shuttle at {BLESS_COURIER_OUTBOUND_SPEED} u/s
                          returning at {BLESS_COURIER_RETURN_SPEED} u/s).
                          <br />• <strong>{BLESS_EXCHANGE_CRYSTAL_TIERS[1]} Crystal:</strong> 1 random
                          affordable Level 1 warship (<em>Vanguard Interceptor</em> or{' '}
                          <em>Golden Solar Fighter</em>).
                          <br />• <strong>{BLESS_EXCHANGE_CRYSTAL_TIERS[2]} Crystal:</strong> 1 random
                          superior Level 1 warship (<em>Emerald Frigate</em>, <em>Nebula Destroyer</em>, or{' '}
                          <em>Imperial Cruser</em>).
                        </p>
                      </>
                    ) : (
                      <>
                        <p className={textClasses.body}>
                          <strong>Tiempo de Aparición Secuencial y {BLESS_TOTAL_STOPS} Paradas:</strong>{' '}
                          Existen <strong>{BLESS_FLEET_COUNT} naves Bless</strong> (nunca dos al mismo
                          tiempo). La <strong>primera aparece cada {blessFirstHours} horas</strong>; luego
                          la <strong>segunda en {blessSubsequentMinutes} minutos</strong> y la{' '}
                          <strong>tercera en {blessSubsequentMinutes} minutos</strong>. Realiza{' '}
                          <strong>{BLESS_TOTAL_STOPS} paradas</strong> deteniéndose{' '}
                          <strong>{Math.round(BLESS_STOP_WAIT_DURATION_MS / 60000)} minuto</strong> en cada
                          una (alertando a bases a &le; {BLESS_INTERACTION_RANGE.toLocaleString()} u) y
                          viajando durante{' '}
                          <strong>{Math.round(BLESS_TRAVEL_BETWEEN_STOPS_MS / 60000)} minutos</strong> a{' '}
                          <strong>{BLESS_TRAVEL_SPEED} u/s</strong> entre paradas antes de partir a{' '}
                          <strong>{BLESS_DEPART_SPEED} u/s</strong> en{' '}
                          {Math.round(BLESS_DEPART_DURATION_MS / 1000)}s.
                        </p>

                        <p className={textClasses.body}>
                          <strong>Opciones de Intercambio (Ruleta de 5 Segundos):</strong> Cuando está
                          detenida a &le; {BLESS_INTERACTION_RANGE.toLocaleString()} u de tu base, haz clic
                          sobre ella para intercambiar:
                          <br />• <strong>{BLESS_EXCHANGE_CRYSTAL_TIERS[0]} Cristal:</strong> 1 Defensa Nivel
                          1 al azar (llevada a tu base por una navecita a {BLESS_COURIER_OUTBOUND_SPEED} u/s
                          que regresa a {BLESS_COURIER_RETURN_SPEED} u/s).
                          <br />• <strong>{BLESS_EXCHANGE_CRYSTAL_TIERS[1]} Cristal:</strong> 1 de las 2
                          Naves económicas de combate Nivel 1 al azar (<em>Interceptor Vanguardia</em> o{' '}
                          <em>Caza Solar Áureo</em>).
                          <br />• <strong>{BLESS_EXCHANGE_CRYSTAL_TIERS[2]} Cristal:</strong> 1 de las 3
                          Naves superiores Nivel 1 al azar (<em>Fragata Esmeralda</em>,{' '}
                          <em>Destructor Nébula</em> o <em>Cruser Imperial</em>).
                        </p>
                      </>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      <span
                        className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D]`}
                      >
                        {isEn
                          ? 'Over-Capacity: Up to +50 warships & +25 defenses above your base capacity'
                          : 'Sobre-Capacidad: Hasta +50 naves de combate y +25 defensas por encima de la capacidad de tu base'}
                      </span>
                      <span
                        className={`${textClasses.badge} rounded-lg bg-[#F5EBE0] border border-[#C89F72] text-[#3B210D]`}
                      >
                        {isEn
                          ? `Restriction: Max ${BLESS_MAX_EXCHANGES_PER_SEGMENT_PER_APPEARANCE} exchanges per tier (50, 150 & 350) per user on each appearance`
                          : `Restricción: Máximo ${BLESS_MAX_EXCHANGES_PER_SEGMENT_PER_APPEARANCE} intercambios por segmento (50, 150 y 350) por usuario en cada aparición`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sala de Comercio Galáctico y Ranking + Bless 2 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    data-testid="encyclopedia-trade-room-card"
                    className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm space-y-2"
                  >
                    <div className="text-xs font-extrabold uppercase text-[#7A4E24]">
                      {isEn
                        ? 'Galactic Trading in BLOCK · Exchange-Style Order Book'
                        : 'Trading Galáctico en BLOCK · Ordenamiento Tipo Exchange'}
                    </div>
                    <h4 className={textClasses.cardTitle}>
                      {isEn
                        ? '2. Galactic Trading Room (Ships, Defenses & Crystal for BLOCK)'
                        : '2. Sala de Comercio Galáctico (Naves, Defensas y Crystal por BLOCK)'}
                    </h4>
                    {isEn ? (
                      <p className={textClasses.body}>
                        From the <strong>Trading</strong> button in the menu you access the Trading Room
                        with filters by ship type, defense type, or Crystal orders, and a scale control to
                        view orders down to <strong>60% smaller</strong>:
                        <br />• <strong>Exchange-Style Price Priority:</strong> Sell orders are sorted with{' '}
                        <strong>the lowest prices at the top</strong>. The lowest price must always sell
                        first.
                        <br />• <strong>Ships & Defenses:</strong> Displayed with their visual preview and
                        level; hidden from the map while listed (cancel anytime). Respects over-capacity
                        (+50 warships, +25 defenses).
                        <br />• <strong>Crystal Sales:</strong> Minimum listing is{' '}
                        <strong>500 Crystal</strong>; buyers can purchase partial amounts with a{' '}
                        <strong>minimum of 1 BLOCK</strong>.
                        <br />• <strong>Chart & History (40 Transactions):</strong> Includes a price chart
                        and history of up to <strong>40 transactions per segment</strong>.
                      </p>
                    ) : (
                      <p className={textClasses.body}>
                        Desde el botón <strong>Comercio</strong> del menú accedes a la Sala de Comercio con
                        filtros por tipo de nave, tipo de defensa o solo órdenes de Crystal, y control de
                        escala hasta un <strong>60% más pequeñas</strong>:
                        <br />• <strong>Orden de Precios Tipo Exchange:</strong> Las órdenes se ordenan con{' '}
                        <strong>los precios más económicos arriba</strong>. Siempre debe venderse primero el
                        precio más económico disponible.
                        <br />• <strong>Naves y Defensas:</strong> Se muestran con su imagen y nivel;
                        mientras están en venta no están visibles en el mapa (puedes cancelar tu orden
                        cuando quieras). Respeta la sobre-capacidad (+50 naves de combate, +25 defensas).
                        <br />• <strong>Ventas de Crystal:</strong> El mínimo para publicar es de{' '}
                        <strong>500 Crystal</strong>; los compradores pueden adquirir cantidades parciales
                        desde <strong>1 BLOCK</strong>.
                        <br />• <strong>Gráfico e Historial (40 Transacciones):</strong> Incluye gráfico e
                        historial de hasta <strong>40 transacciones por cada caso</strong>.
                      </p>
                    )}
                  </div>

                  <div
                    data-testid="encyclopedia-bless2-ranking-card"
                    className="rounded-2xl bg-[#FFFFFF] border-t-2 border-t-white border-x border-x-[#C89F72] border-b-[5px] border-b-[#8C5B30] p-4 shadow-sm space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row gap-3 items-center justify-center pb-1">
                      <Entity25DCanvasPreview
                        renderKind={{ type: 'bless2_carrier' }}
                        width={220}
                        height={130}
                        labelBadge={
                          isEn ? 'Bless 2 Ship (Green & Red)' : 'Nave Bless 2 (Verde y Rojo)'
                        }
                      />
                      <Entity25DCanvasPreview
                        renderKind={{ type: 'bless2_courier' }}
                        width={220}
                        height={130}
                        labelBadge={
                          isEn ? 'Bless 2 Prize Shuttle (500 u/s)' : 'Navecita Premio Bless 2 (500 u/s)'
                        }
                      />
                    </div>
                    <div className="text-xs font-extrabold uppercase text-[#7A4E24]">
                      {isEn
                        ? 'Zone & Universal Ranking · Bless 2 Event Every 24 Hours'
                        : 'Ranking por Zona y Universal · Evento Bless 2 Cada 24 Horas'}
                    </div>
                    <h4 className={textClasses.cardTitle}>
                      {isEn
                        ? '3. Galactic Ranking (5 Sections · Zone & Universal) & Prize Ship “Bless 2”'
                        : '3. Ranking Galáctico (5 Secciones · Por Zona y Universal) y Nave “Bless 2”'}
                    </h4>
                    {isEn ? (
                      <p className={textClasses.body}>
                        The <strong>Ranking</strong> button lets you view rankings by{' '}
                        <strong>Galactic Zone</strong> or <strong>Universal</strong> across 5 sections:{' '}
                        <strong>Battles</strong> (destroying an enemy base awards{' '}
                        <strong>20 points</strong> solo, or <strong>10, 7, 5, 3, and 1 points</strong> by
                        damage rank), <strong>Block Amount</strong>, <strong>Crystal Amount</strong>,{' '}
                        <strong>Warships Count</strong>, and{' '}
                        <strong>Destroyed Ships & Defenses Count</strong>.
                        <br />• <strong>“Bless 2” Ship (Every 24 Hours):</strong> Spawns every{' '}
                        <strong>24 hours</strong>, snapshots the 4 rewarded sections (
                        <strong>Battles</strong>, <strong>Block Amount</strong>,{' '}
                        <strong>Warships Count</strong>, and{' '}
                        <strong>Destroyed Ships & Defenses Count</strong>), and dispatches shuttles at{' '}
                        <strong>500 u/s</strong> to award in each section:{' '}
                        <strong>
                          1st = 15 BLOCK · 2nd = 12 BLOCK · 3rd = 10 BLOCK · 4th = 7 BLOCK · 5th = 5 BLOCK
                          · 6th = 3 BLOCK · 7th = 1 BLOCK
                        </strong>
                        .
                      </p>
                    ) : (
                      <p className={textClasses.body}>
                        El botón <strong>Ranking</strong> permite consultar la clasificación por{' '}
                        <strong>Zona Galáctica</strong> o <strong>Universal</strong> en 5 secciones:{' '}
                        <strong>Batallas</strong> (destruir una base enemiga otorga{' '}
                        <strong>20 puntos</strong> en solitario, o se reparte por daño en{' '}
                        <strong>10, 7, 5, 3 y 1 puntos</strong>), <strong>Cantidad de Block</strong>,{' '}
                        <strong>Cantidad de Crystal</strong>, <strong>Cantidad de Naves de Batalla</strong>{' '}
                        y <strong>Cantidad de Naves y Defensas Destruidas</strong>.
                        <br />• <strong>Nave &ldquo;Bless 2&rdquo; (Cada 24 Horas):</strong> Aparece cada{' '}
                        <strong>24 horas</strong>, toma la puntuación de las 4 secciones premiadas (
                        <strong>Batallas</strong>, <strong>Cantidad de Block</strong>,{' '}
                        <strong>Cantidad de Naves de Batalla</strong> y{' '}
                        <strong>Cantidad de Naves y Defensas Destruidas</strong>) y envía navecitas a{' '}
                        <strong>500 u/s</strong> para repartir en cada sección:{' '}
                        <strong>
                          1.º = 15 BLOCK · 2.º = 12 BLOCK · 3.º = 10 BLOCK · 4.º = 7 BLOCK · 5.º = 5 BLOCK ·
                          6.º = 3 BLOCK · 7.º = 1 BLOCK
                        </strong>
                        .
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
