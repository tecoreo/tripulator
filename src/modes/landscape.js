import * as THREE from 'three';

const vertexShader = `
  uniform float uTime;
  uniform float uFlow;
  uniform float uSeed;
  varying float vHeight;
  varying float vDist;
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i += 1) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }
  void main() {
    vec3 p = position;
    float h = fbm(p.xz * 0.012) * 18.0;
    h += fbm(p.xz * 0.05 + uTime * uFlow * 0.08) * 4.0;
    p.y += h;
    vHeight = h;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDist = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = `
  uniform vec3 uPalette[4];
  uniform float uOpacity;
  varying float vHeight;
  varying float vDist;
  void main() {
    float h = clamp(vHeight / 22.0, 0.0, 1.0);
    vec3 col = mix(uPalette[0], uPalette[1], smoothstep(0.15, 0.45, h));
    col = mix(col, uPalette[2], smoothstep(0.4, 0.7, h));
    col = mix(col, uPalette[3], smoothstep(0.72, 1.0, h));
    float fog = smoothstep(30.0, 180.0, vDist);
    col = mix(col, uPalette[0] * 0.25, fog);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

export function createLandscape() {
  const uniforms = {
    uTime: { value: 0 },
    uFlow: { value: 0.5 },
    uSeed: { value: 1 },
    uOpacity: { value: 1 },
    uPalette: { value: [new THREE.Vector3(1, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0.4, 0), new THREE.Vector3(0, 1, 1)] },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
  });
  const geo = new THREE.PlaneGeometry(520, 520, 200, 200);
  geo.rotateX(-Math.PI / 2);
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(400, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vDir;
        uniform vec3 uPalette[4];
        void main() {
          float up = clamp(normalize(vDir).y * 0.65 + 0.35, 0.0, 1.0);
          vec3 col = mix(uPalette[0] * 0.55, uPalette[2] * 0.85, up);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  const scene = new THREE.Scene();
  scene.add(sky);
  scene.add(new THREE.Mesh(geo, material));
  return {
    scene,
    ortho: false,
    groups: [{ name: 'terrain', material, uniform: 'uOpacity' }],
    update(dt, params) {
      uniforms.uTime.value += dt;
      uniforms.uFlow.value = params.flow;
      uniforms.uSeed.value = params.seed;
      for (let i = 0; i < 4; i += 1) {
        const color = new THREE.Color(params.palette[i]);
        uniforms.uPalette.value[i].set(color.r, color.g, color.b);
      }
    },
  };
}
