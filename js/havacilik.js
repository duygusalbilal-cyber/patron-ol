import {speak} from './replik.js?v=50';
import {factory,models,jobs,upgrades,policies,cases} from './uretim.js';
import {campaign,chapters,districts,plans} from './harekat.js?v=50';
import {outposts} from './usler.js';
import {capital} from './kulliye.js';
export function aviation(g,C,w,toast,B,D,h,tip,show,sky){
 const F=factory(g,C,t=>h.open?tip(t):toast(t)),{s,has}=F;
 const scene=w&&capital(w,o=>w.model(o),s);
 const tabs=['Uçuş','Üretim','Filo','Görevler','Yatırım','Saray','MİT','Rapor'];
 const ops=campaign(g,C,t=>h.open?tip(t):toast(t)),op=ops.s;
 const posts=w&&outposts(w,sky.ridge,op);
 if(w)w.postHeight=()=>posts.height;
 let tab=0,sub=0;
 const b=(a,t,i=0,off=false)=>B('av'+a,t,i,off);
 const rows=(arr,fn)=>arr.map(fn).join('');
 const visit=(i,t)=>b('visit',t,i);
 if(w)w.airTap=ray=>{
  let o=ray.intersectObjects(scene.list,true)[0]?.object;
  while(o&&!scene.list.includes(o))o=o.parent;
  if(!o)return false;
  tab=[5,6,1][scene.list.indexOf(o)];show('air');return true
 };
 function command(){
  const n=op.stage,chapter=chapters[n],q=op.active;
  const menu='<div class="airnav">'+rows(['Dosyalar','Harekât','Üsler','Arşiv'],(t,i)=>b('sub',t,i,i===sub))+'</div>';
  if(sub===0)return menu;
  const rank=['Aday','Görevli','Uzman','Şef','Koordinatör','Başkan'][Math.floor(n/20)];
  const status=D('MİT • '+n+'/'+chapters.length+' harekât',rank+' • '+Math.floor(n/10)+' madalya · PKK tehdidi %'+op.threat+' · Sivil destek '+op.aid+' · Yorgunluk %'+Math.ceil(op.fatigue),b('rest','Nöbet değiştir ₺90',0,!!q||!op.fatigue));
  const base=i=>D(districts[i],['Üs kurulmadı','Dağ üssü','Gözetleme kulesi','Sağlık birimi'][op.bases[i]]+' · '+op.bases[i]+'/3 · Güven %'+Math.min(100,op.bases[i]*25+Math.floor(n/4)),(ops.cost(i)?b('base',(op.bases[i]?'Geliştir':'Kur')+' ₺'+ops.cost(i),i):'')+(op.bases[i]?b('summit','Üssü gör',i):''));
  if(sub===2)return menu+status+D('Yedi bölge','Dağ sırasındaki her üs bir bölgeyi temsil eder. Her seviye ortak hazırlığı yükseltir.')+rows(districts,(_,i)=>base(i));
  if(sub===3)return menu+status+(op.records.length?rows(op.records,r=>D(chapters[r.n][0]+' · '+plans[r.i][0],chapters[r.n][4]+' +₺'+r.bonus+' · Destek +'+r.grade)):D('Henüz tamamlanan görev yok.'));
  if(!chapter)return menu+status+D('🏅 Dayanışma madalyası','Tüm görevleri tamamladın. '+(op.ending||''),b('sub','Sonuçları gör',3));
  const [title,area,i,goal]=chapter;
  const radar='<div class="radar50"><i></i><span>'+districts[i]+'<br>'+Math.max(0,Math.min(100,op.bases[i]*25+Math.floor(n/4)))+'% güven</span></div>';
  const lead=menu+status+radar+D(title+' • '+area,goal,b('brief','🔊 Brifing')+b('supply','Destek ₺110',0,op.supply));
  if(q)return lead+D(plans[q.i][0],'<progress max="'+q.seconds+'" value="'+(q.seconds-q.left)+'"></progress> '+Math.ceil(q.left)+' sn · +₺'+q.bonus);
  return lead+base(i)+rows(plans,([label],j)=>{
   const v=ops.preview(j);
   return D(label,'Hazırlık '+v.grade+' / gereken '+v.min+' · '+v.seconds+' sn · Yorgunluk +'+v.fatigue+' · Ödül ₺'+v.bonus,b('begin','Başlat ₺'+v.price,j,!op.bases[i]||v.grade<v.min))
  })+D('Sıradaki harekâtlar',chapters.slice(n+1).map(x=>x[0]+' · '+x[1]).join('<br>'))
 }
 function render(){
  const {id,n}=F.order(),file=cases[s.case],closed=s.caseDay===C.s.day;
  const header='<div class="aero"><small>YERLİ HAVACILIK  /  GÜN '+C.s.day+'</small><h2>'+['Hava trafiği','Üretim merkezi','Hangar','Uçuş görevleri','Tesis yatırımları','Başkanlık Sarayı','MİT • Karar dosyaları','Faaliyet raporu'][tab]+'</h2>'+s.units+' üretim · '+s.missions.length+' görevde · '+s.insured+' afet güvencesi</div><div class="airnav">'+rows(tabs,(t,i)=>b('tab',t,i,i===tab))+'</div>';
  switch(tab){
   case 0:return header+D('Başkent yerleşkesi','Binalara dokunarak yönetebilirsin.',visit(3,'Genel görünüm')+visit(0,'Saray')+visit(1,'MİT')+visit(2,'Fabrika'))+
    D('Gökyüzü','Şehrin üzerinden geçen araçlar · '+s.traffic,b('traffic','Kapalı',0)+b('traffic','İHA / SİHA',3)+b('traffic','Tümü',5)+b('parade','45 sn gösteri')+b('slow',s.slow?'Normal hız':'Ağır çekim'))+
    rows(models,([name,type],i)=>D(name,type,b('follow','✈ Uçuşu izle',i)));
   case 1:return header+D('İHA ve SİHA üretim merkezi',s.queue.length+'/'+(has(6)?8:4)+' sipariş · '+(has(0)?2:1)+' hat'+(s.grant?' · Teşvik aktif':''),visit(2,'Tesisi gör'))+
    rows(s.queue,(q,j)=>D(models[q.i][0],(j<(has(0)?2:1)?'Üretimde':'Bekliyor')+' · '+Math.ceil(q.left)+' sn',b('rush','−12 sn ₺'+Math.ceil(models[q.i][2]*.22),j)+(j?b('swap','Öne al',j):'')+b('cancel','İptal • %50 iade',j)))+
    rows(models,([name,type],i)=>D(name+' • '+type,F.duration(i)+' sn · Satış ₺'+F.price(i),b('make','Üret ₺'+F.cost(i),i)));
   case 2:return header+D('İhale '+(1+s.contract),n+' × '+models[id][0]+' · +2 itibar',b('order','Teslim et ₺'+F.payOrder(),0,F.amount(id)<n))+
    rows(models,([name],i)=>D(name+' × '+s.stock[i],F.amount(i)+' müsait · Model yıpranması %'+s.wear[i],b('sell','Sat ₺'+F.price(i),i,F.amount(i)<1)+b('repair','Bakım ₺'+F.repair(i),i,!s.wear[i])+b('follow','İzle',i)));
   case 3:return header+rows(s.missions,q=>D(jobs[q.i][0],Math.ceil(q.left)+' sn kaldı',b('follow','Takip et',q.type)))+
    rows(jobs,([name,i,time,desc],j)=>D(name+' · '+models[i][0],desc+' · '+Math.ceil(time*(has(5)?.8:1))+' sn · '+(s.done[j]||0)+' kez tamamlandı',b('mission','Gönder',j)));
   case 4:return header+rows(upgrades,([name,cost,desc],i)=>D(name,desc,b('upgrade',has(i)?'✓ Alındı':'₺'+cost,i,has(i))+(i===8&&has(i)?b('auto',s.auto?'Kapat':'Etkinleştir'):'')));
   case 5:return header+D('Günlük karar',s.policy===C.s.day?'Yeni karar yarın.':'Günde bir karar seç.',visit(0,'Saraya git'))+rows(policies,([name,cost,desc],i)=>D(name,desc,b('policy','Onayla ₺'+cost,i,s.policy===C.s.day)));
   case 6:return header+command()+(sub?'':D('Çözülen dosya • '+s.merit,'Her oyun günü yeni bir kurgusal olay.',visit(1,'Binaya git'))+(closed?D('Günün sonucu',s.result):D(file[0],file[1],rows(file[2],(t,i)=>b('case',t,i)))));
   case 7:return header+D('Havacılık nakit akışı • ₺'+s.net,s.sales+' satış · '+s.contract+' ihale · '+s.done.reduce((a,b)=>a+(b||0),0)+' görev')+rows(s.history,t=>D(t))
  }
 }
 function click(a,i){
  if(a==='brief'){
   const chapter=chapters[op.stage];
   if(g.meta.sound&&!['off','text'].includes(g.meta.speech)&&window.speechSynthesis?.getVoices().some(v=>v.lang.toLowerCase().startsWith('tr'))){
    speechSynthesis.cancel();const msg=new SpeechSynthesisUtterance(chapter[0]+'. '+chapter[1]+'. '+chapter[3]);msg.lang='tr-TR';speechSynthesis.speak(msg)
   }else speak('vnext14',true,true);
   return
  }
  if(a==='supply'){tip(ops.act(a,i));return}
  if(a==='sub'){sub=i;return true}
  if(a==='summit'){
   if(!posts?.visit(i))return tip('Bu ilde bu zirve görünmüyor.');
   h.close();toast(districts[i]+' • Dağ üssü');return
  }
  if(['base','begin','rest'].includes(a)){tip(ops.act(a,i));return a==='begin'}
  if(a==='tab'){tab=i;return true}
  if(a==='follow'||a==='visit'){
   if(!scene)return tip('WebGL gerekli.');
   h.close();scene[a](i);return
  }
  const msg=F.doIt(a,i);if(msg)tip(msg)
 }
 return {scene,F,posts,ops,render,click,get timed(){return tab===1||tab===3||tab===6&&sub===1}}
}
