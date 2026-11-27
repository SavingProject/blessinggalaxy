import React, { useEffect, useState } from 'react';
import { resolveRenderableAssetIconUrl } from '../game/rules';

interface DynamicAssetIconProps {
  iconUrl?: string | null;
  symbol?: string;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  fallbackClassName?: string;
  testId?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'w-5 h-5',
  sm: 'w-6 h-6',
  md: 'w-7 h-7',
  lg: 'w-9 h-9',
};

/**
 * Renderiza el icono representativo de una red EVM o token a partir de una URL/URI validada,
 * con respaldo visual automático si la URL está vacía o no carga.
 */
export const DynamicAssetIcon: React.FC<DynamicAssetIconProps> = ({
  iconUrl,
  symbol = '?',
  alt,
  name,
  size,
  className,
  fallbackClassName = '',
  testId,
}) => {
  const resolvedAlt = alt || name || symbol;
  const resolvedClassName = className
    ? size
      ? `${SIZE_CLASSES[size]} ${className}`
      : className
    : size
    ? SIZE_CLASSES[size]
    : 'w-6 h-6';
  const safeSrc = resolveRenderableAssetIconUrl(iconUrl);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [safeSrc]);

  if (safeSrc && !imgFailed) {
    return (
      <img
        src={safeSrc}
        alt={resolvedAlt}
        data-testid={testId}
        onError={() => setImgFailed(true)}
        className={`${resolvedClassName} rounded-full object-cover shrink-0 bg-slate-900/80 border border-white/15`}
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    );
  }

  const initials = (symbol || '?').trim().toUpperCase().slice(0, 3) || '?';
  return (
    <span
      data-testid={testId}
      title={resolvedAlt}
      className={`${resolvedClassName} ${fallbackClassName} inline-flex items-center justify-center rounded-full shrink-0 bg-gradient-to-br from-cyan-500/35 to-indigo-600/45 border border-cyan-400/50 text-[0.6rem] font-extrabold text-white select-none`}
    >
      {initials}
    </span>
  );
};
