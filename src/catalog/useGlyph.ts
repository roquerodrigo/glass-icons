import { useEffect, useState } from 'react';

import type { Glyph } from '../glass/types';
import type { Catalog, CatalogIcon } from './types';

import { errorMessage } from '../errorMessage';
import { loadGlyph } from './glyphLoader';

export function useGlyph(
  icon: CatalogIcon | null,
  catalog: Catalog | null,
): { error: null | string; glyph: Glyph | null } {
  const [glyph, setGlyph] = useState<Glyph | null>(null);
  const [error, setError] = useState<null | string>(null);

  useEffect(() => {
    if (!catalog || !icon) {
      return;
    }
    let cancelled = false;
    loadGlyph(icon, catalog)
      .then((loaded) => {
        if (!cancelled) {
          setGlyph(loaded);
        }
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(errorMessage(loadError));
        }
      });

    return () => {
      cancelled = true;
      setError(null);
    };
  }, [catalog, icon]);

  return {
    error,
    glyph,
  };
}
