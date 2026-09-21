import EnterLeaderboard from "./enter-leaderboard";
import ShareReaction from "./share-reaction";
import type { CrowdResult } from "@/lib/crowd";
import { IMPACT_TIERS, scoreCrowd } from "@/lib/impact";

export default function CrowdImpact({ result, pending, sharePath, canEnter = false, compact = false }: { compact?: boolean; canEnter?: boolean; result: CrowdResult; pending: boolean; sharePath?: string }) {
  const impact = scoreCrowd(result);
  const total = result.reactions.length;
  const divisor = total * 4 / 100;
  if (compact) return <section className="result-row" aria-label="Reaction result">
    <div className="result-row-event"><span>{pending ? "Previous scenario" : "What happened?"}</span><p>{result.event}</p></div>
    <div className="result-row-score"><h2>{pending ? "Previous reaction score" : "Reaction score"}</h2><span aria-label={`${impact.score} out of 100`}><strong>{impact.score}</strong>/100</span></div>
    <div className="result-row-actions"><ShareReaction result={result} pending={pending} sharePath={sharePath} />{canEnter && <EnterLeaderboard result={result} pending={pending} />}</div>
  </section>;
  return <section className="crowd-impact" aria-label="Reaction score">
    <div className="impact-overview">
      <div className="impact-heading-actions">
        <h2 className="impact-title">{pending ? "PREVIOUS REACTION SCORE" : "REACTION SCORE"}</h2>
        <div className="impact-share"><ShareReaction result={result} pending={pending} sharePath={sharePath} /></div>
        {canEnter && <EnterLeaderboard result={result} pending={pending} />}
      </div>
      <div className="impact-number" aria-label={`${impact.score} out of 100`}><strong>{impact.score}</strong><span>/ 100</span></div>
    </div>
    <div className="impact-bar" aria-hidden="true"><span style={{ width: `${impact.score}%` }} /></div>
    <div className="impact-footer">
    <details className="impact-details">
      <summary>How is this scored?</summary>
      <ol className="impact-tiers" start={0}>{IMPACT_TIERS.map((label, i) => <li key={label}><strong>{i} · {label}</strong><span>{impact.distribution[i]} people</span></li>)}</ol>
      <div className="impact-table-scroll"><table><caption>This crowd’s points: {impact.points} ÷ {divisor} = {Number((impact.points / divisor).toFixed(2))}</caption><thead><tr><th scope="col">Reaction meaning</th><th scope="col">Intensity</th><th scope="col">People</th><th scope="col">Points</th></tr></thead><tbody>{impact.breakdown.map(r => <tr key={r.id}><th scope="row"><span aria-hidden="true">{r.emoji}</span> {r.meaning}</th><td>{r.intensity}</td><td>{r.count}</td><td>{r.points}</td></tr>)}</tbody></table></div>
      <p className="impact-footnote">Each reaction scores 0–4 for intensity. Joy and anger both count. {total === 100 ? "Add the 100 scores, divide by 4, and round for a score out of 100." : `Add the ${total} scores, divide by ${total * 4}, and multiply by 100 for a score out of 100 (rounded).`}</p>
    </details>
    </div>
  </section>;
}
