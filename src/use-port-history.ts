import { useState, useEffect } from 'react';

const HISTORY_STORAGE_KEY = 'dev-port-switcher-history';

type UsePortHistoryOptions = {
  onNavigate?: (url: string, port: string) => void;
};

export function usePortHistory({ onNavigate }: UsePortHistoryOptions) {
  const [isLocalhost, setIsLocalhost] = useState(false);
  const [currentPort, setCurrentPort] = useState('');
  const [historyPorts, setHistoryPorts] = useState<string[]>([]);
  const [newPort, setNewPort] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      setIsLocalhost(true);
      setCurrentPort(
        window.location.port ||
          (window.location.protocol === 'https:' ? '443' : '80')
      );
      const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (stored) {
        try {
          setHistoryPorts(JSON.parse(stored));
        } catch {
          // ignore
        }
      }
    }
  }, []);

  const persistHistory = (ports: string[]) => {
    setHistoryPorts(ports);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(ports));
  };

  const addPort = () => {
    const port = newPort.trim();
    const portNum = Number(port);
    if (
      !port ||
      !Number.isInteger(portNum) ||
      portNum < 1 ||
      portNum > 65535 ||
      historyPorts.includes(port) ||
      port === currentPort
    ) {
      setNewPort('');
      return;
    }
    persistHistory([...historyPorts, port]);
    setNewPort('');
  };

  const removeFromHistory = (port: string) => {
    persistHistory(historyPorts.filter((p) => p !== port));
  };

  const navigateToPort = (port: string) => {
    if (!historyPorts.includes(port)) {
      persistHistory([...historyPorts, port]);
    }
    const url = `${window.location.protocol}//${window.location.hostname}:${port}${window.location.pathname}`;
    if (onNavigate) {
      onNavigate(url, port);
    } else {
      window.open(url, '_blank');
    }
    setOpen(false);
  };

  const sortedHistoryPorts = [...historyPorts].sort(
    (a, b) => Number(a) - Number(b)
  );

  return {
    isLocalhost,
    currentPort,
    newPort,
    setNewPort,
    open,
    setOpen,
    historyPorts: sortedHistoryPorts,
    addPort,
    navigateToPort,
    removeFromHistory,
  };
}
