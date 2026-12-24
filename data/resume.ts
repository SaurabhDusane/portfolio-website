/**
 * Versions of the resume for one kind of role: the same facts as /resume, with
 * a different headline, order and choice of projects. Each has its own page
 * (/resume/<slug>) and PDF (/resume-<slug>.pdf), meant for sending with an
 * application. They aren't linked from the site or listed in search engines.
 */
export interface ResumeFocus {
  slug: string;
  /** Headline under the name. */
  role: string;
  /** Replaces "Open to ML, AI, and data engineering roles". */
  looking: string;
  /** Slugs of Selected projects (data/projects.ts), most relevant first: as many as on /resume, but not always the same ones. */
  projects: string[];
  /** Titles of all the skill groups (data/personal.ts), most relevant first. */
  skillGroups: string[];
  /** Skills to put first within their group. */
  leadSkills?: string[];
}

export const resumeFocuses: ResumeFocus[] = [
  {
    slug: "data-engineering",
    role: "Data Engineer",
    looking: "Open to data engineering roles",
    projects: ["guardian", "sec-litigation-scraper", "urban-flood-risk", "miniagent"],
    skillGroups: ["Data", "Languages", "Cloud & tooling", "ML & AI", "Visualization"],
  },
  {
    slug: "machine-learning",
    role: "Machine Learning Engineer",
    looking: "Open to machine learning roles",
    projects: ["healthcare-resource-optimization", "miniagent", "guardian", "sec-litigation-scraper"],
    skillGroups: ["ML & AI", "Languages", "Data", "Cloud & tooling", "Visualization"],
  },
  {
    slug: "ai",
    role: "AI Engineer",
    looking: "Open to AI engineering roles",
    projects: ["miniagent", "guardian", "sec-litigation-scraper", "urban-flood-risk"],
    skillGroups: ["ML & AI", "Languages", "Cloud & tooling", "Data", "Visualization"],
    leadSkills: ["LangGraph", "LangChain", "RAG", "Transformers", "NER"],
  },
];
