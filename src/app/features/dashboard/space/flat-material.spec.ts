import { Texture, Vector3 } from 'three';
import { flat, surface } from './flat-material';

describe('flat material', () => {
  const sun = { value: new Vector3() };

  it('keeps a solid surface in the opaque pass, so it can never paint over the lines', () => {
    const globe = flat(sun, [0.1, 0.1, 0.1, 1], [0, 0, 0, 1]);
    expect(globe.transparent).toBe(false);
    expect(globe.depthWrite).toBe(true);
  });

  it('paints sea and land in the opaque pass as well', () => {
    const mask = new Texture();
    const globe = surface(sun, mask);
    expect(globe.transparent).toBe(false);
    expect(globe.uniforms['land'].value).toBe(mask);
  });

  it('blends anything see-through without hiding what is behind it', () => {
    for (const lines of [
      flat(sun, [1, 1, 1, 0.8], [1, 1, 1, 0.4]),
      flat(sun, [1, 1, 1, 0], [1, 1, 1, 1]),
    ]) {
      expect(lines.transparent).toBe(true);
      expect(lines.depthWrite).toBe(false);
    }
  });
});
