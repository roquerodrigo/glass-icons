import { useEffect, useMemo, useState } from 'react';

import type { Catalog, CatalogIcon } from './types';

import { errorMessage } from '../errorMessage';
import { isCatalog } from './isCatalog';

export function catalogUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`;
}

export function searchIcons(
  catalog: Catalog,
  query: string,
  setFilter: null | string,
): CatalogIcon[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

  return catalog.icons.filter((icon) => {
    if (setFilter && icon.set !== setFilter) {
      return false;
    }
    const haystack = icon.title ? `${icon.name} ${icon.title.toLowerCase()}` : icon.name;

    return terms.every((term) => haystack.includes(term));
  });
}

export function useCatalog(): { catalog: Catalog | null; error: null | string } {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState<null | string>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(catalogUrl('catalog.json'))
      .then((response) => {
        if (!response.ok) {
          throw new Error(`catalog request failed with ${response.status}`);
        }

        return response.json();
      })
      .then((data: unknown) => {
        if (!isCatalog(data)) {
          throw new Error('catalog has an unexpected format');
        }
        if (!cancelled) {
          setCatalog(data);
        }
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(errorMessage(loadError));
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    catalog,
    error,
  };
}

export function useIconSearch(
  catalog: Catalog | null,
  query: string,
  setFilter: null | string,
): CatalogIcon[] {
  return useMemo(
    () => (catalog ? searchIcons(catalog, query, setFilter) : []),
    [catalog, query, setFilter],
  );
}
