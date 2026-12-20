# Architecture

## Product direction
A TypeScript-first, user-controlled assistant. Users review a proposed plan and explicitly authorize execution.

## Monorepo
- `apps/mobile`: Next.js static-export frontend packaged with Capacitor.
- `apps/api`: separately hosted Next.js backend.
- `packages/shared`: shared Zod schemas and TypeScript contracts.

## Runtime boundaries
The mobile export contains no server secrets. It calls the separately deployed API over HTTPS. MongoDB credentials, signing secrets and AI provider keys exist only in the API environment. Capacitor plugins and documented Android APIs are preferred over custom native code.

## Authentication and devices
Accounts use normalized email addresses and bcrypt password hashes. The API issues 7-day signed session tokens in HttpOnly cookies. Production clients must use HTTPS and configure exact allowed origins. Device records are scoped to the authenticated user; revoked devices are denied on subsequent requests.

## AI planning and approvals
The API sends instructions to a configurable OpenAI-compatible chat-completions endpoint. Provider output is parsed through strict shared Zod contracts before it is stored. Supported proposed actions are allowlisted. Each plan is user-scoped, hashed, immutable for approval purposes and expires after 30 minutes. Approval is bound to the exact hash and can only transition a pending plan once. Phase 3 records approval but deliberately does not execute device actions.

## Phase 4 safe execution\nAn approved, unexpired plan must match its immutable SHA-256 hash before a step can be submitted. Every step requires a separate explicit confirmation. A unique user/task/step execution record prevents duplicate submissions. The initial web-safe adapters only save private notes or prepare a Google search URL; search links open only after the user taps them. Unsupported native actions are recorded as blocked. Execution history and notes are always scoped to the authenticated user.\n\n## Authorization and data separation
AI planning is not authorization. Every future device action requires explicit user approval; high-impact actions require separate confirmation of exact target and payload. Never trust client-supplied user IDs for authorization.
