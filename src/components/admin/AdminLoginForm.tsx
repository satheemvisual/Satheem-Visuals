"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";

interface AdminLoginFormProps {
  onSuccess: () => void;
}

export function AdminLoginForm({ onSuccess }: AdminLoginFormProps) {
  const headingId = useId();
  const passwordId = useId();
  const hintId = useId();
  const errorId = useId();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const clientInvalid = (touched || submitAttempted) && !password.trim();
  const showError = Boolean(errorMessage) || clientInvalid;
  const resolvedError =
    errorMessage || (clientInvalid ? "Enter the studio admin password." : "");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setErrorMessage("");

    if (!password.trim()) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        authenticated?: boolean;
      };

      if (!response.ok || !payload.authenticated) {
        setErrorMessage(
          payload.error || "Sign in failed. Check your password and try again."
        );
        return;
      }

      onSuccess();
    } catch {
      setErrorMessage("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#121212] px-6 py-12 text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(179,2,25,0.22),transparent_55%)]" />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/12 bg-[#18181b]/95 p-8 shadow-2xl">
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center gap-2 text-sm text-[#a1a1aa] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back to Satheem Visuals</span>
        </Link>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-[#b30219]/20 text-[#b30219] border border-[#b30219]/40">
            <Lock className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b30219]">
              Satheem Visuals
            </p>
            <h1 id={headingId} className="text-2xl font-bold text-white">
              Studio Admin Panel
            </h1>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#a1a1aa]">
          Sign in to add, replace, or remove posters, reels, and videos across
          the portfolio.
        </p>

        <form
          method="POST"
          noValidate
          aria-labelledby={headingId}
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col gap-5"
        >
          <fieldset className="flex flex-col gap-2">
            <legend className="visually-hidden">Studio Credentials</legend>
            <label
              htmlFor={passwordId}
              className="text-sm font-medium text-white"
            >
              Admin password
            </label>
            <p id={hintId} className="text-xs text-[#a1a1aa]">
              Configured via <code className="text-white/80">ADMIN_PASSWORD</code>{" "}
              in <code className="text-white/80">.env.local</code>.
            </p>

            <div className="relative flex items-center">
              <input
                id={passwordId}
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                aria-invalid={showError ? true : undefined}
                aria-describedby={showError ? `${hintId} ${errorId}` : hintId}
                onBlur={() => setTouched(true)}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Enter studio password"
                className="admin-field w-full rounded-xl border border-white/15 bg-[#121212] py-3 pl-4 pr-14 text-white placeholder:text-[#71717a] focus:border-[#b30219] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-1 flex size-11 items-center justify-center rounded-lg text-[#a1a1aa] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div
              id={errorId}
              role="status"
              aria-live="polite"
              className="min-h-[20px] text-sm text-[#fca5a5]"
            >
              {showError ? resolvedError : ""}
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#b30219] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[#c80822] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
          >
            {submitting ? "Signing in..." : "Open Studio Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
