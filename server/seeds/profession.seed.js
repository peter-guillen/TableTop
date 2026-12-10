import Profession from "../domains/professions/profession.model.js";
import Item from "../domains/items/item.model.js";
import Power from "../domains/powers/power.model.js";
import { STATS, SKILLS, PROPERTIES } from "../shared/constants/constants.js";

// Grants hold Power names here; seedProfessions swaps them for real _ids,
// so run power.seed.js first. Techniques never appear in levelRewards —
// they come from weapon properties.

// HP and MP aren't in these two tracks: each class has its own growth per
// level (hpPerLevel, mpPerLevel), which seedProfessions adds to levels 2-10.

// Fighters: durable, gain traits, pick up a little defensive magic
const MARTIAL_REWARDS = [
  { level: 1, grants: [{ type: "auto", trait: "Brace" }] },
  { level: 2, grants: [] },
  { level: 3, grants: [{ type: "auto", trait: "Iron Will" }] },
  {
    level: 4,
    grants: [{ type: "professionChoice", options: ["Ward", "Knit Flesh"] }],
  },
  {
    level: 5,
    grants: [{ type: "auto", trait: "Swift Technique" }],
    slotIncreases: [{ group: "traits", value: 1 }],
  },
  {
    level: 6,
    grants: [{ type: "playerChoice" }],
    statIncreases: [{ stat: STATS.MIGHT, value: 1 }],
  },
  {
    level: 7,
    grants: [],
    slotIncreases: [{ group: "spells", value: 1 }],
  },
  {
    level: 8,
    grants: [{ type: "playerChoice" }],
    slotIncreases: [{ group: "spells", value: 1 }],
  },
  {
    level: 9,
    grants: [],
    statIncreases: [
      { stat: STATS.RESILIENCE, value: 1 },
    ],
  },
  {
    level: 10,
    grants: [
      { type: "professionChoice", options: ["Lightning Line", "Collapse"] },
      { type: "playerChoice" },
    ],
    statIncreases: [{ stat: STATS.MOM_MAX, value: 1 }],
  },
];

// Casters: spell-heavy, gain spell slots
const CASTER_REWARDS = [
  { level: 1, grants: [{ type: "auto", trait: "Ember Bolt" }] },
  { level: 2, grants: [] },
  {
    level: 3,
    grants: [{ type: "professionChoice", options: ["Scorching Lance", "Chill Grip"] }],
  },
  {
    level: 4,
    grants: [],
    slotIncreases: [{ group: "spells", value: 1 }],
  },
  { level: 5, grants: [{ type: "auto", trait: "Lightning Line" }] },
  {
    level: 6,
    grants: [{ type: "playerChoice" }],
    statIncreases: [{ stat: STATS.DOMINANCE, value: 1 }],
  },
  {
    level: 7,
    grants: [],
  },
  {
    level: 8,
    grants: [{ type: "professionChoice", options: ["Ward", "Knit Flesh"] }],
    slotIncreases: [{ group: "spells", value: 1 }],
  },
  {
    level: 9,
    grants: [{ type: "playerChoice" }],
    statIncreases: [{ stat: STATS.RESOLVE, value: 1 }],
  },
  {
    level: 10,
    grants: [{ type: "auto", trait: "Collapse" }],
    slotIncreases: [{ group: "spells", value: 1 }],
  },
];

// Base stats and growth come from docs/design/PROFESSION_CATALOG.md sections
// 1 and 2: 7 combat stat points, and 40 points of HP and MP
export const professionSeeds = [
  {
    name: "Warrior",
    description: "A master of arms who hits hard and takes hits in return.",
    statModifiers: [
      { stat: STATS.MIGHT, value: 3 },
      { stat: STATS.ACCURACY, value: 1 },
      { stat: STATS.RESILIENCE, value: 2 },
      { stat: STATS.RESOLVE, value: 1 },
      { stat: STATS.HP_MAX, value: 28 },
      { stat: STATS.MP_MAX, value: 12 },
      { stat: STATS.INITIATIVE, value: 1 },
    ],
    hpPerLevel: 7,
    mpPerLevel: 3,
    armorProficiencies: ["light_armor", "medium_armor", "heavy_armor"],
    weaponProficiencies: [PROPERTIES.HEAVY, PROPERTIES.BLADED, PROPERTIES.BLUNT],
    skillProficiencies: [SKILLS.ATHLETICS, SKILLS.INTIMIDATION, SKILLS.WARFARE],
    startingItems: [
      { item: "Longsword", quantity: 1 },
      { item: "Warhammer", quantity: 1 },
      { item: "Steel Mail", quantity: 1 },
    ],
    levelRewards: MARTIAL_REWARDS,
  },
  {
    name: "Knight",
    description: "The wall between allies and harm, built to outlast anything.",
    statModifiers: [
      { stat: STATS.MIGHT, value: 1 },
      { stat: STATS.DOMINANCE, value: 1 },
      { stat: STATS.RESILIENCE, value: 3 },
      { stat: STATS.RESOLVE, value: 2 },
      { stat: STATS.HP_MAX, value: 30 },
      { stat: STATS.MP_MAX, value: 10 },
    ],
    hpPerLevel: 8,
    mpPerLevel: 2,
    armorProficiencies: ["light_armor", "medium_armor", "heavy_armor"],
    weaponProficiencies: [PROPERTIES.HEAVY, PROPERTIES.BLADED, PROPERTIES.BLUNT],
    skillProficiencies: [SKILLS.ENDURANCE, SKILLS.TACTICS, SKILLS.INSIGHT],
    startingItems: [
      { item: "Longsword", quantity: 1 },
      { item: "Kite Shield", quantity: 1 },
      { item: "Steel Mail", quantity: 1 },
    ],
    levelRewards: MARTIAL_REWARDS,
  },
  {
    name: "Wizard",
    description: "A scholar of magic whose spells land with studied precision.",
    statModifiers: [
      { stat: STATS.MIGHT, value: 1 },
      { stat: STATS.ACCURACY, value: 3 },
      { stat: STATS.DOMINANCE, value: 2 },
      { stat: STATS.RESOLVE, value: 1 },
      { stat: STATS.HP_MAX, value: 24 },
      { stat: STATS.MP_MAX, value: 16 },
    ],
    hpPerLevel: 4,
    mpPerLevel: 6,
    armorProficiencies: ["light_armor", "medium_armor", "heavy_armor"],
    weaponProficiencies: [PROPERTIES.HEAVY, PROPERTIES.BLADED, PROPERTIES.BLUNT],
    skillProficiencies: [SKILLS.ARCANA, SKILLS.HISTORY, SKILLS.INVESTIGATION],
    startingItems: [
      { item: "Quarterstaff", quantity: 1 },
      { item: "Leather Jerkin", quantity: 1 },
    ],
    levelRewards: CASTER_REWARDS,
  },
  {
    name: "Witch",
    description: "A worker of hexes and curses who bends others to their will.",
    statModifiers: [
      { stat: STATS.MIGHT, value: 1 },
      { stat: STATS.DOMINANCE, value: 3 },
      { stat: STATS.EVASION, value: 1 },
      { stat: STATS.RESOLVE, value: 2 },
      { stat: STATS.HP_MAX, value: 24 },
      { stat: STATS.MP_MAX, value: 16 },
    ],
    hpPerLevel: 5,
    mpPerLevel: 5,
    armorProficiencies: ["light_armor", "medium_armor", "heavy_armor"],
    weaponProficiencies: [PROPERTIES.HEAVY, PROPERTIES.BLADED, PROPERTIES.BLUNT],
    skillProficiencies: [SKILLS.NATURE, SKILLS.MEDICINE, SKILLS.DECEPTION],
    startingItems: [
      { item: "Dagger", quantity: 1 },
      { item: "Leather Jerkin", quantity: 1 },
    ],
    levelRewards: CASTER_REWARDS,
  },
  {
    name: "Paladin",
    description: "A burden-bearer of unshakable conviction.",
    statModifiers: [
      { stat: STATS.MIGHT, value: 2 },
      { stat: STATS.DOMINANCE, value: 1 },
      { stat: STATS.RESILIENCE, value: 1 },
      { stat: STATS.RESOLVE, value: 3 },
      { stat: STATS.HP_MAX, value: 26 },
      { stat: STATS.MP_MAX, value: 14 },
    ],
    hpPerLevel: 7,
    mpPerLevel: 3,
    armorProficiencies: ["light_armor", "medium_armor", "heavy_armor"],
    weaponProficiencies: [PROPERTIES.HEAVY, PROPERTIES.BLADED, PROPERTIES.BLUNT],
    skillProficiencies: [SKILLS.RELIGION, SKILLS.ENDURANCE, SKILLS.PERSUASION],
    startingItems: [
      { item: "Warhammer", quantity: 1 },
      { item: "Kite Shield", quantity: 1 },
      { item: "Steel Mail", quantity: 1 },
    ],
    levelRewards: MARTIAL_REWARDS,
  },
  {
    name: "Rogue",
    description: "Precise and slippery, a striker who hamstrings before the kill.",
    statModifiers: [
      { stat: STATS.MIGHT, value: 1 },
      { stat: STATS.ACCURACY, value: 3 },
      { stat: STATS.DOMINANCE, value: 1 },
      { stat: STATS.EVASION, value: 2 },
      { stat: STATS.HP_MAX, value: 24 },
      { stat: STATS.MP_MAX, value: 16 },
      { stat: STATS.INITIATIVE, value: 2 },
    ],
    hpPerLevel: 6,
    mpPerLevel: 4,
    armorProficiencies: ["light_armor", "medium_armor", "heavy_armor"],
    weaponProficiencies: [PROPERTIES.HEAVY, PROPERTIES.BLADED, PROPERTIES.BLUNT],
    skillProficiencies: [SKILLS.STEALTH, SKILLS.LARCENY, SKILLS.ACROBATICS],
    startingItems: [
      { item: "Rapier", quantity: 1 },
      { item: "Dagger", quantity: 1 },
      { item: "Leather Jerkin", quantity: 1 },
    ],
    levelRewards: MARTIAL_REWARDS,
  },
];

export const seedProfessions = async () => {
  const powers = await Power.find({}, "name");
  const missing = professionSeeds
    .flatMap((profession) => profession.levelRewards)
    .flatMap((reward) => reward.grants)
    .flatMap((grant) => [grant.trait, ...(grant.options ?? [])])
    .filter((name) => name && !powers.some((p) => p.name === name));
  if (missing.length > 0) {
    throw new Error(
      `Powers not found: ${[...new Set(missing)].join(", ")} — seed the powers first (npm run seed)`,
    );
  }
  const items = await Item.find({}, "name");
  const seeds = professionSeeds.map(({ hpPerLevel, mpPerLevel, ...profession }) => ({
    ...profession,
    // startingItems hold Item names above, in the order they're equipped
    startingItems: profession.startingItems.map((entry) => {
      const item = items.find((i) => i.name === entry.item);
      if (!item) {
        throw new Error(
          `Item "${entry.item}" not found — seed the items first (npm run seed)`,
        );
      }
      return { ...entry, item: item._id };
    }),
    levelRewards: profession.levelRewards.map((reward) => ({
      ...reward,
      // Level 1 is the class's base HP and MP, so growth starts at level 2
      statIncreases: [
        ...(reward.level > 1
          ? [
              { stat: STATS.HP_MAX, value: hpPerLevel },
              { stat: STATS.MP_MAX, value: mpPerLevel },
            ]
          : []),
        ...(reward.statIncreases ?? []),
      ],
      grants: reward.grants.map((grant) => ({
        type: grant.type,
        trait: powers.find((p) => p.name === grant.trait)?._id,
        options: (grant.options ?? []).map(
          (name) => powers.find((p) => p.name === name)._id,
        ),
      })),
    })),
  }));
  await Profession.syncIndexes(); // drops stale indexes (e.g. old title_1), creates current ones
  await Profession.deleteMany({});
  const created = await Profession.insertMany(seeds);
  console.log(`Seeded ${created.length} professions.`);
  return created;
};
