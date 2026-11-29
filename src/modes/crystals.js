import * as THREE from 'three';

const vertexShader = `
  uniform float uMorph;
  uniform float uTime;
  varying vec3 vN;
  varying vec3 vP;
  void main() {
    vec3 p = position + normal * sin(position.x * 2.2 + uTime * 1.3) * uMorph * 0.35;
    vP = p;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  uniform vec3 uEdge;
  uniform float uOpacity;
  varying vec3 vN;
  varying vec3 vP;
  void main() {
    float fres = pow(1.0 - abs(dot(normalize(vN), vec3(0.0, 0.15, 0.98))), 1.6);
    float bands = step(0.55, fract(vP.y * 2.4));
    vec3 col = mix(uColor, uEdge, fres);
    col = mix(col, uEdge, bands * 0.4);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

function makeMaterial(colorHex, edgeHex) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: {
      uMorph: { value: 0.5 },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uColor: { value: new THREE.Color(colorHex) },
      uEdge: { value: new THREE.Color(edgeHex) },
    },
    vertexShader,
    fragmentShader,
  });
}

export function createCrystals() {
  const colors = ['#ff2bd6', '#39ff14', '#ff6a00', '#22e1ff', '#ffe14a', '#9d7bff', '#ffffff'];
  const geos = [
    new THREE.TetrahedronGeometry(2.1),
    new THREE.BoxGeometry(2.3, 2.3, 2.3),
    new THREE.OctahedronGeometry(2.2),
    new THREE.DodecahedronGeometry(1.8),
    new THREE.IcosahedronGeometry(1.9),
    new THREE.SphereGeometry(1.6, 24, 16),
  ];
  const star = new THREE.Group();
  const starMat = makeMaterial('#ffffff', '#ff2bd6');
  const starA = new THREE.Mesh(new THREE.TetrahedronGeometry(2.4), starMat);
  const starB = new THREE.Mesh(new THREE.TetrahedronGeometry(2.4), starMat);
  starB.rotation.x = Math.PI;
  star.add(starA, starB);

  const solids = geos.map((geo, i) => new THREE.Mesh(geo, makeMaterial(colors[i], colors[(i + 1) % colors.length])));
  solids.push(star);

  const groundMat = new THREE.MeshBasicMaterial({ color: 0xff2bd6 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 64), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = 6;

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(180, 20, 12),
    new THREE.MeshBasicMaterial({ color: 0x221044, side: THREE.BackSide }),
  );
  const scene = new THREE.Scene();
  scene.add(sky);
  scene.add(ground);
  solids.forEach((solid, i) => {
    const angle = (i / solids.length) * Math.PI * 2;
    solid.position.set(Math.cos(angle) * 10, 7 + (i % 3) * 2.2, 6 + Math.sin(angle) * 8);
    solid.scale.setScalar(3.4);
    scene.add(solid);
  });

  const forms = solids.map((solid, i) => ({
    object: solid,
    material: solid.isGroup ? starMat : solid.material,
    index: i,
  }));
  const groups = forms.map((form, i) => ({
    name: `crystal ${i + 1}`,
    material: form.material,
    uniform: 'uOpacity',
  }));
  groups.push({ name: 'horizon', material: groundMat });

  let clock = 0;
  return {
    scene,
    ortho: false,
    groups,
    update(dt, params) {
      clock += dt * (0.15 + params.morph * 0.85);
      const n = forms.length;
      const cycle = ((clock % n) + n) % n;
      const i0 = Math.floor(cycle);
      const i1 = (i0 + 1) % n;
      const frac = cycle - i0;
      for (const form of forms) {
        let fade = 0.72;
        if (form.index === i0) fade = 1 - frac * 0.35;
        if (form.index === i1) fade = Math.max(fade, 0.65 + frac * 0.35);
        const mat = form.material;
        mat.uniforms.uTime.value += dt;
        mat.uniforms.uMorph.value = params.morph;
        mat.userData.fade = fade;
        const color = new THREE.Color(params.palette[form.index % params.palette.length]);
        mat.uniforms.uColor.value.copy(color);
        mat.uniforms.uEdge.value.set(params.palette[(form.index + 1) % params.palette.length]);
        form.object.rotation.y += dt * 0.15;
        groundMat.color.set(params.palette[0]);
      }
    },
  };
}
