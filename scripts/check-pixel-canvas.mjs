// Verify committed, portable OhMyGame canvas definitions, not generated assets.
import {readFileSync,existsSync} from 'node:fs';
import {FAMILIES,TIMELINE} from '../src/data.js';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const root='docs/pixel-action';
const packagePlan=read(`${root}/ASSET-PRODUCTION.json`);
const ids = new Set(FAMILIES.flatMap(f=>f.generations.flat().map(m=>m.id)));
assert.equal(ids.size,36);
assert.deepEqual(new Set(packagePlan.familyAssets.map(m=>m.id)),ids);
assert.deepEqual(new Set(packagePlan.stages.map(m=>m.id)),new Set([...TIMELINE.map(m=>m.id),'sea']));
const all={};let total=0,edges=0;
for(const b of ['master','cast','district','ui']){
 const plan=read(`${root}/CANVAS-${b}.json`).edits;
 const nodes=plan.filter(n=>n.op==='add'), links=plan.filter(n=>n.op==='connect');
 const byId=new Map(nodes.map(n=>[n.id,n])); assert.equal(byId.size,nodes.length,`${b}: duplicate nodes`);
 for(const n of nodes){
  if(n.parentId)assert.equal(byId.get(n.parentId)?.type,'group',`${n.id}: missing group`);
  if(n.path){assert.ok(existsSync(n.path),`${n.id}: missing ${n.path}`);if(n.path.includes('production-reference')){assert.ok(n.id.startsWith('approved-ref-'));assert.equal(n.type,'asset');assert.ok(n.title.startsWith('REFERENCE ONLY'));assert.ok(n.description.includes('Never use as runtime'));}}
  if(n.type==='image'){
   assert.ok(n.data?.prompt?.length>80,`${n.id}: missing prompt`);
   assert.deepEqual(n.data.model,{provider:'codex',id:'codex-image'});
   assert.ok(!n.data.assetId,`${n.id}: plan misrepresents a produced image`);
  }
 }
 const edgeSet=new Set();for(const l of links){assert.ok(byId.has(l.from)&&byId.has(l.to),`${b}: dangling dependency`);const key=`${l.from}->${l.to}`;assert.ok(!edgeSet.has(key),`${b}: duplicate ${key}`);edgeSet.add(key);}
 // DAG check: don't make a generation trigger loop.
 const visiting=new Set(),done=new Set();function visit(i){assert.ok(!visiting.has(i),`${b}: circular dependency at ${i}`);if(done.has(i))return;visiting.add(i);for(const l of links.filter(l=>l.from===i))visit(l.to);visiting.delete(i);done.add(i);}for(const n of nodes)visit(n.id);
 all[b]={byId,edgeSet};total+=nodes.length;edges+=links.length;
 console.log(`${b}: ${nodes.length} nodes, ${links.length} valid links`);
}
assert.equal([...all.master.byId.values()].filter(n=>n.id.startsWith('approved-ref-')).length,12);
for(const id of ids)assert.equal(all.cast.byId.get(`master-${id}`)?.type,'image');
for(const id of ['tomas','lucia','samuel'])for(const a of packagePlan.m1ActionContract){assert.equal(all.cast.byId.get(`${id}-${a.name}`)?.type,'image');assert.ok(all.cast.edgeSet.has(`master-${id}->${id}-${a.name}`));}
assert.equal(packagePlan.m1ActionContract.length,12);
for(const s of packagePlan.stages){assert.ok(s.artBrief&&s.gameplay&&s.setpiece);assert.ok(all.district.byId.has(`mission-${s.id}`));}
assert.equal(all.ui.byId.get('approved-logo')?.path,'public/assets/branding/logo.png');
console.log(`${total} planned nodes, ${edges} acyclic links, 36 character identities, 36 M1 motion jobs, ${packagePlan.stages.length} distinct locations. No pixel-art/gameplay claim.`);
