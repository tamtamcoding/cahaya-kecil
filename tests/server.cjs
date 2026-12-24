// Serves the site for the tests, and lists the screen sizes they use.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const SIZES = { phone: [375, 667], small: [320, 568], landscape: [667, 375], tablet: [768, 1024], desktop: [1280, 720] };
const root = path.join(__dirname, '..');
const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webmanifest': 'application/manifest+json',
};

const server = http.createServer((req, res) => {
  let file = path.join(root, path.normalize(new URL(req.url, 'http://x').pathname));
  if (file.endsWith(path.sep)) file += 'index.html';
  fs.readFile(file, (err, data) => {
    res.writeHead(err ? 404 : 200, { 'Content-Type': types[path.extname(file)] || 'text/plain' });
    res.end(data);
  });
});

module.exports = { SIZES, server };
