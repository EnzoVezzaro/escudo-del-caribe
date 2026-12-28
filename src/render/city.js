// Ciudad colonial caribeña procedural: edificios, catedral, puerto y luces.
import {barrio} from './barrio.js';
import * as THREE from 'three';
import { makeTextures, rng } from './textures.js';
import { box, cyl, roof, makeMaterials, makeLabelTexture, makeFlagTexture, makeSea } from './kit.js';
import { buildProps } from './props.js';

export const THEMES = {
  golden: { bg: '#e6a05c', fog: '#d5bdbe', fogNear: 36, fogFar: 74, hemiSky: '#ffefdb', hemiGround: '#786083', hemiInt: 0.9, sunColor: '#ffdcac', sunInt: 2.5, sunPos: [16, 16, 4], exposure: 1.08, lamps: 0.35, water: '#2b7c8c' },
  morning: { bg: '#8fc7d8', fog: '#acd3dc', fogNear: 32, fogFar: 84, hemiSky: '#d8efff', hemiGround: '#7a5a48', hemiInt: 0.98, sunColor: '#fff1cf', sunInt: 2.35, sunPos: [-13, 23, 11], exposure: 1.04, lamps: 0.2, water: '#2a8fa9' },
  noon: { bg: '#79bedb', fog: '#b6dae3', fogNear: 36, fogFar: 92, hemiSky: '#d6eeff', hemiGround: '#86654e', hemiInt: 1.08, sunColor: '#fff8e8', sunInt: 2.7, sunPos: [6, 27, 10], exposure: 1.02, lamps: 0.15, water: '#2b9ab4' },
  dusk: { bg: '#d87b62', fog: '#cf8d74', fogNear: 28, fogFar: 72, hemiSky: '#ffc9a0', hemiGround: '#5c3b36', hemiInt: 0.76, sunColor: '#ffac70', sunInt: 2.45, sunPos: [-17, 14, 7], exposure: 1.08, lamps: 0.72, water: '#3e5d80' },
  bluehour: { bg: '#34466e', fog: '#40507a', fogNear: 26, fogFar: 72, hemiSky: '#a8b9ef', hemiGround: '#2d3144', hemiInt: 0.66, sunColor: '#b9c8ff', sunInt: 1.35, sunPos: [-13, 19, 9], exposure: 1.12, lamps: 0.95, water: '#2f4c78' },
  dawn: { bg: '#e6a99f', fog: '#dfb5a9', fogNear: 30, fogFar: 80, hemiSky: '#ffe0d0', hemiGround: '#664a44', hemiInt: 0.84, sunColor: '#ffd2aa', sunInt: 2.25, sunPos: [16, 14, 10], exposure: 1.06, lamps: 0.42, water: '#3a7690' },
  storm: { bg: '#5e7079', fog: '#6d7e84', fogNear: 22, fogFar: 64, hemiSky: '#bccdd2', hemiGround: '#3e4344', hemiInt: 0.84, sunColor: '#e0eaeb', sunInt: 1.5, sunPos: [9, 24, 5], exposure: 0.96, lamps: 0.62, water: '#39606c' },
  night: { bg: '#131d3a', fog: '#1b2745', fogNear: 26, fogFar: 78, hemiSky: '#8ea6ee', hemiGround: '#1e2236', hemiInt: 0.46, sunColor: '#a3b7ff', sunInt: 0.95, sunPos: [-11, 21, 9], exposure: 1.2, lamps: 1.15, water: '#1a3a5e' },
  blackout: { bg: '#0d1626', fog: '#121c2e', fogNear: 24, fogFar: 72, hemiSky: '#8099cc', hemiGround: '#191d2c', hemiInt: 0.4, sunColor: '#90a9d9', sunInt: 0.85, sunPos: [-9, 21, 9], exposure: 1.24, lamps: 0.46, water: '#142c44' },
  overcast: { bg: '#9ba9ad', fog: '#a9b4b4', fogNear: 28, fogFar: 76, hemiSky: '#dfe6e5', hemiGround: '#625850', hemiInt: 0.96, sunColor: '#eef2ef', sunInt: 1.75, sunPos: [11, 25, 9], exposure: 0.99, lamps: 0.3, water: '#487787' },
  drygold: { bg: '#d8b27a', fog: '#d8b88b', fogNear: 30, fogFar: 80, hemiSky: '#ffe8c4', hemiGround: '#775a42', hemiInt: 0.9, sunColor: '#ffe1b0', sunInt: 2.55, sunPos: [15, 20, 9], exposure: 1.05, lamps: 0.3, water: '#5b8e90' },
};

const rand = rng(1998);

export function buildCity(scene, renderer) {
  const tex = makeTextures();
  const mats = makeMaterials(tex);
  const root = new THREE.Group();
  root.name = 'city';
  scene.add(root);

  const rects = [];
  const circles = [];
  const pendingBlossoms = [];
  const pendingLeaves = [];
  const animated = [];

  // ---------------------------------------------------------------- luces
  const hemi = new THREE.HemisphereLight('#ffe0b0', '#6d4636', 0.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffd198', 2.6);
  sun.position.set(15, 20, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -32;
  sun.shadow.camera.right = 32;
  sun.shadow.camera.top = 32;
  sun.shadow.camera.bottom = -32;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 65;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.035;
  scene.add(sun);
  scene.add(sun.target);
  sun.target.position.set(0, 0, 12);
  const rim = new THREE.DirectionalLight('#8fc7ff', 0.35);
  rim.position.set(-14, 12, -10);
  scene.add(rim);

  // ---------------------------------------------------------------- suelo
  const base = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), mats.flat('#6f5a45', 1));
  base.rotation.x = -Math.PI / 2;
  base.position.y = -1.3;
  base.receiveShadow = true;
  root.add(base);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(33.4, 29.6), mats.cobble);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(-0.9, 0, 1.6);
  ground.receiveShadow = true;
  root.add(ground);

  // Plaza circular empedrada.
  mats.plaza.map.repeat.set(3.3, 3.3);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(5.5, 48), mats.plaza);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0.2, 0.02, 3.6);
  plaza.receiveShadow = true;
  root.add(plaza);

  // Atrio de piedra frente a la catedral.
  const atrioMat = mats.stone.clone();
  atrioMat.map = tex.stone.clone();
  atrioMat.map.repeat.set(2.2, 2);
  const atrio = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 5.9), atrioMat);
  atrio.rotation.x = -Math.PI / 2;
  atrio.position.set(7.4, 0.025, -1.05);
  atrio.receiveShadow = true;
  root.add(atrio);

  // Mar y malecón.
  const sea = makeSea(scene, tex, mats);
  box(root, 15.95, 0, -3.9, 0.55, 0.95, 12.8, mats.stoneDark);
  box(root, 15.95, 0, 10.5, 0.55, 0.95, 12.0, mats.stoneDark);
  box(root, 15.95, 0.95, -3.9, 0.7, 0.14, 13.0, mats.stone);
  box(root, 15.95, 0.95, 10.5, 0.7, 0.14, 12.2, mats.stone);

  // ---------------------------------------------------------------- fachadas
  function addWindow(g, s, yBase, zFront, opts = {}) {
    const lit = opts.lit ?? rand() > 0.45;
    const w = (opts.w || 0.78);
    const h = (opts.h || 1.16);
    box(g, s, yBase, zFront + 0.035, w + 0.24, h + 0.24, 0.09, opts.stoneFrame ? mats.stoneDark : mats.woodDark);
    const panel = box(g, s, yBase, zFront + 0.085, w, h, 0.04, lit ? mats.windowLit : mats.windowDark);
    panel.castShadow = false;
    box(g, s, yBase - 0.08, zFront + 0.12, w + 0.34, 0.09, 0.24, opts.stoneFrame ? mats.stone : mats.stoneDark);
    if (opts.shutters) {
      box(g, s - w / 2 - 0.26, yBase, zFront + 0.07, 0.26, h, 0.06, mats.flat(opts.shutters, 0.8));
      box(g, s + w / 2 + 0.26, yBase, zFront + 0.07, 0.26, h, 0.06, mats.flat(opts.shutters, 0.8));
    }
    for(let j=-2;j<=2;j++)box(g,s+j*w/5,yBase,zFront+.128,.026,h,.035,mats.iron,{cast:false});
    for(const frac of [.16,.79])box(g,s,yBase+h*frac,zFront+.134,w,.043,.04,mats.iron);
    return panel;
  }

  function addDoor(g, s, yBase, zFront, opts = {}) {
    const w = opts.w || 1.05;
    const h = opts.h || 2.05;
    box(g, s, yBase, zFront + 0.03, w + 0.3, h + 0.12, 0.11, opts.stoneFrame ? mats.stoneDark : mats.woodDark);
    box(g, s, yBase, zFront + 0.085, w, h, 0.08, opts.mat || mats.wood);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 18, 0, Math.PI), opts.mat || mats.wood);
    arch.position.set(s, yBase + h, zFront + 0.09);
    g.add(arch);
    const archFrame = new THREE.Mesh(new THREE.RingGeometry(w / 2, w / 2 + 0.15, 18, 1, 0, Math.PI), opts.stoneFrame ? mats.stoneDark : mats.woodDark);
    archFrame.position.set(s, yBase + h, zFront + 0.1);
    g.add(archFrame);
    for(let j=0;j<=10;j++){
      const a=j*Math.PI/10;
      box(g,s+Math.cos(a)*.65,yBase+h+Math.sin(a)*.65-.09,zFront+.13,.19,.22,.18,j%2?mats.stone:mats.stoneDark,{rotZ:a});
    }
    for(const side of [-1,1])for(let j=0;j<7;j++)box(g,s+side*.65,yBase+j*h/7,zFront+.1,.22,h/7-.012,.21,j%2?mats.stone:mats.stoneDark);
    // Remaches / aldaba.
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mats.brass);
    knob.position.set(s + w * 0.28, yBase + h * 0.48, zFront + 0.15);
    g.add(knob);
    for (let i = 0; i < 3; i++) {
      box(g, s - w * 0.3, yBase + 0.25 + i * (h * 0.25), zFront + 0.132, w * 0.6, 0.035, 0.025, mats.woodDark, { cast: false });
    }
  }

  function addBlossoms(node, x, y, z, count, spread, colors, size = 0.085) {
    for (let i = 0; i < count; i++) {
      pendingBlossoms.push({
        node, x: x + (rand() - 0.5) * spread * 2, y: y + (rand() - 0.5) * spread * 1.1, z: z + (rand() - 0.5) * spread * 1.3,
        color: colors[Math.floor(rand() * colors.length)], s: size * (0.7 + rand() * 0.8),
      });
    }
  }

  function addBalcony(g, width, yBase, zFront, opts = {}) {
    const bw = width * (opts.widthRatio || 0.78);
    const dep = 0.78;
    const cz = zFront + dep / 2;
    box(g, 0, yBase, cz, bw, 0.13, dep, mats.woodDark);
    box(g, 0, yBase - 0.12, cz + 0.06, bw * 0.92, 0.1, 0.14, mats.wood);
    // Baranda: barrotes verticales, pasamanos y barandal inferior.
    const railMat = opts.iron ? mats.iron : mats.woodDark;
    box(g, 0, yBase + 0.86, zFront + dep, bw, 0.075, 0.085, railMat);
    box(g, 0, yBase + 0.16, zFront + dep, bw, 0.055, 0.065, railMat);
    const postCount = Math.max(6, Math.round(bw / 0.27));
    for (let i = 0; i <= postCount; i++) {
      const px = -bw / 2 + (bw * i) / postCount;
      box(g, px, yBase + 0.13, zFront + dep, 0.045, 0.77, 0.045, railMat, { cast: false });
    }
    for (const side of [-1, 1]) {
      box(g, side * bw / 2, yBase + 0.86, cz, 0.07, 0.075, dep, railMat);
      for (let i = 1; i <= 3; i++) {
        box(g, side * bw / 2, yBase + 0.13, zFront + (dep * i) / 3, 0.045, 0.77, 0.045, railMat, { cast: false });
      }
    }
    // Soportes en ménsula.
    for (const side of [-1, 1]) {
      box(g, side * bw * 0.36, yBase - 0.34, zFront + dep * 0.32, 0.12, 0.34, dep * 0.62, mats.woodDark);
    }
    // Flores y enredadera.
    if (opts.flowers !== false) {
      const colors = opts.flowerColors || ['#d83a76', '#e9507f', '#c22b62', '#f07aa4'];
      const spots = [-bw * 0.38, -bw * 0.12, bw * 0.14, bw * 0.4];
      for (const s of spots) {
        if (rand() > 0.22) {
          const n = 27 + Math.floor(rand() * 16);
          for (let i = 0; i < n; i++) {
            pendingLeaves.push({ node: g, x: s + (rand() - 0.5) * 0.5, y: yBase + 0.55 + rand() * 0.55, z: zFront + dep + (rand() - 0.5) * 0.18 + 0.02, sx: 0.11 + rand() * 0.09, sy: 0.055, sz: 0.09, color: rand() > 0.5 ? '#3d7a45' : '#2e5f3c' });
          }
          addBlossoms(g, s, yBase + 0.92, zFront + dep + 0.13, 38, 0.34, colors, 0.075);
          // Cascada de flores por el borde exterior.
          addBlossoms(g, s + (rand() - 0.5) * 0.3, yBase + 0.42, zFront + dep + 0.15, 22, 0.23, colors, 0.07);
        }
      }
    }
    if (opts.flag) {
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), new THREE.MeshStandardMaterial({ map: makeFlagTexture(), side: THREE.DoubleSide, roughness: 0.8 }));
      flag.position.set(bw * 0.24, yBase + 0.42, zFront + dep + 0.06);
      flag.castShadow = true;
      g.add(flag);
      animated.push({ type: 'flag', mesh: flag, phase: rand() * 6 });
    }
  }

  function addAwning(g, s, yTop, zFront, color, width = 2.2) {
    const awMat = new THREE.MeshStandardMaterial({ map: tex.awning, color, roughness: 0.85, side: THREE.DoubleSide });
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(width, 1.45), awMat);
    aw.position.set(s, yTop - 0.5, zFront + 0.55);
    aw.rotation.x = -0.72;
    aw.castShadow = true;
    g.add(aw);
    // Varillas.
    box(g, s - width / 2 + 0.05, yTop - 1.0, zFront + 0.93, 0.045, 0.045, 0.9, mats.woodDark, { cast: false });
    box(g, s + width / 2 - 0.05, yTop - 1.0, zFront + 0.93, 0.045, 0.045, 0.9, mats.woodDark, { cast: false });
  }

  function addSign(g, s, y, zFront, text, width = 2.6) {
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(width, width / 4),
      new THREE.MeshStandardMaterial({ map: makeLabelTexture(text), roughness: 0.7 }),
    );
    sign.position.set(s, y, zFront + 0.14);
    g.add(sign);
    box(g, s, y + width / 8 - 0.02, zFront + 0.1, width + 0.12, 0.07, 0.12, mats.woodDark, { cast: false });
  }

  const marketHouses=[];
  function addHouse(spec) {
    const {
      x, z, w, d, h, color, face = '+z', floors = h > 4.2 ? 2 : 1, roofMat = mats.roof, roofH = Math.min(1.8, Math.max(1.0, Math.min(w, d) * 0.3 + 0.45)),
      balcony = false, awning = null, awningColor = '#ffffff', awningSide = 0, flowers = true, flag = false, sign = null, lit = null,
      shutters = null, iron = false, collide = true, doorOffset = 0, windowLitRatio = 0.5, faces = null, chimney = false, stoneBase = true,
      roofOverhang = 0.3, detail = true,
    } = spec;
    if (spec.pilot) {
      marketHouses.push(spec);
      rects.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
      return;
    }
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    root.add(g);
    box(g, 0, 0, 0, w, h, d, mats.plaster(color));
    if (stoneBase) box(g, 0, 0, 0, w + 0.08, 0.32, d + 0.08, mats.stoneDark);
    box(g, 0, h - 0.16, 0, w + 0.18, 0.2, d + 0.18, mats.stoneDark);
    roof(g, 0, h, 0, w / 2 + roofOverhang, d / 2 + roofOverhang, roofH, roofMat);
    if (chimney) {
      box(g, w * 0.24, h + roofH * 0.45, -d * 0.2, 0.5, 1.15, 0.5, mats.plaster('#b98768'));
      box(g, w * 0.24, h + roofH * 0.45 + 1.15, -d * 0.2, 0.64, 0.12, 0.64, mats.stoneDark);
    }
    const faceDefs = faces || [{ face, main: true }];
    for (const def of faceDefs) {
      const f = def.face || face;
      const rotY = f === '+z' ? 0 : f === '+x' ? Math.PI / 2 : f === '-z' ? Math.PI : -Math.PI / 2;
      const L = f === '+x' || f === '-x' ? d : w;
      const depth = f === '+x' || f === '-x' ? w : d;
      const fg = new THREE.Group();
      fg.rotation.y = rotY;
      g.add(fg);
      const zf = depth / 2;
      if (!def.main && !detail) continue;
      // Cornisa intermedia y zócalo.
      box(fg, 0, h - 0.34, zf + 0.04, L + 0.16, 0.12, 0.1, mats.stone, { cast: false });
      const doorS = def.main ? (spec.doorOffset ?? doorOffset) : 0;
      const positions = L >= 5.2 ? [-L * 0.33, 0, L * 0.33] : L >= 3.6 ? [-L * 0.28, L * 0.28] : [0];
      const floorH = h / floors;
      for (let fl = 0; fl < floors; fl++) {
        const yBase = fl === 0 ? 0.34 : fl * floorH + 0.18;
        const winH = Math.min(1.16, floorH * 0.42);
        positions.forEach((s, i) => {
          const isDoorPos = def.main && Math.abs(s - doorS) < 0.85;
          const hasBalconyDoor = fl > 0 && balcony && def.main && Math.abs(s) < 0.2;
          if (fl === 0 && isDoorPos) return;
          const nearAwning = def.main && awning && fl === 0 && Math.abs(s) < 1.0 && Math.abs(s - doorS) < 1.0;
          if (nearAwning) return;
          const threshold = def.main ? (lit === null ? windowLitRatio : lit) : windowLitRatio;
          const isLit = rand() < (fl === 0 ? threshold * 0.8 : threshold);
          addWindow(fg, s, yBase + (hasBalconyDoor ? 0.02 : 0), zf, {
            lit: isLit, h: hasBalconyDoor ? Math.min(1.7, floorH * 0.55) : winH,
            shutters: shutters, flowers: false, stoneFrame: spec.stoneFrames,
          });
          if (fl === 0 && flowers && rand() > 0.35) {
            addBlossoms(fg, s, yBase + 0.05, zf + 0.16, 7, 0.28, ['#e24c52', '#f0a23c', '#f2ce58', '#d83a76'], 0.065);
          }
        });
      }
      if (def.main) {
        addDoor(fg, doorS, 0.34, zf, { stoneFrame: spec.stoneFrames, h: Math.min(2.05, h * 0.43) });
        if (balcony) addBalcony(fg, L, floorH + (floors > 1 ? 0.08 : 0), zf, { iron, flowers, flag, flowerColors: spec.flowerColors });
        if (awning) addAwning(fg, doorS, 2.75, zf, awningColor, spec.awningWidth || 2.3);
        if (sign) addSign(fg, doorS, spec.signY ?? 2.95, zf, sign, spec.signWidth || 2.6);
      }
    }
    if (collide) rects.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    return g;
  }

  // ---------------------------------------------------------------- casas
  addHouse({ pilot:true, x: -6.3, z: -7.05, w: 7.4, d: 5.2, h: 5.5, color: '#d9a45e', face: '+z', floors: 2, balcony: true, flag: true, flowers: true, sign: 'CABILDO', signY: 4.75, signWidth: 2.4, windowLitRatio: 0.4, chimney: true, shutters: '#3f6a5b' });
  addHouse({ x: -0.75, z: -7.55, w: 4.0, d: 4.5, h: 4.6, color: '#cf7159', face: '+z', floors: 2, balcony: true, awning: true, awningColor: '#ffffff', doorOffset: 0.35, sign: 'FARMACIA', signY: 2.76, signWidth: 2.0, windowLitRatio: 0.45, shutters: '#2f5a64', faces: [{ face: '+z', main: true }, { face: '+x' }] });
  addHouse({ pilot:true, x: -12.5, z: -1.2, w: 3.8, d: 5.6, h: 5.0, color: '#c87155', face: '+x', floors: 2, balcony: true, awning: true, awningColor: '#bfe2ff', doorOffset: 0.3, sign: 'BODEGA EL ANCLA', signY: 2.86, signWidth: 3.0, windowLitRatio: 0.45, shutters: '#35675f', flowerColors: ['#e24c52', '#f0a23c', '#f4d160', '#e8623e'] });
  addHouse({ pilot:true, x: -12.5, z: 4.2, w: 3.8, d: 4.6, h: 4.4, color: '#579590', face: '+x', floors: 2, balcony: true, flowers: true, roofMat: mats.roofBlue, windowLitRatio: 0.45, shutters: '#e7d8b4' });
  addHouse({ x: -12.5, z: 8.9, w: 3.8, d: 4.3, h: 4.8, color: '#e0bd7c', face: '+x', floors: 2, balcony: true, awning: true, awningColor: '#ffd2c8', doorOffset: -0.2, windowLitRatio: 0.5, shutters: '#8a4a3a', sign: 'FONDA', signY: 2.86, signWidth: 1.8 });
  addHouse({ x: 12.55, z: -3.0, w: 3.8, d: 4.9, h: 3.25, color: '#d68a63', face: '-x', floors: 1, roofMat: mats.roofDark, awning: true, awningColor: '#bfe2ff', sign: 'IMPRENTA', signY: 2.72, signWidth: 2.2, flowers: false, doorOffset: 0.3, faces: [{ face: '-x', main: true }, { face: '+z', main: false }], windowLitRatio: 0.45 });
  addHouse({ x: -8.7, z: 13.9, w: 5.8, d: 3.4, h: 2.75, color: '#e0b968', face: '-z', floors: 1, awning: false, windowLitRatio: 0.35, shutters: '#3d6b5d', chimney: true, flowers: true });
  addHouse({ x: -1.9, z: 14.7, w: 4.6, d: 3.2, h: 2.45, color: '#c97862', face: '-z', floors: 1, roofMat: mats.roofDark, windowLitRatio: 0.3, shutters: '#e7d8b4', flowers: true });
  // Skyline de fondo (sin colisión).
  addHouse({ x: -16.6, z: -8.6, w: 5.4, d: 6.0, h: 6.4, color: '#d8b078', face: '+x', floors: 2, balcony: true, windowLitRatio: 0.35, detail: false, collide: false, flowers: false, roofH: 1.9 });
  addHouse({ x: -10.4, z: -13.0, w: 6.2, d: 4.6, h: 4.4, color: '#c97f6a', face: '+z', floors: 2, windowLitRatio: 0.35, detail: false, collide: false, flowers: false });
  addHouse({ x: 1.2, z: -13.2, w: 5.4, d: 4.4, h: 5.0, color: '#9483ad', face: '+z', floors: 2, windowLitRatio: 0.35, detail: false, collide: false, balcony: true, flowers: false });
  addHouse({ x: 12.2, z: -11.4, w: 4.8, d: 4.2, h: 4.2, color: '#d9b06f', face: '+z', floors: 2, windowLitRatio: 0.35, detail: false, collide: false, flowers: false });
  addHouse({ x: -15.2, z: 13.0, w: 4.2, d: 3.8, h: 3.6, color: '#7f9eaa', face: '+x', floors: 1, windowLitRatio: 0.3, detail: false, collide: false, flowers: false });
  addHouse({ x: -15.6, z: 2.2, w: 3.6, d: 4.4, h: 4.6, color: '#d79070', face: '+x', floors: 2, windowLitRatio: 0.3, detail: false, collide: false, flowers: false });

  // ---------------------------------------------------------------- catedral
  const cathedral = new THREE.Group();
  cathedral.position.set(7.15, 0, -6.55);
  root.add(cathedral);
  const cathStone = mats.plaster('#d7be96');
  const cathStoneDark = mats.plaster('#b89d78');
  box(cathedral, 0, 0, 0, 6.8, 5.3, 5.6, cathStone);
  box(cathedral, 0, 0, 0, 6.96, 0.4, 5.76, cathStoneDark);
  box(cathedral, 0, 5.08, 0, 7.05, 0.24, 5.85, cathStoneDark);
  roof(cathedral, 0, 5.3, 0, 3.55, 2.95, 1.35, mats.roofDark);
  // Torre campanario.
  const tx = -2.45, tz = 1.9;
  box(cathedral, tx, 0, tz, 1.75, 8.9, 1.95, cathStone);
  box(cathedral, tx, 4.75, tz, 1.9, 0.22, 2.1, cathStoneDark);
  box(cathedral, tx, 8.62, tz, 1.98, 0.26, 2.18, cathStoneDark);
  box(cathedral, tx, 11.3, tz, 2.08, 0.22, 2.28, cathStoneDark);
  roof(cathedral, tx, 11.5, tz, 1.12, 1.22, 1.5, mats.roofDark);
  // Campanario: arcos y campana.
  for (const s of [-0.4, 0.4]) {
    box(cathedral, tx + s, 9.05, tz + 0.99, 0.56, 1.5, 0.08, cathStoneDark);
    box(cathedral, tx + s, 9.22, tz + 1.04, 0.34, 1.15, 0.05, mats.windowDark, { cast: false });
    const arch = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12, 0, Math.PI), mats.windowDark);
    arch.position.set(tx + s, 10.37, tz + 1.07);
    cathedral.add(arch);
  }
  for (const s of [-0.4, 0.4]) addWindow(cathedral, tx + s, 5.5, tz + 0.975, { lit: false, w: 0.46, h: 0.86, stoneFrame: true });
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mats.brass);
  bell.position.set(tx, 9.7, tz + 1.08);
  cathedral.add(bell);
  // Cruz.
  box(cathedral, tx, 13.0, tz, 0.11, 1.2, 0.11, mats.iron);
  box(cathedral, tx, 13.55, tz, 0.68, 0.11, 0.11, mats.iron);
  // Fachada principal (grupo local mirando a +z).
  const fg = new THREE.Group();
  fg.position.set(0.85, 0, 2.8);
  cathedral.add(fg);
  addDoor(fg, 0, 0.32, 0, { w: 1.55, h: 2.4, stoneFrame: true });
  for (const s of [-1.95, 1.95]) {
    box(fg, s, 0.3, 0.13, 0.48, 4.35, 0.35, cathStoneDark);
    box(fg, s, 4.62, 0.2, 0.7, 0.22, 0.5, cathStoneDark);
    box(fg, s, 0.0, 0.2, 0.8, 0.32, 0.58, cathStoneDark);
  }
  // Rosetón.
  const rose = new THREE.Mesh(new THREE.CircleGeometry(0.52, 28), mats.windowLit);
  rose.position.set(0, 4.15, 0.075);
  fg.add(rose);
  const roseRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 8, 28), cathStoneDark);
  roseRing.position.set(0, 4.15, 0.1);
  fg.add(roseRing);
  // Frontón triangular.
  const shape = new THREE.Shape();
  shape.moveTo(-2.35, 0); shape.lineTo(2.35, 0); shape.lineTo(0, 1.0); shape.lineTo(-2.35, 0);
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: false }), cathStone);
  ped.position.set(0, 5.25, 0.02);
  ped.castShadow = true;
  fg.add(ped);
  const cross2 = new THREE.Group();
  box(cross2, 0, 6.25, 0.2, 0.09, 0.78, 0.09, mats.iron);
  box(cross2, 0, 6.63, 0.2, 0.44, 0.09, 0.09, mats.iron);
  fg.add(cross2);
  // Escalinata.
  box(root, 7.8, 0, -3.5, 4.4, 0.16, 0.62, mats.stone);
  box(root, 7.8, 0, -3.02, 5.2, 0.11, 0.62, mats.stone);
  box(root, 7.8, 0, -2.58, 6.0, 0.07, 0.62, mats.stone);
  rects.push({ minX: 3.45, maxX: 10.85, minZ: -9.65, maxZ: -3.42 });
  rects.push({ minX: 5.3, maxX: 7.02, minZ: -4.9, maxZ: -2.75 });

  // ---------------------------------------------------------------- props
  const props = buildProps({
    scene, root, mats, tex, rects, circles, pendingBlossoms, pendingLeaves, animated, sea, rand, renderer,
  });

  // ---------------------------------------------------------------- instanciado de flores y hojas
  barrio(root,mats,rects,addHouse);
  root.updateMatrixWorld(true);
  function buildInstances(list, geometry, material, castShadow = false) {
    if (!list.length) return null;
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    list.forEach((b, i) => {
      const v = new THREE.Vector3(b.x, b.y, b.z);
      if (b.node) b.node.localToWorld(v);
      dummy.position.copy(v);
      dummy.rotation.set(rand() * 3, rand() * 6, rand() * 3);
      dummy.scale.set(b.sx ?? b.s, b.sy ?? b.s, b.sz ?? b.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set(b.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = false;
    mesh.frustumCulled = false;
    root.add(mesh);
    return mesh;
  }
  const blossomMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, emissive: '#3a1020', emissiveIntensity: 0.25 });
  buildInstances(pendingBlossoms, new THREE.IcosahedronGeometry(1, 0), blossomMat, false);
  const leafMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 });
  buildInstances(pendingLeaves, new THREE.IcosahedronGeometry(1, 1), leafMat, true);

  batchArchitecture(root, animated);
  const focus = visibilityWindow(root, renderer);
  renderer.shadowMap.autoUpdate = false;
  let currentTheme = 'golden';
  let time = 0;

  function setTheme(name, instant = true) {
    renderer.shadowMap.needsUpdate = true;
    const th = THEMES[name] || THEMES.golden;
    currentTheme = name in THEMES ? name : 'golden';
    scene.background = new THREE.Color(th.bg);
    scene.fog = new THREE.Fog(th.fog, th.fogNear*.92, th.fogFar*.82);
    hemi.color.set(th.hemiSky);
    hemi.groundColor.set(th.hemiGround);
    hemi.intensity = th.hemiInt * 1.28;
    sun.color.set(th.sunColor);
    sun.intensity = th.sunInt;
    sun.position.set(...th.sunPos);sun.position.z+=11;
    sun.target.position.set(0, 0, 12);
    renderer.toneMappingExposure = th.exposure;
    rim.intensity = currentTheme === 'night' || currentTheme === 'blackout' ? 0.7 : 0.35;
    mats.windowLit.emissiveIntensity = 0.03 + th.lamps ** 2 * 1.4;
    sea.waterMat.color.set(th.water);
    sea.waterMat.emissive.set(th.water);
    sea.waterMat.emissiveIntensity = 0.12 + th.lamps * 0.2;
    props.setTheme(th.lamps, currentTheme);
  }

  function update(dt) {
    time += dt;
    // Olas suaves.
    const pos = sea.geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = sea.base[i * 3];
      const y = sea.base[i * 3 + 1];
      pos.setZ(i, Math.sin(x * 0.34 + time * 1.1) * 0.13 + Math.cos(y * 0.27 - time * 0.8) * 0.1);
    }
    pos.needsUpdate = true;
    sea.waterMat.map.offset.set(Math.sin(time * 0.05) * 0.02, time * 0.012);
    for (const a of animated) {
      if (a.type === 'flag') {
        a.mesh.rotation.y = Math.sin(time * 2.2 + a.phase) * 0.18;
        a.mesh.rotation.z = Math.sin(time * 3.1 + a.phase) * 0.05;
      }
    }
    props.update(dt, time);
  }

  function setQuality(level) {
    renderer.shadowMap.needsUpdate = true;
    if (level === 'low') {
      renderer.shadowMap.enabled = false;
      sun.castShadow = false;
    } else {
      renderer.shadowMap.enabled = true;
      sun.castShadow = true;
    }
    props.setQuality(level);
  }

  setTheme('golden');
  return { marketHouses, focus, root, hemi, sun, rim, mats, tex, rects, circles, setTheme, update, setQuality, props, sea, get theme() { return currentTheme; } };
}

export function districtWalkable(x, z, r = 0.3) {
  const inPlaza = x > -10.45 + r && x < 10.6 - r && z > -4.25 + r && z < 10.35 - r;
  const inDock = x >= 10.0 && x < 15.35 - r && z > 2.25 + r && z < 4.68 - r;
  const south = z>9.4 && z<36-r && x<14.8-r && x>(z<16.5?-10.4:-16)+r;
  return inPlaza || inDock || south;
}

// Las molduras, barrotes y tablones inmóviles comparten un cubo por material.
function batchArchitecture(root, animated) {
  const moving = new Set(animated.map(a=>a.mesh));
  const batches = new Map();
  root.traverse(o=>{
    if(o.geometry?.type!=='BoxGeometry'||moving.has(o)||o.material.transparent) return;
    for(let p=o.parent;p;p=p.parent) if(moving.has(p)||p.userData.mobile) return;
    const pos=o.matrixWorld.elements;
    const key=[Math.floor((pos[12]+16)/32),Math.floor((pos[14]+12)/32),o.material.uuid,o.castShadow,o.receiveShadow].join('/');
    if(!batches.has(key)) batches.set(key,[]);
    batches.get(key).push(o);
  });
  const cube=new THREE.BoxGeometry();
  for(const list of batches.values()){
    if(list.length<4) continue;
    const mesh=new THREE.InstancedMesh(cube,list[0].material,list.length);
    mesh.castShadow=list[0].castShadow;
    mesh.receiveShadow=list[0].receiveShadow;
    list.forEach((o,i)=>{
      const {width,height,depth}=o.geometry.parameters;
      mesh.setMatrixAt(i,o.matrixWorld.clone().scale(new THREE.Vector3(width,height,depth)));
      o.removeFromParent();
      o.geometry.dispose();
    });
    root.add(mesh);
  }
}

// Ventana tramada sólo para superficies entre la cámara y el personaje.
function visibilityWindow(root,renderer){
  const center=new THREE.Vector4(), v=new THREE.Vector3(), size=new THREE.Vector2();
  const materials=new Set();
  root.traverse(o=>{if(o.material?.isMeshStandardMaterial) materials.add(o.material)});
  for(const mat of materials){
    mat.onBeforeCompile=shader=>{
      shader.uniforms.focusPoint={value:center};
      shader.fragmentShader='uniform vec4 focusPoint;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        // No perforar el pavimento bajo los pies al acercar la cámara.
        float heightAboveGround = cameraPosition.y - dot(viewMatrix[1].xyz, vViewPosition);
        if(heightAboveGround > 0.12 && vViewPosition.z < focusPoint.z - 1.1){
          float d = length(gl_FragCoord.xy-focusPoint.xy)/focusPoint.w;
          if(d<1.0 && fract(dot(floor(gl_FragCoord.xy),vec2(.37,.61))) > smoothstep(.51,1.,d)) discard;
        }`);
    };
  }
  return (camera,p)=>{
    if(!p){center.z=-1;return}
    renderer.getDrawingBufferSize(size);
    v.set(p.x,1,p.z).applyMatrix4(camera.matrixWorldInverse);
    const depth=-v.z;
    v.applyMatrix4(camera.projectionMatrix);
    center.set((v.x+1)*size.x/2,(v.y+1)*size.y/2,depth,size.y*4.6/depth);
  };
}
