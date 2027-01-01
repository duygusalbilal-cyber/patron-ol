import {regions} from './iller.mjs';
import {terrain} from './atlas.mjs';
// 3B şehir: zemin, trafik, yayalar, deniz, gece-gündüz, kamera ve efektler.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Builder } from './build.js?v=31';
import { makeBuilding, palm, home } from './buildings.js?v=31';
import { makeShip, FLEET, makeCar, PAINT, Crowd } from './vehicles.js?v=31';
import { mergeGeometries } from './vendor-utils.js?v=31';
import { U, UH_FN, lampLit, loadTextures, detailMaterial, Forest, Grass, makeSky, makeSea, Clouds, Billows, Gulls } from './nature.js?v=35';
import { jet, Planes, Weather, TEMA } from './hava.js?v=40';
import { AfetSahne } from './turkiye.js?v=53';

// Gölge: 16 okuma yerine 4 okumalı yumuşak kenar (4096 haritada aynı görünür, ekran kartını çok rahatlatır)
{ const c = T.ShaderChunk, s = c.shadowmap_pars_fragment, a = s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', s.indexOf('float getShadow(')), z = s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', a); if (a > 0 && z > a) c.shadowmap_pars_fragment = s.slice(0, a) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
  vec2 tx = vec2(1.) / shadowMapSize, sp = shadowCoord.xy * shadowMapSize - .5, sf = fract(sp), sb = (floor(sp) + .5) * tx;
  shadow = mix( mix( texture2DCompare( shadowMap, sb, shadowCoord.z ), texture2DCompare( shadowMap, sb + vec2(tx.x, 0.), shadowCoord.z ), sf.x ), mix( texture2DCompare( shadowMap, sb + vec2(0., tx.y), shadowCoord.z ), texture2DCompare( shadowMap, sb + tx, shadowCoord.z ), sf.x ), sf.y );
` + s.slice(z); }
const PITCH = 12.6, COLS = 5, ROWS = 6, HALF_ROAD = 1.3;
const bx = c => (c - 2) * PITCH, bz = r => (r - 2.5) * PITCH;
const V = new T.Vector3(), V2 = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), S1 = new T.Vector3(), COL = new T.Color();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const elastic = k => k >= 1 ? 1 : 1 - Math.pow(2, -9 * k) * Math.cos(k * 11);

/** Çevre blokları: arkada gökdelenler, önde evler ve parklar (oyun alanını kapatmasın diye) */
const RING = [
  [0, 0, 'kule', 5], [1, 0, 'kule', 0], [2, 0, 'kule', 60], [3, 0, 'kule', 15], [4, 0, 'park'],
  [0, 1, 'kule', 30], [0, 2, 'kule', 0], [0, 3, 'kule', 100], [0, 4, 'kule', 45], [0, 5, 'ev'],
  [4, 1, 'ev'], [4, 3, 'ev'], [4, 4, 'ev'], [1, 5, 'ev'], [2, 5, 'park'], [3, 5, 'ev'], [4, 5, 'lunapark'],
];

const karis = (a, s) => { a = [...a]; s = (s * 7919 + 11) % 2147483647; for (let k = a.length - 1; k > 0; k--) { s = s * 16807 % 2147483647; const j = s % (k + 1); [a[k], a[j]] = [a[j], a[k]]; } return a; };
const dizi = i => { if (!i) return RING; const on = RING.filter(q => q[2] !== 'kule'), ar = RING.filter(q => q[2] === 'kule'), kn = karis(on.map(q => q[2]), i * 91 + 7), es = karis(ar.map(q => q[3]), i * 57 + 3); return [...ar.map((q, k) => [q[0], q[1], 'kule', es[k]]), ...on.map((q, k) => [q[0], q[1], kn[k]])]; };

export class World {
  constructor(canvas, lots, onProgress = () => {}) {
    this.canvas = canvas; this.lots = lots; this.progress = onProgress;
    this.time = 0; this.dayT = .1; this.mode = 'auto'; this.night = 0; this.uNight = U.uNight; this.quality = 'auto';
    this.lotObj = lots.map(() => ({ group: new T.Group(), h: 3, anim: 1, kind: '', tier: -1 }));
    this.handlers = { lot() {}, balloon() {}, empty() {}, cine() {} };
    // sık noktalı telefon ekranında MSAA görünmez ama yükün yarısından fazlasıdır; onun yerine çözünürlük yüksek tutulur
    const r = this.renderer = new T.WebGLRenderer({ canvas, antialias: (devicePixelRatio || 1) < 2.5, powerPreference: 'high-performance' });
    r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    this.setQuality('auto');
    this.scene = new T.Scene(); this.scene.fog = new T.Fog(0xcfe6f2, 130, 900); this.scene.add(this.sky = makeSky());
    this.camera = new T.PerspectiveCamera(26, 1, 1, 700);
    this.cam = { x: 0, z: 2, dist: 92, az: Math.PI / 4, tx: 0, tz: 2, tdist: 92, taz: Math.PI / 4, tilt: 0, ttilt: 0, vx: 0, vz: 0 };
    this.#input();
    this.resize(); addEventListener('resize', () => this.resize());
  }

  async load() {
    const L = new GLTFLoader(), q = './assets/quaternius/public/glb/';
    const files = { suit: q + 'modular_men/Suit.glb' };
    const keys = Object.keys(files), out = {}; let n = 0;
    await Promise.all(keys.map(async k => { try { out[k] = (await L.loadAsync(files[k])).scene; } catch (e) { console.warn('model yüklenemedi', k, e); } this.progress(++n / (keys.length + 7)); }));
    this.models = out;
    await loadTextures(k => this.progress((n + k * 4) / (n + 7)));
    this.#lights(); this.#materials(); this.forest = new Forest(this.scene);
    const step = () => new Promise(r => setTimeout(r));
    this.#sea(); this.#city(); this.progress((n + 5) / (n + 7)); await step();
    this.#traffic(); this.#people(); this.#effects(); this.progress((n + 6) / (n + 7)); await step();
    this.lots.forEach((l, i) => { const g = this.lotObj[i].group; g.position.set(l.x ?? bx(l.c), .1, l.z ?? bz(l.r)); this.scene.add(g); });
    this.cityReady = true; this.plan(this.regionIndex || 0); this.forest.rebuild(); this.shadowDirty = true; this.progress(1);
  }

  #lights() {
    const s = this.scene;
    this.hemi = new T.HemisphereLight(0xcfe4ff, 0x8d8a62, .8); s.add(this.hemi);
    const sun = this.sun = new T.DirectionalLight(0xffedcf, 3.7); sun.position.copy(U.uSun.value).multiplyScalar(82); sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 50, bottom: -50, near: 5, far: 190 });
    const sm = (devicePixelRatio || 1) >= 3 ? 4096 : 2048; sun.shadow.mapSize.set(sm, sm); sun.shadow.normalBias = .045; sun.shadow.bias = -.0004; s.add(sun, sun.target);
    // yansımalar için küçük gökyüzü
    const es = new T.Scene(), sk = makeSky(); es.add(sk); const low = new T.Mesh(new T.CylinderGeometry(9, 9, 2.6, 40, 1, true), new T.MeshBasicMaterial({ color: 0x5d6660, side: T.BackSide })); low.position.y = -1.1; es.add(low); const fl = new T.Mesh(new T.CircleGeometry(9, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x6d7064 })); fl.position.y = -2.3; es.add(fl);
    const pm = new T.PMREMGenerator(this.renderer); s.environment = pm.fromScene(es, 0, .1, 50).texture; s.environmentIntensity = .55;
  }

  #materials() {
    this.mat = detailMaterial(new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0 }));
    const glass = this.glassMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .07, metalness: .35, envMapIntensity: 2.4 }); glass.userData.uh = true;
    glass.onBeforeCompile = sh => { // aLit: 0 düz koyu cam (araç), 0-0.995 arkasında oda olan pencere, 1 ışık kaynağı
      for (const k of ['uNight', 'uDet', 'uHor', 'uZen', 'uTime', 'uDynT', 'uDynM', 'uDynP', 'uCity', 'uCityP']) sh.uniforms[k] = U[k];
      sh.vertexShader = 'attribute float aLit; varying float vLit; varying vec3 vWP, vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vLit = aLit; vec4 wp4 = vec4(position,1.); vec3 wn = normal;
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix * wp4; wn = mat3(instanceMatrix) * wn;
        #endif
        vWP = (modelMatrix * wp4).xyz; vWN = mat3(modelMatrix) * wn;`);
      sh.fragmentShader = `uniform float uNight, uTime; uniform vec3 uHor, uZen; uniform highp sampler2DArray uDet; varying float vLit; varying vec3 vWP, vWN; ${UH_FN}
        float h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x+p.y)*p.z); }
        vec3 room(vec3 ro, vec3 rd, float id, out float lum){ vec3 sz = vec3(1.25,1.02,1.25), q = ro/sz, d = rd/sz, c = floor(q + d*.002), t = (c + step(vec3(0.), d) - q)/(d + vec3(1e-5)*sign(d+1e-6)); float m = min(t.x, min(t.y, t.z)); vec3 hp = q + d*m - c; float h = h3(c + floor(id*97.)); vec3 w = mix(vec3(.62,.55,.45), vec3(.5,.56,.6), h), col;
          if (m == t.y) col = d.y > 0. ? vec3(.8) * (1. + 2.5*smoothstep(.16,.08,length(hp.xz-.5))) : mix(vec3(.3,.2,.12), vec3(.38,.36,.33), step(.5,h)); else { col = w; vec2 uv = m == t.x ? hp.zy : hp.xy; if (uv.y < .36 && abs(uv.x-.5) < .33) col = mix(vec3(.22,.14,.09), vec3(.2,.26,.33), step(.4, fract(h*7.))); if (uv.y > .5 && uv.y < .76 && abs(uv.x-.5) < .16) col = vec3(.25,.35,.4) + .3*fract(h*13.); }
          lum = 1. - m*.25; return col * clamp(1.15 - m*.42, .25, 1.); }
        \n` + sh.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
          float rl = 0.; vec3 rm = vec3(0.); bool isRoom = vLit > .001 && vLit < .995;
          if (isRoom) { rm = room(vWP, normalize(vWP - cameraPosition), vLit, rl); float bl = fract(vLit*31.); vec3 cu = mix(vec3(.75,.72,.66), vec3(.6,.55,.47), fract(vLit*53.)); vec2 bu = abs(vWN.z) > abs(vWN.x) ? vWP.xy : vWP.zy; if (bl > .72) rm = mix(rm, cu*(.72 + .28*sin(bu.y*90.)*(1. - smoothstep(.9, 2.6, fwidth(bu.y*90.)))), .92); else if (bl > .5) rm = mix(rm, cu*(.75 + .25*sin(bu.x*60.)*(1. - smoothstep(.9, 2.6, fwidth(bu.x*60.)))), .8*smoothstep(.35,.5,abs(fract(bu.x*1.1)-.5)+.08)); diffuseColor.rgb = rm * mix(.42, .07, uNight) * mix(vec3(1.), diffuseColor.rgb*2.4, .35); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float on = step(.42, vLit) * smoothstep(vLit * .5, vLit * .5 + .25, uNight * 1.1); vec3 warm = mix(vec3(1., .62, .28), vec3(1., .82, .55), fract(vLit * 13.));
          #ifdef ULTRA
            totalEmissiveRadiance += vLit > .995 ? diffuseColor.rgb * (.3 + uNight * 6.) : isRoom ? rm * warm * vec3(1., .87, .64) * on * (.9 + fract(vLit * 71.) * 1.1) : vec3(0.);
          #else
          totalEmissiveRadiance += vLit > .995 ? diffuseColor.rgb * (.3 + uNight * 1.5) : isRoom ? rm * warm * on * 1.5 : vec3(0.);
          #endif`)
        .replace('#include <opaque_fragment>', `if (vLit < .995) { vec3 vd = normalize(vWP - cameraPosition), wn = normalize(vWN), rr = reflect(vd, wn); float fr = .2 + .8*pow(1. - abs(dot(vd, wn)), 3.);
            vec3 sk = mix(uHor*1.05, uZen*1.25, clamp(rr.y*1.1 + .25, 0., 1.)); vec2 cq = (rr.xz/(abs(rr.y)+.35))*.09 + vWP.xz*.0035 + vWP.y*.004 + uTime*.0006; sk = mix(sk, vec3(1.), smoothstep(.5,.72,texture(uDet, vec3(cq,8.)).b)*.75*(1.-uNight)); sk *= mix(.55, 1., smoothstep(-.35,.15,rr.y));
            #ifdef ULTRA
              sk = mix(sk, cityRefl(vWP, rr, vLit < .001 ? 2.5 : 1., sk), vLit < .001 ? .6 : .82);
            #endif
            outgoingLight = outgoingLight*(1.-fr*.55) + sk*fr*(vLit < .001 ? .42 : .62); }\n#include <opaque_fragment>`);
    };
    glass.roughness = .04; glass.metalness = .1; glass.envMapIntensity = 1.9;
    this.paintMat = lampLit(new T.MeshPhysicalMaterial({ roughness: .38, metalness: .25, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.5 })); this.trimMat = lampLit(new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .25, envMapIntensity: 1.1 }));
    this.signCache = new Map();
  }

  model(o){return this.#mesh(o)}
  #mesh(o, cast = true) {
    const g = new T.Group();
    if (o.solid) { const m = new T.Mesh(o.solid, this.mat); m.castShadow = cast; m.receiveShadow = true; g.add(m); }
    if (o.glass) { const m = new T.Mesh(o.glass, this.glassMat); m.receiveShadow = true; g.add(m); }
    for (const s of o.signs || []) {
      const m = new T.Mesh(new T.PlaneGeometry(s.w, s.h), this.#signMat(s)); m.position.set(s.x, s.y + s.h / 2 - .3, s.z + .04);
      const back = new T.Mesh(new T.BoxGeometry(s.w + .14, s.h + .14, .12), this.signBack ??= new T.MeshStandardMaterial({ color: 0xf7f2e6, roughness: .6 })); back.position.set(s.x, s.y + s.h / 2 - .3, s.z - .03); back.castShadow = cast;
      g.add(back, m);
    }
    return g;
  }
  #signMat(s) {
    const k = s.text + s.bg; if (this.signCache.has(k)) return this.signCache.get(k);
    const cv = document.createElement('canvas'); cv.height = 128; cv.width = Math.round(128 * s.w / s.h); const x = cv.getContext('2d');
    x.fillStyle = s.bg; x.fillRect(0, 0, cv.width, 128); x.strokeStyle = s.fg; x.globalAlpha = .55; x.lineWidth = 5; x.strokeRect(9, 9, cv.width - 18, 110); x.globalAlpha = 1;
    let f = 84; x.textAlign = 'center'; x.textBaseline = 'middle'; do x.font = `900 ${f}px "Arial Rounded MT Bold", ui-rounded, system-ui, Arial`; while (x.measureText(s.text).width > cv.width - 44 && --f > 20);
    x.fillStyle = s.fg; x.fillText(s.text, cv.width / 2, 69);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const m = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .12, roughness: .5 }); this.signCache.set(k, m); return m;
  }

  /** GLB sahnesini malzeme renkleriyle tek geometriye indirger */
  #bake(b, scene, { pose = false, x = 0, y = 0, z = 0, ry = 0, w = 0, h = 0, tint = null, color = null }) {
    if (!scene) return;
    scene.updateWorldMatrix(true, true);
    const parts = []; scene.traverse(o => { if (!o.isMesh) return; let g = o.geometry; if (o.isSkinnedMesh) { g = g.clone(); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { o.getVertexPosition(i, V); p.setXYZ(i, V.x, V.y, V.z); } g.computeVertexNormals(); } parts.push([g, o.matrixWorld, o.material]); });
    const box = new T.Box3(); for (const [g, m] of parts) { const bb = new T.Box3().setFromBufferAttribute(g.attributes.position).applyMatrix4(m); box.union(bb); }
    const s = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3()), k = h ? h / s.y : w / Math.max(s.x, s.z);
    const base = new T.Matrix4().makeTranslation(x, y, z).multiply(new T.Matrix4().makeRotationY(ry)).multiply(new T.Matrix4().makeScale(k, k, k)).multiply(new T.Matrix4().makeTranslation(-c.x, -box.min.y, -c.z));
    if (pose) for (const part of parts) { // T duruşundaki kolları omuzdan aşağı indir
      const g = part[0] = part[0].clone(), p = g.attributes.position, inv = base.clone().multiply(part[1]), back = inv.clone().invert(), sh = h * .125, sy = h * .77;
      for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(inv); const sg = Math.sign(V.x), q = Math.abs(V.x) - sh; if (q > 0 && V.y > h * .55) { const a = 1.22 * Math.min(1, q / (h * .05)), dy = V.y - sy; V.x = sg * (sh + q * Math.cos(a) + dy * Math.sin(a) * .9); V.y = sy - q * Math.sin(a) + dy * Math.cos(a); V.applyMatrix4(back); p.setXYZ(i, V.x, V.y, V.z); } }
      g.computeVertexNormals();
    }
    for (const [g, m, mat] of parts) {
      const name = mat.name || ''; const isGlass = /Glass|Windows/.test(name) && !color;
      const col = color ?? (isGlass ? 0x6fa6c4 : tint && /Main|Bricks/.test(name) ? tint[name.startsWith('Main') ? 0 : 1] : '#' + COL.copy(mat.color).multiplyScalar(1.5).getHexString());
      b.raw(g, base.clone().multiply(m), col, isGlass ? b.rnd() : -1, color ? 0 : /RoofBricks/.test(name) ? 5 : /Bricks/.test(name) ? 6 : 0);
    }
  }

  #city() {
    const W = COLS * PITCH + 2.6, D = ROWS * PITCH + 2.6, b = new Builder(5);
    b.slab(W + 2.4, D + 2.4, .1, 0xc9ccd0, 0, -.2, 0, 3).slab(W, D, .12, 0x565c66, 0, -.12, 0, 2);
    // bloklar ve yol çizgileri
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) b.slab(10, 10, .1, 0xd2d3d4, bx(c), 0, bz(r), 1.1);
    const dash = (x, z, w, d, col = 0xf5f1e2) => b.box(w, .012, d, col, x, .002, z);
    for (let c = 0; c <= COLS; c++) { const x = bx(c) - PITCH / 2; for (let r = 0; r < ROWS; r++) { for (let k = -3; k <= 3; k++) dash(x, bz(r) + k * 1.1, .1, .6); if (c > 0 && c < COLS) for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) dash(x + k * .46, bz(r) + s * 4.5, .25, .85); } }
    for (let r = 0; r <= ROWS; r++) { const z = bz(r) - PITCH / 2; for (let c = 0; c < COLS; c++) { for (let k = -3; k <= 3; k++) dash(bx(c) + k * 1.1, z, .6, .1); if (r > 0 && r < ROWS) for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) dash(bx(c) + s * 4.5, z + k * .46, .85, .25); } }
    this.lampPos = [];
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) for (const [sx, sz] of [[1, -1], [-1, 1]]) { const x = bx(c) + sx * 4.86, z = bz(r) + sz * 2.2; b.lamp(x, .1, z, 2.7); this.lampPos.push([x, z]); }
    // sahil
    const HW = W / 2 + 4.6, HD = D / 2 + 4.6;
    for (let i = 0; i < 118; i++) { const k = i / 118 * 4, s = Math.floor(k), u = (k - s - .5) * 2, x = s === 0 ? u * HW * .93 : s === 1 ? HW : s === 2 ? -u * HW * .93 : -HW, z = s === 0 ? HD : s === 1 ? -u * HD * .93 : s === 2 ? -HD : u * HD * .93; if (i % 5 === 2) palm(b, x, z, 1.05 + b.rnd() * .3, -.1); else if (i % 5 === 4) b.bush(x, -.1, z, 1.7, [0xff6f91, 0xffd23f, 0xffffff][i % 3]); else b.tree(x + b.rnd() - .5, -.1, z + b.rnd() - .5, 1.05 + b.rnd() * .6, [0, 1, 0, 4, 3, 1, 4, 0, 2][i % 9]); }
    // liman rıhtımı ve havaalanı dolgusu (satın alınmadan önce boş beton)
    b.slab(16, 26, 3, 0xb9bfc4, 53, -2.95, -13, .5).slab(64, 18, 3, 0xb9bfc4, 0, -2.95, 68, .5).slab(5.4, 13, 2.6, 0xb9bfc4, 28, -2.62, 54, .3).slab(6, 5, 2.6, 0xb9bfc4, 43.6, -2.62, -13, .3).slab(3.6, 12.6, .05, 0x565c66, 28, -.02, 54, .2).slab(6, 3.4, .05, 0x565c66, 43.6, -.02, -13, .2);
    for (let i = 0; i < 12; i++) b.torus(.32, .13, 0x22282d, 61.1, -.7, -24.6 + i * 2.1, 0); for (let i = 0; i < 14; i++) for (const s of [-1, 1]) b.ball(.5 + b.rnd() * .5, [0x8d8b84, 0x77756f, 0xa19c90][i % 3], -31 + i * 4.7 + b.rnd(), -1.2, 68 + s * 9.2, .7, 1);
    const city = b.finishChunks(); this.forest.fixed.push(...city.plants.filter(q => !(q.x > 33 && Math.abs(q.z - 25.2) < 3))); for (const c of city.chunks) { const g = this.#mesh(c); if (c.ground) for (const m of g.children) m.renderOrder = 2; this.scene.add(g); }
    // çim alanları: yeşil kuşak, parklar, bahçeler

    // patron heykeli
    if (this.models.suit) { const s = new Builder(3); this.#bake(s, this.models.suit, { pose: true, h: 2.5, color: 0xf0b63a }); this.statue = new T.Mesh(s.finish().solid, new T.MeshStandardMaterial({ color: 0xf5bd45, metalness: .75, roughness: .28, envMapIntensity: 2 })); this.statue.castShadow = true; }
    // gece ışık havuzları
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    this.radial = new T.CanvasTexture(cv); const pg = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.poolMat = new T.MeshBasicMaterial({ map: this.radial, color: 0xff9a3c, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const pools = this.pools = new T.InstancedMesh(pg, this.poolMat, this.lampPos.length); this.lampPos.forEach(([px, pz], i) => pools.setMatrixAt(i, M.compose(V.set(px, .26, pz), Q.identity(), S1.set(8, 1, 8)))); pools.frustumCulled = false; this.scene.add(pools);
  }

  parcels(plots) {
    const r=regions[this.regionIndex];
    this.sites ??= [];
    r.plots.forEach(([x,y],i)=>{
      const p=plots[i], prev=this.sites[i];
      const key=[this.regionIndex,p?.type,p?.left].join('/');
      if(prev?.key===key)return;
      if(prev){
        prev.mesh.traverse(m=>m.geometry?.dispose());
        this.scene.remove(prev.mesh);
      }
      const b=new Builder(100*this.regionIndex+i);
      b.slab(16,16,.4,0x525f67,0,-.4,0,1);
      b.slab(14,14,.1,0xded2ad,0,0,0,.5);
      if(p?.done){
        if(p.type===0){
          for(const x of [-3.3,3.3])for(const z of [-3,3])
            b.mass(4,5,4,x,.1,z,{floors:4,wall:0xffdfb9}).box(4.3,.35,4.3,0xb95134,x,5.1,z);
        }else if(p.type===1){
          b.mass(12,4,9,0,.1,0,{floors:2,glass:0x307d89,wall:0xe4af4a,all:true});
          b.box(7,.3,2,0xd2583c,0,2,5);
        }else{
          b.mass(9,3,9,0,.1,0,{floors:2});
          b.mass(6,17,6,0,3.1,0,{floors:14,wall:0x364f6c,glass:0x4faac5,all:true});
          b.box(.2,3,.2,0xd7d8db,0,20.1,0);
        }
      }else{
        for(const z of [-6,6])for(const x of [-6,6])b.box(.4,1.4,.4,0xf48732,x,.1,z);
        if(p?.type>=0){
          const h=2+(2+p.type-p.left)*2;
          for(let y=0;y<=h;y+=2)b.box(8,.25,8,0x9f9c95,0,y+.1,0);
          for(const z of [-3,3])for(const x of [-3,3])b.box(.4,h,.4,0x888888,x,.1,z);
          b.box(.6,12,.6,0xffbb30,-5,.1,0).box(13,.5,.5,0xffbb30,-2,11,0);
        }
      }
      const mesh=this.#mesh(b.finish());
      const X=(x-r.x)*80/r.radius,Z=(y-r.y)*80/r.radius;
      mesh.position.set(X>36&&Z>2&&Z<86?128:X,0,Z); // yeni mahalle alanını boş bırak
      this.scene.add(mesh);
      this.sites[i]={key,mesh};
    });
  }
  visit(i) {
    const pos=this.sites[i].mesh.position;
    this.siteView=true; this.anchor=pos;
    Object.assign(this.cam,{tx:pos.x,tz:pos.z,tdist:92,ttilt:0,vx:0,vz:0});
  }
  province(i) {
    if (this.regionIndex===i) return;
    this.regionIndex=i;
    if (!this.region) {
      const mat=new T.MeshStandardMaterial({alphaTest:.5,roughness:1});
      this.region=new T.Mesh(new T.PlaneGeometry(1000,1000).rotateX(-Math.PI/2),mat);
      this.region.position.y=-.33;
      this.region.receiveShadow=true;
      this.scene.add(this.region);
    }
    const mat=this.region.material;
    mat.map?.dispose();
    mat.map=new T.CanvasTexture(terrain(i));
    mat.map.colorSpace=T.SRGBColorSpace;
    mat.needsUpdate=true;
    const ctx=mat.map.image.getContext('2d');
    this.land=ctx.getImageData(0,0,2048,2048).data;
    this.sea.material.uniforms.landMap.value=mat.map;
    this.coastal=false;
    for(let a=0;a<360&&!this.coastal;a+=3) for(let r=80;r<171;r+=15){
      if(!this.onLand(Math.cos(a)*r,Math.sin(a)*r)){this.coastal=true;break}
    }
    // Keep a continuous yacht route offshore, away from inland map pixels.
    this.yacht=null;
    outer:for(let r=95;r<445;r+=12)outerCandidate:for(let a=0;a<6.28;a+=.12){
      const x=r*Math.cos(a),z=r*Math.sin(a);
      if(this.onLand(x,z))continue;
      for(let j=-32;j<=32;j+=4)if(!this.fitsSea(x,z+j,1,0,32,0))continue outerCandidate;
      this.yacht={x,z};break outer;
    }
    this.dockVisibility();
    if (this.cityReady) this.plan(i);
  }

  onLand(x,z){
    if(Math.abs(x)>=500||Math.abs(z)>=500)return false;
    return this.land[4*(Math.floor(1024+z*2.048)*2048+Math.floor(1024+x*2.048))+3]>=128
  }
  fitsSea(x,z,dx,dz,len,width){
    for(let j=-len;j<=len;j+=Math.max(1,len/6))for(const side of [-width,0,width])
      if(this.onLand(x+dx*j-dz*side,z+dz*j+dx*side))return false;
    return true;
  }
  dockVisibility(){if(this.docked)this.docked.visible=this.fitsSea(64.1,-12.5,0,1,16,3)}
  /** Her ilin planı farklıdır: işletmelerin sırası, gökdelenler, parklar ve evler yer değiştirir */
  plan(i) {
    if (this.planIl === i) return; this.planIl = i;
    for (let r = 1; r <= 4; r++) { const p = i ? karis([1, 2, 3], i * 31 + r * 17) : [1, 2, 3]; for (const l of this.lots) if (!l.sea && l.r === r && l.id !== 'cami') { l.c0 ??= l.c; l.c = p[l.c0 - 1]; } }
    this.lots.forEach((l, j) => { if (l.sea) return; const o = this.lotObj[j], k = o.kind, t = o.tier; o.group.position.set(bx(l.c), .1, bz(l.r)); if (k) { o.kind = ''; this.setLot(j, k, t); } });
    this.#ring(i); if (this.uh?.on) { this.uh.disable(); this.uh.enable(); this.resize(); }
  }
  #ring(i) {
    for (const o of this.ringObj || []) { this.scene.remove(o); o.traverse(m => m.geometry?.dispose()); } this.ringObj = []; if (this.grass) { this.scene.remove(this.grass.mesh); this.grass.mesh.geometry.dispose(); }
    const W = COLS * PITCH + 2.6, D = ROWS * PITCH + 2.6, b = new Builder(5 + i * 13), koy = o => { this.scene.add(o); this.ringObj.push(o); };
    this.towers = [];
    const tint = [[0xf6d6a8, 0xc46a4a], [0xbfe0e6, 0x6b8fa3], [0xf4b8a4, 0x9c4f43], [0xd7e8b6, 0x8a7a5a], [0xf7efd9, 0xb0704e], [0xcbbfe8, 0x7a6ba0]];
    let hs = 0;
    for (const [c, r, kind, at] of dizi(i)) {
      const x = bx(c), z = bz(r); b.at(x, .1, z);
      if (kind === 'ev') {
        b.slab(9.4, 9.4, .06, 0x8fc863, 0, 0, 0, .9); b.at(0, 0, 0);
        for (const [dx, dz] of [[-2.35, -2.35], [2.35, -2.35], [-2.35, 2.15], [2.35, 2.15]]) home(b, x + dx, z + dz, hs++ * 5 + c);
        b.at(x, .1, z).tree(0, .05, 4, .8).tree(4.1, .05, 0, .75, 1).tree(-4.1, .05, 0, .8, 3).tree(0, .05, 0, .9, 2).bush(4, .05, 4, 1, 0xffd23f).bush(-4, .05, 4.1, 1, 0xff6f91);
      } else if (kind === 'park') {
        b.slab(9.4, 9.4, .06, 0x7fc455, 0, 0, 0, .9).box(1.1, .02, 9.2, 0xe8d6b0, 0, .06, 0).box(9.2, .02, 1.1, 0xe8d6b0, 0, .06, 0).cyl(1.9, 1.9, .03, 0xe8d6b0, 0, .06, 0, 28).cyl(1.25, 1.35, .35, 0xf2ede2, 0, .06, 0, 24).cyl(1.1, 1.1, .04, 0x5bc8e8, 0, .39, 0, 24).cyl(.14, .22, 1, 0xf2ede2, 0, .3, 0).cyl(.55, .2, .16, 0xf2ede2, 0, 1.2, 0, 16);
        for (let i = 0; i < 11; i++) { const a = i * 2.4, q = 2.7 + b.rnd() * 1.6, tx = clamp(Math.cos(a) * q * 1.2, -4.1, 4.1), tz = clamp(Math.sin(a) * q * 1.2, -4.1, 4.1); if (Math.abs(tx) > .9 && Math.abs(tz) > .9) b.tree(tx, .05, tz, .85 + b.rnd() * .4, i % 5); }
        for (const [dx, dz] of [[1.8, 2.6], [-2.6, 1.1], [2.6, -1.1]]) b.box(1.1, .08, .36, 0x9a6a42, dx, .36, dz).box(1.1, .3, .06, 0x9a6a42, dx, .44, dz - .18).box(.08, .3, .3, 0x444444, dx - .4, .06, dz).box(.08, .3, .3, 0x444444, dx + .4, .06, dz);
      } else if (kind === 'lunapark') {
        b.slab(9.4, 9.4, .06, 0xf0d9b5, 0, 0, 0, .9); for (let i = 0; i < 4; i++) { const cx = -3.4 + i * 2.1; b.box(1.1, .5, .8, 0x7a5a3c, cx, .06, 3.3).box(1.14, .04, .84, 0xd9cdb8, cx, .56, 3.3).box(1, .8, .06, 0x5f4731, cx, .06, 2.92); for (const s of [-.5, .5]) b.box(.03, 1.1, .03, 0xe8e6df, cx + s, .06, 3.68); b.awning(1.2, [0xb3352c, 0x2b6a94, 0xc98a24, 0x3f7a4d][i], 0xf4efe4, cx, 1.2, 2.95, 'z', .85); }
        b.tree(4, .05, -4, .9, 3).tree(-4, .05, -4, .9, 3);
        const f = new Builder(9), cc = [0xe63946, 0xffb020, 0x2d8bba, 0x35a35c, 0xff6f91, 0x7b2ff7]; f.surf = 7; f.torus(3.7, .05, 0xf2f4f5, 0, 0, .3).torus(3.7, .05, 0xf2f4f5, 0, 0, -.3).torus(3.3, .03, 0xf2f4f5, 0, 0, .3).torus(3.3, .03, 0xf2f4f5, 0, 0, -.3).pipe(.16, .9, 0xdfe4e7, 0, 0, 0, 'z', 16);
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; for (const zz of [-.3, .3]) f.put(new T.BoxGeometry(1, 1, 1), 0xe6eaec, Math.cos(a) * 1.85, Math.sin(a) * 1.85, zz, 3.7, .03, .03, 0, 0, a); f.pipe(.02, .6, 0xe6eaec, Math.cos(a) * 3.7, Math.sin(a) * 3.7, 0, 'z', 6).ball(.3, [0xf2f4f5, 0x9fb6c4][i % 2], Math.cos(a) * 3.7, Math.sin(a) * 3.7, 0, .95, 2).put(new T.CylinderGeometry(.305, .305, .22, 18), 0x22343f, Math.cos(a) * 3.7, Math.sin(a) * 3.7 + .04, 0, 1, 1, 1, 0, 0, 0, 0).glow(.035, 0xffe2a0, Math.cos(a) * 3.76, Math.sin(a) * 3.76, .34).glow(.03, 0xffe2a0, Math.cos(a) * 2.2, Math.sin(a) * 2.2, .34); }
        this.wheel = this.#mesh(f.finish()); this.wheel.position.set(x - .3, 4.6, z - 1); this.wheel.rotation.y = .5; koy(this.wheel);
        for (const s of [-1, 1]) b.put(new T.BoxGeometry(1, 1, 1), 0xe6eaec, -.3 + s * 1.15 - Math.sin(.5) * 0, 2.3, -1, .16, 4.8, .16, .5, 0, s * .46);
      } else {
        b.slab(9.4, 9.4, .06, 0x9acb6b, 0, 0, 0, .9).slab(7, 7, .08, 0xdad5c8, 0, 0, 0, .8); for (const [tx, tz, k] of [[4, 4, 0], [-4, 4, 1], [4, -3.9, 0], [4, 1, 4], [.4, 4.1, 3]]) b.tree(tx, .05, tz, .85, k);
        const f = new Builder(c * 7 + r * 3 + 2), pal = [[0xe7ddc9, 0xffffff, 0x5f93b4], [0x31506b, 0xdfe8ef, 0x59a5d0], [0xc97b5a, 0xfff0d8, 0x6f9db5], [0xd9e2e8, 0x3d5a73, 0x4f8fb8], [0xf3cf9b, 0xffffff, 0x6aa4bd]], p = pal[(c * 2 + r + i) % 5], q = pal[(c + r * 2 + 1 + i * 2) % 5];
        const fl = (i && (i * 7) % 3 === 0 ? 8 : 11) + (c * 5 + r * 3 + i * 2) % 8, f2 = 6 + (c + r) % 4;
        f.box(5, 1.3, 5, 0x55606c, -1, .1, -1).mass(4.4, fl * .95, 4.4, -1, 1.4, -1, { wall: p[0], trim: p[1], glass: p[2], floors: fl, cols: 4, colsD: 4, band: fl % 2 === 0, sill: false }).box(4.7, .3, 4.7, p[1], -1, 1.4 + fl * .95, -1).roofKit(4.6, 4.6, 1.7 + fl * .95, -1, -1, { c: p[1] }).cyl(.015, .03, 2.4, 0xdddddd, -1.6, 1.8 + fl * .95, -2).glow(.04, 0xff3b30, -1.6, 4.2 + fl * .95, -2); if (fl % 3 !== 1) for (let k = 2; k < fl; k++) f.balcony(.95, -1 + (k % 2 ? 1.1 : -1.1), 1.4 + k * .95, 1.2, 'z', { glass: fl % 2, c: p[1] });
        f.mass(2.6, f2 * .95, 2.8, 2.4, .1, 1.6, { wall: q[0], trim: q[1], glass: q[2], floors: f2, cols: 2, colsD: 2, sill: false }).roofKit(2.8, 3, .1 + f2 * .95, 2.4, 1.6, { c: q[1], solar: false });
        const g = this.#mesh(f.finish()); g.position.set(x, .1, z); g.visible = false; koy(g); this.towers.push({ g, at, anim: 1 });
      }
      b.at(0, 0, 0);
    }
    const city = b.finishChunks(); this.forest.lots.set('ring', { l: city.plants, x: 0, y: 0, z: 0 }); for (const c of city.chunks) { const g = this.#mesh(c); if (c.ground) for (const m of g.children) m.renderOrder = 2; koy(g); }
    const ar = [], bw = 5.1; ar.push([0, D / 2 + 3.9, W + 10, bw, null, 7], [0, -D / 2 - 3.9, W + 10, bw, null, 4], [W / 2 + 3.9, 0, bw, D + 2.6, (u, v) => Math.abs(v - 25.2) < 2.9, 7], [-W / 2 - 3.9, 0, bw, D + 2.6, null, 4]);
    for (const [c, r2, kind] of dizi(i)) if (kind !== 'lunapark') ar.push([bx(c), bz(r2), 9, 9, kind === 'park' ? (u, v) => Math.abs(u) < .65 || Math.abs(v) < .65 || u * u + v * v < 3.8 : kind === 'kule' ? (u, v) => Math.abs(u) < 3.6 && Math.abs(v) < 3.6 : (u, v) => Math.abs(Math.abs(u) - 2.3) < 1.7 && Math.abs(Math.abs(v) - 2.2) < 1.7, kind === 'park' ? 13 : 9]);
    this.grass = new Grass(this.scene, ar); this.grass.mesh.position.y = .15;
    this.forestDirty = this.shadowDirty = true; if (this.gelisim) this.setDevelopment(this.gelisim, false);
  }
  yer(px, py) { return this.#ground(px, py, new T.Vector3()); }
  /** Gölge haritası şehri ya da yeni mahalleyi kaplar */
  golgeMerkez(x, z) { const t = this.sun.target.position; if (t.x === x && t.z === z) return; t.set(x, 0, z); this.sun.position.copy(U.uSun.value).multiplyScalar(82).add(t); this.sun.target.updateMatrixWorld(); this.sun.updateMatrixWorld(); this.shadowDirty = true; }

  #sea() {
    const W = COLS * PITCH + 24.6, D = ROWS * PITCH + 24.6;
    const sea = this.sea = makeSea(new T.Vector2(W / 2 - 15, D / 2 - 15)); sea.position.y = -1.15; this.scene.add(sea);
    // Same alpha boundary as the province mesh, including when the crest rises above ground.
    const mat=sea.material;
    mat.uniforms.landMap={value:null};
    mat.fragmentShader='uniform sampler2D landMap;\n'+mat.fragmentShader.replace('vec2 p = w.xz;', `
      vec2 p=w.xz;
      vec2 shoreline=vec2(.5)+p*vec2(.001,-.001);
      if(max(abs(p.x),abs(p.y))<500. && textureLod(landMap,shoreline,0.).a>=.48) discard;
    `);
    this.province(0);
    this.boats = FLEET.map(([k, r, v, a], i) => { const s = makeShip(k), g = this.#mesh(s, false), sz = new T.Box3().setFromBufferAttribute(s.solid.attributes.position).getSize(new T.Vector3()); g.children.forEach((m, j) => { if (!j) m.material = this.shipMat ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .05, envMapIntensity: 1.1, side: T.DoubleSide }); }); g.rotation.order = 'YXZ'; this.scene.add(g); U.uShipL.value[i].set(k === 'yuk' ? 52 : s.r * 2, k === 'yuk' ? 8 : k === 'vapur' ? 4.4 : s.r * .5, k === 'yuk' ? .55 : k === 'surat' ? 1.3 : k === 'yelkenli' ? .6 : .95); return { g, r, v, a, k }; });
  }

  #traffic() {
    this.cars = []; this.carMesh = {}; const fleet = { sedan: 8, hatch: 6, suv: 6, taxi: 4, van: 2, mini: 2, bus: 2 };
    for (const k in fleet) {
      const c = makeCar(k), N = fleet[k], ms = [[c.paint, this.paintMat], [c.solid, this.trimMat], [c.glass, this.glassMat]].map(([g, m]) => { const x = new T.InstancedMesh(g, m, N); x.frustumCulled = false; x.receiveShadow = m !== this.glassMat; this.scene.add(x); return x; });
      this.carMesh[k] = Object.assign(ms, { L: c.L }); for (let i = 0; i < N; i++) { ms[0].setColorAt(i, COL.set(PAINT[k][i % PAINT[k].length])); this.cars.push({ k, i, L: c.L, c: 0, r: 0, s: 0, v: 0, max: (k === 'bus' ? 2.3 : 2.9) + Math.random() * 1.4, x: 0, z: 0, dx: 1, dz: 0 }); }
    }
    this.cars.forEach((a, i) => { a.c = i * 3 % COLS; a.r = Math.floor(i * 1.37) % ROWS; a.s = (i * 17.3) % 1e3; });
    const plane = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.blob = new T.InstancedMesh(plane, new T.MeshBasicMaterial({ map: this.radial, color: 0, transparent: true, opacity: .5, depthWrite: false }), this.cars.length || 1); this.blob.frustumCulled = false;
    this.beamMat = new T.MeshBasicMaterial({ map: this.radial, color: 0xffe9b8, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }); this.beam = new T.InstancedMesh(plane, this.beamMat, this.cars.length || 1); this.beam.frustumCulled = false; this.scene.add(this.blob, this.beam);
  }
  /** Blok çevresinde saat yönünde, köşeleri yuvarlatılmış tur */
  #loop(c, r, s, h, R, out) {
    const L = 2 * (h - R), A = Math.PI / 2 * R, P4 = L + A; s = ((s % (4 * P4)) + 4 * P4) % (4 * P4); const k = Math.floor(s / P4), u = s - k * P4; let x, z, dx, dz;
    if (u < L) { x = -h + R + u; z = -h; dx = 1; dz = 0; } else { const a = (u - L) / R; x = h - R + Math.sin(a) * R; z = -h + R - Math.cos(a) * R; dx = Math.cos(a); dz = Math.sin(a); }
    for (let i = 0; i < k; i++) { [x, z] = [-z, x];[dx, dz] = [-dz, dx]; }
    out.x = bx(c) + x; out.z = bz(r) + z; out.dx = dx; out.dz = dz;
  }
  #moveCars(dt) {
    const cs = this.cars;
    this.rush=Math.abs((this.dayT+.25)%1-.23)<.07||Math.abs((this.dayT+.25)%1-.7)<.07;
    for (const a of cs) {
      const p=this.driver;
      const range=p?Math.hypot(a.x-p.x,a.z-p.z):999;
      a.occluded=range<1.25||(range<3.4&&((a.x-p.x)*p.dx+(a.z-p.z)*p.dz)<0&&Math.abs((a.x-p.x)*p.dz-(a.z-p.z)*p.dx)<.82);
      let lim = a.max * (this.rush?.62:1) * (1 - (this.congestion || 0) / 180);
      for (const o of cs) { if (o === a) continue; const ex = o.x - a.x, ez = o.z - a.z; if (Math.abs(ex) > 4.5 || Math.abs(ez) > 4.5) continue; const f = ex * a.dx + ez * a.dz, l = Math.abs(ex * a.dz - ez * a.dx); const gap = f - (a.L + o.L) / 2; if (f > 0 && gap < 1.1 && l < .55 && o.dx * a.dx + o.dz * a.dz > .5) lim = Math.min(lim, gap < .35 ? 0 : o.v * .9); }
      if(this.signalRed&&Math.abs(a.z)<1.4&&Math.abs(a.x-6.3)<2.4&&(6.3-a.x)*a.dx>1.35)lim=0;
      if(!this.signalRed&&Math.abs(a.x-6.3)<1.4&&Math.abs(a.z)<2.4&&-a.z*a.dz>1.35)lim=0;
      if(this.roadClosed&&Math.abs(a.z)<1&&a.x>4&&a.x<7||a.block||(range<3.3&&range>1.3&&(p.x-a.x)*a.dx+(p.z-a.z)*a.dz>0))lim=0; a.v += clamp(lim - a.v, -7 * dt, 2.5 * dt); a.s += a.v * dt; this.#loop(a.c, a.r, a.s, 5.62, 1.1, a);
    }
    cs.forEach((a, i) => {
      Q.setFromAxisAngle(UP, Math.atan2(a.dx, a.dz)); M.compose(V.set(a.x, a.occluded?-50:.012, a.z), Q, S1.setScalar(1)); for (const m of this.carMesh[a.k]) m.setMatrixAt(a.i, M);
      this.blob.setMatrixAt(i, M.compose(V.set(a.x, a.occluded?-50:.025, a.z), Q, S1.set(1.15, 1, a.L * 1.42))); this.beam.setMatrixAt(i, M.compose(V.set(a.x + a.dx * (a.L / 2 + 1), a.occluded?-50:.03, a.z + a.dz * (a.L / 2 + 1)), Q, S1.set(1.3, 1, 2.6)));
    });
    for (const k in this.carMesh) for (const m of this.carMesh[k]) m.instanceMatrix.needsUpdate = true; this.blob.instanceMatrix.needsUpdate = true; this.beam.instanceMatrix.needsUpdate = true;
  }

  #people() {
    const N = 130; this.crowd = new Crowd(this.scene, N); lampLit(this.crowd.m.material); this.walkers = []; this.pBlob = new T.InstancedMesh(this.blob.geometry, this.blob.material, N); this.pBlob.frustumCulled = false; this.scene.add(this.pBlob);
    for (let i = 0; i < N; i++) this.walkers.push({ c: i % COLS, r: (i * 7) % ROWS, s: i * 9.7, v: (.34 + Math.random() * .2) * (i % 2 ? 1 : -1), h: 4.9 - (i % 4) * .13, k: .92 + Math.random() * .16, p: Math.random() * 9 });
  }
  #movePeople(dt) {
    const o = {}; this.walkers.forEach((w, i) => {
      if(this.chatNPC?.id===i){
        const p=this.chatNPC;
        Q.setFromAxisAngle(UP,p.face||0);
        this.crowd.set(i,M.compose(V.set(p.x,.1,p.z),Q,S1.setScalar(w.k)),0);
        return;
      }
      w.s += w.v * dt; this.#loop(w.c, w.r, w.s, w.h, .8, o);
      // Ev, iş ve alışveriş arasında kaldırımı izleyen yayalar.
      if(i<24){
        const t=(this.dayT+.25+i*.002)%1;
        const row=i%5, home=(row-2)*12.6, work=(i%3-1)*12.6;
        const shop=this.lotObj[i%6].group.position;
        const shopping=t>.47&&t<.68&&this.lotObj[i%6].kind!=='arsa';
        const tx=shopping?shop.x:t<.22||t>.69?home:work;
        const tz=i<6&&t>.24&&t<.61?-20.1:shopping?shop.z+5.1:t<.22||t>.69?36.6:1.05;
        w.px??=home;w.pz??=36.6;
        const lane=6.3+Math.round((w.px-6.3)/12.6)*12.6;
        const step=1.12*dt, horizontal=Math.abs(w.pz-tz)<.01;
        const dx=horizontal?tx-w.px:lane-w.px;
        const vx=clamp(dx,-step,step),vz=Math.abs(dx)<.01?clamp(tz-w.pz,-step,step):0;
        w.px+=vx;w.pz+=vz;o.x=w.px+(i%4)*.12;o.z=w.pz+(i%3)*.1;o.dx=vx*Math.sign(w.v);o.dz=vz*Math.sign(w.v);
        if(!vx&&!vz){w.s-=w.v*dt;if(shopping&&w.paid!==this.tripDay){w.paid=this.tripDay;this.purchase?.(i%6)}}
      }
       // İş bırakma sırasında çalışanlar holdingin önündeki kaldırımda toplanır.
       if(i<24 && this.protest && i<this.protest.count){
         o.x=this.protest.x+(i%6-2.5)*.52;
         o.z=this.protest.z+Math.floor(i/6)*.33;
         o.dx=.12*Math.sin(i+this.time);o.dz=Math.sign(w.v);
       }
       // Mahallede sabit karşılaşma noktaları
       if(this.walking && i>=24 && i<29){
         o.x=i===24?5.84:6.3+(i%2?.63:-.63);
         o.z=[3.65,-3,-9,10,16][i-24];
         o.dx=.3*Math.sign(w.v);o.dz=Math.sign(w.v);
       }
       if(i>=30&&i<36&&this.rush){o.x=4.96;o.z=2.1+(i-30)*.37;o.dx=1;o.dz=0}
       const sg = Math.sign(w.v); Q.setFromAxisAngle(UP, Math.atan2(o.dx * sg, o.dz * sg)); this.crowd.set(i, M.compose(V.set(o.x, .1, o.z), Q, S1.setScalar(w.k*(i<6?.76:1))), this.walking&&i>=24&&i<29?0:Math.abs(w.s)*13+w.p);
      this.pBlob.setMatrixAt(i, M.compose(V.set(o.x, .125, o.z), Q, S1.set(.34, 1, .3)));
    }); this.crowd.done(); this.pBlob.instanceMatrix.needsUpdate = true;
  }

  #effects() {
    const mk = (g, m, n) => { const x = new T.InstancedMesh(g, m, n); x.frustumCulled = false; for (let i = 0; i < n; i++) x.setMatrixAt(i, M.makeScale(0, 0, 0)); this.scene.add(x); return { m: x, p: Array.from({ length: n }, () => ({ life: 0 })), i: 0 }; };
    this.coins = mk(new T.CylinderGeometry(.27, .27, .08, 16).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: 0xffc93c, metalness: .65, roughness: .25, emissive: 0x9a5a00, emissiveIntensity: .5 }), 90);
    this.puffs = { b: new Billows(this.scene, 110, { order: 7 }), p: Array.from({ length: 110 }, () => ({ life: 0 })), i: 0 };
    this.clouds = new Clouds(this.scene); this.gulls = new Gulls(this.scene);
    // sıcak hava balonu (hediye)
    const k = new Builder(50), cc = [0xe63946, 0xffffff, 0xffb020, 0xffffff]; for (let i = 0; i < 12; i++) k.raw(new T.SphereGeometry(2.6, 3, 14, i * Math.PI / 6, Math.PI / 6 + .01, 0, Math.PI * .86), new T.Matrix4().makeTranslation(0, 4.6, 0), cc[i % 4]);
    k.box(1.2, .9, 1.2, 0xa9743f, 0, 0, 0).box(1.35, .16, 1.35, 0x7d5430, 0, .85, 0).box(.7, .55, .7, 0xffc93c, 0, .8, 0).box(.76, .57, .16, 0xe63946, 0, .8, 0); for (const [x, z] of [[.5, .5], [-.5, .5], [.5, -.5], [-.5, -.5]]) k.cyl(.02, .02, 1.6, 0x7d5430, x, .9, z, 5);
    this.planes = new Planes(this.scene, m => { const q = this.#mesh(m); q.scale.setScalar(1.15); return q; }, 0, 73.3); this.weather = new Weather(this.scene); this.afet = new AfetSahne(this);
    this.balloon = this.#mesh(k.finish()); this.balloon.visible = false; this.scene.add(this.balloon);
  }
  #emit(pool, o) { const p = pool.p[pool.i++ % pool.p.length]; Object.assign(p, { r: Math.random() * 6 }, o); p.max = p.life; }
  #particles(dt) {
    const c = this.coins; c.p.forEach((p, i) => { if (p.life <= 0) return; p.life -= dt; p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .3 && p.vy < 0) { p.y = .3; p.vy *= -.45; } p.r += dt * 7; const s = p.life <= 0 ? 0 : Math.min(1, p.life * 3); c.m.setMatrixAt(i, M.compose(V.set(p.x, p.y, p.z), Q.setFromAxisAngle(UP, p.r), S1.setScalar(s))); }); c.m.instanceMatrix.needsUpdate = true;
    const f = this.puffs; f.p.forEach((p, i) => { if (p.life <= 0) return; p.life -= dt; const k = 1 - p.life / p.max; p.x += (p.vx + .3) * dt; p.y += p.vy * dt; p.z += p.vz * dt; f.b.set(i, p.x, p.y, p.z, p.size * (1 + k * 2.2), p.life <= 0 ? 0 : (1 - k) * Math.min(1, k * 6) * (p.a ?? .85), p.r + k, this.camera); }); f.b.done(); const g = 1 - this.night * .8; f.b.mat.color.setRGB(g, g, g);
  }
  burst(i, n = 10) { const g = this.lotObj[i], p = g.group.position; for (let k = 0; k < n; k++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 2.4; this.#emit(this.coins, { x: p.x + 1, y: g.h * .6 + .6, z: p.z + 1, vx: Math.cos(a) * v, vy: 5 + Math.random() * 4, vz: Math.sin(a) * v, life: 1.1 + Math.random() * .4 }); } }
  dust(i, n = 22) { const p = this.lotObj[i].group.position; for (let k = 0; k < n; k++) { const a = k / n * 6.3; this.#emit(this.puffs, { x: p.x + Math.cos(a) * 3.6, y: .5, z: p.z + Math.sin(a) * 3.6, vx: Math.cos(a) * 2, vy: .7 + Math.random(), vz: Math.sin(a) * 2, size: 1.9 + Math.random() * 1.4, life: .9 + Math.random() * .5 }); } }

  /** Tema: ağaç tonu, çim rengi, kar, gökyüzü */
  setTheme(k) { this.season=k; const t = this.tema = TEMA[k] || TEMA.yaz; this.forest.tint0 ??= this.forest.tint; this.forest.tint = t.tint || this.forest.tint0; U.uCim.value.set(...(t.cim || [1, 1, 1])); U.uKar.value = t.kar || 0; this.forestDirty = true; }
  setLot(i, kind, tier, animate = false) {
    const sea = this.lots[i].sea; if (sea && kind === 'arsa') kind = 'bos';
    const o = this.lotObj[i]; if (o.kind === kind && o.tier === tier) return;
    o.kind = kind; o.tier = tier; for (const c of [...o.group.children]) { if (c !== this.statue) c.traverse(m => m.geometry && m.geometry.dispose()); o.group.remove(c); }
    const made = makeBuilding(kind, tier); this.forest.lots.set(i, { l: made.plants, x: o.group.position.x, y: .1, z: o.group.position.z }); this.forestDirty = true; const g = this.#mesh(made); o.body = g; o.group.add(g); const bb = new T.Box3(); g.traverse(m => { if (m.geometry) { m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox); } }); o.h = kind === 'arsa' ? 2.4 : kind === 'bos' ? 3.4 : kind === 'cami' ? 10 : kind === 'liman' ? 9.5 : kind === 'hava' ? 9 : Math.min(bb.max.y, 26);
    if (kind === 'is' && this.statue) { this.statue.position.set(2.7, 1.1, 2.7); this.statue.rotation.y = Math.PI / 4; o.group.add(this.statue); }
    if (kind === 'galeri') [['suv', 2.6, .37, 2.7, .6, 0x7a1520], ['sedan', -2.9, .32, -.6, .4, 0x1f3a5f], ['hatch', -.6, .32, -.6, .4, 0xe9ebed], ['sedan', 1.4, .32, -1, .4, 0x16191d], ['suv', -1.8, .32, -2.6, .4, 0xe9ebed], ['hatch', .6, .32, -2.8, .4, 0xc23b1e]].slice(0, 2 + tier).forEach(([k, x, y, z, a, col]) => { const c = new T.Group(); this.carMesh[k].forEach((q, j) => { const m = new T.Mesh(q.geometry.clone(), j ? q.material : new T.MeshPhysicalMaterial({ color: col, roughness: .3, metalness: .25, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.6 })); m.castShadow = true; c.add(m); }); c.position.set(x, y, z); c.rotation.y = a; o.group.add(c); });
    if (kind === 'liman') { const s = this.#mesh(makeShip('yuk')); s.children[0].material = this.shipMat; s.scale.setScalar(.56); s.position.set(11.1, -1.2, -.5); o.group.add(s); this.docked=s; this.dockVisibility(); }
    if (kind === 'hava') { this.jets = tier >= 2 ? 2 : 1; for (let j = 0; j < Math.min(4, tier + 1); j++) { const q = this.#mesh(jet([0x1f6fb5, 0xc8102e, 0x2f8f57, 0xe3a72a][j])); q.scale.setScalar(.82); q.position.set(-4 - (13 + tier * 2.4) / 2 + 4.4 + j * 5.2, .1, -1.1); q.rotation.y = -1.45; o.group.add(q); } } else if (sea && kind === 'bos' && this.lots[i].id === 'hava') this.jets = 0;
    if (animate) { o.anim = 0; this.dust(i); }
    this.shadowDirty = true;
  }
  setDevelopment(n, animate) { this.gelisim = n; let grew = 0; for (const t of this.towers) if (!t.g.visible && n >= t.at) { t.g.visible = true; t.anim = animate ? 0 : 1; grew++; this.shadowDirty = true; } return grew; }

  // ---------- kamera ----------
  setQuality(q) {
    this.quality = q; const m = devicePixelRatio || 1, uh = q === 'uhigh'; this.dpr = uh ? this.#uhDpr() : q === 'ultra' ? Math.min(m, 3) : q === 'dusuk' ? Math.min(m, 1.5) : Math.min(m, 2.5); this.lod = q === 'dusuk' ? .4 : 1; this.ad = null;
    if (uh) this.#uhOpen(); else this.uh?.disable(); if (this.w) this.resize();
  }
  /** Ultra High iç çizim yoğunluğu: masaüstünde ekranın iki katı (en çok 4K kadar nokta), telefonda ekranın kendisi */
  #uhDpr() { const m = devicePixelRatio || 1, a = (this.w || innerWidth) * (this.h || innerHeight); return Math.min(m < 2.5 ? m * 2 : m, 3, Math.max(m < 2.5 ? m : 1.5, Math.sqrt((m < 2.5 ? 8.8e6 : 3.8e6) / a))); }
  async #uhOpen() {
    if (!this.crowd) return; // sahne henüz kurulmadı; load() sonunda açılır
    try { const { Ultra } = await import('./ultra.js?v=35'); if (this.quality !== 'uhigh') return; this.uh ??= new Ultra(this); this.uh.enable(); this.resize(); }
    catch (e) { console.warn('Ultra High açılamadı', e); this.uh?.disable(); this.uh = null; this.setQuality('ultra'); this.handlers.uhFail?.(); }
  }
  resize() { const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight, uh = this.uh?.on, c = uh ? Math.min(devicePixelRatio || 1, 3) : this.dpr; this.w = w; this.h = h; this.renderer.setPixelRatio(c); this.renderer.setSize(w, h, false); if (uh) { this.dpr = Math.min(this.dpr, this.#uhDpr()); this.uh.size(w, h, c, this.dpr); } this.camera.aspect = w / h; this.camera.fov = w < h ? 30 : 24; this.camera.updateProjectionMatrix(); }
  focus(i, sheet = true) { this.siteView=false; this.anchor=null; this.cam.ttilt = 0; const o = this.lotObj[i], p = o.group.position, d = this.lots[i].sea ? 84 : clamp(38 + o.h * 1.5, 40, 72); this.cam.tdist = d; const off = sheet && this.w < this.h ? d * .15 : 0, a = this.cam.taz; this.cam.tx = p.x + Math.sin(a) * (off - o.h * .2); this.cam.tz = p.z + Math.cos(a) * (off - o.h * .2); this.cam.vx = this.cam.vz = 0; }
  cinema(on) { this.overview(); this.cine = on; this.ct = 0; if (!on) { this.cam.ttilt = 0; this.cam.tdist = 92; } }
  overview() {
    this.anchor=null; this.siteView=false;
    Object.assign(this.cam,{ttilt:0,tdist:this.w<this.h?142:100,tx:0,tz:3,vx:0,vz:0,taz:Math.PI/4});
  }
  #camera(dt) {
    const c = this.cam; if (!this.drag) { c.tx += c.vx * dt; c.tz += c.vz * dt; const f = Math.exp(-4 * dt); c.vx *= f; c.vz *= f; }
    // Follow the city footprint, including the harbour and airport.
    c.tdist=clamp(c.tdist,27,this.siteView?165:245);
    const margin=clamp((c.tdist-35)*.06,0,10);
    if(this.siteView){
      const r=(this.anchor.r||10)+margin;
      c.tx=clamp(c.tx,this.anchor.x-r,this.anchor.x+r);
      c.tz=clamp(c.tz,this.anchor.z-r,this.anchor.z+r);
    }else{
      const east=clamp(1-Math.max(0,Math.abs(c.tz+13)-13)/22,0,1);
      c.tx=clamp(c.tx,-33-margin,33+margin+28*east);
      c.tz=clamp(c.tz,-40-margin,76+margin-Math.max(0,c.tx-32)*1.2);
    }
    // Keep continuous rotation across the ±π seam and take the short way home.
    c.az=c.taz+Math.atan2(Math.sin(c.az-c.taz),Math.cos(c.az-c.taz));
    if (this.cine) { this.ct += dt; const s = this.ct; c.taz = .78 + Math.sin(s * .11) * .44; c.tdist = 62 + Math.sin(s * .17) * 14; c.tx = Math.sin(s * .07) * 12; c.tz = Math.cos(s * .09) * 14; c.ttilt = -.5 + Math.sin(s * .13) * .07; }
    c.ttilt = clamp(c.ttilt, this.cine?-.56:-.23, .65); c.tilt = lerp(c.tilt, c.ttilt, 1 - Math.exp(-(this.cine ? 1.6 : 8) * dt));
    const k = 1 - Math.exp(-(this.cine ? 1.6 : this.drag ? 23 : 10) * dt); c.x = lerp(c.x, c.tx, k); c.z = lerp(c.z, c.tz, k); c.dist = lerp(c.dist, c.tdist, k); c.az = lerp(c.az, c.taz, k);
    const height=this.postHeight?.()||0;
    const el = clamp(lerp(.52, .72, clamp((c.dist - 30) / 110, 0, 1)) + c.tilt, .1, 1.25), ch = Math.cos(el) * c.dist; this.camera.position.set(c.x + Math.sin(c.az) * ch, height+Math.sin(el) * c.dist, c.z + Math.cos(c.az) * ch); this.camera.lookAt(c.x, height+1.5 + Math.max(0, -c.tilt) * c.dist * .2, c.z); this.camera.updateMatrixWorld();
    this.camera.near = Math.max(2, c.dist * (this.cine || c.tilt < -.1 ? .08 : .25)); this.camera.far = 3400; this.camera.updateProjectionMatrix(); this.scene.fog.near = c.dist + 70; this.scene.fog.far = c.dist + 1050;
  }
  #ground(px, py, out) { V.set(px / this.w * 2 - 1, 1 - py / this.h * 2, .5).unproject(this.camera).sub(this.camera.position); const t = -this.camera.position.y / V.y; return out.copy(this.camera.position).addScaledVector(V, t > 0 ? Math.min(t, 400) : 400); }
  #input() {
    const el = this.canvas, pt = new Map(); let moved = 0, last = 0, start = 0; const A = new T.Vector3(), B = new T.Vector3();
    const two = () => { const [a, b] = [...pt.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), y: (a.y + b.y) / 2 }; }; let g = null;
    el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch {} pt.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); if (pt.size === 1) { moved = 0; start = e.timeStamp; this.cam.vx = this.cam.vz = 0; } else { moved = 99; g = two(); } this.drag = true; last = e.timeStamp; this.sag = e.button > 0; this.gez = this.sag || !!this.boya && !this.boyanir?.(e.offsetX, e.offsetY); });
    el.addEventListener('pointermove', e => {
      const p = pt.get(e.pointerId); if (!p) return; const c = this.cam;
      if (pt.size === 1 && this.boya && !this.gez) { this.boya(e.offsetX, e.offsetY); p.x = e.offsetX; p.y = e.offsetY; return; }
      if (pt.size === 1) { this.#ground(p.x, p.y, A); this.#ground(e.offsetX, e.offsetY, B); const dx = A.x - B.x, dz = A.z - B.z; moved += Math.hypot(e.offsetX - p.x, e.offsetY - p.y); if (moved > 7) { c.tx += dx; c.tz += dz;  const dt = Math.max(.008, (e.timeStamp - last) / 1000); c.vx = lerp(c.vx, clamp(dx / dt, -60, 60), .35); c.vz = lerp(c.vz, clamp(dz / dt, -60, 60), .35); } last = e.timeStamp; }
      p.x = e.offsetX; p.y = e.offsetY;
      if (pt.size === 2 && g) { const n = two(); c.tdist *= Math.max(20,g.d) / Math.max(20, n.d); let da = n.a - g.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; c.taz += da; c.ttilt += (n.y - g.y) * .0045; g = n; }
    });
    const up = e => { if (!pt.has(e.pointerId)) return; pt.delete(e.pointerId); g = null; if (!pt.size) { this.drag = false; if (e.timeStamp - last > 80) this.cam.vx = this.cam.vz = 0; if (e.type === 'pointerup' && moved < 9 && e.timeStamp - start < 600) this.#tap(e.offsetX, e.offsetY); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); if (e.shiftKey) this.cam.taz += e.deltaY * .001; else this.cam.tdist *= Math.exp(e.deltaY * .0012); }, { passive: false });
    el.addEventListener('contextmenu', e => e.preventDefault());
    for (const n of ['gesturestart', 'gesturechange']) addEventListener(n, e => e.preventDefault(), { passive: false });
  }
  #tap(px, py) {
    if (this.cine) return this.handlers.cine(); if (this.boya) return this.sag || this.boya(px, py, true);
    const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(px / this.w * 2 - 1, 1 - py / this.h * 2), this.camera);
    if(this.airTap?.(ray)||this.rakipTap?.(ray))return;
    if (this.balloon?.visible && ray.ray.intersectsSphere(new T.Sphere(V.copy(this.balloon.position).add(V2.set(0, 3.5, 0)), 4))) return this.handlers.balloon();
    let best = -1, bd = 1e9; this.lotObj.forEach((o, i) => { const p = o.group.position; const L = this.lots[i]; for (const [r, h] of L.sea ? [[1, 1.5]] : [[4.9, 1], [3.6, o.h]]) { const rx = (L.hw || 1) * r, rz = (L.hd || 1) * r, e = L.sea ? 1 : .85; const hit = ray.ray.intersectBox(new T.Box3(new T.Vector3(p.x - rx, 0, p.z - rz), new T.Vector3(p.x + rx * e, h, p.z + rz * e)), V); if (hit) { const d = hit.distanceTo(this.camera.position); if (d < bd) { bd = d; best = i; } } } });
    best >= 0 ? this.handlers.lot(best) : this.handlers.empty();
  }
  project(x, y, z) { V.set(x, y, z).project(this.camera); return { clipped: V.z < -1 || V.z > 1, x: (V.x + 1) / 2 * this.w, y: (1 - V.y) / 2 * this.h }; }
  lotScreen(i) { const o = this.lotObj[i], p = o.group.position; return this.project(p.x, o.h + 1, p.z); }

  startBalloon() { if (this.balloon.visible) return; this.balloon.visible = true; this.bt = 0; }
  stopBalloon() { this.balloon.visible = false; }

  // ---------- döngü ----------
  #sky() {
    const th = this.tema || {}; this.st = lerp(this.st || 0, this.storm||this.localRain ? 1 : 0, .035); const st = this.st; let n = this.vakit != null ? this.vakit : this.mode === 'gece' || th.gece ? 1 : this.mode === 'gunduz' ? 0 : clamp(.5 - Math.cos((this.dayT - .02) * Math.PI * 2) * 1.6 - .95, 0, 1);
    this.night = lerp(this.night, n, .04); n = this.night; const dusk = Math.sin(n * Math.PI);
    U.uNight.value = n; const mix3 = (u, a, b, c) => u.value.set(a).lerp(COL.set(b), dusk * .8).lerp(COL.set(c), n * n);
    mix3(U.uHor, th.gece ? 0xa9d6f5 : th.hor || 0xa9d6f5, 0xf0a070, th.gece ? th.hor : 0x18233f); mix3(U.uZen, 0x0f5fc0, 0x54598f, th.zen || 0x050a1c); mix3(U.uGlow, 0xfff0d0, 0xffa050, th.sun || 0x8fa8d8); U.uCover.value = .52 + n * .05 - (th.kar ? .06 : 0) - st * .4;
    if (st > .01) { const g = 1 - n * .85; U.uHor.value.lerp(COL.setRGB(.22 * g, .27 * g, .32 * g), st * .85); U.uZen.value.lerp(COL.setRGB(.1 * g, .13 * g, .17 * g), st * .85); U.uGlow.value.multiplyScalar(1 - st * .85); }
    this.scene.fog.color.copy(U.uHor.value);
    this.sun.color.set(0xffedcf).lerp(COL.set(0xff9a56), dusk * .8).lerp(COL.set(0x8fb0ff), n * n); this.sun.intensity = lerp(th.kar ? 3 : 3.7, th.gece ? 1.1 : .8, n) * (1 - st * .72); if (th.gece) this.sun.color.set(th.sun); if (this.flash > 0) { this.flash -= .05; this.sun.intensity += 5 * Math.max(0, this.flash) * (Math.sin(this.flash * 40) > -.3 ? 1 : 0); }
    this.hemi.color.set(0xcfe4ff).lerp(new T.Color(0x5a78c8), n); this.hemi.groundColor.set(0x8d8a62).lerp(new T.Color(0x2a3050), n); this.hemi.intensity = lerp(.8, .7, n) * (1 - st * .35); this.scene.environmentIntensity = lerp(.5, .1, n) * (1 - st * .3);
    if (this.sicak) { this.sun.intensity *= 1.1; this.sun.color.lerp(COL.set(0xffc27a), .2 * (1 - n)); } const uh = this.uh?.on; if (uh) { this.sun.intensity *= 1 - n * .38; this.hemi.intensity *= 1 - n * .36; } this.poolMat.opacity = n * .85; this.beamMat.opacity = n * (uh ? .2 : .55); this.pools.visible = n > .02 && !uh; this.beam.visible = n > .02; this.blob.material.opacity = uh ? .16 : .5; // Ultra High'da lambalar ve gölgeler gerçektir
    for (const m of this.signCache.values()) m.emissiveIntensity = lerp(.12, .95, n);
  }
  /** Akıcılık denetimi: önce çözünürlüğü, sonra çim ve kalabalığı ayarlar. Ultra'da taban yüksektir. */
  #adapt(dt) {
    if (this.uh?.on) { this.agir = dt > .11 ? (this.agir || 0) + 1 : 0; if (this.agir > 12) { this.agir = 0; this.setQuality('ultra'); this.handlers.uhFail?.(); return; } } // cihaz kaldıramıyorsa Ultra HD'ye dön
    if (this.quality === 'dusuk' || dt <= 0 || dt > .2) return; const a = this.ad ??= { t: 0, n: 0, wait: 2.5, ok: 0, cap: 9, base: 0, fails: 0 };
    if (a.wait > 0) { a.wait -= dt; a.t = a.n = 0; return; } a.t += dt; a.n++; if (a.t < 1) return; const ms = a.t / a.n * 1000; a.t = a.n = 0;
    const uh = this.uh?.on, ultra = this.quality === 'ultra' || uh, lo = uh ? Math.min(devicePixelRatio || 1, 2) : ultra ? 2 : 1.4, lodLo = ultra ? .7 : .3, max = uh ? this.#uhDpr() : Math.min(devicePixelRatio || 1, ultra ? 3 : 2.5);
    if (a.base) { if (ms > a.base * .94) { if (++a.fails >= 2) { a.lock = true; this.dpr = a.d0; this.lod = a.l0; this.resize(); a.base = 0; return; } } else a.fails = 0; a.base = 0; } // telefon zaten 30 kareye kilitliyse (düşük güç modu) kaliteyi boşa düşürme
    if (a.lock) return;
    if (ms > 21) { if (this.dpr <= lo && this.lod <= lodLo) return; if (!a.fails) { a.d0 = this.dpr; a.l0 = this.lod; } a.base = ms; a.cap = this.dpr - .05; a.ok = 0; const k = ms > 30 ? .5 : .25; if (this.dpr > lo) { this.dpr = Math.max(lo, this.dpr - k); this.resize(); } else this.lod = Math.max(lodLo, this.lod - .3); a.wait = .4; }
    else if (ms < 17.6 && ++a.ok > 12 && this.dpr + .2 < Math.min(max, a.cap)) { this.dpr += .2; this.resize(); a.ok = 0; a.wait = .4; }
  }
  update(dt) {
    const real = dt;
    dt = Math.min(dt, .1); this.time += dt;this.tripDay=Math.floor(this.time/300); this.dayT = (this.dayT + dt / 300) % 1; U.uTime.value = this.time;
    this.#camera(dt); this.#sky(); if (this.cars.length) this.#moveCars(dt); this.#movePeople(dt); this.#particles(dt);
    if (this.wheel) this.wheel.children.forEach(m => m.rotation.z += dt * .16);
    this.boats.forEach((b, i) => { b.a += b.v * dt; const yacht=i===1&&this.yacht,sg = Math.sign(b.v), px = yacht?yacht.x+22*Math.cos(b.a):Math.cos(b.a) * (b.r * .95 + 7) + 7, pz = yacht?yacht.z+22*Math.sin(b.a):Math.sin(b.a) * (b.r * 1.08 + 9) + 9, tx = -Math.sin(b.a) * .95 * sg, tz = Math.cos(b.a) * 1.08 * sg, l = Math.hypot(tx, tz), big = b.k === 'yuk' ? .1 : b.k === 'vapur' ? .3 : 1; b.g.visible=this.fitsSea(px,pz,tx/l,tz/l,b.k==='yuk'?28:b.k==='vapur'?9:6,b.k==='yuk'?5:2);
      if(!b.g.visible){ U.uShip.value[i].set(9999,9999,0,1); return; }
      b.g.position.set(px, -1.15 + Math.sin(this.time * .9 + b.r) * .06 * big, pz); b.g.rotation.set((b.k === 'surat' ? -.07 : 0) + Math.sin(this.time * .7 + b.r) * .025 * big, Math.atan2(tx, tz), Math.sin(this.time * .8 + b.r) * .05 * big + (b.k === 'yelkenli' ? .13 : 0)); U.uShip.value[i].set(px, pz, tx / l, tz / l); });
    this.planes.update(dt, this.jets || 0); if (this.storm > 0) { this.storm -= dt; if (Math.random() < dt * .16) { this.flash = 1; this.handlers.thunder?.(); } } this.weather.update(dt, this.cam, this.dpr, this.storm > 0 || this.localRain, this.localSnow); this.afet.update(dt);
    this.clouds.update(dt, this.camera, this.night); this.gulls.update(dt, this.night); this.grass.detail(this.cam.dist, this.lod);
    for (const o of this.lotObj) if (o.anim < 1) { o.anim = Math.min(1, o.anim + dt / 1.3); const s = elastic(o.anim); o.group.scale.set(lerp(.86, 1, Math.min(1, o.anim * 3)), Math.max(.02, s), lerp(.86, 1, Math.min(1, o.anim * 3))); this.shadowDirty = true; }
    for (const t of this.towers) if (t.anim < 1) { t.anim = Math.min(1, t.anim + dt / 2.4); t.g.scale.y = Math.max(.01, 1 - Math.pow(1 - t.anim, 3)); this.shadowDirty = true; }
    // fabrika bacası
    this.lots.forEach((l, i) => { const o = this.lotObj[i]; if (o.kind === 'fabrika' && Math.random() < dt * 5) { const p = o.group.position, k = Math.floor(Math.random() * (1 + (o.tier >= 1) + (o.tier >= 3))); this.#emit(this.puffs, { x: p.x - 3.4 + k * 1.2, y: 6.6, z: p.z - 4.2, vx: .35, vy: 1.35, vz: 0, size: 1.1, a: .6, life: 4.2 }); } });
    if (this.balloon.visible) { this.bt += dt; const k = this.bt / 34; if (k > 1) this.stopBalloon(); else { const c = this.cam, u = lerp(-1, 1, k) * c.dist * .24, f = Math.sin(this.time * .3) * 3 - 4; this.balloon.position.set(c.x + Math.cos(c.az) * u + Math.sin(c.az) * f, clamp(c.dist * .14, 8, 15) + Math.sin(this.time * .7), c.z - Math.sin(c.az) * u + Math.cos(c.az) * f); } }
    if (this.forestDirty) { this.forest.rebuild(); this.forestDirty = false; this.shadowDirty = true; }
    this.shT = (this.shT || 0) + dt; if (this.shadowDirty && this.shT > .16) { this.shT = 0; this.renderer.shadowMap.needsUpdate = true; this.shadowDirty = false; this.forest.cull(null); }
    else { this.fr ??= new T.Frustum(); this.fr.setFromProjectionMatrix(M.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse)); this.forest.cull(this.fr.planes); }
    this.afterView?.(dt); if (this.uh?.on) this.uh.render(dt); else this.renderer.render(this.scene, this.camera);this.afterDraw?.();
    if (!this.adaptOff) this.#adapt(real);
    this.crowd.m.count = this.pBlob.count = Math.max(this.walking?32:0,Math.round(130 * Math.max(.35, this.lod) * (this.cam.dist > 105 ? .7 : 1)));
  }
}
let _p, _c, _s, _r;
const CONE = () => _c ??= new T.ConeGeometry(1, 1, 8);
const SAIL = () => { if (_s) return _s; const s = new T.Shape([new T.Vector2(0, 0), new T.Vector2(1, 0), new T.Vector2(0, 1)]); return _s = new T.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false }).rotateY(-Math.PI / 2); };
