import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const TOTAL_MS = 1400;

export default function SplashScreen({ onComplete }) {
  const [visible, setVisible] = useState(true);
  const barRef   = useRef(null);
  const rafRef   = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    const tick = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const p = Math.min(100, ((ts - startRef.current) / TOTAL_MS) * 100);

      if (barRef.current) barRef.current.style.width = `${p}%`;

      if (p < 100) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          setTimeout(() => onComplete?.(), 480);
        }, 120);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.015 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#f6faf9] overflow-hidden"
        >
          {/* Decoración de fondo */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 60% 50% at 50% 40%, rgba(15,107,88,0.06) 0%, transparent 70%)',
            }}
          />

          {/* Contenido central */}
          <div className="relative flex flex-col items-center gap-9">

            {/* Logo mark */}
            <motion.div
              initial={{ scale: 0.65, opacity: 0 }}
              animate={{ scale: 1,    opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.34, 1.45, 0.64, 1] }}
              className="relative flex items-center justify-center"
            >
              {/* Halo exterior */}
              <div className="absolute w-28 h-28 rounded-full border border-[#0f6b58]/10" />
              <div className="absolute w-20 h-20 rounded-full bg-[#0f6b58]/5" />

              {/* Círculo glassmorphism */}
              <div className="relative z-10 w-[4.5rem] h-[4.5rem] rounded-full bg-white/80 backdrop-blur-sm shadow-[0_8px_28px_rgba(15,107,88,0.13)] border border-[#0f6b58]/10 flex items-center justify-center overflow-hidden">
                {/* Shimmer */}
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.7) 50%, transparent 65%)',
                    backgroundSize: '200% auto',
                    animation: 'shimmer-move 2.4s linear infinite',
                  }}
                />

                {/* SVG isotipo con path animation */}
                <svg
                  viewBox="0 0 100 100"
                  className="relative z-10 w-9 h-9 text-[#0f6b58]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                >
                  <motion.path
                    d="M 50 16 A 34 34 0 1 1 21 38"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.75, delay: 0.15, ease: 'easeOut' }}
                  />
                  <motion.polyline
                    points="15,26 21,38 34,35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, delay: 0.55, ease: 'easeOut' }}
                  />
                  <motion.path
                    d="M 50 35 Q 50 49, 50 65"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, delay: 0.65, ease: 'easeOut' }}
                  />
                  <motion.path
                    d="M 50 47 Q 44 45, 42 50"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.25, delay: 0.82, ease: 'easeOut' }}
                  />
                  <motion.path
                    d="M 50 53 Q 56 51, 58 56"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.25, delay: 0.92, ease: 'easeOut' }}
                  />
                </svg>
              </div>
            </motion.div>

            {/* Wordmark */}
            <motion.div
              className="flex flex-col items-center gap-2 text-center"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1
                className="text-[2.35rem] font-bold tracking-[-0.045em] text-[#1c2f2c]"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Ethereal
              </h1>
              <p
                className="text-[0.6rem] tracking-[0.3em] uppercase text-[#43627d]/60"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                Sistema de Reservas
              </p>
            </motion.div>

            {/* Tres puntos pulsantes (indicador sutil) */}
            <motion.div
              className="flex gap-1.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.4 }}
            >
              {[0, 0.18, 0.36].map((delay, i) => (
                <div
                  key={i}
                  className="w-1 h-1 rounded-full bg-[#0f6b58]/35"
                  style={{ animation: `dot-pulse 1.1s ${delay}s ease-in-out infinite` }}
                />
              ))}
            </motion.div>
          </div>

          {/* Barra de progreso — actualizada vía DOM directo (sin re-renders) */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0f6b58]/10">
            <div
              ref={barRef}
              className="h-full w-0"
              style={{
                background: 'linear-gradient(90deg, #0f6b58, #1db08a)',
                transition: 'none',
              }}
            />
          </div>

          {/* Keyframes inline */}
          <style>{`
            @keyframes shimmer-move {
              0%   { background-position: -200% center; }
              100% { background-position:  200% center; }
            }
            @keyframes dot-pulse {
              0%, 100% { opacity: 0.3; transform: scale(1);    }
              50%       { opacity: 1;   transform: scale(1.35); }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
