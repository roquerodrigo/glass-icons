import { Field } from '@astryxdesign/core/Field';
import { HStack } from '@astryxdesign/core/HStack';
import { Slider } from '@astryxdesign/core/Slider';
import { Text } from '@astryxdesign/core/Text';
import { type ReactElement, useId } from 'react';

interface ColorFieldProps {
  label: string;
  onChange: (value: string) => void;
  onOpacityChange: (opacity: number) => void;
  opacity: number;
  value: string;
}

const formatPercent = (value: number): string => `${Math.round(value * 100)}%`;

export function ColorField({
  label,
  onChange,
  onOpacityChange,
  opacity,
  value,
}: ColorFieldProps): ReactElement {
  const inputId = useId();

  return (
    <Field
      inputID={inputId}
      label={label}
    >
      <HStack
        gap={3}
        vAlign="center"
      >
        <span className="color-swatch">
          <span
            className="color-swatch-fill"
            style={{
              background: value,
              opacity,
            }}
          />
          <input
            id={inputId}
            onChange={(event) => {
              onChange(event.target.value);
            }}
            type="color"
            value={value}
          />
        </span>
        <Text
          color="secondary"
          type="code"
        >
          {value.toUpperCase()}
        </Text>
        <Slider
          containerClassName="color-opacity-slider"
          formatValue={formatPercent}
          isLabelHidden
          label={`${label} opacity`}
          max={1}
          min={0}
          onChange={(nextOpacity: number) => {
            onOpacityChange(nextOpacity);
          }}
          step={0.05}
          value={opacity}
          valueDisplay="text"
        />
      </HStack>
    </Field>
  );
}
