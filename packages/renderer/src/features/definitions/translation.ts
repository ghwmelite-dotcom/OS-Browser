import React from 'react';
import { Languages, Globe } from 'lucide-react';
import { FeatureRegistry, StatusBarIndicatorProps } from '../registry';
import { useSettingsStore } from '@/store/settings';

const dispatchTranslation = () => {
  window.dispatchEvent(new CustomEvent('os-browser:translation-panel'));
};


// Lazy-load the Translation panel for the sidebar
const LazyTranslationPanel = React.lazy(() =>
  import('@/components/Translation/TranslationPanel').then(m => ({ default: m.TranslationPanel }))
);

// ── Status Bar Indicator ────────────────────────────────────────────
const TranslationIndicator: React.FC<StatusBarIndicatorProps> = ({ stripColor }) => {
  const language = useSettingsStore(s => s.settings?.language ?? 'en');
  const langCode = language.slice(0, 2).toUpperCase();

  return React.createElement('span', {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      fontSize: '11px',
      color: 'var(--color-text-primary)',
      fontFamily: 'inherit',
      whiteSpace: 'nowrap' as const,
    },
    title: 'Ghanaian Phrasebook (Preview)',
  },
    React.createElement(Languages, { size: 12, style: { color: stripColor } }),
    React.createElement('span', { style: { fontWeight: 600 } }, langCode),
  );
};

// ── Feature Definition ──────────────────────────────────────────────
const translationFeature = {
  id: 'translation',
  name: 'Ghanaian Phrasebook (Preview)',
  description: 'Limited offline phrase lookup for English and selected Ghanaian languages; not full-page translation.',
  stripColor: '#5DCAA5',
  icon: Languages,
  category: 'communication' as const,
  defaultEnabled: true,
  surfaces: {
    statusBar: {
      component: TranslationIndicator,
      position: 'right' as const,
      order: 2,
    },
    sidebar: {
      panelComponent: LazyTranslationPanel,
      order: 3,
      defaultPanelWidth: 400,
    },
    toolbar: {
      icon: Globe,
      label: 'Open Phrasebook',
      order: 3,
      onClick: () => dispatchTranslation(),
      dropdownItems: [],
    },
    commandBar: [
      {
        id: 'translation:translate-page',
        label: 'Open Ghanaian phrasebook',
        description: 'Look up supported offline phrases; full-page translation is unavailable',
        keywords: ['translate', 'page', 'language', 'convert', 'text'],
        action: () => dispatchTranslation(),
        group: 'Translation',
      },
      {
        id: 'translation:to-twi',
        label: 'Open Twi phrasebook',
        description: 'Look up supported English and Twi phrases',
        keywords: ['twi', 'akan', 'translate', 'ashanti', 'language'],
        action: () => dispatchTranslation(),
        group: 'Translation',
      },
      {
        id: 'translation:to-ga',
        label: 'Open Ga phrasebook',
        description: 'Look up supported English and Ga phrases',
        keywords: ['ga', 'accra', 'translate', 'language'],
        action: () => dispatchTranslation(),
        group: 'Translation',
      },
      {
        id: 'translation:to-ewe',
        label: 'Open Ewe phrasebook',
        description: 'Look up supported English and Ewe phrases',
        keywords: ['ewe', 'volta', 'translate', 'language'],
        action: () => dispatchTranslation(),
        group: 'Translation',
      },
      {
        id: 'translation:open-panel',
        label: 'Open translation panel',
        description: 'Open the full translation interface',
        keywords: ['translation', 'panel', 'open', 'dictionary', 'lookup'],
        action: () => dispatchTranslation(),
        group: 'Translation',
      },
    ],
  },
};

FeatureRegistry.register(translationFeature);

export default translationFeature;
