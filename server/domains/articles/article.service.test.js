import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./article.model.js", () => ({
  default: {
    find: vi.fn(),
    findOne: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
  },
}));

vi.mock("../../shared/utils/logger.js", () => ({
  logAction: vi.fn(),
}));

import Article from "./article.model.js";
import { logAction } from "../../shared/utils/logger.js";
import {
  getAllArticles,
  getArticleById,
  getAllArticlesForEditors,
  getArticleByIdForEditors,
  createArticle,
  updateArticle,
  deleteArticle,
} from "./article.service.js";

const mockArticle = {
  _id: "article123",
  title: "Patch notes",
  synopsis: "What changed this week.",
  body: "Lots.",
  status: "published",
  tags: ["news"],
  author: { _id: "user456", username: "editor" },
};

const mockUserId = "user456";

// A query that is populated, then made lean: query.populate(...).lean()
const populatedQuery = (result) => {
  const lean = vi.fn().mockResolvedValue(result);
  const populate = vi.fn().mockReturnValue({ lean });
  return { populate, lean };
};

beforeEach(() => vi.clearAllMocks());

describe("getAllArticles", () => {
  it("returns published articles only, with the author's username", async () => {
    const query = populatedQuery([mockArticle]);
    Article.find.mockReturnValue(query);

    const result = await getAllArticles();

    expect(result).toEqual([mockArticle]);
    expect(Article.find).toHaveBeenCalledWith({ status: "published" });
    expect(query.populate).toHaveBeenCalledWith("author", "username");
  });
});

describe("getArticleById", () => {
  it("looks the article up among published articles only", async () => {
    Article.findOne.mockReturnValue(populatedQuery(mockArticle));

    const result = await getArticleById("article123");

    expect(result).toEqual(mockArticle);
    expect(Article.findOne).toHaveBeenCalledWith({
      _id: "article123",
      status: "published",
    });
  });

  it("returns null for a draft or a missing article", async () => {
    Article.findOne.mockReturnValue(populatedQuery(null));

    const result = await getArticleById("draft123");

    expect(result).toBeNull();
  });
});

describe("getAllArticlesForEditors", () => {
  it("returns every article, drafts included", async () => {
    const draft = { ...mockArticle, _id: "draft123", status: "draft" };
    Article.find.mockReturnValue(populatedQuery([mockArticle, draft]));

    const result = await getAllArticlesForEditors();

    expect(result).toEqual([mockArticle, draft]);
    expect(Article.find).toHaveBeenCalledWith({});
  });
});

describe("getArticleByIdForEditors", () => {
  it("finds a draft by id", async () => {
    const draft = { ...mockArticle, status: "draft" };
    Article.findById.mockReturnValue(populatedQuery(draft));

    const result = await getArticleByIdForEditors("article123");

    expect(result).toEqual(draft);
    expect(Article.findById).toHaveBeenCalledWith("article123");
  });
});

describe("createArticle", () => {
  it("sets the author to the logged-in user, logs the action, and returns it", async () => {
    const stored = { ...mockArticle, author: mockUserId };
    const created = { ...stored, toObject: vi.fn().mockReturnValue(stored) };
    Article.create.mockResolvedValue(created);

    const result = await createArticle(
      { title: "Patch notes", synopsis: "S", body: "B" },
      mockUserId,
    );

    expect(Article.create).toHaveBeenCalledWith({
      title: "Patch notes",
      synopsis: "S",
      body: "B",
      author: mockUserId,
    });
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Created Article",
      target: "Article",
      targetId: mockArticle._id,
      metadata: { before: null, after: stored },
    });
    expect(result).toEqual(created);
  });

  it("ignores an author, _id or timestamps sent in the body", async () => {
    Article.create.mockResolvedValue({ _id: "a1", toObject: () => ({}) });

    await createArticle(
      {
        title: "T",
        author: "someoneElse",
        _id: "forged",
        __v: 4,
        createdAt: "2020-01-01",
        updatedAt: "2020-01-01",
      },
      mockUserId,
    );

    expect(Article.create).toHaveBeenCalledWith({
      title: "T",
      author: mockUserId,
    });
  });
});

describe("updateArticle", () => {
  it("updates with validators on, logs before and after, and returns the updated article", async () => {
    const updated = { ...mockArticle, title: "Patch notes v2" };
    Article.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockArticle),
    });
    Article.findByIdAndUpdate.mockReturnValue(populatedQuery(updated));

    const result = await updateArticle(
      "article123",
      { title: "Patch notes v2" },
      mockUserId,
    );

    expect(Article.findByIdAndUpdate).toHaveBeenCalledWith(
      "article123",
      { $set: { title: "Patch notes v2" } },
      { new: true, runValidators: true },
    );
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Updated Article",
      target: "Article",
      targetId: updated._id,
      metadata: { before: mockArticle, after: updated },
    });
    expect(result).toEqual(updated);
  });

  it("keeps the original author and drops the fields the server owns", async () => {
    Article.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockArticle),
    });
    Article.findByIdAndUpdate.mockReturnValue(populatedQuery(mockArticle));

    // The form sends back the whole record it fetched, author populated
    await updateArticle(
      "article123",
      {
        ...mockArticle,
        status: "draft",
        __v: 0,
        createdAt: "2020-01-01",
        updatedAt: "2020-01-01",
      },
      mockUserId,
    );

    const { $set } = Article.findByIdAndUpdate.mock.calls[0][1];
    expect($set).toEqual({
      title: mockArticle.title,
      synopsis: mockArticle.synopsis,
      body: mockArticle.body,
      tags: mockArticle.tags,
      status: "draft",
    });
  });

  it("returns null without updating or logging when the article does not exist", async () => {
    Article.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const result = await updateArticle(
      "nonexistent",
      { title: "Patch notes v2" },
      mockUserId,
    );

    expect(result).toBeNull();
    expect(Article.findByIdAndUpdate).not.toHaveBeenCalled();
    expect(logAction).not.toHaveBeenCalled();
  });
});

describe("deleteArticle", () => {
  it("deletes a article, logs the action, and returns the deleted article", async () => {
    Article.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockArticle),
    });
    Article.findByIdAndDelete.mockResolvedValue();

    const result = await deleteArticle("article123", mockUserId);

    expect(Article.findByIdAndDelete).toHaveBeenCalledWith("article123");
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Deleted Article",
      target: "Article",
      targetId: mockArticle._id,
      metadata: { before: mockArticle, after: null },
    });
    expect(result).toEqual(mockArticle);
  });

  it("returns null without deleting or logging when the article does not exist", async () => {
    Article.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const result = await deleteArticle("nonexistent", mockUserId);

    expect(result).toBeNull();
    expect(Article.findByIdAndDelete).not.toHaveBeenCalled();
    expect(logAction).not.toHaveBeenCalled();
  });
});
