// Lógica pura de campaña, legado y derrota. Sin DOM: se prueba en Node.
import { FAMILIES, ARENAS, TIMELINE, GATE_SPOTS, MINIGAMES } from './data.js';

export const SAVE_KEY = 'escudo-caribe-hd2d-v2';
export const PASS_AGE = 60;
export const FORCE_PASS_AGE = 78;

export function getFamily(familyId) {
  return FAMILIES.find((f) => f.id === familyId) || null;
}

export function getEntry(index = 0) {
  return TIMELINE[Math.max(0, Math.min(TIMELINE.length - 1, index))];
}

export function createGame(familyId) {
  const family = getFamily(familyId);
  if (!family) throw new Error(`Familia desconocida: ${familyId}`);
  const entry = TIMELINE[0];
  const state = {
    version: 2,
    familyId,
    index: 0,
    year: entry.yearNumeric,
    genIndex: 0,
    activeSlot: 0,
    stage: entry.kind === 'interlude' ? 'talk' : 'talk',
    completed: [],
    flags: emptyFlags(entry),
    cash: family.cash,
    debt: family.debt,
    relations: family.relations,
    knowledge: family.knowledge,
    heirlooms: 0,
    unbanked: 0,
    defeats: 0,
    minigameResults: {},
    history: [{ year: entry.yearNumeric, kind: 'start', text: `${family.name} comienza su recorrido en ${entry.year}. Patrimonio inicial: ${family.home.name}, ${family.business.name}, ${family.cash} solarios y ${family.debt} de deuda.` }],
  };
  return state;
}

export function emptyFlags(entry = getEntry(0)) {
  return {
    talked: false,
    dialogueDone: false,
    relic: false,
    gateOpen: !entry.kind || entry.kind === 'interlude',
    marks: [],
  };
}

export function getCurrent(state) {
  return getEntry(state.index);
}

export function getFamilyState(state) {
  const family = getFamily(state.familyId);
  if (!family) throw new Error(`Partida con familia inválida: ${state.familyId}`);
  if(!state.invested) return family;
  return {...family,business:{...family.business,value:family.business.value+state.invested}};
}

export function invest(state){
  if(state.stage!=='transition'||state.cash<5||state.lastInvestment===state.index)return false;
  state.cash-=5;
  state.invested=(state.invested||0)+5;
  state.lastInvestment=state.index;
  state.relations++;
  state.history.push({year:state.year,kind:'investment',text:'Cinco solarios en el negocio familiar. Un contacto nuevo.'});
  return true;
}

export function ageOf(member, year) {
  return Math.max(0, year - member.birth);
}

/** Miembros de una generación, con edad calculada al año en curso. */
export function generationMembers(state, genIndex = state.genIndex) {
  const family = getFamilyState(state);
  const year = state.year;
  const gen = family.generations[genIndex] || [];
  return gen.map((m, slot) => ({
    ...m,
    slot,
    age: ageOf(m, year),
    primary: m.tags[0],
    secondary: m.tags[1],
    skill: m.tags[0],
  }));
}

export function activeMembers(state) {
  const gi=state.playingGeneration;
  return generationMembers(state, Number.isInteger(gi)&&gi>=0&&gi<=state.genIndex ? gi : state.genIndex);
}

// El relevo patrimonial no retira a quienes siguen en la familia.
export function cycleGeneration(state){
  const current=state.playingGeneration ?? state.genIndex;
  state.playingGeneration=(current+1)%(state.genIndex+1);
  state.activeSlot=0;
  return activeMember(state);
}

export function activeMember(state) {
  const list = activeMembers(state);
  return list[Math.max(0, Math.min(list.length - 1, state.activeSlot))];
}

export function switchMember(state, slot) {
  const list = activeMembers(state);
  if (slot < 0 || slot >= list.length) return null;
  state.activeSlot = slot;
  return list[slot];
}

/** Estadísticas de combate derivadas de la familia y la etiqueta primaria. */
export function memberStats(state, member) {
  const family = getFamilyState(state);
  const baseHp = 5 + (family.special.hp || 0) + (member.primary === 'fuerza' ? 1 : 0);
  const atk = 1 + (member.primary === 'fuerza' ? 0.15 : member.primary === 'tecnica' ? 0.08 : 0);
  const speed = 4.9 + (member.primary === 'tecnica' ? 0.35 : member.secondary === 'tecnica' ? 0.15 : 0);
  return { hp: baseHp, atk, speed, cooldown: memberStatsCooldown(member) };
}

function memberStatsCooldown(member) {
  return member.primary === 'archivo' || member.primary === 'negociacion' ? 0.9 : 1;
}

export function passiveOf(state) {
  const family = getFamilyState(state);
  return { ...family.special, hint: !!family.special.hint };
}

export function addLoot(state, baseAmount) {
  const family = getFamilyState(state);
  const amount = Math.max(1, Math.round(baseAmount * family.special.lootMult));
  state.unbanked += amount;
  return amount;
}

/** Consolida el botín del intento en el patrimonio familiar. */
export function bankLoot(state) {
  const amount = state.unbanked;
  state.cash += amount;
  state.unbanked = 0;
  return amount;
}

export function netWorth(state) {
  const family = getFamilyState(state);
  return state.cash + family.home.value + family.business.value - state.debt;
}

/** Derrota: solo se pierde el botín sin consolidar de este intento. */
export function applyDefeat(state) {
  const lost = state.unbanked;
  state.unbanked = 0;
  state.defeats += 1;
  state.history.push({ year: state.year, kind: 'defeat', text: `El equipo se reagrupó en la plaza. Solo se perdió el botín sin consolidar de este intento (${lost} solarios). Campaña, patrimonio y familiares quedan intactos.` });
  return { lost };
}

/** El miembro activo abre la puerta si su etiqueta coincide con la requerida. */
export function canOpenGate(entry, member) {
  if (!entry || entry.kind === 'interlude') return true;
  return !!member && member.tags.includes(entry.gateSkill);
}

export function openGate(state, member) {
  const entry = getCurrent(state);
  if (!canOpenGate(entry, member)) return false;
  state.flags.gateOpen = true;
  return true;
}

/**
 * Cierra el capítulo: consolida el botín y registra la entrada.
 * Los interludios no tienen botín de combate ni minijuego.
 */
export function completeEntry(state, member) {
  const entry = getCurrent(state);
  if (state.completed.includes(entry.id)) return { already: true, banked: 0 };
  if (entry.kind === 'chapter') {
    if (!state.flags.gateOpen) return { ok: false, reason: 'La puerta de habilidad sigue cerrada.' };
    if (!state.flags.relic) return { ok: false, reason: 'Falta recuperar el objetivo del capítulo.' };
  } else if (state.flags.marks.length < (entry.marks?.length || 0)) {
    return { ok: false, reason: 'Faltan visitar las placas de memoria.' };
  }
  const banked = entry.kind === 'chapter' ? bankLoot(state) : 0;
  state.completed.push(entry.id);
  state.stage = entry.kind === 'chapter' ? 'minigame' : 'transition';
  state.history.push({ year: state.year, kind: 'complete', text: `${entry.kind === 'interlude' ? 'Interludio' : 'Capítulo ' + entry.chapter} completado: ${entry.title}.${banked ? ` Botín consolidado: +${banked} solarios.` : ''}` });
  return { ok: true, banked };
}

/** Corrige un minijuego contextual. No modula el botín ya consolidado. */
export function scoreMinigame(state, minigameId, passed) {
  const entry = getCurrent(state);
  const already = state.minigameResults[entry.id]?.passed;
  if (!state.minigameResults[entry.id]) state.minigameResults[entry.id] = { passed: !!passed, attempts: 0, rewarded: false };
  const res = state.minigameResults[entry.id];
  if (!passed) {
    res.attempts += 1;
    res.passed = false;
    return { passed: false, bonus: 0 };
  }
  res.attempts += 1;
  res.passed = true;
  if (!res.rewarded && !already) {
    res.rewarded = true;
    const bonus = MINIGAMES[minigameId]?.xp || 5;
    // El bonus del reto se suma al efectivo consolidado (no es botín de combate).
    state.cash += bonus;
    state.knowledge += 1;
    state.history.push({ year: state.year, kind: 'minigame', text: `Reto superado: ${MINIGAMES[minigameId]?.title || entry.title}. +${bonus} solarios al fondo familiar, +1 conocimiento.` });
    return { passed: true, bonus };
  }
  return { passed: true, bonus: 0 };
}

export function nextEntry(state) {
  return TIMELINE[state.index + 1] || null;
}

export function canPassGeneration(state, targetYear = nextEntry(state)?.yearNumeric ?? state.year) {
  const family = getFamilyState(state);
  if (state.genIndex >= family.generations.length - 1) return false;
  const gens = family.generations[state.genIndex];
  return Math.max(...gens.map((m) => ageOf(m, targetYear))) >= PASS_AGE;
}

export function willForcePass(state, targetYear) {
  if (!canPassGeneration(state, targetYear)) return false;
  const gens = getFamilyState(state).generations[state.genIndex];
  return gens.every((m) => ageOf(m, targetYear) >= FORCE_PASS_AGE);
}

export function nextGenerationPreview(state, targetYear = nextEntry(state)?.yearNumeric ?? state.year) {
  const family = getFamilyState(state);
  const genIndex = state.genIndex + 1;
  if (genIndex >= family.generations.length) return [];
  return family.generations[genIndex].map((m, slot) => ({
    ...m, slot, age: ageOf(m, targetYear), primary: m.tags[0], secondary: m.tags[1],
  }));
}

/**
 * Pasa el testigo a la siguiente generación. Bienes, negocio, deudas, redes y
 * conocimiento permanecen en la familia; no se pierde patrimonio.
 */
export function passGeneration(state, targetYear = state.year) {
  const family = getFamilyState(state);
  if (state.genIndex >= family.generations.length - 1) return { ok: false, reason: 'No hay más generaciones en esta demo.' };
  const from = family.generations[state.genIndex];
  const to = family.generations[state.genIndex + 1];
  const before = netWorth(state);
  state.genIndex += 1;
  delete state.playingGeneration;
  state.activeSlot = 0;
  state.heirlooms += 1;
  state.year = targetYear;
  const after = netWorth(state);
  state.history.push({
    year: targetYear,
    kind: 'legacy',
    text: `Relevo generacional: ${from.map((m) => `${m.name} ${m.surname}`).join(', ')} pasan el testigo a ${to.map((m) => m.name).join(', ')}. Heredan ${family.home.name}, ${family.business.name}, ${state.cash} solarios, ${state.debt} de deuda, redes y conocimiento. Patrimonio neto: ${before} → ${after}.`,
  });
  return { ok: true, from: from.map((m) => m.id), to: to.map((m) => m.id), netWorth: after };
}

/**
 * Avanza en la cronología. Aplica envejecimiento (las edades se derivan del año)
 * y, si procede, el relevo generacional elegido o forzado por edad avanzada.
 */
export function advanceEntry(state, { pass = false } = {}) {
  const next = nextEntry(state);
  if (!next) return { done: true, campaignComplete: true };
  const targetYear = next.yearNumeric;
  let legacy = null;
  const forced = willForcePass(state, targetYear);
  if ((pass || forced) && canPassGeneration(state, targetYear)) {
    legacy = { ...passGeneration(state, targetYear), forced };
  }
  state.index += 1;
  state.year = targetYear;
  state.stage = 'talk';
  state.flags = emptyFlags(next);
  if (legacy) state.flags.legacyNotice = legacy;
  return { done: false, entry: next, legacy, forced };
}

export function currentObjectiveText(state) {
  const entry = getCurrent(state);
  const flags = state.flags || {};
  if (entry.kind === 'interlude') {
    if (!flags.dialogueDone) return entry.objective;
    return `Visita las placas de memoria (${flags.marks?.length || 0}/${entry.marks.length}) y vuelve con ${entry.npcName}`;
  }
  if (!flags.dialogueDone) return entry.objective;
  if (!flags.relic) return `Recupera ${entry.relicName} · ${ARENAS[entry.arena].label.toLowerCase()}`;
  if (!flags.gateOpen) {
    const gate = GATE_SPOTS[entry.gate];
    return `Abre ${gate.name} (requiere ${entry.gateSkill})`;
  }
  return `Lleva el registro a la mesa de la memoria y consolida el botín`;
}

export function serialize(state) {
  return JSON.stringify(state);
}

export function deserialize(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 2) return null;
    if (!getFamily(parsed.familyId) || !TIMELINE[parsed.index]) return null;
    if (!Array.isArray(parsed.completed) || typeof parsed.cash !== 'number') return null;
    return { ...createGame(parsed.familyId), ...parsed, flags: { ...emptyFlags(getEntry(parsed.index)), ...(parsed.flags || {}) } };
  } catch {
    return null;
  }
}

export function saveGame(state, storage = globalThis.localStorage) {
  if (!storage) return false;
  try { storage.setItem(SAVE_KEY, serialize(state)); return true; } catch { return false; }
}

export function loadSaved(storage = globalThis.localStorage) {
  if (!storage) return null;
  try { return deserialize(storage.getItem(SAVE_KEY)); } catch { return null; }
}

export function clearSave(storage = globalThis.localStorage) {
  if (!storage) return;
  try { storage.removeItem(SAVE_KEY); } catch { /* sin almacenamiento */ }
}
