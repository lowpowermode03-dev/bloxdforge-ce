"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Mail, LockKeyhole } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup" | "forgot" | "recovery";
const PRODUCTION_ORIGIN = "https://planet-bloxd.vercel.app";

function LoginForm() {
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const nextPath = useMemo(() => {
    const requested = searchParams.get("next") ?? "/studio/workshop";
    return requested.startsWith("/") && !requested.startsWith("//") ? requested : "/studio/workshop";
  }, [searchParams]);

  useEffect(() => {
    if (searchParams.get("mode") === "recovery") setMode("recovery");
    if (searchParams.get("confirmed") === "1") setNotice("Email confirmed. You can now sign in.");

    if (searchParams.get("mode") !== "recovery") {
      const supabase = createClient();
      if (!supabase) return;
      let active = true;
      void (async () => {
        const result = await supabase.auth.getUser();
        if (active && result.data.user) window.location.replace(nextPath);
      })();
      return () => { active = false; };
    }
  }, [nextPath, searchParams]);

  const clearMessages = () => {
    setNotice("");
    setErrorMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();
    const supabase = createClient();
    if (!supabase) {
      setErrorMessage("Account sign-in is not configured. Please try again later.");
      return;
    }
    if (mode === "signup" && password.length < 8) {
      setErrorMessage("Use a password with at least 8 characters.");
      return;
    }
    if ((mode === "signup" || mode === "recovery") && password !== confirmPassword) {
      setErrorMessage("The passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        window.location.replace(nextPath);
        return;
      }

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${PRODUCTION_ORIGIN}/login?confirmed=1&next=${encodeURIComponent(nextPath)}`,
          },
        });
        if (error) throw error;
        if (data.session) {
          window.location.replace(nextPath);
          return;
        }
        setNotice("Account created. Check your inbox to confirm your email, then sign in here.");
        return;
      }

      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${PRODUCTION_ORIGIN}/login?mode=recovery&next=${encodeURIComponent(nextPath)}`,
        });
        if (error) throw error;
        setNotice("If an account exists for that email, a password reset link is on its way.");
        return;
      }

      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setMode("signin");
      setPassword("");
      setConfirmPassword("");
      setNotice("Password updated. Sign in with your new password.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not complete that account request.");
    } finally {
      setBusy(false);
    }
  };

  const heading = mode === "signin" ? "Welcome back" : mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : "Choose a new password";
  const submitLabel = mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Update password";

  return (
    <main className="min-h-screen bg-[#050510] px-4 py-10 text-white flex items-center justify-center">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-text-muted hover:text-white"><ArrowLeft size={16} /> Back to PlanetBloxd</Link>
        <section className="rounded-2xl border border-surface-border bg-background p-6 sm:p-8 shadow-2xl">
          <div className="mb-7 flex items-center gap-3">
            <Image src="/icon.svg" alt="" width={42} height={42} />
            <div><p className="text-xs uppercase tracking-[0.2em] text-primary">PlanetBloxd</p><h1 className="mt-1 text-2xl font-bold">{heading}</h1></div>
          </div>

          {mode !== "recovery" && <p className="mb-5 text-sm text-text-muted">Sign in or create an account to publish creations to the community Workshop.</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode !== "recovery" && <label className="block text-xs font-semibold text-text-muted">Email address
              <span className="mt-1.5 flex items-center gap-2 rounded-lg border border-surface-border bg-surface-hover px-3 focus-within:border-primary"><Mail size={16} className="text-text-subtle" /><input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full bg-transparent py-3 text-sm text-white outline-none" placeholder="you@example.com" /></span>
            </label>}
            {mode !== "forgot" && <label className="block text-xs font-semibold text-text-muted">{mode === "recovery" ? "New password" : "Password"}
              <span className="mt-1.5 flex items-center gap-2 rounded-lg border border-surface-border bg-surface-hover px-3 focus-within:border-primary"><LockKeyhole size={16} className="text-text-subtle" /><input type={showPassword ? "text" : "password"} required minLength={mode === "signin" ? 1 : 8} autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full bg-transparent py-3 text-sm text-white outline-none" placeholder={mode === "signin" ? "Your password" : "At least 8 characters"} /><button type="button" onClick={() => setShowPassword((value) => !value)} className="text-text-subtle hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span>
            </label>}
            {(mode === "signup" || mode === "recovery") && <label className="block text-xs font-semibold text-text-muted">Confirm password
              <span className="mt-1.5 flex items-center gap-2 rounded-lg border border-surface-border bg-surface-hover px-3 focus-within:border-primary"><LockKeyhole size={16} className="text-text-subtle" /><input type={showPassword ? "text" : "password"} required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full bg-transparent py-3 text-sm text-white outline-none" placeholder="Re-enter password" /></span>
            </label>}
            {notice && <p role="status" className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">{notice}</p>}
            {errorMessage && <p role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{errorMessage}</p>}
            <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-wait disabled:opacity-50">
              {busy ? <Loader2 size={16} className="animate-spin" /> : null}{submitLabel}
            </button>
          </form>

          <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
            {mode === "signin" && <><button onClick={() => { clearMessages(); setMode("forgot"); }} className="text-text-muted hover:text-white">Forgot password?</button><button onClick={() => { clearMessages(); setMode("signup"); }} className="text-primary hover:underline">Create account</button></>}
            {mode === "signup" && <button onClick={() => { clearMessages(); setMode("signin"); }} className="text-primary hover:underline">Already have an account? Sign in</button>}
            {mode === "forgot" && <button onClick={() => { clearMessages(); setMode("signin"); }} className="text-primary hover:underline">Back to sign in</button>}
            {mode === "recovery" && <button onClick={() => { clearMessages(); setMode("signin"); }} className="text-primary hover:underline">Back to sign in</button>}
          </div>
          <p className="mt-6 text-xs leading-relaxed text-text-subtle">Your account is secured by PlanetBloxd’s authentication service. Use a unique password and never share it.</p>
        </section>
      </div>
    </main>
  );
}

export default function LoginClient() {
  return <Suspense fallback={<div className="min-h-screen bg-[#050510]" />}><LoginForm /></Suspense>;
}
