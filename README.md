# @tyoshii/react-port-switcher

[![npm version](https://img.shields.io/npm/v/@tyoshii/react-port-switcher)](https://www.npmjs.com/package/@tyoshii/react-port-switcher)
[![license](https://img.shields.io/npm/l/@tyoshii/react-port-switcher)](./LICENSE)

A lightweight React component that scans localhost ports and lets you quickly switch between running dev servers. Perfect for microservice or monorepo setups where multiple services run on different ports.

## Features

- Scans a configurable range of localhost ports for active servers
- One-click navigation to any detected port
- Remembers manually added ports and visit history
- Fully customizable theme (colors via CSS variables)
- Fixed or inline positioning
- Only renders on `localhost` — zero overhead in production

## Install

```bash
npm install @tyoshii/react-port-switcher
```

## Quick Start

```tsx
import { PortSwitcher } from '@tyoshii/react-port-switcher';
import '@tyoshii/react-port-switcher/styles.css';

function App() {
  return <PortSwitcher position="bottom-right" />;
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `position` | `'top-left' \| 'top-center' \| 'top-right' \| 'bottom-left' \| 'bottom-center' \| 'bottom-right'` | — | Fixed position on screen. Omit for inline placement. |
| `className` | `string` | — | Additional CSS classes for the wrapper. |
| `theme` | `{ textColor?, backgroundColor?, accentColor?, mutedColor? }` | — | Color customization via CSS variables. |
| `icon` | `ReactNode` | Monitor icon | Custom trigger icon. |
| `portRange` | `{ start: number; end: number }` | `{ start: 3000, end: 3010 }` | Port scan range. |
| `onNavigate` | `(url: string, port: string) => void` | Opens new tab | Custom navigation handler. |

## Theme Example

```tsx
<PortSwitcher
  position="bottom-right"
  theme={{
    textColor: '#fff',
    backgroundColor: '#1e1b4b',
    accentColor: '#facc15',
    mutedColor: '#a5b4fc',
  }}
/>
```

## Peer Dependencies

- `react` >= 18
- `react-dom` >= 18

## License

MIT
