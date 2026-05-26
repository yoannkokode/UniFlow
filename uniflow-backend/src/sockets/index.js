const { Server } = require("socket.io");
let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });
  io.on("connection", (socket) => {
    console.log("Utilisateur connecte : " + socket.id);
    socket.on("disconnect", () => {
      console.log("Utilisateur deconnecte : " + socket.id);
    });
  });
  console.log("Socket.io initialise");
};

const getIO = () => {
  if (!io) throw new Error("Socket.io non initialise");
  return io;
};

module.exports = { initSocket, getIO };