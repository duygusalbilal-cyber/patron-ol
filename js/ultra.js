// Ultra High görüntü hattı. Yalnızca bu ayar seçilince indirilir; öbür ayarlar eskisi gibi doğrudan ekrana çizer.
// Sahne ekrandan büyük, yüksek ışık aralıklı bir tampona çizilir; sonra köşe gölgesi, ışık parlaması, küçültme ve keskinleştirme uygulanır.
import * as T from 'three';
import { U } from './nature.js?v=35';

// ---------------- yumuşak güneş gölgesi ----------------
// Gölge, onu düşüren nesneye yakınken keskin, uzaklaştıkça dağınıktır. Gölge türü PCF iken (yalnızca Ultra High) derlenir.
{
  const c = T.ShaderChunk, s = c.shadowmap_pars_fragment, fn = s.indexOf('float getShadow('), a = s.indexOf('{', fn) + 1, end = 'return mix( 1.0, shadow, shadowIntensity );', z = s.indexOf(end, a) + end.length;
  if (fn > 0 && z > a) c.shadowmap_pars_fragment = s.slice(0, fn) + `
#if defined( SHADOWMAP_TYPE_PCF )
  float uhShadow( sampler2D m, float bias, vec4 sc ) {
    vec3 c = sc.xyz / sc.w, dx = dFdx( c ), dy = dFdy( c ); float det = dx.x*dy.y - dx.y*dy.x;
    vec2 g = abs( det ) > 1e-13 ? clamp( vec2( dy.y*dx.z - dx.y*dy.z, dx.x*dy.z - dy.x*dx.z ) / det, -2.5, 2.5 ) : vec2( 0. ); // yüzeyin eğimi: geniş örneklemede kendi kendini gölgelemesin
    if ( c.x <= 0. || c.x >= 1. || c.y <= 0. || c.y >= 1. || c.z >= 1. ) return 1.;
    float rot = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) * 6.2831853, far = 0., hit = 0., lit = 0.; c.z += bias;
    for ( int i = 0; i < 7; i ++ ) { float t = rot + float( i ) * 2.3999632; vec2 o = vec2( cos( t ), sin( t ) ) * ( float( i ) + .25 ) / 7. * .0045; float gap = c.z + dot( o, g ) - unpackRGBAToDepth( textureLod( m, c.xy + o, 0. ) ); if ( gap > 0. ) { far += gap; hit += 1.; } }
    if ( hit < .5 ) return 1.;
    if ( hit > 6.5 && far / hit > .02 ) return 0.; // tam gölge
    float r = clamp( far / hit * .034, .0003, .0045 );
    for ( int i = 0; i < 11; i ++ ) { float t = rot + float( i ) * 2.3999632; vec2 o = vec2( cos( t ), sin( t ) ) * sqrt( ( float( i ) + .5 ) / 11. ) * r; lit += step( c.z + dot( o, g ), unpackRGBAToDepth( textureLod( m, c.xy + o, 0. ) ) ); }
    return lit / 11.;
  }
  float uhSade( sampler2D m, vec2 sz, float bias, vec4 sc ) { // çim ve yapraklar için 4 okumalı hafif gölge
    vec3 c = sc.xyz / sc.w; if ( c.x <= 0. || c.x >= 1. || c.y <= 0. || c.y >= 1. || c.z >= 1. ) return 1.; c.z += bias; vec2 tx = 1. / sz, p = c.xy * sz - .5, f = fract( p ), b = ( floor( p ) + .5 ) * tx;
    vec4 d = vec4( unpackRGBAToDepth( textureLod( m, b, 0. ) ), unpackRGBAToDepth( textureLod( m, b + vec2( tx.x, 0. ), 0. ) ), unpackRGBAToDepth( textureLod( m, b + vec2( 0., tx.y ), 0. ) ), unpackRGBAToDepth( textureLod( m, b + tx, 0. ) ) ), s = step( vec4( c.z ), d );
    return mix( mix( s.x, s.y, f.x ), mix( s.z, s.w, f.x ), f.y );
  }
#endif
` + s.slice(fn, a) + '\n#if defined( SHADOWMAP_TYPE_PCF )\n#ifdef UH_SADE\n return mix( 1.0, uhSade( shadowMap, shadowMapSize, shadowBias, shadowCoord ), shadowIntensity );\n#else\n return mix( 1.0, uhShadow( shadowMap, shadowBias, shadowCoord ), shadowIntensity );\n#endif\n#else\n' + s.slice(a, z) + '\n#endif\n' + s.slice(z);
}

// ---------------- ekran geçişleri ----------------
const TRI = new T.BufferGeometry(); TRI.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const CAM = new T.Camera(), IGN = 'float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }';
class Pass {
  constructor(fs, u, o = {}) {
    this.u = Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }]));
    this.m = new T.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false, toneMapped: false, ...o, vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy*.5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 vUv;\n' + fs });
    this.q = new T.Mesh(TRI, this.m); this.q.frustumCulled = false;
  }
  to(r, rt) { r.setRenderTarget(rt); r.render(this.q, CAM); }
}
const half = (w, h, o) => new T.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: T.HalfFloatType, depthBuffer: false, ...o });

// Köşe gölgesi (GTAO): derinlikten yüzeyi çıkarır, çevresindeki ufku tarar
const AO = `uniform highp sampler2D tD; uniform vec2 uRes; uniform vec4 uP; uniform float uR; ${IGN}
  float lz(vec2 u){ return uP.z*uP.w/(uP.w - textureLod(tD, u, 0.).r*(uP.w - uP.z)); }
  vec3 vp(vec2 u){ float z = lz(u); return vec3((u*2.-1.)*uP.xy*z, -z); }
  void main(){
    vec3 P = vp(vUv); float z = -P.z, px = min(uR/(z*uP.y*2.)*uRes.y, uRes.y*.075); if (z > 600. || px < 1.5) { gl_FragColor = vec4(1.); return; }
    vec2 e = 1./uRes; vec3 l = P - vp(vUv - vec2(e.x,0.)), r = vp(vUv + vec2(e.x,0.)) - P, d = P - vp(vUv - vec2(0.,e.y)), t = vp(vUv + vec2(0.,e.y)) - P;
    vec3 N = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(t.z) ? d : t)), V = normalize(-P); float n1 = ign(gl_FragCoord.xy), n2 = ign(gl_FragCoord.yx + 37.7), vis = 0.;
    for (int s = 0; s < 2; s++) {
      float phi = (float(s) + n1)*1.5707963; vec2 om = vec2(cos(phi), sin(phi)); vec3 D = vec3(om, 0.), oD = D - dot(D,V)*V, ax = normalize(cross(oD, V)), pN = N - ax*dot(N, ax);
      float ln = max(length(pN), 1e-4), cn = clamp(dot(pN, V)/ln, 0., 1.), n = sign(dot(oD, pN))*acos(cn), lo0 = cos(n + 1.5707963), lo1 = cos(n - 1.5707963), c0 = lo0, c1 = lo1;
      for (int k = 0; k < 5; k++) {
        float q = (float(k) + n2)/5.; vec2 o = om*(1. + q*q*px)*e; vec3 A = vp(vUv + o) - P, B = vp(vUv - o) - P; float la = length(A), lb = length(B);
        c0 = max(c0, mix(lo0, dot(A, V)/la, clamp(1.6 - 1.6*la/uR, 0., 1.))); c1 = max(c1, mix(lo1, dot(B, V)/lb, clamp(1.6 - 1.6*lb/uR, 0., 1.)));
      }
      float h0 = -acos(clamp(c1,-1.,1.)), h1 = acos(clamp(c0,-1.,1.)); vis += ln*(cn + 2.*h0*sin(n) - cos(2.*h0 - n) + cn + 2.*h1*sin(n) - cos(2.*h1 - n))*.25;
    }
    gl_FragColor = vec4(clamp(vis*.5, 0., 1.));
  }`;
const AO_BLUR = `uniform sampler2D tA; uniform highp sampler2D tD; uniform vec2 uDir; uniform vec4 uP;
  float lz(vec2 u){ return uP.z*uP.w/(uP.w - textureLod(tD, u, 0.).r*(uP.w - uP.z)); }
  void main(){ float z = lz(vUv), a = texture(tA, vUv).r, w = 1., zp = lz(vUv + uDir), zm = lz(vUv - uDir), sl = abs(zp - z) < abs(z - zm) ? zp - z : z - zm;
    for (int i = 1; i <= 3; i++) for (int s = -1; s <= 1; s += 2) { float k = float(i*s); vec2 u = vUv + uDir*k; float q = exp(-float(i*i)*.16 - abs(lz(u) - z - sl*k)*(90./z)*3.); a += texture(tA, u).r*q; w += q; } gl_FragColor = vec4(a/w); }`;
// Işık parlaması: parlak yerler ayrılır, küçülte küçülte yayılır, geri toplanır
const BRIGHT = `uniform sampler2D tC; uniform vec2 uE; uniform float uT;
  vec3 g(vec2 o){ vec3 c = min(texture(tC, vUv + o*uE).rgb, vec3(24.)); float b = max(c.r, max(c.g, c.b)), s = clamp(b - uT*.6, 0., uT*.8); c *= max(s*s/(uT*1.6 + 1e-4), b - uT)/max(b, 1e-4); return c/(1. + max(c.r, max(c.g, c.b))); }
  void main(){ vec3 c = (g(vec2(-1.,-1.)) + g(vec2(1.,-1.)) + g(vec2(-1.,1.)) + g(vec2(1.,1.)))*.25; gl_FragColor = vec4(c/max(1. - max(c.r, max(c.g, c.b)), .04), 1.); }`;
const DOWN = `uniform sampler2D tC; uniform vec2 uE; vec3 s(float x, float y){ return texture(tC, vUv + vec2(x,y)*uE).rgb; }
  void main(){ gl_FragColor = vec4(s(0.,0.)*.125 + (s(-1.,-1.) + s(1.,-1.) + s(-1.,1.) + s(1.,1.))*.125 + (s(-2.,0.) + s(2.,0.) + s(0.,-2.) + s(0.,2.))*.0625 + (s(-2.,-2.) + s(2.,-2.) + s(-2.,2.) + s(2.,2.))*.03125, 1.); }`;
const UP = `uniform sampler2D tC; uniform vec2 uE; uniform float uK; vec3 s(float x, float y){ return texture(tC, vUv + vec2(x,y)*uE).rgb; }
  void main(){ gl_FragColor = vec4((s(0.,0.)*4. + (s(-1.,0.) + s(1.,0.) + s(0.,-1.) + s(0.,1.))*2. + s(-1.,-1.) + s(1.,-1.) + s(-1.,1.) + s(1.,1.))/16.*uK, 1.); }`;
// Büyük tampon -> ekran boyutu: örnekler parlaklığa göre tartılır (ışık kenarları tırtıklanmaz), sonra film eğrisi
const RESOLVE = `uniform sampler2D tC, tA, tB; uniform vec2 uIn, uOut; uniform float uExp, uAO, uBloom, uNight;
  vec3 fit(vec3 v){ return (v*(v + .0245786) - .000090537)/(v*(.983729*v + .4329510) + .238081); }
  vec3 aces(vec3 c){ c *= uExp/.6; c = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*fit(c), 0., 1.); }
  void main(){
    float r = uIn.x/uOut.x; vec2 p = vUv*uIn; vec3 a = vec3(0.); float w = 0.;
    if (r < 1.05) { a = texture(tC, vUv).rgb; a /= 1. + max(a.r, max(a.g, a.b)); w = 1.; }
    else { ivec2 b = ivec2(floor(p - .5)), mx = ivec2(uIn) - 1; for (int j = -1; j <= 2; j++) for (int i = -1; i <= 2; i++) { ivec2 q = b + ivec2(i, j); vec2 d = (vec2(q) + .5 - p)/r; float k = exp(-dot(d, d)*2.7); vec3 c = max(texelFetch(tC, clamp(q, ivec2(0), mx), 0).rgb, vec3(0.)); a += c/(1. + max(c.r, max(c.g, c.b)))*k; w += k; } }
    a /= w; vec3 c = a/max(1. - max(a.r, max(a.g, a.b)), .002);
    float ao = texture(tA, vUv).r, l = dot(c, vec3(.2126,.7152,.0722)); ao = mix(1., ao, uAO*(1. - .38*smoothstep(.35, 1.3, l))); c *= max(vec3(ao), ((ao*vec3(.586,.484,.341) - vec3(1.516,1.276,.941))*ao + vec3(1.930,1.792,1.600))*ao); // açık renkli köşelerde ışık seker, gölge kirlenmez
    vec3 glow=texture(tB,vUv).rgb;
    vec2 spread=vec2(14./uOut.x,0.);
    vec3 halo=(texture(tB,vUv-spread).rgb+texture(tB,vUv+spread).rgb)*.5;
    c+=glow*uBloom+halo*vec3(.045,.069,.11)*uNight;
    c=aces(c);
    vec3 shade=c*(1.-c);
    c+=shade*mix(vec3(.045,.005,-.038),vec3(-.046,.014,.082),uNight);
    float g = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(g), c, 1.07); c = mix(c, c*c*(3. - 2.*c), .16*(1. - uNight*.6)); c = clamp(c, 0., 1.);
    gl_FragColor = vec4(mix(c*12.92, 1.055*pow(c, vec3(.41666)) - .055, step(.0031308, c)), 1.);
  }`;
// Son geçiş: ayrıntıyı belirginleştirir (CAS), köşeleri çok az koyultur, renk basamaklarını gizler
const FINAL = `uniform sampler2D tC; uniform vec2 uE; uniform float uS; ${IGN}
  vec3 s(float x, float y){ return texture(tC, vUv + vec2(x,y)*uE).rgb; }
  void main(){ vec3 e = s(0.,0.), c = e;
    if (uS > 0.) { vec3 b = s(0.,-1.), d = s(-1.,0.), f = s(1.,0.), h = s(0.,1.), x = s(-1.,-1.), y = s(1.,-1.), z = s(-1.,1.), q = s(1.,1.); vec3 mn = min(min(min(d,e),min(f,b)),h), mx = max(max(max(d,e),max(f,b)),h); mn += min(mn, min(min(x,y),min(z,q))); mx += max(mx, max(max(x,y),max(z,q)));
      vec3 w = -sqrt(clamp(min(mn, 2. - mx)/max(mx, 1e-3), 0., 1.))/mix(8., 5., uS); c = clamp(((b + d + f + h)*w + e)/(1. + 4.*w), 0., 1.); }
    vec2 v = vUv - .5; c *= 1. - dot(v, v)*.2; gl_FragColor = vec4(c + (ign(gl_FragCoord.xy) - .5)/255., 1.); }`;

const V = new T.Vector3(), V2 = new T.Vector3(), BIAS = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);

export class Ultra {
  constructor(world) {
    this.w = world; this.r = world.renderer; this.on = false; this.phone = (devicePixelRatio || 1) >= 2.5;
    if (!this.r.extensions.has('EXT_color_buffer_float') && !this.r.extensions.has('EXT_color_buffer_half_float')) throw Error('HDR tampon yok');
    this.ao = new Pass(AO, { tD: null, uRes: new T.Vector2(), uP: new T.Vector4(), uR: 2.6 }); this.blur = new Pass(AO_BLUR, { tA: null, tD: null, uDir: new T.Vector2(), uP: this.ao.u.uP.value });
    this.bright = new Pass(BRIGHT, { tC: null, uE: new T.Vector2(), uT: 1 }); this.down = new Pass(DOWN, { tC: null, uE: new T.Vector2() }); this.up = new Pass(UP, { tC: null, uE: new T.Vector2(), uK: 1 }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor });
    this.res = new Pass(RESOLVE, { tC: null, tA: null, tB: null, uIn: new T.Vector2(), uOut: new T.Vector2(), uExp: 1, uAO: 1, uBloom: 1, uNight: 0 }); this.fin = new Pass(FINAL, { tC: null, uE: new T.Vector2(), uS: this.phone ? 0 : .35 });
    this.#movers(); this.#reflections();
  }

  // ---------- hareketli gölgeler ----------
  /** Araba, yaya, uçak ve balon için her karede çizilen küçük gölge haritası (binalarınki yalnızca şehir değişince çizilir) */
  #movers() {
    const N = this.phone ? 1024 : 2048, w = this.w; this.dyn = new T.WebGLRenderTarget(N, N, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); this.dyn.depthTexture = new T.DepthTexture(N, N, T.UnsignedIntType); this.dynN = N;
    this.sc = new T.Scene(); this.oc = new T.OrthographicCamera(-1, 1, 1, -1, 1, 160); const mat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide }); this.prox = [];
    const inst = m => { const q = new T.InstancedMesh(m.geometry, mat, m.count); q.instanceMatrix = m.instanceMatrix; q.frustumCulled = false; this.sc.add(q); this.prox.push([q, m, true]); };
    for (const k in w.carMesh) w.carMesh[k].forEach(inst); inst(w.crowd.m); inst(w.gulls.m);
    for (const root of [w.balloon, ...w.planes.list.map(p => p.g)]) root.traverse(m => { if (!m.isMesh) return; const q = new T.Mesh(m.geometry, mat); q.matrixAutoUpdate = q.matrixWorldAutoUpdate = false; q.matrixWorld = m.matrixWorld; q.frustumCulled = false; this.sc.add(q); this.prox.push([q, root, false, m]); });
    U.uDynT.value = this.dyn.depthTexture;
  }
  #drawMovers() {
    const w = this.w, c = w.cam, o = this.oc, h = Math.min(56, Math.max(15, c.dist * .62)), tx = 2 * h / this.dynN; if (o.right !== h) { o.left = o.bottom = -h; o.right = o.top = h; o.updateProjectionMatrix(); }
    o.position.copy(U.uSun.value).multiplyScalar(80); o.lookAt(0, 0, 0); o.updateMatrixWorld(); V.set(c.x - Math.sin(c.az) * h * .12, 0, c.z - Math.cos(c.az) * h * .12).applyMatrix4(o.matrixWorldInverse); // harita ızgarasına oturt: gölge kenarı titremesin
    V2.set(Math.round(V.x / tx) * tx, Math.round(V.y / tx) * tx, 0).applyQuaternion(o.quaternion); o.position.add(V2); o.updateMatrixWorld();
    for (const [q, src, inst, m] of this.prox) { q.visible = src.visible; if (inst) q.count = src.count; else if (q.visible) m.updateWorldMatrix(true, false); }
    U.uDynM.value.multiplyMatrices(BIAS, o.projectionMatrix).multiply(o.matrixWorldInverse); U.uDynP.value.set(.045 / (2 * h), .055 / 159, 0, 0);
    this.r.setRenderTarget(this.dyn); this.r.render(this.sc, o);
  }

  // ---------- yansımalar ----------
  /** Camlarda ve denizde şehrin kendisi yansır: ortadan çekilen altı yönlü resim yavaşça tazelenir */
  #reflections() {
    const n = this.phone ? 256 : 512, mk = () => new T.WebGLCubeRenderTarget(n, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter });
    this.cube = [mk(), mk()]; this.cc = new T.CubeCamera(.5, 3400, this.cube[0]); this.cc.position.copy(U.uCityP.value); this.face = 0; this.wait = 0;
  }
  #drawFace() {
    const r = this.r, w = this.w, rt = this.cube[0], t = rt.texture, cc = this.cc; if (cc.coordinateSystem !== r.coordinateSystem) { cc.coordinateSystem = r.coordinateSystem; cc.updateCoordinateSystem(); } cc.updateMatrixWorld();
    const mv = [w.crowd.m, w.pBlob, w.gulls.m, w.grass.mesh, w.balloon, w.weather.rain, w.weather.snow, w.puffs.b.m, w.coins.m], vis = mv.map(m => m.visible); mv.forEach(m => { m.visible = false; });
    t.generateMipmaps = this.face === 5; r.setRenderTarget(rt, this.face); r.render(w.scene, cc.children[this.face]); mv.forEach((m, i) => { m.visible = vis[i]; });
    if (++this.face > 5) { this.face = 0; this.cube.reverse(); U.uCity.value = this.cube[1].texture; return true; } return false;
  }

  // ---------- açma, kapama, boyut ----------
  enable() {
    if (this.on) return; this.on = true; const w = this.w, r = this.r, s = w.sun.shadow; this.old = { size: s.mapSize.x, type: r.shadowMap.type, bias: s.bias, nb: s.normalBias, ani: U.uDet.value.anisotropy };
    r.shadowMap.type = T.PCFShadowMap; this.#shadowSize(4096); s.normalBias = .03; s.bias = -.00022;
    U.uDet.value.anisotropy = Math.min(16, r.capabilities.getMaxAnisotropy()); U.uDet.value.needsUpdate = true; this.#defines(true); w.shadowDirty = true; w.shT = 1; this.full = true;
  }
  disable() {
    if (!this.on) return; this.on = false; const r = this.r, s = this.w.sun.shadow; r.shadowMap.type = this.old.type; this.#shadowSize(this.old.size); s.bias = this.old.bias; s.normalBias = this.old.nb;
    U.uDet.value.anisotropy = this.old.ani; U.uDet.value.needsUpdate = true; this.#defines(false); this.w.shadowDirty = true; this.w.shT = 1; this.#free(); this.dyn.dispose(); this.dyn.depthTexture.dispose(); for (const c of this.cube) c.dispose(); r.setRenderTarget(null);
  }
  #shadowSize(n) { const s = this.w.sun.shadow; s.map?.dispose(); s.map = null; s.mapSize.set(n, n); }
  #defines(on) { const seen = new Set(); this.w.scene.traverse(o => { for (const m of [o.material].flat()) if (m && !seen.has(m)) { seen.add(m); if (m.userData.uh) { m.defines = { ...m.defines }; if (on) { m.defines.ULTRA = ''; if (m.userData.sade) m.defines.UH_SADE = ''; } else { delete m.defines.ULTRA; delete m.defines.UH_SADE; } } m.needsUpdate = true; } }); }
  #free() { for (const t of [this.main, this.a0, this.a1, this.ldr, ...(this.mips || [])]) { t?.depthTexture?.dispose(); t?.dispose(); } this.main = this.mips = null; }
  /** w, h: ekran; cpr: ekranın nokta yoğunluğu; ipr: iç çizim yoğunluğu */
  size(w, h, cpr, ipr) {
    const W = Math.round(w * cpr), H = Math.round(h * cpr), k = ipr / cpr, IW = Math.round(W * k), IH = Math.round(H * k); if (this.main && this.main.width === IW && this.main.height === IH && this.ldr.width === W && this.ldr.height === H) return; this.#free();
    this.main = half(IW, IH, { samples: this.phone ? 0 : 4, depthBuffer: true }); this.main.depthTexture = new T.DepthTexture(IW, IH, T.UnsignedIntType);
    const q = this.phone ? .5 : cpr > 1.6 ? .75 : 1, ao = { type: T.UnsignedByteType, format: T.RedFormat, depthBuffer: false }; this.a0 = new T.WebGLRenderTarget(Math.round(W * q), Math.round(H * q), ao); this.a1 = this.a0.clone();
    this.ldr = half(W, H); this.mips = []; for (let i = 0, a = W / 2, b = H / 2; i < 6 && Math.min(a, b) > 8; i++, a /= 2, b /= 2) this.mips.push(half(a, b));
    const e = new T.Vector2(1 / this.a0.width, 1 / this.a0.height); this.ao.u.uRes.value.set(this.a0.width, this.a0.height); this.ae = e; this.res.u.uIn.value.set(IW, IH); this.res.u.uOut.value.set(W, H); this.fin.u.uE.value.set(1 / W, 1 / H);
  }

  // ---------- kare ----------
  render(dt) {
    const w = this.w, r = this.r, cam = w.camera, n = w.night, main = this.main; w.scene.updateMatrixWorld();
    this.#drawMovers();
    if (this.full) { w.forest.cull(null); for (let i = 0; i < 6; i++) this.#drawFace(); this.full = false; if (w.fr) w.forest.cull(w.fr.planes); } else if ((this.wait -= dt) < 0) { w.forest.cull(null); this.wait = this.#drawFace() ? 1.2 : .05; if (w.fr) w.forest.cull(w.fr.planes); }
    r.setRenderTarget(main); r.render(w.scene, cam);
    const tanY = Math.tan(cam.fov * Math.PI / 360); this.ao.u.uP.value.set(tanY * cam.aspect, tanY, cam.near, cam.far); this.ao.u.tD.value = this.blur.u.tD.value = main.depthTexture; this.ao.to(r, this.a0);
    this.blur.u.tA.value = this.a0.texture; this.blur.u.uDir.value.set(this.ae.x, 0); this.blur.to(r, this.a1); this.blur.u.tA.value = this.a1.texture; this.blur.u.uDir.value.set(0, this.ae.y); this.blur.to(r, this.a0);
    const m = this.mips; this.bright.u.tC.value = main.texture; this.bright.u.uE.value.set(1 / main.width, 1 / main.height); this.bright.u.uT.value = 1.5 - n * .85; this.bright.to(r, m[0]);
    for (let i = 1; i < m.length; i++) { this.down.u.tC.value = m[i - 1].texture; this.down.u.uE.value.set(1 / m[i - 1].width, 1 / m[i - 1].height); this.down.to(r, m[i]); }
    r.autoClear = false; for (let i = m.length - 1; i > 0; i--) { this.up.u.tC.value = m[i].texture; this.up.u.uE.value.set(1 / m[i].width, 1 / m[i].height); this.up.u.uK.value = .82; this.up.to(r, m[i - 1]); } r.autoClear = true;
    const u = this.res.u; u.tC.value = main.texture; u.tA.value = this.a0.texture; u.tB.value = m[0].texture; u.uExp.value = r.toneMappingExposure * 1.09; u.uAO.value = .92 - n * .12; u.uBloom.value = .22 + n * .38; u.uNight.value = n; this.res.to(r, this.ldr);
    this.fin.u.tC.value = this.ldr.texture; this.fin.to(r, null);
  }
}
