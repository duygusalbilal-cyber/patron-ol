// İşletme sırası C++ motorundaki sırayla aynıdır (engine/economy.cpp → D[])
export const BIZ = [
  { id: 'market', name: 'Market', icon: '🛒', c: 2, r: 3, man: 'Kasiyer Ayşe', desc: 'Mahallenin taze sebze ve meyvesi.' },
  { id: 'kafe', name: 'Kafe', icon: '☕', c: 2, r: 4, man: 'Barista Mert', desc: 'Kahve kokusu müşteriyi çeker.' },
  { id: 'emlak', name: 'Emlak Ofisi', icon: '🏡', c: 1, r: 4, man: 'Danışman Selin', desc: 'Şehir büyüdükçe kiralar artar.' },
  { id: 'galeri', name: 'Oto Galeri', icon: '🚗', c: 3, r: 3, man: 'Satışçı Kaan', desc: 'Işıl ışıl araçlar, yüksek kâr.' },
  { id: 'restoran', name: 'Restoran', icon: '🍽️', c: 3, r: 4, man: 'Şef Nermin', desc: 'Teraslı, ödüllü bir mutfak.' },
  { id: 'fabrika', name: 'Fabrika', icon: '🏭', c: 3, r: 2, man: 'Mühendis Okan', desc: 'Bacalar tüttükçe para akar.' },
  { id: 'otel', name: 'Otel', icon: '🏨', c: 1, r: 1, man: 'Müdür Defne', desc: 'Turistler şehrine akın ediyor.' },
  { id: 'banka', name: 'Banka', icon: '🏦', c: 1, r: 2, man: 'Bankacı Cem', desc: 'Paran senin için çalışsın.' },
  { id: 'avm', name: 'AVM', icon: '🛍️', c: 3, r: 1, man: 'Direktör Lale', desc: 'Şehrin en kalabalık yeri.' },
  { id: 'holding', name: 'Holding', icon: '🏙️', c: 2, r: 1, man: 'CEO Baran', desc: 'İmparatorluğunun merkezi.' },
  { id: 'liman', name: 'Liman', icon: '⚓', x: 53, z: -13, hw: 8, hd: 13, sea: 1, man: 'Kaptan Rıza', desc: 'Konteyner gemileri şehrine yanaşsın.' },
  { id: 'hava', name: 'Havaalanı', icon: '✈️', x: 0, z: 68, hw: 32, hd: 9, sea: 1, man: 'Pilot Elif', desc: 'Uçaklar kalkar, turist ve para gelir.' },
];
export const LOTS = [...BIZ, { id: 'is', name: 'İş Merkezi', icon: '💼', c: 2, r: 2 }, { id: 'uni', name: 'Üniversite', icon: '🎓', c: 1, r: 3 }, { id: 'cami', name: 'Cami', icon: '🕌', c: 4, r: 2 }];
export const LOT_IS = 12, LOT_UNI = 13, LOT_CAMI = 14, NB = BIZ.length;
// Listede ucuzdan pahalıya sıra (motor sırası eski kayıtlar için değişmez)
export const ORDER = [0, 1, 2, 3, 4, 5, 10, 6, 7, 11, 8, 9];
export const BASE = [10, 52, 280, 1700, 9e3, 52e3, 31e4, 19e5, 13e6, 95e6, 135e3, 46e5];
export const RES = [
  { name: 'Pazarlama', icon: '📣', desc: 'Bütün gelirler +%20' },
  { name: 'Hızlı Üretim', icon: '⚙️', desc: 'Üretim süresi −%5' },
  { name: 'Pazarlık', icon: '🤝', desc: 'Bütün maliyetler −%3' },
  { name: 'Mesai', icon: '💪', desc: 'Çalışma kazancı +%50' },
  { name: 'Gece Vardiyası', icon: '🌙', desc: 'Sen yokken gelir +%10, süre +2 saat' },
  { name: 'Dayanıklılık', icon: '⚡', desc: 'Enerji sınırı +20' },
];
const lv = (i, n) => ({ goal: n, now: g => g.lv(i) });
export const MISSIONS = [
  { t: 'Market aç', ...lv(0, 1), r: 60 },
  { t: '5 kez çalış', goal: 5, now: g => g.S[9], r: 150 },
  { t: 'Marketi 10. seviyeye çıkar', ...lv(0, 10), r: 500 },
  { t: 'Markete müdür al', goal: 1, now: g => g.man(0), r: 600 },
  { t: 'Kafe aç', ...lv(1, 1), r: 900 },
  { t: 'Kafeyi 10. seviyeye çıkar', ...lv(1, 10), r: 3e3 },
  { t: 'Bir araştırma yap', goal: 1, now: g => [0, 1, 2, 3, 4, 5].reduce((a, j) => a + g.res(j), 0), r: 3e3 },
  { t: 'Emlak ofisi aç', ...lv(2, 1), r: 6e3 },
  { t: '3 müdür çalıştır', goal: 3, now: g => g.managers(), r: 2e4 },
  { t: 'Toplam 100 seviyeye ulaş', goal: 100, now: g => g.totalLv(), r: 5e4 },
  { t: 'Oto galeri aç', ...lv(3, 1), r: 5e4 },
  { t: 'Restoran aç', ...lv(4, 1), r: 4e5 },
  { t: 'Marketi 50. seviyeye çıkar', ...lv(0, 50), r: 5e5 },
  { t: 'Fabrika kur', ...lv(5, 1), r: 3e6 },
  { t: 'Otel aç', ...lv(6, 1), r: 2.5e7 },
  { t: 'Toplam 300 seviyeye ulaş', goal: 300, now: g => g.totalLv(), r: 6e7 },
  { t: 'Banka aç', ...lv(7, 1), r: 2e8 },
  { t: 'Marketi 100. seviyeye çıkar', ...lv(0, 100), r: 4e8 },
  { t: 'AVM aç', ...lv(8, 1), r: 1.5e9 },
  { t: 'Holding kulesini dik', ...lv(9, 1), r: 1.5e10 },
  { t: 'Yeni bir şehre yatırım yap', goal: 1, now: g => g.S[11], r: 1e5 },
  { t: 'Liman kur', ...lv(10, 1), r: 6e6 },
  { t: 'Havaalanı aç', ...lv(11, 1), r: 3e8 },
  { t: 'Bir rakibi geç', goal: 1, now: g => g.S[15], r: 1e5 },
];
const U = [[1e33, 'Ds'], [1e30, 'No'], [1e27, 'Ok'], [1e24, 'Sp'], [1e21, 'Sk'], [1e18, 'Kn'], [1e15, 'Kt'], [1e12, 'Tn'], [1e9, 'Mr'], [1e6, 'Mn'], [1e4, 'Bin']];
export function fmt(x) {
  if (!Number.isFinite(x)) return '∞';
  for (const [v, n] of U) if (x >= v) { const d = v === 1e4 ? x / 1e3 : x / v; return (Math.floor(d * (d < 100 ? 100 : 10)) / (d < 100 ? 100 : 10)).toLocaleString('tr-TR', { maximumFractionDigits: d < 100 ? 2 : 1 }) + ' ' + n; }
  return Math.floor(x).toLocaleString('tr-TR');
}
export const tl = x => '₺' + fmt(x);
export const dur = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} sa ${m} dk` : m ? `${m} dk` : `${s} sn`; };
export const tierOf = l => l >= 100 ? 4 : l >= 50 ? 3 : l >= 25 ? 2 : l >= 10 ? 1 : 0;
