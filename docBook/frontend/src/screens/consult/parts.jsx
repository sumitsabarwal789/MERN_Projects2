import { useEffect, useRef } from "react";
import { Selector } from "@astryxdesign/core/Selector";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Avatar } from "@astryxdesign/core/Avatar";
import { canPickSpeaker } from "./useLocalMedia";

// Video only; sound plays through RemoteAudio so it keeps going when the video is hidden.
export function VideoTile({ stream, isMirrored = false, fit = "cover", className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream || null;
  }, [stream]);
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted
      className={`size-full ${fit === "contain" ? "object-contain" : "object-cover"} ${isMirrored ? "-scale-x-100" : ""} ${className}`}
    />
  );
}

export function RemoteAudio({ stream, sinkId }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.srcObject = stream || null;
    if (stream) el.play?.().catch(() => {});
  }, [stream]);
  useEffect(() => {
    const el = ref.current;
    if (el && sinkId && canPickSpeaker()) el.setSinkId(sinkId).catch(() => {});
  }, [sinkId]);
  return <audio ref={ref} autoPlay hidden />;
}

// Camera, microphone and (where the browser allows it) speaker pickers.
export function DevicePickers({ media }) {
  const { devices, selected, switchDevice, hasVideo, hasAudio } = media;
  return (
    <VStack gap={3}>
      <Selector
        label="Camera"
        placeholder={devices.videoinput.length ? "Choose a camera" : "No camera found"}
        options={devices.videoinput}
        value={selected.videoinput || null}
        onChange={(v) => v && switchDevice("videoinput", v)}
        isDisabled={!devices.videoinput.length || !hasVideo}
        width="100%"
      />
      <Selector
        label="Microphone"
        placeholder={devices.audioinput.length ? "Choose a microphone" : "No microphone found"}
        options={devices.audioinput}
        value={selected.audioinput || null}
        onChange={(v) => v && switchDevice("audioinput", v)}
        isDisabled={!devices.audioinput.length || !hasAudio}
        width="100%"
      />
      {canPickSpeaker() && devices.audiooutput.length > 0 && (
        <Selector
          label="Speaker"
          options={devices.audiooutput}
          value={selected.audiooutput || null}
          onChange={(v) => v && switchDevice("audiooutput", v)}
          width="100%"
        />
      )}
    </VStack>
  );
}

const formatDay = (iso) =>
  iso ? new Date(`${iso}T00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "";

/** Who the consultation is with. */
export function ConsultDoctor({ consult, action }) {
  return (
    <HStack gap={3} align="center" padding={3} className="rounded-md border border-border bg-body">
      <Avatar name={consult.doctorName.replace(/^dr\.?\s+/i, "")} size="md" />
      <VStack gap={0.5} className="min-w-0 flex-1">
        <Text weight="semibold" maxLines={1}>
          {consult.doctorName}
        </Text>
        {consult.specialization && (
          <Text type="supporting" color="secondary" maxLines={1}>
            {consult.specialization}
          </Text>
        )}
        <Text type="supporting" color="secondary" maxLines={2}>
          {consult.hospitalName}
        </Text>
        {(consult.date || consult.time) && (
          <Text type="supporting" color="secondary" maxLines={1}>
            Booked for {[formatDay(consult.date), consult.time].filter(Boolean).join(" · ")}
          </Text>
        )}
      </VStack>
      {action}
    </HStack>
  );
}
