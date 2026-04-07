const WebSocket = require("ws");
const PORT = process.env.PORT || 10000;

const server = require("http").createServer();
const wss = new WebSocket.Server({ server });

let players = new Map();

wss.on("connection", ws => {
  const id = Math.random().toString(36).slice(2);
  players.set(ws, { id, x: 400, y: 300 });

  ws.on("message", msg => {
    try {
      const data = JSON.parse(msg);
      const p = players.get(ws);
      if (!p) return;
      p.x = data.x;
      p.y = data.y;
    } catch {}
  });

  ws.on("close", () => {
    players.delete(ws);
  });
});

// broadcast 20 times/sec
setInterval(() => {
  const snapshot = { players: {} };
  for (const [ws, p] of players.entries()) {
    snapshot.players[p.id] = { x: p.x, y: p.y };
  }
  const json = JSON.stringify(snapshot);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) client.send(json);
  }
}, 50);

server.listen(PORT, () => {
  console.log("WS server running on", PORT);
});
