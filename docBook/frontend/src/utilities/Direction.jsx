import React from "react";
import { FaLocationDot } from "react-icons/fa6";

export default function Direction() {
  return (
    <div>
      <a
        className="mb-3 font-normal text-gray-700 dark:text-gray-400 flex"
        href={hospital.direction}
        target="_blank"
        rel="noopener noreferrer"
      >
        <FaLocationDot className="mt-1 mr-1" />
        <span className="underline font-mono">Directions</span>
      </a>
    </div>
  );
}
