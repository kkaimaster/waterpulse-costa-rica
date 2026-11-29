> Current implementation record — 2026-11-29 (America/Toronto): CANDIDATE, NOT FINAL HAND-IN. Owner: Kaushal Kathiria, solo. App project: https://waterpulse-cr-app.pages.dev ; website project: https://waterpulse-cr-site.pages.dev . Verify successful deployment before treating these as live. Exact deployed SHA will be recorded in evidence/deployment.json. Version remains 0.1.0 candidate; no v1.0.0 tag or submission is claimed. Midpoint not filed. Full prior dossier revision deferred. Physical-phone evidence remains pending.

# 09 | Final consolidated submission — judge hand-in

**DRAFT — NOT READY FOR FINAL SUBMISSION.** Planned release v1.0.0. Team: Kaushal Kathiria (solo; use official ID if different). Organizer cutoff supplied by team: 29 November 2026, 3:00 PM EST (America/Toronto). Replace pending fields with verified release evidence; keep honest limitations. One fixed submission record under one team ID.

## Executive summary
WaterPulse Costa Rica proposes a configurable water-distribution decision-support system for Moracia, Nicoya, Guanacaste. It combines equitable allocation from sample stock, shortage request coordination and infrastructure-funding simulation. The website explains the service and links to the independently hosted phone PWA. Nine other Costa Rican locations appear as a bilingual, read-only research library; no operational rollout is claimed there. No real government alert, payment, water-safety certification or dispatch is performed.

## Access and version
| Required hand-in field | Entry |
|---|---|
| Live PWA URL | PENDING |
| Public website URL | PENDING |
| Public code repository URL | PENDING |
| Exact version / commit / release tag | v1.0.0 planned; SHA/tag PENDING |
| Actual submission timestamp and timezone | PENDING — record America/Toronto offset |
| Opening instructions / safe sample test access | README draft (02); verify against deployment |
| Supported devices and browsers | PENDING — only list tested combinations as verified |
| Independent hosting evidence | PENDING — fresh phone, no laptop/local server |
| Backup demo (captioned video or text) | PENDING — prepare from actual tested workflow |
| Correction history | No correction recorded at draft stage; actual final log PENDING |
| Midpoint record | Draft 08; actual filing status PENDING |

## Goal and target (guide sections 1–2)
Primary SDG 6, target 6.1: By 2030, achieve universal and equitable access to safe and affordable drinking water for all. Indicator 6.1.1 concerns safely managed drinking-water services. See https://sdgs.un.org/goals/goal6. Place: Moracia, San Antonio, Nicoya, Guanacaste, Costa Rica. English default, Spanish supported by design. Research-only localities do not change the primary locality or target.

## Evidence, current methods and decision (sections 3–5)
Use dossier §§3–8 and its reference register plus `data/sources.json` and the nine-region scope addendum. Moracia reports >1,500 residents, severe well shortages, alternating pipe supply and tanker reliance; 50,000 L reported without a time basis. Actual supply, consumption, deficit, confirmed tank allocation and current field conditions unknown. Regional planned storage is not daily supply. Published operator statements, no team interviews. Current approaches: AyA and ASADA coordination, customer/monitoring tools and water balance assessments. Gap is hypothesis, not proven absence of equivalent software.

One core useful task: load fictional records, validate, calculate feasible allocation, save and retrieve. Secondary: simulated shortage/request lifecycle and funding. Real-world impact unproven. User: operator; adopter: ASADA/AyA; beneficiaries: residents. Software payer and willingness-to-pay not evaluated at team direction, which leaves part of the business rubric incomplete. Infrastructure supporters are potential only. No field partnership or commitment.

## Build and data (section 6)
| Field | Planned / file |
|---|---|
| Fictional records | `data/moracia-sample.json`, `data/edge-fixtures.json` |
| Data dictionary | Prior dossier §10 + `data/README.md`; align to actual migrations |
| Expected sample oracle | `data/expected-baseline.json` (not measured) |
| Research records | `data/research-regions.json` and `data/sources.json`; read-only |
| Core task | Load → validate → allocate → save → retrieve |
| Conventions | UTC storage; America/Costa_Rica display; CRC & USD labelled; litres; English/Spanish |
| Unknown/duplicate/stale | Block definitive plans when critical data unknown; retain duplicates; stale/future warnings |
| Privacy | Fictional operations; isolated demo; no real payments/alerts; retention and deletion policy |
| README | Actual root README PENDING; use draft 02 |

## Tests (section 7)
Normal: expected baseline 12,000/22,500/10,500 L; actual observed PENDING. Missing: null remains unknown, definitive plan blocked; actual PENDING. Failure: over-capacity rejection or save failure preserves draft, retry; actual PENDING. Include full test log and evidence per draft 03, accessibility per draft 04, impact per draft 05, limits per draft 06. Record physical phone test, keyboard, screen reader, contrast, small screen and weak connection. Failed tests count as evidence if honestly reported; no result fabricated. Add actual demo metrics only after execution.

## Hand-in and credits
Use draft 07 and actual dependency inventory, AI use and reused code credits. Team retains rights subject to applicable licences and event terms. No mandatory open-source licence in guide. No real pilot without written operator/team approval, data agreements, safety review, maintenance ownership and funding controls. Fallback demo text/video must use actual release screenshots or confirmed steps; it cannot replace live app and website.

## Finalization checklist
Before submitting: fill live URLs, SHA, actual version/timestamp, exact device results, supported access, evidence, actual credits, midpoint status and fallback; compare implementation against every requirement and record gaps. Validate all links from an independent phone. Confirm the actual organizer submission record and cutoff. Do not publish this draft as if final while PENDING fields remain; explicitly disclose incomplete/non-tested items instead of false claims.
