import * as THREE from 'three';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uFlow;
  uniform float uOpacity;
  uniform vec3 uPalette[4];
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    p.x *= 1.777;
    float r = length(p);
    float a = atan(p.y, p.x);
    float z = 1.0 / max(r, 0.015);
    float flow = uTime * (0.35 + uFlow * 3.2);
    float spoke = sin(a * 10.0 + z * 1.4);
    float streak = sin(z * 7.0 - flow * 8.0 + spoke * 2.0);
    float band = smoothstep(-0.2, 0.85, streak);
    float ring = fract(z * 0.18 - flow * 0.35);
    float gate = step(0.55, ring) * step(ring, 0.72);
    vec3 col = mix(uPalette[0], uPalette[1], 0.5 + 0.5 * sin(a * 3.0 + flow));
    col = mix(col, uPalette[2], band);
    col = mix(col, uPalette[3], gate);
    float walls = smoothstep(0.05, 0.9, r);
    col *= 0.25 + walls * (0.9 + streak * streak);
    col += uPalette[1] * pow(walls, 3.0) * 0.35;
    float core = smoothstep(0.22, 0.0, r);
    col += mix(uPalette[0], uPalette[3], 0.5) * core;
    gl_FragColor = vec4(col, uOpacity);
  }
`;

export function createTunnel() {
  const uniforms = {
    uTime: { value: 0 },
    uFlow: { value: 0.5 },
    uOpacity: { value: 1 },
    uPalette: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
  return {
    scene,
    ortho: true,
    groups: [{ name: 'tunnel', material, uniform: 'uOpacity' }],
    update(dt, params) {
      uniforms.uTime.value += dt;
      uniforms.uFlow.value = params.flow;
      paintPalette(uniforms.uPalette.value, params.palette);
    },
  };
}

export function paintPalette(target, hexes) {
  for (let i = 0; i < 4; i += 1) {
    const color = new THREE.Color(hexes[i]);
    target[i].set(color.r, color.g, color.b);
  }
}
