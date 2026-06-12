// src/pages/Descubrir.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Star, MapPin, Heart, ArrowRight, Grid2X2,
  ChevronLeft, ChevronRight, Hotel, Building2, Dumbbell,
  Search, SlidersHorizontal, X, Home, Store, Palette,
  Briefcase, Building, Package, Activity, Scissors,
  Sparkles, Music, TreePine, BedDouble
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { listarLocalesAPI } from '../api/locales';
import ErrorConexion from '../components/ErrorConexion';
import { usePageTitle } from '../hooks/usePageTitle';

const PER_PAGE = 9;

// Tipos de alquiler
const TIPOS = [
  { id: '',          label: 'Todos',              icon: Grid2X2    },
  { id: 'hospedaje', label: 'Hospedaje / Casa',   icon: Hotel      },
  { id: 'local',     label: 'Local / Oficina',    icon: Building2  },
  { id: 'servicio',  label: 'Cancha / Salón',     icon: Dumbbell   },
];

// Categorías por tipo
const CATS_POR_TIPO = {
  '':          ['todas', 'casa', 'departamento', 'hostal', 'local', 'oficina', 'cancha', 'salon', 'spa'],
  hospedaje:   ['todas', 'casa', 'departamento', 'habitacion', 'hostal', 'hotel', 'cabaña'],
  local:       ['todas', 'local', 'estudio', 'oficina', 'edificio', 'almacen', 'consultorio'],
  servicio:    ['todas', 'cancha', 'salon', 'spa', 'estudio_fitness', 'auditorio', 'otro'],
};

const PRECIO_SUFIJO = { hospedaje: '/ noche', local: '/ mes', servicio: '/ hora', '': '/ noche' };

const GRAD = {
  hospedaje: 'from-blue-100 to-cyan-200',
  local:     'from-amber-100 to-orange-200',
  servicio:  'from-emerald-100 to-teal-200',
  '':        'from-[var(--color-primary-container)] to-[var(--color-tertiary-container)]',
};

const ICON_CAT = {
  casa:           Home,
  departamento:   Building2,
  habitacion:     BedDouble,
  hostal:         Hotel,
  hotel:          Hotel,
  cabaña:         TreePine,
  local:          Store,
  estudio:        Palette,
  oficina:        Briefcase,
  edificio:       Building,
  almacen:        Package,
  consultorio:    Activity,
  cancha:         Dumbbell,
  salon:          Scissors,
  spa:            Sparkles,
  estudio_fitness:Dumbbell,
  auditorio:      Music,
  otro:           Store,
};

// ── Sidebar con botón Aplicar ─────────────────────────────────
function Sidebar({ onAplicar }) {
  const [tipoPend,     setTipoPend]     = useState('');
  const [categoriaPend, setCategoriaPend] = useState('todas');
  const [busquedaPend, setBusquedaPend] = useState('');
  const [maxPrecioPend, setMaxPrecioPend] = useState(5000);

  const cats = CATS_POR_TIPO[tipoPend] ?? CATS_POR_TIPO[''];

  // Al cambiar tipo, resetear categoría
  const handleTipo = (t) => { setTipoPend(t); setCategoriaPend('todas'); };

  const handleAplicar = () => {
    onAplicar({ tipo: tipoPend, categoria: categoriaPend, busqueda: busquedaPend, maxPrecio: maxPrecioPend });
  };

  const handleLimpiar = () => {
    setTipoPend(''); setCategoriaPend('todas');
    setBusquedaPend(''); setMaxPrecioPend(5000);
    onAplicar({ tipo: '', categoria: 'todas', busqueda: '', maxPrecio: 5000 });
  };

  return (
    <aside className="hidden lg:flex flex-col w-80 bg-[var(--color-surface-container-low)] p-8 gap-7 overflow-y-auto h-[calc(100vh-5rem)] sticky top-20 border-r border-[var(--color-outline-variant)]">

      <h3 className="font-bold text-xl text-[var(--color-on-surface)] tracking-tight">Refinar búsqueda</h3>

      {/* Buscar */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)]">Buscar</label>
        <div className="bg-white px-4 py-3 rounded-2xl border border-[var(--color-outline-variant)] shadow-sm flex items-center gap-2">
          <Search size={15} className="text-[var(--color-secondary)] flex-shrink-0" />
          <input type="text" value={busquedaPend} onChange={e => setBusquedaPend(e.target.value)}
            placeholder="Nombre del local..."
            className="bg-transparent border-none outline-none text-sm w-full text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/50" />
          {busquedaPend && (
            <button onClick={() => setBusquedaPend('')} className="text-[var(--color-secondary)] hover:text-[var(--color-primary)]">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Tipo de alquiler */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)]">Tipo de alquiler</label>
        <div className="space-y-2">
          {TIPOS.map(t => {
            const Icon = t.icon;
            const active = tipoPend === t.id;
            return (
              <button key={t.id} onClick={() => handleTipo(t.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? 'bg-[var(--color-primary)] text-white shadow-sm'
                    : 'bg-white text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-lowest)] hover:text-[var(--color-primary)] border border-[var(--color-outline-variant)]'
                }`}>
                <Icon size={16} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Precio máximo */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)]">Precio máximo</label>
          <span className="text-xs font-bold text-[var(--color-primary)]">S/{maxPrecioPend.toLocaleString()}+</span>
        </div>
        <input type="range" min="50" max="5000" step="50" value={maxPrecioPend}
          onChange={e => setMaxPrecioPend(Number(e.target.value))}
          className="w-full h-1.5 bg-[var(--color-surface-container-highest)] rounded-full appearance-none cursor-pointer accent-[var(--color-primary)]" />
        <div className="flex justify-between">
          <span className="text-[10px] text-[var(--color-secondary)]">S/50</span>
          <span className="text-[10px] text-[var(--color-secondary)]">S/5,000+</span>
        </div>
      </div>

      {/* ── Botones ── */}
      <div className="space-y-3 pt-2">
        <motion.button onClick={handleAplicar}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          className="w-full py-3.5 bg-[var(--color-primary)] text-white rounded-full font-bold text-sm shadow-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
          <SlidersHorizontal size={16} /> Aplicar filtros
        </motion.button>
        <button onClick={handleLimpiar}
          className="w-full py-3 border border-[var(--color-outline-variant)] text-[var(--color-secondary)] rounded-full font-semibold text-sm hover:bg-[var(--color-surface-container-lowest)] transition-all">
          Limpiar filtros
        </button>
      </div>

      {/* CTA */}
      <div className="mt-auto bg-[var(--color-tertiary-container)]/30 p-6 rounded-2xl relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-[10px] font-bold text-[var(--color-tertiary)] uppercase tracking-widest mb-1">Exclusivo</p>
          <h4 className="text-base font-bold text-[var(--color-on-surface)] leading-snug mb-4">
            Publica tu espacio con nosotros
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

// ── Inferir tipo desde categoría (compatibilidad con registros sin tipoAlquiler) ──
const HOSPEDAJE_CATS = ['casa','departamento','habitacion','hostal','hotel','cabaña'];
const LOCAL_CATS     = ['local','estudio','oficina','edificio','almacen','consultorio'];

function inferirTipo(local) {
  if (local.tipoAlquiler && local.tipoAlquiler !== 'servicio') return local.tipoAlquiler;
  const cat = (local.categoria || '').toLowerCase();
  if (HOSPEDAJE_CATS.includes(cat)) return 'hospedaje';
  if (LOCAL_CATS.includes(cat))     return 'local';
  return local.tipoAlquiler || 'servicio';
}

// ── Local Card ─────────────────────────────────────────────────
function LocalCard({ local, isLarge, favorito, onToggleFav }) {
  const tipoLocal  = inferirTipo(local);
  const sufijo     = PRECIO_SUFIJO[tipoLocal];
  const gradiente  = GRAD[tipoLocal] ?? GRAD[''];
  const imgPrincipal = local.imagenes?.[0] ?? null;
  const CatIcon    = ICON_CAT[local.categoria] ?? Store;

  return (
    <motion.article layout
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`${isLarge ? 'md:col-span-2' : 'col-span-1'} group h-full`}>

      <div className="bg-[var(--color-surface-container-lowest)] rounded-2xl overflow-hidden shadow-[0_12px_40px_rgba(42,52,51,0.06)] hover:shadow-xl transition-all duration-500 h-full flex flex-col border border-[var(--color-outline-variant)]">

        {/* Imagen */}
        <div className={`relative ${isLarge ? 'h-[340px]' : 'h-56'} overflow-hidden bg-gradient-to-br ${gradiente}`}>
          {imgPrincipal ? (
            <motion.img src={imgPrincipal} alt={local.nombre}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
          ) : (
            <div className="w-full h-full flex items-center justify-center opacity-20">
              <CatIcon size={80} className="text-[var(--color-primary)]" />
            </div>
          )}

          {/* Tipo badge */}
          <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-md flex items-center gap-1.5 ${
            tipoLocal === 'hospedaje' ? 'bg-blue-500/90 text-white' :
            tipoLocal === 'local'    ? 'bg-amber-500/90 text-white' :
                                       'bg-[var(--color-primary)]/90 text-white'
          }`}>
            {tipoLocal === 'hospedaje' ? <Hotel size={11} /> : tipoLocal === 'local' ? <Building2 size={11} /> : <Dumbbell size={11} />}
            {tipoLocal === 'hospedaje' ? 'Hospedaje' : tipoLocal === 'local' ? 'Local' : 'Servicio'}
          </div>

          {isLarge && (
            <div className="absolute top-4 left-28">
              <span className="px-3 py-1.5 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-[var(--color-primary)]">
                Destacado
              </span>
            </div>
          )}

          {/* Precio badge */}
          <div className="absolute bottom-4 left-4">
            <span className="px-3 py-1.5 bg-[var(--color-primary)] text-white rounded-full text-xs font-bold shadow">
              S/{local.precio} {sufijo}
            </span>
          </div>

          {/* Favorito */}
          <button onClick={() => onToggleFav(local._id)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:scale-110 transition-transform">
            <Heart size={16} className={favorito ? 'fill-red-500 text-red-500' : 'text-[var(--color-secondary)]'} />
          </button>
        </div>

        {/* Info */}
        <div className="p-6 flex flex-col flex-1">
          {local.direccion && (
            <div className="flex items-center gap-1 text-[var(--color-secondary)] text-xs mb-2">
              <MapPin size={11} className="text-[var(--color-primary)]" /> {local.direccion}
            </div>
          )}

          <h3 className={`font-bold ${isLarge ? 'text-2xl' : 'text-lg'} text-[var(--color-on-surface)] group-hover:text-[var(--color-primary)] transition-colors mb-2 leading-tight`}>
            {local.nombre}
          </h3>

          {/* Chips */}
          <div className="flex items-center gap-2 flex-wrap text-xs text-[var(--color-secondary)] mb-4">
            <span className="flex items-center gap-1 font-bold">
              <Star size={11} className="text-[var(--color-primary)] fill-[var(--color-primary)]" /> Nuevo
            </span>
            <span className="opacity-40">·</span>
            <span className="capitalize">{local.categoria?.replace('_',' ')}</span>
            <span className="opacity-40">·</span>
            <span>Hasta {local.capacidad} persona(s)</span>
            {local.servicios?.slice(0, 2).map(s => (
              <span key={s} className="opacity-40">· {s}</span>
            ))}
          </div>

          {/* Descripción en cards grandes */}
          {isLarge && local.descripcion && (
            <p className="text-[var(--color-secondary)] text-sm line-clamp-2 mb-4">{local.descripcion}</p>
          )}

          {/* Precio + Botón */}
          <div className="flex items-center justify-between mt-auto gap-3">
            <div>
              <div className={`font-extrabold text-[var(--color-primary)] ${isLarge ? 'text-3xl' : 'text-2xl'} leading-none`}>
                S/{local.precio}
              </div>
              <div className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-widest mt-0.5">
                {sufijo.replace('/', '').trim()}
              </div>
            </div>
            <Link to={`/negocio/${local.negocio?._id ?? local.negocioId}`} state={{ localId: local._id }}>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="flex-shrink-0 px-5 py-3 bg-[var(--color-primary)] text-white rounded-full font-bold shadow-lg text-sm flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap">
                {tipoLocal === 'local' ? 'Ver más' : 'Reservar ahora'} <ArrowRight size={15} />
              </motion.div>
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// ── Página principal ──────────────────────────────────────────
export default function Descubrir() {
  usePageTitle('Descubrir espacios', 'Explora canchas, spas, salones y más en tu ciudad.');

  const [searchParams] = useSearchParams();
  const qInicial = searchParams.get('q') || '';

  const [locales, setLocales]     = useState([]);
  const [cargando, setCargando]   = useState(true);
  const [error, setError]         = useState(false);
  const [pagina, setPagina]       = useState(1);
  const [favoritos, setFavoritos] = useState([]);

  const [filtros, setFiltros] = useState({ tipo: '', categoria: 'todas', busqueda: qInicial, maxPrecio: 5000 });
  const [tabTipo, setTabTipo] = useState('');

  const cargar = async (f) => {
    setCargando(true);
    setError(false);
    try {
      const params = {};
      if (f.tipo && f.tipo !== '')           params.tipoAlquiler = f.tipo;
      if (f.categoria && f.categoria !== 'todas') params.categoria = f.categoria;
      if (f.busqueda)                        params.busqueda = f.busqueda;
      const data = await listarLocalesAPI(params);
      setLocales(data);
      setPagina(1);
    } catch (err) { console.error(err); setError(true); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(filtros); }, []);

  const handleAplicar = (nuevosFiltros) => {
    setFiltros(nuevosFiltros);
    setTabTipo(nuevosFiltros.tipo);
    cargar(nuevosFiltros);
  };

  const handleTabTipo = (t) => {
    const nuevosFiltros = { ...filtros, tipo: t, categoria: 'todas' };
    setTabTipo(t);
    setFiltros(nuevosFiltros);
    cargar(nuevosFiltros);
  };

  // Filtro de precio localmente
  const filtrados = locales.filter(l => l.precio <= filtros.maxPrecio);

  const totalPaginas = Math.ceil(filtrados.length / PER_PAGE);
  const pagActual    = filtrados.slice((pagina-1) * PER_PAGE, pagina * PER_PAGE);
  const destacado    = pagActual[0] ?? null;
  const resto        = pagActual.slice(1);

  const toggleFav = id => setFavoritos(p => p.includes(id) ? p.filter(f => f !== id) : [...p, id]);

  const tituloMapa = { '': 'Descubre Locales', hospedaje: 'Hospedajes', local: 'Locales y Oficinas', servicio: 'Canchas y Salones' };

  return (
    <div className="flex flex-col min-h-screen bg-[var(--color-surface)]">
      <Navbar />

      <div className="flex pt-20 flex-1">
        <Sidebar onAplicar={handleAplicar} />

        <main className="flex-1 p-8 md:p-12 max-w-7xl mx-auto w-full">

          {/* Header */}
          <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                className="text-4xl md:text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)]">
                {tituloMapa[filtros.tipo] ?? 'Descubre Locales'}
              </motion.h1>
              <p className="text-[var(--color-secondary)] text-lg mt-1 font-medium">
                {cargando ? 'Buscando...' : filtrados.length === 0 ? 'No hay resultados.' : `${filtrados.length} disponible${filtrados.length !== 1 ? 's' : ''} para reservar`}
              </p>
            </div>

            {/* Tabs tipo */}
            <div className="flex gap-2 flex-wrap">
              {TIPOS.map(t => {
                const Icon = t.icon;
                return (
                  <button key={t.id} onClick={() => handleTabTipo(t.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                      tabTipo === t.id
                        ? 'bg-[var(--color-primary)] text-white shadow-sm'
                        : 'bg-[var(--color-surface-container-low)] text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-highest)]'
                    }`}>
                    <Icon size={14} /> {t.label}
                  </button>
                );
              })}
            </div>
          </header>

          {/* Error de conexión */}
          {error && <ErrorConexion onReintentar={() => cargar(filtros)} />}

          {/* Grid */}
          {!error && cargando ? (
            <div className="flex justify-center items-center h-64">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full" />
            </div>
          ) : !error && filtrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-[var(--color-secondary)]">
              <Search size={48} className="mb-4 opacity-20 text-[var(--color-primary)]" />
              <p className="font-medium text-lg">No hay locales con esos filtros.</p>
              <button onClick={() => handleAplicar({ tipo: '', categoria: 'todas', busqueda: '', maxPrecio: 5000 })}
                className="mt-4 px-6 py-2 bg-[var(--color-primary)] text-white rounded-full text-sm font-bold hover:opacity-90">
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              <AnimatePresence mode="popLayout">
                {destacado && (
                  <LocalCard key={destacado._id} local={destacado} isLarge={true}
                    favorito={favoritos.includes(destacado._id)} onToggleFav={toggleFav} />
                )}
                {resto.map(l => (
                  <LocalCard key={l._id} local={l} isLarge={false}
                    favorito={favoritos.includes(l._id)} onToggleFav={toggleFav} />
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Paginación */}
          {totalPaginas > 1 && (
            <div className="mt-16 flex justify-center">
              <div className="bg-[var(--color-surface-container-low)] p-2 rounded-full flex items-center gap-2">
                <button onClick={() => setPagina(p => Math.max(1, p-1))} disabled={pagina === 1}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-lowest)] transition-colors disabled:opacity-30">
                  <ChevronLeft size={20} />
                </button>
                {Array.from({ length: Math.min(totalPaginas, 5) }, (_, i) => i + 1).map(n => (
                  <button key={n} onClick={() => setPagina(n)}
                    className={`w-10 h-10 rounded-full font-bold text-sm transition-all ${
                      pagina === n ? 'bg-[var(--color-primary)] text-white shadow-lg' : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-lowest)]'
                    }`}>
                    {n}
                  </button>
                ))}
                <button onClick={() => setPagina(p => Math.min(totalPaginas, p+1))} disabled={pagina === totalPaginas}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-lowest)] transition-colors disabled:opacity-30">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-[var(--color-surface)] w-full py-10 mt-16 border-t border-[var(--color-primary)]/10">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-xl font-bold text-[var(--color-primary)] tracking-tighter">Ethereal.</div>
          <div className="flex flex-wrap justify-center gap-6">
            {['Política de privacidad', 'Términos de uso', 'Centro de ayuda', 'Contacto'].map(label => (
              <a key={label} href="#"
                className="text-xs text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-all">
                {label}
              </a>
            ))}
          </div>
          <div className="text-xs text-[var(--color-secondary)]">© 2026 Ethereal Concierge.</div>
        </div>
      </footer>
    </div>
  );
}