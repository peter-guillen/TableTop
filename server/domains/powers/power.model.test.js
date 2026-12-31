import { describe, it, expect } from "vitest";
import Power from "./power.model.js";

// The pre("validate") rules. validate() runs them without a database.
// Each rule error carries status 400, so app.js answers 400 with its message.
const base = {
  name: "Test",
  description: "D",
  requirements: { powerLevel: 1 },
};

describe("Power pre('validate') rules", () => {
  it("rejects a non-spell with a school as a 400", async () => {
    const power = new Power({ ...base, kind: "trait", school: "manifestation" });

    await expect(power.validate()).rejects.toMatchObject({
      status: 400,
      message: "trait documents cannot declare a school",
    });
  });

  it("rejects the removed ability kind", async () => {
    const power = new Power({ ...base, kind: "ability" });

    await expect(power.validate()).rejects.toMatchObject({
      name: "ValidationError",
    });
  });

  it("rejects a spell with a school from the old list", async () => {
    const power = new Power({ ...base, kind: "spell", school: "evocation" });

    await expect(power.validate()).rejects.toMatchObject({
      name: "ValidationError",
    });
  });

  it("rejects a spell without a school as a 400", async () => {
    const power = new Power({ ...base, kind: "spell" });

    await expect(power.validate()).rejects.toMatchObject({
      status: 400,
      message: "Spell documents require a school",
    });
  });

  it("rejects a technique without weapon properties as a 400", async () => {
    const power = new Power({ ...base, kind: "technique" });

    await expect(power.validate()).rejects.toMatchObject({
      status: 400,
      message: "Technique documents require at least one weapon tag",
    });
  });

  it("accepts a spell with one of the five schools", async () => {
    await expect(
      new Power({ ...base, kind: "spell", school: "vitalism" }).validate(),
    ).resolves.toBeUndefined();
  });

  it("accepts a technique and a trait sent without a school", async () => {
    await expect(
      new Power({
        ...base,
        kind: "technique",
        requirements: { powerLevel: 1, properties: ["heavy"] },
      }).validate(),
    ).resolves.toBeUndefined();
    await expect(
      new Power({ ...base, kind: "trait" }).validate(),
    ).resolves.toBeUndefined();
  });

  it("accepts a trait with a discipline, or with it cleared to null", async () => {
    for (const discipline of ["protection", null]) {
      await expect(
        new Power({ ...base, kind: "trait", discipline }).validate(),
      ).resolves.toBeUndefined();
    }
  });

  it("rejects a discipline that isn't in the list", async () => {
    await expect(
      new Power({ ...base, kind: "trait", discipline: "command" }).validate(),
    ).rejects.toMatchObject({ name: "ValidationError" });
  });

  it("rejects a non-trait with a discipline as a 400", async () => {
    const power = new Power({
      ...base,
      kind: "spell",
      school: "vitalism",
      discipline: "fury",
    });

    await expect(power.validate()).rejects.toMatchObject({
      status: 400,
      message: "spell documents cannot declare a discipline",
    });
  });
});

describe("Power powerLevel", () => {
  it("accepts every whole power level from 1 to 5", async () => {
    for (const powerLevel of [1, 2, 3, 4, 5]) {
      await expect(
        new Power({ ...base, kind: "trait", requirements: { powerLevel } }).validate(),
      ).resolves.toBeUndefined();
    }
  });

  it("refuses a power with no power level", async () => {
    await expect(
      new Power({ ...base, kind: "trait", requirements: {} }).validate(),
    ).rejects.toMatchObject({ name: "ValidationError" });
  });

  it("refuses a power level outside 1-5 or not whole", async () => {
    for (const powerLevel of [0, 6, 2.5]) {
      await expect(
        new Power({ ...base, kind: "trait", requirements: { powerLevel } }).validate(),
      ).rejects.toMatchObject({ name: "ValidationError" });
    }
  });
});
