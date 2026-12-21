import { access, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const html = await readFile(new URL('index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('styles.css', import.meta.url), 'utf8');

test('every navigation link has a page target', () => {
  const targets = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(targets.has(target), target);
  }
});

test('the page and stylesheet reference available local files', async () => {
  const references = [
    ...html.matchAll(/(?:href|src)="([\w-]+\.(?:css|js))"/g),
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
