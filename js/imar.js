// Yeni Mahalle: oyuncu kendi yolunu çizer, bölgeleri ve hizmetleri yerleştirir; binalar talebe göre kendiliğinden büyür.
// Ayrıca şehre giren rakip patronların binaları (rakipler).
import * as T from 'three';
import { Builder } from './build.js?v=31';
import { home } from './buildings.js?v=31';
import { tl, fmt } from './data.js?v=31';

const N = 12, C = 5, X0 = 84, Z0 = 42.7, GJ = 2, NN = N * N; // giriş yolu: 2. satır, şehrin z = 25.2 yoluna bağlanır
const cx = i => X0 + (i - 5.5) * C, cz = j => Z0 + (j - 5.5) * C, at = (i, j) => j * N + i, DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ic = (i, j) => i >= 0 && j >= 0 && i < N && j < N;
/** simge, ad, en düşük ücret, gelirin kaç saniyesi, gereken nüfus */
const ARAC = { y: ['🛣️', 'Yol', 60, 1], k: ['🏠', 'Konut', 120, 2], t: ['🏪', 'Ticaret', 200, 3], s: ['🏭', 'Sanayi', 300, 4], p: ['🌳', 'Park', 400, 5], e: ['💨', 'Elektrik', 900, 10], u: ['🚰', 'Su', 700, 8], o: ['🏫', 'Okul', 2500, 20, 60], f: ['🚒', 'İtfaiye', 3000, 22, 150], h: ['🏥', 'Hastane', 4000, 30, 300], d: ['⚽', 'Spor sahası', 9000, 60, 700] };
const KP = [0, 24, 70, 160], TJ = [0, 10, 30, 70], SJ = [0, 18, 45, 90], ASAMA = [[0, 'Boş arazi'], [40, 'Köy'], [300, 'Belde'], [900, 'Kasaba'], [2000, 'İlçe'], [3800, 'Şehir'], [6500, 'Metropol']];
const DUVAR = [[0xf0e0c4, 0xffffff, 0x5f93b4], [0xd98f6a, 0xfff0d8, 0x6f9db5], [0xc7d3da, 0x3d5a73, 0x4f8fb8], [0xf3cf9b, 0xffffff, 0x6aa4bd], [0xa9c0a6, 0xf4f1e6, 0x5b8fa8], [0xe7b8a2, 0xfaf3e3, 0x5f93b4]];

function agac(b, x, z, s, k) { b.tree(x, .06, z, s, k); }
/** Bir hücrenin binası. n: 0-1 arası hücreye özgü sayı üreteci */
function bina(b, tip, l, x, z, n) {
  const [wall, trim, glass] = DUVAR[Math.floor(n(1) * 6)], k = Math.floor(n(2) * 60); b.box(4.7, .07, 4.7, tip === 's' ? 0xb9bfc4 : tip === 't' ? 0xd2d3d4 : 0x8fc863, x, 0, z);
  if (tip === 'k') {
    if (l === 1) { home(b, x - .2, z - .2, k); b.bush(x + 1.9, .06, z + 1.9, .8, 0xff6f91); }
    else { const f = l === 2 ? 4 + k % 2 : 9 + k % 5, w = l === 2 ? 3.7 : 3.4; b.mass(w, f * .92, w, x - .1, .07, z - .1, { wall, trim, glass, floors: f, cols: 3, colsD: 3, band: k % 2 === 0, sill: l === 2 }).roofKit(w + .1, w + .1, .07 + f * .92, x - .1, z - .1, { c: trim, solar: k % 3 === 0 }); for (let q = 1; q < f; q++) b.balcony(1, x - .1 + (q % 2 ? .9 : -.9), .07 + q * .92, z - .1 + w / 2, 'z', { glass: k % 2, c: trim }); agac(b, x + 2, z + 2, .55, k % 4); }
  } else if (tip === 't') {
    const c = [0xb3352c, 0x2b6a94, 0xc98a24, 0x3f7a4d, 0x7a3f8a][k % 5];
    if (l === 1) b.mass(4.1, 1.5, 3.2, x, .07, z - .5, { wall, trim, glass, floors: 1, cols: 3, all: true }).awning(4, c, 0xf4efe4, x, 1.1, z + 1.1, 'z', .8).box(3, .55, .12, c, x, 1.65, z + 1.05).ac(x - 1, 1.6, z - 1, .8);
    else if (l === 2) b.mass(4.3, 3.3, 3.9, x, .07, z - .2, { wall: 0xe9edf0, trim, glass, floors: 3, cols: 4, colsD: 3, all: true, band: true }).box(4.4, .5, .14, c, x, 1.05, z + 1.82).roofKit(4.3, 3.9, 3.37, x, z - .2, { c: trim });
    else { const f = 11 + k % 5; b.mass(3.7, f * .9, 3.7, x, .07, z, { wall: [0x31506b, 0x3c4653, 0x5a6f7c][k % 3], trim: 0xdfe8ef, glass: 0x59a5d0, floors: f, cols: 4, colsD: 4, all: true, band: true }).box(3.9, .3, 3.9, c, x, .07 + f * .9, z).cyl(.03, .05, 2, 0xdddddd, x, f * .9, z); }
  } else if (tip === 's') {
    b.mass(4.2, 1.9, 3.3, x, .07, z - .5, { wall: [0xb9bfc4, 0xc97b5a, 0xa7aeb5][k % 3], trim: 0x5c6770, glass, floors: 1, cols: 3 }); for (let q = 0; q < 2; q++) b.roof(2.1, .8, 3.5, 0x6d5a50, x - 1.05 + q * 2.1, 1.97, z - .5);
    if (l > 1) b.cyl(.2, .27, 4.2, 0xb5533c, x + 1.6, .07, z + 1.6, 14).cyl(.22, .22, .5, 0xf4efe4, x + 1.6, 3.4, z + 1.6, 14).cyl(.55, .55, 1.5, 0xdfe4e7, x - 1.4, .07, z + 1.7, 16).dome(.55, 0xc4ccd2, x - 1.4, 1.57, z + 1.7, .5);
    if (l > 2) b.cyl(.2, .27, 5, 0xb5533c, x + .8, .07, z + 1.8, 14).cyl(.55, .55, 2, 0xdfe4e7, x - .2, .07, z + 1.7, 16).pipe(.08, 2.4, 0xe3a72a, x - .2, 2.2, z + 1.2, 'x');
  } else if (tip === 'p') { b.box(.8, .02, 4.6, 0xe8d6b0, x, .07, z).box(4.6, .02, .8, 0xe8d6b0, x, .07, z).cyl(.75, .8, .25, 0xf2ede2, x, .07, z, 20).cyl(.64, .64, .03, 0x5bc8e8, x, .3, z, 20); for (const [u, v] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) agac(b, x + u, z + v, .75 + n(u + 5) * .3, Math.floor(n(v + 9) * 5)); b.bush(x + .9, .07, z + 2, .8, 0xffd23f); }
  else if (tip === 'o') b.mass(4.3, 2.3, 2.6, x, .07, z - .9, { wall: 0xe8b45c, trim: 0xffffff, glass, floors: 2, cols: 5, colsD: 2 }).box(4.5, .16, 2.8, 0xb5583a, x, 2.37, z - .9).box(4.4, .02, 1.7, 0xc97b5a, x, .07, z + 1.4).cyl(.03, .04, 2.6, 0xdddddd, x - 1.8, .07, z + 1.2).box(.8, .45, .03, 0xd52c33, x - 1.38, 2.2, z + 1.2);
  else if (tip === 'f') b.mass(4.2, 2.1, 3, x, .07, z - .7, { wall: 0xb3352c, trim: 0xf4efe4, glass, floors: 2, cols: 2, colsD: 2 }).box(1.5, 1.2, .1, 0xe9edf0, x - 1, .07, z + .83).box(1.5, 1.2, .1, 0xe9edf0, x + 1, .07, z + .83).box(1, 3.6, 1, 0x9c2f22, x + 1.5, .07, z - 1.5).box(.75, .55, 1.5, 0xd52c33, x - 1, .15, z + 1.7).box(.7, .2, .3, 0x9fd0e6, x - 1, .7, z + 2.2);
  else if (tip === 'h') { b.mass(4.2, 4.1, 3, x, .07, z - .6, { wall: 0xf7f9fa, trim: 0x8fb6c4, glass, floors: 4, cols: 4, colsD: 2, band: true }).box(4.3, .14, 3.1, 0xe3e8ea, x, 4.17, z - .6).cyl(1.1, 1.1, .05, 0x3d5a73, x, 4.31, z - .6, 22).box(1.6, 1.3, .12, 0xffffff, x, 3.1, z + .96); for (const q of [-.32, .32]) b.box(.2, .95, .1, 0xd52c33, x + q, 3.28, z + 1.05); b.box(.5, .2, .1, 0xd52c33, x, 3.65, z + 1.05).box(1.7, .9, 1, 0xffffff, x + 1.2, .07, z + 1.6); }
  else if (tip === 'e') b.cyl(.13, .26, 7.2, 0xf2f4f5, x, .07, z, 16).box(.45, .4, 1, 0xe6eaec, x, 7.1, z + .1).box(1.2, .8, .9, 0xb9bfc4, x + 1.4, .07, z + 1.4);
  else if (tip === 'u') { for (const [u, v] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) b.cyl(.07, .09, 3.6, 0x8a949c, x + u, .07, z + v, 8); b.cyl(1.35, 1.35, 1.7, 0x3f8fb8, x, 3.5, z, 22).cyl(.05, 1.5, .8, 0x2b6a94, x, 5.2, z, 22).cyl(.12, .12, 3.5, 0x8a949c, x, .07, z, 8); }
  else if (tip === 'd') { b.box(4.2, .03, 2.9, 0x3f9a4a, x, .07, z - .4).box(.05, .01, 2.9, 0xffffff, x, .1, z - .4).torus(.5, .025, 0xffffff, x, .11, z - .4, Math.PI / 2); for (let q = 0; q < 3; q++) b.box(4.2, .3, .35, [0xb3352c, 0xf4efe4, 0xb3352c][q], x, .07 + q * .3, z + 1.3 + q * .35); for (const [u, v] of [[-2.2, -2], [2.2, -2]]) b.cyl(.04, .06, 3, 0xb9bfc4, x + u, .07, z + v, 8).bar(.6, .25, .08, 0xfff0c4, x + u, 3, z + v); }
}

export function imar({ w, g, x, base, toast, play, modal, open }) {
  const yeni = () => { const c = Array(NN).fill('.'); for (let i = 0; i < 4; i++) c[at(i, GJ)] = 'y'; return { il: g.S[11], c, l: Array(NN).fill(0), a: [1, 1, 0, 0, 0, 0, 0, 0, 0], v: 10, r: 0 }; };
  const S = () => { const m = g.meta.imar; return m && m.il === g.S[11] && m.c?.length === NN ? m : g.meta.imar = yeni(); };
  let s = S(), acik = false, arac = 'k', son = '', simT = 0, uiT = 0, D = { nuf: 0, is: 0, mut: 50, gelir: 0, tk: 1, tt: 0, ts: 0, uyari: '' }, kilit = 0;
  const ucret = k => Math.max(ARAC[k][2], base() * ARAC[k][3]), yolMu = (i, j) => ic(i, j) ? s.c[at(i, j)] === 'y' : j === GJ && i < 0 && i > -5, parsel = (i, j) => (i >> 2) + 3 * (j >> 2);
  const kok = new T.Group(); w.scene.add(kok); let yolM = null; const binaM = Array(9).fill(null), kanat = [];
  const at2 = m => { if (!m) return; kok.remove(m); m.traverse(o => o.geometry?.dispose()); };
  { const b = new Builder(3); b.slab(63, 63, 3, 0xb9bfc4, X0, -3.12, Z0, 2).slab(61.5, 61.5, .5, 0x8bc65c, X0, -.52, Z0, 1.6).slab(23, 5.2, 1.2, 0x8bc65c, 43, -1.24, 25.2, .2); kok.add(w.model(b.finish())); }
  const izgara = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35 })); { const p = []; for (let q = 0; q <= N; q++) { const u = X0 - 30 + q * C, v = Z0 - 30 + q * C; p.push(u, .1, Z0 - 30, u, .1, Z0 + 30, X0 - 30, .1, v, X0 + 30, .1, v); } izgara.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); } izgara.visible = false; kok.add(izgara);
  const boyaM = new T.InstancedMesh(new T.PlaneGeometry(4.8, 4.8).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: .5, depthWrite: false }), NN), O = new T.Object3D(), K = new T.Color(); boyaM.frustumCulled = false; boyaM.renderOrder = 5; kok.add(boyaM);
  const pal = new Builder(4); for (let q = 0; q < 3; q++) { const a = q * 2.0944; pal.put(new T.BoxGeometry(1, 1, 1), 0xf7f9fa, -Math.sin(a) * 1.25, Math.cos(a) * 1.25, 0, .17, 2.5, .05, 0, 0, a); } pal.ball(.17, 0xdfe4e7, 0, 0, .05); const palG = pal.finish().solid;

  function cizYol() {
    at2(yolM); const b = new Builder(8);
    for (let i = -4; i < N; i++) for (let j = 0; j < N; j++) { if (!yolMu(i, j)) continue; const u = cx(i), v = cz(j), k = DIR.map(([p, q]) => yolMu(i + p, j + q) || (i === -4 && p < 0)), n = k.filter(Boolean).length;
      b.box(5, .06, 5, 0x565c66, u, 0, v); DIR.forEach(([p, q], d) => { if (!k[d]) b.box(p ? .8 : 5, .11, q ? .8 : 5, 0xd2d3d4, u + p * 2.1, 0, v + q * 2.1); else for (const t of [1, 2.1]) b.box(p ? .6 : .1, .012, q ? .6 : .1, 0xf5f1e2, u + p * t, .06, v + q * t); if (n > 2 && k[d]) for (let t = -2; t <= 2; t++) b.box(p ? .7 : .22, .013, q ? .7 : .22, 0xf5f1e2, u + p * 1.55 + (q ? t * .5 : 0), .061, v + q * 1.55 + (p ? t * .5 : 0)); });
      for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.box(.8, .112, .8, 0xd2d3d4, u + p * 2.1, 0, v + q * 2.1); if ((i + j) % 2 === 0) b.lamp(u - 2.2, .1, v - 2.2, 2.4); }
    yolM = w.model(b.finish()); kok.add(yolM); w.shadowDirty = true;
  }
  function cizBina(q) {
    at2(binaM[q]); binaM[q] = null; for (let t = kanat.length - 1; t >= 0; t--) if (kanat[t].q === q) { kok.remove(kanat[t].m); kanat.splice(t, 1); }
    const b = new Builder(5); let say = 0; for (let j = (q / 3 | 0) * 4, J = j + 4; j < J; j++) for (let i = (q % 3) * 4, I = i + 4; i < I; i++) { const z = at(i, j), t = s.c[z], l = s.l[z]; if (t === '.' || t === 'y' || 'kts'.includes(t) && !l) continue; say++; b.seed = (z + 3) * 7919; const n = k => Math.abs(Math.sin((z + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1; bina(b, t, l, cx(i), cz(j), n); if (t === 'e') { const m = new T.Mesh(palG, w.mat); m.position.set(cx(i), 7.3, cz(j) + .68); m.castShadow = true; kok.add(m); kanat.push({ q, m }); } }
    if (say) { const f = b.finish(); binaM[q] = w.model(f); kok.add(binaM[q]); w.forest.lots.set('imar' + q, { l: f.plants || b.plants, x: 0, y: 0, z: 0 }); } else w.forest.lots.delete('imar' + q); w.forestDirty = w.shadowDirty = true;
  }
  function cizBoya() { const R = { k: 0x4fd06a, t: 0x3b9cff, s: 0xffc53d }; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const z = at(i, j), t = s.c[z], ac = s.a[parsel(i, j)], go = !ac || R[t] && !s.l[z]; O.position.set(cx(i), .12, cz(j)); O.scale.setScalar(go ? 1 : 0); O.updateMatrix(); boyaM.setMatrixAt(z, O.matrix); boyaM.setColorAt(z, K.set(ac ? R[t] || 0xffffff : 0x1b2a38)); } boyaM.instanceMatrix.needsUpdate = true; boyaM.instanceColor.needsUpdate = true; }
  const hepsi = () => { cizYol(); for (let q = 0; q < 9; q++) cizBina(q); cizBoya(); };

  // ---------- arabalar ----------
  const CN = 12, arabaM = w.carMesh.sedan.map(m => { const q = new T.InstancedMesh(m.geometry, m.material, CN); q.frustumCulled = false; kok.add(q); return q; }), araba = Array.from({ length: CN }, (_, i) => { arabaM[0].setColorAt(i, K.set([0xc23b32, 0xf2f4f5, 0x1f6fb5, 0x22282d, 0xe3a72a, 0x8a949c][i % 6])); return { i: -4, j: GJ, a: [1, 0], b: [1, 0], t: -i * .9, v: .55 + Math.random() * .25 }; });
  const P = new T.Vector3(), Qn = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), MM = new T.Matrix4(), ONE = new T.Vector3(1, 1, 1), L = .78;
  function surArabalar(dt) {
    const sayi = clamp(2 + Math.floor(D.nuf / 120), 2, CN); araba.forEach((c, n) => {
      if (n >= sayi) { for (const m of arabaM) m.setMatrixAt(n, MM.makeScale(0, 0, 0)); return; } c.t += dt * c.v;
      if (c.t >= 1 || !yolMu(c.i, c.j)) { if (!yolMu(c.i, c.j)) { c.i = -4; c.j = GJ; c.b = [1, 0]; } else { c.i += c.b[0]; c.j += c.b[1]; } c.t = Math.max(0, c.t - 1); c.a = c.b; const y = DIR.filter(([p, q]) => yolMu(c.i + p, c.j + q) && !(p === -c.a[0] && q === -c.a[1])); c.b = y.length ? y[Math.floor(Math.random() * y.length)] : [-c.a[0], -c.a[1]]; if (!yolMu(c.i, c.j)) { c.i = -4; c.j = GJ; c.a = c.b = [1, 0]; } }
      const t = Math.max(0, c.t), X = cx(c.i), Z = cz(c.j), [p, q] = c.a, [r, o] = c.b, ax = X - p * 2.5 - q * L, az = Z - q * 2.5 + p * L, bx = X + r * 2.5 - o * L, bz = Z + o * 2.5 + r * L, u = p === -r && q === -o, mx = u ? X + p * 1.6 : p === r ? (ax + bx) / 2 : X - (q + o) * L, mz = u ? Z + q * 1.6 : q === o ? (az + bz) / 2 : Z + (p + r) * L;
      const e = 1 - t, px = e * e * ax + 2 * e * t * mx + t * t * bx, pz = e * e * az + 2 * e * t * mz + t * t * bz, dx = e * (mx - ax) + t * (bx - mx), dz = e * (mz - az) + t * (bz - mz); MM.compose(P.set(px, .075, pz), Qn.setFromAxisAngle(UP, Math.atan2(dx, dz)), ONE); for (const m of arabaM) m.setMatrixAt(n, MM); });
    for (const m of arabaM) m.instanceMatrix.needsUpdate = true;
  }

  // ---------- benzetim ----------
  function adim(buyu = true) {
    const bag = new Set(), sira = [[0, GJ]]; if (yolMu(0, GJ)) bag.add(at(0, GJ)); else sira.length = 0; while (sira.length) { const [i, j] = sira.pop(); for (const [p, q] of DIR) { const u = i + p, v = j + q; if (ic(u, v) && yolMu(u, v) && !bag.has(at(u, v))) { bag.add(at(u, v)); sira.push([u, v]); } } }
    const Y = {}, bolge = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const t = s.c[at(i, j)]; if (t === '.' || t === 'y') continue; const b = DIR.some(([p, q]) => ic(i + p, j + q) && bag.has(at(i + p, j + q))); if ('kts'.includes(t)) bolge.push({ i, j, t, b, z: at(i, j) }); else if (b) (Y[t] ||= []).push([i, j]); }
    const yakin = (t, q, r) => (Y[t] || []).some(([i, j]) => Math.hypot(i - q.i, j - q.j) <= r), san = bolge.filter(q => q.t === 's' && s.l[q.z]); let nuf = 0, ti = 0, si = 0, kul = 0, puan = 0, kn = 0;
    for (const q of bolge) { const l = s.l[q.z]; kul += l; if (q.t === 'k') { nuf += KP[l]; if (l) { kn++; q.hz = +yakin('p', q, 2.6) * 12 + +yakin('o', q, 4.5) * 11 + +yakin('h', q, 5.5) * 10 + +yakin('f', q, 5.5) * 7 + +yakin('d', q, 6) * 7; puan += q.hz - (san.some(u => Math.hypot(u.i - q.i, u.j - q.j) < 2.3) ? 16 : 0); } } else if (q.t === 't') ti += TJ[l]; else si += SJ[l]; }
    const el = (Y.e?.length || 0) * 34, su = (Y.u?.length || 0) * 34, is = ti + si, az = nuf ? clamp(1 - is / (nuf * .55), 0, 1) : 0, kesik = kul > el || kul > su; D.mut = Math.round(clamp(52 + (kn ? puan / kn : 0) - (s.v - 10) * 2.4 - az * 18 - (kul > 6 && kesik ? 15 : 0), 5, 100));
    D.nuf = nuf; D.is = is; D.tk = clamp((is * 1.5 + 60 - nuf) / Math.max(70, nuf * .25), -1, 1) * (D.mut < 35 ? .3 : 1); D.tt = clamp((nuf * .24 + 8 - ti) / Math.max(24, nuf * .1), -1, 1); D.ts = clamp((nuf * .34 + 14 - si) / Math.max(24, nuf * .12), -1, 1); D.gelir = nuf * (s.v / 10) * .05 + base() * nuf / 9000 * (s.v / 10);
    const kopuk = bolge.filter(q => !q.b).length; D.uyari = kopuk ? `${kopuk} bölgenin yol bağlantısı yok` : kul >= el && kul > 2 ? 'Elektrik yetmiyor' : kul >= su && kul > 2 ? 'Su yetmiyor' : D.mut < 40 ? 'Halk mutsuz: park, okul ve hastane kur' : D.tk > .5 && !bolge.some(q => q.t === 'k' && !s.l[q.z]) ? 'Yeni konut bölgesi gerekli' : D.ts > .5 ? 'Sanayi bölgesi gerekli' : D.tt > .5 ? 'Ticaret bölgesi gerekli' : 'Mahalle iyi gidiyor';
    if (!buyu) return; const aday = bolge.filter(q => { const l = s.l[q.z], t = q.t === 'k' ? D.tk : q.t === 't' ? D.tt : D.ts; if (!q.b || l > 2 || t < .06 || Math.random() > .35 + t * .65) return false; if (l === 1 && (kul >= el || kul >= su || D.mut < 38)) return false; return l < 2 || D.mut > 58 && nuf > 200; }); const deg = new Set();
    for (let k = 0; k < 2 && aday.length; k++) { const q = aday.splice(Math.floor(Math.random() * aday.length), 1)[0]; s.l[q.z]++; deg.add(parsel(q.i, q.j)); } for (const q of bolge) if (!q.b && s.l[q.z] && Math.random() < .2) { s.l[q.z]--; deg.add(parsel(q.i, q.j)); } for (const q of deg) cizBina(q); if (deg.size) { cizBoya(); if (acik) play('build'); }
    const m = ASAMA.filter(q => nuf >= q[0]).length - 1; if (m > s.r) { s.r = m; const o = Math.max(1000 * 4 ** m, base() * 120); x.add_money(o); play('star'); toast(`Mahallen büyüdü: ${ASAMA[m][1]}! +${tl(o)}`, true); g.save(); }
  }

  // ---------- arayüz ----------
  const st = document.createElement('style'); st.textContent = `#imar{position:absolute;inset:0;pointer-events:none;z-index:6;display:flex;flex-direction:column;justify-content:space-between;align-items:center}#imar[hidden]{display:none}#imar>*{pointer-events:auto}.imU{margin:calc(var(--st) + 8px) 8px 0;background:var(--navy);color:#fff;border-radius:16px;padding:9px 13px;max-width:min(720px,calc(100% - 16px));box-shadow:0 4px 0 #0003}.imU div{display:flex;flex-wrap:wrap;gap:4px 15px;align-items:center;font-size:14px;font-weight:700}.imU small{display:block;color:#ffd98a;font-size:13px;margin-top:4px}.imU b{font-size:16px}.imU button{background:#25415e;color:#fff;border-radius:8px;width:30px;height:30px;font-size:17px}.imT{display:inline-flex;gap:4px;align-items:flex-end;height:24px}.imT span{width:13px;height:24px;border-radius:3px;background:#ffffff22;display:flex;align-items:flex-end;overflow:hidden}.imT i{display:block;width:100%}.imA{display:flex;gap:6px;overflow-x:auto;max-width:100%;box-sizing:border-box;padding:9px 9px calc(11px + var(--sb));background:var(--navy);border-radius:18px 18px 0 0;scrollbar-width:none}.imA button{flex:0 0 auto;min-width:72px;background:#25415e;color:#fff;border-radius:12px;padding:5px 7px 7px;font-size:12px;font-weight:700;line-height:1.2}.imA button i{display:block;font-style:normal;font-size:22px}.imA button small{display:block;color:#b9d3ea;font-size:11px}.imA .on{background:var(--gold);color:#4b2e00}.imA .on small{color:#4b2e00}.imA .yok{opacity:.5}.imarda :is(#hud,#bar,#tools,#mission,#tags,#sheet,#olay,#vakit){display:none!important}#tools #imarAc{background:#7a4b00;color:#ffe7a8}`; document.head.append(st);
  const kutu = document.createElement('div'); kutu.id = 'imar'; kutu.hidden = true; kutu.innerHTML = '<div class="imU"></div><div class="imA"></div>'; document.body.append(kutu); const [ust, alt] = kutu.children; let altS = '';
  let bas = 0, ustS = ''; kutu.addEventListener('pointerdown', () => { bas = Date.now(); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (bas) setTimeout(() => { bas = 0; }, 60); });
  function ui(zorla = true) {
    if (!zorla && bas && Date.now() - bas < 4000) return; // basılan düğme yeniden çizilmesin
    const cub = (v, c, t) => `<span title="${t} talebi"><i style="height:${Math.max(6, (v + 1) * 50)}%;background:${c}"></i></span>`, h = `<div><b>${ASAMA[s.r][1]}</b><span>👥 ${fmt(D.nuf)}</span><span>💼 ${fmt(D.is)}</span><span>${D.mut > 60 ? '😀' : D.mut > 40 ? '😐' : '😟'} %${D.mut}</span><span>₺ +${tl(D.gelir)}/sn</span><span class="imT">${cub(D.tk, '#4fd06a', 'Konut')}${cub(D.tt, '#3b9cff', 'Ticaret')}${cub(D.ts, '#ffc53d', 'Sanayi')}</span><span>Vergi <button data-v="-1">−</button> %${s.v} <button data-v="1">+</button></span><span>Kasa ${tl(g.S[1])}</span></div><small>${D.uyari}</small>`; if (ustS !== h) ust.innerHTML = ustS = h;
    const a = `<button data-k="cik"><i>✕</i>Çık</button><button data-k="gez" class="${arac === 'gez' ? 'on' : ''}"><i>✋</i>Gez</button>` + Object.entries(ARAC).map(([k, q]) => { const kl = (q[4] || 0) > D.nuf; return `<button data-k="${k}" class="${arac === k ? 'on' : ''} ${kl || ucret(k) > g.S[1] ? 'yok' : ''}"><i>${kl ? '🔒' : q[0]}</i>${q[1]}<small>${kl ? `${q[4]} nüfus` : tl(ucret(k))}</small></button>`; }).join('') + `<button data-k="x" class="${arac === 'x' ? 'on' : ''}"><i>🧨</i>Yık</button>`; if (a !== altS) { const sc = alt.scrollLeft; alt.innerHTML = altS = a; alt.scrollLeft = sc; }
  }
  const sec = k => { arac = k; w.boya = k === 'gez' ? null : boya; son = ''; ui(); };
  alt.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; if (k === 'cik') return kapat(); if (ARAC[k]?.[4] > D.nuf) return toast(`${ARAC[k][1]} için ${ARAC[k][4]} nüfus gerekli`); play('tap'); sec(k); };
  ust.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return; s.v = clamp(s.v + +v, 1, 20); adim(false); ui(); };
  function uygula(i, j, dokun) {
    const z = at(i, j), t = s.c[z], q = parsel(i, j); if (!s.a[q]) { if (dokun) { const n = s.a.reduce((a, b) => a + b, 0) - 2, c = Math.max(6000 * 3 ** n, base() * 80 * (n + 1)); modal(`<div class="e">🗺️</div><h2>Yeni arazi</h2><p>Mahallene 4×4 hücrelik yer açılır.</p>`, [[`Satın al: ${tl(c)}`, () => { if (!x.spend(c)) { play('no'); return toast('Kasada yeterli para yok'); } s.a[q] = 1; play('star'); cizBoya(); g.save(); ui(); }, 'gold'], ['Vazgeç', null, 'dark']]); } return; }
    if (arac === 'x') { if (t === '.' || i === 0 && j === GJ) return; s.c[z] = '.'; s.l[z] = 0; } else { if (t === arac || t !== '.' && !('kts'.includes(t) && !s.l[z])) return; if (!x.spend(ucret(arac))) { if (Date.now() - kilit > 2500) { kilit = Date.now(); play('no'); toast('Kasada yeterli para yok'); } return; } s.c[z] = arac; play('tap'); }
    if (t === 'y' || arac === 'y') cizYol(); cizBina(q); cizBoya(); adim(false); ui();
  }
  function boya(px, py, dokun) { const p = w.yer(px, py), i = Math.floor((p.x - X0 + 30) / C), j = Math.floor((p.z - Z0 + 30) / C); if (!ic(i, j)) return; const o = son; if (!dokun && o === i + ',' + j) return; son = i + ',' + j; if (!dokun && o) { const [u, v] = o.split(',').map(Number), n = Math.max(Math.abs(i - u), Math.abs(j - v)); for (let k = 1; k < n; k++) uygula(Math.round(u + (i - u) * k / n), Math.round(v + (j - v) * k / n)); } uygula(i, j, dokun); if (dokun) son = ''; }
  addEventListener('pointerup', () => { son = ''; });
  // kilitli arazide, mahalle dışında ya da para yetmeyince sürüklemek haritayı kaydırır
  w.boyanir = (px, py) => { const p = w.yer(px, py), i = Math.floor((p.x - X0 + 30) / C), j = Math.floor((p.z - Z0 + 30) / C); return ic(i, j) && !!s.a[parsel(i, j)] && (arac === 'x' || ucret(arac) <= g.S[1]); };
  const YER = { x: X0, z: Z0, r: 32 };
  function ac() { open(null); acik = true; kutu.hidden = false; document.body.classList.add('imarda'); w.siteView = true; w.anchor = YER; Object.assign(w.cam, { tx: X0 - 6, tz: Z0 - 8, tdist: w.w < w.h ? 105 : 78, ttilt: .14, taz: .78, vx: 0, vz: 0 }); izgara.visible = boyaM.visible = true; adim(false); sec('gez'); if (!s.gor) { s.gor = 1; toast('Alttan Yol ya da Konut seç, sonra haritada yerine dokun.', true); } }
  function kapat() { acik = false; kutu.hidden = true; document.body.classList.remove('imarda'); w.boya = null; izgara.visible = boyaM.visible = false; g.save(); w.overview(); }
  const dug = document.getElementById('imarAc'); if (dug) dug.onclick = ac;
  hepsi(); adim(false); boyaM.visible = false;
  return {
    ac, kapat, adim, D, get s() { return s; }, hepsi,
    tick(dt) {
      const y = S(); if (y !== s) { s = y; hepsi(); adim(false); } if (D.gelir > 0) x.add_money(D.gelir * dt); simT += dt; if (simT > 2.2) { simT = 0; adim(); } surArabalar(dt); for (const k of kanat) k.m.rotation.z -= dt * 1.5;
      w.golgeMerkez(w.cam.x > 50 && w.cam.z > 6 ? X0 : 0, w.cam.x > 50 && w.cam.z > 6 ? Z0 : 0); if (acik) { if (w.anchor !== YER) { acik = false; kutu.hidden = true; document.body.classList.remove('imarda'); w.boya = null; izgara.visible = boyaM.visible = false; } else if ((uiT += dt) > .5) { uiT = 0; ui(false); } }
    },
  };
}

// ---------- şehre giren rakipler ----------
const RK = [['KARAHAN', 'Kudret Karahan', 0x7a1f1f, '#7a1f1f', 15], ['ALTINOK', 'Nilgün Altınok', 0x1f4f7a, '#1f4f7a', 50], ['ÇELİKEL', 'Demir Çelikel', 0x4a5560, '#37424d', 110], ['VARLI', 'Leyla Varlı', 0x6a2f7a, '#6a2f7a', 200], ['SARRAF', 'Vedat Sarraf', 0x1f6a4a, '#1f6a4a', 320]], RP = [[-25.2, 49.6], [-12.6, 49.6], [0, 49.6], [12.6, 49.6], [45.2, 12.6]];
export function rakipler({ w, g, x, base, toast, play, modal }) {
  const obj = Array(5).fill(null), S = () => { const m = g.meta.rv; return m && m.il === g.S[11] ? m : g.meta.rv = { il: g.S[11], d: RK.map(() => ({ d: 0, k: 0, t: 0 })) }; }; let s = S(), yavas = 0;
  function ciz(i) {
    if (obj[i]) { w.scene.remove(obj[i]); obj[i].traverse(m => m.geometry?.dispose()); obj[i] = null; } const q = s.d[i]; w.shadowDirty = true; if (!q.d) return; const [ad, , renk, css] = RK[i], ben = q.d === 2, f = 2 + q.k * 2, b = new Builder(60 + i), c = ben ? 0xf2bb3f : renk;
    b.slab(9.6, 9.6, .5, 0xc9ccd0, 0, -.4, 0, .9).slab(8.6, 8.6, .12, 0xe3d9c6, 0, 0, 0, .7).mass(6.4, f * .95, 5, 0, .12, -.8, { wall: [0xe9edf0, 0xf0e0c4, 0xd9e2e8, 0xf3e6ee, 0xe3ece2][i], trim: c, glass: 0x5f93b4, floors: f, cols: 5, colsD: 4, band: true }).box(6.7, .35, 5.3, c, 0, .12 + f * .95, -.8).roofKit(6.4, 5, .47 + f * .95, 0, -.8, { c }).awning(6, c, 0xf4efe4, 0, 1.05, 1.7, 'z', 1);
    for (const u of [-3.6, 3.6]) b.cyl(.04, .05, 4, 0xdfe4e7, u, .1, 3.4).box(1, .6, .03, c, u + .5, 3.4, 3.4); if (!ben) b.box(.5, 1.1, .5, 0x22282d, 2.6, .12, 3).ball(.2, 0xe0b090, 2.6, 1.45, 3, 1, 1);
    const m = w.model({ ...b.finish(), signs: [{ text: ben ? 'PATRON' : ad, w: 5, h: 1, x: 0, y: f * .95 - .1, z: 1.78, axis: 'z', bg: ben ? '#b57a00' : css, fg: '#ffffff' }] }); m.position.set(RP[i][0], .05, RP[i][1]); w.scene.add(m); obj[i] = m;
  }
  const say = d => s.d.filter(q => q.d === d).length;
  w.rakipTap = ray => { for (let i = 0; i < 5; i++) { const q = s.d[i]; if (!q.d) continue; const [a, z] = RP[i], kutu = new T.Box3(new T.Vector3(a - 4, 0, z - 4), new T.Vector3(a + 4, 3 + q.k * 2, z + 4)); if (!ray.ray.intersectsBox(kutu)) continue; const [, ad] = RK[i], al = Math.max(20000, base() * (240 + 160 * q.k)), rek = Math.max(1500, base() * 45);
    if (q.d === 2) modal(`<div class="e">🏆</div><h2>Bu bina artık senin</h2><p>${ad} şirketini sana sattı. Gelirine kalıcı %4 katkısı var.</p>`, [['Tamam', null]]);
    else modal(`<div class="e">🕴️</div><h2>${ad}</h2><p>Şehrine girdi ve müşterilerinin %3'ünü alıyor. Her birkaç dakikada büyüyor.</p>`, [[`Şirketi satın al: ${tl(al)}`, () => { if (!x.spend(al)) { play('no'); return toast('Kasada yeterli para yok'); } q.d = 2; ciz(i); play('star'); toast(`${ad} şirketini sattı. Gelirin %4 arttı!`, true); g.save(); }, 'gold'], [`Reklam savaşı: ${tl(rek)}`, () => { if (!x.spend(rek)) { play('no'); return toast('Kasada yeterli para yok'); } if (Math.random() < .6) { q.k--; play('star'); if (q.k < 0) { q.d = 0; q.k = 0; q.t = -900; toast(`${ad} şehri terk etti!`, true); } else toast(`${ad} küçüldü`, true); } else { play('no'); toast('Reklam tutmadı, bir daha dene'); } ciz(i); g.save(); }], ['Kapat', null, 'dark']]); return true; } return false; };
  s.d.forEach((_, i) => ciz(i));
  return { get s() { return s; }, ciz, tick(dt) {
    const y = S(); if (y !== s) { s = y; s.d.forEach((_, i) => ciz(i)); } const r = x.rps(), a = say(1), b = say(2); if (a) g.S[1] = Math.max(0, g.S[1] - r * .03 * a * dt); if (b) x.add_money(r * .04 * b * dt); if ((yavas += dt) < 1) return; yavas = 0; const lv = g.totalLv();
    s.d.forEach((q, i) => { q.t++; if (!q.d) { if (lv >= RK[i][4] && q.t > 0) { q.d = 1; q.k = 0; q.t = 0; ciz(i); play('build'); toast(`${RK[i][1]} şehrine girdi! Binasına dokun.`, true); g.save(); } } else if (q.d === 1 && q.k < 3 && q.t > 260) { q.k++; q.t = 0; ciz(i); toast(`${RK[i][1]} binasını büyüttü`); } });
  } };
}
