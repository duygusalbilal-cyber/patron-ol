// Gerçek ölçülü taşıtlar ve insanlar (1 birim ≈ 3 metre): eğri gövdeli gemiler, arabalar, otobüs, yürüyen yayalar.
import * as T from 'three';
import { mergeGeometries } from './vendor-utils.js?v=28';
import { Builder } from './build.js?v=28';

const I = new T.Matrix4(), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const R = T.MathUtils.degToRad;

/** Kesitlerden örülen tekne gövdesi: V dip, kalkık baş, bordada su hattı ve güverte */
function hull(b, L, B, H, { draft = .3, stern = .8, sheer = .3, rake = .5, main = 0xffffff, stripe = 0x1d3a5f, bottom = 0x7c2a22, deck = 0xb58a5a, bul = .1, full = .5 } = {}) {
  const N = 30, K = 14, pos = [], half = t => B / 2 * (t < full ? lerp(stern, 1, sm(0, full * .9, t)) : Math.pow(Math.max(0, 1 - Math.pow((t - full) / (1 - full), 2.1)), .8)), top = t => H + sheer * Math.pow(t, 2.4) + sheer * .18 * Math.pow(1 - t, 3);
  for (let i = 0; i <= N; i++) { const t = i / N, w = half(t), h = top(t) + draft; for (let j = 0; j <= K; j++) { const s = j / K, v = Math.pow(s, lerp(.32, .95, sm(.45, 1, t))); pos.push(w * v, -draft + s * h, -L / 2 + t * L + s * rake * Math.pow(t, 5) - (1 - s) * L * .05 * Math.pow(t, 6)); } }
  const g = new T.BufferGeometry(), all = [], band = [[], [], []], n = pos.length / 3, P = [...pos]; for (let k = 0; k < n; k++) P.push(-pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]);
  const id = (i, j) => i * (K + 1) + j; for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const y = pos[id(i, j) * 3 + 1] + (H + draft) / K * .5, q = y < .03 ? 2 : y < .03 + H * .13 ? 1 : 0, a = id(i, j), c = id(i + 1, j), d = id(i + 1, j + 1), e = id(i, j + 1); const tri = [a, d, c, a, e, d, a + n, c + n, d + n, a + n, d + n, e + n]; band[q].push(...tri); all.push(...tri); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(all); g.computeVertexNormals();
  [main, stripe, bottom].forEach((c, q) => { if (band[q].length) { const m = g.clone(); m.setIndex(band[q]); b.raw(m, I.clone().setPosition(...b.off), c); } });
  // ayna kıç ve güverte
  const flat = (pts, c) => { const f = new T.BufferGeometry(); f.setAttribute('position', new T.Float32BufferAttribute(pts.flat(2), 3)); f.computeVertexNormals(); b.raw(f, I.clone().setPosition(...b.off), c); };
  const tr = []; for (let j = 0; j < K; j++) { const a = id(0, j) * 3, e = id(0, j + 1) * 3, A = pos.slice(a, a + 3), E = pos.slice(e, e + 3), A2 = [-A[0], A[1], A[2]], E2 = [-E[0], E[1], E[2]]; tr.push([A, A2, E2], [A, E2, E]); } flat(tr, main);
  const dk = []; for (let i = 0; i < N; i++) { const p = k => { const t = k / N, w = Math.max(0, half(t) - .02), y = top(t) - bul, z = pos[id(k, K) * 3 + 2]; return [[w, y, z], [-w, y, z]]; }, [a, a2] = p(i), [c, c2] = p(i + 1); dk.push([a, c, c2], [a, c2, a2]); } flat(dk, deck);
  return { top, half, z: t => -L / 2 + t * L };
}
function rail(b, h, t0, t1, H = .16, n = 14, inset = .03) { // güverte korkuluğu
  for (const s of [-1, 1]) { let pr = null; for (let i = 0; i <= n; i++) { const t = lerp(t0, t1, i / n), x = s * Math.max(0, h.half(t) - inset), y = h.top(t), z = h.z(t); b.cyl(.008, .008, H, 0xe8ecef, x, y, z, 5); if (pr) for (const k of [.5, 1]) { const dx = x - pr[0], dy = y - pr[1], dz = z - pr[2], l = Math.hypot(dx, dy, dz); b.put(BX, 0xe8ecef, x - dx / 2, y - dy / 2 + H * k, z - dz / 2, .012, .012, l, Math.atan2(dx, dz), -Math.asin(dy / l)); } pr = [x, y, z]; } }
}
const BX = new T.BoxGeometry(1, 1, 1);
/** Köşeleri yuvarlak güverte evi; ön camı eğimli */
function house(b, w, h, L, x, y, z, c = 0xffffff, slope = .35, win = 0x16242f, glassBand = [.42, .82]) {
  const shape = (k0, k1, grow) => { const s = new T.Shape(), a = -L / 2 - grow, f = k => L / 2 - k * h * slope + grow, r = k => a + k * h * slope * .25; s.moveTo(r(k0), k0 * h); s.lineTo(f(k0), k0 * h); s.lineTo(f(k1), k1 * h); s.lineTo(r(k1), k1 * h); const g = new T.ExtrudeGeometry(s, { depth: w - .06 + grow * 2, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }); g.translate(0, 0, -(w - .06 + grow * 2) / 2); g.rotateY(-Math.PI / 2); g.setIndex([...Array(g.attributes.position.count).keys()]); return g; };
  b.put(shape(0, 1, 0), c, x, y, z, 1, 1, 1); if (win) b.put(shape(...glassBand, .012), win, x, y, z, 1, 1, 1, 0, 0, 0, 0);
}
function sailGeo(w, h, belly) { // rüzgârla şişmiş üçgen yelken
  const g = new T.PlaneGeometry(1, 1, 10, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .5, u = (p.getX(i) + .5), ww = w * (1 - v) * (1 + .16 * Math.sin(v * Math.PI)); p.setXYZ(i, Math.sin(u * Math.PI) * belly * Math.sin(Math.min(1, v * 1.15 + .12) * Math.PI * .85), v * h, -u * ww); } g.computeVertexNormals(); const q = g.clone(); q.setIndex([...g.index.array].reverse()); q.computeVertexNormals(); return mergeGeometries([g, q]);
}

const SHIPS = {
  yelkenli(b) { // ~14 m yelkenli
    const h = hull(b, 4.9, 1.35, .42, { sheer: .16, rake: .35, stern: .72, stripe: 0x16325c, deck: 0xb98d5c });
    house(b, .74, .2, 1.75, 0, .38, .25, 0xfafafa, 1.1); b.box(.5, .1, .95, 0x8a5f38, 0, .34, -1.45).box(.62, .16, 1.05, 0xf4f4f2, .38, .33, -1.45).box(.62, .16, 1.05, 0xf4f4f2, -.38, .33, -1.45);
    b.torus(.17, .014, 0xdfe5ea, 0, .74, -1.75).cyl(.03, .05, .4, 0xf0f0f0, 0, .34, -1.72, 8);
    b.cyl(.028, .045, 6.2, 0xdde2e6, 0, .4, .55, 10).pipe(.026, 2.15, 0xdde2e6, 0, .98, -.55, 'z').box(1, .02, .03, 0xdde2e6, 0, 3.7, .55);
    b.put(sailGeo(2.05, 5.35, .3), 0xfbf8ef, .02, 1.05, .5, 1, 1, 1); const jib = sailGeo(1.75, 4.9, .3); jib.applyMatrix4(new T.Matrix4().makeShear(0, 0, 0, -.33, 0, 0)); b.put(jib, 0xf7f3e6, .05, .62, 2.4, 1, 1, 1);
    const wire = (x0, y0, z0, x1, y1, z1) => { const d = new T.Vector3(x1 - x0, y1 - y0, z1 - z0), l = d.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); b.raw(new T.CylinderGeometry(.006, .006, l, 4), new T.Matrix4().compose(new T.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), q, new T.Vector3(1, 1, 1)), 0xaeb6bd); };
    wire(0, .6, 2.62, 0, 6.5, .55); wire(0, .5, -2.4, 0, 6.5, .55); wire(.6, .45, .4, .02, 5.6, .55); wire(-.6, .45, .4, -.02, 5.6, .55); rail(b, h, .04, .95, .2, 13); return 2.5;
  },
  yat(b) { // ~30 m motor yat
    const h = hull(b, 9.6, 2.35, .78, { sheer: .42, rake: 1.15, stern: .92, stripe: 0x0f1c2b, bottom: 0x1b2b3f, full: .55, deck: 0xb98d5c });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.pane(.03, .13, .5, s * 1.155, .4, -2.6 + i * 1.05, 0x111c26, 0);
    house(b, 1.95, .62, 5.3, 0, .74, -.55, 0xfbfbfb, 1.5); b.box(2.2, .06, 6.4, 0xfbfbfb, 0, 1.36, -1.25); house(b, 1.6, .52, 3.2, 0, 1.42, -.75, 0xfbfbfb, 1.5); b.box(1.8, .05, 4.1, 0xfbfbfb, 0, 1.94, -1.15);
    b.box(.09, .5, .5, 0xfbfbfb, .72, 1.98, -1.5).box(.09, .5, .5, 0xfbfbfb, -.72, 1.98, -1.5).box(1.6, .07, .55, 0xfbfbfb, 0, 2.46, -1.5).cyl(.03, .04, .8, 0xe8ecef, 0, 2.5, -1.5).box(.62, .05, .08, 0xe8ecef, 0, 2.78, -1.45).ball(.17, 0xf6f8f9, .45, 2.68, -1.5, 1, 2).ball(.13, 0xf6f8f9, -.45, 2.64, -1.5, 1, 2);
    b.box(1.5, .14, .4, 0xe9e2d2, 0, .74, -3.6).box(1.2, .06, .5, 0x7a5636, 0, .92, -4.05).box(1.9, .05, .7, 0xb98d5c, 0, .12, -5.05).box(.7, .1, 1.2, 0xe9e2d2, .35, 1.42, -3.4).box(.7, .1, 1.2, 0xe9e2d2, -.45, 1.42, -3.4).box(1.3, .1, .9, 0xe9e2d2, 0, .92, 2.55);
    rail(b, h, .42, .985, .2, 18); b.glow(.03, 0xffffff, 0, 3.3, -1.5); return 4.8;
  },
  vapur(b) { // ~70 m şehir hatları tipi yolcu vapuru
    const h = hull(b, 21, 4.4, 1.05, { sheer: .5, rake: .8, stern: .72, draft: .5, main: 0xf7f5ee, stripe: 0x1a1a1c, bottom: 0x7c2a22, full: .5, deck: 0x8d8f8c });
    const deck = (w, L, y, z, n, hh = .82) => { b.box(w, hh, L, 0xf7f5ee, 0, y, z); for (const s of [-1, 1]) for (let i = 0; i < n; i++) b.pane(.03, hh * .5, L / n * .74, s * (w / 2 + .01), y + hh * .3, z - L / 2 + L / n * (i + .5), 0x28465a); for (let i = 0; i < 5; i++) b.pane(w / 5 * .74, hh * .5, .03, -w / 2 + w / 5 * (i + .5), y + hh * .3, z + L / 2 + .01, 0x28465a); b.box(w + .5, .07, L + .9, 0xe9e6dc, 0, y + hh, z); };
    deck(3.7, 14.6, 1, -.6, 20); deck(3.3, 11.4, 1.9, -.9, 16);
    for (const [w, L, y, z] of [[4.1, 15.4, 1.97, -.6], [3.7, 12.2, 2.79, -.9]]) for (const s of [-1, 1]) { b.box(.02, .02, L, 0xffffff, s * w / 2, y + .3, z).box(.02, .02, L, 0xffffff, s * w / 2, y + .16, z); for (let i = 0; i <= 26; i++) b.box(.02, .3, .02, 0xffffff, s * w / 2, y, z - L / 2 + L / 26 * i); }
    house(b, 2.3, .72, 2, 0, 2.86, 3.3, 0xf7f5ee, .15, 0x1b2c38, [.4, .82]); b.box(3.4, .06, .7, 0xf7f5ee, 0, 2.86, 3.9);
    b.cyl(.5, .58, 1.75, 0xe8b01e, 0, 2.8, -1.7, 24).cyl(.505, .515, .34, 0x1a1a1c, 0, 4.25, -1.7, 24).cyl(.4, .4, .03, 0x111111, 0, 4.58, -1.7, 20);
    for (let i = 0; i < 9; i++) for (const s of [-.75, .25]) b.box(.9, .06, .3, 0x9a6a3c, s + .25, 2.98, -6.2 + i * .52 * 1).box(.9, .22, .04, 0x9a6a3c, s + .25, 3.02, -6.34 + i * .52);
    for (const s of [-1, 1]) for (const z of [-4.4, .6]) { b.ball(.3, 0xe86a1e, s * 1.75, 3.2, z, .7, 2).box(.05, .55, .05, 0xffffff, s * 1.75, 2.85, z - .4).box(.05, .55, .05, 0xffffff, s * 1.75, 2.85, z + .4); }
    for (const z of [4.6, -7]) b.cyl(.03, .06, 2.6, 0xece7da, 0, 2.8, z, 8); b.box(.6, .36, .02, 0xd81e2c, 0, 4.95, -7.35); b.glow(.05, 0xffffff, 0, 5.4, 4.6); rail(b, h, .8, .98, .3, 8); rail(b, h, .02, .1, .3, 4); return 10.5;
  },
  yuk(b) { // ~200 m konteyner gemisi
    hull(b, 52, 8, 2.9, { sheer: 1.1, rake: 2, stern: .84, draft: 1, main: 0x23415c, stripe: 0x23415c, bottom: 0x8c2f26, full: .7, deck: 0x7d3b30, bul: .3 });
    const cs = [0x9b3a2e, 0x2f6690, 0x3b7a57, 0xc9822b, 0xb9bdc0, 0x7a2f44, 0x254a73, 0xd8d3c6]; for (let r = 0; r < 11; r++) { const z = -11.5 + r * 2.85, hh = 3 + Math.floor(b.rnd() * 3), e = r > 9 ? 2 : r > 7 ? 1 : 0; for (let k = e; k < 7 - e; k++) for (let y = 0; y < hh; y++) { if (y === hh - 1 && b.rnd() < .35) continue; const c = cs[Math.floor(b.rnd() * 8)]; b.box(.94, .8, 2.45, c, -3 + k * 1, 2.9 + y * .83, z).box(.96, .74, .03, 0x00000 + (c & 0xfefefe) / 2 | 0, -3 + k * 1, 2.93 + y * .83, z + 1.23); } for (const sx of [-1, 1]) b.box(.16, 3.6, .16, 0x55606a, sx * (3.6 - e), 2.75, z + 1.42); for (const yy of [2.9, 4.5, 6.25]) b.box(7.2 - e * 2, .12, .14, 0x55606a, 0, yy, z + 1.42); }
    b.box(7, 7, 3, 0xf2f1ec, 0, 2.8, -16.5); for (let f = 0; f < 6; f++) for (let i = 0; i < 8; i++) { b.pane(.5, .4, .04, -2.9 + i * .83, 3.4 + f * 1.05, -14.98, 0x28404f); if (i < 4) b.pane(.04, .4, .45, 3.52, 3.4 + f * 1.05, -17.6 + i * .75, 0x28404f); }
    b.box(8.6, .9, 2, 0xf2f1ec, 0, 9.8, -16.2); b.pane(8.3, .5, .05, 0, 10, -15.18, 0x18262f, 0).cyl(.05, .1, 2.6, 0xe8e6de, 0, 10.7, -16.2).box(1.8, .1, .16, 0xe8e6de, 0, 12.6, -16.1).box(2.4, 4, 2, 0x23415c, 0, 6.2, -20).box(2.5, .6, 2.1, 0xe3a72a, 0, 9, -20); for (const z of [-13, 21.5]) b.cyl(.08, .16, 5.5, 0xe3c14f, 0, 3, z, 8); return 26;
  },
  tekne(b) { // ~10 m balıkçı teknesi
    const h = hull(b, 3.5, 1.25, .42, { sheer: .34, rake: .3, stern: .7, main: 0x2f6f9e, stripe: 0xf3f1e8, bottom: 0x8c2f26, deck: 0xa77d4d, full: .48 });
    house(b, .66, .55, .85, 0, .36, .3, 0xf5f3ea, .12, 0x20323d, [.5, .85]); b.box(.8, .04, 1.05, 0xf5f3ea, 0, .91, .3).cyl(.018, .03, 1.5, 0xc9a26b, 0, .9, .1, 6).box(.02, .02, 1.2, 0xc9a26b, 0, 1.5, -.5).box(.34, .16, .3, 0xd8742c, .25, .36, -.95).box(.34, .2, .3, 0x3f7f5b, -.22, .36, -1).ball(.09, 0xe2572b, .58, .5, -.3, 1, 2).ball(.09, 0xf0efe8, .6, .5, .1, 1, 2).ball(.09, 0xe2572b, -.58, .5, -.3, 1, 2); rail(b, h, .6, .97, .12, 6); return 1.8;
  },
  surat(b) { // ~8 m sürat teknesi
    hull(b, 2.9, .98, .32, { sheer: .1, rake: .55, stern: .95, main: 0xf8f8f8, stripe: 0xb3202c, bottom: 0xf8f8f8, deck: 0xe9e4d8, full: .5 });
    house(b, .72, .17, .3, 0, .3, .3, 0x16242f, 1.4, 0x16242f, [.1, .95]); b.box(.72, .12, .24, 0xb3202c, 0, .26, -.35).box(.72, .24, .06, 0xb3202c, 0, .26, -.48).box(.8, .14, .3, 0xf0ece2, 0, .26, -1.1).box(.24, .36, .2, 0x20262b, 0, .24, -1.5); return 1.5;
  },
};
const build = f => { const b = new Builder(61); b.surf = 7; const r = f(b); return { ...b.finish(true), r }; };
export const FLEET = [ // [tür, yarıçap, hız, başlangıç]
  ['yelkenli', 66, .013, .2], ['yat', 78, .017, 3.7], ['vapur', 90, .0105, 3.05], ['tekne', 61, -.011, 2.2], ['surat', 71, .05, 5.4], ['yelkenli', 100, -.009, 4.35], ['yuk', 122, -.0052, 3.5],
];
export const makeShip = k => build(SHIPS[k]);

// ---------------- arabalar ----------------
/** Yan profil -> yumuşak pahlı gövde; üst kısım içe daralır */
function profile(pts, width, bevel, taper = 0, belt = 0) {
  const s = new T.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 2 ? s.lineTo(...p) : p.length === 4 ? s.quadraticCurveTo(...p) : s.absarc(p[0], p[1], p[2], p[3], p[4], true);
  const g = new T.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel * .8, bevelThickness: bevel, bevelSegments: 3, curveSegments: 9 }); g.translate(0, 0, -(width - bevel * 2) / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); let k = y > belt ? 1 - (y - belt) * taper : 1; const e = Math.abs(p.getX(i)); if (width < .8) k *= 1 - Math.pow(e / 2.2, 4) * .5; p.setZ(i, p.getZ(i) * k); }
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); const v = smooth(g); v.rotateY(-Math.PI / 2); return v;
}
function smooth(g) { // keskin kenarı koru, eğrileri yumuşat
  const p = g.attributes.position, n = p.count, map = new Map(), fn = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); const f = b.sub(a).cross(c.sub(a)); fn.push(f.clone()); for (let k = 0; k < 3; k++) { const q = [p.getX(i + k), p.getY(i + k), p.getZ(i + k)].map(v => Math.round(v * 2e3)).join(); (map.get(q) || map.set(q, []).get(q)).push(i / 3); } }
  const nn = new Float32Array(n * 3), u = fn.map(f => f.clone().normalize()); for (let i = 0; i < n; i++) { const t = i / 3 | 0, q = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2e3)).join(); a.set(0, 0, 0); for (const f of map.get(q)) if (u[f].dot(u[t]) > .62) a.add(fn[f]); a.normalize(); nn.set([a.x, a.y, a.z], i * 3); } g.setAttribute('normal', new T.BufferAttribute(nn, 3)); g.setIndex([...Array(n).keys()]); return g;
}
function wheels(b, zs, r, w, tw = .1) { for (const z of zs) for (const s of [-1, 1]) { b.pipe(r, tw, 0x17181a, s * (w / 2 - tw / 2 - .005), r, z, 'x', 20).pipe(r * .68, .012, 0xb9bec3, s * (w / 2 - .004), r, z, 'x', 16).pipe(r * .56, .014, 0x2a2d30, s * (w / 2 - .003), r, z, 'x', 16); for (let k = 0; k < 5; k++) b.put(BX, 0xc6cbd0, s * (w / 2 + .004), r + Math.sin(k * 1.2566) * r * .32, z + Math.cos(k * 1.2566) * r * .32, .012, r * .15, r * .66, 0, -k * 1.2566); b.pipe(r * .13, .024, 0xd6dade, s * (w / 2), r, z, 'x', 8); } }
const arch = (z, r) => [z, .125, r, 0, Math.PI];
function car(o) {
  const { L, W, H, belt, hood, trunk, roof, wr = .118, wz, tw = 1.05, bar = 0, taxi = 0, bed = 0 } = o, h = L / 2, a = wr + .022, paint = [], b = new Builder(7); b.surf = 7;
  const floor = .075; paint.push(profile([[-h + .03, floor], [wz[0] - a, floor], arch(wz[0], a).map((v, i) => i === 3 ? Math.PI : i === 4 ? 0 : v), [wz[0] + a, floor], [wz[1] - a, floor], arch(wz[1], a).map((v, i) => i === 3 ? Math.PI : i === 4 ? 0 : v), [wz[1] + a, floor], [h - .04, floor], [h, floor + .02, h, floor + .09], [h + .005, belt * .72, h - .05, belt * .84], [hood, belt], [trunk, belt + .012], [-h, belt - .005, -h, belt - .1]], W, .045, .25, belt * .55));
  // tavan ve direkler
  // kabin boyalıdır; yan camlar profilden küçük ama biraz geniş, ön-arka camlar dar ama biraz uzun: kalan şeritler direk olur
  const [r0, r1] = roof, mid = (r0 + r1) / 2, cab = (kx, top, wd, bv) => profile([[trunk + kx, belt - .01], [r0 + kx * .75, H - top], [mid, H + .018 - top, r1 - kx * .75, H - top], [hood - kx, belt - .01]], wd, bv, tw, belt);
  paint.push(cab(0, 0, W - .05, .035)); const side = cab(.062, .04, W - .034, .012), tq = 1 - .035 / (H - belt), ends = profile([[trunk - .022, belt - .005], [lerp(trunk, r0, tq) - .022, H - .035], [lerp(hood, r1, tq) + .022, H - .035], [hood + .022, belt - .005]], W - .13, .02, tw, belt);
  for (const s of [-1, 1]) { const y0 = belt + .01, y1 = H - .012, x0 = (W - .03) / 2, x1 = x0 * (1 - (H - belt) * tw), l = Math.hypot(x1 - x0, y1 - y0), m = new T.BoxGeometry(.012, l, .036); m.rotateZ(Math.atan2(x0 - x1, y1 - y0) * s); m.translate(s * (x0 + x1) / 2, (y0 + y1) / 2, mid - .02); m.deleteAttribute('uv'); paint.push(m); const mm = new T.SphereGeometry(.032, 10, 7); mm.scale(.95, .7, .6); mm.translate(s * (W / 2 + .02), belt + .055, hood - .085); mm.deleteAttribute('uv'); paint.push(mm); }
  b.raw(side, I, 0x0c141a, 0);
  b.raw(ends, I, 0x0c141a, 0); wheels(b, wz, wr, W);
  b.box(W * .8, .035, .02, 0x1b1d20, 0, floor + .005, h + .03).box(W * .8, .04, .02, 0x1b1d20, 0, floor + .01, -h - .03).box(W * .46, .05, .014, 0x111315, 0, belt * .5, h + .034).box(W * .4, .006, .02, 0xb9bec3, 0, belt * .5 + .022, h + .036).box(.15, .035, .012, 0xf4f4f0, 0, floor + .045, h + .042).box(.15, .035, .012, 0xf4f4f0, 0, belt * .52, -h - .038);
  for (const s of [-1, 1]) { b.bar(.13, .036, .04, 0xfdf6e0, s * (W / 2 - .115), belt * .7, h + .008); b.bar(.12, .036, .03, 0xc8141a, s * (W / 2 - .105), belt * .68, -h - .024); for (const z of [(hood + (r0 + r1) / 2) / 2 - .04, (trunk + (r0 + r1) / 2) / 2]) b.box(.012, .012, .06, 0xb9bec3, s * (W / 2 - .002), belt - .06, z - .05); b.box(.006, belt - .17, .006, 0x22262a, s * (W / 2 - .006), .13, (r0 + r1) / 2 - .02).box(.006, belt - .17, .006, 0x22262a, s * (W / 2 - .006), .13, hood - .06); }
  if (taxi) b.box(.2, .06, .09, 0x222222, 0, H + .014, (r0 + r1) / 2).bar(.18, .045, .095, 0xffd23a, 0, H + .02, (r0 + r1) / 2);
  if (bar) for (const s of [-1, 1]) b.pipe(.01, .6, 0xb9bec3, s * (W / 2 - .13), H + .03, (r0 + r1) / 2, 'z', 6);
  return { paint: paint, b, L };
}
function boxy(L, W, H, glass, bus) { // minibüs ve otobüs
  const h = L / 2, b = new Builder(8); b.surf = 7; const y0 = bus ? .1 : .085, wz = bus ? [-L * .29, L * .3] : [-L * .31, L * .33], wr = bus ? .165 : .125, a = wr + .02;
  const pts = bus ? [[-h, y0], [wz[0] - a, y0], [wz[0], y0 + .02, a, Math.PI, 0], [wz[0] + a, y0], [wz[1] - a, y0], [wz[1], y0 + .02, a, Math.PI, 0], [wz[1] + a, y0], [h - .02, y0], [h + .01, H * .3], [h, H * .8], [h - .03, H, h - .12, H], [-h + .08, H], [-h, H, -h, H - .08]] : [[-h, y0], [wz[0] - a, y0], [wz[0], .125, a, Math.PI, 0], [wz[0] + a, y0], [wz[1] - a, y0], [wz[1], .125, a, Math.PI, 0], [wz[1] + a, y0], [h - .03, y0], [h, y0 + .03, h, H * .38], [h - .16, H * .52], [h - .42, H * .97], [h - .47, H, h - .55, H], [-h + .06, H], [-h, H, -h, H - .06]];
  const body = profile(pts, W, bus ? .05 : .045, .08, H * .5), gb = (y, hh, z, len, s) => b.pane(.012, hh, len, s * (W / 2 - .004 - (y > H * .5 ? .012 : 0)), y, z, 0x0c141a, 0); wheels(b, wz, wr, W, bus ? .14 : .1);
  for (const s of [-1, 1]) { if (bus) for (let i = 0; i < 6; i++) gb(H * .46, H * .36, -h + .26 + i * (L - .34) / 6 + .12, (L - .34) / 6 - .035, s); else { gb(H * .54, H * .3, h - .62, .32, s); if (glass) gb(H * .54, H * .3, -.3, .9, s); } b.bar(.12, .05, .03, 0xfdf6e0, s * (W / 2 - .12), H * .24, h + .026); b.bar(.06, .13, .03, 0xc8141a, s * (W / 2 - .07), H * .3, -h - .03); b.box(.05, .13, .05, 0x17181a, s * (W / 2 + .05), H * .52, bus ? h - .02 : h - .4); }
  if (bus) b.pane(W * .88, H * .46, .012, 0, H * .36, h + .042, 0x0c141a, 0).box(W * .8, .1, .02, 0x15171a, 0, H * .86, h + .034).bar(W * .5, .06, .024, 0xffa928, 0, H * .88, h + .036).pane(W * .8, H * .3, .012, 0, H * .52, -h - .04, 0x0c141a, 0).box(W * .7, .06, L * .3, 0xe8eaec, 0, H - .01, -.2);
  else { const w = new T.BoxGeometry(W * .82, H * .46, .012); w.rotateX(-.52); b.put(w, 0x0c141a, 0, H * .77, h - .25, 1, 1, 1, 0, 0, 0, 0); }
  b.box(W * .94, .06, .03, 0x1b1d20, 0, y0, h + .024).box(W * .94, .06, .03, 0x1b1d20, 0, y0, -h - .026).box(.16, .036, .012, 0xf4f4f0, 0, y0 + .08, h + .043); return { paint: [body], b, L };
}
const CARS = {
  sedan: () => car({ L: 1.56, W: .62, H: .47, belt: .3, hood: .3, trunk: -.56, roof: [-.33, .06], wz: [-.48, .48] }),
  hatch: () => car({ L: 1.34, W: .6, H: .49, belt: .31, hood: .29, trunk: -.64, roof: [-.5, .03], wz: [-.42, .43] }),
  suv: () => car({ L: 1.56, W: .66, H: .57, belt: .37, hood: .33, trunk: -.73, roof: [-.61, .08], wr: .135, wz: [-.47, .5], bar: 1, tw: .8 }),
  taxi: () => car({ L: 1.56, W: .62, H: .48, belt: .3, hood: .3, trunk: -.57, roof: [-.34, .06], wz: [-.48, .48], taxi: 1 }),
  van: () => boxy(1.85, .68, .76, false, false), mini: () => boxy(1.95, .7, .78, true, false), bus: () => boxy(3.7, .86, 1.02, true, true),
};
export const PAINT = { sedan: [0xe9ebed, 0x1c1f24, 0x8d949b, 0x7a1520, 0x1f3a5f, 0xc9ccd0], hatch: [0xb3202c, 0xe9ebed, 0x2c5e8a, 0x4d5358, 0xd9d4c5], suv: [0x16191d, 0xe9ebed, 0x3a4a3f, 0x5b6167, 0x27364d], taxi: [0xf4b400], van: [0xf1f2f2, 0xdfe2e4], mini: [0xf1f2f2, 0x3f7fae], bus: [0xb8232f, 0x2f7d5b] };
export function makeCar(k) { const c = CARS[k](), ps = c.paint.map(g => { const q = new T.BufferGeometry(); q.setAttribute('position', g.attributes.position); q.setAttribute('normal', g.attributes.normal); q.setIndex(g.index ? g.index : [...Array(g.attributes.position.count).keys()]); return q; }); return { paint: mergeGeometries(ps), ...c.b.finish(true), L: c.L }; }

// ---------------- insanlar ----------------
/** Tek çizim çağrısında yürüyen kalabalık; kol ve bacaklar ekran kartında hareket eder */
export class Crowd {
  constructor(scene, n, extra) {
    const parts = [], add = (g, part, piv = 0, sw = 0) => { g.deleteAttribute('uv'); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); const c = g.attributes.position.count, a = new Float32Array(c * 3); for (let i = 0; i < c; i++) a.set([part, piv, sw], i * 3); g.setAttribute('aP', new T.BufferAttribute(a, 3)); parts.push(g); };
    const cap = (r, l, x, y, z, sx = 1, sz = 1) => { const g = new T.CapsuleGeometry(r, l, 2, 6); g.scale(sx, 1, sz); g.translate(x, y, z); return g; };
    // boy: 0.60 birim (~1.78 m)
    const torso = new T.CylinderGeometry(.068, .05, .19, 8, 1); torso.scale(1, 1, .6); torso.translate(0, .42, 0); add(torso, 1); const sh = new T.SphereGeometry(.069, 8, 4); sh.scale(1, .42, .62); sh.translate(0, .512, 0); add(sh, 1); const hip = new T.SphereGeometry(.054, 8, 4); hip.scale(1, .7, .7); hip.translate(0, .322, 0); add(hip, 2);
    add(cap(.02, .02, 0, .545, 0), 0); const head = new T.SphereGeometry(.037, 8, 7); head.scale(.88, 1.12, 1); head.translate(0, .59, .004); add(head, 0); const hair = new T.SphereGeometry(.0405, 8, 4, 0, Math.PI * 2, 0, Math.PI * .56); hair.scale(.92, 1.1, 1.02); hair.rotateX(-.35); hair.translate(0, .594, -.002); add(hair, 3);
    for (const s of [-1, 1]) { add(cap(.0215, .085, s * .079, .458, 0), 1, .505, -s); add(cap(.0165, .085, s * .083, .355, .006), 0, .505, -s * 1.12); add(cap(.0305, .12, s * .031, .25, 0), 2, .32, s); add(cap(.0235, .125, s * .031, .115, -.004), 2, .32, s * 1.02); const shoe = new T.BoxGeometry(.036, .026, .085); shoe.translate(s * .031, .018, .014); add(shoe, 4, .32, s * 1.02); }
    const skirt = new T.CylinderGeometry(.05, .088, .19, 10, 1, true); skirt.scale(1, 1, .75); skirt.translate(0, .245, 0); add(skirt, 5); const lh = cap(.032, .07, 0, .545, -.022, 1.05, .6); add(lh, 6);
    const bag = new T.BoxGeometry(.03, .075, .06); bag.translate(.108, .3, 0); add(bag, 7);
    const g = mergeGeometries(parts); const at = (nm, k, f) => { const a = new Float32Array(n * k); for (let i = 0; i < n; i++) a.set(f(i), i * k); g.setAttribute(nm, new T.InstancedBufferAttribute(a, k)); return g.attributes[nm]; };
    let s = 31; const r = () => (s = s * 16807 % 2147483647) / 2147483647, pick = l => { const c = new T.Color(l[Math.floor(r() * l.length)]); return [c.r, c.g, c.b]; };
    at('iS', 3, () => pick([0xf1f1ee, 0x2c3440, 0x7a8ea3, 0x8c3b35, 0x3e5a48, 0xc9b48a, 0x1d2126, 0x5b7ea6, 0xd8cfc0, 0xb56a4a])); at('iP', 3, () => pick([0x27303d, 0x2f4260, 0x46423d, 0x8a7a62, 0x1c1e21, 0x5d6570])); at('iK', 3, () => pick([0xe8b98f, 0xd9a47a, 0xb97f55, 0x8a5a3a, 0xf0c8a4])); at('iH', 3, () => pick([0x1d1512, 0x3a261a, 0x6b4526, 0x9a7442, 0x0f0f10, 0x77736e])); this.a = at('iA', 2, i => [0, (r() < .48 ? 1 : 0) + (r() < .3 ? 2 : 0)]);
    const m = new T.MeshStandardMaterial({ roughness: .8, envMapIntensity: .5, side: T.DoubleSide });
    m.onBeforeCompile = sh => { sh.vertexShader = `attribute vec3 aP, iS, iP, iK, iH; attribute vec2 iA; varying vec3 vCol;
      vec3 bend(vec3 p){ float a = sin(iA.x) * aP.z * .52, c = cos(a), s = sin(a), y = p.y - aP.y; float kn = aP.x == 2. || aP.x == 4. ? max(0., -sin(iA.x + 1.1) * sign(aP.z)) * smoothstep(.19,.05,p.y) * .07 : 0.; return vec3(p.x, aP.y + y*c - p.z*s, p.z*c + y*s*-1. - kn); }\n` + sh.vertexShader
      .replace('#include <begin_vertex>', `float ty = mod(iA.y, 2.), bg = step(1.5, iA.y); vec3 transformed = aP.z == 0. ? position : bend(position);
        if ((aP.x == 5. || aP.x == 6.) && ty < .5) transformed = vec3(0., .45, 0.); if (aP.x == 7. && bg < .5) transformed = vec3(0., .45, 0.); if (aP.x == 5.) transformed.z += sin(iA.x) * .012; transformed.y += abs(cos(iA.x)) * .012;
        vCol = aP.x == 0. ? iK : aP.x == 1. ? iS : aP.x == 2. ? (ty > .5 ? mix(iP, iK, .0) : iP) : aP.x == 3. || aP.x == 6. ? iH : aP.x == 4. ? vec3(.03) : aP.x == 5. ? iS * .8 : vec3(.12,.07,.04);`); sh.fragmentShader = 'varying vec3 vCol;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vCol;'); extra?.(sh); };
    this.m = new T.InstancedMesh(g, m, n); this.m.frustumCulled = false; this.m.receiveShadow = true; scene.add(this.m);
  }
  set(i, mat, phase) { this.m.setMatrixAt(i, mat); this.a.array[i * 2] = phase; }
  done() { this.m.instanceMatrix.needsUpdate = true; this.a.needsUpdate = true; }
}
