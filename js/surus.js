export function controls(pad,keys){
 const ui=document.createElement('section');ui.id='wheelUI';
 ui.innerHTML='<div id="turnHint"></div><div id="steer" aria-label="Direksiyon"><b>◀</b><i>✥</i><b>▶</b></div><div id="pedals"><button data-k="KeyS">FREN<br>GERİ</button><button data-k="KeyW">GAZ</button></div>';
 pad.append(ui);
 const stick=ui.querySelector('#steer'),hint=ui.firstChild;
 let steer=0,pending=0,assist=true,dir=2,repeat=0,turn=null;
 function set(e){
  const r=stick.getBoundingClientRect();
  steer=Math.max(-1,Math.min(1,(r.left+r.width/2-e.clientX)/(r.width*.39)));
  if(Math.abs(steer)<.16)steer=0;
  stick.children[1].style.transform='translateX('+(-steer*44)+'px) rotate('+(-steer*80)+'deg)';
 }
 function release(){steer=0;stick.children[1].style.transform='';}
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);set(e)};
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))set(e)};
 stick.onlostpointercapture=release;
 const toggle=document.createElement('button');toggle.id='assist';toggle.dataset.k='assist';pad.insertBefore(toggle,ui);
 function reset(){dir=2;turn=null;pending=repeat=0;release();assist=true;toggle.textContent='Yardım açık';hint.textContent='Dönmek için solu veya sağı seç'}
 function switchMode(angle){
  assist=!assist;pending=0;turn=null;dir=Math.round(angle/(Math.PI/2));toggle.textContent=assist?'Yardım açık':'Serbest';hint.textContent='';
 }
 function move(dt,x,z,angle,v,manual,free){
  const a=manual||steer,F=Math.PI/2,S=12.6;
  if(!assist){
   angle+=a*dt*1.9*(v<0?-1:1);
   if(free(x+Math.sin(angle)*v*dt,z))x+=Math.sin(angle)*v*dt;
   if(free(x,z+Math.cos(angle)*v*dt))z+=Math.cos(angle)*v*dt;
   return [x,z,angle,v]
  }
  if(Math.abs(a)>.35&&!repeat&&!turn){pending=Math.sign(a);repeat=1}
  if(Math.abs(a)<.2)repeat=0;
  if(v<-.1)pending=0;
  const dx=Math.round(Math.sin(dir*F)),dz=Math.round(Math.cos(dir*F));
  const cx=6.3+Math.round((x-6.3)/S)*S,cz=Math.round(z/S)*S;
  const dist=(cx-x)*dx+(cz-z)*dz;
  const edge=Math.abs(cx+dx*S)>31.6||Math.abs(cz+dz*S)>37.9;
  const blocked=k=>Math.abs(cx+dz*k*S)>31.6||Math.abs(cz-dx*k*S)>37.9;
  if(!turn&&dist>=-.15&&dist<1.16&&v>0){
   if(pending&&blocked(pending))pending=0;
   if(edge&&!pending)pending=blocked(1)?-1:1;
   if(pending){turn={x:cx,z:cz,r:Math.max(.45,dist),k:pending,t:0};pending=0}
  }
  if(turn){
   const {r,k}=turn;
   v=Math.max(keys.has('KeyS')||keys.has('ArrowDown')?0:1.55,Math.min(3.6,v));turn.t=Math.min(F,turn.t+v*dt/r);
   const u=r*(Math.sin(turn.t)-1),b=r*(1-Math.cos(turn.t))*k;
   x=turn.x+u*dx+b*dz;z=turn.z+u*dz-b*dx;
   angle=dir*F+k*turn.t;
   if(turn.t>=F){dir+=k;turn=null}
  }else{
   const f=Math.min(1,dt*7);angle+=(dir*F-angle)*f;
   if(dx)z+=(cz-z)*f;else x+=(cx-x)*f;
   x+=dx*v*dt;z+=dz*v*dt;
  }
  hint.textContent=pending>0?'↰ İlk kavşakta sol':pending<0?'↱ İlk kavşakta sağ':turn?'Dönüyor':'Şerit yardımı';
  return [Math.max(-31.5,Math.min(31.5,x)),Math.max(-37.8,Math.min(37.8,z)),angle,v]
 }
 return {reset,switchMode,move}
}
