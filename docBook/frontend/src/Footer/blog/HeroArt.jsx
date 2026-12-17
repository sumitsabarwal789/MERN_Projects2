import { motion, useReducedMotion } from "motion/react";
import { VStack } from "@astryxdesign/core/VStack";

// Three guide illustrations fanned out in 3D, each floating gently at its own pace.
const LAYERS = [
  { src: "/images/blog/book-hospital-visit.svg", className: "left-0 top-6 w-3/5", rotateY: 18, rotateZ: -6, z: -60, delay: 0 },
  { src: "/images/blog/health-record.svg", className: "right-0 top-0 w-3/5", rotateY: -18, rotateZ: 5, z: -30, delay: 0.6 },
  { src: "/images/blog/video-consult.svg", className: "inset-x-1/8 bottom-2 w-3/4", rotateY: 0, rotateZ: -1, z: 30, delay: 1.2 },
];

export default function HeroArt() {
  const still = useReducedMotion();
  return (
    <VStack aria-hidden className="relative aspect-5/4 w-full perspective-distant transform-3d">
      {LAYERS.map((l, i) => (
        <motion.img
          key={l.src}
          src={l.src}
          alt=""
          className={`absolute rounded-xl border border-border shadow-xl ${l.className}`}
          initial={{ opacity: 0, y: 30, rotateY: l.rotateY, rotateZ: l.rotateZ, z: l.z }}
          animate={
            still
              ? { opacity: 1, y: 0 }
              : { opacity: 1, y: [0, -10, 0], transition: { opacity: { duration: 0.8, delay: 0.2 + i * 0.15 }, y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: l.delay } } }
          }
        />
      ))}
    </VStack>
  );
}
