import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import Character from "./character.model.js";
import { updateCharacter } from "./character.service.js";
import Item from "../items/item.model.js";
import Power from "../powers/power.model.js";
import Profession from "../professions/profession.model.js";
import Species from "../species/species.model.js";
import Background from "../backgrounds/background.model.js";
import ActivityLog from "../activity/activity.model.js";

// The pre("validate") power rules (ROADMAP item 21). Real Character model; the
// Power and Profession reads are replaced with the records below.

const id = (n) => String(n).padStart(24, "0");
const USER = id(900);
const PROFESSION = id(901);

const BOLT = id(1);
const WARD = id(2);
const KNIT = id(3);
const FIREBALL = id(4); // power level 3: unlocks at level 5
const GLOW = id(5);
const BRACE = id(11);
const PATH = id(12);
const PATH_TWO = id(13);
const PATH_GRANT = id(14); // needs PATH
const GRIT = id(15);
const CAPSTONE = id(16); // power level 5 (level 9), needs PATH
const VERSATILE = id(17); // 1 extra skill rank
const CLEAVE = id(21);
const SPECIES = id(902);
const BACKGROUND = id(903);
const DELETED = id(99);

const library = [
  { _id: BOLT, name: "Bolt", kind: "spell" },
  { _id: WARD, name: "Ward", kind: "spell" },
  { _id: KNIT, name: "Knit Flesh", kind: "spell" },
  { _id: GLOW, name: "Glow", kind: "spell" },
  { _id: FIREBALL, name: "Fireball", kind: "spell", requirements: { powerLevel: 3 } },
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
      powerLevel: 5,
      requiredTraits: [{ _id: PATH, name: "Path One" }],
    },
  },
  { _id: VERSATILE, name: "Versatile", kind: "trait", bonusSkillRanks: 1 },
  { _id: CLEAVE, name: "Cleave", kind: "technique" },
];

let levelRewards;
let speciesTraits;

beforeEach(() => {
  levelRewards = [];
  speciesTraits = [];
  vi.spyOn(Power, "find").mockImplementation((query) => ({
    select: () => ({
      populate: () => ({
        lean: async () =>
          library.filter((p) => query._id.$in.includes(p._id)),
      }),
    }),
  }));
  vi.spyOn(Profession, "findById").mockImplementation(() => ({
    select: () => ({
      lean: async () => ({ levelRewards, skillProficiencies: ["arcana"] }),
    }),
  }));
  vi.spyOn(Species, "findById").mockImplementation(() => ({
    select: () => ({ lean: async () => ({ traits: speciesTraits }) }),
  }));
  vi.spyOn(Background, "findById").mockImplementation(() => ({
    select: () => ({
      lean: async () => ({ traits: [], skillProficiencies: ["arcana", "history"] }),
    }),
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
      character({ spells: [FIREBALL], progression: { level: 4 } }).validate(),
    ).rejects.toMatchObject({
      message: "Fireball requires level 5",
      status: 400,
    });
    await expect(
      character({ spells: [FIREBALL], progression: { level: 5 } }).validate(),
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
    const progression = { level: 5, claimedLevel: 1 };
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
    ).rejects.toMatchObject({ message: "Capstone requires level 9" });
  });

  it("lets one option of a class choice skip the level check", async () => {
    levelRewards = [
      { level: 4, grants: [{ type: "professionChoice", options: [BOLT, FIREBALL] }] },
    ];
    const progression = { level: 4, claimedLevel: 4 };

    await expect(
      character({ spells: [FIREBALL], progression }).validate(),
    ).resolves.not.toThrow();
    // Bolt was picked with a slot, so Fireball is still the class choice
    await expect(
      character({ spells: [BOLT, FIREBALL], progression }).validate(),
    ).resolves.not.toThrow();
    // Not before the level that offers it is claimed
    await expect(
      character({
        spells: [FIREBALL],
        progression: { level: 4, claimedLevel: 3 },
      }).validate(),
    ).rejects.toMatchObject({ message: "Fireball requires level 5" });
  });

  it("still needs a class choice's required traits, and refuses a second early option", async () => {
    levelRewards = [
      {
        level: 1,
        grants: [{ type: "professionChoice", options: [CAPSTONE, FIREBALL] }],
      },
    ];
    const progression = { level: 1, claimedLevel: 1 };

    await expect(
      character({ traits: [CAPSTONE], progression }).validate(),
    ).rejects.toMatchObject({ message: "Capstone requires Path One" });
    await expect(
      character({ traits: [PATH, CAPSTONE], progression }).validate(),
    ).resolves.not.toThrow();
    await expect(
      character({
        spells: [FIREBALL],
        traits: [PATH, CAPSTONE],
        progression,
      }).validate(),
    ).rejects.toMatchObject({ message: "Fireball requires level 5" });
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

describe("origin traits", () => {
  const origin = { species: SPECIES };

  it("count as traits the character has, without being picked", async () => {
    speciesTraits = [PATH];
    await expect(
      character({ origin, traits: [PATH_GRANT] }).validate(),
    ).resolves.not.toThrow();
  });

  it("use no slot when they were also picked", async () => {
    speciesTraits = [BRACE];
    const traits = [PATH, PATH_TWO, GRIT, BRACE];
    await expect(
      character({ origin, traits }).validate(),
    ).resolves.not.toThrow();
    await expect(character({ traits }).validate()).rejects.toMatchObject({
      message: "Too many traits: 4 chosen for 3 slots",
    });
  });
});

describe("skill ranks", () => {
  const origin = { species: SPECIES, background: BACKGROUND };

  it("gives one rank per level", async () => {
    const skillRanks = [{ skill: "stealth", ranks: 2 }];
    await expect(
      character({ skillRanks, progression: { level: 1 } }).validate(),
    ).rejects.toMatchObject({
      message: "Too many skill ranks: 2 spent, 1 available",
      status: 400,
    });
    await expect(
      character({ skillRanks, progression: { level: 2 } }).validate(),
    ).resolves.not.toThrow();
  });

  it("adds ranks from a trait and for classless characters", async () => {
    speciesTraits = [VERSATILE];
    await expect(
      character({
        origin,
        skillRanks: [{ skill: "stealth", ranks: 2 }],
      }).validate(),
    ).resolves.not.toThrow();
    await expect(
      character({
        mode: "classless",
        archetype: {},
        skillRanks: [
          { skill: "stealth", ranks: 2 },
          { skill: "nature", ranks: 1 },
        ],
      }).validate(),
    ).resolves.not.toThrow();
  });

  it("counts class and background ranks toward the cap", async () => {
    // arcana is already at 2, from the class and the background
    await expect(
      character({ origin, skillRanks: [{ skill: "arcana", ranks: 1 }] }).validate(),
    ).rejects.toMatchObject({
      message: "arcana can't go above rank 2 at level 1",
      status: 400,
    });
    await expect(
      character({ origin, skillRanks: [{ skill: "history", ranks: 1 }] }).validate(),
    ).resolves.not.toThrow();
  });

  it("can't get around the cap by listing a skill twice", async () => {
    await expect(
      character({
        progression: { level: 3 },
        skillRanks: [
          { skill: "stealth", ranks: 2 },
          { skill: "stealth", ranks: 1 },
        ],
      }).validate(),
    ).rejects.toMatchObject({ message: "stealth can't go above rank 2 at level 3" });
  });

  it("refuses an unknown skill or part of a rank", async () => {
    await expect(
      character({ skillRanks: [{ skill: "juggling", ranks: 1 }] }).validate(),
    ).rejects.toMatchObject({ name: "ValidationError" });
    await expect(
      character({ skillRanks: [{ skill: "stealth", ranks: 0.5 }] }).validate(),
    ).rejects.toMatchObject({ name: "ValidationError" });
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
      message: "Fireball requires level 5",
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

describe("gear", () => {
  const SWORD = id(801);
  const RINGS = [id(802), id(803), id(804)];
  const carry = (...items) => items.map((item) => ({ item, quantity: 1 }));

  it("equips what the character carries", async () => {
    await expect(
      character({
        inventory: carry(SWORD, ...RINGS),
        equipment: {
          weapons: { mainHand: SWORD, offHand: SWORD },
          accessories: RINGS.slice(0, 2),
        },
      }).validate(),
    ).resolves.not.toThrow();
  });

  it.each([
    ["weapon", { weapons: { mainHand: SWORD } }],
    ["off-hand weapon", { weapons: { offHand: SWORD } }],
    ["armor", { armor: SWORD }],
    ["accessory", { accessories: [SWORD] }],
  ])("refuses an %s that isn't carried", async (_slot, equipment) => {
    await expect(character({ equipment }).validate()).rejects.toMatchObject({
      message: "Equipped items must be in the character's inventory",
      status: 400,
    });
  });

  it("refuses a third accessory", async () => {
    await expect(
      character({
        inventory: carry(...RINGS),
        equipment: { accessories: RINGS },
      }).validate(),
    ).rejects.toMatchObject({
      message: "Too many accessories: 3 equipped, 2 allowed",
      status: 400,
    });
  });

  it("lets a character saved with uncarried gear be renamed", async () => {
    const saved = Character.hydrate({
      _id: id(850),
      userId: id(900),
      identity: { name: "Old" },
      mode: "classed",
      inventory: [],
      equipment: { weapons: { mainHand: SWORD } },
    });
    saved.set("identity.name", "New");
    await expect(saved.validate()).resolves.not.toThrow();
    saved.set("equipment.armor", RINGS[0]);
    await expect(saved.validate()).rejects.toMatchObject({ status: 400 });
  });
});

describe("technique picks", () => {
  const SWORD = id(811);
  const DAGGER = id(812);
  const technique = (n, name, rest = {}) => ({
    _id: id(n),
    name,
    kind: "technique",
    activation: { cost: 2 },
    recharge: "unlimited",
    ...rest,
    requirements: { properties: ["bladed"], ...rest.requirements },
  });
  const [CUT, SPLIT, REND] = [id(821), id(822), id(823)];
  const SLASH = id(824); // free, so no pick is needed
  const EXECUTE = id(825); // no cost, but a recharge; level 7
  const STAB = id(826); // light weapons only
  const TAUGHT = id(827);
  const techniques = [
    technique(821, "Cut"),
    technique(822, "Split"),
    technique(823, "Rend"),
    technique(824, "Slash", { activation: { cost: 0 } }),
    technique(825, "Execute", {
      activation: { cost: 0 },
      recharge: "short_rest",
      requirements: { powerLevel: 4 },
    }),
    technique(826, "Stab", { requirements: { properties: ["light"] } }),
    technique(827, "Taught", { requirements: { requiredTraits: [PATH] } }),
    { _id: BOLT, name: "Bolt", kind: "spell" },
  ];
  const armed = (inventory, weapons, level = 1) =>
    character({
      inventory: inventory.map(([item, ...picks]) => ({
        item,
        techniques: picks,
      })),
      equipment: { weapons },
      progression: { level },
    }).validate();

  beforeEach(() => {
    Power.find.mockImplementation((query) => ({
      select: () => ({
        lean: async () =>
          techniques.filter((t) =>
            query._id.$in.map(String).includes(t._id),
          ),
      }),
    }));
    vi.spyOn(Item, "find").mockImplementation(() => ({
      select: () => ({
        lean: async () => [
          { _id: SWORD, name: "Sword", properties: ["bladed"] },
          { _id: DAGGER, name: "Dagger", properties: ["bladed", "light"] },
        ],
      }),
    }));
  });

  it("allows two at level 1 and one more at level 3", async () => {
    const hands = { mainHand: SWORD };
    await expect(armed([[SWORD, CUT, SPLIT]], hands)).resolves.not.toThrow();
    await expect(armed([[SWORD, CUT, SPLIT, REND]], hands)).rejects.toMatchObject(
      {
        message: "Too many techniques: 3 picked, 2 allowed at level 1",
        status: 400,
      },
    );
    await expect(
      armed([[SWORD, CUT, SPLIT, REND]], hands, 3),
    ).resolves.not.toThrow();
  });

  it("shares the limit between two weapons in hand, in either order", async () => {
    const hands = { mainHand: SWORD, offHand: DAGGER };
    for (const inventory of [
      [[SWORD, CUT], [DAGGER, SPLIT, STAB]],
      [[DAGGER, SPLIT, STAB], [SWORD, CUT]],
    ]) {
      await expect(armed(inventory, hands)).rejects.toMatchObject({
        message: "Too many techniques: 3 picked, 2 allowed at level 1",
      });
      // A weapon in the backpack keeps its own picks
      await expect(armed(inventory, { mainHand: SWORD })).resolves.not.toThrow();
    }
    // The same technique on both counts once
    await expect(
      armed([[SWORD, CUT, SPLIT], [DAGGER, CUT, SPLIT]], hands),
    ).resolves.not.toThrow();
  });

  it("limits a weapon that isn't in hand too", async () => {
    await expect(
      armed([[SWORD, CUT, SPLIT, REND]], {}),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("doesn't count free or trait-taught techniques, or deleted ones", async () => {
    await expect(
      armed([[SWORD, CUT, SPLIT, SLASH, TAUGHT, DELETED]], { mainHand: SWORD }),
    ).resolves.not.toThrow();
  });

  it.each([
    ["one the weapon can't use", STAB, "Sword can't use Stab"],
    ["a spell", BOLT, "Sword can't use Bolt"],
    ["one above the level", EXECUTE, "Execute requires level 7"],
  ])("refuses %s", async (_case, pick, message) => {
    await expect(
      armed([[SWORD, pick]], { mainHand: SWORD }),
    ).rejects.toMatchObject({ message, status: 400 });
  });
});

describe("conditions", () => {
  it("can each be active only once", async () => {
    const [prone, stunned] = [id(701), id(702)];
    await expect(
      character({ conditions: [prone, stunned] }).validate(),
    ).resolves.not.toThrow();
    await expect(
      character({ conditions: [prone, prone] }).validate(),
    ).rejects.toThrow("A condition can only be listed once");
  });
});
