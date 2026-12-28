import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const base='public/assets/hd2d-art-pilot/';
const atlas=JSON.parse(readFileSync(base+'protagonist-pilot.json'));
const {assets}=JSON.parse(readFileSync(base+'manifest.json'));

test('Mercado · se conservan los siete originales RGBA de Dot',()=>{
  const originals=Object.values(assets);
  assert.equal(originals.length,6);
  for(const {file,sha256,width,height} of [...originals,{...atlas,file:base+atlas.image,width:768,height:480}]){
    const png=readFileSync(file);
    assert.equal(createHash('sha256').update(png).digest('hex'),sha256,file);
    assert.equal(png.readUInt32BE(16),width);
    assert.equal(png.readUInt32BE(20),height);
    assert.equal(png[25],6);
  }
});

test('Mercado · ocho poses en orden con los pies en el mismo pivote',()=>{
  assert.deepEqual(atlas.frames.map(f=>f.id),['idle','walk-contact-a','walk-passing','walk-contact-b','ready','quick-step','interact','recover']);
  atlas.frames.forEach(({x,y,w,h,pivot},i)=>{
    assert.deepEqual([x,y,w,h,pivot],[i%4*192,Math.floor(i/4)*240,192,240,[96,232]]);
  });
});
