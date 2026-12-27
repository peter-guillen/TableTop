import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import app from "../app.js";
import User from "../domains/users/user.model.js";
import Power from "../domains/powers/power.model.js";
import Profession from "../domains/professions/profession.model.js";
import Character from "../domains/characters/character.model.js";
import Condition from "../domains/conditions/condition.model.js";
import ActivityLog from "../domains/activity/activity.model.js";

// Real app, real MongoDB, nothing replaced. The address is written out, with
// no override: the tests empty this database
let server;
let robin;
let sam;
let admin;
let guest;
// Ids of the library records below, by name
const ids = {};

beforeAll(async () => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  await mongoose.connect("mongodb://127.0.0.1:27017/rpghub_test");
  await mongoose.connection.dropDatabase();
  await mongoose.syncIndexes();
  server = app.listen(0, "127.0.0.1");

  for (const [username, role] of [
    ["robin", "user"],
    ["sam", "user"],
    ["admin", "admin"],
    ["guest", "guest"],
  ]) {
    await User.create({
      username,
      email: `${username}@example.com`,
      password: "a-good-password",
      role,
    });
  }
  robin = request.agent(server);
  sam = request.agent(server);
  admin = request.agent(server);
  guest = request.agent(server);
  for (const [agent, name] of [
    [robin, "robin"],
    [sam, "sam"],
    [admin, "admin"],
    [guest, "guest"],
  ]) {
    await agent
      .post("/api/auth/login")
      .send({ email: `${name}@example.com`, password: "a-good-password" });
  }

  const trait = {
    kind: "trait",
    description: "A trait.",
    requirements: { powerLevel: 1 },
  };
  const spell = {
    kind: "spell",
    school: "manifestation",
    description: "A spell.",
    requirements: { powerLevel: 1 },
  };
  for (const power of [
    { ...trait, name: "Oath" },
    { ...trait, name: "Tough" },
    { ...trait, name: "Swift" },
    { ...trait, name: "Calm" },
    { ...spell, name: "Spark" },
    { ...spell, name: "Meteor", requirements: { powerLevel: 3 } },
  ]) {
    ids[power.name] = String((await Power.create(power))._id);
  }
  const smite = await Power.create({
    ...spell,
    name: "Smite",
    requirements: { powerLevel: 1, requiredTraits: [ids.Oath] },
  });
  ids.Smite = String(smite._id);
  // Level 1 grants Tough, and a choice between Swift and Calm
  const warden = await Profession.create({
    name: "Warden",
    levelRewards: [
      {
        level: 1,
        grants: [
          { type: "auto", trait: ids.Tough },
          { type: "professionChoice", options: [ids.Swift, ids.Calm] },
        ],
      },
    ],
  });
  ids.Warden = String(warden._id);
});

afterAll(async () => {
  server.close();
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Character.deleteMany({});
  await ActivityLog.deleteMany({});
});

describe("a player's own characters", () => {
  it("are created, read, edited and deleted, and each change is logged", async () => {
    const created = await robin.post("/api/characters").send({
      identity: { name: "Maren", age: 30 },
      mode: "classless",
      archetype: {},
      powers: { spells: [ids.Spark], traits: [] },
    });
    expect(created.status).toBe(201);
    const url = `/api/characters/${created.body._id}`;

    const read = await robin.get(url);
    expect(read.status).toBe(200);
    expect(read.body).toMatchObject({
      identity: { name: "Maren", age: 30 },
      // Empty, but still there: the client reads it
      archetype: {},
      progression: {
        level: 1,
        claimedLevel: 0,
        powerSlots: { spells: 3, traits: 3 },
      },
      // No hp or mp means full
      stats: { resources: { mom: 0 } },
      powers: { spells: [ids.Spark], traits: [] },
    });

    // The form sends the whole character back. The cleared age goes away
    const edited = await robin
      .patch(url)
      .send({ ...read.body, identity: { name: "Maren the Bold" } });
    expect(edited.status).toBe(200);
    const reread = await robin.get(url);
    expect(reread.body.identity).toEqual({ name: "Maren the Bold" });
    expect(reread.body.powers).toEqual(read.body.powers);

    expect((await robin.delete(url)).status).toBe(200);
    expect((await robin.get(url)).status).toBe(404);

    const logs = await ActivityLog.find({}).sort({ _id: 1 }).lean();
    expect(logs.map((log) => log.action)).toEqual([
      "Created Character",
      "Updated Character",
      "Deleted Character",
    ]);
  });

  it("can't be seen, changed or deleted by anyone else, admins included", async () => {
    const created = await robin
      .post("/api/characters")
      .send({ identity: { name: "Maren" }, mode: "classless" });
    const url = `/api/characters/${created.body._id}`;

    for (const other of [sam, admin]) {
      expect((await other.get("/api/characters")).body).toEqual([]);
      expect((await other.get(url)).status).toBe(404);
      expect(
        (await other.patch(url).send({ identity: { name: "Stolen" } })).status,
      ).toBe(404);
      expect((await other.delete(url)).status).toBe(404);
    }

    expect((await robin.get("/api/characters")).body).toHaveLength(1);
    expect((await robin.get(url)).body.identity.name).toBe("Maren");
  });

  it("can't be given to another account, on create or on edit", async () => {
    const samUser = await User.findOne({ username: "sam" });
    const robinUser = await User.findOne({ username: "robin" });
    const created = await robin.post("/api/characters").send({
      userId: samUser._id,
      identity: { name: "Maren" },
      mode: "classless",
    });
    await robin
      .patch(`/api/characters/${created.body._id}`)
      .send({ userId: samUser._id, identity: { name: "Renamed" } });

    const saved = await Character.findById(created.body._id).lean();
    expect(saved.identity.name).toBe("Renamed");
    expect(String(saved.userId)).toBe(String(robinUser._id));
    expect((await sam.get("/api/characters")).body).toEqual([]);
  });

  it("are deleted with their owner's account, and nobody else's are", async () => {
    const casey = await User.create({
      username: "casey",
      email: "casey@example.com",
      password: "a-good-password",
    });
    const caseyAgent = request.agent(server);
    await caseyAgent
      .post("/api/auth/login")
      .send({ email: "casey@example.com", password: "a-good-password" });
    for (const name of ["Ash", "Birch"]) {
      await caseyAgent
        .post("/api/characters")
        .send({ identity: { name }, mode: "classless" });
    }
    await robin
      .post("/api/characters")
      .send({ identity: { name: "Maren" }, mode: "classless" });
    expect(await Character.countDocuments()).toBe(3);

    // Only an admin can, and a refusal deletes nothing
    expect((await robin.delete(`/api/users/${casey._id}`)).status).toBe(403);
    expect(await Character.countDocuments()).toBe(3);

    expect((await admin.delete(`/api/users/${casey._id}`)).status).toBe(200);
    expect(await User.findById(casey._id)).toBeNull();
    const left = await Character.find({}).lean();
    expect(left.map((character) => character.identity.name)).toEqual(["Maren"]);
  });

  it("need an account that may play", async () => {
    const character = { identity: { name: "Maren" }, mode: "classless" };

    expect((await request(server).get("/api/characters")).status).toBe(401);
    expect(
      (await request(server).post("/api/characters").send(character)).status,
    ).toBe(401);
    expect((await guest.get("/api/characters")).status).toBe(403);
    expect(
      (await guest.post("/api/characters").send(character)).status,
    ).toBe(403);
    expect(await Character.countDocuments()).toBe(0);
  });
});

// character.model.test.js covers each rule on its own. These check that the
// rules find the real powers and classes, and that a refusal saves nothing
describe("the power rules, with saved powers and classes", () => {
  it.each([
    ["a power above the level", { spells: ["Meteor"] }, "Meteor requires level 5"],
    ["a missing required trait", { spells: ["Smite"] }, "Smite requires Oath"],
    [
      "a trait in the spell list",
      { spells: ["Oath"] },
      "Oath is a trait, so it can't go in spells",
    ],
    [
      "more traits than slots",
      { traits: ["Oath", "Tough", "Swift", "Calm"] },
      "Too many traits: 4 chosen for 3 slots",
    ],
  ])("refuse %s", async (_label, powers, error) => {
    const response = await robin.post("/api/characters").send({
      identity: { name: "Maren" },
      mode: "classless",
      powers: {
        spells: (powers.spells ?? []).map((name) => ids[name]),
        traits: (powers.traits ?? []).map((name) => ids[name]),
      },
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe(error);
    expect(await Character.countDocuments()).toBe(0);
    expect(await ActivityLog.countDocuments()).toBe(0);
  });

  it("make the class's claimed grants free, and one option per choice", async () => {
    const character = {
      identity: { name: "Maren" },
      mode: "classed",
      archetype: { profession: ids.Warden },
      progression: {
        level: 1,
        claimedLevel: 1,
        powerSlots: { spells: 3, traits: 1 },
      },
    };

    const allowed = await robin.post("/api/characters").send({
      ...character,
      powers: { spells: [], traits: [ids.Oath, ids.Tough, ids.Swift] },
    });
    expect(allowed.status).toBe(201);

    // Both options of the choice: the second one needs a slot
    const refused = await robin
      .patch(`/api/characters/${allowed.body._id}`)
      .send({
        powers: {
          spells: [],
          traits: [ids.Oath, ids.Tough, ids.Swift, ids.Calm],
        },
      });
    expect(refused.status).toBe(400);
    expect(refused.body.error).toBe("Too many traits: 2 chosen for 1 slots");
    const saved = await Character.findById(allowed.body._id).lean();
    expect(saved.powers.traits).toHaveLength(3);
  });

  it("don't stop a rename when a power's level was raised later", async () => {
    const created = await robin.post("/api/characters").send({
      identity: { name: "Maren" },
      mode: "classless",
      powers: { spells: [ids.Spark], traits: [] },
    });
    const url = `/api/characters/${created.body._id}`;
    await Power.updateOne(
      { _id: ids.Spark },
      { $set: { "requirements.powerLevel": 2 } },
    );

    // The form sends everything back, the powers unchanged
    const { body } = await robin.get(url);
    const rename = await robin
      .patch(url)
      .send({ ...body, identity: { ...body.identity, name: "Renamed" } });
    expect(rename.status).toBe(200);

    // Changing the build runs the rules again
    const addTrait = await robin
      .patch(url)
      .send({ powers: { spells: [ids.Spark], traits: [ids.Oath] } });
    expect(addTrait.status).toBe(400);
    expect(addTrait.body.error).toBe("Spark requires level 3");

    await Power.updateOne(
      { _id: ids.Spark },
      { $set: { "requirements.powerLevel": 1 } },
    );
  });
});

describe("play mode", () => {
  it("saves HP and conditions without logging, and full HP as nothing", async () => {
    const { body: created } = await robin
      .post("/api/characters")
      .send({ identity: { name: "Wren" }, mode: "classless" });
    await ActivityLog.deleteMany({});
    const prone = await Condition.create({ name: "prone" });
    const url = `/api/characters/${created._id}`;

    const hurt = await robin.patch(url).send({
      stats: { resources: { hp: 7, mom: 2 } },
      conditions: [prone._id],
    });
    expect(hurt.status).toBe(200);
    let { body } = await robin.get(url);
    expect(body.stats.resources).toEqual({ hp: 7, mom: 2 });
    expect(body.conditions).toEqual([String(prone._id)]);

    await robin
      .patch(url)
      .send({ stats: { resources: { mom: 0 } }, conditions: [] });
    ({ body } = await robin.get(url));
    expect(body.stats.resources).toEqual({ mom: 0 });
    expect(body.conditions).toEqual([]);
    expect(await ActivityLog.countDocuments()).toBe(0);

    // Together with anything else, it's an edit
    await robin
      .patch(url)
      .send({ stats: { resources: { hp: 3, mom: 0 } }, identity: { name: "Lark" } });
    expect(await ActivityLog.countDocuments()).toBe(1);
  });
});
