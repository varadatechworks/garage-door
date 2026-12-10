# Calendar booking — requirements and acceptance criteria

## 1. Purpose and scope

Allow an administrator to select and configure one booking provider for the website: Calendly, Google Calendar, or Disabled. Customers must only be offered appointment times that the service provider can actually accept. A customer cannot override provider availability by entering an arbitrary preferred time.

This specification covers provider configuration, availability, booking lifecycle, notifications, security and operational behaviour. It does not prescribe a final hosting vendor or database product.

## 2. Actors

- **Administrator:** configures the provider, connects/disconnects the provider account, manages booking rules and handles exceptions.
- **Customer:** chooses a service, views available slots, supplies contact/service details and requests a booking.
- **Service provider:** owns the connected calendar and fulfils the appointment.
- **System:** checks availability, applies business rules, prevents duplicate bookings, records booking state and sends notifications.

## 3. Functional requirements

### FR-01 — Provider selection
- Admin can choose Disabled, Calendly or Google Calendar.
- Only one provider is active for new bookings at a time.
- Disabled mode hides slot selection and presents the enquiry/contact path.
- Changing provider must not silently migrate, delete or cancel existing bookings.
- The system must clearly display Connected, Action required, Disconnected or Error status based on a server-verified connection.

### FR-02 — Secure provider connection
- Calendly connection must use the supported provider authorisation/API flow selected during implementation. An event type/URI is configured and validated.
- Google Calendar connection must use OAuth 2.0 authorisation. Admin chooses an accessible calendar; the system stores the calendar identifier and granted scopes server-side.
- Secrets and refresh tokens must never be entered into browser-local settings or committed to source control.
- Admin can reconnect and revoke/disconnect the provider.

### FR-03 — Availability rules
Admin can configure:
- Appointment/service type and duration.
- Working weekdays and local start/end times.
- Slot increment.
- Minimum advance notice and maximum booking horizon.
- Buffer before/after appointments.
- Maximum bookings per day.
- Closed dates and exceptional unavailable periods.
- IANA timezone (default business timezone: Australia/Melbourne).

Provider busy periods and provider-specific scheduling rules are authoritative. Local rules may narrow availability; they must never make a provider-busy period bookable.

### FR-04 — Customer booking flow
1. Customer selects a service and supplies the suburb/postcode and required contact details.
2. Customer selects a date within the configured booking horizon.
3. Server retrieves provider availability for that date and applies local rules.
4. UI displays only currently bookable slots, labelled in the business timezone.
5. Customer selects a slot and submits.
6. Server revalidates the slot immediately before creating the booking.
7. Server records the provider event/booking reference and returns a confirmed or pending state.
8. Customer and administrator receive configured notifications only after the booking state is persisted.

No free-form customer time entry may bypass the availability service.

### FR-05 — Booking lifecycle
Support at minimum: Pending, Confirmed, Reschedule Pending, Cancelled, Failed and Needs Attention. State transitions must be validated server-side. Store provider event/booking ID, provider, start/end timestamps, timezone, customer reference, service, status and audit timestamps.

### FR-06 — Reschedule and cancellation
- Customer-facing reschedule/cancel actions must use an unguessable, expiring, single-purpose token or authenticated customer flow.
- Revalidate new slot availability before rescheduling.
- Update the provider event and local record consistently.
- If provider update fails, retain a recoverable state and alert the administrator; do not falsely confirm success.

### FR-07 — Notifications
Use configured templates and channels only when a real provider is connected and the relevant notification service is configured. Notifications must reflect persisted booking state. Avoid sending duplicate confirmations on webhook retries.

### FR-08 — Admin operations
Admin can view upcoming bookings, provider connection status, failed syncs and bookings needing attention. Admin can block dates/time ranges where supported by the provider integration and can disable new online bookings without deleting existing appointments.

## 4. Non-functional requirements

- Correctness: no double booking through concurrent requests or webhook retries.
- Security: least-privilege provider scopes, encrypted secrets, secure admin authentication, CSRF protection and audit logging.
- Privacy: collect only required customer data, publish retention and privacy notices, restrict access by role.
- Reliability: provider timeouts and rate limits must fail closed (no unverified slot is displayed as available).
- Time: store timestamps in UTC and retain the IANA timezone used for display and business rules; correctly handle daylight-saving transitions.
- Accessibility: keyboard-operable date/slot controls, visible focus and announced loading/error states.
- Observability: structured logs and metrics without logging access tokens or unnecessary customer details.

## 5. Acceptance criteria

- Admin can select each provider mode and save it; the choice survives reload and is shared across authorised admin sessions once backend persistence exists.
- When Disabled, customers cannot select or submit a time.
- When connected, only provider-available slots intersecting local business rules are shown.
- A provider-busy slot, closed date, outside-hours slot, insufficient-notice slot or over-capacity day is rejected by the server.
- Two simultaneous requests for the same slot cannot both create confirmed bookings.
- Provider API errors, expired authorisation and webhook delays are visible to administrators and do not produce false confirmations.
- Reschedule/cancel updates are auditable and notify users once.
- All security and QA cases in [Calendar QA plan](CALENDAR-QA-PLAN.md) pass before production release.

## 6. Out of scope until separately approved

Multi-provider routing, multiple technicians with skills/territories, payments/deposits, recurring appointments, route optimisation, SMS/WhatsApp delivery vendor selection and customer accounts are not implied by this specification.
