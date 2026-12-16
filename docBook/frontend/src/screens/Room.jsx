import { useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  Check,
  Copy,
  Link2,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  User,
  Video,
  VideoOff,
} from "lucide-react";
import { UserContext, useSocket } from "../context/contexts";
import { createPeerConnection } from "../service/peer";

const roleKey = (code) => `consult-role:${code}`;

const sdp = (desc) => ({ type: desc.type, sdp: desc.sdp });

const formatDuration = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${m}:${s}` : `${m}:${s}`;
};

async function getLocalMedia() {
  if (!navigator.mediaDevices?.getUserMedia) {
    return {
      stream: null,
      notice: window.isSecureContext
        ? "Your browser doesn't support video calls."
        : "Camera access needs a secure (HTTPS) connection. You can still join, but you won't be seen or heard.",
    };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
      video: { width: { ideal: 1280 }, height: { ideal: 720 } },
    });
    return { stream, notice: "" };
  } catch {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      return {
        stream,
        notice: "Camera unavailable, so you've joined with audio only.",
      };
    } catch {
      return {
        stream: null,
        notice:
          "Camera and microphone are blocked. Allow access in your browser's address bar and rejoin.",
      };
    }
  }
}

function VideoTile({ stream, muted = false, mirrored = false, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream || null;
  }, [stream]);
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted={muted}
      className={`h-full w-full object-cover ${mirrored ? "-scale-x-100" : ""} ${className}`}
    />
  );
}

const STATUS = {
  media: { label: "Starting camera", tone: "amber" },
  joining: { label: "Joining room", tone: "amber" },
  waiting: { label: "Waiting", tone: "amber" },
  connecting: { label: "Connecting", tone: "sky" },
  connected: { label: "Live", tone: "emerald" },
};

const TONES = {
  amber: "bg-amber-400/10 text-amber-300 ring-amber-400/30",
  sky: "bg-sky-400/10 text-sky-300 ring-sky-400/30",
  emerald: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/30",
};
const DOTS = { amber: "bg-amber-400", sky: "bg-sky-400", emerald: "bg-emerald-400" };

function ControlButton({ onClick, active = true, danger = false, label, children }) {
  const base =
    "group relative flex h-12 w-12 items-center justify-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60";
  const tone = danger
    ? "bg-red-600 hover:bg-red-500 text-white w-16"
    : active
    ? "bg-white/10 hover:bg-white/20 text-white"
    : "bg-red-500/90 hover:bg-red-500 text-white";
  return (
    <button onClick={onClick} className={`${base} ${tone}`} aria-label={label} title={label}>
      {children}
    </button>
  );
}

export default function Room() {
  const { joiningCode: paramCode = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const socket = useSocket();
  const { email } = useContext(UserContext);

  const code = paramCode.trim();
  const role =
    location.state?.role || sessionStorage.getItem(roleKey(code)) || "doctor";
  const otherRole = role === "patient" ? "doctor" : "patient";

  // Latest email for the socket handlers below, without restarting the call when it changes.
  // Declared before the call effect, so it is updated first.
  const emailRef = useRef(email);
  useEffect(() => {
    emailRef.current = email;
  }, [email]);

  // Changing sessionId (re)starts the call; null means the user left.
  const [sessionId, setSessionId] = useState(1);
  const [phase, setPhase] = useState("media");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [remotePeer, setRemotePeer] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [lastDuration, setLastDuration] = useState(0);
  const [copied, setCopied] = useState("");

  // Each new call (rejoin, or a different room or role) starts from a clean slate.
  // Reset during render rather than in the call effect, which avoids an extra render pass.
  // The initial state above already matches, so nothing happens on first render.
  const callKey = sessionId && socket && code ? `${sessionId}|${code}|${role}` : null;
  const [prevCallKey, setPrevCallKey] = useState(callKey);
  if (callKey !== prevCallKey) {
    setPrevCallKey(callKey);
    if (callKey) {
      setPhase("media");
      setError("");
      setNotice("");
      setRemotePeer(null);
      setRemoteStream(null);
      setStartedAt(null);
      setMicOn(true);
      setCamOn(true);
    }
  }

  useEffect(() => {
    if (code) sessionStorage.setItem(roleKey(code), role);
  }, [code, role]);

  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  // ---- Call lifecycle -------------------------------------------------------
  useEffect(() => {
    if (!sessionId || !socket || !code) return;

    let cancelled = false;
    let joined = false;
    let stream = null;
    let pc = null;
    let remoteId = null;
    let pendingIce = [];

    const closePeer = () => {
      if (pc) {
        pc.onicecandidate = null;
        pc.ontrack = null;
        pc.onconnectionstatechange = null;
        pc.close();
        pc = null;
      }
      pendingIce = [];
      setRemoteStream(null);
    };

    const newPeer = (peerId, isOfferer) => {
      closePeer();
      remoteId = peerId;
      const conn = createPeerConnection();
      pc = conn;

      stream?.getTracks().forEach((track) => conn.addTrack(track, stream));
      // Still receive the other side's audio/video when we have none to send.
      if (isOfferer) {
        if (!stream?.getAudioTracks().length)
          conn.addTransceiver("audio", { direction: "recvonly" });
        if (!stream?.getVideoTracks().length)
          conn.addTransceiver("video", { direction: "recvonly" });
      }

      conn.onicecandidate = ({ candidate }) => {
        if (candidate) socket.emit("peer:ice", { to: peerId, candidate });
      };
      conn.ontrack = ({ streams, track }) => {
        // New object each time so React re-renders as audio/video tracks arrive.
        setRemoteStream(new MediaStream(streams[0] ? streams[0].getTracks() : [track]));
      };
      conn.onconnectionstatechange = () => {
        if (pc !== conn) return;
        const state = conn.connectionState;
        if (state === "connected") {
          setPhase("connected");
          setStartedAt((t) => t ?? Date.now());
        } else if (state === "disconnected") {
          setPhase("connecting");
        } else if (state === "failed") {
          setPhase("connecting");
          // The caller retries with a fresh connection; the callee waits for it.
          if (isOfferer) call(peerId).catch(fail);
        }
      };
      return conn;
    };

    const flushIce = async () => {
      const queued = pendingIce;
      pendingIce = [];
      for (const c of queued) await pc?.addIceCandidate(c).catch(() => {});
    };

    const call = async (peerId) => {
      const conn = newPeer(peerId, true);
      setPhase("connecting");
      await conn.setLocalDescription(await conn.createOffer());
      if (pc === conn) socket.emit("user:call", { to: peerId, offer: sdp(conn.localDescription) });
    };

    const fail = (err) => {
      console.error("Consultation error:", err);
      if (!cancelled) setNotice("Something went wrong with the connection. Try rejoining.");
    };

    const onJoined = ({ peers = [] }) => {
      joined = true;
      const other = peers[0];
      if (other) {
        setRemotePeer(other);
        call(other.id).catch(fail); // newcomer starts the call
      } else {
        setPhase("waiting");
      }
    };

    const onUserJoined = (peer) => {
      closePeer();
      remoteId = peer.id;
      setRemotePeer(peer);
      setPhase("connecting");
    };

    const onIncomingCall = async ({ from, offer }) => {
      try {
        const conn = newPeer(from, false);
        setPhase("connecting");
        await conn.setRemoteDescription(offer);
        await flushIce();
        await conn.setLocalDescription(await conn.createAnswer());
        if (pc === conn) socket.emit("call:accepted", { to: from, ans: sdp(conn.localDescription) });
      } catch (err) {
        fail(err);
      }
    };

    const onCallAccepted = async ({ from, ans }) => {
      if (!pc || from !== remoteId) return;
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

    const onPeerGone = ({ id, from }) => {
      if ((id ?? from) !== remoteId) return;
      closePeer();
      remoteId = null;
      setRemotePeer(null);
      setStartedAt(null);
      setPhase("waiting");
    };

    const onJoinError = (message) => {
      stream?.getTracks().forEach((t) => t.stop());
      setLocalStream(null);
      setError(message);
      setPhase("error");
    };

    // After a dropped connection the server has removed us; join again.
    const onReconnect = () => {
      if (!joined || cancelled) return;
      closePeer();
      remoteId = null;
      setRemotePeer(null);
      setPhase("joining");
      socket.emit("room:join", { email: emailRef.current, joiningCode: code, role });
    };

    const handlers = {
      "room:joined": onJoined,
      "room:join:error": onJoinError,
      "user:joined": onUserJoined,
      "user:left": onPeerGone,
      "call:ended": onPeerGone,
      "incoming:call": onIncomingCall,
      "call:accepted": onCallAccepted,
      "peer:ice": onIce,
      connect: onReconnect,
    };
    Object.entries(handlers).forEach(([event, fn]) => socket.on(event, fn));

    (async () => {
      const media = await getLocalMedia();
      if (cancelled) {
        media.stream?.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = media.stream;
      setLocalStream(stream);
      setCamOn(!!stream?.getVideoTracks().length);
      setMicOn(!!stream?.getAudioTracks().length);
      setNotice(media.notice);
      setPhase("joining");
      socket.emit("room:join", { email: emailRef.current, joiningCode: code, role });
    })();

    return () => {
      cancelled = true;
      Object.entries(handlers).forEach(([event, fn]) => socket.off(event, fn));
      if (remoteId) socket.emit("call:end", { to: remoteId });
      socket.emit("room:leave");
      closePeer();
      stream?.getTracks().forEach((t) => t.stop());
      setLocalStream(null);
    };
  }, [sessionId, socket, code, role]);

  // ---- Controls -------------------------------------------------------------
  const toggleTrack = (kind, setter) => {
    const tracks = kind === "audio" ? localStream?.getAudioTracks() : localStream?.getVideoTracks();
    if (!tracks?.length) return;
    const enabled = !tracks[0].enabled;
    tracks.forEach((t) => (t.enabled = enabled));
    setter(enabled);
  };

  const copy = async (what) => {
    const text = what === "link" ? `${window.location.origin}/room/${code}` : code;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setNotice("Couldn't access the clipboard. Copy the code manually.");
    }
  };

  const leave = () => {
    setLastDuration(startedAt ? Date.now() - startedAt : 0);
    setSessionId(null);
  };

  const rejoin = () => setSessionId(Date.now());

  // ---- Screens ----------------------------------------------------------------
  const shell = "min-h-screen bg-gray-950 text-white pt-24 pb-10 px-4 sm:px-6 lg:px-10";

  if (!sessionId || phase === "error") {
    const ended = !sessionId;
    return (
      <div className={`${shell} flex items-start justify-center`}>
        <div className="mt-10 w-full max-w-md rounded-3xl bg-gray-900 p-8 text-center ring-1 ring-white/10 shadow-2xl">
          <div
            className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full ${
              ended ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
            }`}
          >
            {ended ? <PhoneOff size={26} /> : <VideoOff size={26} />}
          </div>
          <h2 className="text-2xl font-semibold">
            {ended ? "Consultation ended" : "Couldn't join the consultation"}
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            {ended
              ? lastDuration
                ? `You were connected for ${formatDuration(lastDuration)}.`
                : "You left the room."
              : error}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              onClick={rejoin}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 font-medium hover:bg-emerald-500 transition"
            >
              <RotateCcw size={18} /> {ended ? "Rejoin" : "Try again"}
            </button>
            <button
              onClick={() => navigate("/confirm")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-2.5 font-medium hover:bg-white/15 transition"
            >
              <ArrowLeft size={18} /> New consultation
            </button>
          </div>
        </div>
      </div>
    );
  }

  const status = STATUS[phase] || STATUS.joining;
  const statusLabel = phase === "waiting" ? `Waiting for ${otherRole}` : status.label;
  const hasRemoteVideo = !!remoteStream?.getVideoTracks().length;
  const OtherIcon = otherRole === "doctor" ? Stethoscope : User;
  const remoteName = remotePeer?.email || (otherRole === "doctor" ? "Doctor" : "Patient");

  return (
    <div className={shell}>
      <div className="mx-auto flex max-w-6xl flex-col gap-5">
        {/* Header */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-emerald-400">
              DocBook
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">Live Consultation</h1>
            <p className="mt-1 text-sm text-gray-400">
              You&apos;re joining as <span className="capitalize text-gray-200">{role}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            {startedAt && (
              <span className="rounded-full bg-white/5 px-3 py-1 font-mono text-sm text-gray-300 ring-1 ring-white/10">
                {formatDuration(now - startedAt)}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ring-1 ${TONES[status.tone]}`}
            >
              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${DOTS[status.tone]}`}
                />
                <span className={`relative inline-flex h-2 w-2 rounded-full ${DOTS[status.tone]}`} />
              </span>
              {statusLabel}
            </span>
          </div>
        </header>

        {notice && (
          <div className="rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-200 ring-1 ring-amber-500/30">
            {notice}
          </div>
        )}

        {/* Stage */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-gray-800 ring-1 ring-white/10 shadow-2xl sm:aspect-video">
          {remoteStream && hasRemoteVideo ? (
            <VideoTile stream={remoteStream} />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              {remoteStream && <VideoTile stream={remoteStream} className="hidden" />}
              <div className="relative mb-6">
                {phase !== "connected" && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/20" />
                )}
                <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30">
                  {phase === "media" || phase === "joining" ? (
                    <Loader2 size={40} className="animate-spin" />
                  ) : (
                    <OtherIcon size={40} />
                  )}
                </div>
              </div>
              <h2 className="text-xl font-semibold">
                {phase === "waiting"
                  ? `Waiting for the ${otherRole} to join`
                  : phase === "connecting"
                  ? `Connecting to ${remoteName}…`
                  : phase === "connected"
                  ? `${remoteName} has their camera off`
                  : "Getting your room ready…"}
              </h2>

              {phase === "waiting" && role === "patient" && (
                <div className="mt-6 w-full max-w-md">
                  <p className="mb-3 text-sm text-gray-400">
                    Share this code with your doctor so they can join.
                  </p>
                  <div className="flex items-center gap-2 rounded-2xl bg-gray-950/70 p-2 ring-1 ring-white/10">
                    <code className="flex-1 truncate px-3 text-left font-mono text-lg tracking-wider text-emerald-300">
                      {code}
                    </code>
                    <button
                      onClick={() => copy("code")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-medium hover:bg-emerald-500 transition"
                    >
                      {copied === "code" ? <Check size={16} /> : <Copy size={16} />}
                      {copied === "code" ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {remotePeer && (
            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-sm backdrop-blur">
              <OtherIcon size={14} className="text-emerald-400" />
              <span className="max-w-[12rem] truncate">{remoteName}</span>
            </div>
          )}

          {/* Self view */}
          <div className="absolute bottom-4 right-4 aspect-video w-32 overflow-hidden rounded-2xl bg-gray-950 ring-2 ring-white/15 shadow-xl sm:w-48 lg:w-64">
            {localStream && camOn ? (
              <VideoTile stream={localStream} muted mirrored />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-500">
                <VideoOff size={22} />
              </div>
            )}
            <div className="absolute bottom-1.5 left-2 flex items-center gap-1 text-xs text-white/90">
              {!micOn && <MicOff size={12} className="text-red-400" />}
              You
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-3 rounded-full bg-gray-900/90 px-4 py-3 ring-1 ring-white/10 shadow-xl">
            <ControlButton
              onClick={() => toggleTrack("audio", setMicOn)}
              active={micOn}
              label={micOn ? "Mute microphone" : "Unmute microphone"}
            >
              {micOn ? <Mic size={20} /> : <MicOff size={20} />}
            </ControlButton>
            <ControlButton
              onClick={() => toggleTrack("video", setCamOn)}
              active={camOn}
              label={camOn ? "Turn camera off" : "Turn camera on"}
            >
              {camOn ? <Video size={20} /> : <VideoOff size={20} />}
            </ControlButton>
            <ControlButton onClick={() => copy("link")} label="Copy invite link">
              {copied === "link" ? <Check size={20} /> : <Link2 size={20} />}
            </ControlButton>
            <div className="mx-1 h-8 w-px bg-white/10" />
            <ControlButton onClick={leave} danger label="Leave consultation">
              <PhoneOff size={20} />
            </ControlButton>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs text-gray-500">
            <ShieldCheck size={14} /> Video and audio travel directly between you and
            the {otherRole}, peer to peer.
          </p>
        </div>
      </div>
    </div>
  );
}
