# MediVault Frontend (Universal Expo App)

Universal React Native + TypeScript + Expo Router frontend for **Android, iOS, and desktop web**.

## Current status

This is a simplified placeholder shell. Authentication, Supabase integration, backend API calls, database access, and medical-record features have not been implemented yet.

The web build uses `web.output: "single"` (SPA) in `app.json` because FastAPI serves as the dedicated backend API.

## Commands

From `medivault-mobile/`:

```powershell
npm install
npm start          # Expo dev server
npm run android    # Android emulator/device
npm run ios        # iOS simulator/device
npm run web        # Desktop web browser
npm run lint       # Expo lint
```

## Security reminders

- Anything prefixed with `EXPO_PUBLIC_` is embedded in mobile bundles and public web JavaScript. Never place Supabase secret/service-role keys, database passwords, or private tokens there.
- Native mobile sessions will use Expo SecureStore; web sessions require a separate platform-specific adapter and browser security controls. See `../docs/security-architecture.md`.
- Use synthetic data only during development and testing.
