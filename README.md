# a-kay-electricals

Residential electrical services website for A-Kay Electricals Ltd.

Run `npm start` from the project root with Node.js 22 or newer, then open [the local website](http://127.0.0.1:4173). There are no dependencies to install. Use `npm test` to verify service links, page navigation and local assets.

The homepage and its stylesheet, script and image can be served by a static host. The enquiry form prepares a draft locally. Business contact details and delivery still need to be configured before launch.

See [brand.md](brand.md) for typography and colours.

The footer links to five static policy pages in `Policies/`. When revising a policy, update its Markdown record and matching HTML page together.

The homepage contains the public electrician JSON-LD, and [booking-spec.json](booking-spec.json) lists telephone booking, business hours, service areas and guide rates. Update both when a published business detail changes.

The homepage links to the 16 service pages in `services/` and four area guides in `areas/`. Keep the homepage links, service JSON-LD and `sitemap.xml` in sync when a route changes.

## Turnstile

Create a managed widget for the live site hostname in Cloudflare Turnstile. Deploy `turnstile-worker.mjs` as a Cloudflare Worker with `SITE_ORIGIN` set to the exact website origin and `TURNSTILE_SECRET_KEY` stored as a Worker secret. Put only the public widget key and Worker URL in `turnstile-config.js`. Both values are needed to enable the widget. The Worker verifies the challenge token, hostname and action. The postcode and job details stay in the browser.
