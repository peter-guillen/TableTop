// Loads the game data (ROADMAP item 26). Each seed WIPES its collection and
// inserts it again with new _ids, so characters that point at the old records
// lose them. Run from server/:
//
//   npm run seed                       every seed, in the right order
//   npm run seed -- species items      only these
//   npm run seed -- --remote=<name>    a database that isn't on this machine
//
// This is the only file that connects, so the check below can't be skipped by
// running a seed file directly.
import "dotenv/config";
import mongoose from "mongoose";
import { seedConditions } from "./condition.seed.js";
import { seedPowers } from "./power.seed.js";
import { seedSpecies } from "./species.seed.js";
import { seedBackgrounds } from "./background.seed.js";
import { seedItems } from "./item.seed.js";
import { seedProfessions } from "./profession.seed.js";

// In the order they have to run. "uses" lists the seeds whose _ids a record
// stores: when one of those runs again, this one has to run again too
const seeds = [
  { name: "conditions", run: seedConditions, uses: [] },
  { name: "powers", run: seedPowers, uses: ["conditions"] },
  { name: "species", run: seedSpecies, uses: ["powers"] },
  { name: "items", run: seedItems, uses: ["powers"] },
  { name: "backgrounds", run: seedBackgrounds, uses: ["powers", "items"] },
  { name: "professions", run: seedProfessions, uses: ["powers", "items"] },
];

const args = process.argv.slice(2);
const remote = args
  .find((arg) => arg.startsWith("--remote="))
  ?.slice("--remote=".length);
const names = args.filter((arg) => !arg.startsWith("--remote="));

const unknown = names.filter((name) => !seeds.some((s) => s.name === name));
if (unknown.length > 0) {
  console.error(
    `Unknown: ${unknown.join(", ")}. Choose from: ${seeds.map((s) => s.name).join(", ")}`,
  );
  process.exit(1);
}

const selected = [];
for (const seed of seeds) {
  if (
    names.length === 0 ||
    names.includes(seed.name) ||
    seed.uses.some((used) => selected.some((s) => s.name === used))
  ) {
    selected.push(seed);
  }
}
const list = selected.map((s) => s.name).join(", ");

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/rpghub";

// Reads the address without connecting. Only the host and database name are
// ever printed: the full address holds the password
let address;
try {
  address = new mongoose.mongo.MongoClient(MONGODB_URI).options;
} catch {
  // Not the error itself, in case it quotes the address
  console.error("MONGODB_URI isn't a valid MongoDB address");
  process.exit(1);
}
const { hosts, srvHost, dbName } = address;
const host = srvHost ?? hosts.map((h) => h.host).join(", ");
const isLocal =
  !srvHost &&
  hosts.every((h) => ["localhost", "127.0.0.1", "::1"].includes(h.host));

// server/.env can point at the live site's database, so anything that isn't on
// this machine has to be named
if (!isLocal && remote !== dbName) {
  console.error(
    [
      `Stopped. Nothing was changed.`,
      `This would wipe and reload ${list}`,
      `in the database "${dbName}" on ${host}, which is not on this machine.`,
      `If that is what you want, add: --remote=${dbName}`,
    ].join("\n"),
  );
  process.exit(1);
}

try {
  await mongoose.connect(MONGODB_URI);
  console.log(`Seeding "${dbName}" on ${host}: ${list}`);
  for (const seed of selected) {
    await seed.run();
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
