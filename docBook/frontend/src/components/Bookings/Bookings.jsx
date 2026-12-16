import { useState } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { CalendarCheck, CalendarX, LogIn } from "lucide-react";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";
import Reveal from "../motion/Reveal";
import { localISODate } from "../../lib/dates";
import { splitBookings, useBookings } from "./useBookings";
import { BookingCard, BookingCardSkeleton } from "./BookingCard";

export function SignInToSeeBookings() {
  return (
    <EmptyState
      icon={<Icon icon={LogIn} />}
      title="Sign in to see your bookings"
      description="Appointments you book while signed in show up here."
      actions={<Button label="Sign in" variant="primary" href="/SignIn" />}
    />
  );
}

export function BookingList({ bookings, today, isUpcoming }) {
  return (
    <VStack gap={3}>
      {bookings.map((b, i) => (
        <Reveal key={b._id} delay={Math.min(i, 6) * 0.04}>
          <BookingCard booking={b} today={today} isUpcoming={isUpcoming} />
        </Reveal>
      ))}
    </VStack>
  );
}

export default function Bookings() {
  const { isSignedIn, loading, bookings, error, reload } = useBookings();
  const [today] = useState(() => localISODate());
  const [tab, setTab] = useState("upcoming");
  const { upcoming, past } = splitBookings(bookings, today);
  const shown = tab === "upcoming" ? upcoming : past;

  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <PageContainer width="max-w-3xl">
        <PageHeader eyebrow="Dashboard" title="My bookings" description="Every appointment you've booked with DocBook." />

        {!isSignedIn ? (
          <Card padding={10}>
            <SignInToSeeBookings />
          </Card>
        ) : (
          <VStack gap={5}>
            <HStack justify="between" align="center" wrap="wrap" gap={3}>
              <SegmentedControl label="Show bookings" value={tab} onChange={setTab}>
                <SegmentedControlItem value="upcoming" label={`Upcoming${loading ? "" : ` (${upcoming.length})`}`} />
                <SegmentedControlItem value="past" label={`Past${loading ? "" : ` (${past.length})`}`} />
              </SegmentedControl>
              <Button label="Book an appointment" variant="primary" href="/search" />
            </HStack>

            {error && (
              <Banner status="error" title={error} endContent={<Button label="Try again" size="sm" onClick={reload} />} />
            )}

            {loading ? (
              <VStack gap={3}>
                {Array.from({ length: 3 }, (_, i) => (
                  <BookingCardSkeleton key={i} index={i} />
                ))}
              </VStack>
            ) : shown.length > 0 ? (
              <BookingList bookings={shown} today={today} isUpcoming={tab === "upcoming"} />
            ) : (
              !error && (
                <Card padding={10}>
                  <EmptyState
                    icon={<Icon icon={tab === "upcoming" ? CalendarCheck : CalendarX} />}
                    title={tab === "upcoming" ? "No upcoming appointments" : "No past appointments"}
                    description={
                      tab === "upcoming"
                        ? "When you book a doctor, the appointment will appear here."
                        : "Appointments move here once their day has passed."
                    }
                    actions={tab === "upcoming" ? <Button label="Find a hospital" href="/search" /> : undefined}
                  />
                </Card>
              )
            )}
          </VStack>
        )}
      </PageContainer>
    </VStack>
  );
}
