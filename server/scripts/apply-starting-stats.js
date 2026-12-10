// One-time migration: puts the new starting stats on an existing database.
// Run it right AFTER deploying the change that adds stats up in the client.
//
//   node scripts/apply-starting-stats.js           dry run: reports, changes nothing
//   node scripts/apply-starting-stats.js --apply   writes the changes
//
// Reads MONGODB_URI from server/.env (or the environment).
// - Classes and species are matched by name and updated in place. Seeding them
//   again would give them new _ids and break every saved character.
//   Their traits, grants, slots and proficiencies aren't touched. A class keeps
//   its description unless it's the old placeholder all six shared.
// - Characters lose their saved stats and maximums, which are calculated now,
//   and start again at full HP and MP with no Momentum.
// Running it again after it worked changes nothing.
import dotenv from "dotenv";
import mongoose from "mongoose";
import { STATS } from "../shared/constants/constants.js";
import { professionSeeds } from "../seeds/profession.seed.js";
import { speciesSeeds } from "../seeds/species.seed.js";

dotenv.config();

const OLD_DESCRIPTION =
  "A frontline fighter trained in relentless, direct combat.";

const apply = process.argv.includes("--apply");
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set");
  process.exit(1);
}

await mongoose.connect(uri);
const db = mongoose.connection;
console.log(
  `${apply ? "APPLYING to" : "Dry run on"} database "${db.name}" at ${db.host}`,
);

// "might 3, hpMax 28", in a fixed order, to print and to compare
const list = (modifiers) =>
  (modifiers ?? [])
    .map(({ stat, value }) => `${stat} ${value}`)
    .sort()
    .join(", ") || "nothing";

for (const seed of speciesSeeds) {
  const species = await db.collection("species").findOne({ name: seed.name });
  if (!species) {
    console.log(`species ${seed.name}: not in this database, skipped`);
    continue;
  }
  if (list(species.statModifiers) === list(seed.statModifiers)) continue;
  console.log(
    `species ${seed.name}: ${list(species.statModifiers)} -> ${list(seed.statModifiers)}`,
  );
  if (apply) {
    await db
      .collection("species")
      .updateOne(
        { _id: species._id },
        { $set: { statModifiers: seed.statModifiers } },
      );
  }
}

for (const seed of professionSeeds) {
  const profession = await db
    .collection("professions")
    .findOne({ name: seed.name });
  if (!profession) {
    console.log(`class ${seed.name}: not in this database, skipped`);
    continue;
  }
  // Same growth rule as seedProfessions: none at level 1
  const levelRewards = (profession.levelRewards ?? []).map((reward) => ({
    ...reward,
    statIncreases: [
      ...(reward.level > 1
        ? [
            { stat: STATS.HP_MAX, value: seed.hpPerLevel },
            { stat: STATS.MP_MAX, value: seed.mpPerLevel },
          ]
        : []),
      ...(seed.levelRewards.find((r) => r.level === reward.level)
        ?.statIncreases ?? []),
    ],
  }));
  const changedLevels = levelRewards.filter(
    (reward, i) =>
      list(reward.statIncreases) !==
      list(profession.levelRewards[i].statIncreases),
  );
  const description =
    profession.description === OLD_DESCRIPTION
      ? seed.description
      : profession.description;
  if (
    list(profession.statModifiers) === list(seed.statModifiers) &&
    changedLevels.length === 0 &&
    description === profession.description
  )
    continue;

  console.log(
    `class ${seed.name}: ${list(profession.statModifiers)} -> ${list(seed.statModifiers)}`,
  );
  for (const reward of changedLevels) {
    const before = profession.levelRewards.find((r) => r.level === reward.level);
    console.log(
      `  level ${reward.level}: ${list(before.statIncreases)} -> ${list(reward.statIncreases)}`,
    );
  }
  if (apply) {
    await db
      .collection("professions")
      .updateOne(
        { _id: profession._id },
        {
          $set: { statModifiers: seed.statModifiers, levelRewards, description },
        },
      );
  }
}

// Only characters saved before this change have passive stats or maximums
const oldCharacters = {
  $or: [
    { "stats.passive": { $exists: true } },
    { "stats.resources.hpMax": { $exists: true } },
  ],
};
const count = await db.collection("characters").countDocuments(oldCharacters);
console.log(
  `characters: ${count} ${apply ? "updated" : "to update"} (full HP and MP, 0 Momentum)`,
);
if (apply) {
  await db
    .collection("characters")
    .updateMany(oldCharacters, { $set: { stats: { resources: { mom: 0 } } } });
} else {
  console.log("Nothing was written. Run again with --apply to write.");
}

await mongoose.disconnect();
