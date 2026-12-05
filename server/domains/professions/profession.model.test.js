import { describe, it, expect } from "vitest";
import Profession from "./profession.model.js";

// The grant rules in pre("validate"). validate() runs them without a database.
// Each rule error carries status 400, so app.js answers 400 with its message.
const TRAIT = "6a580c1ec136c681a00e62a1";
const OPTION_A = "6a580c1ec136c681a00e62a2";
const OPTION_B = "6a580c1ec136c681a00e62a3";

// A profession whose only level reward holds the given grant
const withGrant = (grant) =>
  new Profession({ name: "Ranger", levelRewards: [{ level: 3, grants: [grant] }] });

describe("Profession grant rules", () => {
  it("accepts one valid grant of each type", async () => {
    const profession = new Profession({
      name: "Ranger",
      levelRewards: [
        {
          level: 1,
          grants: [
            { type: "auto", trait: TRAIT },
            { type: "professionChoice", options: [OPTION_A, OPTION_B] },
            { type: "playerChoice" },
          ],
        },
      ],
    });

    await expect(profession.validate()).resolves.toBeUndefined();
  });

  it("rejects an automatic grant without a trait", async () => {
    await expect(withGrant({ type: "auto" }).validate()).rejects.toMatchObject({
      status: 400,
      message: "Level 3: an automatic grant needs a trait",
    });
  });

  it("rejects an automatic grant with options", async () => {
    await expect(
      withGrant({ type: "auto", trait: TRAIT, options: [OPTION_A] }).validate(),
    ).rejects.toMatchObject({
      status: 400,
      message: "Level 3: an automatic grant can't have options",
    });
  });

  it("rejects a profession choice with fewer than 2 options", async () => {
    await expect(
      withGrant({ type: "professionChoice", options: [OPTION_A] }).validate(),
    ).rejects.toMatchObject({
      status: 400,
      message: "Level 3: a profession choice needs at least 2 options",
    });
  });

  it("rejects a profession choice with a trait", async () => {
    await expect(
      withGrant({
        type: "professionChoice",
        trait: TRAIT,
        options: [OPTION_A, OPTION_B],
      }).validate(),
    ).rejects.toMatchObject({
      status: 400,
      message: "Level 3: a profession choice can't have a trait",
    });
  });

  it("rejects a free pick with a trait or options", async () => {
    await expect(
      withGrant({ type: "playerChoice", trait: TRAIT }).validate(),
    ).rejects.toMatchObject({
      status: 400,
      message: "Level 3: a free pick can't have a trait or options",
    });
    await expect(
      withGrant({ type: "playerChoice", options: [OPTION_A] }).validate(),
    ).rejects.toMatchObject({ status: 400 });
  });
});
