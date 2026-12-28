// Props de la ciudad: fuente, palmeras, faroles, puestos, muelle, barcos y jardineras.
import * as THREE from 'three';
import { box, cyl, roof } from './kit.js';

function instLeaf(list, x, y, z, sx, sy, sz, color) {
  list.push({ x, y, z, sx, sy, sz, color });
}
function instBlossom(list, x, y, z, count, spread, colors, size, rand) {
  for (let i = 0; i < count; i++) {
    list.push({
      x: x + (rand() - 0.5) * spread * 2, y: y + (rand() - 0.5) * spread * 1.2, z: z + (rand() - 0.5) * spread * 2,
      color: colors[Math.floor(rand() * colors.length)], s: size * (0.65 + rand() * 0.8),
    });
  }
}

function makeFrondGeometry() {
  const seg = 7;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const x = t;
    const y = 0.12 * t - 0.5 * t * t;
    const w = 0.17 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.96 + 0.02)), 0.65) * (1 - t * 0.25);
    // izquierda, centro (nervio), derecha
    positions.push(x, y - 0.03, w, x, y + 0.035, 0, x, y - 0.03, -w);
    uvs.push(t, 1, t, 0.5, t, 0);
  }
  for (let i = 0; i < seg; i++) {
    const a = i * 3, b = (i + 1) * 3;
    indices.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildProps(ctx) {
  const { scene, root, mats, tex, rects, circles, pendingBlossoms, pendingLeaves, animated, sea, rand } = ctx;

  // ------------------------------------------------------------- fuente
  const FX = -1.7, FZ = 3.7;
  // El PNG comparte el radio de la fuente y las partículas de agua.
  circles.push({ x: FX, z: FZ, r: 2.0 });
  // Partículas de agua.
  const JETS = 72;
  const jetPos = new Float32Array(JETS * 3);
  const jetsData = [];
  for (let i = 0; i < JETS; i++) {
    jetsData.push({ phase: rand(), speed: 0.75 + rand() * 0.4, a: rand() * Math.PI * 2, top: i < 36, r: 0.7 + rand() * 0.12 });
  }
  const jetGeo = new THREE.BufferGeometry();
  jetGeo.setAttribute('position', new THREE.BufferAttribute(jetPos, 3));
  const jetMat = new THREE.PointsMaterial({ map: tex.glow, color: '#d2f4ff', size: 0.24, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const jets = new THREE.Points(jetGeo, jetMat);
  jets.frustumCulled = false;
  root.add(jets);

  // ------------------------------------------------------------- palmeras
  const palms = [
    ...[[13,14],[-9,18],[13,24],[-9,31],[3,30],[-14,25],[1,17],[14,33]].map(([x,z],i)=>({x,z,h:4.4+i%3*.55,lean:i%2?.3:-.35})),
    { x: 2.8, z: 1.25, h: 6.0, lean: 0.3 }, { x: -3.2, z: -2.95, h: 5.3, lean: -0.25 },
    { x: 8.7, z: 6.5, h: 5.6, lean: 0.18 }, { x: -8.0, z: 8.2, h: 5.9, lean: -0.22 },
    { x: -9.5, z: 11.8, h: 7.0, lean: 0.25 }, { x: 13.4, z: 8.2, h: 6.2, lean: 0.2 },
    { x: 4.9, z: 9.7, h: 5.0, lean: -0.15 }, { x: -9.2, z: 3.6, h: 4.9, lean: 0.15 },
    { x: 9.6, z: -2.35, h: 5.3, lean: 0.25 }, { x: 16.8, z: -3.6, h: 6.6, lean: -0.2 },
    { x: -1.6, z: 12.4, h: 6.2, lean: 0.2 }, { x: 13.6, z: 12.4, h: 6.8, lean: -0.2 },
    { x: -13.9, z: -4.9, h: 6.3, lean: 0.22 }, { x: 6.8, z: -11.0, h: 6.0, lean: -0.2 },
  ];
  const FRONDS = 16;
  const frondGeo = makeFrondGeometry();
  const blade = document.createElement('canvas');
  blade.width=256; blade.height=64;
  const ink=blade.getContext('2d');
  ink.fillStyle='#d1da84';
  ink.fillRect(0,31,256,2);
  for(let x=0;x<252;x+=5){
    for(const sign of [-1,1]){
      ink.fillStyle=['#ecffaf','#9fc279','#f5ef92','#719b6b'][Math.floor(rand()*4)];
      ink.beginPath();
      ink.moveTo(x,32);
      ink.lineTo(x+7,32);
      ink.quadraticCurveTo(x+22,32+sign*20,x+28,32+sign*(23+rand()*10));
      ink.fill();
    }
  }
  const foliage=new THREE.CanvasTexture(blade);
  const frondMat = new THREE.MeshStandardMaterial({ map:foliage, alphaTest:0.39, color: '#ffffff', roughness: 0.85, side: THREE.DoubleSide });
  const frondMesh = new THREE.InstancedMesh(frondGeo, frondMat, palms.length * FRONDS);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const greens = ['#3b7a3a', '#4d8f41', '#66a047', '#2f6a37', '#80b150'];
  const qY = new THREE.Quaternion(), qZ = new THREE.Quaternion();
  let fi = 0;
  const brown = mats.flat('#6f4a2c', 0.9);
  for (const p of palms) {
    if (p.x === -8.0 || p.x === 2.8 || p.x === -3.2 || p.x === -9.2) {
      circles.push({x:p.x,z:p.z,r:.52});
      continue;
    }
    const segs = 6, len = (p.h / segs) * 1.09;
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      const t2 = (i + 0.5) / segs;
      const cx = p.x + p.lean * t2 * t2 * p.h * 0.36;
      const cz = p.z + 0.08 * t2 * t2 * p.h * 0.36;
      cyl(root, cx, p.h * t - 0.03, cz, 0.21 - t * 0.09, 0.24 - t * 0.09, len, i % 2 ? mats.trunk : mats.trunkDark, 7);
    }
    const top = { x: p.x + p.lean * p.h * 0.36, y: p.h, z: p.z + 0.08 * p.h * 0.36 };
    for (let k = 0; k < FRONDS; k++) {
      const ang = (k / FRONDS) * Math.PI * 2 + rand() * 0.35;
      const tilt = -0.32 + rand() * 0.85;
      const length = 1.35 + rand() * 0.85;
      const width = 1.45 + rand() * 0.65;
      qY.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang);
      qZ.setFromAxisAngle(new THREE.Vector3(0, 0, 1), tilt);
      dummy.position.set(top.x, top.y, top.z);
      dummy.quaternion.copy(qY).multiply(qZ);
      dummy.scale.set(length, length * 0.95, width);
      dummy.updateMatrix();
      frondMesh.setMatrixAt(fi, dummy.matrix);
      frondMesh.setColorAt(fi, col.set(greens[Math.floor(rand() * greens.length)]));
      fi++;
    }
    for (let c = 0; c < 4; c++) {
      instLeaf(pendingLeaves, top.x + (rand() - 0.5) * 0.38, top.y - 0.12 - rand() * 0.16, top.z + (rand() - 0.5) * 0.38, 0.2, 0.22, 0.2, c % 2 ? '#6d4a2a' : '#8a6338');
    }
    if (p.x > -10.2 && p.x < 10.2 && p.z > -4.0 && p.z < 10.1) circles.push({ x: p.x, z: p.z, r: 0.52 });
  }
  frondMesh.count = fi;
  frondMesh.instanceMatrix.needsUpdate = true;
  frondMesh.instanceColor.needsUpdate = true;
  frondMesh.castShadow = true;
  frondMesh.receiveShadow = false;
  frondMesh.frustumCulled = false;
  root.add(frondMesh);

  // ------------------------------------------------------------- jardineras y flores
  const flowerPalettes = [
    ['#d83a76', '#ed5a8c', '#b92558', '#f58ab0'],
    ['#e2483f', '#f2694a', '#c6382e', '#ffb04a'],
    ['#f0a53a', '#f7d05a', '#e37c2e', '#fff0a0'],
    ['#a45ad6', '#c78bea', '#7e44b0', '#e9b5f5'],
  ];
  const clusters = [
    [-6.9, -3.85, 0.7, 0], [1.0, -3.85, 0.75, 1], [10.0, -3.8, 0.6, 2],
    [-4.0, 10.05, 0.8, 1], [6.3, 10.0, 0.85, 0], [-10.0, 10.05, 0.7, 3], [10.1, 5.1, 0.6, 2],
    [-5.0, 6.7, 0.5, 1], [4.3, 6.3, 0.48, 2], [12.7, 1.0, 0.72, 0], [-11.1, 0.95, 0.55, 3],
    [3.2, 10.1, 0.55, 1], [-7.2, 10.0, 0.5, 2], [11.0, -4.3, 0.6, 1], [-12.0, 6.8, 0.55, 0],
    [7.4, -3.2, 0.45, 3], 
  ];
  for (const [x, z, sc, pal] of clusters) {
    const colors = flowerPalettes[pal];
    for (let i = 0; i < 27; i++) {
      const ox = (rand() - 0.5) * sc * 1.3, oz = (rand() - 0.5) * sc * 1.3;
      const s = sc * (0.12 + rand() * 0.21);
      instLeaf(pendingLeaves, x + ox, 0.32 * sc + rand() * 0.28 * sc, z + oz, s, s * 0.38, s * 0.64, rand() > 0.4 ? '#3a7a42' : '#2f623a');
    }
    instBlossom(pendingBlossoms, x, 0.55 * sc, z, Math.round(11 + sc * 12), sc * 0.62, colors, 0.075, rand);
    if (x > -10.2 && x < 10.2 && z > -4.0 && z < 10.0 && sc > 0.55) circles.push({ x, z, r: 0.36 * sc + 0.25 });
  }
  // Macetas de barro con hibisco junto a puertas y esquinas.
  const pots = [[10.2, 0.4], [6.9, -2.9], [3.5, 9.8], [-11.3, 8.2], [12.0, 1.6]];
  for (const [x, z] of pots) {
    cyl(root, x, 0, z, 0.24, 0.17, 0.36, mats.flat('#b8623c', 0.9), 12);
    cyl(root, x, 0.3, z, 0.27, 0.26, 0.07, mats.flat('#c9714a', 0.9), 12);
    instLeaf(pendingLeaves, x, 0.55, z, 0.28, 0.3, 0.28, '#3c7e40');
    instBlossom(pendingBlossoms, x, 0.72, z, 8, 0.22, rand() > 0.5 ? flowerPalettes[0] : flowerPalettes[1], 0.075, rand);
  }

  // ------------------------------------------------------------- faroles
  const lamps = [];
  const glowSprites = [];
  const lampMat = new THREE.MeshStandardMaterial({ color: '#ffe4ac', emissive: '#ffb655', emissiveIntensity: 0.8, roughness: 0.35 });
  const lampSpots = [[14,18],[14,27],[1,26],[-8.8,21],[-10,33],[-4.6, 6.6], [4.3, 5.2], [9.2, 1.35], [1.9, -2.9], [9.7, 8.3], [6.6, 9.7], [-8.5, 5.4], [4.6, -2.9], [-0.8, 9.9]];
  for (const [x, z] of lampSpots) {
    cyl(root, x, 0, z, 0.24, 0.32, 0.3, mats.iron, 10);
    cyl(root, x, 0.3, z, 0.055, 0.09, 2.75, mats.iron, 8);
    cyl(root, x, 2.85, z, 0.16, 0.08, 0.12, mats.iron, 8);
    box(root, x, 3.1, z, 0.3, 0.42, 0.3, lampMat);
    roof(root, x, 3.52, z, 0.24, 0.24, 0.26, mats.iron);
    const sMat = new THREE.SpriteMaterial({ map: tex.glow, color: '#ffd28a', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
    const sp = new THREE.Sprite(sMat);
    sp.position.set(x, 3.3, z);
    sp.scale.set(2.4, 2.4, 1);
    root.add(sp);
    glowSprites.push(sp);
    lamps.push({ x, z });
  }
  const pointA = new THREE.PointLight('#ffbf72', 0, 17, 1.7);
  pointA.position.set(-0.5, 4.2, 4.0);
  root.add(pointA);
  const pointB = new THREE.PointLight('#ffbf72', 0, 15, 1.7);
  pointB.position.set(7.0, 4.0, -1.4);
  root.add(pointB);

  // ------------------------------------------------------------- puestos de mercado
  const stalls = [
    {x:-4.8,z:24.4,w:2.3,rot:.12,tint:'#91caff'},
    {x:11,z:17.4,w:2.5,rot:-.45,tint:'#ffedd4'},
    {x:-9,z:34,w:2.4,rot:.48,tint:'#fff7cf'},
    { x: 4.35, z: 8.85, w: 2.3, rot: -0.22, tint: '#ffffff' },

    { x: 6.65, z: 4.15, w: 1.9, rot: -0.5, tint: '#ffe0a0' },
  ];
  const fruitColors = ['#f39a2e', '#f4cc3d', '#d64a3a', '#79b24a', '#f2b84b'];
  for (const st of stalls) {
    const g = new THREE.Group();
    g.position.set(st.x, 0, st.z);
    g.rotation.y = st.rot;
    root.add(g);
    const w = st.w;
    box(g, 0, 0.82, 0, w, 0.12, 1.0, mats.woodLight);
    const cloth = new THREE.MeshStandardMaterial({ map: tex.awning, color: st.tint, roughness: 0.9, side: THREE.DoubleSide });
    box(g, 0, 0.18, 0.45, w, 0.65, 0.05, cloth);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      box(g, sx * (w / 2 - 0.08), 0, sz * 0.42, 0.09, sz > 0 ? 2.42 : 2.62, 0.09, mats.woodDark);
    }
    const roofAw = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.08, 1.55), cloth);
    roofAw.position.set(0, 2.5, 0.1);
    roofAw.rotation.x = 0.16;
    roofAw.castShadow = true;
    g.add(roofAw);
    const valance = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.6, 0.32), cloth);
    valance.position.set(0, 2.24, 0.86);
    g.add(valance);
    // Frutas en cajas.
    for (let c = 0; c < 3; c++) {
      const cx = -w * 0.32 + c * w * 0.32;
      box(g, cx, 0.94, 0.08, 0.58, 0.22, 0.46, mats.woodLight);
      for (let f = 0; f < 5; f++) {
        const fr = new THREE.Mesh(new THREE.SphereGeometry(0.085 + rand() * 0.03, 8, 6), mats.flat(fruitColors[Math.floor(rand() * fruitColors.length)], 0.6));
        fr.position.set(cx + (rand() - 0.5) * 0.38, 1.2 + rand() * 0.05, 0.08 + (rand() - 0.5) * 0.28);
        fr.castShadow = true;
        g.add(fr);
      }
    }
    // Farolillo del puesto.
    const ps = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.glow, color: '#ffd28a', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    ps.position.set(w * 0.2, 2.02, 0.8);
    ps.scale.set(1.2, 1.2, 1);
    g.add(ps);
    glowSprites.push(ps);
    if (st.x > -10 && st.x < 10) rects.push({ minX: st.x - w / 2 - 0.15, maxX: st.x + w / 2 + 0.15, minZ: st.z - 0.65, maxZ: st.z + 0.65 });
  }

  // Cajas y barriles junto a la bodega y el muelle.
  function crate(x, z, s = 1, fruit = false) {
    box(root, x, 0, z, 0.62 * s, 0.5 * s, 0.62 * s, mats.woodLight);
    for (const k of [-1, 1]) {
      box(root, x, 0.03 * s, z + k * 0.315 * s, 0.66 * s, 0.08 * s, 0.04 * s, mats.woodDark, { cast: false });
      box(root, x + k * 0.315 * s, 0.03 * s, z, 0.04 * s, 0.08 * s, 0.66 * s, mats.woodDark, { cast: false });
    }
    if (fruit) {
      for (let f = 0; f < 4; f++) {
        const fr = new THREE.Mesh(new THREE.SphereGeometry(0.075 * s, 7, 5), mats.flat(fruitColors[Math.floor(rand() * fruitColors.length)], 0.6));
        fr.position.set(x + (rand() - 0.5) * 0.32 * s, 0.54 * s, z + (rand() - 0.5) * 0.32 * s);
        root.add(fr);
      }
    }
    circles.push({ x, z, r: 0.4 * s });
  }
  // Mostrador y macetas del mercado.
  rects.push({minX:-5.5,maxX:-3,minZ:7.9,maxZ:9.2});
  circles.push({x:-9.6,z:5.9,r:.56});
  rects.push({minX:-10.45,maxX:-8.05,minZ:-2.95,maxZ:.12});
  circles.push({ x: -5.6,z:.6,r:.6 });
  circles.push({ x: -5.7, z: -3.55, r: 0.42 });
  circles.push({ x: -8.75, z: 0.45, r: 0.5 });
  crate(15.1, 2.95, 0.9, true); crate(15.0, 4.15, 0.85, false);
  function bench(x, z, rot) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    root.add(g);
    for (let i = 0; i < 3; i++) box(g, 0, 0.44, -0.16 + i * 0.17, 1.55, 0.06, 0.15, mats.woodLight);
    for (let i = 0; i < 2; i++) box(g, 0, 0.68 + i * 0.2, 0.26, 1.55, 0.13, 0.055, mats.woodLight);
    for (const sx of [-0.62, 0.62]) {
      box(g, sx, 0, 0.0, 0.09, 0.46, 0.52, mats.iron);
      box(g, sx, 0.46, 0.26, 0.08, 0.55, 0.08, mats.iron);
      box(g, sx, 0.62, 0.18, 0.07, 0.07, 0.26, mats.iron);
    }
    circles.push({ x, z, r: 0.55 });
  }
  bench(13.7,20,Math.PI/2);
  bench(-3.6,17.5,0);
  crate(8.8,29.2,1,true);crate(9.6,29.2,.85);
  crate(-12.4,22,.9,true);crate(4,20.2,.86);
  makePlanters();
  function makePlanters(){
    for(const [x,z] of [[13,14],[-9,18],[13,24],[-9,31],[3,30],[-14,25],[1,17],[14,33]]){
      box(root,x,0,z,1.42,.21,1.42,mats.stone);
      for(let i=0;i<19;i++){
        const xx=x+(rand()-.5)*1.15,zz=z+(rand()-.5)*1.15;
        instLeaf(pendingLeaves,xx,.39,zz,.26,.24,.24,i%2?'#335527':'#598634');
        instBlossom(pendingBlossoms,xx,.58,zz,3,.16,['#fd3b54','#fabb29','#ea3262'],.072,rand);
      }
      circles.push({x,z,r:.76});
    }
  }
  bench(2.55, 5.55, -Math.PI / 2 - 0.25);

  bench(7.6, 3.6, -Math.PI / 2 - 0.7);

  // ------------------------------------------------------------- muelle
  for (let i = 0; i < 17; i++) {
    const x = 10.86 + i * 0.42;
    box(root, x, 0, 3.46, 0.39, 0.1, 2.62, i % 2 ? mats.woodLight : mats.wood, { cast: i % 3 === 0 });
  }
  for (const px of [11.2, 12.95, 14.7, 16.3, 17.8]) {
    for (const pz of [2.32, 4.6]) {
      cyl(root, px, -0.7, pz, 0.11, 0.13, 1.7, mats.woodDark, 8);
      cyl(root, px, 0.2, pz, 0.12, 0.12, 0.9, mats.woodDark, 8);
    }
  }
  // Bolardos y amarre.
  for (const [x, z] of [[11.25, 2.25], [11.25, 4.67], [16.2, 2.25], [16.2, 4.67]]) {
    cyl(root, x, 0, z, 0.15, 0.19, 0.48, mats.stoneDark, 10);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mats.stoneDark);
    top.position.set(x, 0.5, z);
    root.add(top);
  }

  // ------------------------------------------------------------- barcos y espuma
  const boats = [];
  function makeBoat(x, z, rot, hull, stripe) {
    const g = new THREE.Group();
    g.userData.mobile=true;
    g.position.set(x, 0.1, z);
    g.rotation.y = rot;
    const hullPlan=new THREE.Shape();
    hullPlan.moveTo(-1.66,-.54);
    hullPlan.bezierCurveTo(-.3,-.73,1.36,-.67,1.97,0);
    hullPlan.bezierCurveTo(1.36,.67,-.3,.73,-1.66,.54);
    hullPlan.closePath();
    function plank(base,depth,width,material){
      const layer=new THREE.Mesh(new THREE.ExtrudeGeometry(hullPlan,{depth,bevelSegments:1,bevelSize:.025,bevelThickness:.025,curveSegments:8}),material);
      layer.rotation.x=-Math.PI/2;
      layer.scale.set(width,width,1);
      layer.position.y=base;
      layer.castShadow=layer.receiveShadow=true;
      g.add(layer);
    }
    plank(-.62,.81,.96,mats.flat(hull,.78));
    plank(.19,.09,1.02,mats.flat(stripe,.6));
    plank(.30,.05,1,mats.woodLight);
    plank(.36,.025,.87,mats.woodDark);
    for(const sx of [-1.18,.94])box(g,sx,.39,0,.25,.06,.94,mats.woodLight);
    for(const sign of [-1,1]){
      box(g,-.25,.48,sign*.59,2.68,.04,.04,mats.brass);
      for(const sx of [-1.48,-.3,1])box(g,sx,.29,sign*.59,.04,.23,.04,mats.iron);
    }
    root.add(g);
    boats.push({ g, phase: rand() * 6, x, z });
  }
  makeBoat(18.8,24,.7,'#c45142','#275992');
  makeBoat(21,17,-.3,'#fff1cd','#bb3436');
  makeBoat(18.9, 0.4, 0.35, '#e9e1cd', '#3c7c96');
  makeBoat(21.0, 7.8, -0.5, '#d9b56a', '#b84a3e');
  makeBoat(19.6, -6.2, 0.15, '#77b6b0', '#f0e2c0');
  makeBoat(23.8, 2.6, -0.25, '#c96a55', '#f4e2bd');

  const foamMat = new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.25, depthWrite: false });
  const foams = [];
  for (const z of [-3.8, 10.4, 0, 7.2]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 2.4), foamMat);
    f.rotation.x = -Math.PI / 2;
    f.position.set(16.35, 0.035, z);
    root.add(f);
    foams.push(f);
  }

  // ------------------------------------------------------------- guirnaldas de banderines
  const pennantGeo = new THREE.BufferGeometry();
  pennantGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.11, 0, 0, 0.11, 0, 0, 0, -0.28, 0], 3));
  pennantGeo.computeVertexNormals();
  const pennantMat = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.8 });
  const pennantColors = ['#e64b3c', '#f2c14e', '#3e8f9a', '#e06a9a', '#f4ead5', '#d5723a'];
  const garlands = [

    { a: [-4.6, 6.6, 3.35], b: [6.6, 9.7, 3.35], sag: 0.75, n: 14 },

  ];
  let pCount = 0;
  for (const g of garlands) pCount += g.n;
  const pennants = new THREE.InstancedMesh(pennantGeo, pennantMat, pCount);
  let pi = 0;
  for (const g of garlands) {
    const A = new THREE.Vector3(...g.a), B = new THREE.Vector3(...g.b);
    const dir = new THREE.Vector3().subVectors(B, A);
    const yaw = Math.atan2(dir.x, dir.z) + Math.PI / 2; // el banderín cuelga perpendicular a la cuerda
    for (let i = 0; i < g.n; i++) {
      const t = (i + 0.5) / g.n;
      dummy.position.lerpVectors(A, B, t);
      dummy.position.y -= g.sag * 4 * t * (1 - t);
      dummy.rotation.set(0, yaw + Math.PI / 2, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pennants.setMatrixAt(pi, dummy.matrix);
      pennants.setColorAt(pi, col.set(pennantColors[(pi + Math.floor(rand() * 2)) % pennantColors.length]));
      pi++;
    }
  }
  pennants.instanceMatrix.needsUpdate = true;
  pennants.instanceColor.needsUpdate = true;
  pennants.frustumCulled = false;
  root.add(pennants);

  let glowBase = 1;
  let themeName = 'golden';
  let lowQuality = false;

  return {
    boats,
    setTheme(lamps, name) {
      themeName = name;
      const night = name === 'night' || name === 'blackout' || name === 'bluehour';
      lampMat.emissiveIntensity = lamps ** 3 * 2.2;
      for (const sp of glowSprites) sp.material.opacity = Math.min(1, lamps ** 2 * 0.75);
      pointA.intensity = lamps ** 3 * 28;
      pointB.intensity = lamps ** 3 * 24;

      glowBase = night ? 1 : 0.7;
    },
    setQuality(level) {
      lowQuality = level === 'low';
      frondMesh.castShadow = !lowQuality;
    },
    update(dt, time) {
      // Chorro de la fuente.
      for (let i = 0; i < JETS; i++) {
        const d = jetsData[i];
        const t = (time * d.speed + d.phase) % 1;
        let r, y;
        if (d.top) {
          r = 0.12 + t * 1.05;
          y = 2.52 + 1.0 * Math.sin(Math.PI * t) - t * 0.9;
        } else {
          r = d.r - t * 0.08;
          y = 1.9 - t * 1.15;
        }
        jetPos[i * 3] = FX + Math.cos(d.a) * r;
        jetPos[i * 3 + 1] = Math.max(0.72, y);
        jetPos[i * 3 + 2] = FZ + Math.sin(d.a) * r;
      }
      jetGeo.attributes.position.needsUpdate = true;
      jetMat.opacity = 0.65 + Math.sin(time * 3) * 0.1;
      for (const b of boats) {
        b.g.position.y = 0.08 + Math.sin(time * 1.25 + b.phase) * 0.07;
        b.g.rotation.z = Math.sin(time * 1.05 + b.phase) * 0.045;
        b.g.rotation.x = Math.cos(time * 0.9 + b.phase) * 0.03;
      }
      foams.forEach((f, i) => {
        f.material.opacity = 0.2 + Math.sin(time * 1.4 + i) * 0.08;
        f.position.x = 16.35 + Math.sin(time * 0.7 + i * 1.7) * 0.08;
      });
    },
  };
}
