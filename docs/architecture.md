# MediVault — System Architecture

**Status:** V1 architecture baseline  
**Last reviewed:** 2027-01-01

## 1. Overview

MediVault V1 uses a **single universal Expo application** serving **Android, iOS, and desktop web** alongside a **modular monolith** FastAPI backend. The backend is the authority for business rules and authorization.

Maintaining one Expo Router codebase avoids duplicating screens, API clients, validation, and authentication logic across separate mobile and web repositories.

## 2. Final V1 technology baseline

| Layer | Selected technology | Responsibility |
|---|---|---|
| Frontend app | React Native + TypeScript | Shared UI for Android, iOS, and desktop web |
| Frontend tooling | Expo + Expo Router (`react-native-web`) | Development, file-based routing, native and web builds |
| Web output mode | `web.output: "single"` (SPA) | Static client bundle served to browsers without an extra Node server |
| Server-state handling | TanStack Query when needed | API data fetching/cache lifecycle |
| Local UI state | React state/context initially | Local interface state |
| Backend language | Python | Server-side logic |
| Backend framework | FastAPI | REST API |
| Validation | Pydantic | Request/response validation |
| ORM | SQLAlchemy 2 | PostgreSQL interaction |
| Migrations | Alembic | Versioned schema changes |
| Database | Supabase-managed PostgreSQL | Structured application data |
| Authentication | Supabase Auth | Identity, credentials, managed sessions |
| File storage | Supabase Storage, private bucket | Medical documents |
| Version control | Git + GitHub | Source history |
| CI | GitHub Actions, after tests exist | Automated checks |

### Deliberate exclusions initially

No **separate** Vite/Next.js web frontend for V1, custom password/authentication system, AWS S3, Redis, Celery, Kubernetes, GraphQL, microservices, or Redux unless a demonstrated requirement justifies a change.

### Why `web.output: "single"` (SPA)

Expo Router supports three web output modes: `single` (SPA), `static` (SSG), and `server` (SSR).

- `single` emits a single `index.html` and JavaScript bundle that can be hosted on any static host with SPA fallback routing.
- MediVault V1 is a private, authenticated application with dynamic patient and record views, so pre-rendering routes at build time (`static`) provides little benefit.
- FastAPI is already the dedicated server backend; running a separate Node/WinterCG server runtime for `server` mode adds deployment complexity, cost, and attack surface without a clear V1 requirement.

Revisit `server` mode only if a concrete requirement emerges (for example, server-managed HttpOnly cookie auth or SEO-indexed public marketing/portal pages).

## 3. High-level architecture

~~~text
  ANDROID / iOS / DESKTOP WEB
               |
               v
   React Native + TypeScript
      Expo / Expo Router
    (single universal app)
               |
          HTTPS / REST
               |
               v
        Python + FastAPI
         /      |       \
        v       v        v
 Supabase   Supabase   Supabase
   Auth     PostgreSQL  Storage
 identity   structured  private
 and token  app data    documents
 management
~~~

- The universal Expo app provides responsive interfaces (native bottom tabs on phones, top navigation bar/sidebar on desktop web) and communicates with FastAPI.
- Supabase Auth provides managed authentication.
- FastAPI verifies the Supabase access token and applies MediVault authorization.
- PostgreSQL stores structured data and document metadata.
- Supabase Storage stores documents in a private bucket.
- Neither the mobile app nor the web client may connect directly to PostgreSQL.

## 4. Authentication and API requests

1. The client signs in through the supported Supabase client SDK.
2. Session credentials are stored using a **platform-specific storage adapter**:
   - **Android / iOS (`*.native.ts`):** Expo SecureStore-backed storage adapter.
   - **Desktop web (`*.web.ts`):** A browser-specific adapter, because `expo-secure-store` is native-only and unavailable in browsers. See [security-architecture.md](security-architecture.md#desktop-web--browser-specific-security) for the XSS trade-offs and the production gate before storing real medical data on web.
3. The client sends the access token to FastAPI over HTTPS as a bearer credential (or via HttpOnly cookies if adopted for web before production).
4. FastAPI validates the token signature, issuer, audience where applicable, expiry, and required claims using Supabase's documented verification approach and trusted project configuration/JWKS.
5. FastAPI derives the user ID from verified claims and checks workspace ownership and resource-level permissions.
6. Only then does the backend access data or authorize file operations.
7. Browser requests from the desktop web client require an explicit `CORS_ORIGINS` allowlist in FastAPI.

Token decoding without signature/claim validation is not authentication. A user ID in a request body is never proof of identity. CORS protects browsers only and is never an authorization mechanism.

## 5. Database architecture

Supabase provides managed PostgreSQL. The application accesses it through FastAPI using SQLAlchemy 2 and Alembic.

- Keep development and production databases/projects separate.
- Use a restricted backend database role.
- Store provider-managed auth identities separately from MediVault profile data; link the application profile to the verified Supabase Auth user UUID.
- Use foreign keys and constraints to preserve workspace, patient, and record relationships.
- Do not duplicate password hashes or build a second password store.
- Confirm plan region, backup, point-in-time recovery, encryption, and operational limits before production.

## 6. File storage architecture

Use a private Supabase Storage bucket. The backend authorizes each operation before creating short-lived upload/download permission for the exact object.

### Upload
1. App requests upload permission from FastAPI.
2. Backend verifies identity and ownership.
3. Backend validates file constraints and creates a server-generated object key.
4. Backend creates short-lived upload authorization using server-side credentials.
5. App uploads using that authorization.
6. Backend verifies the object and persists metadata.

### Download
1. App requests a record.
2. Backend verifies ownership and resource relationships.
3. Backend creates a short-lived signed URL for the private object.
4. App downloads the object.

Never expose the Supabase service-role/secret key to mobile or web clients. A privileged service key may bypass Storage RLS; backend authorization must therefore be correct and independently tested. Storage RLS can be an additional layer where supported, not a reason to skip API checks.

## 7. Repository organization

Keep existing directory names (`medivault-backend/` and `medivault-mobile/`) during V1 setup; do not rename directories for cosmetic consistency.

A target backend layout can evolve toward:

~~~text
medivault-backend/
├── app/
│   ├── api/
│   ├── core/
│   ├── db/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   └── main.py
├── migrations/
├── tests/
└── pyproject.toml
~~~

`medivault-mobile/` is the single universal Expo Router frontend (Android, iOS, and desktop web). Keep route files thin inside `src/app/` and place shared UI, hooks, constants, API helpers, and platform-specific modules (`*.web.ts(x)` / `*.native.ts(x)`) outside `src/app/`. Use platform-specific files only where native and browser behavior genuinely differ (for example, navigation chrome and session storage). Do not create empty folders or abstractions prematurely.

## 8. Product releases

- **V1:** Universal personal/family medical vault (Android, iOS, desktop web), patient profiles, private documents, record organization, and history.
- **V1.x:** Reliability, accessibility, security, backup/export/deletion improvements.
- **V2:** Controlled sharing, family memberships, doctor access, and expanded portal workflows.
- **V3:** Carefully reviewed pharmacy, delivery, and insurance integrations.
- **V4:** Broader healthcare ecosystem and optional intelligent document processing.

See [product-specification.md](product-specification.md).

## 9. Security and privacy

See [security-architecture.md](security-architecture.md). Core invariants: backend-enforced authorization, private document storage, short-lived scoped URLs, no privileged credentials in mobile or web builds, platform-appropriate session handling, strict CORS and web security headers/CSP, no real medical data in development, minimal sensitive logging, tested backups, and independent security review before production use with real medical data.

## 10. Development approach

1. Define product behavior and acceptance criteria.
2. Understand relevant concepts before implementation.
3. Design data flow and threat model.
4. Implement one small vertical feature at a time.
5. Add tests, including negative authorization tests.
6. Review and explain code before committing.
7. Update documentation when decisions or behavior change.

## 11. Architecture change policy

This is the V1 baseline. Do not change the stack because a different tool is fashionable. Reconsider a decision only with evidence of a product requirement, security issue, operational constraint, or material engineering benefit. Record reason, alternatives, consequences, and migration plan in an architecture decision record.
