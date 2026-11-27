import React, { useEffect, useRef } from 'react';
import { drawCountryFlagOnCanvas } from '../game/flags';

interface CountryFlagIconProps {
  flagId: string;
  width?: number;
  height?: number;
  className?: string;
}

export const CountryFlagIcon: React.FC<CountryFlagIconProps> = ({
  flagId,
  width = 36,
  height = 24,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    drawCountryFlagOnCanvas(ctx, flagId, width / 2, height / 2, width - 2, height - 2, {
      withMetallicFrame: false,
    });
    ctx.restore();
  }, [flagId, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: `${width}px`, height: `${height}px` }}
      className={`rounded-[3px] shadow-sm shrink-0 ${className}`}
      aria-hidden="true"
    />
  );
};
