const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static(path.join(__dirname, 'public')));

const clients = new Map();

wss.on('connection', (ws) => {
  clients.set(ws, null);

  ws.on('message', (data) => {
    let msg;
    try {
      msg = JSON.parse(data.toString());
    } catch {
      return;
    }

    switch (msg.type) {
      case 'join': {
        clients.set(ws, msg.user);
        broadcast({ type: 'join', text: `${msg.user} joined` });
        break;
      }
      case 'msg': {
        broadcast({
          type: 'msg',
          user: msg.user,
          text: msg.text,
          time: msg.time || Date.now()
        });
        break;
      }
    }
  });

  ws.on('close', () => {
    const user = clients.get(ws);
    clients.delete(ws);
    if (user) {
      broadcast({ type: 'leave', text: `${user} left` });
    }
  });
});

function broadcast(msg) {
  const data = JSON.stringify(msg);
  for (const [client] of clients) {
    if (client.readyState === 1) {
      client.send(data);
    }
  }
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🎷 Jazz🔥 Chat running on http://localhost:${PORT}`);
});
