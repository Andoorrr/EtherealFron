// src/components/ErrorConexion.jsx
import { motion } from 'motion/react';
import { WifiOff, RefreshCw } from 'lucide-react';

export default function ErrorConexion({ onReintentar, mensaje }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-24 px-6 text-center">
      <div className="w-20 h-20 rounded-full bg-[var(--color-surface-container-low)] flex items-center justify-center mb-6">
        <WifiOff size={32} className="text-[var(--color-secondary)] opacity-50" />
      </div>
      <h3 className="text-xl font-bold text-[var(--color-on-surface)] mb-2">
        Sin conexión al servidor
      </h3>
      <p className="text-[var(--color-secondary)] text-sm max-w-sm leading-relaxed mb-8">
        {mensaje || 'No se pudo conectar con el servidor. Verifica tu conexión o intenta de nuevo más tarde.'}
      </p>
      {onReintentar && (
        <button onClick={onReintentar}
          className="flex items-center gap-2 px-8 py-3 bg-[var(--color-primary)] text-white rounded-full font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-[var(--color-primary)]/20">
          <RefreshCw size={16} /> Reintentar
        </button>
      )}
    </motion.div>
  );
}