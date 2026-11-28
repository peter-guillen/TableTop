// One-off cleanup for removing the "ability" power kind (docs: DECISIONS,
// "Ability kind removed"). User decision: delete the old ability data, don't
// migrate it. Also deletes spells saved with a school from the old list
// (evocation, abjuration, ...): the model only accepts the five new schools
// (user decision, 2026-11-28: delete, then re-seed).
//
// Then re-seed. That's the plan because the live data is test-only (user,
// 2026-11-28). Each seed does deleteMany + insertMany, so every document gets
// a new _id. Order, from server/ (item and profession seeds look powers up
// by name):
//   1. node seeds/power.seed.js
//   2. node seeds/species.seed.js and node seeds/background.seed.js
//      (no lookups; their traits are empty)
//   3. node seeds/item.seed.js        (powers by name)
//   4. node seeds/profession.seed.js  (powers by name)
// Don't re-seed conditions: power.seed.js holds hard-coded condition _ids,
// and condition.seed.js would give the conditions new ones.
// Characters aren't seeded. After a re-seed their power, species, background,
// profession and item references would point at deleted ids, so this script
// deletes every character (user decision, 2026-11-28: they're test data).
//
// Dry run (prints counts, changes nothing):
//   node scripts/remove-ability-kind.js
// Apply:
//   node scripts/remove-ability-kind.js --yes
//
// Works on the raw collections: the models no longer define these fields,
// so a Mongoose update would strip them from the query.
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const apply = process.argv.includes("--yes");
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/rpghub";

await mongoose.connect(MONGODB_URI);
console.log(
  `Connected to ${mongoose.connection.name} on ${mongoose.connection.host}`,
);
console.log(apply ? "Mode: APPLY" : "Mode: dry run (pass --yes to apply)");

const powers = mongoose.connection.collection("powers");
const characters = mongoose.connection.collection("characters");
const professions = mongoose.connection.collection("professions");

const abilityIds = (
  await powers.find({ kind: "ability" }, { projection: { _id: 1 } }).toArray()
).map((p) => p._id);
const NEW_SCHOOLS = [
  "manifestation",
  "transmutation",
  "manipulation",
  "noetics",
  "vitalism",
];
const oldSchoolSpells = { kind: "spell", school: { $nin: NEW_SCHOOLS } };
const oldSchoolCount = await powers.countDocuments(oldSchoolSpells);
const characterCount = await characters.countDocuments({});
const professionsWithAbilitySlots = await professions.countDocuments({
  "levelRewards.slotIncreases.group": "abilities",
});

console.log(`Ability powers to delete: ${abilityIds.length}`);
console.log(`Spells with an old school to delete: ${oldSchoolCount}`);
console.log(`Characters to delete (all of them): ${characterCount}`);
console.log(`Professions with ability slot grants: ${professionsWithAbilitySlots}`);

if (apply) {
  const deletedPowers = await powers.deleteMany({ _id: { $in: abilityIds } });
  const deletedSpells = await powers.deleteMany(oldSchoolSpells);
  const deletedCharacters = await characters.deleteMany({});
  // The profession re-seed replaces these too; this keeps them valid until then
  const pulled = await professions.updateMany(
    {},
    { $pull: { "levelRewards.$[].slotIncreases": { group: "abilities" } } },
  );
  console.log(`Deleted ${deletedPowers.deletedCount} ability powers.`);
  console.log(`Deleted ${deletedSpells.deletedCount} spells with an old school.`);
  console.log(`Deleted ${deletedCharacters.deletedCount} characters.`);
  console.log(`Updated ${pulled.modifiedCount} professions.`);
}

await mongoose.disconnect();
