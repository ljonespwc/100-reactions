import type { CrowdResult } from "@/lib/crowd";
import { IMPACT_TIERS, IMPACT_VERSION, scoreCrowd } from "@/lib/impact";

export default function CrowdImpact({ result, pending }: { result: CrowdResult; pending: boolean }) {
  const impact = scoreCrowd(result);
  return <section className="crowd-impact" aria-label="Crowd Impact">
    <div className="impact-overview">
      <div><p className="eyebrow">{pending ? "PREVIOUS CROWD IMPACT" : "CROWD IMPACT"}</p><p className="impact-caption">How strongly did this crowd react?</p></div>
      <div className="impact-number" aria-label={`${impact.score} out of 100`}><strong>{impact.score}</strong><span>/ 100</span></div>
    </div>
    <div className="impact-bar" aria-hidden="true"><span style={{ width: `${impact.score}%` }} /></div>
    <div className="impact-summary"><span><strong>{impact.strong}</strong> strong reactions <small>(3–4 points)</small></span><span><strong>{impact.quiet}</strong> quiet <small>(0 points)</small></span></div>
    <details className="impact-details">
      <summary>How is this scored?</summary>
      <p>Each reaction has a fixed intensity from 0 to 4, based on its written meaning. Joy and anger both count. Add all 100 values, divide by 4, and round to the nearest whole number.</p>
      <ol className="impact-tiers" start={0}>{IMPACT_TIERS.map((label, i) => <li key={label}><strong>{i} · {label}</strong><span>{impact.distribution[i]} people</span></li>)}</ol>
      <p>Quiet includes neutral, bored, disengaged, unsure, and withheld opinions. A zero means no clear emotional intensity is expressed—not that someone has no feelings.</p>
      <div className="impact-table-scroll"><table><caption>This crowd’s points: {impact.points} ÷ 4 = {impact.points / 4}{impact.points % 4 ? ` → ${impact.score} rounded` : ""}</caption><thead><tr><th scope="col">Reaction meaning</th><th scope="col">Intensity</th><th scope="col">People</th><th scope="col">Points</th></tr></thead><tbody>{impact.breakdown.map(r => <tr key={r.id}><th scope="row"><span aria-hidden="true">{r.emoji}</span> {r.meaning}</th><td>{r.intensity}</td><td>{r.count}</td><td>{r.points}</td></tr>)}</tbody></table></div>
      <p className="impact-footnote">Scoring {IMPACT_VERSION} · A game score for this fictional crowd. It measures intensity, not approval, agreement, or real-world importance. Saved crowds use the current scoring version; no new AI run is needed.</p>
    </details>
  </section>;
}
