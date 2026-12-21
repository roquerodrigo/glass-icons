export interface AppIdentity {
  backgroundColor: string;
  name: string;
  shortName: string;
  themeColor: string;
}

// JSON.stringify writes the members in the order of this list.
const MANIFEST_MEMBER_ORDER = [
  'name',
  'short_name',
  'start_url',
  'display',
  'theme_color',
  'background_color',
  'icons',
  'src',
  'sizes',
  'type',
  'purpose',
];

export function buildHeadSnippet(identity: AppIdentity): string {
  return [
    '<link rel="icon" href="/favicon.ico" sizes="48x48">',
    '<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32x32.png">',
    '<link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16x16.png">',
    '<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">',
    '<link rel="manifest" href="/manifest.webmanifest">',
    `<meta name="theme-color" content="${identity.themeColor}">`,
    '',
  ].join('\n');
}

export function buildManifest(identity: AppIdentity): string {
  return `${JSON.stringify(
    {
      background_color: identity.backgroundColor,
      display: 'standalone',
      icons: [
        {
          sizes: '192x192',
          src: 'icons/pwa-192x192.png',
          type: 'image/png',
        },
        {
          sizes: '512x512',
          src: 'icons/pwa-512x512.png',
          type: 'image/png',
        },
        {
          purpose: 'maskable',
          sizes: '192x192',
          src: 'icons/maskable-192x192.png',
          type: 'image/png',
        },
        {
          purpose: 'maskable',
          sizes: '512x512',
          src: 'icons/maskable-512x512.png',
          type: 'image/png',
        },
      ],
      name: identity.name,
      short_name: identity.shortName,
      start_url: '/',
      theme_color: identity.themeColor,
    },
    MANIFEST_MEMBER_ORDER,
    2,
  )}\n`;
}
