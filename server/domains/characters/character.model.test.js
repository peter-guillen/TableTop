import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import Character from "./character.model.js";
import { updateCharacter } from "./character.service.js";
import Power from "../powers/power.model.js";
import Profession from "../professions/profession.model.js";
import ActivityLog from "../activity/activity.model.js";

// The pre("validate") power rules (ROADMAP item 21). Real Character model; the
// Power and Profession reads are replaced with the records below.

const id = (n) => String(n).padStart(24, "0");
const USER = id(900);
const PROFESSION = id(901);

const BOLT = id(1);
const WARD = id(2);
const KNIT = id(3);
const FIREBALL = id(4); // level 4
const GLOW = id(5);
const BRACE = id(11);
const PATH = id(12);
const PATH_TWO = id(13);
const PATH_GRANT = id(14); // needs PATH
const GRIT = id(15);
const CAPSTONE = id(16); // level 10, needs PATH
const CLEAVE = id(21);
const DELETED = id(99);

const library = [
  { _id: BOLT, name: "Bolt", kind: "spell" },
  { _id: WARD, name: "Ward", kind: "spell" },
  { _id: KNIT, name: "Knit Flesh", kind: "spell" },
  { _id: GLOW, name: "Glow", kind: "spell" },
  { _id: FIREBALL, name: "Fireball", kind: "spell", requirements: { minLevel: 4 } },
  { _id: BRACE, name: "Brace", kind: "trait" },
  { _id: PATH, name: "Path One", kind: "trait" },
  { _id: PATH_TWO, name: "Path Two", kind: "trait" },
  { _id: GRIT, name: "Grit", kind: "trait" },
  {
    _id: PATH_GRANT,
    name: "Path Grant",
    kind: "trait",
    requirements: { requiredTraits: [{ _id: PATH, name: "Path One" }] },
  },
  {
    _id: CAPSTONE,
    name: "Capstone",
    kind: "trait",
    requirements: {
      minLevel: 10,
      requiredTraits: [{ _id: PATH, name: "Path One" }],
    },
  },
  { _id: CLEAVE, name: "Cleave", kind: "technique" },
];

let levelRewards;

beforeEach(() => {
  levelRewards = [];
  vi.spyOn(Power, "find").mockImplementation((query) => ({
    select: () => ({
      populate: () => ({
        lean: async () =>
          library.filter((p) => query._id.$in.includes(p._id)),
      }),
    }),
  }));
  vi.spyOn(Profession, "findById").mockImplementation(() => ({
    select: () => ({ lean: async () => ({ levelRewards }) }),
  }));
});

afterEach(() => vi.restoreAllMocks());

const character = ({ spells = [], traits = [], progression = {}, ...rest }) =>
  new Character({
    userId: USER,
    identity: { name: "Aria" },
    mode: "classed",
    archetype: { profession: PROFESSION },
    powers: { spells, traits },
    progression,
    ...rest,
  });

describe("level, traits and lists", () => {
  it("accepts powers within level, traits and slots", async () => {
    await expect(
      character({ spells: [BOLT, WARD], traits: [PATH, PATH_GRANT] }).validate(),
    ).resolves.not.toThrow();
  });

  it("refuses a power above the character's level, and allows it at that level", async () => {
    await expect(
      character({ spells: [FIREBALL], progression: { level: 3 } }).validate(),
    ).rejects.toMatchObject({
      message: "Fireball requires level 4",
      status: 400,
    });
    await expect(
      character({ spells: [FIREBALL], progression: { level: 4 } }).validate(),
    ).resolves.not.toThrow();
  });

  it("refuses a power whose required trait is missing", async () => {
    await expect(
      character({ traits: [PATH_GRANT] }).validate(),
    ).rejects.toMatchObject({
      message: "Path Grant requires Path One",
      status: 400,
    });
  });

  it("refuses a power in the wrong list", async () => {
    await expect(
      character({ spells: [BRACE] }).validate(),
    ).rejects.toMatchObject({
      message: "Brace is a trait, so it can't go in spells",
      status: 400,
    });
    await expect(
      character({ traits: [CLEAVE] }).validate(),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("ignores powers that were deleted from the library", async () => {
    await expect(
      character({ spells: [BOLT, WARD, KNIT, DELETED] }).validate(),
    ).resolves.not.toThrow();
  });
});

describe("slots", () => {
  it("refuses more powers than slots, and allows them once a slot is added", async () => {
    const spells = [BOLT, WARD, KNIT, GLOW];
    await expect(character({ spells }).validate()).rejects.toMatchObject({
      message: "Too many spells: 4 chosen for 3 slots",
      status: 400,
    });
    await expect(
      character({
        spells,
        progression: { powerSlots: { spells: 4, traits: 3 } },
      }).validate(),
    ).resolves.not.toThrow();
  });

  it("falls back to the base slots when powerSlots is left out", async () => {
    const c = character({});
    c.set("progression", { level: 1 });
    c.set("powers", { spells: [BOLT, WARD, KNIT, GLOW], traits: [] });
    await expect(c.validate()).rejects.toMatchObject({ status: 400 });
  });

  it("doesn't count an automatic grant once its level is claimed", async () => {
    levelRewards = [{ level: 2, grants: [{ type: "auto", trait: BRACE }] }];
    const traits = [PATH, PATH_TWO, GRIT, BRACE];
    await expect(
      character({ traits, progression: { level: 2, claimedLevel: 2 } }).validate(),
    ).resolves.not.toThrow();
    await expect(
      character({ traits, progression: { level: 2, claimedLevel: 1 } }).validate(),
    ).rejects.toMatchObject({
      message: "Too many traits: 4 chosen for 3 slots",
    });
  });

  it("makes only one option of a class choice free", async () => {
    levelRewards = [
      { level: 1, grants: [{ type: "professionChoice", options: [WARD, KNIT] }] },
    ];
    const progression = { level: 4, claimedLevel: 1 };
    await expect(
      character({ spells: [BOLT, GLOW, FIREBALL, WARD], progression }).validate(),
    ).resolves.not.toThrow();
    await expect(
      character({
        spells: [BOLT, GLOW, FIREBALL, WARD, KNIT],
        progression,
      }).validate(),
    ).rejects.toMatchObject({
      message: "Too many spells: 4 chosen for 3 slots",
    });
  });

  it("gives no free grants to a classless character", async () => {
    levelRewards = [{ level: 1, grants: [{ type: "auto", trait: BRACE }] }];
    await expect(
      character({
        mode: "classless",
        traits: [PATH, PATH_TWO, GRIT, BRACE],
        progression: { level: 1, claimedLevel: 1 },
      }).validate(),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("ignores a claimedLevel ahead of the level", async () => {
    levelRewards = [{ level: 10, grants: [{ type: "auto", trait: CAPSTONE }] }];
    await expect(
      character({
        traits: [PATH, CAPSTONE],
        progression: { level: 1, claimedLevel: 10 },
      }).validate(),
    ).rejects.toMatchObject({ message: "Capstone requires level 10" });
  });

  it("lets an automatic grant skip the level and trait checks", async () => {
    levelRewards = [{ level: 2, grants: [{ type: "auto", trait: CAPSTONE }] }];
    await expect(
      character({
        traits: [CAPSTONE],
        progression: { level: 2, claimedLevel: 2 },
      }).validate(),
    ).resolves.not.toThrow();
  });
});

describe("classless characters", () => {
  it("keeps the empty archetype, which the client reads", () => {
    const stored = character({ mode: "classless", archetype: {} }).toObject();
    expect(stored.archetype).toEqual({});
  });
});

// Through the real service: a stored character that already breaks a rule
describe("a stored character that breaks a rule", () => {
  let stored;

  beforeEach(() => {
    stored = Character.hydrate({
      _id: id(500),
      userId: USER,
      identity: { name: "Aria", age: 30 },
      mode: "classed",
      archetype: { profession: PROFESSION },
      progression: {
        level: 1,
        claimedLevel: 0,
        powerSlots: { spells: 3, traits: 3 },
      },
      powers: { spells: [FIREBALL], traits: [] },
    });
    vi.spyOn(Character, "findOne").mockResolvedValue(stored);
    vi.spyOn(Character.prototype, "save").mockImplementation(async function () {
      await this.validate();
      return this;
    });
    vi.spyOn(ActivityLog, "create").mockResolvedValue({});
  });

  // What the form sends: the whole character, through JSON
  const form = () => JSON.parse(JSON.stringify(stored));

  it("can still save a new name, and a cleared field goes away", async () => {
    const result = await updateCharacter(
      id(500),
      { ...form(), identity: { name: "Aria II" } },
      USER,
    );
    expect(result.identity).toEqual({ name: "Aria II" });
    expect(Power.find).not.toHaveBeenCalled();
  });

  it("is refused when the build changes, until the problem is fixed", async () => {
    const changed = form();
    changed.powers.spells.push(BOLT);
    await expect(updateCharacter(id(500), changed, USER)).rejects.toMatchObject({
      message: "Fireball requires level 4",
      status: 400,
    });

    changed.powers.spells = [BOLT];
    const result = await updateCharacter(id(500), changed, USER);
    expect(result.powers.spells.map(String)).toEqual([BOLT]);
  });
});

// Stats are added up by the client, so only current values are stored
describe("character stats", () => {
  it("starts at full HP and MP with no Momentum, and drops calculated stats", () => {
    const character = new Character({
      userId: USER,
      mode: "classed",
      identity: { name: "Maren" },
      stats: { passive: { might: 99 }, resources: { hpMax: 999 } },
    });
    expect(character.toObject().stats).toEqual({ resources: { mom: 0 } });
  });
});
