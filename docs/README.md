# Documentation index

This folder contains the client-demo implementation notes and the production handoff for the calendar-booking capability.

## Start here

| Document | Purpose |
|---|---|
| [Implementation notes](IMPLEMENTATION.md) | What the static demo currently does and does not do |
| [Requirements](REQUIREMENTS.md) | User stories, business rules and acceptance criteria |
| [Calendar integration design](CALENDAR-INTEGRATION.md) | Provider-neutral architecture and Calendly / Google Calendar flows |
| [API contract](API-CONTRACT.md) | Proposed backend endpoints and payloads |
| [Security checklist](SECURITY-CHECKLIST.md) | OAuth, data protection, abuse prevention and operational controls |
| [Calendar QA plan](CALENDAR-QA-PLAN.md) | Functional, integration, concurrency, security and resilience tests |
| [ADR 001 — Calendar provider](ADR-001-calendar-provider.md) | Decision record for admin-selectable provider |
| [Visitor intelligence analytics](VISITOR-INTELLIGENCE-ANALYTICS.md) | Browser/device events, IP-origin API design, data model and retention |
| [Analytics security & QA](ANALYTICS-SECURITY-QA.md) | Consent, IP/proxy security, privacy controls and release tests |

## Status

The current website is a static demonstration. The admin provider selector and provider detail fields are browser-local preferences. There is no backend, OAuth flow, provider API client, live availability lookup, appointment creation, webhook receiver or notification delivery in this repository.

The documents below define the recommended implementation after the client approves the production phase. They are specifications, not evidence that those integrations are already running. The visitor analytics script is consent-gated and stores a limited demo event set in the current browser. IP collection and enrichment remain server-side production work.
