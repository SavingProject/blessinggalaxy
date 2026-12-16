import React, { useEffect, useRef } from 'react';
import {
  areOwnersAllied,
  areOwnersAtWar,
  ATOMIC_PLASMA_MAX_DOME_RADIUS,
  BLESS2_SHIP_VISUAL_RADIUS,
  BLESS_SHIP_VISUAL_RADIUS,
  clampCameraZoom,
  DEFAULT_GRAPHICS_QUALITY,
  DEFENSE_CATALOG,
  DefenseTypeId,
  ensureValidBaseCrystalNodePosition,
  GALACTIC_JUMP_APPEAR_EFFECT_DURATION_MS,
  GALACTIC_JUMP_DURATION_MS,
  GALACTIC_JUMP_MAX_SHIPS,
  GALACTIC_JUMP_VANISH_EFFECT_DURATION_MS,
  GALAXY_HEIGHT,
  GALAXY_WIDTH,
  getBaseCapacities,
  getCrystalBridgeMidpoint,
  getDefenseSpacingRadius,
  getDistanceBetweenPoints,
  getEffectiveViewportRenderZoom,
  getGraphicsQualityProfile,
  getTitanusSuperRaySpeedAtElapsedMs,
  getZoneBounds,
  GraphicsQualityLevel,
  isAwayModeDomeActive,
  isFullMapWarAllySignalVisible,
  isShipInGalacticJumpTransit,
  MAX_PATROL_DISTANCE,
  MAX_ZOOM,
  MIN_FREE_DEFENSE_RADIUS,
  MIN_ZOOM,
  normalizeAdminRenderFps,
  normalizeZoneId,
  resolveNonOverlappingDefensePolar,
  SHIP_CATALOG,
  SUPER_WEAPON_CATALOG,
  SUPER_WEAPON_EMERGENCE_MS,
  SUPER_WEAPON_VANISH_FLASH_MS,
  SUPER_WEAPON_VISUAL_SIZE,
  TITANUS_VISUAL_RADIUS,
  ShipMovementStateBufferEntry,
  createShipMovementBufferEntry,
  ingestServerShipStateIntoBuffer,
  stepBufferedShipKinematics,
  computeOptimizedSpaceBackgroundMetrics,
  normalizeSpaceBgWeightReductionPercent,
  ActiveVisualShotPoolEntry,
  syncActiveVisualShotPool,
  computeDistanceScaledShotVisualMetrics,
  computeHttpsNginxRuntimeTuning,
  pruneStaleMapEntriesByActiveIds,
  pruneExpiredTimestampMap,
  findPlayerActiveWarModeBattleRoom,
  getEffectivePlayerMaxZoom,
  getEffectivePlayerMinZoom,
  WAR_MODE_LUMINOUS_POWER_DURATION_MS,
  type WarModeBattleRoom,
} from '../game/rules';
import {
  ActiveBaseSuperWeaponInstance,
  CombatEventFX,
  GalaxyWorldState,
  ShipInstance,
  StarBaseInstance,
} from '../game/galaxyWorld';
import { soundEngine } from '../game/sound';
import {
  draw25DAsteroid,
  draw25DAtomicPlasmaGlobalEffects,
  draw25DBaseActiveSuperWeapon,
  draw25DBless2RewardCourier,
  draw25DBlessDefenseCourier,
  draw25DCombatFX,
  drawDistanceScaledCombatFX,
  draw25DCrystalNanobotBridge,
  draw25DCrystalSettlement,
  draw25DShip,
  draw25DStarBase,
  draw25DTitanusPowerSphere,
  draw25DTitanusSuperRay,
  setGlobalRender2DMode,
  WEAPON_SHOT_FLIGHT_DURATION_MS,
  WEAPON_SHOT_IMPACT_DURATION_MS,
} from './render25DModels';
import { drawCountryFlagOnCanvas } from '../game/flags';
import { getSharedWebsocket3Coordinator } from '../game/websocket3Workers';

export interface CameraRig {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  zoom: number;
  targetZoom: number;
  trauma: number;
  hitstopSec: number;
}

export type TacticalCommandMode = 'attack_move' | 'patrol' | 'galactic_jump' | null;

export type DefensePlacementMode =
  | { mode: 'buy'; typeId: DefenseTypeId }
  | { mode: 'relocate'; defenseId: string; typeId: DefenseTypeId }
  | null;

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const MAX_PARTICLES_POOL = 340;

interface GalaxyCanvasProps {
  worldRef: React.MutableRefObject<GalaxyWorldState | null>;
  cameraRef: React.MutableRefObject<CameraRig>;
  currentPlayerId: string | null;
  gameState: 'title' | 'playing' | 'paused' | 'gameover';
  selectedBaseId: string | null;
  selectedShipIds: string[];
  commandMode: TacticalCommandMode;
  defensePlacementMode: DefensePlacementMode;
  flagPlacementMode?: string | null;
  atomicPlasmaAimingMode?: boolean;
  selectedDefenseId: string | null;
  graphicsQuality?: GraphicsQualityLevel;
  lang?: 'es' | 'en';
  onSelectBase: (base: StarBaseInstance | null) => void;
  onSelectShips: (ships: ShipInstance[], mode?: 'single' | 'box' | 'same_type') => void;
  onSelectDefense: (defenseId: string | null, typeId?: DefenseTypeId) => void;
  onSelectAtomicPlasmaCannon?: () => void;
  onAtomicPlasmaTargetSelected?: (worldX: number, worldY: number) => void;
  onCommandPointSelected: (worldX: number, worldY: number, targetBase: StarBaseInstance | null) => void;
  onDefensePointSelected: (angleRad: number, distance: number) => void;
  onFlagPointSelected?: (offsetX: number, offsetY: number) => void;
  onRightClickOrder: (worldX: number, worldY: number, targetBase: StarBaseInstance | null) => void;
  onZoomChange: (newZoom: number) => void;
  onClickBlessShip?: (ship: ShipInstance) => void;
  shipMovementBufferRef?: React.MutableRefObject<Map<string, ShipMovementStateBufferEntry>>;
  onFrameDiagnostics?: (diag: {
    realFps: number;
    frameExecutionTimeMs: number;
    activeShipsCount: number;
    movingShipsCount: number;
    movementProcessingTimeMs: number;
    renderingTimeMs: number;
  }) => void;
}

export const GalaxyCanvas: React.FC<GalaxyCanvasProps> = ({
  worldRef,
  cameraRef,
  currentPlayerId,
  gameState,
  selectedBaseId,
  selectedShipIds,
  commandMode,
  defensePlacementMode,
  flagPlacementMode = null,
  atomicPlasmaAimingMode = false,
  selectedDefenseId,
  graphicsQuality = DEFAULT_GRAPHICS_QUALITY,
  lang = 'es',
  onSelectBase,
  onSelectShips,
  onSelectDefense,
  onSelectAtomicPlasmaCannon,
  onAtomicPlasmaTargetSelected,
  onCommandPointSelected,
  onDefensePointSelected,
  onFlagPointSelected,
  onRightClickOrder,
  onZoomChange,
  onClickBlessShip,
  shipMovementBufferRef,
  onFrameDiagnostics,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const internalMovementBufferRef = useRef<Map<string, ShipMovementStateBufferEntry>>(new Map());
  const activeMovementBufferRef = shipMovementBufferRef || internalMovementBufferRef;
  const propsRef = useRef({
    currentPlayerId,
    gameState,
    selectedBaseId,
    selectedShipIds,
    commandMode,
    defensePlacementMode,
    flagPlacementMode,
    atomicPlasmaAimingMode,
    selectedDefenseId,
    graphicsQuality,
    lang,
    onSelectBase,
    onSelectShips,
    onSelectDefense,
    onSelectAtomicPlasmaCannon,
    onAtomicPlasmaTargetSelected,
    onCommandPointSelected,
    onDefensePointSelected,
    onFlagPointSelected,
    onRightClickOrder,
    onZoomChange,
    onClickBlessShip,
    onFrameDiagnostics,
  });
  useEffect(() => {
    propsRef.current = {
      currentPlayerId,
      gameState,
      selectedBaseId,
      selectedShipIds,
      commandMode,
      defensePlacementMode,
      flagPlacementMode,
      atomicPlasmaAimingMode,
      selectedDefenseId,
      graphicsQuality,
      lang,
      onSelectBase,
      onSelectShips,
      onSelectDefense,
      onSelectAtomicPlasmaCannon,
      onAtomicPlasmaTargetSelected,
      onCommandPointSelected,
      onDefensePointSelected,
      onFlagPointSelected,
      onRightClickOrder,
      onZoomChange,
      onClickBlessShip,
      onFrameDiagnostics,
    };
  }, [
    currentPlayerId,
    gameState,
    selectedBaseId,
    selectedShipIds,
    commandMode,
    defensePlacementMode,
    flagPlacementMode,
    atomicPlasmaAimingMode,
    selectedDefenseId,
    graphicsQuality,
    lang,
    onSelectBase,
    onSelectShips,
    onSelectDefense,
    onSelectAtomicPlasmaCannon,
    onAtomicPlasmaTargetSelected,
    onCommandPointSelected,
    onDefensePointSelected,
    onFlagPointSelected,
    onRightClickOrder,
    onZoomChange,
    onClickBlessShip,
    onFrameDiagnostics,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let activeGfxProfile = getGraphicsQualityProfile(
      propsRef.current.graphicsQuality,
      typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
    );
    let dpr = activeGfxProfile.dpr;

    const bgCanvas = document.createElement('canvas');
    const bgCtx = bgCanvas.getContext('2d', { alpha: false });
    let currentBgOptEnabled = Boolean(worldRef.current?.graphicOptimizationEnabled);
    let currentBgOptPercent = normalizeSpaceBgWeightReductionPercent(
      worldRef.current?.spaceBgWeightReductionPercent
    );
    let currentBgMetrics = computeOptimizedSpaceBackgroundMetrics({
      width,
      height,
      enabled: currentBgOptEnabled,
      weightReductionPercent: currentBgOptPercent,
    });

    const rebuildSpaceBackgroundCanvas = (optEnabled: boolean, optPercent: number) => {
      currentBgOptEnabled = optEnabled;
      currentBgOptPercent = optPercent;
      currentBgMetrics = computeOptimizedSpaceBackgroundMetrics({
        width,
        height,
        enabled: optEnabled,
        weightReductionPercent: optPercent,
      });
      const bw = currentBgMetrics.targetWidth;
      const bh = currentBgMetrics.targetHeight;
      bgCanvas.width = bw;
      bgCanvas.height = bh;
      if (bgCtx) {
        const bgGrad = bgCtx.createRadialGradient(
          bw * 0.42,
          bh * 0.38,
          Math.max(10, 50 * currentBgMetrics.linearScale),
          bw * 0.5,
          bh * 0.5,
          Math.max(bw, bh) * 0.92
        );
        bgGrad.addColorStop(0, '#172347');
        bgGrad.addColorStop(0.45, '#0d152e');
        bgGrad.addColorStop(1, '#040711');
        bgCtx.fillStyle = bgGrad;
        bgCtx.fillRect(0, 0, bw, bh);

        if (currentBgMetrics.nebulaLayerCount >= 2) {
          const neb1 = bgCtx.createRadialGradient(
            bw * 0.32,
            bh * 0.38,
            Math.max(6, 20 * currentBgMetrics.linearScale),
            bw * 0.32,
            bh * 0.38,
            Math.max(80, 520 * currentBgMetrics.linearScale)
          );
          neb1.addColorStop(0, 'rgba(56, 189, 248, 0.17)');
          neb1.addColorStop(0.5, 'rgba(99, 102, 241, 0.08)');
          neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
          bgCtx.fillStyle = neb1;
          bgCtx.fillRect(0, 0, bw, bh);
        }

        if (currentBgMetrics.nebulaLayerCount >= 3) {
          const neb2 = bgCtx.createRadialGradient(
            bw * 0.72,
            bh * 0.65,
            Math.max(6, 20 * currentBgMetrics.linearScale),
            bw * 0.72,
            bh * 0.65,
            Math.max(70, 460 * currentBgMetrics.linearScale)
          );
          neb2.addColorStop(0, 'rgba(168, 85, 247, 0.15)');
          neb2.addColorStop(0.55, 'rgba(236, 72, 153, 0.06)');
          neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
          bgCtx.fillStyle = neb2;
          bgCtx.fillRect(0, 0, bw, bh);
        }
      }
    };

    const updateSize = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, rect.width || window.innerWidth);
      height = Math.max(300, rect.height || window.innerHeight);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));

      rebuildSpaceBackgroundCanvas(
        Boolean(worldRef.current?.graphicOptimizationEnabled),
        normalizeSpaceBgWeightReductionPercent(worldRef.current?.spaceBgWeightReductionPercent)
      );
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(canvas);
    window.addEventListener('resize', updateSize);
    window.visualViewport?.addEventListener('resize', updateSize);

    // Pre-allocated Zero-GC Particle Pool (scales dynamically with user Graphics Quality)
    const particles: PooledParticle[] = Array.from({ length: MAX_PARTICLES_POOL }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 3,
      color: '#38bdf8',
    }));
    let particleCursor = 0;

    const spawnParticles = (
      x: number,
      y: number,
      count: number,
      color: string,
      speedScale = 90,
      sizeScale = 3.5
    ) => {
      const poolLimit = Math.min(MAX_PARTICLES_POOL, Math.max(40, activeGfxProfile.maxParticles));
      const scaledCount = Math.max(1, Math.round(count * activeGfxProfile.particleScale));
      for (let i = 0; i < scaledCount; i++) {
        particleCursor = particleCursor % poolLimit;
        const p = particles[particleCursor];
        particleCursor = (particleCursor + 1) % poolLimit;
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.25 + Math.random() * 0.85) * speedScale;
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd;
        p.maxLife = 0.25 + Math.random() * 0.45;
        p.life = p.maxLife;
        p.size = sizeScale * (0.6 + Math.random() * 0.7);
        p.color = color;
      }
    };

    // Tracking periódico de sonido resonante de cúpula expansiva de Atomic Plasma por base
    const lastAtomicDomePulseAtByBaseId = new Map<string, number>();

    // Multi-plane parallax stars (reduced 5% for improved fluidity)
    const stars = Array.from({ length: 323 }, (_, i) => ({
      x: (i * 7919) % GALAXY_WIDTH,
      y: (i * 6271) % GALAXY_HEIGHT,
      size: i % 5 === 0 ? 2.4 : i % 2 === 0 ? 1.5 : 1.0,
      depth: 0.12 + (i % 5) * 0.14,
      hue: i % 4 === 0 ? '#7dd3fc' : i % 3 === 0 ? '#e9d5ff' : '#f8fafc',
    }));

    // Deterministic 2.5D rocky asteroid fields (reduced 5% for improved fluidity)
    const asteroids = Array.from({ length: 175 }, (_, i) => {
      if (i < 14) {
        const a = (i * Math.PI * 2) / 14 + 0.3;
        const dist = 420 + (i % 4) * 140;
        return {
          x: GALAXY_WIDTH / 2 + Math.cos(a) * dist,
          y: GALAXY_HEIGHT / 2 + Math.sin(a) * dist,
          radius: 16 + (i % 4) * 8,
          rot: (i * 0.9) % (Math.PI * 2),
          rotSpeed: (i % 2 === 0 ? 1 : -1) * 0.06,
          seed: i,
        };
      }
      return {
        x: 1200 + ((i * 4993) % (GALAXY_WIDTH - 2400)),
        y: 1200 + ((i * 6829) % (GALAXY_HEIGHT - 2400)),
        radius: 18 + (i % 5) * 9,
        rot: (i * 0.7) % (Math.PI * 2),
        rotSpeed: (i % 2 === 0 ? 1 : -1) * 0.07,
        seed: i,
      };
    });

    const seenFxIds = new Set<string>();
    const fxImpactSpawnedIds = new Set<string>();
    const fxClientStartMap = new Map<string, number>();
    const rafagasActiveFxPool = new Map<string, ActiveVisualShotPoolEntry<CombatEventFX>>();
    const rafagasSeenFxTimestamps = new Map<string, number>();
    const baseLastImpactClientMs = new Map<string, number>();
    const visualShipState = activeMovementBufferRef.current;
    let lastRenderedChannelId = '';
    const shipThrusterAudioState = new Map<
      string,
      { prevSpeed: number; lastTurbineAt: number }
    >();
    let diagFramesInWindow = 0;
    let diagFpsWindowStartMs = performance.now();
    let diagRealFpsEwma = 60;
    let diagFrameExecEwmaMs = 1.4;
    let diagMovementEwmaMs = 0.25;
    let diagRenderEwmaMs = 1.15;
    let diagLastEmitAtMs = 0;
    let lastHttpsClientMemCleanupMs = 0;
    const visualSuperRayState = new Map<
      string,
      { x: number; y: number; spawnedClientMs: number; firstBaseImpactClientMs: number | null }
    >();
    const superWeaponClientAnimState = new Map<
      string,
      {
        sw: ActiveBaseSuperWeaponInstance;
        clientStartMs: number;
        lastParticleBurstMs: number;
        dissipatingStartedMs: number | null;
        dissipationBurstDone: boolean;
      }
    >();
    const crystalBridgeClientAnimState = new Map<
      string,
      {
        wasDestroyed: boolean;
        serverRebuiltAt: number;
        clientRebuildStartMs: number | null;
        lastParticleBurstMs: number;
      }
    >();
    const galacticJumpClientAnimState = new Map<
      string,
      {
        serverJumpStartedAt: number;
        clientJumpStartMs: number;
        fromX: number;
        fromY: number;
        toX: number;
        toY: number;
        shipColor: string;
        shipRadius: number;
        vanishBurstDone: boolean;
        appearBurstDone: boolean;
      }
    >();
    const keysHeld = new Set<string>();
    let isDragging = false;
    let dragMode: 'box' | 'pan' = 'box';
    let dragStartX = 0;
    let dragStartY = 0;
    let dragCurrentX = 0;
    let dragCurrentY = 0;
    let dragMoved = false;
    let lastShipClickAt = 0;
    let lastClickedShipId: string | null = null;
    let mouseScreenX = width / 2;
    let mouseScreenY = height / 2;
    let hasMouseInCanvas = false;

    const screenToWorld = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const cam = cameraRef.current;
      const renderZoom = getEffectiveViewportRenderZoom(cam.zoom, width, height);
      return {
        x: cam.x + (sx - width / 2) / renderZoom,
        y: cam.y + (sy - height / 2) / renderZoom,
      };
    };

    const findShipAtWorldPt = (worldX: number, worldY: number): ShipInstance | null => {
      const world = worldRef.current;
      if (!world) return null;
      const myBattleRoom = findPlayerActiveWarModeBattleRoom(
        propsRef.current.currentPlayerId,
        world.activeBattleRooms
      );
      const roomPlayerIds = myBattleRoom
        ? new Set(
            myBattleRoom.participants.filter((p) => !p.withdrawn).map((p) => p.playerId)
          )
        : null;
      const renderZoom = getEffectiveViewportRenderZoom(cameraRef.current.zoom, width, height);
      const defaultHitRadiusShip = Math.max(36, 36 / renderZoom);
      let clickedShip: ShipInstance | null = null;
      let minShipDist = Infinity;
      for (const s of world.ships) {
        if (s.energy <= 0) continue;
        if (roomPlayerIds && (!s.ownerId || !roomPlayerIds.has(s.ownerId))) continue;
        const vis = visualShipState.get(s.id);
        const sx = vis ? vis.x : s.x;
        const sy = vis ? vis.y : s.y;
        const d = Math.min(
          Math.hypot(sx - worldX, sy - worldY),
          Math.hypot(s.x - worldX, s.y - worldY)
        );
        const shipMaxHit = s.isTitanus
          ? Math.max(TITANUS_VISUAL_RADIUS, defaultHitRadiusShip)
          : s.isBlessCarrier
          ? Math.max(BLESS_SHIP_VISUAL_RADIUS, defaultHitRadiusShip)
          : s.isBless2Carrier
          ? Math.max(BLESS2_SHIP_VISUAL_RADIUS, defaultHitRadiusShip)
          : defaultHitRadiusShip;
        if (d <= shipMaxHit && d < minShipDist) {
          minShipDist = d;
          clickedShip = s;
        }
      }
      return clickedShip;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      keysHeld.add(e.code);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysHeld.delete(e.code);
    };

    const handleBlur = () => {
      keysHeld.clear();
      isDragging = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseScreenX = e.clientX - rect.left;
      mouseScreenY = e.clientY - rect.top;
      hasMouseInCanvas = true;
      if (e.button === 0 || e.button === 1) {
        isDragging = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragCurrentX = e.clientX;
        dragCurrentY = e.clientY;
        dragMode = e.button === 1 || e.altKey || keysHeld.has('Space') ? 'pan' : 'box';
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseScreenX = e.clientX - rect.left;
      mouseScreenY = e.clientY - rect.top;
      hasMouseInCanvas = true;

      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      // When an active tactical command or defense placement is armed, only enter drag if panning or dragging a large box (> 28px)
      const isTargetingModeActive =
        propsRef.current.commandMode !== null ||
        propsRef.current.defensePlacementMode !== null ||
        Boolean(propsRef.current.atomicPlasmaAimingMode);
      const dragThreshold = isTargetingModeActive && dragMode === 'box' ? 32 : 8;
      if (Math.hypot(dx, dy) > dragThreshold) {
        dragMoved = true;
      }
      if (dragMoved) {
        if (dragMode === 'pan') {
          const cam = cameraRef.current;
          const stepX = e.clientX - dragCurrentX;
          const stepY = e.clientY - dragCurrentY;
          const w = worldRef.current;
          const myId = propsRef.current.currentPlayerId;
          const myBattleRoom = findPlayerActiveWarModeBattleRoom(myId, w?.activeBattleRooms);
          const zb = getZoneBounds(
            normalizeZoneId(w?.activeZoneId ?? (myId && w?.players ? w.players[myId]?.zoneId : undefined), 1)
          );
          const minBoundX = myBattleRoom ? myBattleRoom.arenaBounds.minX : zb.minX;
          const maxBoundX = myBattleRoom ? myBattleRoom.arenaBounds.maxX : zb.maxX;
          const minBoundY = myBattleRoom ? myBattleRoom.arenaBounds.minY : zb.minY;
          const maxBoundY = myBattleRoom ? myBattleRoom.arenaBounds.maxY : zb.maxY;
          const renderZoom = getEffectiveViewportRenderZoom(cam.zoom, width, height);
          cam.targetX = Math.max(minBoundX, Math.min(maxBoundX, cam.targetX - stepX / renderZoom));
          cam.targetY = Math.max(minBoundY, Math.min(maxBoundY, cam.targetY - stepY / renderZoom));
        }
        dragCurrentX = e.clientX;
        dragCurrentY = e.clientY;
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if ((e.button === 0 || e.button === 1) && isDragging) {
        isDragging = false;
        if (propsRef.current.gameState !== 'playing') return;
        const world = worldRef.current;
        if (!world) return;
        const myId = propsRef.current.currentPlayerId;
        const curCommandMode = propsRef.current.commandMode;
        const curDefMode = propsRef.current.defensePlacementMode;
        const curFlagMode = propsRef.current.flagPlacementMode;
        const curAtomicAimMode = Boolean(propsRef.current.atomicPlasmaAimingMode);
        const myBase =
          myId !== null ? world.bases.find((b) => b.ownerId === myId) || null : null;

        // Priority -1: Atomic Plasma Red Crosshair Targeting Mode -> left-click anywhere on the map fires Atomic Plasma!
        if (
          e.button === 0 &&
          dragMode !== 'pan' &&
          curAtomicAimMode &&
          propsRef.current.onAtomicPlasmaTargetSelected
        ) {
          const worldPt = screenToWorld(e.clientX, e.clientY);
          spawnParticles(worldPt.x, worldPt.y, 26, '#ef4444', 140, 4.2);
          spawnParticles(worldPt.x, worldPt.y, 18, '#38bdf8', 110, 3.6);
          propsRef.current.onAtomicPlasmaTargetSelected(worldPt.x, worldPt.y);
          return;
        }

        // Priority 0: Active Flag Placement on Star Base
        if (
          e.button === 0 &&
          dragMode !== 'pan' &&
          curFlagMode &&
          myBase &&
          !myBase.isDestroyed &&
          propsRef.current.onFlagPointSelected
        ) {
          const worldPt = screenToWorld(e.clientX, e.clientY);
          const rawOx = worldPt.x - myBase.x;
          const rawOy = worldPt.y - myBase.y;
          const dist = Math.hypot(rawOx, rawOy);
          const maxBaseRadius = 152;
          const scale = dist > maxBaseRadius ? maxBaseRadius / dist : 1;
          const clampedOx = Math.round(rawOx * scale);
          const clampedOy = Math.round(rawOy * scale);
          spawnParticles(myBase.x + clampedOx, myBase.y + clampedOy, 14, '#38bdf8', 75, 3.2);
          propsRef.current.onFlagPointSelected(clampedOx, clampedOy);
          return;
        }

        // Priority A: Active Tactical Ship Command Mode (Atacar [F], Vigilar [V] or Salto Galáctico [Salto G]) executes on any left-click (unless panning)
        if (
          e.button === 0 &&
          dragMode !== 'pan' &&
          (curCommandMode === 'attack_move' ||
            curCommandMode === 'patrol' ||
            curCommandMode === 'galactic_jump')
        ) {
          const worldPt = screenToWorld(e.clientX, e.clientY);
          const hitRadiusBase = Math.max(216, 70 / cameraRef.current.zoom);
          const hitRadiusBridge = Math.max(78, 36 / cameraRef.current.zoom);
          let targetBase: StarBaseInstance | null = null;
          let targetX = worldPt.x;
          let targetY = worldPt.y;
          if (curCommandMode !== 'galactic_jump') {
            for (const b of world.bases) {
              if (b.ownerId && !b.isDestroyed && b.crystalBridge && !b.crystalBridge.isDestroyed) {
                const bridgeMid = getCrystalBridgeMidpoint(b.x, b.y, b.crystalNode.x, b.crystalNode.y);
                if (Math.hypot(bridgeMid.midX - worldPt.x, bridgeMid.midY - worldPt.y) <= hitRadiusBridge) {
                  targetBase = b;
                  targetX = bridgeMid.midX;
                  targetY = bridgeMid.midY;
                  break;
                }
              }
              if (Math.hypot(b.x - worldPt.x, b.y - worldPt.y) <= hitRadiusBase) {
                targetBase = b;
                break;
              }
            }
          }
          spawnParticles(
            targetX,
            targetY,
            curCommandMode === 'galactic_jump' ? 28 : 16,
            curCommandMode === 'attack_move'
              ? '#ef4444'
              : curCommandMode === 'galactic_jump'
              ? '#38bdf8'
              : '#10b981',
            curCommandMode === 'galactic_jump' ? 135 : 90,
            curCommandMode === 'galactic_jump' ? 4.2 : 3.4
          );
          if (curCommandMode === 'galactic_jump') {
            spawnParticles(targetX, targetY, 18, '#e879f9', 110, 3.6);
          }
          propsRef.current.onCommandPointSelected(targetX, targetY, targetBase);
          return;
        }

        // Priority B: Active Defense Placement / Relocation Mode executes on a single click anywhere in/near the base range!
        if (
          e.button === 0 &&
          dragMode !== 'pan' &&
          curDefMode &&
          myBase &&
          !myBase.isDestroyed
        ) {
          const worldPt = screenToWorld(e.clientX, e.clientY);
          const dx = worldPt.x - myBase.x;
          const dy = worldPt.y - myBase.y;
          const distFromCenter = Math.hypot(dx, dy);
          const caps = getBaseCapacities(myBase.level);
          const angleRad = Math.atan2(dy, dx);
          const clampedDist = Math.max(
            MIN_FREE_DEFENSE_RADIUS,
            Math.min(caps.maxDefenseRadius, Math.round(distFromCenter))
          );
          const placeX = myBase.x + Math.cos(angleRad) * clampedDist;
          const placeY = myBase.y + Math.sin(angleRad) * clampedDist;
          spawnParticles(placeX, placeY, 14, '#22c55e', 75, 3.2);
          propsRef.current.onDefensePointSelected(angleRad, clampedDist);
          return;
        }

        if (dragMoved && dragMode === 'box') {
          // Box / Marquee selection of player ships inside dragged rectangle
          const p0 = screenToWorld(dragStartX, dragStartY);
          const p1 = screenToWorld(dragCurrentX, dragCurrentY);
          const minX = Math.min(p0.x, p1.x) - 18;
          const maxX = Math.max(p0.x, p1.x) + 18;
          const minY = Math.min(p0.y, p1.y) - 18;
          const maxY = Math.max(p0.y, p1.y) + 18;

          const ownedInBox = world.ships.filter(
            (s) => {
              if (s.energy <= 0 || s.ownerId !== myId) return false;
              const vis = visualShipState.get(s.id);
              const sx = vis ? vis.x : s.x;
              const sy = vis ? vis.y : s.y;
              return sx >= minX && sx <= maxX && sy >= minY && sy <= maxY;
            }
          );
          const warshipsInBox = ownedInBox.filter((s) => !SHIP_CATALOG[s.typeId].isHarvester);
          const finalSelection = warshipsInBox.length > 0 ? warshipsInBox : ownedInBox;
          if (finalSelection.length > 0) {
            propsRef.current.onSelectShips(finalSelection, 'box');
          }
          return;
        }

        if (!dragMoved && e.button === 0) {
          const worldPt = screenToWorld(e.clientX, e.clientY);

          // 0. Check if the player clicked directly on their deployed Atomic Plasma cannon to select it and open the red crosshair
          if (
            myBase &&
            !myBase.isDestroyed &&
            myBase.activeSuperWeapon?.typeId === 'atomic_plasma' &&
            (!myBase.activeSuperWeapon.atomicPlasmaState ||
              myBase.activeSuperWeapon.atomicPlasmaState === 'ready_to_aim') &&
            propsRef.current.onSelectAtomicPlasmaCannon
          ) {
            const sw = myBase.activeSuperWeapon;
            const swX = myBase.x + Math.cos(sw.mountAngleRad) * 152;
            const swY = myBase.y + Math.sin(sw.mountAngleRad) * 152;
            const cannonHitRadius = Math.max(82, 54 / cameraRef.current.zoom);
            if (Math.hypot(worldPt.x - swX, worldPt.y - swY) <= cannonHitRadius) {
              propsRef.current.onSelectAtomicPlasmaCannon();
              return;
            }
          }

          // 1. Check if the player clicked directly on one of their own base's defense turrets to select it for 1-click relocation
          if (myBase && !myBase.isDestroyed && cameraRef.current.zoom >= 0.3) {
            const defHitRadius = Math.max(30, 22 / cameraRef.current.zoom);
            let clickedDefId: string | null = null;
            let clickedDefType: DefenseTypeId | undefined;
            let minDefDist = defHitRadius;
            for (const def of myBase.defenses) {
              const dDist = Math.max(
                MIN_FREE_DEFENSE_RADIUS,
                def.distance || (def.placement === 'attached' ? 88 : 138)
              );
              const defX = myBase.x + Math.cos(def.angleRad) * dDist;
              const defY = myBase.y + Math.sin(def.angleRad) * dDist;
              const d = Math.hypot(worldPt.x - defX, worldPt.y - defY);
              if (d <= minDefDist) {
                minDefDist = d;
                clickedDefId = def.id;
                clickedDefType = def.typeId;
              }
            }

            if (clickedDefId && clickedDefType) {
              propsRef.current.onSelectDefense(clickedDefId, clickedDefType);
              return;
            }
          }

          // 2 & 3. Check Star Base hit and Ship hit
          const myBattleRoomForHit = findPlayerActiveWarModeBattleRoom(
            myId,
            world.activeBattleRooms
          );
          const hitRoomPlayerIds = myBattleRoomForHit
            ? new Set(
                myBattleRoomForHit.participants
                  .filter((p) => !p.withdrawn)
                  .map((p) => p.playerId)
              )
            : null;
          const renderZoomForBaseHit = getEffectiveViewportRenderZoom(
            cameraRef.current.zoom,
            width,
            height
          );
          const hitRadiusBase = Math.max(216, 18 / renderZoomForBaseHit);
          let clickedBase: StarBaseInstance | null = null;
          let minBaseDist = hitRadiusBase;
          for (const b of world.bases) {
            if (hitRoomPlayerIds && (!b.ownerId || !hitRoomPlayerIds.has(b.ownerId))) {
              continue;
            }
            const d = Math.hypot(b.x - worldPt.x, b.y - worldPt.y);
            if (d <= minBaseDist) {
              minBaseDist = d;
              clickedBase = b;
            }
          }

          // At zoomed-out macro view (e.g. 0.14x in War Mode), prioritize clicking a Star Base over tiny orbiting ships at the base center
          if (clickedBase && cameraRef.current.zoom < 0.3) {
            propsRef.current.onSelectBase(clickedBase);
            return;
          }

          // Check ship hit (supports single selection, double-click same-type selection, and clicking Bless Carrier)
          const clickedShip = findShipAtWorldPt(worldPt.x, worldPt.y);
          if (clickedShip) {
            if (clickedShip.isBlessCarrier) {
              propsRef.current.onClickBlessShip?.(clickedShip);
              return;
            }
            propsRef.current.onSelectBase(null);
            const now = performance.now();
            if (
              clickedShip.ownerId === myId &&
              now - lastShipClickAt <= 380 &&
              lastClickedShipId !== null
            ) {
              // Double-click on an owned ship: select all owned ships of this exact same type!
              const sameTypeShips = world.ships.filter(
                (s) =>
                  s.energy > 0 &&
                  s.ownerId === myId &&
                  s.typeId === clickedShip.typeId
              );
              lastShipClickAt = 0;
              lastClickedShipId = null;
              propsRef.current.onSelectShips(sameTypeShips, 'same_type');
              return;
            }
            lastShipClickAt = now;
            lastClickedShipId = clickedShip.id;
            propsRef.current.onSelectShips([clickedShip], 'single');
            return;
          }

          if (clickedBase) {
            propsRef.current.onSelectBase(clickedBase);
            return;
          }

          // 4. Clicked on empty space: clear base selection, ship selection, and defense selection
          propsRef.current.onSelectBase(null);
          propsRef.current.onSelectDefense(null);
          propsRef.current.onSelectShips([], 'single');
        }
      }
    };

    const handleDoubleClick = (e: MouseEvent) => {
      if (propsRef.current.gameState !== 'playing') return;
      const world = worldRef.current;
      const myId = propsRef.current.currentPlayerId;
      if (!world || !myId) return;
      const worldPt = screenToWorld(e.clientX, e.clientY);
      const clickedShip = findShipAtWorldPt(worldPt.x, worldPt.y);
      if (clickedShip && clickedShip.ownerId === myId) {
        const sameTypeShips = world.ships.filter(
          (s) =>
            s.energy > 0 &&
            s.ownerId === myId &&
            s.typeId === clickedShip.typeId
        );
        propsRef.current.onSelectShips(sameTypeShips, 'same_type');
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      if (propsRef.current.gameState !== 'playing') return;
      const worldPt = screenToWorld(e.clientX, e.clientY);
      const world = worldRef.current;
      if (!world) return;
      const myId = propsRef.current.currentPlayerId;
      const curCommandMode = propsRef.current.commandMode;
      const curDefMode = propsRef.current.defensePlacementMode;
      const myBase =
        myId !== null ? world.bases.find((b) => b.ownerId === myId) || null : null;

      const hitRadiusBase = Math.max(216, 70 / cameraRef.current.zoom);
      const hitRadiusBridge = Math.max(78, 36 / cameraRef.current.zoom);
      let targetBase: StarBaseInstance | null = null;
      let orderX = worldPt.x;
      let orderY = worldPt.y;
      for (const b of world.bases) {
        if (b.ownerId && !b.isDestroyed && b.crystalBridge && !b.crystalBridge.isDestroyed) {
          const bridgeMid = getCrystalBridgeMidpoint(b.x, b.y, b.crystalNode.x, b.crystalNode.y);
          if (Math.hypot(bridgeMid.midX - worldPt.x, bridgeMid.midY - worldPt.y) <= hitRadiusBridge) {
            targetBase = b;
            orderX = bridgeMid.midX;
            orderY = bridgeMid.midY;
            break;
          }
        }
        if (Math.hypot(b.x - worldPt.x, b.y - worldPt.y) <= hitRadiusBase) {
          targetBase = b;
          break;
        }
      }

      // If Atacar [F] or Vigilar [V] is active, right-click also executes the active command mode!
      if (curCommandMode === 'attack_move' || curCommandMode === 'patrol') {
        spawnParticles(
          orderX,
          orderY,
          16,
          curCommandMode === 'attack_move' ? '#ef4444' : '#10b981',
          90,
          3.4
        );
        propsRef.current.onCommandPointSelected(orderX, orderY, targetBase);
        return;
      }

      // If Defense Placement mode is active, right-click also places the defense at the clicked point!
      if (curDefMode && myBase && !myBase.isDestroyed) {
        const dx = worldPt.x - myBase.x;
        const dy = worldPt.y - myBase.y;
        const distFromCenter = Math.hypot(dx, dy);
        const caps = getBaseCapacities(myBase.level);
        const angleRad = Math.atan2(dy, dx);
        const clampedDist = Math.max(
          MIN_FREE_DEFENSE_RADIUS,
          Math.min(caps.maxDefenseRadius, Math.round(distFromCenter))
        );
        spawnParticles(worldPt.x, worldPt.y, 14, '#22c55e', 75, 3.2);
        propsRef.current.onDefensePointSelected(angleRad, clampedDist);
        return;
      }

      // If no ship is selected, right-clicking on the game stage does nothing ("si no hay ninguna nave seleccionada, si doy click derecho en algun lado del escenario del juego las naves no se mueven, no hacen nada")
      if (!propsRef.current.selectedShipIds || propsRef.current.selectedShipIds.length === 0) {
        return;
      }

      spawnParticles(orderX, orderY, 12, targetBase ? '#ef4444' : '#38bdf8', 75, 3);
      propsRef.current.onRightClickOrder(orderX, orderY, targetBase);
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const offsetX = sx - width / 2;
      const offsetY = sy - height / 2;

      const cam = cameraRef.current;
      const curRenderZoom = getEffectiveViewportRenderZoom(cam.zoom, width, height);
      const mouseWorldX = cam.x + offsetX / curRenderZoom;
      const mouseWorldY = cam.y + offsetY / curRenderZoom;

      const isZoomingOut = e.deltaY > 0;
      const factor = e.deltaY < 0 ? 1.15 : 0.87;
      const wZoom = worldRef.current;
      const myZoomId = propsRef.current.currentPlayerId;
      const myBattleRoomZoom = findPlayerActiveWarModeBattleRoom(
        myZoomId,
        wZoom?.activeBattleRooms
      );
      const myOwnBaseZoom =
        myZoomId && wZoom?.bases ? wZoom.bases.find((b) => b.ownerId === myZoomId) || null : null;
      const effMinZoom = getEffectivePlayerMinZoom({
        warModeConfig: wZoom?.warModeConfig,
        activeBattleRoom: myBattleRoomZoom,
        viewportWidth: width,
        viewportHeight: height,
      });
      const isTitanusActiveZoom = Boolean(
        wZoom?.titanusState?.phase === 'active' &&
          wZoom?.ships?.some((s) => s.isTitanus && s.energy > 0)
      );
      const effMaxZoom = getEffectivePlayerMaxZoom({
        warModeConfig: wZoom?.warModeConfig,
        isPlayerInActiveBattle: Boolean(myBattleRoomZoom),
        cameraX: mouseWorldX,
        cameraY: mouseWorldY,
        ownBaseX: myOwnBaseZoom?.x ?? null,
        ownBaseY: myOwnBaseZoom?.y ?? null,
        isTitanusActive: isTitanusActiveZoom,
      });
      const nextZoom = clampCameraZoom(cam.targetZoom * factor, effMinZoom, effMaxZoom);
      const nextRenderZoom = getEffectiveViewportRenderZoom(nextZoom, width, height);

      cam.targetZoom = nextZoom;
      cam.zoom = nextZoom;

      const zbZoom = getZoneBounds(
        normalizeZoneId(
          wZoom?.activeZoneId ?? (myZoomId && wZoom?.players ? wZoom.players[myZoomId]?.zoneId : undefined),
          1
        )
      );
      const minBoundX = myBattleRoomZoom ? myBattleRoomZoom.arenaBounds.minX : zbZoom.minX;
      const maxBoundX = myBattleRoomZoom ? myBattleRoomZoom.arenaBounds.maxX : zbZoom.maxX;
      const minBoundY = myBattleRoomZoom ? myBattleRoomZoom.arenaBounds.minY : zbZoom.minY;
      const maxBoundY = myBattleRoomZoom ? myBattleRoomZoom.arenaBounds.maxY : zbZoom.maxY;
      const centerX = myBattleRoomZoom ? myBattleRoomZoom.arenaBounds.centerX : zbZoom.centerX;
      const centerY = myBattleRoomZoom ? myBattleRoomZoom.arenaBounds.centerY : zbZoom.centerY;

      if (!myBattleRoomZoom && nextZoom <= MIN_ZOOM * 1.08) {
        // En el zoom completo de alejarse, centrar exactamente en el medio de la zona activa para visualizar todas sus 30 bases adaptadas a la pantalla
        cam.targetX = centerX;
        cam.targetY = centerY;
      } else if (!myBattleRoomZoom && isZoomingOut && nextZoom < 0.035) {
        // Al alejarse hacia la vista completa de la zona, converger suavemente hacia el centro de la zona
        const blend = Math.min(
          1,
          Math.max(0.28, (0.035 - nextZoom) / (0.035 - MIN_ZOOM))
        );
        cam.targetX = cam.x + (centerX - cam.x) * blend;
        cam.targetY = cam.y + (centerY - cam.y) * blend;
      } else {
        // Zoom táctico normal: anclar al punto del cursor dentro de los límites de la zona activa (o de la Sala de Batalla de 2,000 u)
        cam.targetX = Math.max(minBoundX, Math.min(maxBoundX, mouseWorldX - offsetX / nextRenderZoom));
        cam.targetY = Math.max(minBoundY, Math.min(maxBoundY, mouseWorldY - offsetY / nextRenderZoom));
      }

      cam.x = cam.targetX;
      cam.y = cam.targetY;

      propsRef.current.onZoomChange(nextZoom);
    };

    let touchPinchStartDist = 0;
    let touchPinchStartZoom = 0.25;
    let isSingleTouchActive = false;

    const handleTouchStart = (e: TouchEvent) => {
      if (!worldRef.current?.mobileAdaptiveModeEnabled) return;
      if (e.touches.length === 1) {
        const t = e.touches[0];
        isSingleTouchActive = true;
        touchPinchStartDist = 0;
        const rect = canvas.getBoundingClientRect();
        mouseScreenX = t.clientX - rect.left;
        mouseScreenY = t.clientY - rect.top;
        hasMouseInCanvas = true;
        isDragging = true;
        dragMoved = false;
        dragStartX = t.clientX;
        dragStartY = t.clientY;
        dragCurrentX = t.clientX;
        dragCurrentY = t.clientY;
        const isTargetingModeActive =
          propsRef.current.commandMode !== null ||
          propsRef.current.defensePlacementMode !== null ||
          Boolean(propsRef.current.atomicPlasmaAimingMode);
        dragMode = isTargetingModeActive ? 'box' : 'pan';
      } else if (e.touches.length === 2) {
        e.preventDefault();
        isSingleTouchActive = false;
        isDragging = false;
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        touchPinchStartDist = Math.max(10, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
        touchPinchStartZoom = cameraRef.current.targetZoom;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!worldRef.current?.mobileAdaptiveModeEnabled) return;
      if (e.touches.length === 2 && touchPinchStartDist > 0) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.max(10, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
        const ratio = dist / touchPinchStartDist;
        const wPinch = worldRef.current;
        const myPinchId = propsRef.current.currentPlayerId;
        const myPinchBattle = findPlayerActiveWarModeBattleRoom(
          myPinchId,
          wPinch?.activeBattleRooms
        );
        const myPinchBase =
          myPinchId && wPinch?.bases ? wPinch.bases.find((b) => b.ownerId === myPinchId) || null : null;
        const effPinchMinZoom = getEffectivePlayerMinZoom({
          warModeConfig: wPinch?.warModeConfig,
          activeBattleRoom: myPinchBattle,
          viewportWidth: width,
          viewportHeight: height,
        });
        const effPinchMaxZoom = getEffectivePlayerMaxZoom({
          warModeConfig: wPinch?.warModeConfig,
          isPlayerInActiveBattle: Boolean(myPinchBattle),
          cameraX: cameraRef.current.targetX,
          cameraY: cameraRef.current.targetY,
          ownBaseX: myPinchBase?.x ?? null,
          ownBaseY: myPinchBase?.y ?? null,
        });
        const nextZoom = clampCameraZoom(touchPinchStartZoom * ratio, effPinchMinZoom, effPinchMaxZoom);
        const cam = cameraRef.current;
        cam.targetZoom = nextZoom;
        cam.zoom = nextZoom;
        propsRef.current.onZoomChange(nextZoom);
        return;
      }
      if (e.touches.length === 1 && isSingleTouchActive) {
        e.preventDefault();
        const t = e.touches[0];
        handleMouseMove({
          clientX: t.clientX,
          clientY: t.clientY,
          button: 0,
        } as unknown as MouseEvent);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!worldRef.current?.mobileAdaptiveModeEnabled) return;
      if (isSingleTouchActive && e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        isSingleTouchActive = false;
        if (!dragMoved) {
          dragMode = 'box';
        }
        handleMouseUp({
          clientX: t.clientX,
          clientY: t.clientY,
          button: 0,
          shiftKey: false,
        } as unknown as MouseEvent);
      }
      if (e.touches.length < 2) {
        touchPinchStartDist = 0;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('dblclick', handleDoubleClick);
    canvas.addEventListener('contextmenu', handleContextMenu);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd);

    let lastTime = performance.now();
    let animId = 0;
    let disposed = false;

    const renderFrame = (nowMs: number) => {
      if (disposed) return;
      animId = requestAnimationFrame(renderFrame);

      // Mantener los FPS visuales (60, 45 o 30 FPS configurados por el Admin, por defecto 60 FPS)
      // totalmente independientes de la frecuencia de comunicación del servidor en tiempo real vía WebSocket
      const targetFps = normalizeAdminRenderFps(worldRef.current?.renderFps);
      const minFrameIntervalMs = 1000 / targetFps;
      const elapsedMs = nowMs - lastTime;
      if (targetFps < 60 && elapsedMs < minFrameIntervalMs - 1.2) {
        return;
      }

      const frameStartPerfMs = performance.now();
      diagFramesInWindow++;
      const fpsWinElapsed = frameStartPerfMs - diagFpsWindowStartMs;
      if (fpsWinElapsed >= 500) {
        const instantFps = Math.min(targetFps, (diagFramesInWindow * 1000) / Math.max(1, fpsWinElapsed));
        diagRealFpsEwma = diagRealFpsEwma * 0.65 + instantFps * 0.35;
        diagFramesInWindow = 0;
        diagFpsWindowStartMs = frameStartPerfMs;
      } else if (elapsedMs > 2) {
        const instFrameFps = Math.min(targetFps, 1000 / elapsedMs);
        diagRealFpsEwma = diagRealFpsEwma * 0.94 + instFrameFps * 0.06;
      }

      const rawDt = elapsedMs / 1000;
      lastTime = nowMs;
      const dt = Math.min(Math.max(0.001, rawDt), 0.065);

      // Sincronizar Modo 2D plano ultraligero (en vez de 2.5D) activado por el Admin y aplicar perfil de calidad gráfica
      const is2DMode = Boolean(worldRef.current?.render2DModeEnabled);
      setGlobalRender2DMode(is2DMode);
      const nextGfxProfile = getGraphicsQualityProfile(
        propsRef.current.graphicsQuality,
        typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
        is2DMode
      );
      activeGfxProfile = nextGfxProfile;
      if (Math.abs(nextGfxProfile.dpr - dpr) > 0.01) {
        dpr = nextGfxProfile.dpr;
        updateSize();
      }

      const cam = cameraRef.current;
      const {
        gameState: curState,
        currentPlayerId: myId,
        selectedBaseId: selBaseId,
        selectedShipIds: selShipIds,
        commandMode: curCommandMode,
        defensePlacementMode: curDefMode,
        selectedDefenseId: selDefId,
      } = propsRef.current;

      if (cam.hitstopSec > 0) {
        cam.hitstopSec = Math.max(0, cam.hitstopSec - dt);
      }

      let lastActiveZoneId: number | null = null;
      const wFrame = worldRef.current;
      const activeZoneId = normalizeZoneId(
        wFrame?.activeZoneId ?? (myId && wFrame?.players ? wFrame.players[myId]?.zoneId : undefined),
        1
      );
      const zb = getZoneBounds(activeZoneId);

      // Si la cámara quedó fuera de la zona activa (ej. al cambiar de zona o iniciar sesión), reubicar dentro de la zona
      if (
        curState === 'playing' &&
        (cam.targetX < zb.minX || cam.targetX > zb.maxX || cam.targetY < zb.minY || cam.targetY > zb.maxY)
      ) {
        const ownBaseInZone =
          myId && wFrame?.bases ? wFrame.bases.find((b) => b.ownerId === myId) || null : null;
        cam.targetX = ownBaseInZone ? ownBaseInZone.x : zb.centerX;
        cam.targetY = ownBaseInZone ? ownBaseInZone.y : zb.centerY;
        cam.x = cam.targetX;
        cam.y = cam.targetY;
      }
      void lastActiveZoneId;

      const myActiveBattleRoomFrame: WarModeBattleRoom | null = findPlayerActiveWarModeBattleRoom(
        myId,
        wFrame?.activeBattleRooms
      );
      const myOwnBaseFrame =
        myId && wFrame?.bases ? wFrame.bases.find((b) => b.ownerId === myId) || null : null;
      const effFrameMinZoom = getEffectivePlayerMinZoom({
        warModeConfig: wFrame?.warModeConfig,
        activeBattleRoom: myActiveBattleRoomFrame,
        viewportWidth: width,
        viewportHeight: height,
      });
      const isTitanusActiveFrame = Boolean(
        wFrame?.titanusState?.phase === 'active' &&
          wFrame?.ships?.some((s) => s.isTitanus && s.energy > 0)
      );
      const effFrameMaxZoom = getEffectivePlayerMaxZoom({
        warModeConfig: wFrame?.warModeConfig,
        isPlayerInActiveBattle: Boolean(myActiveBattleRoomFrame),
        cameraX: cam.targetX,
        cameraY: cam.targetY,
        ownBaseX: myOwnBaseFrame?.x ?? null,
        ownBaseY: myOwnBaseFrame?.y ?? null,
        isTitanusActive: isTitanusActiveFrame,
      });
      if (curState === 'playing') {
        if (cam.targetZoom > effFrameMaxZoom) {
          cam.targetZoom = effFrameMaxZoom;
        }
        if (cam.targetZoom < effFrameMinZoom) {
          cam.targetZoom = effFrameMinZoom;
        }
      }

      if (curState === 'title') {
        const t = nowMs * 0.00022;
        cam.targetX = zb.centerX + Math.cos(t) * 440;
        cam.targetY = zb.centerY + Math.sin(t * 0.8) * 280;
        cam.targetZoom = 1.0;
      } else if (curState === 'playing') {
        if (myActiveBattleRoomFrame) {
          const ab = myActiveBattleRoomFrame.arenaBounds;
          const panSpeed = (620 / Math.max(0.25, cam.zoom)) * dt;
          if (keysHeld.has('KeyW') || keysHeld.has('ArrowUp')) cam.targetY -= panSpeed;
          if (keysHeld.has('KeyS') || keysHeld.has('ArrowDown')) cam.targetY += panSpeed;
          if (keysHeld.has('KeyA') || keysHeld.has('ArrowLeft')) cam.targetX -= panSpeed;
          if (keysHeld.has('KeyD') || keysHeld.has('ArrowRight')) cam.targetX += panSpeed;
          cam.targetX = Math.max(ab.minX, Math.min(ab.maxX, cam.targetX));
          cam.targetY = Math.max(ab.minY, Math.min(ab.maxY, cam.targetY));
        } else if (cam.targetZoom <= MIN_ZOOM * 1.08) {
          cam.targetX = zb.centerX;
          cam.targetY = zb.centerY;
        } else {
          const panSpeed = (620 / Math.max(0.25, cam.zoom)) * dt;
          if (keysHeld.has('KeyW') || keysHeld.has('ArrowUp')) cam.targetY -= panSpeed;
          if (keysHeld.has('KeyS') || keysHeld.has('ArrowDown')) cam.targetY += panSpeed;
          if (keysHeld.has('KeyA') || keysHeld.has('ArrowLeft')) cam.targetX -= panSpeed;
          if (keysHeld.has('KeyD') || keysHeld.has('ArrowRight')) cam.targetX += panSpeed;
          cam.targetX = Math.max(zb.minX, Math.min(zb.maxX, cam.targetX));
          cam.targetY = Math.max(zb.minY, Math.min(zb.maxY, cam.targetY));
        }
      }

      const camSmoothAlpha = 1 - Math.exp(-14 * dt);
      cam.x += (cam.targetX - cam.x) * camSmoothAlpha;
      cam.y += (cam.targetY - cam.y) * camSmoothAlpha;
      if (curState === 'playing' && myActiveBattleRoomFrame) {
        const ab = myActiveBattleRoomFrame.arenaBounds;
        cam.x = Math.max(ab.minX, Math.min(ab.maxX, cam.x));
        cam.y = Math.max(ab.minY, Math.min(ab.maxY, cam.y));
      }
      cam.zoom += (cam.targetZoom - cam.zoom) * camSmoothAlpha;
      cam.zoom = Math.max(
        curState === 'playing' ? effFrameMinZoom : MIN_ZOOM,
        Math.min(curState === 'playing' ? effFrameMaxZoom : MAX_ZOOM, cam.zoom)
      );

      cam.trauma = Math.max(0, cam.trauma - dt * 1.4);
      const shakeMag = cam.trauma * cam.trauma * 16;
      const shakeX = (Math.random() - 0.5) * 2 * shakeMag;
      const shakeY = (Math.random() - 0.5) * 2 * shakeMag;

      const renderZoom = getEffectiveViewportRenderZoom(cam.zoom, width, height);
      const mouseWorldX = cam.x + (mouseScreenX - width / 2) / renderZoom;
      const mouseWorldY = cam.y + (mouseScreenY - height / 2) / renderZoom;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Blit Cached Multi-Layered Cosmic Nebula Backdrop (con Optimización Gráfico del Admin si está activa, reduciendo el peso hasta un 85% o el % configurado)
      const worldBgOptEnabled = Boolean(worldRef.current?.graphicOptimizationEnabled);
      const worldBgOptPercent = normalizeSpaceBgWeightReductionPercent(
        worldRef.current?.spaceBgWeightReductionPercent
      );
      if (
        worldBgOptEnabled !== currentBgOptEnabled ||
        worldBgOptPercent !== currentBgOptPercent
      ) {
        rebuildSpaceBackgroundCanvas(worldBgOptEnabled, worldBgOptPercent);
      }
      ctx.drawImage(
        bgCanvas,
        0,
        0,
        bgCanvas.width,
        bgCanvas.height,
        0,
        0,
        width,
        height
      );

      // Parallax Starfield (fast fillRect, scaled by Graphics Quality and Admin Space Background Optimization)
      const starRenderCount = Math.min(
        stars.length,
        Math.max(
          16,
          Math.round(
            stars.length * activeGfxProfile.starRatio * currentBgMetrics.starDensityScale
          )
        )
      );
      ctx.fillStyle = '#e0f2fe';
      for (let i = 0; i < starRenderCount; i++) {
        const st = stars[i];
        const sx = ((st.x - cam.x * st.depth) % width + width) % width;
        const sy = ((st.y - cam.y * st.depth) % height + height) % height;
        ctx.fillRect(sx, sy, st.size, st.size);
      }

      // Enter World-Space Camera Transform (adaptando la vista total del escenario a la pantalla del usuario)
      ctx.save();
      ctx.translate(width / 2 + shakeX, height / 2 + shakeY);
      ctx.scale(renderZoom, renderZoom);
      ctx.translate(-cam.x, -cam.y);

      const viewHalfW = width / 2 / renderZoom + 480;
      const viewHalfH = height / 2 / renderZoom + 480;

      // Subtle 2.5D perspective sector grid (controlled by Graphics Quality)
      if (activeGfxProfile.showGrid && cam.zoom >= 0.22) {
        const gridStep = 900;
        const startGX = Math.floor((cam.x - viewHalfW) / gridStep) * gridStep;
        const endGX = Math.ceil((cam.x + viewHalfW) / gridStep) * gridStep;
        const startGY = Math.floor((cam.y - viewHalfH) / gridStep) * gridStep;
        const endGY = Math.ceil((cam.y + viewHalfH) / gridStep) * gridStep;

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.045)';
        ctx.lineWidth = 1 / renderZoom;
        ctx.beginPath();
        for (let gx = startGX; gx <= endGX; gx += gridStep) {
          ctx.moveTo(gx, startGY);
          ctx.lineTo(gx, endGY);
        }
        for (let gy = startGY; gy <= endGY; gy += gridStep) {
          ctx.moveTo(startGX, gy);
          ctx.lineTo(endGX, gy);
        }
        ctx.stroke();
      }

      // Render 2.5D Shaded Asteroids (controlled by Graphics Quality)
      if (activeGfxProfile.showAsteroids && cam.zoom >= activeGfxProfile.asteroidMinZoom) {
        for (const ast of asteroids) {
          if (
            Math.abs(ast.x - cam.x) > viewHalfW ||
            Math.abs(ast.y - cam.y) > viewHalfH
          ) {
            continue;
          }
          draw25DAsteroid(
            ctx,
            ast.x,
            ast.y,
            ast.radius,
            ast.rot + nowMs * 0.0001 * ast.rotSpeed,
            ast.seed
          );
        }
      }

      const world = worldRef.current;
      if (world) {
        const currentChannelId =
          world.activeChannelId ||
          (myActiveBattleRoomFrame
            ? `battle:${myActiveBattleRoomFrame.id}`
            : `map:z${activeZoneId}`);
        if (lastRenderedChannelId && lastRenderedChannelId !== currentChannelId) {
          // Cambio de canal (entrar/salir de una Sala de Batalla): purgar todos los cachés visuales
          // para que ningún disparo, partícula o nave del canal anterior se perciba en el nuevo escenario.
          visualShipState.clear();
          rafagasActiveFxPool.clear();
          rafagasSeenFxTimestamps.clear();
          fxClientStartMap.clear();
          seenFxIds.clear();
          fxImpactSpawnedIds.clear();
          baseLastImpactClientMs.clear();
          visualSuperRayState.clear();
          for (let pi = 0; pi < particles.length; pi++) {
            particles[pi].active = false;
          }
        }
        lastRenderedChannelId = currentChannelId;

        const alliances: Record<string, string[]> = {};
        const wars: Record<string, string[]> = {};
        for (const [pid, p] of Object.entries(world.players)) {
          alliances[pid] = p.alliedPlayerIds || [];
          wars[pid] = p.declaredWarOnIds || [];
        }

        const myBase =
          myId !== null ? world.bases.find((b) => b.ownerId === myId) || null : null;

        const warModeActive = Boolean(world.warModeConfig?.enabled);
        const myBattleParticipantPlayerIds = myActiveBattleRoomFrame
          ? new Set(
              myActiveBattleRoomFrame.participants
                .filter((p) => !p.withdrawn)
                .map((p) => p.playerId)
            )
          : null;

        // ====================================================================
        // SEPARACIÓN ENTRE SIMULACIÓN CINEMÁTICA Y RENDERIZADO:
        // Buffer de Estados de Movimiento + Interpolación Continua por requestAnimationFrame
        // independiente de WebSocket + Suavizado ante variaciones de latencia + Caché de trayectorias
        // ====================================================================
        const moveStartPerfMs = performance.now();
        const combatSpeedMult = world.combatSpeedMultiplier || 1;
        const baseByIdLookup = new Map<string, StarBaseInstance>();
        const awayModeOwnerIds = new Set<string>();
        const serverWallNowMs = Date.now();
        for (let bi = 0; bi < world.bases.length; bi++) {
          const bObj = world.bases[bi];
          baseByIdLookup.set(bObj.id, bObj);
          if (
            bObj.ownerId &&
            !bObj.isDestroyed &&
            bObj.energy > 0 &&
            isAwayModeDomeActive(bObj.awayModeUntil, serverWallNowMs)
          ) {
            awayModeOwnerIds.add(bObj.ownerId);
          }
        }

        let activeShipsCount = 0;
        let movingShipsCount = 0;

        for (let si = 0; si < world.ships.length; si++) {
          const ship = world.ships[si];
          if (ship.energy <= 0) continue;
          // En Sala de Batalla (Modo Guerra), aislar completamente el escenario a solo los participantes de la batalla
          if (
            myBattleParticipantPlayerIds &&
            (!ship.ownerId || !myBattleParticipantPlayerIds.has(ship.ownerId))
          ) {
            continue;
          }
          // En Modo Ausente las naves quedan 100% inactivas como si no existieran para no consumir recursos
          if (ship.ownerId && awayModeOwnerIds.has(ship.ownerId)) continue;
          activeShipsCount++;

          const serverSpd = Math.hypot(ship.vx, ship.vy);
          let entry = visualShipState.get(ship.id);
          const distErr = entry ? Math.hypot(ship.x - entry.x, ship.y - entry.y) : Infinity;

          if (!entry || distErr > 1600) {
            entry = createShipMovementBufferEntry(ship, nowMs);
            visualShipState.set(ship.id, entry);
          } else {
            ingestServerShipStateIntoBuffer(entry, ship, nowMs);
          }

          // Efecto sonoro espacial de ignición de turbina cuando la nave arranca
          let audioSt = shipThrusterAudioState.get(ship.id);
          if (!audioSt) {
            audioSt = { prevSpeed: serverSpd, lastTurbineAt: 0 };
            shipThrusterAudioState.set(ship.id, audioSt);
          } else {
            const effSpd = Math.max(serverSpd, Math.hypot(entry.vx, entry.vy));
            if (
              curState === 'playing' &&
              audioSt.prevSpeed < 6 &&
              effSpd > 24 &&
              nowMs - audioSt.lastTurbineAt > 1400
            ) {
              const spatial = soundEngine.computeSpatialParams(
                entry.x,
                entry.y,
                cam.x,
                cam.y,
                cam.zoom,
                width,
                2025
              );
              if (spatial.gain > 0) {
                soundEngine.playShipThrusterStart(ship.typeId, spatial);
                audioSt.lastTurbineAt = nowMs;
              }
            }
            audioSt.prevSpeed = effSpd;
          }

          if (isShipInGalacticJumpTransit(ship, serverWallNowMs)) {
            const destX = typeof ship.jumpingToX === 'number' ? ship.jumpingToX : ship.x;
            const destY = typeof ship.jumpingToY === 'number' ? ship.jumpingToY : ship.y;
            entry.x = destX;
            entry.y = destY;
            entry.serverX = destX;
            entry.serverY = destY;
            entry.lastServerPacketAtMs = nowMs;
          } else if (
            ship.isPirate &&
            ship.pirateState === 'raiding_base' &&
            ship.pirateStealStartedAt
          ) {
            const targetRaidBase = ship.targetBaseId
              ? baseByIdLookup.get(ship.targetBaseId) || null
              : null;
            entry.x = targetRaidBase ? targetRaidBase.x : ship.x;
            entry.y = targetRaidBase ? targetRaidBase.y : ship.y;
            entry.vx = 0;
            entry.vy = 0;
          } else {
            const isMovingNow =
              serverSpd > 1.5 ||
              Math.hypot(entry.vx, entry.vy) > 1.5 ||
              nowMs < entry.optimisticLockUntilMs ||
              Math.abs(entry.serverX - entry.x) > 0.5 ||
              Math.abs(entry.serverY - entry.y) > 0.5;

            if (isMovingNow) {
              movingShipsCount++;
              stepBufferedShipKinematics(entry, dt, nowMs, combatSpeedMult);
            } else {
              // Nave estacionaria en órbita/defensa: suavizar únicamente orientación
              let angDiff = ((ship.angle - entry.angle + Math.PI) % (Math.PI * 2)) - Math.PI;
              if (angDiff < -Math.PI) angDiff += Math.PI * 2;
              entry.angle += angDiff * (1 - Math.exp(-15 * dt));
            }
          }
        }

        if (visualShipState.size > world.ships.length + 60) {
          const aliveSet = new Set<string>();
          for (let i = 0; i < world.ships.length; i++) {
            aliveSet.add(world.ships[i].id);
          }
          for (const k of visualShipState.keys()) {
            if (!aliveSet.has(k)) {
              visualShipState.delete(k);
              shipThrusterAudioState.delete(k);
            }
          }
        }

        const moveStepDurationMs = Math.max(0.01, performance.now() - moveStartPerfMs);
        diagMovementEwmaMs = diagMovementEwmaMs * 0.8 + moveStepDurationMs * 0.2;
        (window as unknown as { __BLESS_LAST_ACTIVE_SHIPS__?: number }).__BLESS_LAST_ACTIVE_SHIPS__ =
          activeShipsCount;
        (window as unknown as { __BLESS_LAST_MOVING_SHIPS__?: number }).__BLESS_LAST_MOVING_SHIPS__ =
          movingShipsCount;

        // Process newly arrived Combat FX into +30% enhanced particles & distance-attenuated context-specific sounds
        // Con Websocket2, Websocket3, Arreglo Disparos, Ráfagas disparos o Configuración HTTPS activo, aplicamos cola fluida de efectos por frame para que combates masivos no pausen el hilo de renderizado
        const rafagasDisparosActive = Boolean(world.rafagasDisparos?.enabled);
        const shotsVisibleAtAnyDistance = Boolean(
          world.rafagasDisparos?.visibleAtAnyDistance || warModeActive
        );
        const httpsConfigActive = Boolean(world.httpsConfig?.enabled);
        const useResilientShotPool =
          rafagasDisparosActive || shotsVisibleAtAnyDistance || httpsConfigActive || warModeActive;
        if (useResilientShotPool) {
          syncActiveVisualShotPool({
            pool: rafagasActiveFxPool,
            seenTimestamps: rafagasSeenFxTimestamps,
            incomingEvents: world.recentCombatFX,
            nowClientMs: nowMs,
            maxPoolSize: 2000,
            defaultShotLifetimeMs:
              WEAPON_SHOT_FLIGHT_DURATION_MS + WEAPON_SHOT_IMPACT_DURATION_MS + 140,
            longEffectLifetimeMs: 2300,
          });
        } else if (rafagasActiveFxPool.size > 0) {
          rafagasActiveFxPool.clear();
          rafagasSeenFxTimestamps.clear();
        }
        const ws2CombatActive = Boolean(
          world.websocket2Enabled ||
            world.websocket3Enabled ||
            world.arregloDisparosEnabled ||
            rafagasDisparosActive ||
            httpsConfigActive
        );
        let ws2NewShotSoundsThisFrame = 0;
        let ws2NewExplosionSoundsThisFrame = 0;
        let ws2ParticleBurstsThisFrame = 0;
        const ws2MaxShotSoundsPerFrame = ws2CombatActive ? 6 : 10;
        const ws2MaxExplosionSoundsPerFrame = ws2CombatActive ? 4 : 6;
        const ws2MaxParticleBurstsPerFrame = ws2CombatActive ? 28 : 44;
        const activeCombatFxList: CombatEventFX[] = useResilientShotPool
          ? Array.from(rafagasActiveFxPool.values(), (entry) => entry.fx)
          : world.recentCombatFX;
        const ws2ParticleScale =
          ws2CombatActive && activeCombatFxList.length > 36 ? 0.55 : 1;

        for (const fx of activeCombatFxList) {
          if (useResilientShotPool) {
            const poolEntry = rafagasActiveFxPool.get(fx.id);
            if (poolEntry) {
              fxClientStartMap.set(fx.id, poolEntry.clientStartMs);
            } else if (!fxClientStartMap.has(fx.id)) {
              fxClientStartMap.set(fx.id, nowMs);
            }
          } else if (!fxClientStartMap.has(fx.id)) {
            fxClientStartMap.set(fx.id, nowMs);
          }
          if (!seenFxIds.has(fx.id)) {
            seenFxIds.add(fx.id);
            const distToCam = Math.hypot(fx.toX - cam.x, fx.toY - cam.y);
            if (distToCam < Math.max(viewHalfW * 1.85, 3900)) {
              if (fx.type === 'base_destruction') {
                spawnParticles(fx.toX, fx.toY, 82, '#f97316', 245, 7.8);
                spawnParticles(fx.toX, fx.toY, 48, '#fde047', 175, 5.8);
                spawnParticles(fx.toX, fx.toY, 32, '#38bdf8', 210, 5.2);
                cam.trauma = Math.min(1, cam.trauma + 0.92);
                cam.hitstopSec = 0.08;
                if (curState === 'playing') {
                  const spatial = soundEngine.computeSpatialParams(
                    fx.toX,
                    fx.toY,
                    cam.x,
                    cam.y,
                    cam.zoom,
                    width,
                    3900
                  );
                  if (spatial.gain > 0) {
                    soundEngine.playContextExplosion('star_base', spatial);
                  }
                }
              } else if (
                fx.type === 'explosion' ||
                fx.type === 'defense_destruction' ||
                fx.type === 'nova_blast'
              ) {
                if (ws2ParticleBurstsThisFrame < ws2MaxParticleBurstsPerFrame) {
                  ws2ParticleBurstsThisFrame++;
                  const baseExpCount =
                    fx.type === 'nova_blast' ? 50 : fx.type === 'defense_destruction' ? 26 : 36;
                  spawnParticles(
                    fx.toX,
                    fx.toY,
                    Math.max(8, Math.round(baseExpCount * ws2ParticleScale)),
                    fx.color,
                    182,
                    6.2
                  );
                  spawnParticles(
                    fx.toX,
                    fx.toY,
                    Math.max(5, Math.round(16 * ws2ParticleScale)),
                    '#fde047',
                    142,
                    4.4
                  );
                }
                // Sin tembloreo (screen shake) cuando destruyen una nave o alguna defensa
                if (
                  curState === 'playing' &&
                  ws2NewExplosionSoundsThisFrame < ws2MaxExplosionSoundsPerFrame
                ) {
                  const spatial = soundEngine.computeSpatialParams(
                    fx.toX,
                    fx.toY,
                    cam.x,
                    cam.y,
                    cam.zoom,
                    width,
                    2775
                  );
                  if (spatial.gain > 0) {
                    ws2NewExplosionSoundsThisFrame++;
                    if (fx.type === 'defense_destruction') {
                      soundEngine.playContextExplosion('defense_turret', spatial);
                    } else if (
                      fx.type === 'nova_blast' ||
                      fx.shipTypeId === 'cruser' ||
                      (fx.shooterSize ?? 0) >= 34
                    ) {
                      soundEngine.playContextExplosion('heavy_cruiser', spatial);
                    } else if (
                      fx.shipTypeId === 'nebula_destroyer' ||
                      fx.shipTypeId === 'emerald_frigate' ||
                      (fx.shooterSize ?? 0) >= 24
                    ) {
                      soundEngine.playContextExplosion('medium_ship', spatial);
                    } else {
                      soundEngine.playContextExplosion('light_ship', spatial);
                    }
                  }
                }
              } else {
                // Weapon shot fired: play muzzle shot sound immediately at origin,
                // and for Titanus shots spawn muzzle plasma particles
                const isTitanusShot =
                  fx.type === 'titanus_green_plasma' ||
                  fx.type === 'titanus_solar_plasma' ||
                  fx.type === 'titanus_mini_laser' ||
                  fx.type === 'titanus_super_ray_flash';
                if (isTitanusShot && fx.fromX !== undefined && fx.fromY !== undefined) {
                  spawnParticles(
                    fx.fromX,
                    fx.fromY,
                    fx.type === 'titanus_green_plasma'
                      ? 14
                      : fx.type === 'titanus_super_ray_flash'
                      ? 28
                      : fx.type === 'titanus_solar_plasma'
                      ? 10
                      : 6,
                    fx.color,
                    fx.type === 'titanus_super_ray_flash' ? 210 : 135,
                    fx.type === 'titanus_green_plasma' ? 4.4 : 3.2
                  );
                }
                if (
                  curState === 'playing' &&
                  ws2NewShotSoundsThisFrame < ws2MaxShotSoundsPerFrame
                ) {
                  const isAtomicPlasmaFx =
                    fx.type === 'super_atomic_plasma_charge' ||
                    fx.type === 'super_atomic_plasma_launch' ||
                    fx.type === 'super_atomic_plasma_impact';
                  const isSuperWeaponFx =
                    isAtomicPlasmaFx ||
                    fx.type === 'super_orbital_missile' ||
                    fx.type === 'super_freezing_wave' ||
                    fx.type === 'super_nano_repair_deploy' ||
                    fx.type === 'super_laser_beam' ||
                    fx.type === 'super_weapon_vanish_flash';
                  const shotOriginX = fx.fromX ?? fx.toX;
                  const shotOriginY = fx.fromY ?? fx.toY;
                  const spatial = soundEngine.computeSpatialParams(
                    shotOriginX,
                    shotOriginY,
                    cam.x,
                    cam.y,
                    cam.zoom,
                    width,
                    isAtomicPlasmaFx ? 36000 : isTitanusShot || isSuperWeaponFx ? 3650 : 2070
                  );
                  if (spatial.gain > 0) {
                    ws2NewShotSoundsThisFrame++;
                    soundEngine.playWeaponShot(fx.type, spatial, fx.shipTypeId);
                  }
                }
              }
            }
          }

          // Synchronized Impact Particles & Base Luminous Red Flash: trigger at the EXACT moment the traveling shot impacts (fx.toX, fx.toY)!
          if (
            fx.type !== 'base_destruction' &&
            fx.type !== 'explosion' &&
            fx.type !== 'defense_destruction' &&
            fx.type !== 'nova_blast' &&
            fx.type !== 'super_weapon_vanish_flash' &&
            fx.type !== 'super_freezing_wave' &&
            fx.type !== 'super_nano_repair_deploy' &&
            fx.type !== 'super_laser_beam' &&
            fx.type !== 'super_atomic_plasma_charge' &&
            fx.type !== 'super_atomic_plasma_launch' &&
            fx.type !== 'super_atomic_plasma_impact' &&
            !fxImpactSpawnedIds.has(fx.id)
          ) {
            const clientStart = fxClientStartMap.get(fx.id) ?? nowMs;
            const elapsedOnClient = nowMs - clientStart;
            if (elapsedOnClient >= WEAPON_SHOT_FLIGHT_DURATION_MS) {
              fxImpactSpawnedIds.add(fx.id);

              // Flacheo luminoso rojizo únicamente cuando el impacto del disparo lo recibe específicamente la Base Estelar (no sus naves ni sus defensas)
              let hitBase: StarBaseInstance | null = null;
              if (fx.targetBaseId) {
                hitBase = world.bases.find((b) => b.id === fx.targetBaseId) || null;
              }
              if (hitBase && !hitBase.isDestroyed && hitBase.energy > 0) {
                baseLastImpactClientMs.set(hitBase.id, nowMs);
              }

              const isTitanusImpact =
                fx.type === 'titanus_green_plasma' ||
                fx.type === 'titanus_solar_plasma' ||
                fx.type === 'titanus_mini_laser';
              const distToCam = Math.hypot(fx.toX - cam.x, fx.toY - cam.y);
              if (
                distToCam < viewHalfW * 1.35 &&
                elapsedOnClient <= WEAPON_SHOT_FLIGHT_DURATION_MS + 180 &&
                ws2ParticleBurstsThisFrame < ws2MaxParticleBurstsPerFrame
              ) {
                ws2ParticleBurstsThisFrame++;
                spawnParticles(
                  fx.toX,
                  fx.toY,
                  Math.max(
                    4,
                    Math.round(
                      (isTitanusImpact ? (fx.type === 'titanus_green_plasma' ? 24 : 18) : 12) *
                        ws2ParticleScale
                    )
                  ),
                  hitBase ? '#ff2a4d' : fx.color,
                  isTitanusImpact ? 155 : 115,
                  isTitanusImpact ? 4.5 : 3.6
                );
                spawnParticles(
                  fx.toX,
                  fx.toY,
                  Math.max(3, Math.round((isTitanusImpact ? 12 : 6) * ws2ParticleScale)),
                  hitBase ? '#fda4af' : fx.secondaryColor || '#fef08a',
                  isTitanusImpact ? 125 : 92,
                  isTitanusImpact ? 3.2 : 2.5
                );
              }
            }
          }
        }
        if (useResilientShotPool) {
          // Con Ráfagas disparos o Disparos visibles a cualquier distancia activo, NUNCA borramos en bloque los IDs de disparos aún en vuelo;
          // solo depuramos registros vencidos que ya no están en el pool visual activo.
          if (seenFxIds.size > 2400) {
            for (const id of seenFxIds) {
              if (!rafagasActiveFxPool.has(id) && !rafagasSeenFxTimestamps.has(id)) {
                seenFxIds.delete(id);
                fxImpactSpawnedIds.delete(id);
                fxClientStartMap.delete(id);
              }
            }
          }
        } else if (seenFxIds.size > 1400) {
          seenFxIds.clear();
          fxImpactSpawnedIds.clear();
          fxClientStartMap.clear();
        }

        // Draw tactical distance range line between player's base and any other selected base
        const selBaseObj =
          selBaseId !== null ? world.bases.find((b) => b.id === selBaseId) || null : null;
        if (myBase && selBaseObj && selBaseObj.id !== myBase.id) {
          const distU = getDistanceBetweenPoints(myBase, selBaseObj);
          ctx.save();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = Math.max(1.5, 2 / cam.zoom);
          ctx.setLineDash([10 / cam.zoom, 7 / cam.zoom]);
          ctx.beginPath();
          ctx.moveTo(myBase.x, myBase.y);
          ctx.lineTo(selBaseObj.x, selBaseObj.y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
          void distU;
        }

        // En Modo Guerra con canales aislados: cada Sala de Batalla solo se carga y dibuja para sus participantes.
        const roomsToDrawBounds = myActiveBattleRoomFrame ? [myActiveBattleRoomFrame] : [];
        if (roomsToDrawBounds.length > 0) {
          for (const bRoom of roomsToDrawBounds) {
            const ab = bRoom.arenaBounds;
            if (
              ab.maxX < cam.x - viewHalfW - 600 ||
              ab.minX > cam.x + viewHalfW + 600 ||
              ab.maxY < cam.y - viewHalfH - 600 ||
              ab.minY > cam.y + viewHalfH + 600
            ) {
              continue;
            }
            if (!myActiveBattleRoomFrame && cam.zoom < 0.3) {
              ctx.save();
              const attCount = bRoom.participants.filter(
                (p) => p.side === 'attackers' && !p.withdrawn
              ).length;
              const defCount = bRoom.participants.filter(
                (p) => p.side === 'defenders' && !p.withdrawn
              ).length;
              ctx.fillStyle = '#fecdd3';
              ctx.font = `800 ${Math.max(11, Math.round(12 / cam.zoom))}px "Space Grotesk", sans-serif`;
              ctx.textAlign = 'center';
              ctx.fillText(
                `⚔ BATALLA EN CURSO (${attCount} vs ${defCount})`,
                ab.centerX,
                ab.minY - 14 / cam.zoom
              );
              ctx.restore();
            }

            // Poder Luminoso en los participantes atacantes (a 7,000 u) o aliados de clan (a 700 u)
            for (const part of bRoom.participants) {
              if (part.withdrawn || !part.baseId) continue;
              const pBase = baseByIdLookup.get(part.baseId);
              if (!pBase || pBase.isDestroyed) continue;
              const isLuminousBurstActive = part.luminousPowerUntil > serverWallNowMs;
              const isAttackerOrAlly =
                part.side === 'attackers' || part.playerId !== bRoom.defenderLeaderId;
              if (!isLuminousBurstActive && !isAttackerOrAlly) continue;

              const lumRemainingRatio = isLuminousBurstActive
                ? Math.max(
                    0.18,
                    Math.min(
                      1,
                      (part.luminousPowerUntil - serverWallNowMs) /
                        Math.max(1, WAR_MODE_LUMINOUS_POWER_DURATION_MS)
                    )
                  )
                : 0.32;
              const lumPulse = 0.65 + 0.35 * Math.sin(nowMs * 0.009);
              const auraRad = (isLuminousBurstActive ? 390 : 255) * (0.92 + 0.14 * lumPulse);

              ctx.save();
              ctx.translate(pBase.x, pBase.y);
              ctx.globalCompositeOperation = 'lighter';
              const lGrad = ctx.createRadialGradient(0, 0, 18, 0, 0, auraRad);
              lGrad.addColorStop(0, `rgba(255, 255, 255, ${0.72 * lumRemainingRatio})`);
              lGrad.addColorStop(0.32, `rgba(56, 189, 248, ${0.58 * lumRemainingRatio})`);
              lGrad.addColorStop(0.68, `rgba(250, 204, 21, ${0.38 * lumRemainingRatio})`);
              lGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
              ctx.fillStyle = lGrad;
              ctx.beginPath();
              ctx.arc(0, 0, auraRad, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle =
                part.side === 'attackers'
                  ? `rgba(250, 204, 21, ${0.85 * lumRemainingRatio})`
                  : `rgba(56, 189, 248, ${0.85 * lumRemainingRatio})`;
              ctx.lineWidth = Math.max(2.2, 2.6 / cam.zoom);
              ctx.beginPath();
              ctx.arc(0, 0, auraRad * 0.72, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          }
        }

        // Macro Zone Overview when zoomed out (0.008x to 0.30x) showing the 25 Star Bases of the active Zone
        if (cam.zoom < 0.3) {
          // Subtle galactic radar rings centered in the active zone (without visible box border or zone name text)
          if (!myActiveBattleRoomFrame) {
            ctx.save();
            const cx = zb.centerX;
            const cy = zb.centerY;
            ctx.strokeStyle = 'rgba(99, 102, 241, 0.14)';
            ctx.lineWidth = 2.4 / cam.zoom;
            for (const rad of [14000, 26000, 38000, 52000]) {
              ctx.beginPath();
              ctx.arc(cx, cy, rad, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.restore();
          }

          const showFullMapSignal = isFullMapWarAllySignalVisible(cam.zoom);
          const macroClanNameByOwnerId = new Map<string, string>();
          if (Array.isArray(world.clans)) {
            for (const c of world.clans) {
              if (!c || !c.name || !Array.isArray(c.memberIds)) continue;
              for (const mid of c.memberIds) {
                macroClanNameByOwnerId.set(mid, c.name);
              }
            }
          }
          for (const [pid, pObj] of Object.entries(world.players)) {
            if (pObj.clanId && !macroClanNameByOwnerId.has(pid)) {
              const foundClan = (world.clans || []).find((c) => c.id === pObj.clanId);
              if (foundClan?.name) {
                macroClanNameByOwnerId.set(pid, foundClan.name);
              }
            }
          }
          let selectedMacroBaseForFloatingCard: {
            base: StarBaseInstance;
            isMine: boolean;
            isAlly: boolean;
            isAtWar: boolean;
            inBattleZone: boolean;
            clanName: string | null;
            markerRadius: number;
          } | null = null;

          for (const base of world.bases) {
            if (
              myBattleParticipantPlayerIds &&
              (!base.ownerId || !myBattleParticipantPlayerIds.has(base.ownerId))
            ) {
              continue;
            }
            if (
              Math.abs(base.x - cam.x) > viewHalfW ||
              Math.abs(base.y - cam.y) > viewHalfH
            ) {
              continue;
            }
            const isMine = myId !== null && base.ownerId === myId;
            const isAlly =
              !isMine &&
              myId !== null &&
              base.ownerId !== null &&
              areOwnersAllied(myId, base.ownerId, alliances);
            const isAtWar =
              !isMine &&
              !isAlly &&
              myId !== null &&
              base.ownerId !== null &&
              areOwnersAtWar(myId, base.ownerId, wars);
            const isSelected = selBaseId === base.id;
            const isDestroyed = Boolean(base.isDestroyed || base.energy <= 0);
            const baseClanName = base.ownerId
              ? macroClanNameByOwnerId.get(base.ownerId) || null
              : null;
            const ringColor = isDestroyed
              ? '#64748b'
              : isMine
              ? '#22c55e'
              : isAlly
              ? '#38bdf8'
              : base.ownerId
              ? '#ef4444'
              : '#94a3b8';

            const isBaseInBattleZone = Boolean(!myActiveBattleRoomFrame && base.inBattleZone && !isDestroyed);
            const markerRadius = Math.max(85, (isMine || isSelected ? 7.5 : 4.8) / cam.zoom);

            if (isBaseInBattleZone) {
              const bzPulse = 0.5 + 0.5 * Math.sin(nowMs * 0.008);
              ctx.strokeStyle = `rgba(251, 146, 60, ${(0.55 + 0.45 * bzPulse).toFixed(2)})`;
              ctx.lineWidth = 2.4 / cam.zoom;
              ctx.beginPath();
              ctx.arc(base.x, base.y, markerRadius * (1.85 + bzPulse * 0.28), 0, Math.PI * 2);
              ctx.stroke();
            }

            if (isMine || isSelected) {
              ctx.strokeStyle = isSelected ? '#ffffff' : '#22c55e';
              ctx.lineWidth = 2.2 / cam.zoom;
              ctx.beginPath();
              ctx.arc(base.x, base.y, markerRadius * 1.65, 0, Math.PI * 2);
              ctx.stroke();
            }

            const hitAgeMacro = nowMs - (baseLastImpactClientMs.get(base.id) ?? -9999);
            const macroHitFlash =
              !isDestroyed && hitAgeMacro >= 0 && hitAgeMacro <= 200
                ? Math.pow(1 - hitAgeMacro / 200, 1.3)
                : 0;

            ctx.fillStyle = isDestroyed
              ? '#1e293b'
              : macroHitFlash > 0.15
              ? '#ff2a4d'
              : base.primaryColor;
            ctx.strokeStyle =
              macroHitFlash > 0.15 ? '#fecdd3' : isSelected ? '#ffffff' : ringColor;
            ctx.lineWidth = (isSelected || macroHitFlash > 0.15 ? 3 : 1.8) / cam.zoom;
            ctx.beginPath();
            ctx.arc(base.x, base.y, markerRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Si la base pertenece a un Clan, mostrar identificación de Clan debajo del marcador macro
            if (baseClanName && cam.zoom >= 0.05) {
              ctx.save();
              const invZoom = 1 / Math.max(0.05, cam.zoom);
              ctx.translate(base.x, base.y + markerRadius + 10 * invZoom);
              ctx.scale(invZoom, invZoom);
              const clanTag = `🛡 ${baseClanName}`;
              ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
              const tagW = Math.max(58, ctx.measureText(clanTag).width + 12);
              ctx.fillStyle = isMine
                ? 'rgba(6, 78, 59, 0.9)'
                : isAlly
                ? 'rgba(12, 74, 110, 0.9)'
                : 'rgba(49, 46, 129, 0.9)';
              ctx.strokeStyle = isMine ? '#34d399' : isAlly ? '#38bdf8' : '#a78bfa';
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.roundRect(-tagW / 2, -7, tagW, 15, 4);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = isMine ? '#a7f3d0' : isAlly ? '#bae6fd' : '#ede9fe';
              ctx.textAlign = 'center';
              ctx.fillText(clanTag, 0, 4);
              ctx.restore();
            }

            if (isSelected) {
              selectedMacroBaseForFloatingCard = {
                base,
                isMine,
                isAlly,
                isAtWar,
                inBattleZone: isBaseInBattleZone,
                clanName: baseClanName,
                markerRadius,
              };
            }

            if (isDestroyed) {
              // Red cross mark over destroyed base in macro universe view
              ctx.strokeStyle = '#ef4444';
              ctx.lineWidth = 2 / cam.zoom;
              const cr = markerRadius * 0.7;
              ctx.beginPath();
              ctx.moveTo(base.x - cr, base.y - cr);
              ctx.lineTo(base.x + cr, base.y + cr);
              ctx.moveTo(base.x + cr, base.y - cr);
              ctx.lineTo(base.x - cr, base.y + cr);
              ctx.stroke();
            } else if (showFullMapSignal && (isAtWar || isAlly)) {
              // Señalización en la partecita de arriba de la base (SOLO visible entre zoom 0.003x y 0.021x; transparente e invisible fuera de ese rango):
              // Roja o azul brillante parpadeando para bases en guerra o aliadas
              const sigY = base.y - markerRadius * 1.55;
              const sigR = Math.max(48, 3.4 / cam.zoom);
              ctx.save();
              if (isAtWar) {
                const blink = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(nowMs * 0.012));
                // Halo exterior rojo brillante parpadeante
                ctx.fillStyle = `rgba(255, 20, 48, ${blink * 0.55})`;
                ctx.beginPath();
                ctx.arc(base.x, sigY, sigR * (1.7 + blink * 0.45), 0, Math.PI * 2);
                ctx.fill();

                // Núcleo rojo brillante intenso
                ctx.fillStyle = `rgba(255, 42, 68, ${Math.min(1, blink + 0.15)})`;
                ctx.strokeStyle = `rgba(255, 220, 228, ${blink})`;
                ctx.lineWidth = 1.4 / cam.zoom;
                ctx.beginPath();
                ctx.arc(base.x, sigY, sigR, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Punto central incandescente
                ctx.fillStyle = `rgba(255, 245, 247, ${blink})`;
                ctx.beginPath();
                ctx.arc(base.x, sigY, sigR * 0.42, 0, Math.PI * 2);
                ctx.fill();
              } else if (isAlly) {
                const blink = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(nowMs * 0.011));
                // Halo exterior azul brillante parpadeante
                ctx.fillStyle = `rgba(14, 165, 233, ${blink * 0.55})`;
                ctx.beginPath();
                ctx.arc(base.x, sigY, sigR * (1.7 + blink * 0.42), 0, Math.PI * 2);
                ctx.fill();

                // Núcleo azul brillante
                ctx.fillStyle = `rgba(56, 189, 248, ${Math.min(1, blink + 0.15)})`;
                ctx.strokeStyle = `rgba(224, 242, 254, ${blink})`;
                ctx.lineWidth = 1.4 / cam.zoom;
                ctx.beginPath();
                ctx.arc(base.x, sigY, sigR, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Punto central azul claro incandescente
                ctx.fillStyle = `rgba(240, 249, 255, ${blink})`;
                ctx.beginPath();
                ctx.arc(base.x, sigY, sigR * 0.42, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }
          }

          // Información flotante encima arriba de la base seleccionada cuando se hace zoom (ej. 0.14x en Modo Guerra)
          if (selectedMacroBaseForFloatingCard) {
            const {
              base: selB,
              isMine: selMine,
              isAlly: selAlly,
              inBattleZone: selInBattleZone,
              clanName: selClanName,
              markerRadius: selRad,
            } = selectedMacroBaseForFloatingCard;
            const curLang = propsRef.current.lang || 'es';
            ctx.save();
            const invZoom = 1 / Math.max(0.008, cam.zoom);
            ctx.translate(selB.x, selB.y - selRad * 1.85 - 12 * invZoom);
            ctx.scale(invZoom, invZoom);

            const baseTitleLine = selB.name || `Base ${selB.id}`;
            const ownerLine = selB.ownerName
              ? curLang === 'en'
                ? `Commander: ${selB.ownerName}${selMine ? ' (Your Base)' : selAlly ? ' (Clan Ally)' : ''}`
                : `Comandante: ${selB.ownerName}${selMine ? ' (Tu Base)' : selAlly ? ' (Aliado de Clan)' : ''}`
              : curLang === 'en'
              ? 'Unclaimed Base'
              : 'Base Sin Reclamar';
            const clanLine = selClanName ? `🛡 Clan: ${selClanName}` : null;
            const battleZoneLine = selInBattleZone
              ? curLang === 'en'
                ? '⚔ In Battle Zone'
                : '⚔ En Zona de Batalla'
              : null;

            ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
            const w1 = ctx.measureText(baseTitleLine).width;
            ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
            const w2 = ctx.measureText(ownerLine).width;
            ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
            const w3 = clanLine ? ctx.measureText(clanLine).width : 0;
            ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
            const w4 = battleZoneLine ? ctx.measureText(battleZoneLine).width : 0;

            const extraLines = (clanLine ? 1 : 0) + (battleZoneLine ? 1 : 0);
            const cardW = Math.max(182, Math.max(w1, w2, w3, w4) + 28);
            const cardH = 46 + extraLines * 16;
            const cardY = -cardH - 8;

            // Sombra y tarjeta flotante
            ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
            ctx.strokeStyle = selInBattleZone
              ? '#fb923c'
              : selMine
              ? '#22c55e'
              : selAlly
              ? '#38bdf8'
              : selClanName
              ? '#a78bfa'
              : '#f8fafc';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(-cardW / 2, cardY, cardW, cardH, 8);
            ctx.fill();
            ctx.stroke();

            // Puntero triangular inferior apuntando hacia la base
            ctx.beginPath();
            ctx.moveTo(-7, cardY + cardH);
            ctx.lineTo(7, cardY + cardH);
            ctx.lineTo(0, cardY + cardH + 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(baseTitleLine, 0, cardY + 18);

            ctx.fillStyle = selMine ? '#4ade80' : selAlly ? '#7dd3fc' : '#cbd5e1';
            ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(ownerLine, 0, cardY + 34);

            let nextLineY = cardY + 50;
            if (clanLine) {
              ctx.fillStyle = selMine ? '#6ee7b7' : selAlly ? '#38bdf8' : '#c4b5fd';
              ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
              ctx.fillText(clanLine, 0, nextLineY);
              nextLineY += 16;
            }

            if (battleZoneLine) {
              ctx.fillStyle = '#fdba74';
              ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
              ctx.fillText(battleZoneLine, 0, nextLineY);
            }

            ctx.restore();
          }

          if (
            !myActiveBattleRoomFrame &&
            world.titanusState?.phase === 'sphere_warning' &&
            typeof world.titanusState.sphereX === 'number' &&
            typeof world.titanusState.sphereY === 'number'
          ) {
            const sx = world.titanusState.sphereX;
            const sy = world.titanusState.sphereY;
            const spRad = Math.max(420, 9.5 / cam.zoom);
            const blink = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(nowMs * 0.008));
            ctx.save();
            ctx.fillStyle = `rgba(56, 189, 248, ${0.38 * blink})`;
            ctx.beginPath();
            ctx.arc(sx, sy, spRad * 1.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e0f2fe';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.4 / cam.zoom;
            ctx.beginPath();
            ctx.arc(sx, sy, spRad * 0.72, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          for (const ship of world.ships) {
            if (ship.energy <= 0) continue;
            if (
              myBattleParticipantPlayerIds &&
              (!ship.ownerId || !myBattleParticipantPlayerIds.has(ship.ownerId))
            ) {
              continue;
            }
            if (ship.ownerId && awayModeOwnerIds.has(ship.ownerId)) continue;
            if (isShipInGalacticJumpTransit(ship, Date.now())) {
              continue;
            }
            const visPos = visualShipState.get(ship.id);
            const drawX = visPos ? visPos.x : ship.x;
            const drawY = visPos ? visPos.y : ship.y;
            const pad = ship.isTitanus
              ? TITANUS_VISUAL_RADIUS
              : ship.isBlessCarrier
              ? BLESS_SHIP_VISUAL_RADIUS
              : ship.isBless2Carrier
              ? BLESS2_SHIP_VISUAL_RADIUS
              : 0;
            if (
              Math.abs(drawX - cam.x) > viewHalfW + pad ||
              Math.abs(drawY - cam.y) > viewHalfH + pad
            ) {
              continue;
            }
            if (ship.isTitanus) {
              const tRad = Math.max(TITANUS_VISUAL_RADIUS, 11.5 / cam.zoom);
              ctx.save();
              ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
              ctx.beginPath();
              ctx.arc(drawX, drawY, tRad * 1.45, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#e2e8f0';
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 2.8 / cam.zoom;
              ctx.beginPath();
              ctx.arc(drawX, drawY, tRad, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
              continue;
            }
            if (ship.isBlessCarrier || ship.isBless2Carrier) {
              // En Modo Guerra, cuando NO se está en batalla, a la distancia que puedan acercarse (ej. 0.14x)
              // las naves Bless y Bless 2 se ven tal y como son realmente (su modelo 2.5D completo)
              if ((warModeActive && !myActiveBattleRoomFrame) || cam.zoom >= 0.08) {
                const visualScaleBoost =
                  cam.zoom < 0.28 ? Math.min(2.35, 0.28 / Math.max(0.08, cam.zoom)) : 1;
                const renderShipObj: ShipInstance = visPos
                  ? { ...ship, x: drawX, y: drawY, angle: visPos.angle }
                  : ship;
                ctx.save();
                if (visualScaleBoost > 1.01) {
                  ctx.translate(drawX, drawY);
                  ctx.scale(visualScaleBoost, visualScaleBoost);
                  ctx.translate(-drawX, -drawY);
                }
                draw25DShip(
                  ctx,
                  renderShipObj,
                  false,
                  false,
                  selShipIds.includes(ship.id),
                  nowMs,
                  undefined,
                  null
                );
                ctx.restore();
                continue;
              }
              if (ship.isBlessCarrier) {
                const bRad = Math.max(BLESS_SHIP_VISUAL_RADIUS, 9.5 / cam.zoom);
                ctx.save();
                ctx.fillStyle = 'rgba(37, 99, 235, 0.34)';
                ctx.beginPath();
                ctx.arc(drawX, drawY, bRad * 1.45, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#e2e8f0';
                ctx.strokeStyle = ship.blessPhase === 'stopped' ? '#38bdf8' : '#ef4444';
                ctx.lineWidth = 2.4 / cam.zoom;
                ctx.beginPath();
                ctx.arc(drawX, drawY, bRad, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
                continue;
              }
              if (ship.isBless2Carrier) {
                const b2Rad = Math.max(BLESS2_SHIP_VISUAL_RADIUS, 9.0 / cam.zoom);
                ctx.save();
                ctx.fillStyle = 'rgba(16, 185, 129, 0.34)';
                ctx.beginPath();
                ctx.arc(drawX, drawY, b2Rad * 1.45, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#10b981';
                ctx.strokeStyle = '#ef4444';
                ctx.lineWidth = 2.4 / cam.zoom;
                ctx.beginPath();
                ctx.arc(drawX, drawY, b2Rad, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
                continue;
              }
            }
            if (
              cam.zoom < 0.045 &&
              ship.ownerId.startsWith('faction-') &&
              (ship.order === 'harvest' || ship.order === 'defend')
            ) {
              continue;
            }
            const spec = SHIP_CATALOG[ship.typeId];
            ctx.fillStyle = spec.primaryColor;
            ctx.beginPath();
            ctx.arc(
              drawX,
              drawY,
              Math.max(35, (spec.isCruiser ? 3.5 : 2.2) / cam.zoom),
              0,
              Math.PI * 2
            );
            ctx.fill();
          }

          // En Modo Guerra (fuera de batalla) a zoom < 0.30, también mostrar las navecitas de entrega de Bless y Bless 2 tal y como son
          if (warModeActive && !myActiveBattleRoomFrame && cam.zoom >= 0.08) {
            const courierScale = Math.min(2.2, 0.28 / Math.max(0.08, cam.zoom));
            if (world.blessState?.couriers && world.blessState.couriers.length > 0) {
              for (const courier of world.blessState.couriers) {
                if (
                  Math.abs(courier.x - cam.x) <= viewHalfW + 240 &&
                  Math.abs(courier.y - cam.y) <= viewHalfH + 240
                ) {
                  ctx.save();
                  ctx.translate(courier.x, courier.y);
                  ctx.scale(courierScale, courierScale);
                  ctx.translate(-courier.x, -courier.y);
                  draw25DBlessDefenseCourier(ctx, courier, nowMs);
                  ctx.restore();
                }
              }
            }
            if (world.bless2State?.couriers && world.bless2State.couriers.length > 0) {
              for (const courier of world.bless2State.couriers) {
                if (
                  Math.abs(courier.x - cam.x) <= viewHalfW + 240 &&
                  Math.abs(courier.y - cam.y) <= viewHalfH + 240
                ) {
                  ctx.save();
                  ctx.translate(courier.x, courier.y);
                  ctx.scale(courierScale, courierScale);
                  ctx.translate(-courier.x, -courier.y);
                  draw25DBless2RewardCourier(ctx, courier, nowMs);
                  ctx.restore();
                }
              }
            }
          }

          // Renderizar los disparos, impactos y explosiones en vista desde arriba (zoom < 0.30) con su forma real escalada según la distancia
          // tanto para quienes están batallando como para quienes observan desde afuera (hasta distancia perceptible >= 0.03x o a cualquier distancia si el cotejo está activo).
          if (shotsVisibleAtAnyDistance || renderZoom >= 0.03) {
            const macroCullX = viewHalfW + 1400;
            const macroCullY = viewHalfH + 1400;
            if (useResilientShotPool) {
              for (const entry of rafagasActiveFxPool.values()) {
                const fx = entry.fx;
                const minFxX = Math.min(fx.fromX, fx.toX);
                const maxFxX = Math.max(fx.fromX, fx.toX);
                const minFxY = Math.min(fx.fromY, fx.toY);
                const maxFxY = Math.max(fx.fromY, fx.toY);
                if (
                  maxFxX < cam.x - macroCullX ||
                  minFxX > cam.x + macroCullX ||
                  maxFxY < cam.y - macroCullY ||
                  minFxY > cam.y + macroCullY
                ) {
                  continue;
                }
                const elapsedOnClient = Math.max(0, nowMs - entry.clientStartMs);
                drawDistanceScaledCombatFX(
                  ctx,
                  fx,
                  fx.timestamp + elapsedOnClient,
                  renderZoom,
                  1
                );
              }
            } else {
              for (const fx of world.recentCombatFX) {
                const minFxX = Math.min(fx.fromX, fx.toX);
                const maxFxX = Math.max(fx.fromX, fx.toX);
                const minFxY = Math.min(fx.fromY, fx.toY);
                const maxFxY = Math.max(fx.fromY, fx.toY);
                if (
                  maxFxX < cam.x - macroCullX ||
                  minFxX > cam.x + macroCullX ||
                  maxFxY < cam.y - macroCullY ||
                  minFxY > cam.y + macroCullY
                ) {
                  continue;
                }
                const clientStart = fxClientStartMap.get(fx.id) ?? nowMs;
                const elapsedOnClient = Math.max(0, nowMs - clientStart);
                if ((world.arregloDisparosEnabled || world.websocket3Enabled) && elapsedOnClient > 1100) {
                  continue;
                }
                drawDistanceScaledCombatFX(
                  ctx,
                  fx,
                  fx.timestamp + elapsedOnClient,
                  renderZoom,
                  1
                );
              }
            }
          }
        } else {
          // Si la Esfera de Poder Lumínico de Titanus está activa (2 minutos antes de emerger), dibujarla en el lugar de aparición
          if (
            !myActiveBattleRoomFrame &&
            world.titanusState?.phase === 'sphere_warning' &&
            typeof world.titanusState.sphereX === 'number' &&
            typeof world.titanusState.sphereY === 'number' &&
            typeof world.titanusState.sphereStartedAt === 'number' &&
            typeof world.titanusState.sphereEndsAt === 'number'
          ) {
            const sx = world.titanusState.sphereX;
            const sy = world.titanusState.sphereY;
            if (
              Math.abs(sx - cam.x) <= viewHalfW + TITANUS_VISUAL_RADIUS * 1.5 &&
              Math.abs(sy - cam.y) <= viewHalfH + TITANUS_VISUAL_RADIUS * 1.5
            ) {
              draw25DTitanusPowerSphere(
                ctx,
                sx,
                sy,
                world.titanusState.sphereStartedAt,
                world.titanusState.sphereEndsAt,
                Date.now()
              );
            }
          }

          // 2.5D Painter's Algorithm Depth Sort (by Y coordinate) across visible Crystal Nodes, Star Bases, and Ships!
          type RenderableItem =
            | { kind: 'crystal'; y: number; base: StarBaseInstance }
            | { kind: 'base'; y: number; base: StarBaseInstance }
            | { kind: 'ship'; y: number; ship: ShipInstance };

          const renderQueue: RenderableItem[] = [];
          const baseMap = new Map<string, StarBaseInstance>();

          for (const base of world.bases) {
            if (typeof base.zoneId === 'number' && base.zoneId !== activeZoneId) {
              continue;
            }
            if (
              myBattleParticipantPlayerIds &&
              (!base.ownerId || !myBattleParticipantPlayerIds.has(base.ownerId))
            ) {
              continue;
            }
            const validCrystal = ensureValidBaseCrystalNodePosition({
              baseId: base.id,
              baseIndex: base.index,
              baseX: base.x,
              baseY: base.y,
              baseLevel: base.level,
              crystalNode: base.crystalNode,
            });
            if (validCrystal.repaired) {
              base.crystalNode = validCrystal.crystalNode;
            }
            baseMap.set(base.id, base);
            if (
              Math.abs(base.x - cam.x) <= viewHalfW + 600 &&
              Math.abs(base.y - cam.y) <= viewHalfH + 600
            ) {
              renderQueue.push({ kind: 'crystal', y: base.crystalNode.y, base });
              renderQueue.push({ kind: 'base', y: base.y, base });
            }
          }

          const serverNowForJump = Date.now();
          for (const ship of world.ships) {
            if (typeof ship.zoneId === 'number' && ship.zoneId !== activeZoneId) {
              continue;
            }
            if (
              myBattleParticipantPlayerIds &&
              (!ship.ownerId || !myBattleParticipantPlayerIds.has(ship.ownerId))
            ) {
              continue;
            }
            // En Modo Ausente las naves quedan 100% inactivas como si no existieran
            if (ship.ownerId && awayModeOwnerIds.has(ship.ownerId)) {
              continue;
            }
            // Tracking del Salto Galáctico (3s desaparecida + efecto de desaparición en origen + efecto de aparición en destino)
            const sJumpStart = typeof ship.jumpStartedAt === 'number' ? ship.jumpStartedAt : 0;
            const sAppearUntil =
              typeof ship.jumpAppearEffectUntil === 'number' ? ship.jumpAppearEffectUntil : 0;
            if (sJumpStart > 0 || sAppearUntil > serverNowForJump) {
              const existingJumpAnim = galacticJumpClientAnimState.get(ship.id);
              const spec = SHIP_CATALOG[ship.typeId];
              const shipRad = Math.max(22, (spec?.size || 20) * 1.35);
              const shipColor = '#38bdf8';
              if (!existingJumpAnim || (sJumpStart > 0 && existingJumpAnim.serverJumpStartedAt !== sJumpStart)) {
                const serverElapsed = sJumpStart > 0 ? Math.max(0, Math.min(GALACTIC_JUMP_DURATION_MS, serverNowForJump - sJumpStart)) : GALACTIC_JUMP_DURATION_MS;
                galacticJumpClientAnimState.set(ship.id, {
                  serverJumpStartedAt: sJumpStart || serverNowForJump,
                  clientJumpStartMs: nowMs - serverElapsed,
                  fromX: typeof ship.jumpingFromX === 'number' ? ship.jumpingFromX : ship.x,
                  fromY: typeof ship.jumpingFromY === 'number' ? ship.jumpingFromY : ship.y,
                  toX: typeof ship.jumpingToX === 'number' ? ship.jumpingToX : ship.x,
                  toY: typeof ship.jumpingToY === 'number' ? ship.jumpingToY : ship.y,
                  shipColor,
                  shipRadius: shipRad,
                  vanishBurstDone: false,
                  appearBurstDone: false,
                });
              } else {
                if (typeof ship.jumpingToX === 'number') existingJumpAnim.toX = ship.jumpingToX;
                if (typeof ship.jumpingToY === 'number') existingJumpAnim.toY = ship.jumpingToY;
                if (typeof ship.jumpingFromX === 'number') existingJumpAnim.fromX = ship.jumpingFromX;
                if (typeof ship.jumpingFromY === 'number') existingJumpAnim.fromY = ship.jumpingFromY;
              }
            }

            // Mientras la nave está en los 3 segundos de tránsito del Salto Galáctico, se desaparece del mapa
            const jumpAnim = galacticJumpClientAnimState.get(ship.id);
            const inClientJumpTransit =
              jumpAnim !== undefined &&
              nowMs - jumpAnim.clientJumpStartMs < GALACTIC_JUMP_DURATION_MS;
            if (isShipInGalacticJumpTransit(ship, serverNowForJump) || inClientJumpTransit) {
              continue;
            }

            const vis = visualShipState.get(ship.id);
            const sx = vis ? vis.x : ship.x;
            const sy = vis ? vis.y : ship.y;
            const sAngle = vis ? vis.angle : ship.angle;
            const cullPad = ship.isTitanus
              ? TITANUS_VISUAL_RADIUS * 1.4
              : ship.isBlessCarrier
              ? BLESS_SHIP_VISUAL_RADIUS * 1.4
              : ship.isBless2Carrier
              ? BLESS2_SHIP_VISUAL_RADIUS * 1.4
              : 0;
            if (
              Math.abs(sx - cam.x) <= viewHalfW + cullPad &&
              Math.abs(sy - cam.y) <= viewHalfH + cullPad
            ) {
              renderQueue.push({
                kind: 'ship',
                y: sy,
                ship: vis ? { ...ship, x: sx, y: sy, angle: sAngle } : ship,
              });
            }
          }

          renderQueue.sort((a, b) => {
            // Si una nave pirata está asentada robando una base (o volando sobre ella), siempre se dibuja ENCIMA de la base
            const aIsPirateOnTop =
              a.kind === 'ship' &&
              Boolean(
                a.ship.isPirate &&
                  (a.ship.pirateState === 'raiding_base' || a.ship.pirateStealStartedAt)
              );
            const bIsPirateOnTop =
              b.kind === 'ship' &&
              Boolean(
                b.ship.isPirate &&
                  (b.ship.pirateState === 'raiding_base' || b.ship.pirateStealStartedAt)
              );
            if (aIsPirateOnTop !== bIsPirateOnTop) {
              return aIsPirateOnTop ? 1 : -1;
            }
            if (Math.abs(a.y - b.y) < 1.5 && a.kind !== b.kind) {
              const rank = (k: RenderableItem['kind']) =>
                k === 'crystal' ? 0 : k === 'base' ? 1 : 2;
              return rank(a.kind) - rank(b.kind);
            }
            return a.y - b.y;
          });

          for (const item of renderQueue) {
            if (item.kind === 'crystal') {
              draw25DCrystalSettlement(ctx, item.base, nowMs);
            } else if (item.kind === 'base') {
              const b = item.base;
              const isMine = myId !== null && b.ownerId === myId;
              const isAlly =
                !isMine &&
                myId !== null &&
                b.ownerId !== null &&
                areOwnersAllied(myId, b.ownerId, alliances);
              const isSelected = selBaseId === b.id;
              const distFromMyBase =
                myBase && b.id !== myBase.id ? getDistanceBetweenPoints(myBase, b) : null;
              const hitAgeMs = nowMs - (baseLastImpactClientMs.get(b.id) ?? -9999);
              const hitFlashDurationMs = 235;
              let hitFlashIntensity = 0;
              if (!b.isDestroyed && b.energy > 0 && hitAgeMs >= 0 && hitAgeMs <= hitFlashDurationMs) {
                const tFlash = hitAgeMs / hitFlashDurationMs;
                const strobe = 0.84 + 0.16 * Math.cos(hitAgeMs * 0.11);
                hitFlashIntensity = Math.pow(1 - tFlash, 1.25) * strobe;
              }

              // Seguimiento del efecto de 3 segundos cuando se reconstruye el Puente Cilíndrico de Nanobots tras haber sido destruido
              const bridgeObj = b.crystalBridge;
              const isBridgeDestroyedNow = Boolean(
                bridgeObj && (bridgeObj.isDestroyed || bridgeObj.energy <= 0)
              );
              const serverRebuiltAt = bridgeObj?.rebuiltAt || 0;
              let brTrack = crystalBridgeClientAnimState.get(b.id);
              if (!brTrack) {
                const recentServerRebuild =
                  serverRebuiltAt > 0 && Math.abs(Date.now() - serverRebuiltAt) < 3200;
                brTrack = {
                  wasDestroyed: isBridgeDestroyedNow,
                  serverRebuiltAt,
                  clientRebuildStartMs: recentServerRebuild ? nowMs : null,
                  lastParticleBurstMs: 0,
                };
                crystalBridgeClientAnimState.set(b.id, brTrack);
              } else {
                if (
                  !isBridgeDestroyedNow &&
                  (brTrack.wasDestroyed ||
                    (serverRebuiltAt > 0 && serverRebuiltAt !== brTrack.serverRebuiltAt))
                ) {
                  brTrack.clientRebuildStartMs = nowMs;
                  brTrack.lastParticleBurstMs = 0;
                }
                brTrack.wasDestroyed = isBridgeDestroyedNow;
                brTrack.serverRebuiltAt = serverRebuiltAt;
              }

              if (
                brTrack.clientRebuildStartMs !== null &&
                nowMs - brTrack.clientRebuildStartMs < 3000 &&
                nowMs - brTrack.lastParticleBurstMs > 220
              ) {
                brTrack.lastParticleBurstMs = nowMs;
                const bridgeMid = getCrystalBridgeMidpoint(
                  b.x,
                  b.y,
                  b.crystalNode.x,
                  b.crystalNode.y
                );
                spawnParticles(bridgeMid.midX, bridgeMid.midY, 10, '#38bdf8', 95, 3.2);
                spawnParticles(bridgeMid.endX, bridgeMid.endY, 8, '#e0f2fe', 75, 2.8);
              }

              draw25DCrystalNanobotBridge(
                ctx,
                b,
                isMine,
                isAlly,
                nowMs,
                brTrack.clientRebuildStartMs
              );
              const baseOwnerClanName = (() => {
                if (!b.ownerId) return null;
                const ownerPlayer = world.players[b.ownerId];
                const foundClan = (world.clans || []).find(
                  (c) =>
                    (ownerPlayer?.clanId && c.id === ownerPlayer.clanId) ||
                    (Array.isArray(c.memberIds) && c.memberIds.includes(b.ownerId!))
                );
                return foundClan?.name || null;
              })();
              const normalBattleZoneLabel =
                !myActiveBattleRoomFrame && b.inBattleZone
                  ? (propsRef.current.lang || 'es') === 'en'
                    ? '⚔ IN BATTLE ZONE'
                    : '⚔ EN ZONA DE BATALLA'
                  : null;
              draw25DStarBase(
                ctx,
                b,
                isMine,
                isAlly,
                isSelected,
                nowMs,
                distFromMyBase,
                isMine ? selDefId : null,
                hitFlashIntensity,
                baseOwnerClanName,
                normalBattleZoneLabel
              );
              // Lógica de animación de 3 segundos de aparición de las Super Armas (combinación de rayos, destellos y plasma)
              // y efecto visual de disipación cuando termina el minuto de uso
              const isThisBaseInAwayMode =
                !b.isDestroyed && b.energy > 0 && isAwayModeDomeActive(b.awayModeUntil, serverNowForJump);
              let swTrack = superWeaponClientAnimState.get(b.id);
              if (!isThisBaseInAwayMode && b.activeSuperWeapon && !b.isDestroyed) {
                const liveSw = b.activeSuperWeapon;
                if (!swTrack || swTrack.sw.id !== liveSw.id || swTrack.sw.activatedAt !== liveSw.activatedAt) {
                  swTrack = {
                    sw: { ...liveSw },
                    clientStartMs: nowMs,
                    lastParticleBurstMs: 0,
                    dissipatingStartedMs: liveSw.phase === 'vanishing' ? nowMs : null,
                    dissipationBurstDone: false,
                  };
                  superWeaponClientAnimState.set(b.id, swTrack);
                } else {
                  const wasVanishing = swTrack.sw.phase === 'vanishing';
                  swTrack.sw = { ...liveSw };
                  if (liveSw.phase === 'vanishing' && !wasVanishing && swTrack.dissipatingStartedMs === null) {
                    swTrack.dissipatingStartedMs = nowMs;
                  }
                }
              } else if (swTrack && swTrack.dissipatingStartedMs === null) {
                swTrack.dissipatingStartedMs = nowMs;
                swTrack.sw = { ...swTrack.sw, phase: 'vanishing' };
              }

              if (!isThisBaseInAwayMode && swTrack && !b.isDestroyed) {
                const trackedSw = swTrack.sw;
                const swSpec = SUPER_WEAPON_CATALOG[trackedSw.typeId];
                const mountDist = 152;
                const mountX = b.x + Math.cos(trackedSw.mountAngleRad) * mountDist;
                const mountY = b.y + Math.sin(trackedSw.mountAngleRad) * mountDist;
                const serverNow = Date.now();
                const emergeElapsed = Math.max(0, serverNow - trackedSw.activatedAt);
                const isEmerging3s =
                  emergeElapsed < SUPER_WEAPON_EMERGENCE_MS || trackedSw.phase === 'emerging';
                const emergeProg = Math.max(
                  0,
                  Math.min(1, emergeElapsed / SUPER_WEAPON_EMERGENCE_MS)
                );

                // Si la Super Arma sigue presente o está dentro del efecto de disipación al terminar el minuto de uso
                const dissipationElapsed =
                  swTrack.dissipatingStartedMs !== null
                    ? Math.max(0, nowMs - swTrack.dissipatingStartedMs)
                    : trackedSw.phase === 'vanishing' || serverNow >= trackedSw.expiresAt
                    ? Math.max(0, serverNow - trackedSw.expiresAt)
                    : -1;
                const isDissipating = dissipationElapsed >= 0;

                if (b.activeSuperWeapon) {
                  draw25DBaseActiveSuperWeapon(ctx, b, b.activeSuperWeapon, serverNow);
                }

                // 1) ANIMACIÓN DE 3 SEGUNDOS DE APARICIÓN (luces y rayos de plasma estructurando la super arma progresivamente)
                if (isEmerging3s && !isDissipating && swSpec) {
                  const slideProg = Math.pow(emergeProg, 0.75);
                  const curSwX = b.x + (mountX - b.x) * (0.28 + 0.72 * slideProg);
                  const curSwY = b.y + (mountY - b.y) * (0.28 + 0.72 * slideProg);
                  // Eje vertical de estructuración de abajo (+44) hacia arriba (-98) durante los 3 segundos
                  const buildScanOffsetY = 44 - (44 - -98) * emergeProg;

                  if (nowMs - swTrack.lastParticleBurstMs > 95) {
                    swTrack.lastParticleBurstMs = nowMs;
                    spawnParticles(curSwX, curSwY + buildScanOffsetY, 7, swSpec.color, 118, 3.5);
                    spawnParticles(curSwX, curSwY + buildScanOffsetY, 5, '#ffffff', 140, 2.7);
                  }

                  ctx.save();
                  ctx.translate(curSwX, curSwY);
                  ctx.globalCompositeOperation = 'lighter';
                  const emergeWave = Math.sin(emergeProg * Math.PI);

                  // Rayos de plasma convergentes desde la periferia hacia el frente de ensamblaje (buildScanOffsetY)
                  for (let rIdx = 0; rIdx < 8; rIdx++) {
                    const ra = (rIdx * Math.PI) / 4 + nowMs * 0.0052;
                    const outerX = Math.cos(ra) * (54 + 30 * emergeWave);
                    const outerY = buildScanOffsetY + Math.sin(ra) * (24 + 18 * emergeWave);
                    const innerX = Math.cos(ra + 0.4) * (18 * (1 - emergeProg * 0.45));
                    const innerY = buildScanOffsetY + Math.sin(ra * 2) * 5;
                    ctx.strokeStyle = rIdx % 2 === 0 ? '#ffffff' : swSpec.secondaryColor;
                    ctx.lineWidth = (rIdx % 2 === 0 ? 3.2 : 2.2) * (0.55 + 0.45 * emergeWave);
                    ctx.beginPath();
                    ctx.moveTo(outerX, outerY);
                    ctx.quadraticCurveTo(
                      (outerX + innerX) * 0.5,
                      buildScanOffsetY - 12 * Math.sin(ra),
                      innerX,
                      innerY
                    );
                    ctx.stroke();
                  }

                  // Anillo de plasma de estructuración ascendiendo a lo largo de la silueta de la super arma
                  const ringRadius = SUPER_WEAPON_VISUAL_SIZE * (0.32 + 0.24 * Math.sin(emergeProg * Math.PI));
                  ctx.strokeStyle = swSpec.color;
                  ctx.lineWidth = 2.8;
                  ctx.beginPath();
                  ctx.ellipse(0, buildScanOffsetY, ringRadius, ringRadius * 0.34, 0, 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.restore();
                }

                // 2) EFECTO VISUAL DE DISIPACIÓN CUANDO TERMINA EL MINUTO DE USO
                if (isDissipating && swSpec) {
                  if (!swTrack.dissipationBurstDone) {
                    swTrack.dissipationBurstDone = true;
                    spawnParticles(mountX, mountY - 18, 22, swSpec.color, 155, 4.4);
                    spawnParticles(mountX, mountY - 18, 14, '#ffffff', 180, 3.4);
                  }
                  const dissProg = Math.max(
                    0,
                    Math.min(1, dissipationElapsed / SUPER_WEAPON_VANISH_FLASH_MS)
                  );
                  if (dissProg < 1) {
                    const dissAlpha = Math.max(0, 1 - Math.pow(dissProg, 1.2));
                    const dissRad = SUPER_WEAPON_VISUAL_SIZE * (0.4 + dissProg * 1.15);

                    ctx.save();
                    ctx.translate(mountX, mountY - 22);
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = dissAlpha;

                    // Onda expansiva de plasma y destellos de disipación
                    ctx.strokeStyle = swSpec.secondaryColor;
                    ctx.lineWidth = 4.2 * (1 - dissProg);
                    ctx.beginPath();
                    ctx.ellipse(0, 0, dissRad, dissRad * 0.76, 0, 0, Math.PI * 2);
                    ctx.stroke();

                    for (let dIdx = 0; dIdx < 12; dIdx++) {
                      const da = (dIdx * Math.PI) / 6 + dissProg * 1.25;
                      const dInner = dissRad * 0.25 * dissProg;
                      const dOuter = dissRad * (dIdx % 2 === 0 ? 1.3 : 0.9);
                      ctx.strokeStyle = dIdx % 2 === 0 ? '#ffffff' : swSpec.color;
                      ctx.lineWidth = 3.0 * (1 - dissProg);
                      ctx.beginPath();
                      ctx.moveTo(Math.cos(da) * dInner, Math.sin(da) * dInner);
                      ctx.lineTo(Math.cos(da) * dOuter, Math.sin(da) * dOuter);
                      ctx.stroke();
                    }

                    const dGrad = ctx.createRadialGradient(0, 0, 3, 0, 0, dissRad * 0.85);
                    dGrad.addColorStop(0, '#ffffff');
                    dGrad.addColorStop(0.4, swSpec.secondaryColor);
                    dGrad.addColorStop(0.75, swSpec.color);
                    dGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    ctx.fillStyle = dGrad;
                    ctx.beginPath();
                    ctx.arc(0, 0, dissRad * 0.85, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                  } else if (!b.activeSuperWeapon) {
                    superWeaponClientAnimState.delete(b.id);
                  }
                }
              }
            } else {
              const s = item.ship;
              const isMine = myId !== null && s.ownerId === myId;
              const isAlly =
                !isMine && myId !== null && areOwnersAllied(myId, s.ownerId, alliances);
              const isSelected = selShipIds.includes(s.id);
              const homeBase = baseMap.get(s.baseId);
              const crystalTarget =
                homeBase && SHIP_CATALOG[s.typeId].isHarvester
                  ? {
                      x: homeBase.crystalNode.x,
                      y: homeBase.crystalNode.y,
                      active:
                        !s.depositingStartedAt &&
                        (Boolean(s.miningStartedAt) ||
                          (s.cargoCrystals < s.cargoCapacity &&
                            Math.hypot(
                              homeBase.crystalNode.x - s.x,
                              homeBase.crystalNode.y - s.y
                            ) <= 105)) &&
                        homeBase.crystalNode.remaining > 0 &&
                        homeBase.crystalNode.depletedAt === null,
                    }
                  : undefined;

              const shipFlagId =
                homeBase?.flagId && (homeBase.flagShowOnShips ?? true)
                  ? homeBase.flagId
                  : null;
              draw25DShip(
                ctx,
                s,
                isMine,
                isAlly,
                isSelected,
                nowMs,
                crystalTarget,
                shipFlagId
              );
            }
          }

          // EFECTOS COMBINADOS DEL SALTO GALÁCTICO (Desaparición cuántica en punto de origen + Grieta cuántica y Aparición luminosa en destino a los 3 segundos)
          if (galacticJumpClientAnimState.size > 0) {
            for (const [shipId, jAnim] of galacticJumpClientAnimState.entries()) {
              const elapsedMs = Math.max(0, nowMs - jAnim.clientJumpStartMs);
              const totalAnimLifetimeMs =
                GALACTIC_JUMP_DURATION_MS + GALACTIC_JUMP_APPEAR_EFFECT_DURATION_MS;
              if (elapsedMs > totalAnimLifetimeMs + 200) {
                galacticJumpClientAnimState.delete(shipId);
                continue;
              }

              // 1) EFECTO DE DESAPARICIÓN EN EL PUNTO DE ORIGEN (0 ms .. 1400 ms): Implosión cuántica cian-fucsia con anillos colapsantes y pilar de fase
              if (elapsedMs <= GALACTIC_JUMP_VANISH_EFFECT_DURATION_MS) {
                if (!jAnim.vanishBurstDone) {
                  jAnim.vanishBurstDone = true;
                  if (
                    Math.abs(jAnim.fromX - cam.x) <= viewHalfW + 300 &&
                    Math.abs(jAnim.fromY - cam.y) <= viewHalfH + 300
                  ) {
                    spawnParticles(jAnim.fromX, jAnim.fromY, 16, '#38bdf8', 135, 3.8);
                    spawnParticles(jAnim.fromX, jAnim.fromY, 12, '#e879f9', 115, 3.3);
                    spawnParticles(jAnim.fromX, jAnim.fromY, 8, '#ffffff', 95, 2.8);
                  }
                }
                if (
                  Math.abs(jAnim.fromX - cam.x) <= viewHalfW + 240 &&
                  Math.abs(jAnim.fromY - cam.y) <= viewHalfH + 240
                ) {
                  const vProg = Math.max(
                    0,
                    Math.min(1, elapsedMs / GALACTIC_JUMP_VANISH_EFFECT_DURATION_MS)
                  );
                  const collapse = Math.pow(1 - vProg, 0.82);
                  const outerR = jAnim.shipRadius * (1.85 * collapse + 0.15);
                  const innerR = jAnim.shipRadius * (1.15 * collapse + 0.08);
                  const flashAlpha = Math.max(0, 1 - Math.pow(vProg, 1.15));

                  ctx.save();
                  ctx.translate(jAnim.fromX, jAnim.fromY);
                  ctx.globalCompositeOperation = 'lighter';
                  ctx.globalAlpha = flashAlpha;

                  // Resplandor de implosión cuántica
                  const vGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, outerR * 1.45);
                  vGrad.addColorStop(0, '#ffffff');
                  vGrad.addColorStop(0.32, '#38bdf8');
                  vGrad.addColorStop(0.68, '#d946ef');
                  vGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                  ctx.fillStyle = vGrad;
                  ctx.beginPath();
                  ctx.arc(0, 0, outerR * 1.45, 0, Math.PI * 2);
                  ctx.fill();

                  // Anillos elípticos colapsantes hacia el núcleo
                  ctx.strokeStyle = '#38bdf8';
                  ctx.lineWidth = 3.2 * (1 - vProg * 0.5);
                  ctx.beginPath();
                  ctx.ellipse(0, 0, outerR * 1.25, outerR * 0.72, vProg * 2.4, 0, Math.PI * 2);
                  ctx.stroke();

                  ctx.strokeStyle = '#f0abfc';
                  ctx.lineWidth = 2.4 * (1 - vProg * 0.4);
                  ctx.beginPath();
                  ctx.ellipse(0, 0, innerR * 1.1, innerR * 0.65, -vProg * 3.1, 0, Math.PI * 2);
                  ctx.stroke();

                  // Rayos convergentes hacia el vórtice de desaparición
                  for (let r = 0; r < 6; r++) {
                    const ang = (r * Math.PI) / 3 + vProg * 3.4;
                    const rStart = outerR * (1.55 - vProg * 0.65);
                    const rEnd = innerR * 0.25 * collapse;
                    ctx.strokeStyle = r % 2 === 0 ? '#e0f2fe' : '#f5d0fe';
                    ctx.lineWidth = 2.2 * collapse;
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(ang) * rStart, Math.sin(ang) * rStart);
                    ctx.lineTo(Math.cos(ang + 0.25) * rEnd, Math.sin(ang + 0.25) * rEnd);
                    ctx.stroke();
                  }

                  // Destello vertical de salto hiperespacial al desvanecerse
                  const pillarH = jAnim.shipRadius * (2.6 * (1 - vProg * 0.6));
                  const pillarW = Math.max(2.5, jAnim.shipRadius * 0.42 * collapse);
                  ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
                  ctx.beginPath();
                  ctx.ellipse(0, 0, pillarW, pillarH, 0, 0, Math.PI * 2);
                  ctx.fill();

                  ctx.restore();
                }
              }

              // 2) PRE-APERTURA DEL PORTAL EN EL PUNTO DE DESTINO (1700 ms .. 3000 ms): Vórtice cuántico anunciando la materialización
              if (elapsedMs >= 1700 && elapsedMs < GALACTIC_JUMP_DURATION_MS) {
                if (
                  Math.abs(jAnim.toX - cam.x) <= viewHalfW + 240 &&
                  Math.abs(jAnim.toY - cam.y) <= viewHalfH + 240
                ) {
                  const pProg =
                    (elapsedMs - 1700) / Math.max(1, GALACTIC_JUMP_DURATION_MS - 1700);
                  const portalR = jAnim.shipRadius * (0.35 + 0.95 * pProg);

                  ctx.save();
                  ctx.translate(jAnim.toX, jAnim.toY);
                  ctx.globalCompositeOperation = 'lighter';
                  ctx.globalAlpha = 0.25 + 0.7 * pProg;

                  ctx.strokeStyle = '#38bdf8';
                  ctx.lineWidth = 2.2;
                  ctx.setLineDash([6, 4]);
                  ctx.beginPath();
                  ctx.arc(0, 0, portalR, nowMs * 0.006, nowMs * 0.006 + Math.PI * 2);
                  ctx.stroke();
                  ctx.setLineDash([]);

                  const pGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, portalR);
                  pGrad.addColorStop(0, '#ffffff');
                  pGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.55)');
                  pGrad.addColorStop(1, 'rgba(217, 70, 239, 0)');
                  ctx.fillStyle = pGrad;
                  ctx.beginPath();
                  ctx.arc(0, 0, portalR, 0, Math.PI * 2);
                  ctx.fill();

                  ctx.restore();
                }
              }

              // 3) EFECTO DE APARICIÓN EN EL PUNTO DE DESTINO (3000 ms .. 4400 ms): Explosión luminosa de materialización combinada con ondas expansivas y rayos
              if (
                elapsedMs >= GALACTIC_JUMP_DURATION_MS &&
                elapsedMs <= totalAnimLifetimeMs
              ) {
                if (!jAnim.appearBurstDone) {
                  jAnim.appearBurstDone = true;
                  if (
                    Math.abs(jAnim.toX - cam.x) <= viewHalfW + 320 &&
                    Math.abs(jAnim.toY - cam.y) <= viewHalfH + 320
                  ) {
                    spawnParticles(jAnim.toX, jAnim.toY, 20, '#38bdf8', 155, 4.1);
                    spawnParticles(jAnim.toX, jAnim.toY, 14, '#e879f9', 135, 3.6);
                    spawnParticles(jAnim.toX, jAnim.toY, 10, '#ffffff', 170, 3.1);
                  }
                }
                if (
                  Math.abs(jAnim.toX - cam.x) <= viewHalfW + 260 &&
                  Math.abs(jAnim.toY - cam.y) <= viewHalfH + 260
                ) {
                  const aProg = Math.max(
                    0,
                    Math.min(
                      1,
                      (elapsedMs - GALACTIC_JUMP_DURATION_MS) /
                        GALACTIC_JUMP_APPEAR_EFFECT_DURATION_MS
                    )
                  );
                  const aAlpha = Math.max(0, 1 - Math.pow(aProg, 1.2));
                  const waveR = jAnim.shipRadius * (0.55 + aProg * 2.15);

                  ctx.save();
                  ctx.translate(jAnim.toX, jAnim.toY);
                  ctx.globalCompositeOperation = 'lighter';
                  ctx.globalAlpha = aAlpha;

                  // Doble onda expansiva cuántica (cian + fucsia)
                  ctx.strokeStyle = '#38bdf8';
                  ctx.lineWidth = 3.8 * (1 - aProg * 0.65);
                  ctx.beginPath();
                  ctx.arc(0, 0, waveR, 0, Math.PI * 2);
                  ctx.stroke();

                  ctx.strokeStyle = '#f0abfc';
                  ctx.lineWidth = 2.6 * (1 - aProg * 0.55);
                  ctx.beginPath();
                  ctx.ellipse(0, 0, waveR * 1.18, waveR * 0.68, aProg * 2.2, 0, Math.PI * 2);
                  ctx.stroke();

                  // Destellos radiales de salida del hiperespacio
                  for (let k = 0; k < 8; k++) {
                    const ka = (k * Math.PI) / 4 - aProg * 1.4;
                    const rIn = waveR * 0.25 * aProg;
                    const rOut = waveR * (k % 2 === 0 ? 1.28 : 0.92);
                    ctx.strokeStyle = k % 2 === 0 ? '#ffffff' : '#7dd3fc';
                    ctx.lineWidth = 2.6 * (1 - aProg);
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(ka) * rIn, Math.sin(ka) * rIn);
                    ctx.lineTo(Math.cos(ka) * rOut, Math.sin(ka) * rOut);
                    ctx.stroke();
                  }

                  // Halo central incandescente de materialización
                  const aGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, waveR * 0.9);
                  aGrad.addColorStop(0, '#ffffff');
                  aGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.78)');
                  aGrad.addColorStop(0.7, 'rgba(217, 70, 239, 0.42)');
                  aGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                  ctx.fillStyle = aGrad;
                  ctx.beginPath();
                  ctx.arc(0, 0, waveR * 0.9, 0, Math.PI * 2);
                  ctx.fill();

                  ctx.restore();
                }
              }
            }
          }

          // Renderizar las pequeñas naves transportadoras de defensas de Bless (solo si NO se está dentro de una Sala de Batalla)
          if (
            !myActiveBattleRoomFrame &&
            world.blessState?.couriers &&
            world.blessState.couriers.length > 0
          ) {
            for (const courier of world.blessState.couriers) {
              if (
                Math.abs(courier.x - cam.x) <= viewHalfW + 180 &&
                Math.abs(courier.y - cam.y) <= viewHalfH + 180
              ) {
                draw25DBlessDefenseCourier(ctx, courier, Date.now());
              }
            }
          }

          // Renderizar las navecitas de recompensas de Ranking de "Bless 2" (solo si NO se está dentro de una Sala de Batalla)
          if (
            !myActiveBattleRoomFrame &&
            world.bless2State?.couriers &&
            world.bless2State.couriers.length > 0
          ) {
            for (const courier of world.bless2State.couriers) {
              if (
                Math.abs(courier.x - cam.x) <= viewHalfW + 180 &&
                Math.abs(courier.y - cam.y) <= viewHalfH + 180
              ) {
                draw25DBless2RewardCourier(ctx, courier, Date.now());
              }
            }
          }

          // Interactive Defense Placement / Relocation Range & Non-Overlapping Preview Overlay
          if (curDefMode && myBase && !myBase.isDestroyed && curState === 'playing') {
            const caps = getBaseCapacities(myBase.level);
            const spec = DEFENSE_CATALOG[curDefMode.typeId];
            ctx.save();
            // Allowed defense range ring [72u .. caps.maxDefenseRadius]
            ctx.fillStyle = 'rgba(56, 189, 248, 0.04)';
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
            ctx.lineWidth = Math.max(1.5, 2 / cam.zoom);
            ctx.setLineDash([12 / cam.zoom, 6 / cam.zoom]);
            ctx.beginPath();
            ctx.arc(myBase.x, myBase.y, caps.maxDefenseRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
            ctx.beginPath();
            ctx.arc(myBase.x, myBase.y, MIN_FREE_DEFENSE_RADIUS, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            // Draw physical size footprint around each existing defense so user sees non-overlapping clearance
            for (const def of myBase.defenses) {
              if (curDefMode.mode === 'relocate' && def.id === curDefMode.defenseId) continue;
              const dDist = Math.max(
                MIN_FREE_DEFENSE_RADIUS,
                def.distance || (def.placement === 'attached' ? 88 : 138)
              );
              const dx = myBase.x + Math.cos(def.angleRad) * dDist;
              const dy = myBase.y + Math.sin(def.angleRad) * dDist;
              const defRad = getDefenseSpacingRadius(def.typeId);
              ctx.strokeStyle = 'rgba(248, 113, 113, 0.42)';
              ctx.lineWidth = Math.max(1, 1.2 / cam.zoom);
              ctx.beginPath();
              ctx.arc(dx, dy, defRad, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Compute live non-overlapping placement position at mouse cursor
            if (hasMouseInCanvas) {
              const rawAngle = Math.atan2(mouseWorldY - myBase.y, mouseWorldX - myBase.x);
              const rawDist = Math.hypot(mouseWorldX - myBase.x, mouseWorldY - myBase.y);
              const resolved = resolveNonOverlappingDefensePolar({
                typeId: curDefMode.typeId,
                desiredAngleRad: rawAngle,
                desiredDistance: rawDist,
                maxDefenseRadius: caps.maxDefenseRadius,
                existingDefenses: myBase.defenses,
                excludeDefenseId:
                  curDefMode.mode === 'relocate' ? curDefMode.defenseId : undefined,
              });
              const previewX = myBase.x + Math.cos(resolved.angleRad) * resolved.distance;
              const previewY = myBase.y + Math.sin(resolved.angleRad) * resolved.distance;
              const mySizeRad = getDefenseSpacingRadius(curDefMode.typeId);

              ctx.fillStyle = `${spec.color}44`;
              ctx.strokeStyle = '#22c55e';
              ctx.lineWidth = Math.max(1.8, 2.2 / cam.zoom);
              ctx.beginPath();
              ctx.arc(previewX, previewY, mySizeRad, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = '#ffffff';
              ctx.font = `700 ${Math.max(10, Math.round(11 / cam.zoom))}px "Space Grotesk", sans-serif`;
              ctx.textAlign = 'center';
              ctx.fillText(
                `${spec.name} · ${resolved.distance} u`,
                previewX,
                previewY - mySizeRad - 8 / cam.zoom
              );
            }
            ctx.restore();
          }

          // Interactive Flag Placement Preview on the Star Base when flagPlacementMode is active
          const curFlagMode = propsRef.current.flagPlacementMode;
          if (curFlagMode && myBase && !myBase.isDestroyed && curState === 'playing') {
            ctx.save();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
            ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
            ctx.lineWidth = Math.max(1.6, 2.2 / cam.zoom);
            ctx.setLineDash([8 / cam.zoom, 5 / cam.zoom]);
            ctx.beginPath();
            ctx.arc(myBase.x, myBase.y, 156, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);

            if (hasMouseInCanvas) {
              const rawOx = mouseWorldX - myBase.x;
              const rawOy = mouseWorldY - myBase.y;
              const dist = Math.hypot(rawOx, rawOy);
              const maxBaseRadius = 152;
              const scale = dist > maxBaseRadius ? maxBaseRadius / dist : 1;
              const prevX = myBase.x + rawOx * scale;
              const prevY = myBase.y + rawOy * scale;

              ctx.save();
              ctx.translate(prevX, prevY);
              ctx.scale(1, 0.85);
              drawCountryFlagOnCanvas(ctx, curFlagMode, 0, 0, 44, 29, {
                surfaceAdhered: true,
                alpha: 0.9,
              });
              ctx.restore();
            }
            ctx.restore();
          }

          // Interactive Patrol (Vigilar [V]) Range Preview (max 400 u)
          if (curCommandMode === 'patrol' && selShipIds.length > 0 && curState === 'playing') {
            const mySelShips = world.ships.filter(
              (s) => s.energy > 0 && s.ownerId === myId && selShipIds.includes(s.id)
            );
            if (mySelShips.length > 0) {
              const avgX =
                mySelShips.reduce((acc, s) => acc + s.x, 0) / mySelShips.length;
              const avgY =
                mySelShips.reduce((acc, s) => acc + s.y, 0) / mySelShips.length;
              ctx.save();
              ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
              ctx.fillStyle = 'rgba(16, 185, 129, 0.04)';
              ctx.lineWidth = Math.max(1.5, 2 / cam.zoom);
              ctx.setLineDash([10 / cam.zoom, 6 / cam.zoom]);
              ctx.beginPath();
              ctx.arc(avgX, avgY, MAX_PATROL_DISTANCE, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              if (hasMouseInCanvas) {
                const rawDx = mouseWorldX - avgX;
                const rawDy = mouseWorldY - avgY;
                const rawLen = Math.hypot(rawDx, rawDy);
                const clampedLen = Math.min(MAX_PATROL_DISTANCE, Math.max(45, rawLen));
                const dirX = rawLen > 1 ? rawDx / rawLen : 1;
                const dirY = rawLen > 1 ? rawDy / rawLen : 0;
                const endX = avgX + dirX * clampedLen;
                const endY = avgY + dirY * clampedLen;

                ctx.strokeStyle = '#10b981';
                ctx.beginPath();
                ctx.moveTo(avgX, avgY);
                ctx.lineTo(endX, endY);
                ctx.stroke();
                ctx.setLineDash([]);

                ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
                ctx.beginPath();
                ctx.arc(endX, endY, 14 / cam.zoom, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = '#a7f3d0';
                ctx.font = `700 ${Math.max(10, Math.round(11 / cam.zoom))}px "Space Grotesk", sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(
                  `Vigilar ${Math.round(clampedLen)} u / ${MAX_PATROL_DISTANCE} u (24h)`,
                  endX,
                  endY - 18 / cam.zoom
                );
              }
              ctx.restore();
            }
          }
        }

        // Renderizar los Super Rayos de Plasma Azul y Blanco del Cañón Grande de Titanus con interpolación suave a 60fps (solo en el canal del mapa abierto)
        if (
          !myActiveBattleRoomFrame &&
          world.titanusState?.superRays &&
          world.titanusState.superRays.length > 0
        ) {
          const activeRayIds = new Set<string>();
          for (const sRay of world.titanusState.superRays) {
            activeRayIds.add(sRay.id);
            let visRay = visualSuperRayState.get(sRay.id);
            if (!visRay || Math.hypot(sRay.x - visRay.x, sRay.y - visRay.y) > 420) {
              visRay = {
                x: sRay.x,
                y: sRay.y,
                spawnedClientMs: nowMs,
                firstBaseImpactClientMs:
                  typeof sRay.firstBaseImpactAt === 'number' && sRay.firstBaseImpactAt > 0
                    ? nowMs
                    : null,
              };
              visualSuperRayState.set(sRay.id, visRay);
            } else if (cam.hitstopSec <= 0) {
              if (
                visRay.firstBaseImpactClientMs === null &&
                typeof sRay.firstBaseImpactAt === 'number' &&
                sRay.firstBaseImpactAt > 0
              ) {
                visRay.firstBaseImpactClientMs = nowMs;
              }
              const rayElapsedMs = Math.max(0, nowMs - visRay.spawnedClientMs);
              const firstBaseHitElapsedMs =
                visRay.firstBaseImpactClientMs !== null
                  ? Math.max(0, nowMs - visRay.firstBaseImpactClientMs)
                  : null;
              const spd = getTitanusSuperRaySpeedAtElapsedMs(rayElapsedMs, firstBaseHitElapsedMs);
              const rayPosAlpha = 1 - Math.exp(-16 * dt);
              visRay.x += Math.cos(sRay.angle) * spd * dt;
              visRay.y += Math.sin(sRay.angle) * spd * dt;
              visRay.x += (sRay.x - visRay.x) * rayPosAlpha;
              visRay.y += (sRay.y - visRay.y) * rayPosAlpha;
            }
            if (
              Math.abs(visRay.x - cam.x) <= viewHalfW + sRay.radius * 3.5 &&
              Math.abs(visRay.y - cam.y) <= viewHalfH + sRay.radius * 3.5
            ) {
              draw25DTitanusSuperRay(ctx, { ...sRay, x: visRay.x, y: visRay.y }, nowMs);
            }
          }
          if (visualSuperRayState.size > world.titanusState.superRays.length + 10) {
            for (const k of visualSuperRayState.keys()) {
              if (!activeRayIds.has(k)) visualSuperRayState.delete(k);
            }
          }
        } else if (visualSuperRayState.size > 0) {
          visualSuperRayState.clear();
        }

        // Render Global Atomic Plasma Comet & Expanding Pure Plasma Energy Dome (visible anywhere on map even if shooter base is off-screen)
        for (const b of world.bases) {
          if (b.activeSuperWeapon && b.activeSuperWeapon.typeId === 'atomic_plasma') {
            const apSw = b.activeSuperWeapon;
            draw25DAtomicPlasmaGlobalEffects(ctx, b, apSw, nowMs);

            if (curState === 'playing' && apSw.atomicPlasmaState === 'expanding') {
              const lastPulseAt = lastAtomicDomePulseAtByBaseId.get(b.id) ?? 0;
              if (nowMs - lastPulseAt >= 1220) {
                lastAtomicDomePulseAtByBaseId.set(b.id, nowMs);
                const domeX = apSw.atomicPlasmaTargetX ?? b.x;
                const domeY = apSw.atomicPlasmaTargetY ?? b.y;
                const maxDomeR =
                  apSw.atomicPlasmaMaxDomeRadius || ATOMIC_PLASMA_MAX_DOME_RADIUS;
                const progress01 = Math.max(
                  0,
                  Math.min(1, (apSw.atomicPlasmaDomeRadius || 0) / Math.max(1, maxDomeR))
                );
                const spatial = soundEngine.computeSpatialParams(
                  domeX,
                  domeY,
                  cam.x,
                  cam.y,
                  cam.zoom,
                  width,
                  36000
                );
                if (spatial.gain > 0) {
                  soundEngine.playAtomicPlasmaDomePulse(spatial, progress01);
                }
              }
            } else if (lastAtomicDomePulseAtByBaseId.has(b.id)) {
              lastAtomicDomePulseAtByBaseId.delete(b.id);
            }
          }
        }

        // Render Volumetric 2.5D Combat FX using client-relative elapsed time (immune to multi-PC clock skew)
        if (useResilientShotPool) {
          const cullMarginX = viewHalfW + 900;
          const cullMarginY = viewHalfH + 900;
          for (const entry of rafagasActiveFxPool.values()) {
            const fx = entry.fx;
            const minFxX = Math.min(fx.fromX, fx.toX);
            const maxFxX = Math.max(fx.fromX, fx.toX);
            const minFxY = Math.min(fx.fromY, fx.toY);
            const maxFxY = Math.max(fx.fromY, fx.toY);
            if (
              maxFxX < cam.x - cullMarginX ||
              minFxX > cam.x + cullMarginX ||
              maxFxY < cam.y - cullMarginY ||
              minFxY > cam.y + cullMarginY
            ) {
              continue;
            }
            const elapsedOnClient = Math.max(0, nowMs - entry.clientStartMs);
            draw25DCombatFX(ctx, fx, fx.timestamp + elapsedOnClient);
          }
        } else {
          const cullMarginX = viewHalfW + 900;
          const cullMarginY = viewHalfH + 900;
          for (const fx of world.recentCombatFX) {
            const minFxX = Math.min(fx.fromX, fx.toX);
            const maxFxX = Math.max(fx.fromX, fx.toX);
            const minFxY = Math.min(fx.fromY, fx.toY);
            const maxFxY = Math.max(fx.fromY, fx.toY);
            if (
              maxFxX < cam.x - cullMarginX ||
              minFxX > cam.x + cullMarginX ||
              maxFxY < cam.y - cullMarginY ||
              minFxY > cam.y + cullMarginY
            ) {
              continue;
            }
            const clientStart = fxClientStartMap.get(fx.id) ?? nowMs;
            const elapsedOnClient = Math.max(0, nowMs - clientStart);
            if ((world.arregloDisparosEnabled || world.websocket3Enabled) && elapsedOnClient > 1100) {
              continue;
            }
            draw25DCombatFX(ctx, fx, fx.timestamp + elapsedOnClient);
          }
        }

        // Limpieza automática de memoria y cachés del cliente en tiempo real cuando Configuración HTTPS está activa
        // Purga únicamente registros de naves destruidas y efectos ya expirados sin afectar jamás disparos ni combates en curso
        if (httpsConfigActive && world.httpsConfig?.autoMemoryCleanupEnabled !== false) {
          const httpsTuning = computeHttpsNginxRuntimeTuning(world.httpsConfig);
          if (
            httpsTuning.memoryCleanupIntervalMs > 0 &&
            nowMs - lastHttpsClientMemCleanupMs >= httpsTuning.memoryCleanupIntervalMs
          ) {
            lastHttpsClientMemCleanupMs = nowMs;
            const liveShipIds = new Set<string>();
            for (let si = 0; si < world.ships.length; si++) {
              const s = world.ships[si];
              if (s.energy > 0) liveShipIds.add(s.id);
            }
            pruneStaleMapEntriesByActiveIds(visualShipState, liveShipIds);
            pruneStaleMapEntriesByActiveIds(shipThrusterAudioState, liveShipIds);
            pruneExpiredTimestampMap(baseLastImpactClientMs, nowMs, 6_000);

            const protectedFxIds = new Set<string>(rafagasActiveFxPool.keys());
            for (let fi = 0; fi < world.recentCombatFX.length; fi++) {
              protectedFxIds.add(world.recentCombatFX[fi].id);
            }
            pruneExpiredTimestampMap(fxClientStartMap, nowMs, 5_000, protectedFxIds);
            pruneExpiredTimestampMap(rafagasSeenFxTimestamps, nowMs, 6_000, protectedFxIds);

            if (seenFxIds.size > 300) {
              for (const id of seenFxIds) {
                if (!protectedFxIds.has(id) && !fxClientStartMap.has(id)) {
                  seenFxIds.delete(id);
                }
              }
            }
            if (fxImpactSpawnedIds.size > 300) {
              for (const id of fxImpactSpawnedIds) {
                if (!protectedFxIds.has(id) && !fxClientStartMap.has(id)) {
                  fxImpactSpawnedIds.delete(id);
                }
              }
            }
          }
        }

        // Si websocket3 está activo, sincronizar Worker 2 (Simulación) y Worker 3 (OffscreenCanvas)
        if (world.websocket3Enabled) {
          const ws3Out = getSharedWebsocket3Coordinator().stepFrame({
            dtSec: dt,
            nowMs: Date.now(),
            camX: cam.x,
            camY: cam.y,
            zoom: renderZoom,
            canvasWidth: width,
            canvasHeight: height,
          });
          if (ws3Out.offscreenBitmap) {
            ctx.save();
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.drawImage(ws3Out.offscreenBitmap, 0, 0, width, height);
            ctx.restore();
          }
        }

        // Update & Render Pooled Particles
        for (let i = 0; i < MAX_PARTICLES_POOL; i++) {
          const p = particles[i];
          if (!p.active) continue;
          if (cam.hitstopSec <= 0) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
          }
          if (p.life <= 0) {
            p.active = false;
            continue;
          }
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore(); // Exit World Space

      // Draw Tactical Mouse Selection Box (Screen Space) when dragging with mouse
      if (isDragging && dragMoved && dragMode === 'box' && curState === 'playing') {
        const rect = canvas.getBoundingClientRect();
        const x0 = dragStartX - rect.left;
        const y0 = dragStartY - rect.top;
        const x1 = dragCurrentX - rect.left;
        const y1 = dragCurrentY - rect.top;
        const bx = Math.min(x0, x1);
        const by = Math.min(y0, y1);
        const bw = Math.abs(x1 - x0);
        const bh = Math.abs(y1 - y0);

        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 4]);
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeRect(bx, by, bw, bh);
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Draw Red Circle ("circulito rojo en el mouse") when Atacar [F] mode is active
      if (curCommandMode === 'attack_move' && curState === 'playing') {
        ctx.save();
        const pulse = 1 + Math.sin(nowMs * 0.01) * 0.1;
        const r = 15 * pulse;
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(mouseScreenX, mouseScreenY, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(mouseScreenX, mouseScreenY, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Animated Luminous Red Crosshair ("mira animada roja lumínica") when Atomic Plasma is selected for aiming
      if (propsRef.current.atomicPlasmaAimingMode && curState === 'playing' && hasMouseInCanvas) {
        ctx.save();
        const rot = nowMs * 0.0028;
        const pulse = 1 + Math.sin(nowMs * 0.012) * 0.1;
        const outerR = 30 * pulse;
        const innerR = 14 * (2 - pulse * 0.9);

        // Resplandor rojo lumínico radial
        const glow = ctx.createRadialGradient(
          mouseScreenX,
          mouseScreenY,
          2,
          mouseScreenX,
          mouseScreenY,
          outerR * 1.55
        );
        glow.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        glow.addColorStop(0.25, 'rgba(239, 68, 68, 0.65)');
        glow.addColorStop(0.65, 'rgba(220, 38, 38, 0.25)');
        glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(mouseScreenX, mouseScreenY, outerR * 1.55, 0, Math.PI * 2);
        ctx.fill();

        // 4 arcos exteriores giratorios rojos lumínicos
        ctx.strokeStyle = '#ff2a4d';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = activeGfxProfile.enableGlowShadows ? 14 : 0;
        ctx.lineWidth = 3.2;
        for (let i = 0; i < 4; i++) {
          const a0 = rot + (i * Math.PI) / 2 + 0.18;
          const a1 = a0 + Math.PI / 2 - 0.36;
          ctx.beginPath();
          ctx.arc(mouseScreenX, mouseScreenY, outerR, a0, a1);
          ctx.stroke();
        }

        // Anillo interior contrarrotatorio
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(mouseScreenX, mouseScreenY, innerR, -rot * 1.6, -rot * 1.6 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Líneas de mira en cruz lumínicas
        ctx.strokeStyle = '#ff3b5c';
        ctx.lineWidth = 2.4;
        const gap = 8;
        const arm = outerR + 12;
        ctx.beginPath();
        ctx.moveTo(mouseScreenX - arm, mouseScreenY);
        ctx.lineTo(mouseScreenX - gap, mouseScreenY);
        ctx.moveTo(mouseScreenX + gap, mouseScreenY);
        ctx.lineTo(mouseScreenX + arm, mouseScreenY);
        ctx.moveTo(mouseScreenX, mouseScreenY - arm);
        ctx.lineTo(mouseScreenX, mouseScreenY - gap);
        ctx.moveTo(mouseScreenX, mouseScreenY + gap);
        ctx.lineTo(mouseScreenX, mouseScreenY + arm);
        ctx.stroke();

        // Punto central incandescente
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mouseScreenX, mouseScreenY, 3.6, 0, Math.PI * 2);
        ctx.fill();

        // Etiqueta compacta de coordenadas de impacto
        const aimWorldPt = screenToWorld(
          mouseScreenX + canvas.getBoundingClientRect().left,
          mouseScreenY + canvas.getBoundingClientRect().top
        );
        ctx.shadowBlur = 0;
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fecaca';
        ctx.fillText(
          `☢️ ATOMIC PLASMA [${Math.round(aimWorldPt.x)}, ${Math.round(aimWorldPt.y)}]`,
          mouseScreenX,
          mouseScreenY + outerR + 24
        );
        ctx.restore();
      }

      // Draw Quantum Portal Reticle when Salto Galáctico (Salto G) targeting mode is active
      if (curCommandMode === 'galactic_jump' && curState === 'playing' && hasMouseInCanvas) {
        ctx.save();
        const rot = nowMs * 0.0035;
        const pulse = 1 + Math.sin(nowMs * 0.011) * 0.1;
        const outerR = 26 * pulse;
        const innerR = 13 * (2 - pulse * 0.9);

        const glow = ctx.createRadialGradient(
          mouseScreenX,
          mouseScreenY,
          2,
          mouseScreenX,
          mouseScreenY,
          outerR * 1.6
        );
        glow.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        glow.addColorStop(0.3, 'rgba(56, 189, 248, 0.65)');
        glow.addColorStop(0.68, 'rgba(217, 70, 239, 0.28)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(mouseScreenX, mouseScreenY, outerR * 1.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 4; i++) {
          const a0 = rot + (i * Math.PI) / 2 + 0.16;
          const a1 = a0 + Math.PI / 2 - 0.32;
          ctx.beginPath();
          ctx.arc(mouseScreenX, mouseScreenY, outerR, a0, a1);
          ctx.stroke();
        }

        ctx.strokeStyle = '#f0abfc';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(mouseScreenX, mouseScreenY, innerR, -rot * 1.7, -rot * 1.7 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mouseScreenX, mouseScreenY, 3.4, 0, Math.PI * 2);
        ctx.fill();

        const selectedCount = Math.min(GALACTIC_JUMP_MAX_SHIPS, propsRef.current.selectedShipIds.length);
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#bae6fd';
        ctx.fillText(
          `⚡ SALTO G · 3s (${selectedCount}/${GALACTIC_JUMP_MAX_SHIPS} naves)`,
          mouseScreenX,
          mouseScreenY + outerR + 20
        );
        ctx.restore();
      }

      ctx.restore(); // Exit DPR scale

      const frameTotalMs = Math.max(0.05, performance.now() - frameStartPerfMs);
      const renderStepMs = Math.max(0.02, frameTotalMs - diagMovementEwmaMs);
      diagFrameExecEwmaMs = diagFrameExecEwmaMs * 0.82 + frameTotalMs * 0.18;
      diagRenderEwmaMs = diagRenderEwmaMs * 0.82 + renderStepMs * 0.18;

      if (nowMs - diagLastEmitAtMs >= 320) {
        diagLastEmitAtMs = nowMs;
        const winAny = window as unknown as {
          __BLESS_LAST_ACTIVE_SHIPS__?: number;
          __BLESS_LAST_MOVING_SHIPS__?: number;
        };
        propsRef.current.onFrameDiagnostics?.({
          realFps: Number(Math.min(targetFps, Math.max(1, diagRealFpsEwma)).toFixed(1)),
          frameExecutionTimeMs: Number(diagFrameExecEwmaMs.toFixed(2)),
          activeShipsCount: winAny.__BLESS_LAST_ACTIVE_SHIPS__ ?? 0,
          movingShipsCount: winAny.__BLESS_LAST_MOVING_SHIPS__ ?? 0,
          movementProcessingTimeMs: Number(diagMovementEwmaMs.toFixed(2)),
          renderingTimeMs: Number(diagRenderEwmaMs.toFixed(2)),
        });
      }
    };

    animId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      window.visualViewport?.removeEventListener('resize', updateSize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('dblclick', handleDoubleClick);
      canvas.removeEventListener('contextmenu', handleContextMenu);
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, [cameraRef, worldRef]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#040711]">
      <canvas
        ref={canvasRef}
        data-testid="galaxy-canvas"
        className={`block w-full h-full ${
          commandMode === 'attack_move' ||
          commandMode === 'galactic_jump' ||
          atomicPlasmaAimingMode
            ? 'cursor-none'
            : 'cursor-crosshair'
        }`}
      />
    </div>
  );
};
