import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'

const base = new URL('../public/assets/season1-candidates-28/', import.meta.url)
const cast = 'tomas lucia samuel valentina efrain camila aurora anibal beatriz lora1934 lora1938 lora1943'.split(' ')
const enemies = 'bureaucrat checkpoint-official merchant collector censor masked-memory'.split(' ')
const counts = { idle: 2, walk: 4, run: 4, dodge: 2, attack: 3, hurt: 2, interact: 2 }
const roles = `
church-belltower=001 church-facade=002 balcony-flowers=003 archway-double=011
colonial-row=012 roof-tiles=013 balconied-house=014 shop-house=015 market-awning=018
street-lamp-double=019 street-lamp=020 vintage-car=022 fountain=023 fruit-cart=024
rope=025 sack=026 crate-large=027 crate-small=028 bollards=031 bench=033 pot=034
fruit-baskets=035 wooden-boat=036 stone-bench=038 staircase=040 plaza-paving=042
stone-curb=043 warm-paving=044 dark-paving=045 port-wall=048 pier=049 palm-pair=054
flower-tree=056 planters=057 banana-leaves=058 bougainvillea=059 red-bush=060 yellow-bush=061
`.trim().split(/\s+/)

function read(path) {
  const url = new URL(path, base)
  assert(readdirSync(new URL('.', url)).includes(path.split('/').at(-1)), `Falta archivo exacto: ${path}`)
  return readFileSync(url)
}

function check(path, validate) {
  try {
    validate(JSON.parse(read(path).toString('utf8')))
  } catch (error) {
    console.error(`${path}: ${error.message}`)
    process.exitCode = 1
  }
}

function png(path, width, height, hash) {
  const data = read(path)
  assert.equal(data.subarray(0, 16).toString('hex'), '89504e470d0a1a0a0000000d49484452', path + ': PNG/IHDR')
  assert.equal(data.subarray(-12).toString('hex'), '0000000049454e44ae426082', path + ': IEND')
  const w = data.readUInt32BE(16)
  const h = data.readUInt32BE(20)
  assert(w && h && data[24] === 8 && data[25] === 6, path + ': se esperaba RGBA8 con dimensiones positivas')
  if (width !== undefined) {
    assert.deepEqual([w, h], [width, height], path + ': dimensiones')
    assert.equal(createHash('sha256').update(data).digest('hex'), hash, path + ': SHA256')
  }
}

for (const name of cast) {
  check(`motion/${name}.json`, ({ schema, character, image, atlas, clips, sha256 }) => {
    assert.equal(schema, 'omg-sprite-atlas.v1')
    assert.equal(character, name)
    assert.equal(image, name + '.png')
    const expected = { width: 656, height: 1148, padding: 2, cellWidth: 160, cellHeight: 160,
      root: { x: 80, y: 150 }, rgba: true, filter: 'nearest' }
    for (const [key, value] of Object.entries(expected)) {
      assert.deepEqual(atlas[key], value, 'atlas.' + key)
    }
    png('motion/' + image, atlas.width, atlas.height, sha256)
    assert(Array.isArray(clips) && clips.length === 7, 'Se esperaban siete clips')
    Object.entries(counts).forEach(([action, count], row) => {
      const id = action + '-down-right'
      const clip = clips.find(c => c.id === id)
      assert(clip?.action === action && clip.direction === 'down-right', id)
      assert(Number.isFinite(clip.fps) && clip.fps > 0 && typeof clip.loop === 'boolean', id + ': fps/loop')
      assert(Array.isArray(clip.frames) && clip.frames.length === count, id + ': frames')
      clip.frames.forEach(({ x, y, w, h, durationMs }, col) => {
        assert.deepEqual([x, y, w, h], [2 + 164 * col, 2 + 164 * row, 160, 160], id + ': rect ' + col)
        assert(Number.isFinite(durationMs) && durationMs > 0, id + ': durationMs ' + col)
      })
    })
  })
}

check('semantic/m1.json', m => {
  assert.equal(m.level, 'm1')
  assert.equal(Object.keys(m.roles).length, 38, 'Cantidad de roles M1')
  for (const entry of roles) {
    const [role, number] = entry.split('=')
    const path = `levels/m1/${number}.png`
    assert.equal(m.roles[role]?.path, path, role + ': se esperaba ' + path)
    png(path)
  }
})

check('grounded-antagonists/manifest.json', ({ root, frames }) => {
  assert.deepEqual(root, [80, 150], 'root')
  assert.equal(Object.keys(frames).length, enemies.length, 'Cantidad de antagonistas')
  for (const name of enemies) {
    const frame = frames[name]
    assert.equal(frame?.file, name + '.png', name + ': file')
    assert.deepEqual(frame.size, [160, 160], name + ': size')
    png('grounded-antagonists/' + frame.file, 160, 160, frame.sha256)
  }
})

if (!process.exitCode) console.log('OK: 12 atlas, 38 rutas M1 y 6 antagonistas. Sin QA visual.')
