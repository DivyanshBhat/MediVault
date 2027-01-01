# MediVault Web

Desktop-first, responsive website for MediVault V1.

## Planned stack

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack Query
- React Hook Form
- Zod

## Initial scope

- Account registration and sign-in screens
- Authenticated application shell
- Family overview
- Patient profiles
- Medical-record list and detail views
- Document upload and viewing interface
- Account and security settings

## Important security boundary

The web application is not an authorization boundary. Hiding a button, route, or record in the browser does not protect the underlying resource. The backend must authenticate and authorize every protected operation.

Do not store long-lived authentication secrets in browser local storage. The browser session and refresh-token design must be decided in the security architecture before authentication is implemented.

## Status

Planning only. Initialize the Vite application after the design system and frontend requirements are agreed.
