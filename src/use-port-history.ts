import { useState, useEffect, useCallback, useRef } from 'react';

const HISTORY_STORAGE_KEY = 'dev-port-switcher-history';
const ALIVE_CACHE_TTL = 5_000;

type UsePortHistoryOptions = {
  onNavigate?: (url: string, port: string) => void;
};

export function usePortHistory({ onNavigate }: UsePortHistoryOptions) {
  const [isLocalhost, setIsLocalhost] = useState(false);
  const [currentPort, setCurrentPort] = useState('');
  const [historyPorts, setHistoryPorts] = useState<string[]>([]);
  const [alivePorts, setAlivePorts] = useState<Set<string>>(new Set());
  const [checking, setChecking] = useState(false);
  const [newPort, setNewPort] = useState('');
  const [open, setOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const lastCheckRef = useRef(0);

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

  const checkAlivePorts = useCallback(
    async (ports: string[], signal: AbortSignal) => {
      setChecking(true);
      const alive = new Set<string>();
      await Promise.all(
        ports.map(async (port) => {
          if (signal.aborted) return;
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 1500);
          const onParentAbort = () => controller.abort();
          signal.addEventListener('abort', onParentAbort, { once: true });
          try {
            await fetch(
              `${window.location.protocol}//${window.location.hostname}:${port}`,
              { signal: controller.signal, mode: 'no-cors' }
            );
            if (!signal.aborted) alive.add(port);
          } catch {
            // port not responding
          } finally {
            clearTimeout(timer);
            signal.removeEventListener('abort', onParentAbort);
          }
        })
      );
      if (!signal.aborted) {
        setAlivePorts(alive);
        setChecking(false);
        lastCheckRef.current = Date.now();
      }
    },
    []
  );

  useEffect(() => {
    if (open && isLocalhost) {
      if (Date.now() - lastCheckRef.current < ALIVE_CACHE_TTL) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const portsToCheck = historyPorts.filter((p) => p !== currentPort);
      if (portsToCheck.length > 0) {
        checkAlivePorts(portsToCheck, controller.signal);
      }

      return () => controller.abort();
    }
  }, [open, isLocalhost, currentPort, historyPorts, checkAlivePorts]);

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
    alivePorts,
    checking,
    addPort,
    navigateToPort,
    removeFromHistory,
  };
}
