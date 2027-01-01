# Repository Audit — Phase 0

**Repository:** `DivyanshBhat/MediVault`  
**Branch inspected:** `main`  
**Date:** 2027-01-01  
**Purpose:** Record the state of the repository after the V1 planning reset.

## Summary

The repository is a small starter, not an existing complete application. The documentation now defines a mobile-first V1 baseline. The backend contains only a FastAPI health-check endpoint and one test. No authentication, database integration, authorization, file storage, or mobile application has been implemented.

This is a useful starting point: preserve the repository and history, keep the minimal starter, and implement the agreed architecture incrementally.

## Current inventory

| Path | Audit result |
|---|---|
| `README.md` | Updated for mobile-first V1 |
| `docs/product-specification.md` | Current V1 product scope |
| `docs/architecture.md` | Current stack and system design |
| `docs/security-architecture.md` | Security baseline and production gate |
| `docs/roadmap.md` | Implementation phases |
| `docs/database-design.md` | Legacy schema prose; explicitly marked historical |
| `docs/database.dbml` | Legacy schema diagram; explicitly marked historical |
| `docs/er-diagram.svg` | Legacy visual diagram; do not use as the V1 schema |
| `medivault-backend/app/main.py` | Minimal FastAPI app with `GET /health` |
| `medivault-backend/tests/test_main.py` | One health endpoint test |
| `medivault-backend/pyproject.toml` | Python package/dependency configuration aligned to planned stack |
| `.env.example` | Placeholder configuration only; no real credentials |
| `.gitignore` | Ignores environment files (except `.env.example`), Python/Node artifacts, local databases, logs, and IDE files |

## Findings and decisions

### 1. Backend

The current backend is intentionally minimal. Keep the health endpoint as a basic process check. Do not add authentication or database behavior until the relevant configuration and tests are designed.

### 2. Database artifacts

The previous DBML and SVG describe a different product model: custom users/password hashes, family memberships and invitations, custom refresh tokens, subscriptions, and AWS S3 object references.

These do not represent the approved V1 model. They are retained for historical reference only. The replacement schema must be designed around:
- Supabase Auth user UUID as the identity source.
- A single-owner workspace for V1.
- Patient profiles owned by that workspace.
- Medical-record metadata linked to the correct patient/workspace.
- Private Supabase Storage object references.
- Minimal audit events.

Do not create Alembic migrations from the legacy schema.

### 3. Secrets and ignore rules

The root `.gitignore` excludes `.env` and `.env.*`, while explicitly allowing `.env.example`. Keep real credentials in local ignored files or a deployment secret manager. Never commit actual keys, database passwords, tokens, or medical data.

### 4. Dependencies

The Python project metadata currently declares dependencies for the planned backend direction. A dependency being listed does not mean its integration is implemented. Keep dependencies only when they are needed by an upcoming implementation step; review and pin a reproducible lock/requirements strategy before deployment.

### 5. Mobile app

No mobile app directory exists yet. Create `medivault-mobile/` when beginning frontend setup, using Expo, React Native, and TypeScript. Do not create a web/Vite frontend for V1.

## Phase 0 outcome

- [x] Preserve repository and Git history.
- [x] Document current product and architecture baseline.
- [x] Identify the backend as a minimal starter, not a completed service.
- [x] Mark legacy database design as historical.
- [x] Confirm ignore rules cover local secrets and generated artifacts.
- [ ] Open the repository locally and confirm the user's working tree is clean/synced.
- [ ] Run the existing backend test locally.
- [ ] Confirm local Python version and virtual environment.
- [ ] Start the health endpoint locally and inspect its response.

## Next phase

After the local checks above, proceed to Phase 1/3 foundations: understand the backend starter, verify the local Python environment, and prepare the development workflow. Do not connect real medical data or create production credentials at this stage.
