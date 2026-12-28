import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {company} from './sirket.js';
const x=(await WebAssembly.instantiate(readFileSync(new URL('../economy.wasm',import.meta.url)),{})).instance.exports;
const S=new Float64Array(x.memory.buffer,x.state(),x.state_size());
x.reset_all();
const g={x,S,meta:{},totalLv:()=>0,managers:()=>1,lv:()=>1,save(){}};
const {s,action,closeDay,strike}=company(g,()=>{},()=>{},()=>.5);
const total=S[3];
action('loan');assert.equal(S[3],total);
S[1]=0;for(let i=0;i<3;i++)closeDay();
assert.equal(s.late,3);action('rescue');assert.equal(s.loan.left,8);
x.add_money(1e10);action('repay');assert.equal(s.loan,null);
action('hire',0);s.team[0].mood=1;assert.ok(strike());action('peace');assert.ok(!strike());
for(let i=0;i<12;i++){action('branch',i);action('make',i);assert.ok(s.branches[i].stock)}
for(let i=0;i<3;i++)action('merge',i);
action('own',4);action('own',5);S[9]=10;
for(let i=0;i<10;i++){action('story');assert.equal(s.chapter,i+1)}
const a=S[1];action('story');assert.equal(S[1],a);
action('buy',0,3);action('sell',0,3);assert.ok(S[1]<a&&S[1]>a-5);
console.log('Kredi, iflas, grev, üretim, hikâye, borsa geçti');
