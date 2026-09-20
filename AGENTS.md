# Project working agreements

- Read README.md, CHECKLIST.md, and docs/SPEC.md before changing the product.
- Lance has authorized the four views, browser history, image sharing, footer credits, Gallery, Leaderboard with claps, navigation, About, and input/cost safeguards.
- September 18 follow-up: Lance authorized Supabase Micro, Vercel provisioning, Resend six-digit login, durable hosted safeguards/history/Gallery, Stripe (US$10/100 runs), and 100reactions.com deployment. Hosted acceptance and public launch are complete; preserve the verified account, payment and privacy boundaries. No Hooli dependency.
- September 19 history review: automatic Desktop JSON history backups are removed in every environment. Preserve existing files; curation uses explicitly selected local shared results.
- Keep roster and palette in static JSON. Preserve stable IDs and their documented meanings.
- Crowd Impact scoring is authorized locally and hosted. Keep its versioned weights separate from the palette/prompt; score saved results without rewriting them or calling Jev.
- Secrets belong only in ignored local environment files or the hosting provider's server environment. Never print, commit, or expose them to the browser.
- Run `npm run check`, relevant browser tests, and `npm run build` for meaningful implementation changes. Browser tests must mock Jev. Run paid live tests explicitly and sparingly.
- Keep validation evidence and the checklist current. Do not claim a deploy or user acceptance from a successful build.
- The September 18 request authorizes this hosted rollout. Production generation is enabled after hosted acceptance; Preview remains paused. Lance approved a 10,000-run site-wide UTC daily cap on September 19, with three lifetime free runs unchanged. Record deployment changes and remaining checks in docs/HOSTED-ROLLOUT.md.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
