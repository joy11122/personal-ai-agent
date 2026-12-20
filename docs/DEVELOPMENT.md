# Development

## Requirements

- Node.js 24
- npm
- Android Studio and Android SDK for Android builds
- MongoDB local instance or MongoDB Atlas for API readiness checks

## Install

```bash
npm install
```

## Run locally

Terminal 1: copy `apps/api/.env.example` to `apps/api/.env.local`, set `MONGODB_URI`, then run:

```bash
npm run dev:api
```

Terminal 2:

```bash
npm run dev:mobile
```

The mobile web app is available at http://localhost:3000 and the API at http://localhost:3001.

## Verify

```bash
npm run verify
```

## Capacitor Android

After installing dependencies:

```bash
npm run build:mobile
cd apps/mobile
npx cap add android
npx cap sync android
npx cap open android
```

The generated Android project is intentionally not committed during the initial web foundation. Commit native project files after Android platform setup and review.

For a physical Android device, set `NEXT_PUBLIC_API_BASE_URL` to a reachable HTTPS API URL before building. Do not use localhost as the API host on a physical device.

## Environment files

Copy the relevant example file to `.env.local` inside its app directory. Never commit real environment files or credentials.
