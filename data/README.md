# Data package — read before using

`moracia-sample.json`: fictional baseline from the previous dossier, with explicit replay time and planning configuration. All records are SAMPLE. Zone/tank coordinates are null rather than invented; use locality context or a labelled schematic, not false official pins. Session ID and storage ID must be generated when seeding; retain fixture IDs as text. The `R01` request is a historical sample record, not a new calculation result. `P01` is a pledge, not money received. D01 is planned, not stock.

`expected-baseline.json`: independently derived expected results, not observed tests. Pooled mode assumes simulated permitted transfers; local-only mode never redistributes stock across zones. `edge-fixtures.json`: isolated changes, never add them to baseline totals. `research-regions.json`: public research, nine read-only locations, not fictional operational records. `sources.json`: source register; review status must be visible to users. Historical metrics are date-specific, not current quantities.

## Shared data contract
| Record / fields | Type / unit | Validation and missing behavior | Provenance |
|---|---|---|---|
| region.id, mode, locality, timezone | text, enum | unique stable slug; mode functional_demo/research_only; no mutations in research mode | team scope |
| zone.id, region_id, name | text, text, bilingual object | nonempty; correct region; preserve source ID | sample |
| zone.population, priority, essential_reserve_l | integer people/litres | population nullable; reserve >=0 and <= demand; no person-level data | sample/config |
| zone.latitude, longitude | decimal degrees | nullable paired; valid bounds; null = hide pin | unknown |
| tank.id, zone_id, region_id | text | composite same-session/region reference | sample |
| tank.capacity_l, stock_l | integer L | capacity >0; stock nullable or 0..capacity; unknown not zero | sample |
| tank.measured_at, duplicate_of, status | ISO UTC, text, enum | nullable; stale/future/missing block; duplicates link and preserve | sample |
| config.litres_per_person_day, horizon_days | decimal L/person/day, decimal day | positive finite, bounded; use fixed precision | sample benchmark |
| config.replay_at, freshness_hours | UTC, decimal hours | valid positive; label replay clock; reject future reading | sample |
| config.allocation_mode, transfer_assumption | enum, boolean | local_only or pooled_simulation; require explicit transfer assumption | team rule |
| config.fx_crc_per_usd, fx_date, fx_status | decimal, ISO date/null, enum | positive; date missing means illustrative only; no live rate claims | planning estimate |
| config.installed_cost_crc, estimated_tank_purchase_crc | integer CRC | positive; distinguish allowance and tender estimate | planning/source |
| plan/id, input_revision, idempotency_key, plan_items | text, integer, text, array | immutable snapshot, owner-scoped; per-zone demand/allocated/deficit whole L; no negative or over-allocation | computed |
| delivery.id, zone_id, tank_id, litres, status | text, integer L, enum | positive; planned/confirmed/cancelled; one atomic confirmation, capacity bound | sample |
| request.id, zone_id, litres, urgency, status, recipient | text, integer L, enum, text | simulated only; valid lifecycle; idempotent | sample/computed |
| campaign.id, zone_id, goal_crc, confirmed_support_crc | text, integer CRC | goal >0; support >=0; no double-count | sample |
| pledge.id, campaign_id, amount_crc, status, kind | text, integer CRC, enums | pledged/received_simulated/cancelled; individual/corporate; no real names | sample |
| session_id, storage_id, region_id, is_sample, created_at, updated_at | UUID/text, boolean, UTC | server-owned session auth uid, true for operational data; revision checks | generated |
| research.id, name, locality, category, mode, implementation_status | text, enum | nine stable IDs; research_only/read-only | public research/team proposal |
| research.problem, existing_response, short_term_proposal, long_term_proposal, feasibility_gate, waterpulse_future_role, limits, potential_funding | bilingual text | distinguish evidence and proposed options; render plain text | original summaries |
| research.population, current_supply_l_day, demand_l_day, gap_l_day, proposed_cost_crc, implementation_timeline | integer/decimal/text, nullable | null displays Unknown/Not verified; not used in operations | unknown unless verified |
| research.historical_metrics | object | units, period, scope; never present as current or use in allocation | cited public evidence |
| research.source_ids, review_date | text array, date | valid references to sources.json; source status and date visible | provenance |
| source.id, title, publisher, publication_date, url, claim, limitations, review_status, reviewed_on, rights | text/date | URL allowlist HTTP(S); nullable date; link and original paraphrase only | source register |
