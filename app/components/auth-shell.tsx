"use client";

import Link from "next/link";

type AuthShellProps = {
  mode: "login" | "signup";
};

export function AuthShell({ mode }: AuthShellProps) {
  const isSignup = mode === "signup";

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <Link className="brand" href="/">vnrdates<span>.com</span></Link>
        <p className="auth-kicker">{isSignup ? "Your campus circle starts here" : "Good to see you again"}</p>
        <h1>{isSignup ? "Join your people." : "Welcome back."}</h1>
        <p className="auth-intro">
          {isSignup
            ? "Student accounts are not open yet. We are finishing age checks, college verification and safety controls first."
            : "Sign-in will be available when the verified student platform is ready."}
        </p>
        <div className="notice" role="status">
          <strong>Registration is not open yet</strong>
          <span>
            Please do not send passwords, college ID cards or personal documents through this preview.
            The secure verification flow is still being developed.
          </span>
        </div>
        <button className="auth-button" type="button" disabled>
          {isSignup ? "Coming soon" : "Sign-in coming soon"}
        </button>
        <p className="auth-foot">
          {isSignup ? "Already have an account? " : "New to vnrdates.com? "}
          <Link href={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Log in" : "Create an account"}
          </Link>
        </p>
        <Link className="back-link" href="/">← Back to home</Link>
      </div>
    </main>
  );
}
