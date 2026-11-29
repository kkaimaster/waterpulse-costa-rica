> Current implementation record — 2026-11-29 (America/Toronto): Runtime/development dependency licences are inventoried from the resolved lockfile in THIRD_PARTY_NOTICES.md. AI assisted planning, implementation and testing; owner release review is pending. External source review statuses remain unchanged; excerpt-only sources are not upgraded to verified. The supplied hackathon guide and reference PDFs remain excluded from publication.

# 07 | Research sources, data, assets & licence register

**DRAFT — source register supplied in machine-readable form at `data/sources.json`.** Source IDs are stable; every published claim must carry its source ID/date/scope. The supplied guide is the authority for event requirements (pp. 1–5, 16–18); the prior dossier is the baseline for Moracia and retains its own numbered source register. Public news reports convey statements, not independent flow measurement. The supplemental register distinguishes sources carried forward, reviewed now, excerpt-only, and not reopened. A blocked page is not claimed as fully verified.

## Source handling and attribution
- Use original summaries and outbound links, not copied articles, photos, maps or government logos. A public webpage is not a licence grant. Capture title, publisher, date (or Unknown), locality, method, evidence/assumption, limits, retrieval date and source URL. Do not extrapolate regional figures to a single community.
- Primary goal: UN Goal 6; WHO emergency benchmark; local press accounts and procurement estimate as described in the dossier. Check original official SICOP award and actual quotations before using funding targets as real.
- Nine region profiles: see `data/research-regions.json` with source IDs. The CGR audit annex was checked directly, including its table. R3, R5B, R6 and R6B are search excerpts; verify full documents or present those associated proposed solutions as hypotheses only. The broader research library is not an operational rollout.
- Research facts and sample data are separate. Label sample records, not real client data. Use `null` for unavailable values, and do not publish fabricated field coordinates. Original visual diagrams may be used; avoid external photos until rights confirmed.

## Rights register
| Asset | Proposed treatment | Actual licence / evidence |
|---|---|---|
| Team-authored code and original diagrams | Public repository; all rights reserved, subject to event terms and statutory/platform permissions | Owner confirmation pending; add rights notice; no open-source claim |
| Fictional sample fixture | Original team-created demo records, permission to inspect/use within judging demo | Record final notice |
| Public research facts and links | Original summaries with attribution | Source-specific terms; no redistribution of protected full text |
| OpenStreetMap data | Attribution to OpenStreetMap contributors; applicable ODbL terms | Confirm tile provider, terms and attribution; do not bulk cache public tile servers |
| MapLibre GL JS | Use library attribution and actual licence in lockfile | Check exact installed version and licence |
| React / Vite / TS / Supabase JS / Zod / testing libraries | Preserve each dependency licence and copyright notice | Generate actual dependency inventory after install; do not assume licence from name |
| Icons and fonts | Prefer original/system fonts and appropriately licensed icons | Record actual asset name, version and licence |
| AI-assisted work | ChatGPT research assistance, synthesis, draft docs and architecture | Add Codex contribution only after actual use; human review and test results |
| Supplied hackathon guide | Reference only; do not publish source PDF without permission | Cite title, pages and event link |

## Final credits procedure
Generate `THIRD_PARTY_NOTICES.md` from actual lockfile/direct and transitive dependency licences; review unknown or restrictive entries, and exclude unlicensed assets. Record URL/source, version, licence, author and modification for each reused item. List AI tools, tasks, reused/generated material and human verification; no unobserved testing/development claims. Check all external links and source-status labels before hand-in. Final source snapshot and notices must match the release SHA.

## Source catalogue (readable companion to JSON)

**G — Hackathon — SDG Business Build Guide — Reference (supplied guide, local reference)** · Minds On Fire · 2026-11-21 event-site check; supplied document.
Rules, evidence, test and hand-in fields. Limit: Exact guide; not a public redistribution grant. Status: reviewed in preparation.

**U1 — [Goal 6](https://sdgs.un.org/goals/goal6)** · United Nations · Date not recorded.
Official target 6.1 / indicator 6.1.1. Limit: Official target, not local impact. Status: reviewed in preparation.

**U2 — [Indicator 6.1.1](https://www.unwater.org/our-work/sdg-6-integrated-monitoring-initiative/indicator-611-proportion-population-using-safely)** · UN-Water · Date not recorded.
Indicator definition. Limit: Verify URL before submission. Status: carried from prior dossier.

**M1 — [AyA apuesta por más camiones cisterna y tanques](https://quetortacr.com/aya-apuesta-por-mas-camiones-cisterna-y-tanques-de-agua-para-enfrentar-fenomeno-del-nino/)** · Qué Torta · 2026-11-18.
Prior dossier: reported Moracia wells/population and regional tanks. Limit: Operator statements, not measured daily volumes; carried forward. Status: reviewed in preparation.

**M2 — [Diez minutos de agua al día](https://crhoy.com/nacionales/diez-minutos-de-agua-al-dia-asi-vivio-una-comunidad-de-nicoya-en-octubre-por-el-nino/)** · CR Hoy · 2026-11-22.
Rationing, local voices, Iguanita and Pita Rayada. Limit: Dated local journalism, not current status guarantee. Status: reviewed in preparation.

**M3 — [Nicoya Towns Got 10 Minutes of Tap Water a Day](https://ticotimes.net/2026/11/23/guanacaste-water-rationing-nicoya-el-nino)** · The Tico Times · 2026-11-23.
Moracia schedule, wells, regional plan; Iguanita and Pita Rayada. Limit: Secondary reporting; no exact tank allocation or daily liters. Status: reviewed in preparation.

**M4 — [Humanitarian emergencies](https://www.who.int/teams/environment-climate-change-and-health/water-sanitation-and-health/environmental-health-in-emergencies/humanitarian-emergencies)** · WHO · Date not recorded.
15 L/person/day emergency planning reference from prior dossier. Limit: Not measured demand or safe-water certification. Status: carried from prior dossier.

**M5 — [AyA procurement mirror 2026XE-000020-0021400001](https://licitamejor.com/concurso/2026XE-000020-0021400001/)** · LicitaMejor · 2026-11.
Prior dossier: CRC 2,153,581 estimated purchase line. Limit: Mirror, not award or paid invoice; recheck official SICOP. Status: carried from prior dossier.

**M6 — [App Móvil Servicios AyA](https://apps.apple.com/cr/app/app-m%C3%B3vil-servicios-aya/id6755792114)** · AyA developer listing · Date not recorded.
Public app description. Limit: Not a feature audit; verify current availability. Status: carried from prior dossier.

**M7 — [Strengthening capacities of rural aqueduct associations](https://www.adaptation-undp.org/projects/strengthening-capacities-rural-aqueduct-associations-asadas-address-climate-change-risks)** · UNDP · Date not recorded.
ASADA climate resilience, monitoring. Limit: No proof of current Moracia implementation. Status: carried from prior dossier.

**M8 — [UNDP Costa Rica knowledge portal](https://pnud-conocimiento.cr/publicaciones/)** · UNDP Costa Rica · Date not recorded.
Water balance manual reference from prior dossier. Limit: Portal, not direct manual link; locate before relying. Status: carried from prior dossier.

**M9 — [Coca-Cola lleva agua de calidad...](https://presidencia.gobiernocarlosalvarado.cr/comunicados/2022/03/coca-cola-lleva-agua-de-calidad-y-de-forma-continua-a-mas-de-8-mil-guanacastecos/)** · Costa Rica Presidency · 2022-03.
Prior dossier: infrastructure partnership precedent. Limit: Historical; no project sponsor commitment. Status: carried from prior dossier.

**R3 — [Judicial decision, expediente evidence on chlorothalonil](https://nexuspj.poder-judicial.go.cr/document/sen-1-0007-1290278)** · Poder Judicial · 2024.
Reported sampling, closures and cistern supply in Cipreses and Santa Rosa. Limit: Court record includes party submissions; current water quality unknown Judicial portal search excerpt readable; full decision text not returned when reopened. Verify before relying on more than the limited excerpt.. Status: excerpt only.

**R4 — [Gobierno continuará con plan de acción en Crucitas](https://www.ministeriodesalud.go.cr/index.php/prensa/61-noticias-2024/1858-gobierno-continuara-con-plan-de-accion-en-crucitas)** · Ministerio de Salud · 2024.
Regional aqueduct expansion announced; CRC 7 billion and 26,500 regional beneficiaries. Limit: Historical regional project, not current cost or Crucitas-only population; completion unknown. Status: reviewed in preparation.

**R5 — [Inversión en infraestructura en ASADAS, Guanacaste](https://fundecooperacion.org/inversion-en-infraestructura/)** · Fundecooperación · Date not recorded.
Nimboyores climate-resilience project including Brasilito. Limit: Historical project, not current water gap. Status: reviewed in preparation.

**R5B — [Inicio construcción acueducto costero Santa Cruz](https://www.aya.go.cr/Noticias/comunicadosPrensa/CP-%20Inicio%20construcci%C3%B3n%20acueducto%20costero%20Santa%20Cruz.pdf)** · AyA · Date not recorded.
Official search result: Brasilito and coastal wells vulnerable to drought/salinization. Limit: Search excerpt only; open and confirm full text before publication. Status: excerpt only.

**R6 — [Judicial decision concerning Hatillo supply](https://nexuspj.poder-judicial.go.cr/document/sen-1-0007-1239737)** · Poder Judicial · 2024.
Rationing schedule and alternative supply obligations; RANC work. Limit: Historical judicial record; present conditions unknown Judicial portal search excerpt readable; full decision text not returned when reopened. Verify before relying on more than the limited excerpt.. Status: excerpt only.

**R6B — [AyA prevé iniciar en 2027 obras para reducir cortes históricos](https://www.monumental.co.cr/2026/11/20/aya-preve-iniciar-en-2027-obras-para-reducir-cortes-historicos-de-agua-en-la-gam/)** · Monumental · 2026-11-20.
Reported PAAM plan. Limit: Search excerpt; full page returned 403; confirm before citing as fact. Status: excerpt only.

**R7 — [UTN impulsa solución hídrica para comunidad de Meleruk](https://utn.ac.cr/utn-impulsa-solucion-hidrica-comunidad-meleruk-talamanca)** · Universidad Técnica Nacional · 2026-02-12.
Hydrogeological feasibility work for a proposed well. Limit: Study, not completed well; community consultation required. Status: reviewed in preparation.

**R8 — [Posible contaminación por lecherías deja sin agua a vecinos de Coronado](https://crhoy.com/nacionales/posible-contaminacion-por-lecherias-deja-sin-agua-a-vecinos-de-coronado/)** · CR Hoy · 2026-09-03.
Possible contamination, suspension and temporary cistern plan. Limit: Possible cause, not confirmed contamination in homes; current status unknown. Status: reviewed in preparation.

**R9 — [DFOE-SOS-IAD-00004-2026, Annex 1 p.17](https://cgrfiles.cgr.go.cr/publico/docs_cgr/2026/SIGYD_D/SIGYD_D_2026012633.pdf)** · Contraloría General de la República · 2026-08-06.
Los Ángeles de Grecia negative 2026 balance, 100% micrometres and 50% macrometres coverage in 2025. Limit: Audit period through 19 June 2026; deficit volume unknown; visually checked annex. Status: reviewed in preparation.

**T1 — [Monorepos](https://developers.cloudflare.com/pages/configuration/monorepos/)** · Cloudflare · Date not recorded.
Two Pages projects from one repository. Limit: Provider setup documentation. Status: reviewed in preparation.

**T2 — [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)** · Cloudflare · Date not recorded.
Build commands, output and root. Limit: Provider setup documentation. Status: reviewed in preparation.

**T3 — [Anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous)** · Supabase · Date not recorded.
Anonymous authenticated users and abuse protection. Limit: Enable Turnstile; do not confuse anon role with session UID. Status: reviewed in preparation.

**T4 — [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)** · Supabase · Date not recorded.
Database authorization. Limit: Test allow/deny; policies and grants. Status: reviewed in preparation.

**T5 — [Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes)** · Supabase · Date not recorded.
Realtime subscriptions. Limit: Enable publication and filters; verify permissions. Status: reviewed in preparation.

**T6 — [Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)** · MDN · Date not recorded.
Manifest and installability. Limit: Install varies by browser. Status: reviewed in preparation.

**T7 — [Pricing](https://supabase.com/pricing)** · Supabase · Date not recorded.
Free tier, anonymous auth, realtime. Limit: Limits may change; no account provisioned. Status: reviewed in preparation.

**T8 — [Pages limits](https://developers.cloudflare.com/pages/platform/limits/)** · Cloudflare · Date not recorded.
Free hosting limits. Limit: Limits may change. Status: reviewed in preparation.

**T9 — [OpenStreetMap attribution](https://www.openstreetmap.org/copyright)** · OpenStreetMap · Date not recorded.
Map data credit/licence. Limit: Choose permitted tile provider; no bulk/offline tiles. Status: reference not reopened.

**T10 — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)** · W3C · Date not recorded.
Accessibility targets. Limit: Targeted checks, not certification. Status: reference not reopened.

**T11 — [Production security checklist](https://supabase.com/docs/guides/security/production-checklist)** · Supabase · Date not recorded.
Security checks. Limit: Demo does not establish production readiness. Status: reviewed in preparation.

