import * as T from 'three';
import {Builder} from './build.js?v=31';
import {jet} from './hava.js?v=40';
const red=0xd12335,coal=0x233340,steel=0x96a8b1,white=0xeff4f3;
function wing(span,sweep,chord){
 const p=[],idx=[],slices=16;
 for(const side of [-1,1])for(const q of [0,.22,.93,1]){
  const width=chord*(1-q*.67);
  for(let i=0;i<slices;i++){
   const a=i*Math.PI*2/slices;
   p.push(-sweep*q+Math.cos(a)*width,.1*q+.08*Math.sin(a)*width,span*q*side);
   if(!q)continue;
   const j=p.length/3-1,k=i===slices-1?j-i:j+1;
   idx.push(j,j-slices,k,k,j-slices,k-slices)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function crest(){
 const c=document.createElement('canvas');c.width=384;c.height=256;
 const a=c.getContext('2d');a.fillStyle='#db152e';a.fillRect(0,0,384,256);
 for(const [x,r,color] of [[143,69,'white'],[160,56,'#db152e']]){
  a.beginPath();a.arc(x,128,r,0,Math.PI*2);a.fillStyle=color;a.fill()
 }
 a.beginPath();for(let j=0;j<10;j++){const r=j%2?13:32;a.lineTo(231-r*Math.cos(j*.62832),128+r*Math.sin(j*.62832))}
 a.fillStyle='white';a.fill();const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map,side:T.DoubleSide})
}
let emblem;
export function flag(parent,x,y,z,size){
 const f=new T.Mesh(new T.PlaneGeometry(1.5*size,size,12,3),emblem??=crest());
 f.position.set(x,y,z);parent.add(f);return f
}
function fuselage(color,scale){
 const profile=[[-3.7,.025],[-2.85,.15],[-1,.36],[.65,.46],[1.5,.445],[2.16,.335],[2.6,.18],[2.73,.02]];
 const curve=new T.SplineCurve(profile.map(([x,y])=>new T.Vector2(y,x)));
 const g=new T.LatheGeometry(curve.getPoints(40),32).rotateZ(-Math.PI/2);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.34,metalness:.25}));
 m.scale.set(1,scale,1);m.castShadow=true;return m;
}
export function aircraft(type,mk){
 const a=new T.Group();a.rotation.order='YZX';a.userData.rotors=[];a.userData.lamps=[];
 const b=new Builder(20+type),heavy=type===1,delta=type===2;
 const skin=[white,0x9eafb8,0x586a7c,white,0xe49639][type];
 if(type>=3){
  const m=mk(jet(type===3?red:0x254d82));m.position.y=-1.35;a.add(m);
  if(type===4)b.box(5,.48,1.25,skin,-.15,-.15,0)
 }else{
  a.add(fuselage(skin,delta?.7:1));
  const wingSize=delta?4:heavy?7.1:5.6;
  const wingMat=new T.MeshStandardMaterial({color:skin,metalness:.28,roughness:.37,side:T.DoubleSide});
  const foil=new T.Mesh(wing(wingSize,delta?2.6:heavy?.92:.36,delta?2.1:.74),wingMat);foil.castShadow=true;foil.position.set(delta?.36:.1,.1,0);a.add(foil);
  const tail=new T.Mesh(wing(1.55,.6,.52),wingMat);tail.position.set(-2.7,.21,0);a.add(tail);
  for(const s of [-1,1]){
   const fin=new T.Mesh(wing(1,.42,.46),wingMat);fin.geometry.setDrawRange(0,288);fin.rotation.x=1.07;fin.position.set(-2.97,.18,s*.65);a.add(fin);
   const badge=flag(a,-3.08,.69,s*.385,.235);badge.rotation.x=1.07-Math.PI/2;
   b.pipe(.035,2.43,coal,-.31,.025,s*.34);
   if(heavy){b.pipe(.235,1.48,steel,-.1,.09,s*1.45,'x',24);b.pipe(.24,.09,red,.65,.09,s*1.45,'x',24)}
   if(delta){b.pipe(.22,.48,coal,-2.46,0,s*.32,'x',22);b.pipe(.19,.05,0x0a1118,-2.71,0,s*.32,'x',22)}
   const light=new T.Mesh(new T.SphereGeometry(.065,10,8),new T.MeshBasicMaterial({color:s===1?0xe60e22:0x18ff88}));
   light.position.set(delta?-2.23:heavy?-.82:-.26,.21,wingSize*s);a.add(light);a.userData.lamps.push(light)
  }
  if(!delta){
   for(const z of heavy?[-1.45,1.45]:[0]){
    const rotor=new T.Group();rotor.position.set(heavy?.78:-3.03,heavy?.09:0,z);
    const blade=new T.BoxGeometry(.045,.075,1.75),mat=new T.MeshStandardMaterial({color:coal});
    for(let j=0;j<2;j++){const m=new T.Mesh(blade,mat);m.rotation.x=j*Math.PI/2;rotor.add(m)}
    a.add(rotor);a.userData.rotors.push(rotor)
   }
   b.ball(.25,0x859099,1.58,-.48,0,1,2).ball(.15,0x132b37,1.73,-.53,0,1,2)
  }
  b.pipe(.055,1.08,steel,2.98,0,0).pipe(.39,.13,red,1.99,0,0,'x',28);
  b.dome(.31,coal,.95,.32,0,.48);
  for(let i=0;i<6;i++)b.box(.06,.02,.21,coal,-1.5+i*.12,.315,0)
 }
 const shell=mk(b.finish());a.add(shell);
 const air=new T.Mesh(new T.SphereGeometry(.061,8,6),new T.MeshBasicMaterial({color:0xffffff}));
 air.position.set(0,type>=3?.7:.53,0);a.userData.beacon=air;a.add(air);
 return a
}
export function spin(a,t){
 for(const r of a.userData.rotors)r.rotation.x=t*39;
 a.userData.beacon.visible=t%1.38<.11;
}
