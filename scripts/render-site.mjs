import { address, company, escape, homeFaqs, offers, pages, projects, readText, releaseDate, routes, site, url } from './site-data.mjs';
import { footer, header } from './render-shell.mjs';
import { about, whyUs } from './trust-content.mjs';
import { enquiryForm } from './enquiry-form.mjs';
import { homePrices, priceList } from './pricing.mjs';

const homeTemplate = await readText('index.html');
const policies = new Map(await Promise.all(site.legal.map(async ({ path }) => {
  const source = await readText(`Policies/${path.slice(1)}.md`);
  const [title, , ...body] = source.trim().split(/\r?\n\r?\n/);
  return [path, { title: title.slice(2), body }];
})));

const fontLinks = `<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f%5B%5D=general-sans%40600%2C700&amp;display=swap">
  <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f%5B%5D=satoshi%40400%2C500%2C700&amp;display=swap">
  <link rel="stylesheet" href="/styles.css">`;
const businessId = url('/#business');
const provider = { '@id': businessId };
const electrician = {
  '@type': 'Electrician', '@id': businessId, name: company.name, legalName: company.legalName,
  identifier: company.number, foundingDate: company.foundingDate, telephone: company.telephone,
  address: { '@type': 'PostalAddress', ...company.address }, areaServed: company.areaServed,
  openingHours: ['Mo-Fr 09:00-17:00', 'Sa 09:00-13:00'], url: url('/'),
  sameAs: `https://find-and-update.company-information.service.gov.uk/company/${company.number}`,
};

function faqNode(path, questions) {
  return {
    '@type': 'FAQPage', '@id': url(path) + '#faq', url: url(path) + '#faq',
    mainEntity: questions.map(({ q, a }) => ({
      '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

function jsonLd(nodes) {
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 2);
  return `<script type="application/ld+json">${data.replaceAll('<', '\\u003c')}</script>`;
}

function faqMarkup(questions) {
  return questions.map(({ q, a }) => `<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('\n');
}

function quoteActions() {
  return `<div class="actions"><a class="button mint" href="tel:${company.telephone}">Call ${escape(company.phone)}</a>
<a class="button ghost" href="#contact">Prepare a quote enquiry</a></div>`;
}

function projectCards(count, preview = false) {
  return `<div class="project-grid">${projects.slice(0, count).map((project, index) => `
    <article class="project-card" id="project-${index + 1}">
      <div class="project-frame"><span>${escape(project.image)}</span></div>
      <div class="card-content"><p class="eyebrow">${escape(project.place)}</p>
        <h3>${preview ? `<a href="/about-projects#project-${index + 1}">${escape(project.title)}</a>` : escape(project.title)}</h3><p>${escape(project.summary)}</p>
      </div>
    </article>`).join('')}</div>`;
}

function shell(path, title, description, body, schema, enquiry = '') {
  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <title>${escape(title)}</title>
  <link rel="canonical" href="${escape(url(path))}">
  ${fontLinks}
  ${jsonLd(schema)}
  <script src="/site-nav.js" type="module"></script>
  ${enquiry ? '<script src="/site.js" type="module"></script>' : ''}
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  ${header(path, Boolean(enquiry))}
  <main id="main"><div class="wrap section policy-content detail-page">${body}</div>${enquiry}</main>
  ${footer(path)}
</body>
</html>
`;
}

function sectionMarkup(sections) {
  return sections.map(({ heading, html, prices, terms }) => `<section><h2>${escape(heading)}</h2>${html ?? ''}${prices ? priceList(prices) : ''}${terms ? `<p class="price-note">${escape(terms)}</p><a class="button dark" href="#contact">Prepare a quote enquiry</a>` : ''}</section>`).join('\n');
}

const coverage = [
  ['Maidstone (Home Base)', 'ME14, ME15, ME16 and ME17, including Maidstone town centre, Bearsted, Loose, Allington, Barming and surrounding villages.'],
  ['Medway', 'Rochester, Chatham, Gillingham, Rainham and Strood.', '/areas/medway'],
  ['Tonbridge', 'Tonbridge, Hildenborough and Hadlow. TN9–TN12.', '/areas/tonbridge'],
  ['Sevenoaks', 'Sevenoaks, Riverhead, Seal and Otford. TN13–TN15.', '/areas/sevenoaks'],
  ['Swale', 'Sittingbourne, Faversham and Sheerness. ME9–ME13.', '/areas/swale'],
];

function coverageSection() {
  const tiles = coverage.map(([name, description, path]) => `<li>
    <h3>${path ? `<a href="${path}">${escape(name)}</a>` : escape(name)}</h3>
    <p>${escape(description)}</p></li>`).join('');
  return `<section class="coverage" aria-labelledby="coverage-title">
    <h2 id="coverage-title">Areas We Cover Across Maidstone &amp; Kent</h2>
    <p>Based at Albany Street in Maidstone (ME14 5AJ), A-Kay Electrics Ltd provides domestic, commercial, and industrial electrical services across Maidstone and surrounding Kent towns. With direct road links via the M20, A229, A249, and A26, we respond promptly to planned projects, EICRs, and urgent fault-finding call-outs.</p>
    <ul class="coverage-grid">${tiles}</ul>
    <p class="coverage-note">Not sure if your postcode is covered? Call <a href="tel:${company.telephone}">${escape(company.phone)}</a> or include your postcode in our <a href="#contact">online quote enquiry tool</a>.</p>
  </section>`;
}

function detail(path, page, kind) {
  const entity = kind === 'Service'
    ? { '@type': 'Service', '@id': url(path) + '#service', name: page.heading, description: page.description,
      provider, areaServed: company.areaServed, url: url(path) }
    : { '@type': kind, '@id': url(path) + '#page', name: page.heading, url: url(path), mainEntity: provider };
  const business = page.postcodes ? { ...electrician, areaServed: [...company.areaServed, page.postcodes] } : electrician;
  const pageExtras = path === '/about-projects' ? `<section><h2>Recent projects</h2>${projectCards(4)}</section>${coverageSection()}` : '';
  const detailFaq = `<section id="faq"><h2>Frequently asked questions</h2>${faqMarkup(page.faqs)}</section>`;
  const postcode = page.postcodes ? `<p><strong>Local postcodes</strong> ${escape(page.postcodes)}. Call to confirm coverage and availability for your address.</p>` : '';
  const body = `<nav class="page-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a></nav>
    <h1>${escape(page.heading)}</h1><p class="detail-intro">${escape(page.summary)}</p>${postcode}${quoteActions()}
    ${sectionMarkup(page.sections)}${pageExtras}${detailFaq}`;
  return shell(path, page.title, page.description, body, [business, entity, faqNode(path, page.faqs)], enquiryForm(page.enquiry));
}

function policyBlock(text) {
  if (text.startsWith('## ')) return `<h2>${escape(text.slice(3))}</h2>`;
  const linked = escape(text)
    .replace(/\[([^\]]+)\]\((https:\/\/[^)]+|[a-z-]+\.html)\)/g, (match, label, href) => {
      const target = href.startsWith('https:') ? href : `/${href.slice(0, -5)}`;
      return `<a href="${target}">${label}</a>`;
    })
    .replaceAll(company.phone, `<a href="tel:${company.telephone}">${company.phone}</a>`);
  return `<p>${linked}</p>`;
}

function policy(path, page) {
  const body = `<h1>${escape(page.title)}</h1><dl class="policy-meta">
    <div><dt>Company Name</dt><dd>${escape(company.name)}</dd></div>
    <div><dt>Company Registration No.</dt><dd>${company.number}</dd></div>
    <div><dt>Version Number</dt><dd>Version 1.0</dd></div>
    <div><dt>Date Published</dt><dd><time datetime="2026-12-22">22 December 2026</time></dd></div>
  </dl>${page.body.map(policyBlock).join('\n')}`;
  const entity = { '@type': 'WebPage', name: page.title, url: url(path), datePublished: releaseDate, publisher: provider };
  return shell(path, `${page.title} | A-Kay Electrics`, `Read the ${page.title} for A-Kay Electrics Ltd.`, body, [electrician, entity]);
}

function sectorGateway() {
  const sector = (id, heading, description, items, links) => `<article class="sector-card" id="${id}">
    <h3>${escape(heading)}</h3><p>${escape(description)}</p>
    <ul>${items.map((i) => `<li>${escape(i)}</li>`).join('')}</ul>
    <div class="actions">${links.map((link) => `<a class="button ghost" href="${link.path}">${escape(link.label)}</a>`).join('')}</div>
  </article>`;
  return `<section class="section wrap" id="services">
    <p class="eyebrow green"><span></span> ELECTRICAL SERVICES</p><h2>Work for homes and businesses</h2>
    <div class="sector-grid">
      ${sector('domestic', 'For Homeowners & Landlords', 'Repairs, installations and safety inspections for homes and rented properties.', ['Fault finding and consumer unit upgrades', 'Landlord EICRs and homebuyer inspections', 'Full and partial rewires', 'Home EV charging, solar PV and battery storage'], [site.domestic[2], site.domestic[3]])}
      ${sector('commercial', 'For Businesses & Industrial Sites', 'Electrical installations, testing and maintenance for commercial and industrial premises.', ['Fixed-wire testing and commercial EICRs', 'Three-phase distribution and machinery supplies', 'Emergency lighting and fire alarms', 'PAT testing, reactive maintenance and workplace charging'], [site.commercial[0], site.commercial[3]])}
    </div>
  </section>`;
}

function homeSchema() {
  const catalogue = [...site.domestic, ...site.commercial].map(({ path, label }) => ({
    '@type': 'Offer', itemOffered: { '@type': 'Service', name: label, url: url(path) },
  }));
  const priced = offers.map((offer) => ({ ...offer, ...(offer.url ? { url: url('/#pricing') } : {}) }));
  const companyNode = { ...electrician, hasOfferCatalog: {
    '@type': 'OfferCatalog', name: 'Electrical services and guide prices', itemListElement: [...priced, ...catalogue],
  } };
  return [companyNode, { '@type': 'WebPage', '@id': url('/#webpage'), url: url('/'), name: 'A-Kay Electrics Ltd', mainEntity: provider }, faqNode('/', homeFaqs)];
}

export function renderHome() {
  const areaLinks = site.areas.map(({ label, path }) => `<a class="button ghost" href="${path}">${label}</a>`).join('');
  return homeTemplate.replace('<!-- HEADER -->', () => header('/', true))
    .replace('<!-- FOOTER -->', () => footer('/'))
    .replace('<!-- STRUCTURED_DATA -->', () => jsonLd(homeSchema()))
    .replace('<!-- SECTOR_GATEWAY -->', () => sectorGateway())
    .replace('<!-- GUIDE_PRICES -->', () => priceList(homePrices))
    .replace('<!-- PROJECTS -->', () => `<section class="section wrap" id="projects"><h2>Recent projects</h2>${projectCards(3, true)}<div class="actions"><a class="button dark" href="/about-projects">About us &amp; recent projects</a></div></section>`)
    .replace('<!-- TRUST_BANNER -->', '<section class="trust-banner"><div class="section wrap"><h2>Why choose us vs. cowboy electricians?</h2><p>Check the trader’s credentials, agree the price in writing and ask what paperwork you’ll receive.</p><div class="actions"><a class="button dark" href="/why-us-vs-cowboy-electricians">Read the homeowner guide</a></div></div></section>')
    .replace('<!-- AREA_LINKS -->', () => `<nav class="wrap area-links" aria-label="Area guides">${areaLinks}</nav>`)
    .replace('<!-- FAQS -->', () => faqMarkup(homeFaqs))
    .replace('<!-- ENQUIRY_FORM -->', () => enquiryForm());
}

export function renderRoute(path) {
  if (path === '/') return renderHome();
  if (!routes.has(path)) return null;
  if (policies.has(path)) return policy(path, policies.get(path));
  if (path === '/about-projects') return detail(path, about, 'AboutPage');
  if (path === '/why-us-vs-cowboy-electricians') return detail(path, whyUs, 'WebPage');
  return detail(path, pages[path], path.startsWith('/services/') ? 'Service' : 'WebPage');
}
