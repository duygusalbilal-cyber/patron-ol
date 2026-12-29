export const localities=`Taşköprü|Portakal ve kebap
Nemrut|Badem
Afyon Kalesi|Mermer
İshak Paşa|Hayvancılık
Yalıboyu|Elma
Anıtkabir|Kamu hizmetleri
Kaleiçi|Turizm
Karagöl|Arıcılık
Tralleis|İncir
Cunda|Zeytin
Saat Kulesi|Seramik
Yüzen Adalar|Bal
Ahlat|Taş işçiliği
Abant|Ormancılık
Salda|Lavanta
Uludağ|Otomotiv
Çanakkale Köprüsü|Deniz taşımacılığı
Tuz Mağarası|Tuz
Hattuşa|Leblebi
Pamukkale|Tekstil
Surlar|Karpuz
Selimiye|Pirinç
Harput|Üzüm
Girlevik|Tulum peyniri
Palandöken|Kayak
Eski Evler|Lületaşı
Zeugma|Baklava
Giresun Kalesi|Fındık
Karaca|Pestil
Cilo|Yaylacılık
Titus|Sabun
Eğirdir|Gül yağı
Konteyner Limanı|Lojistik
Boğaz Köprüsü|Finans
Saat Kulesi|Liman ticareti
Ani|Hayvancılık
Kastamonu Kalesi|Sarımsak
Erciyes|Mobilya
İğneada|Süt
Cacabey|Tarım
Osmangazi Köprüsü|Sanayi
Mevlana|Tahıl
Çini Müzesi|Porselen
Aslantepe|Kayısı
Spil|Üzüm
Maraş Kalesi|Dondurma
Taş Konaklar|Telkâri
Marina|Yat turizmi
Murat Köprüsü|Buğday
Peribacaları|Balon turizmi
Niğde Kalesi|Patates
Boztepe|Fındık
Kaçkar|Çay
Sapanca|Otomotiv
Bandırma|Tütün
Saat Kulesi|Fıstık
İnceburun|Balıkçılık
Divriği|Demir
Rakoczi|Ayçiçeği
Tokat Kalesi|Yaprak
Sümela|Fındık ve balık
Munzur|Arıcılık
Göbeklitepe|Pamuk
Ulubey|Halı
Akdamar|Peynir
Çamlık|Mercimek
Fener|Kömür
Ihlara|Süt
Bayburt Kalesi|Yaylacılık
Karaman Kalesi|Gıda
Çeşnigir Köprüsü|Metal
Hasankeyf|Enerji
Cudi|Hayvancılık
Amasra|Turizm
Çıldır|Kaşar
Aras|Kayısı
Termal|Çiçekçilik
Safranbolu|Çelik
Ravanda|Zeytinyağı
Karatepe|Yer fıstığı
Akçakoca|Fındık`.split('\n').map(x=>x.split('|'));
export const cars=['Şehir sedanı','Anka EV','Makam otomobili','Çekici','Kamyon','Motosiklet','Traktör'];
export const prices=[0,1800,5400,2600,1900,580,850];
export const crops=['Buğday','Pamuk','Portakal','Çay','Fındık','Sığır','Koyun','Tavuk','Arı','Balık'];
export const seasons=['bahar','yaz','sonbahar','kis'];
export const phases=['Arsa alındı','Hafriyat','Temel kazısı','Beton dökümü','Kolonlar','Katlar','Cephe','Cam montajı','Peyzaj','Açılış töreni'];
export const risks={quake:'Deprem',after:'Artçı deprem',sel:'Sel',tipi:'Tipi',yangin:'Orman yangını',slide:'Heyelan',avalanche:'Çığ',dry:'Kuraklık',power:'Kesinti'};
export function country(g,C,w){
 const c=C.s;
 const s=g.meta.ulke??={day:c.day,food:92,water:92,energy:90,age:22,generation:1,hearts:0,home:0,decor:0,
 vehicles:[0],selected:0,fuel:100,battery:100,damage:0,chain:false,fields:[],stock:0,reservoir:88,
 tax:10,budget:450,office:0,campaign:0,support:50,ties:0,wage:20,jobless:12,capital:0,
 space:0,sat:0,crew:0,heli:0,projects:{},sites:{},flags:{},appointments:[],towns:{},active:[],aid:0};
 const clamp=n=>Math.max(0,Math.min(100,n)),province=()=>g.S[11]%81;
 const press=(text,where=-1)=>{C.log('news',text);c.news[0].place=where};
 const poll=()=>Math.round(clamp(c.rep*.42+s.support*.58+s.campaign-s.active.filter(a=>!a.drill).length*4));
 const loc=()=>localities[province()];
 const fuelPrice=()=>Math.ceil(22*c.price+s.tax+s.jobless);
 const risk=(k,drill=false)=>{
  if(!risks[k])return;
  const old=s.active.find(a=>a.k===k);
  if(old){if(!old.drill||drill)return;s.active.splice(s.active.indexOf(old),1)}
  const i=(c.day+s.active.length*3)%10;
  s.active.push({k,i,loss:s.warning?16:35,age:0,drill});
  if(k==='dry'&&!drill)s.reservoir=Math.max(0,s.reservoir-35);
  press((drill?'Tatbikat • ':'Acil durum • ')+risks[k]+' için ekip bekleniyor.',i)
 };
 function daily(){
  s.day=c.day;
  s.food=clamp(s.food-12);s.water=clamp(s.water-16);s.energy=clamp(s.energy-10);
  if(c.day%7===0)s.age++;
  if(s.home===1&&!g.x.spend(24)){s.home=0;press('Kira ödenemedi. Konut sözleşmesi sona erdi.')}
  s.reservoir=clamp(s.reservoir+(w?.localRain?18:4)-s.fields.length);
  s.jobless=Math.min(17,Math.max(2,15-C.count()-Math.floor(c.team.length/2)+(c.day%9===0?6:0)));
  s.support=clamp(s.support+Math.round((10-s.tax)/3)+(s.wage>=30?2:0)-s.active.filter(a=>!a.drill).length*3-(C.strike()?8:0));
  s.budget+=s.tax*(18-s.jobless)+s.ties*8;
  if(s.support<30){press('Meydanda protesto var. Halk vergi indirimi istiyor.');C.rep(-2)}
  if(s.minister==='Maliye')s.budget+=45;
  if(s.minister==='Sağlık')s.support=clamp(s.support+2);
  if(s.minister==='Tarım')s.reservoir=clamp(s.reservoir+8);
  if(s.bank)g.x.add_money(Math.floor(10*c.rate));
  if(s.listed)g.x.add_money(Math.floor(c.rep*2));
  if(c.day%9===0){
   const other=[0,1,2].find(i=>!c.bought.includes(i));
   if(other!=null){s.failed=other;press('Rakip şirket iflas etti. Birleşme ekranında indirimli devir var.')}
   s.crisis=true;press('Ekonomik daralma başladı. Ticaret gelirleri azalıyor.')}
  if(c.day%6===0){s.audit=true;press('Vergi denetimi başladı. Devlet ekranında beyanname bekleniyor.')}
  if(c.day%3===0){
   const tense=C.strike()||c.arrears;
   C.log('messages',tense?'Sendika • Maaşlar ödenmeden işbaşı yok.':'Usta • Çay molasına ne dersin?');
   C.log('feed',tense?'Baretler yerde, maaşları bekliyoruz.':'Çalışan • Ustam şekersiz olsun, patron da gelsin.')
  }
  if(c.day%5===0&&!s.active.length)risk(w?.localSnow?'avalanche':w?.localRain?'slide':s.reservoir<50?'dry':'power');
  for(const a of s.appointments.filter(a=>a.day<=c.day)){C.log('messages',a.title+' bugün.');C.rep(1)}
  s.appointments=s.appointments.filter(a=>a.day>c.day);
  for(const k in s.towns)g.x.add_money(s.towns[k]*(20+Number(k)%9));
 }
 function tick(dt){
  if(s.day!==c.day)daily();
  if(s.office&&s.support<15){s.office=0;s.campaign=0;press('Halk desteği düştü. Erken seçimde yönetim değişti.')}
  for(const [key,site] of Object.entries(s.sites)){
   site.left-=dt;
   if(site.left<=0){delete s.sites[key];press('Açılış töreni • Yeni tesis hizmete girdi.',+key);C.rep(1)}
  }
  for(const f of s.fields)if(f.left>0){
   const weather=(w?.localSnow||s.reservoir<20)&&f.i<5&&!s.greenhouse;
   f.left-=dt*(weather?.28:1)*(s.irrigation?1.35:1)*(s.selected===6?1.2:1)
  }
  for(const a of s.active){
   a.age+=dt;
   if(a.age>=20&&!a.spread){
    a.spread=true;
    if(a.k==='quake')risk('after',a.drill);
    if(a.k==='yangin'&&!s.fire)a.loss+=30
   }
  }
  if(s.flight>0&&(s.flight-=dt)<=0){s.sat++;press('Haberleşme uydusu yörüngeye ulaştı.');C.rep(5)}
 }
 return {s,poll,loc,fuelPrice,province,press,risk,tick,clamp}
}
