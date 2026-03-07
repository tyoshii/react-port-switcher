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
    /** Trigger button background color. */
    buttonColor?: string;
  };
  /** Custom trigger icon. */
  icon?: ReactNode;
  /** Custom navigation handler (default: opens a new tab). */
  onNavigate?: (url: string, port: string) => void;
  /** UI text overrides for i18n. */
  labels?: {
    title?: string;
    empty?: string;
    portPlaceholder?: string;
  };
};
