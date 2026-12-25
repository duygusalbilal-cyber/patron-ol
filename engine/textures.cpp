// PATRON OL doku üreticisi (C++17 -> WebAssembly)
// Asfalt, kaldırım, çim, kum, kiremit, tuğla, su ve bulut dokularını cihazda üretir; indirilecek resim yoktur.
// Çıktı RGBA8: r,g = yüzey eğimi (normal), b = renk çarpanı (128 = 1.0), a = pürüzlülük ya da ek kanal. Hepsi kusursuz döşenir.
#define API extern "C" __attribute__((visibility("default")))
namespace {
constexpr int N = 512;
unsigned char out[N * N * 4];
float H[N * N], A[N * N], X[N * N];
float fl(float x) { return __builtin_floorf(x); }
float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
float mixf(float a, float b, float k) { return a + (b - a) * k; }
float ss(float a, float b, float x) { x = clampf((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
float absf(float x) { return x < 0 ? -x : x; }
unsigned hashu(int x, int y, int s) { unsigned h = (unsigned)x * 374761393u + (unsigned)y * 668265263u + (unsigned)s * 2246822519u; h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); }
float rnd(int x, int y, int s) { return (hashu(x, y, s) & 0xffffff) / 16777215.f; }
int wrap(int a, int p) { a %= p; return a < 0 ? a + p : a; }
// p periyotlu gradyan gürültüsü, yaklaşık -1..1
float grad(int ix, int iy, int px, int py, int s, float dx, float dy) {
    static const float G[8][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}, {.707f, .707f}, {-.707f, .707f}, {.707f, -.707f}, {-.707f, -.707f}};
    const float* g = G[hashu(wrap(ix, px), wrap(iy, py), s) & 7]; return g[0] * dx + g[1] * dy;
}
float noise(float x, float y, int px, int py, int s) {
    int ix = (int)fl(x), iy = (int)fl(y); float fx = x - ix, fy = y - iy;
    float u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    return 1.45f * mixf(mixf(grad(ix, iy, px, py, s, fx, fy), grad(ix + 1, iy, px, py, s, fx - 1, fy), u), mixf(grad(ix, iy + 1, px, py, s, fx, fy - 1), grad(ix + 1, iy + 1, px, py, s, fx - 1, fy - 1), u), v);
}
float fbm(float u, float v, int p, int oct, int s, float gain = .5f) { float t = 0, a = 1, w = 0; for (int i = 0; i < oct; i++) { t += a * noise(u * p, v * p, p, p, s + i); w += a; a *= gain; p *= 2; } return t / w; }
// en yakın iki hücre noktası uzaklığı
void cell(float u, float v, int p, int s, float& d1, float& d2, int& id) {
    float x = u * p, y = v * p; int ix = (int)fl(x), iy = (int)fl(y); d1 = d2 = 9; id = 0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { int cx = wrap(ix + i, p), cy = wrap(iy + j, p); float dx = ix + i + rnd(cx, cy, s) - x, dy = iy + j + rnd(cx, cy, s + 9) - y, d = __builtin_sqrtf(dx * dx + dy * dy); if (d < d1) { d2 = d1; d1 = d; id = cx * 57 + cy; } else if (d < d2) d2 = d; }
}
void pack(float k) {
    for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) {
        int i = y * N + x; float dx = (H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N]) * k, dy = (H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x]) * k;
        float l = 1 / __builtin_sqrtf(dx * dx + dy * dy + 1);
        out[i * 4] = (unsigned char)clampf(127.5f - dx * l * 127.f, 0, 255); out[i * 4 + 1] = (unsigned char)clampf(127.5f - dy * l * 127.f, 0, 255);
        out[i * 4 + 2] = (unsigned char)clampf(A[i] * 127.5f, 0, 255); out[i * 4 + 3] = (unsigned char)clampf(X[i] * 255.f, 0, 255);
    }
}
}
API unsigned char* buffer() { return out; }
API int size() { return N; }
API void generate(int layer) {
    float K = 6;
    for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) {
        float u = (x + .5f) / N, v = (y + .5f) / N, h = 0, a = 1, r = .85f; int i = y * N + x, id; float d1, d2;
        switch (layer) {
        case 0: { float f = fbm(u, v, 8, 6, 1, .62f); h = f * .35f; a = 1 + f * .1f + fbm(u, v, 3, 3, 7) * .07f; r = .84f + f * .1f; K = 5; break; } // sıva
        case 1: { cell(u, v, 110, 3, d1, d2, id); float st = rnd(id, 3, 5), f = fbm(u, v, 4, 5, 11); h = (1 - d1) * .5f; a = .9f + (st - .5f) * .42f + f * .2f; float e1, e2; int q; cell(u + f * .05f, v + f * .04f, 5, 21, e1, e2, q); float cr = 1 - ss(.0f, .018f, e2 - e1); cr *= ss(.1f, .4f, f + .2f); h -= cr * .8f; a *= 1 - cr * .5f; r = .9f - st * .12f; K = 3.2f; break; } // asfalt
        case 2: { int n = 6; float ty = v * n; int iy = (int)fl(ty); float tx = u * n + (iy & 1) * .5f; int ix = wrap((int)fl(tx), n); float fx = tx - fl(tx), fy = ty - iy, e = fx < 1 - fx ? fx : 1 - fx, e2b = fy < 1 - fy ? fy : 1 - fy; if (e2b < e) e = e2b; float g = ss(.012f, .04f, e), t = rnd(ix, iy, 31), f = fbm(u, v, 12, 5, 33, .6f); h = g * .7f + f * .12f; a = mixf(.55f, .93f + (t - .5f) * .2f + f * .13f, g); r = mixf(.95f, .72f + t * .12f, g); K = 4; break; } // taş döşeme
        case 3: { float w = fbm(u, v, 5, 3, 41) * .06f, s1 = noise((u + w) * 128, v * 40, 128, 40, 43), s2 = noise(u * 56, (v + w) * 150, 56, 150, 45), s3 = noise((u + v) * 96, (v - u) * 96, 96, 96, 47), m = s1 > s2 ? s1 : s2; if (s3 > m) m = s3; float p = fbm(u, v, 4, 4, 49); h = m; a = .72f + ss(-.1f, .9f, m) * .6f + p * .22f; r = .5f + p * .5f; K = 2.4f; break; } // çim (a: sararma payı)
        case 4: { float w = fbm(u, v, 4, 4, 51), rip = noise(u * 6 + w * 1.5f, v * 34 + w * 5, 6, 34, 53), sp = rnd(x, y, 55); h = rip * .55f + sp * .1f; a = .97f + rip * .06f + (sp - .5f) * .16f + w * .08f; r = .95f; K = 5; break; } // kum
        case 5: { int n = 12; float ty = v * n; int iy = (int)fl(ty); float fy = ty - iy, tx = u * n + (iy & 1) * .5f; int ix = wrap((int)fl(tx), n); float fx = tx - fl(tx), cv = 1 - (fx - .5f) * (fx - .5f) * 4, t = rnd(ix, iy, 61); h = cv * .5f + (1 - fy) * .9f; a = (.62f + .4f * ss(0, .16f, fy)) * (.86f + t * .26f) * (.8f + .24f * cv); r = .75f; K = 5; break; } // kiremit
        case 6: { int ny = 16, nx = 6; float ty = v * ny; int iy = (int)fl(ty); float tx = u * nx + (iy & 1) * .5f; int ix = wrap((int)fl(tx), nx); float fx = tx - fl(tx), fy = ty - iy, ex = (fx < .5f ? fx : 1 - fx) * 2.7f, ey = fy < .5f ? fy : 1 - fy, e = ex < ey ? ex : ey, g = ss(.05f, .13f, e), t = rnd(ix, iy, 71), f = fbm(u, v, 20, 4, 73, .6f); h = g * .8f + f * .2f; a = mixf(1.22f, .82f + t * .32f + f * .16f, g); r = .9f; K = 4; break; } // tuğla
        case 7: { float q = fbm(u, v, 4, 2, 81) * .05f; h = fbm(u + q, v - q, 5, 6, 83, .52f) + .25f * (1 - absf(fbm(u, v, 9, 3, 87)) * 2); float w = fbm(u, v, 6, 3, 85) * .05f; cell(u + w, v - w, 9, 88, d1, d2, id); float c = 1 - ss(.0f, .32f, d2 - d1); a = c * c * 1.9f; cell(u - w, v + w, 26, 91, d1, d2, id); r = clampf((1 - ss(.02f, .4f, d2 - d1)) * .75f + fbm(u, v, 8, 5, 93) * .55f, 0, 1); K = 7; break; } // su: normal, kostik, köpük
        default: { float w = fbm(u, v, 3, 3, 101) * .09f, f = fbm(u + w, v + w * .7f, 3, 7, 103, .55f); h = f; a = clampf(.5f + f * .95f, 0, 1) * 1.99f; cell(u + w * .6f, v - w * .6f, 7, 107, d1, d2, id); r = clampf(.95f - d1 * .75f + f * .5f, 0, 1); K = 8; } // bulut yoğunluğu
        }
        H[i] = h; A[i] = a; X[i] = r;
    }
    pack(K);
}
