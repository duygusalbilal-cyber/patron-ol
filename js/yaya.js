import * as T from 'three';
import {sohbet} from './sohbet.js';
import {speak,stopVoice} from './replik.js?v=50';
import {voices} from './ses50.js';
const roles=[
 ['Mahalleli','sokak0','Mahallede ne var?','sokak1','Nasıl buluyorsun burayı?','sokak3'],
 ['Çaycı','cay1','Yanında simit var mı?','cay7','Hesabı kim ödüyor?','cay8'],
 ['Taksici','taksi2','Hangi yoldan gidelim?','taksi1','Masraflar nasıl?','taksi6'],
 ['Şantiye şefi','usta1','Temel sağlam mı?','usta4','Bugün plan ne?','usta7'],
 ['Mahalleli','sokak4','Biraz yürüyelim mi?','sokak6','Kiralar nasıl?','sokak7']
];
const people='Bora Deniz Efe Selin Kemal Derya Arda Gül Mert Buse Onur Melis Tarık Eda Ali Suna'.split(' ');
const nearest=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function foot(w,C,g,keys){
 const root=document.createElement('div');
 root.id='foot';root.innerHTML=`
 <div id="look"></div><div id="joy"><i></i></div>
 <div id="pace"><button id="run" aria-pressed="false">Koş</button><button id="jump">↑ Zıpla</button></div>
 <button id="chat" disabled>Yaklaş • Konuş</button>
 <button id="who" hidden></button>
 <section id="talk" hidden><header><b></b><button data-reply="end">Kapat ×</button></header><p></p><div></div></section>`;
 document.body.append(root);
 const $=id=>document.getElementById(id),joy=$('joy'),talk=$('talk'),chat=$('chat'),who=$('who');
 const point=new T.Vector3(),m=new T.Matrix4();
 const friends=C.s.friends??={};
 let active=false,person=null,target=null,joyId=null,yaw=0,lookId=null,lastX=0,lastY=0;
 const f={forward:0,side:0,height:0,vel:0,tilt:0,run:false,land:0,get talking(){return !!person}};
 const name=i=>people[i%people.length];
 function resetStick(){
  joyId=null;f.forward=f.side=0;joy.firstChild.style.transform='';
 }
 function axis(e){
  const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const d=Math.max(1,Math.hypot(x,y)/(r.width*.33));
  f.side=x/d/(r.width*.33);f.forward=-y/d/(r.width*.33);
  joy.firstChild.style.transform='translate('+x/d+'px,'+y/d+'px)';
 }
 joy.onpointerdown=e=>{if(joyId!==null)return;joyId=e.pointerId;joy.setPointerCapture(joyId);axis(e)};
 joy.onpointermove=e=>{if(e.pointerId===joyId)axis(e)};
 joy.onlostpointercapture=resetStick;
 const look=$('look');
 look.onpointerdown=e=>{if(lookId!==null)return;lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;look.setPointerCapture(lookId)};
 look.onpointermove=e=>{if(e.pointerId!==lookId)return;yaw-=(e.clientX-lastX)*.007;f.tilt=T.MathUtils.clamp(f.tilt+(e.clientY-lastY)*.006,-.72,.8);lastX=e.clientX;lastY=e.clientY};
 look.onlostpointercapture=()=>lookId=null;
 function toggle(on){f.run=on;$('run').setAttribute('aria-pressed',String(on));$('run').textContent=on?'Yürü':'Koş'}
 $('run').onclick=()=>toggle(!f.run);
 function jump(){if(active&&!person&&f.height===0&&f.vel===0){f.vel=2.7;f.land=0}}
 $('jump').onpointerdown=jump;
 $('jump').onclick=e=>{if(!e.detail)jump()};
 function end(){
  if(person)stopVoice();person=null;w.chatNPC=null;talk.hidden=true;root.classList.remove('busy');
  keys.clear();resetStick();lookId=null;yaw=0;
 }
 function render(line,answers){
  const {id}=person;
  const role=roles[id%roles.length];
  talk.querySelector('b').textContent=name(id)+' • '+role[0]+'  ♥ '+(friends[id]?.level||0);
  talk.querySelector('p').textContent=(sohbet[line]||voices[line])[1];
  const actions=talk.querySelector('div');actions.replaceChildren();
  for(const [key,label] of answers){
   const b=document.createElement('button');b.dataset.reply=key;b.textContent=label;actions.append(b);
  }
  speak(line,true,true);
 }
 function topics(){
  const {id}=person,r=roles[id%roles.length],options=[['a',r[2]],['b',r[4]]];
  if(w.weather.r>.15||w.weather.s>.15)options.push(['rain','Havaya ne diyorsun?']);
  if(friends[id]?.day!==C.s.day)options.push(['tea','Çay ısmarla • ₺10']);
  const region=g.S[11]%81;
  const local=region===0?'vnext8':[52,60,54,51].includes(region)?'vnext9':r[1];
  render(C.s.arrears?'vnext2':C.s.rep>70||friends[id]?'vnext7':id%5===3?'vnext0':id%5===2?'vnext1':local,options);
 }
 function begin(){
  if(!active||person||!target||f.height>0)return;
  person=target;person.face=person.facing;w.chatNPC=person;keys.clear();resetStick();yaw=0;f.tilt=0;
  root.classList.add('busy');talk.hidden=false;topics();
 }
 chat.onclick=who.onclick=begin;
 talk.onclick=e=>{
  const k=e.target.dataset.reply;
  if(!person||!k)return;
  if(k==='end')return end();
  if(k==='more')return topics();
  const id=person.id,r=roles[id%roles.length];
  let line=k==='a'?r[3]:k==='b'?r[5]:'yagis2';
  if(k==='tea'){
   if(friends[id]?.day===C.s.day)return;
   if(!g.x.spend(10)){talk.querySelector('p').textContent='Çay için kasada ₺10 gerekli.';return}
   friends[id]={day:C.s.day,level:Math.min(10,(friends[id]?.level||0)+1)};
   C.rep(1);C.log('feed',name(id)+' • Patron bugün bana çay ısmarladı.');g.save();line='prim4';
  }
  render(line,[['more','Başka bir şey sor'],['end','Görüşürüz']]);
 };
 function key(k){
  if(k==='Escape'&&person){end();return true}
  if(person)return true;
  if(k==='KeyE'){begin();return true}
  if(k==='Space'){jump();return true}
  return false
 }
 function tick(dt){
  const y=f.height+f.vel*dt-4.5*dt*dt;
  if(y<=0){if(f.height>0)f.land=1;f.height=f.vel=0}
  else{f.height=y;f.vel-=9*dt}
  f.land=Math.max(0,f.land-5*dt);
  const rot=yaw;yaw=0;return rot;
 }
 function nearby(x,z,angle){
  if(person){person.face=Math.atan2(x-person.x,z-person.z);return person.face+Math.PI}
  let best=2.55;target=null;
  for(let i=0;i<w.crowd.m.count;i++){
   w.crowd.m.getMatrixAt(i,m);
   const p={id:i,x:m.elements[12],z:m.elements[14]};
   const d=nearest(p,{x,z});
   if(d>best||d<.12)continue;
   const front=((p.x-x)*Math.sin(angle)+(p.z-z)*Math.cos(angle))/d;
   if(front<.22&&d>.85)continue;
   const score=d+.38*(1-front);
   if(score<best){p.facing=Math.atan2(x-p.x,z-p.z);target=p;best=score}
  }
  chat.disabled=!target||f.height>0;
  chat.textContent=target?'Konuş • '+name(target.id):'Konuş • Yaklaş';
  return angle
 }
 function project(){
  who.hidden=true;
  if(target&&f.height===0){
   point.set(target.x,.9,target.z).project(w.camera);
   if(Math.abs(point.x)<.84&&Math.abs(point.y)<.85&&point.z<1){
    who.style.left=(point.x+1)*50+'%';who.style.top=(1-point.y)*50+'%';
    who.textContent='● '+name(target.id);who.hidden=false
   }
  }
 }
 function enable(on){
  end();active=on;target=null;toggle(false);f.tilt=f.vel=f.height=f.land=0;
  document.body.classList.toggle('walking',on);
  w.walking=on;
 }
 addEventListener('blur',()=>{resetStick();lookId=null;yaw=0});
 return Object.assign(f,{tick,key,enable,nearby,project,getPerson:()=>person});
}
