// src/pages/NotFound.jsx
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';

function Ilustracion() {
  return (
    <div className="relative flex items-center justify-center select-none py-8">
      {/* Círculo decorativo fondo */}
      <div className="absolute w-72 h-72 rounded-full bg-[var(--color-primary-container)] opacity-20" />
      <div className="absolute w-52 h-52 rounded-full bg-[var(--color-primary-container)] opacity-20" />

      {/* Número 404 */}
      <div className="relative flex items-end gap-2 z-10">
        <span className="font-headline text-[10rem] md:text-[13rem] font-black leading-none text-[var(--color-primary)] opacity-90 tracking-tighter">
          4
        </span>
        {/* Cara triste en el 0 */}
        <div className="relative flex items-center justify-center mb-2">
          <span className="font-headline text-[10rem] md:text-[13rem] font-black leading-none text-[var(--color-primary-container)] tracking-tighter">
            0
          </span>
          <div className="absolute flex flex-col items-center gap-3">
            {/* Ojos */}
            <div className="flex gap-6 mb-1">
              <div className="w-4 h-4 rounded-full bg-[var(--color-primary)]" />
              <div className="w-4 h-4 rounded-full bg-[var(--color-primary)]" />
            </div>
            {/* Boca triste */}
            <svg viewBox="0 0 60 20" className="w-14">
              <path d="M5 5 Q30 18 55 5" stroke="var(--color-primary)" strokeWidth="4"
                strokeLinecap="round" fill="none" />
            </svg>
          </div>
        </div>
        <span className="font-headline text-[10rem] md:text-[13rem] font-black leading-none text-[var(--color-primary)] opacity-90 tracking-tighter">
          4
        </span>
      </div>
    </div>
  );
}

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[var(--color-surface)] flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Blob decorativo */}
      <div className="absolute top-[-15%] right-[-10%] w-[40%] h-[40%] bg-[var(--color-primary-container)]/30 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[30%] h-[30%] bg-[var(--color-tertiary-container)]/20 rounded-full blur-[80px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="text-center max-w-2xl mx-auto z-10">

        {/* Ilustración con levitación */}
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
          <Ilustracion />
        </motion.div>

        {/* Texto */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-8 space-y-3">
          <p className="text-[var(--color-primary)] font-bold text-sm uppercase tracking-widest">
            Error 404
          </p>
          <h1 className="font-headline text-4xl md:text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)]">
            Página no encontrada
          </h1>
          <p className="text-[var(--color-secondary)] text-lg max-w-md mx-auto leading-relaxed">
            La página que buscas no existe o fue movida. Puede que el enlace esté roto o que hayas escrito mal la dirección.
          </p>
        </motion.div>

        {/* Botones */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-8 py-4 rounded-full border-2 border-[var(--color-outline-variant)] text-[var(--color-secondary)] font-bold hover:bg-[var(--color-surface-container-low)] hover:border-[var(--color-primary-container)] transition-all">
            <ArrowLeft size={18} /> Volver atrás
          </button>
          <button onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[var(--color-primary)] text-white font-bold hover:opacity-90 transition-all shadow-xl shadow-[var(--color-primary)]/20">
            <Home size={18} /> Ir al inicio
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}