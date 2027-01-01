# MediVault Mobile

Mobile application for MediVault V1.

## Planned stack

- React Native
- Expo
- TypeScript
- Expo Router

## Initial scope

- Account registration and sign-in screens
- Family overview
- Patient profiles
- Medical-record list and detail views
- Document capture and upload
- Secure document viewing
- Account and security settings

## Important security boundary

The mobile application is not an authorization boundary. The backend must authenticate and authorize every protected operation, regardless of client-side state.

The mobile authentication/session design, secure credential storage, device-loss handling, and local-data policy must be decided during security architecture before authentication or sensitive offline storage is implemented.

Do not store real medical records on the device during early development. Use synthetic test data only.

## Status

Planning only. Initialize the Expo application after the design system and frontend requirements are agreed.
