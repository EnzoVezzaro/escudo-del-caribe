// Actores pixel art: sprites animados desde los sheets CC0 del manifest.
import {FAMILIES} from '../data.js';
export const roster=FAMILIES.flatMap(f=>f.generations.flat());
import * as THREE from 'three';

export const villagers={'npc-carmen':9,'npc-maria':11,'npc-andres':10,'npc-berto':27};
const sourceCache = new Map();
const loader = new THREE.TextureLoader();

function sourceTexture(base, sheetKey, entry) {
  const key = `${base}|${sheetKey}`;
  if (!sourceCache.has(key)) {
    const src = loader.load(`${base}sprites/${entry.file}`);
    src.magFilter = THREE.NearestFilter;
    src.minFilter = THREE.NearestFilter;
    src.generateMipmaps = false;
    src.colorSpace = THREE.SRGBColorSpace;
    sourceCache.set(key, src);
  }
  return sourceCache.get(key);
}

export async function preloadActors(manifest){
  manifest.sheets.cast={file:'reparto.png'};
  await Promise.all(Object.entries(manifest.sheets).map(([key,e])=>new Promise((resolve,reject)=>{
    const texture=loader.load('./assets/sprites/'+e.file,resolve,undefined,reject);
    texture.colorSpace=THREE.SRGBColorSpace;
    sourceCache.set('./assets/|'+key,texture);
  })));
}

export class PixelActor {
  constructor(scene, manifest, sheetKey, { size = 2.5, base = './assets/', centerY = 0.1, opacity = 1 } = {}) {
    this.scene = scene;
    this.manifest = manifest;
    this.base = base;
    this.size = size;
    this.sheetKey = null;
    this.textures = new Map();
    this.animName = 'idle';
    this.anim = null;
    this.t = 0;
    this.frame = 0;
    this.flip = false;
    this.material = new THREE.SpriteMaterial({
      map: null, transparent: true, alphaTest: 0.08, depthWrite: false, opacity, fog: true,
    });
    this.sprite = new THREE.Sprite(this.material);
    this.sprite.center.set(0.5, centerY);
    this.sprite.renderOrder = 5;
    scene.add(this.sprite);
    this.identity=sheetKey.startsWith('hero')?0:villagers[sheetKey];
    this.setSheet(sheetKey, null, true);
  }

  get entry() {
    return this.manifest.sheets[this.sheetKey];
  }

  _texture(key) {
    if (!this.textures.has(key)) {
      const e = this.manifest.sheets[key];
      const t = sourceTexture(this.base, key, e).clone();
      t.needsUpdate = true;
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestFilter;
      t.generateMipmaps = false;
      t.colorSpace = THREE.SRGBColorSpace;
      this.textures.set(key, t);
    }
    return this.textures.get(key);
  }

  setSheet(key, animName = null, force = false) {
    if (!this.manifest.sheets[key]) return;
    if (!force && key === this.sheetKey) {
      if (animName) this.play(animName);
      return;
    }
    this.sheetKey = key;
    if(key in villagers)this.identity=villagers[key];
    const map = this._texture(this.identity==null?key:'cast');
    this.material.map = map;
    this.material.needsUpdate = true;
    const anims = this.entry.anims;
    const wanted = animName || (anims[this.animName] ? this.animName : (anims.idle ? 'idle' : Object.keys(anims)[0]));
    const animKey = anims[wanted] ? wanted : (anims.idle ? 'idle' : Object.keys(anims)[0]);
    this.animName = animKey;
    this.anim = anims[animKey];
    this.t = 0;
    this.frame = 0;
    this._applyScale();
    this._applyFrame();
  }

  _applyScale() {
    const e = this.entry;
    const aspect = e.frameW / e.frameH;
    const sx = this.size * aspect * (this.flip ? -1 : 1);
    this.sprite.scale.set(sx, this.size, 1);
  }

  _applyFrame() {
    const e = this.entry;
    const a = this.anim;
    if (!a) return;
    const f = Math.max(0, Math.min(a.frames - 1, this.frame));
    const col = f % e.cols;
    const row = a.row;
    const t = this.material.map;
    if(this.identity!=null){
      const facing=this.sheetKey==='hero-side'?1:this.sheetKey==='hero-up'?2:0;
      const pose=this.animName==='walk'||this.animName==='run'?1+f:this.animName==='dodge'?10:this.animName.startsWith('attack')?7+f%3:0;
      t.repeat.set(1/33,1/roster.length);
      t.offset.set((facing*11+pose)/33,1-(this.identity+1)/roster.length);
      this.sprite.center.y=.1+(this.animName==='idle'?f%2*.009:0);
      return;
    }
    t.repeat.set(1 / e.cols, 1 / e.rows);
    t.offset.set(col / e.cols, 1 - (row + 1) / e.rows);
  }

  play(name, { restart = false } = {}) {
    const anims = this.entry.anims;
    if (!anims[name]) return;
    if (this.animName === name && !restart) return;
    this.animName = name;
    this.anim = anims[name];
    this.t = 0;
    this.frame = -1;
    this._stepFrame();
  }

  _stepFrame() {
    const a = this.anim;
    if (!a) return;
    let f;
    if (a.loop) f = Math.floor(this.t * a.fps) % a.frames;
    else f = Math.min(a.frames - 1, Math.floor(this.t * a.fps));
    if (f !== this.frame) {
      this.frame = f;
      this._applyFrame();
    }
  }

  update(dt) {
    if (!this.anim) return;
    this.t += dt;
    this._stepFrame();
  }

  isDone() {
    if (!this.anim || this.anim.loop) return false;
    return this.t * this.anim.fps >= this.anim.frames;
  }

  setFlip(flip) {
    if (this.flip === flip) return;
    this.flip = flip;
    this._applyScale();
  }

  setOpacity(v) {
    this.material.opacity = v;
  }

  setColor(hex) {
    this.material.color.set(hex==='#ffffff' && this.baseTint ? this.baseTint : hex);
  }

  setPosition(x, y, z) {
    this.sprite.position.set(x, y, z);
  }

  dispose() {
    this.scene.remove(this.sprite);
    this.material.dispose();
    for (const t of this.textures.values()) t.dispose();
    this.textures.clear();
  }
}

export function makeBlobShadow(tex, w = 1.25, d = 0.82, opacity = 0.72) {
  const mat = new THREE.MeshBasicMaterial({
    map: tex.blob, transparent: true, opacity, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 2;
  return mesh;
}
