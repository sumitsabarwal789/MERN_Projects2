import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import rootRouter from "./routes/index.controllers.js";
import { rateLimit } from "express-rate-limit";

const isHospitalLookup = (req) =>
  req.method === "GET" && req.path.startsWith("/api/hospitals");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  // Hospital search is read-only and fires as the user types; it has its own limit below.
  skip: isHospitalLookup,
});

const searchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (req) => !isHospitalLookup(req),
});

dotenv.config();

const PORT = process.env.PORT || 5000;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

app.use(cors());
app.use(express.json());
app.use(limiter);
app.use(searchLimiter);

/**
 * Live consultation signaling.
 *
 * rooms: joiningCode -> { members: Map<socketId, { email, role }> }
 * A room holds at most two people: the patient who opened it and one doctor.
 * Rooms are removed once the last member leaves.
 */
const rooms = new Map();
const MAX_ROOM_SIZE = 2;

const sameRoom = (socket, otherId) =>
  !!socket.data.room &&
  socket.data.room === io.sockets.sockets.get(otherId)?.data.room;

const leaveRoom = (socket) => {
  const code = socket.data.room;
  if (!code) return;
  socket.leave(code);
  socket.data.room = null;

  const room = rooms.get(code);
  if (!room) return;
  room.members.delete(socket.id);
  socket.to(code).emit("user:left", { id: socket.id });
  if (room.members.size === 0) rooms.delete(code);
};

io.on("connection", (socket) => {
  socket.data.room = null;

  // Lets the doctor validate a code before entering the room.
  socket.on("room:check", ({ joiningCode } = {}, ack) => {
    if (typeof ack !== "function") return;
    const room = rooms.get(String(joiningCode || "").trim());
    ack({
      exists: !!room,
      full: !!room && room.members.size >= MAX_ROOM_SIZE,
    });
  });

  socket.on("room:join", ({ email = "", joiningCode, role } = {}) => {
    const code = String(joiningCode || "").trim();
    if (!code) {
      return socket.emit("room:join:error", "A joining code is required.");
    }

    let room = rooms.get(code);

    if (!room) {
      if (role !== "patient") {
        return socket.emit(
          "room:join:error",
          "No active consultation for this code. Ask the patient to open their room first."
        );
      }
      room = { members: new Map() };
      rooms.set(code, room);
    } else if (
      !room.members.has(socket.id) &&
      room.members.size >= MAX_ROOM_SIZE
    ) {
      return socket.emit(
        "room:join:error",
        "This consultation already has two participants."
      );
    }

    if (socket.data.room && socket.data.room !== code) leaveRoom(socket);

    const peers = [...room.members.entries()]
      .filter(([id]) => id !== socket.id)
      .map(([id, info]) => ({ id, ...info }));

    room.members.set(socket.id, { email, role });
    socket.data.room = code;
    socket.join(code);

    socket.emit("room:joined", { joiningCode: code, peers });
    socket.to(code).emit("user:joined", { id: socket.id, email, role });
  });

  socket.on("room:leave", () => leaveRoom(socket));

  // WebRTC signaling, relayed only between members of the same room.
  const relay = (event, outEvent = event) =>
    socket.on(event, ({ to, ...payload } = {}) => {
      if (to && sameRoom(socket, to)) {
        io.to(to).emit(outEvent, { from: socket.id, ...payload });
      }
    });

  relay("user:call", "incoming:call");
  relay("call:accepted");
  relay("peer:ice");
  relay("call:end", "call:ended");

  socket.on("disconnect", () => leaveRoom(socket));
});

app.use("/api", rootRouter);

server.listen(PORT, () => {
  console.log(`Successfully connected to the server on port ${PORT}`);
});
