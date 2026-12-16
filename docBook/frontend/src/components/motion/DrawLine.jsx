import { motion } from "motion/react";

// A horizontal line that draws itself from left to right when it scrolls into view.
export default function DrawLine({ duration = 1.4, delay = 0.2, className = "" }) {
  return (
    <motion.div
      aria-hidden
      className={`h-0.5 origin-left bg-accent-bg ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
    />
  );
}
