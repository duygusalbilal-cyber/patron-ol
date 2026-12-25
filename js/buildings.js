// 12 özel bina. Her biri kademeyle (0-4) büyür: 10, 25, 50 ve 100. seviyede yeni kat, süs ve ışık kazanır.
// Kamera +x/+z yönünden baktığı için tabelalar ve vitrinler o iki yüzdedir.
import { Builder } from './build.js?v=25';

const GRASS = 0x86c25a, PAVE = 0xe3d9c6, PAVE2 = 0xcdbfa8, GOLD = 0xf2bb3f;
const sign = (text, w, h, x, y, z, o = {}) => ({ text, w, h, x, y, z, axis: 'z', bg: '#1d3557', fg: '#fff', ...o });

function ground(b, c = PAVE, inlay = PAVE2) { b.slab(9.4, 9.4, .12, c, 0, 0, 0, .9); if (inlay) b.slab(8.2, 8.2, .14, inlay, 0, 0, 0, .7); }
function planter(b, x, z, w = 1.4, d = .5, f = 0xff6f91) { b.box(w, .28, d, 0xb98a5e, x, .12, z); const n = Math.round(Math.max(w, d) / .45); for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5; b.bush(x + (w > d ? u * w : 0), .32, z + (w > d ? 0 : u * d), .72, f); } }
function goldTrim(b, w, d, y, x = 0, z = 0) { b.box(w + .22, .16, .1, GOLD, x, y, z + d / 2 + .06).box(.1, .16, d + .22, GOLD, x + w / 2 + .06, y, z); }

const F = {
  market(b, t) {
    ground(b);
    const h = 2.6 + (t >= 2 ? 1.9 : 0) + (t >= 4 ? 1.9 : 0), s = [];
    b.box(6.8, .3, 5.6, 0xb5593c, -.6, .12, -.9).box(6.6, h, 5.4, 0xf6e7c8, -.6, .12, -.9);
    // vitrin
    for (const u of [-2.3, -.7, 2.1]) b.box(1.36, 1.5, .08, 0xffffff, -.6 + u, .5, 1.82).pane(1.2, 1.34, .08, -.6 + u, .58, 1.85, 0x8fd0e0, .25);
    b.box(1.1, 1.8, .1, 0x2f8f57, .1, .2, 1.83).pane(.8, 1.4, .1, .1, .4, 1.86, 0x9fdbe8, .2);
    for (const v of [-2.2, -.4, 1]) b.box(.08, 1.4, 1.3, 0xffffff, 2.72, .55, -.9 + v).pane(.08, 1.24, 1.14, 2.75, .63, -.9 + v, 0x8fd0e0, .3);
    b.awning(6.6, 0x35a35c, 0xffffff, -.6, 2.38, 1.8).awning(5.3, 0x35a35c, 0xffffff, 2.7, 2.38, -.9, 'x');
    if (t >= 2) b.mass(6.6, 1.9, 5.4, -.6, 2.72, -.9, { wall: 0xf6e7c8, floors: 1, trim: 0xb5593c });
    if (t >= 4) b.mass(6.6, 1.9, 5.4, -.6, 4.62, -.9, { wall: 0xffefcf, floors: 1, trim: 0xb5593c });
    b.roofKit(6.6, 5.4, h + .12, -.6, -.9, { c: 0xb5593c });
    // meyve sebze tezgâhı
    const fruit = [0xe94f37, 0xf6a21e, 0x6cbf3f, 0xf7d63c, 0x9a4fb5];
    for (let k = 0; k < 2 + Math.min(3, t); k++) { const x = -3 + k * 1.15; b.box(.95, .5, .7, 0xa8733f, x, .14, 2.95); for (let i = 0; i < 32; i++) b.ball(.052, fruit[k % 5], x - .39 + (i % 8) * .11, .66 + (i >> 3) * .012 + b.rnd() * .02, 2.72 + (i >> 3) * .13, 1, 1); }
    b.tree(3.7, .1, 3.4, .95).tree(3.8, .1, -3.6, 1.1, 1); planter(b, 3.6, 1.2, .5, 1.6);
    if (t >= 1) { b.box(.5, .55, .35, 0xc94c4c, 2.6, .14, 3.2).box(.5, .55, .35, 0xc94c4c, 3.1, .14, 3.2); b.lamp(-4, .1, 3.9); }
    if (t >= 3) { goldTrim(b, 6.6, 5.4, h);  }
    s.push(sign('MARKET', 4.4, .82, -.6, 2.95 - (t >= 2 ? .1 : 0), 1.95, { bg: '#1f7a45' }));
    return s;
  },
  kafe(b, t) {
    ground(b, 0xead9c0, 0xd9c09c);
    const fl = 1 + (t >= 1) + (t >= 3), h = 2.5 + (fl - 1) * 1.8;
    b.box(5.2, h, 5, 0xd98e5f, -1.4, .12, -1.4).box(5.5, .25, 5.3, 0x6d4330, -1.4, .12, -1.4);
    for (const u of [-1.7, 1.5]) b.box(1.7, 1.6, .08, 0x4a2c20, -1.4 + u, .5, 1.12).pane(1.5, 1.4, .08, -1.4 + u, .6, 1.15, 0xf0c98a, .15);
    b.box(1, 1.9, .1, 0x4a2c20, -1.5, .14, 1.12).pane(.7, 1.5, .1, -1.5, .36, 1.15, 0xf0c98a, .15);
    for (const v of [-1.4, .5]) b.box(.08, 1.5, 1.5, 0x4a2c20, 1.22, .55, -1.4 + v).pane(.08, 1.3, 1.3, 1.25, .65, -1.4 + v, 0xf0c98a, .2);
    b.awning(5.2, 0xc8432f, 0xfff3dc, -1.4, 2.3, 1.1).awning(4.9, 0xc8432f, 0xfff3dc, 1.2, 2.3, -1.4, 'x');
    if (fl > 1) b.mass(5.2, (fl - 1) * 1.8, 5, -1.4, 2.62, -1.4, { wall: 0xd98e5f, trim: 0xfff3dc, floors: fl - 1 });
    b.roof(5.7, 1.5, 5.6, 0x8d3f2b, -1.4, h + .1, -1.4).box(.6, 1.3, .6, 0xa65a3d, -2.8, h + .5, -2.4);
    const n = 3 + Math.min(4, t * 2), pos = [[2.9, 2.6], [.9, 3.3], [3.2, .3], [-1.2, 3.4], [3.3, -2], [-3.2, 3.4], [3.3, -3.8]];
    for (let i = 0; i < Math.min(n, 7); i++) b.table(pos[i][0], .14, pos[i][1], i % 2 ? 0xc8432f : 0xf4b942);
    // dev fincan
    const cx = -1.4, cy = h + 1.65, cz = -.2;
    if (t > 9) { b.box(.2, .5, .2, 0x4a2c20, cx, cy - .4, cz).cyl(.75, .5, .85, 0xffffff, cx, cy, cz, 18).cyl(.64, .64, .03, 0x5a3320, cx, cy + .84, cz, 18).torus(.3, .09, 0xffffff, cx + .82, cy + .45, cz).cyl(.95, .8, .08, 0xf4b942, cx, cy - .05, cz, 20); }
    b.tree(-4, .1, 3.9, .7); if (t >= 3) { planter(b, 1.9, 4.2, 3, .4, 0xffd23f); b.lamp(4.1, .1, 4.1); b.lamp(4.1, .1, -.8); }
    if (t >= 4) goldTrim(b, 5.2, 5, 2.55, -1.4, -1.4);
    return [sign('KAFE', 2.8, .72, -1.4, 2.72, 1.32, { bg: '#4a2c20', fg: '#ffd98a' })];
  },
  emlak(b, t) {
    ground(b, GRASS, 0);
    b.slab(2, 5, .14, PAVE, .2, 0, 2.2, .3);
    const fl = 2 + (t >= 2) + (t >= 4);
    b.mass(4.6, 2 * fl, 4.6, -.9, .1, -1.2, { wall: 0xf4f0ea, trim: 0x2d6a8a, floors: fl, glass: 0x7fb8d6 });
    b.box(4.9, .3, 4.9, 0x2d6a8a, -.9, .1, -1.2).roof(5.3, 1.7, 5.3, 0xc65b3d, -.9, 2 * fl + .1, -1.2).box(.55, 1.4, .55, 0xe9ddcb, -2.2, 2 * fl + .5, -1.9);
    b.box(1.3, 2, .5, 0x2d6a8a, .2, .1, 1.2).pane(.85, 1.5, .1, .2, .3, 1.47, 0xf7d9a0, .1).box(1.9, .14, 1.2, 0x2d6a8a, .2, 2.15, 1.6);
    if (t >= 1) { b.mass(2.6, 2, 3.4, 2.5, .1, -1.8, { wall: 0xfadfb8, trim: 0x2d6a8a, floors: 1 }).roof(2.9, 1.1, 3.9, 0xc65b3d, 2.5, 2.1, -1.8); }
    if (t >= 3) { b.slab(2.8, 2, .2, 0xf4f0ea, 3, .06, 2.4, .4).slab(2.4, 1.6, .24, 0x4fc3e8, 3, .06, 2.4, .3); b.table(3.4, .1, .7, 0x2d6a8a); }
    // beyaz çit
    for (let i = 0; i < 9; i++) { const x = -4.2 + i; if (Math.abs(x - .2) > 1) b.box(.12, .55, .08, 0xffffff, x, .1, 4.3); }
    b.box(3, .08, .05, 0xffffff, -2.7, .42, 4.3).box(3, .08, .05, 0xffffff, 2.7, .42, 4.3);
    b.box(.1, 1.5, .1, 0x8a5a34, 2.3, .1, 3.6).box(1.2, .7, .08, 0xe5383b, 2.3, 1.1, 3.62);
    b.tree(-3.9, .1, 2.6, 1).tree(3.9, .1, -4, 1.05, 3).tree(-4, .1, -4, 1.1, 1); planter(b, -1.8, 1.6, 2, .45); if (t >= 4) goldTrim(b, 4.6, 4.6, 2 * fl, -.9, -1.2);
    return [sign('EMLAK', 2.7, .62, -.9, 2.28, 1.24, { bg: '#2d6a8a' })];
  },
  galeri(b, t) {
    ground(b, 0xd5dbe0, 0xbfc8d0);
    const w = 6.6 + (t >= 2 ? 1 : 0), up = t >= 3 ? 1 : 0;
    b.box(w, .2, 5, 0x39424e, -.6, .1, -1.7);
    b.box(w, 3, .3, 0xf2f4f6, -.6, .3, -4).box(.3, 3, 4.8, 0xf2f4f6, -.6 - w / 2 + .15, .3, -1.7);
    const n = Math.round(w / 1.1); for (let i = 0; i < n; i++) b.pane(w / n - .08, 2.7, .08, -.6 - w / 2 + (i + .5) * w / n, .35, .75, 0x8cc9e2, .12);
    for (let i = 0; i < 4; i++) b.pane(.08, 2.7, 1.12, -.6 + w / 2, .35, -3.6 + i * 1.22, 0x8cc9e2, .12);
    b.box(w + .7, .5, 5.7, 0xe63946, -.6, 3.1, -1.6).box(w + .8, .12, 5.8, 0xffffff, -.6, 3.55, -1.6);
    if (up) { b.mass(w - 1.6, 1.8, 3.8, -.9, 3.65, -2.2, { wall: 0xf2f4f6, floors: 1, trim: 0xe63946 }).roofKit(w - 1.6, 3.8, 5.45, -.9, -2.2, { c: 0xe63946 }); }
    else b.roofKit(w + .5, 5.4, 3.66, -.6, -1.6, { c: 0xf2f4f6 });
    b.box(1.5, .16, 1, 0x7fb4cc, 1.2, 3.62, -.2);
    // teşhir platformu ve bayrak direkleri
    b.cyl(1.25, 1.35, .22, 0xffffff, 2.6, .1, 2.7, 24).cyl(1.1, 1.1, .05, 0xe63946, 2.6, .32, 2.7, 24);
    for (let i = 0; i < 2 + t; i++) { const x = -4.2 + i * .95; b.cyl(.035, .05, 2.9, 0xdde3e8, x, .1, 4.1, 6).box(.62, .42, .03, [0xe63946, 0xffffff, 0xf4b942][i % 3], x + .34, 2.5, 4.1); }
    if (t > 9) { b.torus(.8, .14, GOLD, -.6, 6.4 - (up ? 0 : 1.7), -.4).box(1.3, .14, .14, GOLD, -.6, 6.33 - (up ? 0 : 1.7), -.4); goldTrim(b, w + .7, 5.7, 3.3, -.6, -1.6); }
    b.lamp(4.2, .1, 4.2, 2.8).lamp(4.2, .1, -4.2, 2.8); if (t >= 1) planter(b, 4.1, -.8, .45, 2.4, 0xffd23f);
    return [sign('OTO GALERİ', 4.6, .62, -.6, 3.36, 1.27, { bg: '#e63946' })];
  },
  restoran(b, t) {
    ground(b, 0xe6d3b8, 0xcfae85);
    const fl = 1 + (t >= 2) + (t >= 4);
    b.box(6.4, .35, 5.6, 0x7b4a32, -1, .1, -1.3).mass(6, 2.4, 5.2, -1, .4, -1.3, { wall: 0x9c2f3b, trim: 0xf7d9a0, floors: 1, glass: 0xf6cf8c, wh: .6 });
    b.box(1.2, 2, .14, 0xf7d9a0, -.2, .3, 1.35).box(.95, 1.8, .16, 0x5c1f27, -.2, .3, 1.38);
    if (fl > 1) b.mass(6, 1.9 * (fl - 1), 5.2, -1, 2.9, -1.3, { wall: 0xb84a4a, trim: 0xf7d9a0, floors: fl - 1, glass: 0xf6cf8c }).box(6.3, .14, 5.5, 0xf7d9a0, -1, 2.8, -1.3);
    const h = 2.8 + 1.9 * (fl - 1);
    // teras
    b.box(6.5, .2, 5.7, 0xf7d9a0, -1, h, -1.3); for (let i = 0; i < 7; i++) b.box(.08, .5, .08, 0xf7d9a0, -4 + i, h + .2, 1.4);
    b.box(6.3, .07, .07, 0xf7d9a0, -1, h + .68, 1.4).box(.07, .07, 5.5, 0xf7d9a0, 2.1, h + .68, -1.3).table(-2.8, h + .2, .3, 0xf4b942).table(-.9, h + .2, .2, 0x9c2f3b).table(1, h + .2, -.4, 0xf4b942);
    b.box(1.6, 1.2, 1.6, 0x8a3a3f, -2.9, h + .2, -2.9).cyl(.18, .2, 1.1, 0x7a7f86, -2.9, h + 1.3, -2.9);
    for (let i = 0; i < 2 + t; i++) b.table([3.3, 3.4, 1.4, 3.3, -.9, -3][i], .13, [3.2, 1, 3.4, -1.3, 3.5, 3.4][i], [0x9c2f3b, 0xf4b942][i % 2]);
    if (t >= 1) for (let i = 0; i < 11; i++) b.glow(.075, 0xffe2a0, -4 + i * .62, h + 1.55 - Math.sin(i / 10 * Math.PI) * .28, 1.4);
    if (t >= 1) b.cyl(.04, .04, 1.5, 0x5b4632, -4, h + .2, 1.4, 6).cyl(.04, .04, 1.5, 0x5b4632, 2.1, h + .2, 1.4, 6);
    if (t >= 3) { b.cyl(.9, 1, .3, 0xe8e2d6, 3.4, .1, -3.5, 18).cyl(.78, .78, .05, 0x58c6e6, 3.4, .36, -3.5, 18).cyl(.12, .16, .7, 0xe8e2d6, 3.4, .3, -3.5).ball(.2, GOLD, 3.4, 1.1, -3.5); }
    b.tree(4, .1, 4, .8).tree(-4.2, .1, 4.1, .65, 4); planter(b, -2.6, 1.9, 2, .4, 0xffffff); if (t >= 4) goldTrim(b, 6, 5.2, h, -1, -1.3);
    return [sign('RESTORAN', 3.6, .66, -1, 2.92, 1.46, { bg: '#5c1f27', fg: '#ffd98a' })];
  },
  fabrika(b, t) {
    ground(b, 0xb9bfc4, 0xa7aeb5);
    const w = 6.8, bays = 3 + (t >= 2);
    b.box(w, 3, 5.4, 0xc46a43, -.7, .1, -1.6).box(w + .15, .4, 5.55, 0x6b747d, -.7, .1, -1.6);
    for (let i = 0; i < 4; i++) b.box(1.3, 1.1, .08, 0xe9e2d2, -3.1 + i * 1.6, 1.5, 1.12).pane(1.15, .95, .08, -3.1 + i * 1.6, 1.58, 1.15, 0x9cc4d4);
    for (let i = 0; i < 3; i++) b.box(.08, 1.1, 1.3, 0xe9e2d2, 2.72, 1.5, -3.3 + i * 1.6).pane(.08, .95, 1.15, 2.75, 1.58, -3.3 + i * 1.6, 0x9cc4d4);
    b.box(1.7, 1.2, .1, 0xf4b942, .9, .1, 1.14); for (let i = 0; i < 4; i++) b.box(1.7, .05, .12, 0x8d6b1f, .9, .3 + i * .27, 1.15);
    // testere dişi çatı
    const bw = w / bays; for (let i = 0; i < bays; i++) { const x = -.7 - w / 2 + bw * (i + .5); b.roof(5.4, 1.15, bw, 0x7d8790, x, 3.1, -1.6, Math.PI / 2); b.put(b0, 0xaad3e2, x + bw * .26, 3.62, -1.6, .06, bw * .62, 5, 0, 0, Math.atan2(bw / 2, 1.15), .35); }
    const ch = 1 + (t >= 1) + (t >= 3); for (let i = 0; i < ch; i++) { const x = -3.4 + i * 1.2; b.cyl(.34, .46, 6.2, 0xd9835c, x, .1, -4.2, 14).cyl(.37, .37, .35, 0xffffff, x, 5.1, -4.2, 14).cyl(.37, .37, .35, 0xe63946, x, 5.6, -4.2, 14); }
    for (let i = 0; i < 1 + (t >= 1) + (t >= 2); i++) { const z = -3.4 + i * 1.7; b.cyl(.75, .75, 2.6, 0xdfe5ea, 3.8, .1, z, 18).dome(.75, 0xc7d0d7, 3.8, 2.7, z, .5).cyl(.77, .77, .12, 0x2d8bba, 3.8, 1.6, z, 18); }
    b.pipe(.12, 1.6, 0x9aa5ae, 3, 2.2, -3.4, 'x'); b.box(1, .8, .9, 0xb07a45, -3.6, .12, 2.7).box(1, .8, .9, 0xc58c52, -2.5, .12, 2.8).box(.9, .7, .8, 0xb07a45, -3, .92, 2.7);
    if (t >= 2) b.box(2.2, 1, 1, 0x2d8bba, 2.6, .12, 3.3).box(2.2, 1, 1, 0xe63946, 2.6, 1.12, 3.3);
    if (t > 9) { b.torus(.75, .2, GOLD, -.7, 4.9, .9); for (let i = 0; i < 8; i++) b.box(.28, .28, .3, GOLD, -.7 + Math.cos(i * .785) * .98, 4.76 + Math.sin(i * .785) * .98, .9); }
    b.lamp(-4.2, .1, 4.2, 2.6).lamp(4.3, .1, 1.6, 2.6);
    return [sign('FABRİKA', 3, .66, -2.2, 2.98, 1.16, { bg: '#39424e', fg: '#ffd23f' })];
  },
  otel(b, t) {
    ground(b, 0xf0e4cf, 0xe2cfae);
    const fl = 5 + t * 2, fh = 1.02, h = fl * fh;
    b.box(7, 2.1, 5.6, 0xfff4df, -.9, .1, -1.5); for (let i = 0; i < 5; i++) if (i !== 2) b.box(1.05, 1.5, .08, GOLD, -3.7 + i * 1.4, .4, 1.32).pane(.9, 1.34, .08, -3.7 + i * 1.4, .48, 1.35, 0xf6d9a2, .1);
    b.mass(5.8, h, 4.4, -1, 2.2, -1.9, { wall: 0xfbe3c0, trim: 0xffffff, floors: fl, glass: 0x6fb2d0, cols: 5, colsD: 4 });
    for (let f = 0; f < fl; f++) for (const x of [-3.33, -1, 1.33]) b.box(.95, .08, .5, 0xffffff, x, 2.25 + f * fh, .5).box(.95, .26, .05, 0x8bd0dc, x, 2.33 + f * fh, .74);
    b.box(6.3, .4, 4.9, 0x1f6f78, -1, 2.2 + h, -1.9).box(7.2, .22, 5.8, 0x1f6f78, -.9, 2.1, -1.5);
    b.box(2.6, .16, 1.7, 0x1f6f78, -.9, 1.95, 2.1).cyl(.07, .07, 1.85, GOLD, -2, .1, 2.75).cyl(.07, .07, 1.85, GOLD, .2, .1, 2.75).box(1.5, .04, 2.6, 0xc22f3d, -.9, .13, 2.8);
    b.box(1.3, 1.7, .1, 0x1f6f78, -.9, .2, 1.32).pane(1, 1.5, .1, -.9, .25, 1.36, 0xffe0a3, .05);
    b.slab(3, 2.2, .24, 0xffffff, 3, .05, 3, .7).slab(2.6, 1.8, .28, 0x43c1e6, 3, .05, 3, .55); for (let i = 0; i < 2 + (t > 1); i++) b.box(.4, .16, 1, 0xffffff, 3.9 - i * .7, .14, 1.2);
    for (const [x, z] of [[4.1, -1], [4.1, -3.6], [-4.2, 3.8]]) palm(b, x, z);
    if (t >= 2) b.cyl(1.2, 1.2, .1, 0x39424e, -1, 2.6 + h, -1.9, 22).torus(.9, .07, 0xffffff, -1, 2.73 + h, -1.9, Math.PI / 2).box(.12, .04, .9, 0xffffff, -1.25, 2.7 + h, -1.9).box(.12, .04, .9, 0xffffff, -.75, 2.7 + h, -1.9).box(.5, .04, .12, 0xffffff, -1, 2.7 + h, -1.9);
    if (t >= 3) goldTrim(b, 5.8, 4.4, 2.1 + h, -1, -1.9); if (t >= 4) for (let i = 0; i < 5; i++) b.put(starG(), GOLD, -2.2 + i * .6, 2.75 + h, .62, .16, .16, .06);
    return [sign('OTEL', 2.6, .9, -1, 2.62 + h + .4, .55, { bg: '#1f6f78', fg: '#ffe7a8' })];
  },
  banka(b, t) {
    ground(b, 0xe9e6df, 0xd8d3c8);
    const up = t >= 1 ? 1.6 + t * 1.3 : 0;
    for (let i = 0; i < 4; i++) b.box(7.8 - i * .3, .2, 7 - i * .3, 0xf3efe6, -.4, .1 + i * .2, -.6);
    b.mass(6, 3.5, 4.6, -.4, .9, -1, { wall: 0xefe8d8, trim: 0xffffff, floors: 1, colsD: 3, wh: .7 });
    for (let i = 0; i < 6; i++) { const x = -3.2 + i * 1.12; b.box(.62, .16, .62, 0xffffff, x, .9, 2).cyl(.2, .25, 3, 0xffffff, x, 1.05, 2, 14).box(.62, .18, .62, 0xffffff, x, 4.02, 2); }
    b.box(1.3, 2.4, .1, 0x2f5d50, -.4, .9, 1.33).box(.06, 2.3, .14, GOLD, -.4, .95, 1.34);
    b.box(7, .75, 6.2, 0xf6f1e4, -.4, 4.2, -.4).box(7.3, .18, 6.5, 0xffffff, -.4, 4.92, -.4).roof(7.3, 1.5, 6.5, 0x4f8f7b, -.4, 5.1, -.4, Math.PI / 2 * 0);
    b.put(tri(), 0xf6f1e4, -.4, 5.1, 2.86, 6.6, 1.25, .12).cyl(.42, .42, .12, GOLD, -.4, 5.5, 2.9, 20);
    if (up) { b.mass(4.2, up, 3.4, -.4, 5.6, -1, { wall: 0xefe8d8, trim: 0xffffff, floors: Math.max(1, Math.round(up / 1.3)) }).box(4.5, .25, 3.7, 0xffffff, -.4, 5.6 + up, -1).dome(1.45, t >= 3 ? GOLD : 0x4f8f7b, -.4, 5.8 + up, -1, 1).cyl(.05, .05, 1.2, GOLD, -.4, 7.2 + up, -1).ball(.14, GOLD, -.4, 8.45 + up, -1); }
    if (t >= 2) for (const x of [-3.9, 3.1]) { b.box(.8, .5, .8, 0xf3efe6, x, .1, 3.7).box(.42, .32, .7, GOLD, x, .6, 3.7).ball(.24, GOLD, x, 1.1, 3.95).box(.3, .24, .3, GOLD, x, .6, 4.05); }
    b.tree(4, .1, -3.9, 1, 4).tree(4.1, .1, 1, .85, 4).tree(-4.3, .1, 1.4, .8, 4).lamp(-1.9, .1, 4.1).lamp(1.1, .1, 4.1); if (t >= 4) goldTrim(b, 7, 6.2, 4.5, -.4, -.4);
    return [sign('BANKA', 3.2, .6, -.4, 4.58, 2.76, { bg: '#f6f1e4', fg: '#2f5d50' })];
  },
  avm(b, t) {
    ground(b, 0xdfe3ea, 0xc9d0da);
    const fl = 3 + Math.ceil(t / 2), h = fl * 1.5;
    b.mass(7.6, h, 6, -.6, .1, -1.2, { wall: 0xffffff, trim: 0x7b2ff7, floors: fl, glass: 0x7fa9e8, sill: false, wh: .66, gap: .12, cols: 6, colsD: 5 });
    b.box(7.8, .35, 6.2, 0x7b2ff7, -.6, h + .1, -1.2);
    // cam atrium
    b.cyl(1.75, 1.75, h + .8, 0xffffff, .6, .1, 1.7, 26); for (let i = 0; i < 12; i++) { const a = -.6 + i * .29; for (let f = 0; f < fl; f++) b.put(b0, 0x8fd3f2, .6 + Math.sin(a) * 1.78, .85 + f * 1.5, 1.7 + Math.cos(a) * 1.78, .44, 1.25, .06, a, 0, 0, .1 + b.rnd() * .5); }
    b.dome(1.8, 0x7b2ff7, .6, h + .9, 1.7, .55).cyl(.05, .05, 1, GOLD, .6, h + 1.8, 1.7);
    // reklam ekranları
    const cc = [0xff4d8d, 0x22c7a9, 0xffb020]; for (let i = 0; i < 1 + (t >= 1) + (t >= 3); i++) b.box(.1, 1.9, 1.5, 0x222831, 3.25, 1.6, -3.3 + i * 1.8).bar(.08, 1.7, 1.3, cc[i], 3.31, 1.7, -3.3 + i * 1.8).bar(.09, .3, .8, 0xffffff, 3.32, 2, -3.3 + i * 1.8);
    b.slab(5.6, 3.6, .2, 0x8cc765, -1.6, h + .3, -2.2, .4).tree(-3.3, h + .5, -3, .7).tree(-1.8, h + .5, -2.7, .6, 3).tree(-.4, h + .5, -3, .7, 1);
    if (t >= 2) { b.ac(-3.4, h + .45, .6, .8).ac(-2.4, h + .45, .6, .8).ac(-1.4, h + .45, .6, .8); }
    for (let i = 0; i < 5; i++) b.cyl(.09, .12, .5, 0x7b2ff7, -4 + i * .85, .1, 4.1, 8); planter(b, 3.4, 3.9, 1.8, .5, 0xff4d8d); b.tree(4.1, .1, 2, .85, 3).lamp(-4.2, .1, 2.9).lamp(2.9, .1, 4.2);
    if (t >= 4) goldTrim(b, 7.6, 6, h, -.6, -1.2);
    return [sign('AVM', 2.6, .95, -2.6, h - .5, 1.88, { bg: '#7b2ff7' })];
  },
  holding(b, t) {
    ground(b, 0xd6dde6, 0xb7c2cf);
    const a = 8 + t * 2.2, c = 4 + t * 1.4;
    const skin = (w, d, h, x, y, z, n) => { b.box(w, h, d, 0x16324f, x, y, z); const f = Math.round(h / .8); for (let i = 0; i < f; i++) { const yy = y + (i + .1) * h / f, ph = h / f * .8; for (let k = 0; k < n; k++) { b.pane(w / n - .06, ph, .06, x - w / 2 + w / n * (k + .5), yy, z + d / 2 + .02, 0x3f8fc4); b.pane(.06, ph, d / n - .06, x + w / 2 + .02, yy, z - d / 2 + d / n * (k + .5), 0x3f8fc4); } } for (const sx of [-1, 1]) b.box(.16, h + .1, .16, 0xe8eef4, x + sx * w / 2, y, z + d / 2); b.box(.16, h + .1, .16, 0xe8eef4, x + w / 2, y, z - d / 2); };
    b.box(7.6, 1.4, 6.8, 0xe8eef4, -.5, .1, -.8); for (let i = 0; i < 6; i++) b.pane(1.05, 1, .06, -3.6 + i * 1.24, .3, 2.62, 0xa6d8ee, .05); for (let i = 0; i < 5; i++) b.pane(.06, 1, 1.1, 3.32, .3, -3.5 + i * 1.3, 0xa6d8ee, .05);
    skin(5.2, 4.8, a, -.7, 1.5, -1.1, 5); skin(3.6, 3.4, c, -.7, 1.5 + a, -1.1, 4);
    b.box(5.5, .3, 5.1, 0xe8eef4, -.7, 1.5 + a, -1.1).box(3.9, .3, 3.7, t >= 3 ? GOLD : 0xe8eef4, -.7, 1.5 + a + c, -1.1);
    b.put(cone4(), t >= 2 ? GOLD : 0x3f8fc4, -.7, 1.8 + a + c + .9, -1.1, 1.5, 1.8, 1.5, Math.PI / 4).cyl(.04, .09, 2.6, 0xe8eef4, -.7, 3.4 + a + c, -1.1, 8).glow(.14, 0xff3b30, -.7, 6 + a + c, -1.1);
    if (t >= 1) b.box(1.6, 3 + t, 1.8, 0xe8eef4, 3, .1, -3.1).pane(.06, 2.4 + t, 1.4, 3.83, .4, -3.1, 0xa6d8ee, .2).pane(1.2, 2.4 + t, .06, 3, .4, -2.18, 0xa6d8ee, .2);
    b.cyl(1.2, 1.3, .3, 0xffffff, 2.6, .1, 3.4, 24).cyl(1.05, 1.05, .05, 0x58c6e6, 2.6, .37, 3.4, 24).ball(.42, GOLD, 2.6, .95, 3.4, 1, 2);
    b.tree(-3.9, .1, 3.7, .8, 4).tree(-2.6, .1, 3.8, .7, 4).lamp(.4, .1, 4.1).lamp(4.2, .1, .4); if (t >= 4) goldTrim(b, 5.2, 4.8, 1.5 + a, -.7, -1.1);
    return [sign('HOLDİNG', 3.6, .7, -.7, 1.62, 2.66, { bg: '#16324f', fg: '#ffd98a' })];
  },
  // ---- hizmet binaları ----
  is(b, t) {
    ground(b, 0xe8dcc6, 0xd6c5a5);
    const fl = 4 + t, h = fl * 1.05;
    b.mass(5.4, 1.7, 4.8, -1.1, .1, -1.3, { wall: 0x3c4a5c, trim: 0xf4b942, floors: 1, glass: 0xf6d9a2, wh: .7, cols: 4, colsD: 4 }).mass(4.8, h, 4.2, -1.1, 1.8, -1.3, { wall: 0xf2d5a0, trim: 0xffffff, floors: fl, cols: 4, colsD: 4 });
    b.box(5.2, .35, 4.6, 0x3c4a5c, -1.1, 1.8 + h, -1.3).roofKit(5, 4.4, 2.15 + h, -1.1, -1.3, { c: 0x3c4a5c, solar: false }).cyl(.6, .6, 1, 0xb5733f, .1, 2.6 + h, -2.2, 14).cyl(0.02, .7, .5, 0x8d5a30, .1, 3.6 + h, -2.2, 14); for (const k of [0, 1, 2, 3]) b.box(.08, .5, .08, 0x6b4a2c, .1 + (k % 2 ? .4 : -.4), 2.12 + h, -2.2 + (k > 1 ? .4 : -.4));
    // heykel kaidesi (altın patron heykeli world.js'te eklenir)
    b.cyl(1.3, 1.45, .2, 0xffffff, 2.7, .1, 2.7, 26).box(1.2, .7, 1.2, 0xf6f1e4, 2.7, .3, 2.7).box(1.35, .1, 1.35, GOLD, 2.7, 1, 2.7);
    b.tree(3.9, .1, -3.7, 1).tree(-4.1, .1, 3.8, .85, 1).lamp(-2.4, .1, 3.9).lamp(4.2, .1, .4); planter(b, -.4, 2.1, 2, .45, 0xffd23f); planter(b, 2.2, -1, .45, 2.2, 0xff6f91);
    return [sign('İŞ MERKEZİ', 4, .66, -1.1, 1.72, 1.16, { bg: '#3c4a5c', fg: '#ffd98a' })];
  },
  uni(b, t) {
    ground(b, GRASS, 0); b.slab(3, 4.6, .14, PAVE, -.4, 0, 2.4, .4);
    b.mass(7.6, 2.8, 3.6, -.4, .1, -2, { wall: 0xb8604a, trim: 0xfff4df, floors: 2, cols: 7, colsD: 3 }).box(7.9, .25, 3.9, 0xfff4df, -.4, 2.9, -2).roof(7.9, 1.2, 3.9, 0x4d6b7c, -.4, 3.1, -2);
    b.box(3, 3.7, 1.4, 0xfff4df, -.4, .1, .1); for (let i = 0; i < 4; i++) b.cyl(.14, .17, 2.7, 0xffffff, -1.6 + i * .8, .4, 1.05, 12); b.box(3.2, .3, 1.7, 0xffffff, -.4, .1, .6).box(3.2, .4, 1.6, 0xffffff, -.4, 3.1, .55).put(tri(), 0xfff4df, -.4, 3.5, 1.3, 3.2, 1, .2).roof(3.2, 1, 1.6, 0x4d6b7c, -.4, 3.5, .5);
    b.box(.9, 1.9, .1, 0x5b3423, -.4, .4, .84);
    const th = 2 + t * .7; b.box(1.7, th, 1.7, 0xb8604a, -.4, 3.8, -2).box(1.9, .2, 1.9, 0xfff4df, -.4, 3.8 + th, -2).cyl(.5, .5, .08, 0xffffff, -.4, 0, 0).put(disc(), 0xffffff, -.4, 3.2 + th, -1.12, .55, .08, .55, 0, Math.PI / 2).box(.05, .36, .05, 0x222222, -.4, 3.2 + th, -1.05).box(.26, .05, .05, 0x222222, -.28, 3.18 + th, -1.05).dome(.95, t >= 3 ? GOLD : 0x4d6b7c, -.4, 4 + th, -2, 1.1).cyl(.03, .05, 1, GOLD, -.4, 5 + th, -2);
    for (const [x, z, k] of [[-3.9, 1.2, 0], [-3.4, 3.6, 2], [3.2, 1, 3], [3.8, 3.5, 0], [4, -.9, 1]]) b.tree(x, .1, z, .95, k);
    b.box(1.2, .1, .4, 0x9a6a42, 2.1, .4, 2.6).box(.1, .3, .4, 0x555555, 1.6, .1, 2.6).box(.1, .3, .4, 0x555555, 2.6, .1, 2.6).lamp(1.5, .1, 4.2).lamp(-2.3, .1, 4.2);
    return [sign('ÜNİVERSİTE', 2.9, .36, -.4, 3.3, 1.37, { bg: '#fff4df', fg: '#7a2e1d' })];
  },
  // satılık arsa
  liman(b, t) { // 16 × 26 rıhtım; deniz +x yönünde
    const cs = [0x9b3a2e, 0x2f6690, 0x3b7a57, 0xc9822b, 0xb9bdc0, 0x7a2f44, 0x254a73, 0xd8d3c6], Y = 0xe3a72a, CB = [0x9b3a2e, 0xc9822b, 0x2f6690], BX = new T.BoxGeometry(1, 1, 1);
    b.slab(15.4, 25.4, .06, 0x565c66, 0, 0, 0, .5); for (const x of [4.1, 7]) b.box(.12, .05, 25, 0x9aa3ab, x, .06, 0); for (let i = 0; i < 12; i++) b.box(.3, .01, 1.1, 0xf5c542, 7.45, .07, -12 + i * 2.18);
    for (let k = 0; k < 9; k++) b.cyl(.13, .17, .3, 0x22282d, 7.5, .05, -12 + k * 3, 10);
    const n = 1 + (t >= 1) + (t >= 3); // vinçler
    for (let k = 0; k < n; k++) { const z = [-6.5, 2.5, 9.6][k], c = CB[k];
      for (const x of [4.1, 7]) for (const s of [-1, 1]) b.box(.3, 7.4, .3, c, x, .3, z + s * 1.5).box(.4, .3, .7, 0x2a2f34, x, .05, z + s * 1.5);
      for (const s of [-1, 1]) { b.box(3.2, .26, .26, c, 5.55, 3.6, z + s * 1.5).box(3.2, .3, .3, c, 5.55, 7.5, z + s * 1.5).put(BX, c, 5.55, 5.6, z + s * 1.5, .16, 4.7, .16, 0, 0, .66).put(BX, 0xaab2b8, 7.5, 9.1, z + s * .5, 7, .05, .05, 0, 0, -.33).put(BX, 0xaab2b8, 2.6, 9.1, z + s * .5, 4.4, .05, .05, 0, 0, .56); }
      for (const x of [4.1, 7]) b.box(.26, .26, 3.2, c, x, 7.5, z).box(.22, .22, 3.2, c, x, 3.6, z);
      b.box(15.5, .32, .22, c, 6.2, 7.9, z - .5).box(15.5, .32, .22, c, 6.2, 7.9, z + .5); for (let i = 0; i < 16; i++) b.box(.08, .12, 1, c, -1.2 + i, 8, z); b.box(.24, 2.6, .24, c, 4.9, 8, z - .5).box(.24, 2.6, .24, c, 4.9, 8, z + .5).box(.24, .24, 1.2, c, 4.9, 10.5, z);
      b.box(1.9, .75, 1.15, 0x59646d, .4, 8.2, z).box(1, .7, 1, 0xe9ecee, 9.4 + k * .8, 7, z).pane(.05, .4, .8, 9.93 + k * .8, 7.1, z, 0x28404f).box(.03, 3.2, .03, 0x33383c, 10.6, 4.4, z - .4).box(.03, 3.2, .03, 0x33383c, 10.6, 4.4, z + .4).box(.9, .12, 2.2, Y, 10.6, 4.3, z).box(.94, .8, 2.45, cs[k * 3 + 1], 10.6, 3.45, z).glow(.07, 0xff3b30, 13.9, 8.3, z); }
    for (let r = 0; r < 6; r++) for (let q = 0; q < 6; q++) { if (q > 1 + t || (r === 2 && q > 3)) continue; const x = -4.4 + r * 1.12 + (r > 2 ? .7 : 0), z = -11 + q * 2.75, hh = 1 + Math.floor(b.rnd() * (1.6 + t * .75)); for (let y = 0; y < hh; y++) { const c = cs[Math.floor(b.rnd() * 8)]; b.box(.98, .84, 2.5, c, x, .06 + y * .87, z).box(.9, .74, .03, (c & 0xfefefe) / 2 | 0, x, .11 + y * .87, z + 1.25); for (let i = 0; i < 5; i++) b.box(.02, .7, .05, (c & 0xfefefe) / 2 | 0, x + .5, .12 + y * .87, z - 1 + i * .5); } }
    b.box(4.6, 2.6, 6, 0xdfe3ea, -4.9, .05, 9).roof(5, 1, 6.4, 0x4d6b7c, -4.9, 2.65, 9); for (const z of [-1.8, 0, 1.8]) b.box(.06, 1.7, 1.3, 0x3f5a70, -2.57, .06, 9 + z); for (const x of [-1.2, 1.2]) b.box(1.5, 1.8, .06, 0x3f5a70, -4.9 + x, .06, 12.03);
    b.mass(2.6, 3 + t * .5, 2.6, -6, .05, 3.6, { wall: 0xe9e2d2, trim: 0x1d3557, floors: 3, band: true, sill: false }).roofKit(2.6, 2.6, 3.05 + t * .5, -6, 3.6, { c: 0x1d3557, solar: false });
    for (const [x, z, c] of [[1.4, 7.4, 0xe3a72a], [2.6, 11.2, 0xb3352c]].slice(0, 1 + (t >= 2))) b.box(.7, .5, 1.5, c, x, .25, z).box(.6, .55, .6, 0x2a3036, x, .75, z - .3).box(.1, 1.7, .1, 0x3a4148, x - .25, .2, z + .8).box(.1, 1.7, .1, 0x3a4148, x + .25, .2, z + .8).box(.9, .7, 1.1, cs[t], x, .5, z + 1.45);
    if (t >= 2) { b.cyl(.55, .85, 4.6, 0xf4f1ea, 6.9, .05, 12, 20).cyl(.68, .74, .8, 0xc23b32, 6.9, 1.4, 12, 20).cyl(.6, .66, .8, 0xc23b32, 6.9, 3, 12, 20).cyl(.72, .72, .1, 0x33383c, 6.9, 4.65, 12, 20).cyl(.36, .36, .7, 0xbfe0e6, 6.9, 4.75, 12, 14).glow(.24, 0xfff0b0, 6.9, 5.1, 12).dome(.46, 0xc23b32, 6.9, 5.45, 12, .8); }
    for (const z of [-12, -2, 7]) b.lamp(-7.3, .05, z, 3.6);
    return [sign('LİMAN', 2.8, .8, -4.9, 2.25, 12.1, { bg: '#1d3557' }), sign('LİMAN', 3.4, .8, -2.5, 2.25, 9, { bg: '#1d3557', axis: 'x' })];
  },
  hava(b, t) { // 64 × 18; pist +z tarafında, terminal şehir tarafında
    const G = 0x9aa3ab, W = 0xf2f4f5;
    b.slab(63, 5, .06, 0x515b69, 0, 0, 5.2, .6).slab(40, 9.6, .05, 0xbfc8d0, -2, 0, -3.2, .6).box(3, .062, 4, 0x515b69, -20, 0, 1.6).box(3, .062, 4, 0x515b69, 16, 0, 1.6);
    for (let i = 0; i < 17; i++) b.box(1.7, .012, .16, W, -25.6 + i * 3.2, .062, 5.2); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) b.box(2.2, .012, .28, W, s * 29.6, .062, 3.7 + i * .6); b.box(60, .012, .08, W, 0, .062, 5.2 + s * 2.3); }
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) b.glow(.055, i % 13 ? 0xfff0c4 : 0x59d08a, -30 + i * 2.4, .1, 5.2 + s * 2.62); for (let i = 0; i < 14; i++) b.box(.9, .012, .1, 0xf5c542, -19 + i * 2.7, .062, 1.5);
    const L = 13 + t * 2.4, x0 = -4; // terminal
    b.box(L, 2.2, 3.4, W, x0, .05, -6).box(L + .5, .18, 4.4, 0xdfe3ea, x0, 2.25, -5.8); const m = Math.round(L / 1.1); for (let i = 0; i < m; i++) { const x = x0 - L / 2 + (i + .5) * L / m; b.pane(L / m * .86, 1.7, .06, x, .35, -4.27, 0x6fa9c9, .2).box(.07, 2.2, .14, 0xffffff, x + L / m / 2, .05, -4.24); }
    for (let i = 0; i < 3; i++) b.pane(.06, 1.7, .9, x0 + L / 2 + .03, .35, -7.1 + i * 1.1, 0x6fa9c9, .2);
    const wv = 5 + t; for (let i = 0; i < wv; i++) { const w = L / wv, x = x0 - L / 2 + (i + .5) * w; b.put(new T.CylinderGeometry(1, 1, 1, 22, 1, false, -Math.PI / 2, Math.PI), 0x4f8f9b, x, 2.4, -5.9, w * .5, 4.3, .95, 0, -Math.PI / 2, 0).pane(w * .8, .05, .5, x, 2.42, -3.85, 0x6fa9c9, .3); }
    for (let i = 0; i < 1 + Math.min(3, t); i++) { const x = x0 - L / 2 + 2.6 + i * 5.2; b.box(.9, .8, 3, W, x, 1, -2.9).pane(.04, .4, 2.6, x + .47, 1.2, -2.9, 0x28404f).cyl(.14, .14, 1, G, x, .05, -1.8, 10); }
    if (t >= 1) b.cyl(.62, .85, 6.4, W, 13.4, .05, -6, 20).cyl(1.45, .8, .9, 0xdfe3ea, 13.4, 6.4, -6, 20).cyl(1.5, 1.35, .95, 0x24485e, 13.4, 7.3, -6, 12).cyl(1.7, 1.7, .16, W, 13.4, 8.25, -6, 20).cyl(.04, .06, 1.6, G, 13.4, 8.4, -6, 6).glow(.1, 0xff3b30, 13.4, 10, -6).box(3, 1.4, 2.4, W, 13.4, .05, -6).pane(2.6, .7, .05, 13.4, .4, -4.78, 0x6fa9c9);
    for (let i = 0; i < (t >= 2) + (t >= 4); i++) { const x = 20.4 + i * 6.4; b.put(new T.CylinderGeometry(1, 1, 1, 26, 1, false, -Math.PI / 2, Math.PI), [0x4d6b7c, 0x7a5a50][i], x, .05, -5.4, 2.9, 5.4, 3.1, 0, -Math.PI / 2, 0).box(4.6, 2.1, .06, 0x2a3a46, x, .05, -2.68); for (let k = 0; k < 4; k++) b.box(.05, 2.1, .08, 0xc9d0da, x - 1.7 + k * 1.15, .05, -2.66); }
    for (const [x, z, c] of [[1.4, 0, 0xe3a72a], [-14.4, -.6, 0xf2f4f5], [-9, .3, 0xb3352c]].slice(0, 1 + Math.min(2, t))) b.box(1.3, .4, .7, c, x, .15, z).box(.45, .4, .66, 0x2a3a46, x + .35, .55, z);
    for (let i = 0; i < 6; i++) b.lamp(-24 + i * 9.4, .05, -8.3, 3.4); for (let i = 0; i < 12; i++) if (Math.abs(-27 + i * 5 - 28) > 4) b.bush(-27 + i * 5, .05, -8.6, 1.5);
    return [sign('HAVAALANI', 6.4, 1, x0, 3.9, -3.7, { bg: '#c8102e' })];
  },
  cami(b) { // Osmanlı üslubu: merkez kubbe, yarım kubbeler, son cemaat yeri, şadırvan, iki minare
    const S = 0xe9e0cf, S2 = 0xd6cbb6, L = 0x74858f, G = GOLD, rib = new T.TorusGeometry(1, .011, 4, 20, Math.PI), X = -1, Z = -1.5;
    const alem = (x, y, z, s = 1) => b.cyl(.02 * s, .03 * s, .5 * s, G, x, y, z, 8).ball(.085 * s, G, x, y + .16 * s, z, 1, 2).ball(.055 * s, G, x, y + .32 * s, z, 1, 2).put(new T.TorusGeometry(1, .22, 6, 18, Math.PI * 1.45), G, x, y + .62 * s, z, .1 * s, .1 * s, .1 * s, Math.PI / 4, 0, -Math.PI * .72 - Math.PI / 2 + Math.PI * .5);
    const kubbe = (r, x, y, z, sy = .82, n = 6) => { b.cyl(r * 1.05, r * 1.05, .1, S2, x, y - .08, z, 28).dome(r, L, x, y, z, sy); for (let i = 0; i < n; i++) b.put(rib, 0x8b9aa3, x, y, z, r * 1.004, r * sy * 1.004, r * 1.004, i * Math.PI / n); };
    const pencere = (x, y, z, w, h, yon, isik = .3) => { const d = .05; if (yon === 'z') b.box(w + .14, h + .1, .06, 0xf6f0e2, x, y - .05, z).pipe(w / 2 + .07, .06, 0xf6f0e2, x, y + h, z, 'z', 18).pane(w, h, d, x, y, z + .03, 0x3f6d86, isik).pipe(w / 2, .1, 0x3f6d86, x, y + h, z, 'z', 18); else b.box(.06, h + .1, w + .14, 0xf6f0e2, x, y - .05, z).pipe(w / 2 + .07, .06, 0xf6f0e2, x, y + h, z, 'x', 18).pane(d, h, w, x + .03, y, z, 0x3f6d86, isik).pipe(w / 2, .1, 0x3f6d86, x, y + h, z, 'x', 18); };
    ground(b, 0xe3d9c6, 0xd6c5a5); b.slab(7.2, 6.6, .3, S2, X, .1, Z, .15);
    b.box(6, 3, 5.4, S, X, .4, Z).box(6.2, .14, 5.6, S2, X, 3.3, Z).box(6.1, .1, 5.5, S2, X, 1.75, Z); // harim
    for (const u of [-2.2, -1.1, 1.1, 2.2]) pencere(X + u, 2.15, Z + 2.71, .5, .6, 'z', .25 + b.rnd() * .5); for (const u of [-1.9, -.65, .65, 1.9]) { pencere(X + 3.01, 2.15, Z + u, .5, .6, 'x', b.rnd()); pencere(X + 3.01, .75, Z + u, .52, .62, 'x', b.rnd()); }
    b.box(4.7, 1, 4.5, S, X, 3.44, Z).box(4.85, .1, 4.65, S2, X, 4.4, Z); // ayak
    for (const [dx, dz] of [[2.05, 0], [-2.05, 0], [0, 1.95], [0, -1.95]]) kubbe(1.22, X + dx, 3.55, Z + dz, .8, 4);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) { b.cyl(.62, .62, .3, S, X + dx * 2.4, 3.44, Z + dz * 2.1, 16); kubbe(.6, X + dx * 2.4, 3.78, Z + dz * 2.1, .85, 3); b.cyl(.2, .24, 1.35, S, X + dx * 2, 4.4, Z + dz * 1.95, 8).put(new T.ConeGeometry(1, 1, 8), L, X + dx * 2, 6, Z + dz * 1.95, .27, .5, .27); }
    b.cyl(2.1, 2.14, .8, S, X, 4.45, Z, 32); for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); b.put(new T.BoxGeometry(1, 1, 1), 0x3f6d86, X + c * 2.12, 4.86, Z + s * 2.12, .05, .46, .3, -a, 0, 0, i % 3 ? .3 : .9); b.box(.12, .78, .12, S2, X + Math.cos(a + .196) * 2.14, 4.46, Z + Math.sin(a + .196) * 2.14, -a); }
    kubbe(2.12, X, 5.3, Z, .84, 12); alem(X, 7.06, Z, 1.5);
    const pz = Z + 3.6; // son cemaat yeri
    b.slab(6.4, 1.9, .3, S2, X, .1, pz, .1).box(6.4, .32, 1.75, S, X, 2, pz).box(6.5, .07, 1.85, S2, X, 2.32, pz);
    for (let i = 0; i < 6; i++) { const x = X - 3 + i * 1.2; b.cyl(.085, .1, 1.5, 0xf2ede2, x, .4, pz + .75, 14).box(.27, .12, .27, S2, x, 1.88, pz + .75).box(.25, .08, .25, S2, x, .38, pz + .75); }
    for (let i = 0; i < 5; i++) { const x = X - 2.4 + i * 1.2; b.put(new T.TorusGeometry(1, .13, 6, 16, Math.PI), i % 2 ? 0xa65a4a : S, x, 1.62, pz + .75, .5, .42, .8); kubbe(.52, x, 2.4, pz, .8, 3); } b.cyl(.085, .1, 1.5, 0xf2ede2, X + 3, .4, pz - .1, 14);
    b.box(1.1, 1.6, .1, 0xf6f0e2, X, .4, Z + 2.74).box(.78, 1.3, .1, 0x5b3a22, X, .4, Z + 2.79).box(.02, 1.3, .12, 0x2e1c10, X, .4, Z + 2.8).box(.9, .2, .1, 0x1f6f78, X, 1.74, Z + 2.8);
    for (const [x, z] of [[X + 3.35, Z + 2.95], [X - 3.35, Z + 2.95]]) { // minareler
      b.box(.95, 2.6, .95, S, x, .1, z).box(1.05, .12, 1.05, S2, x, 2.6, z).cyl(.32, .46, .7, S, x, 2.7, z, 12).cyl(.27, .31, 4, S, x, 3.4, z, 16); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.box(.035, 3.9, .035, S2, x + Math.cos(a) * .295, 3.42, z + Math.sin(a) * .295); }
      for (const y of [5.9, 7.4]) { b.cyl(.56, .28, .34, S2, x, y, z, 16).cyl(.6, .6, .06, S, x, y + .34, z, 16).torus(.56, .02, 0xf6f0e2, x, y + .66, z, Math.PI / 2); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; b.box(.035, .27, .035, 0xf6f0e2, x + Math.cos(a) * .56, y + .39, z + Math.sin(a) * .56); if (i % 2) b.glow(.035, 0xfff0b8, x + Math.cos(a) * .62, y + .33, z + Math.sin(a) * .62); } for (let i = 0; i < 4; i++) { const a = i * 1.571 + .78; b.pipe(.055, .2, 0x9aa3ab, x + Math.cos(a) * .42, y + .78, z + Math.sin(a) * .42, 'z', 10); } }
      b.cyl(.23, .26, 1.8, S, x, 7.4, z, 16).cyl(.32, .27, .12, S2, x, 9.2, z, 16).put(new T.ConeGeometry(1, 1, 20), L, x, 10.1, z, .31, 1.6, .31); alem(x, 10.85, z, .9); }
    b.cyl(.95, 1, .14, S2, 3.1, .12, 2.6, 8).cyl(.42, .46, .55, 0xf2ede2, 3.1, .26, 2.6, 8).cyl(.38, .38, .03, 0x5bc8e8, 3.1, .8, 2.6, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.cyl(.04, .05, 1.2, 0xf2ede2, 3.1 + Math.cos(a) * .85, .26, 2.6 + Math.sin(a) * .85, 8); } b.cyl(1, 1, .12, S, 3.1, 1.44, 2.6, 8); kubbe(.92, 3.1, 1.6, 2.6, .6, 4); alem(3.1, 2.14, 2.6, .6); // şadırvan
    b.tree(3.7, .1, -3.9, 1.05, 1).tree(3.9, .1, -.4, .8, 1).tree(-4.1, .1, 4, .7, 3).tree(3.9, .1, 4.3, .5, 3); planter(b, 1.4, 4.35, 2, .4, 0xd23b4b); planter(b, -2.9, 4.35, 1.6, .4, 0xf2ede2); b.lamp(4.2, .1, 1); b.lamp(-.1, .1, 4.2);
    return [];
  },
  bos(b, t) { // satılık rıhtım
    b.box(.14, 1.9, .14, 0x6d757b, -1.6, .1, 1.6).box(.14, 1.9, .14, 0x6d757b, 1.6, .1, 1.6).box(4.4, 1.7, .1, 0xffffff, 0, 1.4, 1.68);
    for (let i = 0; i < 7; i++) b.cyl(.03, .2, .5, 0xe8641c, -4.5 + i * 1.5, .1, 3.6, 12).box(.44, .05, .44, 0xe8641c, -4.5 + i * 1.5, .06, 3.6); for (let i = 0; i < 3; i++) b.box(1.8, .5, .5, 0xc9c5ba, 3 + (i % 2) * .4, .06 + i * .5, -2);
    return [sign('SATILIK', 4, 1.4, 0, 2.25, 1.75, { bg: '#e63946' })];
  },
  arsa(b) {
    b.slab(9.4, 9.4, .12, 0x9ccc65, 0, 0, 0, .9).slab(6.6, 6.6, .15, 0xc9a26d, 0, 0, 0, 1.2);
    for (let i = 0; i < 12; i++) b.ball(.12 + b.rnd() * .16, 0xb59363, -3 + b.rnd() * 6, .16, -3 + b.rnd() * 6, .5, 0);
    for (let i = 0; i < 8; i++) for (const s of [0, 1]) { const u = -4.2 + i * 1.2; b.box(s ? .1 : .1, .6, .1, 0xf6f1e4, s ? 4.3 : u, .1, s ? u : 4.3); }
    b.box(8.5, .1, .06, 0xf6f1e4, 0, .48, 4.3).box(.06, .1, 8.5, 0xf6f1e4, 4.3, .48, 0);
    b.box(.14, 1.7, .14, 0x8a5a34, -.95, .1, 1.6).box(.14, 1.7, .14, 0x8a5a34, .95, .1, 1.6).box(2.6, 1.1, .1, 0xffffff, 0, 1.2, 1.68);
    b.tree(-3.7, .1, -3.6, 1).tree(3.6, .1, -3.8, .85, 1).bush(-3.8, .1, 3.4, 1.1).bush(3.6, .1, 3.3, 1);
    return [sign('SATILIK', 2.4, .9, 0, 1.75, 1.75, { bg: '#e63946' })];
  },
};

import * as T from 'three';
const b0 = new T.BoxGeometry(1, 1, 1);
let _s, _t, _c, _d;
const cone4 = () => _c ??= new T.ConeGeometry(1, 1, 4);
const disc = () => _d ??= new T.CylinderGeometry(1, 1, 1, 24);
const tri = () => { if (_t) return _t; const s = new T.Shape([new T.Vector2(-.5, 0), new T.Vector2(.5, 0), new T.Vector2(0, 1)]); return _t = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); };
const starG = () => { if (_s) return _s; const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? .45 : 1, a = Math.PI / 2 + i * Math.PI / 5; p.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r)); } return _s = new T.ExtrudeGeometry(new T.Shape(p), { depth: .6, bevelEnabled: false }); };
/** Çevre mahallesi: Akdeniz tipi apartman ve villalar */
export function home(b, x, z, k) {
  const pal = [[0xe9dcc3, 0xf6f1e6, 0xb5583a], [0xd8a987, 0xf3e6d3, 0x9d4a33], [0xdfe0da, 0xffffff, 0x8f4a35], [0xc9b79b, 0xf1e9da, 0xa9573c], [0xe3c79a, 0xfaf3e3, 0x94452f], [0xb9c3c2, 0xf3f3ee, 0x7d4433]][k % 6], fl = 2 + (k * 7 % 3), w = 3.3 + (k % 3) * .25, d = 3.2 + (k % 2) * .3, fh = .98, h = fl * fh, y = .14, shut = [0x3f6b5c, 0x3a5673, 0x7a4a34, 0x4f5a4a][k % 4], shop = k % 5 === 1;
  const X = x, Z = z, [wall, trim, tile] = pal; b.box(w + .1, .16, d + .1, 0x9b948a, X, y - .04, Z).box(w, h, d, wall, X, y, Z);
  const win = (u, f, axis, door) => { const yy = y + f * fh + (door ? .05 : .28), ph = door ? .74 : .5, pw = door ? .52 : .4, F = axis === 'z', px = F ? X + u : X + w / 2, pz = F ? Z + d / 2 : Z + u, o = (dw, dh, dt, c, du, dy, out) => b.box(F ? dw : dt, dh, F ? dt : dw, c, px + (F ? du : out), yy + dy, pz + (F ? out : du)); o(pw + .1, ph + .1, .03, trim, 0, -.05, .012); b.pane(F ? pw : .02, ph, F ? .02 : pw, px + (F ? 0 : .025), yy, pz + (F ? .025 : 0), 0x35505f); o(.025, ph, .02, trim, 0, 0, .035); o(pw, .022, .02, trim, 0, ph * .62, .035); if (!door) { o(pw + .16, .035, .09, trim, 0, -.08, .04); for (const s of [-1, 1]) o(pw * .46, ph + .04, .025, shut, s * (pw * .76), -.02, .03); } };
  for (let f = 0; f < fl; f++) { const g0 = f === 0; for (const u of [-w * .31, w * .31]) if (!(g0 && shop)) win(u, f, 'z', !g0 && u > 0); for (const u of [-d * .3, d * .3]) if (!(g0 && shop)) win(u, f, 'x', !g0 && u < 0 && k % 2); if (!g0) { b.balcony(1.15, X + w * .31, y + f * fh - .03, Z + d / 2, 'z', { rail: k % 2 ? 0x2f3437 : 0xf0eee8, glass: k % 4 === 2 }); if (k % 2) b.balcony(1.1, X + w / 2, y + f * fh - .03, Z - d * .3, 'x', { rail: 0x2f3437 }); b.box(w + .05, .05, d + .05, trim, X, y + f * fh - .06, Z); } }
  if (shop) { b.pane(w * .84, .62, .03, X, y + .1, Z + d / 2 + .015, 0x2f4652, .2).box(w * .92, .16, .06, shut, X, y + .76, Z + d / 2 + .03).awning(w * .86, shut, 0xf1ece0, X, y + .76, Z + d / 2, 'z', .6); }
  else { b.box(.46, .82, .03, 0x5b3a26, X, y, Z + d / 2 + .015).box(.34, .66, .02, 0x6e4830, X, y + .07, Z + d / 2 + .03).ball(.018, 0xc9a24a, X + .15, y + .4, Z + d / 2 + .05, 1, 1).box(.8, .05, .5, trim, X, y + .88, Z + d / 2 + .22).box(.7, .08, .4, 0xb5aea2, X, y - .1, Z + d / 2 + .2); }
  for (const [u, f] of [[-w * .02, 1], [w * .12, fl - 1]]) b.box(.3, .2, .14, 0xd6d9d8, X + u - .1, y + f * fh + .34, Z + d / 2 + .08).cyl(.001, .001, .001, 0x333333, X, y, Z);
  b.cyl(.018, .018, h, 0xb9b3a6, X - w / 2 + .1, y, Z + d / 2 + .025, 6).cyl(.018, .018, h, 0xb9b3a6, X + w / 2 + .025, y, Z + d / 2 - .1, 6);
  const top = y + h; if (k % 4 === 3) { b.roofKit(w, d, top, X, Z, { c: trim, solar: true }); }
  else { b.box(w + .5, .06, d + .5, trim, X, top - .02, Z).put(hip(), tile, X, top + .04, Z, w + .56, .95, d + .56).box(.26, .62, .26, wall, X - w * .24, top + .42, Z - d * .2).box(.32, .05, .32, 0x7d7a74, X - w * .24, top + 1.04, Z - d * .2).cyl(.05, .06, .14, 0xa4583a, X - w * .24, top + 1.08, Z - d * .2, 8); }
  b.put(dish(), 0xe4e5e2, X + w * .36, top + (k % 4 === 3 ? .36 : .5), Z + d * .1, .17, .17, .17, .8, .9);
}
let _h, _dh; const hip = () => { if (_h) return _h; const g = new T.BufferGeometry(), a = [-.5, 0, .5], c = [.5, 0, .5], e = [.5, 0, -.5], f = [-.5, 0, -.5], r0 = [0, 1, .12], r1 = [0, 1, -.12]; g.setAttribute('position', new T.Float32BufferAttribute([a, c, r0, e, f, r1, c, e, r1, c, r1, r0, f, a, r0, f, r0, r1].flat(), 3)); g.computeVertexNormals(); return _h = g; };
const dish = () => _dh ??= new T.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, .9).toNonIndexed();
export function palm(b, x, z, s = 1, y = .1) { b.plant(5, x, y, z, s); }
export function makeBuilding(kind, tier) { const b = new Builder(kind.length * 31 + tier); const signs = F[kind](b, tier) || []; return { ...b.finish(), signs }; }
