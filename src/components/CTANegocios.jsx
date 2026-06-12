import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { TrendingUp, CalendarDays, Bell, ArrowRight, CheckCircle2 } from 'lucide-react';

const BENEFICIOS = [
  { icon: TrendingUp,   texto: 'Aumenta tus ingresos con reservas en línea'       },
  { icon: CalendarDays, texto: 'Gestiona tu agenda desde un panel intuitivo'       },
  { icon: Bell,         texto: 'Recibe notificaciones de cada reserva al instante' },
];

const RESERVAS = [
  { nombre: 'Valentina T.', hora: '10:00 AM', estado: 'confirmada' },
  { nombre: 'Diego R.',     hora: '12:30 PM', estado: 'pendiente'  },
  { nombre: 'Sofía H.',     hora: '3:00 PM',  estado: 'confirmada' },
];

const STATS_CARD = [
  { label: 'Reservas', value: '248'  },
  { label: 'Ingresos', value: 'S/12k'},
  { label: 'Clientes', value: '89'   },
];

const EASE = [0.22, 1, 0.36, 1];
const VP   = { once: true, margin: '-80px' };

export default function CTANegocios() {
  return (
    <section className="py-24 px-4 md:px-8 overflow-hidden relative">
      {/* Fondo decorativo */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={VP}
          transition={{ duration: 1, ease: EASE }}
          className="absolute top-0 right-0 w-[40%] h-full bg-[var(--color-primary-container)]/20 rounded-l-[80px]"
        />
        <div className="absolute bottom-[-20%] left-[-10%] w-72 h-72 bg-[var(--color-tertiary-container)]/30 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* ── Izquierda: texto ── */}
          <div className="space-y-8">
            {/* Eyebrow */}
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={VP}
              transition={{ duration: 0.5, ease: EASE }}
              className="text-[var(--color-primary)] font-bold tracking-widest uppercase text-sm block"
            >
              Para propietarios
            </motion.span>

            {/* Headline */}
            <motion.h2
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VP}
              transition={{ duration: 0.6, delay: 0.07, ease: EASE }}
              className="font-headline text-3xl md:text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)] leading-tight"
            >
              ¿Tienes un espacio?<br />
              <span className="text-[var(--color-primary)]">Empieza a cobrar hoy.</span>
            </motion.h2>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VP}
              transition={{ duration: 0.6, delay: 0.14, ease: EASE }}
              className="text-[var(--color-secondary)] text-lg mt-4 leading-relaxed max-w-lg"
            >
              Publica tu local, cancha, spa o consultorio y recibe reservas de forma automática.
              Sin complicaciones, sin papeles.
            </motion.p>

            {/* Beneficios */}
            <ul className="space-y-4">
              {BENEFICIOS.map(({ icon: Icon, texto }, i) => (
                <motion.li
                  key={texto}
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={VP}
                  transition={{ duration: 0.55, delay: 0.2 + i * 0.1, ease: EASE }}
                  className="flex items-start gap-4"
                >
                  <motion.div
                    whileHover={{ scale: 1.12, rotate: 5 }}
                    transition={{ duration: 0.2 }}
                    className="w-10 h-10 rounded-full bg-[var(--color-primary-container)] flex items-center justify-center flex-shrink-0"
                  >
                    <Icon size={18} className="text-[var(--color-primary)]" />
                  </motion.div>
                  <p className="text-[var(--color-secondary)] text-sm leading-relaxed pt-2">{texto}</p>
                </motion.li>
              ))}
            </ul>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VP}
              transition={{ duration: 0.55, delay: 0.5, ease: EASE }}
              className="flex flex-col sm:flex-row gap-4 pt-2"
            >
              <Link to="/login">
                <motion.div
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2 px-8 py-4 bg-[var(--color-primary)] text-white rounded-full font-bold shadow-xl shadow-[var(--color-primary)]/20 hover:opacity-90 transition-opacity"
                >
                  Registrar mi negocio <ArrowRight size={18} />
                </motion.div>
              </Link>
              <Link to="/descubrir">
                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2 px-8 py-4 border-2 border-[var(--color-outline-variant)] text-[var(--color-secondary)] rounded-full font-bold hover:bg-[var(--color-surface-container-low)] transition-all"
                >
                  Ver la plataforma
                </motion.div>
              </Link>
            </motion.div>
          </div>

          {/* ── Derecha: card dashboard ── */}
          <motion.div
            initial={{ opacity: 0, x: 36, y: 16 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={VP}
            transition={{ duration: 0.75, delay: 0.15, ease: EASE }}
            className="relative"
          >
            {/* Card flotante con bob */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10"
            >
              <div className="bg-white rounded-3xl p-8 shadow-2xl border border-[var(--color-outline-variant)]">
                {/* Header negocio */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary)] flex items-center justify-center text-white font-black text-xl">
                    E
                  </div>
                  <div>
                    <p className="font-bold text-[var(--color-on-surface)]">Spa Zen · Miraflores</p>
                    <p className="text-xs text-[var(--color-secondary)]">Activo · 12 reservas este mes</p>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {STATS_CARD.map((s, i) => (
                    <motion.div
                      key={s.label}
                      initial={{ opacity: 0, scale: 0.85 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={VP}
                      transition={{ delay: 0.35 + i * 0.08, duration: 0.45, ease: EASE }}
                      className="text-center p-3 bg-[var(--color-surface-container-low)] rounded-2xl"
                    >
                      <p className="font-extrabold text-xl text-[var(--color-primary)]">{s.value}</p>
                      <p className="text-[10px] text-[var(--color-secondary)] font-medium uppercase tracking-widest mt-0.5">{s.label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Próximas reservas */}
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)]">
                    Próximas reservas
                  </p>
                  {RESERVAS.map((r, i) => (
                    <motion.div
                      key={r.nombre}
                      initial={{ opacity: 0, x: 16 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={VP}
                      transition={{ delay: 0.5 + i * 0.09, duration: 0.4, ease: EASE }}
                      className="flex items-center justify-between py-2 border-b border-[var(--color-outline-variant)] last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-[var(--color-primary-container)] flex items-center justify-center text-[var(--color-primary)] text-xs font-bold">
                          {r.nombre[0]}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[var(--color-on-surface)]">{r.nombre}</p>
                          <p className="text-xs text-[var(--color-secondary)]">{r.hora}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-black px-2 py-1 rounded-full ${
                        r.estado === 'confirmada'
                          ? 'bg-[var(--color-primary-container)] text-[var(--color-primary)]'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {r.estado}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Badge flotante */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7, y: 10 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={VP}
              transition={{ delay: 0.6, duration: 0.45, ease: [0.34, 1.4, 0.64, 1] }}
              animate={{ y: [0, -8, 0] }}
              // @ts-ignore — combinar whileInView + animate está soportado
              className="absolute -top-4 -right-4 bg-[var(--color-primary)] text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 z-20"
              style={{ animationDuration: '3s', animationTimingFunction: 'ease-in-out', animationIterationCount: 'infinite' }}
            >
              <CheckCircle2 size={14} />
              <span className="text-xs font-bold">¡Gratis para empezar!</span>
            </motion.div>

            {/* Blob decorativo */}
            <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-[var(--color-primary-container)]/40 rounded-full blur-2xl -z-10" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
