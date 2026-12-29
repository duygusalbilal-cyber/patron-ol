import {tl} from './data.js?v=31';

export const industries=[
 ['🌾','Tarım','Çiftlik','Hasat',500,[], 'Buğday'],
 ['🍔','Gıda','Franchise','Menü hazırla',1400,[0], 'Menü'],
 ['🚚','Lojistik','Tır filosu','Sevkiyat yap',4000,[3], 'Navlun'],
 ['⛽','Akaryakıt','İstasyon','Tanker doldur',8000,[], 'Yakıt'],
 ['🏗️','İnşaat','Konut projesi','Daire teslim et',18000,[2], 'Daire'],
 ['⚡','Enerji','Güneş ve rüzgâr','Şebekeye bağla',35000,[], 'Elektrik'],
 ['📺','Medya','Haber kanalı','Yayına gir',75000,[5], 'Program'],
 ['⚽','Futbol','Spor kulübü','Maça çık',160000,[6], 'Bilet'],
 ['🏥','Sağlık','Özel hastane','Poliklinik aç',400000,[5], 'Hizmet'],
 ['📱','Teknoloji','Yazılım evi','Lisans üret',900000,[5], 'Lisans'],
 ['🚘','Otomotiv','Otomobil markası','Model üret',2000000,[9,2], 'Otomobil'],
 ['✈️','Havacılık','Havayolu','Uçuş düzenle',6000000,[3,9], 'Uçuş']
];
export const goods=[
 ['Daire',1500,80],['Villa',60000,2500],['Rezidans',250000,10500],['Arsa',12000,0],
 ['Yat',500000,0],['Özel jet',5000000,0],['Özel şoför',2500,0],['Koruma',8000,0],['Sekreter',4500,0],
 ['Takım elbise',300,0],['Kol saati',850,0],['Akıllı telefon',1200,0],['Lüks otomobil',26000,0]
];
export const exchange=['Dolar','Euro','Gram altın','Ada Teknoloji','Toros Enerji','Martı Lojistik','Hisar Medya'];
export const chapters=[
 ['Seyyar satıcı','Ayşe','Tezgâha bir sabah daha çıkıyoruz. Beş kez çalış ve market aç.','biz'],
 ['Mahalle esnafı','Mert','Mahalleye çay kokusu lazım. Kafeyi aç ve bir müdür tut.','biz'],
 ['Küçük işletmeci','Ece','Üretime girelim. Bir şube ve bir ekip üyesi edin.','sector'],
 ['Müteahhit','Kemal','Şantiyeyi kur, bir konut siparişi tamamla.','sector'],
 ['Fabrikatör','Nermin','Fabrikayı aç ve üç farklı iş koluna yatırım yap.','biz'],
 ['Milyoner','Arda','Kasaya bir milyon lira koy. Borcu varsa önce kapat.','bank'],
 ['Holding patronu','Deniz','Holdingi aç ve rakiplerinden birini devral.','merge'],
 ['Milyarder','Selin','Kasada bir milyar biriktir ve altı sektöre gir.','sector'],
 ["Türkiye’nin en zengini",'Baran','Üç rakibi de satın al. On sektörde faaliyet göster.','merge'],
 ['Dünya ekonomi lideri','Elif','On iki sektörü tamamla, özel jet ve yat al.','life']
];
export const rivals=[['Kıyı Lojistik',65000,2],['Bozkır Güç',900000,5],['Ufuk Grubu',25000000,9]];
export const names=['İpek','Oğuz','Deniz','Naz','Suat','Gül','Cem','İdil'];
export const traits=['Hırslı','Sadık','Titiz','Sosyal'];
const startPrices=[32,36,2600,85,115,52,210];
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
const sum=a=>a.reduce((x,y)=>x+y,0);
const round=Math.round;
export function company(g,notify=()=>{},speak=()=>{},rng=Math.random){
 const x=g.x,s=g.meta.empire??={
  day:1,time:0,chapter:0,rep:50,price:1,inflation:2,rate:6,
  name:'Patron',color:0,skin:0,hair:0,city:g.S[11],cashbox:0,
  shares:exchange.map(()=>0),quotes:startPrices.slice(),history:[startPrices.slice()],
  branches:industries.map(()=>({lv:0,stock:0,made:0})),items:goods.map(()=>0),
  team:[],bought:[],arrears:0,late:0,stars:0,sold:0,merit:0,loan:null,
  messages:[],news:[],feed:[],ledger:[],alert:0,requests:[],brand:'Anka',car:'sedan'
 };
 const money=()=>g.S[1];
 const count=()=>s.branches.filter(b=>b.lv).length;
 const log=(k,t)=>{s[k].unshift({d:s.day,t});s[k].length=Math.min(24,s[k].length);if(k==='messages')s.alert++};
 const post=(t)=>log('feed',(s.rep>=65?'@semtli  ·  ':s.rep<35?'@hakpesinde  ·  ':'@komsu  ·  ')+t);
 const rep=n=>{s.rep=clamp(s.rep+n)};
 const pay=n=>Number.isFinite(n)&&n>=0&&(!n||!!x.spend(n));
 // Para transferleri, kredi ve menkul kıymet anaparası görev geliri sayılmaz.
 const move=n=>{if(Number.isFinite(n)&&n>0)g.S[1]+=n};
 const earn=n=>{if(n>0&&Number.isFinite(n))x.add_money(n)};
 const push=(key,t,voice)=>{log(key,t);notify(t);if(voice)speak(voice)};
 const allowance=()=>Math.min(5e7,Math.max(1000,round(g.totalLv()*200+count()*1500+x.rps()*30)));
 const loanCost=()=>Math.ceil(allowance()*(100+s.rate)/500);
 const estate=i=>Math.ceil(goods[i][1]*(i<=3?s.price:1));
 const value=i=>Math.max(1,Math.round(industries[i][4]*.105*s.price*(1+s.rep/300)*(i===7?1+s.stars*.15:1)*(s.bought.some(j=>rivals[j][2]===i)?1.3:1)));
 const investment=i=>Math.ceil(industries[i][4]*s.price*1.7**s.branches[i].lv);
 const working=()=>s.team.filter(p=>p.rest<s.day);
 const strike=()=>!!s.team.length&&(s.late>=2||sum(s.team.map(p=>p.mood))/s.team.length<27);
 const output=i=>Math.min(12,g.meta?.ulke?.sat||0)+Math.max(1,Math.floor((s.branches[i].lv+1)*(1+sum(working().map(p=>p.skill*p.mood*(110-p.tired)/1e6))*(s.conflict ? .72 : 1))));
 const running=()=>s.late<3&&!strike()&&!g.meta?.ulke?.active.some(a=>!a.drill&&a.k==='power');
 const bills=()=>({
  wages:sum(s.team.map(p=>p.salary)),
  bills:round(sum(s.branches.map((b,i)=>b.lv*industries[i][4]*.007))*s.price),
  tax:round(s.sold*(g.meta?.ulke?.tax??10)/100),debt:s.loan?.payment||0
 });
 const costs=()=>sum(Object.values(bills()));
 const fulfill=()=>[
  g.S[9]>=5&&g.lv(0)>0,g.lv(1)>0&&g.managers()>0,count()>=1&&s.team.length>0,
  s.branches[4].made>0,g.lv(5)>0&&count()>=3,money()>=1e6&&!s.loan&&!s.arrears,
  g.lv(9)>0&&s.bought.length>0,money()>=1e9&&count()>=6,s.bought.length===3&&count()>=10,
  count()===12&&s.items[4]&&s.items[5]
 ][s.chapter];
 function respond(p,good){
  p.mood=clamp(p.mood+(good?20:-15));p.loyal=clamp(p.loyal+(good?15:-14));p.ask=false;
  rep(good?3:-4);post(good?'Bu ay maaşlarımızı iyileştirdiler!':'Zam talebimize yine olumsuz yanıt geldi.');
 }
 function prices(){
  s.inflation=Math.max(-2,Math.min(6,round(s.inflation*.6+rng()*6-2)));
  s.rate=Math.max(2,4+s.inflation+Math.floor(rng()*3));
  s.price=Math.min(5,Math.max(.65,s.price*(1+s.inflation/100)));
  s.quotes=s.quotes.map((q,i)=>Math.max(1,Math.min(1e7,round(q*(1+(rng()-.5)*(i<3?.11:.28)+s.inflation/500)*100)/100)));
  s.history.push(s.quotes.slice());if(s.history.length>18)s.history.shift();
 }
 function closeDay(){
  const was=strike(),blocked=s.late>=3;
  const due=bills(),rent=sum(goods.map((a,i)=>s.items[i]*a[2]))*(blocked?0:1);
  const revenue=rent+(blocked?0:sum(s.bought.map(i=>rivals[i][1]*.025)));
  earn(revenue);
  const total=costs()+s.arrears, paid=Math.min(total,money());pay(paid);
  s.arrears=Math.max(0,total-paid);s.late=s.arrears?s.late+1:0;
  log('ledger','Kira ve iştirak '+tl(revenue)+' • Maaş '+tl(due.wages)+' • Fatura '+tl(due.bills)+' • Vergi '+tl(due.tax)+' • Taksit '+tl(due.debt)+' • Açık '+tl(s.arrears));
  if(s.loan&&!--s.loan.left)s.loan=null;
  s.sold=0;
  if(!was&&!blocked&&running())s.branches.forEach((b,i)=>{if(b.lv){b.stock=Math.min(100*b.lv,b.stock+output(i));b.made+=output(i)}});
  s.day++;prices();
  if(s.arrears){rep(-8);push('messages',s.late>=3?'İflas! Yeni üretim durdu. Bankadan yapılandır.':'Gecikmiş ödeme '+tl(s.arrears),'borc')}
  for(const p of s.team){
   const rest=p.rest>=s.day-1;
   p.tired=clamp(p.tired+(rest?-50:p.id%4===2?6:9));
   p.mood=clamp(p.mood+(s.arrears?-22:rest?16:p.tired>60?-11:2)-(s.conflict?5:0));
   p.loyal=clamp(p.loyal+(p.mood<45?-10:p.id%4===1?5:2));
   if(!p.ask&&s.day-p.raised>=3){p.ask=true;log('messages',names[p.id]+' • Bir zam konuşabilir miyiz?');speak('zam')}
   if(p.ask&&s.day-p.raised>4)p.mood=clamp(p.mood-7);
   if(p.tired>70)speak('yorgun');
   if(!p.warn&&p.loyal<40&&s.bought.length<3){p.warn=s.day;push('messages',names[p.id]+' rakipten teklif aldı. İki gün içinde prim ver.','rakip')}
  }
  s.team=s.team.filter(p=>{
   if(p.warn&&s.day-p.warn>=2&&s.bought.length<3){push('news',names[p.id]+' rakibe transfer oldu.');return false}return true;
  });
  if(s.team.length<2)s.conflict=false;
  if(s.team.length>=2&&s.day%4===0&&!s.conflict){s.conflict=true;log('messages','İki şube müdürü bütçeyi paylaşamıyor. Arabuluculuk gerekiyor.')}
  if(!was&&strike()){post('İşçiler meydanda! Üretim durdu.');push('news','Toplu grev başladı. Ekiple görüş.','grev')}
  if(s.day%3===0&&s.team.length){
   const p=s.team.slice().sort((a,b)=>b.skill*b.mood-a.skill*a.mood)[0];p.skill=clamp(p.skill+4);
   log('news','Ayın çalışanı '+names[p.id]+'. Yetenek +4.');
  }
  if(s.items[8]){s.team.forEach(p=>p.tired=clamp(p.tired-4));log('messages','Sekreter • Vardiyaları düzenledim. Yarınki gider '+tl(costs()))}
  if(s.day%2===0)log('news','Günlük enflasyon %'+s.inflation+' • Yeni kredi faizi %'+s.rate);
  log('feed',s.rep<35?'@meydan  ·  Hakkımızı arıyoruz!':s.rep>65?'@esnaf  ·  Yeni yatırımlar mahalleyi canlandırdı.':'@mahalle  ·  Yeni açılan dükkânlara göz atın.');
  s.merit=0;g.save();
 }
 function action(a,i=0,qty=1){
  const b=s.branches[i],p=s.team.find(p=>p.id===i),q=s.quotes[i],v=s.items[i];
  const poor='Kasada yeterli para yok.';
  let t='',voice;
  if(!Number.isInteger(i)||i<0||!Number.isSafeInteger(qty)||qty<1||qty>1e9)return 'Miktarı kontrol et.';
  switch(a){
   case 'loan':
    if(s.loan||s.arrears)return 'Önce eski borcu kapat.';
    s.loan={payment:loanCost(),left:5};move(allowance());t='Kredi hesaba geçti.';voice='banka';break;
   case 'repay':{
    const n=s.arrears+(s.loan?s.loan.left*s.loan.payment:0);if(!n||!pay(n))return poor;
    s.loan=null;s.arrears=s.late=0;t='Tüm borç kapandı.';break}
   case 'rescue':
    if(s.late<3)return 'Üç gün gecikme gerekir.';
    s.loan={payment:Math.ceil((s.arrears+(s.loan?s.loan.left*s.loan.payment:0))*1.1/8),left:8};
    s.late=s.arrears=0;rep(-12);t='Borç 8 güne yayıldı. İflas koruması başladı.';break;
   case 'deposit':if(!pay(qty))return poor;s.cashbox+=qty;t='Birikim hesabına aktarıldı.';break;
   case 'withdraw':if(qty>s.cashbox)return 'Birikim yetersiz.';s.cashbox-=qty;move(qty);t='Kasaya aktarıldı.';break;
   case 'buy':if(!q||!pay(Math.ceil(q*qty*1.01)))return poor;s.shares[i]+=qty;t='Portföye eklendi.';voice='piyasa';break;
   case 'sell':if(!q||s.shares[i]<qty)return 'Yeterli adet yok.';s.shares[i]-=qty;move(Math.floor(q*qty*.99));t='Satış tamam.';voice='piyasa';break;
   case 'branch':
    if(!b||b.lv>=10||s.late>=3)return 'Yatırım kapalı.';
    if(!pay(investment(i)))return poor;
    b.lv++;rep(2);t=industries[i][1]+' • '+industries[i][2]+' '+b.lv+'. seviye';voice=i===4?'usta':'haber';
    log('news',t);post('Yeni yatırım geldi. İş başvuruları nereden?');break;
   case 'make':{
    if(!b?.lv||!running()||b.stock>=b.lv*100)return 'Üretim şu anda kapalı.';
    if(b.ready>s.day)return 'Ek vardiya yarın açılır.';
    const inputs=industries[i][5],bonus=inputs.length&&inputs.every(j=>s.branches[j].stock>0);
    if(!pay(Math.ceil(value(i)*.35)))return poor;
    if(bonus)inputs.forEach(j=>s.branches[j].stock--);
    const n=Math.min(b.lv*100-b.stock,output(i)+(bonus?3:0));
    b.stock+=n;b.made+=n;b.ready=s.day+1;
    if(i===6)rep(4);if(i===8)s.team.forEach(w=>w.tired=clamp(w.tired-12));
    t='Ek vardiya • +'+n+' '+industries[i][6];voice=i===7?'gol':'uret';break}
   case 'sale':{
    if(!b?.stock)return 'Stok yok.';
    const n=b.stock*value(i);s.sold+=n;earn(n);b.stock=0;t='Satış +'+tl(n);voice='cash';break}
   case 'transfer':if(!s.branches[7].lv||s.stars>=5||!pay(15000*(s.stars+1)))return poor;s.stars++;voice='gol';t='Transfer tamam. Bilet geliri arttı.';break;
   case 'merge':if(!rivals[i]||s.bought.includes(i)||!pay(rivals[i][1]*(g.meta?.ulke?.failed===i?.6:1)))return poor;
    s.bought.push(i);rep(6);t=rivals[i][0]+' artık grubunda.';log('news',t);voice='rakip';break;
   case 'own':if(v!==0||!pay(estate(i)))return poor;s.items[i]=1;t=goods[i][0]+' satın alındı.';voice=i<=3?'arazi':'win';break;
   case 'resell':if(!v||i>3)return 'Mülk yok.';s.items[i]=0;move(Math.floor(estate(i)*.85));t='Tapu devredildi.';break;
   case 'hire':
    if(p||!names[i]||!pay(100+50*i))return poor;
    s.team.push({id:i,skill:35+i*6,mood:80,loyal:65,tired:0,salary:Math.max(g.meta?.ulke?.wage||20,20+i*5),rest:0,raised:s.day});t=names[i]+' ekibe katıldı.';voice='hire';break;
   case 'fire':if(!p||!pay(p.salary*2))return poor;s.team=s.team.filter(w=>w!==p);if(s.team.length<2)s.conflict=false;rep(-5);post('Bir arkadaşımız daha işten çıkarıldı.');t='Kıdem ödendi.';break;
   case 'bonus':if(!p||!pay(p.salary))return poor;p.mood=clamp(p.mood+24);p.loyal=clamp(p.loyal+30);p.warn=0;voice='prim';t='Prim ödendi.';break;
   case 'raise':if(!p)return '';p.salary=Math.ceil(p.salary*1.2);respond(p,true);p.warn=0;p.raised=s.day;voice='prim';t='Maaş arttı.';break;
   case 'deny':if(!p?.ask)return '';respond(p,false);p.raised=s.day;voice='zam';t='Talep reddedildi.';break;
   case 'rest':if(!p)return '';p.rest=s.day;t='Bugün izinli.';voice='cay';break;
   case 'resolve':if(!s.conflict||!pay(150))return poor;s.conflict=false;t='Müdürler ortak bütçede anlaştı.';break;
   case 'peace':if(s.arrears)return 'Önce bankadaki gecikmeyi çöz.';if(!strike()||!pay(bills().wages))return poor;s.team.forEach(w=>{w.mood=85;w.tired=10;w.loyal=80;w.warn=0});rep(8);t='Toplu sözleşme imzalandı.';post('Grev bitti! İş başındayız.');voice='prim';break;
   case 'story':if(!fulfill())return 'Önce bölüm hedefini bitir.';
    earn(200*3**s.chapter);s.chapter++;rep(4);t=s.chapter===10?'Dünya ekonomi lideri oldun!':'Yeni unvan • '+chapters[s.chapter][0];voice='haber';log('news',t);log('messages',s.chapter<10?chapters[s.chapter].slice(1,3).join(' • '):'Tebrikler! Serbest oyun devam ediyor.');break;
   case 'donate':if(s.merit||!pay(200))return poor;s.merit=1;rep(6);post('Okul için burs desteği geldi!');t='Burs fonu kuruldu.';break;
   case 'reply':if(s.reply===s.day)return 'Bugün yanıt verdin.';s.reply=s.day;rep(2);post('Yönetim sorularımızı yanıtladı.');t='Yanıt yayınlandı.';break;
   default:return '';
  }
  if(voice)speak(voice);
  g.save();return t;
 }
 if(!s.messages.length){log('messages','Ayşe • Önce marketi aç. Hikâye bölümünde ödülün var.');log('news','Yeni dönem başladı. Bir oyun günü 90 saniye.');post('Mahallede yeni bir patron var.')}
 return {s,action,count,fulfill,loanCost,allowance,costs,bills,estate,value,investment,output,running,strike,log,rep,closeDay,
  tick(dt){if(document.hidden)return;s.time+=dt;if(s.time>=90){s.time-=90;closeDay();return true}}
 };
}
