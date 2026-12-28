// Pantallas modales: título, introducción, diálogo, transición, derrota, final y pausa.
import {roster,villagers} from '../render/actors.js';
import { esc, mount, modalRootEl, portraitUrl, iconUrl, fullName } from './dom.js';
import { FAMILIES, TAG_INFO, ARENAS, MINIGAMES, GATE_SPOTS, TIMELINE } from '../data.js';
import { activeMembers, memberStats, canOpenGate, currentObjectiveText, netWorth } from '../progression.js';

export function openDialogue({ name, role = '', sheet = null, glyph = '▤', lines, finalLabel = 'Continuar' }, onDone) {
  const root = modalRootEl();
  let i = 0;
  const draw = () => {
    const isLast = i === lines.length - 1;
    const avatar = sheet
      ? `<div class="npc-avatar" style="background-image:url('${portraitUrl(roster[villagers[sheet]]?.id||'tomas')}')"></div>`
      : `<div class="npc-avatar glyph" aria-hidden="true">${glyph}</div>`;
    const dots = lines.length > 1
      ? `<span class="dialogue-dots">${lines.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span>`
      : '';
    root.className = 'modal-root dialogue-mode';
    root.innerHTML = `<div class="dialogue-box" role="document">${avatar}<div class="dialogue-copy">
      <div class="dialogue-name">${esc(name)}</div>
      <div class="dialogue-role">${esc(role)}</div>
      <p class="dialogue-text">${esc(lines[i])}</p>
      <div class="dialogue-foot">${dots}<button class="btn primary small" type="button" data-dialogue-next>${isLast ? esc(finalLabel) : 'Siguiente'} ▸</button></div>
    </div></div>`;
    const btn = root.querySelector('[data-dialogue-next]');
    btn.addEventListener('click', () => {
      if (i < lines.length - 1) { i += 1; draw(); }
      else { btn.disabled = true; onDone(); }
    });
    btn.focus({ preventScroll: true });
  };
  draw();
}

// ------------------------------------------------------------------ transición y relevo generacional
export function renderTransition({ state, entry, family, banked = 0, minigame = null, next, canPass, forced, preview, currentGen, onContinue }) {
  const bonus = minigame?.bonus || 0;
  const bonusLine = minigame
    ? `<div class="record-row"><span>Reto «${esc(MINIGAMES[entry.minigame]?.title || 'contextual')}»</span><strong class="${minigame.passed ? 'gain' : ''}">${minigame.passed ? `+${bonus} solarios · +1 saber` : 'sin bonificación'}</strong></div>`
    : '';
  let legacy = '';
  if (next) {
    if (canPass) {
      const cur = currentGen.map((m) => `<div class="gen-person"><img src="${portraitUrl(m.id)}" alt="" /><div><strong>${esc(fullName(m))}</strong><small>${m.age} años en ${next.yearNumeric} · ${esc(TAG_INFO[m.primary].label)}</small></div></div>`).join('');
      const nxt = preview.map((m) => `<div class="gen-person"><img src="${portraitUrl(m.id)}" alt="" /><div><strong>${esc(fullName(m))}</strong><small>${m.age} años · ${esc(m.role)}</small></div></div>`).join('');
      legacy = `<div class="legacy-panel">
        <h3>El legado pasa de mano</h3>
        <div class="gen-label">Generación actual · rumbo a ${esc(next.year)}</div>
        <div class="gen-row">${cur}</div>
        <div class="gen-label">Siguiente generación</div>
        <div class="gen-row">${nxt}</div>
        <p class="legacy-note ${forced ? 'forced' : ''}">${forced
          ? 'La generación mayor cede la administración. Puedes volver a jugar con ella pulsando R.'
          : 'El relevo conserva los bienes, las deudas y los vínculos. Pulsa R para alternar generaciones.'}</p>
        <label style="display:flex;gap:8px;align-items:center;margin-top:9px;font-size:13px;color:#fbeed6;cursor:pointer;line-height:1.4">
          <input type="checkbox" id="pass-toggle" ${forced ? 'checked disabled' : ''} style="width:18px;height:18px;flex:0 0 auto;accent-color:#e9b65d" />
          <span>${forced ? 'Relevo forzado: la siguiente generación asume el mando' : `Pasar el testigo a la generación de ${esc(preview.map((m) => m.name).join(', '))}`}</span>
        </label>
      </div>`;
    } else if (preview.length) {
      legacy = `<div class="legacy-panel"><h3>Relevo generacional</h3><p class="legacy-note">La siguiente generación (${esc(preview.map((m) => m.birth>next.yearNumeric ? m.name+' · nace en '+m.birth : `${m.name}, ${m.age} años en ${next.yearNumeric}`).join(' · '))}) tomará el testigo cuando algún miembro actual cumpla 60 años. Por ahora continúa ${esc(currentGen.map((m) => `${m.name} (${m.age})`).join(', '))}.</p></div>`;
    } else {
      legacy = `<div class="legacy-panel"><h3>Tercera generación</h3><p class="legacy-note">La familia ya camina con su tercera generación. El legado construido se mantiene para el tramo final.</p></div>`;
    }
  }
  const root = mount(`<div class="card transition-card" style="--accent:${family.color}">
    <div class="card-eyebrow">${entry.kind === 'chapter' ? 'Capítulo ' + entry.chapter + ' completado' : 'Interludio completado'} · ${esc(family.name)}</div>
    <h2>${esc(entry.title)}</h2>
    <p style="font-family:var(--serif);font-style:italic;color:#f1d7a8">${esc(entry.dialogueAfter)}</p>
    <div class="legacy-panel" style="margin-top:10px">
      <h3 style="margin-top:0">Registro de la familia · ${esc(entry.year)}</h3>
      ${entry.kind === 'chapter' ? `<div class="record-row"><span>Botín del intento consolidado</span><strong class="gain">+${banked} solarios</strong></div>` : ''}
      ${bonusLine}
      <div class="record-row"><span>Efectivo consolidado</span><strong>${state.cash} solarios</strong></div>
      <div class="record-row"><span>Deuda familiar</span><strong>${state.debt} solarios</strong></div>
      <div class="record-row"><span>Patrimonio neto</span><strong>${netWorth(state)} solarios</strong></div>
      <div class="record-row"><span>Bienes heredados</span><strong>${esc(family.home.name)} + ${esc(family.business.name)}</strong></div>
      <div class="record-row"><span>Redes y conocimiento</span><strong>${state.relations} contactos · ${state.knowledge} saber</strong></div>
      <div class="record-row"><span>Derrotas / relevos</span><strong>${state.defeats} · ${state.heirlooms}</strong></div>
    </div>
    ${next&&state.cash>=5&&state.lastInvestment!==state.index?'<label><input type="checkbox" id="invest"> Invertir 5 solarios en el negocio familiar · +1 contacto</label>':''}
    ${legacy}
    <div class="card-actions"><button class="btn primary" type="button" id="btn-next">${next ? `Comenzar ${esc(next.kind === 'interlude' ? 'interludio' : 'capítulo ' + next.chapter)} · ${esc(next.year)} ▸` : 'Ver el cierre del recorrido ▸'}</button></div>
  </div>`);
  const btn = root.querySelector('#btn-next');
  btn.addEventListener('click', () => {
    const tg = root.querySelector('#pass-toggle');
    onContinue(!!(tg && tg.checked),root.querySelector('#invest')?.checked);
  });
  btn.focus({ preventScroll: true });
}

// ------------------------------------------------------------------ derrota
export function renderDefeat({ state, family, lost, onRegroup, onTitle }) {
  const root=mount(`<section><h2>La familia se reagrupa</h2>
    <div>${activeMembers(state).map(m=>`<img src="${portraitUrl(m.id)}" alt="${esc(m.name)}">`).join('')}</div>
    <p>Botín sin consolidar perdido · ${lost} solarios</p>
    <p>Patrimonio intacto · ${netWorth(state)} solarios</p>
    <button id="btn-defeat-title">Volver al título</button>
    <button class="btn primary" id="btn-regroup">Reintentar ▸</button></section>`,'field reunion');
  root.querySelector('#btn-regroup').addEventListener('click', onRegroup);
  root.querySelector('#btn-defeat-title').addEventListener('click', onTitle);
  root.querySelector('#btn-regroup').focus({ preventScroll: true });
}

// ------------------------------------------------------------------ final del recorrido
export function renderEnding({ state, family, onStay, onArchive, onTitle }) {
  const root = mount(`<div class="card ending-card">
    <div class="card-eyebrow">Fin del recorrido · 2026</div>
    <h2>${esc(family.name)}: una memoria que se hereda</h2>
    <p>En la última guardia, la radio por fin recibe respuesta. Alguien pregunta quién guardará las cintas. En casa ya les hicieron sitio junto al primer registro de 1965.</p>
    <p>Epílogo ficticio · Protección civil en La Habana</p>
    <div class="ending-stats">
      <div class="ending-stat"><strong>${netWorth(state)}</strong><span>Patrimonio neto</span></div>
      <div class="ending-stat"><strong>${state.cash}</strong><span>Solarios consolidados</span></div>
      <div class="ending-stat"><strong>${state.knowledge}</strong><span>Conocimiento</span></div>
      <div class="ending-stat"><strong>${state.heirlooms}</strong><span>Relevos generacionales</span></div>
      <div class="ending-stat"><strong>${state.completed.length}/${TIMELINE.length}</strong><span>Entradas completadas</span></div>
      <div class="ending-stat"><strong>${state.defeats}</strong><span>Derrotas sin perder patrimonio</span></div>
      <div class="ending-stat"><strong>${Object.values(state.minigameResults).filter((r) => r.passed).length}</strong><span>Retos superados</span></div>
      <div class="ending-stat"><strong>${state.relations}</strong><span>Redes de contacto</span></div>
    </div>
    <p class="muted">Puedes quedarte recorriendo la plaza, revisar el archivo o volver al título para empezar con otra familia.</p>
    <div class="card-actions"><button class="btn ghost" type="button" id="btn-end-title">Volver al título</button><button class="btn" type="button" id="btn-end-archive">▤ Archivo</button><button class="btn primary" type="button" id="btn-end-stay">Seguir en la ciudad ▸</button></div>
  </div>`);
  root.querySelector('#btn-end-title').addEventListener('click', onTitle);
  root.querySelector('#btn-end-archive').addEventListener('click', onArchive);
  root.querySelector('#btn-end-stay').addEventListener('click', onStay);
  root.querySelector('#btn-end-stay').focus({ preventScroll: true });
}

// ------------------------------------------------------------------ pausa
export function renderPause({ onErrand,reduceMotion,onMotion, state, onResume, onArchive, onTitle }) {
  const f = FAMILIES.find((x) => x.id === state.familyId);
  const entry = TIMELINE[state.index];
  const root = mount(`<div class="card" style="--accent:${f.color};width:min(560px,96vw)">
    <div class="card-eyebrow">Pausa</div>
    <h2>${esc(entry.title)}</h2>
    <p class="muted">${esc(entry.dateLabel)} · ${esc(f.name)} · ${esc(currentObjectiveText(state))}</p>
    <div class="legacy-panel">
      <div class="record-row"><span>Efectivo / sin consolidar</span><strong>${state.cash} / +${state.unbanked}</strong></div>
      <div class="record-row"><span>Patrimonio neto</span><strong>${netWorth(state)}</strong></div>
      <div class="record-row"><span>Derrotas</span><strong>${state.defeats}</strong></div>
    </div>
    <label><input type="checkbox" id="reduce-motion" ${reduceMotion?'checked':''}> Desactivar sacudidas de cámara</label>
    <details><summary>Controles</summary>
    <div class="help-keys">
      <kbd>WASD</kbd><span>o flechas: mover al familiar activo</span>
      <kbd>J</kbd><span>o clic en el suelo: atacar en combo de tres golpes hacia ese punto</span>
      <kbd>Espacio</kbd><span>esquivar con invulnerabilidad breve</span>
      <kbd>K</kbd><span>o Q: habilidad propia del familiar activo</span>
      <kbd>E</kbd><span>o F: interactuar con contactos, reliquias, puertas y placas</span>
      <kbd>1 2 3</kbd><span>cambiar de familiar (cada uno tiene su habilidad)</span>
      <kbd>G</kbd><span>o minimapa para caminar al objetivo. Moverse cancela la ruta.</span>
      <kbd>H</kbd><span>Encargo familiar en el sur</span>
      <kbd>R</kbd><span>alternar generaciones tras un relevo</span>
      <kbd>Esc</kbd><span>pausa</span>
    </div></details>
    <div class="card-actions"><button class="btn ghost" type="button" id="visit" ${state.flags.errand?"hidden":""}>Encargo familiar</button><button class="btn" id="btn-pause-title">Volver al título</button><button class="btn" type="button" id="btn-pause-archive">▤ Archivo</button><button class="btn primary" type="button" id="btn-pause-resume">Continuar ▸</button></div>
  </div>`);
  root.querySelector('#reduce-motion').onchange=e=>onMotion(e.target.checked);
  root.querySelector('#visit').onclick=onErrand;
  root.querySelector('#btn-pause-resume').addEventListener('click', onResume);
  root.querySelector('#btn-pause-archive').addEventListener('click', onArchive);
  root.querySelector('#btn-pause-title').addEventListener('click', onTitle);
  root.querySelector('#btn-pause-resume').focus({ preventScroll: true });
}
