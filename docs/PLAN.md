# ausafkhan.com: fix-up and redesign plan

Status: done (2026-12-03). The redesign merged in PR 1 and ausafkhan.com serves it from a Git deploy. Owner: Ausaf. Decisions below were made by Ausaf on 2026-12-03.

## Where things stood

- The site was deployed to Vercel from a local folder with the CLI. The project (`ausaf-khan`) was not connected to Git, so nothing deployed on push, and the live page was a 9-day-old upload of uncommitted work.
- The repo had one commit ("Initial commit from Create Next App"). Everything since was uncommitted, and there was no GitHub remote.
- No CI.
- The live copy contradicted Ausaf's approved facts (the `portfolio-assistant` corpus):
  - a "Senior software engineer" title, and a "Junior software engineer" title. His official title is Software Engineer throughout.
  - "backend services for a new voice agent". He built the knowledge layer behind it, not the voice agent.
  - the 52x credited to an ETL redesign. It belongs to the distributed harvesting service (about 50M rows a year to about 50M a week).
  - Django in the services list. Dropped: no evidence.
  - "freelance" as the only framing. He is open to AI engineer and backend engineer roles, and also takes freelance projects.
- The design leaned on generic AI-template patterns: a triad tagline ("Scrapers that... Pipelines that... APIs that..."), a three-card services grid, a decorative animated pipeline, and a "tell me what hurts" call to action.

## Decisions

| Topic | Decision |
|---|---|
| GitHub repo | `AusafKhan144/portfolio`, public |
| `upwork-covers/` | Gitignored, kept on disk |
| Availability hours line | Removed. Availability is discussed on a call |
| Design direction | "Engineer's logbook" (below) |

## Steps

1. **Git and GitHub.** Commit the site work, gitignore `upwork-covers/`, create the public repo, push `main`.
2. **Vercel.** Connect the `ausaf-khan` project to the repo, so pushes to `main` deploy to production and pull requests get preview URLs. Confirm ausafkhan.com serves a deployment built from a Git commit.
3. **CI.** GitHub Actions on pull requests and pushes to `main`: `npm ci`, lint, `tsc --noEmit`, `next build`.
4. **Redesign: engineer's logbook.**
   - **Feel:** quiet, editorial, written by a person. A monospace face for labels, dates and numbers, a serif for reading, one accent colour. No gradients, no glassmorphism, no icon grids, no animated decoration.
   - **Hero:** who he is and what he is open to, in plain words, plus three real numbers with context (the warehouse his pipelines feed, the 52x, the per-store bot-protected crawl).
   - **Work:** case studies written as problem, what he did, result, taken from the corpus. Work projects first (harvesting platform, ETL, bot-protected crawling, Data Agent, finance stack), then open source and freelance builds.
   - **Experience:** one entry, Software Engineer at Watch My Competitor since November 2022, with how the role grew.
   - **Freelance:** short, specific, no card grid.
   - **Contact:** Calendly, LinkedIn, GitHub. No pitch line.
   - **Assistant slot:** a reserved place for the portfolio assistant (see below), hidden until it launches.
5. **Deploy and verify.** Push, watch CI and the Vercel production deploy, check ausafkhan.com on phone and desktop widths.

## Where the portfolio assistant goes (Phase 7 of `portfolio-assistant`)

- A launcher button fixed to the bottom right on every page, opening a chat panel. On phones the panel is full screen.
- Starter questions under the hero ("What did he build at Watch My Competitor?", "Is he open to AI engineer roles?") that open the panel with the question filled in.
- A trace panel that can be expanded from each answer, showing retrieval and tool steps.
- The API will live at an `api.ausafkhan.com` subdomain (name still open). CORS allows only `https://ausafkhan.com`.
- Not built in this pass. The layout keeps room for it.
- **Character (decided 2026-12-03):** "Pip", a white clay drop. The launcher is a 64px still moved by CSS; the live 3D character appears in the open chat and loads three.js only when the visitor shows intent. Full spec: [pip/pip-mascot-spec.md](pip/pip-mascot-spec.md). Design history: [assistant-character-brief.md](assistant-character-brief.md).
- **Placement (decided 2026-12-07, "hero companion"):** Ausaf rejected the bottom-right corner on 2026-12-03. Pip now stands in a card in the hero (right column on wide screens, under the intro on phones) with an ask box and three suggestion chips. Once that card scrolls out of view, an "Ask Pip" pill docks at the top right. The chat opens as a full-height side panel, full screen on phones. Pip is public: the `?pip=1` gate is gone.

## Copy rules

- Every fact comes from the `portfolio-assistant` corpus or from Ausaf. Nothing invented.
- No em dashes. Say "grounded", never "trained", about the assistant.
- Never name clients, scrape targets or their vendors, internal repos, or PR numbers and counts. Commit shares are allowed.
- Official title is Software Engineer. Never claim a senior title.
