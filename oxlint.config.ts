import { base, react } from '@roquerodrigo/lint-config/oxlint';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [base, react],
  ignorePatterns: ['dist/**', 'public/**', 'vendor/**', 'src/astryx-themes.ts'],
});
