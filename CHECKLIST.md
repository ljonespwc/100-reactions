# Implementation checklist

- [x] Lance approved V5 as the canonical generation policy for all crowds. The shared builder already supplies it; SPEC and README now name it as authoritative. Revised Everyday people roster integration and its live behavior tests remain separate follow-up work. Commit, push and production deployment authorized; see `docs/HOSTED-ROLLOUT.md`.

- [x] V5 restores V3 with thinking restricted to explicit relevant unknowns: exactly 25 authorized runs, 425 valid reactions, original targets 27/29 and added targets 9/9. All 34 thinking choices occur in the three puzzles; personal relevance remains imperfect. 77 unit/integration tests, 22 mocked browser cases and build pass. Evidence: `work/famous-smoke-25-explicit-question/report.md`. Local only.

- [x] V4 shorter curiosity prompt: exactly 25 authorized runs, all 425 reactions valid. Original 20 regressed to 24/29 targeted matches with 79 thinking choices; all nine new probe checks passed but broad thinking and inconclusive hunter probes prevent a quality-win claim. 77 unit/integration tests, 22 mocked browser cases and build pass. Evidence: `work/famous-smoke-25-curiosity/report.md`. Local only; not promoted.

- [x] V3 immediate-emotion wording tested with exactly 20 more authorized live runs: 340 valid reactions, 28/29 original targeted checks, neutral 207/340, thinking 0/340. Better specific emotional fits, with possible overcorrection and remaining bystander-association errors. Full V1/V2/V3 comparison in `work/famous-smoke-20-emotions/report.md`; 77 unit/integration tests, 22 mocked browser cases and build pass. Local only.

- [x] Local generation uses accepted scenario facts and factual identities for named Famous people; archived roster fingerprints remain stable. Exactly 20 authorized reruns completed with 340 valid reactions. Comparison: 26/29 original targeted checks versus 27/29, fewer skeptics but more neutrality; evidence in `work/famous-smoke-20-identities/report.md`. 77 unit/integration tests, 22 mocked browser cases and build pass. Not deployed.

- [x] Your front row uses the main grid's reveal with a 90ms stagger and independent visibility trigger; reduced motion stays immediate. Your history is green again. 77 unit/integration tests, 50 browser cases, production build and live local layout review passed.

- [x] Leaderboard defaults to reaction score, preserving explicit applause sorting and navigation URLs. About shows ten varied portraits in two rows of five, adding Dwayne Johnson and Elon Musk; checked down to 320px wide.

- [x] Local homepage result panel now sits below the composer and above Your front row; view toggles and Your history remain alongside the main grid. Verified in the live local page and focused desktop/mobile browser tests.

- [x] Local illustrated front-row sizing matches the main portrait grid on desktop and phones; center portraits, names and Unpin while keeping the purple border. Everyday emoji cards keep their existing layout.

- [x] Remember explicit crowd selections in this browser, respecting shared-link overrides and ignoring unavailable preferences. Illustrated front-row cards omit reaction explanations before and after generation. 77 unit/integration and 44 browser cases pass.

- [x] Local crowd-copy pass: concise illustrated identity bios on shared hover/modal components; ten inspiration scenarios per crowd; static randomized person/reaction H1 per page load/crowd switch. Fictional content prepared without enabling the unfinished roster.

- [x] September 20 release: `d2f19c3` deployed READY with apex/www aliases; expanded-avatar and paged-ranking migrations applied. Live ranking API empty states, page responses and unchanged header geometry verified. Production has zero public player entries; populated rank-link/boundary coverage is local/SQL. No production test data or paid calls.

- [x] Homepage result panel now includes the full completed scenario. History restores clear the input; successful runs clear only the submitted draft, preserving a different draft typed while waiting. Failed requests retain text. Shared header explicitly uses Inter on every route, preloads its font and reserves scrollbar space to avoid navigation shifts. Local review only.

- [x] Local follow-up replaces CSS particles with a lazy-loaded multicolour canvas-confetti burst and links View leaderboard to the submitted run. Leaderboard browsing has no top-20 cutoff: bounded batches support absolute ranks, direct links and adjacent navigation across all eligible submissions. SQL/RLS, ties, #25 submission links, #105 direct links and desktop/mobile boundaries verified. Database migration applied for the authorized release.

- [x] Local leaderboard invitation polish: Join the leaderboard / See how your score stacks up / Post my score; 48 curated avatars behind a compact 12-choice picker; successful submission closes the modal, plays a two-second confetti burst and leaves a persistent confirmation/link. Reduced motion and failed-submission behavior verified. Avatar constraint migration applied for the authorized release.

- [x] September 20 production acceptance: `d04bce4` READY with apex/www aliases; hosted guest/account leaderboard entry, profiles, share image, rankings, access boundaries, reports/removal and fixture cleanup passed. Live person modal transition verified. Details in `docs/HOSTED-ROLLOUT.md`.

- [x] September 20 release checks: shared transition on all native app modals, reduced-motion support; 62 unit tests, 124 desktop/mobile cases, SQL security/behavior checks and production build pass. Leaderboard migration applied to Supabase before authorized commit/push/deploy.

- [x] Follow-up: removed the shared white controls container. Only the result row has a card background after loading; view toggles and outlined Your history sit unboxed close to the grid. Lower score panel unchanged.

- [x] Local homepage controls share one white panel: view controls and outlined Your history are always available; the compact score and result actions appear above them only for a loaded result. No divider or sticky behavior; lower score panel unchanged.

- [x] Local homepage experiment: compact score, Share and leaderboard-entry row above the grid after generation/history selection; no sticky behavior. Lower score panel unchanged. History crowd badges sit beneath the date.

## September 20 — Player leaderboard (local review)

- [x] Explicit entry from completed results; nonunique display names, selected emoji avatars, guest browser preferences and private account profiles.
- [x] Server-ledger ownership and genuine completed-run eligibility, server-computed scores, name/scenario moderation, throttles and idempotent submissions.
- [x] Separate player top-20 rankings across all crowds; stored crowd/scoring versions, independent claps, unchanged curated Gallery.
- [x] Owner-only confirmed removal; existing reports include player identity and disable associated shares/leaderboard entries without deleting private history.
- [x] Local PostgreSQL migration/RLS/ownership/ranking/clap/takedown checks, unit and browser regression checks. Evidence in docs/VALIDATION.md.
- [ ] Review locally, then apply the hosted migration and deploy when requested. No production changes in this pass.

- [x] Share action beside the score-panel heading across all four result screens; compact shared-page challenge button with clearer type hierarchy (local, September 20).

The full product direction is in `docs/SPEC.md`. Lance requested a local scaffold and feature-by-feature implementation starting with the crowd on September 18, 2026. Complete and test each milestone before proceeding to the next requested feature.

## M1 — Local crowd and real Jev integration

- [x] Next.js App Router, React, TypeScript, and plain CSS.
- [x] Copy the canonical specification into the repository.
- [x] Extract and validate all 100 people and all 100 reactions as static JSON.
- [x] Event textbox, explicit submission, and example prompts.
- [x] Stable, responsive crowd with role labels and neutral initial state.
- [x] Personality and reaction previews on hover/focus.
- [x] Server-only Jev credential, independent questions, complete palette.
- [x] Bounded batching, response validation, retries, and deadline.
- [x] Atomic full-crowd reveal; retain prior results on failure.
- [x] One-second diagonal ripple reveal, with stationary labels and an immediate reduced-motion alternative.
- [x] Retry the failed event without replacing an edited draft.
- [x] Automated data/transport tests and mocked desktop/mobile browser tests.
- [x] Real key authentication and full-crowd live smoke test.
- [x] Final rendered browser inspection and production build.
- [x] Initial private GitHub repository and pushed source.
- [x] Lance's hands-on review of the local page; original request format retained after comparing the glossary experiment.
- [x] Shared-glossary trial reviewed; original format restored at Lance's request. Optional glossary setting retained for later comparison.

## M1.1 — Browser history (requested before the other views)

- [x] History button above the grid and compact modal list, with event text, date, and reaction preview.
- [x] Persist successful complete runs locally; retain repeated events as separate entries.
- [x] Restore exact saved crowds after refresh without a Jev call.
- [x] Keyboard/close/focus behaviour and mobile layout.
- [x] Validate stored data; preserve current results and previous saves on storage failure.
- [x] Historical: Desktop JSON backup implemented, then removed at Lance’s request in the September 19 history review.
- [x] Verify the Desktop file and test restoring its exact saved crowds without Jev calls.
- [ ] Lance's hands-on review of History.

## M2 — Meet the people

- [x] Individual card with event, profile, reaction, and meaning.
- [x] Previous/Next, wraparound, keyboard navigation, mobile swipe.
- [x] Close/return-focus behaviour and responsive dialog/sheet.
- [x] Targeted tests and rendered desktop/mobile inspection.

## M3 — Group reactions

- [x] People-order/grouped toggle with fixed editorial groups.
- [x] Counts total 100; stable order within each group.
- [x] Movement with reduced-motion alternative; no extra API calls.
- [x] Targeted tests and rendered desktop/mobile inspection.

## M4 — Spotlight

- [x] Pin/unpin up to five characters, with clear limit handling.
- [x] Larger pinned tiles above the crowd, using the same reactions.
- [x] Versioned local-storage IDs with in-memory fallback.
- [x] Targeted tests and rendered desktop/mobile inspection.

## M5 — Share this reaction

- [x] Replace the original full-crowd export with a 1200×630, two-row, ten-person preview and full-crowd shareable URL.
- [x] Preserve native homepage emojis; save the same browser-rendered preview with each published snapshot.
- [x] Copy link, native URL sharing where supported, and Save preview image; no full-crowd download.
- [x] Publish only on an explicit Copy/Share action, with an anyone-with-the-link notice; opening/downloading a preview does not publish.
- [x] Anonymous full-crowd viewer, exact historical reactions, person cards/grouping and Crowd Impact, without Jev or generation allowance.
- [x] Immutable snapshots, request/image bounds, server-only Supabase access, creation throttles and crawler metadata.
- [x] Hosted migration/deployment acceptance for personal shares; see validation log.
- [ ] Lance’s hands-on review of sharing and platform previews.

## M6 — Accounts and hosted safeguards live

- [x] Live offer: three one-time free runs, then US$10 for 100 additional full-crowd runs through Stripe Checkout.
- [x] Persistent local allowance, one active run, exact request replay, atomic daily cap, and failure accounting. Local browsers share one connection; production uses the durable hosted backend.
- [x] Adapt Trolley's six-digit email-code experience into an email-only modal; no passwords or social OAuth.
- [x] Show account prompt after the third result; add returning-user Sign in, preserving draft and crowd.
- [x] Provision Supabase Auth and email delivery on Lance's September 18 authorization; verify independent account sessions.
- [x] Enforce three free runs per IP, plus signed-in account allowance; changing email or clearing browser data does not reset the stored IP quota.
- [x] Add trusted-IP handling, durable atomic reservations, duplicate-request handling, one active run per IP/account, and failure accounting; Vercel edge header behavior verified during hosted acceptance.
- [x] Reduce new-event limit to 500 characters in UI/server; cap streamed request bodies at 8 KiB and preserve longer saved results.
- [x] Add configurable local UTC daily cap and generation pause switch.
- [x] Port safeguards to durable hosted storage; enforce the owner-approved 10,000-run UTC daily cap across free and paid runs.
- [ ] Verify whether TypeSafe offers an additional provider-side hard spending cap; do not assume one exists.
- [x] Rate-limit email-code sends/resends and verification attempts; configure ten-minute expiry and test single-use attempt enforcement.
- [x] Run account, quota, failure, input, isolation and cost-control checks; verify real Vercel IP handling and one hosted Jev run.
- [x] Add private cross-browser history for every signed-in email account, with explicit local-history import; anonymous history stays local.
- [x] Connect Resend using the verified existing sending domain and test real six-digit email delivery and sign-in.
- [x] Connect Stripe checkout and webhook-confirmed paid credits; sign-in alone does not reset free runs. Test-mode fulfillment/refunds passed; live USD Checkout and cancellation verified.
- [x] Lance explicitly approved webhook activation and public domain connection. Sharing remains available to everybody.

## M7 — Leaderboard and claps (live)

- [x] Use the authorized ranked browsing flow and applause; start from the curated Gallery rather than public submissions. Hosted IP/account vote limits are implemented.
- [x] Store explicitly published, validated full results in Supabase with stable entry IDs; never automatically publish private history.
- [x] Build Leaderboard button above the grid, opening rank #1 with Previous/Next and Back to my crowd; preserve saved reactions and stable browsing order without Jev calls.
- [x] Add Most applauded (default) and Biggest reactions rankings over curated Gallery entries, separate metrics and deterministic ties, #1 on view change, and URLs preserving view/entry through refresh and Back.
- [x] Add prominent applause below the crowd, total claps, and personal `n / 50` progress.
- [x] Persist local counts with atomic updates and retry deduplication; all loopback browsers share one 50-clap allowance per entry.
- [x] Enforce 50 lifetime votes per IP per reaction set, with atomic updates, retry deduplication, and a compatible request throttle.
- [x] Preserve votes across browser/email changes and enforce signed-in account ceilings; document shared-IP limitations.
- [x] Test local ranking, replay, 50/51 boundaries, two-entry allowances, concurrent votes, failure recovery, privacy, and desktop/mobile use.
- [ ] Lance's remaining hands-on review of ranking and voting; publication is already authorized and live.

## M8 — Footer credits live; personal launch outreach planned

- [x] Add linked footer badges: Inspired by Pieter Levels; Powered by Jev · TypeSafe. Verify mobile/keyboard layout and destinations.
- [ ] Review the section 18 shortlist, starting with Pieter Levels and TypeSafe; pick from two hypothetical event ideas per recipient.
- [ ] When authorized, generate and inspect real boards, preserve “What if” wording, and export one selected image per recipient.
- [ ] Prepare short individual DM/X drafts and verify current recipient handles and any public demo links.
- [ ] Send or post only on Lance's explicit instruction; no automated outreach. No messages sent by this planning update.

## M9 — Gallery, About, and light navigation (live)

- [x] Add responsive Play / Gallery / Leaderboard / About navigation, with clear active state and keyboard access.
- [x] Let Lance select, order, and hide saved crowds using the local curator CLI; hiding/re-adding preserves clap allowances.
- [x] Build curated preview cards and a shared full-crowd viewer, preserving editorial order and return position.
- [x] Link Gallery to the top 20 and Leaderboard back to Gallery; use the same saved entries and vote allowances in both.
- [x] Preserve the visitor's Play draft/current crowd and browser Back behaviour across sections.
- [x] Add About with Lance's selected Trolley Game, AI research microsite, Mondo Clock, and The Abundance Trap; verify destinations.
- [x] Verify phone layout, navigation, local/hosted backend boundaries, shared voting limits, and zero-cost saved replay.
- [ ] Lance's hands-on review of Gallery, Leaderboard, claps, and About copy.

Supabase-backed publication/voting and M6 are live. Remaining owner-review and outreach items are independent of the completed hosted rollout.

## M10 — Crowd Impact scoring

- [x] Assign versioned 0–4 intensity weights to all 100 meanings, separate from Jev/palette data.
- [x] Calculate 0–100 scores from exact completed crowds, including older History/Gallery entries.
- [x] Show strong/quiet counts, five-tier distribution, and a transparent contribution breakdown.
- [x] Include score/version in shared images and intensity in person cards.
- [x] Preserve original saved results, allowances, and default clap-based ranking; offer impact as a separate ranking with no AI calls.
- [x] Document all weights and first-pass scores for the actual saved crowds.
- [ ] Lance's hands-on calibration of the initial weights and display.

## Public deployment (authorized September 18; live)

- [x] Provision protected Vercel project, connect GitHub, and provision Supabase Micro.
- [x] Configure server environment and durable endpoint request/spend limits; production enabled after acceptance; Preview remains paused.
- [x] Connect and verify Lance's acquired 100reactions.com domain after protected/payment checks; valid TLS and www → apex redirect.
- [x] Verify hosted behaviour and publish on explicit authorization; production generation enabled after account/payment checks.

Current provider identifiers, test evidence, and outstanding gates: [Hosted rollout](docs/HOSTED-ROLLOUT.md).

## M11 — Moderation and public-share reports

- [x] Server-only OpenAI key and owner UUID configured locally and in Vercel.
- [x] Contextual generation/publication checks; allow ordinary swearing and non-graphic hypotheticals; fail closed before charging.
- [x] Public previews built on server from canonical content and original-style emoji assets; reject uploaded pixels.
- [x] Existing public snapshots checked and previews rebuilt without touching private history.
- [x] Anonymous report modal, bounded inputs, report deduplication and hosted throttles.
- [x] Owner-only pending reports, dismissal and share disabling; exact copies cannot republish.
- [x] Unit, desktop/mobile and real Supabase session/access/removal checks; no paid Jev test needed.
- [x] Production deployment acceptance for M11: moderation, canonical PNG, reports, access denial, removal and republication checks passed.
- [x] Separate security and code-quality reviews completed; focused maintenance recorded below. This is not a compliance certification.

## Local testing convenience

- [x] Development-only unlimited runs flag with production/hosted guard; preserve ordinary quota and history.
- [x] Preview payment modal on demand without generating or charging.

- [x] Local payment modal opens Stripe sandbox checkout; no-charge success/cancellation return to localhost, with live-key and production guards.

## September 19 — Focused code-quality maintenance

- [x] Visible account-startup failure with Retry; preserve drafts and wait for identity before generating.
- [x] Ignore stale allowance replies and suspend hidden Play refreshes.
- [x] Account history in 50-record cursor pages, with stable timestamp/ID ordering and recoverable failures.
- [x] Defer Play until first visit; preserve drafts and results across later navigation.
- [x] Consistent bounded client requests and useful errors; retain paid-action and clap retry IDs.
- [x] Shared bounded body reader; prompt oversized rejection and intact Stripe signature bytes.
- [x] Unit/integration, desktop/mobile, production-build and read-only hosted query checks.
- [ ] Lance's local acceptance. Production deployment is separate.
- [x] Lance authorized push/deployment after the fresh smoke pass; `447a08e` deployed with live route, browser, share-preview and access-boundary checks. See hosted rollout evidence.

## Local visual trial — white emoji tiles

- [x] Replaced the charcoal-tile experiment with white crowd tiles, dark labels and gray borders. The page now trials a subtle pale-blue mesh fading to white; existing fonts/layout and avocado accents retained.
- [x] Saved-event and Crowd Impact panels use white/cool-gray surfaces instead of pale green; saturated green controls and score bar retained. Four desktop/mobile scoring checks passed.
- [x] Homepage follow-up: trial Gallery lavender on the event card and blue-green on Crowd Impact, with readable darker secondary text. Other pages retain neutral score panels.
- [x] Superseding homepage baseline: warm near-white background, lavender event, white score/emoji/input surfaces, existing green controls, self-hosted Inter and Source Serif 4 italic. Scoped to Play for review before image exploration; checks, desktop/mobile replay tests and build pass.
- [ ] Lance's review of this local styling trial; no push or deployment requested.
- [x] Applied selected image Option 1 across page backgrounds, controls, event panels, navigation and dialogs. Preserved current typography/layout and Gallery pastel variety; darkened secondary copy. 56 unit tests, 24 desktop/mobile browser tests and production build pass. Local review only.
- [x] Readability pass: enlarged navigation, supporting copy, controls and score explanations; stronger secondary-text contrast. Kept compact crowd labels, font families, headings and all copy. 56 unit tests, 30 desktop/mobile tests and build pass; desktop/390px visual review passed. Local only.

## September 19 — Site-wide copy cleanup

- [x] Inventoried 15 review areas across every app page, modal and important state in `docs/COPY-REVIEW.md`.
- [x] Removed repeated slogans, instructions and marketing notes; retained actionable feedback, private/public sharing context and payment terms.
- [x] Preserved visual direction, game logic, history, scoring and accessible labels/status.
- [x] 56 unit/integration tests, all 82 desktop/mobile cases across initial/targeted runs, production build and local visual review pass.
- [ ] Lance's review of the cleaned copy; local changes have not been committed, pushed or deployed.

- [x] Lance accepted the current visual/copy baseline and authorized commit, push and production deployment before the next spacing/navigation pass.

## September 19 — Spacing and navigation

- [x] Approved baseline committed, pushed and deployed as `b33a2c0`; production acceptance passed.
- [x] Reviewed the 15 areas using Product Design audit and current captures.
- [x] Improved dialog spacing, close targets, form grouping and payment action hierarchy.
- [x] Grouped collection destinations, ranking/refresh controls and matching top/bottom pagers.
- [x] 56 unit tests, 82 browser tests, 10-case navigation follow-up, build and 320px checks pass.
- [x] Lance authorized release of the spacing/navigation pass with reaction highlighting.
- [x] Shared full grids highlight intensity 3 and 4 using existing scoring weights; saved crowds work without extra generation.
- [x] Final combined validation: 56 unit tests, 82 desktop/mobile tests, build and saved-crowd visual checks pass. Release evidence: HOSTED-ROLLOUT.md.

## September 19 — Slower replay and missing-crowd dev error

- [x] Full-grid ripple takes roughly 2.4 seconds, starts when the grid enters view, and plays for new runs, History (including reopening the same crowd), Gallery, Leaderboard and public shares.
- [x] Reduced motion remains immediate; saved replay makes no generation call. The last-free-run offer waits until after the visible ripple.
- [x] Avoided Next's development RSC timing error on missing shares while preserving 404/noindex and the existing message.
- [x] Lint/types, 56 unit tests, all 84 browser cases across full/focused runs, build, local production 404 and actual review-tab checks pass.
- [x] Lance accepted this pass and authorized commit, push and deployment with the subsequent crowd-transition refinements.

## September 19 — White cards and continuous crowd transitions

- [x] Removed intensity-based card shading/borders; scoring and person intensity details remain intact.
- [x] History transitions use the displayed crowd as their starting faces. Gallery/Leaderboard retain the prior crowd across next/previous, browser Back, list browsing and refresh within the collection.
- [x] Retained the slower ripple, visibility trigger and reduced-motion support. Neutral starting faces are used when there is no previous crowd.
- [x] Lint/types, 56 unit tests, 36 relevant desktop/mobile tests, production build and actual Leaderboard check pass; no paid model calls.
- [x] Lance authorized the combined slower-reveal, 404, white-card and grouping-toggle release. Deployment evidence: HOSTED-ROLLOUT.md.
- [x] People order / Group reactions now settle the current faces before moving cards, preventing CSS reveal restarts. New results and History selections still reveal. Lint/types, 56 unit tests, 34 relevant browser cases across initial/focused runs, build and actual toggle checks pass. Local only.

## September 19 — Missing-crowd and site chrome cleanup

- [x] Removed the missing-crowd dashed outline and supporting sentence; CTA reads “Create your own 100 reactions,” with more space below the heading.
- [x] Removed shared header/footer divider rules and all three footer disclaimer sentences; credit links remain and align to the right.
- [x] Lint/types, 56 unit tests, desktop/mobile missing-crowd regression, production build and in-app visual review pass. Local changes only; not committed or deployed.

## September 19 - Modal polish

- [x] Bold modal headings, pale-green close-button hover, and inline optional report label.
- [x] Lint/types, 56 unit tests, six desktop/mobile sharing/report checks and production build pass. Local only.

## September 19 - Purchase notices

- [x] Cancelled checkouts show only an X dismissal; purchase verification actions remain for other return states.
- [x] X dismissal matches modal controls, with an accessible label and pale-green hover. Lint/types, 56 unit tests, eight desktop/mobile payment cases and build pass. Local only.

- [x] Follow-up: all X hover backgrounds now use light gray (#e8e8e5), including green purchase notices.

## September 19 - Moderation notice

- [x] Blocked-event notices omit the repeated event and retry button, preserve the guidance, use regular-weight text and an accessible X dismissal with gray hover.
- [x] Draft is retained after dismissal; other generation errors retain recovery actions. Lint/types, 56 unit tests, 20 desktop/mobile browser cases and build pass. Local only.

- [x] Homepage placeholder now reads “Create an event that’ll get this crowd reacting.” in lighter gray; actual input and example buttons are unchanged. Local browser verification and two desktop/mobile basic-play checks pass.

## September 19 - History review

- [x] Bold “Your past 100 reactions” heading, gray close hover, concise import confirmation, compact Reaction score, and outlined See it control with separate emoji-row spacing.
- [x] Removed automatic Desktop backups, route, writer and obsolete tests/mocks. Browser/account storage and existing files are preserved. Local curator reads an explicitly selected shared result instead.
- [x] Saved cards wait for account readiness before replay. Lint/types, 54 unit tests, 82 browser cases across full/focused runs, production build and desktop/mobile visual checks pass. Local only.

- [x] History follow-up: heading is “Your Past Reactions”; removed See it and centered the bottom emoji row. Entire cards remain accessible buttons.

- [x] Sentence-case “Your past reactions” heading and simplified “Continue” code-verification button. Six desktop/mobile account checks pass. Local only.

- [x] Email entry uses “Continue with email” and “Access your saved reactions and remaining runs on any device.” Initial focus goes to email; standard X/focus styling is retained. Checks, six account browser cases and build pass. Local only.

## September 19 - Consistent three-run purchase flow

- [x] Hosted signed-in and anonymous visitors see the same three-run offer after the last free result's ripple when no paid runs remain. Further attempts, server quota rejection and More runs open that offer.
- [x] Get 100 more runs opens Checkout for signed-in visitors; anonymous visitors verify email and continue automatically. Closing sign-in cancels that intent; ordinary sign-in never initiates a purchase. Failed checkout remains retryable with the same request ID.
- [x] Unlimited local mode and Stripe sandbox preview remain separate. Lint/types, 54 unit tests, 36 desktop/mobile account/payment/limit checks, preview capture and production build pass. No real payment, email or model calls; local only.

- [x] Three-run modal polish: removed clap, shortened supporting copy, displayed $10 with half-size USD, consolidated the pack description, and spaced actions with “Back to My Reactions.” Checks, 30 desktop/mobile payment/limit cases, build and screenshot review pass. Local only.

- [x] Named homepage navigation “My Reactions” and aligned Gallery/Leaderboard return links to “Back to My Reactions.” Existing purchase-modal label matches; ordinary headings remain sentence case. Eighteen desktop/mobile gallery/navigation/quality checks pass. Local only.

- [x] Naming follow-up: restored Play in navigation and used Back to play for purchase-modal and Gallery/Leaderboard returns. History and Your past reactions remain unchanged. Forty desktop/mobile navigation/payment/limit checks pass. Local only.

## September 19 - Reviewed UI checkpoint release

- [x] Lance authorized committing, pushing and deploying the accumulated modal, history, notice and purchase-flow edits before continuing the remaining screen reviews.
- [x] Fresh combined checks: lint/types, 54 unit tests, all 98 desktop/mobile browser cases and production build pass. Hosted acceptance: docs/HOSTED-ROLLOUT.md.
- [x] Implementation 38fd330 is verified live on 100reactions.com; hosted routes, missing-share semantics and actual deployed modal/chrome content pass. No runtime errors found in the five-minute Vercel scan. Deployment evidence is recorded in HOSTED-ROLLOUT.md.

- [x] Account-modal review: pricing now matches the three-run offer ($10 with half-size USD and the consolidated pack description). Review reports and Sign out share an aligned bottom row, with Sign out right-aligned for every account. Lint/types, 54 unit tests, 22 account/purchase browser cases, responsive screenshot review and build pass. Local only.

- [x] Card-label experiment: semibold (600) role labels and a 4px downward emoji offset across the shared grid component. Actual local shared-crowd review confirms room for two-line labels and a 7px emoji-to-label gap. Local only.

- [x] Removed visible 100 people grid headings, preserving the accessible region label. Shared crowds now group Report this crowd below Share this reaction; share buttons use light-green hover throughout. Share/score placement otherwise unchanged. Local only.

- [x] Shared-page follow-up: moved Share this reaction and Report this crowd together below the grid, right-aligned. No empty action row remains above the score. Six desktop/mobile shared-link/report tests and actual local position checks pass. Local only.

- [x] Shared-page score placement: grid first, Crowd Impact immediately below, then the right-aligned share/report pair and existing Try your own event CTA. Other pages retain their score placement. Checks, 10 desktop/mobile share/scoring cases and build pass. Local only.

- [x] Shared-page Create your own reaction CTA now sits above the grid, centered horizontally and aligned vertically with the ordering toggles on wide screens. No arrow or period; narrow screens wrap without overlap. Six shared-link browser cases, checks, build and actual desktop alignment verification pass. Local only.

- [x] Shared and crowd-not-found creation buttons both read Create your own reaction, without a period. Two desktop/mobile missing-crowd navigation checks pass. Local only.

- [x] Shared actions now use one row below the scorecard: Report this crowd left, Share this reaction right. Six desktop/mobile checks and live local alignment verification pass. Local only.

- [x] Report action and modal heading both use Report this reaction. Both desktop/mobile reporting checks pass. Local only.

- [x] Scorecard heading now reads REACTION SCORE in 22px bold text; pending results use PREVIOUS REACTION SCORE. Four scoring browser checks, lint/types, 54 unit tests and build pass. Local only.

- [x] Simplified scorecards: removed strong/quiet summary labels and the divider above How is this scored. The score bar and expandable breakdown remain. Checks, four desktop/mobile scoring cases and build pass. Local only.

- [x] Shared-layout release checkpoint: all 98 desktop/mobile browser cases pass together with the latest lint/types, 54 unit tests and build. Lance authorized commit/push/deploy; hosted acceptance is tracked in HOSTED-ROLLOUT.md.

- [x] Shared-layout implementation df7f00b verified live: hosted routes, actual shared-page geometry, account styling and runtime-error scan pass. Details in HOSTED-ROLLOUT.md.

- [x] Global header uses 100 Reactions and the existing green favicon at 34px instead of the asterisk. Verified on local About; desktop/mobile checks, lint/types, 54 unit tests and build pass. Local only.

- [x] About introduction rewritten in a personal, game-focused voice with larger, darker body text; removed the separate creator heading, Play/project arrows and project divider. Local visual review, desktop/mobile About checks, lint/types, 54 unit tests and build pass. Local only.

- [x] About CTA now reads Play 100 Reactions and is centered below the copy. All four project URLs return HTTP 200; direct Trolley navigation works, while the in-app browser did not open the target-blank click. External link behavior retained. Local only.

- [x] Gallery overview and Leaderboard use centered page titles matching About typography; destination links sit below, with event-first Gallery details and shared pages preserved. Local visual checks, 16 desktop/mobile collection/share checks, lint/types, 54 unit tests and build pass. Local only.

- [x] Leaderboard removes Browse Gallery/Back to play and moves its single Share this reaction action into the sorting card, replacing Refresh ranking. Desktop/mobile navigation and current-entry share previews, checks and build pass. Local only.

- [x] Leaderboard navigation uses disabled-at-boundary triangle controls beside the scenario, with rank alone centered in the top controls on desktop. Removed both the old top pager and bottom pager on Leaderboard; Gallery navigation retained. Checks, ten desktop/mobile cases and build pass. Local only.

- [x] Rank uses a light 64px circular badge with adjacent 48px touch-target arrows in the top card; removed scenario-side arrows. Two-digit ranks and end boundaries verified on desktop/mobile. Number optically centered 2px upward after local visual review. Local only.

- [x] Leaderboard control panel spans the full grid width; reaction score sits directly below the grid using the existing placement option. Live geometry, 16 desktop/mobile checks, lint/types, 54 unit tests and build pass. Local only.

- [x] Leaderboard scenario card contains only the event; claps and score remain in their dedicated sections. Live DOM, 12 desktop/mobile cases, checks and build pass. Local only.

- [x] Leaderboard scenario aligns left at its existing desktop width, with a compact, equal-height clap card beside it. Clap heading/meter removed from compact display; cards stack on smaller screens. Live visual alignment, 12 desktop/mobile collection tests, checks and build pass. Local only.

- [x] Leaderboard/About release checkpoint: combined suite has 100 desktop/mobile cases; 98 passed initially, and the two stale scenario-metadata assertions pass after updating to the compact clap total (all four scoring cases rerun). Latest lint/types, 54 unit tests and build pass. Commit/push/production rollout authorized.

- [x] Leaderboard/About implementation 7f70b3c verified Ready on Vercel and live. Follow-up fixes the retained mouse-focus card tooltip globally while preserving keyboard focus; 24 relevant browser checks, unit/type/lint checks and build pass. Included in the authorized release checkpoint.

- [x] Gallery overview removes Explore the Leaderboard, the divider, crowd count and Picked by Lance notes. Heading now leads directly into unchanged cards. Local browser verified; checks, 12 browser cases and build pass. Local only.

- [x] Gallery cards remove numbering, arrows, divider and Open crowd; show 20 role-labelled emojis, +80 more, compact score and a green clap-count circle. Whole card remains clickable. Local desktop/mobile checks and build pass.
- [x] Standardized the metric as Reaction score across Gallery, History, scorecards and both image export paths, retaining uppercase scorecard headings and compact score formatting. Local only.

- [x] Simplified shared person modal: retained emoji, role, meaning, profile and navigation; removed repeated event/intensity and added exact matching-reaction count excluding the selected person. Live local review, 14 browser cases, check and build pass. Local only.

- [x] Person name moved to the close-button header row with existing typography; emoji followed directly by its meaning. Local visual review and six desktop/mobile person checks pass.

- [x] Person modal heading centered across the modal using balanced side columns, with the close button on the right and wrapping room for long labels. Existing font retained; local visual review and diff check pass.

- [x] Tightened space above/below the person-modal emoji without changing its size; live local visual review and diff check pass.

- [x] Group reactions now sorts categories by descending person count, retaining category order for ties and roster order within groups. 55 unit tests, desktop/mobile grouping checks and build pass. Local only.

- [x] Simplified sharing modal to the complete scenario, ten labelled reactions, a one-line visibility notice, Copy link and native Share. Removed download and redundant preview notes; selectable link appears only on clipboard failure. Local check/build and affected desktop/mobile flows pass.

- [x] Sharing modal now previews all 100 exact saved reactions with role labels and full scenario text in a compact scrollable grid; public social previews remain ten reactions. Desktop/mobile checks and build pass. Local only.

- [x] Homepage score moved below grid; hero subheading, local developer row/payment-preview button, extra Leaderboard shortcut and duplicate event card removed. History and Share join view toggles in one desktop toolbar, wrapping on mobile. Live visual alignment, affected browser flows, check and build pass. Local only.

- [x] Replaced the three homepage examples with a vertical reel of 16 playful ideas. Arrows, keyboard and vertical swipes browse without changing the draft; Try this idea fills and focuses the textbox. Desktop/mobile visual checks, 12 browser cases, lint/types, 55 unit tests and build pass. Local only.

- [x] Homepage composer and inspiration sit side by side on wide screens. Reel displays complete scenarios; Need some inspiration? and Add to text box clarify its purpose. All 16 choices verified on desktop/mobile with no generation calls. Local only.

- [x] Full-width, fixed-height composer with an attached inspiration tab. Tray overlays the grid without moving it and closes on selection, tab toggle or Escape; sample draft preserved. Local only.

- [x] Inspiration tab centered and attached to the drawer’s bottom edge; panel unfolds above it with no gap. Composer bottom corners transition to square while open and restore on close. Desktop/mobile checks and build pass. Local only.

- [x] Open inspiration drawer softly blurs the homepage grid and disables grid hover, pointer and keyboard interactions; closing restores them. Local only.

- [x] Inspiration Add to text box button centered beneath the ideas after local visual comparison. Local screenshot and diff check verified.

- [x] Removed faded next-scenario preview from inspiration, keeping one complete scenario, vertical motion, arrows and centered action. Desktop/mobile reel checks pass. Local only.

- [x] Slowed idea reel transition to 450ms and moved the centered action 10px closer. Removed excess mobile minimum height; scenarios wrap naturally. Desktop/mobile reel checks pass. Local only.

- [x] Homepage release checkpoint: reviewed accumulated layout/inspiration changes; lint/types, 55 unit tests, all 106 desktop/mobile browser tests and production build pass. Commit, push and deployment authorized.

- [x] Scoring explanation moved to the bottom footnote, replacing the version note; redundant strong/quiet sentence removed. Footnote uses full card width. Four relevant desktop/mobile browser cases and diff check pass. Local only.

- [x] Sharing now lives in the always-visible score panel on Play, Gallery details, Leaderboard and public shared reactions, with solid green styling matching History. Homepage History aligns to the grid right edge. Desktop/mobile visual review, 106 browser cases, lint/types, 55 unit tests and build pass. Local only.

- [x] Score-panel sharing release reviewed for commit/push/deploy. Footer shortened to Powered by Jev; verified official link destinations and retained new-tab attributes. Prior full checks pass; final footer change is text-only.

- [x] Grid hover previews now require a fine pointer with hover support, preventing touch-device flashes before person modals. Keyboard focus previews remain. Phone/tablet touch emulation and desktop interaction checks pass. Local only.

- [x] Spotlight supports ten pins, using one shared cap for selection, counter and stored-pin parsing. Existing pins preserved. Desktop/mobile reload and eleventh-pin rejection checks, lint/types, unit tests and build pass. Local only.

- [x] Run status uses free-runs-left, paid-runs-left or No runs left copy; More runs is hidden while either balance is positive. Offer dismissal says Keep exploring. Relevant desktop/mobile flow checks, lint/types, unit tests and build pass. Local only.

- [x] Added the Everyday People JSON catalog and crowd ID/version on results. Legacy history/gallery/shares resolve to the original roster without changing reactions or links; compact labels appear throughout the result and sharing views. 57 unit tests, 106 browser cases plus 18 final sharing/gallery checks, lint/types and build pass. Local only; social preview image unchanged.

- [x] Homepage crowd badge is now a yellow native dropdown with a down arrow, 44px touch target and disabled choices at the same level: Prominent U.S. presidents, Historical game changers and Pop culture icons. Everyday People remains the sole enabled roster. Local only.

- [x] Everyday People release checkpoint: reviewed final changes; 57 unit tests, 106 desktop/mobile cases, lint/types and build pass. Commit, push and production deployment authorized.

- [x] Score-challenge sharing: same card composition/font/emoji assets in modal and social PNG, six deterministic contrasting saved reactions, full scenario, score, crowd and aligned full-crowd link footer. Public page exposes Try to beat [score], retained as a display-only Play target. Perfect scores use match. Removed visibility note and added a light rounded preview border. 57 unit tests, 106 browser cases, final four sharing/long-event checks and build pass. Local only.

- [x] Famous people test enabled: four characters, 25 illustrated reactions each, larger responsive cards, crowd-aware generation/scoring/history/pins/sharing/collections. Six live runs and offline checks pass. See docs/FAMOUS-PEOPLE.md. Hosted crowd-reservation migration applied and verified during the authorized release.
- [x] Illustrated crowd release checks: 69 unit/integration tests, 134 desktop/mobile browser cases, lint/types and production build pass. Includes homepage tagline, About introduction and global social footer. Production deployment verification is recorded in docs/HOSTED-ROLLOUT.md.

- [x] Famous people expanded to v2 with all 17 supplied characters and 425 exact PNGs; v1 four-person snapshots remain valid. Current roster selection, history, collections, scoring and sharing verified on desktop/mobile. Fictional characters remains disabled. See docs/FAMOUS-PEOPLE.md.
- [x] About shows eight small expressive portraits in two centered rows of four, retaining the existing responsive sizes and light frames. Desktop and phone layouts reviewed; no image regeneration.
- [x] Famous people is the homepage default. Missing crowd identity in older snapshots still resolves to Everyday people v1; explicit crowd links and saved results retain their original selection.

## September 23 — Isolated ten-run allowance release

- [x] Prepare only the allowance, copy, migration and associated tests from production commit c9adb2d.
- [x] Preserve production Everyday people v1 (100 emojis) and Famous people v2 (17 illustrated characters).
- [x] Validate the isolated release: 78 unit tests, 30 desktop/mobile quota/payment cases, production build and hosted SQL assertions pass. Hosted migration dry run lists only 202609230001_ten_free_runs.
- [ ] Authorized rollout: publish the app, apply migration 202609230001_ten_free_runs, then verify the live allowance and unchanged crowds. Deployment evidence goes in work/ten-free-production-verification.json.
