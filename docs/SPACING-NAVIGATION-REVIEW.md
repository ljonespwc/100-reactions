# Spacing and navigation review

September 19, 2026. Product Design audit of the same 15 areas.

## Release checkpoint

Approved theme, typography and copy baseline **b33a2c0** was committed and pushed.
Vercel deployment **dpl_GCmgnfZoHupjgJVVix4VGWrBej1t** is Ready and serves
https://100reactions.com. GitHub's deployment check succeeded. Read-only checks
passed for the four main pages, account/Gallery APIs, existing public share
and font file. The production homepage was visually inspected; the deployment
runtime-error query returned none.

The following spacing/navigation work was reviewed locally as a separate pass.
Lance subsequently authorized its release together with intensity highlighting.

## Findings and changes

- **Sharing:** title, preview, privacy note and actions were crowded. Added
  32px desktop padding, 24px section gaps and a separated action area. Mobile
  uses 24px padding, 20px gaps and wrapping buttons. Close target is 44px;
  sharing actions are at least 48px high.
- **Collections:** previous/next sat at page edges, while destinations, sorting
  and refresh were scattered. Grouped destination links in a header, placed
  Refresh with ranking controls, and centered Previous / position / Next.
  The same pager appears below the reactions and claps, with both directions
  and disabled boundary states. Navigation returns focus to the new crowd.
- **Dialogs:** aligned account title/close, separated person profile/actions,
  and spaced history/report sections. Retained labels and existing keyboard
  behavior. Report textarea now has a visible keyboard focus outline.
- **Affordances:** removed the navigation arrow from generation; internal
  destination arrows point forward. External project arrows remain. Payment
  dismissal is secondary to the purchase action. Small common controls have
  at least 44px target heights.

## All 15 review areas

| # | Area | Result |
|---|---|---|
| 1 | Play/input/results | Reviewed; generation arrow removed; hierarchy retained. |
| 2 | People/grouping/Spotlight | Reviewed; grouping targets enlarged; grid/pin flow retained. |
| 3 | Crowd Impact/details | Reviewed; existing spacing/disclosure retained. |
| 4 | History and account/local variants | Improved padding, header spacing and close target. |
| 5 | Person modal | Improved profile/action/navigation separation. |
| 6 | Share modal | Improved all section gaps, action grouping and mobile wrapping. |
| 7 | Gallery list/detail/empty/missing | Improved link cues and grouped detail navigation. |
| 8 | Leaderboard/rankings/claps | Improved toolbar and consistent top/bottom pager. |
| 9 | About/projects | Reviewed; internal Play arrow corrected. |
| 10 | Shared crowd/missing link | Reviewed; shared dialog/control improvements apply. |
| 11 | Email/code/account | Improved title/close alignment and form separation. |
| 12 | Run-limit/local checkout | Improved padding/close target; secondary dismissal. |
| 13 | Payment return | Improved action targets and wrapping; statuses retained. |
| 14 | Report/owner review | Improved field/action grouping and textarea focus. |
| 15 | Global nav/footer/loading/errors | Reviewed; existing active/focus cues and wrapping retained. |

## Verification and limits

- Lint, TypeScript and 56 unit/integration tests pass.
- Full desktop/mobile suite: 82/82 pass.
- Added lower-pager/focus assertions to the existing Gallery flow; focused
  follow-up: 10/10 pass.
- Production build and diff check pass.
- Actual 320px captures confirm Leaderboard and share have no horizontal
  overflow. Temporary viewport override reset afterward.
- Current screenshots inspected: desktop share/history/person/limit,
  Gallery detail and Leaderboard top/bottom; mobile account/code/report
  fixtures, plus actual 320px share and Leaderboard.
- Other conditional/payment/owner states use source review and existing
  mocked tests. This is not a new live-provider acceptance or accessibility
  certification. No real generation, payment, email or production data write.
- React review: shared stateless pager; no added effects, requests, storage,
  dependencies or backend changes. Draft/result, ranking and vote behavior
  remains covered by tests.

Screenshot report: `outputs/spacing-navigation/review.md` in the originating
Codex workspace. Release evidence is recorded in HOSTED-ROLLOUT.md.

## Follow-up: intensity highlighting

Superseded by Lance's subsequent review: intensity-based card styling has
been removed locally. Cards are white again; scoring is unchanged. See the
continuous-transitions follow-up in VALIDATION.md for the latest local state.

All full crowd grids use the existing versioned intensity weights: 0–2 retain
white cards, 3 gets pale lavender, and 4 gets richer lavender with a stronger
border. The shared grid covers Play, Gallery detail, Leaderboard and public
shares, in roster and grouped order. Saved results receive the treatment
without rewriting data or calling Jev. No new labels, animation or sorting.

Fresh validation: 56 unit tests, all 82 desktop/mobile browser cases and the
production build pass. Existing replay coverage now checks the two highlighted
tiers before and after grouping, alongside its zero-generation assertion.
Saved local Play and Leaderboard crowds were visually inspected, including
both highlight levels. Logs: work/highlight-{check,e2e,build}.log.
