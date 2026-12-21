import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { type ComponentType, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const projectRoot = resolve(import.meta.dirname, '..');
const outputRoot = join(projectRoot, 'public', 'icons');
const catalogPath = join(projectRoot, 'public', 'catalog.json');

interface CatalogIcon {
  name: string;
  set: string;
  title?: string;
}

interface IconSet {
  id: string;
  label: string;
  license: string;
  mode: 'color' | 'fill' | 'glass' | 'stroke';
  source: string;
}

const sets: IconSet[] = [
  {
    id: 'icons8-glass',
    label: 'Icons8 Liquid Glass',
    license: 'MIT',
    mode: 'glass',
    source: 'https://github.com/icons8/liquid-glass-icons',
  },
  {
    id: 'lucide',
    label: 'Lucide',
    license: 'ISC',
    mode: 'stroke',
    source: 'https://lucide.dev',
  },
  {
    id: 'tabler',
    label: 'Tabler Icons',
    license: 'MIT',
    mode: 'stroke',
    source: 'https://tabler.io/icons',
  },
  {
    id: 'phosphor',
    label: 'Phosphor',
    license: 'MIT',
    mode: 'fill',
    source: 'https://phosphoricons.com',
  },
  {
    id: 'heroicons',
    label: 'Heroicons',
    license: 'MIT',
    mode: 'fill',
    source: 'https://heroicons.com',
  },
  {
    id: 'simple',
    label: 'Simple Icons',
    license: 'CC0-1.0',
    mode: 'fill',
    source: 'https://simpleicons.org',
  },
  {
    id: 'fluent-color',
    label: 'Fluent Color',
    license: 'MIT',
    mode: 'color',
    source: 'https://github.com/microsoft/fluentui-system-icons',
  },
  {
    id: 'fluent-emoji-flat',
    label: 'Fluent Emoji Flat',
    license: 'MIT',
    mode: 'color',
    source: 'https://github.com/microsoft/fluentui-emoji',
  },
  {
    id: 'fluent-emoji',
    label: 'Fluent Emoji 3D',
    license: 'MIT',
    mode: 'color',
    source: 'https://github.com/microsoft/fluentui-emoji',
  },
  {
    id: 'noto',
    label: 'Noto Emoji',
    license: 'Apache-2.0',
    mode: 'color',
    source: 'https://github.com/googlefonts/noto-emoji',
  },
  {
    id: 'noto-v1',
    label: 'Noto Emoji v1',
    license: 'Apache-2.0',
    mode: 'color',
    source: 'https://github.com/googlefonts/noto-emoji',
  },
  {
    id: 'flat-color-icons',
    label: 'Flat Color Icons',
    license: 'MIT',
    mode: 'color',
    source: 'https://github.com/icons8/flat-color-icons',
  },
  {
    id: 'glyphs-poly',
    label: 'Glyphs Poly',
    license: 'MIT',
    mode: 'color',
    source: 'https://github.com/gorango/glyphs',
  },
  {
    id: 'icon-park',
    label: 'IconPark',
    license: 'Apache-2.0',
    mode: 'color',
    source: 'https://github.com/bytedance/IconPark',
  },
  {
    id: 'meteocons',
    label: 'Meteocons',
    license: 'MIT',
    mode: 'color',
    source: 'https://github.com/basmilius/meteocons',
  },
  {
    id: 'flat-ui',
    label: 'Flat UI',
    license: 'MIT',
    mode: 'color',
    source: 'https://github.com/designmodo/Flat-UI',
  },
];

interface IconifyCollection {
  height?: number;
  icons: Record<string, IconifyIcon>;
  left?: number;
  top?: number;
  width?: number;
}

interface IconifyIcon {
  body: string;
  height?: number;
  hidden?: boolean;
  left?: number;
  top?: number;
  width?: number;
}

const ICONIFY_DEFAULT_SIZE = 16;

// JSON.stringify writes the members in the order of this list.
const CATALOG_MEMBER_ORDER = [
  'sets',
  'icons',
  'id',
  'label',
  'license',
  'source',
  'mode',
  'set',
  'name',
  'title',
];

const presentationAttributes = new Set([
  'clip-rule',
  'fill',
  'fill-rule',
  'opacity',
  'stroke',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-width',
]);

function buildFromDirectory(
  setId: string,
  directory: string,
  mode: IconSet['mode'],
): CatalogIcon[] {
  const icons: CatalogIcon[] = [];
  for (const file of readdirSync(directory)
    .filter((entry) => entry.endsWith('.svg'))
    .toSorted()) {
    const name = file.replace(/\.svg$/, '');
    const markup = readFileSync(join(directory, file), 'utf8');
    const title = extractTitle(markup);
    const normalized = normalizeGlyph(markup, mode);
    writeGlyph(
      setId,
      name,
      mode === 'color' ? namespaceReferences(normalized, referencePrefix(setId, name)) : normalized,
    );
    icons.push(
      title
        ? {
            name,
            set: setId,
            title,
          }
        : {
            name,
            set: setId,
          },
    );
  }

  return icons;
}

function buildFromIconify(setId: string, collectionPath: string): CatalogIcon[] {
  const collection: unknown = JSON.parse(readFileSync(collectionPath, 'utf8'));
  if (!isIconifyCollection(collection)) {
    throw new Error(`${collectionPath} is not an Iconify collection`);
  }
  const icons: CatalogIcon[] = [];
  const entries = Object.entries(collection.icons).toSorted(([first], [second]) =>
    first.localeCompare(second),
  );
  for (const [name, icon] of entries) {
    if (icon.hidden) {
      continue;
    }
    const left = icon.left ?? collection.left ?? 0;
    const top = icon.top ?? collection.top ?? 0;
    const width = icon.width ?? collection.width ?? ICONIFY_DEFAULT_SIZE;
    const height = icon.height ?? collection.height ?? ICONIFY_DEFAULT_SIZE;
    const body = namespaceReferences(
      icon.body.replaceAll('xlink:href=', 'href='),
      referencePrefix(setId, name),
    );
    writeGlyph(
      setId,
      name,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${width} ${height}">${body}</svg>`,
    );
    icons.push({
      name,
      set: setId,
    });
  }

  return icons;
}

async function buildIcons8(): Promise<CatalogIcon[]> {
  const vendorDirectory = join(projectRoot, 'vendor', 'icons8-liquid-glass');
  const icons: CatalogIcon[] = [];
  for (const file of readdirSync(vendorDirectory)
    .filter((entry) => entry.endsWith('.tsx'))
    .toSorted()) {
    const name = file.replace(/\.tsx$/, '').toLowerCase();
    const componentModule: unknown = await import(join(vendorDirectory, file));
    if (!isComponentModule(componentModule)) {
      throw new Error(`${file} has no default component`);
    }
    const markup = renderToStaticMarkup(createElement(componentModule.default));
    const { attributes, inner } = parseRootSvg(markup);
    const viewBox = attributes.get('viewBox');
    if (!viewBox) {
      throw new Error(`icons8 glyph ${name} has no viewBox`);
    }
    const namespaced = namespaceReferences(inner, referencePrefix('icons8-glass', name));
    writeGlyph(
      'icons8-glass',
      name,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${namespaced}</svg>`,
    );
    icons.push({
      name,
      set: 'icons8-glass',
    });
  }

  return icons;
}

function extractTitle(markup: string): string | undefined {
  return /<title>([\s\S]*?)<\/title>/.exec(markup)?.[1];
}

function hasIconifyDimensions(value: Record<string, unknown>): boolean {
  return [value.height, value.left, value.top, value.width].every(
    (dimension) => dimension === undefined || typeof dimension === 'number',
  );
}

function isComponentModule(value: unknown): value is { default: ComponentType } {
  return (
    isRecord(value) &&
    (typeof value.default === 'function' ||
      (typeof value.default === 'object' && value.default !== null))
  );
}

function isIconifyCollection(value: unknown): value is IconifyCollection {
  return (
    isRecord(value) &&
    hasIconifyDimensions(value) &&
    isRecord(value.icons) &&
    Object.values(value.icons).every(isIconifyIcon)
  );
}

function isIconifyIcon(value: unknown): value is IconifyIcon {
  return (
    isRecord(value) &&
    hasIconifyDimensions(value) &&
    typeof value.body === 'string' &&
    (value.hidden === undefined || typeof value.hidden === 'boolean')
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function main(): Promise<void> {
  if (process.argv.includes('--if-missing') && existsSync(catalogPath)) {
    return;
  }
  rmSync(outputRoot, {
    force: true,
    recursive: true,
  });
  for (const set of sets) {
    mkdirSync(join(outputRoot, set.id), { recursive: true });
  }

  const nodeModules = join(projectRoot, 'node_modules');
  const iconifyCollection = (prefix: string): string =>
    join(nodeModules, '@iconify-json', prefix, 'icons.json');
  const icons: CatalogIcon[] = [
    ...(await buildIcons8()),
    ...buildFromDirectory('lucide', join(nodeModules, 'lucide-static', 'icons'), 'stroke'),
    ...buildFromDirectory(
      'tabler',
      join(nodeModules, '@tabler', 'icons', 'icons', 'outline'),
      'stroke',
    ),
    ...buildFromDirectory(
      'phosphor',
      join(nodeModules, '@phosphor-icons', 'core', 'assets', 'fill'),
      'fill',
    ),
    ...buildFromDirectory('heroicons', join(nodeModules, 'heroicons', '24', 'solid'), 'fill'),
    ...buildFromDirectory('simple', join(nodeModules, 'simple-icons', 'icons'), 'fill'),
    ...buildFromIconify('fluent-color', iconifyCollection('fluent-color')),
    ...buildFromIconify('fluent-emoji-flat', iconifyCollection('fluent-emoji-flat')),
    ...buildFromIconify('fluent-emoji', iconifyCollection('fluent-emoji')),
    ...buildFromIconify('noto', iconifyCollection('noto')),
    ...buildFromIconify('noto-v1', iconifyCollection('noto-v1')),
    ...buildFromIconify('flat-color-icons', iconifyCollection('flat-color-icons')),
    ...buildFromIconify('glyphs-poly', iconifyCollection('glyphs-poly')),
    ...buildFromIconify('icon-park', iconifyCollection('icon-park')),
    ...buildFromDirectory(
      'meteocons',
      join(nodeModules, '@meteocons', 'svg-static', 'fill'),
      'color',
    ),
    ...buildFromIconify('flat-ui', iconifyCollection('flat-ui')),
  ];

  writeFileSync(
    catalogPath,
    JSON.stringify(
      {
        icons,
        sets,
      },
      CATALOG_MEMBER_ORDER,
    ),
  );
  for (const set of sets) {
    console.log(`${set.id}: ${icons.filter((icon) => icon.set === set.id).length} icons`);
  }
}

function namespaceReferences(markup: string, prefix: string): string {
  const ids = new Set([...markup.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  if (ids.size === 0) {
    return markup;
  }
  const rename = (id: string): string => `${prefix}-${id}`;

  return markup
    .replace(/\bid="([^"]+)"/g, (_, id: string) => `id="${rename(id)}"`)
    .replace(/url\(#([^)]+)\)/g, (match, id: string) =>
      ids.has(id) ? `url(#${rename(id)})` : match,
    )
    .replace(/href="#([^"]+)"/g, (match, id: string) =>
      ids.has(id) ? `href="#${rename(id)}"` : match,
    );
}

function normalizeGlyph(markup: string, mode: IconSet['mode']): string {
  const { attributes, inner } = parseRootSvg(markup);
  const viewBox = attributes.get('viewBox');
  if (!viewBox) {
    throw new Error('glyph has no viewBox');
  }
  const wrapper: string[] = [];
  for (const [name, value] of attributes) {
    if (presentationAttributes.has(name)) {
      wrapper.push(`${name}="${value}"`);
    }
  }
  const hasPaint = attributes.has('fill') || attributes.has('stroke');
  if (mode === 'fill' && !hasPaint) {
    wrapper.push('fill="currentColor"');
  }
  const innerWithoutTitle = inner.replace(/<title>[\s\S]*?<\/title>/, '').trim();
  const body =
    wrapper.length > 0 ? `<g ${wrapper.join(' ')}>${innerWithoutTitle}</g>` : innerWithoutTitle;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`;
}

function parseRootSvg(markup: string): { attributes: Map<string, string>; inner: string } {
  const [, rootAttributes, inner] = /<svg([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(markup) ?? [];
  if (rootAttributes === undefined || inner === undefined) {
    throw new Error('markup is not a single <svg> element');
  }
  const attributes = new Map<string, string>();
  for (const [, name, value] of rootAttributes.matchAll(/([\w:-]+)="([^"]*)"/g)) {
    if (name !== undefined && value !== undefined) {
      attributes.set(name, value);
    }
  }

  return {
    attributes,
    inner: inner.trim(),
  };
}

function referencePrefix(setId: string, name: string): string {
  return `${setId}-${name}`.replaceAll(/[^A-Za-z0-9-]/g, '');
}

function writeGlyph(setId: string, name: string, markup: string): void {
  writeFileSync(join(outputRoot, setId, `${name}.svg`), markup);
}

await main();
