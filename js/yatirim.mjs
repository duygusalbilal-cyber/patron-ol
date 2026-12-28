// Aynı motorla, yalnızca seviye değiştiğinde oluşacak gelir farkını ölç.
export function sirala(g, order, adet) {
  const {x, S} = g;
  const teklifler = [];
  for (const i of order) {
    const lv = g.lv(i);
    if (!lv) continue;
    const n = adet(i), cost = x.biz_cost(i,n);
    if (cost > S[1]) continue;
    const once = x.biz_rev(i);
    let gain;
    try {
      S[16 + i*4] = lv + n;
      gain = (x.biz_rev(i) - once) / x.biz_cycle(i);
    } finally {
      S[16 + i*4] = lv;
    }
    if (gain > 0) teklifler.push({i,n,cost,gain,time:cost/gain});
  }
  return teklifler.sort((a,b)=>a.time-b.time);
}
