import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import type { PointerEvent } from "react";

export default function HeroPortrait() {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 180, damping: 24 });
  const rotateY = useSpring(y, { stiffness: 180, damping: 24 });

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set((0.5 - (event.clientY - bounds.top) / bounds.height) * 6);
    y.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 6);
  }

  return (
    <motion.div
      className="portrait-interactive"
      style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY, transformPerspective: 1000 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => { x.set(0); y.set(0); }}
      onPointerCancel={() => { x.set(0); y.set(0); }}
    >
      <div className="portrait-card">
        <img src="/avatar-1.jpg" alt="Nguyen Huu Nguyen Khang" fetchPriority="high" />
      </div>
    </motion.div>
  );
}
