import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/HStack';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { type ReactElement, useMemo, useState } from 'react';

import type { GlassStyle, Glyph, OutputVariant } from '../glass/types';

import { composeIconSvg, svgToDataUrl } from '../glass/compose';
import { IconCanvas } from './IconCanvas';

type DockTone = 'dark' | 'light';

interface PreviewProps {
  className?: string;
  glyph: Glyph | null;
  style: GlassStyle;
}

const MAIN_PREVIEW_SIZE = 256;
const SHADOW_PIXEL_SIZE = 128;

const shapedVariant: OutputVariant = {
  fullBleed: false,
  safeZone: 1,
};
const maskableVariant: OutputVariant = {
  fullBleed: true,
  safeZone: 0.8,
};

interface SizeSample {
  caption: string;
  isMaskable: boolean;
  pixels: number;
}

const sizeSamples: SizeSample[] = [
  {
    caption: '64',
    isMaskable: false,
    pixels: 64,
  },
  {
    caption: '32',
    isMaskable: false,
    pixels: 32,
  },
  {
    caption: 'maskable',
    isMaskable: true,
    pixels: 64,
  },
];

export function Preview({ className, glyph, style }: PreviewProps): ReactElement {
  const [dock, setDock] = useState<DockTone>('dark');
  const shadow = useMemo(
    () => svgToDataUrl(composeIconSvg(glyph, style, shapedVariant, SHADOW_PIXEL_SIZE)),
    [glyph, style],
  );

  return (
    <Card
      aria-label="Preview"
      className={className}
    >
      <VStack
        gap={4}
        hAlign="center"
      >
        <VStack
          className={`preview-dock preview-dock-${dock}`}
          gap={6}
          hAlign="center"
          padding={8}
          width="100%"
        >
          <span className="preview-main">
            <img
              alt=""
              aria-hidden="true"
              className="preview-main-shadow"
              src={shadow}
            />
            <IconCanvas
              glyph={glyph}
              label="Icon preview"
              size={MAIN_PREVIEW_SIZE}
              style={style}
              variant={shapedVariant}
            />
          </span>
          <HStack
            gap={6}
            vAlign="end"
          >
            {sizeSamples.map((sample) => (
              <VStack
                as="figure"
                gap={1.5}
                hAlign="center"
                key={sample.caption}
              >
                <IconCanvas
                  className={sample.isMaskable ? 'preview-maskable' : undefined}
                  glyph={glyph}
                  label={sample.isMaskable ? 'Maskable preview' : `${sample.pixels} pixel preview`}
                  size={sample.pixels}
                  style={style}
                  variant={sample.isMaskable ? maskableVariant : shapedVariant}
                />
                <Text
                  as="span"
                  className="preview-caption"
                  type="supporting"
                >
                  {sample.caption}
                </Text>
              </VStack>
            ))}
          </HStack>
        </VStack>
        <SegmentedControl
          label="Preview background"
          onChange={(value) => {
            if (isDockTone(value)) {
              setDock(value);
            }
          }}
          size="sm"
          value={dock}
        >
          <SegmentedControlItem
            label="Dark"
            value="dark"
          />
          <SegmentedControlItem
            label="Light"
            value="light"
          />
        </SegmentedControl>
      </VStack>
    </Card>
  );
}

function isDockTone(value: string): value is DockTone {
  return value === 'dark' || value === 'light';
}
