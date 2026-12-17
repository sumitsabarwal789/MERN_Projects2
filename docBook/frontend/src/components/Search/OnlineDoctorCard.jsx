import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Avatar } from "@astryxdesign/core/Avatar";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { ArrowRight, BadgeCheck, Clock, Languages, ShieldCheck, Video } from "lucide-react";
import { Token } from "@astryxdesign/core/Token";
import Reveal from "../motion/Reveal";
import BookingSteps from "./BookingSteps";
import { parseSlot } from "../../lib/consultWindow";
import { useNow } from "../../lib/useNow";

const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

// Minutes since midnight in India, where every slot is set.
const minutesInIndia = (now) => {
  const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .format(now)
    .split(":")
    .map(Number);
  return h * 60 + m;
};

// When the doctor is next available: a slot running now, a later slot today, or tomorrow's first.
function nextSlot(timings, now) {
  const slots = (timings ?? []).map((t) => ({ t, w: parseSlot(t) })).filter((s) => s.w);
  if (slots.length === 0) return null;
  const mins = minutesInIndia(now);
  const current = slots.find((s) => s.w.start <= mins && mins < s.w.end);
  if (current) return { variant: "success", isPulsing: true, text: `In a slot now, until ${current.t.split("-")[1]}` };
  const later = slots.find((s) => s.w.start > mins);
  if (later) return { variant: "accent", isPulsing: false, text: `Next slot today, ${later.t}` };
  return { variant: "neutral", isPulsing: false, text: `Next slot tomorrow, ${slots[0].t}` };
}

const STEPS = [
  "Book a slot and pay here.",
  "At your slot time, open My bookings and choose Join video consult.",
  "The doctor joins the same room. No app to install.",
];

// A 3D orbit round the avatar: two tilted rings spinning on different axes.
function OrbitAvatar({ name }) {
  return (
    <HStack justify="center" align="center" className="relative shrink-0 perspective-near transform-3d">
      <VStack aria-hidden className="orbit-ring" />
      <VStack aria-hidden className="orbit-ring orbit-ring-b" />
      <Avatar name={name} src="/image1.png" size="lg" />
      <HStack
        justify="center"
        align="center"
        className="absolute -right-1 -bottom-1 size-6 rounded-full bg-accent text-on-accent ring-2 ring-surface"
      >
        <Icon icon={Video} size="xsm" />
      </HStack>
    </HStack>
  );
}

function Stat({ icon, value, label }) {
  return (
    <VStack gap={1} padding={3} className="rounded-md border border-border bg-body">
      <Icon icon={icon} size="sm" color="accent" />
      <Text weight="semibold" hasTabularNumbers maxLines={1}>
        {value}
      </Text>
      <Text type="supporting" color="secondary" maxLines={1}>
        {label}
      </Text>
    </VStack>
  );
}

export default function OnlineDoctorCard({ doctor, email, isSubmitted, onFormSubmit, time, onPickTime, onBook, index = 0 }) {
  const now = useNow();
  const fee = doctor.fees?.online ?? 0;
  const slot = nextSlot(doctor.timings, now);
  const canBook = !!time && isSubmitted;
  const languages = doctor.languages ?? [];

  return (
    <Reveal delay={index * 0.05} className="h-full">
      <Card height="100%" padding={0} className="overflow-hidden">
        <VStack height="100%">
          {/* Who, and when they're next free */}
          <VStack gap={4} padding={6} className="relative isolate border-b border-border bg-linear-to-b from-accent-muted to-transparent">
            {/* The grid fades out toward its edges, so it sits on its own layer behind the text. */}
            <VStack aria-hidden className="absolute inset-0 -z-10 bg-grid" />
            <HStack gap={5} align="center">
              <OrbitAvatar name={doctor.name} />
              <VStack gap={0.5} className="min-w-0 flex-1">
                <Heading level={3} maxLines={1}>
                  {doctor.name}
                </Heading>
                <Text type="supporting" weight="semibold" color="accent" maxLines={1}>
                  {doctor.specialization}
                </Text>
                {doctor.qualification && (
                  <Text type="supporting" color="secondary" maxLines={1}>
                    {doctor.qualification}
                  </Text>
                )}
              </VStack>
              <VStack gap={0} align="end" className="shrink-0">
                <Text size="2xl" weight="bold" hasTabularNumbers>
                  {rupees(fee)}
                </Text>
                <Text type="supporting" color="secondary">
                  per consult
                </Text>
              </VStack>
            </HStack>
            {slot && (
              <HStack gap={2} align="center">
                <StatusDot variant={slot.variant} label={slot.text} isPulsing={slot.isPulsing} />
                <Text type="supporting" weight="medium">
                  {slot.text}
                </Text>
              </HStack>
            )}
          </VStack>

          {/* Wide cards (one doctor on the row) put the booking beside the details. */}
          <VStack padding={6} className="@container flex-1">
            <VStack gap={6} className="flex-1 @3xl:flex-row @3xl:items-start @3xl:gap-8">
              <VStack gap={5} className="min-w-0 flex-1">
                <Grid columns={3} gap={2}>
                  <Stat
                    icon={BadgeCheck}
                    value={doctor.experienceYears != null ? `${doctor.experienceYears} yrs` : "–"}
                    label="Experience"
                  />
                  <Stat icon={Languages} value={languages[0] ?? "–"} label={languages.length > 1 ? `+${languages.length - 1} more` : "Language"} />
                  <Stat icon={Clock} value={doctor.timings?.length ?? 0} label={doctor.timings?.length === 1 ? "Slot a day" : "Slots a day"} />
                </Grid>

                {doctor.about && (
                  <Text color="secondary" textWrap="pretty">
                    {doctor.about}
                  </Text>
                )}

                <MetadataList columns={2}>
                  <MetadataListItem label="Speaks">{languages.length ? languages.join(", ") : "–"}</MetadataListItem>
                  <MetadataListItem label="Reg. no.">{doctor.registrationNo || "–"}</MetadataListItem>
                  <MetadataListItem label="Doctor ID">{doctor.doctorId || "–"}</MetadataListItem>
                  <MetadataListItem label="Certificates">UG and PG on file</MetadataListItem>
                </MetadataList>
                {/* Only sent by the server to admins: the sample doctor this profile was claimed from. */}
                {doctor.adminId && (
                  <HStack>
                    <Token label={`Admin · registered with ${doctor.adminId}`} icon={<Icon icon={ShieldCheck} />} size="sm" />
                  </HStack>
                )}

                <Collapsible defaultIsOpen={false} trigger={<Text weight="medium">How a video consult works</Text>}>
                  <VStack gap={2} className="pt-2">
                    {STEPS.map((s, i) => (
                      <HStack key={s} gap={3} align="start">
                        <HStack justify="center" align="center" className="size-6 shrink-0 rounded-full bg-accent-muted">
                          <Text type="supporting" weight="semibold" color="accent">
                            {i + 1}
                          </Text>
                        </HStack>
                        <Text type="supporting" color="secondary">
                          {s}
                        </Text>
                      </HStack>
                    ))}
                  </VStack>
                </Collapsible>
              </VStack>

              <VStack gap={5} className="min-w-0 flex-1">
                <BookingSteps doctor={doctor} time={time} onPickTime={onPickTime} onFormSubmit={onFormSubmit} />

                <VStack gap={2} className="mt-auto">
                  {email ? (
                    <Button
                      label={`Book video consult · ${rupees(fee)}`}
                      variant="primary"
                      size="lg"
                      width="100%"
                      endContent={<Icon icon={ArrowRight} />}
                      isDisabled={!canBook}
                      disabledMessage={!isSubmitted ? "Save patient details first" : "Pick a time first"}
                      onClick={() => onBook("online", fee)}
                    />
                  ) : (
                    <Button label="Sign in to book" variant="primary" size="lg" width="100%" href="/SignIn" />
                  )}
                </VStack>
              </VStack>
            </VStack>
          </VStack>
        </VStack>
      </Card>
    </Reveal>
  );
}
