import {
  distanceRadius,
  placeByDistance,
  subsolarPoint,
  toVector,
  yawToShow,
  cityPoints,
  solarTime,
  unwrapRing,
} from './orbit';

const length = ({ x, y, z }: { x: number; y: number; z: number }) => Math.hypot(x, y, z);

describe('orbit geometry', () => {
  it('turns an object towards the viewer, beside the globe rather than behind a panel', () => {
    for (const distance of [2, 17, 160]) {
      const spot = placeByDistance('3542519', distance);
      const yaw = yawToShow(spot);
      const x = spot.x * Math.cos(yaw) + spot.z * Math.sin(yaw);
      const z = -spot.x * Math.sin(yaw) + spot.z * Math.cos(yaw);
      expect(z).toBeGreaterThan(0);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(0.85);
    }
  });

  it('keeps every distance outside the Earth and in order', () => {
    const radii = [0.1, 1, 10, 70, 200].map(distanceRadius);
    expect(radii[0]).toBeGreaterThan(1.2);
    expect(radii).toEqual([...radii].sort((a, b) => a - b));
  });

  it('places an object at its distance, always in the same direction', () => {
    const spot = placeByDistance('3542519', 12);
    expect(length(spot)).toBeCloseTo(distanceRadius(12));
    expect(placeByDistance('3542519', 12)).toEqual(spot);
    expect(placeByDistance('54016', 12)).not.toEqual(spot);
  });

  it('maps latitude and longitude onto the globe texture', () => {
    expect(toVector(0, 0).x).toBeCloseTo(1);
    expect(toVector(0, 90).z).toBeCloseTo(-1);
    expect(toVector(90, 0).y).toBeCloseTo(1);
  });

  it('finds where the Sun is overhead', () => {
    const noon = subsolarPoint(new Date('2026-12-21T12:00:00Z'));
    expect(noon.lon).toBeCloseTo(0);
    expect(noon.lat).toBeCloseTo(-23.44, 0);
    expect(subsolarPoint(new Date('2026-06-21T18:00:00Z')).lon).toBeCloseTo(-90);
  });

  it('reads the solar time of a meridian', () => {
    const at = new Date('2026-12-13T18:30:00Z');
    expect(solarTime(0, at)).toBe('18:30');
    expect(solarTime(-90, at)).toBe('12:30');
    expect(solarTime(150, at)).toBe('04:30');
  });

  it('turns the bright pixels of a night map into points on the globe', () => {
    // A 4×2 map with one lit pixel, third column of the northern row.
    const pixels = new Uint8ClampedArray(4 * 2 * 4);
    pixels.set([255, 230, 180, 255], 2 * 4);
    const points = cityPoints(pixels, 4, 2);
    expect(points).toHaveLength(3);
    const expected = toVector(45, 45, 1.003);
    expect(points[0]).toBeCloseTo(expected.x);
    expect(points[1]).toBeCloseTo(expected.y);
    expect(points[2]).toBeCloseTo(expected.z);
  });

  it('keeps an outline that crosses the date line from sweeping across the flat map', () => {
    const lons = unwrapRing([
      [170, 0],
      [-170, 0],
      [-170, 10],
      [170, 10],
      [170, 0],
    ]).map(([lon]) => lon);
    expect(lons).toEqual([170, 190, 190, 170, 170]);
  });

  it('closes an outline that goes round a pole along the edge of the map', () => {
    const ring = unwrapRing([
      [0, -70],
      [120, -70],
      [-120, -70],
      [0, -70],
    ]);
    expect(ring.slice(-2)).toEqual([
      [360, -90],
      [0, -90],
    ]);
  });
});
