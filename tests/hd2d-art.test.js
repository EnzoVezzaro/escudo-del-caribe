import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {FAMILIES} from '../src/data.js';
import {individualMotion,validateMotion} from '../src/hd2d/art.js';
const root=resolve('public/assets/season1-candidates-28');
const json=p=>JSON.parse(readFileSync(resolve(root,p),'utf8'));
test('every initial family member resolves to an animated atlas, not the static fallback',()=>{
 const shared=json('motion/marin-shared.json');
 const ids=FAMILIES.flatMap(f=>f.generations[0].map(m=>m.id));
 assert.equal(ids.length,12);
 for(const id of ids){
  if(individualMotion.has(id)){
    const meta=validateMotion(id,json('motion/'+id+'.json'));
    assert.equal(meta.clips.length,7);assert.equal(meta.clips.reduce((n,c)=>n+c.frames.length,0),19);
    assert.ok(existsSync(resolve(root,'motion',meta.image)),id);
  }else{
    assert.ok(Object.keys(shared.clips).filter(k=>k.startsWith(id+'/')).length===7,id+' missing shared clips');
  }
 }
});
test('manifest validator rejects a wrong frame size and identity',()=>{
 const meta=json('motion/beatriz.json');
 assert.throws(()=>validateMotion('renamed',meta),/Atlas incompatible/);
 const broken=structuredClone(meta);broken.clips[0].frames[0].w=170;
 assert.throws(()=>validateMotion('beatriz',broken),/Atlas incompatible/);
});

import {candidatePath} from '../src/hd2d/candidate.js';
import {PILOT_LAYOUT,ARCHIVE_LAYOUT} from '../src/hd2d/layout.js';
test('district checks the index for all candidates and reviewed roles only for local scenery',()=>{
 const index=json('index.json'),semantic=json('semantic/m1.json');
 const check=path=>candidatePath(index,'m1',semantic,path);
 for(const path of Object.keys(index.files))assert.ok(existsSync(resolve(root,path)),path);
 for(const path of [
  ...Array.from({length:6},(_,i)=>'npc/npcs-'+(i+1)+'.png'),
  'boss/'+json('boss/manifest.json').atlas,'motion/'+json('motion/marin-shared.json').atlas,
  'cast/'+json('cast/manifest.json').atlas,...Object.values(semantic.roles).map(r=>r.path)
 ])assert.equal(check(path),'./assets/season1-candidates-28/'+path);
 for(const dir of ['npc','boss','motion','cast','levels/m1']){
  assert.throws(()=>check(dir+'/missing.png'),/Fuera del índice/);
 }
 assert.throws(()=>check('levels/m1/004.png'),/Arte sin rol revisado/);
 for(const map of [PILOT_LAYOUT,ARCHIVE_LAYOUT]){
  const items=[...map.footprints,...map.deco??[],...map.ground?.zones??[]];
  for(const path of [map.roof,map.ground?.base,...items.map(i=>i.asset)]){
   if(path?.startsWith('levels/'))candidatePath(index,map.id,map.id==='m1'?semantic:null,path);
  }
 }
});
