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
  varying float daylight;
  varying vec2 at;
  void main() {
    float day = smoothstep(-0.08, 0.08, daylight);
    float ground = texture2D(land, at).r;
    vec3 sea = mix(vec3(0.0), vec3(0.045, 0.062, 0.095), day);
    vec3 soil = mix(vec3(0.055, 0.065, 0.085), vec3(0.19, 0.215, 0.265), day);
    gl_FragColor = vec4(mix(sea, soil, ground), 1.0);
  }
`;

/** The globe itself: two flat tones, told apart by a mask that is white on land. */
export function surface(sun: { value: Vector3 }, land: Texture): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: SURFACE_VERTEX,
    fragmentShader: SURFACE_FRAGMENT,
    uniforms: { sun, land: { value: land } },
  });
}
