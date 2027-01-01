# MediVault — System Architecture

**Status:** V1 architecture baseline  
**Last reviewed:** 2027-01-01

## 1. Overview

MediVault V1 is a mobile-first Android and iOS application. It uses a client-server architecture and a **modular monolith** backend. The backend is the authority for business rules and authorization.

## 2. Final V1 technology baseline

| Layer | Selected technology | Responsibility |
|---|---|---|
| Mobile app | React Native + TypeScript | Android/iOS interface |
| Mobile tooling | Expo + Expo Router | Development, navigation, builds |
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

No Vite/web React frontend for V1, custom password/authentication system, AWS S3, Redis, Celery, Kubernetes, GraphQL, microservices, or Redux unless a demonstrated requirement justifies a change.

## 3. High-level architecture

~~~text
       ANDROID / iOS USER
               |
               v
   React Native + TypeScript
       Expo / Expo Router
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

- Mobile app provides the interface and communicates with FastAPI.
- Supabase Auth provides managed authentication.
- FastAPI verifies the Supabase access token and applies MediVault authorization.
- PostgreSQL stores structured data and document metadata.
- Supabase Storage stores documents in a private bucket.
- Mobile app must not connect directly to PostgreSQL.

## 4. Authentication and API requests

1. Mobile app signs in through the supported Supabase client SDK.
2. Session credentials are stored using an Expo SecureStore-backed storage adapter.
3. App sends the access token to FastAPI over HTTPS.
4. FastAPI verifies the token using Supabase's documented verification approach and trusted project configuration.
5. FastAPI validates signature and required claims, then derives the user ID from verified claims.
6. FastAPI checks workspace ownership and resource-level permissions.
7. Only then does the backend access data or authorize file operations.

Token decoding without signature/claim validation is not authentication. A user ID in a request body is never proof of identity.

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

Never expose the Supabase service-role/secret key to the mobile app. A privileged service key may bypass Storage RLS; backend authorization must therefore be correct and independently tested. Storage RLS can be an additional layer where supported, not a reason to skip API checks.

## 7. Backend organization

Keep the existing repository path medivault-backend during the planning reset; do not move directories for cosmetic consistency.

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

Add the mobile app in a clearly named medivault-mobile/ directory when frontend setup begins. Do not create empty folders or abstractions prematurely.

## 8. Product releases

- **V1:** Mobile personal/family medical vault, patient profiles, private documents, record organization, and history.
- **V1.x:** Reliability, accessibility, security, backup/export/deletion improvements.
- **V2:** Controlled sharing, doctor access, and desktop-friendly web portal.
- **V3:** Carefully reviewed pharmacy, delivery, and insurance integrations.
- **V4:** Broader healthcare ecosystem and optional intelligent document processing.

See [product-specification.md](product-specification.md).

## 9. Security and privacy

See [security-architecture.md](security-architecture.md). Core invariants: backend-enforced authorization, private document storage, short-lived scoped URLs, no privileged credentials in the app, no real medical data in development, minimal sensitive logging, tested backups, and independent security review before production use with real medical data.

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
