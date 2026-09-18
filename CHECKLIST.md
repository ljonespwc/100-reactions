# Implementation checklist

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
- [x] Automatically merge browser history into a readable Desktop JSON backup during local testing; retain older runs if browser data is cleared.
- [x] Verify the Desktop file and test restoring its exact saved crowds without Jev calls.
- [ ] Lance's hands-on review of History.

## M2 — Meet the people

- [ ] Individual card with event, profile, reaction, and meaning.
- [ ] Previous/Next, wraparound, keyboard navigation, mobile swipe.
- [ ] Close/return-focus behaviour and responsive dialog/sheet.
- [ ] Targeted tests and rendered UI acceptance.

## M3 — Group reactions

- [ ] People-order/grouped toggle with fixed editorial groups.
- [ ] Counts total 100; stable order within each group.
- [ ] Movement with reduced-motion alternative; no extra API calls.
- [ ] Targeted tests and rendered UI acceptance.

## M4 — Spotlight

- [ ] Pin/unpin up to five characters, with clear limit handling.
- [ ] Larger pinned tiles above the crowd, using the same reactions.
- [ ] Versioned local-storage IDs with in-memory fallback.
- [ ] Targeted tests and rendered UI acceptance.

## M5 — Share this reaction (after the four core experiences)

- [ ] Preview and download a PNG with the complete submitted event and all 100 labelled reactions.
- [ ] Export the current people/grouped ordering with readable text, including off-screen characters.
- [ ] Freeze the completed result for export; exclude controls and duplicate Spotlight tiles.
- [ ] Native image-file sharing where supported, with a download fallback.
- [ ] No extra Jev calls, accounts, result uploads, or database.
- [ ] Test long events, mobile export, cancellation, failures, and changed drafts/results.
- [ ] Visually inspect the exported image files on desktop and mobile.

## Later — Public deployment (separate request)

- [ ] Confirm Vercel project and deployment scope.
- [ ] Configure server secret and public endpoint request/spend limits.
- [ ] Verify hosted behaviour and publish only when requested.
