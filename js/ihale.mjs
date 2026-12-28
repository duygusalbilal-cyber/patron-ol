const jobs = ['⚡ Hızlı mesai', '🏗️ Şube yatırımı', '📦 Ciro maratonu'];
const skills = ['Planlama', 'Pazarlık', 'Ekip liderliği'];
const benefits = ['+10 sn süre', '+%10 ödeme', '+5 enerji ikramiyesi'];
const ranks = ['Çırak','Usta','Başmüteahhit','İhale efsanesi'];
const counters = g => [g.S[9], g.totalLv(), g.S[2]];
export function career(g) {
  return g.meta.ihale ??= {wins:0, streak:0, best:0, points:0, levels:[0,0,0], log:[], paid:0};
}
export function offer(g,i) {
  const c=career(g), tier=Math.min(3,Math.floor(c.wins/4));
  const rate=Math.max(12.5,g.x.rps());
  const target=[6+tier*2,3+tier,Math.ceil(rate*(40+10*tier))][i];
  const pay=Math.floor(rate*[12,24,32][i]*(1+.1*(tier+c.levels[1])+.05*Math.min(5,c.streak)));
  return {i,target,pay,left:[60,120,90][i]+10*c.levels[0],start:counters(g)[i]};
}
export function sign(g,i) {
  const c=career(g);
  if(c.active || ![0,1,2].includes(i)) return;
  c.active=offer(g,i);
  return 'İhale başladı';
}
function finish(c,result) {
  c.log.unshift({i:c.active.i,result});
  c.log.length=Math.min(5,c.log.length);
  delete c.active;
}
export function cancel(g, expired=false) {
  const c=career(g);
  if(!c.active || c.active.ready) return;
  c.streak=0;
  finish(c,expired?'Süre doldu':'İptal');
  return expired?'İhale süresi doldu':'İhale iptal edildi';
}
export function advance(g,dt) {
  const a=g.meta.ihale?.active;
  if(!a || a.ready) return;
  a.left-=dt;
  if(counters(g)[a.i]-a.start>=a.target) {
    a.ready=true;
    return 'İhale tamam! Ödüller menüsünden primini seç.';
  }
  if(a.left<=0) return cancel(g,true);
}
export function claim(g,training) {
  const c=career(g), a=c.active;
  if(!a?.ready) return;
  const amount=training?Math.floor(a.pay/2):a.pay;
  g.x.add_money(amount);
  c.paid+=amount;
  c.wins++;
  c.best=Math.max(c.best,++c.streak);
  c.points+=training?2:1;
  g.S[4]=Math.min(g.x.energy_max(),g.S[4]+5*c.levels[2]);
  finish(c,training?'Eğitim':'Nakit');
  return 'Prim ve uzmanlık puanı alındı';
}
export function train(g,i) {
  const c=career(g);
  if(![0,1,2].includes(i) || c.levels[i]>=5 || c.points<=c.levels[i]) return;
  c.points-=++c.levels[i];
  return skills[i]+' gelişti';
}

const button=(label,action,i=0,disabled=false)=>
  `<button class="btn wide" data-a="${action}" data-i="${i}" ${disabled?'disabled':''}>${label}</button>`;
export function shortcut(g) {
  const a=career(g).active;
  return button('💼 İhale Merkezi · '+(!a?'3 teklif':a.ready?'Primini seç':Math.ceil(a.left)+' sn'),'ihale');
}
export function board(g,tl) {
  const c=career(g), a=c.active;
  const tier=Math.min(3,Math.floor(c.wins/4));
  const goal=(i,v)=>[v+' kez çalış','Toplam '+v+' seviye satın al',tl(v)+' kazan'][i];
  let body;
  if(!a) {
    body='<p>Teklif seç. Süre yalnızca oyun çalışırken ilerler. İptal veya süre aşımı seriyi sıfırlar.</p>'+
      jobs.map((name,i)=>{
        const o=offer(g,i);
        return `<section><b>${name}</b><p>${goal(i,o.target)} · ${o.left} sn</p>
          ${button('Kabul et · '+tl(o.pay),'imza',i)}</section>`;
      }).join('');
  } else if(a.ready) {
    body=`<section><b>${jobs[a.i]} tamamlandı</b><p>Primini seç</p>
      ${button(tl(a.pay)+' ve 1 puan','prim')}
      ${button(tl(Math.floor(a.pay/2))+' ve 2 puan','prim',1,c.levels.every(l=>l===5))}</section>`;
  } else {
    const v=Math.max(0,counters(g)[a.i]-a.start);
    body=`<section><b>${jobs[a.i]} · ${Math.ceil(a.left)} sn</b>
      <p>${goal(a.i,a.target)} · Prim ${tl(a.pay)}</p>
      <progress value="${v}" max="${a.target}"></progress>
      <p>İlerleme · ${a.i===2?tl(v):v} / ${a.i===2?tl(a.target):a.target}</p>
      ${button(a.i===1?'İşletmelere git':'Şehre dön',a.i===1?'ihBiz':'close')}
      ${button('İhaleden çekil','ihCancel')}</section>`;
  }
  return `<div class="card ih"><h3>${ranks[tier]} · ${c.wins} ihale</h3>
    <p>Seri ${c.streak} · Rekor ${c.best} · Seri primi +%${Math.min(5,c.streak)*5}</p>
    ${body}<h3>Uzmanlık · ${c.points} puan</h3>
    <p>Uzmanlıklar şehir devrinde korunur. Süre ve ödeme artışı yeni tekliflerde geçerlidir.</p>
    ${skills.map((name,i)=>{
      const l=c.levels[i];
      return `<section><b>${name} · ${l}/5</b><p>Seviye başına ${benefits[i]}</p>
        ${button(l===5?'Tamamlandı':'Geliştir · '+(l+1)+' puan','egit',i,l===5||c.points<=l)}</section>`;
    }).join('')}
    <h3>Toplam prim · ${tl(c.paid)}</h3>
    ${c.log.map(r=>`<p>${jobs[r.i]} · ${['Nakit','Eğitim','Süre doldu','İptal'].find(v=>v===r.result)||''}</p>`).join('')}
    ${button('Ödüllere dön','ihBack')}</div>`;
}
