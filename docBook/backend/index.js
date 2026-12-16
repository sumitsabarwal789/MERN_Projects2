import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import rootRouter from "./routes/index.controllers.js";
import { attachConsult } from "./consult.js";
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

attachConsult(io);

app.use("/api", rootRouter);

server.listen(PORT, () => {
  console.log(`Successfully connected to the server on port ${PORT}`);
});
