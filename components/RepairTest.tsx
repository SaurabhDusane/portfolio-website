import type { RepairTest as Results } from "@/lib/bench";

/**
 * How often Guardian's AI agent repaired a broken stage, as a small table:
 * before the improvements and now.
 */
export default function RepairTest({ test }: { test: Results }) {
  const of = ([n, total]: [number, number]) => (
    <>
      {n} <span className="repairs-of">of {total}</span>
    </>
  );

  return (
    <>
      <p className="t-body">
        When a stage breaks, Guardian can ask an AI model for a fix. It tries the fix on a copy, and if any check fails, the model can try again:{" "}
        {test.tries} tries in all. This test used {test.model}, a small free model, without a graphics card. A fix counts only if the stage then
        gives exactly the right output.
      </p>

      <div className="repairs">
        <table>
          <thead className="t-small">
            <tr>
              <th scope="col">What went wrong</th>
              <th scope="col">Before</th>
              <th scope="col">Now</th>
            </tr>
          </thead>
          <tbody>
            {test.rows.map((r) => (
              <tr key={r.id}>
                <th scope="row">
                  <span className="t-h3">{r.label}</span>
                  <span className="t-small">{r.note}</span>
                </th>
                <td className="tabular-nums">{of(r.before)}</td>
                <td className="tabular-nums repairs-now">{of(r.now)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="t-body">
        I improved the agent on the first two groups, so those scores flatter it. The unseen cases are the fair test.
      </p>

      <p className="t-small">
        “Before” is the agent before I worked on that kind of fault. The test is small: every case is a made-up fault in made-up orders, and each
        ran once. {test.provenance}. Read from the repository at build time:{" "}
        <a href={test.sourceUrl} target="_blank" rel="noopener noreferrer" className="link">
          see every case
        </a>
        .
      </p>
    </>
  );
}
