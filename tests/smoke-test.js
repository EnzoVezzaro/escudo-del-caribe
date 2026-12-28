const fs=require('fs');const vm=require('vm');
const html=fs.readFileSync('index.html','utf8');const js=fs.readFileSync('src/game.js','utf8');
for(const id of ['intro','game','endScreen','stats','choices','archiveBtn','saveBtn','loadBtn','resetBtn'])if(!html.includes(`id="${id}"`))throw new Error(`Missing UI element: ${id}`);
if(!js.includes('const chapters=['))throw new Error('Campaign data missing');
const match=js.match(/const chapters=(\[[\s\S]*?\n\];)/);if(!match)throw new Error('Cannot locate campaign data');
const chapters=vm.runInNewContext(match[1]);if(chapters.length!==7)throw new Error(`Expected 7 campaign chapters, got ${chapters.length}`);
for(const [i,ch] of chapters.entries()){if(!ch.title||!ch.text||!ch.choices?.length)throw new Error(`Incomplete chapter ${i}`);if(i<6&&ch.choices.some(c=>c.length<3))throw new Error(`Invalid choice in chapter ${i}`)}
if(!js.includes('localStorage.setItem')||!js.includes('localStorage.getItem'))throw new Error('Save/load implementation missing');
console.log(`PASS: ${chapters.length} chapters; ${chapters.reduce((n,c)=>n+c.choices.length,0)} choices; UI hooks and save/load present.`);
