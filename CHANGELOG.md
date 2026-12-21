# Changelog

Template-level changes. New customer sites generated from this template inherit this file as their provenance; per-site history should be appended below the template entries.

## 2026-12-21 — godinameatsuit88 (with Devin)

- Security: migrate `@tanstack/ai` family off the zod-3-vulnerable chain — `@tanstack/ai` ^0.69.0, `@tanstack/ai-openrouter` ^0.22.0, `@tanstack/ai-react` ^0.30.4 (same generation janai-financial-website and main-sequence-events-website run in production). `@ag-ui/core` resolves to 1.0.0, no nested zod 3.x: `npm audit` zero. (PR #2)
- Chat client adapted to the new ai-react API: `useChat` keyed by `threadId` instead of `id`; localStorage persistence stores `ChatPersistedState` (`{ messages, resume? }`) instead of raw `UIMessage[]`, with legacy acceptance on read so existing visitor history survives. `/api/chat` stream accumulation is delta-only per the new adapter contract.
- Default chat models switched to `openrouter/free` (Free Models Router — individual free models rotate in and out of OpenRouter's catalogue; the router is resilient) + `nvidia/nemotron-3-ultra-550b-a55b:free` fallback. The previous default primary `nvidia/nemotron-3-super-120b-a12b:free` rotated out of the catalogue, which (combined with typo'd `nvidia/nemtron-*` env values) had silently killed production chat on main-sequence-events-website for weeks.
- **Convention decision recorded**: the OpenRouter key env var is named `OPENROUTER_JENAI_API_KEY` fleet-wide for historical reasons (janai was the first site). The name is cosmetic — key *isolation* is by value, not name: each customer site must get its own dedicated OpenRouter key in its own Vercel project (MSE received its dedicated key 2026-12-21). Renaming the variable across live sites was rejected as churn without security benefit; do not reuse one site's key value in another site's deployment.

## 2026-12-19 — godinameatsuit88 (with Devin)

- Security: pin TanStack packages to the production-proven version set instead of `"latest"` — `@tanstack/react-start` ^1.169.4, `@tanstack/react-router` ^1.170.46, router-plugin ^1.168.48, router-cli ^1.167.46, plus npm overrides `@tanstack/router-core` 1.171.39, `seroval`/`seroval-plugins` 1.6.12, `ws` 8.23.2, `postcss-selector-parser` 6.1.6 — moving past CVE-2026-102989 and the dependabot advisories. Lockfile committed for reproducible builds. Version set verified on real Vercel infra across janai-financial-website and main-sequence-events-website (upstream SSR-crash issue TanStack #8584 does not reproduce on this line). (PR #1)
