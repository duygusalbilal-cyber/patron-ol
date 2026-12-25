// Rastgele olaylar, rakip patron ve kayıt yedeği (yalnızca kurallar; çizim main.js'te)
export const RAKIP = [['Kudret Karahan', '🧔'], ['Nilgün Altınok', '👩‍💼'], ['Demir Çelikel', '🧑‍🦳'], ['Leyla Varlı', '👱‍♀️'], ['Vedat Sarraf', '🤵']];
/** Rakip süresi ve hedefi: hedef, bugünkü gelirin üstünde kalır; yatırım yapmadan yetişilmez */
export const yaris = (g, x, inc) => { const k = g.meta.rk?.n || 0; return { n: k, on: true, t: 0, dur: 480, from: g.S[3], goal: Math.max(1500, inc() * 480 * (1.15 + Math.min(.6, k * .06)) + x.work_reward() * 40) }; };
export const mask = (...i) => i.reduce((a, k) => a | 1 << k, 0);
const ALL = 4095;
/** Olay: { e, t, p, o: [[düğme, etki, renk]] }. api: { inc, own(i), ev(m,sn,mask,ad), pay(v), give(v), storm(sn), tl, biz } */
export function olaySec(a, rnd = Math.random) {
  const v = s => Math.max(50, a.inc() * s), L = [], all = a.inc() || 1;
  // İlgili işletmelerin payı küçükse olay bütün şehre daha hafif yayılır; böylece her karar geç oyunda da anlamlı kalır
  const ev = (m, sn, k, ad) => a.part(k) / all < .15 ? a.ev(Math.round((1 + (m - 1) / 3) * 10) / 10, sn, ALL, ad) : a.ev(m, sn, k, ad), pay = k => Math.max(50, Math.max(a.part(k), a.part(k) / all < .15 ? all / 3 : 0) * 90);
  if (a.own(1) || a.own(4) || a.own(6)) L.push({ e: '🎉', t: 'Sahilde festival var', p: 'Kafe, restoran ve otel dolup taşabilir.', o: [[`Sponsor ol: ${a.tl(pay(mask(1, 4, 6)))}`, () => a.pay(pay(mask(1, 4, 6))) && ev(4, 90, mask(1, 4, 6), 'Festival')], ['Kendi hâline bırak', () => ev(1.5, 60, mask(1, 4, 6), 'Festival'), 'dark']], d: 1 });
  L.push({ e: '📉', t: 'Piyasada kriz', p: 'Müşteri azaldı. Önlem almazsan gelirin 80 saniye düşer; dayanırsan toparlanma primi alırsın.', o: [[`Önlem paketi: ${a.tl(v(20))}`, () => a.pay(v(20))], ['Sabret', () => a.ev(.6, 80, ALL, 'Kriz', () => a.give(v(70), 'Krizi atlattın')), 'dark']], d: 1 });
  L.push({ e: '⛈️', t: 'Fırtına yaklaşıyor', p: 'Açıktaki işler aksayabilir: liman, havaalanı, otel ve kafe.', o: [[`Hazırlık yap: ${a.tl(v(12))}`, () => { if (a.pay(v(12))) { a.storm(70); ev(2, 70, mask(0, 8), 'Fırtına alışverişi'); } }], ['Bekle geçsin', () => { a.storm(70); ev(.5, 70, mask(1, 6, 10, 11), 'Fırtına'); }, 'dark']], d: 1 });
  L.push({ e: '🧾', t: 'Vergi denetimi', p: 'Denetçi kapıda. Defterlerine güveniyor musun?', o: [['Defterleri aç', () => rnd() < .7 ? a.give(v(45), 'Defterler tertemiz çıktı') : a.lose(v(20), 'Eksik fatura bulundu')], [`Muhasebeci çağır: ${a.tl(v(8))}`, () => a.pay(v(8)) && a.give(v(16), 'Vergi iadesi'), 'dark']] });
  L.push({ e: '🤝', t: 'Yatırımcı teklifi', p: 'Şimdi nakit verecek, karşılığında bir süre gelirine ortak olacak.', o: [[`Kabul et: +${a.tl(v(80))}`, () => { a.give(v(80), 'Yatırım geldi'); a.ev(.5, 60, ALL, 'Ortak payı'); }], ['Reddet', null, 'dark']] });
  const own = [...Array(12).keys()].filter(a.own).sort((p, q) => a.part(1 << q) - a.part(1 << p)).slice(0, 3), k = own[Math.floor(rnd() * own.length)];
  if (k !== undefined) L.push({ e: '📱', t: `${a.biz[k].name} sosyal medyada patladı`, p: 'Kapıda kuyruk var. 60 saniye boyunca kazanç fırlıyor.', o: [['Kuyruğu yönet', () => ev(5, 60, mask(k), a.biz[k].name + ' ilgisi'), 'gold']] });
  if (a.own(10) || a.own(11)) L.push({ e: '🛳️', t: 'Turist akını', p: 'Bütün oteller ve mağazalar kalabalık.', o: [['Karşılama ekibi kur: ' + a.tl(pay(mask(4, 6, 8, 10, 11))), () => a.pay(pay(mask(4, 6, 8, 10, 11))) && ev(4, 80, mask(4, 6, 8, 10, 11), 'Turist akını')], ['İzle', () => ev(2, 60, mask(6, 8), 'Turist akını'), 'dark']], d: 1 });
  return L[Math.floor(rnd() * L.length)];
}
const sum = s => { let h = 7; for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) >>> 0; return h.toString(36); };
export function kodYap(g) { const b = btoa(unescape(encodeURIComponent(JSON.stringify({ s: [...g.S], meta: g.meta })))); return `PATRON1.${sum(b)}.${b}`; }
export function kodOku(t) { const [a, h, b] = String(t).trim().split('.'); if (a !== 'PATRON1' || !b || sum(b) !== h) throw Error('Yedek kodu eksik ya da bozuk.'); return JSON.parse(decodeURIComponent(escape(atob(b)))); }
