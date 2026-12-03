const GITHUB = "https://github.com/AusafKhan144";
const LINKEDIN = "https://www.linkedin.com/in/ausaf--khan/";
// Optional: set NEXT_PUBLIC_CONTACT_EMAIL in the Vercel project settings to show an email link.
const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

const WORK = [
  {
    when: "2026",
    title: "semantic-redis-cache",
    blurb:
      "An open-source Python library that answers a repeated question from cache when the new wording means the same thing, so you stop paying for the same LLM call twice.",
    tech: "Python, Redis, sentence embeddings",
    points: [
      "Each question is embedded locally, so the cache adds no per-query embedding bill.",
      "A new question returns the stored answer when it is similar enough. The similarity threshold is yours to tune.",
      "Results say whether they were a hit and how similar they were, with synchronous and async clients.",
      "Seven unit tests, and releases to PyPI are automated with GitHub Actions.",
    ],
    links: [
      { label: "On PyPI", href: "https://pypi.org/project/semantic-redis-cache/" },
      { label: "Source", href: `${GITHUB}/semantic-redis-cache` },
    ],
  },
  {
    when: "2025 to 2026",
    title: "AI-maturity assessment platform",
    blurb:
      "An MVP I built for a founder: organisations answer a scored assessment and receive a radar-chart report with tiered recommendations.",
    tech: "FastAPI, PostgreSQL on Supabase, React, TypeScript",
    points: [
      "Async FastAPI backend with SQLAlchemy and Alembic migrations. Sign-in is handled with Supabase tokens.",
      "Questions are imported from spreadsheets. A scoring engine rates each dimension and an overall maturity level.",
      "Reports are rendered to PDF and stored in cloud storage.",
      "React and TypeScript frontend with charts and subscription tiers.",
    ],
    links: [],
  },
  {
    when: "2026",
    title: "Self-hosted progress dashboard",
    blurb:
      "A personal dashboard for a language-learning service: daily snapshots, trend graphs, a review forecast, and push notifications on your phone from an installable web app.",
    tech: "FastAPI, React, TypeScript, SQLite, Docker",
    points: [
      "A background poller captures a snapshot each day, so trends build up over time.",
      "Web Push reminders arrive even when the app is closed.",
      "Ships as a single container that serves the API and the built frontend.",
    ],
    links: [{ label: "Source", href: `${GITHUB}/renshuu-dash` }],
  },
  {
    when: "2024",
    title: "Carrier registry scraper",
    blurb:
      "Enter a range of carrier numbers and it pulls each carrier's public snapshot from the US federal registry, shows the results in a table, and exports them as CSV.",
    tech: "Scrapy, Flask, pandas",
    points: [
      "A Scrapy spider runs from a simple web form, so non-technical staff can use it.",
      "Paginated results, a loading state, validation and clear error pages.",
      "One-click CSV download.",
    ],
    links: [{ label: "Source", href: `${GITHUB}/safer-crawler` }],
  },
];

const EXPERIENCE = [
  {
    when: "2026 to now",
    title: "Senior software engineer",
    blurb: "At a competitive-intelligence SaaS.",
    points: [
      "Ship updates to the company's production AI agents, improving the market and competitor answers customers receive.",
      "Build backend services for a new voice agent that lets people ask questions by speaking.",
      "Maintain the agents in production, refining how they retrieve and present data.",
    ],
  },
  {
    when: "2024 to 2025",
    title: "Software engineer",
    blurb: "Same company, data platform.",
    points: [
      "Redesigned a monolithic ETL job into an event-driven pipeline on Google Cloud Pub/Sub. The volume it can generate rose from about 50 million rows a year to about 50 million a week, with no added infrastructure (a year-over-year comparison).",
      "Built a FastAPI control plane and React dashboards to schedule, monitor and pull logs for thousands of pipeline jobs. QA and operations use it daily.",
    ],
  },
  {
    when: "2022 to 2024",
    title: "Junior software engineer",
    blurb: "Same company, data collection.",
    points: [
      "Built and maintained site-specific crawlers in Scrapy and Playwright.",
      "Collected millions of rows of data every day.",
    ],
  },
];

export default function Home() {
  return (
    <div className="frame">
      <aside className="rail">
        <p className="name">Ausaf Khan</p>
        <p className="role">Backend and AI engineer, freelance</p>
        <p className="status"><i aria-hidden="true" /> Taking on new projects</p>
        <p className="role" style={{ marginTop: "0.9rem" }}>Lahore, UTC+5</p>
        <ul className="rail-links">
          <li><a href={LINKEDIN}>LinkedIn</a></li>
          <li><a href={GITHUB}>GitHub</a></li>
          {EMAIL && <li><a href={`mailto:${EMAIL}`}>Email</a></li>}
        </ul>
        <ul className="jump" aria-label="Sections">
          <li><a href="#work">Selected work</a></li>
          <li><a href="#experience">Experience</a></li>
          <li><a href="#offer">What I take on</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </aside>

      <main className="main">
        <section className="hero">
          <h1>I build the backends that data and AI features depend on.</h1>
          <p className="lede">
            Scrapers that survive site changes. Pipelines that hold up at volume. APIs your team can read. LLM
            features that stop paying for the same answer twice.
          </p>

          <svg
            className="pipeline"
            viewBox="0 0 880 100"
            role="img"
            aria-label="A data pipeline: crawl, queue, store, answer"
          >
            <path className="rail-base" d="M20 40 H250 C290 40 290 20 330 20 H520 C560 20 560 52 600 52 H860" />
            <path className="rail-path" pathLength="1" d="M20 40 H250 C290 40 290 20 330 20 H520 C560 20 560 52 600 52 H860" />
            <g className="n1"><circle className="node" cx="20" cy="40" r="8" /><text x="8" y="76">crawl</text></g>
            <g className="n2"><circle className="node" cx="330" cy="20" r="8" /><text x="330" y="56" textAnchor="middle">queue</text></g>
            <g className="n3"><circle className="node" cx="600" cy="52" r="8" /><text x="600" y="88" textAnchor="middle">store</text></g>
            <g className="n4"><circle className="node" cx="860" cy="52" r="8" /><text x="860" y="88" textAnchor="end">answer</text></g>
          </svg>
        </section>

        <section className="section" id="work" aria-labelledby="work-h">
          <h2 id="work-h">Selected work</h2>
          {WORK.map((w) => (
            <article className="row" key={w.title}>
              <div className="when">{w.when}</div>
              <div>
                <h3>{w.title}</h3>
                <p>{w.blurb}</p>
                <p className="tech">{w.tech}</p>
                <details>
                  <summary>What I built</summary>
                  <ul>{w.points.map((p) => <li key={p}>{p}</li>)}</ul>
                </details>
                {w.links.length > 0 && (
                  <div className="links">
                    {w.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>

        <section className="section" id="experience" aria-labelledby="exp-h">
          <h2 id="exp-h">Four years in production</h2>
          {EXPERIENCE.map((e) => (
            <article className="row" key={e.title}>
              <div className="when">{e.when}</div>
              <div>
                <h3>{e.title}</h3>
                <p className="tech" style={{ marginTop: "0.2rem" }}>{e.blurb}</p>
                <details>
                  <summary>What I did</summary>
                  <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
                </details>
              </div>
            </article>
          ))}
        </section>

        <section className="section" id="offer" aria-labelledby="offer-h">
          <h2 id="offer-h">What I take on</h2>
          <div className="offer">
            <div>
              <h3>Web scraping and data pipelines</h3>
              <p>Public web data delivered clean and on schedule to a sheet, a database or BigQuery, with checks that tell you when a source changes.</p>
            </div>
            <div>
              <h3>Backends and APIs</h3>
              <p>FastAPI or Django services with sign-in, tests, deployment and handover notes, so your team can own them.</p>
            </div>
            <div>
              <h3>AI and LLM features</h3>
              <p>Retrieval over your documents, agents wired into your systems, a test set that measures quality, and caching that keeps the bill down.</p>
            </div>
          </div>
          <div className="prose" style={{ marginTop: "2.75rem" }}>
            <p>
              Each project has a fixed price agreed after a short scoping conversation. If you would rather judge the
              work first, I can start with a small paid first step. You get written updates, milestones you can check,
              and you own the code and the data.
            </p>
            <p>
              I am free before 2 pm and after 10 pm Pakistan time (UTC+5) and on weekends, and I work mostly in writing.
            </p>
          </div>
        </section>

        <section className="section" id="contact" aria-labelledby="contact-h">
          <h2 id="contact-h" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Contact</h2>
          <p className="contact-big">Tell me what you are trying to get done and what hurts today.</p>
          <p className="prose">
            The quickest way to reach me is a message on <a href={LINKEDIN}>LinkedIn</a>
            {EMAIL ? <>, or by <a href={`mailto:${EMAIL}`}>email</a></> : null}. My code is on <a href={GITHUB}>GitHub</a>.
          </p>
        </section>

        <p className="foot">Ausaf Khan, Lahore. 2026.</p>
      </main>
    </div>
  );
}
