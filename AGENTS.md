# Project working agreements

- Read README.md, CHECKLIST.md, and docs/SPEC.md before changing the product.
- Lance has authorized the four views, browser history, Desktop backup, image sharing, footer credits, Gallery, Leaderboard with claps, navigation, About, local input/cost safeguards, and a $10/100-run paid placeholder. Accounts, real payments, Supabase/Resend provisioning, and production deployment remain a following phase.
- Build locally on this Mac. No Hooli dependency, database, accounts, or external integration beyond the existing Jev API.
- Keep roster and palette in static JSON. Preserve stable IDs and their documented meanings.
- Crowd Impact scoring is authorized locally. Keep its versioned weights separate from the palette/prompt; score saved results without rewriting them or calling Jev.
- Secrets belong only in ignored local environment files or the hosting provider's server environment. Never print, commit, or expose them to the browser.
- Run `npm run check`, relevant browser tests, and `npm run build` for meaningful implementation changes. Browser tests must mock Jev. Run paid live tests explicitly and sparingly.
- Keep validation evidence and the checklist current. Do not claim a deploy or user acceptance from a successful build.
- Production deployment requires a separate user request.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
