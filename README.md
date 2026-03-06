# @tyoshii/react-port-switcher

Development port switcher component for React apps. Scan localhost ports and quickly navigate between running dev servers.

## Install

```bash
npm install @tyoshii/react-port-switcher
```

## Usage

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

## License

MIT
