import { useState } from 'react';
import type { PortSwitcherProps } from '../src';
import { PortSwitcher } from '../src';
import '../src/port-switcher.css';

const positions = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const;

type Position = (typeof positions)[number] | '';

const accentPresets = {
  green: '#34d399',
  purple: '#a78bfa',
  coral: '#f97316',
  blue: '#60a5fa',
  pink: '#f472b6',
} as const;

type AccentName = keyof typeof accentPresets;

const buttonPresets = {
  default: null,
  dark: '#2a2a3e',
  light: '#f0f0f0',
  accent: null, // will use accentColor
} as const;

type ButtonStyle = keyof typeof buttonPresets;

const iconOptions = {
  default: undefined,
  rocket: <span style={{ fontSize: 14 }}>🚀</span>,
  gear: <span style={{ fontSize: 14 }}>⚙️</span>,
  bolt: <span style={{ fontSize: 14 }}>⚡</span>,
} as const;

type IconName = keyof typeof iconOptions;

export function App() {
  const [dark, setDark] = useState(false);
  const [position, setPosition] = useState<Position>('');
  const [accent, setAccent] = useState<AccentName>('green');
  const [btnStyle, setBtnStyle] = useState<ButtonStyle>('default');
  const [iconName, setIconName] = useState<IconName>('default');
  const [japanese, setJapanese] = useState(false);

  const pageBg = dark ? '#1a1a2e' : '#f5f5f5';
  const textColor = dark ? '#e0e0e0' : '#1a1a2e';

  const buttonColor = btnStyle === 'accent'
    ? accentPresets[accent]
    : buttonPresets[btnStyle] ?? undefined;

  const theme: PortSwitcherProps['theme'] = {
    accentColor: accentPresets[accent],
    buttonColor,
    ...(dark && {
      textColor: '#e0e0e0',
      backgroundColor: '#1e1e2e',
      mutedColor: '#6b7280',
    }),
  };

  const labels: PortSwitcherProps['labels'] = japanese
    ? { title: 'ポート切替', empty: 'ポートがありません', portPlaceholder: 'ポート番号' }
    : undefined;

  return (
    <div style={{ minHeight: '100vh', background: pageBg, padding: '32px 24px', fontFamily: 'system-ui', margin: 0 }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <h1 style={{ color: textColor, fontSize: 24, marginBottom: 24 }}>
          PortSwitcher Preview
        </h1>

        <ControlRow label="Theme" dark={dark}>
          <Chip dark={dark} active={!dark} onClick={() => setDark(false)}>Light</Chip>
          <Chip dark={dark} active={dark} onClick={() => setDark(true)}>Dark</Chip>
        </ControlRow>

        <ControlRow label="Position" dark={dark}>
          <Chip dark={dark} active={position === ''} onClick={() => setPosition('')}>inline</Chip>
          {positions.map((p) => (
            <Chip key={p} dark={dark} active={position === p} onClick={() => setPosition(p)}>
              {p}
            </Chip>
          ))}
        </ControlRow>

        <ControlRow label="Accent" dark={dark}>
          {(Object.keys(accentPresets) as AccentName[]).map((name) => (
            <Chip key={name} dark={dark} active={accent === name} onClick={() => setAccent(name)}>
              <ColorDot color={accentPresets[name]} />
              {name}
            </Chip>
          ))}
        </ControlRow>

        <ControlRow label="Button" dark={dark}>
          {(Object.keys(buttonPresets) as ButtonStyle[]).map((name) => (
            <Chip key={name} dark={dark} active={btnStyle === name} onClick={() => setBtnStyle(name)}>
              {name}
            </Chip>
          ))}
        </ControlRow>

        <ControlRow label="Icon" dark={dark}>
          {(Object.keys(iconOptions) as IconName[]).map((name) => (
            <Chip key={name} dark={dark} active={iconName === name} onClick={() => setIconName(name)}>
              {name}
            </Chip>
          ))}
        </ControlRow>

        <ControlRow label="Labels" dark={dark}>
          <Chip dark={dark} active={!japanese} onClick={() => setJapanese(false)}>English</Chip>
          <Chip dark={dark} active={japanese} onClick={() => setJapanese(true)}>日本語</Chip>
        </ControlRow>

        {/* Preview area */}
        <div
          style={{
            marginTop: 32,
            padding: 40,
            borderRadius: 12,
            background: dark ? '#16162a' : '#fff',
            border: `1px solid ${dark ? '#2a2a4a' : '#e0e0e0'}`,
            display: 'flex',
            justifyContent: 'center',
            minHeight: 80,
          }}
        >
          {!position && (
            <PortSwitcher
              theme={theme}
              icon={iconOptions[iconName]}
              labels={labels}
            />
          )}
          {position && (
            <span style={{ color: dark ? '#555' : '#bbb', fontSize: 13 }}>
              → fixed: {position}
            </span>
          )}
        </div>

        {/* Fixed position instance */}
        {position && (
          <PortSwitcher
            position={position}
            theme={theme}
            icon={iconOptions[iconName]}
            labels={labels}
          />
        )}
      </div>
    </div>
  );
}

function ControlRow({
  label,
  dark,
  children,
}: {
  label: string;
  dark: boolean;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: dark ? '#6b7280' : '#999',
          textTransform: 'uppercase',
          letterSpacing: 1,
          width: 64,
          flexShrink: 0,
        }}
      >
        {label}
      </span>
      {children}
    </div>
  );
}

function ColorDot({ color, border }: { color: string; border?: boolean }) {
  return (
    <span
      style={{
        display: 'inline-block',
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: color,
        marginRight: 4,
        verticalAlign: 'middle',
        border: border ? '1px solid rgba(128,128,128,0.3)' : undefined,
      }}
    />
  );
}

function Chip({
  dark,
  active,
  onClick,
  children,
}: {
  dark: boolean;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '4px 10px',
        borderRadius: 9999,
        fontSize: 11,
        border: 'none',
        cursor: 'pointer',
        background: active
          ? dark ? '#34d399' : '#1a1a2e'
          : dark ? '#2a2a4a' : '#e5e5e5',
        color: active
          ? dark ? '#1a1a2e' : '#fff'
          : dark ? '#888' : '#666',
        fontWeight: active ? 600 : 400,
        transition: 'all 0.15s',
        display: 'inline-flex',
        alignItems: 'center',
      }}
    >
      {children}
    </button>
  );
}
