# WaterPulse Costa Rica — Final technical development plan

**Version:** 1.0 · **Status:** approved planning baseline; implementation not started · **Owner:** Kaushal Kathiria (solo) · **Release target:** v1.0.0

## 1. Decision and release objectives
Deliver a functional, installable phone PWA and a separate public website, independently hosted over HTTPS and built from one public GitHub monorepo. Moracia is the only operational demonstration region. Nine other localities are a shared, bilingual, read-only research library. The core task is load sample → validate → allocate → save → retrieve the exact saved plan on an independent phone. Keep research, fictional operational records and real-world claims separate. No live authority messages, payment collection, real dispatch, or water quality certification. User-controlled configuration, light/dark, English default with Spanish, and accessible weak-connection behavior are product requirements. All additional requirements are defined in `requirements.md` and `acceptance-criteria.md`; the tracker is `docs/dev-tracker-v1.0.md`.

### Scope hierarchy
| Priority | Scope | Release rule |
|---|---|---|
| P0 / core | Independent PWA + website; secure sample session, stock, demand, allocation, confirmed save/retrieve; data quality, error recovery, public code, core test and documentation; EN/ES and themes on core screens | Do not declare ready until verified or clearly disclose a blocker |
| P1 / approved secondary | Zone/tank/config admin, simulated real-time requests and delivery, funding and research library on both surfaces, basic map/list, deletion/accessibility/security, all planned public content | Implement after core is stable; disclose any partial behavior |
| P2 / refinements | More visual dashboards, expanded historical charts, additional automated tests, richer map/schematic, operational polish | Never jeopardize P0 or misrepresent scope |
| Future only | Live IoT, official dispatch and notifications, real donations, physical route optimization, full multi-tenant utility permissions, production SLA, field pilots | Do not implement or claim without separate authorization and verification |

No change of provider, real-world recipient, primary goal/locality, public repository, language, or functional/research scope without explicit owner approval. Keep a decision log for smaller implementation choices and explain tradeoffs.

## 2. Technology decision (ADR-001)
Use a static SPA architecture rather than Next.js server rendering: two Vite build outputs deploy naturally to Cloudflare Pages, with shared domain contracts and one managed database. React/TypeScript offers fast development and standard tooling. Do not add a second API framework or ORM; Postgres migrations and typed Supabase RPCs are the backend. Keep all network access behind typed data services and no uncontrolled client-only authoritative writes.

| Layer | Selected approach | Reason |
|---|---|---|
| Runtime | Supported Node.js LTS (prefer Node 22 or newer supported LTS) + npm workspaces | Pin exact compatible runtime in `.nvmrc`/engines, lockfile; no preview versions |
| UI | React 19, TypeScript strict, Vite stable, React Router, CSS variables + Tailwind stable if useful | Separate static builds, shared UI, responsive and accessible |
| Components/icons | Native semantic elements first; lightweight accessible primitives, Lucide where licensed | Avoid excess dependencies, use labelled controls |
| Domain/validation | Zod, integer/fixed-precision model; typed database interfaces | Shared input contracts; server recomputation authoritative |
| Data access | Supabase JS v2, TanStack Query or minimal typed query layer, PostgreSQL RPC | RLS + atomic server operations; cache invalidation |
| Auth | Supabase anonymous sign-in with CAPTCHA/Turnstile | No account registration; session isolation; no real identity collection |
| Realtime | Supabase Postgres Changes on scoped request/delivery tables | Subscribe only to own session, reconnect/refetch; fallback refresh |
| PWA | Web app manifest, icons, service worker via stable Vite PWA/Workbox plugin | Installability where supported; app-shell/public content cache only |
| Maps | MapLibre GL JS, OSM-compatible permitted tiles or no-token schematic/list | No fabricated coordinates, no maps dependency on core workflow |
| Tests | Vitest, Playwright, pgTAP or SQL assertion integration, axe tooling | Deterministic domain, database, browser and accessibility evidence |
| Quality | ESLint, Prettier, TypeScript noEmit, GitHub Actions | Repeatable builds and checks |
| Hosting | Cloudflare Pages, separate site/app projects; Supabase Free project | No paid API or custom domain required; check actual quotas before use |

During setup inspect current official docs and peer dependencies, choose compatible stable releases, pin exact versions in lockfile and commit them. Do not invent version numbers or bypass peer dependency/security errors. Record the resolved stack, licence inventory and any deviations. Provider references: `data/sources.json` T1–T11.

## 3. Repository and artifact architecture
Proposed structure (documentation only; no application code exists yet):

```text
waterpulse-costa-rica/
  AGENTS.md
  README.md                         # actual project instructions after build
  requirements.md
  acceptance-criteria.md
  package.json / package-lock.json / .nvmrc / .env.example / .gitignore
  apps/
    pwa/                            # routes, app shell, service worker, manifest
    website/                        # public research/landing, independent origin
  packages/
    domain/                         # pure types, schema, calculation reference
    research/                       # read-only data loader and detail presenter
    ui/                             # accessible shared controls/theme/localization
  data/                             # supplied JSON fixture, oracle, research, sources
  supabase/
    migrations/                     # forward-only SQL migrations, RLS, RPC
    tests/                          # authorization, integrity and atomicity tests
  tests/e2e/                        # both surfaces, separate sessions, failure cases
  docs/                             # all drafts, plan, tracker, actual evidence links
  evidence/                         # sanitized output, screenshots, observed results
  .github/workflows/                # CI checks, no secret committed
  LICENSE / THIRD_PARTY_NOTICES.md
```

Keep private account configuration outside repo; public key and endpoint are browser-safe only with enforced RLS and narrow RPC authorization. The sanitized dossier may be retained as a local reference; do not publish the supplied event PDF or third-party protected content. `data/` is the single source of truth; both builds import shared research, not copied datasets. Prefer workspace build commands run from repo root. Separate Pages projects named `waterpulse-cr-app` and `waterpulse-cr-site` are suggestions, not actual allocated URLs.

## 4. Architecture and trust boundaries
```text
Public website (Cloudflare Pages origin A)     Mobile PWA (Pages origin B)
         | links to independently deployed app            |
         | shares static research/UI packages             | anonymous sign-in + CAPTCHA
         +---------------- shared data -------------------+--> Supabase Auth
                                                          | JWT / publishable key
                                                          v
                                        Supabase Data API (RLS) / restricted RPC
                                                          |
                                       Postgres: owner-scoped session + region tables
                                                          |
                                        Realtime: scoped request/delivery updates
```
The website does not need authenticated database access. PWA owns operational state; neither surface uses the local laptop in deployed mode. Anonymous auth creates a pseudonymous technical identifier; no signup form, email, phone, payment or real beneficiary record. UI role switch represents Citizen, Operator, Authority and Admin views within the same isolated sample workspace; never claim official identity. In demo mode a session may explore all simulated roles; this is not real RBAC. Real administrator/operator roles require server-managed membership, separate organizations and explicit authorization in a future pilot. Admin configuration is scoped to the user's own fictional session. For demo, use server session owner as the actual authorization boundary.

## 5. Data architecture (ADR-002)
### Model and keys
Retain original IDs as text (`Z01`, `T01`); use server-generated UUID storage identifiers where convenient. `demo_sessions.id` UUID; `owner_uid` from `auth.uid()`, unique active session per UID (or owner-scoped session list with explicit selection). Every mutable operational table has `session_id`, `region_id`, `is_sample=true`, created/updated UTC timestamps. Composite foreign keys and uniqueness on `(session_id,region_id,id)` prevent cross-region/session references. Only operational `moracia` is allowed. Research records are bundled read-only JSON, no writable database endpoints. Server seed validates the fixed fixture and cannot insert real records.

| Table | Critical fields / integrity | Read / mutation |
|---|---|---|
| demo_sessions | id, owner_uid, expires_at, revision, sample_version, created_at | owner-only; create/reset/delete via RPC |
| session_config | demand rate, horizon, replay timestamp, freshness, mode, transfer flag, FX value/date/status, threshold, tank cost | owner read; bounded update via RPC bumps revision |
| zones | ID text, bilingual name, population nullable, priority, essential reserve, coordinates nullable | owner read; scoped configuration mutation; do not delete referenced zone without validation |
| tanks | ID text, zone FK, capacity positive, stock nullable <= capacity, measured_at, duplicate_of, status | owner read; scoped stock/config edit; retain readings history |
| readings | tank FK, nullable stock, observed_at, recorded_at, status, prior reading ref | append via RPC; immutable history; current pointer validated |
| plans | ID, unique idempotency key/session, input revision, mode, snapshot JSON, totals, created_at | immutable saved snapshot; owner read; save RPC recomputes |
| plan_items | plan + zone FK, demand, allocated, deficit, transfer, reserve, reason | immutable; bounded values; owner read |
| deliveries | ID, zone/tank FK, litres positive, status, confirmed_at, idempotency key, request link | planned/confirmed/cancelled; transactional confirm |
| requests | ID, plan/zone FK or seed origin, litres, urgency, state, recipient_simulated, version | scoped create/transition; unique plan+zone active request |
| request_events | request FK, from/to, event_at, actor simulated role, outcome | append; owner read; server event |
| campaigns | ID, zone FK, estimated goal_crc, confirmed support separate | owner read; configuration update |
| pledges | ID, campaign FK, kind, amount_crc, status, idempotency key | owner read; simulated create/transition only |
| audit_events | event type, timestamp, safe non-identifying event code, outcome; optional owner-scoped reference | server insert; no raw JWT/secret/PII; no client update |

Database checks: positive finite bounded decimal values, integer litres non-negative, stock <= capacity, strict enums, valid coordinate ranges (both null or both valid), date/time validity, references and state transitions. Use bounded domain limits e.g. 1–50 zones, 1–100 tanks per demo, 0–1,000,000 people per zone, 1–1,000 L/person/day, horizon 0.25–30 days, capacity 1–10,000,000 L, freshness 1–168 h, integer CRC amounts <= safe configured bound. Treat bounds as configurable schema policy, not physical facts. Use fixed precision decimals or integer-scaled quantities, not binary rounding for money. All aggregate calculations safe within JS integer limits; server numeric arithmetic canonical. Track revisions on changes affecting calculations. Add indexes for owner UID, `(session_id,region_id)`, child FKs, `(session_id,created_at desc)`, active request status and idempotency constraints. Paginate historical records, limit request size, cap rows and active sessions. No records from other research regions enter totals.

### Time and provenance
Store UTC ISO 8601 timestamps; display `America/Costa_Rica` with local offset and explicit sample replay timestamp. Submission timestamp is `America/Toronto`. Use `Intl` for locale; CRC and USD currency codes visible. Sample replay at 2026-11-28T16:00:00Z makes baseline deterministic; do not silently replace it with wall clock or present as live field state. New real-clock changes are not used for sample calculations unless the user changes the labelled replay time. `null`/blank/unknown/missing key = unknown, never zero/false/current. Known zero is valid. Unknown/future/stale/duplicate unresolved or unavailable stock blocks definitive allocation. Historical regional evidence stores source, period, scope, status and limits. Read-only research data has nullable numbers; render Unknown in both languages.

## 6. Backend API contracts (ADR-003)
Use a typed Supabase data service. Query only owner-visible rows using RLS, never trust client-provided owner ID, role, region or totals. Mutations use reviewed transactional RPC functions; the table write grants are revoked from `anon`/`authenticated` for sensitive data. RPCs derive identity from `auth.uid()`, ensure sample session belongs to caller, verify `moracia`, validate limits, use fixed schema-qualified names and reject forbidden operations. Prefer `SECURITY INVOKER` where safely possible; for narrow privileged mutation functions that need revoked table writes, use a dedicated least-privilege owner, hardened `SECURITY DEFINER`, `SET search_path=''`, fully qualified references, revoke PUBLIC/anon EXECUTE and grant only `authenticated`. Do not accept arbitrary SQL, dynamic table names, caller-supplied owner or arbitrary JSON records. No service-role key in client. Define typed error envelope: stable code, user-safe message key, retryable, optional field errors; no raw SQL stack trace. Only show success after database response. Verify all access via tests, including direct API bypass.

| Operation / contract | Inputs | Transaction / result |
|---|---|---|
| `start_demo` | sample fixture version, idempotency key | create owned session and fixed fixture once; return revision and summary; safe repeated call |
| `get_dashboard` / owner reads | session ID | scoped snapshot with known and unknown status, source mode and revision |
| `update_config` | session ID, expected revision, bounded config patch | validate allowed fields, update revision; conflict response |
| `upsert_zone` / `upsert_tank` | session ID, IDs, expected revision, validated fields | scoped config, consistent references and max counts; preserve history |
| `record_stock` | session, tank ID, stock nullable, measured time, expected revision | validate capacity/timestamp, append reading and update pointer/revision |
| `preview_allocation` | session, revision, mode, horizon, reserve policy | canonical server calculation; return plan items, blockers, transfer assumptions and revision |
| `save_plan` | session, preview revision and approved settings, unique request key | lock session, verify revision, recompute canonical allocation, insert plan+items atomically; return plan ID; idempotent retry |
| `get_saved_plan` / list | session, plan ID / page cursor | RLS owner read; exact immutable snapshot |
| `create_shortage_request` | session, saved plan ID, zone ID, idempotency key | derive shortage amount from saved item, reject no shortage or stale plan unless explicitly historical; simulation label |
| `transition_request` | session, request ID, expected version, target state | validate state machine, version and actor view; append event; no external integration |
| `confirm_delivery` | session, delivery ID, expected version, key | lock relevant rows, verify planned, capacity, linked request, confirm once; increment stock, append reading, update request and revision atomically |
| `create_pledge` / transition | session, campaign, kind, amount, key | validate CRC, allowed states; only simulated totals; idempotent |
| `reset_demo` / `delete_demo` | owned session, explicit confirmation | remove owned operational rows; reset seeds fresh state; delete removes session; clear client cache/drafts and sign out when applicable |
| `cleanup_expired` | privileged scheduled/maintenance identity only | enforce expiry, delete eligible rows; no client EXECUTE; retain policy-compliant sanitized audit; document real mechanism |

Use Postgres row locks, unique idempotency constraints and expected revision for concurrency. Return prior committed operation on safe repeated same key; reject key reuse with different payload. Do not count planned delivery as stock. Saved allocation is a plan, not physical consumption; creating/saving a plan does not change stock. A real distribution event is not implemented; confirmed fictional refill updates stock only. Realtime notifications reflect committed DB changes, not optimistic state. SQL errors fail atomically. Database function/search-path and grants must be tested; RLS policies restricted to own session and active region. Use server-created owner scope for writes, and no untrusted metadata for authorization.

## 7. Allocation algorithm & mathematical acceptance (ADR-004)
**Definitions:** demand per zone = ceiling(population × configured L/person/day × planning days), plus separately approved essential-service demand only if not already counted (baseline zero; prevent double-count). Reserve is part of demand, not extra stock. Compute known usable stock from latest valid unique readings in active sample region. Exclude stale/unknown/unresolved duplicates and report known partial volume; block definitive plan if any required input is not resolved. A current known zero is legitimate. Do not include planned deliveries. No water-quality certification: sample status only, real supply would need operator clearance.

**Two explicit modes:**
- `local_only`: allocate from usable stock in each zone to its own demand; no inferred ability to transport water, no reallocation across zones. If a zone has excess stock it remains unallocated.
- `pooled_simulation`: sample default, only after clear statement that transfer is assumed possible and not dispatched. Sum usable stock, allocate reserves first. If reserves exceed pool, share reserve proportionally with largest-remainder rounding; disclose reserve unmet. Then distribute remaining volume proportionally to remaining demand, capped by demand and pool. Report per-zone net transfer (allocation minus local stock) and residual; match positive transfer needs to available surplus after local allocations. No real routes, timing, vehicle feasibility or authorization implied. If real transfer data is unavailable, use local-only in any future field context. Do not infer transfers or use algorithm to move water without approvals.

**Rounding and invariants:** use exact numeric proportional shares; floor each, allocate remaining integer litres by descending fractional remainder and stable zone-ID tie-break, skip capped zones; never allocate more than min(total demand, usable stock). Handle zero supply and zero demand explicitly (fulfilment denominator zero → not applicable). Reserve <= demand; if infeasible label; priorities may specify approved essential-service reserves, not arbitrary donor preference. Calculations must be deterministic across server and tests. Calculate deficit = max(demand − allocation,0). Total deficit sum, allocation sum and remaining supply reconcile. Snapshot source readings, assumptions, replay timestamp, inputs and algorithm version. Validate client preview against server on save; server is authority.

| Zone | Population | Known stock L | Demand L | Pooled alloc L | Pooled unmet L | Net transfer L |
|---|---:|---:|---:|---:|---:|---:|
| Z01 | 400 | 1,500 | 6,000 | 3,200 | 2,800 | +1,700 |
| Z02 | 300 | 3,000 | 4,500 | 2,400 | 2,100 | -600 |
| Z03 | 250 | 2,500 | 3,750 | 2,000 | 1,750 | -500 |
| Z04 | 250 | 2,000 | 3,750 | 2,000 | 1,750 | 0 |
| Z05 | 300 | 3,000 | 4,500 | 2,400 | 2,100 | -600 |
| Total | 1,500 | 12,000 | 22,500 | 12,000 | 10,500 | 0 |

53.33% fulfilled; 8 L per person in pooled simulation. No reserve configured. Local-only = local stock allocation here. Forecast stockout estimate (not measured forecast): stock / configured demand per day × 24 h, only when both known and rate >0; zero stock → 0 h, demand zero → not applicable; use local stock and clearly label input assumptions. Critical threshold configurable; a simulated request uses saved plan deficit, not old R01 sample request. Request status is separate from plan. No claim that emergency benchmark meets safe drinking-water service standard.

## 8. Real-time coordination and funding
### Request lifecycle
`open → acknowledged → scheduled → delivered → resolved` with explicit permitted transitions. `cancelled` allowed only before delivery; preserve audit. Link a planned delivery to request with intended litres; partial deliveries record confirmed litres and remaining requirement; keep request scheduled until covered or authorized resolution with explanation in simulation. No arbitrary negative quantities; do not mark resolved while remaining >0 without disclosed simulated closure reason. Confirmation is idempotent and atomic, updates tank stock within capacity and creates a new reading. Pooled plan itself does not debit stock. Historical R01 seed is not auto-recreated from new plan. New simulated alerts may be auto-generated on saved shortage via explicit setting, or one-click from plan; deduplicate per plan/zone and label simulated at all stages. Subscribe to scoped Realtime events; filter session, enforce RLS, refetch authoritative rows after event/reconnect; show connectivity, fallback manual refresh/poll if channel fails. No external email, SMS or push to actual government.

### Infrastructure and donation
Capacity scenario = tank count × 22,000 L configurable; actual available stock separate. Cost = count × installed cost allowance; CRC authoritative, USD approximate if rate undated, show date/status; do not silently convert. Goal less confirmed government/in-kind support (only known/explicit sample), pledges and received_simulated tracked separately; no actual funds. Support categories individual/CSR/materials/transport, fictional no real donor identifiers. Positive integer CRC amount, cap or clearly show excess pledges, prevent repeated submission. Funding goal and donor status never affect allocation priority. Do not ask for card, bank or personal information. Research pages contain potential channels, not confirmed sponsors. Provide short explanatory notice about approved ASADA/nonprofit partner before any real collection.

## 9. Product experience and route design
Visual system: water-themed teal/navy, high contrast, system fonts, simple accessible charts and text labels. Use semantic landmarks, skip link, mobile bottom navigation or concise drawer, responsive desktop sidebar. Keep core action reachable without map, registration or install. Theme tokens central, persist preference with safe local storage; English default, Spanish complete for buttons, errors, notices, dates, units, research cards. Change document `lang`. Avoid chart-only information. Use empty, loading, partial, error, offline, success states for every data view.

| Surface / route | Purpose / acceptance |
|---|---|
| Website `/` | Clear problem, who helps, SDG, try demo link to separate PWA |
| Website `/research`, `/research/:slug` | Nine read-only profiles, shared sources, dated evidence/proposals and unknowns |
| Website `/evidence` or section | Moracia research, current methods, assumptions, testimony, funding concept, ethics and credits |
| PWA `/` / `/dashboard` | Start/resume demo, prominent SAMPLE banner, known stock/demand/deficit, connectivity and replay timestamp |
| PWA `/allocation` | Inputs, local/pooled mode, explain assumptions, preview, save, errors/retry |
| PWA `/plans`, `/plans/:id` | Persistent saved plan list and exact snapshot details |
| PWA `/zones` / `/admin` | Scoped config, editable zone/tank, stock, capacities, population, limits, reset/delete |
| PWA `/requests` | Simulated operator/authority view, alerts, state transitions, delivery confirmation |
| PWA `/funding` | Sponsor a Water Hub: scenario, simulated pledges and transparency |
| PWA `/research`, `/research/:slug` | Same nine research profiles; no operational controls, future role clearly hypothetical |
| PWA `/settings` | Language/theme, sample replay, privacy, data reset/delete; configuration note |

### Research library design
Render from one validated `research-regions.json` and `sources.json`; each card shows name, locality, category, research-only status, evidence period, problem and proposed solution. Reusable detail page: existing response, affected population/supply/demand/gap (null → Unknown), short/long solutions, estimated cost/timeline (unknown unless verified), geographic/technical feasibility gates, funding possibilities, future WaterPulse role, source links, publication/review date and limits. Do not force map coordinates: locality text and map link or schematic only; no fabricated site pin. Research-only entities never become selectable in allocation/admin/API; future activation requires data, permission and implementation. Validate all nine slugs in both builds; use plain text rendering and safe external link handling.

## 10. Security and privacy engineering
Threat model: anonymous abuse, cross-session leakage, malicious input, forged owner/region/role, XSS from source text, dependency compromise, accidental secret exposure, replay/double mutation, cache leakage, denial of service and misleading success. Controls:
- Enable RLS for every exposed operational table, owner membership policy and explicit grants; default deny, no universal `using(true)` on mutable data. SQL/RPC must verify identity independently. Test sessions A/B and unauthenticated requests, direct DML and Realtime. Use RLS as actual authorization, UI roles only simulations. Restrict `anon` and `PUBLIC` RPC grants; no service role in browser/public GitHub.
- Enable anonymous sign-in abuse protection (Turnstile/invisible CAPTCHA if available). Do not disable authentication/RLS to unblock demo. Bound session count/rows, payload size, rates and repeated operations. Use provider limits and server-side throttling where feasible; record unimplemented controls. Use MFA on owner cloud accounts, least-privilege credentials; never share secrets in prompts/chat/repo.
- HTTPS; CSP tailored to actual Supabase HTTPS/WSS and approved map/Turnstile endpoints; strict default source, no unsafe eval, frame-ancestors none, nosniff, referrer policy, Permissions-Policy restrictive except required features. Verify CSP doesn't break demo. Avoid `dangerouslySetInnerHTML`, sanitize any rich content, validate URL scheme; no untrusted script or inline secrets. CORS is not authorization.
- Public `.env.example` placeholders only; local ignored `.env*` except example, no access tokens in logs/screenshot/CI output. Publishable key can be public by design, private service keys cannot. Run secret scan on worktree and staged history before push; if secret exposed stop, rotate and remediate. Dependency audit, pin lockfile, remove unused packages, record licences; do not claim vulnerability-free.
- Data minimization: only fictional aggregates and anonymous technical IDs, no real beneficiary/payment details. No live analytics/tracking by default. Service worker caches static assets and public research only; never cache authenticated REST, Realtime, auth responses, plans or private tokens in CacheStorage. Preserve only fictional unsaved draft in scoped local storage/IndexedDB; clear on logout/delete, label unsynced. On shared device caution and reset. Do not expose private plan links that bypass authorization.
- Logging: structured safe event IDs, outcome, UTC, route and release; no request payloads, tokens, real identity or water safety claims. Audit mutation outcome, plan/save, transitions and configuration changes server-side, immutable to client. Review error reporting and provider logs. No paid monitoring required; local diagnostics and provider dashboards suffice for demo.

Retention: public research and original fixtures maintained indefinitely with sources; session and operational demo rows 30 days, sanitized security/audit 90 days. Store `expires_at`; enforce expiry in authorization and purge via available protected scheduled mechanism (e.g., pg_cron if enabled) or documented manual SQL/maintenance runbook; verify actual deletion. Do not claim automated cleanup if unavailable. Delete/reset removes only owner rows and local draft/cache; technical Auth user cleanup requires privileged approved process, note actual behavior. Audit retention excludes direct identifiers where possible. Test expiry and cross-session deletion. No real deployment before field consent, operator authority and legal/engineering review.

## 11. Offline, performance, reliability and scalability
- PWA manifest has name, short name, id/start URL/scope, display standalone, theme/background colors, original 192/512 icons and maskable icon; use HTTPS. Service worker precaches shell, hashed assets, language and research; update prompt; avoid stale HTML after deploy. Runtime cache only permitted public assets; no bulk tile prefetch. Show install guidance per browser; app works in browser without install.
- Offline banner, cached public content and local draft; authoritative saves need internet. Never mark synced without response. Retry uses same idempotency key; prevent double click, exponential bounded backoff for transient requests, explicit retry for user actions. Preserve draft after failure; stale/revision conflict prompts refresh/recalculate. On reconnect refetch canonical state. No offline autonomous dispatch or donation processing.
- Lazy-load map and secondary routes, tree-shake icons, no huge images, use static vector graphics, compress assets and split code by route. Target core route initial JS budget ~300 KB gzip excluding lazy map; measure actual build size, not a claim. Limit repeated network calls, paginate plans/requests, index RLS predicates, debounce updates, use query cache scoped to session and invalidate only affected keys. On slow mobile verify usable first content and core task. Target LCP <=2.5 s, INP <=200 ms and CLS <=0.1 on representative conditions when measurable; report actual device/environment, not synthetic guarantees.
- Database canonical transactions, constraints, revision, idempotency, indexes. Load testing with bounded fictional workload in local/test environment (e.g., 20 independent sessions, no third-party abuse); measure p95 and errors, disclose if untested. Future scale via region/organization membership, indexes, query pagination, connection pooling and capacity review; no active multi-region operational data in demo. No claim of production-grade SLA or unlimited free resources.
- Free-tier constraints: monitor Supabase database/auth/realtime quotas and possible inactivity pausing; Cloudflare deploy quotas/build limits; don't rely on guaranteed managed backups/PITR on free plan. Export only schema and fictional sample/state when needed, use reproducible migrations and fixtures. Document tested restoration in separate test project; if not tested, mark pending. Recovery: redeploy previous verified Pages build from tag, database additive migrations/forward fix, stop writes if integrity suspect; do not destructive reset remote DB; restore only approved demo data. Record evidence and limitations.

## 12. Testing and SDLC quality gates
1. Requirements and architecture reviewed; fixture/schema contracts validated, threat model and acceptance gates agreed. Create repository and branch with documentation baseline; owner confirms accounts and environment before external actions.
2. Initialize compatible packages, shared design, data validation and CI. Implement domain/reference oracle and tests first; implement backend migrations and tests. Verify DB policy/grant and transaction behavior before deployed use.
3. Implement core PWA workflow and persistence, then separately deployed site. Run normal/missing/failure tests and isolated session tests. Add approved secondary modules and common research library, admin, localization/theme and PWA install/offline. Keep tracker statuses truthful.
4. Run unit, schema/RLS integration, E2E, accessibility, mobile/browser, weak-connection and dependency/secret checks. Use actual observed output; capture evidence. CI: clean install from lockfile, lint/typecheck/unit tests/build both surfaces; E2E and DB checks when environment available. Never hardcode a passing status. Test preview and production environment; do not confuse emulator and physical device.
5. Verify public repository and both independently hosted URLs, fresh phone sample task save/retrieve, data isolation and safe notices. Freeze actual release, tag only tested commit, link matching artifacts. Complete eight documentation drafts and previous dossier scope update with actual status. Include fallback demonstration and credits. Owner performs or authorizes final hand-in.

Detailed cases are in `docs/03-test-plan-draft.md`; accessibility in `docs/04-accessibility-draft.md`; acceptance gates in `acceptance-criteria.md`. Treat failures in P0 as blockers, not reasons to skip validation. If a feature cannot be implemented, mark planned or unavailable, remove misleading controls and document gap.

## 13. Deployment runbook (planned; owner accounts required)
**GitHub:** owner creates public `waterpulse-costa-rica` repository. Verify repo URL, branch and access; initialize/clone only intended folder. Do not overwrite unrelated files or force-push. Keep owner rights notice (All Rights Reserved; subject to event and platform rights) and actual third-party notices. Use meaningful commits and public checks; don't commit environment secrets, original guide or private files. Review staged changes and scan secrets before pushing.

**Supabase:** owner creates Free project (choose suitable region and record actual). In Auth enable anonymous sign-ins, CAPTCHA/Turnstile and allowed app URLs as appropriate. Use dashboard project URL/publishable key in frontend env; private keys never in repo. Create local/test migration rehearsal; apply migrations to explicitly selected demo project only after review and permission. Enable Realtime publication for required tables and verify scoped events. Test RLS and RPC using two anonymous sessions, not service-role bypass. Configure retention mechanism if supported. Keep no real data. If dashboard access unavailable, Codex outputs exact migration/runbook and marks deployment blocked; no fake result.

**Cloudflare Pages:** connect same GitHub repo to two projects; use repo root for workspaces, build command `npm ci && npm run build:app` or `npm ci && npm run build:site` (set actual scripts; avoid redundant install if provider already installs); output directory `apps/pwa/dist` and `apps/website/dist` respectively. Pin runtime. Configure each project's required public environment variables; site gets actual app HTTPS URL; PWA gets public Supabase endpoint/key and site key. Use explicit SPA fallback for client routes and appropriate security/cache headers. Build separately, smoke test route deep links, manifest scope and auth. Once app origin known, set site app link and allowed auth/CAPTCHA host; deploy site. Use provider-issued URLs, never invented. Test public access on independent phone and browser. If Git integration unavailable, authorized direct upload of actual built static assets is fallback; still commit source and confirm deployed SHA.

**Release and hand-in:** record actual URLs, runtime/package versions, commit SHA, build logs, tests, accessibility results, source links, licences and AI credits. Tag `v1.0.0` only when release candidate matches verified commit; no false readiness. Capture timestamp with America/Toronto timezone and organizer cutoff provided by owner (29 Nov 2026, 3 PM EST). Owner confirms official team ID and submits one fixed record. Do not claim submission or corrections occurred without acknowledgement. No deployment, push or public service setup is asserted by this plan.

## 14. Risks, dependencies and decision log
| Risk / dependency | Mitigation / response |
|---|---|
| Account/access not configured | Owner sets GitHub/Cloudflare/Supabase, authorizes exact target; provide manual commands without collecting secrets |
| PWA eligibility | Guide requires independent live phone app, no app-store release; PWA not named. Ensure installable functional app, not responsive landing alone; organizer interpretation not independently confirmed |
| Anonymous abuse / cross-session writes | CAPTCHA, RLS, narrow RPC, bounds, explicit tests; fail closed |
| Free quota, inactivity or tile issue | Quota checks, no paid endpoints, map/list fallback, no fake cloud persistence |
| Sample fixture stale clock | Explicit replay clock, stale/future edge tests, labelled historical data |
| Physical transfer infeasible | Pooled simulation assumption visible; local-only fallback; no dispatch claim |
| External source gaps | Source status, Unknown fields, dated scope; do not invent costs or current allocations |
| Scope and feature gaps | Priority order and acceptance gates; secondary incomplete features labelled accurately |
| Missing payer hypothesis | Owner excluded evaluation; disclose rubric gap and no revenue claims |
| Retention automation unavailable | Document and test manual protected cleanup; no automatic purge claim |
| Public repo rights / guide | Preserve actual licences and no unauthorized publication of source PDF |
| Final docs differ from code | Compare requirement IDs to observed evidence; update draft, dossier and final record before hand-in |

ADR summary: static Vite monorepo; owner-scoped sample sessions; restricted SQL RPC as authority; dual allocation modes; read-only shared research; no real external integrations. Other design deviations require a written rationale and actual gap tracking. Final plan is a technical specification, not evidence of implementation.
