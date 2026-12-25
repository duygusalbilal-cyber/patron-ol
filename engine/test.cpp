// Yerel sınama: g++ -std=c++17 engine/test.cpp -o /tmp/t && /tmp/t
#include "economy.cpp"
#include <cassert>
#include <cmath>
#include <cstdio>
int main(int argc, char**) {
    reset_all();
    assert(S[MONEY] == 150 && buy(0, 1) && S[MONEY] == 50 && !buy(0, 1) && !buy(-1, 1) && !buy(12, 1) && !buy(0, -5));
    tick(1.6); assert(b(0, PEND) == 10); tick(50); assert(b(0, PEND) == 10);
    assert(collect(0) == 10 && collect(0) == 0);
    S[MONEY] = 1e4; int m = biz_max(0); assert(buy(0, m) && !buy(0, 1));
    S[MONEY] = 1e4; assert(hire(0) && !hire(0) && !hire(1) && rps() > 0);
    assert(offline_income(-1) == 0 && offline_income(NAN) == 0 && offline_income(1e9) == offline_income(offline_cap()));
    double q = rps(); boost(2, 60); assert(std::fabs(rps() - 2 * q) < 1e-6); tick(60); tick(1); assert(std::fabs(rps() - q) < 1e-6);
    event(4, 30, 1); assert(std::fabs(rps() - 4 * q) < 1e-6 && offline_income(100) == std::floor(q * 100 * .5)); event(4, 30, 2); assert(std::fabs(rps() - q) < 1e-6); tick(60); assert(S[EV_T] == 0);
    assert(!spend(-1) && !spend(1e300)); reputation(); assert(rps() > q * 1.029 && rps() < q * 1.031); S[REP] = 0;
    assert(!prestige()); S[CITY] = 4e11; assert(star_gain() == 20 && prestige() && S[STARS] == 20 && b(0, LV) == 0 && S[MONEY] == 150);
    // Denge: basit bir oyuncunun ilerleme süresi
    reset_all(); double t = 0, own[BIZ] = {}; double star = 0;
    while (t < 12 * 3600 && !star) {
        for (int i = 0; i < BIZ; i++) collect(i);
        if (((int)(t * 2)) % 2 == 0) work();
        for (int i = BIZ - 1; i >= 0; i--) {
            if (b(i, LV) == 0 && biz_cost(i, 1) <= S[MONEY]) { buy(i, 1); own[i] = t; }
            if (b(i, LV) && !b(i, MG)) hire(i);
        }
        int best = -1; double bp = 1e300;
        for (int i = 0; i < BIZ; i++) if (b(i, LV)) { double p = biz_cost(i, 1) / (biz_rev(i) / b(i, LV) / biz_cycle(i)); if (p < bp) bp = p, best = i; }
        if (best >= 0 && bp < 900 && biz_cost(best, 1) <= S[MONEY]) buy(best, 1);
        for (int j = 0; j < RES; j++) if (r_cost(j) > 0 && r_cost(j) < S[MONEY] * .3) research(j);
        if (star_gain() >= 10) star = t;
        tick(.5); t += .5;
    }
    for (int i = 0; i < BIZ; i++) printf("isletme %d: %.1f dk (seviye %d)\n", i, own[i] / 60, (int)b(i, LV));
    printf("ilk yatirimci: %.1f dk\nTAMAM\n", star / 60);
}
