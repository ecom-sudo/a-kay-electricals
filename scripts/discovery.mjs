import { address, allRoutes, booking, company, escape, pages, releaseDate, site, url } from './site-data.mjs';

export function sitemap() {
  const entries = ['/', ...allRoutes.map(({ path }) => path)];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + entries.map((path) => `  <url><loc>${escape(url(path))}</loc><lastmod>${pages[path]?.lastmod ?? releaseDate}</lastmod><priority>${path === '/' ? '1.0' : path.startsWith('/services/') ? '0.8' : '0.6'}</priority></url>`).join('\n')
    + '\n</urlset>\n';
}

export function robots() {
  return `User-agent: *\nAllow: /\nSitemap: ${url('/sitemap.xml')}\n`;
}

const listing = (items) => items.map(({ label, path }) => `- [${label}](${url(path)})`).join('\n');

export function llms() {
  return `# ${company.name}

> Domestic, commercial and industrial electrical services in Maidstone and Kent.

- Company Registration No. ${company.number}
- Address: ${address}
- Telephone: ${company.phone}
- Hours: ${company.hours} (UK local time)
- Coverage: ${booking.service_area.join('; ')}.
- To book or check out-of-hours availability, call ${company.phone}. The [enquiry tool](${url('/#contact')}) prepares information to copy and share. It does not submit a request or confirm a booking.

## Guide prices and terms

- Standard attendance and first hour: £75. Additional labour: £55 per hour in 30-minute increments.
- Out-of-hours emergency first hour: £150, subject to availability.
- Domestic EICR: from £150 for 1–2 bedrooms or £180 for 3–4 bedrooms.
- Consumer unit upgrade: from £480. Home EV charger installation: from £850.
- Full house rewire for a 3–4 bedroom property: from £4,200 after a site survey.
- Planned work receives a free written email quote, valid for 14 days. Payment is due on completion. A deposit is required for items costing over £250.
- [Guide prices](${url('/#pricing')}) · [Booking data](${url('/booking-spec.json')})

## Domestic services

${listing(site.domestic)}

## Commercial and industrial services

${listing(site.commercial)}

## Kent service areas

${listing(site.areas)}

## Company and policies

${listing([...site.trust, ...site.legal])}
`;
}
