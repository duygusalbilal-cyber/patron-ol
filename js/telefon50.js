import {country,cars,prices,crops,seasons,phases,risks} from './ulke.js';
import {IL81} from './turkiye.js?v=52';
import {forecast} from './bolge.js';
import {speak,stopVoice} from './replik.js?v=50';
import {voices} from './ses50.js';
import {cityLife} from './sahne50.js?v=52';
export const apps50={tv:'📺 PatronTV',city:'🏙️ Kent',garage:'🚗 Otomobil',family:'🏡 Ailem',state:'🏛️ Devlet',farm:'🌾 Çiftlik',space:'🚀 Uzay',rescue:'🚨 Afet',trade:'📦 Ticaret',food:'🍲 Yemek',calendar:'📅 Takvim'};
export function phone50(g,C,w,h,B,D,show,tip,walk,sky,air){
 const game=country(g,C,w),{s,press,poll,loc,fuelPrice,province,clamp}=game,c=C.s;
 const view=w&&cityLife(w,g,C,s);
 const list=(a,f)=>a.map(f).join('');
 const go=k=>B('go',apps50[k]||({bank:'PatronBank',estate:'Emlak',market:'Borsa',air:'Havacılık',profile:'Kıyafet',map:'Navigasyon',weather:'Meteoroloji',travel:'Gezinti',life:'Mağaza',staff:'Kariyer'})[k],k);
 const city=()=>IL81[province()],tl=n=>'₺'+Math.round(n).toLocaleString('tr');
 const esc=t=>String(t).replace(/[<>&]/g,'');
 const speakLine=i=>speak('vnext'+i,true,true);
 const mic=t=>{if(!g.meta.sound||g.meta.speech==='off'||g.meta.speech==='text')return tip('Sesli anlatım ayarlarda kapalı.');
  if(!window.speechSynthesis||!speechSynthesis.getVoices().some(v=>v.lang.toLowerCase().startsWith('tr')))return speakLine(newsVoice(t));
  stopVoice();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='tr-TR';u.rate=.98;speechSynthesis.speak(u)};
 const leave=fn=>{if(!view)return tip('3B görünüm gerekli.');h.close();fn()};
 const acts=new Map();
 const btn=(id,title,fn,off=false)=>{acts.set(id,fn);return B('x50',title,id,off)};
 const pay=(id,title,price,fn,off=false)=>btn(id,title+(price?' '+tl(price):''),()=>{
  if(price&&!g.x.spend(price))return tip('Kasada yeterli para yok.');
  const msg=fn();if(typeof msg==='string')tip(msg);else if(h.open)tip(title+' • Tamamlandı')
 },off);
 const own=(key,title,price,fn=()=>{})=>pay(key,(s.flags[key]?'✓ ':'')+title,s.flags[key]?0:price,()=>{s.flags[key]=true;fn();press(title+' hizmete girdi.')},s.flags[key]);
 const stat=(n,v)=>'<div class="stat50">'+n+' <meter min="0" max="100" value="'+v+'"></meter> '+Math.round(v)+'</div>';
 const hero=(a,b)=>'<section class="hero50"><small>'+city()+' • GÜN '+c.day+'</small><h2>'+a+'</h2>'+b+'</section>';
 const newsVoice=t=>/seçim|sandık/i.test(t)?15:/uydu/i.test(t)?18:/grev/i.test(t)?19:/durum|afet|Deprem|sel/i.test(t)?17:/açılış|tesis|yatırım/i.test(t)?16:10;
 const news=()=>c.news.map((a,i)=>D(esc(a.t),'Gün '+a.d,btn('read'+i,'🔊 Dinle',()=>mic(a.t))+btn('watch'+i,'Yayını aç',()=>leave(()=>broadcast(a))))).join('');
 let tvTimer;
 const channel=document.querySelector('#live50');
 function end(){clearTimeout(tvTimer);channel.hidden=true;document.body.classList.remove('tv50');window.speechSynthesis?.cancel();stopVoice();w?.cinema(false)}
 function broadcast(a){
  channel.hidden=false;document.body.classList.add('tv50');channel.querySelector('span').textContent=city()+' • '+a.t;
  if(/uydu/i.test(a.t))view.visit('launch');else if(a.place>=0&&w.lotObj[a.place])w.focus(a.place,false);else if(/uçak|hangar|hava|üretim/i.test(a.t))air.scene.visit(2);else w.cinema(true);
  speakLine(newsVoice(a.t));clearTimeout(tvTimer);
  tvTimer=setTimeout(()=>{mic(a.t);tvTimer=setTimeout(end,13000)},4300)
 }
 channel.querySelector('button').onclick=end;
 addEventListener('keydown',e=>{if(e.code==='Escape'&&!channel.hidden)end()});
 const rooms=['Ev aranıyor','Kiralık ev','Villa','Boğaz yalısı'];
 const pages={
 tv:()=>hero('Patron TV','<b class="red50">● CANLI</b> Şehir, ekonomi ve gündem')+news(),
 city:()=>hero(loc()[0],loc()[1]+' • '+(s.towns[province()]||0)+' yerel yatırım')+
 D('İl ekonomisi','Yatırım başına günlük '+tl(20+province()%9),pay('local','Yerel yatırım',300,()=>{s.towns[province()]=(s.towns[province()]||0)+1;press(city()+' • '+loc()[1]+' yatırımı açıldı.');C.rep(1)})+btn('tour','Simgesini gör',()=>leave(()=>view.visit('town'))))+
 D('Mahalle yaşamı',view?.period()||'',B('walk','Yürüyüş')+go('calendar')+go('rescue'))+
 D('Şantiyeler','Her aşama 3 sn sürer. '+phases.join(' → '),list(Object.entries(s.sites),([i,q])=>B('focus',phases[Math.floor((30-q.left)/3)]+' • '+Math.ceil(q.left)+' sn',i)))+
 D('Mikrofon mahallede','',list(Object.entries(voices).slice(0,14),([k,[n]],i)=>btn(k,n,()=>speakLine(i)))),
 garage:()=>hero(cars[s.selected],stat(s.selected===1?'Şarj':'Depo',s.selected===1?s.battery:s.fuel)+stat('Hasar',s.damage))+
 D('Yolculuk','Park için sürüşte P veya Park tuşu.',B('drive','Sür')+go('map')+pay('fill',s.selected===1?'Şarj et':'Yakıt al',s.selected===1?12:fuelPrice(),()=>{if(s.selected===1)s.battery=100;else s.fuel=100},(s.selected===1?s.battery:s.fuel)>=100)+pay('fix','Onar',Math.ceil(s.damage*2),()=>{s.damage=0},!s.damage)+pay('chain',s.chain?'Zinciri çıkar':'Zincir tak',s.chain?0:35,()=>{s.chain=!s.chain})+go('life'))+
 list(cars,(n,i)=>D(n,['Şehir içi','Elektrik','Konvoy','Yük +%30','Yük +%20','Çevik','Hasat hızlanır'][i],s.vehicles.includes(i)?btn('sel'+i,'Seç',()=>{s.selected=i;s.explicit=true},s.selected===i)+(i?btn('res'+i,'İkinci ele sat '+tl(prices[i]*.55),()=>{s.vehicles=s.vehicles.filter(v=>v!==i);s.selected=0;g.x.add_money(prices[i]*.55)}):''):pay('buy'+i,'Satın al',prices[i],()=>{s.vehicles.push(i);s.selected=i;s.explicit=true}))),
 family:()=>hero(rooms[s.home],s.age+' yaş • '+s.generation+'. kuşak'+stat('Tokluk',s.food)+stat('Su',s.water)+stat('Enerji',s.energy))+
 D('Ev ve dekorasyon','Kira günlük ₺24. Konut değişiminde önceki evden çıkarsın.',list(rooms.slice(1),(n,i)=>pay('home'+i,n,[24,5500,22000][i],()=>{s.home=i+1},s.home===i+1))+go('estate')+list(['Koltuk','Kitaplık','Halı'],(n,i)=>own('decor'+i,n,90,()=>s.decor++))+btn('room','İçeri gir',()=>leave(()=>view.visit('room')),!s.home))+
 D('Günlük hayat','Enerji yürüyüş hızını etkiler.',go('food')+btn('sleep','Uyu',()=>{s.energy=clamp(s.energy+45+s.decor*10)},!s.home)+pay('gym','Spor salonu',25,()=>{s.energy-=10;s.food-=5;C.rep(1)},s.energy<10||s.food<5)+pay('hair','Berber',20,()=>{c.hair=(c.hair+1)%3})+go('profile')+pay('holiday','Tatil',300,()=>{s.energy=s.water=s.food=100;s.hearts++}))+
 D('Aile • ♥ '+s.hearts,(s.married?'Evli':'Bekâr')+(s.child?' • Çocuklu':'')+' · 3 kalp ve ev ile evlen.',pay('date','Buluşma',50,()=>{s.hearts++})+pay('marry','Evlen',450,()=>{s.married=true;press('Patron evlendi.')},s.married||s.hearts<3||!s.home)+pay('child','Aile kur',250,()=>{s.child=true},!s.married||s.child)+own('pet','Dost sahiplen',60)+btn('heir','Yeni kuşağa devret',()=>{if(confirm('Şirket yeni kuşağa devredilsin mi? Aile döngüsü yeniden başlar.')){s.generation++;s.age=22;s.child=s.married=false;s.hearts=0;press('Holding yeni kuşağa devredildi.')}},!s.child||s.age<40)),
 food:()=>hero('Lokanta',stat('Tokluk',s.food)+stat('Su',s.water))+list(['Su','Simit','Kebap','Ev yemeği'],(n,i)=>D(n,'Tokluk +'+i*20+' • Su +'+(i?10:45),pay('meal'+i,'Sipariş ver',[3,9,35,48][i],()=>{s.food=clamp(s.food+i*20);s.water=clamp(s.water+(i?10:45))})))+go('family'),
 calendar:()=>hero('Ajanda',s.appointments.length+' randevu')+list(['Banka görüşmesi','Meclis toplantısı','Sağlık kontrolü'],(n,i)=>D(n,'Gün '+(c.day+i+1),btn('cal'+i,'Hatırlat',()=>{s.appointments.push({title:n,day:c.day+i+1})},s.appointments.some(a=>a.title===n))))+list(s.appointments,a=>D(a.title,'Gün '+a.day))+go('city'),
 state:()=>{
 const council=(id,t,n,fn)=>btn(id,t+' • '+tl(n),()=>{s.budget-=n;fn();press(t+' meclisten geçti.')},!s.office||s.budget<n);
 return hero(['Aday','Belediye başkanı','Cumhurbaşkanı'][s.office],stat('Anket',poll())+stat('Memnuniyet',s.support)+'Bütçe '+tl(s.budget))+
 D('Sandık','Belediye için %51, cumhurbaşkanlığı için %65 gerekir. Kaybeden görevden ayrılır.',pay('rally','Miting',65,()=>{s.campaign=Math.min(24,s.campaign+6)})+pay('vote',s.office?'Erken genel seçim':'Yerel seçim',100,()=>{
 const score=poll();s.office=score>=(s.office?65:51)?Math.min(2,s.office+1):0;s.campaign=0;
 press('Seçim • %'+score+' oyla '+(s.office?'seçildin.':'kaybettin.'));speakLine(15)
 })+pay('press','Basın toplantısı',50,()=>{s.support=clamp(s.support+3);press('Basın toplantısı yapıldı.')}))+
 D('Meclis • Vergi %'+s.tax,'Şube satış vergisi ve kamu geliri etkilenir.',list([5,10,18],n=>council('tax'+n,'%'+n+' vergi',20,()=>s.tax=n))+council('roads','Yol bakımı',80,()=>{s.support=clamp(s.support+5);s.road=45;speakLine(13)})+council('hospital','Hastane',300,()=>{C.rep(6);s.support=clamp(s.support+8)})+council('subsidy','Yerli üretim teşviki',120,()=>air.F.s.grant=true))+
 D('Kabine • '+(s.minister||'Atama bekliyor'),'Bir bakan seç. Maliye bütçeye, sağlık memnuniyete, tarım baraja katkı verir.',list(['Maliye','Sağlık','Tarım'],(n,i)=>council('min'+i,n,60,()=>s.minister=n)))+
 D('Bakanlar kurulu','Asgari ücret '+tl(s.wage)+' • Diplomasi '+s.ties,council('wage','Asgari ücreti artır',160,()=>{s.wage+=5;c.team.forEach(a=>a.salary=Math.max(a.salary,s.wage))})+council('visit','Devlet ziyareti',100,()=>s.ties++)+council('crisis','Kriz fonu',200,()=>{s.crisis=false;s.support=clamp(s.support+5)})+btn('treaty','Ticaret anlaşması',()=>{s.treaty=true;press('Dış ticaret anlaşması imzalandı.')},s.ties<2||s.treaty))+
 D('Vergi dairesi',s.audit?'Denetim var':'Borç yok',pay('audit','Beyanname ver',45,()=>{s.audit=false;C.rep(2)},!s.audit))+go('trade')
 },
 trade:()=>hero('Holding', 'İşsizlik %'+s.jobless+' • Marka '+tl((C.count()+1)*c.rep*100)+' • Yakıt '+tl(fuelPrice()))+
 D('Piyasalar',s.crisis?'Kriz • İhracat yarı fiyatına':'Normal dönem',go('market')+go('bank')+B('go','Rakipler','merge')+own('bank','Banka kur',4000,()=>s.bank=true)+own('ipo','Halka arz',1600,()=>s.listed=true))+
 D('Tedarik • '+s.capital+' parti','İhracat için bir parti ithal girdi ve bir çiftlik ürünü gerekir.',pay('import','İthalat',90,()=>s.capital++)+btn('export','İhracat',()=>{s.capital--;s.stock--;const n=(s.treaty?410:295)*(s.crisis?.5:1);g.x.add_money(n);press('İhracattan '+tl(n)+' gelir.')},!s.capital||!s.stock)+go('farm'))+go('state'),
 farm:()=>hero('Köy pazarı',stat('Baraj',s.reservoir)+'Depo '+s.stock+' • '+s.fields.length+'/'+(s.land||0)+' parsel')+
 D('Arazi','Sera don ve kuraklık kaybını önler. Traktör ile üretim hızlanır.',pay('plot','Tarla al',120,()=>{s.land=(s.land||0)+1},s.land>=20)+own('green','Sera',450,()=>s.greenhouse=true)+own('canal','Sulama kanalı',330,()=>s.irrigation=true)+own('dairy','Süt fabrikası',650)+btn('farmview','Köyü gör',()=>leave(()=>view.visit('farm')))+go('garage'))+
 D('Ürün taşı','Kamyon ve çekicide ek gelir.',btn('sellfarm','Pazara götür '+tl(s.stock*[60,60,60,78,72,60,60][s.selected]),()=>{g.x.add_money(s.stock*[60,60,60,78,72,60,60][s.selected]);s.stock=0;press('Pazara yeni ürünler geldi.')},!s.stock)+go('trade'))+
 list(s.fields,({i,left},j)=>D(crops[i],left>0?Math.ceil(left)+' üretim sn':'Hazır',btn('collect'+j,'Topla',()=>{s.fields.splice(j,1);s.stock+=3+(i===5&&s.flags.dairy?3:0)+(i<5&&w?.season===seasons[[1,2,3,0,2][i]]?2:0);s.reservoir=clamp(s.reservoir-3)},left>0)))+
 D('Ekim ve hayvancılık','Mevsiminde hasat +2 ürün. Buğday yaz, pamuk ve fındık sonbahar, portakal kış, çay ilkbahar.',list(crops,(n,i)=>pay('plant'+i,n,20+6*i,()=>s.fields.push({i,left:20+4*i}),!(s.land>s.fields.length)))),
 rescue:()=>hero('Kriz masası',s.active.length+' olay • '+s.aid+' müdahale')+
 D('Hazırlık','Tatbikatlar ücretsizdir.',own('warning','Erken uyarı',200,()=>s.warning=true)+own('insurance','Sigorta',320)+own('camp','Geçici barınak',150,()=>C.rep(2))+go('space'))+
 list(s.active,(a,i)=>{
 const name=({yangin:'İtfaiye',quake:'AFAD • Enkaz kaldır',after:'Yeniden inşa',slide:'Yol aç',tipi:'Kar küreme',avalanche:'Kurtarma',dry:'Su sevkiyatı',power:'Şebekeyi onar',sel:'Su tahliyesi'})[a.k];
 return D(risks[a.k]+(a.drill?' • Tatbikat':''),'Hasar %'+a.loss,pay('aid'+i,name,a.drill||s.flags.insurance?0:a.loss*3,()=>{s.active.splice(i,1);if(!a.drill){C.rep(2);s.aid++;if(a.k==='dry')s.reservoir=85}press(name+' tamamlandı.',a.i)})+B('focus','Olay yeri',a.i)+pay('med'+i,s.heli?'Helikopter':'Ambulans',a.drill?0:20,()=>{a.loss=Math.max(1,a.loss-(s.flags.care?35:s.heli?25:12));a.med=true},a.med))
 })+D('Tatbikat','',list(Object.entries(risks),([k,n])=>btn('simulate'+k,n,()=>{game.risk(k,true);if(sky){sky.launch(({after:'quake',slide:'rain',avalanche:'tipi',dry:'heat',power:'clear'})[k]||k);h.close()}}))),
 space:()=>hero('Yörünge programı',s.crew+' astronot • '+s.sat+' uydu')+
 D('Hava filosu','Helikopterler kriz masasındaki sağlık desteğini güçlendirir.',go('air')+own('medic','Ambulans helikopteri',650,()=>{s.heli++;s.flags.care=true})+own('helipad','Helikopter tesisi',800)+pay('heli','Kurtarma helikopteri',300,()=>s.heli++,!s.flags.helipad)+own('fire','Yangın uçağı',650,()=>s.fire=true)+btn('tower','Kontrol kulesi',()=>leave(()=>air.scene.visit(2)))+btn('fest','Festival',()=>{air.F.doIt('parade',0);leave(()=>air.scene.follow(1))}))+
 D('Uzay merkezi','Her uydu şube üretimini artırır. Fırlatmada bir uydu kullanılır.',own('research','Araştırma merkezi',1500)+pay('crew','Astronot eğit',250,()=>s.crew++,!s.flags.research)+pay('sat','Uydu üret',600,()=>s.space++,!s.flags.research)+btn('launch','Fırlat • Stok '+s.space,()=>leave(()=>{s.space--;s.flight=15;view.visit('launch')}),!s.space||!s.crew||s.flight>0)+btn('site','Merkeze git',()=>leave(()=>view.visit('launch')))),
 forecast:()=>D('7 günlük oyun tahmini',list(Array.from({length:7}),(_,i)=>{
 const season=g.meta.tema==='oto'?['yaz','sonbahar','kis','bahar'][Math.floor(((g.meta.seasonClock||0)+Math.max(0,i*90-c.time))/180)%4]:w?.season;
 const a=forecast(city(),season,c.day+i);return 'Gün '+(c.day+i)+' • '+a.t+' °C · '+a.summary+'<br>'
 }))
 };
 function gallery(){
  try{return list(JSON.parse(localStorage.getItem('patron50photos')||'[]').filter(x=>/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x)),x=>'<img alt="Şehir fotoğrafı" style="width:48%;border-radius:9px" src="'+x+'">')}catch{return ''}
 }
 return {gallery,game,pages,view,act(id){acts.get(id)?.();g.save()},tick(dt){game.tick(dt);if(s.road>0)s.road-=dt}}
}
