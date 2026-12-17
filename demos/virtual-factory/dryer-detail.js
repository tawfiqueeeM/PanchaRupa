import * as THREE from 'three';

// Visual model only. Process and safety state still come from the factory scene.
export function createDetailedDryer({brush}) {
  const group = new THREE.Group();
  group.name = 'DR-01 · rotary tea dryer';
  const steel = new THREE.MeshStandardMaterial({color: 0xc5c1b8, metalness: 0.91, roughness: 0.30});
  const endSteel = new THREE.MeshStandardMaterial({color: 0xa19d93, metalness: 0.86, roughness: 0.31});
  const flangeSteel = new THREE.MeshStandardMaterial({color: 0xc0bdb4, metalness: 0.85, roughness: 0.25});
  const frame = new THREE.MeshStandardMaterial({color: 0x606260, metalness: 0.62, roughness: 0.36});
  const seal = new THREE.MeshStandardMaterial({color: 0x191a18, metalness: 0.19, roughness: 0.69});
  const copper = new THREE.MeshStandardMaterial({color: 0xab622f, metalness: 0.84, roughness: 0.26});
  const cream = new THREE.MeshStandardMaterial({color: 0xe1dfd4, metalness: 0.26, roughness: 0.45});
  const yellow = new THREE.MeshStandardMaterial({color: 0xc79537, metalness: 0.28, roughness: 0.53});
  const glass = new THREE.MeshPhysicalMaterial({color: 0x2d251d, metalness: 0.18, roughness: 0.18, clearcoat: 0.80});
  brush?.(steel, 0.010);
  brush?.(endSteel, 0.009);
  brush?.(flangeSteel, 0.005);

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const wheel = new THREE.CylinderGeometry(1, 1, 1, 32);
  const hex = new THREE.CylinderGeometry(1, 1, 1, 6);
  const temporary = new THREE.Object3D();
  const batches = new Map();
  function stamp(geo, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    const key = geo.uuid + mat.uuid;
    if (!batches.has(key)) batches.set(key, {geo, mat, matrices: []});
    temporary.position.set(x, y, z);
    temporary.scale.set(sx, sy, sz);
    temporary.rotation.set(rx, ry, rz);
    temporary.updateMatrix();
    batches.get(key).matrices.push(temporary.matrix.clone());
  }
  const box = (mat, ...args) => stamp(unitBox, mat, ...args);
  const cyl = (mat, x, y, z, radius, length, rx = 0, rz = 0, geo = wheel) =>
    stamp(geo, mat, x, y, z, radius, length, radius, rx, 0, rz);

  function mesh(name, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.name = name;
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    group.add(m);
    return m;
  }
  const mid = 1.47;

  // Formed stainless shell with rounded weld transitions rather than a straight cylinder.
  const sleeve = [
    [0, -3.02], [0.74, -3.02], [1.10, -2.92], [1.26, -2.78], [1.342, -2.59],
    [1.366, -2.42], [1.366, 2.42], [1.342, 2.59], [1.26, 2.78],
    [1.10, 2.92], [0.74, 3.02], [0, 3.02],
  ].map(([radius,height])=>new THREE.Vector2(radius,height));
  mesh('Rolled stainless drum shell',new THREE.LatheGeometry(sleeve,64),steel,0,mid,0,0,0,Math.PI/2);

  // Rolled seams, three flange profiles, gaskets, and actual hex heads.
  const torus = (major, minor) => new THREE.TorusGeometry(major, minor, 8, 48);
  const driveTire = torus(1.386, 0.060);
  const seam = torus(1.365, 0.018);
  const gasket = torus(1.374, 0.026);
  for (const x of [-2.43, -0.86, 0.86, 2.43]) {
    mesh('Formed circumferential seam',seam,flangeSteel,x,mid,0,0,Math.PI/2);
  }
  for (const x of [-2.30, 0, 2.30]) {
    mesh('Reinforced flange',driveTire,flangeSteel,x,mid,0,0,Math.PI/2);
    mesh('Flange gasket',gasket,seal,x+0.066,mid,0,0,Math.PI/2);
    for (let j=0;j<24;j++) {
      const a=(j/24)*Math.PI*2;
      cyl(endSteel,x+0.119,mid+1.38*Math.cos(a),1.38*Math.sin(a),0.041,0.05,0,Math.PI/2,hex);
    }
  }
  cyl(flangeSteel,-3.035,mid,0,0.755,0.128,0,Math.PI/2);
  cyl(seal,-3.105,mid,0,0.692,0.025,0,Math.PI/2);
  cyl(endSteel,3.04,mid,0,0.74,0.13,0,Math.PI/2);

  // Discharge and drive supports on a fabricated base; bolts are instanced.
  for(const z of [-0.96,0.96]) box(frame,0,0.21,z,6.6,0.28,0.17);
  for(const x of [-2.34,2.34]){
    box(frame,x,0.40,0,0.26,0.28,2.32);
    for(const z of [-0.83,0.83]){
      box(endSteel,x,0.07,z,0.61,0.11,0.56);
      box(frame,x,0.36,z,0.38,0.50,0.33);
      cyl(endSteel,x,0.61,z,0.29,0.43,0,Math.PI/2);
      for(const dx of [-0.23,0.23])for(const dz of [-0.20,0.20]){
        cyl(flangeSteel,x+dx,0.145,z+dz,0.044,0.050,0,0,hex);
      }
    }
  }
  box(frame,-2.22,0.24,1.39,1.54,0.31,0.6);
  cyl(frame,-2.39,0.67,1.39,0.245,1.19,0,Math.PI/2);
  for(let i=0;i<11;i++){
    cyl(endSteel,-2.88+i*0.095,0.67,1.39,0.28,0.036,0,Math.PI/2);
  }
  cyl(flangeSteel,-1.83,0.67,1.39,0.269,0.086,0,Math.PI/2);

  // Front-face inspection ports: dark lenses and state-driven heat indicators.
  const heatMat = new THREE.MeshStandardMaterial({
    color: 0x35271a, emissive: 0xff681d, emissiveIntensity: 0.38, roughness: 0.23, metalness: 0.12,
  });
  const atFront = mid+0.22;
  const heaters = [];
  for(const x of [-1.44,0.64,1.63]){
    cyl(flangeSteel,x,atFront,1.354,0.22,0.078,Math.PI/2);
    cyl(seal,x,atFront,1.402,0.181,0.019,Math.PI/2);
    cyl(glass,x,atFront,1.477,0.174,0.016,Math.PI/2);
    for(let j=0;j<8;j++){
      const a=(j/8)*Math.PI*2;
      cyl(endSteel,x+0.194*Math.cos(a),atFront+0.194*Math.sin(a),1.405,0.023,0.035,Math.PI/2,0,hex);
    }
    heaters.push(mesh('Live heat indicator',new THREE.PlaneGeometry(0.107,0.028),heatMat,x,atFront-0.039,1.487));
  }
  const light = new THREE.PointLight(0xf97316, 2.2, 9);
  light.position.set(0,1.19,1.68);
  group.add(light);
  heaters.push(light);

  // Swept outlet and clamped duct stubs connect to the shared plant pipework.
  function pipe(name, coordinates, radius, mat) {
    const spline = new THREE.CatmullRomCurve3(coordinates.map(v=>new THREE.Vector3(...v)));
    return mesh(name,new THREE.TubeGeometry(spline,36,radius,12,false),mat,0,0,0);
  }
  pipe('Copper control manifold',[[-2.79,1.05,0.95],[-2.79,0.81,1.40],[-2.56,0.73,1.70],
    [-1.10,0.73,1.73],[1.18,0.73,1.73],[2.55,0.73,1.70],[2.77,0.90,1.46],[2.77,1.08,0.99]],0.062,copper);
  pipe('Copper service return',[[-2.48,2.57,0.30],[-2.48,3.02,0.30],[-2.35,3.15,0.30],
    [-1.8,3.16,0.30],[0,3.16,0.30],[1.8,3.16,0.30],[2.35,3.15,0.30],
    [2.48,3.02,0.30],[2.48,2.57,0.30]],0.061,copper);
  for(const x of [-2.48,2.48])cyl(flangeSteel,x,2.77,0.30,0.105,0.062);
  for(const x of [-1.79,-0.64,0.31,1.18,2.27])cyl(flangeSteel,x,0.73,1.73,0.078,0.044,0,Math.PI/2,hex);
  for(const x of [-1.76,1.24]){
    cyl(copper,x,0.84,1.73,0.07,0.26);
    cyl(frame,x,0.98,1.73,0.105,0.036);
  }
  cyl(endSteel,1.2,3.22,-0.04,0.405,1.68);
  for(const y of [2.72,3.14,3.82])cyl(flangeSteel,1.2,y,-0.04,0.44,0.071);

  // Numbered data plate with actual project identity, not a compliance label.
  const canvas = document.createElement('canvas');
  canvas.width=512; canvas.height=160;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#14272a'; ctx.fillRect(0,0,512,160);
  ctx.strokeStyle='#9cacab'; ctx.lineWidth=3; ctx.strokeRect(7,7,498,146);
  ctx.fillStyle='#edf1ea';ctx.font='700 48px sans-serif';ctx.fillText('DR-01',26,63);
  ctx.fillStyle='#c0d8cc';ctx.font='600 23px sans-serif';ctx.fillText('PANCHARUPA  /  ROTARY TEA DRYER',25,116);
  const plateMap = new THREE.CanvasTexture(canvas);
  plateMap.colorSpace=THREE.SRGBColorSpace;
  const plateMat = new THREE.MeshStandardMaterial({map:plateMap,roughness:0.52,metalness:0.22});
  box(endSteel,-0.46,mid+0.29,1.361,0.77,0.27,0.058);
  mesh('DR-01 identification plate',new THREE.PlaneGeometry(0.74,0.23),plateMat,-0.46,mid+0.29,1.394);
  for(const x of [-0.81,-0.11])for(const y of [mid+0.193,mid+0.388]){
    cyl(flangeSteel,x,y,1.402,0.014,0.012,Math.PI/2,0,hex);
  }

  // Electrical enclosure and raised service step, leaving the original process path clear.
  box(cream,-3.18,0.78,-1.02,0.62,1.52,0.43);
  box(frame,-3.18,1.14,-0.796,0.44,0.31,0.025);
  box(glass,-3.18,1.14,-0.782,0.32,0.20,0.01);
  box(seal,-2.97,0.61,-0.793,0.036,0.21,0.04);
  for(const z of [-0.84,0.42]){
    box(frame,-3.18,0.37,z,0.64,0.084,0.67);
    for(let j=0;j<6;j++)box(endSteel,-3.18,0.421,z-0.26+j*0.103,0.59,0.023,0.033);
  }
  for(const z of [-0.89,0.53])cyl(yellow,-3.45,0.81,z,0.032,0.89);
  box(yellow,-3.45,1.24,-0.18,0.063,0.063,1.49);

  for(const {geo,mat,matrices} of batches.values()){
    const ins=new THREE.InstancedMesh(geo,mat,matrices.length);
    matrices.forEach((m,i)=>ins.setMatrixAt(i,m));
    group.add(ins);
  }
  group.traverse((node)=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});

  return {group,heaters};
}
