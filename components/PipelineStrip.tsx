"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";

/**
 * Home page signature: rows moving through a small pipeline. One of them is
 * bad; it's caught at "enrich", set aside, and the rest carry on. It plays
 * once and rests (no loop); with reduced motion it's a still picture.
 *
 * Pure CSS animation (see .strip-* in globals.css). Two drawings, wide and
 * phone, so the labels stay readable at both sizes.
 */
interface Layout {
  className: string;
  width: number;
  stage: number;
  stages: [name: string, x: number][];
  /** Where each good row comes to rest, right-most (first to leave) first. */
  rows: number[];
  /** Stage that catches the bad row. */
  catchAt: number;
}

const LAYOUTS: Layout[] = [
  {
    className: "strip-wide",
    width: 712,
    stage: 92,
    stages: [["ingest", 84], ["clean", 236], ["enrich", 388], ["aggregate", 540]],
    rows: [696, 672, 648, 522, 498, 370, 346, 218, 194, 66, 42, 18],
    catchAt: 2,
  },
  {
    className: "strip-narrow",
    width: 358,
    stage: 74,
    stages: [["ingest", 30], ["enrich", 142], ["aggregate", 254]],
    rows: [343, 243, 227, 131, 115, 15],
    catchAt: 1,
  },
];

const Y = 22;
const DROP = 56;
/** Pixels per second, and the gap between one row leaving and the next. */
const SPEED = 330;
const GAP = 0.24;

export default function PipelineStrip() {
  const [run, setRun] = useState(0);

  return (
    <figure className="strip">
      {LAYOUTS.map((l) => {
        const badX = l.stages[l.catchAt][1] + l.stage / 2;
        // The bad row leaves right after the rows that end up past the stage.
        const badOrder = l.rows.filter((x) => x > badX).length;
        const timing = (x: number, order: number) =>
          ({ "--x": `${x}px`, "--t": `${((x + 16) / SPEED).toFixed(2)}s`, "--d": `${(0.4 + order * GAP).toFixed(2)}s` }) as CSSProperties;
        return (
          <svg
            key={`${l.className}-${run}`}
            className={l.className}
            viewBox={`0 0 ${l.width} 96`}
            role="img"
            aria-label="Rows of data move through a pipeline. One bad row is caught at the enrich stage and set aside in quarantine while the rest carry on."
          >
            <line x1={0} y1={Y} x2={l.width} y2={Y} className="strip-track" />
            <line x1={badX} y1={Y} x2={badX} y2={Y + DROP - 12} className="strip-track" />
            <rect x={badX - 18} y={Y + DROP - 12} width={36} height={24} rx={6} className="strip-tray" />
            {l.rows.map((x, i) => (
              <rect key={x} x={-4} y={Y - 4} width={8} height={8} rx={2} className="strip-row" style={timing(x, i < badOrder ? i : i + 1)} />
            ))}
            <rect
              x={-4}
              y={Y - 4}
              width={8}
              height={8}
              rx={2}
              className="strip-bad"
              style={{ ...timing(badX, badOrder), "--drop": `${DROP}px` } as CSSProperties}
            />
            {l.stages.map(([name, x]) => (
              <g key={name}>
                <rect x={x} y={Y - 16} width={l.stage} height={32} rx={8} className="strip-stage" />
                <text x={x + l.stage / 2} y={Y + 4.5} textAnchor="middle" className="strip-label">
                  {name}
                </text>
              </g>
            ))}
            <text x={badX + 28} y={Y + DROP + 4} className="strip-label">
              quarantine
            </text>
          </svg>
        );
      })}
      <figcaption className="t-small mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>One bad row is set aside, and the run carries on.</span>
        <Link href="/projects/guardian#try-it" className="more-link">
          Try it in Guardian <ArrowRight size={14} />
        </Link>
        <button type="button" className="strip-replay more-link" onClick={() => setRun((r) => r + 1)}>
          <RotateCcw size={13} /> Replay
        </button>
      </figcaption>
    </figure>
  );
}
