import { useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router";
import { FaDiceD20 } from "react-icons/fa6";

import { useResetPasswordMutation } from "../../features/users/api/userApi";
import { baseApi } from "../../shared/api/baseApi.ts";
import {
  card,
  formHint,
  formInput,
  formLabel,
  formTitle,
  ink,
  inkMuted,
  primaryButton,
  surface,
} from "../../shared/styles/theme.ts";

const emptyForm = { newPassword: "", confirmPassword: "" };

// Opened from a link an admin made: /reset-password#<token>
export const ResetPassword = () => {
  const token = useLocation().hash.slice(1);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [resetPassword] = useResetPasswordMutation();
  const [formData, setFormData] = useState(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    setErrorMessage("");
    if (formData.newPassword !== formData.confirmPassword) {
      setErrorMessage("The passwords don't match");
      return;
    }
    setIsSubmitting(true);
    try {
      await resetPassword({
        token,
        newPassword: formData.newPassword,
      }).unwrap();
      // The server logged this browser out. Forget the cached user first, or
      // the login page would see one and send the visitor home
      dispatch(baseApi.util.resetApiState());
      // replace: the Back button shouldn't return to a used link
      navigate("/login", { replace: true, state: { passwordReset: true } });
    } catch (error) {
      setIsSubmitting(false);
      // The server's message for a bad link or password (400) and for too
      // many tries (429)
      const { status, data } = error as {
        status?: number | string;
        data?: { error?: string };
      };
      setErrorMessage(
        (status === 400 || status === 429) && data?.error
          ? data.error
          : "Couldn't change your password. Please try again.",
      );
    }
  };

  return (
    <div
      className={`flex min-h-screen items-center justify-center px-4 py-12 sm:px-6 sm:py-16 ${surface} ${ink}`}
    >
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 rounded-xl bg-amber-500 p-3 text-stone-950">
            <FaDiceD20 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className={formTitle}>Choose a New Password</h1>
          <p className={`mt-2 ${inkMuted}`}>
            {token
              ? "You'll be logged out on all your devices"
              : "This reset link is incomplete. Copy the whole link, or ask an admin for a new one."}
          </p>
        </div>

        {token && (
          <div className={`${card} p-6 sm:p-8 shadow-sm`}>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="newPassword" className={`${formLabel} mb-1`}>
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
                <label htmlFor="confirmPassword" className={`${formLabel} mb-1`}>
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

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-center text-sm text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className={`${primaryButton} w-full px-8 py-3 text-lg disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {isSubmitting ? "Saving…" : "Save New Password"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
