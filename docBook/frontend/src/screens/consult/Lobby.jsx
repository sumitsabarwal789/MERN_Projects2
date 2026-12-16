import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";
import { Token } from "@astryxdesign/core/Token";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Spinner } from "@astryxdesign/core/Spinner";
import { MediaTheme } from "@astryxdesign/core/theme";
import { ArrowLeft, Mic, MicOff, RotateCcw, Stethoscope, User, Video, VideoOff } from "lucide-react";
import { useAudioLevel } from "./useAudioLevel";
import { DevicePickers, VideoTile, ConsultDoctor } from "./parts";

export default function Lobby({ media, role, code, consult, onJoin, onBack }) {
  const level = useAudioLevel(media.stream, media.micOn);
  const loading = media.status !== "ready";
  const blocked = media.status === "ready" && !media.hasAudio && !media.hasVideo;

  return (
    <Grid columns={{ minWidth: 320, max: 2 }} gap={8} align="center">
      {/* Preview */}
      <VStack gap={3}>
        <section className="relative aspect-video w-full overflow-hidden rounded-lg bg-black shadow-lg">
          {media.stream && media.camOn && media.hasVideo ? (
            <VideoTile stream={media.stream} isMirrored />
          ) : (
            <MediaTheme mode="dark">
              <VStack hAlign="center" gap={3} className="absolute inset-0 justify-center">
                {loading ? (
                  <Spinner size="lg" label="Starting your camera" />
                ) : (
                  <>
                    <Icon icon={VideoOff} size="lg" color="secondary" />
                    <Text color="secondary">{media.hasVideo ? "Your camera is off" : "No camera"}</Text>
                  </>
                )}
              </VStack>
            </MediaTheme>
          )}
          <MediaTheme mode="dark">
            <HStack gap={2} justify="center" className="absolute inset-x-0 bottom-4">
              <IconButton
                label={media.micOn ? "Mute microphone" : "Unmute microphone"}
                tooltip={media.micOn ? "Mute microphone" : "Unmute microphone"}
                variant={media.micOn ? "secondary" : "destructive"}
                icon={<Icon icon={media.micOn ? Mic : MicOff} />}
                onClick={media.toggleMic}
                isDisabled={!media.hasAudio}
                size="lg"
              />
              <IconButton
                label={media.camOn ? "Turn camera off" : "Turn camera on"}
                tooltip={media.camOn ? "Turn camera off" : "Turn camera on"}
                variant={media.camOn ? "secondary" : "destructive"}
                icon={<Icon icon={media.camOn ? Video : VideoOff} />}
                onClick={media.toggleCam}
                isDisabled={!media.hasVideo}
                size="lg"
              />
            </HStack>
          </MediaTheme>
        </section>
        {media.hasAudio && (
          <ProgressBar
            label={media.micOn ? "Microphone level: speak to test" : "Microphone muted"}
            value={Math.round(level * 100)}
            max={100}
            variant={media.micOn ? "accent" : "neutral"}
          />
        )}
      </VStack>

      {/* Join */}
      <Card padding={8} elevation="med">
        <VStack gap={5}>
          <VStack gap={2}>
            <HStack gap={2}>
              <Token label={`Joining as ${role}`} icon={<Icon icon={role === "doctor" ? Stethoscope : User} />} size="sm" />
              <Token label={code} size="sm" />
            </HStack>
            <Heading level={1} type="display-3">
              Ready to join?
            </Heading>
            <Text color="secondary">
              Check your camera and microphone. You can change them during the call too.
            </Text>
          </VStack>

          {consult && <ConsultDoctor consult={consult} />}

          {media.notice && <Banner status={blocked ? "error" : "warning"} title={media.notice} />}

          <DevicePickers media={media} />

          <VStack gap={2}>
            <Button
              label="Join consultation"
              variant="primary"
              size="lg"
              width="100%"
              icon={<Icon icon={Video} />}
              onClick={onJoin}
              isDisabled={loading}
            />
            <HStack gap={2}>
              {blocked && (
                <Button label="Try camera again" icon={<Icon icon={RotateCcw} />} onClick={media.start} width="100%" />
              )}
              <Button label="Back" variant="ghost" icon={<Icon icon={ArrowLeft} />} onClick={onBack} width="100%" />
            </HStack>
          </VStack>
        </VStack>
      </Card>
    </Grid>
  );
}
