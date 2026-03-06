import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'dev-port-switcher-ports';
const HISTORY_STORAGE_KEY = 'dev-port-switcher-history';

type UsePortScannerOptions = {
  portRange: { start: number; end: number };
  onNavigate?: (url: string, port: string) => void;
};

export function usePortScanner({ portRange, onNavigate }: UsePortScannerOptions) {
  const [isLocalhost, setIsLocalhost] = useState(false);
  const [currentPort, setCurrentPort] = useState('');
  const [savedPorts, setSavedPorts] = useState<string[]>([]);
  const [newPort, setNewPort] = useState('');
  const [open, setOpen] = useState(false);
  const [historyPorts, setHistoryPorts] = useState<string[]>([]);
  const [alivePorts, setAlivePorts] = useState<Set<string>>(new Set());
  const [checking, setChecking] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      setIsLocalhost(true);
      setCurrentPort(
        window.location.port ||
          (window.location.protocol === 'https:' ? '443' : '80')
      );
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          setSavedPorts(JSON.parse(stored));
        } catch {
          // ignore
        }
      }
      const historyStored = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (historyStored) {
        try {
          setHistoryPorts(JSON.parse(historyStored));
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
      }
    },
    []
  );

  useEffect(() => {
    if (open && isLocalhost) {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const portsToCheck: string[] = [];
      for (let p = portRange.start; p <= portRange.end; p++) {
        if (String(p) !== currentPort) {
          portsToCheck.push(String(p));
        }
      }
      for (const p of [...savedPorts, ...historyPorts]) {
        if (p !== currentPort && !portsToCheck.includes(p)) {
          portsToCheck.push(p);
        }
      }
      checkAlivePorts(portsToCheck, controller.signal);

      return () => controller.abort();
    }
  }, [open, isLocalhost, currentPort, savedPorts, historyPorts, checkAlivePorts, portRange.start, portRange.end]);

  const persistPorts = (ports: string[]) => {
    setSavedPorts(ports);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ports));
  };

  const addToHistory = (port: string) => {
    setHistoryPorts((prev) => {
      if (prev.includes(port)) return prev;
      const next = [...prev, port];
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const removeFromHistory = (port: string) => {
    setHistoryPorts((prev) => {
      const next = prev.filter((p) => p !== port);
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const addPort = () => {
    const port = newPort.trim();
    const portNum = Number(port);
    if (
      !port ||
      !Number.isInteger(portNum) ||
      portNum < 1 ||
      portNum > 65535 ||
      savedPorts.includes(port) ||
      port === currentPort
    ) {
      setNewPort('');
      return;
    }
    persistPorts([...savedPorts, port]);
    addToHistory(port);
    setNewPort('');
  };

  const removePort = (port: string) => {
    persistPorts(savedPorts.filter((p) => p !== port));
  };

  const navigateToPort = (port: string) => {
    addToHistory(port);
    const url = `${window.location.protocol}//${window.location.hostname}:${port}${window.location.pathname}`;
    if (onNavigate) {
      onNavigate(url, port);
    } else {
      window.open(url, '_blank');
    }
    setOpen(false);
  };

  // Collect all candidate ports (from range + saved), excluding current
  const allPorts = new Set<string>();
  for (let p = portRange.start; p <= portRange.end; p++) {
    if (String(p) !== currentPort) allPorts.add(String(p));
  }
  for (const p of savedPorts) {
    if (p !== currentPort) allPorts.add(p);
  }
  const sortedPorts = Array.from(allPorts).sort(
    (a, b) => Number(a) - Number(b)
  );

  const sortedHistoryPorts = [...historyPorts].sort(
    (a, b) => Number(a) - Number(b)
  );

  return {
    isLocalhost,
    currentPort,
    savedPorts,
    newPort,
    setNewPort,
    open,
    setOpen,
    historyPorts: sortedHistoryPorts,
    alivePorts,
    checking,
    sortedPorts,
    addPort,
    removePort,
    navigateToPort,
    removeFromHistory,
  };
}
