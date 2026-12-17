import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Static presentation geometry only. The live machine meshes, sensor labels,
// process routes and room hitboxes remain in factory-3d.js.
export function addFactoryFinish(scene, renderer, floorMaterial) {
  const finish = new THREE.Group();
  finish.name = 'Factory cutaway · architectural and equipment detailing';
  scene.add(finish);

  let reflections;
  const studio = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  try {
    reflections = pmrem.fromScene(studio, 0.032);
    scene.environment = reflections.texture;
  } finally {
    studio.dispose();
    pmrem.dispose();
  }

  const materials = {
    plinth: new THREE.MeshStandardMaterial({color: 0xdfe0e1, roughness: 0.74, metalness: 0.05}),
    frame: new THREE.MeshStandardMaterial({color: 0x9a9c99, roughness: 0.42, metalness: 0.54}),
    glazing: new THREE.MeshStandardMaterial({color: 0xb4c9c9, transparent: true, opacity: 0.29, roughness: 0.18, depthWrite: false}),
    steel: new THREE.MeshStandardMaterial({color: 0xc3c7c7, roughness: 0.31, metalness: 0.78}),
    dark: new THREE.MeshStandardMaterial({color: 0x34383a, roughness: 0.62, metalness: 0.25}),
    panel: new THREE.MeshStandardMaterial({color: 0xe0e3e0, roughness: 0.56, metalness: 0.24}),
    copper: new THREE.MeshStandardMaterial({color: 0xa76032, roughness: 0.34, metalness: 0.77}),
    yellow: new THREE.MeshStandardMaterial({color: 0xe5ae2f, roughness: 0.55, metalness: 0.12}),
    rubber: new THREE.MeshStandardMaterial({color: 0x232e26, roughness: 0.83}),
    screen: new THREE.MeshStandardMaterial({color: 0x254b4a, emissive: 0x2d8370, emissiveIntensity: 0.55, roughness: 0.32}),
  };

  // Small procedural surface maps (no raster backplate or external art assets).
  function texture(w, h, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'), w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return map;
  }

  let noise = 801737;
  function random() {
    noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
    return noise / 4294967296;
  }
  const brushed = texture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#999999';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const tone = 115 + Math.floor(random() * 72);
      ctx.fillStyle = 'rgb(' + tone + ',' + tone + ',' + tone + ')';
      ctx.fillRect(0, y, w, 1);
    }
    for (let j = 0; j < 1800; j++) {
      ctx.fillStyle = random() < 0.5 ? 'rgba(24,24,24,.12)' : 'rgba(235,235,235,.10)';
      ctx.fillRect(Math.floor(random() * w), Math.floor(random() * h), 3 + random() * 40, 1);
    }
  });
  const floorDetail = texture(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#eeece7';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 64) {
      const shade = 222 + Math.floor(random() * 20);
      ctx.fillStyle = 'rgb(' + shade + ',' + shade + ',' + (shade - 3) + ')';
      ctx.fillRect(x + 1, y + 1, 62, 126);
    }
    for (let i = 0; i < 5200; i++) {
      ctx.fillStyle = random() < 0.5 ? 'rgba(70,65,56,.055)' : 'rgba(255,255,255,.15)';
      ctx.fillRect(random() * w, random() * h, 1.2 + random() * 2, 1.2 + random() * 2);
    }
  });
  floorDetail.colorSpace = THREE.SRGBColorSpace;
  floorMaterial.map = floorDetail;
  materials.steel.roughnessMap = brushed;
  materials.steel.bumpMap = brushed;
  materials.steel.bumpScale = 0.012;

  // Pool repeated structural shapes so the whole cutaway stays lightweight.
  const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
  const cylinderGeometry = new THREE.CylinderGeometry(1, 1, 1, 16);
  const batches = new Map();
  const matrix = new THREE.Object3D();
  function shape(geometry, material, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    const key = geometry.uuid + material.uuid;
    if (!batches.has(key)) batches.set(key, {geometry, material, matrices: []});
    matrix.position.set(x, y, z);
    matrix.scale.set(sx, sy, sz);
    matrix.rotation.set(rx, ry, rz);
    matrix.updateMatrix();
    batches.get(key).matrices.push(matrix.matrix.clone());
  }
  const box = (m, ...args) => shape(boxGeometry, m, ...args);
  const roll = (m, x, y, z, radius, length, rx = 0, rz = 0) =>
    shape(cylinderGeometry, m, x, y, z, radius, length, radius, rx, 0, rz);

  // Raised concrete cutaway on two linked slabs, under the existing L-shaped plan.
  for (const [x, z, w, d] of [[0, -4.22, 41.5, 12.36], [-12, 5.28, 12.6, 6.64]]) {
    box(materials.plinth, x, -0.28, z, w + 0.32, 0.50, d);
    box(floorMaterial, x, -0.035, z, w, 0.066, d);
  }

  // High glazed sidewalls and pale I-section frames, without a roof hiding the line.
  for (const x of [-20, -12, -4, 4, 12, 20]) {
    box(materials.panel, x, 2.9, -10.09, 0.21, 5.8, 0.32);
    box(materials.steel, x, 5.68, -8.12, 0.24, 0.23, 4.12);
    box(materials.panel, x, 5.55, -8.12, 0.14, 0.14, 4.11);
    box(materials.panel, x, 0.11, -10.05, 0.48, 0.22, 0.4);
  }
  for (const y of [1.62, 3.01, 4.72, 5.64]) box(materials.panel, 0, y, -10.04, 40.4, y > 5 ? 0.27 : 0.10, 0.16);
  box(materials.panel, 0, 0.80, -10.07, 40.4, 1.55, 0.13);
  box(materials.panel, 0, 5.16, -10.07, 40.4, 0.72, 0.16);
  for (let x = -19; x <= 19; x += 2) {
    box(materials.glazing, x, 3.17, -10.08, 1.95, 3.1, 0.028);
    box(materials.frame, x + 1, 3.17, -10.04, 0.06, 3.06, 0.095);
  }
  for (const x of [-19.97, 19.97]) {
    box(materials.panel, x, 0.8, -6.77, 0.16, 1.55, 6.65);
    box(materials.glazing, x, 3.17, -6.77, 0.04, 3.10, 6.6);
    for (const y of [1.62, 3.01, 4.72, 5.64]) box(materials.panel, x, y, -6.77, 0.15, 0.12, 6.65);
    for (const z of [-8.28, -6.60, -4.91, -3.45]) box(materials.frame, x, 3.17, z, 0.15, 3.15, 0.085);
    box(materials.panel, x, 2.9, -3.45, 0.24, 5.8, 0.22);
  }
  const stripLight = new THREE.MeshStandardMaterial({color: 0xfff6df, emissive: 0xffe9ba, emissiveIntensity: 1.45, roughness: 0.46});
  materials.stripLight = stripLight;
  for (const x of [-16, -8, 0, 8, 16]) box(stripLight, x, 4.94, -9.73, 2.77, 0.067, 0.10);

  // Layered, blurred greenery is visible through glazing, not behind the entire scene.
  const daylightTex = texture(1024, 256, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#dbe5e7');
    sky.addColorStop(0.47, '#c8d4c0');
    sky.addColorStop(1, '#758c5e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const tones = ['#a5bb86','#91ac73','#79965e','#719053','#688654','#b3c794','#899e6d'];
    for (let i = 0; i < 560; i++) {
      const x = random() * (w + 25) - 12;
      const crown = 76 + 27 * Math.sin(x * 0.012) + 12 * Math.cos(x * 0.041);
      const y = crown + random() * (h - crown + 26);
      const r = 3 + random() * 13;
      ctx.fillStyle = tones[Math.floor(random() * tones.length)];
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.76, 0.2, 0, 2 * Math.PI);
      ctx.fill();
    }
  });
  daylightTex.colorSpace = THREE.SRGBColorSpace;
  const exterior = new THREE.Mesh(
    new THREE.PlaneGeometry(39.98, 3.10),
    new THREE.MeshBasicMaterial({map: daylightTex, transparent: true, opacity: 0.87, depthWrite: false})
  );
  exterior.position.set(0, 3.17, -10.26);
  exterior.renderOrder = -2;
  finish.add(exterior);

  // Brushed ducts, flanged unions and a slim copper service line.
  function line(points, radius, material) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, points.length * 6, radius, 12, false), material);
    mesh.castShadow = true;
    finish.add(mesh);
  }
  line([[-17.4, 2.85, -8.65], [-17.4, 3.86, -8.65], [-17.05, 4.18, -8.65],
    [-8, 4.18, -8.65], [0, 4.18, -8.65], [8, 4.18, -8.65], [15.1, 4.18, -8.65],
    [15.6, 3.79, -8.65], [15.6, 2.0, -8.65]], 0.23, materials.steel);
  line([[-18.3, 2.2, -9.45], [-18.3, 3.36, -9.45], [-17.9, 3.55, -9.45],
    [-8, 3.55, -9.45], [2, 3.55, -9.45], [11, 3.55, -9.45], [18, 3.55, -9.45]], 0.083, materials.copper);
  for (const x of [-15.9, -12.0, -8, -4, 0, 4, 8, 12]) {
    roll(materials.dark, x, 4.18, -8.65, 0.255, 0.085, 0, Math.PI / 2);
    box(materials.frame, x, 4.58, -8.65, 0.055, 0.64, 0.055);
  }
  line([[1.2, 4.55, -5.5], [1.2, 4.92, -5.65], [1.2, 4.98, -6.15],
    [1.2, 4.96, -7.87], [1.2, 4.71, -8.31], [1.2, 4.18, -8.65]], 0.25, materials.steel);

  // Larger riser and swept return leg over the dryer, plus a copper manifold.
  line([[2.1, 1.72, -6.95], [2.1, 4.26, -6.95], [2.1, 4.94, -7.14],
    [2.1, 5.28, -7.67], [3.34, 5.28, -7.99], [4.40, 5.21, -7.99],
    [4.78, 4.71, -7.99], [4.78, 3.18, -7.99]], 0.36, materials.steel);
  line([[-3.16, 0.62, -5.25], [-3.16, 0.62, -4.24], [-2.91, 0.62, -4.08],
    [0, 0.62, -4.08], [2.9, 0.62, -4.08], [3.11, 0.85, -4.08], [3.11, 2.65, -4.08]], 0.090, materials.copper);
  line([[-3.25, 2.25, -5.45], [-3.25, 3.11, -5.45], [-2.98, 3.31, -5.45],
    [0, 3.31, -5.45], [2.98, 3.31, -5.45], [3.25, 3.12, -5.45], [3.25, 2.62, -5.45]], 0.078, materials.copper);
  for (const x of [-2.7, 2.7]) {
    box(materials.frame, x, 0.22, -5.5, 0.34, 0.44, 2.36);
    for (const z of [-6.36, -4.64]) roll(materials.dark, x, 0.45, z, 0.23, 0.31, 0, Math.PI / 2);
  }

  // Conveyor underframes and return rollers. The live paths are not replaced.
  function conveyor(cx, cz, length, axisX) {
    const at = (along, across) => axisX ? [cx + along, cz + across] : [cx + across, cz + along];
    for (const lateral of [-0.39, 0.39]) {
      const [x, z] = at(0, lateral);
      box(materials.steel, x, 0.56, z, axisX ? length : 0.07, 0.17, axisX ? 0.07 : length);
      for (let d = -length / 2 + 0.5; d < length / 2; d += 2.2) {
        const [sx, sz] = at(d, lateral);
        box(materials.frame, sx, 0.24, sz, 0.10, 0.48, 0.10);
        box(materials.dark, sx, 0.025, sz, 0.20, 0.05, 0.20);
      }
    }
    for (let d = -length / 2 + 0.25; d < length / 2; d += 0.48) {
      const [x, z] = at(d, 0);
      roll(materials.dark, x, 0.39, z, 0.048, 0.76, axisX ? Math.PI / 2 : 0, axisX ? 0 : Math.PI / 2);
    }
  }
  conveyor(-12, -5.5, 8.2, true);
  conveyor(8, -5.5, 16.6, true);
  conveyor(-16, -1, 9.2, false);
  conveyor(-8, -1, 9.2, false);

  // Machine-side walkways, panels, and one visual detail set per process bay.
  function cabinet(x, z) {
    box(materials.panel, x, 0.83, z, 0.66, 1.54, 0.43);
    box(materials.dark, x, 1.22, z + 0.225, 0.46, 0.33, 0.032);
    box(materials.screen, x, 1.23, z + 0.248, 0.34, 0.22, 0.016);
    box(materials.dark, x + 0.21, 0.65, z + 0.23, 0.052, 0.25, 0.046);
  }
  for (const [x, z] of [[-18.4, -7.6], [-6.1, -7.85], [-15.7, 3.05], [-2.7, -7.2], [9.8, -7.55], [18.3, -7.4]]) {
    cabinet(x, z);
  }
  for (const z of [-0.8, 1.46]) {
    box(materials.yellow, 0, 0.008, z, 40.1, 0.014, 0.054);
  }
  // Low guardrails frame the viewing aisle without blocking the transfer gates.
  for (const [start, end, z] of [[5.10, 10.88, -2.76], [13.25, 18.9, -2.76]]) {
    const length = end - start;
    for (const y of [0.52, 0.91]) box(materials.yellow, (start + end) / 2, y, z, length, 0.062, 0.062);
    for (const x of [start, (start + end) / 2, end]) {
      box(materials.yellow, x, 0.47, z, 0.07, 0.94, 0.07);
      box(materials.dark, x, 0.02, z, 0.21, 0.04, 0.19);
    }
  }
  // Intake hopper lip and washdown frame.
  const feedLip = new THREE.Mesh(new THREE.TorusGeometry(1.09, 0.038, 8, 24), materials.steel);
  feedLip.rotation.x = Math.PI / 2;
  feedLip.position.set(-14.85, 2.30, -5.5);
  feedLip.castShadow = true;
  finish.add(feedLip);
  for (const x of [-15.58, -14.12]) for (const z of [-6.11, -4.89]) {
    box(materials.frame, x, 0.55, z, 0.105, 1.1, 0.105);
  }
  // Withering trough legs and folded stainless edges.
  for (const z of [-6.75, -4.25]) {
    for (const x of [-10.2, -8, -5.8]) for (const dz of [-0.61, 0.61]) {
      box(materials.frame, x, 0.19, z + dz, 0.11, 0.38, 0.11);
    }
    for (const dz of [-0.76, 0.76]) box(materials.steel, -8, 1.11, z + dz, 5.3, 0.09, 0.085);
  }
  // Drive collars and frame braces for the rolling bay.
  for (const x of [-14, -10]) {
    roll(materials.steel, x, 2.34, 3.75, 0.66, 0.07);
    roll(materials.dark, x, 2.4, 3.75, 0.21, 0.095);
    box(materials.dark, x, 0.57, 4.53, 1.1, 0.45, 0.19);
  }
  // Dryer flange rings; their position follows the existing static shell.
  for (const x of [-2.41, -1.77, 1.77, 2.41]) {
    roll(materials.steel, x, 1.23, -5.5, 1.265, 0.082, 0, Math.PI / 2);
  }
  // Sorter inspection door seams and product/reject chutes.
  box(materials.dark, 9.05, 1.21, -4.79, 1.18, 0.9, 0.03);
  box(materials.panel, 9.05, 1.21, -4.77, 1.06, 0.78, 0.028);
  box(materials.dark, 9.44, 1.18, -4.742, 0.043, 0.34, 0.04);
  box(materials.steel, 9.05, 0.93, -4.47, 0.84, 0.09, 0.65, -0.36);
  // Dispatch shelves align under the existing animated pouches.
  for (const y of [0.21, 0.89, 1.57]) box(materials.steel, 16.88, y, -5.63, 2.32, 0.07, 1.77);
  for (const x of [15.79, 17.97]) for (const z of [-6.44, -4.82]) {
    box(materials.frame, x, 1.05, z, 0.083, 2.1, 0.083);
  }
  box(materials.dark, 14.2, 1.29, -4.796, 0.89, 0.62, 0.028);
  box(materials.screen, 14.2, 1.29, -4.775, 0.74, 0.48, 0.015);

  // Glass-fronted operator booth on the front apron; sightlines to machinery stay open.
  const bx = 10.9;
  const bz = 0.03;
  const boothGlass = new THREE.MeshStandardMaterial({
    color: 0xa9c9bf, roughness: 0.12, metalness: 0.04, transparent: true, opacity: 0.24, depthWrite: false,
  });
  materials.boothGlass = boothGlass;
  box(materials.panel, bx, 0.07, bz, 3.65, 0.14, 2.58);
  box(materials.steel, bx, 2.36, bz, 3.68, 0.135, 2.60);
  box(boothGlass, bx, 1.21, bz + 1.25, 3.60, 2.19, 0.035);
  box(boothGlass, bx + 1.8, 1.21, bz, 0.035, 2.19, 2.50);
  box(materials.panel, bx - 1.79, 1.18, bz, 0.07, 2.16, 2.5);
  for (const x of [bx - 1.8, bx - 0.60, bx + 0.60, bx + 1.80]) {
    box(materials.frame, x, 1.22, bz + 1.25, 0.075, 2.23, 0.072);
  }
  for (const z of [bz - 1.25, bz, bz + 1.25]) box(materials.frame, bx + 1.8, 1.22, z, 0.07, 2.23, 0.075);
  box(materials.panel, bx + 0.4, 0.93, bz - 0.47, 2.25, 0.09, 0.82);
  for (const x of [bx - 0.54, bx + 1.34]) box(materials.frame, x, 0.51, bz - 0.47, 0.11, 0.8, 0.52);
  for (const x of [bx - 0.25, bx + 0.43, bx + 1.08]) {
    box(materials.dark, x, 1.31, bz - 0.61, 0.61, 0.39, 0.077);
    box(materials.screen, x, 1.32, bz - 0.563, 0.53, 0.306, 0.02);
    box(materials.frame, x, 1.04, bz - 0.58, 0.07, 0.18, 0.12);
  }
  box(materials.panel, bx - 2.54, 0.91, bz, 1.26, 1.78, 0.76);
  box(materials.dark, bx - 2.34, 0.94, bz + 0.392, 0.045, 0.22, 0.05);

  for (const {geometry, material, matrices} of batches.values()) {
    const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((mat, i) => mesh.setMatrixAt(i, mat));
    mesh.castShadow = material !== materials.glazing && material !== materials.boothGlass && material !== materials.stripLight && material !== floorMaterial;
    mesh.receiveShadow = material !== materials.glazing && material !== materials.boothGlass;
    finish.add(mesh);
  }

  return {
    brush(material, strength = 0.012) {
      material.roughnessMap = brushed;
      material.bumpMap = brushed;
      material.bumpScale = strength;
    },
    setTheme(isDark) {
      scene.environmentIntensity = isDark ? 0.52 : 0.78;
      materials.plinth.color.setHex(isDark ? 0x343b42 : 0xdfe0e1);
      materials.frame.color.setHex(isDark ? 0x687581 : 0x9a9c99);
      materials.glazing.color.setHex(isDark ? 0x4c788b : 0xb4c9c9);
      exterior.material.opacity = isDark ? 0.32 : 0.87;
    },
    dispose() {
      scene.remove(finish);
      scene.environment = null;
      reflections?.dispose();
      boxGeometry.dispose();
      cylinderGeometry.dispose();
      for (const mesh of finish.children) {
        if (!mesh.isInstancedMesh) mesh.geometry.dispose();
        else mesh.dispose();
      }
      daylightTex.dispose();
      brushed.dispose();
      floorDetail.dispose();
      exterior.material.dispose();
      Object.values(materials).forEach((material) => material.dispose());
    },
  };
}
