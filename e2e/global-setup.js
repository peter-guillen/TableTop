import { request } from "@playwright/test";
import { MongoClient } from "mongodb";

// Runs once before the tests, when the server is already up. Empties the test
// database, then creates the accounts and the small set of game records the
// tests use. The records go through the API, so the server's own validation
// checks them. They are separate from server/seeds on purpose: renaming or
// rebalancing the real library never breaks these tests
export default async function globalSetup() {
  const mongo = new MongoClient("mongodb://127.0.0.1:27017/rpghub_e2e");
  await mongo.connect();
  const db = mongo.db("rpghub_e2e");

  // Empty the collections instead of dropping the database: the server made
  // the unique indexes when it started, and a drop would remove them
  for (const { name } of await db.listCollections().toArray()) {
    await db.collection(name).deleteMany({});
  }

  const api = await request.newContext({ baseURL: "http://localhost:1290" });
  // Stops the run at the first request the server refuses
  const post = async (url, data) => {
    const response = await api.post(url, { data });
    if (!response.ok()) {
      throw new Error(
        `Setup: POST ${url} answered ${response.status()} ${await response.text()}`,
      );
    }
    return response.json();
  };

  await post("/api/users/register", {
    username: "player",
    email: "player@e2e.test",
    password: "player-password",
  });
  await post("/api/users/register", {
    username: "warden-admin",
    email: "admin@e2e.test",
    password: "admin-password",
  });
  // Signup always makes a regular user, so the first admin is set directly
  await db
    .collection("users")
    .updateOne({ email: "admin@e2e.test" }, { $set: { role: "admin" } });
  await mongo.close();

  await post("/api/auth/login", {
    email: "admin@e2e.test",
    password: "admin-password",
  });

  const spell = {
    kind: "spell",
    school: "manifestation",
    description: "A spell for the browser tests.",
    activation: { action: "major_action", resource: "mp", cost: 2 },
    requirements: { powerLevel: 1 },
  };
  const trait = {
    kind: "trait",
    description: "A trait for the browser tests.",
    requirements: { powerLevel: 1 },
  };
  await post("/api/powers", { ...spell, name: "Spark" });
  await post("/api/powers", {
    ...spell,
    name: "Meteor",
    requirements: { powerLevel: 3 },
  });
  // Only admin-edit.spec.js uses this one
  await post("/api/powers", { ...spell, name: "Dim Lantern" });
  const tough = await post("/api/powers", { ...trait, name: "Tough" });
  const swift = await post("/api/powers", { ...trait, name: "Swift" });
  const calm = await post("/api/powers", { ...trait, name: "Calm" });

  const gills = await post("/api/powers", { ...trait, name: "Gills" });
  const item = { description: "An item for the browser tests.", rarity: "common" };
  const spear = await post("/api/items", {
    ...item,
    name: "Boat Spear",
    category: "weapon",
    handedness: "one_handed",
    properties: ["polearm"],
  });
  const technique = {
    kind: "technique",
    description: "A technique for the browser tests.",
    requirements: { powerLevel: 1, properties: ["polearm"] },
  };
  await post("/api/powers", { ...technique, name: "Prod" });
  await post("/api/powers", {
    ...technique,
    name: "Harpoon",
    activation: { action: "major_action", resource: "mp", cost: 2 },
  });
  await post("/api/items", {
    ...item,
    name: "Tide Ring",
    category: "accessory",
    statModifiers: [{ stat: "evasion", value: 1, durationType: "permanent" }],
  });
  const compass = await post("/api/items", {
    ...item,
    name: "Brass Compass",
    category: "trinket",
  });

  await post("/api/conditions", {
    name: "prone",
    description: "Standing up costs half your speed.",
  });

  await post("/api/species", {
    name: "Riverfolk",
    description: "Test species.",
    traits: [gills._id],
  });
  await post("/api/backgrounds", {
    name: "Sailor",
    description: "Test background.",
    skillProficiencies: ["survival"],
    startingItems: [{ item: compass._id, quantity: 1 }],
  });
  await post("/api/professions", {
    name: "Warden",
    description: "Test class.",
    skillProficiencies: ["nature"],
    statModifiers: [
      { stat: "hpMax", value: 25 },
      { stat: "mpMax", value: 10 },
    ],
    startingItems: [{ item: spear._id, quantity: 1 }],
    levelRewards: [
      {
        level: 1,
        grants: [
          { type: "auto", trait: tough._id },
          { type: "professionChoice", options: [swift._id, calm._id] },
        ],
        statIncreases: [{ stat: "hpMax", value: 5 }],
      },
      { level: 2, slotIncreases: [{ group: "spells", value: 1 }] },
    ],
  });

  await api.dispose();
}
