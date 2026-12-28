// Texturas procedurales de la ciudad (CanvasTexture, sin recursos externos).
import * as THREE from 'three';

function rng(seed = 1) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function canvasTexture(w, h, draw, repeatX = 1, repeatY = 1, nearest = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 8;
  if (nearest) {
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
  }
  return t;
}

function shade(hex, f) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  return `#${c.getHexString()}`;
}

export function makeTextures() {
  const rand = rng(1965);

  // Adoquín cálido de la plaza.
  const cobble = canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#756361';
    c.fillRect(0, 0, w, h);
    const rows = 14;
    const rh = h / rows;
    for (let r = -1; r < rows + 1; r++) {
      const off = (r % 2) * 26 + (rand() - 0.5) * 8;
      for (let x = -60; x < w + 60; x += 52) {
        const sw = 45 + rand() * 5;
        const tone = 0.87 + rand() * 0.23;
        const base = rand() > 0.72 ? [193, 162, 135] : rand() > 0.5 ? [167, 145, 129] : [150, 129, 119];
        c.fillStyle = `rgb(${base[0] * tone | 0},${base[1] * tone | 0},${base[2] * tone | 0})`;
        const px = x + off + (rand() - 0.5) * 4;
        const py = r * rh + 2 + (rand() - 0.5) * 2;
        c.beginPath();
        c.moveTo(px+3,py);
        c.lineTo(px+sw-2,py+rand()*3);
        c.lineTo(px+sw+1,py+rh-5);
        c.lineTo(px+sw-6,py+rh-2);
        c.lineTo(px,py+rh-2-rand()*3);
        c.closePath();
        c.fill();
        c.fillStyle = `rgba(255,226,180,${0.14 + rand() * 0.12})`;
        c.beginPath();
        c.roundRect(px + 4, py + 2.5, sw - 14, 4, 2);
        c.fill();
        c.fillStyle = 'rgba(52,30,24,.34)';
        c.fillRect(px + 4, py + rh - 8, sw - 8, 2.6);
        if (rand() > 0.8) {
          c.fillStyle = 'rgba(84,112,64,.35)';
          c.fillRect(px + 6, py + rh - 7, 10 + rand() * 8, 2);
        }
      }
    }
    for(let i=0;i<36000;i++){
      c.fillStyle=rand()>.5?'#ffdeb32e':'#46324630';
      c.fillRect(rand()*w,rand()*h,rand()*6,rand()*5);
    }
  }, 7, 6);

  // Piedra clara para atrio, fuentes y catedral.
  const stone = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#b9a98f';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const g = 150 + rand() * 70;
      c.fillStyle = `rgba(${g + 14},${g + 4},${g - 12},${0.12 + rand() * 0.2})`;
      c.fillRect(rand() * w, rand() * h, 2 + rand() * 12, 1 + rand() * 5);
    }
    c.strokeStyle = 'rgba(90,72,56,.32)';
    c.lineWidth = 2;
    for (let y = 0; y <= h; y += 64) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
      for (let x = (y / 64 % 2) * 64; x <= w; x += 128) {
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 64); c.stroke();
      }
    }
  }, 3, 3);

  // Yeso con manchas suaves (se tiñe con el color del material).
  const plaster = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      const a = 0.02 + rand() * 0.06;
      c.fillStyle = rand() > 0.5 ? `rgba(120,86,60,${a})` : `rgba(255,245,225,${a * 1.5})`;
      c.beginPath();
      c.ellipse(rand() * w, rand() * h, 6 + rand() * 30, 3 + rand() * 14, rand() * 3, 0, 6.3);
      c.fill();
    }
    for (let i = 0; i < 16; i++) {
      const x = rand() * w;
      const grd = c.createLinearGradient(x, 0, x, h);
      grd.addColorStop(0, 'rgba(96,70,52,.16)');
      grd.addColorStop(1, 'rgba(96,70,52,0)');
      c.fillStyle = grd;
      c.fillRect(x, 0, 2 + rand() * 6, 60 + rand() * 140);
    }
  }, 1, 1);

  // Teja criolla en hileras.
  const roof = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#9a462c';
    c.fillRect(0, 0, w, h);
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let x = -16; x < w + 16; x += 26) {
        const ox = (r % 2) * 13;
        const t = 0.82 + rand() * 0.36;
        c.fillStyle = `rgb(${204 * t | 0},${104 * t | 0},${64 * t | 0})`;
        c.beginPath();
        c.roundRect(x + ox + 1, r * rh + 2, 23, rh - 2, [2, 2, 11, 11]);
        c.fill();
        c.fillStyle = 'rgba(255,196,136,.3)';
        c.beginPath();
        c.roundRect(x + ox + 4, r * rh + 4, 15, 3, 2);
        c.fill();
        c.fillStyle = 'rgba(70,28,22,.35)';
        c.fillRect(x + ox + 2, (r + 1) * rh - 4, 21, 3);
      }
    }
  }, 3, 3);

  // Madera oscura para balcones, puertas y muelles.
  const wood = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#5f3d2a';
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      c.fillStyle = `rgba(${50 + rand() * 50 | 0},${30 + rand() * 26 | 0},${18 + rand() * 14 | 0},.65)`;
      c.fillRect(x, 0, 30, h);
      c.fillStyle = 'rgba(30,16,10,.5)';
      c.fillRect(x + 30, 0, 2, h);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = `rgba(190,140,96,${0.06 + rand() * 0.1})`;
        c.fillRect(x + 3, rand() * h, 2 + rand() * 10, 20 + rand() * 60);
      }
    }
  }, 1, 1);

  // Agua del mar.
  const water = canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle='#4195c4';
    c.fillRect(0,0,w,h);
    for(let i=0;i<5600;i++){
      const y=rand()*h,x=rand()*w;
      const span=3+rand()*33;
      c.fillStyle=['#0b417d66','#61d4ed99','#072e7066','#b6efff7a','#2481c7aa'][i%5];
      for(const left of [x,x-w]){
        c.fillRect(left,y,span,2+rand()*4);
        c.fillRect(left+span-2,y+3,.72*span,2);
        if(i%15===0){
          c.fillStyle='#fafbfec7';
          c.fillRect(left+3,y,.52*span,2);
        }
      }
    }
  }, 5, 6);

  // Toldo a rayas (blanco + color teñido).
  const awning = canvasTexture(128, 64, (c, w, h) => {
    for (let x = 0; x < w; x += 24) {
      c.fillStyle = '#f6ecd8';
      c.fillRect(x, 0, 12, h);
      c.fillStyle = '#c85a4a';
      c.fillRect(x + 12, 0, 12, h);
    }
    c.fillStyle = 'rgba(60,30,20,.16)';
    c.fillRect(0, h - 10, w, 10);
  }, 1, 1);

  // Retícula de ventana con luz cálida.
  const windowLit = canvasTexture(64, 96, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffe0a0');
    g.addColorStop(1, '#f09a4e');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(50,34,28,.85)';
    c.fillRect(w / 2 - 2, 0, 4, h);
    c.fillRect(0, h / 2 - 2, w, 4);
    c.strokeStyle = 'rgba(50,34,28,.9)';
    c.lineWidth = 6;
    c.strokeRect(0, 0, w, h);
  }, 1, 1);

  const windowDark = canvasTexture(64, 96, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#2b3a44');
    g.addColorStop(0.5, '#3f5960');
    g.addColorStop(1, '#1b242c');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(250,230,190,.2)';
    c.beginPath(); c.moveTo(4, 10); c.lineTo(26, 4); c.lineTo(4, 50); c.fill();
    c.fillStyle = 'rgba(40,28,24,.95)';
    c.fillRect(w / 2 - 2, 0, 4, h);
    c.fillRect(0, h / 2 - 2, w, 4);
    c.strokeStyle = 'rgba(40,28,24,.95)';
    c.lineWidth = 6;
    c.strokeRect(0, 0, w, h);
  }, 1, 1);

  // Halo radial para partículas, faroles y monedas.
  const glow = canvasTexture(64, 64, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,.65)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }, 1, 1);
  glow.wrapS = glow.wrapT = THREE.ClampToEdgeWrapping;

  // Sombra suave de contacto para actores.
  const blob = canvasTexture(64, 64, (c, w, h) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(20,14,24,.62)');
    g.addColorStop(0.6, 'rgba(20,14,24,.34)');
    g.addColorStop(1, 'rgba(20,14,24,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }, 1, 1);
  blob.wrapS = blob.wrapT = THREE.ClampToEdgeWrapping;

  return { cobble, stone, plaster, roof, wood, water, awning, windowLit, windowDark, glow, blob, shade };
}

export { rng };
