import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";
import { Token } from "@astryxdesign/core/Token";
import { Badge } from "@astryxdesign/core/Badge";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Spinner } from "@astryxdesign/core/Spinner";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { MediaTheme } from "@astryxdesign/core/theme";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Link2,
  Maximize,
  MessageSquare,
  Mic,
  MicOff,
  Minimize,
  MonitorUp,
  MonitorX,
  PhoneOff,
  RotateCcw,
  Search,
  Settings2,
  ShieldCheck,
  Stethoscope,
  SignalHigh,
  SignalLow,
  SignalMedium,
  Video,
  VideoOff,
} from "lucide-react";
import { UserContext, useSocket } from "../context/contexts";
import { PageBackdrop } from "../components/layout/Page";
import { canShareScreen, useLocalMedia } from "./consult/useLocalMedia";
import { useConsultCall } from "./consult/useConsultCall";
import Lobby from "./consult/Lobby";
import ChatPanel from "./consult/ChatPanel";
import { DevicePickers, RemoteAudio, VideoTile } from "./consult/parts";
import { loadRoomConsult, saveRoomConsult } from "./consult/consultSelection";
import { buildSummary, downloadText, formatDuration, playChime } from "./consult/helpers";

const roleKey = (code) => `consult-role:${code}`;
const notesKey = (code) => `consult-notes:${code}`;

const PHASES = {
  joining: { label: "Joining room", variant: "warning" },
  waiting: { label: "Waiting", variant: "warning" },
  connecting: { label: "Connecting", variant: "accent" },
  reconnecting: { label: "Reconnecting", variant: "warning" },
  connected: { label: "Live", variant: "success" },
};

const QUALITY = {
  good: { label: "Good connection", icon: SignalHigh, color: "success" },
  fair: { label: "Fair connection", icon: SignalMedium, color: "warning" },
  poor: { label: "Poor connection", icon: SignalLow, color: "error" },
};

function QualityChip({ quality }) {
  if (!quality) return null;
  const q = QUALITY[quality.level];
  const detail = [
    quality.rtt != null && `${Math.round(quality.rtt * 1000)} ms delay`,
    quality.loss != null && `${(quality.loss * 100).toFixed(1)}% packets lost`,
  ]
    .filter(Boolean)
    .join(" · ");
  return <Token label={q.label} icon={<Icon icon={q.icon} color={q.color} />} size="sm" description={detail || undefined} />;
}

function Timer({ startedAt }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return <Token label={formatDuration(now - startedAt)} size="sm" />;
}

function EndedScreen({ info, onRejoin, onDownload, onNew }) {
  const isError = info.reason === "error";
  const title = isError
    ? "Couldn't join the consultation"
    : info.reason === "closed"
      ? "The doctor ended the consultation"
      : "Consultation ended";
  const body = isError
    ? info.error
    : info.duration
      ? `You were connected for ${formatDuration(info.duration)}.`
      : "You left the room.";
  return (
    <Card padding={8} elevation="high" maxWidth={480} className="surface-glass mx-auto w-full">
      <VStack gap={5} hAlign="center">
        <HStack justify="center" align="center" className={`size-14 rounded-full ${isError ? "bg-muted" : "bg-accent-muted"}`}>
          <Icon icon={isError ? VideoOff : PhoneOff} size="lg" color={isError ? "error" : "accent"} />
        </HStack>
        <VStack gap={2} hAlign="center">
          <Heading level={1} justify="center">
            {title}
          </Heading>
          <Text color="secondary" justify="center">
            {body}
          </Text>
        </VStack>
        <VStack gap={2} className="w-full">
          {info.reason !== "closed" && (
            <Button label={isError ? "Try again" : "Rejoin"} variant="primary" width="100%" icon={<Icon icon={RotateCcw} />} onClick={onRejoin} />
          )}
          {onDownload && (
            <Button label="Download consultation summary" width="100%" icon={<Icon icon={Download} />} onClick={onDownload} />
          )}
          <Button label="New consultation" variant="ghost" width="100%" icon={<Icon icon={ArrowLeft} />} onClick={onNew} />
        </VStack>
      </VStack>
    </Card>
  );
}

export default function Room() {
  const { joiningCode: paramCode = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const socket = useSocket();
  const { email } = useContext(UserContext);

  const code = paramCode.trim().toLowerCase();
  const role = location.state?.role || sessionStorage.getItem(roleKey(code)) || "doctor";
  const otherRole = role === "patient" ? "doctor" : "patient";
  // The hospital and doctor this consultation is for. A patient must have picked one.
  const consult = location.state?.consult || (role === "patient" ? loadRoomConsult(code) : null);
  const needsDoctor = role === "patient" && !consult;

  const media = useLocalMedia();
  const [view, setView] = useState("lobby"); // lobby | call | ended
  const [sessionId, setSessionId] = useState(null);
  const [ended, setEnded] = useState(null); // { reason, duration, error }
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [seenCount, setSeenCount] = useState(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState("");
  const [notes, setNotes] = useState(() => sessionStorage.getItem(notesKey(code)) || "");
  const [summary, setSummary] = useState(null);
  const stageRef = useRef(null);
  const { screenTrack } = media;
  const screenStream = useMemo(() => (screenTrack ? new MediaStream([screenTrack]) : null), [screenTrack]);

  const call = useConsultCall({
    socket,
    code,
    role,
    email,
    consult: role === "patient" ? consult : null,
    sessionId,
    outgoing: media.outgoing,
    localState: { micOn: media.micOn, camOn: media.camOn, sharing: media.sharing },
  });

  useEffect(() => {
    if (code) sessionStorage.setItem(roleKey(code), role);
  }, [code, role]);

  const consultId = consult?.bookingId || "";
  useEffect(() => {
    if (code && role === "patient" && consult) saveRoomConsult(code, consult);
    // consultId stands in for the object, which is re-read every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, role, consultId]);

  useEffect(() => {
    if (code) sessionStorage.setItem(notesKey(code), notes);
  }, [code, notes]);

  // Start the camera for the lobby preview.
  const { status: mediaStatus, start: startMedia, stop: stopMedia } = media;
  useEffect(() => {
    if (view === "lobby" && mediaStatus === "idle") startMedia();
  }, [view, mediaStatus, startMedia]);

  // Release the camera once the call is over.
  useEffect(() => {
    if (view === "ended") stopMedia();
  }, [view, stopMedia]);

  // The doctor ended it for everyone: move to the ended screen (adjusted during render).
  if (call.closedBy && view === "call") {
    setView("ended");
    setEnded({ reason: "closed", duration: call.closedBy.duration });
    setSummary(buildSummary({ code, role, duration: call.closedBy.duration, messages: call.messages, notes }));
    setSessionId(null);
  }

  // Unread messages from the other person while the panel is closed.
  if (isPanelOpen && seenCount !== call.messages.length) setSeenCount(call.messages.length);
  const unread = isPanelOpen ? 0 : call.messages.slice(seenCount).filter((m) => m.role !== role).length;

  // Chime when the other person arrives or messages while the panel is closed.
  const remoteId = call.remotePeer?.id;
  useEffect(() => {
    if (remoteId) playChime();
  }, [remoteId]);
  useEffect(() => {
    if (unread > 0) playChime();
  }, [unread]);

  // Tab title shows the call state and unread count.
  useEffect(() => {
    if (view !== "call") return;
    const prev = document.title;
    document.title = `${unread ? `(${unread}) ` : ""}${call.phase === "connected" ? "Live" : "Waiting"} · DocBook consultation`;
    return () => {
      document.title = prev;
    };
  }, [view, unread, call.phase]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === stageRef.current && !!stageRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Keyboard shortcuts: M mutes, V toggles the camera (not while typing).
  const shortcuts = useRef({});
  useEffect(() => {
    shortcuts.current = { m: media.toggleMic, v: media.toggleCam };
  });
  useEffect(() => {
    if (view !== "call") return;
    const onKey = (e) => {
      const t = e.target;
      if (e.ctrlKey || e.metaKey || e.altKey || t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
      const fn = shortcuts.current[e.key.toLowerCase()];
      if (fn) {
        e.preventDefault();
        fn();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  // ---- Actions --------------------------------------------------------------
  const join = () => {
    setEnded(null);
    setSeenCount(0);
    setSessionId(Date.now());
    setView("call");
  };

  const leave = (forEveryone = false) => {
    if (forEveryone) call.endForEveryone();
    const duration = call.startedAt ? Date.now() - call.startedAt : 0;
    setEnded({ reason: "left", duration });
    setSummary(buildSummary({ code, role, duration, messages: call.messages, notes }));
    setSessionId(null);
    setView("ended");
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  const backToLobby = () => {
    setSessionId(null);
    setEnded(null);
    setView("lobby");
  };

  const copy = async (what) => {
    const text = what === "link" ? `${window.location.origin}/room/${code}` : code;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      media.setNotice("Couldn't access the clipboard. Copy the code manually.");
    }
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else stageRef.current?.requestFullscreen?.().catch(() => {});
  };

  // ---- Screens --------------------------------------------------------------
  const frame = (children, width = "max-w-6xl") => (
    <VStack className="relative isolate">
      <PageBackdrop />
      <VStack gap={6} className={`mx-auto w-full ${width} px-4 py-8 sm:px-6 lg:py-12`}>
        {children}
      </VStack>
    </VStack>
  );

  if (needsDoctor) {
    return frame(
      <Card padding={10} maxWidth={520} className="surface-glass mx-auto w-full">
        <EmptyState
          icon={<Icon icon={Stethoscope} />}
          title="Book a video consultation first"
          description='Pick a doctor, choose "Video" and pay the online fee. Then start the call from My bookings.'
          actions={
            <HStack gap={3} justify="center" wrap="wrap">
              <Button label="My bookings" onClick={() => navigate("/bookings")} />
              <Button label="Find a doctor" variant="primary" icon={<Icon icon={Search} />} onClick={() => navigate("/search")} />
            </HStack>
          }
        />
      </Card>,
      "max-w-3xl"
    );
  }

  const roomInfo = call.roomConsult || consult;

  if (view === "lobby") {
    return frame(
      <Lobby media={media} role={role} code={code} consult={roomInfo} onJoin={join} onBack={() => navigate("/confirm")} />,
      "max-w-5xl"
    );
  }

  if (view === "ended" || call.phase === "error") {
    const info = view === "ended" ? ended : { reason: "error", error: call.error };
    return frame(
      <EndedScreen
        info={info}
        onRejoin={info.reason === "error" ? () => setSessionId(Date.now()) : backToLobby}
        onDownload={summary && info.reason !== "error" ? () => downloadText(`docbook-consultation-${code}.txt`, summary) : null}
        onNew={() => navigate("/confirm")}
      />,
      "max-w-3xl"
    );
  }

  const { phase, remotePeer, remoteStream, remoteState } = call;
  const status = PHASES[phase] || PHASES.joining;
  const statusLabel = phase === "waiting" ? `Waiting for ${otherRole}` : status.label;
  const remoteName =
    (otherRole === "doctor" && roomInfo?.doctorName) || remotePeer?.email || (otherRole === "doctor" ? "Doctor" : "Patient");
  const showRemoteVideo = !!remoteStream?.getVideoTracks().length && (remoteState.camOn || remoteState.sharing) && phase === "connected";
  const isInRoom = ["waiting", "connecting", "connected"].includes(phase);
  const showSelfVideo = media.sharing || (media.camOn && media.hasVideo);

  const leaveControl =
    role === "doctor" ? (
      <DropdownMenu
        button={{ label: "Leave", variant: "destructive", isIconOnly: true, icon: <Icon icon={PhoneOff} /> }}
        hasChevron={false}
        placement="above"
        alignment="end"
        menuWidth={240}
        items={[
          { label: "Leave consultation", icon: PhoneOff, onClick: () => leave(false) },
          { label: "End for everyone", icon: PhoneOff, variant: "destructive", onClick: () => leave(true) },
        ]}
      />
    ) : (
      <IconButton label="Leave consultation" tooltip="Leave consultation" variant="destructive" icon={<Icon icon={PhoneOff} />} onClick={() => leave(false)} />
    );

  return frame(
    <>
      {/* Header */}
      <HStack justify="between" align="end" wrap="wrap" gap={3}>
        <VStack gap={1}>
          <Text type="label" color="accent" weight="semibold" className="uppercase tracking-widest">
            Live consultation
          </Text>
          <Heading level={1}>{remotePeer ? `With ${remoteName}` : `Waiting for the ${otherRole}`}</Heading>
          <Text type="supporting" color="secondary">
            {roomInfo
              ? `${roomInfo.doctorName}${roomInfo.specialization ? ` (${roomInfo.specialization})` : ""} · ${roomInfo.hospitalName} · `
              : ""}
            You&apos;re joining as {role} · code {code}
          </Text>
        </VStack>
        <HStack gap={2} align="center" wrap="wrap">
          <QualityChip quality={call.quality} />
          {call.startedAt && phase === "connected" && <Timer startedAt={call.startedAt} />}
          <HStack gap={1.5} align="center">
            <StatusDot variant={status.variant} label={statusLabel} isPulsing={phase !== "connected"} />
            <Text type="supporting" weight="medium">
              {statusLabel}
            </Text>
          </HStack>
        </HStack>
      </HStack>

      {media.notice && <Banner status="warning" title={media.notice} isDismissable onDismiss={() => media.setNotice("")} />}
      {phase === "reconnecting" && (
        <Banner status="warning" title="Connection interrupted" description="Trying to reconnect. This usually takes a few seconds." />
      )}

      <HStack gap={4} align="stretch" className="flex-col lg:flex-row">
        {/* Stage */}
        <section
          ref={stageRef}
          className={`relative w-full flex-1 overflow-hidden bg-black shadow-xl ${isFullscreen ? "" : "aspect-4/3 rounded-lg sm:aspect-video"}`}
        >
          <RemoteAudio stream={remoteStream} sinkId={media.selected.audiooutput} />
          {showRemoteVideo ? (
            <VideoTile stream={remoteStream} fit={remoteState.sharing ? "contain" : "cover"} />
          ) : (
            <MediaTheme mode="dark">
              <VStack hAlign="center" gap={4} padding={6} className="absolute inset-0 justify-center">
                {phase === "joining" || phase === "connecting" || phase === "reconnecting" ? (
                  <Spinner size="xl" label={phase === "joining" ? "Joining room" : `Connecting to ${remoteName}`} />
                ) : remotePeer ? (
                  <Avatar name={remoteName} size={96} />
                ) : (
                  <Avatar name={otherRole} size={96} />
                )}
                <Heading level={2} justify="center">
                  {phase === "waiting"
                    ? `Waiting for the ${otherRole} to join`
                    : phase === "joining"
                      ? "Getting your room ready…"
                      : phase === "connected"
                        ? `${remoteName} has their camera off`
                        : `Connecting to ${remoteName}…`}
                </Heading>
                {phase === "waiting" && role === "patient" && (
                  <VStack gap={2} hAlign="center">
                    <Text color="secondary" justify="center">
                      Share this code with your doctor so they can join.
                    </Text>
                    <HStack gap={2} align="center" padding={2} className="rounded-md border border-border">
                      <Text size="lg" weight="semibold" color="accent" className="px-2 font-mono tracking-wider">
                        {code}
                      </Text>
                      <Button
                        label={copied === "code" ? "Copied" : "Copy"}
                        size="sm"
                        variant="primary"
                        icon={<Icon icon={copied === "code" ? Check : Copy} />}
                        onClick={() => copy("code")}
                      />
                    </HStack>
                  </VStack>
                )}
              </VStack>
            </MediaTheme>
          )}

          <MediaTheme mode="dark">
            {/* Who's on the other end */}
            {remotePeer && (
              <HStack gap={2} align="center" padding={2} className="surface-glass absolute left-3 top-3 rounded-md">
                {!remoteState.micOn && <Icon icon={MicOff} size="sm" color="error" />}
                <Text type="supporting" weight="medium" maxLines={1}>
                  {remoteName}
                </Text>
                {remoteState.sharing && <Token label="Sharing screen" size="sm" icon={<Icon icon={MonitorUp} />} />}
              </HStack>
            )}

            {/* Self view */}
            <VStack className="absolute bottom-3 right-3 aspect-video w-32 overflow-hidden rounded-md border border-border bg-black shadow-xl sm:w-48 lg:w-56">
              {showSelfVideo && (screenStream || media.stream) ? (
                <VideoTile stream={media.sharing ? screenStream : media.stream} isMirrored={!media.sharing} fit={media.sharing ? "contain" : "cover"} />
              ) : (
                <VStack hAlign="center" className="size-full justify-center">
                  <Icon icon={VideoOff} color="secondary" />
                </VStack>
              )}
              <HStack gap={1} align="center" className="absolute bottom-1 left-2">
                {!media.micOn && <Icon icon={MicOff} size="xsm" color="error" />}
                <Text type="supporting">{media.sharing ? "Your screen" : "You"}</Text>
              </HStack>
            </VStack>
          </MediaTheme>
        </section>

        {isPanelOpen && (
          <VStack className="h-120 w-full lg:h-auto lg:w-88">
            <ChatPanel
              messages={call.messages}
              role={role}
              code={code}
              onSend={call.sendMessage}
              isInRoom={isInRoom}
              notes={notes}
              setNotes={setNotes}
              onClose={() => setIsPanelOpen(false)}
            />
          </VStack>
        )}
      </HStack>

      {/* Controls */}
      <VStack gap={3} hAlign="center">
        <HStack gap={2} align="center" justify="center" wrap="wrap" padding={2} className="surface-glass rounded-xl shadow-lg">
          <IconButton
            label={media.micOn ? "Mute microphone" : "Unmute microphone"}
            tooltip={`${media.micOn ? "Mute" : "Unmute"} (M)`}
            variant={media.micOn ? "secondary" : "destructive"}
            icon={<Icon icon={media.micOn ? Mic : MicOff} />}
            onClick={media.toggleMic}
            isDisabled={!media.hasAudio}
            size="lg"
          />
          <IconButton
            label={media.camOn ? "Turn camera off" : "Turn camera on"}
            tooltip={`${media.camOn ? "Turn camera off" : "Turn camera on"} (V)`}
            variant={media.camOn ? "secondary" : "destructive"}
            icon={<Icon icon={media.camOn ? Video : VideoOff} />}
            onClick={media.toggleCam}
            isDisabled={!media.hasVideo}
            size="lg"
          />
          {canShareScreen() && (
            <IconButton
              label={media.sharing ? "Stop sharing screen" : "Share screen"}
              tooltip={media.sharing ? "Stop sharing screen" : "Share your screen, e.g. a report"}
              variant={media.sharing ? "primary" : "secondary"}
              icon={<Icon icon={media.sharing ? MonitorX : MonitorUp} />}
              onClick={media.sharing ? media.stopScreen : media.shareScreen}
              size="lg"
            />
          )}
          <HStack gap={1} align="center">
            <IconButton
              label={isPanelOpen ? "Hide chat" : role === "doctor" ? "Chat and notes" : "Chat"}
              tooltip={isPanelOpen ? "Hide chat" : role === "doctor" ? "Chat and notes" : "Chat"}
              variant={isPanelOpen ? "primary" : "secondary"}
              icon={<Icon icon={MessageSquare} />}
              onClick={() => setIsPanelOpen((o) => !o)}
              size="lg"
            />
            {unread > 0 && <Badge label={unread} />}
          </HStack>
          <IconButton
            label="Device settings"
            tooltip="Camera, microphone and speaker"
            icon={<Icon icon={Settings2} />}
            onClick={() => setIsSettingsOpen(true)}
            size="lg"
          />
          <IconButton
            label="Copy invite link"
            tooltip={copied === "link" ? "Copied" : "Copy invite link"}
            icon={<Icon icon={copied === "link" ? Check : Link2} />}
            onClick={() => copy("link")}
            size="lg"
          />
          <IconButton
            label={isFullscreen ? "Exit full screen" : "Full screen"}
            tooltip={isFullscreen ? "Exit full screen" : "Full screen"}
            icon={<Icon icon={isFullscreen ? Minimize : Maximize} />}
            onClick={toggleFullscreen}
            size="lg"
          />
          {leaveControl}
        </HStack>
        <HStack gap={1.5} align="center">
          <Icon icon={ShieldCheck} size="sm" color="secondary" />
          <Text type="supporting" color="secondary" justify="center">
            Video and audio go directly between you and the {otherRole}, peer to peer.
          </Text>
        </HStack>
      </VStack>

      <Dialog isOpen={isSettingsOpen} onOpenChange={setIsSettingsOpen} width={440} purpose="form">
        <VStack gap={4}>
          <DialogHeader title="Devices" subtitle="Changes apply straight away." onOpenChange={setIsSettingsOpen} />
          <DevicePickers media={media} />
        </VStack>
      </Dialog>
    </>
  );
}
