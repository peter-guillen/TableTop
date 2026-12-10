import Condition from "../domains/conditions/condition.model.js";

// The rules are in docs/design/GAME_RULES.md section 12. Players read this text
// on the character sheet.
export const conditionSeeds = [
  {
    name: "blinded",
    description:
      "Your attack rolls take -5, and attacks against you get +2. You can't target anything beyond 5 ft that you can't otherwise sense.",
  },
  {
    name: "charmed",
    description:
      "You can't use harmful powers on the charmer, who gets +2 Dominance against you. Ends at once if the charmer or their allies harm you.",
  },
  {
    name: "deafened",
    description:
      "-2 Evasion and -2 Initiative. You fail anything that depends on hearing.",
  },
  {
    name: "frightened",
    description:
      "While the source is in sight, you take -2 Accuracy and -2 Dominance, and you can't willingly move closer to it.",
  },
  {
    name: "grappled",
    description:
      "Your movement is 0. You can spend a Minor Action to repeat the save early. Ends if the grappler is moved away or becomes incapacitated.",
  },
  {
    name: "incapacitated",
    description:
      "You can't take Major Actions, Minor Actions or Reactions. Concentration ends.",
  },
  {
    name: "invisible",
    description:
      "Attacks against you take -5, and your attack rolls get +2. Single-target powers can't target you unless your location is known, and using any power reveals it. Ends after you attack or use a harmful power.",
  },
  {
    name: "paralyzed",
    description:
      "You're incapacitated, your movement is 0, and your Evasion counts as 0.",
  },
  {
    name: "petrified",
    description:
      "Turned to stone. You're incapacitated, your movement is 0, you resist all damage, and you're immune to new conditions. Once permanent, it ends only through a spell.",
  },
  {
    name: "poisoned",
    description:
      "-2 Accuracy and -2 on checks. This is separate from poison damage.",
  },
  {
    name: "prone",
    description:
      "Your attack rolls take -2. Melee attacks against you get +2, and ranged attacks against you take -2. Standing up costs half your speed.",
  },
  {
    name: "restrained",
    description: "Your movement is 0, and you take -2 Accuracy and -2 Evasion.",
  },
  {
    name: "stunned",
    description:
      "You lose your Major Action, can't take Reactions, and take -2 Evasion. You can still take a Minor Action, and you keep concentration.",
  },
  {
    name: "unconscious",
    description:
      "You're incapacitated and prone, drop what you're holding, and are unaware of your surroundings. Above 0 HP, a melee hit against you is a critical threat, but any damage wakes you. At 0 HP, any hit kills you.",
  },
];

export const seedConditions = async () => {
  await Condition.deleteMany({});
  const created = await Condition.insertMany(conditionSeeds);
  console.log(`Seeded ${created.length} conditions.`);
  return created;
};
