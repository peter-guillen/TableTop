// One-time update: gives the traits in an existing database the discipline
// they have in the seeds (docs/design/POWER_CATALOG.md section 4), without
// reseeding, which would give every power a new _id.
//
//   node scripts/apply-disciplines.js           dry run: changes nothing
//   node scripts/apply-disciplines.js --apply   writes the changes
//
// Reads MONGODB_URI from server/.env (or the environment). Traits are matched
// by name, and only the discipline is written. A trait whose discipline was
// already set, or cleared, in the power form is left alone. Safe to run again.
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

const traits = await Power.find({ kind: "trait" }, "name discipline").lean();
const counts = {};
let missing = 0;
let different = 0;
let toWrite = 0;
let written = 0;

for (const seed of powerSeeds) {
  if (!seed.discipline) continue;

  const trait = traits.find((t) => t.name === seed.name);
  if (!trait) {
    console.log(`${seed.name}: isn't a trait in this database, skipped`);
    missing += 1;
    continue;
  }
  if (trait.discipline === seed.discipline) continue;
  // undefined means never set. null means someone chose None in the form
  if (trait.discipline !== undefined) {
    console.log(
      `${seed.name}: has ${trait.discipline ?? "none"}, the seeds say ${seed.discipline}, left alone`,
    );
    different += 1;
    continue;
  }

  counts[seed.discipline] = (counts[seed.discipline] ?? 0) + 1;
  toWrite += 1;
  if (apply) {
    // Not save(): that checks the whole record, so an older trait that breaks
    // a newer rule would stop the script halfway
    const result = await Power.updateOne(
      { _id: trait._id, discipline: { $exists: false } },
      { $set: { discipline: seed.discipline } },
      { runValidators: true },
    );
    written += result.modifiedCount;
  }
}

for (const [discipline, count] of Object.entries(counts)) {
  console.log(`${discipline}: ${count}`);
}
// Traits made in the app, or renamed since the seeds
const unknown = traits.filter(
  (t) => !t.discipline && !powerSeeds.some((seed) => seed.name === t.name),
);
if (unknown.length > 0) {
  console.log(
    `Not in the seeds, so set these by hand: ${unknown.map((t) => t.name).join(", ")}`,
  );
}
console.log(
  `${toWrite} to set, ${different} left alone, ${missing} not in this database.`,
);
console.log(
  apply
    ? `Done. ${written} written.`
    : "Nothing was written. Run again with --apply to write.",
);
await mongoose.disconnect();
