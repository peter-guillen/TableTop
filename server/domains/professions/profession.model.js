import mongoose from "mongoose";
import {
  PROPERTIES,
  ARMOR,
  SKILLS,
  STATS,
  POWER_GROUPS,
} from "../../shared/constants/constants.js";

const GrantSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["auto", "professionChoice", "playerChoice"],
    required: true,
  },
  trait: { type: mongoose.Schema.Types.ObjectId, ref: "Power" }, // Granted automatically at level
  options: [{ type: mongoose.Schema.Types.ObjectId, ref: "Power" }], // Profession choice at level
});

const LevelRewardSchema = new mongoose.Schema({
  level: { type: Number, required: true },
  grants: [GrantSchema],
  statIncreases: [
    {
      stat: { type: String, enum: Object.values(STATS), required: true },
      value: { type: Number, required: true },
    },
  ],
  slotIncreases: [
    {
      group: { type: String, enum: POWER_GROUPS, required: true },
      value: { type: Number, required: true },
    },
  ],
});

const ProfessionSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: String,
  statModifiers: [
    {
      stat: { type: String, enum: STATS },
      value: Number,
      durationType: String,
      duration: Number,
      target: String,
      description: String,
    },
  ],
  armorProficiencies: [{ type: String, enum: ARMOR }],
  weaponProficiencies: [{ type: String, enum: Object.values(PROPERTIES) }],
  skillProficiencies: [{ type: String, enum: SKILLS }],
  startingItems: [
    {
      item: { type: mongoose.Schema.Types.ObjectId, ref: "Item" },
      quantity: { type: Number, default: 1 },
    },
  ],
  levelRewards: [LevelRewardSchema],
});

// Each level's grants must match their type:
// auto             → a trait, no options
// professionChoice → 2+ options, no trait
// playerChoice     → neither (the player picks any power)
// Rule errors carry status 400 so the error handler in app.js sends their
// message (a plain Error would be a 500 "Something went wrong")
ProfessionSchema.pre("validate", function () {
  for (const reward of this.levelRewards ?? []) {
    for (const grant of reward.grants ?? []) {
      const where = `Level ${reward.level}`;
      const optionCount = grant.options?.length ?? 0;

      if (grant.type === "auto") {
        if (!grant.trait) {
          throw Object.assign(
            new Error(`${where}: an automatic grant needs a trait`),
            { status: 400 },
          );
        }
        if (optionCount > 0) {
          throw Object.assign(
            new Error(`${where}: an automatic grant can't have options`),
            { status: 400 },
          );
        }
      }

      if (grant.type === "professionChoice") {
        if (optionCount < 2) {
          throw Object.assign(
            new Error(`${where}: a profession choice needs at least 2 options`),
            { status: 400 },
          );
        }
        if (grant.trait) {
          throw Object.assign(
            new Error(`${where}: a profession choice can't have a trait`),
            { status: 400 },
          );
        }
      }

      if (grant.type === "playerChoice" && (grant.trait || optionCount > 0)) {
        throw Object.assign(
          new Error(`${where}: a free pick can't have a trait or options`),
          { status: 400 },
        );
      }
    }
  }
});

export default mongoose.model("Profession", ProfessionSchema);
