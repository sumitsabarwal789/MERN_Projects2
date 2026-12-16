import { Grid } from "@astryxdesign/core/Grid";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { Divider } from "@astryxdesign/core/Divider";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { CalendarDays, Clock, Stethoscope } from "lucide-react";
import Reveal from "../motion/Reveal";
import TiltCard from "../motion/TiltCard";
import { PageBackdrop } from "../layout/Page";

// Decorative ticket that shows what a booking looks like. Illustration only.
function SampleTicket() {
  return (
    <TiltCard max={14}>
      <Card padding={6} elevation="high" className="surface-glass w-80">
        <VStack gap={5}>
          <HStack justify="between" align="center">
            <Text type="label" color="secondary">
              Appointment
            </Text>
            <StatusDot variant="success" label="Confirmed" />
          </HStack>
          <HStack gap={3} align="center">
            <HStack padding={3} className="rounded-md bg-accent-muted">
              <Icon icon={Stethoscope} color="accent" />
            </HStack>
            <VStack gap={0.5}>
              <Text weight="semibold">General physician</Text>
              <Text type="supporting" color="secondary">
                City Care Hospital
              </Text>
            </VStack>
          </HStack>
          <Divider />
          <HStack justify="between">
            <HStack gap={2} align="center">
              <Icon icon={CalendarDays} size="sm" color="secondary" />
              <Text type="supporting">Tomorrow</Text>
            </HStack>
            <HStack gap={2} align="center">
              <Icon icon={Clock} size="sm" color="secondary" />
              <Text type="supporting">10:30 AM</Text>
            </HStack>
          </HStack>
        </VStack>
      </Card>
    </TiltCard>
  );
}

export default function AuthFrame({ title, subtitle, children, footer }) {
  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <Grid columns={{ minWidth: 340, max: 2 }} gap={10} align="center" className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 lg:py-24">
        <Reveal>
          <Card padding={8} elevation="med" maxWidth={460} className="mx-auto w-full">
            <VStack gap={6}>
              <VStack gap={2}>
                <Heading level={1} type="display-3">
                  {title}
                </Heading>
                <Text color="secondary">{subtitle}</Text>
              </VStack>
              {children}
              {footer}
            </VStack>
          </Card>
        </Reveal>
        <VStack hAlign="center" gap={6} className="hidden md:flex">
          <SampleTicket />
          <Text color="secondary" justify="center" className="max-w-xs">
            Book in minutes, get a confirmation instantly, and keep every appointment in one place.
          </Text>
        </VStack>
      </Grid>
    </VStack>
  );
}
