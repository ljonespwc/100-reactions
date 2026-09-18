# Milestone 1 validation — September 18, 2026

## Local environment

- Next.js 16.3.5, React 19.2.8, TypeScript; Node 22.16.0 for checks and runtime.
- Project: `/Users/lancejones/projects/100-reactions`.
- Server: `http://127.0.0.1:3100`, bound to loopback.
- Authenticated `GET https://api.typesafe.ai/v1/models` returned HTTP 200 with the stored Jev credential.
- No Vercel deployment or Supabase resource was created.

## Automated checks

- ESLint: passed.
- Type generation and TypeScript: passed.
- Unit/integration tests: 11 passed.
- Playwright: 6 passed, covering three scenarios at desktop and mobile sizes.
- Production build: passed; static home page and dynamic `/api/react` route.

The tests verify the 100-entry datasets against the canonical spec, full per-person prompts, Unicode input limits, bounded batch concurrency, complete result validation, retry/deadline behaviour, rejected invalid input, and the real route's local-origin handling. Browser tests cover initial state, explicit submission, complete reveal, failed-event retry with an edited draft, rejected partial results, and no horizontal overflow. All automated provider/browser requests are mocked.

## Observed live provider run

Event: “Starting tomorrow, everyone gets a three-day weekend.”

- Recorded at 2026-09-18T22:46:14Z.
- Model returned: `jev-1.13.0`.
- Five batches of 20 characters; maximum three in flight.
- 100 valid reactions; 17 distinct selected reaction IDs.
- Aggregate provider-call elapsed time: **1,325 ms**.
- Provider-reported total input usage: **204,747 tokens**.
- Estimated input cost at $0.042/million: **$0.008599374**, approximately **0.86 US cents**.

Selected examples: Mom 😃, single parent ⚖️, grandparent 😋, college student 😰, elementary school teacher 😃. The most frequent selection was “Wants to examine the details” (26 people). This is interesting initial variation, but broader prompt-quality evaluation is still needed; this is not evidence of realistic population modelling.

The larger token usage confirms that one 100-question request would not fit the documented 64k total request context with this repeated palette. Batching is necessary with the current request representation. The five-batch format was accepted in this observed test.

## Real browser path

The first real browser submission exposed a difference between Next's internal `localhost` URL and the browser's `127.0.0.1` Host. The same-origin check was corrected to use the incoming Host, and a route-level regression test was added.

After the fix, a second real full-crowd evaluation through the page succeeded:

- 100 people rendered, all 100 received evaluated reactions.
- Browser resource timing for `/api/react`: **1,018 ms** (request/response timing, not a separately measured paint time).
- Completion status and submitted event matched the displayed results.
- No JavaScript page error or Next error overlay observed on the successful path.
- Desktop 1440×1000 and mobile 390×844 were visually inspected; mobile uses three columns.

Screenshots and the detailed first live result are in ignored `work/` on the original machine, not committed fixtures. The browser live response was a separate real model call; some reactions differed from the first run, so exact determinism is not claimed.

## Limits and remaining work

These are two successful full-crowd calls, not a latency benchmark, median, or p95. Only the first run collected cost data. No numeric latency promise is made.

Lance's hands-on review remains outstanding. Individual browsing, grouped reactions, and Spotlight have not been implemented. Public deployment still needs hosting configuration and request/spend controls. The current server is intended for local use.
