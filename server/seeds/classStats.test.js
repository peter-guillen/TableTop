import { describe, expect, it } from "vitest";
import { STATS, STAT_CATEGORIES } from "../shared/constants/constants.js";
import { professionSeeds } from "./profession.seed.js";
import { speciesSeeds } from "./species.seed.js";

// The budgets in docs/design/GAME_RULES.md section 2
const COMBAT_STATS = [
  ...STAT_CATEGORIES.OFFENSIVE.stats,
  ...STAT_CATEGORIES.DEFENSIVE.stats,
];

describe("starting stat budgets", () => {
  it.each(professionSeeds)(
    "$name has 7 combat points, 40 HP and MP, and 10 per level",
    ({ statModifiers, hpPerLevel, mpPerLevel }) => {
      const values = Object.fromEntries(
        statModifiers.map(({ stat, value }) => [stat, value]),
      );
      expect(
        COMBAT_STATS.map((stat) => values[stat] ?? 0).sort((a, b) => b - a),
      ).toEqual([3, 2, 1, 1, 0, 0]);
      expect(values[STATS.HP_MAX] + values[STATS.MP_MAX]).toBe(40);
      expect(values[STATS.HP_MAX]).toBeGreaterThanOrEqual(24);
      expect(hpPerLevel + mpPerLevel).toBe(10);
    },
  );

  it.each(speciesSeeds)(
    "$name gives +1 to two combat stats, or 10 HP and MP",
    ({ statModifiers }) => {
      const combat = statModifiers.filter((m) => COMBAT_STATS.includes(m.stat));
      if (combat.length > 0) {
        expect(statModifiers.map((m) => m.value)).toEqual([1, 1]);
        expect(new Set(combat.map((m) => m.stat)).size).toBe(2);
      } else {
        expect(statModifiers.reduce((sum, m) => sum + m.value, 0)).toBe(10);
      }
    },
  );
});
