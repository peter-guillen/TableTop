import { useState } from "react";
import { LuCopy, LuKeyRound, LuX } from "react-icons/lu";

import { AdminTable } from "./AdminTable.tsx";
import { useCreatePasswordResetMutation } from "../../users/api/userApi.tsx";
import type { UserType } from "../../users/userTypes.ts";
import {
  card,
  formInput,
  ghostButton,
  ink,
  inkDanger,
  inkMuted,
  primaryButton,
} from "../../../shared/styles/theme.ts";

interface AdminUsersProps {
  users: UserType[];
  currentUserId?: string;
  onDelete: (id: string) => void;
  onRoleChange: (id: string, role: string) => void;
  searchTerm: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const AdminUsers = ({
  users,
  currentUserId,
  onDelete,
  onRoleChange,
  searchTerm,
  onSearchChange,
}: AdminUsersProps) => {
  const [createPasswordReset, { isLoading }] = useCreatePasswordResetMutation();
  // The link just made. Only shown here, once: the server keeps a hash of it
  const [resetLink, setResetLink] = useState<{
    username: string;
    url: string;
    expiresAt: string;
  } | null>(null);
  const [copyMessage, setCopyMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleCreateLink = async (user: UserType) => {
    setResetLink(null);
    setCopyMessage("");
    setErrorMessage("");
    try {
      const { token, expiresAt } = await createPasswordReset(user._id).unwrap();
      setResetLink({
        username: user.username,
        // After a "#", because browsers never send that part to a server, so
        // the token stays out of every request log
        url: `${window.location.origin}/reset-password#${token}`,
        expiresAt,
      });
    } catch (error) {
      const { status, data } = error as {
        status?: number | string;
        data?: { error?: string };
      };
      setErrorMessage(
        (status === 400 || status === 403) && data?.error
          ? data.error
          : `Couldn't make a reset link for ${user.username}. Please try again.`,
      );
    }
  };

  const handleCopy = async () => {
    if (!resetLink) return;
    try {
      await navigator.clipboard.writeText(resetLink.url);
      setCopyMessage("Copied");
    } catch {
      // The browser blocked it. The field can still be selected by hand
      setCopyMessage("Couldn't copy. Select the link and copy it yourself.");
    }
  };

  return (
    <div className="space-y-6">
      {errorMessage && (
        <p className={`text-sm ${inkDanger}`} role="alert">
          {errorMessage}
        </p>
      )}

      {resetLink && (
        <section
          className={`${card} p-4 sm:p-6`}
          aria-labelledby="reset-link-heading"
        >
          <div className="flex items-start justify-between gap-4">
            <h2 id="reset-link-heading" className={`font-semibold ${ink}`}>
              Password reset link for {resetLink.username}
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setResetLink(null)}
              className={`${ghostButton} p-1`}
            >
              <LuX className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className={`mt-1 text-sm ${inkMuted}`}>
            Send it only to {resetLink.username}: anyone who has it can take
            over the account. It works once, until{" "}
            {new Date(resetLink.expiresAt).toLocaleString()}. You won't see it
            again after closing this, and making a new link cancels this one.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              aria-label="Password reset link"
              readOnly
              // Scrolls here from a row further down the list
              autoFocus
              value={resetLink.url}
              onFocus={(event) => event.target.select()}
              className={formInput}
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`${primaryButton} shrink-0 px-4 py-2`}
            >
              <LuCopy className="h-4 w-4" aria-hidden="true" />
              Copy link
            </button>
          </div>
          <p className={`mt-2 text-sm ${inkMuted}`} role="status">
            {copyMessage}
          </p>
        </section>
      )}

      <AdminTable
        title="Users"
        columns={["Username", "Email", "Role", "Password"]}
        data={users}
        activeSection="users"
        onDelete={onDelete}
        searchTerm={searchTerm}
        onSearchChange={onSearchChange}
        showPageLinks={false}
        lockedRowId={currentUserId}
        renderRow={(user) => [
          user.username,
          user.email,
          // The server refuses changes to your own role, so lock that row
          <select
            key="role"
            aria-label={`Role for ${user.username}`}
            value={user.role}
            disabled={user._id === currentUserId}
            onChange={(e) => onRoleChange(user._id, e.target.value)}
            className="rounded-md border border-stone-300 bg-white px-2 py-1 text-sm capitalize text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:ring-emerald-400"
          >
            {["admin", "moderator", "editor", "user", "guest"].map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>,
          // The server refuses both: your own password is on your profile
          // page, and the demo password is public
          user._id === currentUserId || user.email === "demo@rpghub.example" ? (
            "—"
          ) : (
            <button
              key="reset"
              type="button"
              aria-label={`Make a password reset link for ${user.username}`}
              disabled={isLoading}
              onClick={() => handleCreateLink(user)}
              className={`${ghostButton} whitespace-nowrap px-2 py-1 text-sm disabled:opacity-50`}
            >
              <LuKeyRound className="h-4 w-4" aria-hidden="true" />
              Reset link
            </button>
          ),
        ]}
      />
    </div>
  );
};
