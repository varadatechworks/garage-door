# Free demo deployment — Garage Door

This repository is a static HTML/CSS/JavaScript demo. It has no build step, package installation, backend, database or environment secrets.

## Recommended: Cloudflare Pages (free)

Cloudflare Pages is the recommended host for this client demo. Its Free plan currently documents up to 500 builds/month, 20,000 files per site and 25 MiB per file. Static asset requests are free; Pages Functions are not needed for this demo.

1. Sign in to Cloudflare and open **Workers & Pages**.
2. Choose **Create application → Pages → Connect to Git**.
3. Authorise GitHub and select `varadatechworks/garage-door`.
4. For the first client preview, select branch `feat/garage-door-premium-portal`. This creates a branch-specific preview deployment.
5. Set the project root directory to `/` (repository root).
6. Leave **Build command** empty.
7. Set **Build output directory** to `.` (the repository root).
8. Save and deploy. Cloudflare will provide a free `*.pages.dev` HTTPS URL.
9. Share that URL with the client. Keep the demo labelled as sample/mock data.

After the feature branch is merged into `development`, you can set `development` as the production branch in Cloudflare Pages. Subsequent pushes to that branch deploy automatically.

Official setup: https://developers.cloudflare.com/pages/get-started/
Free-plan limits: https://developers.cloudflare.com/pages/platform/limits/

## Alternative: Netlify Free

1. Sign in at https://app.netlify.com/.
2. Choose **Add new site → Import an existing project**.
3. Connect GitHub and choose this repository.
4. Select `feat/garage-door-premium-portal` for a review preview.
5. Leave the build command blank and set the publish directory to `.`.
6. Deploy and share the generated `*.netlify.app` URL.

Netlify Free currently includes 300 monthly credits with a hard limit. Production deploys and bandwidth consume credits, so check the current usage before frequent redeployments: https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/

## Important notes

- GitHub Pages is not recommended for a commercial client website; GitHub's terms say Pages is not intended or allowed as free hosting for an online business.
- Vercel Hobby is also not the first choice for a commercial client demo; its Hobby offering is positioned for personal, non-commercial use.
- The demo's reviews, analytics, reminder records, gallery examples and booking confirmations are illustrative. No real appointments, enquiries, reminders or AI requests are sent.
- The current contact form and chatbot are demonstrations only. Do not enter real customer personal information.
- A custom domain is optional and is not required for a free preview. Keep any existing domain/DNS configuration unchanged for now.
