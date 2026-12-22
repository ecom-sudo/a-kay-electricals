# Project memory

A-Kay Electricals Ltd needs a residential services website. Confirm business contact details, coverage and final services before launch.

## Policy project

- Registered entity: A-KAY ELECTRICS LTD, company 13523520, confirmed against Companies House. Use the supplied postal address, Albany St, Maidstone, ME14 5AJ. Confirm the website trading name separately.
- Domestic and commercial scope. Target publication date: 26 December 2026. Version 1.0 used provisionally.
- The owner reported NICEIC, NAPIT, ECA, TrustMark and OZEV. Verify the exact membership, approval scope and evidence before publishing claims.
- The owner confirmed the example data categories, use of AWS and Microsoft 365 and related entities, and originally a five-year retention period. The 22 December 2026 policy update supersedes this with 12 months for unaccepted enquiries, six years for accepted quotes and invoices, and normally six years for electrical records, rising to ten years for major rewires and commercial fixed-wire work.
- Quotes by email, valid 14 days. Payment at the end of the work. A deposit is required when items costing over £250 need to be ordered and is communicated to the customer.
- Turnover is below £36 million as reported. Electrical supplies come from UK wholesalers. The Modern Slavery Policy records prospective supplier checks.
- Radius Technology UK was named in connection with website IP. Confirm the rights and scope before publication.
- Keep the [five policy files](Policies/) and [technical debt](technical-debt.md) current as decisions are confirmed. Google Drive project folder ID: 1cZLx8xD0yTMOziNdM2tClELM6jPjB3Le. Its Policies folder ID: 1cQvqtFv-qSyC1AHx5kNMO4JCEKN8M-sP.

## Website content and design

- Refactor Steps 1–3 use the shared Node renderer and `data/siteData.json`. Keep the existing Zappi hero and local enquiry tool. All 28 subpages use clean routes. The Node server renders them on request, and Amplify publishes the same templates as static output from `npm run build`.

- The December catalogue adds 17 dedicated service pages and four area guides for Medway, Tonbridge, Sevenoaks and Swale. Link them from the homepage and include them in the sitemap. Keep the verified Amplify hostname canonical while the supplied domain remains unresolved. The published policies use Version 1.0 and 22 December 2026.

- Use a hazy white, approved pink and approved blue background for How it works, with solid pink step badges and white cards.

- Owner-approved typography is locked to General Sans (600/700) for headings and numeric highlights, and Satoshi (400/500/700) for body, navigation, buttons, labels and legal notes. Apply the exact responsive scale and spacing in [brand.md](brand.md#approved-website-typography). Any typography change requires owner approval.

- Owner-approved palette: primary `#36F361`, secondary `#3689F3`, third `#F33689`. Use the exact accent colours in `styles.css`, with black and white for text and surfaces.

- Use the owner-supplied electrician and charger photograph as the full-bleed hero. Use illustrative photographic previews for the existing service cards. Avoid directional arrow icons.
- Keep A-Kay Electrics Limited and Registration 13523520 on separate footer lines.
- Companies House records A-KAY ELECTRICS LTD, registration 13523520, incorporated 21 July 2021. The owner supplied 10+ years of industry experience, OZEV authorisation and coverage across Maidstone ME14–ME17, Medway (Rochester, Chatham, Gillingham and Rainham), Tonbridge, Sevenoaks and Swale.
- The owner supplied the domestic and commercial service lists and pricing published on the homepage. £75 standard first hour, £55 per subsequent hour in 30-minute increments, £150 out-of-hours first hour, and starting prices of £150/£180 for domestic EICRs, £480 for consumer units, £850 for home EV chargers and £4,200 for a 3–4 bedroom full rewire.
- The enquiry tool prepares a copyable enquiry locally. The published booking number is 07901 868383. Hours are Monday to Friday 9am–5pm and Saturday 9am–1pm, with out-of-hours attendance by phone subject to availability. No live calendar or electronic enquiry submission is available. Response targets, insurance amount, workmanship guarantee and additional accreditation evidence remain open.
