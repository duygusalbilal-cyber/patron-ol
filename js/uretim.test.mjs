import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {factory,models,jobs,cases,policies,upgrades} from './uretim.js';
import {forecast,profiles} from './bolge.js';

test('81 il tam bir iklim bölgesinde, ova ve yüksek kesim ayrılıyor',()=>{
 const names=readFileSync(new URL('./turkiye.js',import.meta.url),'utf8').match(/IL81 = '([^']+)'/)[1].split(',');
 const actual=profiles.flatMap(a=>a[4].split(' '));
 assert.equal(actual.length,81);assert.deepEqual(actual.sort(),names.sort());
 for(let d=1;d<101;d++){
  const adana=forecast('Adana','kis',d);
  assert.ok(!adana.snow&&adana.highland&&!adana.choices.includes('tipi'));
  assert.ok(forecast('Erzurum','kis',d).snow);
  assert.ok(names.every(n=>!forecast(n,'yaz',d).snow))
 }
});
function init(){
 const S=[0,1e6],g={S,meta:{},save(){},x:{spend(v){if(S[1]<v)return false;S[1]-=v;return true},add_money(v){S[1]+=v}}};
 const C={rep(){},log(){},s:{day:1,branches:[{},{},{stock:0}],items:[],team:[{skill:30,tired:45,mood:70}]}};
 return {...factory(g,C,()=>{}),C,S}
}
test('teşvikli siparişin gerçek bedeli, iptal ve bakiye',()=>{
 const {doIt,s,S}=init();
 doIt('policy',3);doIt('make',4);assert.equal(s.queue[0].paid,2030);
 doIt('cancel',0);assert.equal(S[1],1e6-230-1015);
 S[1]=0;doIt('make',0);assert.equal(s.queue.length,0)
});
test('yatırım, sıra, ihale, satış ve paralel üretim',()=>{
 const {doIt,s,tick,S}=init();
 upgrades.forEach((_,i)=>doIt('upgrade',i));
 models.forEach((_,i)=>doIt('make',i));
 doIt('swap',4);doIt('rush',0);tick(70);
 assert.deepEqual(s.stock,[1,0,0,0,1]);doIt('order');assert.equal(s.contract,1);
 doIt('sell',4);assert.equal(s.sales,1);
 doIt('auto');doIt('make',1);tick(70);tick(70);
 assert.equal(s.sales,2);assert.equal(S[1],1e6+s.net)
});
test('sekiz görev, meşgul araç, yıpranma ve bakım',()=>{
 const {doIt,s,tick,C}=init();
 for(const [i,[,type]] of jobs.entries()){
  s.stock[type]=1;doIt('mission',i);doIt('sell',type);assert.equal(s.stock[type],1);tick(60);
  assert.equal(s.done[i],1)
 }
 assert.equal(s.insured,1);assert.equal(C.s.branches[2].stock,5);
 doIt('mission',0);tick(60);assert.equal(s.wear[0],100);
 doIt('mission',0);assert.equal(s.missions.length,0);doIt('repair',0);assert.equal(s.wear[0],0)
});
test('günlük karar ve dosya sınırları',()=>{
 const {doIt,s,C}=init();
 policies.forEach((_,i)=>{
  doIt('case',cases[i][3]);doIt('case',0);doIt('policy',i);doIt('policy',4);C.s.day++
 });
 assert.equal(s.merit,6);assert.equal(s.insured,1);assert.equal(C.s.team[0].skill,33);assert.ok(s.parade)
});

import {campaign,chapters} from './harekat.js';
test('yedi üs, devam eden kayıt, 100 bölüm, tek seferlik ödül',()=>{
 let cash=100000;
 const g={meta:{},x:{spend(v){if(cash<v)return false;cash-=v;return true},add_money(v){cash+=v}},save(){}};
 const load=()=>campaign(g,{log(){},rep(){}},()=>{});
 let op=load();
 op.act('begin',0);assert.equal(op.s.active,null);
 for(let i=0;i<7;i++){
  for(let j=0;j<4;j++)op.act('base',i);
  assert.equal(op.s.bases[i],3)
 }
 for(let i=0;i<chapters.length;i++){
  op.act('rest');op.act('begin',i%3);op.tick(10);
  const balance=cash;
  op.act('begin',1);assert.equal(cash,balance);
  g.meta=JSON.parse(JSON.stringify(g.meta));op=load();
  op.tick(100);assert.equal(op.s.stage,i+1);assert.equal(cash,balance+op.s.records[0].bonus)
 }
 const balance=cash;op.act('begin',0);op.tick(100);assert.equal(cash,balance);
 assert.equal(op.s.threat,0);assert.equal(op.s.records.length,100);assert.ok(op.s.ending)
});
