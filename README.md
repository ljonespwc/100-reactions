# 100 Reactions

Tell 100 fictional people what just happened. Watch their reactions change.

A local Next.js/React app using TypeSafe's Jev for 100 independent choices from a 100-emoji palette. No accounts or database. People, personalities, emoji meanings, and display groups are static JSON.

## Current scope

All four experiences are implemented locally: the crowd with its one-second ripple, individual person cards, grouped reactions, and Spotlight. Click a person to read their profile and reaction, navigate with Previous/Next, arrow keys, or a mobile swipe, and pin up to five favourites. Pins persist in this browser. Group reactions rearranges the same 100 people into named groups with counts; People order restores the original roster.

After a completed run, **Share this reaction** previews a PNG containing the full event and all 100 labelled reactions in the current people/grouped ordering. **Save image** downloads it; **Share image** appears where native file sharing is supported. Export uses a frozen result and runs entirely in the browser. Cards, grouping, pins, history replay, and image export make no extra Jev calls. Jev still uses five batches of 20 questions with up to three in flight.

Browser history is now available from **History** above the right side of the grid. Each completed run saves its event and exact 100 reactions in this browser, newest first; selecting an entry restores it without another Jev call. Repeating an event creates a separate saved run. History survives refreshes but is specific to this browser profile and site address (including the port), and clearing site data removes it. Runs from before this feature was added were not saved. If browser storage is blocked or full, the current crowd remains available for this visit and the page explains the save failure. No account or database is involved.

During local development, saved browser history is also backed up on page load and after each completed run to `~/Desktop/100-reactions-history.json`. The readable JSON contains full results, timestamps, roster, and palette. Each update merges with the existing file, so clearing browser data does not delete the backup's older crowds. Writes replace the file atomically; unreadable backups are left intact and failures are shown on the page. History displays a confirmation when the Desktop backup succeeds. This feature requires the local development server on this Mac; the write endpoint is disabled in production.

To recover browser history later, the backup's version-1 document can be validated with `parseHistory`, merged with any current entries, and written to the browser's `100-reactions:history:v1` local-storage key. There is no import button yet; Codex can perform that recovery from the file. The personal backup is outside the repository and is never pushed to GitHub.

- [Canonical product spec](docs/SPEC.md)
- [Implementation checklist](CHECKLIST.md)
- [Validation evidence](docs/VALIDATION.md)

## Run locally

Use Node 22.13+ on the 22.x line, or Node 24+. The repository includes `.nvmrc` for Node 22.

```sh
nvm use
npm ci
cp .env.example .env.local
# Set TYPESAFE_API_KEY in .env.local using your password manager.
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
- `src/components/share-reaction.tsx` and `src/lib/share-image.ts`: frozen image preview, PNG rendering, download, and native sharing.
- `src/lib/crowd.ts`: shared data and input/result validation.
- `src/lib/history.ts`: browser-history validation, merging, and persistence.
- `src/lib/jev.ts`: request construction, validation, bounded concurrency/retry/deadline.
- `src/app/api/react/route.ts`: server-only credential use and complete result response.
- `tests/`: provider-contract tests with mocked transport and desktop/mobile browser tests.

Each character's instructions include their own profile. By default, every question has all 100 criteria with their exact meanings, and the submitted event is shared state. We use Jev's selected Choice directly; no extra sampling, forced disagreement, generated dialogue, or accumulated event memory.

The shared-glossary experiment is preserved but off by default. To try it again, set `JEV_SHARED_GLOSSARY=true` in `.env.local` and restart the dev server. Set it to `false` (or remove it) and restart to restore the original format. The experiment places the exact emoji meanings once per batch in `state.reaction_definitions`, with null-valued option IDs in each question and an instruction to use those shared meanings.

## Gallery, Leaderboard, and claps

The top navigation opens Play, Gallery, Leaderboard, and About. Play stays mounted so exploring the collection preserves the current draft and crowd. Gallery cards show previews of the exact saved reactions in editorial order. Leaderboard opens at #1 and offers Previous/Next (or a swipe across the event on mobile) through up to 20 entries. Rankings stay stable while browsing; **Refresh ranking** updates the order.

Each saved crowd includes person cards, grouping, image export, and a prominent 👏 control below the grid. Every tap gives one clap, up to 50 per entry. Gallery and Leaderboard share the allowance. Counts persist in `.local/gallery.json` on this Mac, including across browser refreshes and server restarts. All local browsers share one allowance; this is explicitly labelled in the UI. Public trusted-IP/account enforcement is deferred until the hosted backend exists. Saved replay and claps make no Jev calls.

Four existing saved crowds seed this local collection, with no invented scores. The store is ignored by Git, written with owner-only permissions, and never uploaded. It contains exact results, publication state, and clap records. Back up this file separately to preserve the collection and claps; the Desktop history backup only preserves generated crowds. A fresh clone starts with an empty Gallery. The Gallery API is disabled in production and requires the loopback development server.

Curate from validated entries in the existing Desktop history backup:

```sh
npm run gallery -- list
npm run gallery -- add RUN_ID
npm run gallery -- hide RUN_ID
npm run gallery -- order FIRST_ID,SECOND_ID,THIRD_ID
```

`add` explicitly includes one saved run; it never imports history automatically. Re-adding a hidden run restores it without resetting claps. `order` must include every stored ID exactly once, including hidden entries. Refresh Gallery to see curation changes. A catalog fingerprint prevents reinterpreting old results after a cast/palette edit; migrate deliberately if definitions change. File writes are atomic and serialized across the app and curator CLI. If a process crashes while holding `.local/gallery.json.lock`, stop the dev server and curator processes before removing that empty lock directory and restarting; never delete the store to recover a lock.

About links to Trolley Game, its AI research microsite, Mondo Clock, and The Abundance Trap, as selected by Lance.

## Planned next milestone

Email-only accounts with six-digit codes inspired by Trolley, three free runs per IP, and launch safeguards are documented in [spec section 16](docs/SPEC.md#16-planned-accounts-free-run-allowance-and-launch-safeguards). Proposed defaults include 500-character events and a 100-run site-wide daily backstop. These are plans only: current local behaviour is unchanged, Supabase is not provisioned, and access after the free allowance still needs a product decision.

A [Leaderboard](docs/SPEC.md#17-leaderboard-and-claps) is implemented locally with applause. Supabase-backed publication, durable public-IP/account limits, and compatible request throttling remain future work.

[Marketing and footer credits](docs/SPEC.md#18-planned-launch-outreach-and-footer-credits) include recipient-specific hypothetical reaction boards for Pieter Levels, TypeSafe, and a small suggested shortlist. The linked footer badges are implemented locally; outreach remains notes only and no messages have been sent.

[Gallery, About, and navigation](docs/SPEC.md#19-gallery-about-and-light-site-navigation) are implemented locally. Public submissions remain deferred.

## Deployment boundary

[GitHub](https://github.com/ljonespwc/100-reactions) backs up this private repository. No Vercel project, linked deployment, production environment, or Supabase resource has been created. Public deployment is a later step: add the server credential to Vercel, set a request/spend limit for the public endpoint, and verify the full flow there before publishing.

The current application is deliberately local. The API has validation and a same-origin browser check; those are not a public authentication or abuse-control system.
