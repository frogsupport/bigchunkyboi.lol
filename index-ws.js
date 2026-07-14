const express = require("express");
const server = require("http").createServer();
const app = express();

app.get("/", function (req, res) {
  res.sendFile("index.html", { root: __dirname });
});

server.on("request", app);
server.listen(3000, function () {
  console.log("Listening on port 3000");
});

/** Websockets */

const WebSocketServer = require("ws").Server;

const wss = new WebSocketServer({ server: server });

wss.on("connection", function connection(ws) {
  const numClients = wss.clients.size;

  console.log(`Number of clients connected: ${numClients}`);

  wss.broadcast(`Current visitors on the site: ${numClients}`);

  if (ws.readyState === ws.OPEN) {
    ws.send("Welcome to the show!");
  }

  ws.on("close", function close() {
    wss.broadcast(
      `Another one bites the dust. Current visitors: ${wss.clients.size}`,
    );
    console.log(
      `Client disconnected. New connection count: ${wss.clients.size}`,
    );
  });

  ws.on("error", function error() {
    console.log("Error");
  });
});

wss.broadcast = function broadcast(data) {
  console.log(`Broadcasting data: ${data}`);

  wss.clients.forEach(function each(client) {
    client.send(data);
  });
};
