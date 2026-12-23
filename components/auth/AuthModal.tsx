"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { cn } from "@/lib/utils/cn";

interface AuthModalProps {
  open: boolean;
  initialMode?: "login" | "signup";
  onClose: () => void;
}

export function AuthModal({
  open,
  initialMode = "login",
  onClose,
}: AuthModalProps) {
  const { signIn, signUp, signInWithGoogle, resetPassword } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError(null);
      setInfo(null);
      setBusy(false);
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleLogin = async () => {
    setError(null);
    setInfo(null);
    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }
    setBusy(true);
    try {
      await signIn(email, password);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  const handleSignup = async () => {
    setError(null);
    setInfo(null);
    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      await signUp(name.trim(), email, password);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign up failed");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Google sign-in failed");
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async () => {
    setError(null);
    setInfo(null);
    if (!email) {
      setError("Enter your email first, then click Forgot Password.");
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email);
      setInfo(`Reset email sent to ${email}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send reset email");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[5000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className={cn(
          "relative w-full max-w-[400px] md:max-w-[900px] bg-white rounded-2xl shadow-[var(--shadow-modal)] overflow-hidden",
          "flex flex-col md:flex-row max-h-[90vh]"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Brand strip (desktop) */}
        <div className="hidden md:flex md:w-[42%] brand-gradient text-white p-10 flex-col justify-between relative overflow-hidden">
          <div>
            <p className="text-sm font-semibold tracking-wide opacity-90 mb-4">
              Happy NonVeg Pickles
            </p>
            <h2 className="text-3xl font-bold leading-tight mb-3 font-[family-name:var(--font-cormorant)]">
              Authentic Taste, Every Bite.
            </h2>
            <p className="text-white/85 text-sm leading-relaxed">
              Sign in to access exclusive offers, track your orders, and save
              your favourite pickles.
            </p>
          </div>
          <p className="text-xs text-white/60 mt-8">
            Made with love · Nellore, A.P.
          </p>
        </div>

        {/* Form panel */}
        <div className="flex-1 p-6 sm:p-8 relative overflow-y-auto">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[var(--surface-light)] flex items-center justify-center text-[#444] hover:bg-red-50 hover:text-[var(--brand-primary)]"
            aria-label="Close"
          >
            ✕
          </button>

          {/* Mobile brand header */}
          <div className="md:hidden mb-4 pr-8">
            <p className="text-xs font-semibold text-[var(--brand-primary)] uppercase tracking-wide">
              Happy NonVeg Pickles
            </p>
          </div>

          {/* Tabs */}
          <div className="flex rounded-xl bg-[var(--surface-light)] p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={cn(
                "flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all",
                mode === "login"
                  ? "bg-white shadow text-[var(--text-primary)]"
                  : "text-[var(--text-light)]"
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={cn(
                "flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all",
                mode === "signup"
                  ? "bg-white shadow text-[var(--text-primary)]"
                  : "text-[var(--text-light)]"
              )}
            >
              Sign Up
            </button>
          </div>

          <div className="mb-5">
            <h2
              id="auth-modal-title"
              className="text-xl font-bold text-[#111] mb-1"
            >
              {mode === "login" ? "Welcome Back" : "Create Account"}
            </h2>
            <p className="text-sm text-[var(--text-light)]">
              {mode === "login"
                ? "Please enter your details to sign in."
                : "Join us for exclusive offers and faster checkout."}
            </p>
          </div>

          {mode === "signup" && (
            <label className="block mb-3">
              <span className="text-sm font-medium text-[#333] mb-1.5 block">
                Full Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white transition-colors"
                autoComplete="name"
              />
            </label>
          )}

          <label className="block mb-3">
            <span className="text-sm font-medium text-[#333] mb-1.5 block">
              Email Address
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              className="w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white transition-colors"
              autoComplete="email"
            />
          </label>

          <label className="block mb-2">
            <span className="text-sm font-medium text-[#333] mb-1.5 block">
              Password
            </span>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === "login" ? "Enter your password" : "Min. 6 characters"
                }
                className="w-full px-4 py-3 pr-12 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white transition-colors"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    mode === "login" ? handleLogin() : handleSignup();
                  }
                }}
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-light)] font-medium"
              >
                {showPass ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {mode === "login" && (
            <div className="text-right mb-4">
              <button
                type="button"
                onClick={handleForgot}
                className="text-[13px] font-medium text-[var(--brand-primary)] hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {error && (
            <p className="mb-3 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          {info && (
            <p className="mb-3 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
              {info}
            </p>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={mode === "login" ? handleLogin : handleSignup}
            className="w-full py-3.5 rounded-xl brand-gradient text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60 transition-opacity mb-4"
          >
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>

          <div className="relative text-center text-xs text-[var(--text-light)] mb-4">
            <span className="bg-white px-2 relative z-[1]">Or continue with</span>
            <div className="absolute left-0 right-0 top-1/2 h-px bg-[var(--border-subtle)]" />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGoogle}
            className="w-full py-3 rounded-xl border border-[var(--border-subtle)] bg-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[var(--surface-light)] disabled:opacity-60 transition-colors"
          >
            <GoogleIcon />
            Google
          </button>

          <p className="mt-5 text-center text-sm text-[var(--text-light)]">
            {mode === "login" ? (
              <>
                New here?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="font-semibold text-[var(--brand-primary)]"
                >
                  Create Account
                </button>
              </>
            ) : (
              <>
                Already a member?{" "}
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="font-semibold text-[var(--brand-primary)]"
                >
                  Sign In
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
      />
      <path
        fill="#FF3D00"
        d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
      />
      <path
        fill="#1976D2"
        d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
      />
    </svg>
  );
}
