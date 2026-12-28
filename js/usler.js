import {Builder} from './build.js?v=31';
import {flag} from './kanat.js';
import {districts} from './harekat.js';

export function outposts(w,ridge,s){
 const groups=districts.map((name,i)=>{
  const b=new Builder(i+55);
  b.cyl(4.7,6,6,0x6b7064,0,-6,0,12).cyl(4.85,4.85,.27,0xa1a89e,0,0,0,12);
  b.mass(4,1.5,2.5,-.7,.25,.32,{floors:1,wall:0x646e58,all:true});
  b.roof(4.25,.48,2.8,0x454e45,-.7,1.75,.32);
  b.cyl(.043,.07,4.5,0xbfcfcf,-3,.25,1.6);
  for(let j=-2;j<=2;j++)b.glow(.065,0xffdb7d,j,.35,3.25);
  const o=w.model(b.finish());flag(o,-2.27,4.13,1.6,.96);
  const tower=new Builder(2);tower.cyl(.55,.82,3.3,0x697569,2,.22,-1,8).mass(1.8,1.2,1.8,2,3.52,-1,{wall:0x364c50,all:true});
  tower.box(2,.16,2,0x333f42,2,4.72,-1).glow(.12,0xff4b31,2,4.9,-1);
  const clinic=new Builder(3);clinic.mass(2,1.25,1.5,2,.25,1.55,{wall:0xfffcf1,all:true});
  clinic.box(.23,.83,.1,0xd72d36,2,.91,2.4).box(.83,.23,.1,0xd72d36,2,.91,2.4);
  const t=w.model(tower.finish()),c=w.model(clinic.finish());
  o.add(t,c);w.scene.add(o);
  return {o,t,c}
 });
 let selected=-1;
 function update(){
  groups.forEach(({o,t,c},i)=>{
   const p=ridge.peaks[i];
   o.visible=s.bases[i]>0&&p.a.visible;
   t.visible=s.bases[i]>=2;c.visible=s.bases[i]>=3;
   o.position.copy(p.a.position);o.position.y+=.8*p.h;o.position.z+=6;
  })
 }
 function visit(i){
  update();const group=groups[i];
  if(!group.o.visible)return false;
  selected=i;w.siteView=true;w.anchor=group.o.position;
  Object.assign(w.cam,{tx:w.anchor.x,tz:w.anchor.z,tdist:w.w<w.h?65:43,taz:.16,ttilt:-.17,vx:0,vz:0});
  return true
 }
 return {update,visit,groups,get height(){return selected>=0&&w.anchor===groups[selected].o.position?w.anchor.y:0}}
}
