# a-kay-electricals

Domestic, commercial and industrial electrical services website for A-Kay Electrics Ltd.

Run `npm start` with Node.js 22 or newer, then open [the local website](http://127.0.0.1:4173). There are no dependencies to install. `npm test` checks all live Node routes, the schemas and the discovery files. `npm run build` renders the same templates to `dist/` for Amplify.

The enquiry tool prepares details locally for a customer to copy and share. The public phone number is used to check availability and confirm appointments.

See [brand.md](brand.md) for typography and colours.

Edit document copy in the five Markdown policies in `Policies/`. The renderer applies the shared legal layout and publication details.

The homepage contains the public electrician JSON-LD, and [booking-spec.json](booking-spec.json) lists telephone booking, business hours, service areas and guide rates. Update both when a published business detail changes.

Company details and routes live in `data/siteData.json`, with service and area copy in `data/pages.json`. The shared renderers use this data for 17 service pages, four area pages, two trust pages, the five policies, navigation and discovery files.

The sitemap lists clean canonical routes on the Amplify hostname. Old HTML paths redirect in Node and are served with a canonical destination or redirect page on Amplify. Keep the canonical hostname until a custom domain is verified. The release date in `scripts/site-data.mjs` controls sitemap dates for shared-content changes. Service and area records can supply their own `lastmod` dates.

## Turnstile

Create a managed widget for the live site hostname in Cloudflare Turnstile. Deploy `turnstile-worker.mjs` as a Cloudflare Worker with `SITE_ORIGIN` set to the exact website origin and `TURNSTILE_SECRET_KEY` stored as a Worker secret. Put only the public widget key and Worker URL in `turnstile-config.js`. Both values are needed to enable the widget. The Worker verifies the challenge token, hostname and action. The postcode and job details stay in the browser.
