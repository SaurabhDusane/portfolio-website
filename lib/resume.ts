import { personalInfo, experiences, education, skillCategories, awards, projects, aboutLine } from "@/data";
import { contactInfo } from "@/data/contact";
import { repoUrl, type Project } from "@/data/projects";
import type { ResumeFocus } from "@/data/resume";

/**
 * The resume as data, assembled from the same files as the rest of the site,
 * so /resume can never disagree with the pages. Used by the page and by its
 * "copy as plain text" button. A focus (data/resume.ts) changes the headline,
 * the order and which projects are listed, never the facts.
 */

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");

/** Sort by a list that must name every item once, so a typo or a new entry can't silently drop one. */
function inOrder<T>(items: T[], key: (item: T) => string, order: string[], what: string): T[] {
  const names = items.map(key);
  const wrong = [...names.filter((n) => !order.includes(n)), ...order.filter((n) => !names.includes(n))];
  if (wrong.length || order.length !== names.length) {
    throw new Error(`data/resume.ts: "${what}" must list each of these once: ${names.join(", ")}. Check: ${wrong.join(", ") || "duplicates"}.`);
  }
  return [...items].sort((a, b) => order.indexOf(key(a)) - order.indexOf(key(b)));
}

/** The Selected projects a resume version names, as many as the main resume has, so one can't silently go missing. */
function pickProjects(focus: ResumeFocus, selected: Project[], count: number): Project[] {
  const picked = selected.filter((p) => focus.projects.includes(p.slug));
  if (picked.length !== count || focus.projects.length !== count) {
    const names = selected.map((p) => p.slug).join(", ");
    throw new Error(`data/resume.ts: "${focus.slug}.projects" must list ${count} different projects out of: ${names}.`);
  }
  return inOrder(picked, (p) => p.slug, focus.projects, `${focus.slug}.projects`);
}

export function resumeData(focus?: ResumeFocus) {
  const selected = projects.filter((p) => p.featured);
  const main = selected.filter((p) => p.onResume !== false);
  const lead = focus?.leadSkills ?? [];
  const rank = (skill: string) => (lead.includes(skill) ? lead.indexOf(skill) : lead.length);
  return {
    name: personalInfo.name,
    role: focus?.role ?? personalInfo.role,
    summary: aboutLine,
    looking: `${focus?.looking ?? contactInfo.roles} · ${contactInfo.roleTypes}`,
    eligibility: `${contactInfo.workAuthorization} · ${contactInfo.relocation}`,
    contact: [
      { label: personalInfo.email, href: `mailto:${personalInfo.email}` },
      { label: host(personalInfo.website), href: personalInfo.website },
      { label: host(personalInfo.linkedin), href: personalInfo.linkedin },
      { label: host(personalInfo.github), href: personalInfo.github },
    ],
    experience: experiences.map((e) => ({
      title: e.title,
      org: e.company,
      period: e.duration,
      location: e.location,
      bullets: e.bullets,
    })),
    projects: (focus ? pickProjects(focus, selected, main.length) : main).map((p) => ({
      title: p.title,
      year: p.year,
      summary: p.summary,
      stat: p.stat,
      stack: p.techStack.slice(0, 5).join(", "),
      url: repoUrl(p),
    })),
    education: education.map((e) => ({
      degree: e.degree,
      school: e.school,
      period: e.period,
      gpa: e.gpa,
      coursework: e.coursework,
    })),
    skills: (focus
      ? inOrder(skillCategories, (c) => c.title, focus.skillGroups, `${focus.slug}.skillGroups`)
      : skillCategories
    ).map((c) => ({ title: c.title, skills: [...c.skills].sort((a, b) => rank(a) - rank(b)).join(", ") })),
    awards: awards.map((a) => ({ title: a.title, detail: a.detail, year: a.year })),
  };
}

export type ResumeData = ReturnType<typeof resumeData>;

/** Plain text for pasting into application forms. */
export function resumeText(r: ResumeData): string {
  const out: string[] = [];
  out.push(r.name.toUpperCase(), r.role, r.contact.map((c) => c.label).join(" | "), "", r.summary, r.looking, r.eligibility, "");
  out.push("EXPERIENCE");
  for (const e of r.experience) {
    out.push(`${e.title}, ${e.org} (${e.period}, ${e.location})`);
    for (const b of e.bullets) out.push(`- ${b}`);
    out.push("");
  }
  out.push("PROJECTS");
  for (const p of r.projects) {
    out.push(`${p.title} (${p.year})${p.stat ? `: ${p.stat}` : ""}`, `  ${p.summary}`);
    if (p.url) out.push(`  ${p.url}`);
  }
  out.push("", "EDUCATION");
  for (const e of r.education) {
    out.push(`${e.degree}, ${e.school} (${e.period})${e.gpa ? `, GPA ${e.gpa}` : ""}`);
    if (e.coursework.length) out.push(`  Coursework: ${e.coursework.join(", ")}`);
  }
  out.push("", "SKILLS");
  for (const s of r.skills) out.push(`${s.title}: ${s.skills}`);
  out.push("", "AWARDS");
  for (const a of r.awards) out.push(`${a.title} (${a.year}): ${a.detail}`);
  return out.join("\n");
}
