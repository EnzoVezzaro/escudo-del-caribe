// Pruebas de la lógica pura de campaña (sin DOM).
import test from 'node:test';
import assert from 'node:assert/strict';
import { FAMILIES, TIMELINE, MINIGAMES } from '../src/data.js';
import * as P from '../src/progression.js';

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    size: () => map.size,
  };
}

const idx = (id) => TIMELINE.findIndex((e) => e.id === id);
function goto(state, id) {
  state.index = idx(id);
  state.year = TIMELINE[state.index].yearNumeric;
  state.stage = 'talk';
  state.flags = P.emptyFlags(TIMELINE[state.index]);
  return state;
}

test('createGame inicia la campaña con el patrimonio de la familia elegida', () => {
  for (const f of FAMILIES) {
    const s = P.createGame(f.id);
    assert.equal(s.familyId, f.id);
    assert.equal(s.index, 0);
    assert.equal(s.year, 1965);
    assert.equal(s.cash, f.cash);
    assert.equal(s.debt, f.debt);
    assert.equal(s.relations, f.relations);
    assert.equal(s.knowledge, f.knowledge);
    assert.equal(s.unbanked, 0);
    assert.equal(s.genIndex, 0);
    assert.deepEqual(s.completed, []);
    assert.equal(s.flags.talked, false);
    assert.equal(s.flags.gateOpen, false, 'm1 empieza con la puerta cerrada');
    assert.equal(P.netWorth(s), f.cash + f.home.value + f.business.value - f.debt);
    assert.equal(s.history.length, 1);
  }
  assert.throws(() => P.createGame('inexistente'));
});

test('cada familia tiene habilidad propia y estadísticas derivadas por etiqueta', () => {
  const marin = P.createGame('marin');
  const [tomas, lucia, samuel] = P.activeMembers(marin);
  assert.deepEqual([tomas.name, lucia.name, samuel.name], ['Tomás', 'Lucía', 'Samuel']);
  assert.equal(P.memberStats(marin, tomas).hp, 7, 'Marín +1 corazón y fuerza +1');
  assert.equal(P.memberStats(marin, lucia).hp, 6);
  assert.equal(P.memberStats(marin, samuel).hp, 6);
  assert.ok(P.memberStats(marin, tomas).atk > P.memberStats(marin, lucia).atk);
  assert.ok(P.memberStats(marin, samuel).speed > P.memberStats(marin, lucia).speed);

  const montalvo = P.createGame('montalvo');
  assert.equal(P.memberStats(montalvo, P.activeMembers(montalvo)[0]).hp, 5);
  assert.equal(P.passiveOf(montalvo).lootMult, 1.25);
  const duverge = P.createGame('duverge');
  assert.equal(P.memberStats(duverge, P.activeMember(duverge)).hp, 4, 'Duvergé empieza más frágil');
  assert.equal(P.passiveOf(duverge).hint, true, 'Duvergé recibe pistas en los retos');
  assert.equal(P.passiveOf(marin).hint, false);
});

test('switchMember cambia el miembro activo y rechaza índices inválidos', () => {
  const s = P.createGame('montalvo');
  assert.equal(P.activeMember(s).name, 'Valentina');
  assert.equal(P.switchMember(s, 2).name, 'Camila');
  assert.equal(s.activeSlot, 2);
  assert.equal(P.activeMember(s).name, 'Camila');
  assert.equal(P.switchMember(s, 5), null);
  assert.equal(P.switchMember(s, -1), null);
  assert.equal(P.activeMember(s).name, 'Camila');
});

test('addLoot aplica el multiplicador familiar y bankLoot consolida en efectivo', () => {
  const marin = P.createGame('marin');
  assert.equal(P.addLoot(marin, 7), 7);
  assert.equal(P.addLoot(marin, 5), 5);
  assert.equal(marin.unbanked, 12);
  assert.equal(marin.cash, 14, 'el botín no es efectivo hasta consolidarse');
  assert.equal(P.bankLoot(marin), 12);
  assert.equal(marin.cash, 26);
  assert.equal(marin.unbanked, 0);
  assert.equal(P.bankLoot(marin), 0);

  const montalvo = P.createGame('montalvo');
  const before = montalvo.cash;
  const amount = P.addLoot(montalvo, 10);
  assert.equal(amount, 13, 'Montalvo: +25 % redondeado');
  P.bankLoot(montalvo);
  assert.equal(montalvo.cash, before + 13);
});

test('la derrota solo pierde el botín sin consolidar: campaña, patrimonio y familiares intactos', () => {
  const s = P.createGame('marin');
  s.flags.dialogueDone = true;
  s.flags.relic = true;
  s.completed.push('m1');
  P.addLoot(s, 9);            // +9 sin consolidar
  P.bankLoot(s);              // consolidado
  P.addLoot(s, 11);           // +11 sin consolidar, se perderá
  const cash = s.cash, debt = s.debt, worth = P.netWorth(s), rel = s.relations, know = s.knowledge;
  const familyBefore = P.activeMembers(s).map((m) => m.id);
  const res = P.applyDefeat(s);
  assert.equal(res.lost, 11);
  assert.equal(s.unbanked, 0);
  assert.equal(s.cash, cash);
  assert.equal(s.debt, debt);
  assert.equal(P.netWorth(s), worth);
  assert.equal(s.relations, rel);
  assert.equal(s.knowledge, know);
  assert.equal(s.defeats, 1);
  assert.deepEqual(s.completed, ['m1'], 'el avance de campaña no se borra');
  assert.deepEqual(P.activeMembers(s).map((m) => m.id), familyBefore, 'ningún familiar desaparece');
  assert.equal(s.history.at(-1).kind, 'defeat');
  assert.ok(s.history.at(-1).text.includes('11'));
  // Una segunda derrota sin botín no resta nada más.
  assert.equal(P.applyDefeat(s).lost, 0);
  assert.equal(s.defeats, 2);
  assert.equal(P.netWorth(s), worth);
});

test('puertas de habilidad: solo abre quien tiene la etiqueta exigida', () => {
  const s = P.createGame('marin');
  const entry = P.getCurrent(s); // m1 exige fuerza
  const [tomas, lucia, samuel] = P.activeMembers(s);
  assert.equal(P.canOpenGate(entry, tomas), true);
  assert.equal(P.canOpenGate(entry, lucia), false);
  assert.equal(P.canOpenGate(entry, samuel), false);
  assert.equal(P.openGate(s, lucia), false);
  assert.equal(s.flags.gateOpen, false, 'un intento fallido no abre la puerta');
  assert.equal(P.openGate(s, tomas), true);
  assert.equal(s.flags.gateOpen, true);

  // m2 exige archivo: Samuel sí, Tomás no.
  goto(s, 'm2');
  const e2 = P.getCurrent(s);
  assert.equal(P.canOpenGate(e2, P.activeMembers(s)[0]), false);
  assert.equal(P.canOpenGate(e2, P.activeMembers(s)[2]), true);
  // Interludio: sin puerta.
  goto(s, 'i1996');
  assert.equal(P.canOpenGate(P.getCurrent(s), null), true);
});

test('completeEntry consolida botín y exige puerta y reliquia en capítulos', () => {
  const s = P.createGame('montalvo');
  const entry = P.getCurrent(s);
  const member = P.activeMember(s);
  let res = P.completeEntry(s, member);
  assert.equal(res.ok, false);
  assert.match(res.reason, /puerta/i);
  s.flags.gateOpen = true;
  res = P.completeEntry(s, member);
  assert.equal(res.ok, false);
  assert.match(res.reason, /objetivo/i);
  const cash0 = s.cash;
  assert.equal(cash0, P.getFamily('montalvo').cash);
  s.flags.relic = true;
  P.addLoot(s, 8); // 8 * 1.25 = 10
  res = P.completeEntry(s, member);
  assert.equal(res.ok, true);
  assert.equal(res.banked, 10);
  assert.equal(s.cash, cash0 + 10);
  assert.equal(s.unbanked, 0);
  assert.equal(s.stage, 'minigame');
  assert.ok(s.completed.includes(entry.id));
  assert.equal(s.history.at(-1).kind, 'complete');
  // Repetir no vuelve a pagar.
  const again = P.completeEntry(s, member);
  assert.equal(again.already, true);
  assert.equal(again.banked, 0);
  assert.equal(s.cash, cash0 + 10);
});

test('interludios: sin combate ni banco, exigen leer las placas y pasan a transición', () => {
  const s = P.createGame('marin');
  goto(s, 'i1996');
  const entry = P.getCurrent(s);
  P.addLoot(s, 4);
  const cash = s.cash;
  let res = P.completeEntry(s, P.activeMember(s));
  assert.equal(res.ok, false);
  assert.match(res.reason, /placas/i);
  s.flags.marks.push(0);
  res = P.completeEntry(s, P.activeMember(s));
  assert.equal(res.ok, false);
  s.flags.marks.push(1);
  res = P.completeEntry(s, P.activeMember(s));
  assert.equal(res.ok, true);
  assert.equal(res.banked, 0, 'un interludio no consolida botín');
  assert.equal(s.cash, cash);
  assert.equal(s.unbanked, 4, 'el botín pendiente no se toca');
  assert.equal(s.stage, 'transition');
  assert.ok(s.completed.includes('i1996'));
  // No hay puerta ni reliquia en juego.
  assert.equal(entry.kind, 'interlude');
  assert.equal(entry.relicName, undefined);
});

test('scoreMinigame bonifica una sola vez y no modula el botín ya consolidado', () => {
  const s = P.createGame('marin');
  goto(s, 'm2');
  s.flags.gateOpen = true; s.flags.relic = true;
  P.addLoot(s, 6);
  const done = P.completeEntry(s, P.activeMember(s));
  assert.equal(done.banked, 6);
  const cash = s.cash, know = s.knowledge;
  const xp = MINIGAMES.m2.xp;
  let r = P.scoreMinigame(s, 'm2', false);
  assert.deepEqual(r, { passed: false, bonus: 0 });
  assert.equal(s.cash, cash, 'fallar no resta nada');
  assert.equal(s.knowledge, know);
  r = P.scoreMinigame(s, 'm2', true);
  assert.equal(r.passed, true);
  assert.equal(r.bonus, xp);
  assert.equal(s.cash, cash + xp);
  assert.equal(s.knowledge, know + 1);
  assert.equal(s.minigameResults.m2.passed, true);
  r = P.scoreMinigame(s, 'm2', true);
  assert.equal(r.bonus, 0, 'la bonificación no se repite');
  assert.equal(s.cash, cash + xp);
  assert.equal(s.knowledge, know + 1);
  r = P.scoreMinigame(s, 'm2', false);
  assert.equal(r.passed, false);
  assert.equal(s.cash, cash + xp, 'el reto nunca quita lo consolidado');
  assert.equal(s.knowledge, know + 1);
});

test('generaciones: envejecimiento por año, relevo voluntario y herencia íntegra', () => {
  const s = P.createGame('marin');
  // 1965: Tomás 27, Lucía 23, Samuel 19.
  assert.deepEqual(P.activeMembers(s).map((m) => m.age), [27, 23, 19]);
  assert.equal(P.canPassGeneration(s, 1966), false);
  assert.equal(P.canPassGeneration(s, 1996), false, 'en 1996 el mayor tiene 58 (< 60)');
  assert.equal(P.canPassGeneration(s, 2003), true, 'en 2003 Tomás cumple 65');
  assert.equal(P.nextGenerationPreview(s, 2003).map((m) => `${m.name}:${m.age}`).join(','), 'Elena:41,Nicolás:37,Rosa:34');

  // Avanza hasta i1998 y pasa a m6 (2003) con relevo voluntario.
  P.addLoot(s, 10); P.bankLoot(s);
  goto(s, 'i1998');
  s.year = 1998;
  const cash = s.cash, debt = s.debt, worth = P.netWorth(s), rel = s.relations, know = s.knowledge;
  const res = P.advanceEntry(s, { pass: true });
  assert.equal(res.done, false);
  assert.equal(res.legacy.ok, true);
  assert.equal(res.forced, false);
  assert.equal(s.index, idx('m6'));
  assert.equal(s.year, 2003);
  assert.equal(s.genIndex, 1);
  assert.equal(s.heirlooms, 1);
  assert.equal(s.activeSlot, 0);
  assert.equal(s.cash, cash, 'el dinero se hereda');
  assert.equal(s.debt, debt, 'la deuda se hereda');
  assert.equal(P.netWorth(s), worth, 'el patrimonio no cambia con el relevo');
  assert.equal(s.relations, rel);
  assert.equal(s.knowledge, know);
  assert.equal(s.stage, 'talk');
  assert.deepEqual(s.flags.marks, []);
  assert.ok(s.flags.legacyNotice && s.flags.legacyNotice.ok);
  assert.ok(s.history.at(-1).kind === 'legacy');
  assert.deepEqual(P.activeMembers(s).map((m) => `${m.name}:${m.age}`), ['Elena:41', 'Nicolás:37', 'Rosa:34']);
  // 2020: Elena 58, Nicolás 54, Rosa 51: aún no puede pasar.
  assert.equal(P.canPassGeneration(s, 2020), false);
  assert.equal(P.canPassGeneration(s, 2023), true, 'Elena tiene 61 en 2023');
});

test('avance sin relevo conserva la generación y envejece a sus miembros', () => {
  const s = P.createGame('montalvo');
  goto(s, 'm4');
  s.year = 1984;
  // Valentina 48, Efraín 44, Camila 40 en 1984.
  assert.deepEqual(P.activeMembers(s).map((m) => m.age), [48, 44, 40]);
  const res = P.advanceEntry(s, { pass: false });
  assert.equal(res.entry.id, 'm5');
  assert.equal(res.legacy, null);
  assert.equal(res.forced, false);
  assert.equal(s.genIndex, 0, 'sin relevo se mantiene la generación');
  assert.equal(s.heirlooms, 0);
  assert.deepEqual(P.activeMembers(s).map((m) => m.age), [58, 54, 50], 'las edades se derivan del nuevo año');
  assert.equal(s.flags.legacyNotice, undefined);
});

test('el relevo es opcional cuando algún miembro llega a 60 pero no todos a 78', () => {
  const s = P.createGame('montalvo');
  goto(s, 'm5');
  s.year = 1994;
  assert.equal(P.canPassGeneration(s, 1996), true, 'Valentina tendrá 60 en 1996');
  assert.equal(P.willForcePass(s, 1996), false);
  // Si el jugador decide continuar con la generación actual, no hay relevo.
  const stay = P.advanceEntry(s, { pass: false });
  assert.equal(stay.entry.id, 'i1996');
  assert.equal(stay.legacy, null);
  assert.equal(s.genIndex, 0);
  assert.equal(s.heirlooms, 0);
  assert.deepEqual(P.activeMembers(s).map((m) => m.age), [60, 56, 52]);
});

test('relevo forzado cuando todos los miembros actuales tienen 78 años o más', () => {
  // Marín gen 0 en 2026: Tomás 88, Lucía 84, Samuel 80 → todos ≥ 78.
  const s = P.createGame('marin');
  goto(s, 'm10');
  s.year = 2023;
  s.genIndex = 0;
  assert.equal(P.willForcePass(s, 2026), true);
  assert.equal(P.canPassGeneration(s, 2026), true);
  const cash = s.cash, worth = P.netWorth(s);
  const res = P.advanceEntry(s, { pass: false });
  assert.equal(res.forced, true);
  assert.equal(res.legacy.ok, true);
  assert.equal(s.index, idx('m11'));
  assert.equal(s.year, 2026);
  assert.equal(s.genIndex, 1, 'el relevo se aplica aunque el jugador no lo marque');
  assert.equal(s.heirlooms, 1);
  assert.equal(s.cash, cash);
  assert.equal(P.netWorth(s), worth);
  assert.deepEqual(P.activeMembers(s).map((m) => m.age), [64, 60, 57]);

  // Montalvo gen 0 en 2026: Valentina 90, Efraín 86, Camila 82 → también forzado.
  const m = P.createGame('montalvo');
  goto(m, 'm10'); m.year = 2023; m.genIndex = 0;
  assert.equal(P.willForcePass(m, 2026), true);
  assert.equal(P.advanceEntry(m, {}).forced, true);
  assert.equal(m.genIndex, 1);
  assert.equal(m.heirlooms, 1);
});

test('no se fuerza el relevo si algún miembro aún no llega a 78', () => {
  // Duvergé gen 1 en 2026: Rafael 69, Sofía 64, Gabriel 60.
  const s = P.createGame('duverge');
  goto(s, 'm10');
  s.year = 2023; s.genIndex = 1; s.heirlooms = 1;
  assert.equal(P.canPassGeneration(s, 2026), true);
  assert.equal(P.willForcePass(s, 2026), false);
  const res = P.advanceEntry(s, { pass: false });
  assert.equal(res.forced, false);
  assert.equal(res.legacy, null);
  assert.equal(s.genIndex, 1);
  assert.equal(s.heirlooms, 1);
  // Con la tercera generación ya activa no se puede pasar más.
  s.genIndex = 2;
  assert.equal(P.canPassGeneration(s, 2090), false);
  assert.equal(P.passGeneration(s, 2090).ok, false);
  // Pero desde la segunda aún podría pasarse a la tercera si el jugador lo pide.
  s.genIndex = 1;
  assert.equal(P.canPassGeneration(s, 2090), true);
});

test('advanceEntry al final de la cronología cierra la campaña sin retroceder', () => {
  const s = P.createGame('duverge');
  goto(s, 'm11');
  s.year = 2026;
  const res = P.advanceEntry(s, { pass: false });
  assert.deepEqual(res, { done: true, campaignComplete: true });
  assert.equal(s.index, idx('m11'));
  assert.equal(P.nextEntry(s), null);
});

test('el recorrido completo m1 → m11 se puede cerrar con la generación adecuada', () => {
  for (const f of FAMILIES) {
    const s = P.createGame(f.id);
    for (let i = 0; i < TIMELINE.length; i++) {
      const entry = P.getCurrent(s);
      assert.equal(entry.id, TIMELINE[i].id);
      const members = P.activeMembers(s);
      const able = members.find((m) => P.canOpenGate(entry, m));
      if (entry.kind === 'interlude') {
        s.flags.talked = true; s.flags.dialogueDone = true;
        s.flags.marks = entry.marks.map((_, k) => k);
      } else {
        assert.ok(able, `${f.id} puede abrir la puerta de ${entry.id} en la generación ${s.genIndex}`);
        s.activeSlot = able.slot;
        s.flags.talked = true; s.flags.dialogueDone = true;
        s.flags.relic = true;
        assert.equal(P.openGate(s, P.activeMember(s)), true);
        P.addLoot(s, 9);
      }
      const done = P.completeEntry(s, P.activeMember(s));
      assert.equal(done.ok, true, `${f.id} ${entry.id}: ${done.reason || ''}`);
      if (entry.kind === 'chapter') {
        assert.equal(done.banked, Math.max(1, Math.round(9 * f.special.lootMult)));
        const r = P.scoreMinigame(s, entry.minigame, true);
        assert.ok(r.bonus > 0);
      }
      assert.equal(s.stage, entry.kind === 'chapter' ? 'minigame' : 'transition');
      const next = P.nextEntry(s);
      if (next) {
        // Para el recorrido automático se pasa el testigo solo si se puede; el forzado lo aplica advanceEntry.
        const before = { gen: s.genIndex, heirlooms: s.heirlooms, worth: P.netWorth(s) };
        const adv = P.advanceEntry(s, { pass: P.canPassGeneration(s, next.yearNumeric) });
        assert.equal(adv.done, false);
        assert.equal(s.index, i + 1);
        assert.ok(s.genIndex >= before.gen && s.genIndex <= 2, 'la generación solo avanza');
        assert.equal(s.heirlooms, before.heirlooms + (s.genIndex - before.gen), 'un relevo por generación');
        assert.equal(P.netWorth(s), before.worth, 'el relevo nunca altera el patrimonio');
        if (adv.legacy) assert.equal(adv.legacy.ok, true);
      } else {
        const adv = P.advanceEntry(s, {});
        assert.equal(adv.campaignComplete, true);
      }
    }
    assert.equal(s.completed.length, TIMELINE.length);
    assert.ok(P.netWorth(s) > 0);
    assert.ok(s.cash > f.cash || f.special.lootMult < 1, 'el recorrido deja ganancias');
  }
});

test('currentObjectiveText guía cada fase del capítulo y del interludio', () => {
  const s = P.createGame('marin');
  const entry = P.getCurrent(s);
  assert.equal(P.currentObjectiveText(s), entry.objective);
  s.flags.dialogueDone = true;
  assert.match(P.currentObjectiveText(s), /Recupera/);
  assert.ok(P.currentObjectiveText(s).includes('atrio de la iglesia'));
  s.flags.relic = true;
  assert.match(P.currentObjectiveText(s), /fuerza/);
  s.flags.gateOpen = true;
  assert.match(P.currentObjectiveText(s), /mesa de la memoria/i);

  goto(s, 'i1998');
  const il = P.getCurrent(s);
  assert.equal(P.currentObjectiveText(s), il.objective);
  s.flags.dialogueDone = true;
  s.flags.marks = [0];
  const t = P.currentObjectiveText(s);
  assert.ok(t.includes('1/2') && t.includes(il.npcName));
});

test('guardado: serialize/deserialize, saveGame/loadSaved/clearSave con almacenamiento simulado', () => {
  const storage = memoryStorage();
  const s = P.createGame('montalvo');
  P.addLoot(s, 5);
  s.flags.relic = true;
  assert.equal(P.saveGame(s, storage), true);
  assert.equal(storage.size(), 1);
  const loaded = P.loadSaved(storage);
  assert.deepEqual(loaded, JSON.parse(JSON.stringify(s)));
  assert.equal(loaded.flags.relic, true);
  assert.equal(loaded.unbanked, 6, 'Montalvo: 5 × 1,25 = 6,25 → 6');
  P.clearSave(storage);
  assert.equal(P.loadSaved(storage), null);
  assert.equal(P.loadSaved(null), null);
  assert.equal(P.saveGame(s, null), false);
  assert.equal(P.deserialize('no-json'), null);
  assert.equal(P.deserialize(JSON.stringify({ ...s, version: 1 })), null);
  assert.equal(P.deserialize(JSON.stringify({ ...s, familyId: 'otra' })), null);
  assert.equal(P.deserialize(JSON.stringify({ ...s, index: 99 })), null);
  // Un guardado con flags parciales se completa con los valores por defecto.
  const partial = P.deserialize(JSON.stringify({ ...s, flags: { relic: true } }));
  assert.equal(partial.flags.relic, true);
  assert.deepEqual(partial.flags.marks, []);
  // Un almacenamiento que lanza errores no rompe la partida.
  const broken = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); }, removeItem() { throw new Error('x'); } };
  assert.equal(P.saveGame(s, broken), false);
  assert.equal(P.loadSaved(broken), null);
  P.clearSave(broken);
});

test('El relevo conserva el acceso a las tres generaciones y persiste al recargar',()=>{
  for(const family of FAMILIES){
    const s=P.createGame(family.id);
    P.passGeneration(s,2003);
    P.passGeneration(s,2026);
    const ids=new Set();
    for(let i=0;i<3;i++){
      P.cycleGeneration(s);
      for(let j=0;j<3;j++){
        const member=P.switchMember(s,j);
        assert.equal(P.activeMember(P.deserialize(P.serialize(s))).id,member.id);
        ids.add(member.id);
      }
    }
    assert.equal(ids.size,9);
    assert.equal(s.genIndex,2);
  }
});

for(const family of FAMILIES)test('Inversión familiar · '+family.name,()=>{
  const state=P.createGame(family.id);
  state.stage='transition';
  const value=P.netWorth(state),contacts=state.relations;
  assert.equal(P.invest(state),true);
  assert.equal(P.invest(state),false);
  P.applyDefeat(state);
  assert.equal(state.relations,contacts+1);
  assert.equal(P.netWorth(state),value);
  assert.equal(P.getFamilyState(state).business.value,family.business.value+5);
  assert.equal(P.getFamilyState(P.createGame(family.id)).business.value,family.business.value);
});
