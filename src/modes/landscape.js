import * as THREE from 'three';

const vertexShader = `
  uniform float uTime;
  uniform float uFlow;
  uniform float uSeed;
  varying float vHeight;
  varying float vSlope;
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
  float heightAt(vec2 xz) {
    float h = fbm(xz * 0.012) * 18.0;
    h += fbm(xz * 0.05 + uTime * uFlow * 0.08) * 4.0;
    return h;
  }
  void main() {
    vec3 p = position;
    float h = heightAt(p.xz);
    float e = 2.0;
    float slope = length(vec2(heightAt(p.xz + vec2(e, 0.0)) - h, heightAt(p.xz + vec2(0.0, e)) - h)) / e;
    p.y += h;
    vHeight = h;
    vSlope = slope;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDist = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const transferGlsl = `
  vec3 sRGBTransferOETF(vec3 value) {
    vec3 c = max(value, vec3(0.0));
    return mix(
      pow(c, vec3(0.41666)) * 1.055 - vec3(0.055),
      c * 12.92,
      vec3(lessThanEqual(c, vec3(0.0031308)))
    );
  }
`;

const fragmentShader = `
  uniform vec3 uPalette[4];
  uniform float uOpacity;
  uniform float uFogScale;
  varying float vHeight;
  varying float vSlope;
  varying float vDist;
  ${transferGlsl}
  void main() {
    float h = clamp(vHeight / 22.0, 0.0, 1.0);
    float s = clamp(vSlope, 0.0, 1.0);
    vec3 col = mix(uPalette[1], uPalette[0], h);
    col = mix(col, uPalette[2], s);
    col = mix(col, uPalette[3], h * s);
    float yNorm = gl_FragCoord.y / 1080.0;
    float screenT = clamp((yNorm - 0.14) / 0.34, 0.0, 1.0);
    float distT = clamp((vDist - 14.0) / 36.0, 0.0, 1.0);
    float screenFog = screenT * screenT * screenT * (screenT * (screenT * 6.0 - 15.0) + 10.0);
    float distFog = distT * distT * distT * (distT * (distT * 6.0 - 15.0) + 10.0);
    float fog = max(screenFog, distFog);
    vec3 encodedFog = sRGBTransferOETF(uPalette[0] * uFogScale);
    gl_FragColor = vec4(mix(sRGBTransferOETF(col), encodedFog, fog), uOpacity);
  }
`;

const skyVertexShader = `
  void main() {
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

const skyFragmentShader = `
  uniform vec3 uPalette[4];
  uniform float uFogScale;
  ${transferGlsl}
  void main() {
    gl_FragColor = vec4(sRGBTransferOETF(uPalette[0] * uFogScale), 1.0);
  }
`;

export const HORIZON_FOG = 0.25;

export function horizonColor(rgb) {
  return [rgb[0] * HORIZON_FOG, rgb[1] * HORIZON_FOG, rgb[2] * HORIZON_FOG];
}

export function linearToSRGB(channel) {
  return channel < 0.0031308 ? channel * 12.92 : 1.055 * Math.pow(channel, 0.41666) - 0.055;
}

export function createLandscape() {
  const uniforms = {
    uTime: { value: 0 },
    uFlow: { value: 0.5 },
    uSeed: { value: 1 },
    uOpacity: { value: 1 },
    uFogScale: { value: HORIZON_FOG },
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
  const terrain = new THREE.Mesh(geo, material);
  const skyGeo = new THREE.BufferGeometry();
  skyGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const sky = new THREE.Mesh(skyGeo, new THREE.ShaderMaterial({
    uniforms: {
      uPalette: uniforms.uPalette,
      uFogScale: uniforms.uFogScale,
    },
    vertexShader: skyVertexShader,
    fragmentShader: skyFragmentShader,
    depthTest: false,
    depthWrite: false,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  scene.add(terrain);
  scene.add(sky);
  return {
    scene,
    ortho: false,
    groups: [{ name: 'terrain', material, uniform: 'uOpacity' }],
    update(dt, params) {
      uniforms.uTime.value += dt;
      uniforms.uFlow.value = params.flow;
      uniforms.uSeed.value = params.seed;
      uniforms.uFogScale.value = HORIZON_FOG;
      for (let i = 0; i < 4; i += 1) {
        const color = new THREE.Color(params.palette[i]);
        uniforms.uPalette.value[i].set(color.r, color.g, color.b);
      }
      const fog = horizonColor([
        uniforms.uPalette.value[0].x,
        uniforms.uPalette.value[0].y,
        uniforms.uPalette.value[0].z,
      ]);
      scene.background.setRGB(fog[0], fog[1], fog[2]);
    },
  };
}
