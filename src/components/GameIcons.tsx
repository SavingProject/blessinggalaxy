import React from 'react';

/**
 * Moneda Block: Apariencia de block espacial gris azulado isométrico con núcleo metálico.
 */
export const BlockCoinIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Dark outer silhouette */}
    <polygon
      points="12,2 21,7 21,17 12,22 3,17 3,7"
      fill="#0f172a"
      stroke="#1e293b"
      strokeWidth="1.5"
    />
    {/* Top face (light bluish-grey highlight) */}
    <polygon
      points="12,3.2 19.8,7.5 12,11.8 4.2,7.5"
      fill="#94a3b8"
    />
    {/* Left face (mid slate-blue) */}
    <polygon
      points="4.2,7.5 12,11.8 12,20.6 4.2,16.3"
      fill="#64748b"
    />
    {/* Right face (deep bluish-grey shadow) */}
    <polygon
      points="12,11.8 19.8,7.5 19.8,16.3 12,20.6"
      fill="#475569"
    />
    {/* Spatial circuitry bevel & glowing blue-grey core seam */}
    <polyline
      points="4.2,7.5 12,11.8 19.8,7.5"
      stroke="#e2e8f0"
      strokeWidth="1.2"
    />
    <line
      x1="12"
      y1="11.8"
      x2="12"
      y2="20.6"
      stroke="#cbd5e1"
      strokeWidth="1.2"
    />
    <polygon
      points="12,5.6 15.5,7.5 12,9.4 8.5,7.5"
      fill="#38bdf8"
      fillOpacity="0.65"
    />
  </svg>
);

/**
 * Cristal Energético Azul Cristalino
 */
export const EnergyCrystalIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <polygon
      points="12,1.5 19,8 16.5,21.5 7.5,21.5 5,8"
      fill="#0284c7"
      stroke="#bae6fd"
      strokeWidth="1.3"
    />
    <polygon
      points="12,1.5 19,8 12,13"
      fill="#38bdf8"
    />
    <polygon
      points="12,1.5 5,8 12,13"
      fill="#7dd3fc"
    />
    <polygon
      points="5,8 12,13 7.5,21.5"
      fill="#0ea5e9"
    />
    <polygon
      points="19,8 12,13 16.5,21.5"
      fill="#0369a1"
    />
    <polygon
      points="12,13 16.5,21.5 7.5,21.5"
      fill="#0284c7"
    />
    <line x1="12" y1="1.5" x2="12" y2="13" stroke="#e0f2fe" strokeWidth="1.1" />
  </svg>
);

/**
 * Icono oficial del Token WBLESS en la Red Blessing (Chain ID 797966)
 */
export const WblessTokenIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <img
    src="/assets/aistudio/Blessing_dac411fc.png"
    alt="WBLESS"
    data-testid="wbless-token-icon"
    className={`${className} object-contain shrink-0 select-none pointer-events-none drop-shadow-[0_2px_6px_rgba(56,189,248,0.45)]`}
    draggable={false}
  />
);

/**
 * Custom Inline SVG Title Lockup for BLESS GALAXY
 */
export const BlessGalaxyTitleLockup: React.FC = () => (
  <svg
    viewBox="0 0 560 120"
    className="w-full max-w-[520px] h-auto select-none"
    role="img"
    aria-label="Bless Galaxy"
  >
    <defs>
      <linearGradient id="bgMetal" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="52%" stopColor="#bae6fd" />
        <stop offset="100%" stopColor="#38bdf8" />
      </linearGradient>
      <linearGradient id="bgGold" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="50%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
    </defs>

    {/* Starbase Emblem Shield Frame */}
    <polygon
      points="280,6 322,22 310,44 250,44 238,22"
      fill="#0f172a"
      stroke="#38bdf8"
      strokeWidth="2"
    />
    <circle cx="280" cy="25" r="8" fill="#38bdf8" />
    <line x1="80" y1="26" x2="225" y2="26" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.6" />
    <line x1="335" y1="26" x2="480" y2="26" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.6" />

    {/* Main Title Typography */}
    <text
      x="280"
      y="84"
      textAnchor="middle"
      fill="url(#bgMetal)"
      stroke="#090d16"
      strokeWidth="6"
      style={{
        fontFamily: '"Big Shoulders Display", sans-serif',
        fontWeight: 800,
        fontSize: '58px',
        letterSpacing: '0.12em',
        paintOrder: 'stroke fill',
      }}
    >
      BLESS GALAXY
    </text>

    {/* Subtitle */}
    <text
      x="280"
      y="110"
      textAnchor="middle"
      fill="url(#bgGold)"
      style={{
        fontFamily: '"JetBrains Mono", monospace',
        fontWeight: 700,
        fontSize: '12px',
        letterSpacing: '0.26em',
      }}
    >
      200 BASES ESTELARES · ESTRATEGIA MMO EN TIEMPO REAL
    </text>
  </svg>
);

/**
 * Icono de Trading con Velas Japonesas (Candlestick Trading Chart Icon) para el botón de Exchange en el menú.
 */
export const TradingCandlestickIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`inline-block shrink-0 select-none ${className}`}
    aria-label="Exchange Trading Candlesticks"
  >
    {/* Vela 1 (bajista / ámbar) */}
    <line x1="5" y1="4" x2="5" y2="20" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="3.2" y="8" width="3.6" height="7" rx="0.9" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1" />
    {/* Vela 2 (alcista / esmeralda) */}
    <line x1="12" y1="3" x2="12" y2="19" stroke="#10b981" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="10.2" y="6" width="3.6" height="8.5" rx="0.9" fill="#34d399" stroke="#10b981" strokeWidth="1" />
    {/* Vela 3 (alcista alta / esmeralda brillante) */}
    <line x1="19" y1="2" x2="19" y2="17" stroke="#10b981" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="17.2" y="4.5" width="3.6" height="8" rx="0.9" fill="#6ee7b7" stroke="#10b981" strokeWidth="1" />
  </svg>
);
