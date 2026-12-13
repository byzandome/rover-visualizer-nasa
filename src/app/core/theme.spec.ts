import { TestBed } from '@angular/core/testing';
import { Theme } from './theme';

function systemPrefers(light: boolean) {
  const listeners: ((event: { matches: boolean }) => void)[] = [];
  vi.stubGlobal('matchMedia', () => ({
    matches: light,
    addEventListener: (_type: string, listener: (typeof listeners)[number]) =>
      listeners.push(listener),
  }));
  return (matches: boolean) => listeners.forEach((listener) => listener({ matches }));
}

describe('Theme', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it('follows the system until a theme is chosen', () => {
    const change = systemPrefers(true);
    const theme = TestBed.inject(Theme);
    expect(theme.mode()).toBe('light');
    change(false);
    expect(theme.mode()).toBe('dark');

    theme.toggle();
    change(false);
    expect(theme.mode()).toBe('light');
  });

  it('remembers the choice and puts it on the document', () => {
    systemPrefers(false);
    TestBed.inject(Theme).toggle();
    TestBed.tick();
    expect(document.documentElement.dataset['theme']).toBe('light');

    TestBed.resetTestingModule();
    expect(TestBed.inject(Theme).mode()).toBe('light');
  });
});
