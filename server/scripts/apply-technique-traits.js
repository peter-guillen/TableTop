// One-time update: makes trait-only techniques require the trait that teaches
// them, on an existing database. Their text said "Trait-only", but no trait was
// linked, so every character with the right weapon had them.
//
//   node scripts/apply-technique-traits.js           dry run: changes nothing
//   node scripts/apply-technique-traits.js --apply   writes the changes
//
// Reads MONGODB_URI from server/.env (or the environment). Powers are matched
// by name and updated in place. Safe to run again.
import dotenv from "dotenv";
import mongoose from "mongoose";
import Power from "../domains/powers/power.model.js";
import { powerSeeds } from "../seeds/power.seed.js";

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

for (const seed of powerSeeds) {
  const traitNames = seed.requirements?.requiredTraits ?? [];
  if (seed.kind !== "technique" || traitNames.length === 0) continue;

  const technique = await Power.findOne({ name: seed.name });
  const traits = await Power.find({ name: { $in: traitNames }, kind: "trait" });
  if (!technique || traits.length !== traitNames.length) {
    console.log(
      `${seed.name}: it or ${traitNames.join(", ")} isn't in this database, skipped`,
    );
    continue;
  }
  const current = technique.requirements.requiredTraits.map(String);
  if (traits.every((trait) => current.includes(String(trait._id)))) continue;

  console.log(`${seed.name}: requires ${traitNames.join(", ")}`);
  if (apply) {
    technique.set(
      "requirements.requiredTraits",
      traits.map((trait) => trait._id),
    );
    await technique.save();
  }
}

console.log(
  apply ? "Done." : "Nothing was written. Run again with --apply to write.",
);
await mongoose.disconnect();
