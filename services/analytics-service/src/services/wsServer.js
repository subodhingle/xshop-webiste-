const WebSocket = require('ws');

let wss;
const adminClients = new Set();

function setupWebSocket(server) {
  wss = new WebSocket.Server({ server, path: '/ws' });
  wss.on('connection', (ws, req) => {
    adminClients.add(ws);
    ws.on('close', () => adminClients.delete(ws));
    ws.send(JSON.stringify({ type: 'connected' }));
  });
}

function broadcastMetrics(data) {
  const msg = JSON.stringify({ type: 'metrics_update', data });
  for (const ws of adminClients) {
    if (ws.readyState === WebSocket.OPEN) ws.send(msg);
  }
}

module.exports = { setupWebSocket, broadcastMetrics };
