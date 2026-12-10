# Calendar integration — architecture and implementation guide

## 1. Current implementation boundary

The static demo exposes an admin selector for Disabled, Calendly or Google Calendar and fields for a Calendly event URL or Google Calendar account email/calendar ID. Values are stored in browser localStorage. This is a presentation-only configuration surface.

There is currently no server, database, OAuth callback, provider SDK/client, availability endpoint, webhook endpoint, booking persistence or notification worker. The displayed “not connected” state is intentional. Never represent the demo fields as a connected account.

## 2. Recommended architecture

Use a provider-neutral booking domain with provider adapters. The public website calls only the application backend; it must never call provider APIs using a secret embedded in JavaScript.

Logical components:
- Public booking UI: service/date/slot selection and accessible status feedback.
- Booking API: validation, policy enforcement, idempotency and booking state transitions.
- Availability service: queries the active provider and intersects provider availability with local rules.
- Provider adapter: common interface with Calendly and Google Calendar implementations.
- Credential vault: encrypted OAuth tokens and provider secrets.
- Database: provider configuration, bookings, idempotency records, webhook receipts and audit events.
- Webhook receiver/worker: validates provider callbacks, queues processing and reconciles changes.
- Notification worker: sends configured customer/admin messages after successful state changes.

Suggested adapter contract:
- validateConnection(configuration)
- getAvailability(window, service, rules)
- createBooking(slot, customer, idempotencyKey)
- rescheduleBooking(providerBookingId, slot, idempotencyKey)
- cancelBooking(providerBookingId, reason, idempotencyKey)
- verifyWebhook(request)
- reconcileBooking(providerBookingId)

Provider-specific capabilities differ. The adapter must declare supported operations and limitations; do not pretend that a provider supports a capability it does not expose for the chosen account/API plan.

## 3. Provider behaviour

### Calendly
- Admin authorises the application using the currently supported Calendly integration method and selects an event type.
- Validate that the event type belongs to the authorised account and that its duration/location settings are compatible with the service configuration.
- Prefer provider-hosted scheduling/booking flows where they provide the authoritative availability and confirmation experience.
- If the application needs to render its own slot picker, use only supported Calendly API availability/invitee capabilities available to the authorised plan and integration. Confirm API scopes, plan entitlements, rate limits and webhook event coverage before implementation.
- Treat Calendly's booking/invitee record as the provider-side source of truth; process webhook notifications idempotently and reconcile delayed/out-of-order events.
- Do not infer availability by scraping a public booking page.

### Google Calendar
- Admin completes OAuth 2.0 consent and chooses a calendar the authorised account can access.
- Request the minimum scopes required for free/busy reads and event creation/updates; avoid broad mailbox access.
- Query the provider's free/busy information for the requested time window. Combine it with configured working hours, buffers, closed dates and capacity.
- Create/update/delete events only after server-side revalidation. Store the Google event ID and calendar ID.
- Use push notifications/watch channels where appropriate, renew them before expiry and reconcile missed notifications with periodic sync.
- Handle revoked consent, expired credentials, deleted calendars and permission changes as recoverable connection states.

## 4. Availability calculation

1. Validate requested date is inside the configured booking horizon.
2. Convert business opening/closing times from the configured IANA timezone to concrete instants for that date.
3. Generate candidate start times using slot interval and appointment duration.
4. Exclude candidates violating minimum notice, closed dates, working hours, daily capacity or local buffers.
5. Retrieve provider busy periods for the required range, including relevant buffer windows.
6. Exclude any candidate overlapping provider busy time or a locally confirmed/pending booking that reserves capacity.
7. Return remaining slots with UTC start/end and an explicit display timezone.

Use half-open intervals [start, end) to avoid false overlaps at adjacent boundaries. Treat provider API failure, stale availability beyond the configured freshness threshold or unknown provider state as unavailable; never fail open.

## 5. Booking and concurrency

Availability is advisory because another person or the provider owner may book the slot after it is displayed. On submission:
- Require an idempotency key and validate it against the authenticated/anonymous booking session.
- Re-fetch provider availability immediately before creation.
- Atomically reserve the local slot using a database constraint/transaction or equivalent lock.
- Create the provider-side booking/event.
- Persist provider ID and final status. If provider creation succeeds but persistence fails, reconcile using the idempotency/correlation reference; do not create another event blindly.
- Release local reservation on definitive provider failure. For ambiguous timeout, mark Needs Attention and reconcile before retrying.

The backend must enforce uniqueness/overlap constraints for active bookings per provider/calendar. UI disabling alone is not a concurrency control.

## 6. Timezone and daylight saving

- Store event instants in UTC; store the IANA timezone separately (for example, Australia/Melbourne).
- Interpret recurring opening hours in the configured local timezone, not as fixed UTC offsets.
- Display local date/time with timezone context.
- Test spring-forward gaps and autumn repeated local times. Reject nonexistent local times and disambiguate repeated times using the resolved UTC instant/offset.
- Do not hard-code AEST/AEDT offsets.

## 7. Configuration and secrets

Browser-visible configuration may include selected provider, public event URL and non-sensitive display preferences. OAuth client secrets, access/refresh tokens, signing secrets and webhook secrets belong in server-side secret storage. The Admin UI should call authenticated backend endpoints to connect/disconnect accounts and retrieve connection status; it should not accept raw secrets.

Use separate development/staging/production provider applications and callback URLs. Restrict redirect URIs exactly. Rotate secrets and document revocation procedures.

## 8. Suggested delivery phases

1. Backend foundation: database schema, admin auth/RBAC, provider config model, audit trail and secret management.
2. One provider vertical slice: OAuth/configuration, availability, booking, webhook reconciliation and notifications.
3. Provider two: implement the same adapter contract and provider-specific tests.
4. Admin operations: connection health, booking list, sync failures and manual recovery.
5. Production hardening: load/concurrency tests, privacy review, alerting, backup/restore and runbooks.

Do not activate public booking until a provider has been connected and an end-to-end booking/cancellation test has passed.
