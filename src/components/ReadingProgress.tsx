import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

export default function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, mass: 0.3 });
  const reduced = useReducedMotion();

  return <motion.div className="reading-progress" style={{ scaleX: reduced ? scrollYProgress : smoothProgress }} aria-hidden="true" />;
}
