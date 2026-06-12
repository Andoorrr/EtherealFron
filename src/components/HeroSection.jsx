import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, MapPin, CalendarDays, Sparkles, Check,
  Dumbbell, Scissors, Store, Palette, Stethoscope, Heart, Star,
} from 'lucide-react';
import { motion } from 'motion/react';

const CATEGORIAS = [
  { value: 'all',         label: 'Todos',        icon: Store       },
  { value: 'cancha',      label: 'Cancha',        icon: Dumbbell    },
  { value: 'salon',       label: 'Salón',         icon: Scissors    },
  { value: 'estudio',     label: 'Estudio',       icon: Palette     },
  { value: 'consultorio', label: 'Consultorio',   icon: Stethoscope },
  { value: 'spa',         label: 'Spa',           icon: Heart       },
];

const STATS = [
  { num: '500+', label: 'negocios' },
  { num: '2K+',  label: 'reservas' },
  { num: '98%',  label: 'satisfechos' },
];

const AVATARS = ['#a1f2d9', '#cce5ff', '#dacefd', '#d8f0e7', '#e0f5ee'];

const SLOTS = ['2:00 PM', '3:00 PM', '5:00 PM', '7:00 PM'];

// Stagger fade-up helper
const fadeUp = (delay = 0) => ({
  initial:    { opacity: 0, y: 28 },
  animate:    { opacity: 1, y: 0  },
  transition: { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
});

export default function HeroSection() {
  const navigate = useNavigate();
  const hoy      = new Date().toISOString().split('T')[0];

  const [ubicacion, setUbicacion] = useState('');
  const [fecha,     setFecha]     = useState('');
  const [categoria, setCategoria] = useState('all');

  const handleBuscar = (e) => {
    e.preventDefault();
    navigate('/descubrir', { state: { ubicacion, fecha, categoria } });
  };

  return (
    <section
      className="relative w-full min-h-screen overflow-hidden isolate flex items-center"
    >
      {/* Foto de fondo */}
      <img
        src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&q=85"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center"
        style={{ zIndex: -30 }}
      />

      {/* Overlay 1 — capa base oscura con tinte brand */}
      <div
        className="absolute inset-0"
        style={{
          zIndex: -20,
          background: 'rgba(7, 22, 17, 0.78)',
        }}
      />

      {/* Overlay 2 — degradado brand encima para dar tono teal */}
      <div
        className="absolute inset-0"
        style={{
          zIndex: -10,
          background: 'linear-gradient(140deg, rgba(7,30,26,0.60) 0%, rgba(13,48,40,0.40) 55%, rgba(10,33,24,0.55) 100%)',
        }}
      />

      {/* Dot-grid texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          zIndex: -5,
          backgroundImage: 'radial-gradient(circle, #6ef0cc 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      />

      {/* Ambient glow blobs */}
      <div className="pointer-events-none absolute top-1/4 left-1/3 w-[560px] h-[560px] rounded-full opacity-20"
        style={{ zIndex: -5, background: 'radial-gradient(circle, #0f6b58 0%, transparent 68%)', filter: 'blur(72px)' }} />
      <div className="pointer-events-none absolute bottom-0 right-1/3 w-[380px] h-[380px] rounded-full opacity-15"
        style={{ zIndex: -5, background: 'radial-gradient(circle, #1db08a 0%, transparent 68%)', filter: 'blur(90px)' }} />

      {/* ── Main grid ─────────────────────────────────────────────── */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-10 xl:px-16
        pt-28 pb-16 grid grid-cols-1 lg:grid-cols-[1fr_400px] xl:grid-cols-[1fr_440px]
        gap-14 xl:gap-20 items-center">

        {/* ════════════════ LEFT: Copy + Search ════════════════ */}
        <div className="flex flex-col gap-7">

          {/* Eyebrow */}
          <motion.div {...fadeUp(0)} className="self-start inline-flex items-center gap-2
            px-4 py-2 rounded-full border border-white/15 bg-white/[0.07] backdrop-blur-sm">
            <Sparkles size={12} className="text-[#6ef0cc]" />
            <span className="text-[10.5px] font-bold tracking-[0.22em] uppercase text-[#6ef0cc]">
              Plataforma de Reservas
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            {...fadeUp(0.07)}
            className="font-bold leading-[0.94] tracking-[-0.04em] text-white"
            style={{
              fontFamily: 'var(--font-headline)',
              fontSize: 'clamp(42px, 5.5vw, 78px)',
              textShadow: '0 2px 24px rgba(0,0,0,0.25)',
            }}
          >
            Reserva el espacio{' '}
            <span style={{
              background: 'linear-gradient(92deg, #6ef0cc 0%, #29c99a 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}>
              ideal
            </span>{' '}
            para ti.
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            {...fadeUp(0.14)}
            className="text-white/65 text-[16.5px] leading-[1.65] max-w-[440px]"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            Canchas, salones, estudios, consultorios y más.
            Confirmado en segundos, sin llamadas.
          </motion.p>

          {/* Category chips */}
          <motion.div {...fadeUp(0.2)} className="flex flex-wrap gap-2">
            {CATEGORIAS.map(({ value, label, icon: Icon }) => {
              const active = categoria === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setCategoria(value)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full
                    text-[12.5px] font-semibold border transition-all duration-200
                    ${active
                      ? 'bg-[#0f6b58] border-[#0f6b58] text-white shadow-[0_4px_18px_rgba(15,107,88,0.5)]'
                      : 'bg-white/[0.07] border-white/12 text-white/65 hover:bg-white/14 hover:text-white'
                    }`}
                >
                  <Icon size={12} strokeWidth={2.5} />
                  {label}
                </button>
              );
            })}
          </motion.div>

          {/* Search form */}
          <motion.form
            {...fadeUp(0.27)}
            onSubmit={handleBuscar}
            className="flex flex-col sm:flex-row items-stretch sm:items-center rounded-2xl overflow-hidden"
            style={{
              background: 'rgba(255,255,255,0.97)',
              padding: 6,
              boxShadow: '0 28px 70px -12px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.1)',
            }}
          >
            {/* Ubicación */}
            <label className="flex-1 flex items-center gap-2.5 px-4 py-3
              sm:border-r border-black/[0.07] cursor-text group">
              <MapPin size={16} className="text-[#0f6b58] flex-shrink-0" />
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#43627d]">
                  Ubicación
                </span>
                <input
                  type="text"
                  value={ubicacion}
                  onChange={e => setUbicacion(e.target.value)}
                  placeholder="¿Dónde?"
                  className="outline-none bg-transparent text-[13.5px] font-semibold
                    text-[#2a3433] placeholder:text-gray-400 placeholder:font-normal w-full"
                />
              </div>
            </label>

            {/* Fecha */}
            <label className="flex items-center gap-2.5 px-4 py-3 sm:w-44 cursor-pointer">
              <CalendarDays size={16} className="text-[#0f6b58] flex-shrink-0" />
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#43627d]">
                  Fecha
                </span>
                <input
                  type="date"
                  value={fecha}
                  min={hoy}
                  onChange={e => setFecha(e.target.value)}
                  className="outline-none bg-transparent text-[13.5px] font-semibold text-[#2a3433] w-full"
                />
              </div>
            </label>

            {/* CTA */}
            <div className="px-1.5 pb-1.5 pt-1 sm:py-1 sm:pl-2 sm:pr-1 flex-shrink-0">
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2
                  bg-[#0f6b58] text-white font-bold text-[14px] px-6 py-[13px]
                  rounded-[14px] hover:brightness-110 active:scale-[0.97]
                  transition-all duration-150"
                style={{ boxShadow: '0 4px 18px rgba(15,107,88,0.55)' }}
              >
                <Search size={15} strokeWidth={2.5} />
                Buscar
              </button>
            </div>
          </motion.form>

          {/* Trust strip */}
          <motion.div
            {...fadeUp(0.34)}
            className="flex flex-wrap items-center gap-x-6 gap-y-3"
          >
            {/* Avatares + rating */}
            <div className="flex items-center gap-2.5">
              <div className="flex">
                {AVATARS.map((color, i) => (
                  <span
                    key={i}
                    className={`w-6 h-6 rounded-full border-[1.5px] border-white/25 ${i > 0 ? '-ml-2' : ''}`}
                    style={{ background: color }}
                  />
                ))}
              </div>
              <span className="text-[12.5px] text-white/75">
                <Star size={11} className="inline text-amber-400 fill-amber-400 mr-0.5 mb-px" />
                <strong className="text-white font-bold">4.9</strong>
                <span className="ml-1 text-white/55">· 2,000+ reseñas</span>
              </span>
            </div>

            <span className="hidden sm:block w-px h-5 bg-white/15" />

            {/* Stats */}
            <div className="flex items-center gap-5">
              {STATS.map((s, i) => (
                <span key={s.label} className="text-[12.5px]">
                  {i > 0 && <span className="inline-block w-px h-3.5 bg-white/15 mr-5 align-middle" />}
                  <strong className="text-white font-bold">{s.num}</strong>
                  <span className="text-white/50 ml-1">{s.label}</span>
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ════════════════ RIGHT: Product preview card ════════════ */}
        <motion.div
          initial={{ opacity: 0, x: 50, y: 16 }}
          animate={{ opacity: 1, x: 0,  y: 0  }}
          transition={{ delay: 0.32, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:flex items-center justify-center relative"
        >
          {/* Floating bob animation on the card */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="relative w-full max-w-[370px]"
          >
            {/* ── Main reservation card ── */}
            <div
              className="bg-white rounded-3xl overflow-hidden w-full"
              style={{ boxShadow: '0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06)' }}
            >
              {/* Venue photo */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1546519638-68e109498ffc?w=720&q=80"
                  alt="Cancha deportiva"
                  className="w-full h-full object-cover"
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0"
                  style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.35) 100%)' }} />

                {/* Category chip */}
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm
                  text-[#0f6b58] text-[11px] font-bold px-3 py-1 rounded-full
                  flex items-center gap-1">
                  <Dumbbell size={10} strokeWidth={2.5} /> Cancha
                </span>

                {/* Confirmed badge */}
                <span className="absolute top-3 right-3 bg-[#0f6b58] text-white
                  text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
                  <Check size={10} strokeWidth={3} /> Confirmado
                </span>
              </div>

              {/* Card body */}
              <div className="p-5">
                {/* Name + rating */}
                <div className="flex items-start justify-between mb-1">
                  <h3
                    className="font-bold text-[16px] text-[#1c2f2c] leading-tight"
                    style={{ fontFamily: 'var(--font-headline)' }}
                  >
                    Cancha Municipal
                  </h3>
                  <div className="flex items-center gap-1 flex-shrink-0 mt-px">
                    <Star size={12} className="text-amber-400 fill-amber-400" />
                    <span className="text-[12.5px] font-bold text-[#2a3433]">4.9</span>
                  </div>
                </div>
                <p className="text-[12px] text-[#43627d] flex items-center gap-1 mb-4">
                  <MapPin size={11} /> San Isidro, Lima
                </p>

                {/* Booking details */}
                <div className="bg-[#f6faf9] rounded-2xl px-4 py-3.5
                  flex items-center justify-between mb-4">
                  {[
                    { label: 'Fecha', value: '29 Mayo' },
                    { label: 'Hora',  value: '3:00–4 PM' },
                    { label: 'Total', value: 'S/. 45', accent: true },
                  ].map(({ label, value, accent }, i, arr) => (
                    <div key={label} className="flex items-center gap-3">
                      {i > 0 && <div className="w-px h-7 bg-[#0f6b58]/12" />}
                      <div className="text-center">
                        <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#43627d] mb-0.5">
                          {label}
                        </p>
                        <p className={`text-[12.5px] font-bold ${accent ? 'text-[#0f6b58]' : 'text-[#1c2f2c]'}`}>
                          {value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Time slots */}
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#43627d] mb-2.5">
                    Horarios disponibles
                  </p>
                  <div className="flex gap-1.5">
                    {SLOTS.map((t, i) => (
                      <span
                        key={t}
                        className={`text-[11.5px] font-semibold px-3 py-1.5 rounded-xl ${
                          i === 1
                            ? 'bg-[#0f6b58] text-white'
                            : 'bg-[#f0f7f5] text-[#43627d]'
                        }`}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Floating "Reservado" notification ── */}
            <motion.div
              initial={{ opacity: 0, scale: 0.75, y: 8 }}
              animate={{ opacity: 1, scale: 1,    y: 0 }}
              transition={{ delay: 0.72, duration: 0.45, ease: [0.34, 1.4, 0.64, 1] }}
              className="absolute -top-5 -right-5 bg-white rounded-2xl px-4 py-3
                flex items-center gap-3"
              style={{ boxShadow: '0 12px 40px rgba(0,0,0,0.22)' }}
            >
              <div className="w-9 h-9 bg-[#0f6b58]/10 rounded-xl flex items-center justify-center">
                <Check size={16} className="text-[#0f6b58]" strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-[12px] font-bold text-[#1c2f2c] leading-tight">¡Reservado!</p>
                <p className="text-[10.5px] text-[#43627d]">Hace 2 minutos</p>
              </div>
            </motion.div>

            {/* ── Floating rating chip ── */}
            <motion.div
              initial={{ opacity: 0, scale: 0.75, x: -8 }}
              animate={{ opacity: 1, scale: 1,    x: 0 }}
              transition={{ delay: 0.88, duration: 0.45, ease: [0.34, 1.4, 0.64, 1] }}
              className="absolute -bottom-5 -left-5 bg-white rounded-2xl px-4 py-3
                flex items-center gap-3"
              style={{ boxShadow: '0 12px 40px rgba(0,0,0,0.22)' }}
            >
              <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center">
                <Star size={16} className="text-amber-400 fill-amber-400" />
              </div>
              <div>
                <p className="text-[12px] font-bold text-[#1c2f2c] leading-tight">4.9 · Excelente</p>
                <p className="text-[10.5px] text-[#43627d]">2,000+ reseñas</p>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

      </div>

      <style>{`
        input[type="date"]::-webkit-calendar-picker-indicator {
          opacity: 0.4; cursor: pointer; filter: invert(0.15);
        }
        input[type="date"]:focus::-webkit-calendar-picker-indicator { opacity: 0.7; }
        select option { color: #1a2e28; background: #fff; }
      `}</style>
    </section>
  );
}
