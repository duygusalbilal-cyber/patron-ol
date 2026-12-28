import {regions} from './iller.mjs';

export const firms=['Kuzey Lojistik','Güneş Teknoloji','Vadi Gıda'];
export const routes=['Berlin','Dubai','Tokyo'];
export const houses=['Villa','Yat','Özel jet','Spor otomobil'];
export const projects=['Konut','AVM','Gökdelen'];
export const events=[
  ['Durgunluk · Talep ve hisse fiyatları düştü',.65],
  ['İç piyasa dengede',1],
  ['Turizm sezonu · Talep arttı',1.25],
  ['İhracat rekoru · Küresel talep arttı',1.45],
  ['Nakliye krizi · Sevkiyat kapasitesi yarıya indi',.85]
];
const cap=(x,min,max)=>Math.min(max,Math.max(min,x));
export const province=g=>Math.max(0,Math.floor(g.S[11]))%81;
export function state(g){
  return g.meta.holding ??= {
    period:0,clock:0,news:1,feed:[],generation:1,heirs:[0,0],leader:-1,legacy:0,
    rivals:firms.map((_,i)=>({value:900+600*i,price:50+i*30,shares:0,owned:false,stores:1})),
    staff:0,grade:0,morale:80,pay:1,stock:0,shop:0,warehouse:1,auto:false,
    assets:[],branches:[],debt:0,due:0,missed:0,defaults:0,
    plots:[null,null,null],roads:0,net:0,units:0,dividend:0,scale:1
  };
}
export function town(g){
  const s=state(g),r=regions[province(g)];
  const built=s.plots.filter(p=>p?.done);
  const pop=1000+Math.floor(Math.sqrt(r.area)*8)+g.totalLv()*35+
    built.reduce((sum,p)=>sum+[2400,600,1500][p.type],0);
  const traffic=cap(Math.floor(pop/350)+s.staff*2+8*s.branches.length-12*s.roads,0,95);
  const price=Math.round((320+pop*.04)*(1+traffic/200)*s.scale);
  const demand=Math.max(1,Math.floor((pop/450+g.lv(0)+built.filter(p=>p.type===1).length*8)*
    events[s.news][1]*(1-traffic/180)));
  return {pop,traffic,price,demand};
}
const wage=s=>s.staff*(6+2*s.grade)*s.pay*s.scale;
const entry=(s,msg)=>{s.feed.unshift(msg);s.feed.length=Math.min(s.feed.length,6);};
const freight=s=>Math.floor((8*s.warehouse+(s.assets.includes(1)?10:0))*(s.news===4?.5:1));
function dispatch(s){
  const n=Math.min(s.stock,freight(s),40*s.warehouse-s.shop);
  s.stock-=n;s.shop+=n;
  return n;
}
export function price(g,key,i=0){
  const s=state(g),u=s.scale,r=s.rivals[i];
  switch(key){
    case 'share':return r.price;
    case 'acquire':return Math.ceil(r.value*1.4);
    case 'hire':return 100*u;
    case 'promote':return 250*(1+s.grade)*u;
    case 'bonus':return 20*s.staff*u;
    case 'warehouse':return 400*s.warehouse*u;
    case 'branch':return [1500,3200,6000][i]*u;
    case 'luxury':return [900,2400,5000,800][i]*u;
    case 'plot':return Math.round(town(g).price*(1+i*.2));
    case 'build':return [600,1400,2400][i]*u;
    case 'road':return (1+s.roads)*500*u;
    case 'study':return 400*(1+s.heirs[i])*u;
    case 'expand':return 25000*u;
    case 'repay':return s.debt;
    default:return 0;
  }
}
export function act(g,key,i=0,j=0){
  const s=state(g),r=s.rivals[i],u=s.scale;
  if(!Number.isInteger(i)||i<0||i>3||!Number.isInteger(j)||j<0||j>2)return false;
  const pay=()=>!!g.x.spend(price(g,key,i));
  switch(key){
    case 'loan':
      if(s.debt || s.defaults>=3)return false;
      g.S[1]+=1000*u; // Principal is not revenue.
      s.debt=1100*u;s.due=110*u;break;
    case 'repay':
      if(!s.debt||!pay())return false;
      s.debt=s.missed=0;break;
    case 'share':
      if(!r||r.owned||r.shares>=50||!pay())return false;
      r.shares++;break;
    case 'sell':
      if(!r?.shares)return false;
      r.shares--;g.S[1]+=Math.floor(.98*r.price);break;
    case 'acquire':
      if(!r||r.owned||!pay())return false;
      r.owned=true;g.S[1]+=r.price*r.shares;r.shares=0;break;
    case 'hire':
      if(s.staff>=20||!pay())return false;
      s.staff++;break;
    case 'release':
      if(!s.staff)return false;
      s.staff--;break;
    case 'promote':
      if(!s.staff||s.grade>=5||!pay())return false;
      s.grade++;break;
    case 'salary':s.pay=s.pay===1?2:1;break;
    case 'bonus':
      if(!s.staff||s.morale>=100||!pay())return false;
      s.morale=Math.min(100,s.morale+30);break;
    case 'warehouse':
      if(s.warehouse>=8||!pay())return false;
      s.warehouse++;break;
    case 'dispatch':if(!dispatch(s))return false;break;
    case 'auto':s.auto=!s.auto;break;
    case 'branch':
      if(i>2||s.branches.includes(i)||!pay())return false;
      s.branches.push(i);break;
    case 'luxury':
      if(s.assets.includes(i)||!pay())return false;
      s.assets.push(i);break;
    case 'plot':
      if(i>2||s.plots[i]||!pay())return false;
      s.plots[i]={type:-1};break;
    case 'build':
      if(i>2||s.plots[j]?.type!==-1||!pay())return false;
      s.plots[j]={type:i,left:i+2,done:false};break;
    case 'road':
      if(s.roads>=6||!pay())return false;
      s.roads++;break;
    case 'study':
      if(i>1||s.heirs[i]>=3||!pay())return false;
      s.heirs[i]++;break;
    case 'inherit':
      if(i>1||s.heirs[i]<3||s.debt)return false;
      s.generation++;s.legacy=Math.min(10,s.legacy+1);
      s.leader=i;s.heirs=[0,0];break;
    case 'expand':
      if(s.debt||s.scale>=1e12||s.rivals.some(r=>r.shares)||!pay())return false;
      s.scale*=10;
      for(const a of s.rivals){a.price*=10;a.value*=10;}
      break;
    default:return false;
  }
  return true;
}

export function advance(g,dt,random=Math.random){
  const s=g.meta.holding;
  if(!s)return;
  s.clock+=dt;
  if(s.clock<30)return;
  s.clock-=30;s.period++;
  const before=g.S[1],u=s.scale;
  s.news=Math.floor(random()*events.length);
  entry(s,events[s.news][0]);
  for(const p of s.plots)if(p && p.type>=0&&!p.done&&--p.left<=0){
    p.done=true;entry(s,projects[p.type]+' açıldı');
  }
  const city=town(g);
  let passive=0,competition=0;
  s.dividend=0;
  for(const [i,r] of s.rivals.entries()){
    if(r.owned){passive+=r.stores*25*u;continue;}
    const change=(random()-.5)*.16+(events[s.news][1]-1)*.24;
    r.price=cap(Math.round(r.price*(1+change)),10*u,500*u);
    r.value=cap(Math.round(r.value*(1+change*.4)),500*u,50000*u);
    if(s.period%4===0 && r.stores<10 && r.value>r.stores*650*u && city.demand>r.stores){
      r.stores++;entry(s,firms[i]+' yeni şube açtı');
    }
    competition+=r.stores;
    if(s.period%3===0)s.dividend+=Math.floor(r.shares*r.price*.03);
  }
  if(s.staff){
    const paid=g.x.spend(wage(s));
    s.morale=cap(s.morale+(paid?(s.pay===2?8:-3):-30)+(s.assets.includes(0)?4:0),0,100);
    if(s.morale<25)entry(s,'Grev · Prim veya maaş artışı gerekiyor');
    else if(paid){
      const output=s.staff*(3+s.grade+Math.min(10,g.lv(5)))*(s.leader===0?1.3:1);
      s.stock=Math.min(40*s.warehouse,s.stock+Math.floor(output));
    }
  }
  if(s.auto)dispatch(s);
  const exports=s.branches.reduce((n,i)=>n+4+i*3,0);
  const sold=Math.min(s.shop,Math.max(1,city.demand-Math.floor(competition/3))+exports);
  s.shop-=sold;s.units=sold;
  const abroad=Math.min(sold,exports);
  const sales=sold*9+abroad*(5+(s.assets.includes(2)?5:0)+(s.leader===1?4:0));
  for(const p of s.plots)if(p?.done)passive+=[16,35,64][p.type]*u;
  const multiplier=1+s.legacy*.03+(s.assets.includes(3)?.05:0);
  g.x.add_money(Math.floor((sales*u+passive)*multiplier)+s.dividend);
  if(s.debt){
    const installment=Math.min(s.due,s.debt);
    if(g.x.spend(installment)){s.debt-=installment;s.missed=0;}
    else if(++s.missed>=3){
      s.defaults++;s.missed=0;
      s.staff=s.stock=s.shop=0;
      s.assets=[];s.branches=[];
      entry(s,'İflas · Ekip, stok, lüks varlıklar ve dış şubeler kaybedildi. Borç sürüyor.');
    }else entry(s,'Taksit gecikti · Üç gecikmede iflas');
  }
  s.net=Math.round(g.S[1]-before);
  return true;
}

export function transfer(g){
  const prev=g.meta.holding;
  if(!prev)return;
  delete g.meta.holding;
  const next=state(g);
  for(const key of ['generation','heirs','leader','legacy','defaults'])next[key]=prev[key];
}
export const pages=['İl haritası','Üretim','Finans','Dünya','Aile'];
export function panel(g,page,tl,atlas,name){
  const s=state(g),city=town(g),u=s.scale;
  const card=(title,content)=>`<div class="card"><h3>${title}</h3>${content}</div>`;
  const p=t=>`<p>${String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')}</p>`;
  const btn=(text,key,i=0,j=0,disabled=false)=>{
    const cost=price(g,key,i);
    return `<button class="btn" data-a="holdingAct" data-k="${key}" data-i="${i}" data-j="${j}" ${disabled||cost>g.S[1]?'disabled':''}>${text}${cost?' · '+tl(cost):''}</button>`;
  };
  const news=card('Ekonomi haberleri',p(s.feed[0]||'İlk dönem bekleniyor')+
    p('Son holding neti '+tl(s.net)+' · '+s.units+' ürün satıldı')+
    (s.debt?p('Kalan borç '+tl(s.debt)+' · '+s.missed+'/3 gecikme'):''));
  const tabs=pages.map((label,i)=>`<button data-a="holdingPage" data-i="${i}" aria-pressed="${page===i}">${label}</button>`).join('');
  let html='';
  if(page===0){
    html=card(name+' · Yatırım haritası',atlas(province(g))+
      '<button class="btn" data-a="visit" data-i="home">Merkeze dön</button>'+
      p('Beyaz nokta oyun merkezi, numaralar yatırım arsaları. İl sınırları Natural Earth 1:10m verisinden sadeleştirildi. Parseller ve yollar kurgusaldır.')+
      p('Nüfus '+city.pop.toLocaleString('tr-TR')+' · Trafik %'+city.traffic+' · Yerel talep '+city.demand)+
      btn('Yol geliştir '+s.roads+'/6','road',0,0,s.roads>=6));
    s.plots.forEach((plot,j)=>{
      const body=!plot?btn('Arsa al','plot',j):plot.type<0?
        projects.map((label,i)=>btn(label+' · '+(2+i)+' dönem','build',i,j)).join(''):
        p(projects[plot.type]+' · '+(plot.done?'Kira '+tl([16,35,64][plot.type]*u)+'/dönem':plot.left+' dönem kaldı'));
      html+=card((j+1)+'. bölge',body+`<button class="btn" data-a="visit" data-i="${j}">3B incele</button>`);
    });
    html+=p('Konutlar nüfusu, AVM’ler talebi, gökdelenler kirayı artırır. Yol yatırımları trafiği azaltır.');
  }
  if(page===1){
    html=card('Fabrika ve mağaza',p('Depo '+s.stock+'/'+40*s.warehouse+' · Mağaza '+s.shop+'/'+40*s.warehouse)+
      p('Personel üretir. Fabrika seviyen üretimi artırır. Satış her 30 saniyede bir gerçekleşir.')+
      btn('Sevk et · en fazla '+freight(s),'dispatch',0,0,!s.stock)+
      btn('Otomatik sevkiyat '+(s.auto?'✓':'aç'),'auto')+btn('Depoyu büyüt','warehouse',0,0,s.warehouse>=8))+
      card('Personel · '+s.staff+'/20',p('Moral %'+s.morale+' · Ücret '+tl(wage(s))+'/dönem · '+(s.morale<25?'Grev':'Çalışıyor'))+
      p('Moral 25’in altında üretim durur. Çift maaş veya primle morali yükselt.')+
      btn('İşe al','hire',0,0,s.staff>=20)+btn('Bir kişi çıkar','release',0,0,!s.staff)+
      btn('Terfi '+s.grade+'/5','promote',0,0,!s.staff||s.grade>=5)+
      btn(s.pay===1?'Çift maaşa geç':'Normal maaşa dön','salary')+btn('Prim ver','bonus',0,0,!s.staff||s.morale>=100));
  }
  if(page===2){
    html=card('Ticari kredi',p('Toplam faiz %10 · 10 dönem · Üç ardışık gecikmede ekip, stok, lüks varlıklar ve dış şubeler kaybedilir. Borç silinmez.')+
      (s.debt?p('Taksit '+tl(s.due))+btn('Borcu kapat','repay'):s.defaults>=3?p('Kredi limiti kapandı'):btn(tl(1000*u)+' kredi al','loan')))+
      card('Borsa ve rakipler',p('Kurgusal hisseler · Satış kesintisi %2 · Her üç dönemde %3 temettü · Son ödeme '+tl(s.dividend))+
      p('Rakip şubeler müşteri çeker. Şirketi satın alırsan hisselerin nakde döner ve her şubeden kira kazanırsın.'));
    s.rivals.forEach((r,i)=>{
      html+=card(firms[i]+' · '+r.stores+' şube',r.owned?p('Holding bünyesinde · '+tl(r.stores*25*u)+'/dönem'):
        p(r.shares+' hisse · Portföy '+tl(r.shares*r.price))+
        btn('Hisse al','share',i,0,r.shares>=50)+btn('Sat · '+tl(Math.floor(.98*r.price)),'sell',i,0,!r.shares)+
        btn('Şirketi al','acquire',i));
    });
    html+=card('Haber arşivi',s.feed.map(p).join(''));
  }
  if(page===3){
    html=card('İhracat',p('Mağazadaki mallar önce yurt dışına satılır. İhracat birim başına en az '+tl(5*u)+' ek gelir sağlar.')+
      routes.map((t,i)=>s.branches.includes(i)?p(t+' ✓ · '+(4+3*i)+' ürün'):btn(t+' · '+(4+3*i)+' ürün','branch',i)).join(''))+
      card('Lüks yaşam',houses.map((t,i)=>p(t+' · '+['Her dönem +4 moral','Sevkiyat +10 ürün','İhracat geliri +'+tl(5*u)+'/ürün','Satış ve kira +%5'][i])+
        (s.assets.includes(i)?p('✓ Satın alındı'):btn('Satın al','luxury',i))).join(''))+
      card('Holding ölçeği ×'+u,p('Holdingin satış, kira, gider ve yatırım tutarlarını 10 katına çıkarır. Önce borcunu kapat ve hisselerini sat.')+
        btn('Büyüt','expand',0,0,!!s.debt||s.scale>=1e12||s.rivals.some(r=>r.shares)));
  }
  if(page===4){
    html=card(s.generation+'. nesil',p('Yönetici · '+(['Deniz','Ekin'][s.leader]||'Kurucu')+' · Kalıcı satış ve kira bonusu %'+s.legacy*3)+
      p('Çocuğunu üç kez eğit ve borçsuzken yönetimi devret. Her nesil +%3 kazandırır, sınır %30. Yeni nesilde iki yeni aday yetişir.')+
      p('İl değişince aile ve eğitim korunur. Yerel holding, yatırımlar ve hisseler sıfırlanır.'));
    s.heirs.forEach((level,i)=>{
      html+=card(['Deniz · Üretim +%30','Ekin · İhracat +'+tl(4*u)+'/ürün'][i],
        p('Eğitim '+level+'/3')+(level<3?btn('Eğit','study',i):btn('Yönetimi devret','inherit',i,0,!!s.debt)));
    });
  }
  return `<div class="holding"><nav>${tabs}</nav>${news}${html}</div>`;
}
