import { access, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from './turnstile-worker.mjs';

const html = await readFile(new URL('index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('styles.css', import.meta.url), 'utf8');

test('all linked service and area pages have canonical URLs and sitemap entries', async () => {
  const sitemap = await readFile(new URL('sitemap.xml', import.meta.url), 'utf8');
  const routes = new Set([...html.matchAll(/href="((?:services|areas)\/[\w-]+\.html)"/g)].map(([, path]) => path));
  assert.equal(routes.size, 20);
  await Promise.all([...routes].map(async (path) => {
    const page = await readFile(new URL(path, import.meta.url), 'utf8');
    const canonical = `https://main.dbve1hcxqxuj4.amplifyapp.com/${path}`;
    assert.ok(page.includes(`rel="canonical" href="${canonical}"`));
    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
    assert.equal([...page.matchAll(/<h1>/g)].length, 1);
    assert.match(page, /href="tel:\+447901868383"/);
  }));
});

test('the booking specification matches the public phone number and enquiry behaviour', async () => {
  const data = JSON.parse(await readFile(new URL('booking-spec.json', import.meta.url), 'utf8'));
  const [, schema] = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.equal(data.entity.telephone, JSON.parse(schema).telephone);
  assert.ok(html.includes(`href="tel:${data.entity.telephone}"`));
  assert.ok(html.includes('href="booking-spec.json"'));
  assert.equal(data.booking_behaviour.live_calendar_booking, false);
  assert.equal(data.booking_behaviour.enquiry_form_submits, false);
});

test('the homepage and policy pages load the approved web fonts', async () => {
  const links = [...html.matchAll(/href="(Policies\/[\w-]+\.html)"/g)];
  const pages = await Promise.all(links.map(([, path]) => readFile(new URL(path, import.meta.url), 'utf8')));
  for (const page of [html, ...pages]) {
    assert.match(page, /api\.fontshare\.com\/v2\/css\?f%5B%5D=general-sans%40600%2C700&amp;display=swap/);
    assert.match(page, /api\.fontshare\.com\/v2\/css\?f%5B%5D=satoshi%40400%2C500%2C700&amp;display=swap/);
    assert.doesNotMatch(page, /fonts\.googleapis\.com/);
  }
  assert.match(css, /--display: "General Sans"/);
  assert.match(css, /--body: Satoshi/);
});

test('the shared stylesheet uses only the approved accents and black and white', () => {
  const approved = new Set(['#36f361', '#3689f3', '#f33689', '#000', '#000000', '#fff', '#ffffff']);
  for (const [hex] of css.matchAll(/#[\da-f]{3,8}\b/gi)) {
    const base = hex.length === 9 ? hex.slice(0, 7) : hex;
    assert.ok(approved.has(base.toLowerCase()), `Unexpected colour: ${hex}`);
  }
});

test('structured electrical service prices are also visible on the homepage', () => {
  const [, data] = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  const business = JSON.parse(data);
  assert.equal(business.identifier, '13523520');
  for (const entry of business.hasOfferCatalog.itemListElement) {
    const amount = entry.price ?? entry.priceSpecification?.minPrice;
    if (amount) assert.ok(html.includes('£' + Number(amount).toLocaleString('en-GB')));
  }
});

test('the Turnstile verifier rejects missing configuration and unapproved origins', async () => {
  const allowedOrigin = 'https://example.com';
  const request = new Request('https://verify.example.com', {
    method: 'POST',
    headers: { Origin: allowedOrigin },
    body: 'test-token',
  });
  assert.equal((await worker.fetch(request, { SITE_ORIGIN: 'https://other.example' })).status, 403);
  assert.equal((await worker.fetch(request, { SITE_ORIGIN: allowedOrigin })).status, 503);
});

test('every navigation link has a page target', () => {
  const targets = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(targets.has(target), target);
  }
});

test('the page and stylesheet reference available local files', async () => {
  const references = [
    ...html.matchAll(/(?:href|src)="([\w/-]+\.(?:css|js|jpg|png))"/g),
    ...css.matchAll(/url\("([^"]+)"\)/g),
  ];
  assert.ok(references.length >= 3);
  await Promise.all(references.map(([, path]) => access(new URL(path, import.meta.url))));
});

test('each service card can preselect the same service in the enquiry form', () => {
  const options = new Set([...html.matchAll(/<option>([^<]+)<\/option>/g)].map((match) => match[1]));
  for (const [, service] of html.matchAll(/data-service="([^"]+)"/g)) {
    assert.ok(options.has(service), service);
  }
});

test('the footer links to five complete policy pages', async () => {
  const links = [...html.matchAll(/href="(Policies\/[\w-]+\.html)"/g)];
  assert.equal(new Set(links.map(([, path]) => path)).size, 5);
  assert.match(html, /All rights reserved\./);

  await Promise.all(links.map(async ([, path]) => {
    const page = await readFile(new URL(path, import.meta.url), 'utf8');
    assert.match(page, /<h1>[^<]+<\/h1>/);
    assert.match(page, /A-Kay Electrics Ltd/);
    assert.match(page, /Version 1\.0/);
    assert.match(page, /<time datetime="2026-12-22">/);
    assert.match(page, /aria-current="page"/);
  }));
});
