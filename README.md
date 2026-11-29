# WaterPulse Costa Rica

A fictional-but-rigorous water distribution planning demo for **Moracia** (San Antonio, Nicoya,
Guanacaste) plus a read-only research library covering nine documented Costa Rican localities.
One public monorepo produces two independent surfaces:

- **Mobile app (installable PWA)** — anonymous sample session: load sample → validate →
  allocate → save → retrieve the same plan after refresh.
- **Public website** — explains who, what, and why (SDG 6.1 framing), plus the shared
  research library.

> **Public disclaimer (EN):** Tank capacities, locations, population figures, costs and
> distribution parameters are configurable. Sample values do not represent confirmed
> government allocations. No real government alerts or payments are sent.
>
> **ES:** Las capacidades, ubicaciones, cifras de población, costos y parámetros de
> distribución son configurables. Los valores de ejemplo no representan asignaciones
> gubernamentales confirmadas. No se envían alertas gubernamentales ni pagos reales.

Moracia is the **only functional sample region**. The other nine localities are read-only
research profiles on both surfaces (R14/R25): documented evidence, never operational data.
No real payments, no real dispatch, no IoT, no water-safety certification, no personal data.

## Architecture

- **Runtime:** Node 24 LTS (pinned in `.nvmrc`/`engines`), npm workspaces, TypeScript strict.
- **Apps:** `apps/pwa` (React 19 + react-router, hand-written service worker + manifest),
  `apps/website` (same stack, separate build/origin).
- **Shared packages:** `packages/domain` (Zod schemas, deterministic whole-litre allocation,
  summarize with known-vs-unknown blocking), `packages/research` (validated research data +
  shared views), `packages/ui` (i18n EN/ES, light/dark theme tokens, accessible primitives).
- **Data (source of truth):** `data/moracia-sample.json` (fixture), `expected-baseline.json`
  (oracle), `edge-fixtures.json` (edge cases), `research-regions.json` + `sources.json`
  (public research), described in `data/README.md`.
- **Backend:** Supabase PostgreSQL with row-level security: `demo_sessions` carry one
  JSONB `state` per anonymous owner (ADR-005, owner-approved), `plans` store immutable
  input+result snapshots, and SECURITY DEFINER RPCs (`start_demo`, `save_plan`,
  `update_config`, `preview_plan`, `record_stock`, `update_zone`, `update_tank`,
  `delete_demo`) recompute allocation server-side in PL/pgSQL with bigint math.
- The PWA uses the cloud backend for authoritative saves. Connection failures show retry and preserve drafts. A clearly labelled **LOCAL SAMPLE PREVIEW** requires an explicit separate choice and does not satisfy cloud persistence.

## Getting started

```bash
npm ci                     # reproducible install from lockfile
npm run test               # unit tests (domain, data contracts, gated DB tests)
npm run lint               # eslint
npm run typecheck          # tsc --noEmit (strict)
npm run build:app          # production build -> apps/pwa/dist
npm run build:site         # production build -> apps/website/dist
npm run dev:app            # dev server 127.0.0.1:5173
npm run dev:site           # dev server 127.0.0.1:5174
npm run icons              # regenerate PWA PNG icons (scripts/gen-icons.mjs)
npm run test:e2e           # Playwright e2e (build first; uses system Edge/Chrome)
```

Environment: copy `.env.example` to `.env` and fill `VITE_SUPABASE_URL`,
`VITE_SUPABASE_PUBLISHABLE_KEY` (publishable keys are safe in the client; the secret key
never belongs in this repo, logs, or chat). `VITE_APP_URL`/`VITE_SITE_URL` cross-link the
two deployed surfaces. **Never commit `.env`.**

## Supabase setup (owner, dashboard)

1. Apply migrations **in order** once you have the connection string from the Connect dialog
   (session pooler): `npx supabase db push` with `SUPABASE_DB_URL` set, or run the SQL in
   `supabase/migrations/*` from your SQL editor.
2. Authentication → Providers → enable **Anonymous users**.
3. Required abuse protection: Turnstile CAPTCHA (site key in `.env`, secret in dashboard).
   See `docs/critical-while-you-away.txt` for the exact steps and current blockers.

## Testing

- `tests/allocation.test.ts` — AC03 oracle parity (pooled/local), edge fixtures
  (missing/stale/duplicate/invalid/future/zero), conservation invariants.
- `tests/data.test.ts` — research/source schema validation, oracle self-consistency,
  migration-embedded fixture parity.
- `tests/db-security.test.ts` — runs automatically when `SUPABASE_DB_URL` and
  `SUPABASE_MIGRATIONS_APPLIED=1` are set: PL/pgSQL oracle parity against the live DB,
  role/grant denials for anon/authenticated, RLS zero-row checks.
- `tests/e2e/*` — Playwright core flows (save/retrieve, locale/theme, research, website).
- CI (`.github/workflows/ci.yml`): clean install, lint, typecheck, unit tests, both builds,
  tracked-file secret scan.

## Deployment (Cloudflare Pages)

Two separate Pages projects from this repo, or direct upload of `apps/*/dist` via
`wrangler pages deploy` (see `docs/critical-while-you-away.txt` §6). `_redirects` (SPA
fallback) and `_headers` (CSP pinned to the Supabase origin, no-sniff, DENY framing,
permissions-policy, HSTS) ship in both builds.

## Security and privacy

Anonymous session-scoped data only; RLS with owner policies; table grants revoked from
anon/authenticated; RPCs are SECURITY DEFINER with `set search_path=''` executed by a
dedicated least-privilege role; no service keys in the client; service worker never caches
auth/data responses; audit events are non-identifying; retention 30 days (sessions) /
90 days (audit) enforced by `expires_at` policies with a documented manual purge runbook.

## Sources, licences and credits

Data provenance and limitations live in `data/README.md`, `data/sources.json` and the
per-profile `limits` fields. Third-party content is linked and paraphrased only; the
hackathon guide is not redistributed here. AI assistance was used for research, planning, implementation and verification. Human release review remains required; core allocation math is
pair-implemented (TypeScript reference + PL/pgSQL canonical) and cross-checked against an
independently supplied oracle. The willingness-to-pay/revenue hypothesis is intentionally
unevaluated per owner instruction.

## Project status

See `docs/dev-tracker-v1.0.md` (live statuses, evidence, defect log, decisions) and
`docs/critical-while-you-away.txt` for current deployment notes. Planning documents in
`docs/` are drafts reconciled against actual implementation as the tracker records
evidence; nothing in this repo claims verified real-world impact.

## Current candidate verification

Branch: `feature/wp03-scaffold`. Supabase migrations 0001–0005 are applied. Cloud API save/retrieve, idempotency, isolation and denied direct writes passed; CAPTCHA rejects tokenless signup. Both Pages projects are configured; deployment verification is recorded in `evidence/verification.md`. The full dossier revision remains deferred. Physical iPhone and screen-reader testing remain owner steps.
