import {
  CombatEventFXLike,
  Worker2SimulatedProjectile,
  getWebsocket3MultithreadArchitectureSpec,
} from './rules';

export interface Websocket3WorkerTelemetry {
  active: boolean;
  offscreenCanvasSupported: boolean;
  offscreenLayerActive: boolean;
  worker1PacketsProcessed: number;
  worker1DuplicatesDropped: number;
  worker1ReconnectCount: number;
  worker2SimTicks: number;
  worker2ActiveProjectiles: number;
  worker2SpatialCells: number;
  worker3FramesRendered: number;
  lastUpdatedMs: number;
}

export interface Websocket3SimSnapshotOutput {
  interpolatedPositions: Map<string, { x: number; y: number; angle: number }>;
  activeProjectiles: Worker2SimulatedProjectile[];
  offscreenBitmap: ImageBitmap | null;
  telemetry: Websocket3WorkerTelemetry;
}

const WORKER_1_COMMUNICATIONS_CODE = `
  let seenSeqs = new Set();
  let packetsProcessed = 0;
  let duplicatesDropped = 0;
  let reconnectCount = 0;

  self.onmessage = function(e) {
    const msg = e.data;
    if (!msg) return;

    if (msg.cmd === 'INGEST_RAW_JSON' || msg.cmd === 'INGEST_PACKET') {
      let parsed = msg.packet;
      if (typeof msg.rawJson === 'string') {
        try {
          parsed = JSON.parse(msg.rawJson);
        } catch (err) {
          return;
        }
      }
      if (!parsed || typeof parsed !== 'object') return;

      const pktType = String(parsed.type || '');
      const seqNum = typeof parsed.seq === 'number'
        ? parsed.seq
        : typeof parsed.tick === 'number'
        ? parsed.tick
        : typeof parsed.timestamp === 'number'
        ? parsed.timestamp
        : Date.now();
      const shipCount = Array.isArray(parsed.ships) ? parsed.ships.length : 0;
      const fxCount = Array.isArray(parsed.recentCombatFX) ? parsed.recentCombatFX.length : 0;
      const dedupKey = pktType + ':' + seqNum + ':' + shipCount + ':' + fxCount;

      if (seenSeqs.has(dedupKey)) {
        duplicatesDropped++;
        return;
      }
      seenSeqs.add(dedupKey);
      if (seenSeqs.size > 512) {
        const first = seenSeqs.values().next().value;
        if (first !== undefined) seenSeqs.delete(first);
      }
      packetsProcessed++;

      // Preparar estado ligero para Worker 2 (Simulación y Movimiento)
      const simShips = Array.isArray(parsed.ships)
        ? parsed.ships.map(function(s) {
            return {
              id: s.id,
              ownerId: s.ownerId,
              x: Number(s.x) || 0,
              y: Number(s.y) || 0,
              targetX: Number(s.targetX ?? s.x) || 0,
              targetY: Number(s.targetY ?? s.y) || 0,
              angle: Number(s.angle) || 0,
              speed: Number(s.speed) || 95,
              energy: Number(s.energy) || 0,
              maxEnergy: Number(s.maxEnergy) || 100,
              isMoving: Boolean(s.isMoving),
              lastAttackerShipId: s.lastAttackerShipId,
              lastUnderFireAt: s.lastUnderFireAt
            };
          })
        : [];

      const simFx = Array.isArray(parsed.recentCombatFX)
        ? parsed.recentCombatFX
        : [];

      self.postMessage({
        type: 'WORKER1_PREPARED_STATE',
        packetType: pktType,
        sequenceId: seqNum,
        simShips: simShips,
        simFx: simFx,
        stats: {
          packetsProcessed: packetsProcessed,
          duplicatesDropped: duplicatesDropped,
          reconnectCount: reconnectCount
        }
      });
    } else if (msg.cmd === 'NOTIFY_RECONNECT') {
      reconnectCount++;
      seenSeqs.clear();
    }
  };
`;

const WORKER_2_SIMULATION_CODE = `
  let shipsById = new Map();
  let activeFxById = new Map();
  let simTicks = 0;

  self.onmessage = function(e) {
    const msg = e.data;
    if (!msg) return;

    if (msg.cmd === 'UPDATE_SIM_STATE') {
      const nowMs = msg.nowMs || Date.now();
      if (Array.isArray(msg.simShips)) {
        for (let i = 0; i < msg.simShips.length; i++) {
          const s = msg.simShips[i];
          if (!s || !s.id) continue;
          const existing = shipsById.get(s.id);
          if (existing) {
            // Interpolación suave hacia la posición autoritativa del servidor
            const errDist = Math.hypot(s.x - existing.x, s.y - existing.y);
            existing.x = errDist > 180 ? s.x : existing.x + (s.x - existing.x) * 0.45;
            existing.y = errDist > 180 ? s.y : existing.y + (s.y - existing.y) * 0.45;
            existing.targetX = s.targetX;
            existing.targetY = s.targetY;
            existing.angle = s.angle;
            existing.speed = s.speed || existing.speed || 95;
            existing.energy = s.energy;
            existing.maxEnergy = s.maxEnergy;
            existing.isMoving = s.isMoving;
          } else {
            shipsById.set(s.id, Object.assign({}, s));
          }
        }
      }
      if (Array.isArray(msg.simFx)) {
        for (let i = 0; i < msg.simFx.length; i++) {
          const fx = msg.simFx[i];
          if (fx && fx.id && !activeFxById.has(fx.id)) {
            activeFxById.set(fx.id, fx);
          }
        }
      }
    } else if (msg.cmd === 'STEP_SIMULATION') {
      simTicks++;
      const nowMs = msg.nowMs || Date.now();
      const dtSec = Math.max(0.004, Math.min(0.06, Number(msg.dtSec) || 0.016));
      const cellSize = 360;
      const spatialCells = new Set();
      const positionsOut = [];

      shipsById.forEach(function(s, id) {
        if (s.energy <= 0) {
          shipsById.delete(id);
          return;
        }
        const dx = s.targetX - s.x;
        const dy = s.targetY - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1.5 && (s.isMoving || dist > 6)) {
          const spd = Math.max(45, Number(s.speed) || 95);
          const step = Math.min(dist, spd * dtSec);
          s.x += (dx / dist) * step;
          s.y += (dy / dist) * step;
          s.angle = Math.atan2(dy, dx);
        }
        const cellKey = Math.floor(s.x / cellSize) + ',' + Math.floor(s.y / cellSize);
        spatialCells.add(cellKey);
        positionsOut.push({ id: id, x: s.x, y: s.y, angle: s.angle });
      });

      const flightDurationMs = 340;
      const impactDurationMs = 320;
      const totalDurationMs = flightDurationMs + impactDurationMs;
      const activeProjectiles = [];

      activeFxById.forEach(function(fx, id) {
        const ageMs = nowMs - fx.timestamp;
        if (ageMs > totalDurationMs + 150) {
          activeFxById.delete(id);
          return;
        }
        if (ageMs < -120) return;
        const clampedAge = Math.max(0, ageMs);
        const progress = Math.min(1, clampedAge / flightDurationMs);
        const isImpacting = clampedAge >= flightDurationMs;
        activeProjectiles.push({
          id: fx.id,
          type: fx.type,
          fromX: fx.fromX,
          fromY: fx.fromY,
          toX: fx.toX,
          toY: fx.toY,
          currentX: fx.fromX + (fx.toX - fx.fromX) * progress,
          currentY: fx.fromY + (fx.toY - fx.fromY) * progress,
          progress: progress,
          isImpacting: isImpacting,
          timestamp: fx.timestamp,
          damage: fx.damage
        });
      });

      self.postMessage({
        type: 'WORKER2_SIM_FRAME',
        simTicks: simTicks,
        positions: positionsOut,
        activeProjectiles: activeProjectiles,
        spatialCellCount: spatialCells.size
      });
    }
  };
`;

const WORKER_3_RENDER_CODE = `
  let offscreen = null;
  let ctx = null;
  let framesRendered = 0;

  self.onmessage = function(e) {
    const msg = e.data;
    if (!msg) return;

    if (msg.cmd === 'INIT_OFFSCREEN') {
      try {
        if (typeof OffscreenCanvas !== 'undefined') {
          offscreen = new OffscreenCanvas(msg.width || 1280, msg.height || 720);
          ctx = offscreen.getContext('2d');
        }
      } catch (err) {
        offscreen = null;
        ctx = null;
      }
      self.postMessage({
        type: 'WORKER3_READY',
        offscreenReady: Boolean(offscreen && ctx)
      });
    } else if (msg.cmd === 'RENDER_TACTICAL_LAYER') {
      framesRendered++;
      if (!offscreen || !ctx) {
        self.postMessage({
          type: 'WORKER3_FRAME_DONE',
          framesRendered: framesRendered,
          bitmap: null
        });
        return;
      }

      const w = Math.max(64, Math.floor(msg.width || offscreen.width));
      const h = Math.max(64, Math.floor(msg.height || offscreen.height));
      if (offscreen.width !== w || offscreen.height !== h) {
        offscreen.width = w;
        offscreen.height = h;
      }

      ctx.clearRect(0, 0, w, h);
      const camX = Number(msg.camX) || 0;
      const camY = Number(msg.camY) || 0;
      const zoom = Number(msg.zoom) || 1;
      const projectiles = Array.isArray(msg.projectiles) ? msg.projectiles : [];

      if (projectiles.length > 0) {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-camX, -camY);

        for (let i = 0; i < projectiles.length; i++) {
          const p = projectiles[i];
          if (!p) continue;
          if (!p.isImpacting) {
            ctx.beginPath();
            ctx.arc(p.currentX, p.currentY, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = p.type === 'photon_torpedo' ? 'rgba(192, 132, 252, 0.45)' : 'rgba(56, 189, 248, 0.35)';
            ctx.fill();
          } else {
            const r = 8 + (p.progress || 0.5) * 10;
            ctx.beginPath();
            ctx.arc(p.toX, p.toY, r, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.32)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      try {
        const bmp = offscreen.transferToImageBitmap();
        self.postMessage(
          {
            type: 'WORKER3_FRAME_DONE',
            framesRendered: framesRendered,
            bitmap: bmp
          },
          [bmp]
        );
      } catch (err) {
        self.postMessage({
          type: 'WORKER3_FRAME_DONE',
          framesRendered: framesRendered,
          bitmap: null
        });
      }
    }
  };
`;

/**
 * Coordinador en el Hilo Principal para `websocket3`:
 * - Hilo Principal: Interfaz del juego, Controles del jugador, Cámara, Gestión de entradas y Coordinación de los 3 Workers.
 * - Worker 1: Comunicaciones (recepción, decodificación, clasificación, deduplicación y preparación de estados).
 * - Worker 2: Simulación y movimiento (interpolación, predicción visual, proyectiles y grilla espacial O(1)).
 * - Worker 3: Renderizado (OffscreenCanvas compatible con el motor existente).
 */
export class Websocket3MultithreadCoordinator {
  private worker1: Worker | null = null;
  private worker2: Worker | null = null;
  private worker3: Worker | null = null;
  private blobUrls: string[] = [];
  private active = false;

  private interpolatedPositions = new Map<string, { x: number; y: number; angle: number }>();
  private activeProjectiles: Worker2SimulatedProjectile[] = [];
  private latestOffscreenBitmap: ImageBitmap | null = null;
  private worker3Busy = false;

  private telemetry: Websocket3WorkerTelemetry = {
    active: false,
    offscreenCanvasSupported: typeof OffscreenCanvas !== 'undefined',
    offscreenLayerActive: false,
    worker1PacketsProcessed: 0,
    worker1DuplicatesDropped: 0,
    worker1ReconnectCount: 0,
    worker2SimTicks: 0,
    worker2ActiveProjectiles: 0,
    worker2SpatialCells: 0,
    worker3FramesRendered: 0,
    lastUpdatedMs: Date.now(),
  };

  public start(): void {
    if (this.active) return;
    if (typeof window === 'undefined' || typeof Worker === 'undefined') return;

    try {
      const b1 = new Blob([WORKER_1_COMMUNICATIONS_CODE], { type: 'application/javascript' });
      const b2 = new Blob([WORKER_2_SIMULATION_CODE], { type: 'application/javascript' });
      const b3 = new Blob([WORKER_3_RENDER_CODE], { type: 'application/javascript' });

      const u1 = URL.createObjectURL(b1);
      const u2 = URL.createObjectURL(b2);
      const u3 = URL.createObjectURL(b3);
      this.blobUrls.push(u1, u2, u3);

      this.worker1 = new Worker(u1);
      this.worker2 = new Worker(u2);
      this.worker3 = new Worker(u3);
      this.active = true;
      this.telemetry.active = true;

      this.worker1.onmessage = (e) => {
        const data = e.data;
        if (!data || data.type !== 'WORKER1_PREPARED_STATE') return;
        this.telemetry.worker1PacketsProcessed = data.stats?.packetsProcessed ?? this.telemetry.worker1PacketsProcessed;
        this.telemetry.worker1DuplicatesDropped = data.stats?.duplicatesDropped ?? this.telemetry.worker1DuplicatesDropped;
        this.telemetry.worker1ReconnectCount = data.stats?.reconnectCount ?? this.telemetry.worker1ReconnectCount;
        this.telemetry.lastUpdatedMs = Date.now();

        this.worker2?.postMessage({
          cmd: 'UPDATE_SIM_STATE',
          nowMs: Date.now(),
          simShips: data.simShips,
          simFx: data.simFx,
        });
      };

      this.worker2.onmessage = (e) => {
        const data = e.data;
        if (!data || data.type !== 'WORKER2_SIM_FRAME') return;
        this.telemetry.worker2SimTicks = data.simTicks || 0;
        this.telemetry.worker2SpatialCells = data.spatialCellCount || 0;

        if (Array.isArray(data.positions)) {
          for (let i = 0; i < data.positions.length; i++) {
            const p = data.positions[i];
            if (p && p.id) {
              this.interpolatedPositions.set(p.id, { x: p.x, y: p.y, angle: p.angle });
            }
          }
        }
        if (Array.isArray(data.activeProjectiles)) {
          this.activeProjectiles = data.activeProjectiles;
          this.telemetry.worker2ActiveProjectiles = data.activeProjectiles.length;
        }
        this.telemetry.lastUpdatedMs = Date.now();
      };

      this.worker3.onmessage = (e) => {
        const data = e.data;
        if (!data) return;
        if (data.type === 'WORKER3_READY') {
          this.telemetry.offscreenLayerActive = Boolean(data.offscreenReady);
        } else if (data.type === 'WORKER3_FRAME_DONE') {
          this.worker3Busy = false;
          this.telemetry.worker3FramesRendered = data.framesRendered || this.telemetry.worker3FramesRendered;
          if (data.bitmap) {
            if (this.latestOffscreenBitmap) {
              try {
                this.latestOffscreenBitmap.close();
              } catch {
                // ignore
              }
            }
            this.latestOffscreenBitmap = data.bitmap;
          }
        }
      };

      this.worker3.postMessage({
        cmd: 'INIT_OFFSCREEN',
        width: window.innerWidth || 1280,
        height: window.innerHeight || 720,
      });
    } catch {
      this.stop();
    }
  }

  public stop(): void {
    this.active = false;
    this.telemetry.active = false;
    this.worker3Busy = false;

    if (this.worker1) {
      this.worker1.terminate();
      this.worker1 = null;
    }
    if (this.worker2) {
      this.worker2.terminate();
      this.worker2 = null;
    }
    if (this.worker3) {
      this.worker3.terminate();
      this.worker3 = null;
    }
    if (this.latestOffscreenBitmap) {
      try {
        this.latestOffscreenBitmap.close();
      } catch {
        // ignore
      }
      this.latestOffscreenBitmap = null;
    }
    for (const u of this.blobUrls) {
      try {
        URL.revokeObjectURL(u);
      } catch {
        // ignore
      }
    }
    this.blobUrls = [];
    this.interpolatedPositions.clear();
    this.activeProjectiles = [];
  }

  public isActive(): boolean {
    return this.active;
  }

  public ingestServerPacket(packet: {
    type?: string;
    tick?: number;
    seq?: number;
    timestamp?: number;
    ships?: unknown[];
    recentCombatFX?: CombatEventFXLike[];
    bases?: unknown[];
  }): void {
    if (!this.active || !this.worker1) return;
    this.worker1.postMessage({
      cmd: 'INGEST_PACKET',
      packet,
    });
  }

  public notifyReconnect(): void {
    if (!this.active || !this.worker1) return;
    this.worker1.postMessage({ cmd: 'NOTIFY_RECONNECT' });
  }

  public stepFrame(params: {
    dtSec: number;
    nowMs: number;
    camX: number;
    camY: number;
    zoom: number;
    canvasWidth: number;
    canvasHeight: number;
  }): Websocket3SimSnapshotOutput {
    if (this.active && this.worker2) {
      this.worker2.postMessage({
        cmd: 'STEP_SIMULATION',
        dtSec: params.dtSec,
        nowMs: params.nowMs,
      });
    }

    if (
      this.active &&
      this.worker3 &&
      this.telemetry.offscreenLayerActive &&
      !this.worker3Busy &&
      this.activeProjectiles.length > 0
    ) {
      this.worker3Busy = true;
      this.worker3.postMessage({
        cmd: 'RENDER_TACTICAL_LAYER',
        width: params.canvasWidth,
        height: params.canvasHeight,
        camX: params.camX,
        camY: params.camY,
        zoom: params.zoom,
        projectiles: this.activeProjectiles,
      });
    }

    return {
      interpolatedPositions: this.interpolatedPositions,
      activeProjectiles: this.activeProjectiles,
      offscreenBitmap: this.latestOffscreenBitmap,
      telemetry: { ...this.telemetry },
    };
  }

  public getArchitectureSpec() {
    return getWebsocket3MultithreadArchitectureSpec();
  }
}

let sharedCoordinator: Websocket3MultithreadCoordinator | null = null;

export function getSharedWebsocket3Coordinator(): Websocket3MultithreadCoordinator {
  if (!sharedCoordinator) {
    sharedCoordinator = new Websocket3MultithreadCoordinator();
  }
  return sharedCoordinator;
}
