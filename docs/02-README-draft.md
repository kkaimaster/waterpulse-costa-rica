> Current implementation record — 2026-11-29 (America/Toronto): The root README is the current setup guide. Supabase cloud persistence is verified through the public API and browser E2E before CAPTCHA activation. CAPTCHA enforcement is now enabled. Permanent Pages project hostnames are allocated; production smoke checks remain pending.

# 02 | README & application usage instructions

**DRAFT — pre-implementation.** Project: WaterPulse Costa Rica · Release target v1.0.0 · Team: Kaushal Kathiria (solo). Replace every PENDING item only with verified information. This is the proposed root README, not proof of a deployed service.

## What it does
WaterPulse Costa Rica is a decision-support demonstration for equitable drinking-water distribution in Moracia, Nicoya, Guanacaste. It connects community tank stock, demand and allocation, simulated authority requests, and transparent infrastructure funding. It supports SDG 6, target 6.1; it does not establish indicator 6.1.1 achievement. English is the default; Spanish and light/dark themes are available by design. Nine other Costa Rican localities are a read-only research library, not operational services.

## Access
| Item | Value |
|---|---|
| Public website | PENDING — verified production HTTPS URL |
| Functional mobile PWA | PENDING — separate production HTTPS URL |
| Public GitHub repository | PENDING — real URL |
| Release / commit SHA | v1.0.0 planned / PENDING |
| Tested phone, OS, browser | PENDING — record exact tested devices and versions |
| Demo credentials | No manual registration planned; isolated anonymous demo; complete Turnstile if shown |
| Data mode | Fictional sample; historical research separate |

## Judge quick start
1. Open the public website, read the problem and select **Try the demo**. Confirm it opens the independently deployed PWA.
2. Select **Start sample demo**; a private anonymous session is created. Load `moracia-sample.json` once. All operational values carry SAMPLE labels. The replay clock is fixed at 28 Nov 2026, 10:00 Costa Rica time; it is not a current field reading.
3. Open Dashboard and inspect population 1,500, five 22,000 L tanks, 12,000 L known stock, 22,500 L one-day emergency demand and 10,500 L modelled shortfall.
4. Open Allocation. Review the demand assumptions and choose pooled simulation (explicit transfer assumption) or local-only. Pooled baseline: 3,200 / 2,400 / 2,000 / 2,000 / 2,400 L across Z01–Z05; requires 1,700 L simulated transfer to Z01. No transfer is authorized or executed. Local-only allocates 1,500 / 3,000 / 2,500 / 2,000 / 3,000 L respectively. Inspect individual shortages.
5. Select **Generate plan**, then **Save plan**. Wait for confirmed database success. Record the plan ID. Reopen Saved Plans, refresh the page and retrieve the same snapshot. A draft or cached result is not a confirmed save.
6. Generate a simulated shortage request for a zone using its latest saved deficit. Switch to the simulated Authority view within the same demo session. Acknowledge, schedule and confirm a fictional delivery if desired. Check stock and status. No real authority is contacted.
7. Review Funding: a fictional Monte Galán campaign shows CRC 4.5 million estimated goal and CRC 50,000 pledged, not received. Add a simulated individual or corporate pledge; no payment details are requested.
8. Open **Research Across Costa Rica**; choose any of the nine read-only location profiles. Sources and limitations are visible; no operational actions are possible. Try Spanish and dark mode. Use **Reset sample** or **Delete demo data** when finished.

## Install on a phone (optional)
Android supported browser: use browser install/Add to Home Screen if offered. iOS Safari: Share > Add to Home Screen if available. The PWA must also work via its HTTPS URL without installation. Exact supported devices are recorded after testing; no app-store account is needed for the demonstration. On weak connection, use cached public content and preserved draft; do not treat offline actions as synced.

## Developer setup — planned interface, not yet executed
Prerequisites: Git, supported Node.js LTS, npm, a Supabase project, GitHub access, two Cloudflare Pages projects. Use the repository lockfile and the runtime version recorded in the repository. Copy `.env.example` to the local ignored environment file. Expected public values are `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_TURNSTILE_SITE_KEY`, and `VITE_APP_URL` for website linking. Never put a service-role/secret key into `VITE_*` or any frontend bundle. Only publishable key + RLS is permitted. A map provider token, if necessary, must be explicitly publishable and restricted.

After Codex creates the implementation, the target root commands are `npm ci`, `npm run dev:app`, `npm run dev:site`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e`, `npm run build:app`, `npm run build:site`. Verify scripts exist before using; update this README to match actual commands. Apply reviewed migrations to a local/test database first, then the intended demo project. Never run a reset against a remote production project. See `docs/dev-plan-v1.0.md` for deployment gates.

## Data, safety and rights
Fictional operational data only. Unknown stays unknown; stale data is flagged; duplicates linked and retained. No real payments, emergency dispatch, regulatory water-quality certification, official partnership, or real-time field sensor data. Third-party source links and paraphrases are recorded in `data/sources.json`. Code rights reserved by the author subject to event terms and third-party licences; final credits and dependency notices pending. AI was used for research assistance and planning; update implementation disclosure honestly.
