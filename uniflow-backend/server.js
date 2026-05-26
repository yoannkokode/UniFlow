const app = require("./src/app");
const { createServer } = require("http");
const { initSocket } = require("./src/sockets");
require("dotenv").config();

const PORT = process.env.PORT || 5000;

const server = createServer(app);

initSocket(server);

server.listen(PORT, () => {
  console.log(`Serveur UniFlow demarre sur http://localhost:${PORT}`);
  console.log(`Environnement : ${process.env.NODE_ENV || "development"}`);
});