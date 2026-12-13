"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "../../lib/supabase/client";

type AuthShellProps = { mode: "login" | "signup" };

export function AuthShell({ mode }: AuthShellProps) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const supabase = createClient();
      if (isSignup) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/profile/create`,
          },
        });
        if (authError) throw authError;
        if (data.session) router.push("/profile/create");
        else setMessage("Check your email and confirm your address. Then sign in to continue to student verification.");
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
        router.push("/profile/create");
        router.refresh();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const queryError = searchParams.get("error");
  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <Link className="brand" href="/">vnrdates<span>.com</span></Link>
        <p className="auth-kicker">{isSignup ? "Your campus circle starts here" : "Good to see you again"}</p>
        <h1>{isSignup ? "Join your people." : "Welcome back."}</h1>
        <p className="auth-intro">
          {isSignup
            ? "Create an account with your college or personal email. Student verification is required before community access."
            : "Sign in to continue your student profile and verification."}
        </p>
        {queryError && <div className="notice" role="alert">Email confirmation did not complete. Please try the link again or sign in.</div>}
        <form onSubmit={submit} className="auth-form">
          <label className="field-label">Email address
            <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          <label className="field-label">Password
            <input type="password" autoComplete={isSignup ? "new-password" : "current-password"} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}
          <button className="auth-button" type="submit" disabled={busy}>
            {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
          </button>
        </form>
        <div className="notice" role="note">
          <strong>Verification is still required</strong>
          <span>Creating an account does not unlock discovery or messaging. You must submit student details and ID proof and wait for admin approval. Do not upload documents until the secure submission step is available.</span>
        </div>
        <p className="auth-foot">
          {isSignup ? "Already have an account? " : "New to vnrdates.com? "}
          <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link>
        </p>
        <Link className="back-link" href="/">← Back to home</Link>
      </div>
      <style jsx>{`
        .auth-form{display:grid;gap:12px;margin:22px 0}
        .field-label{display:grid;gap:7px;font-size:.88rem;font-weight:700;color:#393449}
        .field-label input{width:100%;box-sizing:border-box;border:1px solid #e9e1e4;border-radius:12px;padding:13px;background:#fff;color:#25213b;font:500 .95rem 'DM Sans',sans-serif}
        .field-label input:focus{outline:2px solid #ef8ca5;outline-offset:1px}
        .auth-error,.auth-success{font-size:.85rem;line-height:1.5;margin:0;padding:10px 12px;border-radius:10px}
        .auth-error{color:#9d263e;background:#fff0f2}.auth-success{color:#28653b;background:#eff9f1}
        .auth-button:disabled{opacity:.65;cursor:wait}
      `}</style>
    </main>
  );
}
