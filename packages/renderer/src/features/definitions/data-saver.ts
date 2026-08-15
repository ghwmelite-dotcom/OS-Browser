import React from 'react';
import { BarChart3 } from 'lucide-react';
import { FeatureRegistry, StatusBarIndicatorProps } from '../registry';
import { useTabsStore } from '@/store/tabs';

const openDataDashboard = () => useTabsStore.getState().createTab('os-browser://data');

// ── Status Bar Indicator ────────────────────────────────────────────
const DataSaverIndicator: React.FC<StatusBarIndicatorProps> = ({ stripColor }) => {
  const formatted = 'Data meter';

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
    title: 'Data Meter — Click to open dashboard',
  },
    React.createElement(BarChart3, { size: 12, style: { color: stripColor } }),
    React.createElement('span', null, formatted),
  );
};

// ── Feature Definition ──────────────────────────────────────────────
const dataSaverFeature = {
  id: 'data-saver',
  name: 'Data Meter',
  description: 'Monitor estimated data usage and budgets. Request-level compression is unavailable in this alpha.',
  stripColor: '#639922',
  icon: BarChart3,
  category: 'infrastructure' as const,
  priority: 1,
  internalPageUrl: 'os-browser://data',
  defaultEnabled: true,
  surfaces: {
    statusBar: {
      component: DataSaverIndicator,
      position: 'left' as const,
      order: 2,
      minWidth: 140,
    },

    commandBar: [
      {
        id: 'data-saver:open-dashboard',
        label: 'Open data dashboard',
        description: 'View data usage statistics and budget',
        keywords: ['data', 'usage', 'budget', 'bandwidth', 'stats', 'dashboard', 'monitor'],
        action: () => openDataDashboard(),
        group: 'Data Saver',
      },

      {
        id: 'data-saver:change-plan',
        label: 'Change data plan',
        description: 'Switch carrier plan or update bundle settings',
        keywords: ['plan', 'mtn', 'telecel', 'bundle', 'carrier', 'airtime', 'subscription'],
        action: () => openDataDashboard(),
        group: 'Data Saver',
      },
    ],
  },
};

FeatureRegistry.register(dataSaverFeature);

export default dataSaverFeature;
