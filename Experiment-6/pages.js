const express = require('express');
const fs = require('node:fs/promises');
const path = require('node:path');

const app = express();
const pages = {
  '/': 'index.html',
  '/about': 'about.html',
  '/contact': 'contact.html'
};

// Only serve the files listed here, never a filename supplied by the browser.
for (const [route, file] of Object.entries(pages)) {
  app.get(route, async (req, res) => {
    const html = await fs.readFile(path.join(__dirname, file), 'utf8');
    res.type('html').send(html);
  });
}

app.get('/style.css', (req, res) => res.sendFile('style.css', { root: __dirname }));
app.use((req, res) => res.status(404).send('Page not found. <a href="/">Back to Home</a>'));
app.use((err, req, res, next) => {
  console.error('File read failed:', err.message);
  res.status(500).send('Unable to load this page.');
});

if (require.main === module) {
  app.listen(3006, '127.0.0.1', () => console.log('Open http://127.0.0.1:3006/'));
}

module.exports = app;
