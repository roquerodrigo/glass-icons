import { Banner } from '@astryxdesign/core/Banner';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Layout, LayoutContent, LayoutFooter, LayoutHeader } from '@astryxdesign/core/Layout';
import { Spinner } from '@astryxdesign/core/Spinner';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { type ReactElement, useEffect, useMemo, useState } from 'react';

import './App.css';
import type { Catalog, CatalogIcon } from './catalog/types';
import type { GlassStyle } from './glass/types';

import { useCatalog } from './catalog/useCatalog';
import { useGlyph } from './catalog/useGlyph';
import { Controls } from './editor/Controls';
import { ExportCard } from './editor/ExportCard';
import { Gallery } from './editor/Gallery';
import { LicensesFooter } from './editor/LicensesFooter';
import { Preview } from './editor/Preview';
import { backgroundStartColor } from './glass/background';
import { readSharedState, type SharedIcon, syncUrl } from './share/urlState';

export default function App(): ReactElement {
  const { catalog, error } = useCatalog();
  const shared = useMemo(() => readSharedState(window.location.search), []);
  const [picked, setPicked] = useState<CatalogIcon | null>(null);
  const initial = useMemo(
    () => (catalog ? findInitialIcon(catalog, shared.icon) : null),
    [catalog, shared],
  );
  const selected = picked ?? initial;
  const { error: glyphError, glyph } = useGlyph(selected, catalog);
  const [style, setStyle] = useState<GlassStyle>(shared.style);

  useEffect(() => {
    if (selected) {
      syncUrl(selected, style);
    }
  }, [selected, style]);

  return (
    <Layout
      className="workspace"
      footer={
        <LayoutFooter hasDivider>
          <LicensesFooter catalog={catalog} />
        </LayoutFooter>
      }
      header={
        <LayoutHeader>
          <PageTitle />
        </LayoutHeader>
      }
      height="auto"
      style={{
        '--ambient-bottom': style.backgroundBottom,
        '--ambient-top': backgroundStartColor(style),
      }}
    >
      <LayoutContent isScrollable={false}>
        <VStack gap={4}>
          {error && (
            <Banner
              description={`${error}. Reload the page to try again.`}
              status="error"
              title="The icon catalog failed to load"
            />
          )}
          {glyphError && (
            <Banner
              description={`${glyphError}. Pick another one.`}
              status="error"
              title="The selected icon failed to load"
            />
          )}
          <Grid
            align="start"
            className="workbench"
            gap={5}
          >
            {catalog ? (
              <Gallery
                catalog={catalog}
                className="workbench-gallery"
                onSelect={setPicked}
                selected={selected}
              />
            ) : (
              <VStack
                className="workbench-gallery"
                hAlign="center"
                padding={8}
              >
                <Spinner
                  label="Loading catalog…"
                  size="lg"
                />
              </VStack>
            )}
            <Preview
              className="workbench-preview"
              glyph={glyph}
              style={style}
            />
            <ExportCard
              className="workbench-export"
              glyph={glyph}
              iconName={selected?.name ?? null}
              style={style}
            />
            <Controls
              className="workbench-controls"
              glyphMode={glyph?.mode ?? null}
              onChange={setStyle}
              style={style}
            />
          </Grid>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}

function findInitialIcon(catalog: Catalog, sharedIcon: null | SharedIcon): CatalogIcon | null {
  const fromUrl = sharedIcon
    ? catalog.icons.find((icon) => icon.set === sharedIcon.set && icon.name === sharedIcon.name)
    : undefined;

  return (
    fromUrl ??
    catalog.icons.find((icon) => icon.set === 'icons8-glass' && icon.name === 'rocket') ??
    catalog.icons[0] ??
    null
  );
}

function PageTitle(): ReactElement {
  return (
    <VStack gap={1}>
      <Heading level={1}>Glass Icons</Heading>
      <Text color="secondary">
        Turn any open licensed icon into a Liquid Glass app icon and download the full PWA asset
        kit.
      </Text>
    </VStack>
  );
}
