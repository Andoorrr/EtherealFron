import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Star, MapPin, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { listarLocalesAPI } from '../api/locales';

const PRECIO_SUFIJO = { hospedaje: '/noche', local: '/mes', servicio: '/hora' };
const GRAD = {
  hospedaje: 'from-blue-100 to-cyan-200',
  local:     'from-amber-100 to-orange-200',
  servicio:  'from-emerald-100 to-teal-200',
};
const EMOJI = {
  cancha: '⚽', salon: '💇', spa: '🧖', consultorio: '🏥',
  estudio: '🎨', otro: '🏪', casa: '🏠', departamento: '🏢',
  local: '🏪', oficina: '💼',
};

const EASE = [0.22, 1, 0.36, 1];
const VP   = { once: true, margin: '-70px' };

function LocalCard({ local, index }) {
  const tipo   = local.tipoAlquiler || 'servicio';
  const sufijo = PRECIO_SUFIJO[tipo] ?? '/hora';
  const grad   = GRAD[tipo] ?? GRAD.servicio;
  const emoji  = EMOJI[local.categoria] ?? '🏪';
  const imagen = local.imagenes?.[0] ?? null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VP}
      transition={{ delay: index * 0.1, duration: 0.6, ease: EASE }}
      whileHover={{ y: -8, transition: { duration: 0.25, ease: EASE } }}
      className="group bg-[var(--color-surface-container-lowest)] rounded-2xl overflow-hidden
        border border-[var(--color-outline-variant)] shadow-sm
        hover:shadow-[0_20px_48px_rgba(15,107,88,0.1)] transition-shadow duration-500 cursor-pointer"
    >
      {/* Imagen */}
      <div className={`relative h-48 bg-gradient-to-br ${grad} overflow-hidden`}>
        {imagen
          ? <img src={imagen} alt={local.nombre}
              className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-700" />
          : <div className="w-full h-full flex items-center justify-center text-5xl opacity-20 select-none">{emoji}</div>
        }
        {/* Overlay al hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className="absolute bottom-3 left-3">
          <span className="px-3 py-1 bg-[var(--color-primary)] text-white text-xs font-bold rounded-full shadow">
            S/{local.precio} {sufijo}
          </span>
        </div>
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full">
          <Star size={11} className="fill-amber-400 text-amber-400" />
          <span className="text-xs font-bold text-[var(--color-on-surface)]">Nuevo</span>
        </div>
      </div>

      {/* Info */}
      <div className="p-5">
        <h3 className="font-bold text-[var(--color-on-surface)] mb-1 truncate group-hover:text-[var(--color-primary)] transition-colors duration-200">
          {local.nombre}
        </h3>
        {local.direccion && (
          <p className="text-xs text-[var(--color-secondary)] flex items-center gap-1 mb-3">
            <MapPin size={11} className="text-[var(--color-primary)]" /> {local.direccion}
          </p>
        )}
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--color-secondary)] capitalize bg-[var(--color-surface-container-low)] px-2 py-1 rounded-full">
            {local.categoria?.replace('_', ' ')}
          </span>
          <Link to={`/negocio/${local.negocio?._id ?? local.negocioId}`} state={{ localId: local._id }}>
            <motion.div
              whileHover={{ x: 3 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:opacity-70 transition-opacity"
            >
              Reservar <ArrowRight size={13} />
            </motion.div>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export default function LocalesDestacados() {
  const [locales, setLocales]   = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    listarLocalesAPI({})
      .then(data => setLocales(data.slice(0, 6)))
      .catch(console.error)
      .finally(() => setCargando(false));
  }, []);

  if (!cargando && locales.length === 0) return null;

  return (
    <section className="py-20 px-4 md:px-8 bg-[var(--color-surface-container-low)]/40">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VP}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <div>
            <motion.span
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={VP}
              transition={{ duration: 0.5, ease: EASE, delay: 0.05 }}
              className="text-[var(--color-primary)] font-bold tracking-widest uppercase text-sm block mb-3"
            >
              Disponible ahora
            </motion.span>
            <h2 className="font-headline text-3xl md:text-4xl font-extrabold tracking-tighter text-[var(--color-on-surface)]">
              Locales destacados
            </h2>
            <p className="text-[var(--color-secondary)] mt-2">
              Espacios verificados listos para reservar hoy.
            </p>
          </div>
          <motion.div whileHover={{ x: 4 }} transition={{ duration: 0.2 }}>
            <Link to="/descubrir"
              className="flex items-center gap-2 text-[var(--color-primary)] font-bold text-sm hover:opacity-70 transition-opacity whitespace-nowrap">
              Ver todos los locales <ArrowRight size={16} />
            </Link>
          </motion.div>
        </motion.div>

        {/* Grid */}
        {cargando ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="animate-spin text-[var(--color-primary)]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {locales.map((l, i) => (
              <LocalCard key={l._id} local={l} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
