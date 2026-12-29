import assert from 'node:assert/strict';
import {district,offers} from './mahalle.mjs';
import {company} from './sirket.js';
import {readFileSync} from 'node:fs';
const x=(await WebAssembly.instantiate(readFileSync(new URL('../economy.wasm',import.meta.url)),{})).instance.exports;
x.reset_all();
const S=new Float64Array(x.memory.buffer,x.state(),x.state_size());
const g={S,x,meta:{},save(){},totalLv:()=>0};
const C=company(g),s=C.s;
let h=district(g,C,()=>{});
h.action('join',1);assert.equal(h.m.race,null);
h.action('join',0);
s.day++;h.progress();assert.equal(h.m.won.length,0);
for(const [i,[,,,k,n]] of offers.entries()){
 s.chapter=i;
 if(k>=0)s.branches[k].lv=1;
 h.action('join',i);
 const before=S[1],{reward}=h.m.race;
 if(k<0){S[9]+=n;h.progress()}
 else{
  s.branches[k].stock=1;h.action('deliver',i);
  assert.equal(s.branches[k].stock,0);
  h=district(g,C,()=>{});assert.equal(h.m.race.done,1);
  s.branches[k].stock=n;h.action('deliver',i);assert.equal(s.branches[k].stock,1)
 }
 assert.equal(S[1],before+reward);
 h.action('join',i);assert.equal(h.m.race,null)
}
assert.equal(h.m.won.length,10);
s.team.push({mood:96,tired:10});const before=S[1];
h.action('care');h.action('care');
assert.equal(S[1],before-30);assert.equal(s.team[0].mood,100);assert.equal(s.team[0].tired,0);
