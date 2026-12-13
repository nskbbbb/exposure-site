import Link from "next/link";

export default function HomePage() {
  return (
    <div className="shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="vnrdates.com home">
          vnrdates<span>.com</span>
        </Link>
        <nav style={{ display: "flex", alignItems: "center", gap: 18, fontSize: ".92rem", fontWeight: 700 }}>
          <Link href="/flames">FLAMES</Link>
          <Link href="/login">Log in</Link>
          <Link href="/signup" style={{ background: "#ef6f91", color: "#fff", padding: "10px 16px", borderRadius: 99, textDecoration: "none" }}>Join soon</Link>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div>
            <div className="eyebrow">Meet people. Find your circle.</div>
            <h1>Your campus.<br /><em>Your people.</em></h1>
            <p className="lead">
              A place for VNR VJIET students to meet through shared interests,
              build friendships and — for adults — explore meaningful connections.
            </p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit">💗</div>
            <div className="float f1">New friends ✨</div>
            <div className="float f2">Shared interests 🎧</div>
            <div className="float f3">Campus life 🎓</div>
          </div>
        </section>

        <section aria-labelledby="tracks-heading">
          <h2 className="section-title" id="tracks-heading">Two age groups. Clear boundaries.</h2>
          <p className="section-copy">Different experiences, with safeguards designed around the people using them.</p>
          <div className="tracks">
            <article className="track">
              <div className="icon">🌱</div>
              <h3>Ages 13–17</h3>
              <p>Friendship and shared-interest discovery only. No dating features and no discovery or private chats with adults.</p>
              <span className="tag">Friendship space</span>
            </article>
            <article className="track adult">
              <div className="icon">💞</div>
              <h3>Ages 18+</h3>
              <p>Find friends and, if you choose, explore dating with other verified adults in your age group.</p>
              <span className="tag">Friendship + optional dating</span>
            </article>
          </div>
        </section>

        <section className="flames" aria-labelledby="flames-heading">
          <div className="mark" aria-hidden="true">🔥💘</div>
          <div>
            <h2 id="flames-heading">A little FLAMES, too.</h2>
            <p>
              The classic FLAMES game will return as an optional extra in the 18+ space:
              play it with someone after a mutual match, or enjoy the name game on its own.
              It is just for fun — not a compatibility test.
            </p>
          </div>
        </section>

        <section className="safety">
          <h2>Safety comes before sign-ups.</h2>
          <p>
            Accounts, age checks, student verification, private profiles, reporting and
            messaging controls are still being built. Registration and matching are not
            open yet. Discovery and chat will remain disabled until age separation and
            access controls are implemented and tested.
          </p>
        </section>
      </main>

      <footer>
        <span>© 2026 vnrdates.com</span>
        <span><Link href="/safety">Safety &amp; privacy</Link> · Student community concept</span>
      </footer>
    </div>
  );
}
