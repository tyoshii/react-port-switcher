import { describe, it, expect, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { PortSwitcher } from '../port-switcher';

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

describe('PortSwitcher', () => {
  beforeEach(() => {
    localStorage.clear();
    mockLocalhost('3000');
  });

  it('returns null on non-localhost', () => {
    mockNonLocalhost();
    const { container } = render(<PortSwitcher />);
    expect(container.innerHTML).toBe('');
  });

  it('renders with current port number', () => {
    const { getByText } = render(<PortSwitcher />);
    expect(getByText('3000')).toBeTruthy();
  });

  it('applies theme CSS variables', () => {
    const { container } = render(
      <PortSwitcher
        theme={{
          textColor: '#fff',
          backgroundColor: '#000',
          accentColor: '#f00',
          mutedColor: '#888',
        }}
      />
    );
    const wrapper = container.querySelector('.rps-wrapper');
    expect(wrapper).toBeTruthy();
    const style = (wrapper as HTMLElement).style;
    expect(style.getPropertyValue('--rps-text-color')).toBe('#fff');
    expect(style.getPropertyValue('--rps-background-color')).toBe('#000');
    expect(style.getPropertyValue('--rps-accent-color')).toBe('#f00');
    expect(style.getPropertyValue('--rps-muted-color')).toBe('#888');
  });
});
