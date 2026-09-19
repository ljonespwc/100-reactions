# Option 1 palette implementation QA

final result: passed

## Subsequent authorized readability pass

The user subsequently requested larger small text and stronger contrast,
superseding the size-preservation constraint in the original palette pass.
Navigation is 15px, supporting text generally 14–15px, small notes 12–13px,
and the score caption 16px desktop/15px mobile. Secondary text is `#444c43`.
Crowd labels, headline sizes, fonts, palette and copy remain unchanged.
Inspected actual desktop and 390×844 renders of the same saved park crowd:
clear wrapping, no horizontal overflow, intact event/score/card hierarchy.
Evidence in the originating workspace: `outputs/homepage-palettes/readability-desktop.png`
and `readability-mobile.png`. 56 unit tests, 30 desktop/mobile browser tests
and production build pass. No actionable P0/P1/P2 readability regressions found.
Earlier source-size comparisons below describe the original palette pass;
the intentional size changes above are the current user-approved scope.

## Source and scope

Source visual: `/Users/lancejones/Documents/Codex/2026-09-18/can-you-please-do-a-little/outputs/homepage-palettes/1-lavender.png`.
This is the first generated image displayed in the five-option exploration.
User selected its colors while explicitly preserving current layout/type and
requesting darker faint text. No new assets or structural redesign required.

Implementation: `http://127.0.0.1:3100/`.
Screenshot: `/Users/lancejones/Documents/Codex/2026-09-18/can-you-please-do-a-little/outputs/homepage-palettes/implemented-homepage.png`.
State: restored park campaign event, 35/100 impact, 26 strong and 21 quiet.
In-app viewport 1536×1439 CSS pixels; full-page capture 1536×2464 at 1×.
Generated source 990×1589; same aspect ratio within rounding. Both normalized
to 768px wide for the full-page comparison; source scaled to 1536px wide for
the detail comparison. Raster mock text is not product data authority.

## Comparison evidence

- Full comparison: `outputs/homepage-palettes/comparison.png` in the originating
  projectless workspace. Source left, implementation right; inspected together.
- Detail comparison: `outputs/homepage-palettes/comparison-detail.png` in that
  workspace. Source above, implementation below; event/score/control regions.
- Mobile Gallery screenshot: `work/gallery-mobile.png` in this repository.
- Related browser evidence: `work/leaderboard-desktop.png`,
  `work/leaderboard-mobile.png`, and `work/person-card-mobile.png`.

## Findings and fidelity

No actionable P0/P1/P2 mismatches for the requested color-only scope.

- Fonts: current families, weights, sizes, tracking and wrapping preserved.
  Homepage retains Inter/Source Serif; other routes retain their existing type.
- Layout: same grid tracks, spacing, proportions, radii and navigation.
  Desktop/mobile browser assertions pass without horizontal overflow.
- Colors: warm ivory, lavender panels/pills, avocado controls, olive active
  nav and score fill are coherent with the selected source. Secondary text is
  intentionally darker than the mock. Token contrast checks are in VALIDATION.
- Assets: original native emoji and logo retained; no generated replacements.
- Copy: original event, roles, counts and explanatory text preserved. The mock's
  imperfect tiny glyphs are not copied into the application.

The Next.js development badge remains a local runtime control; it is not
part of production branding. Gallery's four pastel cards remain intentionally
varied, as requested earlier. This is an acceptable continuation of the palette.

## Comparison history and verification

First completed comparison passed; no visual QA correction cycle required.
56 unit tests and 24 existing desktop/mobile browser tests pass, covering
saved replay, navigation, voting, person dialogs, Spotlight, grouping and
sharing. Build passes. No paid Jev calls and no production deployment.

## Follow-up polish

User plans to discuss text reduction, typography and layout next; existing
small font sizes remain a separate design decision. Native glyph appearance
continues to depend on operating system, as before.

## Implementation checklist

- [x] Selected palette applied to shared CSS without changing layout or fonts.
- [x] Low-contrast secondary text darkened.
- [x] Source and implementation compared in combined full/detail images.
- [x] Desktop/mobile regression checks and build passed.
- [ ] User visual acceptance; commit/push/deployment not requested this turn.

## Subsequent authorized copy cleanup

Lance then requested a site-wide sweep of redundant notes and marketing text.
That request supersedes earlier copy-preservation constraints. Current copy
review inventory is `docs/COPY-REVIEW.md`; visual evidence and test details
are recorded in `docs/VALIDATION.md`. Fonts and palette are retained, with
small spacing/close-button alignment adjustments after text removal.
