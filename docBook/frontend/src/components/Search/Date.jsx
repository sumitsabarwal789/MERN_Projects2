import { useMemo, useState } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { Text } from "@astryxdesign/core/Text";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { useHospitalDoctorStore } from "../store";

const NextThreeDaysPicker = ({ onDateSelect }) => {
  const { setPassDate } = useHospitalDoctorStore();

  const nextThreeDays = useMemo(
    () =>
      Array.from({ length: 3 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() + i);
        return {
          label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : date.toLocaleDateString("en-IN", { weekday: "short" }),
          sub: date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
          value: date.toISOString().split("T")[0],
        };
      }),
    []
  );

  // Default to the first of the three days.
  const [selectedDate, setSelectedDate] = useState(nextThreeDays[0].value);

  const handleDateSelect = (date) => {
    if (!date) return; // keep one day selected
    setSelectedDate(date);
    setPassDate(date);
    onDateSelect?.(date);
  };

  return (
    <VStack gap={2}>
      <Text type="label" color="secondary">
        Pick a date
      </Text>
      <ToggleButtonGroup label="Pick a date" type="single" value={selectedDate} onChange={handleDateSelect} size="sm">
        {nextThreeDays.map(({ label, sub, value }) => (
          <ToggleButton key={value} value={value} label={`${label} · ${sub}`} />
        ))}
      </ToggleButtonGroup>
    </VStack>
  );
};

export default NextThreeDaysPicker;
