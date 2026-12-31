// One-time update: gives the powers in an existing database the powerLevel
// (1-5) they have in the seeds, which replaced requirements.minLevel. A power
// without one counts as level 1 and can't be edited. Reseeding would also fix
// that, but gives every power a new _id, which breaks saved characters.
//
//   node scripts/apply-power-levels.js           dry run: changes nothing
//   node scripts/apply-power-levels.js --apply   writes the changes
//
// Reads MONGODB_URI from server/.env (or the environment). Run it before
// deploying the server that uses powerLevel: the older one ignores the new
// field, and minLevel is left in place for it. Powers are matched by name, one
// that already has a powerLevel is left alone, and characters are only read.
// Safe to run again.
import dotenv from "dotenv";
import mongoose from "mongoose";
import Character from "../domains/characters/character.model.js";
import Power from "../domains/powers/power.model.js";
import Profession from "../domains/professions/profession.model.js";
import { powerSeeds } from "../seeds/power.seed.js";
import { POWER_LEVEL_UNLOCKS } from "../shared/constants/constants.js";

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

// lean() also returns minLevel, which the model no longer has
const powers = await Power.find({}, "name requirements").lean();
const counts = {};
const byHand = [];
// Every power's level once this has run, to check the characters against
const levels = new Map();
let alreadySet = 0;
let toWrite = 0;
let written = 0;

for (const power of powers) {
  const id = String(power._id);
  const current = power.requirements?.powerLevel;
  if (current != null) {
    levels.set(id, current);
    alreadySet += 1;
    continue;
  }

  // The lowest power level that unlocks at the old minLevel or later. Every
  // power in the seeds was converted this way (level 10 became 5)
  const minLevel = power.requirements?.minLevel ?? 1;
  const converted = Number(
    Object.keys(POWER_LEVEL_UNLOCKS).find(
      (level) => POWER_LEVEL_UNLOCKS[level] >= minLevel,
    ) ?? 5,
  );

  const seed = powerSeeds.find((s) => s.name === power.name);
  if (!seed) {
    byHand.push(
      `${power.name} (was level ${minLevel}, so power level ${converted})`,
    );
    levels.set(id, 1);
    continue;
  }

  const { powerLevel } = seed.requirements;
  if (powerLevel !== converted) {
    console.log(
      `${power.name}: was level ${minLevel} (power level ${converted}), but the seeds say ${powerLevel}, which is used`,
    );
  }
  levels.set(id, powerLevel);
  counts[powerLevel] = (counts[powerLevel] ?? 0) + 1;
  toWrite += 1;
  if (apply) {
    // Not save(): that checks the whole record, so an older power that breaks
    // another rule would stop the script halfway
    const result = await Power.updateOne(
      { _id: power._id, "requirements.powerLevel": { $exists: false } },
      { $set: { "requirements.powerLevel": powerLevel } },
      { runValidators: true },
    );
    written += result.modifiedCount;
  }
}

for (const [powerLevel, count] of Object.entries(counts)) {
  console.log(
    `Power level ${powerLevel} (unlocks at level ${POWER_LEVEL_UNLOCKS[powerLevel]}): ${count}`,
  );
}
if (byHand.length > 0) {
  console.log(
    `Not in the seeds, so set these by hand in the power form (until then they count as power level 1):\n  ${byHand.join("\n  ")}`,
  );
}

// Some powers unlock later than before (level 4 became 5). The server refuses
// to save changes to the powers, level, class or origin of a character who has
// one too early, unless a class level they claimed grants or offers it
const names = new Map(powers.map((p) => [String(p._id), p.name]));
const professions = await Profession.find({}, "levelRewards").lean();
const characters = await Character.find(
  {},
  "identity.name mode archetype progression powers",
).lean();
const tooEarly = [];
for (const character of characters) {
  const level = character.progression?.level ?? 1;
  const claimed = Math.min(character.progression?.claimedLevel ?? 0, level);
  const profession =
    character.mode === "classed" &&
    professions.find(
      (p) => String(p._id) === String(character.archetype?.profession),
    );
  const grants = ((profession && profession.levelRewards) || [])
    .filter((reward) => reward.level <= claimed)
    .flatMap((reward) => reward.grants ?? []);
  const owned = [
    ...(character.powers?.spells ?? []),
    ...(character.powers?.traits ?? []),
  ].map(String);

  // Automatic grants, plus one owned option per class choice: the one with the
  // highest power level, as in character.model.js
  const granted = grants
    .filter((grant) => grant.type === "auto" && grant.trait)
    .map((grant) => String(grant.trait));
  for (const grant of grants) {
    if (grant.type !== "professionChoice") continue;
    const [chosen] = (grant.options ?? [])
      .map(String)
      .filter((id) => owned.includes(id) && !granted.includes(id))
      .sort((a, b) => (levels.get(b) ?? 1) - (levels.get(a) ?? 1));
    if (chosen) granted.push(chosen);
  }

  const early = owned.filter(
    (id) =>
      !granted.includes(id) && POWER_LEVEL_UNLOCKS[levels.get(id)] > level,
  );
  if (early.length > 0) {
    tooEarly.push(
      `${character.identity?.name} (level ${level}): ${early
        .map((id) => `${names.get(id)} needs ${POWER_LEVEL_UNLOCKS[levels.get(id)]}`)
        .join(", ")}`,
    );
  }
}
if (tooEarly.length > 0) {
  console.log(
    `Characters with a power above their level (not changed; some edits to them will be refused):\n  ${tooEarly.join("\n  ")}`,
  );
}

console.log(
  `${toWrite} to set, ${alreadySet} already set, ${byHand.length} to set by hand, ${tooEarly.length} characters to look at.`,
);
console.log(
  apply
    ? `Done. ${written} written.`
    : "Nothing was written. Run again with --apply to write.",
);
await mongoose.disconnect();
