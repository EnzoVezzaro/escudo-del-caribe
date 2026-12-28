import { execFileSync } from 'node:child_process';
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (full.endsWith('.js') || full.endsWith('.mjs')) out.push(full);
  }
  return out;
}

const files = [
  ...walk('src'),
  ...walk('tests'),
  'vite.config.js',
].filter(existsSync);

for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

const manifestPath = 'public/assets/sprites/manifest.json';
if (!existsSync(manifestPath)) {
  throw new Error('Falta public/assets/sprites/manifest.json (ejecuta npm run sprites)');
}
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
for (const [key, entry] of Object.entries(manifest.sheets)) {
  const file = `public/assets/sprites/${entry.file}`;
  if (!existsSync(file)) throw new Error(`Sprite ausente: ${file}`);
  const buf = readFileSync(file);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  if (w !== entry.cols * entry.frameW || h !== entry.rows * entry.frameH) {
    throw new Error(`Dimensiones inesperadas en ${file}: ${w}x${h}`);
  }
  if (!key) throw new Error('Clave de sprite vacía');
}

console.log(`Syntax OK (${files.length} módulos) y ${Object.keys(manifest.sheets).length} sprite sheets verificados.`);
