import type { Metadata } from "next";
import { articlesByDate, personalInfo } from "@/data";
import { Rss } from "lucide-react";
import WritingList from "./WritingList";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Technical notes and essays by Saurabh Dusane on data pipelines, agents, AI, ethics, and culture.",
  alternates: { canonical: "/writing", types: { "application/rss+xml": "/feed.xml" } },
};

export default function WritingPage() {
  return (
    <div className="page">
      <h1 className="t-h1">Writing</h1>
      <p className="t-body mt-3 max-w-[600px]">
        Technical notes on what I’m building, and essays on technology, ethics, and culture. New essays go
        up on my blog,{" "}
        <a href={personalInfo.blog} target="_blank" rel="noopener noreferrer" className="link">
          {personalInfo.blogName}
        </a>
        ; the ones up to 2024 are on{" "}
        <a href={personalInfo.medium} target="_blank" rel="noopener noreferrer" className="link">
          Medium
        </a>
        . Each essay has a short summary here first.
      </p>
      <p className="t-small mt-3">
        <a href="/feed.xml" className="link inline-flex items-center gap-1.5">
          <Rss size={14} aria-hidden="true" /> Follow new writing (RSS)
        </a>
      </p>
      <WritingList articles={articlesByDate} />
    </div>
  );
}
