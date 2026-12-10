# Garage Door Portal — Client Demo

## Purpose
A static HTML/CSS/JavaScript demonstration for client review. The interface is designed to present the intended customer website and selected portal concepts before backend or third-party integration work is approved. It has no build step, package dependencies, server, database or production credentials.

## Reference review
The public Jack Garage Door website was reviewed for customer-journey patterns: repair-led messaging, direct quote/contact actions, clear service taxonomy (cables, springs, motors, servicing), offer/inclusion layouts, practical FAQs, service-area clarity and a direct review action. The client authorised use of the reference's published location, contact details, service list and linked contact/review channels. No reference photos, customer reviews or unverified claims are copied.

## Page-by-page experience
- **Home:** four-slide navy/orange hero carousel with timed headline rotation, manual dot/arrow controls, reduced-motion support, service discovery cards, quick booking preview, value proposition, gallery teasers, fictional review cards, contact CTA and scripted chatbot.
- **Services:** six service categories with imagery, service descriptions and enquiry links.
- **Gallery:** filterable residential/commercial inspiration gallery. All images are stock placeholders, not completed customer jobs.
- **About Us:** service philosophy, principles and values. Company history, team credentials and warranties require client confirmation.
- **Contact Us:** responsive enquiry form with required fields and a demo-only local confirmation. The form does not submit or persist data.
- **Booking:** service, date, preferred time and suburb selection followed by a sample summary. It does not connect to Calendly or Google Calendar, retrieve live availability or create an appointment.
- **Admin Portal:** dashboard, analytics, visitor intelligence, service reminders and configuration pages behind a demo-only sign-in. Configuration includes business/contact details, email/WhatsApp/SMS notification toggles and message templates, plus a booking-provider selector (disabled, Calendly or Google Calendar), Calendly event URL, Google Calendar account email/calendar ID, and appointment rules: booking enablement, appointment type/duration, available weekdays, daily hours, slot interval, minimum notice, booking window, appointment buffer, daily booking cap, timezone and closed dates. Provider connection status is explicitly shown as not connected in this demo. Preferences are stored in browser localStorage only. The demo credentials are `admin` / `Admin@123`; credentials are checked in client-side JavaScript and are publicly inspectable. This is not security.
- **Service Reminders:** admin module with search, status filters, add/complete/delete actions and browser localStorage sample records. Production access must be enforced by the backend, not by front-end routing.
- **Privacy, Terms and Sitemap:** placeholder informational pages and working footer destinations.
- **Chat assistant:** scripted keyword-based responses. It is not an AI service and does not transmit messages.

## Design and responsive behaviour
- The hero carousel pauses on hover/focus, stops while the browser tab is hidden, and respects reduced-motion preferences. Hero photography is illustrative stock pending client-approved images.
- Shared navy, warm orange, white and neutral palette; consistent typography, spacing, cards and calls to action.
- Responsive layouts for desktop, tablet and mobile breakpoints.
- Mobile navigation, visible keyboard focus, skip-to-content link, semantic labels and reduced-motion support.
- Demo labels on review, analytics, booking and reminder areas to avoid presenting sample content as live business data. Visitor intelligence uses optional consent-gated browser events (page views, contact/booking/enquiry CTA clicks and form-submit event names); browser family/version, OS, device class, language, timezone, screen class, referrer hostname and approved UTM values are kept in this browser only (maximum 300 events). The Admin Analytics page shows the current browser’s local events and offers CSV export. A consent banner allows analytics or essential-only choice.

## Run locally
Open `index.html` in a browser or serve the repository root using any static HTTP server. No package installation or build step is required.

## Demo data and safety
All review names, ratings, counts, analytics figures, reminder records, booking confirmations and gallery imagery are fictional/illustrative. Do not represent them as verified business results or completed projects. Demo login: `admin` / `Admin@123`. This credential is intentionally for a non-sensitive demo only; it is visible in the static client bundle and must be replaced before production. Do not enter real customer personal information. The reminder feature uses browser localStorage for fictional sample records; users can reset the sample list. No form field values or chat messages are sent to an external service. The optional visitor analytics script does not read or store IP addresses. No analytics API is configured by default.

## Business details requiring confirmation
Before client presentation as a factual business website, confirm the operating entity and trading name, phone number, email, service suburbs, trading hours, licences/qualifications, insurance statements, warranties, pricing approach, service terms, privacy policy, social profile URLs and approved project photos/reviews. Current contact and business details are placeholders in `assets/js/config.js`.

## Production phase after approval
Create a separately scoped production implementation with secure enquiry APIs, validation and abuse protection, authentication and role-based access, database-backed customer/reminder records, consent and retention controls, approved Google Business Profile/reviews integration, Calendly embed/webhooks, server-side AI provider proxy with protected secrets and rate limiting, GA4 reporting or first-party analytics APIs, server-observed IP handling with trusted-proxy validation, approximate IP enrichment, email/SMS notification provider, audit logs, backups, monitoring and automated tests. Do not put API keys or customer data in this static repository.

## Calendar integration handoff
See [docs/README.md](README.md) for the documentation index. The calendar production handoff includes requirements and acceptance criteria, provider-neutral integration architecture, proposed REST API contract, security/privacy release checklist, QA scenarios and an architecture decision record. These documents specify future work; they do not indicate that a live provider integration exists.

## Hosting
Netlify Free is selected for the client demo. See [DEPLOYMENT.md](../DEPLOYMENT.md). Connect the GitHub repository, use the feature branch for the initial preview, leave the build command blank and publish the repository root (`.`). Cloudflare is reserved for the future production portal.

## Visitor intelligence handoff

See [VISITOR-INTELLIGENCE-ANALYTICS.md](VISITOR-INTELLIGENCE-ANALYTICS.md) for the browser event model, proposed ingestion and admin APIs, IP-origin processing, suggested schema and retention defaults. See [ANALYTICS-SECURITY-QA.md](ANALYTICS-SECURITY-QA.md) for privacy, consent, IP/proxy security and release tests. These are production specifications; the static demo cannot identify public IP addresses or provide centralised geographic/ISP reporting.
