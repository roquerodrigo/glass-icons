import { type ReactElement, useEffect, useRef } from 'react';

import type { GlassStyle, Glyph, OutputVariant } from '../glass/types';

import { drawSvgOnCanvas } from '../export/rasterize';
import { composeIconSvg } from '../glass/compose';

interface IconCanvasProps {
  className?: string;
  glyph: Glyph | null;
  label: string;
  size: number;
  style: GlassStyle;
  variant: OutputVariant;
}

export function IconCanvas({
  className,
  glyph,
  label,
  size,
  style,
  variant,
}: IconCanvasProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelSize = Math.round(size * (window.devicePixelRatio > 0 ? window.devicePixelRatio : 1));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    let cancelled = false;
    const svg = composeIconSvg(glyph, style, variant, pixelSize);
    const offscreen = document.createElement('canvas');
    offscreen.width = pixelSize;
    offscreen.height = pixelSize;
    drawSvgOnCanvas(svg, offscreen)
      .then(() => {
        if (cancelled) {
          return;
        }
        const context = canvas.getContext('2d');
        context?.clearRect(0, 0, pixelSize, pixelSize);
        context?.drawImage(offscreen, 0, 0);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [glyph, style, variant, pixelSize]);

  return (
    <canvas
      aria-label={label}
      className={className ? `icon-canvas ${className}` : 'icon-canvas'}
      height={pixelSize}
      ref={canvasRef}
      role="img"
      style={{ '--icon-size': `${size}px` }}
      width={pixelSize}
    />
  );
}
