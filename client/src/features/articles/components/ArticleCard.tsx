import { NavLink } from "react-router-dom";
import { LuSparkles } from "react-icons/lu";
import type { ArticleFormData } from "../articleTypes.ts";
import {
  cardInteractive,
  iconTile,
  ink,
  inkMuted,
  inkSubtle,
  line,
} from "../../../shared/styles/theme.ts";

// The grid of article cards. The list decides which articles go in
// (published, drafts, or a tag's matches)
export const ArticleCard = ({ articles }: { articles: ArticleFormData[] }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {articles.map((article) => {
        return (
          <NavLink
            to={`/articles/${article._id}`}
            key={article._id}
            className={`group flex flex-col p-6 ${cardInteractive}`}
          >
            {/* Icon, and a Draft label editors can see at a glance */}
            <div className="flex items-start justify-between mb-4">
              <div className={iconTile}>
                <LuSparkles className="h-6 w-6" aria-hidden="true" />
              </div>
              {article.status === "draft" && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-400 dark:text-stone-950">
                  Draft
                </span>
              )}
            </div>

            {/* Content */}
            <h3
              className={`text-xl font-bold mb-2 transition-colors group-hover:text-emerald-700 dark:group-hover:text-emerald-400 ${ink}`}
            >
              {article.title}
            </h3>

            <p
              className={`text-sm leading-relaxed mb-4 line-clamp-2 ${inkMuted}`}
            >
              {article.synopsis}
            </p>

            {/* Tags are plain labels here: the card is already a link.
                The list's tag buttons do the filtering */}
            {article.tags.length > 0 && (
              <ul className="flex flex-wrap gap-1.5 mb-6" aria-label="Tags">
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

            {/* Stats */}
            <div className={`mt-auto pt-4 border-t space-y-2 ${line}`}>
              <div className="flex justify-between text-sm">
                <span className={inkSubtle}>Author</span>
                <span className={`font-medium ${ink}`}>
                  {article.author?.username ?? "Unknown"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className={inkSubtle}>Date Added</span>
                <span className={`font-medium ${ink}`}>
                  {new Date(article.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </NavLink>
        );
      })}
    </div>
  );
};
