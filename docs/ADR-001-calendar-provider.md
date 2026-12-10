# ADR 001 — Admin-selectable calendar booking provider

- **Status:** Proposed for production implementation
- **Date:** 2026-12-10
- **Decision owners:** Product owner and client
- **Related:** [Requirements](REQUIREMENTS.md), [Integration design](CALENDAR-INTEGRATION.md)

## Context

The customer must book only from times genuinely available with the service provider. The Admin portal needs to support Calendly or Google Calendar configuration without binding the public booking UI to a single vendor. The current site is static and does not contain a backend or connected provider account.

## Decision

Use a provider-neutral booking service with one active provider per business at a time:
1. Disabled — online booking is unavailable and the website routes customers to enquiry/contact.
2. Calendly — use supported Calendly authorisation, event-type and booking capabilities.
3. Google Calendar — use OAuth 2.0, free/busy availability and event management for the selected calendar.

Provider-specific behaviour is isolated behind adapters. The application backend owns business rules, local booking state, idempotency, audit trail and notification orchestration. The provider remains authoritative for its calendar events and busy periods.

## Consequences

Positive:
- Admin can choose or change provider without redesigning customer booking.
- Business rules and customer experience remain consistent.
- Provider-specific limitations are isolated and testable.
- A second provider can be added without duplicating the booking domain.

Trade-offs:
- Two adapters, credentials lifecycle and provider-specific QA increase implementation effort.
- Calendly and Google Calendar may expose different availability, event and webhook capabilities depending on account plan and API access.
- A provider switch requires explicit handling of existing bookings; no automatic migration is assumed.
- Availability is time-sensitive; final server-side revalidation and concurrency control are mandatory.

## Alternatives considered

- Calendly only: simpler initial delivery but does not meet the Google Calendar option.
- Google Calendar only: direct calendar ownership but does not meet the Calendly option.
- Customer-entered preferred time: rejected because it does not guarantee provider availability.
- Frontend-only provider API calls: rejected because secrets and booking integrity cannot be protected in a static client.

## Revisit when

The client confirms the preferred provider for launch, account ownership and plan; the team validates current API capabilities and scopes; or multi-technician scheduling becomes a requirement.
