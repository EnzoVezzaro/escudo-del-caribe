const qaClock=new URLSearchParams(location.search).get('escudoClock')==='step';
import {voyage} from './voyage.js';
let sea=null,activity=null;
function startSea(done,back){
  setMode('sea');
  HUD.showHud(false);
  sea=voyage(world,()=>{sea=null;done()},()=>{sea=null;back()});
}
import {routeTo} from './routes.js';
import {sample,report} from './metrics.js';
import {encargos,MEMORIAL_SPOT} from './data.js';
let route=[], lastDistance=Infinity, stuck=0, bootMs, switchTime=0, changeTime=0;
function guide(ev,extra=false){
  if(mode!=='play') return;
  const e=P.getCurrent(state), f=state.flags;
  const goal=extra?world.errand:!f.dialogueDone ? world.npcInfo : e.kind==='interlude' ? (e.marks.find((_,i)=>!f.marks.includes(i)) || world.npcInfo) :
    !f.relic ? world.relicPos : !f.gateOpen ? GATE_SPOTS[e.gate] : MEMORIAL_SPOT;
  if(!goal) return;
  route=routeTo(world.player,goal,(x,z)=>world.canStand(x,z,0.35),1.42);
  if(!route) {route=[]; showToast('Prueba a rodear el obstáculo','warn');}
  else if(!route.length) showToast('Ya estás cerca · pulsa E');
  lastDistance=Infinity; stuck=0;
}
// Escudo del Caribe — entrada de la demo HD-2D: orquesta mundo, campaña, HUD, modales e input.
import { World } from './world.js';
import { FAMILIES, TAG_INFO, ARENAS, MINIGAMES, GATE_SPOTS, TIMELINE, NPCS } from './data.js';
import * as P from './progression.js';
import { showToast, bossQuote, isCoarsePointer, unmount } from './ui/dom.js';
import {lineup} from './render/lineup.js';
import {renderTitle} from './ui/title.js';
let drawCast,choice=0;
import { openDialogue, renderTransition, renderDefeat, renderEnding, renderPause } from './ui/screens.js';
import { runMinigame } from './ui/minigames.js';
import { openArchive } from './ui/archive.js';
import { drawMinimap } from './ui/minimap.js';
import * as HUD from './ui/hud.js';

const QUALITY_KEY = 'escudo-caribe-hd2d-quality';

const canvas = document.getElementById('game-canvas');
const minimapCanvas = document.getElementById('minimap');

let world = null;
let state = null;
let mode = 'boot';          // title | intro | play | dialogue | mark | minigame | transition | ending | defeat | pause | archive
let nearRef = null;         // último { type, label, index? } de world.near
let enemiesRef = { alive: 0, total: 0 };
let lastHp = null;
let archiveBack = null;     // función para volver desde el archivo a la pantalla que lo abrió
let fpsValue = 60;

const keys = new Set();
const joy = { x: 0, y: 0, active: false, id: null };

// ------------------------------------------------------------------ modos
function rootState(mode){
  document.body.dataset.mode=mode;
  if(mode==='play'||mode==='sea'){
    world.fxLayer.visible=true;
    world.hero.sprite.visible=true;
    for(const e of world.enemies)e.anim.sprite.visible=true;
  }
}
function setMode(next) {
  if(next==='transition'||next==='intro') changeTime=performance.now();
  route=[];
  mode = next;
  world.inDialogue=next==='dialogue'||next==='minigame';
  document.getElementById("modal-root").onkeydown=null;
  rootState(next);
  // Cada cambio de modo cierra el modal anterior; la pantalla nueva se monta justo después.
  unmount();
  const inGame = !!state && next !== 'title';
  HUD.showHud(inGame);
  HUD.renderPrompt(nearRef, next === 'play');
  if (next !== 'play') { keys.clear(); releaseJoy(); }
  else { playStart = performance.now(); }
}

function enemyCounts() {
  const list = (world?.enemies || []).filter((e) => e.state !== 'dead' && e.hp > 0);
  return { alive: list.length, total: world?.waveTotal || list.length };
}

function refreshAll() {
  if (!state) return;
  const entry = P.getCurrent(state);
  HUD.renderChapter(entry);
  HUD.renderObjective(state);
  HUD.renderPills({ state, entry, enemies: enemiesRef });
  HUD.renderParty(state);
  const kin=document.getElementById('kin');
  kin.classList.toggle('hidden',state.genIndex===0);
  kin.textContent='R · Gen. '+((state.playingGeneration??state.genIndex)+1);
  HUD.renderWallet(state);
}

/** Carga en el mundo el capítulo/interludio actual y sincroniza el HUD. */
function beginChapter() {
  const entry = P.getCurrent(state);
  const member = P.activeMember(state);
  HUD.resetHudCache();
  nearRef = null;
  world.errand=encargos[state.familyId];
  world.loadChapter(entry, state.flags, member, P.memberStats(state, member));
  enemiesRef = enemyCounts();
  lastHp = world.hp;
  HUD.renderHearts(world.hp, world.memberStats.hp, false);
  HUD.renderSkill(world.skillInfo());
  refreshAll();
  HUD.renderPrompt(null, false);
}

// ------------------------------------------------------------------ título
function loadBackdrop() {
  if (world.entry) return;
  const tmp = P.createGame(FAMILIES[0].id);
  const m = P.activeMember(tmp);
  world.loadChapter(P.getCurrent(tmp), tmp.flags, m, P.memberStats(tmp, m));
}

function showTitle() {
  state = null;
  nearRef = null;
  lastHp = null;
  HUD.resetHudCache();
  setMode('title');
  loadBackdrop();
  world.city.setTheme('golden');
  world.camera.position.set(18,13,22);
  world.camera.lookAt(0,.3,2);
  world.city.focus(world.camera,null);
  world.fxLayer.visible=false;
  world.hero.sprite.visible=false;
  for(const e of world.enemies)e.anim.sprite.visible=false;
  drawCast??=lineup(world);
  renderTitle({
    select:i=>choice=i,
    saved: P.loadSaved(),
    onSea:()=>startSea(showTitle,showTitle),
    onStart: startFamily,
    onContinue: continueGame,
    onArchive: () => openArchiveScreen(showTitle),
  });
}

function startFamily(familyId) {
  state = P.createGame(familyId);
  P.saveGame(state);
  startEntry({ intro: true });
}

function continueGame(saved) {
  const loaded = saved || P.loadSaved();
  if (!loaded) { showTitle(); return; }
  state = loaded;
  beginChapter();
  if (state.stage === 'minigame') openMinigame();
  else if (state.stage === 'transition') openTransition();
  else if (state.stage === 'ending') openEnding();
  else showIntro();
}

// ------------------------------------------------------------------ entrada: intro, juego, pausa
function startEntry({ intro = true } = {}) {
  const legacy = state.flags.legacyNotice;
  if (legacy) delete state.flags.legacyNotice;
  beginChapter();
  P.saveGame(state);
  if (legacy) {
    const names = P.activeMembers(state).map((m) => m.name).join(', ');
    window.setTimeout(() => {
      if (state) showToast(`Relevo generacional: ${names} asume${P.activeMembers(state).length > 1 ? 'n' : ''} el legado familiar.`, 'gold', 4200);
    }, 450);
  }
  if (intro) showIntro();
  else setMode('play');
}

function showIntro() {
  const entry = P.getCurrent(state);
  changeTime=performance.now();
  setMode('play');
  document.getElementById('toasts').replaceChildren();
  const banner=document.getElementById('arrival');
  banner.replaceChildren();
  const date=document.createElement('b');
  date.textContent=entry.dateLabel+' · '+(entry.chapter?'CAPÍTULO '+entry.chapter:'INTERLUDIO');
  banner.append(date,entry.title);
  banner.getAnimations().forEach(a=>a.cancel());
  banner.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.75},{opacity:0}],{duration:2800});
}

function openPause() {
  if (!state) return;
  P.saveGame(state);
  setMode('pause');
  renderPause({
    state,
    reduceMotion:world.reduceMotion,
    onMotion:value=>{
      world.reduceMotion=value;
      try{localStorage.setItem('escudo-movement',String(value))}catch{}
    },
    onErrand:()=>{resumePlay();guide(null,true)},
    onResume: resumePlay,
    onArchive: () => openArchiveScreen(openPause),
    onTitle: showTitle,
  });
}

function resumePlay() {
  if (!state) { showTitle(); return; }
  playStart = performance.now();
  setMode('play');
}

function openArchiveScreen(reopen) {
  const prev = mode;
  archiveBack = reopen || (() => setMode(prev === 'archive' ? 'play' : prev));
  setMode('archive');
  openArchive({ state, onClose: () => { const back = archiveBack; archiveBack = null; if (back) back(); else showTitle(); } });
}

// ------------------------------------------------------------------ cambio de familiar
function cycleKin(){
  if(!state?.genIndex||mode!=='play')return;
  const member=P.cycleGeneration(state);
  world.setMemberRefill(member,P.memberStats(state,member));
  switchTime=performance.now();
  P.saveGame(state);
  refreshAll();
  showToast(member.name+' · '+member.age+' años · '+member.role);
}

function switchTo(slot) {
  if (!state || mode !== 'play') return;
  if (slot === state.activeSlot) return;
  const prev = P.activeMember(state);
  const member = P.switchMember(state, slot);
  if (!member || (prev && member.id === prev.id)) return;
  switchTime=performance.now();
  world.setMemberRefill(member, P.memberStats(state, member));
  P.saveGame(state);
  refreshAll();
  const tag = TAG_INFO[member.primary];
  showToast(`${member.name} toma el relevo · ${tag.icon} ${tag.skill}`, '', 1900);
  HUD.renderPrompt(nearRef, true);
}

// ------------------------------------------------------------------ eventos del mundo
function onWorldEvent(ev) {
  if (!ev || !ev.type) return;
  if (!state) return;
  switch (ev.type) {
    case 'hp': {
      const beat = lastHp != null && ev.hp < lastHp;
      lastHp = ev.hp;
      HUD.renderHearts(ev.hp, ev.maxHp, beat);
      break;
    }
    case 'near': {
      nearRef = ev.near || null;
      if (mode === 'play') HUD.renderPrompt(nearRef, true);
      break;
    }
    case 'loot': {
      const amount = P.addLoot(state, ev.base);
      showToast(`+${amount} solarios sin consolidar`, 'gold', 1500);
      HUD.renderWallet(state);
      P.saveGame(state);
      break;
    }
    case 'relic': {
      P.saveGame(state);
      refreshAll();
      showToast(`Reliquia recuperada: ${ev.entry?.relicName || 'objetivo del capítulo'}`, 'gold', 2800);
      bossQuote('El registro está a salvo… por ahora', 1900);
      break;
    }
    case 'errand': {
      const task=world.errand;
      if(!P.activeMember(state).tags.includes(task.tag))return showToast('Cambia a alguien con '+TAG_INFO[task.tag].label,'warn');
      if(state.flags.errand)return;
      state.flags.errand=true;
      state.unbanked+=6;
      state.relations++;
      P.saveGame(state);refreshAll();
      showToast(task.name+' · +6 de botín y un contacto','gold');
      break;
    }
    case 'gate': onGate(ev.entry || P.getCurrent(state)); break;
    case 'mark': onMark(ev); break;
    case 'npc': onNpc(ev.entry || P.getCurrent(state)); break;
    case 'memorial': onMemorial(); break;
    case 'defeat': onDefeat(); break;
    case 'notice': showToast(ev.text || '', '', 2600); break;
    case 'skillState': HUD.renderSkill(ev); break;
    case 'skillUsed': HUD.flashSkill(); break;
    case 'enemies': {
      enemiesRef = { alive: ev.alive || 0, total: ev.total ?? enemiesRef.total };
      refreshAll();
      break;
    }
    case 'bossQuote': if (ev.text) bossQuote(ev.text, 2200); break;
    default: break;
  }
}

function onGate(entry) {
  const member = P.activeMember(state);
  if (!P.canOpenGate(entry, member)) {
    const need = TAG_INFO[entry.gateSkill];
    const able = P.activeMembers(state).filter((m) => P.canOpenGate(entry, m)).map((m) => m.name);
    showToast(`La puerta exige ${need.icon} ${need.label}. ${able.length ? `Puede abrirla: ${able.join(' o ')}. Cambia de familiar con 1·2·3.` : 'Ningún miembro de esta generación tiene esa etiqueta.'}`, 'warn', 3800);
    bossQuote(`${need.icon} Se requiere ${need.label}`, 1700);
    return;
  }
  if (P.openGate(state, member)) {
    world.openGateNow();
    P.saveGame(state);
    refreshAll();
    const tag = TAG_INFO[entry.gateSkill];
    showToast(`${member.name} abre la puerta con ${tag.icon} ${tag.label}.`, 'good', 3000);
  }
}

function onMark(ev) {
  setMode('mark');
  openDialogue({
    name: ev.title,
    role: `Placa de memoria · ${ev.count}/${ev.total}`,
    glyph: '▤',
    lines: [ev.text],
    finalLabel: 'Cerrar placa',
  }, () => {
    P.saveGame(state);
    refreshAll();
    setMode('play');
    const entry = P.getCurrent(state);
    if (entry.kind === 'interlude' && state.flags.dialogueDone && state.flags.marks.length >= entry.marks.length) {
      showToast(`Todas las placas leídas. Vuelve con ${world.npcInfo?.name || entry.npcName} para registrar el testimonio.`, 'good', 3800);
    }
  });
}

function npcDialogue(entry, lines, finalLabel, onDone) {
  const info = world.npcInfo || NPCS[entry.npc] || {};
  setMode('dialogue');
  openDialogue({
    name: info.name || entry.npcName || 'Contacto',
    role: info.role || entry.npcRole || '',
    sheet: info.sheet || NPCS[entry.npc]?.sheet || null,
    lines,
    finalLabel,
  }, onDone);
}

function onNpc(entry) {
  const flags = state.flags;
  if (entry.kind === 'interlude') {
    if (!flags.dialogueDone) {
      npcDialogue(entry, entry.npcIntro, 'Continuar', () => {
        flags.talked = true;
        flags.dialogueDone = true;
        world.onFlagsChanged();
        P.saveGame(state);
        refreshAll();
        afterInterludeTalk(entry);
      });
    } else {
      afterInterludeTalk(entry);
    }
    return;
  }
  // Capítulo con combate.
  if (!flags.dialogueDone) {
    npcDialogue(entry, entry.npcIntro, 'Entendido', () => {
      flags.talked = true;
      flags.dialogueDone = true;
      world.onFlagsChanged();
      P.saveGame(state);
      refreshAll();
      setMode('play');

      if (entry.arena == null) return;
    });
    return;
  }
  const arena = ARENAS[entry.arena];
  let line;
  if (!flags.relic) {
    line = `El objetivo sigue en ${arena?.label || 'la plaza'}. Los Ecos del Rumor lo vigilan; esquiva sus embestidas y recoge lo que suelten.`;
  } else if (!flags.gateOpen) {
    const need = TAG_INFO[entry.gateSkill];
    const gs = GATE_SPOTS[entry.gate];
    const able = P.activeMembers(state).filter((m) => P.canOpenGate(entry, m)).map((m) => m.name);
    line = `${gs?.name || 'La puerta'} solo se abre con ${need.icon} ${need.label}. ${able.length ? `Puede abrirla ${able.join(' o ')}: cambia de familiar con 1·2·3.` : 'Nadie en esta generación tiene esa etiqueta.'}`;
  } else {
    line = `Ya tienes ${entry.relicName || 'el registro'} y la puerta está abierta. Lleva el botín a la mesa de la memoria para consolidarlo; si caes antes, solo se pierde lo que aún no has consolidado.`;
  }
  npcDialogue(entry, [line], 'Seguir', () => setMode('play'));
}

function afterInterludeTalk(entry) {
  const flags = state.flags;
  const total = entry.marks?.length || 0;
  const got = flags.marks?.length || 0;
  const info = world.npcInfo || NPCS[entry.npc] || {};
  if (got >= total) {
    npcDialogue(entry, [entry.dialogueAfter || 'El registro queda cerrado.'], 'Cerrar el interludio', () => {
      if (!state.completed.includes(entry.id)) {
        const res = P.completeEntry(state, P.activeMember(state));
        if (!res.ok) { showToast(res.reason || 'Aún falta algo.', 'warn', 3000); setMode('play'); return; }
        state.lastBanked = res.banked || 0;
      }
      state.stage = 'transition';
      P.saveGame(state);
      refreshAll();
      openTransition();
    });
  } else {
    npcDialogue(entry, [`Aún faltan ${total - got} placa${total - got === 1 ? '' : 's'} de memoria por leer en la plaza. Léelas con calma y vuelve; entonces registro tu testimonio.`], 'Seguir explorando', () => {
      P.saveGame(state);
      setMode('play');
    });
  }
  void info;
}

function onMemorial() {
  const member = P.activeMember(state);
  const res = P.completeEntry(state, member);
  if (res.already) {
    if (state.stage === 'minigame') openMinigame();
    else if (state.stage === 'transition') openTransition();
    else setMode('play');
    return;
  }
  if (!res.ok) {
    showToast(res.reason || 'Aún no puedes consolidar el botín.', 'warn', 3200);
    bossQuote('La mesa aún no puede cerrar el registro', 1700);
    return;
  }
  state.lastBanked = res.banked;
  P.saveGame(state);
  refreshAll();
  showToast(`Botín consolidado: +${res.banked} solarios`, 'good', 3200);
  bossQuote('La mesa de la memoria guarda lo que ocurrió', 1900);
  openMinigame();
}

// ------------------------------------------------------------------ minijuego y transición
function openMinigame() {
  const entry = P.getCurrent(state);
  const mg = MINIGAMES[entry.minigame];
  if (!mg) { state.stage = 'transition'; P.saveGame(state); openTransition(); return; }
  setMode('minigame');
  const hintAllowed = !!P.passiveOf(state).hint;
  activity=runMinigame(mg, { hintAllowed,world }, (passed) => {
    activity=null;
    const res = P.scoreMinigame(state, entry.minigame, passed);
    state.stage = 'transition';
    P.saveGame(state);
    refreshAll();
    if (passed) showToast(`Reto superado: +${res.bonus || 0} solarios al fondo familiar y +1 conocimiento.`, 'good', 3400);
    else showToast('Dejas el reto sin bonificación. El botín del capítulo ya está consolidado.', '', 3200);
    openTransition();
  });
}

function openTransition() {
  const entry = P.getCurrent(state);
  const family = P.getFamilyState(state);
  const next = P.nextEntry(state);
  const targetYear = next ? next.yearNumeric : state.year;
  const canPass = next ? P.canPassGeneration(state, targetYear) : false;
  const forced = next ? P.willForcePass(state, targetYear) : false;
  const preview = next ? P.nextGenerationPreview(state, targetYear) : [];
  const currentGen = P.generationMembers(state).map((m) => ({ ...m, age: P.ageOf(m, targetYear) }));
  const r = state.minigameResults?.[entry.id];
  const minigame = r && entry.minigame
    ? { passed: !!r.passed, bonus: r.passed ? (MINIGAMES[entry.minigame]?.xp || 5) : 0 }
    : null;
  setMode('transition');
  renderTransition({
    state, entry, family, banked: state.lastBanked || 0, minigame, next, canPass, forced, preview, currentGen,
    onContinue: (pass,invest) => {
      if(invest&&P.invest(state))P.saveGame(state);
      if (!next) {
        state.stage = 'ending';
        P.saveGame(state);
        refreshAll();
        openEnding();
        return;
      }
      if(entry.id==='m10'&&!state.seaRescue){
        startSea(()=>{
          state.seaRescue=true;
          state.history.push({year:2025,kind:'rescue',text:'Guardia en el canal · Rescate ficticio y testimonio atribuido en la bitácora.'});
          advance(pass);
        },openTransition);
      }else advance(pass);
    },
  });
  function advance(pass){
      const res = P.advanceEntry(state, { pass });
      if (res.campaignComplete) {
        state.stage = 'ending';
        P.saveGame(state);
        refreshAll();
        openEnding();
        return;
      }
      delete state.lastBanked;
      startEntry({ intro: true });
  }
}

// ------------------------------------------------------------------ final y derrota
function openEnding() {
  setMode('ending');
  renderEnding({
    state,
    family: P.getFamilyState(state),
    onStay: () => { setMode('play'); showToast('Puedes seguir recorriendo la plaza. Pulsa Pausa para volver al título o abrir el archivo.', '', 3600); },
    onArchive: () => openArchiveScreen(openEnding),
    onTitle: showTitle,
  });
}

function onDefeat() {
  const res = P.applyDefeat(state);
  P.saveGame(state);
  refreshAll();
  setMode('defeat');
  renderDefeat({
    state,
    family: P.getFamilyState(state),
    lost: res.lost,
    onRegroup: regroup,
    onTitle: showTitle,
  });
}

function regroup() {
  const entry = P.getCurrent(state);
  beginChapter();
  setMode('play');
  showToast(`El equipo se reagrupa en la plaza junto a ${world.npcInfo?.name || entry.npcName}. Solo se perdió el botín sin consolidar.`, 'good', 3800);
}

// ------------------------------------------------------------------ calidad gráfica
function setQuality(q, { announce = false } = {}) {
  const level = q === 'low' ? 'low' : 'high';
  world.setQuality(level);
  HUD.renderQualityButton(level);
  try { localStorage.setItem(QUALITY_KEY, level); } catch { /* sin almacenamiento */ }
  if (announce) showToast(level === 'low' ? 'Calidad ligera: menos sombras y resolución reducida.' : 'Calidad alta: sombras y resolución completas.', '', 2400);
}

// ------------------------------------------------------------------ entrada: teclado, puntero, táctil
const MOVE = {
  w: [0, 1], arrowup: [0, 1],
  s: [0, -1], arrowdown: [0, -1],
  d: [1, 0], arrowright: [1, 0],
  a: [-1, 0], arrowleft: [-1, 0],
};
const JOY_BLOCK = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'space', 'spacebar']);

function readIntent() {
  let ix = 0, iy = 0;
  for (const k of keys) { const m = MOVE[k]; if (m) { ix += m[0]; iy += m[1]; } }
  ix += joy.x;
  iy += -joy.y;
  if (Math.abs(ix) < 0.08) ix = 0;
  if (Math.abs(iy) < 0.08) iy = 0;
  const mag = Math.hypot(ix, iy);
  if (mag > 1) { ix /= mag; iy /= mag; }
  if(mag>0) route=[];
  while(route.length){
    const dx=route[0].x-world.player.x,dz=route[0].z-world.player.z;
    const d=Math.hypot(dx,dz);
    if(d<0.115){route.shift();lastDistance=Infinity;continue;}
    stuck=d>=lastDistance-0.001?stuck+1:0;
    lastDistance=d;
    if(stuck>22){route=[];break;}
    const scale=Math.SQRT1_2/Math.max(d,0.25);
    return {x:(dx-dz)*scale,y:-(dx+dz)*scale};
  }
  return { x: ix, y: iy };
}

function releaseJoy() {
  joy.x = 0; joy.y = 0; joy.active = false; joy.id = null;
  const knob = document.getElementById('joy-knob');
  if (knob) knob.style.transform = 'translate(0px, 0px)';
}

function onKeyDown(ev) {
  if(activity&&!ev.repeat)activity.key(ev.key);
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const k = String(ev.key || '').toLowerCase();
  if (k === 'escape') {
    if (mode === 'play') { ev.preventDefault(); openPause(); }
    else if (mode === 'pause') { ev.preventDefault(); resumePlay(); }
    else if (mode === 'archive' && archiveBack) { ev.preventDefault(); const back = archiveBack; archiveBack = null; back(); }
    return;
  }
  if (mode !== 'play') return;
  if(k==='r'&&!ev.repeat)cycleKin();
  if(k==='h'&&!ev.repeat&&!state.flags.errand)guide(ev,true);
  if(k==='g'&&!ev.repeat) guide();
  if (MOVE[k]) {
    keys.add(k);
    ev.preventDefault();
    return;
  }
  if (JOY_BLOCK.has(k)) { ev.preventDefault(); if (ev.repeat) return; }
  if (ev.repeat) return;
  if (k === ' ' || k === 'space' || k === 'spacebar') world.pressDodge();
  else if (k === 'j') world.pressAttack();
  else if (k === 'k' || k === 'q') world.pressSkill();
  else if (k === 'e' || k === 'f') world.pressInteract();
  else if (k === '1' || k === '2' || k === '3') switchTo(Number(k) - 1);
}

function onKeyUp(ev) {
  keys.delete(String(ev.key || '').toLowerCase());
}

function bindUi() {
  document.getElementById('guide').onclick=guide;
  document.getElementById('kin').onclick=cycleKin;
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => { keys.clear(); releaseJoy(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { keys.clear(); releaseJoy(); } });

  // Ataque con clic o toque directo sobre la ciudad.
  canvas.addEventListener('pointerdown', (ev) => {
    if (mode !== 'play' || ev.button > 0) return;
    world.pointerAttack(ev.clientX, ev.clientY);
  });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  // Joystick táctil.
  const joyEl = document.getElementById('joystick');
  const knob = document.getElementById('joy-knob');
  if (joyEl && knob) {
    const moveKnob = (ev) => {
      const rect = joyEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      const max = Math.max(22, Math.min(rect.width, rect.height) * 0.32);
      let dx = ev.clientX - cx, dy = ev.clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > max) { dx *= max / d; dy *= max / d; }
      knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      joy.x = dx / max; joy.y = dy / max;
    };
    joyEl.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      joy.id = ev.pointerId; joy.active = true;
      try { joyEl.setPointerCapture(ev.pointerId); } catch { /* sin captura */ }
      moveKnob(ev);
    });
    joyEl.addEventListener('pointermove', (ev) => { if (joy.active && ev.pointerId === joy.id) moveKnob(ev); });
    const end = (ev) => { if (ev.pointerId === joy.id) releaseJoy(); };
    joyEl.addEventListener('pointerup', end);
    joyEl.addEventListener('pointercancel', end);
  }

  // Botones táctiles de acción.
  const bindPress = (id, fn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (mode === 'play') fn(); });
  };
  bindPress('btn-attack', () => world.pressAttack());
  bindPress('btn-dodge', () => world.pressDodge());
  bindPress('btn-skill', () => world.pressSkill());
  bindPress('btn-interact', () => world.pressInteract());

  const skillBtn = document.getElementById('skill-btn');
  if (skillBtn) skillBtn.addEventListener('click', () => { if (mode === 'play') world.pressSkill(); });

  const archiveBtn = document.getElementById('btn-archive');
  if (archiveBtn) archiveBtn.addEventListener('click', () => {
    if (!state) return;
    if (mode === 'play' || mode === 'intro') openArchiveScreen(() => setMode('play'));
    else if (mode === 'pause') openArchiveScreen(openPause);
  });
  const pauseBtn = document.getElementById('btn-pause');
  if (pauseBtn) pauseBtn.addEventListener('click', () => { if (mode === 'play') openPause(); else if (mode === 'pause') resumePlay(); });
  const qualityBtn = document.getElementById('btn-quality');
  if (qualityBtn) qualityBtn.addEventListener('click', () => { setQuality(world.quality === 'low' ? 'high' : 'low', { announce: true }); });

  document.body.classList.toggle('touch', isCoarsePointer());
}

// ------------------------------------------------------------------ bucle principal
let lastT = performance.now();
let fpsFrames = 0, fpsTime = 0, lowStreak = 0;
let playStart = performance.now();

function frame(now) {
  requestAnimationFrame(frame);
  if (!world || !world.ready) return;
  const elapsed=now-lastT;
  if(state&&!qaClock) sample(now-changeTime<500?'transition':now-switchTime<400?'switch':mode!=='play'?mode:
    world.fxs.length>=4?'effects':world.player.attackT>0||world.enemies.some(e=>e.hp>0&&Math.hypot(e.x-world.player.x,e.z-world.player.z)<3)?'combat':world.player.moving?'move':'idle',elapsed);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
  lastT = now;

  if(sea){if(!qaClock)sea.update(dt);world.render();return}
  if (state) {
    if (mode === 'play'&&!qaClock) world.update(dt, readIntent());
    else if(activity&&!qaClock)activity.update(dt);
    else if(world.inDialogue)world.updateCamera(dt);
    const npc=world.npcInfo;
    if(mode==='play'&&npc){
      const boss=world.enemies.find(e=>e.kind==='boss'&&e.hp>0);
      const threat=document.getElementById('threat');
      const visible=!!boss&&Math.hypot(boss.x-world.player.x,boss.z-world.player.z)<8;
      if(threat.hidden===visible)threat.hidden=!visible;
      if(visible)threat.firstElementChild.style.transform='scaleX('+boss.hp/boss.maxHp+')';
      const pin=document.getElementById('contact');
      const pos=world.project(npc.x,2.35,npc.z);
      pin.hidden=state.flags.dialogueDone||!pos.visible;
      pin.style.transform='translate('+Math.round(pos.x-12)+'px,'+Math.round(pos.y-24)+'px)';
    }
    world.render();
    if (minimapCanvas && mode==='play' && fpsFrames%3===0) drawMinimap(minimapCanvas, world, state, now / 1000);

    if (mode === 'play') {
      fpsFrames += 1;
      fpsTime += elapsed/1000;
      if (fpsTime >= 0.5) {
        fpsValue = fpsFrames / fpsTime;
        HUD.renderFps(fpsValue, world.quality);
        fpsFrames = 0; fpsTime = 0;
        // Los primeros 2,5 s incluyen la carga del capítulo: no cuentan para degradar la calidad.
        const warmed = now - playStart > 2500;
        if (warmed && fpsValue < 44 && world.quality === 'high') {
          lowStreak += 1;
          if (lowStreak >= 4) {
            lowStreak = 0;
            setQuality('low');
            showToast('Fluidez por debajo de 44 FPS: calidad ligera automática. Puedes volver a Alta con el botón Calidad.', 'warn', 4200);
          }
        } else if (fpsValue >= 50 || !warmed) {
          lowStreak = 0;
        }
      }
    } else {
      fpsFrames = 0; fpsTime = 0;
    }
  } else {
    world.city.update(dt);world.render();
    if(mode==="title")drawCast(choice,now);
  }
}

// La ruta de prueba puede avanzar el reloj sin alterar física, botín o colisiones.
globalThis.__OHMYGAME_PLAYTEST__ = {
  ...(qaClock?{step(ms){
    const phase=mode;
    for(let i=0;i<Math.min(900,ms*.06)&&mode===phase;i++){
      if(sea)sea.update(1/60);
      else if(activity)activity.update(1/60);
      else if(mode==='play'){
        const moving=route.length;
        world.update(1/60,readIntent());
        if(moving&&!route.length)break;
      }
    }
    world.render();
  }}:{}),
  snapshot() {
    return {
      market:world?.market?.snapshot(),
      roleSlot:state?P.activeMembers(state).findIndex(m=>P.canOpenGate(P.getCurrent(state),m)):-1,
      sea:sea?.position(),metrics:report(world.renderer),bootMs,route:route.length,mode,
      family: state?.familyId ?? null,
      index: state?.index ?? null,
      entry: state ? P.getCurrent(state).id : null,
      stage: state?.stage ?? null,
      year: state?.year ?? null,
      flags: state ? JSON.parse(JSON.stringify(state.flags)) : null,
      cash: state?.cash ?? 0,
      unbanked: state?.unbanked ?? 0,
      debt: state?.debt ?? 0,
      worth: state ? P.netWorth(state) : 0,
      gen: state?.genIndex ?? 0,
      slot: state?.activeSlot ?? 0,
      completed: state ? [...state.completed] : [],
      player: world?.player ? { x: +world.player.x.toFixed(2), z: +world.player.z.toFixed(2) } : null,
      hp: world?.hp ?? null,
      enemies: world ? world.enemies.filter((e) => e.state !== 'dead' && e.hp > 0).length : 0,
      enemyPos: world ? world.enemies.filter((e) => e.state !== 'dead' && e.hp > 0).map((e) => ({ x: +e.x.toFixed(2), z: +e.z.toFixed(2), hp: e.hp, state: e.state })) : [],
      relicPos: world?.relicPos ? { x: world.relicPos.x, z: world.relicPos.z } : null,
      near: nearRef ? { type: nearRef.type, label: nearRef.label } : null,
    };
  },
};

// ------------------------------------------------------------------ arranque
async function boot() {
  const bootEl = document.getElementById('boot');
  try {
    world = new World(canvas);
    world.onEvent = onWorldEvent;
    await world.init();
    world.reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      const saved=localStorage.getItem('escudo-movement');
      if(saved!==null)world.reduceMotion=saved==='true';
    }catch{}
    let savedQ = 'high';
    try { savedQ = localStorage.getItem(QUALITY_KEY) || 'high'; } catch { /* sin almacenamiento */ }
    world.setQuality(savedQ === 'low' ? 'low' : 'high');
    HUD.initHud({ onSwitch: switchTo });
    bindUi();
    HUD.renderQualityButton(world.quality);
    if (bootEl) bootEl.classList.add('hidden');
    loadBackdrop();
    await world.renderer.compileAsync(world.scene,world.camera);
    world.render();
    showTitle();
    bootMs=performance.now();
    lastT = performance.now();
    requestAnimationFrame(frame);
  } catch (err) {
    console.error('[Escudo del Caribe] Error de arranque:', err);
    if (bootEl) {
      bootEl.classList.remove('hidden');
      bootEl.innerHTML = `<div class="boot-mark">⚓</div><p>No se pudo iniciar la ciudad: ${String(err?.message || err)}</p><p style="font-size:12px;opacity:.7">Recarga la página. Si persiste, comprueba que WebGL esté disponible.</p>`;
    }
  }
}

void TIMELINE;
boot();
