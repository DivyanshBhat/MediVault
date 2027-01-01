# MediVault Frontends

MediVault V1 has two client applications that communicate with the same FastAPI backend:

- `web/` — desktop-first responsive website built with React, TypeScript, and Vite.
- `mobile/` — mobile application built with React Native, Expo, and TypeScript.

## Responsibilities

Both clients are presentation and interaction layers. They must not be trusted to enforce security. Authentication state, authorization decisions, data validation, and access to protected resources must be enforced by the backend.

## Planned structure

```text
medivault-frontend/
├── web/
│   └── README.md
├── mobile/
│   └── README.md
└── README.md
```

The applications will be initialized separately. Shared API types and client code will be introduced only after the API contract is defined; avoid premature shared abstractions.

## Development status

The directories currently contain planning documentation only. No frontend application has been initialized yet.
