// src/components/SearchSidebar.jsx
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const CATEGORIAS = ['todas', 'cancha', 'salon', 'spa', 'consultorio', 'estudio', 'otro'];
const AMENIDADES = ['Cancha techada', 'Estacionamiento', 'Vestuarios', 'Wifi', 'Iluminación', 'A/C'];

export default function SearchSidebar({ categoria, setCategoria, busqueda, setBusqueda }) {
  const [maxPrice, setMaxPrice]     = useState(1500);
  const [amenidades, setAmenidades] = useState([]);
  const [checkIn, setCheckIn]       = useState('');
  const [checkOut, setCheckOut]     = useState('');

  const toggleAmenidad = (a) =>
    setAmenidades(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);

  const hoy = new Date().toISOString().split('T')[0];

  return (
    <aside className="hidden lg:flex flex-col w-80 min-w-[320px] bg-[var(--color-surface-container-low)] p-8 gap-8 overflow-y-auto h-[calc(100vh-5rem)] sticky top-20 border-r border-[var(--color-outline-variant)]">

      <h3 className="font-headline text-xl font-bold text-[var(--color-on-surface)] tracking-tight">
        Refinar búsqueda
      </h3>

      {/* ── Búsqueda ── */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)]">Buscar</label>
        <div className="bg-[var(--color-surface-container-lowest)] px-4 py-3 rounded-2xl border border-[var(--color-outline-variant)] shadow-sm w-full">
          <input
            type="text"
            placeholder="Nombre del negocio..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className="bg-transparent border-none outline-none text-sm w-full text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/50"
          />
        </div>
      </div>

      {/* ── Fechas ── */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)]">Fechas</label>
        <div className="bg-[var(--color-surface-container-lowest)] px-4 py-4 rounded-2xl border border-[var(--color-outline-variant)] shadow-sm w-full">
          <div className="flex items-center gap-2 w-full">
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-[10px] text-[var(--color-secondary)] font-bold uppercase mb-1">Entrada</span>
              <input
                type="date" min={hoy} value={checkIn}
                onChange={e => setCheckIn(e.target.value)}
                className="bg-transparent border-none outline-none text-sm font-semibold text-[var(--color-on-surface)] w-full"
              />
            </div>
            <ArrowRight size={14} className="text-[var(--color-secondary)] opacity-50 flex-shrink-0" />
            <div className="flex flex-col flex-1 min-w-0 text-right">
              <span className="text-[10px] text-[var(--color-secondary)] font-bold uppercase mb-1">Salida</span>
              <input
                type="date" min={checkIn || hoy} value={checkOut}
                onChange={e => setCheckOut(e.target.value)}
                className="bg-transparent border-none outline-none text-sm font-semibold text-[var(--color-on-surface)] w-full text-right"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Rango de precio ── */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)]">Rango de precio</label>
          <span className="text-xs font-bold text-[var(--color-primary)]">S/0 — S/{maxPrice}+</span>
        </div>
        <div className="w-full px-1">
          <input
            type="range" min="50" max="1500" step="50"
            value={maxPrice}
            onChange={e => setMaxPrice(Number(e.target.value))}
            className="w-full h-1.5 bg-[var(--color-surface-container-highest)] rounded-full appearance-none cursor-pointer accent-[var(--color-primary)]"
          />
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-[var(--color-secondary)]">S/50</span>
            <span className="text-[10px] text-[var(--color-secondary)]">S/1,500+</span>
          </div>
        </div>
      </div>

      {/* ── Categoría ── */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)]">Categoría</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIAS.map(cat => (
            <button key={cat} onClick={() => setCategoria(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold capitalize transition-all ${
                categoria === cat
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'bg-[var(--color-surface-container-lowest)] text-[var(--color-secondary)] border border-[var(--color-outline-variant)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
              }`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Amenidades ── */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)]">Amenidades</label>
        <div className="flex flex-wrap gap-2">
          {AMENIDADES.map(a => (
            <button key={a} onClick={() => toggleAmenidad(a)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                amenidades.includes(a)
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'bg-[var(--color-surface-container-lowest)] text-[var(--color-secondary)] border border-[var(--color-outline-variant)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
              }`}>
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* ── CTA ── */}
      <div className="mt-auto bg-[var(--color-tertiary-container)]/30 p-6 rounded-2xl relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-[10px] font-bold text-[var(--color-tertiary)] uppercase tracking-widest mb-1">Exclusivo</p>
          <h4 className="text-base font-bold text-[var(--color-on-surface)] leading-snug mb-4">
            Registra tu negocio con nosotros
          </h4>
          <Link to="/admin"
            className="inline-block px-6 py-2.5 bg-[var(--color-primary)] text-white rounded-full text-xs font-bold hover:opacity-90 transition-opacity">
            Registrar
          </Link>
        </div>
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-[var(--color-tertiary)]/10 rounded-full blur-2xl" />
      </div>
    </aside>
  );
}