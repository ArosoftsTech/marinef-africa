import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

// Mock scrollTo and IntersectionObserver (not implemented in jsdom)
window.scrollTo = vi.fn() as any;

// Mock WebSocket to suppress undici Leaflet errors in jsdom
class MockWebSocket {
  url: string = '';
  readyState: number = 0;
  onopen: any = null;
  onclose: any = null;
  onerror: any = null;
  onmessage: any = null;
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  constructor(url: string) { this.url = url; }
  close() {}
  send() {}
  addEventListener() {}
  removeEventListener() {}
  dispatchEvent() {}
}
Object.defineProperty(window, 'WebSocket', { writable: true, configurable: true, value: MockWebSocket });

// Mock IntersectionObserver for motion/react whileInView
class MockIntersectionObserver {
  readonly root: Element | null = null;
  readonly rootMargin: string = '';
  readonly thresholds: ReadonlyArray<number> = [];
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] { return []; }
}

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

// Mock AudioContext for playChime
class MockAudioContext {
  currentTime = 0;
  createOscillator() { return { frequency: { setValueAtTime: vi.fn() }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() }; }
  createGain() { return { gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn() }; }
  connect() {}
  destination = {};
}

Object.defineProperty(window, 'AudioContext', {
  writable: true,
  configurable: true,
  value: MockAudioContext,
});

Object.defineProperty(window, 'webkitAudioContext', {
  writable: true,
  configurable: true,
  value: MockAudioContext,
});
