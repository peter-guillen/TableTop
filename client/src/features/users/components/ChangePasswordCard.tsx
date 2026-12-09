import { useState } from "react";
import { LuLock } from "react-icons/lu";

import { useChangeMyPasswordMutation } from "../api/userApi.tsx";
import {
  formCard,
  formHeading,
  formHint,
  formInput,
  formLabel,
  inkAccent,
  inkDanger,
  inkMuted,
  primaryButton,
} from "../../../shared/styles/theme.ts";

const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };

// Its own form, so saving the profile and changing the password stay separate
export const ChangePasswordCard = ({ email }: { email: string }) => {
  const [formData, setFormData] = useState(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");
  const [changeMyPassword, { isLoading, isSuccess, reset }] =
    useChangeMyPasswordMutation();

  // The server refuses this too (user.service.js): the demo password is public
  const isDemo = email === "demo@rpghub.example";

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    // Clears an earlier "Password changed" message
    reset();
    setErrorMessage("");
    const { currentPassword, newPassword, confirmPassword } = formData;
    if (newPassword !== confirmPassword) {
      setErrorMessage("The new passwords don't match");
      return;
    }
    try {
      await changeMyPassword({ currentPassword, newPassword }).unwrap();
      setFormData(emptyForm);
    } catch (error) {
      // The server's message for what the user can fix or wait out: 400 (wrong
      // current password, bad length), 403 (demo account), 429 (too many tries)
      const { status, data } = error as {
        status?: number | string;
        data?: { error?: string };
      };
      setErrorMessage(
        (status === 400 || status === 403 || status === 429) && data?.error
          ? data.error
          : "Couldn't change your password. Please try again.",
      );
    }
  };

  return (
    <section className={`mt-10 ${formCard}`} aria-labelledby="password-heading">
      <h2 id="password-heading" className={formHeading}>
        <LuLock size={20} aria-hidden="true" />
        Password
      </h2>

      {isDemo ? (
        <p className={inkMuted}>The demo account's password can't be changed.</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Tells password managers which account this is */}
          <input
            type="email"
            autoComplete="username"
            value={email}
            readOnly
            hidden
          />

          <div>
            <label htmlFor="currentPassword" className={`${formLabel} mb-2`}>
              Current password
            </label>
            <input
              id="currentPassword"
              type="password"
              name="currentPassword"
              autoComplete="current-password"
              value={formData.currentPassword}
              onChange={handleInputChange}
              className={formInput}
              required
            />
          </div>

          <div>
            <label htmlFor="newPassword" className={`${formLabel} mb-2`}>
              New password
            </label>
            {/* The same limits the server checks (user.service.js) */}
            <input
              id="newPassword"
              type="password"
              name="newPassword"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              value={formData.newPassword}
              onChange={handleInputChange}
              className={formInput}
              aria-describedby="newPassword-hint"
              required
            />
            <p id="newPassword-hint" className={formHint}>
              8 to 128 characters
            </p>
          </div>

          <div>
            <label htmlFor="confirmPassword" className={`${formLabel} mb-2`}>
              Confirm new password
            </label>
            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className={formInput}
              required
            />
          </div>

          <p className={formHint}>
            Changing your password logs you out on your other devices.
          </p>

          {isSuccess && (
            <p className={`text-sm ${inkAccent}`} role="status">
              Password changed. Your other devices have been logged out.
            </p>
          )}
          {errorMessage && (
            <p className={`text-sm ${inkDanger}`} role="alert">
              {errorMessage}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className={`${primaryButton} px-8 py-3 disabled:opacity-50`}
            >
              {isLoading ? "Changing..." : "Change Password"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
