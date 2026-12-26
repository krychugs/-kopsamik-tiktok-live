
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 10000;
const USERNAME = (process.env.TIKTOK_USERNAME || 'kopsamik').replace(/^@/, '');

const clients = new Set();

let liveStatus = {
  connected: false,
  username: USERNAME,
  message: 'Uruchamianie połączenia...'
};

function broadcast(type, data) {
  const message =
    `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;

  for (const client of clients) {
    client.write(message);
  }
}

function updateStatus(connected, message) {
  liveStatus = {
    connected,
    username: USERNAME,
    message,
    updatedAt: new Date().toISOString()
  };

  broadcast('status', liveStatus);
}

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

async function connectTikTok() {
  try {
    const {
      TikTokLiveConnection,
      WebcastEvent,
      ControlEvent
    } = await import('tiktok-live-connector');

    while (true) {
      const connection = new TikTokLiveConnection(USERNAME, {
        processInitialData: false,
        enableExtendedGiftInfo: true
      });

      connection.on(ControlEvent.ERROR, error => {
        console.error('TikTok error:', error);
        updateStatus(false, 'Błąd połączenia TikTok.');
      });

      connection.on(WebcastEvent.GIFT, event => {
        try {
          if (!event || !event.gift) return;

          // Nie naliczaj wielokrotnie prezentów z serii.
          if (
            event.gift.type === 1 &&
            event.repeatEnd !== 1
          ) return;

          const sender =
            event.user?.uniqueId ||
            event.user?.nickname ||
            'Widz';

          const giftName =
            event.gift.name || 'Prezent';

          const count = Math.max(
            1,
            Number(event.repeatCount || 1)
          );

          const diamonds = Math.max(
            0,
            Number(event.gift.diamondCount || 0)
          );

          const points = Math.max(1, diamonds * count);

          broadcast('gift', {
            sender,
            giftName,
            count,
            points,
            receivedAt: new Date().toISOString()
          });

          console.log(
            `PREZENT: ${sender} - ${giftName} +${points}`
          );

        } catch (error) {
          console.error('Gift error:', error);
        }
      });

      try {
        updateStatus(
          false,
          `Oczekiwanie na LIVE @${USERNAME}...`
        );

        await connection.connect();

        updateStatus(
          true,
          `Połączono z LIVE @${USERNAME}`
        );

        await new Promise(resolve => {
          connection.once(
            ControlEvent.DISCONNECTED,
            resolve
          );
        });

      } catch (error) {
        console.error('Connection error:', error.message);

        updateStatus(
          false,
          'Brak połączenia. Ponawiam próbę za 30 sekund.'
        );

        try {
          await connection.disconnect();
        } catch (_) {}

        await sleep(30000);
      }
    }

  } catch (error) {
    console.error('Connector startup error:', error);

    updateStatus(
      false,
      'Nie udało się uruchomić konektora TikTok.'
    );
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;

  if (pathname === '/health') {
    res.writeHead(200, {
      'Content-Type': 'application/json'
    });

    return res.end(JSON.stringify({
      ok: true,
      app: 'KrychuGS LIVE Games'
    }));
  }

  if (pathname === '/api/live/status') {
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    });

    return res.end(JSON.stringify(liveStatus));
  }

  if (pathname === '/api/live/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });

    res.write('retry: 5000\n\n');

    clients.add(res);

    res.write(
      `event: status\ndata: ${JSON.stringify(liveStatus)}\n\n`
    );

    req.on('close', () => clients.delete(res));

    return;
  }

  const file = pathname === '/'
    ? 'index.html'
    : pathname.slice(1);

  const full = path.resolve(__dirname, file);

  if (
    !full.startsWith(__dirname + path.sep) &&
    full !== path.join(__dirname, 'index.html')
  ) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (
    !fs.existsSync(full) ||
    fs.statSync(full).isDirectory()
  ) {
    res.writeHead(404);
    return res.end('File not found');
  }

  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8'
  });

  fs.createReadStream(full).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`KrychuGS LIVE started on port ${PORT}`);
  connectTikTok();
});
