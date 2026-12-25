// PATRON OL ekonomi motoru (C++17 -> WebAssembly)
// Oyunun bütün para hesabı burada: işletmeler, müdürler, araştırma, çevrimdışı gelir, yatırımcı yıldızları.
// Standart kütüphane kullanmaz; clang ile doğrudan wasm32 hedefine derlenir.
#ifdef __wasm__
#define API extern "C" __attribute__((visibility("default")))
#else
#define API extern "C"
#endif

namespace {
constexpr int BIZ = 12, RES = 6;
struct Def { double cost, growth, rev, cycle; };
constexpr Def D[BIZ] = {
    {100, 1.09, 10, 1.5},  // Market
    {900, 1.105, 52, 3},  // Kafe
    {8000, 1.115, 280, 6},  // Emlak ofisi
    {65000, 1.12, 1700, 9},  // Oto galeri
    {500000, 1.125, 9000, 12},  // Restoran
    {4000000, 1.13, 52000, 16},  // Fabrika
    {32000000, 1.13, 310000, 20},  // Otel
    {260000000, 1.135, 1900000, 25},  // Banka
    {2200000000, 1.14, 13000000, 32},  // AVM
    {20000000000, 1.14, 95000000, 40},  // Holding kulesi
    {12000000, 1.13, 135000, 18},  // Liman (fabrika ile otel arası)
    {700000000, 1.137, 4600000, 28},  // Havaalanı (banka ile AVM arası)
};
struct RDef { double cost, growth; int max; };
constexpr RDef R[RES] = {
    {2e3, 5, 20},    // 0 Pazarlama: gelir +%20
    {15e3, 7, 10},   // 1 Hızlı üretim: süre -%5
    {30e3, 8, 10},   // 2 Pazarlık: maliyet -%3
    {500, 4, 10},    // 3 Mesai: çalışma kazancı +%50
    {20e3, 12, 5},   // 4 Gece vardiyası: çevrimdışı +%10, +2 saat
    {1e3, 6, 5},     // 5 Enerji: +20
};
// Kayıt düzeni: JS bu diziyi olduğu gibi localStorage'a yazar
enum { VER, MONEY, CITY, TOTAL, ENERGY, XP, STARS, BOOST_T, BOOST_M, WORKS, COLLECTS, CITIES, EV_M, EV_T, EV_B, REP, B0 = 16, R0 = 80, N = 96 };
double S[N];
enum { LV, MG, PR, PEND };
double& b(int i, int f) { return S[B0 + i * 4 + f]; }
double& r(int j) { return S[R0 + j]; }
bool okB(int i) { return i >= 0 && i < BIZ; }
double ipow(double x, int n) { double o = 1; while (n > 0) { if (n & 1) o *= x; x *= x; n >>= 1; } return o; }
double fl(double x) { return __builtin_floor(x); }
double mn(double a, double c) { return a < c ? a : c; }
double mx(double a, double c) { return a > c ? a : c; }
double disc() { return 1 - .03 * r(2); }
void earn(double x) { S[MONEY] += x; S[CITY] += x; S[TOTAL] += x; }
// Süreli olay: EV_B bit maskesindeki işletmelerin geliri EV_M ile çarpılır
double ev(int i) { return S[EV_T] > 0 && ((int)S[EV_B] >> i & 1) ? S[EV_M] : 1; }
int milestones(int lv) { return lv < 10 ? 0 : lv < 25 ? 1 : lv < 50 ? 2 : lv < 100 ? 3 : 4 + (lv - 100) / 50; }
}

API double* state() { return S; }
API int state_size() { return N; }
API void reset_all() { for (double& x : S) x = 0; S[VER] = 2; S[MONEY] = 150; S[ENERGY] = 100; S[BOOST_M] = 1; }

API double energy_max() { return 100 + 20 * r(5); }
API double global_mult() { return (1 + .2 * r(0)) * (1 + .05 * S[STARS]) * (1 + .03 * S[REP]) * (S[BOOST_T] > 0 ? S[BOOST_M] : 1); }
API double biz_cycle(int i) { return okB(i) ? D[i].cycle * (1 - .05 * r(1)) : 1; }
API double biz_rev(int i) {
    if (!okB(i)) return 0;
    int lv = (int)b(i, LV);
    return D[i].rev * lv * ipow(2, milestones(lv)) * global_mult() * ev(i);
}
API int next_milestone(int lv) { return lv < 10 ? 10 : lv < 25 ? 25 : lv < 50 ? 50 : lv < 100 ? 100 : (lv / 50 + 1) * 50; }
API double biz_cost(int i, int n) {
    if (!okB(i) || n < 1) return 0;
    double g = D[i].growth;
    return __builtin_ceil(D[i].cost * disc() * ipow(g, (int)b(i, LV)) * (ipow(g, n) - 1) / (g - 1));
}
API int biz_max(int i) {
    if (!okB(i)) return 0;
    int n = 0;
    while (n < 500 && biz_cost(i, n + 1) <= S[MONEY]) n++;
    return n;
}
API int buy(int i, int n) {
    if (!okB(i) || n < 1 || n > 500) return 0;
    double c = biz_cost(i, n);
    if (c > S[MONEY]) return 0;
    S[MONEY] -= c;
    b(i, LV) += n;
    S[XP] += n * (2 + i);
    return 1;
}
API double manager_cost(int i) { return okB(i) ? D[i].cost * 8 * disc() : 0; }
API int hire(int i) {
    if (!okB(i) || b(i, MG) || b(i, LV) < 1 || S[MONEY] < manager_cost(i)) return 0;
    S[MONEY] -= manager_cost(i);
    b(i, MG) = 1;
    S[XP] += 10 + 5 * i;
    if (b(i, PEND) > 0) { earn(b(i, PEND)); b(i, PEND) = 0; }
    return 1;
}
API double collect(int i) {
    if (!okB(i) || b(i, PEND) <= 0) return 0;
    double x = b(i, PEND);
    b(i, PEND) = 0;
    b(i, PR) = 0;
    earn(x);
    S[COLLECTS]++;
    S[XP] += 1;
    return x;
}
API double rps() {   // yalnızca müdürlü işletmelerin saniyelik geliri
    double t = 0;
    for (int i = 0; i < BIZ; i++) if (b(i, MG)) t += biz_rev(i) / biz_cycle(i);
    return t;
}
API double work_reward() { return fl(mx(25 * (1 + .05 * S[STARS]), rps() * 2) * (1 + .5 * r(3))); }
API double work() {
    if (S[ENERGY] < 5) return 0;
    S[ENERGY] -= 5;
    double x = work_reward();
    earn(x);
    S[WORKS]++;
    S[XP] += 1;
    return x;
}
API double r_cost(int j) { return j >= 0 && j < RES && r(j) < R[j].max ? R[j].cost * ipow(R[j].growth, (int)r(j)) : -1; }
API int r_max(int j) { return j >= 0 && j < RES ? R[j].max : 0; }
API int research(int j) {
    double c = r_cost(j);
    if (c < 0 || c > S[MONEY]) return 0;
    S[MONEY] -= c;
    r(j)++;
    S[XP] += 15;
    return 1;
}
API double offline_cap() { return 3600 * (4 + 2 * r(4)); }
API double offline_income(double sec) {
    if (!(sec > 0)) return 0;
    double m = S[BOOST_T] > 0 ? S[BOOST_M] : 1, t = S[EV_T]; S[EV_T] = 0; double q = rps(); S[EV_T] = t;
    return fl(q / m * mn(sec, offline_cap()) * (.5 + .1 * r(4)));
}
API void add_money(double x) { if (x > 0 && x < 1e300) earn(x); }
API void boost(double m, double sec) { S[BOOST_M] = m; S[BOOST_T] = mn(S[BOOST_T] + sec, 600); }
API void event(double m, double sec, int mask) { if (m > 0 && sec > 0) { S[EV_M] = m; S[EV_T] = mn(sec, 600); S[EV_B] = mask; } }
API int spend(double x) { if (!(x > 0) || x > S[MONEY]) return 0; S[MONEY] -= x; return 1; }
API void reputation() { S[REP] = mn(30, S[REP] + 1); }   // rakibi geçince kalıcı +%3
API double star_gain() { return S[CITY] < 1e11 ? 0 : fl(10 * __builtin_sqrt(S[CITY] / 1e11)); }
API int prestige() {
    double g = star_gain();
    if (g < 1) return 0;
    S[STARS] += g;
    S[CITIES]++;
    for (int i = B0; i < N; i++) S[i] = 0;
    S[MONEY] = 150; S[CITY] = 0; S[BOOST_T] = 0; S[EV_T] = 0; S[ENERGY] = energy_max();
    return 1;
}
API int level() { return 1 + (int)fl(__builtin_sqrt(S[XP] / 12)); }
API double level_progress() { double l = level() - 1, a = 12 * l * l, z = 12 * (l + 1) * (l + 1); return (S[XP] - a) / (z - a); }
API void tick(double dt) {
    if (!(dt > 0)) return;
    if (dt > 60) dt = 60;
    for (int i = 0; i < BIZ; i++) {
        if (b(i, LV) < 1) continue;
        double c = biz_cycle(i);
        if (b(i, MG)) {
            b(i, PR) += dt / c;
            double k = fl(b(i, PR));
            if (k > 0) { b(i, PR) -= k; earn(k * biz_rev(i)); }
        } else if (b(i, PEND) <= 0) {
            b(i, PR) += dt / c;
            if (b(i, PR) >= 1) { b(i, PR) = 1; b(i, PEND) = biz_rev(i); }
        }
    }
    S[ENERGY] = mn(energy_max(), S[ENERGY] + dt * .6);
    if (S[BOOST_T] > 0) S[BOOST_T] = mx(0, S[BOOST_T] - dt);
    if (S[EV_T] > 0) S[EV_T] = mx(0, S[EV_T] - dt);
}
