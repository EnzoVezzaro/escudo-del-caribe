// Archivo familiar: patrimonio, genealogía, historial, fuentes, notas editoriales y controles.
import { esc, mount, modalRootEl, portraitUrl } from './dom.js';
import { encargos, FAMILIES, TIMELINE, TAG_INFO, SOURCES, EDITORIAL_NOTES } from '../data.js';
import { getFamily, activeMembers, ageOf, netWorth, getFamilyState } from '../progression.js';

const TABS = [
  ['resumen', 'Legado'],['inventario','Inventario'],
  ['historial', 'Historial'],
  ['fuentes', 'Fuentes'],
  ['notas', 'Notas editoriales'],
  ['controles', 'Controles'],
];

function inventory(state){
  const entries=TIMELINE.filter(e=>e.relicIcon&&(state?.completed.includes(e.id)||(e===TIMELINE[state?.index]&&state.flags.relic)));
  return '<div class="archive-grid">'+(entries.map(e=>`<details class="archive-box"><summary><img width="40" height="40" src="./assets/icons/${esc(e.relicIcon)}.png" alt=""> ${esc(e.relicName)} · ${e.year}</summary><p>${esc(e.brief)}</p></details>`).join('')||'<p>Recupera tu primera reliquia en la plaza.</p>')+'</div>';
}

function resumenTab(state) {
  if (!state) {
    return `<div class="archive-grid">
      <div class="archive-box full"><h4>Cuatro familias, una misma ciudad</h4>
        <p>Elige una familia en la pantalla de título para empezar. Aquí verás su casa, su negocio, su efectivo, su deuda, sus redes y su conocimiento, además de la genealogía viva y el registro de lo ocurrido.</p>
        <p class="muted">La campaña se guarda automáticamente en este navegador después de cada avance. Los Ecos del Rumor son criaturas ficticias: si te derrotan solo pierdes el botín sin consolidar de ese intento.</p></div>
      <div class="archive-box"><h4>Las cuatro familias</h4><ul>${FAMILIES.map((f) => `<li><strong style="color:${f.color}">${esc(f.name)}</strong> — ${esc(f.className)}. ${esc(f.passive)}</li>`).join('')}</ul></div>
      <div class="archive-box"><h4>Recorrido canónico</h4><ul>${TIMELINE.map((e) => `<li><strong>${esc(e.year)}</strong> · ${e.kind === 'interlude' ? 'Interludio' : 'Cap. ' + e.chapter}: ${esc(e.title)}</li>`).join('')}</ul></div>
    </div>`;
  }
  const family = getFamilyState(state);
  const entry = TIMELINE[state.index];
  const members = activeMembers(state);
  const gens = family.generations.map((gen, gi) => {
    const label = gi === 0 ? 'Primera generación' : gi === 1 ? 'Segunda generación' : 'Tercera generación';
    const cur = gi === (state.playingGeneration ?? state.genIndex);
    const rows = gen.map((m) => {
      const ageNow = ageOf(m, state.year);
      const tags = m.tags.map((t) => `${TAG_INFO[t].icon} ${TAG_INFO[t].label}`).join(' · ');
      return `<li><strong>${esc(m.name)} ${esc(m.surname)}</strong>${cur ? ' <span class="pill quiet">activo</span>' : gi < state.genIndex ? ' <span class="pill done">heredado</span>' : ''}<br><span class="muted">${esc(m.role)} · ${m.birth>state.year?'Nace en '+m.birth:ageNow+' años en '+state.year} · ${esc(tags)}</span><br>${esc(m.bio)}</li>`;
    }).join('');
    return `<div class="archive-box"><h4>${label}</h4><ul>${rows}</ul></div>`;
  }).join('');
  const minis = Object.entries(state.minigameResults || {});
  const passedMinis = minis.filter(([, r]) => r.passed).length;
  return `<div class="archive-grid">
    <div class="archive-box"><h4>${esc(family.name)}</h4>
      <p>${esc(family.story)}</p>
      <p>${state.flags.errand?'Encargo cumplido':'H · '+esc(encargos[state.familyId].name)}</p>
      <div class="record-row"><span>Vivienda</span><strong>${esc(family.home.name)} · ${family.home.value}</strong></div>
      <div class="record-row"><span>Negocio</span><strong>${esc(family.business.name)} · ${family.business.value}</strong></div>
      <div class="record-row"><span>Efectivo consolidado</span><strong>${state.cash} solarios</strong></div>
      <div class="record-row"><span>Botín sin consolidar</span><strong>+${state.unbanked}</strong></div>
      <div class="record-row"><span>Deuda familiar</span><strong>${state.debt} solarios</strong></div>
      <div class="record-row"><span>Patrimonio neto</span><strong>${netWorth(state)} solarios</strong></div>
      <div class="record-row"><span>Redes / conocimiento</span><strong>${state.relations} / ${state.knowledge}</strong></div>
      <div class="record-row"><span>Habilidad de familia</span><strong>${esc(family.passive)}</strong></div>
    </div>
    <div class="archive-box"><h4>Momento actual</h4>
      <p>${esc(entry.brief)}</p><div class="record-row"><span>Entrada</span><strong>${esc(entry.id)} · ${esc(entry.year)}</strong></div>
      <div class="record-row"><span>Título</span><strong>${esc(entry.title)}</strong></div>
      <div class="record-row"><span>Avance</span><strong>${state.completed.length}/${TIMELINE.length} completadas</strong></div>
      <div class="record-row"><span>Relevos generacionales</span><strong>${state.heirlooms}</strong></div>
      <div class="record-row"><span>Derrotas (sin pérdida de patrimonio)</span><strong>${state.defeats}</strong></div>
      <div class="record-row"><span>Retos superados</span><strong>${passedMinis}/${Math.max(passedMinis, minis.length)}</strong></div>
      <div class="record-row"><span>Miembros en activo</span><strong>${members.map((m) => `${esc(m.name)} (${m.age})`).join(', ')}</strong></div>
      <p class="muted" style="margin-top:8px">Los miembros jugables son todos los de la generación activa. Cambia entre ellos con 1·2·3 o tocando su tarjeta: cada uno tiene su propia habilidad y puerta.</p>
    </div>
    ${gens}
    <div class="archive-box full"><h4>Cómo se juega</h4>
      <p>70 % aventura y acción: recorre la ciudad, conversa, recupera la reliquia y abre la puerta con la habilidad adecuada. 20 % minijuegos contextuales tras consolidar el botín. 10 % narrativa breve en cada transición. La derrota solo consume el botín sin consolidar del intento; nunca patrimonio ni familiares.</p>
    </div>
  </div>`;
}

function historialTab(state) {
  if (!state) return `<div class="archive-box"><p class="muted">Todavía no hay recorrido. Empieza una familia para escribir su historia.</p></div>`;
  const items = [...state.history].reverse().map((h) => `<li class="${esc(h.kind)}"><strong>${esc(h.year)}</strong>${esc(h.text)}</li>`).join('');
  return `<div class="archive-box"><h4>Registro de la familia ${esc(getFamily(state.familyId)?.short || '')}</h4><ul class="history-list">${items}</ul></div>`;
}

function fuentesTab() {
  return `<div class="archive-box"><h4>Fuentes y lecturas</h4>
    ${SOURCES.map((s) => `<div class="source-item"><strong>${esc(s.name)}</strong>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.url)}</a>` : ''}<span>${esc(s.note)}</span></div>`).join('')}
  </div>`;
}

function notasTab() {
  return `<div class="archive-box"><h4>Notas editoriales</h4><ol class="notes-list">${EDITORIAL_NOTES.map((n) => `<li>${esc(n)}</li>`).join('')}</ol></div>`;
}

function controlesTab() {
  return `<div class="archive-box"><h4>Controles</h4>
    <div class="help-keys">
      <kbd>W A S D</kbd><span>o flechas: mover al familiar activo por la plaza, el muelle y el mercado</span>
      <kbd>J</kbd><span>o clic en el suelo: atacar en combo de tres golpes; el clic orienta el golpe hacia ese punto</span>
      <kbd>Espacio</kbd><span>esquivar con un impulso breve e invulnerabilidad momentánea</span>
      <kbd>K</kbd><span>o Q: habilidad propia del familiar activo (empuje, curación, chispa, sello o tregua)</span>
      <kbd>E</kbd><span>o F: interactuar con contactos, reliquias, puertas, placas y la mesa de la memoria</span>
      <kbd>1 2 3</kbd><span>cambiar de familiar; la puerta de habilidad exige la etiqueta del miembro activo</span>
      <kbd>Esc</kbd><span>pausa o cerrar el archivo</span>
    </div>
    <p class="muted" style="margin-top:8px">En pantalla táctil: joystick a la izquierda; botones de atacar, esquivar, habilidad e interactuar a la derecha. El botón «Calidad» alterna entre sombras altas y modo ligero.</p>
  </div>`;
}

/**
 * Abre el archivo. onClose se llama al pulsar «Cerrar» o Esc (el llamante decide qué pantalla restaurar).
 * Devuelve una función close() para cerrarlo desde fuera.
 */
export function openArchive({ state = null, onClose = null, initialTab = 'resumen' } = {}) {
  const root = modalRootEl();
  let tab = TABS.some((t) => t[0] === initialTab) ? initialTab : 'resumen';

  const draw = () => {
    root.className = 'modal-root';
    const body = tab === 'resumen' ? resumenTab(state)
      : tab === 'inventario' ? inventory(state)
      : tab === 'historial' ? historialTab(state)
      : tab === 'fuentes' ? fuentesTab()
      : tab === 'notas' ? notasTab()
      : controlesTab();
    const who = state ? `<span class="muted">· ${esc(getFamily(state.familyId)?.name || '')} · ${esc(TIMELINE[state.index]?.year || '')}</span>` : '';
    root.innerHTML = `<div class="card archive-card" role="document">
      <div class="card-eyebrow">Archivo · Escudo del Caribe ${who}</div>
      <div class="tabs" role="tablist">${TABS.map(([id, label]) => `<button class="tab-btn ${tab === id ? 'on' : ''}" type="button" role="tab" aria-selected="${tab === id}" data-tab="${id}">${esc(label)}</button>`).join('')}</div>
      <div class="archive-body" style="margin-top:12px">${body}</div>
      <div class="card-actions"><button class="btn primary" type="button" data-archive-close>Cerrar</button></div>
    </div>`;
    root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; draw(); }));
    const close = root.querySelector('[data-archive-close]');
    close.addEventListener('click', () => { if (onClose) onClose(); else closeArchive(); });
    close.focus({ preventScroll: true });
  };

  const closeArchive = () => {
    root.className = 'modal-root hidden';
    root.innerHTML = '';
  };

  draw();
  return closeArchive;
}
