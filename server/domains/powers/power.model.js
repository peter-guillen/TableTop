import mongoose from "mongoose";
import {
  STATS,
  OFFENSIVE_STATS, // enum array
  DAMAGE_TYPES,
  EFFECT_TYPES,
  SPELL_SCHOOLS,
  TRAIT_DISCIPLINES,
} from "../../shared/constants/constants.js";

const PowerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    kind: {
      type: String,
      enum: ["spell", "technique", "trait"],
      required: true,
    },
    description: { type: String, required: true },

    // Spell-only
    school: {
      type: String,
      enum: Object.values(SPELL_SCHOOLS),
    },

    // Trait-only, and optional: a trait that fits no discipline has none
    discipline: {
      type: String,
      enum: Object.values(TRAIT_DISCIPLINES),
    },

    // Trait-only
    grantedPowers: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Power", default: [] },
    ],

    // Trait-only: extra skill ranks a character with this trait can spend
    bonusSkillRanks: { type: Number, min: 0 },

    targeting: {
      targetCategory: { type: String, enum: ["creature", "object", "point"] },
      targetCount: { type: Number, default: 1 },
      range: Number,
      shape: {
        type: String,
        enum: ["sphere", "cone", "line", "cube", "wall", "cylinder"],
      },
      size: Number,
    },

    effectType: {
      type: String,
      enum: Object.values(EFFECT_TYPES),
    },

    healthEffects: [
      {
        direction: { type: String, enum: ["damage", "healing"] },
        damageType: { type: String, enum: Object.values(DAMAGE_TYPES) },
        diceSize: Number,
        diceCount: Number,
        flat: Number,
        persistent: { type: Boolean, default: false },
        durationType: {
          type: String,
          enum: ["turns", "until_broken", "permanent"],
        },
        duration: Number,
      },
    ],

    statModifiers: [
      {
        stat: { type: String, enum: Object.values(STATS), required: true },
        value: { type: Number, required: true },
        durationType: {
          type: String,
          enum: ["turns", "until_broken", "permanent"],
        },
        duration: Number,
        target: String,
        description: String,
      },
    ],

    conditions: [
      {
        condition: { type: mongoose.Schema.Types.ObjectId, ref: "Condition" },
        durationType: {
          type: String,
          enum: ["turns", "until_broken", "permanent"],
        },
        duration: Number,
      },
    ],

    activation: {
      action: {
        type: String,
        enum: ["major_action", "minor_action", "reaction"],
      },
      ritual: { type: Boolean, default: false },
      concentration: { type: Boolean, default: false },
      channel: { type: Boolean, default: false },
      castTime: { type: Number, default: 0 },
      duration: Number,
      resource: { type: String, enum: ["hp", "mp"] },
      cost: Number,
    },

    recharge: {
      type: String,
      enum: ["unlimited", "short_rest", "long_rest", "daily"],
      default: "unlimited",
    },

    offensiveStat: { type: String, enum: OFFENSIVE_STATS },

    requirements: {
      // 1-5. POWER_LEVEL_UNLOCKS gives the character level that unlocks it
      powerLevel: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
        validate: {
          validator: Number.isInteger,
          message: "Power level must be a whole number",
        },
      },
      requiredTraits: [
        { type: mongoose.Schema.Types.ObjectId, ref: "Power", default: [] },
      ],
      properties: { type: [String], default: [] },
    },
  },
  { timestamps: true },
);

// Rule errors carry status 400 so the error handler in app.js sends their
// message (a plain Error would be a 500 "Something went wrong")
PowerSchema.pre("validate", function () {
  if (this.kind !== "spell" && this.school) {
    throw Object.assign(
      new Error(`${this.kind} documents cannot declare a school`),
      { status: 400 },
    );
  }
  if (this.kind === "spell" && !this.school) {
    throw Object.assign(
      new Error("Spell documents require a school"),
      { status: 400 },
    );
  }
  if (
    this.kind === "technique" &&
    (!this.requirements?.properties ||
      this.requirements.properties.length === 0)
  ) {
    throw Object.assign(
      new Error("Technique documents require at least one weapon tag"),
      { status: 400 },
    );
  }
  if (this.kind !== "technique" && this.requirements?.properties?.length > 0) {
    throw Object.assign(
      new Error(`${this.kind} documents cannot declare properties`),
      { status: 400 },
    );
  }
  if (this.kind !== "trait" && this.discipline) {
    throw Object.assign(
      new Error(`${this.kind} documents cannot declare a discipline`),
      { status: 400 },
    );
  }
  if (this.kind !== "trait" && this.grantedPowers?.length > 0) {
    throw Object.assign(
      new Error(`${this.kind} documents cannot declare grantedPowers`),
      { status: 400 },
    );
  }
  if (this.kind !== "trait" && this.bonusSkillRanks > 0) {
    throw Object.assign(
      new Error(`${this.kind} documents cannot declare bonusSkillRanks`),
      { status: 400 },
    );
  }
});

export default mongoose.model("Power", PowerSchema);
