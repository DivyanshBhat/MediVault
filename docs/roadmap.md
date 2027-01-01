# MediVault Development Roadmap

**Status:** Planning baseline  
**Last reviewed:** 2027-01-01

MediVault V1 is a mobile-first personal/family medical vault. See [product-specification.md](product-specification.md), [architecture.md](architecture.md), and [security-architecture.md](security-architecture.md).

## Phase 0 — Repository and environment audit

- [x] GitHub repository exists.
- [x] Preserve existing repository and Git history.
- [x] Establish mobile-first V1 technology baseline.
- [x] Document product scope, architecture, and security baseline.
- [ ] Audit existing backend starter against the new baseline.
- [ ] Remove/replace obsolete auth and storage configuration only after understanding it.
- [ ] Set up local development environments and separate development credentials.
- [ ] Confirm Supabase project region and plan constraints.

## Phase 1 — Learn foundations

- [ ] Git/GitHub: status, add, commit, push, pull, branches, and reviewing diffs.
- [ ] TypeScript and React Native fundamentals needed for the app.
- [ ] HTTP, REST, JSON, status codes, and API lifecycle.
- [ ] Python/FastAPI fundamentals needed for backend modules.
- [ ] SQL/PostgreSQL: schema, keys, constraints, joins, indexes, transactions.
- [ ] Authentication: identity, sessions, access/refresh tokens, MFA, recovery.
- [ ] Authorization: ownership, RBAC, resource-level access, IDOR, deny-by-default.
- [ ] File-upload security and private object storage.
- [ ] Threat modelling and secure development basics.

Learn each topic when it becomes relevant; do not turn this into a huge prerequisite curriculum.

## Phase 2 — Product and system design

- [ ] Finalize V1 journeys and acceptance criteria.
- [ ] Define workspace, user, patient, medical-record, and document concepts.
- [ ] Draw data-flow and trust-boundary diagrams.
- [ ] Define V1 single-owner authorization matrix.
- [ ] Review conceptual database schema.
- [ ] Decide supported document formats and size limits.
- [ ] Define failure, retry, orphan-file, deletion, and recovery behavior.
- [ ] Review threat model before sensitive implementation.

## Phase 3 — Development foundation

- [ ] Establish Python virtual environment and dependency management.
- [ ] Review and simplify FastAPI starter.
- [ ] Configure app settings and environment validation.
- [ ] Connect to separate development Supabase PostgreSQL database.
- [ ] Configure SQLAlchemy 2 and Alembic.
- [ ] Add health/readiness checks without exposing secrets.
- [ ] Add Pytest and database test fixtures.
- [ ] Initialize Expo + React Native + TypeScript app in medivault-mobile/.
- [ ] Configure Expo Router and initial design/navigation foundation.
- [ ] Add GitHub Actions after meaningful tests exist.

## Phase 4 — Authentication

- [ ] Configure Supabase Auth development project.
- [ ] Configure registration, email verification, login, logout, and recovery.
- [ ] Integrate supported Supabase client SDK in React Native.
- [ ] Configure Expo SecureStore-backed session storage adapter.
- [ ] Configure FastAPI token verification against trusted Supabase project.
- [ ] Validate signatures and required claims; reject invalid/expired tokens.
- [ ] Add rate limits and safe authentication errors.
- [ ] Test expired, malformed, invalid, and wrong-project tokens.
- [ ] Verify privileged keys and tokens are not exposed in app bundles or logs.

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
- [ ] Implement authorized short-lived download URLs.
- [ ] Handle failed uploads, orphaned objects, deletion, and retry behavior.
- [ ] Assess malware scanning/quarantine before production.
- [ ] Add audit events without recording document contents, tokens, or signed URLs.

## Phase 7 — Mobile user experience

- [ ] Build registration, login, recovery, and session screens.
- [ ] Build dashboard.
- [ ] Build patient profile list and detail screens.
- [ ] Build medical-record list and detail screens.
- [ ] Build upload flow and progress/error states.
- [ ] Build record categories and chronological history.
- [ ] Add loading, empty, offline, and error states.
- [ ] Add accessibility and layout checks.
- [ ] Integrate app with FastAPI.

## Phase 8 — V1 quality and security assurance

- [ ] Unit/integration tests for core business rules.
- [ ] Negative authorization tests for every sensitive endpoint.
- [ ] Cross-account IDOR tests.
- [ ] File upload/download authorization tests.
- [ ] Invalid token and session edge-case tests.
- [ ] Review logs, analytics, crash reporting, and data exposure.
- [ ] Add dependency and secret scanning.
- [ ] Configure backup and perform restoration test.
- [ ] Define account export, deletion, retention, and privacy workflows.
- [ ] Complete independent security review appropriate to the risk.
- [ ] Do not use real medical records until production gate in security-architecture.md is satisfied.

## Phase 9 — Deployment and release

- [ ] Select backend hosting based on region, security, cost, and operational needs.
- [ ] Separate production Supabase project and credentials from development.
- [ ] Configure production secrets in a secret manager.
- [ ] Configure HTTPS, monitoring, alerts, and safe error reporting.
- [ ] Review database migration and rollback procedures.
- [ ] Verify backup retention and restoration.
- [ ] Complete production smoke and security checks.
- [ ] Build/test Android and iOS release artifacts with Expo EAS.
- [ ] Complete privacy, legal, and operational readiness review.

## Later product releases

### V1.x
Reliability, accessibility, performance, security, export/deletion improvements. Premium subscription only after core workflows and billing requirements are validated.

### V2
Family memberships/invitations, fine-grained sharing, doctor access, consent/expiry controls, and desktop-friendly web portal. Create a new threat model and permission matrix first.

### V3
Carefully assessed pharmacy, delivery, and insurance integrations.

### V4
Broader healthcare ecosystem and optional intelligent document processing.

## Working rules

1. Understand the concept before implementing the feature.
2. Build one small vertical slice at a time.
3. Never change the stack without a documented reason.
4. Never commit secrets or real medical data.
5. Never treat frontend checks or UUIDs as authorization.
6. Every sensitive endpoint needs negative authorization tests.
7. Review and understand AI-assisted code before committing it.
8. Keep documentation aligned with actual implementation.
9. Do not claim production readiness or security certification without evidence and independent review.
