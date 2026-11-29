# WaterPulse Costa Rica — binding requirements

Planning baseline v1.0. Owner Kaushal Kathiria. Requirements are approved, not implemented. P0 core gates first, then P1 approved scope, P2 refinement. All actual outcomes must be evidenced.

| ID | Priority | Requirement |
|---|---|---|
| R01 | P0 | Independent public HTTPS website and functional installable PWA from single public GitHub monorepo; site explains service, people and links actual app. |
| R02 | P0 | Primary SDG 6/6.1, Moracia functional demonstration only; no SDG achievement claim. |
| R03 | P0 | Anonymous isolated fictional sample session; fixed sample replay clock; registration not required; CAPTCHA/abuse protection; actual authorization independent of simulated roles. |
| R04 | P0 | Dashboard: known usable stock, capacity, population, demand, unmet demand, fulfilment, timestamps/unknowns; planned deliveries excluded. |
| R05 | P0 | Configurable zones, tank capacity, stock, population, benchmark, horizon, freshness, thresholds and mode; bounded validation; visible SAMPLE/configurable note. |
| R06 | P0 | Deterministic whole-litre allocation, local-only or explicitly pooled simulation, reserve first, proportional remainder, capacity and supply/demand invariants. |
| R07 | P0 | Save immutable plan snapshot via authoritative DB transaction; refresh and retrieve exact ID; retry idempotent and revision-aware. |
| R08 | P0 | Unknown stays unknown; preserve duplicate originals; reject stale/future/invalid critical inputs; known zero distinct; draft retained on failure. |
| R09 | P0 | Server-derived owner scope, RLS and narrow RPC; no real data, private key, cross-session or cross-region access; deny direct write bypass; public repo hygiene. |
| R10 | P0 | English default, Spanish option; light/dark mode; understandable labels, units, source status, accessible core workflow. |
| R11 | P1 | Admin view scoped to own demo; manage stock, config, zones/tanks and reset/delete; no official login or genuine authority role claim. |
| R12 | P1 | Simulated shortage alerts, stockout estimate, in-app Realtime inbox, per-plan deficit, lifecycle and delivery confirmation with atomic/idempotent stock update. |
| R13 | P1 | Sponsor a Water Hub: CRC/indicative USD infrastructure calculator, individual/CSR/in-kind simulated pledges, separate promised/received, no real payments; funding never changes priority. |
| R14 | P1 | Both surfaces share nine read-only research profiles from common dataset; locality, problem, dated evidence, proposals, cost/time unknowns, feasibility, funding and sources; no operational writes. |
| R15 | P1 | Geographic map or labelled schematic/list; unknown coordinates remain null; verified locality context only, accessible fallback. No real routing. |
| R16 | P1 | PWA manifest/icons, install instructions, service worker caching public shell/content; no authenticated response caching; offline banner, unsaved draft, retry. |
| R17 | P1 | Retention 30 days demo state, 90 days sanitized logs; reset/delete, expiry enforcement, documented actual purge process; public research/fixtures indefinite. |
| R18 | P1 | Responsive, WCAG 2.2 AA-targeted checks, keyboard, focus, screen-reader labels, contrast, weak-connection behavior; record actual results. |
| R19 | P1 | Data/source/licence register, evidence vs assumption, no unsupported claims or copied protected assets. |
| R20 | P0 | Normal, missing, failure, persistence and session isolation tests; actual observed results and evidence; independent phone/browser test. |
| R21 | P0 | Public code commit, actual release SHA/version, live URLs, timestamp, README, sample, dictionary, final hand-in, midpoint actual status, credits, fallback and limitations. |
| R22 | P1 | Audit critical operations, bounded requests and quotas, CI, reproducible builds, dependencies pinned, safe recovery/rollback. |
| R23 | P2 | Historical reading/request summaries, clearer data charts and optional richer map presentation; all figures labelled. |
| R24 | P0 | Do not disclose elapsed build time or include time-spent targets in artifacts or UI. Do not implement real IoT, dispatch, government messaging, payments or real-pilot access. |
| R25 | P1 | Multi-region-ready identifiers and shared components, only Moracia operational; future activation requires owner authorization, actual evidence and permissions. |

Public disclaimer (EN): Tank capacities, locations, population figures, costs and distribution parameters are configurable. Sample values do not represent confirmed government allocations. No real government alerts or payments are sent.

ES: Las capacidades, ubicaciones, cifras de población, costos y parámetros de distribución son configurables. Los valores de ejemplo no representan asignaciones gubernamentales confirmadas. No se envían alertas gubernamentales ni pagos reales.

Out of scope: software payer/revenue/willingness-to-pay analysis (record as unevaluated because guide requests it); real-world results; official partnerships. Final docs distinguish verified functionality from plans.
