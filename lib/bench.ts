/**
 * Benchmark results read from the project repos at build time, so the numbers
 * on a case study always match what the code produced. Static export: this
 * runs once per build. Any failure (no file yet, no network) returns null and
 * the page simply shows no results section.
 */

const API = process.env.GITHUB_API_URL || "https://api.github.com";
const RAW = process.env.GITHUB_RAW_URL || "https://raw.githubusercontent.com";

export type BenchSource =
  /** Guardian's bench/results.json (schema 1, written by bench/run_bench.py). */
  | { kind: "guardian-results"; repo: string; path: string }
  /** A folder of summary files (fp8-kvcache's bench/results/summary). */
  | { kind: "summary-folder"; repo: string; path: string };

export interface BenchFigure {
  value: string;
  label: string;
}

export interface BenchResults {
  figures: BenchFigure[];
  /** Summary files to link to, newest first. */
  files: { name: string; url: string }[];
  /** "Run on …, Nov 20, 2026, commit abc1234" */
  provenance?: string;
  /** Where the numbers come from, on GitHub. */
  sourceUrl: string;
}

function headers() {
  const h: Record<string, string> = { accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) h.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function getJson<T>(url: string, withAuth = false): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: withAuth ? headers() : undefined, signal: AbortSignal.timeout(8000) });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

async function defaultBranch(repo: string): Promise<string> {
  const info = await getJson<{ default_branch?: string }>(`${API}/repos/${repo}`, true);
  return info?.default_branch ?? "main";
}

// ─── Guardian ──────────────────────────────────────────────────────────────

interface GuardianResults {
  schema: number;
  meta: {
    quick?: boolean;
    complete?: boolean;
    finished?: string | null;
    git_commit?: string | null;
    machine?: { cpu?: string; processor?: string; platform?: string; memory_gb?: number | null };
  };
  series: { measurement: string; scale: number; config: string; median?: number; unit: string }[];
  derived: { measurement: string; scale: number; config: string; metric: string; value: number }[];
}

const rows = (n: number) => (n >= 1_000_000 ? `${n / 1_000_000}M` : n >= 1_000 ? `${n / 1_000}k` : String(n));
const pct = (v: number) => `${v >= 0 && v < 10 ? v.toFixed(1) : Math.round(v)}%`;
const secs = (v: number) => (v < 10 ? `${v.toFixed(1)} s` : `${Math.round(v)} s`);

function guardianFigures(r: GuardianResults): BenchFigure[] {
  const scale = Math.max(...r.series.map((s) => s.scale));
  const d = (measurement: string, config: string, metric: string) =>
    r.derived.find((x) => x.measurement === measurement && x.scale === scale && x.config === config && x.metric === metric)
      ?.value;
  const median = (measurement: string, config: string) =>
    r.series.find((x) => x.measurement === measurement && x.scale === scale && x.config === config)?.median;

  const out: BenchFigure[] = [];
  // Everything switched on, which is how it would be used; the core alone if that wasn't measured.
  const overhead = d("overhead", "observability", "added_pct") ?? d("overhead", "core", "added_pct");
  if (overhead !== undefined) out.push({ value: `+${pct(overhead)}`, label: `run time added by Guardian at ${rows(scale)} rows` });
  const outage = d("throughput", "protected_crash", "pct_of_clean");
  // A crashed stage writes nothing, so an outage run can finish sooner than a clean one. That isn't a speed-up worth claiming.
  if (outage !== undefined) {
    out.push({ value: pct(Math.min(outage, 100)), label: "of normal speed while a protected stage is down" });
  }
  const recovery = median("recovery", "50%");
  if (recovery !== undefined) out.push({ value: secs(recovery), label: `to recover with 50% of a stage's rows quarantined` });
  const shadow = d("shadow", "one", "added_pct");
  if (shadow !== undefined) out.push({ value: `+${pct(shadow)}`, label: "run time with a new version in shadow" });
  return out;
}

// ─── Guardian's failure test ───────────────────────────────────────────────

/** Guardian's bench/failures.json, written by bench/run_failures.py. */
interface FailureResults {
  meta: {
    quick?: boolean;
    rows: number;
    days: number;
    steps: string[];
    failures: Record<string, string>;
    setups: Record<string, string>;
    git_commit?: string | null;
    started: string;
  };
  ordinary_days: { days: number; days_with_an_alarm: number };
  cases: { failure: string; outcomes: Record<string, string>; rows_unaccounted: number; correct_after_fix: boolean }[];
}

export interface FailureTest {
  total: number;
  stages: number;
  kinds: number;
  days: number;
  /** One per setup: how often the final reports showed today's, yesterday's or wrong numbers. */
  setups: { id: string; name: string; today: number; yesterday: number; wrong: number; unnoticed: number }[];
  correctAfterFix: number;
  rowsLost: number;
  ordinaryDays: number;
  falseAlarms: number;
  /** The failures behind every wrong report under Guardian, in the test's own words. */
  missed: string[];
  provenance: string;
  sourceUrl: string;
}

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export async function loadFailureTest(source: { repo: string; path: string }): Promise<FailureTest | null> {
  if (process.env.SITE_OFFLINE === "1") return null; // see lib/github.ts
  const branch = await defaultBranch(source.repo);
  const r = await getJson<FailureResults>(`${RAW}/${source.repo}/${branch}/${source.path}`);
  if (!r?.cases?.length || r.meta?.quick) return null;
  const { meta, cases } = r;
  const count = (setup: string, ...outcomes: string[]) => cases.filter((c) => outcomes.includes(c.outcomes[setup])).length;
  return {
    total: cases.length,
    stages: meta.steps.length,
    kinds: Object.keys(meta.failures).length,
    days: meta.days,
    setups: Object.entries(meta.setups).map(([id, name]) => ({
      id,
      name,
      today: count(id, "correct", "partial"),
      yesterday: count(id, "yesterday"),
      wrong: count(id, "wrong_flagged", "wrong_silent"),
      unnoticed: count(id, "wrong_silent"),
    })),
    correctAfterFix: cases.filter((c) => c.correct_after_fix).length,
    rowsLost: cases.reduce((n, c) => n + c.rows_unaccounted, 0),
    ordinaryDays: r.ordinary_days.days,
    falseAlarms: r.ordinary_days.days_with_an_alarm,
    missed: [...new Set(cases.filter((c) => c.outcomes.guardian.startsWith("wrong")).map((c) => meta.failures[c.failure]))],
    provenance: [`Run ${shortDate(meta.started)}`, meta.git_commit && `commit ${meta.git_commit.slice(0, 7)}`].filter(Boolean).join(" · "),
    sourceUrl: `https://github.com/${source.repo}/blob/${branch}/${source.path.replace(/\.json$/, ".md")}`,
  };
}

// ─── Guardian's AI repairs ─────────────────────────────────────────────────

type Count = [number, number];

interface RepairMeta {
  date: string;
  git_commit?: string | null;
  real_model?: boolean;
}

/** Guardian's bench/agent_eval.json, written by `guardian eval propose --real`. */
interface RepairResults {
  propose?: { model: string; exact: Count; meta: RepairMeta };
  propose_new_data?: {
    model: string;
    by_set: Record<string, { fixed: Count; left_alone: Count }>;
    meta: RepairMeta;
  };
}

export interface RepairTest {
  model: string;
  tries: number;
  rows: { id: string; label: string; note: string; before: Count; now: Count }[];
  provenance: string;
  sourceUrl: string;
}

/** `before` holds the same tests, run before the agent was improved. */
export async function loadRepairTest(source: { repo: string; path: string; before: string }): Promise<RepairTest | null> {
  if (process.env.SITE_OFFLINE === "1") return null; // see lib/github.ts
  const branch = await defaultBranch(source.repo);
  const [now, before] = await Promise.all(
    [source.path, source.before].map((path) => getJson<RepairResults>(`${RAW}/${source.repo}/${branch}/${path}`))
  );
  const code = [before?.propose?.exact, now?.propose?.exact];
  const sets = [before?.propose_new_data?.by_set, now?.propose_new_data?.by_set];
  const meta = now?.propose_new_data?.meta;
  // Only real answers from a model are quoted, and only when both versions ran the same tests.
  if (!meta?.real_model || !code[0] || !code[1] || !sets.every((s) => s?.["1"] && s?.["2"])) return null;
  const pick = (get: (set: NonNullable<(typeof sets)[number]>) => Count) => ({ before: get(sets[0]!), now: get(sets[1]!) });
  const lost = (s: NonNullable<(typeof sets)[number]>): Count => [
    s["1"].left_alone[0] + s["2"].left_alone[0],
    s["1"].left_alone[1] + s["2"].left_alone[1],
  ];
  return {
    model: now!.propose_new_data!.model,
    tries: 3,
    rows: [
      {
        id: "code",
        label: "A code change broke the stage",
        note: "The easy case: the last working code is there to copy.",
        before: code[0],
        now: code[1],
      },
      {
        id: "set1",
        label: "The data changed format",
        note: "Such as “62.73 USD” instead of “62.73”. I improved the agent on these cases, so this score flatters it.",
        ...pick((s) => s["1"].fixed),
      },
      {
        id: "set2",
        label: "The data changed format, unseen cases",
        note: "Kept aside and used only for scoring.",
        ...pick((s) => s["2"].fixed),
      },
      {
        id: "lost",
        label: "The data was lost",
        note: "No code can bring it back. Right means the agent didn’t make anything up.",
        ...pick(lost),
      },
    ],
    provenance: [`Run ${shortDate(meta.date)}`, meta.git_commit && `commit ${meta.git_commit.slice(0, 7)}`].filter(Boolean).join(" · "),
    sourceUrl: `https://github.com/${source.repo}/blob/${branch}/${source.path.replace(/\.json$/, ".md")}`,
  };
}

// ─── Entry point ───────────────────────────────────────────────────────────

export async function loadBench(source: BenchSource): Promise<BenchResults | null> {
  if (process.env.SITE_OFFLINE === "1") return null; // see lib/github.ts
  const branch = await defaultBranch(source.repo);
  const sourceUrl = `https://github.com/${source.repo}/tree/${branch}/${source.path}`;

  if (source.kind === "guardian-results") {
    const r = await getJson<GuardianResults>(`${RAW}/${source.repo}/${branch}/${source.path}`);
    // Only complete, full runs are quoted; --quick runs are a sanity check, not results.
    if (!r || r.schema !== 1 || r.meta?.quick || r.meta?.complete === false) return null;
    const figures = guardianFigures(r);
    if (!figures.length) return null;
    const m = r.meta.machine ?? {};
    const when = r.meta.finished ? shortDate(r.meta.finished) : undefined;
    const provenance = [
      m.cpu || m.processor ? `Run on ${m.cpu || m.processor}${m.memory_gb ? `, ${m.memory_gb} GB RAM` : ""}` : undefined,
      when,
      r.meta.git_commit ? `commit ${r.meta.git_commit.slice(0, 7)}` : undefined,
    ]
      .filter(Boolean)
      .join(" · ");
    return { figures, files: [], provenance: provenance || undefined, sourceUrl: `https://github.com/${source.repo}/blob/${branch}/${source.path}` };
  }

  // A folder of summaries: link the newest few.
  const listing = await getJson<{ name: string; type: string; html_url: string }[]>(
    `${API}/repos/${source.repo}/contents/${source.path}?ref=${branch}`,
    true
  );
  const files = (listing ?? [])
    .filter((f) => f.type === "file" && /\.(md|csv)$/i.test(f.name))
    .sort((a, b) => b.name.localeCompare(a.name))
    .slice(0, 5)
    .map((f) => ({ name: f.name, url: f.html_url }));
  if (!files.length) return null;
  return { figures: [], files, sourceUrl };
}
