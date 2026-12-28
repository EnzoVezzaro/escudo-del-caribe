// Minimapa de la plaza: se dibuja sobre el canvas #minimap (320×260).
// La capa base (plaza, muelle, calles) se cachea; encima van entidades vivas.
import { ARENAS, GATE_SPOTS, MEMORIAL_SPOT, NPCS } from '../data.js';

const W = 320, H = 260;
const WORLD = { x0: -12.8, x1: 16.6, z0: -6.6, z1: 11.7 };
const PAD = 9;

const mx = (x) => PAD + ((x - WORLD.x0) / (WORLD.x1 - WORLD.x0)) * (W - PAD * 2);
const mz = (z) => PAD + ((z - WORLD.z0) / (WORLD.z1 - WORLD.z0)) * (H - PAD * 2);

let baseLayer = null;

function buildBase() {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  // Fondo: mar y ciudad compacta.
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#173238');
  grad.addColorStop(0.55, '#142a32');
  grad.addColorStop(1, '#0f2530');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // Cuadrícula tenue de calles.
  g.strokeStyle = 'rgba(244, 226, 191, 0.045)';
  g.lineWidth = 1;
  for (let x = WORLD.x0; x <= WORLD.x1; x += 2) {
    g.beginPath(); g.moveTo(mx(x), mz(WORLD.z0)); g.lineTo(mx(x), mz(WORLD.z1)); g.stroke();
  }
  for (let z = WORLD.z0; z <= WORLD.z1; z += 2) {
    g.beginPath(); g.moveTo(mx(WORLD.x0), mz(z)); g.lineTo(mx(WORLD.x1), mz(z)); g.stroke();
  }

  // Plaza principal recorrible.
  const px0 = mx(-10.45), px1 = mx(10.6), pz0 = mz(-4.25), pz1 = mz(10.35);
  const plaza = g.createLinearGradient(px0, pz0, px1, pz1);
  plaza.addColorStop(0, 'rgba(233, 182, 93, 0.22)');
  plaza.addColorStop(1, 'rgba(99, 199, 183, 0.16)');
  g.fillStyle = plaza;
  roundRect(g, px0, pz0, px1 - px0, pz1 - pz0, 10);
  g.fill();
  g.strokeStyle = 'rgba(244, 226, 191, 0.32)';
  g.lineWidth = 1.2;
  roundRect(g, px0, pz0, px1 - px0, pz1 - pz0, 10);
  g.stroke();

  if(WORLD.z1>30){
    g.fillStyle='#817259';
    const rect=(x,z,w,h)=>g.fillRect(mx(x),mz(z),mx(x+w)-mx(x),mz(z+h)-mz(z));
    rect(-10,10,24,26);rect(-16,17,6,19);
    g.fillStyle='#433127';
    for(const [x,z] of [[-13,19],[-5,21],[6,17],[6,26],[-13,29],[-4,33],[8,35]])rect(x-3,z-2.5,6,5);
  }
  // Muelle.
  const dx0 = mx(10.0), dx1 = mx(15.35), dz0 = mz(2.25), dz1 = mz(4.68);
  g.fillStyle = 'rgba(231, 164, 93, 0.3)';
  roundRect(g, dx0, dz0, dx1 - dx0, dz1 - dz0, 5);
  g.fill();
  g.strokeStyle = 'rgba(244, 226, 191, 0.28)';
  roundRect(g, dx0, dz0, dx1 - dx0, dz1 - dz0, 5);
  g.stroke();

  // Iglesia (norte), fuente (centro) y edificios emblemáticos como siluetas.
  g.fillStyle = 'rgba(244, 226, 191, 0.1)';
  roundRect(g, mx(3.45), mz(-6.2), mx(10.85) - mx(3.45), mz(-3.42) - mz(-6.2), 6);
  g.fill();
  // Etiquetas.
  g.fillStyle = 'rgba(246, 232, 206, 0.62)';
  g.font = '700 10px Georgia, serif';
  g.textAlign = 'center';
  g.fillText('IGLESIA', mx(7.15), mz(-4.7));
  g.fillText('PLAZA', mx(0.1), mz(5.4));
  g.font = '700 8.5px Georgia, serif';
  g.fillStyle = 'rgba(231, 164, 93, 0.8)';
  g.fillText('MUELLE', mx(12.7), mz(3.5));
  return c;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function dot(g, x, y, r, fill, stroke = null, lw = 1.2) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

function diamond(g, x, y, r, fill, stroke = null) {
  g.beginPath();
  g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y);
  g.closePath();
  g.fillStyle = fill; g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; g.stroke(); }
}

/**
 * Dibuja un fotograma del minimapa.
 * @param {HTMLCanvasElement} canvas
 * @param {object} world  instancia de World
 * @param {object} state  estado de campaña
 * @param {number} time   segundos (para pulsos)
 */
export function drawMinimap(canvas, world, state, time) {
  if (!canvas || !world || !world.entry) return;
  const g = canvas.getContext('2d');
  const south=world.player.z>9;
  if(south !== (WORLD.z1>30)){
    Object.assign(WORLD,south?{x0:-23,x1:23,z0:0,z1:44}:{x0:-12.8,x1:16.6,z0:-6.6,z1:11.7});
    baseLayer=null;
  }
  if (!baseLayer) baseLayer = buildBase();
  g.clearRect(0, 0, W, H);
  g.drawImage(baseLayer, 0, 0);

  const entry = world.entry;
  const flags = world.flags || {};
  const pulse = 0.5 + Math.sin(time * 4.2) * 0.5;

  // Zona objetivo del capítulo (arena de la reliquia).
  if (entry.kind === 'chapter' && Array.isArray(entry.arena)) { /* sin arena múltiple */ }
  if (entry.kind === 'chapter' && typeof entry.arena === 'number') {
    const ar = ARENAS[entry.arena];
    if (ar) {
      g.beginPath();
      g.arc(mx(ar.x), mz(ar.z), 15 + Math.sin(time * 2.2) * 1.6, 0, Math.PI * 2);
      g.strokeStyle = flags.relic ? 'rgba(143, 227, 166, 0.45)' : `rgba(255, 210, 122, ${0.4 + pulse * 0.35})`;
      g.lineWidth = 1.4;
      g.setLineDash([4, 3]);
      g.stroke();
      g.setLineDash([]);
    }
  }

  // Mesa de la memoria.
  diamond(g, mx(MEMORIAL_SPOT.x), mz(MEMORIAL_SPOT.z), 5, flags.relic && flags.gateOpen && entry.kind === 'chapter' ? '#bdf1cb' : '#f4e2bf', 'rgba(20, 30, 36, 0.8)');

  // Placas de memoria (interludios).
  for (const mk of world.marks || []) {
    const done = flags.marks?.includes(mk.index);
    dot(g, mx(mk.x), mz(mk.z), 3.4, done ? '#8fe3a6' : '#9db6e8', 'rgba(15, 25, 32, 0.85)');
  }

  // Reliquia sin recoger.
  if (entry.kind === 'chapter' && !flags.relic && world.relicPos) {
    const x = mx(world.relicPos.x), y = mz(world.relicPos.z);
    g.beginPath(); g.arc(x, y, 6 + pulse * 3.5, 0, Math.PI * 2);
    g.strokeStyle = `rgba(255, 215, 122, ${0.7 - pulse * 0.45})`;
    g.lineWidth = 1.6; g.stroke();
    diamond(g, x, y, 4.6, '#ffd77a', 'rgba(70, 40, 10, 0.9)');
  }

  // Puerta de habilidad.
  if (entry.kind === 'chapter' && !flags.gateOpen) {
    const gs = GATE_SPOTS[entry.gate];
    if (gs) {
      const x = mx(gs.x), y = mz(gs.z);
      g.fillStyle = '#ffb37a';
      g.fillRect(x - 5, y - 5, 10, 10);
      g.strokeStyle = 'rgba(30, 18, 10, 0.9)'; g.lineWidth = 1.4;
      g.strokeRect(x - 5, y - 5, 10, 10);
      g.fillStyle = '#3a200f';
      g.fillRect(x - 0.9, y - 3, 1.8, 4);
    }
  }

  // Contacto / NPC.
  if (world.npcInfo) {
    const x = mx(world.npcInfo.x), y = mz(world.npcInfo.z);
    dot(g, x, y, 4.4, '#56c4bb', 'rgba(10, 30, 34, 0.9)', 1.4);
    g.beginPath(); g.arc(x, y, 4.4 + pulse * 2.2, 0, Math.PI * 2);
    g.strokeStyle = `rgba(86, 196, 187, ${0.55 - pulse * 0.4})`;
    g.lineWidth = 1.2; g.stroke();
  }

  // Ecos del Rumor vivos.
  for (const e of world.enemies || []) {
    if (e.dead || e.state === 'dead' || e.hp <= 0) continue;
    const x = mx(e.x), y = mz(e.z);
    if (e.isBoss || e.boss) dot(g, x, y, 5.2, '#ff7b6b', 'rgba(40, 8, 8, 0.9)', 1.4);
    else dot(g, x, y, 3.2, '#ff7b6b', 'rgba(40, 8, 8, 0.85)');
  }

  // Botín en el suelo.
  for (const p of world.pickups || []) {
    if (p.taken) continue;
    dot(g, mx(p.x), mz(p.z), 1.8, 'rgba(255, 215, 122, 0.85)');
  }

  if(world.errand&&!flags.errand)dot(g,mx(world.errand.x),mz(world.errand.z),6,"#ffcb51","#422c14");
  // Jugador: punto dorado con orientación.
  const pl = world.player;
  const px = mx(pl.x), py = mz(pl.z);
  const len = Math.hypot(pl.fx || 0, pl.fz || 0) || 1;
  // En pantalla, +x del mundo va a la derecha y +z hacia abajo en el mapa.
  const ang = Math.atan2((pl.fz || 0) / len, (pl.fx || 0) / len);
  g.save();
  g.translate(px, py);
  g.rotate(ang);
  g.beginPath();
  g.moveTo(8, 0); g.lineTo(-5, -5); g.lineTo(-2.4, 0); g.lineTo(-5, 5);
  g.closePath();
  g.fillStyle = '#fff3cf';
  g.fill();
  g.strokeStyle = 'rgba(30, 20, 5, 0.9)';
  g.lineWidth = 1.4;
  g.stroke();
  g.restore();
  g.beginPath(); g.arc(px, py, 9 + pulse * 3, 0, Math.PI * 2);
  g.strokeStyle = `rgba(255, 227, 165, ${0.5 - pulse * 0.35})`;
  g.lineWidth = 1.3; g.stroke();

  // Borde interior.
  g.strokeStyle = 'rgba(244, 226, 191, 0.16)';
  g.lineWidth = 1;
  g.strokeRect(0.5, 0.5, W - 1, H - 1);
}

export const MINIMAP_BOUNDS = WORLD;
export { NPCS };
