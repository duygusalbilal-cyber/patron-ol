import {district,offers} from './mahalle.mjs';
import {events,seasons,climate} from './iklim.js?v=50';
import {tl,LOTS} from './data.js?v=31';
import {IL81} from './turkiye.js?v=53';
import {company,industries,goods,exchange,chapters,rivals,names,traits} from './sirket.js?v=50';
import {speak} from './replik.js?v=50';
import {sohbet} from './sohbet.js';
import {street} from './sokak.js?v=51';
import {aviation} from './havacilik.js?v=50';
import {apps50,phone50} from './telefon50.js?v=52';
const apps={district:"🏙️ Mahalle",...apps50,air:'✈️ Havacılık',story:'🏆 Hikâye',sector:'🏗️ Sektörler',staff:'👥 Kariyer',messages:'💬 Mesajlar',bank:'🏦 PatronBank',market:'📈 Borsa',merge:'🤝 Birleşme',estate:'🏡 Emlak',life:'⌚ Yaşam',profile:'👔 Karakter',map:'🗺️ Navigasyon',camera:'📷 Kamera',feed:'❤️ AnkaGram',news:'📰 Haberler',voice:'🎙️ Sesler',travel:'🚘 Gezinti',weather:'🌦️ Meteoroloji'};
const $=x=>document.getElementById(x),esc=v=>String(v).replace(/[<>&"']/g,'');
const B=(a,t,i=0,off=false)=>'<button data-c="'+a+'" data-i="'+i+'" '+(off?'disabled':'')+'>'+t+'</button>';
const D=(n,t='',b='')=>'<article><strong>'+n+'</strong><p>'+t+'</p>'+b+'</article>';
const input=(id,v)=>'<input aria-label="'+id+'" id="'+id+'" maxlength="20" value="'+esc(v)+'">';
const go=k=>B('go',apps[k]||'İşletmeler',k);
export function phone(g,w,toast,open,act){
 const h=$('phone'),panel=$('apps'),C=company(g,toast,speak),s=C.s,hood=district(g,C,toast);
 let page='home',timer;
 function tip(t){$('notice').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',3000)}
 const walk=w&&street(w,C,toast,speak,g),sky=w&&climate(w,g,C,toast);
 const air=aviation(g,C,w,toast,B,D,h,tip,show,sky);
 const next=phone50(g,C,w,h,B,D,show,tip,walk,sky,air);
 if(w)w.natural=k=>next.game.risk(k);
 let refresh=0;
 if(w){w.purchase=i=>{if(g.lv(i))g.x.add_money(Math.max(2,g.x.biz_rev(i)*.1))};const prev=w.afterView;w.afterView=dt=>{prev(dt);sky.tick(dt);air.scene.update(dt);air.posts.update();next.view.update(dt)}}
 const logs=k=>s[k].map((z,i)=>D('Gün '+z.d,esc(z.t),k!=='messages'?'':z.answered?'✓ '+esc(z.answered):B('yes','İlgileneceğim',i)+B('later','Sonra',i))).join('');
 const districtView=()=>{
  const {m,clock}=hood,r=m.race;
  let html=D('Şehir masası • '+m.won.length+'/10',m.last||'Hikâyede ilerledikçe yeni rakipler açılır. Süre dolarsa teslim edilen ürünler geri dönmez.');
  if(C.strike())html+=D('Grev • Holding önü',s.arrears?'Önce gecikmiş borçları kapat.':'Toplu sözleşme için ekip ekranına git.',go('staff')+go('bank')+B('nav','Meydana git',9));
  if(walk?.incident){
   html+=D('🚨 Kavşakta kaza • '+walk.incident+' sn','Yol kapalı. Destek ekibi kalan süreyi 3 saniyeye indirir.',B('assist','Çekici gönder • ₺75',0,walk.incident<=3))
  }
  if(r){
   const [title,rival,,sector]=offers[r.i],left=Math.max(0,Math.ceil(r.end-clock()));
   const pct=Math.min(100,Math.floor(100*(clock()-r.start)/(r.end-r.start)));
   html+=D(title+' • '+left+' sn','Sen • '+r.done+'/'+r.goal+'<br><progress max="'+r.goal+'" value="'+r.done+'"></progress><br>'+rival+' • %'+pct+'<br><progress max="100" value="'+pct+'"></progress><br>Brüt ödül '+tl(r.reward),
    sector<0?B('exit','Şehre dön ve çalış'):B('deliver','Stoktan teslim et • '+s.branches[sector].stock,r.i)+go('sector'))
  }
  html+=D('Vardiya • '+s.team.length+' çalışan','Ek mola yorgunluğu 20 düşürür, mutluluğu 6 artırır. Kurtarılan kavşak sayısı '+m.rescues,
    B('care','Yemek ve mola '+tl(30*s.team.length),0,!s.team.length||m.careDay===s.day)+go('staff'));
  return html+offers.map(([title,rival,plot,k,n],i)=>{
   if(i>s.chapter)return D('🔒 '+chapters[i][0],title);
   const won=m.won.includes(i);
   return D((won?'✓ ':'')+title+' • '+rival,chapters[i][1]+' — '+plot+'<br>'+n+(k<0?' kez çalış':' × '+industries[k][6]),
    won||r?'':k>=0&&!s.branches[k].lv?go('sector'):B('join','Yarışa katıl',i))
  }).join('')
 };
 const views={district:districtView,...next.pages,air:air.render,
 home:()=>'<div class="panorama">'+IL81[g.S[11]%81]+' • Gün '+s.day+'<h2>'+esc(s.name)+'</h2>'+chapters[Math.min(9,s.chapter)][0]+'<br>İtibar '+s.rep+'/100</div><div class="gridApps">'+Object.entries(apps).map(([k,v])=>B('go','<i>'+v.split(' ')[0]+'</i>'+v.split(' ')[1],k)).join('')+'</div>',
 weather:()=> next.pages.forecast()+(sky?D(IL81[g.S[11]%81]+' • '+sky.profile().zone,'Merkez '+sky.profile().t+' °C · Zirve '+sky.profile().hill+' °C<br>'+sky.profile().summary+' · Oyun tahmini',B('ridge','Tepelere git')):'')+D('Görüntü','Ultra High • Yansıma, çevresel gölge ve ışık parlaması. Ağır gelirse çözünürlük düşer.',B('quality','Ultra High','uhigh')+B('quality','Otomatik','auto')+B('quality','Hafif','dusuk'))+D('Mevsimler','Otomatik döngüde her mevsim 3 dakika.',Object.entries(seasons).map(([k,t])=>B('season',t,k)).join(''))+D('Hava ve afetler', (sky?.kind||'')+' • Denemelerden onarım ücreti alınmaz.',Object.entries(events).map(([k,t])=>B('weather',t,k)).join(''))+D('Işık','',B('day','Gece','gece')+B('day','Gündüz','gunduz')+B('day','Döngü','auto')),
 story:()=>go('district')+chapters.map(([n,who,t,k],i)=>D((i<s.chapter?'✓ ':i>s.chapter?'🔒 ':'▶ ')+(i+1)+' • '+n,who+' — '+t,i===s.chapter?go(k)+B('story','Ödül '+tl(200*3**i),0,!C.fulfill()):'')).join(''),
 sector:()=>D('Üretim zinciri','90 saniyede bir stok gelir. Günde bir ek vardiya yapabilirsin. Girdiler varsa her birinden bir adet kullanılır ve 3 ek ürün çıkar. Satış vergisi %'+next.game.s.tax+'.',go('staff'))+industries.map(([icon,n,sub,act,c,inputs,u],i)=>{
  const b=s.branches[i];
  return D(icon+' '+n+' • '+b.lv,sub+(i===10?' '+esc(s.brand):'')+(b.lv?' · '+b.stock+' '+u+' · '+C.output(i)+'/gün':'')+
   (inputs.length?'<br>Girdi • '+inputs.map(j=>industries[j][6]+' ('+s.branches[j].stock+')').join(', '):''),
   B('branch',(b.lv?'Büyüt ':'Aç ')+tl(C.investment(i)),i,b.lv>=10)+(b.lv?B('make',act+' '+tl(Math.ceil(C.value(i)*.35)),i,b.ready>s.day||!C.running())+B('sale','Sat '+tl(b.stock*C.value(i)),i,!b.stock)+(i===7?B('transfer','Oyuncu al '+tl((s.stars+1)*15000),7,s.stars>=5):''):''))
 }).join(''),
 merge:()=>rivals.map(([n,c,j],i)=>D(n,industries[j][1]+' fiyatı +%30 • '+tl(c*.025)+'/gün',s.bought.includes(i)?'Grubunda':B('merge',next.game.s.failed===i?'İflas • Devral '+tl(c*.6):'Devral '+tl(c),i))).join(''),
 staff:()=>D(C.strike()?'✊ Grev var':'Şube ekibi','Yetenek ve moral üretimi artırır. Günlük maaş '+tl(C.bills().wages),(C.strike()?B('peace','Anlaş '+tl(C.bills().wages))+go('bank'):'')+(s.conflict?B('resolve','Müdürleri uzlaştır ₺150'):''))
 +names.map((n,i)=>{const p=s.team.find(v=>v.id===i);return D(n+' • '+traits[i%4],p?'Maaş '+tl(p.salary)+' • Yetenek '+p.skill+'<br>Mutluluk '+p.mood+' • Sadakat '+p.loyal+' • Yorgunluk '+p.tired+(p.ask?' • Zam istiyor':'')+(p.warn?' • Transfer riski':''):'Yetenek '+(35+i*6)+' • Maaş '+tl(20+i*5),p?B('bonus','Prim',i)+B('raise','%20 zam',i)+(p.ask?B('deny','Reddet',i):'')+B('rest','İzin',i,p.rest>=s.day)+B('fire','İşten çıkar '+tl(2*p.salary),i):B('hire','İşe al '+tl(100+50*i),i))}).join(''),
 bank:()=>D('Gün sonu gideri '+tl(C.costs()),'Enflasyon %'+s.inflation+' • Faiz %'+s.rate+'<br>Gecikme '+tl(s.arrears)+(s.loan?' • '+s.loan.left+' × '+tl(s.loan.payment):''),s.loan||s.arrears?B('repay','Tüm borcu öde')+(s.late>=3?B('rescue','İflas • %10 farkla yapılandır'):''):B('loan','Kredi '+tl(C.allowance())+' • 5 × '+tl(C.loanCost())))+D('Birikim '+tl(s.cashbox),'Ödemeler kasadan çekilir.',input('amount',100)+B('deposit','Yatır')+B('withdraw','Çek'))+logs('ledger'),
 market:()=>D('Simülasyon piyasası','İşlem başına %1 komisyon. Adet',input('amount',1))+exchange.map((n,i)=>{const a=s.history.map(row=>row[i]),lo=Math.min(...a),hi=Math.max(...a);return D(n+' • ₺'+s.quotes[i].toLocaleString('tr'),'Adet '+s.shares[i]+' <svg width="110" height="26"><polyline fill="none" stroke="#60e4bb" stroke-width="2" points="'+a.map((v,k)=>k*6+','+(24-21*(v-lo)/(hi-lo||1))).join(' ')+'"/></svg>',B('buy','Al',i)+B('sell','Sat',i))}).join(''),
 life:()=>views.estate()+go('travel'),
 estate:()=>goods.map(([n,c,r],i)=>(page==='estate')===(i<4)?D(n,['','','','Değeri enflasyona bağlı','Denizde tur','Havadan tur','İşletmelere hızlı ulaşım','Sokakta eşlik eder','Yorgunluğu azaltır','Özel ceket','Gün sayacı','Altın telefon','SUV ile sürüş'][i]||'Kira '+tl(r)+'/gün',s.items[i]?(i<4?B('resell','Sat '+tl(C.estate(i)*.85),i):'✓ Sahipsin'):B('own','Satın al '+tl(C.estate(i)),i)):'').join(''),
 profile:()=>D('Karakter oluştur','Adın'+input('patronName',s.name)+'Markan'+input('brand',s.brand),B('save','Kaydet'))+['color','skin','hair'].map((k,j)=>D(['Ceket','Ten','Saç'][j],'',['I','II','III'].map((v,l)=>B(k,(s[k]===l?'✓ ':'')+v,l)).join(''))).join('')+B('walk','Şehirde gör'),
 travel:()=>D('Şehir turu','Sol çubukla yürü, ekranı kaydırarak dön. Klavyede WASD, koşmak için Shift, zıplamak için boşluk, konuşmak için E. Görüş V • Çıkış Esc',B('walk','Yürü ve konuş')+B('drive',s.items[12]?'SUV sür':'Araç sür')+B('drone','Drone')+B('office','Üst kat ofisi',0,!g.lv(9))+B('boat','Yat turu',0,!s.items[4])+B('jet','Jet turu',0,!s.items[5]))+go('life')+go('map'),
 camera:()=>next.gallery()+D('Şehir albümü','Fotoğrafları cihazına indir.',B('photo','Fotoğraf çek')+B('drone','Drone uçur')+B('cine','Sinematik tur')),
 map:()=>D('Harita','Şoförün varsa doğrudan varırsın.')+LOTS.map((l,i)=>D(l.icon+' '+l.name,'',B('focus','Göster',i)+(i===10||i===11?'':B('gps','Araç GPS',i))+(i<10||i>=12?B('nav',s.items[6]?'Şoförle git':'Yol tarifi',i):''))).join(''),
 messages:()=>D('Gelen kutusu','',go('staff')+go('bank')+go('merge'))+logs('messages'),
 feed:()=>D('Mahalle • '+s.rep+'/100','Yerel halkın yorumları',B('reply','Yanıtla',0,s.reply===s.day)+B('donate','Burs ver ₺200',0,s.merit))+logs('feed'),
 news:next.pages.tv,
 voice:()=>D('Mahallenin sesleri','Tekrar dokunarak sonraki repliği dinle.',Object.keys(sohbet).filter(k=>k.endsWith('0')).map(k=>B('say',sohbet[k][0],k.slice(0,-1))).join(''))
 };
 function draw(reset=false){const y=reset?0:panel.scrollTop;$('ptitle').textContent=apps[page]||'Patron Ol';panel.innerHTML=views[page]();panel.scrollTop=y;h.classList.toggle('goldphone',!!s.items[11])}
 function show(k='home'){
  if(k==='biz'){h.close();open('biz');return}
  open(null);page=k;if(k==='messages')s.alert=0;
  if(!h.open)h.showModal();draw(true);
  if(k==='story'&&s.chapter<10)speak(['open','cay','asistan','usta','uret','banka','rakip','piyasa','haber','win'][s.chapter]);
  if(k==='messages'&&s.items[8])speak('asistan');
 }
 $('skyOpen').onclick=()=>show('air');
 $('mobile').onclick=()=>show(walk?.incident||hood.m.race?'district':'home');
 h.onclose=()=>{document.body.append($('caption'));g.save()};
 h.onclick=e=>{
  const el=e.target.closest('button');if(!el||el.disabled)return;
  const {c:a,i:id}=el.dataset,i=+id;
  if(['join','deliver','care','assist'].includes(a)){
   tip(a==='assist'?walk.assist():hood.action(a,i));g.save();draw();return
  }
  if(a==='x50'){next.act(id);if(h.open)draw();return}
  if(a?.startsWith('av')){const reset=air.click(a.slice(2),i);if(h.open)draw(reset);return}
  if(a==='go')return show(id);
  if(a==='back')return page==='home'?h.close():show();
  if(a==='exit')return h.close();
  if(['quality','day','weather','season'].includes(a)){
   if(!sky)return tip('WebGL gerekli');
   if(a==='weather')sky.launch(id);else act[a==='quality'?'gfx':a==='day'?'sky':'tema']({m:id});
   h.close();return
  }
  if(a==='ridge'){if(sky.ridge.visit())h.close();else tip('Bu alanda tepe yok.');return}
  if(a==='say')return speak(id,true);
  if(['gps','walk','drive','drone','office','boat','jet','nav','photo','cine','focus'].includes(a)){
   if(!w)return tip('WebGL gerekli.');
   if(a==='boat'&&!w.yacht)return tip('Bu bölgede açık deniz rotası yok.');
   h.close();if(a==='focus')return w.focus(i,false);
   if(a==='cine')return $('cine').click();
   if(a==='photo')return walk.photo();
   return walk.start(a,i);
  }
  if(a==='save'){s.name=esc($('patronName').value).trim()||'Patron';s.brand=esc($('brand').value).trim()||'Anka';tip('Kaydedildi')}
  else if(['color','skin','hair'].includes(a))s[a]=i;
  else if(a==='yes'||a==='later'){const m=s.messages[i];if(m&&!m.answered){m.answered=el.textContent;C.rep(a==='yes'?1:-1);C.log('feed',a==='yes'?'Patron bizi dinledi.':'Yine ertelediler.');speak(a==='yes'?'prim':'sokak')}}
  else{
   if(a==='fire'&&!confirm('İki maaş tazminatla personel çıkarılsın mı?'))return;
   const lv=s.branches[i]?.lv;
   tip(C.action(a,i,Number($('amount')?.value??1)));
   if(a==='branch'&&s.branches[i].lv>lv){walk?.build(12);C.log('messages','Müşteri • Açılış indirimi düşünüyor musunuz?')}
  }
  g.save();draw();
 };
 return {hood,next,air,C,walk,sky,show,tick(dt){
  hood.progress();next.tick(dt);air.F.tick(dt);air.ops.tick(dt);
  if((page==='air'&&air.timed||['farm','city','space','district'].includes(page))&&h.open&&(refresh-=dt)<=0&&!panel.querySelector('button:active')){refresh=1;draw()}
  if(C.tick(dt)&&h.open&&!h.querySelector('input:focus'))draw();
  $('mobile').textContent=(walk?.incident?'🚨 Mahalle':hood.m.race?'🏁 '+Math.ceil(hood.m.race.end-hood.clock())+' sn':'▣ Telefon')+(s.alert?' • '+Math.min(99,s.alert):'');
  $('balance').textContent=tl(g.S[1])+' · '+Math.ceil(90-s.time)+' sn';
 }};
}
