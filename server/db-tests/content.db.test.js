import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import app from "../app.js";
import User from "../domains/users/user.model.js";
import ActivityLog from "../domains/activity/activity.model.js";

// Real app, real MongoDB, nothing replaced. The address is written out, with
// no override: the tests empty this database
let server;
let admin;
let editor;
let player;

beforeAll(async () => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  await mongoose.connect("mongodb://127.0.0.1:27017/rpghub_test");
  await mongoose.connection.dropDatabase();
  // The drop removed the indexes, such as the unique names
  await mongoose.syncIndexes();
  server = app.listen(0, "127.0.0.1");

  for (const role of ["admin", "editor", "user"]) {
    await User.create({
      username: role,
      email: `${role}@example.com`,
      password: "a-good-password",
      role,
    });
  }
  admin = request.agent(server);
  editor = request.agent(server);
  player = request.agent(server);
  await admin
    .post("/api/auth/login")
    .send({ email: "admin@example.com", password: "a-good-password" });
  await editor
    .post("/api/auth/login")
    .send({ email: "editor@example.com", password: "a-good-password" });
  await player
    .post("/api/auth/login")
    .send({ email: "user@example.com", password: "a-good-password" });
});

afterAll(async () => {
  server.close();
  await mongoose.disconnect();
});

// A valid record per content type, a change to it, and a change its model
// refuses
const contentTypes = [
  {
    path: "powers",
    target: "Power",
    record: {
      name: "Spark",
      kind: "spell",
      school: "manifestation",
      description: "A small flame.",
      requirements: { powerLevel: 1 },
    },
    change: { name: "Bright Spark" },
    invalid: { kind: "song" },
  },
  {
    path: "items",
    target: "Item",
    record: {
      name: "Lantern",
      description: "Lights the way.",
      category: "trinket",
    },
    change: { name: "Bright Lantern" },
    invalid: { category: "vehicle" },
  },
  {
    path: "species",
    target: "Species",
    record: { name: "Riverfolk", description: "At home in the water." },
    change: { name: "Lakefolk" },
    invalid: { resistances: [{ damageType: "boredom", rule: "immunity" }] },
  },
  {
    path: "backgrounds",
    target: "Background",
    record: { name: "Sailor", description: "Years at sea." },
    change: { name: "Deckhand" },
    invalid: { skillProficiencies: ["napping"] },
  },
  {
    path: "professions",
    target: "Profession",
    record: { name: "Warden", description: "Guards the road.", levelRewards: [] },
    change: { name: "Roadwarden" },
    invalid: { levelRewards: [{ level: 1, grants: [{ type: "auto" }] }] },
  },
  {
    path: "conditions",
    target: "Condition",
    record: { name: "blinded", description: "Cannot see." },
    change: { name: "stunned" },
    invalid: { name: "sleepy" },
  },
  {
    path: "articles",
    target: "Article",
    record: {
      title: "The Old Road",
      synopsis: "A short history.",
      body: "It was long.",
      status: "published",
    },
    change: { title: "The New Road" },
    invalid: { status: "lost" },
  },
];

describe.each(contentTypes)("$path", ({ path, target, record, change, invalid }) => {
  beforeEach(async () => {
    await mongoose.model(target).deleteMany({});
    await ActivityLog.deleteMany({});
  });

  it("creates, reads, edits and deletes a record, and logs each change", async () => {
    const created = await editor.post(`/api/${path}`).send(record);
    expect(created.status).toBe(201);
    const url = `/api/${path}/${created.body._id}`;

    // Reading needs no account
    const list = await request(server).get(`/api/${path}`);
    expect(list.body).toHaveLength(1);
    const read = await request(server).get(url);
    expect(read.status).toBe(200);
    expect(read.body).toMatchObject(record);

    // The edit forms send the whole fetched record back
    const edited = await editor.patch(url).send({ ...read.body, ...change });
    expect(edited.status).toBe(200);
    const reread = await request(server).get(url);
    expect(reread.body).toMatchObject({ ...record, ...change });
    expect(reread.body._id).toBe(created.body._id);

    const deleted = await admin.delete(url);
    expect(deleted.status).toBe(200);
    expect((await request(server).get(url)).status).toBe(404);

    const logs = await ActivityLog.find({}).sort({ _id: 1 }).lean();
    expect(logs.map((log) => log.action)).toEqual([
      `Created ${target}`,
      `Updated ${target}`,
      `Deleted ${target}`,
    ]);
    for (const log of logs) {
      expect(String(log.targetId)).toBe(created.body._id);
    }
  });

  it("refuses bad values and leaves the saved record alone", async () => {
    expect(
      (await editor.post(`/api/${path}`).send({ ...record, ...invalid })).status,
    ).toBe(400);
    expect((await editor.post(`/api/${path}`).send({})).status).toBe(400);
    expect(await mongoose.model(target).countDocuments()).toBe(0);

    const created = await editor.post(`/api/${path}`).send(record);
    const url = `/api/${path}/${created.body._id}`;
    expect((await editor.patch(url).send(invalid)).status).toBe(400);
    expect((await request(server).get(url)).body).toMatchObject(record);
  });

  it("answers 404 for a record that doesn't exist and for a malformed id", async () => {
    for (const id of ["0123456789abcdef01234567", "not-an-id"]) {
      const url = `/api/${path}/${id}`;
      expect((await request(server).get(url)).status).toBe(404);
      expect((await editor.patch(url).send(change)).status).toBe(404);
      expect((await admin.delete(url)).status).toBe(404);
    }
    expect(await ActivityLog.countDocuments()).toBe(0);
  });

  it("lets only the right roles write", async () => {
    const created = await editor.post(`/api/${path}`).send(record);
    const url = `/api/${path}/${created.body._id}`;

    const visitor = request(server);
    expect((await visitor.post(`/api/${path}`).send(record)).status).toBe(401);
    expect((await visitor.patch(url).send(change)).status).toBe(401);
    expect((await visitor.delete(url)).status).toBe(401);
    expect((await player.post(`/api/${path}`).send(record)).status).toBe(403);
    expect((await player.patch(url).send(change)).status).toBe(403);
    expect((await player.delete(url)).status).toBe(403);
    // Editors edit but don't delete
    expect((await editor.delete(url)).status).toBe(403);

    expect((await request(server).get(url)).body).toMatchObject(record);
  });
});

describe.each(
  // Articles have titles, which may repeat
  contentTypes.filter(({ path }) => path !== "articles"),
)("$path: names are unique", ({ path, target, record, change }) => {
  it("refuses a second record with the same name", async () => {
    await mongoose.model(target).deleteMany({});
    const first = await editor.post(`/api/${path}`).send(record);
    const second = await editor
      .post(`/api/${path}`)
      .send({ ...record, ...change });
    expect(second.status).toBe(201);

    const copy = await editor.post(`/api/${path}`).send(record);
    expect(copy.status).toBe(409);
    expect(copy.body.error).toBe("A record with that name already exists");

    const rename = await editor
      .patch(`/api/${path}/${second.body._id}`)
      .send({ name: record.name });
    expect(rename.status).toBe(409);
    expect(await mongoose.model(target).countDocuments()).toBe(2);
    expect(first.body.name).toBe(record.name);
  });
});

describe("article drafts", () => {
  it("are visible to editors only, and keep their author", async () => {
    await mongoose.model("Article").deleteMany({});
    const { _id: adminId } = await User.findOne({ username: "admin" });
    const draft = await editor.post("/api/articles").send({
      title: "Not Ready",
      synopsis: "Soon.",
      body: "Still writing.",
      // Ignored: the author is whoever is logged in
      author: adminId,
    });
    const url = `/api/articles/${draft.body._id}`;

    expect((await request(server).get("/api/articles")).body).toEqual([]);
    expect((await request(server).get(url)).status).toBe(404);
    expect((await player.get("/api/articles/manage")).status).toBe(403);
    const managed = await editor.get(`/api/articles/manage/${draft.body._id}`);
    expect(managed.body.author.username).toBe("editor");

    // Someone else publishes it
    await admin.patch(url).send({ ...managed.body, status: "published" });
    const published = await request(server).get(url);
    expect(published.status).toBe(200);
    expect(published.body.author).toEqual({
      _id: managed.body.author._id,
      username: "editor",
    });
  });
});
