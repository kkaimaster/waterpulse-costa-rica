# WaterPulse Costa Rica — Development task tracker

Version 1.0. Owner: Kaushal Kathiria. Planning complete for this tracker; all implementation tasks NOT STARTED. Priority defines sequence, not elapsed effort. Update status to IN PROGRESS, BLOCKED, DONE or VERIFIED; DONE means code exists, VERIFIED requires acceptance evidence. Record commit/evidence links, actual deviations, blocker and next action. Never mark a test or release complete without evidence.

| ID | Priority | Task | Depends on | Exit / acceptance | Status | Evidence |
|---|---|---|---|---|---|---|
| WP01 | P0 | Confirm owner accounts and actual repo / project access | — | Authorized targets, no shared secrets | Not started | — |
| WP02 | P0 | Initialize public repo, rights notice, ignore rules and planning baseline | WP01 | Intended repo only, secret scan, no original guide PDF | Not started | — |
| WP03 | P0 | Scaffold npm workspace, pinned runtime, two Vite builds, TS strict, lint and CI | WP02 | Both builds compile, reproducible lockfile | Not started | — |
| WP04 | P0 | Validate fixtures, dictionary, source schema and shared domain contracts | WP03 | Baseline/edge/research JSON validated, original IDs retained | Not started | — |
| WP05 | P0 | Implement deterministic domain allocation reference + unit tests | WP04 | AC03 oracle, rounding, reserve, null/stale tests | Not started | — |
| WP06 | P0 | Supabase migrations: sessions, config, zones, tanks, readings, plans, items | WP04 | Constraints, composite scope, indexes, no destructive remote reset | Not started | — |
| WP07 | P0 | Auth anonymous + CAPTCHA, RLS/grants and restricted RPC boundary | WP06 | AC02 two-session allow/deny, no direct DML bypass | Not started | — |
| WP08 | P0 | Seed/start session and owner-scoped dashboard/config RPC | WP06,WP07 | Seed idempotent, unknown/stale status, bounded input | Not started | — |
| WP09 | P0 | Canonical preview and transactional save/retrieve RPC | WP05,WP07,WP08 | AC03–AC04 exact totals, atomic snapshot, retries | Not started | — |
| WP10 | P0 | PWA shell, responsive navigation, sample banner, English/Spanish + themes | WP03 | Accessible core shell, persistent preferences | Not started | — |
| WP11 | P0 | Start/resume demo, dashboard, demand/stock displays | WP08,WP10 | Baseline totals, replay label, loading/error states | Not started | — |
| WP12 | P0 | Allocation screen, validation, transfer assumption, preview, save and retry | WP09,WP11 | AC03/04, no false success, draft retained | Not started | — |
| WP13 | P0 | Saved plans list/detail and exact reload/retrieval | WP09,WP12 | AC04 verified cloud persistence | Not started | — |
| WP14 | P0 | Public site: problem, audience, SDG, app link, ethics, evidence | WP03,WP04 | Core independent surface, actual link config | Not started | — |
| WP15 | P0 | Deploy core PWA and site candidate to separate Pages projects | WP07,WP13,WP14 | HTTPS, deep links, live safe workflow | Not started | — |
| WP16 | P0 | Execute core normal/missing/failure, persistence, security tests | WP15 | T01–T07,T22–T24 evidence; fix blockers | Not started | — |
| WP17 | P1 | Admin/config UI, zone/tank edits and readings/history | WP08,WP10 | AC05 validated scoped updates/revision | Not started | — |
| WP18 | P1 | Requests, deliveries and audit migrations/RPC | WP07,WP09 | State machine, capacity, atomic/idempotent transactions | Not started | — |
| WP19 | P1 | Simulated authority inbox, stockout estimate, real-time updates | WP18,WP11 | AC06 two tabs; reconnect fallback, clear simulation | Not started | — |
| WP20 | P1 | Delivery scheduling, confirmation and status UI | WP18,WP19 | Correct one-time stock update and request status | Not started | — |
| WP21 | P1 | Funding campaign/pledge RPC and UI, calculator, CSR | WP07,WP10 | AC07 no real payment, CRC/FX label, separate totals | Not started | — |
| WP22 | P1 | Shared research library cards/detail in app and website | WP04,WP10,WP14 | AC08 nine read-only slugs, source/date/null labels | Not started | — |
| WP23 | P1 | Map/list and locality fallback | WP04,WP11,WP22 | No invented pins, accessible fallback | Not started | — |
| WP24 | P1 | Manifest, icons, service worker, offline draft and retry | WP10,WP12 | AC10 installability, no private caching | Not started | — |
| WP25 | P1 | Reset/delete, expiry, retention cleanup and safe logs | WP07,WP18,WP21 | AC05 actual owner-only deletion; documented purge | Not started | — |
| WP26 | P1 | Complete localization/theme and accessibility checks | WP10,WP17,WP19–WP24 | AC09; actual accessibility evidence | Not started | — |
| WP27 | P1 | Security headers, rate/row bounds, dependency/secret audit, backup runbook | WP07,WP15,WP24 | AC02/11 hardening and actual gaps | Not started | — |
| WP28 | P2 | Historical charts, visual refinement, performance and load checks | WP16,WP17 | AC13 if implemented; record actual budgets | Not started | — |
| WP29 | P0 | Full test matrix and defect/retest log | WP16; applicable secondary tasks | Core gates pass; every unrun/failed secondary item labelled | Not started | — |
| WP30 | P0 | Verify production both URLs and fresh physical phone | WP29 | AC01/12, actual saved plan retrieval, exact device | Not started | — |
| WP31 | P0 | Update README, dictionary, evidence, limitations, source/credits, fallback | WP29,WP30 | Actual release-aligned docs; no false claims | Not started | — |
| WP32 | P0 | Update final submission record and prior dossier scope (owner approval) | WP31 | URLs, actual SHA, evidence, midpoint status, no placeholders misrepresented | Not started | — |
| WP33 | P0 | Final check-in, release tag and public repo validation | WP31,WP32 | Reviewed commit, secret scan, tests, deployment matches release | Not started | — |
| WP34 | P0 | Owner final submission review | WP33 | One fixed record; actual timestamp/timezone, owner submits | Not started | — |

## Requirement-to-task crosswalk
R01 WP14/15/30; R02 WP14/22/31; R03 WP07/08/11; R04 WP08/11; R05 WP08/17; R06 WP05/09/12; R07 WP09/13; R08 WP04/05/09/12; R09 WP07/16/27; R10 WP10/26; R11 WP17; R12 WP18–20; R13 WP21; R14 WP22; R15 WP23; R16 WP24; R17 WP25; R18 WP26; R19 WP22/31; R20 WP16/29/30; R21 WP31–34; R22 WP03/18/27; R23 WP28; R24 all tasks and WP31 review; R25 WP06/22.

## Defect / change log
| ID | Requirement | Actual issue / change | Severity | Action | Evidence | Status |
|---|---|---|---|---|---|---|
| — | — | No implementation observations yet | — | — | — | Pending |

## Release gate summary
AC01–AC04, AC09 core, AC11 safety and AC12 must be verified to call core ready. AC05–AC08, AC10 and AC13: record actual status and disclose any incomplete feature. A release blocker is not removed by changing documentation. Do not invent device tests, deployment, submission, or corrections. GitHub repo and both Pages URLs remain pending until actual setup.
