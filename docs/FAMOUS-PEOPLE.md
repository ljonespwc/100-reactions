# Famous people illustrated test — September 20, 2026

Choose Famous people on Play, or open `/?crowd=famous-people`. Fictional characters is reserved and disabled; Everyday people is unchanged. See [hosted rollout status](HOSTED-ROLLOUT.md) for the release record.

## Source and behavior

- Current v2 roster: Donald Trump, Joe Biden, Sam Altman, Elmer Fudd, Albert Einstein, Cristiano Ronaldo, Dario Amodei, Dracula, Dwayne Johnson, Elon Musk, Elvis Presley, Kim Jong Un, Napoleon Bonaparte, Pennywise, Santa Claus, Serena Williams and Tom Cruise. All 17 remain in Famous people by explicit user request.
- All 17 manifests in `/Users/lancejones/Desktop/100 Reactions Character Assets` define the same 25 reaction IDs. Their 425 PNG tiles were copied unchanged to `public/characters/`; Desktop originals remain untouched.
- Static archived profiles, meanings and image mappings are in `src/data/famous-people/`. New generation uses concise factual `identities.json` entries instead of archived temperament profiles, while leaving saved roster fingerprints stable. Separate intensity weights never enter the Jev prompt.
- Initial cards show neutral portraits. Each current run makes 17 independent Jev choices from those 25 meanings, then displays the corresponding character images. No choices are synthesized to force variety.
- Larger responsive cards use a light rounded frame and a 2.5% CSS crop to mask sheet edges. Phones show two columns. Person modals, history, front-row pins and collections use the same images.
- History and shares retain the exact crowd/version and choices. Pins are separate per crowd. Public share cards use supplied images in both browser and Satori; challenge links select the originating crowd.
- Scoring is `round(points / (roster size * 4) * 100)`. The current 17 people have a maximum of 68 intensity points; archived four-person runs retain their maximum of 16. Existing 100-person scores remain unchanged. Leaderboard scores remain out of 100 across crowds.
- Version 1 is archived unchanged in `people-v1.json`, including its fingerprint. Version 2 is the 17-person roster. The selector offers only current versions; history and shares resolve their saved versions. A new run after restoring v1 uses v2. Future expansions require a new version.

## Initial four-person validation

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

## Expanded roster validation — September 20, 2026

- Imported 325 additional tiles unchanged (SHA-256 compared with Desktop originals); 425 total portraits. All 17 mappings have the same 25 reaction IDs. No image regeneration or source edits.
- 75 unit/integration tests and 20 final desktop/mobile cases pass, covering both versions and existing sharing/long-event regressions: mocked Jev choices, exact history, score normalization, pins, grouped reactions, Gallery, Leaderboard, public shares and challenge links. Includes restoring v1 after viewing person 17, then generating a v2 run.
- Reviewed the live local grid and rendered 1200×630 social PNG. Name wrapping now respects word boundaries, including Napoleon Bonaparte. The same component renders the browser preview and PNG.
- Production build includes all 425 character images in each social-rendering trace (166.2 MiB of distinct traced files locally). No database migration, environment changes or paid Jev calls required for this expansion.
- Evidence: `work/expanded-check.log`, `work/expanded-e2e.log`, `work/expanded-history-e2e.log`, `work/expanded-build.log`, `work/expanded-preview.png`. Follow-up checks after the name-wrap fix use `work/expanded-final-*`.
