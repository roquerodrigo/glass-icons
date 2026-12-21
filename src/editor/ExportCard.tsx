import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Icon } from '@astryxdesign/core/Icon';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { type ReactElement, useState } from 'react';

import type { GlassStyle, Glyph } from '../glass/types';

import { buildAssetZip, downloadBlob } from '../export/exportZip';

interface ExportCardProps {
  className?: string;
  glyph: Glyph | null;
  iconName: null | string;
  style: GlassStyle;
}

const COPIED_FEEDBACK_MILLISECONDS = 2000;

export function ExportCard({ className, glyph, iconName, style }: ExportCardProps): ReactElement {
  const [appName, setAppName] = useState('My App');
  const [error, setError] = useState<null | string>(null);
  const [copied, setCopied] = useState(false);

  const copyShareLink = async (): Promise<void> => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => {
      setCopied(false);
    }, COPIED_FEEDBACK_MILLISECONDS);
  };

  const exportAssets = async (): Promise<void> => {
    if (!glyph) {
      return;
    }
    setError(null);
    try {
      const [firstWord = ''] = appName.trim().split(/\s+/);
      const zip = await buildAssetZip(glyph, style, {
        backgroundColor: style.backgroundBottom,
        name: appName.trim() || 'My App',
        shortName: firstWord || 'App',
        themeColor: style.backgroundBottom,
      });
      downloadBlob(zip, `${iconName ?? 'icon'}-pwa-assets.zip`);
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : 'export failed');
    }
  };

  return (
    <Card
      aria-label="Export"
      className={className}
    >
      <VStack gap={3}>
        <TextInput
          label="App name"
          onChange={setAppName}
          value={appName}
        />
        <Button
          clickAction={exportAssets}
          isDisabled={!glyph}
          label="Download PWA assets"
          size="lg"
          variant="primary"
        />
        <Button
          clickAction={copyShareLink}
          icon={<Icon icon={copied ? 'checkDouble' : 'copy'} />}
          isDisabled={!glyph}
          label={copied ? 'Link copied' : 'Copy share link'}
        />
        <Text
          color="secondary"
          type="supporting"
        >
          ZIP with PNG icons (192, 512, maskable, apple touch), favicons + .ico, the composed SVG, a
          manifest.webmanifest and a head snippet.
        </Text>
        {!glyph && (
          <Text
            color="secondary"
            type="supporting"
          >
            Pick an icon in the gallery to enable the export.
          </Text>
        )}
        {error && (
          <Banner
            description={error}
            status="error"
            title="The export failed"
          />
        )}
      </VStack>
    </Card>
  );
}
