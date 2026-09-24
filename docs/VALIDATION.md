# Milestone 1 validation — September 18, 2026

## September 20 — V5 canonical adoption

Lance approved V5 across all crowds and deferred the separate 25-occupation/illustrated Everyday people integration and testing. Confirmed the existing `buildJevRequest` supplies V5 to every `evaluateCrowd` batch; there is no crowd-specific older-prompt path. Runtime source remains byte-identical to the tested V5 snapshot. Updated SPEC section 10 and README to make V5 authoritative, replacing the obsolete prompt/template sketch. Roster, images, saved results and palette meanings are untouched. Existing V5 validation remains applicable; all 23 focused Jev/Famous people tests and diff checks also pass (`work/v5-canonical-tests.log`). No new paid calls, commit, push or deployment in this adoption pass.


## September 20 — V5 explicit relevant questions, 25 tests (local only)

Lance authorized returning to the V3 prompt with one narrower thinking paragraph, then repeating the same 25 scenarios. The frozen V5 source differs from V3 only in that paragraph. It requires an explicitly unresolved question/puzzle/observation relevant to the person and forbids inventing one for a clear event. Accepted facts, identities, model, choice meanings and weights remain unchanged. V5's plan is byte-identical to V4's; the original 20 scenario objects also match V1. All 25 local requests completed with HTTP 200 and 425 valid reactions, with no selective reruns or additional paid calls.

Comparable original 20: V3/V4/V5 target matches 28/29, 24/29, 27/29; thinking 0, 79, 0; neutral 207, 164, 224; skeptical 3, 6, 2. Both V5 pebble controls are 17/17 neutral. Most V3 direct-stakes emotions survive, including Mars celebration, research funding and sporting rewards. Sam changes delighted to shocked on the verified AI breakthrough; Dario remains shocked, making two target misses. Stunned can be plausible, but the original positive bands remain unchanged.

The five added probes match 9/9 targeted bands. Thinking is confined to the explicit puzzles: physics 14/17 (V4 17), AI evaluations 8/17 (V4 13), sports 12/17 (V4 16). Relevant targets think, including the athletes, but Dracula/Pennywise think in all three: personal relevance remains imperfect. Across all 25: 34 thinking, 273 neutral, 36/38 targeted matches. These totals must not be compared directly with earlier 20-run batches.

Elmer is angry in original scenario 4, neutral without the vampire-hunter clause, and neutral when rabbit hunting is explicitly unaffected; Dracula is delighted in all three. This supports a possible loose hunter association, without establishing causality or repeatability from one sample per case. V5 is a promising review candidate compared with V4, not a universal improvement over V3.

Evidence: `work/famous-smoke-25-explicit-question/` includes the complete report, 425-row five-version CSV, computed metrics, frozen plan, payloads, source snapshot/hashes, attempt ledger and 25 responses. Lint/types, 77 unit/integration tests, 22 relevant mocked desktop/mobile cases and production build pass (`work/explicit-question-smoke-{check,e2e,build}.log`). Source hashes verified after testing. Earlier batches preserved. No production quota, publication, commit/push/deploy; the 25-run authorization is fully used.


## September 20 — V4 relevant curiosity, 25 tests (local only)

Lance authorized 25 live local tests with the shorter first-reaction/curiosity prompt and removal of the scientist/analytical-person restriction. The original 20 scenarios and expectation bands remain unchanged; five additional scenarios and nine subjective checks were frozen before running: physics discrepancy, conflicting AI evaluations, sports trajectories, castle protection without hunter wording, and castle protection explicitly excluding rabbit hunting. Identity, roster, palette, scoring and model remain unchanged. All 25 requests completed with HTTP 200 and 425 valid character reactions; no selective reruns or extra paid calls.

On the comparable 20, V3 → V4: targeted matches 28/29 → 24/29; thinking 0 → 79; neutral 207 → 164; skeptical 3 → 6; mean score 25.85 → 24.60. Einstein thinks about both irrelevant-pebble controls again (the broad 14-quiet threshold still passes). Medical-breakthrough, Mars-success and peaceful-research emotions regress to thinking; Serena's fair-sporting-rewards skepticism returns. V4 is not an improvement over V3 on this set.

New probes match 9/9 targeted bands, but physics produces 17/17 thinking, AI methods 13/17, and sports trajectories 16/17: target-only pass counts conceal poor differentiation. Elmer is neutral in the original V4 hunter case and both new variants; the original and explicit-rabbit-scope cases have identical 17 reactions, so the new cases do not isolate the cause of his earlier anger. One response per case cannot establish repeatability or internal reasoning. Across all 25 there are 128 thinking and 195 neutral reactions; compare only the shared 20 against earlier totals.

Evidence and exact source/payload snapshots: `work/famous-smoke-25-curiosity/`. Original result folders preserved. Lint/types, 77 unit/integration tests, 22 relevant mocked browser cases and build pass (`work/curiosity-smoke-{check,e2e,build}.log`). No production quota, publication, commit/push/deploy. The 25-run authorization is exhausted. V4 remains the local tested candidate pending the user's next decision; V3 is the stronger observed baseline.

## September 20 — V3 immediate-emotion wording (local only)

Exactly 20 additional authorized local live API calls completed successfully, producing 340 validated reactions using the unchanged scenarios, identities, roster, palette, model and scoring. The new instruction selects immediate emotion rather than analysis, limits thinking to genuine contemplation, and keeps neutrality and no-forced-intensity/variety clauses. All earlier result artifacts remain unchanged. Manifest hashes and a prompt source snapshot preserve the tested V3 candidate.

Original targeted matches: V1 27/29, V2 26/29, V3 28/29. V2 → V3: thinking 30 → 0; neutral 203 → 207; skeptical 7 → 3; expression types 15 → 16; mean score 22.75 → 25.85. Both pebble controls remain 17/17 neutral. Sam becomes delighted by the medical breakthrough; Serena happy at fair sporting rewards; Sam/Dario/Einstein impressed by Mars; Sam/Dario/Elon happy about peaceful research funding. Dario shocked at the verified breakthrough remains the sole targeted miss. Elmer's unsupported anger about vampire hunters returns; thinking disappearing entirely needs caution rather than an automatic success claim. One sample per scenario does not establish repeatability, and the expectation bands are subjective.

Evidence: `work/famous-smoke-20-emotions/` contains report, all three versions' 340-row comparison CSV, computed metrics, original frozen scenario plan, generated request payloads, source hashes, attempt ledger and 20 response files. Lint/types, 77 unit/integration tests, 22 mocked desktop/mobile cases and build passed (`work/emotion-smoke-{check,e2e,build}.log`). No production quota, publication, commit/push or deployment; the newly authorized 20-run budget is fully used.

## September 20 — Accepted facts and factual identities (local only)

Lance authorized exactly 20 additional live smoke tests against the original frozen scenarios, with stated facts accepted as the permanent prompt foundation and concise factual identities replacing named characters' personality adjectives. All 20 local API calls succeeded and produced 340 validated reactions. No selective reruns, publication or production quota use. Generation identities are separate from archived roster JSON, preserving share/history fingerprints; Everyday people retain their profiles. No palette or scoring changes.

The comparison is mixed: 26/29 original subjective targeted checks matched (baseline 27/29); both quiet controls passed, now 17/17 neutral rather than 16/17. Skeptical reactions fell 23 → 7, neutral reactions rose 134 → 203, and distinct expression types fell 18 → 15. Dario's thinking fell 14 → 7 while Sam's rose 3 → 8. Both still think about the verified AI breakthrough; Serena's skepticism at fair sporting rewards is a new miss. Dracula afraid, Pennywise embarrassed and Einstein furious at a scientific ban are stronger qualitative fits. 145/340 choices changed. Mean score fell 34.25 → 22.75, which does not by itself measure quality.

The original used neither change and the new batch uses both, so this is not an isolated adjective-effect experiment. One sample per scenario cannot establish repeatability; original expectation bands were retained unchanged even though written for the previous profiles. Full before/after matrix, preserved scenario plan, source hashes, generated payloads, response files and computed statistics: `work/famous-smoke-20-identities/`. Original evidence remains in `work/famous-smoke-20/`. 77 unit/integration tests, 22 mocked desktop/mobile cases and production build pass (`work/identity-smoke-{check,e2e,build}.log`). No commit/push/deploy requested for this pass.

## September 20 — Front-row reveal and history visibility

Pinned emoji and illustrated cards animate from their previous reaction using the existing 800ms reveal, staggered by 90ms per pin. An independent visibility observer lets the front row reveal while the main grid stays paused below the fold. Grouping settles both views; history selections can replay. Reduced motion shows the final face immediately without a previous portrait overlay. Your history uses the existing green button and hover styles; leaderboard entry remains outlined.

Evidence: `work/front-row-reveal-{check,e2e,build}.log`. Lint, types, 77 unit/integration tests, 50 mocked desktop/mobile cases and production build passed. Cases cover both crowds, independent visibility, reduced motion, grouping, exact history replay and purchase-flow regressions. The actual local homepage was inspected with five pinned portraits and green history aligned beside the toggle. No paid generation calls.

## September 20 — Scenario/result separation and stable header (local only)

The yellow homepage result panel shows the full saved scenario above its score/actions. History replay clears the composer and disables submission until new text is entered. Successful generation clears the submitted draft; a different draft typed during the request survives, and failures retain editable text. The displayed scenario remains tied to the completed result through edits, pending requests and failures. Other result pages already display scenarios separately from input. The shared header now explicitly uses Inter on all routes with a font preload and stable scrollbar gutter; its previous route-dependent Inter/Arial inheritance changed both typography and geometry.

Lint/types, 64 unit tests, all 128 desktop/mobile browser cases and production build pass (`work/composer-header-{check,e2e,build}.log`). Header tests compare exact logo/tagline/link font styles and rectangles across Play, Gallery, Leaderboard and About on both viewports. Actual in-app history replay confirms the empty placeholder, disabled submit and full scenario in the yellow panel; actual Play/Gallery logo and nav rectangles were identical. Existing draft preservation, account history, paid flows, sharing and leaderboard tests pass. No new generation/provider calls or production changes.

## September 20 — Confetti burst and complete leaderboard browsing (local only)

Supersedes the CSS confetti below: canvas-confetti loads only after successful submission, waits for the modal exit, then launches 170 multicolour pieces over roughly four seconds. The canvas ignores pointer input and is removed after completion or component cleanup. Reduced-motion users retain the confirmation without a burst. Screenshots show the burst on desktop/mobile; automated canvas checks verify more than three rendered colours. Both View leaderboard links target the submitted run in score order.

The leaderboard now browses all eligible submissions in bounded 20-entry batches. Server ranks use the same metric/time/ID tie ordering; each batch includes an absolute offset and adjacent entry IDs. Browser tests cover a submitted run opening at #25, both sides of a batch boundary, Back/reload, #105 and the last-entry boundary, missing entries, both rankings, and stable in-batch order. Rank badges expand for longer numbers while keeping two-digit circles and 48px arrow targets. The actual local leaderboard was inspected in the in-app browser. SQL checks cover 45 submissions, score ties, applause ordering, removed/disabled entries, existing retry/ownership protections and denial of browser-role RPC access. Both new migrations remain unapplied to hosted Supabase. No production writes or paid generation calls.

Evidence: `work/leaderboard-burst-{check,e2e,db,build}.log` — lint/types, 64 unit tests, 48 relevant desktop/mobile cases, isolated PostgreSQL checks and production build passed. A final focused check also covers returning with Browser Back after a failed batch load (`work/leaderboard-burst-recovery.log`).

## September 20 — Leaderboard invitation polish (local only)

Expanded the curated picker to 48 choices, initially 12 with the selected extra emoji retained after collapse. Successful posting closes the modal with native focus restoration; 24 CSS confetti pieces animate for 1.8 seconds after a 200ms exit delay, then are removed. Confirmation/View leaderboard persists. Reduced-motion users get the same confirmation without particles. Failed/moderated submissions remain editable and never celebrate. Lint/types, 62 unit tests, 16 desktop/mobile browser cases, SQL migration/constraint checks and production build passed (`work/leaderboard-polish-{check,e2e,db,build}.log`). Actual local modal and expanded picker inspected. No production writes or paid generation calls.

## September 20 — Release checkpoint

All native app dialogs now share the approved 180ms fade, 10px upward entrance and backdrop fade through one CSS rule; reduced-motion presentation stays immediate. Full 124-case desktop/mobile suite passed after the history helper was updated to wait for the new sharing-dialog exit transition. Lint/types, all 62 unit tests, isolated PostgreSQL RLS/leaderboard checks and production build passed. Logs: `work/release-{check,build,db,e2e-final}.log`. Supabase migration `202609200001_leaderboard` applied before the authorized main-branch push.

September 20 modal-motion trial: only the leaderboard-entry dialog uses a 180ms fade and 10px upward entrance, reversed on close, with a fading backdrop. CSS discrete display/overlay transitions retain native dialog behavior; reduced-motion users receive the existing immediate presentation. Twelve desktop/mobile entry cases passed, including Escape, focus return, reopening, close button and reduced-motion checks (`work/leaderboard-motion-e2e.log`). Local only; other modals unchanged.

September 20 controls follow-up: CSS-only separation restores a standalone result bar and unboxed view/history controls, with tighter spacing toward the grid. No result means no card. Four desktop/mobile score-flow cases passed (`work/separate-controls-e2e.log`); screenshots reviewed and diff whitespace check passed. Lower panel unchanged; local only.

## September 20 — Integrated homepage controls (local only)

Combined the compact result and view/history controls within one white bordered panel. Initial state omits the result row entirely; loaded state adds it above the controls. History uses an outline while Share retains green emphasis. Actual in-app first-visit and saved-result states reviewed, plus desktop/mobile screenshots. Lint/types, 62 unit tests, 22 desktop/mobile score/history/leaderboard cases, four final screenshot cases and production build passed. Logs: `work/integrated-controls-{check,e2e,visual,build}.log`. No lower score panel or collection-page styling changes.

## September 20 — Compact homepage result row (local only)

Reused the existing score, sharing and entry components above the grid controls, shown only for a loaded Play result. No sticky positioning, progress bar or expanding explanation in the upper row; lower panel unchanged. Lint/types, 62 unit tests, 46 relevant desktop/mobile browser cases and production build passed. Browser assertions cover the initially absent row, saved-result score, actions, static positioning and mobile overflow; existing generation, sharing and opt-in flows passed. Actual in-app desktop preview and mobile screenshot reviewed. Evidence: `work/compact-result-{check,e2e,build}.log` and `work/compact-result-{desktop,mobile}.png`.

## September 20 — Opt-in player leaderboard (local only)

- Lint/types and all 62 unit tests passed. Five new tests cover name/avatar validation, original-run eligibility and owner isolation, concurrent/idempotent local entry, clap limits/removal, API tamper/origin/owner/moderation rejection, and ranking ties/limits.
- Full 122-case desktop/mobile browser suite passed; the final 14-case entry/report suite passed after confirmation-copy and report changes. Covers guest opt-in with exhausted credits, account preferences, moderation retry, unverified/removed results, player attribution, reporting and owner removal; existing payment/history/sharing tests remain green.
- Production build passed with the new API route and traced social-image assets. Final centered player-byline layout passed four additional desktop/mobile entry/removal checks and another build. No paid Jev, Stripe or email calls; no hosted writes or deployments.
- `npx tsx scripts/check-leaderboard-db.ts` ran all migrations in an isolated local PostgreSQL database and passed SQL assertions for RLS/grants (including actual role execution), guest/account ownership, failed-run rejection, share/result matching, duplicate entry, profiles, legacy crowd defaults, ranking/claps and abuse takedowns. The temporary database was removed afterward. This is not hosted Supabase acceptance.
- Live in-app browser: opened an existing local history result and confirmed eligibility and the actual entry modal. Did not publish that private result. Desktop/mobile screenshots under ignored `work/leaderboard-{entry,player,remove}-*.png`; logs: `work/leaderboard-{check,sql,full-e2e,final-e2e,build}.log`.
- Before release: apply migration `202609200001_leaderboard.sql`, deploy, and verify hosted guest/account entry plus owner/report removal. Existing curated entries/private history are not automatically entered; the new board starts empty until opt-in.

## September 19 — Focused code-quality maintenance (local)

- Lint, TypeScript and 56 unit/integration tests passed. New coverage checks non-settling body cancellation, byte preservation, malformed/empty/network/timeout responses without automatic retries, and 105 history records sharing a microsecond timestamp across three pages without gaps or duplicates.
- All 82 desktop/mobile browser checks passed. Eight new checks cover startup recovery, stale allowance replies, purchase refresh, deferred Play work, draft continuity, and history pagination/retry/restoration. External actions were mocked.
- Production build passed. No database migration or provider configuration change is required.
- Live Supabase accepted first-page and cursor queries in a read-only check using a randomly generated nonexistent account ID. Zero records were returned; no private history was accessed or changed.
- Account history retains version-1 entries and adds nextCursor. Browser-local history and Desktop backups retain their formats. Older records are not deleted; no automatic import was added.
- Client requests retain caller-owned request IDs and never automatically retry paid actions or votes. Generation keeps its explicit uncertain-result recovery path.
- No paid Jev calls, real payments, emails, production writes or deployments were performed. These checks establish local implementation acceptance only.

## September 19 — Local Stripe sandbox checkout

- Production build passed. With the sandbox key present, the production runtime still returned 404 from the local checkout endpoint and advertised `localCheckout:false`.
- Connected the existing LanceJones sandbox restricted key to ignored local configuration only. No new keys, provider permissions, webhook, production settings or Supabase data changed.
- `npm run check`: lint, types and 53 tests passed. New tests reject production/Vercel/Supabase, missing/live keys, foreign hosts/origins and malformed payloads before Stripe; confirm fixed USD 10 pricing, idempotency and Stripe-verified completion.
- Twenty desktop/mobile account, payment and run-limit browser checks passed. Local checkout navigation, return, cancellation and ignoring test parameters in hosted mode are covered with mocked external requests.
- Real sandbox browser acceptance passed: local preview → Stripe Sandbox USD 10 Checkout → published 4242 test card → localhost verified test-complete message. Stripe reported `livemode:false`; no real payment or production credits. Unlimited local allowance remained active.

## September 19 — Unlimited local testing

- Opt-in `LOCAL_UNLIMITED_RUNS=true` is active in the ignored `.env.local`; tracked example defaults to false. Server requires development, loopback and local file mode; Vercel/Supabase ignore it.
- `npm run check`: lint, types and 51 unit/integration tests passed. Mocked generation completed five unlimited runs after three normal runs were exhausted and with the daily cap set to one. Normal allowance remained exhausted when switched back; unmetered runs did not consume daily quota. Replay, pause, input/origin checks and single-flight enforcement passed.
- Six desktop/mobile browser checks passed: ordinary third-run offer, same-request retry, unlimited generation and explicit payment-modal preview without a generation. Actual local page also showed the unlimited label and opened the modal; visually inspected.
- `npm run build` passed. Started that production build with the bypass flag deliberately true: the local API still returned 503 without unlimited allowance. No production settings changed. No real Jev calls, payments or emails used for this task.

## Local environment

- Next.js 16.3.5, React 19.2.8, TypeScript; Node 22.16.0 for checks and runtime.
- Project: `/Users/lancejones/projects/100-reactions`.
- Server: `http://127.0.0.1:3100`, bound to loopback.
- Authenticated `GET https://api.typesafe.ai/v1/models` returned HTTP 200 with the stored Jev credential.
- No Vercel deployment or Supabase resource was created.

## Automated checks

- ESLint: passed.
- Type generation and TypeScript: passed.
- Unit/integration tests: 11 passed.
- Playwright: 6 passed, covering three scenarios at desktop and mobile sizes.
- Production build: passed; static home page and dynamic `/api/react` route.

The tests verify the 100-entry datasets against the canonical spec, full per-person prompts, Unicode input limits, bounded batch concurrency, complete result validation, retry/deadline behaviour, rejected invalid input, and the real route's local-origin handling. Browser tests cover initial state, explicit submission, complete reveal, failed-event retry with an edited draft, rejected partial results, and no horizontal overflow. All automated provider/browser requests are mocked.

## Observed live provider run

Event: “Starting tomorrow, everyone gets a three-day weekend.”

- Recorded at 2026-09-18T22:46:14Z.
- Model returned: `jev-1.13.0`.
- Five batches of 20 characters; maximum three in flight.
- 100 valid reactions; 17 distinct selected reaction IDs.
- Aggregate provider-call elapsed time: **1,325 ms**.
- Provider-reported total input usage: **204,747 tokens**.
- Estimated input cost at $0.042/million: **$0.008599374**, approximately **0.86 US cents**.

Selected examples: Mom 😃, single parent ⚖️, grandparent 😋, college student 😰, elementary school teacher 😃. The most frequent selection was “Wants to examine the details” (26 people). This is interesting initial variation, but broader prompt-quality evaluation is still needed; this is not evidence of realistic population modelling.

The larger token usage confirms that one 100-question request would not fit the documented 64k total request context with this repeated palette. Batching is necessary with the current request representation. The five-batch format was accepted in this observed test.

## Real browser path

The first real browser submission exposed a difference between Next's internal `localhost` URL and the browser's `127.0.0.1` Host. The same-origin check was corrected to use the incoming Host, and a route-level regression test was added.

After the fix, a second real full-crowd evaluation through the page succeeded:

- 100 people rendered, all 100 received evaluated reactions.
- Browser resource timing for `/api/react`: **1,018 ms** (request/response timing, not a separately measured paint time).
- Completion status and submitted event matched the displayed results.
- No JavaScript page error or Next error overlay observed on the successful path.
- Desktop 1440×1000 and mobile 390×844 were visually inspected; mobile uses three columns.

Screenshots and the detailed first live result are in ignored `work/` on the original machine, not committed fixtures. The browser live response was a separate real model call; some reactions differed from the first run, so exact determinism is not claimed.

## Limits and remaining work

These are two successful full-crowd calls, not a latency benchmark, median, or p95. Only the first run collected cost data. No numeric latency promise is made.

Lance's hands-on review remains outstanding. Individual browsing, grouped reactions, and Spotlight have not been implemented. Public deployment still needs hosting configuration and request/spend controls. The current server is intended for local use.

## Shared-glossary local trial — September 18, 2026

The same three-day-weekend event was evaluated twice with repeated per-question definitions and once with definitions in shared state. Each run returned 100 valid reactions using five batches. Baseline runs reported 204,747 input tokens in 1,108 ms and 735 ms; the shared-glossary run reported 108,027 tokens in 468 ms, a 47.24% token reduction. These sequential runs are not a latency benchmark or billing verification.

Baseline repeats agreed on 92 of 100 choices. The glossary result agreed with the baselines on 58 and 59 choices respectively. This changes interpretation as well as token use; subjective quality remains for hands-on review. Raw evidence is in ignored `work/shared-glossary-experiment.json`.

At Lance's request to try it on the page, the local app was switched to the tested shared glossary, retaining all profiles, exact meanings, option IDs, and batching. The existing payload test checks the shared definitions and each question's full option set. After this change, `npm run check` (11 tests), mocked desktop/mobile Playwright (6 tests), and `npm run build` passed. No additional paid calls were made for this integration check. The trial is local and has not been committed or pushed.

### Original format restored after review

Lance found some changed reactions less appealing and requested the original format again, with the experiment preserved for future comparisons. The original repeated definitions are now the default. Setting `JEV_SHARED_GLOSSARY=true` enables the preserved glossary variant; the local environment was checked to select the original format. Both payload variants are covered by tests. Checks passed: lint, types, 12 unit/integration tests, 6 mocked browser tests, and production build. No additional paid evaluations were made. Changes remain local, uncommitted and unpushed.

### Ripple reveal — September 18, 2026

The original-format/default and optional glossary work above was subsequently committed and pushed as `141ec2b`. Lance confirmed the restored reactions and requested a visual ripple before the next feature.

The reveal now uses a responsive diagonal delay of up to 220 ms and a 280 ms shrink/switch/bounce animation. It starts only after a complete validated result. The previous faces remain visible until their turn in the wave; labels and tiles do not animate. Reduced motion hides the previous faces and shows the new result immediately. Failed requests do not initiate a reveal, and unchanged reactions still participate on a successful new submission.

Validation: lint, types, 12 unit/integration tests, 10 mocked desktop/mobile browser tests, and production build passed. Browser checks cover repeated submissions, previous faces while waiting, directional delay, the 500 ms limit, final scale, and reduced motion. Desktop and mobile screenshots at 150 ms were inspected to confirm the wave and stable tile layout. No paid API calls or public deployment were made for this change.

### Slower ripple after hands-on review

At Lance's request, both the stagger and each face's animation were doubled: up to 440 ms delay plus 560 ms motion, for a one-second reveal. Reduced-motion behaviour stays immediate. The existing browser checks now sample at 300 ms and enforce the one-second limit. Lint, types, 12 unit/integration tests, 10 mocked browser tests, and production build passed. No paid API calls were needed.

## Browser history — September 18, 2026

Added at Lance's request before the remaining product views. A header History button opens a native modal dialog with saved event text, timestamp, and six-emoji preview. Successful runs save the complete 100-person result in versioned browser local storage. Repeated events stay separate. Restoring a run updates the event and exact crowd immediately without an API call or duplicate save. Failed/incomplete runs are not saved. No accounts, payments, database, or hosted history were added.

Validation passed: lint, types, 15 unit/integration tests, 16 mocked desktop/mobile browser tests, and production build. Tests exercise persistence across refresh, two distinct runs of the same event, exact person/reaction restoration, zero additional API calls on reopening, failed-run exclusion, empty history, Escape/focus return, and blocked or corrupt storage. Saving merges existing browser entries; unreadable data and quota failures preserve existing stored bytes and leave the current result available for the visit with a visible notice. Desktop and mobile history screenshots were visually inspected with no horizontal overflow.

History starts with runs completed after this feature is installed. Earlier results were not persisted and cannot be recovered by this feature. Data remains specific to the browser profile and origin; it is not synchronized or backed up to GitHub. No paid evaluations were needed for these checks. Hands-on user acceptance remains pending.

## Desktop history backup — September 18, 2026

At Lance's request, the local development app now copies browser history on load and after each completed run to `~/Desktop/100-reactions-history.json`. It includes all saved crowd entries, timestamps, roster, and palette. Updates merge by run ID, serialize in-process writes, and atomically replace the file. Existing file entries survive empty or smaller browser histories; an unreadable existing file is not overwritten. Production disables the endpoint; local writes require a matching loopback origin. The UI shows backup confirmation or failure separately from browser-storage status.

The real Codex in-app browser showed four saved crowds and a successful Desktop backup confirmation. The resulting 68,745-byte JSON validated as four complete crowds (400 reactions). A separate isolated browser loaded that actual file as history and reopened each crowd; every person/reaction label matched the saved record, with zero Jev calls. The real browser's local storage was not changed by the recovery rehearsal. The backup remains outside Git and is not included in commits.

Checks passed: lint, types, 17 unit/integration tests, 20 mocked desktop/mobile browser tests, and production build. New checks cover concurrent/empty/duplicate updates, corrupt-file preservation, endpoint restrictions, initial history backup, new-run backup, and backup failure without losing the crowd or browser save. Automated file tests use temporary directories, and automated UI tests intercept backup calls so fixtures never enter the user's Desktop file.

### History placement and labels

At Lance's request, History moved from the masthead to the right of the crowd heading, replacing the dot and perspective count. It has a stronger green treatment and no arrow. Saved entries now say “See It,” also without an arrow. The real local browser was visually inspected and all four saved entries showed the new label; opening and closing the modal worked. Lint, types, 17 unit/integration tests, 20 mocked browser tests, and production build passed.

## Remaining views and image sharing — September 18, 2026

At Lance's request, implemented M2–M5 locally: person cards with profile and exact reaction meaning, wraparound Previous/Next and arrow-key/swipe navigation; fixed reaction groups with counts and reduced-motion-aware movement; up to five browser-persisted Spotlight pins; and PNG preview/download plus native file sharing where supported. These features use the existing completed result and do not call Jev. The original prompt, ripple, history, and Desktop backup remain in place.

Checks passed: lint, types, 19 unit/integration tests, 30 mocked desktop/mobile browser tests, and production build. New tests cover non-first-person selection, navigation, return focus, pin limits and reload persistence, storage failure, grouped counts and order, reduced motion, full 1,000-character events, all 100 exported roles/reactions, unsent-draft exclusion, export retry, and simulated native-share cancellation. Browser fixtures continue to intercept the backup endpoint and never write test crowds into the Desktop backup. No paid API evaluations were needed.

Rendered desktop/mobile person cards and exported PNGs were visually inspected; the image text wrapping was corrected during that review. The real Codex in-app browser retained all four saved crowds. Reopening the saved park campaign, selecting Environmental activist, advancing to Farmer, grouping its 100 reactions, and preparing its full image preview worked. The browser was left on that saved crowd in people order. Actual operating-system share-sheet delivery was not exercised; its availability depends on browser/device support, and PNG download is the fallback.

The canonical spec and checklist now reflect the implemented scope. Lance's hands-on acceptance of these new features is still pending. No public deployment was made.

## Footer credits — September 18, 2026

Added the authorized linked badges, Inspired by Pieter Levels and Powered by Jev · TypeSafe, beside the existing footer copy. Links open their official sites in a separate tab, with explicit keyboard focus styling and 44px touch targets. Desktop rendering and keyboard focus were inspected in the local browser; at 390px width both links fit within the page without horizontal overflow. The temporary viewport override was reset. Existing saved crowd state remained intact.

Lint, types, 19 unit/integration tests, 10 existing desktop/mobile crowd browser checks, and production build passed. No paid calls or deployment. The spec also records the proposed Leaderboard name and rank-by-rank browsing flow; leaderboard implementation remains pending discussion.

## Gallery, Leaderboard, claps, and About — September 18, 2026

Implemented the authorized local collection: responsive Play/Gallery/Leaderboard/About navigation, curated emoji-preview cards, exact saved-crowd viewer with existing person cards/grouping/export, rank-by-rank top-20 browsing, stable ranking until refresh, and prominent animated applause beneath the grid. Play remains mounted across routes to preserve its draft and current crowd. About includes Lance's selected Trolley Game, AI study microsite, Mondo Clock, and The Abundance Trap; all four destinations returned HTTP 200.

Four actual saved crowds from the Desktop backup were added through the owner-only curator CLI. No scores were invented. The ignored local JSON store persists exact results, visibility/order, and claps across reloads and server restarts. A filesystem lock and atomic replacement serialize server/CLI writes. Retries reuse action IDs; rapid and concurrent writes stop at 50 per entry/identity. Hidden/re-added entries retain their counters. All local browsers use one loopback identity; the UI states that allowance clearly. Production disables the endpoint. Public trusted-IP/account enforcement, Supabase storage, and public request throttling remain unimplemented launch work.

Final checks passed: lint, types, 23 unit/integration tests, all 38 desktop/mobile browser tests, and production build. Checks cover saved reaction equality, preserved Play draft/results, browser Back, shared route allowance, rapid 55-click attempts, persisted 50-clap boundaries, independent entry allowances, concurrent final votes, unchanged rank during applause, explicit reranking, uncertain-delivery retry deduplication, load recovery, empty/missing crowds, curation/hiding, corruption preservation, and local endpoint restrictions. The initial load-failure browser fixture was corrected to survive React Strict Mode's aborted first fetch; the final complete suite passes.

Desktop/mobile Gallery, Leaderboard, clap controls, and About renders were visually inspected. The real Codex browser displayed the four saved crowds and opened the park crowd. A subsequent read of both the persisted store and real GET endpoint showed the park entry at 6 claps, with its full 100 reactions; the other three entries remained at zero. Tests used temporary stores and mocked gallery/generation/backup endpoints, leaving real saved history and votes intact. No paid Jev calls or public deployment occurred. Lance's final acceptance remains separate from these checks.

## Generation safeguards and paid placeholder — September 18, 2026

Implemented local 500-character events, an 8-KiB streaming body limit, strict input fields, durable three-run allowance, one active run per local connection, atomic 100-run UTC daily cap, pause control, and request-ID replay without new provider work. The ignored run journal uses owner-only atomic writes and a filesystem lock. Failure before provider startup releases a slot; once durably charged just before fetch, it remains used. A 60-second stale-run deadline preserves that distinction and never reruns an expired ID. Production refuses generation until Supabase/trusted-IP enforcement exists. All local browsers share one allowance, clearly labelled.

After the third successful crowd's ripple, a dismissible $10/100-full-crowd-run placeholder appears. It explicitly says checkout is unavailable. Closing it preserves draft/results. History and image sharing stay available after exhaustion and without an account. Existing 1,000-character saved events still reopen and export in full; the regression test now uses an actual legacy-format saved fixture rather than submitting an over-limit new event.

Final checks passed: lint, types, 31 unit/integration tests, all 42 desktop/mobile browser tests, and production build. Coverage includes Unicode boundaries, rejected extra fields, early cancellation of oversized streams, concurrent final lifetime/global slots, daily rollover, spoofed forwarded headers, persistence through fresh handler instances, before/after-provider failures, duplicate results and event conflicts, corruption preservation, production/pause refusal, legacy sharing, delayed modal, and same-ID retry after uncertain delivery. Unit files and mocked UI tests do not consume the owner's allowance or touch Desktop history. Desktop/mobile modal screenshots were reviewed and mobile spacing tightened.

Lance authorized up to ten paid evaluations. Used **three**, through the same generation handler and real Jev with an isolated temporary allowance journal. Each returned 100 valid reactions, in 994 ms, 898 ms, and 807 ms of provider evaluation. There were exactly 15 batch requests, no retries. The fourth request returned 429/free_limit; replaying the first returned identical reactions with zero additional provider requests. The test journal was removed afterward; ignored `work/live-safeguards.json` records sanitized measurements. At Lance's reported $0.02 per run this is approximately $0.06, not an independently verified invoice. The real in-app browser still showed **3 of 3 free runs left** and **0 / 500 characters** after testing.

Spec v2.1 records signed-in cross-browser history as an account benefit, sharing for everyone, the working $10/100-run offer, Supabase plus Resend and Stripe, and the acquired 100reactions.com domain. No accounts, provider provisioning, checkout, DNS changes, or deployment were performed.

## Crowd Impact v1 — September 18, 2026

Added separate, versioned 0–4 weights for all 100 canonical meanings. Completed crowds score as the rounded sum divided by four. Scores and selected-reaction contributions appear in the shared crowd viewer; History and Gallery show compact scores, person cards show intensity, and PNGs include score, strong/quiet counts, and scoring version. The palette, prompt, saved result schema, and Gallery fingerprint are unchanged. Old crowds are rescored from saved IDs without migration, writes, or Jev calls. The Leaderboard still ranks by claps.

Checks passed: lint, types, 34 unit/integration tests, the full then-current 44-test desktop/mobile suite, production build, and all four scoring browser cases after adding two further pending/failure checks (46 browser cases in total). Coverage includes complete weight mapping, neutral/extreme/mixed scores, rounding, count totals, order independence, rejected incomplete crowds, legacy data immutability, history/gallery/viewer/export agreement, no score before a completed result, unchanged score during draft edits/grouping, previous-score retention during pending/failed runs, and sharing with no remaining allowance. Browser tests mock generation and Desktop backup; no paid evaluations were needed.

Desktop/mobile score breakdowns and exported images were visually inspected. In the real in-app browser, History displayed all five prior crowds with scores 32, 35, 45, 36, and 32. Reopening the park campaign showed 35/100, 26 strong, 21 quiet, and the exact calculation 138 ÷ 4 = 34.5 rounded to 35. Its contribution table reconciled with all 100 saved reactions. The browser was left on that saved crowd with the breakdown open. Full weights and baseline comparisons are recorded in SCORING.md; user calibration remains pending. No account work or deployment was performed.

## Two Leaderboard rankings — September 18, 2026

Added Most applauded (default, total claps) and Biggest reactions (displayed Crowd Impact). Each ranks up to 20 curated Gallery entries with earlier-publication/entry-ID ties, keeping the two metrics independent. Switching views opens the new #1; Previous/Next, reload, browser Back, and explicit refresh preserve the chosen metric. Claps update totals without moving the current crowd, and all views share the same allowance. Gallery remains in editorial order. Both metrics appear on the saved event, with the active metric emphasized.

Passed lint, types, all 35 unit/integration tests, all 10 relevant desktop/mobile Gallery/Leaderboard browser tests, production build, and diff whitespace checks. Tests cover separate orderings, rounded-score ties, top-20 limits, original-result immutability, keyboard switching, URLs/Back/reload, explicit refresh, shared claps, empty/error states, and Play preservation. The first lint attempt overlapped Playwright's cleanup of test-results and encountered a disappearing-directory error; rerunning the complete check after browser tests passed. No application failure or code workaround was required.

Desktop and phone screenshots were visually inspected. After refreshing the existing in-app browser to load the new controls, the real default #1 was the park campaign (6 claps, impact 35); switching to Biggest reactions opened the community-centre crowd at #1 (0 claps, impact 45). The browser was left on that impact view. Tests used mocked provider/collection/backup endpoints or temporary stores; no paid Jev calls, real claps, publication changes, account work, or deployment were performed.
# Hosted rollout validation — September 18–19, 2026

- `npm run check`: lint and types clean; 39 unit/integration tests passed. Includes trusted IP/origin checks, bounded bodies, exact Stripe pack validation, forged signatures, and oversized webhooks.
- `npm run test:e2e`: 56 desktop/mobile cases passed after hosted account/payment UI changes. Includes six-digit code errors/success, explicit import, sign-out privacy, delayed identity resolution, purchase polling and cancellation, and dismissing pending polling. Jev intercepted throughout.
- `npm run build`: production build passed with 15 routes.
- `npm run check:hosted`: passed against real Supabase using independent temporary sessions; verifies private history, account isolation, local sign-out, concurrent reservations and exactly-once provider-start accounting. Temporary users/run fixtures removed.
- `supabase/tests/hosted.sql`: passed against linked Supabase within a rolled-back transaction. Includes quota/clap/auth ceilings, database privileges, duplicate purchases and monotonic refund revocation.
- Real Resend OTP delivered and verified in the local hosted app on port 3101. Protected Vercel Gallery rendered the four published crowds. These are narrower observations than full hosted purchase/generation acceptance.
- Live Stripe restricted key and USD 10.00 product/price created; public webhook configuration remains pending. Real test Checkout through the app verified an insufficient-funds decline (zero credits), successful payment (100 credits visible), signed CLI-forwarded webhook HTTP 200, duplicate deliveries (one grant), full test refund (revoked), and late success after refund (still revoked). `scripts/check-stripe-purchase.ts` passed. No real money moved. Zero Jev calls in hosted rollout so far.
- First protected CLI upload deleted after discovering local scratch files in its manifest. Explicit `.vercelignore` exclusions added; replacement upload manifest checked with zero excluded-file violations. No custom domain had been connected.

## Public-domain acceptance — September 18, 23:31–23:36 Pacific

- `100reactions.com` returns HTTPS 200; `www.100reactions.com` returns HTTPS 308 to the apex. Both passed certificate validation. Vercel reports correct DNS, with existing GoDaddy nameservers/other records preserved.
- Real Resend-delivered six-digit code signed the owner in on the public domain. Live restricted-key Checkout opened successfully; Stripe's order summary confirmed `livemode: true`, `currency: usd`, `totalAmount: 1000`, and the 100-run pack. Cancel returned to the app. No real-money purchase was made.
- Live webhook `we_1UHHi33RMDElG6PYF0PjA2GH` active with four events and signing secret in Production. Public unsigned requests return 400. Actual financial fulfillment remains proven in test mode, not with a real charge.
- Hosted integration script passed against Vercel, including private history across independent sessions, sign-out isolation, quota races and cleanup. Real spoofed-forwarding-header requests all shared one durable rate-limit identity. Paused generation returned 503 before Jev startup.
- Enabled Production generation while retaining Preview pause. One real full-crowd Jev evaluation succeeded: community-garden event, 100 reactions, impact 36. Database read-back found exactly one completed charged run and one byte-equivalent private history result. Refresh and History → See It restored 100 cards and kept two free runs remaining. This is the only Jev evaluation in the hosted rollout.
- Public desktop result and mobile account dialog were visually inspected. Final lint/types and 39 unit/integration tests passed; production build passed with 15 routes. The two additional desktop/mobile server-history-scope regression cases also passed after the earlier 56-case browser suite (58 distinct cases covered).

## Documentation reconciliation and 10,000-run cap — September 19, 2026

Lance selected 10,000 full-crowd runs per UTC day across the site, free and paid combined. Both backends now use the same configuration parser, defaulting to 10,000 and rejecting invalid/out-of-range settings before generation. The three lifetime free runs, paid pack size, pause switch, input bounds and other throttles are unchanged. Updated the Production/Preview configuration and existing local overrides; Preview remains paused.

Passed lint/types, all 41 unit/integration tests, production build, and all four relevant desktop/mobile run-limit browser tests. New coverage seeds 9,999 charged runs in a temporary local ledger, admits exactly one concurrent final reservation and blocks the next slot; malformed cap settings fail closed. Existing tests preserve the three-free-run and daily-rollover behavior. Browser tests mock Jev; no paid provider calls were used.

Reconciled README, specification, checklist, project instructions and rollout state against the shipped code, distinguishing hosted/local behavior and the existing account-history import from JSON-file recovery. Kept historical observations in this validation log rather than rewriting prior test results. Public submissions and personal share URLs remain deferred, with their meanings clarified in the spec.

## Personal share links and native-emoji preview — September 19, 2026

Replaced the full-crowd export with ten featured people in two rows of five, a 1200×630 preview, Copy link, native URL Share and Save preview image. Shared pages render the exact full crowd anonymously with person cards, grouping and score. Opening/downloading a preview does not publish. Publication stores only the selected validated snapshot and image; private history and Gallery eligibility are separate.

Lance rejected the initial flat Twemoji appearance during local review. Restored the homepage's native emoji stack and reduced the preview emoji size to 60px. The browser renders the preview; the server validates dimensions/format/size and re-encodes it, preserving pixels while stripping metadata. Shared image requests return that saved PNG, so Linux server fonts cannot substitute a different emoji design. Removed the replacement artwork assets and attribution code.

Passed lint/types, all 45 unit/integration tests, production build and all 62 desktop/mobile browser tests. Coverage includes old saved crowds, exact 100-person replay without generation, no publication on preview open, idempotent copy, malformed/origin/size rejection, PNG validation, anonymous crawler metadata and missing links. Early tests caught and fixed saved-history timestamp leakage into strict share validation and Next's internal localhost origin differing from the browser's 127.0.0.1 origin. Final tests also compare decoded pixels between the browser preview and public image. Actual exported PNGs and the real in-app browser preview were visually inspected. Jev was mocked; zero paid calls.

Applied migration 202609190003_shares after dry-run: immutable snapshots in app_shares, RLS and no direct anon/authenticated grants. Hosted deployment acceptance is recorded in HOSTED-ROLLOUT.md. Native share-sheet delivery and third-party social cropping/unfurls remain device/platform-dependent; no external social messages were sent.

## September 19 — Moderation and report/removal implementation

- OpenAI `omni-moderation-latest` authenticated using the existing Gavin Belson vault key; server-only settings saved locally and in Vercel Production/Preview/Development. One existing verified owner Auth UUID is allowlisted server-side.
- Policy smoke cases: ordinary library event, harmless swearing and a fictional non-graphic war event passed; a direct threat was blocked. These are examples, not a claim of perfect classification. No Jev calls.
- Applied migration `202609190004_moderation` to the linked project. Checked/rebuilt the single existing public hosted share and three local public snapshots; no private histories were scanned or published.
- `npm run check`: lint, TypeScript and 49 tests passed. Tests cover fail-closed provider errors/malformed replies, category policy, pre-charge rejection and allowance release, report validation/deduplication/removal, and server PNG rendering with escaped text.
- Desktop/mobile existing account and generation-limit flows passed (10 tests). Sharing/report-dialog suite passed (6 tests), including actual server publication, crawler metadata, 1200×630 images, rejected uploaded pixels, origin/body checks and keyboard close. Fixed an oversized-body cancellation issue exposed by sequential HTTP requests: reject an excessive declared length immediately and do not await stream cancellation.
- `scripts/check-moderation-hosted.ts`: real temporary Supabase sessions verified owner vs non-owner/anonymous access, report-table RLS, blocked generation before charging, report deduplication, no automatic removal, dismissal, page/image 404 after disabling, and rejected republication under a different account. No Jev key is present in that test server. Fixture users, reports/shares and run rows are cleaned up.
- Production build passed. Server preview visually inspected: original-style emoji art, ten readable role labels, escaped literal markup and intact dimensions. Local owner review page inspected in the in-app browser.
- Hosted deployment checks are recorded separately in HOSTED-ROLLOUT.md. Lance requested a separate security audit/code review after this feature set; it has not been represented as completed here.

- Additional desktop/mobile moderation and owner-review UI checks passed (4 tests). Paid-account fixture retained all 100 credits after rejection; remote cleanup read-back showed zero fixture shares, grants, users or pending reports. Total relevant browser checks: 20 passed.

- Production `d21f18e` acceptance passed: abusive share blocked (422), uploaded-image field rejected (400), approved public PNG generated on Vercel, report persisted, anonymous admin access denied (403), disabled share and image unavailable (404), and exact-event republication rejected (410). Temporary fixture cleaned up; no Jev/payment/email calls. Visual inspection then found missing text fonts on Vercel (emoji art was intact). Switched the public renderer to Next.js ImageResponse with its bundled text font; final hosted visual acceptance follows below.
- Final hosted image acceptance passed on `1b993bf` / `dpl_WfExo39Tv3MHB4AsARb1VKmdPQWj`: the bundled font rendered all preview text correctly alongside the original emoji assets. Repeated the production API flow successfully and cleaned up its fixture. The renderer change also passed all 49 unit/integration tests, six sharing browser checks and a fresh production build. The local report dialog was visually inspected in the in-app browser.

## September 19 — Local charcoal-tile styling trial

After rolling back the broader Nunito/Trolley branding experiment, changed only the
page paper to `#fafaf7` and the shared 100-person grid tiles to Trolley's `#14263b`,
with white labels and a lighter blue hover/focus state. Fonts, layout and other
panels retain the existing styling. Visually checked all 100 tiles and computed
colors locally; the existing person-card/navigation/Spotlight test passed on both
desktop and mobile (2 tests, mocked generation). `git diff --check` passed.
This is a local visual trial, not a deployment or owner acceptance.

### Follow-up — white cards on soft gray

Replaced the charcoal trial at Lance's request: page `#f5f6f7`, white grid tiles,
charcoal `#252923` labels, faint gray borders and stronger hover/focus borders.
Fonts, grid layout and avocado controls remain unchanged. Verified the rendered
100-tile grid and computed colors; desktop/mobile person-card, navigation and
Spotlight checks passed again (2 tests, mocked generation). Local only.

### Follow-up — pale-blue mesh page background

At Lance's request, replaced the flat page background with two subtle pale-blue
radial gradients fading into white at the upper right. Static CSS only; white
tiles, typography, controls and layout are unchanged. Visually inspected the
local homepage intro and scrolled crowd grid; `git diff --check` passed. No model
calls, new dependencies, commit or deployment for this background experiment.

### Follow-up — neutral event and score panels

Replaced the pale-green saved-event and Crowd Impact backgrounds with white,
cool-gray borders/secondary text and pale-gray scoring tiers. Kept the existing
green buttons and score-bar fill. Four desktop/mobile scoring/history/replay
checks passed with mocked generation; inspected the mobile score panel screenshot.
`git diff --check` passed. Local styling trial only.

### Follow-up — Gallery pastels on the homepage

Reused Gallery lavender (`#eeeaf2`) for the homepage event card and blue-green
(`#e8efec`) for its Crowd Impact panel, with the matching Gallery borders.
Darkened the panels' secondary text to retain contrast on the pastel surfaces.
White emoji tiles, fonts, mesh background and green buttons remain. Desktop/mobile
saved-history, scoring and export checks passed (2 mocked tests); inspected the
rendered score panel. Pastel backgrounds are scoped to Play. Local only.

### Follow-up — cohesive homepage baseline before image exploration

Paused image generation at Lance's request. Play now uses warm near-white
`#f7f8f5`, the Gallery lavender event panel, white Crowd Impact/input/emoji
cards, warm neutral borders and existing avocado controls. Inter interface text
and Source Serif 4 italic headline are bundled locally as Latin variable WOFF2,
with their SIL licenses. No font CDN or runtime dependency. Native emoji and
page layout remain intact; other routes retain their previous presentation.

`npm run check` passed (56 tests), the existing desktop/mobile old-history,
scoring, Gallery/Leaderboard replay and PNG-export checks passed (2 tests),
and `npm run build` passed. Inspected the homepage and a real saved crowd in
the in-app browser, plus the mobile score panel. Computed colors confirmed
warm page, lavender event and white score/tiles. No paid generation, commit,
push or deployment. Awaiting Lance's visual review before generating palettes.

### Follow-up — selected Lavender Garden palette and readable text

Applied the first displayed image study's palette: warm ivory `#faf9f5`,
lavender `#ebe3f7`, avocado `#cfe77d`, forest ink `#26382b`, olive accents,
white crowd/input/score surfaces, and pale lavender secondary controls.
Removed the earlier blue page mesh and homepage-only color overrides.
Gallery retains its four pastel variants; shared UI now uses the selected
palette across routes and dialogs. Typography, layout, copy, emojis, and
generation/payment/data logic are unchanged in this pass.

Secondary text now uses `#565c53`, including hints, placeholders, footnotes,
score explanations and collection metadata. Calculated contrast is 6.53:1
on the page, 5.53:1 on lavender and 6.88:1 on white. Primary button text is
9.14:1; white active-nav text on dark olive is 5.76:1. These are token-pair
checks, not a claim of a complete accessibility audit.

`npm run check`: 56 tests pass. Existing scoring, Gallery, claps, navigation,
person detail, Spotlight, grouping and sharing suites: 24 desktop/mobile
tests pass with mocked Jev. `npm run build` and `git diff --check` pass.
Compared the actual in-app homepage (same park event/35 score as the source)
against Option 1 at normalized scale and inspected mobile Gallery evidence.
See `design-qa.md`. Local only; no paid model runs, push or deployment.

### Follow-up — larger interface text and stronger contrast

At Lance's request, retained the selected palette and existing font families
while increasing small interface text: navigation 12→15px, primary action
13→15px, desktop intro 16→18px, Crowd Impact caption 13→16px (15px mobile),
supporting summaries/disclosures 12→14px, small notes generally 10–11→12–13px.
Compact 100-person labels stay 10px desktop/11px mobile; headline sizes and
all copy are unchanged. Secondary text is now `#444c43`; navigation uses
primary ink. Added comfortable caption/summary line height and allowed nav
wrapping for the additional hosted account control at narrow widths.

`npm run check` passed (56 tests); existing impact, Gallery, explorer and
account browser suites passed (30 desktop/mobile tests). Production build
and diff whitespace checks passed. Inspected the actual saved park crowd on
desktop and at 390×844: navigation, input, event, score and controls wrap
without horizontal overflow. Restored the user's desktop viewport afterward.
Screenshots are saved in the originating workspace's
`outputs/homepage-palettes/readability-desktop.png` and `readability-mobile.png`.
No new API calls, content deletion, commit, push or deployment.

### Follow-up — site-wide copy cleanup

Reviewed all six page surfaces (Play, Gallery, Leaderboard, About, shared
crowd and owner reports), missing-share page and modal/state variants in
`docs/COPY-REVIEW.md`. Removed repeated promotional headings, instructions
and notes while retaining privacy/payment consequences, useful errors,
controls, profile meanings and accessible live announcements. This is the
user-authorized text-reduction pass after the earlier typography work.

`npm run check` passes: lint, types and 56 tests. Full browser run: 68/82
passed, 14 failed on replaced text. Updated expected wording; targeted
rerun passed 42/44, with two About tests needing the Play locator scoped to
Main navigation after adding a second Play link. Final affected Gallery and
quality rerun: 18/18 pass. All 82 cases therefore pass across these runs.
No failed behavior assertion remains. `npm run build` and diff check pass.
Logs: `work/copy-sweep-{check-final,e2e,rerun,final-browser,build}.log`.

Inspected current local screenshots of Play/results, history, person, share,
limit, Gallery, Leaderboard and About. Inspected mobile account/report/shared
crowd test screenshots. Account and owner/payment behavior used mocked
fixtures; no real email, charge or production write. Rare conditional states
were checked in source and existing tests rather than claimed as live-provider
acceptance. React review preserved hooks/state/request logic and accessible
labels/live statuses; removed the unused clap account subscription. No paid
Jev calls, commit, push or deployment. Saved park crowd restored in user tab.
Full screenshot report is in the originating workspace at
`outputs/copy-sweep/review-checklist.md`.

### Spacing and navigation pass

Approved baseline deployed as `b33a2c0`; evidence in HOSTED-ROLLOUT.md.
The subsequent local pass improves modal spacing and collection navigation
without changing backend/request/data logic. Full inventory and limits:
SPACING-NAVIGATION-REVIEW.md.

Lint, types and 56 tests pass. Full desktop/mobile suite: 82/82. Extended the
existing Gallery test to navigate both directions from the lower pager and
verify focus returns to the new crowd; follow-up 10/10 pass. Build and diff
check pass. Logs: work/spacing-{check,build,e2e,pager-tests}.log.

Inspected desktop share/history/person/limit and Gallery/Leaderboard controls,
plus 320x740 sharing and leaderboard (no horizontal overflow). Viewport reset.
Current mobile account/code/report fixture screenshots inspected; remaining
conditional states covered by source and mocked tests. No real generation,
charge, email or production data write. Saved local crowd remains intact.
Lance subsequently authorized this pass for release with intensity highlighting.

### Reaction intensity highlighting and combined release checks

Existing scoring weights now determine full-grid card appearance: white for
0–2, pale lavender for 3 and richer lavender/stronger border for 4. No scoring,
ordering, storage, API or provider changes. Saved results work retroactively.
Extended existing replay coverage verifies highlighted tiers in roster and
grouped views without generating a new crowd. Fresh combined check: lint,
types, 56 unit tests, all 82 desktop/mobile browser cases and production build
pass. Saved Play and Leaderboard visual checks passed, including both tiers.
Logs: work/highlight-{check,e2e,build}.log. No paid model calls.

### Slower reveal/replay and missing-crowd development error

The new missing-crowd browser regression reproduced the negative Performance
timestamp before the fix. The source is the bundled development RSC profiler,
tracked at https://github.com/vercel/next.js/issues/86060. A small client
boundary invokes Next's normal notFound path, avoiding rejection of the async
Server Component. No Performance monkey patch, swallowed errors or dependency
changes. Repeated reload/back-navigation passes on desktop/mobile with no
page errors, true 404 and noindex. The built production server on temporary
port 3102 also returned 404 with the correct message/noindex; it was stopped.
The original browser review tab was refreshed and its issue badge is gone.

Ripple now uses 800ms per tile and up to 1600ms diagonal stagger. An observer
holds it until the grid intersects the viewport and disconnects after starting.
New result IDs and explicit History selection replay it; an unchanged result
does not restart on incidental re-renders. Saved replays start from neutral;
new runs retain previous faces. Reduced motion shows final faces immediately.
The automatic last-free-run offer waits 2800ms from reveal start and is cleared
on History selection. No additional generation or data writes.

Checks: lint/types and 56 unit tests pass. Full browser run: 81/84 passed; three
test assertions needed adjustment for floating-point timing and waiting for
the new Leaderboard route before scrolling. Final affected run: 14/14 passed,
covering all three failures. All 84 cases pass across these runs. Production
build and diff check pass. Saved History replay was inspected in the in-app
browser. React review checked observer/timer cleanup, stable callback and
result identity, unchanged scoring and accessibility labels.

Logs: work/missing-{before,boundary}.log and
work/reveal-{check,e2e,rerun,build,production}.log. Local changes only; no paid
Jev calls, commit, push or deployment for this pass.

### White cards and continuous transitions follow-up

Lance rejected intensity highlighting. Removed its two CSS rules and the
unused card data attribute. All 100 cards retain white backgrounds regardless
of intensity; the scoring weights, score panel and person details are unchanged.

Superseding the neutral replay described above, History uses the currently
displayed result as the ripple's previous faces. Collections retain their last
viewed result in component state, updating before rendering a new selection
to avoid a neutral frame. This covers next/previous, browser Back, ranking
changes and returning from the list within that collection. First arrivals
without a previous crowd still start neutral. No persistent storage or new
requests were introduced; the 2.4-second ripple and reduced-motion behavior
remain in place.

Lint/types and 56 unit tests pass. The 36 relevant desktop/mobile browser cases
pass, including actual outgoing pseudo-element faces for all 100 people on
Gallery next/back and Leaderboard next/previous, History previous-face checks,
white card backgrounds across varied intensities, and existing saved-data /
zero-extra-generation assertions. Production build and diff check pass.
An actual local Leaderboard transition preserved all 100 outgoing faces and
the white-card rendering was inspected. Logs:
work/continuous-crowd-{check,e2e,build}.log. Local only; no paid model calls,
commit, push or deployment.

### Grouping toggles do not replay the reveal

Changing People order / Group reactions now settles the current reveal before
moving card nodes. The short layout movement is retained, but neither direction
restarts the face ripple. A change in result/replay identity resets the settled
state, so new runs and explicit History selections still animate. No requests,
scoring or saved-data changes.

The grouping regression checks all 100 faces have no CSS reveal and full
opacity through repeated toggles, then confirms a new run restores the ripple.
Lint/types and 56 unit tests passed. Initial relevant browser run: 33/34 passed;
one existing replay assertion ran before the restored result had rendered.
Added an explicit wait for all 100 reveal nodes. Focused feature/replay rerun:
14/14 passed, covering that failure. Production build and diff check passed.
Actual homepage toggles were verified in the in-app browser. Logs:
work/group-toggle-{check,e2e,rerun,build}.log. Not committed or deployed.

### Missing-crowd and site chrome cleanup

Removed the missing-share outline and subheading, changed its home link to
“Create your own 100 reactions,” and removed the shared header/footer rules and
footer disclaimer. The missing-page border override is scoped so other empty
collection states retain their existing styling.

`npm run check` passed (lint/types and 56 tests); the existing missing-crowd
browser regression passed on desktop and mobile after updating its link label,
including real 404/noindex, reloads and navigation back from Play. Production
build and diff check passed. Refreshed the actual final review tab and visually
verified the simplified page and footer. Logs: work/missing-page-cleanup-*.log.
Local only; no commit, push, deployment or paid model calls.

Follow-up: footer credit pills align to the right globally, including when
wrapping on narrow screens. The CTA now reads “Create your own 100 reactions.”
Desktop/mobile missing-crowd tests passed again; the actual review tab confirms
the footer and pill container have the same right edge. Still local only.

Spacing follow-up: increased only the missing-crowd heading-to-button gap from
15px to 32px. Confirmed the rendered 32px gap after refreshing the review tab;
diff check passed. Local only.

### Modal polish

All six dialog types share bold h2 headings (weight 700) and pale-green close-button hover (#edf1df). The complete optional report label is in one span, preventing an extra grid row. Reasons and submission behavior are unchanged.

Lint/types, 56 unit tests, six desktop/mobile sharing/report checks and production build passed. Reviewed the mobile screenshot for heading weight, inline optional label and spacing. Logs: work/modal-polish-check.log, work/modal-polish-e2e.log, work/modal-polish-build.log. Local only; no live reports or Jev calls.

### Purchase notice dismissal

Cancelled live/test returns omit purchase-check and sign-in actions. Purchase notices use the shared X styling with an accessible dismissal label; URL cleanup, polling cancellation and verification behavior remain intact. Lint/types, 56 unit tests, eight desktop/mobile payment cases and build pass. Browser review confirms cancellation shows only the message and X. Logs: work/purchase-dismiss-{check,e2e,build}.log. No real checkout or payment; local only.

### Moderation notice

The server content_blocked code selects a dismissible moderation notice without event repetition or immediate retry. The original guidance remains. Error message text uses normal weight; the moderation notice matches the purchase notice font size and X control, including the global gray hover. Dismissal clears only the notice and preserves the draft. Other failure types retain their retry or same-request recovery actions.

Lint/types, 56 unit tests, 20 desktop/mobile moderation, crowd and run-limit cases, build and diff check passed. Regression checks cover removed retry/event repetition, dismissal with draft retention, and existing request recovery. Logs: work/moderation-notice-{check,e2e,build}.log. Local only; no paid calls or deployment.

### Homepage placeholder

Changed only the composer placeholder copy and its color (#747970); entered text retains #26382b and the draft still initializes empty. Verified the loaded placeholder and colors in the actual homepage tab. Existing desktop/mobile basic-play tests passed (work/placeholder-e2e.log), and diff check passed. Local only.

### History review and removal of Desktop backup

History now uses the bold title “Your past 100 reactions,” confirms imports with “History imported.” and shows compact “Reaction score 37/100” nearer the event, with 18px before the emoji/action row. The See it control is outlined with light neutral shading, remains right-aligned when wrapped, and belongs to the existing full-card button (no nested button). Signed-in storage copy remains conditional on account identity.

Removed the automatic backup client calls/state/UI, backup route/writer and their obsolete tests and mocks. Anonymous localStorage and private account history are unchanged, and existing Desktop files were not modified. Curator add now reads a selected local share ID using the existing validated share reader. Verified list/invalid input and a valid add in an isolated temporary store; real Gallery unchanged.

The first typecheck found stale generated .next-hosted types referencing the removed route; removed those generated files. The full browser run passed 79/80; its failure exposed an early History click being silently ignored while account readiness was pending. Saved-card buttons now reflect that guard with disabled state, with a delayed-account regression. Lint/types and 54 unit tests passed, then all 26 relevant browser cases passed, covering the prior failure plus the new desktop/mobile cases. Thus all 82 current browser cases are covered across the full and focused runs. Production build and diff check pass. Reviewed desktop/mobile import screenshots and opened the actual local History modal. No paid calls, public changes or deployment. Logs: work/history-polish-{check,e2e,rerun,build}.log.

History follow-up: removed the separate See it label/styling, centered emoji previews, and renamed the heading “Your Past Reactions.” All eight desktop/mobile history cases passed for the card change. Updated heading locators afterward and verified the actual open modal title, centered alignment and enabled full-card buttons. Diff check passed. Local only.

Code-entry follow-up: replaced “Verify and continue” with “Continue”; disabled and checking states remain unchanged. All six desktop/mobile account tests passed, including incorrect/valid code, draft preservation, private history import and sign-out. No real email or sign-in. Log: work/code-entry-label-e2e.log. History title is now sentence-case “Your past reactions.” Local only.

### Email-entry modal

Shortened the heading to “Continue with email” and broadened the supporting copy to “Access your saved reactions and remaining runs on any device.” The email field receives initial focus, moving the initial focus ring off the already-standard X without removing keyboard focus indicators. Bold sentence-case heading and shared gray hover remain.

Lint/types, 54 unit tests, six desktop/mobile account tests and production build passed. The updated account regression confirms initial email focus; inspected the desktop screenshot. No real email or account changes. Logs: work/email-modal-{check,e2e,build}.log. Local only.

### Consistent three-run offer and checkout continuation

The production-capable UI now uses the three-run offer for both account states instead of routing quota exhaustion straight into the account modal. The automatic offer follows the visible reveal; paid balances and local unlimited mode suppress it. More runs, a blocked client attempt and a server free_limit response all use the same offer. The offer's purchase action opens Checkout directly for authenticated visitors or continues there after successful email verification. Closing account entry clears the pending purchase intent; ordinary sign-in remains independent. Checkout failures stay visible and retry with the existing idempotency ID. Server authorization, pricing and credit fulfilment are unchanged.

Validation: lint/types and 54 unit tests pass; 32 desktop/mobile cases across purchase-flow, account, payments and run-limits pass, plus four desktop/mobile edge cases for closing during pending verification and stale-client server quota rejection. Coverage includes third-result timing, dismissal/reopening, no extra generation, wrong-code correction, both checkout paths, retry idempotency, draft retention, ordinary sign-in, paid balances, and the separate local sandbox path. Production build and diff check pass. One additional mocked preview capture verified the real hosted offer rendering without sandbox instructions. No real email, Stripe session or Jev call was made. Logs: work/offer-flow-{check,e2e,edge-e2e,preview,build}.log. Local only; not committed, pushed or deployed.

### Three-run modal visual revision

Removed the clap and its spacing, changed saved crowds to saved reactions, and rendered $10 with USD at half the price font size. The pack now says “for 100 more runs (100 reactions each)” without the extra purchase sentence. A wrapping flex action row separates the buttons by 14px; the secondary action reads “Back to My Reactions,” as requested. Local sandbox instructions remain available only in their existing test branch. Lint/types, 54 unit tests, 30 desktop/mobile payment and quota cases, production build, and diff check pass. Updated and inspected the non-sandbox screenshot. Logs: work/offer-polish-{preview,e2e,check,build}.log. Local only.

### My Reactions section naming

Renamed the main Play navigation label to My Reactions and Gallery/Leaderboard return links to Back to My Reactions. The purchase modal already uses that label; no other modal contained the phrase. Ordinary sentence-case headings remain unchanged. Eighteen desktop/mobile Gallery and quality regression checks and diff check pass (work/my-reactions-labels-e2e.log). Copy-only local change.

### Play label clarification

Restored Play for the homepage navigation; return controls now say Back to play. History labels remain unchanged, keeping gameplay distinct from saved results. Forty existing desktop/mobile Gallery, quality, purchase-flow and run-limit cases pass, along with diff check (work/play-labels-e2e.log). Copy-only local change; not deployed.

### Reviewed UI and purchase-flow release checkpoint

Fresh combined pre-release validation passes: lint/types, 54 unit tests, all 98 desktop/mobile browser cases, production build, and diff check. The complete suite exercises the accumulated UI/history changes together with quota, account, purchase, moderation and sharing flows. Logs: work/checkpoint-release-{check,e2e,build}.log. Hosted acceptance is tracked in HOSTED-ROLLOUT.md.

### Account modal pricing and footer alignment

Matched the account price card to the three-run offer using the existing run-currency and run-pack-description styling; removed the old purchase sentence. Get 100 more runs already matched and remains unchanged. Owner-only Review reports stays left, with Sign out on the right; normal accounts retain right-aligned Sign out. Both controls use the same line height and vertical centering. Shared bold heading and gray close-hover styles remain.

Lint/types, 54 unit tests, 22 desktop/mobile account and purchase-flow cases, production build and diff check pass. An isolated local owner fixture generated the user-facing screenshot and verified the footer arrangement at mobile width. No live account, email or payment action occurred. Logs: work/account-polish-{check,e2e,preview,build}.log. Local only; not deployed.

### Card label and emoji-position experiment

Changed only the shared card role weight from 500 to 600 and offset its emoji container down 4px. The label position, reserved two-line height and reveal transforms remain unchanged. Actual in-app local shared-crowd inspection confirmed weight 600, offset 4px, 100 cards and a 7px remaining gap above labels. Reviewed and captured the first three rows. Diff check passes; no new tests or paid calls for this two-rule CSS experiment. Local only.

### Shared-crowd heading and action cleanup

Removed the visible 100 people heading from CrowdExplorer while retaining its accessible region name. Remaining controls keep their right alignment. Report this crowd now sits directly beneath Share this reaction on public shared pages; the report dialog behavior is unchanged. Added an enabled-only pale-green share-button hover across the site. The event-card relocation was proposed but not implemented; Crowd Impact stays in place.

Sixteen desktop/mobile crowd and shared-link cases passed after the heading removal; all six shared-link/report cases passed after moving the report control. Lint/types, 54 unit tests and build passed. The actual local shared page confirms the grouped controls, removed visible heading and hovered background rgb(237, 241, 223). Logs: work/remove-crowd-heading-e2e.log and work/shared-actions-{e2e,check,build}.log. Local only.

### Shared actions below the grid

At Lance's clarification, moved the share/report pair out of the shared grid heading and below the grid. The stack aligns with the grid's right edge, 20px below its bottom; Report this crowd remains directly under Share this reaction. No empty heading/action wrapper remains above Crowd Impact. The light-green share hover is retained. Actual local DOM geometry confirms the placement; six existing desktop/mobile shared-link/report cases and diff check pass (work/shared-bottom-actions-e2e.log). Local only.

### Shared-page score below the grid

CrowdExplorer now accepts an impactPosition option, defaulting to the existing above-grid placement. SharedCrowd chooses below, placing the complete score card immediately after the grid in DOM and visual order. Share/report controls follow at the right; Try your own event remains beneath. Actual local geometry confirms grid, score, sharing and CTA order, bringing the grid approximately 232px higher. Lint/types, 54 unit tests, 10 existing desktop/mobile shared-link and scoring cases, build and diff check pass. Logs: work/shared-score-placement-{e2e,check,build}.log. Local only.

### Shared-page creation action above the grid

Moved the existing homepage link from the bottom CTA into an optional CrowdExplorer toolbar action used by SharedCrowd. The label is Create your own reaction, without a period or arrow. Three toolbar columns center the action independently of the left-hand ordering toggles; narrow widths stack the action below the toggles. Score and sharing/reporting remain below the grid. Actual local geometry confirms the button centered on the grid and vertically aligned with toggles (both at y=423). Lint/types, 54 unit tests, six desktop/mobile shared-link/report cases, production build and diff check pass. Logs: work/shared-create-action-{e2e,check,build}.log. Local only.

### Consistent creation CTA

Changed only the missing-crowd button label to Create your own reaction, matching the shared page. Existing desktop/mobile missing-crowd tests pass, including real 404 semantics and navigation to Play; diff check passes (work/create-reaction-copy-e2e.log). Local only.

### Split share and report actions

Reordered the shared action DOM into a full-width flex row below the scorecard, with Report this crowd left and Share this reaction right. Actual local geometry confirms alignment to the scorecard edges and equal vertical centers. Six desktop/mobile shared-link/report cases and diff check pass (work/shared-actions-split-e2e.log). Local only.

### Report terminology

Replaced Report this crowd with Report this reaction in the shared report trigger and modal heading; these were the only UI occurrences. Both existing desktop/mobile report submission and keyboard-dismissal cases pass, as does diff check (work/report-reaction-copy-e2e.log). Local only.

### Reaction score heading

Renamed the shared scorecard heading to REACTION SCORE, matching History terminology while retaining uppercase presentation as requested. It is now a semantic h2 at 22px, weight 700, in the main ink color. Pending results read PREVIOUS REACTION SCORE; the accessible section name is Reaction score. Four desktop/mobile scoring checks pass after the uppercase follow-up; lint/types, 54 unit tests, build and diff check pass. Actual local computed styles confirm the label and size. Logs: work/reaction-score-title-{check,build}.log and work/reaction-score-caps-e2e.log. Local only.

### Scorecard summary cleanup

Removed the strong/quiet summary row and its unused CSS, plus the top border and extra padding above the scoring disclosure. The static green bar still fills to the numeric score percentage; detailed counts and scoring logic are unchanged. Actual local inspection confirms 35 percent fill, no summary row and no divider. Lint/types, 54 unit tests, four desktop/mobile scoring cases, production build and diff check pass. Logs: work/score-card-cleanup-{e2e,check,build}.log. Local only.

### Shared-layout release checkpoint

All 98 desktop/mobile browser cases pass in the combined pre-release run (work/shared-layout-release-e2e.log), complementing the latest score-card-cleanup lint/types, 54 unit tests and build. No paid generation, real email or payment calls were used. Hosted acceptance is recorded in HOSTED-ROLLOUT.md.

### Header brand icon

Capitalized Reactions in the shared navigation wordmark and replaced the asterisk with the existing SVG favicon at 34px. Visually verified on the local About page. Two desktop/mobile About checks, lint/types, 54 unit tests and production build pass. Logs: work/header-brand-{e2e,check,build}.log. Local only.

### About copy and hierarchy

Replaced technical model copy and the oversized creator heading with a personal introduction and a short invitation to play. Body copy is 20px desktop/18px mobile in the main ink color. Removed the Play arrow, project-card arrows and section divider, including the unused arrow styling. Actual local About screenshot reviewed; two desktop/mobile About checks, lint/types, 54 unit tests, build and diff check pass. Logs: work/about-copy-{check,e2e,build}.log. Local only.

### About play button and external links

Centered Play 100 Reactions below the copy with 32px spacing; live DOM confirms its center matches the copy container. Two desktop/mobile About checks pass (work/about-cta-e2e.log); diff check passes. All four project destinations returned HTTP 200. In-app browser target-blank Trolley click produced no new tab; opening that same URL directly loaded the game successfully. This points to in-app new-tab handling, not an invalid destination; normal external-link markup is retained. Local only.

### Collection heading consistency

Gallery overview and Leaderboard now use the same centered 40–64px page-title typography as About, with destination links in a separate row. Leaderboard keeps its title after loading and uses an h2 for the ranked event; Gallery details retain the event h1 and no redundant section heading. Existing event-card styles cover both heading levels and shared reactions remain event-first. Actual local Gallery and Leaderboard reviewed; 16 desktop/mobile collection and sharing tests, lint/types, 54 unit tests, production build and diff check pass. Logs: work/collection-headings-{check,e2e,build}.log. Local only.

### Leaderboard actions

Removed Leaderboard destination buttons and replaced Refresh ranking with the existing share component, keyed to the selected entry. Removed the duplicate grid share action only on Leaderboard; Gallery retains its controls. Retry loading remains available. Tests now use navigation/re-entry for rank reload and verify the moved share action opens a preview for the current entry. Eight browser cases passed initially; the two new share assertions were corrected to inspect the preview image alt text rather than nonexistent dialog body text, then both desktop/mobile cases passed. Lint/types, 54 unit tests, build and diff check pass. Live local Leaderboard appearance reviewed. Logs: work/leaderboard-actions-{check,e2e,e2e-retry,build}.log. Local only.

### Leaderboard scenario arrows

Moved rank to the sorting/share card as #1, #2, etc., without total count. Replaced Leaderboard Previous/Next text buttons with 44px-wide triangular controls beside the scenario, using native disabled states at list boundaries and accessible labels. Removed its bottom pager. Gallery navigation remains unchanged. Mobile controls wrap sorting above rank/share and preserve side arrows without horizontal overflow. Reviewed live desktop layout and mobile browser-test screenshot; all ten collection browser cases, lint/types, 54 unit tests, production build and diff check pass. Logs: work/leaderboard-arrows-{check,e2e,build}.log. Local only.

### Circular rank navigation

Moved triangular arrows beside a 64px light lavender circular rank badge; each arrow has a 48x48px target. Removed the obsolete scenario-side wrapper and CSS so the scenario uses its full normal width again. Ten collection checks plus two focused desktop/mobile checks for ranks 10–12, 48px targets, no overflow and last-item disabling pass. Lint/types, 54 unit tests and build pass (work/rank-circle-{check,e2e,build}.log; work/rank-circle-touch-e2e.log). A final 4px bottom-padding adjustment lifts the text optically by 2px inside the unchanged circle; live screenshot reviewed and diff check passes. Local only.

### Leaderboard width and score placement

Removed the width cap only for the Leaderboard control panel and reused CrowdExplorer impactPosition below for Leaderboard. Gallery retains its current layout. Actual local DOM confirms panel, grid and score share a 1168px width and left edge, with the score 22px below the grid. Lint/types, 54 unit tests, 16 desktop/mobile collection/scoring cases, build and diff check pass. Logs: work/leaderboard-score-placement-{check,e2e,build}.log. Local only.

### Leaderboard scenario text only

Removed clap and impact metadata from the Leaderboard scenario card and its unused active-metric CSS. Gallery metadata stays unchanged. Browser tests verify the card has no metadata while score and applause remain available below. Live DOM confirms only the event in the card. Twelve desktop/mobile collection cases, lint/types, 54 unit tests, build and diff check pass. Logs: work/scenario-copy-only-{check,e2e,build}.log. Local only. The saluting emoji uses Apple Color Emoji with visible overflow and ample card width; the half-face appearance is the Apple glyph design.

### Scenario and claps side by side

Leaderboard now places its existing scenario card and compact ClapButton in one grid row above the emojis. Live desktop measurements: scenario remains 940px wide, clap card 208px, gap 20px; both are 264px high and align with the 1168px control/grid width. Compact claps show only the 80px button and scenario total, with saving/allowance status retained for screen readers and visible retry errors preserved. Gallery clap layout is unchanged. Below 1100px viewport the cards stack. Twelve desktop/mobile collection tests (including clap persistence, limits and retry), lint/types, 54 unit tests, build and diff check pass. Actual local screenshot reviewed. Logs: work/scenario-clap-row-{check,e2e,build}.log. Local only.

### Leaderboard/About release checkpoint

The complete 100-case browser suite passed 98 cases initially; both old-history/scoring cases still expected claps in scenario metadata that Lance removed. Updated their assertion to the compact clap total; all four desktop/mobile scoring cases then passed. Evidence: work/leaderboard-release-e2e.log and work/leaderboard-release-impact-e2e.log. Latest implementation lint/types, 54 unit tests and build pass in scenario-clap-row logs. All providers are mocked for generation, email and payment tests. Hosted acceptance is tracked in HOSTED-ROLLOUT.md.

### Person-card hover recovery

The persistent dark card was the person tooltip held open by :focus-within after dialog focus restoration. Tooltip/card emphasis now follow hover or :focus-visible on the inner button. Focus still returns to the opener for accessibility. A pointer-open/close regression verifies the original tooltip disappears when hovering another card, and Tab still reveals the keyboard-focused card. Both desktop/mobile cases pass. An overlapping test invocation initially removed shared Playwright trace artifacts; a standalone combined rerun passed all 24 features/collection cases (work/card-focus-e2e-final.log). Lint/types, 54 unit tests and build pass.

### Gallery header cleanup

Removed the overview destination button and caption row (count, curator note and divider), plus unused styles. Existing cards and entry controls are unchanged. Live local Gallery confirms heading directly precedes the four cards. Lint/types, 54 unit tests, 12 desktop/mobile collection cases, production build and diff check pass. Logs: work/gallery-header-cleanup-{check,e2e,build}.log. Local only.

### Gallery card simplification and score terminology

Removed card numbering, arrows, divider and Open crowd text. Each whole-card link shows 20 role-labelled preview emojis, +80 more, a compact score and an informational green clap-count circle. Live local desktop appearance reviewed; all 16 desktop/mobile Gallery/scoring cases, lint/types, 54 unit tests and build passed (work/gallery-card-redesign-{check,e2e,build}.log).

Standardized visible score labels to singular Reaction score, including Gallery detail metadata, downloaded images and public preview images; scorecard headings retain uppercase. Image scores now also use compact 50/100 formatting. Source scan confirms no old Crowd Impact or Reactions Score labels remain in application code. Updated current spec/scoring documentation, leaving historical validation records intact. All four desktop/mobile scoring and export cases pass after terminology changes (work/reaction-score-language-e2e.log); diff check passes. Local only.

### Simpler person modal

Removed repeated event and numerical reaction intensity from the shared person dialog. Retained emoji, role, meaning, character profile, Previous/Next and existing Play Spotlight controls. Added a count of other people with the exact same reaction ID; no count appears before a result. Handles zero and singular counts naturally. Removed unused styling/import. Live local Leaderboard dialog reviewed. All 14 desktop/mobile feature cases pass, including counts excluding self, navigation updates, pre-result state, focus restoration and Spotlight. Lint/types, 54 unit tests, build and diff check pass. Logs: work/person-simple-{check,e2e,build}.log. Local only.

### Person modal header placement

Moved the existing h2 to the header beside the close button, preserving font family, size and weight. Emoji and meaning now follow without the intervening role label. Other content and controls unchanged; heading changes retain polite announcement. Live local dialog reviewed; six desktop/mobile person checks pass (work/person-header-e2e.log), diff check passes. Local only.

Person-header follow-up: centered the name using equal 44px side columns around a flexible title, retaining the right close button and existing typography. Long names can wrap. Live local screenshot confirms alignment; diff check passes.

Person-emoji spacing follow-up: reduced header/detail gap to 16px, emoji line-height to 1.15, and emoji/meaning margins to 8px. Emoji remains 80px; remaining content unchanged. Live local modal visually verified and diff check passes.

### Reaction group ordering

Shared crowdSections now orders nonempty groups by descending membership, with stable category order for ties. People order and ordering inside each group remain unchanged. Updated the original fixed-order test and added a 60/20/20 fixture to verify ordering, ties and empty-category omission. Lint/types, all 55 unit tests, two desktop/mobile grouping cases, production build and diff check pass. Logs: work/group-order-{check,e2e,build}.log. Local only.

### Gallery/person release checkpoint — September 20, 2026

Latest lint/types, 55 unit tests and production build pass. Combined feature/Gallery/scoring browser run passed 28 of 30; two stale Gallery assertions expected the removed event in person dialogs. Updated those to confirm the event is absent and the exact reaction meaning remains; all 12 Gallery cases passed on rerun. All affected cases now pass across desktop/mobile. Logs: work/gallery-person-release-e2e.log and work/gallery-person-release-gallery-rerun.log. No paid provider calls.

### Simplified sharing modal — September 20, 2026

Replaced the raster modal preview with wrapping full scenario text and ten native-emoji/role tiles (five columns desktop, two mobile). This removes scenario ellipses and the embedded branding, score and footer notes. Removed Save preview image and unused client canvas renderer; public social PNG generation stays unchanged. Retained a one-line anyone-with-link notice and Copy link/native Share. A selectable URL appears only if clipboard access fails. Opening stays local, publication remains explicit and cached per snapshot, cancellation is quiet, and API/error handling remains intact. Removed the obsolete mode prop from sharing call sites.

Live local modal visually reviewed. React checklist review: bounded rendering, immutable snapshot, escaped text, stable role keys, accessible emoji meanings and dialog title, no new effects/dependencies or requests. Lint/types and 55 unit tests pass. Affected suite passed 40/42 initially; two clipboard tests needed to wait for asynchronous copy confirmation before reading the mocked clipboard. After correction all six shared-link cases pass; two additional focused retry/cancellation/blocked-clipboard checks pass. Full-text preview tests use a 1,000-character saved event and verify no unsent draft, truncation or horizontal overflow on desktop/mobile. Production build and diff check pass. Logs: work/share-simple-{check,e2e,shared-rerun,fallback-e2e,build}.log. Local only.

### Full-crowd sharing modal

Reused crowdSections in people order to display all 100 saved reactions and canonical roles in the sharing modal. Widened the desktop modal and compacted tiles; ten/five/three-column breakpoints and a scrollable preview keep sharing actions accessible. Full event text remains untruncated. Public social image rendering still uses ten selected reactions. Live local screenshot reviewed. Tests confirm all 100 exact emoji/role pairs, final-card accessibility, action visibility and no horizontal overflow on desktop/mobile. Lint/types, 55 unit tests, 24 relevant browser cases, build and diff check pass (work/share-hundred-{check,e2e,build}.log). Local only.

### Homepage layout simplification — September 20, 2026

Moved homepage score below the grid using the existing placement prop. Removed hero subheading, local-unlimited explanatory row/payment-preview button, standalone Leaderboard shortcut and duplicate completed-event card. Reused ShareReaction alongside green History in a toolbar end slot; desktop controls share a centerline and narrow screens wrap. Hero now leads directly to the composer. Production allowance, account/payment flow, pending/failure messaging, examples and immutable sharing snapshot remain. Removed unused event-card/shortcut/lede CSS.

Live local screenshot and DOM geometry confirm score below grid and all four visible toolbar controls aligned. Updated browser assertions to inspect the completed snapshot via the sharing modal (separate from a potentially edited draft), and exercise local sandbox checkout via the existing metered More runs offer. The full 104-case browser run passed 102 initially; two migrated account assertions used a partial event string where the new helper expects the complete event. Corrected the fixture expectation; all six account cases pass on rerun. Lint/types, 55 unit tests, production build and diff check pass. Logs: work/home-layout-{check,e2e,account-rerun,build}.log. No paid calls. Local only.

### Homepage idea reel — September 20, 2026

Added 16 static playful prompt/scenario pairs in a compact vertical reel. Arrow buttons, keyboard arrows and vertical swipes wrap through the list; explicit selection fills and focuses the composer. No timers, dependencies or provider calls added. Current and next prompts remain separate from the draft, with reduced-motion support and 44px arrow targets.

Actual local desktop screenshot and mobile test screenshot reviewed. Tests exercise all 16 ideas, wrapping, draft preservation, selection/focus, keyboard/swipe navigation, touch-target size, text fit and horizontal overflow. Lint/types, all 55 unit tests, 12 desktop/mobile reel and generation cases, and production build pass. Logs: work/idea-reel-{check,e2e,build}.log. No paid calls. Local only.

### Side-by-side composer and complete inspiration scenarios

At 900px and above, the composer and smaller inspiration panel share a row aligned to the grid width; smaller screens stack. Removed separate teaser strings: each selected scenario appears in full and matches the text inserted by Add to text box. Heading is Need some inspiration? Only the next-item glimpse is clipped/faded. Existing arrows, keyboard, swipe, draft preservation and explicit generation remain.

Local in-app desktop screenshot and mobile screenshot reviewed. All 16 scenarios fit and match inserted text; layout, touch targets, zero generation requests and existing submission flows verified. Lint/types, 55 unit tests, 12 desktop/mobile browser cases, production build and diff check pass. React review found no new effects, requests or dependencies. Logs: work/reel-layout-{check,e2e,build}.log. Local only.

### Inspiration overlay tray

Restored the full-width composer with a fixed 124px textarea and disabled manual resizing. Attached lavender disclosure tab opens an absolutely positioned tray above the crowd. Native hidden state removes closed content from keyboard/accessibility navigation. Selection closes and focuses the textbox, tab toggles, and Escape closes and restores tab focus. Preserved all 16 scenarios, browsing state and the current draft; no new provider calls. Reduced-motion disables tray/reel animations.

Local desktop overlay and mobile screenshot reviewed. Lint/types and 55 unit tests pass. Ten generation/reveal browser checks passed; two new tray checks initially compared viewport coordinates after browser scrolling. Corrected them to compare document coordinates, and both desktop/mobile cases pass. Checks cover unchanged grid position, full scenario selection, no click-through, closed state, Escape/focus, fixed textarea sizing and zero generation calls. Production build and diff check pass. Logs: work/inspiration-tray-{check,e2e,e2e-rerun,build}.log. Local only.

### Attached inspiration drawer and corner treatment

Centered the inspiration tab and placed it at the bottom of an animated drawer. A CSS grid-row transition reveals the panel above the traveling tab; the absolute drawer preserves page geometry. Removed the detached gap, floating shadow and rounded panel top. Composer bottom corners transition to square while open and round when closed. Closed content is inert and hidden from accessibility; keyboard order still moves from the tab into the open panel. Escape and selection retain focus behavior. Reduced-motion disables transitions.

Reviewed local open/closed screenshots, retaining the 500-character draft. Lint/types, 55 unit tests and ten generation browser cases pass. Updated two tray tests that assumed the former detached panel’s vertical position; both desktop/mobile reruns pass, verifying centered tab, contiguous panel edges, tab travel/return, corner state, unchanged grid position and pointer interception. Build and diff check pass. Logs: work/inspiration-drawer-{check,e2e,e2e-rerun,build}.log. Local only.

### Inspiration drawer focus treatment

Lifted drawer open state into the homepage and passed a default-off gridInactive option to the shared explorer. The homepage grid uses a 3px blur and inert state while inspiration is open, with pointer events and tooltip visibility disabled. Closing via tab, Escape or selection restores normal interaction. Other explorer consumers remain unchanged. Blur transition respects reduced motion; no provider calls or new effects/dependencies.

Live local screenshot reviewed with the drawer open and sample text preserved. Lint/types, 55 unit tests, 12 desktop/mobile browser cases, build and diff check pass. Browser checks verify blur/inert state, blocked card focus, hidden tooltips, restored focus/click behavior, and no generation calls during browsing. Logs: work/inspiration-focus-{check,e2e,build}.log. Local only.

Inspiration action alignment: moved Add to text box to the right beneath the arrow controls with CSS auto margin. Actual local open-drawer screenshot reviewed; diff check passes. Local only.

Inspiration action follow-up: centered Add to text box beneath the ideas for visual comparison. Local open-drawer screenshot and diff check verified. Local only.

Single-scenario reel: removed next-item markup and obsolete fade styles. Vertical selection animation, arrow controls and centered action remain. Actual local screenshot reviewed; both desktop/mobile reel checks pass (work/inspiration-single-e2e.log), including all 16 scenarios, drawer/grid behavior and no generation calls. Diff check passes. Local only.

Reel timing/spacing follow-up: selection animation now 450ms (was 200ms); action top margin reduced from 12px to 2px. Removed the mobile-only 104px minimum in favor of the shared 64px minimum, which accommodates two lines and expands for longer text. Local appearance and computed timing verified; all 16 ideas pass desktop/mobile checks (work/inspiration-reel-timing-e2e.log). Reduced-motion remains supported; diff check passes. Local only.

### Homepage release checkpoint — September 20, 2026

Reviewed the accumulated homepage layout, toolbar and inspiration drawer changes. No backend, environment, payment, quota, schema or scoring-algorithm changes. Static scenarios, controlled drawer state, inert grid/closed panel, keyboard navigation, focus restoration, wrapping, reduced motion and immutable sharing snapshots checked. Removed styles match deleted UI. All 106 desktop/mobile browser tests, lint/types, 55 unit tests and production build pass. No paid calls. Evidence: work/homepage-release-{check,e2e,build}.log.

### Scoring footnote cleanup

Moved the 0–4 intensity/formula explanation below the breakdown table, replacing the version/approval note, and removed the redundant strong/quiet sentence. Removed the footnote's inherited 760px width cap so it wraps naturally across the card. Scoring logic unchanged. All four existing desktop/mobile scoring cases pass (work/score-footnote-e2e.log); diff check passes. Local only.

Scoring caption follow-up: removed the conditional arrow and rounded-result annotation; exact division and main rounded score remain. Diff check passes. Local only.

### Sharing in the score panel

Reused ShareReaction inside CrowdImpact, outside the collapsed details, across all four result screens. Passed the existing public sharePath through the explorer so resharing keeps the same URL. Removed the former toolbar/collection/shared-page copies. The action sits beside the scoring disclosure on desktop and beneath it on narrow screens, using the same solid green, weight and hover treatment as History. Homepage History aligns to the right edge; compact leaderboard rank navigation remains centered after removing Share. Calculation caption now 16px.

Reviewed actual local desktop layout and mobile scoring screenshot. Existing mocked sharing tests cover publication only on request, immutable results, native share cancellation, clipboard failure, shared URLs and pending-state behavior. All 106 desktop/mobile cases, lint/types, 55 unit tests, build and diff check pass. React review found no added effects, requests, dependencies or state. Evidence: work/score-share-{check,e2e,build}.log. Local only.

### Touch card previews

Scoped person hover highlighting and dark previews to (hover: hover) and (pointer: fine). Touch-only devices open person modals without the hover preview; keyboard focus-visible behavior remains. Shared CSS applies across all grids. The interaction regression covers phone and tablet viewport sizes with touch emulation, plus retained desktop hover/focus behavior. All 14 relevant browser cases, lint/types, 55 unit tests, build and diff check pass. Evidence: work/touch-preview-{e2e,check,build}.log. No paid calls. Local only; physical iPad review remains with Lance.

### Ten Spotlight pins

Raised the Spotlight cap to ten through MAX_PINS, shared by UI enforcement/counter and saved-pin parsing. Kept the existing storage key and format so existing pins remain. Updated current README/spec and existing unit/browser coverage. Verified ten pins survive reload, the eleventh is rejected, unpinning persists and reactions update. All 14 relevant desktop/mobile browser cases, lint/types, 55 unit tests, build and diff check pass. Evidence: work/spotlight-ten-{check,e2e,build}.log. Local only.

### Run status and offer dismissal

Changed allowance copy to N free runs left while free runs remain, N runs left when only paid runs remain, and No runs left when exhausted; singular run is supported. More runs now requires both balances to be zero. Keep exploring replaces Back to play in the run-limit modal. Generation/account/checkout behavior is unchanged. Existing paid-run test now verifies link absence before and after the last free run; purchase-refresh test verifies the paid balance without the offer link. Of 38 relevant browser cases, 34 initially passed and four retained old wording expectations. Updated those expectations; all 16 payment/quality desktop/mobile reruns pass. Lint/types, 55 unit tests, build and diff check pass. Logs: work/run-status-{check,e2e,rerun,build}.log. Local only.

Share-preview label: added small, bold, left-aligned WHAT HAPPENED above the full scenario, with an 8px gap. Confirmed in the user’s open local sharing modal; diff check passes. Local only.

### Everyday People crowd identity — September 20, 2026

Added a one-entry JSON crowd catalog, validated result identity and shared CrowdLabel UI. Both generation paths preserve identity through existing result snapshots; no SQL migration. Legacy history, gallery and shares normalize to Everyday People v1 on read. Unit coverage verifies source snapshots remain unchanged, share identity remains stable, and unknown/partial identities are rejected. Local curation compares normalized results to preserve older entries. This is a single-roster foundation; additional crowds still need roster routing and identity-aware idempotency/cache/share handling before activation.

Reviewed desktop collection/sharing layouts and the mobile sharing screenshot. Lint/types and all 57 unit tests pass; all 106 browser cases passed, followed by 18 final desktop/mobile gallery/shared-link cases with explicit legacy sharing metadata and badge assertions. Production build and diff check pass. Evidence: work/crowd-catalog-{check,e2e,targeted,build}.log and work/crowd-share-{desktop,mobile}.png. No paid model calls. Social link image content unchanged. Local only, not deployed.

Crowd-label styling follow-up: all badges now use pale yellow with a darker yellow border and dark amber text, including the sharing modal. Homepage label top margin increased from -8px to 24px to clear the heading. Leaderboard and public shared scenario headers remove the badge bottom margin and reduce title top margin to 12px; Gallery spacing retained. Actual local homepage, Leaderboard and existing shared-page screenshots reviewed; CSS-only change and diff check pass. Local only.

Homepage crowd dropdown: native select reuses the yellow label styling, adds a down arrow, keyboard focus ring and 44px touch target. Verified open/close and disabled options through local browser accessibility state. Lint/types, 57 unit tests, both desktop/mobile inspiration flows, build and diff check pass (work/crowd-picker-{check,e2e,build}.log). Final follow-up replaces the single placeholder with three disabled Coming soon options; verified all three are disabled in the live local browser. No actual additional roster or generation behavior added. Local only.

Dropdown copy follow-up: removed the Coming soon optgroup; all four options are now peers, with each future crowd individually disabled. Local browser accessibility state and diff check verified.

### Crowd identity release checkpoint — September 20, 2026

Reviewed the final single-crowd catalog, legacy snapshot normalization, yellow badges/dropdown, share scenario label, ten-pin Spotlight cap, touch-only hover suppression and allowance wording. React review found no new effects, network requests or dependencies; existing client/server boundaries retained. Final lint/types, 57 unit tests, all 106 desktop/mobile browser cases and production build pass. Evidence: work/catalog-release-{check,e2e,build}.log. No paid Jev calls. Commit, push and deployment authorized; verify the matching production commit and hosted UI after push.

### Reaction-score sharing challenge — September 20, 2026

One ChallengeCard composition drives the scaled browser modal and 1200×630 ImageResponse PNG. Both use the existing fixed emoji-preview PNGs and Inter (static 400/700 instances converted from the existing licensed variable font for Satori); no automatic replacement emoji set. Selection uses strongest/quietest responses, then prefers unseen groups/meanings, without modifying or inventing reactions. Uniform crowds still show six actual people. Full scenarios are retained, with smaller type for long legacy events. Removed the external link-visibility sentence and added a rounded light card outline. Footer aligns 6 of 100 people / challenge question with See all 100 at / 100reactions.com.

Metadata/native share text now carries the score challenge. The shared page still has all 100 reactions plus a prominent Try to beat target link; a perfect score uses match. Play validates its display-only target (0–100), retains it in the URL across refreshes, and allows clearing it. No automatic generation, allowance changes or fabricated leaderboard submission. Existing shares render the current image from their approved immutable results, preserving moderation/removal checks and no-store responses; third-party cached unfurls may refresh on their own schedule. Image route tracing includes all fixed palette assets and both fonts.

Visual checks: actual local modal and server PNG, desktop/mobile screenshots, full scenario retention and no overflow for legacy 1,000-character text. Unit tests verify strongest/quietest selection, exact saved reactions, deterministic selection, perfect-score wording, input validation and PNG rendering. Browser checks cover unchanged private history, publication only on explicit action, bot metadata/image, saved share reopening, target navigation/reload/clear, and no generation calls. Initial two browser failures were old 100-person modal expectations, corrected to six. Final lint/types, 57 unit tests, all 106 desktop/mobile cases, four final sharing/long-event cases and build pass. Evidence: work/challenge-{check,full-e2e,final-e2e,build}.log. No paid calls. Local only; not committed or deployed.

Card domain color follow-up: 100reactions.com now uses #25352a, the same dark ink as the reaction score, in the shared card component used for modal and PNG. Diff check passes.

Shared-page and score-panel follow-up: removed the large score hero so the scenario leads. Its compact green challenge button uses a consistent small REACTION SCORE [number] line above the larger Try to beat it action. Share this reaction now follows the Reaction score heading on the left of the shared score-panel component across Play, Gallery detail, Leaderboard and public shares; it wraps below the heading on narrow screens. Removed the old absolute lower-right positioning. Actual local desktop view and mobile test screenshot reviewed. Lint/types, 57 unit tests, 10 relevant desktop/mobile browser cases and production build pass (work/score-share-position-{check,e2e,build}.log). Local only; no paid calls or deployment.

Inspiration-tab layering fix: the closed disclosure now sits below person hover/focus cards; opening it restores its original overlay layer. Actual desktop top-row middle-card hover verified above the tab. Existing desktop/mobile inspiration tests pass, including overlay pointer priority, inert/blurred grid, closing and choosing an idea (work/inspiration-layer-e2e.log). CSS-only change; diff check passes. Local only.

Front-row copy: renamed the visible pin button/section and accessibility labels, tightened the count to n/10 pinned, and added the empty-state hint above the grid. No storage key or pinning behavior changes. Four existing desktop/mobile pinning cases pass, including ten-pin limit, refresh persistence, unpinning and blocked storage, with updated copy/empty-state assertions (work/front-row-copy-e2e.log). Mobile modal screenshot reviewed; diff check passes. Local only.

Inspiration outside-click dismissal: while open, a cleaned-up document click listener closes the tray for clicks outside its disclosure. Internal arrows and the tab retain their behavior. Using click rather than pointerdown prevents the same dismissal gesture from activating a person in the inert grid. Four desktop/mobile cases pass, including composer focus, page-heading dismissal, grid dismissal without opening a modal, and existing idea browsing/selection. Lint/types, 57 unit tests and production build pass (work/inspiration-dismiss-{e2e,check,build}.log). Local only.

Leaderboard toggle copy/order: Top reaction scores now appears first, Most applauded second. Existing impact/claps handlers, URL values and default applause ranking remain unchanged. Both desktop/mobile ranking tests pass, covering sorting, URL persistence and clap state (work/ranking-label-e2e.log). Diff check passes. Local only.

Gallery navigation visibility: header navigation includes Gallery only for development builds. Verified rendered /about navigation on dev port 3100 includes Gallery and a temporary production server on port 3102 excludes it; temporary server stopped after verification. Gallery route/data and Leaderboard are unchanged. Lint/types, 57 unit tests and build pass (work/gallery-nav-{check,build}.log). Local implementation; production visibility changes on the next deployment.

Leaderboard upper score: compact clap panel now includes the selected entry’s deterministic Reaction score above the existing green clap button; tablet/mobile panel lays these out horizontally and wraps if needed. Detailed lower scoring remains. Desktop/mobile screenshots reviewed and both ranking tests pass with explicit 50/100 then 100/100 checks after switching sort. Lint/types, 57 unit tests and build pass (work/leaderboard-score-{e2e,check,build}.log). Local only.

Header tagline: added “Say something. Rile everyone up.” beneath the wordmark, aligned to its first letter, with a 44px face icon beside the two-line text block. Actual desktop header reviewed and 390px layout checked without horizontal overflow. Shared site shell applies the branding across pages. Local only.

Touch preview consistency: hover previews already shared the fine-pointer/hover gate, but keyboard-focus selectors were unconditional. Both preview paths now require a fine pointer with hover support; focus outlines remain available on all devices. Person previews are also hidden while any person modal is open. Eight affected desktop/mobile cases pass across Play, Leaderboard, Gallery detail and public shared pages, exercising focus restoration and 390px/1024px touch layouts, plus desktop hover/keyboard behavior. Lint/types, 57 unit tests and build pass (work/touch-preview-{e2e,check,build}.log). No paid calls.


## Famous people illustrated test, September 20

Local implementation and verification evidence: [Famous people](FAMOUS-PEOPLE.md). Six authorized live runs, 69 unit/integration cases, 134 distinct desktop/mobile cases across full and final focused runs, local PostgreSQL validation, and production build. No production changes.

Homepage tagline and shared footer: added “Cerebral. Fun. Ridiculous.” with the final word italicized, simplified the About introduction to “I’m Lance.”, and added copyright plus blue X/LinkedIn profile links with new-tab behavior. LinkedIn profile verified in-browser. Desktop and 390px mobile layouts visually checked. Lint/types, 69 unit/integration tests, 10 desktop/mobile quality cases, and production build pass (work/tagline-footer-{check,e2e,build}.log). Local only; no paid calls.

Final illustrated-crowd release: 69 unit/integration tests, all 134 desktop/mobile browser cases, lint/types and production build pass. Evidence: work/release-famous-{check,e2e,build,migration}.log. Migration 202609200004 applied and both hosted reservation signatures verified using paused, non-writing probes. No additional paid runs.

Homepage History alignment: scoped CSS keeps Your history right-aligned on the same row and vertical center as the view toggle at every breakpoint. Phone controls use compact spacing and retain 44px minimum tap heights; toggle text may wrap on very narrow screens. Browser measurements at 320, 390, 768 and 1280px confirm zero center difference and no overlap; phone screenshots reviewed. All eight existing desktop/mobile history tests pass (work/history-align-e2e.log), and diff check passes. Local only.

About heading and portraits: “Finally, a practical use for AI.” replaces the old heading and duplicated opening line. Four existing Famous people assets show shocked Trump, laughing Biden, facepalming Altman and celebrating Elmer, using the shared light portrait frame at 88px desktop and 60px phone sizes. Desktop and 390px screenshots reviewed; scoped lint and diff check pass. Local only.

Mobile navigation: below 761px the header uses a 44px hamburger button and a compact overlay containing the existing links/account action. Current-page indication, outside-click/focus and Escape dismissal, navigation close, desktop resize reset, reduced motion and sign-in focus return are covered. Desktop navigation and production Gallery visibility rules remain unchanged. Actual 320px/390px screenshots reviewed; 768px layout checked for overflow. Final lint/types, 69 unit/integration tests and production build pass. The 138-case browser suite passed 134 cases initially; four failures were resolved by a media-query reset fix and correcting test assumptions about covered content/scroll coordinates. All 14 navigation/quality cases then passed, followed by all four navigation cases after the sign-in focus-return improvement. Evidence: work/mobile-menu-{e2e,final-e2e,focus-e2e,final-check,final-build}.log. Local only; no paid calls.

### September 20 — Crowd-specific copy (local review)

- Illustrated hover previews and person dialogs now use the same brief identity bio, without visible reaction explanations, personality paragraphs or reaction-count notes. Everyday emoji explanations are retained. Generation profiles, roster versions, score weights and result fingerprints are unchanged.
- Ten full, name-free inspiration scenarios per canonical crowd; switching crowds closes/resets the tray and choosing only populates the draft. Static randomized headings use curated valid person/reaction pairs (36 Everyday, 34 Famous; 16 Fictional prepared for its future roster). Fictional characters remains disabled.
- `npm run check`: lint, types and 77 unit/integration cases pass. Production build passes. Evidence: `work/crowd-copy-check.log`, `work/crowd-copy-build.log`.
- 22 unique desktop/mobile browser cases passed across crowd copy, idea reel, Famous people/history/collection/public-share coverage, and missing-share navigation. Initial failures exposed a tray-state issue on crowd switching and test waits that read old/unmounted content; switching now closes the tray, and tests await the selected crowd or destination page before measuring. Evidence: `work/crowd-copy-e2e.log` and `work/crowd-copy-e2e-retry.log`.
- Native in-app-browser visual review: desktop heading, Einstein modal, and 390px homepage wrapping. All generation endpoints in browser tests were mocked; no paid runs and no deployment in this pass.

### September 20 — Remembered crowd and illustrated front row

Score-default/About release: leaderboard UI, API and ranking helper default to reaction score; explicit `sort=claps` survives refresh and paging. Browser cases cover default score ordering, both sort toggles, applause limits, deep links/batch navigation and untouched Gallery order. Existing applause-oriented fixtures now request that sort explicitly. All 34 relevant desktop/mobile cases pass across the initial run and corrected-fixture rerun (`work/score-default-about-e2e.log`, `work/score-default-about-e2e-retry.log`); lint/types and 77 unit/integration tests pass (`work/score-default-about-check.log`). About uses ten distinct expressions/people, with Dwayne Johnson and Elon Musk added; native desktop and 320px visual checks confirm five columns, two rows and no overflow. Build evidence: `work/score-default-about-build.log`.

Local ordering follow-up: move the compact yellow completed-result panel above Your front row, below the composer. Keep the main-grid toolbar and detailed lower score panel in place. Native browser verification used the existing completed 62-point result and four pins, without generating another run. Focused mocked desktop/mobile Famous people cases pass (`work/result-order-e2e.log`).

Follow-up local layout review: illustrated front-row cards use the main grid's 200px minimum tracks, portrait padding and mobile two-column layout. Empty tracks retain normal card width when only a few people are pinned. Native browser measurements show matching 198.8px desktop and 158px mobile portraits, centered names/Unpin, and no mobile overflow. Focused mocked desktop/mobile Famous people tests pass (`work/front-row-sizing-e2e.log`). Check/build evidence: `work/front-row-sizing-check.log` and `work/front-row-sizing-build.log`. No deployment for this layout pass.

- Browser tests cover the first-visit default, explicit selections surviving refresh, matching headings/rosters, shared-link precedence without preference overwrite, crowd-specific URL refresh, unavailable/disabled stored IDs and blocked storage.
- A pinned Sam Altman starts without awaiting-event text and changes to the mocked thinking portrait after generation without reaction text. Existing Everyday modal, spotlight/pin-limit and storage-failure tests pass.
- Lint, types and 77 unit/integration tests pass; all 44 relevant desktop/mobile cases and production build pass. Evidence: `work/crowd-preference-check.log`, `work/crowd-preference-e2e.log`, `work/crowd-preference-build.log`. No paid generation calls.

### September 23 — Isolated ten-free-run release preparation

Prepared from verified production commit `c9adb2d`, retaining the 100-person emoji Everyday people crowd and 17-person illustrated Famous people crowd. No crowd definitions or images changed. Lint/typecheck and all 78 unit/integration tests pass; all 30 relevant desktop/mobile quota/payment tests pass; production build passes. SQL migrations and hosted quota/account/paid-credit assertions pass in an isolated temporary PostgreSQL cluster. Evidence: `work/ten-free-{check,e2e,build,sql}.log`. Three consumed free runs leave seven; the eleventh attempt is rejected; paid credits and history remain available. Migration `202609230001_ten_free_runs.sql` and the app release are pending; no production changes made.
