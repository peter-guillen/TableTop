import Condition from "../domains/conditions/condition.model.js";

const conditionSeeds = [
  {
    name: "blinded",
    description:
      "Cannot see and automatically fails any check requiring sight; attacks against the target have advantage, and its attacks have disadvantage.",
  },
  {
    name: "charmed",
    description:
      "Cannot attack the charmer or target them with harmful abilities; the charmer has advantage on social checks against the target.",
  },
  {
    name: "deafened",
    description:
      "Cannot hear and automatically fails any check requiring hearing.",
  },
  {
    name: "frightened",
    description:
      "Disadvantage on actions while the source of fear is in sight.",
  },
  {
    name: "grappled",
    description:
      "Speed becomes 0 and cannot benefit from bonuses to speed; ends if the grappler is incapacitated.",
  },
  {
    name: "incapacitated",
    description: "Cannot take actions or reactions.",
  },
  {
    name: "invisible",
    description: "Cannot be targeted by attacks that require sight.",
  },
  {
    name: "paralyzed",
    description:
      "Incapacitated and cannot move or speak; attacks against the target have advantage, and hits within close range are automatic critical hits.",
  },
  {
    name: "petrified",
    description:
      "Transformed into a solid substance; incapacitated, cannot move or speak, and is unaware of surroundings.",
  },
  {
    name: "poisoned",
    description: "Takes poison damage at the start of each affected turn.",
  },
  {
    name: "prone",
    description:
      "Attacks against a prone target have advantage; the target must spend an action to stand.",
  },
  {
    name: "restrained",
    description:
      "Movement reduced to 0; attacks against the target have advantage.",
  },
  {
    name: "stunned",
    description: "Cannot take actions or reactions while stunned.",
  },
  {
    name: "unconscious",
    description:
      "Incapacitated, cannot move or speak, and is unaware of surroundings; attacks against the target have advantage.",
  },
];

export const seedConditions = async () => {
  await Condition.deleteMany({});
  const created = await Condition.insertMany(conditionSeeds);
  console.log(`Seeded ${created.length} conditions.`);
  return created;
};
