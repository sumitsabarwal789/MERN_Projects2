import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { Text } from "@astryxdesign/core/Text";

// A number (in a Text) that counts up from 0 the first time it scrolls into view, with
// en-IN digit grouping. People who prefer reduced motion see the final number at once.
// Any other props go to the Text.
export default function CountUp({ value, duration = 1.6, suffix = "", ...textProps }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const prefersReduced = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!isInView || prefersReduced) return;
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [isInView, prefersReduced, value, duration]);

  return (
    <Text ref={ref} hasTabularNumbers {...textProps}>
      {(prefersReduced ? value : shown).toLocaleString("en-IN")}
      {suffix}
    </Text>
  );
}
