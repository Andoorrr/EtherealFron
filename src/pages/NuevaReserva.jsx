// src/pages/NuevaReserva.jsx — Crear nuevo local/inmueble
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard, Home, CalendarDays, BarChart3, Wallet,
  Headphones, PlusCircle, LogOut,
  Info, ImageIcon, Star, Minus, Plus,
  Upload, Camera, MapPin, Loader2, CheckCircle2,
  Building2, Dumbbell, Hotel, CheckCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { miNegocioAPI } from '../api/negocios';
import { crearLocalAPI } from '../api/locales';
import { subirImagenAPI } from '../api/upload';
import TopBar from '../components/TopBar';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Resumen',      tab: 'resumen'  },
  { icon: Home,            label: 'Mi Negocio',   tab: 'negocio'  },
  { icon: CalendarDays,    label: 'Reservas',     tab: 'reservas' },
  { icon: BarChart3,       label: 'Estadísticas', tab: 'stats'    },
  { icon: Wallet,          label: 'Finanzas',     tab: 'finanzas' },
  { icon: Headphones,      label: 'Soporte',      tab: 'soporte'  },
];

// Tipos de alquiler
const TIPOS = [
  {
    id: 'hospedaje',
    icon: Hotel,
    label: 'Hospedaje / Casa',
    descripcion: 'Habitaciones, casas, departamentos, hostales. Se alquila por noches.',
    color: 'from-blue-100 to-cyan-200',
    precioLabel: 'Precio por noche (S/)',
    categorias: ['casa', 'departamento', 'habitacion', 'hostal', 'hotel', 'cabaña'],
  },
  {
    id: 'local',
    icon: Building2,
    label: 'Local / Estudio / Oficina',
    descripcion: 'Locales comerciales, estudios, oficinas, edificios. Precio mensual fijo.',
    color: 'from-amber-100 to-orange-200',
    precioLabel: 'Precio mensual (S/)',
    categorias: ['local', 'estudio', 'oficina', 'edificio', 'almacen', 'consultorio'],
  },
  {
    id: 'servicio',
    icon: Dumbbell,
    label: 'Cancha / Salón / Servicio',
    descripcion: 'Canchas, salones, spas, estudios de fitness. Se reserva por fecha y hora.',
    color: 'from-emerald-100 to-teal-200',
    precioLabel: 'Precio por hora/slot (S/)',
    categorias: ['cancha', 'salon', 'spa', 'estudio_fitness', 'auditorio', 'otro'],
  },
];

const SERVICIOS_OPC = [
  'Wi-Fi', 'Estacionamiento', 'Aire acondicionado', 'Calefacción',
  'Seguridad 24h', 'Baño privado', 'Cocina equipada', 'Terraza',
  'Piscina', 'Gimnasio', 'Ascensor', 'Amoblado',
];

// ── Sidebar ───────────────────────────────────────────────────
function Sidebar({ negocio, onLogout }) {
  const navigate = useNavigate();
  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-[var(--color-surface)] flex flex-col py-8 border-r border-[var(--color-outline-variant)] overflow-y-auto z-50">
      <div className="px-8 mb-10">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {negocio?.nombre?.[0]?.toUpperCase() ?? 'B'}
          </div>
          <h1 className="text-base font-bold tracking-tight text-[var(--color-primary)] leading-tight">
            The Ethereal Concierge
          </h1>
        </div>
        <p className="text-xs text-[var(--color-secondary)] font-medium mt-1 ml-1">Business Suite</p>
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {NAV_ITEMS.map(item => (
          <button key={item.tab} onClick={() => navigate('/panel')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-full transition-all text-sm font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)]">
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="px-4 mt-auto space-y-3">
        <motion.button onClick={() => navigate('/panel/nueva-reserva')}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="w-full bg-[var(--color-primary)] text-white rounded-full py-4 font-bold flex items-center justify-center gap-2 shadow-lg hover:opacity-90 transition-opacity">
          <PlusCircle className="w-5 h-5" /> Nuevo local
        </motion.button>
        <button onClick={() => navigate('/panel/reserva-manual')}
          className="w-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] rounded-full py-3 font-bold flex items-center justify-center gap-2 hover:bg-[var(--color-primary-container)] transition-all text-sm">
          <CalendarDays className="w-4 h-4" /> Reserva manual
        </button>
        <button onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-3 text-[var(--color-secondary)] hover:text-red-500 text-sm font-medium transition-colors">
          <LogOut className="w-4 h-4" /> Cerrar sesión
        </button>
      </div>
    </aside>
  );
}

// ── Uploader ──────────────────────────────────────────────────
function ImageUploader({ preview, onUpload, uploading, compact = false }) {
  const ref = useRef();
  return (
    <div onClick={() => !uploading && ref.current.click()}
      className="rounded-2xl overflow-hidden relative group cursor-pointer border-2 border-dashed border-[var(--color-outline-variant)]/30 flex items-center justify-center bg-[var(--color-surface-container-low)] hover:bg-[var(--color-surface-container-high)] transition-all w-full h-full">
      <input ref={ref} type="file" accept="image/*" className="hidden"
        onChange={e => e.target.files?.[0] && onUpload(e.target.files[0])} />
      {uploading ? (
        <div className="flex flex-col items-center gap-2">
          <Loader2 size={24} className="animate-spin text-[var(--color-primary)]" />
          <p className="text-xs text-[var(--color-secondary)]">Subiendo...</p>
        </div>
      ) : preview ? (
        <>
          <img src={preview} alt="Preview" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera className="text-white" size={22} />
          </div>
        </>
      ) : compact ? (
        <Camera className="text-[var(--color-secondary)] group-hover:text-[var(--color-primary)] transition-colors" size={22} />
      ) : (
        <div className="text-center space-y-3 p-8">
          <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mx-auto text-[var(--color-primary)]">
            <Upload size={30} />
          </div>
          <h4 className="text-xl font-bold text-[var(--color-on-surface)]">Arrastra la imagen aquí</h4>
          <p className="text-sm text-[var(--color-secondary)]">JPG, PNG o WEBP — máx. 10MB</p>
        </div>
      )}
    </div>
  );
}

// ── Selector de tipo ──────────────────────────────────────────
function TipoCard({ tipo, selected, onClick }) {
  const Icon = tipo.icon;
  return (
    <button onClick={onClick}
      className={`text-left p-6 rounded-2xl border-2 transition-all duration-200 flex flex-col gap-3 relative ${
        selected
          ? 'border-[var(--color-primary)] bg-[var(--color-primary-container)]/20 shadow-lg shadow-[var(--color-primary)]/10'
          : 'border-[var(--color-outline-variant)] hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-surface-container-low)]'
      }`}>
      {selected && (
        <div className="absolute top-3 right-3">
          <CheckCircle size={20} className="text-[var(--color-primary)]" />
        </div>
      )}
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tipo.color} flex items-center justify-center`}>
        <Icon size={22} className="text-gray-600" />
      </div>
      <div>
        <h4 className="font-bold text-[var(--color-on-surface)] text-base">{tipo.label}</h4>
        <p className="text-xs text-[var(--color-secondary)] mt-1 leading-relaxed">{tipo.descripcion}</p>
      </div>
    </button>
  );
}

// ── Página principal ──────────────────────────────────────────
export default function NuevaReserva() {
  const { logout } = useAuth();
  const navigate   = useNavigate();

  const [negocio, setNegocio]   = useState(null);
  const [cargando, setCargando] = useState(true);
  const [exito, setExito]       = useState(false);
  const [localCreado, setLocalCreado] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Tipo de alquiler
  const [tipoId, setTipoId] = useState('hospedaje');
  const tipo = TIPOS.find(t => t.id === tipoId);

  // Campos comunes
  const [nombre, setNombre]           = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria]     = useState('');
  const [precio, setPrecio]           = useState(50);
  const [capacidad, setCapacidad]     = useState(1);
  const [direccion, setDireccion]     = useState('');
  const [serviciosSel, setServiciosSel] = useState([]);

  // Imágenes (4)
  const [url1, setUrl1] = useState(null); const [sub1, setSub1] = useState(false);
  const [url2, setUrl2] = useState(null); const [sub2, setSub2] = useState(false);
  const [url3, setUrl3] = useState(null); const [sub3, setSub3] = useState(false);
  const [url4, setUrl4] = useState(null); const [sub4, setSub4] = useState(false);

  useEffect(() => {
    miNegocioAPI()
      .then(n => { setNegocio(n); setDireccion(n.direccion || ''); })
      .catch(console.error)
      .finally(() => setCargando(false));
  }, []);

  // Resetear categoría al cambiar tipo
  useEffect(() => {
    setCategoria(tipo?.categorias[0] ?? '');
    // Precio sugerido por tipo
    if (tipoId === 'hospedaje') setPrecio(150);
    if (tipoId === 'local')     setPrecio(1500);
    if (tipoId === 'servicio')  setPrecio(50);
  }, [tipoId]);

  const handleUpload = async (file, setUrl, setSub) => {
    setSub(true);
    try { setUrl(await subirImagenAPI(file)); }
    catch { setErrorMsg('Error al subir imagen.'); }
    finally { setSub(false); }
  };

  const toggleServicio = s =>
    setServiciosSel(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s]);

  const handlePublish = async () => {
    if (!nombre.trim()) { setErrorMsg('El nombre es obligatorio.'); return; }
    setEnviando(true); setErrorMsg('');
    try {
      const local = await crearLocalAPI({
        nombre, descripcion, categoria,
        precio: parseFloat(precio),
        capacidad, direccion,
        servicios: serviciosSel,
        imagenes: [url1, url2, url3, url4].filter(Boolean),
        tipoAlquiler: tipoId, // nuevo campo
      });
      setLocalCreado(local);
      setExito(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.mensaje || 'Error al crear el local.');
    } finally { setEnviando(false); }
  };

  const resetForm = () => {
    setExito(false); setLocalCreado(null); setNombre(''); setDescripcion('');
    setUrl1(null); setUrl2(null); setUrl3(null); setUrl4(null);
    setServiciosSel([]); setCapacidad(1);
  };

  const subiendoAlgo = sub1 || sub2 || sub3 || sub4;

  // Etiqueta de precio según tipo
  const precioLabel = tipo?.precioLabel ?? 'Precio (S/)';
  const precioSufijo = tipoId === 'hospedaje' ? '/noche' : tipoId === 'local' ? '/mes' : '/hora';

  if (exito) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex items-center justify-center">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md px-8">
        <CheckCircle2 size={72} className="text-[var(--color-primary)] mx-auto mb-6" />
        <h2 className="text-4xl font-extrabold tracking-tight text-[var(--color-on-surface)] mb-3">¡Publicado!</h2>
        {url1 && <img src={url1} alt="Local" className="w-full h-48 object-cover rounded-2xl mb-4 shadow-lg" />}
        <p className="text-[var(--color-primary)] font-bold text-xl mb-1">{localCreado?.nombre}</p>
        <p className="text-[var(--color-secondary)] mb-2 capitalize">{tipo?.label} · S/{precio} {precioSufijo}</p>
        <p className="text-sm text-[var(--color-secondary)] mb-8">Ya aparece en <strong>Descubrir</strong>.</p>
        <div className="flex gap-4 justify-center">
          <button onClick={resetForm}
            className="px-8 py-4 rounded-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] font-bold hover:bg-[var(--color-primary-container)] transition-all">
            Agregar otro
          </button>
          <button onClick={() => navigate('/panel')}
            className="px-8 py-4 rounded-full bg-[var(--color-primary)] text-white font-bold shadow-lg hover:opacity-90">
            Ir al panel
          </button>
        </div>
      </motion.div>
    </div>
  );

  if (cargando) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex items-center justify-center">
      <Loader2 size={36} className="animate-spin text-[var(--color-primary)]" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <Sidebar negocio={negocio} onLogout={() => { logout(); navigate('/admin'); }} />
      <TopBar title="Nuevo Local" onRefresh={() => {}} />

      <main className="ml-72 pt-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="pb-24 px-12 max-w-7xl mx-auto pt-8">

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2">
              <span className="text-[var(--color-tertiary)] font-semibold tracking-widest text-xs uppercase">Nueva entrada</span>
              <h2 className="text-5xl font-extrabold tracking-tight text-[var(--color-on-surface)]">Crear nuevo local</h2>
              <p className="text-[var(--color-secondary)] max-w-xl text-lg leading-relaxed">
                Publica un espacio en alquiler para que aparezca en Descubrir.
              </p>
            </div>
            <div className="flex items-center gap-4 flex-shrink-0">
              <button onClick={() => navigate('/panel')}
                className="px-8 py-4 rounded-full border border-[var(--color-outline-variant)] text-[var(--color-secondary)] font-bold hover:bg-[var(--color-surface-container-low)] transition-all">
                Cancelar
              </button>
              <button onClick={handlePublish} disabled={enviando || subiendoAlgo}
                className="px-8 py-4 rounded-full bg-[var(--color-primary)] text-white font-bold shadow-xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2">
                {enviando       ? <><Loader2 size={16} className="animate-spin" /> Publicando...</>
                : subiendoAlgo  ? <><Loader2 size={16} className="animate-spin" /> Subiendo imágenes...</>
                : 'Publicar local'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-10">

            {/* ── IZQUIERDA ── */}
            <div className="col-span-12 lg:col-span-8 space-y-10">

              {/* PASO 1 — Tipo de alquiler */}
              <section className="bg-[var(--color-surface-container-lowest)] p-10 rounded-2xl shadow-[var(--shadow-editorial)] space-y-6 border border-[var(--color-outline-variant)]/10">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-sm font-black">1</span>
                  <h3 className="text-2xl font-bold text-[var(--color-on-surface)]">¿Qué tipo de alquiler es?</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {TIPOS.map(t => (
                    <TipoCard key={t.id} tipo={t} selected={tipoId === t.id} onClick={() => setTipoId(t.id)} />
                  ))}
                </div>
              </section>

              {/* PASO 2 — Info básica */}
              <section className="bg-[var(--color-surface-container-lowest)] p-10 rounded-2xl shadow-[var(--shadow-editorial)] space-y-6 border border-[var(--color-outline-variant)]/10">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-sm font-black">2</span>
                  <h3 className="text-2xl font-bold text-[var(--color-on-surface)]">Información básica</h3>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-bold text-[var(--color-secondary)] px-1 block mb-2">
                      Nombre del local <span className="text-red-400">*</span>
                    </label>
                    <input type="text" value={nombre} onChange={e => setNombre(e.target.value)}
                      placeholder={
                        tipoId === 'hospedaje' ? 'ej. Departamento moderno en Miraflores'
                        : tipoId === 'local'   ? 'ej. Local comercial 80m² en Lince'
                        : 'ej. Cancha sintética techada N°1'
                      }
                      className="w-full bg-[var(--color-surface-container-low)] border-none rounded-xl py-4 px-5 text-lg focus:ring-2 focus:ring-[var(--color-primary)]/40 placeholder:opacity-50 transition-all outline-none text-[var(--color-on-surface)]" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-bold text-[var(--color-secondary)] px-1 block mb-2">Categoría</label>
                      <select value={categoria} onChange={e => setCategoria(e.target.value)}
                        className="w-full bg-[var(--color-surface-container-low)] border-none rounded-xl py-4 px-5 text-[var(--color-on-surface)] focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all appearance-none cursor-pointer outline-none capitalize">
                        {tipo?.categorias.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-bold text-[var(--color-secondary)] px-1 block mb-2">Dirección</label>
                      <div className="relative">
                        <MapPin size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]" />
                        <input type="text" value={direccion} onChange={e => setDireccion(e.target.value)}
                          placeholder="Av. Ejemplo 123, Lima"
                          className="w-full bg-[var(--color-surface-container-low)] border-none rounded-xl py-4 pl-10 pr-5 text-[var(--color-on-surface)] focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all outline-none" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-bold text-[var(--color-secondary)] px-1 block mb-2">Descripción</label>
                    <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={5}
                      placeholder={
                        tipoId === 'hospedaje' ? 'Describe el inmueble: habitaciones, baños, servicios, reglas de la casa...'
                        : tipoId === 'local'   ? 'Describe el local: metraje, distribución, uso permitido, condiciones del contrato...'
                        : 'Describe el espacio: capacidad, equipamiento, reglamento, qué incluye...'
                      }
                      className="w-full bg-[var(--color-surface-container-low)] border-none rounded-xl py-4 px-5 text-[var(--color-on-surface)] focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all resize-none outline-none" />
                  </div>
                </div>
              </section>

              {/* PASO 3 — Fotos */}
              <section className="bg-[var(--color-surface-container-lowest)] p-10 rounded-2xl shadow-[var(--shadow-editorial)] space-y-6 border border-[var(--color-outline-variant)]/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-sm font-black">3</span>
                    <h3 className="text-2xl font-bold text-[var(--color-on-surface)]">Fotos del local</h3>
                  </div>
                  <span className="text-sm text-[var(--color-secondary)]">Hasta 4 fotos · Se suben a Cloudinary</span>
                </div>
                <div className="grid grid-cols-12 gap-4 h-[420px]">
                  <div className="col-span-7 h-full">
                    <ImageUploader preview={url1} uploading={sub1} onUpload={f => handleUpload(f, setUrl1, setSub1)} />
                  </div>
                  <div className="col-span-5 grid grid-rows-3 gap-4 h-full">
                    <ImageUploader compact preview={url2} uploading={sub2} onUpload={f => handleUpload(f, setUrl2, setSub2)} />
                    <ImageUploader compact preview={url3} uploading={sub3} onUpload={f => handleUpload(f, setUrl3, setSub3)} />
                    <ImageUploader compact preview={url4} uploading={sub4} onUpload={f => handleUpload(f, setUrl4, setSub4)} />
                  </div>
                </div>
                {[url1,url2,url3,url4].some(Boolean) && (
                  <div className="flex gap-3 flex-wrap">
                    {[url1,url2,url3,url4].filter(Boolean).map((_,i) => (
                      <div key={i} className="flex items-center gap-2 bg-[var(--color-primary-container)] px-3 py-1.5 rounded-full">
                        <CheckCircle2 size={14} className="text-[var(--color-primary)]" />
                        <span className="text-xs font-semibold text-[var(--color-primary)]">Foto {i+1} subida ✓</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* PASO 4 — Servicios */}
              <section className="bg-[var(--color-surface-container-lowest)] p-10 rounded-2xl shadow-[var(--shadow-editorial)] space-y-6 border border-[var(--color-outline-variant)]/10">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-sm font-black">4</span>
                  <h3 className="text-2xl font-bold text-[var(--color-on-surface)]">Servicios incluidos</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {SERVICIOS_OPC.map(item => (
                    <label key={item} className="flex items-center gap-3 p-4 rounded-xl bg-[var(--color-surface-container-low)] cursor-pointer hover:bg-[var(--color-primary-container)] group transition-all">
                      <input type="checkbox" checked={serviciosSel.includes(item)} onChange={() => toggleServicio(item)}
                        className="w-5 h-5 rounded focus:ring-0 cursor-pointer accent-[var(--color-primary)]" />
                      <span className="text-sm font-semibold text-[var(--color-secondary)] group-hover:text-[var(--color-primary)] transition-colors">{item}</span>
                    </label>
                  ))}
                </div>
              </section>
            </div>

            {/* ── DERECHA ── */}
            <div className="col-span-12 lg:col-span-4 space-y-8">

              {/* Precio según tipo */}
              <section className="bg-[var(--color-surface-container-lowest)] p-8 rounded-2xl shadow-[var(--shadow-editorial)] border-t-4 border-[var(--color-primary)]">
                <h3 className="text-xl font-bold mb-2 text-[var(--color-on-surface)]">Logística financiera</h3>
                <p className="text-xs text-[var(--color-secondary)] mb-6 capitalize">
                  Tipo: <strong>{tipo?.label}</strong>
                </p>
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-widest block mb-2">{precioLabel}</label>
                    <div className="relative">
                      <span className="absolute left-5 top-1/2 -translate-y-1/2 font-bold text-[var(--color-primary)]">S/</span>
                      <input type="number" value={precio} onChange={e => setPrecio(e.target.value)}
                        className="w-full bg-[var(--color-surface-container-low)] border-none rounded-xl py-4 pl-10 pr-5 text-xl font-bold text-[var(--color-on-surface)] focus:ring-2 focus:ring-[var(--color-primary)]/40 outline-none" />
                    </div>

                    {/* Explicación según tipo */}
                    <p className="text-xs text-[var(--color-secondary)] mt-2 px-1">
                      {tipoId === 'hospedaje' && 'Los clientes seleccionarán fecha de entrada y salida. Se multiplica por noches.'}
                      {tipoId === 'local'     && 'Precio fijo mensual. El cliente ve el precio y se contacta contigo para cerrar el contrato.'}
                      {tipoId === 'servicio'  && 'Precio por slot/hora. Los clientes elegirán fecha y horario específico.'}
                    </p>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-widest block mb-2">Capacidad máxima</label>
                    <div className="flex items-center gap-4 bg-[var(--color-surface-container-low)] p-2 rounded-xl">
                      <button type="button" onClick={() => setCapacidad(c => Math.max(1, c-1))}
                        className="w-12 h-12 rounded-lg bg-white text-[var(--color-primary)] flex items-center justify-center hover:bg-[var(--color-primary)] hover:text-white transition-all shadow-sm">
                        <Minus size={20} />
                      </button>
                      <span className="flex-1 text-center font-bold text-lg text-[var(--color-on-surface)]">{capacidad}</span>
                      <button type="button" onClick={() => setCapacidad(c => c+1)}
                        className="w-12 h-12 rounded-lg bg-white text-[var(--color-primary)] flex items-center justify-center hover:bg-[var(--color-primary)] hover:text-white transition-all shadow-sm">
                        <Plus size={20} />
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--color-outline-variant)]/10 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-[var(--color-secondary)]">Comisión plataforma</span>
                      <span className="font-semibold text-[var(--color-secondary)]">3%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--color-secondary)] text-sm">Tu ganancia</span>
                      <span className="font-bold text-[var(--color-primary)] text-xl">
                        S/{(parseFloat(precio) * 0.97).toFixed(2)} {precioSufijo}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Vista previa */}
              <section className="bg-[var(--color-surface-container-lowest)] p-8 rounded-2xl shadow-[var(--shadow-editorial)] border border-[var(--color-outline-variant)]">
                <h3 className="text-xl font-bold mb-4 text-[var(--color-on-surface)]">Vista previa</h3>
                {url1 ? (
                  <img src={url1} alt="Portada" className="w-full h-36 object-cover rounded-xl mb-4" />
                ) : (
                  <div className={`w-full h-36 rounded-xl bg-gradient-to-br ${tipo?.color ?? 'from-gray-100 to-gray-200'} flex items-center justify-center mb-4`}>
                    {tipo && <tipo.icon size={48} className="text-gray-400 opacity-40" />}
                  </div>
                )}
                {[
                  { label: 'Tipo',      value: tipo?.label ?? '—' },
                  { label: 'Nombre',    value: nombre || '—' },
                  { label: 'Categoría', value: categoria || '—' },
                  { label: 'Precio',    value: `S/${precio} ${precioSufijo}` },
                  { label: 'Capacidad', value: `${capacidad} persona(s)` },
                  { label: 'Fotos',     value: `${[url1,url2,url3,url4].filter(Boolean).length} subidas` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between py-2 border-b border-[var(--color-outline-variant)] last:border-0">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)]">{label}</span>
                    <span className="text-sm font-semibold text-[var(--color-on-surface)] capitalize text-right max-w-[60%] truncate">{value}</span>
                  </div>
                ))}
              </section>

              {/* Tips */}
              <section className="bg-[var(--color-primary-container)]/30 p-8 rounded-2xl border border-[var(--color-primary-container)]/50 space-y-4">
                <div className="flex items-center gap-3">
                  <Star className="text-[var(--color-primary)] fill-[var(--color-primary)]" size={20} />
                  <h4 className="font-bold text-[var(--color-primary)]">Consejos</h4>
                </div>
                <AnimatePresence mode="wait">
                  <motion.ul key={tipoId} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="space-y-3 text-sm text-[var(--color-primary)]/80 leading-relaxed font-medium">
                    {tipoId === 'hospedaje' && <>
                      <li className="flex gap-2"><span>•</span><span>Los clientes reservan seleccionando fecha de entrada y salida.</span></li>
                      <li className="flex gap-2"><span>•</span><span>Agrega fotos del interior, baños y área común.</span></li>
                      <li className="flex gap-2"><span>•</span><span>Detalla reglas de la casa y política de cancelación.</span></li>
                    </>}
                    {tipoId === 'local' && <>
                      <li className="flex gap-2"><span>•</span><span>Se muestra el precio mensual y los clientes te contactan para cerrar el contrato.</span></li>
                      <li className="flex gap-2"><span>•</span><span>Incluye el metraje y si está amoblado o no.</span></li>
                      <li className="flex gap-2"><span>•</span><span>Menciona el uso permitido (comercial, residencial, etc.).</span></li>
                    </>}
                    {tipoId === 'servicio' && <>
                      <li className="flex gap-2"><span>•</span><span>Los clientes eligen fecha y hora específica para reservar.</span></li>
                      <li className="flex gap-2"><span>•</span><span>Configura bien los horarios en "Mi Negocio".</span></li>
                      <li className="flex gap-2"><span>•</span><span>Muestra el equipamiento y reglas de uso.</span></li>
                    </>}
                  </motion.ul>
                </AnimatePresence>
              </section>

              {errorMsg && (
                <div className="px-6 py-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm font-medium">
                  {errorMsg}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}