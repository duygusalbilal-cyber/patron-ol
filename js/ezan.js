// Ezan vakitleri (Diyanet yöntemi, Aladhan) ve İsmail Coşar'ın kayıtları (YouTube'un kendi oynatıcısıyla)
export const EZAN = [
  { k: 'Fajr', ad: 'Sabah', makam: 'Sabâ', id: '2-qDWN0l2q0', gok: .5, i: '🌅' },
  { k: 'Dhuhr', ad: 'Öğle', makam: 'Uşşak', id: 'lDVSzrEwWOM', gok: 0, i: '☀️' },
  { k: 'Asr', ad: 'İkindi', makam: 'Rast', id: 'IyTxdSsp3TQ', gok: .14, i: '🌤️' },
  { k: 'Maghrib', ad: 'Akşam', makam: 'Segâh', id: 'XoJEDT0J3Uc', gok: .5, i: '🌇' },
  { k: 'Isha', ad: 'Yatsı', makam: 'Hicaz', id: 'XQFl5npEo10', gok: 1, i: '🌙' },
];
export const IL = 'Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kilis,Kırıkkale,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Şanlıurfa,Siirt,Sinop,Şırnak,Sivas,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak'.split(',');

/** Türkiye saatiyle şimdi: { g: gün, a: ay, y: yıl, dk: gece yarısından beri dakika } */
export function simdi(d = new Date()) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d).map(q => [q.type, +q.value])); return { g: p.day, a: p.month, y: p.year, dk: p.hour * 60 + p.minute }; }
const dk = s => { const [h, m] = s.split(':'); return +h * 60 + parseInt(m); };
let ay = null, bek = null, sonra = 0;
/** Bugünün beş vakti (dakika) ya da null. Bir ayın vakitleri saklanır; internet yokken de çalışır. */
export function vakitler(il) {
  const t = simdi(), key = `${il}-${t.y}-${t.a}`;
  if (ay?.key !== key) { ay = null; try { const o = JSON.parse(localStorage.getItem('patron-vakit')); if (o?.key === key) ay = o; } catch {} }
  if (ay) return ay.d[t.g - 1] || null;
  if (!bek && Date.now() > sonra) { sonra = Date.now() + 60e3; bek = getir(il, t, key).catch(() => {}).finally(() => { bek = null; }); }
  return null;
}
export const ilDegisti = () => { sonra = 0; };
async function getir(il, t, key) {
  const r = await fetch(`https://api.aladhan.com/v1/calendarByCity/${t.y}/${t.a}?city=${encodeURIComponent(il)}&country=Turkey&method=13`), j = await r.json(); if (!r.ok || !Array.isArray(j.data)) throw Error('vakit');
  const d = j.data.map(g => EZAN.map(e => dk(g.timings[e.k]))); if (d.some(g => g.some(v => !(v >= 0 && v < 1440)))) throw Error('vakit');
  ay = { key, d }; try { localStorage.setItem('patron-vakit', JSON.stringify(ay)); } catch {}
}

// ---------- oynatıcı ----------
let api = null, pl = null;
const yt = () => api ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { api = null; no(Error('ag')); }; window.onYouTubeIframeAPIReady = () => ok(window.YT); document.head.append(s); setTimeout(() => { if (!window.YT?.Player) { api = null; no(Error('ag')); } }, 12e3); });
export function sustur() { try { pl?.destroy(); } catch {} pl = null; }
export async function oku(i, kutu, { bitti, hata }) {
  sustur(); const el = document.createElement('div'); kutu.replaceChildren(el); let Y; try { Y = await yt(); } catch { return hata(); } if (!el.isConnected) return;
  pl = new Y.Player(el, { host: 'https://www.youtube-nocookie.com', videoId: EZAN[i].id, width: '100%', height: '100%', playerVars: { autoplay: 1, playsinline: 1, rel: 0, hl: 'tr', origin: location.origin }, events: { onReady: e => { e.target.setVolume(100); e.target.playVideo(); }, onStateChange: e => { if (e.data === 0) bitti(); }, onError: e => { if (e.data !== 5) hata(e.data); } } });
}
