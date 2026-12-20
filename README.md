# Personal AI Agent

A TypeScript-first hybrid personal AI assistant for Android, built with Next.js, Capacitor, MongoDB, and OpenAI.

> This repository is currently public. Never commit secrets, API keys, credentials, personal data, or real environment files.

## Architecture

- `apps/mobile`: Next.js static-export frontend packaged with Capacitor.
- `apps/api`: Next.js backend for API routes, authentication, AI orchestration and MongoDB.
- `packages/shared`: shared TypeScript types and Zod contracts.

The mobile app is static-exported and calls the separately deployed API over HTTPS. Server secrets remain in the API environment.

## Requirements

- Node.js 24
- npm
- Android Studio and Android SDK for native Android builds

## Quick start

```bash
npm install
npm run dev:api
npm run dev:mobile
```

Copy `apps/api/.env.example` to `apps/api/.env.local` and configure MongoDB before calling `/api/health/ready`.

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

Phase 1 — Foundation and architecture.
