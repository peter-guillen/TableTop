import { useRef, useState } from "react";

import { useGetActivityQuery } from "../api/activityApi.ts";
import { EmptyState } from "../../../shared/components/EmptyState.tsx";
import { ErrorMessage } from "../../../shared/components/ErrorMessage.tsx";
import { LoadingSpinner } from "../../../shared/components/LoadingSpinner.tsx";
import {
  card,
  ghostButton,
  ink,
  inkMuted,
  inkSubtle,
  line,
} from "../../../shared/styles/theme.ts";

// The full activity log, newest first, 25 entries per page
export function AdminActivity() {
  const [requestedPage, setRequestedPage] = useState(1);
  // While the next page loads, data still holds the one on screen
  const { data, isLoading, isFetching, isError } = useGetActivityQuery(
    { page: requestedPage, limit: 25 },
    { refetchOnMountOrArgChange: true },
  );
  const topRef = useRef<HTMLDivElement>(null);

  const goToPage = (page: number) => {
    setRequestedPage(page);
    // The buttons are below the list, so start the new page at its top
    topRef.current?.scrollIntoView({ block: "start" });
  };

  if (isLoading) return <LoadingSpinner />;
  if (isError || !data) {
    return <ErrorMessage message="Couldn't load the activity log." />;
  }

  const { logs, page, totalPages, total } = data;

  return (
    <div ref={topRef} className={`scroll-mt-24 space-y-6 ${ink}`}>
      <div>
        <h2 className="text-2xl font-bold">Activity</h2>
        <p className={`text-sm ${inkMuted}`}>
          {total} {total === 1 ? "entry" : "entries"}, newest first
        </p>
      </div>

      {logs.length === 0 ? (
        <EmptyState message="No activity yet." />
      ) : (
        <>
          <ul
            aria-busy={isFetching}
            className={`divide-y px-4 sm:px-6 ${card} ${line} ${isFetching ? "opacity-60" : ""}`}
          >
            {logs.map((log) => (
              <li
                key={log._id}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="min-w-0 break-words">
                  <p className="text-sm font-medium">
                    {log.action}
                    {log.name && `: ${log.name}`}
                  </p>
                  <p className={`text-xs ${inkSubtle}`}>
                    by {log.userId?.username ?? "Deleted user"}
                  </p>
                </div>
                <span className={`text-xs whitespace-nowrap ${inkSubtle}`}>
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>

          <nav
            aria-label="Activity pages"
            className="flex items-center justify-between gap-4"
          >
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1 || isFetching}
              className={`${ghostButton} px-4 py-2 disabled:opacity-50`}
            >
              Previous
            </button>
            <p className={`text-sm ${inkMuted}`} role="status">
              Page {page} of {totalPages}
            </p>
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={page >= totalPages || isFetching}
              className={`${ghostButton} px-4 py-2 disabled:opacity-50`}
            >
              Next
            </button>
          </nav>
        </>
      )}
    </div>
  );
}
