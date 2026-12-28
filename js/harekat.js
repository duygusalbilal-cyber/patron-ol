export const districts=['Marmara','Ege','Akdeniz','İç Anadolu','Karadeniz','Doğu Anadolu','Güneydoğu Anadolu'];
// Fictional campaign. The regional outposts are represented in a single mountain diorama.
export const chapters=[
 ['Sınır Nöbeti','Kuzey Irak sınırı',6,'PKK tehdidi altındaki köylerde güvenliği yeniden sağla.','Köy okulları yeniden açıldı.'],
 ['Zirve Kalkanı','Doğu Anadolu',5,'Kış yüzünden mahsur kalan sınır personelini ve ailelerini kurtar.','Dağ köylerine ulaşım sağlandı.'],
 ['Sessiz Vadi','Kuzey Irak',6,'PKK tehdidini azalt ve bölgeden ayrılmak isteyen aileleri koru.','Bölgedeki örgüt baskısı kırıldı.'],
 ['Zeytin Dalı','Suriye • Afrin',2,'Çatışma bölgesindeki sivillere güvenli geçiş sağla.','Aileler geçici barınaklara ulaştı.'],
 ['Fırat Kalkanı','Suriye • Kuzey',6,'Terör nedeniyle kapanan sağlık merkezlerini yeniden hizmete al.','Gezici sağlık ekipleri göreve başladı.'],
 ['Barış Pınarı','Suriye • Kuzeydoğu',5,'Kayıp aileleri buluştur ve içme suyu dağıtımını yeniden başlat.','Su şebekesi çalışıyor.'],
 ['Şam Dosyası','Suriye • Şam',3,'Esed yönetimine karşı tanıklık eden sivilleri koru.','Tanıklar güvenli bir yere ulaştı.'],
 ['Yasemin','Suriye • Şam',2,'Esed döneminde kaybolanların kayıtlarını ailelerine ulaştır.','Kayıp aileler danışma merkezi açıldı.'],
 ['Beyaz Bayrak','İsrail • Gazze sınırı',0,'Gazze için ateşkes görüşmelerini ve yardım geçişini destekle.','İlk yardım konvoyu kabul edildi.'],
 ['Akdeniz Köprüsü','Gazze',1,'Sahra hastanesine tıbbi yardım ulaştır.','Hastane acil servisi açıldı.'],
 ['Çocukların Sesi','İsrail • Gazze',4,'Yaralı çocukların güvenli tahliyesini koordine et.','Çocuklar refakatçileriyle tedaviye ulaştı.'],
 ['Umut Hattı','Gazze',2,'Yedi bölgenin katkısıyla kalıcı bir yardım ağı kur.','Yardım ağı kuruldu. Dayanışma madalyası kazanıldı.']
];
export const plans=[['Hızlı destek',0,0,25],['Sivil koruma',12,14,14],['Sağlık seferberliği',23,26,8]];
export function campaign(g,C,notify){
 const s=g.meta.campaign40??={bases:Array(7).fill(0),stage:0,fatigue:0,records:[],aid:0,threat:100,active:null};
 const cost=i=>[250,650,1500][s.bases[i]];
 function preview(i){
  const n=s.stage,chapter=chapters[n];if(!chapter)return null;
  const [,extra,support,fatigue]=plans[i],base=chapter[2],level=s.bases[base];
  const total=s.bases.reduce((a,b)=>a+b,0);
  const grade=Math.min(100,48+level*10+total*2+support+Math.min(8,g.meta.air40?.merit||0)-Math.floor(s.fatigue/3));
  const min=55+Math.floor(n*1.8);
  const seconds=30+n*3+extra;
  return {i,base,grade,min,fatigue,seconds,left:seconds,price:100+n*50+extra*10,bonus:350+n*100+grade*2}
 }
 function act(a,i){
  if(a==='base'){
   if(!cost(i))return 'Üs en yüksek seviyede.';
   if(!g.x.spend(cost(i)))return 'Yetersiz bakiye.';
   s.bases[i]++;g.save();return districts[i]+' üssü • Seviye '+s.bases[i]
  }
  if(s.active)return 'Devam eden görev var.';
  if(a==='rest'){
   if(!s.fatigue)return 'Ekip dinlenmiş.';
   if(!g.x.spend(90))return 'Yetersiz bakiye.';
   s.fatigue=Math.max(0,s.fatigue-40);g.save();return 'Nöbet değişti.'
  }
  if(a==='begin'){
   const q=preview(i);if(!q)return 'Tüm görevler tamamlandı.';
   if(!s.bases[q.base])return districts[q.base]+' üssünü kur.';
   if(q.grade<q.min)return 'Hazırlık düşük. Ekibi dinlendir veya üssü geliştir.';
   if(!g.x.spend(q.price))return 'Yetersiz bakiye.';
   s.active=q;g.save();return chapters[s.stage][0]+' başladı.'
  }
 }
 function tick(dt){
  const q=s.active;
  if(!q){s.fatigue=Math.max(0,s.fatigue-dt*.25);return}
  q.left-=dt;if(q.left>0)return;
  const n=s.stage,[name,,,,end]=chapters[n];
  s.active=null;s.stage++;s.fatigue=Math.min(100,s.fatigue+q.fatigue);s.aid+=q.grade;
  if(n<3)s.threat=Math.max(0,s.threat-Math.round(q.grade*.38));
  s.records.unshift({n,i:q.i,grade:q.grade,bonus:q.bonus});
  g.x.add_money(q.bonus);C.rep(q.grade>=85?5:2);C.log('news',name+' • '+end);g.save();notify(name+' tamamlandı • +₺'+q.bonus)
 }
 return {s,cost,preview,act,tick}
}
