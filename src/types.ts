import type { ReactNode } from 'react';

export type PortSwitcherPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type PortSwitcherProps = {
  /** 表示位置（設定するとposition:fixedになる。未設定だとインライン配置） */
  position?: PortSwitcherPosition;
  /** 追加のCSSクラス名 */
  className?: string;
  /** 色のカスタマイズ */
  theme?: {
    textColor?: string;
    backgroundColor?: string;
    accentColor?: string;
    mutedColor?: string;
  };
  /** トリガーボタンのアイコンを差し替え */
  icon?: ReactNode;
  /** スキャンするポート範囲（デフォルト 3000-3010） */
  portRange?: { start: number; end: number };
  /** ナビゲーション方式（デフォルト: 新しいタブ） */
  onNavigate?: (url: string, port: string) => void;
};
