import { useEffect, useState } from "react";
import { LuTarget, LuSparkles } from "react-icons/lu";
import { useNavigate, useParams } from "react-router-dom";

import {
  useGetArticleByIdForEditorsQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
} from "../api/articleApi.tsx";

import { ArticleFormData } from "../articleTypes.ts";
import {
  formCard,
  formHeading,
  formHint,
  formInput,
  formLabel,
  formTitle,
  ghostButton,
  inkDanger,
  primaryButton,
} from "../../../shared/styles/theme.ts";
import { ErrorMessage } from "../../../shared/components/ErrorMessage.tsx";
import { LoadingSpinner } from "../../../shared/components/LoadingSpinner.tsx";

export function ArticleForm() {
  const [formData, setFormData] = useState<ArticleFormData>({
    title: "",
    synopsis: "",
    body: "",
    // New articles start as drafts, like the server's default
    status: "draft",
    tags: [],
    createdAt: "",
    updatedAt: "",
  });
  // The tags as typed ("lore, news"). Split into formData.tags on submit,
  // so a trailing comma while typing isn't lost
  const [tagsText, setTagsText] = useState("");

  // Grab the id from url: if there is an id set to Edit Mode
  const { id } = useParams();
  const isEditing = Boolean(id);

  // Return to the previous page
  const navigate = useNavigate();

  const {
    data: article,
    isLoading,
    isError,
    // The editor-only route, so drafts can be edited too
  } = useGetArticleByIdForEditorsQuery(id ?? "", { skip: !isEditing });
  const [createArticle, { error: createError }] = useCreateArticleMutation();
  const [updateArticle, { error: updateError }] = useUpdateArticleMutation();
  const saveError = createError ?? updateError;

  // Text and textarea inputs: the input's name is the formData key
  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    if (isEditing && article) {
      setFormData({ ...article });
      setTagsText(article.tags.join(", "));
    }
  }, [isEditing, article]);

  const handleCancel = () => navigate(-1);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // The server lowercases and trims tags; drop empty entries and repeats here
    const tags = [
      ...new Set(
        tagsText
          .split(",")
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean),
      ),
    ];
    const data = { ...formData, tags };
    const result = isEditing
      ? await updateArticle({ id: id ?? "", data })
      : await createArticle(data);
    // On failure stay on the form; saveError shows the server's message
    if (result.data) navigate("/articles");
  };

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorMessage />;

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <LuSparkles
              className="text-emerald-700 dark:text-emerald-400"
              size={32}
            />
            <h1 className={formTitle}>
              {isEditing ? "Edit Article" : "Create Article"}
            </h1>
          </div>
          <p className="text-stone-500 dark:text-stone-400">
            Weave your magical creation
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={formCard}>
            <div className="space-y-8">
              <section>
                <h2 className={formHeading}>
                  <LuTarget size={20} />
                  Article Details
                </h2>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="article-title" className={`${formLabel} mb-2`}>
                      Title
                    </label>
                    <input
                      type="text"
                      id="article-title"
                      name="title"
                      required
                      maxLength={150}
                      placeholder="Name your article..."
                      value={formData.title}
                      onChange={handleInputChange}
                      className={formInput}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="article-synopsis"
                      className={`${formLabel} mb-2`}
                    >
                      Synopsis
                    </label>
                    <textarea
                      rows={2}
                      id="article-synopsis"
                      name="synopsis"
                      required
                      maxLength={300}
                      placeholder="A short teaser..."
                      value={formData.synopsis}
                      onChange={handleInputChange}
                      className={`${formInput} resize-none`}
                    />
                  </div>

                  <div>
                    <label htmlFor="article-body" className={`${formLabel} mb-2`}>
                      Body
                    </label>
                    <textarea
                      rows={6}
                      id="article-body"
                      name="body"
                      required
                      maxLength={50000}
                      placeholder="Write the article..."
                      value={formData.body}
                      onChange={handleInputChange}
                      className={`${formInput} resize-none`}
                    />
                  </div>

                  <div>
                    <label htmlFor="article-tags" className={`${formLabel} mb-2`}>
                      Tags
                    </label>
                    <input
                      type="text"
                      id="article-tags"
                      name="tags"
                      placeholder="lore, rules, news"
                      value={tagsText}
                      onChange={(e) => setTagsText(e.target.value)}
                      aria-describedby="article-tags-hint"
                      className={formInput}
                    />
                    <p id="article-tags-hint" className={formHint}>
                      Separate tags with commas. Up to 10, each at most 30
                      characters.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="article-status"
                      className={`${formLabel} mb-2`}
                    >
                      Status
                    </label>
                    <select
                      id="article-status"
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      aria-describedby="article-status-hint"
                      className={formInput}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                    <p id="article-status-hint" className={formHint}>
                      Drafts are visible only to editors.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>
          {saveError && (
            <p role="alert" className={`mb-4 text-sm ${inkDanger}`}>
              {"data" in saveError
                ? ((saveError.data as { error?: string }).error ??
                  "Failed to save article")
                : "Failed to save article"}
            </p>
          )}

          <div className="flex justify-between">
            <button
              type="button"
              onClick={handleCancel}
              className={`${ghostButton} px-6 py-3`}
            >
              Cancel
            </button>
            <button type="submit" className={`${primaryButton} px-8 py-3`}>
              {isEditing ? "Update Article" : "Create Article"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
