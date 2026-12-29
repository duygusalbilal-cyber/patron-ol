// Bir turun süresi şirketin 90 saniyelik günüyle birlikte ilerler.
export const offers=[
 ['Pazar sabahı','Çınar Tezgâhı','Yağmur bastırmadan pazarın siparişlerini yetiştir.',-1,8,150],
 ['Okul kantini','Köşe Büfe','Çocukların beslenme çantaları için çalış.',-1,22,420],
 ['Ekmek sırası','Ova Tarım','Fırınların buğdayı bitmek üzere.',0,4,380],
 ['Yeni mahalle','Kent Yapı','İlk dairelerin anahtarlarını ailelere teslim et.',4,3,8400],
 ['Gece vardiyası','Gece Ekspres','Fabrikanın nakliye sırasını erit.',2,6,4200],
 ['Kesintisiz güç','Mavi Akım','Hastanenin yedek enerji ihtiyacını karşıla.',5,7,41000],
 ['Derbi yayını','Tribün TV','Maç öncesi yayın kuşağını doldur.',6,8,97000],
 ['Açık klinik','Yaşam Grubu','Kırsal mahalleler için muayene günü düzenle.',8,9,590000],
 ['Yerli filo','Atlas Motor','Belediyenin araç filosunu yenile.',10,10,3400000],
 ['Kıtalar arası','Pusula Hava','Yeni hattın ilk uçuşlarını tamamla.',11,12,11600000]
];
export function district(g,C,notify){
 const s=C.s,m=s.district??={won:[],race:null,last:'',rescues:0,spent:0};
 const clock=()=>90*s.day+s.time;
 function finish(win){
  const {i,reward}=m.race,[title,rival]=offers[i];
  m.race=null;
  if(win){
   m.won.push(i);C.rep(5);g.x.add_money(reward);s.sold+=reward;
   C.log('feed','@komşu • '+title+' sözünü tuttun. Teşekkürler!');
  }
  m.last=title+(win?' • Teslimat tamamlandı.':' • '+rival+' işi aldı. Yeniden deneyebilirsin.');
  C.log('news',m.last);notify(m.last);g.save()
 }
 function progress(){
  const r=m.race;if(!r)return;
  if(clock()>=r.end)return finish(false);
  if(offers[r.i][3]<0)r.done=Math.min(r.goal,Math.max(0,g.S[9]-r.base));
  if(r.done>=r.goal)finish(true)
 }
 function action(key,i){
  progress();
  if(key==='join'){
   if(!offers[i]||i>s.chapter||m.race||m.won.includes(i))return 'Bu yarış şu an kapalı.';
   const [title,rival,,sector,goal,base]=offers[i];
   if(sector>=0&&!s.branches[sector].lv)return 'Önce ilgili sektörü aç.';
   const reward=sector<0?base:Math.max(base,Math.round(C.value(sector)*goal*1.35));
   m.race={i,goal,reward,base:g.S[9],done:0,start:clock(),end:clock()+(sector<0?90:90*(1+Math.ceil(goal/C.output(sector))))};
   C.log('messages',rival+' • '+title+' için yarışıyoruz. Bakalım kim önce bitirecek.');
   return 'Yarış başladı.'
  }
  if(key==='deliver'){
   const r=m.race;if(!r||r.i!==i)return 'Aktif sipariş yok.';
   const b=s.branches[offers[i][3]];if(!b?.stock)return 'Stok bekleniyor.';
   if(!C.running())return 'Önce üretim sorununu çöz.';
   const n=Math.min(b.stock,r.goal-r.done);b.stock-=n;r.done+=n;progress();
   return n+' adet teslim edildi.'
  }
  if(key==='care'){
   if(!s.team.length||m.careDay===s.day)return 'Bugün ek mola verilemiyor.';
   const cost=30*s.team.length;if(!g.x.spend(cost))return 'Kasa yetersiz.';
   m.careDay=s.day;m.spent+=cost;
   for(const p of s.team){p.tired=Math.max(0,p.tired-20);p.mood=Math.min(100,p.mood+6)}
   C.log('feed','@vardiya • Bugün sıcak yemek ve ek mola vardı.');return 'Ekip dinlendi.'
  }
 }
 return {m,clock,progress,action}
}
