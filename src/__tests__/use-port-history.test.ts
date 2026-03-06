import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePortHistory } from '../use-port-history';

function mockLocalhost(port = '3000') {
  Object.defineProperty(window, 'location', {
    value: {
      hostname: 'localhost',
      port,
      protocol: 'http:',
      pathname: '/',
    },
    writable: true,
  });
}

function mockNonLocalhost() {
  Object.defineProperty(window, 'location', {
    value: {
      hostname: 'example.com',
      port: '',
      protocol: 'https:',
      pathname: '/',
    },
    writable: true,
  });
}

describe('usePortHistory', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    mockLocalhost('3000');
  });

  it('detects localhost', () => {
    const { result } = renderHook(() => usePortHistory({}));
    expect(result.current.isLocalhost).toBe(true);
    expect(result.current.currentPort).toBe('3000');
  });

  it('detects non-localhost', () => {
    mockNonLocalhost();
    const { result } = renderHook(() => usePortHistory({}));
    expect(result.current.isLocalhost).toBe(false);
  });

  describe('addPort', () => {
    it('adds a valid port to history', () => {
      const { result } = renderHook(() => usePortHistory({}));
      act(() => {
        result.current.setNewPort('8080');
      });
      act(() => {
        result.current.addPort();
      });
      expect(result.current.historyPorts).toContain('8080');
      expect(result.current.newPort).toBe('');
    });

    it('rejects duplicate ports', () => {
      const { result } = renderHook(() => usePortHistory({}));
      act(() => {
        result.current.setNewPort('8080');
      });
      act(() => {
        result.current.addPort();
      });
      act(() => {
        result.current.setNewPort('8080');
      });
      act(() => {
        result.current.addPort();
      });
      expect(result.current.historyPorts.filter((p) => p === '8080')).toHaveLength(1);
    });

    it('rejects out-of-range ports', () => {
      const { result } = renderHook(() => usePortHistory({}));

      act(() => {
        result.current.setNewPort('0');
      });
      act(() => {
        result.current.addPort();
      });
      expect(result.current.historyPorts).toHaveLength(0);

      act(() => {
        result.current.setNewPort('65536');
      });
      act(() => {
        result.current.addPort();
      });
      expect(result.current.historyPorts).toHaveLength(0);
    });

    it('rejects the current port', () => {
      const { result } = renderHook(() => usePortHistory({}));
      act(() => {
        result.current.setNewPort('3000');
      });
      act(() => {
        result.current.addPort();
      });
      expect(result.current.historyPorts).toHaveLength(0);
    });
  });

  describe('removeFromHistory', () => {
    it('removes a port from history', () => {
      const { result } = renderHook(() => usePortHistory({}));
      act(() => {
        result.current.setNewPort('8080');
      });
      act(() => {
        result.current.addPort();
      });
      expect(result.current.historyPorts).toContain('8080');

      act(() => {
        result.current.removeFromHistory('8080');
      });
      expect(result.current.historyPorts).not.toContain('8080');
    });
  });

  describe('navigateToPort', () => {
    it('adds port to history on navigate', () => {
      const onNavigate = vi.fn();
      const { result } = renderHook(() => usePortHistory({ onNavigate }));

      act(() => {
        result.current.setOpen(true);
      });
      act(() => {
        result.current.navigateToPort('4000');
      });

      expect(result.current.historyPorts).toContain('4000');
      expect(onNavigate).toHaveBeenCalledWith(
        'http://localhost:4000/',
        '4000'
      );
    });
  });
});
