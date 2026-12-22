import { readFile } from 'node:fs/promises';

export const root = new URL('../', import.meta.url);
export const readText = (file) => readFile(new URL(file, root), 'utf8');
const readJson = async (file) => JSON.parse(await readText(file));
export const [site, pages, homeFaqs, projects, offers, booking] = await Promise.all([
  readJson('data/siteData.json'),
  readJson('data/pages.json'),
  readJson('data/home-faqs.json'),
  readJson('data/projects.json'),
  readJson('data/guide-offers.json'),
  readJson('booking-spec.json'),
]);

export const { company } = site;
export const allRoutes = [...site.domestic, ...site.commercial, ...site.areas, ...site.trust, ...site.legal];
export const routes = new Map(allRoutes.map((route) => [route.path, route]));
export const aliases = new Map(allRoutes.filter(({ legacy }) => legacy).map(({ legacy, path }) => [legacy, path]));
export const url = (path) => company.origin + path;
export const address = `${company.address.streetAddress}, ${company.address.addressLocality}, ${company.address.addressRegion}, ${company.address.postalCode}`;
export const releaseDate = '2026-12-22';
export const escape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
