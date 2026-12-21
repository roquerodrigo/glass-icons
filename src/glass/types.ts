export interface GlassStyle {
  backgroundBottom: string;
  backgroundBottomOpacity: number;
  backgroundGradient: boolean;
  backgroundTop: string;
  backgroundTopOpacity: number;
  glassIntensity: number;
  glassTint: string;
  glyphColor: string;
  glyphOpacity: number;
  glyphScale: number;
  opticalAlignment: boolean;
  shadowBlur: number;
  shadowOpacity: number;
  shape: IconShape;
}

export interface Glyph {
  markup: string;
  mode: GlyphMode;
  opticalCenter: null | { x: number; y: number };
  viewBox: string;
}

export type GlyphMode = 'color' | 'fill' | 'glass' | 'stroke';

export type IconShape = 'circle' | 'rounded' | 'square' | 'squircle';

export interface OutputVariant {
  fullBleed: boolean;
  safeZone: number;
}
