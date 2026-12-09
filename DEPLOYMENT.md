# Demo deployment — Garage Door

This repository is a static HTML/CSS/JavaScript client demonstration. It has no build step, package installation, backend, database or production secrets.

## Recommended for this demo: Netlify Free

Use Netlify for the client-facing demo preview. Keep the GitHub repository as the single source of truth and connect Netlify directly to GitHub so pushes and pull-request previews deploy automatically.

1. Sign in at https://app.netlify.com/.
2. Choose **Add new project → Import an existing project** (wording may vary).
3. Connect GitHub and select `varadatechworks/garage-door`.
4. Select `feat/garage-door-premium-portal` as the production branch for the initial demo deployment, or use its deploy preview if the project is already configured.
5. Set the base directory to the repository root.
6. Leave the build command empty.
7. Set the publish directory to `.`.
8. Deploy. Netlify will provide a `*.netlify.app` HTTPS URL.
9. Share the preview URL with the client, clearly identifying it as a demonstration using mock data.

When PR #1 is merged into `development`, change the Netlify production branch to `development`. Keep deploy previews enabled for feature branches and pull requests so changes can be reviewed before integration.

### Netlify Free plan and cost controls

Netlify currently lists a Free plan at $0 with a 300-credit monthly limit. Production deploys, bandwidth, web requests and other metered features consume credits; the current pricing page lists 15 credits per production deploy and 20 credits per GB of bandwidth. The Free plan has hard limits: when the limit is reached, projects can be paused until the next billing cycle. Keep auto-recharge disabled and monitor usage in the Netlify dashboard. Unlimited deploy previews are included.

- Pricing and current limits: https://www.netlify.com/pricing/
- Credit-based billing: https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/
- Git deployment: https://docs.netlify.com/site-deploys/create-deploys/

## Future production hosting: Cloudflare

Reserve Cloudflare for the actual production portal when the client approves the demo and we begin the production architecture, domain/DNS, backend and security setup. The demo hosting decision does not change or pre-configure any existing Cloudflare zone, DNS records or production services.

Official Pages setup: https://developers.cloudflare.com/pages/get-started/

## Important demo boundaries

- The demo uses illustrative reviews, analytics, gallery examples, reminder records and booking confirmations.
- No real appointments, enquiries, reminders, Google reviews, social messages, Calendly bookings or AI requests are sent.
- The contact form and chatbot are demonstrations only. Do not enter real customer personal information.
- No production API keys, credentials or customer data belong in this static repository.
- A custom domain is optional for the preview. Do not change any existing domain or DNS configuration as part of this demo deployment.
- Netlify's free-tier limits and pricing can change; verify the dashboard usage and current pricing before increasing traffic or deployment frequency.
