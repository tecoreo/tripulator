import * as THREE from 'three';
import { DENSITY_MAX } from '../params.js';

// Prefix already declares instanceMatrix under USE_INSTANCING. Do not declare it again.
const vertexShader = `
  uniform float uTime;
  uniform float uMorph;
  varying vec3 vObj;
  void main() {
    vec3 transformed = position;
    float twist = sin(position.y * 3.0 + uTime) * uMorph;
    transformed.x += twist;
    transformed.z += twist * 0.45;
    vObj = transformed;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(transformed, 1.0);
  }
`;

const fragmentShader = `
  uniform float uSeed;
  uniform float uOpacity;
  uniform vec3 uPalette[4];
  varying vec3 vObj;
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453);
  }
  void main() {
    vec2 cell = fract(vObj.xy * 2.5);
    float nest = step(0.18, max(abs(cell.x - 0.5), abs(cell.y - 0.5)));
    float inner = step(0.32, max(abs(cell.x - 0.5), abs(cell.y - 0.5)));
    float star = step(0.42, abs(cell.x - 0.5) + abs(cell.y - 0.5));
    float grid = step(0.62, hash(floor(vObj.xy * 5.0)));
    float chk = step(0.5, fract(floor(vObj.x * 3.0) * 0.5 + floor(vObj.y * 3.0) * 0.5));
    vec3 col = mix(uPalette[0], uPalette[1], nest);
    col = mix(col, uPalette[2], star * inner);
    col = mix(col, uPalette[3], grid * 0.7);
    col = mix(col, vec3(chk), 0.22);
    float neon = step(0.46, max(abs(cell.x - 0.5), abs(cell.y - 0.5)));
    col += uPalette[3] * neon;
    gl_FragColor = vec4(col, 1.0);
    gl_FragColor.a = uOpacity;
  }
`;

const boxVertex = `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const boxFragment = `
  varying vec3 vPos;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform float uOpacity;
  void main() {
    float chk = step(0.5, fract(floor(vPos.x) * 0.5 + floor(vPos.z) * 0.5));
    vec3 col = mix(uA, uB, chk);
    gl_FragColor = vec4(col, 1.0);
    gl_FragColor.a = uOpacity;
  }
`;

function place(i, corridor, target) {
  if (!corridor) {
    const col = i % 8;
    const row = Math.floor(i / 8) % 6;
    const layer = Math.floor(i / 48);
    target.set((col - 3.5) * 5.4, row * 4.4, -12 - layer * 12);
    return;
  }
  const side = i % 4;
  const along = Math.floor(i / 4);
  const z = -8 - (along % 48) * 3.2;
  if (side === 0) target.set(-12, ((along % 6) - 2.5) * 3, z);
  else if (side === 1) target.set(12, ((along % 6) - 2.5) * 3, z);
  else if (side === 2) target.set(((along % 7) - 3) * 2.6, -7, z);
  else target.set(((along % 7) - 3) * 2.6, 10, z);
}

export function createGeometry() {
  const uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0.5 },
    uSeed: { value: 1 },
    uOpacity: { value: 1 },
    uPalette: { value: [new THREE.Color(), new THREE.Color(), new THREE.Color(), new THREE.Color()] },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
  });
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.4, 2.4, 2.4),
    material,
    DENSITY_MAX,
  );
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 48;
  const bases = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < DENSITY_MAX; i += 1) {
    const base = new THREE.Vector3();
    place(i, false, base);
    bases.push(base);
    dummy.position.copy(base);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }

  const boxUniforms = {
    uA: { value: new THREE.Color('#ffffff') },
    uB: { value: new THREE.Color('#000000') },
    uOpacity: { value: 1 },
  };
  const boxMat = new THREE.ShaderMaterial({
    uniforms: boxUniforms,
    vertexShader: boxVertex,
    fragmentShader: boxFragment,
    side: THREE.BackSide,
  });
  const box = new THREE.Mesh(new THREE.BoxGeometry(36, 28, 200), boxMat);
  box.position.set(0, 2, -70);
  box.visible = false;
  box.frustumCulled = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.add(box);
  scene.add(mesh);

  let corridor = false;
  return {
    scene,
    ortho: false,
    groups: [
      { name: 'field', material, uniform: 'uOpacity' },
      { name: 'corridor', material: boxMat, uniform: 'uOpacity' },
    ],
    update(dt, params) {
      uniforms.uTime.value += dt;
      uniforms.uMorph.value = params.morph;
      uniforms.uSeed.value = params.seed;
      for (let i = 0; i < 4; i += 1) uniforms.uPalette.value[i].set(params.palette[i]);
      boxUniforms.uA.value.set(params.palette[0]);
      boxUniforms.uB.value.set(params.palette[3]);
      const nextCorridor = params.corridor;
      if (nextCorridor !== corridor) {
        corridor = nextCorridor;
        for (let i = 0; i < DENSITY_MAX; i += 1) place(i, corridor, bases[i]);
      }
      box.visible = corridor;
      const count = Math.max(1, Math.min(DENSITY_MAX, Math.round(params.density)));
      mesh.count = count;
      const speed = 4 + params.flow * 28;
      for (let i = 0; i < count; i += 1) {
        const base = bases[i];
        base.z += speed * dt;
        if (base.z > 22) base.z -= corridor ? 170 : 96;
        dummy.position.copy(base);
        dummy.rotation.set(0, uniforms.uTime.value * 0.2 + i, params.morph);
        dummy.scale.setScalar(1.6 + (i % 4) * 0.45);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
