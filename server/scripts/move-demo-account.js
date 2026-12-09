// One-time migration for ROADMAP item 16: moves the public demo account from
// demo@rpg.com (rpg.com is a real domain someone else owns) to
// demo@rpghub.example (.example is reserved, so nobody can ever own it).
// Run it right AFTER deploying the change that uses the new address: until it
// runs, "Try the demo" doesn't work.
//
//   node scripts/move-demo-account.js           dry run: reports, changes nothing
//   node scripts/move-demo-account.js --apply   writes the change
//
// Reads MONGODB_URI from server/.env (or the environment). Only the email
// changes: the password, characters and sessions stay as they are. Running it
// again after it worked changes nothing.
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const OLD_EMAIL = "demo@rpg.com";
const NEW_EMAIL = "demo@rpghub.example";

const apply = process.argv.includes("--apply");
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set");
  process.exit(1);
}

await mongoose.connect(uri);
const users = mongoose.connection.collection("users");
console.log(
  `${apply ? "APPLYING to" : "Dry run on"} database "${mongoose.connection.name}" at ${mongoose.connection.host}`,
);

const projection = { email: 1, username: 1, role: 1 };
const oldAccount = await users.findOne({ email: OLD_EMAIL }, { projection });
const newAccount = await users.findOne({ email: NEW_EMAIL }, { projection });

if (oldAccount && newAccount) {
  // Someone signed up with the new address first. Deciding which account to
  // keep needs a person
  console.error(
    `CLASH, nothing written: ${NEW_EMAIL} already belongs to ${newAccount._id} "${newAccount.username}" (${newAccount.role}), and ${OLD_EMAIL} to ${oldAccount._id} "${oldAccount.username}"`,
  );
  process.exitCode = 1;
} else if (newAccount) {
  console.log(
    `Nothing to do: ${NEW_EMAIL} already exists (${newAccount._id} "${newAccount.username}", ${newAccount.role})`,
  );
} else if (!oldAccount) {
  console.error(`No account found with ${OLD_EMAIL}`);
  process.exitCode = 1;
} else {
  console.log(
    `${apply ? "update" : "would update"} ${oldAccount._id} "${oldAccount.username}" (${oldAccount.role}): ${OLD_EMAIL} -> ${NEW_EMAIL}`,
  );
  if (apply) {
    await users.updateOne(
      { _id: oldAccount._id },
      { $set: { email: NEW_EMAIL } },
    );
    console.log("Done. Check it with \"Try the demo\" on the login page.");
  } else {
    console.log("Nothing was written. Run again with --apply to write.");
  }
}

await mongoose.disconnect();
