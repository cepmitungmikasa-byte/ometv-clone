const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  }
});

let waitingUser = null;

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Ketika user minta partner
  socket.on("find", () => {
    if (waitingUser && waitingUser !== socket.id) {
      io.to(socket.id).emit("match", waitingUser);
      io.to(waitingUser).emit("match", socket.id);
      waitingUser = null;
    } else {
      waitingUser = socket.id;
    }
  });

  // Kirim pesan signaling WebRTC
  socket.on("signal", (data) => {
    io.to(data.to).emit("signal", {
      from: socket.id,
      signal: data.signal
    });
  });

  socket.on("disconnect", () => {
    if (waitingUser === socket.id) waitingUser = null;
    console.log("User disconnected:", socket.id);
  });
});

app.get("/", (req, res) => {
  res.send("Signaling Server Running");
});

server.listen(process.env.PORT || 3000, () => {
  console.log("Server running...");
});
