import { useCallback, useEffect, useRef, useState } from "react";
import { createPeerConnection } from "../../service/peer";

const DEFAULT_REMOTE = { micOn: true, camOn: true, sharing: false };
const KINDS = ["audio", "video"];
const sdp = (desc) => ({ type: desc.type, sdp: desc.sdp });

// Identifies this browser tab across socket reconnects, so the server can hand our
// seat back to us instead of thinking the room is full.
function getClientId() {
  const key = "consult-client-id";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

const senderFor = (pc, kind) =>
  pc.getTransceivers().find((t) => !t.stopped && t.receiver.track?.kind === kind)?.sender;

function rateQuality(rtt, loss) {
  if (rtt == null && loss == null) return null;
  if ((rtt ?? 0) > 0.6 || (loss ?? 0) > 0.08) return "poor";
  if ((rtt ?? 0) > 0.3 || (loss ?? 0) > 0.02) return "fair";
  return "good";
}

/**
 * One-to-one consultation over WebRTC, signaled through socket.io (see backend/consult.js).
 *
 * The newcomer to a room makes the offer. Both sides always negotiate one audio and
 * one video transceiver, so tracks can be swapped later (screen share, a different
 * camera) with replaceTrack and no renegotiation. A dropped connection is first
 * repaired with an ICE restart, then rebuilt from scratch if that doesn't work.
 *
 * Changing sessionId (re)joins; a null sessionId means we're not in the room.
 */
export function useConsultCall({ socket, code, role, email, consult, sessionId, outgoing, localState }) {
  const outgoingRef = useRef(outgoing);
  const localStateRef = useRef(localState);
  const emailRef = useRef(email);
  const consultRef = useRef(consult);
  const pcRef = useRef(null);
  const remoteIdRef = useRef(null);

  const [phase, setPhase] = useState("joining");
  const [error, setError] = useState("");
  const [remotePeer, setRemotePeer] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [remoteState, setRemoteState] = useState(DEFAULT_REMOTE);
  const [startedAt, setStartedAt] = useState(null);
  const [messages, setMessages] = useState([]);
  const [quality, setQuality] = useState(null);
  const [closedBy, setClosedBy] = useState(null);
  const [roomConsult, setRoomConsult] = useState(null); // the hospital and doctor this room is for

  // A new session starts from a clean slate. Reset during render (not in the effect)
  // to avoid an extra render pass; the initial state already matches the first key.
  const callKey = socket && code && sessionId ? `${sessionId}|${code}|${role}` : null;
  const [prevKey, setPrevKey] = useState(callKey);
  if (callKey !== prevKey) {
    setPrevKey(callKey);
    if (callKey) {
      setPhase("joining");
      setError("");
      setRemotePeer(null);
      setRemoteStream(null);
      setRemoteState(DEFAULT_REMOTE);
      setStartedAt(null);
      setMessages([]);
      setQuality(null);
      setClosedBy(null);
      setRoomConsult(null);
    }
  }

  useEffect(() => {
    emailRef.current = email;
    consultRef.current = consult;
  }, [email, consult]);

  // Keep the live connection sending whatever we currently want to send.
  const { audio: outAudio, video: outVideo } = outgoing;
  useEffect(() => {
    outgoingRef.current = { audio: outAudio, video: outVideo };
    const pc = pcRef.current;
    if (!pc) return;
    senderFor(pc, "audio")?.replaceTrack(outAudio ?? null).catch(() => {});
    senderFor(pc, "video")?.replaceTrack(outVideo ?? null).catch(() => {});
  }, [outAudio, outVideo]);

  // Tell the other side when our mic, camera or screen share changes.
  const { micOn, camOn, sharing } = localState;
  useEffect(() => {
    localStateRef.current = { micOn, camOn, sharing };
    const to = remoteIdRef.current;
    if (socket && to) socket.emit("peer:state", { to, micOn, camOn, sharing });
  }, [socket, micOn, camOn, sharing]);

  // ---- Call lifecycle -------------------------------------------------------
  useEffect(() => {
    if (!socket || !code || !sessionId) return;

    let cancelled = false;
    let joined = false;
    let pc = null;
    let remoteId = null;
    let isOfferer = false;
    let pendingIce = [];
    let remote = null;
    let restartAttempts = 0;
    let disconnectTimer = null;
    let statsTimer = null;
    let lastCounts = null;
    let connectedAt = null;
    let rejoinTimer = null;
    let rejoinTries = 0; // when this pairing first connected, for the ended screen

    const setPc = (conn) => {
      pc = conn;
      pcRef.current = conn;
    };
    const setRemoteId = (id) => {
      remoteId = id;
      remoteIdRef.current = id;
    };

    const fail = (err) => {
      console.error("Consultation error:", err);
    };

    const sendState = () => {
      if (remoteId) socket.emit("peer:state", { to: remoteId, ...localStateRef.current });
    };

    const stopStats = () => {
      clearInterval(statsTimer);
      statsTimer = null;
      lastCounts = null;
      setQuality(null);
    };

    // Round-trip time and packet loss over the last few seconds.
    const startStats = (conn) => {
      if (statsTimer) return;
      statsTimer = setInterval(async () => {
        if (pc !== conn) return;
        const report = await conn.getStats().catch(() => null);
        if (!report || pc !== conn) return;
        let rtt = null;
        let lost = 0;
        let received = 0;
        report.forEach((s) => {
          if (s.type === "candidate-pair" && s.state === "succeeded" && s.nominated && s.currentRoundTripTime != null) {
            rtt = s.currentRoundTripTime;
          }
          if (s.type === "inbound-rtp") {
            lost += s.packetsLost || 0;
            received += s.packetsReceived || 0;
          }
        });
        const prev = lastCounts;
        lastCounts = { lost, received };
        const dLost = prev ? Math.max(0, lost - prev.lost) : 0;
        const dTotal = prev ? dLost + Math.max(0, received - prev.received) : 0;
        const loss = dTotal > 0 ? dLost / dTotal : prev ? 0 : null;
        const level = rateQuality(rtt, loss);
        setQuality(level ? { level, rtt, loss } : null);
      }, 3000);
    };

    const closePeer = () => {
      clearTimeout(disconnectTimer);
      stopStats();
      if (pc) {
        pc.onicecandidate = null;
        pc.ontrack = null;
        pc.onconnectionstatechange = null;
        pc.close();
        setPc(null);
      }
      pendingIce = [];
      remote = null;
      setRemoteStream(null);
    };

    const flushIce = async () => {
      const queued = pendingIce;
      pendingIce = [];
      for (const c of queued) await pc?.addIceCandidate(c).catch(() => {});
    };

    const newPeer = (peerId, offerer) => {
      closePeer();
      setRemoteId(peerId);
      isOfferer = offerer;
      const conn = createPeerConnection();
      setPc(conn);
      remote = new MediaStream();
      const own = remote;

      conn.onicecandidate = ({ candidate }) => {
        if (candidate) socket.emit("peer:ice", { to: peerId, candidate });
      };
      conn.ontrack = ({ track }) => {
        if (pc !== conn) return;
        if (!own.getTracks().includes(track)) own.addTrack(track);
        // A fresh object so React re-renders as tracks arrive.
        setRemoteStream(new MediaStream(own.getTracks()));
      };
      conn.onconnectionstatechange = () => {
        if (pc !== conn) return;
        const state = conn.connectionState;
        if (state === "connected") {
          clearTimeout(disconnectTimer);
          restartAttempts = 0;
          connectedAt ??= Date.now();
          setPhase("connected");
          setStartedAt((t) => t ?? Date.now());
          startStats(conn);
          sendState();
        } else if (state === "disconnected") {
          // Often recovers by itself (a brief network blip); give it a moment first.
          setPhase("reconnecting");
          clearTimeout(disconnectTimer);
          disconnectTimer = setTimeout(() => {
            if (pc === conn && conn.connectionState !== "connected") restart();
          }, 4000);
        } else if (state === "failed") {
          setPhase("reconnecting");
          restart();
        }
      };
      return conn;
    };

    const offer = async ({ iceRestart = false } = {}) => {
      const conn = pc;
      if (!conn) return;
      await conn.setLocalDescription(await conn.createOffer({ iceRestart }));
      if (pc === conn) socket.emit("user:call", { to: remoteId, offer: sdp(conn.localDescription), restart: iceRestart });
    };

    const call = async (peerId) => {
      const conn = newPeer(peerId, true);
      const out = outgoingRef.current;
      for (const kind of KINDS) conn.addTransceiver(out[kind] ?? kind, { direction: "sendrecv" });
      setPhase("connecting");
      await offer();
    };

    // The caller repairs the connection: an ICE restart first, then a whole new one.
    // The answering side asks the caller to do it.
    const restart = () => {
      if (!pc || !remoteId) return;
      if (!isOfferer) {
        socket.emit("peer:restart", { to: remoteId });
        return;
      }
      restartAttempts += 1;
      if (restartAttempts === 1) offer({ iceRestart: true }).catch(fail);
      else call(remoteId).catch(fail);
    };

    const onJoined = ({ peers = [], history = [], consult: info = null }) => {
      joined = true;
      setRoomConsult(info);
      rejoinTries = 0;
      setMessages(history);
      const other = peers[0];
      if (other) {
        setRemotePeer(other);
        setRemoteState(DEFAULT_REMOTE);
        setRemoteId(other.id);
        sendState();
        call(other.id).catch(fail); // the newcomer starts the call
      } else {
        setPhase("waiting");
      }
    };

    const onUserJoined = (peer) => {
      closePeer();
      setRemoteId(peer.id);
      setRemotePeer(peer);
      setRemoteState(DEFAULT_REMOTE);
      setPhase("connecting");
      sendState();
    };

    const onIncomingCall = async ({ from, offer: desc, restart: isRestart }) => {
      try {
        // An ICE restart renegotiates the existing connection; anything else is a new call.
        const reuse = isRestart && pc && remoteId === from && !isOfferer && pc.signalingState === "stable";
        const conn = reuse ? pc : newPeer(from, false);
        if (!reuse) setPhase("connecting");
        await conn.setRemoteDescription(desc);
        if (!reuse) {
          const out = outgoingRef.current;
          await Promise.all(
            conn.getTransceivers().map((t) => {
              t.direction = "sendrecv";
              return t.sender.replaceTrack(out[t.receiver.track.kind] ?? null).catch(() => {});
            })
          );
        }
        await flushIce();
        await conn.setLocalDescription(await conn.createAnswer());
        if (pc === conn) socket.emit("call:accepted", { to: from, ans: sdp(conn.localDescription) });
      } catch (err) {
        fail(err);
      }
    };

    const onCallAccepted = async ({ from, ans }) => {
      if (!pc || from !== remoteId || pc.signalingState !== "have-local-offer") return;
      try {
        await pc.setRemoteDescription(ans);
        await flushIce();
      } catch (err) {
        fail(err);
      }
    };

    const onIce = async ({ from, candidate }) => {
      if (!pc || from !== remoteId || !candidate) return;
      if (pc.remoteDescription) await pc.addIceCandidate(candidate).catch(() => {});
      else pendingIce.push(candidate);
    };

    const onPeerState = ({ from, micOn: m, camOn: c, sharing: s }) => {
      if (from === remoteId) setRemoteState({ micOn: !!m, camOn: !!c, sharing: !!s });
    };

    const onPeerRestart = ({ from }) => {
      if (from === remoteId && isOfferer) restart();
    };

    const onPeerGone = ({ id, from }) => {
      if ((id ?? from) !== remoteId) return;
      connectedAt = null;
      closePeer();
      setRemoteId(null);
      setRemotePeer(null);
      setRemoteState(DEFAULT_REMOTE);
      setStartedAt(null);
      setPhase("waiting");
    };

    const onRoomClosed = ({ by }) => {
      closePeer();
      setRemoteId(null);
      setClosedBy({ by: by || "doctor", duration: connectedAt ? Date.now() - connectedAt : 0 });
      setPhase("closed");
    };

    const onChat = (message) => {
      setMessages((list) => (list.some((m) => m.id === message.id) ? list : [...list, message]));
    };

    const onJoinError = (message, errorCode) => {
      // After a server restart the doctor can get back before the patient has reopened
      // the room. Keep trying for about 30 seconds instead of giving up straight away.
      if (joined && errorCode === "no-room" && rejoinTries < 10) {
        rejoinTries += 1;
        setPhase("reconnecting");
        clearTimeout(rejoinTimer);
        rejoinTimer = setTimeout(() => !cancelled && join(), 3000);
        return;
      }
      setError(message);
      setPhase("error");
    };

    const join = () =>
      socket.emit("room:join", {
        email: emailRef.current,
        joiningCode: code,
        role,
        clientId: getClientId(),
        // The patient opens the room from their paid online booking (the server checks it).
        bookingId: consultRef.current?.bookingId,
        token: localStorage.getItem("jwtToken") || undefined,
      });

    // After a dropped socket the server has removed us; join again.
    const onReconnect = () => {
      if (!joined || cancelled) return;
      closePeer();
      setRemoteId(null);
      setRemotePeer(null);
      setPhase("joining");
      join();
    };

    const onSocketDown = () => {
      if (joined && !cancelled) setPhase("reconnecting");
    };

    const handlers = {
      "room:joined": onJoined,
      "room:join:error": onJoinError,
      "room:closed": onRoomClosed,
      "user:joined": onUserJoined,
      "user:left": onPeerGone,
      "call:ended": onPeerGone,
      "incoming:call": onIncomingCall,
      "call:accepted": onCallAccepted,
      "peer:ice": onIce,
      "peer:state": onPeerState,
      "peer:restart": onPeerRestart,
      "chat:message": onChat,
      connect: onReconnect,
      disconnect: onSocketDown,
    };
    Object.entries(handlers).forEach(([event, fn]) => socket.on(event, fn));
    join();

    return () => {
      cancelled = true;
      clearTimeout(rejoinTimer);
      Object.entries(handlers).forEach(([event, fn]) => socket.off(event, fn));
      if (remoteId) socket.emit("call:end", { to: remoteId });
      socket.emit("room:leave");
      closePeer();
      setRemoteId(null);
    };
  }, [sessionId, socket, code, role]);

  // ---- Actions --------------------------------------------------------------
  const sendMessage = useCallback(
    (text, kind = "text") =>
      new Promise((resolve) => {
        if (!socket) return resolve(false);
        socket.timeout(5000).emit("chat:send", { text, kind }, (err, res) => resolve(!err && !!res?.ok));
      }),
    [socket]
  );

  const endForEveryone = useCallback(() => socket?.emit("room:end"), [socket]);

  return {
    phase,
    error,
    remotePeer,
    remoteStream,
    remoteState,
    startedAt,
    messages,
    quality,
    closedBy,
    roomConsult,
    sendMessage,
    endForEveryone,
  };
}
