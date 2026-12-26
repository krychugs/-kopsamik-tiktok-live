const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 10000;
const root = __dirname;

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost')
    .pathname.replace(/\/+$/, '') || '/';

  console.log('Request:', pathname);

  if (pathname === '/health') {
    res.writeHead(200, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify({
      ok: true,
      app: 'KrychuGS TikTok LIVE Games'
    }));
  }

  const file = pathname === '/'
    ? 'index.html'
    : pathname.slice(1);

  const full = path.resolve(root, file);

  if (!full.startsWith(root + path.sep) &&
      full !== path.join(root, 'index.html')) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404);
    return res.end('File not found: ' + pathname);
  }

  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8'
  });

  fs.createReadStream(full).pipe(res);
});

server.listen(port, '0.0.0.0', () => {
  console.log('KrychuGS LIVE Games started on ' + port);
});
