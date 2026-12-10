import { describe, expect, it } from "vitest";
import { STATS, STAT_CATEGORIES } from "../shared/constants/constants.js";
import { backgroundSeeds } from "./background.seed.js";
import { itemSeeds } from "./item.seed.js";
import { powerSeeds } from "./power.seed.js";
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

describe("origins and starting gear", () => {
  it.each([...speciesSeeds, ...backgroundSeeds])(
    "$name has one trait, open to a level 1 character",
    ({ traits }) => {
      expect(traits).toHaveLength(1);
      const trait = powerSeeds.find((power) => power.name === traits[0]);
      expect(trait?.kind).toBe("trait");
      expect(trait.requirements?.minLevel ?? 1).toBe(1);
      expect(trait.requirements?.requiredTraits ?? []).toEqual([]);
    },
  );

  it.each([...professionSeeds, ...backgroundSeeds])(
    "$name starts with common items only",
    ({ startingItems }) => {
      expect(startingItems.length).toBeGreaterThan(0);
      for (const { item } of startingItems) {
        expect(itemSeeds.find((i) => i.name === item)?.rarity, item).toBe(
          "common",
        );
      }
    },
  );

  it.each(professionSeeds)(
    "$name trains 3 skills and starts with one armor and a main-hand weapon",
    ({ skillProficiencies, startingItems }) => {
      expect(new Set(skillProficiencies).size).toBe(3);
      const gear = startingItems.map(({ item }) =>
        itemSeeds.find((i) => i.name === item),
      );
      expect(gear.filter((i) => i.category === "armor")).toHaveLength(1);
      expect(
        gear.some(
          (i) => i.category === "weapon" && i.handedness !== "off_hand_only",
        ),
      ).toBe(true);
    },
  );
});
