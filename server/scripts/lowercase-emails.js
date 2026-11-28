// One-time migration for ROADMAP item 5. Run it BEFORE deploying the change
// that stores emails lowercased: after that deploy, login looks emails up
// lowercased, so an account saved as "Pete@x.com" could no longer log in.
//
//   node scripts/lowercase-emails.js           dry run: reports, changes nothing
//   node scripts/lowercase-emails.js --apply   writes the changes
//
// Reads MONGODB_URI from server/.env (or the environment). It:
// - lowercases and trims every email, except emails that would clash with
//   another account once lowercased (reported; resolve those by hand first)
// - trims usernames, except ones that would clash
// - reports usernames that differ only by case: the new unique index treats
//   "Pete" and "pete" as the same, and Mongoose can't build it while both exist
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const apply = process.argv.includes("--apply");
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set");
  process.exit(1);
}

await mongoose.connect(uri);
// The raw collection, so the new schema's lowercase/trim rules don't change
// what we read or how we match
const users = mongoose.connection.collection("users");
console.log(
  `${apply ? "APPLYING to" : "Dry run on"} database "${mongoose.connection.name}" at ${mongoose.connection.host}`,
);

const all = await users
  .find({}, { projection: { email: 1, username: 1 } })
  .toArray();

// Group accounts by the value they'll have after normalizing
const byEmail = new Map();
const byUsername = new Map();
for (const user of all) {
  const email = String(user.email ?? "")
    .trim()
    .toLowerCase();
  const username = String(user.username ?? "")
    .trim()
    .toLowerCase();
  byEmail.set(email, [...(byEmail.get(email) ?? []), user]);
  byUsername.set(username, [...(byUsername.get(username) ?? []), user]);
}

const emailClashes = [...byEmail.values()].filter((group) => group.length > 1);
const usernameClashes = [...byUsername.values()].filter(
  (group) => group.length > 1,
);

for (const group of emailClashes) {
  console.log(
    `EMAIL CLASH (skipped): ${group.map((u) => `${u._id} "${u.email}"`).join(", ")}`,
  );
}
for (const group of usernameClashes) {
  console.log(
    `USERNAME CLASH (resolve by hand): ${group.map((u) => `${u._id} "${u.username}"`).join(", ")}`,
  );
}

let changed = 0;
for (const user of all) {
  const email = String(user.email ?? "")
    .trim()
    .toLowerCase();
  const username = String(user.username ?? "").trim();
  const set = {};
  if (user.email !== email && byEmail.get(email).length === 1) {
    set.email = email;
  }
  if (
    user.username !== username &&
    byUsername.get(username.toLowerCase()).length === 1
  ) {
    set.username = username;
  }
  if (Object.keys(set).length === 0) continue;

  changed++;
  console.log(
    `${apply ? "update" : "would update"} ${user._id}: ${JSON.stringify(set)}`,
  );
  if (apply) {
    await users.updateOne({ _id: user._id }, { $set: set });
  }
}

console.log(
  `${all.length} accounts, ${changed} ${apply ? "updated" : "to update"}, ${emailClashes.length} email clashes, ${usernameClashes.length} username clashes`,
);
if (!apply && changed > 0) {
  console.log("Nothing was written. Run again with --apply to write.");
}
await mongoose.disconnect();
