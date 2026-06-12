import { useScroll, useSpring, motion } from 'motion/react';

export default function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 z-[9998] origin-left"
      style={{
        scaleX,
        height: 2,
        background: 'linear-gradient(90deg, #0f6b58, #1db08a)',
      }}
    />
  );
}
