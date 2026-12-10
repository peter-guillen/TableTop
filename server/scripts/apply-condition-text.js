// One-time update: puts the condition descriptions from docs/design/GAME_RULES.md
// on an existing database. The old text described another game's rules.
//
//   node scripts/apply-condition-text.js           dry run: changes nothing
//   node scripts/apply-condition-text.js --apply   writes the changes
//
// Reads MONGODB_URI from server/.env (or the environment). Conditions are
// matched by name and updated in place: seeding them again would give them new
// _ids, and powers point at the old ones. Safe to run again.
import dotenv from "dotenv";
import mongoose from "mongoose";
import Condition from "../domains/conditions/condition.model.js";
import { conditionSeeds } from "../seeds/condition.seed.js";

dotenv.config();

const apply = process.argv.includes("--apply");
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set");
  process.exit(1);
}

await mongoose.connect(uri);
console.log(
  `${apply ? "APPLYING to" : "Dry run on"} database "${mongoose.connection.name}" at ${mongoose.connection.host}`,
);

for (const { name, description } of conditionSeeds) {
  const condition = await Condition.findOne({ name });
  if (!condition) {
    console.log(`${name}: not in this database, skipped`);
    continue;
  }
  if (condition.description === description) continue;
  console.log(`${name}: ${description}`);
  if (apply) {
    condition.description = description;
    await condition.save();
  }
}

console.log(
  apply ? "Done." : "Nothing was written. Run again with --apply to write.",
);
await mongoose.disconnect();
