import { useState, useMemo, useEffect } from "react";
import { useHospitalDoctorStore } from "../store";

const NextThreeDaysPicker = ({ onDateSelect }) => {
  const [selectedDate, setSelectedDate] = useState(null);
  const { setPassDate } = useHospitalDoctorStore();

  const nextThreeDays = useMemo(() => {
    return Array.from({ length: 3 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() + i);
      return {
        label: date.toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        }),
        value: date.toISOString().split("T")[0],
      };
    });
  }, []);

  useEffect(() => {
    if (!selectedDate) {
      setSelectedDate(nextThreeDays[0].value);
    }
  }, [selectedDate, nextThreeDays]);

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setPassDate(date);
    if (onDateSelect) {
      onDateSelect(date);
    }
  };

  return (
    <div className="p-4 bg-gray-800 rounded-lg shadow-md w-full border border-gray-400 overflow-hidden">
      <h3 className="text-sm font-semibold mb-2">Pick a Date</h3>
      <div className="grid grid-cols-2 gap-2 lg:gap-0 lg:flex lg:space-x-4 bg-gray-900 text-white text-xs">
        {nextThreeDays.map(({ label, value }) => (
          <button
            key={value}
            className={`p-2 rounded-lg text-center border transition duration-200 ${
              selectedDate === value
                ? "bg-green-600 text-white border-green-400 shadow-md hover:scale-110"
                : "bg-gray-800 hover:bg-green-700 border-gray-500 hover:scale-110"
            }`}
            onClick={() => handleDateSelect(value)}
            aria-pressed={selectedDate === value}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default NextThreeDaysPicker;
