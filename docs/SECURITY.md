# Security baseline

- Never commit API keys, MongoDB credentials, signing keys or personal data.
- Keep provider secrets exclusively on the server; use HTTPS between mobile and API.
- Passwords are hashed with bcrypt (12 rounds); plaintext passwords are never persisted.
- Sessions use HS256 signed tokens in HttpOnly cookies; AUTH_SECRET must be at least 32 characters.
- Authentication and task mutations enforce trusted Origin checks and database-backed rate limits.
- Set ALLOWED_ORIGINS to exact production client origins.
- Device and task records are scoped to the authenticated user; never trust client-supplied user IDs.
- AI output is untrusted input: validate it against shared Zod schemas and an explicit action allowlist.
- Plan approval is bound to a SHA-256 hash of the exact plan, can be used once and expires after 30 minutes.
- Phase 4 execution requires an approved, unexpired plan, matching plan hash and a separate explicit confirmation for every step.\n- A unique user/task/step execution record prevents duplicate execution attempts.\n- Initial supported actions are limited to saving a private note and preparing a search URL; links open only after the user taps them. Native app launch, messaging and alarm actions remain blocked until reviewed platform integrations exist.\n- Notes and execution history are scoped to the authenticated user.
- Require explicit approval before future device actions and extra confirmation for sending, deleting, purchasing or financial actions.
- Do not log prompts, provider responses, secrets or sensitive task payloads unnecessarily.
- Provide revocation, task cancellation and account/data deletion controls.
