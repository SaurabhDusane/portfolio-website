import type { CSSProperties, ReactNode } from "react";

/**
 * One drawing per project, showing how that project works (not decoration):
 * a stage being quarantined, an agent loop, 16-bit values packed into 8, and
 * so on. Drawn on a 320 × 180 canvas and used at two sizes: a 128px thumbnail
 * in lists and the full-width figure on the project page. Strokes don't scale,
 * so both sizes keep the same line weight; labels only show on the large one.
 *
 * On a phone the large one is half as wide, so its labels are set bigger to stay
 * readable. Where that needs room, `phone` moves a label and `wide()` stretches
 * the box around it, on phones only.
 *
 * Classes (see .fig-* in globals.css): fig-line / fig-box / fig-dot are the
 * quiet parts, `fig-hot` is the one thing to notice, and `fig-draw` lines
 * redraw when their row is hovered.
 *
 * Keep them honest: draw the mechanism, never a result that isn't published.
 */
export interface ProjectFigure {
  /** One plain sentence under the figure on the project page. */
  caption: string;
  art: ReactNode;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

interface LabelProps {
  x: number;
  y: number;
  children: string;
  anchor?: "start" | "middle" | "end";
  hot?: boolean;
  /** How far to move it on phones, [across, down]. */
  phone?: [number, number];
}

function Label({ x, y, children, anchor = "middle", hot, phone }: LabelProps) {
  const style = phone && ({ "--phone-x": `${phone[0]}px`, "--phone-y": `${phone[1]}px` } as CSSProperties);
  return (
    <text x={x} y={y} textAnchor={anchor} className={hot ? "fig-label fig-label-hot" : "fig-label"} style={style}>
      {children}
    </text>
  );
}

/** Stretch a box around its middle on phones: `by` times as wide. */
const wide = (by: number) => ({ "--phone-wide": by }) as CSSProperties;

/* Guardian: stage four is rejected, its rows drop to quarantine, and stage five reads through a fallback. */
const guardian = (
  <>
    {["ingest", "clean", "normalize", "enrich", "aggregate"].map((name, i) => {
      const x = 20 + i * 60;
      return (
        <g key={name}>
          {i < 4 && <line x1={x + 40} y1={90} x2={x + 60} y2={90} className={i === 3 ? "fig-line fig-dash" : "fig-line"} />}
          <rect x={x} y={76} width={40} height={28} rx={4} className={i === 3 ? "fig-box fig-hot fig-dash" : "fig-box"} style={wide(1.375)} />
          <Label x={x + 20} y={92.5} hot={i === 3} phone={[0, 1.3]}>{name}</Label>
        </g>
      );
    })}
    <path d="M160 76 C160 36 280 36 280 76" className="fig-line fig-hot fig-draw" pathLength={1} />
    <Label x={220} y={39}>fallback</Label>
    <line x1={220} y1={104} x2={220} y2={128} className="fig-line fig-hot" />
    <rect x={196} y={128} width={48} height={20} rx={4} className="fig-box" />
    {range(3).map((i) => (
      <rect key={i} x={203 + i * 12.5} y={133.5} width={9} height={9} rx={1.5} className="fig-fill-hot" />
    ))}
    <Label x={220} y={160}>quarantine</Label>
  </>
);

/* miniagent: memory → model → tool → memory, with one way out. */
const miniagent = (
  <>
    <line x1={24} y1={126} x2={78} y2={126} className="fig-line" />
    <path d="M100 113 C104 74 122 56 140 52" className="fig-line fig-hot fig-draw" pathLength={1} />
    <path d="M180 52 C198 56 216 74 220 113" className="fig-line fig-hot fig-draw" pathLength={1} />
    <path d="M198 130 C180 146 140 146 122 130" className="fig-line fig-hot fig-draw" pathLength={1} />
    <line x1={182} y1={46} x2={288} y2={46} className="fig-line" />
    <circle cx={292} cy={46} r={4} className="fig-dot" />
    <circle cx={22} cy={126} r={4} className="fig-dot" />
    {([["model", 160, 48], ["memory", 100, 126], ["tools", 220, 126]] as const).map(([name, x, y]) => (
      <g key={name}>
        <rect x={x - 22} y={y - 13} width={44} height={26} rx={4} className="fig-box" style={wide(1.15)} />
        <Label x={x} y={y + 2.5} phone={[0, 1.3]}>{name}</Label>
      </g>
    ))}
    <Label x={292} y={62}>answer</Label>
    <Label x={24} y={142}>you</Label>
  </>
);

/* Flood risk: terrain contours, a channel running through them, and sample points. */
const flood = (
  <>
    {[
      "M-10 46 C40 20 92 34 128 22 S214 -6 330 16",
      "M-10 72 C36 48 84 62 126 48 S222 22 330 40",
      "M-10 98 C34 80 74 92 118 78 S224 50 330 66",
      "M-10 146 C40 132 92 140 140 126 S240 104 330 116",
      "M-10 168 C44 156 100 162 152 150 S250 130 330 142",
      "M30 190 C74 180 120 182 170 172 S270 156 330 166",
    ].map((d) => (
      <path key={d} d={d} className="fig-line" />
    ))}
    <path d="M-10 122 C34 106 80 118 128 102 S232 76 330 92" className="fig-line fig-hot fig-thick fig-draw" pathLength={1} />
    {([[46, 92], [92, 132], [150, 82], [182, 116], [236, 64], [262, 106], [70, 60], [206, 36], [290, 128], [120, 160]] as const).map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={3.5} className={[0, 2, 3, 5].includes(i) ? "fig-fill-hot" : "fig-dot"} />
    ))}
  </>
);

/* SEC scraper: filings collected in order; after an interruption it picks up at the checkpoint. */
const secScraper = (
  <>
    {range(55).map((i) => {
      const x = 28 + (i % 11) * 24.4;
      const y = 26 + Math.floor(i / 11) * 27;
      const at = 27;
      return (
        <g key={i}>
          <rect x={x} y={y} width={17} height={20} rx={2} className={i < at ? "fig-fill" : i === at ? "fig-fill-hot" : "fig-box"} />
          {i > at && <line x1={x + 4} y1={y + 7} x2={x + 13} y2={y + 7} className="fig-line fig-faint" />}
        </g>
      );
    })}
  </>
);

/* fp8-kvcache: each 16-bit value stored in 8 bits, laid out as sign / 4 exponent / 3 mantissa. */
const fp8 = (
  <>
    {range(16).map((i) => (
      <rect key={i} x={32 + i * 16} y={44} width={13} height={24} rx={2} className="fig-box" />
    ))}
    <line x1={32} y1={74} x2={96} y2={108} className="fig-line fig-dash" />
    <line x1={285} y1={74} x2={221} y2={108} className="fig-line fig-dash" />
    {range(8).map((i) => (
      <rect key={i} x={96 + i * 16} y={114} width={13} height={24} rx={2} className={i === 0 ? "fig-box fig-hot" : i < 5 ? "fig-fill-hot" : "fig-box fig-hot"} />
    ))}
    <Label x={158.5} y={36}>16-bit value in the cache</Label>
    <Label x={158.5} y={152}>FP8: 1 sign, 4 exponent, 3 mantissa</Label>
  </>
);

/* desktop-ai-agent: reads go straight through, clicks and typing wait for a yes, the rest stops. */
const desktopAgent = (
  <>
    <line x1={64} y1={90} x2={104} y2={90} className="fig-line" />
    <path d="M126 77 C126 30 279 30 279 66" className="fig-line" />
    <line x1={148} y1={90} x2={258} y2={90} className="fig-line fig-hot fig-draw" pathLength={1} />
    <line x1={126} y1={103} x2={126} y2={138} className="fig-line fig-dash" />
    <line x1={114} y1={138} x2={138} y2={138} className="fig-line" />
    <rect x={20} y={77} width={44} height={26} rx={4} className="fig-box" />
    <rect x={104} y={77} width={44} height={26} rx={4} className="fig-box" />
    <circle cx={203} cy={90} r={14} className="fig-box fig-hot" />
    <path d="M197 90 L201.5 94.5 L209.5 85.5" className="fig-line fig-hot" />
    <rect x={258} y={66} width={42} height={48} rx={4} className="fig-box" />
    <line x1={258} y1={76} x2={300} y2={76} className="fig-line" />
    <Label x={42} y={92.5} phone={[0, 1.3]}>model</Label>
    <Label x={126} y={92.5} phone={[0, 1.3]}>policy</Label>
    <Label x={203} y={37}>look</Label>
    <Label x={203} y={118} hot>your yes</Label>
    <Label x={279} y={126}>desktop</Label>
    <Label x={126} y={152}>blocked</Label>
  </>
);

/* agent-compare: the same tasks through a hand-written loop and a LangGraph one. */
const agentCompare = (
  <>
    <path d="M40 90 C62 90 62 54 88 54 H232 C258 54 258 90 280 90" className="fig-line fig-hot fig-draw" pathLength={1} />
    <path d="M40 90 C62 90 62 126 88 126 H232 C258 126 258 90 280 90" className="fig-line" />
    {range(3).map((i) => (
      <circle key={i} cx={112 + i * 48} cy={54} r={6} className="fig-fill-hot" />
    ))}
    {range(3).map((i) => (
      <rect key={i} x={98 + i * 48} y={116} width={28} height={20} rx={4} className="fig-box" />
    ))}
    <rect x={24} y={78} width={24} height={24} rx={4} className="fig-box" />
    <rect x={272} y={78} width={24} height={24} rx={4} className="fig-box" />
    <Label x={160} y={40}>miniagent</Label>
    <Label x={160} y={150}>LangGraph</Label>
    <Label x={36} y={114}>tasks</Label>
    <Label x={284} y={114}>compare</Label>
  </>
);

/* SynthSurvey: one form, several made-up respondents, and a row from each with its synthetic tag. */
const synthSurvey = (
  <>
    <rect x={24} y={38} width={60} height={104} rx={4} className="fig-box" />
    {range(3).map((i) => (
      <g key={i}>
        <line x1={34} y1={54 + i * 30} x2={74} y2={54 + i * 30} className="fig-line" />
        <circle cx={37} cy={64 + i * 30} r={2.5} className="fig-box" />
        <line x1={44} y1={64 + i * 30} x2={64} y2={64 + i * 30} className="fig-line fig-faint" />
      </g>
    ))}
    {[50, 90, 130].map((y) => (
      <g key={y}>
        <path d={`M84 90 C108 90 112 ${y} 136 ${y}`} className="fig-line" />
        <line x1={164} y1={y} x2={212} y2={y} className="fig-line fig-hot fig-draw" pathLength={1} />
        <circle cx={150} cy={y - 5} r={5} className="fig-box" />
        <path d={`M140 ${y + 11} C140 ${y} 160 ${y} 160 ${y + 11}`} className="fig-line" />
        <rect x={212} y={y - 9} width={84} height={18} rx={3} className="fig-box" />
        <line x1={220} y1={y} x2={272} y2={y} className="fig-line fig-faint" />
        <rect x={280} y={y - 4.5} width={9} height={9} rx={1.5} className="fig-fill-hot" />
      </g>
    ))}
    <Label x={54} y={156}>form</Label>
    <Label x={150} y={156}>personas</Label>
    <Label x={254} y={156} hot>marked synthetic</Label>
  </>
);

/* Can I Go: the work is placed before a finish-by mark that sits one day ahead of the deadline. */
const canIGo = (
  <>
    <line x1={24} y1={106} x2={296} y2={106} className="fig-line" />
    {range(7).map((i) => (
      <line key={i} x1={40 + i * 40} y1={102} x2={40 + i * 40} y2={110} className="fig-line" />
    ))}
    {[48, 88, 128].map((x) => (
      <rect key={x} x={x} y={80} width={24} height={20} rx={3} className="fig-box" />
    ))}
    <line x1={200} y1={106} x2={200} y2={52} className="fig-line fig-hot fig-draw" pathLength={1} />
    <path d="M200 52 L222 60 L200 68 Z" className="fig-fill-hot" />
    <line x1={240} y1={106} x2={240} y2={52} className="fig-line fig-dash" />
    <Label x={100} y={66}>work</Label>
    <Label x={200} y={126} hot>finish by</Label>
    <Label x={240} y={42}>due</Label>
  </>
);

/* Sprint Chat Tracker: a chat message, the four fields read from it, and the chart they add up to. */
const sprintChat = (
  <>
    <path d="M28 64 H92 A6 6 0 0 1 98 70 V100 A6 6 0 0 1 92 106 H52 L40 118 V106 H28 A6 6 0 0 1 22 100 V70 A6 6 0 0 1 28 64 Z" className="fig-box" />
    <line x1={34} y1={78} x2={86} y2={78} className="fig-line fig-faint" />
    <line x1={34} y1={90} x2={70} y2={90} className="fig-line fig-faint" />
    <line x1={98} y1={85} x2={126} y2={85} className="fig-line fig-hot fig-draw" pathLength={1} />
    {range(4).map((i) => (
      <g key={i}>
        <rect x={126} y={51 + i * 18} width={60} height={14} rx={2.5} className="fig-box" />
        <rect x={130} y={55 + i * 18} width={6} height={6} rx={1} className="fig-fill-hot" />
        <line x1={142} y1={58 + i * 18} x2={[176, 158, 168, 180][i]} y2={58 + i * 18} className="fig-line fig-faint" />
      </g>
    ))}
    <line x1={186} y1={85} x2={220} y2={85} className="fig-line" />
    <line x1={224} y1={120} x2={298} y2={120} className="fig-line" />
    {[34, 54, 24, 44].map((h, i) => (
      <rect key={i} x={230 + i * 17} y={120 - h} width={11} height={h} rx={1.5} className="fig-box" />
    ))}
    <Label x={60} y={140}>message</Label>
    <Label x={156} y={140} hot>four fields</Label>
    <Label x={261} y={140}>dashboard</Label>
  </>
);

/* ServiceHub: two requests for one slot; the calendar takes the first and turns the second away. */
const serviceHub = (
  <>
    <rect x={186} y={34} width={104} height={104} rx={4} className="fig-box" />
    {range(3).map((i) => (
      <line key={i} x1={186} y1={60 + i * 26} x2={290} y2={60 + i * 26} className="fig-line fig-faint" />
    ))}
    <rect x={192} y={65} width={92} height={16} rx={2.5} className="fig-fill-hot" />
    <rect x={28} y={46} width={48} height={24} rx={4} className="fig-box" />
    <rect x={28} y={102} width={48} height={24} rx={4} className="fig-box" />
    <path d="M76 58 C120 58 130 73 186 73" className="fig-line fig-hot fig-draw" pathLength={1} />
    <path d="M76 114 C104 114 112 98 142 88" className="fig-line fig-dash" />
    <path d="M147 80 L157 90 M157 80 L147 90" className="fig-line" />
    <Label x={52} y={60.5} phone={[0, 1.3]}>Ana</Label>
    <Label x={52} y={116.5} phone={[0, 1.3]}>Ben</Label>
    <Label x={122} y={46} hot>booked</Label>
    <Label x={132} y={116}>refused</Label>
    <Label x={238} y={154}>one slot</Label>
  </>
);

/* Healthcare: past days as bars, a line at today, and the forecast carrying the weekly rhythm on. */
const weekly = [62, 47, 50, 45, 49, 53, 58];
const healthcare = (
  <>
    {range(14).map((i) => {
      const h = weekly[i % 7] + ((i * 5) % 7) - 3;
      return <rect key={i} x={26 + i * 10} y={126 - h} width={6} height={h} rx={1.5} className="fig-box" />;
    })}
    <line x1={170} y1={40} x2={170} y2={136} className="fig-line fig-dash" />
    <path d={`M${range(14).map((i) => `${180 + i * 9} ${126 - weekly[i % 7]}`).join(" L")}`} className="fig-line fig-hot fig-draw" pathLength={1} />
    {range(14).map((i) => (
      <circle key={i} cx={180 + i * 9} cy={126 - weekly[i % 7]} r={2.5} className="fig-fill-hot" />
    ))}
    <line x1={20} y1={126} x2={304} y2={126} className="fig-line" />
    <Label x={94} y={146}>past days</Label>
    <Label x={170} y={32}>today</Label>
    <Label x={238} y={146} hot>next 14 days</Label>
  </>
);

/* Judge AI: several base models, one model stacked on top of them. */
const judge = (
  <>
    {[36, 72, 108, 144].map((y) => (
      <g key={y}>
        <line x1={58} y1={90} x2={130} y2={y} className="fig-line" />
        <line x1={130} y1={y} x2={214} y2={90} className="fig-line fig-hot fig-draw" pathLength={1} />
        <circle cx={130} cy={y} r={8} className="fig-box" />
      </g>
    ))}
    <line x1={214} y1={90} x2={284} y2={90} className="fig-line fig-hot" />
    <rect x={34} y={74} width={24} height={32} rx={3} className="fig-box" />
    {[82, 88, 94].map((y) => (
      <line key={y} x1={39} y1={y} x2={53} y2={y} className="fig-line" />
    ))}
    <circle cx={214} cy={90} r={11} className="fig-fill-hot" />
    <circle cx={288} cy={90} r={6} className="fig-box" />
    <Label x={46} y={118}>case</Label>
    <Label x={130} y={165}>base models</Label>
    <Label x={214} y={114} phone={[0, 12]}>stacked model</Label>
    <Label x={288} y={108}>outcome</Label>
  </>
);

/* IndiaKanoon: the case text is kept, the outcome is covered. */
const kanoon = (
  <>
    <rect x={128} y={20} width={96} height={128} rx={4} className="fig-box fig-faint" />
    <rect x={118} y={26} width={96} height={128} rx={4} className="fig-box fig-faint" />
    <rect x={108} y={32} width={96} height={128} rx={4} className="fig-box" />
    {[48, 60, 72, 84, 96, 108].map((y, i) => (
      <line key={y} x1={120} y1={y} x2={i % 3 === 2 ? 170 : 192} y2={y} className="fig-line" />
    ))}
    <rect x={120} y={126} width={72} height={14} rx={2} className="fig-fill-hot" />
    <Label x={232} y={135.5} anchor="start" phone={[-124, 37]}>outcome, masked</Label>
  </>
);

/* Video to 3D: several views of one object, matched into a mesh. */
const mesh = (
  <>
    {([[44, 46], [44, 90], [44, 134]] as const).map(([x, y], i) => (
      <g key={y}>
        <rect x={x - 20} y={y - 14} width={40} height={28} rx={3} className="fig-box" />
        <line x1={x + 20} y1={y} x2={176} y2={80} className={i === 1 ? "fig-line fig-hot fig-draw" : "fig-line fig-dash"} pathLength={i === 1 ? 1 : undefined} />
        <circle cx={x + 4 - i * 4} cy={y} r={2.5} className="fig-fill-hot" />
      </g>
    ))}
    <path
      d="M176 80 L214 36 L262 52 L286 98 L248 146 L196 130 Z M176 80 L228 88 L214 36 M228 88 L262 52 M228 88 L286 98 M228 88 L248 146 M228 88 L196 130"
      className="fig-line"
    />
    {([[214, 36], [262, 52], [286, 98], [248, 146], [196, 130], [228, 88]] as const).map(([x, y]) => (
      <circle key={`${x}`} cx={x} cy={y} r={3} className="fig-dot" />
    ))}
    <circle cx={176} cy={80} r={4.5} className="fig-fill-hot" />
    <Label x={44} y={160}>video frames</Label>
    <Label x={234} y={164}>mesh</Label>
  </>
);

export const figures: Record<string, ProjectFigure> = {
  guardian: {
    caption: "One stage fails its checks: its rows are quarantined, and the next stage reads through a fallback instead.",
    art: guardian,
  },
  miniagent: {
    caption: "The whole agent is this loop: memory, model, tools, and back, until the model answers.",
    art: miniagent,
  },
  "urban-flood-risk": { caption: "Terrain, a channel, and the points around it. Illustrative, not project data.", art: flood },
  "sec-litigation-scraper": {
    caption: "Every filing is checkpointed, so an interrupted run picks up at the next one instead of starting over.",
    art: secScraper,
  },
  "fp8-kvcache": { caption: "Halving the bits per cached value is what shrinks the KV-cache.", art: fp8 },
  "desktop-ai-agent": {
    caption: "Looking is allowed, clicks and typing wait for your yes, and anything blocked stops at the policy.",
    art: desktopAgent,
  },
  "agent-compare": { caption: "The same tasks go through both versions, so any difference comes from the framework.", art: agentCompare },
  synthsurvey: {
    caption: "Each made-up respondent answers the same form, and every row they produce carries a synthetic tag.",
    art: synthSurvey,
  },
  "can-i-go": {
    caption: "Work is planned to finish a day before it’s due. That spare day is what makes “can I go?” an easy yes.",
    art: canIGo,
  },
  "sprint-chat-tracker": {
    caption: "One chat message becomes four fields, and the dashboard adds them up.",
    art: sprintChat,
  },
  servicehub: {
    caption: "Two people ask for the same slot at the same moment. The database takes one and refuses the other.",
    art: serviceHub,
  },
  "healthcare-resource-optimization": {
    caption: "The forecast only ever sees the days before today, then carries the weekly pattern forward. Illustrative, not project data.",
    art: healthcare,
  },
  "judge-ai": { caption: "Several models each read the case; one more learns how to weigh their answers.", art: judge },
  "indiakanoon-scraper": {
    caption: "The outcome is masked while collecting, so it can’t leak into the data a model learns from.",
    art: kanoon,
  },
  "video-to-3d-mesh": { caption: "The same point found in several frames fixes its place in 3D.", art: mesh },
};
