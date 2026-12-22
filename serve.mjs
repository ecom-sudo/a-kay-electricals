import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { aliases, root, routes } from './scripts/site-data.mjs';
import { llms, robots, sitemap } from './scripts/discovery.mjs';
import { renderRoute } from './scripts/render-site.mjs';

const assets = new Map([
  ['/styles.css', 'text/css'], ['/site.js', 'text/javascript'], ['/site-nav.js', 'text/javascript'],
  ['/turnstile.js', 'text/javascript'], ['/turnstile-config.js', 'text/javascript'],
  ['/booking-spec.json', 'application/json'], ['/assets/ak-zappi-hero.jpg', 'image/jpeg'],
]);
const discovery = new Map([
  ['/sitemap.xml', ['application/xml', sitemap]], ['/robots.txt', ['text/plain', robots]],
  ['/llms.txt', ['text/plain', llms]],
]);

function send(response, status, type, content) {
  response.writeHead(status, { 'Content-Type': type + '; charset=utf-8' }).end(content);
}

function serveAsset(response, path) {
  const stream = createReadStream(new URL(path.slice(1), root));
  stream.once('error', (error) => {
    if (response.headersSent) response.destroy(error);
    else send(response, error.code === 'ENOENT' ? 404 : 500, 'text/plain', 'Resource unavailable');
  });
  stream.once('open', () => {
    response.setHeader('Content-Type', assets.get(path));
    stream.pipe(response);
  });
}

export function createSiteServer() {
  return createServer((request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const { pathname, search } = new URL(request.url, 'http://localhost');
    const normalized = pathname.replace(/\/$/, '') || '/';
    const htmlPath = pathname.endsWith('.html') ? pathname.slice(0, -5) : '';
    const moved = aliases.get(pathname) ?? (pathname === '/index.html' ? '/' : null)
      ?? (routes.has(htmlPath) ? htmlPath : null) ?? (pathname !== normalized && routes.has(normalized) ? normalized : null);
    if (moved) { response.writeHead(308, { Location: moved + search }).end(); return; }
    if (assets.has(pathname)) { serveAsset(response, pathname); return; }
    if (discovery.has(pathname)) {
      const [type, render] = discovery.get(pathname);
      send(response, 200, type, render());
      return;
    }
    const html = renderRoute(pathname);
    if (html) send(response, 200, 'text/html', html);
    else send(response, 404, 'text/plain', 'Page not found');
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createSiteServer().listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'));
}
