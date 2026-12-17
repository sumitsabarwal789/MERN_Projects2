import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { VStack } from "@astryxdesign/core/VStack";

// One heartbeat trace across the hero: a flat line with two beats in it.
// Drawn in a 1200×200 box and stretched to the hero's width.
const ECG_PATH =
  "M0 120 H360 l14 -9 l14 9 H430 l9 14 l18 -96 l18 122 l12 -40 H560 l20 -15 l20 15 H880 l9 12 l16 -82 l16 102 l10 -32 H990 l18 -12 l18 12 H1200";

const EASE = [0.16, 1, 0.3, 1];

// The page's opening moment: the trace draws itself in, then a bright pulse
// keeps travelling along it. Reduced motion shows the finished line, still.
export function HeartbeatTrace({ className = "" }) {
  const still = useReducedMotion();
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 200"
      preserveAspectRatio="none"
      className={`pointer-events-none overflow-visible ${className}`}
    >
      <motion.path
        d={ECG_PATH}
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: still ? 1 : 0, opacity: 0.35 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.8, delay: 0.5, ease: EASE }}
      />
      {!still && (
        <motion.path
          d={ECG_PATH}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray="0.09 1"
          className="glow-stroke"
          initial={{ strokeDashoffset: 0.09, opacity: 0 }}
          animate={{ strokeDashoffset: -1, opacity: 1 }}
          transition={{
            strokeDashoffset: { duration: 3.2, delay: 2.2, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" },
            opacity: { duration: 0.3, delay: 2.2 },
          }}
        />
      )}
    </svg>
  );
}

// Grid floor and a pointer-following light behind the hero. The mask fades the whole layer
// out at the bottom, so it never ends on a hard edge whatever the page colour beneath.
export function HeroBackdrop() {
  const light = useRef(null);

  useEffect(() => {
    const el = light.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <VStack aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-224 overflow-hidden mask-b-from-60%">
      <VStack ref={light} className="bg-spotlight absolute inset-0" />
      <VStack className="bg-grid absolute inset-0 opacity-50" />
      <VStack className="bg-grid-floor absolute -inset-x-1/4 bottom-0 h-1/2 opacity-60" />
      <HeartbeatTrace className="absolute inset-x-0 top-96 h-40 w-full lg:top-80" />
    </VStack>
  );
}

// Hero content that comes into focus as part of the opening sequence.
// Pass as="span" inside headings and other text.
export function FocusIn({ children, delay = 0, className = "", as = "div" }) {
  const Tag = as === "span" ? motion.span : motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 14, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}
