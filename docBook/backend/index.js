import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import rootRouter from "./routes/index.controllers.js";
import { rateLimit } from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

dotenv.config();

const PORT = process.env.PORT || 5000;
const emailToSocketIdMap = new Map();
const socketidToEmailMap = new Map();

const joiningCodesMap = new Map();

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

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Handle ping from client to keep connection alive
  socket.on("ping", () => {
    socket.emit("pong");
  });

  socket.on("room:join", (data) => {
    const { email, joiningCode } = data;
    const socketId = socket.id;

    if (!joiningCodesMap.has(joiningCode)) {
      joiningCodesMap.set(joiningCode, {
        creatorEmail: email,
        role: "patient",
      });

      emailToSocketIdMap.set(email, socketId);
      socketidToEmailMap.set(socketId, email);
      socket.join(joiningCode);
      io.to(socketId).emit("room:join", { email, joiningCode });
      console.log(`Patient ${email} created and joined room: ${joiningCode}`);
    } else {
      const roomInfo = joiningCodesMap.get(joiningCode);

      if (roomInfo && roomInfo.role === "patient") {
        emailToSocketIdMap.set(email, socketId);
        socketidToEmailMap.set(socketId, email);

        socket.join(joiningCode);

        io.to(socketId).emit("room:join", { email, joiningCode });

        io.to(joiningCode).emit("user:joined", { email, id: socketId });
        console.log(`Doctor ${email} joined room: ${joiningCode}`);
      } else {
        socket.emit(
          "room:join:error",
          "Invalid joining code. Please enter a code provided by a patient."
        );
        console.log(`Failed join attempt: ${email} with code ${joiningCode}`);
      }
    }
  });

  socket.on("user:call", ({ to, offer }) => {
    io.to(to).emit("incomming:call", { from: socket.id, offer });
  });

  socket.on("call:accepted", ({ to, ans }) => {
    io.to(to).emit("call:accepted", { from: socket.id, ans });
  });

  socket.on("call:end", ({ to }) => {
    io.to(to).emit("call:ended", { from: socket.id });
  });

  socket.on("peer:nego:needed", ({ to, offer }) => {
    console.log("peer:nego:needed", offer);
    io.to(to).emit("peer:nego:needed", { from: socket.id, offer });
  });

  socket.on("peer:nego:done", ({ to, ans }) => {
    console.log("peer:nego:done", ans);
    io.to(to).emit("peer:nego:final", { from: socket.id, ans });
  });

  socket.on("disconnect", () => {
    const email = socketidToEmailMap.get(socket.id);
    if (email) {
      joiningCodesMap.forEach((value, key) => {
        if (value.creatorEmail === email) {
          console.log(
            `User ${email} disconnected but their joining code ${key} remains valid`
          );
        }
      });

      emailToSocketIdMap.delete(email);
      socketidToEmailMap.delete(socket.id);
    }
    console.log(`User disconnected: ${socket.id}`);
  });
});

app.use("/api", rootRouter);

server.listen(PORT, () => {
  console.log(`Successfully connected to the server on port ${PORT}`);
});
