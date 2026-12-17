import crypto from "crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Booking, DoctorProfile } from "./db.js";
import { doctorsForHospital } from "./models/doctorsDirectory.js";
import { consultStatus, consultWindow, formatIST } from "./lib/consultWindow.js";
import { ONLINE_HOSPITAL_ID } from "./models/onlineDoctors.js";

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
 * A room holds one patient and one doctor. The patient opens it from their own paid
 * online (video) booking, which the server looks up; it is removed once
 * the last member leaves, or straight away when the doctor ends the consultation.
 */
const ROLES = new Set(["patient", "doctor"]);
const MAX_HISTORY = 200;
const MAX_MESSAGE_LENGTH = 2000;
const CODE_PATTERN = /^[a-z0-9-]{3,40}$/;

// bookingId -> the code of the room the patient opened for it, while that room is open.
// Lets a registered doctor's dashboard show the key without the patient sending it.
const roomByBooking = new Map();

/** The code of the open room for a booking, or null. */
export const activeRoomCode = (bookingId) => roomByBooking.get(String(bookingId)) ?? null;

const userIdFrom = (token) => {
  try {
    return jwt.verify(String(token || ""), process.env.JWT_SECRET).userId;
  } catch {
    return null;
  }
};

// A room for a registered doctor's booking may only be joined by that doctor.
async function isBookedDoctor(consult, token) {
  const userId = userIdFrom(token);
  if (!userId || !mongoose.isValidObjectId(consult.doctorId)) return false;
  return !!(await DoctorProfile.exists({ _id: consult.doctorId, user: userId }));
}

/**
 * The consultation a patient may open: their own confirmed online booking, on its
 * date and within its time slot (India Standard Time).
 * Returns { consult } or { error, code }.
 */
async function findConsult(bookingId, token) {
  let userId;
  try {
    userId = jwt.verify(String(token || ""), process.env.JWT_SECRET).userId;
  } catch {
    return { error: "Sign in to start your video consultation.", code: "signed-out" };
  }
  const notBooked = {
    error: "Book a video consultation and pay the online fee before starting a call.",
    code: "no-booking",
  };
  if (!mongoose.isValidObjectId(bookingId)) return notBooked;
  try {
    const booking = await Booking.findOne({ _id: bookingId, user: userId, mode: "online", status: "confirmed" }).lean();
    if (!booking) return notBooked;

    const status = consultStatus(booking.date, booking.time);
    if (status === "early") {
      const { startsAt } = consultWindow(booking.date, booking.time);
      return {
        error: `Your video consultation opens at ${formatIST(startsAt)} (IST). Join it from My bookings then.`,
        code: "too-early",
      };
    }
    if (status === "ended") {
      return { error: "The time slot for this video consultation has passed.", code: "ended" };
    }
    if (status === "unknown") {
      return {
        error: "This booking has no date and time slot, so its consultation can't be opened. Contact support.",
        code: "no-slot",
      };
    }
    const found = await doctorsForHospital(booking.hospitalId).catch(() => null);
    const doctor = found?.doctors.find((d) => String(d.id) === String(booking.doctorId));
    return {
      consult: {
        bookingId: String(booking._id),
        hospitalId: booking.hospitalId,
        hospitalName: found?.hospital.name || booking.hospitalName || "",
        doctorId: booking.doctorId,
        doctorName: doctor?.name || booking.doctorName || "Doctor",
        specialization: doctor?.specialization || "",
        date: booking.date,
        time: booking.time,
        patientName: booking.patient?.fullname || "",
      },
    };
  } catch {
    return notBooked;
  }
}

// Sockets of a signed-in registered doctor join this channel to hear about their rooms.
const doctorChannel = (profileId) => `doctor:${profileId}`;

export function attachConsult(io) {
  const rooms = new Map();

  // Tells a registered doctor (in every tab they have open) that a room for one of
  // their bookings opened or closed. Hospital sample doctors have no channel.
  const notifyDoctor = (consult, event, payload) => {
    if (consult?.hospitalId !== ONLINE_HOSPITAL_ID || !mongoose.isValidObjectId(consult.doctorId)) return;
    io.to(doctorChannel(consult.doctorId)).emit(event, payload);
  };

  const sameRoom = (socket, otherId) =>
    !!socket.data.room && socket.data.room === io.sockets.sockets.get(otherId)?.data.room;

  const deleteRoom = (code) => {
    const room = rooms.get(code);
    if (room?.consult?.bookingId && roomByBooking.get(room.consult.bookingId) === code) {
      roomByBooking.delete(room.consult.bookingId);
      notifyDoctor(room.consult, "doctor:room-closed", { bookingId: room.consult.bookingId, code });
    }
    rooms.delete(code);
  };

  const leaveRoom = (socket) => {
    const code = socket.data.room;
    if (!code) return;
    socket.leave(code);
    socket.data.room = null;

    const room = rooms.get(code);
    if (!room) return;
    room.members.delete(socket.id);
    socket.to(code).emit("user:left", { id: socket.id });
    if (room.members.size === 0) deleteRoom(code);
  };

  const roleTaken = (room, role, socketId) =>
    [...room.members.entries()].some(([id, m]) => id !== socketId && m.role === role);

  io.on("connection", (socket) => {
    socket.data.room = null;

    // A registered doctor's browser listens for its patients' rooms. Re-sent after reconnects.
    socket.on("doctor:subscribe", async ({ token } = {}, ack) => {
      const reply = typeof ack === "function" ? ack : () => {};
      const userId = userIdFrom(token);
      const profile = userId && (await DoctorProfile.findOne({ user: userId }, { _id: 1 }).lean().catch(() => null));
      if (!profile) return reply({ ok: false });
      if (socket.data.doctorChannel && socket.data.doctorChannel !== doctorChannel(profile._id)) {
        socket.leave(socket.data.doctorChannel);
      }
      socket.data.doctorChannel = doctorChannel(profile._id);
      socket.join(socket.data.doctorChannel);
      reply({ ok: true });
    });

    socket.on("doctor:unsubscribe", () => {
      if (socket.data.doctorChannel) socket.leave(socket.data.doctorChannel);
      socket.data.doctorChannel = null;
    });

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

    socket.on("room:join", async ({ email = "", joiningCode, role, clientId, bookingId, token } = {}) => {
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
        // A video consultation is opened from the patient's paid online booking.
        const { consult, error, code: errorCode } = await findConsult(bookingId, token);
        if (!consult) return socket.emit("room:join:error", error, errorCode);
        if (!socket.connected) return;
        // Another request may have opened the room while the lookup ran.
        room = rooms.get(code);
        if (!room) {
          room = { members: new Map(), history: [], createdAt: Date.now(), consult };
          rooms.set(code, room);
          roomByBooking.set(consult.bookingId, code);
          notifyDoctor(consult, "doctor:room-opened", {
            bookingId: consult.bookingId,
            code,
            patientName: consult.patientName,
            date: consult.date,
            time: consult.time,
          });
        }
      }

      if (role === "doctor" && room.consult?.hospitalId === ONLINE_HOSPITAL_ID) {
        const allowed = await isBookedDoctor(room.consult, token);
        if (!socket.connected) return;
        if (!allowed) {
          return socket.emit(
            "room:join:error",
            "Only the doctor this consultation was booked with can join. Sign in with your doctor account.",
            "not-your-patient"
          );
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
      deleteRoom(code);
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
