// 81 il, mevsimler, afetler ve koruma, müdür yetenekleri, bitmeyen görevler, rozetler
import * as T from 'three';
import { MISSIONS, BIZ, tl } from './data.js?v=31';
import { U } from './nature.js?v=35';
export const IL81 = 'Adana,Adıyaman,Afyonkarahisar,Ağrı,Amasya,Ankara,Antalya,Artvin,Aydın,Balıkesir,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkâri,Hatay,Isparta,Mersin,İstanbul,İzmir,Kars,Kastamonu,Kayseri,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Kahramanmaraş,Mardin,Muğla,Muş,Nevşehir,Niğde,Ordu,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Tekirdağ,Tokat,Trabzon,Tunceli,Şanlıurfa,Uşak,Van,Yozgat,Zonguldak,Aksaray,Bayburt,Karaman,Kırıkkale,Batman,Şırnak,Bartın,Ardahan,Iğdır,Yalova,Karabük,Kilis,Osmaniye,Düzce'.split(',');
const MEV = [['yaz', '☀️ Yaz geldi: hava sıcak, adalarda yangına dikkat'], ['sonbahar', '🍁 Sonbahar geldi: yağmurlar başladı'], ['kis', '❄️ Kış geldi'], ['bahar', '🌸 Bahar geldi']];
const AF = { simsek: ['⚡', 'Şimşek fırtınası', 'Paratoner'], dalga: ['🌊', 'Dev dalgalar', 'Dalgakıran'], hortum: ['🌪️', 'Hortum', 'Hortum sığınağı'], kasirga: ['🌀', 'Kasırga', 'Sağlam çatı'], yangin: ['🔥', 'Ada yangını', 'Yangın uçağı filosu'] };
const YET = { kar: ['💰', 'Kârcı', l => `geliri +%${l * 25}`], tut: ['🪙', 'Tutumlu', l => `yatırımın %${l * 8} geri döner`], kor: ['🛡️', 'Koruyucu', l => `afetten etkilenmez, gelir +%${l * 8}`] };
const ROZ = [['🛒', 'İlk dükkân', g => g.lv(0) > 0], ['🤝', '3 müdür', g => g.managers() >= 3], ['👔', '12 müdür', g => g.managers() >= 12], ['🏙️', '100 seviye', g => g.totalLv() >= 100], ['🌆', '500 seviye', g => g.totalLv() >= 500], ['💪', '100 çalışma', g => g.S[9] >= 100], ['🔥', '1000 çalışma', g => g.S[9] >= 1000], ['💵', 'Milyoner', g => g.S[3] >= 1e6], ['💎', 'Milyarder', g => g.S[3] >= 1e9], ['👑', 'Trilyoner', g => g.S[3] >= 1e12], ['🏆', 'Rakip geçen', g => g.S[15] >= 1], ['⚔️', '10 rakip', g => g.S[15] >= 10], ['🧯', 'Yangın söndüren', g => g.meta.sondur >= 1], ['🛡️', 'Afet savuşturan', g => g.meta.savus >= 5], ['🗺️', '2. il', g => g.S[11] >= 1], ['🚌', '10. il', g => g.S[11] >= 9], ['🇹🇷', '81 il', g => g.S[11] >= 80], ['📅', '7 gün üst üste', g => g.meta.streak >= 7]];
const uret = k => { const n = k - 24, s = Math.floor(n / 5) + 1; return [{ t: `Toplam ${100 * s} seviyeye ulaş`, goal: 100 * s, now: g => g.totalLv(), r: 1e5 }, { t: `${100 * s} kez çalış`, goal: 100 * s, now: g => g.S[9], r: 1e5 }, { t: `Marketi ${50 * s}. seviyeye çıkar`, goal: 50 * s, now: g => g.lv(0), r: 1e5 }, { t: `${s} rakip geç`, goal: s, now: g => g.S[15], r: 2e5 }, { t: `Toplam ${tl(1e9 * 8 ** (s - 1))} kazan`, goal: 1e9 * 8 ** (s - 1), now: g => g.S[3], r: 1e6 }][n % 5]; };

export function kur(a) {
  let mv = -1, mt = 0, rt = 0; const G = () => a.g(), M = () => G().meta, W = () => a.w(), ilNo = () => G().S[11] % 81, kor = k => M().kor?.[k] || 0, yet = i => M().yet?.[i];
  const fiyat = k => Math.max(400, a.base() * 90) * (kor(k) + 1) ** 2, yf = i => a.x().manager_cost(i) * 3 * 5 ** (yet(i)?.[1] || 0);
  function vur(k, guvende) {
    W()?.afet.oynat(k); const api = a.ev, g = G(), L = [...Array(12).keys()].filter(i => g.lv(i) && yet(i)?.[0] !== 'kor').sort(() => Math.random() - .5).slice(0, k === 'kasirga' ? 6 : 3);
    if (guvende || Math.random() < kor(k) * .34 || !L.length) { M().savus = (M().savus || 0) + 1; return a.toast(`${AF[k][0]} Şehir ${AF[k][1].toLowerCase()} karşısında korundu`, true); }
    api.ev(.5, 60, L.reduce((q, i) => q | 1 << i, 0), AF[k][1] + ' hasarı');
  }
  const T0 = {
    basla() { while (MISSIONS.length < M().mission + 5) MISSIONS.push(uret(MISSIONS.length)); if (!M().mv) { M().mv = 1; M().tema = 'oto'; } },
    mevsim: () => { mv = -1; },
    geri(i, c) { const y = yet(i); if (y?.[0] === 'tut') a.x().add_money(c * .08 * y[1]); },
    tick(dt) {
      const g = G(), x = a.x(), w = W(); let b = 0; for (let i = 0; i < 12; i++) if (g.man(i)) { const y = yet(i), k = y ? (y[0] === 'kar' ? .25 : y[0] === 'kor' ? .08 : 0) * y[1] : 0; b += x.biz_rev(i) / x.biz_cycle(i) * (k + (M().roz?.length || 0) * .01); } if (b > 0) x.add_money(b * dt);
      if ((rt += dt) > 2) { rt = 0; const r = M().roz ||= []; ROZ.forEach((q, i) => { if (!r.includes(i) && q[2](g)) { r.push(i); a.play('star'); a.toast(`${q[0]} Rozet: ${q[1]} (gelir +%1)`, true); } }); }
      if (!w || (M().tema || 'oto') !== 'oto') { if (w) w.yagmur = w.sicak = 0; return; }
      mt=(M().seasonClock||0)+dt;M().seasonClock=mt%720;const s=Math.floor(mt/180)%4; if (s !== mv) { const ilk = mv < 0; mv = s; w.setTheme(MEV[s][0]); if (!ilk) a.toast(MEV[s][1], true); } w.sicak = s === 0;
    },
    olay() {
      if (G().totalLv() < 10 || Math.random() < .35) return null; const v = s => Math.max(100, a.base() * s), y = W()?.season === 'yaz' ? ['yangin', 'yangin', 'hortum', 'simsek'] : ['simsek', W()?.coastal?'dalga':'simsek', 'hortum', 'kasirga'], k = y[Math.floor(Math.random() * y.length)], [e, ad, kr] = AF[k];
      if (k === 'yangin') { W()?.afet.oynat('yangin'); return { e, t: 'Karşı adada yangın çıktı', p: 'Orman yanıyor. Uçakları gönderirsen yangın söner, halk seni ödüllendirir.', o: [[`Uçakları gönder: ${tl(v(kor(k) ? 8 : 20))}`, () => { if (a.ev.pay(v(kor(k) ? 8 : 20))) { W()?.afet.sondur(); M().sondur = (M().sondur || 0) + 1; setTimeout(() => a.ev.give(v(60), 'Yangın söndü, teşekkür ödülü'), 14000); } }], ['Karışma', () => a.ev.ev(.7, 60, 4095, 'Duman'), 'dark']], d: 1 }; }
      return { e, t: `${ad} yaklaşıyor`, p: `Korunmazsan bazı işletmelerin geliri 60 saniye yarıya düşer. ${kr}: ${kor(k)}/3.`, o: [[`Acil önlem al: ${tl(v(15))}`, () => vur(k, a.ev.pay(v(15)))], [`${kr} yeter`, () => vur(k, false), 'dark']], d: 1 };
    },
    mudur(i) { if (!G().man(i)) return ''; const y = yet(i), c = yf(i), full = y && y[1] >= 5; return `<div class="card"><h3>${BIZ[i].man}: ${y ? `${YET[y[0]][0]} ${YET[y[0]][1]} ${y[1]}/5` : 'yetenek seç'}</h3><p>${y ? 'Şu an ' + YET[y[0]][2](y[1]) + '.' : 'Müdürüne bir yetenek ver, sonra geliştir.'}</p>${full ? '' : (y ? [y[0]] : Object.keys(YET)).map(k => `<button class="btn wide gold" style="margin-top:7px" data-a="yet" data-i="${i}" data-m="${k}" ${c > G().S[1] ? 'disabled' : ''}>${YET[k][0]} ${YET[k][1]}: ${tl(c)}<small>${YET[k][2]((y?.[1] || 0) + 1)}</small></button>`).join('')}</div>`; },
    rozetler() { const r = M().roz || []; return `<div class="card"><h3>Rozetler ${r.length}/${ROZ.length}</h3><p>Her rozet müdürlü işletmelerin gelirini kalıcı olarak %1 artırır.</p><div class="tema">${ROZ.map((q, i) => `<button disabled style="opacity:${r.includes(i) ? 1 : .35}"><i>${q[0]}</i>${q[1]}</button>`).join('')}</div></div>`; },
    sehir() { const n = ilNo(); return `<div class="card"><h3>🗺️ ${String(n + 1).padStart(2, '0')} ${IL81[n]}</h3><p>Adana'dan Düzce'ye 81 ili sırayla fethet. Şehri devredince ${IL81[(n + 1) % 81]} açılır.</p><div class="ms" style="height:8px;background:#e6dfcd;border-radius:4px;overflow:hidden"><u style="width:${(n + 1) / .81}%"></u></div><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:10px;max-height:150px;overflow:auto">${IL81.map((q, i) => `<span style="font-size:12px;padding:3px 7px;border-radius:8px;background:${i < n ? '#cfeeda' : i === n ? '#ffc53d' : '#ece5d3'}">${i < n ? '✓' : i + 1} ${q}</span>`).join('')}</div></div>
      <div class="card"><h3>🛡️ Afet koruması</h3><p>Her seviye hasar ihtimalini %34 azaltır. Yeni ile geçince yeniden kurulur.</p>${Object.entries(AF).map(([k, q]) => { const l = kor(k), c = fiyat(k); return `<div class="opt"><span>${q[0]} ${q[2]} <b>${l}/3</b></span><span style="display:flex;gap:6px"><button class="btn dark" style="min-width:0" data-a="izle" data-m="${k}">İzle</button><button class="btn" data-a="kor" data-m="${k}" ${l > 2 || c > G().S[1] ? 'disabled' : ''}>${l > 2 ? 'Tam' : tl(c)}</button></span></div>`; }).join('')}</div>`; },
    yeniIl() { M().kor = {}; mv = -1; return IL81[ilNo()]; },
    ACT: { yet: d => { const i = +d.i; if (!a.ev.pay(yf(i))) return; (M().yet ||= {})[i] = [d.m, (yet(i)?.[1] || 0) + 1]; a.play('star'); G().save(); a.draw(true); }, kor: d => { if (kor(d.m) > 2 || !a.ev.pay(fiyat(d.m))) return; (M().kor ||= {})[d.m] = kor(d.m) + 1; a.play('build'); G().save(); a.draw(true); }, izle: d => { a.open(null); W()?.afet.oynat(d.m); if (d.m === 'yangin') setTimeout(() => W()?.afet.sondur(), 5000); } },
  };
  return T0;
}

const ADA = [[-150, -60, 14], [-95, -165, 19], [35, -190, 11], [150, -140, 15]];
const leke = (r, g, b) => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), d = q.createRadialGradient(32, 32, 2, 32, 32, 31); d.addColorStop(0, `rgba(${r},${g},${b},1)`); d.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = d; q.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); };
/** Afetlerin 3B sahnesi: dalga, hortum, ada yangını ve söndürme uçakları */
export class AfetSahne {
  constructor(w) {
    this.w = w; this.dalga = 0; this.dT = 0; this.hT = 0; this.yT = 0; this.sT = -1;
    this.hm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: U.uTime, a: { value: 0 } }, vertexShader: 'uniform float t; varying vec2 v; void main(){ v = uv; vec3 p = position; float h = uv.y; p.x += sin(t*1.7 + h*4.)*h*2.6; p.z += cos(t*1.3 + h*3.5)*h*2.6; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'uniform float t, a; varying vec2 v; void main(){ float s = sin(v.x*37.7 + v.y*22. - t*13.)*.5 + .5, k = sin(v.x*81.7 - v.y*41. - t*19.)*.5 + .5; float d = .45 + .4*s*k; gl_FragColor = vec4(mix(vec3(.2,.2,.21), vec3(.56,.55,.52), s*.6 + k*.3), d*a*smoothstep(0.,.06,v.y)*smoothstep(1.,.8,v.y)); }' });
    this.h = new T.Mesh(new T.CylinderGeometry(9, 1.3, 36, 40, 26, true).translate(0, 18, 0), this.hm); this.h.visible = false; this.h.frustumCulled = false; this.h.renderOrder = 11;
    const sp = (tex, n, add, col = 0xffffff) => Array.from({ length: n }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: col, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.visible = false; s.renderOrder = 10; w.scene.add(s); s.userData.f = Math.random(); return s; });
    this.alev = sp(leke(255, 130, 30), 26, true); this.duman = sp(leke(60, 58, 56), 22, false); this.su = sp(leke(190, 225, 255), 40, false); w.scene.add(this.h);
    this.ucak = [0, 1].map(() => { const g = w.planes.list[0].g.clone(); g.scale.setScalar(1.5); g.visible = false; w.scene.add(g); return g; });
  }
  bak(x, z, d) { const c = this.w.cam; c.tx = x; c.tz = z; c.tdist = d; }
  oynat(k) {
    const w = this.w; if (k === 'simsek') w.storm = 40; else if (k === 'dalga') { this.dT = 40; w.storm = 25; } else if (k === 'hortum') { this.hT = 26; w.storm = 26; } else if (k === 'kasirga') { this.dT = 50; this.hT = 26; w.storm = 50; }
    else if (k === 'yangin') { this.ada = ADA[Math.floor(Math.random() * ADA.length)]; this.yT = 75; this.sT = -1; this.guc = 1; this.bak(this.ada[0] * .3, this.ada[1] * .3, 150); }
  }
  sondur() { if (this.yT <= 0) this.oynat('yangin'); this.sT = 0; this.yT = Math.max(this.yT, 20); }
  update(dt) {
    const t = this.w.time, hd = this.dT > 0 ? 1 : this.w.storm > 0 ? .35 : 0; this.dT -= dt; this.dalga += (hd - this.dalga) * Math.min(1, dt * .5); U.uDalga.value = this.dalga;
    this.h.visible = this.hT > 0; if (this.hT > 0) { this.hT -= dt; const k = 1 - this.hT / 26; this.h.position.set(-75 + 150 * k, 0, 48 * Math.sin(k * 5)); this.hm.uniforms.a.value = Math.min(1, k * 8, (1 - k) * 8); }
    const y = this.yT > 0; if (y) { this.yT -= dt; if (this.sT >= 0) { this.sT += dt; this.guc = Math.max(0, 1 - Math.max(0, this.sT - 4) / 8); if (this.guc <= 0) this.yT = Math.min(this.yT, 2); } } const g = y ? this.guc : 0, A = this.ada || ADA[0];
    this.alev.forEach((s, i) => { s.visible = g > .03; if (!s.visible) return; const q = i * 2.4, r = 3 + i % 9 * 1.5, f = (t * 1.3 + s.userData.f) % 1; s.position.set(A[0] + Math.cos(q) * r, A[2] * (1 - r / 26) + f * 3.5, A[1] + Math.sin(q) * r); s.scale.setScalar((5.5 - f * 3.5) * g); s.material.opacity = (1 - f) * .95; });
    this.duman.forEach((s, i) => { s.visible = y; if (!y) return; const f = (t * .12 + s.userData.f) % 1, q = i * 1.9; s.position.set(A[0] + Math.cos(q) * 6 + f * 26, A[2] + f * 34, A[1] + Math.sin(q) * 6); s.scale.setScalar(7 + f * 20); s.material.opacity = (1 - f) * .55 * Math.max(.25, g); });
    const u = this.sT >= 0 && y; this.ucak.forEach((p, i) => { p.visible = u; if (!u) return; const k = ((this.sT * .16 + i * .5) % 1) * 2 - 1; p.position.set(A[0] + k * 85, A[2] + 15 + k * k * 9, A[1] + (i ? 6 : -6)); p.rotation.set(0, 0, k * .22); });
    this.su.forEach((s, i) => { const p = this.ucak[i % 2], f = (t * .9 + s.userData.f) % 1; s.visible = u && Math.abs(p.position.x - A[0]) < 24; if (!s.visible) return; s.position.set(p.position.x - f * 9 + (s.userData.f - .5) * 5, p.position.y - 1 - f * 17, p.position.z + (s.userData.f * 7 % 1 - .5) * 6); s.scale.setScalar(2 + f * 5); s.material.opacity = (1 - f) * .8; });
  }
}
