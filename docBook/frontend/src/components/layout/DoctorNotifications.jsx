import { useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Popover } from "@astryxdesign/core/Popover";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";
import { Bell, BellRing, Check, Copy, Video } from "lucide-react";
import { UserContext, useSocket } from "../../context/contexts";

const FALLBACK_POLL_MS = 60_000;
const authHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("jwtToken")}` } });

function WaitingPatient({ n, onJoin }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(n.roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the code is on screen to copy by hand */
    }
  };
  return (
    <VStack gap={2} padding={3}>
      <Text weight="semibold">{n.patientName || "Your patient"} is waiting</Text>
      <Text type="supporting" color="secondary">
        {n.time ? `${n.time} (IST) slot. ` : ""}Join with this code:
      </Text>
      <HStack gap={2} align="center">
        <Text weight="semibold" color="accent" className="flex-1 truncate font-mono tracking-wider">
          {n.roomCode}
        </Text>
        <IconButton label={copied ? "Copied" : "Copy code"} size="sm" variant="ghost" icon={<Icon icon={copied ? Check : Copy} />} onClick={copy} />
        <Button label="Join" size="sm" variant="primary" icon={<Icon icon={Video} />} onClick={() => onJoin(n.roomCode)} />
      </HStack>
    </VStack>
  );
}

/**
 * Navbar bell for registered doctors. When a patient opens the room for one of their
 * bookings, the server pushes it here with the code to join. Renders nothing for
 * anyone who isn't a registered doctor.
 */
export default function DoctorNotifications() {
  const { url, email } = useContext(UserContext);
  const socket = useSocket();
  const navigate = useNavigate();
  const [isDoctor, setIsDoctor] = useState(false);
  const [waiting, setWaiting] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  // Only signed-in users with a doctor profile get the bell.
  useEffect(() => {
    if (!email) return;
    let alive = true;
    axios
      .get(`${url}/api/doctor/profile`, authHeaders())
      .then(({ data }) => alive && setIsDoctor(!!data.profile))
      .catch(() => alive && setIsDoctor(false));
    return () => {
      alive = false;
    };
  }, [url, email]);

  // The rooms patients have open right now, with their codes.
  const refresh = useCallback(async () => {
    try {
      const { data } = await axios.get(`${url}/api/doctor/consultations`, authHeaders());
      setWaiting((data.consultations ?? []).filter((c) => c.roomCode));
    } catch {
      /* keep what we have; the next push or poll retries */
    }
  }, [url]);

  useEffect(() => {
    if (!isDoctor || !socket) return;
    const subscribe = () => socket.emit("doctor:subscribe", { token: localStorage.getItem("jwtToken") });
    const onOpened = () => {
      refresh();
      setIsOpen(true); // show the code straight away
    };
    subscribe();
    const first = setTimeout(refresh, 0);
    socket.on("connect", subscribe); // a reconnect starts a new server-side socket
    socket.on("doctor:room-opened", onOpened);
    socket.on("doctor:room-closed", refresh);
    const poll = setInterval(refresh, FALLBACK_POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(poll);
      socket.off("connect", subscribe);
      socket.off("doctor:room-opened", onOpened);
      socket.off("doctor:room-closed", refresh);
      socket.emit("doctor:unsubscribe");
    };
  }, [isDoctor, socket, refresh]);

  if (!email || !isDoctor) return null;

  const count = waiting.length;
  const join = (code) => {
    setIsOpen(false);
    navigate(`/room/${code}`, { state: { role: "doctor" } });
  };

  return (
    <Popover
      label="Notifications"
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      placement="bottom"
      alignment="end"
      width={320}
      padding={0}
      content={
        <VStack>
          <VStack gap={0.5} padding={3}>
            <Text weight="semibold">Notifications</Text>
            <Text type="supporting" color="secondary">
              {count ? "Patients waiting in their rooms" : "No patients waiting right now"}
            </Text>
          </VStack>
          <Divider />
          {count === 0 ? (
            <Text type="supporting" color="secondary" className="p-3">
              When a patient opens the room for a consultation booked with you, the code to join appears here.
            </Text>
          ) : (
            waiting.map((n, i) => (
              <VStack key={n.id}>
                {i > 0 && <Divider />}
                <WaitingPatient n={n} onJoin={join} />
              </VStack>
            ))
          )}
          <Divider />
          <VStack padding={2}>
            <Button
              label="Open doctor dashboard"
              variant="ghost"
              size="sm"
              width="100%"
              onClick={() => {
                setIsOpen(false);
                navigate("/settings/doctor");
              }}
            />
          </VStack>
        </VStack>
      }
    >
      <HStack gap={1} align="center">
        <IconButton
          label={count ? `Notifications: ${count} patient${count === 1 ? "" : "s"} waiting` : "Notifications"}
          tooltip="Notifications"
          variant={count ? "primary" : "ghost"}
          icon={<Icon icon={count ? BellRing : Bell} className={count ? "motion-safe:animate-pulse" : ""} />}
        />
        {count > 0 && <Badge label={count} variant="error" />}
      </HStack>
    </Popover>
  );
}
