import { TestBed } from '@angular/core/testing';
import { Asteroid } from '../../../core/models/space';
import { EarthStage } from './earth-stage';
import { SCENE_FACTORY, Scene } from './scene';

const rock = (id: string, missLunar: number, hazardous = false): Asteroid => ({
  id,
  name: `Rock ${id}`,
  date: '2026-12-13',
  missKm: missLunar * 384_400,
  missLunar,
  velocityKms: 12,
  diameterMin: 20,
  diameterMax: 40,
  hazardous,
  url: `https://ssd.jpl.nasa.gov/${id}`,
});

describe('EarthStage', () => {
  function fakeScene() {
    return {
      setAsteroids: vi.fn(),
      select: vi.fn(),
      pick: vi.fn(() => null),
      rotate: vi.fn(),
      zoom: vi.fn(),
      setSpinning: vi.fn(),
      setTheme: vi.fn(),
      dispose: vi.fn(),
    } satisfies Scene;
  }

  async function render(factory: () => Promise<Scene>) {
    TestBed.configureTestingModule({ providers: [{ provide: SCENE_FACTORY, useValue: factory }] });
    const fixture = TestBed.createComponent(EarthStage);
    fixture.componentRef.setInput('asteroids', [rock('a', 2), rock('b', 9, true)]);
    await fixture.whenStable();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const button = (text: string) =>
      [...host.querySelectorAll('button')].find((item) => item.textContent?.includes(text))!;
    return { fixture, host, button };
  }

  it('draws the asteroids and selects one from the list', async () => {
    const scene = fakeScene();
    const { fixture, host, button } = await render(async () => scene);
    expect(scene.setAsteroids).toHaveBeenLastCalledWith([
      expect.objectContaining({ id: 'a' }),
      expect.objectContaining({ id: 'b' }),
    ]);

    button('Rock b').click();
    await fixture.whenStable();
    expect(scene.select).toHaveBeenLastCalledWith('b');
    expect(button('Rock b').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('a[href="https://ssd.jpl.nasa.gov/b"]')).not.toBeNull();
  });

  it('scrolls the list to the asteroid picked in the scene', async () => {
    const scene = { ...fakeScene(), pick: vi.fn(() => 'b') };
    const { fixture, host, button } = await render(async () => scene);
    const list = host.querySelector('ul')!;
    const scrollBy = vi.fn();
    list.scrollBy = scrollBy;
    const box = (top: number, height: number) => () => ({ top, height }) as DOMRect;
    list.getBoundingClientRect = box(100, 200);
    button('Rock b').getBoundingClientRect = box(500, 40);

    const canvas = host.querySelector('canvas')!;
    canvas.setPointerCapture = vi.fn();
    canvas.dispatchEvent(new MouseEvent('pointerdown'));
    canvas.dispatchEvent(new MouseEvent('pointerup'));
    await fixture.whenStable();

    // 500 - 100, less the 80 that leaves the row in the middle.
    expect(scrollBy).toHaveBeenCalledWith({ top: 320 });
  });

  it('can stop the movement', async () => {
    const scene = fakeScene();
    const { fixture, host } = await render(async () => scene);
    host.querySelector<HTMLButtonElement>('[aria-label="Pause rotation"]')!.click();
    await fixture.whenStable();
    expect(scene.setSpinning).toHaveBeenLastCalledWith(false);
  });

  it('zooms with control and the wheel, and leaves a plain wheel to the page', async () => {
    const scene = fakeScene();
    const { host } = await render(async () => scene);
    const canvas = host.querySelector('canvas')!;
    const wheel = (init: WheelEventInit) => {
      const event = new WheelEvent('wheel', { bubbles: true, cancelable: true, ...init });
      canvas.dispatchEvent(event);
      return event.defaultPrevented;
    };

    expect(wheel({ deltaY: 100 })).toBe(false);
    expect(scene.zoom).not.toHaveBeenCalled();

    expect(wheel({ deltaY: -100, ctrlKey: true })).toBe(true);
    expect(scene.zoom.mock.lastCall![0]).toBeGreaterThan(1);
    wheel({ deltaY: 100, metaKey: true });
    expect(scene.zoom.mock.lastCall![0]).toBeLessThan(1);
  });

  it('keeps the list when 3D is not available', async () => {
    const { host, button } = await render(() => Promise.reject(new Error('no WebGL')));
    expect(host.textContent).toContain('3D view is not available');
    expect(button('Rock a')).toBeDefined();
  });

  it('frees the scene when it goes away', async () => {
    const scene = fakeScene();
    const { fixture } = await render(async () => scene);
    fixture.destroy();
    expect(scene.dispose).toHaveBeenCalled();
  });
});
