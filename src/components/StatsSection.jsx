// src/components/StatsSection.jsx
import { motion } from 'motion/react';
import { Building2, CalendarCheck, Users, Star } from 'lucide-react';

const STATS = [
  { icon: Building2,    valor: '500+',   label: 'Locales disponibles',  color: 'text-[var(--color-primary)]',   bg: 'bg-[var(--color-primary-container)]'   },
  { icon: CalendarCheck,valor: '10,000+',label: 'Reservas realizadas',  color: 'text-[var(--color-tertiary)]',  bg: 'bg-[var(--color-tertiary-container)]'  },
  { icon: Users,        valor: '3,500+', label: 'Usuarios activos',     color: 'text-emerald-600',              bg: 'bg-emerald-100'                        },
  { icon: Star,         valor: '98%',    label: 'Clientes satisfechos', color: 'text-amber-600',               bg: 'bg-amber-100'                          },
];

export default function StatsSection() {
  return (
    <section className="py-16 px-4 md:px-8 bg-[var(--color-surface)]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map(({ icon: Icon, valor, label, color, bg }, i) => (
            <motion.div key={label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="flex flex-col items-center text-center p-8 bg-[var(--color-surface-container-lowest)] rounded-2xl border border-[var(--color-outline-variant)] shadow-sm hover:shadow-md transition-shadow">
              <div className={`w-14 h-14 rounded-2xl ${bg} flex items-center justify-center mb-5`}>
                <Icon size={26} className={color} />
              </div>
              <motion.span
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 + 0.3 }}
                className={`text-4xl font-extrabold tracking-tighter ${color} mb-1`}>
                {valor}
              </motion.span>
              <p className="text-sm font-medium text-[var(--color-secondary)]">{label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}