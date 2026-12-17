import { VStack } from "@astryxdesign/core/VStack";
import { Text } from "@astryxdesign/core/Text";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import Accordion from "./Accordian";
import NextThreeDaysPicker from "./Date";

// Patient details, day and time: the steps before booking any doctor.
export default function BookingSteps({ doctor, time, onPickTime, onFormSubmit }) {
  return (
    <VStack gap={5} padding={4} className="rounded-lg border border-border bg-body">
      <Accordion onFormSubmit={onFormSubmit} />
      <NextThreeDaysPicker />
      {doctor.timings?.length > 0 && (
        <VStack gap={2}>
          <Text type="label" color="secondary">
            Pick a time (IST)
          </Text>
          <ToggleButtonGroup
            label={`Times for ${doctor.name}`}
            type="single"
            size="sm"
            value={time || null}
            onChange={(t) => t && onPickTime(t)}
          >
            {doctor.timings.map((t) => (
              <ToggleButton key={t} value={t} label={t} />
            ))}
          </ToggleButtonGroup>
        </VStack>
      )}
    </VStack>
  );
}
