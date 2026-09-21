# 100 Reactions

Tell 100 fictional people what just happened. Watch their reactions change.

**Live:** https://100reactions.com — email-code accounts, private account history, three free runs per connection/account, and US$10 for 100 more runs. See [hosted rollout evidence](docs/HOSTED-ROLLOUT.md). The local file-mode instructions below preserve the original development workflow; their local-only limitations do not apply to the Supabase backend.

A Next.js/React app using TypeSafe's Jev for 100 independent choices from a 100-emoji palette. Local file storage and a Supabase hosted backend are available. People, personalities, emoji meanings, and display groups remain static JSON.

## Current scope

Crowd names live in `src/data/crowds.json`: **Everyday people**, **Famous people**, and **Fictional characters**. Everyday people retains its original 100 people and 100-emoji palette. Famous people v2 is the homepage default: an enabled 17-character test roster, with 25 illustrated reactions per character. The original four-person v1 remains available for saved results. Fictional characters is disabled. Larger portrait cards use the supplied PNGs with a subtle CSS frame; phones use two columns.

Results retain `crowdId`/`crowdVersion` in existing JSON/JSONB snapshots. Legacy results resolve to Everyday people v1. Validation, generation, scoring, history, pins, Gallery, Leaderboard and sharing resolve the selected/saved crowd. Current Famous people runs send 17 questions with 25 choices in one batch. Scores normalize by roster size: `round(total intensity / (people * 4) * 100)`. Existing Everyday people scores are unchanged. Pins are stored separately for each crowd; shared challenges open their originating crowd on Play.

Profiles, meanings, image mappings and separate intensity weights live in `src/data/famous-people/`. All 425 supplied tiles were copied unchanged from the Desktop assets into `public/characters/`; source sheets remain untouched. The four-character roster is archived in `people-v1.json`; the 17-character roster is version 2. Future expansions must introduce another version while retaining earlier rosters for saved results. Do not silently append people to a saved roster version.

**Canonical generation policy: V5**, approved September 20. The shared request builder in `src/lib/jev.ts` applies it to every crowd; new rosters must use that same builder. All crowds accept scenario facts as true within the hypothetical, preserving uncertainty only when the scenario states a claim, promise or uncertain outcome. Famous people use concise factual identities from `src/data/famous-people/identities.json` instead of the archived temperament profiles. Those archived profiles remain unchanged to preserve saved-result fingerprints. Everyday people still use individual profiles. The 20-run comparison is in `work/famous-smoke-20-identities/report.md`; this follow-up is included in the authorized V5 release.

The V3 candidate prioritizes an immediate emotional response over analysis, retains thinking for genuine contemplation, and preserves meaningful neutrality without forcing intensity or variety. Another 20 authorized runs yielded 28/29 original expectation matches, but zero thinking reactions. The complete three-version comparison and caveats are in `work/famous-smoke-20-emotions/report.md`. V3 is also not deployed.

The V4 experiment allowed relevant curiosity with a shorter prompt. Its 25 authorized tests (the original 20 plus five probes) regressed on the shared set: thinking rose to 79/340 and original expectation matches fell to 24/29. New curiosity targets passed but nearly every character thought about the puzzles; the Elmer probes were inconclusive about prior anger. See `work/famous-smoke-25-curiosity/report.md`. V4 was not promoted, committed or deployed; V3 was the better observed baseline for emotional fit.

Current local V5 restores V3 and changes only its thinking paragraph: thinking requires an explicitly unresolved, personally relevant question in the scenario. All 25 authorized reruns succeeded. On the original 20, V5 matches 27/29 target bands versus V3’s 28/29 and V4’s 24/29, with no thinking and two skeptical choices. Thinking returns only on the three explicit puzzles (34 choices); all nine added target checks pass, though curiosity still spreads to some weakly connected characters. The hunter-scope probes now distinguish Elmer’s responses. Full five-version comparison: `work/famous-smoke-25-explicit-question/report.md`. V5 is now the approved canonical prompt, already used by local gameplay. See `docs/HOSTED-ROLLOUT.md` for the authorized production release. Retest Everyday people after its new roster and images are integrated; that roster change is separate from this prompt decision.

**Hosted reservations:** `202609200004_crowd_runs.sql` binds hosted reservations/retries to crowd identity, preserves the legacy Everyday people API, and grants no public access. It was applied and verified in production before the application rollout. See the [release record](docs/HOSTED-ROLLOUT.md) for deployment status.

The homepage uses a full-width event composer with an attached **Need some inspiration?** drawer. Browse ten crowd-specific complete scenarios with arrows, keyboard or vertical swipes; **Add to text box** fills the editable draft without spending a run. The drawer overlays the grid, which blurs and becomes inactive until the drawer closes. Your history sits at the right of the unboxed grid view controls. A compact yellow result panel shows the completed scenario above its score, sharing and leaderboard actions. Restoring history clears the composer; successful generation clears the submitted text unless a different draft was typed while waiting. Failed runs retain their draft. The result panel always describes the displayed reactions, independently of the next draft. The full scoring panel remains below the grid. Sharing is available inside the score panel on Play, Gallery details, Leaderboard and public shared reactions.

All four experiences are live and available locally: the crowd with its one-second ripple, individual person cards, grouped reactions, and Spotlight. Click a person to read their profile and reaction, navigate with Previous/Next, arrow keys, or a mobile swipe, and pin up to ten favourites. Pins persist in this browser. Group reactions rearranges the same 100 people into named groups with counts, largest first (ties retain the standard category order); People order restores the original roster.

After a completed run, **Share this reaction** shows the same challenge card used for social previews: a prominent reaction score, full event, crowd name and six contrasting saved reactions. **Copy link** publishes only this result; **Share** opens the device share sheet where supported. There is no image download. The link opens the full event and exact 100 reactions, free and without sign-in, with a Try to beat [score] action. Play keeps the display-only target in its URL across refreshes; it never changes scoring or credits. Perfect scores use match instead of beat. Opening the dialog does not publish. Social link images remain server-rendered from checked text and fixed native-style palette assets; uploaded images are never accepted. Cards, grouping, pins, history replay, previews and sharing make no extra Jev calls. Jev still uses five batches of 20 questions with up to three in flight.

Shares are separate immutable snapshots, not Gallery submissions or access to account history. Supabase stores the checked result and publication PNG in `app_shares`, with RLS and server-only access. The public image route renders the current card from the approved snapshot so older URLs also get the new design; it checks removal status on each request and keeps no-store responses. Creation is limited to 30 requests per IP/account per hour and 20,000 site-wide per rolling day; recipients can read without login or allowance checks. Client-held snapshots are validated, not certified as authentic model output. Shared pages are unlisted and marked noindex; anyone with the link can forward it. The owner can review reports and disable public shares at `/admin/reports`. Local development stores shares in ignored `.local/shares`; its links only work on this Mac.

For anonymous visitors, browser history is available from **Your history** above the right side of the grid. Each completed run saves its event and exact 100 reactions in this browser, newest first; selecting an entry restores it without another Jev call. Repeating an event creates a separate saved run. History survives refreshes but is specific to this browser profile and site address (including the port), and clearing site data removes it. Runs from before this feature was added were not saved. If browser storage is blocked or full, the current crowd remains available for this visit and the page explains the save failure. Signed-in visitors instead use private Supabase account history across browsers, with an explicit option to import this browser’s older crowds.

History uses browser storage for anonymous visitors and private account storage for signed-in visitors. Automatic Desktop JSON backups have been removed in all environments. Existing backup files are left untouched.

- [Canonical product spec](docs/SPEC.md)
- [Implementation checklist](CHECKLIST.md)
- [Validation evidence](docs/VALIDATION.md)

## Run locally

Account history loads 50 crowds at a time, with **Load older** for earlier results. A failed page load preserves already loaded crowds for retry. If the initial account check fails, **Retry account check** recovers the page without losing the draft. Play mounts on its first visit and pauses allowance refreshes while another page is visible.

Use Node 22.13+ on the 22.x line, or Node 24+. The repository includes `.nvmrc` for Node 22.

```sh
nvm use
npm ci
cp .env.example .env.local
# Set TYPESAFE_API_KEY and OPENAI_API_KEY in .env.local using your password manager.
npm run dev -- --port 3100
```

If `.env.local` already exists, keep it; do not overwrite it with the empty template. Open http://127.0.0.1:3100. The development server binds to loopback only.

The Jev credential is stored in 1Password's CODEX vault, in the `Jev (TypeSafe) API Key` item. On the original development machine it has already been placed in an ignored `.env.local` with owner-only file permissions. Never put the key in a `NEXT_PUBLIC_` variable, a fixture, a screenshot, or Git. A fresh clone needs its own local environment setup.

## Check the app

```sh
npm run check               # lint, types, unit/integration tests; no paid calls
npx playwright install chromium
npm run test:e2e            # desktop/mobile browser tests; API responses intercepted
npm run build              # production compilation
```

The browser tests reuse a running server on port 3100 or start one there. Every browser-test request to `/api/react` is intercepted, so the suite does not spend Jev credits.

A separate, explicit live smoke test makes one complete-crowd evaluation:

```sh
npm run test:live
npm run test:live -- 'Animals can now talk, but only for five minutes a day.'
```

This command uses the real key, incurs API usage, reports time and provider input-token usage, and saves its latest result in ignored `work/live-jev-result.json`. It is not included in `check` or the browser suite. Its cost estimate uses the September 18, 2026 listed input rate of $0.042 per million tokens and is not an invoice.

## Files

- `src/data/people.json`: 100 stable roles and fictional profiles.
- `src/data/reactions.json`: 100 semantic IDs, emoji sequences, meanings, and groups.
- `src/components/crowd.tsx`: composer, history, and completed-result state.
- `src/components/crowd-explorer.tsx`: cards, grouped layout, and Spotlight.
- `src/components/share-reaction.tsx`: full-text preview, copy link and native sharing. `src/lib/public-preview.ts` renders social link images.
- `src/lib/crowd.ts`: shared data and input/result validation.
- `src/lib/history.ts`: browser-history validation, merging, and persistence.
- `src/lib/jev.ts`: request construction, validation, bounded concurrency/retry/deadline.
- `src/app/api/react/route.ts`: server-only credential use and complete result response.
- `tests/`: provider-contract tests with mocked transport and desktop/mobile browser tests.

Each character's instructions include their own profile. By default, every question has all 100 criteria with their exact meanings, and the submitted event is shared state. We use Jev's selected Choice directly; no extra sampling, forced disagreement, generated dialogue, or accumulated event memory.

The shared-glossary experiment is preserved but off by default. To try it again, set `JEV_SHARED_GLOSSARY=true` in `.env.local` and restart the dev server. Set it to `false` (or remove it) and restart to restore the original format. The experiment places the exact emoji meanings once per batch in `state.reaction_definitions`, with null-valued option IDs in each question and an instruction to use those shared meanings.

## Gallery, Leaderboard, and claps

The top navigation opens Play, Leaderboard, and About. Gallery is shown in navigation only during local development; its route and curated data remain available in production. Play stays mounted while browsing. Gallery keeps editorial ordering; the player leaderboard now uses separate, explicit submissions.

After a completed run, **Join the leaderboard** opens a display-name and emoji picker with public-visibility consent. The picker shows 12 choices, with 48 available through More emojis. **Post my score** saves the entry, closes the modal and celebrates with a multicolour canvas-confetti burst (suppressed for reduced motion). The persistent **View leaderboard** link opens that exact reaction at its current score rank. Anonymous, signed-in, free and paid players are equally eligible, even with no runs left. The server retrieves the original completed result and verifies the signed visitor cookie or account. Submitted scores/reaction arrays and imported history alone cannot establish eligibility. Old results qualify only where their original server record and ownership still exist. No old Gallery or private-history entries are automatically published.

**Top reaction scores** and **Most applauded** rank all eligible submissions across all crowds; reaction score is the default. Entries load in batches of 20, with Previous/Next continuing across batches and direct entry links fetching the batch containing that reaction. The rank badge shows the overall position, including beyond #20. Each entry shows the player and crowd. Ties use publication time and entry ID. Sorting fetches the current ranking; clapping preserves the loaded batch's order. Crowd ID/version and scoring version are stored for future filters; no filter is shown with only one crowd.

Names are nonunique, 2–24 characters, and moderated separately from the scenario. Avatars come from a fixed emoji list. Signed-in preferences are stored privately in `app_player_profiles`; guest preferences stay in browser storage. Entries retain the name/avatar used at submission. Emails, account IDs and visitor/clap identities are never returned publicly. Repeated submission of the same run is idempotent and cannot restore a removed entry. Entry is throttled to 20/IP and account/hour, plus 20,000/day site-wide.

Each entry has a linked public share for previews, sharing and reporting. Owner-only **Remove from leaderboard** hides that entry after confirmation, preserving private history and shared links. **Disable reaction** in Review reports hides the associated public shares and their leaderboard entries, including existing exact-event copies. Reports also show the submitted player identity. Entry, sharing and removal never spend a run or call Jev.

Both collections retain 50 lifetime claps per IP/account per entry, with idempotent action IDs; Gallery and player leaderboard votes are independent. Local development reuses the atomic Gallery file pattern in a separate ignored `.local/leaderboard.json`; only loopback development may use it. Hosted entries and votes live in `app_leaderboard` and `app_leaderboard_claps`, with RLS and server-only access.

Before deploying this change, apply `supabase/migrations/202609200001_leaderboard.sql`. Local SQL validation: `npx tsx scripts/check-leaderboard-db.ts` creates an isolated temporary database on local PostgreSQL port 5432, runs migrations and assertions, then drops only that test database. It never connects to hosted Supabase. If scoring weights change later, deliberately rescore hosted entries before deploying the new scoring version so displayed scores and database ranking stay consistent.

Four owner-selected saved crowds seeded both the local and hosted collections, with no invented scores. The local store file is ignored by Git, written with owner-only permissions, and excluded from deployment uploads. Only explicitly curated entries are published to Supabase. It contains exact results, publication state, and clap records. Back up this file separately to preserve the collection and claps. A fresh clone starts with an empty Gallery. The file-backed Gallery API requires the loopback development server. Production uses the Supabase Gallery API.

To curate a new local entry, open a saved result and choose **Copy link** in its Share dialog. Use the ID after `/s/` from that local share URL:

```sh
npm run gallery -- list
npm run gallery -- add SHARE_ID
npm run gallery -- hide RUN_ID
npm run gallery -- order FIRST_ID,SECOND_ID,THIRD_ID
```

`add` explicitly includes one validated local shared result; it never imports history automatically. Re-adding a hidden run restores it without resetting claps. `order` must include every stored ID exactly once, including hidden entries. Refresh the local Gallery to see curation changes. After reviewing the collection, `npm run gallery:publish` applies its selected results, order and visibility to Supabase; this is an explicit public publication action and preserves hosted votes. A catalog fingerprint prevents reinterpreting old results after a cast/palette edit; migrate deliberately if definitions change. File writes are atomic and serialized across the app and curator CLI. If a process crashes while holding `.local/gallery.json.lock`, stop the dev server and curator processes before removing that empty lock directory and restarting; never delete the store to recover a lock.

About links to Trolley Game, its AI research microsite, Mondo Clock, and The Abundance Trap, as selected by Lance.

## Generation safeguards

New events accept **500 trimmed Unicode code points**, with a visible counter. The server rejects extra input fields and reads at most **8 KiB** before parsing. Older saved 1,000-character events still open and export unchanged.

Hosted free runs have a one-time allowance of three per public IP and signed-in account. Local file mode shares three across this Mac’s browsers in ignored `.local/runs.json`; earlier history is not retroactively counted. One active run is allowed per connection. Reservations atomically check that allowance and the **10,000-run site-wide UTC daily cap**, shared by free and paid runs. Repeating the same request ID/event recovers the completed result without Jev calls; changing its event is rejected. Network failures offer **Check this request again**. Failures before provider startup release the slot; once charged just before provider fetch, it stays consumed even if generation fails. Abandoned runs expire after 60 seconds without restarting paid work.

After the third result, a dismissible **$10 for 100 more runs** modal appears after the ripple. The hosted app offers email sign-in and live Stripe Checkout. Local file mode without Stripe retains a clearly labelled checkout placeholder. Viewing, history, and sharing remain accessible after the allowance is exhausted.

For unlimited local testing, set `LOCAL_UNLIMITED_RUNS=true` in `.env.local` and restart the dev server. This only works with the loopback development server and local file backend; production, Vercel and Supabase mode ignore it. The homepage hides developer allowance and payment-preview controls. To test the normal run-limit offer locally, disable the flag; the local Stripe sandbox remains available through the offer. Test runs do not consume the normal free or daily allowance; set the flag to `false` to restore the existing quota. The ledger and saved history are preserved. Moderation, input limits, pause, single-run concurrency and request replay still apply. Real Jev calls still cost money.

For local Stripe testing, set `STRIPE_TEST_SECRET_KEY` to a sandbox restricted key (`rk_test_`) or secret key (`sk_test_`) in the ignored `.env.local`. The offer then includes **Try Stripe test checkout**. Use Stripe’s public test card `4242 4242 4242 4242`, a future expiry and any three-digit CVC. Success and cancellation return to localhost; success is verified by retrieving the sandbox session. This tests Checkout without sign-in, real charges, production credits, or a webhook. Hosted account/credit fulfilment remains a separate flow. `/api/dev/checkout` rejects production, Vercel, Supabase mode, non-loopback hosts and live keys; it never falls back to `STRIPE_SECRET_KEY`. The existing sandbox restricted key is configured on this Mac.

Server-only controls: update `.env.local` and restart for local development, or update the Vercel environment and redeploy for hosting:

- `GENERATION_PAUSED=true`: stop new generation; completed-request replay still works.
- `GENERATION_DAILY_LIMIT=10000`: accepts 1–10,000, defaults to 10,000. The production setting is 10,000. Invalid values block generation.

The local ledger uses the same atomic file/lock pattern as local Gallery; hosted reservations use Supabase transactions. Keep it private and backed up; deleting it resets local allowances. If a crash leaves `.local/runs.json.lock`, stop the dev server and all writers before removing only that empty lock directory. Corrupt ledgers are preserved and block generation. This internal result replay is not cross-browser history UI. The explicit owner diagnostic `npm run test:live` directly calls Jev outside app quotas and requires authorization for paid testing.

## Reaction score

**Reaction score v1** is available in both modes: an intensity from 0–4 for each reaction meaning, summed across the 100 people, divided by 4, and rounded to 0–100. It automatically scores past and new crowds in Play, History, Gallery/Leaderboard viewers, and shared PNGs. Open **How is this scored?** for the complete breakdown of the current crowd. Fixed weights live in `src/data/impact-weights.json`; [the scoring notes](docs/SCORING.md) document all 100 weights and baseline saved scores. Revisions can rescore old crowds without new Jev calls or changes to saved data. The Leaderboard keeps applause and impact as separate rankings.

## Hosted accounts and payments

With `APP_BACKEND=supabase`, six-digit email sign-in, private account history, explicit browser-history import, and durable IP/account quotas replace the local-only backend. Resend SMTP uses the existing verified sending domain. Anonymous history stays local; sharing remains available to everyone. Signing out clears the private crowd from the screen. Neither local development nor production writes Desktop history backups. Local file-mode instructions above still apply when `APP_BACKEND` is unset.

Stripe Checkout sells **US$10 for 100 additional full-crowd runs**. It is available only when all three Stripe environment variables are configured. Only a verified webhook can grant credits; a success redirect cannot. The server validates the exact price, currency, amount, quantity, account identity, and payment, with atomic duplicate handling. Full refunds and disputes revoke the pack without a later payment event restoring it. Provider checkout and webhook acceptance are tracked separately from implementation.

Follow [the hosted rollout](docs/HOSTED-ROLLOUT.md) for current provider state, acceptance evidence and remaining verification. [Spec section 16](docs/SPEC.md#16-accounts-free-run-allowance-and-launch-safeguards) records product requirements.

A [Leaderboard](docs/SPEC.md#17-leaderboard-and-claps) uses the same curated results in both backends. Hosted voting enforces 50 claps per IP/account per entry with retry deduplication and request throttling. `npm run gallery:publish` explicitly publishes the current curated local collection to the configured Supabase project; it never imports private history and preserves existing hosted vote records.

[Marketing and footer credits](docs/SPEC.md#18-planned-launch-outreach-and-footer-credits) include recipient-specific hypothetical reaction boards for Pieter Levels, TypeSafe, and a small suggested shortlist. The linked footer badges are live; outreach remains notes only and no messages have been sent.

[Gallery, About, and navigation](docs/SPEC.md#19-gallery-about-and-light-site-navigation) are live. Public submissions remain deferred.

## Deployment boundary

[GitHub](https://github.com/ljonespwc/100-reactions) backs up this private repository and is connected to the Vercel `100-reactions` project. Supabase Micro and Vercel production serve https://100reactions.com. Deployment URLs remain protected. The rollout document records hosted acceptance and payment-test boundaries.

Hosted generation uses Vercel's trusted client-IP header, HMAC identifiers, durable atomic reservations, and a 10,000-run site-wide UTC daily cap (free and paid combined). `GENERATION_PAUSED=true` stops new provider work while allowing completed-request replay. IP limits are a practical deterrent: shared networks share free runs and claps, while VPNs or changed public addresses can still evade an IP-only identity. The daily cap bounds exposure. `.vercelignore` excludes all environment files, local stores, backups, scratch files, and development output from CLI deployments.

## Moderation and share reports

New generation and publication require `OPENAI_API_KEY`. Obscenity normalizes disguised English profanity for a contextual `omni-moderation-latest` check; swearing alone is allowed. The versioned policy in `src/lib/moderation.ts` rejects targeted harassment/hate, threats, sexual content, graphic violence and self-harm instructions. Non-graphic difficult hypotheticals remain allowed. Moderation flags are imperfect, not a guarantee of appropriateness or a personal-information detector. The endpoint is currently free; generation credits are not charged until Jev starts. Missing keys, malformed responses and timeouts fail closed with a retry message. Replaying a completed generation or opening an approved share makes no moderation or Jev call. A new publication checks old saved events too.

The public share API accepts only a validated result (32 KiB request limit). It rejects uploaded PNG fields. `public/emoji-preview` contains the fixed 100 palette glyphs rendered from the original Apple emoji appearance; the server combines these with escaped event text and canonical role labels using Next.js ImageResponse and static Inter font instances. The modal and PNG share one card component and the same fixed emoji assets. No image-download action is offered. Previously published shares can be checked/rebuilt with `node --env-file=.env.hosted.local --import tsx scripts/moderate-existing-shares.ts`; unapproved snapshots fail closed in the new viewer. This script never reads private history.

Every public share and player leaderboard entry has **Report this reaction**, with a reason and optional 500-character note. Reports require no account, do not automatically hide crowds, are deduplicated by share/IP, and are throttled to 10 per IP/account per hour and 1,000 site-wide per rolling day. Report text and hashed reporter identifiers are server-only. `APP_OWNER_ID` identifies the sole verified Supabase Auth user allowed to read reports or dismiss/disable them; the Account modal links to **Review reports** for that user. Local file mode permits this page only through the loopback development API and keeps reports under ignored `.local/reports`.

Disabling removes the share’s public page, metadata and image, and prevents republication of that same normalized event under another owner. Existing public copies of the exact event are disabled together. No fuzzy matching, automatic bans, or private-history deletion. Public images use `no-store`; copies already cached or downloaded by third-party platforms cannot be recalled. Removal is a reversible visibility flag; a mistaken removal can be restored by the operator in Supabase, including all affected copies. The small review page shows up to 100 pending reports; no notification emails or background review service are added.

`tests/moderation.test.ts` covers policy/provider failures, pre-charge release, preview rendering and report storage. `scripts/check-moderation-hosted.ts` creates temporary test-only accounts and shares, starts an isolated hosted local server on 3101 with a fixture owner, exercises RLS/access and report/removal flows, then cleans up. It makes real free moderation calls, never Jev calls; it does not alter the production owner setting.
