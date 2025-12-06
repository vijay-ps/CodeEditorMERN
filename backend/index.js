const express = require("express");
const cors = require("cors");
require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const app = express();

const roomRoute = require("../backend/routes/room");

const server = http.createServer(app);

const { connectDB } = require("./config/db");
connectDB();

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
  },
});

app.use(cors());
app.use(express.json());
app.use("/rooms", roomRoute);
const executeRoute = require("./routes/execute");
app.use("/execute", executeRoute);

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on("join_room", ({ roomId }) => {
    socket.join(roomId);
  });

  socket.on("code_update", ({ roomId, code }) => {
    socket.to(roomId).emit("receive_code", code);
  });

  socket.on("language_change", ({ roomId, language }) => {
    socket.to(roomId).emit("receive_language", language);
  });

  socket.on("output_update", ({ roomId, output }) => {
    socket.to(roomId).emit("receive_output", output);
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

server.listen(process.env.PORT, () => {
  console.log(`Running at ${process.env.PORT}`);
});
