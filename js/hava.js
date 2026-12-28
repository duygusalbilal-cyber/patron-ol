// Havaalanı uçakları, yağmur ve kar
import * as T from 'three';
import { Builder } from './build.js?v=31';

const BX = new T.BoxGeometry(1, 1, 1);
/** Yolcu uçağı, burun +x yönünde, tekerler y = 0 */
export function jet(col = 0xc8102e) {
  const b = new Builder(3), W = 0xf4f6f8, G = 0x9aa3ab; b.surf = 7;
  b.pipe(.62, 6.2, W, 0, 1.35, 0, 'x', 20).ball(.62, W, 3.1, 1.35, 0, 1, 3).put(new T.ConeGeometry(.62, 2.3, 20), W, -4.22, 1.48, 0, 1, 1, .98, 0, 0, Math.PI / 2 - .11).pipe(.632, 5.6, col, 0, 1.06, 0, 'x', 20);
  b.pipe(.625, 5.5, W, 0, 1.36, 0, 'x', 20);
  for (const s of [-1, 1]) { b.put(BX, W, -.75, 1.02, s * 2.35, 1.35, .1, 4.3, s * .46).put(BX, G, -1.52, 1.06, s * 3.95, .8, .12, .9, s * .46).put(BX, col, -1.78, 1.32, s * 4.42, .5, .6, .06, 0, 0, .4).put(BX, W, -4.55, 1.72, s * .95, .7, .07, 1.7, s * .5);
    b.pipe(.3, 1.25, W, .15, .68, s * 1.6, 'x', 16).pipe(.31, .16, col, .8, .68, s * 1.6, 'x', 16).pipe(.22, .06, 0x15181c, .86, .68, s * 1.6, 'x', 14); b.cyl(.14, .14, .3, 0x1a1d20, -.5, .0, s * .55, 10).cyl(.05, .05, .8, G, -.5, .1, s * .55, 6);
    for (let i = 0; i < 17; i++) b.pane(.13, .17, .02, 2.2 - i * .28, 1.42, s * .615, 0x1b2a35, 0); }
  b.pane(.3, .2, .8, 3.28, 1.52, 0, 0x14202a, 0).cyl(.1, .1, .2, 0x1a1d20, 2.5, 0, 0, 10).cyl(.04, .04, .8, G, 2.5, .1, 0, 6).put(BX, col, -4.5, 2.62, 0, 1.15, 1.9, .1, 0, 0, .52);
  return b.finish();
}
/** Tek uçak: kalkış, uzaklaşma, iniş ve pist başına dönüş (54 sn) */
export class Planes {
  constructor(scene, mk, x, z) { this.z = z; this.x = x; this.list = [0xc8102e, 0x1f6fb5].map((c, i) => { const g = mk(jet(c)); g.rotation.order = 'YZX'; g.visible = false; scene.add(g); return { g, t: i * 27 }; }); }
  update(dt, n) {
    this.list.forEach((p, i) => {
      if (i >= n) { p.g.visible = false; return; } p.t = (p.t + dt) % 54; const t = p.t, g = p.g; let x, y = 0, yaw = 0, pit = 0, rol = 0, vis = true;
      if (t < 18) { if (t < 7) x = -26 + .92 * t * t; else { const k = t - 7; x = 19.1 + 12.9 * k + 1.1 * k * k; y = .42 * k * k; pit = Math.min(.24, k * .12); rol = -Math.min(.3, Math.max(0, k - 3) * .08); yaw = Math.max(0, k - 3) * .05; } }
      else if (t < 22) vis = false, x = 0;
      else if (t < 36) { const k = 36 - t; x = -22 - 15 * k; y = k < 1 ? .25 * k * k : .25 + (k - 1) * 1.7; pit = k < 2 ? .07 : -.03; }
      else if (t < 42) { const k = t - 36; x = -22 + 15 * k - 1.25 * k * k; }
      else if (t < 44) { x = 23; yaw = (t - 42) / 2 * Math.PI; }
      else if (t < 52) { x = 23 - (t - 44) / 8 * 49; yaw = Math.PI; }
      else { x = -26; yaw = Math.PI + (t - 52) / 2 * Math.PI; }
      g.visible = vis; g.position.set(this.x + x, .22 + y, this.z + (yaw && t < 18 ? -Math.pow(t - 10, 2) * .5 : 0)); g.rotation.set(rol, yaw, pit);
    });
  }
}
/** Yağmur ve kar: kameranın baktığı yerin çevresinde sonsuz dönen kutu */
export class Weather {
  constructor(scene) {
    const mk = (n, line) => {
      const p = [], q = []; for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; p.push(...a); q.push(0); if (line) { p.push(...a); q.push(1); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aE', new T.Float32BufferAttribute(q, 1));
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, c: { value: new T.Vector3() }, a: { value: 0 }, s: { value: 90 }, px: { value: 3 } },
        vertexShader: `attribute float aE; uniform float t, s, px; uniform vec3 c; varying float vA; void main(){ vec3 b = vec3(s, s*.55, s); vec3 p = position; ${line ? 'p.y -= t*1.35; p.x -= t*.12;' : 'p.y -= t*(.032+.04*position.z); p.x += sin(t*.7 + position.y*40.)*.012; p.z += cos(t*.5 + position.x*40.)*.012;'} p = fract(p - c/b); p = p*b + c - vec3(b.x*.5, 0., b.z*.5); ${line ? 'p.y += aE*2.6; p.x += aE*.16;' : ''} vA = ${line ? '1. - aE' : '1.'}; vec4 v = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*v; gl_PointSize = clamp(px*(.42+position.x)*110./max(20.,-v.z),1.,19.); }`,
        fragmentShader: `uniform float a; varying float vA; void main(){ ${line ? 'gl_FragColor = vec4(.78,.86,.95, a*.8*vA);' : 'float d = length(gl_PointCoord-.5); if (d > .5) discard; gl_FragColor = vec4(1.,1.,1., a*(1.-smoothstep(.12,.5,d))*.95);'} }` });
      const o = line ? new T.LineSegments(g, m) : new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 12; o.visible = false; scene.add(o); return o;
    };
    this.rain = mk(2600, true); this.snow = mk(3300, false); this.r = this.s = 0;
  }
  update(dt, cam, dpr, storm, snow) {
    this.r += ((storm ? 1 : 0) - this.r) * Math.min(1, dt * .8); this.s += ((snow && !storm ? 1 : 0) - this.s) * Math.min(1, dt * .8);
    for (const [o, v] of [[this.rain, this.r], [this.snow, this.s]]) { o.visible = v > .02; if (!o.visible) continue; const u = o.material.uniforms; u.t.value += dt; u.a.value = v; u.s.value = Math.max(55, cam.dist * 1.15); u.c.value.set(cam.x, 0, cam.z); u.px.value = 3.4 * dpr; }
  }
}
/** Şehir temaları: ağaç tonları, çim, kar örtüsü, gökyüzü */
export const TEMA = {
  yaz: { ad: 'Yaz' },
  bahar: { ad: 'Bahar', tint: [[0xf0a8c4, 0xffd3e2], [0x7fae4a, 0xa5c95e], [0xffffff, 0xf7dbe6], [0xf293b6, 0xffc2d8], [0x4a7f4c, 0x679a62], [0x6f9a3e, 0x8ab14c], [0x7fb04a, 0xa9cc62]], cim: [1.15, 1.2, .95] },
  sonbahar: { ad: 'Sonbahar', tint: [[0xc8641c, 0xe29a2e], [0xa83a1e, 0xd06a24], [0xd99a22, 0xf0c040], [0x9c2f22, 0xc9512a], [0x5a7440, 0x74864a], [0x8a8a3a, 0xa59a44], [0x9a6a2a, 0xb98a3a]], cim: [1.5, .92, .55], hor: 0xe8cfae },
  kis: { ad: 'Kış', tint: [[0xa9b7b4, 0xdfe8ea], [0x9fb0ab, 0xd3dfe0], [0xb9a48c, 0xe2ddd4], [0xc7ced2, 0xeef3f5], [0x6d8a7a, 0xb9ccc6], [0x7f9a6a, 0xa3b795], [0xaebcb9, 0xe2eaec]], kar: 1, hor: 0xc9d8e6 },
  neon: { ad: 'Neon', gece: 1, hor: 0x6a1f8a, zen: 0x0a0630, sun: 0xd070ff, tint: [[0x2f7f8a, 0x3fb0a8], [0x5a3f9a, 0x7a5ac0], [0xb0408a, 0xe060b0], [0xd050a0, 0xff80d0], [0x2f6a80, 0x3f8aa0], [0x3f8a8a, 0x50b0a0], [0x4a5fa0, 0x6a80c0]], cim: [.7, .9, 1.9] },
};
