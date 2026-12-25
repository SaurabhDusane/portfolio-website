/**
 * Projects data — add/remove entries here to update the Projects page.
 * Each project renders as a row on /projects and gets its own /projects/[slug] page.
 */

/**
 * Optional structured case-study payload. When filled in, the project page
 * renders these sections instead of the short description.
 * Sections render only if their data is present \u2014 a sparse case study still looks clean.
 */
export interface CaseStudy {
  /** The problem and why it matters. */
  problem: string;
  /** Constraints \u2014 data scale, compute, team, timeline. */
  context?: string[];
  /** Narrative \u2014 how it was built. Plain text or basic markdown (line breaks become paragraphs). */
  approach: string;
  /** Architecture diagram \u2014 prefer image, fall back to mermaid. */
  architecture?: {
    description?: string;
    /** Path under `/public`, e.g. `/images/projects/<slug>-architecture.png`. */
    image?: string;
    /** Mermaid diagram source (rendered client-side, themed). */
    mermaid?: string;
  };
  /** Key decisions and tradeoffs (why X over Y). */
  decisions?: { title: string; detail: string }[];
  /** Contextualized metrics (vs baseline). */
  results?: string[];
  /** What I'd do differently or what's next. */
  futureWork?: string[];
}

import type { BenchSource } from "@/lib/bench";

/** Which of the three areas a project belongs to; drives the track toggles on the home page. */
export type Track = "data" | "ml" | "ai";

export const trackLabels: Record<Track, string> = {
  data: "Data engineering",
  ml: "ML",
  ai: "AI & agents",
};

/**
 * A short walkthrough shown at the top of a project page. Give either a
 * YouTube video id (the part after "v=") or a file under /public (e.g.
 * "/videos/<slug>.mp4", see ASSETS.md). The transcript is required: it's
 * shown under the video for anyone who can't or won't play it.
 */
export interface ProjectVideo {
  title: string;
  youtube?: string;
  src?: string;
  poster?: string;
  /** e.g. "1 min" */
  duration?: string;
  transcript: string;
}

export interface Project {
  id: number;
  /** URL-safe slug (e.g. "urban-flood-risk"). Drives `/projects/[slug]`. */
  slug: string;
  title: string;
  description: string;
  techStack: string[];
  /** Repository URL. Leave "" when there's no public repo — the link stays hidden. */
  githubLink: string;
  demoLink?: string;
  /** One-sentence summary shown in project lists. */
  summary: string;
  /** The single most telling fact, in plain words (e.g. "~83% accuracy on 10,914 cases"). */
  stat?: string;
  /** Show in "Selected work" on the home page. */
  featured?: boolean;
  /** Selected projects are also on /resume. Set to false to leave one off, so it stays on one page. Versions in data/resume.ts can still name it. */
  onResume?: boolean;
  /** Areas this project counts toward (home page track toggles). */
  tracks?: Track[];
  /** Older work: listed in one line under "Earlier work" on /projects, with no page of its own. */
  earlier?: boolean;
  /** Walkthrough video; the section is hidden until this is set. */
  video?: ProjectVideo;
  /** Benchmark results read from the repo at build time (lib/bench.ts); shown once they exist. */
  bench?: BenchSource;
  /** Guardian's failure test, read from the repo at build time (lib/bench.ts); shown once it exists. */
  failureTest?: { repo: string; path: string };
  /** Guardian's AI repair scores, now and before it was improved, read like the failure test. */
  repairTest?: { repo: string; path: string; before: string };
  /** Headline numbers for the project page (value + short label). */
  keyNumbers?: { value: string; label: string }[];
  /** Optional outcome bullets, shown on the project page */
  highlights?: string[];
  /** Year completed */
  year?: number;
  /** Optional cover image path. Usually leave unset: public/images/projects/<slug>.webp is picked up automatically. */
  coverImage?: string;
  /** Optional full case-study payload. */
  caseStudy?: CaseStudy;
}

/**
 * Returns true only if the case study has at least one non-empty field.
 * An empty-scaffold `caseStudy: { problem: "", approach: "", context: [], ... }`
 * returns false \u2014 so the case-study sections stay hidden until it's filled in.
 */
export function hasCaseStudyContent(cs?: CaseStudy): cs is CaseStudy {
  if (!cs) return false;
  return Boolean(
    cs.problem?.trim() ||
      cs.approach?.trim() ||
      (cs.context && cs.context.length > 0) ||
      (cs.decisions && cs.decisions.length > 0) ||
      (cs.results && cs.results.length > 0) ||
      (cs.futureWork && cs.futureWork.length > 0) ||
      cs.architecture?.image ||
      cs.architecture?.mermaid?.trim() ||
      cs.architecture?.description?.trim()
  );
}

export const projects: Project[] = [
  {
    id: 10,
    slug: "guardian",
    title: "Guardian",
    bench: { kind: "guardian-results", repo: "SaurabhDusane/guardian", path: "bench/results.json" },
    failureTest: { repo: "SaurabhDusane/guardian", path: "bench/failures.json" },
    repairTest: { repo: "SaurabhDusane/guardian", path: "bench/agent_eval.json", before: "bench/agent_eval_before.json" },
    description:
      "A self-healing maintenance layer that attaches to an existing ETL pipeline. It validates every stage’s output; when a stage goes bad, the bad rows are quarantined (never dropped), consumers keep reading the stage’s last good snapshot or a declared fallback, and the rest of the pipeline keeps running. Once the stage is fixed, its quarantined rows are replayed. An advisory LLM agent can diagnose the failure and propose a verified fix as a draft pull request.",
    summary:
      "A self-healing layer for existing ETL pipelines: it quarantines bad rows, keeps downstream stages running, and lets an LLM diagnose the failure.",
    stat: "Broken on purpose 189 times without losing a row",
    featured: true,
    tracks: ["data", "ai"],
    techStack: ["Python", "Pandera", "DuckDB", "Parquet", "Dagster", "LLM agents"],
    githubLink: "https://github.com/SaurabhDusane/guardian",
    year: 2026,
    // Drafted from the repository README. The stat and the first two results come
    // from its bench/failures.json: update them if the failure test is run again.
    caseStudy: {
      problem:
        "When one stage of a data pipeline produces bad output, the usual options are both bad: stop the whole run, including stages that never touched the bad data, or let the bad rows flow into the numbers people read the next morning. Guardian handles the space in between: contain the failure, keep everything else running, and help find out why it happened.",
      context: [
        "Attaches to an existing pipeline, declared once in YAML: stages, schemas, quarantine thresholds and fallback edges",
        "Runs as a standalone DAG runner or as a Dagster plugin, with the same repair behaviour in both",
        "The core is plain Python over pandas, Pandera, Parquet and DuckDB, and never imports Dagster",
        "The LLM agent is advisory: it can diagnose and propose, but never promote, merge or change pipeline state",
      ],
      approach:
        "Every stage’s output is validated against its schema and split into good and bad rows. At or below the stage’s threshold, the good rows become a new immutable snapshot and the bad ones go to quarantine. Above it, nothing is promoted: the stage is marked degraded, the still-good rows are quarantined too, and consumers keep reading the last good snapshot, or this run’s upstream data through a declared fallback adapter.\n\nRecovery is explicit. Replay re-runs a fixed stage on its quarantined records and upserts the recovered rows by key, so running it twice changes nothing. New versions of a stage can run in shadow on live inputs and are promoted only with approval.\n\nFor the why, a diagnosis command builds a deterministic, redacted evidence bundle (failed rules, sampled bad rows, schema and code changes, provenance) and asks a model for a root cause. Every claim has to cite an item in the bundle. A propose command goes one step further: it writes a fix as a new version, runs the stage’s tests and a shadow run, and at most opens a draft pull request.",
      architecture: {
        description: "The same YAML spec drives both runners; all repair logic lives in the core.",
        mermaid: `flowchart LR
  S[pipeline.yaml] --> R[Standalone runner]
  S --> D[Dagster plugin]
  R --> C[Guardian core]
  D --> C
  C --> P[(Parquet snapshots)]
  C --> Q[(Quarantine)]
  C --> E[(Event log)]
  A[Diagnosis agent: read-only] -.-> C`,
      },
      decisions: [
        {
          title: "Keep the core independent of the orchestrator",
          detail:
            "The value is in the repair rules (what to promote, what to quarantine, which snapshot a consumer reads), and those shouldn’t depend on who schedules the stages. A layering test keeps Dagster out of the core, so every scenario runs unchanged against both runners.",
        },
        {
          title: "Never lose a row silently",
          detail:
            "Every row handed to a stage ends up in exactly one place: the promoted snapshot or quarantine. Rejected batches quarantine their good rows too, quarantine is append-only, and replay merges by key. Property tests check the invariant on randomly generated bad data.",
        },
        {
          title: "Reroute where the data is read, not in the graph",
          detail:
            "Dagster’s graph is static, so instead of rewriting it per failure, Guardian decides which snapshot each consumer reads. The pipeline keeps flowing, and an asset check shows exactly which stage is degraded and why.",
        },
        {
          title: "Limit the agent in code, not in the prompt",
          detail:
            "The agent only sees a read-only view of Guardian, can only commit to its own fix branches, can create a draft pull request but never merge, and can’t act on an unknown diagnosis. Each limit is enforced and tested.",
        },
      ],
      results: [
        "In 189 deliberate failures, wrong numbers reached the final reports unnoticed 8% of the time, against 25% with checks that stop the run and 62% with no checks",
        "After each fix, running the day again gave fully correct reports, all 189 times",
        "In the demo, corrupting half of one stage’s output rolls that stage back, keeps all 443 of its rows in quarantine, and reroutes the stage below it so revenue numbers stay current",
        "Repair behaviour tested once per DAG role (source, leaf, fallback-protected and more) under both runners",
        "An evaluation harness that builds a labelled case for every stage and fault type, for both diagnosis and fixes",
      ],
      futureWork: [
        "Catch small, plausible errors, such as every amount being 2% too high, by comparing totals with a second source",
        "Run the diagnosis and fix evaluations against a real model",
      ],
    },
  },
  {
    id: 11,
    slug: "fp8-kvcache",
    title: "fp8-kvcache",
    bench: { kind: "summary-folder", repo: "SaurabhDusane/fp8-kvcache", path: "bench/results/summary" },
    description:
      "A quantized, tiered KV-cache for LLM inference. The first part is a Triton paged-attention decode kernel that reads an FP8 (e4m3) KV-cache with fused dequantization, to be benchmarked against a PyTorch reference, FlashInfer and vLLM’s FP8 path, with roofline analysis. The second is tiered offload from GPU to pinned CPU memory with async prefetch. No results yet: every number will come from saved benchmark runs.",
    summary: "A Triton decode kernel that reads an FP8 KV-cache, to shrink memory during LLM inference. In progress.",
    stat: "In progress, no results yet",
    tracks: ["ai", "ml"],
    techStack: ["Python", "Triton", "CUDA", "vLLM", "LLM inference"],
    githubLink: "https://github.com/SaurabhDusane/fp8-kvcache",
    year: 2026,
  },
  {
    id: 0,
    slug: "miniagent",
    title: "miniagent",
    description:
      "A ReAct-style agent written from first principles, with no framework. The reasoning-and-acting loop, tool calling, and trace logging are implemented directly, so every step the agent takes is visible instead of hidden behind an abstraction.",
    summary: "A ReAct agent built from first principles, with the reasoning loop, tool calls and trace logging written by hand.",
    stat: "23 of 24 test tasks with a small local model",
    featured: true,
    tracks: ["ai"],
    techStack: ["Python", "LLM", "Agents", "ReAct"],
    githubLink: "https://github.com/SaurabhDusane/miniagent",
    // From evals/results/qwen3.5-4b.json in the repository (24 December 2026).
    // Change these, the stat and the results below together after a new run.
    keyNumbers: [{ value: "23 of 24", label: "test tasks completed, with a small local model" }, { value: "8 of 8", label: "calculations right, with the agent’s tools" }, { value: "3 of 8", label: "right by the same model without them" }],
    year: 2026,
    // Drafted from the repository README.
    caseStudy: {
      problem:
        "Most agents sit on top of thick frameworks. That’s fine until you need to know exactly how tool results are fed back to the model, how the model decides to stop, or how a runaway loop gets caught. miniagent implements the ReAct loop directly against Anthropic’s Messages API, so every one of those decisions is explicit and testable.",
      context: [
        "The raw Anthropic SDK, with no LangChain, LangGraph or other agent framework",
        "Built-in tools: a calculator, file reading and writing, Python execution and web search",
        "A terminal REPL to talk to the agent, and unit tests for the loop, the tool registry and the tools",
      ],
      approach:
        "The loop is short. The user’s turn goes into memory, the model is called with the list of tools, and if it stops on its own its answer is returned. If it asks for tools instead, each one runs, the results go back into memory, and the model is called again.\n\nThe rest of the code handles what goes wrong around that loop: tools that throw, a model that repeats itself, a conversation that outgrows its token budget, and generated code that shouldn’t run inside the agent. Every model response, tool call and finish event is written to a JSONL trace, so a bad run can be read step by step.",
      architecture: {
        description: "One iteration of the ReAct loop.",
        mermaid: `flowchart LR
  U[User turn] --> M[(Memory)]
  M --> C[Call Claude with tools]
  C -->|end_turn| A[Final answer]
  C -->|tool_use| T[Run each tool]
  T --> M`,
      },
      decisions: [
        {
          title: "No framework between the agent and the API",
          detail:
            "The whole loop is about 240 lines of Python on the raw Anthropic SDK, so every step can be traced and tested, and it’s the baseline that agent-compare runs against the LangGraph version.",
        },
        {
          title: "Errors are signals, not crashes",
          detail:
            "A tool that throws doesn’t stop the agent. The exception goes back to the model as an error result, so it can try something else.",
        },
        {
          title: "Detect loops",
          detail:
            "If the model makes the same tool call twice in a row, the agent stops with stop_reason=loop_detected instead of burning tokens.",
        },
        {
          title: "Trim memory, but keep what matters",
          detail:
            "Once the conversation passes its token budget, the oldest tool calls and results go first. The system prompt and the latest user message always stay.",
        },
        {
          title: "Run generated code somewhere else",
          detail:
            "run_python writes the code to a temporary file and runs it in a separate Python process with a timeout. Code never runs inside the agent itself.",
        },
      ],
      results: [
        "23 of the 24 tasks I wrote to test it, each checked by code, using qwen3.5:4b, a small model that runs without a graphics card",
        "All 8 calculations right with the agent’s tools. The same model on its own got 3",
        "One miss: asked to copy the warning lines out of a log, it reported that there were none. There were 10",
        "Each task was tried once, so this shows the loop works with a small model. It isn’t a precise score, and another model would do better or worse",
        "A working tool-calling ReAct agent in about 240 lines of Python",
        "Tool schemas built from each function’s signature and docstring, so adding a tool is one function",
        "A JSONL trace of every model response, tool call and finish event",
      ],
      futureWork: [
        "Several attempts per task, and more than one model",
        "Publish the agent-compare results: this agent and its LangGraph rebuild on identical tasks",
      ],
    },
  },
  {
    id: 12,
    slug: "desktop-ai-agent",
    title: "Desktop AI Agent",
    description:
      "A Windows assistant that runs on local models through Ollama. It can see which windows are open, bring one to the front, click a button or fill in a field, but every action goes through one permission check first. Reading is allowed, changes need a yes, and every click and text entry asks again. In progress.",
    summary: "A Windows assistant on local models that can click and type in other apps, but has to ask first, every time.",
    stat: "Every click and text entry needs approval",
    tracks: ["ai"],
    techStack: ["Python", "PySide6", "Ollama", "Agents"],
    githubLink: "https://github.com/SaurabhDusane/desktop-ai-agent",
    keyNumbers: [{ value: "9", label: "tools for the model" }, { value: "5", label: "risk levels" }, { value: "4", label: "tool rounds per reply, max" }],
    year: 2026,
    // Written from the code on the repository's main branch (e8dbabb), not
    // from its roadmap. Recount the tools and rounds when that code changes.
    caseStudy: {
      problem:
        "A model that can use your computer is useful, and it’s also a program that sometimes misreads things, with access to your apps. This project is about that risk: what has to sit between the model and the desktop so that a wrong answer doesn’t turn into a wrong click.",
      context: [
        "Windows first, with a PySide6 chat window and models running locally in Ollama",
        "It works through UI Automation, the interface Windows gives accessibility tools, so it acts on named buttons and fields rather than screen positions",
        "Nine tools: listing and inspecting windows, focusing one, clicking, entering text, opening an app, and three for looking up what’s on the desktop",
        "The model never gets a shell or free use of the mouse and keyboard, and it can open only three apps: Notepad, Calculator and File Explorer",
      ],
      approach:
        "The model can only ask. Each request goes to a single registry, which checks the arguments, looks up how risky the tool is, and then runs it, asks the user, or refuses. A refusal goes back to the model as an error, so it’s told plainly that nothing happened.\n\nAround that sit a scheduler that runs reads side by side but changes one at a time, a dashboard showing each step as it happens, a read-only mode, and an emergency stop that blocks every tool until the app is restarted.",
      architecture: {
        description: "The path every tool request takes.",
        mermaid: `flowchart LR
  M[Local model] -->|asks for a tool| C[Check the arguments]
  C --> P{How risky?}
  P -->|only reads| R[Check again, then run]
  P -->|changes something| A[Ask the user]
  P -->|blocked| D[Refuse]
  A -->|yes| R
  A -->|no| D
  R --> L[(Audit log)]
  D --> L`,
      },
      decisions: [
        {
          title: "Ask every time for clicks and typing",
          detail:
            "Clicking and entering text can’t be approved in advance, not even for one session. The dialog shows the tool and its exact arguments, No is the default button, and a request left for two minutes counts as a no.",
        },
        {
          title: "Check again after the yes",
          detail:
            "Things can change while a dialog is open. The rules are checked a second time just before the tool runs, so pressing emergency stop during an approval still blocks the action.",
        },
        {
          title: "Refuse to guess",
          detail:
            "If a request matches two windows or two buttons, nothing is clicked. The model gets an error saying how many matched, and has to be more specific.",
        },
        {
          title: "Keep a log that shows edits",
          detail:
            "Each line of the audit log includes a hash of the one before it, and the app won’t add to a log that fails the check. That reveals an edited line. It wouldn’t stop someone who rewrote the whole file, and the README says so.",
        },
      ],
      results: [
        "One path from the model to the desktop, with the same checks for every tool",
        "About 80 tests covering permissions, approvals, the scheduler and the audit log, run on Windows and Linux",
        "The tests use stand-ins for real Windows apps, so they cover the rules, not how well a model uses them",
      ],
      futureWork: [
        "Record a full run on a Windows desktop with a local model",
        "Let a local vision model read a screenshot when asked; the first version is in an open pull request",
      ],
    },
  },
  {
    id: 1,
    slug: "agent-compare",
    title: "agent-compare",
    description:
      "miniagent rebuilt in LangGraph, plus a shared benchmark harness that runs both versions on identical tasks. The point is to isolate what the framework adds, and what it costs.",
    summary: "miniagent rebuilt in LangGraph, plus a benchmark harness that runs both versions on identical tasks.",
    stat: "Framework vs. from-scratch on the same tasks",
    tracks: ["ai"],
    techStack: ["Python", "LangGraph", "Agents", "Benchmarking"],
    githubLink: "", // TODO: awaiting repo URL
    year: 2026,
    // Empty scaffold — see note on the miniagent entry.
    caseStudy: {
      problem: "",
      context: [],
      approach: "",
      architecture: { description: "", mermaid: "" },
      decisions: [],
      results: [],
      futureWork: [],
    },
  },
  {
    id: 13,
    slug: "synthsurvey",
    title: "SynthSurvey",
    description:
      "Reads a public Google Form, makes up a set of respondents with an LLM, and has each one answer the form in character. It’s for trying out a survey and its analysis before real people see it: nothing is ever submitted to the form, and every row it generates is marked synthetic.",
    summary: "Generates stand-in answers to any public Google Form, so a survey can be tried out before real people see it.",
    stat: "Every generated row is marked synthetic",
    tracks: ["ai"],
    techStack: ["Python", "Streamlit", "Pydantic", "LLM APIs"],
    githubLink: "https://github.com/SaurabhDusane/SynthSurvey",
    keyNumbers: [{ value: "10", label: "question types supported" }, { value: "6", label: "LLM providers" }, { value: "144", label: "tests" }],
    year: 2026,
    // Written from the code at 9b222a3. No fidelity score is published in the
    // repository, so don't add one here until there is.
    caseStudy: {
      problem:
        "It’s hard to test a survey before sending it. You need answers to see whether the export makes sense and the analysis works, and real respondents only give you one try. SynthSurvey produces stand-in answers for that rehearsal, and is careful that nobody mistakes them for the real thing.",
      context: [
        "Works from the link to any public Google Form, with no access to the form owner’s account",
        "Covers ten question types, from short text to checkbox grids; image questions are flagged as unsupported",
        "One client for six LLM providers, and people bring their own API key",
        "A four-page Streamlit app: read the form, preview it, generate, export",
      ],
      approach:
        "The form’s questions, options and scales are read into a typed schema. For each respondent, an LLM first writes a persona, with an age, a background, a level of interest and an attitude to the topic, and then answers the questions as that person. The answers are checked against the schema, and anything that doesn’t fit is repaired or asked again.\n\nThe app also reviews the survey itself. Before anything is generated, it flags leading questions, two questions packed into one, and scales with no labels. Afterwards it looks for signs of poor data, such as respondents who give the same rating to everything.",
      architecture: {
        description: "From a form link to a labelled dataset.",
        mermaid: `flowchart LR
  F[Google Form link] --> S[Read the questions]
  S --> Q[Plan who answers]
  Q --> P[Write a persona]
  P --> A[Answer as that person]
  A --> V{Fits the form?}
  V -->|no| A
  V -->|yes| X[Mark as synthetic, export]`,
      },
      decisions: [
        {
          title: "Plan the mix in code, not in the prompt",
          detail:
            "Asking a model for half women and half men gets you roughly that. So the counts are worked out first and handed to each persona, and the persona is corrected afterwards if the model ignored them.",
        },
        {
          title: "Make the data hard to pass off as real",
          detail:
            "Every row it generates is marked synthetic in the export, and stays marked when real answers are added alongside. The JSON export also carries a record of the model, settings and random seed, with a note not to present the data as real.",
        },
        {
          title: "Compare with real answers, question by question",
          detail:
            "If you upload real responses, each choice or scale question gets a score from 0 to 100 for how closely the two sets of answers match, weakest first. Free text isn’t scored, and the app says so.",
        },
        {
          title: "Expect long runs to break",
          detail:
            "Each response is saved as it arrives, so an interrupted run can pick up where it stopped. If the first ten all fail, the run stops by itself, since that’s usually a bad key or a retired model.",
        },
      ],
      results: [
        "Turns a form link into a CSV or JSON dataset, with an optional Google Sheets export",
        "144 tests, run on two Python versions for every change",
        "No accuracy claim: how closely it matches real respondents depends on the survey, and no comparison is published yet",
      ],
      futureWork: ["Score it against a real survey and publish the result", "Put up a hosted demo"],
    },
  },
  {
    id: 14,
    slug: "can-i-go",
    title: "Can I Go?",
    description:
      "An assistant skill for students, built for the Cubbie Hackathon. It plans every Canvas assignment to be finished a day before it’s due, so that when a friend asks you to something, the answer is usually yes. It’s a set of written instructions for the Cubbie assistant, not an app.",
    summary: "An assistant skill that plans Canvas work to finish a day early, so students can say yes to the rest of college.",
    stat: "Plans to a day before the deadline",
    tracks: ["ai"],
    techStack: ["Agents", "Cubbie", "Canvas", "Google Calendar"],
    githubLink: "https://github.com/SaurabhDusane/can-i-go",
    keyNumbers: [{ value: "1 day", label: "kept free before every deadline" }, { value: "3", label: "unprompted messages a day, at most" }, { value: "0", label: "scripts or API keys" }],
    year: 2026,
    // Written from SKILL.md at 03c80fe. No usage or hackathon result is
    // published, so don't add one here until there is.
    caseStudy: {
      problem:
        "Students turn down games, trips and nights out because their work always seems to run late. Reminders don’t help much: they say something is due and leave you alone with it. The night before is also the worst time to get stuck, because there’s nobody left to ask.",
      context: [
        "Built for Track 1 of the Cubbie Hackathon",
        "Works through what the assistant already has: Canvas, Google Calendar, photos, memory and reminders",
        "Helps with time and never with answers: it won’t write or solve graded work",
      ],
      approach:
        "Every assignment gets a finish-by date one day before the real deadline, and all planning aims at that date. The assistant works out how many free hours are left before it, takes away the hours of work still needed, and starts with whatever has the least room. A six-hour project due Friday can come before a one-hour quiz due Wednesday.\n\nAsk it about a party and it treats the event as busy time, works everything out again, and answers yes, yes if you do these two hours on Thursday, or tight, with options. It never tells you not to go.",
      architecture: {
        description: "How a question about Friday night gets answered.",
        mermaid: `flowchart LR
  E[Can I go?] --> B[Mark it as busy time]
  C[Canvas and calendar] --> R[Work out the room left on each assignment]
  B --> R
  R -->|plenty| Y[Yes]
  R -->|if you move work| I[Yes, if]
  R -->|not enough| T[Tight, with options]`,
      },
      decisions: [
        {
          title: "Rank by room left, not by due date",
          detail:
            "The nearest deadline isn’t always the most urgent one. Comparing free hours with hours needed catches the big project that looks far away.",
        },
        {
          title: "Don’t make up estimates",
          detail:
            "It uses the time an assignment states, or asks once and remembers. Afterwards it asks how long the work really took and adjusts its next guess for that course.",
        },
        {
          title: "Set limits on the assistant too",
          detail:
            "It sends at most three messages a day that nobody asked for, none between 11 pm and 8 am, and adds nothing to a calendar without a yes. If a student stops replying for three days, it pauses.",
        },
      ],
      results: [
        "One instruction file covering planning, follow-ups, grades, busy weeks and what to do when something fails",
        "Can be added to Cubbie from the GitHub link",
        "No usage figures yet",
      ],
      futureWork: ["Try it with a few students for a full month and compare finish dates"],
    },
  },
  {
    id: 15,
    slug: "sprint-chat-tracker",
    title: "Sprint Chat Tracker",
    description:
      "A sprint tracker with no forms. You tell a chat what you worked on, a language model turns that into a task, hours and a status, and the team’s dashboard fills itself in. Admins can ask for a chart in plain English.",
    summary: "A sprint tracker where you log work by chatting, and the team’s dashboard fills itself in.",
    stat: "Work logged by chat, no forms",
    tracks: ["ai"],
    techStack: ["TypeScript", "Next.js", "PostgreSQL", "Prisma", "LLM APIs"],
    githubLink: "https://github.com/SaurabhDusane/sprint-tool",
    keyNumbers: [{ value: "4", label: "fields read from each message" }, { value: "3", label: "chart types, by asking" }, { value: "0", label: "database queries written by the model" }],
    year: 2026,
    // Written from the code at e365e1a. The hosted copy rejects the demo login
    // shown on its own sign-in page, so there's no demoLink until that's fixed.
    caseStudy: {
      problem:
        "Teams skip standup forms, fill them in vaguely, or make them up on Friday afternoon. The people who need the numbers end up chasing everyone else. Most people will happily tell a teammate what they did, so this starts from that.",
      context: [
        "Several teams share one app, and each team sees only its own data",
        "Members chat; only admins get the dashboard and its charts",
        "Runs without an API key, using simple built-in rules in place of the model",
      ],
      approach:
        "Each message goes to the model along with the person’s open tasks. The model has to return four things: the task, the hours, the status, and a one-line description. The app checks that shape, matches the task to a real one, and saves the entry with the original message beside it.\n\nBetween sessions it keeps a short summary for each person instead of the whole chat, so it can open with “you had the parser in progress, done or still going?”",
      architecture: {
        description: "From a chat message to the dashboard.",
        mermaid: `flowchart LR
  M[Chat message] --> L[Model fills in four fields]
  L --> V{Right shape?}
  V -->|no, try once more| L
  V -->|still no| F[Saved for a person to check]
  V -->|yes| T[Match to an open task]
  T --> D[Dashboard]`,
      },
      decisions: [
        {
          title: "Let the model choose a chart, not write a query",
          detail:
            "When an admin asks for a chart, the model picks a type, a measure, a grouping and a time range from fixed lists. The app checks that the combination makes sense and runs one of its own prepared queries, so the model’s output never reaches the database as a query.",
        },
        {
          title: "Don’t guess when it can’t read a message",
          detail:
            "It tries twice. After that it saves the message with zero hours, marks it as needing review, and tells the person so.",
        },
        {
          title: "Encrypt each team’s API key",
          detail:
            "Teams bring their own model and key, and keys are encrypted before they’re stored. Only Anthropic’s models are connected so far.",
        },
      ],
      results: [
        "A working path from chat message to dashboard, with or without an API key",
        "Charts by person, task or day, built from a plain-English request",
      ],
      futureWork: ["Reopen the hosted demo", "Add automated tests", "Give admins a settings page for the model and key"],
    },
  },
  {
    id: 16,
    slug: "servicehub",
    title: "ServiceHub",
    description:
      "A booking marketplace for local services such as tutoring, haircuts and cleaning, built with Ruby on Rails. Customers find a provider, see open times and book. The hard part is making sure two people can’t take the same slot, and here the database enforces that.",
    summary: "A Rails marketplace for booking local services, where the database itself rules out double bookings.",
    stat: "Double bookings ruled out by the database",
    techStack: ["Ruby on Rails", "PostgreSQL", "Sidekiq", "Stripe", "Hotwire"],
    githubLink: "https://github.com/SaurabhDusane/servicehub-rails",
    keyNumbers: [{ value: "3", label: "roles: customer, provider, admin" }, { value: "1", label: "active booking per slot, guaranteed" }, { value: "3", label: "background jobs on a schedule" }],
    year: 2026,
    // Written from the code at 46bedc0, plus the branch that repairs its tests
    // (29 pass). Merge that one before this page goes live.
    caseStudy: {
      problem:
        "Two people look at the same free slot and press “book” at the same moment. If the app checks first and saves second, both checks can pass and both bookings go through. It’s easy to miss, because it never happens when one person is testing.",
      context: [
        "Three kinds of user, each with their own dashboard and permissions",
        "Providers and customers can be in different time zones",
        "Payments go through Stripe, or are simulated when no Stripe key is set",
      ],
      approach:
        "A provider sets weekly hours and any exceptions, and the app turns those into open slots in the provider’s own time zone. The app checks a slot before booking it, to give a clear message. The guarantee comes from PostgreSQL, which refuses to store two active bookings that overlap for the same provider.\n\nWork that doesn’t need to happen while someone waits, such as reminders, review requests and clearing out requests nobody answered, runs in the background on a schedule.",
      architecture: {
        description: "What happens when someone books.",
        mermaid: `flowchart LR
  H[Weekly hours and exceptions] --> S[Open slots]
  S --> B[Customer books]
  B --> D{Database: any overlap?}
  D -->|yes| N[Refused, pick another time]
  D -->|no| K[Booking saved]
  K --> E[Confirmation email]
  K --> P[Payment]`,
      },
      decisions: [
        {
          title: "Put the rule in the database",
          detail:
            "A check in the app can always lose a race. The rule sits on the bookings table itself, so it holds however many requests arrive at once.",
        },
        {
          title: "Copy the price onto the booking",
          detail:
            "The price and deposit are saved with each booking. If the provider changes their rates later, existing bookings keep the price people agreed to.",
        },
        {
          title: "Work without a Stripe account",
          detail:
            "With no key set, payments are simulated and marked that way, so the whole flow can be tried on a laptop.",
        },
      ],
      results: [
        "Search, booking, payment, reviews and an admin area in one app",
        "29 tests, including one that skips the app’s own check to prove the database rule holds",
        "A Docker setup with sample accounts for trying it locally",
      ],
      futureWork: ["Put up a hosted demo"],
    },
  },
  {
    id: 2,
    slug: "judge-ai",
    title: "Judge AI",
    description:
      "A stacking-ensemble pipeline that predicts legal case outcomes. Across 10,914 cases it reaches about 83% accuracy, and it writes an HTML report so the results can be inspected rather than taken on faith.",
    summary: "A stacking ensemble that predicts legal case outcomes and writes interpretable HTML reports.",
    stat: "~83% accuracy on 10,914 cases",
    keyNumbers: [{ value: "~83%", label: "accuracy" }, { value: "10,914", label: "legal cases" }],
    tracks: ["ml"],
    techStack: ["Python", "Scikit-learn", "Ensemble", "Legal AI"],
    githubLink: "", // TODO: awaiting repo URL
    year: 2025,
    // Empty scaffold — see note on the miniagent entry.
    caseStudy: {
      problem: "",
      context: [],
      approach: "",
      architecture: { description: "", mermaid: "" },
      decisions: [],
      results: [],
      futureWork: [],
    },
  },
  {
    id: 3,
    slug: "urban-flood-risk",
    title: "Flood Risk Prediction",
    description:
      "A comparison of seven regression models that predict flood probability from 20 features, on 1.1M labelled rows from a Kaggle competition. A neural network did best, with an R² of 0.86. Plain linear regression came close at 0.84, ahead of every tree ensemble we tried. Built by a team of three.",
    summary: "A three-person project comparing seven regression models, from linear regression to a neural network, on a Kaggle flood dataset.",
    stat: "R² = 0.86 on 1.1M records",
    featured: true,
    keyNumbers: [{ value: "0.86", label: "R² (neural network)" }, { value: "1.1M", label: "labelled rows" }, { value: "7", label: "models compared" }],
    tracks: ["ml"],
    techStack: ["Python", "XGBoost", "LightGBM", "Neural Networks"],
    githubLink: "https://github.com/SaurabhDusane/flood-risk-prediction",
    highlights: ["An R² of 0.86 from a neural network, the best of the seven models", "Linear regression reached 0.84, ahead of every tree ensemble", "Adding engineered features changed the scores by less than 1%"],
    year: 2025,
    // Every number here comes from the saved results in the repository
    // (results/metrics/results.json and results/figures). Keep them in step.
    caseStudy: {
      problem:
        "Given 20 scores for things like monsoon intensity, drainage, deforestation and dam quality, how likely is a flood? The project compares seven models on that question, from linear regression to a neural network, to see how much the extra complexity is worth.",
      context: [
        "1,117,957 labelled rows and 20 numeric features from Kaggle’s Playground Series (Season 4, Episode 5)",
        "The target is a probability between 0.285 and 0.725, so this is regression, not classification",
        "The data is synthetic, so the scores say which model fits it best, not how well a real flood can be predicted",
        "Final project for the Data Mining course (CSE 572) at Arizona State University, built with Hrisika Akila Jagdeep and Neeraj Suresh Narayanan",
      ],
      approach:
        "Every model starts from the same 20 features and is scored on rows it didn’t see in training. The simple ones are linear regression and k-nearest neighbours. Next come four tree ensembles (random forest, gradient boosting, XGBoost and LightGBM), and then a neural network.\n\nWe then ran the ensembles and the neural network again with engineered features added, to see whether better inputs would help more than a bigger model. They barely moved: the neural network went from 0.859 to 0.860, and random forest got slightly worse.",
      architecture: {
        mermaid: `flowchart LR
  A[(1.1M labelled rows)] --> B[Split and scale]
  B --> C[20 original features]
  B --> D[Engineered features]
  C --> E[Train the models]
  D --> E
  E --> F[Score on held-out rows]`,
      },
      decisions: [
        {
          title: "Start with a linear baseline",
          detail:
            "Linear regression trained in about two seconds and reached 0.84, ahead of every tree ensemble in every saved run (the best was LightGBM, at 0.83). It puts the neural network’s 0.86 in proportion: better, but not by much.",
        },
        {
          title: "Train the slowest models on a sample",
          detail:
            "The script that reruns the comparison trains k-nearest neighbours on 50,000 rows and gradient boosting on 100,000, so it finishes in minutes. Those two scores aren’t a fair match for the rest, and the README says so.",
        },
      ],
      results: [
        "Neural network: R² of 0.86, the best of the seven",
        "Linear regression: 0.84, ahead of all four tree ensembles",
        "Adding engineered features changed the scores by less than 1%",
      ],
      futureWork: [],
    },
  },
  {
    id: 4,
    slug: "sec-litigation-scraper",
    title: "SEC Litigation Release Scraper",
    description:
      "A fault-tolerant scraper that makes 10,000+ SEC litigation releases queryable. An async worker pool with SQLite checkpoint/resume keeps collection going through WAF blocks and rate limits. It runs on ASU’s Sol HPC cluster via SLURM.",
    summary: "A fault-tolerant scraper that makes SEC litigation releases queryable, built to survive WAF blocks and rate limits.",
    stat: "10,000+ filings, run on ASU’s Sol HPC",
    featured: true,
    keyNumbers: [{ value: "10,000+", label: "litigation releases" }, { value: "39", label: "fields in the knowledge graph" }],
    tracks: ["data"],
    techStack: ["Python", "Data Engineering", "SLURM", "Async", "Legal AI"],
    githubLink: "https://github.com/SaurabhDusane/sec-litigation-scraper",
    year: 2025,
    // Drafted from the facts in this entry and the CIPS Lab experience bullets
    // in personal.ts. Review the wording; add futureWork if there's a next step.
    caseStudy: {
      problem:
        "SEC litigation releases are published as thousands of separate pages of unstructured legal text. To study enforcement patterns (who was charged, under which statutes, and with what outcome), the research project needed every release collected reliably and turned into structured, queryable data.",
      context: [
        "10,000+ litigation releases to collect from the SEC website",
        "A site that resists automated access with WAF blocking and rate limits",
        "Long-running jobs on ASU’s Sol HPC cluster, scheduled through SLURM",
        "Downstream research depends on the data being correct, not just present",
      ],
      approach:
        "Collection runs as an async worker pool. Every release is checkpointed in SQLite, so a job that gets blocked, rate-limited, or pre-empted on the cluster resumes where it stopped instead of starting over.\n\nExtracted text becomes a 39-field knowledge graph linking legal actors, statutes, and enforcement outcomes, so questions that span several cases and parties can be answered with a query instead of by reading filings. I also designed the NER entity-annotation schema and curated the labeled dataset used for entity extraction.",
      architecture: {
        description: "Runs on ASU’s Sol HPC cluster via SLURM.",
        mermaid: `flowchart LR
  A[SEC litigation releases] --> B[Async worker pool]
  B <--> C[(SQLite checkpoints)]
  B --> D[Extraction]
  D --> E[Recovery layer]
  E --> F[(39-field knowledge graph)]`,
      },
      decisions: [
        {
          title: "Checkpoint every release",
          detail:
            "A long scrape against a site that blocks automated traffic will be interrupted. Recording progress per release in SQLite makes each interruption cheap: restart the job and it continues from the last checkpoint.",
        },
        {
          title: "Treat “success” as a claim to verify",
          detail:
            "The extraction layer once reported success while returning zero citations, silently corrupting downstream data. I traced the failure and built a recovery layer to repair the affected records.",
        },
      ],
      results: [
        "10,000+ SEC litigation releases collected and queryable",
        "A 39-field knowledge graph linking legal actors, statutes, and enforcement outcomes",
        "A silent zero-citation extraction failure found and repaired",
        "An NER annotation schema and curated labeled dataset for entity extraction",
      ],
      futureWork: [],
    },
  },
  {
    id: 5,
    slug: "indiakanoon-scraper",
    title: "IndiaKanoon Legal Case Scraper",
    description:
      "A scraper for Bombay High Court land-dispute cases. It hides each case’s outcome during collection, so the data stays usable for honest outcome prediction later.",
    summary: "A scraper for Bombay High Court land-dispute cases that hides outcomes during collection to keep downstream prediction honest.",
    stat: "Outcome masking for research integrity",
    techStack: ["Python", "Data Engineering", "Legal AI"],
    githubLink: "", // TODO: awaiting repo URL
    year: 2025,
  },
  {
    id: 6,
    slug: "video-to-3d-mesh",
    title: "Video-to-3D Mesh Reconstruction",
    description:
      "A COLMAP + Open3D pipeline that reconstructs 3D meshes from video. Along the way I documented a useful negative result: masking out the object made the COLMAP reconstruction collapse.",
    summary: "A COLMAP + Open3D pipeline that reconstructs 3D meshes from video.",
    stat: "Documented why object masking broke reconstruction",
    techStack: ["Python", "Computer Vision", "COLMAP", "Open3D"],
    githubLink: "", // TODO: awaiting repo URL
    year: 2025,
  },
  {
    id: 17,
    slug: "healthcare-resource-optimization",
    title: "Healthcare Resource Optimization",
    description:
      "Two models for a hospital emergency room. One picks out the visits most likely to be urgent; the other forecasts how many patients will arrive over the next two weeks. Both are tested on real public data: 10,207 visits from a national CDC survey, and a full year of arrivals at an Iowa hospital.",
    summary: "Picks out urgent emergency room visits and forecasts patient numbers, tested on real CDC and hospital data.",
    stat: "Forecasts off by 8.6% on a year of real arrivals",
    featured: true,
    onResume: false,
    keyNumbers: [{ value: "0.80", label: "ROC-AUC, urgent visits" }, { value: "8.6%", label: "average forecast error" }, { value: "58,124", label: "real ER visits" }],
    tracks: ["ml", "data"],
    techStack: ["Python", "XGBoost", "Time Series", "FastAPI", "Docker"],
    githubLink: "https://github.com/SaurabhDusane/healthcare-resource-optimization",
    year: 2024,
    // Every number here comes from reports/real_data_results.json in the
    // repository, which `make real-data` rewrites. Keep them in step.
    caseStudy: {
      problem:
        "An emergency room needs to know two things early: how many people will come in, and which of them can’t wait. Expect too few and patients wait too long. Expect too many and staff are there with nothing to do.",
      context: [
        "Urgency: 58,124 visits with a nurse’s triage level, from the CDC’s national survey of emergency visits, 2018 to 2022",
        "Demand: 142,001 arrivals at one Iowa hospital, by hour, 2014 to 2017",
        "The survey leaves out the date of each visit, so it can’t support a daily forecast. That’s why there are two datasets.",
      ],
      approach:
        "The urgency model uses XGBoost and only sees what’s known at triage: age, time of day, insurance, the reason for the visit, vital signs, pain, and whether the patient came by ambulance. It learned from 2018 to 2021 and was tested on 2022.\n\nFor demand, five forecasters predict the next 14 days, again and again through the year, each time using only the days before. The winner was picked on 2016, then all five were tested on 2017. Around the models sit a data pipeline, an API with a dashboard, and 140 tests.",
      architecture: {
        description: "Each question has its own data and its own test year.",
        mermaid: `flowchart LR
  A[(CDC survey visits)] --> B[Decode and clean]
  B --> C[Urgency model]
  C --> D[Test on 2022]
  E[(Hospital arrivals)] --> F[Mark missing days]
  F --> G[Five forecasters]
  G --> H[Test on 2017]`,
      },
      decisions: [
        {
          title: "Compare with something simple",
          detail:
            "“Came by ambulance” alone scores 0.60 on urgency, and repeating last week’s numbers is off by 12.9 patients a day. Without those, there’d be no way to tell whether 0.80 and 9.5 are any good.",
        },
        {
          title: "Treat missing days as missing",
          detail:
            "48 days, nearly all of them month-ends, are missing from the hospital’s data. Read as zeros, they would teach a model that nobody comes in on the last day of the month.",
        },
        {
          title: "Keep the simple forecast",
          detail:
            "A model that knows only the calendar (weekday, season, trend and holidays) beat ARIMA and a small neural network. Chance alone puts even a perfect forecast off by about 8.6 patients a day, so a bigger model has little left to gain.",
        },
      ],
      results: [
        "Urgent visits: ROC-AUC of 0.80, against 0.62 with arrival details alone (0.5 is guessing)",
        "Flagging the top 20% of visits catches 53% of the urgent ones, and 45% of the flags are right",
        "Demand: off by 9.5 patients a day, or 8.6%, against 12.9 for repeating last week",
        "Tested on past data only. No hospital has used it, and the demand result covers one hospital.",
      ],
      futureWork: ["Try the forecast on a second hospital", "Test whether health news gives early warning of busy days"],
    },
  },
  {
    id: 7,
    slug: "predictive-analytics-platform",
    earlier: true,
    title: "Production Predictive Analytics & Consumer AI Platform",
    description:
      "An ML platform analyzing 50,000+ records at 85%+ accuracy, behind consumer-facing features including an AI chatbot and a real-time sentiment engine. Data pipelines with automated retraining kept the models current and helped stakeholders make decisions 3x faster.",
    summary: "An ML platform behind consumer features, including a chatbot and a real-time sentiment engine, with automated retraining.",
    stat: "85%+ accuracy on 50,000+ records",
    keyNumbers: [{ value: "50,000+", label: "records" }, { value: "85%+", label: "accuracy" }, { value: "3x", label: "faster decisions" }],
    techStack: ["Python", "Deep Learning", "NLP", "Conversational AI", "TensorFlow", "PyTorch"],
    githubLink: "https://github.com/SaurabhDusane",
    highlights: ["85%+ prediction accuracy across consumer segments", "An AI chatbot and a real-time sentiment engine in production", "Automated retraining that helped stakeholders decide 3x faster"],
    year: 2025,
  },
  {
    id: 8,
    slug: "smart-agriculture",
    earlier: true,
    title: "PolyHouse Automation",
    description:
      "IoT crop monitoring that placed 3rd globally at AVEVA EcoTech Emerge. A central controller coordinates several ESP32 sensor nodes, combines soil-moisture, temperature, and humidity readings, and runs quantized TensorFlow Lite models on the device.",
    summary: "IoT crop monitoring: ESP32 sensor nodes feeding a controller that runs quantized TensorFlow Lite on-device.",
    stat: "3rd place globally, AVEVA EcoTech Emerge",
    keyNumbers: [{ value: "3rd", label: "place globally, AVEVA EcoTech Emerge" }],
    techStack: ["IoT", "ESP32", "TensorFlow Lite", "Edge AI"],
    githubLink: "https://github.com/SaurabhDusane",
    highlights: ["3rd place globally in the AVEVA EcoTech Emerge Challenge", "A central controller coordinating ESP32 sensor nodes and combining soil-moisture, temperature, and humidity readings", "Quantized TensorFlow Lite models running on the device"],
    year: 2025,
  },
  {
    id: 9,
    slug: "lstm-election-forecasting",
    earlier: true,
    title: "LSTM-Powered Election Forecasting System",
    description:
      "LSTM time-series models trained on five years of political and polling data, forecasting election trends accurately two or more weeks ahead.",
    summary: "LSTM time-series models trained on five years of political and polling data.",
    stat: "Accurate 2+ weeks ahead",
    keyNumbers: [{ value: "5 yrs", label: "of polling data" }, { value: "2+ wks", label: "forecast horizon" }],
    techStack: ["Python", "LSTM", "TensorFlow", "Keras", "Time Series", "Predictive Analytics"],
    githubLink: "https://github.com/SaurabhDusane",
    highlights: ["Accurate election-trend forecasts two or more weeks ahead", "LSTM networks trained on five years of polling data"],
    year: 2024,
  },
  {
    id: 10,
    slug: "fake-news-video-detection",
    earlier: true,
    title: "Multi-Modal Fake News Video Detection",
    description:
      "I led a team of four on a prototype for spotting misinformation in videos. The design reads video frames and their captions together, with an API and a monitoring dashboard around the model. It has no trained model yet, so there are no accuracy results.",
    summary: "A prototype for spotting misinformation in videos from their frames and captions. It has no trained model yet.",
    stat: "Led a team of four",
    keyNumbers: [{ value: "4", label: "people on the team I led" }],
    techStack: ["Python", "PyTorch", "Computer Vision", "NLP", "OpenCV", "FastAPI"],
    githubLink: "https://github.com/SaurabhDusane",
    highlights: ["A design that reads video frames and their captions together", "An API and a monitoring dashboard around the model", "No trained model yet, so no accuracy results"],
    year: 2023,
  },
  {
    id: 11,
    slug: "ai-traffic-optimization",
    earlier: true,
    title: "AI Traffic Optimization System",
    description:
      "I led the team that placed 2nd at Smart India Hackathon with a real-time traffic optimization system. Vehicle detection uses GoogLeNet with fuzzy logic and is 30% more accurate than the baseline.",
    summary: "Real-time vehicle detection and signal optimization using GoogLeNet with fuzzy logic.",
    stat: "2nd place, Smart India Hackathon",
    keyNumbers: [{ value: "2nd", label: "place, Smart India Hackathon" }, { value: "+30%", label: "accuracy over baseline" }],
    techStack: ["Python", "Computer Vision", "CNN", "GoogLeNet", "Fuzzy Logic", "Deep Learning"],
    githubLink: "https://github.com/SaurabhDusane",
    highlights: ["2nd place at Smart India Hackathon", "GoogLeNet with fuzzy logic, 30% more accurate than the baseline", "Real-time vehicle detection and signal optimization"],
    year: 2022,
  },
];

/** Projects that get their own /projects/[slug] page. */
export const projectPages: Project[] = projects.filter((p) => !p.earlier);
export const earlierProjects: Project[] = projects.filter((p) => p.earlier);

/**
 * Returns a repository URL worth linking, or undefined. A link to the bare
 * GitHub profile isn't a repo, so it's treated as "no public code".
 */
export function repoUrl(project: Project): string | undefined {
  const url = project.githubLink?.trim().replace(/\/+$/, "");
  if (!url) return undefined;
  const path = url.replace(/^https?:\/\/(www\.)?github\.com\/?/i, "");
  return path.includes("/") ? url : undefined;
}
