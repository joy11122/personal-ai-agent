# Personal AI Agent

A TypeScript-first hybrid personal AI assistant for Android and web, built with Next.js, Capacitor, MongoDB and an OpenAI-compatible AI provider.

> This repository is currently public. Change it to private before adding secrets, personal integrations or private user data. Never commit real environment files or credentials.

## Architecture
- `apps/mobile`: Next.js static-export frontend packaged with Capacitor.
- `apps/api`: Next.js backend for API routes, authentication, AI planning and MongoDB.
- `packages/shared`: shared TypeScript types and Zod contracts.

The mobile app is static-exported and calls the separately deployed API over HTTPS. Server secrets remain in the API environment.

## Quick start
```bash
npm install
npm run dev:api
npm run dev:mobile
```
Copy `apps/api/.env.example` to `apps/api/.env.local`; configure MongoDB, AUTH_SECRET, ALLOWED_ORIGINS and a server-side AI_API_KEY. Copy the mobile example to `apps/mobile/.env.local` and set NEXT_PUBLIC_API_BASE_URL.

## Quality checks
```bash
npm run verify
```

## Android
```bash
npm run build:mobile
cd apps/mobile
npx cap add android
npx cap sync android
npx cap open android
```

## Project status
- Phase 1: monorepo foundation, API and CI.
- Phase 2: accounts, sessions and device access management.
- Phase 3: text/voice input, AI task planning, user-scoped plan storage and explicit approval records.
- Phase 4: separately confirmed private-note creation and web-search link preparation, with user-scoped execution history and duplicate-step protection.
- Phase 5 (in progress): Bengali/English voice-input language selection, Capacitor runtime detection, conservative native capability reporting and Android-native integration foundation. Native actions remain disabled until their permission and execution paths are implemented and tested.
