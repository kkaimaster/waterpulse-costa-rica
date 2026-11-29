# Acceptance criteria — release gate

Status: all NOT RUN until evidence. Link observed results to IDs below. Never replace a missing result with an expected one.

| Gate | Requirements | Acceptance condition | Test evidence |
|---|---|---|---|
| AC01 | R01,R02 | Actual independent HTTPS URLs from public GitHub commit; website explains who/problem/target and links PWA; phone app works without local server | T30,T31 |
| AC02 | R03,R09 | Two isolated anonymous sessions; unauthenticated and cross-owner/region attempts denied; direct sensitive writes denied, no secret in bundle; CAPTCHA/rate protection actual status recorded | T22–T24,T32 |
| AC03 | R04–R06 | Baseline 1,500 people, 110,000 L capacity, 12,000 L stock, 22,500 L demand, 10,500 L deficit; pooled allocation 3,200/2,400/2,000/2,000/2,400, assumed 1,700 transfer; local-only no transfers; reserves and rounding conserved | T01,T08–T11 |
| AC04 | R07,R08 | Null/stale/duplicate/future block definitive result; invalid capacity rejected; known zero valid; failed save preserves draft; actual DB success and same immutable plan on refresh; idempotency and revision conflict | T02–T07,T12,T25 |
| AC05 | R11,R17 | Scoped configuration and stock edits validated; reset/delete only own sample; expiry and purge method documented and tested if enabled | T26,T33 |
| AC06 | R12 | Simulated request amount equals selected saved deficit; same-session Realtime inbox; transitions controlled; confirmation increases stock once and respects capacity; no external dispatch | T13–T17,T25 |
| AC07 | R13 | Funding calculator separates capacity from stock and costs from real receipts; FX labelled; positive sample pledges; no real payment/identity collection; donations do not affect allocation | T18,T19 |
| AC08 | R14,R15,R25 | Exactly nine research-only profiles on both surfaces with same source IDs, null values unknown, no operational routes; accessible map/list fallback; no activation outside Moracia | T20,T21,T34 |
| AC09 | R10,R18 | English default and Spanish complete; both themes; keyboard, focus, contrast, labels, small screen and weak connection evidence; no blocking issue | T27,T28, A01–A17 |
| AC10 | R16 | Manifest valid, icons and install where supported; cached public shell, offline visible, draft safe, no fake save, no private CacheStorage; version update works | T29,T31,T35 |
| AC11 | R19,R22,R24 | Actual source/asset/licence register and no unsupported claims; no elapsed-build information; secret scan, lockfile, CI and actual audit/recovery status | T32 and review |
| AC12 | R20,R21 | Normal/missing/failure actual results and evidence, phone retrieval verified; exact release commit, README, URLs, data/dictionary, credits, fallback, final one-team record and actual timestamps | T01–T07,T30 and hand-in check |
| AC13 | R23 | If implemented, historical charts match readings and labels; otherwise mark not implemented | manual review |

AC01–AC04 and AC12 are core release blockers. AC09 core usability/accessibility and AC11 secret/safety rules are also blockers. Report all gaps for other gates; no fake UI or claims. Only record PASS after observed evidence. A failed test is valid evidence but not proof of readiness.
