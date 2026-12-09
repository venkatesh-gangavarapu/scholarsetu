"use client";

import { useState } from "react";
import { Lock, LogOut, ShieldCheck, UserCheck, X } from "lucide-react";
import {
  getBrowserBackend,
  isBackendConfiguredInBrowser,
} from "@/lib/amplify/client";

export interface AuthUserSummary {
  id: string;
  email?: string;
  name?: string;
}

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: AuthUserSummary | null;
  onAuthChange: (user: AuthUserSummary | null) => void;
}

function mapAuthError(code?: string, fallback?: string): string {
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Email or password did not match. Please double-check and try again.";
    case "PASSWORD_TOO_SHORT":
      return "Password must be at least 8 characters long.";
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "An account with this email already exists — try signing in instead.";
    default:
      return fallback || "Could not reach the authentication service. Please try again.";
  }
}

export function AuthModal({
  open,
  onClose,
  user,
  onAuthChange,
}: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!open) return null;

  const backendReady = isBackendConfiguredInBrowser();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const backend = getBrowserBackend();
    if (!backend) {
      setErrorMsg(
        "Amplify backend URL is not attached in this preview session. Your checklist is still saved locally in your browser."
      );
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const res = await backend.auth.signUp.email({
          email: email.trim(),
          password,
          name: name.trim() || "Student",
        });
        if (res.error) {
          setErrorMsg(mapAuthError(res.error.code, res.error.message));
          return;
        }
        // Immediately sign in after sign up so JWT is active for RLS sync
        const signInRes = await backend.auth.signIn.email({
          email: email.trim(),
          password,
        });
        if (signInRes.error) {
          setInfoMsg(
            "Account created! Check your email if verification is enabled, or sign in now."
          );
          setMode("signin");
          return;
        }
        const sessionRes = await backend.auth.getSession();
        const sessionUser = sessionRes.data?.session?.user;
        if (sessionUser) {
          onAuthChange({
            id: sessionUser.id,
            email: sessionUser.email,
            name: sessionUser.name,
          });
          onClose();
        }
      } else {
        const res = await backend.auth.signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          setErrorMsg(mapAuthError(res.error.code, res.error.message));
          return;
        }
        const sessionRes = await backend.auth.getSession();
        const sessionUser = sessionRes.data?.session?.user;
        if (sessionUser) {
          onAuthChange({
            id: sessionUser.id,
            email: sessionUser.email,
            name: sessionUser.name,
          });
          onClose();
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    const backend = getBrowserBackend();
    if (backend) {
      await backend.auth.signOut();
    }
    onAuthChange(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Save scholarship plan account"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#e5dfd2] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Amplify Gen 3 Better Auth + Postgres RLS
            </p>
            <h2 className="mt-2 text-lg font-bold text-[#17211f]">
              {user
                ? "Your Plan Sync Account"
                : mode === "signup"
                  ? "Save & Sync Your Checklist"
                  : "Sign In to Saved Plan"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {user ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
              <div className="flex items-center gap-2 font-semibold">
                <UserCheck className="h-4 w-4 text-emerald-700" />
                Signed in as {user.name || user.email || "Student"}
              </div>
              {user.email && (
                <p className="mt-1 text-xs text-emerald-800">{user.email}</p>
              )}
              <p className="mt-2 text-xs text-emerald-900">
                Your scholarship plan and checklist ticks are protected by
                PostgreSQL Row Level Security (RLS) so only your account can
                read or edit them. Zero Aadhaar or personal ID numbers are ever
                stored.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <p className="text-xs leading-relaxed text-stone-600">
              Sign-in is <strong>100% optional</strong>. Use it if you want to
              save your non-PII eligibility answers and document checklist
              across phones or cybercafe sessions.
            </p>

            {!backendReady && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                Local preview mode: Amplify backend endpoint is not connected
                yet. Progress is auto-saved in your browser until deployed.
              </div>
            )}

            <div className="flex rounded-xl bg-stone-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setErrorMsg(null);
                }}
                className={`flex-1 rounded-lg py-2 transition ${
                  mode === "signup"
                    ? "bg-white text-[#0f5c4d] shadow-xs"
                    : "text-stone-600"
                }`}
              >
                Create Free Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setErrorMsg(null);
                }}
                className={`flex-1 rounded-lg py-2 transition ${
                  mode === "signin"
                    ? "bg-white text-[#0f5c4d] shadow-xs"
                    : "text-stone-600"
                }`}
              >
                Sign In
              </button>
            </div>

            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  First Name (Nickname is fine)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Asha"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#0f5c4d] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#0f5c4d] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Password (min 8 characters)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#0f5c4d] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                {errorMsg}
              </p>
            )}
            {infoMsg && (
              <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                {infoMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f5c4d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0a4237] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {busy
                ? "Working..."
                : mode === "signup"
                  ? "Create Account & Sync Plan"
                  : "Sign In & Load Saved Plan"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
