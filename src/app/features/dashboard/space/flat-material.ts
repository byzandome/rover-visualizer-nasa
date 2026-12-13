import { ShaderMaterial, Texture, Vector3, Vector4 } from 'three';

/** Everything on the globe is flat colour that changes where day turns into night. */
const VERTEX = `
  uniform vec3 sun;
  uniform float size;
  varying float daylight;
  void main() {
    daylight = smoothstep(-0.08, 0.08, dot(normalize(position), sun));
    gl_PointSize = size;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = `
  uniform vec4 day;
  uniform vec4 night;
  varying float daylight;
  void main() {
    gl_FragColor = mix(night, day, daylight);
  }
`;

type Rgba = [number, number, number, number];

export function flat(sun: { value: Vector3 }, day: Rgba, night: Rgba, size = 1): ShaderMaterial {
  const solid = day[3] === 1 && night[3] === 1;
  return new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    // Three.js sorts see-through objects by distance, and everything on the globe shares a
    // centre: a solid surface in that pass would sometimes be drawn over its own coastlines.
    transparent: !solid,
    depthWrite: solid,
    uniforms: {
      sun,
      size: { value: size },
      day: { value: new Vector4(...day) },
      night: { value: new Vector4(...night) },
    },
  });
}

const SURFACE_VERTEX = `
  uniform vec3 sun;
  varying float daylight;
  varying vec2 at;
  void main() {
    daylight = dot(normalize(position), sun);
    at = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Daylight is measured per vertex and sharpened per pixel, as for the lines.
const SURFACE_FRAGMENT = `
  uniform sampler2D land;
  uniform vec3 seaDay;
  uniform vec3 seaNight;
  uniform vec3 soilDay;
  uniform vec3 soilNight;
  varying float daylight;
  varying vec2 at;
  void main() {
    float day = smoothstep(-0.08, 0.08, daylight);
    float ground = texture2D(land, at).r;
    vec3 sea = mix(seaNight, seaDay, day);
    vec3 soil = mix(soilNight, soilDay, day);
    gl_FragColor = vec4(mix(sea, soil, ground), 1.0);
  }
`;

type Rgb = [number, number, number];
export type Ground = Record<'seaDay' | 'seaNight' | 'soilDay' | 'soilNight', Rgb>;

/** Colours of the globe and of the lines can be changed without compiling the shaders again. */
export function paint(material: ShaderMaterial, day: Rgba, night: Rgba): void {
  (material.uniforms['day'].value as Vector4).set(...day);
  (material.uniforms['night'].value as Vector4).set(...night);
}

export function paintSurface(material: ShaderMaterial, ground: Ground): void {
  for (const name of ['seaDay', 'seaNight', 'soilDay', 'soilNight'] as const) {
    (material.uniforms[name].value as Vector3).set(...ground[name]);
  }
}

/** The globe itself: two flat tones, told apart by a mask that is white on land. */
export function surface(sun: { value: Vector3 }, land: Texture): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: SURFACE_VERTEX,
    fragmentShader: SURFACE_FRAGMENT,
    uniforms: {
      sun,
      land: { value: land },
      seaDay: { value: new Vector3() },
      seaNight: { value: new Vector3() },
      soilDay: { value: new Vector3() },
      soilNight: { value: new Vector3() },
    },
  });
}
