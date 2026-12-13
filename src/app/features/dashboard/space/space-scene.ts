import {
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Line,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Raycaster,
  RingGeometry,
  Scene as ThreeScene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import land from 'world-atlas/land-50m.json';
import { Asteroid } from '../../../core/models/space';
import { ThemeMode } from '../../../core/theme';
import {
  cityPoints,
  distanceRadius,
  placeByDistance,
  solarTime,
  subsolarPoint,
  toVector,
  unwrapRing,
  yawToShow,
} from './orbit';
import { flat, paint, paintSurface, surface } from './flat-material';
import { Palette, PALETTES } from './palette';
import { Scene } from './scene';

const DISTANCE = 6;
const SPIN = 0.00004;
const LABEL_PX = 24;

export class SpaceScene implements Scene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new ThreeScene();
  private readonly camera = new PerspectiveCamera(40, 1, 0.1, 100);
  private readonly world = new Group();
  private readonly rocks = new Group();
  private readonly marker = new Group();
  private readonly clocks = new Group();
  private readonly sun = { value: new Vector3() };
  private palette: Palette = PALETTES.dark;
  private readonly terminator = ring(1.004, this.palette.sun, 0.75);
  private readonly moonRing = ring(distanceRadius(1), this.palette.moon, 0.25);
  private readonly sky = stars(this.palette.stars);
  private readonly ground: ShaderMaterial;
  private readonly coasts: ShaderMaterial;
  private readonly grid: ShaderMaterial;
  private selected: string | null = null;
  /** The outline of the globe, which stays put while it turns. */
  private readonly limb = new LineLoop(
    new BufferGeometry().setFromPoints(
      Array.from({ length: 180 }, (_, i) => {
        const angle = (i * Math.PI) / 90;
        return new Vector3(Math.cos(angle), Math.sin(angle), 0);
      }),
    ),
    new LineBasicMaterial({ color: this.palette.line, opacity: 0.45, transparent: true }),
  );
  private readonly clock: number;
  private readonly resizer: ResizeObserver;
  private readonly watcher: IntersectionObserver;
  private asteroids: readonly Asteroid[] = [];
  private spinning = false;
  private zoomed = 1;
  private frame = 0;
  private disposed = false;
  private turnTo: number | null = null;
  private readonly still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

    const { sun } = this;
    const { coastDay, coastNight, gridDay, gridNight } = this.palette;
    this.ground = surface(sun, landMask());
    paintSurface(this.ground, this.palette);
    this.coasts = flat(sun, coastDay, coastNight);
    this.grid = flat(sun, gridDay, gridNight);
    const globe = new Mesh(new SphereGeometry(1, 96, 64), this.ground);
    const coasts = new LineSegments(coastlines(), this.coasts);
    const grid = new LineSegments(graticule(), this.grid);

    this.world.add(
      globe,
      grid,
      coasts,
      this.terminator,
      this.clocks,
      this.moonRing,
      this.rocks,
      this.marker,
    );
    this.scene.add(this.sky, this.limb, this.world);
    this.showTime();
    this.clock = window.setInterval(() => {
      this.showTime();
      this.draw();
    }, 60_000);
    // Start on the line between day and night, with the city lights in view.
    const { lon } = subsolarPoint(new Date());
    this.world.rotation.y = -Math.PI / 2 - ((lon + 95) * Math.PI) / 180;
    this.world.rotation.x = 0.25;
    // Without the night map the globe is still complete, only unlit.
    void this.lightCities().catch(() => undefined);

    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(canvas);
    // No point drawing what has been scrolled away.
    this.watcher = new IntersectionObserver(([entry]) =>
      entry.isIntersecting ? this.start() : this.stop(),
    );
    this.watcher.observe(canvas);
  }

  setAsteroids(asteroids: readonly Asteroid[]): void {
    this.asteroids = asteroids;
    clear(this.rocks);
    const shape = boulder();
    for (const asteroid of asteroids) {
      const color = asteroid.hazardous ? this.palette.danger : this.palette.near;
      const rock = new Mesh(shape, new MeshBasicMaterial({ color }));
      rock.rotation.set(asteroid.missLunar, asteroid.velocityKms, 0);
      rock.position.copy(placeByDistance(asteroid.id, asteroid.missLunar));
      const size = 0.012 + Math.min(asteroid.diameterMax, 600) / 34_000;
      rock.scale.setScalar(size);
      rock.userData['id'] = asteroid.id;
      // A ring as well as the colour marks the hazardous ones.
      if (asteroid.hazardous) {
        const halo = new Mesh(
          new RingGeometry(2.3, 2.55, 32),
          new MeshBasicMaterial({ color, transparent: true }),
        );
        halo.onBeforeRender = () => halo.quaternion.copy(this.facingCamera(rock));
        rock.add(halo);
      }
      this.rocks.add(rock);
    }
    this.draw();
  }

  select(id: string | null): void {
    this.selected = id;
    const spot = this.mark();
    if (spot) {
      // Go the short way round.
      const { y } = this.world.rotation;
      const turn = yawToShow(spot) - y;
      this.turnTo = y + Math.atan2(Math.sin(turn), Math.cos(turn));
      this.world.rotation.x = 0.25;
      if (this.still) {
        this.world.rotation.y = this.turnTo;
        this.turnTo = null;
      }
    }
    this.draw();
  }

  /** Draws the orbit and target of the selected object, and says where it is. */
  private mark(): Vector3 | null {
    clear(this.marker);
    const asteroid = this.asteroids.find((item) => item.id === this.selected);
    if (!asteroid) return null;
    const color = asteroid.hazardous ? this.palette.danger : this.palette.near;
    const spot = new Vector3().copy(placeByDistance(asteroid.id, asteroid.missLunar));
    const orbit = ring(spot.length(), color, 0.85);
    // Tilt the circle so that it runs through the object.
    orbit.quaternion.setFromUnitVectors(new Vector3(1, 0, 0), spot.clone().normalize());
    const beam = new Line(
      new BufferGeometry().setFromPoints([spot.clone().setLength(1.02), spot]),
      new LineBasicMaterial({ color }),
    );
    const target = new Mesh(
      new RingGeometry(0.11, 0.125, 48),
      new MeshBasicMaterial({ color: this.palette.target, transparent: true }),
    );
    target.position.copy(spot);
    target.onBeforeRender = () => target.quaternion.copy(this.facingCamera(this.marker));
    this.marker.add(orbit, beam, target);
    return spot;
  }

  setTheme(theme: ThemeMode): void {
    const palette = PALETTES[theme];
    this.palette = palette;
    paintSurface(this.ground, palette);
    paint(this.coasts, palette.coastDay, palette.coastNight);
    paint(this.grid, palette.gridDay, palette.gridNight);
    tint(this.limb, palette.line);
    tint(this.terminator, palette.sun);
    tint(this.moonRing, palette.moon);
    tint(this.sky, palette.stars);
    this.showTime();
    this.setAsteroids(this.asteroids);
    this.mark();
    this.draw();
  }

  pick(x: number, y: number): string | null {
    const point = new Vector2(
      (x / this.canvas.clientWidth) * 2 - 1,
      1 - (y / this.canvas.clientHeight) * 2,
    );
    const ray = new Raycaster();
    ray.setFromCamera(point, this.camera);
    let best: { id: string; miss: number } | null = null;
    // A generous radius: the rocks are only a few pixels wide.
    for (const rock of this.rocks.children) {
      const miss = ray.ray.distanceToPoint(rock.getWorldPosition(new Vector3()));
      if (miss < 0.14 && (!best || miss < best.miss)) best = { id: rock.userData['id'], miss };
    }
    return best?.id ?? null;
  }

  rotate(dx: number, dy: number): void {
    this.turnTo = null;
    this.world.rotation.y += dx * 0.006;
    this.world.rotation.x = Math.max(-1.2, Math.min(1.2, this.world.rotation.x + dy * 0.006));
    this.draw();
  }

  zoom(factor: number): void {
    this.zoomed = Math.max(0.6, Math.min(2.2, this.zoomed * factor));
    this.resize();
  }

  setSpinning(spinning: boolean): void {
    this.spinning = spinning;
  }

  dispose(): void {
    this.disposed = true;
    this.stop();
    window.clearInterval(this.clock);
    this.resizer.disconnect();
    this.watcher.disconnect();
    clear(this.scene);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /** Where day ends, and what time it is around the equator. */
  private showTime(): void {
    const now = new Date();
    const { lat, lon } = subsolarPoint(now);
    this.sun.value.copy(toVector(lat, lon));
    // The ring lies flat, around +y: tip it over so that it goes around the Sun.
    this.terminator.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), this.sun.value);
    clear(this.clocks);
    for (let meridian = -180; meridian < 180; meridian += 30) {
      const label = timeLabel(solarTime(meridian, now), this.palette);
      label.position.copy(toVector(0, meridian, 1.06));
      this.clocks.add(label);
    }
    this.scaleClocks();
  }

  /** Labels keep the same size on screen, whatever the zoom or the device. */
  private scaleClocks(): void {
    // With no size attenuation, 2·tan(fov/2) spans the whole height of the canvas.
    const height =
      (LABEL_PX / (this.canvas.clientHeight || 1)) * 2 * Math.tan((20 * Math.PI) / 180);
    for (const label of this.clocks.children) label.scale.set((height * 128) / 48, height, 1);
  }

  private async lightCities(): Promise<void> {
    const image = new Image();
    image.src = 'images/earth-night.webp';
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: 1440, height: 720 });
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context || this.disposed) return;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      'position',
      new Float32BufferAttribute(cityPoints(data, canvas.width, canvas.height), 3),
    );
    const size = 1.3 * this.renderer.getPixelRatio();
    this.world.add(
      new Points(geometry, flat(this.sun, [1, 0.78, 0.4, 0], [1, 0.78, 0.4, 0.95], size)),
    );
    this.draw();
  }

  private facingCamera(parent: Object3D) {
    return parent.getWorldQuaternion(this.camera.quaternion.clone()).invert();
  }

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // Step back on tall screens so the Earth is not cropped at the sides.
    this.camera.position.z = (DISTANCE * Math.max(1, 0.95 / this.camera.aspect)) / this.zoomed;
    this.camera.updateProjectionMatrix();
    // Seen in perspective, the edge of a unit sphere is a little wider than 1.
    const distance = this.camera.position.z;
    this.limb.scale.setScalar(distance / Math.sqrt(distance * distance - 1));
    this.scaleClocks();
    this.draw();
  }

  private draw(): void {
    this.renderer.render(this.scene, this.camera);
  }

  private start(): void {
    let last = performance.now();
    const tick = (now: number) => {
      if (this.turnTo !== null) {
        const left = this.turnTo - this.world.rotation.y;
        this.world.rotation.y += left * 0.1;
        if (Math.abs(left) < 0.002) this.turnTo = null;
        this.draw();
      } else if (this.spinning) {
        this.world.rotation.y += (now - last) * SPIN;
        this.draw();
      }
      last = now;
      this.frame = requestAnimationFrame(tick);
    };
    this.stop();
    this.draw();
    this.frame = requestAnimationFrame(tick);
  }

  private stop(): void {
    cancelAnimationFrame(this.frame);
  }
}

/** An icosahedron with its corners pushed in and out. */
function boulder(): IcosahedronGeometry {
  const geometry = new IcosahedronGeometry(1, 1);
  const position = geometry.getAttribute('position');
  const vertex = new Vector3();
  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i);
    // Depends only on the point, so faces that share a corner stay joined.
    const bump = 1 + 0.35 * Math.sin(vertex.x * 5 + vertex.y * 3) * Math.cos(vertex.z * 4);
    position.setXYZ(i, vertex.x * bump, vertex.y * bump, vertex.z * bump);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const TOPOLOGY = land as unknown as Topology<{ land: GeometryCollection }>;

/** Land painted white on an equirectangular canvas, which wraps straight onto the sphere. */
function landMask(): CanvasTexture {
  const canvas = Object.assign(document.createElement('canvas'), { width: 2048, height: 1024 });
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#fff';
  for (const { geometry } of feature(TOPOLOGY, TOPOLOGY.objects.land).features) {
    const polygons =
      geometry.type === 'Polygon'
        ? [geometry.coordinates]
        : geometry.type === 'MultiPolygon'
          ? geometry.coordinates
          : [];
    for (const polygon of polygons) {
      const rings = polygon.map(unwrapRing);
      // Again one turn to each side, for the parts that ran off the map.
      for (const shift of [-360, 0, 360]) {
        context.beginPath();
        for (const ring of rings) {
          ring.forEach(([lon, lat], i) => {
            const x = ((lon + shift + 180) / 360) * canvas.width;
            const y = ((90 - lat) / 180) * canvas.height;
            if (i) context.lineTo(x, y);
            else context.moveTo(x, y);
          });
          context.closePath();
        }
        context.fill('evenodd');
      }
    }
  }
  return new CanvasTexture(canvas);
}

/** Coastlines from Natural Earth, lifted just above the globe. */
function coastlines(): BufferGeometry {
  const points: number[] = [];
  for (const line of mesh(TOPOLOGY, TOPOLOGY.objects.land).coordinates) {
    for (let i = 1; i < line.length; i++) {
      for (const [lon, lat] of [line[i - 1], line[i]]) {
        const { x, y, z } = toVector(lat, lon, 1.002);
        points.push(x, y, z);
      }
    }
  }
  return segments(points);
}

/** A meridian for every two hours, and the parallels every thirty degrees. */
function graticule(): BufferGeometry {
  const points: number[] = [];
  const add = (lat: number, lon: number) => {
    const { x, y, z } = toVector(lat, lon, 1.001);
    points.push(x, y, z);
  };
  for (let lon = -180; lon < 180; lon += 30) {
    for (let lat = -90; lat < 90; lat += 3) {
      add(lat, lon);
      add(lat + 3, lon);
    }
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lon = -180; lon < 180; lon += 3) {
      add(lat, lon);
      add(lat, lon + 3);
    }
  }
  return segments(points);
}

function segments(points: number[]): BufferGeometry {
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points, 3));
}

function timeLabel(text: string, { labelBack, labelText }: Palette): Sprite {
  const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 48 });
  const context = canvas.getContext('2d')!;
  context.fillStyle = labelBack;
  context.fillRect(14, 8, 100, 32);
  context.font = '600 26px "Instrument Sans Variable", sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = labelText;
  context.fillText(text, 64, 25);
  const sprite = new Sprite(
    new SpriteMaterial({ map: new CanvasTexture(canvas), sizeAttenuation: false }),
  );
  return sprite;
}

/** A circle in the equatorial plane. */
function ring(radius: number, color: number, opacity: number): LineLoop {
  const points = Array.from({ length: 180 }, (_, i) =>
    new Vector3().copy(toVector(0, i * 2, radius)),
  );
  return new LineLoop(
    new BufferGeometry().setFromPoints(points),
    new LineBasicMaterial({ color, opacity, transparent: true }),
  );
}

function tint(object: Object3D, color: number): void {
  ((object as Mesh).material as MeshBasicMaterial).color.set(color);
}

function stars(color: number): Points {
  const positions: number[] = [];
  // Evenly spread on a distant sphere, without randomness.
  for (let i = 0; i < 700; i++) {
    const lat = (Math.asin(((i * 0.754877) % 1) * 2 - 1) * 180) / Math.PI;
    const { x, y, z } = toVector(lat, (i * 137.508) % 360, 40);
    positions.push(x, y, z);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  return new Points(
    geometry,
    new PointsMaterial({
      color,
      size: 1,
      sizeAttenuation: false,
      opacity: 0.45,
      transparent: true,
    }),
  );
}

/** Removes the children and frees their GPU memory. */
function clear(parent: Object3D): void {
  parent.traverse((object) => {
    if (object === parent) return;
    const { geometry, material } = object as Mesh;
    geometry?.dispose();
    if (material) {
      (material as unknown as SpriteMaterial).map?.dispose();
      (material as ShaderMaterial).dispose();
    }
  });
  parent.clear();
}
