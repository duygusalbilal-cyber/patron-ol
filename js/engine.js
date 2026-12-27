// C++ motoruna (economy.wasm) ince bir köprü + kayıt
const KEY = 'patron-v2', OLD = 'patron-v1';
export async function loadEngine() {
  const buf = await (await fetch('./economy.wasm')).arrayBuffer();
  const x = (await WebAssembly.instantiate(buf, {})).instance.exports;
  const n = x.state_size(), S = new Float64Array(x.memory.buffer, x.state(), n);
  x.reset_all();
  const g = {
    x, S, meta: { mission: 0, day: '', streak: 0, sound: true, sky: 'auto', seen: 0 },
    lv: i => S[16 + i * 4], man: i => S[17 + i * 4], prog: i => S[18 + i * 4], pend: i => S[19 + i * 4], res: j => S[80 + j],
    totalLv: () => { let t = 0; for (let i = 0; i < 12; i++) t += g.lv(i); return t; },
    managers: () => { let t = 0; for (let i = 0; i < 12; i++) t += g.man(i); return t; },
    away: 0, migrated: false,
    valid: d => !!d && Array.isArray(d.s) && d.s.length === n && d.s.every(Number.isFinite) && d.s[0] === S[0],
    restore(d) { g.save = () => {}; localStorage.setItem(KEY, JSON.stringify({ s: d.s, t: Date.now(), meta: d.meta || {} })); location.reload(); },
    save() { try { localStorage.setItem(KEY, JSON.stringify({ s: [...S], t: Date.now(), meta: g.meta })); } catch {} },
    wipe() { try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch {} x.reset_all(); for(const k of Object.keys(g.meta))delete g.meta[k]; Object.assign(g.meta, { mission: 0, day: '', streak: 0, sound:true, sky:'auto', seen:0 }); },
  };
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d && Array.isArray(d.s) && d.s.length === n && d.s.every(Number.isFinite)) { S.set(d.s); Object.assign(g.meta, d.meta); g.away = Math.max(0, (Date.now() - d.t) / 1000); }
    else {
      const o = JSON.parse(localStorage.getItem(OLD) || 'null'); // V13 kaydı: para, deneyim ve işletmeler yeni oyuna taşınır
      if (o && Array.isArray(o.owned)) { x.add_money((+o.money || 0) + o.owned.length * 2500); S[5] += Math.min(500, +o.xp || 0); if (o.owned.includes(3)) S[16] = 10; g.migrated = !!(o.owned.length || o.money); }
    }
  } catch (e) { console.warn('kayıt okunamadı', e); }
  return g;
}
