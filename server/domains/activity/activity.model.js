import mongoose from "mongoose";

const ActivityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    target: {
      type: String, // "Spell", "Weapon", "Armor", etc.
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
    },
    metadata: {
      before: { type: mongoose.Schema.Types.Mixed, default: null },
      after: { type: mongoose.Schema.Types.Mixed, default: null },
    },
  },
  { timestamps: true }, // adds createdAt and updatedAt
);

// The activity page lists the newest entries first. _id breaks ties between
// entries saved at the same moment, so paging never repeats or skips one
ActivityLogSchema.index({ createdAt: -1, _id: -1 });

export default mongoose.model("ActivityLog", ActivityLogSchema);
