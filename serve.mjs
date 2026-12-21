import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';

const pages = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/site.js': ['site.js', 'text/javascript; charset=utf-8'],
  '/assets/house.jpg': ['assets/house.jpg', 'image/jpeg'],
};

createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (!Object.hasOwn(pages, path)) {
    response.writeHead(404).end('Page not found');
    return;
  }
  const [file, type] = pages[path];
  const stream = createReadStream(new URL(file, import.meta.url));
  stream.once('error', () => response.writeHead(500).end('Resource unavailable'));
  stream.once('open', () => {
    response.setHeader('Content-Type', type);
    stream.pipe(response);
  });
}).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'));
