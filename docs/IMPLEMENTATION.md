# Garage Door Portal — Client Demo

## Purpose
This is a polished, responsive, static HTML/CSS/JavaScript demonstration for client review and approval. It intentionally uses mock content and browser-only interactions. It is not a production application and does not require a backend, real Google account, Calendly account, AI API key or analytics account.

## Demo pages
- Home: premium hero, service cards, sample Google-style reviews, quick booking CTA, social/contact affordances and chatbot demo.
- Services: six service categories and enquiry links.
- Gallery: before-and-after presentation using illustrative stock photos.
- About Us: company story and service approach.
- Contact Us: validated demo enquiry form with local confirmation only.
- Booking: sample booking confirmation flow; no external appointment is created.
- Analytics: clearly labelled illustrative visitors, page views, enquiries, traffic sources and conversion events.
- Service Reminders: sample customer records, search/filter, add, complete and delete interactions stored in browser localStorage.

## Run locally
Open `index.html` directly or serve the repository root with any static HTTP server. No package installation or build step is required.

## Demo data and safety
All review names, ratings, counts, analytics figures, reminder records and sample booking confirmations are fictional demonstration data. They must not be represented as verified business results. Gallery photography is illustrative stock imagery and not a record of completed client projects. Do not enter real customer personal information in the demo.

## Client configuration (after approval)
The existing `assets/js/config.js` can be populated with the approved business phone, service area, social URLs, Google review profile and Calendly URL for a later integration phase. The current demo deliberately does not call these external services.

## Post-approval production phase
After the client approves the visual design and scope, plan a separate backend and production frontend implementation: secure enquiry APIs, persistent customer and reminder data, authenticated admin roles, actual Google Business Profile/reviews approach, Calendly embed/webhooks, AI provider proxy with protected secrets and rate limiting, GA4 reporting integration, email/SMS notification provider, audit logs, privacy/consent, backups, monitoring and automated tests.
