export const models=[
 ['Turna','İHA',100,16],['Bozkır','Çift motorlu SİHA',420,27],['Şimşek','Jet SİHA',950,38],
 ['Anadolu','Yolcu uçağı',1850,50],['Kervan','Kargo uçağı',2900,65]
];
export const jobs=[
 ['Orman gözlemi',0,23,'İtfaiyeye erken uyarı • İtibar +4'],
 ['Dağda arama',0,32,'Mahalleye destek • Ekip morali +8'],
 ['Havacılık fuarı',1,37,'Fuar bağlantıları • İhracat +%15'],
 ['Milli bayram',2,40,'Tören geçişi • İtibar +7'],
 ['Turizm hattı',3,45,'Turistler • 1 günlük kira kadar nakit'],
 ['İnsani yardım',4,48,'Bölgesel dayanışma • İtibar +8'],
 ['Kargo köprüsü',4,50,'Lojistik şubesine 5 stok'],
 ['Meteoroloji',0,30,'Bir otomatik hava hasarını önle']
];
export const upgrades=[
 ['Ek üretim hattı',500,'Aynı anda iki araç üret.'],
 ['Ar-Ge laboratuvarı',850,'Yeni üretimler %25 daha hızlı.'],
 ['Güneş çatısı',1100,'Üretim gideri %12 azalır.'],
 ['Kalite belgesi',1400,'Satış fiyatı %15 artar.'],
 ['Bakım ekibi',1800,'Seferlerde yıpranma yarıya iner.'],
 ['Pilot akademisi',2000,'Sefer süresi %20 azalır.'],
 ['Hangar genişletme',650,'Kuyruk 4 yerine 8 sipariş alır.'],
 ['İhracat ofisi',2700,'Birim başına daha yüksek dış satış fiyatı.'],
 ['Otomatik sevkiyat',3200,'Üretim bitince stok fazlasını otomatik sat.'],
 ['Yedek ekip',4400,'İki görevi aynı anda yürüt.']
];
export const policies=[
 ['Halk günü',60,'Halkın güveni +4'],
 ['Eğitim bursu',125,'Tüm şube çalışanlarına +3 yetenek'],
 ['Sosyal tesis',190,'Ekip yorgunluğu −25'],
 ['Üretim teşviki',230,'Sonraki uçak %30 indirimli'],
 ['Afet fonu',280,'Bir otomatik hava hasarını önle'],
 ['Kültür festivali',360,'İtibar +6 ve 45 sn uçuş gösterisi']
];
export const cases=[
 ['Sahte burs ilanı','Bir başvuru sahibi burs için ön ödeme istendiğini bildirdi.',['Resmî duyuru yap','İlanı tekrar paylaş'],0],
 ['Kayıp arşiv','Kapanışta bir dosya bulunamıyor.',['Eksikliği sakla','Kayıt kontrolü iste'],1],
 ['Telsiz sessizliği','Fırtına sonrası yardım ekiplerinden haber alınamıyor.',['Destek ekibi çağır','Dosyayı kapat'],0],
 ['Hatalı manşet','Gazete tatbikatı gerçek afet sanmış.',['Söylentiyi büyüt','Basına açıklama yap'],1],
 ['Kayıp çocuk','Fuarda ailesini kaybeden bir çocuk var.',['Danışmaya eşlik et','Kimliğini herkese ilan et'],0],
 ['Açık kapı','Halk gününde kişisel belgeler masada unutulmuş.',['Fotoğrafını paylaş','Yetkiliye teslim et'],1]
];
export function factory(g,C,notify){
 const s=g.meta.air40??={stock:[0,0,0,0,0],wear:[0,0,0,0,0],queue:[],missions:[],up:[],done:[],policy:0,
  merit:0,case:0,parade:0,traffic:5,slow:false,units:0,sales:0,net:0,history:[],contract:0,insured:0};
 s.names=models.map(m=>m[0]);
 const has=i=>s.up.includes(i),day=()=>C.s.day;
 const amount=i=>s.stock[i]-s.missions.filter(q=>q.type===i).length;
 const cost=i=>Math.ceil(models[i][2]*(has(2)?.88:1)*(s.grant?.7:1));
 const price=i=>Math.floor(models[i][2]*(has(7)?1.95:1.55)*(has(3)?1.15:1)*(s.export?1.15:1));
 const duration=i=>Math.ceil(models[i][3]*(has(1)?.75:1));
 const log=t=>{s.history.unshift('Gün '+day()+' • '+t);s.history.length=Math.min(20,s.history.length)};
 const spend=n=>{if(!g.x.spend(n))return false;s.net-=n;return true};
 const give=n=>{g.x.add_money(n);s.net+=n};
 const sell=i=>{const n=price(i);s.stock[i]--;s.sales++;give(n);log(models[i][0]+' satıldı +₺'+n)};
 const order=()=>({id:s.contract%5,n:1+Math.min(3,Math.floor(s.contract/5))});
 const payOrder=()=>Math.round(price(order().id)*order().n*1.35);
 const repair=i=>Math.ceil(models[i][2]*s.wear[i]/500);
 function doIt(k,i){
  const poor='Kasada yeterli para yok.';
  let msg;
  switch(k){
   case 'make':
    if(!models[i]||s.queue.length>=(has(6)?8:4))return 'Sipariş kuyruğu dolu.';
    const paid=cost(i);if(!spend(paid))return poor;
    s.grant=false;s.queue.push({i,left:duration(i),paid});
    msg=models[i][0]+' üretime alındı';break;
   case 'cancel':{
    const q=s.queue[i];if(!q)return '';
    const refund=Math.floor(q.paid*.5);g.S[1]+=refund;s.net+=refund;s.queue.splice(i,1);msg='İptal iadesi ₺'+refund;break}
   case 'rush':if(!s.queue[i]||!spend(Math.ceil(models[s.queue[i].i][2]*.22)))return poor;
    s.queue[i].left=Math.max(.1,s.queue[i].left-12);msg='Fazla mesai • 12 sn kazanıldı';break;
   case 'swap':if(i>0&&s.queue[i]){s.queue.unshift(...s.queue.splice(i,1));msg='Öncelik değişti'}break;
   case 'upgrade':if(!upgrades[i]||has(i))return '';if(!spend(upgrades[i][1]))return poor;
    s.up.push(i);msg=upgrades[i][0]+' açıldı';break;
   case 'auto':if(has(8)){s.auto=!s.auto;msg=s.auto?'Fazla araçlar satılacak':'Otomatik satış kapandı'}break;
   case 'sell':if(!(amount(i)>0))return 'Boş araç yok.';sell(i);g.save();return 'Satış tamamlandı.';
   case 'order':{
    const {id,n}=order();if(amount(id)<n)return 'Teslimata hazır araç eksik.';
    const value=payOrder();s.stock[id]-=n;s.contract++;give(value);C.rep(2);msg='İhale teslimi +₺'+value;break}
   case 'repair':if(!s.wear[i])return '';if(!spend(repair(i)))return poor;
    s.wear[i]=0;msg='Bakım tamamlandı';break;
   case 'mission':{
    if(s.missions.length>=(has(9)?2:1))return 'Görev ekibi meşgul.';
    const [name,type,sec]=jobs[i];if(amount(type)<1||s.wear[type]>=100)return 'Uygun araç yok veya bakım gerekli.';
    s.missions.push({i,type,left:Math.ceil(sec*(has(5)?.8:1))});msg=name+' başladı';break}
   case 'policy':
    if(s.policy===day())return 'Yeni karar yarın alınabilir.';
    if([1,2].includes(i)&&!C.s.team.length)return 'Önce şubeye çalışan al.';
    if(!spend(policies[i][1]))return poor;s.policy=day();
    if(i===0||i===5)C.rep(i?6:4);
    if(i===1)C.s.team.forEach(p=>p.skill=Math.min(100,p.skill+3));
    if(i===2)C.s.team.forEach(p=>p.tired=Math.max(0,p.tired-25));
    if(i===3)s.grant=true;if(i===4)s.insured++;if(i===5)s.parade=45;
    msg=policies[i][0]+' kararı alındı';C.log('news',msg);break;
   case 'case':{
    if(s.caseDay===day())return 'Yarın yeni dosya var.';
    const good=cases[s.case][3]===i;
    s.caseDay=day();s.case=(s.case+1)%cases.length;C.rep(good?3:-2);
    if(good){s.merit++;give(120)}msg=good?'Dosya çözüldü +₺120':'Yanlış karar • İtibar −2';s.result=msg;break}
   case 'traffic':s.traffic=i;break;
   case 'slow':s.slow=!s.slow;break;
   case 'parade':s.parade=45;msg='Gösteri başladı';break;
  }
  if(msg)log(msg);g.save();return msg||''
 }
 function tick(dt){
  if(dt<=0)return;
  s.parade=Math.max(0,s.parade-dt);
  let changed=false;
  for(const q of s.queue.slice(0,has(0)?2:1)){
   q.left-=dt;if(q.left>0)continue;
   s.queue.splice(s.queue.indexOf(q),1);if(!s.stock[q.i])s.wear[q.i]=0;s.stock[q.i]++;s.units++;
   const t=models[q.i][0]+' hangara indi';log(t);notify(t);changed=true;
   if(has(8)&&s.auto&&amount(q.i)>1)sell(q.i)
  }
  for(const q of s.missions.slice()){
   q.left-=dt;if(q.left>0)continue;
   s.missions.splice(s.missions.indexOf(q),1);
   s.wear[q.type]=Math.min(100,s.wear[q.type]+(has(4)?13:26));
   const i=q.i,bonus=Math.max(80,Math.round(models[q.type][2]*.36));
   give(bonus);s.done[i]=(s.done[i]||0)+1;
   if(i===0||i===3||i===5)C.rep(i===0?4:i===3?7:8);
   if(i===1)C.s.team.forEach(p=>p.mood=Math.min(100,p.mood+8));
   if(i===2)s.export=true;if(i===3)s.parade=45;
   if(i===4)give([80,2500,10500].reduce((n,v,j)=>n+(C.s.items[j]?v:0),0));
   if(i===6)C.s.branches[2].stock+=5;if(i===7)s.insured++;
   const msg=jobs[i][0]+' bitti +₺'+bonus;log(msg);C.log('news',msg);notify(msg);changed=true
  }
  if(changed)g.save()
 }
 return {s,has,doIt,tick,price,cost,duration,amount,order,payOrder,repair}
}
