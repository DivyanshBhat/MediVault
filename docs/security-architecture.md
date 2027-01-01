# MediVault — Security Architecture

**Status:** Planning baseline; not a security certification  
**Last reviewed:** 2027-01-01

## 1. Security objectives

MediVault may process sensitive personal and medical information. Our objectives are confidentiality, integrity, availability, accountability, and privacy.

Use synthetic data only in local development, automated tests, demos, screenshots, issue reports, and AI prompts. Never use real medical records in these contexts.

## 2. Threat model

Consider account takeover, phishing, brute force, stolen or invalid tokens, IDOR, broken object-level authorization, malicious uploads, signed URL leakage, secrets committed to Git, excessive database/cloud permissions, sensitive logging, dependency vulnerabilities, accidental deletion, and failed recovery.

Revisit the threat model whenever new roles, integrations, data types, or sharing features are introduced.

## 3. Authentication

### Selected provider

Use **Supabase Auth** for V1 instead of implementing a custom password and session system. Supabase handles supported credential verification, password handling, verification/recovery flows, and session/token issuance. Configure and verify actual project settings rather than assuming every feature is enabled.

### Request flow

1. The mobile app authenticates using the supported Supabase client SDK.
2. The SDK manages the provider session and token refresh using an Expo SecureStore-backed storage adapter suitable for React Native.
3. The app sends the access token to FastAPI over HTTPS as a bearer credential.
4. FastAPI validates the token using Supabase's documented verification mechanism and trusted project configuration/JWKS.
5. FastAPI validates signature, issuer, audience where applicable, expiry, and required claims.
6. FastAPI derives the user ID from verified claims and then applies MediVault authorization.

Never decode a JWT and trust its contents without cryptographic verification. Never accept a user ID supplied in the request as proof of identity.

### Safeguards

- Configure email verification, recovery, session lifetime, and refresh behavior deliberately.
- Enable MFA where supported and appropriate.
- Add rate limits and abuse protections for authentication-sensitive endpoints.
- Avoid account-enumeration clues in public authentication responses.
- Never log passwords, tokens, recovery links, or authorization headers.
- Do not build a second password store.

## 4. Authorization

Authentication establishes who is signed in. Authorization determines what that identity may do.

### V1 model

V1 is single-owner. Every workspace, patient profile, medical record, and file is scoped to the authenticated account/workspace. FastAPI verifies ownership on every protected request.

For each operation:
1. Authenticate the caller.
2. Load the resource scoped to the caller's authorized workspace where practical.
3. Verify ownership and resource relationships.
4. Check operation-specific permission.
5. Perform the operation and record a minimal audit event when appropriate.

Never rely on hidden buttons, client-side route guards, UUID secrecy, or a previously successful request as authorization.

### Later model

V2 may introduce family memberships, roles, invitations, doctor access, and scoped grants. Define a permission matrix and test every role against every resource/action before implementation. Use least privilege and deny by default.

## 5. Database security

- Supabase-managed PostgreSQL is the source of truth for structured application data.
- The mobile app must not connect directly to PostgreSQL.
- Database access goes through FastAPI.
- Use a dedicated backend database role with only necessary privileges; never use a database superuser in the application.
- Use SQLAlchemy parameterized operations; never concatenate untrusted input into SQL.
- Enforce relationships with foreign keys, unique/check constraints, and transactions.
- Use Alembic migrations and review them before production.
- Keep development, staging, and production projects/databases separate.
- Confirm the selected plan's region, backup, point-in-time recovery, retention, and encryption details before production.

RLS may provide an additional boundary when the database access pattern supports it. It does not replace FastAPI authorization. A privileged/service credential may bypass RLS; if used, the backend must enforce every access check itself. Do not claim RLS protects a path that bypasses it.

## 6. File storage security

Use **Supabase Storage** with a private bucket for V1.

### Upload
1. App requests upload authorization from FastAPI.
2. FastAPI verifies identity and ownership of the target patient/workspace.
3. Backend validates file size, allowed format, and metadata.
4. Backend generates a random object key and creates short-lived, narrowly scoped upload authorization using server-side credentials.
5. App uploads using that temporary authorization.
6. Backend verifies the expected object and relevant metadata before creating the record entry.
7. Failed/abandoned uploads are cleaned up through a defined process.

### Download
1. App requests a specific record.
2. FastAPI verifies ownership and resource relationships.
3. FastAPI creates a short-lived signed download URL for the exact private object.
4. App downloads the object.

Signed URLs are bearer credentials: never log them, put them in analytics, or expose them unnecessarily.

### File controls
- Private bucket only; no public medical-document URLs.
- Server-generated object keys; never trust client paths.
- Enforce file-size and allowlisted-format limits.
- Validate file signatures/content, not only extensions or client-provided MIME types.
- Generate safe display filenames; prevent path traversal and header injection.
- Assess malware scanning/quarantine before production. Do not assume Storage provides this automatically.
- Define orphan cleanup and deletion consistency.
- Avoid serving untrusted uploads inline from a trusted application origin without considering content-disposition and content-sniffing risks.

## 7. Secrets and client configuration

- A Supabase publishable/anon client key may be included in the mobile app as designed by Supabase, but it is not an authorization mechanism.
- Supabase secret/service-role keys, database passwords, signing secrets, and cloud credentials remain server-side.
- Never place privileged keys in React Native environment variables, app bundles, Git, screenshots, or issue reports.
- Store deployment secrets in a hosting provider's secret manager.
- Keep .env files out of version control; commit placeholders only.
- Rotate credentials if exposed and review access logs.

## 8. Transport, device, and session security

- Require HTTPS/TLS for deployed API and provider communication.
- Store session credentials using Expo SecureStore through a supported Supabase client storage adapter.
- Do not store sensitive tokens in AsyncStorage or ordinary preferences.
- Avoid persistent local copies of medical documents unless a reviewed offline feature requires them.
- Protect caches and clear them on logout/account change where appropriate.
- Avoid sensitive content in push notifications, lock-screen previews, analytics, and crash reports.
- Consider rooted/jailbroken devices and local compromise in the threat model; do not promise client-side storage alone prevents these threats.

## 9. Logging and audit

Audit sensitive events such as patient profile changes, medical-record upload/download authorization/deletion, and account security changes.

Logs must not contain passwords, tokens, signed URLs, document contents, or unnecessary medical details. Restrict log access, define retention, and protect audit records against ordinary user modification.

## 10. Testing and assurance

- Unit tests for business rules and validation.
- API integration tests for authentication and authorization.
- Negative tests: user A cannot read, update, delete, upload into, or download user B's resources.
- Tests for cross-workspace and mismatched patient/record relationships.
- Tests for oversized, malformed, and disallowed uploads.
- Tests for expired/invalid tokens and provider verification failures.
- Dependency and secret scanning in CI.
- Review errors, logs, and analytics for sensitive leakage.
- Backup restoration drills.
- Independent security assessment/penetration testing before real medical data is accepted.

Use OWASP ASVS as an application-security reference, OWASP API Security guidance for API risks, and OWASP MASVS for mobile security. Select an appropriate verification level with a qualified reviewer; mentioning a standard does not establish compliance.

## 11. Encryption and data protection

- Use TLS in transit.
- Confirm managed encryption-at-rest behavior for the selected database and storage plans.
- Restrict access to encryption keys and provider credentials.
- Do not claim end-to-end encryption: the proposed V1 architecture allows backend/storage providers to process data and is not E2EE.
- Define data minimization, retention, export, correction, and deletion procedures.
- Assess applicable Indian data-protection and health-data obligations with qualified legal/compliance advice before production.

## 12. Production gate

Do not accept real medical records until the threat model, auth/recovery configuration, authorization tests, private bucket/signed URL tests, secret review, logging review, backup restoration, dependency scans, privacy/retention/export/deletion processes, and an independent security review have been completed.

This document is a design baseline, not a guarantee of security, legal compliance, or certification.
