> Current implementation record — 2026-11-29 (America/Toronto): Cloud schema is applied and cloud persistence/isolation tests pass. New simulated workflows and admin edits are implemented. Zone/tank creation and removal remain unavailable. Physical-phone, screen-reader, full realtime and deployment verification remain pending. No actual government messages, payments, dispatch or water-safety certification occur.

# 06 | Known limitations & unverified assumptions

**DRAFT — update against the actual release.** These are known research/design limitations; implementation observations are pending.

| Item | Current state | Validation / mitigation |
|---|---|---|
| Population | More than 1,500 reported in prior dossier; sample exact 1,500 | Confirm ASADA service population and geography; do not equate sample and census |
| Well output | Reported 50,000 L has no time period | Obtain dated meter logs; never label it daily |
| Supply / demand | Actual daily well and tanker litres, consumption and deficit unknown | Obtain operator records; never substitute zero |
| Tank plan | Regional up-to-22,000 L tanks around 15 Dec reported; Moracia allocation unknown | Obtain actual award, allocation, sites and refill plans |
| Five zones / tanks | Fictional configuration; boundaries and sites not official | Operator and landowner approval, road/site survey, community consultation |
| 15 L/person/day | Emergency benchmark, not measured normal demand | Agree local operational benchmark and additional essential service demand |
| Pooled allocation | Simulated transfer permitted only as explicit assumption | Validate routes, capacity, tank free space and authorization; otherwise local-only |
| Essential-service priority | Default no reserve in sample | Agree fair policy and constraints; avoid double count |
| Stockout prediction | Simple planning estimate based on configured demand; no field consumption series | Label estimate, use only known stock/demand; no promise of actual depletion time |
| Water quality | No testing or certification | Only competent authorities may clear sources; exclude unsafe or unknown status from real pilot |
| Government requests | In-app simulated inbox only | Authorization, official channels and safe incident process required for live integration |
| Donations | Simulated pledges; no payment integration or real sponsorship | Authorized ASADA/nonprofit and financial controls before real fundraising |
| Cost/FX | CRC 4.5m installed scenario and indicative USD ~10,130/tank at illustrative 444.225 CRC/USD; rate undated | Obtain local quotations and dated FX; no current rate claim, exclude land and ongoing costs |
| Competitor gap | Integrated workflow may help; no full product audit or direct operator interview | Compare current deployed tools and actual operator workload |
| Research-only regions | Nine profiles, historical evidence; missing local figures null | Update from primary sources; no operational controls, real-time status or project approval claims |
| Coronado | Possible dairy-related incident; not confirmed household contamination | Check official lab outcome/current service before representing as ongoing |
| Grecia | Audit: 100% customer metering, 50% production metering in 2025; negative 2026 balance | Target production metering and loss investigation, not unsupported customer metering gap |
| Meleruk | Feasibility study, no verified completed well | Indigenous/community-led permission and field validation |
| Software sustainability | Payer and willingness-to-pay not evaluated at team direction | State gap explicitly; no revenue estimate or claimed business traction |
| PWA / free-tier | Install/support varies; quotas and availability not guaranteed | Test devices, quotas and independent live deployment; no production SLA claim |
| Security / retention | Planned controls, not verified | Test RLS, RPC and deletion; report actual scheduled cleanup or manual runbook |
| Accessibility | Planned checks, no compliance claim | Execute accessibility checklist and record real outcomes |
| Real-world effect | Unproven | Authorized pilot; report measured demo separately |
| Field engagement | No direct interviews or surveys | Published statements only; consent-based follow-up |

## Final implementation gap register
For each incomplete or changed feature, record `requirement ID | planned behaviour | actual behaviour | severity | workaround | evidence | next step`. Mark Not implemented / partial / verified. Any core failure must be disclosed in the final submission. Keep unsupported secondary controls unavailable or explicitly marked as planned; never simulate successful persistence.
