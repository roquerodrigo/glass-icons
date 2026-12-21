import type { GlyphMode } from '../glass/types';

export interface Catalog {
  icons: CatalogIcon[];
  sets: IconSetInfo[];
}

export interface CatalogIcon {
  name: string;
  set: string;
  title?: string;
}

export interface IconSetInfo {
  id: string;
  label: string;
  license: string;
  mode: GlyphMode;
  source: string;
}
