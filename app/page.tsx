import Link from "next/link";

const trackers = [
  {
    href: "/forms/daily",
    number: "01",
    title: "Daily Work Log",
    description: "Track daily tasks, work hours, progress and blockers.",
    tag: "TEAM PRODUCTIVITY",
  },
  {
    href: "/forms/risk",
    number: "02",
    title: "Risk Register",
    description: "Record project risks, likelihood, impact and mitigation.",
    tag: "RISK MANAGEMENT",
  },
  {
    href: "/forms/finance",
    number: "03",
    title: "Finance Tracker",
    description: "Manage expenses, vendors, payments and budget entries.",
    tag: "FINANCIAL CONTROL",
  },
];

export default function Home() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <Link href="/" className="brand">SWASTHARA<span>.</span></Link>
        <span className="system-status"><i /> TRACKER SYSTEM</span>
      </header>

      <section className="hero">
        <p className="eyebrow">FOUNDER MANAGEMENT / WORKSPACE</p>
        <h1>One workspace.<br /><span>Three trackers.</span></h1>
        <p className="hero-description">
          A central place to record daily work, monitor risks and manage
          project finances.
        </p>
      </section>

      <section className="tracker-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">WORKSPACE</p>
            <h2>Select a tracker</h2>
          </div>
          <span className="tracker-count">03 MODULES</span>
        </div>

        <div className="tracker-grid">
          {trackers.map((tracker) => (
            <Link href={tracker.href} className="tracker-card" key={tracker.href}>
              <div className="card-top">
                <span className="card-number">{tracker.number}</span>
                <span className="card-arrow">↗</span>
              </div>
              <p className="card-tag">{tracker.tag}</p>
              <h3>{tracker.title}</h3>
              <p className="card-description">{tracker.description}</p>
              <div className="card-action">Open tracker <span>→</span></div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="footer">
        <span>SWASTHARA WORKSPACE</span>
        <span>INTERNAL MANAGEMENT PORTAL</span>
      </footer>
    </main>
  );
}
