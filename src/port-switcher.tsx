import * as Popover from '@radix-ui/react-popover';
import type { PortSwitcherProps } from './types';
import { usePortHistory } from './use-port-history';
import { MonitorIcon, PlusIcon, XIcon, ExternalLinkIcon } from './icons';
import './port-switcher.css';
import type { CSSProperties } from 'react';

export function PortSwitcher({
  position,
  className,
  theme,
  icon,
  onNavigate,
  labels,
}: PortSwitcherProps) {
  const {
    isLocalhost,
    currentPort,
    newPort,
    setNewPort,
    open,
    setOpen,
    historyPorts,
    alivePorts,
    checking,
    addPort,
    navigateToPort,
    removeFromHistory,
  } = usePortHistory({ onNavigate });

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
          <Popover.Content className="rps-popover" sideOffset={5} align="center" style={cssVars}>
            <div className="rps-header">
              <span className="rps-header-title">{labels?.title ?? 'Port Switcher'}</span>
              <span className="rps-header-badge">:{currentPort}</span>
            </div>

            <div className="rps-port-list">
              {checking && historyPorts.length === 0 ? (
                <p className="rps-empty-text">{labels?.empty ?? 'No ports yet'}</p>
              ) : historyPorts.length === 0 ? (
                <p className="rps-empty-text">{labels?.noHistory ?? 'No history yet'}</p>
              ) : (
                historyPorts.map((port) => {
                  const alive = alivePorts.has(port);
                  return (
                    <div key={port} className="rps-port-row">
                      <button
                        onClick={() => alive && navigateToPort(port)}
                        disabled={!alive && !checking}
                        className="rps-port-button"
                      >
                        <span
                          className={`rps-dot ${checking ? 'rps-dot--checking' : alive ? 'rps-dot--alive' : 'rps-dot--dead'}`}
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
