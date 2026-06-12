import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

const COLECCIONES = [
  {
    label: 'Deporte',
    title: 'Canchas & Gimnasios',
    desc:  'Reserva canchas de fútbol, tenis, básquet y más. Espacios profesionales listos para tu próximo partido.',
    img:   'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=800&auto=format&fit=crop',
    color: 'text-[var(--color-primary)]',
  },
  {
    label: 'Bienestar',
    title: 'Spa & Salones',
    desc:  'Masajes, tratamientos faciales, cortes y más. Cuídate en los mejores salones de belleza y spas.',
    img:   'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=800&auto=format&fit=crop',
    color: 'text-[var(--color-tertiary)]',
  },
  {
    label: 'Creatividad',
    title: 'Estudios & Talleres',
    desc:  'Fotografía, música, arte y más. Alquila estudios creativos equipados para dar vida a tus proyectos.',
    img:   'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop',
    color: 'text-[var(--color-secondary)]',
  },
];

const EASE = [0.22, 1, 0.36, 1];
const VP   = { once: true, margin: '-80px' };

export default function Collections() {
  const navigate = useNavigate();

  return (
    <section className="bg-[var(--color-surface-container-low)] py-24 px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="max-w-2xl space-y-4">
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={VP}
              transition={{ duration: 0.5, ease: EASE }}
              className="text-[var(--color-primary)] font-bold tracking-widest uppercase text-sm block"
            >
              Nuestra Selección
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VP}
              transition={{ duration: 0.6, delay: 0.07, ease: EASE }}
              className="font-headline text-4xl md:text-5xl font-bold leading-tight text-[var(--color-on-surface)]"
            >
              Colecciones Curadas
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VP}
              transition={{ duration: 0.6, delay: 0.14, ease: EASE }}
              className="text-[var(--color-secondary)] text-lg"
            >
              Encuentra el espacio perfecto para cada actividad, todo en un solo lugar.
            </motion.p>
          </div>

          <motion.button
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={VP}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ x: 4 }}
            onClick={() => navigate('/descubrir')}
            className="text-[var(--color-primary)] font-semibold flex items-center gap-2 group whitespace-nowrap"
          >
            Explorar todo <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {COLECCIONES.map((col, i) => (
            <motion.div
              key={col.title}
              className={`group cursor-pointer ${i === 1 ? 'lg:translate-y-12' : ''}`}
              initial={{ opacity: 0, y: 48, scale: 0.95 }}
              whileInView={{ opacity: 1, y: i === 1 ? 48 : 0, scale: 1 }}
              viewport={VP}
              transition={{ delay: i * 0.13, duration: 0.65, ease: EASE }}
              whileHover={{
                y: i === 1 ? 40 : -10,
                transition: { duration: 0.3, ease: EASE },
              }}
              onClick={() => navigate('/descubrir')}
            >
              {/* Imagen */}
              <div className="aspect-square rounded-3xl overflow-hidden relative mb-6 shadow-md group-hover:shadow-2xl transition-shadow duration-500">
                <img
                  className="w-full h-full object-cover group-hover:scale-[1.07] transition-transform duration-700"
                  src={col.img}
                  alt={col.title}
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
                {/* Label chip */}
                <motion.div
                  className="absolute top-6 left-6"
                  whileHover={{ scale: 1.05 }}
                >
                  <span className={`bg-white/90 backdrop-blur px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${col.color}`}>
                    {col.label}
                  </span>
                </motion.div>
                {/* Arrow icon on hover */}
                <div className="absolute bottom-5 right-5 w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm
                  flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0
                  transition-all duration-300">
                  <ArrowRight size={15} className="text-white" />
                </div>
              </div>

              {/* Text */}
              <h3 className="font-headline text-2xl font-bold mb-2 text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors duration-200">
                {col.title}
              </h3>
              <p className="text-[var(--color-secondary)] leading-relaxed">{col.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
