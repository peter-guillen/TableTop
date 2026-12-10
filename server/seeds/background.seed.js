import Backgrounds from "../domains/backgrounds/background.model.js";
import Item from "../domains/items/item.model.js";
import Power from "../domains/powers/power.model.js";
import { SKILLS, STATS } from "../shared/constants/constants.js";

// Traits hold Power names and startingItems hold Item names here;
// seedBackgrounds swaps them for real _ids.
export const backgroundSeeds = [
  {
    name: "Soldier",
    description: "Trained in formal combat and military discipline.",
    statModifiers: [
      { stat: STATS.MIGHT, value: 1, description: "Combat conditioning" },
    ],
    skillProficiencies: [SKILLS.ATHLETICS, SKILLS.INTIMIDATION],
    startingItems: [{ item: "Service Medal", quantity: 1 }],
    traits: ["Veteran"],
  },
  {
    name: "Scholar",
    description: "Steeped in books, theory, and academic rigor.",
    statModifiers: [
      { stat: STATS.RESOLVE, value: 1, description: "Disciplined mind" },
    ],
    skillProficiencies: [SKILLS.ARCANA, SKILLS.INVESTIGATION],
    startingItems: [{ item: "Annotated Journal", quantity: 1 }],
    traits: ["Scholar"],
  },
  {
    name: "Criminal",
    description: "Learned to survive on the wrong side of the law.",
    statModifiers: [
      { stat: STATS.EVASION, value: 1, description: "Street reflexes" },
    ],
    skillProficiencies: [SKILLS.STEALTH, SKILLS.DECEPTION],
    startingItems: [{ item: "Lockpicks", quantity: 1 }],
    traits: ["Street Rat"],
  },
  {
    name: "Noble",
    description: "Raised in privilege, wealth, and political maneuvering.",
    statModifiers: [
      { stat: STATS.DOMINANCE, value: 1, description: "Bred authority" },
    ],
    skillProficiencies: [SKILLS.PERSUASION, SKILLS.HISTORY],
    startingItems: [{ item: "Family Seal", quantity: 1 }],
    traits: ["Noble Bearing"],
  },
  {
    name: "Hermit",
    description: "Spent years in isolation, apart from society.",
    statModifiers: [
      { stat: STATS.RESILIENCE, value: 1, description: "Hardened by solitude" },
    ],
    skillProficiencies: [SKILLS.SURVIVAL, SKILLS.MEDICINE],
    startingItems: [{ item: "Herb Pouch", quantity: 1 }],
    traits: ["Wanderer"],
  },
  {
    name: "Artisan",
    description: "Trained in a trade, craft, or guild discipline.",
    statModifiers: [
      {
        stat: STATS.ACCURACY,
        value: 1,
        description: "Steady, practiced hands",
      },
    ],
    skillProficiencies: [SKILLS.CRAFTING, SKILLS.INSIGHT],
    startingItems: [{ item: "Artisan's Tools", quantity: 1 }],
    traits: ["Handy"],
  },
];

export const seedBackgrounds = async () => {
  const powers = await Power.find({}, "name");
  const items = await Item.find({}, "name");
  const seeds = backgroundSeeds.map((background) => ({
    ...background,
    traits: background.traits.map((name) => {
      const power = powers.find((p) => p.name === name);
      if (!power) {
        throw new Error(
          `Power "${name}" not found — seed the powers first (npm run seed)`,
        );
      }
      return power._id;
    }),
    startingItems: background.startingItems.map((entry) => {
      const item = items.find((i) => i.name === entry.item);
      if (!item) {
        throw new Error(
          `Item "${entry.item}" not found — seed the items first (npm run seed)`,
        );
      }
      return { ...entry, item: item._id };
    }),
  }));
  await Backgrounds.deleteMany({});
  const created = await Backgrounds.insertMany(seeds);
  console.log(`Seeded ${created.length} backgrounds.`);
  return created;
};
