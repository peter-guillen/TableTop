// Matches server/domains/articles/article.model.js. The server sets author
// to the logged-in editor on create and sends it back populated with the
// username (null if that account was deleted). It ignores any author sent in
export interface ArticleAuthor {
  _id: string;
  username: string;
}

// Drafts are visible only to users with content:edit
export type ArticleStatus = "draft" | "published";

export interface ArticleFormData {
  _id?: string;
  title: string;
  synopsis: string;
  body: string;
  status: ArticleStatus;
  tags: string[];
  author?: ArticleAuthor | null;
  createdAt: string;
  updatedAt: string;
}
