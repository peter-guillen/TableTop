import { useState } from "react";
import { useNavigate, useLocation, Link, Navigate } from "react-router";
import { LuArrowRight } from "react-icons/lu";
import { FaDiceD20 } from "react-icons/fa6";
import {
  useGetCurrentUserQuery,
  useLoginMutation,
} from "../../features/auth/api/authApi";
import {
  card,
  focusRing,
  formInput,
  formLabel,
  formTitle,
  ink,
  inkAccent,
  inkMuted,
  primaryButton,
  secondaryButton,
  surface,
} from "../../shared/styles/theme.ts";
interface UserLogin {
  email: string;
  password: string;
}

export const Login = () => {
  const [login] = useLoginMutation();
  const { data: currentUser } = useGetCurrentUserQuery();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState<UserLogin>({
    email: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  // True from the click until the login fails (on success the page navigates
  // away). Blocks a second submit, and stops the "already logged in" redirect
  // below from racing the navigation to the page the visitor wanted
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Where to go after logging in: the page ProtectedRoute sent the visitor
  // from, if any. It only ever comes from router state (never the URL), and
  // only a same-site path is accepted, so no link can send someone off-site
  const from = (location.state as { from?: unknown } | null)?.from;
  const destination =
    typeof from === "string" &&
    from.startsWith("/") &&
    !from.startsWith("//") &&
    !from.startsWith("/login") &&
    !from.startsWith("/register")
      ? from
      : "/";

  // Set by the reset password page after the password was changed
  const passwordReset =
    (location.state as { passwordReset?: unknown } | null)?.passwordReset ===
    true;

  // Already logged in: nothing to do here
  if (currentUser && !isSubmitting) return <Navigate to="/" replace />;

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prevFormData) => ({ ...prevFormData, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      // Mobile keyboards often add a trailing space after an email suggestion
      await login({ ...formData, email: formData.email.trim() }).unwrap();
      navigate(destination, { replace: true });
    } catch (error) {
      setIsSubmitting(false);
      // Only a 401 means bad credentials. A 429 is the rate limit, and its
      // message says how long to wait. Anything else is a network/server problem
      const { status, data } = error as {
        status?: number | string;
        data?: { error?: string };
      };
      setErrorMessage(
        status === 401
          ? "Invalid email or password"
          : status === 429
            ? (data?.error ?? "Too many failed logins. Please try again later.")
            : "Unable to log in right now. Please try again.",
      );
    }
  };

  // Logs in with the public demo account (a regular "user"), so visitors can
  // try the app without signing up. The same credentials are in the README
  const handleDemoLogin = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      await login({ email: "demo@rpghub.example", password: "demo" }).unwrap();
      navigate(destination, { replace: true });
    } catch (error) {
      setIsSubmitting(false);
      // The demo account still counts toward the per-IP limit (429)
      const { status, data } = error as {
        status?: number | string;
        data?: { error?: string };
      };
      setErrorMessage(
        status === 401
          ? "The demo account is unavailable right now."
          : status === 429
            ? (data?.error ?? "Too many failed logins. Please try again later.")
            : "Unable to log in right now. Please try again.",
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
          <h1 className={formTitle}>Welcome Back</h1>
          <p className={`mt-2 ${inkMuted}`}>Log in to continue your journey</p>
          {passwordReset && (
            <p role="status" className={`mt-4 font-medium ${inkAccent}`}>
              Password changed. Log in with your new password.
            </p>
          )}
        </div>

        <div className={`${card} p-6 sm:p-8 shadow-sm`}>
          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              {
                id: "email" as keyof UserLogin,
                label: "Email",
                type: "email",
                placeholder: "Enter your email",
                autoComplete: "email",
              },
              {
                id: "password" as keyof UserLogin,
                label: "Password",
                type: "password",
                placeholder: "Enter your password",
                autoComplete: "current-password",
              },
            ].map(({ id, label, type, placeholder, autoComplete }) => (
              <div key={id}>
                <label htmlFor={id} className={`${formLabel} mb-1`}>
                  {label}
                </label>
                <input
                  name={id}
                  type={type}
                  id={id}
                  className={formInput}
                  placeholder={placeholder}
                  autoComplete={autoComplete}
                  autoCapitalize="none"
                  autoCorrect="off"
                  onChange={handleInputChange}
                  value={formData[id]}
                  required
                />
              </div>
            ))}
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
              className={`${primaryButton} mt-2 w-full px-8 py-3 text-lg disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <span>{isSubmitting ? "Logging in…" : "Log In"}</span>
              <LuArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={isSubmitting}
            className={`${secondaryButton} mt-3 w-full px-8 py-3 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            Try the demo
          </button>

          <p className={`mt-6 text-center text-sm ${inkMuted}`}>
            Don't have an account?{" "}
            {/* Passes the wanted page along, so signing up returns there too */}
            <Link
              to="/register"
              state={location.state}
              className={`rounded font-semibold hover:underline ${inkAccent} ${focusRing}`}
            >
              Sign up
            </Link>
          </p>
          {/* No email service yet (ROADMAP item 17) */}
          <p className={`mt-2 text-center text-sm ${inkMuted}`}>
            Forgot your password? Ask an admin for a reset link.
          </p>
        </div>
      </div>
    </div>
  );
};
