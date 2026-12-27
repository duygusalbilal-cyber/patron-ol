// Geometri atölyesi: parçaları tek bir renkli geometride birleştirir (bina başına 2 çizim çağrısı).
import * as T from 'three';
import { mergeGeometries } from './vendor-utils.js?v=31';

const geoCache = new Map();
const memo = (k, f) => { if (!geoCache.has(k)) geoCache.set(k, f()); return geoCache.get(k); };
const BOX = new T.BoxGeometry(1, 1, 1);
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), SC = new T.Vector3(), C = new T.Color();

function prismGeo() { // üçgen çatı: x boyunca uzanır
  const g = new T.BufferGeometry();
  const a = [-.5, 0, .5], b = [.5, 0, .5], c = [.5, 0, -.5], d = [-.5, 0, -.5], e = [-.5, 1, 0], f = [.5, 1, 0];
  const tri = [a, b, f, a, f, e, c, d, e, c, e, f, b, c, f, d, a, e];
  g.setAttribute('position', new T.Float32BufferAttribute(tri.flat(), 3));
  g.setIndex([...tri.keys()]); g.computeVertexNormals();
  return g;
}
const PRISM = prismGeo();

/** Köşeleri yuvarlak, üst kenarı hafif pahlı plaka (kaldırım, çim, meydan) */
export function slab(w, d, h, r = 1, bevel = .08) {
  return memo(`s${w},${d},${h},${r},${bevel}`, () => {
    const x = w / 2 - bevel, y = d / 2 - bevel, s = new T.Shape();
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
    s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
    s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
    const g = new T.ExtrudeGeometry(s, { depth: h - bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 5 });
    g.rotateX(-Math.PI / 2);
    g.setIndex([...Array(g.attributes.position.count).keys()]);
    return g;
  });
}

// renk -> yüzey dokusu (nature.js): 1 asfalt 2 taş 3 çim 4 kum 5 kiremit 6 tuğla
const SURF = {}; for (const [s, l] of [[1, [0x565c66, 0x515b69]], [2, [0xc9ccd0, 0xd2d3d4, 0xe3d9c6, 0xcdbfa8, 0xead9c0, 0xd9c09c, 0xe6d3b8, 0xcfae85, 0xd5dbe0, 0xbfc8d0, 0xb9bfc4, 0xa7aeb5, 0xf0e4cf, 0xe2cfae, 0xe9e6df, 0xd8d3c8, 0xdfe3ea, 0xc9d0da, 0xd6dde6, 0xb7c2cf, 0xe8dcc6, 0xd6c5a5, 0xdad5c8, 0xe8d6b0, 0xf0d9b5]], [3, [0x86c25a, 0x8fc863, 0x7fc455, 0x9acb6b, 0x8bc65c, 0x9ccc65, 0x8cc765]], [4, [0xf3dfae, 0xc9a26d, 0xe9d6a4]], [5, [0xc65b3d, 0x8d3f2b, 0x4d6b7c, 0x4f8f7b]], [6, [0xb8604a, 0xd98e5f, 0xc46a43, 0xc97b5a, 0xb84a4a, 0x9c2f3b, 0xa65a3d]]]) for (const c of l) SURF[c] = s;

export class Builder {
  constructor(seed = 1) { this.solid = []; this.glass = []; this.seed = seed * 7919 + 13; this.off = [0, 0, 0]; this.plants = []; }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  at(x, y, z) { this.off = [x, y, z]; return this; }
  put(geo, color, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0, lit = -1) {
    const o = this.off;
    M.compose(P.set(x + o[0], y + o[1], z + o[2]), Q.setFromEuler(E.set(rx, ry, rz)), SC.set(sx, sy, sz));
    this.raw(geo, M, color, lit);
    return this;
  }
  raw(geo, matrix, color, lit = -1, surf = this.surf ?? (SURF[color] || 0)) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', geo.attributes.position.clone());
    g.setAttribute('normal', geo.attributes.normal.clone());
    g.setIndex(geo.index ? geo.index.clone() : [...Array(geo.attributes.position.count).keys()]);
    g.applyMatrix4(matrix);
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    C.set(color);
    for (let i = 0; i < n; i++) { col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    if (lit >= 0) { g.setAttribute('aLit', new T.BufferAttribute(new Float32Array(n).fill(lit), 1)); this.glass.push(g); } else { g.setAttribute('aSurf', new T.BufferAttribute(new Float32Array(n).fill(surf), 1)); this.solid.push(g); }
  }
  // y: parçanın TABANI
  box(w, h, d, c, x = 0, y = 0, z = 0, ry = 0) { return this.put(BOX, c, x, y + h / 2, z, w, h, d, ry); }
  slab(w, d, h, c, x = 0, y = 0, z = 0, r = 1) { return this.put(slab(w, d, h, r), c, x, y, z, 1, 1, 1); }
  cyl(r1, r2, h, c, x = 0, y = 0, z = 0, seg = 14) { return this.put(memo(`c${(r1 / r2).toFixed(3)},${seg}`, () => new T.CylinderGeometry(r1 / r2, 1, 1, seg)), c, x, y + h / 2, z, r2, h, r2); }
  pipe(r, len, c, x, y, z, axis = 'x', seg = 10) { return this.put(memo(`c1.000,${seg}`, () => new T.CylinderGeometry(1, 1, 1, seg)), c, x, y, z, r, len, r, 0, axis === 'z' ? Math.PI / 2 : 0, axis === 'x' ? Math.PI / 2 : 0); }
  ball(r, c, x, y, z, sy = 1, det = 1) { return this.put(memo('i' + det, () => new T.IcosahedronGeometry(1, det)), c, x, y, z, r, r * sy, r); }
  dome(r, c, x, y, z, sy = 1) { return this.put(memo('dome', () => new T.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2)), c, x, y, z, r, r * sy, r); }
  roof(w, h, d, c, x, y, z, ry = 0) { return this.put(PRISM, c, x, y, z, w, h, d, ry); }
  torus(r, t, c, x, y, z, rx = 0) { return this.put(memo(`t${(t / r).toFixed(2)}`, () => new T.TorusGeometry(1, t / r, 8, 28)), c, x, y, z, r, r, r, 0, rx); }
  /** cam: lit = gece ışığının yanma eşiği (0..1), 1 her zaman yanar */
  pane(w, h, d, x, y, z, c = 0x5f93b4, lit = this.rnd() * .99) { return this.put(BOX, c, x, y + h / 2, z, w, h, d, 0, 0, 0, lit); }
  glow(r, c, x, y, z) { return this.put(memo('i1', () => new T.IcosahedronGeometry(1, 1)), c, x, y, z, r, r, r, 0, 0, 0, 1); }
  bar(w, h, d, c, x, y, z) { return this.put(BOX, c, x, y + h / 2, z, w, h, d, 0, 0, 0, 1); }

  /** Pencereli gövde: ön (+z) ve sağ (+x) yüzler; all=true ise dört yüz */
  mass(w, h, d, x, y, z, o = {}) {
    const { wall = 0xe9e2d2, trim = 0xffffff, glass = 0x5f93b4, floors = 3, gap = .26, base = 0, cols = Math.max(2, Math.round(w / 1.15)), colsD = Math.max(2, Math.round(d / 1.15)), sill = true, band = false, all = false, wh = .56 } = o;
    this.box(w, h, d, wall, x, y, z);
    const fh = (h - base) / floors; for (const sx of [-1, 1]) this.box(.13, h, .13, trim, x + sx * (w / 2 - .035), y, z + d / 2 - .035); this.box(.13, h, .13, trim, x + w / 2 - .035, y, z - d / 2 + .035).box(w + .16, .1, d + .16, trim, x, y + h - .1, z).box(w + .08, .05, d + .08, trim, x, y + h - .17, z);
    for (let f = 0; f < floors; f++) {
      const fy = y + base + f * fh, ph = fh * wh, py = fy + fh * (1 - wh) * .5;
      if (band) this.box(w + .1, fh * .13, d + .1, trim, x, fy - fh * .02, z);
      const face = (span, n, put) => { const cw = span / n; for (let i = 0; i < n; i++) put(-span / 2 + cw * (i + .5), cw * (1 - gap)); };
      const front = s => face(w * .94, cols, (u, pw) => {
        if (sill) this.box(pw + .14, ph + .14, .06, trim, x + u, py - .07, z + s * (d / 2 + .01));
        this.pane(pw, ph, .06, x + u, py, z + s * (d / 2 + .035), glass);
        if (sill) this.box(pw + .2, .07, .16, trim, x + u, py - .1, z + s * (d / 2 + .06));
      });
      const side = s => face(d * .94, colsD, (u, pw) => {
        if (sill) this.box(.06, ph + .14, pw + .14, trim, x + s * (w / 2 + .01), py - .07, z + u);
        this.pane(.06, ph, pw, x + s * (w / 2 + .035), py, z + u, glass);
        if (sill) this.box(.16, .07, pw + .2, trim, x + s * (w / 2 + .06), py - .1, z + u);
      });
      front(1); side(1); if (all) { front(-1); side(-1); }
    }
    return this;
  }
  parapet(w, d, y, c, x = 0, z = 0, h = .3, t = .18) {
    this.box(w + t, h, t, c, x, y, z + d / 2).box(w + t, h, t, c, x, y, z - d / 2).box(t, h, d, c, x + w / 2, y, z).box(t, h, d, c, x - w / 2, y, z);
    return this;
  }
  awning(w, c1, c2, x, y, z, axis = 'z', depth = .85) {
    const n = Math.max(4, Math.round(w / .42)), s = w / n;
    for (let i = 0; i < n; i++) {
      const u = -w / 2 + s * (i + .5), c = i % 2 ? c2 : c1;
      if (axis === 'z') { this.put(BOX, c, x + u, y, z + depth / 2, s, .07, depth, 0, .38); this.box(s, .2, .05, c, x + u, y - .34, z + depth * .97); }
      else { this.put(BOX, c, x + depth / 2, y, z + u, depth, .07, s, 0, 0, -.38); this.box(.05, .2, s, c, x + depth * .97, y - .34, z + u); }
    }
    return this;
  }
  ac(x, y, z, s = 1) { return this.box(.8 * s, .45 * s, .6 * s, 0xd5dade, x, y, z).cyl(.2 * s, .2 * s, .06, 0x5c6770, x, y + .45 * s, z, 10); }
  // bitkiler geometriye girmez; nature.js'teki Forest hepsini türüne göre toplu çizer
  plant(kind, x, y, z, s) { const o = this.off; this.plants.push({ kind, x: x + o[0], y: y + o[1], z: z + o[2], s }); return this; }
  tree(x, y, z, s = 1, kind = 0) { return this.plant(kind % 5, x, y, z, s * 1.08); }
  bush(x, y, z, s = 1, flower = 0) {
    this.plant(6, x, y, z, s * 1.15);
    if (flower) for (let k = 0; k < 7; k++) this.ball(.05 * s, flower, x + Math.cos(k * 2.4) * (.12 + k * .028) * s, y + (.36 - k * .022) * s, z + Math.sin(k * 2.4) * (.12 + k * .028) * s, 1, 1);
    return this;
  }
  lamp(x, y, z, h = 2.3) { return this.cyl(.026, .045, h, 0x3a4148, x, y, z, 8).cyl(.07, .08, .1, 0x3a4148, x, y, z, 10).pipe(.018, .42, 0x3a4148, x + .16, y + h, z, 'x', 6).box(.26, .035, .1, 0x3a4148, x + .34, y + h - .01, z).bar(.2, .014, .075, 0xfff0c4, x + .34, y + h - .022, z); }
  /** Dilimli kumaş şemsiye: kaburgalar arasında kumaş sarkar */
  parasol(x, y, z, r, c1, c2 = c1, h = .9) {
    const S = 8, D = 5; for (let odd = 0; odd < 2; odd++) this.put(memo(`para${odd}`, () => { const p = [], ix = []; for (let s = odd; s < S; s += 2) { const o = p.length / 3; for (let i = 0; i <= D; i++) for (let j = 0; j <= 4; j++) { const k = i / D, u = j / 4, a = (s + u) / S * Math.PI * 2, sag = Math.sin(u * Math.PI) * k, q = k * (1 - sag * .075); p.push(Math.cos(a) * q, .42 * (1 - k * k * .92) - sag * .055, Math.sin(a) * q); if (i && j) { const e = o + i * 5 + j; ix.push(e, e - 5, e - 6, e, e - 6, e - 1, e, e - 6, e - 5, e, e - 1, e - 6); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const n = []; for (let i = 0; i < p.length; i += 3) { const l = Math.hypot(p[i] * .9, 1, p[i + 2] * .9); n.push(p[i] * .9 / l, 1 / l, p[i + 2] * .9 / l); } g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g; }), odd ? c2 : c1, x, y + h - .3 * r, z, r, r * .8, r);
    return this.cyl(.014, .016, h + .05, 0xd9d4c8, x, y, z, 7).ball(.022, 0xd9d4c8, x, y + h + .07, z, 1, 1);
  }
  lounger(x, y, z, ry = 0, c = 0xf4f1ea) { const s = Math.sin(ry), k = Math.cos(ry), p = (dx, dz) => [x + dx * k + dz * s, z - dx * s + dz * k]; let [a, b] = p(0, .08); this.box(.2, .03, .42, c, a, y + .09, b, ry);[a, b] = p(0, -.21); this.put(BOX, c, a, y + .17, b, .2, .025, .22, ry, .75); for (const u of [-.085, .085]) for (const v of [-.1, .26]) { [a, b] = p(u, v); this.box(.014, .09, .014, 0x8a6a48, a, y, b, ry); } return this; }
  table(x, y, z, c) {
    this.cyl(.12, .14, .02, 0x33383c, x, y, z, 12).cyl(.015, .015, .24, 0x33383c, x, y, z, 6).cyl(.17, .17, .018, 0xe9e4da, x, y + .24, z, 16).parasol(x, y, z, .62, c, c, .82);
    for (const k of [.4, 2.5, 4.6]) { const cx = x + Math.cos(k) * .3, cz = z + Math.sin(k) * .3; this.box(.13, .015, .13, 0x9a6f45, cx, y + .14, cz, -k).put(BOX, 0x9a6f45, cx + Math.cos(k) * .065, y + .21, cz + Math.sin(k) * .065, .012, .15, .13, -k); for (const [u, v] of [[.05, .05], [-.05, .05], [.05, -.05], [-.05, -.05]]) this.box(.01, .14, .01, 0x33383c, cx + u, y, cz + v); }
    return this;
  }
  /** Çatı donanımı: klima, baca, anten, güneş paneli, merdiven evi */
  roofKit(w, d, y, x = 0, z = 0, o = {}) {
    this.box(w - .12, .03, d - .12, 0x8d8b84, x, y, z).parapet(w - .06, d - .06, y, o.c ?? 0xd9d4c8, x, z, .2, .09); y += .03;
    this.box(.62, .5, .7, o.c ?? 0xd9d4c8, x - w / 2 + .55, y, z - d / 2 + .6).box(.68, .05, .76, 0x77756f, x - w / 2 + .55, y + .5, z - d / 2 + .6).box(.24, .36, .02, 0x4c5459, x - w / 2 + .5, y, z - d / 2 + .96);
    for (let i = 0; i < Math.floor(w * d / 7) + 1; i++) { const ax = x + (this.rnd() - .3) * w * .5, az = z + (this.rnd() - .5) * d * .55; this.box(.34, .22, .24, 0xc6cacb, ax, y + .04, az).cyl(.09, .09, .012, 0x3b4043, ax, y + .26, az, 14).box(.3, .16, .012, 0x6d7376, ax, y + .07, az + .121); }
    this.cyl(.035, .035, .26, 0x9a9d9e, x + w * .3, y, z - d * .32, 8).cyl(.05, .05, .03, 0x8a8d8e, x + w * .3, y + .26, z - d * .32, 8).cyl(.006, .01, .8, 0xaab0b3, x - w * .2, y + .5, z - d * .34, 5).box(.26, .008, .008, 0xaab0b3, x - w * .2, y + 1.15, z - d * .34).box(.18, .008, .008, 0xaab0b3, x - w * .2, y + 1.02, z - d * .34);
    if (o.solar !== false && w > 3) for (let i = 0; i < 3; i++) { this.put(BOX, 0x14233c, x + w * .28 - i * .56, y + .15, z + d * .28, .5, .02, .34, 0, .45, 0, 0); this.box(.44, .1, .02, 0x9aa0a4, x + w * .28 - i * .56, y, z + d * .28 - .12); }
    return this;
  }
  /** Balkon: döşeme, demir korkuluk, saksı */
  balcony(w, x, y, z, axis = 'z', o = {}) {
    const dep = .42, f = axis === 'z', c = o.c ?? 0xe9e4da, rc = o.rail ?? 0x2f3437, n = Math.round(w / .1), P = (u, v) => f ? [x + u, z + v] : [x + v, z + u], bx = (su, h, sv, col, u, yy, v) => { const [a, b] = P(u, v); this.box(f ? su : sv, h, f ? sv : su, col, a, yy, b); };
    bx(w, .07, dep, c, 0, y, dep / 2); if (o.glass) { const [a, b] = P(0, dep - .02); this.pane(f ? w : .015, .3, f ? .015 : w, a, y + .08, b, 0x9cc4cf, 0); } else for (let i = 0; i <= n; i++) bx(.01, .3, .01, rc, -w / 2 + w / n * i, y + .07, dep - .02);
    for (const s of [-1, 1]) for (let i = 1; i < 4; i++) bx(.01, .3, .01, rc, s * w / 2, y + .07, i * .1); bx(w + .02, .02, .02, rc, 0, y + .37, dep - .02); for (const s of [-1, 1]) bx(.02, .02, dep, rc, s * w / 2, y + .37, dep / 2);
    if (this.rnd() < .5) { const [a, b] = P(w * .28, dep * .55); this.cyl(.05, .04, .08, 0xa4583a, a, y + .07, b, 8); this.plant(6, a, y + .12, b, .32); } return this;
  }
  /** Büyük sahneyi karelere böler: ekran dışında kalan kare hiç çizilmez. Zemin plakaları ayrı döner. */
  finishChunks(cell = 26) {
    const cells = new Map(), bb = new T.Box3(), sz = new T.Vector3(), c = new T.Vector3(); for (const key of ['solid', 'glass']) for (const g of this[key]) { bb.setFromBufferAttribute(g.attributes.position); bb.getSize(sz); bb.getCenter(c); const k = Math.max(sz.x, sz.z) > 40 ? 'zemin' : `${Math.round(c.x / cell)},${Math.round(c.z / cell)}`; if (!cells.has(k)) cells.set(k, { solid: [], glass: [] }); cells.get(k)[key].push(g); }
    const out = []; for (const [k, v] of cells) { this.solid = v.solid; this.glass = v.glass; out.push(Object.assign(this.finish(), { ground: k === 'zemin' })); } return { chunks: out, plants: this.plants };
  }
  finish(plain) {
    const shade = g => { if (plain) { g.computeBoundingSphere(); return g; } // zemine yakın kısımları hafif koyult: ucuz ortam gölgesi
      const p = g.attributes.position, c = g.attributes.color;
      for (let i = 0; i < p.count; i++) { const k = .78 + .22 * Math.min(1, Math.max(0, p.getY(i)) / 1.6); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
      g.computeBoundingSphere(); return g;
    };
    const solid = this.solid.length ? shade(mergeGeometries(this.solid)) : null, glass = this.glass.length ? mergeGeometries(this.glass) : null;
    this.solid = []; this.glass = [];
    return { solid, glass, plants: this.plants };
  }
}
