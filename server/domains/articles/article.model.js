import mongoose from "mongoose";

const ArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    // The blurb on the article card and above the body
    synopsis: { type: String, required: true, trim: true, maxlength: 300 },
    // The cap keeps one article from filling the database; well above any
    // real article and below express.json's 100 KB body limit
    body: { type: String, required: true, trim: true, maxlength: 50000 },
    // The logged-in editor who created it. Set by the service on create and
    // never taken from the request body, so it can't be forged or left blank
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Drafts are visible only to editors; the public list shows published only
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    // Free-form labels for filtering (lore, rules, news, ...). Stored
    // lowercased so "Lore" and "lore" are the same tag
    tags: {
      type: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
      default: [],
      validate: {
        validator: (tags) => tags.length <= 10,
        message: "An article can have at most 10 tags",
      },
    },
  },
  { timestamps: true },
);

export default mongoose.model("Article", ArticleSchema);
