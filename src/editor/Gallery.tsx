import { Card } from '@astryxdesign/core/Card';
import {
  Selector,
  type SelectorOptionData,
  type SelectorOptionType,
} from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { type ReactElement, useMemo, useState } from 'react';

import type { Catalog, CatalogIcon, IconSetInfo } from '../catalog/types';

import { useIconSearch } from '../catalog/useCatalog';
import { IconGrid } from './IconGrid';

interface GalleryProps {
  catalog: Catalog;
  className?: string;
  onSelect: (icon: CatalogIcon) => void;
  selected: CatalogIcon | null;
}

const ALL_SETS = 'all';

export function Gallery({ catalog, className, onSelect, selected }: GalleryProps): ReactElement {
  const [query, setQuery] = useState('');
  const [setFilter, setSetFilter] = useState<null | string>(null);
  const results = useIconSearch(catalog, query, setFilter);
  const setOptions = useMemo(() => buildSetOptions(catalog), [catalog]);
  const darkTileSets = useMemo(
    () => new Set(catalog.sets.filter((set) => set.mode === 'glass').map((set) => set.id)),
    [catalog],
  );

  return (
    <Card
      aria-label="Icon gallery"
      className={className}
    >
      <VStack gap={3}>
        <TextInput
          hasClear
          isLabelHidden
          label="Search icons"
          onChange={setQuery}
          placeholder={`Search ${catalog.icons.length.toLocaleString('en-US')} icons`}
          startIcon="search"
          type="search"
          value={query}
        />
        <Selector
          isLabelHidden
          label="Icon set"
          onChange={(value) => {
            setSetFilter(value === ALL_SETS ? null : value);
          }}
          options={setOptions}
          presentation="adaptive"
          value={setFilter ?? ALL_SETS}
        />
        <IconGrid
          darkTileSets={darkTileSets}
          icons={results}
          onSelect={onSelect}
          selected={selected}
        />
        {results.length > 0 && (
          <Text
            color="secondary"
            type="supporting"
          >
            {results.length.toLocaleString('en-US')} {results.length === 1 ? 'icon' : 'icons'}
          </Text>
        )}
        {results.length === 0 && (
          <Text
            color="secondary"
            type="supporting"
          >
            No icon matches this search. Try another term or clear the set filter.
          </Text>
        )}
      </VStack>
    </Card>
  );
}

function buildSetOptions(catalog: Catalog): SelectorOptionType[] {
  const iconCounts = new Map<string, number>();
  for (const icon of catalog.icons) {
    iconCounts.set(icon.set, (iconCounts.get(icon.set) ?? 0) + 1);
  }
  const toOption = (set: IconSetInfo): SelectorOptionData => ({
    description: `${(iconCounts.get(set.id) ?? 0).toLocaleString('en-US')} icons · ${set.license}`,
    label: set.label,
    value: set.id,
  });
  const isColorSet = (set: IconSetInfo): boolean => set.mode === 'glass' || set.mode === 'color';

  return [
    {
      description: `${catalog.icons.length.toLocaleString('en-US')} icons`,
      label: 'All sets',
      value: ALL_SETS,
    },
    {
      options: catalog.sets.filter(isColorSet).map(toOption),
      title: 'Color',
      type: 'section',
    },
    {
      options: catalog.sets.filter((set) => !isColorSet(set)).map(toOption),
      title: 'Monochrome',
      type: 'section',
    },
  ];
}
