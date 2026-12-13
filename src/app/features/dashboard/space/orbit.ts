/** Geometry of the 3D view, kept apart from WebGL so it can be tested. Earth has radius 1. */
export interface Vector {
  x: number;
  y: number;
  z: number;
}

const RAD = Math.PI / 180;

/** Logarithmic, so the Moon's distance and two hundred times that both fit on screen. */
export function distanceRadius(missLunar: number): number {
  return 1.3 + 0.65 * Math.log10(1 + missLunar);
}

/** Same frame as the globe texture: +x is longitude 0, +y the north pole. */
export function toVector(lat: number, lon: number, radius = 1): Vector {
  const flat = Math.cos(lat * RAD) * radius;
  return {
    x: flat * Math.cos(lon * RAD),
    y: Math.sin(lat * RAD) * radius,
    z: -flat * Math.sin(lon * RAD),
  };
}

/**
 * NeoWs says how far an object passes, not where in the sky. The direction is made up from the
 * id so each object stays in the same place between visits.
 */
export function placeByDistance(id: string, missLunar: number): Vector {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  const lon = (hash % 3600) / 10 - 180;
  const lat = ((hash >>> 12) % 700) / 10 - 35;
  return toVector(lat, lon, distanceRadius(missLunar));
}

/** Turn about the vertical axis that brings a point to the front, a little to the right. */
export function yawToShow({ x, y, z }: Vector): number {
  const aside = Math.asin(Math.min(1, 0.8 / Math.hypot(x, y, z)));
  return -Math.PI / 2 - Math.atan2(-z, x) + aside;
}

/** Where the Sun is overhead. Good to about a degree, plenty for shading a globe. */
export function subsolarPoint(date: Date): { lat: number; lon: number } {
  const dayOfYear = (date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86_400_000;
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60;
  return {
    lat: -23.44 * Math.cos(((dayOfYear + 10) * 360 * RAD) / 365),
    lon: (12 - hours) * 15,
  };
}

/** Solar time on a meridian: 15 degrees of longitude are one hour. */
export function solarTime(lon: number, date: Date): string {
  const minutes = date.getUTCHours() * 60 + date.getUTCMinutes() + lon * 4;
  const wrapped = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const two = (value: number) => String(value).padStart(2, '0');
  return `${two(Math.floor(wrapped / 60))}:${two(wrapped % 60)}`;
}

/** A point, as x, y, z, for every lit pixel of an equirectangular RGBA night map. */
export function cityPoints(pixels: Uint8ClampedArray, width: number, height: number): number[] {
  const points: number[] = [];
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      // City light is warm: red stays low on the bluish land and ice around it.
      if (pixels[(row * width + column) * 4] < 110) continue;
      const lat = 90 - ((row + 0.5) * 180) / height;
      const lon = ((column + 0.5) * 360) / width - 180;
      const { x, y, z } = toVector(lat, lon, 1.003);
      points.push(x, y, z);
    }
  }
  return points;
}

/**
 * Makes a ring of [longitude, latitude] drawable on a flat map: longitudes run on past 180
 * instead of jumping to the other side, and a ring around a pole is closed along that edge.
 */
export function unwrapRing(ring: readonly number[][]): [number, number][] {
  let turns = 0;
  const points = ring.map(([lon, lat], i): [number, number] => {
    const step = i ? lon - ring[i - 1][0] : 0;
    if (step > 180) turns -= 360;
    if (step < -180) turns += 360;
    return [lon + turns, lat];
  });
  const [first, last] = [points[0], points[points.length - 1]];
  if (Math.abs(last[0] - first[0]) > 180) {
    const pole = first[1] < 0 ? -90 : 90;
    points.push([last[0], pole], [first[0], pole]);
  }
  return points;
}
