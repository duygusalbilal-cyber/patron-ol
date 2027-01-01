// Oyun akışı: motor (C++) ↔ şehir (three.js) ↔ arayüz
import {phone} from './telefon.js?v=51';
let sim, IM, RV;
import {cast,setupVoice,speak,stopVoice} from './replik.js?v=54';
import { deniz, icon } from './deniz.js?v=39';
import { loadEngine } from './engine.js?v=35';
import { BIZ, LOTS, LOT_IS, LOT_UNI, LOT_CAMI, NB, ORDER, BASE, RES, MISSIONS, fmt, tl, dur, tierOf } from './data.js?v=31';
import { RAKIP, yaris, olaySec, kodYap, kodOku } from './olay.js?v=31';
import { EZAN, IL, simdi, vakitler, ilDegisti, oku, sustur } from './ezan.js?v=31';
import { play, unlock, setSound } from './sound.js?v=35';
import * as H from './holding.mjs';
import {atlas} from './atlas.mjs';
let holdingPage=0;
import { kur, IL81 } from './turkiye.js?v=53';
import { imar, rakipler } from './imar.js?v=53';

const $ = id => document.getElementById(id), el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const today = (d = 0) => new Date(Date.now() - d * 864e5).toLocaleDateString('en-CA');
let g, x, world = null, tab = null, sel = -1, mode = 1, giftAt = 70, built = [];

const income = () => { let t = 0; for (let i = 0; i < NB; i++) if (g.lv(i)) t += x.biz_rev(i) / x.biz_cycle(i); return t; };
const base = () => { const S = g.S, a = S[7], b = S[13]; S[7] = S[13] = 0; const v = income(); S[7] = a; S[13] = b; return v; }; // olay ve hediye çarpanı olmadan gelir
const reward = r => Math.max(r, x.rps() * 45);
const dailyReward = n => Math.max(200 * n, x.rps() * 120 * n);
const buyN = i => mode === 'max' ? Math.max(1, x.biz_max(i)) : mode === 'hedef' ? x.next_milestone(g.lv(i)) - g.lv(i) : mode;

function toast(t, big) { const e = el(`<div class="toast${big ? ' big' : ''}">${t}</div>`); $('toasts').append(e); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); setTimeout(() => e.remove(), 3000); }
function modal(h, buttons) { $('modalIn').innerHTML = h; for (const [t, f, c = ''] of buttons) { const b = el(`<button class="btn wide ${c}" style="margin-top:9px">${t}</button>`); b.onclick = () => { $('modal').hidden = true; f && f(); }; $('modalIn').append(b); } $('modal').hidden = false; }
function fly(px, py, t) { const e = el(`<div class="fly" style="left:${px}px;top:${py}px">${t}</div>`); $('tags').append(e); setTimeout(() => e.remove(), 1100); }

// ---------- şehir eşitleme ----------
function syncCity(anim = false) {
  if (!world) return;
  LOTS.forEach((l, i) => {
    let kind = l.id, tier;
    if (i < NB) { const v = g.lv(i); if (!v) kind = 'arsa'; tier = v ? tierOf(v) : 0; }
    else if (i === LOT_CAMI) tier = 0; else if (i === LOT_IS) tier = Math.min(4, Math.floor(x.level() / 6)); else { let s = 0; for (let j = 0; j < 6; j++) s += g.res(j); tier = Math.min(4, Math.floor(s / 5)); }
    const k = kind + tier; if (built[i] === k) return; const was = built[i]; built[i] = k; world.setLot(i, kind, tier, anim && !!was);
    if (anim && was && i < NB && kind !== 'arsa') { play('build'); if (tier) toast(`${l.name} büyüdü! Gelir ×2`, true); }
  });
  if (world.setDevelopment(g.totalLv(), anim) && anim) toast('Şehir gelişiyor: yeni gökdelen yükseldi 🏗️', true);
}

// ---------- eylemler ----------
function collect(i) { const v = x.collect(i); if (!v) return; speak('cash'); play('coin'); if (world) { const p = world.lotScreen(i); fly(p.x, p.y, '+' + tl(v)); world.burst(i, 9); } }
function buy(i, n) {
  const first = !g.lv(i), a = g.lv(i), m = x.next_milestone(a); const c0 = x.biz_cost(i, n); if (!x.buy(i, n)) { play('no'); return; } TR.geri(i, c0); if(first||tierOf(a)!==tierOf(g.lv(i)))sim?.walk?.build(i); speak(first?'open':'build');
  play('buy'); if (first) toast(`${BIZ[i].name} açıldı!`, true); else if (g.lv(i) >= m && tierOf(a) === tierOf(g.lv(i))) { toast(`${BIZ[i].name} ${m}. seviye: gelir ×2`, true); play('star'); }
  world?.burst(i, 5); syncCity(true); draw(true); g.save();
}
function hire(i) { if (!x.hire(i)) return play('no'); speak('hire'); play('star'); toast(`${BIZ[i].man} işe başladı. Gelir artık otomatik.`); draw(true); g.save(); }
function restLeft(){
  return Math.max(0, Math.ceil(((g.meta.breakEnd||0)-Date.now())/1000));
}
function crewMeeting(){
  if(!$('modal').hidden)return;
  const cost=5*x.work_reward();
  speak('no',true);
  const add=n=>{g.S[4]=Math.min(x.energy_max(),g.S[4]+n);g.save();hud()};
  modal(`<div class="e">👷</div><h2>Ekip mola istiyor</h2>
    <p>“Patron, önce bir soluklanalım!”</p>
    <p>Çay molasında 25 saniye çalışamazsın. Süre bitince 40 enerji kazanırsın. Yemek söylersen hemen 60 enerji gelir. İşletmeler iki durumda da açık kalır.</p>`,
    [['Çay molası · Ücretsiz',()=>{g.meta.breakEnd=Date.now()+25000;g.save();hud()}],
    ['Yemek söyle · '+tl(cost),()=>{if(!x.spend(cost)){toast('Yemek için para yetmedi.');return}add(60);play('coin');toast('Afiyet olsun! +60 enerji')},'gold'],
    ['Normal hızda toparlan',null,'dark']]);
}
function work(e) {
  if(restLeft())return;
  const v=x.work(),b=$('work');
  if(!v)return crewMeeting(); speak('work'); play('tap'); const r = b.getBoundingClientRect(); fly(r.left + r.width / 2 + (Math.random() - .5) * 50, r.top - 4, '+' + tl(v)); if (world && Math.random() < .5) world.burst(LOT_IS, 2); }
function mission() { const m = MISSIONS[g.meta.mission]; if (!m) return open('mis'); if (m.now(g) < m.goal) return hint(g.meta.mission); const r = reward(m.r); x.add_money(r); g.meta.mission++; speak('win'); TR.basla(); play('star'); toast(`Görev tamam: +${tl(r)}`, true); g.save(); draw(true); }
function hint(k) { const t = MISSIONS[k].t, i = BIZ.findIndex(b => t.toLocaleLowerCase('tr').startsWith(b.name.split(' ')[0].toLocaleLowerCase('tr').replace(/k$/, ''))); if (i >= 0) pick(i); else open(/araştırma/.test(t) ? 'res' : /rakib/.test(t) ? 'mis' : /şehre/.test(t) ? 'city' : 'biz'); }
function daily() { if (g.meta.day === today()) return; g.meta.streak = g.meta.day === today(1) ? g.meta.streak % 7 + 1 : 1; g.meta.day = today(); const r = dailyReward(g.meta.streak); x.add_money(r); play('star'); toast(`${g.meta.streak}. gün ödülü: +${tl(r)}`, true); g.save(); draw(true); }
function gift() { if (!world) return; world.stopBalloon(); giftAt = 130 + Math.random() * 90; play('star'); const c = Math.max(100, x.rps() * 60, x.work_reward() * 6); modal(`<div class="e">🎈</div><h2>Balondan hediye çıktı</h2><p>Birini seç.</p>`, [[`+${tl(c)} nakit`, () => { x.add_money(c); play('coin'); draw(true); }], ['60 saniye boyunca gelir ×3', () => { x.boost(3, 60); play('star'); draw(true); }, 'gold']]); }

// ---------- olaylar ----------
let evAt = 150, evNow = null, evLeft = 0, evEnd = null, evWas = false;
const evApi = {
  biz: BIZ, tl, inc: base, part: k => { let t = 0; const a = g.S[7], b = g.S[13]; g.S[7] = g.S[13] = 0; for (let i = 0; i < NB; i++) if (k >> i & 1 && g.lv(i)) t += x.biz_rev(i) / x.biz_cycle(i); g.S[7] = a; g.S[13] = b; return t; }, own: i => g.lv(i) > 0,
  give: (v, t) => { x.add_money(v); play('coin'); toast(`${t}: +${tl(v)}`, true); },
  lose: (v, t) => { x.spend(Math.min(v, g.S[1])); play('no'); toast(`${t}: −${tl(v)}`); },
  pay: v => { if (x.spend(v)) { play('buy'); return true; } play('no'); toast('Kasada yeterli para yok'); return false; },
  storm: s => { if (world) world.storm = s; },
  ev: (m, s, k, ad, cb) => { x.event(m, s, k); g.meta.ev = ad; evEnd = cb || null; evWas = true; toast(`${ad}: gelir ×${m.toLocaleString('tr-TR')}, ${s} sn`, m > 1); },
};
function evShow(q) { evNow = q; evLeft = 40; $('olay').innerHTML = `<i>${q.e}</i><span>${q.t}</span><strong>Karar ver</strong><u></u>`; $('olay').hidden = false; play('star'); }
function evOpen() { const q = evNow; if (!q) return; evNow = null; $('olay').hidden = true; modal(`<div class="e">${q.e}</div><h2>${q.t}</h2><p>${q.p}</p>`, q.o.map(([t, f, c]) => [t, () => { f && f(); draw(true); g.save(); }, c])); }
function evTick(dt) {
  if (evWas && !(g.S[13] > 0)) { evWas = false; const f = evEnd; evEnd = null; f && f(); }
  if ($('phone').open||sim?.air?.scene?.active||sim?.walk?.active||$('fleet').open||!$('modal').hidden) return;
  if (evNow) { evLeft -= dt; $('olay').querySelector('u').style.transform = `scaleX(${Math.max(0, evLeft / 40)})`; if (evLeft <= 0) { const q = evNow; evNow = null; $('olay').hidden = true; if (q.d !== undefined) q.o[q.d][1](); } return; }
  if (g.S[13] > 0 || g.totalLv() < 8 || world?.cine || !$('modal').hidden) return;
  evAt -= dt; if (evAt <= 0) { evAt = 110 + Math.random() * 90; evShow(TR.olay() || olaySec(evApi)); }
}
const TR = kur({ g: () => g, x: () => x, w: () => world, base, toast, play, draw: f => draw(f), open: t => open(t), ev: evApi });
// ---------- rakip patron ----------
const rk = () => g.meta.rk || (g.meta.rk = { n: 0, on: false }), rkWho = () => RAKIP[rk().n % RAKIP.length];
function rkStart() { g.meta.rk = yaris(g, x, base); play('build'); toast(`${rkWho()[0]} ile yarış başladı!`, true); open(null); g.save(); }
function rkTick(dt) {
  const r = g.meta.rk; if (!r?.on) return; r.t += dt; const won = g.S[3] - r.from >= r.goal; if (!won && r.t < r.dur) return;
  const [ad, e] = rkWho(), v = Math.max(500, base() * 150); r.on = false;
  if (won) { r.n++; x.reputation(); x.add_money(v); play('star'); modal(`<div class="e">${e}</div><h2>${ad} geride kaldı</h2><p>İtibarın arttı: bütün gelirlerin kalıcı olarak %3 yükseldi.</p><div class="big">+${tl(v)}</div>`, [['Harika', null]]); }
  else { play('no'); toast(`${ad} bu turu aldı. Güçlenip tekrar dene.`, true); }
  g.save(); draw(true);
}
function rkCard() {
  if (g.totalLv() < 15) return '<div class="card"><h3>Rakip patron</h3><p style="margin-bottom:0">Toplam 15 seviyeye ulaşınca şehrin diğer patronları seninle yarışmak isteyecek.</p></div>';
  const r = rk(), [ad, e] = rkWho(), it = g.S[15] ? ` İtibarın: +%${g.S[15] * 3} gelir.` : '';
  if (!r.on) return `<div class="card"><h3>${e} ${ad} meydan okuyor</h3><p>8 dakikada ondan çok kazan. Kazanırsan nakit ödül ve kalıcı +%3 gelir senin. Kaybedersen cebinden bir şey gitmez.${it}</p><button class="btn wide" data-a="rival">Yarışı başlat</button></div>`;
  const sn = Math.max(0, r.dur - r.t);
  return `<div class="card"><h3>${e} ${ad} ile yarış</h3><div class="yr"><small>Sen</small><em><u style="width:${Math.min(1, (g.S[3] - r.from) / r.goal) * 100}%"></u></em></div><div class="yr k"><small>${ad.split(' ')[0]}</small><em><u style="width:${r.t / r.dur * 100}%"></u></em></div><p style="margin:8px 0 0">Hedef ${tl(r.goal)}, kalan süre ${Math.floor(sn / 60)}:${String(Math.floor(sn % 60)).padStart(2, '0')}.${it}</p></div>`;
}

// ---------- cami ve ezan ----------
let ezI = -1, ezT = 0, ezAd = '', ezBan = -1, ezSon = -1;
const il = () => g.meta.il || 'İstanbul', saat = d => `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`;
function ezanOku(i) {
  const e = EZAN[i]; ezI = i; $('vakit').hidden = true; ezBan = -1; setSound(false); stopVoice(); open(null); document.body.classList.add('ezanda'); if (world) { if (world.cine) ACT.cine(); world.vakit = e.gok; world.focus(LOT_CAMI, true); world.cam.tdist = 50; }
  $('ezanT').innerHTML = `<b>${e.ad} ezanı</b><small>${e.makam} makamı, İsmail Coşar</small>`; $('ezan').hidden = false;
  oku(i, $('ezanP'), { bitti: ezanKapat, hata: kod => { if (ezI === i) $('ezanP').innerHTML = `<p>Kayıt burada açılamadı. İnternetini kontrol et ya da <a href="https://www.youtube.com/watch?v=${e.id}" target="_blank" rel="noopener">YouTube'da dinle</a>.${kod ? `<br><small>Hata ${kod}</small>` : ''}</p>`; } });
}
function ezanKapat() { if (ezI < 0) return; ezI = -1; sustur(); $('ezanP').replaceChildren(); $('ezan').hidden = true; document.body.classList.remove('ezanda'); setSound(g.meta.sound); if (world) world.vakit = null; draw(true); }
function ezanTick(dt) {
  if ((ezT += dt) < 1) return; ezT = 0; if (g.meta.ezan === false) { $('vakit').hidden = true; ezBan = -1; return; }
  const v = vakitler(il()), n = simdi().dk; if (!v) return;
  if (ezBan >= 0 && (n < v[ezBan] || n > v[ezBan] + 5)) { ezBan = -1; $('vakit').hidden = true; }
  const i = v.findIndex(t => n >= t && n <= t + 5); if (i < 0) ezSon = -1; else if (ezSon !== i && ezI < 0) { ezSon = i; ezBan = i; $('vakit').innerHTML = `<i>🕌</i><span>${EZAN[i].ad} vakti girdi, ${il()}</span><strong>Ezanı dinle</strong>`; $('vakit').hidden = false; }
}

// ---------- paneller ----------
function open(t) { tab = t; if (t !== 'one') sel = -1; $('sheet').classList.toggle('open', !!t); $('sheet').scrollTop = 0; for (const b of document.querySelectorAll('#bar [data-tab]')) b.classList.toggle('on', b.dataset.tab === t); draw(true); }
function pick(i) { if (i === LOT_CAMI) { world?.focus(i); return open('cami'); } if (i === LOT_UNI) { world?.focus(i); return open('res'); } if (i === LOT_IS) { world?.focus(i, false); open(null); return work(); } if (g.pend(i) > 0) collect(i); sel = i; world?.focus(i); open('one'); }
const X = '<button class="x" data-a="close" aria-label="Kapat">✕</button>';
const modes = () => `<div class="mode">${[1, 10, 'hedef', 'max'].map(m => `<button data-a="mode" data-m="${m}" class="${m == mode ? 'on' : ''}">${m === 'hedef' ? 'Hedef' : m === 'max' ? 'Maks' : '×' + m}</button>`).join('')}</div>`;
import { sirala } from './yatirim.mjs';
function hedefKarti() {
  const i = g.meta.takip;
  if (!ORDER.includes(i) || !g.lv(i)) return '';
  const m = x.next_milestone(g.lv(i)), n = m - g.lv(i);
  const cost = x.biz_cost(i,n), gap = Math.max(0,cost-g.S[1]);
  const eta = x.rps() ? 'Mevcut otomatik gelirle yaklaşık '+dur(Math.ceil(gap/x.rps())) : 'Elle tahsilat gerekiyor';
  return `<div class="card"><h3>📌 ${BIZ[i].name} · Hedef ${m}</h3>
    <progress style="width:100%;accent-color:#16ab88" max="${cost}" value="${Math.min(cost,g.S[1])}"></progress>
    <p>${gap ? tl(gap)+' eksik · '+eta : 'Bütçe hazır · Gelir çarpanı ikiye katlanacak'}</p>
    <button class="btn wide" data-a="buy" data-i="${i}" data-n="${n}" ${gap?'disabled':''}>+${n} seviye · ${tl(cost)}</button>
    <button class="btn wide dark" data-a="takip" data-i="${i}">Takibi bırak</button></div>`;
}
function yatirim() {
  const top = sirala(g, ORDER, buyN).slice(0, 3);
  if (!top.length) return '';
  return `<div class="card"><h3>En hızlı geri dönüş</h3>
    <small>Mevcut çarpanlar ve kesintisiz tahsilat varsayımıyla, bütçendeki yükseltmeler</small>
    ${top.map(({i,n,cost,gain,time}) => `<div class="row">
      <b>${BIZ[i].icon}</b><div>${BIZ[i].name} · +${n}
      <small>+${tl(gain)}/sn · ${dur(Math.ceil(time))} · ${g.man(i)?'otomatik':'elle'}</small></div>
      <button class="btn" data-a="buy" data-i="${i}" data-n="${n}">${tl(cost)}</button>
    </div>`).join('')}</div>`;
}
import * as ih from './ihale.mjs';
function ihUpdate(msg) {
  if (!msg) return;
  g.save();
  toast(msg, true);
  draw(true);
}
function regionName(){
  const n=H.province(g);
  return String(n+1).padStart(2,'0')+' '+IL81[n];
}
function mapUpdate(){
  $('province').textContent=regionName()+' ›';
  if(!world){
    let fallback=$('fallbackAtlas');
    if(!fallback){
      fallback=document.createElement('div');
      fallback.id='fallbackAtlas';
      $('view').after(fallback);
    }
    if(fallback.dataset.il!==regionName()){
      fallback.dataset.il=regionName();
      fallback.innerHTML=atlas(H.province(g));
    }
  }
  world?.province(H.province(g));
  world?.parcels(H.state(g).plots);
  if(world)world.congestion=H.town(g).traffic;
}
const V = {
  holding: () => `<div class="hd"><h2>${regionName()}</h2>${X}</div>
    <small>Holding · Dönem ${H.state(g).period+1} · ${Math.ceil(30-H.state(g).clock)} sn</small>`+
    H.panel(g,holdingPage,tl,atlas,regionName()),
  ihale: () => `<div class="hd"><h2>💼 İhale Merkezi</h2>${X}</div>` + ih.board(g,tl),
  biz() {
    let next = 0; return `<div class="hd"><h2>İşletmeler</h2>${modes()}${X}</div><button class="btn wide" data-a="holdingPage" data-i="1">Holding · Üretim ve finans</button>` + hedefKarti() + yatirim() + ORDER.map(i => {
      const b = BIZ[i];
      const v = g.lv(i), n = v ? buyN(i) : 1, c = x.biz_cost(i, n), m = x.next_milestone(v), p = v < 10 ? 0 : v < 25 ? 10 : v < 50 ? 25 : v < 100 ? 50 : m - 50; if (!v && next++ > 1) return '';
      return `<div class="row"><button class="ic" data-a="go" data-i="${i}" aria-label="${b.name} göster">${b.icon}${v ? `<span>${v}</span>` : ''}</button><div><b>${b.name}</b><small>${v ? `${tl(x.biz_rev(i) / x.biz_cycle(i))}/sn${g.man(i) ? '' : ', elle topla'}` : b.desc}</small>${v ? `<div class="ms"><u style="width:${(v - p) / (m - p) * 100}%"></u></div>` : ''}</div><div class="act"><button class="btn" data-a="buy" data-i="${i}" data-n="${n}" ${c > g.S[1] ? 'disabled' : ''}>${tl(c)}<small>${v ? '+' + n + ' seviye' : 'Satın al'}</small></button></div></div>`;
    }).join('');
  },
  one() {
    const i = sel, b = BIZ[i], v = g.lv(i);
    if (!v) { const c = x.biz_cost(i, 1); return `<div class="hd"><h2>${b.icon} ${b.name}</h2>${X}</div><div class="card"><p>${b.desc} Açınca her ${dur(x.biz_cycle(i))} için ${tl(x.biz_rev(i) || BASE[i] * x.global_mult())} kazandırır.</p><button class="btn wide" data-a="buy" data-i="${i}" data-n="1" ${c > g.S[1] ? 'disabled' : ''}>Satın al: ${tl(c)}</button></div>`; }
    const n = buyN(i), c = x.biz_cost(i, n), mc = x.manager_cost(i), m = x.next_milestone(v);
    return `<div class="hd"><h2>${b.icon} ${b.name}</h2>${modes()}${X}</div><div class="card"><div class="stats" style="margin-top:0"><div><small>Seviye</small><b>${v}</b></div><div><small>Kazanç</small><b>${tl(x.biz_rev(i))}</b></div><div><small>Süre</small><b>${x.biz_cycle(i).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} sn</b></div></div>
      <button class="btn wide dark" data-a="takip" data-i="${i}">${g.meta.takip===i?'Takibi bırak':'📌 Gelir eşiklerini takip et'}</button>
      <div class="tiers">${[10, 25, 50, 100].map(k => `<span class="${v >= k ? 'on' : ''}">${v >= k ? '★' : ''} ${k}</span>`).join('')}</div><p>${m}. seviyede gelir ikiye katlanır${m <= 100 ? ' ve bina büyür' : ''}.</p>
      <div class="two"><button class="btn" data-a="buy" data-i="${i}" data-n="${n}" ${c > g.S[1] ? 'disabled' : ''}>${tl(c)}<small>+${n} seviye</small></button>${g.man(i) ? `<button class="btn gold" disabled>${b.man}<small>Çalışıyor</small></button>` : `<button class="btn gold" data-a="hire" data-i="${i}" ${mc > g.S[1] ? 'disabled' : ''}>${tl(mc)}<small>Müdür al, otomatik topla</small></button>`}</div></div>${TR.mudur(i)}`;
  },
  res() { return `<div class="hd"><h2>🎓 Araştırma</h2>${X}</div>` + RES.map((r, j) => { const c = x.r_cost(j); return `<div class="row"><div class="ic">${r.icon}<span>${g.res(j)}/${x.r_max(j)}</span></div><div><b>${r.name}</b><small>${r.desc}</small></div><button class="btn" data-a="res" data-i="${j}" ${c < 0 || c > g.S[1] ? 'disabled' : ''}>${c < 0 ? 'Tamam' : tl(c)}<small>${c < 0 ? 'en üst seviye' : 'Geliştir'}</small></button></div>`; }).join(''); },
  mis() {
    const got = g.meta.day === today(), n = got ? g.meta.streak : g.meta.day === today(1) ? g.meta.streak % 7 + 1 : 1, k = g.meta.mission;
    return `<div class="hd"><h2>🎁 Ödüller</h2>${X}</div>${ih.shortcut(g)}<div class="card"><h3>Günlük ödül</h3><p>Her gün gel, ödül büyüsün.</p><div class="days">${[1, 2, 3, 4, 5, 6, 7].map(d => `<span class="${d < n || (got && d === n) ? 'ok' : d === n ? 'now' : ''}">${d < n || (got && d === n) ? '✓' : d + '. gün'}</span>`).join('')}</div><button class="btn wide gold" data-a="daily" ${got ? 'disabled' : ''}>${got ? 'Yarın yine gel' : 'Al: ' + tl(dailyReward(n))}</button></div>` + rkCard()
      + MISSIONS.slice(k, k + 4).map((m, q) => `<div class="row"><div class="ic">${q ? '🔒' : '🎯'}</div><div><b>${m.t}</b><small>${fmt(Math.min(m.now(g), m.goal))} / ${fmt(m.goal)}</small><div class="ms"><u style="width:${Math.min(1, m.now(g) / m.goal) * 100}%"></u></div></div><button class="btn" data-a="mission" ${q || m.now(g) < m.goal ? 'disabled' : ''}>${tl(reward(m.r))}<small>Ödülü al</small></button></div>`).join('') + TR.rozetler();
  },
  cami() {
    const v = vakitler(il()), n = simdi().dk, s = v ? v.findIndex(t => t > n) : -1, k = v ? (s < 0 ? 0 : s) : -1, kal = k < 0 ? 0 : (v[k] - n + 1440) % 1440;
    return `<div class="hd"><h2>🕌 Cami</h2>${X}</div><div class="card"><div class="opt" style="padding-top:0"><span>Şehir</span><select id="il" aria-label="Ezan vakti şehri">${IL.map(q => `<option${q === il() ? ' selected' : ''}>${q}</option>`).join('')}</select></div><div class="opt"><span>Vakit girince haber ver</span><div class="mode">${[['true', 'Açık'], ['false', 'Kapalı']].map(([m, t]) => `<button data-a="ezanAc" data-m="${m}" class="${String(g.meta.ezan !== false) === m ? 'on' : ''}">${t}</button>`).join('')}</div></div><p style="margin:8px 0 0">${v ? `${EZAN[k].ad} ezanına ${kal >= 60 ? Math.floor(kal / 60) + ' sa ' : ''}${kal % 60} dk var.` : 'Vakitler alınıyor. İnternet yoksa saatler görünmez.'}</p></div>`
      + EZAN.map((e, i) => `<div class="row${i === k ? ' sira' : ''}"><div class="ic">${e.i}</div><div><b>${e.ad}${v ? ' ' + saat(v[i]) : ''}</b><small>${e.makam} makamı</small></div><button class="btn" data-a="ezan" data-i="${i}">Dinle</button></div>`).join('') + '<p class="not">Okuyan: İsmail Coşar. Kayıtlar YouTube\'da Genç Öncüler kanalından çalınır.</p>';
  },
  city() {
    const s = x.star_gain(), seg = (a, k, o) => `<div class="mode">${o.map(([v, t]) => `<button data-a="${a}" data-m="${v}" class="${String(k) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    return `<div class="hd"><h2>🌍 Şehrim</h2>${X}</div>
      <button class="btn wide" data-a="holdingPage" data-i="0">🗺️ ${regionName()} · Harita ve Holding</button>
      <div class="card"><div class="opt" style="flex-wrap:wrap"><span>Konuşmalar</span>${seg('speech',g.meta.speech||'on',[['on','Sesli'],['text','Altyazı'],['off','Kapalı']])}</div></div>${cast()}<div class="card"><div class="stats" style="margin-top:0"><div><small>Toplam seviye</small><b>${g.totalLv()}</b></div><div><small>Bu şehirde</small><b>${tl(g.S[2])}</b></div><div><small>Yıldız</small><b>⭐ ${fmt(g.S[6])}</b></div></div>
      <h3>Yeni şehre yatırım yap</h3><p>${s ? `Şehri devret, ${fmt(s)} yıldız kazan. İşletmeler, müdürler ve araştırmalar sıfırlanır; her yıldız geliri kalıcı olarak %5 artırır.` : `Bu şehirde ${tl(1e11)} kazanınca açılır. Her yıldız geliri kalıcı olarak %5 artırır.`}</p><button class="btn wide gold" data-a="prestige" ${s ? '' : 'disabled'}>${s ? `Devret: +${fmt(s)} ⭐` : 'Henüz hazır değil'}</button></div>
      <div class="card"><h3>🏗️ Yeni mahalle kur</h3><p>Yolunu çiz, konut, ticaret ve sanayi bölgelerini yerleştir. Nüfus arttıkça vergi gelirin büyür.</p><button class="btn wide gold" data-a="imar">Mahalleyi aç</button></div>
      ${TR.sehir()}<div class="card"><h3>🕌 Cami ve ezan</h3><p>Beş vakit ezanı kendi makamında dinle, şehrinin vakitlerini gör.</p><button class="btn wide" data-a="cami">Camiye git</button></div>
      <div class="card"><h3>Şehir teması</h3><div class="tema">${[['oto', '🔄', 'Mevsimler'], ['yaz', '🌳', 'Yaz'], ['bahar', '🌸', 'Bahar'], ['sonbahar', '🍁', 'Sonbahar'], ['kis', '❄️', 'Kış'], ['neon', '🌃', 'Neon']].map(([k, e, t]) => `<button data-a="tema" data-m="${k}" class="${(g.meta.tema || 'oto') === k ? 'on' : ''}"><i>${e}</i>${t}</button>`).join('')}</div></div>
      <div class="card"><h3>Kaydını yedekle</h3><p>Oyun yalnızca bu cihazda saklanır. Telefon değiştirmeden ya da tarayıcıyı temizlemeden önce yedek al.</p><div class="two"><button class="btn" data-a="yedek">Yedek al</button><button class="btn dark" data-a="yukle">Yedeği yükle</button></div></div>
      <div class="card"><div class="opt"><span>Gökyüzü</span>${seg('sky', g.meta.sky, [['auto', 'Otomatik'], ['gunduz', 'Gündüz'], ['gece', 'Gece']])}</div><div class="opt" style="flex-wrap:wrap"><span>Görüntü</span>${seg('gfx', g.meta.gfx || 'auto', [['uhigh', 'Ultra High'], ['ultra', 'Ultra HD'], ['auto', 'Otomatik'], ['dusuk', 'Hafif']])}</div><div class="opt"><span>Ses</span>${seg('sound', g.meta.sound, [['true', 'Açık'], ['false', 'Kapalı']])}</div><div class="opt"><span>Kamera</span><button class="btn dark" data-a="over">Şehri göster</button></div><div class="opt"><span>Oyunu baştan başlat</span><button class="btn dark" data-a="wipe">Sıfırla</button></div></div>`;
  },
};
let lastHTML = '';
function draw(force) {
  if (!tab || (!force && document.activeElement?.id === 'il')) return; const h = V[tab](); if (!force && h === lastHTML) return; lastHTML = h; $('sheetIn').innerHTML = h;
}
// Panel yenilenirken dokunuş kaybolmasın diye basılıyken çizim durur
let held = false; addEventListener('pointerdown', () => { held = true; unlock(); }, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => setTimeout(() => { held = false; }, 60), true);

$('centerCity').onclick=()=>{open(null);world?.overview();};
$('province').onclick=()=>{holdingPage=0;open('holding');};
const ACT = {
  visit:d=>{
    if(!world)return toast('3B görünüm bu cihazda kullanılamıyor');
    open(null);
    if(d.i==='home')world.overview();
    else world.visit(+d.i);
  },
  holdingPage:d=>{holdingPage=+d.i; open('holding');},
  holdingAct:d=>{
    if(!H.act(g,d.k,+d.i,+d.j))return toast('Bu işlem şu anda yapılamıyor');
    g.save();play('tap');mapUpdate();draw(true);
  },
  takip: d => {
    if (g.meta.takip === +d.i) delete g.meta.takip;
    else g.meta.takip = +d.i;
    g.save();
    open('biz');
  },
  ihale: () => open('ihale'),
  ihBiz: () => open('biz'),
  ihBack: () => open('mis'),
  imza: d => ihUpdate(ih.sign(g,+d.i)),
  egit: d => ihUpdate(ih.train(g,+d.i)),
  prim: d => ihUpdate(ih.claim(g,+d.i===1)),
  ihCancel: () => modal('<h2>İhaleden çekil?</h2><p>Başarı serin sıfırlanır.</p>',
    [['Çekil',()=>ihUpdate(ih.cancel(g))],['Devam et',null,'dark']]),
  ...TR.ACT, imar: () => IM?.ac(),
  speech:d=>{stopVoice();g.meta.speech=d.m;g.save();draw(true)},
  listen:d=>{
    if(!g.meta.sound||g.meta.speech==='off')return toast('Önce sesi ve konuşmaları aç.');
    speak(d.m,true);
  },
  close: () => open(null), go: d => pick(+d.i), buy: d => buy(+d.i, +d.n), hire: d => hire(+d.i), mission, daily,
  mode: d => { mode = isNaN(d.m) ? d.m : +d.m; draw(true); },
  res: d => { if (x.research(+d.i)) { play('star'); syncCity(true); g.save(); } else play('no'); draw(true); },
  sky: d => { g.meta.sky = d.m; if (world) world.mode = d.m; g.save(); draw(true); }, sound: d => { g.meta.sound = d.m === 'true'; if(!g.meta.sound)stopVoice(); setSound(g.meta.sound && ezI < 0); g.save(); draw(true); play('tap'); },
  gfx: d => { g.meta.gfx = d.m; world?.setQuality(d.m); g.save(); draw(true); },
  cine: () => { if (!world) return; const on = !world.cine; world.cinema(on); document.body.classList.toggle('cine', on); if (on) { open(null); toast('Çıkmak için ekrana dokun'); } },
  cami: () => pick(LOT_CAMI), ezan: d => ezanOku(+d.i), ezanAc: d => { g.meta.ezan = d.m === 'true'; g.save(); draw(true); }, rival: rkStart, tema: d => { g.meta.tema = d.m; world?.setTheme(d.m); TR.mevsim(); play('tap'); g.save(); draw(true); },
  yedek: () => {
    g.save(); const k = kodYap(g);
    modal(`<div class="e">💾</div><h2>Yedek hazır</h2><p>Kodu notlarına yapıştır ya da dosya olarak sakla.</p><textarea id="kod" readonly rows="4">${k}</textarea>`, [
      ['Kodu kopyala', async () => { try { await navigator.clipboard.writeText(k); toast('Yedek kodu kopyalandı', true); } catch { $('modal').hidden = false; $('kod').select(); toast('Kodu elle seçip kopyala'); } }],
      ['Dosya olarak indir', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([k], { type: 'text/plain' })); a.download = `patron-ol-yedek-${today()}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); }, 'gold'], ['Kapat', null, 'dark']]);
  },
  yukle: () => {
    modal('<div class="e">📂</div><h2>Yedeği yükle</h2><p>Kodu yapıştır ya da dosyayı seç. Şu anki oyunun yerine yedek gelir.</p><textarea id="kod" rows="4" placeholder="PATRON1…"></textarea><input id="kodF" type="file" accept=".txt,text/plain">', [
      ['Yükle', () => { try { const d = kodOku($('kod').value); if (!g.valid(d)) throw Error('Bu yedek bu oyuna ait değil.'); g.restore(d); } catch (e) { $('modal').hidden = false; toast(e.message); play('no'); } }], ['Vazgeç', null, 'dark']]);
    $('kodF').onchange = async e => { const f = e.target.files[0]; if (f) $('kod').value = (await f.text()).trim(); };
  },
  over: () => { world?.overview(); open(null); },
  prestige: () => (sim.C.s.loan||sim.C.s.arrears)?toast('Önce Telefon → Banka üzerinden borcu kapat.'):g.meta.holding?.debt ? toast('Önce Holding → Finans bölümünden krediyi kapat.') : modal(`<div class="e">🌍</div><h2>Şehri devrediyorsun</h2><p>Yerel holding, holding hisseleri ve yerel mülkler sıfırlanır. Telefon üzerinden kurulan grup, personel ve borçları korunur. Aile ve eğitim korunur. Bitmemiş ihale iptal edilir. Uzmanlıkların korunur. İşletmeler, müdürler ve araştırmalar sıfırlanır. ${fmt(x.star_gain())} yıldız kalıcı olarak senin olur.</p>`, [['Devret', () => { if (!g.meta.holding?.debt && x.prestige()) { H.transfer(g); mapUpdate(); ih.cancel(g); delete g.meta.takip; delete g.meta.breakEnd; if (g.meta.rk) g.meta.rk.on = false; play('star'); for (const t of world?.towers || []) t.g.visible = false; syncCity(true); g.save(); open(null); world?.overview(); holdingPage=0; open('holding'); toast(`${TR.yeniIl()} seni bekliyor, patron!`, true); } }, 'gold'], ['Vazgeç', null, 'dark']]),
  wipe: () => modal('<div class="e">⚠️</div><h2>Bütün ilerleme silinsin mi?</h2><p>Para, işletmeler ve yıldızlar geri gelmez.</p>', [['Vazgeç', null], ['Sil ve baştan başla', () => { g.wipe(); g.save(); location.reload(); }, 'dark']]),
};
$('sheet').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a](b.dataset); });
$('bar').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { play('tap'); open(tab === b.dataset.tab ? null : b.dataset.tab); } });
$('work').addEventListener('click', work); $('mission').onclick = mission; $('lvl').onclick = () => open('city'); $('cine').onclick = () => ACT.cine(); $('olay').onclick = evOpen; $('vakit').onclick = () => ezBan >= 0 && ezanOku(ezBan); $('ezanX').onclick = ezanKapat;
$('sheet').addEventListener('change', e => { if (e.target.id !== 'il') return; g.meta.il = e.target.value; ilDegisti(); e.target.blur(); g.save(); draw(true); });
 $('rakip').onclick = () => open('mis');

// ---------- etiketler ----------
const tags = LOTS.map((l, i) => { const e = el('<div class="tag"><div><button class="coin" hidden>₺</button><span class="up" hidden>↑</span><span class="chip"><span></span><u></u></span></div></div>'); const q = { e, coin: e.querySelector('.coin'), up: e.querySelector('.up'), t: e.querySelector('.chip span'), u: e.querySelector('u'), last: '' }; q.coin.setAttribute('aria-label', l.name + ' gelirini topla'); q.coin.onclick = () => collect(i); $('tags').append(e); return q; });
const giftTag = el('<div class="tag" hidden><div><button class="gift">🎁 Dokun</button></div></div>'); $('tags').append(giftTag); giftTag.querySelector('button').onclick = gift;
function drawTags(slow) {
  const far = world.cam.dist > 118;
  const occupied=[];
  const priority=i=>i>=NB?1:g.pend(i)>0?4:g.lv(i)?3:x.biz_cost(i,1)<=g.S[1]?2:0;
  const order=LOTS.map((_,i)=>i).sort((i,j)=>priority(j)-priority(i));
  $('centerCity').hidden=!(world.anchor || Math.hypot(world.cam.tx,world.cam.tz)>10 || Math.abs(world.cam.ttilt)>.1 || world.cam.tdist<65 || world.cam.tdist>165 || Math.abs(Math.sin((world.cam.taz-Math.PI/4)/2))>.2);
  order.forEach(i => {
    const l=LOTS[i],q=tags[i],p=world.lotScreen(i);
    const hide=world.siteView || p.clipped || p.x<12 || p.x>world.w-12 || p.y<70 || p.y>world.h-85;
    q.e.style.visibility=hide?'hidden':'';
    if(hide)return;
    q.e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
    if (i < NB) { q.u.style.transform = `scaleX(${g.lv(i) ? Math.min(1, x.biz_cycle(i) < .6 && g.man(i) ? 1 : g.prog(i)) : 0})`; q.coin.hidden = !(g.pend(i) > 0); }
    if (slow || !q.last) {
    const v = i < NB ? g.lv(i) : 1, c = i < NB ? x.biz_cost(i, 1) : 0, can = i < NB && c <= g.S[1];
    q.e.classList.toggle('sale', !v); q.e.classList.toggle('can', !v && can); q.up.hidden = !(v && can && i < NB) || far;
    const t = i === LOT_CAMI ? '🕌 Cami' : i === LOT_UNI ? '🎓 Araştırma' : i === LOT_IS ? '💼 Çalış' : v ? (far ? `${v}` : `${l.name} ${v}`) : (far && !can ? '🔒' : `${l.icon} ${tl(c)}`); if (t !== q.last) q.t.textContent = q.last = t;
    }
    const half=(far && priority(i)===0 ? 25 : Math.max(30,q.last.length*4.7+15));
    const top=p.y-(priority(i)===4?94:44);
    if(p.x<half || p.x+half>world.w || occupied.some(r=>p.x+half>r.left && p.x-half<r.right && top<r.bottom && p.y>r.top)){
      q.e.style.visibility='hidden';
    }else occupied.push({left:p.x-half,right:p.x+half,top,bottom:p.y});
  });
  const b = world.balloon; giftTag.hidden = world.siteView || !b?.visible; if (b?.visible) { const p = world.project(b.position.x, b.position.y + 9, b.position.z); giftTag.style.transform = `translate(${Math.max(60, Math.min(world.w - 60, p.x))}px,${Math.max(185, Math.min(world.h - 150, p.y))}px)`; }
}
let fleetTick;
function totalPending(){
  let sum=0;
  for(let i=0;i<NB;i++)sum+=g.pend(i);
  return sum;
}
function allIncome(){
  let sum=0;
  for(let i=0;i<NB;i++)if(g.pend(i)>0){sum+=x.collect(i);world?.burst(i,4)}
  if(sum){speak('cash');play('coin');toast('Tahsil edildi · +'+tl(sum));g.save();hud();draw(true)}
}
function hud() {
  const rest=restLeft();
  if(g.meta.breakEnd&&!rest){
    delete g.meta.breakEnd;
    g.S[4]=Math.min(x.energy_max(),g.S[4]+40);
    g.save();toast('Ekip döndü! +40 enerji');play('star');
  }
  $('work').disabled=!!rest;
  $('work').querySelector('b').textContent=rest?'MOLA':g.S[4]<5?'DİNLEN':'ÇALIŞ';
  const total=totalPending();
  $('cashout').hidden=!total;
  if(total)$('cashout').querySelector('span').textContent='Topla '+tl(total);
  fleetTick?.();
  $('money').textContent = tl(g.S[1]); $('rate').textContent = `${tl(x.rps())}/sn`; $('lvlNo').textContent = x.level(); $('lvlRing').style.setProperty('--p', x.level_progress() * 100 + '%');
  $('stars').hidden = !g.S[6]; $('stars').textContent = '⭐ ' + fmt(g.S[6]); $('boost').hidden = !(g.S[7] > 0); $('boost').textContent = `×${g.S[8]} gelir ${Math.ceil(g.S[7])} sn`;
  const ev = g.S[13] > 0; $('evp').hidden = !ev; if (ev) { $('evp').textContent = `${g.meta.ev || 'Olay'} ×${g.S[12].toLocaleString('tr-TR')} · ${Math.ceil(g.S[13])} sn`; $('evp').classList.toggle('bad', g.S[12] < 1); }
  const r = g.meta.rk, ro = !!r?.on; $('rakip').hidden = !ro; if (ro) { const a = Math.min(100, (g.S[3] - r.from) / r.goal * 100), b = r.t / r.dur * 100; $('rakip').textContent = `${rkWho()[1]} %${Math.floor(a)} – %${Math.floor(b)}`; $('rakip').classList.toggle('bad', a < b); }
  $('workR').textContent = rest ? rest+' sn' : g.S[4]<5?'Ekip bekliyor':'+' + tl(x.work_reward()); $('energy').style.width = g.S[4] / x.energy_max() * 100 + '%';
  const m = MISSIONS[g.meta.mission], box = $('mission'); box.hidden = !m || !!tab && innerWidth < 760; if (m) { const k = Math.min(1, m.now(g) / m.goal); $('mText').textContent = m.t; $('mBar').style.width = k * 100 + '%'; $('mRew').textContent = k >= 1 ? 'Ödülü al' : tl(reward(m.r)); $('mIcon').textContent = k >= 1 ? '🏆' : '🎯'; box.classList.toggle('done', k >= 1); }
  const badge = { biz: BIZ.filter((b, i) => x.biz_cost(i, 1) <= g.S[1]).length, res: RES.filter((r, j) => { const c = x.r_cost(j); return c > 0 && c <= g.S[1]; }).length, mis: +!!g.meta.ihale?.active?.ready + +(g.meta.day !== today()) + +(m ? m.now(g) >= m.goal : 0), city: +(x.star_gain() > 0) };
  for (const k in badge) { const s = document.querySelector(`[data-tab=${k}] sup`); s.hidden = !badge[k]; s.textContent = badge[k]; }
}

// ---------- başlat ----------
let prev = 0, slow = 0, saveT = 0, gone = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.25, (t - prev) / 1000 || 0); prev = t; x.tick(dt); if(H.advance(g,dt)){
    mapUpdate();
    const h=H.state(g);
    if(h.missed || (h.staff && h.morale<25) || h.feed[0]?.startsWith('İflas')){
      toast(h.missed?'Kredi taksiti gecikti · Holding → Finans':h.staff?'Grev başladı · Holding → Üretim':'Holding iflas etti · Finans bölümünü kontrol et',true);
    }
    g.save();
  } ihUpdate(ih.advance(g,dt)); evTick(dt); rkTick(dt); ezanTick(dt); TR.tick(dt);sim?.tick(dt);IM?.tick(dt);RV?.tick(dt); slow += dt; saveT += dt; const s = slow > .15;
  if (world) { giftAt -= dt; if (giftAt < 0 && g.totalLv() > 3) { world.startBalloon(); giftAt = 170; } world.update(dt); drawTags(s); }
  if (s) { slow = 0; hud(); if (!held && $('modal').hidden) draw(); }
  if (saveT > 5) { saveT = 0; g.save(); }
}
function welcome(sec) { const v = sec > 60 ? x.offline_income(sec) : 0; if (!v) return; const cut = sec > x.offline_cap(); modal(`<div class="e">🌙</div><h2>Sen yokken müdürler çalıştı</h2><p>${dur(Math.min(sec, x.offline_cap()))} boyunca biriken gelir${cut ? ' (süre sınırına ulaştın; Gece Vardiyası araştırması süreyi uzatır)' : ''}.</p><div class="big">+${tl(v)}</div>`, [['Topla', () => { x.add_money(v); play('coin'); g.save(); }]]); }
document.addEventListener('visibilitychange', () => { if (!g) return; if (document.hidden) { gone = Date.now(); g.save(); } else if (gone) { const s = (Date.now() - gone) / 1000; gone = 0; if (s > 60 && $('modal').hidden) welcome(s); } });
addEventListener('pagehide', () => g?.save());

(async () => {
  try { g = await loadEngine(); x = g.x; } catch (e) { console.error(e); $('loadT').textContent = 'Oyun motoru yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'; return; }
  setupVoice(g); setSound(g.meta.sound); TR.basla();
  $('harbor').insertAdjacentHTML('afterbegin',icon('ship'));
  $('cashout').insertAdjacentHTML('afterbegin',icon('coin'));
  $('cashout').onclick=allIncome;
  fleetTick=deniz(g,base,play,toast);
  addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!$('modal').hidden||$('phone').open||sim?.air?.scene?.active||sim?.walk?.active||$('fleet').open||world?.cine||e.target.closest('select,input,textarea'))return;
    if(e.code==='Escape')open(null);
    if(e.code==='KeyT')allIncome();
    if(e.code==='KeyR')$('harbor').click();
    if(e.code==='Space'&&(!e.target.closest('button')||e.target===document.activeElement&&!e.target.matches(':focus-visible'))){e.preventDefault();work()}
  });
  try {
    const { World } = await import('./world.js?v=53'); const w = new World($('view'), LOTS, k => { $('loadB').style.width = k * 100 + '%'; }); await w.load(); world = w; w.mode = g.meta.sky; w.setTheme(g.meta.tema); w.handlers.thunder = () => play('thunder');
    w.handlers.lot = pick; w.handlers.balloon = gift; w.handlers.empty = () => open(null); w.handlers.cine = () => ACT.cine(); w.handlers.uhFail = () => { g.meta.gfx = 'ultra'; g.save(); toast('Ultra High bu cihaza ağır geldi; Ultra HD ile devam.'); };
    if (!g.meta.uh) { g.meta.uh = 1; if (g.meta.gfx === 'ultra') g.meta.gfx = 'uhigh'; } // en üst ayarı seçmiş olan yeni en üst ayara geçer
    if (g.meta.gfx) w.setQuality(g.meta.gfx); syncCity(false); w.update(.016);
  } catch (e) { console.error(e); world = null; $('tags').hidden = true; toast('3B şehir bu cihazda açılamadı; oyunu listeden oynayabilirsin.'); }
  mapUpdate();
  sim=phone(g,world,toast,open,ACT); if (world) { const o = { w: world, g, x, base, toast, play, modal, open }; IM = imar(o); RV = rakipler(o); } evWas = g.S[13] > 0; window.__game = { IM,RV,mapUpdate,sim,g, world, syncCity, open, pick, evShow, evOpen, ezanOku, ezanKapat, evApi, olaySec, ACT }; // tarayıcı sınamaları için
  $('load').classList.add('off'); setTimeout(() => $('load').remove(), 600); requestAnimationFrame(frame); hud();
  if (!world) open('biz'); if (g.migrated) toast('Eski kaydın yeni oyuna taşındı', true); welcome(g.away);
})();
