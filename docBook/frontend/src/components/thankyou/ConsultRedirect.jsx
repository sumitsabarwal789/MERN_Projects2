import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Video } from "lucide-react";
import { useHospitalDoctorStore } from "../store";
import { generateCode, saveRoomConsult, saveSelection } from "../../screens/consult/consultSelection";

const DELAY = 5; // seconds
const openedKey = (bookingId) => `consult-opened:${bookingId}`;

/**
 * After paying for an online consultation: counts down, then opens the video room
 * for that booking. "Join now" skips the wait and "Stay on this page" stops it.
 */
export default function ConsultRedirect({ consult }) {
  const navigate = useNavigate();
  const setJoiningCode = useHospitalDoctorStore((s) => s.setJoiningCode);
  const [seconds, setSeconds] = useState(DELAY);
  // Coming back here (e.g. with Back) after the room was opened shouldn't bounce again.
  const [isPaused, setIsPaused] = useState(() => !!sessionStorage.getItem(openedKey(consult.bookingId)));
  const hasLeft = useRef(false);

  const join = useCallback(() => {
    if (hasLeft.current) return; // the countdown and a click can both fire
    hasLeft.current = true;
    sessionStorage.setItem(openedKey(consult.bookingId), "1");
    const code = generateCode();
    setJoiningCode(code);
    saveSelection(consult);
    saveRoomConsult(code, consult);
    sessionStorage.setItem(`consult-role:${code}`, "patient");
    navigate(`/room/${code}`, { state: { role: "patient", consult } });
  }, [consult, navigate, setJoiningCode]);

  useEffect(() => {
    if (isPaused) return;
    if (seconds <= 0) {
      join();
      return;
    }
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds, isPaused, join]);

  return (
    <VStack gap={4} padding={5} className="rounded-lg border border-border bg-accent-muted">
      <HStack gap={3} align="center">
        <HStack justify="center" align="center" className="size-10 shrink-0 rounded-full bg-accent-bg text-on-accent">
          <Icon icon={Video} size="sm" />
        </HStack>
        <VStack gap={0.5} className="min-w-0">
          <Text weight="semibold">Your video consultation room is ready</Text>
          <Text type="supporting" color="secondary" aria-live="polite">
            {isPaused
              ? "Join whenever you're ready. You can also start it later from My bookings."
              : `Taking you there in ${seconds} second${seconds === 1 ? "" : "s"}…`}
          </Text>
        </VStack>
      </HStack>

      {!isPaused && (
        <ProgressBar label="Time until the room opens" isLabelHidden value={DELAY - seconds} max={DELAY} />
      )}

      <HStack gap={2} wrap="wrap">
        <Button label="Join video consultation now" variant="primary" icon={<Icon icon={Video} />} onClick={join} />
        {!isPaused && <Button label="Stay on this page" variant="ghost" onClick={() => setIsPaused(true)} />}
      </HStack>
    </VStack>
  );
}
