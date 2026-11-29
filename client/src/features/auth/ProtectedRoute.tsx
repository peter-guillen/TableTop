import type { ReactElement } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useGetCurrentUserQuery } from "../auth/api/authApi.tsx";
import { LoadingSpinner } from "../../shared/components/LoadingSpinner";
import { ErrorMessage } from "../../shared/components/ErrorMessage.tsx";
import { secondaryButton } from "../../shared/styles/theme.ts";

interface ProtectedRouteProps {
  children: ReactElement;
  // One permission from the server's list, for example "content:edit"
  permission?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  permission,
}) => {
  const {
    data: currentUser,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetCurrentUserQuery();
  const location = useLocation();

  // Only wait when there is no user yet. Refetching a user we already have
  // (after login, a profile change, or a window refocus) keeps the page
  // mounted instead of swapping it for a spinner and losing its state. A
  // failed refetch also keeps the cached user, so the page stays put
  if (isLoading || (isFetching && !currentUser)) return <LoadingSpinner />;

  if (!currentUser) {
    // Only a 401 means "not logged in" (ROADMAP item 13). A 5xx, a network
    // failure (FETCH_ERROR) or an unreadable reply (PARSING_ERROR, such as a
    // proxy's HTML error page) means the check itself failed: say so and
    // offer a retry, instead of sending a logged-in visitor to /login
    const status = error && "status" in error ? error.status : undefined;
    // Remember this page, so logging in comes back here (ROADMAP item 12)
    if (!error || status === 401) {
      return (
        <Navigate
          to="/login"
          replace
          state={{ from: location.pathname + location.search }}
        />
      );
    }
    return (
      <div className="flex flex-col items-center pb-16">
        <ErrorMessage message="We couldn't reach the server to check your login." />
        <button
          type="button"
          onClick={() => refetch()}
          className={`px-6 py-2 ${secondaryButton}`}
        >
          Try again
        </button>
      </div>
    );
  }

  if (permission && !currentUser.permissions.includes(permission)) {
    return <Navigate to="/forbidden" replace />;
  }

  return children;
};
