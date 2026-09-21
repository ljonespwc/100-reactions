# Famous people illustrated test — September 20, 2026

Choose Famous people on Play, or open `/?crowd=famous-people`. Fictional characters is reserved and disabled; Everyday people is unchanged. See [hosted rollout status](HOSTED-ROLLOUT.md) for the release record.

## Source and behavior

- Four characters: Donald Trump, Joe Biden, Sam Altman and Elmer Fudd. Elmer belongs in this test by explicit user request.
- All four manifests in `/Users/lancejones/Desktop/100 Reactions Character Assets` define the same 25 reaction IDs. Their 100 PNG tiles were copied unchanged to `public/characters/`; Desktop originals remain untouched.
- Static profiles, meanings and image mappings are in `src/data/famous-people/`. Separate intensity weights never enter the Jev prompt.
- Initial cards show neutral portraits. Each run makes four independent Jev choices from those 25 meanings, then displays the corresponding character images. No choices are synthesized to force variety.
- Larger responsive cards use a light rounded frame and a 2.5% CSS crop to mask sheet edges. Phones show two columns. Person modals, history, front-row pins and collections use the same images.
- History and shares retain the exact crowd/version and choices. Pins are separate per crowd. Public share cards use supplied images in both browser and Satori; challenge links select the originating crowd.
- Scoring is `round(points / (roster size * 4) * 100)`. Four people have a maximum of 16 intensity points. Existing 100-person scores remain unchanged. Leaderboard scores remain out of 100 across crowds.
- Version 1 is the four-person test. Expanding to 25 people requires a new roster version while preserving the four-person definition for saved results.

## Validation

- 69 unit/integration tests, types and lint pass. Two existing unused eslint-disable warnings remain in Collection.
- Full desktop/mobile suite: 132 passed. Following final fingerprint, challenge-routing and purchase-copy changes, 28 focused cases passed, including two additional public Famous people share cases. This covers 134 distinct browser cases.
- Local PostgreSQL validation passes: crowd-aware reservation/retry/replay, cross-crowd request-ID rejection through both RPC signatures, denied anonymous access, and existing leaderboard assertions.
- Six authorized live runs completed: one through the actual in-app browser and five through the local generation API. All returned four valid choices. The five timed API calls, including moderation, took 659–1490 ms.
- An irrelevant pebble scenario returned four neutral faces and score 0. The hunting-ban scenario made Elmer furious. An award scenario produced celebrating, touched, thinking and surprised. Jev often chose facepalm for absurd announcements; outputs were not rewritten.
- Visually reviewed neutral/generated desktop portraits and the actual Satori PNG. Browser checks cover phone layouts, history replay, person dialogs, pins, collections, sharing and challenge routing.

Evidence: `work/famous-check.log`, `work/famous-full-e2e.log`, `work/famous-final-e2e.log`, `work/famous-db.log`, `work/famous-live-results.json`, `work/famous-live.log`, `work/famous-live-preview.png`, `work/famous-desktop.png`, `work/famous-mobile.png`, and `work/famous-build.log`.

## Production prerequisite

Apply `supabase/migrations/202609200004_crowd_runs.sql` before the next application deployment. It adds crowd identity to reservations and a nine-argument `app_reserve` overload; the legacy signature delegates to Everyday people v1. Grants remain server-only. No crowd database table or hosted image store is introduced. Static character files are included in all social-image deployment traces.

The initial implementation was local only. The subsequent authorized release applied this migration in production; migration lists match, and paused probes verified both reservation signatures without creating runs or making provider calls.
