import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

// ── Ilustraciones SVG (sin cambios) ──────────────────────────────
function BuscarIlust() {
  return (
    <svg viewBox="0 0 280 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="280" height="160" rx="14" fill="var(--color-surface-container-low)"/>
      <rect x="16" y="20" width="248" height="120" rx="12" fill="white" opacity="0.8"/>
      <rect x="28" y="34" width="224" height="36" rx="10" fill="var(--color-surface-container-low)"/>
      <circle cx="48" cy="52" r="8" fill="none" stroke="var(--color-primary)" strokeWidth="2"/>
      <line x1="54" y1="58" x2="58" y2="62" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round"/>
      <rect x="64" y="48" width="90" height="8" rx="4" fill="var(--color-secondary)" opacity="0.3"/>
      <rect x="226" y="42" width="16" height="20" rx="6" fill="var(--color-primary)"/>
      {[0,1,2].map(i => (
        <g key={i}>
          <rect x="28" y={82+i*16} width="220" height="12" rx="6" fill="var(--color-surface-container-low)" opacity="0.7"/>
          <circle cx="40" cy={88+i*16} r="4" fill={i===0?'var(--color-primary)':'var(--color-secondary)'} opacity={i===0?1:0.4}/>
          <rect x="50" y={85+i*16} width={80-i*15} height="5" rx="2.5" fill="var(--color-secondary)" opacity={0.5-i*0.1}/>
          <rect x={140} y={85+i*16} width="40" height="5" rx="2.5" fill={i===0?'var(--color-primary)':'var(--color-secondary)'} opacity={i===0?0.6:0.2}/>
        </g>
      ))}
    </svg>
  );
}

function ElegirIlust() {
  return (
    <svg viewBox="0 0 280 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="280" height="160" rx="14" fill="var(--color-surface-container-low)"/>
      <rect x="16" y="16" width="248" height="128" rx="12" fill="white" opacity="0.8"/>
      <rect x="28" y="26" width="80" height="8" rx="4" fill="var(--color-primary)"/>
      {['L','M','X','J','V','S','D'].map((d,i) => (
        <text key={d} x={36+i*30} y="52" fontSize="7" fill="var(--color-secondary)" opacity="0.5" fontWeight="bold">{d}</text>
      ))}
      <line x1="28" y1="58" x2="252" y2="58" stroke="var(--color-outline-variant)" strokeWidth="0.8" opacity="0.4"/>
      {Array.from({length:21},(_,i)=>i+1).map((d,i) => {
        const col=i%7, row=Math.floor(i/7), sel=[9,10,11,12].includes(d), start=d===9, end=d===12;
        return (
          <g key={d}>
            {sel&&!start&&!end&&<rect x={22+col*30} y={64+row*28} width="30" height="22" fill="var(--color-primary)" opacity="0.15"/>}
            {(start||end)&&<circle cx={36+col*30} cy={75+row*28} r="11" fill="var(--color-primary)"/>}
            <text x={36+col*30} y={79+row*28} fontSize="8" textAnchor="middle"
              fill={start||end?'white':sel?'var(--color-primary)':'var(--color-on-surface)'}
              fontWeight={sel?'bold':'normal'}>{d}</text>
          </g>
        );
      })}
    </svg>
  );
}

function ConfirmarIlust() {
  return (
    <svg viewBox="0 0 280 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="280" height="160" rx="14" fill="var(--color-surface-container-low)"/>
      <rect x="40" y="16" width="200" height="128" rx="14" fill="white" opacity="0.9"/>
      <circle cx="140" cy="60" r="24" fill="var(--color-primary-container)"/>
      <path d="M128 60 L136 68 L152 52" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <rect x="90" y="94" width="100" height="8" rx="4" fill="var(--color-primary)" opacity="0.7"/>
      <rect x="76" y="108" width="128" height="6" rx="3" fill="var(--color-secondary)" opacity="0.3"/>
      <rect x="90" y="120" width="100" height="14" rx="7" fill="var(--color-primary)"/>
      <rect x="110" y="124" width="60" height="6" rx="3" fill="white" opacity="0.8"/>
    </svg>
  );
}

function DisfrutarIlust() {
  return (
    <svg viewBox="0 0 280 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="280" height="160" rx="14" fill="var(--color-surface-container-low)"/>
      <rect x="16" y="16" width="248" height="128" rx="12" fill="white" opacity="0.8"/>
      <rect x="28" y="26" width="100" height="8" rx="4" fill="var(--color-primary)" opacity="0.7"/>
      <rect x="28" y="40" width="70" height="6" rx="3" fill="var(--color-secondary)" opacity="0.3"/>
      {[0,1,2,3,4].map(i=>(
        <polygon key={i} points={`${72+i*24},65 ${74+i*24},71 ${80+i*24},71 ${76+i*24},75 ${78+i*24},81 ${72+i*24},77 ${66+i*24},81 ${68+i*24},75 ${64+i*24},71 ${70+i*24},71`}
          fill={i<4?'var(--color-primary)':'var(--color-surface-container-low)'} opacity={i<4?1:0.5} transform={`scale(0.55) translate(${i*18}, 55)`}/>
      ))}
      {[0,1].map(i=>(
        <g key={i}>
          <circle cx="40" cy={108+i*28} r="10" fill="var(--color-primary-container)"/>
          <rect x="56" y={103+i*28} width="60" height="5" rx="2.5" fill="var(--color-secondary)" opacity="0.5"/>
          <rect x="56" y={112+i*28} width="130" height="4" rx="2" fill="var(--color-secondary)" opacity="0.25"/>
          <rect x="56" y={119+i*28} width="100" height="4" rx="2" fill="var(--color-secondary)" opacity="0.2"/>
        </g>
      ))}
    </svg>
  );
}

function PlatformIlust() {
  return (
    <svg viewBox="0 0 560 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="560" height="320" rx="16" fill="var(--color-surface-container-low)"/>
      <rect x="0" y="0" width="560" height="32" rx="16" fill="var(--color-surface-container-high)" opacity="0.6"/>
      <rect x="0" y="16" width="560" height="16" fill="var(--color-surface-container-high)" opacity="0.6"/>
      <circle cx="20" cy="16" r="5" fill="#ff6b6b" opacity="0.7"/>
      <circle cx="36" cy="16" r="5" fill="#ffd93d" opacity="0.7"/>
      <circle cx="52" cy="16" r="5" fill="#6bcb77" opacity="0.7"/>
      <rect x="100" y="10" width="260" height="12" rx="6" fill="var(--color-surface-container-low)" opacity="0.8"/>
      <rect x="120" y="13" width="120" height="6" rx="3" fill="var(--color-secondary)" opacity="0.3"/>
      <rect x="0" y="32" width="560" height="36" fill="white" opacity="0.9"/>
      <rect x="12" y="42" width="48" height="10" rx="5" fill="var(--color-primary)"/>
      <rect x="180" y="44" width="36" height="6" rx="3" fill="var(--color-secondary)" opacity="0.3"/>
      <rect x="228" y="44" width="48" height="6" rx="3" fill="var(--color-secondary)" opacity="0.3"/>
      <rect x="288" y="44" width="56" height="6" rx="3" fill="var(--color-secondary)" opacity="0.3"/>
      <circle cx="524" cy="50" r="12" fill="var(--color-primary)" opacity="0.5"/>
      <rect x="492" y="44" width="22" height="12" rx="6" fill="var(--color-primary-container)"/>
      <rect x="0" y="68" width="560" height="80" fill="var(--color-primary-container)" opacity="0.15"/>
      <rect x="24" y="82" width="120" height="14" rx="7" fill="var(--color-on-surface)" opacity="0.7"/>
      <rect x="24" y="102" width="90" height="8" rx="4" fill="var(--color-secondary)" opacity="0.3"/>
      <rect x="24" y="118" width="180" height="20" rx="10" fill="white" opacity="0.8"/>
      <rect x="32" y="124" width="60" height="8" rx="4" fill="var(--color-secondary)" opacity="0.2"/>
      <rect x="178" y="122" width="20" height="12" rx="6" fill="var(--color-primary)"/>
      {[0,1,2,3].map(i=>(
        <g key={i}>
          <rect x={12+i*136} y="158" width="124" height="90" rx="12" fill="white" opacity="0.85"/>
          <rect x={12+i*136} y="158" width="124" height="46" rx="12" fill="var(--color-primary-container)" opacity={0.3+i*0.1}/>
          <rect x={12+i*136} y="170" width="124" height="34" rx="0" fill="var(--color-primary-container)" opacity={0.2+i*0.05}/>
          <rect x={20+i*136} y="212" width="60" height="7" rx="3.5" fill="var(--color-on-surface)" opacity="0.6"/>
          <rect x={20+i*136} y="224" width="40" height="5" rx="2.5" fill="var(--color-secondary)" opacity="0.3"/>
          <rect x={84+i*136} y="210" width="44" height="16" rx="8" fill="var(--color-primary)" opacity="0.8"/>
          <rect x={90+i*136} y="215" width="32" height="6" rx="3" fill="white" opacity="0.9"/>
        </g>
      ))}
      <rect x="0" y="256" width="560" height="64" fill="var(--color-surface-container-low)" opacity="0.5"/>
      <rect x="24" y="268" width="48" height="8" rx="4" fill="var(--color-primary)" opacity="0.5"/>
      {[0,1,2,3].map(i=>(
        <rect key={i} x={100+i*100} y="268" width="60" height="6" rx="3" fill="var(--color-secondary)" opacity="0.2"/>
      ))}
    </svg>
  );
}

const PASOS = [
  { num: '01', titulo: 'Busca tu espacio',     desc: 'Explora canchas, spas, salones y más. Filtra por tipo, precio y disponibilidad.',     Ilust: BuscarIlust    },
  { num: '02', titulo: 'Elige tu fecha',       desc: 'Selecciona el día y horario que mejor te convenga en nuestro calendario interactivo.', Ilust: ElegirIlust    },
  { num: '03', titulo: 'Confirma al instante', desc: 'Recibe confirmación inmediata. Todo el proceso toma menos de 2 minutos.',              Ilust: ConfirmarIlust },
  { num: '04', titulo: 'Disfruta y valora',    desc: 'Asiste a tu reserva y deja tu reseña. Tu opinión ayuda a otros clientes.',            Ilust: DisfrutarIlust },
];

const BENEFICIOS_CLIENTE = [
  { titulo: 'Mis Reservas',   desc: 'Historial completo de todas tus reservas pasadas y futuras. Cancela o gestiona desde tu cuenta.' },
  { titulo: 'Mis Tickets',    desc: 'Sistema de soporte directo con el equipo de Ethereal para resolver cualquier inconveniente.'      },
  { titulo: 'Notificaciones', desc: 'Alertas en tiempo real cuando tu reserva es confirmada, modificada o cuando hay novedades.'       },
  { titulo: 'Perfil personal',desc: 'Administra tu información, foto y contraseña desde un solo lugar cómodo y seguro.'               },
];

const EASE = [0.22, 1, 0.36, 1];
const VP   = { once: true, margin: '-80px' };

export default function ComoFunciona() {
  const navigate = useNavigate();

  return (
    <>
      {/* ── CÓMO FUNCIONA ── */}
      <section className="py-28 px-4 md:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <motion.div
            className="text-center mb-20"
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
              Simple y rápido
            </motion.span>
            <h2 className="font-headline text-3xl md:text-5xl font-bold text-[var(--color-on-surface)] mb-4">
              ¿Cómo funciona?
            </h2>
            <p className="text-[var(--color-secondary)] text-lg max-w-xl mx-auto">
              Reserva tu espacio favorito en 4 pasos sencillos, sin complicaciones.
            </p>
          </motion.div>

          {/* Steps grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {PASOS.map((paso, i) => (
              <motion.div
                key={paso.num}
                initial={{ opacity: 0, y: 48 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ delay: i * 0.12, duration: 0.6, ease: EASE }}
                whileHover={{ y: -6, boxShadow: '0 24px 48px rgba(15,107,88,0.10)', transition: { duration: 0.25, ease: EASE } }}
                className="bg-[var(--color-surface-container-lowest)] rounded-3xl p-6
                  border border-[var(--color-outline-variant)]
                  hover:border-[var(--color-primary-container)]
                  transition-colors duration-300 flex flex-col gap-4 cursor-default"
              >
                {/* Número + línea */}
                <div className="flex items-center gap-3">
                  <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={VP}
                    transition={{ delay: i * 0.12 + 0.25, duration: 0.4, ease: [0.34, 1.4, 0.64, 1] }}
                    className="text-[var(--color-primary)] font-black text-xs tracking-widest"
                  >
                    {paso.num}
                  </motion.span>
                  {i < 3 && <div className="flex-1 h-px bg-[var(--color-outline-variant)]" />}
                </div>

                {/* Ilustración */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={VP}
                  transition={{ delay: i * 0.12 + 0.15, duration: 0.5, ease: EASE }}
                  className="rounded-2xl overflow-hidden border border-[var(--color-outline-variant)] h-36"
                >
                  <paso.Ilust />
                </motion.div>

                <h3 className="font-bold text-lg text-[var(--color-on-surface)]">{paso.titulo}</h3>
                <p className="text-[var(--color-secondary)] text-sm leading-relaxed">{paso.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PARA CLIENTES ── */}
      <section className="bg-[var(--color-surface-container-low)] py-28 px-4 md:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Texto izquierda */}
            <div>
              <motion.span
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VP}
                transition={{ duration: 0.5, ease: EASE }}
                className="text-[var(--color-primary)] font-bold tracking-widest uppercase text-sm block mb-4"
              >
                Para clientes
              </motion.span>

              <motion.h2
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ duration: 0.6, delay: 0.07, ease: EASE }}
                className="font-headline text-4xl md:text-5xl font-bold text-[var(--color-on-surface)] mb-6 leading-tight"
              >
                Tu cuenta, tu control
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ duration: 0.6, delay: 0.14, ease: EASE }}
                className="text-[var(--color-secondary)] text-lg leading-relaxed mb-10"
              >
                Desde tu perfil de Ethereal tienes todo lo que necesitas para gestionar tus experiencias
                de forma simple y transparente.
              </motion.p>

              <div className="space-y-5">
                {BENEFICIOS_CLIENTE.map((b, i) => (
                  <motion.div
                    key={b.titulo}
                    initial={{ opacity: 0, x: -24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={VP}
                    transition={{ delay: 0.2 + i * 0.1, duration: 0.55, ease: EASE }}
                    whileHover={{ x: 6, transition: { duration: 0.2 } }}
                    className="flex items-start gap-4 p-4 rounded-2xl hover:bg-[var(--color-surface-container-lowest)] transition-colors duration-200 cursor-default"
                  >
                    <motion.div
                      whileHover={{ scale: 1.4 }}
                      transition={{ duration: 0.2 }}
                      className="w-2 h-2 rounded-full bg-[var(--color-primary)] mt-2 flex-shrink-0"
                    />
                    <div>
                      <h4 className="font-bold text-[var(--color-on-surface)] mb-1">{b.titulo}</h4>
                      <p className="text-[var(--color-secondary)] text-sm leading-relaxed">{b.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VP}
                transition={{ delay: 0.55, duration: 0.5, ease: EASE }}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/login')}
                className="mt-10 bg-[var(--color-primary)] text-white px-10 py-4 rounded-full font-bold text-base
                  hover:opacity-90 transition-opacity shadow-lg flex items-center gap-3"
              >
                Crear cuenta gratis <ArrowRight size={18} />
              </motion.button>
            </div>

            {/* Ilustración plataforma */}
            <motion.div
              initial={{ opacity: 0, x: 40, scale: 0.94 }}
              whileInView={{ opacity: 1, x: 0, scale: 1 }}
              viewport={VP}
              transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
              whileHover={{ scale: 1.02, transition: { duration: 0.35 } }}
              className="rounded-3xl overflow-hidden border border-[var(--color-outline-variant)] shadow-2xl cursor-default"
            >
              <PlatformIlust />
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
