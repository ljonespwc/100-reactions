# 100 Reactions — copy cleanup and review checklist

September 19, 2026 · Local implementation, ready for Lance's review.

The hero now explains the game once: **“Enter an event. See how 100 people react.”** Repeated slogans, section introductions and obvious-control instructions have been removed. Event text, personality profiles, emoji meanings, metrics, controls and saved history remain intact. Payment/privacy consequences and actionable errors remain visible. Current colors and fonts are preserved.

## Screen-by-screen review

These unchecked boxes are for **Lance's acceptance**, not unfinished implementation. All listed surfaces were reviewed in source; normal public flows were also inspected in the local browser. Account/payment/report variants were exercised using mocked browser fixtures rather than real hosted actions.

1. [ ] **Play: hero, input, examples, allowance, pending and results** — cleaned. Removed slogan, extra instructions, technical quota footnotes and idle status. Kept one hero instruction, counter, run counts, moderation errors and recovery. Result announcements remain available to screen readers.
2. [ ] **Crowd views: people order, grouped reactions and Spotlight** — cleaned. Removed repeated crowd/Spotlight eyebrows and toolbar hint. Kept grouping labels, counts, pinning and ordering controls.
3. [ ] **Crowd Impact and expanded scoring** — cleaned. Summary is the score and strong/quiet counts. Formula, intensity tiers and breakdown remain under “How is this scored?”
4. [ ] **History: local/account, empty, loading, import, pagination and backup** — cleaned. One storage/privacy sentence; direct empty message; no repeated footer or import question. Backup confirmation and failure warnings retained.
5. [ ] **Person modal** — cleaned. Removed decorative introduction; kept event, role, reaction meaning, profile, intensity, pinning and previous/next controls.
6. [ ] **Share modal: preview, link, native share and failures** — cleaned. Removed slogan and redundant preview-ready sentence. Kept publication/privacy notice, actions, local-link warning and retry feedback. Social preview retains context because it must make sense outside the site.
7. [ ] **Gallery: list, selected crowd, empty, missing, loading and errors** — cleaned. Direct heading, crowd count and a single “Picked by Lance” label. Removed promotional introduction and repeated curation label.
8. [ ] **Leaderboard: both rankings, previous/next crowds and claps** — cleaned. Removed repetitive rank explanations and applause marketing. Ranking buttons, score/clap metrics, rank position, 50-clap meter and save/retry feedback remain.
9. [ ] **About and four project cards** — cleaned. One short game explanation, creator credit and the four requested projects. Removed several introductory paragraphs and slogans.
10. [ ] **Shared crowd and missing/disabled link** — cleaned/reviewed. Removed repeated slogan and invitation text. Kept event, reactions, share/report actions, “Try your own event” and concise missing-link guidance.
11. [ ] **Account modal: email, six-digit code, errors, signed-in account and purchase** — cleaned. Clear sign-in/create-account heading, one history benefit, code delivery/expiry/resend guidance and concise purchase description. Verified with fixtures; no live email or account created.
12. [ ] **Three-run limit and local checkout preview** — cleaned. Kept US$10, 100 runs, one-time purchase and free access to saved crowds. Removed duplicate reassurance and sales slogan. Local test mode remains explicitly marked no-charge.
13. [ ] **Payment return: confirming, credited, cancelled, pending, failure and test mode** — reviewed/shortened. Direct credit confirmation; retained “don't pay again” guidance when confirmation is pending. Browser tests use fixtures, not a real transaction.
14. [ ] **Report modal and owner review** — cleaned/reviewed. Report form goes straight to reason/note; concise success feedback. Owner review retains the consequences of disabling a public share and its recovery/error messages. Owner-only UI verified in source and mocked tests, not a live owner session.
15. [ ] **Global navigation, footer and loading/error states** — cleaned. Footer reduced to “Fictional people. AI reactions. Not a poll.” Requested attribution links remain. Navigation and accessible labels remain intact.

## Main findings and changes

- **Steps 1–3:** the same purpose was repeated in a slogan, subtitle, status and hint. Removing those layers gives the event and reactions priority. The score's detailed explanation is still available on demand.
- **Steps 4–6 and 11–14:** modal introductions repeated headings/actions. Removing them makes the forms easier to scan. Privacy, expiry, payment and destructive-action consequences were retained because they affect decisions.
- **Steps 7–9 and 15:** promotional headings and paragraphs made browsing feel like a landing page. Direct page titles and one-line context now lead to the crowds or projects.

## Evidence and validation

Full screenshot report: `outputs/copy-sweep/review-checklist.md` in the originating Codex workspace. See `docs/VALIDATION.md` for test results and coverage limits. User acceptance and deployment remain separate.
