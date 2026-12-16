import { useCallback, useEffect, useRef, useState } from "react";

const VIDEO = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } };
const AUDIO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };

export const canShareScreen = () => !!navigator.mediaDevices?.getDisplayMedia;
export const canPickSpeaker = () =>
  typeof HTMLMediaElement !== "undefined" && "setSinkId" in HTMLMediaElement.prototype;

const unsupportedNotice = () =>
  window.isSecureContext
    ? "Your browser doesn't support video calls."
    : "Camera access needs a secure (HTTPS) connection. You can still join, but you won't be seen or heard.";

async function listDevices() {
  if (!navigator.mediaDevices?.enumerateDevices) return { audioinput: [], videoinput: [], audiooutput: [] };
  const all = await navigator.mediaDevices.enumerateDevices();
  const pick = (kind) =>
    all
      .filter((d) => d.kind === kind && d.deviceId)
      .map((d, i) => ({ value: d.deviceId, label: d.label || `${kind === "videoinput" ? "Camera" : kind === "audioinput" ? "Microphone" : "Speaker"} ${i + 1}` }));
  return { audioinput: pick("audioinput"), videoinput: pick("videoinput"), audiooutput: pick("audiooutput") };
}

/**
 * The user's own camera, microphone and screen share.
 * The stream object is kept in a ref (it is mutated as devices change) and mirrored
 * into state as a fresh MediaStream so video elements re-render.
 */
export function useLocalMedia() {
  const streamRef = useRef(null);
  const screenRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [screenTrack, setScreenTrack] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | ready
  const [notice, setNotice] = useState("");
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [devices, setDevices] = useState({ audioinput: [], videoinput: [], audiooutput: [] });
  const [selected, setSelected] = useState({ audioinput: "", videoinput: "", audiooutput: "" });

  const publish = useCallback(() => {
    const s = streamRef.current;
    setStream(s ? new MediaStream(s.getTracks()) : null);
  }, []);

  const refreshDevices = useCallback(async () => {
    const list = await listDevices().catch(() => null);
    if (!list) return;
    setDevices(list);
    const s = streamRef.current;
    setSelected((prev) => ({
      audioinput: s?.getAudioTracks()[0]?.getSettings().deviceId || prev.audioinput,
      videoinput: s?.getVideoTracks()[0]?.getSettings().deviceId || prev.videoinput,
      audiooutput: prev.audiooutput || list.audiooutput[0]?.value || "",
    }));
  }, []);

  const stopScreen = useCallback(() => {
    screenRef.current?.stop();
    screenRef.current = null;
    setScreenTrack(null);
  }, []);

  const stop = useCallback(() => {
    stopScreen();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStream(null);
    setStatus("idle");
  }, [stopScreen]);

  // Ask for camera + mic; fall back to audio only, then to nothing.
  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setNotice(unsupportedNotice());
      setStatus("ready");
      setMicOn(false);
      setCamOn(false);
      return;
    }
    setStatus("loading");
    let s = null;
    let message = "";
    try {
      s = await navigator.mediaDevices.getUserMedia({ audio: AUDIO, video: VIDEO });
    } catch {
      try {
        s = await navigator.mediaDevices.getUserMedia({ audio: AUDIO });
        message = "Camera unavailable, so you'll join with audio only.";
      } catch {
        message = "Camera and microphone are blocked. Allow access in your browser's address bar, then try again.";
      }
    }
    // Some browsers hand back a camera track that has already ended (no usable
    // camera); treat that as having no camera rather than sending a black frame.
    s?.getTracks()
      .filter((t) => t.readyState === "ended")
      .forEach((t) => {
        s.removeTrack(t);
        if (t.kind === "video" && !message) message = "Camera unavailable, so you'll join with audio only.";
      });
    if (s && !s.getTracks().length) s = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = s;
    setNotice(message);
    setMicOn(!!s?.getAudioTracks().length);
    setCamOn(!!s?.getVideoTracks().length);
    setStatus("ready");
    publish();
    refreshDevices();
  }, [publish, refreshDevices]);

  useEffect(() => {
    const md = navigator.mediaDevices;
    if (!md?.addEventListener) return;
    md.addEventListener("devicechange", refreshDevices);
    return () => md.removeEventListener("devicechange", refreshDevices);
  }, [refreshDevices]);

  // Stop the camera and mic when the page goes away.
  useEffect(() => stop, [stop]);

  const toggle = useCallback(
    (kind) => {
      const tracks = kind === "audio" ? streamRef.current?.getAudioTracks() : streamRef.current?.getVideoTracks();
      if (!tracks?.length) return;
      const enabled = !tracks[0].enabled;
      tracks.forEach((t) => (t.enabled = enabled));
      (kind === "audio" ? setMicOn : setCamOn)(enabled);
    },
    []
  );

  // Swap one input device without dropping the call: the new track replaces the old one.
  const switchDevice = useCallback(
    async (kind, deviceId) => {
      if (kind === "audiooutput") {
        setSelected((p) => ({ ...p, audiooutput: deviceId }));
        return;
      }
      const s = streamRef.current;
      if (!s || !deviceId) return;
      const isAudio = kind === "audioinput";
      try {
        const fresh = await navigator.mediaDevices.getUserMedia(
          isAudio ? { audio: { ...AUDIO, deviceId: { exact: deviceId } } } : { video: { ...VIDEO, deviceId: { exact: deviceId } } }
        );
        const track = isAudio ? fresh.getAudioTracks()[0] : fresh.getVideoTracks()[0];
        const old = isAudio ? s.getAudioTracks()[0] : s.getVideoTracks()[0];
        track.enabled = old ? old.enabled : true;
        if (old) {
          s.removeTrack(old);
          old.stop();
        }
        s.addTrack(track);
        if (!old) (isAudio ? setMicOn : setCamOn)(true);
        setSelected((p) => ({ ...p, [kind]: deviceId }));
        publish();
      } catch {
        setNotice(`Couldn't switch to that ${isAudio ? "microphone" : "camera"}. It may be in use by another app.`);
      }
    },
    [publish]
  );

  const shareScreen = useCallback(async () => {
    if (!canShareScreen()) return;
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 15 } }, audio: false });
      const track = display.getVideoTracks()[0];
      track.contentHint = "detail";
      // The browser's own "Stop sharing" button ends the track.
      track.addEventListener("ended", () => {
        if (screenRef.current === track) stopScreen();
      });
      screenRef.current?.stop();
      screenRef.current = track;
      setScreenTrack(track);
    } catch {
      // The user closed the picker; nothing to do.
    }
  }, [stopScreen]);

  const audioTrack = stream?.getAudioTracks()[0] ?? null;
  const cameraTrack = stream?.getVideoTracks()[0] ?? null;

  return {
    stream,
    status,
    notice,
    setNotice,
    micOn,
    camOn,
    hasAudio: !!audioTrack,
    hasVideo: !!cameraTrack,
    devices,
    selected,
    sharing: !!screenTrack,
    screenTrack,
    // What we actually send: the screen replaces the camera while sharing.
    outgoing: { audio: audioTrack, video: screenTrack || cameraTrack },
    start,
    stop,
    toggleMic: () => toggle("audio"),
    toggleCam: () => toggle("video"),
    switchDevice,
    shareScreen,
    stopScreen,
  };
}
