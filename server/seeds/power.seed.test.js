import { describe, it, expect, vi, beforeEach } from "vitest";
import mongoose from "mongoose";
import Power from "../domains/powers/power.model.js";
import Condition from "../domains/conditions/condition.model.js";
import { CONDITIONS, PROPERTIES } from "../shared/constants/constants.js";
import { seedPowers } from "./power.seed.js";

// Runs seedPowers without a database: Condition.find, Power.deleteMany and
// Power.insertMany are stubbed, and every document seedPowers would insert is
// run through the real model's validate() (schema and pre-validate rules).
const conditions = CONDITIONS.map((name) => ({
  _id: new mongoose.Types.ObjectId(),
  name,
}));

let inserted;

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(Condition, "find").mockResolvedValue(conditions);
  vi.spyOn(Power, "deleteMany").mockResolvedValue({});
  vi.spyOn(Power, "insertMany").mockImplementation(async (docs) => {
    inserted = docs;
    return docs;
  });
});

describe("seedPowers", () => {
  it("builds a valid document for every catalog power", async () => {
    await seedPowers();

    expect(inserted).toHaveLength(687);
    for (const doc of inserted) {
      await expect(new Power(doc).validate(), doc.name).resolves.toBeUndefined();
    }
  });

  // A new trait changes these counts: give it a discipline, or leave it out on
  // purpose (docs/design/POWER_CATALOG.md section 4)
  it("sorts the traits into disciplines", async () => {
    await seedPowers();
    const counts = {};
    for (const doc of inserted.filter((d) => d.kind === "trait")) {
      const discipline = doc.discipline ?? "none";
      counts[discipline] = (counts[discipline] ?? 0) + 1;
    }

    expect(counts).toEqual({
      protection: 35,
      fortitude: 18,
      fury: 24,
      precision: 25,
      cunning: 42,
      spellcraft: 46,
      binding: 28,
      none: 57,
    });
  });

  it("gives every technique only weapon tags from PROPERTIES", async () => {
    await seedPowers();
    const tags = Object.values(PROPERTIES);

    for (const doc of inserted.filter((d) => d.kind === "technique")) {
      for (const tag of doc.requirements.properties) {
        expect(tags, `${doc.name}: ${tag}`).toContain(tag);
      }
    }
  });

  it("links every trait-only technique to the trait that teaches it", async () => {
    await seedPowers();
    const traitOnly = inserted.filter(
      (doc) => doc.kind === "technique" && /trait-only/i.test(doc.description),
    );
    expect(traitOnly).toHaveLength(3);
    for (const doc of traitOnly) {
      expect(doc.requirements.requiredTraits, doc.name).toHaveLength(1);
    }
  });

  it("swaps linked power names for the linked power's _id", async () => {
    await seedPowers();
    const byName = new Map(inserted.map((doc) => [doc.name, doc]));

    const battleHardened = byName.get("Battle-Hardened");
    expect(battleHardened.grantedPowers).toEqual([
      byName.get("Second Wind")._id,
      byName.get("Brawler")._id,
    ]);
    expect(byName.get("Second Combination").requirements.requiredTraits).toEqual(
      [byName.get("Path of the Armsmaster")._id],
    );
  });

  it("swaps condition names for the seeded condition's _id", async () => {
    await seedPowers();
    const chillGrip = inserted.find((doc) => doc.name === "Chill Grip");
    const restrained = conditions.find((c) => c.name === "restrained");

    expect(chillGrip.conditions).toEqual([
      { condition: restrained._id, durationType: "turns", duration: 3 },
    ]);
  });

  it("names the missing conditions and inserts nothing", async () => {
    Condition.find.mockResolvedValue(
      conditions.filter((c) => c.name !== "restrained"),
    );

    await expect(seedPowers()).rejects.toThrow(
      "Conditions not found: restrained — seed the conditions first (npm run seed)",
    );
    expect(Power.deleteMany).not.toHaveBeenCalled();
    expect(Power.insertMany).not.toHaveBeenCalled();
  });
});
