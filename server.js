// Songify OBS widget server
// Serves the widget page and proxies Songify's local JSON API on the same
// origin, so the browser never has to make a cross-origin (or file://)
// request to localhost — which is what OBS's Browser Source often blocks.
//
// Requires Node.js 18+ (uses the built-in fetch).
//
// Usage:
//   node server.js
// Then in OBS: Add Source -> Browser Source -> URL: http://localhost:5500/
// (leave "Local file" UNCHECKED)

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 5500;
// Change this if your Songify web server runs on a different port.
const SONGIFY_URL = process.env.SONGIFY_URL || 'http://localhost:22345/';
const WIDGET_FILE = path.join(__dirname, 'songify-now-playing.html');

if (typeof fetch === 'undefined') {
  console.error('This script needs Node.js 18 or newer (for the built-in fetch API).');
  console.error('Check your version with: node -v');
  process.exit(1);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/api/now-playing') {
    try {
      const upstream = await fetch(SONGIFY_URL, { cache: 'no-store' });
      const text = await upstream.text();
      res.writeHead(upstream.status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(text);
    } catch (err) {
      res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        error: 'Could not reach Songify',
        message: err.message,
        songifyUrl: SONGIFY_URL,
      }));
    }
    return;
  }

  // Everything else just serves the widget file.
  fs.readFile(WIDGET_FILE, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Could not load widget file (' + WIDGET_FILE + '): ' + err.message);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log('Songify widget server is running.');
  console.log(`  Widget page:      http://localhost:${PORT}/`);
  console.log(`  Proxying data from: ${SONGIFY_URL}`);
  console.log('');
  console.log('In OBS: Add Source -> Browser Source');
  console.log(`  URL: http://localhost:${PORT}/`);
  console.log('  Leave "Local file" UNCHECKED.');
});