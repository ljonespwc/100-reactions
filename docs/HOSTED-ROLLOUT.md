# Hosted rollout — September 18–19, 2026

## September 23 — Isolated ten-run allowance

Lance authorized release from production commit c9adb2d with only the lifetime free allowance increased from three to ten, matching copy and tests. Everyday people v1 retains its 100 emoji people; Famous people v2 retains its 17 illustrated people. Unreleased illustrated Everyday people work remains in the original checkout and is excluded.

Checks: 78 unit tests, 30 desktop/mobile quota and purchase cases, production build and hosted SQL assertions pass. The linked database dry run lists only migration 202609230001_ten_free_runs. Existing usage and paid credits are preserved. The app accepts both the previous and new database allowance during rollout. Publish the app first, apply the migration, then verify the live allowance and crowd assets without paid generation calls. Deployment evidence is recorded in work/ten-free-production-verification.json.

## September 20 — Front-row reveal and green history button

Authorized for commit, push and production deployment: pinned faces reuse the reaction reveal with a 90ms stagger and independent viewport trigger; Your history returns to established green styling. No database, environment or dependency changes. Local lint/types, 77 unit/integration tests, 50 mocked browser cases, production build and visual layout review passed. Production acceptance follows the Git-triggered deployment and checks the exact commit, production aliases and rendered history styling.

## September 20 — Expanded picker, full leaderboard browsing and composer release

Application commit `d2f19c380d4b86d256c4bdddc046037bc71c6fc8` is READY on `dpl_5JkU6sxExr7KPMzvxK3J2dwnJPS6`, with apex/www production aliases attached. Both ranking APIs returned the new bounded-page contract successfully; production currently has zero public player entries, so populated rank links/batch boundaries remain verified by local desktop/mobile and isolated PostgreSQL tests, not claimed as exercised against live entries. Homepage, About and Leaderboard return 200 and preload Inter. Actual production browser inspection confirms the empty leaderboard loads normally and header font/logo/nav rectangles remain identical between Leaderboard and Play. No production fixtures, generation calls, emails or payments were created. Evidence: `work/polish-release-hosted.log`. Both migrations are applied and synchronized.

The local leaderboard invitation polish uses 48 curated avatar choices and canvas-confetti for the success burst. Migrations `202609200002_player_avatars.sql` and `202609200003_leaderboard_pages.sql` were applied to linked Supabase before the authorized release; the migration list is synchronized. The first broadens avatar checks without changing stored identities; the second adds a service-only four-argument ranking RPC returning the batch containing a selected entry, absolute offset, total and adjacent batch IDs. It retains the three-argument RPC unchanged for the currently deployed app and rollbacks. No data backfill or environment changes. Both migrations passed isolated PostgreSQL checks. This release also moves the completed scenario into the yellow result panel, clears the input after history restoration or successful generation while preserving a newer draft, clarifies older-result eligibility, and stabilizes header typography and positioning. Lint/types, 64 unit tests, all 128 desktop/mobile cases and the production build passed. Commit/push/deploy is authorized; production acceptance follows the Git-triggered deployment. Hosted acceptance should verify a submitted-entry link, its absolute rank, navigation across a batch boundary where data permits, both sort orders, and removal/report exclusion.

## September 20 — Player leaderboard and modal release

Production acceptance: application commit `d04bce4` is READY on deployment `dpl_GNnMYYzChf9EFmAz5a92Bc2rip9x`, with apex/www aliases attached. Temporary production fixtures verified guest ownership and explicit entry, account preferences in a second session, server score/crowd metadata, retry-safe entry/claps, public shared page/PNG, score ranking, anonymous/authenticated database-role denial, anonymous removal rejection, reporting, takedown exclusion and ordinary removal preserving shared links. All fixture runs, entries, claps, shares, reports and accounts were removed. Actual in-app production person dialog confirmed the 180ms global transition. No email, Jev generation or payment calls; moderation ran as part of explicit publication. Evidence: `work/release-hosted.log`. Owner removal authorization/confirmation is covered by automated route/browser and SQL checks; production fixture removal states were exercised using scoped administrative updates, not the owner's session.

Authorized for commit, push and production deployment. This release adds opt-in player entries independently of Gallery, private account display-name/avatar preferences, and server-verified run ownership. It also includes the yellow compact homepage result bar, unboxed view/history controls, smaller history crowd badges, and the approved 180ms transition across all native app modals. No new environment variables or provider credentials are needed. Keep the existing `APP_OWNER_ID` for removal/report administration.

Migration `202609200001_leaderboard` was applied to linked Supabase on September 20 before the app push. It adds three RLS-protected, service-only tables and entry/ranking/clap RPCs; existing runs, histories, Gallery entries, votes and payment data are untouched. Pre-push checks: lint/types, 62 unit tests, 124 desktop/mobile browser cases, isolated PostgreSQL security/behavior checks and production build passed. Production acceptance must check guest entry, account preferences, ranking, public preview and access boundaries after deployment. New profiles/entries are not visible to anonymous/authenticated database roles directly.

Existing public-share reports now also hide linked leaderboard entries. Ordinary Remove from leaderboard only sets a visibility timestamp; restoring it is an explicit operator action, not a player retry. No old results are auto-published. The old curated Gallery remains available independently. Evidence and local checks: `docs/VALIDATION.md`. If scoring weights change later, rescore stored leaderboard results and update their scoring version before deploying the new weights.

## Current release

September 19 code-quality maintenance: `447a08e` is deployed and verified on `dpl_TZ3ABYMaJbtEMmwXQEi6i5r2U2uh`, with apex/www aliases attached. Includes account-startup recovery, stale-allowance protection, 50-record history pages, deferred Play mounting, consistent client request failures and a shared bounded body reader. No migration or provider configuration changes were needed.

Pre-deploy: 56 unit/integration tests, 82 desktop/mobile checks and production build passed; a fresh 18-check smoke pass also passed. Post-deploy: homepage/About/Gallery/Leaderboard returned 200; the browser confirmed About has no hidden composer and Play mounts all 100 people. Gallery returned four complete crowds. Anonymous history/admin reads returned 401/403; sandbox checkout returned 404. The existing public share retained its page, social metadata and 1200×630 PNG; www redirected to the apex. The new deployment's error/fatal log scan returned no entries. No paid generation, real payment, email or private-data mutation was used for these checks. Signed-in pagination was tested with mocks and a read-only Supabase query before deployment, not a new production login. A documentation-only follow-up records this acceptance.

Personal share links shipped September 19 in `9db1e61`, verified on production deployment `dpl_6gimsLnzUtPGAF4xUXTCdSH8vvTT`. Applied `202609190003_shares`; direct anonymous table reads were denied (42501). A real Copy link action on the already-public park campaign created https://100reactions.com/s/c07a50b06ca3b002f8d935a55db106a9. Independent unauthenticated requests verified HTTP 200, crawler metadata, noindex and the 1200×630 PNG. Supabase read-back matched all 100 curated reactions and the exact served PNG, without private run/account fields. The public viewer's person card opened correctly. The preview uses the original native emojis; no alternate artwork remains. Error-log query for the new deployment returned no error logs. No paid generation or social send was used for this acceptance. Third-party platform cropping/unfurls and native share-sheet delivery remain platform-dependent.

**Live at https://100reactions.com.** The owner explicitly approved the live webhook and public DNS change. Apex HTTPS returns 200; www redirects to the apex with 308 and valid TLS. Generation is enabled in Production; Preview remains paused. The three-run IP/account allowance, 500-character event limit, and global 10,000-run UTC daily cap (raised from 100 on Lance’s explicit approval) are active.

The production owner signed in using a real Resend-delivered six-digit email code. Live Stripe Checkout displayed the correct one-time USD 10.00 / 100-run pack; it was cancelled without payment. Webhook `we_1UHHi33RMDElG6PYF0PjA2GH` is active for the four events below, with its signing secret stored as a Vercel Production Secret. Unsigned public webhook requests return HTTP 400. A real-money payment has not been made; fulfillment/refunds were exercised in Stripe test mode.

One real hosted Jev run completed with all 100 reactions (community-garden event, Crowd Impact 36). Supabase contained exactly one charged completed run and one identical private history entry. Refresh and History → See It restored the full crowd without another run; the owner had two free runs left at that check. Desktop and mobile account/result layouts were inspected.

GoDaddy apex A records: `216.150.1.1`, `216.150.16.1`. www CNAME: `7fa8c4c50ce6b0a1.vercel-dns-016.com`. Existing nameservers and unrelated DNS records were preserved. Deployment URLs remain Vercel-protected; the custom domain is public.

The actual Vercel deployment passed `check-hosted.ts` with independent Supabase sessions and temporary fixture cleanup. Three requests carrying different spoofed forwarding headers shared one durable rate-limit identity at the real Vercel edge. A paused-generation request was rejected before provider startup. Initial committed hosted release: `2584ea8`; subsequent environment redeploy enabled generation at `dpl_GVQ33io68DqBCyV4MBuWKJ8gKnAC`.

The checklist below records completed provisioning. Historical test observations remain in VALIDATION.md; this document describes the active setup.

Authorized sequence: protected hosting and database → accounts/durable safeguards/history → email verification → Stripe → 100reactions.com. Existing local history and backups remain intact. No marketing sends or new Resend segment.

- [x] Create Supabase `100-reactions`, Micro, us-west-1, in ljonespwc's Pro organization (ref `vxtrwkdgzdhsbzhajgdk`).
- [x] Create/link Vercel `100-reactions` in Lance's projects. Deployment protection is enabled.
- [x] Connect `ljonespwc/100-reactions` to Vercel after Lance selected the repo in the existing GitHub installation.
- [x] Provision backend server environment and verify read-back without exposing values; Production generation is enabled and Preview remains paused.
- [x] Apply migrations `202609190001_hosted` and `202609190002_payments`: private history, atomic quotas, curated Gallery/claps, auth throttles, and paid ledger.
- [x] Build six-digit email-only modal inspired by Trolley, plus returning sign-in and sign-out.
- [x] Configure Resend SMTP with existing verified send.sweatreceipts.com and verify real email-code sign-in. Configure 10-minute expiry, 60-second resend spacing, and bounded attempts/sends.
- [x] Verify private cross-browser history and account isolation with real Supabase sessions; browser tests cover explicit import, sign-out, anonymous history, and sharing.
- [x] Verify durable quota races, retries, failure accounting, clap caps, auth attempt limits, and purchase/refund idempotency against real Supabase in rolled-back SQL tests. Verify trusted-IP normalization and origin rejection in unit tests.
- [x] Verify Vercel edge/header behavior and complete hosted generation acceptance (one paid crowd run).
- [x] Deploy protected hosting and verify rendered desktop/mobile flow; final domain checked publicly.
- [x] Connect real Stripe test Checkout for **USD 10.00 / 100 full-crowd runs** through the local hosted app. Verify declined card, successful browser payment, signed webhook, exactly 100 credits, duplicate notifications, full test refund and out-of-order success after refund.
- [x] Configure live Stripe with verified account/products/webhook setup and inspect the live Checkout price without paying.
- [x] Connect apex and www domain using Vercel's actual DNS requirements; verify TLS and canonical redirects.
- [x] Complete public-launch acceptance, enable production generation and production-only indexing.
- [x] Commit/push code, migrations, setup instructions, and validation evidence; GitHub auto-deployment verified.

Secrets remain in ignored owner-only files/provider environments. At provisioning, Supabase compute was quoted at approximately US$10/month for Micro; shared organization credits apply at organization level. Resend’s provisioning snapshot showed 4/3,000 transactional emails for that month and 0/100 for that day before the acceptance emails, 3/3 marketing segments, and 1/3 verified domains. Login emails require no segment. Keep email sends bounded; no plan upgrade requested.

## Provider state

- Vercel project `prj_zetvJex9iitA1xY7dlSZJ1EXpDzb`, scope `lances-projects-6d1c03d4`, Node 24, sfo1. GitHub main deploys to the public apex and www domain; deployment URLs require Vercel authentication. Commit `957aa99` completed the initial domain launch and indexing checks.
- Supabase `vxtrwkdgzdhsbzhajgdk`, us-west-1, Micro. App tables have RLS and service-role-only access; browser clients use app routes. `SUPABASE_SERVICE_ROLE_KEY`, `APP_SECRET`, and `TYPESAFE_API_KEY` stay server-side.
- Real Resend-delivered codes verified against the local hosted app and public domain. Original file-mode app remains on port 3100. The sending identity is `100reactions@send.sweatreceipts.com`; no new marketing segment was created.
- Stripe account `acct_1TLyvN3RMDElG6PY`: explicitly approved restricted key `100 Reactions` created after email verification and saved directly as Vercel Production Secret `STRIPE_SECRET_KEY`. Product `prod_VHrAbEa5756cBU`, one-time USD 10.00 price `price_1UHHRv3RMDElG6PYOkUlp1dN`; production `STRIPE_PRICE_ID` saved. Live webhook `we_1UHHi33RMDElG6PYF0PjA2GH` is active and its signing secret is stored as Vercel Production Secret `STRIPE_WEBHOOK_SECRET`. Live price/cancellation and test-mode payment/refund acceptance passed.
- Stripe test product `prod_VHrES6yYNZdSww`, price `price_1UHHWC3RMDElG6PYnyWRDVGb`. Existing test-mode key is stored in Vercel Development and ignored owner-only `.env.hosted.local`, separate from the restricted production key. Stripe CLI forwarded signed test events to local port 3101 during acceptance; the temporary listener and hosted dev server were stopped afterward. Test purchase was fully refunded in test mode; no real money moved and its credits are revoked.
- One real full-crowd Jev call was used during hosted rollout acceptance. Automated browser tests intercept `/api/react`.

## Run and verify

Use `.env.example` for environment names; keep `.env.hosted.local` ignored and owner-only. Do not replace `.env.local`, which preserves the original local preview. Load hosted variables into a child process before starting Next on port 3101; do not pass Node's `--env-file` through Next's worker `NODE_OPTIONS`. `APP_BACKEND=supabase` uses `.next-hosted` only in development.

`npm run check:hosted` targets the local hosted server, or an explicitly allowed `CHECK_HOSTED_URL`. It creates temporary test-only Supabase users without sending email, checks private history across independent sessions and concurrent quota reservations, and removes its own user/run fixtures. An optional `VERCEL_AUTOMATION_BYPASS_SECRET` supports protected-deployment acceptance. `supabase/tests/hosted.sql` performs transactional checks and rolls back. `npm run gallery:publish` is an explicit publication action for the local curated collection.

For future reprovisioning, keep generation paused until acceptance. The active webhook uses four Stripe events at `/api/stripe/webhook`: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`, and `charge.dispute.created`. Validate successful test Checkout, duplicate delivery, cancellation/decline, and revoked credits before enabling paid public use.

For explicit test-only payment acceptance, complete a Checkout with a Stripe test card while the CLI listener is forwarding events. Run `node --env-file=.env.hosted.local --import tsx scripts/check-stripe-purchase.ts cs_test_...`. This replays signed HTTP events and **fully refunds that specific test purchase**. It rejects live keys/sessions. Production credentials cannot run this test.

## Packaging correction

The first protected CLI upload accidentally included ignored local testing files. It was deleted before custom-domain publication. Added `.vercelignore`, checked a clean dry-run, and inspected the replacement provider source manifest: zero local stores, environment files, scratch files, or development output. Git ignore rules alone are not the CLI deployment exclusion policy. Recheck the upload manifest when deployment inputs change.

## Moderation/report rollout — September 19

Deployed in `d21f18e`: OpenAI moderation before generation/publication; server-built preview pixels; anonymous reporting; owner-only review/removal. Migration `202609190004_moderation` is applied. `OPENAI_API_KEY` and `APP_OWNER_ID` are configured in all Vercel environments. The single pre-existing hosted share passed moderation and its image was rebuilt from trusted palette assets. Old image copies held by third parties may persist. No Stripe, Resend, quota or ranking settings changed. Production API acceptance passed on `dpl_GoKF2odvXiJGXGYG4USGKZqKcbqL` (`100-reactions-ljy3pybb2-lances-projects-6d1c03d4.vercel.app`), aliased to 100reactions.com. A temporary public fixture verified contextual blocking, server-rendered 1200×630 PNG with no-store, persisted report, anonymous admin read/write denial, disabled page/image 404, and blocked republication. Fixture records were removed. No Jev calls or payment/email operations. The owner endpoint was tested with real fixture sessions in the isolated local hosted server; production owner configuration targets the existing verified owner.

The first hosted PNG visual check exposed missing system text fonts on Vercel. The follow-up renderer uses Next.js ImageResponse with its bundled text font and preserves the same fixed emoji assets. API acceptance and final image acceptance are recorded separately.

Final image acceptance: `1b993bf` on `dpl_WfExo39Tv3MHB4AsARb1VKmdPQWj` (`100-reactions-lwfhqpoca-lances-projects-6d1c03d4.vercel.app`) passed the full live share/report/removal check again. The PNG generated on Vercel was visually inspected: event, branding, score and role labels are readable; original emoji artwork is preserved. No system font dependency remains. Follow-up documentation-only commits do not change this tested implementation.

## Approved branding/copy release — September 19

Lance approved the theme, typography and copy checkpoint. `b33a2c0` was
pushed to main; GitHub's Vercel check succeeded. Production deployment
`dpl_GCmgnfZoHupjgJVVix4VGWrBej1t` is Ready and aliased to apex/www.
Read-only checks passed for Play, Gallery, Leaderboard, About, hosted account
and Gallery APIs, the existing park share and Inter font. The actual production
homepage was inspected. Runtime-error query found none. No provider settings,
billing, schema or credential changes.

Subsequent spacing/navigation work was a separate local pass, now authorized
for the following release. See SPACING-NAVIGATION-REVIEW.md.

## Spacing, navigation and intensity release — September 19

Lance authorized commit, push and production deployment of the combined pass.
Modal spacing and collection navigation are improved; full crowd grids add
lavender emphasis for strong/intense reactions using existing scoring weights.
Local validation: 56 unit tests, 82 desktop/mobile browser cases, production
build and saved-crowd visual checks pass. No schema, provider settings, paid
generation, account, payment or sharing-publication changes are involved.

Implementation `0003c0f` is live on production deployment
`dpl_5nJZLG6fNxEToctZNGnPCCRrVXxG`, Ready and aliased to apex/www.
Read-only checks returned 200 for Play, Gallery, Leaderboard, About, account
and Gallery APIs, Inter font and the existing public park crowd. The public
crowd HTML contains intensity attributes and its deployed lavender cards were
visually verified. Vercel's five-minute runtime-error scan returned none.
The following documentation-only commit records this verified release.

## Continuous crowd reveal release — September 19

Lance authorized release of the current local checkpoint: roughly 2.4-second
ripples on generation and saved-crowd selection, previous faces retained for
History and collection browsing, white cards without intensity highlighting,
and grouping toggles that rearrange cards without replaying faces. Includes
the missing-share development-profiler workaround while preserving 404/noindex.

Lint/types and 56 unit tests passed. Relevant desktop/mobile tests passed
across the documented full/focused runs, including all 100 outgoing faces,
repeated grouping toggles, History replay and missing-share navigation. The
production build and local production-mode 404 check passed. No migrations,
credentials, provider settings or paid model calls are part of this release.

Implementation `5bf9fbc` passed GitHub's Vercel check and is Ready on production
deployment `dpl_4sRezyNbyjGBri2tt54bakWxk7be`, aliased to 100reactions.com/www.
Hosted Play, Gallery, Leaderboard, About, account/Gallery APIs and the existing
public park crowd returned 200. The missing-share route returned 404 with the
expected message and noindex. Public crowd HTML no longer contains intensity
attributes. In-app browser verification retained 100 cards and zero replaying
faces after switching each grouping toggle. The five-minute Vercel runtime
error scan returned none. The following documentation-only commit records
this release; no live generation, payment, email or data mutation was tested.

## Modal, history and purchase-flow checkpoint — September 19

Lance authorized commit, push and production deployment of the current review
checkpoint. Includes missing-crowd/site-chrome cleanup, consistent modal and
notice controls, clearer History cards, removal of automatic Desktop backups,
email-entry copy, and a consistent three-run offer before email verification
and Stripe Checkout. Play/Back to play distinguish gameplay from saved history.
Existing browser/account histories and Desktop files are preserved.

Fresh combined validation: lint/types, 54 unit tests, all 98 desktop/mobile
browser cases and production build pass. Tests mock generation, email and
payment requests. No schema, environment, credential, pricing or provider
configuration changes are included. Hosted read-only acceptance follows the
Git-triggered deployment; earlier local-only notes describe their state at
that point in the review.

Implementation `38fd330` passed GitHub's Vercel check and is Ready on production
`dpl_3ivUA72etGW4shqy3fB1PJVZ5khD`. Read-only hosted checks returned 200 for
Play, Gallery, Leaderboard, About, account/Gallery APIs and the existing public
park share. Missing-share returned 404 with noindex and the revised CTA.
The actual in-app production page confirmed the empty composer placeholder,
Play navigation, Your past reactions dialog, revised $10 USD offer markup,
Back to play action and removed header/footer borders. The five-minute Vercel
runtime-error scan found none. The three-run and Checkout transitions were
covered by mocked browser tests; no live generation, code email or payment
was initiated. This documentation-only follow-up records verified acceptance.

## Shared-page layout and scorecard checkpoint — September 19

Lance authorized this next commit, push and production deployment. The account
modal uses matching $10 USD pricing and a split footer. Shared grid labels
are semibold and emojis sit 4px lower; visible 100 people headings are removed.
The public shared page places creation above the grid, scoring below it, and
report/share actions on opposite sides below scoring. The scorecard heading is
REACTION SCORE; redundant strong/quiet labels and the disclosure divider are
removed. Creation and reporting copy are consistent across their reviewed uses.

Changes are presentation-only: no schema, provider, pricing, account-flow,
scoring-algorithm or generation changes. Latest lint/types, 54 unit tests and
production build pass. Full browser-suite and hosted acceptance evidence follow.

Implementation df7f00b is Ready on production deployment
dpl_2Aku4aL1ivLpnt7vgcz7PPgFdSB5. All 98 desktop/mobile browser cases
passed in the combined run. Hosted Play, Gallery, Leaderboard, About,
account/Gallery APIs and the existing park share returned 200; missing-share
returned 404 with noindex and the revised creation label. Actual production
browser checks confirmed all 100 cards, 600-weight labels, 4px emoji offset,
centered creation action aligned with toggles, score below the grid, and
report/share aligned left/right below it. The scorecard has REACTION SCORE
and no summary row or divider. The live account modal shows matching pricing
and its split footer. The five-minute Vercel error scan found none. No live
generation, email, report submission or payment was performed. This follow-up
records verified acceptance.

## Leaderboard and About design checkpoint

Lance authorized committing, pushing and deploying the reviewed header, About copy and Leaderboard design. The header uses the green favicon and capitalized Reactions. About has personal copy, a centered Play 100 Reactions action and simplified project cards. Collection page titles are centered. Leaderboard has full-width sorting/share controls, a circular rank badge with 48px navigation targets, scenario and compact claps side by side on desktop, and scoring below the emoji grid. Responsive stacking preserves mobile usability. No schema, environment, pricing, provider or scoring-algorithm changes. The 100-case browser suite is verified across the combined run and targeted correction rerun; latest lint/types, 54 unit tests and build pass. Production acceptance follows after Git deployment.

Implementation 7f70b3c was verified Ready on production deployment dpl_FvXCn1y4ogWs2MWFANBeAE3M3hbt. Hosted Play, About, Gallery, Leaderboard, Gallery API and the existing park share all returned 200. Live browser geometry confirms the 1168px control/grid width, 940px scenario beside the 208px compact clap card, circular rank navigation, absent bottom pager, and score below the grid. Header icon/capitalization are live. The five-minute Vercel runtime-error scan found none. No generation, email or payment was initiated. During this rollout Lance requested a global stuck-tooltip fix; the follow-up changes focus-within to focus-visible styling, with 24 passing desktop/mobile feature/collection cases, existing unit/type/lint checks and a passing build.

## September 20 Gallery and person-modal checkpoint

Authorized release includes simplified Gallery cards with 20 labelled previews, compact Reaction score and clap badge; unified score terminology in previews; simplified person modals with centered names and matching-reaction counts; and largest-first reaction groups. Local checks/build and affected desktop/mobile browser cases pass (see VALIDATION.md). Push to main triggers Vercel production deployment; verify matching commit readiness and hosted pages before reporting completion.

## September 20 sharing-modal checkpoint

Authorized release simplifies sharing to full scenario text, all 100 labelled saved reactions in a responsive scrollable preview, a short link-visibility notice, Copy link and native Share. Removes image download and unused client canvas renderer; public social preview images retain ten reactions. Clipboard failure preserves a selectable link. Latest lint/types, 55 unit tests, 24 affected desktop/mobile browser checks and production build pass; Gallery and allowance sharing checks also passed during the preceding simplification pass. Push to main triggers production deployment; confirm the matching deployment and hosted modal before reporting completion.

## September 20 homepage and inspiration drawer checkpoint

Lance authorized commit, push and production deployment of the reviewed homepage. Full-width fixed-height composer, attached centered inspiration drawer with 16 complete scenarios, 450ms reel motion, centered Add to text box, and a blurred/inert grid while open. History/share moved into the view toolbar and scoring below the grid; redundant homepage notes and completed-event card removed. No provider, environment, schema, pricing or scoring-algorithm changes. All 106 desktop/mobile browser cases, 55 unit tests, lint/types and production build pass. Push to main triggers Vercel production deployment; verify matching commit readiness and actual hosted drawer before reporting completion.

### Score-panel sharing release checkpoint — September 20, 2026

Authorized checkpoint for the shared score panel: moved Share this reaction into its visible footer on all four result screens, matched the solid green primary-button treatment, aligned homepage History, simplified scoring explanations and enlarged the calculation caption. Footer now says Powered by Jev; both existing credit links retain new-tab behavior. No backend, schema, environment, quota, payment or scoring-weight changes. Lint/types, 55 unit tests, 106 desktop/mobile browser tests and production build passed; the final footer edit is text-only. Production SHA, Ready status, domain alias and live sharing placement must be verified after push.

### Everyday People and interaction polish checkpoint — September 20, 2026

Authorized release adds the JSON crowd identity foundation with Everyday People v1, legacy defaults, yellow badges on saved-result surfaces and a homepage dropdown with three disabled future crowds. Also includes ten Spotlight pins, touch hover suppression, clearer remaining-run states and Keep exploring dismissal. Existing JSONB result storage needs no migration. No environment, pricing, quota or provider configuration changes. Social preview image content remains unchanged. Final 57 unit tests, 106 desktop/mobile cases, lint/types and production build pass. Push main through the existing Git integration; verify matching deployment readiness, domain alias, the hosted selector and a legacy shared reaction before declaring completion.

### Reaction-score challenge sharing checkpoint — September 20, 2026

Authorized release replaces the sharing preview with a single composition used by the modal and social PNG: score challenge, full scenario, six contrasting saved reactions, crowd identity and domain. Uses fixed palette PNGs and bundled licensed Inter fonts. Existing public URLs render the current image from approved snapshots with removal checks retained. Public pages lead with the scenario and a compact score/beat-it button carrying a display-only target into Play. The common score panel places sharing beside its heading on the left. Includes the reviewed homepage placeholder and Gallery/Leaderboard subtitles. No schema, environment, payment, generation or scoring-weight changes. Lint/types, 57 unit tests, full 106-case browser suite and production build passed during the change; final layout follow-up passed 10 affected desktop/mobile cases and another check/build. Verify the production commit, domain alias and an existing public share including its image after the Git-triggered deployment.

### Front-row and inspiration interaction checkpoint — September 20, 2026

Authorized release names the pinned section Your front row, changes the pin button to Add to your front row, uses n/10 pinned and adds a no-pins hint. Existing pin storage and ten-person cap remain intact. Closed inspiration tabs now layer below person hover cards; the open drawer retains overlay priority and dismisses on outside click/tap without activating an inert grid card. Four pinning and four inspiration desktop/mobile cases pass; latest lint/types, 57 unit tests and production build pass. No provider calls, schema or environment changes. Push via the existing Git integration and verify production readiness and hosted drawer dismissal before reporting completion.

### Leaderboard metrics and branding checkpoint — September 20, 2026

Authorized release places Top reaction scores before Most applauded while preserving their sort handlers and default, adds the selected reaction score to the compact clap panel, hides only the Gallery header link in production, and adds the approved Say something. Rile everyone up. tagline beside a 44px face icon. No backend, storage, pricing or provider changes. Desktop/mobile sorting tests, lint/types and 57 unit tests pass; desktop/mobile presentation and both development/production navigation visibility checked. Verify the final build, Git-triggered deployment and live header/Leaderboard before reporting completion.

### Touch person-preview fix — September 20, 2026

Authorized commit/push/deploy gates focus-triggered tooltips with the same hover/fine-pointer condition as mouse previews and suppresses previews behind open person modals. Shared CSS covers every crowd surface; modal opening, focus outlines and reaction data are unchanged. Eight browser cases, lint/types, 57 unit tests and build pass. Confirm matching production deployment and hosted preview/modal behavior after push.


### Illustrated crowd rollout — September 20, 2026

Lance authorized commit, push and production deployment of Famous people and the latest homepage/About/footer changes. Migration 202609200004_crowd_runs.sql was applied before the app deployment. Local and remote migration lists match; read-only paused probes verify the new crowd columns and both reservation signatures without creating runs. The legacy Everyday people RPC signature remains compatible. Final lint/types, 69 unit/integration tests and production build pass; final browser and hosted verification follow. See [validation details](FAMOUS-PEOPLE.md).

Implementation 88446e9c022b95b131559093615a3cc1e6f819a3 is Ready on production deployment dpl_H8EJhxkHuM6HDpTMvahog2XEATUX, with 100reactions.com and www aliases verified. All 134 desktop/mobile browser cases pass. Hosted Play, About, Gallery, Leaderboard, account/Gallery APIs, and the existing public park share and social PNG return 200. All 100 portrait assets return 200 with PNG content types. Actual production browser review confirmed Famous people selection, all four neutral portraits, the homepage tagline, About introduction and global social footer. Five-minute deployment error-log scan returned no errors. No paid generation, email, payment, or publication was initiated during release verification.

### About portraits and History alignment checkpoint

Authorized release keeps Your history vertically centered beside the view toggle across phone/tablet/desktop widths, replaces the About heading with “Finally, a practical use for AI.” and uses four small supplied reaction portraits. No database or provider changes. Lint/types, 69 unit/integration tests and production build pass. All 18 relevant desktop/mobile history and quality cases pass across the initial run and the rerun after updating two old-heading expectations. Evidence: work/about-release-{check,build,e2e,rerun}.log. Verify the matching Git-triggered deployment and live layouts after push.

Implementation 9deb7c7517258283435df50d3af8b4db1cc92d9f is Ready on production deployment dpl_7Qu8c5XNYCRNcbiusWycsEUge6kL, with both production domain aliases confirmed. Actual hosted browser checks verified the heading and four loaded portrait images, plus zero vertical-center difference between the view toggle and History button at 390px. The five-minute runtime-error scan found none. No provider calls or production data changes were made during verification.

### About crowd copy checkpoint

Authorized copy-only release replaces “tell 100 fictional people” with “for a crowd of everyday people, famous people, or fictional characters” and adds “instantly” to the reaction description. Fictional characters remains disabled in the selector; this copy edit does not enable a new roster. Lint/types, 69 unit/integration tests, two desktop/mobile About navigation cases, production build and diff check pass. Evidence: work/about-copy-{check,e2e,build}.log. Deployment uses the existing main-branch Git integration; no schema, environment or provider changes.

Commit 31215205cb79343be0404caa5e989ecce3114f6c is Ready on dpl_DfFNMVUpkyHierExgD8Bc2H2KayL with production aliases confirmed. The live About page was opened and its new three-crowd sentence and “instantly roll in” wording verified. Subsequent hamburger-navigation changes are local only.

### Mobile navigation release

Lance authorized commit, push and deployment of the responsive hamburger menu. Below 761px it opens a compact navigation overlay with the existing page links and account action. It supports current-page indication, outside interaction and Escape dismissal, route/desktop resize reset, reduced motion and account-dialog focus return. Desktop navigation and the production Gallery rule are preserved. Final lint/types, 69 unit/integration tests, production build and all affected browser checks pass; detailed evidence is in VALIDATION.md. No migration, environment change or provider call is required.

Commit 900488fa3b18b10e8922319f8d0aeb59542e84d2 is Ready on production deployment dpl_7W2tycu4cj79cadghJqpmZ2XiiZQ; domain aliases are verified. The live 390px About page was refreshed to the new deployment and visually checked: menu open/close control, current About highlight, Account action and absent Gallery link. Selecting Play navigated successfully and closed the menu. Desktop navigation was present before applying the phone viewport. No paid calls or production data changes were used for acceptance.

### Famous people 17-character expansion — September 20, 2026

Authorized release imports 13 additional characters (325 unchanged PNGs) into Famous people v2. All 17 stay together, including the fictional characters, as requested. The four-person v1 roster/fingerprint remains unchanged for existing history, leaderboard entries and public shares. Current selection uses v2, and explorer state resets when roster versions change. Reaction meanings, weights and quota rules are unchanged; no schema/environment changes or paid provider calls. Includes word-boundary wrapping for long share-card names. Final lint/types, 75 unit/integration tests, 20 browser cases and production build pass. Validation and source details: [Famous people](FAMOUS-PEOPLE.md). Production readiness and aliases will be checked against the pushed commit before completion.

Implementation `8dffaebbc5f595e88335afe8d670e11d00da685c` is Ready on production deployment `dpl_AoRAYbm1kHdybs5AYJBDRrdVT4Tp`, aliased to 100reactions.com and www.100reactions.com. Live browser verification confirms all 17 Famous people, including Tom Cruise's 17-of-17 person modal. All 425 portrait URLs return HTTP 200 image/png. Home, Gallery, Leaderboard and the existing public share c07a50b06ca3b002f8d935a55db106a9 return 200; its social image remains 200 image/png. No error-level runtime logs were returned for the deployment during the verification window. No production generation or quota was consumed.

### About portrait expansion — September 20, 2026

Authorized release adds Einstein (dazzled), Dracula (embarrassed), Serena Williams (celebrating) and Santa Claus (shocked) below the original four About portraits. A centered four-column grid keeps two rows at both existing sizes: 88px desktop and 60px phone. Uses the existing supplied PNGs and frames. Desktop and 390px phone layouts were visually reviewed, with all eight images loaded and no horizontal overflow. Check, navigation browser tests and build evidence: `work/about-eight-check.log`, `work/about-eight-e2e.log`, `work/about-eight-build.log`. Verify the matching production deployment and live About page after push.

### Famous people homepage default — September 20, 2026

Authorized default change selects the current Famous people roster on a fresh homepage. The legacy fallback remains Everyday people v1, preserving older snapshots and API compatibility; explicit crowd links still select their named crowd. Browser fixtures that depend on Everyday people now select it explicitly, and the Famous people test asserts the new default. Evidence: `work/default-famous-check.log`, `work/default-famous-e2e.log`, `work/default-famous-impact-e2e.log`, `work/default-famous-build.log`. The full suite initially passed 143/144 cases; one screenshot raced the explicit crowd-selection effect, so its test now waits for the selected crowd before capture. Lance additionally authorized exactly 20 live semantic smoke scenarios after deployment; their pre-registered hypotheses, results and report are kept under `work/famous-smoke-20/`. These use the local generation route with real moderation/Jev and do not publish leaderboard entries or consume production account quota.

### Homepage placeholder copy — September 20, 2026

Authorized copy-only release adds “Go crazy. Play God.” before “How high can you score?” in the event placeholder. No behavior or provider changes. Validate the production build and read back the placeholder on the deployed homepage.

### Empty-state action copy — September 20, 2026

Authorized release standardizes the empty Leaderboard, empty Gallery and missing shared-reaction action to “Create a reaction” in sentence case, with no arrow or period. Four relevant desktop/mobile browser cases passed; the missing-share route retains its real 404 and working homepage link. Build evidence: work/empty-state-copy-build.log. Verify the production deployment and empty Leaderboard action after push.

### Crowd introductions, inspiration and browser preference — September 20, 2026

September 20 score-default/About release: user authorized reaction score as the default leaderboard ranking, retaining explicit applause sorting, plus ten varied About portraits in two rows of five. Adds Dwayne Johnson and Elon Musk using existing supplied PNGs. Checks: 77 unit/integration tests, 34 relevant desktop/mobile browser cases, native desktop/320px About review and production build. Evidence: `work/score-default-about-*`. Commit/push/deploy authorized; verify the exact production revision, About portraits and leaderboard default after push.

September 20 layout follow-up release: illustrated front-row portraits now match the main grid's image sizes with centered names and Unpin actions, retaining purple borders. The yellow homepage result panel precedes Your front row, below the composer. Desktop/mobile mocked generation and pin/history tests passed, and native visual review confirmed portrait widths and result ordering. Final checks/build: `work/front-row-release-check.log` and `work/front-row-release-build.log`; browser evidence: `work/result-order-e2e.log`. User authorized commit, push and production deployment.

Authorized release includes the pending concise illustrated hover/modal bios, ten inspiration scenarios per canonical crowd, randomized static crowd-specific headings, remembered explicit crowd selections and simplified illustrated front-row cards. Fictional characters remains disabled with copy prepared. Generation profiles, score weights, saved roster versions and account/payment boundaries are unchanged. Lint/types, 77 unit/integration tests, 44 desktop/mobile browser cases and production build pass. Evidence: `work/crowd-preference-check.log`, `work/crowd-preference-e2e.log`, `work/crowd-preference-build.log`. Verify the Git-triggered production deployment and live crowd-selection refresh after push.


### V5 canonical reaction prompt release — September 20, 2026

Lance authorized commit, push and production deployment of V5 for the shared generation path. All crowds accept stated hypothetical facts, prioritize immediate emotional reactions, retain meaningful neutrality and reserve thinking for explicitly unresolved, personally relevant questions. Famous people receives concise factual identities instead of archived temperament profiles. Existing Everyday people profiles remain until the separate illustrated-occupation work is integrated; Fictional characters stays disabled. Saved rosters/fingerprints, palettes, score weights, images, schema, quotas and payments are unchanged.

The released prompt matches the frozen V5 source from 25 authorized local semantic tests: 425 valid reactions, 27/29 original target checks and 9/9 added checks. Thinking occurs only in the three explicit puzzles, though bystander relevance remains imperfect. Final release lint/types, 77 unit/integration tests, 22 mocked desktop/mobile cases, production build and diff check pass (`work/v5-release-{check,e2e,build}.log`). Deployment follows the existing main-branch Git integration. Verify the matching production commit, readiness, domain aliases and read-only public routes; release verification makes no additional paid calls.
