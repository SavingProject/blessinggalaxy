import React, { useEffect, useRef } from 'react';
import {
  CruiserSpecialPowerId,
  DefenseTypeId,
  SHIP_CATALOG,
  ShipCatalogItem,
  ShipTypeId,
  SUPER_WEAPON_CATALOG,
  SuperWeaponId,
} from '../game/rules';
import { ShipInstance } from '../game/galaxyWorld';
import { draw25DShip, draw25DSuperWeaponStructure } from './render25DModels';

/**
 * Renders an authentic 2.5D / almost-3D live preview of any of the 6 ship species
 * using the exact in-game 2.5D ship renderer on a high-DPI mini canvas.
 */
export const Ship25DPreviewCanvas: React.FC<{
  typeId: ShipTypeId;
  level?: number;
  width?: number;
  height?: number;
  className?: string;
}> = ({ typeId, level = 1, width = 152, height = 84, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.save();
    ctx.scale(dpr, dpr);

    const spec = SHIP_CATALOG[typeId];

    // Deep cosmic hangar bay background
    const bgGrad = ctx.createRadialGradient(
      width * 0.52,
      height * 0.54,
      6,
      width * 0.5,
      height * 0.5,
      width * 0.68
    );
    bgGrad.addColorStop(0, `${spec.primaryColor}33`);
    bgGrad.addColorStop(0.55, '#091126');
    bgGrad.addColorStop(1, '#040711');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle isometric hangar floor grid lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 14; x < width; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 10, height);
      ctx.stroke();
    }
    for (let y = 16; y < height; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const scaleFactor =
      typeId === 'cruser'
        ? 0.78
        : typeId === 'nebula_destroyer'
        ? 0.92
        : typeId === 'emerald_frigate'
        ? 0.98
        : 1.08;

    ctx.save();
    ctx.translate(width * 0.52, height * 0.62);
    ctx.scale(scaleFactor, scaleFactor);

    const mockShip: ShipInstance = {
      id: `preview-${typeId}`,
      ownerId: 'preview-owner',
      ownerName: 'Hangar',
      baseId: 'base-preview',
      typeId,
      level,
      x: 0,
      y: 0,
      vx: 48,
      vy: -14,
      angle: -0.24,
      energy: spec.baseEnergy,
      maxEnergy: spec.baseEnergy,
      power: spec.basePower,
      speed: spec.baseSpeed,
      evasion: spec.baseEvasion,
      accuracy: spec.baseAccuracy,
      order: spec.isHarvester ? 'harvest' : 'defend',
      targetBaseId: null,
      targetX: null,
      targetY: null,
      cargoCrystals: 0,
      cargoCapacity: 160,
      equippedPowers: spec.isCruiser ? ['nova_cannon'] : [],
      activePowerId: null,
      activePowerUntil: 0,
      powerCooldownUntil: {},
      lastAttackAt: 0,
    };

    draw25DShip(ctx, mockShip, true, false, false, 1200);
    ctx.restore();
    ctx.restore();
  }, [typeId, level, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: `${width}px`, height: `${height}px` }}
      aria-label={`Imagen de ${SHIP_CATALOG[typeId].name}`}
      className={`rounded-lg border border-slate-700/80 shadow-inner shrink-0 ${className}`}
    />
  );
};

/**
 * Renders a detailed 2.5D / 3D weapon illustration for each ship's specific weapon system
 * so the Hangar displays both the ship image and the weapon image in its description.
 */
export const ShipWeaponIllustration: React.FC<{
  weaponType: ShipCatalogItem['weaponType'];
  primaryColor: string;
  secondaryColor: string;
  className?: string;
}> = ({ weaponType, primaryColor, secondaryColor, className = 'w-14 h-10' }) => {
  return (
    <svg
      viewBox="0 0 80 52"
      fill="none"
      role="img"
      aria-label={`Ilustración de arma ${weaponType}`}
      className={`rounded-md bg-[#050914] border border-slate-700/80 shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={`wbg-${weaponType}`} x1="0" y1="0" x2="80" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0b1329" />
          <stop offset="100%" stopColor="#040711" />
        </linearGradient>
      </defs>
      <rect width="80" height="52" rx="5" fill={`url(#wbg-${weaponType})`} />

      {/* Turret Mount Pedestal */}
      <ellipse cx="22" cy="36" rx="13" ry="6" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
      <path d="M12 34 L16 22 L28 22 L32 34 Z" fill="#1e293b" stroke={primaryColor} strokeWidth="1.2" />

      {weaponType === 'mining_beam' && (
        <>
          {/* Industrial Extractor Emitter + Blue Crystalline Extraction Beam */}
          <circle cx="28" cy="24" r="5" fill="#0284c7" stroke="#e0f2fe" strokeWidth="1.2" />
          <path d="M33 24 L66 16 L66 32 Z" fill="rgba(56, 189, 248, 0.28)" />
          <line x1="33" y1="24" x2="66" y2="24" stroke="#00f5d4" strokeWidth="2.5" strokeDasharray="3 2" />
          <polygon points="66,14 74,24 66,34 60,24" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />
        </>
      )}

      {weaponType === 'pulse_laser' && (
        <>
          {/* Dual Rapid Pulse Laser Barrels + Short Twin Laser Bolts */}
          <rect x="26" y="19" width="16" height="3.2" rx="1.5" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="0.8" />
          <rect x="26" y="25" width="16" height="3.2" rx="1.5" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="0.8" />
          <rect x="46" y="18.5" width="14" height="3.5" rx="1.7" fill={secondaryColor} />
          <rect x="56" y="24.5" width="14" height="3.5" rx="1.7" fill={primaryColor} />
          <circle cx="43" cy="20.5" r="2.5" fill="#ffffff" />
          <circle cx="43" cy="26.5" r="2.5" fill="#ffffff" />
        </>
      )}

      {weaponType === 'solar_lance' && (
        <>
          {/* Solar Plasma Lance Cannon + High-Precision Golden Spear Bolt */}
          <polygon points="24,18 42,21 42,27 24,30" fill="#b45309" stroke="#fde047" strokeWidth="1" />
          <polygon points="44,24 60,19 75,24 60,29" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.2" />
          <polygon points="48,24 62,21.5 72,24 62,26.5" fill="#ffffff" />
        </>
      )}

      {weaponType === 'emerald_disruptor' && (
        <>
          {/* Twin Emerald Ion Disruptor Coils + Ionized Emerald Energy Pulse */}
          <rect x="24" y="18" width="18" height="11" rx="2.5" fill="#065f46" stroke="#34d399" strokeWidth="1.2" />
          <circle cx="48" cy="23.5" r="5" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.2" />
          <circle cx="64" cy="23.5" r="6.5" fill="#34d399" stroke="#ffffff" strokeWidth="1.2" />
          <path d="M42 23.5 Q53 16 64 23.5 Q53 31 42 23.5" stroke="#a7f3d0" strokeWidth="1.4" fill="none" />
        </>
      )}

      {weaponType === 'photon_torpedo' && (
        <>
          {/* Heavy Photon Torpedo Launch Tubes + Guided Warhead */}
          <rect x="22" y="17" width="19" height="13" rx="2" fill="#3b0764" stroke="#c084fc" strokeWidth="1.2" />
          <g transform="translate(46, 19)">
            <polygon points="0,2 16,2 23,5 16,8 0,8" fill="#e2e8f0" stroke="#9333ea" strokeWidth="1" />
            <polygon points="16,2 23,5 16,8" fill="#c084fc" />
            <circle cx="-2" cy="5" r="3.5" fill="#f472b6" />
          </g>
        </>
      )}

      {weaponType === 'heavy_cruiser_battery' && (
        <>
          {/* Triple Heavy Antimatter Cruiser Battery + Salvo Warheads */}
          <rect x="20" y="15" width="21" height="16" rx="2.5" fill="#7f1d1d" stroke="#fde047" strokeWidth="1.3" />
          <rect x="39" y="17" width="10" height="3" rx="1" fill="#fde047" />
          <rect x="41" y="21.5" width="11" height="3" rx="1" fill="#fde047" />
          <rect x="39" y="26" width="10" height="3" rx="1" fill="#fde047" />
          <polygon points="54,18 66,15 75,18 66,21" fill="#ef4444" stroke="#fde047" strokeWidth="1" />
          <polygon points="56,27 68,24 77,27 68,30" fill="#f97316" stroke="#fde047" strokeWidth="1" />
        </>
      )}
    </svg>
  );
};

/**
 * Renders a detailed 2.5D / 3D visual illustration for each of the 4 Base Defense weapons
 * (Cañón Lanzamisiles, Defensa Cinética, Torreta de Plasma, Batería Iónica).
 */
export const DefenseWeaponIllustration: React.FC<{
  defenseId: DefenseTypeId;
  className?: string;
}> = ({ defenseId, className = 'w-full h-16' }) => {
  return (
    <svg
      viewBox="0 0 140 60"
      fill="none"
      role="img"
      aria-label={`Imagen de defensa ${defenseId}`}
      className={`rounded-lg bg-[#050914] border border-slate-700/80 ${className}`}
    >
      <rect width="140" height="60" rx="6" fill="#060b18" />
      <ellipse cx="46" cy="46" rx="28" ry="9" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />

      {defenseId === 'missile_launcher' && (
        <>
          {/* 3D Quad Missile Pod Battery + Guided Long-Range Missiles */}
          <rect x="28" y="20" width="34" height="22" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.6" />
          <circle cx="37" cy="27" r="3.2" fill="#0284c7" stroke="#e0f2fe" strokeWidth="1" />
          <circle cx="49" cy="27" r="3.2" fill="#0284c7" stroke="#e0f2fe" strokeWidth="1" />
          <circle cx="37" cy="35" r="3.2" fill="#0284c7" stroke="#e0f2fe" strokeWidth="1" />
          <circle cx="49" cy="35" r="3.2" fill="#0284c7" stroke="#e0f2fe" strokeWidth="1" />
          <g transform="translate(72, 14) rotate(-8)">
            <polygon points="0,3 26,3 36,6.5 26,10 0,10" fill="#f8fafc" stroke="#0284c7" strokeWidth="1" />
            <polygon points="26,3 36,6.5 26,10" fill="#ef4444" />
            <circle cx="-3" cy="6.5" r="4" fill="#f97316" />
          </g>
          <g transform="translate(82, 30) rotate(-4)">
            <polygon points="0,3 24,3 33,6 24,9 0,9" fill="#f8fafc" stroke="#0284c7" strokeWidth="1" />
            <polygon points="24,3 33,6 24,9" fill="#38bdf8" />
            <circle cx="-3" cy="6" r="3.5" fill="#fbbf24" />
          </g>
        </>
      )}

      {defenseId === 'kinetic_turret' && (
        <>
          {/* Twin Autocannon Kinetic Perimeter Turret */}
          <path d="M30 44 L36 26 L56 26 L62 44 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="54" y="28" width="28" height="3.5" rx="1.5" fill="#cbd5e1" />
          <rect x="54" y="34" width="28" height="3.5" rx="1.5" fill="#cbd5e1" />
          <polygon points="90,29.5 104,27.5 112,29.5 104,31.5" fill="#fde047" />
          <polygon points="104,35.5 118,33.5 126,35.5 118,37.5" fill="#fbbf24" />
        </>
      )}

      {defenseId === 'plasma_cannon' && (
        <>
          {/* Orbital Heavy Plasma Dome Turret */}
          <ellipse cx="46" cy="36" rx="18" ry="11" fill="#3b0764" stroke="#a855f7" strokeWidth="1.6" />
          <rect x="58" y="29" width="24" height="8" rx="3" fill="#6b21a8" stroke="#e9d5ff" strokeWidth="1.2" />
          <circle cx="104" cy="33" r="9" fill="#a855f7" stroke="#f3e8ff" strokeWidth="1.5" />
          <circle cx="104" cy="33" r="4.5" fill="#ffffff" />
        </>
      )}

      {defenseId === 'ion_shield_tower' && (
        <>
          {/* Attached Heavy Ion Spire Battery */}
          <polygon points="34,45 41,15 51,15 58,45" fill="#064e3b" stroke="#10b981" strokeWidth="1.6" />
          <circle cx="46" cy="18" r="7" fill="#10b981" stroke="#d1fae5" strokeWidth="1.5" />
          <line x1="53" y1="18" x2="116" y2="26" stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
          <line x1="53" y1="18" x2="116" y2="26" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="116" cy="26" r="6" fill="#34d399" stroke="#ffffff" strokeWidth="1.2" />
        </>
      )}
    </svg>
  );
};

/**
 * Renders a detailed visual illustration for each of the 3 Cruiser Special Weapons/Powers.
 */
export const CruiserPowerIllustration: React.FC<{
  powerId: CruiserSpecialPowerId;
  className?: string;
}> = ({ powerId, className = 'w-full h-14' }) => {
  return (
    <svg
      viewBox="0 0 140 54"
      fill="none"
      role="img"
      aria-label={`Imagen de poder especial ${powerId}`}
      className={`rounded-lg bg-[#050914] border border-slate-800 ${className}`}
    >
      <rect width="140" height="54" rx="6" fill="#070b18" />
      {powerId === 'nova_cannon' && (
        <>
          <circle cx="70" cy="27" r="20" fill="rgba(255, 77, 109, 0.22)" stroke="#ff4d6d" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="70" cy="27" r="11" fill="#e11d48" stroke="#fecdd3" strokeWidth="1.5" />
          <circle cx="70" cy="27" r="5" fill="#ffffff" />
          <line x1="22" y1="27" x2="48" y2="27" stroke="#fb7185" strokeWidth="2.5" />
          <line x1="92" y1="27" x2="118" y2="27" stroke="#fb7185" strokeWidth="2.5" />
        </>
      )}
      {powerId === 'aegis_matrix' && (
        <>
          <polygon
            points="70,7 94,17 94,37 70,47 46,37 46,17"
            fill="rgba(0, 245, 212, 0.18)"
            stroke="#00f5d4"
            strokeWidth="1.8"
          />
          <polygon
            points="70,14 85,20 85,34 70,40 55,34 55,20"
            fill="rgba(56, 189, 248, 0.25)"
            stroke="#e0f2fe"
            strokeWidth="1.2"
          />
          <circle cx="70" cy="27" r="4.5" fill="#ffffff" />
        </>
      )}
      {powerId === 'hyper_overdrive' && (
        <>
          <polygon points="34,36 62,14 58,26 84,12 76,26 108,18 68,42 72,30 48,40" fill="#ffbe0b" stroke="#fef08a" strokeWidth="1.2" />
          <circle cx="70" cy="27" r="18" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="3 3" />
        </>
      )}
    </svg>
  );
};

/**
 * Renders an authentic 2.5D preview of any of the 4 Base Super Weapons
 * (Lanzamisiles Orbital, Torre de Congelación, Torre de Nanorreparación, Destructor Lazer).
 */
export const SuperWeapon25DPreviewCanvas: React.FC<{
  typeId: SuperWeaponId;
  level?: number;
  width?: number;
  height?: number;
  compact?: boolean;
  transparentBg?: boolean;
  className?: string;
}> = ({
  typeId,
  level = 1,
  width = 120,
  height = 92,
  compact = false,
  transparentBg = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isCompact = compact || transparentBg;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.save();
    ctx.scale(dpr, dpr);

    const spec = SUPER_WEAPON_CATALOG[typeId];

    if (!isCompact) {
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.55,
        6,
        width * 0.5,
        height * 0.5,
        width * 0.65
      );
      bgGrad.addColorStop(0, `${spec.primaryColor}35`);
      bgGrad.addColorStop(0.6, '#091126');
      bgGrad.addColorStop(1, '#040711');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.clearRect(0, 0, width, height);
    }

    const fitScale = Math.min(width, height) / (typeId === 'atomic_plasma' ? 128 : 118);
    ctx.save();
    ctx.translate(width * 0.5, height * (isCompact ? 0.72 : 0.75));
    ctx.scale(fitScale, fitScale);
    draw25DSuperWeaponStructure(
      ctx,
      typeId,
      level,
      spec.size || 100,
      -0.35,
      1600,
      typeId === 'laser_destroyer'
    );
    ctx.restore();
    ctx.restore();
  }, [typeId, level, width, height, isCompact]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: `${width}px`, height: `${height}px` }}
      aria-label={`Vista de ${SUPER_WEAPON_CATALOG[typeId].name}`}
      className={
        isCompact
          ? `pointer-events-none shrink-0 ${className}`
          : `rounded-lg border border-slate-700/80 shadow-inner shrink-0 ${className}`
      }
    />
  );
};

