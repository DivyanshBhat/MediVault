# ADR 0001: Separate Web and Mobile Frontends

- **Status:** Accepted for V1 planning
- **Date:** 2027-01-01

## Context

MediVault needs a desktop experience for managing and reviewing medical records, as well as a mobile experience for everyday family use and document capture. A single responsive website would not provide the best native mobile experience, while forcing identical interfaces across platforms would constrain both.

## Decision

MediVault V1 will have two separate frontend applications:

1. **Web:** React + TypeScript + Vite.
2. **Mobile:** React Native + Expo + TypeScript.

Both clients will communicate with the same Python + FastAPI backend through a documented API contract.

The existing backend directory and planning documents will be retained. This decision does not authorize a backend implementation or settle the security architecture.

## Consequences

- Each client can use interaction patterns appropriate to its platform.
- The backend remains the central enforcement point for authentication, authorization, validation, and business rules.
- API contracts, request/response types, and validation rules should be shared where practical after they are defined.
- Shared UI components are not required; web and mobile interfaces can differ.
- Authentication and secure session handling must be designed for each client platform before implementation.
- CI and tests will eventually run for both frontend applications and the backend.

## Not decided here

This ADR does not decide the component library, state-management details beyond the current planning baseline, authentication provider, token/cookie strategy, encryption model, hosting, or deployment topology. Those require separate decisions and, where security-sensitive, threat modelling.
