# MediVault — Product Specification

**Status:** V1 planning baseline  
**Last reviewed:** 2027-01-01

## Vision

> Your family's complete medical history. One tap away.

MediVault helps people organize medical information and documents for multiple patient profiles in one private place.

## Platforms

- **V1:** **Android, iOS, and desktop web** delivered from a single universal Expo application (React Native, TypeScript, Expo Router, and `react-native-web`).
- **Later:** Expanded role-based web workflows (for example, a dedicated doctor-access portal) built on the same REST API.
- FastAPI exposes a REST API that all clients reuse.

## V1 scope

### Included
1. Registration, login, logout, session renewal, and account recovery through managed authentication.
2. A private personal workspace.
3. Create, view, edit, and deactivate patient profiles.
4. Free plan: up to three active patient profiles.
5. Medical-record metadata: title, category, record date, description, and patient.
6. Upload, list, view, download, and delete medical documents.
7. Organize records by patient and category.
8. A basic chronological record history.
9. Responsive layouts suitable for phones (Android/iOS) and desktop web browsers.
10. Appropriate audit events for sensitive operations.
11. Clear loading, empty, validation, and error states.

### Not in first V1 release
- Doctor accounts, external sharing, or public sharing links.
- Pharmacy discovery, medicine ordering, or delivery.
- Insurance integrations.
- OCR, AI diagnosis, medical recommendations, or automated interpretation.
- Appointment and medication reminders.
- Complex billing/payment flows. Premium is a later commercial feature.

The product direction remains free for up to three active patient profiles, with a future premium plan offering a higher or unlimited limit. Payment provider and commercial terms are not yet selected.

## User and data concepts

- **User:** an authenticated MediVault account.
- **Workspace:** the private area controlled by an account holder.
- **Patient profile:** a person whose records are managed; they do not need their own login.
- **Medical record:** metadata describing a document or medical event.
- **Document file:** stored separately in private object storage; PostgreSQL stores metadata and the storage reference.

V1 is intentionally single-owner. Only the authenticated workspace owner can access that workspace. Family memberships, invitations, delegated permissions, and doctor access are later features.

## Core user journeys

### First use
1. User creates an account and completes required verification.
2. User signs in.
3. MediVault initializes the private workspace.
4. User creates a patient profile.

### Add a medical record
1. User selects a patient and enters record metadata.
2. User selects a supported document.
3. Backend verifies identity and ownership, validates upload constraints, and issues narrowly scoped upload permission.
4. File is uploaded to private storage.
5. Backend verifies the uploaded object and saves metadata.
6. Record appears in the patient's history.

### View or download
1. User requests a record.
2. Backend verifies workspace ownership and record relationships.
3. Backend issues a short-lived download URL.
4. App retrieves the file.

### Delete
1. User requests deletion.
2. Backend checks ownership and applies the defined deletion policy.
3. Metadata and stored object are handled consistently.
4. A minimal audit event is recorded.

## Non-functional requirements

- Private-by-default medical documents.
- Server-side authorization for every protected resource.
- No production medical information in development, tests, demos, screenshots, or AI prompts.
- HTTPS in deployed environments.
- Clear errors without leaking internal details.
- Database constraints and transactions for integrity.
- Tested backups and restoration before production.
- Documented retention, export, and account deletion behavior before accepting real users.

## Release roadmap

| Release | Focus |
|---|---|
| V1 | Universal personal/family medical vault (Android, iOS, desktop web): account, patient profiles, private documents, record organization and history |
| V1.x | Reliability, accessibility, security, backup/export/deletion improvements |
| V2 | Controlled sharing, family memberships, doctor access, and expanded portal workflows |
| V3 | Carefully vetted pharmacy, delivery, and insurance integrations |
| V4 | Broader healthcare ecosystem and optional intelligent document processing |

These are product directions, not fixed delivery dates or promises. Each release needs separate product, security, privacy, and feasibility review.

## Acceptance principle

A feature is not complete merely because its screen works. It needs documented behavior, server-side permission checks, appropriate tests, error handling, and an explanation the maintainer understands.
