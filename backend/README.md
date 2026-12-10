# Garage Door API — production foundation

Node.js 20 + Express + PostgreSQL API for persistent enquiries, consented analytics, admin sessions and booking-provider configuration.

## Local setup

1. Install Node.js 20+ and Docker Compose.
2. Copy `.env.example` to `.env`; set a unique `SESSION_SECRET` (32+ random bytes), admin email and a unique password of at least 14 characters.
3. From this directory run `docker compose up -d db`.
4. Run `npm install`, `npm run db:migrate`, then `npm run admin:create`.
5. Run `npm run dev`. Health: `GET http://localhost:4000/api/v1/health`.

Do not use the sample database password or development session secret in production. Do not commit `.env`.

## Implemented API

- `GET /api/v1/health`
- `GET /api/v1/csrf`
- `POST /api/v1/admin/login`, `GET /api/v1/admin/me`, `POST /api/v1/admin/logout`
- `POST /api/v1/analytics/events` — requires explicit analytics consent; server records the observed request IP and user agent. IP geolocation enrichment is not included.
- `POST /api/v1/enquiries`
- Admin analytics summary and visitor list, enquiry list/status update, and booking-provider configuration endpoints.

All admin mutations require the CSRF token returned by `GET /api/v1/csrf` in the `x-csrf-token` header. Sessions are stored in PostgreSQL; cookies are HttpOnly, SameSite=Lax and Secure in production. Configure exact CORS origins. Set `TRUST_PROXY` only to the number of trusted reverse-proxy hops; otherwise forwarded IP headers are not trusted.

## Important scope boundaries

This is a first backend foundation, not yet a complete production application. Live Calendly/Google OAuth, availability and booking creation; email/SMS/WhatsApp delivery; IP geolocation/ISP/VPN enrichment; admin UI migration from browser-local demo data; consent-management UI integration; automated integration tests; production secrets management, backups, monitoring and deployment are follow-up work. Calendar provider settings reject enabling an unconnected provider (fail-closed). Do not enable online bookings until provider adapters are implemented and tested.

Raw IPs are stored in PostgreSQL for the configured retention period; set `RAW_IP_RETENTION_DAYS` and schedule a deletion job before production. The current migration includes a masked-IP visitor endpoint; full IP is not returned by that endpoint. Obtain privacy/legal review and publish accurate notices before collection goes live.
