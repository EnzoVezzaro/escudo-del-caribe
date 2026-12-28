// HUD: banner de capítulo, objetivo, pills, retratos familiares, corazones, cartera y habilidad.
// Todas las escrituras al DOM se cachean para no tocar el layout en cada fotograma.
import { TAG_INFO } from '../data.js';
import { activeMembers, currentObjectiveText, netWorth } from '../progression.js';
import { fullName, portraitUrl } from './dom.js';

const $id = (id) => document.getElementById(id);
const cache = {};

function setText(id, value) {
  const v = String(value);
  if (cache[id] === v) return;
  cache[id] = v;
  const el = $id(id);
  if (el) el.textContent = v;
}

/** Instala la delegación de clic en las tarjetas de familiar. */
export function initHud({ onSwitch }) {
  const box = $id('party-cards');
  if (!box) return;
  box.addEventListener('click', (ev) => {
    const card = ev.target.closest('.member-card');
    if (card) onSwitch(Number(card.dataset.slot));
  });
}

export function showHud(visible) {
  const hud = $id('hud');
  if (hud) hud.classList.toggle('hidden', !visible);
}

export function renderChapter(entry) {
  setText('chapter-year', entry.year);
  setText('chapter-date', entry.dateLabel);
  setText('chapter-number', entry.kind === 'chapter' ? `CAPÍTULO ${entry.chapter}` : 'INTERLUDIO');
  setText('chapter-title', entry.title);
}

export function renderObjective(state) {
  setText('objective', currentObjectiveText(state));
}

export function renderPills({ state, entry, enemies }) {
  const flags = state.flags || {};
  const pills = [];
  const done = (ok, label, pendingLabel) => pills.push({ label: ok ? `✓ ${label}` : pendingLabel || `○ ${label}`, cls: ok ? 'done' : '' });
  done(flags.dialogueDone, 'Contacto');
  if (entry.kind === 'chapter') {
    done(!!flags.relic, 'Reliquia');
    done(!!flags.gateOpen, 'Puerta');
    const closed = state.stage === 'transition' || state.minigameResults?.[entry.id];
    done(closed, 'Mesa de memoria', '○ Mesa de memoria');
    const alive = enemies?.alive ?? 0;
    if (alive > 0) pills.push({ label: `⚠ Ecos del Rumor: ${alive}`, cls: 'foe' });
    else pills.push({ label: '✓ Plaza despejada', cls: 'done' });
  } else {
    const total = entry.marks?.length || 0;
    const got = flags.marks?.length || 0;
    pills.push({ label: got >= total ? `✓ Placas ${got}/${total}` : `○ Placas ${got}/${total}`, cls: got >= total ? 'done' : '' });
    done(state.stage === 'transition', 'Testimonio registrado', '○ Testimonio');
  }
  const html = pills.map((p) => `<span class="pill ${p.cls}">${p.label}</span>`).join('');
  if (cache.pills === html) return;
  cache.pills = html;
  const el = $id('pills');
  if (el) el.innerHTML = html;
}

export function renderParty(state) {
  const members = activeMembers(state);
  const html = members.map((m, slot) => `<button class="member-card ${slot === state.activeSlot ? 'active' : ''}" type="button" data-slot="${slot}" title="${fullName(m)} · ${m.role} · ${TAG_INFO[m.primary].icon} ${TAG_INFO[m.primary].skill}">
    <span class="key">${slot + 1}</span><img src="${portraitUrl(m.id)}" alt="${m.name}" draggable="false"><span class="mini-name">${m.name}</span>
  </button>`).join('');
  if (cache.party !== html) {
    cache.party = html;
    const box = $id('party-cards');
    if (box) box.innerHTML = html;
  }
  const active = members[Math.max(0, Math.min(state.activeSlot, members.length - 1))];
  if (!active) return;
  setText('active-name', fullName(active));
  const tag = TAG_INFO[active.primary];
  const tagEl = $id('active-tag');
  const tagText = `${tag.icon} ${tag.label}`;
  if (tagEl && cache.activeTag !== tagText) {
    cache.activeTag = tagText;
    tagEl.textContent = tagText;
    tagEl.style.color = tag.color;
  }
}

export function renderWallet(state) {
  setText('wallet-cash', state.cash);
  setText('wallet-unbanked', `+${state.unbanked}`);
  setText('wallet-worth', netWorth(state));
  setText('wallet-debt', state.debt);
  const wrap = $id('wallet-debt-wrap');
  if (wrap) wrap.style.opacity = state.debt > 0 ? '1' : '0.45';
}

export function renderHearts(hp, maxHp, beat = false) {
  const key = `${hp}|${maxHp}|${beat ? 1 : 0}`;
  if (cache.hearts === key) return;
  const box = $id('hearts');
  if (!box) return;
  const prev = cache.hearts;
  cache.hearts = key;
  let html = '';
  for (let i = 0; i < maxHp; i++) html += `<span class="heart ${i < hp ? '' : 'empty'}">${i < hp ? '♥' : '♡'}</span>`;
  const beatNow = beat && prev && prev !== key;
  if (beatNow) {
    box.classList.remove('beat');
    void box.offsetWidth;
  }
  box.innerHTML = html;
  if (beatNow) {
    box.classList.add('beat');
    window.setTimeout(() => box.classList.remove('beat'), 380);
  }
}

/** info: { name, tag, icon, cd, cdLeft, desc } */
export function renderSkill(info) {
  if (!info) return;
  setText('skill-icon', info.icon);
  setText('skill-name', info.name);
  setText('skill-desc', info.desc);
  const cooling = (info.cdLeft || 0) > 0.05;
  const cdText = cooling ? `${Math.ceil(info.cdLeft)}s` : 'Lista';
  setText('skill-cd', cdText);
  setText('touch-skill-cd', cooling ? `${Math.ceil(info.cdLeft)}s` : '');
  const key = `${cooling ? 1 : 0}`;
  if (cache.skillCool !== key) {
    cache.skillCool = key;
    const chip = $id('skill-btn');
    const tbtn = $id('btn-skill');
    if (chip) chip.classList.toggle('cooling', cooling);
    if (tbtn) tbtn.classList.toggle('cooling', cooling);
  }
}

export function flashSkill() {
  const chip = $id('skill-btn');
  if (!chip) return;
  chip.classList.remove('flash');
  void chip.offsetWidth;
  chip.classList.add('flash');
  window.setTimeout(() => chip.classList.remove('flash'), 420);
}

export function renderPrompt(near, visible) {
  const box = $id('prompt');
  const text = $id('prompt-text');
  if (!box) return;
  if (!visible || !near) {
    if (cache.promptVisible !== false) {
      cache.promptVisible = false;
      box.classList.add('hidden');
    }
    return;
  }
  cache.promptVisible = true;
  box.classList.remove('hidden');
  setText('prompt-text', near.label || 'Interactuar');
}

export function renderFps(fps, quality) {
  setText('fps', `${Math.round(fps)} FPS · ${quality === 'low' ? 'ligera' : 'alta'}`);
}

export function renderQualityButton(quality) {
  setText('btn-quality', `Calidad: ${quality === 'low' ? 'Baja' : 'Alta'}`);
}

/** Invalida la caché (al cambiar de capítulo o de partida). */
export function resetHudCache() {
  for (const k of Object.keys(cache)) delete cache[k];
}
