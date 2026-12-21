import { Grid } from '@astryxdesign/core/Grid';
import { ScrollableArea } from '@astryxdesign/core/ScrollableArea';
import { ToggleButton } from '@astryxdesign/core/ToggleButton';
import { VStack } from '@astryxdesign/core/VStack';
import { memo, type ReactElement, useEffect, useRef } from 'react';

import type { CatalogIcon } from '../catalog/types';

import { iconSvgUrl } from '../catalog/glyphLoader';
import { useElementWidth } from './useElementWidth';
import { useVisibleRows } from './useVisibleRows';

interface IconGridProps {
  darkTileSets: Set<string>;
  icons: CatalogIcon[];
  onSelect: (icon: CatalogIcon) => void;
  selected: CatalogIcon | null;
}

interface IconRowProps {
  columns: number;
  darkTileSets: Set<string>;
  icons: CatalogIcon[];
  onSelect: (icon: CatalogIcon) => void;
  rowHeight: number;
  rowIndex: number;
  selectedKey: null | string;
}

const MINIMUM_TILE_PIXELS = 46;
const TILE_GAP_PIXELS = 8;
const OVERSCAN_ROWS = 4;

const iconKey = (icon: CatalogIcon): string => `${icon.set}/${icon.name}`;

function gridGeometry(width: number): { columns: number; rowHeight: number } {
  const columns = Math.max(
    1,
    Math.floor((width + TILE_GAP_PIXELS) / (MINIMUM_TILE_PIXELS + TILE_GAP_PIXELS)),
  );
  const tileSize = (width - TILE_GAP_PIXELS * (columns - 1)) / columns;

  return {
    columns,
    rowHeight: tileSize + TILE_GAP_PIXELS,
  };
}

const IconRow = memo(function IconRow({
  columns,
  darkTileSets,
  icons,
  onSelect,
  rowHeight,
  rowIndex,
  selectedKey,
}: IconRowProps): ReactElement {
  return (
    <Grid
      className="icon-grid-row"
      columns={columns}
      gap={2}
      style={{ transform: `translateY(${rowIndex * rowHeight}px)` }}
    >
      {icons.slice(rowIndex * columns, (rowIndex + 1) * columns).map((icon) => (
        <ToggleButton
          className={`icon-tile ${darkTileSets.has(icon.set) ? 'icon-tile-dark' : 'icon-tile-light'}`}
          isPressed={iconKey(icon) === selectedKey}
          key={iconKey(icon)}
          label={icon.title ?? icon.name}
          onPressedChange={() => {
            onSelect(icon);
          }}
          tooltip={icon.title ?? icon.name}
        >
          <img
            alt=""
            decoding="async"
            height="28"
            loading="lazy"
            src={iconSvgUrl(icon)}
            width="28"
          />
        </ToggleButton>
      ))}
    </Grid>
  );
});

export function IconGrid({ darkTileSets, icons, onSelect, selected }: IconGridProps): ReactElement {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(contentRef);
  const { columns, rowHeight } = gridGeometry(width);
  const rowCount = width > 0 ? Math.ceil(icons.length / columns) : 0;
  const visibleRows = useVisibleRows(viewportRef, rowHeight, rowCount, OVERSCAN_ROWS);
  const rowIndexes = Array.from(
    { length: visibleRows.end - visibleRows.start },
    (_, offset) => visibleRows.start + offset,
  );
  const selectedKey = selected ? iconKey(selected) : null;

  useEffect(() => {
    viewportRef.current?.scrollTo({ top: 0 });
  }, [icons]);

  return (
    <ScrollableArea
      className="gallery-scroll"
      label="Icons"
      padding={1}
      ref={viewportRef}
    >
      <VStack
        className="icon-grid"
        height={rowCount * rowHeight}
        ref={contentRef}
      >
        {rowIndexes.map((rowIndex) => (
          <IconRow
            columns={columns}
            darkTileSets={darkTileSets}
            icons={icons}
            key={rowIndex}
            onSelect={onSelect}
            rowHeight={rowHeight}
            rowIndex={rowIndex}
            selectedKey={selectedKey}
          />
        ))}
      </VStack>
    </ScrollableArea>
  );
}
