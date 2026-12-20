# Security baseline

- Never commit API keys, MongoDB credentials, OAuth secrets, signing keys or personal data.
- Keep provider secrets exclusively on the server.
- Use HTTPS between the mobile app and API.
- Treat model output and content retrieved from other apps or websites as untrusted input.
- Tool calls must be allowlisted, schema-validated and authorized server-side and device-side.
- An AI-generated plan or tool call is not user consent.
- Require explicit approval before any device action; require an additional confirmation for sending, deleting, purchasing or financial actions.
- Do not store OTPs, passwords or unrestricted screen captures in long-term memory.
- Scope all database reads and writes to the authenticated user.
- Keep audit records for consequential actions without logging secrets or sensitive payloads.
- Provide permission revocation, task cancellation and account/data deletion controls.
