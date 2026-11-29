import * as THREE from 'three';
import { paintPalette } from './tunnel.js';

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
    float flow = uTime * (0.4 + uFlow * 2.4);
    float rays = pow(abs(sin(a * 8.0 + flow)), 8.0);
    float pulse = 0.5 + 0.5 * sin(r * 18.0 - flow * 6.0);
    vec3 col = mix(uPalette[2], uPalette[0], pulse);
    col = mix(col, uPalette[3], rays);
    col += uPalette[1] * smoothstep(0.9, 0.0, r) * 0.45;
    col *= 0.35 + rays * 1.4 + pulse * 0.35;
    gl_FragColor = vec4(col, uOpacity);
  }
`;

export function createAbstract() {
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
    transparent: false,
    depthTest: false,
    depthWrite: false,
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
  return {
    scene,
    ortho: true,
    groups: [{ name: 'abstract', material, uniform: 'uOpacity' }],
    update(dt, params) {
      uniforms.uTime.value += dt;
      uniforms.uFlow.value = params.flow;
      uniforms.uOpacity.value = 1;
      paintPalette(uniforms.uPalette.value, params.palette);
    },
  };
}
