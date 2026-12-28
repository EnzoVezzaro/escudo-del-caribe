import { execFileSync } from 'node:child_process';
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
function walk(dir){if(!existsSync(dir))return [];return readdirSync(dir).flatMap(n=>{const p=join(dir,n);return statSync(p).isDirectory()?walk(p):/\.(js|mjs)$/.test(p)?[p]:[];});}
const files=[...walk('src'),...walk('tests'),...walk('scripts'),'vite.config.js'];
for(const f of files)execFileSync(process.execPath,['--check',f],{stdio:'inherit'});
execFileSync(process.execPath,['scripts/check-pixel-canvas.mjs'],{stdio:'inherit'});
console.log('Syntax and reference-only canvas contracts OK. This is not gameplay verification.');
