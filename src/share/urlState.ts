import type { GlassStyle, IconShape } from '../glass/types';

import { defaultStyle } from '../glass/presets';

export interface SharedIcon {
  name: string;
  set: string;
}

export interface SharedState {
  icon: null | SharedIcon;
  style: GlassStyle;
}

const shapes = new Set<string>(['circle', 'rounded', 'square', 'squircle'] satisfies IconShape[]);

export function buildShareQuery(icon: SharedIcon, style: GlassStyle): string {
  const params = new URLSearchParams([
    ['icon', `${icon.set}/${icon.name}`],
    ['bg1', style.backgroundTop.slice(1)],
    ['bg2', style.backgroundBottom.slice(1)],
    ['color', style.glyphColor.slice(1)],
    ['tint', style.glassTint.slice(1)],
    ['size', String(style.glyphScale)],
    ['glass', String(style.glassIntensity)],
    ['shadow', String(style.shadowOpacity)],
    ['blur', String(style.shadowBlur)],
    ['shape', style.shape],
  ]);

  if (style.opticalAlignment) {
    params.set('optical', '1');
  }
  if (!style.backgroundGradient) {
    params.set('gradient', '0');
  }
  if (style.backgroundTopOpacity < 1) {
    params.set('bg1a', String(style.backgroundTopOpacity));
  }
  if (style.backgroundBottomOpacity < 1) {
    params.set('bg2a', String(style.backgroundBottomOpacity));
  }
  if (style.glyphOpacity < 1) {
    params.set('glypha', String(style.glyphOpacity));
  }

  return params.toString();
}

export function readSharedState(search: string): SharedState {
  const params = new URLSearchParams(search);
  const shapeParam = params.get('shape');

  return {
    icon: parseIcon(params.get('icon')),
    style: {
      backgroundBottom: parseColor(params.get('bg2'), defaultStyle.backgroundBottom),
      backgroundBottomOpacity: parseFraction(
        params.get('bg2a'),
        0,
        1,
        defaultStyle.backgroundBottomOpacity,
      ),
      backgroundGradient: params.get('gradient') !== '0',
      backgroundTop: parseColor(params.get('bg1'), defaultStyle.backgroundTop),
      backgroundTopOpacity: parseFraction(
        params.get('bg1a'),
        0,
        1,
        defaultStyle.backgroundTopOpacity,
      ),
      glassIntensity: parseFraction(params.get('glass'), 0, 1, defaultStyle.glassIntensity),
      glassTint: parseColor(params.get('tint'), defaultStyle.glassTint),
      glyphColor: parseColor(params.get('color'), defaultStyle.glyphColor),
      glyphOpacity: parseFraction(params.get('glypha'), 0, 1, defaultStyle.glyphOpacity),
      glyphScale: parseFraction(params.get('size'), 0.35, 0.8, defaultStyle.glyphScale),
      opticalAlignment: params.get('optical') === '1',
      shadowBlur: parseFraction(params.get('blur'), 0, 32, defaultStyle.shadowBlur),
      shadowOpacity: parseFraction(params.get('shadow'), 0, 1, defaultStyle.shadowOpacity),
      shape: shapeParam && isIconShape(shapeParam) ? shapeParam : defaultStyle.shape,
    },
  };
}

export function syncUrl(icon: SharedIcon, style: GlassStyle): void {
  const query = buildShareQuery(icon, style);
  window.history.replaceState(null, '', `${window.location.pathname}?${query}`);
}

function isIconShape(value: string): value is IconShape {
  return shapes.has(value);
}

function parseColor(value: null | string, fallback: string): string {
  return value && /^[0-9a-f]{6}$/i.test(value) ? `#${value.toLowerCase()}` : fallback;
}

function parseFraction(
  value: null | string,
  minimum: number,
  maximum: number,
  fallback: number,
): number {
  const parsed = Number(value);
  if (value === null || Number.isNaN(parsed)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, parsed));
}

function parseIcon(value: null | string): null | SharedIcon {
  const [, set, name] = value?.match(/^([\w-]+)\/([\w.-]+)$/) ?? [];

  return set && name
    ? {
        name,
        set,
      }
    : null;
}
