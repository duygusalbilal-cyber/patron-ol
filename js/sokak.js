import {foot} from './yaya.js';
import {controls} from './surus.js';
import {ambient} from './sound.js?v=35';
import * as T from 'three';
import {Crowd} from './vehicles.js?v=31';
export function street(w,C,toast,speak,g){
 const s=C.s,cam=w.camera,scene=w.scene,$=id=>document.getElementById(id),keys=new Set(),pad=$('pad');
 const ctrl=controls(pad,keys),f=foot(w,C,g,keys);
 const group=(p=scene)=>{const g=new T.Group();p.add(g);return g};
 function box(p,c,x,y,z,a,b,d){
  const m=new T.Mesh(new T.BoxGeometry(a,b,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m;
 }
 const face=group();face.visible=false;
 const eyes=[];
 for(const side of [-1,1]){
  const eye=box(face,0x191516,side*.013,.602,.034,.006,.008,.005);
  eyes.push(eye);
  box(face,0x372824,side*.013,.611,.032,.012,.003,.004);
 }
 const lips=box(face,0x73362c,0,.585,.033,.018,.003,.005);
 const avatar=new Crowd(scene,2),hero=avatar.m;
 hero.visible=false;
 function car(k,color){
  const o=group();
  w.carMesh[k].forEach((m,i)=>o.add(new T.Mesh(m.geometry,i?m.material:new T.MeshStandardMaterial({color,metalness:.4,roughness:.24}))));
  o.visible=false;return o
 }
 const headlight=new T.SpotLight(0xffefcd,0,14,.56,.52,1.2);
 scene.add(headlight,headlight.target);
 const shadow=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,map:w.radial,opacity:.69,color:0x0c1324,depthWrite:false}));
 scene.add(shadow);shadow.visible=false;
 const auto=[car('sedan',0xfb9731),car('suv',0x162535)];
 for(const car of auto){
  const rear=box(car,0x1e2737,0,.22,-.753,.28,.08,.022);
  for(const side of [-1,1]){
   const lamp=box(car,0xff1a0a,.217*side,.24,-.68,.117,.034,.028);
   lamp.material.emissive.set(0x991804);
   const rim=box(car,0x494f5d,.266*side,.115,-.76,.13,.047,.035)
  }
 }
 const teams=[0xffffff,0x164d84,0xe43832].map((color,i)=>{
  const a=car(i===1?'sedan':'van',color);
  a.light=box(a,0x2277ff,0,i===1?.58:.82,0,.5,.1,.14);
  if(!i)for(const x of [-.42,.42]){box(a,0xde2222,x,.48,0,.03,.32,.09);box(a,0xde2222,x,.48,0,.03,.09,.32)}
  return a
 });
 const room=group();room.visible=false;
 box(room,0x85502d,0,0,0,6,.12,6);box(room,0x22383a,0,2,-3,6,4,.12);
 box(room,0x422b21,0,.45,.25,2.8,.12,1);
 for(const i of [-1,1]){box(room,0x26343a,i,.24,.25,.12,.45,.8);box(room,0x233742,i*2.8,1.4,2.8,.09,3,.09)}
 box(room,0x162735,0,.74,.2,.76,.48,.08);box(room,0x45ccbb,0,.74,.15,.69,.4,.01);
 box(room,0x1f344d,0,.39,-.59,.6,.68,.32);
 const crane=group(),arm=group(crane);crane.visible=false;
 box(crane,0xffa523,0,5,0,.3,10,.3);box(arm,0xffbb24,2,10,0,8,.28,.3);
 const cable=box(arm,0x354152,5,8.7,0,.04,2.6,.04);const loadBox=box(arm,0xf68525,5,7.4,0,1,.5,.6);
 const truck=car('van',0xffc628);
 const flag=box(crane,0xd32b31,.66,10.75,0,1.32,.75,.05);
 const ad=document.createElement('canvas');ad.width=512;ad.height=128;
 const ctx=ad.getContext('2d'),texture=new T.CanvasTexture(ad);texture.colorSpace=T.SRGBColorSpace;
 const rally=group();
 const banner=new T.Mesh(new T.PlaneGeometry(3.3,.72),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
 rally.add(banner);banner.position.y=1.34;
 for(const side of [-1,1])box(rally,0x7c5125,side*1.52,.88,0,.045,1.68,.045);
 const sign=new T.Mesh(new T.PlaneGeometry(3.4,.85),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));scene.add(sign);sign.position.set(2.1,1.55,4.83);
 box(scene,0x282c3a,2.1,.68,4.78,.085,1.36,.085);
 let signText='';
 function updateSign(){
  const name=C.strike()?(s.arrears?'MAAŞIMIZI İSTİYORUZ':'GREV VAR'):Math.floor(w.time/7)%2?s.brand.toLocaleUpperCase('tr')+'  •  '+s.rep+'/100':'PATRON OL  /  '+s.day+'. GÜN';
  if(name===signText)return;signText=name;
  ctx.fillStyle=C.strike()?'#ac2933':'#073249';ctx.fillRect(0,0,512,128);ctx.fillStyle='#f1d890';ctx.fillRect(0,114,512,7);
  ctx.font='bold 48px system-ui';ctx.textAlign='center';ctx.fillText(name,256,80,480);texture.needsUpdate=true
 }
 const lights=new T.InstancedMesh(new T.BoxGeometry(.17,.08,.04),new T.MeshBasicMaterial({color:0xff2418}),60);scene.add(lights);
 const parasol=new T.InstancedMesh(new T.ConeGeometry(.32,.14,10),new T.MeshStandardMaterial(),32);scene.add(parasol);
 const wet=new T.InstancedMesh(new T.CircleGeometry(1,18).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x92bfdb,transparent:true,depthWrite:false,metalness:.5,roughness:.08}),80);
 scene.add(wet);wet.frustumCulled=parasol.frustumCulled=lights.frustumCulled=false;
 const o=new T.Object3D(),pos=new T.Vector3();
 for(let i=0;i<80;i++){o.position.set((i%5-2)*12.6+5.7,.038,Math.sin(i*39)*34);o.scale.set(.22+i%4*.06,1,.66+i%3*.2);o.updateMatrix();wet.setMatrixAt(i,o.matrix)}
 for(let i=0;i<32;i++)parasol.setColorAt(i,new T.Color([0xde4855,0x438ebc,0xffcc32,0x21735c][i%4]));
 let mode='',x=5.8,z=5,angle=Math.PI,v=0,phase=0,first=false,dest,buildEnd=0,crash=0,next=55,photoNext=false,chatter=0,snow=0;
 const free=(a,b)=>Math.abs(a)<31.8&&Math.abs(b)<37.9&&(Math.abs(a-Math.round(a/12.6)*12.6)>4.9||Math.abs(b-Math.round(b/12.6)*12.6)<1.4);
 function stop(){
  face.visible=false;f.enable(false);mode='';w.driver=null;keys.clear();document.body.classList.remove('explore','driving');pad.hidden=true;headlight.intensity=0;shadow.visible=hero.visible=room.visible=false;auto.forEach(a=>a.visible=false);w.resize();w.overview();
 }
 function start(k,i){
  ctrl.reset();document.body.classList.toggle('driving',k==='drive');
  mode=k==='nav'?'walk':k;f.enable(mode==='walk');phase=0;v=0;first=false;x=6.3;z=5;angle=Math.PI;dest=null;
  if(k==='nav'){const p=w.lotObj[i].group.position;dest={x:p.x,z:p.z+5.45,n:w.lots[i].name};if(s.items[6]){x=dest.x;z=dest.z}}
  document.body.classList.add('explore');pad.hidden=false;
  room.visible=k==='office';room.position.copy(w.lotObj[9].group.position);room.position.y+=w.lotObj[9].h+.3;
  const attr=hero.geometry.attributes;
  for(const [key,col] of [['iS',s.items[9]?0x222232:[0x098e97,0xbd452a,0x434392][s.color]],['iK',[0xe5ae83,0xad6c49,0x79482c][s.skin]],['iH',[0x211715,0x894726,0xcccccc][s.hair]]]){
   new T.Color(col).toArray(attr[key].array);attr[key].needsUpdate=true
  }
  avatar.a.array[1]=0;hero.count=s.items[7]?2:1;
  if(mode!=='walk')speak(k==='office'?'ofis':k==='drive'?'taksi':k==='boat'?'sail':'sokak');
 }
 function photo(){photoNext=true}
 function key(k){if(mode==='walk'&&f.key(k))return;if(k==='assist')return ctrl.switchMode(angle);if(k==='Escape')stop();else if(k==='KeyV')first=!first;else if(k==='photo')photo();else keys.add(k)}
 addEventListener('keydown',e=>{if(mode&&!e.repeat){if(e.code==='Space')e.preventDefault();key(e.code)}});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
 pad.onpointerdown=e=>{const b=e.target.closest('button');if(b){b.setPointerCapture(e.pointerId);key(b.dataset.k)}};
 pad.onlostpointercapture=e=>keys.delete(e.target.dataset.k);
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 const tmp=new T.Matrix4();
 function update(dt){
  const time=w.time,rain=w.weather.r;updateSign();
  rally.visible=C.strike();
  if(rally.visible){
   const p=w.lotObj[9].group.position;
   w.protest={x:p.x,z:p.z+5.12,count:Math.min(18,5+s.team.length*2)};
   rally.position.set(p.x,.1,p.z+5.69);
   banner.position.y=1.34+Math.sin(time*3)*.05;
  }else w.protest=null;
  snow=Math.min(.85,Math.max(0,snow+dt*(w.weather.s>.2?.035:-.06)));
  wet.visible=rain+snow>.03;wet.material.opacity=Math.max(rain*.5,snow);wet.material.color.set(snow>.05?0xffffff:0x7ea3c5);
  parasol.visible=rain>.1;
  if(parasol.visible)for(let i=0;i<32;i++){w.crowd.m.getMatrixAt(i,tmp);tmp.elements[13]+=.74;parasol.setMatrixAt(i,tmp)}parasol.instanceMatrix.needsUpdate=true;
  let j=0;
  for(const a of w.cars)if(!a.occluded)if(a.v<1.9||w.night>.5)for(const side of [-.26,.26]){
   o.position.set(a.x-a.dx*a.L*.5+a.dz*side,.29,a.z-a.dz*a.L*.5-a.dx*side);o.rotation.y=Math.atan2(a.dx,a.dz);o.scale.setScalar(1);o.updateMatrix();lights.setMatrixAt(j++,o.matrix)
  }
  lights.count=j;lights.instanceMatrix.needsUpdate=true;
  if(time>next){next=time+110;crash=time+18;speak('trafik');C.log('news','Kavşakta kaza. Ekipler sevk edildi.');toast('Kavşakta kaza • Yol kapalı')}
  const a=w.cars[0];a.block=crash>time;
  teams.forEach((t,i)=>{t.visible=a.block;if(t.visible){t.position.set(a.x-a.dx*(2+i*2+Math.max(0,crash-time-12)),.04,a.z-a.dz*(2+i*2+Math.max(0,crash-time-12)));t.rotation.y=Math.atan2(a.dx,a.dz);t.light.material.emissive.set(Math.sin(time*14)>0?0x225aff:0xff2222)}});
  crane.visible=truck.visible=time<buildEnd;
  if(crane.visible){const phase=(12-buildEnd+time)/12;
   const drop=1.6+6.3*Math.pow(Math.cos(phase*Math.PI*2),4);
   cable.scale.y=drop;cable.position.y=10-drop/2;loadBox.position.y=10-drop-.26;
   arm.rotation.y=Math.PI*.5*(1-Math.cos(phase*Math.PI*2));
   flag.rotation.y=Math.sin(time*5)*.42;truck.position.set(crane.position.x,.03,crane.position.z+2+Math.sin(time)*2)}
  ambient(mode,v,rain,a.block,Math.abs(x)>24||Math.abs(z)>30);
  if(!mode)return;
  if(mode!=='walk'&&time>chatter){chatter=time+18;speak(rain>.3||snow>.1?'yagis':mode==='office'?'cay':mode==='drive'?'taksi':'sokak')}
  const drive=mode==='drive',drone=mode==='drone',walking=mode==='walk';
  if(walking)angle+=f.tick(dt);
  const sprint=walking&&(f.run||held('ShiftLeft','ShiftRight'));
  const side=walking?f.side+held('KeyZ','KeyZ')*-1+held('KeyX','KeyX'):0;
  const speed=sprint?3.75:1.85;
  if(f.talking)v=0;
  if(!drive)angle+=(held('KeyA','ArrowLeft')-held('KeyD','ArrowRight'))*dt*(drive?1.6:2.3);
  const throttle=f.talking?0:T.MathUtils.clamp(held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+(walking?f.forward:0),-1,1);
  v+=(throttle*(drive?8:drone?18:speed)-v)*Math.min(1,dt*(drive?3:9));
  let dx=Math.sin(angle),dz=Math.cos(angle);if(drive){
   [x,z,angle,v]=ctrl.move(dt,x,z,angle,v,held('KeyA','ArrowLeft')-held('KeyD','ArrowRight'),free)
  }else{
  const lateral=side*speed,scale=Math.max(1,Math.hypot(v,lateral)/(drone?18:speed));
  const vx=(v*dx-lateral*dz)*dt/scale,vz=(v*dz+lateral*dx)*dt/scale;
  if(drone||free(x+vx,z))x+=vx;
  if(drone||free(x,z+vz))z+=vz;}
  if(walking)angle=f.nearby(x,z,angle);
  x=T.MathUtils.clamp(x,-80,80);z=T.MathUtils.clamp(z,-85,85);
  dx=Math.sin(angle);dz=Math.cos(angle);const moving=Math.hypot(v,side*speed);
  if(moving>.08)phase+=Math.min(18,moving*8)*dt;else phase=0;
  hero.visible=mode==='walk'&&!first;
  for(let i=0;i<hero.count;i++){const air=i===0?f.height:0;
   o.position.set(x-i*.55,.11+air,z+i*.55);
   o.rotation.set(air?-.12:sprint&&moving>.1?.11:0,angle-(side?Math.atan2(side*speed,Math.max(.01,v)):0),0,'YXZ');
   o.scale.set(1,1-(i?0:.14*f.land)-air*.1,1);o.updateMatrix();avatar.set(i,o.matrix,air?1.25:phase)}avatar.done();
  w.driver=drive?{x,z,dx,dz}:null;const car=auto[+!!s.items[12]];car.visible=drive&&!first;car.position.set(x,.04,z);car.rotation.y=angle;
  shadow.material.opacity=.69-f.height*.6;shadow.visible=drive||hero.visible;shadow.position.set(x,.039,z);shadow.rotation.y=angle;shadow.scale.set(drive?1.5:.56,1,drive?2.8:.55);
  headlight.position.set(x+dx*.77,.43,z+dz*.77);headlight.target.position.set(x+dx*5,0,z+dz*5);
  headlight.intensity=drive?(w.night*23+rain*8):0;
  cam.near=.035;cam.fov=drive?69+Math.abs(v)*.8:65;
  let d=first?0:drone?9:drive?3.4:1.55;
  if(walking&&!first){
   for(let r=.35;r<d;r+=.1)if(!free(x-dx*r,z-dz*r)){d=Math.max(.35,r-.12);break}
  }
  cam.position.set(x-dx*d,drone?35:first?.75:drive?1.8:1.04,z-dz*d);
  cam.lookAt(x+dx*3,drone?(first?23:4):first?.69:.37,z+dz*3);
  face.visible=false;
  if(walking){
   const target=f.getPerson();
   if(target){
    const size=w.walkers[target.id].k;
    face.visible=true;face.position.set(target.x,.1,target.z);face.rotation.y=target.face;face.scale.setScalar(size);
    for(const eye of eyes)eye.scale.y=time%3<.12?.14:1;
    lips.scale.y=1+Math.abs(Math.sin(time*13))*1.4;
    cam.position.set(target.x-dx*.91+dz*.1,.1+.57*size,target.z-dz*.91-dx*.1);
    cam.lookAt(target.x,.1+.44*size,target.z);
    cam.fov=52;hero.visible=false;shadow.visible=false;
   }else{
    const lift=f.height*(first?1:.55);
    cam.position.y+=lift;
    cam.lookAt(x+dx*3,(first?.69:.44)+lift+3*f.tilt,z+dz*3);
   }
  }
  if(mode==='jet'){const u=time*.1;cam.position.set(69*Math.cos(u),37,69*Math.sin(u));cam.lookAt(0,3,0)}
  if(mode==='office'){const p=room.position;cam.position.set(p.x,p.y+1.12,p.z-1.9);cam.lookAt(p.x+Math.sin(angle)*2,p.y+.5,p.z+2)}
  if(mode==='boat'){const p=w.boats[1].g.position;cam.position.set(p.x*1.16,mode==='jet'?50:7,p.z*1.16);cam.lookAt(p.x,0,p.z)}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();if(walking)f.project();
  $('route').textContent=dest?dest.n+' • '+Math.round(Math.hypot(x-dest.x,z-dest.z)*3)+' m • '+(Math.abs(x-dest.x)>1?(x>dest.x?'Batı':'Doğu'):Math.abs(z-dest.z)<1?'Vardın':z>dest.z?'Kuzey':'Güney'):drive?Math.round(Math.abs(v)*10)+' km/sa':s.name+(s.items[10]?' • Gün '+s.day:'');
 }
 w.afterView=update;
 w.afterDraw=()=>{if(photoNext){photoNext=false;const link=document.createElement('a');link.download='Patron-'+Date.now()+'.jpg';link.href=w.canvas.toDataURL('image/jpeg',.94);link.click()}};
 return {start,stop,photo,
 get incident(){return Math.max(0,Math.ceil(crash-w.time))},
 assist(){
  if(crash-w.time<=3)return 'Yol açılıyor.';
  if(!g.x.spend(75))return 'Kasada yeterli para yok.';
  crash=w.time+3;C.rep(3);s.district.rescues++;s.district.spent+=75;
  C.log('news','Belediye ve şirket ekipleri yolu birlikte açtı.');
  C.log('feed','@taksici • Çekici yetişti, yolcular işe geç kalmayacak.');
  return 'Çekici yolda. İtibar +3'
 },
 get active(){return !!mode},build(i){const p=w.lotObj[i].group.position;crane.position.set(p.x-4,.1,p.z-3);buildEnd=w.time+12;w.dust(i);speak('usta')}};
}
