// Utilidades compartidas para construir la ciudad con geometrías reutilizadas.
import * as THREE from 'three';

export function box(parent, x, baseY, z, w, h, d, material, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, baseY + h / 2, z);
  if (opts.rotY) mesh.rotation.y = opts.rotY;
  if (opts.rotX) mesh.rotation.x = opts.rotX;
  if (opts.rotZ) mesh.rotation.z = opts.rotZ;
  mesh.castShadow = opts.cast !== false;
  mesh.receiveShadow = opts.receive !== false;
  parent.add(mesh);
  return mesh;
}

export function cyl(parent, x, baseY, z, rTop, rBot, h, material, segments = 12, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segments), material);
  mesh.position.set(x, baseY + h / 2, z);
  if (opts.rotX) mesh.rotation.x = opts.rotX;
  if (opts.rotZ) mesh.rotation.z = opts.rotZ;
  if (opts.rotY) mesh.rotation.y = opts.rotY;
  mesh.castShadow = opts.cast !== false;
  mesh.receiveShadow = opts.receive !== false;
  parent.add(mesh);
  return mesh;
}

export function roof(parent, x, baseY, z, hw, hd, h, material, rotY = 0) {
  // Cubierta de cuatro aguas. Las hiladas siguen el alero de cada vertiente.
  if(hw>1.35&&hd>1.35){
    const ridge=Math.max(.32,hw-hd*.66);
    const a=[-hw,0,hd],b=[hw,0,hd],c=[hw,0,-hd],d=[-hw,0,-hd];
    const l=[-ridge,h,0],r=[ridge,h,0];
    const verts=[],uv=[];
    for(const [face,side] of [[[a,b,r,a,r,l],false],[[c,d,l,c,l,r],false],[[b,c,r],true],[[d,a,l],true]]){
      for(const v of face){
        verts.push(...v);
        uv.push(((side?v[2]:v[0])+(side?hd:hw))/5,v[1]/h*.65);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,material);
    mesh.position.set(x,baseY,z);mesh.rotation.y=rotY;
    mesh.receiveShadow=mesh.castShadow=true;
    parent.add(mesh);
    return mesh;
  }
  const geo = new THREE.ConeGeometry(1, 1, 4);
  geo.rotateY(Math.PI / 4);
  const mesh = new THREE.Mesh(geo, material);
  mesh.scale.set(hw * Math.SQRT2, h, hd * Math.SQRT2);
  mesh.position.set(x, baseY + h / 2, z);
  mesh.rotation.y = rotY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function makeLabelTexture(text, { bg = '#3a2418', fg = '#f6e2b4', border = '#d9a860', font = 'bold 44px Georgia, serif', w = 512, h = 128 } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = border;
  g.lineWidth = Math.max(4, h * 0.05);
  g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = fg;
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function makeFlagTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 86;
  const g = c.getContext('2d');
  g.fillStyle = '#1f4f9a';
  g.fillRect(0, 0, 64, 43);
  g.fillRect(64, 43, 64, 43);
  g.fillStyle = '#c8323c';
  g.fillRect(64, 0, 64, 43);
  g.fillRect(0, 43, 64, 43);
  g.fillStyle = '#f8f1e2';
  g.fillRect(54, 0, 20, 86);
  g.fillRect(0, 34, 128, 18);
  g.fillStyle = '#3c7a4a';
  g.fillRect(59, 38, 10, 10);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeMaterials(tex) {
  const cache = new Map();
  const std = (key, params) => {
    if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial(params));
    return cache.get(key);
  };
  const plaster = (color) => std(`plaster-${color}`, { map: tex.plaster, color, roughness: 0.92 });
  const flat = (color, roughness = 0.85, extra = {}) => std(`flat-${color}-${roughness}-${JSON.stringify(extra)}`, { color, roughness, ...extra });
  return {
    cache,
    std,
    plaster,
    flat,
    roof: std('roof', { map: tex.roof, color: '#ffffff', roughness: 0.88 }),
    roofDark: std('roofDark', { map: tex.roof, color: '#c8a090', roughness: 0.9 }),
    roofBlue: std('roofBlue', { map: tex.roof, color: '#8ea4c2', roughness: 0.9 }),
    stone: std('stone', { map: tex.stone, color: '#e6d6b8', roughness: 0.9 }),
    stoneDark: std('stoneDark', { map: tex.stone, color: '#a89880', roughness: 0.92 }),
    cobble: std('cobble', { map: tex.cobble, color: '#ffe9ce', roughness: 0.95 }),
    plaza: std('plaza', { map: tex.cobble.clone(), color: '#ffeedd', roughness: 0.94 }),
    wood: std('wood', { map: tex.wood, color: '#ffffff', roughness: 0.82 }),
    woodDark: std('woodDark', { map: tex.wood, color: '#6f4a38', roughness: 0.85 }),
    woodLight: std('woodLight', { map: tex.wood, color: '#e2b178', roughness: 0.82 }),
    iron: flat('#262b2d', 0.55, { metalness: 0.45 }),
    brass: flat('#c9963f', 0.4, { metalness: 0.6 }),
    windowLit: std('windowLit', { map: tex.windowLit, color: '#ffffff', emissive: '#ffb45e', emissiveMap: tex.windowLit, emissiveIntensity: 0.2, roughness: 0.6 }),
    windowDark: std('windowDark', { map: tex.windowDark, color: '#ffffff', roughness: 0.35, metalness: 0.1 }),
    sand: flat('#b9946a', 0.95),
    leafDark: flat('#2d6a3f', 0.9, { side: THREE.DoubleSide }),
    leafMid: flat('#3f8a48', 0.9, { side: THREE.DoubleSide }),
    leafLight: flat('#7ba648', 0.9, { side: THREE.DoubleSide }),
    trunk: flat('#7a5a3c', 0.95),
    trunkDark: flat('#553c2b', 0.95),
    red: flat('#b8423e', 0.7),
    coral: plaster('#d67a60'),
    ochre: plaster('#dba860'),
    cream: plaster('#ead2a4'),
    teal: plaster('#579590'),
    blue: plaster('#7ea7bf'),
    rose: plaster('#d5988e'),
    lilac: plaster('#b4a2c9'),
    mint: plaster('#a9c7a8'),
    white: plaster('#f0e6d2'),
  };
}

// Fondo de cielo/agua compartido por la ciudad y los temas.
export function makeSea(scene, tex, mat) {
  const w = 46, d = 90;
  const geo = new THREE.PlaneGeometry(w, d, 18, 36);
  const waterMat = new THREE.MeshStandardMaterial({
    map: tex.water.clone(),
    color: '#ffffff',
    roughness: 0.28,
    metalness: 0.15,
    emissive: '#123f58',
    emissiveIntensity: 0.18,
  });
  waterMat.map.repeat.set(4, 9);
  const mesh = new THREE.Mesh(geo, waterMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(38.5, -0.24, 0);
  mesh.receiveShadow = true;
  scene.add(mesh);
  const base = geo.attributes.position.array.slice();
  return { mesh, geo, waterMat, base };
}
