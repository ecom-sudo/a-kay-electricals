import { access, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createSiteServer } from './serve.mjs';
import { allRoutes, aliases, company, homeFaqs, pages, site } from './scripts/site-data.mjs';
import { renderHome } from './scripts/render-site.mjs';
import worker from './turnstile-worker.mjs';

const home = renderHome();
const css = await readFile(new URL('styles.css', import.meta.url), 'utf8');
const server = createSiteServer();
let origin;

before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  origin = 'http://127.0.0.1:' + server.address().port;
});
after(() => new Promise((resolve) => server.close(resolve)));

function schema(html) {
  return JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
}

function text(value) {
  return value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
}

function checkFaq(html, expectedCount) {
  const faq = schema(html).find((node) => node['@type'] === 'FAQPage');
  const visible = [...html.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs)]
    .map(([, q, a]) => [text(q), text(a)]);
  const structured = faq.mainEntity.map((question) => [question.name, question.acceptedAnswer.text]);
  assert.equal(visible.length, expectedCount);
  assert.deepEqual(visible, structured);
}

test('the homepage preserves conversion sections and removes the stacked service catalogue', async () => {
  assert.equal((await fetch(origin)).status, 200);
  assert.match(home, /ak-zappi-hero\.jpg/);
  for (const anchor of ['domestic', 'commercial', 'pricing', 'process', 'faq', 'areas', 'contact']) {
    assert.ok(home.includes('id="' + anchor + '"'));
  }
  assert.equal([...home.matchAll(/class="sector-card"/g)].length, 2);
  assert.equal([...home.matchAll(/class="project-card"/g)].length, 3);
  assert.doesNotMatch(home, /class="service-list"|class="card-preview"/);
  assert.match(home, /id="quote-form"/);
  assert.match(home, /id="copy"/);
  assert.match(home, /id="mobile-menu"/);
  checkFaq(home, 6);
  assert.equal(homeFaqs.length, 6);
});

test('all 28 canonical routes return unique SEO metadata and the shared shell', async () => {
  assert.deepEqual([site.domestic.length, site.commercial.length, site.areas.length, site.trust.length, site.legal.length], [9, 8, 4, 2, 5]);
  assert.equal(new Set(allRoutes.map(({ path }) => path)).size, 28);
  const results = await Promise.all(allRoutes.map(async ({ path }) => {
    const response = await fetch(origin + path, { redirect: 'manual' });
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.equal([...html.matchAll(/<h1>/g)].length, 1, path);
    assert.ok(html.includes('rel="canonical" href="' + company.origin + path + '"'), path);
    assert.match(html, /meta name="description" content="[^"]+"/);
    assert.match(html, /class="header site-header"/);
    assert.match(html, /class="footer footer-columns"|class="footer-columns"/);
    assert.match(html, /tel:\+447901868383/);
    assert.doesNotMatch(html, /\bVAT\b|388015677/i, path);
    return html.match(/<title>(.*?)<\/title>/)[1];
  }));
  assert.equal(new Set(results).size, 28);
});

test('all 17 service pages provide three matching FAQs and an available enquiry option', async () => {
  await Promise.all([...site.domestic, ...site.commercial].map(async ({ path, label }) => {
    const html = await (await fetch(origin + path)).text();
    assert.ok(schema(html).some((node) => node['@type'] === 'Service'));
    checkFaq(html, 3);
    for (const section of pages[path].sections) assert.ok(html.includes(section.heading.replaceAll('&', '&amp;')));
    assert.ok(html.includes('href="#contact"'));
    assert.ok(html.includes('<option selected>' + label.replaceAll('&', '&amp;') + '</option>'));
    assert.ok(home.includes('<option>' + label.replaceAll('&', '&amp;') + '</option>'));
  }));
});

test('shared menus have chevrons and enquiry pages have one native service select', async () => {
  for (const path of ['/', ...allRoutes.map((route) => route.path)]) {
    const html = await (await fetch(origin + path)).text();
    const [navigation, footer] = html.split('<footer class="footer site-footer">');
    assert.equal([...navigation.matchAll(/class="menu-chevron" width="14" height="14"/g)].length, 4);
    assert.equal([...footer.matchAll(/class="menu-chevron" width="14" height="14"/g)].length, 2);
    assert.equal([...footer.matchAll(/<details><summary>/g)].length, 2);
    assert.match(html, /class="drawer-actions">\s*<a class="button mint" href="tel:\+447901868383">Call 07901 868383/);
    assert.doesNotMatch(html, /role="listbox"|<summary>(?:Domestic|Commercial)\s*[+12]/);
    if (site.legal.every((route) => route.path !== path)) {
      assert.equal([...html.matchAll(/<form id="quote-form"/g)].length, 1, path);
      assert.equal([...html.matchAll(/<select id="service"/g)].length, 1, path);
    }
  }
});

test('area and trust pages describe real coverage, projects and the buyer guide', async () => {
  for (const { path } of site.areas) {
    const html = await (await fetch(origin + path)).text();
    assert.ok(schema(html).some((node) => node['@type'] === 'Electrician'));
    assert.ok(html.includes(pages[path].postcodes));
    checkFaq(html, 2);
  }
  const about = await (await fetch(origin + '/about-projects')).text();
  assert.ok(schema(about).some((node) => node['@type'] === 'AboutPage'));
  assert.equal([...about.matchAll(/class="project-frame"/g)].length, 4);
  checkFaq(about, 3);
  const why = await (await fetch(origin + '/why-us-vs-cowboy-electricians')).text();
  assert.match(why, /Seven warning signs/);
  assert.match(why, /Five quality checks/);
  assert.match(why, /<table>/);
  assert.ok(schema(why).some((node) => node['@type'] === 'WebPage'));
  checkFaq(why, 3);
});

test('legal pages have consistent publication details and no unresolved placeholders', async () => {
  for (const { path } of site.legal) {
    const html = await (await fetch(origin + path)).text();
    assert.match(html, /Company Registration No.<\/dt><dd>13523520/);
    assert.match(html, /Version 1\.0/);
    assert.match(html, /datetime="2026-12-22">22 December 2026/);
    assert.match(html, /aria-current="page"/);
    assert.doesNotMatch(html, /\[.*?pending.*?\]|\[Insert|388015677|\bVAT\b/i);
  }
});

test('sitemap, robots and llms discovery cover every active route', async () => {
  const [map, robots, llms] = await Promise.all(['/sitemap.xml', '/robots.txt', '/llms.txt'].map((path) => fetch(origin + path)));
  assert.match(map.headers.get('content-type'), /application\/xml/);
  assert.match(robots.headers.get('content-type'), /text\/plain/);
  assert.match(llms.headers.get('content-type'), /text\/plain/);
  const xml = await map.text();
  const markdown = await llms.text();
  assert.equal([...xml.matchAll(/<url>/g)].length, 29);
  assert.equal([...xml.matchAll(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)].length, 29);
  assert.equal([...xml.matchAll(/<priority>[01]\.[0-9]<\/priority>/g)].length, 29);
  assert.equal(await robots.text(), 'User-agent: *\nAllow: /\nSitemap: ' + company.origin + '/sitemap.xml\n');
  for (const { path } of allRoutes) {
    assert.ok(xml.includes('<loc>' + company.origin + path + '</loc>'), path);
    assert.ok(markdown.includes('](' + company.origin + path + ')'), path);
  }
  for (const value of ['07901 868383', '£75', '£55', '£150', '£180', '£480', '£850', '£4,200', '14 days', '£250']) assert.ok(markdown.includes(value));
  assert.doesNotMatch(markdown, /\bVAT\b|388015677/i);
});

test('legacy URLs redirect and unknown routes return 404', async () => {
  for (const [old, target] of aliases) {
    const response = await fetch(origin + old, { redirect: 'manual' });
    assert.equal(response.status, 308, old);
    assert.equal(response.headers.get('location'), target);
  }
  assert.equal((await fetch(origin + '/services/missing')).status, 404);
  assert.equal((await fetch(origin + '/about-projects', { method: 'POST' })).status, 405);
});

test('the booking specification and schema agree with published prices and phone', async () => {
  const data = await (await fetch(origin + '/booking-spec.json')).json();
  const business = schema(home).find((node) => node['@type'] === 'Electrician');
  assert.equal(data.entity.telephone, business.telephone);
  assert.equal(business.identifier, '13523520');
  assert.equal(data.booking_behaviour.live_calendar_booking, false);
  assert.equal(data.booking_behaviour.enquiry_form_submits, false);
  assert.equal(data.service_pages.length, 17);
  assert.equal(data.location_pages.length, 4);
  assert.doesNotMatch(JSON.stringify(business), /vatID|388015677/i);
  for (const offer of business.hasOfferCatalog.itemListElement) {
    const amount = offer.price ?? offer.priceSpecification?.minPrice;
    if (amount) assert.ok(home.includes('£' + Number(amount).toLocaleString('en-GB')));
  }
});

test('site styles keep the approved fonts and colours and local public assets exist', async () => {
  assert.match(home, /general-sans%40600%2C700/);
  assert.match(home, /satoshi%40400%2C500%2C700/);
  assert.doesNotMatch(home, /fonts\.googleapis\.com/);
  assert.match(css, /--display: "General Sans"/);
  assert.match(css, /--body: Satoshi/);
  const approved = new Set(['#36f361', '#3689f3', '#f33689', '#000', '#000000', '#fff', '#ffffff']);
  const pricingNeutrals = new Set(['#111827', '#4b5563', '#6b7280', '#e5e7eb', '#f9fafb']);
  const otherStyles = css.replace(/(?:\.price-[^{}]+|\.detail-page \.price-note[^{}]*)\{([^}]+)\}/g, (rule) =>
    rule.replace(/#[\da-f]{3,8}\b/gi, (hex) => pricingNeutrals.has(hex.toLowerCase()) ? '' : hex));
  for (const [hex] of otherStyles.matchAll(/#[\da-f]{3,8}\b/gi)) {
    assert.ok(approved.has((hex.length === 9 ? hex.slice(0, 7) : hex).toLowerCase()), hex);
  }
  await Promise.all(['styles.css', 'site.js', 'site-nav.js', 'assets/ak-zappi-hero.jpg'].map((path) => access(new URL(path, import.meta.url))));
  assert.equal((await fetch(origin + '/site-nav.js')).status, 200);
});

test('the Turnstile verifier rejects missing configuration and unapproved origins', async () => {
  const allowedOrigin = 'https://example.com';
  const request = new Request('https://verify.example.com', {
    method: 'POST', headers: { Origin: allowedOrigin }, body: 'test-token',
  });
  assert.equal((await worker.fetch(request, { SITE_ORIGIN: 'https://other.example' })).status, 403);
  assert.equal((await worker.fetch(request, { SITE_ORIGIN: allowedOrigin })).status, 503);
});
