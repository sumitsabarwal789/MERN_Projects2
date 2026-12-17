import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Banner } from "@astryxdesign/core/Banner";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { ArrowLeft, ArrowRight, Building2, CalendarCheck, Check, Copy, KeyRound, RefreshCw, Search, Stethoscope, User, Video, X } from "lucide-react";
import { useSocket } from "../context/contexts";
import { useHospitalDoctorStore } from "../components/store";
import { PageBackdrop } from "../components/layout/Page";
import Reveal from "../components/motion/Reveal";
import { generateCode, loadSelection, saveRoomConsult } from "./consult/consultSelection";
import { ConsultDoctor } from "./consult/parts";
import { consultStatus, consultWindow, formatIST } from "../lib/consultWindow";
import { useNow } from "../lib/useNow";


function RoleCard({ icon, title, description, onClick }) {
  return (
    <ClickableCard label={title} onClick={onClick} padding={5} className="transition-shadow hover:ring-accent-soft">
      <HStack gap={4} align="center">
        <HStack justify="center" align="center" className="size-12 shrink-0 rounded-md bg-accent-muted">
          <Icon icon={icon} color="accent" />
        </HStack>
        <VStack gap={1} className="flex-1">
          <Text weight="semibold">{title}</Text>
          <Text type="supporting" color="secondary">
            {description}
          </Text>
        </VStack>
        <Icon icon={ArrowRight} color="secondary" />
      </HStack>
    </ClickableCard>
  );
}

export default function Confirm() {
  const navigate = useNavigate();
  const location = useLocation();
  const socket = useSocket();
  const [consult] = useState(() => location.state?.consult || loadSelection());
  const { joiningCode, setJoiningCode } = useHospitalDoctorStore();

  // Coming from a doctor's card means you're the patient.
  const [role, setRole] = useState(() => (location.state?.consult ? "patient" : ""));
  const [doctorCode, setDoctorCode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);
  // The room opens only on the booking's date, within its time slot. The server checks too.
  const now = useNow();
  const callStatus = consult ? consultStatus(consult.date, consult.time, now) : null;
  const slotMessage = {
    early: consult && callStatus === "early" ? `Your consultation opens at ${formatIST(consultWindow(consult.date, consult.time).startsAt)} (IST). Come back to My bookings then.` : "",
    ended: "The time slot for this consultation has passed.",
    unknown: "This booking has no time slot, so its consultation can't be opened.",
  }[callStatus];

  useEffect(() => {
    if (role === "patient" && consult && !joiningCode) setJoiningCode(generateCode());
  }, [role, consult, joiningCode, setJoiningCode]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(joiningCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn't access the clipboard. Copy the code manually.");
    }
  };

  const startAsPatient = () => {
    if (!consult || callStatus !== "open") return;
    saveRoomConsult(joiningCode, consult);
    navigate(`/room/${joiningCode}`, { state: { role: "patient", consult } });
  };

  const joinAsDoctor = (e) => {
    e.preventDefault();
    const code = doctorCode.trim().toLowerCase();
    if (!code) return setError("Enter the code the patient shared with you.");
    if (!socket?.connected) {
      return setError("Can't reach the server right now. Check your connection and try again.");
    }
    setChecking(true);
    setError("");
    socket.timeout(5000).emit("room:check", { joiningCode: code }, (err, res) => {
      setChecking(false);
      if (err) return setError("The server didn't respond. Please try again.");
      if (!res.exists)
        return setError("No active consultation for this code. Make sure the patient is waiting in their room.");
      if (res.full) return setError("This consultation already has a doctor.");
      navigate(`/room/${code}`, { state: { role: "doctor", consult: res.consult } });
    });
  };

  const back = () => {
    setRole("");
    setError("");
  };

  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <VStack className="mx-auto w-full max-w-lg px-5 py-14 sm:px-8 lg:py-24">
        <Reveal>
          <Card padding={8} elevation="high" className="surface-glass">
            <VStack gap={6}>
              <HStack justify="between" align="start">
                <HStack gap={3} align="center">
                  <HStack justify="center" align="center" className="size-11 rounded-md bg-accent-muted">
                    <Icon icon={Video} color="accent" />
                  </HStack>
                  <VStack gap={0.5}>
                    <Heading level={1}>Live consultation</Heading>
                    <Text type="supporting" color="secondary">
                      Private one-on-one video call
                    </Text>
                  </VStack>
                </HStack>
                <IconButton label="Close" variant="ghost" icon={<Icon icon={X} />} onClick={() => navigate("/search")} />
              </HStack>

              {!role && (
                <VStack gap={3}>
                  <Text color="secondary">How are you joining today?</Text>
                  <RoleCard
                    icon={User}
                    title="I'm a patient"
                    description={
                      consult
                        ? `Open a room for your consultation with ${consult.doctorName}.`
                        : "Start the video consultation you booked and paid for."
                    }
                    onClick={() => setRole("patient")}
                  />
                  <RoleCard
                    icon={Stethoscope}
                    title="I'm a doctor"
                    description="Join with the code your patient shared. Registered doctors find the key under Doctor profile in their account."
                    onClick={() => setRole("doctor")}
                  />
                </VStack>
              )}

              {role === "patient" && !consult && (
                <VStack gap={4}>
                  <EmptyState
                    icon={<Icon icon={Building2} />}
                    title="Book a video consultation first"
                    description='Pick a doctor, choose "Video" and pay the online fee. Then start the call from My bookings.'
                    actions={
                      <HStack gap={3} justify="center" wrap="wrap">
                        <Button label="My bookings" icon={<Icon icon={CalendarCheck} />} onClick={() => navigate("/bookings")} />
                        <Button label="Find an online doctor" variant="primary" icon={<Icon icon={Search} />} onClick={() => navigate("/online-doctors")} />
                      </HStack>
                    }
                  />
                </VStack>
              )}

              {role === "patient" && consult && (
                <VStack gap={4}>
                  <VStack gap={2}>
                    <Text type="label" color="secondary">
                      Consultation with
                    </Text>
                    <ConsultDoctor consult={consult} />
                  </VStack>
                  <VStack gap={1}>
                    <Heading level={2}>Your consultation code</Heading>
                    <Text color="secondary">
                      Send this code to your doctor, then open your room and wait for them to join.
                    </Text>
                  </VStack>
                  <HStack gap={2} align="center" padding={3} className="rounded-md border border-border bg-body">
                    <Icon icon={KeyRound} size="sm" color="secondary" />
                    <Text size="xl" weight="semibold" color="accent" className="flex-1 truncate font-mono tracking-wider">
                      {joiningCode || "…"}
                    </Text>
                    <Button
                      label={copied ? "Copied" : "Copy"}
                      size="sm"
                      icon={<Icon icon={copied ? Check : Copy} />}
                      onClick={copyCode}
                      isDisabled={!joiningCode}
                    />
                  </HStack>
                  <HStack>
                    <Button
                      label="Generate a new code"
                      variant="ghost"
                      size="sm"
                      icon={<Icon icon={RefreshCw} />}
                      onClick={() => setJoiningCode(generateCode())}
                    />
                  </HStack>
                  {slotMessage && <Banner status="warning" title={slotMessage} />}
                  {error && <Banner status="error" title={error} />}
                  <HStack gap={3}>
                    <Button label="Back" icon={<Icon icon={ArrowLeft} />} onClick={back} className="shrink-0" />
                    <Button
                      label="Open my room"
                      variant="primary"
                      width="100%"
                      endContent={<Icon icon={ArrowRight} />}
                      onClick={startAsPatient}
                      isDisabled={!joiningCode || callStatus !== "open"}
                    />
                  </HStack>
                </VStack>
              )}

              {role === "doctor" && (
                <form onSubmit={joinAsDoctor}>
                  <VStack gap={4}>
                    <VStack gap={1}>
                      <Heading level={2}>Join a consultation</Heading>
                      <Text color="secondary">Enter the code your patient shared with you.</Text>
                    </VStack>
                    <TextInput
                      label="Joining code"
                      isLabelHidden
                      size="lg"
                      startIcon={<Icon icon={KeyRound} />}
                      placeholder="e.g. k7f-q2m-x9p"
                      autoComplete="off"
                      autoFocus
                      value={doctorCode}
                      onChange={(v) => {
                        setDoctorCode(v);
                        setError("");
                      }}
                    />
                    {error && <Banner status="error" title={error} />}
                    <HStack gap={3}>
                      <Button label="Back" icon={<Icon icon={ArrowLeft} />} onClick={back} className="shrink-0" />
                      <Button
                        label={checking ? "Checking code…" : "Join consultation"}
                        type="submit"
                        variant="primary"
                        width="100%"
                        isLoading={checking}
                        isDisabled={!doctorCode.trim()}
                      />
                    </HStack>
                  </VStack>
                </form>
              )}
            </VStack>
          </Card>
        </Reveal>
      </VStack>
    </VStack>
  );
}
