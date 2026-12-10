# Production implementation plan and delivery status

## Delivered in this backend foundation branch

- Node.js 20 / Express API service and PostgreSQL 16 development stack.
- Initial relational schema for administrators, analytics events, enquiries, booking-provider configuration, audit events and session storage.
- Versioned SQL migration runner.
- Admin account provisioning command with bcrypt password hashing; no production credentials are committed.
- PostgreSQL-backed sessions, HttpOnly cookies, CSRF token endpoint/protection, role middleware, security headers, CORS allowlist and request rate limits.
- Health endpoint.
- Consent-gated analytics ingestion. The server captures the observed request IP and user-agent; the visitor UI can post events when `apiBaseUrl` is configured.
- Enquiry submission and admin enquiry list/status endpoints.
- Admin analytics summary and masked-IP visitor list.
- Booking provider configuration API that rejects enabling Calendly/Google until a real provider adapter is connected (fail-closed).
- Front-end API adapter and API-backed admin login/enquiry submission path, enabled only when configured.

## Not yet production-complete

1. **Booking:** Calendly OAuth/API adapter, Google OAuth, provider availability queries, atomic slot reservation, provider event creation, cancellation/rescheduling, webhook signature verification and reconciliation.
2. **Notifications:** email/SMS/WhatsApp providers, templates, delivery queue, retries and delivery audit.
3. **Visitor origin:** trusted IP geolocation/ISP/VPN enrichment, retention worker, full-IP privileged access workflow and audit trail. The current service stores request IP only when analytics consent is present; city/country fields remain empty.
4. **Admin UI:** replace all browser-local demo metrics, reminders and configuration with API-backed views; add booking/enquiry operations, role-aware navigation and session restoration.
5. **Security:** production secrets manager, proxy trust configuration, stricter CSP, origin/CSRF deployment validation, privacy review, automated abuse controls, backup/restore and penetration test.
6. **Quality:** integration tests against PostgreSQL, browser E2E, accessibility checks, load tests, dependency scanning and CI gates.
7. **Deployment:** deploy API and PostgreSQL to a supported host, configure TLS, domain, environment variables, backups and monitoring. Static Netlify hosting does not itself run this Node API.

## Recommended next delivery sequence

- Phase A: deploy backend staging and execute migrations; configure admin account and same-site API routing.
- Phase B: wire admin analytics/enquiry pages to live APIs and remove demo credentials from production build.
- Phase C: implement and test one calendar provider end-to-end (start with the provider the client selects); only then enable online bookings.
- Phase D: notification integrations, reminders and audit/reporting.
- Phase E: geolocation enrichment, privacy/retention workflows, performance and security release gates.

## Operational safety

Never use sample credentials, the development database password or the development session secret in production. Configure `TRUST_PROXY` only for a known trusted proxy chain. Do not expose raw IP addresses to ordinary dashboard roles. Obtain privacy/legal review before activating server-side visitor data collection. The current API foundation is not a claim of production readiness.
