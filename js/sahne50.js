import * as T from 'three';
import {Builder} from './build.js?v=31';
import {localities} from './ulke.js';
import {Crowd} from './vehicles.js?v=31';
import {simge,simgeEk} from './simge.js?v=52';
import {speak} from './replik.js?v=50';
export function cityLife(w,g,C,s){
 const model=(fn,parent=w.scene,x=0,y=0,z=0)=>{
  const b=new Builder(123);fn(b);const a=w.model(b.finish());a.position.set(x,y,z);parent.add(a);return a
 };
 const group=(x,z)=>{const a=new T.Group();w.scene.add(a);a.position.set(x,0,z);return a};
 const green=0x36704a,rust=0xc85832,cream=0xffe4b2,ink=0x293947,yellow=0xf7b63b;
 const farm=group(-54,23),room=group(-54,0),launch=group(-54,-22),town=group(-54,46);
 const places={farm,room,launch,town};w.simgeYer=town.position;
 const base=(p,col)=>model(b=>b.slab(24,18,.7,col,0,-.7,0,1),p);
 base(farm,0x879b41);base(launch,0x405265);base(town,0x91ad68);
 model(b=>{
  b.mass(6,3,4,-7,0,-5,{wall:rust}).roof(6.6,2,4.6,0x673827,-7,3,-5);
  for(let i=0;i<2;i++)b.cyl(1.14,1.14,4.6,0xd2d5c5,-2.3+i*2.6,0,-6).dome(1.16,ink,-2.3+i*2.6,4.6,-6,.5);
  for(let i=0;i<14;i++)b.box(.06,.6,15,cream,-11.5+i*1.7,0,0);
  for(let i=0;i<10;i++)b.box(1.9,.065,5,0x915335,-10+i*2.2,.01,2);
 },farm);
 const herd=Array.from({length:10},(_,i)=>model(b=>{
  const fur=[0xf9ebd6,0x8c5435,0xe8e3cb][i%3];
  b.box(.77,.65,1.35,fur,0,.5,0).box(.57,.57,.57,0x674332,0,.83,.73);
  for(const d of [-1,1]){
   for(const z of [-.45,.45])b.box(.13,.62,.14,0x3b3129,d*.29,0,z);
   b.ball(.06,0x111111,d*.16,1.13,1.01).cyl(.018,.065,.28,cream,d*.27,1.31,.76)
  }
 },farm,-10+i*2.2,.06,2));
 const harvest=Array.from({length:10},(_,i)=>model(b=>{
  for(let j=0;j<12;j++)b.ball(.36,[yellow,cream,0xff862a,green,0x895526][i%5],j%2*.8-.4,.45,Math.floor(j/2)*.76-2,1.3)
 },farm,-10+i*2.2,.08,2));
 model(b=>{
  b.box(12,.3,10,0xbe916e,0,0,0).box(12,4,.25,cream,0,0,-5).box(.22,4,10,cream,-6,0,0);
  for(let i=-1;i<=1;i++)b.box(2.4,1.9,.1,0x79c2d9,i*2.6,1.4,-4.8);
  b.box(3,.7,4,ink,-4,.32,-2).box(2.95,.2,3.95,0xe9ede2,-4,1,-2).box(2.85,.15,2.4,green,-4,1.22,-1.3);
 },room);
 const furniture=[model(b=>b.box(4,.8,1.4,0x1e696d,2,.35,0).box(4,1,.36,0x248488,2,.87,-.62),room),
 model(b=>{for(let i=0;i<5;i++){b.box(2,.1,.55,0x563626,4.5,.35+i*.62,-4.45);for(let j=0;j<7;j++)b.box(.22,.47,.35,[rust,ink,green][(i+j)%3],3.7+j*.24,.44+i*.62,-4.45)}},room),
 model(b=>b.box(6,.04,3,0x992c36,.8,.32,2.6).box(5.6,.02,2.6,cream,.8,.37,2.6),room)];
 model(b=>{
  b.cyl(4,4,.28,0xa4adb4,0,0,0).cyl(3,3,.13,ink,0,.28,0);
  b.mass(5,3,5,-8,0,-4,{wall:cream,all:true,band:true});
  for(const d of [-1,1])b.box(.25,11,.25,rust,3*d,0,-2);
  for(let i=0;i<8;i++)b.box(6,.2,.25,cream,0,1.3*i,-2);
 },launch);
 const rocket=model(b=>{
  b.cyl(.82,.82,8,0xf1f4f5,0,0,0,28).cyl(.04,.82,2.3,cream,0,8,0,28);
  for(const i of [1,6])b.cyl(.84,.84,.63,rust,0,i,0);
  for(const d of [-1,1])b.cyl(.45,.45,4,cream,d*1.15,0,0).cyl(.04,.45,1,rust,d*1.15,4,0).cyl(.26,.45,.6,ink,d*1.15,-.4,0)
 },launch,0,.8,0);
 const flame=model(b=>b.cyl(.8,.02,4,0xff7f1a,0,-4,0).glow(.65,0xffe69a,0,-1,0),rocket);
 const heli=model(b=>b.ball(.8,0xd52c33,0,0,0,.8,2).ball(.65,0x285976,0,.06,1,.75,1).box(.24,.27,3,cream,0,0,-2).box(.2,1,.54,rust,0,0,-3.3).cyl(.06,.06,.5,ink,0,.55,0),launch);
 const rotor=model(b=>b.box(6,.05,.16,ink).box(.16,.05,6,ink),heli,0,1,0);
 let mark,index=-1;
 function monument(i){
  if(mark){town.remove(mark);mark.traverse(m=>m.geometry?.dispose())}
  index=i;
  // Try flat parcels outside the road grid before falling back to a platform.
  const occupied=(w.sites||[]).map(v=>v.mesh.position);
  const spots=[];
  for(const x of [-54,-82,82,110,-110])for(const z of [23,0,-23,46,69,92,-46])spots.push([x,z]);
  for(const area of [farm,room,launch,town]){
   const spot=spots.find(([x,z])=>[-12,0,12].every(d=>[-9,0,9].every(e=>w.onLand(x+d,z+e)))&&
     !(x>50&&z>-5&&z<95)&&!(x>0&&Math.abs(z+13)<32&&x<90)&&z>-40&&occupied.every(p=>Math.abs(p.x-x)>23||Math.abs(p.z-z)>19));
   if(spot)area.position.set(spot[0],0,spot[1]);
   occupied.push(area.position)
  }
  const style=localities[i][0];
  mark=model(b=>{
   simgeEk(b,i);
   if(simge(b,i,style)){}else if(/köprü/i.test(style)||i===0){
    b.box(20,.08,9,0x308a9e,0,0,0).box(22,.47,3,cream,0,2,0);
    for(let j=-4;j<=4;j++)b.box(.5,2,3,0xb9936e,j*2.3,0,0);
    if(i!==0)for(const d of [-1,1]){
     for(const z of [-1.75,1.75])b.box(.44,9,.44,ink,d*6,0,z);
     b.box(.5,.44,4,ink,d*6,8.5,0);
     for(let j=1;j<20;j++)for(const z of [-1.5,1.5])b.box(.055,1+5*(j/20)**2,.06,cream,d*j*.29,2.46,z)
    }
   }else if(i===5){
    for(let j=0;j<6;j++)b.box(17-j*.7,.26,11-j*.6,cream,0,.26*j,0);
    for(let j=-5;j<=5;j++)for(const z of [-3,3])b.box(.68,4,.68,0xe4bf83,1.2*j,1.55,z);
    b.box(13.6,1,7.2,cream,0,5.55,0)
   }else if(i===49||/Dağ|Uludağ|Palandöken|Kaçkar|Cilo|Erciyes/.test(style)){
    for(let j=-2;j<=2;j++){const h=6+Math.cos(j*3)*2;b.cyl(.68,2.4,h,0xb89167,j*4,0,j%2,9).cyl(.1,1.55,2,i===49?0x764638:0xffffff,j*4,h,j%2,8)}
   }else if(/Saat/.test(style)){
    for(let j=0;j<4;j++)b.mass(4-j*.7,2,4-j*.7,0,j*2,0,{wall:cream,all:true});
    b.pipe(.64,.1,0xffffff,0,7,1,'z',24).box(.09,.48,.1,ink,0,7,1.12).box(.35,.09,.1,ink,.17,7,1.12).dome(1.6,green,0,8,0,.8)
   }else{
    const tint=[0xb16a49,0xe8c989,0xf3eee0,0x97b5b3,0xd9956a][i%5];
    for(let j=-1;j<=1;j++){
     const h=2+((i+3*j+5)%4);b.mass(4,h,5,5*j,0,0,{wall:tint,all:true,floors:2});
     if(/Kale|Surlar|Ani/.test(style))for(let k=-2;k<=2;k++)b.box(.5,.7,.6,tint,5*j+k*.83,h,2.3);
     else b.roof(4.5,1.3,5.5,i%2?rust:green,5*j,h,0)
    }
   }
   for(let j=0;j<9;j++){b.cyl(.12,.2,1,0x815634,j*2.4-10,0,6).ball(.79,green,j*2.4-10,1.48,6);if(!i)b.ball(.21,0xff8312,j*2.4-10,1.58,6.72)}
  },town)
 }
 const pets=Array.from({length:4},(_,j)=>model(b=>{
  const col=[0xb8774e,0x504136,0xd9b697,0x282828][j];
  b.box(.19,.18,.38,col,0,.12,0).ball(.12,col,0,.32,.19).box(.05,.2,.06,col,0,.22,-.19);
  for(const d of [-1,1]){b.cyl(.01,.045,.09,col,d*.06,.4,.2);for(const z of [-.12,.12])b.box(.04,.14,.05,col,d*.06,0,z)}
 }));
 const shop=model(b=>{
  for(const z of [-1,1])b.box(.06,1.6,.06,ink,0,0,z);
  b.box(.9,.16,2.4,0x326682,0,1.6,0).box(.5,.36,2.2,cream,0,0,0);
  for(let i=0;i<7;i++)b.box(.32,.08,1.5,i%2?cream:rust,3+i*.32,1.55,-6);
  b.box(2,.75,1,0x804631,4,0,-6);
  for(let j=0;j<6;j++)b.ball(.14,0xff9225,3.25+j*.3,.84,-6)
 },w.scene,4.98,.1,3);
 const construction=model(b=>{
  b.box(9,.16,9,0x917560);
  for(let j=-1;j<=1;j++)for(const z of [-4,4])b.box(.28,4,.28,cream,4*j,0,z);
  for(let j=-4;j<=4;j++)b.box(8.5,.04,.06,ink,0,.18,j)
 });
 const response=group(0,0);
 const emergency=model(b=>{
  b.box(1,1,2,cream,0,.2,0).box(.98,.66,.55,rust,0,.15,1.12).box(.95,.25,.06,0x436788,0,.69,1.42);
  for(const d of [-1,1]){b.box(.05,.12,1.8,rust,d*.51,.68,0);for(const z of [-.67,.86])b.pipe(.21,.16,ink,d*.49,.22,z,'x')}
  b.glow(.11,0xe72b35,.32,1.32,0).glow(.11,0x36a4f9,-.32,1.32,0)
 },response);
 const rubble=model(b=>{for(let i=0;i<25;i++)b.box(.6,.3+i%4*.16,.7,i%2?0xb8a28c:0x807269,Math.cos(i*8)*4,0,Math.sin(i*7)*2,i)},response);
 const roadwork=model(b=>{for(let d=-2;d<=2;d++)b.cyl(.045,.16,.4,0xff6311,0,.02,d*.6).cyl(.085,.11,.07,cream,0,.21,d*.6)},w.scene,5,.04,0);
 const lamps=[];
 for(const side of [-1,1]){
  const pole=model(b=>b.cyl(.04,.06,1.5,ink).box(.22,.64,.17,ink,0,1.3,0),w.scene,6.3+side*1.26,.06,side*1.3);
  const bulb=new T.Mesh(new T.SphereGeometry(.075,8,6),new T.MeshBasicMaterial());pole.add(bulb);lamps.push(bulb)
 }
 const service=model(b=>{
  b.box(1,.63,2.2,green,0,.25,0).box(.96,.74,.7,cream,0,.19,1.15).box(.93,.19,.04,ink,0,.64,1.52);
  for(const d of [-1,1])for(const z of [-.8,1])b.pipe(.19,.12,ink,d*.5,.2,z,'x')
 });
 const pump=model(b=>{
  for(const d of [-1,1])b.box(.55,1.1,.46,d<0?green:rust,d,0,0).box(.42,.31,.07,ink,d,.55,.22).box(.09,1.4,.09,ink,d,1.1,0);
  b.box(3.9,.22,2.1,0x12917b,0,2.44,0).box(4,.07,2.2,cream,0,2.65,0)
 },w.scene,0,.04,41.3);
 const excavator=model(b=>{
  b.box(1.15,.32,1.75,ink,0,0,0).box(1,.5,1.38,yellow,0,.32,0).box(.65,.51,.69,0x334d63,-.12,.82,-.19)
 });
 const shovel=model(b=>b.box(.18,1.41,.16,yellow).box(.24,.18,1.5,yellow,0,1.3,.65).box(.45,.55,.5,ink,0,.91,1.45),excavator,.35,.66,.42);
 const drum=model(b=>b.pipe(.53,1.4,cream,0,0,0,'z').box(.12,.13,1.4,rust,0,.49,0));
 const hats=new T.InstancedMesh(new T.SphereGeometry(.127,7,5),new T.MeshStandardMaterial({color:yellow}),5);
 w.scene.add(hats);hats.frustumCulled=false;
 const leaf=new T.InstancedMesh(new T.BoxGeometry(.13,.015,.085),new T.MeshStandardMaterial({color:0xc67022}),120);
 w.scene.add(leaf);leaf.frustumCulled=false;
 const flightLine=new Crowd(w.scene,10);
 const signal=()=>{
  const t=w.time;
  w.signalRed=Math.floor(t/7)%2===0;
  lamps.forEach((m,i)=>{const red=i?!w.signalRed:w.signalRed;m.material.color.set(red?0xff2411:0x27ff80);m.position.set(0,red?1.8:1.42,.11)});
  roadwork.visible=!!w.roadClosed;
  service.visible=t%75<31;service.position.set(-31,.04,(t%75)*2.3-36);
  const a=s.active[0];response.visible=!!a;
  if(s.active.some(a=>a.k==='power')){w.pools.visible=false;w.beam.visible=false}
  const fire=s.active.find(a=>a.k==='yangin');if(s.fire&&fire&&!fire.sent){fire.sent=true;w.afet.sondur?.()}
  if(a){
   const p=w.lotObj[a.i].group.position;response.position.copy(p);
   rubble.visible=['slide','quake','after','avalanche'].includes(a.k);
   emergency.position.set(5.8,.04,Math.min(5,a.age*.8-5));emergency.visible=a.med||a.age>4
  }
  flightLine.m.visible=!!w.jets;
  if(w.jets){for(let i=0;i<10;i++){obj.position.set(-9+((i*1.63+t*.65)%16),.25,66.1+i%2*.6);obj.rotation.set(0,1.57,0);obj.scale.setScalar(.95);obj.updateMatrix();flightLine.set(i,obj.matrix,t*7+i)}flightLine.done()}
  leaf.visible=w.season==='sonbahar';
  if(leaf.visible){leaf.count=Math.round(120*w.lod);for(let i=0;i<leaf.count;i++){obj.position.set(Math.sin(82*i)*33+Math.sin(t+i),.08+(i*.843+1000-t*.4)%4,Math.cos(i*9)*37);obj.rotation.set(t,i,Math.sin(t+i));obj.scale.setScalar(1);obj.updateMatrix();leaf.setMatrixAt(i,obj.matrix)}leaf.instanceMatrix.needsUpdate=true}
 };
 const workers=new Crowd(w.scene,5),obj=new T.Object3D();
 const chalk=new T.InstancedMesh(new T.PlaneGeometry(.1,.36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x303643,transparent:true,opacity:.52,depthWrite:false}),96);
 chalk.count=0;chalk.frustumCulled=false;w.scene.add(chalk);let track=0,prev=0,announcement=0;
 const period=()=>w.night>.59?'Gece • Pazar kapalı':w.rush?'Yoğun saat • Trafik yavaş':'Gündüz • Pazar açık';
 function visit(k){
  const a=places[k];w.siteView=true;w.anchor=a.position;
  Object.assign(w.cam,{tx:a.position.x,tz:a.position.z,tdist:(k==='room'?34:54)*(w.w<w.h?1.95:1),taz:.2,ttilt:k==='launch'?-.22:.07,vx:0,vz:0})
 }
 function update(dt){
  const t=w.time;
  signal();
  if(w.anchor===room.position){w.weather.rain.visible=w.weather.snow.visible=false}
  if(index!==g.S[11]%81)monument(g.S[11]%81);
  room.visible=!!s.home;furniture.forEach((m,i)=>m.visible=!!s.flags['decor'+i]);
  harvest.forEach((m,i)=>{const f=s.fields[i];const animal=f&&f.i>=5&&f.i<=7;
   herd[i].visible=!!animal;
   if(animal){herd[i].scale.setScalar([1,.75,.35][f.i-5]);herd[i].position.z=2+Math.sin(t*.76+i);herd[i].rotation.y=.7*Math.sin(t+i)}
   m.visible=!!f&&!animal;if(f)m.scale.y=Math.max(.1,1-f.left/58)});
  rocket.position.y=.8+(s.flight>0?Math.pow(15-s.flight,2)*.27:0);
  rocket.visible=!!s.space||s.flight>0;flame.visible=s.flight>0;flame.scale.y=.8+.3*Math.sin(t*24);
  heli.visible=!!s.heli;rotor.rotation.y=t*33;heli.position.set(24*Math.sin(t*.13),13+Math.cos(t*.45),24*Math.cos(t*.13));heli.rotation.y=t*.13+Math.PI/2;
  shop.visible=w.night<.6;
  pets.forEach((m,i)=>{m.position.set((i<2?5.08:-7.45)+.1*Math.sin(t),.1+.026*Math.abs(Math.sin(t*8)),Math.sin(t*.15+i*2)*10);m.rotation.y=Math.cos(t*.15+i*2)<0?Math.PI:0;if(i===3&&s.flags.pet&&w.walker)m.position.set(w.walker.x+.42,.1,w.walker.z+.36)});
  w.roadClosed=s.road>0||s.active.some(a=>['tipi','slide','avalanche'].includes(a.k));
  w.lotObj.forEach((o,i)=>{
   if(!o.body)return;
   const q=s.sites[i],damage=s.active.find(a=>a.i===i&&!a.drill);
   o.body.scale.y=q?Math.max(.015,Math.min(1,(21-q.left)/13)):1;
   o.body.rotation.z=damage?damage.loss*.002:0
  });
  const entry=Object.entries(s.sites)[0];
  excavator.visible=drum.visible=hats.visible=construction.visible=workers.m.visible=!!entry;
  if(entry){
   const p=w.lotObj[+entry[0]].group.position;
   excavator.position.set(p.x-3.6,.1,p.z+2+Math.sin(t*.7));shovel.rotation.x=.45+Math.sin(t*1.8)*.64;
   drum.position.set(p.x-4,1.13,p.z-1+Math.sin(t)*2);drum.rotation.z=t*3;
   construction.position.copy(p);construction.scale.y=Math.max(.05,Math.min(1,(27-entry[1].left)/10));
   for(let i=0;i<5;i++){obj.position.set(p.x+Math.sin(t*.65+i)*4,.12,p.z+4.55+i*.11);obj.rotation.set(0,Math.sign(Math.cos(t*.65+i))*1.57,0);obj.scale.setScalar(1);obj.updateMatrix();workers.set(i,obj.matrix,t*10);obj.position.y=.84;obj.updateMatrix();hats.setMatrixAt(i,obj.matrix)}workers.done();hats.instanceMatrix.needsUpdate=true
  }
  const pos=w.driver||w.walker;
  if(pos&&t-prev>.08&&(w.driver||w.localSnow)){
   prev=t;
   for(const d of [-1,1]){
    obj.position.set(pos.x+d*(w.driver?.24:.09)*pos.dz,.057,pos.z-d*(w.driver?.24:.09)*pos.dx);obj.rotation.set(0,Math.atan2(pos.dx,pos.dz),0);obj.scale.setScalar(w.driver?1:.48);obj.updateMatrix();
    chalk.setMatrixAt(track++%96,obj.matrix)
   }
   chalk.count=Math.min(96,track);chalk.instanceMatrix.needsUpdate=true
  }
  if(!pos)chalk.count=track=0;
  for(const a of [farm,launch,town,room]){
   const far=w.camera.position.distanceTo(a.position)>250&&w.lod<.7;
   a.visible=!far&&(a!==room||!!s.home)
  }
  if(t>announcement+65&&!document.querySelector('dialog[open]')&&!pos){announcement=t;speak('vnext'+(11+Math.floor(t/65)%3),false,true)}
 }
 return {visit,update,period}
}
