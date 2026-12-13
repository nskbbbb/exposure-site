import Link from "next/link";

export default function HomePage() {
  return (
    <div className="shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="vnrdates.com home">
          vnrdates<span>.com</span>
        </Link>
        <nav aria-label="Main navigation" style={{ display: "flex", alignItems: "center", gap: 18, fontSize: ".92rem", fontWeight: 700 }}>
          <a href="#friendships">Friendships</a>
          <a href="#dating">Dating</a>
          <Link href="/login">Log in</Link>
          <Link href="/signup" style={{ background: "#ef6f91", color: "#fff", padding: "10px 16px", borderRadius: 99, textDecoration: "none" }}>Join soon</Link>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div>
            <div className="eyebrow">Made for the VNR VJIET community</div>
            <h1>Meet your people.<br /><em>Make a connection.</em></h1>
            <p className="lead">
              vnrdates is a campus community built around friendship first and
              meaningful dating for adults. Find people with shared interests,
              make new friends and discover connections at your own pace.
            </p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit">💗</div>
            <div className="float f1">New friends ✨</div>
            <div className="float f2">Real connections 💬</div>
            <div className="float f3">Campus life 🎓</div>
          </div>
        </section>

        <section aria-labelledby="tracks-heading">
          <h2 className="section-title" id="tracks-heading">Find the kind of connection you want.</h2>
          <p className="section-copy">Friendships are at the heart of vnrdates. Dating is an optional experience available only to verified adults.</p>
          <div className="tracks">
            <article className="track" id="friendships">
              <div className="icon">🫶</div>
              <h3>Friendships</h3>
              <p>Meet fellow students, connect over music, interests, clubs and campus life, and build your circle.</p>
              <span className="tag">The community starts here</span>
            </article>
            <article className="track adult" id="dating">
              <div className="icon">💞</div>
              <h3>Dating — 18+ only</h3>
              <p>Verified adults can opt into dating and discover other adults looking for a genuine connection.</p>
              <span className="tag">Optional adult experience</span>
            </article>
          </div>
        </section>

        <section className="flames" aria-labelledby="flames-heading">
          <div className="mark" aria-hidden="true">🔥</div>
          <div>
            <p className="eyebrow" style={{ margin: "0 0 8px" }}>A side feature</p>
            <h2 id="flames-heading">Still love FLAMES?</h2>
            <p>
              The classic name game will live in its own small section of vnrdates.
              Use it for fun on its own or with someone after a mutual adult match.
              FLAMES is an extra — friendships and connections are the main experience.
            </p>
            <p style={{ marginTop: 14 }}><Link href="/flames">Open FLAMES →</Link></p>
          </div>
        </section>

        <section className="safety">
          <h2>Built with clear age boundaries.</h2>
          <p>
            Ages 13–17 are limited to a separate friendship-only space. Dating is
            restricted to verified adults aged 18 and over. Teen and adult accounts
            will never share discovery or messaging. Registration, discovery and chat
            remain closed while verification, safeguarding, privacy and access controls
            are completed and tested.
          </p>
        </section>
      </main>

      <footer>
        <span>© 2026 vnrdates.com</span>
        <span><Link href="/safety">Safety &amp; privacy</Link> · Student community</span>
      </footer>
    </div>
  );
}
