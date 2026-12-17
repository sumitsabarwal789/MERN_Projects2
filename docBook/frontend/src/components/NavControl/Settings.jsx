import { useContext, useState } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { ArrowRight, CalendarCheck, ChevronRight, FileText, Info, Stethoscope, UserRound } from "lucide-react";
import { UserContext } from "../../context/contexts";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";
import Reveal from "../motion/Reveal";
import { localISODate } from "../../lib/dates";
import { splitBookings, useBookings } from "../Bookings/useBookings";
import { BookingCardSkeleton } from "../Bookings/BookingCard";
import { BookingList, SignInToSeeBookings } from "../Bookings/Bookings";

const ITEMS = [
  { href: "/settings/update", icon: UserRound, title: "Account", description: "Update your name or change your password." },
  {
    href: "/settings/doctor",
    icon: Stethoscope,
    title: "Doctor profile",
    description: "Register to give video consultations, and get the room key for each booked call.",
  },
  { href: "/about", icon: Info, title: "About", description: "Learn more about DocBook." },
  { href: "/license", icon: FileText, title: "License agreement", description: "The terms DocBook is offered under." },
];

const PREVIEW_COUNT = 3;

function MyBookingsSection() {
  const { isSignedIn, loading, bookings, error, reload } = useBookings();
  const [today] = useState(() => localISODate());
  const { upcoming, past } = splitBookings(bookings, today);

  return (
    <VStack gap={4}>
      <HStack justify="between" align="center" gap={3} wrap="wrap">
        <VStack gap={0.5}>
          <Heading level={2}>My bookings</Heading>
          {isSignedIn && !loading && !error && (
            <Text type="supporting" color="secondary">
              {upcoming.length} upcoming · {past.length} past
            </Text>
          )}
        </VStack>
        {isSignedIn && bookings.length > 0 && (
          <Button label="View all" variant="ghost" href="/bookings" endContent={<Icon icon={ArrowRight} />} />
        )}
      </HStack>

      {!isSignedIn ? (
        <Card padding={8}>
          <SignInToSeeBookings />
        </Card>
      ) : error ? (
        <Banner status="error" title={error} endContent={<Button label="Try again" size="sm" onClick={reload} />} />
      ) : loading ? (
        <VStack gap={3}>
          {Array.from({ length: 2 }, (_, i) => (
            <BookingCardSkeleton key={i} index={i} />
          ))}
        </VStack>
      ) : upcoming.length > 0 ? (
        <VStack gap={3}>
          <BookingList bookings={upcoming.slice(0, PREVIEW_COUNT)} today={today} isUpcoming />
          {upcoming.length > PREVIEW_COUNT && (
            <Text type="supporting" color="secondary" justify="center">
              +{upcoming.length - PREVIEW_COUNT} more upcoming
            </Text>
          )}
        </VStack>
      ) : (
        <Card padding={8}>
          <EmptyState
            isCompact
            icon={<Icon icon={CalendarCheck} />}
            title="No upcoming appointments"
            description={
              past.length > 0
                ? "Your past appointments are under View all."
                : "When you book a doctor, the appointment will appear here."
            }
            actions={<Button label="Book an appointment" variant="primary" href="/search" />}
          />
        </Card>
      )}
    </VStack>
  );
}

const Settings = () => {
  const { firstName } = useContext(UserContext);

  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <PageContainer width="max-w-3xl">
        <PageHeader
          eyebrow="Dashboard"
          title={firstName ? `Welcome back, ${firstName}` : "Your dashboard"}
          description="Your appointments and account, in one place."
        />

        <Reveal>
          <MyBookingsSection />
        </Reveal>

        <VStack gap={4}>
          <Heading level={2}>Account</Heading>
          <VStack gap={3}>
            {ITEMS.map((item, i) => (
              <Reveal key={item.href} delay={i * 0.05}>
                <ClickableCard label={item.title} href={item.href} padding={5} className="transition-shadow hover:ring-accent-soft">
                  <HStack gap={4} align="center">
                    <HStack justify="center" align="center" className="size-11 shrink-0 rounded-md bg-accent-muted">
                      <Icon icon={item.icon} color="accent" />
                    </HStack>
                    <VStack gap={0.5} className="flex-1">
                      <Text weight="semibold">{item.title}</Text>
                      <Text type="supporting" color="secondary">
                        {item.description}
                      </Text>
                    </VStack>
                    <Icon icon={ChevronRight} color="secondary" />
                  </HStack>
                </ClickableCard>
              </Reveal>
            ))}
          </VStack>
        </VStack>
      </PageContainer>
    </VStack>
  );
};

export default Settings;
