const WebSocket = require('ws');

let wss;
const clients = new Map(); // orderId -> Set of ws connections

function setupWebSocket(server) {
  wss = new WebSocket.Server({ server });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url, 'http://localhost');
    const orderId = url.searchParams.get('orderId');

    if (!orderId) { ws.close(1008, 'orderId required'); return; }

    if (!clients.has(orderId)) clients.set(orderId, new Set());
    clients.get(orderId).add(ws);

    ws.on('close', () => {
      clients.get(orderId)?.delete(ws);
      if (clients.get(orderId)?.size === 0) clients.delete(orderId);
    });

    ws.send(JSON.stringify({ type: 'connected', orderId }));
  });
}

function broadcastTracking(orderId, data) {
  const orderClients = clients.get(orderId);
  if (!orderClients) return;
  const message = JSON.stringify(data);
  for (const ws of orderClients) {
    if (ws.readyState === WebSocket.OPEN) ws.send(message);
  }
}

module.exports = { setupWebSocket, broadcastTracking };
