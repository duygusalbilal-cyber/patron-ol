import * as T from 'three';
import {Builder} from './build.js?v=31';
import {aircraft,flag,spin} from './kanat.js';
const ivory=0xf1deba,trim=0xffefda,roof=0x236563,gold=0xe3b052,stone=0xa2998a,navy=0x203246;
function palace(b){
 for(const sign of [-1,1]){
  b.mass(6,4,6,sign*6,0,-.6,{wall:ivory,trim,floors:3,band:true,all:true});
  b.roof(6.6,1.4,6.75,roof,sign*6,4,-.6);
  b.mass(3,5,7,sign*9.1,0,0,{wall:ivory,trim,floors:3,all:true});
  b.roof(3.6,1.3,7.6,roof,sign*9.1,5,0);
  for(let i=0;i<5;i++)b.cyl(.11,.15,3.5,trim,sign*(3.6+i*.8),.12,2.73)
 }
 b.mass(7,5.5,7,0,0,0,{wall:ivory,trim,floors:3,all:true});
 b.box(8,.35,8,trim,0,5.5,0).cyl(2.3,2.5,1,ivory,0,5.85,0,12).dome(2.55,roof,0,6.83,0,.52);
 b.cyl(.045,.1,1,gold,0,8,0).ball(.14,gold,0,9,0);
 for(let i=0;i<5;i++)b.box(8-.35*i,.14,2-.28*i,ivory,0,.14*i,4.4-.12*i);
 for(const x of [-3,-2,-1,1,2,3])b.cyl(.15,.19,4.15,trim,x,.6,4.6,16).box(.46,.25,.46,gold,x,4.7,4.6);
 b.box(7.4,.28,2.1,trim,0,4.94,4.24).roof(7.55,.98,2.3,roof,0,5.22,4.24);
 b.cyl(1.64,1.75,.3,trim,0,0,7.85,32).cyl(1.49,1.49,.06,0x1598b6,0,.3,7.85,32).cyl(.14,.23,.72,gold,0,.32,7.85);
 b.cyl(.04,.055,6,0xeeeeee,-4,.15,5.7)
}
function intel(b){
 for(const d of [-1,1]){
  b.mass(5,5.5,9,d*4.2,0,-.25,{floors:4,wall:navy,trim:0x67788b,glass:0x204359,all:true,band:true});
  for(let j=0;j<6;j++)b.box(.14,6,.48,stone,d*(2+j*.85),0,4.36)
 }
 b.mass(4,7.2,6,0,0,-1,{floors:6,wall:0x364656,trim:stone,glass:0x133942,all:true});
 b.box(4,.5,3,navy,0,3.65,3.3).box(2.2,2.5,.3,0x121926,0,.1,2.1).pipe(.72,.15,gold,0,5.35,2.05,'z',32);
 b.cyl(.045,.07,7,trim,-7,.1,5)
}
function hangar(b){
 b.box(19,4,9,0x546774,0,0,-1).box(19.5,.26,9.55,0xcfdce1,0,4,-1);
 for(let i=-4;i<=4;i++)b.box(1.85,.09,6,0x203c56,i*2,4.32,-1);
 for(let i=-1;i<=1;i++){
  b.box(5.52,3.37,.12,navy,i*6,0,3.6);
  for(let j=0;j<9;j++)b.box(5.38,.29,.09,0x9aafba,i*6,.65+j*.31,3.69);
  b.bar(5.55,.095,.09,0xffc859,i*6,3.56,3.79);
  b.box(.09,.02,6,gold,i*6,.05,6.58)
 }
 b.mass(3.7,6,4,-8.5,0,-2,{wall:navy,all:true}).mass(5,1.8,5,-8.5,6,-2,{floors:1,glass:0x297391,wall:0x35647b,all:true});
 b.cyl(.05,.08,3,stone,-8.5,7.8,-2).glow(.12,0xff3933,-8.5,10.9,-2);
}
function title(parent,name,x,y,z,width){
 const c=document.createElement('canvas');c.width=768;c.height=92;
 const ctx=c.getContext('2d');ctx.fillStyle='#152b40';ctx.fillRect(0,0,768,92);
 ctx.fillStyle='#ffe7ae';ctx.font='bold 51px system-ui';ctx.textAlign='center';ctx.fillText(name,384,65,724);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const board=new T.Mesh(new T.PlaneGeometry(width,width*92/768),new T.MeshBasicMaterial({map}));board.position.set(x,y,z);parent.add(board)
}
export function capital(w,mk,s){
 const hub=new T.Group(),list=[],flags=[];w.scene.add(hub);
 const b=new Builder(12);
 b.slab(77,35,.89,0x7b8b82,0,-.99,0,2).slab(76,34,.12,0x649556,0,-.12,0,2);
 b.box(76,.06,4,0x464e56,0,.015,10);
 for(let i=-36;i<=36;i+=3)b.box(1.6,.015,.075,trim,i,.08,10);
 b.box(62,.14,3.65,0x444b52,0,.02,-13);
 for(let i=-30;i<=30;i+=2){b.box(.8,.01,.075,trim,i,.17,-13);b.glow(.04,0xffd776,i,.2,-11.28)}
 for(let i=-35;i<=35;i+=2)for(const z of [-9,14]){
  b.cyl(.09,.13,1,0x695040,i,.06,z,7).ball(.69,i%3?0x296f48:0x4d954b,i,1.12,z,1.4)
 }
 hub.add(mk(b.finish()));
 const labels=['BAŞKANLIK SARAYI','MİT • BAŞKANLIK','YERLİ İHA · SİHA ÜRETİM MERKEZİ'];
 [palace,intel,hangar].forEach((fn,i)=>{
  const k=new Builder(100+i);k.slab(i===1?18:24,17,.12,0xd8d3bd,0,.015,0,.66);fn(k);
  const a=mk(k.finish());a.position.set([0,-23,24][i],.14,-1.1);hub.add(a);list.push(a);
  title(a,labels[i],0,[5.12,3.3,4.22][i],[5.62,4.68,3.85][i],[6.7,4.35,13][i]);
  if(i!==2)flags.push(flag(a,i===0?-3:-6,i===0?5.37:6.25,i===0?5.7:5,1.32))
 });
 const parked=[0,1,2].map((k,i)=>{const a=aircraft(k,mk);a.scale.setScalar(.38);a.position.set(18+6*i,.52,5.46);a.rotation.y=-Math.PI/2;hub.add(a);return a});
 const prop=new T.Mesh(new T.BoxGeometry(2.2,.6,.1),new T.MeshStandardMaterial({color:0xe6eded}));prop.position.set(15.5,9,-3.1);hub.add(prop);
 const fleet=[0,1,2,3,4].map((i)=>{
  const a=aircraft(i,mk);a.scale.setScalar(i===3||i===4?1.16:.84);
  w.scene.add(a);return a
 });
 const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x18232b,transparent:true,map:w.radial,opacity:.35,depthWrite:false}),5);
 shadows.frustumCulled=false;w.scene.add(shadows);
 const ghost=new T.Object3D(),rel=new T.Vector3(),temp=new T.Vector3();
 let prev=-1,view=-1,style=0,orbit=0,t=0;
 function layout(){
  prev=w.regionIndex;
  const spots=[[0,-63],[-16,-65],[17,-65],[-37,-66],[38,-66],[-66,0],[-68,34],[-76,-39]];
  const [x,z]=spots.find(([x,z])=>[-37,0,37].every(d=>[-17,0,17].every(e=>w.onLand(x+d,z+e)))&&!w.sites?.some(({mesh:m})=>Math.abs(m.position.x-x)<48&&Math.abs(m.position.z-z)<27))||[0,-63];
  hub.position.set(x,.04,z);
  w.shadowDirty=true
 }
 function visit(i){
  stop();const p=i===3?hub.position.clone():list[i].getWorldPosition(new T.Vector3());
  w.siteView=true;w.anchor=p;
  Object.assign(w.cam,{tx:p.x,tz:p.z,tdist:i===3?(w.w<w.h?165:128):(w.w<w.h?108:60),taz:.16,ttilt:-.15,vx:0,vz:0})
 }
 const bar=document.getElementById('aircam');
 function stop(){view=-1;bar.hidden=true;document.body.classList.remove('airborne');w.resize()}
 function follow(i){view=i;bar.querySelector('em').textContent='Takip';style=0;orbit=0;bar.hidden=false;document.body.classList.add('airborne');bar.querySelector('strong').textContent=s.names[i]}
 bar.onclick=e=>{
  const a=e.target.dataset.air;
  if(a==='back'){stop();w.overview()}
  if(a==='next')follow((view+1)%5);
  if(a==='cam'){style=(style+1)%4;bar.querySelector('em').textContent=['Takip','Yandan','Yörünge','Kokpit'][style]}
  if(a==='photo')window.__game.sim.walk.photo()
 };
 addEventListener('keydown',e=>{if(view>=0&&e.code==='Escape'){stop();w.overview()}});
 function update(dt){
  if(prev!==w.regionIndex)layout();
  t+=dt*(s.slow&&view>=0?.4:1);orbit+=dt*.34;prop.rotation.y=t*1.14;
  for(const f of flags){
   const a=f.geometry.attributes.position;
   for(let i=0;i<a.count;i++)a.setZ(i,(a.getX(i)+1)*.11*Math.sin(t*5-a.getX(i)*4));a.needsUpdate=true
  }
  parked.forEach((a,i)=>{a.visible=s.stock[i]>0||s.queue.some(q=>q.i===i);if(a.visible)spin(a,t)});
  fleet.forEach((a,i)=>{
   const radius=87+i*15,period=49+i*9;
   const u=t*Math.PI*2/period+i*1.78;
   const show=s.parade>0&&i<3;
   const theta=show?t*.18:u;
   let x=radius*Math.sin(theta),z=(i%2?1:-1)*(radius*.36*Math.sin(2*theta)),y=26+i*2+3*Math.cos(theta);
   let vx=radius*Math.cos(theta),vz=(i%2?1:-1)*radius*.72*Math.cos(2*theta);
   if(show){x=82*Math.sin(theta)-i*6;z=24*Math.sin(theta*2)+i*8-8;y=27+i;vx=82*Math.cos(theta);vz=48*Math.cos(theta*2)}
   if(i===2&&!show){z=-z;vz=-vz}
   a.position.set(x,y,z);
   a.rotation.set(.38*Math.sin(theta),Math.atan2(-vz,vx),-.045*Math.sin(theta),'YZX');
   a.visible=view===i||s.traffic>i||show||s.missions.some(q=>q.type===i);
   spin(a,t+i);
   ghost.position.set(x,.06,z);ghost.scale.set(a.visible?7:0,1,11);ghost.rotation.y=a.rotation.y;ghost.updateMatrix();shadows.setMatrixAt(i,ghost.matrix)
  });
  shadows.instanceMatrix.needsUpdate=true;
  if(view>=0){
   const a=fleet[view],cam=w.camera;
   const d=w.w<w.h?26:16;
   if(style===0)rel.set(-d,d*.35,d*.42);
   if(style===1)rel.set(2,4,d);
   if(style===2)rel.set(d*Math.sin(orbit),d*.38,d*Math.cos(orbit));
   if(style===3)rel.set(2,1.25,0);
   cam.position.copy(rel.applyQuaternion(a.quaternion)).add(a.position);
   temp.set(style===3?28:0,0,0).applyQuaternion(a.quaternion).add(a.position);cam.lookAt(temp);
   for(const cloud of [w.weather.rain,w.weather.snow]){
    const u=cloud.material.uniforms;u.c.value.set(a.position.x,0,a.position.z);u.s.value=126
   }
   cam.near=.09;cam.fov=style===3?72:48;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
 }
 return {update,follow,visit,stop,fleet,hub,list,get active(){return view>=0}}
}
