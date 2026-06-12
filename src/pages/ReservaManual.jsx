// src/pages/ReservaManual.jsx
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard, Home, CalendarDays, BarChart3, Wallet,
  Headphones, PlusCircle, LogOut,
  User, Mail, Phone, FileText, Star,
  CalendarCheck, Loader2, CheckCircle2,
  Hotel, Building2, Dumbbell, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { miNegocioAPI } from '../api/negocios';
import { misLocalesAPI } from '../api/locales';
import { obtenerDisponibilidadAPI } from '../api/reservas';
import api from '../api/axios';
import TopBar from '../components/TopBar';

// ── Constantes ────────────────────────────────────────────────
const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Resumen',      tab: 'resumen'  },
  { icon: Home,            label: 'Mi Negocio',   tab: 'negocio'  },
  { icon: CalendarDays,    label: 'Reservas',     tab: 'reservas' },
  { icon: BarChart3,       label: 'Estadísticas', tab: 'stats'    },
  { icon: Wallet,          label: 'Finanzas',     tab: 'finanzas' },
  { icon: Headphones,      label: 'Soporte',      tab: 'soporte'  },
];

const EMOJI_CAT = {
  cancha:'⚽', salon:'💇', spa:'🧖', consultorio:'🏥', estudio:'🎨', otro:'🏪',
  casa:'🏠', departamento:'🏢', hostal:'🏩', hotel:'🏨', local:'🏪', oficina:'💼',
};

const HOSPEDAJE_CATS = ['casa','departamento','habitacion','hostal','hotel','cabaña'];
const LOCAL_CATS     = ['local','estudio','oficina','edificio','almacen','consultorio'];

function inferirTipo(local) {
  if (local?.tipoAlquiler) return local.tipoAlquiler;
  const cat = (local?.categoria || '').toLowerCase();
  if (HOSPEDAJE_CATS.includes(cat)) return 'hospedaje';
  if (LOCAL_CATS.includes(cat))     return 'local';
  return 'servicio';
}

const TIPO_CONFIG = {
  hospedaje: { icon: Hotel,     label: 'Hospedaje / Casa', color: 'bg-blue-100 text-blue-700',      sufijo: '/noche' },
  local:     { icon: Building2, label: 'Local / Oficina',  color: 'bg-amber-100 text-amber-700',     sufijo: '/mes'   },
  servicio:  { icon: Dumbbell,  label: 'Cancha / Salón',   color: 'bg-emerald-100 text-emerald-700', sufijo: '/hora'  },
};

const DIAS  = ['DO','LU','MA','MI','JU','VI','SA'];
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

// ── Mini Calendario ───────────────────────────────────────────
function MiniCalendar({ mode = 'range', fechaInicio, fechaFin, onSelectInicio, onSelectFin }) {
  const hoy = new Date(); hoy.setHours(0,0,0,0);
  const [anio, setAnio]   = useState(hoy.getFullYear());
  const [mes,  setMes]    = useState(hoy.getMonth());
  const [hover, setHover] = useState(null);

  const primerDia = new Date(anio, mes, 1).getDay();
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();

  const prev = () => { if (mes === 0) { setMes(11); setAnio(a => a-1); } else setMes(m => m-1); };
  const next = () => { if (mes === 11) { setMes(0); setAnio(a => a+1); } else setMes(m => m+1); };
  const toStr = (d) => `${anio}-${String(mes+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

  const handleClick = (str) => {
    if (mode === 'single') { onSelectInicio(str); return; }
    if (!fechaInicio || (fechaInicio && fechaFin)) { onSelectInicio(str); onSelectFin(''); }
    else { if (str < fechaInicio) { onSelectInicio(str); onSelectFin(''); } else { onSelectFin(str); } }
  };

  const inRange = (str) => {
    const end = fechaFin || hover;
    if (!fechaInicio || !end) return false;
    return str > fechaInicio && str < end;
  };

  const cells = [];
  for (let i = 0; i < primerDia; i++) cells.push(null);
  for (let d = 1; d <= diasEnMes; d++) cells.push(d);

  return (
    <div className="p-4 rounded-2xl bg-[var(--color-surface-container-low)]/50 select-none">
      <div className="flex justify-between items-center mb-4 px-1">
        <span className="text-sm font-bold text-[var(--color-on-surface)]">{MESES[mes]} {anio}</span>
        <div className="flex gap-1">
          <button onClick={prev} className="p-1.5 hover:bg-[var(--color-surface-container-highest)] rounded-full transition-colors">
            <ChevronLeft size={15} className="text-[var(--color-secondary)]" />
          </button>
          <button onClick={next} className="p-1.5 hover:bg-[var(--color-surface-container-highest)] rounded-full transition-colors">
            <ChevronRight size={15} className="text-[var(--color-secondary)]" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 text-center text-[10px] font-bold text-[var(--color-secondary)] uppercase mb-2">
        {DIAS.map(d => <span key={d}>{d}</span>)}
      </div>
      <div className="grid grid-cols-7 text-center gap-y-1">
        {cells.map((d, i) => {
          if (!d) return <div key={`e-${i}`} />;
          const str    = toStr(d);
          const fecha  = new Date(anio, mes, d);
          const pasado = fecha < hoy;
          const isStart = str === fechaInicio;
          const isEnd   = str === fechaFin;
          const isIn    = inRange(str);
          return (
            <button key={d} disabled={pasado}
              onClick={() => !pasado && handleClick(str)}
              onMouseEnter={() => !pasado && setHover(str)}
              onMouseLeave={() => setHover(null)}
              className={`py-2 text-xs font-medium transition-all rounded-full ${
                pasado ? 'text-gray-300 cursor-not-allowed' :
                isStart || isEnd ? 'bg-[var(--color-primary)] text-white font-bold shadow-sm' :
                isIn ? 'bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-semibold rounded-none' :
                'text-[var(--color-on-surface)] hover:bg-[var(--color-primary-container)] hover:text-[var(--color-primary)] cursor-pointer'
              }`}>
              {d}
            </button>
          );
        })}
      </div>
      {mode === 'range' && fechaInicio && fechaFin && (
        <div className="mt-3 pt-3 border-t border-[var(--color-outline-variant)] flex justify-between text-xs text-[var(--color-secondary)]">
          <span>Entrada: <strong className="text-[var(--color-primary)]">{new Date(fechaInicio+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'})}</strong></span>
          <span>Salida: <strong className="text-[var(--color-primary)]">{new Date(fechaFin+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'})}</strong></span>
        </div>
      )}
    </div>
  );
}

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
          <h1 className="text-base font-bold tracking-tight text-[var(--color-primary)] leading-tight">The Ethereal Concierge</h1>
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
          className="w-full bg-[var(--color-primary)] text-white rounded-full py-4 font-bold flex items-center justify-center gap-2 shadow-lg hover:opacity-90">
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

// ── Local Selector Card ───────────────────────────────────────
function LocalSelectorCard({ local, selected, onClick }) {
  const imagen = local.imagenes?.[0] ?? null;
  const tipo   = inferirTipo(local);
  const cfg    = TIPO_CONFIG[tipo];
  return (
    <button onClick={onClick}
      className={`text-left w-full rounded-2xl overflow-hidden border-2 transition-all duration-200 ${
        selected ? 'border-[var(--color-primary)] shadow-lg shadow-[var(--color-primary)]/10'
                 : 'border-[var(--color-outline-variant)] hover:border-[var(--color-primary)]/40'
      }`}>
      <div className="h-32 relative bg-gradient-to-br from-[var(--color-primary-container)] to-[var(--color-tertiary-container)]">
        {imagen
          ? <img src={imagen} alt={local.nombre} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center text-4xl opacity-30">{EMOJI_CAT[local.categoria] ?? '🏪'}</div>
        }
        {selected && (
          <div className="absolute inset-0 bg-[var(--color-primary)]/20 flex items-center justify-center">
            <CheckCircle2 size={32} className="text-white drop-shadow" />
          </div>
        )}
        <div className="absolute bottom-2 left-2">
          <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${cfg?.color ?? 'bg-gray-100 text-gray-600'}`}>
            {cfg?.label}
          </span>
        </div>
        <div className="absolute bottom-2 right-2">
          <span className="px-2 py-1 bg-[var(--color-primary)] text-white rounded-full text-[10px] font-bold">
            S/{local.precio}{cfg?.sufijo}
          </span>
        </div>
      </div>
      <div className="p-4">
        <p className="font-bold text-sm text-[var(--color-on-surface)] truncate">{local.nombre}</p>
        <p className="text-xs text-[var(--color-secondary)] capitalize mt-0.5">{local.categoria} · {local.capacidad} persona(s)</p>
      </div>
    </button>
  );
}

// ── Página principal ──────────────────────────────────────────
export default function ReservaManual() {
  const { logout } = useAuth();
  const navigate   = useNavigate();

  const [negocio, setNegocio]   = useState(null);
  const [locales, setLocales]   = useState([]);
  const [cargando, setCargando] = useState(true);
  const [exito, setExito]       = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [localSel, setLocalSel]               = useState(null);
  const [clienteCorreo, setClienteCorreo]     = useState('');
  const [clienteNombre, setClienteNombre]     = useState('');
  const [clienteTelefono, setClienteTelefono] = useState('');
  const [fechaInicio, setFechaInicio]         = useState('');
  const [fechaFin, setFechaFin]               = useState('');
  const [notas, setNotas]                     = useState('');
  const [slots, setSlots]                     = useState([]);
  const [cargandoSlots, setCargandoSlots]     = useState(false);
  const [slotSel, setSlotSel]                 = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [n, l] = await Promise.all([miNegocioAPI(), misLocalesAPI()]);
        setNegocio(n);
        setLocales(l.filter(loc => loc.activo));
      } catch (err) { console.error(err); }
      finally { setCargando(false); }
    };
    cargar();
  }, []);

  const tipo    = localSel ? inferirTipo(localSel) : null;
  const tipoCfg = tipo ? TIPO_CONFIG[tipo] : null;

  useEffect(() => {
    if (!fechaInicio || !negocio || tipo !== 'servicio') return;
    setCargandoSlots(true); setSlotSel(null); setSlots([]);
    obtenerDisponibilidadAPI(negocio._id, fechaInicio)
      .then(d => setSlots(d.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setCargandoSlots(false));
  }, [fechaInicio, negocio, tipo]);

  const noches = fechaInicio && fechaFin
    ? Math.round((new Date(fechaFin) - new Date(fechaInicio)) / (1000 * 60 * 60 * 24))
    : 0;

  const precioTotal = localSel
    ? tipo === 'hospedaje' ? noches * localSel.precio
    : localSel.precio
    : 0;

  const handleSubmit = async () => {
    if (!clienteCorreo) { setErrorMsg('El correo del cliente es obligatorio.'); return; }
    if (!fechaInicio) { setErrorMsg('Selecciona una fecha.'); return; }
    if (tipo === 'servicio' && !slotSel) { setErrorMsg('Selecciona un horario disponible.'); return; }
    if (tipo !== 'servicio' && (!fechaFin || noches <= 0)) { setErrorMsg('Selecciona las fechas de entrada y salida.'); return; }

    setEnviando(true); setErrorMsg('');
    try {
      await api.post('/reservas/panel/manual', {
        clienteCorreo,
        clienteNombre,
        fecha:      fechaInicio,
        horaInicio: tipo === 'servicio' ? slotSel?.horaInicio : '00:00',
        horaFin:    tipo === 'servicio' ? slotSel?.horaFin    : '23:59',
        notas: [
          localSel        && `Local: ${localSel.nombre}`,
          clienteTelefono && `Tel: ${clienteTelefono}`,
          tipo === 'servicio'
            ? `Horario: ${slotSel?.horaInicio} – ${slotSel?.horaFin}`
            : `Fechas: ${fechaInicio} → ${fechaFin} (${noches} noche(s))`,
          `Total: S/${precioTotal}`,
          notas           && `Notas: ${notas}`,
        ].filter(Boolean).join(' | '),
      });
      setExito(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.mensaje || 'Error al crear la reserva.');
    } finally { setEnviando(false); }
  };

  const resetForm = () => {
    setExito(false); setClienteCorreo(''); setClienteNombre('');
    setClienteTelefono(''); setFechaInicio(''); setFechaFin('');
    setNotas(''); setLocalSel(null); setSlotSel(null);
  };

  if (cargando) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex items-center justify-center">
      <Loader2 size={36} className="animate-spin text-[var(--color-primary)]" />
    </div>
  );

  if (exito) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex items-center justify-center">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md px-8">
        <CheckCircle2 size={72} className="text-[var(--color-primary)] mx-auto mb-6" />
        <h2 className="text-4xl font-extrabold tracking-tight text-[var(--color-on-surface)] mb-3">¡Reserva registrada!</h2>
        {localSel?.imagenes?.[0] && (
          <img src={localSel.imagenes[0]} alt={localSel.nombre} className="w-full h-40 object-cover rounded-2xl mb-4 shadow-lg" />
        )}
        <p className="text-[var(--color-secondary)] mb-1">Cliente: <strong>{clienteNombre || clienteCorreo}</strong></p>
        {localSel && <p className="text-[var(--color-secondary)] mb-1">Local: <strong>{localSel.nombre}</strong></p>}
        {tipo === 'servicio' && slotSel ? (
          <p className="text-[var(--color-primary)] font-bold text-lg mb-2">
            {new Date(fechaInicio+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'})} · {slotSel.horaInicio} – {slotSel.horaFin}
          </p>
        ) : (
          <p className="text-[var(--color-primary)] font-bold text-lg mb-2">
            {new Date(fechaInicio+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'})} → {new Date(fechaFin+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'})}
            {noches > 0 && ` · ${noches} noche(s)`}
          </p>
        )}
        {precioTotal > 0 && <p className="text-[var(--color-secondary)] mb-6">Total: <strong className="text-[var(--color-primary)]">S/{precioTotal}</strong></p>}
        <div className="flex gap-4 justify-center">
          <button onClick={resetForm}
            className="px-8 py-4 rounded-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] font-bold hover:bg-[var(--color-primary-container)] transition-all">
            Nueva reserva
          </button>
          <button onClick={() => navigate('/panel')}
            className="px-8 py-4 rounded-full bg-[var(--color-primary)] text-white font-bold shadow-lg hover:opacity-90">
            Ir al panel
          </button>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <Sidebar negocio={negocio} onLogout={() => { logout(); navigate('/admin'); }} />
      <TopBar title="Reserva Manual" onRefresh={() => {}} />

      <main className="ml-72 pt-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="pb-24 px-12 max-w-7xl mx-auto pt-8">

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2">
              <span className="text-[var(--color-tertiary)] font-semibold tracking-widest text-xs uppercase">Gestión interna</span>
              <h2 className="text-5xl font-extrabold tracking-tight text-[var(--color-on-surface)]">Reserva manual</h2>
              <p className="text-[var(--color-secondary)] max-w-xl text-lg leading-relaxed">
                Registra una reserva en nombre de un cliente — ideal para solicitudes por teléfono, presencial o WhatsApp.
              </p>
            </div>
            <div className="flex items-center gap-4 flex-shrink-0">
              <button onClick={() => navigate('/panel')}
                className="px-8 py-4 rounded-full border border-[var(--color-outline-variant)] text-[var(--color-secondary)] font-bold hover:bg-[var(--color-surface-container-low)] transition-all">
                Cancelar
              </button>
              <button onClick={handleSubmit} disabled={enviando}
                className="px-8 py-4 rounded-full bg-[var(--color-primary)] text-white font-bold shadow-xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2">
                {enviando ? <><Loader2 size={16} className="animate-spin" /> Registrando...</> : 'Confirmar reserva'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-10">
            {/* ── IZQUIERDA ── */}
            <div className="col-span-12 lg:col-span-8 space-y-8">

              {/* Selección de local */}
              {locales.length > 0 && (
                <section className="bg-[var(--color-surface-container-lowest)] p-8 rounded-2xl shadow-[var(--shadow-editorial)] space-y-5 border border-[var(--color-outline-variant)]/10">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-[var(--color-tertiary-container)] text-[var(--color-tertiary)] flex items-center justify-center">
                      <CalendarDays size={20} />
                    </span>
                    <div>
                      <h3 className="text-xl font-bold text-[var(--color-on-surface)]">¿Qué local se reserva?</h3>
                      <p className="text-sm text-[var(--color-secondary)]">Opcional — selecciona el local específico</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {locales.map(local => (
                      <LocalSelectorCard key={local._id} local={local}
                        selected={localSel?._id === local._id}
                        onClick={() => { setLocalSel(localSel?._id === local._id ? null : local); setFechaInicio(''); setFechaFin(''); setSlotSel(null); }} />
                    ))}
                  </div>
                </section>
              )}

              {/* Datos del cliente */}
              <section className="bg-[var(--color-surface-container-lowest)] p-8 rounded-2xl shadow-[var(--shadow-editorial)] space-y-6 border border-[var(--color-outline-variant)]/10">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[var(--color-primary-container)] text-[var(--color-primary)] flex items-center justify-center">
                    <User size={20} />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-[var(--color-on-surface)]">Datos del cliente</h3>
                    <p className="text-sm text-[var(--color-secondary)]">Si no existe, se crea una cuenta automáticamente</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-bold text-[var(--color-secondary)] px-1 block mb-2">Correo electrónico <span className="text-red-400">*</span></label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]" />
                    <input type="email" value={clienteCorreo} onChange={e => setClienteCorreo(e.target.value)}
                      placeholder="cliente@email.com"
                      className="w-full bg-[var(--color-surface-container-low)] border-none rounded-xl py-4 pl-10 pr-5 text-lg focus:ring-2 focus:ring-[var(--color-primary)]/40 placeholder:opacity-50 transition-all outline-none text-[var(--color-on-surface)]" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-bold text-[var(--color-secondary)] px-1 block mb-2">Nombre completo</label>
                    <div className="relative">
                      <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]" />
                      <input type="text" value={clienteNombre} onChange={e => setClienteNombre(e.target.value)}
                        placeholder="Anderson García"
                        className="w-full bg-[var(--color-surface-container-low)] border-none rounded-xl py-4 pl-10 pr-5 text-[var(--color-on-surface)] focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-[var(--color-secondary)] px-1 block mb-2">Teléfono (opcional)</label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]" />
                      <input type="tel" value={clienteTelefono} onChange={e => setClienteTelefono(e.target.value)}
                        placeholder="999 888 777"
                        className="w-full bg-[var(--color-surface-container-low)] border-none rounded-xl py-4 pl-10 pr-5 text-[var(--color-on-surface)] focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all outline-none" />
                    </div>
                  </div>
                </div>
              </section>

              {/* Tipo de reserva */}
              {tipoCfg && (
                <section className="bg-[var(--color-surface-container-lowest)] p-8 rounded-2xl shadow-[var(--shadow-editorial)] border border-[var(--color-outline-variant)]/10">
                  <div className="flex items-center gap-3 mb-4">
                    <span className={`w-10 h-10 rounded-full flex items-center justify-center ${tipoCfg.color}`}>
                      <tipoCfg.icon size={20} />
                    </span>
                    <div>
                      <h3 className="text-xl font-bold text-[var(--color-on-surface)]">Tipo de reserva</h3>
                      <p className="text-sm text-[var(--color-secondary)]">Detectado automáticamente del local</p>
                    </div>
                  </div>
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${tipoCfg.color}`}>
                    <tipoCfg.icon size={15} />
                    {tipoCfg.label} · Precio {tipoCfg.sufijo}
                  </div>
                </section>
              )}

              {/* Fechas / Calendario */}
              <section className="bg-[var(--color-surface-container-lowest)] p-8 rounded-2xl shadow-[var(--shadow-editorial)] space-y-5 border border-[var(--color-outline-variant)]/10">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[var(--color-secondary-container)] text-[var(--color-secondary)] flex items-center justify-center">
                    <CalendarCheck size={20} />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-[var(--color-on-surface)]">
                      {tipo === 'servicio' ? 'Fecha del servicio' : 'Rango de fechas'}
                      <span className="text-red-400 ml-1">*</span>
                    </h3>
                    <p className="text-sm text-[var(--color-secondary)]">
                      {tipo === 'hospedaje' ? 'Fecha de entrada y salida'
                       : tipo === 'local'   ? 'Inicio del contrato mensual'
                       : tipo === 'servicio' ? 'Día y horario del servicio'
                       : 'Selecciona el local primero para ver las opciones'}
                    </p>
                  </div>
                </div>

                <MiniCalendar
                  mode={tipo === 'servicio' ? 'single' : 'range'}
                  fechaInicio={fechaInicio} fechaFin={fechaFin}
                  onSelectInicio={d => { setFechaInicio(d); if (tipo === 'servicio') setFechaFin(d); setSlotSel(null); }}
                  onSelectFin={setFechaFin}
                />

                {/* Badge confirmación fecha */}
                {noches > 0 && tipo !== 'servicio' && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 p-4 bg-[var(--color-primary-container)]/30 rounded-2xl border border-[var(--color-primary-container)]">
                    <CalendarCheck size={20} className="text-[var(--color-primary)]" />
                    <p className="text-sm font-bold text-[var(--color-primary)]">{noches} noche(s) seleccionada(s)</p>
                  </motion.div>
                )}

                {/* Slots para servicio */}
                {tipo === 'servicio' && fechaInicio && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)]">
                      Horarios disponibles
                      {slotSel && <span className="ml-2 text-[var(--color-primary)] normal-case font-semibold">· {slotSel.horaInicio} – {slotSel.horaFin} seleccionado</span>}
                    </p>
                    {cargandoSlots ? (
                      <div className="flex justify-center py-4"><Loader2 size={20} className="animate-spin text-[var(--color-primary)]" /></div>
                    ) : slots.length === 0 ? (
                      <p className="text-xs text-center text-[var(--color-secondary)] py-3 bg-[var(--color-surface-container-low)] rounded-xl">Sin horarios disponibles para este día</p>
                    ) : (
                      <div className="grid grid-cols-4 gap-2">
                        {slots.map(slot => (
                          <button key={slot.horaInicio} type="button" disabled={!slot.disponible}
                            onClick={() => setSlotSel(slot)}
                            className={`py-3 rounded-xl text-xs font-bold border-2 transition-all ${
                              !slot.disponible ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed line-through'
                              : slotSel?.horaInicio === slot.horaInicio ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-md'
                              : 'bg-white text-[var(--color-on-surface)] border-[var(--color-outline-variant)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                            }`}>
                            {slot.horaInicio}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </section>

              {/* Notas */}
              <section className="bg-[var(--color-surface-container-lowest)] p-8 rounded-2xl shadow-[var(--shadow-editorial)] space-y-4 border border-[var(--color-outline-variant)]/10">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[var(--color-secondary-container)] text-[var(--color-secondary)] flex items-center justify-center">
                    <FileText size={20} />
                  </span>
                  <h3 className="text-xl font-bold text-[var(--color-on-surface)]">Notas adicionales</h3>
                </div>
                <textarea value={notas} onChange={e => setNotas(e.target.value)} rows={4}
                  placeholder="Indicaciones especiales, forma de pago, requerimientos del cliente, cómo llegó la solicitud (WhatsApp, llamada, presencial)..."
                  className="w-full bg-[var(--color-surface-container-low)] border-none rounded-xl py-4 px-5 text-[var(--color-on-surface)] focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-all resize-none outline-none" />
              </section>
            </div>

            {/* ── DERECHA — Resumen ── */}
            <div className="col-span-12 lg:col-span-4 space-y-7">
              <section className="bg-[var(--color-surface-container-lowest)] p-8 rounded-2xl shadow-[var(--shadow-editorial)] border-t-4 border-[var(--color-primary)]">
                <h3 className="text-xl font-bold mb-6 text-[var(--color-on-surface)]">Resumen</h3>

                {localSel ? (
                  <div className="mb-6 p-4 bg-[var(--color-primary-container)]/20 rounded-2xl border border-[var(--color-primary-container)] flex items-center gap-3">
                    {localSel.imagenes?.[0]
                      ? <img src={localSel.imagenes[0]} alt={localSel.nombre} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                      : <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[var(--color-primary-container)] to-[var(--color-tertiary-container)] flex items-center justify-center text-2xl flex-shrink-0">{EMOJI_CAT[localSel.categoria]}</div>
                    }
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-primary)] mb-0.5">Local</p>
                      <p className="font-bold text-sm text-[var(--color-on-surface)] truncate">{localSel.nombre}</p>
                      <p className="text-xs text-[var(--color-secondary)]">S/{localSel.precio}{tipoCfg?.sufijo}</p>
                    </div>
                  </div>
                ) : (
                  <div className="mb-6 p-4 bg-[var(--color-surface-container-low)] rounded-2xl border border-dashed border-[var(--color-outline-variant)] text-center">
                    <p className="text-xs text-[var(--color-secondary)]">Sin local específico</p>
                  </div>
                )}

                <div className="space-y-3">
                  {[
                    { label: 'Tipo',     value: tipoCfg ? tipoCfg.label : '—' },
                    { label: 'Negocio',  value: negocio?.nombre ?? '—' },
                    { label: 'Cliente',  value: clienteNombre || clienteCorreo || '—' },
                    { label: 'Correo',   value: clienteCorreo || '—' },
                    { label: tipo === 'servicio' ? 'Fecha' : 'Entrada',
                      value: fechaInicio ? new Date(fechaInicio+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'}) : '—' },
                    ...(tipo !== 'servicio' ? [
                      { label: 'Salida',   value: fechaFin ? new Date(fechaFin+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'}) : '—' },
                      { label: tipo === 'hospedaje' ? 'Noches' : 'Duración',
                        value: tipo === 'hospedaje' && noches > 0 ? `${noches} noche(s)` : tipo === 'local' ? '1 mes' : '—' },
                    ] : [
                      { label: 'Horario', value: slotSel ? `${slotSel.horaInicio} – ${slotSel.horaFin}` : '—' },
                    ]),
                    { label: 'Estado',   value: 'Confirmada ✅' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-start py-2 border-b border-[var(--color-outline-variant)] last:border-0">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] flex-shrink-0">{label}</span>
                      <span className="text-sm font-semibold text-[var(--color-on-surface)] text-right max-w-[60%] truncate">{value}</span>
                    </div>
                  ))}
                  {precioTotal > 0 && (
                    <div className="pt-4 flex justify-between items-center">
                      <span className="font-bold text-[var(--color-secondary)]">Total estimado</span>
                      <span className="text-2xl font-extrabold text-[var(--color-primary)]">S/{precioTotal}</span>
                    </div>
                  )}
                </div>
              </section>

              <section className="bg-[var(--color-primary-container)]/30 p-7 rounded-2xl border border-[var(--color-primary-container)]/50 space-y-3">
                <div className="flex items-center gap-3">
                  <Star className="text-[var(--color-primary)] fill-[var(--color-primary)]" size={18} />
                  <h4 className="font-bold text-[var(--color-primary)]">Sobre las reservas manuales</h4>
                </div>
                <ul className="space-y-2 text-sm text-[var(--color-primary)]/80 font-medium">
                  <li className="flex gap-2"><span>•</span><span>La reserva queda automáticamente como <strong>Confirmada</strong>.</span></li>
                  <li className="flex gap-2"><span>•</span><span>Si el cliente no existe, se crea su cuenta con el correo indicado.</span></li>
                  <li className="flex gap-2"><span>•</span><span>El cliente recibirá confirmación por email.</span></li>
                  <li className="flex gap-2"><span>•</span><span>Aparecerá en tu panel de Reservas junto a las demás.</span></li>
                </ul>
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