import crypto from "crypto";
import { doctorsForHospital } from "./models/doctorsDirectory.js";

/**
 * Live consultation signaling over socket.io.
 *
 * rooms: joiningCode -> {
 *   members: Map<socketId, { email, role, clientId }>,
 *   history: chat messages (kept while the room exists),
 *   createdAt,
 *   consult: { hospitalId, hospitalName, doctorId, doctorName, specialization },
 * }
 *
 * A room holds one patient and one doctor. The patient opens it for a doctor they picked
 * at a hospital (checked against that hospital's doctor list); it is removed once
 * the last member leaves, or straight away when the doctor ends the consultation.
 */
const ROLES = new Set(["patient", "doctor"]);
const MAX_HISTORY = 200;
const MAX_MESSAGE_LENGTH = 2000;
const CODE_PATTERN = /^[a-z0-9-]{3,40}$/;

/** Looks the doctor up in the hospital's list; null unless the pair is real. */
async function findConsult(hospitalId, doctorId) {
  if (typeof hospitalId !== "string" || doctorId == null) return null;
  try {
    const found = await doctorsForHospital(hospitalId);
    const doctor = found?.doctors.find((d) => String(d.id) === String(doctorId));
    if (!doctor) return null;
    return {
      hospitalId: String(found.hospital._id),
      hospitalName: found.hospital.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialization: doctor.specialization || "",
    };
  } catch {
    return null;
  }
}

export function attachConsult(io) {
  const rooms = new Map();

  const sameRoom = (socket, otherId) =>
    !!socket.data.room && socket.data.room === io.sockets.sockets.get(otherId)?.data.room;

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

  const roleTaken = (room, role, socketId) =>
    [...room.members.entries()].some(([id, m]) => id !== socketId && m.role === role);

  io.on("connection", (socket) => {
    socket.data.room = null;

    // Lets the doctor validate a code before entering the room.
    socket.on("room:check", ({ joiningCode } = {}, ack) => {
      if (typeof ack !== "function") return;
      const room = rooms.get(String(joiningCode || "").trim().toLowerCase());
      ack({
        exists: !!room,
        full: !!room && roleTaken(room, "doctor", null),
        consult: room?.consult ?? null,
      });
    });

    socket.on("room:join", async ({ email = "", joiningCode, role, clientId, hospitalId, doctorId } = {}) => {
      const code = String(joiningCode || "").trim().toLowerCase();
      if (!CODE_PATTERN.test(code)) {
        return socket.emit("room:join:error", "That consultation code isn't valid.");
      }
      if (!ROLES.has(role)) {
        return socket.emit("room:join:error", "Join as a patient or a doctor.");
      }

      let room = rooms.get(code);
      if (!room) {
        if (role !== "patient") {
          return socket.emit(
            "room:join:error",
            "No active consultation for this code. Ask the patient to open their room first.",
            "no-room"
          );
        }
        // A consultation is always with a specific doctor at a specific hospital.
        const consult = await findConsult(hospitalId, doctorId);
        if (!consult) {
          return socket.emit(
            "room:join:error",
            "Choose a hospital and a doctor before starting a video consultation.",
            "no-doctor"
          );
        }
        if (!socket.connected) return;
        // Another request may have opened the room while the lookup ran.
        room = rooms.get(code);
        if (!room) {
          room = { members: new Map(), history: [], createdAt: Date.now(), consult };
          rooms.set(code, room);
        }
      }

      // The same browser tab coming back (e.g. after a network drop) replaces its old
      // connection, which the server may not have noticed is gone yet.
      if (clientId) {
        for (const [id, m] of room.members) {
          if (id !== socket.id && m.clientId === clientId) {
            const stale = io.sockets.sockets.get(id);
            if (stale) leaveRoom(stale);
            else room.members.delete(id);
          }
        }
      }

      if (roleTaken(room, role, socket.id)) {
        return socket.emit(
          "room:join:error",
          role === "doctor"
            ? "This consultation already has a doctor."
            : "This consultation already has a patient."
        );
      }

      if (socket.data.room && socket.data.room !== code) leaveRoom(socket);

      const peers = [...room.members.entries()]
        .filter(([id]) => id !== socket.id)
        .map(([id, m]) => ({ id, email: m.email, role: m.role }));

      room.members.set(socket.id, { email: String(email).slice(0, 200), role, clientId });
      socket.data.room = code;
      socket.data.role = role;
      socket.join(code);

      socket.emit("room:joined", { joiningCode: code, peers, history: room.history, consult: room.consult });
      socket.to(code).emit("user:joined", { id: socket.id, email, role });
    });

    socket.on("room:leave", () => leaveRoom(socket));

    // The doctor can end the consultation for everyone.
    socket.on("room:end", () => {
      const code = socket.data.room;
      const room = code && rooms.get(code);
      if (!room || socket.data.role !== "doctor") return;
      socket.to(code).emit("room:closed", { by: "doctor" });
      for (const id of room.members.keys()) {
        const member = io.sockets.sockets.get(id);
        if (member) {
          member.leave(code);
          member.data.room = null;
        }
      }
      rooms.delete(code);
    });

    // Chat and shared notes. The server stamps who sent it and when, so neither side
    // can pretend to be the other.
    socket.on("chat:send", ({ text, kind = "text" } = {}, ack) => {
      const code = socket.data.room;
      const room = code && rooms.get(code);
      const body = typeof text === "string" ? text.trim().slice(0, MAX_MESSAGE_LENGTH) : "";
      const ok = !!room && !!body && (kind === "text" || (kind === "note" && socket.data.role === "doctor"));
      if (typeof ack === "function") ack({ ok });
      if (!ok) return;

      const message = {
        id: crypto.randomUUID(),
        from: socket.id,
        role: socket.data.role,
        kind,
        text: body,
        at: Date.now(),
      };
      room.history.push(message);
      if (room.history.length > MAX_HISTORY) room.history.shift();
      io.to(code).emit("chat:message", message);
    });

    // WebRTC signaling and call state, relayed only between members of the same room.
    const relay = (event, outEvent = event) =>
      socket.on(event, ({ to, ...payload } = {}) => {
        if (to && sameRoom(socket, to)) {
          io.to(to).emit(outEvent, { from: socket.id, ...payload });
        }
      });

    relay("user:call", "incoming:call");
    relay("call:accepted");
    relay("peer:ice");
    relay("peer:state"); // mic / camera / screen-share on or off
    relay("peer:restart"); // the answering side asks the caller to restart ICE
    relay("call:end", "call:ended");

    socket.on("disconnect", () => leaveRoom(socket));
  });
}
