import * as Popover from '@radix-ui/react-popover';
import * as Tabs from '@radix-ui/react-tabs';
import type { PortSwitcherProps } from './types';
import { usePortScanner } from './use-port-scanner';
import { MonitorIcon, PlusIcon, XIcon, ExternalLinkIcon } from './icons';
import './port-switcher.css';
import type { CSSProperties } from 'react';

export function PortSwitcher({
  position,
  className,
  theme,
  icon,
  portRange = { start: 3000, end: 3010 },
  onNavigate,
  labels,
}: PortSwitcherProps) {
  const {
    isLocalhost,
    currentPort,
    savedPorts,
    newPort,
    setNewPort,
    open,
    setOpen,
    historyPorts,
    alivePorts,
    checking,
    sortedPorts,
    addPort,
    removePort,
    navigateToPort,
    removeFromHistory,
  } = usePortScanner({ portRange, onNavigate });

  if (!isLocalhost) return null;

  const cssVars: CSSProperties = {};
  if (theme?.textColor) (cssVars as Record<string, string>)['--rps-text-color'] = theme.textColor;
  if (theme?.backgroundColor) (cssVars as Record<string, string>)['--rps-background-color'] = theme.backgroundColor;
  if (theme?.accentColor) (cssVars as Record<string, string>)['--rps-accent-color'] = theme.accentColor;
  if (theme?.mutedColor) (cssVars as Record<string, string>)['--rps-muted-color'] = theme.mutedColor;

  const wrapperClasses = [
    'rps-wrapper',
    position && 'rps-wrapper--fixed',
    position && `rps-pos-${position}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClasses} style={cssVars}>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <button className="rps-trigger" title={`Port ${currentPort}`}>
            {icon || <MonitorIcon />}
            <span>{currentPort}</span>
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <div className="rps-overlay" />
          <Popover.Content className="rps-popover" sideOffset={5} align="center" style={cssVars}>
            <div className="rps-header">
              <span className="rps-header-title">{labels?.title ?? 'Port Switcher'}</span>
              <span className="rps-header-badge">:{currentPort}</span>
            </div>

            <Tabs.Root defaultValue="scan">
              <Tabs.List className="rps-tabs-list">
                <Tabs.Trigger className="rps-tabs-trigger" value="scan">
                  {labels?.scanTab ?? 'Scan'}
                </Tabs.Trigger>
                <Tabs.Trigger className="rps-tabs-trigger" value="history">
                  {labels?.historyTab ?? 'History'}
                </Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content value="scan">
                <div className="rps-port-list">
                  {checking ? (
                    <p className="rps-empty-text">{labels?.scanning ?? 'Scanning...'}</p>
                  ) : sortedPorts.length === 0 ? (
                    <p className="rps-empty-text">{labels?.noOtherPorts ?? 'No other ports found'}</p>
                  ) : (
                    sortedPorts.map((port) => {
                      const alive = alivePorts.has(port);
                      const isCustom = savedPorts.includes(port);
                      return (
                        <div key={port} className="rps-port-row">
                          <button
                            onClick={() => alive && navigateToPort(port)}
                            disabled={!alive}
                            className="rps-port-button"
                          >
                            <span
                              className={`rps-dot ${alive ? 'rps-dot--alive' : 'rps-dot--dead'}`}
                            />
                            <span>:{port}</span>
                            {alive && (
                              <ExternalLinkIcon className="rps-port-button-icon" />
                            )}
                          </button>
                          {isCustom && (
                            <button
                              onClick={() => removePort(port)}
                              className="rps-remove-button"
                            >
                              <XIcon />
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </Tabs.Content>

              <Tabs.Content value="history">
                <div className="rps-port-list">
                  {historyPorts.length === 0 ? (
                    <p className="rps-empty-text">{labels?.noHistory ?? 'No history yet'}</p>
                  ) : (
                    historyPorts.map((port) => {
                      const alive = alivePorts.has(port);
                      return (
                        <div key={port} className="rps-port-row">
                          <button
                            onClick={() => alive && navigateToPort(port)}
                            disabled={!alive}
                            className="rps-port-button"
                          >
                            <span
                              className={`rps-dot ${alive ? 'rps-dot--alive' : 'rps-dot--dead'}`}
                            />
                            <span>:{port}</span>
                            {alive && (
                              <ExternalLinkIcon className="rps-port-button-icon" />
                            )}
                          </button>
                          <button
                            onClick={() => removeFromHistory(port)}
                            className="rps-remove-button"
                          >
                            <XIcon />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </Tabs.Content>
            </Tabs.Root>

            <div className="rps-add-row">
              <input
                value={newPort}
                onChange={(e) => setNewPort(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addPort()}
                placeholder={labels?.portPlaceholder ?? 'Port number'}
                className="rps-add-input"
              />
              <button onClick={addPort} className="rps-add-button">
                <PlusIcon />
              </button>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
