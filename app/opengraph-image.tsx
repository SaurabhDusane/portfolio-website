import { ogCard, ogSize } from "@/lib/og";
import { SITE_DOMAIN } from "@/lib/site";

export const dynamic = "force-static";
export const alt = "Saurabh Nilesh Dusane | ML, AI & Data Engineer";
export const size = ogSize;
export const contentType = "image/png";

/** The home page's pipeline strip at rest: one row in quarantine, the rest through. */
function Pipeline() {
  const stages = [150, 410, 670];
  const rows = [30, 70, 110, 320, 360, 580, 620, 840, 880, 920, 960, 1000];
  return (
    <svg width="1040" height="110" viewBox="0 0 1040 110">
      <line x1="0" y1="26" x2="1040" y2="26" stroke="#d3c9bd" strokeWidth="2" />
      <line x1="730" y1="26" x2="730" y2="72" stroke="#d3c9bd" strokeWidth="2" />
      {rows.map((x) => (
        <rect key={x} x={x - 7} y="19" width="14" height="14" rx="3" fill="#72695f" />
      ))}
      {stages.map((x) => (
        <rect key={x} x={x} y="2" width="120" height="48" rx="12" fill="#f3eee8" stroke="#d3c9bd" strokeWidth="2" />
      ))}
      <rect x="702" y="72" width="56" height="36" rx="9" fill="none" stroke="#b04e1a" strokeWidth="2" strokeDasharray="5 6" />
      <rect x="723" y="83" width="14" height="14" rx="3" fill="#b04e1a" />
    </svg>
  );
}

export default function OpengraphImage() {
  return ogCard({
    eyebrow: "Portfolio",
    title: "Saurabh Nilesh Dusane",
    highlight: "ML, AI & Data Engineer",
    body: "Data pipelines, models, and agents that keep working outside the notebook.",
    footer: SITE_DOMAIN ?? "Work, writing, and resume",
    art: <Pipeline />,
  });
}
