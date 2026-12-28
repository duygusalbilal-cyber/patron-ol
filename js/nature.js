// Doğa: dokular, yapraklı ağaçlar, rüzgârda sallanan çim, deniz, gökyüzü, bulutlar, martılar.
import * as T from 'three';
import { mergeGeometries } from './vendor-utils.js?v=31';

export const U = { // bütün malzemelerin paylaştığı değerler
  uDet: { value: null }, uTime: { value: 0 }, uNight: { value: 0 }, uSun: { value: new T.Vector3(-.42, .76, .49).normalize() },
  uHor: { value: new T.Color(0xcfe6f2) }, uZen: { value: new T.Color(0x2f78c4) }, uGlow: { value: new T.Color(0xfff0d0) }, uCover: { value: .5 }, uCim: { value: new T.Vector3(1, 1, 1) }, uRain:{value:0}, uKar: { value: 0 }, uShip: { value: Array.from({ length: 7 }, () => new T.Vector4(0, 9999, 0, 1)) }, uShipL: { value: Array.from({ length: 7 }, () => new T.Vector3(1, 1, 0)) },
  uDalga: { value: 0 }, uDynT: { value: null }, uDynM: { value: new T.Matrix4() }, uDynP: { value: new T.Vector4() }, uCity: { value: null }, uCityP: { value: new T.Vector3(6.3, 5.5, 0) }, // yalnızca Ultra High (ultra.js)
};
const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), UP = new T.Vector3(0, 1, 0), C = new T.Color();

/** C++ üreticisinden doku dizisi */
export async function loadTextures(onStep) {
  const x = (await WebAssembly.instantiate(await (await fetch('./textures.wasm')).arrayBuffer(), {})).instance.exports, n = x.size(), L = 9, all = new Uint8Array(n * n * 4 * L);
  for (let i = 0; i < L; i++) { x.generate(i); all.set(new Uint8Array(x.memory.buffer, x.buffer(), n * n * 4), i * n * n * 4); onStep?.(i / L); await new Promise(r => setTimeout(r)); }
  const t = new T.DataArrayTexture(all, n, n, L); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; U.uDet.value = t;
}

// Bulut gölgesi: şehir, ağaç, çim ve denizde aynı desen kayar
export const CLOUD_FN = `
  uniform highp sampler2DArray uDet; uniform float uTime, uNight, uKar, uRain; uniform vec3 uCim;
  float cloudShade(vec2 p){ vec2 q = p*.0062 + uTime*vec2(.0016,.0007); float c = texture(uDet, vec3(q, 8.)).b*.65 + texture(uDet, vec3(q*2.3+.37, 8.)).b*.35; return 1. - smoothstep(.54,.74,c)*.36*(1.-uNight); }`;
const bind = sh => { for (const k in U) sh.uniforms[k] = U[k]; };
/** Ultra High: hareketli nesnelerin gölgesi, şehir yansıması ve gerçekten aydınlatan sokak lambaları. Öbür ayarlarda derlenmez. */
export const UH_FN = `
  #ifdef ULTRA
  uniform highp sampler2D uDynT; uniform mat4 uDynM; uniform vec4 uDynP; uniform samplerCube uCity; uniform vec3 uCityP;
  float dynSh(vec3 p){ vec3 c = (uDynM*vec4(p,1.)).xyz; vec2 e = min(c.xy, 1.-c.xy); float f = smoothstep(0.,.06,min(e.x,e.y)), s = 0.; if (f <= 0. || c.z >= 1.) return 1.;
    float a = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))))*6.2831853; for (int i = 0; i < 10; i++) { float t = a + float(i)*2.3999632; s += step(c.z - uDynP.y, textureLod(uDynT, c.xy + vec2(cos(t),sin(t))*sqrt((float(i)+.5)/10.)*uDynP.x, 0.).r); } return mix(1., s*.1, f); }
  vec3 cityRefl(vec3 p, vec3 r, float lod, vec3 miss){ vec3 q = 1./(r + (step(0.,r)*2.-1.)*1e-4), a = (vec3(-37.,-.6,-44.) - p)*q, b = (vec3(37.,34.,44.) - p)*q, lo = min(a,b), hi = max(a,b); float t0 = max(max(lo.x,lo.y),lo.z), t1 = min(min(hi.x,hi.y),hi.z);
    if (t1 < max(t0, 0.)) return miss; return textureLod(uCity, p + r*(t0 > 0. ? t0 + 4. : min(t1, 14.)) - uCityP, lod).rgb; }
  vec3 lampLight(vec3 p, vec3 n){ if (uNight < .02 || p.y > 9.) return vec3(0.); vec2 b = floor(p.xz/12.6 + vec2(2.,2.5)); float e = 0.;
    for (int i = 0; i < 8; i++) { vec2 c = b + vec2(i & 1, (i >> 1) & 1); if (c.x < 0. || c.x > 4. || c.y < 0. || c.y > 5.) continue; float k = i < 4 ? 1. : -1.;
      vec3 L = vec3((c.x - 2.)*12.6 + 4.86*k + .34, 2.76, (c.y - 2.5)*12.6 - 2.2*k) - p; float d2 = dot(L,L), l = inversesqrt(d2), w = max(0., 1. - d2/70.); e += w*w*(.12 + .88*max(dot(n,L)*l, 0.))*mix(.05, 1., smoothstep(.12,.88,L.y*l))/(d2*.32 + .55); }
    return vec3(1.,.58,.26)*e*uNight*5.; }
  #endif
`;
/** Ultra High'da sokak lambasıyla aydınlanan hazır malzeme (araba, yaya, gemi) */
export function lampLit(m) {
  const old = m.onBeforeCompile, key = 'lamba' + old.toString(); m.userData.uh = true; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = sh => { old.call(m, sh); bind(sh);
    sh.vertexShader = 'varying vec3 vLP;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 lp4 = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        lp4 = instanceMatrix * lp4;
      #endif
      vLP = (modelMatrix * lp4).xyz;`);
    sh.fragmentShader = `uniform float uNight; varying vec3 vLP; ${UH_FN}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `
      #ifdef ULTRA
        outgoingLight += diffuseColor.rgb * lampLight(vLP, inverseTransformDirection(normal, viewMatrix));
      #endif
      #include <opaque_fragment>`); };
  return m;
}
const DYN = T.ShaderChunk.lights_fragment_begin.replace('vDirectionalShadowCoord[ i ] ) : 1.0;', `vDirectionalShadowCoord[ i ] ) : 1.0;
		#ifdef ULTRA
		directLight.color *= dynSh( vWP );
		#endif`), LAMP = `
      #ifdef ULTRA
        outgoingLight += diffuseColor.rgb * lampLight(vWP, inverseTransformDirection(normal, viewMatrix));
      #endif
`;

/** Şehir malzemesine yüzey dokusu ekler. aSurf: 0 sıva 1 asfalt 2 taş 3 çim 4 kum 5 kiremit 6 tuğla */
export function detailMaterial(mat) {
  mat.userData.uh = true;
  mat.onBeforeCompile = sh => {
    bind(sh);
    sh.vertexShader = 'attribute float aSurf; varying vec3 vOP, vON, vWP; varying float vSf;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal; vSf = aSurf; vWP = (modelMatrix * vec4(position,1.)).xyz;');
    sh.fragmentShader = `varying vec3 vOP, vON, vWP; varying float vSf; ${CLOUD_FN} ${UH_FN}\n` + sh.fragmentShader.replace('#include <lights_fragment_begin>', DYN)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 an = abs(vON); vec3 tB, tT; vec2 duv; float sf = floor(vSf + .5);
        if (an.y > an.x && an.y > an.z) { duv = vWP.xz; tT = vec3(1,0,0); tB = vec3(0,0,1); }
        else if (an.x > an.z) { duv = vec2(vOP.z, vOP.y); tT = vec3(0,0,1); tB = vec3(0,1,0); }
        else { duv = vec2(vOP.x, vOP.y); tT = vec3(1,0,0); tB = vec3(0,1,0); }
        if (sf > 4.5 && sf < 5.5) { duv = abs(vON.z) > abs(vON.x) ? vec2(vOP.x, vOP.y*1.6) : vec2(vOP.z, vOP.y*1.6); }
        float sc = sf < .5 ? .22 : sf < 1.5 ? .19 : sf < 2.5 ? .26 : sf < 3.5 ? .3 : sf < 4.5 ? .11 : sf < 5.5 ? .34 : .42;
        vec4 det = sf > 6.5 ? vec4(.5,.5,.5,.42) : texture(uDet, vec3(duv * sc, sf)); float str = sf > .5 && sf < 1.5 ? .55 : 1.;
        if (sf > 2.5 && sf < 3.5) {
          vec4 big = texture(uDet, vec3(vWP.xz * .031, 3.)), mid = texture(uDet, vec3(vWP.zx * .11 + .3, 3.));
          float dry = smoothstep(.5, .85, big.a * .6 + mid.a * .5);
          diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.56,.68,.42), vec3(.34,.33,.1), dry * .45) * (det.b * 1.45 + .32) * (.72 + big.a * .55) * uCim;
        } else if (sf < 6.5) diffuseColor.rgb *= mix(1., det.b * 2., sf < .5 ? .8 : 1.) * (.93 + texture(uDet, vec3(vWP.xz * .04 + vWP.y * .05, 0.)).a * .09);
        if (sf < .5 && an.y < .5) { // sıvada yağmur izleri, köşelerde kir, daha doğal renk
          float st = texture(uDet, vec3(duv.x * .55, duv.y * .035, 0.)).b, gr = texture(uDet, vec3(duv * .09, 8.)).b; float lm = dot(diffuseColor.rgb, vec3(.3,.59,.11)); diffuseColor.rgb = mix(vec3(lm), diffuseColor.rgb, .8) * mix(vec3(1.), vec3(.86,.83,.78), smoothstep(.45,.62,st) * .55 + smoothstep(.55,.9,gr) * .4); }
        if (sf < .5 && an.y > .5) diffuseColor.rgb *= .8 + .3 * texture(uDet, vec3(vWP.xz * .13, 8.)).b;
        if (sf > .5 && sf < 1.5) diffuseColor.rgb *= .8 + .32 * texture(uDet, vec3(vWP.xz * .035, 8.)).b;
        float roadFilm=0.;
        if(sf>.5&&sf<1.5&&uRain>.005){
          vec2 roadUV=vWP.xz;
          float pits=texture(uDet,vec3(roadUV*.16,8.)).b*.68+texture(uDet,vec3(roadUV*.78,1.)).b*.32;
          roadFilm=uRain*(.21+.79*smoothstep(.34,.58,pits));
          diffuseColor.rgb*=1.-roadFilm*.51;
        }
        if (uKar > .01 && vON.y > .45) { float kn = texture(uDet, vec3(vWP.xz * .06, 8.)).b * .6 + texture(uDet, vec3(vWP.zx * .31, 0.)).b * .4, ko = sf > .5 && sf < 1.5 ? .22 : sf > 1.5 && sf < 2.5 ? .5 : sf > 3.5 && sf < 4.5 ? .62 : sf > 6.5 ? .35 : 1.; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.84,.89,.95) * (.88 + det.b * .22), uKar * ko * smoothstep(.72 - ko * .52, .9 - ko * .5, kn)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = sf > 2.5 && sf < 3.5 ? .95 : clamp(roughnessFactor * (det.a + .12), .2, 1.); roughnessFactor=mix(roughnessFactor,.085,roadFilm);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec2 dn = (det.rg * 2. - 1.) * str; normal = normalize(normal + mat3(viewMatrix) * (tT * dn.x + tB * dn.y) * .85);')
      .replace('#include <opaque_fragment>', `if(roadFilm>.01){
          vec3 eye=normalize(vWP-cameraPosition);
          vec2 ripple=texture(uDet,vec3(vWP.xz*1.5+uTime*.09,1.)).rg-.5;
          vec3 reflectionRay=reflect(eye,normalize(vec3(ripple.x*.095,1.,ripple.y*.095)));
          vec3 reflection=mix(vec3(.52,.68,.85),vec3(.045,.07,.15),uNight);
          #ifdef ULTRA
           reflection=cityRefl(vWP,reflectionRay,1.8,reflection);
          #endif
          outgoingLight=mix(outgoingLight,reflection,roadFilm*(.08+.58*pow(1.-abs(eye.y),4.)));
        }
        outgoingLight *= cloudShade(vWP.xz);${LAMP}#include <opaque_fragment>`);
  };
  return mat;
}

// ---------------- yaprak dokuları ----------------
function leafTexture(kind) {
  const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d'); let s = 7 + kind * 31; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const g = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
  if (kind === 0) { // geniş yapraklı dal
    x.strokeStyle = g(80); x.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = i * 1.05 + r() * .4; x.beginPath(); x.moveTo(n / 2, n / 2); x.quadraticCurveTo(n / 2 + Math.cos(a) * 50, n / 2 + Math.sin(a) * 40, n / 2 + Math.cos(a + .25) * 98, n / 2 + Math.sin(a + .25) * 98); x.stroke(); }
    for (let i = 0; i < 135; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 101, px = n / 2 + Math.cos(a) * d, py = n / 2 + Math.sin(a) * d, L = 13 + r() * 9, v = Math.round(105 + i / 135 * 105 + r() * 40); x.save(); x.translate(px, py); x.rotate(a + (r() - .5) * 1.9); x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(-L * .1, -L * .62, L, 0); x.quadraticCurveTo(-L * .1, L * .62, -L, 0); x.fillStyle = g(v); x.fill(); x.strokeStyle = g(v * .72); x.lineWidth = 1.1; x.beginPath(); x.moveTo(-L, 0); x.lineTo(L * .9, 0); x.stroke(); x.restore(); }
  } else if (kind === 1) { // iğne yapraklı dal: yukarıdan aşağı sarkan
    x.lineCap = 'round'; const twig = (x0, y0, a, L, w) => { const ex = x0 + Math.cos(a) * L, ey = y0 + Math.sin(a) * L; x.strokeStyle = g(70); x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(ex, ey); x.stroke(); for (let i = 0; i < L / 2.1; i++) { const k = i / (L / 2.1), px = x0 + (ex - x0) * k, py = y0 + (ey - y0) * k; for (const sd of [-1, 1]) { const q = a + sd * (.75 + r() * .35), l = 11 + r() * 7; x.strokeStyle = g(Math.round(110 + r() * 120)); x.lineWidth = 2.1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(q) * l, py + Math.sin(q) * l); x.stroke(); } } };
    twig(n / 2, 12, Math.PI / 2, 215, 5); for (let i = 0; i < 8; i++) for (const sd of [-1, 1]) twig(n / 2, 26 + i * 24, Math.PI / 2 - sd * .95, 96 - i * 8, 3);
  } else if (kind === 2) { // palmiye yaprağı: u boyunca uzanır
    x.lineCap = 'round'; for (let i = 0; i < 64; i++) { const k = i / 64, px = 6 + k * 236, L = Math.sin(Math.min(1, k * 1.25 + .12) * Math.PI * .86) * 112 + 10; for (const sd of [-1, 1]) { x.strokeStyle = g(Math.round(120 + r() * 110)); x.lineWidth = 3.4; x.beginPath(); x.moveTo(px, n / 2); x.quadraticCurveTo(px + 12, n / 2 + sd * L * .5, px + 26 + r() * 6, n / 2 + sd * L); x.stroke(); } } x.strokeStyle = g(205); x.lineWidth = 6; x.beginPath(); x.moveTo(0, n / 2); x.lineTo(246, n / 2); x.stroke();
  } else if (kind === 3) { // yumuşak bulut öbeği
    const im = x.createImageData(n, n), det = U.uDet.value.image, D = det.data, o = 512 * 512 * 4 * 8; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i - n / 2) / (n / 2), v = (j - n / 2) / (n / 2), q = o + (((j * 1.35 | 0) % 512) * 512 + (i * 1.35 | 0) % 512) * 4, f = D[q + 2] / 255 * .75 + D[q + 3] / 255 * .4, d = Math.sqrt(u * u + v * v), a = Math.min(1, Math.max(0, (1 - d) * 1.9 - (1 - f) * .95)); const k = (j * n + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 205 + f * 50; im.data[k + 3] = a * a * (3 - 2 * a) * 255; } x.putImageData(im, 0, 0);
  }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------------- ağaç geometrileri ----------------
const quad = (pos, nrm, size, roll, tilt, ao, wind) => { const g = new T.PlaneGeometry(size, size); Q.setFromUnitVectors(new T.Vector3(0, 0, 1), tilt); g.applyMatrix4(M.makeRotationZ(roll)); g.applyQuaternion(Q); g.translate(pos.x, pos.y, pos.z); const n = g.attributes.normal; for (let i = 0; i < 4; i++) n.setXYZ(i, nrm.x, nrm.y, nrm.z); g.setAttribute('color', new T.Float32BufferAttribute(Array(4).fill([ao, ao, ao]).flat(), 3)); g.setAttribute('aWind', new T.Float32BufferAttribute(Array(4).fill(wind), 1)); return g; };
function trunkGeo(h, r0, r1, branches, seed) {
  let s = seed; const r = () => (s = s * 16807 % 2147483647) / 2147483647, out = [], limb = (a, b, w0, w1, seg = 6) => { const d = b.clone().sub(a), g = new T.CylinderGeometry(w1, w0, d.length(), seg, 1, true); g.translate(0, d.length() / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); g.translate(a.x, a.y, a.z); out.push(g); };
  const mid = new T.Vector3((r() - .5) * .14, h * .55, (r() - .5) * .14), top = new T.Vector3((r() - .5) * .2, h, (r() - .5) * .2); limb(new T.Vector3(0, -.1, 0), mid, r0, (r0 + r1) / 2, 8); limb(mid, top, (r0 + r1) / 2, r1, 7);
  for (let i = 0; i < branches; i++) { const a = i / branches * 6.3 + r(), st = mid.clone().lerp(top, .3 + r() * .7); limb(st, new T.Vector3(st.x + Math.cos(a) * (.45 + r() * .3), st.y + .45 + r() * .4, st.z + Math.sin(a) * (.45 + r() * .3)), r1 * .7, r1 * .25, 5); }
  return mergeGeometries(out);
}
function broadleaf(seed, blobs, count) {
  let s = seed; const r = () => (s = s * 16807 % 2147483647) / 2147483647, out = [], c0 = new T.Vector3(0, 1.75, 0);
  for (let i = 0; i < count; i++) { const [bx, by, bz, br] = blobs[i % blobs.length]; const d = new T.Vector3(r() - .5, r() - .42, r() - .5).normalize(), rad = br * (.62 + .4 * Math.sqrt(r())), p = new T.Vector3(bx, by, bz).addScaledVector(d, rad), n = p.clone().sub(c0).normalize().lerp(d, .5); n.y += .25; n.normalize(); const til = d.clone().add(new T.Vector3(r() - .5, r() - .2, r() - .5).multiplyScalar(1.1)).normalize(), low = Math.max(0, Math.min(1, (p.y - 1) / 1.5)); out.push(quad(p, n, .62 + r() * .3, r() * 6.3, til, (.42 + .58 * low) * (.62 + .38 * (rad / br)) * (.88 + r() * .24), .25 + low)); }
  return mergeGeometries(out);
}
function conifer() {
  let s = 99; const r = () => (s = s * 16807 % 2147483647) / 2147483647, out = [];
  for (let l = 0; l < 12; l++) { const k = l / 11, y = .55 + k * 2.75, R = (1 - k) * .98 + .1, n = Math.round(11 - k * 6); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + l * .7 + r() * .3, sz = R * 1.12, g = new T.PlaneGeometry(sz * .85, sz); g.translate(0, -sz / 2, 0); g.rotateX(-1.02 - k * .18 + r() * .16); g.rotateY(-a + Math.PI / 2); g.translate(0, y + .12, 0); const nn = g.attributes.normal, p = g.attributes.position, col = []; for (let q = 0; q < 4; q++) { P.set(p.getX(q), .55, p.getZ(q)).normalize(); nn.setXYZ(q, P.x * .8, .62, P.z * .8); const e = Math.hypot(p.getX(q), p.getZ(q)) / R; const v = .4 + .62 * Math.min(1, e); col.push(v, v, v); } g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('aWind', new T.Float32BufferAttribute(Array(4).fill(.2 + k * .5), 1)); out.push(g); } }
  return mergeGeometries(out);
}
function palmFronds() {
  const out = []; for (let i = 0; i < 15; i++) { const a = i * 2.4, up = 1 - i / 15, g = new T.PlaneGeometry(1.75, .85, 6, 2), p = g.attributes.position, col = [], w = [], nn = g.attributes.normal; for (let q = 0; q < p.count; q++) { const u = p.getX(q) / 1.75 + .5, v = p.getY(q); const x = u * 1.7 * (.85 + up * .15), y = Math.sin(u * 1.9 + up * .7 - .1) * (.28 + up * .5) - u * u * (1.25 - up * .8) - Math.abs(v) * .42; p.setXYZ(q, x, y, v * (1 - u * .15)); const e = .62 + .38 * u; col.push(e, e, e); w.push(u * 1.2); } g.computeVertexNormals(); for (let q = 0; q < p.count; q++) nn.setXYZ(q, nn.getX(q) * .4, Math.abs(nn.getY(q)) + .5, nn.getZ(q) * .4); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('aWind', new T.Float32BufferAttribute(w, 1)); g.rotateY(a); g.translate(0, 3.05, 0); g.normalizeNormals(); out.push(g); } return mergeGeometries(out);
}
function palmTrunk() { const o = []; for (let i = 0; i < 9; i++) { const g = new T.CylinderGeometry(.085 - i * .003, .115 - i * .004, .36, 8, 1, true); g.translate(Math.pow(i / 9, 2) * -.22 + .22 * 0, .16 + i * .345, 0); o.push(g); } const g = mergeGeometries(o); g.translate(.22, 0, 0); return g; }
function shrub() { let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647, o = []; for (let i = 0; i < 26; i++) { const d = new T.Vector3(r() - .5, r() * .7, r() - .5).normalize(), p = d.clone().multiplyScalar(.24 + r() * .08); p.y = p.y * .85 + .08; o.push(quad(p, d.clone().add(new T.Vector3(0, .4, 0)).normalize(), .32 + r() * .1, r() * 6.3, d, .55 + p.y * 1.3, .15)); } return mergeGeometries(o); }

function foliageMaterial(map, coverage = true) {
  const m = new T.MeshStandardMaterial({ map, alphaTest: .42, side: T.DoubleSide, vertexColors: true, roughness: .72, envMapIntensity: .55 }); m.alphaToCoverage = coverage && (devicePixelRatio || 1) < 2.5; m.userData.uh = m.userData.sade = true;
  m.onBeforeCompile = sh => {
    bind(sh);
    sh.vertexShader = 'attribute float aWind; uniform float uTime; varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = (instanceMatrix * vec4(0.,0.,0.,1.)).xyz; float gust = sin(uTime*.7 + ip.x*.12 + ip.z*.09)*.5 + .5;
      float sw = sin(uTime*1.7 + ip.x*.8 + ip.z*.6 + position.y)*(.018+.04*gust) + sin(uTime*4.3 + position.x*5. + position.z*4. + ip.x)*.014;
      transformed.xz += vec2(sw, sw*.6) * aWind; vWP = (instanceMatrix * vec4(transformed,1.)).xyz;`);
    sh.fragmentShader = `varying vec3 vWP; ${CLOUD_FN} ${UH_FN}\n uniform vec3 uSun;\n` + sh.fragmentShader
      .replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      .replace('#include <map_fragment>', '#include <map_fragment>\n float lum = sampledDiffuseColor.g; diffuseColor.rgb *= mix(vec3(1.15,1.25,.95), vec3(1.75,1.7,1.3), lum); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.9,.96), uKar * .45 * smoothstep(.35, .8, lum));')
      .replace('#include <opaque_fragment>', `float back = pow(max(0., dot(normalize(vViewPosition), mat3(viewMatrix) * -uSun)), 2.); outgoingLight += diffuseColor.rgb * vec3(.95,1.,.5) * (back*.5 + .07) * (1.-uNight);
        #ifdef ULTRA
          outgoingLight = outgoingLight*1.08 + diffuseColor.rgb*vec3(.2,.25,.13)*(1.-uNight*.9);
        #endif
        outgoingLight *= cloudShade(vWP.xz);${LAMP}#include <opaque_fragment>`);
  };
  return m;
}

/** Bütün ağaçlar tür başına iki çizim çağrısıyla çizilir */
export class Forest {
  constructor(scene) {
    const bark = new T.MeshStandardMaterial({ color: 0x6a4d36, roughness: .95 }), palmBark = new T.MeshStandardMaterial({ color: 0x94785a, roughness: .95 }), white = new T.MeshStandardMaterial({ color: 0x4d3a30, roughness: .95 });
    const leaf = foliageMaterial(leafTexture(0)), needle = foliageMaterial(leafTexture(1)), frond = foliageMaterial(leafTexture(2)); this.mats = [leaf, needle, frond];
    const A = [[0, 1.75, 0, .62], [.42, 1.5, .2, .48], [-.4, 1.55, .18, .48], [.08, 1.45, -.42, .48], [.05, 2.2, .05, .46], [-.18, 1.95, -.25, .42], [.3, 1.95, .28, .4]], B = [[0, 1.6, 0, .55], [.1, 2.15, 0, .5], [-.12, 2.6, .05, .38], [.35, 1.7, .15, .4], [-.32, 1.8, -.18, .42], [.05, 1.25, .28, .36]];
    this.kinds = [
      [broadleaf(17, A, 190), trunkGeo(1.7, .14, .07, 5, 3), leaf, bark], [broadleaf(53, B, 170), trunkGeo(1.9, .12, .06, 4, 8), leaf, bark],
      [broadleaf(29, A, 180), trunkGeo(1.6, .13, .07, 5, 21), leaf, bark], [broadleaf(71, A, 190), trunkGeo(1.5, .12, .07, 6, 40), leaf, white],
      [conifer(), trunkGeo(3, .11, .03, 0, 6), needle, bark], [palmFronds(), palmTrunk(), frond, palmBark], [shrub(), null, leaf, bark],
    ].map(([lg, tg, lm, tm]) => ({ lg, tg, lm, tm, list: [], cap: 0 }));
    this.scene = scene; this.fixed = []; this.lots = new Map();
    this.tint = [[0x5f8f33, 0x7aa63d], [0x4c7f36, 0x6a9b45], [0xcf7a20, 0xe2a233], [0xf293b6, 0xffc2d8], [0x4a7f4c, 0x679a62], [0x6f9a3e, 0x8ab14c], [0x57893a, 0x76a548]];
  }
  rebuild() {
    for (const k of this.kinds) k.list = []; const add = (l, ox, oy, oz) => { for (const t of l) this.kinds[t.kind].list.push([t.x + ox, t.y + oy, t.z + oz, t.s]); };
    add(this.fixed, 0, 0, 0); for (const { l, x, y, z } of this.lots.values()) add(l, x, y, z);
    this.kinds.forEach((k, ki) => {
      const n = k.list.length; if (n > k.cap) { for (const m of [k.L, k.T]) if (m) { this.scene.remove(m); m.dispose(); } k.cap = n + 60; k.L = new T.InstancedMesh(k.lg, k.lm, k.cap); k.L.castShadow = true; k.L.receiveShadow = ki !== 6; k.L.frustumCulled = false; this.scene.add(k.L); if (k.tg) { k.T = new T.InstancedMesh(k.tg, k.tm, k.cap); k.T.castShadow = k.T.receiveShadow = true; k.T.frustumCulled = false; this.scene.add(k.T); } }
      if (!k.L) return; k.L.count = n; if (k.T) k.T.count = n;
      k.list.forEach(([x, y, z, s], i) => { const h = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5) % 1, h2 = h * 7.13 % 1; M.compose(P.set(x, y, z), Q.setFromAxisAngle(UP, h * 6.283), S.set(s * (.9 + h2 * .25), s * (.88 + h * .3), s * (.9 + h2 * .25))); k.L.setMatrixAt(i, M); k.T?.setMatrixAt(i, M); C.set(this.tint[ki][0]).lerp(new T.Color(this.tint[ki][1]), h2); k.L.setColorAt(i, C); });
      k.n = n; k.all = k.L.instanceMatrix.array.slice(0, n * 16); k.col = k.L.instanceColor.array.slice(0, n * 3); k.L.renderOrder = 1;
    }); this.full = false; this.cull(null);
  }
  /** Kameranın görmediği ağaçları atlar; gölge haritası çizilirken (frustum yokken) hepsi durur */
  cull(fr) {
    if (!fr && this.full) return; this.full = !fr;
    for (const k of this.kinds) { if (!k.L) continue; const a = k.all, M1 = k.L.instanceMatrix.array, C1 = k.L.instanceColor.array, M2 = k.T?.instanceMatrix.array; let w = 0;
      for (let i = 0; i < k.n; i++) { const o = i * 16; if (fr) { let ok = true; for (const p of fr) if (p.normal.x * a[o + 12] + p.normal.y * (a[o + 13] + 1.6) + p.normal.z * a[o + 14] + p.constant < -3.4) { ok = false; break; } if (!ok) continue; }
        for (let j = 0; j < 16; j++) { M1[w * 16 + j] = a[o + j]; if (M2) M2[w * 16 + j] = a[o + j]; } for (let j = 0; j < 3; j++) C1[w * 3 + j] = k.col[i * 3 + j]; w++; }
      k.L.count = w; k.L.instanceMatrix.needsUpdate = k.L.instanceColor.needsUpdate = true; if (k.T) { k.T.count = w; k.T.instanceMatrix.needsUpdate = true; } }
  }
}

/** Rüzgârda dalgalanan çim ve yer yer çiçek. areas: [x, z, w, d, dışlama(x,z)=>bool, yoğunluk] */
export class Grass {
  constructor(scene, areas) {
    const pos = [], hgt = [], idx = []; for (let b = 0; b < 7; b++) { const a = b * 2.4, r = .05 + (b % 3) * .05, cx = Math.cos(a) * r, cz = Math.sin(a) * r, dx = -Math.sin(a + b) * .02, dz = Math.cos(a + b) * .02, h = .17 + (b * 37 % 10) * .014, lx = Math.cos(a) * .07, lz = Math.sin(a) * .07, k = pos.length / 3; pos.push(cx - dx, 0, cz - dz, cx + dx, 0, cz + dz, cx + lx, h, cz + lz); hgt.push(0, 0, 1); idx.push(k, k + 1, k + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aH', new T.Float32BufferAttribute(hgt, 1)); g.setIndex(idx);
    const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .85, envMapIntensity: .4 }); m.userData.uh = m.userData.sade = true;
    m.onBeforeCompile = sh => { bind(sh); sh.vertexShader = 'attribute float aH; uniform float uTime; varying float vH; varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = instanceMatrix[3].xyz; float w = sin(uTime*1.4 + ip.x*.35 + ip.z*.25)*.05 + sin(uTime*3.7 + ip.x*2.)*.015; transformed.x += w*aH; transformed.z += w*.6*aH; vH = aH; vWP = ip;`);
      sh.fragmentShader = `varying float vH; varying vec3 vWP; ${CLOUD_FN} ${UH_FN}\n` + sh.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= (.5 + vH*.85) * uCim; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.82,.87,.93), uKar * (.45 + vH*.5));').replace('#include <opaque_fragment>', `
      #ifdef ULTRA
        outgoingLight = outgoingLight*1.12 + diffuseColor.rgb*vec3(.12,.14,.07)*(1.-uNight*.9);
      #endif
        outgoingLight *= cloudShade(vWP.xz);${LAMP}#include <opaque_fragment>`); };
    let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647, pts = []; for (const [x, z, w, d, ex, q] of areas) { const n = Math.round(w * d * q); for (let i = 0; i < n; i++) { const px = (r() - .5) * w, pz = (r() - .5) * d; if (!ex || !ex(px, pz)) pts.push([x + px, z + pz]); } } for (let i = pts.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[pts[i], pts[j]] = [pts[j], pts[i]]; }
    this.total = pts.length; const im = this.mesh = new T.InstancedMesh(g, m, pts.length); im.frustumCulled = false; im.receiveShadow = true; im.renderOrder = 3; const c1 = new T.Color(0x55842b), c2 = new T.Color(0x8fa93f), fl = [0xffffff, 0xf7d84a, 0xe86a8a, 0xb58be8];
    pts.forEach(([x, z], i) => { const h = r(), f = i % 23 === 0; im.setMatrixAt(i, M.compose(P.set(x, .02, z), Q.setFromAxisAngle(UP, h * 6.3), S.set(f ? .9 : 1.1 + h * .5, .8 + r() * .8, f ? .9 : 1.1 + h * .5))); im.setColorAt(i, f ? C.set(fl[i / 23 % 4 | 0]) : C.copy(c1).lerp(c2, r() * .8)); }); scene.add(im);
  }
  detail(dist, q) { this.mesh.count = Math.round(this.total * q * Math.min(1, Math.max(.35, 1.75 - dist / 95))); }
}

// ---------------- gökyüzü ----------------
const SKY_FN = `uniform vec3 uHor, uZen, uGlow, uSun; uniform float uCover;
  vec3 skyCol(vec3 d){ float h = max(d.y, 0.); vec3 c = mix(uHor, uZen, pow(h, .4)); float s = max(dot(d, uSun), 0.); return c + uGlow * (pow(s, 6.)*.16 + pow(s, 48.)*.22) * (1.-uNight*.8); }`;
export function makeSky() {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = vec4(p.xy, p.w * .999999, p.w); }',
    fragmentShader: `${CLOUD_FN} ${SKY_FN} varying vec3 vD;
      float hs(vec3 p){ return fract(sin(dot(p, vec3(12.99,78.23,37.72)))*43758.5); }
      float den(vec2 q){ return texture(uDet, vec3(q, 8.)).b*.62 + texture(uDet, vec3(q*2.7+.2, 8.)).b*.26 + texture(uDet, vec3(q*7.1, 8.)).b*.12; }
      void main(){ vec3 d = normalize(vD); vec3 c = skyCol(d);
        float sd = dot(d, uSun); c += uGlow * smoothstep(.9994,.9998,sd) * 9. * (1.-uNight);
        if (d.y > .004) { vec2 q = d.xz/(d.y+.09)*.085 + uTime*vec2(.0011,.0005); float n = den(q); float cv = smoothstep(uCover, uCover+.2, n);
          float lit = clamp((n - den(q + uSun.xz*.018))*3.4 + .62, 0., 1.); vec3 cc = mix(mix(uHor*.72, uZen, .18), vec3(1.05,1.02,.98), lit); cc = mix(cc, vec3(.09,.12,.2)*(.6+lit), uNight); cc += uGlow*pow(max(sd,0.),10.)*.4*(1.-uNight);
          c = mix(c, cc, cv * smoothstep(.0,.1,d.y) * .93);
          vec3 g = floor(d*190.); float st = step(.985, hs(g)) * smoothstep(.3, .06, length(fract(d*190.) - .5)) * (.5 + 1.1*hs(g+7.)); c += st * uNight * (1.-cv) * (.4 + .6*sin(uTime*2. + hs(g+3.)*40.)) * smoothstep(.02,.2,d.y); }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const k = new T.Mesh(new T.SphereGeometry(1, 48, 32), m); k.frustumCulled = false; k.renderOrder = 9; return k; // en son: yalnızca boş kalan yerler boyanır
}

// ---------------- deniz ----------------
export function makeSea(half) {
  const m = new T.ShaderMaterial({ uniforms: Object.assign({ uHalf: { value: half }, uFade: { value: 1 } }, U),
    vertexShader: 'uniform float uTime, uDalga; uniform vec2 uHalf; varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.); float d = length(max(abs(p.xz) - uHalf, 0.)) - 15.; p.y += uDalga*smoothstep(3., 26., d)*(1. - smoothstep(300., 700., d))*(sin(p.x*.2 + uTime*1.5)*1.5 + sin(p.z*.24 - uTime*1.2 + p.x*.08)*1.3 + .5); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `${CLOUD_FN} ${UH_FN} ${SKY_FN} varying vec3 w; uniform float uDalga; uniform vec2 uHalf; uniform vec4 uShip[7]; uniform vec3 uShipL[7];
      vec4 wt(vec2 p){ return texture(uDet, vec3(p, 7.)); }
      void main(){
        vec2 p = w.xz; vec2 q = abs(p) - uHalf; float d = length(max(q,0.)) + min(max(q.x,q.y),0.) - 15.; vec2 q1 = abs(p - vec2(53.,-13.)) - vec2(8.,13.), q2 = abs(p - vec2(0.,68.)) - vec2(32.,9.); d = min(d, 2.2 + min(length(max(q1,0.)), length(max(q2,0.))));
        vec3 vd = cameraPosition - w; float dist = length(vd); vd /= dist; float t = uTime;
        // dört ölçekte dalga
        vec2 n = (wt(p*.021 + t*vec2(.0045,.003)).rg - .5)*1.15 + (wt(p.yx*.047 - t*vec2(.008,-.005)).rg - .5)*.95;
        float nr = 1. - smoothstep(60., 260., dist);
        n += ((wt(p*.13 + t*vec2(.018,.012)).rg - .5)*.8 + (wt(p.yx*.33 - t*vec2(.03,.022)).rg - .5)*.45) * (.25 + .75*nr);
        n += uDalga*vec2(cos(p.x*.2 + t*1.5)*.5 + cos(p.x*.61 - t*2.1 + p.y*.3)*.3, cos(p.y*.24 - t*1.2 + p.x*.08)*.5 + cos(p.y*.55 + t*1.9)*.3); float far = smoothstep(120., 900., dist); vec3 N = normalize(vec3(n.x*.62, 1. , n.y*.62) * vec3(1.-far*.6,1.,1.-far*.6));
        // derinlik: kıyıda kum görünür, açıkta lacivert
        float swell = texture(uDet, vec3(p*.013 + t*.002, 8.)).b; float dep = max(0., d + (swell-.5)*5.);
        vec3 sand = vec3(.78,.68,.47) * (.8 + texture(uDet, vec3((p+n*1.2)*.11, 4.)).b*.4);
        float ca = min(wt((p+n)*.075 + t*.011).b, wt((p-n)*.082 - t*.009 + .4).b); sand += ca*vec3(.5,.55,.42)*(1.-uNight);
        vec3 deep = mix(vec3(.004,.075,.135), vec3(.008,.13,.19), swell); vec3 turq = vec3(.03,.40,.42);
        vec3 body = mix(turq, deep, smoothstep(3., 34., dep)); vec3 abso = exp(-dep*vec3(.42,.12,.10)); vec3 c = mix(body, sand*vec3(.72,.95,.9), abso*exp(-dep*.09));
        c += turq * max(0., n.x + n.y)*.35 * (1.-smoothstep(20.,90.,dep)); // dalga sırtından süzülen ışık
        float sh = cloudShade(p); c *= mix(1., .11, uNight) * sh;
        // yansıma ve güneş pırıltısı
        float fr = .02 + .98*pow(1. - max(dot(N,vd),0.), 5.); vec3 R = reflect(-vd, N); R.y = abs(R.y); vec3 sk = skyCol(R);
        #ifdef ULTRA
          sk = cityRefl(w, normalize(vec3(R.x, R.y*.8 + .01, R.z)), 1.5 + dist*.006, sk);
        #endif
        c = mix(c, sk, clamp(fr*1.05,0.,.92));
        vec3 H = normalize(vd + uSun); float sp = pow(max(dot(normalize(vec3(n.x*1.25,1.,n.y*1.25)),H),0.), 260.); c += uGlow * sp * mix(5.5, .5, uNight) * sh;
        // köpük: kıyıya koşan dalgalar ve açıkta tek tük beyazlık
        float fo = wt(p*.16 + n*.35).a, fo2 = wt(p*.41 - n*.3 + .3).a; float ph = d*.42 + t*.42 + (texture(uDet, vec3(p*.03, 8.)).b-.5)*5.; float wave = pow(.5+.5*sin(ph), 7.) * smoothstep(15., 1.5, d) ;
        float edge = 1. - smoothstep(.0, 1.7 + .7*sin(t*.42 + swell*6.), d); float foam = clamp(edge*1.25 - (1.-fo)*.42, 0., 1.) + wave*smoothstep(.28,.8,fo*.75+fo2*.45)*.95;
        float cap = smoothstep(.80,.97, texture(uDet, vec3(p*.02 + t*.004, 8.)).a) * smoothstep(.42,.85,fo) * smoothstep(12.,40.,d); foam += cap*.28*nr + uDalga*smoothstep(.45, 1.4, w.y + 1.15)*smoothstep(.3,.8,fo)*.7;
        for (int i = 0; i < 7; i++) { vec2 r = p - uShip[i].xy, dr = uShip[i].zw; float L = uShipL[i].x, B = uShipL[i].y, a = -dot(r, dr) + L*.5, s = abs(r.x*dr.y - r.y*dr.x); if (a < -L*.1 || a > L*5. || s > L*1.6) continue; float k = max(0., a - L);
          float core = smoothstep(B*.62 + k*.05, B*.1, s) * step(L*.9, a) * exp(-k/(L*1.5)); float arm = B*.35 + a*.26, v = exp(-pow((s - arm)/(.10*B + a*.022 + .06), 2.)) * exp(-a/(L*1.5)) * smoothstep(-L*.05, L*.15, a); float side = smoothstep(B*.26 + .1, 0., abs(s - B*.5)) * step(a, L*1.05) * step(0., a);
          foam += (core*(.35 + fo*.9) + v*(.12 + fo*.95) + side*(.25 + fo2*.6)) * uShipL[i].z; }
        c = mix(c, vec3(.93,.97,.98)*mix(1.,.17,uNight)*sh, clamp(foam,0.,.95));
        c = mix(c, uHor, smoothstep(170., 1500., dist)); 
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  m.userData.uh = true; const s = new T.Mesh((() => { const g = new T.RingGeometry(.001, 1, 144, 150), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = Math.hypot(x, y); p.setXY(i, x * 3200 * k * k, y * 3200 * k * k); } return g.rotateX(-Math.PI / 2); })(), m); s.frustumCulled = false; s.renderOrder = 8; return s;
}

// ---------------- hacimli görünen bulutlar + duman ----------------
export class Billows { // kameraya dönük yumuşak öbekler
  constructor(scene, n, { opacity = 1, order = 5 } = {}) {
    Billows.tex ??= leafTexture(3); const g = new T.PlaneGeometry(1, 1); this.a = new T.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('aA', this.a);
    this.mat = new T.MeshBasicMaterial({ map: Billows.tex, transparent: true, depthWrite: false, opacity }); this.mat.onBeforeCompile = sh => { sh.vertexShader = 'attribute float aA; varying float vA;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = aA;'); sh.fragmentShader = 'varying float vA;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= vA;'); };
    this.m = new T.InstancedMesh(g, this.mat, n); this.m.frustumCulled = false; this.m.renderOrder = order; this.n = n; for (let i = 0; i < n; i++) this.set(i, 0, -99, 0, 0, 0, 0, 0); scene.add(this.m);
  }
  set(i, x, y, z, s, a, rot, cam) { if (cam) { Q.copy(cam.quaternion); if (rot) Q.multiply(QR.setFromAxisAngle(ZA, rot)); } this.m.setMatrixAt(i, M.compose(P.set(x, y, z), Q, S.setScalar(s))); this.a.array[i] = a; }
  done() { this.m.instanceMatrix.needsUpdate = true; this.a.needsUpdate = true; }
}
const QR = new T.Quaternion(), ZA = new T.Vector3(0, 0, 1);
export class Clouds {
  constructor(scene) {
    this.c = []; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 9; k++) { const p = []; for (let i = 0; i < 20; i++) { const a = r() * 6.3, d = Math.sqrt(r()); p.push([Math.cos(a) * d * 11, r() * 4.2 * (1 - d * .7), Math.sin(a) * d * 6, 6.5 + r() * 5 * (1 - d * .5), r() * 6.3]); } p.sort((a, b) => a[1] - b[1]); this.c.push({ a: k / 9 * 6.283, r: 80 + (k % 3) * 26, y: 27 + (k % 4) * 5, k: .75 + r() * .6, p }); }
    this.b = new Billows(scene, 9 * 20, { order: 6 }); this.b.m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(180 * 3).fill(1), 3); const c = new T.Color(); this.c.forEach((q, k) => q.p.forEach((o, i) => this.b.m.setColorAt(k * 20 + i, c.setHSL(.58, Math.max(0, .3 - o[1] * .08), .86 + Math.min(.35, o[1] * .1)))));
  }
  update(dt, cam, night) { // şehrin çevresinde dolanır, üstünü kapatmaz; kameraya yaklaşınca saydamlaşır
    let n = 0; for (const q of this.c) { q.a += dt * .0045; const cx = Math.cos(q.a) * q.r, cz = Math.sin(q.a) * q.r; const f = Math.min(1, Math.max(0, (cam.position.distanceTo(P.set(cx, q.y, cz)) - 46) / 40)); for (const o of q.p) this.b.set(n++, cx + o[0] * q.k, q.y + o[1] * q.k, cz + o[2] * q.k, o[3] * q.k, f * .8, o[4], cam); } this.b.mat.color.setRGB(1 - night * .84, 1 - night * .81, 1 - night * .7); this.b.done();
  }
}

export class Gulls {
  constructor(scene, n = 16) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, .3, .06, 0, 0, -.06, 0, 0, 0, 0, -.35, .06, 0, 0, -.06, 0, 0, .05, 0, .12, .55, .02, 0, .05, 0, -.12, .55, .02, .07, 1, 0, -.18, .55, .02, -.1, -.05, 0, .12, -.05, 0, -.12, -.55, .02, 0, -.55, .02, .07, -.55, .02, -.1, -1, 0, -.18], 3));
    const m = new T.MeshBasicMaterial({ color: 0xf6f8fa, side: T.DoubleSide }); this.mat = m; m.onBeforeCompile = sh => { sh.uniforms.uTime = U.uTime; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat id = instanceMatrix[3].y*3.; float fl = sin(uTime*7. + id) * smoothstep(-.3,.5,sin(uTime*.6 + id)); transformed.y += abs(position.x)*fl*.55 + abs(position.x)*.12;'); };
    this.m = new T.InstancedMesh(g, m, n); this.m.frustumCulled = false; this.b = Array.from({ length: n }, (_, i) => ({ a: i * .4, r: 20 + (i * 7) % 26, h: 15 + (i * 5) % 9, cx: i % 2 ? 26 : -22, cz: i % 3 ? 36 : -34, v: .13 + (i % 5) * .015 })); scene.add(this.m);
  }
  update(dt, night) { this.m.visible = night < .6; this.b.forEach((b, i) => { b.a += b.v * dt; this.m.setMatrixAt(i, M.compose(P.set(b.cx + Math.cos(b.a) * b.r, b.h, b.cz + Math.sin(b.a) * b.r), Q.setFromEuler(new T.Euler(0, -b.a, -.3)), S.setScalar(.85))); }); this.m.instanceMatrix.needsUpdate = true; }
}

/** Uzakta yumuşak hatlı, ormanlık adalar */
export function islands(scene, detailMat, forest) {
  const nz = (x, y) => Math.sin(x * 1.7 + y * .6) * .5 + Math.sin(y * 2.3 - x * .8 + 1.3) * .3 + Math.sin(x * 4.1 + y * 3.3) * .15, gs = [], cg = new T.Color();
  [[-150, -60, 34, 17], [-95, -165, 44, 24], [35, -190, 30, 13], [-190, 70, 30, 14], [150, -140, 36, 19]].forEach(([x, z, R, H], q) => {
    const g = new T.CircleGeometry(1, 56, 0, Math.PI * 2), rg = new T.RingGeometry(.001, 1, 56, 22); g.dispose(); rg.rotateX(-Math.PI / 2); const p = rg.attributes.position, col = [], sf = []; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), d = Math.hypot(a, b), wob = 1 + nz(a * 2 + q, b * 2) * .16, e = Math.max(0, 1 - d), y = Math.pow(e, 1.25) * H * (1 + nz(a * 3.2 + q * 3, b * 3.2) * .75) + Math.min(1, e * 14) * 1.1 - 2.4; p.setXYZ(i, x + a * R * wob, Math.max(-2.4, y), z + b * R * wob); const beach = y < .25; cg.set(beach ? 0xe9d6a4 : y > H * .72 ? 0x8b8a78 : 0x7ba84e); col.push(cg.r, cg.g, cg.b); sf.push(beach ? 4 : y > H * .72 ? 0 : 3); if (!beach && y < H * .7 && i % 13 === 0) forest.fixed.push({ kind: [0, 4, 1, 4, 4][(i / 13 | 0) % 5], x: p.getX(i) + nz(i, 1), y: y - .3, z: p.getZ(i) + nz(1, i), s: 2.6 + (i % 7) * .2 }); }
    rg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); rg.setAttribute('aSurf', new T.Float32BufferAttribute(sf, 1)); rg.deleteAttribute('uv'); rg.computeVertexNormals(); gs.push(rg);
  });
  scene.add(new T.Mesh(mergeGeometries(gs), detailMat));
}
