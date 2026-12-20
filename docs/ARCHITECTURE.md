# Architecture
## Product direction
A TypeScript-first, user-controlled assistant. Users review a proposed plan and explicitly authorize execution.
## Monorepo
- `apps/mobile`: Next.js static-export frontend packaged with Capacitor.
- `apps/api`: separately hosted Next.js backend.
- `packages/shared`: shared Zod schemas and TypeScript contracts.
## Runtime boundaries
The mobile export contains no server secrets. It calls the separately hosted API over HTTPS. MongoDB credentials and signing secrets exist only in the API environment. Capacitor plugins and documented Android APIs are preferred over custom native code.
## Authentication and devices
Accounts use normalized email addresses and bcrypt password hashes. The API issues 7-day signed session tokens in HttpOnly cookies. Production clients must use HTTPS and configure exact allowed origins. Sessions include a device identifier when supplied. Device records are scoped to the authenticated user; revoked devices are denied on subsequent requests.
## Authorization and data separation
AI planning is not authorization. Every task requires explicit user approval; high-impact actions require separate confirmation of exact target and payload. Never trust client-supplied user IDs for authorization.
