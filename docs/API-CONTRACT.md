# Proposed calendar booking API contract

This is a backend implementation proposal, not a description of endpoints currently available in the static demo. All routes are illustrative versioned REST paths. Require TLS and server-side validation.

## 1. Admin routes

| Method | Route | Purpose |
|---|---|---|
| GET | /api/v1/admin/booking-provider | Read active provider and non-secret settings |
| PUT | /api/v1/admin/booking-provider | Save provider selection and business booking rules |
| POST | /api/v1/admin/booking-provider/calendly/connect | Start Calendly authorisation/connection |
| POST | /api/v1/admin/booking-provider/google/connect | Start Google OAuth flow |
| GET | /api/v1/admin/booking-provider/connection | Read server-verified connection health |
| POST | /api/v1/admin/booking-provider/disconnect | Revoke/disable provider connection |
| GET | /api/v1/admin/bookings | Search/filter bookings |
| POST | /api/v1/admin/bookings/{id}/reschedule | Admin reschedule |
| POST | /api/v1/admin/bookings/{id}/cancel | Admin cancellation |

All admin routes require authenticated admin role, CSRF protection where cookie sessions are used, audit logging and rate limiting.

## 2. Public routes

| Method | Route | Purpose |
|---|---|---|
| GET | /api/v1/booking/availability | Return eligible slots for service/date range |
| POST | /api/v1/bookings | Create a booking using a selected available slot |
| POST | /api/v1/bookings/{id}/reschedule | Request reschedule using a scoped token/session |
| POST | /api/v1/bookings/{id}/cancel | Request cancellation using a scoped token/session |

Public routes require abuse controls, request validation, idempotency for mutations and privacy-conscious logging. Do not expose provider credentials or internal calendar IDs unless necessary.

## 3. Availability request

Query parameters:
- serviceCode: required configured service identifier.
- from: required ISO-8601 date/time or date, interpreted according to documented API semantics.
- to: required ISO-8601 date/time or date.
- timezone: optional valid IANA timezone; server policy determines whether customer may override it.

Example response:
{
  "provider": "google-calendar",
  "timezone": "Australia/Melbourne",
  "generatedAt": "2026-12-10T02:00:00Z",
  "expiresAt": "2026-12-10T02:01:00Z",
  "slots": [
    {
      "start": "2026-12-11T00:00:00Z",
      "end": "2026-12-11T00:30:00Z",
      "displayStart": "2026-12-11T11:00:00+11:00"
    }
  ]
}

The provider field should be omitted or generalised if exposing it is not desired. The expiry is a UI freshness hint, not a guarantee that the slot remains free.

## 4. Booking create request

Example:
{
  "serviceCode": "garage-door-repair",
  "slotStart": "2026-12-11T00:00:00Z",
  "slotEnd": "2026-12-11T00:30:00Z",
  "timezone": "Australia/Melbourne",
  "customer": {
    "name": "Example Customer",
    "email": "customer@example.com",
    "phone": "+61400000000",
    "suburb": "Melbourne"
  },
  "notes": "Garage door motor is not responding"
}

Send an Idempotency-Key header on booking mutations. Server derives duration and permitted service details from trusted configuration rather than trusting client-supplied duration or price. Validate customer fields and minimise free-text personal/sensitive data.

Success response:
{
  "bookingId": "opaque-public-id",
  "status": "confirmed",
  "start": "2026-12-11T00:00:00Z",
  "end": "2026-12-11T00:30:00Z",
  "timezone": "Australia/Melbourne"
}

If provider confirmation is asynchronous, return 202 with status pending and a status resource; do not return confirmed prematurely.

## 5. Error model

Use a consistent structure:
{
  "error": {
    "code": "SLOT_NO_LONGER_AVAILABLE",
    "message": "That time is no longer available. Please choose another slot.",
    "requestId": "correlation-id"
  }
}

Suggested codes:
- BOOKING_DISABLED
- PROVIDER_NOT_CONNECTED
- PROVIDER_AUTH_EXPIRED
- PROVIDER_UNAVAILABLE
- AVAILABILITY_STALE
- SLOT_NO_LONGER_AVAILABLE
- OUTSIDE_BOOKING_WINDOW
- MINIMUM_NOTICE_NOT_MET
- CLOSED_DATE
- DAILY_CAPACITY_REACHED
- IDEMPOTENCY_CONFLICT
- BOOKING_STATE_CONFLICT
- VALIDATION_ERROR
- RATE_LIMITED

Return 409 for slot/state conflicts, 422 for validly parsed but invalid business input, 429 for rate limits and 5xx for unexpected upstream/system failures. Avoid returning provider raw error details to the browser.

## 6. Webhooks

Suggested receiver paths:
- POST /api/v1/webhooks/calendly
- POST /api/v1/webhooks/google-calendar

Verify signatures/tokens according to the provider's current webhook specification. Persist a receipt/deduplication key before asynchronous processing. Acknowledge quickly, process in a queue, tolerate duplicate/out-of-order notifications and periodically reconcile provider state. Never trust an unverified webhook to confirm or cancel a booking.

## 7. Data model (logical)

- booking_provider_config: tenant/business, active provider, non-secret settings, timezone, status, version, updated_by.
- provider_credentials: provider account identity, encrypted tokens/secrets, scopes, expiry, rotation metadata.
- booking_rules: service, duration, working intervals, notice, horizon, buffer, daily cap, closed dates.
- booking: opaque ID, service, customer contact fields, UTC start/end, timezone, provider, provider event ID, status, idempotency key, timestamps.
- webhook_receipt: provider, external event ID, received/processed timestamps, processing status.
- audit_event: actor, action, entity, timestamp, request/correlation ID and safe change summary.

Define retention, indexes and uniqueness/overlap enforcement during database design. Encrypt personal data at rest where appropriate and restrict access by role.
