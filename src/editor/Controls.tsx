import type { ReactElement, ReactNode } from 'react';

import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/HStack';
import { Slider } from '@astryxdesign/core/Slider';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import { ToggleButton } from '@astryxdesign/core/ToggleButton';
import { VStack } from '@astryxdesign/core/VStack';

import type { GlassStyle, GlyphMode, IconShape } from '../glass/types';

import { backgroundFill } from '../glass/background';
import { presets } from '../glass/presets';
import { ColorField } from './ColorField';

interface ControlsProps {
  className?: string;
  glyphMode: GlyphMode | null;
  onChange: (style: GlassStyle) => void;
  style: GlassStyle;
}

const shapes: { id: IconShape; label: string }[] = [
  {
    id: 'squircle',
    label: 'Squircle',
  },
  {
    id: 'circle',
    label: 'Circle',
  },
  {
    id: 'rounded',
    label: 'Rounded',
  },
  {
    id: 'square',
    label: 'Square',
  },
];

const formatPercent = (value: number): string => `${Math.round(value * 100)}%`;

interface ControlGroupProps {
  patch: (changes: Partial<GlassStyle>) => void;
  style: GlassStyle;
}

interface GlyphControlsProps extends ControlGroupProps {
  glyphMode: GlyphMode | null;
}

export function Controls({ className, glyphMode, onChange, style }: ControlsProps): ReactElement {
  const patch = (changes: Partial<GlassStyle>): void => {
    onChange({
      ...style,
      ...changes,
    });
  };

  return (
    <Card
      aria-label="Style controls"
      className={className}
    >
      <VStack gap={5}>
        <PresetsControls
          patch={patch}
          style={style}
        />

        <BackgroundControls
          patch={patch}
          style={style}
        />

        <GlyphControls
          glyphMode={glyphMode}
          patch={patch}
          style={style}
        />

        <GlassControls
          patch={patch}
          style={style}
        />

        <ShadowControls
          patch={patch}
          style={style}
        />

        <ShapeControls
          patch={patch}
          style={style}
        />
      </VStack>
    </Card>
  );
}

function BackgroundControls({ patch, style }: ControlGroupProps): ReactElement {
  return (
    <ControlGroup title="Background">
      <Switch
        label="Gradient"
        onChange={(backgroundGradient) => {
          patch({ backgroundGradient });
        }}
        value={style.backgroundGradient}
      />
      {style.backgroundGradient ? (
        <VStack gap={3}>
          <ColorField
            label="Top"
            onChange={(backgroundTop) => {
              patch({ backgroundTop });
            }}
            onOpacityChange={(backgroundTopOpacity) => {
              patch({ backgroundTopOpacity });
            }}
            opacity={style.backgroundTopOpacity}
            value={style.backgroundTop}
          />
          <ColorField
            label="Bottom"
            onChange={(backgroundBottom) => {
              patch({ backgroundBottom });
            }}
            onOpacityChange={(backgroundBottomOpacity) => {
              patch({ backgroundBottomOpacity });
            }}
            opacity={style.backgroundBottomOpacity}
            value={style.backgroundBottom}
          />
        </VStack>
      ) : (
        <ColorField
          label="Color"
          onChange={(backgroundBottom) => {
            patch({ backgroundBottom });
          }}
          onOpacityChange={(backgroundBottomOpacity) => {
            patch({ backgroundBottomOpacity });
          }}
          opacity={style.backgroundBottomOpacity}
          value={style.backgroundBottom}
        />
      )}
    </ControlGroup>
  );
}

function ControlGroup({ children, title }: { children: ReactNode; title: string }): ReactElement {
  return (
    <VStack gap={2}>
      <Text
        color="secondary"
        type="label"
      >
        {title}
      </Text>
      {children}
    </VStack>
  );
}

function GlassControls({ patch, style }: ControlGroupProps): ReactElement {
  return (
    <ControlGroup title="Glass">
      <Slider
        formatValue={formatPercent}
        label="Intensity"
        max={1}
        min={0}
        onChange={(glassIntensity: number) => {
          patch({ glassIntensity });
        }}
        step={0.05}
        value={style.glassIntensity}
        valueDisplay="text"
      />
    </ControlGroup>
  );
}

function GlyphControls({ glyphMode, patch, style }: GlyphControlsProps): ReactElement {
  return (
    <ControlGroup title="Glyph">
      <GlyphPaintField
        glyphMode={glyphMode}
        patch={patch}
        style={style}
      />
      <Slider
        formatValue={formatPercent}
        label="Size"
        max={0.8}
        min={0.35}
        onChange={(glyphScale: number) => {
          patch({ glyphScale });
        }}
        step={0.01}
        value={style.glyphScale}
        valueDisplay="text"
      />
      <Switch
        description="Center by the glyph's visual mass instead of its bounding box"
        label="Optical centering"
        onChange={(opticalAlignment) => {
          patch({ opticalAlignment });
        }}
        value={style.opticalAlignment}
      />
    </ControlGroup>
  );
}

function GlyphPaintField({ glyphMode, patch, style }: GlyphControlsProps): ReactElement {
  const changeOpacity = (glyphOpacity: number): void => {
    patch({ glyphOpacity });
  };
  if (glyphMode === 'color') {
    return (
      <Slider
        formatValue={formatPercent}
        label="Opacity"
        max={1}
        min={0}
        onChange={changeOpacity}
        step={0.05}
        value={style.glyphOpacity}
        valueDisplay="text"
      />
    );
  }
  if (glyphMode === 'glass') {
    return (
      <ColorField
        label="Tint"
        onChange={(glassTint) => {
          patch({ glassTint });
        }}
        onOpacityChange={changeOpacity}
        opacity={style.glyphOpacity}
        value={style.glassTint}
      />
    );
  }

  return (
    <ColorField
      label="Color"
      onChange={(glyphColor) => {
        patch({ glyphColor });
      }}
      onOpacityChange={changeOpacity}
      opacity={style.glyphOpacity}
      value={style.glyphColor}
    />
  );
}

function PresetsControls({ patch, style }: ControlGroupProps): ReactElement {
  return (
    <ControlGroup title="Presets">
      <HStack
        gap={1}
        wrap="wrap"
      >
        {presets.map((preset) => (
          <ToggleButton
            className="preset-button"
            isPressed={
              style.backgroundBottom === preset.backgroundBottom &&
              (!style.backgroundGradient || style.backgroundTop === preset.backgroundTop)
            }
            key={preset.name}
            label={preset.name}
            onPressedChange={() => {
              patch({
                backgroundBottom: preset.backgroundBottom,
                backgroundTop: preset.backgroundTop,
              });
            }}
            tooltip={preset.name}
          >
            <span
              className="preset-swatch"
              style={{
                background: backgroundFill(
                  preset.backgroundTop,
                  preset.backgroundBottom,
                  style.backgroundGradient,
                ),
              }}
            />
          </ToggleButton>
        ))}
      </HStack>
    </ControlGroup>
  );
}

function ShadowControls({ patch, style }: ControlGroupProps): ReactElement {
  return (
    <ControlGroup title="Shadow">
      <Slider
        formatValue={formatPercent}
        label="Opacity"
        max={1}
        min={0}
        onChange={(shadowOpacity: number) => {
          patch({ shadowOpacity });
        }}
        step={0.05}
        value={style.shadowOpacity}
        valueDisplay="text"
      />
      <Slider
        formatValue={(value) => `${value}px`}
        label="Blur"
        max={32}
        min={0}
        onChange={(shadowBlur: number) => {
          patch({ shadowBlur });
        }}
        step={1}
        value={style.shadowBlur}
        valueDisplay="text"
      />
    </ControlGroup>
  );
}

function ShapeControls({ patch, style }: ControlGroupProps): ReactElement {
  return (
    <ControlGroup title="Shape">
      <HStack
        aria-label="Shape"
        gap={1}
        role="group"
        wrap="wrap"
      >
        {shapes.map((shape) => (
          <ToggleButton
            isPressed={style.shape === shape.id}
            key={shape.id}
            label={shape.label}
            onPressedChange={() => {
              patch({ shape: shape.id });
            }}
            size="sm"
          />
        ))}
      </HStack>
    </ControlGroup>
  );
}
