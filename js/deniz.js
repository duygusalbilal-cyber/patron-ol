import {speak} from './replik.js?v=35';
import { tl } from './data.js?v=31';

const ports = [
  ['İzmir', 'Ayvalık', 10, 2, 35],
  ['Antalya', 'Mersin', 12, 3, 75],
  ['Samsun', 'Trabzon', 14, 4, 120]
];
const dist = (a,b) => Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5));
const cells = Array.from({length:25},(_,i)=>i);
const shuffle = (a,rand) => {
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
};
// Önce geçilebilir bir güzergâh oluştur, sonra engelleri yerleştir.
export function chart(tier,seed){
  const [, ,fuel,need]=ports[tier];
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function find(path){
    const at=path.at(-1),left=fuel+1-path.length;
    if(at===4) return left===0 ? path : null;
    if(dist(at,4)>left) return null;
    for(const n of shuffle(cells.filter(i=>dist(i,at)===1&&!path.includes(i)),rand)){
      const route=find([...path,n]);
      if(route) return route;
    }
  }
  const route=find([20]), free=shuffle(cells.filter(i=>!route.includes(i)),rand);
  const boxes=shuffle(route.slice(1,-1),rand).slice(0,need+1);
  return {boxes:boxes.concat(free.slice(0,2)),rocks:free.slice(2,5+tier)};
}
const paths={
  ship:'<path fill="#ffb044" d="M3 13l9-3 9 3-3 6H6z"/><path d="M7 11V6h10v5M12 3v3M3 21q3-2 6 0t6 0t6 0"/>',
  box:'<path fill="#ed9129" stroke="#ffde86" d="M3 7l9-5 9 5v11l-9 4-9-4z"/><path stroke="#fff1ba" d="M3 7l9 5 9-5M12 12v10M8 5l9 5v4"/>',
  rock:'<path fill="#47756e" stroke="#93c5b7" d="M2 19L9 5l4 7 3-4 6 11z"/><path d="M7 10l2-5 3 6"/>',
  flag:'<path d="M5 22V3"/><path fill="#fa6754" d="M5 4q4-3 8 0t8 0v10q-4 3-8 0t-8 0z"/>',
  wave:'<path d="M4 12q2-3 5 0t6 0t5 0"/>',
  coin:'<ellipse cx="12" cy="6" rx="9" ry="4"/><path d="M3 6v12c1 5 17 5 18 0V6M3 12c1 5 17 5 18 0"/>'
};
export const icon=k=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[k]}</svg>`;
const button=(a,label,off=false,c='')=>`<button data-a="${a}" class="${c}" ${off?'disabled':''}>${label}</button>`;
export function deniz(g,base,play,toast){
  const s=g.meta.filo??={done:0,tokens:0,engine:0,tank:0,trade:0,earned:0,seed:Date.now()>>>0};
  const el=document.getElementById('fleet');
  const launch=document.getElementById('harbor');
  let tier=0,route=[20],page=0,last='',notified=false;
  const remaining=()=>Math.max(0,Math.ceil(((s.trip?.end||0)-Date.now())/1000));
  const level=i=>[0,2,5][i];
  function info(){
    const [a,b,f,n,d]=ports[tier], map=chart(tier,s.seed+tier);
    const fuel=f+s.tank-route.length+1, count=route.filter(i=>map.boxes.includes(i)).length;
    const time=Math.ceil(d*(1-.12*s.engine));
    const cash=Math.round(Math.max(250,base()*22)*(tier+1)*(1+.15*s.trade+.2*Math.max(0,count-n)+.25*Number(!!g.lv(10))));
    const tokens=tier+1+Math.max(0,count-n);
    const end=route.at(-1),ok=end===4&&count>=n&&fuel>=0;
    const can=i=>end!==4&&fuel>0&&dist(end,i)===1&&!route.includes(i)&&!map.rocks.includes(i);
    return {a,b,n,map,fuel,count,time,cash,tokens,end,ok,can};
  }
  function board(){
    const {a,b,n,map,fuel,count,time,cash,tokens,end,ok,can}=info();
    const path=route.map(i=>(i%5*20+10)+','+(Math.floor(i/5)*20+10)).join(' ');
    const labels={ship:'Gemi',rock:'Kaya',box:'Yük',flag:'Liman',wave:'Deniz'};
    return `<div class="routes">${ports.map(([a,b],i)=>button('r'+i,s.done<level(i)?b+' · '+level(i)+' sefer':b,s.done<level(i),tier===i?'sel':'')).join('')}</div>
    <div class="numbers"><b>${a} → ${b}</b><span>Yakıt ${fuel}</span><span>Yük ${count}/${n}</span></div>
    <div class="sea"><svg viewBox="0 0 100 100"><polyline points="${path}" fill="none" stroke="#73ffe0" stroke-width="1.5" stroke-dasharray="3 2"/></svg>
    ${cells.map(i=>{
      const k=i===end?'ship':i===4?'flag':map.rocks.includes(i)?'rock':map.boxes.includes(i)&&!route.includes(i)?'box':'wave';
      return `<button aria-label="${labels[k]} ${i+1}" data-a="m${i}" class="${k}" ${can(i)?'':'disabled'}>${icon(k)}</button>`;
    }).join('')}</div>
    <p>${ok?'Rota hazır. Her ek yük +%20 temel ücret ve 1 jeton.':end===4?'Yük eksik. Geri alıp sandıklara uğra.':!cells.some(can)||dist(end,4)>fuel?'Yol kapandı. Son adımı geri al.':'Parlak karelere dokunarak '+n+' sandık topla ve bayrağa ulaş. Her adım 1 yakıt.'}</p>
    <div class="numbers">${button('back','↶ Geri',route.length===1)}${button('clear','Temizle',route.length===1)}<b>+${tl(cash)} · ${tokens} jeton</b></div>
    ${button('sail','Sefere çık · '+time+' sn',!ok,'primary')}`;
  }
  function dock(){
    const t=s.trip,left=remaining();
    return `<div class="cruise">${icon('ship')}<h2>${ports[t.id][0]} → ${ports[t.id][1]}</h2>
    <p>${left?'Varışa '+left+' sn kaldı. Şehrine dönebilirsin.':'Yük teslim edildi!'}</p>
    <progress max="${t.time}" value="${t.time-left}"></progress><h3>+${tl(t.cash)} · ${t.tokens} jeton</h3></div>
    ${button('claim','Geliri al',!!left,'primary')}`;
  }
  const upgrades=[['tank','Yakıt deposu','Her seviyede 1 ek adım'],['engine','Gemi motoru','Sefer süresi her seviyede %12 kısalır'],['trade','Ticaret ofisi','Her seviyede +%15 temel ücret']];
  function shop(){
    return `<div class="numbers"><b>${s.done} teslimat</b>Toplam ${tl(s.earned)}</div>`+upgrades.map(([k,name,desc])=>
      `<div class="upgrade"><div><b>${name} · ${s[k]}/4</b><p>${desc}</p></div>${button(k,s[k]>=4?'Tamam':(2+s[k]*2)+' jeton',s[k]>=4||s.tokens<2+s[k]*2)}</div>`).join('')+
      '<p>Şehirde limanı açınca sefer başına +%25 temel ücret kazanırsın. Filo geliştirmeleri şehir devrinde korunur.</p>';
  }
  function render(force=false){
    const key=[page,tier,route.join('-'),s.done,remaining(),!!s.trip].join('/');
    if(!force&&last===key)return;
    last=key;
    document.getElementById('chart').innerHTML=`<div class="numbers"><strong>${icon('ship')} Deniz ticareti</strong>${button('exit','✕')}</div>
    <div class="numbers menu">${button('map','Rotalar',false,!page?'sel':'')}${button('shop','Tersane',false,page?'sel':'')}<b>◈ ${s.tokens} jeton</b></div>`+(page?shop():s.trip?dock():board());
  }
  el.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const a=b.dataset.a;
    if(a==='exit')return el.close();
    if(a==='shop'||a==='map')page=+(a==='shop');
    else if(page){
      if(!upgrades.some(([k])=>k===a)||s[a]>=4||s.tokens<2+s[a]*2)return;
      s.tokens-=2+s[a]*2;s[a]++;play('buy');
    }else if(s.trip){
      if(a!=='claim'||remaining())return;
      g.x.add_money(s.trip.cash);s.earned+=s.trip.cash;s.tokens+=s.trip.tokens;s.done++;
      toast('Teslimat tamamlandı · +'+tl(s.trip.cash),true);
      speak('claim');s.trip=null;s.seed=(s.seed+3571)>>>0;notified=false;play('star');
    }else{
      const i=Number(a.slice(1)),v=info();
      if(/^r[012]$/.test(a)&&s.done>=level(i)){tier=i;route=[20]}
      if(a==='back'&&route.length>1)route.pop();
      if(a==='clear')route=[20];
      if(a.startsWith('m')&&v.can(i)){route.push(i);play(v.map.boxes.includes(i)?'coin':'tap')}
      if(a==='sail'&&v.ok){
        s.trip={id:tier,cash:v.cash,tokens:v.tokens,time:v.time,end:Date.now()+v.time*1000};
        route=[20];play('buy');speak('sail');
      }
    }
    g.save();render(true);tick();
  };
  function tick(){
    const left=remaining();
    launch.querySelector('span').textContent=s.trip?(left?left+' sn':'Teslim al'):'Seferler';
    launch.classList.toggle('ready',!!s.trip&&!left);
    if(s.trip&&!left&&!notified){notified=true;play('star');toast('Gemi limanda! Sefer gelirini al.')}
    if(el.open)render();
  }
  launch.onclick=()=>{page=0;render(true);el.showModal()};
  return tick;
}
