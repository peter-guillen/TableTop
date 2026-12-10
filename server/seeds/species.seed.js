import Species from "../domains/species/species.model.js";
import Power from "../domains/powers/power.model.js";
import { STATS } from "../shared/constants/constants.js";

// Every species gives +1 to two combat stats, or 10 points of HP and MP
// (docs/design/GAME_RULES.md section 2).
// Traits hold Power names here; seedSpecies swaps them for real _ids.
export const speciesSeeds = [
  {
    name: "Human",
    description:
      "Adaptable and ambitious, humans favor versatility over specialization.",
    statModifiers: [
      { stat: STATS.HP_MAX, value: 5, description: "Human grit" },
      { stat: STATS.MP_MAX, value: 5, description: "Human ambition" },
    ],
    resistances: [],
    traits: ["Versatile"],
  },
  {
    name: "Elf",
    description:
      "Long-lived and precise, elves favor finesse over brute force.",
    statModifiers: [
      { stat: STATS.ACCURACY, value: 1, description: "Elven precision" },
      { stat: STATS.EVASION, value: 1, description: "Elven grace" },
    ],
    resistances: [],
    traits: ["Keen Senses"],
  },
  {
    name: "Dwarf",
    description: "Sturdy and resolute, dwarves are built to endure.",
    statModifiers: [
      { stat: STATS.RESILIENCE, value: 1, description: "Dwarven toughness" },
      { stat: STATS.RESOLVE, value: 1, description: "Dwarven stubbornness" },
    ],
    resistances: [{ damageType: "poison", rule: "resistance" }],
    traits: ["Stonecunning"],
  },
  {
    name: "Orc",
    description: "Powerfully built, orcs hit hard and hit first.",
    statModifiers: [
      { stat: STATS.MIGHT, value: 1, description: "Orcish strength" },
      { stat: STATS.RESILIENCE, value: 1, description: "Orcish hide" },
    ],
    resistances: [],
    traits: ["Ancestral Fury"],
  },
  {
    name: "Dragonkin",
    description:
      "Descended from draconic bloodlines, dragonkin carry an innate elemental affinity.",
    statModifiers: [
      { stat: STATS.DOMINANCE, value: 1, description: "Draconic presence" },
      { stat: STATS.MIGHT, value: 1, description: "Draconic strength" },
    ],
    resistances: [{ damageType: "fire", rule: "resistance" }],
    traits: ["Dragon Breath"],
  },
];

export const seedSpecies = async () => {
  const powers = await Power.find({}, "name");
  const seeds = speciesSeeds.map((species) => ({
    ...species,
    traits: species.traits.map((name) => {
      const power = powers.find((p) => p.name === name);
      if (!power) {
        throw new Error(
          `Power "${name}" not found — seed the powers first (npm run seed)`,
        );
      }
      return power._id;
    }),
  }));
  await Species.deleteMany({});
  const created = await Species.insertMany(seeds);
  console.log(`Seeded ${created.length} species.`);
  return created;
};
