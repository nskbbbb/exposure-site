import Link from "next/link";

export default function FlamesPage() {
  return (
    <main className="shell" style={{ paddingTop: 36, paddingBottom: 72, maxWidth: 820 }}>
      <Link className="brand" href="/">vnrdates<span>.com</span></Link>
      <p className="eyebrow" style={{ marginTop: 48 }}>The classic name game</p>
      <h1 style={{ fontSize: "clamp(2.4rem, 6vw, 4rem)", letterSpacing: "-2px" }}>FLAMES is coming back. 🔥</h1>
      <p className="lead">The familiar F-L-A-M-E-S game will be available as a light-hearted extra for verified adults — including after a mutual match.</p>
      <section className="safety" style={{ marginTop: 32 }}>
        <h2>Not available in this preview</h2>
        <p>We are keeping FLAMES inside the verified 18+ area until age checks and account controls are ready. The game is for entertainment only and does not predict real relationships.</p>
      </section>
      <Link href="/">← Back to vnrdates.com</Link>
    </main>
  );
}
