# Garage Door — Premium Client Demo

A responsive, dependency-free Australian garage door service website and lightweight portal concept. The demo uses the supplied Garage Door logo and a premium navy, warm metallic orange and clean neutral visual system.

## Reference-led direction

The public Jack Garage Door website was reviewed for customer-journey patterns: repair-first messaging, prominent quote/contact actions, specific service descriptions for cables, springs, motors and servicing, offer/inclusion presentation, practical FAQs, service-area clarity and a direct review action. The Garage Door design and copy remain original. The client authorised reuse of the reference's published location, contact details, service list and linked contact/review channels. No reference photos, customer reviews or unverified business claims are copied.

## Pages and experience

- **Home:** four-slide responsive hero carousel with rotating service-led headlines, manual slide controls and quick booking preview, service discovery, quick booking preview, service value proposition, illustrative review cards, project inspiration, chatbot and quote CTAs.
- **Services:** six service categories with imagery, descriptions and enquiry links.
- **Gallery:** filterable residential/commercial visual gallery using illustrative stock photography.
- **About Us:** brand approach, service principles and values. Business history and credentials remain placeholders pending verification.
- **Contact Us:** responsive enquiry form with a local demo confirmation. No submission is transmitted.
- **Booking:** service/date/time selection and a sample booking summary. No Calendly calendar or real appointment is connected.
- **Admin Portal:** dashboard, consent-gated first-party visitor intelligence (browser, device, OS, referrer, campaign and interaction events), sample analytics, browser-local service reminders, business profile, notification preferences/templates and calendar-provider selection (disabled, Calendly or Google Calendar), provider account/event details, appointment type/duration, available days/hours, intervals, notice period, booking window, buffer, daily capacity, timezone and closed dates. Demo login is provided for client walkthroughs; it is not production authentication.
- **Service Reminders:** private admin concept; production use requires authenticated access, a database and scheduled notification jobs.
- **Privacy, Terms and Sitemap:** demo information pages and working navigation destinations.
- **Chat assistant:** scripted responses only; no AI provider or external service is called.

## Run locally

Open `index.html` in a browser or serve the repository root using any static HTTP server. No dependencies, build tools, backend or external account credentials are required.

## Demo data and safety

All review content, customer names, ratings, analytics metrics, reminder records, booking confirmations and gallery imagery are illustrative. They are not verified business results or real customer projects. Demo admin login: username `admin`, password `Admin@123`. This is a public, front-end-only demo credential; never reuse it for production. Do not enter real customer personal information. No live Calendly or Google Calendar availability, OAuth connection or appointment creation, Google Business Profile, social messaging, GA4, AI API, email/SMS/WhatsApp delivery or analytics backend is configured. Optional analytics events are recorded only after consent and remain local to the current browser (maximum 300 events). Public IP, ISP and approximate geographic origin are not captured by browser JavaScript; these require the documented secure server endpoint. Admin notification and booking settings are browser-local demo preferences only.

## After client approval

Plan a separate production phase for secure enquiry APIs, server-side authentication and roles, persistent customer/reminder data, approved Google review integration, Calendly embed/webhooks, server-side AI proxy with protected secrets and rate limiting, GA4 reporting, email/SMS notifications, audit logs, privacy/consent, backups, monitoring and automated tests. Verify business phone, operating hours, service coverage, credentials, warranties, policies and all marketing claims before launch.

See [docs/README.md](docs/README.md) for the documentation index, [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) for demo boundaries, calendar integration handoff, and visitor analytics/IP-origin security specifications in `docs/`.

## Demo hosting

See [DEPLOYMENT.md](DEPLOYMENT.md) for Netlify Free setup. The site has no build command; publish the repository root (`.`). Cloudflare is reserved for the future production portal.
