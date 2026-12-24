import type { FailureTest as Results } from "@/lib/bench";

/**
 * Guardian's failure test as three bars, one per setup. Every figure is printed
 * next to its bar, so the colours only help the eye: wrong numbers are the one
 * thing in the accent, the rest is neutral.
 */

const PARTS = [
  { key: "today", legend: "Today’s numbers, correct or marked incomplete", short: "today’s" },
  { key: "yesterday", legend: "Yesterday’s numbers, with a warning", short: "yesterday’s" },
  { key: "wrong", legend: "Wrong numbers", short: "wrong" },
] as const;

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export default function FailureTest({ test }: { test: Results }) {
  const share = (n: number) => `${Math.round((100 * n) / test.total)}%`;
  const guardian = test.setups.find((s) => s.id === "guardian");
  const warned = guardian ? guardian.wrong - guardian.unnoticed : 0;

  return (
    <>
      <p className="t-body">
        Each of the pipeline’s {test.stages} stages was broken in up to {test.kinds} ways, on {test.days} different days: {test.total}{" "}
        failures in all. After each one, the reports at the end of the pipeline were compared with the right answer, for Guardian and for
        two simpler setups.
      </p>

      <figure className="failures">
        <ul className="failures-legend t-small" aria-label="Legend">
          {PARTS.map((p) => (
            <li key={p.key}>
              <span className="failures-swatch" data-part={p.key} aria-hidden="true" />
              {p.legend}
            </li>
          ))}
        </ul>
        <dl className="failures-rows">
          {test.setups.map((s) => (
            <div key={s.id}>
              <dt className="t-h3">{s.name}</dt>
              <dd>
                <div className="failures-bar" aria-hidden="true">
                  {PARTS.map((p) =>
                    s[p.key] ? (
                      <span key={p.key} data-part={p.key} style={{ flexGrow: s[p.key] }} title={`${p.legend}: ${s[p.key]} of ${test.total}`} />
                    ) : null
                  )}
                </div>
                <p className="t-small tabular-nums">
                  {PARTS.map((p, i) => (
                    <span key={p.key} className={p.key === "wrong" ? "failures-wrong" : undefined}>
                      {i > 0 && " · "}
                      {share(s[p.key])} {p.short}
                    </span>
                  ))}
                </p>
              </dd>
            </div>
          ))}
        </dl>
      </figure>

      <ul className="bullets t-body">
        {guardian && guardian.wrong > 0 && (
          <li>
            {warned > 0 && (
              <>
                Guardian gave a warning for {warned} of its {guardian.wrong} wrong results, so wrong numbers went unnoticed{" "}
                {share(guardian.unnoticed)} of the time.{" "}
              </>
            )}
            {test.missed.length === 1 && <>All of them came from one kind of error it can’t reliably catch: {lowerFirst(test.missed[0])}.</>}
          </li>
        )}
        <li>
          {test.rowsLost === 0 ? "No rows were lost" : `${test.rowsLost.toLocaleString("en-US")} rows were lost`}, and running the day again
          after the fix gave fully correct reports {test.correctAfterFix === test.total ? "every time" : `${test.correctAfterFix} times`}.
        </li>
        <li>
          On {test.ordinaryDays} ordinary days with nothing broken, it raised {test.falseAlarms || "no"} false alarm
          {test.falseAlarms === 1 ? "" : "s"}. The data is made up and every ordinary day follows the same pattern, so real weekends, holidays
          and growth are untested.
        </li>
      </ul>

      <p className="t-small">
        {test.provenance}. Read from the repository at build time:{" "}
        <a href={test.sourceUrl} target="_blank" rel="noopener noreferrer" className="link">
          see every case
        </a>
        .
      </p>
    </>
  );
}
