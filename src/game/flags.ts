export type FlagPatternType =
  | 'h3'
  | 'v3'
  | 'h2'
  | 'v2'
  | 'dominican'
  | 'usa'
  | 'brazil'
  | 'chile'
  | 'cuba_pr'
  | 'colombia'
  | 'spain'
  | 'uk'
  | 'nordic'
  | 'cross'
  | 'japan'
  | 'korea'
  | 'jamaica'
  | 'uruguay'
  | 'costa_rica'
  | 'panama'
  | 'greece'
  | 'israel'
  | 'turkey';

export type FlagEmblemType =
  | 'none'
  | 'sun'
  | 'star'
  | 'coat'
  | 'maple'
  | 'eagle'
  | 'david'
  | 'crescent'
  | 'circle';

export interface CountryFlagSpec {
  id: string;
  name: string;
  region: string;
  pattern: FlagPatternType;
  colors: string[];
  emblem?: FlagEmblemType;
  emblemColor?: string;
}

export const COUNTRY_FLAGS: CountryFlagSpec[] = [
  { id: 'ar', name: 'Argentina', region: 'América', pattern: 'h3', colors: ['#74acdf', '#ffffff', '#74acdf'], emblem: 'sun', emblemColor: '#f6b40e' },
  { id: 'bo', name: 'Bolivia', region: 'América', pattern: 'h3', colors: ['#d52b1e', '#f9e300', '#007934'], emblem: 'coat', emblemColor: '#d52b1e' },
  { id: 'br', name: 'Brasil', region: 'América', pattern: 'brazil', colors: ['#009c3b', '#ffdf00', '#002776'] },
  { id: 'ca', name: 'Canadá', region: 'América', pattern: 'v3', colors: ['#ff0000', '#ffffff', '#ff0000'], emblem: 'maple', emblemColor: '#ff0000' },
  { id: 'cl', name: 'Chile', region: 'América', pattern: 'chile', colors: ['#ffffff', '#d52b1e', '#0039a6'] },
  { id: 'co', name: 'Colombia', region: 'América', pattern: 'colombia', colors: ['#fcd116', '#003893', '#ce1126'] },
  { id: 'cr', name: 'Costa Rica', region: 'América', pattern: 'costa_rica', colors: ['#002b7f', '#ffffff', '#ce1126'] },
  { id: 'cu', name: 'Cuba', region: 'América', pattern: 'cuba_pr', colors: ['#002a8f', '#ffffff', '#cb1515'] },
  { id: 'do', name: 'República Dominicana', region: 'América', pattern: 'dominican', colors: ['#002d62', '#ce1126', '#ffffff'], emblem: 'coat', emblemColor: '#10b981' },
  { id: 'ec', name: 'Ecuador', region: 'América', pattern: 'colombia', colors: ['#ffdd00', '#034ea2', '#ed1c24'], emblem: 'coat', emblemColor: '#854d0e' },
  { id: 'sv', name: 'El Salvador', region: 'América', pattern: 'h3', colors: ['#0f47af', '#ffffff', '#0f47af'], emblem: 'coat', emblemColor: '#eab308' },
  { id: 'us', name: 'Estados Unidos', region: 'América', pattern: 'usa', colors: ['#b22234', '#ffffff', '#3c3b6e'] },
  { id: 'gt', name: 'Guatemala', region: 'América', pattern: 'v3', colors: ['#4997d0', '#ffffff', '#4997d0'], emblem: 'coat', emblemColor: '#16a34a' },
  { id: 'ht', name: 'Haití', region: 'América', pattern: 'h2', colors: ['#00209f', '#d21034'], emblem: 'coat', emblemColor: '#ffffff' },
  { id: 'hn', name: 'Honduras', region: 'América', pattern: 'h3', colors: ['#00bce4', '#ffffff', '#00bce4'], emblem: 'star', emblemColor: '#00bce4' },
  { id: 'jm', name: 'Jamaica', region: 'América', pattern: 'jamaica', colors: ['#009b3a', '#000000', '#fed100'] },
  { id: 'mx', name: 'México', region: 'América', pattern: 'v3', colors: ['#006847', '#ffffff', '#ce1126'], emblem: 'eagle', emblemColor: '#854d0e' },
  { id: 'ni', name: 'Nicaragua', region: 'América', pattern: 'h3', colors: ['#0067c6', '#ffffff', '#0067c6'], emblem: 'coat', emblemColor: '#eab308' },
  { id: 'pa', name: 'Panamá', region: 'América', pattern: 'panama', colors: ['#ffffff', '#d21034', '#005293'] },
  { id: 'py', name: 'Paraguay', region: 'América', pattern: 'h3', colors: ['#d52b1e', '#ffffff', '#0038a8'], emblem: 'coat', emblemColor: '#eab308' },
  { id: 'pe', name: 'Perú', region: 'América', pattern: 'v3', colors: ['#d91023', '#ffffff', '#d91023'], emblem: 'coat', emblemColor: '#15803d' },
  { id: 'pr', name: 'Puerto Rico', region: 'América', pattern: 'cuba_pr', colors: ['#ed0000', '#ffffff', '#0050f0'] },
  { id: 'uy', name: 'Uruguay', region: 'América', pattern: 'uruguay', colors: ['#ffffff', '#0038a8', '#fcd116'] },
  { id: 've', name: 'Venezuela', region: 'América', pattern: 'h3', colors: ['#ffcc00', '#00247d', '#cf142b'], emblem: 'star', emblemColor: '#ffffff' },

  { id: 'de', name: 'Alemania', region: 'Europa', pattern: 'h3', colors: ['#000000', '#dd0000', '#ffce00'] },
  { id: 'at', name: 'Austria', region: 'Europa', pattern: 'h3', colors: ['#ed2939', '#ffffff', '#ed2939'] },
  { id: 'be', name: 'Bélgica', region: 'Europa', pattern: 'v3', colors: ['#000000', '#fae042', '#ed2939'] },
  { id: 'dk', name: 'Dinamarca', region: 'Europa', pattern: 'nordic', colors: ['#c8102e', '#ffffff'] },
  { id: 'es', name: 'España', region: 'Europa', pattern: 'spain', colors: ['#aa151b', '#f1bf00', '#aa151b'], emblem: 'coat', emblemColor: '#aa151b' },
  { id: 'fi', name: 'Finlandia', region: 'Europa', pattern: 'nordic', colors: ['#ffffff', '#002f6c'] },
  { id: 'fr', name: 'Francia', region: 'Europa', pattern: 'v3', colors: ['#002395', '#ffffff', '#ed2939'] },
  { id: 'gr', name: 'Grecia', region: 'Europa', pattern: 'greece', colors: ['#0d5eaf', '#ffffff'] },
  { id: 'ie', name: 'Irlanda', region: 'Europa', pattern: 'v3', colors: ['#169b62', '#ffffff', '#ff883e'] },
  { id: 'it', name: 'Italia', region: 'Europa', pattern: 'v3', colors: ['#009246', '#ffffff', '#ce2b37'] },
  { id: 'no', name: 'Noruega', region: 'Europa', pattern: 'nordic', colors: ['#ba0c2f', '#00205b', '#ffffff'] },
  { id: 'nl', name: 'Países Bajos', region: 'Europa', pattern: 'h3', colors: ['#ae1c28', '#ffffff', '#21468b'] },
  { id: 'pl', name: 'Polonia', region: 'Europa', pattern: 'h2', colors: ['#ffffff', '#dc143c'] },
  { id: 'pt', name: 'Portugal', region: 'Europa', pattern: 'v2', colors: ['#006600', '#ff0000'], emblem: 'coat', emblemColor: '#ffcc00' },
  { id: 'gb', name: 'Reino Unido', region: 'Europa', pattern: 'uk', colors: ['#012169', '#ffffff', '#c8102e'] },
  { id: 'ro', name: 'Rumania', region: 'Europa', pattern: 'v3', colors: ['#002b7f', '#fcd116', '#ce1126'] },
  { id: 'se', name: 'Suecia', region: 'Europa', pattern: 'nordic', colors: ['#006aa7', '#fecc02'] },
  { id: 'ch', name: 'Suiza', region: 'Europa', pattern: 'cross', colors: ['#da291c', '#ffffff'] },
  { id: 'tr', name: 'Turquía', region: 'Europa/Asia', pattern: 'turkey', colors: ['#e30a17', '#ffffff'] },
  { id: 'ua', name: 'Ucrania', region: 'Europa', pattern: 'h2', colors: ['#005bbb', '#ffd500'] },

  { id: 'sa', name: 'Arabia Saudita', region: 'Asia', pattern: 'h2', colors: ['#006c35', '#006c35'], emblem: 'star', emblemColor: '#ffffff' },
  { id: 'au', name: 'Australia', region: 'Oceanía', pattern: 'uk', colors: ['#00008b', '#ffffff', '#ff0000'], emblem: 'star', emblemColor: '#ffffff' },
  { id: 'cn', name: 'China', region: 'Asia', pattern: 'h2', colors: ['#ee1c25', '#ee1c25'], emblem: 'star', emblemColor: '#ffff00' },
  { id: 'kr', name: 'Corea del Sur', region: 'Asia', pattern: 'korea', colors: ['#ffffff', '#cd2e3a', '#0047a0', '#000000'] },
  { id: 'eg', name: 'Egipto', region: 'África', pattern: 'h3', colors: ['#ce1126', '#ffffff', '#000000'], emblem: 'eagle', emblemColor: '#c09300' },
  { id: 'ae', name: 'Emiratos Árabes Unidos', region: 'Asia', pattern: 'h3', colors: ['#00732f', '#ffffff', '#000000'], emblem: 'coat', emblemColor: '#ff0000' },
  { id: 'ph', name: 'Filipinas', region: 'Asia', pattern: 'cuba_pr', colors: ['#0038a8', '#ce1126', '#ffffff'], emblem: 'sun', emblemColor: '#fcd116' },
  { id: 'in', name: 'India', region: 'Asia', pattern: 'h3', colors: ['#ff9933', '#ffffff', '#138808'], emblem: 'circle', emblemColor: '#000080' },
  { id: 'id', name: 'Indonesia', region: 'Asia', pattern: 'h2', colors: ['#ff0000', '#ffffff'] },
  { id: 'il', name: 'Israel', region: 'Asia', pattern: 'israel', colors: ['#ffffff', '#0038b8'] },
  { id: 'jp', name: 'Japón', region: 'Asia', pattern: 'japan', colors: ['#ffffff', '#bc002d'] },
  { id: 'ma', name: 'Marruecos', region: 'África', pattern: 'h2', colors: ['#c1272d', '#c1272d'], emblem: 'star', emblemColor: '#006233' },
  { id: 'ng', name: 'Nigeria', region: 'África', pattern: 'v3', colors: ['#008751', '#ffffff', '#008751'] },
  { id: 'nz', name: 'Nueva Zelanda', region: 'Oceanía', pattern: 'uk', colors: ['#00247d', '#ffffff', '#cc142b'] },
  { id: 'za', name: 'Sudáfrica', region: 'África', pattern: 'jamaica', colors: ['#007749', '#ffb81c', '#de3831'] },
  { id: 'th', name: 'Tailandia', region: 'Asia', pattern: 'costa_rica', colors: ['#a51931', '#f4f5f8', '#2d2a4a'] },
  { id: 'vn', name: 'Vietnam', region: 'Asia', pattern: 'h2', colors: ['#da251d', '#da251d'], emblem: 'star', emblemColor: '#ffff00' },
];

export const COUNTRY_FLAG_MAP: Record<string, CountryFlagSpec> = Object.fromEntries(
  COUNTRY_FLAGS.map((f) => [f.id, f])
);

export function getCountryFlagById(flagId: string | null | undefined): CountryFlagSpec | null {
  if (!flagId) return null;
  return COUNTRY_FLAG_MAP[flagId] || null;
}

/**
 * Draws a country flag inside the rectangle [x - width/2, y - height/2, width, height]
 * on any HTML5 Canvas context. Used for both Star Base adhered banners and Ship hull insignias.
 */
export function drawCountryFlagOnCanvas(
  ctx: CanvasRenderingContext2D,
  flagId: string | null | undefined,
  centerX: number,
  centerY: number,
  width: number,
  height: number,
  options?: {
    withMetallicFrame?: boolean;
    surfaceAdhered?: boolean;
    alpha?: number;
  }
): void {
  const spec = getCountryFlagById(flagId);
  if (!spec) return;

  const w = Math.max(3, width);
  const h = Math.max(2.2, height);
  const x0 = centerX - w / 2;
  const y0 = centerY - h / 2;
  const isSurfaceAdhered = options?.surfaceAdhered ?? Boolean(options?.withMetallicFrame);

  ctx.save();
  if (typeof options?.alpha === 'number') {
    ctx.globalAlpha *= options.alpha;
  } else if (isSurfaceAdhered) {
    ctx.globalAlpha *= 0.87;
  }

  // Clip interior to flush rounded hull-decal bounds (no raised box or drop shadow)
  const cornerRad = isSurfaceAdhered ? Math.max(1, Math.min(w, h) * 0.14) : 0;
  ctx.beginPath();
  if (cornerRad > 0 && typeof ctx.roundRect === 'function') {
    ctx.roundRect(x0, y0, w, h, cornerRad);
  } else {
    ctx.rect(x0, y0, w, h);
  }
  ctx.clip();

  const c0 = spec.colors[0] || '#ffffff';
  const c1 = spec.colors[1] || '#003893';
  const c2 = spec.colors[2] || '#ce1126';

  switch (spec.pattern) {
    case 'h2': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h / 2);
      ctx.fillStyle = c1;
      ctx.fillRect(x0, y0 + h / 2, w, h / 2);
      break;
    }
    case 'v2': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w * 0.4, h);
      ctx.fillStyle = c1;
      ctx.fillRect(x0 + w * 0.4, y0, w * 0.6, h);
      break;
    }
    case 'h3': {
      const sh = h / 3;
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, sh + 0.4);
      ctx.fillStyle = c1;
      ctx.fillRect(x0, y0 + sh, w, sh + 0.4);
      ctx.fillStyle = c2;
      ctx.fillRect(x0, y0 + sh * 2, w, sh);
      if (spec.id === 'ae') {
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(x0, y0, w * 0.26, h);
      }
      break;
    }
    case 'colombia': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h * 0.5);
      ctx.fillStyle = c1;
      ctx.fillRect(x0, y0 + h * 0.5, w, h * 0.25);
      ctx.fillStyle = c2;
      ctx.fillRect(x0, y0 + h * 0.75, w, h * 0.25);
      break;
    }
    case 'spain': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h * 0.25);
      ctx.fillStyle = c1;
      ctx.fillRect(x0, y0 + h * 0.25, w, h * 0.5);
      ctx.fillStyle = c2;
      ctx.fillRect(x0, y0 + h * 0.75, w, h * 0.25);
      break;
    }
    case 'costa_rica': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      ctx.fillStyle = c1;
      ctx.fillRect(x0, y0 + h * 0.16, w, h * 0.68);
      ctx.fillStyle = c2;
      ctx.fillRect(x0, y0 + h * 0.34, w, h * 0.32);
      break;
    }
    case 'v3': {
      const sw = w / 3;
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, sw + 0.4, h);
      ctx.fillStyle = c1;
      ctx.fillRect(x0 + sw, y0, sw + 0.4, h);
      ctx.fillStyle = c2;
      ctx.fillRect(x0 + sw * 2, y0, sw, h);
      break;
    }
    case 'dominican': {
      // Dominican Republic: Blue/Red quarters separated by a centered white cross & coat of arms
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x0, y0, w, h);
      const cw = w * 0.41;
      const ch = h * 0.39;
      // Top-left Blue, Top-right Red
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, cw, ch);
      ctx.fillStyle = c1;
      ctx.fillRect(x0 + w - cw, y0, cw, ch);
      // Bottom-left Red, Bottom-right Blue
      ctx.fillStyle = c1;
      ctx.fillRect(x0, y0 + h - ch, cw, ch);
      ctx.fillStyle = c0;
      ctx.fillRect(x0 + w - cw, y0 + h - ch, cw, ch);
      break;
    }
    case 'usa': {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x0, y0, w, h);
      const stripeH = h / 7;
      ctx.fillStyle = c0;
      for (let s = 0; s < 7; s += 2) {
        ctx.fillRect(x0, y0 + s * stripeH, w, stripeH);
      }
      ctx.fillStyle = c2;
      ctx.fillRect(x0, y0, w * 0.45, h * 0.54);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x0 + w * 0.14, y0 + h * 0.18, Math.max(0.7, w * 0.035), 0, Math.PI * 2);
      ctx.arc(x0 + w * 0.3, y0 + h * 0.18, Math.max(0.7, w * 0.035), 0, Math.PI * 2);
      ctx.arc(x0 + w * 0.22, y0 + h * 0.34, Math.max(0.7, w * 0.035), 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'brazil': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(centerX, y0 + h * 0.12);
      ctx.lineTo(x0 + w * 0.88, centerY);
      ctx.lineTo(centerX, y0 + h * 0.88);
      ctx.lineTo(x0 + w * 0.12, centerY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, Math.min(w, h) * 0.23, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'chile': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h * 0.5);
      ctx.fillStyle = c1;
      ctx.fillRect(x0, y0 + h * 0.5, w, h * 0.5);
      ctx.fillStyle = c2;
      ctx.fillRect(x0, y0, w * 0.36, h * 0.5);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x0 + w * 0.18, y0 + h * 0.25, Math.max(1, h * 0.11), 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'cuba_pr': {
      const sh = h / 5;
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 === 0 ? c0 : c1;
        ctx.fillRect(x0, y0 + i * sh, w, sh + 0.3);
      }
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + w * 0.46, centerY);
      ctx.lineTo(x0, y0 + h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = spec.emblemColor || '#ffffff';
      ctx.beginPath();
      ctx.arc(x0 + w * 0.16, centerY, Math.max(1, h * 0.11), 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'panama': {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x0, y0, w, h);
      ctx.fillStyle = c1;
      ctx.fillRect(centerX, y0, w / 2, h / 2);
      ctx.fillStyle = c2;
      ctx.fillRect(x0, centerY, w / 2, h / 2);
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(x0 + w * 0.25, y0 + h * 0.25, Math.max(0.9, h * 0.09), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(x0 + w * 0.75, y0 + h * 0.75, Math.max(0.9, h * 0.09), 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'uruguay': {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x0, y0, w, h);
      const sh = h / 9;
      ctx.fillStyle = c1;
      for (let i = 1; i < 9; i += 2) {
        ctx.fillRect(x0, y0 + i * sh, w, sh);
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x0, y0, w * 0.38, h * 0.55);
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(x0 + w * 0.19, y0 + h * 0.27, Math.max(1.2, h * 0.14), 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'uk': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      ctx.strokeStyle = c1;
      ctx.lineWidth = Math.max(1.4, h * 0.22);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + w, y0 + h);
      ctx.moveTo(x0 + w, y0);
      ctx.lineTo(x0, y0 + h);
      ctx.stroke();

      ctx.fillStyle = c1;
      ctx.fillRect(x0, centerY - h * 0.16, w, h * 0.32);
      ctx.fillRect(centerX - w * 0.11, y0, w * 0.22, h);

      ctx.fillStyle = c2;
      ctx.fillRect(x0, centerY - h * 0.09, w, h * 0.18);
      ctx.fillRect(centerX - w * 0.06, y0, w * 0.12, h);
      break;
    }
    case 'nordic': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      ctx.fillStyle = c1;
      ctx.fillRect(x0, centerY - h * 0.11, w, h * 0.22);
      ctx.fillRect(x0 + w * 0.28, y0, w * 0.14, h);
      break;
    }
    case 'cross': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      ctx.fillStyle = c1;
      ctx.fillRect(centerX - w * 0.22, centerY - h * 0.09, w * 0.44, h * 0.18);
      ctx.fillRect(centerX - w * 0.07, centerY - h * 0.3, w * 0.14, h * 0.6);
      break;
    }
    case 'japan': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(centerX, centerY, Math.min(w, h) * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'korea': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      const r = Math.min(w, h) * 0.26;
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(centerX, centerY, r, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, r, 0, Math.PI);
      ctx.fill();
      break;
    }
    case 'jamaica': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(centerX, centerY);
      ctx.lineTo(x0, y0 + h);
      ctx.moveTo(x0 + w, y0);
      ctx.lineTo(centerX, centerY);
      ctx.lineTo(x0 + w, y0 + h);
      ctx.fill();
      ctx.strokeStyle = c2;
      ctx.lineWidth = Math.max(1.2, h * 0.16);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + w, y0 + h);
      ctx.moveTo(x0 + w, y0);
      ctx.lineTo(x0, y0 + h);
      ctx.stroke();
      break;
    }
    case 'greece': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      const sh = h / 9;
      ctx.fillStyle = c1;
      for (let i = 1; i < 9; i += 2) {
        ctx.fillRect(x0, y0 + i * sh, w, sh);
      }
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w * 0.4, h * 0.55);
      ctx.fillStyle = c1;
      ctx.fillRect(x0, y0 + h * 0.22, w * 0.4, h * 0.11);
      ctx.fillRect(x0 + w * 0.15, y0, w * 0.1, h * 0.55);
      break;
    }
    case 'israel': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      ctx.fillStyle = c1;
      ctx.fillRect(x0, y0 + h * 0.1, w, h * 0.14);
      ctx.fillRect(x0, y0 + h * 0.76, w, h * 0.14);
      ctx.strokeStyle = c1;
      ctx.lineWidth = Math.max(0.9, h * 0.08);
      ctx.beginPath();
      ctx.arc(centerX, centerY, Math.min(w, h) * 0.17, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'turkey': {
      ctx.fillStyle = c0;
      ctx.fillRect(x0, y0, w, h);
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(centerX - w * 0.06, centerY, Math.min(w, h) * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c0;
      ctx.beginPath();
      ctx.arc(centerX, centerY, Math.min(w, h) * 0.19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(centerX + w * 0.14, centerY, Math.min(w, h) * 0.08, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  // Center Emblem (Sun, Coat of Arms, Maple Leaf, Eagle, Star)
  if (spec.emblem && spec.emblem !== 'none') {
    const embX =
      spec.pattern === 'spain' || spec.pattern === 'v2'
        ? x0 + w * 0.36
        : centerX;
    const embR = Math.max(1.1, Math.min(w, h) * 0.16);
    ctx.fillStyle = spec.emblemColor || '#fbbf24';
    ctx.beginPath();
    ctx.arc(embX, centerY, embR, 0, Math.PI * 2);
    ctx.fill();
    if (spec.emblem === 'coat' || spec.emblem === 'eagle') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(0.6, embR * 0.35);
      ctx.stroke();
    }
  }

  // Surface integration pass so the flag looks painted/adhered directly into the armor surface
  if (isSurfaceAdhered) {
    const surfGrad = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h);
    surfGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    surfGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
    surfGrad.addColorStop(1, 'rgba(2, 6, 23, 0.34)');
    ctx.fillStyle = surfGrad;
    ctx.fillRect(x0, y0, w, h);

    // Subtle armor panel seam line across the stenciled surface
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.lineWidth = Math.max(0.4, h * 0.04);
    ctx.beginPath();
    ctx.moveTo(x0, centerY);
    ctx.lineTo(x0 + w, centerY);
    ctx.stroke();

    // Flush stencil edge (dark hull seam instead of raised bright border)
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = Math.max(0.6, w * 0.035);
    if (cornerRad > 0 && typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x0, y0, w, h, cornerRad);
      ctx.stroke();
    } else {
      ctx.strokeRect(x0, y0, w, h);
    }
  } else {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = Math.max(0.6, w * 0.03);
    ctx.strokeRect(x0, y0, w, h);
  }

  ctx.restore();
}
