import {
  BLESS2_COURIER_VISUAL_RADIUS,
  BLESS2_SHIP_VISUAL_RADIUS,
  BLESS_SHIP_VISUAL_RADIUS,
  CRYSTAL_BRIDGE_REBUILD_EFFECT_DURATION_MS,
  DEFENSE_CATALOG,
  getAwayModeRemainingTime,
  getBaseCapacities,
  getCrystalBridgeStatsForBaseLevel,
  getCrystalBridgeVisualNanobots,
  getCrystalMineSpecsForBaseLevel,
  getCrystalRegenProgress,
  getTruceRemainingTime,
  GRAPHICS_ROBUSTNESS_FACTOR,
  isAwayModeDomeActive,
  isTruceMagneticFieldActive,
  MIN_DEFENSE_PLACEMENT_RADIUS,
  PIRATE_MAX_LEVEL,
  PIRATE_SHIP_SIZE,
  SHIP_CATALOG,
  ShipTypeId,
  ATOMIC_PLASMA_CHARGE_DURATION_MS,
  ATOMIC_PLASMA_FADE_DURATION_MS,
  ATOMIC_PLASMA_MAX_DOME_RADIUS,
  ATOMIC_PLASMA_VISUAL_SIZE,
  SUPER_WEAPON_CATALOG,
  SUPER_WEAPON_EMERGENCE_MS,
  SUPER_WEAPON_HEIGHT_MULTIPLIER,
  SUPER_WEAPON_LASER_DURATION_MS,
  SUPER_WEAPON_NANOBOT_VISUAL_SIZE,
  SUPER_WEAPON_ROBUSTNESS_MULTIPLIER,
  SUPER_WEAPON_VANISH_FLASH_MS,
  SUPER_WEAPON_VISUAL_SIZE,
  SuperWeaponId,
  TITANUS_MAX_LEVEL,
  TITANUS_SUPER_RAY_MAX_DISTANCE,
  TITANUS_SUPER_RAY_TAIL_LENGTH_FACTOR,
  TITANUS_VISUAL_RADIUS,
  WEAPON_SHOT_ROBUSTNESS_MULTIPLIER,
  computeDistanceScaledShotVisualMetrics,
} from '../game/rules';
import {
  ActiveBaseSuperWeaponInstance,
  Bless2RewardCourierInstance,
  BlessDefenseCourierInstance,
  CombatEventFX,
  ShipInstance,
  StarBaseInstance,
  TitanusSuperRayInstance,
} from '../game/galaxyWorld';
import { drawCountryFlagOnCanvas } from '../game/flags';

export const WEAPON_SHOT_FLIGHT_DURATION_MS = 340;
export const WEAPON_SHOT_IMPACT_DURATION_MS = 320;

/**
 * Helper to trace a polygon in 2.5D perspective (or flat 2D when 2D Mode is active in /admin)
 * where local ship coordinates (lx, ly) are rotated by `angle`, tilted by `TILT_Y`, and elevated by `-z`.
 */
let activeRender2DMode = false;
let TILT_Y = 0.76;

export function setGlobalRender2DMode(enabled: boolean): void {
  const next = Boolean(enabled);
  if (activeRender2DMode !== next) {
    activeRender2DMode = next;
    TILT_Y = next ? 1.0 : 0.76;
  }
}

export function isGlobalRender2DMode(): boolean {
  return activeRender2DMode;
}

function projectShipPt(
  lx: number,
  ly: number,
  z: number,
  cosA: number,
  sinA: number
): { x: number; y: number } {
  const rx = lx * cosA - ly * sinA;
  if (activeRender2DMode) {
    return { x: rx, y: lx * sinA + ly * cosA };
  }
  const ry = (lx * sinA + ly * cosA) * TILT_Y - z;
  return { x: rx, y: ry };
}

function drawProjectedPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  z: number,
  cosA: number,
  sinA: number
) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const p = projectShipPt(pts[i][0], pts[i][1], z, cosA, sinA);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
}

/**
 * Draws an extruded 2.5D / almost-3D prism in ship local space (or a single flat 2D top-down polygon
 * without 3D side walls when 2D Mode is active in /admin, drastically reducing draw calls and CPU/GPU load).
 */
function drawExtrudedHullBlock(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  zBottom: number,
  zTop: number,
  cosA: number,
  sinA: number,
  sideColor: string,
  topFill: string | CanvasGradient,
  strokeColor: string,
  lineWidth = 1.4
) {
  const len = pts.length;
  if (activeRender2DMode) {
    ctx.fillStyle = topFill;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    for (let i = 0; i < len; i++) {
      const lx = pts[i][0];
      const ly = pts[i][1];
      const px = lx * cosA - ly * sinA;
      const py = lx * sinA + ly * cosA;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return;
  }

  // +15% de robustez vertical en el blindaje extruido 3D de todas las naves
  const robustZBottom = zBottom * GRAPHICS_ROBUSTNESS_FACTOR;
  const robustZTop = zTop * GRAPHICS_ROBUSTNESS_FACTOR;
  const bottomProjected = new Array<{ x: number; y: number }>(len);
  const topProjected = new Array<{ x: number; y: number }>(len);
  for (let i = 0; i < len; i++) {
    bottomProjected[i] = projectShipPt(pts[i][0], pts[i][1], robustZBottom, cosA, sinA);
    topProjected[i] = projectShipPt(pts[i][0], pts[i][1], robustZTop, cosA, sinA);
  }

  // 1. Batch all visible 3D extrusion side walls into a SINGLE path (+15% thicker armor seams)
  ctx.fillStyle = sideColor;
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.94)';
  ctx.lineWidth = 1.1 * GRAPHICS_ROBUSTNESS_FACTOR;
  ctx.beginPath();
  for (let i = 0; i < len; i++) {
    const next = (i + 1) % len;
    const b0 = bottomProjected[i];
    const b1 = bottomProjected[next];
    const t1 = topProjected[next];
    const t0 = topProjected[i];
    ctx.moveTo(b0.x, b0.y);
    ctx.lineTo(b1.x, b1.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.lineTo(t0.x, t0.y);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  // 2. Draw top face at robustZTop with +15% thicker hull bevel contour
  ctx.fillStyle = topFill;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth * GRAPHICS_ROBUSTNESS_FACTOR;
  ctx.beginPath();
  for (let i = 0; i < len; i++) {
    if (i === 0) ctx.moveTo(topProjected[i].x, topProjected[i].y);
    else ctx.lineTo(topProjected[i].x, topProjected[i].y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/**
 * Draws the signature overhead Level Badge + 3D Segmented Health Bar + Class Insignia
 * matching the reference image.
 */
export function draw25DOverheadBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  level: number,
  energy: number,
  maxEnergy: number,
  accentColor: string,
  scale = 1,
  isBossOrCruiser = false
) {
  const ratio = Math.max(0, Math.min(1, energy / Math.max(1, maxEnergy)));
  const barW = (isBossOrCruiser ? 68 : 54) * scale;
  const barH = (isBossOrCruiser ? 8.5 : 7) * scale;
  const badgeR = (isBossOrCruiser ? 11.5 : 9.5) * scale;
  const startX = x - (barW + badgeR) * 0.5;
  const barX = startX + badgeR * 0.78;
  const barY = y - barH * 0.5;

  ctx.save();

  // Small metallic class crest icon above health bar (like reference image)
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(x, barY - 8 * scale);
  ctx.lineTo(x + 3.5 * scale, barY - 3 * scale);
  ctx.lineTo(x, barY - 4.5 * scale);
  ctx.lineTo(x - 3.5 * scale, barY - 3 * scale);
  ctx.closePath();
  ctx.fill();

  // Drop shadow under health bar
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.beginPath();
  ctx.roundRect(barX + 1, barY + 2 * scale, barW, barH, 3 * scale);
  ctx.fill();

  // Outer dark metallic housing
  ctx.fillStyle = '#070b16';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
  ctx.lineWidth = 1.3 * scale;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 3 * scale);
  ctx.fill();
  ctx.stroke();

  // 3D Health bar gradient fill
  const fillW = Math.max(0, (barW - 2.4 * scale) * ratio);
  if (fillW > 0.5) {
    const hGrad = ctx.createLinearGradient(0, barY, 0, barY + barH);
    if (ratio > 0.5) {
      hGrad.addColorStop(0, '#86efac');
      hGrad.addColorStop(0.45, accentColor);
      hGrad.addColorStop(1, '#15803d');
    } else if (ratio > 0.25) {
      hGrad.addColorStop(0, '#fde047');
      hGrad.addColorStop(0.5, '#f59e0b');
      hGrad.addColorStop(1, '#b45309');
    } else {
      hGrad.addColorStop(0, '#fca5a5');
      hGrad.addColorStop(0.5, '#ef4444');
      hGrad.addColorStop(1, '#991b1b');
    }
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.roundRect(
      barX + 1.2 * scale,
      barY + 1.2 * scale,
      fillW,
      barH - 2.4 * scale,
      2 * scale
    );
    ctx.fill();

    // Segment tick marks across health bar
    ctx.strokeStyle = 'rgba(7, 11, 22, 0.55)';
    ctx.lineWidth = 1;
    const segs = isBossOrCruiser ? 6 : 4;
    for (let s = 1; s < segs; s++) {
      const sx = barX + (barW * s) / segs;
      ctx.beginPath();
      ctx.moveTo(sx, barY + 1);
      ctx.lineTo(sx, barY + barH - 1);
      ctx.stroke();
    }
  }

  // 3D Circular Level Emblem on the left (e.g. (15) in reference image)
  const cx = startX + badgeR * 0.45;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.beginPath();
  ctx.arc(cx + 1, y + 2 * scale, badgeR, 0, Math.PI * 2);
  ctx.fill();

  const badgeGrad = ctx.createRadialGradient(
    cx - badgeR * 0.3,
    y - badgeR * 0.3,
    1,
    cx,
    y,
    badgeR
  );
  badgeGrad.addColorStop(0, '#1e293b');
  badgeGrad.addColorStop(1, '#060913');
  ctx.fillStyle = badgeGrad;
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.8 * scale;
  ctx.beginPath();
  ctx.arc(cx, y, badgeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.round(10.5 * scale)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(level), cx, y + 0.5);
  ctx.restore();
}

/**
 * Renders a 2.5D / almost-3D Asteroid with craters, lit upper-left ridge, dark underside extrusions, and drop shadow.
 */
export function draw25DAsteroid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rot: number,
  seed: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, TILT_Y);
  ctx.rotate(rot);

  const verts = 8;
  const poly: Array<[number, number]> = [];
  for (let v = 0; v < verts; v++) {
    const a = (v * Math.PI * 2) / verts;
    const r = radius * (v % 2 === 0 ? 1.0 : 0.78 + ((seed + v) % 3) * 0.07);
    poly.push([Math.cos(a) * r, Math.sin(a) * r]);
  }

  // Lower dark rock extrusion wall (shifted in screen Y before rotation)
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let v = 0; v < verts; v++) {
    const px = poly[v][0] + 4;
    const py = poly[v][1] + 9;
    if (v === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper 3D lit rock face
  const rockGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
  rockGrad.addColorStop(0, '#64748b');
  rockGrad.addColorStop(0.45, '#334155');
  rockGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = rockGrad;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let v = 0; v < verts; v++) {
    if (v === 0) ctx.moveTo(poly[v][0], poly[v][1]);
    else ctx.lineTo(poly[v][0], poly[v][1]);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Internal 3D facet ridge & crater
  ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
  ctx.beginPath();
  ctx.arc(-radius * 0.22, -radius * 0.1, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Renders the 2.5D / almost-3D Blue Energy Crystal Settlement (5,000 capacity) on a floating rock bed
 * with 3-faceted crystalline prisms, internal glow, and specular bevels.
 */
export function draw25DCrystalSettlement(
  ctx: CanvasRenderingContext2D,
  base: StarBaseInstance,
  nowMs: number
) {
  const cNode = base.crystalNode;
  const mineSpecs = getCrystalMineSpecsForBaseLevel(base.level || 1);
  const maxCap = cNode.maxCapacity || mineSpecs.maxCapacity;
  const clusterCount =
    maxCap >= 15000 ? 3 : maxCap >= 10000 ? 2 : mineSpecs.visualClusterCount;
  const regenInfo = getCrystalRegenProgress(cNode, Date.now(), base.level);
  const isDepleted = regenInfo.isDepleted;

  // Subtle energy conduit on the space floor between Star Base and Crystal Deposit
  ctx.save();
  ctx.strokeStyle = isDepleted
    ? 'rgba(100, 116, 139, 0.22)'
    : 'rgba(56, 189, 248, 0.28)';
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(base.x, base.y + (activeRender2DMode ? 0 : 10));
  ctx.lineTo(cNode.x, cNode.y + (activeRender2DMode ? 0 : 10));
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.translate(cNode.x, cNode.y);

  // Offsets de cada módulo de cristal bien pegados al lado y bien combinados (1 en Nv 1-9, 2 en Nv 10-19, 3 en Nv 20)
  const clusterOffsets: Array<{ ox: number; oy: number; scale: number }> =
    clusterCount === 3
      ? [
          { ox: -36, oy: -2, scale: 0.98 },
          { ox: 36, oy: -1, scale: 0.98 },
          { ox: 0, oy: 4, scale: 1.04 },
        ]
      : clusterCount === 2
      ? [
          { ox: -20, oy: -1, scale: 1.0 },
          { ox: 20, oy: 2, scale: 1.0 },
        ]
      : [{ ox: 0, oy: 0, scale: 1.0 }];

  if (activeRender2DMode) {
    // Modo 2D plano ultraligero: mina de cristal cenital limpia sin sombras 3D ni prismas verticales extruidos
    const r2d = clusterCount === 3 ? 52 : clusterCount === 2 ? 42 : 34;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = isDepleted ? '#475569' : '#0284c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r2d, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const cl of clusterOffsets) {
      ctx.save();
      ctx.translate(cl.ox * 0.65, cl.oy * 0.65);
      ctx.scale(cl.scale, cl.scale);
      ctx.fillStyle = isDepleted ? '#334155' : '#0ea5e9';
      ctx.strokeStyle = isDepleted ? '#64748b' : '#bae6fd';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const rad = i % 2 === 0 ? 22 : 16;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isDepleted ? '#475569' : '#e0f2fe';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const pillHalfW = clusterCount >= 2 ? 70 : 62;
    ctx.fillStyle = 'rgba(6, 10, 23, 0.9)';
    ctx.strokeStyle = isDepleted ? '#f59e0b' : 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-pillHalfW, r2d + 6, pillHalfW * 2, 17, 5);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (isDepleted) {
      const totalSec = Math.ceil(regenInfo.remainingMs / 1000);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`RECUPERANDO ${mins}:${String(secs).padStart(2, '0')}`, 0, r2d + 14.5);
    } else {
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(`${cNode.remaining}/${maxCap} CRISTAL`, 0, r2d + 14.5);
    }

    ctx.restore();
    return;
  }

  const totalBedRx = clusterCount === 3 ? 86 : clusterCount === 2 ? 68 : 46;
  const totalBedRy = clusterCount === 3 ? 28 : clusterCount === 2 ? 26 : 24;

  // Base rocosa unificada y extruida que une todos los módulos de la mina de cristal
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 12, totalBedRx, totalBedRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const cl of clusterOffsets) {
    const bedGrad = ctx.createRadialGradient(
      cl.ox - 8,
      cl.oy + 4,
      4,
      cl.ox,
      cl.oy + 8,
      44
    );
    bedGrad.addColorStop(0, isDepleted ? '#334155' : '#0369a1');
    bedGrad.addColorStop(0.6, '#1e293b');
    bedGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = bedGrad;
    ctx.beginPath();
    ctx.ellipse(cl.ox, cl.oy + 7, 43, 21, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Ambient Volumetric Crystal Glow
  if (!isDepleted) {
    const pulse = 1 + Math.sin(nowMs * 0.004 + base.index) * 0.07;
    for (const cl of clusterOffsets) {
      ctx.save();
      ctx.translate(cl.ox, cl.oy);
      ctx.scale(pulse, pulse);
      const halo = ctx.createRadialGradient(0, -10, 4, 0, -10, 56);
      halo.addColorStop(0, 'rgba(0, 245, 212, 0.46)');
      halo.addColorStop(0.5, 'rgba(56, 189, 248, 0.22)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -10, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 4. Multi-Faceted 3D Crystal Prisms (1x en Nv 1-9, 2x pegados en Nv 10-19, 3x pegados en Nv 20)
  const basePrisms = [
    { dx: -18, dy: 4, w: 11, h: 28, tilt: -0.22 },
    { dx: 18, dy: 5, w: 11, h: 26, tilt: 0.24 },
    { dx: -9, dy: 9, w: 9, h: 21, tilt: -0.12 },
    { dx: 10, dy: 10, w: 9, h: 22, tilt: 0.14 },
    { dx: 0, dy: 2, w: 14, h: 38, tilt: 0 }, // Tall central prime crystal spire
  ];

  for (const cl of clusterOffsets) {
    ctx.save();
    ctx.translate(cl.ox, cl.oy);
    ctx.scale(cl.scale, cl.scale);

    for (const pr of basePrisms) {
      ctx.save();
      ctx.translate(pr.dx, pr.dy);
      ctx.rotate(pr.tilt);

      const h = isDepleted ? pr.h * 0.45 : pr.h;
      const w = pr.w;

      // Left sunlit 3D facet
      ctx.fillStyle = isDepleted ? '#475569' : '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(-w, -h * 0.28);
      ctx.lineTo(-w * 0.75, 6);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();

      // Right shaded 3D facet
      ctx.fillStyle = isDepleted ? '#1e293b' : '#0284c7';
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(w, -h * 0.28);
      ctx.lineTo(w * 0.75, 6);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();

      // Upper glowing crown facet
      if (!isDepleted) {
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.moveTo(0, -h);
        ctx.lineTo(-w * 0.45, -h * 0.55);
        ctx.lineTo(0, -h * 0.42);
        ctx.lineTo(w * 0.45, -h * 0.55);
        ctx.closePath();
        ctx.fill();
      }

      // Specular ridge & outer contour
      ctx.strokeStyle = isDepleted ? '#64748b' : '#e0f2fe';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(w, -h * 0.28);
      ctx.lineTo(w * 0.75, 6);
      ctx.lineTo(0, 10);
      ctx.lineTo(-w * 0.75, 6);
      ctx.lineTo(-w, -h * 0.28);
      ctx.closePath();
      ctx.stroke();

      // Center vertical refractive edge
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(0, 10);
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  // 5. Readout Pill below Crystal Settlement
  const pillHalfW = clusterCount >= 2 ? 70 : 62;
  ctx.fillStyle = 'rgba(6, 10, 23, 0.88)';
  ctx.strokeStyle = isDepleted ? '#f59e0b' : 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-pillHalfW, 25, pillHalfW * 2, 17, 5);
  ctx.fill();
  ctx.stroke();

  ctx.font = '700 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (isDepleted) {
    const totalSec = Math.ceil(regenInfo.remainingMs / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(
      `RECUPERANDO ${mins}:${String(secs).padStart(2, '0')}`,
      0,
      33.5
    );
  } else {
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(`${cNode.remaining}/${maxCap} CRISTAL`, 0, 33.5);
  }

  ctx.restore();
}

/**
 * Renders a massive 2.5D / almost-3D Star Base Citadel matching the top-left station in the reference image:
 * - Deep underside asteroid/keel foundation + volumetric drop shadow
 * - Extruded outer docking piers with illuminated hangar windows
 * - Multi-tiered armored ring with vertical 3D wall thickness
 * - Central glowing plasma reactor dome & energy conduits
 * - 3D-mounted Long-Range Missile Launchers & Perimeter Kinetic/Plasma Turrets
 */
export function draw25DStarBase(
  ctx: CanvasRenderingContext2D,
  base: StarBaseInstance,
  isMine: boolean,
  isAlly: boolean,
  isSelected: boolean,
  nowMs: number,
  distanceFromMyBase?: number | null,
  selectedDefenseId?: string | null,
  hitFlashIntensity = 0
) {
  const isDestroyed = Boolean(base.isDestroyed || base.energy <= 0);
  const ringColor = isDestroyed
    ? '#64748b'
    : isMine
    ? '#22c55e'
    : isAlly
    ? '#38bdf8'
    : base.ownerId
    ? '#ef4444'
    : '#94a3b8';

  ctx.save();
  ctx.translate(base.x, base.y);

  // Scale the entire 2.5D Star Base structure & turrets to 2x its previous size
  ctx.save();
  ctx.scale(2, 2);

  // Tactical Perspective Aura Ring on the space plane (circular centered in 2D mode, tilted ellipse in 2.5D)
  const auraCenterY = activeRender2DMode ? 0 : 14;
  const auraRy = activeRender2DMode ? 108 : 72;
  ctx.strokeStyle = isSelected ? '#ffffff' : ringColor;
  ctx.lineWidth = isSelected ? 2.2 : 1.5;
  if (isDestroyed) {
    ctx.setLineDash([10, 8]);
  }
  ctx.beginPath();
  ctx.ellipse(0, auraCenterY, 108, auraRy, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (!isDestroyed && !activeRender2DMode) {
    // Subtle inner faction forcefield glow
    const auraGrad = ctx.createRadialGradient(0, 10, 30, 0, 10, 106);
    auraGrad.addColorStop(0, 'rgba(0,0,0,0)');
    auraGrad.addColorStop(0.82, 'rgba(0,0,0,0)');
    auraGrad.addColorStop(
      1,
      isMine
        ? 'rgba(34, 197, 94, 0.22)'
        : isAlly
        ? 'rgba(56, 189, 248, 0.22)'
        : 'rgba(239, 68, 68, 0.18)'
    );
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.ellipse(0, 14, 108, 72, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3-7. +15% de robustez gráfica en la estructura de la Base Estelar
  ctx.save();
  ctx.scale(GRAPHICS_ROBUSTNESS_FACTOR, GRAPHICS_ROBUSTNESS_FACTOR);

  // 3. Underside Reactor Keel & Rocky Foundation Pylons (solo en 2.5D)
  if (!activeRender2DMode) {
    ctx.fillStyle = '#090d1a';
    ctx.strokeStyle = isDestroyed ? '#334155' : '#1e293b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 22, 70, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 4. Outer Docking Piers / Hangar Spokes (broken & fractured if destroyed, +15% wider reinforced armor)
  const f = !isDestroyed ? Math.max(0, Math.min(1, hitFlashIntensity)) : 0;
  const spokeCount =
    base.shape === 'citadel'
      ? 6
      : base.shape === 'bastion'
      ? 4
      : base.shape === 'fortress'
      ? 8
      : 6;
  for (let s = 0; s < spokeCount; s++) {
    const a =
      (s * Math.PI * 2) / spokeCount +
      Math.PI / spokeCount +
      (isDestroyed ? ((s % 2 === 0 ? 1 : -1) * 0.08) : 0);
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const outerLen = isDestroyed ? (s % 2 === 0 ? 74 : 62) : 94;
    const pierPts: Array<[number, number]> = [
      [46, -15.5],
      [outerLen, isDestroyed && s % 2 === 0 ? -6 : -11.5],
      [outerLen - (isDestroyed ? 6 : 0), 11.5],
      [46, 15.5],
    ];
    drawExtrudedHullBlock(
      ctx,
      pierPts,
      -4,
      isDestroyed ? 5 : 8.5,
      cosA,
      sinA,
      isDestroyed ? '#090d16' : f > 0.01 ? '#4c0519' : '#090d16',
      isDestroyed ? '#1e293b' : '#334155',
      isDestroyed ? '#475569' : f > 0.01 ? '#ff3b5c' : base.secondaryColor,
      1.25
    );

    if (!isDestroyed) {
      // Impregnate luminous crimson-reddish flash directly into the 3D docking pier armor plate
      if (f > 0.01) {
        const pierTopZ = 8.5 * GRAPHICS_ROBUSTNESS_FACTOR;
        drawProjectedPolygon(ctx, pierPts, pierTopZ, cosA, sinA);
        const pIn = projectShipPt(46, 0, pierTopZ, cosA, sinA);
        const pOut = projectShipPt(outerLen, 0, pierTopZ, cosA, sinA);
        const pierFlashGrad = ctx.createLinearGradient(pIn.x, pIn.y, pOut.x, pOut.y);
        pierFlashGrad.addColorStop(0, `rgba(255, 24, 58, ${(0.68 * f).toFixed(3)})`);
        pierFlashGrad.addColorStop(0.55, `rgba(225, 20, 56, ${(0.54 * f).toFixed(3)})`);
        pierFlashGrad.addColorStop(1, `rgba(255, 130, 152, ${(0.78 * f).toFixed(3)})`);
        ctx.fillStyle = pierFlashGrad;
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 215, 224, ${(0.92 * f).toFixed(3)})`;
        ctx.lineWidth = 1.65;
        ctx.stroke();
      }

      // Placa de blindaje dorsal en cada muelle de la base
      const ribZ = 8.5 * GRAPHICS_ROBUSTNESS_FACTOR + 0.7;
      const ribA = projectShipPt(54, 0, ribZ, cosA, sinA);
      const ribB = projectShipPt(outerLen - 8, 0, ribZ, cosA, sinA);
      ctx.strokeStyle =
        f > 0.01
          ? `rgba(255, 228, 234, ${Math.min(1, 0.55 + f * 0.45).toFixed(3)})`
          : 'rgba(203, 213, 225, 0.55)';
      ctx.lineWidth = 2.6 + f * 1.1;
      ctx.beginPath();
      ctx.moveTo(ribA.x, ribA.y);
      ctx.lineTo(ribB.x, ribB.y);
      ctx.stroke();

      // Glowing hangar bay light on each pier (turns incandescent ruby when base takes impact)
      const lightPt = projectShipPt(74, 0, ribZ + 0.3, cosA, sinA);
      ctx.fillStyle = f > 0.05 ? '#ffe4e6' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(lightPt.x, lightPt.y, 3.5 + f * 1.2, 0, Math.PI * 2);
      ctx.fill();
      if (f > 0.05) {
        ctx.strokeStyle = `rgba(255, 28, 64, ${(0.88 * f).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    } else if (s % 2 === 0) {
      // Glowing molten ember on snapped pier
      const emberPt = projectShipPt(outerLen - 4, 0, 6, cosA, sinA);
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(emberPt.x, emberPt.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 5. Tier 1 Main Citadel Armored Ring
  const ringSides = 12;
  const ringPts: Array<[number, number]> = [];
  for (let i = 0; i < ringSides; i++) {
    const a = (i * Math.PI * 2) / ringSides;
    // Jagged notched radius if destroyed
    const r = isDestroyed ? (i % 3 === 0 ? 64 : i % 2 === 0 ? 74 : 69) : 77;
    ringPts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const tier1Grad = ctx.createLinearGradient(-70, -60, 70, 60);
  if (isDestroyed) {
    tier1Grad.addColorStop(0, '#334155');
    tier1Grad.addColorStop(0.45, '#1e293b');
    tier1Grad.addColorStop(1, '#090d16');
  } else {
    tier1Grad.addColorStop(0, '#cbd5e1');
    tier1Grad.addColorStop(0.35, base.primaryColor);
    tier1Grad.addColorStop(0.75, '#1e293b');
    tier1Grad.addColorStop(1, '#090d16');
  }

  drawExtrudedHullBlock(
    ctx,
    ringPts,
    0,
    isDestroyed ? 11 : 15,
    1,
    0,
    isDestroyed ? '#090d16' : f > 0.01 ? '#500724' : '#090d16',
    tier1Grad,
    isDestroyed ? '#475569' : f > 0.01 ? '#ff3b5c' : base.secondaryColor,
    1.65
  );

  if (!isDestroyed) {
    // Impregnate luminous crimson-reddish flash directly into the 12-sided Citadel Armored Ring & its structural seams
    if (f > 0.01) {
      const tier1TopZ = 15 * GRAPHICS_ROBUSTNESS_FACTOR;
      drawProjectedPolygon(ctx, ringPts, tier1TopZ, 1, 0);
      const tier1FlashGrad = ctx.createRadialGradient(-10, -tier1TopZ - 6, 8, 0, -tier1TopZ, 79);
      tier1FlashGrad.addColorStop(0, `rgba(255, 195, 210, ${(0.64 * f).toFixed(3)})`);
      tier1FlashGrad.addColorStop(0.45, `rgba(255, 24, 58, ${(0.68 * f).toFixed(3)})`);
      tier1FlashGrad.addColorStop(0.84, `rgba(190, 18, 52, ${(0.56 * f).toFixed(3)})`);
      tier1FlashGrad.addColorStop(1, `rgba(255, 85, 112, ${(0.78 * f).toFixed(3)})`);
      ctx.fillStyle = tier1FlashGrad;
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 220, 228, ${(0.95 * f).toFixed(3)})`;
      ctx.lineWidth = 2.1;
      ctx.stroke();

      // Glowing radial armor panel seams & front vertical wall veins along the 12 vertices of the Citadel Ring
      for (let i = 0; i < ringPts.length; i++) {
        const vOuter = projectShipPt(ringPts[i][0], ringPts[i][1], tier1TopZ, 1, 0);
        const vInner = projectShipPt(
          ringPts[i][0] * 0.66,
          ringPts[i][1] * 0.66,
          tier1TopZ,
          1,
          0
        );
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(255, 232, 238, ${(0.88 * f).toFixed(3)})`
            : `rgba(255, 48, 82, ${(0.78 * f).toFixed(3)})`;
        ctx.lineWidth = i % 2 === 0 ? 1.85 : 1.35;
        ctx.beginPath();
        ctx.moveTo(vInner.x, vInner.y);
        ctx.lineTo(vOuter.x, vOuter.y);
        ctx.stroke();

        if (ringPts[i][1] > -8) {
          const vBot = projectShipPt(ringPts[i][0], ringPts[i][1], 0, 1, 0);
          ctx.strokeStyle = `rgba(255, 95, 122, ${(0.76 * f).toFixed(3)})`;
          ctx.lineWidth = 1.45;
          ctx.beginPath();
          ctx.moveTo(vOuter.x, vOuter.y);
          ctx.lineTo(vBot.x, vBot.y);
          ctx.stroke();
        }
      }
    }

    // Illuminated Command Windows along the Tier 1 vertical wall (solo en 2.5D)
    if (!activeRender2DMode) {
      for (let w = 0; w < 9; w++) {
        const wa = (w * Math.PI) / 8 + 0.12;
        const wx = Math.cos(wa) * 71;
        const wy = Math.sin(wa) * 71 * TILT_Y - 6;
        if (f > 0.05) {
          ctx.fillStyle = `rgba(255, 28, 64, ${(0.78 * f).toFixed(3)})`;
          ctx.fillRect(wx - 4.8, wy - 3.1, 9.6, 5.7);
          ctx.fillStyle = '#ffe4e6';
        } else {
          ctx.fillStyle = w % 2 === 0 ? '#38bdf8' : '#fde047';
        }
        ctx.fillRect(wx - 3.5, wy - 2, 7, 3.5);
      }
    }
  }

  // 6. Tier 2 Elevated Upper Bastion Deck
  const tier2Pts: Array<[number, number]> = [];
  const tier2Sides = 8;
  for (let i = 0; i < tier2Sides; i++) {
    const a = (i * Math.PI * 2) / tier2Sides + Math.PI / 8;
    const r2 = isDestroyed ? (i % 2 === 0 ? 44 : 51) : 52;
    tier2Pts.push([Math.cos(a) * r2, Math.sin(a) * r2]);
  }
  const tier2Grad = ctx.createLinearGradient(-48, -48, 48, 48);
  if (isDestroyed) {
    tier2Grad.addColorStop(0, '#1e293b');
    tier2Grad.addColorStop(0.6, '#0f172a');
    tier2Grad.addColorStop(1, '#020617');
  } else {
    tier2Grad.addColorStop(0, base.secondaryColor);
    tier2Grad.addColorStop(0.5, base.primaryColor);
    tier2Grad.addColorStop(1, '#0f172a');
  }

  drawExtrudedHullBlock(
    ctx,
    tier2Pts,
    isDestroyed ? 11 : 15,
    isDestroyed ? 21 : 28,
    1,
    0,
    isDestroyed ? '#0f172a' : f > 0.01 ? '#640d2b' : '#0f172a',
    tier2Grad,
    isDestroyed ? '#64748b' : f > 0.01 ? '#ffe4e6' : '#f8fafc',
    1.3
  );

  // Impregnate luminous crimson-reddish flash directly into Tier 2 Upper Bastion Deck & its 8 radial structural conduits
  if (f > 0.01) {
    const tier2TopZ = 28 * GRAPHICS_ROBUSTNESS_FACTOR;
    drawProjectedPolygon(ctx, tier2Pts, tier2TopZ, 1, 0);
    const tier2FlashGrad = ctx.createRadialGradient(0, -tier2TopZ, 4, 0, -tier2TopZ, 54);
    tier2FlashGrad.addColorStop(0, `rgba(255, 238, 242, ${(0.84 * f).toFixed(3)})`);
    tier2FlashGrad.addColorStop(0.42, `rgba(255, 32, 68, ${(0.74 * f).toFixed(3)})`);
    tier2FlashGrad.addColorStop(0.82, `rgba(225, 20, 56, ${(0.62 * f).toFixed(3)})`);
    tier2FlashGrad.addColorStop(1, `rgba(255, 128, 150, ${(0.86 * f).toFixed(3)})`);
    ctx.fillStyle = tier2FlashGrad;
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 232, 238, ${(0.96 * f).toFixed(3)})`;
    ctx.lineWidth = 2.05;
    ctx.stroke();

    for (let i = 0; i < tier2Pts.length; i++) {
      const cOuter = projectShipPt(tier2Pts[i][0], tier2Pts[i][1], tier2TopZ, 1, 0);
      const cInner = projectShipPt(
        tier2Pts[i][0] * 0.44,
        tier2Pts[i][1] * 0.44,
        tier2TopZ,
        1,
        0
      );
      ctx.strokeStyle = `rgba(255, 235, 240, ${(0.92 * f).toFixed(3)})`;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.moveTo(cInner.x, cInner.y);
      ctx.lineTo(cOuter.x, cOuter.y);
      ctx.stroke();
    }
  }

  // 7. Central Reactor Dome OR Shattered Smoking Reactor Crater if Destroyed
  const domeY = activeRender2DMode ? 0 : isDestroyed ? -21 : -28;
  const domeRy = activeRender2DMode ? 24 : 16;
  if (!isDestroyed) {
    const domePulse = 1 + Math.sin(nowMs * 0.005) * 0.06;
    if (activeRender2DMode) {
      ctx.fillStyle = f > 0.02 ? '#ff1e42' : '#0284c7';
      ctx.beginPath();
      ctx.arc(0, 0, 24 * domePulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const coreGlow = ctx.createRadialGradient(-6, domeY - 6, 2, 0, domeY, 34 * domePulse);
      if (f > 0.02) {
        coreGlow.addColorStop(0, '#ffffff');
        coreGlow.addColorStop(0.28, '#ffe4e6');
        coreGlow.addColorStop(0.62, '#ff1e42');
        coreGlow.addColorStop(1, 'rgba(190, 18, 60, 0)');
      } else {
        coreGlow.addColorStop(0, '#ffffff');
        coreGlow.addColorStop(0.3, '#7dd3fc');
        coreGlow.addColorStop(0.65, '#0284c7');
        coreGlow.addColorStop(1, 'rgba(2, 132, 199, 0)');
      }
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, domeY, 34 * domePulse, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = f > 0.02 ? '#ffe4e6' : '#e2e8f0';
    ctx.lineWidth = 1.5 + f * 1.1;
    ctx.beginPath();
    ctx.ellipse(0, domeY, 24, domeRy, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Shattered dark reactor cavity with glowing magma fissures, floating debris & smoke plumes
    ctx.fillStyle = '#020617';
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, domeY, 24, activeRender2DMode ? 24 : 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing molten magma cracks radiating from the destroyed core
    const emberPulse = 0.65 + Math.sin(nowMs * 0.006 + base.index) * 0.35;
    ctx.save();
    ctx.globalAlpha = emberPulse;
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-28, domeY - 6);
    ctx.lineTo(0, domeY);
    ctx.lineTo(32, domeY + 10);
    ctx.moveTo(18, domeY - 18);
    ctx.lineTo(-4, domeY + 2);
    ctx.lineTo(-22, domeY + 18);
    ctx.stroke();

    // Secondary scorched blast craters on the hull
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(-26, domeY + 10, 4.5, 0, Math.PI * 2);
    ctx.arc(24, domeY - 6, 3.8, 0, Math.PI * 2);
    ctx.arc(6, domeY + 16, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Rising dark smoke & spark plumes
    for (let sp = 0; sp < 4; sp++) {
      const phase = ((nowMs * 0.0008 + sp * 0.25) % 1);
      const sx = (sp - 1.5) * 14 + Math.sin(nowMs * 0.003 + sp) * 5;
      const sy = domeY - phase * 34;
      ctx.fillStyle = `rgba(15, 23, 42, ${(1 - phase) * 0.65})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 6 + phase * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Restore +15% citadel structure scale before rendering adhered flag and perimeter defenses
  ctx.restore();

  // 7b. Render Country Flag Insignia flush-adhered as part of the Star Base surface (size stays 44x29 in world space = 22x14.5 in 2x base space)
  if (!isDestroyed && base.flagId) {
    const flagOx = (typeof base.flagOffsetX === 'number' ? base.flagOffsetX : 0) * 0.5;
    const flagOy = (typeof base.flagOffsetY === 'number' ? base.flagOffsetY : -56) * 0.5;
    ctx.save();
    ctx.translate(flagOx, flagOy);
    ctx.scale(1, 0.85);
    drawCountryFlagOnCanvas(ctx, base.flagId, 0, 0, 22, 14.5, {
      surfaceAdhered: true,
    });
    ctx.restore();
  }

  // 8. Render 3D Attached Missile Launchers & Perimeter Defense Platforms (within 2x base coordinate space)
  // En Modo Ausente (Hibernación de Recursos), todas las defensas quedan 100% inactivas como si no existieran para no consumir recursos.
  const isBaseInAwayModeNow = !isDestroyed && isAwayModeDomeActive(base.awayModeUntil, Date.now());
  const visibleDefenses = isBaseInAwayModeNow ? [] : base.defenses;
  for (const def of visibleDefenses) {
    const defSpec = DEFENSE_CATALOG[def.typeId];
    const worldDist = Math.max(
      72,
      def.distance ?? (def.placement === 'attached' ? 88 : MIN_DEFENSE_PLACEMENT_RADIUS)
    );
    const dist = worldDist * 0.5;
    const tx = Math.cos(def.angleRad) * dist;
    const ty = Math.sin(def.angleRad) * dist;
    const isDefSelected = Boolean(selectedDefenseId && selectedDefenseId === def.id);

    if (isDefSelected) {
      ctx.save();
      ctx.strokeStyle = '#22c55e';
      ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      ctx.arc(tx, ty, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // +15% de robustez gráfica en cada defensa (pedestal blindado y cañones reforzados)
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(GRAPHICS_ROBUSTNESS_FACTOR, GRAPHICS_ROBUSTNESS_FACTOR);
    ctx.translate(-tx, -ty);

    // Turret armored pedestal base (circular centered in 2D mode, 3D offset in 2.5D)
    if (!activeRender2DMode) {
      ctx.fillStyle = '#090d1a';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(tx, ty + 3.2, 10.8, 7.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = isDefSelected ? '#ffffff' : isDestroyed ? '#475569' : defSpec.color;
    ctx.lineWidth = isDefSelected ? 2.4 : 1.6;
    ctx.beginPath();
    if (activeRender2DMode) {
      ctx.arc(tx, ty, 9.2, 0, Math.PI * 2);
    } else {
      ctx.ellipse(tx, ty + 1.8, 9.8, 7.0, 0, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // Determine exact aiming angle: points directly toward target when firing/tracking, or outward with subtle scan when idle
    const recentlyFired = nowMs - (def.lastFiredAt || 0) < 3500;
    const hasExplicitAim = typeof def.aimAngleRad === 'number' && Number.isFinite(def.aimAngleRad);
    const aimAng = isDestroyed
      ? def.angleRad + 0.6
      : hasExplicitAim
      ? def.aimAngleRad! + (recentlyFired ? 0 : Math.sin(nowMs * 0.0014 + def.angleRad) * 0.08)
      : def.angleRad + Math.sin(nowMs * 0.0014 + def.angleRad) * 0.14;

    // Render rotating weapon head oriented along aimAng ("el arma que son o que tienen")
    ctx.save();
    ctx.translate(tx, activeRender2DMode ? ty : ty - 1.8);
    ctx.rotate(aimAng);

    if (def.typeId === 'missile_launcher') {
      // Cañón Lanzamisiles de Largo Alcance: Armored twin missile pod rack with reinforced side armor & warhead tips
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = isDestroyed ? '#475569' : '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-7.2, -6.8, 14.4, 13.6, 2.5);
      ctx.fill();
      ctx.stroke();

      // Twin side-by-side missile launch tubes extending forward
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-3.8, -5.6, 14.5, 4.0);
      ctx.fillRect(-3.8, 1.6, 14.5, 4.0);
      ctx.strokeRect(-3.8, -5.6, 14.5, 4.0);
      ctx.strokeRect(-3.8, 1.6, 14.5, 4.0);

      if (!isDestroyed) {
        // Glowing missile warhead tips pointing out of the launch tubes
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(10.8, -3.6, 1.8, 0, Math.PI * 2);
        ctx.arc(10.8, 3.6, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (def.typeId === 'kinetic_turret') {
      // Defensa Cinética Básica: Rotating turret dome with reinforced dual rapid-fire autocannon barrels
      ctx.fillStyle = isDestroyed ? '#1e293b' : '#334155';
      ctx.strokeStyle = isDestroyed ? '#475569' : '#fbbf24';
      ctx.lineWidth = 1.4;

      // Twin long kinetic autocannon barrels (+15% thicker)
      ctx.strokeStyle = isDestroyed ? '#475569' : '#fde68a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(2, -2.8);
      ctx.lineTo(14.5, -2.8);
      ctx.moveTo(2, 2.8);
      ctx.lineTo(14.5, 2.8);
      ctx.stroke();

      // Turret armor housing
      ctx.strokeStyle = isDestroyed ? '#475569' : '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (def.typeId === 'plasma_cannon') {
      // Torreta de Plasma Orbital: Heavy hexagonal plasma housing + thick accelerator cannon barrel
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = isDestroyed ? '#475569' : '#c084fc';
      ctx.lineWidth = 1.5;

      // Heavy central plasma accelerator barrel
      ctx.fillRect(2, -3.0, 14, 6.0);
      ctx.strokeRect(2, -3.0, 14, 6.0);

      // Rear turret housing
      ctx.beginPath();
      ctx.roundRect(-7.4, -6.4, 12.5, 12.8, 3.2);
      ctx.fill();
      ctx.stroke();

      if (!isDestroyed) {
        // Glowing plasma muzzle & core
        ctx.fillStyle = '#e879f9';
        ctx.beginPath();
        ctx.arc(15.5, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Batería Iónica Adherida (ion_shield_tower): Emerald ion emitter prongs + central beam cannon
      ctx.fillStyle = '#064e3b';
      ctx.strokeStyle = isDestroyed ? '#475569' : '#34d399';
      ctx.lineWidth = 1.6;

      // Twin focusing emitter prongs + central ion barrel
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

      if (!isDestroyed) {
        ctx.fillStyle = '#6ee7b7';
        ctx.beginPath();
        ctx.arc(15.2, 0, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (!isDestroyed) {
      // Central core indicator on top of rotating weapon head
      ctx.fillStyle = defSpec.color;
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();

    // Mini health bar above defense weapon when damaged
    if (!isDestroyed && def.maxEnergy > 0 && def.energy < def.maxEnergy) {
      const hpRatio = Math.max(0, Math.min(1, def.energy / def.maxEnergy));
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(tx - 9, ty - 13, 18, 2.6);
      ctx.fillStyle = hpRatio > 0.45 ? '#22c55e' : '#ef4444';
      ctx.fillRect(tx - 9, ty - 13, 18 * hpRatio, 2.6);
    }
  }

  // El flacheo luminoso rojizo de impacto está impregnado directamente en la misma estructura 2.5D de la Base Estelar (muelles, anillos blindados, conductos y domo central)

  ctx.restore(); // End 2x Star Base scale

  // 8a. Campo Magnético de Tregua (4 días para jugadores nuevos): casi transparente pero que se nota que cubre la base
  const truceInfo = !isDestroyed ? getTruceRemainingTime(base.truceUntil) : null;
  if (truceInfo && truceInfo.active && isTruceMagneticFieldActive(base.truceUntil)) {
    const pulse = 0.88 + 0.12 * Math.sin(nowMs * 0.0032);
    const domeRx = 226;
    const domeRy = 176;
    const domeCenterY = -8;

    ctx.save();

    // 1. Anillo magnético inferior sobre el plano orbital
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.38 * pulse})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 26, domeRx, 144, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Domo magnético volumétrico casi transparente que cubre toda la Base Estelar
    const domeGrad = ctx.createRadialGradient(
      -54,
      domeCenterY - 52,
      18,
      0,
      domeCenterY,
      domeRx
    );
    domeGrad.addColorStop(0, `rgba(224, 242, 254, ${0.19 * pulse})`);
    domeGrad.addColorStop(0.38, `rgba(56, 189, 248, ${0.075 * pulse})`);
    domeGrad.addColorStop(0.76, `rgba(14, 165, 233, ${0.11 * pulse})`);
    domeGrad.addColorStop(0.93, `rgba(56, 189, 248, ${0.26 * pulse})`);
    domeGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

    ctx.fillStyle = domeGrad;
    ctx.strokeStyle = `rgba(125, 211, 252, ${0.46 * pulse})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, domeCenterY, domeRx, domeRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. Líneas de campo magnético meridianas y latitudinales (sutiles y traslúcidas)
    ctx.strokeStyle = `rgba(186, 230, 253, ${0.22 * pulse})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    // Latitud superior e intermedia del domo
    ctx.ellipse(0, domeCenterY - 46, domeRx * 0.82, domeRy * 0.46, 0, 0, Math.PI * 2);
    ctx.ellipse(0, domeCenterY + 18, domeRx * 0.95, domeRy * 0.62, 0, 0, Math.PI * 2);
    // Meridianos magnéticos cruzados
    ctx.ellipse(0, domeCenterY, domeRx * 0.48, domeRy, 0, 0, Math.PI * 2);
    ctx.ellipse(0, domeCenterY, domeRx * 0.82, domeRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Arcos de flujo magnético rotando suavemente alrededor de la cúpula
    const rotPhase = nowMs * 0.0014;
    ctx.strokeStyle = `rgba(224, 242, 254, ${0.52 * pulse})`;
    ctx.lineWidth = 2.2;
    for (let k = 0; k < 3; k++) {
      const a0 = rotPhase + (k * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.ellipse(0, domeCenterY, domeRx * 0.99, domeRy * 0.99, 0, a0, a0 + 0.58);
      ctx.stroke();
    }

    // 5. Brillo especular superior del escudo magnético
    const specGrad = ctx.createRadialGradient(-68, domeCenterY - 68, 4, -56, domeCenterY - 56, 75);
    specGrad.addColorStop(0, `rgba(255, 255, 255, ${0.24 * pulse})`);
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.ellipse(-56, domeCenterY - 56, 72, 42, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // 6. Etiqueta discreta del Campo Magnético de Tregua sobre el domo
    ctx.fillStyle = 'rgba(6, 14, 31, 0.82)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-108, -192, 216, 18, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`CAMPO MAGNÉTICO TREGUA · ${truceInfo.formatted}`, 0, -183);

    ctx.restore();
  }

  // 8a-bis. Cúpula de Protección de Modo Ausente (cubre la base e impide ser atacada ni atacar mientras está activa)
  if (!isDestroyed && isAwayModeDomeActive(base.awayModeUntil, nowMs)) {
    const awayInfo = getAwayModeRemainingTime(base.awayModeUntil, nowMs);
    const pulse = 0.88 + Math.sin(nowMs * 0.0028) * 0.12;
    const domeRx = 204;
    const domeRy = 160;
    const domeCenterY = -20;

    ctx.save();

    // 1. Anillo basal energético esmeralda-violeta de la Cúpula de Modo Ausente
    ctx.strokeStyle = `rgba(16, 185, 129, ${0.46 * pulse})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 12, domeRx * 1.03, domeRy * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Domo esférico volumétrico 2.5D de Modo Ausente (traslúcido para dejar ver la base con claridad)
    const awayDomeGrad = ctx.createRadialGradient(
      -42,
      domeCenterY - 54,
      18,
      0,
      domeCenterY,
      domeRx
    );
    awayDomeGrad.addColorStop(0, `rgba(209, 250, 229, ${0.22 * pulse})`);
    awayDomeGrad.addColorStop(0.38, `rgba(16, 185, 129, ${0.095 * pulse})`);
    awayDomeGrad.addColorStop(0.75, `rgba(139, 92, 246, ${0.14 * pulse})`);
    awayDomeGrad.addColorStop(0.93, `rgba(52, 211, 153, ${0.32 * pulse})`);
    awayDomeGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');

    ctx.fillStyle = awayDomeGrad;
    ctx.strokeStyle = `rgba(110, 231, 183, ${0.58 * pulse})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, domeCenterY, domeRx, domeRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. Red hexagonal/meridiana de blindaje cuántico
    ctx.strokeStyle = `rgba(167, 243, 208, ${0.26 * pulse})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, domeCenterY - 46, domeRx * 0.82, domeRy * 0.46, 0, 0, Math.PI * 2);
    ctx.ellipse(0, domeCenterY + 18, domeRx * 0.95, domeRy * 0.62, 0, 0, Math.PI * 2);
    ctx.ellipse(0, domeCenterY, domeRx * 0.48, domeRy, 0, 0, Math.PI * 2);
    ctx.ellipse(0, domeCenterY, domeRx * 0.82, domeRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Arcos protectores orbitales de la cúpula
    const rotPhase = -nowMs * 0.0018;
    ctx.strokeStyle = `rgba(196, 181, 253, ${0.62 * pulse})`;
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 4; k++) {
      const a0 = rotPhase + (k * Math.PI * 2) / 4;
      ctx.beginPath();
      ctx.ellipse(0, domeCenterY, domeRx * 0.99, domeRy * 0.99, 0, a0, a0 + 0.52);
      ctx.stroke();
    }

    // 5. Brillo especular superior de la cúpula
    const specGrad = ctx.createRadialGradient(-68, domeCenterY - 68, 4, -56, domeCenterY - 56, 78);
    specGrad.addColorStop(0, `rgba(255, 255, 255, ${0.26 * pulse})`);
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.ellipse(-56, domeCenterY - 56, 74, 44, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // 6. Etiqueta de Cúpula Modo Ausente sobre el domo
    const labelY = isTruceMagneticFieldActive(base.truceUntil, nowMs) ? -214 : -194;
    ctx.fillStyle = 'rgba(6, 24, 24, 0.88)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.78)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-114, labelY, 228, 19, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🛡 CÚPULA MODO AUSENTE · ${awayInfo.formatted}`, 0, labelY + 9.5);

    ctx.restore();
  }

  // 8a-ter. Escudo Anti Atomic (Escudo de plasma color verde y transparente que recubre la base y reduce 40% el daño de Atomic Plasma)
  if (
    !isDestroyed &&
    base.activeAntiAtomicShield &&
    base.activeAntiAtomicShield.expiresAt > nowMs
  ) {
    const shieldState = base.activeAntiAtomicShield;
    const remSec = Math.max(0, Math.ceil((shieldState.expiresAt - nowMs) / 1000));
    const pulse = 0.86 + Math.sin(nowMs * 0.0055) * 0.14;
    const domeRx = 216;
    const domeRy = activeRender2DMode ? 216 : 168;
    const domeCenterY = activeRender2DMode ? 0 : -16;

    ctx.save();

    // 1. Anillo basal de plasma verde brillante alrededor de la base
    ctx.strokeStyle = `rgba(34, 197, 94, ${0.62 * pulse})`;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.ellipse(0, activeRender2DMode ? 0 : 16, domeRx * 1.02, domeRy * 0.74, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Recubrimiento de plasma color verde y transparente sobre toda la Base Estelar
    const antiAtomicGrad = ctx.createRadialGradient(
      -46,
      domeCenterY - 48,
      16,
      0,
      domeCenterY,
      domeRx
    );
    antiAtomicGrad.addColorStop(0, `rgba(220, 252, 231, ${0.26 * pulse})`);
    antiAtomicGrad.addColorStop(0.35, `rgba(74, 222, 128, ${0.14 * pulse})`);
    antiAtomicGrad.addColorStop(0.72, `rgba(34, 197, 94, ${0.18 * pulse})`);
    antiAtomicGrad.addColorStop(0.92, `rgba(74, 222, 128, ${0.38 * pulse})`);
    antiAtomicGrad.addColorStop(1, 'rgba(34, 197, 94, 0)');

    ctx.fillStyle = antiAtomicGrad;
    ctx.strokeStyle = `rgba(74, 222, 128, ${0.75 * pulse})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, domeCenterY, domeRx, domeRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. Malla de contención de plasma verde anti-atómico (meridianos y paralelos)
    ctx.strokeStyle = `rgba(134, 239, 172, ${0.34 * pulse})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, domeCenterY - 44, domeRx * 0.82, domeRy * 0.46, 0, 0, Math.PI * 2);
    ctx.ellipse(0, domeCenterY + 18, domeRx * 0.95, domeRy * 0.62, 0, 0, Math.PI * 2);
    ctx.ellipse(0, domeCenterY, domeRx * 0.48, domeRy, 0, 0, Math.PI * 2);
    ctx.ellipse(0, domeCenterY, domeRx * 0.82, domeRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Ondas de absorción de plasma rotando alrededor del escudo verde transparente
    const rotPhase = nowMs * 0.0032;
    ctx.strokeStyle = `rgba(187, 247, 208, ${0.78 * pulse})`;
    ctx.lineWidth = 2.6;
    for (let k = 0; k < 4; k++) {
      const a0 = rotPhase + (k * Math.PI * 2) / 4;
      ctx.beginPath();
      ctx.ellipse(0, domeCenterY, domeRx * 0.99, domeRy * 0.99, 0, a0, a0 + 0.56);
      ctx.stroke();
    }

    // 5. Etiqueta táctica del Escudo Anti Atomic sobre la base
    const labelY = -204;
    ctx.fillStyle = 'rgba(5, 46, 22, 0.9)';
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-132, labelY, 264, 19, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#86efac';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `🛡 ESCUDO ANTI ATOMIC (-40% DAÑO) · ${remSec}s`,
      0,
      labelY + 9.5
    );

    ctx.restore();
  }

  // 8b. When selected, render the Level-Scaled Defense Installation Perimeter Ring (265u at Nv 1 -> 1500u at Nv 20)
  if (isSelected && !isDestroyed) {
    const caps = getBaseCapacities(base.level);
    const defRad = caps.maxDefenseRadius;
    ctx.save();
    ctx.strokeStyle = isMine ? 'rgba(16, 185, 129, 0.52)' : 'rgba(56, 189, 248, 0.36)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, defRad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(6, 10, 23, 0.88)';
    ctx.strokeStyle = isMine ? 'rgba(16, 185, 129, 0.65)' : 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.2;
    const tagY = -defRad;
    ctx.beginPath();
    ctx.roundRect(-118, tagY - 11, 236, 20, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isMine ? '#6ee7b7' : '#7dd3fc';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `RANGO DEFENSAS NV ${base.level}: ${defRad} U / 1500 U MÁX`,
      0,
      tagY - 1
    );
    ctx.restore();
  }

  // 9. Overhead Level & Health Bar + Base Name Plate (positioned cleanly above & below the 2x Star Base)
  draw25DOverheadBadge(
    ctx,
    0,
    -150,
    base.level,
    isDestroyed ? 0 : base.energy,
    base.maxEnergy,
    ringColor,
    1.38,
    true
  );

  const showDistLine = isSelected && !isMine && typeof distanceFromMyBase === 'number';
  const plaqueH = showDistLine ? 46 : 34;
  const plaqueY = 152;

  // Dark metallic name plaque below 2x base
  ctx.fillStyle = 'rgba(6, 10, 23, 0.92)';
  ctx.strokeStyle = isDestroyed
    ? '#ef4444'
    : isSelected
    ? '#ffffff'
    : 'rgba(148, 163, 184, 0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-106, plaqueY, 212, plaqueH, 6);
  ctx.fill();
  ctx.stroke();

  const isRebuildingNow = Boolean(
    isDestroyed && base.rebuildCompletesAt && base.rebuildCompletesAt > Date.now()
  );
  ctx.fillStyle = isRebuildingNow ? '#7dd3fc' : isDestroyed ? '#fca5a5' : '#f8fafc';
  ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    isRebuildingNow
      ? `${base.name} [RECONSTRUYENDO]`
      : isDestroyed
      ? `${base.name} [DESTRUIDA]`
      : base.name,
    0,
    plaqueY + 13
  );

  ctx.fillStyle = isRebuildingNow
    ? '#38bdf8'
    : isDestroyed
    ? '#f87171'
    : isMine
    ? '#4ade80'
    : isAlly
    ? '#38bdf8'
    : base.ownerName
    ? '#fca5a5'
    : '#cbd5e1';
  ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    isRebuildingNow
      ? 'RECUPERACIÓN EN CURSO (1 HORA)'
      : isDestroyed
      ? 'DESTRUIDA · RECONSTRUIR: 100,000 BLOCK (3D)'
      : base.ownerName
      ? `${base.ownerName}${isMine ? ' (TU BASE)' : isAlly ? ' (ALIADO)' : ''}`
      : `SIN RECLAMAR · ${(base.acquireCostBlocks || 300000).toLocaleString()} BLOCK`,
    0,
    plaqueY + 26
  );

  if (showDistLine) {
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText(`DISTANCIA A TU BASE: ${distanceFromMyBase.toLocaleString()} U`, 0, plaqueY + 38);
  }

  ctx.restore();
}

/**
 * Dibuja la Esfera de Poder Lumínico azul y blanco con ciertos destellos que dura 2 minutos
 * antes de que la Super Nave Titanus emerja de ella.
 */
export function draw25DTitanusPowerSphere(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sphereStartedAt: number,
  sphereEndsAt: number,
  nowMs: number
) {
  const totalDur = Math.max(1000, sphereEndsAt - sphereStartedAt);
  const elapsed = Math.max(0, nowMs - sphereStartedAt);
  const progress = Math.max(0, Math.min(1, elapsed / totalDur));
  const remSec = Math.max(0, Math.ceil((sphereEndsAt - nowMs) / 1000));
  const mm = String(Math.floor(remSec / 60)).padStart(2, '0');
  const ss = String(remSec % 60).padStart(2, '0');

  const pulse = 0.88 + 0.12 * Math.sin(nowMs * 0.006);
  const baseRadius = TITANUS_VISUAL_RADIUS * (0.48 + progress * 0.34) * pulse;

  ctx.save();
  ctx.translate(x, y);

  // 1. Anillo gravitacional elíptico en el plano espacial
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.58)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 18, baseRadius * 1.18, baseRadius * 1.18 * TILT_Y, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 2. Halo exterior de energía azul lumínica
  const outerHalo = ctx.createRadialGradient(0, -14, baseRadius * 0.12, 0, -14, baseRadius * 1.25);
  outerHalo.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  outerHalo.addColorStop(0.28, 'rgba(224, 242, 254, 0.88)');
  outerHalo.addColorStop(0.58, 'rgba(56, 189, 248, 0.52)');
  outerHalo.addColorStop(0.84, 'rgba(2, 132, 199, 0.22)');
  outerHalo.addColorStop(1, 'rgba(2, 132, 199, 0)');
  ctx.fillStyle = outerHalo;
  ctx.beginPath();
  ctx.arc(0, -14, baseRadius * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // 3. Esfera central de poder lumínico azul y blanco
  const sphereGrad = ctx.createRadialGradient(
    -baseRadius * 0.18,
    -14 - baseRadius * 0.18,
    baseRadius * 0.06,
    0,
    -14,
    baseRadius * 0.78
  );
  sphereGrad.addColorStop(0, '#ffffff');
  sphereGrad.addColorStop(0.36, '#e0f2fe');
  sphereGrad.addColorStop(0.72, '#38bdf8');
  sphereGrad.addColorStop(1, 'rgba(3, 105, 161, 0.85)');
  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  ctx.arc(0, -14, baseRadius * 0.78, 0, Math.PI * 2);
  ctx.fill();

  // Anillos meridianos giratorios alrededor de la esfera
  for (let r = 0; r < 3; r++) {
    const rot = nowMs * 0.0018 * (r % 2 === 0 ? 1 : -1) + (r * Math.PI) / 3;
    ctx.save();
    ctx.translate(0, -14);
    ctx.rotate(rot);
    ctx.strokeStyle = r === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(125, 211, 252, 0.68)';
    ctx.lineWidth = r === 0 ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, baseRadius * 0.84, baseRadius * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Destellos lumínicos ("con ciertos destellos") alrededor y dentro de la esfera
  const sparkleCount = 14;
  for (let i = 0; i < sparkleCount; i++) {
    const phase = (nowMs * 0.0022 + i * 0.41) % 1;
    const sparkleAlpha = Math.sin(phase * Math.PI);
    const ang = i * ((Math.PI * 2) / sparkleCount) + nowMs * 0.0009;
    const dist = baseRadius * (0.28 + 0.68 * ((i * 0.37) % 1));
    const sx = Math.cos(ang) * dist;
    const sy = -14 + Math.sin(ang) * dist * 0.86;
    const starLen = (10 + (i % 3) * 6) * sparkleAlpha;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.globalAlpha = sparkleAlpha;
    ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : '#bae6fd';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-starLen, 0);
    ctx.lineTo(starLen, 0);
    ctx.moveTo(0, -starLen);
    ctx.lineTo(0, starLen);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2 * sparkleAlpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Etiqueta superior de advertencia de la Esfera de Poder Lumínico
  const plaqueY = -baseRadius - 48;
  ctx.fillStyle = 'rgba(6, 14, 31, 0.92)';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-185, plaqueY - 16, 370, 32, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`ESFERA DE PODER LUMÍNICO · TITANUS EMERGE EN ${mm}:${ss}`, 0, plaqueY);

  ctx.restore();
}

/**
 * Dibuja el Super Rayo de Plasma color azul y blanco disparado por el Cañón Grande de Titanus
 * (tamaño 3% más pequeño que una base = 209.52 u, poder 350 en el centro hasta 75 en su límite,
 * velocidad de 50 a 500 en 3s y recorrido de 62,000 u desvaneciéndose al final).
 */
export function draw25DTitanusSuperRay(
  ctx: CanvasRenderingContext2D,
  ray: TitanusSuperRayInstance,
  nowMs: number
) {
  const maxDist = TITANUS_SUPER_RAY_MAX_DISTANCE;
  const distRatio = Math.max(0, Math.min(1, ray.distanceTraveled / maxDist));
  // Se va desvaneciendo gradualmente en el tramo final hasta desaparecer a las 62,000 u
  const fadeAlpha = distRatio < 0.82 ? 1 : Math.max(0, 1 - (distRatio - 0.82) / 0.18);
  if (fadeAlpha <= 0.01) return;

  const r = ray.radius; // 209.52 u (3% más pequeño que una base)
  // Pulso suave y estable para que el disparo no tiemble al salir del Cañón Grande
  const pulse = 0.985 + 0.015 * Math.sin(nowMs * 0.012);
  // Cola reducida en un 60% (TITANUS_SUPER_RAY_TAIL_LENGTH_FACTOR = 0.40)
  const tailScale = TITANUS_SUPER_RAY_TAIL_LENGTH_FACTOR; // 0.40 (60% más corto)

  ctx.save();
  ctx.translate(ray.x, ray.y);
  ctx.rotate(ray.angle);
  ctx.globalAlpha = fadeAlpha;

  // 0. ESTELA ARDIENTE PERSISTENTE 60% MÁS CORTA Y ESTABLE (sin temblor)
  const traveledFromMuzzle = Math.max(
    ray.distanceTraveled,
    Math.hypot(ray.x - ray.startX, ray.y - ray.startY)
  );
  const persistentTrailLen = Math.min(traveledFromMuzzle, r * 6.5 * tailScale); // 60% más corta (máx 2.6 * r)
  if (persistentTrailLen > 8) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const corridorGrad = ctx.createLinearGradient(-persistentTrailLen, 0, r * 0.22, 0);
    corridorGrad.addColorStop(0, 'rgba(2, 132, 199, 0)');
    corridorGrad.addColorStop(0.28, 'rgba(14, 165, 233, 0.28)');
    corridorGrad.addColorStop(0.62, 'rgba(56, 189, 248, 0.58)');
    corridorGrad.addColorStop(0.88, 'rgba(186, 230, 253, 0.82)');
    corridorGrad.addColorStop(1, 'rgba(255, 255, 255, 0.94)');

    ctx.fillStyle = corridorGrad;
    ctx.beginPath();
    ctx.moveTo(r * 0.15, -r * 0.56);
    ctx.quadraticCurveTo(
      -persistentTrailLen * 0.48,
      -r * 0.34,
      -persistentTrailLen,
      0
    );
    ctx.quadraticCurveTo(
      -persistentTrailLen * 0.48,
      r * 0.34,
      r * 0.15,
      r * 0.56
    );
    ctx.closePath();
    ctx.fill();

    // Partículas de plasma ionizado fluyendo de forma laminar en la cola corta
    const particleCount = 14;
    for (let p = 0; p < particleCount; p++) {
      const phase = (nowMs * 0.0018 + p / particleCount) % 1;
      const px = -phase * persistentTrailLen * 0.92;
      const laneOffset = ((p % 3) - 1) * r * 0.26 * (1 - phase * 0.65);
      const py = laneOffset + Math.sin(p * 2.1 + nowMs * 0.008) * r * 0.04 * (1 - phase);
      const pr = Math.max(3.5, (1 - phase * 0.75) * 14);
      const pGrad = ctx.createRadialGradient(px, py, 0.5, px, py, pr);
      pGrad.addColorStop(0, '#ffffff');
      pGrad.addColorStop(0.45, p % 2 === 0 ? '#bae6fd' : '#38bdf8');
      pGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 1. ESTRUCTURA TIPO PLASMA SOLAR CON LOS COLORES DE TITANUS (Azul, Cian, Blanco y Ardor Térmico)
  // Cola inmediata 60% más corta (antes r * 3.85, ahora r * 3.85 * 0.40 = r * 1.54)
  const wakeLen = Math.min(traveledFromMuzzle, r * 3.85 * tailScale);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Tres haces/núcleos de plasma estructurados como el Plasma Solar (1 central + 2 laterales escalonados)
  const boltLengthMain = Math.max(r * 0.95, wakeLen + r * 0.48);
  const boltLengthSide = Math.max(r * 0.78, wakeLen * 0.85 + r * 0.36);

  // Haz lateral superior de plasma azul-cian
  drawShortEnergyBolt(
    ctx,
    r * 0.28 - boltLengthSide * 0.5,
    -r * 0.34,
    boltLengthSide,
    r * 0.26,
    '#0284c7',
    '#e0f2fe'
  );
  // Haz lateral inferior de plasma azul-cian
  drawShortEnergyBolt(
    ctx,
    r * 0.28 - boltLengthSide * 0.5,
    r * 0.34,
    boltLengthSide,
    r * 0.26,
    '#0ea5e9',
    '#bae6fd'
  );
  // Haz central principal de super plasma blanco-cian ardiente
  drawShortEnergyBolt(
    ctx,
    r * 0.38 - boltLengthMain * 0.5,
    0,
    boltLengthMain,
    r * 0.38,
    '#38bdf8',
    '#ffffff'
  );

  // 2. Halo exterior de plasma ionizado (Poder 75 en el borde exterior de radio r = 209.52 u)
  const outerPlasmaGrad = ctx.createRadialGradient(r * 0.06, 0, r * 0.05, 0, 0, r * pulse);
  outerPlasmaGrad.addColorStop(0, '#ffffff');
  outerPlasmaGrad.addColorStop(0.28, '#f0f9ff');
  outerPlasmaGrad.addColorStop(0.52, 'rgba(125, 211, 252, 0.92)');
  outerPlasmaGrad.addColorStop(0.76, 'rgba(56, 189, 248, 0.68)');
  outerPlasmaGrad.addColorStop(0.92, 'rgba(14, 165, 233, 0.34)');
  outerPlasmaGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
  ctx.fillStyle = outerPlasmaGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
  ctx.fill();

  // 3. Celdas y filamentos magnéticos de plasma (estructura celular de plasma solar en tonos cian/azul/blanco)
  const plasmaArcCount = 6;
  for (let i = 0; i < plasmaArcCount; i++) {
    const baseAngle = (i * Math.PI * 2) / plasmaArcCount + nowMs * 0.0035;
    const nextAngle = baseAngle + Math.PI / plasmaArcCount;
    const innerR = r * 0.32;
    const ctrlR = r * 0.78;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(125, 211, 252, 0.78)';
    ctx.lineWidth = i % 2 === 0 ? 3.4 : 2.4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(baseAngle) * innerR, Math.sin(baseAngle) * innerR);
    ctx.quadraticCurveTo(
      Math.cos((baseAngle + nextAngle) * 0.5) * ctrlR,
      Math.sin((baseAngle + nextAngle) * 0.5) * ctrlR,
      Math.cos(nextAngle) * innerR,
      Math.sin(nextAngle) * innerR
    );
    ctx.stroke();
  }

  // Anillo de contención exterior en el radio exacto de impacto (r = 209.52 u)
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.88)';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Segundo anillo de compresión de plasma interno con sutil ardor térmico
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.42)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
  ctx.stroke();

  // 4. Tres esferas de plasma solar concentradas en la cabeza (1 central dominante + 2 laterales fusionadas)
  for (const [ox, oy, orbScale] of [
    [-r * 0.08, -r * 0.28, 0.34],
    [-r * 0.08, r * 0.28, 0.34],
    [r * 0.08, 0, 0.56],
  ] as const) {
    const subR = r * orbScale * pulse;
    const subGrad = ctx.createRadialGradient(ox + subR * 0.12, oy, 2, ox, oy, subR);
    subGrad.addColorStop(0, '#ffffff');
    subGrad.addColorStop(0.45, '#e0f2fe');
    subGrad.addColorStop(0.78, '#38bdf8');
    subGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
    ctx.fillStyle = subGrad;
    ctx.beginPath();
    ctx.arc(ox, oy, subR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Núcleo blanco-azulado incandescente de máximo poder (Poder 350 en el centro)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(r * 0.06, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

/**
 * Renderiza la colosal Super Nave Titanus:
 * - Tamaño 3 veces más grande que una base (TITANUS_VISUAL_RADIUS = 648 u)
 * - Color combinado de plateado con azul plateado, forma cilíndrica con alas tipo alienígena,
 *   impactante, agresiva, muy robusta y fuerte
 * - Luces LED en algunos lugares no tan brillantes
 * - 5 propulsores en la popa (que se sobrecargan en escape de 10% vida a vel 550 o a los 20 min a vel 700)
 * - 4 cañones robustos combinados con la forma de la nave (bolas de plasma verdoso poder 200)
 * - 6 lanzadores de plasma solar (poder 50)
 * - 10 pequeños disparadores láser cortos alrededor en puntos estratégicos (poder 12)
 * - En la parte de arriba: super arma "Cañón Grande" (10,000 de vida) que carga y dispara el super rayo azul y blanco
 */
function draw25DTitanusShip(
  ctx: CanvasRenderingContext2D,
  ship: ShipInstance,
  isSelected: boolean,
  nowMs: number
) {
  const sz = TITANUS_VISUAL_RADIUS * 0.54; // Escala estructural para cubrir un radio total de 648 u (3x Base Estelar)
  const cosA = Math.cos(ship.angle);
  const sinA = Math.sin(ship.angle);
  const hoverBob = activeRender2DMode ? 0 : Math.sin(nowMs * 0.0028 + ship.x * 0.005) * 4.2;
  const ringOffsetY = activeRender2DMode ? 0 : 24;

  ctx.save();
  ctx.translate(ship.x, ship.y);

  // 1. Anillo táctico colosal en el plano espacial (radio = 648 u = 3x Base Estelar)
  ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(56, 189, 248, 0.62)';
  ctx.lineWidth = isSelected ? 4.2 : 2.8;
  ctx.beginPath();
  ctx.ellipse(
    0,
    ringOffsetY,
    TITANUS_VISUAL_RADIUS,
    TITANUS_VISUAL_RADIUS * TILT_Y,
    0,
    0,
    Math.PI * 2
  );
  ctx.stroke();

  if (!activeRender2DMode) {
    const auraGrad = ctx.createRadialGradient(
      0,
      24,
      TITANUS_VISUAL_RADIUS * 0.18,
      0,
      24,
      TITANUS_VISUAL_RADIUS
    );
    auraGrad.addColorStop(0, 'rgba(15, 23, 42, 0.35)');
    auraGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.14)');
    auraGrad.addColorStop(1, 'rgba(239, 68, 68, 0.22)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.ellipse(
      0,
      24,
      TITANUS_VISUAL_RADIUS,
      TITANUS_VISUAL_RADIUS * TILT_Y,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.translate(0, hoverBob);

  // 2. LOS 5 PROPULSORES ("5 propulsores"): Se intensifican al cargar/escapar a 550 o 700 de velocidad
  const isFleeBoost =
    ship.titanusPhase === 'low_hp_fleeing' || ship.titanusPhase === 'timeout_fleeing';
  const isChargingThrusters = ship.titanusPhase === 'low_hp_charging';
  const thrusterMultiplier =
    ship.titanusPhase === 'timeout_fleeing'
      ? 2.65
      : ship.titanusPhase === 'low_hp_fleeing'
      ? 2.25
      : isChargingThrusters
      ? 1.75
      : 1.15;

  const fiveThrusterOffsetsY = [-0.56, -0.28, 0, 0.28, 0.56];
  for (let idx = 0; idx < fiveThrusterOffsetsY.length; idx++) {
    const ty = fiveThrusterOffsetsY[idx] * sz;
    const tx = (idx === 2 ? -1.08 : Math.abs(idx - 2) === 1 ? -1.01 : -0.92) * sz;
    const tz = (idx === 2 ? 18 : 14) * GRAPHICS_ROBUSTNESS_FACTOR;

    // Tobera cilíndrica blindada del propulsor
    const nozzleHousing: Array<[number, number]> = [
      [tx + sz * 0.12, ty - sz * 0.075],
      [tx + sz * 0.12, ty + sz * 0.075],
      [tx - sz * 0.05, ty + sz * 0.095],
      [tx - sz * 0.05, ty - sz * 0.095],
    ];
    drawExtrudedHullBlock(
      ctx,
      nozzleHousing,
      tz - 6,
      tz + 6,
      cosA,
      sinA,
      '#0f172a',
      '#475569',
      '#94a3b8',
      1.6
    );

    // Chorro de plasma azul-blanco del propulsor
    const pStart = projectShipPt(tx - sz * 0.04, ty, tz, cosA, sinA);
    const flicker = 0.92 + 0.16 * Math.sin(nowMs * 0.035 + idx * 1.4);
    const plumeLen = sz * (0.48 * thrusterMultiplier * flicker) * (idx === 2 ? 1.22 : 1.0);
    const plumeHalfW = sz * (idx === 2 ? 0.095 : 0.075) * (isFleeBoost ? 1.35 : 1);
    const pEnd = projectShipPt(tx - sz * 0.04 - plumeLen, ty, tz, cosA, sinA);
    const pLeft = projectShipPt(tx - sz * 0.04, ty - plumeHalfW, tz, cosA, sinA);
    const pRight = projectShipPt(tx - sz * 0.04, ty + plumeHalfW, tz, cosA, sinA);

    const plumeGrad = ctx.createLinearGradient(pStart.x, pStart.y, pEnd.x, pEnd.y);
    plumeGrad.addColorStop(0, '#ffffff');
    plumeGrad.addColorStop(0.28, '#e0f2fe');
    plumeGrad.addColorStop(0.65, '#38bdf8');
    plumeGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');

    ctx.save();
    ctx.fillStyle = plumeGrad;
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pEnd.x, pEnd.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Gradientes metálicos combinados: Plateado con Azul Plateado ("color combinado de plateado con azul plateado")
  const silverBlueWingGrad = ctx.createLinearGradient(-sz * 1.2, -sz * 1.4, sz * 1.2, sz * 1.4);
  silverBlueWingGrad.addColorStop(0, '#e2e8f0'); // Plateado brillante
  silverBlueWingGrad.addColorStop(0.32, '#93c5fd'); // Azul plateado claro
  silverBlueWingGrad.addColorStop(0.65, '#64748b'); // Plateado acero
  silverBlueWingGrad.addColorStop(1, '#1e3a8a'); // Azul plateado profundo

  const silverCylinderGrad = ctx.createLinearGradient(-sz, -sz * 0.5, sz * 1.2, sz * 0.5);
  silverCylinderGrad.addColorStop(0, '#f8fafc');
  silverCylinderGrad.addColorStop(0.28, '#cbd5e1');
  silverCylinderGrad.addColorStop(0.58, '#7dd3fc');
  silverCylinderGrad.addColorStop(0.84, '#475569');
  silverCylinderGrad.addColorStop(1, '#1e293b');

  // 3. ALAS BIOMECÁNICAS TIPO ALIENÍGENA (Agresivas, barridas, muy robustas y fuertes)
  for (const side of [-1, 1]) {
    // Ala principal exterior con garras alienígenas hacia proa y popa
    const mainAlienWing: Array<[number, number]> = [
      [sz * 0.68, side * sz * 0.28],
      [sz * 0.96, side * sz * 0.76],
      [sz * 0.42, side * sz * 1.42],
      [-sz * 0.18, side * sz * 1.56],
      [-sz * 0.78, side * sz * 1.24],
      [-sz * 0.54, side * sz * 0.78],
      [-sz * 0.86, side * sz * 0.36],
    ];
    drawExtrudedHullBlock(
      ctx,
      mainAlienWing,
      6,
      20,
      cosA,
      sinA,
      '#1e293b',
      silverBlueWingGrad,
      '#bae6fd',
      2.2
    );

    // Sub-ala blindada superior azul-plateada con nervaduras biomecánicas
    const upperWingPlate: Array<[number, number]> = [
      [sz * 0.54, side * sz * 0.34],
      [sz * 0.72, side * sz * 0.74],
      [sz * 0.24, side * sz * 1.18],
      [-sz * 0.34, side * sz * 1.22],
      [-sz * 0.62, side * sz * 0.52],
    ];
    drawExtrudedHullBlock(
      ctx,
      upperWingPlate,
      20,
      28,
      cosA,
      sinA,
      '#1e3a8a',
      silverCylinderGrad,
      '#e2e8f0',
      1.8
    );
  }

  // 4. CUERPO CENTRAL DE FORMA CILÍNDRICA SEGMENTADA ("forma un poco cilindrica, muy robusta y fuerte")
  // Base acorazada inferior del cilindro alienígena
  const lowerCylinderChassis: Array<[number, number]> = [
    [sz * 1.38, 0],
    [sz * 1.08, -sz * 0.36],
    [sz * 0.35, -sz * 0.48],
    [-sz * 0.48, -sz * 0.48],
    [-sz * 0.98, -sz * 0.36],
    [-sz * 1.08, 0],
    [-sz * 0.98, sz * 0.36],
    [-sz * 0.48, sz * 0.48],
    [sz * 0.35, sz * 0.48],
    [sz * 1.08, sz * 0.36],
  ];
  drawExtrudedHullBlock(
    ctx,
    lowerCylinderChassis,
    10,
    28,
    cosA,
    sinA,
    '#0f172a',
    silverCylinderGrad,
    '#cbd5e1',
    2.4
  );

  // Lomo cilíndrico abovedado multi-anillo (da el volumen cilíndrico 3D pesado)
  const dorsalCylinderCore: Array<[number, number]> = [
    [sz * 1.24, 0],
    [sz * 0.92, -sz * 0.28],
    [sz * 0.28, -sz * 0.36],
    [-sz * 0.45, -sz * 0.36],
    [-sz * 0.88, -sz * 0.25],
    [-sz * 0.94, 0],
    [-sz * 0.88, sz * 0.25],
    [-sz * 0.45, sz * 0.36],
    [sz * 0.28, sz * 0.36],
    [sz * 0.92, sz * 0.28],
  ];
  drawExtrudedHullBlock(
    ctx,
    dorsalCylinderCore,
    28,
    42,
    cosA,
    sinA,
    '#1e293b',
    silverBlueWingGrad,
    '#e2e8f0',
    2.1
  );

  // Costillas anulares cilíndricas a lo largo del fuselaje para acentuar la geometría cilíndrica alienígena
  const cylinderRibPositionsX = [-0.66, -0.32, 0.04, 0.4, 0.74];
  const topCylZ = 42 * GRAPHICS_ROBUSTNESS_FACTOR + 0.5;
  for (const rx of cylinderRibPositionsX) {
    const ribHalfW = (1 - Math.abs(rx) * 0.38) * sz * 0.34;
    const ribBand: Array<[number, number]> = [
      [(rx + 0.06) * sz, -ribHalfW],
      [(rx - 0.06) * sz, -ribHalfW],
      [(rx - 0.06) * sz, ribHalfW],
      [(rx + 0.06) * sz, ribHalfW],
    ];
    drawProjectedPolygon(ctx, ribBand, topCylZ, cosA, sinA);
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.4;
    ctx.fill();
    ctx.stroke();
  }

  // Mandíbulas / espolones frontales agresivos de proa alienígena
  for (const side of [-1, 1]) {
    const prowMandible: Array<[number, number]> = [
      [sz * 1.56, side * sz * 0.09],
      [sz * 1.18, side * sz * 0.32],
      [sz * 0.82, side * sz * 0.26],
      [sz * 1.06, side * sz * 0.05],
    ];
    drawExtrudedHullBlock(
      ctx,
      prowMandible,
      16,
      32,
      cosA,
      sinA,
      '#1e293b',
      '#cbd5e1',
      '#93c5fd',
      1.8
    );
  }

  // 5. LUCES LED EN ALGUNOS LUGARES NO TAN BRILLANTES ("con luces led en algunos lugares no tan brillantes")
  const subtleLedPulse = 0.42 + 0.16 * Math.sin(nowMs * 0.004);
  const ledStrips: Array<[number, number, number, number, number]> = [
    // [x1, y1, x2, y2, z]
    [sz * 0.62, -sz * 0.52, sz * 0.18, -sz * 1.08, 28.5 * GRAPHICS_ROBUSTNESS_FACTOR],
    [sz * 0.62, sz * 0.52, sz * 0.18, sz * 1.08, 28.5 * GRAPHICS_ROBUSTNESS_FACTOR],
    [-sz * 0.12, -sz * 1.12, -sz * 0.52, -sz * 0.64, 28.5 * GRAPHICS_ROBUSTNESS_FACTOR],
    [-sz * 0.12, sz * 1.12, -sz * 0.52, sz * 0.64, 28.5 * GRAPHICS_ROBUSTNESS_FACTOR],
    [sz * 0.82, -sz * 0.18, -sz * 0.68, -sz * 0.18, topCylZ + 0.6],
    [sz * 0.82, sz * 0.18, -sz * 0.68, sz * 0.18, topCylZ + 0.6],
  ];
  ctx.save();
  ctx.strokeStyle = `rgba(125, 211, 252, ${subtleLedPulse.toFixed(2)})`;
  ctx.lineWidth = 2.4;
  for (const [lx1, ly1, lx2, ly2, lz] of ledStrips) {
    const p1 = projectShipPt(lx1, ly1, lz, cosA, sinA);
    const p2 = projectShipPt(lx2, ly2, lz, cosA, sinA);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }
  ctx.restore();

  // 6. ARMAMENTO 1: 4 CAÑONES ROBUSTOS COMBINADOS CON LA FORMA DE LA NAVE (Bolas de plasma verdoso, Poder 200)
  // Con movimiento dinámico de rotación apuntando hacia donde van a disparar ("agrega movimiento de las armas que tiene Titanus además del cañón, que apunten donde van disparar")
  const robustGreenCannons: Array<[number, number, number]> = [
    [sz * 0.72, -sz * 0.56, 29],
    [sz * 0.72, sz * 0.56, 29],
    [-sz * 0.24, -sz * 0.88, 29],
    [-sz * 0.24, sz * 0.88, 29],
  ];
  for (let cIdx = 0; cIdx < robustGreenCannons.length; cIdx++) {
    const [cx, cy, cz] = robustGreenCannons[cIdx];
    const sideSign = cy < 0 ? -1 : 1;
    const rawAimWorld = ship.titanusGreenCannonAngles?.[cIdx] ?? ship.angle;
    const relAim = rawAimWorld - ship.angle;
    const rCos = Math.cos(relAim);
    const rSin = Math.sin(relAim);
    const rotLocal = (lx: number, ly: number): [number, number] => [
      cx + lx * rCos - ly * rSin,
      cy + lx * rSin + ly * rCos,
    ];

    // Base acorazada pesada integrada con la geometría del ala/casco
    const sponsonBasePoly: Array<[number, number]> = [
      [cx + sz * 0.21, cy - sz * 0.095],
      [cx + sz * 0.21, cy + sz * 0.095],
      [cx - sz * 0.18, cy + sz * 0.135],
      [cx - sz * 0.22, cy],
      [cx - sz * 0.18, cy - sz * 0.135],
    ];
    drawExtrudedHullBlock(
      ctx,
      sponsonBasePoly,
      cz - 7,
      cz + 5,
      cosA,
      sinA,
      '#0f172a',
      silverBlueWingGrad,
      '#cbd5e1',
      2.0
    );

    // Segundo nivel rotatorio: Cámara superior de compresión de plasma verdoso orientada hacia el objetivo
    const upperTurretHousing: Array<[number, number]> = [
      rotLocal(sz * 0.16, -sz * 0.068),
      rotLocal(sz * 0.16, sz * 0.068),
      rotLocal(-sz * 0.12, sz * 0.088),
      rotLocal(-sz * 0.12, -sz * 0.088),
    ];
    drawExtrudedHullBlock(
      ctx,
      upperTurretHousing,
      cz + 5,
      cz + 12,
      cosA,
      sinA,
      '#1e293b',
      '#94a3b8',
      '#e2e8f0',
      1.7
    );

    // Cañón pesado extruido con rieles gemelos de contención apuntando hacia `rawAimWorld`
    const barrelPoly: Array<[number, number]> = [
      rotLocal(sz * 0.31, -sz * 0.036),
      rotLocal(sz * 0.31, sz * 0.036),
      rotLocal(sz * 0.11, sz * 0.052),
      rotLocal(sz * 0.11, -sz * 0.052),
    ];
    drawExtrudedHullBlock(
      ctx,
      barrelPoly,
      cz + 6,
      cz + 11,
      cosA,
      sinA,
      '#064e3b',
      '#334155',
      '#86efac',
      1.5
    );

    // Núcleo reactor superior esmeralda y boca de fuego de plasma verdoso de alta calidad
    const [chX, chY] = rotLocal(-sz * 0.02, sideSign * sz * 0.01);
    const chamberPt = projectShipPt(
      chX,
      chY,
      (cz + 12.5) * GRAPHICS_ROBUSTNESS_FACTOR,
      cosA,
      sinA
    );
    ctx.fillStyle = '#052e16';
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(chamberPt.x, chamberPt.y, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const [mzX, mzY] = rotLocal(sz * 0.3, 0);
    const muzzlePt = projectShipPt(
      mzX,
      mzY,
      (cz + 9.2) * GRAPHICS_ROBUSTNESS_FACTOR,
      cosA,
      sinA
    );
    const greenMuzzleGrad = ctx.createRadialGradient(
      muzzlePt.x,
      muzzlePt.y,
      1.5,
      muzzlePt.x,
      muzzlePt.y,
      11.5
    );
    greenMuzzleGrad.addColorStop(0, '#ffffff');
    greenMuzzleGrad.addColorStop(0.38, '#86efac');
    greenMuzzleGrad.addColorStop(0.75, '#22c55e');
    greenMuzzleGrad.addColorStop(1, 'rgba(20, 83, 45, 0.2)');
    ctx.fillStyle = greenMuzzleGrad;
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(muzzlePt.x, muzzlePt.y, 10.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 7. ARMAMENTO 2: 6 LANZADORES DE PLASMA SOLAR ROBUSTOS (Poder 50)
  // Con movimiento rotatorio apuntando hacia su objetivo
  const solarPlasmaLaunchers: Array<[number, number, number]> = [
    [sz * 0.96, -sz * 0.24, 34],
    [sz * 0.96, sz * 0.24, 34],
    [sz * 0.26, -sz * 0.42, 34],
    [sz * 0.26, sz * 0.42, 34],
    [-sz * 0.46, -sz * 0.42, 34],
    [-sz * 0.46, sz * 0.42, 34],
  ];
  for (let sIdx = 0; sIdx < solarPlasmaLaunchers.length; sIdx++) {
    const [sx, sy, szElev] = solarPlasmaLaunchers[sIdx];
    const solarAimWorld = ship.titanusSolarLauncherAngles?.[sIdx] ?? ship.angle;
    const relSolarAim = solarAimWorld - ship.angle;
    const sCos = Math.cos(relSolarAim);
    const sSin = Math.sin(relSolarAim);

    // Torreta hexagonal acorazada 3D para cada lanzador de plasma solar
    const podR = sz * 0.068;
    const solarPodPoly: Array<[number, number]> = [
      [sx + podR * 1.25 * sCos, sy + podR * 1.25 * sSin],
      [sx + podR * 0.45 * sCos + podR * 0.85 * sSin, sy + podR * 0.45 * sSin - podR * 0.85 * sCos],
      [sx - podR * 0.85 * sCos + podR * 0.85 * sSin, sy - podR * 0.85 * sSin - podR * 0.85 * sCos],
      [sx - podR * 1.15 * sCos, sy - podR * 1.15 * sSin],
      [sx - podR * 0.85 * sCos - podR * 0.85 * sSin, sy - podR * 0.85 * sSin + podR * 0.85 * sCos],
      [sx + podR * 0.45 * sCos - podR * 0.85 * sSin, sy + podR * 0.45 * sSin + podR * 0.85 * sCos],
    ];
    drawExtrudedHullBlock(
      ctx,
      solarPodPoly,
      szElev - 3,
      szElev + 4.5,
      cosA,
      sinA,
      '#1e293b',
      '#64748b',
      '#cbd5e1',
      1.5
    );

    const pt = projectShipPt(
      sx + podR * 0.15 * sCos,
      sy + podR * 0.15 * sSin,
      (szElev + 5) * GRAPHICS_ROBUSTNESS_FACTOR,
      cosA,
      sinA
    );
    const tipPt = projectShipPt(
      sx + podR * 1.55 * sCos,
      sy + podR * 1.55 * sSin,
      (szElev + 4.5) * GRAPHICS_ROBUSTNESS_FACTOR,
      cosA,
      sinA
    );

    // Rieles dobles de aceleración solar orientados hacia el objetivo
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(tipPt.x, tipPt.y);
    ctx.stroke();

    const solarCoreGrad = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, 8.2);
    solarCoreGrad.addColorStop(0, '#ffffff');
    solarCoreGrad.addColorStop(0.45, '#fde047');
    solarCoreGrad.addColorStop(0.85, '#f59e0b');
    solarCoreGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = solarCoreGrad;
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 8. ARMAMENTO 3: 10 DISPARADORES LÁSER CORTOS EN PUNTOS ESTRATÉGICOS (Poder 12)
  // Con movimiento rotatorio apuntando hacia su objetivo
  const miniLaserBlasters: Array<[number, number, number]> = [
    [sz * 1.28, -sz * 0.12, 30],
    [sz * 1.28, sz * 0.12, 30],
    [sz * 0.52, -sz * 1.16, 22],
    [sz * 0.52, sz * 1.16, 22],
    [-sz * 0.04, -sz * 1.38, 22],
    [-sz * 0.04, sz * 1.38, 22],
    [-sz * 0.62, -sz * 1.08, 22],
    [-sz * 0.62, sz * 1.08, 22],
    [-sz * 0.84, -sz * 0.26, 30],
    [-sz * 0.84, sz * 0.26, 30],
  ];
  for (let lIdx = 0; lIdx < miniLaserBlasters.length; lIdx++) {
    const [mx, my, mz] = miniLaserBlasters[lIdx];
    const mPod = sz * 0.038;
    const outSign = my < 0 ? -1 : 1;
    const defaultLocalAngle = Math.atan2(outSign * 0.35, 1.5);
    const laserAimWorld =
      ship.titanusMiniLaserAngles?.[lIdx] ?? ship.angle + defaultLocalAngle;
    const relLaserAim = laserAimWorld - ship.angle;
    const lCos = Math.cos(relLaserAim);
    const lSin = Math.sin(relLaserAim);

    const microTurretPoly: Array<[number, number]> = [
      [mx + mPod * 1.2 * lCos + mPod * 0.7 * lSin, my + mPod * 1.2 * lSin - mPod * 0.7 * lCos],
      [mx + mPod * 1.2 * lCos - mPod * 0.7 * lSin, my + mPod * 1.2 * lSin + mPod * 0.7 * lCos],
      [mx - mPod * lCos - mPod * 0.9 * lSin, my - mPod * lSin + mPod * 0.9 * lCos],
      [mx - mPod * lCos + mPod * 0.9 * lSin, my - mPod * lSin - mPod * 0.9 * lCos],
    ];
    drawExtrudedHullBlock(
      ctx,
      microTurretPoly,
      mz - 2,
      mz + 3,
      cosA,
      sinA,
      '#0f172a',
      '#475569',
      '#93c5fd',
      1.3
    );

    const pt = projectShipPt(mx, my, (mz + 3.4) * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
    const barrelTip = projectShipPt(
      mx + mPod * 1.75 * lCos,
      my + mPod * 1.75 * lSin,
      (mz + 3.4) * GRAPHICS_ROBUSTNESS_FACTOR,
      cosA,
      sinA
    );

    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(barrelTip.x, barrelTip.y);
    ctx.stroke();

    ctx.fillStyle = '#0c4a6e';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // 9. SUPER ARMA EN LA PARTE DE ARRIBA: "CAÑÓN GRANDE" (10,000 de vida, atacable directamente con prioridad 40%)
  // Incluye SHADER DE ARDOR ("Implementa un shader de ardor para el cañón principal")
  const bigCannonEnergy = Math.max(0, ship.titanusBigCannonEnergy ?? 0);
  const bigCannonMax = Math.max(1, ship.titanusBigCannonMaxEnergy ?? 10000);
  const bigCannonAlive = bigCannonEnergy > 0;
  const cannonAimAngle = ship.titanusSuperRayTargetAngle ?? ship.angle;
  const cCos = Math.cos(cannonAimAngle);
  const cSin = Math.sin(cannonAimAngle);

  // Nivel 1 del Cañón Grande: Ciudadela dorsal octogonal acorazada sobre el lomo de Titanus (z = 42 a z = 54)
  const bigCannonCitadelPoly: Array<[number, number]> = [
    [sz * 0.34, -sz * 0.11],
    [sz * 0.34, sz * 0.11],
    [sz * 0.16, sz * 0.29],
    [-sz * 0.16, sz * 0.29],
    [-sz * 0.34, sz * 0.11],
    [-sz * 0.34, -sz * 0.11],
    [-sz * 0.16, -sz * 0.29],
    [sz * 0.16, -sz * 0.29],
  ];
  drawExtrudedHullBlock(
    ctx,
    bigCannonCitadelPoly,
    42,
    54,
    cosA,
    sinA,
    '#0f172a',
    bigCannonAlive ? silverBlueWingGrad : '#334155',
    bigCannonAlive ? '#e2e8f0' : '#64748b',
    2.4
  );

  // Nivel 2 del Cañón Grande: Anillo de rotación blindado y cámara de condensación (z = 54 a z = 64)
  const bigCannonUpperRingPoly: Array<[number, number]> = [
    [sz * 0.24, 0],
    [sz * 0.15, -sz * 0.21],
    [-sz * 0.15, -sz * 0.21],
    [-sz * 0.24, 0],
    [-sz * 0.15, sz * 0.21],
    [sz * 0.15, sz * 0.21],
  ];
  drawExtrudedHullBlock(
    ctx,
    bigCannonUpperRingPoly,
    54,
    64,
    cosA,
    sinA,
    '#1e293b',
    bigCannonAlive ? '#93c5fd' : '#1e293b',
    bigCannonAlive ? '#ffffff' : '#475569',
    2.2
  );

  const cannonCenterPt = projectShipPt(0, 0, 65 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
  ctx.save();
  // Anclar el Cañón Grande sin el balanceo vertical hoverBob para que su punta coincida exactamente con el punto de salida del Super Rayo y no tiemble
  ctx.translate(cannonCenterPt.x, cannonCenterPt.y - hoverBob);

  if (bigCannonAlive) {
    // Rieles pesados gemelos y tubo acelerador central del Cañón Grande orientados hacia `cannonAimAngle`
    const barrelLen = sz * 0.48;
    const bx = cCos * barrelLen;
    const by = cSin * barrelLen * TILT_Y;
    const tipX = bx * 1.02;
    const tipY = by * 1.02;
    const breechX = -cCos * (sz * 0.14);
    const breechY = -cSin * (sz * 0.14) * TILT_Y;
    const perpX = -cSin * 18;
    const perpY = cCos * 18 * TILT_Y;

    // Sombra/carcasa inferior acorazada del cañón
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(breechX, breechY);
    ctx.lineTo(bx * 0.92, by * 0.92);
    ctx.stroke();

    // Rieles exteriores blindados azul-plateados muy robustos
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 11.5;
    ctx.beginPath();
    ctx.moveTo(breechX + perpX * 0.85, breechY + perpY * 0.85);
    ctx.lineTo(bx + perpX * 0.68, by + perpY * 0.68);
    ctx.moveTo(breechX - perpX * 0.85, breechY - perpY * 0.85);
    ctx.lineTo(bx - perpX * 0.68, by - perpY * 0.68);
    ctx.stroke();

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(breechX + perpX * 0.85, breechY + perpY * 0.85);
    ctx.lineTo(bx + perpX * 0.68, by + perpY * 0.68);
    ctx.moveTo(breechX - perpX * 0.85, breechY - perpY * 0.85);
    ctx.lineTo(bx - perpX * 0.68, by - perpY * 0.68);
    ctx.stroke();

    // Conducto central de plasma ardiente entre los dos rieles hasta la punta exacta (tipX, tipY)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Bobinas anulares de compresión a lo largo del Cañón Grande
    for (const coilFrac of [0.32, 0.58, 0.84]) {
      const cxPt = bx * coilFrac;
      const cyPt = by * coilFrac;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cxPt - perpX * 0.82, cyPt - perpY * 0.82);
      ctx.lineTo(cxPt + perpX * 0.82, cyPt + perpY * 0.82);
      ctx.stroke();
    }

    // === SHADER DE ARDOR DEL CAÑÓN PRINCIPAL ("Implementa un shader de ardor para el cañón principal") ===
    // Renderizado aditivo multi-capa con ondas térmicas incandescentes, respiraderos ígneos y corona de plasma ardiendo en la punta
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const recentFireAge = Math.max(0, nowMs - (ship.titanusLastSuperRayAt || 0));
    const postFireHeat = recentFireAge < 6500 ? Math.pow(1 - recentFireAge / 6500, 1.2) : 0;
    const isChargingRay = Boolean(ship.titanusSuperRayChargeStartedAt);
    const chargeHeat = isChargingRay
      ? Math.min(1, Math.max(0.25, (nowMs - (ship.titanusSuperRayChargeStartedAt || nowMs)) / 2200))
      : 0;
    const burnShaderIntensity = Math.min(
      1.35,
      0.52 + 0.12 * Math.sin(nowMs * 0.01) + chargeHeat * 0.65 + postFireHeat * 0.48
    );

    // 1. Manto térmico incandescente a lo largo de los rieles y cámara del Cañón Grande
    const railBurnGrad = ctx.createLinearGradient(breechX, breechY, tipX, tipY);
    railBurnGrad.addColorStop(0, `rgba(14, 165, 233, ${(0.32 * burnShaderIntensity).toFixed(2)})`);
    railBurnGrad.addColorStop(0.45, `rgba(56, 189, 248, ${(0.62 * burnShaderIntensity).toFixed(2)})`);
    railBurnGrad.addColorStop(0.78, `rgba(251, 146, 60, ${(0.52 * burnShaderIntensity).toFixed(2)})`);
    railBurnGrad.addColorStop(1, `rgba(255, 255, 255, ${(0.92 * burnShaderIntensity).toFixed(2)})`);

    ctx.strokeStyle = railBurnGrad;
    ctx.lineWidth = 18.5;
    ctx.beginPath();
    ctx.moveTo(breechX * 0.6, breechY * 0.6);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // 2. Ondas de calor / arcos de combustión a lo largo de los rieles del Cañón Principal
    for (const side of [-1, 1]) {
      ctx.strokeStyle =
        side > 0
          ? `rgba(186, 230, 253, ${(0.75 * burnShaderIntensity).toFixed(2)})`
          : `rgba(253, 224, 71, ${(0.58 * burnShaderIntensity).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let step = 0; step <= 8; step++) {
        const t = step / 8;
        const shimmer = Math.sin(nowMs * 0.018 + step * 1.4 + side) * 0.16;
        const px = tipX * t + perpX * (side * 0.62 + shimmer);
        const py = tipY * t + perpY * (side * 0.62 + shimmer);
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // 3. Respiraderos térmicos en las bobinas del cañón
    for (const ventFrac of [0.28, 0.54, 0.78, 1.0]) {
      const vx = tipX * ventFrac;
      const vy = tipY * ventFrac;
      const ventR = 8.5 + ventFrac * 5.5;
      const vGrad = ctx.createRadialGradient(vx, vy, 1, vx, vy, ventR);
      vGrad.addColorStop(0, '#ffffff');
      vGrad.addColorStop(0.45, 'rgba(125, 211, 252, 0.78)');
      vGrad.addColorStop(0.78, 'rgba(249, 115, 22, 0.42)');
      vGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.arc(vx, vy, ventR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boca ígnea en la misma punta del Cañón Grande (tipX, tipY)
    const muzzleGlowRadius = 25 * (0.94 + 0.12 * burnShaderIntensity);
    const muzzleGlow = ctx.createRadialGradient(tipX, tipY, 2, tipX, tipY, muzzleGlowRadius);
    muzzleGlow.addColorStop(0, '#ffffff');
    muzzleGlow.addColorStop(0.38, '#e0f2fe');
    muzzleGlow.addColorStop(0.68, '#38bdf8');
    muzzleGlow.addColorStop(0.88, 'rgba(249, 115, 22, 0.45)');
    muzzleGlow.addColorStop(1, 'rgba(2, 132, 199, 0)');
    ctx.fillStyle = muzzleGlow;
    ctx.beginPath();
    ctx.arc(tipX, tipY, muzzleGlowRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cúpula blindada superior del reactor del Cañón Grande
    const domeGrad = ctx.createRadialGradient(-6, -6, 4, 0, 0, 32);
    domeGrad.addColorStop(0, '#ffffff');
    domeGrad.addColorStop(0.35, '#bae6fd');
    domeGrad.addColorStop(0.7, '#3b82f6');
    domeGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = domeGrad;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Anillo interior y núcleo energético del domo
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.stroke();

    // Si el Cañón Grande está cargando energía, la esfera de plasma se condensa en la misma punta (tipX, tipY) sin temblar
    if (ship.titanusSuperRayChargeStartedAt) {
      const chargeElapsed = Math.max(0, nowMs - ship.titanusSuperRayChargeStartedAt);
      const chargeProg = Math.max(0.15, Math.min(1, chargeElapsed / 2200));
      const orbR = (26 + chargeProg * 52) * (0.98 + 0.02 * Math.sin(nowMs * 0.015));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cg = ctx.createRadialGradient(tipX, tipY, 3, tipX, tipY, orbR);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.35, '#f0f9ff');
      cg.addColorStop(0.68, '#38bdf8');
      cg.addColorStop(0.88, 'rgba(251, 146, 60, 0.55)');
      cg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(tipX, tipY, orbR, 0, Math.PI * 2);
      ctx.fill();

      // Anillos concéntricos de plasma condensándose en la punta del Cañón Grande
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(tipX, tipY, orbR * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Cañón Grande destruido (0 / 10,000 de energía)
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(12, 14);
    ctx.moveTo(14, -12);
    ctx.lineTo(-10, 12);
    ctx.stroke();
  }
  ctx.restore();

  // 10. PLACA SUPERIOR DE ENERGÍA DE TITANUS (50,000 HP) Y DE SU CAÑÓN GRANDE (10,000 HP)
  const hudY = -sz * 1.15 - 64;
  draw25DOverheadBadge(
    ctx,
    0,
    hudY,
    ship.level,
    ship.energy,
    ship.maxEnergy,
    '#38bdf8',
    1.62,
    true
  );

  // Placa táctica superior con el nombre "SUPER NAVE TITANUS", estado del Cañón Grande y botín acumulado
  const plaqueY = hudY - 54;
  ctx.fillStyle = 'rgba(6, 10, 24, 0.94)';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(-185, plaqueY, 370, 42, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  const phaseLabel =
    ship.titanusPhase === 'low_hp_charging'
      ? 'CARGANDO PROPULSORES (2S)'
      : ship.titanusPhase === 'low_hp_fleeing'
      ? 'IMPULSO DE ESCAPE · VEL 550'
      : ship.titanusPhase === 'timeout_fleeing'
      ? '5 PROPULSORES · VEL 700'
      : 'ENEMIGA DE TODOS · TREGUA ENTRE BASES';
  const titanusLv = Math.max(1, Math.min(TITANUS_MAX_LEVEL, Math.floor(ship.level || 1)));
  ctx.fillText(`SUPER NAVE TITANUS Nv. ${titanusLv}/${TITANUS_MAX_LEVEL} · ${phaseLabel}`, 0, plaqueY + 15);

  const cannonPct = Math.round((bigCannonEnergy / bigCannonMax) * 100);
  ctx.fillStyle = bigCannonAlive ? '#7dd3fc' : '#f87171';
  ctx.font = '700 10.5px "JetBrains Mono", monospace';
  ctx.fillText(
    bigCannonAlive
      ? `CAÑÓN GRANDE: ${bigCannonEnergy.toLocaleString()} / ${bigCannonMax.toLocaleString()} (${cannonPct}%) · BOTÍN: ${(ship.cargoCrystals || 0).toLocaleString()} CR / ${(ship.titanusStoredBlocks || 0).toLocaleString()} BL`
      : `CAÑÓN GRANDE DESTRUIDO · BOTÍN: ${(ship.cargoCrystals || 0).toLocaleString()} CR / ${(ship.titanusStoredBlocks || 0).toLocaleString()} BL`,
    0,
    plaqueY + 31
  );

  ctx.restore();
}

/**
 * Renderiza la Nave de Intercambios "Bless":
 * - Tamaño 20% más grande que una base (BLESS_SHIP_VISUAL_RADIUS = 259.2 u)
 * - Forma de nave transportadora con alas y 2 propulsores traseros (que aceleran a 200 u/s al partir)
 * - Color combinado de azul, rojo y plateado
 * - Dentro y encima de la nave se aprecian varias naves y defensas del Hangar de Flotas (Nivel 1 todas)
 * - En la parte de arriba de la nave tiene impregnadas las letras "Bless"
 * - Campo anti disparos semi-transparente que tapa cualquier disparo cercano
 */
function draw25DBlessCarrierShip(
  ctx: CanvasRenderingContext2D,
  ship: ShipInstance,
  isSelected: boolean,
  nowMs: number
) {
  const sz = BLESS_SHIP_VISUAL_RADIUS * 0.54; // Radio total = 259.2 u (20% más grande que una base de 216 u)
  const cosA = Math.cos(ship.angle);
  const sinA = Math.sin(ship.angle);
  const hoverBob = Math.sin(nowMs * 0.0032 + ship.x * 0.008) * 3.0;
  const isStopped = ship.blessPhase === 'stopped';
  const isDeparting = ship.blessPhase === 'departing';

  ctx.save();
  ctx.translate(ship.x, ship.y);

  const ringOffsetY = activeRender2DMode ? 0 : 18;
  // 1. Anillo de baliza comercial en el plano espacial (brilla en azul/cian cuando está detenida esperando intercambios)
  const ringPulse = 0.78 + 0.22 * Math.sin(nowMs * 0.006);
  ctx.strokeStyle = isSelected
    ? '#ffffff'
    : isStopped
    ? `rgba(56, 189, 248, ${(0.88 * ringPulse).toFixed(2)})`
    : 'rgba(96, 165, 250, 0.52)';
  ctx.lineWidth = isSelected ? 3.8 : isStopped ? 3.2 : 2.2;
  ctx.beginPath();
  ctx.ellipse(
    0,
    ringOffsetY,
    BLESS_SHIP_VISUAL_RADIUS,
    BLESS_SHIP_VISUAL_RADIUS * TILT_Y,
    0,
    0,
    Math.PI * 2
  );
  ctx.stroke();

  if (isStopped) {
    ctx.save();
    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(
      0,
      ringOffsetY,
      BLESS_SHIP_VISUAL_RADIUS * 1.07,
      BLESS_SHIP_VISUAL_RADIUS * 1.07 * TILT_Y,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
  }

  if (!activeRender2DMode) {
    const auraGrad = ctx.createRadialGradient(
      0,
      18,
      BLESS_SHIP_VISUAL_RADIUS * 0.15,
      0,
      18,
      BLESS_SHIP_VISUAL_RADIUS
    );
    auraGrad.addColorStop(0, 'rgba(30, 58, 138, 0.34)');
    auraGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.16)');
    auraGrad.addColorStop(1, 'rgba(239, 68, 68, 0.18)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.ellipse(
      0,
      18,
      BLESS_SHIP_VISUAL_RADIUS,
      BLESS_SHIP_VISUAL_RADIUS * TILT_Y,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.translate(0, activeRender2DMode ? 0 : hoverBob);

  // 2. LOS 2 PROPULSORES ("acelera sus 2 propulsores a unos 200 u/s"):
  // En parada reducidos a piloto suave, en avance a 130 u/s activos, y en salida a 200 u/s sobrecargados
  const thrusterMult = isDeparting ? 2.15 : isStopped ? 0.22 : 1.15;
  const twoThrusterOffsetsY = [-0.36, 0.36];
  for (let idx = 0; idx < twoThrusterOffsetsY.length; idx++) {
    const ty = twoThrusterOffsetsY[idx] * sz;
    const tx = -1.04 * sz;
    const tz = 14 * GRAPHICS_ROBUSTNESS_FACTOR;

    const nozzlePoly: Array<[number, number]> = [
      [tx + sz * 0.16, ty - sz * 0.11],
      [tx + sz * 0.16, ty + sz * 0.11],
      [tx - sz * 0.06, ty + sz * 0.14],
      [tx - sz * 0.06, ty - sz * 0.14],
    ];
    drawExtrudedHullBlock(
      ctx,
      nozzlePoly,
      tz - 6,
      tz + 6,
      cosA,
      sinA,
      '#0f172a',
      '#1e3a8a',
      '#cbd5e1',
      1.8
    );

    const pStart = projectShipPt(tx - sz * 0.05, ty, tz, cosA, sinA);
    const flicker = 0.92 + 0.14 * Math.sin(nowMs * 0.032 + idx * 1.9);
    const plumeLen = sz * (0.58 * thrusterMult * flicker);
    const plumeHalfW = sz * 0.115 * (isDeparting ? 1.35 : isStopped ? 0.65 : 1.0);
    const pEnd = projectShipPt(tx - sz * 0.05 - plumeLen, ty, tz, cosA, sinA);
    const pLeft = projectShipPt(tx - sz * 0.05, ty - plumeHalfW, tz, cosA, sinA);
    const pRight = projectShipPt(tx - sz * 0.05, ty + plumeHalfW, tz, cosA, sinA);

    const plumeGrad = ctx.createLinearGradient(pStart.x, pStart.y, pEnd.x, pEnd.y);
    plumeGrad.addColorStop(0, '#ffffff');
    plumeGrad.addColorStop(0.28, '#bae6fd');
    plumeGrad.addColorStop(0.62, isDeparting ? '#38bdf8' : '#2563eb');
    plumeGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');

    ctx.save();
    ctx.fillStyle = plumeGrad;
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pEnd.x, pEnd.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Gradientes metálicos combinados: Azul, Rojo y Plateado ("el color combinado de la nave es azul y rojo, plateado")
  const carrierSilverBlueGrad = ctx.createLinearGradient(-sz * 1.1, -sz * 1.1, sz * 1.1, sz * 1.1);
  carrierSilverBlueGrad.addColorStop(0, '#f8fafc'); // Plateado claro
  carrierSilverBlueGrad.addColorStop(0.32, '#cbd5e1'); // Plateado acero
  carrierSilverBlueGrad.addColorStop(0.66, '#2563eb'); // Azul real
  carrierSilverBlueGrad.addColorStop(1, '#1e3a8a'); // Azul profundo

  const wingBlueRedSilverGrad = ctx.createLinearGradient(-sz, -sz * 1.3, sz, sz * 1.3);
  wingBlueRedSilverGrad.addColorStop(0, '#e2e8f0'); // Plateado
  wingBlueRedSilverGrad.addColorStop(0.38, '#1d4ed8'); // Azul
  wingBlueRedSilverGrad.addColorStop(0.74, '#dc2626'); // Rojo
  wingBlueRedSilverGrad.addColorStop(1, '#7f1d1d'); // Rojo oscuro

  // 3. ALAS DE NAVE TRANSPORTADORA ("su forma es como una nave transportadora, con alas")
  for (const side of [-1, 1]) {
    const carrierWing: Array<[number, number]> = [
      [sz * 0.56, side * sz * 0.48],
      [sz * 0.24, side * sz * 1.38],
      [-sz * 0.44, side * sz * 1.38],
      [-sz * 0.78, side * sz * 0.94],
      [-sz * 0.74, side * sz * 0.48],
    ];
    drawExtrudedHullBlock(
      ctx,
      carrierWing,
      6,
      18,
      cosA,
      sinA,
      '#1e293b',
      wingBlueRedSilverGrad,
      '#e2e8f0',
      2.1
    );

    // Franja roja y plateada de alta visibilidad sobre cada ala transportadora
    const wingRedPanel: Array<[number, number]> = [
      [sz * 0.34, side * sz * 0.62],
      [sz * 0.14, side * sz * 1.24],
      [-sz * 0.32, side * sz * 1.24],
      [-sz * 0.48, side * sz * 0.62],
    ];
    drawExtrudedHullBlock(
      ctx,
      wingRedPanel,
      18,
      22,
      cosA,
      sinA,
      '#7f1d1d',
      '#ef4444',
      '#f8fafc',
      1.6
    );
  }

  // 4. CASCO PRINCIPAL DE NAVE TRANSPORTADORA PESADA (Plateado, Azul y Rojo)
  const mainCarrierChassis: Array<[number, number]> = [
    [sz * 1.28, -sz * 0.26],
    [sz * 1.28, sz * 0.26],
    [sz * 0.88, sz * 0.58],
    [-sz * 0.88, sz * 0.58],
    [-sz * 1.06, sz * 0.38],
    [-sz * 1.06, -sz * 0.38],
    [-sz * 0.88, -sz * 0.58],
    [sz * 0.88, -sz * 0.58],
  ];
  drawExtrudedHullBlock(
    ctx,
    mainCarrierChassis,
    8,
    24,
    cosA,
    sinA,
    '#0f172a',
    carrierSilverBlueGrad,
    '#f1f5f9',
    2.3
  );

  // Bordes laterales acorazados rojos y azules de la cubierta de carga
  for (const side of [-1, 1]) {
    const sideRailPoly: Array<[number, number]> = [
      [sz * 0.96, side * sz * 0.42],
      [sz * 0.84, side * sz * 0.56],
      [-sz * 0.84, side * sz * 0.56],
      [-sz * 0.94, side * sz * 0.42],
    ];
    drawExtrudedHullBlock(
      ctx,
      sideRailPoly,
      24,
      30,
      cosA,
      sinA,
      '#7f1d1d',
      side < 0 ? '#dc2626' : '#1d4ed8',
      '#e2e8f0',
      1.6
    );
  }

  // 5. BAHÍAS DE CARGA ABIERTAS CON NAVES Y DEFENSAS NIVEL 1 DEL HANGAR DE FLOTAS
  // ("dentro y encima de la nave se aprecian varias naves y defensas de las que existen el Hangar de Flotas, nivel 1 todas")
  const deckZ = 24.5 * GRAPHICS_ROBUSTNESS_FACTOR;
  const forwardHangarBay: Array<[number, number]> = [
    [sz * 0.98, -sz * 0.36],
    [sz * 0.98, sz * 0.36],
    [sz * 0.08, sz * 0.36],
    [sz * 0.08, -sz * 0.36],
  ];
  drawProjectedPolygon(ctx, forwardHangarBay, deckZ, cosA, sinA);
  ctx.fillStyle = '#091124';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.8;
  ctx.fill();
  ctx.stroke();

  // Pistas luminosas dentro de la bahía de cubierta
  for (const laneY of [-sz * 0.18, 0, sz * 0.18]) {
    const p0 = projectShipPt(sz * 0.14, laneY, deckZ + 0.4, cosA, sinA);
    const p1 = projectShipPt(sz * 0.92, laneY, deckZ + 0.4, cosA, sinA);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }

  // Mini-Naves Nivel 1 estacionadas encima y dentro de la cubierta de Bless:
  // (Recolector, Interceptor, Caza Solar, Fragata Esmeralda, Destructor Nébula, Cruser Imperial)
  const deckShipsSpec: Array<{
    lx: number;
    ly: number;
    z: number;
    scale: number;
    primary: string;
    secondary: string;
  }> = [
    { lx: sz * 0.78, ly: -sz * 0.22, z: deckZ + 2.2, scale: 9.5, primary: '#00f5d4', secondary: '#e0f2fe' }, // Recolector Nv.1
    { lx: sz * 0.78, ly: sz * 0.22, z: deckZ + 2.2, scale: 10.0, primary: '#38bdf8', secondary: '#ffffff' }, // Interceptor Nv.1
    { lx: sz * 0.50, ly: -sz * 0.22, z: deckZ + 2.2, scale: 11.0, primary: '#f59e0b', secondary: '#fef08a' }, // Caza Solar Nv.1
    { lx: sz * 0.50, ly: sz * 0.22, z: deckZ + 2.2, scale: 12.0, primary: '#10b981', secondary: '#a7f3d0' }, // Fragata Esmeralda Nv.1
    { lx: sz * 0.22, ly: -sz * 0.20, z: deckZ + 2.5, scale: 12.8, primary: '#a855f7', secondary: '#f3e8ff' }, // Destructor Nébula Nv.1
    { lx: sz * 0.22, ly: sz * 0.20, z: deckZ + 2.8, scale: 14.2, primary: '#ef4444', secondary: '#fde047' }, // Cruser Imperial Nv.1
  ];

  for (const ms of deckShipsSpec) {
    const nose = projectShipPt(ms.lx + ms.scale * 1.15, ms.ly, ms.z, cosA, sinA);
    const leftWing = projectShipPt(ms.lx - ms.scale * 0.75, ms.ly - ms.scale * 0.68, ms.z, cosA, sinA);
    const tail = projectShipPt(ms.lx - ms.scale * 0.45, ms.ly, ms.z, cosA, sinA);
    const rightWing = projectShipPt(ms.lx - ms.scale * 0.75, ms.ly + ms.scale * 0.68, ms.z, cosA, sinA);
    const center = projectShipPt(ms.lx, ms.ly, ms.z + 1.5, cosA, sinA);

    ctx.fillStyle = ms.primary;
    ctx.strokeStyle = ms.secondary;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(nose.x, nose.y);
    ctx.lineTo(leftWing.x, leftWing.y);
    ctx.lineTo(tail.x, tail.y);
    ctx.lineTo(rightWing.x, rightWing.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cabina Nv.1 brillante
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(center.x, center.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mini-Defensas Nivel 1 visibles sobre las plataformas de las alas de Bless:
  // (Torreta Cinética, Lanzamisiles Orbital, Cañón de Plasma, Torre Escudo Iónico)
  const deckDefensesSpec: Array<{
    lx: number;
    ly: number;
    z: number;
    color: string;
    rim: string;
  }> = [
    { lx: -sz * 0.05, ly: -sz * 0.88, z: 22.8 * GRAPHICS_ROBUSTNESS_FACTOR, color: '#fbbf24', rim: '#fef08a' }, // Torreta Cinética Nv.1
    { lx: -sz * 0.05, ly: sz * 0.88, z: 22.8 * GRAPHICS_ROBUSTNESS_FACTOR, color: '#f97316', rim: '#fed7aa' }, // Lanzamisiles Nv.1
    { lx: -sz * 0.28, ly: -sz * 0.88, z: 22.8 * GRAPHICS_ROBUSTNESS_FACTOR, color: '#a855f7', rim: '#f3e8ff' }, // Cañón de Plasma Nv.1
    { lx: -sz * 0.28, ly: sz * 0.88, z: 22.8 * GRAPHICS_ROBUSTNESS_FACTOR, color: '#10b981', rim: '#a7f3d0' }, // Torre Escudo Iónico Nv.1
  ];
  for (const md of deckDefensesSpec) {
    const dp = projectShipPt(md.lx, md.ly, md.z, cosA, sinA);
    const barrel = projectShipPt(md.lx + 9, md.ly, md.z + 1.2, cosA, sinA);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = md.rim;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(dp.x, dp.y, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = md.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(dp.x, dp.y);
    ctx.lineTo(barrel.x, barrel.y);
    ctx.stroke();

    ctx.fillStyle = md.color;
    ctx.beginPath();
    ctx.arc(dp.x, dp.y, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. SUPERESTRUCTURA SUPERIOR CON EL NOMBRE "Bless" IMPREGNADO EN LA PARTE DE ARRIBA DE LA NAVE
  // ("Hay una parte arriba de esta nave donde tiene unas letras que forman su nombre el cual es Bless, esta impregnado en la parte de arriba de esta nave")
  const upperBridgeDeck: Array<[number, number]> = [
    [-sz * 0.04, -sz * 0.34],
    [-sz * 0.04, sz * 0.34],
    [-sz * 0.82, sz * 0.38],
    [-sz * 0.82, -sz * 0.38],
  ];
  const topPlateGrad = ctx.createLinearGradient(-sz * 0.82, -sz * 0.36, -sz * 0.04, sz * 0.36);
  topPlateGrad.addColorStop(0, '#e2e8f0');
  topPlateGrad.addColorStop(0.45, '#1e40af');
  topPlateGrad.addColorStop(1, '#dc2626');
  drawExtrudedHullBlock(
    ctx,
    upperBridgeDeck,
    24,
    38,
    cosA,
    sinA,
    '#1e293b',
    topPlateGrad,
    '#f8fafc',
    2.2
  );

  // Placa dorsal superior plateada/azul donde está impregnado el nombre "Bless"
  const namePlatePoly: Array<[number, number]> = [
    [-sz * 0.14, -sz * 0.25],
    [-sz * 0.14, sz * 0.25],
    [-sz * 0.72, sz * 0.25],
    [-sz * 0.72, -sz * 0.25],
  ];
  const topNameZ = 38.4 * GRAPHICS_ROBUSTNESS_FACTOR;
  drawProjectedPolygon(ctx, namePlatePoly, topNameZ, cosA, sinA);
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 1.6;
  ctx.fill();
  ctx.stroke();

  // Letras "Bless" impregnadas directamente sobre la superficie superior de la nave
  const nameCenterPt = projectShipPt(-sz * 0.43, 0, topNameZ + 0.8, cosA, sinA);
  ctx.save();
  ctx.translate(nameCenterPt.x, nameCenterPt.y);
  ctx.scale(1, TILT_Y);
  ctx.rotate(ship.angle);
  // Evitar que el texto quede invertido de cabeza cuando la nave mira hacia la izquierda
  if (Math.cos(ship.angle) < 0) {
    ctx.rotate(Math.PI);
  }
  ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3.2;
  ctx.strokeText('Bless', 0, 0);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('Bless', 0, 0);
  ctx.restore();

  // 7. CAMPO ANTI DISPAROS SEMI-TRANSPARENTE ("si un disparo de otras naves o armas le pasa cerca activa un campo anti disparos semi transparente que tapa el disparo")
  const shieldFlashRemaining = (ship.blessShieldFlashUntil ?? 0) - nowMs;
  if (shieldFlashRemaining > 0) {
    const shieldAlpha = Math.min(1, 0.35 + (shieldFlashRemaining / 1450) * 0.65);
    const shieldRad = BLESS_SHIP_VISUAL_RADIUS * 1.06;
    ctx.save();
    const shieldGrad = ctx.createRadialGradient(
      -shieldRad * 0.2,
      -18,
      shieldRad * 0.15,
      0,
      0,
      shieldRad
    );
    shieldGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.18 * shieldAlpha).toFixed(2)})`);
    shieldGrad.addColorStop(0.58, `rgba(56, 189, 248, ${(0.34 * shieldAlpha).toFixed(2)})`);
    shieldGrad.addColorStop(0.88, `rgba(37, 99, 235, ${(0.56 * shieldAlpha).toFixed(2)})`);
    shieldGrad.addColorStop(1, `rgba(147, 197, 253, ${(0.78 * shieldAlpha).toFixed(2)})`);

    ctx.fillStyle = shieldGrad;
    ctx.strokeStyle = `rgba(186, 230, 253, ${(0.92 * shieldAlpha).toFixed(2)})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, -6, shieldRad, shieldRad * 0.84, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 8. PLACA FLOTANTE SUPERIOR DE ESTADO DE LA NAVE DE INTERCAMBIOS "BLESS"
  const remPhaseSec = Math.max(0, Math.ceil(((ship.blessPhaseEndsAt ?? nowMs) - nowMs) / 1000));
  const mm = String(Math.floor(remPhaseSec / 60)).padStart(2, '0');
  const ss = String(remPhaseSec % 60).padStart(2, '0');
  const plaqueY = -sz * 1.18 - 54;

  ctx.fillStyle = 'rgba(7, 13, 30, 0.94)';
  ctx.strokeStyle = isStopped ? '#38bdf8' : isDeparting ? '#ef4444' : '#60a5fa';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(-176, plaqueY, 352, 42, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 12.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  const unitNum = (ship.blessUnitIndex ?? 0) + 1;
  const stopNum = ship.blessCurrentStop ?? 1;
  ctx.fillText(
    `NAVE DE INTERCAMBIOS "BLESS" #${unitNum}/3 · PARADA ${stopNum}/5`,
    0,
    plaqueY + 15
  );

  ctx.fillStyle = isStopped ? '#38bdf8' : '#cbd5e1';
  ctx.font = '700 10.5px "JetBrains Mono", monospace';
  const statusSubLabel = isStopped
    ? `DETENIDA (${mm}:${ss}) · CLICK PARA INTERCAMBIAR CRISTAL`
    : isDeparting
    ? `2 PROPULSORES A 200 U/S · PARTIENDO (${mm}:${ss})`
    : `TRASLADÁNDOSE A 130 U/S · PRÓXIMA PARADA EN ${mm}:${ss}`;
  ctx.fillText(statusSubLabel, 0, plaqueY + 31);

  ctx.restore();
}

/**
 * Renderiza la pequeña nave transportadora auxiliar que lleva una Defensa Nivel 1 desde Bless
 * hacia la base compradora a 175 u/s y regresa a Bless a 225 u/s, cubierta por un escudo
 * de plasma semi-transparente anti-ataques.
 */
export function draw25DBlessDefenseCourier(
  ctx: CanvasRenderingContext2D,
  courier: BlessDefenseCourierInstance,
  nowMs: number
) {
  const sz = 21 * GRAPHICS_ROBUSTNESS_FACTOR;
  const cosA = Math.cos(courier.angle);
  const sinA = Math.sin(courier.angle);
  const hoverBob = Math.sin(nowMs * 0.008 + courier.x * 0.02) * 1.6;
  const isReturning = courier.phase === 'returning';
  const defSpec = DEFENSE_CATALOG[courier.defenseTypeId];

  ctx.save();
  ctx.translate(courier.x, courier.y + hoverBob);

  // Chorros de los 2 pequeños propulsores (175 u/s en ida, 225 u/s en regreso)
  for (const side of [-1, 1]) {
    const pStart = projectShipPt(-sz * 0.85, side * sz * 0.25, 4, cosA, sinA);
    const pEnd = projectShipPt(
      -sz * (isReturning ? 1.85 : 1.45),
      side * sz * 0.25,
      4,
      cosA,
      sinA
    );
    ctx.strokeStyle = isReturning ? '#38bdf8' : '#60a5fa';
    ctx.lineWidth = isReturning ? 4.2 : 3.2;
    ctx.beginPath();
    ctx.moveTo(pStart.x, pStart.y);
    ctx.lineTo(pEnd.x, pEnd.y);
    ctx.stroke();
  }

  // Casco de la pequeña nave de entrega Bless (azul, rojo y plateado)
  const shuttleHull: Array<[number, number]> = [
    [sz * 1.12, 0],
    [sz * 0.32, -sz * 0.62],
    [-sz * 0.82, -sz * 0.48],
    [-sz * 0.82, sz * 0.48],
    [sz * 0.32, sz * 0.62],
  ];
  drawExtrudedHullBlock(
    ctx,
    shuttleHull,
    0,
    7.5,
    cosA,
    sinA,
    '#1e293b',
    '#2563eb',
    '#e2e8f0',
    1.4
  );

  // Si va de ida ('outbound') hacia la base, lleva visible la defensa Nivel 1 encima
  if (!isReturning && defSpec) {
    const cargoPt = projectShipPt(0, 0, 10.5 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = defSpec.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cargoPt.x, cargoPt.y, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = defSpec.color;
    ctx.beginPath();
    ctx.arc(cargoPt.x, cargoPt.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cubierta semi-transparente de plasma anti-ataques ("tendran una cubierta semi transparente como de plasma que es anti ataques")
  const shieldRad = sz * 1.48;
  const bubbleGrad = ctx.createRadialGradient(-4, -4, 3, 0, 0, shieldRad);
  bubbleGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  bubbleGrad.addColorStop(0.62, 'rgba(56, 189, 248, 0.28)');
  bubbleGrad.addColorStop(1, 'rgba(14, 165, 233, 0.68)');
  ctx.fillStyle = bubbleGrad;
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.88)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -3, shieldRad, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Etiqueta compacta superior
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '700 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    isReturning
      ? 'SONDA BLESS · REGRESANDO (225 U/S)'
      : `ENTREGA BLESS: ${defSpec?.name.toUpperCase() || 'DEFENSA'} NV.1 (175 U/S)`,
    0,
    -shieldRad - 8
  );

  ctx.restore();
}

/**
 * Renderiza la Nave de Recompensas del Ranking "Bless 2" (cada 24 horas):
 * - Aspecto como la nave Bless pero un poco más redonda.
 * - Colores combinados con verde (#10b981 / #059669 / #34d399) y rojo (#ef4444 / #dc2626 / #f87171).
 * - Tamaño 15% más pequeña que la nave Bless (BLESS2_SHIP_VISUAL_RADIUS = 220.32 u).
 * - Protegida permanentemente por un campo anti-impacto semi-transparente (nadie puede atacarla).
 */
function draw25DBless2CarrierShip(
  ctx: CanvasRenderingContext2D,
  ship: ShipInstance,
  isSelected: boolean,
  nowMs: number
) {
  const sz = BLESS2_SHIP_VISUAL_RADIUS * GRAPHICS_ROBUSTNESS_FACTOR;
  const cosA = Math.cos(ship.angle);
  const sinA = Math.sin(ship.angle);
  const hoverBob = activeRender2DMode ? 0 : Math.sin(nowMs * 0.0038 + ship.x * 0.005) * 3.8;
  const pulse = 0.72 + 0.28 * Math.sin(nowMs * 0.006);

  ctx.save();
  ctx.translate(ship.x, ship.y + hoverBob);

  // 1. Sombra proyectada y halo esmeralda-carmesí sobre el plano espacial (solo en 2.5D)
  if (!activeRender2DMode) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.56)';
    ctx.beginPath();
    ctx.ellipse(15, 32, sz * 1.02, sz * 0.76 * TILT_Y, ship.angle, 0, Math.PI * 2);
    ctx.fill();

    const auraGrad = ctx.createRadialGradient(0, 6, sz * 0.14, 0, 6, sz * 1.18);
    auraGrad.addColorStop(0, 'rgba(16, 185, 129, 0.24)');
    auraGrad.addColorStop(0.55, 'rgba(239, 68, 68, 0.18)');
    auraGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.ellipse(0, 6, sz * 1.16, sz * 1.16 * TILT_Y, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (isSelected) {
    ctx.save();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3.2;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.ellipse(0, activeRender2DMode ? 0 : 4, sz * 1.14, sz * 1.14 * TILT_Y, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 2. Dos propulsores traseros combinados en verde y rojo
  const renderBless2Thruster = (localY: number) => {
    const nozzleRearX = -sz * 0.88;
    const podPts: Array<[number, number]> = [
      [-sz * 0.58, localY - sz * 0.12],
      [-sz * 0.58, localY + sz * 0.12],
      [nozzleRearX, localY + sz * 0.10],
      [nozzleRearX, localY - sz * 0.10],
    ];
    drawExtrudedHullBlock(
      ctx,
      podPts,
      5,
      19,
      cosA,
      sinA,
      '#064e3b',
      '#7f1d1d',
      '#34d399',
      1.6
    );

    const pStart = projectShipPt(nozzleRearX, localY, 12, cosA, sinA);
    const plumeLen = sz * (0.48 + Math.sin(nowMs * 0.025 + localY) * 0.08);
    const pEnd = projectShipPt(nozzleRearX - plumeLen, localY, 12, cosA, sinA);
    const pLeft = projectShipPt(nozzleRearX - 2, localY - sz * 0.085, 12, cosA, sinA);
    const pRight = projectShipPt(nozzleRearX - 2, localY + sz * 0.085, 12, cosA, sinA);

    const grad = ctx.createLinearGradient(pStart.x, pStart.y, pEnd.x, pEnd.y);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.32, '#34d399');
    grad.addColorStop(0.68, '#ef4444');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');

    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pEnd.x, pEnd.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  renderBless2Thruster(-sz * 0.25);
  renderBless2Thruster(sz * 0.25);

  // 3. Casco principal de Bless 2: aspecto de Bless pero UN POCO MÁS REDONDA (polígono elíptico suavizado de 20 vértices)
  // con colores combinados en verde esmeralda y rojo carmesí
  const outerRoundedPts: Array<[number, number]> = [];
  const segCount = 20;
  for (let i = 0; i < segCount; i++) {
    const a = (i * Math.PI * 2) / segCount;
    const rx = sz * 0.96 * Math.cos(a);
    const ry = sz * 0.78 * Math.sin(a);
    outerRoundedPts.push([rx, ry]);
  }
  const outerGreenRedGrad = ctx.createLinearGradient(-sz, -sz * 0.75, sz, sz * 0.75);
  outerGreenRedGrad.addColorStop(0, '#059669');
  outerGreenRedGrad.addColorStop(0.35, '#10b981');
  outerGreenRedGrad.addColorStop(0.65, '#dc2626');
  outerGreenRedGrad.addColorStop(1, '#7f1d1d');

  drawExtrudedHullBlock(
    ctx,
    outerRoundedPts,
    4,
    20,
    cosA,
    sinA,
    '#064e3b',
    outerGreenRedGrad,
    '#6ee7b7',
    2.4
  );

  // Franjas curvas rojas y verdes alternadas en la cubierta redondeada
  const topDeckZ = 20 * GRAPHICS_ROBUSTNESS_FACTOR + 0.4;
  for (const side of [-1, 1]) {
    const redCrescentWing: Array<[number, number]> = [
      [sz * 0.56, side * sz * 0.26],
      [sz * 0.22, side * sz * 0.66],
      [-sz * 0.28, side * sz * 0.68],
      [-sz * 0.58, side * sz * 0.34],
      [-sz * 0.22, side * sz * 0.28],
      [sz * 0.25, side * sz * 0.26],
    ];
    drawProjectedPolygon(ctx, redCrescentWing, topDeckZ, cosA, sinA);
    ctx.fillStyle = side < 0 ? '#dc2626' : '#059669';
    ctx.strokeStyle = side < 0 ? '#fca5a5' : '#a7f3d0';
    ctx.lineWidth = 1.8;
    ctx.fill();
    ctx.stroke();
  }

  // 4. Segunda cubierta central redondeada (z = 20 a z = 32) combinando rojo carmesí y verde esmeralda
  const midRoundedPts: Array<[number, number]> = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    midRoundedPts.push([sz * 0.68 * Math.cos(a), sz * 0.48 * Math.sin(a)]);
  }
  const midGrad = ctx.createLinearGradient(-sz * 0.65, -sz * 0.45, sz * 0.65, sz * 0.45);
  midGrad.addColorStop(0, '#b91c1c');
  midGrad.addColorStop(0.48, '#ef4444');
  midGrad.addColorStop(0.52, '#10b981');
  midGrad.addColorStop(1, '#047857');

  drawExtrudedHullBlock(
    ctx,
    midRoundedPts,
    20,
    32,
    cosA,
    sinA,
    '#450a0a',
    midGrad,
    '#fca5a5',
    2.1
  );

  // 5. Domo superior redondo de mando y bahías de desprendimiento de navecitas (z = 32 a z = 40)
  const domePts: Array<[number, number]> = [];
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI * 2) / 14;
    domePts.push([sz * 0.42 * Math.cos(a), sz * 0.28 * Math.sin(a)]);
  }
  drawExtrudedHullBlock(
    ctx,
    domePts,
    32,
    40,
    cosA,
    sinA,
    '#064e3b',
    '#059669',
    '#fef2f2',
    1.8
  );

  // Grabado "Bless 2" en la parte de arriba
  const bridgeTopZ = 40 * GRAPHICS_ROBUSTNESS_FACTOR + 1.0;
  const engraveCenter = projectShipPt(-sz * 0.02, 0, bridgeTopZ, cosA, sinA);
  ctx.save();
  ctx.translate(engraveCenter.x, engraveCenter.y);
  ctx.rotate(ship.angle);
  ctx.scale(1, TILT_Y);

  ctx.fillStyle = 'rgba(6, 78, 59, 0.94)';
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-sz * 0.28, -sz * 0.10, sz * 0.56, sz * 0.20, 12);
  ctx.fill();
  ctx.stroke();

  ctx.font = `900 ${Math.round(sz * 0.135)}px "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2.2;
  ctx.strokeText('Bless 2', 0, 0);
  ctx.fillText('Bless 2', 0, 0);
  ctx.restore();

  // 6. Campo anti-impacto permanente alrededor de Bless 2 ("estas naves incluyendo la de donde se desprende llamaremos la Bless 2, estan protegidas por un campo anti impacto, nadie puede atacarla")
  const shieldFlashActive = Boolean(
    ship.blessShieldFlashUntil && ship.blessShieldFlashUntil > nowMs
  );
  ctx.save();
  const shieldRad = sz * 1.14;
  const shieldAlpha = shieldFlashActive ? 0.58 : 0.24 + pulse * 0.08;
  const shieldGrad = ctx.createRadialGradient(-16, -20, sz * 0.16, 0, -10, shieldRad);
  shieldGrad.addColorStop(0, `rgba(255, 255, 255, ${shieldAlpha * 0.35})`);
  shieldGrad.addColorStop(0.55, `rgba(16, 185, 129, ${shieldAlpha * 0.65})`);
  shieldGrad.addColorStop(0.82, `rgba(239, 68, 68, ${shieldAlpha * 0.75})`);
  shieldGrad.addColorStop(1, `rgba(16, 185, 129, ${shieldAlpha})`);

  ctx.fillStyle = shieldGrad;
  ctx.strokeStyle = shieldFlashActive ? '#ffffff' : 'rgba(110, 231, 183, 0.85)';
  ctx.lineWidth = shieldFlashActive ? 3.5 : 2.3;
  ctx.beginPath();
  ctx.ellipse(0, -10, shieldRad, shieldRad * 0.84, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 7. Placa flotante superior de Bless 2
  const labelY = -sz * 0.78 - 44;
  ctx.save();
  ctx.fillStyle = 'rgba(6, 24, 20, 0.94)';
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-148, labelY - 14, 296, 28, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ecfdf5';
  ctx.font = '800 11.5px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NAVE "BLESS 2" · PREMIOS DE RANKING (CADA 24H)', 0, labelY + 4);
  ctx.restore();

  ctx.restore();
}

/**
 * Renderiza las navecitas que se desprenden de "Bless 2" para llevar las recompensas de Block
 * a los ganadores del Ranking (1.º a 7.º lugar de Batallas, Block y Naves de Batalla):
 * - Igual forma redondeada verde y rojo que la nave Bless 2 de donde se desprenden.
 * - Tamaño 17 (`BLESS2_COURIER_VISUAL_RADIUS = 17`).
 * - Velocidad 500 u/s (ida y regreso).
 * - Protegidas por un campo anti-impacto (nadie puede atacarlas).
 */
export function draw25DBless2RewardCourier(
  ctx: CanvasRenderingContext2D,
  courier: Bless2RewardCourierInstance,
  nowMs: number
) {
  const sz = BLESS2_COURIER_VISUAL_RADIUS * GRAPHICS_ROBUSTNESS_FACTOR;
  const cosA = Math.cos(courier.angle);
  const sinA = Math.sin(courier.angle);
  const hoverBob = Math.sin(nowMs * 0.01 + courier.x * 0.02) * 1.5;
  const isReturning = courier.phase === 'returning';

  ctx.save();
  ctx.translate(courier.x, courier.y + hoverBob);

  // Estelas de propulsión de alta velocidad (500 u/s) en verde y rojo
  for (const side of [-1, 1]) {
    const pStart = projectShipPt(-sz * 0.84, side * sz * 0.26, 3.5, cosA, sinA);
    const pEnd = projectShipPt(-sz * 1.95, side * sz * 0.26, 3.5, cosA, sinA);
    ctx.strokeStyle = side < 0 ? '#34d399' : '#f87171';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(pStart.x, pStart.y);
    ctx.lineTo(pEnd.x, pEnd.y);
    ctx.stroke();
  }

  // Casco de igual forma redondeada que Bless 2 (combinado en verde y rojo, tamaño 17)
  const roundedHullPts: Array<[number, number]> = [];
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI * 2) / 14;
    roundedHullPts.push([sz * 0.98 * Math.cos(a), sz * 0.78 * Math.sin(a)]);
  }
  const hullGrad = ctx.createLinearGradient(-sz, -sz, sz, sz);
  hullGrad.addColorStop(0, '#10b981');
  hullGrad.addColorStop(0.5, '#059669');
  hullGrad.addColorStop(0.55, '#dc2626');
  hullGrad.addColorStop(1, '#991b1b');

  drawExtrudedHullBlock(
    ctx,
    roundedHullPts,
    0,
    6.8,
    cosA,
    sinA,
    '#064e3b',
    hullGrad,
    '#6ee7b7',
    1.4
  );

  // Cúpula central roja/verde con cápsula de regalo de Block cuando va de ida ('outbound')
  const domePts: Array<[number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    domePts.push([sz * 0.52 * Math.cos(a), sz * 0.38 * Math.sin(a)]);
  }
  drawExtrudedHullBlock(
    ctx,
    domePts,
    6.8,
    10.5,
    cosA,
    sinA,
    '#7f1d1d',
    '#ef4444',
    '#fde047',
    1.1
  );

  if (!isReturning) {
    const giftPt = projectShipPt(0, 0, 12 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(giftPt.x, giftPt.y, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Campo anti-impacto que protege a la navecita de Bless 2
  const shieldRad = sz * 1.42;
  const bubbleGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, shieldRad);
  bubbleGrad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  bubbleGrad.addColorStop(0.55, 'rgba(16, 185, 129, 0.26)');
  bubbleGrad.addColorStop(1, 'rgba(239, 68, 68, 0.62)');
  ctx.fillStyle = bubbleGrad;
  ctx.strokeStyle = 'rgba(110, 231, 183, 0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -2.5, shieldRad, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Etiqueta flotante
  ctx.fillStyle = '#ecfdf5';
  ctx.font = '700 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    isReturning
      ? 'BLESS 2 · REGRESANDO (500 U/S)'
      : `REGALO BLESS 2: +${courier.rewardBlocks} BLOCK → ${courier.winnerPlayerName.toUpperCase()} (500 U/S)`,
    0,
    -shieldRad - 7
  );

  ctx.restore();
}

/**
 * Renders each of the 6 ship species in detailed 2.5D / almost-3D with:
 * - Distinct dimensional scale (Recolector, Interceptor, Caza Solar, Fragata Esmeralda, Destructor Nébula, and the massive Cruser Imperial)
 * - Ground tactical selection ring + offset 2.5D drop shadow on the space plane
 * - Multi-layered 3D extruded armor hulls, swept wings, engine nacelles, elevated command bridges, and rotating gun turrets
 * - Twin/Quad volumetric plasma thruster plumes
 */
export function draw25DShip(
  ctx: CanvasRenderingContext2D,
  ship: ShipInstance,
  isMine: boolean,
  isAlly: boolean,
  isSelected: boolean,
  nowMs: number,
  crystalTarget?: { x: number; y: number; active: boolean },
  ownerFlagId?: string | null
) {
  if (ship.isTitanus) {
    draw25DTitanusShip(ctx, ship, isSelected, nowMs);
    return;
  }
  if (ship.isBlessCarrier) {
    draw25DBlessCarrierShip(ctx, ship, isSelected, nowMs);
    return;
  }
  if (ship.isBless2Carrier) {
    draw25DBless2CarrierShip(ctx, ship, isSelected, nowMs);
    return;
  }

  const spec = SHIP_CATALOG[ship.typeId];
  // Scale factor with +15% graphical robustness according to each ship's build and shape
  const baseSz = ship.isPirate
    ? PIRATE_SHIP_SIZE // 45: Nave Pirata
    : ship.typeId === 'cruser'
    ? 46 // Massive capital dreadnought
    : ship.typeId === 'nebula_destroyer'
    ? 33
    : ship.typeId === 'emerald_frigate'
    ? 29
    : ship.typeId === 'solar_fighter'
    ? 23
    : ship.typeId === 'interceptor'
    ? 20
    : 19; // recolector
  const sz = baseSz * GRAPHICS_ROBUSTNESS_FACTOR;

  const cosA = Math.cos(ship.angle);
  const sinA = Math.sin(ship.angle);
  const hoverBob = activeRender2DMode ? 0 : Math.sin(nowMs * 0.004 + ship.x * 0.02) * 1.8;

  ctx.save();
  ctx.translate(ship.x, ship.y);

  // 1. Tactical Ring (circular centered in 2D mode, tilted 2.5D perspective ellipse in 2.5D)
  const ringColor = isSelected
    ? '#ffffff'
    : ship.isPirate
    ? '#38bdf8'
    : isMine
    ? spec.primaryColor
    : isAlly
    ? '#38bdf8'
    : '#ef4444';

  const ringOffsetY = activeRender2DMode ? 0 : 10;
  ctx.strokeStyle = ship.isPirate && !isSelected ? '#ef4444' : ringColor;
  ctx.lineWidth = isSelected ? 2.8 : ship.isPirate ? 2.2 : 1.8;
  ctx.beginPath();
  ctx.ellipse(0, ringOffsetY, sz * 1.32, sz * 1.32 * TILT_Y, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (!activeRender2DMode) {
    // Subtle inner ring glow (only in 2.5D to save radial gradient allocations in 2D mode)
    const ringGlow = ctx.createRadialGradient(0, 10, sz * 0.2, 0, 10, sz * 1.3);
    ringGlow.addColorStop(0, 'rgba(0,0,0,0)');
    ringGlow.addColorStop(
      1,
      ship.isPirate
        ? 'rgba(239, 68, 68, 0.22)'
        : isMine
        ? 'rgba(56, 189, 248, 0.16)'
        : 'rgba(239, 68, 68, 0.14)'
    );
    ctx.fillStyle = ringGlow;
    ctx.beginPath();
    ctx.ellipse(0, 10, sz * 1.32, sz * 1.32 * TILT_Y, 0, 0, Math.PI * 2);
    ctx.fill();

    // Apply gentle hover elevation
    ctx.translate(0, hoverBob);
  }

  // 4. Multi-Nozzle Volumetric Thruster Plumes (reduced considerably when stopped, flaring strongly when moving)
  const currentSpeed = Math.hypot(ship.vx || 0, ship.vy || 0);
  const speedRatio = Math.max(0, Math.min(1, currentSpeed / Math.max(25, ship.speed * 0.75)));
  const boosterMult = ship.isPirate && ship.pirateBoosterActive ? 1.85 : 1;
  // When stopped (speedRatio === 0), turbine reduces to ~0.14 idle pilot glow; when moving, increases up to 1.25x
  const throttleFactor = (0.14 + speedRatio * 1.12) * boosterMult;

  const renderThrusterNozzle = (localX: number, localY: number, z: number, plumeScale = 1) => {
    const flicker = speedRatio > 0.05 ? Math.sin(nowMs * 0.032 + localY) * 0.22 * speedRatio : 0.02;
    const len = sz * (1.05 * throttleFactor + flicker) * plumeScale;
    const widthFactor = (0.07 + speedRatio * 0.11) * plumeScale * (ship.pirateBoosterActive ? 1.35 : 1);
    const pEnd = projectShipPt(localX - len, localY, z, cosA, sinA);
    const pLeft = projectShipPt(localX - 1.5, localY - sz * widthFactor, z, cosA, sinA);
    const pRight = projectShipPt(localX - 1.5, localY + sz * widthFactor, z, cosA, sinA);

    const glowCol = ship.isPirate
      ? ship.pirateBoosterActive
        ? '#38bdf8'
        : '#60a5fa'
      : spec.engineGlow;

    if (activeRender2DMode) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.88, (0.35 + speedRatio * 0.55) * (ship.pirateBoosterActive ? 1.2 : 1));
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.moveTo(pLeft.x, pLeft.y);
      ctx.lineTo(pEnd.x, pEnd.y);
      ctx.lineTo(pRight.x, pRight.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    const pStart = projectShipPt(localX, localY, z, cosA, sinA);
    const grad = ctx.createLinearGradient(pStart.x, pStart.y, pEnd.x, pEnd.y);
    grad.addColorStop(0, speedRatio > 0.15 ? '#ffffff' : glowCol);
    grad.addColorStop(0.35, glowCol);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.save();
    ctx.globalAlpha = Math.min(1, (0.38 + speedRatio * 0.62) * (ship.pirateBoosterActive ? 1.25 : 1));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pEnd.x, pEnd.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // 5. Render Species-Specific 2.5D / Almost-3D Extruded Hulls
  const hullGrad = ctx.createLinearGradient(-sz, -sz, sz, sz);
  if (ship.isPirate) {
    // Silver metallic gradient for Pirate Ship
    hullGrad.addColorStop(0, '#f8fafc');
    hullGrad.addColorStop(0.38, '#cbd5e1');
    hullGrad.addColorStop(0.75, '#64748b');
    hullGrad.addColorStop(1, '#1e293b');
  } else {
    hullGrad.addColorStop(0, spec.secondaryColor);
    hullGrad.addColorStop(0.45, spec.primaryColor);
    hullGrad.addColorStop(1, '#0f172a');
  }

  if (ship.isPirate) {
    // === NAVE PIRATA (Tamaño 45): Color plateado con franjas marrón, alas de nave, contextura con grietas superficiales,
    // dos cañones lanza plasma en forma de bolas azules con plasma (poder 55) y pequeños disparadores láser cortos (poder 18) ===
    renderThrusterNozzle(-sz * 0.94, -sz * 0.36, 4.5, 1.3);
    renderThrusterNozzle(-sz * 1.02, 0, 5.5, ship.pirateBoosterActive ? 2.1 : 1.5);
    renderThrusterNozzle(-sz * 0.94, sz * 0.36, 4.5, 1.3);

    // Si está asentada sobre una base robando cristal (~7 segundos), dibujar vórtice/rayo sifón de extracción de cristal hacia abajo
    if (ship.pirateStealStartedAt) {
      const siphonPulse = 0.65 + 0.35 * Math.sin(nowMs * 0.016);
      ctx.save();
      const siphonGrad = ctx.createRadialGradient(0, 6, 4, 0, 12, sz * 1.15);
      siphonGrad.addColorStop(0, `rgba(224, 242, 254, ${0.85 * siphonPulse})`);
      siphonGrad.addColorStop(0.45, `rgba(56, 189, 248, ${0.55 * siphonPulse})`);
      siphonGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = siphonGrad;
      ctx.beginPath();
      ctx.ellipse(0, 12, sz * 1.1, sz * 1.1 * TILT_Y, 0, 0, Math.PI * 2);
      ctx.fill();

      // Partículas de cristal ascendiendo hacia la bodega pirata
      for (let c = 0; c < 4; c++) {
        const phase = 1 - (((nowMs * 0.0024 + c * 0.25) % 1));
        const angC = c * (Math.PI / 2) + nowMs * 0.004;
        const cx = Math.cos(angC) * (18 * phase);
        const cy = 20 * phase - 6;
        ctx.fillStyle = c % 2 === 0 ? '#7dd3fc' : '#e0f2fe';
        ctx.beginPath();
        ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Capa 1: Alas anchas de nave pirata en color plateado oscuro con borde biselado (z = 1 a z = 7.5)
    const pirateWings: Array<[number, number]> = [
      [sz * 0.62, -sz * 0.24],
      [sz * 0.14, -sz * 0.98],
      [-sz * 0.48, -sz * 0.92],
      [-sz * 0.88, -sz * 0.44],
      [-sz * 0.88, sz * 0.44],
      [-sz * 0.48, sz * 0.92],
      [sz * 0.14, sz * 0.98],
      [sz * 0.62, sz * 0.24],
    ];
    const wingSilverGrad = ctx.createLinearGradient(-sz, -sz, sz, sz);
    wingSilverGrad.addColorStop(0, '#e2e8f0');
    wingSilverGrad.addColorStop(0.5, '#94a3b8');
    wingSilverGrad.addColorStop(1, '#334155');
    drawExtrudedHullBlock(
      ctx,
      pirateWings,
      1,
      7.5,
      cosA,
      sinA,
      '#1e293b',
      wingSilverGrad,
      '#cbd5e1',
      1.6
    );

    // Franjas marrón ("ciertas franjas marron") sobre las alas plateadas
    const wingTopZ = 7.5 * GRAPHICS_ROBUSTNESS_FACTOR + 0.3;
    for (const side of [-1, 1]) {
      const brownWingStripe1: Array<[number, number]> = [
        [sz * 0.32, side * sz * 0.34],
        [sz * 0.04, side * sz * 0.88],
        [-sz * 0.18, side * sz * 0.86],
        [sz * 0.08, side * sz * 0.34],
      ];
      drawProjectedPolygon(ctx, brownWingStripe1, wingTopZ, cosA, sinA);
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.1;
      ctx.fill();
      ctx.stroke();

      const brownWingStripe2: Array<[number, number]> = [
        [-sz * 0.12, side * sz * 0.36],
        [-sz * 0.36, side * sz * 0.82],
        [-sz * 0.52, side * sz * 0.76],
        [-sz * 0.28, side * sz * 0.36],
      ];
      drawProjectedPolygon(ctx, brownWingStripe2, wingTopZ, cosA, sinA);
      ctx.fillStyle = '#92400e';
      ctx.fill();
    }

    // Capa 2: Fuselaje central blindado plateado (z = 7.5 a z = 14.5)
    const pirateFuselage: Array<[number, number]> = [
      [sz * 1.12, 0],
      [sz * 0.78, -sz * 0.32],
      [-sz * 0.18, -sz * 0.46],
      [-sz * 0.94, -sz * 0.34],
      [-sz * 0.94, sz * 0.34],
      [-sz * 0.18, sz * 0.46],
      [sz * 0.78, sz * 0.32],
    ];
    drawExtrudedHullBlock(
      ctx,
      pirateFuselage,
      7.5,
      14.5,
      cosA,
      sinA,
      '#334155',
      hullGrad,
      '#f1f5f9',
      1.75
    );

    // Franjas marrón dorsales en el fuselaje plateado
    const hullTopZ = 14.5 * GRAPHICS_ROBUSTNESS_FACTOR + 0.3;
    const dorsalBrownBandFront: Array<[number, number]> = [
      [sz * 0.66, -sz * 0.21],
      [sz * 0.44, -sz * 0.27],
      [sz * 0.44, sz * 0.27],
      [sz * 0.66, sz * 0.21],
    ];
    drawProjectedPolygon(ctx, dorsalBrownBandFront, hullTopZ, cosA, sinA);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.1;
    ctx.fill();
    ctx.stroke();

    const dorsalBrownBandRear: Array<[number, number]> = [
      [-sz * 0.28, -sz * 0.34],
      [-sz * 0.56, -sz * 0.31],
      [-sz * 0.56, sz * 0.31],
      [-sz * 0.28, sz * 0.34],
    ];
    drawProjectedPolygon(ctx, dorsalBrownBandRear, hullTopZ, cosA, sinA);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.1;
    ctx.fill();
    ctx.stroke();

    // Capa 3: Puente de mando corsario elevado (z = 14.5 a z = 19.5)
    const pirateBridge: Array<[number, number]> = [
      [sz * 0.32, 0],
      [sz * 0.04, -sz * 0.22],
      [-sz * 0.58, -sz * 0.20],
      [-sz * 0.58, sz * 0.20],
      [sz * 0.04, sz * 0.22],
    ];
    drawExtrudedHullBlock(
      ctx,
      pirateBridge,
      14.5,
      19.5,
      cosA,
      sinA,
      '#451a03',
      '#cbd5e1',
      '#78350f',
      1.4
    );

    // Grietas superficiales en el casco y las alas ("contextura con algunas grietas superficiales")
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.lineWidth = 1.45;
    const superficialCracks: Array<Array<[number, number, number]>> = [
      // Grieta en proa y fuselaje derecho
      [
        [sz * 0.58, sz * 0.08, hullTopZ + 0.2],
        [sz * 0.36, sz * 0.18, hullTopZ + 0.2],
        [sz * 0.22, sz * 0.09, hullTopZ + 0.2],
        [sz * 0.08, sz * 0.24, hullTopZ + 0.2],
      ],
      // Grieta en ala izquierda
      [
        [sz * 0.05, -sz * 0.48, wingTopZ + 0.2],
        [-sz * 0.12, -sz * 0.64, wingTopZ + 0.2],
        [-sz * 0.04, -sz * 0.78, wingTopZ + 0.2],
      ],
      // Grieta en ala derecha
      [
        [-sz * 0.08, sz * 0.52, wingTopZ + 0.2],
        [-sz * 0.24, sz * 0.68, wingTopZ + 0.2],
        [-sz * 0.38, sz * 0.61, wingTopZ + 0.2],
      ],
      // Grieta trasera en fuselaje izquierdo
      [
        [-sz * 0.34, -sz * 0.14, hullTopZ + 0.2],
        [-sz * 0.54, -sz * 0.24, hullTopZ + 0.2],
        [-sz * 0.72, -sz * 0.12, hullTopZ + 0.2],
      ],
    ];
    for (const crack of superficialCracks) {
      ctx.beginPath();
      for (let i = 0; i < crack.length; i++) {
        const pt = projectShipPt(crack[i][0], crack[i][1], crack[i][2], cosA, sinA);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Armamento 1: Dos cañones lanza plasma en forma de bolas azules con plasma (Poder 55)
    const plasmaCannonMounts: Array<[number, number]> = [
      [sz * 0.34, -sz * 0.44],
      [sz * 0.34, sz * 0.44],
    ];
    const plasmaPulse = 0.85 + 0.15 * Math.sin(nowMs * 0.01);
    for (const [cx, cy] of plasmaCannonMounts) {
      const mountPt = projectShipPt(cx, cy, wingTopZ + 2.2, cosA, sinA);
      const muzzlePt = projectShipPt(cx + sz * 0.24, cy, wingTopZ + 2.6, cosA, sinA);

      // Pedestal blindado del cañón lanza plasma
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(mountPt.x, mountPt.y, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tubo conductor hacia la bola de plasma azul
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(mountPt.x, mountPt.y);
      ctx.lineTo(muzzlePt.x, muzzlePt.y);
      ctx.stroke();

      // Bola azul con plasma cargada en la boca del cañón
      const orbGrad = ctx.createRadialGradient(
        muzzlePt.x - 1.5,
        muzzlePt.y - 1.5,
        1,
        muzzlePt.x,
        muzzlePt.y,
        7.2 * plasmaPulse
      );
      orbGrad.addColorStop(0, '#ffffff');
      orbGrad.addColorStop(0.35, '#7dd3fc');
      orbGrad.addColorStop(0.7, '#0284c7');
      orbGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(muzzlePt.x, muzzlePt.y, 7.2 * plasmaPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(muzzlePt.x, muzzlePt.y, 3.8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Armamento 2: Pequeños disparadores láser cortos (Poder 18) con cobertura multidireccional hasta 130 grados
    const shortLaserMounts: Array<[number, number]> = [
      [sz * 0.72, -sz * 0.20],
      [sz * 0.72, sz * 0.20],
      [sz * 0.06, -sz * 0.72],
      [sz * 0.06, sz * 0.72],
    ];
    for (const [lx, ly] of shortLaserMounts) {
      const zMount = Math.abs(ly) > sz * 0.4 ? wingTopZ + 1.2 : hullTopZ + 1.2;
      const basePt = projectShipPt(lx, ly, zMount, cosA, sinA);
      const tipPt = projectShipPt(lx + sz * 0.14, ly * 1.04, zMount, cosA, sinA);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(basePt.x, basePt.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(basePt.x, basePt.y);
      ctx.lineTo(tipPt.x, tipPt.y);
      ctx.stroke();
    }
  } else if (ship.typeId === 'cruser') {
    // === CRUSER IMPERIAL: Massive Multi-Deck Capital Dreadnought ===
    renderThrusterNozzle(-sz * 0.92, -sz * 0.34, 4, 1.25);
    renderThrusterNozzle(-sz * 0.98, 0, 5, 1.45);
    renderThrusterNozzle(-sz * 0.92, sz * 0.34, 4, 1.25);

    // Layer 1: Wide Heavy Lower Armor Sponsons & Wing Pods (z = 0 to z = 7)
    const lowerWingHull: Array<[number, number]> = [
      [sz * 0.85, -sz * 0.28],
      [sz * 0.25, -sz * 0.82],
      [-sz * 0.78, -sz * 0.72],
      [-sz * 0.96, -sz * 0.38],
      [-sz * 0.96, sz * 0.38],
      [-sz * 0.78, sz * 0.72],
      [sz * 0.25, sz * 0.82],
      [sz * 0.85, sz * 0.28],
    ];
    drawExtrudedHullBlock(
      ctx,
      lowerWingHull,
      0,
      7,
      cosA,
      sinA,
      '#1e1b4b',
      '#7f1d1d',
      '#f87171',
      1.6
    );

    // Layer 2: Main Dreadnought Armored Fuselage (z = 7 to z = 14)
    const mainDeckHull: Array<[number, number]> = [
      [sz * 1.18, 0],
      [sz * 0.92, -sz * 0.32],
      [-sz * 0.15, -sz * 0.52],
      [-sz * 0.92, -sz * 0.36],
      [-sz * 0.92, sz * 0.36],
      [-sz * 0.15, sz * 0.52],
      [sz * 0.92, sz * 0.32],
    ];
    drawExtrudedHullBlock(
      ctx,
      mainDeckHull,
      7,
      14,
      cosA,
      sinA,
      '#450a0a',
      hullGrad,
      spec.secondaryColor,
      1.8
    );

    // Layer 3: Elevated Golden Command Citadel & Reactor Spine (z = 14 to z = 20)
    const bridgeDeck: Array<[number, number]> = [
      [sz * 0.52, 0],
      [sz * 0.15, -sz * 0.26],
      [-sz * 0.68, -sz * 0.24],
      [-sz * 0.68, sz * 0.24],
      [sz * 0.15, sz * 0.26],
    ];
    drawExtrudedHullBlock(
      ctx,
      bridgeDeck,
      14,
      20,
      cosA,
      sinA,
      '#78350f',
      '#fbbf24',
      '#fef08a',
      1.4
    );

    // Layer 4: Twin Heavy Broadside Turrets + Glowing Reactor Core on Cruiser Deck
    const turretPositions: Array<[number, number]> = [
      [sz * 0.68, 0],
      [sz * 0.05, -sz * 0.38],
      [sz * 0.05, sz * 0.38],
    ];
    for (const [tx, ty] of turretPositions) {
      const tp = projectShipPt(tx, ty, 16, cosA, sinA);
      const barrelTip = projectShipPt(tx + 12, ty, 16, cosA, sinA);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(tp.x, tp.y);
      ctx.lineTo(barrelTip.x, barrelTip.y);
      ctx.stroke();
    }

    const corePt = projectShipPt(-sz * 0.15, 0, 21, cosA, sinA);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(corePt.x, corePt.y, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (ship.typeId === 'emerald_frigate') {
    // === FRAGATA ESMERALDA: Heavy Twin-Prow Armored Frigate ===
    renderThrusterNozzle(-sz * 0.9, -sz * 0.26, 3, 1.15);
    renderThrusterNozzle(-sz * 0.9, sz * 0.26, 3, 1.15);

    const frigateHull: Array<[number, number]> = [
      [sz * 1.08, -sz * 0.18],
      [sz * 0.65, -sz * 0.08],
      [sz * 1.08, sz * 0.18],
      [sz * 0.25, sz * 0.68],
      [-sz * 0.88, sz * 0.52],
      [-sz * 0.88, -sz * 0.52],
      [sz * 0.25, -sz * 0.68],
    ];
    drawExtrudedHullBlock(
      ctx,
      frigateHull,
      0,
      9,
      cosA,
      sinA,
      '#064e3b',
      hullGrad,
      '#a7f3d0',
      1.6
    );

    const upperBridge: Array<[number, number]> = [
      [sz * 0.55, 0],
      [-sz * 0.05, -sz * 0.34],
      [-sz * 0.65, -sz * 0.26],
      [-sz * 0.65, sz * 0.26],
      [-sz * 0.05, sz * 0.34],
    ];
    drawExtrudedHullBlock(
      ctx,
      upperBridge,
      9,
      15,
      cosA,
      sinA,
      '#065f46',
      '#34d399',
      '#ecfdf5',
      1.3
    );

    const orbPt = projectShipPt(0, 0, 16, cosA, sinA);
    ctx.fillStyle = '#a7f3d0';
    ctx.beginPath();
    ctx.arc(orbPt.x, orbPt.y, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Twin Heavy Emerald Disruptor Cannons on Prow
    for (const side of [-1, 1]) {
      const basePt = projectShipPt(sz * 0.92, side * sz * 0.18, 9, cosA, sinA);
      const tipPt = projectShipPt(sz * 1.24, side * sz * 0.18, 9, cosA, sinA);
      ctx.strokeStyle = '#ecfdf5';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(basePt.x, basePt.y);
      ctx.lineTo(tipPt.x, tipPt.y);
      ctx.stroke();
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(tipPt.x, tipPt.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (ship.typeId === 'nebula_destroyer') {
    // === DESTRUCTOR NÉBULA: Sharp Forward-Blade Violet Destroyer ===
    renderThrusterNozzle(-sz * 0.92, -sz * 0.28, 3, 1.15);
    renderThrusterNozzle(-sz * 0.98, 0, 4, 1.25);
    renderThrusterNozzle(-sz * 0.92, sz * 0.28, 3, 1.15);

    const destroyerHull: Array<[number, number]> = [
      [sz * 1.18, 0],
      [sz * 0.35, -sz * 0.32],
      [sz * 0.55, -sz * 0.74],
      [-sz * 0.82, -sz * 0.56],
      [-sz * 0.95, 0],
      [-sz * 0.82, sz * 0.56],
      [sz * 0.55, sz * 0.74],
      [sz * 0.35, sz * 0.32],
    ];
    drawExtrudedHullBlock(
      ctx,
      destroyerHull,
      0,
      9,
      cosA,
      sinA,
      '#3b0764',
      hullGrad,
      '#f3e8ff',
      1.6
    );

    const spineDeck: Array<[number, number]> = [
      [sz * 0.65, 0],
      [-sz * 0.1, -sz * 0.26],
      [-sz * 0.7, -sz * 0.18],
      [-sz * 0.7, sz * 0.18],
      [-sz * 0.1, sz * 0.26],
    ];
    drawExtrudedHullBlock(
      ctx,
      spineDeck,
      9,
      15,
      cosA,
      sinA,
      '#581c87',
      '#c084fc',
      '#ffffff',
      1.2
    );

    // Forward Photon Torpedo Launcher Tube & Wing Cannons
    const tubeBase = projectShipPt(sz * 0.95, 0, 9, cosA, sinA);
    const tubeTip = projectShipPt(sz * 1.28, 0, 9, cosA, sinA);
    ctx.strokeStyle = '#fae8ff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(tubeBase.x, tubeBase.y);
    ctx.lineTo(tubeTip.x, tubeTip.y);
    ctx.stroke();
    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(tubeTip.x, tubeTip.y, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (ship.typeId === 'solar_fighter') {
    // === CAZA SOLAR ÁUREO: Golden Angular Strike Fighter ===
    renderThrusterNozzle(-sz * 0.92, 0, 4, 1.25);

    const solarHull: Array<[number, number]> = [
      [sz * 1.2, 0],
      [sz * 0.28, -sz * 0.42],
      [-sz * 0.15, -sz * 0.82],
      [-sz * 0.88, -sz * 0.46],
      [-sz * 0.72, 0],
      [-sz * 0.88, sz * 0.46],
      [-sz * 0.15, sz * 0.82],
      [sz * 0.28, sz * 0.42],
    ];
    drawExtrudedHullBlock(
      ctx,
      solarHull,
      0,
      7,
      cosA,
      sinA,
      '#78350f',
      hullGrad,
      '#fef08a',
      1.5
    );

    // Raised golden cockpit canopy
    const canopy: Array<[number, number]> = [
      [sz * 0.55, 0],
      [0, -sz * 0.22],
      [-sz * 0.45, 0],
      [0, sz * 0.22],
    ];
    drawExtrudedHullBlock(
      ctx,
      canopy,
      7,
      12,
      cosA,
      sinA,
      '#1e293b',
      '#38bdf8',
      '#e0f2fe',
      1.1
    );

    // Forward Solar Lance Barrel & Twin Wing Blasters
    const lanceBase = projectShipPt(sz * 1.0, 0, 7, cosA, sinA);
    const lanceTip = projectShipPt(sz * 1.34, 0, 7, cosA, sinA);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(lanceBase.x, lanceBase.y);
    ctx.lineTo(lanceTip.x, lanceTip.y);
    ctx.stroke();
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(lanceTip.x, lanceTip.y, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (ship.typeId === 'interceptor') {
    // === INTERCEPTOR VANGUARDIA: Sleek Blue-and-White Twin-Thruster Fighter ===
    renderThrusterNozzle(-sz * 0.88, -sz * 0.22, 3, 1.05);
    renderThrusterNozzle(-sz * 0.88, sz * 0.22, 3, 1.05);

    const intHull: Array<[number, number]> = [
      [sz * 1.15, 0],
      [sz * 0.22, -sz * 0.66],
      [-sz * 0.86, -sz * 0.48],
      [-sz * 0.65, 0],
      [-sz * 0.86, sz * 0.48],
      [sz * 0.22, sz * 0.66],
    ];
    drawExtrudedHullBlock(
      ctx,
      intHull,
      0,
      6.5,
      cosA,
      sinA,
      '#1e3a8a',
      hullGrad,
      '#e0f2fe',
      1.4
    );

    const cockpitPt = projectShipPt(sz * 0.18, 0, 8, cosA, sinA);
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.arc(cockpitPt.x, cockpitPt.y, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Twin Wing Pulse Laser Barrels
    for (const side of [-1, 1]) {
      const b0 = projectShipPt(sz * 0.45, side * sz * 0.34, 6.5, cosA, sinA);
      const b1 = projectShipPt(sz * 0.96, side * sz * 0.34, 6.5, cosA, sinA);
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(b0.x, b0.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(b1.x, b1.y, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // === RECOLECTOR CRISTALINO: Industrial 2.5D Harvester Vessel with Crystal Cargo Pod ===
    renderThrusterNozzle(-sz * 0.88, 0, 3, 0.95);

    const harvHull: Array<[number, number]> = [
      [sz * 0.95, -sz * 0.42],
      [sz * 0.95, sz * 0.42],
      [-sz * 0.82, sz * 0.58],
      [-sz * 0.82, -sz * 0.58],
    ];
    drawExtrudedHullBlock(
      ctx,
      harvHull,
      0,
      8,
      cosA,
      sinA,
      '#0c4a6e',
      hullGrad,
      '#bae6fd',
      1.4
    );

    // Glowing Blue Crystal Cargo Container on top deck
    const cargoPt = projectShipPt(-sz * 0.08, 0, 10, cosA, sinA);
    const isDepositingNow = Boolean(ship.depositingStartedAt);
    if (isDepositingNow || ship.cargoCrystals > 0) {
      const cargoPulse = 1 + Math.sin(nowMs * 0.016) * 0.22;
      const cargoGlow = ctx.createRadialGradient(
        cargoPt.x,
        cargoPt.y,
        1.5,
        cargoPt.x,
        cargoPt.y,
        (isDepositingNow ? 13 : 9) * cargoPulse
      );
      cargoGlow.addColorStop(0, '#ffffff');
      cargoGlow.addColorStop(0.45, '#00f5d4');
      cargoGlow.addColorStop(1, 'rgba(0, 245, 212, 0)');
      ctx.fillStyle = cargoGlow;
      ctx.beginPath();
      ctx.arc(cargoPt.x, cargoPt.y, (isDepositingNow ? 13 : 9) * cargoPulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = ship.cargoCrystals > 0 || isDepositingNow ? '#00f5d4' : '#0284c7';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cargoPt.x, cargoPt.y, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Active Crystal Extraction Beam with glowing laser & bright impact flare on the crystals
    if (crystalTarget && crystalTarget.active) {
      const prowPt = projectShipPt(sz * 0.95, 0, 5, cosA, sinA);
      const impX = crystalTarget.x - ship.x;
      const impY = crystalTarget.y - ship.y - hoverBob;
      const beamPulse = 0.5 + 0.5 * Math.sin(nowMs * 0.02);

      ctx.save();
      ctx.lineCap = 'round';

      // 1. Outer luminous laser aura
      ctx.strokeStyle = `rgba(0, 245, 212, ${0.28 + beamPulse * 0.22})`;
      ctx.lineWidth = 7.5 + beamPulse * 3.2;
      ctx.beginPath();
      ctx.moveTo(prowPt.x, prowPt.y);
      ctx.lineTo(impX, impY);
      ctx.stroke();

      // 2. Mid cyan-aqua extraction laser beam
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.8 + beamPulse * 1.1;
      ctx.beginPath();
      ctx.moveTo(prowPt.x, prowPt.y);
      ctx.lineTo(impX, impY);
      ctx.stroke();

      // 3. Incandescent white inner laser core
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(prowPt.x, prowPt.y);
      ctx.lineTo(impX, impY);
      ctx.stroke();

      // 4. Glowing emitter flare at the Harvester prow nozzle
      const emitterRad = 10 + beamPulse * 3.5;
      const emitterGlow = ctx.createRadialGradient(
        prowPt.x,
        prowPt.y,
        1,
        prowPt.x,
        prowPt.y,
        emitterRad
      );
      emitterGlow.addColorStop(0, '#ffffff');
      emitterGlow.addColorStop(0.4, '#00f5d4');
      emitterGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = emitterGlow;
      ctx.beginPath();
      ctx.arc(prowPt.x, prowPt.y, emitterRad, 0, Math.PI * 2);
      ctx.fill();

      // 5. Flowing crystal energy nodes traveling along the laser from crystal impact to ship
      for (let k = 0; k < 2; k++) {
        const tFlow = 1 - (((nowMs * 0.0022 + k * 0.5) % 1));
        const fx = prowPt.x + (impX - prowPt.x) * tFlow;
        const fy = prowPt.y + (impY - prowPt.y) * tFlow;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fx, fy, 2.3 + beamPulse * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Bright Impact Glow & Starburst Flare on the Crystals ("brillar en el impacto con los cristales")
      const impactRad = 20 + beamPulse * 7;
      const impactGlow = ctx.createRadialGradient(impX, impY, 1.5, impX, impY, impactRad);
      impactGlow.addColorStop(0, '#ffffff');
      impactGlow.addColorStop(0.28, '#e0f2fe');
      impactGlow.addColorStop(0.55, '#00f5d4');
      impactGlow.addColorStop(0.8, 'rgba(56, 189, 248, 0.38)');
      impactGlow.addColorStop(1, 'rgba(0, 245, 212, 0)');
      ctx.fillStyle = impactGlow;
      ctx.beginPath();
      ctx.arc(impX, impY, impactRad, 0, Math.PI * 2);
      ctx.fill();

      // Crisp starburst cross rays at the crystal impact point
      const flareAngle = nowMs * 0.0045;
      const rayLen = 11 + beamPulse * 5;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let r = 0; r < 4; r++) {
        const ra = flareAngle + (r * Math.PI) / 2;
        ctx.moveTo(impX - Math.cos(ra) * rayLen, impY - Math.sin(ra) * rayLen);
        ctx.lineTo(impX + Math.cos(ra) * rayLen, impY + Math.sin(ra) * rayLen);
      }
      ctx.stroke();

      ctx.restore();
    }
  }

  // 5a. Placas y nervaduras de blindaje reforzado (+15% más de robustez según la contextura y forma de cada nave)
  ctx.save();
  if (ship.typeId === 'cruser') {
    for (const side of [-1, 1]) {
      const pA = projectShipPt(-sz * 0.56, side * sz * 0.56, 8.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
      const pB = projectShipPt(sz * 0.52, side * sz * 0.42, 8.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
    }
  } else if (ship.typeId === 'nebula_destroyer') {
    for (const side of [-1, 1]) {
      const pA = projectShipPt(-sz * 0.52, side * sz * 0.48, 9.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
      const pB = projectShipPt(sz * 0.46, side * sz * 0.36, 9.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
      ctx.strokeStyle = 'rgba(233, 213, 255, 0.75)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
    }
  } else if (ship.typeId === 'emerald_frigate') {
    const bowL = projectShipPt(sz * 0.52, -sz * 0.42, 9.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
    const bowM = projectShipPt(sz * 0.86, 0, 9.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
    const bowR = projectShipPt(sz * 0.52, sz * 0.42, 9.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
    ctx.strokeStyle = 'rgba(167, 243, 208, 0.8)';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(bowL.x, bowL.y);
    ctx.lineTo(bowM.x, bowM.y);
    ctx.lineTo(bowR.x, bowR.y);
    ctx.stroke();
  } else if (ship.typeId === 'solar_fighter') {
    for (const side of [-1, 1]) {
      const wA = projectShipPt(-sz * 0.08, side * sz * 0.28, 7.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
      const wB = projectShipPt(-sz * 0.14, side * sz * 0.76, 7.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.8)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(wA.x, wA.y);
      ctx.lineTo(wB.x, wB.y);
      ctx.stroke();
    }
  } else if (ship.typeId === 'interceptor') {
    for (const side of [-1, 1]) {
      const dA = projectShipPt(sz * 0.18, side * sz * 0.58, 6.7 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
      const dB = projectShipPt(sz * 0.92, 0, 6.7 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.82)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(dA.x, dA.y);
      ctx.lineTo(dB.x, dB.y);
      ctx.stroke();
    }
  } else {
    for (const lxOff of [-sz * 0.22, sz * 0.22]) {
      const rL = projectShipPt(lxOff, -sz * 0.42, 8.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
      const rR = projectShipPt(lxOff, sz * 0.42, 8.2 * GRAPHICS_ROBUSTNESS_FACTOR, cosA, sinA);
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(rL.x, rL.y);
      ctx.lineTo(rR.x, rR.y);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 5b. Automatic Country Flag Hull Insignia: flush-adhered as part of the upper lateral surface of each ship and 30% smaller (0.70x)
  if (ownerFlagId) {
    const insigniaSpec =
      ship.typeId === 'cruser'
        ? { lx: -sz * 0.08, ly: -sz * 0.34, z: 14.2 * GRAPHICS_ROBUSTNESS_FACTOR, w: 13.3, h: 8.75 }
        : ship.typeId === 'nebula_destroyer'
        ? { lx: -sz * 0.04, ly: -sz * 0.32, z: 9.2 * GRAPHICS_ROBUSTNESS_FACTOR, w: 10.15, h: 6.65 }
        : ship.typeId === 'emerald_frigate'
        ? { lx: sz * 0.04, ly: -sz * 0.34, z: 8.2 * GRAPHICS_ROBUSTNESS_FACTOR, w: 9.1, h: 6.02 }
        : ship.typeId === 'solar_fighter'
        ? { lx: -sz * 0.06, ly: -sz * 0.35, z: 6.2 * GRAPHICS_ROBUSTNESS_FACTOR, w: 7.56, h: 5.04 }
        : ship.typeId === 'interceptor'
        ? { lx: -sz * 0.14, ly: -sz * 0.30, z: 6.6 * GRAPHICS_ROBUSTNESS_FACTOR, w: 6.86, h: 4.55 }
        : { lx: sz * 0.16, ly: -sz * 0.30, z: 8.2 * GRAPHICS_ROBUSTNESS_FACTOR, w: 6.58, h: 4.34 }; // recolector

    const insPt = projectShipPt(
      insigniaSpec.lx,
      insigniaSpec.ly,
      insigniaSpec.z,
      cosA,
      sinA
    );
    ctx.save();
    ctx.translate(insPt.x, insPt.y);
    ctx.scale(1, TILT_Y);
    ctx.rotate(ship.angle);
    drawCountryFlagOnCanvas(
      ctx,
      ownerFlagId,
      0,
      0,
      insigniaSpec.w,
      insigniaSpec.h,
      { surfaceAdhered: true }
    );
    ctx.restore();
  }

  // 6. Overhead Level Badge & Segmented 3D Health Bar
  const badgeColor = ship.isPirate
    ? '#ef4444'
    : isMine
    ? '#22c55e'
    : isAlly
    ? '#38bdf8'
    : '#f97316';
  draw25DOverheadBadge(
    ctx,
    0,
    -sz - (ship.isPirate || ship.typeId === 'cruser' ? 22 : 16),
    ship.level,
    ship.energy,
    ship.maxEnergy,
    badgeColor,
    ship.isPirate || ship.typeId === 'cruser' ? 1.14 : 0.92,
    Boolean(ship.isPirate || ship.typeId === 'cruser')
  );

  if (ship.isPirate) {
    // Placa identificadora de la Nave Pirata con su nombre propio y estado
    const labelY = -sz - 40;
    ctx.fillStyle = 'rgba(7, 11, 22, 0.92)';
    ctx.strokeStyle = ship.pirateBoosterActive
      ? '#38bdf8'
      : ship.pirateStealStartedAt
      ? '#f59e0b'
      : '#ef4444';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-84, labelY - 9, 168, 17, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const pLv = Math.max(1, Math.min(PIRATE_MAX_LEVEL, Math.floor(ship.level || 1)));
    const pirateLabel = ship.pirateBoosterActive
      ? `${ship.pirateName || 'PIRATA'} · Nv ${pLv}/${PIRATE_MAX_LEVEL} · PROPULSOR 2X`
      : ship.pirateStealStartedAt
      ? `${ship.pirateName || 'PIRATA'} · Nv ${pLv}/${PIRATE_MAX_LEVEL} · ROBANDO CRISTAL`
      : `${ship.pirateName || ship.ownerName} · PIRATA Nv ${pLv}/${PIRATE_MAX_LEVEL}`;
    ctx.fillText(pirateLabel, 0, labelY - 0.5);
  }

  // Si la nave fue alcanzada por la Torre de Congelación (-30% velocidad y cadencia por 5s), mostrar manto criogénico y cristales de hielo
  const nowWallMs = Date.now();
  if (ship.frozenUntil && ship.frozenUntil > nowWallMs) {
    const remFreezeSec = Math.max(0.1, (ship.frozenUntil - nowWallMs) / 1000);
    const cryoPulse = 0.82 + 0.18 * Math.sin(nowMs * 0.015);
    const cryoRad = sz * 1.32;
    ctx.save();
    const cryoGrad = ctx.createRadialGradient(0, -3, sz * 0.15, 0, -3, cryoRad);
    cryoGrad.addColorStop(0, 'rgba(224, 242, 254, 0.18)');
    cryoGrad.addColorStop(0.65, `rgba(56, 189, 248, ${(0.32 * cryoPulse).toFixed(2)})`);
    cryoGrad.addColorStop(1, 'rgba(186, 230, 253, 0.72)');
    ctx.fillStyle = cryoGrad;
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -3, cryoRad, cryoRad * TILT_Y, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cristales de escarcha alrededor del casco congelado
    for (let c = 0; c < 6; c++) {
      const ca = (c * Math.PI) / 3 + nowMs * 0.002;
      const cx = Math.cos(ca) * sz * 0.95;
      const cy = -3 + Math.sin(ca) * sz * 0.95 * TILT_Y;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 3.5, cy);
      ctx.lineTo(cx + 3.5, cy);
      ctx.moveTo(cx, cy - 3.5);
      ctx.lineTo(cx, cy + 3.5);
      ctx.stroke();
    }

    ctx.fillStyle = '#bae6fd';
    ctx.font = '700 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`CONGELADA -30% (${remFreezeSec.toFixed(1)}s)`, 0, sz + 15);
    ctx.restore();
  }

  // Si la nave fue obtenida en un intercambio con Bless y va en tránsito hacia la base del comprador (hasta 50 u),
  // dibujar su cubierta semi-transparente de plasma anti-ataques ("tendran una cubierta semi transparente como de plasma que es anti ataques")
  if (ship.blessProtectedTransit) {
    const shieldRad = sz * 1.45;
    const pulse = 0.9 + 0.1 * Math.sin(nowMs * 0.01);
    const pGrad = ctx.createRadialGradient(-4, -6, 3, 0, -4, shieldRad * pulse);
    pGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    pGrad.addColorStop(0.6, 'rgba(56, 189, 248, 0.28)');
    pGrad.addColorStop(1, 'rgba(14, 165, 233, 0.65)');
    ctx.save();
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.9)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, -4, shieldRad * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#bae6fd';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CUBIERTA PLASMA BLESS · ANTI-ATAQUES', 0, -sz - 34);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Helper to draw a single short, glowing plasma/laser bolt in local projectile space (moving toward +X)
 * with enhanced shot robustness (`WEAPON_SHOT_ROBUSTNESS_MULTIPLIER = 1.18`).
 */
function drawShortEnergyBolt(
  ctx: CanvasRenderingContext2D,
  localX: number,
  localY: number,
  boltLength: number,
  boltThickness: number,
  outerColor: string,
  coreColor = '#ffffff'
) {
  const rLen = boltLength * (1 + (WEAPON_SHOT_ROBUSTNESS_MULTIPLIER - 1) * 0.45);
  const rThick = boltThickness * WEAPON_SHOT_ROBUSTNESS_MULTIPLIER;

  // Outer tapered plasma wake
  const grad = ctx.createLinearGradient(localX - rLen, localY, localX + 7, localY);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(0.5, outerColor);
  grad.addColorStop(1, coreColor);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(localX + 7, localY);
  ctx.lineTo(localX - rLen * 0.25, localY - rThick);
  ctx.lineTo(localX - rLen, localY);
  ctx.lineTo(localX - rLen * 0.25, localY + rThick);
  ctx.closePath();
  ctx.fill();

  // Bright diamond warhead tip
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.moveTo(localX + 8, localY);
  ctx.lineTo(localX, localY - rThick * 0.58);
  ctx.lineTo(localX - rLen * 0.48, localY);
  ctx.lineTo(localX, localY + rThick * 0.58);
  ctx.closePath();
  ctx.fill();
}

interface DestructionPieceSpec {
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  zArc: number;
  initRot: number;
  spinRate: number;
  tone: 'primary' | 'secondary' | 'gunmetal';
  pts: Array<[number, number]>;
}

function getShipDestructionPieces(
  shipTypeId: ShipTypeId | undefined,
  sz: number
): DestructionPieceSpec[] {
  const s = Math.max(16, sz);
  if (shipTypeId === 'cruser') {
    // Cruser Imperial (Largest heavy battleship): 14 structural pieces (armored prow, broadside wings, 3 turret barrels, reactor core plates, twin engine pods)
    return [
      { ox: s * 0.65, oy: 0, vx: 78, vy: -12, zArc: 22, initRot: 0.1, spinRate: 2.6, tone: 'primary', pts: [[12, 0], [-6, -9], [-10, 0], [-6, 9]] },
      { ox: s * 0.15, oy: -s * 0.55, vx: 28, vy: -82, zArc: 26, initRot: -0.4, spinRate: -3.4, tone: 'primary', pts: [[14, -3], [6, -11], [-12, -8], [-8, 4]] },
      { ox: s * 0.15, oy: s * 0.55, vx: 24, vy: 84, zArc: 24, initRot: 0.4, spinRate: 3.2, tone: 'primary', pts: [[14, 3], [6, 11], [-12, 8], [-8, -4]] },
      { ox: -s * 0.25, oy: -s * 0.42, vx: -42, vy: -68, zArc: 20, initRot: 0.8, spinRate: -4.1, tone: 'secondary', pts: [[10, -4], [-8, -9], [-11, 3], [4, 6]] },
      { ox: -s * 0.25, oy: s * 0.42, vx: -38, vy: 70, zArc: 20, initRot: -0.7, spinRate: 3.9, tone: 'secondary', pts: [[10, 4], [-8, 9], [-11, -3], [4, -6]] },
      { ox: s * 0.32, oy: -4, vx: 62, vy: -46, zArc: 30, initRot: 0.3, spinRate: 5.2, tone: 'gunmetal', pts: [[11, -2], [11, 2], [-7, 3], [-7, -3]] },
      { ox: 0, oy: 4, vx: 18, vy: 58, zArc: 28, initRot: -0.5, spinRate: -4.8, tone: 'gunmetal', pts: [[10, -2], [10, 2], [-7, 3], [-7, -3]] },
      { ox: -s * 0.58, oy: -s * 0.28, vx: -76, vy: -38, zArc: 18, initRot: 1.2, spinRate: -3.6, tone: 'gunmetal', pts: [[8, -5], [-8, -6], [-9, 5], [6, 5]] },
      { ox: -s * 0.58, oy: s * 0.28, vx: -74, vy: 42, zArc: 18, initRot: -1.1, spinRate: 3.7, tone: 'gunmetal', pts: [[8, -5], [-8, -6], [-9, 5], [6, 5]] },
      { ox: 0, oy: 0, vx: -15, vy: -28, zArc: 32, initRot: 0.5, spinRate: 4.4, tone: 'secondary', pts: [[9, 0], [2, -8], [-8, -4], [-5, 7]] },
      { ox: s * 0.4, oy: 8, vx: 54, vy: 48, zArc: 24, initRot: 1.5, spinRate: -5.4, tone: 'primary', pts: [[7, 0], [-4, -6], [-7, 4]] },
      { ox: -s * 0.4, oy: -8, vx: -58, vy: -52, zArc: 22, initRot: -1.3, spinRate: 5.1, tone: 'primary', pts: [[7, 0], [-5, -5], [-6, 5]] },
    ];
  }

  if (shipTypeId === 'nebula_destroyer') {
    // Destructor Nébula (Twin-prong torpedo destroyer): 10 pieces (left/right forward prongs, torpedo housing, rear wings, engine pods)
    return [
      { ox: s * 0.55, oy: -s * 0.26, vx: 72, vy: -44, zArc: 22, initRot: -0.2, spinRate: -3.8, tone: 'primary', pts: [[13, 0], [-7, -6], [-9, 4]] },
      { ox: s * 0.55, oy: s * 0.26, vx: 70, vy: 46, zArc: 22, initRot: 0.2, spinRate: 3.9, tone: 'primary', pts: [[13, 0], [-7, 6], [-9, -4]] },
      { ox: s * 0.1, oy: 0, vx: 32, vy: -18, zArc: 26, initRot: 0.4, spinRate: 4.5, tone: 'secondary', pts: [[9, -4], [9, 4], [-8, 5], [-8, -5]] },
      { ox: -s * 0.2, oy: -s * 0.48, vx: -26, vy: -74, zArc: 20, initRot: -0.6, spinRate: -4.2, tone: 'primary', pts: [[11, -2], [-6, -8], [-9, 4], [5, 5]] },
      { ox: -s * 0.2, oy: s * 0.48, vx: -24, vy: 76, zArc: 20, initRot: 0.6, spinRate: 4.1, tone: 'primary', pts: [[11, 2], [-6, 8], [-9, -4], [5, -5]] },
      { ox: -s * 0.55, oy: -8, vx: -68, vy: -32, zArc: 16, initRot: 1.1, spinRate: -5.0, tone: 'gunmetal', pts: [[7, -4], [-7, -5], [-7, 4], [6, 4]] },
      { ox: -s * 0.55, oy: 8, vx: -66, vy: 34, zArc: 16, initRot: -1.0, spinRate: 4.8, tone: 'gunmetal', pts: [[7, -4], [-7, -5], [-7, 4], [6, 4]] },
      { ox: s * 0.25, oy: 10, vx: 46, vy: 56, zArc: 24, initRot: 0.9, spinRate: -5.6, tone: 'secondary', pts: [[6, 0], [-5, -5], [-6, 4]] },
      { ox: -s * 0.15, oy: -10, vx: -42, vy: -58, zArc: 24, initRot: -0.8, spinRate: 5.4, tone: 'primary', pts: [[6, 0], [-5, -5], [-6, 4]] },
    ];
  }

  if (shipTypeId === 'emerald_frigate') {
    // Fragata Esmeralda (Armored outrigger frigate): 9 pieces (port/starboard outrigger wings, prow cannons, central bridge, thruster block)
    return [
      { ox: s * 0.52, oy: 0, vx: 68, vy: -10, zArc: 20, initRot: 0.1, spinRate: 3.6, tone: 'primary', pts: [[11, -3], [11, 3], [-7, 6], [-7, -6]] },
      { ox: 0, oy: -s * 0.52, vx: 14, vy: -72, zArc: 22, initRot: -0.5, spinRate: -4.0, tone: 'primary', pts: [[12, -2], [-5, -8], [-10, 3], [6, 5]] },
      { ox: 0, oy: s * 0.52, vx: 16, vy: 74, zArc: 22, initRot: 0.5, spinRate: 4.2, tone: 'primary', pts: [[12, 2], [-5, 8], [-10, -3], [6, -5]] },
      { ox: s * 0.35, oy: -8, vx: 58, vy: -48, zArc: 25, initRot: 0.3, spinRate: 5.5, tone: 'gunmetal', pts: [[9, -1.8], [9, 1.8], [-6, 2.2], [-6, -2.2]] },
      { ox: s * 0.35, oy: 8, vx: 56, vy: 50, zArc: 25, initRot: -0.3, spinRate: -5.3, tone: 'gunmetal', pts: [[9, -1.8], [9, 1.8], [-6, 2.2], [-6, -2.2]] },
      { ox: -s * 0.15, oy: 0, vx: -22, vy: 28, zArc: 24, initRot: 0.7, spinRate: 4.6, tone: 'secondary', pts: [[8, 0], [0, -7], [-8, 0], [0, 7]] },
      { ox: -s * 0.52, oy: 0, vx: -66, vy: -18, zArc: 16, initRot: 1.2, spinRate: -3.9, tone: 'gunmetal', pts: [[7, -5], [-7, -6], [-7, 6], [7, 5]] },
      { ox: -s * 0.3, oy: -12, vx: -48, vy: -54, zArc: 18, initRot: -1.1, spinRate: 5.8, tone: 'secondary', pts: [[6, 0], [-5, -4], [-4, 5]] },
    ];
  }

  if (shipTypeId === 'solar_fighter') {
    // Caza Solar Áureo (Golden forward-swept lance fighter): 8 pieces (forward-swept solar wings, lance spearhead, canopy, thruster)
    return [
      { ox: s * 0.62, oy: 0, vx: 72, vy: 8, zArc: 20, initRot: 0.0, spinRate: 4.4, tone: 'secondary', pts: [[11, 0], [-6, -4], [-6, 4]] },
      { ox: s * 0.1, oy: -s * 0.5, vx: 26, vy: -68, zArc: 22, initRot: -0.4, spinRate: -4.6, tone: 'primary', pts: [[11, -4], [-4, -7], [-9, 3], [4, 4]] },
      { ox: s * 0.1, oy: s * 0.5, vx: 24, vy: 70, zArc: 22, initRot: 0.4, spinRate: 4.7, tone: 'primary', pts: [[11, 4], [-4, 7], [-9, -3], [4, -4]] },
      { ox: -s * 0.1, oy: 0, vx: -18, vy: -32, zArc: 24, initRot: 0.6, spinRate: -5.2, tone: 'secondary', pts: [[7, 0], [0, -5], [-7, 0], [0, 5]] },
      { ox: -s * 0.48, oy: -6, vx: -62, vy: -36, zArc: 16, initRot: 1.0, spinRate: 4.9, tone: 'gunmetal', pts: [[6, -3], [-6, -4], [-6, 4], [5, 3]] },
      { ox: -s * 0.48, oy: 6, vx: -60, vy: 38, zArc: 16, initRot: -0.9, spinRate: -5.1, tone: ' primary' as 'primary', pts: [[6, 0], [-5, -4], [-4, 5]] },
      { ox: s * 0.3, oy: -8, vx: 48, vy: -46, zArc: 18, initRot: 0.8, spinRate: 6.0, tone: 'primary', pts: [[5, 0], [-4, -4], [-4, 4]] },
    ];
  }

  if (shipTypeId === 'recolector') {
    // Recolector Cristalino: 7 pieces (excavator pincer arms, crystal cargo pod, industrial hull plates)
    return [
      { ox: s * 0.5, oy: -7, vx: 58, vy: -42, zArc: 18, initRot: -0.3, spinRate: -4.5, tone: 'secondary', pts: [[8, -2], [8, 2], [-6, 4], [-6, -3]] },
      { ox: s * 0.5, oy: 7, vx: 56, vy: 44, zArc: 18, initRot: 0.3, spinRate: 4.6, tone: 'secondary', pts: [[8, -2], [8, 2], [-6, 3], [-6, -4]] },
      { ox: 0, oy: -8, vx: 12, vy: -60, zArc: 20, initRot: -0.6, spinRate: -3.9, tone: 'primary', pts: [[9, -3], [-7, -6], [-8, 4], [6, 4]] },
      { ox: 0, oy: 8, vx: 10, vy: 62, zArc: 20, initRot: 0.6, spinRate: 4.1, tone: 'primary', pts: [[9, 3], [-7, 6], [-8, -4], [6, -4]] },
      { ox: -2, oy: 0, vx: -16, vy: -24, zArc: 26, initRot: 0.5, spinRate: 5.4, tone: 'secondary', pts: [[6, 0], [0, -6], [-6, 0], [0, 6]] },
      { ox: -s * 0.48, oy: 0, vx: -58, vy: 18, zArc: 15, initRot: 1.1, spinRate: -4.8, tone: 'gunmetal', pts: [[6, -4], [-6, -4], [-6, 4], [6, 4]] },
    ];
  }

  // Default / Interceptor Vanguardia (Agile delta fighter): 7 pieces (nose cone, left/right delta wings, wingtip laser cannons, thruster core)
  return [
    { ox: s * 0.55, oy: 0, vx: 66, vy: -8, zArc: 18, initRot: 0.1, spinRate: 4.8, tone: 'primary', pts: [[10, 0], [-5, -4.5], [-5, 4.5]] },
    { ox: -2, oy: -s * 0.48, vx: 16, vy: -66, zArc: 20, initRot: -0.4, spinRate: -4.5, tone: 'primary', pts: [[9, -2], [-6, -7], [-8, 3], [4, 4]] },
    { ox: -2, oy: s * 0.48, vx: 14, vy: 68, zArc: 20, initRot: 0.4, spinRate: 4.6, tone: 'primary', pts: [[9, 2], [-6, 7], [-8, -3], [4, -4]] },
    { ox: s * 0.2, oy: -10, vx: 52, vy: -48, zArc: 22, initRot: 0.5, spinRate: 5.8, tone: 'gunmetal', pts: [[7, -1.5], [7, 1.5], [-5, 2], [-5, -2]] },
    { ox: s * 0.2, oy: 10, vx: 50, vy: 50, zArc: 22, initRot: -0.5, spinRate: -5.6, tone: 'gunmetal', pts: [[7, -1.5], [7, 1.5], [-5, 2], [-5, -2]] },
    { ox: -s * 0.45, oy: 0, vx: -62, vy: 14, zArc: 16, initRot: 0.9, spinRate: -4.4, tone: 'secondary', pts: [[6, -3.5], [-6, -4], [-6, 4], [6, 3.5]] },
    { ox: 0, oy: 0, vx: -24, vy: -38, zArc: 24, initRot: -0.8, spinRate: 5.2, tone: 'secondary', pts: [[5, 0], [-4, -4], [-4, 4]] },
  ];
}

function getDefenseDestructionPieces(): DestructionPieceSpec[] {
  // 9 small structural pieces of a Base Defense Weapon (turret barrels, cylinder armor ring segments, upper dome shards, energy core)
  return [
    { ox: 6, oy: -2, vx: 58, vy: -24, zArc: 20, initRot: 0.2, spinRate: 5.4, tone: 'gunmetal', pts: [[8, -1.8], [8, 1.8], [-5, 2], [-5, -2]] },
    { ox: 6, oy: 2, vx: 54, vy: 28, zArc: 18, initRot: -0.3, spinRate: -5.1, tone: 'gunmetal', pts: [[7, -1.6], [7, 1.6], [-5, 1.8], [-5, -1.8]] },
    { ox: 0, oy: -7, vx: 12, vy: -56, zArc: 22, initRot: -0.5, spinRate: -4.6, tone: 'primary', pts: [[7, -2], [-5, -5], [-6, 3], [4, 3]] },
    { ox: 0, oy: 7, vx: 10, vy: 58, zArc: 22, initRot: 0.5, spinRate: 4.8, tone: 'primary', pts: [[7, 2], [-5, 5], [-6, -3], [4, -3]] },
    { ox: -7, oy: -4, vx: -52, vy: -34, zArc: 16, initRot: 0.9, spinRate: -4.9, tone: 'primary', pts: [[6, -3], [-5, -4], [-6, 3], [4, 3]] },
    { ox: -7, oy: 4, vx: -50, vy: 36, zArc: 16, initRot: -0.8, spinRate: 5.0, tone: 'secondary', pts: [[6, -2.5], [-5, -3.5], [-5, 3.5], [5, 2.5]] },
    { ox: 2, oy: -4, vx: 34, vy: -46, zArc: 24, initRot: 0.4, spinRate: 6.2, tone: 'secondary', pts: [[5, 0], [-4, -3.5], [-3, 4]] },
    { ox: -3, oy: 5, vx: -32, vy: 48, zArc: 20, initRot: -0.7, spinRate: -5.8, tone: 'gunmetal', pts: [[5, 0], [-4, -3.5], [-3, 4]] },
    { ox: 0, oy: 0, vx: -14, vy: -22, zArc: 26, initRot: 0.6, spinRate: 6.4, tone: 'primary', pts: [[4.5, 0], [0, -4.5], [-4.5, 0], [0, 4.5]] },
  ];
}

function drawTumbling25DDebrisPieces(
  ctx: CanvasRenderingContext2D,
  pieces: DestructionPieceSpec[],
  ageMs: number,
  maxDurationMs: number,
  baseAngle: number,
  primaryColor: string,
  secondaryColor: string
) {
  const tNorm = Math.max(0, Math.min(1, ageMs / maxDurationMs));
  const tSec = ageMs / 1000;
  // Fast initial explosion burst outward with smooth space drag over 2.0 seconds
  const burstProgress = 1 - Math.pow(1 - tNorm, 2.3);
  // Crisp visibility during the explosion, then smooth fade to 0 at exactly 2.0 seconds (2000ms)
  const pieceAlpha = tNorm < 0.55 ? 1 : Math.max(0, 1 - (tNorm - 0.55) / 0.45);
  const scaleDecay = 1 - tNorm * 0.28;
  const cosBase = Math.cos(baseAngle);
  const sinBase = Math.sin(baseAngle);

  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i];
    // Rotate anatomical start offset and velocity vector by the destroyed unit's orientation
    const startX = p.ox * cosBase - p.oy * sinBase;
    const startY = (p.ox * sinBase + p.oy * cosBase) * TILT_Y;
    const worldVx = p.vx * cosBase - p.vy * sinBase;
    const worldVy = (p.vx * sinBase + p.vy * cosBase) * TILT_Y;

    const curX = startX + worldVx * burstProgress * 1.48;
    const zLift = Math.sin(tNorm * Math.PI) * p.zArc * 1.3;
    const curY = startY + worldVy * burstProgress * 1.48 - zLift;
    const curRot = baseAngle + p.initRot + p.spinRate * tSec;

    // 2.5D Extruded Piece Body (Underside thickness + Hull plate + Scorched glowing fracture edge)
    ctx.save();
    ctx.globalAlpha = pieceAlpha;
    ctx.translate(curX, curY);
    ctx.rotate(curRot);
    ctx.scale(scaleDecay, scaleDecay);

    // 3D Dark underside extrusion (+2.6px Y offset)
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    for (let k = 0; k < p.pts.length; k++) {
      const [px, py] = p.pts[k];
      if (k === 0) ctx.moveTo(px, py + 2.6);
      else ctx.lineTo(px, py + 2.6);
    }
    ctx.closePath();
    ctx.fill();

    // Top structural hull/armor surface in the exact ship or defense weapon colors
    ctx.fillStyle =
      p.tone === 'primary'
        ? primaryColor
        : p.tone === 'secondary'
        ? secondaryColor
        : '#334155';
    ctx.strokeStyle = tNorm < 0.65 ? '#fb923c' : secondaryColor;
    ctx.lineWidth = tNorm < 0.65 ? 1.5 : 1.0;
    ctx.beginPath();
    for (let k = 0; k < p.pts.length; k++) {
      const [px, py] = p.pts[k];
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Incandescent ember spark on the torn edge during the first 1.35s after the explosion (+30% larger)
    if (tNorm < 0.68) {
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#f97316';
      ctx.beginPath();
      ctx.arc(p.pts[0][0] * 0.55, p.pts[0][1] * 0.55, 2.5 * (1 - tNorm), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

/**
 * Renders volumetric 2.5D short traveling weapon projectiles (tailored to each ship/turret weapon)
 * and +30% enhanced multi-shape natural explosions + 2-second structural piece disintegration for ships, defense turrets, and Star Bases.
 */
export function draw25DCombatFX(
  ctx: CanvasRenderingContext2D,
  fx: CombatEventFX,
  nowServer: number
) {
  const ageMs = nowServer - fx.timestamp;
  if (ageMs < 0) return;

  // 1. Cataclysmic Multi-stage Star Base Destruction sequence (+30% larger & extra impactful with reactor core flash, dual shockwaves, 9 sub-blasts & 2s citadel debris)
  if (fx.type === 'base_destruction') {
    const maxDuration = 2000;
    if (ageMs > maxDuration) return;
    const overallProgress = Math.max(0, Math.min(1, ageMs / maxDuration));

    const subBlasts = [
      { dx: 0, dy: -12, delay: 0, dur: 1050, maxR: 185, shape: 'ring', color: '#f97316' },
      { dx: -58, dy: -26, delay: 90, dur: 860, maxR: 102, shape: 'starburst', color: '#ef4444' },
      { dx: 64, dy: -20, delay: 190, dur: 900, maxR: 108, shape: 'cloud', color: '#fbbf24' },
      { dx: -44, dy: 34, delay: 300, dur: 940, maxR: 116, shape: 'starburst', color: '#f97316' },
      { dx: 54, dy: 32, delay: 410, dur: 900, maxR: 98, shape: 'cloud', color: '#38bdf8' },
      { dx: -22, dy: -46, delay: 510, dur: 880, maxR: 112, shape: 'starburst', color: '#fbbf24' },
      { dx: 28, dy: 42, delay: 600, dur: 920, maxR: 105, shape: 'cloud', color: '#ef4444' },
      { dx: 0, dy: -18, delay: 650, dur: 1250, maxR: 225, shape: 'supernova', color: '#ef4444' },
      { dx: 0, dy: -10, delay: 820, dur: 1150, maxR: 195, shape: 'ring', color: '#38bdf8' },
    ];

    ctx.save();
    ctx.translate(fx.toX, fx.toY);

    // Initial blinding citadel reactor overload flash & colossal planetary shockwave
    if (ageMs < 1400) {
      const ringProg = ageMs / 1400;
      const shockR = 45 + ringProg * 290;
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - ringProg) * 0.9);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 5.2 * (1 - ringProg);
      ctx.beginPath();
      ctx.ellipse(0, -10, shockR, shockR * TILT_Y, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.0 * (1 - ringProg);
      ctx.beginPath();
      ctx.ellipse(0, -10, shockR * 0.78, shockR * 0.78 * TILT_Y, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < subBlasts.length; i++) {
      const sb = subBlasts[i];
      const localAge = ageMs - sb.delay;
      if (localAge < 0 || localAge > sb.dur) continue;
      const p = localAge / sb.dur;
      const curR = sb.maxR * (0.18 + p * 0.82);
      const alpha = Math.max(0, 1 - p);

      ctx.save();
      ctx.translate(sb.dx, sb.dy);
      ctx.globalAlpha = alpha;

      if (sb.shape === 'starburst') {
        const spikes = 12;
        ctx.fillStyle = sb.color;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let s = 0; s < spikes * 2; s++) {
          const ang = (s * Math.PI) / spikes + p * 0.75;
          const r = s % 2 === 0 ? curR : curR * 0.38;
          const px = Math.cos(ang) * r;
          const py = Math.sin(ang) * r * TILT_Y;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (sb.shape === 'cloud') {
        for (let lobe = 0; lobe < 6; lobe++) {
          const la = (lobe * Math.PI * 2) / 6 + i;
          const lx = Math.cos(la) * curR * 0.4;
          const ly = Math.sin(la) * curR * 0.34;
          const lr = curR * 0.6;
          const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, lr);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.35, '#fde047');
          g.addColorStop(0.7, sb.color);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const g = ctx.createRadialGradient(0, 0, 5, 0, 0, curR);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.28, '#fef08a');
        g.addColorStop(0.62, sb.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, curR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 4.4 * (1 - p);
        ctx.beginPath();
        ctx.ellipse(0, 0, curR * 1.32, curR * 1.32 * TILT_Y, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }

    // Flying incandescent citadel armor plates & structural hull chunks
    const baseDebrisPieces = getDefenseDestructionPieces();
    drawTumbling25DDebrisPieces(
      ctx,
      baseDebrisPieces,
      ageMs,
      maxDuration,
      0.4,
      '#f97316',
      '#cbd5e1'
    );
    drawTumbling25DDebrisPieces(
      ctx,
      baseDebrisPieces,
      ageMs,
      maxDuration,
      2.5,
      '#38bdf8',
      '#f8fafc'
    );

    ctx.globalAlpha = Math.max(0, 1 - overallProgress);
    for (let d = 0; d < 16; d++) {
      const ang = (d * Math.PI * 2) / 16 + 0.25;
      const dist = overallProgress * (125 + (d % 4) * 52);
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist * TILT_Y - Math.sin(overallProgress * Math.PI) * 34;
      ctx.fillStyle = d % 3 === 0 ? '#fef08a' : d % 2 === 0 ? '#f97316' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(dx, dy, 4.4 * (1 - overallProgress * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  // 2. Base Defense Weapon Destruction: +30% Enhanced Synchronized Explosion + Small Turret Pieces disappearing in 2 seconds (2000ms)
  if (fx.type === 'defense_destruction') {
    const maxDurationMs = 2000;
    if (ageMs > maxDurationMs) return;

    ctx.save();
    ctx.translate(fx.toX, fx.toY);

    // 2a. Turret Explosion Flash, Starburst & Dual Shockwave Rings (0..640ms, +30% larger radius)
    if (ageMs <= 640) {
      const expProg = Math.max(0, Math.min(1, ageMs / 640));
      const maxR = 58; // +30% increase over 44
      const curR = maxR * (0.2 + expProg * 0.8);

      const expGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, curR);
      expGrad.addColorStop(0, '#ffffff');
      expGrad.addColorStop(0.32, '#fde047');
      expGrad.addColorStop(0.68, fx.color || '#f97316');
      expGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - expProg);
      ctx.fillStyle = expGrad;
      ctx.beginPath();
      ctx.arc(0, 0, curR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.2 * (1 - expProg);
      ctx.beginPath();
      ctx.ellipse(0, 0, curR * 1.24, curR * 1.24 * TILT_Y, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = fx.color || '#38bdf8';
      ctx.lineWidth = 2.0 * (1 - expProg);
      ctx.beginPath();
      ctx.ellipse(0, 0, curR * 0.85, curR * 0.85 * TILT_Y, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2b. Small Structural Pieces of the Base Defense Weapon (barrels, ring armor, dome shards) that disappear in 2s (2000ms)
    const defPieces = getDefenseDestructionPieces();
    drawTumbling25DDebrisPieces(
      ctx,
      defPieces,
      ageMs,
      maxDurationMs,
      fx.shooterAngle ?? 0,
      fx.color || '#38bdf8',
      fx.secondaryColor || '#e2e8f0'
    );

    ctx.restore();
    return;
  }

  // 3. Cruiser Nova Blast or Ship Destruction (+30% Explosion + 2-second Ship Hull/Wing/Barrel Pieces scaled by ship build/contextura!)
  if (fx.type === 'nova_blast' || fx.type === 'explosion') {
    const maxDurationMs = fx.type === 'explosion' ? 2000 : 680;
    if (ageMs > maxDurationMs) return;

    ctx.save();
    ctx.translate(fx.toX, fx.toY);

    // 3a. Synchronized Primary & Secondary Explosion Fireball + Dual Shockwave Rings (+30% larger)
    const blastDurationMs = fx.type === 'nova_blast' ? 680 : 740;
    if (ageMs <= blastDurationMs) {
      const progress = Math.max(0, Math.min(1, ageMs / blastDurationMs));
      const shipBuildSize = fx.shooterSize ?? 22;
      const maxR =
        fx.type === 'nova_blast' ? 320 : Math.max(60, shipBuildSize * 2.75); // +30% larger than 46 / 2.1
      const curR = maxR * (0.18 + progress * 0.82);

      const expGrad = ctx.createRadialGradient(0, 0, 2.5, 0, 0, curR);
      expGrad.addColorStop(0, '#ffffff');
      expGrad.addColorStop(0.28, '#fde047');
      expGrad.addColorStop(0.65, fx.color || '#f97316');
      expGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress);
      ctx.fillStyle = expGrad;
      ctx.beginPath();
      ctx.arc(0, 0, curR, 0, Math.PI * 2);
      ctx.fill();

      // Primary expanding plasma shockwave ellipse
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.8 * (1 - progress);
      ctx.beginPath();
      ctx.ellipse(0, 0, curR * 1.25, curR * 1.25 * TILT_Y, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary inner hull-breach shockwave ring
      ctx.strokeStyle = fx.color || '#fb923c';
      ctx.lineWidth = 2.2 * (1 - progress);
      ctx.beginPath();
      ctx.ellipse(0, 0, curR * 0.82, curR * 0.82 * TILT_Y, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary sub-explosions for medium & heavy ships (Cruser, Destructor Nébula, Fragata Esmeralda)
      if (fx.type === 'explosion' && shipBuildSize >= 24 && ageMs > 75) {
        const subProg = Math.min(1, (ageMs - 75) / (blastDurationMs - 75));
        const subR = shipBuildSize * 1.45 * (0.25 + subProg * 0.75);
        ctx.globalAlpha = Math.max(0, (1 - subProg) * 0.9);
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(-shipBuildSize * 0.5, -7, subR, 0, Math.PI * 2);
        ctx.arc(shipBuildSize * 0.48, 8, subR * 0.88, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3b. Structural Pieces of the Destroyed Ship (according to its build/contextura) disappearing in 2 seconds (2000ms)
    if (fx.type === 'explosion') {
      const shipSpec = fx.shipTypeId ? SHIP_CATALOG[fx.shipTypeId] : null;
      const shipBuildSize = fx.shooterSize ?? (shipSpec ? shipSpec.size : 20);
      const primaryCol = shipSpec ? shipSpec.primaryColor : fx.color || '#38bdf8';
      const secondaryCol =
        fx.secondaryColor || (shipSpec ? shipSpec.secondaryColor : '#e2e8f0');
      const pieces = getShipDestructionPieces(fx.shipTypeId, shipBuildSize);

      drawTumbling25DDebrisPieces(
        ctx,
        pieces,
        ageMs,
        maxDurationMs,
        fx.shooterAngle ?? 0,
        primaryCol,
        secondaryCol
      );
    }

    ctx.restore();
    return;
  }

  // 3c. Desaparición lumínica de la Super Nave Titanus ("se desaparece como un rayo de luz que la cubre y se esfuma" / "rayo de luz lumínico de plasma azul y blanco")
  if (fx.type === 'titanus_vanish_ray' || fx.type === 'titanus_super_ray_flash') {
    const maxDur = fx.type === 'titanus_vanish_ray' ? 1850 : 620;
    if (ageMs > maxDur) return;
    const prog = Math.max(0, Math.min(1, ageMs / maxDur));
    const alpha = Math.max(0, 1 - Math.pow(prog, 1.35));
    const maxR = fx.type === 'titanus_vanish_ray' ? TITANUS_VISUAL_RADIUS * 1.35 : 195;
    const curR = maxR * (fx.type === 'titanus_vanish_ray' ? 1 - prog * 0.65 : 0.25 + prog * 0.75);

    ctx.save();
    ctx.translate(fx.toX, fx.toY);
    ctx.globalAlpha = alpha;

    // Pilar / rayo de luz lumínico de plasma azul y blanco que cubre la nave y se esfuma
    if (fx.type === 'titanus_vanish_ray') {
      const beamW = TITANUS_VISUAL_RADIUS * (1.15 - prog * 0.88);
      const beamH = TITANUS_VISUAL_RADIUS * (2.6 + prog * 1.8);
      const pillarGrad = ctx.createLinearGradient(-beamW, 0, beamW, 0);
      pillarGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      pillarGrad.addColorStop(0.25, 'rgba(56, 189, 248, 0.68)');
      pillarGrad.addColorStop(0.5, '#ffffff');
      pillarGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.68)');
      pillarGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = pillarGrad;
      ctx.beginPath();
      ctx.roundRect(-beamW, -beamH * 0.75, beamW * 2, beamH, beamW * 0.5);
      ctx.fill();
    }

    if (fx.type === 'titanus_super_ray_flash') {
      // Llamaradas radiales de plasma ardiendo al disparar el Cañón Grande
      for (let f = 0; f < 12; f++) {
        const fa = (f * Math.PI) / 6 + prog * 0.8;
        const fLen = curR * (f % 2 === 0 ? 1.28 : 0.92);
        ctx.strokeStyle = f % 2 === 0 ? '#ffffff' : '#38bdf8';
        ctx.lineWidth = (f % 2 === 0 ? 4.2 : 2.8) * (1 - prog);
        ctx.beginPath();
        ctx.moveTo(Math.cos(fa) * curR * 0.18, Math.sin(fa) * curR * 0.18);
        ctx.lineTo(Math.cos(fa + 0.12) * fLen, Math.sin(fa + 0.12) * fLen);
        ctx.stroke();
      }
    }

    const radGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, curR);
    radGrad.addColorStop(0, '#ffffff');
    radGrad.addColorStop(0.38, '#e0f2fe');
    radGrad.addColorStop(0.72, '#38bdf8');
    radGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
    ctx.fillStyle = radGrad;
    ctx.beginPath();
    ctx.arc(0, 0, curR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.2 * (1 - prog);
    ctx.beginPath();
    ctx.ellipse(0, 0, curR * 1.15, curR * 1.15 * TILT_Y, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // 3d. Destello luminoso verde-rojo-blanco cuando la nave "Bless 2" termina de repartir y llegan sus navecitas ("se desaparece con un destello")
  if (fx.type === 'bless2_vanish_flash') {
    const maxDur = 1800;
    if (ageMs > maxDur) return;
    const prog = Math.max(0, Math.min(1, ageMs / maxDur));
    const alpha = Math.max(0, 1 - Math.pow(prog, 1.3));
    const maxR = BLESS2_SHIP_VISUAL_RADIUS * 1.55;
    const curR = maxR * (0.22 + prog * 0.95);

    ctx.save();
    ctx.translate(fx.toX, fx.toY);
    ctx.globalAlpha = alpha;

    // Rayos de destello estelar verde esmeralda, rojo carmesí y blanco
    for (let f = 0; f < 16; f++) {
      const fa = (f * Math.PI) / 8 + prog * 0.9;
      const fLen = curR * (f % 2 === 0 ? 1.35 : 0.88);
      ctx.strokeStyle = f % 3 === 0 ? '#ffffff' : f % 2 === 0 ? '#34d399' : '#f87171';
      ctx.lineWidth = (f % 2 === 0 ? 4.5 : 2.8) * (1 - prog);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(fa) * fLen, Math.sin(fa) * fLen);
      ctx.stroke();
    }

    const flashGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, curR);
    flashGrad.addColorStop(0, '#ffffff');
    flashGrad.addColorStop(0.32, '#a7f3d0');
    flashGrad.addColorStop(0.65, '#10b981');
    flashGrad.addColorStop(0.85, '#ef4444');
    flashGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = flashGrad;
    ctx.beginPath();
    ctx.arc(0, 0, curR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.2 * (1 - prog);
    ctx.beginPath();
    ctx.ellipse(0, 0, curR * 1.18, curR * 1.18 * TILT_Y, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // 3e. Destello de desaparición de una Super Arma de la Base ("cuando termina su tiempo se forma un destello en la misma arma y desaparece")
  if (fx.type === 'super_weapon_vanish_flash') {
    const maxDur = SUPER_WEAPON_VANISH_FLASH_MS + 350;
    if (ageMs > maxDur) return;
    const prog = Math.max(0, Math.min(1, ageMs / maxDur));
    const alpha = Math.max(0, 1 - Math.pow(prog, 1.25));
    const maxR = SUPER_WEAPON_VISUAL_SIZE * 1.45;
    const curR = maxR * (0.25 + prog * 0.95);

    ctx.save();
    ctx.translate(fx.toX, fx.toY);
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';

    for (let f = 0; f < 14; f++) {
      const fa = (f * Math.PI) / 7 + prog * 1.1;
      const fLen = curR * (f % 2 === 0 ? 1.4 : 0.85);
      ctx.strokeStyle = f % 2 === 0 ? '#ffffff' : fx.color || '#38bdf8';
      ctx.lineWidth = (f % 2 === 0 ? 4.2 : 2.6) * (1 - prog);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(fa) * fLen, Math.sin(fa) * fLen);
      ctx.stroke();
    }

    const flashGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, curR);
    flashGrad.addColorStop(0, '#ffffff');
    flashGrad.addColorStop(0.35, '#e0f2fe');
    flashGrad.addColorStop(0.7, fx.color || '#38bdf8');
    flashGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = flashGrad;
    ctx.beginPath();
    ctx.arc(0, 0, curR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.6 * (1 - prog);
    ctx.beginPath();
    ctx.ellipse(0, 0, curR * 1.12, curR * 1.12 * TILT_Y, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // 3f. Onda Criogénica de la Torre de Congelación ("Dispara ondas criogénicas cada 10 segundos que congelan temporalmente a las naves enemigas")
  if (fx.type === 'super_freezing_wave') {
    const maxDur = 850;
    if (ageMs > maxDur) return;
    const prog = Math.max(0, Math.min(1, ageMs / maxDur));
    const alpha = Math.max(0, 1 - Math.pow(prog, 1.3));
    const curX = fx.fromX + (fx.toX - fx.fromX) * Math.min(1, prog * 1.35);
    const curY = fx.fromY + (fx.toY - fx.fromY) * Math.min(1, prog * 1.35);
    const waveAng = Math.atan2(fx.toY - fx.fromY, fx.toX - fx.fromX);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';

    // Anillo expansivo criogénico desde la Torre (más robusto)
    const ringR = 28 + prog * 124;
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 4.0 * WEAPON_SHOT_ROBUSTNESS_MULTIPLIER * (1 - prog);
    ctx.beginPath();
    ctx.ellipse(fx.fromX, fx.fromY, ringR, ringR * TILT_Y, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Haz/pulso de escarcha criogénica más robusto hacia la nave alcanzada
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.lineWidth = 6.8 * WEAPON_SHOT_ROBUSTNESS_MULTIPLIER * (1 - prog * 0.5);
    ctx.beginPath();
    ctx.moveTo(fx.fromX, fx.fromY);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6 * WEAPON_SHOT_ROBUSTNESS_MULTIPLIER * (1 - prog * 0.5);
    ctx.beginPath();
    ctx.moveTo(fx.fromX, fx.fromY);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    // Arco de onda frontal helada
    ctx.save();
    ctx.translate(curX, curY);
    ctx.rotate(waveAng);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.2 * WEAPON_SHOT_ROBUSTNESS_MULTIPLIER;
    ctx.beginPath();
    ctx.arc(0, 0, 20 + prog * 18, -Math.PI * 0.44, Math.PI * 0.44);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
    return;
  }

  // 3g. Impacto del Destructor Lazer continuo sobre las naves enemigas (más robusto)
  if (fx.type === 'super_laser_beam') {
    const maxDur = 450;
    if (ageMs > maxDur) return;
    const prog = Math.max(0, Math.min(1, ageMs / maxDur));
    const alpha = Math.max(0, 1 - prog);
    ctx.save();
    ctx.translate(fx.toX, fx.toY);
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';
    const r = (20 + prog * 26) * WEAPON_SHOT_ROBUSTNESS_MULTIPLIER;
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, '#fda4af');
    g.addColorStop(0.75, '#f43f5e');
    g.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // 3h. Pulso esmeralda de liberación del enjambre de 7 nanobots de la Torre de Nanorreparación
  if (fx.type === 'super_nano_repair_deploy') {
    const maxDur = 750;
    if (ageMs > maxDur) return;
    const prog = Math.max(0, Math.min(1, ageMs / maxDur));
    const alpha = Math.max(0, 1 - Math.pow(prog, 1.25));
    ctx.save();
    ctx.translate(fx.fromX, fx.fromY);
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';
    const r = (24 + prog * 96) * WEAPON_SHOT_ROBUSTNESS_MULTIPLIER;
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3.6 * WEAPON_SHOT_ROBUSTNESS_MULTIPLIER * (1 - prog);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * TILT_Y, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // 4. Short Traveling Projectiles + Synchronized High-Impact Visual Effect at Exact Moment of Impact!
  const flightDurationMs = WEAPON_SHOT_FLIGHT_DURATION_MS;
  const impactDurationMs = WEAPON_SHOT_IMPACT_DURATION_MS;
  const totalShotFxDurationMs = flightDurationMs + impactDurationMs;
  if (ageMs > totalShotFxDurationMs) return;

  const startX = fx.fromX;
  const startY = fx.fromY;
  const endX = fx.toX;
  const endY = fx.toY;
  const dx = endX - startX;
  const dy = endY - startY;
  const ang = Math.atan2(dy, dx);

  ctx.save();

  // PHASE A (0 <= ageMs < flightDurationMs): Projectile is in flight toward target.
  // NO impact effect is shown before the projectile reaches (endX, endY).
  if (ageMs < flightDurationMs) {
    const progress = Math.max(0, Math.min(1, ageMs / flightDurationMs));
    const curX = startX + dx * progress;
    const curY = startY + dy * progress;

    // Brief muzzle flash directly at the firing weapon barrel(s) when shot leaves
    if (progress < 0.28) {
      const muzzleAlpha = (0.28 - progress) / 0.28;
      ctx.save();
      ctx.translate(startX, startY);
      ctx.rotate(ang);
      ctx.globalAlpha = muzzleAlpha;

      const isTitanusShot =
        fx.type === 'titanus_green_plasma' ||
        fx.type === 'titanus_solar_plasma' ||
        fx.type === 'titanus_mini_laser';
      const muzzleRadius =
        fx.type === 'titanus_green_plasma'
          ? 16
          : fx.type === 'titanus_solar_plasma'
          ? 12
          : isTitanusShot
          ? 9.5
          : 7.5;

      const muzzleOffsets: Array<[number, number]> =
        fx.type === 'cruiser_salvo'
          ? [
              [0, 0],
              [-8, -10],
              [-8, 10],
            ]
          : fx.type === 'laser' || fx.type === 'emerald_beam' || fx.type === 'titanus_solar_plasma'
          ? [
              [0, -5],
              [0, 5],
            ]
          : [[0, 0]];

      for (const [mx, my] of muzzleOffsets) {
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.arc(mx, my, muzzleRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mx + 2, my, muzzleRadius * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw the short traveling weapon projectile at (curX, curY) oriented along `ang`
    ctx.save();
    ctx.translate(curX, curY);
    ctx.rotate(ang);

    if (fx.type === 'titanus_green_plasma') {
      // Super Nave Titanus: 4 cañones robustos que lanzan bolas de plasma verdoso pesadas y de alta calidad (Poder 200)
      // Con sistema de partículas ionizadas en vuelo ("Mejora el sistema de partículas para los disparos de Titanus")
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawShortEnergyBolt(ctx, -10, 0, 44, 9.6, '#16a34a', '#bbf7d0');
      drawShortEnergyBolt(ctx, -4, -5, 30, 4.6, '#22c55e', '#f0fdf4');
      drawShortEnergyBolt(ctx, -4, 5, 30, 4.6, '#22c55e', '#f0fdf4');

      // Estela de partículas de plasma verdoso desprendiéndose en vuelo
      for (let p = 0; p < 10; p++) {
        const pSeed = (progress * 3.5 + p * 0.21) % 1;
        const px = -8 - pSeed * 56;
        const py = Math.sin(p * 2.4 + progress * 14) * (4 + pSeed * 14);
        const pr = Math.max(1.6, (1 - pSeed) * 6.4);
        ctx.fillStyle = p % 2 === 0 ? '#bbf7d0' : '#4ade80';
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      const orbGrad = ctx.createRadialGradient(4, 0, 2, 0, 0, 26);
      orbGrad.addColorStop(0, '#ffffff');
      orbGrad.addColorStop(0.28, '#dcfce7');
      orbGrad.addColorStop(0.58, '#4ade80');
      orbGrad.addColorStop(0.85, '#16a34a');
      orbGrad.addColorStop(1, 'rgba(22, 163, 74, 0)');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(2, 0, 26, 0, Math.PI * 2);
      ctx.fill();

      // Anillo de compresión de plasma verdoso y núcleo blanco-esmeralda
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(4, 0, 10.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Arcos bio-energéticos y motas orbitales alrededor de la bola de plasma verdoso
      ctx.strokeStyle = '#bbf7d0';
      ctx.lineWidth = 1.9;
      for (let a = 0; a < 4; a++) {
        const ka = (a * Math.PI) / 2 + progress * 9;
        ctx.beginPath();
        ctx.arc(2, 0, 15.5, ka, ka + 0.9);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(2 + Math.cos(ka) * 17.5, Math.sin(ka) * 17.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (fx.type === 'titanus_solar_plasma') {
      // Super Nave Titanus: 6 lanzadores de plasma solar robustos (Poder 50) con sistema de partículas solares
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawShortEnergyBolt(ctx, 8, -5.5, 36, 5.6, '#f59e0b', '#ffffff');
      drawShortEnergyBolt(ctx, -2, 5.5, 36, 5.6, '#ea580c', '#fef08a');
      drawShortEnergyBolt(ctx, 4, 0, 30, 4.2, '#fbbf24', '#ffffff');

      // Partículas ígneas solares desprendiéndose en la estela
      for (let p = 0; p < 8; p++) {
        const pSeed = (progress * 4.0 + p * 0.25) % 1;
        const px = -6 - pSeed * 44;
        const py = Math.cos(p * 2.9 + progress * 16) * (3 + pSeed * 11);
        const pr = Math.max(1.4, (1 - pSeed) * 4.8);
        ctx.fillStyle = p % 2 === 0 ? '#fef08a' : '#fb923c';
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      const solarHeadGrad = ctx.createRadialGradient(8, 0, 1.5, 6, 0, 16.5);
      solarHeadGrad.addColorStop(0, '#ffffff');
      solarHeadGrad.addColorStop(0.45, '#fef08a');
      solarHeadGrad.addColorStop(0.8, '#f59e0b');
      solarHeadGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = solarHeadGrad;
      ctx.beginPath();
      ctx.arc(6, 0, 16.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (fx.type === 'titanus_mini_laser') {
      // Super Nave Titanus: 10 disparadores láser cortos de alta densidad (Poder 12) con chispas fotónicas
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawShortEnergyBolt(ctx, 6, -4, 23, 3.5, '#0284c7', '#ffffff');
      drawShortEnergyBolt(ctx, -2, 4, 23, 3.5, '#38bdf8', '#e0f2fe');
      for (let p = 0; p < 5; p++) {
        const pSeed = (progress * 4.2 + p * 0.31) % 1;
        const px = -4 - pSeed * 28;
        const py = (p % 2 === 0 ? -4 : 4) + Math.sin(p * 3 + progress * 12) * 3.2;
        ctx.fillStyle = p % 2 === 0 ? '#ffffff' : '#7dd3fc';
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.2, (1 - pSeed) * 3.1), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(7, -4, 3.0, 0, Math.PI * 2);
      ctx.arc(-1, 4, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (fx.type === 'pirate_plasma_ball') {
      // Dos cañones lanza plasma en forma de bolas azules con plasma (Poder 55)
      for (const offsetY of [-7, 7]) {
        const orbGrad = ctx.createRadialGradient(2, offsetY, 1, 0, offsetY, 11.5);
        orbGrad.addColorStop(0, '#ffffff');
        orbGrad.addColorStop(0.35, '#bae6fd');
        orbGrad.addColorStop(0.7, '#38bdf8');
        orbGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(0, offsetY, 11.5, 0, Math.PI * 2);
        ctx.fill();

        // Estela de plasma azul
        drawShortEnergyBolt(ctx, -4, offsetY, 18, 3.8, '#0284c7', '#e0f2fe');

        // Núcleo esférico azul brillante con halo de plasma
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(2, offsetY, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    } else if (fx.type === 'pirate_short_laser') {
      // Pequeños disparadores láser cortos (Poder 18)
      drawShortEnergyBolt(ctx, 5, -4, 15, 2.3, '#38bdf8', '#ffffff');
      drawShortEnergyBolt(ctx, -3, 4, 15, 2.3, '#0ea5e9', '#e0f2fe');
    } else if (fx.type === 'cruiser_salvo') {
      drawShortEnergyBolt(ctx, 6, 0, 30, 4.8, '#ef4444', '#fef08a');
      drawShortEnergyBolt(ctx, -6, -10, 24, 3.6, '#f97316', '#ffffff');
      drawShortEnergyBolt(ctx, -6, 10, 24, 3.6, '#f97316', '#ffffff');
    } else if (fx.type === 'solar_lance') {
      drawShortEnergyBolt(ctx, 4, 0, 26, 4.2, '#f59e0b', '#fef08a');
      drawShortEnergyBolt(ctx, -5, -6, 14, 2.2, '#fb923c', '#ffffff');
      drawShortEnergyBolt(ctx, -5, 6, 14, 2.2, '#fb923c', '#ffffff');
    } else if (fx.type === 'emerald_beam') {
      drawShortEnergyBolt(ctx, 5, -5, 22, 3.6, '#10b981', '#ecfdf5');
      drawShortEnergyBolt(ctx, -5, 5, 22, 3.6, '#34d399', '#ecfdf5');
    } else if (fx.type === 'torpedo') {
      drawShortEnergyBolt(ctx, 4, 0, 25, 4.4, '#a855f7', '#fae8ff');
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      ctx.arc(4, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.type === 'base_missile') {
      drawShortEnergyBolt(ctx, -9, 0, 14, 3.2, '#f97316', '#fde047');
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(3, -3.2);
      ctx.lineTo(-9, -3.2);
      ctx.lineTo(-9, 3.2);
      ctx.lineTo(3, 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(3, -3);
      ctx.lineTo(3, 3);
      ctx.closePath();
      ctx.fill();
    } else if (fx.type === 'super_orbital_missile') {
      // Misil inteligente pesado y más robusto del Lanzamisiles Orbital (Poder 180 Nv.1)
      const mRob = WEAPON_SHOT_ROBUSTNESS_MULTIPLIER;
      drawShortEnergyBolt(ctx, -13, 0, 30, 6.2, '#f97316', '#fef08a');
      drawShortEnergyBolt(ctx, -9, -4.8, 19, 3.3, '#ef4444', '#ffffff');
      drawShortEnergyBolt(ctx, -9, 4.8, 19, 3.3, '#ef4444', '#ffffff');

      // Cuerpo blindado 2.5D más robusto del misil inteligente con aletas estabilizadoras reforzadas
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(16.5 * mRob, 0);
      ctx.lineTo(6.5 * mRob, -5.2 * mRob);
      ctx.lineTo(-11.5 * mRob, -5.2 * mRob);
      ctx.lineTo(-15 * mRob, -8.5 * mRob);
      ctx.lineTo(-15 * mRob, 8.5 * mRob);
      ctx.lineTo(-11.5 * mRob, 5.2 * mRob);
      ctx.lineTo(6.5 * mRob, 5.2 * mRob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Anillo blindado central
      ctx.fillStyle = '#334155';
      ctx.fillRect(-5 * mRob, -4.8 * mRob, 6 * mRob, 9.6 * mRob);

      // Ojiva inteligente guiada incandescente
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(17.5 * mRob, 0);
      ctx.lineTo(6.5 * mRob, -4.8 * mRob);
      ctx.lineTo(6.5 * mRob, 4.8 * mRob);
      ctx.closePath();
      ctx.fill();
    } else if (fx.type === 'kinetic_shot') {
      drawShortEnergyBolt(ctx, 7, -2.5, 13, 2.2, '#fbbf24', '#ffffff');
      drawShortEnergyBolt(ctx, 0, 2.5, 13, 2.2, '#fbbf24', '#ffffff');
      drawShortEnergyBolt(ctx, -8, -1.5, 12, 2.0, '#fbbf24', '#ffffff');
    } else if (fx.type === 'plasma_bolt') {
      drawShortEnergyBolt(ctx, 4, 0, 20, 4.5, '#a855f7', '#f3e8ff');
    } else if (fx.type === 'ion_bolt') {
      drawShortEnergyBolt(ctx, 5, 0, 22, 3.8, '#10b981', '#a7f3d0');
    } else {
      drawShortEnergyBolt(ctx, 4, -5.5, 20, 3.0, '#38bdf8', '#ffffff');
      drawShortEnergyBolt(ctx, 4, 5.5, 20, 3.0, '#38bdf8', '#ffffff');
    }

    ctx.restore();
    ctx.restore();
    return;
  }

  // PHASE B (ageMs >= flightDurationMs): Projectile has impacted (endX, endY)!
  // Render enhanced multi-layered 2.5D weapon impact effect at the EXACT moment of impact.
  const impactAgeMs = ageMs - flightDurationMs;
  const impactProg = Math.max(0, Math.min(1, impactAgeMs / impactDurationMs));
  const impactAlpha = Math.max(0, 1 - Math.pow(impactProg, 1.35));

  const isTitanusShotImpact =
    fx.type === 'titanus_green_plasma' ||
    fx.type === 'titanus_solar_plasma' ||
    fx.type === 'titanus_mini_laser';
  const isHeavyImpact =
    fx.type === 'titanus_green_plasma' ||
    fx.type === 'cruiser_salvo' ||
    fx.type === 'pirate_plasma_ball' ||
    fx.type === 'torpedo' ||
    fx.type === 'base_missile' ||
    fx.type === 'plasma_bolt';
  const maxImpactRad =
    fx.type === 'titanus_green_plasma'
      ? 54
      : fx.type === 'cruiser_salvo'
      ? 36
      : fx.type === 'pirate_plasma_ball'
      ? 32
      : isHeavyImpact
      ? 28
      : fx.type === 'titanus_solar_plasma' || fx.type === 'solar_lance' || fx.type === 'emerald_beam' || fx.type === 'ion_bolt'
      ? 28
      : 20;

  ctx.save();
  ctx.translate(endX, endY);
  ctx.globalAlpha = impactAlpha;
  if (isTitanusShotImpact) {
    ctx.globalCompositeOperation = 'lighter';
  }

  // 1. Expanding 2.5D Tilted Plasma Shockwave Ring at impact point
  const ringRad = maxImpactRad * (0.28 + impactProg * 1.05);
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = Math.max(1.0, (isHeavyImpact ? 3.2 : 2.3) * (1 - impactProg));
  ctx.beginPath();
  ctx.ellipse(0, 0, ringRad, ringRad * TILT_Y, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Secondary inner energy ripple ring
  ctx.strokeStyle = fx.color || '#38bdf8';
  ctx.lineWidth = Math.max(0.8, 1.8 * (1 - impactProg));
  ctx.beginPath();
  ctx.ellipse(0, 0, ringRad * 0.68, ringRad * 0.68 * TILT_Y, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 2. Incandescent Core Flash + Volumetric Radial Glow
  const flashCurve = impactProg < 0.28 ? impactProg / 0.28 : 1 - (impactProg - 0.28) / 0.72;
  const coreRad = Math.max(3, maxImpactRad * (0.35 + flashCurve * 0.65));
  const impGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, coreRad);
  impGrad.addColorStop(0, '#ffffff');
  impGrad.addColorStop(0.32, '#fef08a');
  impGrad.addColorStop(0.68, fx.color || '#38bdf8');
  impGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = impGrad;
  ctx.beginPath();
  ctx.arc(0, 0, coreRad, 0, Math.PI * 2);
  ctx.fill();

  // 3. Directional Armor/Shield Deflection Arc & Ricochet Energy Sparks (oriented along incoming shot angle)
  ctx.save();
  ctx.rotate(ang);

  // Bright armor/shield contact flare crescent facing back toward incoming vector
  const arcRad = maxImpactRad * (0.32 + impactProg * 0.55);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.0, 2.6 * (1 - impactProg));
  ctx.beginPath();
  ctx.arc(0, 0, arcRad, Math.PI * 0.58, Math.PI * 1.42);
  ctx.stroke();

  // Starburst plasma spikes & high-velocity impact splinters
  const spikeCount = isTitanusShotImpact ? 14 : isHeavyImpact ? 10 : 8;
  for (let s = 0; s < spikeCount; s++) {
    const spikeAng = (s * Math.PI * 2) / spikeCount + 0.35;
    const innerDist = maxImpactRad * 0.16 * impactProg;
    const outerDist =
      maxImpactRad * (s % 2 === 0 ? 1.24 : 0.82) * (0.25 + impactProg * 0.85);
    ctx.strokeStyle = s % 2 === 0 ? '#ffffff' : fx.color || '#fde047';
    ctx.lineWidth = Math.max(0.8, (s % 2 === 0 ? 2.2 : 1.5) * (1 - impactProg));
    ctx.beginPath();
    ctx.moveTo(Math.cos(spikeAng) * innerDist, Math.sin(spikeAng) * innerDist);
    ctx.lineTo(Math.cos(spikeAng) * outerDist, Math.sin(spikeAng) * outerDist);
    ctx.stroke();

    // Hot spark droplet at tip of primary spikes
    if (s % 2 === 0 || isTitanusShotImpact) {
      ctx.fillStyle = s % 2 === 0 ? '#ffffff' : fx.color || '#fef08a';
      ctx.beginPath();
      ctx.arc(
        Math.cos(spikeAng) * outerDist,
        Math.sin(spikeAng) * outerDist,
        Math.max(1.0, (isTitanusShotImpact ? 3.2 : 2.2) * (1 - impactProg)),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

/**
 * Renderiza disparos e impactos perceptibles y claramente visibles a CUALQUIER distancia (zoom),
 * escalando grosor, longitud de estela, destello de impacto y opacidad proporcionalmente a la distancia.
 * Diseñado con primitivas ligeras de alto rendimiento para mostrar cientos de disparos simultáneos
 * incluso en vista de mapa completo sin caídas de FPS.
 */
export function drawDistanceScaledCombatFX(
  ctx: CanvasRenderingContext2D,
  fx: CombatEventFX,
  nowServer: number,
  renderZoom: number,
  opacityScale = 1
) {
  const ageMs = nowServer - fx.timestamp;
  if (ageMs < 0) return;

  const m = computeDistanceScaledShotVisualMetrics(renderZoom, fx.type);
  const baseColor = fx.color || '#38bdf8';
  const effectiveAlpha = Math.max(0, Math.min(1, m.alpha * opacityScale));
  if (effectiveAlpha <= 0.01) return;

  // 1. Explosiones / Destrucciones / Destellos de desaparición visibles a cualquier distancia
  if (
    fx.type === 'base_destruction' ||
    fx.type === 'defense_destruction' ||
    fx.type === 'explosion' ||
    fx.type === 'nova_blast' ||
    fx.type === 'titanus_vanish_ray' ||
    fx.type === 'titanus_super_ray_flash' ||
    fx.type === 'bless2_vanish_flash' ||
    fx.type === 'super_weapon_vanish_flash'
  ) {
    const maxDur =
      fx.type === 'base_destruction' || fx.type === 'defense_destruction' || fx.type === 'explosion'
        ? 1450
        : fx.type === 'titanus_vanish_ray' || fx.type === 'bless2_vanish_flash'
        ? 1500
        : 760;
    if (ageMs > maxDur) return;
    const prog = Math.max(0, Math.min(1, ageMs / maxDur));
    const fade = Math.max(0, 1 - Math.pow(prog, 1.25));
    const blastRadius = m.worldImpactRadius * (fx.type === 'base_destruction' ? 2.1 : 1.35) * (0.35 + prog * 1.15);

    ctx.save();
    ctx.globalAlpha = fade * effectiveAlpha;
    ctx.globalCompositeOperation = 'lighter';

    // Halo expansivo de explosión
    ctx.strokeStyle = fx.type === 'base_destruction' ? '#fde047' : baseColor;
    ctx.lineWidth = Math.max(m.worldLineWidth * 0.75, m.worldLineWidth * 1.35 * (1 - prog * 0.5));
    ctx.beginPath();
    ctx.arc(fx.toX, fx.toY, blastRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Núcleo incandescente
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(fx.toX, fx.toY, Math.max(m.worldHeadRadius * 0.65, blastRadius * 0.36 * (1 - prog * 0.6)), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // 2. Super armas de haz / onda (Torre de Congelación, Destructor Láser, Nanorreparación)
  if (
    fx.type === 'super_freezing_wave' ||
    fx.type === 'super_laser_beam' ||
    fx.type === 'super_nano_repair_deploy'
  ) {
    const maxDur = fx.type === 'super_laser_beam' ? 450 : 820;
    if (ageMs > maxDur) return;
    const prog = Math.max(0, Math.min(1, ageMs / maxDur));
    const fade = Math.max(0, 1 - prog);

    ctx.save();
    ctx.globalAlpha = fade * effectiveAlpha;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    if (fx.type === 'super_nano_repair_deploy') {
      const r = m.worldImpactRadius * (0.6 + prog * 1.4);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = m.worldLineWidth * 1.2;
      ctx.beginPath();
      ctx.arc(fx.fromX, fx.fromY, r, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const beamColor = fx.type === 'super_freezing_wave' ? '#7dd3fc' : '#f43f5e';
      ctx.strokeStyle = beamColor;
      ctx.lineWidth = m.worldLineWidth * 1.9;
      ctx.beginPath();
      ctx.moveTo(fx.fromX, fx.fromY);
      ctx.lineTo(fx.toX, fx.toY);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = m.worldLineWidth * 0.7;
      ctx.beginPath();
      ctx.moveTo(fx.fromX, fx.fromY);
      ctx.lineTo(fx.toX, fx.toY);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(fx.toX, fx.toY, m.worldHeadRadius * 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  // 3. Disparos de armas (naves, piratas, defensas, Titanus, misiles orbitales): Vuelo + Impacto
  const flightDurationMs = WEAPON_SHOT_FLIGHT_DURATION_MS;
  const impactDurationMs = WEAPON_SHOT_IMPACT_DURATION_MS;
  const totalShotFxDurationMs = flightDurationMs + impactDurationMs;
  if (ageMs > totalShotFxDurationMs) return;

  const dx = fx.toX - fx.fromX;
  const dy = fx.toY - fx.fromY;
  const dist = Math.hypot(dx, dy);
  const ux = dist > 0.001 ? dx / dist : 1;
  const uy = dist > 0.001 ? dy / dist : 0;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';

  if (ageMs < flightDurationMs) {
    const progress = Math.max(0, Math.min(1, ageMs / flightDurationMs));
    const curX = fx.fromX + dx * progress;
    const curY = fx.fromY + dy * progress;

    // Estela proporcional a la distancia: clara y nítida desde lejos, más detallada al acercar
    const desiredTracerLen = m.worldTracerLen;
    const tailLen =
      dist > 0.001
        ? Math.max(desiredTracerLen * 0.65, Math.min(desiredTracerLen, dist * 0.85))
        : desiredTracerLen * 0.65;
    const tailX = curX - ux * tailLen;
    const tailY = curY - uy * tailLen;

    // Forma auténtica del proyectil vista desde arriba (según el tipo de arma/nave), escalada hasta cierta distancia
    const ang = Math.atan2(uy, ux);
    const px = -uy;
    const py = ux;
    // Escala de forma para que el proyectil real se perciba claramente desde arriba (ej. 0.05x .. 0.30x) sin exagerar en vista de universo completo
    const shapeZoom = Math.max(0.055, renderZoom);
    const shapeUnit = Math.min(24, Math.max(1.8, 1.35 / shapeZoom));

    // Capa 1: Halo de plasma exterior del color del arma
    ctx.globalAlpha = effectiveAlpha * 0.42;
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = m.worldLineWidth * 2.15;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    // Capa 2: Cuerpo principal energético del disparo
    ctx.globalAlpha = effectiveAlpha * 0.92;
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = m.worldLineWidth;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    // Capa 3: Núcleo central blanco incandescente
    ctx.globalAlpha = effectiveAlpha;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = m.worldLineWidth * 0.46;
    ctx.beginPath();
    ctx.moveTo(curX - ux * tailLen * 0.55, curY - uy * tailLen * 0.55);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    // Capa 4: Forma real y característica de cada disparo vista desde arriba (hasta distancia perceptible >= 0.03x)
    if (renderZoom >= 0.03) {
      if (fx.type === 'cruiser_salvo') {
        // Salva triple del Crucero (proyectil central + 2 proyectiles laterales escalonados)
        const latOff = shapeUnit * 3.2;
        const backOff = shapeUnit * 2.8;
        const boltLen = shapeUnit * 7.5;
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = Math.max(1.2, m.worldLineWidth * 0.82);
        for (const side of [-1, 1]) {
          const sx = curX - ux * backOff + px * latOff * side;
          const sy = curY - uy * backOff + py * latOff * side;
          ctx.beginPath();
          ctx.moveTo(sx - ux * boltLen, sy - uy * boltLen);
          ctx.lineTo(sx, sy);
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(sx, sy, m.worldHeadRadius * 0.78, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(curX, curY, m.worldHeadRadius * 1.15, 0, Math.PI * 2);
        ctx.fill();
      } else if (
        fx.type === 'laser' ||
        fx.type === 'emerald_beam' ||
        fx.type === 'pirate_short_laser' ||
        fx.type === 'titanus_mini_laser'
      ) {
        // Doble haz láser paralelo característico de interceptores, fragatas esmeralda y láseres cortos
        const dualOff = shapeUnit * 2.15;
        const dualLen = Math.min(tailLen * 0.85, shapeUnit * 8.2);
        ctx.strokeStyle = baseColor;
        ctx.lineWidth = Math.max(1.1, m.worldLineWidth * 0.78);
        for (const side of [-1, 1]) {
          const bx = curX + px * dualOff * side;
          const by = curY + py * dualOff * side;
          ctx.beginPath();
          ctx.moveTo(bx - ux * dualLen, by - uy * dualLen);
          ctx.lineTo(bx, by);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(bx, by, m.worldHeadRadius * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (
        fx.type === 'base_missile' ||
        fx.type === 'super_orbital_missile'
      ) {
        // Silueta real de misil con ojiva puntiaguda, cuerpo blindado, aletas y llama propulsora trasera
        const mScale =
          (fx.type === 'super_orbital_missile' ? 1.45 : 1.1) * shapeUnit;
        ctx.save();
        ctx.translate(curX, curY);
        ctx.rotate(ang);
        // Llama trasera del propulsor
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(-2.2 * mScale, 0);
        ctx.lineTo(-5.8 * mScale, -1.4 * mScale);
        ctx.lineTo(-4.4 * mScale, 0);
        ctx.lineTo(-5.8 * mScale, 1.4 * mScale);
        ctx.closePath();
        ctx.fill();
        // Cuerpo y aletas del misil
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(3.4 * mScale, 0);
        ctx.lineTo(1.1 * mScale, -1.35 * mScale);
        ctx.lineTo(-2.4 * mScale, -1.35 * mScale);
        ctx.lineTo(-3.2 * mScale, -2.3 * mScale);
        ctx.lineTo(-3.2 * mScale, 2.3 * mScale);
        ctx.lineTo(-2.4 * mScale, 1.35 * mScale);
        ctx.lineTo(1.1 * mScale, 1.35 * mScale);
        ctx.closePath();
        ctx.fill();
        // Ojiva guiada
        ctx.fillStyle = fx.type === 'super_orbital_missile' ? '#f97316' : '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(3.6 * mScale, 0);
        ctx.lineTo(1.1 * mScale, -1.25 * mScale);
        ctx.lineTo(1.1 * mScale, 1.25 * mScale);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (fx.type === 'kinetic_shot') {
        // Ráfaga cinética escalonada de 3 proyectiles
        const kStep = shapeUnit * 2.5;
        ctx.fillStyle = '#fef08a';
        for (let k = 0; k < 3; k++) {
          const kx = curX - ux * k * kStep + px * (k === 1 ? shapeUnit * 1.1 : -shapeUnit * 0.8);
          const ky = curY - uy * k * kStep + py * (k === 1 ? shapeUnit * 1.1 : -shapeUnit * 0.8);
          ctx.beginPath();
          ctx.arc(kx, ky, m.worldHeadRadius * (0.85 - k * 0.12), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (
        fx.type === 'pirate_plasma_ball' ||
        fx.type === 'titanus_green_plasma' ||
        fx.type === 'torpedo' ||
        fx.type === 'plasma_bolt'
      ) {
        // Esfera de plasma / torpedo con anillo energético exterior y núcleo incandescente
        const orbR =
          m.worldHeadRadius *
          (fx.type === 'titanus_green_plasma'
            ? 1.75
            : fx.type === 'pirate_plasma_ball'
            ? 1.45
            : 1.35);
        ctx.fillStyle = baseColor;
        ctx.globalAlpha = effectiveAlpha * 0.65;
        ctx.beginPath();
        ctx.arc(curX, curY, orbR * 1.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = effectiveAlpha;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, m.worldLineWidth * 0.45);
        ctx.beginPath();
        ctx.arc(curX, curY, orbR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(curX, curY, orbR * 0.58, 0, Math.PI * 2);
        ctx.fill();
      } else if (fx.type === 'solar_lance' || fx.type === 'titanus_solar_plasma') {
        // Lanza solar en punta de diamante con escoltas laterales
        const lanceScale = shapeUnit * 1.25;
        ctx.save();
        ctx.translate(curX, curY);
        ctx.rotate(ang);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(3.2 * lanceScale, 0);
        ctx.lineTo(0, -1.45 * lanceScale);
        ctx.lineTo(-3.4 * lanceScale, 0);
        ctx.lineTo(0, 1.45 * lanceScale);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        // Punta luminosa del proyectil estándar
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(curX, curY, m.worldHeadRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // A distancias extremas (< 0.03x), mantener punta luminosa ligera
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(curX, curY, m.worldHeadRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Breve destello en la boca del arma al disparar
    if (progress < 0.28) {
      const muzzleFade = (0.28 - progress) / 0.28;
      ctx.globalAlpha = effectiveAlpha * muzzleFade * 0.85;
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.arc(fx.fromX, fx.fromY, m.worldHeadRadius * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Fase de impacto en destino (destello + anillo de impacto proporcional a la distancia)
    const impactAgeMs = ageMs - flightDurationMs;
    const impactProg = Math.max(0, Math.min(1, impactAgeMs / impactDurationMs));
    const impactFade = Math.max(0, 1 - Math.pow(impactProg, 1.3));
    const ringR = m.worldImpactRadius * (0.35 + impactProg * 0.95);

    ctx.globalAlpha = effectiveAlpha * impactFade * 0.85;
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = Math.max(m.worldLineWidth * 0.5, m.worldLineWidth * (1 - impactProg * 0.45));
    ctx.beginPath();
    ctx.arc(fx.toX, fx.toY, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = effectiveAlpha * impactFade;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(fx.toX, fx.toY, m.worldHeadRadius * (1.25 - impactProg * 0.55), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Dibuja la estructura 2.5D de una Super Arma de la Base centrada en (0, 0) con diámetro total `diameter` (por defecto 100),
 * con un +20% más de altura (`SUPER_WEAPON_HEIGHT_MULTIPLIER = 1.20`) y mayor robustez estructural (`SUPER_WEAPON_ROBUSTNESS_MULTIPLIER = 1.15`).
 * Reutilizable tanto en el mapa galáctico (tamaño 100 adherida a la base) como en las vistas previas y botones circulares junto al Menú.
 */
export function draw25DSuperWeaponStructure(
  ctx: CanvasRenderingContext2D,
  typeId: SuperWeaponId,
  level: number,
  diameter: number,
  aimAngleRad: number,
  nowMs: number,
  isFiringLaser = false
) {
  const r = diameter * 0.5; // Para tamaño 100 -> radio 50
  const hMul = SUPER_WEAPON_HEIGHT_MULTIPLIER; // +20% más de altura (1.20)
  const robMul = SUPER_WEAPON_ROBUSTNESS_MULTIPLIER; // +15% más de robustez estructural (1.15)
  const cosA = Math.cos(aimAngleRad);
  const sinA = Math.sin(aimAngleRad);
  const pulse = 0.85 + 0.15 * Math.sin(nowMs * 0.008);
  const rotSlow = nowMs * 0.0022;

  ctx.save();

  const z2dMul = activeRender2DMode ? 0 : 1;

  // Sombra 2.5D proyectada bajo el zócalo acorazado de la Super Arma (solo en 2.5D)
  if (!activeRender2DMode) {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.beginPath();
    ctx.ellipse(5, 11, r * 0.99, r * 0.99 * TILT_Y, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1. ZÓCALO OCTOGONAL PESADO ACORAZADO CON REFUERZOS LATERALES (+20% altura y mayor robustez)
  const baseOctagon: Array<[number, number]> = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    baseOctagon.push([Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92]);
  }
  const spec = SUPER_WEAPON_CATALOG[typeId] || SUPER_WEAPON_CATALOG.orbital_missile_launcher;
  drawExtrudedHullBlock(
    ctx,
    baseOctagon,
    0,
    13 * hMul,
    1,
    0,
    '#090f1d',
    '#1e293b',
    spec.color,
    2.2 * robMul
  );

  // Costillas/contrafuertes blindados de anclaje en las 4 esquinas para mayor robustez
  for (let c = 0; c < 4; c++) {
    const ca = (c * Math.PI) / 2 + Math.PI / 4;
    const buttressPoly: Array<[number, number]> = [
      [Math.cos(ca - 0.14) * r * 0.62, Math.sin(ca - 0.14) * r * 0.62],
      [Math.cos(ca + 0.14) * r * 0.62, Math.sin(ca + 0.14) * r * 0.62],
      [Math.cos(ca + 0.11) * r * 0.96, Math.sin(ca + 0.11) * r * 0.96],
      [Math.cos(ca - 0.11) * r * 0.96, Math.sin(ca - 0.11) * r * 0.96],
    ];
    drawExtrudedHullBlock(
      ctx,
      buttressPoly,
      2 * hMul,
      16 * hMul,
      1,
      0,
      '#0f172a',
      '#334155',
      spec.secondaryColor,
      1.5 * robMul
    );
  }

  // Anillo de energía de nivel en la plataforma base (+20% altura)
  ctx.strokeStyle = spec.secondaryColor;
  ctx.lineWidth = 2.3 * robMul;
  ctx.beginPath();
  ctx.ellipse(
    0,
    -13 * hMul * GRAPHICS_ROBUSTNESS_FACTOR * z2dMul,
    r * 0.75,
    r * 0.75 * TILT_Y,
    0,
    0,
    Math.PI * 2
  );
  ctx.stroke();

  if (typeId === 'orbital_missile_launcher') {
    // === 1. LANZAMISILES ORBITAL (+20% altura y mayor robustez) ===
    // Estructura vertical robusta con silos de misiles inteligentes que gira sobre su eje apuntando hacia los enemigos
    const bodyHex: Array<[number, number]> = [
      [r * 0.68, -r * 0.38],
      [r * 0.68, r * 0.38],
      [0, r * 0.72],
      [-r * 0.68, r * 0.42],
      [-r * 0.68, -r * 0.42],
      [0, -r * 0.72],
    ];
    const topGrad = ctx.createLinearGradient(-r * 0.65, -r * 0.65, r * 0.65, r * 0.65);
    topGrad.addColorStop(0, '#7c2d12');
    topGrad.addColorStop(0.5, '#ea580c');
    topGrad.addColorStop(1, '#1e293b');
    drawExtrudedHullBlock(
      ctx,
      bodyHex,
      13 * hMul,
      32 * hMul,
      cosA,
      sinA,
      '#1e293b',
      topGrad,
      '#fdba74',
      2.2 * robMul
    );

    // Torre vertical superior acorazada (+20% más alta) con 10 silos de misiles inteligentes en doble batería
    const upperSiloBlock: Array<[number, number]> = [
      [r * 0.48, -r * 0.46],
      [r * 0.48, r * 0.46],
      [-r * 0.48, r * 0.46],
      [-r * 0.48, -r * 0.46],
    ];
    drawExtrudedHullBlock(
      ctx,
      upperSiloBlock,
      32 * hMul,
      49 * hMul,
      cosA,
      sinA,
      '#0f172a',
      '#334155',
      '#fb923c',
      2.1 * robMul
    );

    // Los 10 silos circulares de misiles inteligentes (2 filas de 5 silos) en la cubierta superior elevada
    const siloZ = 49.5 * hMul * GRAPHICS_ROBUSTNESS_FACTOR;
    const siloRows = [-r * 0.24, r * 0.24];
    const siloCols = [-r * 0.30, -r * 0.15, 0, r * 0.15, r * 0.30];
    let siloIdx = 0;
    const activeSiloHighlight = Math.floor((nowMs / 300) % 10);
    for (const sy of siloRows) {
      for (const sx of siloCols) {
        const pt = projectShipPt(sx, sy, siloZ, cosA, sinA);
        const isHot = siloIdx === activeSiloHighlight;
        ctx.fillStyle = '#090d16';
        ctx.strokeStyle = isHot ? '#ffffff' : '#fb923c';
        ctx.lineWidth = 1.6 * robMul;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r * 0.082, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Punta de ojiva inteligente asomando en cada silo
        ctx.fillStyle = isHot ? '#fef08a' : '#f97316';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r * 0.042, 0, Math.PI * 2);
        ctx.fill();
        siloIdx++;
      }
    }

    // Rieles gemelos frontales de puntería más robustos y domo radar superior
    for (const side of [-1, 1]) {
      const b0 = projectShipPt(
        r * 0.36,
        side * r * 0.26,
        42 * hMul * GRAPHICS_ROBUSTNESS_FACTOR,
        cosA,
        sinA
      );
      const b1 = projectShipPt(
        r * 0.90,
        side * r * 0.26,
        46 * hMul * GRAPHICS_ROBUSTNESS_FACTOR,
        cosA,
        sinA
      );
      ctx.strokeStyle = '#fdba74';
      ctx.lineWidth = 3.8 * robMul;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b0.x, b0.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.stroke();
    }
  } else if (typeId === 'freezing_tower') {
    // === 2. TORRE DE CONGELACIÓN (+20% altura y mayor robustez) ===
    // Aguja criogénica robusta de alta potencia con anillos condensadores sub-cero y cristal de hielo central elevado
    const cryoBaseHex: Array<[number, number]> = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + rotSlow * 0.6;
      cryoBaseHex.push([Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64]);
    }
    const cryoGrad = ctx.createLinearGradient(-r * 0.55, -r * 0.55, r * 0.55, r * 0.55);
    cryoGrad.addColorStop(0, '#0284c7');
    cryoGrad.addColorStop(0.5, '#38bdf8');
    cryoGrad.addColorStop(1, '#e0f2fe');
    drawExtrudedHullBlock(
      ctx,
      cryoBaseHex,
      13 * hMul,
      34 * hMul,
      1,
      0,
      '#0c4a6e',
      cryoGrad,
      '#bae6fd',
      2.2 * robMul
    );

    // Columna criogénica central blindada para mayor altura y robustez
    const spireHex: Array<[number, number]> = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - rotSlow * 0.4;
      spireHex.push([Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34]);
    }
    drawExtrudedHullBlock(
      ctx,
      spireHex,
      34 * hMul,
      48 * hMul,
      1,
      0,
      '#075985',
      '#38bdf8',
      '#e0f2fe',
      1.9 * robMul
    );

    // 3 Anillos condensadores criogénicos flotantes en elevación (+20% altura)
    for (const [zElev, radScale, spinDir] of [
      [26 * hMul, 0.78, 1],
      [37 * hMul, 0.62, -1.4],
      [48 * hMul, 0.46, 1.8],
    ] as const) {
      const cy = -zElev * GRAPHICS_ROBUSTNESS_FACTOR * z2dMul;
      ctx.save();
      ctx.translate(0, cy);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.8 * robMul;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * radScale, r * radScale * TILT_Y, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Nodos de escarcha orbitando el anillo
      for (let n = 0; n < 4; n++) {
        const na = rotSlow * spinDir + (n * Math.PI) / 2;
        const nx = Math.cos(na) * r * radScale;
        const ny = Math.sin(na) * r * radScale * TILT_Y;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(nx, ny, 3.6 * robMul, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Cristal criogénico central levitante en la cúspide (+20% altura)
    const apexY =
      (-53 * hMul * GRAPHICS_ROBUSTNESS_FACTOR + Math.sin(nowMs * 0.006) * 2.5) * z2dMul;
    const orbGrad = ctx.createRadialGradient(0, apexY, 2, 0, apexY, r * 0.39 * pulse);
    orbGrad.addColorStop(0, '#ffffff');
    orbGrad.addColorStop(0.45, '#bae6fd');
    orbGrad.addColorStop(0.8, '#0ea5e9');
    orbGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(0, apexY, r * 0.39 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rombo cristalino de hielo puro en la cúspide
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.1 * robMul;
    ctx.beginPath();
    ctx.moveTo(0, apexY - r * 0.30);
    ctx.lineTo(r * 0.18, apexY);
    ctx.lineTo(0, apexY + r * 0.25);
    ctx.lineTo(-r * 0.18, apexY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (typeId === 'nano_repair_tower') {
    // === 3. TORRE DE NANORREPARACIÓN (+20% altura y mayor robustez) ===
    // Torre biomecánica esmeralda robusta con 7 bahías luminosas de nanobots y núcleo holográfico elevado
    const nanoCorePoly: Array<[number, number]> = [];
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7 - rotSlow * 0.5;
      nanoCorePoly.push([Math.cos(a) * r * 0.67, Math.sin(a) * r * 0.67]);
    }
    const nanoGrad = ctx.createLinearGradient(-r * 0.55, -r * 0.55, r * 0.55, r * 0.55);
    nanoGrad.addColorStop(0, '#064e3b');
    nanoGrad.addColorStop(0.5, '#10b981');
    nanoGrad.addColorStop(1, '#6ee7b7');
    drawExtrudedHullBlock(
      ctx,
      nanoCorePoly,
      13 * hMul,
      36 * hMul,
      1,
      0,
      '#064e3b',
      nanoGrad,
      '#a7f3d0',
      2.2 * robMul
    );

    // Segundo cuerpo superior blindado de la torre para +20% altura y más robustez
    const upperNanoPoly: Array<[number, number]> = [];
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7 + rotSlow * 0.4;
      upperNanoPoly.push([Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42]);
    }
    drawExtrudedHullBlock(
      ctx,
      upperNanoPoly,
      36 * hMul,
      47 * hMul,
      1,
      0,
      '#022c22',
      '#059669',
      '#6ee7b7',
      1.9 * robMul
    );

    // 7 Bahías/alvéolos luminosos alrededor de la corona para los 7 nanobots
    const crownY = -37 * hMul * GRAPHICS_ROBUSTNESS_FACTOR * z2dMul;
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7 + rotSlow * 0.8;
      const bx = Math.cos(a) * r * 0.52;
      const by = crownY + Math.sin(a) * r * 0.52 * TILT_Y;
      ctx.fillStyle = '#022c22';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.9 * robMul;
      ctx.beginPath();
      ctx.arc(bx, by, 5.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ecfdf5';
      ctx.beginPath();
      ctx.arc(bx, by, 2.5 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Esfera matriz de bio-reparación en la cúspide con cruz médica/energética (+20% altura)
    const topY = -51 * hMul * GRAPHICS_ROBUSTNESS_FACTOR * z2dMul;
    const healGrad = ctx.createRadialGradient(0, topY, 2, 0, topY, r * 0.37);
    healGrad.addColorStop(0, '#ffffff');
    healGrad.addColorStop(0.45, '#6ee7b7');
    healGrad.addColorStop(0.85, '#059669');
    healGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = healGrad;
    ctx.beginPath();
    ctx.arc(0, topY, r * 0.37, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.0 * robMul;
    ctx.beginPath();
    ctx.moveTo(-8, topY);
    ctx.lineTo(8, topY);
    ctx.moveTo(0, topY - 8);
    ctx.lineTo(0, topY + 8);
    ctx.stroke();
  } else if (typeId === 'laser_destroyer') {
    // === 4. DESTRUCTOR LAZER (+20% altura y mayor robustez) ===
    // Cañón prismático pesado carmesí-magenta que barre de un lado a otro disparando un láser continuo brillante
    const laserBodyPoly: Array<[number, number]> = [
      [r * 0.76, -r * 0.32],
      [r * 0.76, r * 0.32],
      [-r * 0.22, r * 0.69],
      [-r * 0.72, r * 0.42],
      [-r * 0.72, -r * 0.42],
      [-r * 0.22, -r * 0.69],
    ];
    const laserGrad = ctx.createLinearGradient(-r * 0.65, -r * 0.55, r * 0.75, r * 0.55);
    laserGrad.addColorStop(0, '#881337');
    laserGrad.addColorStop(0.5, '#e11d48');
    laserGrad.addColorStop(1, '#fda4af');
    drawExtrudedHullBlock(
      ctx,
      laserBodyPoly,
      13 * hMul,
      34 * hMul,
      cosA,
      sinA,
      '#4c0519',
      laserGrad,
      '#fda4af',
      2.3 * robMul
    );

    // Cámara prismática superior del cañón láser (+20% altura y más robusta)
    const prismChamber: Array<[number, number]> = [
      [r * 0.56, -r * 0.26],
      [r * 0.56, r * 0.26],
      [-r * 0.46, r * 0.36],
      [-r * 0.46, -r * 0.36],
    ];
    drawExtrudedHullBlock(
      ctx,
      prismChamber,
      34 * hMul,
      49 * hMul,
      cosA,
      sinA,
      '#1e293b',
      '#f43f5e',
      '#ffffff',
      2.1 * robMul
    );

    // Cañón acelerador frontal de doble riel más robusto con lente de enfoque láser (+20% altura)
    const barrelZ = 43.5 * hMul * GRAPHICS_ROBUSTNESS_FACTOR;
    const breechPt = projectShipPt(r * 0.14, 0, barrelZ, cosA, sinA);
    const muzzlePt = projectShipPt(r * 1.08, 0, barrelZ, cosA, sinA);

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 12.2 * robMul;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(breechPt.x, breechPt.y);
    ctx.lineTo(muzzlePt.x, muzzlePt.y);
    ctx.stroke();

    ctx.strokeStyle = isFiringLaser ? '#ffffff' : '#fb7185';
    ctx.lineWidth = 6.2 * robMul;
    ctx.beginPath();
    ctx.moveTo(breechPt.x, breechPt.y);
    ctx.lineTo(muzzlePt.x, muzzlePt.y);
    ctx.stroke();

    // Lente focal incandescente en la punta del Destructor Lazer
    const lensRad = (isFiringLaser ? 18 : 10.5) * robMul;
    const lensGrad = ctx.createRadialGradient(
      muzzlePt.x,
      muzzlePt.y,
      1.5,
      muzzlePt.x,
      muzzlePt.y,
      lensRad
    );
    lensGrad.addColorStop(0, '#ffffff');
    lensGrad.addColorStop(0.45, '#fda4af');
    lensGrad.addColorStop(0.8, '#e11d48');
    lensGrad.addColorStop(1, 'rgba(225, 29, 72, 0)');
    ctx.fillStyle = lensGrad;
    ctx.beginPath();
    ctx.arc(muzzlePt.x, muzzlePt.y, lensRad, 0, Math.PI * 2);
    ctx.fill();
  } else if (typeId === 'atomic_plasma') {
    // =========================================================================
    // 5. ATOMIC PLASMA — Super cañón más letal y robusto (+12% ancho y alto)
    //    Plateado lumínico combinado con franjas azules plateadas,
    //    cañón grueso cilíndrico, aerodinámico y moderno.
    // =========================================================================
    const apHMul = hMul * 1.12; // +12% extra de altura además del diámetro 112 (+12% ancho)

    // Pedestal blindado plateado lumínico extra robusto con franjas azules plateadas
    const apPedestalPoly: Array<[number, number]> = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      apPedestalPoly.push([Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96]);
    }
    drawExtrudedHullBlock(
      ctx,
      apPedestalPoly,
      0,
      15 * apHMul,
      1,
      0,
      '#1e293b',
      '#cbd5e1',
      '#f8fafc',
      2.2 * robMul
    );

    // Anillo azul plateado luminoso perimetral
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.2 * robMul;
    ctx.beginPath();
    ctx.ellipse(
      0,
      -15 * apHMul * GRAPHICS_ROBUSTNESS_FACTOR * z2dMul,
      r * 0.84,
      r * 0.84 * TILT_Y,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    // Cuerpo principal del chasis rotatorio aerodinámico (más robusto y moderno)
    const chasisPoly: Array<[number, number]> = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      chasisPoly.push([Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68]);
    }
    const chasisGrad = ctx.createLinearGradient(-r * 0.68, -r * 0.5, r * 0.68, r * 0.5);
    chasisGrad.addColorStop(0, '#f8fafc');
    chasisGrad.addColorStop(0.5, '#cbd5e1');
    chasisGrad.addColorStop(1, '#60a5fa');
    drawExtrudedHullBlock(
      ctx,
      chasisPoly,
      14 * apHMul,
      38 * apHMul,
      cosA,
      sinA,
      '#334155',
      chasisGrad,
      '#ffffff',
      2.2 * robMul
    );

    // Aletas / estabilizadores laterales aerodinámicos con franjas azul plateado
    const perpX = -sinA;
    const perpY = cosA * TILT_Y;
    const fwdX = cosA;
    const fwdY = sinA * TILT_Y;
    const barrelOriginY = -36 * apHMul * GRAPHICS_ROBUSTNESS_FACTOR * z2dMul;

    for (const side of [-1, 1]) {
      const finX = perpX * r * 0.56 * side;
      const finY = barrelOriginY + 6 * z2dMul + perpY * r * 0.56 * side;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(finX - fwdX * r * 0.36, finY - fwdY * r * 0.36);
      ctx.lineTo(finX + fwdX * r * 0.42, finY + fwdY * r * 0.42 - 7 * z2dMul);
      ctx.lineTo(
        finX + fwdX * r * 0.16 + perpX * 8 * side,
        finY + fwdY * r * 0.16 + perpY * 8 * side - 14 * z2dMul
      );
      ctx.lineTo(
        finX - fwdX * r * 0.44 + perpX * 6 * side,
        finY - fwdY * r * 0.44 + perpY * 6 * side - 6 * z2dMul
      );
      ctx.closePath();
      const finGrad = ctx.createLinearGradient(finX - 18, finY - 14, finX + 18, finY + 10);
      finGrad.addColorStop(0, '#f8fafc');
      finGrad.addColorStop(0.5, '#93c5fd');
      finGrad.addColorStop(1, '#334155');
      ctx.fillStyle = finGrad;
      ctx.fill();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    // Recámara trasera cilíndrica de condensación de plasma plateado/azul
    const breechX = -fwdX * r * 0.36;
    const breechY = barrelOriginY - fwdY * r * 0.36;
    const muzzleX = fwdX * r * 1.18;
    const muzzleY = barrelOriginY - 10 * apHMul * z2dMul + fwdY * r * 1.18;

    // Cañón grueso cilíndrico aerodinámico y moderno (capas cilíndricas con reflejo plateado lumínico)
    ctx.save();
    ctx.lineCap = 'round';
    // Contorno metálico oscuro exterior
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 28 * robMul;
    ctx.beginPath();
    ctx.moveTo(breechX, breechY);
    ctx.lineTo(muzzleX, muzzleY);
    ctx.stroke();

    // Cuerpo cilíndrico plateado lumínico principal
    const barrelGrad = ctx.createLinearGradient(
      breechX + perpX * 14,
      breechY + perpY * 14 - 14,
      muzzleX - perpX * 14,
      muzzleY - perpY * 14 + 14
    );
    barrelGrad.addColorStop(0, '#f8fafc');
    barrelGrad.addColorStop(0.32, '#e2e8f0');
    barrelGrad.addColorStop(0.62, '#93c5fd');
    barrelGrad.addColorStop(1, '#475569');
    ctx.strokeStyle = barrelGrad;
    ctx.lineWidth = 22.5 * robMul;
    ctx.beginPath();
    ctx.moveTo(breechX, breechY);
    ctx.lineTo(muzzleX, muzzleY);
    ctx.stroke();

    // Franjas longitudinales azul plateado lumínicas a lo largo del cañón aerodinámico
    for (const stripeOff of [-6.2, 6.2]) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.2 * robMul;
      ctx.beginPath();
      ctx.moveTo(breechX + perpX * stripeOff, breechY + perpY * stripeOff);
      ctx.lineTo(muzzleX + perpX * stripeOff * 0.85, muzzleY + perpY * stripeOff * 0.85);
      ctx.stroke();
    }

    // Reflejo especular central blanco plateado brillante
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 4.4 * robMul;
    ctx.beginPath();
    ctx.moveTo(breechX, breechY - 2.5);
    ctx.lineTo(muzzleX, muzzleY - 2.5);
    ctx.stroke();
    ctx.restore();

    // 4 Anillos aceleradores electromagnéticos azul-plateados alrededor del cilindro del cañón
    for (let ringIdx = 0; ringIdx < 4; ringIdx++) {
      const t = 0.22 + ringIdx * 0.21;
      const rx = breechX + (muzzleX - breechX) * t;
      const ry = breechY + (muzzleY - breechY) * t;
      const ringPulse = 0.72 + 0.28 * Math.sin(nowMs * 0.012 - ringIdx * 0.9);
      ctx.save();
      ctx.strokeStyle = ringIdx % 2 === 0 ? '#e0f2fe' : '#38bdf8';
      ctx.lineWidth = 3.2 * robMul;
      ctx.beginPath();
      ctx.moveTo(rx - perpX * 13.5, ry - perpY * 13.5 - 3);
      ctx.lineTo(rx + perpX * 13.5, ry + perpY * 13.5 + 3);
      ctx.stroke();

      ctx.globalAlpha = 0.45 * ringPulse;
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 6.5 * robMul;
      ctx.beginPath();
      ctx.moveTo(rx - perpX * 14, ry - perpY * 14 - 3);
      ctx.lineTo(rx + perpX * 14, ry + perpY * 14 + 3);
      ctx.stroke();
      ctx.restore();
    }

    // Boca del super cañón con núcleo de plasma lumínico plateado-azul
    const muzzlePulse = 0.82 + 0.18 * Math.sin(nowMs * 0.016);
    const muzzleRad = (isFiringLaser ? 17 : 12.5) * muzzlePulse * robMul;
    const mGrad = ctx.createRadialGradient(muzzleX, muzzleY, 1.5, muzzleX, muzzleY, muzzleRad);
    mGrad.addColorStop(0, '#ffffff');
    mGrad.addColorStop(0.38, '#bae6fd');
    mGrad.addColorStop(0.75, '#3b82f6');
    mGrad.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.arc(muzzleX, muzzleY, muzzleRad, 0, Math.PI * 2);
    ctx.fill();
  } else if (typeId === 'anti_atomic_shield') {
    // =========================================================================
    // 6. ESCUDO ANTI ATOMIC — Escudo de plasma color verde y transparente
    //    que recubre la base y disminuye en un 40% cada daño de Atomic Plasma.
    // =========================================================================
    const pulse = 0.86 + 0.14 * Math.sin(nowMs * 0.006);
    const pedPoly: Array<[number, number]> = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      pedPoly.push([Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56]);
    }
    drawExtrudedHullBlock(
      ctx,
      pedPoly,
      0,
      14 * hMul,
      1,
      0,
      '#052e16',
      '#14532d',
      '#4ade80',
      1.8 * robMul
    );

    // Núcleo emisor central de plasma verde esmeralda
    const coreY = -18 * hMul * GRAPHICS_ROBUSTNESS_FACTOR * z2dMul;
    const coreGrad = ctx.createRadialGradient(0, coreY, 2, 0, coreY, r * 0.42);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.35, '#86efac');
    coreGrad.addColorStop(0.75, '#22c55e');
    coreGrad.addColorStop(1, 'rgba(34, 197, 94, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, coreY, r * 0.42 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Cúpula envolvente de plasma color verde y transparente
    const domeRx = r * 0.96;
    const domeRy = activeRender2DMode ? r * 0.96 : r * 0.78;
    const domeY = activeRender2DMode ? 0 : -14 * hMul * z2dMul;
    const shieldGrad = ctx.createRadialGradient(
      -domeRx * 0.25,
      domeY - domeRy * 0.28,
      4,
      0,
      domeY,
      domeRx
    );
    shieldGrad.addColorStop(0, `rgba(220, 252, 231, ${0.32 * pulse})`);
    shieldGrad.addColorStop(0.45, `rgba(74, 222, 128, ${0.18 * pulse})`);
    shieldGrad.addColorStop(0.85, `rgba(34, 197, 94, ${0.36 * pulse})`);
    shieldGrad.addColorStop(1, 'rgba(34, 197, 94, 0.05)');

    ctx.fillStyle = shieldGrad;
    ctx.strokeStyle = `rgba(74, 222, 128, ${0.85 * pulse})`;
    ctx.lineWidth = 2.2 * robMul;
    ctx.beginPath();
    ctx.ellipse(0, domeY, domeRx, domeRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Líneas meridianas de plasma verde transparente
    ctx.strokeStyle = `rgba(187, 247, 208, ${0.42 * pulse})`;
    ctx.lineWidth = 1.2 * robMul;
    ctx.beginPath();
    ctx.ellipse(0, domeY, domeRx * 0.52, domeRy, 0, 0, Math.PI * 2);
    ctx.ellipse(0, domeY, domeRx, domeRy * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Estrellas/insignia de Nivel (Nivel 1 a 3) sobre el chasis
  if (level > 1) {
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`★ NV.${level}`, 0, r * 0.88);
  }

  ctx.restore();
}

/**
 * Renderiza en el lienzo galáctico la Super Arma activa en una Base Estelar:
 * - Tamaño 100 (`SUPER_WEAPON_VISUAL_SIZE = 100`) sin importar la forma que tenga, con +20% más de altura y mayor robustez.
 * - Primero se forma durante 3 segundos una combinación de rayo de luz con destellos y plasma,
 *   y de ahí sale la super arma como si saliera de algún lado al azar de la base,
 *   quedando adherida a una de las extremidades de la base con animación continua mientras está activa (1 minuto).
 * - Incluye los 7 nanobots luminosos de tamaño 14 (Torre de Nanorreparación) y el láser continuo brillante más robusto (Destructor Lazer).
 * - Al terminar su tiempo se forma un destello en la misma arma y desaparece.
 */
export function draw25DBaseActiveSuperWeapon(
  ctx: CanvasRenderingContext2D,
  base: StarBaseInstance,
  activeSw: ActiveBaseSuperWeaponInstance,
  nowMs: number
) {
  const spec = SUPER_WEAPON_CATALOG[activeSw.typeId];
  if (!spec) return;

  const mountDist = 152; // Extremidad exterior de la Base Estelar (radio 216)
  const targetMountX = base.x + Math.cos(activeSw.mountAngleRad) * mountDist;
  const targetMountY = base.y + Math.sin(activeSw.mountAngleRad) * mountDist;

  // Progreso de aparición (3 segundos = 3000 ms)
  const isEmerging = nowMs < activeSw.emergenceEndsAt || activeSw.phase === 'emerging';
  const emergenceElapsed = Math.max(0, nowMs - activeSw.activatedAt);
  const emergenceProg = Math.max(0, Math.min(1, emergenceElapsed / SUPER_WEAPON_EMERGENCE_MS));

  // Durante la aparición (3s), la super arma sale desde el interior de la base hacia la extremidad al azar
  const slideProg = isEmerging ? Math.pow(emergenceProg, 0.75) : 1;
  const curX = base.x + (targetMountX - base.x) * (0.28 + 0.72 * slideProg);
  const curY = base.y + (targetMountY - base.y) * (0.28 + 0.72 * slideProg);

  const isAtomicPlasma = activeSw.typeId === 'atomic_plasma';
  const effectiveVisualSize = isAtomicPlasma
    ? ATOMIC_PLASMA_VISUAL_SIZE
    : SUPER_WEAPON_VISUAL_SIZE;

  const isVanishing =
    !isAtomicPlasma && (activeSw.phase === 'vanishing' || nowMs >= activeSw.expiresAt);
  const vanishElapsed = Math.max(0, nowMs - activeSw.expiresAt);
  const vanishProg = isVanishing
    ? Math.max(0, Math.min(1, vanishElapsed / SUPER_WEAPON_VANISH_FLASH_MS))
    : 0;

  ctx.save();

  // 1. Anillo de umbral de alcance de la Super Arma (solo para las 4 defensivas; Atomic Plasma dispara a todo el mapa)
  if (!isEmerging && !isVanishing && !isAtomicPlasma) {
    ctx.save();
    ctx.strokeStyle = `${spec.color}44`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(base.x, base.y, activeSw.rangeThreshold, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Anillo indicador interactivo pulsante cuando Atomic Plasma está lista para seleccionar/apuntar
  if (
    isAtomicPlasma &&
    !isEmerging &&
    (!activeSw.atomicPlasmaState || activeSw.atomicPlasmaState === 'ready_to_aim')
  ) {
    const selPulse = 0.65 + 0.35 * Math.sin(nowMs * 0.008);
    ctx.save();
    ctx.strokeStyle = `rgba(96, 165, 250, ${0.45 + selPulse * 0.45})`;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(curX, curY, 68 + selPulse * 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 2. Brazo/Yugo estructural blindado más robusto que adhiere la Super Arma a la extremidad de la base como si fuera parte de ella
  ctx.save();
  const clampAngle = Math.atan2(curY - base.y, curX - base.x);
  const innerClampX = base.x + Math.cos(clampAngle) * 96;
  const innerClampY = base.y + Math.sin(clampAngle) * 96;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 25 * SUPER_WEAPON_ROBUSTNESS_MULTIPLIER;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(innerClampX, innerClampY);
  ctx.lineTo(curX, curY);
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 16 * SUPER_WEAPON_ROBUSTNESS_MULTIPLIER;
  ctx.beginPath();
  ctx.moveTo(innerClampX, innerClampY);
  ctx.lineTo(curX, curY);
  ctx.stroke();

  // Conducto de plasma pulsante que conecta el reactor de la base con la Super Arma adherida
  ctx.strokeStyle = spec.color;
  ctx.lineWidth = 4.8 * SUPER_WEAPON_ROBUSTNESS_MULTIPLIER;
  ctx.beginPath();
  ctx.moveTo(innerClampX, innerClampY);
  ctx.lineTo(curX, curY);
  ctx.stroke();
  ctx.restore();

  // 3. SI ES EL DESTRUCTOR LAZER Y ESTÁ DISPARANDO EL LÁSER CONTINUO BRILLANTE MÁS ROBUSTO (dura 4 segundos barriendo de un lado a otro)
  const isFiringLaser = Boolean(
    activeSw.typeId === 'laser_destroyer' &&
      !isEmerging &&
      !isVanishing &&
      activeSw.laserFiringStartedAt &&
      nowMs - activeSw.laserFiringStartedAt <= SUPER_WEAPON_LASER_DURATION_MS
  );
  if (isFiringLaser) {
    const beamLen = activeSw.rangeThreshold;
    const muzzleOffset = SUPER_WEAPON_VISUAL_SIZE * 0.54;
    const startX = curX + Math.cos(activeSw.aimAngleRad) * muzzleOffset;
    const startY =
      curY -
      43.5 * SUPER_WEAPON_HEIGHT_MULTIPLIER * GRAPHICS_ROBUSTNESS_FACTOR +
      Math.sin(activeSw.aimAngleRad) * muzzleOffset * TILT_Y;
    const endX = curX + Math.cos(activeSw.aimAngleRad) * beamLen;
    const endY = curY + Math.sin(activeSw.aimAngleRad) * beamLen;
    const beamPulse = 0.85 + 0.15 * Math.sin(nowMs * 0.04);
    const sRob = WEAPON_SHOT_ROBUSTNESS_MULTIPLIER;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    // Halo exterior del láser continuo más robusto
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.42)';
    ctx.lineWidth = 28 * sRob * beamPulse;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Cuerpo medio carmesí-magenta brillante más robusto
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 13.5 * sRob * beamPulse;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Núcleo blanco incandescente más robusto
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5.6 * sRob;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Destello de impacto en la punta extrema del barrido láser
    const tipR = 32 * sRob * beamPulse;
    const tipGrad = ctx.createRadialGradient(endX, endY, 2, endX, endY, tipR);
    tipGrad.addColorStop(0, '#ffffff');
    tipGrad.addColorStop(0.45, '#fda4af');
    tipGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = tipGrad;
    ctx.beginPath();
    ctx.arc(endX, endY, tipR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4 & 5. ESTRUCTURACIÓN PROGRESIVA CON RAYOS DE PLASMA Y LUCES FORMANDO LA SUPER ARMA (3 SEGUNDOS)
  // Durante los 3 segundos de aparición (`isEmerging`), los rayos de plasma y haces de luz van formando y estructurando
  // progresivamente de abajo hacia arriba la geometría específica de la Super Arma sea cual sea.
  const buildBottomY = 44;
  const buildTopY = -98;
  const scanLineY = isEmerging
    ? buildBottomY - (buildBottomY - buildTopY) * emergenceProg
    : buildTopY - 20;

  if (isEmerging) {
    // 4a. Silueta holográfica / entramado energético de plasma de la estructura completa aún por solidificar (por encima de scanLineY)
    ctx.save();
    ctx.translate(curX, curY);
    ctx.beginPath();
    ctx.rect(-115, buildTopY - 20, 230, Math.max(0, scanLineY - (buildTopY - 20)));
    ctx.clip();
    ctx.globalAlpha = 0.34 + 0.22 * Math.sin(nowMs * 0.025);
    ctx.globalCompositeOperation = 'lighter';
    draw25DSuperWeaponStructure(
      ctx,
      activeSw.typeId,
      activeSw.level,
      effectiveVisualSize,
      activeSw.aimAngleRad,
      nowMs,
      false
    );

    // Rejilla de estructuración de plasma que delinea los contornos específicos del arma mientras se forma
    ctx.strokeStyle = spec.secondaryColor;
    ctx.lineWidth = 1.3;
    const gridSpacing = 8;
    for (let gy = buildTopY; gy <= scanLineY; gy += gridSpacing) {
      const halfSpan =
        activeSw.typeId === 'orbital_missile_launcher'
          ? 34 * (1 - Math.max(0, (-gy - 10) / 130))
          : activeSw.typeId === 'freezing_tower'
          ? 28 * (1 - Math.max(0, -gy / 108))
          : activeSw.typeId === 'nano_repair_tower'
          ? 36 * (0.65 + 0.35 * Math.cos((gy / 45) * Math.PI))
          : activeSw.typeId === 'atomic_plasma'
          ? 46 * (1 - Math.max(0, (-gy - 12) / 135))
          : 38 * (1 - Math.max(0, (-gy - 15) / 120));
      ctx.beginPath();
      ctx.moveTo(-halfSpan, gy);
      ctx.lineTo(halfSpan, gy);
      ctx.stroke();
    }
    ctx.restore();

    // 4b. Parte ya estructurada y solidificada de la Super Arma (por debajo del frente de barrido de plasma scanLineY)
    ctx.save();
    ctx.translate(curX, curY);
    ctx.beginPath();
    ctx.rect(-130, scanLineY, 260, Math.max(0, buildBottomY + 25 - scanLineY));
    ctx.clip();
    draw25DSuperWeaponStructure(
      ctx,
      activeSw.typeId,
      activeSw.level,
      effectiveVisualSize,
      activeSw.aimAngleRad,
      nowMs,
      false
    );
    ctx.restore();

    // 5. RAYOS DE PLASMA Y HACES DE LUZ CONSTRUYENDO Y SOLDANDO LA SUPER ARMA EN TIEMPO REAL
    ctx.save();
    ctx.translate(curX, curY);
    ctx.globalCompositeOperation = 'lighter';

    // Coordenadas relativas del núcleo de la base desde donde parten los rayos constructores hacia la estructura del arma
    const relBaseCoreX = (base.x - curX) * 0.68;
    const relBaseCoreY = (base.y - curY) * 0.68 - 24;

    // Ancho del perfil de la Super Arma en la altura actual `scanLineY` según el tipo de arma
    const normHeight = Math.max(0, Math.min(1, (buildBottomY - scanLineY) / (buildBottomY - buildTopY)));
    const profileHalfW =
      activeSw.typeId === 'orbital_missile_launcher'
        ? 46 * (1 - normHeight * 0.42)
        : activeSw.typeId === 'freezing_tower'
        ? 45 * (1 - normHeight * 0.58)
        : activeSw.typeId === 'nano_repair_tower'
        ? 45 * (1 - normHeight * 0.35 + 0.12 * Math.sin(normHeight * Math.PI * 2))
        : 47 * (1 - normHeight * 0.38);

    // Disco / Anillo horizontal de plasma que recorre y moldea la estructura del arma de abajo hacia arriba
    ctx.strokeStyle = spec.color;
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.ellipse(0, scanLineY, profileHalfW + 8, Math.max(7, (profileHalfW + 8) * TILT_Y * 0.55), 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, scanLineY, profileHalfW + 2, Math.max(4, (profileHalfW + 2) * TILT_Y * 0.48), 0, 0, Math.PI * 2);
    ctx.stroke();

    // 6 Rayos de plasma estructuradores que convergen desde el reactor de la base y nodos orbitales hacia los vértices del arma
    const beamCount = 6;
    for (let bIdx = 0; bIdx < beamCount; bIdx++) {
      const frac = bIdx / (beamCount - 1) - 0.5; // -0.5 .. +0.5
      const wobble = Math.sin(nowMs * 0.018 + bIdx * 1.7) * 5;
      const targetWeldX = frac * 2 * profileHalfW + wobble;
      const targetWeldY =
        scanLineY + Math.sin(nowMs * 0.022 + bIdx * 1.1) * 4;

      const emitterX =
        bIdx % 2 === 0
          ? relBaseCoreX + frac * 34
          : Math.cos((bIdx * Math.PI) / 3 + nowMs * 0.004) * 66;
      const emitterY =
        bIdx % 2 === 0
          ? relBaseCoreY
          : buildTopY - 12 + Math.sin((bIdx * Math.PI) / 3 + nowMs * 0.004) * 14;

      // Halo exterior del rayo de plasma constructor
      ctx.strokeStyle = spec.color;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(emitterX, emitterY);
      const midX = (emitterX + targetWeldX) * 0.5 + Math.sin(nowMs * 0.03 + bIdx) * 7;
      const midY = (emitterY + targetWeldY) * 0.5 - 6;
      ctx.quadraticCurveTo(midX, midY, targetWeldX, targetWeldY);
      ctx.stroke();

      // Núcleo blanco-plasma de alta energía
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(emitterX, emitterY);
      ctx.quadraticCurveTo(midX, midY, targetWeldX, targetWeldY);
      ctx.stroke();

      // Nodo de soldadura / destello de plasma en el punto exacto donde el rayo forma el casco de la Super Arma
      const weldR = 7 + (bIdx % 2) * 3;
      const wGrad = ctx.createRadialGradient(
        targetWeldX,
        targetWeldY,
        1,
        targetWeldX,
        targetWeldY,
        weldR
      );
      wGrad.addColorStop(0, '#ffffff');
      wGrad.addColorStop(0.45, spec.secondaryColor);
      wGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wGrad;
      ctx.beginPath();
      ctx.arc(targetWeldX, targetWeldY, weldR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Filamentos verticales de luz ascendente que recorren las aristas de la Super Arma mientras se estructura
    for (let vIdx = 0; vIdx < 4; vIdx++) {
      const vx = ((vIdx - 1.5) / 1.5) * profileHalfW * 0.85;
      ctx.strokeStyle = vIdx % 2 === 0 ? '#ffffff' : spec.secondaryColor;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(vx, buildBottomY - 6);
      ctx.lineTo(vx, scanLineY);
      ctx.stroke();
    }

    ctx.restore();
  } else {
    // Super Arma completamente estructurada (o en fase de disipación al finalizar sus 2 minutos)
    ctx.save();
    ctx.translate(curX, curY);
    const scale = isVanishing ? Math.max(0.1, 1 - vanishProg * 0.85) : 1;
    ctx.scale(scale, scale);
    draw25DSuperWeaponStructure(
      ctx,
      activeSw.typeId,
      activeSw.level,
      effectiveVisualSize,
      activeSw.aimAngleRad,
      nowMs,
      isFiringLaser || activeSw.atomicPlasmaState === 'charging'
    );
    ctx.restore();

    // 5b. Efecto visual de carga de energía de 4 segundos en la boca del super cañón Atomic Plasma
    if (isAtomicPlasma && activeSw.atomicPlasmaState === 'charging') {
      const chargeStart = activeSw.atomicPlasmaChargeStartedAt || nowMs;
      const chargeProg = Math.max(
        0,
        Math.min(1, (nowMs - chargeStart) / ATOMIC_PLASMA_CHARGE_DURATION_MS)
      );
      const muzzleDist = effectiveVisualSize * 0.62;
      const mx = curX + Math.cos(activeSw.aimAngleRad) * muzzleDist;
      const my =
        curY -
        42 * SUPER_WEAPON_HEIGHT_MULTIPLIER * GRAPHICS_ROBUSTNESS_FACTOR +
        Math.sin(activeSw.aimAngleRad) * muzzleDist * TILT_Y;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Rayos de plasma convergiendo hacia la boca del cañón
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12 + nowMs * 0.008;
        const outerR = (75 - chargeProg * 36) * (0.85 + 0.3 * Math.sin(nowMs * 0.02 + i));
        ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#fef08a';
        ctx.lineWidth = 2 + chargeProg * 2.8;
        ctx.beginPath();
        ctx.moveTo(mx + Math.cos(a) * outerR, my + Math.sin(a) * outerR);
        ctx.lineTo(mx, my);
        ctx.stroke();
      }
      // Esfera de energía concentrada creciendo durante 4s
      const coreR = 14 + chargeProg * 34;
      const cGrad = ctx.createRadialGradient(mx, my, 2, mx, my, coreR);
      cGrad.addColorStop(0, '#ffffff');
      cGrad.addColorStop(0.35, '#bae6fd');
      cGrad.addColorStop(0.7, '#f97316');
      cGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.arc(mx, my, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 6. SI ES LA TORRE DE NANORREPARACIÓN: Renderizar el enjambre de 7 nanobots luminosos de tamaño 14
  if (
    activeSw.typeId === 'nano_repair_tower' &&
    Array.isArray(activeSw.nanobots) &&
    activeSw.nanobots.length > 0 &&
    activeSw.nanoPhase !== 'resting'
  ) {
    const nbRadius = SUPER_WEAPON_NANOBOT_VISUAL_SIZE * 0.5; // Tamaño 14 -> radio 7
    for (let i = 0; i < activeSw.nanobots.length; i++) {
      const nb = activeSw.nanobots[i];
      const bob = Math.sin(nowMs * 0.012 + i * 1.1) * 3;
      const nbx = nb.x;
      const nby = nb.y + bob;

      ctx.save();
      // Si están en fase 'repairing', proyectan un rayo láser verde-cian reparador hacia el casco de la base
      if (activeSw.nanoPhase === 'repairing') {
        const repairTargetX = base.x + (nbx - base.x) * 0.35;
        const repairTargetY = base.y + (nby - base.y) * 0.35;
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(nbx, nby);
        ctx.lineTo(repairTargetX, repairTargetY);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(repairTargetX, repairTargetY, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Halo luminoso del nanobot (tamaño 14)
      const nbGlow = ctx.createRadialGradient(nbx, nby, 1, nbx, nby, nbRadius * 1.7);
      nbGlow.addColorStop(0, '#ffffff');
      nbGlow.addColorStop(0.45, '#6ee7b7');
      nbGlow.addColorStop(0.8, '#10b981');
      nbGlow.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = nbGlow;
      ctx.beginPath();
      ctx.arc(nbx, nby, nbRadius * 1.7, 0, Math.PI * 2);
      ctx.fill();

      // Cuerpo cápsula 2.5D del nanobot de tamaño exacto 14 (diámetro 14 = radio 7)
      ctx.fillStyle = '#064e3b';
      ctx.strokeStyle = '#a7f3d0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(nbx, nby, nbRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(nbx - 1.5, nby - 1.5, nbRadius * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 7. FASE DE DESAPARICIÓN: "cuando termina su tiempo se forma un destello en la misma arma y desaparece"
  if (isVanishing) {
    ctx.save();
    ctx.translate(curX, curY - 18);
    ctx.globalCompositeOperation = 'lighter';
    const flashAlpha = Math.max(0, 1 - vanishProg);
    ctx.globalAlpha = flashAlpha;
    const flashR = SUPER_WEAPON_VISUAL_SIZE * (0.45 + vanishProg * 0.95);

    for (let f = 0; f < 12; f++) {
      const fa = (f * Math.PI) / 6 + vanishProg * 0.9;
      const len = flashR * (f % 2 === 0 ? 1.35 : 0.85);
      ctx.strokeStyle = f % 2 === 0 ? '#ffffff' : spec.secondaryColor;
      ctx.lineWidth = 3.5 * (1 - vanishProg);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(fa) * len, Math.sin(fa) * len);
      ctx.stroke();
    }

    const fg = ctx.createRadialGradient(0, 0, 3, 0, 0, flashR);
    fg.addColorStop(0, '#ffffff');
    fg.addColorStop(0.4, spec.secondaryColor);
    fg.addColorStop(0.75, spec.color);
    fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, 0, flashR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 8. Placa flotante compacta con el nombre de la Super Arma, Nivel y tiempo restante (1 min)
  ctx.restore();
}

/**
 * Renderiza los efectos globales de Atomic Plasma (vórtice de carga cristalina, cometa llameante
 * de plasma hiper-energético en vuelo y cúpula expansiva de energía pura de plasma hasta 15,000 u
 * con destellos de poder aleatorios + desvanecimiento de 4s), visible en cualquier parte de la zona.
 */
export function draw25DAtomicPlasmaGlobalEffects(
  ctx: CanvasRenderingContext2D,
  base: StarBaseInstance,
  activeSw: ActiveBaseSuperWeaponInstance,
  nowMs: number
) {
  if (activeSw.typeId !== 'atomic_plasma') return;
  const st = activeSw.atomicPlasmaState;
  if (!st || st === 'ready_to_aim') return;

  const targetX = activeSw.atomicPlasmaTargetX ?? base.x;
  const targetY = activeSw.atomicPlasmaTargetY ?? base.y;

  // 0. MIRA DE IMPACTO HOLOGRÁFICA + VÓRTICE DE CARGA DE CRISTAL EN EL CAÑÓN
  if (st === 'charging' || st === 'flying') {
    const pulse = 0.6 + 0.4 * Math.sin(nowMs * 0.018);
    ctx.save();
    // Anillo táctico exterior pulsante
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.58 + pulse * 0.38})`;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([16, 10]);
    ctx.beginPath();
    ctx.arc(targetX, targetY, 108 + pulse * 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Escuadras giratorias de fijación orbital
    const rotLock = nowMs * 0.0024;
    ctx.strokeStyle = 'rgba(252, 165, 165, 0.92)';
    ctx.lineWidth = 3;
    for (let q = 0; q < 4; q++) {
      const a0 = rotLock + (q * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(targetX, targetY, 68 - pulse * 10, a0, a0 + 0.52);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(248, 113, 113, 0.95)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(targetX - 48, targetY);
    ctx.lineTo(targetX + 48, targetY);
    ctx.moveTo(targetX, targetY - 48);
    ctx.lineTo(targetX, targetY + 48);
    ctx.stroke();

    // Si está cargando (4s drenando 80% Crystal), dibujar vórtice de absorción de energía en la boca del cañón
    if (st === 'charging') {
      const cStart = activeSw.atomicPlasmaChargeStartedAt || nowMs;
      const chargeProg = Math.max(
        0,
        Math.min(1, (nowMs - cStart) / Math.max(1, ATOMIC_PLASMA_CHARGE_DURATION_MS))
      );
      const mountDist = 185 * 0.76;
      const swX = base.x + Math.cos(activeSw.mountAngleRad) * mountDist;
      const swY = base.y + Math.sin(activeSw.mountAngleRad) * mountDist;
      const muzzleX = swX + Math.cos(activeSw.aimAngleRad) * (ATOMIC_PLASMA_VISUAL_SIZE * 0.56);
      const muzzleY = swY + Math.sin(activeSw.aimAngleRad) * (ATOMIC_PLASMA_VISUAL_SIZE * 0.56);

      ctx.globalCompositeOperation = 'lighter';
      // Rayos convergentes de energía cristalina siendo absorbidos hacia la boca del cañón
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10 + nowMs * 0.0045 * (1 + chargeProg * 2);
        const startR = 95 + (1 - chargeProg) * 75 + Math.sin(nowMs * 0.02 + i) * 14;
        const sx = muzzleX + Math.cos(a) * startR;
        const sy = muzzleY + Math.sin(a) * startR;
        const mx = muzzleX + Math.cos(a + 0.35) * (startR * 0.5);
        const my = muzzleY + Math.sin(a + 0.35) * (startR * 0.5);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(224, 242, 254, 0.9)';
        ctx.lineWidth = 2 + chargeProg * 3.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(mx, my, muzzleX, muzzleY);
        ctx.stroke();
      }

      // Esfera de plasma creciendo en la boca del super cañón
      const orbR = 16 + chargeProg * 58 + Math.sin(nowMs * 0.04) * 5;
      const orbGrad = ctx.createRadialGradient(muzzleX, muzzleY, 2, muzzleX, muzzleY, orbR);
      orbGrad.addColorStop(0, '#ffffff');
      orbGrad.addColorStop(0.32, '#bae6fd');
      orbGrad.addColorStop(0.62, 'rgba(56, 189, 248, 0.88)');
      orbGrad.addColorStop(0.85, 'rgba(249, 115, 22, 0.45)');
      orbGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(muzzleX, muzzleY, orbR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 1. GRAN BOLA DE PLASMA INCANDESCENTE RECUBIERTA DE ENERGÍA Y LLAMA TIPO COMETA / METEORITO EN VUELO
  if (st === 'flying') {
    const px = activeSw.atomicPlasmaProjectileX ?? base.x;
    const py = activeSw.atomicPlasmaProjectileY ?? base.y;
    const angle = Math.atan2(targetY - py, targetX - px);
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const perpX = -sinA;
    const perpY = cosA;
    const speed = activeSw.atomicPlasmaProjectileSpeed ?? 20;
    const speedRatio = Math.max(0, Math.min(1, (speed - 20) / 830));
    const tailLen = 165 + speedRatio * 480;
    const backX = px - cosA * tailLen;
    const backY = py - sinA * tailLen;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1a. Pluma exterior ardiente de fuego termonuclear (más ancha y dramática)
    const outerTailGrad = ctx.createLinearGradient(px, py, backX, backY);
    outerTailGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    outerTailGrad.addColorStop(0.14, 'rgba(125, 211, 252, 0.92)');
    outerTailGrad.addColorStop(0.36, 'rgba(251, 146, 60, 0.85)');
    outerTailGrad.addColorStop(0.68, 'rgba(239, 68, 68, 0.52)');
    outerTailGrad.addColorStop(1, 'rgba(153, 27, 27, 0)');
    ctx.strokeStyle = outerTailGrad;
    ctx.lineWidth = 86 + speedRatio * 42;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(backX, backY);
    ctx.stroke();

    // 1b. Núcleo interno de chorro de plasma blanco-azul supersónico
    const innerBackX = px - cosA * (tailLen * 0.72);
    const innerBackY = py - sinA * (tailLen * 0.72);
    const innerTailGrad = ctx.createLinearGradient(px, py, innerBackX, innerBackY);
    innerTailGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    innerTailGrad.addColorStop(0.3, 'rgba(186, 230, 253, 0.95)');
    innerTailGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.7)');
    innerTailGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.strokeStyle = innerTailGrad;
    ctx.lineWidth = 34 + speedRatio * 18;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(innerBackX, innerBackY);
    ctx.stroke();

    // 1c. 5 filamentos helicoidales turbulentos de fuego solar + plasma ionizado
    const strandColors = ['#ffffff', '#7dd3fc', '#fb923c', '#fde047', '#38bdf8'];
    for (let strand = 0; strand < 5; strand++) {
      ctx.strokeStyle = strandColors[strand];
      ctx.lineWidth = Math.max(2.2, 7.2 - strand * 1.05);
      ctx.beginPath();
      for (let s = 0; s <= 16; s++) {
        const frac = s / 16;
        const wx = px - cosA * tailLen * frac;
        const wy = py - sinA * tailLen * frac;
        const amp =
          (38 + speedRatio * 16 - frac * 30) *
          Math.sin(nowMs * 0.028 + frac * 13 + strand * 1.45);
        const fx = wx + perpX * amp;
        const fy = wy + perpY * amp;
        if (s === 0) ctx.moveTo(fx, fy);
        else ctx.lineTo(fx, fy);
      }
      ctx.stroke();
    }

    // 1d. Brasas y chispas ardientes desprendiéndose detrás del meteorito de plasma
    for (let e = 0; e < 18; e++) {
      const seed = (e * 137.5 + nowMs * 0.045) % 100;
      const frac = seed / 100;
      const spread = Math.sin(e * 4.7 + nowMs * 0.015) * (26 + frac * 54);
      const ex = px - cosA * (30 + frac * tailLen * 0.95) + perpX * spread;
      const ey = py - sinA * (30 + frac * tailLen * 0.95) + perpY * spread;
      const er = (1 - frac) * (6.5 + (e % 3) * 2.5);
      if (er <= 0.6) continue;
      ctx.fillStyle =
        e % 3 === 0
          ? `rgba(255, 255, 255, ${1 - frac})`
          : e % 3 === 1
          ? `rgba(56, 189, 248, ${(1 - frac) * 0.95})`
          : `rgba(251, 146, 60, ${(1 - frac) * 0.9})`;
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.fill();
    }

    // 1e. Conos de choque supersónicos (ondas Mach) curvándose al frente de la bola de plasma
    for (let m = 0; m < 2; m++) {
      const coneOffset = 14 + m * 22;
      const coneR = 66 + m * 24 + speedRatio * 18;
      ctx.strokeStyle =
        m === 0
          ? `rgba(224, 242, 254, ${0.75 + speedRatio * 0.25})`
          : `rgba(56, 189, 248, ${0.42 + speedRatio * 0.35})`;
      ctx.lineWidth = m === 0 ? 5.2 : 3.2;
      ctx.beginPath();
      ctx.arc(
        px - cosA * coneOffset,
        py - sinA * coneOffset,
        coneR,
        angle - 0.95,
        angle + 0.95
      );
      ctx.stroke();
    }

    // 1f. Gran esfera incandescente de plasma recubierta de fuego y corona energética
    const outerR = 94 + Math.sin(nowMs * 0.036) * 10 + speedRatio * 12;
    const fireGrad = ctx.createRadialGradient(px, py, 10, px, py, outerR);
    fireGrad.addColorStop(0, '#ffffff');
    fireGrad.addColorStop(0.22, '#f0f9ff');
    fireGrad.addColorStop(0.45, '#38bdf8');
    fireGrad.addColorStop(0.68, '#f97316');
    fireGrad.addColorStop(0.86, 'rgba(239, 68, 68, 0.65)');
    fireGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = fireGrad;
    ctx.beginPath();
    ctx.arc(px, py, outerR, 0, Math.PI * 2);
    ctx.fill();

    // 1g. Anillos de contención y rayos de destello estelar sobre el núcleo
    for (let k = 0; k < 8; k++) {
      const a0 = nowMs * 0.018 * (k % 2 === 0 ? 1 : -1) + (k * Math.PI) / 4;
      ctx.strokeStyle = k % 2 === 0 ? '#ffffff' : '#7dd3fc';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(px, py, 38 + (k % 4) * 8, a0, a0 + 1.05);
      ctx.stroke();
    }
    // Destello en cruz de lente óptica en el núcleo
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 4;
    const flareLen = 78 + Math.sin(nowMs * 0.04) * 14;
    ctx.beginPath();
    ctx.moveTo(px - flareLen, py);
    ctx.lineTo(px + flareLen, py);
    ctx.moveTo(px, py - flareLen);
    ctx.lineTo(px, py + flareLen);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // 2. CÚPULA EXPANSIVA DE ENERGÍA PURA DE PLASMA (HASTA 15,000 u) CON DESTELLOS DE PODER ALEATORIOS
  if (st === 'expanding' || st === 'fading') {
    const domeR = Math.max(40, activeSw.atomicPlasmaDomeRadius || 110);
    const maxDomeR = activeSw.atomicPlasmaMaxDomeRadius || ATOMIC_PLASMA_MAX_DOME_RADIUS;
    const progress01 = Math.max(0, Math.min(1, domeR / Math.max(1, maxDomeR)));
    let fadeAlpha = 1;
    if (st === 'fading') {
      const fStart = activeSw.atomicPlasmaFadeStartedAt || nowMs;
      const fProg = Math.max(0, Math.min(1, (nowMs - fStart) / ATOMIC_PLASMA_FADE_DURATION_MS));
      fadeAlpha = Math.max(0, 1 - fProg);
    }
    const pulse = 0.86 + 0.14 * Math.sin(nowMs * 0.015);

    ctx.save();
    ctx.globalAlpha = fadeAlpha;

    // 2a. Relleno volumétrico multicapa de energía pura de plasma
    const domeGrad = ctx.createRadialGradient(
      targetX,
      targetY,
      domeR * 0.04,
      targetX,
      targetY,
      domeR
    );
    domeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    domeGrad.addColorStop(0.24, 'rgba(125, 211, 252, 0.28)');
    domeGrad.addColorStop(0.55, 'rgba(37, 99, 235, 0.26)');
    domeGrad.addColorStop(0.78, 'rgba(99, 102, 241, 0.30)');
    domeGrad.addColorStop(0.92, 'rgba(56, 189, 248, 0.62)');
    domeGrad.addColorStop(0.975, 'rgba(224, 242, 254, 0.85)');
    domeGrad.addColorStop(1, 'rgba(255, 255, 255, 0.96)');
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(targetX, targetY, domeR, 0, Math.PI * 2);
    ctx.fill();

    // Efectos aditivos de plasma puro
    ctx.globalCompositeOperation = 'lighter';

    // 2b. Doble frente de choque incandescente en el perímetro de la cúpula
    const outerRimWidth = Math.max(16, Math.min(135, domeR * 0.016)) * pulse;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = outerRimWidth * 1.45;
    ctx.beginPath();
    ctx.arc(targetX, targetY, domeR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.96)';
    ctx.lineWidth = outerRimWidth * 0.65;
    ctx.beginPath();
    ctx.arc(targetX, targetY, domeR * 0.996, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(5, Math.min(38, domeR * 0.005));
    ctx.beginPath();
    ctx.arc(targetX, targetY, domeR * 0.99, 0, Math.PI * 2);
    ctx.stroke();

    // 2c. Relámpagos de plasma dentados recorriendo la frontera expansiva
    const arcCount = 12;
    const arcTimeStep = Math.floor(nowMs / 85);
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
    ctx.lineWidth = Math.max(3, Math.min(22, domeR * 0.0028));
    for (let a = 0; a < arcCount; a++) {
      const h = Math.sin((a + 1) * 91.7 + arcTimeStep * 17.3) * 43758.5453;
      const fracH = h - Math.floor(h);
      const baseAngle = fracH * Math.PI * 2;
      const span = 0.12 + (a % 3) * 0.05;
      ctx.beginPath();
      for (let seg = 0; seg <= 6; seg++) {
        const ang = baseAngle + (seg / 6) * span;
        const jit = Math.sin(seg * 13.7 + arcTimeStep * 5 + a) * Math.min(260, domeR * 0.028);
        const rx = targetX + Math.cos(ang) * (domeR + jit);
        const ry = targetY + Math.sin(ang) * (domeR + jit);
        if (seg === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.stroke();
    }

    // 2d. 4 ondas concéntricas de choque energético viajando del centro hacia el borde
    for (let w = 0; w < 4; w++) {
      const waveFrac = (nowMs * 0.00062 + w / 4) % 1;
      const wr = domeR * waveFrac;
      ctx.strokeStyle =
        w % 2 === 0
          ? `rgba(125, 211, 252, ${(1 - waveFrac) * 0.62})`
          : `rgba(196, 181, 253, ${(1 - waveFrac) * 0.45})`;
      ctx.lineWidth = Math.max(4, Math.min(34, domeR * 0.0046));
      ctx.beginPath();
      ctx.arc(targetX, targetY, wr, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2e. 6 meridianos geodésicos 3D curvos dando volumen esférico real a la cúpula
    for (let m = 0; m < 6; m++) {
      const rot = (m * Math.PI) / 6 + nowMs * 0.00028;
      ctx.strokeStyle = m % 2 === 0 ? 'rgba(147, 197, 253, 0.34)' : 'rgba(165, 180, 252, 0.24)';
      ctx.lineWidth = Math.max(2.5, Math.min(20, domeR * 0.0026));
      ctx.beginPath();
      ctx.ellipse(targetX, targetY, domeR, domeR * (0.34 + (m % 3) * 0.14), rot, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2f. DESTELLOS DE PODER ALEATORIOS en diferentes puntos al azar de la cúpula mientras avanza
    const flashSlots = 18;
    const baseFlashRadius = Math.max(48, Math.min(440, domeR * 0.048));
    for (let f = 0; f < flashSlots; f++) {
      const cycleMs = 420 + (f % 5) * 95;
      const offsetMs = f * 173;
      const localT = nowMs + offsetMs;
      const cycleIdx = Math.floor(localT / cycleMs);
      const phase = (localT % cycleMs) / cycleMs; // 0..1 dentro de la vida del destello

      // Envolvente de ignición rápida y decaimiento luminoso
      const intensity =
        phase < 0.22 ? phase / 0.22 : Math.pow(Math.max(0, 1 - (phase - 0.22) / 0.78), 1.45);
      if (intensity <= 0.04) continue;

      // Coordenadas pseudo-aleatorias determinísticas por ciclo (cambian al azar en cada destello)
      const seedA = Math.sin(cycleIdx * 127.1 + f * 311.7) * 43758.5453;
      const randA = seedA - Math.floor(seedA);
      const seedR = Math.sin(cycleIdx * 269.5 + f * 183.3) * 43758.5453;
      const randR = seedR - Math.floor(seedR);
      const seedC = Math.sin(cycleIdx * 419.2 + f * 71.9) * 43758.5453;
      const randC = seedC - Math.floor(seedC);

      const fAngle = randA * Math.PI * 2;
      // Distribución rica: desde el cuerpo interior hasta el borde expansivo de la cúpula
      const rFactor = f % 3 === 0 ? 0.86 + randR * 0.14 : 0.18 + Math.sqrt(randR) * 0.78;
      const fx = targetX + Math.cos(fAngle) * (domeR * rFactor);
      const fy = targetY + Math.sin(fAngle) * (domeR * rFactor);
      const fSize = baseFlashRadius * (0.65 + randC * 0.85) * (0.7 + intensity * 0.55);

      // Halo radial explosivo del destello de poder
      const flashGrad = ctx.createRadialGradient(fx, fy, 1, fx, fy, fSize);
      flashGrad.addColorStop(0, `rgba(255, 255, 255, ${0.98 * intensity})`);
      flashGrad.addColorStop(
        0.26,
        randC > 0.65
          ? `rgba(254, 240, 138, ${0.88 * intensity})`
          : `rgba(125, 211, 252, ${0.92 * intensity})`
      );
      flashGrad.addColorStop(
        0.58,
        randC > 0.72
          ? `rgba(249, 115, 22, ${0.55 * intensity})`
          : `rgba(56, 189, 248, ${0.58 * intensity})`
      );
      flashGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = flashGrad;
      ctx.beginPath();
      ctx.arc(fx, fy, fSize, 0, Math.PI * 2);
      ctx.fill();

      // Picos de estrella / fulguración energética del destello
      const rayCount = f % 2 === 0 ? 6 : 4;
      const raySpin = randA * 3 + phase * 0.6;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.92 * intensity})`;
      ctx.lineWidth = Math.max(2, fSize * 0.045);
      ctx.beginPath();
      for (let r = 0; r < rayCount; r++) {
        const ra = raySpin + (r * Math.PI) / (rayCount / 2);
        const rLen = fSize * (1.05 + (r % 2) * 0.45);
        ctx.moveTo(fx - Math.cos(ra) * rLen, fy - Math.sin(ra) * rLen);
        ctx.lineTo(fx + Math.cos(ra) * rLen, fy + Math.sin(ra) * rLen);
      }
      ctx.stroke();

      // Mini anillo de choque expandiéndose desde el punto del destello
      const ringR = fSize * (0.45 + phase * 1.15);
      ctx.strokeStyle = `rgba(186, 230, 253, ${0.65 * intensity * (1 - phase * 0.5)})`;
      ctx.lineWidth = Math.max(1.8, fSize * 0.032);
      ctx.beginPath();
      ctx.arc(fx, fy, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2g. Núcleo supernova incandescente en el punto exacto de impacto
    const centerGlowR = Math.min(domeR, 420 + progress01 * 260);
    const cg = ctx.createRadialGradient(targetX, targetY, 6, targetX, targetY, centerGlowR);
    cg.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    cg.addColorStop(0.28, 'rgba(186, 230, 253, 0.82)');
    cg.addColorStop(0.55, 'rgba(56, 189, 248, 0.52)');
    cg.addColorStop(0.8, 'rgba(251, 146, 60, 0.25)');
    cg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(targetX, targetY, centerGlowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

/**
 * Renders the 2.5D Closed Semi-Transparent Cylindrical Crystal Bridge extending from the Star Base
 * to its Crystal Node, with luminous/opaque nanobot spheres traveling inside the cylinder.
 * - When a nanobot is full of crystals returning to the base (`isLoaded === true`), it glows brightly.
 * - When a nanobot is empty going toward the crystals (`isLoaded === false`), it is dimmed/opaque.
 * - Also displays the bridge's level (up to Level 12) and life bar (starts at 100 HP at Level 1, +20% per level).
 */
export function draw25DCrystalNanobotBridge(
  ctx: CanvasRenderingContext2D,
  base: StarBaseInstance,
  isMine: boolean,
  isAlly: boolean,
  nowMs: number,
  rebuildEffectStartMsOverride?: number | null
) {
  if (!base.ownerId || base.isDestroyed || base.energy <= 0) return;

  const stats = getCrystalBridgeStatsForBaseLevel(base.level);
  const bridge = base.crystalBridge;
  const isBridgeDestroyed = Boolean(bridge && (bridge.isDestroyed || bridge.energy <= 0));
  const curEnergy = isBridgeDestroyed
    ? 0
    : Math.max(0, Math.min(stats.maxEnergy, bridge?.energy ?? stats.maxEnergy));
  const maxEnergy = stats.maxEnergy;

  const dx = base.crystalNode.x - base.x;
  const dy = base.crystalNode.y - base.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 145) return;

  const angle = Math.atan2(dy, dx);
  // Extends from the Star Base hull perimeter all the way inside the Crystal Node so it is adhered & embedded into the crystal
  const startOffset = Math.min(130, dist * 0.35);
  const endOffset = Math.max(startOffset + 32, dist - 2);
  const tubeLen = endOffset - startOffset;
  const tubeRadius = 15;

  // Check if the 3-second reconstruction effect is active after rebuilding a destroyed bridge
  const rebuildStartMs =
    typeof rebuildEffectStartMsOverride === 'number' && rebuildEffectStartMsOverride > 0
      ? rebuildEffectStartMsOverride
      : typeof bridge?.rebuiltAt === 'number' && bridge.rebuiltAt > 0
      ? bridge.rebuiltAt
      : null;
  const rebuildElapsedMs =
    !isBridgeDestroyed && rebuildStartMs !== null ? nowMs - rebuildStartMs : -1;
  const isRebuildingEffectActive =
    rebuildElapsedMs >= 0 && rebuildElapsedMs < CRYSTAL_BRIDGE_REBUILD_EFFECT_DURATION_MS;
  const rebuildProgress01 = isRebuildingEffectActive
    ? Math.max(0.06, Math.min(1, rebuildElapsedMs / CRYSTAL_BRIDGE_REBUILD_EFFECT_DURATION_MS))
    : 1;

  const isBaseInAwayMode =
    !base.isDestroyed && base.energy > 0 && isAwayModeDomeActive(base.awayModeUntil, Date.now());
  const nanobots = isBridgeDestroyed
    ? []
    : getCrystalBridgeVisualNanobots({
        baseLevel: base.level,
        bridge,
        crystalNodeRemaining: base.crystalNode.remaining,
        crystalNodeDepletedAt: base.crystalNode.depletedAt,
        nowMs,
        isAwayModeActive: isBaseInAwayMode,
      });

  ctx.save();
  ctx.translate(base.x, base.y);
  ctx.rotate(angle);

  if (isBridgeDestroyed) {
    // Destroyed bridge remnants at both ends + offline fractured conduit
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 9]);
    ctx.beginPath();
    ctx.moveTo(startOffset, -tubeRadius * 0.55);
    ctx.lineTo(endOffset, -tubeRadius * 0.55);
    ctx.moveTo(startOffset, tubeRadius * 0.55);
    ctx.lineTo(endOffset, tubeRadius * 0.55);
    ctx.stroke();
    ctx.setLineDash([]);

    // Damaged docking collars at Base and embedded in Crystal
    ctx.fillStyle = 'rgba(127, 29, 29, 0.75)';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.8;
    for (const collarX of [startOffset, endOffset]) {
      ctx.beginPath();
      ctx.ellipse(collarX, 0, 6, tubeRadius * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    const visibleTubeLen = tubeLen * rebuildProgress01;
    const currentEndOffset = startOffset + visibleTubeLen;

    // 1. Soft outer ambient glow of the cylindrical bridge (flat 2D band when activeRender2DMode is true)
    if (!activeRender2DMode) {
      const outerGlow = ctx.createLinearGradient(0, -tubeRadius * 1.65, 0, tubeRadius * 1.65);
      outerGlow.addColorStop(0, 'rgba(56, 189, 248, 0)');
      outerGlow.addColorStop(
        0.5,
        isRebuildingEffectActive
          ? 'rgba(56, 189, 248, 0.32)'
          : isMine
          ? 'rgba(56, 189, 248, 0.15)'
          : isAlly
          ? 'rgba(56, 189, 248, 0.12)'
          : 'rgba(148, 163, 184, 0.1)'
      );
      outerGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = outerGlow;
      ctx.fillRect(startOffset, -tubeRadius * 1.65, visibleTubeLen, tubeRadius * 3.3);
    }

    // 2. Closed semi-transparent cylindrical body (or flat 2D conduit in 2D mode)
    if (activeRender2DMode) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(startOffset, -tubeRadius, visibleTubeLen, tubeRadius * 2);
    } else {
      const cylGrad = ctx.createLinearGradient(0, -tubeRadius, 0, tubeRadius);
      cylGrad.addColorStop(0, 'rgba(14, 116, 144, 0.42)');
      cylGrad.addColorStop(0.22, 'rgba(56, 189, 248, 0.22)');
      cylGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.46)');
      cylGrad.addColorStop(0.82, 'rgba(8, 47, 73, 0.48)');
      cylGrad.addColorStop(1, 'rgba(2, 132, 199, 0.42)');

      ctx.fillStyle = cylGrad;
      ctx.beginPath();
      ctx.ellipse(startOffset, 0, 5.5, tubeRadius, 0, Math.PI * 0.5, Math.PI * 1.5);
      ctx.lineTo(currentEndOffset, -tubeRadius);
      ctx.ellipse(currentEndOffset, 0, 5.5, tubeRadius, 0, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Internal guide rails for the nanobots (outgoing lane & incoming lane)
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.24)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(startOffset + 4, -4.4);
    ctx.lineTo(Math.max(startOffset + 5, currentEndOffset - 4), -4.4);
    ctx.moveTo(startOffset + 4, 4.4);
    ctx.lineTo(Math.max(startOffset + 5, currentEndOffset - 4), 4.4);
    ctx.stroke();

    // 4. Nanobots traveling inside the closed cylindrical bridge
    for (const bot of nanobots) {
      const localX = startOffset + 8 + bot.progress * Math.max(0, tubeLen - 16);
      if (localX > currentEndOffset - 4) continue;
      const localY = bot.laneOffset * (tubeRadius * 0.64);

      if (bot.isLoaded) {
        if (!activeRender2DMode) {
          // FULL OF CRYSTALS (returning from Crystal to Base): luminous glowing small sphere!
          const pulse = 0.88 + 0.12 * Math.sin(nowMs * 0.015 + bot.index * 1.7);
          const haloR = 9.5 * pulse;
          const glow = ctx.createRadialGradient(localX, localY, 0.6, localX, localY, haloR);
          glow.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
          glow.addColorStop(0.32, 'rgba(103, 232, 249, 0.95)');
          glow.addColorStop(0.65, 'rgba(56, 189, 248, 0.52)');
          glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(localX, localY, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bright crystalline core
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(localX, localY, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // EMPTY (going from Base to Crystal): opaque / dimmed small sphere
        ctx.fillStyle = 'rgba(100, 116, 139, 0.78)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(localX, localY, 3.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 5. Cylindrical 3D structural ribs & semi-transparent glass specular reflection on top (only in 2.5D)
    if (!activeRender2DMode) {
      const ringCount = Math.max(3, Math.min(8, Math.floor(tubeLen / 32)));
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.36)';
      ctx.lineWidth = 1.3;
      for (let r = 1; r < ringCount; r++) {
        const rx = startOffset + (tubeLen * r) / ringCount;
        if (rx > currentEndOffset) break;
        ctx.beginPath();
        ctx.ellipse(rx, 0, 3.8, tubeRadius, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Upper cylindrical glass reflection highlight
      const specGrad = ctx.createLinearGradient(0, -tubeRadius + 1.5, 0, -tubeRadius * 0.25);
      specGrad.addColorStop(0, 'rgba(224, 242, 254, 0.44)');
      specGrad.addColorStop(1, 'rgba(224, 242, 254, 0.02)');
      ctx.fillStyle = specGrad;
      ctx.fillRect(
        startOffset + 3,
        -tubeRadius + 2,
        Math.max(0, visibleTubeLen - 6),
        tubeRadius * 0.46
      );
    }

    // Outer cylinder contour lines
    ctx.strokeStyle = isMine
      ? 'rgba(56, 189, 248, 0.78)'
      : isAlly
      ? 'rgba(56, 189, 248, 0.62)'
      : 'rgba(148, 163, 184, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(startOffset, -tubeRadius);
    ctx.lineTo(currentEndOffset, -tubeRadius);
    ctx.moveTo(startOffset, tubeRadius);
    ctx.lineTo(currentEndOffset, tubeRadius);
    ctx.stroke();

    // Sealed docking collar at Base end
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(startOffset, 0, 6, tubeRadius * 1.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Embedded / Adhered Crystal Extraction Chamber & Crystalline Fusion Socket at the Crystal end
    if (rebuildProgress01 >= 0.85) {
      const socketAlpha = Math.min(1, (rebuildProgress01 - 0.85) / 0.15);
      ctx.save();
      ctx.globalAlpha = socketAlpha;

      // Glowing crystalline fusion aura where the cylinder penetrates into the crystal
      const embedGlow = ctx.createRadialGradient(endOffset - 2, 0, 2, endOffset - 2, 0, tubeRadius * 1.9);
      embedGlow.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
      embedGlow.addColorStop(0.38, 'rgba(56, 189, 248, 0.65)');
      embedGlow.addColorStop(0.75, 'rgba(14, 165, 233, 0.25)');
      embedGlow.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = embedGlow;
      ctx.beginPath();
      ctx.arc(endOffset - 2, 0, tubeRadius * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Heavy armored extraction bell incrusted directly into the crystal body
      ctx.fillStyle = 'rgba(8, 47, 73, 0.92)';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(endOffset - 5, 0, 7.5, tubeRadius * 1.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crystalline anchoring claws & incrusted shards locking the bridge into the crystal rock
      for (const side of [-1, 0, 1]) {
        const clawY = side * (tubeRadius * 0.78);
        ctx.fillStyle = side === 0 ? '#e0f2fe' : '#38bdf8';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(endOffset - 9, clawY - 4);
        ctx.lineTo(endOffset + 8, clawY);
        ctx.lineTo(endOffset - 9, clawY + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    // 5b. 3-SECOND BRIDGE RECONSTRUCTION VISUAL EFFECT ("agrega un efecto que dure 3 segundos cuando se reconstruya el puente si fue destruido")
    if (isRebuildingEffectActive) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Traveling holographic assembly ring & laser welding front moving from Base to Crystal
      const frontX = currentEndOffset;
      const ringPulse = 1 + 0.18 * Math.sin(nowMs * 0.035);

      // Laser grid / plasma lattice along the newly materialized bridge section
      ctx.strokeStyle = `rgba(103, 232, 249, ${(0.72 * (1 - rebuildProgress01 * 0.35)).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      const gridStep = 14;
      ctx.beginPath();
      for (let gx = startOffset; gx <= frontX; gx += gridStep) {
        const wave = Math.sin(nowMs * 0.02 + gx * 0.08) * (tubeRadius * 0.85);
        ctx.moveTo(gx, -tubeRadius * 0.95);
        ctx.lineTo(Math.min(frontX, gx + gridStep), wave);
        ctx.moveTo(gx, tubeRadius * 0.95);
        ctx.lineTo(Math.min(frontX, gx + gridStep), -wave);
      }
      ctx.stroke();

      // High-energy plasma lightning arcs dancing along the cylinder during the 3 seconds
      for (const arcSide of [-1, 1]) {
        ctx.strokeStyle =
          arcSide > 0 ? 'rgba(224, 242, 254, 0.92)' : 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        const segs = 10;
        for (let s = 0; s <= segs; s++) {
          const t = s / segs;
          const ax = startOffset + visibleTubeLen * t;
          const jitter =
            Math.sin(nowMs * 0.045 + s * 2.3 + arcSide * 1.9) * 4.5 +
            arcSide * (tubeRadius * 0.72);
          if (s === 0) ctx.moveTo(ax, jitter);
          else ctx.lineTo(ax, jitter);
        }
        ctx.stroke();
      }

      // Bright scanning construction ring at the assembly front (or pulsing end-to-end once complete)
      const scanX =
        rebuildProgress01 < 0.82
          ? frontX
          : startOffset + ((nowMs * 0.35) % Math.max(1, tubeLen));
      const scanGlow = ctx.createRadialGradient(
        scanX,
        0,
        1.5,
        scanX,
        0,
        tubeRadius * 2.3 * ringPulse
      );
      scanGlow.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      scanGlow.addColorStop(0.35, 'rgba(103, 232, 249, 0.88)');
      scanGlow.addColorStop(0.7, 'rgba(14, 165, 233, 0.38)');
      scanGlow.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = scanGlow;
      ctx.beginPath();
      ctx.arc(scanX, 0, tubeRadius * 2.3 * ringPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(scanX, 0, 7 * ringPulse, tubeRadius * 1.35 * ringPulse, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }
  }

  ctx.restore();

  // 6. Upright HUD label & Life bar above the midpoint of the bridge
  const midDist = (startOffset + endOffset) * 0.5;
  const midX = base.x + Math.cos(angle) * midDist;
  const midY = base.y + Math.sin(angle) * midDist - 24;

  ctx.save();
  ctx.translate(midX, midY);

  const barW = 84;
  const barH = 5;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
  ctx.strokeStyle = isBridgeDestroyed
    ? 'rgba(239, 68, 68, 0.75)'
    : isRebuildingEffectActive
    ? 'rgba(103, 232, 249, 0.95)'
    : 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = isRebuildingEffectActive ? 1.5 : 1;
  ctx.beginPath();
  ctx.roundRect(-barW / 2 - 4, -14, barW + 8, 22, 4);
  ctx.fill();
  ctx.stroke();

  ctx.font = '700 8.5px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  if (isBridgeDestroyed) {
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('PUENTE DESTRUIDO', 0, -2);
  } else if (isRebuildingEffectActive) {
    const remSec = Math.max(
      0.1,
      (CRYSTAL_BRIDGE_REBUILD_EFFECT_DURATION_MS - rebuildElapsedMs) / 1000
    ).toFixed(1);
    ctx.fillStyle = '#67e8f9';
    ctx.fillText(`RECONSTRUYENDO ${remSec}s`, 0, -5);

    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.fillRect(-barW / 2, -1, barW, barH);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(-barW / 2, -1, barW * rebuildProgress01, barH);
  } else {
    ctx.fillStyle = '#bae6fd';
    ctx.fillText(`PUENTE NV.${stats.bridgeLevel} · ${stats.nanobotCount} BOT`, 0, -5);

    const hpPct = Math.max(0, Math.min(1, curEnergy / Math.max(1, maxEnergy)));
    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.fillRect(-barW / 2, -1, barW, barH);
    ctx.fillStyle = hpPct > 0.5 ? '#38bdf8' : hpPct > 0.25 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(-barW / 2, -1, barW * hpPct, barH);
  }

  ctx.restore();
}



