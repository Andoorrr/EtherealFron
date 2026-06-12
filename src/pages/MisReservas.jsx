// src/pages/MisReservas.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CalendarDays, MapPin, Clock, CheckCircle2, XCircle,
  AlertCircle, Hourglass, Loader2, ChevronRight,
  Search, Hotel, Building2, Dumbbell, Sparkles,
  LogOut, User, ShieldCheck, Diamond, Moon, MessageSquare,
  Calendar
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import AnunciosWidget from '../components/AnunciosWidget';
import ErrorConexion from '../components/ErrorConexion';
import Paginacion from '../components/Paginacion';

const ESTADO_CONFIG = {
  confirmada: { label: 'Confirmada', bg: 'bg-[var(--color-primary-container)]', text: 'text-[var(--color-primary)]', dot: 'bg-[var(--color-primary)]' },
  pendiente:  { label: 'Pendiente',  bg: 'bg-amber-100',                          text: 'text-amber-700',                dot: 'bg-amber-500'             },
  cancelada:  { label: 'Cancelada',  bg: 'bg-red-100',                            text: 'text-red-600',                  dot: 'bg-red-400'               },
  completada: { label: 'Completada', bg: 'bg-gray-100',                           text: 'text-gray-500',                 dot: 'bg-gray-400'              },
};

const TIPO_LABEL = { hospedaje: 'Hospedaje', local: 'Local en alquiler', servicio: 'Reserva por hora' };

const HOSPEDAJE_CATS = ['casa','departamento','habitacion','hostal','hotel','cabaña'];
const LOCAL_CATS     = ['local','estudio','oficina','edificio','almacen','consultorio'];

function inferirTipo(reserva) {
  const cat = (reserva?.negocio?.categoria || reserva?.local?.categoria || '').toLowerCase();
  if (HOSPEDAJE_CATS.includes(cat)) return 'hospedaje';
  if (LOCAL_CATS.includes(cat))     return 'local';
  return 'servicio';
}

// ── Modal de confirmación ─────────────────────────────────────
function ModalCancelar({ reserva, onConfirmar, onCerrar, cargando }) {
  if (!reserva) return null;
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
        onClick={onCerrar}>
        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-[var(--color-surface-container-lowest)] rounded-3xl p-8 max-w-md w-full shadow-2xl"
          onClick={e => e.stopPropagation()}>
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle size={32} className="text-red-500" />
          </div>
          <h3 className="text-2xl font-extrabold text-center text-[var(--color-on-surface)] mb-2">
            ¿Cancelar reserva?
          </h3>
          <p className="text-center text-[var(--color-secondary)] mb-2 text-sm">
            {reserva.negocio?.nombre}
          </p>
          <p className="text-center text-[var(--color-secondary)] text-sm mb-8">
            Esta acción no se puede deshacer.
          </p>
          <div className="flex gap-4">
            <button onClick={onCerrar}
              className="flex-1 py-4 rounded-full border-2 border-[var(--color-outline-variant)] text-[var(--color-secondary)] font-bold hover:bg-[var(--color-surface-container-low)] transition-all">
              Mantener
            </button>
            <button onClick={onConfirmar} disabled={cargando}
              className="flex-1 py-4 rounded-full bg-red-500 text-white font-bold shadow-lg hover:bg-red-600 active:scale-95 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
              {cargando ? <><Loader2 size={16} className="animate-spin" /> Cancelando...</> : 'Sí, cancelar'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Generar ID de referencia ──────────────────────────────────
const generarRefId = (id) => `ETH-${id?.slice(-6).toUpperCase() ?? 'XXXXXX'}`;

// ── Generar URL de QR (negro) ─────────────────────────────────
const generarQR = (refId) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(refId)}&color=000000&bgcolor=FFFFFF&margin=10`;

// ── Ticket de reserva ─────────────────────────────────────────
function ReservaTicket({ reserva, usuario, onCancelar, index }) {
  const cfg          = ESTADO_CONFIG[reserva.estado] ?? ESTADO_CONFIG.pendiente;
  const tipo         = inferirTipo(reserva);
  const tipoLabel    = TIPO_LABEL[tipo] ?? 'Reserva';
  const puedeCancel  = reserva.estado === 'confirmada' || reserva.estado === 'pendiente';
  const refId        = generarRefId(reserva._id);

  const formatFecha = (f) => f
    ? new Date(f).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

  // Datos según tipo
  const esHospedaje = tipo === 'hospedaje';
  const tieneHorario = !!reserva.horaInicio;

  // Calcular noches si hay rango
  const noches = reserva.fechaInicio && reserva.fechaFin && reserva.fechaInicio !== reserva.fechaFin
    ? Math.round((new Date(reserva.fechaFin) - new Date(reserva.fechaInicio)) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.6, delay: index * 0.05, ease: 'easeOut' }}
      className="w-full bg-[var(--color-surface-container-lowest)] rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-[0_20px_50px_-12px_rgba(15,107,88,0.08)] hover:shadow-[0_30px_70px_-12px_rgba(15,107,88,0.15)] transition-shadow duration-500 border border-[var(--color-outline-variant)]">

      {/* ══ IZQUIERDA — Branding + QR ══════════════════════════ */}
      <div className="flex-none w-full md:w-[28%] bg-[var(--color-surface-container-low)] p-6 flex flex-col items-center justify-between gap-6 relative">

        {/* Logo */}
        <div className="w-full">
          <div className="flex items-center gap-2 mb-1">
            <motion.div whileHover={{ scale: 1.1, rotate: 10 }}
              className="w-9 h-9 rounded-full bg-[var(--color-primary)] flex items-center justify-center shadow-lg shadow-[var(--color-primary)]/20">
              <Sparkles className="text-white w-5 h-5" />
            </motion.div>
            <span className="font-headline text-xl font-bold text-[var(--color-primary)] tracking-tight">Ethereal</span>
          </div>
          <h2 className="text-[10px] font-bold text-[var(--color-secondary)] tracking-[0.2em] uppercase ml-11">Concierge</h2>
        </div>

        {/* QR Code */}
        <motion.div whileHover={{ scale: 1.02 }}
          className="w-full aspect-square bg-white p-3 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-500 hover:shadow-xl border border-[var(--color-outline-variant)]/20">
          <img src={generarQR(refId)} alt={`QR ${refId}`}
            className="w-full h-full object-contain opacity-90" />
        </motion.div>

        {/* Ref ID */}
        <div className="w-full text-center">
          <p className="text-[10px] font-bold text-[var(--color-secondary)]/70 uppercase mb-1 tracking-widest">Ref. ID</p>
          <p className="text-xs font-bold text-[var(--color-primary)] tracking-widest">{refId}</p>
        </div>
      </div>

      {/* ══ Línea divisora perforada (desktop) ════════════════ */}
      <div className="hidden md:flex flex-none w-[1px] relative">
        <div className="h-full w-full opacity-40"
          style={{ background: 'repeating-linear-gradient(to bottom, var(--color-outline-variant) 0, var(--color-outline-variant) 4px, transparent 4px, transparent 8px)' }} />
      </div>

      {/* ══ DERECHA — Detalles ═════════════════════════════════ */}
      <div className="flex-1 p-6 md:p-8 flex flex-col justify-between gap-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--color-outline-variant)]/40 pb-5">
          <div>
            <span className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-[0.2em] mb-1 block">
              {tipoLabel}
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--color-on-surface)] font-headline leading-tight">
              {reserva.negocio?.nombre ?? 'Negocio'}
            </h1>
            {reserva.local?.nombre && (
              <p className="text-sm text-[var(--color-secondary)] mt-1">{reserva.local.nombre}</p>
            )}
          </div>
          <div className="flex flex-col items-start md:items-end">
            <span className="text-[10px] font-bold text-[var(--color-secondary)] uppercase tracking-widest mb-1">Estado</span>
            <div className={`${cfg.bg} ${cfg.text} px-4 py-1.5 rounded-full flex items-center gap-2`}>
              <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity }}
                className={`w-2 h-2 rounded-full ${cfg.dot}`} />
              <span className="text-xs font-bold uppercase tracking-wider">{cfg.label}</span>
            </div>
          </div>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-4 flex-1">

          {/* Cliente */}
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
            className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">Reservado por</span>
            <p className="text-base font-bold text-[var(--color-on-surface)] truncate">
              {usuario?.nombre ?? reserva.cliente?.nombre ?? '—'}
            </p>
          </motion.div>

          {/* DNI */}
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">DNI</span>
            <p className="text-base font-bold text-[var(--color-on-surface)] font-mono tracking-wider">
              {usuario?.dni ?? reserva.cliente?.dni ?? '—'}
            </p>
          </motion.div>

          {/* Teléfono */}
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
            className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">Teléfono</span>
            <p className="text-base font-bold text-[var(--color-on-surface)] truncate">
              {usuario?.telefono ?? reserva.cliente?.telefono ?? '—'}
            </p>
          </motion.div>

          {/* Fecha entrada / fecha */}
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">
              {esHospedaje && reserva.fechaFin ? 'Check-In' : 'Fecha'}
            </span>
            <div className="flex items-center gap-2">
              <Calendar className="text-[var(--color-primary)] w-4 h-4 flex-shrink-0" />
              <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                {formatFecha(reserva.fechaInicio || reserva.fecha)}
              </p>
            </div>
          </motion.div>

          {/* Fecha salida / horario */}
          {(esHospedaje && reserva.fechaFin && reserva.fechaFin !== reserva.fechaInicio) ? (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
              className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">Check-Out</span>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-[var(--color-primary)] w-4 h-4 flex-shrink-0" />
                <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                  {formatFecha(reserva.fechaFin)}
                </p>
              </div>
            </motion.div>
          ) : tieneHorario ? (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
              className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">Horario</span>
              <div className="flex items-center gap-2">
                <Clock className="text-[var(--color-primary)] w-4 h-4 flex-shrink-0" />
                <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                  {reserva.horaInicio} – {reserva.horaFin}
                </p>
              </div>
            </motion.div>
          ) : null}

          {/* Noches / Duración */}
          {esHospedaje && noches > 0 && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
              className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">Estancia</span>
              <p className="text-base font-bold text-[var(--color-primary)]">
                {noches} {noches === 1 ? 'noche' : 'noches'}
              </p>
            </motion.div>
          )}

          {/* Categoría */}
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}
            className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">Categoría</span>
            <p className="text-sm font-semibold text-[var(--color-on-surface)] capitalize">
              {(reserva.local?.categoria || reserva.negocio?.categoria || '—').replace('_', ' ')}
            </p>
          </motion.div>

          {/* Ubicación — fila completa */}
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
            className="col-span-2 md:col-span-3 flex flex-col gap-1 pt-3 border-t border-[var(--color-outline-variant)]/30">
            <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">Ubicación</span>
            <div className="flex items-start gap-2">
              <MapPin className="text-[var(--color-primary)] w-4 h-4 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                {reserva.negocio?.direccion ?? 'Sin dirección especificada'}
              </p>
            </div>
          </motion.div>

          {/* Notas — fila completa */}
          {reserva.notas && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.55 }}
              className="col-span-2 md:col-span-3 flex flex-col gap-1">
              <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">Notas</span>
              <p className="text-xs text-[var(--color-secondary)] italic bg-[var(--color-surface-container-low)] px-3 py-2 rounded-xl">
                {reserva.notas}
              </p>
            </motion.div>
          )}

          {/* Total — fila completa al final */}
          {reserva.precio && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}
              className="col-span-2 md:col-span-3 flex items-end justify-between pt-3 border-t border-[var(--color-outline-variant)]/30">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-[var(--color-secondary)]/60 uppercase tracking-widest">Total pagado</span>
                {esHospedaje && noches > 0 && (
                  <span className="text-[10px] text-[var(--color-secondary)]">
                    S/{reserva.precio} × {noches} {noches === 1 ? 'noche' : 'noches'}
                  </span>
                )}
              </div>
              <p className="text-2xl font-extrabold text-[var(--color-primary)]">
                S/{esHospedaje && noches > 0 ? (reserva.precio * noches).toFixed(2) : reserva.precio}
              </p>
            </motion.div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-2 pt-5 border-t border-[var(--color-outline-variant)]/40 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[var(--color-primary-container)] flex items-center justify-center flex-shrink-0">
              <MessageSquare className="w-4 h-4 text-[var(--color-primary)]" />
            </div>
            <p className="text-xs font-medium text-[var(--color-secondary)]">
              {reserva.estado === 'confirmada' ? 'Tu reserva está lista.'
                : reserva.estado === 'pendiente' ? 'Esperando confirmación.'
                : reserva.estado === 'cancelada' ? 'Reserva cancelada.'
                : 'Reserva completada.'}
            </p>
          </div>

          {puedeCancel && (
            <button onClick={() => onCancelar(reserva)}
              className="w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border-2 border-red-200 text-red-500 text-xs font-bold hover:bg-red-50 hover:border-red-300 active:scale-95 transition-all">
              <XCircle size={14} /> Cancelar reserva
            </button>
          )}
        </div>
      </div>

      {/* ══ Borde decorativo (desktop xl) ════════════════════ */}
      <div className="hidden xl:flex flex-none w-10 bg-[var(--color-primary)]/5 flex-col items-center justify-center gap-6 py-6 border-l border-[var(--color-outline-variant)]/30">
        <span className="text-[9px] font-bold text-[var(--color-primary)]/40 uppercase whitespace-nowrap tracking-widest"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
          ETHEREAL · {refId}
        </span>
        <div className="flex flex-col gap-2 opacity-30">
          <ShieldCheck className="text-[var(--color-primary)] w-3 h-3" />
          <Diamond className="text-[var(--color-primary)] w-3 h-3" />
          <Moon className="text-[var(--color-primary)] w-3 h-3" />
        </div>
      </div>
    </motion.div>
  );
}

// ── Página principal ──────────────────────────────────────────
export default function MisReservas() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const [reservas, setReservas]     = useState([]);
  const [cargando, setCargando]     = useState(true);
  const [error, setError]           = useState(false);
  const [busqueda, setBusqueda]     = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [pagina, setPagina]         = useState(1);
  const [reservaCancelar, setReservaCancelar] = useState(null);
  const [cancelando, setCancelando] = useState(false);
  const [exitoCancelar, setExitoCancelar] = useState(null);

  const PER_PAGE = 5;

  const cargar = async () => {
    setCargando(true); setError(false);
    try {
      const { data } = await api.get('/reservas/mis-reservas');
      setReservas(data.reservas || []);
    } catch (err) { console.error(err); setError(true); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);

  const handleCancelar = async () => {
    if (!reservaCancelar) return;
    setCancelando(true);
    try {
      await api.patch(`/reservas/${reservaCancelar._id}/cancelar`);
      setReservas(prev => prev.map(r =>
        r._id === reservaCancelar._id ? { ...r, estado: 'cancelada' } : r
      ));
      setExitoCancelar(reservaCancelar.negocio?.nombre);
      setReservaCancelar(null);
      setTimeout(() => setExitoCancelar(null), 4000);
    } catch (err) {
      console.error(err);
    } finally { setCancelando(false); }
  };

  const filtradas = reservas.filter(r => {
    const matchBusqueda = r.negocio?.nombre?.toLowerCase().includes(busqueda.toLowerCase());
    const matchEstado   = filtroEstado === 'todas' || r.estado === filtroEstado;
    return matchBusqueda && matchEstado;
  });

  const paginadas = filtradas.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);

  const tabs = [
    { id: 'todas',     label: 'Todas',     count: reservas.length },
    { id: 'confirmada',label: 'Confirmadas', count: reservas.filter(r => r.estado === 'confirmada').length },
    { id: 'pendiente', label: 'Pendientes', count: reservas.filter(r => r.estado === 'pendiente').length },
    { id: 'cancelada', label: 'Canceladas', count: reservas.filter(r => r.estado === 'cancelada').length },
    { id: 'completada',label: 'Completadas',count: reservas.filter(r => r.estado === 'completada').length },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <Navbar />

      <main className="pt-28 pb-20 px-6 max-w-7xl mx-auto flex flex-col md:flex-row gap-12">

        {/* ── Sidebar ── */}
        <aside className="hidden md:flex flex-col w-64 flex-shrink-0 gap-6">
          <div className="px-2">
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--color-on-surface)]">Reservas</h2>
            <p className="text-sm text-[var(--color-secondary)] mt-1">{reservas.length} en tu historial</p>
          </div>

          <nav className="flex flex-col gap-1">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setFiltroEstado(tab.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  filtroEstado === tab.id
                    ? 'bg-[var(--color-surface-container-low)] text-[var(--color-primary)] font-bold'
                    : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)]'
                }`}>
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    filtroEstado === tab.id ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface-container-high)] text-[var(--color-secondary)]'
                  }`}>{tab.count}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="mt-4 space-y-1">
            <Link to="/descubrir"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all">
              <ChevronRight size={16} /> Explorar locales
            </Link>
            <Link to="/perfil"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all">
              <User size={16} /> Mi perfil
            </Link>
            <button onClick={() => { logout(); navigate('/'); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-secondary)] hover:bg-red-50 hover:text-red-500 transition-all">
              <LogOut size={16} /> Cerrar sesión
            </button>
          </div>
        </aside>

        {/* ── Contenido ── */}
        <div className="flex-1 min-w-0">

          <AnunciosWidget />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-[var(--color-on-surface)]">
                {tabs.find(t => t.id === filtroEstado)?.label ?? 'Todas'}
              </h1>
              <p className="text-[var(--color-secondary)] mt-1">
                {filtradas.length} reserva{filtradas.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-[var(--color-surface-container-lowest)] border border-[var(--color-outline-variant)] rounded-full px-5 py-3 shadow-sm w-full md:w-72">
              <Search size={16} className="text-[var(--color-secondary)] flex-shrink-0" />
              <input type="text" value={busqueda} onChange={e => setBusqueda(e.target.value)}
                placeholder="Buscar por negocio..."
                className="bg-transparent border-none outline-none text-sm w-full text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/50" />
            </div>
          </div>

          <AnimatePresence>
            {exitoCancelar && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3 text-green-700">
                <CheckCircle2 size={20} className="text-green-500" />
                <p className="font-semibold text-sm">Reserva en <strong>{exitoCancelar}</strong> cancelada correctamente.</p>
              </motion.div>
            )}
          </AnimatePresence>

          {error ? (
            <ErrorConexion onReintentar={cargar} />
          ) : cargando ? (
            <div className="flex items-center justify-center py-32">
              <Loader2 size={36} className="animate-spin text-[var(--color-primary)]" />
            </div>
          ) : filtradas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <div className="w-24 h-24 rounded-full bg-[var(--color-surface-container-low)] flex items-center justify-center mb-6">
                <CalendarDays size={40} className="text-[var(--color-secondary)] opacity-30" />
              </div>
              <h3 className="text-xl font-bold text-[var(--color-on-surface)] mb-2">
                {busqueda ? 'Sin resultados' : 'No tienes reservas aún'}
              </h3>
              <p className="text-[var(--color-secondary)] text-sm mb-8">
                {busqueda ? 'Intenta con otro término.' : 'Explora los locales disponibles y haz tu primera reserva.'}
              </p>
              <Link to="/descubrir"
                className="px-8 py-3 bg-[var(--color-primary)] text-white rounded-full font-bold text-sm hover:opacity-90 transition-opacity shadow-lg">
                Explorar locales
              </Link>
            </div>
          ) : (
            <>
              <motion.div layout className="space-y-6">
                <AnimatePresence mode="popLayout">
                  {paginadas.map((r, i) => (
                    <ReservaTicket
                      key={r._id}
                      reserva={r}
                      usuario={usuario}
                      onCancelar={setReservaCancelar}
                      index={i}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
              <Paginacion
                pagina={pagina}
                total={filtradas.length}
                porPagina={PER_PAGE}
                onChange={p => { setPagina(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              />
            </>
          )}
        </div>
      </main>

      {reservaCancelar && (
        <ModalCancelar
          reserva={reservaCancelar}
          onConfirmar={handleCancelar}
          onCerrar={() => setReservaCancelar(null)}
          cargando={cancelando}
        />
      )}
    </div>
  );
}