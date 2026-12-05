import { describe, it, expect } from "vitest";
import Article from "./article.model.js";

// Schema rules, checked with validate() and no database
const valid = {
  title: "Patch notes",
  synopsis: "What changed this week.",
  body: "Lots.",
  author: "6a580c1ec136c681a00e62c5",
};

describe("Article schema", () => {
  it("accepts a complete article and starts it as a draft with no tags", async () => {
    const article = new Article(valid);

    await expect(article.validate()).resolves.toBeUndefined();
    expect(article.status).toBe("draft");
    expect(article.tags).toEqual([]);
  });

  it("requires title, synopsis, body and author", async () => {
    const error = await new Article({}).validate().catch((e) => e);

    expect(error.name).toBe("ValidationError");
    expect(Object.keys(error.errors).sort()).toEqual([
      "author",
      "body",
      "synopsis",
      "title",
    ]);
  });

  it("refuses a title or synopsis over its length cap", async () => {
    const error = await new Article({
      ...valid,
      title: "x".repeat(151),
      synopsis: "x".repeat(301),
    })
      .validate()
      .catch((e) => e);

    expect(Object.keys(error.errors).sort()).toEqual(["synopsis", "title"]);
  });

  it("refuses a status other than draft or published", async () => {
    const error = await new Article({ ...valid, status: "archived" })
      .validate()
      .catch((e) => e);

    expect(Object.keys(error.errors)).toEqual(["status"]);
  });

  it("lowercases and trims tags, and refuses more than 10", async () => {
    const article = new Article({ ...valid, tags: [" Lore ", "NEWS"] });
    expect(article.tags).toEqual(["lore", "news"]);

    const error = await new Article({ ...valid, tags: Array(11).fill("a") })
      .validate()
      .catch((e) => e);
    expect(error.errors.tags.message).toBe(
      "An article can have at most 10 tags",
    );
  });
});
