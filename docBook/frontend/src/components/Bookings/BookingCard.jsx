import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { Token } from "@astryxdesign/core/Token";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Building2, Clock, UserRound } from "lucide-react";
import { parseISODate } from "../../lib/dates";

function relativeDay(date, today) {
  if (!date) return null;
  if (date === today) return "Today";
  const t = parseISODate(today);
  t.setDate(t.getDate() + 1);
  const tomorrow = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  return date === tomorrow ? "Tomorrow" : null;
}

export function BookingCard({ booking, today, isUpcoming }) {
  const day = booking.date ? parseISODate(booking.date) : null;
  const relative = isUpcoming ? relativeDay(booking.date, today) : null;
  const cancelled = booking.status === "cancelled";

  return (
    <Card padding={5} className={isUpcoming ? "transition-shadow hover:ring-accent-soft" : ""}>
      <HStack gap={5} align="center">
        {/* Calendar-style date block */}
        <VStack
          hAlign="center"
          gap={0}
          padding={2}
          className={`w-16 shrink-0 rounded-md ${isUpcoming ? "bg-accent-muted" : "bg-muted"}`}
        >
          <Text type="label" color={isUpcoming ? "accent" : "secondary"} className="uppercase">
            {day ? day.toLocaleDateString("en-IN", { month: "short" }) : "—"}
          </Text>
          <Text size="2xl" weight="bold" hasTabularNumbers>
            {day ? day.getDate() : "?"}
          </Text>
          <Text type="supporting" color="secondary">
            {day ? day.toLocaleDateString("en-IN", { weekday: "short" }) : ""}
          </Text>
        </VStack>

        <VStack gap={1.5} className="min-w-0 flex-1">
          <HStack gap={2} align="center" wrap="wrap">
            <Text weight="semibold" maxLines={1}>
              {booking.doctorName || "Doctor"}
            </Text>
            {relative && <Token label={relative} size="sm" />}
            {cancelled && <Token label="Cancelled" size="sm" />}
          </HStack>
          {booking.hospitalName && (
            <HStack gap={1.5} align="center">
              <Icon icon={Building2} size="sm" color="secondary" />
              <Text type="supporting" color="secondary" maxLines={1}>
                {booking.hospitalName}
              </Text>
            </HStack>
          )}
          <HStack gap={4} wrap="wrap">
            {booking.time && (
              <HStack gap={1.5} align="center">
                <Icon icon={Clock} size="sm" color="secondary" />
                <Text type="supporting" color="secondary">
                  {booking.time}
                </Text>
              </HStack>
            )}
            {booking.patient?.fullname && (
              <HStack gap={1.5} align="center">
                <Icon icon={UserRound} size="sm" color="secondary" />
                <Text type="supporting" color="secondary">
                  {booking.patient.fullname}
                </Text>
              </HStack>
            )}
          </HStack>
        </VStack>

        {booking.fee != null && (
          <VStack hAlign="end" gap={0.5} className="hidden shrink-0 sm:flex">
            <Text weight="semibold" hasTabularNumbers>
              ₹ {Number(booking.fee).toLocaleString("en-IN")}
            </Text>
            <Text type="supporting" color="secondary">
              Paid
            </Text>
          </VStack>
        )}
      </HStack>
    </Card>
  );
}

export function BookingCardSkeleton({ index }) {
  return (
    <Card padding={5}>
      <HStack gap={5} align="center">
        <Skeleton width={64} height={72} radius={3} index={index} />
        <VStack gap={2} className="flex-1">
          <Skeleton width="45%" height={16} index={index} />
          <Skeleton width="65%" height={12} index={index} />
          <Skeleton width="35%" height={12} index={index} />
        </VStack>
      </HStack>
    </Card>
  );
}
