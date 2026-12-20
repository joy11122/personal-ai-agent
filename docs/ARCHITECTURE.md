# Architecture

## Product direction

Personal AI Agent is a TypeScript-first, user-controlled assistant for Android. The user provides a text or voice instruction, reviews a proposed plan, and explicitly authorizes execution.

## Monorepo

- `apps/mobile`: Next.js static-export frontend packaged with Capacitor.
- `apps/api`: server-rendered Next.js backend deployed separately (for example, on Vercel).
- `packages/shared`: shared Zod schemas and TypeScript contracts.

## Runtime boundaries

The mobile application is exported to static assets in `apps/mobile/out`. It does not contain server secrets or backend-only code. It calls the separately hosted API using HTTPS.

The API owns authentication, AI orchestration, database access, authorization and audit records. MongoDB credentials and AI provider keys must only exist in the API environment.

Capacitor provides the Android shell. Existing plugins and documented Android APIs are preferred. A custom native bridge is added only when a required capability cannot be implemented safely with existing plugins.

## User authorization

AI planning is not authorization. Every task must be explicitly approved by the user before execution. High-impact actions require a separate confirmation that displays the exact target and payload.

## Data separation

All user-owned records must be scoped to the authenticated user. Device identifiers are registered and bound to an authenticated account; a client-supplied user ID is never trusted as authorization.
