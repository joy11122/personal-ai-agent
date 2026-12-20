# Development

## Requirements
Node.js 24+, npm 10+, and MongoDB.

## Install and configure
```bash
npm install
```
Copy `apps/api/.env.example` to `apps/api/.env.local`. Set MongoDB, a random AUTH_SECRET (at least 32 characters), exact ALLOWED_ORIGINS and an AI_API_KEY from your chosen compatible provider. AI_BASE_URL defaults to the OpenAI API endpoint and AI_MODEL defaults to gpt-4o-mini. Keep AI_API_KEY on the server only. Copy the mobile example to `apps/mobile/.env.local` and set NEXT_PUBLIC_API_BASE_URL.

## Run
```bash
npm run dev:api
npm run dev:mobile
```
API: http://localhost:3001; web client: http://localhost:3000.

## Verify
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
For a physical Android device, use a reachable HTTPS API URL, not localhost. Browser voice input requires a supported browser and microphone permission.
