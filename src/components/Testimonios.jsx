import { motion } from 'motion/react';
import { Star } from 'lucide-react';

const TESTIMONIOS = [
  { nombre: "Valentina Torres", rol: "Cliente frecuente",    texto: "Reservé una cancha en minutos. El proceso fue increíblemente sencillo y el local exactamente como se veía en las fotos.", rating: 5, avatar: "VT" },
  { nombre: "Diego Ramírez",    rol: "Emprendedor",          texto: "Como dueño de negocio, Ethereal me ayudó a llenar mis horarios vacíos. Las reservas llegan solas.",                       rating: 5, avatar: "DR" },
  { nombre: "Luciana Mendez",   rol: "Instructora de yoga",  texto: "Mi estudio de yoga ahora tiene reservas todos los días. La plataforma es elegante y mis clientes la adoran.",             rating: 5, avatar: "LM" },
  { nombre: "Andrés Castillo",  rol: "Fotógrafo profesional",texto: "Alquilé un estudio para una sesión importante. Todo perfecto, sin sorpresas ni complicaciones.",                          rating: 5, avatar: "AC" },
  { nombre: "Sofía Herrera",    rol: "Terapeuta",            texto: "Gestionar mi consultorio nunca fue tan fácil. Mis pacientes reservan en línea y yo solo me preocupo de atenderlos.",      rating: 5, avatar: "SH" },
  { nombre: "Miguel Ángel Ríos",rol: "Entrenador personal",  texto: "La cancha estaba en perfectas condiciones. Muy recomendable para deportistas serios.",                                    rating: 5, avatar: "MA" },
  { nombre: "Camila Vega",      rol: "Estilista",            texto: "Mi salón tiene reservas llenas cada semana. El panel es muy intuitivo.",                                                  rating: 5, avatar: "CV" },
  { nombre: "Roberto Paredes",  rol: "Arquitecto",           texto: "Alquilé una oficina por semanas para mi equipo. Excelente relación precio-calidad.",                                      rating: 5, avatar: "RP" },
];

const FILA_1 = TESTIMONIOS.slice(0, 4);
const FILA_2 = TESTIMONIOS.slice(4, 8);

const COLORES_AVATAR = [
  "bg-[var(--color-primary)]",
  "bg-[var(--color-tertiary)]",
  "bg-emerald-600",
  "bg-amber-600",
  "bg-rose-600",
  "bg-indigo-600",
];

const EASE = [0.22, 1, 0.36, 1];
const VP   = { once: true, margin: '-80px' };

function TestimonioCard({ t, idx }) {
  return (
    <div className="flex-shrink-0 w-80 bg-white/80 backdrop-blur-sm border border-[var(--color-outline-variant)]
      rounded-2xl p-6 mx-3 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
      <div className="flex gap-0.5 mb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} size={14}
            className={i < t.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'} />
        ))}
      </div>
      <p className="text-sm text-[var(--color-secondary)] leading-relaxed mb-5 line-clamp-3">
        "{t.texto}"
      </p>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-black flex-shrink-0 ${COLORES_AVATAR[idx % COLORES_AVATAR.length]}`}>
          {t.avatar}
        </div>
        <div>
          <p className="text-sm font-bold text-[var(--color-on-surface)]">{t.nombre}</p>
          <p className="text-xs text-[var(--color-secondary)]">{t.rol}</p>
        </div>
      </div>
    </div>
  );
}

function FilaMarquee({ items, reverse = false }) {
  const duplicados = [...items, ...items];
  return (
    <div className="overflow-hidden relative">
      <div className="absolute left-0 top-0 bottom-0 w-40 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to right, var(--color-surface) 30%, transparent 100%)' }} />
      <div className="absolute right-0 top-0 bottom-0 w-40 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to left, var(--color-surface) 30%, transparent 100%)' }} />
      <div
        className="flex"
        style={{
          animation: `marquee${reverse ? 'Reverse' : ''} 40s linear infinite`,
          width: 'max-content',
        }}
      >
        {duplicados.map((t, i) => (
          <TestimonioCard key={`${t.nombre}-${i}`} t={t} idx={i} />
        ))}
      </div>
    </div>
  );
}

export default function Testimonios() {
  return (
    <section className="py-16 bg-[var(--color-surface)] overflow-hidden">
      <style>{`
        @keyframes marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marqueeReverse {
          0%   { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
      `}</style>

      {/* Header con scroll animation */}
      <motion.div
        className="text-center mb-10 px-6"
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VP}
        transition={{ duration: 0.65, ease: EASE }}
      >
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VP}
          transition={{ duration: 0.45, delay: 0.05, ease: EASE }}
          className="text-[var(--color-primary)] font-bold tracking-widest uppercase text-sm block mb-4"
        >
          Lo que dicen nuestros usuarios
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VP}
          transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
          className="font-headline text-3xl md:text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)] mb-4"
        >
          Miles confían en Ethereal
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VP}
          transition={{ duration: 0.6, delay: 0.17, ease: EASE }}
          className="text-[var(--color-secondary)] text-lg max-w-xl mx-auto"
        >
          Clientes y negocios de toda la plataforma comparten su experiencia.
        </motion.p>

        {/* Rating aggregate */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VP}
          transition={{ duration: 0.5, delay: 0.25, ease: EASE }}
          className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-full
            bg-amber-50 border border-amber-200/60"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
          ))}
          <span className="text-sm font-bold text-amber-700">4.9</span>
          <span className="text-sm text-amber-600/70">· 2,000+ reseñas</span>
        </motion.div>
      </motion.div>

      {/* Filas marquee */}
      <div className="mb-4">
        <FilaMarquee items={FILA_1} reverse={false} />
      </div>
      <div>
        <FilaMarquee items={FILA_2} reverse={true} />
      </div>
    </section>
  );
}
