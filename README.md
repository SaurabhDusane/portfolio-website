# Saurabh Dusane — Portfolio

Personal portfolio of Saurabh Nilesh Dusane (ML, AI & data engineer). Built with Next.js 16
(App Router, static export), React 19 and Tailwind CSS 4.

## Develop

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
```

The site is exported as static HTML to `out/` (`output: "export"` in `next.config.ts`)
and deployed on Vercel (`vercel.json`); `netlify.toml` mirrors the same setup. The public address
comes from the Vercel project’s production domain (see `lib/site.ts`).

## Checks

```bash
npm run lint
npm run typecheck
npm run build
npm run check:assets   # missing files, resume and image sizes, photo metadata
npm run check:layout   # needs a build in ./out
npm run check:resume   # every resume version fits on one page; needs a build
npm run check:links    # outside links (Medium, GitHub, ...); needs a build
npm run check:lighthouse  # Lighthouse on the main pages; needs a build
```

`check:layout` serves the static export and opens every page in `sitemap.xml` (plus the
404 page) at phone, tablet and desktop widths in light and dark mode. It fails on
horizontal scroll, content past the viewport edge, clipped text, broken images,
diagrams that never render, console errors and dead internal links. CI
(`.github/workflows/ci.yml`) runs the first six on every push to `main` and every pull request.
`.github/workflows/weekly-check.yml` runs the link and Lighthouse checks every Monday and
opens (or updates) a GitHub issue labelled `site-health` when something needs a look.

The home page's "Currently building" cards read each repo's latest commit from GitHub
at build time (`lib/github.ts`); a repo with no commit for 6 weeks shows as "Paused".
Builds happen on deploys, so to keep those dates fresh, create a Deploy Hook in Vercel
(Project → Settings → Git → Deploy Hooks) and save its URL as the repository secret
`VERCEL_DEPLOY_HOOK`; the weekly check then rebuilds the site every Monday.

## Screenshot tests

`npm run test:screens` takes full-page screenshots of the main pages (home, Work, the
Guardian page, Writing, a note, About, Contact, /resume) at desktop width in dark and
light and at phone width, and compares them with the images saved in
`tests/screens/__screenshots__`. CI runs it on every pull request; when a layout changes,
the run fails and the before/after/diff images are attached to it as
`screenshot-diffs`.

When the change is intended, accept it with the **Update screenshots** workflow
(Actions tab → Update screenshots → Run workflow on your branch), which re-takes and
commits the images. Don't commit images made on your own machine: fonts are spaced
slightly differently there, so CI would fail. `SITE_OFFLINE=1` skips the GitHub lookups at build time so
every build looks the same; elements marked `data-volatile` (like the live clock) are
masked.

## Images and resume

See [ASSETS.md](ASSETS.md). In short: upload files to `uploads/` on GitHub with names like
`avatar.jpg`, `project-guardian.jpg` or `logo-cis.svg`, and a GitHub Action
resizes them, strips photo metadata and opens a pull request.

The resume PDFs are made from the site's data by the **Resume PDFs** action
(`.github/workflows/resume-pdfs.yml`) after each change reaches `main`. Besides the general
one there are versions for data engineering, machine learning and AI roles, set up in
`data/resume.ts`.

## Publishing

Vercel publishes each merge to `main` within a minute or two. If a merge isn't live after
five, open the project's **Deployments** in Vercel: when the merge is only there as a
Preview, choose **Promote to Production** from its ⋯ menu. This can happen when another
branch is pushed at the same commit right after the merge, so wait for the live site
before updating other branches.

## Editing content

All content lives in `data/`, so most updates don't touch components:

| File               | What it controls                                    |
|--------------------|-----------------------------------------------------|
| `data/personal.ts` | Name, links, bio, education, experience, skills     |
| `data/projects.ts` | Projects on `/projects` and each `/projects/[slug]` page |
| `data/writing.ts`  | Articles shown on `/writing` and the home page      |
| `data/about.ts`    | About page: opening line, quick facts, "Outside work" |

- Projects with `featured: true` appear under "Selected work" on the home page.
- `summary` is the one-liner in lists; `stat` is the single fact shown in accent color.
- A project page shows `description` + `highlights` until its `caseStudy` has content,
  then switches to the full case-study sections.
- GitHub links that point at the bare profile (not a repo) are hidden on purpose.
- `keyNumbers` (optional) fills the strip of headline numbers at the top of a project page.
- Every project gets a generated cover (`components/ProjectCover.tsx`): a small graph seeded
  from its slug, styled per theme. A real image at `public/images/projects/<slug>.webp`
  replaces it on the project page (see ASSETS.md).
- The About page's timeline uses each job's `headline` (in `data/personal.ts`) as its
  one-line summary. "Outside work" shows `community` and `now` from `data/about.ts`.
- The "How I work" demos live in `components/HowIWork.tsx`; they're simplified
  simulations of real incidents from the SEC pipeline and miniagent.
- The "Skills in practice" map on /about is defined in `data/skills.ts`: each capability
  lists tech tags, and projects are linked to it through their `techStack`.
- Projects with a filled-in `caseStudy` get a "Case study" badge in lists. Every section
  is optional; `architecture.mermaid` takes a Mermaid flowchart, which is loaded only when
  scrolled into view and stacks vertically when a left-to-right layout would get too small.

## SEO and sharing

- `app/sitemap.ts` and `app/robots.ts` generate `sitemap.xml` and `robots.txt`.
- Every page sets a canonical URL; the home page includes schema.org `Person` data.
- Social preview images are generated at build time: `app/opengraph-image.tsx` for the
  site and `app/projects/[slug]/opengraph-image.tsx` per project (layout in `lib/og.tsx`).
- Canonical and share URLs use the Vercel project's production domain automatically
  (`lib/site.ts`); set `NEXT_PUBLIC_SITE_URL` only to override it.
- Each project's drawing lives in `components/ProjectFigures.tsx`. A project without one
  gets a generated graph.
- `/feed.xml` is the RSS feed of notes and essays, generated by `app/feed.xml/route.ts` and linked
  from the Writing page and the `<head>` of Home and Writing.
- Quick search (`/` or ⌘K) is built from the data files at build time
  (`lib/search-index.ts`, `components/SiteSearch.tsx`); new projects and writing show up
  in it automatically.

## "Ask about my work" assistant (off until you switch it on)

A question box on the home page that answers only from this site's own pages
(`lib/ask-corpus.ts`) and links the pages each answer is based on. It calls Claude
(Opus 5.5, low effort) from one server endpoint, `app/api/ask/route.vercel.ts`.

To switch it on:

1. In the Anthropic Console, create an API key in a workspace and set a **monthly spend
   limit** on that workspace. That limit is the hard cap on what the assistant can cost.
   The whole site is roughly 8,500 tokens, cached between questions, so a question costs
   around a cent.
2. In Vercel, add the environment variable `ANTHROPIC_API_KEY` with that key and redeploy.

With the key present, the Vercel build includes the endpoint and the box appears; without
it (and in local, CI and Netlify builds) the site stays a pure static export and the box
is hidden. Each visitor is limited to 20 questions an hour per server instance, and
questions are capped at 400 characters.

## Moving to your own domain and email

The site address and the email each live in one place, so moving is mostly settings:

1. **Domain.** Add it in Vercel (Project → Settings → Domains), follow the DNS steps it
   shows, and redeploy. Canonical URLs, the sitemap, the RSS feed and the share
   images all follow it. For the address on the resume, change `website` in `data/personal.ts`.
2. **Email.** Set up an address on the domain that forwards to the inbox you read (your
   registrar's email forwarding, or Cloudflare Email Routing, both free). Then change
   `email` in `data/personal.ts`; every page, the contact form and `/resume` use it.
3. **Contact form.** In the Formspree dashboard, point the form's notifications at the
   new address too.
4. **Booking link.** Paste a scheduling link (Cal.com, Calendly, ...) into `bookingUrl` in
   `data/contact.ts`; "Book a 20-minute call" then appears on Contact (for Hiring) and
   on `/resume`.

## Design system

Defined in `app/globals.css`:

- **One reading column**, 760px max (`.page`), 24px gutters (16px on phones).
- **Type scale:** 14 / 16 / 20 / 28 / 40px (`.t-small`, `.t-body`, `.t-h2`, `.t-h1`, `.t-display`).
- **Color:** warm neutrals plus one accent, as CSS variables for light and dark themes.
  All text tokens meet WCAG AA contrast on both the page and hover backgrounds.
- **Background:** `components/SiteBackground.tsx` draws an interactive network graph fixed
  behind every page (canvas, in the root layout, so it persists across navigation). Dark mode
  renders it as a twinkling night sky; light mode as an ink sketch on a drafting grid. The
  cursor links into the graph, clicking empty space sends a signal hop by hop along the links,
  toggling the theme sends a wave from the toggle, small ambient signals fire on their own,
  and points move at different depths as you scroll. CSS dims it behind the reading column.
  It starts when the browser is idle, caps at ~40 fps, pauses in background tabs, and is
  static under `prefers-reduced-motion`.
- **Page transitions:** `experimental.viewTransition` plus React's `<ViewTransition>`
  (`app/template.tsx`). Project thumbnails and titles share names with the project page, so
  they morph into its cover and heading. Header links slide the page in the direction of
  travel along the nav (Home → Work → Writing → About → Contact), with the header held still
  and the background graph drifting the same way. Browsers without View Transitions just
  navigate.
- **Components:** `.btn` / `.btn-primary` / `.btn-secondary`, `.row` (list items with
  hover), `.timeline-item` (date | content), `.bullets`, `.field` (form inputs).
