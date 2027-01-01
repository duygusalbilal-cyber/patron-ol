import {forecast} from './bolge.js';
import {hills} from './yuksek.js';
import {IL81} from './turkiye.js?v=53';
import * as T from 'three';
import {U} from './nature.js?v=35';
export const seasons={oto:'Dört mevsim',bahar:'İlkbahar',yaz:'Yaz',sonbahar:'Sonbahar',kis:'Kış'};
export const events={clear:'Açık',rain:'Sağanak',snow:'Kar',tipi:'Tipi',hail:'Dolu',fog:'Sis',heat:'Sıcak dalgası',sel:'Sel',quake:'Deprem',hortum:'Hortum',kasirga:'Kasırga',simsek:'Şimşek',dalga:'Dev dalga',yangin:'Ada yangını'};
export function climate(w,g,C,toast){
 const ridge=hills(w);
 let key='',local;
 function profile(){
  const id=[g.S[11],w.season,C.s.day].join('/');
  if(id!==key){
   key=id;local=forecast(IL81[g.S[11]%81],w.season,C.s.day);
   if(!local.snow){white=0;w.weather.s=0;w.weather.snow.visible=false}
   if(w.season==='kis'){
    w.forest.tint=local.snow?w.tema.tint:w.forest.tint0;w.forestDirty=true
   }
  }
  return local
 }
 let kind='',left=0,auto=130,lastFlash=0,white=0;
 const water=new T.Mesh(new T.PlaneGeometry(62,75).rotateX(-Math.PI/2),new T.MeshPhysicalMaterial({color:0x236077,roughness:.14,metalness:.36,transparent:true,opacity:.65}));
 const bolt=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:22},()=>new T.Vector3())),new T.LineBasicMaterial({color:new T.Color(6,8,14),fog:false}));
 const coords=new Float32Array(1200*3);
 for(let i=0;i<coords.length;i++)coords[i]=Math.random()*42-21;
 const flakes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(coords,3)),new T.PointsMaterial({size:.065,color:0xeaffff}));
 w.scene.add(water,bolt,flakes);for(const o of [water,bolt,flakes]){o.visible=false;o.frustumCulled=false}
 function launch(k,natural=false){
  if(!events[k])return;
  if(k==='dalga'&&!w.coastal){toast('Bu bölgede yakın kıyı yok.');return}
  kind=k;left=k==='clear'?38:k==='quake'?8:38;auto=175;
  w.storm=0;if(k==='simsek'||k==='kasirga'){w.flash=1;w.handlers.thunder?.()}w.afet.hT=w.afet.dT=w.afet.yT=0;
  if(['hortum','kasirga','simsek','dalga','yangin'].includes(k))w.afet.oynat(k);
  if(['rain','sel','hail'].includes(k))w.storm=left;
  if(!natural&&(k==='snow'||k==='tipi')&&!profile().snow){
   ridge.update(0,true,k==='tipi');ridge.visit();toast('Kar yükseklerde • Merkez '+profile().t+' °C')
  }
  if(natural){
   w.natural?.(k);
   const loss=Math.floor(Math.min(g.S[1]*.025,Math.max(40,g.x.rps()*3))/(1+(g.meta.kor?.[k]||0)));
   if(loss&&['sel','quake','tipi','hail'].includes(k)){if(g.meta.air40?.insured>0){g.meta.air40.insured--;C.log('ledger','Afet fonu onarımı karşıladı')}else{g.x.spend(loss);C.log('ledger',events[k]+' onarımı ₺'+loss)}}
   C.log('news','Meteoroloji • '+events[k]);toast(events[k]+' başladı')
  }
 }
 function tick(dt){
  auto-=dt;const zone=profile();
  if(auto<0&&!(w.storm>0)&&!(w.afet.yT>0)){
   const choices=zone.choices;
   launch(choices[Math.floor(Math.random()*choices.length)],true)
  }
  if((left-=dt)<=0)kind='';
  const c=w.camera.position;
  const request=kind==='tipi'||kind==='snow',blizzard=kind==='tipi'&&zone.snow;
  const snowy=zone.snow&&(request||(!kind&&w.time%80<60&&!(w.storm>0)));
  w.localSnow=snowy;w.localRain=!snowy&&((!kind&&zone.damp&&w.time%70<34)||(request&&!zone.snow&&zone.winter));
  const nearPeak=w.siteView&&w.anchor?.z < -100;
  if(nearPeak&&(zone.highland||request)){w.localRain=false;w.weather.rain.visible=false}
  ridge.update(dt,zone.highland||request,kind==='tipi',kind!=='clear'&&(request||zone.damp));
  if(snowy){w.weather.snow.visible=true;w.weather.rain.visible=false;const u=w.weather.snow.material.uniforms;u.a.value=1;u.t.value+=dt;u.px.value=(blizzard?6:5)*Math.min(2,w.dpr);u.c.value.set(w.cam.x,0,w.cam.z);u.s.value=Math.max(74,w.cam.dist*1.25)}
  white=T.MathUtils.clamp(white+dt*(snowy?.065:-.08),0,1);
  U.uKar.value=white;
  U.uRain.value+=((w.weather.r>.1?w.weather.r:0)-U.uRain.value)*Math.min(1,dt*.75);
  if(kind==='fog'||blizzard||kind==='heat'){
   const dist=w.driver||w.walking?0:w.cam.dist;
   w.scene.fog.near=kind==='heat'?20:Math.max(2,dist*.58);
   w.scene.fog.far=kind==='heat'?220:Math.max(52,dist*1.55+12);
   w.scene.fog.color.set(kind==='heat'?0xffc886:0xc8d6e2)
  }
  if(kind==='quake'){c.x+=Math.sin(w.time*53)*left*.045;c.y+=Math.sin(w.time*37)*left*.025;w.camera.updateMatrixWorld()}
  water.visible=kind==='sel';water.position.y=.035+.32*Math.sin(Math.max(0,left)*Math.PI/38);
  flakes.visible=kind==='hail'||blizzard;
  if(flakes.visible){
   const range=w.walking||w.driver?1:Math.max(1,w.cam.dist/42);
   flakes.scale.setScalar(range);flakes.material.size=(blizzard?.11:.058)*range;
   flakes.position.set(range===1?c.x:w.cam.x,range===1?9:18*range,range===1?c.z:w.cam.z);
   for(let i=0;i<coords.length;i+=3){coords[i+1]-=dt*(kind==='hail'?13:3);if(coords[i+1]<-21)coords[i+1]+=42;coords[i]+=dt*(kind==='hail'?1:10);if(coords[i]>21)coords[i]-=42}
   flakes.geometry.attributes.position.needsUpdate=true
  }
  if(w.flash>.5&&lastFlash<w.time-1){
   lastFlash=w.time;const p=bolt.geometry.attributes.position;
   const x=Math.random()*35-18;
   for(let i=0;i<p.count;i++)p.setXYZ(i,x+Math.sin(i)*1.6+Math.random()*2,1+i*2,-14+i*.2);p.needsUpdate=true
  }
  bolt.visible=lastFlash>0&&w.time-lastFlash<.21;
 }
 return {launch,tick,profile,ridge,get kind(){return events[kind]||'Otomatik'}}
}
