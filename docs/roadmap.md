# MediVault Development Roadmap

**Status:** Planning baseline  
**Last reviewed:** 2027-01-01

MediVault V1 is a universal personal/family medical vault for **Android, iOS, and desktop web** (built from one Expo codebase). See [product-specification.md](product-specification.md), [architecture.md](architecture.md), and [security-architecture.md](security-architecture.md).

## Phase 0 — Repository and environment audit

- [x] GitHub repository exists.
- [x] Preserve existing repository and Git history.
- [x] Establish universal V1 technology baseline (Android, iOS, desktop web).
- [x] Document product scope, architecture, and security baseline (including browser security).
- [x] Audit existing backend starter against the new baseline.
- [x] Replace obsolete auth and storage placeholders in `.env.example`.
- [x] Audit and simplify existing `medivault-mobile/` universal Expo starter (`web.output: "single"`).
- [ ] Review and commit `medivault-mobile/` baseline.
- [ ] Set up local development environments and separate development credentials.
- [ ] Confirm Supabase project region and plan constraints.

## Phase 1 — Learn foundations

- [ ] Git/GitHub: status, add, commit, push, pull, branches, and reviewing diffs.
- [ ] TypeScript and React Native / Expo Router fundamentals (including responsive web layouts).
- [ ] HTTP, REST, JSON, status codes, CORS, and API lifecycle.
- [ ] Python/FastAPI fundamentals needed for backend modules.
- [ ] SQL/PostgreSQL: schema, keys, constraints, joins, indexes, transactions.
- [ ] Authentication: identity, sessions, access/refresh tokens, MFA, recovery, and mobile vs. browser storage trade-offs.
- [ ] Authorization: ownership, RBAC, resource-level access, IDOR, deny-by-default.
- [ ] File-upload security and private object storage.
- [ ] Threat modelling and secure development basics (including XSS/CSP for web).

Learn each topic when it becomes relevant; do not turn this into a huge prerequisite curriculum.

## Phase 2 — Product and system design

- [ ] Finalize V1 journeys and acceptance criteria (mobile and desktop web).
- [ ] Define workspace, user, patient, medical-record, and document concepts.
- [ ] Draw data-flow and trust-boundary diagrams.
- [ ] Define V1 single-owner authorization matrix.
- [ ] Review conceptual database schema.
- [ ] Decide supported document formats and size limits.
- [ ] Define failure, retry, orphan-file, deletion, and recovery behavior.
- [ ] Decide web production session strategy (compensating controls vs. HttpOnly cookie BFF).
- [ ] Review threat model before sensitive implementation.

## Phase 3 — Development foundation

- [ ] Establish Python virtual environment and dependency management.
- [ ] Review and simplify FastAPI starter.
- [ ] Configure app settings, environment validation, and explicit `CORS_ORIGINS` allowlist.
- [ ] Connect to separate development Supabase PostgreSQL database.
- [ ] Configure SQLAlchemy 2 and Alembic.
- [ ] Add health/readiness checks without exposing secrets.
- [ ] Add Pytest and database test fixtures.
- [x] Initialize Expo + React Native + TypeScript universal app in `medivault-mobile/`.
- [x] Configure `web.output: "single"` and simplify starter template shell.
- [ ] Add GitHub Actions after meaningful tests exist.

## Phase 4 — Authentication

- [ ] Configure Supabase Auth development project.
- [ ] Configure registration, email verification, login, logout, and recovery.
- [ ] Integrate supported Supabase client SDK in the universal Expo app.
- [ ] Implement platform-specific session storage adapter:
  - Native (Android/iOS): Expo SecureStore.
  - Web: documented browser adapter with logout cleanup (and review HttpOnly cookie option before real medical data).
- [ ] Configure FastAPI token verification against trusted Supabase project (include `PyJWT[crypto]` if needed for asymmetric JWKS).
- [ ] Validate signatures and required claims; reject invalid/expired tokens.
- [ ] Add rate limits and safe authentication errors.
- [ ] Test expired, malformed, invalid, and wrong-project tokens.
- [ ] Verify privileged keys and tokens are not exposed in mobile bundles, `EXPO_PUBLIC_*`, web JS, or logs.

## Phase 5 — V1 data model and patient profiles

- [ ] Redesign old database draft to link MediVault profiles to Supabase Auth user UUIDs.
- [ ] Create workspace and patient-profile tables.
- [ ] Add foreign keys, unique/check constraints, and indexes.
- [ ] Create Alembic migrations and test upgrade paths.
- [ ] Implement workspace initialization.
- [ ] Implement create, view, update, and deactivate patient profiles.
- [ ] Enforce free plan's three-active-patient limit transactionally.
- [ ] Test that one account cannot access another account's workspace.

## Phase 6 — Medical records and private storage

- [ ] Create private Supabase Storage bucket in development project.
- [ ] Define upload and download authorization flows.
- [ ] Keep Supabase secret/service-role credentials server-side only.
- [ ] Generate random server-controlled object keys.
- [ ] Enforce file-size, allowlisted-format, and content-signature checks.
- [ ] Implement short-lived upload authorization.
- [ ] Verify uploaded objects before committing record metadata.
- [ ] Implement authorized short-lived download URLs (safe `Content-Disposition` / isolated origin for browsers).
- [ ] Handle failed uploads, orphaned objects, deletion, and retry behavior.
- [ ] Assess malware scanning/quarantine before production.
- [ ] Add audit events without recording document contents, tokens, or signed URLs.

## Phase 7 — Universal user experience (mobile + desktop web)

- [ ] Build registration, login, recovery, and session screens.
- [ ] Build responsive dashboard (phone and desktop browser widths).
- [ ] Build patient profile list and detail screens.
- [ ] Build medical-record list and detail screens.
- [ ] Build upload flow and progress/error states (native + web file picker).
- [ ] Build record categories and chronological history.
- [ ] Add loading, empty, offline, and error states.
- [ ] Add accessibility and responsive layout checks across Android, iOS, and desktop browsers.
- [ ] Integrate app with FastAPI.

## Phase 8 — V1 quality and security assurance

- [ ] Unit/integration tests for core business rules.
- [ ] Negative authorization tests for every sensitive endpoint.
- [ ] Cross-account IDOR tests.
- [ ] File upload/download authorization tests.
- [ ] Invalid token and session edge-case tests.
- [ ] CORS allowlist tests.
- [ ] Web security review (CSP, security headers, XSS sinks, logout cache clearing, browser session storage decision).
- [ ] Review logs, analytics, crash reporting, and data exposure (including `EXPO_PUBLIC_*`).
- [ ] Add dependency and secret scanning.
- [ ] Configure backup and perform restoration test.
- [ ] Define account export, deletion, retention, and privacy workflows.
- [ ] Complete independent security review appropriate to the risk.
- [ ] Do not use real medical records until production gate in `security-architecture.md` is satisfied.

## Phase 9 — Deployment and release

- [ ] Select backend hosting based on region, security, cost, and operational needs.
- [ ] Select static hosting for Expo web SPA (`dist/`) with SPA fallback routing, strict CSP, and security headers.
- [ ] Separate production Supabase project and credentials from development.
- [ ] Configure production secrets in a secret manager.
- [ ] Configure HTTPS, monitoring, alerts, and safe error reporting.
- [ ] Review database migration and rollback procedures.
- [ ] Verify backup retention and restoration.
- [ ] Complete production smoke and security checks on Android, iOS, and desktop web.
- [ ] Build/test Android and iOS release artifacts with Expo EAS.
- [ ] Complete privacy, legal, and operational readiness review.

## Later product releases

### V1.x
Reliability, accessibility, performance, security, export/deletion improvements. Premium subscription only after core workflows and billing requirements are validated.

### V2
Family memberships/invitations, fine-grained sharing, doctor access, consent/expiry controls, and expanded web/portal workflows. Create a new threat model and permission matrix first.

### V3
Carefully assessed pharmacy, delivery, and insurance integrations.

### V4
Broader healthcare ecosystem and optional intelligent document processing.

## Working rules

1. Understand the concept before implementing the feature.
2. Build one small vertical slice at a time.
3. Never change the stack without a documented reason.
4. Never commit secrets or real medical data.
5. Never treat frontend checks, CORS, or UUIDs as authorization.
6. Every sensitive endpoint needs negative authorization tests.
7. Review and understand AI-assisted code before committing it.
8. Keep documentation aligned with actual implementation.
9. Do not claim production readiness or security certification without evidence and independent review.
