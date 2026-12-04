import {
  ACESFilmicToneMapping, BoxGeometry, BufferAttribute, BufferGeometry, Color,
  CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight,
  InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, OrthographicCamera,
  Quaternion, Scene, Vector3, WebGLRenderer,
} from './vendor/three/three.module.min.js';

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };

function rose(parts, scene) {
  const offsets = {
    apron: [.21, .14, -.025], arm: [.23, .09, .09], back: [.12, .2, .24],
    post: [.16, .15, -.045], seat: [.17, .14, .045], stretch: [.19, .16, -.09],
  };
  const tones = { apron: 0xa45f3e, arm: 0xd3975c, back: 0xbb794f, post: 0x8b583b, seat: 0xb98152, stretch: 0x93634d };
  const neutral = new Color(0xb57a50);
  const objects = parts.map(part => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(Float32Array.from(part.positions.flat(), value => value / 1000), 3));
    geometry.setIndex(part.indices.flat());
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    const center = geometry.boundingBox.getCenter(new Vector3());
    const [x, y, z] = offsets[part.kind];
    const offset = new Vector3(Math.abs(center.x) > .045 ? Math.sign(center.x) * x : 0,
      Math.abs(center.y) > .055 ? Math.sign(center.y) * y : 0, z);
    if (part.id === 'seat-panel') offset.set(0, 0, .16);
    if (part.id === 'back-crest') offset.z = .34;
    const material = new MeshStandardMaterial({ color: neutral, roughness: .61, side: DoubleSide });
    const mesh = new Mesh(geometry, material);
    scene.add(mesh);
    return { mesh, offset, tint: new Color(tones[part.kind]) };
  });
  return {
    target: .53,
    extent: .87,
    update(p) {
      const open = ease((p - .05) / .86);
      for (const { mesh, offset, tint } of objects) {
        mesh.position.copy(offset).multiplyScalar(open);
        mesh.material.color.copy(neutral).lerp(tint, open * .88);
      }
    },
  };
}

function tower(scene) {
  const structure = new Group();
  scene.add(structure);
  const timber = new MeshStandardMaterial({ color: 0xcf987b, roughness: .74 });
  const dark = new MeshStandardMaterial({ color: 0x835045, roughness: .68 });
  const highlight = new MeshStandardMaterial({ color: 0xf1b29b, roughness: .58 });
  const roof = new MeshStandardMaterial({
    color: 0xca7767, transparent: true, opacity: .27, depthWrite: false, side: DoubleSide, roughness: .9,
  });
  const beamShape = new BoxGeometry(1, 1, 1);
  const axis = new Vector3(0, 0, 1);
  const delta = new Vector3();
  const sides = 8;
  const ring = (radius, z, index) => {
    const angle = index / sides * Math.PI * 2 + Math.PI / sides;
    return new Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, z);
  };

  function beam(group, a, b, width, material) {
    delta.subVectors(b, a);
    const member = new Mesh(beamShape, material);
    member.position.copy(a).lerp(b, .5);
    member.quaternion.setFromUnitVectors(axis, delta.clone().normalize());
    member.scale.set(width, width, delta.length());
    group.add(member);
  }

  const plinth = new Mesh(new CylinderGeometry(.8, .83, .052, 8).rotateX(Math.PI * .5), dark);
  plinth.position.z = -.026;
  structure.add(plinth);
  for (let i = 0; i < sides; i++) {
    beam(structure, ring(.62, 0, i), ring(.62, .61, i), .038, timber);
    beam(structure, ring(.30, 0, i), ring(.30, .66, i), .028, dark);
    beam(structure, ring(.62, .51, i), ring(.62, .51, i + 1), .045, timber);
  }
  beam(structure, new Vector3(0, 0, 0), new Vector3(0, 0, 2.14), .047, highlight);

  const tiers = Array.from({ length: 10 }, (_, layer) => {
    const group = new Group();
    const z = .56 + layer * .145;
    const radius = .86 - layer * .056;
    for (let i = 0; i < sides; i++) {
      const edge = ring(radius, 0, i);
      const next = ring(radius, 0, i + 1);
      const upper = ring(radius * .63, .19, i);
      beam(group, edge, next, .020, highlight);
      beam(group, edge, upper, .016, timber);
      beam(group, ring(radius * .60, -.09, i), ring(radius * .60, -.09, i + 1), .028, timber);
      beam(group, edge, ring(radius * .53, -.13, i), .018, dark);
    }
    const cover = new Mesh(new CylinderGeometry(radius * .63, radius, .19, 8, 1, true).rotateX(Math.PI * .5), roof);
    cover.rotation.z = Math.PI / sides;
    cover.position.z = .095;
    group.add(cover);
    structure.add(group);
    return { group, z };
  });
  const crown = new Mesh(new CylinderGeometry(.022, .36, .32, 8).rotateX(Math.PI * .5), highlight);
  crown.position.z = 2.14;
  structure.add(crown);

  return {
    target: 1.07,
    extent: 1.34,
    update(p) {
      for (const [index, { group, z }] of tiers.entries()) {
        const reveal = ease((p - index * .07) / .28);
        group.visible = reveal > 0;
        group.position.z = z + (1 - reveal) * .34;
        group.scale.set(.56 + .44 * reveal, .56 + .44 * reveal, .68 + .32 * reveal);
      }
      crown.visible = p > .86;
      crown.position.z = 2.14 + (1 - ease((p - .86) / .14)) * .23;
    },
  };
}

function lattice(edges, scene, accent) {
  const scale = new Vector3();
  const column = new Matrix4();
  const axis = new Vector3(0, 0, 1);
  const color = new Color(accent);
  const pale = new Color(0xf6e9ff);
  const sorted = edges.map(([from, to]) => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const center = a.clone().lerp(b, .5);
    const direction = b.sub(a);
    const length = direction.length();
    const rotation = new Quaternion().setFromUnitVectors(axis, direction.normalize());
    return { center, length, rotation, distance: center.length() };
  }).sort((a, b) => a.distance - b.distance);
  const mesh = new InstancedMesh(new CylinderGeometry(1, 1, 1, 8).rotateX(Math.PI * .5),
    new MeshStandardMaterial({ color: 0xffffff, metalness: .18, roughness: .32 }), sorted.length);
  mesh.frustumCulled = false;
  sorted.forEach(({ distance }, index) => mesh.setColorAt(index, color.clone().lerp(pale, .2 + .14 * Math.cos(distance * 2))));
  scene.add(mesh);

  return {
    target: 0,
    extent: 2.64,
    update(p) {
      const count = (p * .90 + .10) * sorted.length;
      mesh.count = Math.min(sorted.length, Math.ceil(count));
      for (let index = 0; index < mesh.count; index++) {
        const { center, length, rotation } = sorted[index];
        const visible = ease((count - index) / 9);
        scale.set(.034, .034, Math.max(.001, length * visible));
        column.compose(center, rotation, scale);
        mesh.setMatrixAt(index, column);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export async function openOrbitModel(canvas, asset, accent, signal, onLoss) {
  let source;
  if (asset.file) {
    const response = await fetch(asset.file, { signal });
    if (!response.ok) throw new Error('Model data unavailable');
    source = await response.json();
  }
  signal.throwIfAborted();
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.55));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  const scene = new Scene();
  const camera = new OrthographicCamera();
  camera.up.set(0, 0, 1);
  const key = new DirectionalLight(0xffecd9, 2.6);
  const rim = new DirectionalLight(accent, 2.35);
  const fill = new DirectionalLight(0xdbebff, .95);
  key.position.set(3, -4, 6);
  rim.position.set(-2.4, 3, 3.5);
  fill.position.set(-4, -2, 2);
  scene.add(key, rim, fill, new HemisphereLight(0xfff0e3, 0x43394d, 1.75));
  const model = asset.kind === 'rose' ? rose(source, scene)
    : asset.kind === 'tower' ? tower(scene)
    : lattice(source, scene, accent);
  const look = new Vector3(0, 0, model.target);
  let width = 0;
  let height = 0;
  let lost = false;
  let lastProgress = -1;

  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    onLoss();
  }, { once: true });

  return {
    paint(progress, input) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (lost || !w || !h) return false;
      const aspect = w / h;
      if (width !== w || height !== h) {
        renderer.setSize(w, h, false);
        width = w;
        height = h;
        const scale = model.extent * Math.max(1, .77 / aspect);
        camera.left = -scale * aspect;
        camera.right = scale * aspect;
        camera.top = scale;
        camera.bottom = -scale;
        camera.near = .01;
        camera.far = 30;
        camera.updateProjectionMatrix();
      }
      const heading = -1.22 + progress * .58 + input.turn * 1.82 + input.x * .13;
      const heightFactor = asset.kind === 'tower' ? .32 : .61;
      camera.position.set(Math.cos(heading) * 6, Math.sin(heading) * 6, model.target + 6 * heightFactor - input.y * .32);
      camera.lookAt(look);
      if (lastProgress !== progress) {
        model.update(progress);
        lastProgress = progress;
      }
      renderer.render(scene, camera);
      return true;
    },
    destroy() {
      const geometries = new Set();
      const materials = new Set();
      scene.traverse(node => {
        if (node.geometry) geometries.add(node.geometry);
        if (node.material) materials.add(node.material);
      });
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
