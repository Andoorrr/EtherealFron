// src/components/PropertyItem.jsx
import { Edit2 } from 'lucide-react';
import { motion } from 'motion/react';

export function PropertyItem({ property }) {
  return (
    <motion.div
      whileHover={{ x: 4 }}
      className="flex items-center gap-4 bg-[var(--color-surface-container-lowest)] p-4 rounded-2xl group transition-all border border-[var(--color-outline-variant)] hover:border-[var(--color-primary-container)]"
    >
      {property.image ? (
        <img src={property.image} alt={property.name} className="w-16 h-16 rounded-xl object-cover" />
      ) : (
        <div className="w-16 h-16 rounded-xl bg-[var(--color-primary-container)] flex items-center justify-center text-2xl">
          🏪
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h6 className="font-semibold text-sm text-[var(--color-on-surface)] truncate">{property.name}</h6>
        <p className="text-xs text-[var(--color-secondary)]">{property.status} · {property.score}% Score</p>
      </div>
      <button className="p-2 text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-container-low)] rounded-full">
        <Edit2 className="w-4 h-4" />
      </button>
    </motion.div>
  );
}