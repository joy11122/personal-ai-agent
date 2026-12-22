# Personal AI Agent

A TypeScript-first hybrid personal AI assistant for Android and web, built with Next.js, Capacitor, MongoDB and OpenAI.

> This repository is currently public. Change it to private before adding secrets, personal integrations or private user data. Never commit real environment files or credentials.

## Architecture

- `apps/mobile`: Next.js static-export frontend packaged with Capacitor.
- `apps/api`: Next.js backend for API routes, authentication, AI planning and MongoDB.
- `packages/shared`: shared TypeScript types and Zod contracts.
- `vercel.json`: one Vercel Services deployment with both applications on one domain.

### Single-domain Vercel routing

- The `mobile` service is public at `/` and handles all non-API paths.
- The `api` service is public at `/api/*`.
- The API routes keep their existing `/api/...` paths; Vercel forwards the original path to the API service.
- The browser frontend uses relative `/api/...` requests on Vercel, so no service binding or cross-origin API URL is needed.
- The Android Capacitor build is a separate app package. Set `NEXT_PUBLIC_API_BASE_URL` to the deployed Vercel origin when building the Android app so it can reach the same public API.

Vercel Services are currently in Beta. Import this repository from its **repository root**; do not set the Vercel project Root Directory to `apps/api` or `apps/mobile`, because the root `vercel.json` coordinates both services.

## Local development

Install dependencies once from the repository root:

```bash
npm install
```

Copy `apps/api/.env.example` to `apps/api/.env.local` and configure MongoDB, `AUTH_SECRET`, and (when AI planning is enabled) `AI_API_KEY`.

Copy `apps/mobile/.env.example` to `apps/mobile/.env.local`. The example points the mobile dev server to `http://localhost:3001`, where the API runs locally.

Run the apps in separate terminals:

```bash
npm run dev:api
npm run dev:mobile
```

To test the Vercel Services routing locally, install/use the Vercel CLI and run `vercel dev` from the repository root.

## Vercel environment variables

Configure these in the single Vercel Project:

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string; API service only needs to read it. |
| `AUTH_SECRET` | Yes | Random secret of at least 32 characters. |
| `AI_API_KEY` | When AI planning is enabled | Keep it server-side; never expose it as a `NEXT_PUBLIC_*` variable. |
| `AI_BASE_URL` | No | Defaults to `https://api.openai.com/v1`. |
| `AI_MODEL` | No | Defaults to `gpt-4o-mini`. |
| `ALLOWED_ORIGINS` | Native app only | For Capacitor Android, include `capacitor://localhost,https://localhost`. Same-origin web requests are accepted automatically. |

**Do not set `NEXT_PUBLIC_API_BASE_URL` in the Vercel Project** for the web deployment. Leaving it unset makes the browser call the same-domain `/api/*` route. For a separately built Android app, set that variable at Android build time to the deployed Vercel origin.

## Quality checks

```bash
npm run verify
```

## Android

```bash
npm run build:mobile
cd apps/mobile
npx cap sync android
npx cap open android
```

When building the Android package for production, provide `NEXT_PUBLIC_API_BASE_URL=https://your-deployment-domain` to the mobile build and ensure the API's `ALLOWED_ORIGINS` includes the Capacitor origins above.

## Project status

- Phase 1: monorepo foundation, API and CI.
- Phase 2: accounts, sessions and device access management.
- Phase 3: text/voice input, AI task planning, user-scoped plan storage and explicit approval records.
- Phase 4: separately confirmed private-note creation and web-search link preparation, with user-scoped execution history and duplicate-step protection.
- Phase 5 (in progress): Bengali/English voice-input language selection, Capacitor runtime detection, conservative native capability reporting and Android-native integration foundation. Native actions remain disabled until their permission and execution paths are implemented and tested.
