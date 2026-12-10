// One-time migration: puts origin traits, class skills and starting gear on an
// existing database. Run it AFTER deploying the change that adds skill ranks.
//
//   node scripts/apply-origins.js           dry run: reports, changes nothing
//   node scripts/apply-origins.js --apply   writes the changes
//
// Reads MONGODB_URI from server/.env (or the environment).
// - Adds the new traits and items that aren't there yet, matched by name.
// - Classes, species and backgrounds are matched by name and updated in place.
//   Seeding them again would give them new _ids and break saved characters.
//   Only their traits, skills and starting items change.
// - Characters' old skills list becomes skill ranks: as many as their level
//   allows, skipping skills their class or background already gives. The rest
//   are dropped and printed. Saved characters don't get starting gear.
// Running it again after it worked changes nothing.
import dotenv from "dotenv";
import mongoose from "mongoose";
import { CLASSLESS_SKILL_RANKS } from "../shared/constants/constants.js";
import Power from "../domains/powers/power.model.js";
import Item from "../domains/items/item.model.js";
import { powerSeeds } from "../seeds/power.seed.js";
import { itemSeeds } from "../seeds/item.seed.js";
import { speciesSeeds } from "../seeds/species.seed.js";
import { backgroundSeeds } from "../seeds/background.seed.js";
import { professionSeeds } from "../seeds/profession.seed.js";

dotenv.config();

const NEW_POWERS = ["Versatile", "Dragon Breath", "Noble Bearing", "Handy"];
const NEW_ITEMS = [
  "Longsword",
  "Warhammer",
  "Dagger",
  "Quarterstaff",
  "Shortbow",
  "Kite Shield",
  "Steel Mail",
  "Leather Jerkin",
  "Service Medal",
  "Annotated Journal",
  "Lockpicks",
  "Family Seal",
  "Herb Pouch",
  "Artisan's Tools",
];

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

// Name -> _id. New records get their _id here, so a dry run can name them too
const powerIds = new Map(
  (await Power.find({}, "name").lean()).map((p) => [p.name, p._id]),
);
const itemIds = new Map(
  (await Item.find({}, "name").lean()).map((i) => [i.name, i._id]),
);

// Everything the classes, species and backgrounds will point at has to exist,
// so check before the first write
const missing = [
  ...[...speciesSeeds, ...backgroundSeeds]
    .flatMap((seed) => seed.traits)
    .filter((name) => !powerIds.has(name) && !NEW_POWERS.includes(name)),
  ...[...backgroundSeeds, ...professionSeeds]
    .flatMap((seed) => seed.startingItems.map((entry) => entry.item))
    .filter((name) => !itemIds.has(name) && !NEW_ITEMS.includes(name)),
];
if (missing.length > 0) {
  console.error(
    `Nothing written. Not in this database: ${[...new Set(missing)].join(", ")}`,
  );
  await mongoose.disconnect();
  process.exit(1);
}

for (const name of NEW_POWERS) {
  if (powerIds.has(name)) continue;
  console.log(`add trait ${name}`);
  const power = new Power(powerSeeds.find((seed) => seed.name === name));
  powerIds.set(name, power._id);
  if (apply) await power.save();
}
for (const name of NEW_ITEMS) {
  if (itemIds.has(name)) continue;
  console.log(`add item ${name}`);
  const item = new Item(itemSeeds.find((seed) => seed.name === name));
  itemIds.set(name, item._id);
  if (apply) await item.save();
}

for (const [collection, seeds] of [
  ["species", speciesSeeds],
  ["backgrounds", backgroundSeeds],
  ["professions", professionSeeds],
]) {
  for (const seed of seeds) {
    const record = await db.collection(collection).findOne({ name: seed.name });
    if (!record) {
      console.log(`${collection} ${seed.name}: not in this database, skipped`);
      continue;
    }
    const update = {};
    if (seed.traits) update.traits = seed.traits.map((n) => powerIds.get(n));
    if (seed.skillProficiencies)
      update.skillProficiencies = seed.skillProficiencies;
    if (seed.startingItems)
      update.startingItems = seed.startingItems.map(({ item, quantity }) => ({
        item: itemIds.get(item),
        quantity,
      }));

    // Subdocuments saved by the app have an _id the seeds don't, so compare
    // starting items without it
    const before = {
      traits: record.traits,
      skillProficiencies: record.skillProficiencies,
      startingItems: (record.startingItems ?? []).map(({ item, quantity }) => ({
        item,
        quantity,
      })),
    };
    for (const key of Object.keys(update)) {
      if (JSON.stringify(before[key] ?? []) === JSON.stringify(update[key]))
        delete update[key];
    }
    if (Object.keys(update).length === 0) continue;

    console.log(`${collection} ${seed.name}:`);
    if (update.traits) console.log(`  traits: ${seed.traits.join(", ")}`);
    if (update.skillProficiencies)
      console.log(
        `  skills: ${(before.skillProficiencies ?? []).join(", ") || "none"} -> ${seed.skillProficiencies.join(", ")}`,
      );
    if (update.startingItems)
      console.log(
        `  starting items: ${seed.startingItems.map((i) => i.item).join(", ")}`,
      );
    if (apply) {
      await db
        .collection(collection)
        .updateOne({ _id: record._id }, { $set: update });
    }
  }
}

const characters = await db
  .collection("characters")
  .find({ skills: { $exists: true } })
  .toArray();
for (const character of characters) {
  const background = await db
    .collection("backgrounds")
    .findOne({ _id: character.origin?.background });
  const species = await db
    .collection("species")
    .findOne({ _id: character.origin?.species });
  const profession =
    character.mode === "classed"
      ? await db
          .collection("professions")
          .findOne({ _id: character.archetype?.profession })
      : null;
  // The class's and background's new skills, also in a dry run
  const given = [
    ...(professionSeeds.find((s) => s.name === profession?.name) ??
      profession ?? { skillProficiencies: [] }).skillProficiencies,
    ...(backgroundSeeds.find((s) => s.name === background?.name) ??
      background ?? { skillProficiencies: [] }).skillProficiencies,
  ];
  const originTraits = [...speciesSeeds, ...backgroundSeeds]
    .filter((s) => s.name === species?.name || s.name === background?.name)
    .flatMap((s) => s.traits);
  const available =
    (character.progression?.level ?? 1) +
    (character.mode === "classless" ? CLASSLESS_SKILL_RANKS : 0) +
    powerSeeds
      .filter((power) => originTraits.includes(power.name))
      .reduce((sum, power) => sum + (power.bonusSkillRanks ?? 0), 0);
  const extra = (character.skills ?? []).filter((s) => !given.includes(s));
  const kept = extra.slice(0, available);
  const dropped = extra.slice(available);
  console.log(
    `character ${character._id}: ranks in ${kept.join(", ") || "nothing"}${dropped.length > 0 ? `; dropped ${dropped.join(", ")}` : ""}`,
  );
  if (apply) {
    await db.collection("characters").updateOne(
      { _id: character._id },
      {
        $set: { skillRanks: kept.map((skill) => ({ skill, ranks: 1 })) },
        $unset: { skills: "" },
      },
    );
  }
}

console.log(
  apply
    ? "Done."
    : "Nothing was written. Run again with --apply to write.",
);
await mongoose.disconnect();
