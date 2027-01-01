# Repository Audit — Phase 0

**Repository:** `DivyanshBhat/MediVault`  
**Branch inspected:** `main`  
**Date:** 2027-01-01  
**Purpose:** Record the actual state of the repository after adopting the universal Expo V1 architecture (Android, iOS, and desktop web).

## Summary

The repository is a clean starter, not a completed application. The documentation defines a **universal V1 baseline** (Android, iOS, and desktop web from one Expo codebase) backed by a FastAPI modular monolith and Supabase managed services.

- `medivault-backend/` contains only a FastAPI health-check endpoint and one test.
- `medivault-mobile/` exists on disk as an **untracked** Expo Router starter scaffold (SDK 58 / React Native 0.88 / React 19.3 / TypeScript 6) with web support included (`react-native-web`). It has been simplified from the Expo demo template into a minimal MediVault placeholder shell while preserving useful platform-specific components.
- No authentication, database integration, authorization, file storage, or medical-record functionality has been implemented.

## Current inventory

| Path | Audit result |
|---|---|
| `README.md` | Updated for universal V1 (Android, iOS, desktop web) |
| `docs/product-specification.md` | Updated V1 product scope including desktop web |
| `docs/architecture.md` | Updated universal Expo architecture and `web.output: "single"` rationale |
| `docs/security-architecture.md` | Updated security baseline including browser session storage, CORS, CSP/XSS controls, and `EXPO_PUBLIC_*` rules |
| `docs/roadmap.md` | Updated implementation phases for universal V1 |
| `docs/database-design.md` | Legacy schema prose; explicitly marked historical (unchanged) |
| `docs/database.dbml` | Legacy schema diagram; explicitly marked historical (unchanged) |
| `docs/er-diagram.svg` | Legacy visual diagram; do not use as the V1 schema (no in-image warning banner) |
| `medivault-backend/app/main.py` | Minimal FastAPI app with `GET /health` |
| `medivault-backend/tests/test_main.py` | One health endpoint test |
| `medivault-backend/pyproject.toml` | Planned backend dependencies declared (note: `PyJWT` will need `[crypto]` extra when verifying asymmetric Supabase JWKS tokens) |
| `medivault-mobile/` | Universal Expo Router scaffold (currently untracked in Git); simplified to a minimal MediVault placeholder shell with `web.output: "single"` |
| `.env.example` | Placeholder configuration only; no real credentials |
| `.gitignore` | Ignores environment files (except `.env.example`), Python/Node artifacts, local databases, logs, and IDE files |

## Findings and decisions

### 1. Backend

The current backend is intentionally minimal. Keep the health endpoint as a basic process check. Do not add authentication or database behavior until the relevant configuration and tests are designed.

Note for the future authentication phase: `medivault-backend/pyproject.toml` currently lists `PyJWT>=2.9,<3.0` without `[crypto]` (`cryptography`), which is required if verifying asymmetric RS256/ES256 JWKS tokens from Supabase. Update this when authentication is implemented.

Also note: `pyproject.toml` pre-declares planned dependencies (`sqlalchemy`, `psycopg`, `alembic`, `PyJWT`, `httpx`, `supabase`) that are not yet imported by `app/main.py`. Review and pin a reproducible dependency/lock strategy before deployment.

### 2. Database artifacts

The previous DBML, prose, and SVG describe a different product model: custom users/password hashes, family memberships and invitations, custom refresh tokens, subscriptions, and AWS S3 object references.

These do not represent the approved V1 model. They are retained for historical reference only and have **not** been modified. The replacement schema must be designed around:
- Supabase Auth user UUID as the identity source.
- A single-owner workspace for V1.
- Patient profiles owned by that workspace.
- Medical-record metadata linked to the correct patient/workspace.
- Private Supabase Storage object references.
- Minimal audit events.

Do not create Alembic migrations from the legacy schema.

### 3. Secrets and ignore rules

The root `.gitignore` excludes `.env` and `.env.*`, while explicitly allowing `.env.example`. `medivault-mobile/.gitignore` only ignores `.env*.local`, though the root `.gitignore` covers nested `.env` files within the monorepo. Keep real credentials in local ignored files or a deployment secret manager. Never commit actual keys, database passwords, tokens, or medical data.

### 4. Universal frontend (`medivault-mobile/`)

- Initialized with Expo `~58.1.5`, Expo Router `~58.1.2`, React Native `0.88.2`, React `19.3.0`, TypeScript `~6.0.3`, `react-dom`, and `react-native-web`.
- Verified `web.output` options in installed `@expo/config-types` (`'single' | 'static' | 'server'`). Changed `app.json` from `"output": "server"` to `"output": "single"` (SPA), because V1 is an authenticated client app backed by FastAPI and does not need an extra Node/SSR server.
- Kept the directory name `medivault-mobile/` to avoid unnecessary churn, documenting clearly that it is the universal frontend for Android, iOS, and desktop web.
- Simplified the starter template by removing Expo marketing/demo screens, animations, badges, and unused demo images, while keeping useful platform-specific building blocks:
  - `src/components/app-tabs.tsx` (native bottom tabs for Android/iOS)
  - `src/components/app-tabs.web.tsx` (desktop web top navigation bar)
  - `src/components/external-link.tsx` (platform-aware link helper)
  - `src/components/themed-text.tsx` and `src/components/themed-view.tsx`
  - `src/hooks/use-color-scheme.ts`, `src/hooks/use-color-scheme.web.ts`, and `src/hooks/use-theme.ts`
  - `src/constants/theme.ts` and `src/global.css`
- No dependencies were added or removed during simplification; starter template packages such as `@expo/ui`, `expo-glass-effect`, `react-native-reanimated`, and `react-native-worklets` remain in `package.json` and can be reviewed/pruned later if unneeded.
- `medivault-mobile/` is currently **untracked** in Git; review and commit it once approved.

### 5. Local environment

- No `medivault-backend/.venv/` virtual environment exists yet.
- No `.env` file exists in the repository root or subprojects.
- `medivault-mobile/node_modules/` is installed locally (ignored by Git).

## Phase 0 outcome

- [x] Preserve repository and Git history.
- [x] Document universal V1 product, architecture, and security baseline (Android, iOS, desktop web).
- [x] Audit backend starter and record dependency notes (`PyJWT[crypto]`).
- [x] Mark legacy database design as historical without altering it.
- [x] Confirm ignore rules cover local secrets and generated artifacts.
- [x] Audit and simplify existing `medivault-mobile/` universal Expo starter and verify `web.output: "single"`.
- [ ] Review and commit baseline `medivault-mobile/` and doc updates.
- [ ] Create local Python virtual environment (`.venv`) and run backend `pytest`.
- [ ] Start backend health endpoint locally and inspect its response.

## Next phase

After review and local environment setup, proceed to the next approved step: designing the replacement V1 database schema and backend foundation (settings, database connection, Alembic setup). Do not implement authentication, database integration, or medical-record flows until reviewed.
