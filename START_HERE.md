# WaterPulse Costa Rica — Codex handover package

**Status:** documentation drafts and technical plan prepared; no application implementation. Owner: Kaushal Kathiria. Approved primary scope: Moracia functional sample MVP plus nine read-only research locations; English default / Spanish; light/dark; public GitHub; separate Cloudflare Pages deployments; Supabase.

## Contents
| Item | Location | Status |
|---|---|---|
| Points 2–9: eight documentation drafts | `docs/02-*.md` … `docs/09-*.md` | Drafts prepared; actual implementation evidence pending |
| Point 10: technical development plan | `docs/dev-plan-v1.0.md` | Planning baseline prepared |
| Point 11: development task tracker | `docs/dev-tracker-v1.0.md` | Prepared; all implementation tasks not started |
| Codex instructions | `AGENTS.md` | Prepared |
| Requirements / acceptance | `requirements.md`, `acceptance-criteria.md` | Prepared |
| Master prompt | `MASTER_CODEX_PROMPT.md` | Paste only after explicit coding authorization |
| Sample, oracle, edge data | `data/moracia-sample.json`, `data/expected-baseline.json`, `data/edge-fixtures.json` | Prepared; expected not observed |
| Shared research & source data | `data/research-regions.json`, `data/sources.json` | Nine profiles prepared; some source/date/current details remain unverified |
| Extended dictionary | `data/README.md` | Prepared; update after migrations |
| Previous dossier companion | `reference/PreDevelopment_Dossier_Sanitized.pdf`, `docs/region-scope-addendum.md` | Superseded elapsed-build references removed; full scope revision separate |

## How to use when owner is ready
1. Keep existing chat as reference. On computer, create or select the intended **public** GitHub repository, preferably `waterpulse-costa-rica`; create Cloudflare and Supabase Free accounts/projects as needed. Do not buy services. Use account MFA and avoid sharing secrets in chat.
2. Clone the intended empty repository or open its local workspace. Extract this ZIP; copy the *contents* of `WaterPulse_Codex_Handover` into the repository root, so `AGENTS.md` is at the root, not nested. Keep `reference/` locally if publication rights are unclear; never upload the original event guide. The sanitized team dossier can be included with owner consent or kept local. Do not use a different repo by mistake.
3. Open Codex on the computer (the available Codex app/IDE/CLI or a GitHub-connected Codex workspace), choose the exact repository/workspace. If using GitHub-connected cloud Codex, the handover files must first be in the repository via a reviewed commit, excluding private reference files and secrets. If using local Codex, select the folder containing the extracted files. Do not assume this chat transfers automatically. Inspect the file list before proceeding.
4. When ready to explicitly authorize application coding, open `MASTER_CODEX_PROMPT.md` and copy its full prompt into Codex. This authorizes implementation; do not paste it before ready. `AGENTS.md` contains repository instructions. Do not paste secrets. Codex may request approval for external actions or need owner dashboard access; approve only intended actions. Use local ignored `.env` values or secure platform settings, not private keys in GitHub.
5. Follow the tracker. Review actual changes, tests and deploy status. If external credentials or physical phone are needed, follow the exact instructions Codex produces. The owner validates real independent phone access and final hand-in. Retain the original planning package and compare actual implementation to acceptance criteria.

## Important review notes
The existing dossier's full nine-region scope update was Point 1, not part of the approved Points 2–11. A sanitized reference copy and scope addendum are included so Codex will not use the superseded references or omit research-only profiles. The original source PDF remains unchanged; use the sanitized copy, not the original, for handover. The full formal dossier update and final actual test/deploy evidence remain pending. No code, Git push, account setup, deployment, payment, alert or submission has occurred. Do not claim a finished entry until the actual live workflow and evidence are verified.
