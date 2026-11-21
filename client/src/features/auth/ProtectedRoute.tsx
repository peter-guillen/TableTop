import type { ReactElement } from "react";
import { Navigate } from "react-router-dom";
import { useGetCurrentUserQuery } from "../auth/api/authApi.tsx";
import { LoadingSpinner } from "../../shared/components/LoadingSpinner";

interface ProtectedRouteProps {
  children: ReactElement;
  // One permission from the server's list, for example "content:edit"
  permission?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  permission,
}) => {
  const { data: currentUser, isLoading, isFetching } = useGetCurrentUserQuery();

  // Only wait when there is no user yet. Refetching a user we already have
  // (after login, a profile change, or a window refocus) keeps the page
  // mounted instead of swapping it for a spinner and losing its state
  if (isLoading || (isFetching && !currentUser)) return <LoadingSpinner />;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (permission && !currentUser.permissions.includes(permission)) {
    return <Navigate to="/forbidden" replace />;
  }

  return children;
};
