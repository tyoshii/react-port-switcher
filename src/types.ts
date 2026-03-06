import type { ReactNode } from 'react';

export type PortSwitcherPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type PortSwitcherProps = {
  /** Display position. When set, the component uses position:fixed. Omit for inline placement. */
  position?: PortSwitcherPosition;
  /** Additional CSS class names for the wrapper. */
  className?: string;
  /** Color customization via CSS variables. */
  theme?: {
    textColor?: string;
    backgroundColor?: string;
    accentColor?: string;
    mutedColor?: string;
  };
  /** Custom trigger icon. */
  icon?: ReactNode;
  /** Port scan range (default: 3000–3010). */
  portRange?: { start: number; end: number };
  /** Custom navigation handler (default: opens a new tab). */
  onNavigate?: (url: string, port: string) => void;
  /** UI text overrides for i18n. */
  labels?: {
    title?: string;
    scanTab?: string;
    historyTab?: string;
    scanning?: string;
    noOtherPorts?: string;
    noHistory?: string;
    portPlaceholder?: string;
  };
};
