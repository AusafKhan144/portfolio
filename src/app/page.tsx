import PipHero from "@/components/pip/PipHero";
// Every fact on this page comes from the portfolio-assistant corpus. Nothing invented.
// Internal system and repo names stay off the page: each system is described by what it does.

const GITHUB = "https://github.com/AusafKhan144";
const LINKEDIN = "https://www.linkedin.com/in/ausaf--khan/";
const CALENDLY = "https://calendly.com/kausaf141/30min";
// Public copy of the CV: no phone number or email. Rebuild it from the lane 2 CV when that changes.
const CV = "/Ausaf_Khan_CV.pdf";
// Optional: set NEXT_PUBLIC_CONTACT_EMAIL in the Vercel project settings to show an email link.
const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

type Case = {
  when: string;
  title: string;
  problem: string;
  did: string;
  result: string;
  stack: string;
};

const WORK: Case[] = [
  {
    when: "May 2025 to now",
    title: "Distributed crawl workers on Pub/Sub",
    problem:
      "Pub/Sub delivers each message at least once, crawls can run for hours, and many workers run at the same time. Done naively, that means duplicate batches, stuck messages and retry loops that never end.",
    did:
      "Built the service. The backend takes a Postgres advisory lock per job and removes duplicate batches by content hash before anything is crawled. Workers pull up to 50 messages at a time and extend their leases for long scrapes. A batch gets 3 delivery attempts, then is marked Failed, and a harvest with zero rows counts as a failure, not a success.",
    result:
      "Collection on the projects moved onto it went from about 50M rows a year with the old scrapers to about 50M rows a week, roughly 52x. Every crawl is visible as a job with batches that are clearly Completed or Failed. I have written about 70% of its commits.",
    stack: "Python, GCP Pub/Sub, Cloud Storage, Kubernetes",
  },
  {
    when: "Oct 2024 to now",
    title: "Orchestration backend and QA dashboard",
    problem:
      "By late 2024 the company had hundreds of spiders and no single place that knew what had run, what had failed and what had reached the client.",
    did:
      "Created a FastAPI backend with datasets, websites, jobs, batches and pipelines as first-class models, and a React dashboard the data team uses to check runs.",
    result:
      "It became the place that answers those questions. I have written about 72% of the backend's commits and about 65% of the dashboard's.",
    stack: "FastAPI, PostgreSQL, React",
  },
  {
    when: "Nov 2024 to now",
    title: "Event-driven ETL framework",
    problem:
      "Every client dataset needed its scraped files merged, cleaned, compared with the previous run, validated and loaded into BigQuery, and each of those steps was its own piece of work.",
    did:
      "Designed a framework of stages driven by Pub/Sub. Consolidation reads with 8 parallel workers, every stage writes its output back to storage so each step can be checked, failures get 3 delivery attempts, and BigQuery loads only append, so a bad config cannot quietly create a stray table.",
    result:
      "About 75 datasets run on it, and a new source is added without touching the core. I designed the framework and its stage runner; a teammate has since written more of the per-dataset pipelines than I have.",
    stack: "Python, Pub/Sub, Cloud Storage, BigQuery",
  },
  {
    when: "2023 to now",
    title: "Crawlers, and bot-protected retail sites",
    problem:
      "Some large retail sites sit behind commercial bot protection. The company was paying a hosted browser API per page, and it needed every store's prices across rosters of thousands of stores.",
    did:
      "Moved this crawling to self-hosted Camoufox, a hardened Firefox build, running through residential proxies, with one warmed session and three candidate IPs per store. The work runs on the crawl workers above, so it scales by adding workers instead of buying more API calls.",
    result:
      "One store comes back with 233 rows, every row priced, in about 4.5 minutes. Overall I have built 250+ crawlers across 30+ client projects.",
    stack: "Python, Scrapy, Playwright, Camoufox",
  },
  {
    when: "Aug 2025 to now",
    title: "Natural-language-to-SQL endpoint",
    problem:
      "The data team wanted to ask plain-English questions over daily product snapshots, without a model ever being able to change or overload the database.",
    did:
      "Wrote every part: the query flow, the Gemini integration, a SQL validator and the security tests. The model's output is never trusted. The validator accepts a single SELECT, checked by parsing, and fails closed on any table it cannot identify. Queries run under a read-only role on a read replica with a 30-second timeout, and results are capped at 1,000 rows.",
    result:
      "People query the data without writing SQL, with a chart and short commentary. I hardened it after a pen test, and a dedicated test suite covers the validator and the read-only path.",
    stack: "FastAPI, Gemini, PostgreSQL, sqlparse",
  },
  {
    when: "Jul 2024 to now",
    title: "Finance data stack",
    problem: "Clients compare companies that report in different currencies and on different calendars.",
    did:
      "Created the collector for financials, share prices, SEC filings and FX rates; became the main author of the results API (currency conversion, growth rates, last-twelve-months figures); and started the forecasting service, an ensemble of Prophet, SARIMA and ETS with a 4-quarter horizon.",
    result:
      "Three services that work together over Pub/Sub. I have written about 59% of the collector's commits and about 65% of the API's.",
    stack: "Python, FastAPI, PostgreSQL, BigQuery, Prophet",
  },
];

type Entry = { when: string; title: string; body: string; stack: string; links?: { label: string; href: string }[] };

const OWN: Entry[] = [
  {
    when: "Nov 2026",
    title: "leadcheck",
    body:
      "Finds rows in B2B lead lists where a LinkedIn URL or email belongs to someone else. Most checks are deterministic, including an assignment-problem solve that catches shifted joins; only the ambiguous rows go to a Claude tool loop, and low-confidence verdicts go to a human. On a 43-row labelled set, rules alone pass 81.4% of rows and the full pipeline passes all of them. The README says plainly that the set is small and that a held-out set is still needed.",
    stack: "Python, Pydantic, SciPy, Claude API",
    links: [{ label: "Source", href: `${GITHUB}/leadcheck` }],
  },
  {
    when: "2026",
    title: "semantic-redis-cache",
    body:
      "An open-source Python library that answers a repeated question from cache when the new wording means the same thing, so you stop paying for the same LLM call twice. Embeddings are computed locally, the similarity threshold is yours to set, and every result says whether it was a hit.",
    stack: "Python, Redis, sentence-transformers",
    links: [
      { label: "PyPI", href: "https://pypi.org/project/semantic-redis-cache/" },
      { label: "Source", href: `${GITHUB}/semantic-redis-cache` },
    ],
  },
  {
    when: "2025 to 2026",
    title: "AI-maturity assessment platform",
    body:
      "A freelance MVP for a founder. Organisations answer a scored assessment and receive a radar-chart report with tiered recommendations, rendered to PDF.",
    stack: "FastAPI, PostgreSQL on Supabase, React, TypeScript",
  },
  {
    when: "2026",
    title: "Self-hosted progress dashboard",
    body:
      "Daily snapshots, trend graphs and a review forecast for a language-learning service, with phone notifications from an installable web app. Ships as one container.",
    stack: "FastAPI, React, SQLite, Docker",
    links: [{ label: "Source", href: `${GITHUB}/renshuu-dash` }],
  },
  {
    when: "2024",
    title: "Carrier registry scraper",
    body:
      "Pulls public carrier snapshots from the US federal registry for a range of carrier numbers, from a simple web form, with CSV export.",
    stack: "Scrapy, Flask, pandas",
    links: [{ label: "Source", href: `${GITHUB}/safer-crawler` }],
  },
];

function SectionHead({ id, title, label }: { id: string; title: string; label: string }) {
  return (
    <div className="section-head">
      <h2 id={id}>{title}</h2>
      <span className="mono">{label}</span>
    </div>
  );
}

export default function Home() {
  return (
    <div className="page">
      <header className="masthead mono">
        <span>Ausaf Khan / Lahore, UTC+5</span>
        <nav aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#freelance">Freelance</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className="intro" aria-labelledby="intro-h">
          <div className="intro-grid">
            <div className="intro-text">
          <h1 id="intro-h">I build the systems that collect, process and deliver data, and the AI features on top of them.</h1>
          <p>
            I am a software engineer at Watch My Competitor, a UK competitive-intelligence SaaS. I joined in November
            2022 writing scrapers and grew into owning how the company&apos;s data is collected, processed and delivered:
            orchestration, distributed crawl workers and an event-driven ETL framework. Over the last year I have moved
            into AI, with a natural-language-to-SQL endpoint and a question-answering service over uploaded CSVs.
          </p>
          <p className="open">
            I am open to AI engineer and backend engineer roles, and I take on freelance projects.{" "}
            <a href={CALENDLY}>Book a 30-minute call</a>.
          </p>
            </div>
            <PipHero />
          </div>

          <dl className="figures">
            <div>
              <dt>5B+ rows</dt>
              <dd>in the BigQuery warehouse my pipelines feed. The company&apos;s total, not mine alone.</dd>
            </div>
            <div>
              <dt>~52x</dt>
              <dd>more rows after I built distributed crawl workers: about 50M a year to about 50M a week.</dd>
            </div>
            <div>
              <dt>233 rows</dt>
              <dd>from one bot-protected retail store in about 4.5 minutes, every row priced, on self-hosted browsers.</dd>
            </div>
          </dl>
        </section>

        <section className="section" id="work" aria-labelledby="work-h">
          <SectionHead id="work-h" title="Selected work" label="Watch My Competitor" />
          {WORK.map((w) => (
            <article className="entry" key={w.title}>
              <div className="when mono">{w.when}</div>
              <div>
                <h3>{w.title}</h3>
                <dl className="case">
                  <div><dt>Problem</dt><dd>{w.problem}</dd></div>
                  <div><dt>What I did</dt><dd>{w.did}</dd></div>
                  <div><dt>Result</dt><dd>{w.result}</dd></div>
                </dl>
                <p className="stack mono">{w.stack}</p>
              </div>
            </article>
          ))}
          <p className="section-note">
            Also: a question-answering service over uploaded CSVs (Aug 2025), the knowledge layer behind the
            company&apos;s voice agent, and contributions to another team&apos;s AI chat backend, including moving all of
            its model calls behind one gateway with a CI check that blocks direct provider clients.
          </p>
        </section>

        <section className="section" id="projects" aria-labelledby="projects-h">
          <SectionHead id="projects-h" title="Open source and freelance" label="Outside the day job" />
          {OWN.map((p) => (
            <article className="entry" key={p.title}>
              <div className="when mono">{p.when}</div>
              <div>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <p className="stack mono">{p.stack}</p>
                {p.links && (
                  <div className="links mono">
                    {p.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>

        <section className="section" id="experience" aria-labelledby="exp-h">
          <SectionHead id="exp-h" title="Experience" label="About four years" />
          <article className="entry">
            <div className="when mono">Nov 2022 to now</div>
            <div>
              <h3>Software Engineer, Watch My Competitor</h3>
              <p>
                Remote from Lahore. I started on the spider projects, created about 27 of them, and learned what breaks
                at scale: retries, proxies, blocked requests, and empty pages that look like successes. From mid-2024 I
                built the finance data stack, then the harvesting platform around the scrapers, and since August 2025
                the AI work above. What I enjoy most is owning a system end to end, from the queue to the dashboard.
              </p>
            </div>
          </article>
          <article className="entry">
            <div className="when mono">Mar 2023</div>
            <div>
              <h3>BSc Computer Science, University of Central Punjab</h3>
              <p>Lahore. I started work a few months before graduating.</p>
            </div>
          </article>
        </section>

        <section className="section" id="freelance" aria-labelledby="freelance-h">
          <SectionHead id="freelance-h" title="Freelance" label="Alongside the full-time role" />
          <div className="plain">
            <p>
              I take on web scraping and data pipelines, FastAPI backends, and AI features such as retrieval over your
              documents, with a test set that measures quality.
            </p>
            <ul>
              <li>A fixed price, agreed after a short scoping conversation.</li>
              <li>If you would rather judge the work first, a small paid first step.</li>
              <li>Written updates, milestones you can check, and you own the code and the data.</li>
            </ul>
          </div>
        </section>

        <section className="section" id="contact" aria-labelledby="contact-h">
          <SectionHead id="contact-h" title="Contact" label="Lahore, UTC+5" />
          <ul className="contact-list">
            <li><span className="mono">Call</span><a href={CALENDLY}>Book 30 minutes on Calendly</a></li>
            <li><span className="mono">LinkedIn</span><a href={LINKEDIN}>linkedin.com/in/ausaf--khan</a></li>
            <li><span className="mono">GitHub</span><a href={GITHUB}>github.com/AusafKhan144</a></li>
            <li><span className="mono">CV</span><a href={CV} download>Download the CV (PDF)</a></li>
            {EMAIL && <li><span className="mono">Email</span><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>}
          </ul>
        </section>
      </main>

      <footer className="foot mono">Ausaf Khan, Lahore. 2026.</footer>
    </div>
  );
}
