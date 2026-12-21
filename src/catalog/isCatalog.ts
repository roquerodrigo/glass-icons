import type { GlyphMode } from '../glass/types';
import type { Catalog, CatalogIcon, IconSetInfo } from './types';

const glyphModes = new Set<unknown>(['color', 'fill', 'glass', 'stroke'] satisfies GlyphMode[]);

export function isCatalog(value: unknown): value is Catalog {
  return (
    isRecord(value) &&
    Array.isArray(value.icons) &&
    value.icons.every(isCatalogIcon) &&
    Array.isArray(value.sets) &&
    value.sets.every(isIconSetInfo)
  );
}

function isCatalogIcon(value: unknown): value is CatalogIcon {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.set === 'string' &&
    (value.title === undefined || typeof value.title === 'string')
  );
}

function isIconSetInfo(value: unknown): value is IconSetInfo {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.label === 'string' &&
    typeof value.license === 'string' &&
    typeof value.source === 'string' &&
    glyphModes.has(value.mode)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
