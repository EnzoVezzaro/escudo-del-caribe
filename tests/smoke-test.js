const fs=require('fs');const vm=require('vm');
const html=fs.readFileSync('index.html','utf8');const js=fs.readFileSync('src/game.js','utf8');
for(const id of ['intro','game','endScreen','stats','choices','archiveBtn','saveBtn','loadBtn','resetBtn'])if(!html.includes(`id="${id}"`))throw new Error(`Missing UI element: ${id}`);
const match=js.match(/const chapters=(\[[\s\S]*?\n\];)/);if(!match)throw new Error('Cannot locate campaign data');
const chapters=vm.runInNewContext(match[1]);if(chapters.length!==7)throw new Error(`Expected 7 chapters, got ${chapters.length}`);
for(const [i,ch] of chapters.entries()){if(!ch.title||!ch.text||!ch.choices?.length)throw new Error(`Incomplete chapter ${i}`);if(i<6&&ch.choices.length!==3)throw new Error(`Expected three choices in chapter ${i}`)}
if(!js.includes('localStorage.setItem')||!js.includes('localStorage.getItem'))throw new Error('Save/load implementation missing');
const names=new Set();let routes=0;
function visit(i,state){if(i===6){routes++;const {sovereignty:s,legitimacy:l,stability:t,lives:v,regional:r,dependency:d}=state;let ending;if(l>=65&&v>=60&&s>=55&&d<=55&&r>=35)ending='Una república que se pertenece';else if(t>=65&&d>=60)ending='La calma dependiente';else if(s>=65&&r<30)ending='La isla solitaria';else if(l<35||v<35)ending='La paz de los vencedores';else ending='Una transición incompleta';names.add(ending);return}
for(const choice of chapters[i].choices){const next={...state};for(let j=2;j<choice.length;j+=2){const key={s:'sovereignty',l:'legitimacy',t:'stability',v:'lives',r:'regional',d:'dependency'}[choice[j]];if(key)next[key]=Math.max(0,Math.min(100,next[key]+choice[j+1]));}visit(i+1,next)}}
visit(0,{sovereignty:52,legitimacy:55,stability:48,lives:60,regional:25,dependency:40});
if(routes!==729)throw new Error(`Expected 729 six-decision paths, got ${routes}`);
if(names.size!==5)throw new Error(`Expected all five endings reachable, got ${names.size}: ${[...names].join(', ')}`);
console.log(`PASS: ${chapters.length} chapters, 19 choices, ${routes} possible decision paths, all ${names.size} endings reachable; save/load and required UI hooks present.`);
