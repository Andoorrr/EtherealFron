// src/components/StatsCard.jsx
import { TrendingUp, Calendar, Activity } from 'lucide-react';
import { motion } from 'motion/react';

const config = {
  revenue: {
    icon: TrendingUp,
    color: 'text-[var(--color-primary)]',
    bgProgress: 'bg-[var(--color-primary-container)]',
    fgProgress: 'bg-[var(--color-primary)]',
  },
  bookings: {
    icon: Calendar,
    color: 'text-[var(--color-secondary)]',
    bgProgress: 'bg-[var(--color-secondary-container)]',
    fgProgress: 'bg-[var(--color-secondary)]',
  },
  occupancy: {
    icon: Activity,
    color: 'text-[var(--color-tertiary)]',
    bgProgress: 'bg-[var(--color-tertiary-container)]',
    fgProgress: 'bg-[var(--color-tertiary)]',
  },
};

export function StatsCard({ title, value, subValue, type, progress }) {
  const { icon: Icon, color, bgProgress, fgProgress } = config[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[var(--color-surface-container-lowest)] p-8 rounded-2xl shadow-[var(--shadow-editorial)] border border-[var(--color-outline-variant)] relative overflow-hidden group"
    >
      <div className="relative z-10">
        <p className="text-sm font-medium text-[var(--color-secondary)] mb-1">{title}</p>
        <h4 className={`text-3xl font-bold ${color}`}>{value}</h4>

        {progress !== undefined ? (
          <div className="mt-5 space-y-2">
            <div className={`w-full h-1.5 rounded-full overflow-hidden ${bgProgress}`}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, delay: 0.5 }}
                className={`h-full rounded-full ${fgProgress}`}
              />
            </div>
            <p className="text-[10px] font-bold text-[var(--color-secondary)] tracking-wider uppercase">
              Tasa actual: {progress}%
            </p>
          </div>
        ) : (
          <p className="text-xs text-[var(--color-secondary)] mt-4 flex items-center gap-1">
            <Icon className="w-3 h-3" /> {subValue}
          </p>
        )}
      </div>

      {/* Icono decorativo */}
      <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <Icon className="w-32 h-32" />
      </div>
    </motion.div>
  );
}