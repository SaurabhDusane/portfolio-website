import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { personalInfo, projects, experiences, awards, notes, essays, currentlyBuilding } from "@/data";
import SelectedWork from "@/components/SelectedWork";
import AskBox from "@/components/AskBox";
import ArticleRow from "@/components/ArticleRow";
import PipelineStrip from "@/components/PipelineStrip";
import Reveal from "@/components/Reveal";
import CopyEmail from "@/components/CopyEmail";
import { SITE_URL } from "@/lib/site";
import { lastCommitDate } from "@/lib/github";
import { PAUSED_AFTER_DAYS, type BuildingItem } from "@/data/home";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } },
};

// schema.org Person — helps search engines connect this site to the same
// person on GitHub, LinkedIn, the blog, Medium and X.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: personalInfo.name,
  url: SITE_URL,
  image: `${SITE_URL}${personalInfo.avatar}`,
  jobTitle: personalInfo.role,
  email: `mailto:${personalInfo.email}`,
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "Arizona State University" },
    { "@type": "CollegeOrUniversity", name: "Savitribai Phule Pune University" },
  ],
  sameAs: [personalInfo.github, personalInfo.linkedin, personalInfo.blog, personalInfo.medium, personalInfo.twitter],
};

/**
 * The "Currently building" cards, limited to repos with a commit in the last
 * PAUSED_AFTER_DAYS, checked at build time. A card only shows when that's
 * known to be true: no repo, no recent commit, or GitHub out of reach all
 * leave it out, and with no cards the section disappears.
 */
async function resolveBuilding(items: BuildingItem[]) {
  const now = Date.now();
  const resolved = await Promise.all(
    items.map(async (b) => {
      const date = b.repo ? await lastCommitDate(b.repo) : null;
      if (!date || now - date.getTime() > PAUSED_AFTER_DAYS * 86_400_000) return null;
      return { ...b, updated: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) };
    })
  );
  return resolved.filter((b) => b !== null);
}

export default async function HomePage() {
  const building = await resolveBuilding(currentlyBuilding);
  const selected = projects.filter((p) => p.featured);
  const latestNote = notes[0];
  const recentEssays = essays.slice(0, 2);

  return (
    <div className="page">
      <script
        type="application/ld+json"
        // JSON.stringify output is safe here: all values come from our own data file.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      {/* ─── Intro ─────────────────────────────────────────────────────── */}
      <section aria-labelledby="intro-name">
        <Image
          src={personalInfo.avatar}
          alt="Portrait of Saurabh Dusane"
          width={72}
          height={72}
          priority
          className="rounded-full object-cover mb-6"
          style={{ width: 72, height: 72, border: "1px solid var(--border)" }}
        />
        <h1 id="intro-name" className="t-display">
          {personalInfo.name}
        </h1>
        <p className="t-small mt-2" style={{ fontSize: 16 }}>
          {personalInfo.role}
        </p>

        <p className="t-lead mt-6 max-w-[640px]" style={{ color: "var(--text)" }}>
          {personalInfo.tagline}
        </p>
        <p className="t-body mt-4 max-w-[640px]">{personalInfo.now}</p>

        {personalInfo.availability && (
          <p className="mt-6 inline-flex items-center gap-2 text-[14px]" style={{ color: "var(--text-muted)" }}>
            <span className="w-2 h-2 rounded-full" style={{ background: "var(--success)" }} aria-hidden="true" />
            {personalInfo.availability}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/contact" className="btn btn-primary">
            Get in touch
          </Link>
          <Link href="/resume" className="btn btn-secondary">
            Resume
          </Link>
        </div>

        <div className="mt-14">
          <PipelineStrip />
        </div>
      </section>

      {/* ─── Currently building (hidden while the repos are quiet) ────────────────────────────────────────── */}
      {building.length > 0 && (
      <section className="mt-14" aria-labelledby="building-heading">
        <h2 id="building-heading" className="t-small">Currently building</h2>
        <ul className="building mt-3">
          {building.map((b) => (
            <li key={b.title}>
              <Link href={b.href} className="building-card group" data-cursor="Open project →">
                <span className="building-status t-small" data-tone={b.tone}>
                  <span className="building-dot" aria-hidden="true" />
                  {b.status}
                </span>
                <span className="building-title">{b.title}</span>
                <span className="t-small block mt-1">{b.detail}</span>
                <span className="building-updated t-small block mt-2">Last commit {b.updated}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      )}

      {/* ─── Ask about my work (only when the assistant is switched on) ── */}
      <AskBox className="mt-14" />

      {/* ─── Selected work ─────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="work-heading">
        <div className="section-head">
          <h2 id="work-heading" className="t-h2">Selected work</h2>
          <Link href="/projects" className="more-link">
            All projects <ArrowRight size={14} />
          </Link>
        </div>
        <SelectedWork projects={selected} />
      </section>

      {/* ─── Experience ────────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="experience-heading">
        <div className="section-head">
          <h2 id="experience-heading" className="t-h2">Experience</h2>
          <Link href="/about#experience" className="more-link">
            Full background <ArrowRight size={14} />
          </Link>
        </div>
        <ol className="flex flex-col gap-6 mt-6">
          {experiences.map((exp) => (
            <li key={exp.title + exp.duration} className="timeline-item">
              <p className="t-small tabular-nums">{exp.duration}</p>
              <div>
                <h3 className="t-h3">{exp.title}</h3>
                <p className="t-small" style={{ color: "var(--text-muted)" }}>{exp.companyShort}</p>
                <p className="t-body mt-1">{exp.headline}</p>
              </div>
            </li>
          ))}
        </ol>
        {awards.length > 0 && (
          <p className="t-small mt-6">
            <span style={{ color: "var(--text)" }}>Recognition:</span>{" "}
            {awards.map((a) => `${a.title} (${a.year})`).join(" · ")}
          </p>
        )}
      </section>

      {/* ─── Writing ───────────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="writing-heading">
        <div className="section-head">
          <h2 id="writing-heading" className="t-h2">Writing</h2>
          <Link href="/writing" className="more-link">
            All writing <ArrowRight size={14} />
          </Link>
        </div>
        <div className="row-list">
          {latestNote && (
            <Reveal>
              <ArticleRow article={latestNote} />
            </Reveal>
          )}
          {recentEssays.map((article, i) => (
            <Reveal key={article.slug} delay={(i + 1) * 60}>
              <ArticleRow article={article} showExcerpt={false} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ─── Contact ───────────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="contact-heading">
        <h2 id="contact-heading" className="t-h2">Get in touch</h2>
        <p className="t-body mt-3 max-w-[560px]">
          Hiring, collaborating, or curious about one of the projects? Email is the quickest way to reach me, or
          use the <Link href="/contact" className="link">contact form</Link>. I’m open to full-time, part-time, and
          contract roles.
        </p>
        <p className="mt-4 flex flex-wrap items-center gap-3 text-[20px] font-medium">
          <a href={`mailto:${personalInfo.email}`} className="link break-all">
            {personalInfo.email}
          </a>
          <CopyEmail email={personalInfo.email} variant="inline" />
        </p>
      </section>
    </div>
  );
}
