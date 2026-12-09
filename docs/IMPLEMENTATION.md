# Garage Door Portal — Implementation Notes

## Pages
Home, Services, Gallery, About Us, Contact, Calendly Booking, Website Analytics and Service Reminders.

## Run locally
Dependency-free static application. Open index.html or serve the repository root with a static HTTP server.

## Configuration
Edit assets/js/config.js with the real business phone, service area, Facebook URL, Messenger URL, WhatsApp number, Google review URL and Calendly URL.

## Integration boundaries
- Google Reviews currently has a review-profile link and placeholder text, not a live review feed. A verified Google Business Profile and compliant API/widget integration are required.
- The chatbot is a scripted lead-capture UI prototype, not a connected AI service. Production AI requires a secured server-side endpoint, knowledge base, authentication, rate limiting and abuse controls. Never expose provider keys in browser JavaScript.
- Calendly booking opens the configured public scheduling URL with supported prefill fields. Real availability and booking confirmation are handled by Calendly. Webhooks/backend work is required to sync bookings to internal systems.
- Analytics cards and charts contain illustrative demo values only. Connect a server-side GA4 reporting integration and role-based access before presenting live business metrics.
- Service reminders use browser localStorage and sample records for prototype demonstration. Do not store real customer personal information in this version. Production requires authenticated APIs, database persistence, audit logs, consent, reminder scheduling and delivery logs.
- Contact form currently validates in the browser but does not transmit enquiries. Connect a protected endpoint and spam prevention.
- Gallery images are illustrative stock photos. Replace with approved customer before-and-after photos before launch.

## Production checklist
Configure all business-owned accounts and details; implement backend services; add privacy policy and terms approved for the Australian business; add server-side validation, secure headers, rate limits, monitoring, backups and automated tests; test accessibility and mobile layouts.