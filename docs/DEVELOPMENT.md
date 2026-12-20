# Development
## Requirements
Node.js 24+, npm 10+, and MongoDB.
## Install and configure
```bash
npm install
```
Copy `apps/api/.env.example` to `apps/api/.env.local`, set MongoDB and a random AUTH_SECRET (at least 32 characters), and configure ALLOWED_ORIGINS for deployed clients. Copy the mobile example to `apps/mobile/.env.local` and set NEXT_PUBLIC_API_BASE_URL.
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
For a physical Android device, use a reachable HTTPS API URL, not localhost.
