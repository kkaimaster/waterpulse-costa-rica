> Current implementation record — 2026-11-29 (America/Toronto): Observed: lint and typecheck pass; both production builds pass. Twenty-eight tests pass with a live database, including rollback-only save/retrieve, retry, cross-owner access, input blocks and simulated delivery/funding checks. Four cloud API isolation/persistence gates and browser reload passed before CAPTCHA activation; tokenless signup is now rejected. See evidence/cloud-smoke.json and evidence/verification.md. Existing Pending cells remain unverified unless this record explicitly covers them.

# 03 | Test cases, expected results & evidence log

**DRAFT — tests have not run.** Every observed result, run date, environment, commit and evidence link is PENDING until execution. An expected number is a specification, not a measured outcome. Test with a dedicated fictional session; reset between independent cases.

## Baseline oracle
Use `data/moracia-sample.json`, `data/expected-baseline.json` and `data/edge-fixtures.json`. Replay clock = 2026-11-28T16:00:00Z; freshness threshold 24 hours. Known stock 12,000 L; total demand 22,500 L; total allocation 12,000 L; unmet demand 10,500 L; fulfilment 53.33%. Pooled allocations by Z01–Z05 = 3,200; 2,400; 2,000; 2,000; 2,400 L. Deficits = 2,800; 2,100; 1,750; 1,750; 2,100 L. Local-only allocations = 1,500; 3,000; 2,500; 2,000; 3,000 L. D01 planned delivery 5,000 L is excluded until confirmation.

| ID | Test input / action | Expected result | Observed / evidence |
|---|---|---|---|
| T01 NORMAL | Load baseline, pooled mode, no reserve | Exact oracle above; 1,700 L explicitly simulated net transfer; sum allocation = 12,000 | Pending |
| T02 MISSING | Set T01 stock null | Unknown displayed; total known stock may be shown as partial; no definitive plan/save or false zero | Pending |
| T03 FAILURE | Set T01 stock 23,000 (capacity 22,000) | Server rejects; stock unchanged; actionable error | Pending |
| T04 | Duplicate T08 points to T01 | Keep both; exclude unresolved pair; no definitive allocation | Pending |
| T05 | T01 reading two days old at replay clock | Visible reading date and stale label; block plan until corrected | Pending |
| T06 | Generate valid plan then simulate failed save/network outage | No success; preserve draft and input snapshot; retry creates one plan only | Pending |
| T07 | Save valid plan; refresh/retrieve | Same ID, mode, totals, inputs and version from database; not just localStorage | Pending |
| T08 | Local-only allocation | Exact local oracle; no transfer; no stock/zone capacity violation | Pending |
| T09 | Supply 100 L, 3 zones with identical demand | 34/33/33 using stable ID tie-break; totals conserved | Pending |
| T10 | Reserve 500 L in Z01 with sufficient stock | Reserve first; remainder proportional; reserve never exceeds demand/supply; report unmet reserve if infeasible | Pending |
| T11 | Zero, null, negative, NaN, fractional or huge malformed values | Known zero distinct; invalid rejected at server; no negative/overflow/non-finite results | Pending |
| T12 | Change input after preview; save old revision | Conflict; retain draft; require recompute/refresh | Pending |
| T13 | Create request from pooled Z01 deficit | Exactly 2,800 L for selected saved plan; R01 old 4,500 L marked historical and not silently reused | Pending |
| T14 | Two tabs, same session: request created in tab A | Tab B authority inbox updates from permitted Realtime event; no external dispatch | Pending |
| T15 | Acknowledge > schedule > deliver > resolve | Only permitted transitions; invalid skip rejected; no double delivery | Pending |
| T16 | Confirm D01 5,000 L from baseline | T01 1,500 to 6,500; reading revision and audit update once; repeat does not add water | Pending |
| T17 | Confirm delivery exceeding free capacity | Reject atomically; stock and delivery unchanged | Pending |
| T18 | Add fictional CRC 10,000 individual + CRC 20,000 CSR pledge | Pledged total becomes 80,000; received real funds stays zero; funding does not affect allocation | Pending |
| T19 | Missing FX date, change rate, zero rate | Approximate undated label or disable conversion; invalid rate rejected; CRC authoritative | Pending |
| T20 | Visit nine research detail routes on both surfaces | Identical records/source IDs; null numeric fields Unknown; no operational actions or invented pins | Pending |
| T21 | Attempt write to research-only region via crafted payload | Server denies; Moracia data unchanged | Pending |
| T22 | Fresh session B attempts read/update/delete of A's plan/zone | RLS/RPC denies all; no leaked Realtime events | Pending |
| T23 | Unauthenticated request and spoofed owner/region/role | No access; no elevated rights; UI role switch is simulation only | Pending |
| T24 | Direct table INSERT/UPDATE/DELETE bypass RPC | Sensitive writes denied; grants and RLS tested | Pending |
| T25 | Repeated/reordered delivery and save requests | Idempotent; no duplicate plans/stock increments; atomic rollback on failure | Pending |
| T26 | Reset then delete demo data | Only own rows reset/deleted; cache/drafts cleared; other session unaffected | Pending |
| T27 | English/Spanish, dark/light, reload | Preferences retained; controls/labels complete; units and locale correct | Pending |
| T28 | Keyboard, screen reader, small-screen, contrast | Meet checklist in 04; no blocking accessibility defect | Pending |
| T29 | Offline after initial successful load | Shell/research cached; visible offline status; draft preserved; no fake server save | Pending |
| T30 | Fresh physical phone, no laptop server, live public links | Both HTTPS deployments accessible; sample task save/retrieve works | Pending |
| T31 | Two production build outputs + install manifest | Separate origins; website app link correct; PWA install flow where supported | Pending |
| T32 | Inspect bundle/repository/logs, dependency audit | No private secrets/PII; no unaddressed critical exploitable issue; document any limitations | Pending |
| T33 | Expired test session and retention cleanup | Eligible demo rows removed or documented manual process; non-expired rows preserved; logs handled per policy | Pending |
| T34 | Maps unavailable or no verified coordinates | Accessible locality/list fallback; no invented pins, no task blockage | Pending |
| T35 | Reload page after service worker update | Version consistent; no stale sensitive session data or cache leakage | Pending |

## Evidence protocol
Record for each run: `test ID | build SHA | environment | device/browser/OS | input | expected | observed | PASS/FAIL/BLOCKED/NOT RUN | evidence path | defect/retest`. For normal, missing and failure attach actual screenshots, sanitized logs or reproducible output. Store evidence under `evidence/`, not private logs. Use deterministic clock and isolated sessions. At minimum run T01, T02, T03, T06, T07, T22–T24 and T30 before claiming readiness. Run additional tests and report all failed/blocked results honestly. Use Vitest for allocation and validation, database/RLS tests for cross-session writes, Playwright for end-to-end, and manual physical-phone checks. Test mode cannot disable security in deployed builds.

## Release decision
A blocking failure in persistence, session isolation, known/unknown handling, deployment access or allocation invariants prevents marking the core release ready. A secondary incomplete feature must be hidden or marked planned with actual limitation. Do not fabricate observations or replace a working app with a screenshot.
