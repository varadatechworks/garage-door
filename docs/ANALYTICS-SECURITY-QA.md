# Visitor analytics — security, privacy and QA release checklist

This is a production release gate. The current static demo does not implement a backend, server-observed IP collection, IP enrichment, central aggregation or production admin authentication.

## Privacy and consent
- [ ] Obtain business/legal approval for the privacy notice, purposes, lawful basis/consent model and third-party IP intelligence provider.
- [ ] Explain browser/device metadata, referrer/campaign attribution, server-observed IP, approximate geolocation, retention and access controls.
- [ ] Provide a meaningful optional analytics choice and withdrawal mechanism where required.
- [ ] Do not collect form contents, direct identifiers, sensitive data, precise location, or browser fingerprints in analytics.
- [ ] Ensure essential-only visitors do not generate optional analytics events.
- [ ] Document any cross-border disclosure and vendor processing.

## IP and proxy security
- [ ] Derive IP from the server socket or a platform-specific trusted client-IP header.
- [ ] Configure explicit trusted proxy/CDN ranges; ignore forwarding headers from untrusted clients.
- [ ] Test spoofed X-Forwarded-For, X-Real-IP and vendor headers.
- [ ] Mask IP by default; restrict unmasked access to a dedicated security role.
- [ ] Encrypt retained raw IP, use keyed HMAC for correlation where feasible, rotate keys and restrict key access.
- [ ] Do not place raw IP in general application logs, analytics exports or browser responses.
- [ ] Label geolocation as approximate; treat VPN/proxy/hosting indicators as probabilistic.

## API and application security
- [ ] Validate event names, field allowlists, lengths, timestamp skew, request size and content type.
- [ ] Apply rate limits, bot filtering, origin checks and abuse monitoring.
- [ ] Deduplicate event IDs and reject replay/invalid events.
- [ ] Require authenticated admin roles for reports and exports.
- [ ] Audit every raw-IP lookup and export, including actor, reason, timestamp and request ID.
- [ ] Use TLS, secure headers, strict CORS, least privilege and secret management.
- [ ] Do not expose raw database IDs, IP addresses, provider errors or stack traces.

## Retention and operations
- [ ] Approve separate retention for raw IP, event-level data, consent evidence and aggregates.
- [ ] Implement scheduled deletion, backup expiry and verified deletion tests.
- [ ] Monitor ingestion errors, event volume anomalies, bot spikes and enrichment provider failures.
- [ ] Have an incident and privacy-request response procedure.
- [ ] Verify database backups, restore and access logging.

## QA scenarios
- [ ] No event before analytics consent; essential-only remains untracked.
- [ ] Consent withdrawal stops subsequent optional events.
- [ ] SPA/hash route changes generate page views without duplicate loops.
- [ ] Browser/device classification works for Chrome, Edge, Firefox, Safari, iOS and Android.
- [ ] Form values, names, email, phone, notes and passwords never appear in event payloads.
- [ ] UTM fields are allowlisted and bounded; arbitrary query strings are not retained.
- [ ] API rejects oversized payloads, malformed JSON, unknown event names and excessive event rates.
- [ ] Duplicate event ID does not create duplicate counts.
- [ ] Untrusted forwarding headers cannot change the observed client IP.
- [ ] IPv4, IPv6, proxy, VPN and mobile carrier cases are handled without claiming exact location.
- [ ] Normal admin cannot see full IP; privileged access is masked, authorised and audited.
- [ ] CSV export contains only approved columns and no raw IP or direct identifiers.
- [ ] Data expires at configured retention limits, including after backup lifecycle.
- [ ] Dashboard labels local demo data separately from production aggregated API data.

## Static demo limitations
- Browser events are consent-gated and local to one browser (up to 300 records).
- No backend endpoint is configured by default.
- IP address, ISP, country/region/city enrichment, proxy/VPN detection and central cross-device reporting are not active.
- The demo admin login is client-side and is not suitable for real customer data.
