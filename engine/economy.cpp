#include <cstdint>
#include <algorithm>
extern "C" {
int work_reward(int level) { return 100 + 20 * std::max(0, level-1); }
int work_energy(int energy) { return energy >= 10 ? energy-10 : -1; }
int passive_income(int businesses, int minutes) { return std::clamp(businesses,0,100)*std::clamp(minutes,0,480)*10; }
int level_from_xp(int xp) { return 1+std::max(0,xp)/100; }
}
