// src/components/BeyondTheStay.jsx
import {
  ShieldCheck, Sparkles, Clock, Star, ArrowRight,
  LayoutDashboard, CalendarDays, BarChart3, Bell,
  Users, Ticket, CheckCircle2
} from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

// ── Ilustración SVG minimalista del Dashboard ─────────────────
function DashboardIllustration() {
  return (
    <svg viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Fondo */}
      <rect width="400" height="260" rx="16" fill="var(--color-surface-container-low)" />
      {/* Sidebar */}
      <rect x="0" y="0" width="80" height="260" rx="16" fill="var(--color-primary-container)" />
      <circle cx="40" cy="32" r="14" fill="var(--color-primary)" />
      <rect x="20" y="60" width="40" height="6" rx="3" fill="var(--color-primary)" opacity="0.6"/>
      <rect x="20" y="80" width="40" height="6" rx="3" fill="var(--color-primary)" opacity="0.3"/>
      <rect x="20" y="100" width="40" height="6" rx="3" fill="var(--color-primary)" opacity="0.3"/>
      <rect x="20" y="120" width="40" height="6" rx="3" fill="var(--color-primary)" opacity="0.3"/>
      <rect x="20" y="140" width="40" height="6" rx="3" fill="var(--color-primary)" opacity="0.3"/>
      {/* Topbar */}
      <rect x="88" y="12" width="200" height="12" rx="6" fill="var(--color-outline-variant)" opacity="0.4"/>
      <circle cx="368" cy="18" r="10" fill="var(--color-primary)" opacity="0.5"/>
      {/* Stat cards */}
      <rect x="88" y="40" width="82" height="52" rx="10" fill="white" opacity="0.7"/>
      <rect x="96" y="50" width="30" height="5" rx="2.5" fill="var(--color-secondary)" opacity="0.5"/>
      <rect x="96" y="62" width="50" height="10" rx="5" fill="var(--color-primary)"/>

      <rect x="180" y="40" width="82" height="52" rx="10" fill="white" opacity="0.7"/>
      <rect x="188" y="50" width="30" height="5" rx="2.5" fill="var(--color-secondary)" opacity="0.5"/>
      <rect x="188" y="62" width="50" height="10" rx="5" fill="var(--color-tertiary)"/>

      <rect x="272" y="40" width="116" height="52" rx="10" fill="white" opacity="0.7"/>
      <rect x="280" y="50" width="40" height="5" rx="2.5" fill="var(--color-secondary)" opacity="0.5"/>
      <rect x="280" y="62" width="60" height="10" rx="5" fill="var(--color-secondary)"/>
      {/* Gráfico */}
      <rect x="88" y="104" width="180" height="100" rx="10" fill="white" opacity="0.7"/>
      <rect x="96" y="112" width="60" height="6" rx="3" fill="var(--color-secondary)" opacity="0.4"/>
      <polyline points="96,180 120,160 145,168 170,145 196,152 220,132 245,140" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <polyline points="96,180 120,160 145,168 170,145 196,152 220,132 245,140 245,185 96,185" fill="var(--color-primary)" opacity="0.08"/>
      {/* Tabla */}
      <rect x="278" y="104" width="110" height="100" rx="10" fill="white" opacity="0.7"/>
      <rect x="286" y="114" width="50" height="5" rx="2.5" fill="var(--color-secondary)" opacity="0.4"/>
      {[0,1,2,3].map(i => (
        <g key={i}>
          <rect x="286" y={130 + i*16} width="20" height="5" rx="2.5" fill="var(--color-secondary)" opacity="0.3"/>
          <rect x="312" y={130 + i*16} width="30" height="5" rx="2.5" fill="var(--color-primary)" opacity={0.5 - i*0.1}/>
          <circle cx="358" cy={132 + i*16} r="4" fill={i === 0 ? 'var(--color-primary)' : 'var(--color-tertiary)'} opacity="0.6"/>
        </g>
      ))}
    </svg>
  );
}

// ── Ilustración Calendario ────────────────────────────────────
function CalendarIllustration() {
  const days = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21];
  const highlighted = [5, 12, 18];
  return (
    <svg viewBox="0 0 300 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="300" height="220" rx="16" fill="var(--color-surface-container-low)"/>
      <rect x="16" y="16" width="268" height="188" rx="12" fill="white" opacity="0.8"/>
      {/* Header */}
      <rect x="28" y="28" width="80" height="10" rx="5" fill="var(--color-primary)"/>
      <circle cx="256" cy="33" r="8" fill="var(--color-primary-container)"/>
      <circle cx="236" cy="33" r="8" fill="var(--color-primary-container)"/>
      {/* Días semana */}
      {['L','M','X','J','V','S','D'].map((d, i) => (
        <text key={d} x={32 + i * 36} y="58" fontSize="8" fill="var(--color-secondary)" opacity="0.6" fontWeight="bold">{d}</text>
      ))}
      <line x1="28" y1="65" x2="272" y2="65" stroke="var(--color-outline-variant)" strokeWidth="1" opacity="0.4"/>
      {/* Días del mes */}
      {days.map((d, i) => {
        const col = i % 7;
        const row = Math.floor(i / 7);
        const isHighlighted = highlighted.includes(d);
        return (
          <g key={d}>
            {isHighlighted && <circle cx={36 + col * 36} cy={84 + row * 36} r="13" fill="var(--color-primary)"/>}
            <text x={36 + col * 36} y={88 + row * 36} fontSize="9" textAnchor="middle"
              fill={isHighlighted ? 'white' : 'var(--color-on-surface)'} fontWeight={isHighlighted ? 'bold' : 'normal'}>
              {d}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Ilustración Notificaciones ────────────────────────────────
function NotifIllustration() {
  const items = [
    { color: 'var(--color-primary)', label: 'Nueva reserva confirmada', time: '2m' },
    { color: 'var(--color-tertiary)', label: 'Reseña de 5 estrellas recibida', time: '1h' },
    { color: 'var(--color-secondary)', label: 'Reserva cancelada por cliente', time: '3h' },
    { color: 'var(--color-primary)', label: 'Tu negocio fue verificado', time: 'Ayer' },
  ];
  return (
    <svg viewBox="0 0 300 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="300" height="220" rx="16" fill="var(--color-surface-container-low)"/>
      <rect x="16" y="16" width="268" height="188" rx="12" fill="white" opacity="0.8"/>
      <rect x="28" y="28" width="100" height="10" rx="5" fill="var(--color-primary)"/>
      <circle cx="256" cy="33" r="8" fill="var(--color-primary)"/>
      <circle cx="256" cy="33" r="4" fill="white"/>
      {items.map((item, i) => (
        <g key={i}>
          <rect x="28" y={52 + i * 38} width="244" height="30" rx="8"
            fill={i === 0 ? 'var(--color-primary-container)' : 'var(--color-surface-container-low)'} opacity={i === 0 ? 0.4 : 0.6}/>
          <circle cx="44" cy={67 + i * 38} r="7" fill={item.color} opacity="0.8"/>
          <rect x="56" y={62 + i * 38} width="130" height="6" rx="3" fill="var(--color-secondary)" opacity="0.5"/>
          <rect x="200" y={63 + i * 38} width="28" height="5" rx="2.5" fill="var(--color-secondary)" opacity="0.3"/>
          {i === 0 && <circle cx="44" cy={67 + i * 38} r="3" fill="white"/>}
        </g>
      ))}
    </svg>
  );
}

// ── Ilustración Estadísticas ──────────────────────────────────
function StatsIllustration() {
  const bars = [40, 65, 50, 80, 60, 90, 70];
  return (
    <svg viewBox="0 0 300 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="300" height="220" rx="16" fill="var(--color-surface-container-low)"/>
      <rect x="16" y="16" width="268" height="188" rx="12" fill="white" opacity="0.8"/>
      <rect x="28" y="28" width="90" height="10" rx="5" fill="var(--color-primary)"/>
      {/* Stat chips */}
      <rect x="28" y="50" width="70" height="28" rx="8" fill="var(--color-primary-container)" opacity="0.5"/>
      <rect x="34" y="56" width="30" height="6" rx="3" fill="var(--color-primary)"/>
      <rect x="34" y="65" width="20" height="4" rx="2" fill="var(--color-secondary)" opacity="0.4"/>

      <rect x="108" y="50" width="70" height="28" rx="8" fill="var(--color-tertiary-container)" opacity="0.5"/>
      <rect x="114" y="56" width="30" height="6" rx="3" fill="var(--color-tertiary)"/>
      <rect x="114" y="65" width="20" height="4" rx="2" fill="var(--color-secondary)" opacity="0.4"/>

      <rect x="188" y="50" width="96" height="28" rx="8" fill="var(--color-surface-container-low)"/>
      <rect x="196" y="56" width="30" height="6" rx="3" fill="var(--color-secondary)" opacity="0.6"/>
      <rect x="196" y="65" width="20" height="4" rx="2" fill="var(--color-secondary)" opacity="0.3"/>
      {/* Barras */}
      {bars.map((h, i) => (
        <g key={i}>
          <rect x={34 + i * 34} y={190 - h} width="22" height={h}
            rx="6" fill={i === 5 ? 'var(--color-primary)' : 'var(--color-primary-container)'} opacity={i === 5 ? 1 : 0.5}/>
        </g>
      ))}
      <line x1="28" y1="190" x2="272" y2="190" stroke="var(--color-outline-variant)" strokeWidth="1" opacity="0.4"/>
    </svg>
  );
}

const BENEFICIOS = [
  {
    icon:   LayoutDashboard,
    titulo: 'Panel de control completo',
    desc:   'Gestiona todo tu negocio desde un dashboard intuitivo. Reservas, clientes, locales y métricas en un solo lugar.',
    Ilustracion: DashboardIllustration,
    span: 'md:col-span-2',
  },
  {
    icon:   CalendarDays,
    titulo: 'Calendario de reservas',
    desc:   'Visualiza y administra tus reservas día a día. Crea reservas manuales y controla tu disponibilidad fácilmente.',
    Ilustracion: CalendarIllustration,
    span: '',
  },
  {
    icon:   Bell,
    titulo: 'Notificaciones en tiempo real',
    desc:   'Recibe alertas al instante cuando un cliente reserva, cancela o deja una reseña en tu negocio.',
    Ilustracion: NotifIllustration,
    span: '',
  },
  {
    icon:   BarChart3,
    titulo: 'Estadísticas y finanzas',
    desc:   'Analiza tu rendimiento con gráficas claras de ocupación, ingresos y tendencias de reservas.',
    Ilustracion: StatsIllustration,
    span: 'md:col-span-2',
  },
];

const MINI_FEATURES = [
  { icon: ShieldCheck,  label: 'Verificación oficial'    },
  { icon: Users,        label: 'Mayor visibilidad'       },
  { icon: Ticket,       label: 'Soporte prioritario'     },
  { icon: CheckCircle2, label: 'Sin costo para empezar'  },
];

const EASE = [0.22, 1, 0.36, 1];
const VP   = { once: true, margin: '-80px' };

const RAZONES = [
  { icon: ShieldCheck, title: 'Negocios verificados',  desc: 'Todos los espacios pasan por nuestro proceso de verificación de calidad.' },
  { icon: Clock,       title: 'Reserva en minutos',    desc: 'Proceso simple y rápido. Elige fecha, hora y confirma al instante.'       },
  { icon: Star,        title: 'Calidad garantizada',   desc: 'Reseñas reales y estándares de excelencia en cada espacio.'               },
];

export default function BeyondTheStay() {
  const navigate = useNavigate();

  return (
    <>
      {/* ── POR QUÉ ETHEREAL ── */}
      <section className="py-32 px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">

            {/* Collage de fotos */}
            <div className="order-2 lg:order-1 relative">
              <div className="grid grid-cols-2 gap-4">
                {/* Columna izquierda */}
                <div className="space-y-4 pt-12">
                  <motion.div
                    initial={{ opacity: 0, y: 48 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VP}
                    transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
                    whileHover={{ scale: 1.02, transition: { duration: 0.3 } }}
                    className="aspect-[3/4] rounded-3xl overflow-hidden shadow-lg"
                  >
                    <img className="w-full h-full object-cover hover:scale-[1.06] transition-transform duration-700"
                      src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop"
                      alt="Servicio" referrerPolicy="no-referrer" />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -32 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={VP}
                    transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
                    className="bg-[var(--color-tertiary-container)] p-8 rounded-3xl"
                  >
                    <Sparkles className="text-[var(--color-tertiary)] w-8 h-8 mb-4" />
                    <h4 className="font-headline font-bold text-xl mb-2 text-[var(--color-on-surface)]">Bienestar Total</h4>
                    <p className="text-[var(--color-secondary)] text-sm leading-relaxed">Espacios pensados para tu descanso y cuidado personal.</p>
                  </motion.div>
                </div>

                {/* Columna derecha */}
                <div className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, x: 32 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={VP}
                    transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
                    className="bg-[var(--color-primary-container)] p-8 rounded-3xl"
                  >
                    <Star className="text-[var(--color-primary)] w-8 h-8 mb-4" />
                    <h4 className="font-headline font-bold text-xl mb-2 text-[var(--color-on-surface)]">Alta Calidad</h4>
                    <p className="text-[var(--color-secondary)] text-sm leading-relaxed">Solo los mejores negocios verificados en la plataforma.</p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 48 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VP}
                    transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
                    whileHover={{ scale: 1.02, transition: { duration: 0.3 } }}
                    className="aspect-[3/4] rounded-3xl overflow-hidden shadow-lg"
                  >
                    <img className="w-full h-full object-cover hover:scale-[1.06] transition-transform duration-700"
                      src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800&auto=format&fit=crop"
                      alt="Fitness" referrerPolicy="no-referrer" />
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Texto derecha */}
            <div className="order-1 lg:order-2 space-y-8">
              <motion.span
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VP}
                transition={{ duration: 0.5, ease: EASE }}
                className="text-[var(--color-secondary)] font-bold tracking-widest uppercase text-sm block"
              >
                ¿Por qué Ethereal?
              </motion.span>

              <motion.h2
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ duration: 0.65, delay: 0.07, ease: EASE }}
                className="font-headline text-5xl md:text-6xl font-bold leading-tight text-[var(--color-on-surface)]"
              >
                Más allá de la Reserva
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ duration: 0.6, delay: 0.14, ease: EASE }}
                className="text-[var(--color-secondary)] text-xl leading-relaxed"
              >
                No solo conectamos personas con espacios — creamos experiencias memorables.
                Cada negocio en nuestra plataforma está seleccionado por calidad, seguridad y atención al cliente.
              </motion.p>

              <div className="pt-2 space-y-5">
                {RAZONES.map(({ icon: Icon, title, desc }, i) => (
                  <motion.div
                    key={title}
                    initial={{ opacity: 0, x: 28 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={VP}
                    transition={{ delay: 0.2 + i * 0.1, duration: 0.55, ease: EASE }}
                    whileHover={{ x: 6, transition: { duration: 0.2 } }}
                    className="flex items-start gap-4 cursor-default"
                  >
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: -5 }}
                      transition={{ duration: 0.2 }}
                      className="h-12 w-12 rounded-full bg-[var(--color-secondary-container)] flex items-center justify-center flex-shrink-0"
                    >
                      <Icon className="text-[var(--color-secondary)] w-6 h-6" />
                    </motion.div>
                    <div>
                      <h5 className="font-bold text-lg text-[var(--color-on-surface)]">{title}</h5>
                      <p className="text-[var(--color-secondary)] text-sm">{desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ delay: 0.52, duration: 0.5, ease: EASE }}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/descubrir')}
                className="bg-[var(--color-on-surface)] text-white px-10 py-5 rounded-full font-bold text-lg
                  hover:opacity-90 transition-opacity shadow-xl flex items-center gap-3"
              >
                Explorar espacios <ArrowRight size={20} />
              </motion.button>
            </div>
          </div>
        </div>
      </section>

      {/* ── BENEFICIOS PANEL ── */}
      <section className="bg-[var(--color-surface-container-low)] py-24 px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VP}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={VP}
              transition={{ duration: 0.45, delay: 0.05, ease: EASE }}
              className="text-[var(--color-primary)] font-bold tracking-widest uppercase text-sm block mb-4"
            >
              Para negocios
            </motion.span>
            <h2 className="font-headline text-4xl md:text-5xl font-bold text-[var(--color-on-surface)] mb-4">
              Todo lo que necesitas para crecer
            </h2>
            <p className="text-[var(--color-secondary)] text-lg max-w-2xl mx-auto">
              Registra tu negocio y accede a herramientas profesionales diseñadas para gestionar
              tus reservas y hacer crecer tu clientela.
            </p>
          </motion.div>

          {/* Bento grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {BENEFICIOS.map((b, i) => {
              const Icon = b.icon;
              return (
                <motion.div
                  key={b.titulo}
                  className={`${b.span} bg-[var(--color-surface-container-lowest)] rounded-3xl p-8
                    border border-[var(--color-outline-variant)] overflow-hidden
                    hover:border-[var(--color-primary-container)] transition-colors duration-300`}
                  initial={{ opacity: 0, y: 36, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={VP}
                  transition={{ delay: i * 0.1, duration: 0.6, ease: EASE }}
                  whileHover={{ y: -6, boxShadow: '0 24px 50px rgba(15,107,88,0.09)', transition: { duration: 0.25, ease: EASE } }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <motion.div
                      whileHover={{ scale: 1.15, rotate: 8 }}
                      transition={{ duration: 0.2 }}
                      className="w-10 h-10 rounded-xl bg-[var(--color-primary-container)] flex items-center justify-center flex-shrink-0"
                    >
                      <Icon className="text-[var(--color-primary)] w-5 h-5" />
                    </motion.div>
                    <h3 className="font-bold text-lg text-[var(--color-on-surface)]">{b.titulo}</h3>
                  </div>
                  <p className="text-[var(--color-secondary)] text-sm leading-relaxed mb-6">{b.desc}</p>
                  <div className="rounded-2xl overflow-hidden border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] h-48">
                    <b.Ilustracion />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Mini features */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {MINI_FEATURES.map(({ icon: Icon, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ delay: i * 0.08, duration: 0.5, ease: EASE }}
                whileHover={{ y: -4, boxShadow: '0 12px 28px rgba(15,107,88,0.08)', transition: { duration: 0.2 } }}
                className="flex items-center gap-3 bg-[var(--color-surface-container-lowest)] px-5 py-4
                  rounded-2xl border border-[var(--color-outline-variant)] cursor-default"
              >
                <Icon className="text-[var(--color-primary)] w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-semibold text-[var(--color-on-surface)]">{label}</span>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VP}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <motion.button
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/login')}
              className="bg-[var(--color-primary)] text-white px-12 py-5 rounded-full font-bold text-lg
                hover:opacity-90 transition-opacity shadow-xl shadow-[var(--color-primary)]/20"
            >
              Registrar mi negocio gratis
            </motion.button>
            <p className="text-[var(--color-secondary)] text-sm mt-4">Sin costo de suscripción · Comienza en minutos</p>
          </motion.div>
        </div>
      </section>
    </>
  );
}