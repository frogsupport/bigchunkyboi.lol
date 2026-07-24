const express = require("express");
const server = require("http").createServer();
const app = express();

app.get("/", function (req, res) {
  res.sendFile("index.html", { root: __dirname });
});

server.on("request", app);

process.on("SIGINT", () => {
  wss.clients.forEach((client) => {
    client.close();
  });
  server.close(() => {
    shutdownDb();
  });
});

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

  db.run(`
    INSERT INTO visitors (count, time)
    VALUES (${numClients}, datetime('now'))
    `);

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

/** End Websockets */

/** Begin Database */

const sqlite3 = require("sqlite3");
const db = new sqlite3.Database(":memory:");

db.serialize(() => {
  db.run(`
    CREATE TABLE visitors (
      count INTEGER,
      time TEXT  
    )
    `);
});

function getCounts() {
  db.each("SELECT * FROM visitors", (err, row) => {
    console.log(row);
  });
}

function shutdownDb() {
  getCounts();
  console.log("Shutting down database.");
  db.close();
}

/** End database */
