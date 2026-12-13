import Link from "next/link";

export default function SafetyPage() {
  return (
    <main className="shell" style={{ paddingTop: 36, paddingBottom: 72, maxWidth: 820 }}>
      <Link className="brand" href="/">vnrdates<span>.com</span></Link>
      <h1 style={{ fontSize: "clamp(2.2rem, 6vw, 3.6rem)", letterSpacing: "-2px" }}>Safety &amp; privacy</h1>
      <p className="lead">The platform is in development. Accounts, discovery, matching and messaging are not open.</p>
      <h2 className="section-title">Age-separated experiences</h2>
      <p className="section-copy">The proposed experience separates users aged 13–17 from adults aged 18+. Teen accounts would be limited to friendship features. Adult dating features would be restricted to verified adults. No cross-age discovery or messaging is permitted.</p>
      <h2 className="section-title">Verification and data minimisation</h2>
      <p className="section-copy">Student verification documents must be private, accessible only to the account holder and authorised reviewers, and deleted when no longer needed. They must never appear in public profiles or discovery results.</p>
      <h2 className="section-title">Before launch</h2>
      <p className="section-copy">We still need to complete legal and safeguarding review, establish age and (where required) parental-consent verification, test database access controls, and implement reporting, blocking and moderation. Do not submit identity documents until an official secure verification flow is available.</p>
      <p><Link href="/">← Back to home</Link></p>
    </main>
  );
}
