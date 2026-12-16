import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

/**
 * Tilts its content in 3D toward the pointer, with a soft light that follows it.
 * Wrap a Card in it. The pointer light is clipped to the card radius (rounded-lg).
 */
export default function TiltCard({ children, max = 10, className = "", glare = true }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 220, damping: 22, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(400px circle at ${glareX} ${glareY}, color-mix(in oklab, var(--color-accent) 18%, transparent), transparent 60%)`;

  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div className={`perspective-distant h-full ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div className="relative h-full transform-3d" style={reduce ? undefined : { rotateX, rotateY }}>
        {children}
        {glare && !reduce && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-lg"
            style={{ background: light }}
          />
        )}
      </motion.div>
    </motion.div>
  );
}
