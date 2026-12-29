const app = require('express')();
const fs = require('node:fs');
const path = require('node:path');
const pages = {
  '/': 'index.html',
  '/about': 'about.html',
  '/contact': 'contact.html'
};
for (const [route, file] of Object.entries(pages)) {
  app.get(route, (req, res) => {
    fs.readFile(path.join(__dirname, file), (err, html) => {
      if (err) return res.sendStatus(500);
      res.type('html').send(html);
    });
  });
}
app.listen(3006, '127.0.0.1');
