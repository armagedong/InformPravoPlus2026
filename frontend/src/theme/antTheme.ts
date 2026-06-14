import type { ThemeConfig } from 'antd';

export const appTheme: ThemeConfig = {
  token: {
    colorPrimary: '#1d4ed8',
    colorInfo: '#2563eb',
    colorSuccess: '#059669',
    colorWarning: '#d97706',
    colorError: '#dc2626',
    colorBgLayout: '#f4f6fa',
    colorBgContainer: '#ffffff',
    colorBorderSecondary: '#e2e8f0',
    borderRadius: 12,
    borderRadiusLG: 16,
    fontFamily:
      "'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: 14,
    controlHeight: 36,
    boxShadowSecondary:
      '0 4px 24px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04)',
  },
  components: {
    Layout: {
      siderBg: '#0f172a',
      headerBg: 'transparent',
      bodyBg: 'transparent',
    },
    Menu: {
      darkItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(59, 130, 246, 0.22)',
      darkItemHoverBg: 'rgba(148, 163, 184, 0.12)',
      itemBorderRadius: 8,
      itemMarginInline: 8,
      itemHeight: 44,
    },
    Card: {
      headerFontSize: 16,
      paddingLG: 20,
    },
    Table: {
      headerBg: '#f8fafc',
      headerColor: '#475569',
      rowHoverBg: '#f1f5f9',
      borderColor: '#e2e8f0',
    },
    Button: {
      primaryShadow: '0 4px 14px rgba(29, 78, 216, 0.28)',
    },
    Input: {
      activeShadow: '0 0 0 2px rgba(29, 78, 216, 0.12)',
    },
    Segmented: {
      trackBg: '#f1f5f9',
    },
  },
};
