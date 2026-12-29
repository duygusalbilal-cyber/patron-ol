import test from 'node:test';
import assert from 'node:assert/strict';
import {country,localities,phases} from './ulke.js';
import {voices} from './ses50.js';
import {readFileSync} from 'node:fs';
function setup(){
 const c={news:[],team:[],day:1,rep:50,price:1};
 const g={meta:{},S:Array(12).fill(0),x:{spend:()=>true,add_money(){}}};
 const w={localSnow:false};
 const C={s:c,log(k,t){if(k==='news')c.news.unshift({t})},rep(n){c.rep+=n},count:()=>0,strike:()=>false};
 return {g,w,c,...country(g,C,w)}
}
test('il, ekonomi ve ses envanteri',()=>{
 assert.equal(localities.length,81);assert.equal(phases.length,10);
 assert.equal(localities[33][0],'Boğaz Köprüsü');
 assert.ok(localities.every(([a,b])=>a&&b));
 for(const k of Object.keys(voices))assert.ok(readFileSync(new URL('../assets/ses/'+k+'.mp3',import.meta.url)).length>12000)
});
test('tatbikat, gerçek afet ve artçı birbirinden ayrılır',()=>{
 const {s,risk,poll,tick}=setup();const old=poll();risk('quake',true);
 assert.equal(poll(),old);risk('quake');risk('quake');assert.equal(s.active.length,1);
 tick(21);tick(21);assert.equal(s.active.length,2);assert.ok(poll()<old)
});
test('uydu ve inşaat bitişi tek ödül verir',()=>{
 const {s,tick,c}=setup();s.sites[2]={left:30};s.flight=15;tick(18);assert.equal(s.sat,1);
 assert.ok(s.sites[2]);tick(20);tick(1);assert.equal(s.sat,1);assert.equal(c.rep,56);assert.equal(s.sites[2],undefined)
});
test('don, sera, su ve düşük halk desteği',()=>{
 const {s,tick,w,c}=setup();s.fields=[{i:1,left:40}];w.localSnow=true;
 tick(10);assert.ok(s.fields[0].left>36);s.greenhouse=true;tick(10);assert.ok(s.fields[0].left<28);
 s.office=2;s.support=2;c.day++;tick(1);assert.equal(s.office,0);assert.equal(s.water,76)
});
