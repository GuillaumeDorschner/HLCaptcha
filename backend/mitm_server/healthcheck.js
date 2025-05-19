const http = require('node:http');
const WebSocket = require('ws');

const HTTP_OPTIONS = {
  hostname: 'localhost',
  port: process.env.MITM_PORT,
  path: '/api/health',
  method: 'GET',
};

function checkHTTP() {
  return new Promise((resolve, reject) => {
    const req = http.request(HTTP_OPTIONS, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (response.status === 'ok') return resolve(true);
          return reject(new Error('HTTP status not ok'));
        } catch (e) {
          return reject(e);
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

function checkWebSocket() {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://localhost:${process.env.MITM_WS_PORT}`);
    const timeout = setTimeout(() => {
      ws.terminate();
      reject(new Error('WebSocket healthcheck timeout'));
    }, 2000);

    ws.on('open', () => {
      ws.ping();
    });

    ws.on('pong', () => {
      clearTimeout(timeout);
      ws.terminate();
      resolve(true);
    });

    ws.on('error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    ws.on('close', () => {
      clearTimeout(timeout);
      reject(new Error('WebSocket closed before pong'));
    });
  });
}

Promise.all([checkHTTP(), checkWebSocket()])
  .then(() => {
    console.log('Healthcheck OK');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Healthcheck failed:', err);
    process.exit(1);
  });
