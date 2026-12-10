# Calendar booking — QA and release test plan

## 1. Test scope

Validate the Admin provider configuration, provider adapters, availability calculation, booking lifecycle, concurrency, webhooks, security, accessibility and operational recovery. Current static demo tests can validate only form behaviour and local persistence; provider integration cases require a backend and provider sandbox/test account.

## 2. Admin configuration tests

| ID | Scenario | Expected result |
|---|---|---|
| CFG-01 | Select Disabled and save | New online booking is unavailable; enquiry path remains |
| CFG-02 | Select Calendly and save | Provider selection and event URL persist; connection remains Not connected until verified server-side |
| CFG-03 | Select Google Calendar and save | Calendar account/ID fields persist; connection remains Not connected until OAuth succeeds |
| CFG-04 | Enter malformed event URL/email | Client and server validation reject invalid values |
| CFG-05 | Change provider with existing bookings | Existing bookings remain intact; new booking flow follows selected provider |
| CFG-06 | Disconnect provider | New bookings stop; existing booking records remain visible |
| CFG-07 | Save invalid hours/duration/buffer | Validation prevents impossible or inconsistent rules |

## 3. Availability tests

- Provider busy slot is never returned.
- Provider free slot inside working hours is returned if all local rules pass.
- Closed date, non-working weekday and out-of-hours slots are excluded.
- Minimum notice and maximum booking horizon are enforced at boundaries.
- Appointment duration plus before/after buffer does not overlap busy periods.
- Daily capacity counts relevant active bookings correctly.
- Provider API timeout, 429, 5xx, revoked token or stale response fails closed.
- Timezone conversion is correct for Australia/Melbourne and any supported timezone.
- Daylight-saving gap and repeated local-time cases are handled deterministically.
- Adjacent half-open intervals do not incorrectly overlap.

## 4. Booking lifecycle tests

- Valid slot creates one provider event and one local booking.
- Repeated request with same idempotency key returns the same outcome.
- Same key with different payload is rejected.
- Slot becomes unavailable after booking.
- Provider rejection returns a safe actionable error and does not leave a false confirmation.
- Timeout after provider accepted event triggers reconciliation, not blind duplicate creation.
- Reschedule checks availability and updates the same provider event where supported.
- Cancellation updates provider and local state consistently.
- Provider-side cancellation/reschedule webhook updates local state.
- Notification is sent once for each qualifying state transition.

## 5. Concurrency and resilience tests

- Fire parallel booking requests for the same slot; at most one may become confirmed.
- Simulate duplicate and out-of-order webhook deliveries.
- Simulate worker restart while processing webhook and booking jobs.
- Simulate provider rate limiting, temporary outage and token refresh failure.
- Verify retry policy uses bounded exponential backoff with jitter and does not duplicate mutations.
- Verify reconciliation identifies orphaned provider events and stale local states.
- Verify provider switch during an in-flight booking does not create a booking against an unintended provider.

## 6. Security tests

- Unauthenticated users cannot access admin configuration or booking administration.
- Non-admin users cannot connect/disconnect provider or change rules.
- OAuth state mismatch, replay and invalid redirect URI are rejected.
- Webhook with invalid signature/token is rejected.
- Tokens/secrets never appear in HTML, JavaScript, API responses, logs or error messages.
- CSRF, CORS, XSS, injection, IDOR and rate-limit tests pass.
- Expired/used reschedule tokens cannot be reused.
- PII is redacted from logs and excluded from analytics payloads.

## 7. Accessibility and usability

- Date and slot controls work with keyboard only.
- Screen readers receive loading, empty, error and confirmation announcements.
- Focus remains predictable after date changes and booking errors.
- Slot labels include local date/time and timezone context.
- Mobile layouts remain usable for long dates, unavailable states and provider errors.

## 8. Release gates

- All critical/high security findings resolved or formally accepted.
- No duplicate confirmed bookings in concurrency suite.
- Provider sandbox end-to-end connect, availability, create, reschedule, cancel and webhook tests pass.
- Monitoring, alerting, reconciliation and operational runbooks are ready.
- Privacy notice, consent text, data retention and provider terms are approved.
- Admin can disable online booking immediately and verify the public booking flow is disabled.
- Production smoke test completed with an agreed internal test booking and clean cancellation.

Record environment, provider account/test calendar, build SHA, test evidence, failures and approver for each release.
