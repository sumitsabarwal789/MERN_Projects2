import { useEffect, useMemo } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { Text } from "@astryxdesign/core/Text";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { useHospitalDoctorStore } from "../store";
import { localISODate } from "../../lib/dates";

const NextThreeDaysPicker = ({ onDateSelect }) => {
  const { passDate, setPassDate } = useHospitalDoctorStore();

  const nextThreeDays = useMemo(
    () =>
      Array.from({ length: 3 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() + i);
        return {
          label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : date.toLocaleDateString("en-IN", { weekday: "short" }),
          sub: date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
          value: localISODate(date),
        };
      }),
    []
  );

  // The stored date if it's still one of the three days, otherwise the first day.
  const selectedDate = nextThreeDays.some((d) => d.value === passDate) ? passDate : nextThreeDays[0].value;

  // Save the default too, so a booking made without touching the picker still has a date.
  useEffect(() => {
    if (passDate !== selectedDate) setPassDate(selectedDate);
  }, [passDate, selectedDate, setPassDate]);

  const handleDateSelect = (date) => {
    if (!date) return; // keep one day selected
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
