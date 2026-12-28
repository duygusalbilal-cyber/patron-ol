import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {regions} from './iller.mjs';
import {atlas} from './atlas.mjs';
import * as H from './holding.mjs';

const {instance:{exports:x}}=await WebAssembly.instantiate(readFileSync(new URL('../economy.wasm',import.meta.url)));
const S=new Float64Array(x.memory.buffer,x.state(),x.state_size());
const g={S,x,meta:{},lv:i=>S[16+4*i],totalLv:()=>S[16]};
const run=(...args)=>assert.ok(H.act(g,...args),args.join(' '));
const step=(n=1)=>{for(let i=0;i<n;i++)H.advance(g,30,()=>.5);};
x.reset_all();
assert.equal(regions.length,81);
assert.equal(new Set(regions.map((r,i)=>atlas(i))).size,81);
function inside([x,y],ring){
  let yes=false;
  for(let i=1;i<ring.length;i++){
    const [a,b]=ring[i-1],[c,d]=ring[i];
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes;
  }
  return yes;
}
for(let i=0;i<81;i++){
  S[11]=i;
  const r=regions[i];
  assert.equal(H.province(g),i);
  assert.equal(r.plots.length,3);
  for(const p of r.plots)assert.ok(r.paths.some(ring=>inside(p,ring)));
  assert.ok(r.radius>0);
  for(let j=0;j<5;j++)assert.doesNotMatch(H.panel(g,j,String,atlas,'il'),/NaN|undefined/);
}
S[11]=81;
assert.equal(H.province(g),0);
const s=H.state(g);
run('loan');assert.equal(S[2],0);assert.equal(H.act(g,'loan'),false);
x.spend(S[1]);step(3);assert.equal(s.defaults,1);
x.add_money(1e7);
run('repay');
run('share');step(3);assert.ok(s.dividend>0);
assert.equal(H.act(g,'expand'),false);
run('sell');run('acquire',1);
assert.equal(H.act(g,'acquire',1),false);
run('hire');run('promote');step();assert.ok(s.stock);
run('dispatch');run('auto');run('warehouse');
for(let i=0;i<3;i++){run('branch',i);run('plot',i);run('build',i,i);}
step(4);assert.ok(s.plots.every(p=>p.done));assert.ok(s.units>0);
const traffic=H.town(g).traffic;run('road');assert.ok(H.town(g).traffic<traffic);
s.morale=10;step();assert.equal(s.units,0);
run('bonus');run('salary');
for(let i=0;i<4;i++)run('luxury',i);
for(let i=0;i<3;i++)run('study');
run('inherit');run('expand');
step(50);
assert.ok(s.rivals[0].stores>1);
assert.ok(Number.isFinite(S[1]));
g.meta=JSON.parse(JSON.stringify(g.meta));
H.transfer(g);assert.equal(H.state(g).generation,2);
assert.equal(H.state(g).scale,1);
console.log('81 il, 243 arsa, 405 panel, holding döngüsü geçti');
