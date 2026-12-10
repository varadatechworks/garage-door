# Visitor intelligence and website analytics

## 1. Scope

Add consent-gated first-party analytics to the Garage Door website and an Admin Visitor Intelligence panel. The static demo collects a limited set of browser-reported technical attributes and interaction events after the visitor chooses **Allow analytics**. The demo stores at most 300 events in the current browser's local storage. It does not transmit data unless `analyticsApiUrl` is explicitly configured.

**Important boundary:** browser JavaScript cannot reliably read the public IP address. The IP address observed by the server, IP geolocation, ISP/network and proxy/hosting indicators require a production API and server-side enrichment. These are specified below but are not active in this static site.

## 2. Browser-side event fields

- Event ID, event name, UTC timestamp and session-scoped random ID.
- Page path/hash, landing path, referrer hostname and UTM source/medium/campaign.
- Browser family and major version, operating system, device class.
- Browser language, timezone and screen class.
- Events: page view, contact CTA click, booking CTA click, enquiry CTA click and form-submit event name only.

Do not capture field values, names, email addresses, phone numbers, free-text notes, passwords, payment information, full query strings unrelated to approved UTM parameters, canvas/audio fingerprints or precise device identifiers.

## 3. Consent and local demo behaviour

- Optional tracking starts only after the visitor selects **Allow analytics**.
- **Essential only** stores the visitor's choice and does not record analytics events.
- Consent choice is stored in local storage. A future production build must support withdrawal and server-side consent evidence where required.
- Local demo events are not shared between browsers or devices and are not business-wide analytics.
- The Admin panel reports only events in the current browser; it labels the origin/IP section as unavailable until the backend is connected.
- CSV export excludes IP addresses and direct personal identifiers.

## 4. Production API contract

Configure `analyticsApiUrl` to a same-origin endpoint such as `/api/v1/analytics/events`. The browser sends only the approved event payload. The server must:

1. Obtain the remote address from the connection/socket. If behind a reverse proxy/CDN, trust forwarding headers only from explicitly configured trusted proxy IP ranges and use the platform's documented client-IP header. Never trust arbitrary client-supplied `X-Forwarded-For`.
2. Validate event schema, event names, field lengths, timestamp skew, origin and content type; reject oversized payloads.
3. Rate-limit by a short-lived network/session key and apply bot filtering without treating IP geolocation as proof of identity.
4. Store a restricted raw-IP security record separately from aggregated analytics. Prefer keyed HMAC of IP for short-term deduplication/security correlation; encrypt any retained raw IP and restrict access.
5. Enrich approximate country/region/city and ASN/ISP using a vetted IP intelligence database/provider. Store provider and lookup timestamp. VPN/proxy/hosting flags are probabilistic and may be unavailable.
6. Aggregate reports by day, country/region/city, browser, device, OS, referrer and campaign. Do not expose full IP in ordinary dashboard reports.
7. Return an opaque request ID and avoid returning IP or enrichment details to the public browser.

### Proposed endpoint

`POST /api/v1/analytics/events`

Request: the browser event object emitted by `visitor-analytics.js`. IP is deliberately absent from the request body.

Response: `202 Accepted` with `{ "accepted": true, "requestId": "opaque-id" }`.

Admin routes (authenticated, role-protected):
- `GET /api/v1/admin/analytics/summary?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `GET /api/v1/admin/analytics/visitors?from=...&to=...&groupBy=country|region|city|browser|device|source`
- `GET /api/v1/admin/analytics/events?from=...&to=...&limit=...`
- `GET /api/v1/admin/analytics/ip-records?from=...&to=... ` — restricted security role only, masked by default, every access audited.
- `POST /api/v1/admin/analytics/export` — aggregated export by default; raw IP export requires separate explicit permission and audit.

## 5. Suggested data model

- `analytics_event`: id, event_id (unique), session_key, event_name, occurred_at, page_path, referrer_host, utm_source/medium/campaign, browser, browser_major, os, device, language, timezone, screen_class, created_at.
- `visitor_network_record`: event/session reference, encrypted_ip (nullable), ip_hmac (nullable), ip_version, country_code, region, city, ASN, ISP/org, proxy/vpn/hosting indicators, enrichment_provider, enriched_at, created_at.
- `analytics_consent`: pseudonymous consent key, choice, policy_version, captured_at, withdrawn_at. Avoid storing direct identity unless there is a documented need.
- `analytics_daily_aggregate`: date, dimension, dimension_value, visits, sessions, events, refreshed_at.
- `analytics_audit_event`: actor, action, record type, timestamp, request ID and safe metadata for sensitive IP access/export.

Deduplicate using event_id. Define indexes, partitioning and aggregation jobs based on measured volume. Keep network records logically and physically separate from general analytics.

## 6. Retention defaults for client approval

Proposed starting point, not a legal determination:
- Raw IP/security records: 30 days maximum, shorter if no longer needed.
- Event-level pseudonymous analytics: 90 days.
- Aggregated, non-identifying statistics: 12 months, subject to business need.
- Consent evidence: retain only as long as required to demonstrate the recorded choice and meet applicable obligations.
- Support deletion/expiry jobs and verify backups follow the same lifecycle.

## 7. Admin dashboard

The Visitor Intelligence panel displays local demo page views, sessions, browser, device and OS breakdowns, recent page/event activity, and CSV export. In production, replace the local panel source with authenticated aggregated API results. Add geographic origin, ISP/ASN and proxy/hosting indicators only when the server-side integration is deployed. Mask IP by default and require a separate permission for unmasked access.

## 8. Acceptance criteria

- No analytics event is recorded before optional analytics consent.
- Essential-only choice records no visitor analytics events.
- No form values or direct contact details appear in analytics payloads or CSV exports.
- Browser/device/referrer/UTM fields are bounded and validated.
- Duplicate event IDs are idempotently ignored by the API.
- Server obtains IP from the socket/trusted proxy configuration, not request JSON.
- Arbitrary forwarding headers cannot spoof IP origin.
- IP geolocation is labelled approximate; VPN/proxy flags are not presented as certainty.
- Full IP is masked in normal views; restricted access is role-controlled and audited.
- Retention/deletion jobs, rate limits, consent withdrawal and privacy notice are tested.
- Static demo clearly states that its local data is not shared and IP/origin analytics are not active.
