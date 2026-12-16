import { motion } from "motion/react";

// Bobs its content gently up and down, forever. Reduced motion keeps it still.
export default function Float({ children, delay = 0, distance = 8, duration = 4, className = "" }) {
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -distance, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}
