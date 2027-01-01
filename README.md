# MediVault

### Your family's complete medical history. One tap away.

MediVault is a family medical-record management product designed to help people organize patient profiles and medical documents in one private place.

> **Project status:** Planning baseline — universal V1 architecture (Android, iOS, and desktop web) documented; implementation is not production-ready.

## Product direction

V1 is a universal application for **Android, iOS, and desktop web** (built from one Expo codebase) for managing medical information for multiple patient profiles from one account.

### V1 goals

- Account registration, login, and secure sessions.
- Private personal/family workspace.
- Patient profiles for family members, including people without their own MediVault account.
- Medical-record metadata and document uploads.
- Organized records and chronological history.
- Responsive interface that works on phone and desktop browser screens.
- Server-enforced ownership and access checks.
- Free plan for up to three active patient profiles; premium is a later commercial feature.

Doctor access, external sharing, pharmacy/delivery, insurance integrations, OCR, and AI medical interpretation are not part of the first V1 release.

See [Product Specification](docs/product-specification.md) for scope and release boundaries.

## V1 technology stack

| Layer | Technology |
|---|---|
| Frontend app | React Native + TypeScript (universal: Android, iOS, desktop web) |
| Frontend tooling | Expo + Expo Router (`react-native-web`, `web.output: "single"`) |
| API | Python + FastAPI |
| API validation | Pydantic |
| ORM | SQLAlchemy 2 |
| Database migrations | Alembic |
| Database | Supabase-managed PostgreSQL |
| Authentication | Supabase Auth |
| Document storage | Supabase Storage (private bucket) |
| Version control | Git + GitHub |
| CI | GitHub Actions (introduced with automated tests) |

No separate Vite/Next.js web frontend, custom password/authentication system, AWS S3, Redis, Celery, Kubernetes, GraphQL, or microservices in the initial V1 architecture. Add infrastructure only when a real requirement justifies it.

## High-level architecture

~~~text
  Android / iOS / Desktop Web
               |
               v
  React Native + TypeScript
    Expo + Expo Router
   (single universal app)
               |
          HTTPS / REST
               |
               v
       Python + FastAPI
        /      |       \
       v       v        v
 Supabase  Supabase  Supabase
   Auth    PostgreSQL Storage
 identity  app data   private files
~~~

The Expo app (mobile and desktop web) communicates with FastAPI. FastAPI verifies the Supabase Auth access token, enforces MediVault authorization, and accesses PostgreSQL or issues narrowly scoped, short-lived storage permissions.

Client code (mobile bundles and public web JavaScript) must never contain Supabase secret/service-role keys or direct database credentials. Medical documents must remain in a private storage bucket.

## Security principles

- Authentication is delegated to Supabase Auth; FastAPI independently verifies access tokens.
- Authorization is enforced by the backend for every protected resource.
- A UUID or hidden frontend control is never proof of permission.
- Native mobile sessions use Expo SecureStore; web sessions use a separate platform-specific adapter with explicit browser-security controls (XSS/CSP, CORS allowlist, logout cleanup).
- File uploads/downloads require server-side ownership checks.
- Use short-lived signed storage URLs and never log them.
- Keep secrets out of Git, mobile bundles, and public web builds (`EXPO_PUBLIC_*`).
- Use synthetic data only in development and testing.
- Review backups, recovery, retention, deletion, and privacy before production.
- Obtain independent security review before accepting real medical records.

Read [Security Architecture](docs/security-architecture.md) for the threat model and controls.

## Development approach

1. Define product behavior and acceptance criteria.
2. Learn the concepts needed for the next feature.
3. Design the data flow and security boundaries.
4. Implement one small feature at a time.
5. Add normal and negative tests.
6. Review and understand code before committing.
7. Keep architecture and product documentation current.

## Repository layout

~~~text
MediVault/
├── docs/
│   ├── product-specification.md
│   ├── architecture.md
│   ├── security-architecture.md
│   ├── repository-audit.md
│   ├── database-design.md
│   ├── database.dbml
│   ├── er-diagram.svg
│   └── roadmap.md
├── medivault-backend/       # Minimal FastAPI starter (health endpoint only)
├── medivault-mobile/        # Universal Expo starter (Android, iOS, desktop web)
├── .env.example
├── .gitignore
├── LICENSE
└── README.md
~~~

The existing database design and ER diagram are historical planning drafts. They must be reviewed and redesigned to match the Supabase Auth identity model and V1 single-owner scope before migrations are written. Do not treat them as an approved production schema.

## Product releases

| Release | Direction |
|---|---|
| V1 | Universal personal/family medical vault (Android, iOS, desktop web) |
| V1.x | Reliability, accessibility, security, export and deletion improvements |
| V2 | Controlled sharing, family memberships, doctor access, and expanded portal workflows |
| V3 | Pharmacy, delivery, and insurance integrations |
| V4 | Broader healthcare ecosystem and optional intelligent document processing |

## Project information

- **Project:** MediVault
- **Initial platforms:** Android, iOS, and desktop web (single universal Expo app)
- **Architecture:** Client-server, modular monolith backend
- **License:** MIT (see [LICENSE](LICENSE))
- **Repository:** [DivyanshBhat/MediVault](https://github.com/DivyanshBhat/MediVault)

---

_Building a simpler, more organized way to manage family healthcare information._
