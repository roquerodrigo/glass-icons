import { Banner } from '@astryxdesign/core/Banner';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Layout, LayoutContent, LayoutFooter, LayoutHeader } from '@astryxdesign/core/Layout';
import { Spinner } from '@astryxdesign/core/Spinner';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { useEffect, useMemo, useState } from 'react';

import './App.css';
import type { CatalogIcon } from './catalog/types';
import type { GlassStyle, Glyph } from './glass/types';

import { loadGlyph } from './catalog/glyphLoader';
import { useCatalog } from './catalog/useCatalog';
import { Controls } from './editor/Controls';
import { ExportCard } from './editor/ExportCard';
import { Gallery } from './editor/Gallery';
import { LicensesFooter } from './editor/LicensesFooter';
import { Preview } from './editor/Preview';
import { backgroundStartColor } from './glass/background';
import { readSharedState, syncUrl } from './share/urlState';

export default function App() {
  const { catalog, error } = useCatalog();
  const shared = useMemo(() => readSharedState(window.location.search), []);
  const [selected, setSelected] = useState<CatalogIcon | null>(null);
  const [glyph, setGlyph] = useState<Glyph | null>(null);
  const [glyphError, setGlyphError] = useState<null | string>(null);
  const [style, setStyle] = useState<GlassStyle>(shared.style);

  useEffect(() => {
    if (!catalog || selected) {
      return;
    }
    const fromUrl = shared.icon
      ? catalog.icons.find(
          (icon) => icon.set === shared.icon?.set && icon.name === shared.icon?.name,
        )
      : undefined;
    const initial =
      fromUrl ??
      catalog.icons.find((icon) => icon.set === 'icons8-glass' && icon.name === 'rocket') ??
      catalog.icons[0];
    setSelected(initial);
  }, [catalog, selected, shared]);

  useEffect(() => {
    if (selected) {
      syncUrl(selected, style);
    }
  }, [selected, style]);

  useEffect(() => {
    if (!catalog || !selected) {
      return;
    }
    let cancelled = false;
    setGlyphError(null);
    loadGlyph(selected, catalog)
      .then((loaded) => {
        if (!cancelled) {
          setGlyph(loaded);
        }
      })
      .catch((error_: Error) => {
        if (!cancelled) {
          setGlyphError(error_.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [catalog, selected]);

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
          <VStack gap={1}>
            <Heading level={1}>Glass Icons</Heading>
            <Text color="secondary">
              Turn any open licensed icon into a Liquid Glass app icon and download the full PWA
              asset kit.
            </Text>
          </VStack>
        </LayoutHeader>
      }
      height="auto"
      style={
        {
          '--ambient-bottom': style.backgroundBottom,
          '--ambient-top': backgroundStartColor(style),
        } as React.CSSProperties
      }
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
                onSelect={setSelected}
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
