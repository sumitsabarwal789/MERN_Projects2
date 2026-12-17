import { motion } from "motion/react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { BellRing, CalendarClock, House, LockKeyhole, MonitorSmartphone, ShieldCheck } from "lucide-react";
import { HeartbeatTrace } from "../Home/HeroFx";

// Each one is true of how DocBook's video consultations work.
const BENEFITS = [
  { icon: House, title: "No travel, no waiting room", body: "See the doctor from home, from work, or wherever you are." },
  {
    icon: CalendarClock,
    title: "Your slot, your room",
    body: "The room opens on the day you booked, during your time slot. Join from My bookings.",
  },
  {
    icon: LockKeyhole,
    title: "A private room for each booking",
    body: "Every consultation gets its own room code, and only the doctor you booked can join it.",
  },
  {
    icon: BellRing,
    title: "Your doctor knows you're there",
    body: "When you open the room, your doctor gets a notification with the code to join.",
  },
  {
    icon: ShieldCheck,
    title: "Credentials on file",
    body: "Every online doctor lists their medical registration number and has UG and PG certificates on file.",
  },
  {
    icon: MonitorSmartphone,
    title: "Nothing to install",
    body: "The call runs in your browser, on a phone or a computer.",
  },
];

const list = { hidden: {}, shown: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } } };
const item = {
  hidden: { opacity: 0, y: 16, filter: "blur(6px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

function Benefit({ icon, title, body }) {
  return (
    <motion.div variants={item} className="h-full">
      <HStack gap={4} align="start" padding={4} className="h-full rounded-lg border border-border bg-body/60 backdrop-blur-sm">
        <HStack justify="center" align="center" className="icon-halo size-11 shrink-0 rounded-full bg-accent-muted">
          <Icon icon={icon} color="accent" />
        </HStack>
        <VStack gap={1}>
          <Text weight="semibold">{title}</Text>
          <Text type="supporting" color="secondary" textWrap="pretty">
            {body}
          </Text>
        </VStack>
      </HStack>
    </motion.div>
  );
}

// Why consult online: a glowing panel with a heartbeat line and a light beam sweeping across it.
export default function OnlineBenefits() {
  return (
    <VStack gap={6} as="section" aria-labelledby="online-benefits" className="pt-8">
      <VStack gap={2} align="center">
        <Heading level={2} id="online-benefits" justify="center">
          Why see a doctor online
        </Heading>
        <Text color="secondary" justify="center" textWrap="balance" className="max-w-xl">
          The same doctor and the same care, without the trip.
        </Text>
      </VStack>

      <VStack padding={6} className="hud-frame relative isolate overflow-hidden rounded-xl border border-border bg-surface">
        <VStack aria-hidden className="absolute inset-0 -z-10 bg-grid" />
        <VStack aria-hidden className="scan-beam -z-10" />
        <HeartbeatTrace className="absolute inset-x-0 top-1/2 -z-10 h-24 w-full -translate-y-1/2 opacity-30" />

        <motion.div
          variants={list}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, margin: "-80px" }}
        >
          <Grid columns={{ minWidth: 280 }} gap={4}>
            {BENEFITS.map((b) => (
              <Benefit key={b.title} {...b} />
            ))}
          </Grid>
        </motion.div>
      </VStack>
    </VStack>
  );
}
