import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';

const pages = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/site.js': ['site.js', 'text/javascript; charset=utf-8'],
  '/booking-spec.json': ['booking-spec.json', 'application/json; charset=utf-8'],
  '/sitemap.xml': ['sitemap.xml', 'application/xml; charset=utf-8'],
  '/robots.txt': ['robots.txt', 'text/plain; charset=utf-8'],
  '/turnstile.js': ['turnstile.js', 'text/javascript; charset=utf-8'],
  '/turnstile-config.js': ['turnstile-config.js', 'text/javascript; charset=utf-8'],
  '/assets/ak-zappi-hero.jpg': ['assets/ak-zappi-hero.jpg', 'image/jpeg'],
  '/assets/service-previews.jpg': ['assets/service-previews.jpg', 'image/jpeg'],
  '/Policies/privacy-policy.html': ['Policies/privacy-policy.html', 'text/html; charset=utf-8'],
  '/Policies/terms-and-conditions.html': ['Policies/terms-and-conditions.html', 'text/html; charset=utf-8'],
  '/Policies/cookie-policy.html': ['Policies/cookie-policy.html', 'text/html; charset=utf-8'],
  '/Policies/modern-slavery-policy.html': ['Policies/modern-slavery-policy.html', 'text/html; charset=utf-8'],
  '/Policies/website-terms-of-use.html': ['Policies/website-terms-of-use.html', 'text/html; charset=utf-8'],
};

createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const entry = Object.hasOwn(pages, path) ? pages[path]
    : /^\/(?:services|areas)\/[a-z0-9-]+\.html$/.test(path)
      ? [path.slice(1), 'text/html; charset=utf-8']
      : null;
  if (!entry) {
    response.writeHead(404).end('Page not found');
    return;
  }
  const [file, type] = entry;
  const stream = createReadStream(new URL(file, import.meta.url));
  stream.once('error', (error) => {
    if (response.headersSent) response.destroy(error);
    else if (error.code === 'ENOENT') response.writeHead(404).end('Page not found');
    else response.writeHead(500).end('Resource unavailable');
  });
  stream.once('open', () => {
    response.setHeader('Content-Type', type);
    stream.pipe(response);
  });
}).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'));
