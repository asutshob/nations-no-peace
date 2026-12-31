import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 8080;

const STATIC_FILES = new Map([
  ['/', { file: 'index.html', type: 'text/html; charset=utf-8', cache: 'no-cache' }],
  ['/index.html', { file: 'index.html', type: 'text/html; charset=utf-8', cache: 'no-cache' }],
  ['/manifest.json', { file: 'manifest.json', type: 'application/manifest+json; charset=utf-8', cache: 'public, max-age=3600' }],
  ['/sw.js', { file: 'sw.js', type: 'application/javascript; charset=utf-8', cache: 'no-cache', extra: { 'Service-Worker-Allowed': '/' } }],
  ['/icon.svg', { file: 'icon.svg', type: 'image/svg+xml; charset=utf-8', cache: 'public, max-age=86400' }],
  ['/icon.png', { file: 'icon.png', type: 'image/png', cache: 'public, max-age=86400' }],
  ['/icon-192.png', { file: 'icon-192.png', type: 'image/png', cache: 'public, max-age=86400' }],
  ['/icon-512.png', { file: 'icon-512.png', type: 'image/png', cache: 'public, max-age=86400' }],
  ['/favicon.ico', { file: 'icon-96.png', type: 'image/png', cache: 'public, max-age=86400' }],
  ['/firebase-applet-config.json', { file: 'firebase-applet-config.json', type: 'application/json; charset=utf-8', cache: 'no-cache' }]
]);

const cacheBuffers = new Map();
for (const [route, meta] of STATIC_FILES.entries()) {
  const full = path.join(__dirname, meta.file);
  if (fs.existsSync(full)) {
    cacheBuffers.set(route, { buf: fs.readFileSync(full), meta });
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('ok');
    return;
  }
  const hit = cacheBuffers.get(urlPath);
  if (hit) {
    res.writeHead(200, {
      'Content-Type': hit.meta.type,
      'Cache-Control': hit.meta.cache,
      'X-Content-Type-Options': 'nosniff',
      ...(hit.meta.extra || {})
    });
    res.end(hit.buf);
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(port, '0.0.0.0', () => {
  console.log(`PAPER NATION listening on http://0.0.0.0:${port}`);
});
