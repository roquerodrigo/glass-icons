import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import { Theme } from '@astryxdesign/core/theme';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App.tsx';
import { defaultThemeSlug, themes } from './astryx-themes';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Theme
      mode="dark"
      theme={themes[defaultThemeSlug]}
    >
      <App />
    </Theme>
  </StrictMode>,
);
