import { useParams, Link } from "react-router";
import { LuArrowLeft, LuBookOpen, LuPen } from "react-icons/lu";
import { useGetCurrentUserQuery } from "../../auth/api/authApi.tsx";

import { NotFound } from "../../../app/pages/NotFound.tsx";

import {
  useGetArticleByIdForEditorsQuery,
  useGetArticleByIdQuery,
} from "../api/articleApi.tsx";
import {
  card,
  focusRing,
  ghostButton,
  ink,
  inkAccent,
  inkMuted,
  inkPrimary,
  inkSubtle,
  line,
  surface,
} from "../../../shared/styles/theme.ts";
import { ErrorMessage } from "../../../shared/components/ErrorMessage.tsx";
import { LoadingSpinner } from "../../../shared/components/LoadingSpinner.tsx";

export const ArticleDetails = () => {
  const { id } = useParams();
  const { data: currentUser, isLoading: userLoading } =
    useGetCurrentUserQuery();
  const canEdit = currentUser?.permissions.includes("content:edit") ?? false;

  // Editors load through the editor-only route, so they can open drafts.
  // Everyone else gets published articles only (a draft answers 404). Wait
  // for the current user first, so an editor doesn't flash a 404 on a draft
  const publicQuery = useGetArticleByIdQuery(id ?? "", {
    skip: !id || userLoading || canEdit,
  });
  const editorQuery = useGetArticleByIdForEditorsQuery(id ?? "", {
    skip: !id || !canEdit,
  });
  const {
    data: article,
    isLoading,
    isError,
    error,
  } = canEdit ? editorQuery : publicQuery;

  if (userLoading || isLoading) return <LoadingSpinner />;
  // The server answers 404 for an article that doesn't exist, a draft, or a
  // malformed id. Anything else (server down, network) is a real failure.
  const isNotFound = error && "status" in error && error.status === 404;
  if (isNotFound || (!isError && !article)) return <NotFound />;
  if (isError || !article) return <ErrorMessage />;

  return (
    <div className={`min-h-screen p-6 md:p-8 ${surface} ${ink}`}>
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          {/* Back Link */}
          <Link
            to="/articles"
            className={`group inline-flex items-center gap-2 rounded-md font-medium transition-colors hover:text-stone-900 dark:hover:text-white ${inkSubtle} ${focusRing}`}
          >
            <LuArrowLeft
              size={20}
              className="transition-transform group-hover:-translate-x-1"
              aria-hidden="true"
            />
            Back to Articles
          </Link>

          {/* Edit is only offered to users the server lets edit */}
          {canEdit && (
            <Link
              to={`/articles/${article._id}/edit`}
              className={`px-4 py-2 ${ghostButton}`}
            >
              <LuPen size={16} aria-hidden="true" />
              Edit
            </Link>
          )}
        </div>

        <article className={`p-5 sm:p-8 shadow-sm ${card}`}>
          {/* Header */}
          <header className={`pb-6 mb-6 border-b ${line}`}>
            <div className="flex items-center gap-3 mb-3">
              <LuBookOpen className={inkPrimary} size={32} aria-hidden="true" />
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight break-words">
                {article.title}
              </h1>
              {article.status === "draft" && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-400 dark:text-stone-950">
                  Draft
                </span>
              )}
            </div>
            <p className={`font-medium ${inkAccent}`}>
              Written by {article.author?.username ?? "Unknown"}
            </p>
            {article.tags.length > 0 && (
              <ul className="flex flex-wrap gap-1.5 mt-3" aria-label="Tags">
                {article.tags.map((tag) => (
                  <li
                    key={tag}
                    className={`rounded-full border px-2 py-0.5 text-xs ${line} ${inkSubtle}`}
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </header>

          {/* Synopsis */}
          <p className={`text-lg italic leading-relaxed mb-6 ${inkMuted}`}>
            {article.synopsis}
          </p>

          {/* Body */}
          <p className={`text-lg leading-relaxed whitespace-pre-line ${ink}`}>
            {article.body}
          </p>
        </article>
      </div>
    </div>
  );
};
