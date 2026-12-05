import { useState } from "react";
import { LuBookOpen } from "react-icons/lu";

import { ArticleCard } from "./ArticleCard";
import { LoadingSpinner } from "../../../shared/components/LoadingSpinner";
import {
  useGetAllArticlesForEditorsQuery,
  useGetAllArticlesQuery,
} from "../api/articleApi";
import { useGetCurrentUserQuery } from "../../auth/api/authApi.tsx";
import {
  focusRing,
  ink,
  inkMuted,
  inkPrimary,
  lineStrong,
  surface,
} from "../../../shared/styles/theme.ts";
import { EmptyState } from "../../../shared/components/EmptyState.tsx";
import { ErrorMessage } from "../../../shared/components/ErrorMessage.tsx";

export const ArticleList = () => {
  const {
    data: articleList = [],
    isLoading,
    isError,
  } = useGetAllArticlesQuery();

  // Editors also get the drafts, from the editor-only route
  const { data: currentUser } = useGetCurrentUserQuery();
  const canEdit = currentUser?.permissions.includes("content:edit") ?? false;
  const { data: editorList = [] } = useGetAllArticlesForEditorsQuery(
    undefined,
    { skip: !canEdit },
  );
  const drafts = editorList.filter((article) => article.status === "draft");

  // One tag at a time; null shows every published article
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const allTags = [...new Set(articleList.flatMap((a) => a.tags))].sort();
  const shownArticles = selectedTag
    ? articleList.filter((a) => a.tags.includes(selectedTag))
    : articleList;

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorMessage />;

  const tagButton = (isActive: boolean) =>
    `rounded-full border px-3 py-1 text-sm font-medium transition-colors ${focusRing} ${
      isActive
        ? "border-amber-500 bg-amber-100 text-amber-900 dark:bg-amber-400 dark:text-stone-950"
        : `${lineStrong} ${inkMuted} hover:bg-stone-100 dark:hover:bg-stone-800`
    }`;

  return (
    <div className={`min-h-screen p-6 md:p-8 ${surface} ${ink}`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <LuBookOpen className={inkPrimary} size={32} aria-hidden="true" />
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              Articles
            </h1>
          </div>
          <p className={`text-lg ${inkMuted}`}>
            News, lore, and design notes from the table
          </p>
        </div>

        {/* Drafts: only editors receive any */}
        {drafts.length > 0 && (
          <section className="mb-12" aria-labelledby="drafts-heading">
            <h2 id="drafts-heading" className="mb-4 text-2xl font-bold">
              Drafts
            </h2>
            <ArticleCard articles={drafts} />
          </section>
        )}

        {/* Tag filter */}
        {allTags.length > 0 && (
          <div
            className="flex flex-wrap gap-2 mb-6"
            role="group"
            aria-label="Filter by tag"
          >
            <button
              type="button"
              aria-pressed={selectedTag === null}
              onClick={() => setSelectedTag(null)}
              className={tagButton(selectedTag === null)}
            >
              All
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                aria-pressed={selectedTag === tag}
                onClick={() => setSelectedTag(tag)}
                className={tagButton(selectedTag === tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {shownArticles.length > 0 ? (
          <ArticleCard articles={shownArticles} />
        ) : (
          <EmptyState message="No articles yet." />
        )}
      </div>
    </div>
  );
};
