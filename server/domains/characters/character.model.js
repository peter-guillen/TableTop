import mongoose, { Schema } from "mongoose";
import {
  SKILLS,
  MAX_LEVEL,
  POWER_LEVEL_UNLOCKS,
  BASE_POWER_SLOTS,
  SKILL_RANK_CAPS,
  TECHNIQUE_PICKS,
  CLASSLESS_SKILL_RANKS,
  MAX_ACCESSORIES,
} from "../../shared/constants/constants.js";
import Item from "../items/item.model.js";
import Power from "../powers/power.model.js";
import Background from "../backgrounds/background.model.js";
import Species from "../species/species.model.js";
import Profession from "../professions/profession.model.js";

const characterSchema = new Schema(
  {
    // Indexed: every character query is scoped to its owner
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    identity: {
      name: { type: String, required: true, trim: true },
      age: Number,
      subjectPronoun: String,
      objectPronoun: String,
      portrait: String,
    },

    origin: {
      species: { type: Schema.Types.ObjectId, ref: "Species" },
      background: { type: Schema.Types.ObjectId, ref: "Background" },
    },

    mode: { type: String, enum: ["classed", "classless"], required: true },

    archetype: {
      profession: { type: Schema.Types.ObjectId, ref: "Profession" },
    },

    progression: {
      level: { type: Number, default: 1, min: 1, max: MAX_LEVEL },
      // Highest level whose rewards have been applied; below `level` means rewards are pending
      claimedLevel: { type: Number, default: 0, min: 0, max: MAX_LEVEL },
      powerSlots: {
        spells: { type: Number, default: BASE_POWER_SLOTS, min: 0 },
        traits: { type: Number, default: BASE_POWER_SLOTS, min: 0 },
      },
    },

    // Only what changes during play. Every other stat, the maximums included, is
    // added up by the client from the class, species, background, claimed levels
    // and gear (client/src/features/characters/characterStats.ts).
    stats: {
      resources: {
        // Missing means full, so a new character starts at its maximum
        hp: { type: Number, min: 0 },
        mp: { type: Number, min: 0 },
        mom: { type: Number, default: 0, min: 0 },
      },
    },

    // Active conditions. A condition never stacks with itself
    conditions: {
      type: [{ type: Schema.Types.ObjectId, ref: "Condition" }],
      validate: {
        validator: (ids) => new Set(ids.map(String)).size === ids.length,
        message: "A condition can only be listed once",
      },
    },

    inventory: [
      {
        item: { type: Schema.Types.ObjectId, ref: "Item", required: true },
        quantity: { type: Number, default: 1, min: 1 },
        // The techniques picked for this weapon. They stay with it, so each
        // weapon has its own (decided 2026-12-31)
        techniques: [{ type: Schema.Types.ObjectId, ref: "Power" }],
      },
    ],

    equipment: {
      weapons: {
        mainHand: { type: Schema.Types.ObjectId, ref: "Item", default: null },
        offHand: { type: Schema.Types.ObjectId, ref: "Item", default: null },
      },
      armor: { type: Schema.Types.ObjectId, ref: "Item", default: null },
      accessories: [{ type: Schema.Types.ObjectId, ref: "Item" }],
    },

    powers: {
      spells: [{ type: Schema.Types.ObjectId, ref: "Power" }],
      traits: [{ type: Schema.Types.ObjectId, ref: "Power" }],
    },

    // Only the ranks the player spent. Ranks from the class and background are
    // added by getCharacterSkills in the client and by the check below.
    skillRanks: [
      {
        _id: false,
        skill: { type: String, enum: Object.values(SKILLS), required: true },
        ranks: {
          type: Number,
          required: true,
          min: 1,
          validate: {
            validator: Number.isInteger,
            message: "Skill ranks must be whole numbers",
          },
        },
      },
    ],
  },
  // minimize: false keeps empty sections. By default Mongoose drops them on
  // save, and a classless character has an empty archetype, which the client
  // reads.
  { timestamps: true, minimize: false },
);

// Gear rules: a character wears only what it carries, and at most
// MAX_ACCESSORIES accessories. Like the rules below, they run only when the gear
// changes, so a character saved before them can still be renamed.
characterSchema.pre("validate", function () {
  if (
    !this.isNew &&
    !this.isModified("inventory") &&
    !this.isModified("equipment")
  ) {
    return;
  }

  const accessories = this.equipment?.accessories ?? [];
  if (accessories.length > MAX_ACCESSORIES) {
    throw Object.assign(
      new Error(
        `Too many accessories: ${accessories.length} equipped, ${MAX_ACCESSORIES} allowed`,
      ),
      { status: 400 },
    );
  }

  const carried = this.inventory.map((entry) => String(entry.item));
  const equipped = [
    this.equipment?.weapons?.mainHand,
    this.equipment?.weapons?.offHand,
    this.equipment?.armor,
    ...accessories,
  ].filter(Boolean);
  if (equipped.some((id) => !carried.includes(String(id)))) {
    throw Object.assign(
      new Error("Equipped items must be in the character's inventory"),
      { status: 400 },
    );
  }
});

// Technique picks: a weapon's picks are techniques it offers (they share a
// property) that the character's level unlocks. One weapon, or the two in hand
// together, can have TECHNIQUE_PICKS of them for the level. Techniques that are
// free to use or taught by a trait are available without a pick, so they don't
// count. Techniques and weapons deleted from the library are ignored, like
// powers below.
characterSchema.pre("validate", async function () {
  if (
    !this.isNew &&
    !this.isModified("inventory") &&
    !this.isModified("equipment") &&
    !this.isModified("progression")
  ) {
    return;
  }

  const entries = this.inventory.filter((entry) => entry.techniques.length > 0);
  if (entries.length === 0) return;

  const level = this.progression?.level ?? 1;
  const limit = TECHNIQUE_PICKS[level - 1];
  const weapons = await Item.find({
    _id: { $in: entries.map((entry) => entry.item) },
  })
    .select("name properties")
    .lean();
  const techniques = await Power.find({
    _id: { $in: entries.flatMap((entry) => entry.techniques) },
  })
    .select("name kind activation.cost recharge requirements")
    .lean();

  const inHand = [
    this.equipment?.weapons?.mainHand,
    this.equipment?.weapons?.offHand,
  ].map(String);
  // A technique picked on both weapons in hand counts once
  const inHandPicks = new Set();
  for (const entry of entries) {
    const weapon = weapons.find((w) => String(w._id) === String(entry.item));
    if (!weapon) continue;

    const picks = new Set();
    for (const id of entry.techniques.map(String)) {
      const technique = techniques.find((t) => String(t._id) === id);
      if (!technique) continue;

      const { properties = [], requiredTraits = [], powerLevel = 1 } =
        technique.requirements ?? {};
      if (
        technique.kind !== "technique" ||
        !properties.some((property) => weapon.properties?.includes(property))
      ) {
        throw Object.assign(
          new Error(`${weapon.name} can't use ${technique.name}`),
          { status: 400 },
        );
      }
      if (POWER_LEVEL_UNLOCKS[powerLevel] > level) {
        throw Object.assign(
          new Error(
            `${technique.name} requires level ${POWER_LEVEL_UNLOCKS[powerLevel]}`,
          ),
          { status: 400 },
        );
      }
      const isBasic =
        !technique.activation?.cost &&
        (technique.recharge ?? "unlimited") === "unlimited";
      if (isBasic || requiredTraits.length > 0) continue;
      picks.add(id);
      if (inHand.includes(String(entry.item))) inHandPicks.add(id);
    }

    const used = Math.max(picks.size, inHandPicks.size);
    if (used > limit) {
      throw Object.assign(
        new Error(
          `Too many techniques: ${used} picked, ${limit} allowed at level ${level}`,
        ),
        { status: 400 },
      );
    }
  }
});

// Game rules for a character's powers and skills (ROADMAP item 21). They live here, not in
// the service, so create and update share one copy:
// - each power is in the list for its kind (spells / traits)
// - the character's level reaches the one that unlocks the power's level
//   (POWER_LEVEL_UNLOCKS)
// - the character has every trait in the power's requiredTraits
// - the powers in a list fit its powerSlots
// - the skill ranks spent fit the ones available, and no skill is over the cap
//   for the level
// What the profession grants at levels already claimed is free: it uses no
// slot. Automatic grants also skip the level and trait checks, because the
// profession itself decides when they arrive. Traits from the species and
// background are free too. They aren't saved on the character, but they count
// as traits it has.
// Runs only when the build changes, so a character that already breaks a rule
// can still save a new name or current HP.
// Rule errors carry status 400 so the error handler in app.js sends their
// message (a plain Error would be a 500 "Something went wrong")
characterSchema.pre("validate", async function () {
  if (
    !this.isNew &&
    !this.isModified("powers") &&
    !this.isModified("progression") &&
    !this.isModified("mode") &&
    !this.isModified("origin") &&
    !this.isModified("skillRanks") &&
    !this.isModified("archetype")
  ) {
    return;
  }

  const spellIds = (this.powers?.spells ?? []).map(String);
  const traitIds = (this.powers?.traits ?? []).map(String);
  const ownedIds = [...spellIds, ...traitIds];
  const skillRanks = this.skillRanks ?? [];
  if (ownedIds.length === 0 && skillRanks.length === 0) return;

  const level = this.progression?.level ?? 1;

  const species = this.origin?.species
    ? await Species.findById(this.origin.species).select("traits").lean()
    : null;
  const background = this.origin?.background
    ? await Background.findById(this.origin.background)
        .select("traits skillProficiencies")
        .lean()
    : null;
  const originIds = [
    ...(species?.traits ?? []),
    ...(background?.traits ?? []),
  ].map(String);

  // Powers deleted from the library aren't found, so they're ignored here: the
  // builder can't show them, and the player couldn't remove them. populate()
  // drops deleted required traits the same way.
  const powers = await Power.find({
    _id: { $in: [...ownedIds, ...originIds] },
  })
    .select("name kind requirements bonusSkillRanks")
    .populate("requirements.requiredTraits", "name")
    .lean();
  const powersById = new Map(powers.map((p) => [String(p._id), p]));

  const autoIds = new Set();
  const choiceIds = new Set();
  // A trait picked before its species or background granted it is free as well
  const freeIds = new Set(originIds);
  let classSkills = [];
  if (this.mode === "classed" && this.archetype?.profession) {
    const profession = await Profession.findById(this.archetype.profession)
      .select("levelRewards skillProficiencies")
      .lean();
    classSkills = profession?.skillProficiencies ?? [];
    // claimedLevel can't run ahead of level, or a level 1 character could
    // claim level 10 grants
    const claimedLevel = Math.min(this.progression?.claimedLevel ?? 0, level);
    const grants = (profession?.levelRewards ?? [])
      .filter((reward) => reward.level <= claimedLevel)
      .flatMap((reward) => reward.grants ?? []);

    for (const grant of grants) {
      if (grant.type === "auto" && grant.trait) {
        autoIds.add(String(grant.trait));
        freeIds.add(String(grant.trait));
      }
    }
    // A class choice makes one of its options free, not all of them. With
    // several owned it's the one with the highest power level, since that one
    // may only be allowed because the class offered it
    for (const grant of grants) {
      if (grant.type !== "professionChoice") continue;
      const [chosen] = (grant.options ?? [])
        .map(String)
        .filter((id) => ownedIds.includes(id) && !freeIds.has(id))
        .sort(
          (a, b) =>
            (powersById.get(b)?.requirements?.powerLevel ?? 1) -
            (powersById.get(a)?.requirements?.powerLevel ?? 1),
        );
      if (chosen) {
        freeIds.add(chosen);
        choiceIds.add(chosen);
      }
    }
  }

  for (const [group, kind, ids] of [
    ["spells", "spell", spellIds],
    ["traits", "trait", traitIds],
  ]) {
    let used = 0;
    for (const id of ids) {
      const power = powersById.get(id);
      if (!power) continue;

      if (power.kind !== kind) {
        throw Object.assign(
          new Error(`${power.name} is a ${power.kind}, so it can't go in ${group}`),
          { status: 400 },
        );
      }

      if (!freeIds.has(id)) used += 1;
      if (autoIds.has(id)) continue;

      const unlockLevel =
        POWER_LEVEL_UNLOCKS[power.requirements?.powerLevel ?? 1];
      // The class can offer a choice before the level that unlocks it. Its
      // required traits still apply
      if (unlockLevel > level && !choiceIds.has(id)) {
        throw Object.assign(
          new Error(`${power.name} requires level ${unlockLevel}`),
          { status: 400 },
        );
      }

      const missing = (power.requirements?.requiredTraits ?? []).filter(
        (trait) =>
          !traitIds.includes(String(trait._id)) &&
          !originIds.includes(String(trait._id)),
      );
      if (missing.length > 0) {
        throw Object.assign(
          new Error(
            `${power.name} requires ${missing.map((t) => t.name).join(" and ")}`,
          ),
          { status: 400 },
        );
      }
    }

    const slots = this.progression?.powerSlots?.[group] ?? BASE_POWER_SLOTS;
    if (used > slots) {
      throw Object.assign(
        new Error(`Too many ${group}: ${used} chosen for ${slots} slots`),
        { status: 400 },
      );
    }
  }

  // One rank per level, plus the classless extra and what traits add
  const available =
    level +
    (this.mode === "classless" ? CLASSLESS_SKILL_RANKS : 0) +
    powers.reduce((sum, power) => sum + (power.bonusSkillRanks ?? 0), 0);
  const spent = skillRanks.reduce((sum, { ranks }) => sum + ranks, 0);
  if (spent > available) {
    throw Object.assign(
      new Error(`Too many skill ranks: ${spent} spent, ${available} available`),
      { status: 400 },
    );
  }

  const cap = SKILL_RANK_CAPS[level - 1];
  for (const { skill } of skillRanks) {
    const total =
      (classSkills.includes(skill) ? 1 : 0) +
      (background?.skillProficiencies?.includes(skill) ? 1 : 0) +
      skillRanks
        .filter((entry) => entry.skill === skill)
        .reduce((sum, { ranks }) => sum + ranks, 0);
    if (total > cap) {
      throw Object.assign(
        new Error(`${skill} can't go above rank ${cap} at level ${level}`),
        { status: 400 },
      );
    }
  }
});

export default mongoose.model("Character", characterSchema);
