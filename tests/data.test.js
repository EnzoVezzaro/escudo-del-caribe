// Comprobaciones de integridad de los datos canónicos y del contenido de la demo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  FAMILIES, TIMELINE, INTERLUDES, CHAPTERS, TAG_INFO, SKILL_BY_TAG, ARENAS, GATE_SPOTS,
  MEMORIAL_SPOT, NPCS, MINIGAMES, SOURCES, EDITORIAL_NOTES,
} from '../src/data.js';

const ALL_MEMBERS = FAMILIES.flatMap((f) => f.generations.flat());

test('cuatro familias con tres generaciones de tres miembros cada una', () => {
  assert.equal(FAMILIES.length, 4);
  for (const f of FAMILIES) {
    assert.ok(f.id && f.name && f.short && f.emblem, `familia ${f.id} completa`);
    assert.ok(f.home.value > 0 && f.business.value > 0, 'casa y negocio con valor');
    assert.ok(typeof f.cash === 'number' && typeof f.debt === 'number');
    assert.ok(f.debt > 0, 'cada familia arrastra deuda propia');
    assert.ok(f.story.length > 80 && f.passive.length > 10);
    assert.equal(f.generations.length, 3, `${f.name}: 3 generaciones`);
    for (const gen of f.generations) assert.equal(gen.length, 3, `${f.name}: 3 miembros por generación`);
  }
  assert.equal(new Set(FAMILIES.map((f) => f.id)).size, 4);
});

test('los 36 miembros tienen id único, etiquetas válidas y retrato CC0', () => {
  assert.equal(ALL_MEMBERS.length, 36);
  assert.equal(new Set(ALL_MEMBERS.map((m) => m.id)).size, 36, 'ids de miembro únicos');
  for (const m of ALL_MEMBERS) {
    assert.ok(m.name && m.surname && m.role && m.bio, `${m.id} con nombre, rol y biografía`);
    assert.ok(Number.isInteger(m.birth) && m.birth >= 1900 && m.birth <= 2000, `${m.id}: nacimiento plausible`);
    assert.equal(m.tags.length, 2, `${m.id}: dos etiquetas`);
    assert.equal(new Set(m.tags).size, 2);
    for (const t of m.tags) {
      assert.ok(TAG_INFO[t], `${m.id}: etiqueta ${t} descrita`);
      assert.ok(SKILL_BY_TAG[t], `${m.id}: etiqueta ${t} con habilidad`);
    }
    assert.ok(existsSync(new URL(`../public/assets/portraits/${m.id}.png`, import.meta.url)), `retrato de ${m.id}`);
  }
});

test('cada habilidad tiene nombre, descripción y etiqueta', () => {
  for (const [tag, info] of Object.entries(TAG_INFO)) {
    assert.ok(info.label && info.icon && info.skill && info.desc && info.color, `tag ${tag}`);
    assert.equal(SKILL_BY_TAG[tag].name, info.skill);
    assert.ok(SKILL_BY_TAG[tag].cd >= 3, `enfriamiento de ${tag}`);
  }
  for (const gen of FAMILIES.map((f) => f.generations)) {
    // todas las etiquetas usadas por los miembros existen en SKILL_BY_TAG
    for (const m of gen.flat()) for (const t of m.tags) assert.ok(SKILL_BY_TAG[t]);
  }
});

test('cronología canónica: m1–m11 con sus años y dos interludios transitables', () => {
  assert.equal(CHAPTERS.length, 11);
  assert.equal(INTERLUDES.length, 2);
  assert.equal(TIMELINE.length, 13);
  const expected = [
    ['m1', 1965, 1], ['m2', 1966, 2], ['m3', 1978, 3], ['m4', 1984, 4], ['m5', 1994, 5],
    ['i1996', 1996, null], ['i1998', 1998, null], ['m6', 2003, 6], ['m7', 2010, 7], ['m8', 2017, 8],
    ['m9', 2020, 9], ['m10', 2023, 10], ['m11', 2026, 11],
  ];
  assert.deepEqual(TIMELINE.map((e) => [e.id, e.yearNumeric, e.kind === 'chapter' ? e.chapter : null]), expected);
  // Orden estrictamente creciente en el año numérico.
  for (let i = 1; i < TIMELINE.length; i++) assert.ok(TIMELINE[i].yearNumeric > TIMELINE[i - 1].yearNumeric);
  // Los interludios no reemplazan capítulos: m4–m8 siguen presentes y en su sitio.
  for (const id of ['m4', 'm5', 'm6', 'm7', 'm8']) assert.ok(CHAPTERS.some((c) => c.id === id), `sigue existiendo ${id}`);
});

test('cada capítulo tiene NPC, objetivos, reliquia, puerta, tema y minijuego válidos', () => {
  const sheetKeys = Object.keys(JSON.parse(readFileSync(new URL('../public/assets/sprites/manifest.json', import.meta.url), 'utf8')).sheets);
  for (const e of CHAPTERS) {
    assert.equal(e.kind, 'chapter');
    assert.ok(e.title && e.place && e.brief.length > 60 && e.year && e.dateLabel, `${e.id}: textos`);
    assert.ok(Array.isArray(e.npcIntro) && e.npcIntro.length >= 2, `${e.id}: presentación del contacto`);
    assert.ok(e.objective && e.dialogueAfter && e.relicName && e.relicIcon, `${e.id}: misión y cierre`);
    assert.ok(NPCS[e.npc], `${e.id}: NPC ${e.npc} definido`);
    assert.ok(sheetKeys.includes(NPCS[e.npc].sheet), `${e.id}: hoja de sprite del NPC`);
    assert.ok(ARENAS[e.arena], `${e.id}: arena`);
    assert.ok(GATE_SPOTS[e.gate], `${e.id}: puerta`);
    assert.ok(TAG_INFO[e.gateSkill], `${e.id}: etiqueta de puerta ${e.gateSkill}`);
    assert.ok(MINIGAMES[e.minigame], `${e.id}: minijuego ${e.minigame}`);
    assert.ok(e.theme && typeof e.theme === 'string', `${e.id}: tema visual`);
    assert.ok(e.ring, `${e.id}: anillo temático`);
    // Debe existir al menos un miembro en alguna generación capaz de abrir la puerta.
    assert.ok(ALL_MEMBERS.some((m) => m.tags.includes(e.gateSkill)), `${e.id}: nadie puede abrir la puerta`);
  }
  assert.ok(MEMORIAL_SPOT.x != null && MEMORIAL_SPOT.z != null);
});

test('los interludios 1996 y 1998 son transitables: sin puerta ni reliquia, con placas y testimonio', () => {
  for (const e of INTERLUDES) {
    assert.ok(e.title && e.brief && e.objective && e.dialogueAfter, `${e.id}: textos`);
    assert.ok(Array.isArray(e.npcIntro) && e.npcIntro.length >= 1);
    assert.ok(NPCS[e.npc], `${e.id}: contacto`);
    assert.equal(e.marks.length, 2, `${e.id}: dos placas de memoria`);
    for (const m of e.marks) assert.ok(m.title && m.text && m.text.length > 40, `${e.id}: placa con contenido`);
    assert.equal(e.minigame, undefined, `${e.id}: sin minijuego de combate`);
    assert.equal(e.relicName, undefined);
    assert.ok(e.theme);
  }
  assert.deepEqual(INTERLUDES.map((e) => e.yearNumeric), [1996, 1998]);
});

test('m11 es una operación ficticia de protección civil en 2026, sin recrear ataques reales', () => {
  const m11 = TIMELINE.find((e) => e.id === 'm11');
  assert.equal(m11.yearNumeric, 2026);
  assert.equal(m11.kind, 'chapter');
  const blob = `${m11.title} ${m11.brief} ${m11.objective} ${m11.dialogueAfter} ${(m11.npcIntro || []).join(' ')}`.toLowerCase();
  assert.ok(/protecci[oó]n civil/.test(blob), 'menciona protección civil');
  assert.ok(/ficci|ficticia|dramatiz|no recrea|versiones/.test(blob), 'se declara ficción o versión atribuida');
  assert.ok(!/explosi[oó]n|bomba|atentado|derrib/.test(blob), 'no describe un ataque real');
});

test('minijuegos: tres tipos válidos y bien formados', () => {
  const types = new Set();
  for (const [id, mg] of Object.entries(MINIGAMES)) {
    assert.ok(['sequence', 'classify', 'choice'].includes(mg.type), `${id}: tipo`);
    types.add(mg.type);
    assert.ok(mg.title && mg.context && mg.hint && mg.xp > 0, `${id}: textos y recompensa`);
    if (mg.type === 'sequence') assert.ok(mg.steps.length >= 3);
    if (mg.type === 'classify') {
      assert.ok(mg.items.length >= 2);
      for (const it of mg.items) assert.ok(['verificado', 'atribuido', 'no-verificado'].includes(it.answer) && it.why, `${id}: item`);
    }
    if (mg.type === 'choice') {
      assert.equal(mg.options.filter((o) => o.correct).length, 1, `${id}: una sola respuesta correcta`);
      for (const o of mg.options) assert.ok(o.text && o.why, `${id}: opción con explicación`);
    }
  }
  assert.deepEqual([...types].sort(), ['choice', 'classify', 'sequence']);
  // Hay un minijuego por capítulo.
  for (const c of CHAPTERS) assert.ok(MINIGAMES[c.minigame]);
});

test('fuentes y notas editoriales sostienen la separación entre hecho y ficción', () => {
  assert.ok(SOURCES.length >= 6);
  for (const s of SOURCES) {
    assert.ok(s.name && s.note, 'fuente con nombre y nota');
    if (s.url) assert.ok(/^https?:\/\//.test(s.url), 'URL válida');
  }
  assert.ok(EDITORIAL_NOTES.length >= 4);
  const joined = EDITORIAL_NOTES.join(' ').toLowerCase();
  assert.ok(joined.includes('ficci'), 'las notas separan ficción y hecho verificado');
  assert.ok(joined.includes('verificad'));
});

test('iconos y sprites referenciados existen en public/assets', () => {
  const manifest = JSON.parse(readFileSync(new URL('../public/assets/sprites/manifest.json', import.meta.url), 'utf8'));
  for (const [key, rel] of Object.entries(manifest.icons)) {
    assert.ok(existsSync(new URL(`../public/${rel}`, import.meta.url)), `icono ${key}: ${rel}`);
  }
  for (const [key, s] of Object.entries(manifest.sheets)) {
    assert.ok(existsSync(new URL(`../public/assets/sprites/${s.file}`, import.meta.url)), `hoja ${key}`);
  }
  for (const c of CHAPTERS) {
    assert.ok(manifest.icons[c.relicIcon], `${c.id}: icono de reliquia ${c.relicIcon}`);
  }
  for (const e of TIMELINE) {
    const sheet = NPCS[e.npc]?.sheet;
    if (sheet) assert.ok(manifest.sheets[sheet], `${e.id}: hoja ${sheet}`);
  }
});
