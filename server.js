const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 10000;
const publicDir = path.join(__dirname, 'public');

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, {'Content-Type':'application/json'});
    return res.end(JSON.stringify({ok:true, app:'KrychuGS TikTok LIVE Games'}));
  }
  let file = req.url === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0].slice(1));
  const full = path.join(publicDir, file);
  if (!full.startsWith(publicDir) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404); return res.end('Not found');
  }
  const type = full.endsWith('.css') ? 'text/css' : full.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8';
  res.writeHead(200, {'Content-Type':type});
  fs.createReadStream(full).pipe(res);
});

server.listen(port, '0.0.0.0', () => console.log(`Listening on ${port}`));
