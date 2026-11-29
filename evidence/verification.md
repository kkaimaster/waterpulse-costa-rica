# Candidate verification — 2026-11-29

- Branch: feature/wp03-scaffold. Exact candidate/deployment SHA is recorded after commit.
- Lint issue reproduced: nested worktree caused multiple tsconfig roots. Fixed by excluding worktrees and setting tsconfigRootDir.
- Typecheck passed; both production builds passed. Vite emits a nonblocking bundle-size warning.
- Initial local migration tests: passed. Live tests exposed missing Auth-schema permission for the restricted RPC role. Fixed with a narrow SECURITY DEFINER identity helper; no RLS relaxation.
- Supabase pooler endpoint verified from dashboard; TLS certificate validation enabled.
- Migrations 0001–0005 applied with checksums and transaction boundaries.
- Latest database suite: 28 passed, one no-DB placeholder skipped. Tests use rollback-only fictional identities and include cloud SQL oracle, mutation denial, save/retry/retrieve, revision conflicts, cross-owner access, invalid inputs, unknown stock, expiry and simulated delivery/funding.
- Public-client cloud smoke: PASS; see cloud-smoke.json. Fresh-client exact result retrieval verified. Test data sessions cleaned up; anonymous Auth IDs remain subject to privileged retention cleanup.
- Browser E2E: 5 passed with real cloud persistence before CAPTCHA was enabled. CAPTCHA now rejects tokenless signup. Post-CAPTCHA fresh-browser test requires a human challenge if presented.
- Physical iPhone testing: NOT RUN.
- Screen-reader testing: NOT RUN.
- Full Realtime multi-tab test: NOT RUN.
- Zone/tank creation/removal: NOT IMPLEMENTED, controls unavailable.
- Production deployment and automated accessibility: pending current candidate checks.
- No event submission or final release tag exists.
