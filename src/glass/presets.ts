import type { GlassStyle } from './types';

export interface StylePreset {
  backgroundBottom: string;
  backgroundTop: string;
  name: string;
}

const skyPreset: StylePreset = {
  backgroundBottom: '#2563eb',
  backgroundTop: '#67e8f9',
  name: 'Sky',
};

export const presets: StylePreset[] = [
  skyPreset,
  {
    backgroundBottom: '#6d28d9',
    backgroundTop: '#c4b5fd',
    name: 'Violet',
  },
  {
    backgroundBottom: '#ea580c',
    backgroundTop: '#fcd34d',
    name: 'Sunset',
  },
  {
    backgroundBottom: '#be123c',
    backgroundTop: '#fda4af',
    name: 'Rose',
  },
  {
    backgroundBottom: '#047857',
    backgroundTop: '#6ee7b7',
    name: 'Mint',
  },
  {
    backgroundBottom: '#0e7490',
    backgroundTop: '#22d3ee',
    name: 'Ocean',
  },
  {
    backgroundBottom: '#9d174d',
    backgroundTop: '#f9a8d4',
    name: 'Flamingo',
  },
  {
    backgroundBottom: '#0f172a',
    backgroundTop: '#64748b',
    name: 'Graphite',
  },
];

export const defaultStyle: GlassStyle = {
  backgroundBottom: skyPreset.backgroundBottom,
  backgroundBottomOpacity: 1,
  backgroundGradient: true,
  backgroundTop: skyPreset.backgroundTop,
  backgroundTopOpacity: 1,
  glassIntensity: 0,
  glassTint: '#ffffff',
  glyphColor: '#ffffff',
  glyphOpacity: 1,
  glyphScale: 0.65,
  opticalAlignment: false,
  shadowBlur: 32,
  shadowOpacity: 0.5,
  shape: 'rounded',
};
