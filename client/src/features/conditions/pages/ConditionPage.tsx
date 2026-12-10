import { useState } from "react";

import { useGetAllConditionsQuery } from "../api/conditionApi";
import { EmptyState } from "../../../shared/components/EmptyState";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { LoadingSpinner } from "../../../shared/components/LoadingSpinner";
import { SearchInput } from "../../../shared/components/SearchInput";

// Conditions have a name and a few lines of rules, so one page shows them all
export const ConditionPage = () => {
  const {
    data: conditions = [],
    isLoading,
    isError,
  } = useGetAllConditionsQuery();
  const [searchText, setSearchText] = useState("");

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorMessage />;

  const query = searchText.trim().toLowerCase();
  const results = conditions
    .filter(
      ({ name, description }) =>
        name.toLowerCase().includes(query) ||
        (description ?? "").toLowerCase().includes(query),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 p-4 md:p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-amber-700 dark:text-amber-400">
            Conditions
          </h1>
          <p className="text-lg md:text-xl text-stone-600 dark:text-stone-300">
            What can happen to a character, and what it does
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 mb-6 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
          <h2 className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mb-2">
            How conditions work
          </h2>
          <ul className="list-disc list-inside space-y-1">
            <li>
              A harmful condition takes hold when you fail a Resolve save.
            </li>
            <li>
              If it lasts more than 1 turn, you save again at the end of each of
              your turns, with a bonus that grows by +2 each time.
            </li>
            <li>
              Penalties from different conditions don&apos;t add up. On each
              roll, only the worst one counts.
            </li>
          </ul>
        </div>

        <div className="mb-6">
          <SearchInput
            value={searchText}
            onChange={setSearchText}
            placeholder="Search conditions..."
          />
        </div>

        {results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map(({ _id, name, description }) => (
              <div
                key={_id}
                className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5"
              >
                <h2 className="text-xl font-bold capitalize text-stone-900 dark:text-white mb-2">
                  {name}
                </h2>
                <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                  {description}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No conditions match your search." />
        )}
      </div>
    </div>
  );
};
