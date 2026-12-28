import {market} from './render/market.js';
import {preloadActors,roster} from './render/actors.js';
// Mundo jugable HD-2D: render Three.js, actores, cámara, colisiones y progresión visual.
import * as THREE from 'three';
import { buildCity, districtWalkable } from './render/city.js';
import { PixelActor, makeBlobShadow } from './render/actors.js';
import { NPCS, GATE_SPOTS, MEMORIAL_SPOT, ARENAS, SKILL_BY_TAG, TAG_INFO, MINIGAMES } from './data.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const rr = (a, b) => a + Math.random() * (b - a);

const ARC_GEO = new THREE.RingGeometry(0.62, 1.0, 22, 1, -0.92, 1.84);
ARC_GEO.rotateX(-Math.PI / 2);
const CIRCLE_RING_GEO = new THREE.RingGeometry(0.84, 1.0, 44);
CIRCLE_RING_GEO.rotateX(-Math.PI / 2);
const THIN_RING_GEO = new THREE.RingGeometry(0.9, 1.0, 40);
THIN_RING_GEO.rotateX(-Math.PI / 2);
const TELE_CIRCLE_GEO = new THREE.CircleGeometry(1, 48);
TELE_CIRCLE_GEO.rotateX(-Math.PI / 2);
const RING_FX_GEO = new THREE.RingGeometry(0.82, 1.0, 56);
RING_FX_GEO.rotateX(-Math.PI / 2);

const ENEMY_DEFS = {
  rumor: { sheet: 'enemy-rumor', size: 2.05, r: 0.42, baseHp: 3, speed: 2.35, dmg: 1, range: 1.35, windup: 0.45, cd: 1.25, aggro: 7.5, loot: 2, centerY: 0.1, tag: 'force' },
  watcher: { sheet: 'enemy-watcher', size: 2.35, r: 0.46, baseHp: 4, speed: 1.75, dmg: 1, range: 6.2, windup: 0.78, cd: 2.3, aggro: 8.8, loot: 3, centerY: 0.1, tag: 'watcher' },
  boss: { sheet: 'boss-censor', size: 4.4, r: 0.85, baseHp: 18, speed: 1.32, dmg: 2, range: 2.15, windup: 0.88, cd: 2.1, aggro: 13, loot: 12, centerY: 0.05, tag: 'boss' },
};

export class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.onEvent = () => {};
    this.manifest = null;
    this.ready = false;
    this.time = 0;
    this.quality = 'high';
    this.entry = null;
    this.flags = {};

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 140);
    this.baseTarget = new THREE.Vector3(0.2, 0.55, 2.2);
    this.camOffset = new THREE.Vector3(15.2, 10.65, 15.2);
    this.fit = 1;
    this.camTarget = this.baseTarget.clone();
    this.shake = 0;

    this.city = buildCity(this.scene, this.renderer);
    this.sharedMaterials=new Set(this.city.mats.cache.values());
    this.fxLayer = new THREE.Group();
    this.scene.add(this.fxLayer);

    this.hero = null;
    this.heroShadow = null;
    this.npc = null;
    this.npcShadow = null;
    this.selRing = null;
    this.relicGroup = null;
    this.relicPos = null;
    this.marks = [];
    this.gateGroup = null;
    this.gateParts = [];
    this.gateKind = null;
    this.gateCollider = null;
    this.gateOpenT = 0;
    this.memorial = null;
    this.enemies = [];
    this.pickups = [];
    this.projectiles = [];
    this.fxs = [];
    this.ambient = null;
    this.iconTex = {};

    this.player = {
      x: -5, z: -0.8, fx: 0.7, fz: 0.7, attackT: 0, attackCd: 0, hitDone: true, combo: 0, comboResetT: 0,
      dodgeT: 0, dodgeCd: 0, dodgeDx: 0, dodgeDz: 0, invulnT: 0, hurtT: 0, tagCd: {}, skillT: 0, moving: false,
      attackAnimName: 'attack1',
    };
    this.activeMember = null;
    this.memberStats = { atk: 1, speed: 4.9, cooldown: 0.4, hp: 5 };
    this.playerAlive = true;
    this.near = null;

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  // ------------------------------------------------------------------ carga
  async init() {
    const base = './assets/';
    const res = await fetch(`${base}sprites/manifest.json`);
    if (!res.ok) throw new Error('No se pudo cargar el manifiesto de sprites');
    this.manifest = await res.json();
    const loader = new THREE.TextureLoader();
    const load = (url) => new Promise((resolve) => {
      loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; resolve(t); }, undefined, () => resolve(null));
    });
    const icons = { ...this.manifest.icons };
    await Promise.all([preloadActors(this.manifest), ...Object.entries(icons).map(async ([key,rel])=>{
      const t=await load('./'+rel);
      if(t)this.iconTex[key]=t;
    })]);

    this.hero = new PixelActor(this.scene, this.manifest, 'hero-down', { size: 2.22, centerY: 0.1 });
    this.market=await market(this);
    this.hero.material.depthTest = false;
    this.hero.sprite.renderOrder = 15;
    this.heroShadow = makeBlobShadow(this.city.tex, 1.25, 0.82, 0.7);
    this.fxLayer.add(this.heroShadow);
    this.npc = new PixelActor(this.scene, this.manifest, 'npc-carmen', { size: 1.78, centerY: 0.1 });
    this.npcShadow = makeBlobShadow(this.city.tex, 1.3, 0.84, 0.66);
    this.fxLayer.add(this.npcShadow);

    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    this.selRing = new THREE.Mesh(THIN_RING_GEO, ringMat);
    this.selRing.scale.setScalar(0.49);
    this.selRing.position.y = 0.05;
    this.selRing.renderOrder = 3;
    this.fxLayer.add(this.selRing);

    // Iconos de botín (compartidos).
    this.pickupMat = new THREE.SpriteMaterial({ map: this.iconTex.suncoin, transparent: true, depthWrite: false, alphaTest: 0.1, toneMapped: false });
    this.pickupGlowMat = new THREE.SpriteMaterial({ map: this.city.tex.glow, color: '#ffd37a', transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending });

    this.buildMemorial();
    this.buildAmbient();
    this.walkers = ['npc-andres','npc-berto','npc-maria','npc-carmen','npc-berto','npc-maria','npc-andres','npc-berto','npc-carmen'].map((key,i)=>{
      const actor = new PixelActor(this.scene,this.manifest,key,{size:1.52});
      const shadow = makeBlobShadow(this.city.tex,1.15,0.68,0.65);
      this.scene.add(shadow);
      return {actor,shadow};
    });

    this.ready = true;
  }

  buildAmbient() {
    const COUNT = 96;
    const pos = new Float32Array(COUNT * 3);
    const data = [];
    for (let i = 0; i < COUNT; i++) {
      const d = { x: rr(-14, 16), y: rr(0.5, 6.5), z: rr(-9, 12), phase: rr(0, 6.28), amp: rr(0.2, 0.6), speed: rr(0.3, 0.8) };
      data.push(d);
      pos[i * 3] = d.x; pos[i * 3 + 1] = d.y; pos[i * 3 + 2] = d.z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ map: this.city.tex.glow, color: '#ffe2a8', size: 0.18, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    this.scene.add(points);
    this.ambient = { points, geo, mat, data };
  }

  buildMemorial() {
    const g = new THREE.Group();
    g.position.set(MEMORIAL_SPOT.x, 0, MEMORIAL_SPOT.z);
    this.fxLayer.add(g);
    const m = this.city.mats;
    const add = (mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); return mesh; };
    const ped = add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, 0.24, 8), m.stoneDark));
    ped.position.y = 0.12;
    const post = add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 1.0, 8), m.stone));
    post.position.y = 0.74;
    const top = add(new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 0.72), m.stone));
    top.position.y = 1.31;
    // Libro abierto.
    for (const s of [-1, 1]) {
      const page = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.5), m.flat('#f2e6c8', 0.85));
      page.position.set(s * 0.225, 1.44, 0);
      page.rotation.z = -s * 0.16;
      g.add(page);
      const ink = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.015, 0.035), m.flat('#7a5a44', 0.8));
      ink.position.set(s * 0.23, 1.48, 0.05);
      ink.rotation.z = -s * 0.16;
      g.add(ink);
    }
    const glowMat = new THREE.SpriteMaterial({ map: this.city.tex.glow, color: '#ffd27a', transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = new THREE.Sprite(glowMat);
    glow.position.y = 1.8;
    glow.scale.set(2.2, 2.2, 1);
    g.add(glow);
    const beamMat = new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.5, 5.2, 12, 1, true), beamMat);
    beam.position.y = 3.8;
    g.add(beam);
    const orbMat = new THREE.MeshStandardMaterial({ color: '#ffd98a', emissive: '#ffb347', emissiveIntensity: 0.6, roughness: 0.3 });
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), orbMat);
    orb.position.y = 2.05;
    g.add(orb);
    this.memorial = { group: g, glow, glowMat, beam, beamMat, orb, orbMat };
    this.city.circles.push({ x: MEMORIAL_SPOT.x, z: MEMORIAL_SPOT.z, r: 0.62 });
  }

  // ------------------------------------------------------------------ calidad / cámara
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth || 1280;
    const h = this.canvas.clientHeight || window.innerHeight || 720;
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.fit = aspect >= 1.45 ? 1.0 : aspect >= 1.1 ? 1.12 : aspect >= 0.75 ? 1.42 : 1.86;
    this.camera.updateProjectionMatrix();
    this.updateCamera(0, true);
  }

  setQuality(level) {
    this.quality = level;
    if (level === 'low') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
      this.city.setQuality('low');
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.city.setQuality('high');
    }
    this.resize();
  }

  updateCamera(dt, instant = false) {
    const p = this.player;
    const corner=this.entry?.id==='m1'?1-THREE.MathUtils.smoothstep(Math.hypot(p.x+5.4,p.z+.9),3,8):0;
    const desired = new THREE.Vector3(
      this.baseTarget.x + (p.x - 0.5) * 0.97,
      this.baseTarget.y,
      this.baseTarget.z + (p.z - 2.8) * 0.97 + corner*.68,
    );
    const k = instant ? 1 : 1 - Math.exp(-dt * 3.2);
    this.camTarget.lerp(desired, k);
    this.shake = Math.max(0, this.shake - dt * 2.4);
    const normal=this.inDialogue?0.79:this.enemies.some(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<4)?1.02:1.46;
    const target=lerp(normal,this.inDialogue?.46:.82,corner);
    this.distance=instant?target:(this.distance??target)+(target-(this.distance??target))*k;
    const sh = this.shake * this.shake * 0.65;
    this.camera.position.set(
      this.camTarget.x + this.camOffset.x * this.fit * this.distance + (Math.random() - 0.5) * sh,
      this.camTarget.y + this.camOffset.y * this.fit * this.distance + (Math.random() - 0.5) * sh,
      this.camTarget.z + this.camOffset.z * this.fit * this.distance,
    );
    this.camera.lookAt(this.camTarget.x, this.camTarget.y + 0.15, this.camTarget.z);
    this.camera.updateMatrixWorld();
    this.city?.focus(this.camera, p);
  }

  addShake(v) { if (this.reduceMotion) return; this.shake = Math.min(1.2, Math.max(this.shake, v)); }

  project(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight, visible: v.z < 1 };
  }

  // ------------------------------------------------------------------ colisiones
  canStand(x, z, r = 0.32) {
    if (!districtWalkable(x, z, r)) return false;
    for (const b of this.city.rects) {
      if (x > b.minX - r && x < b.maxX + r && z > b.minZ - r && z < b.maxZ + r) return false;
    }
    for (const c of this.city.circles) {
      const dx = x - c.x, dz = z - c.z;
      if (dx * dx + dz * dz < (c.r + r) * (c.r + r)) return false;
    }
    const e = this.entry;
    if (e && e.kind === 'chapter' && this.gateGroup && this.gateKind === 'muelle' && !this.flags.gateOpen) {
      const g = GATE_SPOTS[e.gate];
      if (z > 2.15 - r && z < 4.78 + r && x > g.x - 0.25 - r) return false;
    }
    if (this.gateCollider && !this.flags.gateOpen) {
      const c = this.gateCollider;
      const dx = x - c.x, dz = z - c.z;
      if (dx * dx + dz * dz < (c.r + r) * (c.r + r)) return false;
    }
    return true;
  }

  tryMove(obj, dx, dz) {
    const r = obj.r || 0.32;
    const nx = obj.x + dx, nz = obj.z + dz;
    if (this.canStand(nx, nz, r)) { obj.x = nx; obj.z = nz; return true; }
    if (Math.abs(dx) > 0.001 && this.canStand(nx, obj.z, r)) { obj.x = nx; return true; }
    if (Math.abs(dz) > 0.001 && this.canStand(obj.x, nz, r)) { obj.z = nz; return true; }
    return false;
  }

  findOpenSpot(cx, cz, minR, maxR, r = 0.45, tries = 40) {
    for (let i = 0; i < tries; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = lerp(minR, maxR, Math.random());
      const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad;
      if (this.canStand(x, z, r)) return { x, z };
    }
    // Búsqueda en espiral de respaldo.
    for (let ring = 1; ring < 12; ring++) {
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const x = cx + Math.cos(a) * ring * 0.55, z = cz + Math.sin(a) * ring * 0.55;
        if (this.canStand(x, z, r)) return { x, z };
      }
    }
    return { x: 0.6, z: 2.2 };
  }

  spawnNear(x, z) {
    const offsets = [[1.9, 0.5], [1.6, -0.9], [0.3, 1.9], [-1.3, 1.5], [-1.9, -0.4], [0.2, -1.9], [2.4, 1.3]];
    for (const [ox, oz] of offsets) {
      if (this.canStand(x + ox, z + oz, 0.34)) return { x: x + ox, z: z + oz };
    }
    return this.findOpenSpot(x, z, 1.5, 3.5, 0.36);
  }

  // ------------------------------------------------------------------ capítulos
  clearChapterObjects() {
    if (this.relicGroup) { this.fxLayer.remove(this.relicGroup); this.disposeGroup(this.relicGroup); this.relicGroup = null; }
    this.relicPos = null;
    this.relicVisual = null;
    for (const m of this.marks) { this.fxLayer.remove(m.group); this.disposeGroup(m.group); }
    this.marks = [];
    if (this.gateGroup) { this.fxLayer.remove(this.gateGroup); this.disposeGroup(this.gateGroup); this.gateGroup = null; }
    this.gateParts = []; this.gateKind = null; this.gateCollider = null; this.gateOpenT = 0;
    this.gateSeal = null; this.gateOpening = false;
    for (const e of this.enemies) this.disposeEnemy(e);
    this.enemies = [];
    this.clearPickups();
    for (const pr of this.projectiles) this.removeProjectileObject(pr);
    this.projectiles = [];
    while (this.fxs.length) this.removeFx(this.fxs[this.fxs.length - 1]);
    this.pickups = [];
    this._nearSig = null;
    this.near = null;
    this.waveTotal = 0;
  }

  disposeGroup(group) {
    group.traverse((o) => {
      if (o.geometry && o.geometry !== CIRCLE_RING_GEO && o.geometry !== THIN_RING_GEO && o.geometry !== ARC_GEO) o.geometry.dispose();
      if (o.material && !this.sharedMaterials.has(o.material)) {
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
  }

  disposeEnemy(e) {
    if (e.tele) { this.removeFx(e.tele); e.tele = null; }
    if (e.anim) e.anim.dispose();
    if (e.bar) {
      this.fxLayer.remove(e.bar.sprite);
      e.bar.tex.dispose(); e.bar.sprite.material.dispose(); e.bar = null;
    }
    if (e.shadow) { this.fxLayer.remove(e.shadow); e.shadow.geometry.dispose(); e.shadow.material.dispose(); e.shadow = null; }
  }

  setMember(member, stats, refill = true) {
    this.activeMember = member;
    this.hero.identity=roster.findIndex(m=>m.id===member.id);
    this.hero._applyFrame();
    this.hero.setColor('#ffffff');
    this.memberStats = { hp: stats.hp, atk: stats.atk, speed: stats.speed, cooldown: stats.cooldown };
    if (refill || typeof this.hp !== 'number') this.hp = this.memberStats.hp;
    this.skillCd = 0;
    const color = TAG_INFO[member?.tags?.[0]]?.color || '#ffd27a';
    if (this.selRing) this.selRing.material.color.set(color);
    this._emit('skillState', this.skillInfo());
    this.emitHp();
  }

  setMemberRefill(member, stats) {
    this.player.hurtT = 0;
    this.hero.setColor('#ffffff');
    this.setMember(member, stats, true);
  }

  loadChapter(entry, flags, member, stats) {
    this.clearChapterObjects();
    this.entry = entry;
    this.flags = flags;
    this.playerAlive = true;
    this.graceT = 2.6;
    this.arenaZone = null;
    this.setMember(member, stats);
    const npcDef = NPCS[entry.npc] || NPCS.carmen;
    const name = entry.npcName || npcDef.name;
    const role = entry.npcRole || npcDef.role;
    this.npcInfo = { name, role, sheet: npcDef.sheet, x: npcDef.x, z: npcDef.z, ambient: npcDef.ambient };
    this.npc.setSheet(npcDef.sheet, 'idle');
    this.npc.setFlip(true);
    this.npc.setPosition(npcDef.x, 0.06, npcDef.z);
    this.npcShadow.position.set(npcDef.x, 0.038, npcDef.z);

    // Posición inicial junto al contacto del capítulo.
    const sp = this.spawnNear(npcDef.x, npcDef.z);
    const p = this.player;
    p.x = sp.x; p.z = sp.z; p.fx = 0.7; p.fz = 0.7;
    p.attackT = 0; p.attackCd = 0; p.hitDone = true; p.combo = 0; p.dodgeT = 0; p.dodgeCd = 0; p.hurtT = 0; p.invulnT = 0; p.skillT = 0; p.tagCd = {};
    this.camTarget.set(this.baseTarget.x + (p.x - 0.5) * 0.97, this.baseTarget.y, this.baseTarget.z + (p.z - 4) * 0.07);

    this.city.setTheme(entry.theme);
    this.ambient.mat.opacity = entry.theme === 'night' || entry.theme === 'blackout' ? 0.8 : entry.theme === 'golden' || entry.theme === 'dawn' || entry.theme === 'dusk' ? 0.5 : 0.28;

    if (entry.kind === 'chapter') {
      this.spawnRelic(entry);
      this.spawnGate(entry);
      this.spawnWave(entry);
    } else if (Array.isArray(entry.marks)) {
      entry.marks.forEach((m, i) => this.addMark(m, i));
    }
    this.onFlagsChanged();
    this.updateCamera(0, true);
  }

  spawnRelic(entry) {
    const arena = ARENAS[entry.arena] || ARENAS[1];
    const spot = this.findOpenSpot(arena.x, arena.z, 1.5, 3.2, 0.42);
    this.relicPos = spot;
    const g = new THREE.Group();
    g.position.set(spot.x, 0, spot.z);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffd77a', transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    const ring = new THREE.Mesh(CIRCLE_RING_GEO, ringMat);
    ring.scale.setScalar(0.62);
    ring.position.y = 0.055;
    g.add(ring);
    const ring2 = new THREE.Mesh(THIN_RING_GEO, ringMat);
    ring2.scale.setScalar(0.95);
    ring2.position.y = 0.05;
    g.add(ring2);
    const beamMat = new THREE.MeshBasicMaterial({ color: '#ffd77a', transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.42, 5.0, 12, 1, true), beamMat);
    beam.position.y = 2.5;
    g.add(beam);
    const glowMat = new THREE.SpriteMaterial({ map: this.city.tex.glow, color: '#ffd27a', transparent: true, opacity: 0.68, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = new THREE.Sprite(glowMat);
    glow.position.y = 1.1;
    glow.scale.set(2.4, 2.4, 1);
    g.add(glow);
    const iconMat = new THREE.SpriteMaterial({ map: this.iconTex[entry.relicIcon] || this.iconTex.compass, transparent: true, depthWrite: false, alphaTest: 0.08, toneMapped: false });
    const icon = new THREE.Sprite(iconMat);
    icon.position.y = 1.25;
    icon.scale.set(1.05, 1.05, 1);
    g.add(icon);
    this.fxLayer.add(g);
    this.relicGroup = g;
    this.relicVisual = { ring, ring2, beam, glow, icon };
  }

  addMark(mark, index) {
    const g = new THREE.Group();
    g.position.set(mark.x, 0, mark.z);
    const m = this.city.mats;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.2, 8), m.stoneDark);
    base.position.y = 0.1; base.castShadow = true; base.receiveShadow = true; g.add(base);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.2, 0.22), m.plaster('#d9c9a8'));
    tab.position.y = 0.8; tab.rotation.y = Math.atan2(0.5 - mark.x, 3.8 - mark.z);
    tab.castShadow = true; tab.receiveShadow = true; g.add(tab);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.13, 0.32), m.stoneDark);
    cap.position.y = 1.4; cap.rotation.y = tab.rotation.y; cap.castShadow = true; g.add(cap);
    const faceMat = new THREE.MeshBasicMaterial({ color: '#ffd77a', toneMapped: false });
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), faceMat);
    face.position.set(0, 0.9, 0.12);
    face.rotation.y = tab.rotation.y;
    face.translateZ(0.05);
    g.add(face);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffd77a', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    const ring = new THREE.Mesh(CIRCLE_RING_GEO, ringMat);
    ring.scale.setScalar(0.86); ring.position.y = 0.05; g.add(ring);
    const glowMat = new THREE.SpriteMaterial({ map: this.city.tex.glow, color: '#ffd27a', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = new THREE.Sprite(glowMat);
    glow.position.y = 1.1; glow.scale.set(2.0, 2.0, 1); g.add(glow);
    const beamMat = new THREE.MeshBasicMaterial({ color: '#ffd77a', transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.28, 4.4, 10, 1, true), beamMat);
    beam.position.y = 2.3; g.add(beam);
    this.fxLayer.add(g);
    this.marks.push({ group: g, x: mark.x, z: mark.z, title: mark.title, text: mark.text, index, face, faceMat, ring, ringMat, glow, glowMat, beam, beamMat, baseColor: new THREE.Color('#ffd77a'), doneColor: new THREE.Color('#86e2a0') });
  }

  rotateTowards(obj, x, z) {
    // Orientación auxiliar para grupos que deben mirar al centro de la plaza.
    obj.rotation.y = Math.atan2(0.5 - x, 3.5 - z);
  }

  spawnGate(entry) {
    const spot = GATE_SPOTS[entry.gate];
    if (!spot) return;
    const g = new THREE.Group();
    g.position.set(spot.x, 0, spot.z);
    const m = this.city.mats;
    const kind = spot.kind;
    this.gateKind = kind;
    const parts = [];
    const sealMat = new THREE.MeshStandardMaterial({ color: '#ffd36a', emissive: '#ff9f3c', emissiveIntensity: 1.2, roughness: 0.3, metalness: 0.3 });
    const sealGeo = new THREE.OctahedronGeometry(0.2, 0);
    const seal = new THREE.Mesh(sealGeo, sealMat);
    let sealY = 1.1;
    const addBar = (mesh, baseY) => { mesh.userData.baseY = baseY; parts.push(mesh); g.add(mesh); return mesh; };

    if (kind === 'muelle') {
      g.position.set(spot.x, 0, spot.z);
      for (const sz of [-1.14, 1.14]) addBar(new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.85, 0.2), m.woodDark), 1.85, 0);
      parts.length = 0;
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.85, 0.2), m.woodDark); postL.position.set(0, 0.92, -1.14); postL.castShadow = true; g.add(postL);
      const postR = postL.clone(); postR.position.z = 1.14; g.add(postR);
      for (let i = 0; i < 4; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 2.35), i % 2 ? m.wood : m.woodDark);
        const y = 0.38 + i * 0.38;
        bar.position.set(0, y, 0); bar.castShadow = true;
        bar.userData.baseY = y; parts.push(bar); g.add(bar);
      }
      seal.position.set(0.18, 1.12, 0); sealY = 1.12;
      this.gateCollider = null;
    } else if (kind === 'arcon') {
      g.rotation.y = Math.atan2(0.5 - spot.x, 3.5 - spot.z);
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.74), m.wood); base.position.y = 0.42; base.castShadow = true; g.add(base);
      for (const sx of [-0.38, 0.38]) { const band = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.64, 0.78), m.brass); band.position.set(sx, 0.42, 0); g.add(band); }
      const lid = new THREE.Group(); lid.position.set(0, 0.72, -0.37);
      const lidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 1.2, 12, 1, false, 0, Math.PI), m.woodLight);
      lidMesh.rotation.z = Math.PI / 2; lidMesh.rotation.x = Math.PI / 2; lidMesh.position.set(0, 0, 0.37); lidMesh.castShadow = true; lid.add(lidMesh);
      for (const sx of [-0.38, 0.38]) { const band = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.78), m.brass); band.position.set(sx, 0.25, 0.37); band.rotation.x = 0.2; lid.add(band); }
      g.add(lid); this.gateParts.push({ lid });
      seal.position.set(0, 0.52, 0.5); sealY = 0.52;
      this.gateCollider = { x: spot.x, z: spot.z, r: 0.72 };
    } else if (kind === 'mesa') {
      g.rotation.y = Math.atan2(0.5 - spot.x, 3.5 - spot.z);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.95), m.woodLight); top.position.y = 0.9; top.castShadow = true; g.add(top);
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 1.04), m.plaster('#c85a4d')); cloth.position.y = 0.66; cloth.castShadow = true; g.add(cloth);
      for (const sx of [-0.7, 0.7]) for (const sz of [-0.34, 0.34]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), m.woodDark); leg.position.set(sx, 0.45, sz); g.add(leg); }
      for (let i = 0; i < 3; i++) { const paper = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.46), m.flat('#f2e6c8', 0.9)); paper.position.set(-0.5 + i * 0.5, 0.985, i === 1 ? 0.08 : -0.06); paper.rotation.y = (i - 1) * 0.25; g.add(paper); }
      seal.position.set(0, 1.42, 0); sealY = 1.42;
      const ring = new THREE.Mesh(THIN_RING_GEO, new THREE.MeshBasicMaterial({ color: '#ffd36a', transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide }));
      ring.scale.setScalar(0.44); ring.position.set(0, 0.06, 0); g.add(ring); this.gateParts.push({ halo: ring });
      this.gateCollider = { x: spot.x, z: spot.z, r: 0.8 };
    } else if (kind === 'botiquin') {
      g.rotation.y = Math.atan2(0.5 - spot.x, 3.5 - spot.z);
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.72, 0.8), m.flat('#efe9da', 0.75)); body.position.y = 0.4; body.castShadow = true; g.add(body);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.12, 0.86), m.flat('#f7f2e4', 0.75)); lid.position.y = 0.82; lid.castShadow = true; g.add(lid);
      const crossMat = m.flat('#c8433d', 0.7);
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.1), crossMat); c1.position.set(0, 0.9, 0); g.add(c1);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.3), crossMat); c2.position.set(0, 0.9, 0); g.add(c2);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.04), crossMat); crossV.position.set(0, 0.44, 0.42); const cv2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.04), crossMat); cv2.position.set(0, 0.44, 0.42); g.add(crossV); g.add(cv2);
      seal.position.set(0, 1.32, 0); sealY = 1.32;
      this.gateCollider = { x: spot.x, z: spot.z, r: 0.72 };
    } else if (kind === 'repetidor') {
      g.rotation.y = Math.atan2(0.5 - spot.x, 3.5 - spot.z);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.3, 0.07), m.iron);
        leg.position.set(Math.cos(a) * 0.24, 0.6, Math.sin(a) * 0.24); leg.rotation.z = Math.cos(a) * 0.32; leg.rotation.x = -Math.sin(a) * 0.32; g.add(leg);
      }
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.4, 8), m.iron); mast.position.y = 1.5; mast.castShadow = true; g.add(mast);
      const dish = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), m.flat('#d7dde0', 0.5, { metalness: 0.4, side: THREE.DoubleSide }));
      dish.rotation.x = 1.1; dish.position.set(0, 2.3, 0.12); g.add(dish);
      const beaconMat = new THREE.MeshStandardMaterial({ color: '#ff7b6a', emissive: '#ff3a2a', emissiveIntensity: 1.6, roughness: 0.3 });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), beaconMat); beacon.position.y = 2.82; g.add(beacon);
      this.gateParts.push({ dish, beaconMat, beacon });
      seal.position.set(0.24, 1.3, 0.2); sealY = 1.3;
      this.gateCollider = { x: spot.x, z: spot.z, r: 0.72 };
    } else {
      const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.8), m.wood); boxMesh.position.y = 0.4; boxMesh.castShadow = true; g.add(boxMesh);
      seal.position.set(0, 1.15, 0); sealY = 1.15;
      this.gateCollider = { x: spot.x, z: spot.z, r: 0.7 };
    }
    seal.position.y = sealY;
    seal.castShadow = true;
    g.add(seal);
    const glowMat = new THREE.SpriteMaterial({ map: this.city.tex.glow, color: '#ffd27a', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = new THREE.Sprite(glowMat);
    glow.position.set(seal.position.x, sealY, seal.position.z);
    glow.scale.set(1.5, 1.5, 1);
    g.add(glow);
    this.fxLayer.add(g);
    this.gateGroup = g;
    this.gateSeal = { seal, sealMat, glow, glowMat, baseY: sealY };
    this.gateOpenT = this.flags.gateOpen ? 1 : 0;
    this.gateOpening = false;
    this.applyGateVisual(this.gateOpenT);
  }

  applyGateVisual(k) {
    const parts = this.gateParts || [];
    const kind = this.gateKind;
    if (kind === 'muelle') {
      for (const bar of parts) bar.position.y = bar.userData.baseY - k * 1.15;
    } else if (kind === 'arcon' && parts[0]?.lid) {
      parts[0].lid.rotation.x = -k * 1.15;
    } else if (kind === 'repetidor' && parts[0]) {
      parts[0].dish.rotation.z = k * Math.PI * 2 * 0.5;
      parts[0].beaconMat.color.set(k > 0.5 ? '#8ef0b0' : '#ff7b6a');
      parts[0].beaconMat.emissive.set(k > 0.5 ? '#3be07a' : '#ff3a2a');
    } else if (kind === 'mesa' && parts[0]?.halo) {
      parts[0].halo.scale.setScalar(0.44 + k * 0.36);
      parts[0].halo.material.opacity = 0.65 * (1 - k * 0.45);
    }
    if (this.gateSeal) {
      this.gateSeal.seal.position.y = this.gateSeal.baseY + Math.sin(this.time * 2.2) * 0.06 + k * 0.45;
      this.gateSeal.glow.position.y = this.gateSeal.seal.position.y;
      this.gateSeal.sealMat.color.set(k > 0.5 ? '#8ef0b0' : '#ffd36a');
      this.gateSeal.sealMat.emissive.set(k > 0.5 ? '#2fd47a' : '#ff9f3c');
      this.gateSeal.glowMat.color.set(k > 0.5 ? '#8ef0b0' : '#ffd27a');
    }
  }

  onFlagsChanged() {
    const f = this.flags;
    const entry = this.entry;
    if (!entry) return;
    if (this.relicGroup) this.relicGroup.visible = !f.relic;
    if (this.marks.length) {
      this.marks.forEach((mk) => {
        const done = f.marks?.includes(mk.index);
        mk.beam.visible = !done;
        mk.glowMat.opacity = done ? 0.16 : 0.6;
        mk.glowMat.color.copy(done ? mk.doneColor : mk.baseColor);
        mk.faceMat.color.copy(done ? mk.doneColor : mk.baseColor);
        mk.ringMat.color.copy(done ? mk.doneColor : mk.baseColor);
        mk.ringMat.opacity = done ? 0.45 : 0.8;
        mk.face.material.needsUpdate = true;
      });
    }
    if (this.near && this.near.type === 'npc') this.near.label = this.npcLabel();
  }

  npcLabel() {
    const e = this.entry;
    if (e.kind === 'interlude' && this.flags.dialogueDone && (this.flags.marks?.length || 0) >= (e.marks?.length || 0)) return `Registrar con ${this.npcInfo.name}`;
    return `Hablar con ${this.npcInfo.name}`;
  }

  // ------------------------------------------------------------------ eventos y habilidades
  _emit(type, payload = {}) {
    // El tipo del evento siempre prevalece: algunos payloads (near, skillState) traen su propio campo `type`.
    try { this.onEvent({ ...payload, type }); } catch (err) { console.error(err); }
  }

  emitHp() {
    this._emit('hp', { hp: Math.max(0, Math.round(this.hp ?? 0)), maxHp: this.memberStats?.hp ?? 5 });
  }

  skillInfo() {
    const tag = this.activeMember?.tags?.[0];
    const info = SKILL_BY_TAG[tag] || SKILL_BY_TAG.fuerza;
    return {
      name: info.name, tag, icon: TAG_INFO[tag]?.icon || '✦', cd: info.cd,
      cdLeft: Math.max(0, this.skillCd || 0), desc: TAG_INFO[tag]?.desc || '', type: info.type,
    };
  }

  pressAttack() { this.attackQueued = true; }
  pressDodge() { this.dodgeQueued = true; }
  pressSkill() { this.skillQueued = true; }
  pressInteract() { this.interactQueued = true; }

  pointerAttack(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
    const hit = new THREE.Vector3();
    if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit)) {
      const dx = hit.x - this.player.x, dz = hit.z - this.player.z;
      if (Math.hypot(dx, dz) > 0.25) this.faceDir(dx, dz);
    }
    this.pressAttack();
  }

  faceDir(dx, dz) {
    const l = Math.hypot(dx, dz) || 1;
    this.player.fx = dx / l;
    this.player.fz = dz / l;
  }

  facingSheet() {
    const { fx, fz } = this.player;
    const sx = fx - fz, sy = fx + fz;
    if (Math.abs(sy) >= Math.abs(sx)) return { sheet: sy >= 0 ? 'hero-down' : 'hero-up', flip: false };
    return { sheet: 'hero-side', flip: sx < 0 };
  }

  faceEnemy(e, tx, tz) {
    const sx = (tx - e.x) - (tz - e.z);
    e.anim.setFlip(sx < 0);
  }

  // ------------------------------------------------------------------ efectos visuales
  removeFx(f) {
    const i = this.fxs.indexOf(f);
    if (i >= 0) this.fxs.splice(i, 1);
    if (f.mesh) {
      this.fxLayer.remove(f.mesh);
      if (f.mesh.geometry && f.mesh.geometry !== ARC_GEO && f.mesh.geometry !== RING_FX_GEO && f.mesh.geometry !== TELE_CIRCLE_GEO) f.mesh.geometry.dispose();
      if (f.mat) f.mat.dispose();
    }
    if (f.ownedMat) f.ownedMat.dispose();
  }

  spawnBurst(x, y, z, color = '#ffe08a', size = 0.7, dur = 0.24) {
    const mat = new THREE.SpriteMaterial({ map: this.city.tex.glow, color, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const sp = new THREE.Sprite(mat);
    sp.position.set(x, y, z);
    sp.scale.setScalar(size * 0.5);
    this.fxLayer.add(sp);
    this.fxs.push({ type: 'burst', mesh: sp, mat, ownedMat: mat, t: 0, dur, size });
  }

  spawnRing(x, z, radius, color = '#ffd27a', dur = 0.45, delay = 0) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    const mesh = new THREE.Mesh(RING_FX_GEO, mat);
    mesh.position.set(x, 0.07, z);
    mesh.scale.setScalar(0.2);
    mesh.visible = false;
    this.fxLayer.add(mesh);
    this.fxs.push({ type: 'ring', mesh, mat, ownedMat: mat, t: -delay, dur, r: radius, baseColor: color });
  }

  spawnSlash(x, z, fx, fz, combo = 0) {
    const color = combo === 2 ? '#ffe9a8' : '#fff1c9';
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    const mesh = new THREE.Mesh(ARC_GEO, mat);
    mesh.position.set(x + fx * 0.35, 0.09, z + fz * 0.35);
    mesh.rotation.y = Math.atan2(-fz, fx) + (combo === 1 ? 1 : combo === 2 ? -1 : 0) * 0.25;
    mesh.scale.setScalar(combo === 2 ? 1.95 : 1.65);
    mesh.renderOrder = 3;
    this.fxLayer.add(mesh);
    this.fxs.push({ type: 'slash', mesh, mat, ownedMat: mat, t: 0, dur: 0.17 });
  }

  spawnTelegraph(shape, x, z, r, dur, color, fx = 1, fz = 0) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const mesh = shape === 'circle' ? new THREE.Mesh(TELE_CIRCLE_GEO, mat) : new THREE.Mesh(ARC_GEO, mat);
    if (shape === 'circle') mesh.scale.setScalar(r);
    else { mesh.scale.setScalar(r); mesh.rotation.y = Math.atan2(-fz, fx); }
    mesh.position.set(x, 0.065, z);
    mesh.renderOrder = 2;
    this.fxLayer.add(mesh);
    const f = { type: 'tele', mesh, mat, ownedMat: mat, t: 0, dur, r, color, shape };
    this.fxs.push(f);
    return f;
  }

  updateFxs(dt) {
    for (let i = this.fxs.length - 1; i >= 0; i--) {
      const f = this.fxs[i];
      f.t += dt;
      if (f.t < 0) { continue; }
      const k = Math.min(1, f.t / f.dur);
      if (f.type === 'burst') {
        f.mesh.scale.setScalar(f.size * (0.5 + k * 1.7));
        f.mat.opacity = 0.95 * (1 - k) * (1 - k);
      } else if (f.type === 'ring') {
        f.mesh.visible = true;
        f.mesh.scale.setScalar(0.25 + k * f.r);
        f.mat.opacity = 0.85 * (1 - k);
      } else if (f.type === 'slash') {
        f.mesh.scale.setScalar((f.mesh.scale.x || 1.7) * (1 + dt * 1.4));
        f.mat.opacity = 0.85 * (1 - k);
      } else if (f.type === 'tele') {
        f.mat.opacity = 0.22 + 0.16 * Math.sin(f.t * 20) + 0.12 * k;
        if (f.shape === 'circle') f.mesh.scale.setScalar(f.r * (0.92 + 0.08 * k));
      }
      if (f.t >= f.dur) this.removeFx(f);
    }
  }

  // ------------------------------------------------------------------ botín y barras
  makeEnemyBar(e) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 22;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
    const sp = new THREE.Sprite(mat);
    const sc = e.kind === 'boss' ? 1.7 : 0.95;
    sp.scale.set(sc, sc * 0.18, 1);
    sp.visible = false;
    this.fxLayer.add(sp);
    e.bar = { sprite: sp, tex, canvas: c, ctx: c.getContext('2d'), scale: sc };
    this.drawEnemyBar(e);
  }

  drawEnemyBar(e) {
    if (!e.bar) return;
    const g = e.bar.ctx;
    g.clearRect(0, 0, 128, 22);
    g.fillStyle = 'rgba(20,14,10,0.82)';
    g.beginPath(); g.roundRect(2, 4, 124, 14, 7); g.fill();
    const ratio = Math.max(0, Math.min(1, e.hp / e.maxHp));
    const grad = g.createLinearGradient(0, 0, 128, 0);
    if (e.kind === 'boss') { grad.addColorStop(0, '#ff5e4a'); grad.addColorStop(1, '#ffb04a'); }
    else if (e.kind === 'watcher') { grad.addColorStop(0, '#c79bf2'); grad.addColorStop(1, '#f2b3e0'); }
    else { grad.addColorStop(0, '#e4745a'); grad.addColorStop(1, '#ffc06a'); }
    g.fillStyle = grad;
    if (ratio > 0) { g.beginPath(); g.roundRect(5, 7, 118 * ratio, 8, 4); g.fill(); }
    e.bar.tex.needsUpdate = true;
    e.bar.sprite.visible = e.state !== 'dead' && (e.kind === 'boss' || e.hp < e.maxHp);
  }

  spawnLoot(x, z, base) {
    const total = Math.max(1, base);
    const parts = total >= 8 ? 4 : total >= 4 ? 2 : 1;
    for (let i = 0; i < parts; i++) {
      const a = (i / parts) * Math.PI * 2 + rr(0, 1.2);
      const rad = i === 0 ? 0 : rr(0.55, 1.15);
      let px = x + Math.cos(a) * rad, pz = z + Math.sin(a) * rad;
      if (!this.canStand(px, pz, 0.2)) { px = x; pz = z; }
      const mat = new THREE.SpriteMaterial({ map: this.iconTex.suncoin, transparent: true, depthWrite: false, alphaTest: 0.08, toneMapped: false });
      const sp = new THREE.Sprite(mat);
      sp.position.set(px, 0.95, pz);
      sp.scale.set(0.42, 0.42, 1);
      this.fxLayer.add(sp);
      const glowMat = new THREE.SpriteMaterial({ map: this.city.tex.glow, color: '#ffd37a', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
      const glow = new THREE.Sprite(glowMat);
      glow.position.set(px, 0.9, pz);
      glow.scale.set(1.1, 1.1, 1);
      this.fxLayer.add(glow);
      const amount = Math.floor(total / parts) + (i < total % parts ? 1 : 0);
      this.pickups.push({ x: px, z: pz, base: amount, sp, glow, mat, glowMat, t: rr(0, 6), age: 0 });
    }
  }

  clearPickups() {
    for (const p of this.pickups) {
      this.fxLayer.remove(p.sp); this.fxLayer.remove(p.glow);
      p.mat.dispose(); p.glowMat.dispose();
    }
    this.pickups = [];
  }

  updatePickups(dt) {
    const p = this.player;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const k = this.pickups[i];
      k.age += dt; k.t += dt;
      const d = dist(k.x, k.z, p.x, p.z);
      if (this.playerAlive && d < 2.6 && k.age > 0.22) {
        const pull = Math.min(1, dt * (3.2 + (2.6 - d) * 3.4));
        k.x += (p.x - k.x) * pull; k.z += (p.z - k.z) * pull;
      }
      if (this.playerAlive && d < 0.62 && k.age > 0.2) {
        this._emit('loot', { base: k.base });
        this.spawnBurst(p.x, 1.1, p.z, '#ffd76a', 0.5, 0.22);
        this.fxLayer.remove(k.sp); this.fxLayer.remove(k.glow);
        k.mat.dispose(); k.glowMat.dispose();
        this.pickups.splice(i, 1);
        continue;
      }
      const pop = Math.min(1, k.age / 0.22);
      const s = 0.42 * (0.4 + 0.6 * pop);
      k.sp.scale.set(s, s, 1);
      k.sp.position.set(k.x, 0.92 + Math.sin(k.t * 3.2) * 0.1, k.z);
      k.glow.position.set(k.x, 0.88 + Math.sin(k.t * 3.2) * 0.08, k.z);
      k.glowMat.opacity = 0.42 + Math.sin(k.t * 5) * 0.12;
    }
  }

  // ------------------------------------------------------------------ enemigos
  emitEnemies() {
    this._emit('enemies', { alive: this.enemies.filter((e) => e.state !== 'dead').length, total: this.waveTotal || 0 });
  }

  spawnEnemy(kind, x, z) {
    const def = ENEMY_DEFS[kind];
    const ch = this.entry?.chapter || 1;
    const actor = new PixelActor(this.scene, this.manifest, def.sheet, { size: def.size, centerY: def.centerY });
    actor.play(actor.entry.anims.move && kind !== 'boss' ? 'move' : 'idle');
    const shadow = makeBlobShadow(this.city.tex, kind === 'boss' ? 2.5 : 1.15, kind === 'boss' ? 1.6 : 0.76, 0.6);
    shadow.position.set(x, 0.036, z);
    this.fxLayer.add(shadow);
    const bonus = kind === 'boss' ? Math.floor(ch / 5) : Math.floor((ch - 1) / 4);
    const e = {
      kind, def, x, z, r: def.r, baseHp: def.baseHp + bonus, hp: def.baseHp + bonus, maxHp: def.baseHp + bonus,
      state: 'chase', t: 0, anim: actor, shadow, tele: null, bar: null, cool: rr(0.5, 1.4), hitDone: true,
      attackType: null, aimAng: 0, aimX: 0, aimZ: 0, strikeT: 0, staggerT: 0, deadT: 0, vulnT: 0, enraged: false,
      kx: 0, kz: 0, hasIdle: !!actor.entry.anims.idle, spawnT: 0.35, homeX: x, homeZ: z,
    };
    actor.setFlip(Math.random() > 0.5);
    actor.setPosition(x, 0.058, z);
    this.makeEnemyBar(e);
    this.enemies.push(e);
    this.spawnBurst(x, 1.2, z, '#c99be8', 1.0, 0.35);
    this.spawnRing(x, z, 1.1, '#c79bf2', 0.4);
    return e;
  }

  spawnWave(entry) {
    const ch = entry.chapter || 1;
    const lists = {
      1: ['rumor', 'rumor'],
      2: ['rumor', 'rumor', 'rumor'],
      3: ['rumor', 'rumor', 'watcher'],
      4: ['rumor', 'rumor', 'rumor', 'watcher'],
      5: ['rumor', 'rumor', 'watcher', 'boss'],
      6: ['rumor', 'rumor', 'rumor', 'watcher', 'watcher'],
      7: ['rumor', 'watcher', 'watcher', 'boss'],
      8: ['rumor', 'rumor', 'rumor', 'rumor', 'watcher', 'watcher'],
      9: ['rumor', 'rumor', 'rumor', 'watcher', 'watcher'],
      10: ['rumor', 'rumor', 'watcher', 'watcher', 'boss'],
      11: ['rumor', 'rumor', 'rumor', 'watcher', 'watcher', 'boss'],
    };
    const kinds = lists[ch] || ['rumor', 'rumor', 'watcher'];
    this.waveTotal = kinds.length;
    const center = ARENAS[entry.arena] || ARENAS[0];
    this.arenaZone = { x: center.x, z: center.z, r: center.radius || 3.2 };
    const placed = [];
    for (const kind of kinds) {
      let spot = null;
      for (let tries = 0; tries < 60; tries++) {
        const cand = this.findOpenSpot(center.x, center.z, kind === 'boss' ? 1.6 : 2.2, 4.7, kind === 'boss' ? 0.95 : 0.5, 1);
        if (dist(cand.x, cand.z, this.player.x, this.player.z) < 2.4) continue;
        if (this.npcInfo && dist(cand.x, cand.z, this.npcInfo.x, this.npcInfo.z) < 1.6) continue;
        if (this.relicPos && dist(cand.x, cand.z, this.relicPos.x, this.relicPos.z) < 1.1) continue;
        if (placed.some((q) => dist(q.x, q.z, cand.x, cand.z) < (kind === 'boss' ? 1.9 : 1.1))) continue;
        spot = cand; break;
      }
      if (!spot) spot = this.findOpenSpot(center.x, center.z, 2.8, 5.5, 0.6, 50);
      placed.push(spot);
      this.spawnEnemy(kind, spot.x, spot.z);
    }
    this.emitEnemies();
  }

  setEnemyState(e, state, t = 0) {
    if (e.tele) { this.removeFx(e.tele); e.tele = null; }
    e.state = state; e.t = t;
    if (state === 'calm') {
      e.anim.play('idle');
      if (!e.hasIdle) e.anim.play('hurt', { restart: true });
      e.anim.setColor('#a9e6b0');
    } else {
      e.anim.setColor('#ffffff');
    }
    if (state === 'stun') {
      if (e.hasIdle) e.anim.play('idle', { restart: true });
      else e.anim.play('hurt', { restart: true });
      e.anim.setColor('#bcd8ff');
    }
    if (state === 'chase') {
      e.anim.play(e.hasIdle ? 'idle' : 'move', { restart: true });
    }
  }

  startEnemyAttack(e) {
    const p = this.player;
    if (!p || !this.playerAlive || e.spawnT > 0) return;
    const d = dist(e.x, e.z, p.x, p.z);
    e.hitDone = false;
    e.staggerT = 0;
    if (e.kind === 'rumor') {
      this.faceEnemy(e, p.x, p.z);
      this.setEnemyState(e, 'windup', e.def.windup);
      e.strikeT = 0.13;
      e.anim.play('attack', { restart: true });
    } else if (e.kind === 'watcher') {
      this.faceEnemy(e, p.x, p.z);
      this.setEnemyState(e, 'windup', e.def.windup);
      e.strikeT = 0.12;
      e.aimX = p.x; e.aimZ = p.z;
      e.anim.play('windup', { restart: true });
    } else {
      e.attackType = d < 2.7 ? 'slam' : 'sweep';
      e.strikeT = 0.28;
      this.setEnemyState(e, 'windup', e.def.windup);
      if (e.attackType === 'slam') {
        e.tele = this.spawnTelegraph('circle', e.x, e.z, 2.5, e.def.windup, '#ff5c47');
        e.anim.play('slam', { restart: true });
        this._emit('bossQuote', { text: 'El Censor alza su sello…' });
      } else {
        e.aimAng = Math.atan2(p.z - e.z, p.x - e.x);
        this.faceEnemy(e, p.x, p.z);
        e.tele = this.spawnTelegraph('arc', e.x, e.z, 3.35, e.def.windup, '#ff8a4a', Math.cos(e.aimAng), Math.sin(e.aimAng));
        e.anim.play('sweep', { restart: true });
        this._emit('bossQuote', { text: 'Barrido del Censor: sal del arco.' });
      }
    }
  }

  performEnemyStrike(e) {
    const p = this.player;
    const d = dist(e.x, e.z, p.x, p.z);
    if (e.tele) { this.removeFx(e.tele); e.tele = null; }
    if (e.kind === 'rumor') {
      if (d < e.def.range + 0.32) this.damagePlayer(e.def.dmg, e.x, e.z);
    } else if (e.kind === 'watcher') {
      e.anim.play('attack', { restart: true });
      const ang = Math.atan2(e.aimZ - e.z, e.aimX - e.x);
      this.spawnProjectile(e.x + Math.cos(ang) * 0.4, e.z + Math.sin(ang) * 0.4, Math.cos(ang), Math.sin(ang), e.def.dmg);
    } else if (e.attackType === 'slam') {
      if (d < 2.7) this.damagePlayer(e.def.dmg, e.x, e.z);
      if (this.playerAlive && dist(e.x, e.z, p.x, p.z) < 7) this.addShake(0.65);
      this.spawnRing(e.x, e.z, 2.6, '#ff7a5e', 0.45);
      this.spawnBurst(e.x, 0.6, e.z, '#ff8a6a', 2.2, 0.35);
    } else if (e.attackType === 'sweep') {
      let diff = Math.atan2(p.z - e.z, p.x - e.x) - e.aimAng;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (d < 3.45 && d > 1.0 && Math.abs(diff) < 1.02) this.damagePlayer(e.def.dmg, e.x, e.z);
      if (dist(e.x, e.z, p.x, p.z) < 8) this.addShake(0.45);
      this.spawnSlash(e.x, e.z, Math.cos(e.aimAng), Math.sin(e.aimAng), 2);
    }
  }

  updateEnemies(dt) {
    const p = this.player;
    for (const e of this.enemies) {
      e.anim.update(dt);
      if (e.state === 'dead') {
        e.deadT -= dt;
        e.anim.setOpacity(Math.max(0, e.deadT / 0.5));
        if (e.bar) e.bar.sprite.visible = false;
        continue;
      }
      if (e.spawnT > 0) e.spawnT -= dt;
      if (e.vulnT > 0) e.vulnT -= dt;
      // Retroceso.
      if (Math.abs(e.kx) + Math.abs(e.kz) > 0.05) {
        this.tryMove(e, e.kx * dt, e.kz * dt);
        const damp = Math.pow(0.004, dt);
        e.kx *= damp; e.kz *= damp;
      }
      if (e.staggerT > 0) {
        e.staggerT -= dt;
        if (e.staggerT <= 0 && e.state === 'chase') e.anim.play(e.hasIdle ? 'idle' : 'move', { restart: true });
      } else if (e.state === 'stun' || e.state === 'calm') {
        e.t -= dt;
        if (e.t <= 0) {
          this.setEnemyState(e, 'chase');
          e.cool = 0.35;
        }
      } else if (e.state === 'phase') {
        e.t -= dt;
        if (e.t <= 0) {
          e.enraged = true;
          this.waveTotal = (this.waveTotal || 0) + 2;
          const ang = Math.random() * Math.PI * 2;
          for (let i = 0; i < 2; i++) {
            const sp = this.findOpenSpot(e.x + Math.cos(ang + i * Math.PI) * 1.7, e.z + Math.sin(ang + i * Math.PI) * 1.7, 0.3, 1.2, 0.5, 1);
            const minion = this.spawnEnemy('rumor', sp.x, sp.z);
            minion.cool = 0.9;
          }
          this.setEnemyState(e, 'chase');
          e.cool = 0.55;
          this._emit('bossQuote', { text: 'El Censor se parte en ecos. ¡Esquiva en círculo!' });
          this.emitEnemies();
        }
      } else if (e.state === 'windup') {
        e.t -= dt;
        if (!e.hitDone && e.t <= e.strikeT) { e.hitDone = true; this.performEnemyStrike(e); }
        if (e.state === 'windup' && e.t <= 0) {
          this.setEnemyState(e, 'recover', e.kind === 'boss' ? 0.52 : 0.3);
          e.cool = e.def.cd * rr(0.8, 1.25);
          if (e.kind === 'boss') e.anim.play('idle', { restart: true });
        }
      } else if (e.state === 'recover') {
        e.t -= dt;
        if (e.t <= 0) { this.setEnemyState(e, 'chase'); }
      } else if (e.state === 'chase') {
        if (!this.playerAlive) {
          if (e.hasIdle) e.anim.play('idle');
          continue;
        }
        if (e.cool > 0) e.cool -= dt;
        const d = Math.hypot(p.x - e.x, p.z - e.z);
        // Zona de calma: los ecos no atacan durante el arranque ni persiguen fuera de su plaza.
        if (this.graceT > 0) { if (e.hasIdle) e.anim.play('idle'); continue; }
        const zone = this.arenaZone;
        const pd = zone ? Math.hypot(p.x - zone.x, p.z - zone.z) : 0;
        if (zone && pd > zone.r + 2.4 && d > 2.8) {
          const hd = Math.hypot(e.homeX - e.x, e.homeZ - e.z);
          if (hd > 0.3) this.moveEnemyToward(e, e.homeX, e.homeZ, e.def.speed * 0.8, dt);
          else if (e.hasIdle) e.anim.play('idle');
          e.cool = Math.max(e.cool, 0.4);
          continue;
        }
        if (e.kind === 'rumor') {
          if (d > 1.12) this.moveEnemyToward(e, p.x, p.z, e.def.speed, dt);
          else { e.anim.play(e.hasIdle ? 'idle' : 'move'); if (e.cool <= 0) this.startEnemyAttack(e); }
          if (e.state === 'chase' && d <= 1.5 && e.cool <= 0) this.startEnemyAttack(e);
        } else if (e.kind === 'watcher') {
          let moved = false;
          if (d < 3.3) { this.moveEnemyToward(e, e.x * 2 - p.x, e.z * 2 - p.z, e.def.speed * 0.95, dt); moved = true; }
          else if (d > 6.4) { this.moveEnemyToward(e, p.x, p.z, e.def.speed, dt); moved = true; }
          else { this.faceEnemy(e, p.x, p.z); }
          if (moved) this.faceEnemy(e, p.x, p.z);
          if (e.cool <= 0 && d < 7.8 && d > 1.1) this.startEnemyAttack(e);
        } else {
          if (d > 2.2) this.moveEnemyToward(e, p.x, p.z, e.def.speed * (e.enraged ? 1.22 : 1), dt);
          if (e.cool <= 0 && d < 4.3) this.startEnemyAttack(e);
          else if (e.hp <= e.maxHp * 0.55 && !e.enraged) {
            this.setEnemyState(e, 'phase', 1.0);
            e.anim.play('phase', { restart: true });
            this._emit('bossQuote', { text: 'El Censor entra en fase: su sello se agrieta.' });
          }
        }
      }
      // Sincronizar sprite, sombra y barra.
      e.anim.setPosition(e.x, 0.058, e.z);
      e.shadow.position.set(e.x, 0.036, e.z);
      if (e.bar) {
        const bh = e.def.centerY + e.def.size * 0.93 + 0.22;
        e.bar.sprite.position.set(e.x, bh, e.z);
      }
    }
    // Limpiar muertos.
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.state === 'dead' && e.deadT <= 0) {
        if (e.bar) { this.fxLayer.remove(e.bar.sprite); e.bar.tex.dispose(); e.bar.sprite.material.dispose(); e.bar = null; }
        this.fxLayer.remove(e.shadow); e.shadow.geometry.dispose(); e.shadow.material.dispose();
        e.anim.dispose();
        this.enemies.splice(i, 1);
      }
    }
  }

  moveEnemyToward(e, tx, tz, speed, dt) {
    const dx = tx - e.x, dz = tz - e.z;
    const l = Math.hypot(dx, dz) || 1;
    // Separación suave entre criaturas.
    let sx = 0, sz = 0;
    for (const o of this.enemies) {
      if (o === e || o.state === 'dead') continue;
      const ox = e.x - o.x, oz = e.z - o.z;
      const od = Math.hypot(ox, oz);
      const min = e.r + o.r + 0.25;
      if (od > 0.001 && od < min) { sx += (ox / od) * (min - od) * 4; sz += (oz / od) * (min - od) * 4; }
    }
    const vx = (dx / l) * speed + sx, vz = (dz / l) * speed + sz;
    this.tryMove(e, vx * dt, vz * dt);
    this.faceEnemy(e, tx, tz);
    e.anim.play(e.hasIdle ? 'idle' : 'move');
  }

  damageEnemy(e, dmg, dirx = 0, dirz = 0, kb = 0) {
    if (e.state === 'dead') return;
    e.hp -= dmg;
    if (e.state === 'calm') { this.setEnemyState(e, 'chase'); e.cool = 0.85; }
    if (e.kind !== 'boss' && kb > 0) { e.kx += dirx * kb; e.kz += dirz * kb; }
    this.spawnBurst(e.x, e.def.centerY + e.def.size * 0.45, e.z, '#ffe08a', 0.72, 0.2);
    if (e.hp <= 0) {
      e.hp = 0;
      this.killEnemy(e);
      return;
    }
    if (e.vulnT <= 0 && e.kind !== 'boss' && e.state !== 'windup' && e.state !== 'phase') {
      e.staggerT = 0.15;
      e.anim.play('hurt', { restart: true });
    }
    if (e.kind === 'boss' && !e.enraged && e.hp <= e.maxHp * 0.55 && e.state !== 'phase') {
      this.setEnemyState(e, 'phase', 1.0);
      e.anim.play('phase', { restart: true });
      this._emit('bossQuote', { text: 'El Censor entra en fase: su sello se agrieta.' });
    }
    this.drawEnemyBar(e);
  }

  killEnemy(e) {
    if (e.tele) { this.removeFx(e.tele); e.tele = null; }
    e.state = 'dead'; e.deadT = 0.5; e.kx = 0; e.kz = 0;
    e.anim.play('die', { restart: true });
    e.anim.setColor('#b08a7e');
    if (e.bar) { e.bar.sprite.visible = false; e.bar.tex.needsUpdate = true; }
    this.spawnLoot(e.x, e.z, e.def.loot);
    this.spawnBurst(e.x, 1.2, e.z, e.kind === 'boss' ? '#ffd37a' : '#d6b5ff', e.kind === 'boss' ? 3.0 : 1.3, 0.4);
    this.spawnRing(e.x, e.z, e.kind === 'boss' ? 3.2 : 1.2, e.kind === 'boss' ? '#ffd37a' : '#c79bf2', 0.5);
    this.addShake(e.kind === 'boss' ? 0.75 : 0.28);
    this.emitEnemies();
  }

  // ------------------------------------------------------------------ proyectiles
  spawnProjectile(x, z, dx, dz, dmg) {
    const mat = new THREE.SpriteMaterial({ map: this.city.tex.glow, color: '#ff8f6a', transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const sp = new THREE.Sprite(mat);
    sp.position.set(x, 1.05, z);
    sp.scale.set(0.75, 0.75, 1);
    this.fxLayer.add(sp);
    this.projectiles.push({ x, z, vx: dx * 5.1, vz: dz * 5.1, dmg, life: 2.7, sp, mat, spin: Math.random() * 5 });
  }

  removeProjectileObject(pr) {
    this.fxLayer.remove(pr.sp);
    pr.mat.dispose();
  }

  updateProjectiles(dt) {
    const p = this.player;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt; pr.z += pr.vz * dt;
      let dead = pr.life <= 0 || !this.canStand(pr.x, pr.z, 0.12);
      if (!dead && this.playerAlive && dist(pr.x, pr.z, p.x, p.z) < 0.55) {
        dead = true;
        this.damagePlayer(pr.dmg, pr.x - pr.vx * 0.2, pr.z - pr.vz * 0.2);
      }
      pr.sp.position.set(pr.x, 1.02 + Math.sin(pr.life * 16 + pr.spin) * 0.06, pr.z);
      const s = 0.72 + Math.sin(pr.life * 22) * 0.08;
      pr.sp.scale.set(s, s, 1);
      if (dead) {
        this.spawnBurst(pr.x, 1.0, pr.z, '#ff9a7a', 0.55, 0.2);
        this.removeProjectileObject(pr);
        this.projectiles.splice(i, 1);
      }
    }
  }

  // ------------------------------------------------------------------ jugador
  beginAttack() {
    const p = this.player;
    const sheet = this.facingSheet();
    this.hero.setSheet(sheet.sheet, p.moving ? 'walk' : 'idle');
    this.hero.setFlip(sheet.flip);
    if (p.comboResetT > 0 && p.combo < 2) p.combo += 1; else p.combo = 0;
    const names = ['attack1', 'attack2', 'attack3'];
    const name = names[p.combo];
    const anim = this.hero.entry.anims[name];
    const dur = anim.frames / anim.fps;
    this.hero.play(name, { restart: true });
    p.attackAnim = name;
    p.attackDur = dur;
    p.attackT = dur;
    p.hitAt = Math.max(0.05, dur - 0.09);
    p.hitDone = false;
    p.attackDir = { fx: p.fx, fz: p.fz };
    p.attackCd = 0.12 * (this.memberStats.cooldown || 1);
    p.comboResetT = dur + 0.42;
    p.moving = false;
    this.spawnSlash(p.x, p.z, p.fx, p.fz, p.combo);
  }

  resolvePlayerHit() {
    const p = this.player;
    const { fx, fz } = p.attackDir;
    const reach = 1.62 + (p.combo === 2 ? 0.22 : 0);
    let hits = 0;
    for (const e of this.enemies) {
      if (e.state === 'dead') continue;
      const dx = e.x - p.x, dz = e.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d - e.r > reach) continue;
      const dot = (dx * fx + dz * fz) / (d || 1);
      if (dot < (p.combo === 2 ? -0.05 : 0.1)) continue;
      let dmg = this.memberStats.atk * (p.combo === 2 ? 1.55 : p.combo === 1 ? 1.14 : 1);
      if (e.vulnT > 0) dmg *= 1.35;
      this.damageEnemy(e, dmg, dx / (d || 1), dz / (d || 1), 1.8 + p.combo * 1.15);
      hits++;
    }
    if (hits) this.addShake(0.16 + p.combo * 0.09);
  }

  tryUseSkill() {
    const p = this.player;
    if (!this.playerAlive) return;
    const tag = this.activeMember?.tags?.[0];
    const info = SKILL_BY_TAG[tag];
    if (!info) return;
    if (this.skillCd > 0) {
      this._emit('notice', { text: `${info.name} se recarga: ${Math.ceil(this.skillCd)} s` });
      return;
    }
    this.skillCd = info.cd;
    const color = TAG_INFO[tag]?.color || '#ffd27a';
    const cx = p.x, cz = p.z;
    const hits = [];
    if (info.type === 'heal') {
      this.hp = Math.min(this.memberStats.hp, this.hp + info.heal);
      this.emitHp();
      this.spawnRing(cx, cz, 1.7, '#8ef0b0', 0.55);
      this.spawnBurst(cx, 1.3, cz, '#9cf0b8', 1.2, 0.4);
    } else if (info.type === 'aoe' || info.type === 'chain' || info.type === 'root' || info.type === 'calm') {
      for (const e of this.enemies) {
        if (e.state === 'dead') continue;
        const dx = e.x - cx, dz = e.z - cz, d = Math.hypot(dx, dz);
        if (d - e.r > info.radius) continue;
        hits.push(e);
        if (info.type === 'aoe') {
          this.damageEnemy(e, info.damage * this.memberStats.atk, dx / (d || 1), dz / (d || 1), info.knockback);
        } else if (info.type === 'chain') {
          this.damageEnemy(e, info.damage * this.memberStats.atk, 0, 0, 0);
          if (e.state !== 'dead') this.setEnemyState(e, 'stun', info.stun * (e.kind === 'boss' ? 0.45 : 1));
          this.spawnBurst(e.x, 1.2, e.z, color, 0.9, 0.28);
        } else if (info.type === 'root') {
          if (e.state !== 'dead') { this.setEnemyState(e, 'stun', info.stun * (e.kind === 'boss' ? 0.45 : 1)); e.vulnT = info.vuln; }
          this.spawnBurst(e.x, 1.2, e.z, color, 0.9, 0.3);
        } else {
          if (e.state !== 'dead') this.setEnemyState(e, 'calm', info.calm * (e.kind === 'boss' ? 0.55 : 1));
          this.spawnBurst(e.x, 1.3, e.z, color, 0.85, 0.32);
        }
      }
      this.spawnRing(cx, cz, info.radius, color, 0.55);
      this.spawnBurst(cx, 1.3, cz, color, 1.6, 0.36);
      if (info.type === 'aoe') this.addShake(0.55);
    }
    this._emit('skillUsed', { info, tag, hits: hits.length });
    this._emit('skillState', this.skillInfo());
  }

  damagePlayer(amount, sx, sz) {
    const p = this.player;
    if (!this.playerAlive || p.invulnT > 0 || p.dodgeT > 0) return false;
    this.hp -= amount;
    p.invulnT = 0.95;
    p.hurtT = 0.3;
    const dx = p.x - sx, dz = p.z - sz;
    const l = Math.hypot(dx, dz) || 1;
    this.tryMove(p, (dx / l) * 0.6, (dz / l) * 0.6);
    if (this.hp <= 0) {
      this.hp = 0;
      this.playerAlive = false;
      p.attackT = 0;
      this.hero.play('hurt', { restart: true });
      this.hero.setColor('#ff8f82');
      this.emitHp();
      this.addShake(0.8);
      this.spawnRing(p.x, p.z, 1.6, '#ff8f82', 0.5);
      this._emit('defeat', {});
      return true;
    }
    if (p.attackT <= 0) {
      const sheet = this.facingSheet();
      this.hero.setSheet(sheet.sheet, 'idle');
      this.hero.setFlip(sheet.flip);
      this.hero.play('hurt', { restart: true });
    }
    this.hero.setColor('#ff8f82');
    this.emitHp();
    this.addShake(0.4);
    this.spawnBurst(p.x, 1.2, p.z, '#ff7c6c', 0.9, 0.24);
    return true;
  }

  startDodge(ix, iy) {
    const p = this.player;
    if (p.dodgeCd > 0 || p.dodgeT > 0) return;
    let dx = (ix - iy) * Math.SQRT1_2, dz = -(ix + iy) * Math.SQRT1_2;
    if (Math.hypot(ix, iy) < 0.15) { dx = p.fx; dz = p.fz; }
    this.faceDir(dx, dz);
    p.dodgeDx = dx; p.dodgeDz = dz; p.dodgeT = 0.3; p.dodgeCd = 0.85;
    p.attackT = 0;
    const sheet = this.facingSheet();
    this.hero.setSheet(sheet.sheet, 'idle');
    this.hero.setFlip(sheet.flip);
    this.hero.play('dodge', { restart: true });
  }

  updatePlayer(dt, intent) {
    const p = this.player;
    this.hero.update(dt);
    if (p.attackCd > 0) p.attackCd -= dt;
    if (p.dodgeCd > 0) p.dodgeCd -= dt;
    if (p.invulnT > 0) p.invulnT -= dt;
    if (p.comboResetT > 0) { p.comboResetT -= dt; if (p.comboResetT <= 0) p.combo = 0; }
    if (p.hurtT > 0) {
      p.hurtT -= dt;
      if (p.hurtT <= 0 && this.playerAlive) this.hero.setColor('#ffffff');
    }
    if (this.skillCd > 0) {
      this.skillCd = Math.max(0, this.skillCd - dt);
      this._emit('skillState', this.skillInfo());
    }
    const ix = intent?.x || 0, iy = intent?.y || 0;
    const mag = Math.hypot(ix, iy);
    if (!this.playerAlive) {
      this.hero.setPosition(p.x, 0.06, p.z);
      this.heroShadow.position.set(p.x, 0.04, p.z);
      this.selRing.position.set(p.x, 0.05, p.z);
      this.attackQueued = this.dodgeQueued = this.skillQueued = this.interactQueued = false;
      return;
    }
    if (this.dodgeQueued) {
      this.dodgeQueued = false;
      if (p.attackT <= 0 || p.attackT < p.attackDur * 0.55) this.startDodge(ix, iy);
    }
    if (p.dodgeT > 0) {
      p.dodgeT -= dt;
      this.tryMove(p, p.dodgeDx * 10.5 * dt, p.dodgeDz * 10.5 * dt);
      this.hero.play('dodge');
      this.hero.setOpacity(0.72 + Math.sin(this.time * 40) * 0.2);
      this.skillQueued = false;
      if (p.dodgeT <= 0) {
        this.hero.setOpacity(1);
        p.invulnT = Math.max(p.invulnT, 0.14);
        const sheet = this.facingSheet();
        this.hero.setSheet(sheet.sheet, 'idle');
        this.hero.setFlip(sheet.flip);
      }
      this.hero.setPosition(p.x, 0.06, p.z);
      this.heroShadow.position.set(p.x, 0.04, p.z);
      this.selRing.position.set(p.x, 0.05, p.z);
      return;
    }
    if (p.attackT > 0) {
      p.attackT -= dt;
      if (!p.hitDone && p.attackT <= p.hitAt) { p.hitDone = true; this.resolvePlayerHit(); }
      if (p.attackT <= 0) {
        p.attackT = 0;
        const sheet = this.facingSheet();
        this.hero.setSheet(sheet.sheet, 'idle');
        this.hero.setFlip(sheet.flip);
      }
      if (this.skillQueued) { this.skillQueued = false; this.tryUseSkill(); }
      this.hero.setPosition(p.x, 0.06, p.z);
      this.heroShadow.position.set(p.x, 0.04, p.z);
      this.selRing.position.set(p.x, 0.05, p.z);
      return;
    }
    if (mag > 0.1) {
      const nx = ix / Math.max(1, mag), ny = iy / Math.max(1, mag);
      const dx = (nx - ny) * Math.SQRT1_2, dz = -(nx + ny) * Math.SQRT1_2;
      this.faceDir(dx, dz);
      this.tryMove(p, dx * this.memberStats.speed * dt, dz * this.memberStats.speed * dt);
      p.moving = true;
      const sheet = this.facingSheet();
      this.hero.setSheet(sheet.sheet, 'walk');
      this.hero.setFlip(sheet.flip);
      this.hero.play('walk');
    } else {
      p.moving = false;
      const sheet = this.facingSheet();
      this.hero.setSheet(sheet.sheet, 'idle');
      this.hero.setFlip(sheet.flip);
      this.hero.play('idle');
    }
    if (this.attackQueued) {
      this.attackQueued = false;
      if (p.attackCd <= 0) this.beginAttack();
    }
    if (this.skillQueued) { this.skillQueued = false; this.tryUseSkill(); }
    if (this.interactQueued) { this.interactQueued = false; this.interactingUntil=this.time+.38; this.handleInteract(); }
    this.hero.setPosition(p.x, 0.06, p.z);
    this.heroShadow.position.set(p.x, 0.04, p.z);
    this.selRing.position.set(p.x, 0.05, p.z);
    this.selRing.rotation.y = this.time * 0.8;
  }

  // ------------------------------------------------------------------ interacción
  updateNear() {
    const p = this.player;
    let best = null, bestD = Infinity;
    const consider = (type, x, z, radius, label, data = {}) => {
      const d = dist(p.x, p.z, x, z);
      if (d < radius && d < bestD) { bestD = d; best = { type, label, ...data }; }
    };
    if (this.playerAlive && this.entry) {
      if(this.errand&&!this.flags.errand)consider('errand',this.errand.x,this.errand.z,1.85,this.errand.name);
      if (this.npcInfo) consider('npc', this.npcInfo.x, this.npcInfo.z, 2.0, this.npcLabel());
      if (this.entry.kind === 'chapter') {
        if (!this.flags.relic && this.relicPos) consider('relic', this.relicPos.x, this.relicPos.z, 1.6, `Recoger ${this.entry.relicName}`);
        if (!this.flags.gateOpen) {
          const g = GATE_SPOTS[this.entry.gate];
          const ti = TAG_INFO[this.entry.gateSkill];
          consider('gate', g.x, g.z, 2.05, `${g.name} · ${ti.icon} ${ti.label}`);
        }
        consider('memorial', MEMORIAL_SPOT.x, MEMORIAL_SPOT.z, 1.95, this.entry.memorialVerb);
      } else if (this.marks.length) {
        for (const mk of this.marks) {
          if (!this.flags.marks?.includes(mk.index)) consider('mark', mk.x, mk.z, 1.6, `Leer ${mk.title}`, { index: mk.index });
        }
      }
    }
    const sig = best ? `${best.type}|${best.label}|${best.index ?? ''}` : '';
    if (sig !== this._nearSig) {
      this._nearSig = sig;
      this.near = best;
      this._emit('near', { near: best });
    }
  }

  handleInteract() {
    const n = this.near;
    if (!n || !this.playerAlive) return;
    if(n.type==='errand')this._emit('errand',{});
    else if (n.type === 'relic') {
      this.flags.relic = true;
      this.onFlagsChanged();
      this.spawnBurst(this.player.x, 1.3, this.player.z, '#ffd77a', 1.6, 0.4);
      this.spawnRing(this.player.x, this.player.z, 2.2, '#ffd77a', 0.55);
      this.addShake(0.2);
      this._emit('relic', { entry: this.entry });
    } else if (n.type === 'gate') {
      this._emit('gate', { entry: this.entry });
    } else if (n.type === 'mark') {
      if (!this.flags.marks.includes(n.index)) {
        this.flags.marks.push(n.index);
        this.onFlagsChanged();
        const mk = this.marks.find((m) => m.index === n.index);
        this.spawnBurst(mk.x, 1.4, mk.z, '#9cf0b8', 1.5, 0.4);
        this.spawnRing(mk.x, mk.z, 1.8, '#9cf0b8', 0.5);
        this._emit('mark', { index: n.index, title: n.title, text: mk.text, count: this.flags.marks.length, total: this.marks.length });
      }
    } else if (n.type === 'npc') {
      this.npc.play('talk', { restart: true });
      this._emit('npc', { entry: this.entry });
    } else if (n.type === 'memorial') {
      this._emit('memorial', { entry: this.entry });
    }
  }

  openGateNow() {
    if (!this.entry || this.entry.kind !== 'chapter') return;
    this.flags.gateOpen = true;
    this.gateOpening = true;
    this.gateOpenT = Math.max(this.gateOpenT, 0.0001);
    this.gateCollider = null;
    const g = GATE_SPOTS[this.entry.gate];
    this.spawnBurst(g.x, 1.3, g.z, '#9cf0b8', 1.7, 0.45);
    this.spawnRing(g.x, g.z, 2.3, '#9cf0b8', 0.6);
    this.addShake(0.3);
    this.onFlagsChanged();
  }

  revive() {
    this.playerAlive = true;
    this.hp = this.memberStats.hp;
    this.emitHp();
  }

  // ------------------------------------------------------------------ bucle principal
  update(dt, intent = {}) {
    if (!this.ready || !this.entry) return;
    dt = Math.min(dt, 0.05);
    this.time += dt;
    this.npc.update(dt);
    if (this.graceT > 0) this.graceT -= dt;
    this.updatePlayer(dt, intent);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updatePickups(dt);
    this.updateFxs(dt);
    this.updateNear();

    // Puerta de habilidad abriéndose.
    if (this.gateOpening) {
      this.gateOpenT = Math.min(1, this.gateOpenT + dt / 0.85);
      const k = this.gateOpenT;
      this.applyGateVisual(k * k * (3 - 2 * k));
      if (this.gateOpenT >= 1) this.gateOpening = false;
    } else if (this.gateSeal) {
      if (this.entry.kind === 'chapter' && !this.flags.gateOpen) this.applyGateVisual(0);
    }

    // Brillo de reliquias y placas.
    if (this.relicGroup && !this.flags.relic) {
      this.relicGroup.rotation.y = 0;
      this.relicVisual.ring.scale.setScalar(0.62 + Math.sin(this.time * 3) * 0.06);
      this.relicVisual.ring2.rotation.y = this.time * 0.7;
      this.relicVisual.icon.position.y = 1.25 + Math.sin(this.time * 2.4) * 0.1;
      this.relicVisual.glow.material.opacity = 0.55 + Math.sin(this.time * 4) * 0.12;
    }
    for (const mk of this.marks) {
      const done = this.flags.marks?.includes(mk.index);
      if (!done) { mk.glowMat.opacity = 0.5 + Math.sin(this.time * 3.5 + mk.index) * 0.14; mk.ring.rotation.y = this.time * 0.6; }
    }
    if (this.memorial) {
      const pulse = 0.5 + Math.sin(this.time * 2.2) * 0.5;
      this.memorial.orb.rotation.y += dt * 1.4;
      this.memorial.orb.position.y = 2.05 + Math.sin(this.time * 2.4) * 0.08;
      this.memorial.glowMat.opacity = 0.16 + pulse * 0.12;
      this.memorial.beamMat.opacity = 0.06 + pulse * 0.06;
    }
    if (this.ambient) {
      const pos = this.ambient.geo.attributes.position;
      for (let i = 0; i < this.ambient.data.length; i++) {
        const d = this.ambient.data[i];
        pos.setX(i, d.x + Math.sin(this.time * d.speed + d.phase) * d.amp * 2.2 + this.time * 0.03 % 1);
        pos.setY(i, d.y + Math.sin(this.time * d.speed * 1.3 + d.phase) * d.amp);
        pos.setZ(i, d.z + Math.cos(this.time * d.speed * 0.8 + d.phase) * d.amp * 1.6);
      }
      pos.needsUpdate = true;
    }
    if (this.cameraZoom != null) {
      // (reservado para cinemáticas breves)
    }
    this.city.update(dt);
    const lanes = [[-2.4,-2.7,1.5],[1,6,2],[6,3,1.3],[-7,10,.7],[1,9,2],[6,21.5,2],[-11,23.6,1],[5,31,2],[-3,26,1]];
    this.walkers.forEach(({actor,shadow},i)=>{
      const [x,z,r] = lanes[i], phase = this.time*0.47+i;
      const px=x+Math.sin(phase)*r;
      actor.play("walk");
      actor.setPosition(px,0.06,z);
      shadow.position.set(px,0.04,z);
      actor.setFlip(Math.cos(phase)<0);
      actor.update(dt);
    });
    this.updateCamera(dt);
  }

  render() {
    this.market?.draw();
    this.renderer.render(this.scene, this.camera);
  }
}
