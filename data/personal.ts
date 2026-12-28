/**
 * Personal info, bio, education, experience, skills — all sourced here.
 * Edit this file to update the Home, About and Contact pages.
 */

export type BioPart = string | { text: string; href: string };

// ─── Personal Info ───────────────────────────────────────────────────────────

export const personalInfo = {
  name: "Saurabh Nilesh Dusane",
  shortName: "Saurabh Dusane",
  role: "ML, AI & Data Engineer",
  /** One-line status shown under the intro. Set to "" to hide it. */
  availability: "Open to ML, AI, and data engineering roles",
  email: "sdusane1@asu.edu",
  /** The public address, as printed on the resume. */
  website: "https://portfolio-website-two-sigma-63.vercel.app",
  github: "https://github.com/SaurabhDusane",
  linkedin: "https://www.linkedin.com/in/saurabh-dusane",
  /** The blog, where new essays are published. */
  blog: "https://blog-website-beta-pink.vercel.app",
  blogName: "Second Ink",
  /** Where the essays up to 2024 were published. */
  medium: "https://medium.com/@saurndusane13",
  twitter: "https://x.com/SaurabhDusane",
  formspreeId: "xojapzeo",
  /** Made from this data by scripts/resume-pdfs.mjs, never by hand (see ASSETS.md). */
  resumePath: "/resume.pdf",
  /** Square profile photo (see ASSETS.md). */
  avatar: "/images/profile/avatar.webp",
  /** Home-page intro — the first thing a visitor reads. */
  tagline:
    "I build data pipelines, machine learning models, and LLM agents. A lot of my work is about what happens when a run fails or bad data gets in.",
  /** Short "now" line under the tagline. */
  now: "Right now I’m a research assistant at Arizona State University, building the data pipeline behind a legal-AI project. I finished my M.S. in Computer Engineering in 2026.",
  /**
   * About-page bio. Each paragraph is a list of parts: plain strings, or
   * `{ text, href }` for an inline link (internal paths or full URLs).
   */
  bio: [
    [
      "On the data side, I’m building ",
      { text: "Guardian", href: "https://github.com/SaurabhDusane/guardian" },
      ", a layer that attaches to an existing pipeline and watches every stage. When one stage breaks, it quarantines the bad records and keeps everything downstream running, and an LLM can diagnose the failure and suggest a fix. Before this, I turned thousands of messy legal filings into a knowledge graph people could query. At a startup, I built the customer-segmentation models and dashboards their business team used every day.",
    ],
    [
      "On the ML and AI side, I like knowing what’s going on underneath the tools. I wrote a ",
      { text: "ReAct agent without a framework", href: "/projects/miniagent" },
      ", then ",
      { text: "rebuilt it in LangGraph", href: "/projects/agent-compare" },
      " so I can compare the two on the same tasks and see what the framework really adds. Lately I’ve gone a level lower: I’m writing an ",
      { text: "FP8 Triton kernel", href: "https://github.com/SaurabhDusane/fp8-kvcache" },
      " to shrink the KV-cache during LLM inference.",
    ],
  ] as BioPart[][],
} as const;

// ─── Education ───────────────────────────────────────────────────────────────

export interface Education {
  degree: string;
  school: string;
  period: string;
  gpa?: string;
  /** A few relevant courses — keep it to 3–4. */
  coursework: string[];
}

export const education: Education[] = [
  {
    degree: "M.S. in Computer Engineering (Computer Systems)",
    school: "Arizona State University",
    period: "Aug 2024 – May 2026",
    gpa: "4.00 / 4.00",
    coursework: [
      "Artificial Neural Computation",
      "Data Processing at Scale",
      "Data Mining",
      "Generative AI: Theory and Practice",
    ],
  },
  {
    degree: "B.E. in Artificial Intelligence & Data Science",
    school: "Savitribai Phule Pune University",
    period: "Jun 2020 – Jun 2024",
    gpa: "9.86 / 10",
    coursework: [
      "Computational Intelligence",
      "Distributed Computing",
      "Information Retrieval",
      "Cloud Computing",
    ],
  },
];

// ─── Skills ──────────────────────────────────────────────────────────────────

export interface SkillCategory {
  title: string;
  skills: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    title: "Languages",
    skills: ["Python", "SQL", "R", "C/C++", "Java"],
  },
  {
    title: "ML & AI",
    skills: ["PyTorch", "TensorFlow", "Scikit-learn", "XGBoost", "LightGBM", "Transformers", "RAG", "LangChain", "LangGraph", "NER"],
  },
  {
    title: "Data",
    skills: ["Pandas", "NumPy", "Apache Spark", "Airflow", "dbt", "PostgreSQL", "MongoDB", "Snowflake", "BigQuery"],
  },
  {
    title: "Cloud & tooling",
    skills: ["AWS (S3, Redshift, SageMaker)", "GCP", "Azure", "Docker", "Git", "SLURM"],
  },
  {
    title: "Visualization",
    skills: ["Power BI", "Tableau", "Streamlit", "Plotly"],
  },
];

/** Secondary skills, listed quietly under the main groups. */
export const alsoFamiliar: string[] = [".NET", "Angular", "Vue", "Kendo UI"];

// ─── Experience ──────────────────────────────────────────────────────────────

export interface Experience {
  title: string;
  /** One-line result shown on the About timeline before it's expanded. */
  headline: string;
  company: string;
  /** Short organization name for compact lists (home page). */
  companyShort: string;
  duration: string;
  location: string;
  bullets: string[];
}

export const experiences: Experience[] = [
  {
    title: "Research Assistant",
    headline: "Made 10,000+ SEC litigation releases queryable",
    company: "Cognitive Information Processing Systems (CIPS) Lab, Arizona State University",
    companyShort: "CIPS Lab, Arizona State University",
    duration: "Nov 2025 – Present",
    location: "Tempe, AZ",
    bullets: [
      "Built a fault-tolerant ingestion pipeline that made 10,000+ SEC litigation releases queryable, using an async worker pool with SQLite checkpoint/resume to get through WAF blocking and rate limits",
      "Found a silent zero-citation bug in the extraction layer, which reported success while corrupting downstream data, and built a recovery layer to repair the affected records",
      "Turned unstructured filings into a 39-field knowledge graph linking legal actors, statutes, and enforcement outcomes, so multi-hop questions can be answered with a query",
      "Designed the NER annotation schema and curated the labeled dataset",
    ],
  },
  {
    title: "Machine Learning Intern",
    headline: "Built customer segmentation models on 100GB+ of retail data",
    company: "Cognifront Pvt. Ltd. (consumer intelligence and business analytics)",
    companyShort: "Cognifront (startup)",
    duration: "Dec 2023 – Jun 2024",
    location: "India",
    bullets: [
      "Cleaned and combined 100GB+ of retail data from several sources into one analytics-ready dataset",
      "Built PyTorch classification models for customer segmentation and targeted pricing",
      "Modeled 5,000+ logistics records, which led to changes in how deliveries were routed",
      "Built the Streamlit dashboards the non-technical team used day to day",
    ],
  },
  {
    title: "Teaching Assistant",
    headline: "Supported 200+ students in TensorFlow, PyTorch, and software engineering",
    company: "Dept. of AI & Data Science, Savitribai Phule Pune University",
    companyShort: "Savitribai Phule Pune University",
    duration: "Jul 2023 – Mar 2024",
    location: "India",
    bullets: [
      "Supported 200+ students in TensorFlow, PyTorch, and software engineering coursework",
      "Advised capstone teams on projects in healthcare, agriculture, and retail",
    ],
  },
];

// ─── Recognition ─────────────────────────────────────────────────────────────

export const awards: { title: string; detail: string; year: string }[] = [
  { title: "3rd place globally, AVEVA EcoTech Emerge", detail: "PolyHouse Automation, IoT crop monitoring with on-device ML", year: "2024–2025" },
  { title: "2nd place, Smart India Hackathon", detail: "AI traffic optimization with GoogLeNet and fuzzy logic", year: "2022" },
];
