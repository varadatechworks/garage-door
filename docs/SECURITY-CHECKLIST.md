# Calendar integration — security and privacy checklist

This checklist is a release gate for the future backend integration. The static demo does not satisfy these controls and must not be used with real customer data.

## Identity and access
- [ ] Replace public demo credentials with server-side authentication and a strong password-hashing algorithm.
- [ ] Enforce role-based access for administrator, operations and read-only roles.
- [ ] Use secure, HttpOnly, SameSite cookies; rotate session identifiers after login and privilege changes.
- [ ] Apply MFA for privileged accounts and rate-limit login/recovery attempts.
- [ ] Enforce CSRF protection for cookie-authenticated state-changing requests.
- [ ] Require re-authentication for provider connect/disconnect and sensitive account changes.

## OAuth and provider credentials
- [ ] Use OAuth 2.0 authorization-code flow with PKCE where supported and strict redirect URI allowlists.
- [ ] Validate state and nonce as applicable; protect callback against CSRF and replay.
- [ ] Request minimum scopes required for availability and event operations.
- [ ] Encrypt refresh/access tokens at rest using managed key storage; never log or return them.
- [ ] Keep client secrets and webhook signing secrets in environment/secret manager, never in static assets, localStorage or Git.
- [ ] Handle token expiry, refresh failure, revocation and least-privilege disconnect/revoke flows.
- [ ] Separate credentials and callback URLs by environment.

## Booking integrity
- [ ] Revalidate availability server-side immediately before booking.
- [ ] Use idempotency keys for create/reschedule/cancel and webhook processing.
- [ ] Enforce database-level concurrency/overlap controls; frontend checks are insufficient.
- [ ] Use explicit booking states and audited state transitions.
- [ ] Do not report confirmed until provider and local persistence outcomes are reconciled.
- [ ] Fail closed on provider timeout, stale availability, unknown connection state or rate limit.
- [ ] Protect reschedule/cancel links with scoped, expiring, single-use tokens or authenticated access.

## Webhooks and API
- [ ] Verify provider signatures/tokens and timestamp/replay constraints.
- [ ] Deduplicate webhook event IDs and process asynchronously.
- [ ] Validate schemas, sizes, content types and all user input.
- [ ] Apply per-IP, per-session and per-account rate limits and bot/abuse controls.
- [ ] Use TLS, secure headers, strict CORS allowlists and request size limits.
- [ ] Avoid exposing internal IDs, provider raw errors, stack traces or credential metadata.

## Privacy and data governance
- [ ] Publish an accurate privacy notice describing calendar data and third-party processors.
- [ ] Obtain and record consent where required for customer communications.
- [ ] Collect only data needed to arrange and fulfil the service.
- [ ] Define retention/deletion rules for enquiries, bookings, logs and webhook payloads.
- [ ] Restrict access to customer details and audit access to sensitive records.
- [ ] Redact email, phone, notes, tokens and personal data from application logs.
- [ ] Define data breach response and customer request handling procedures.

## Operations and release
- [ ] Add secret rotation and provider-disconnect runbooks.
- [ ] Monitor OAuth failures, provider latency/rate limits, webhook lag, booking failures and reconciliation backlog.
- [ ] Alert on orphaned provider events, stuck pending bookings and duplicate/overlap attempts.
- [ ] Test backup restoration and database migration rollback.
- [ ] Run dependency, static analysis, SAST and dynamic security checks.
- [ ] Complete penetration testing of auth, OAuth callbacks, webhook verification and booking mutation endpoints.
- [ ] Confirm provider API terms, scopes, plan entitlements and production approval before launch.

## Static demo restrictions
- Demo username/password are visible in client JavaScript and are not secure authentication.
- localStorage settings are editable by the browser user and are not shared or trusted.
- Do not store real customer records, provider tokens, OAuth secrets or calendar identifiers containing confidential information in this demo.
- Do not enable public online booking until the production backend and provider connection pass the release checklist.
