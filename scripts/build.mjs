import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { aliases, allRoutes, escape, root, url } from './site-data.mjs';
import { llms, robots, sitemap } from './discovery.mjs';
import { renderRoute } from './render-site.mjs';

const output = new URL('../dist/', import.meta.url);
const assets = ['styles.css', 'site.js', 'site-nav.js', 'booking-spec.json',
  'turnstile.js', 'turnstile-config.js', 'assets/ak-zappi-hero.jpg'];

async function fileAt(path) {
  const file = new URL(path, output);
  await mkdir(new URL('./', file), { recursive: true });
  return file;
}

function redirect(path) {
  const target = escape(url(path));
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<title>Page moved | A-Kay Electrics</title><link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0;url=${target}"></head>
<body><p><a href="${target}">Continue to the page</a></p></body></html>\n`;
}

await Promise.all([
  ...assets.map(async (path) => copyFile(new URL(path, root), await fileAt(path))),
  ...allRoutes.map(async ({ path }) => writeFile(await fileAt(path.slice(1) + '.html'), renderRoute(path))),
  ...[...aliases].filter(([legacy, path]) => legacy !== path + '.html')
    .map(async ([legacy, path]) => writeFile(await fileAt(legacy.slice(1)), redirect(path))),
  ...[['index.html', renderRoute('/')], ['sitemap.xml', sitemap()], ['robots.txt', robots()], ['llms.txt', llms()]]
    .map(async ([path, text]) => writeFile(await fileAt(path), text)),
]);
console.log(`Rendered ${allRoutes.length + 1} canonical pages to dist.`);
