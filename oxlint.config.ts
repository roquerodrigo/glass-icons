import { base, react } from '@roquerodrigo/lint-config/oxlint';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [base, react],
  ignorePatterns: ['dist/**', 'public/**', 'vendor/**', 'src/astryx-themes.ts'],
  overrides: [
    {
      // A canvas needs role="img" to be announced, and a fieldset would change the toggle row layout.
      files: ['src/editor/IconCanvas.tsx', 'src/editor/Controls.tsx'],
      rules: { 'jsx-a11y/prefer-tag-over-role': 'off' },
    },
  ],
});
