// src/components/ReservasPanel.jsx
import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Download, Plus, Calendar as CalendarIcon, Filter,
  MoreVertical, ChevronLeft, ChevronRight, CheckCircle2,
  MoveUpRight, Star, Loader2, RefreshCw, XCircle, Check, X, Flag
} from 'lucide-react';
import { reservasDelNegocioAPI } from '../api/reservas';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const PER_PAGE = 10;

const ESTADO_STYLE = {
  confirmada: 'bg-[var(--color-primary-container)] text-[var(--color-primary)]',
  pendiente:  'bg-[var(--color-surface-container-highest)] text-[var(--color-secondary)]',
  completada: 'bg-[#e4fff4] text-[var(--color-primary)]',
  cancelada:  'bg-[#fff7f6] text-red-500',
};

const PUNTO_COLOR = {
  confirmada: 'bg-[var(--color-primary)]',
  pendiente:  'bg-amber-400',
  cancelada:  'bg-red-500',
  completada: 'bg-emerald-500',
};

const MOTIVOS_REPORTE_CLIENTE = [
  'No se presentó',
  'Comportamiento inapropiado',
  'Cancelaciones repetidas',
  'Información falsa',
  'No realizó el pago acordado',
  'Otro',
];

// ── Modal reporte cliente ─────────────────────────────────────
function ModalReporteCliente({ reserva, onCerrar }) {
  const [motivo, setMotivo]           = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [enviando, setEnviando]       = useState(false);
  const [enviado, setEnviado]         = useState(false);

  const enviar = async () => {
    if (!motivo) return;
    setEnviando(true);
    try {
      await api.post('/admin/reportes', {
        tipo:        'negocio_reporta_cliente',
        reportadoId: reserva.cliente._id,
        negocioId:   reserva.negocio?._id,
        motivo, descripcion,
      });
      setEnviado(true);
      setTimeout(onCerrar, 2500);
    } catch(e) { console.error(e); } finally { setEnviando(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onCerrar} className="fixed inset-0 bg-[#2a343360] backdrop-blur-[4px] cursor-pointer" />
      <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative z-20 w-full max-w-lg bg-[var(--color-surface-container-lowest)] rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}>
        {enviado ? (
          <div className="px-8 py-16 text-center">
            <div className="w-16 h-16 bg-[var(--color-primary-container)] rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={32} className="text-[var(--color-primary)]" />
            </div>
            <h3 className="text-xl font-bold text-[var(--color-on-surface)] mb-2">Reporte enviado</h3>
            <p className="text-sm text-[var(--color-secondary)]">El equipo revisará tu reporte en 24-48 horas.</p>
          </div>
        ) : (
          <>
            <header className="px-8 pt-10 pb-6 flex flex-col items-center text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-[var(--color-primary-container)] text-[var(--color-primary)] rounded-full mb-5">
                <Flag size={26} />
              </div>
              <h1 className="text-2xl font-bold text-[var(--color-on-surface)] mb-2">Reportar cliente</h1>
              <p className="text-sm text-[var(--color-secondary)] max-w-sm">
                Reporta el comportamiento de <strong>{reserva.cliente?.nombre}</strong>.
              </p>
            </header>
            <div className="px-8 pb-8 space-y-5">
              <div className="space-y-2">
                <label className="block text-[10px] font-bold tracking-[0.12em] text-[var(--color-secondary)] ml-1 uppercase">Motivo del reporte</label>
                <select value={motivo} onChange={e => setMotivo(e.target.value)}
                  className="w-full appearance-none bg-[var(--color-surface-container-low)] border-none rounded-xl px-5 py-3.5 text-sm text-[var(--color-on-surface)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 cursor-pointer">
                  <option value="" disabled>Selecciona una opción</option>
                  {MOTIVOS_REPORTE_CLIENTE.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-bold tracking-[0.12em] text-[var(--color-secondary)] ml-1 uppercase">Descripción detallada</label>
                <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)}
                  placeholder="Por favor, describe qué sucedió con el mayor detalle posible..."
                  className="w-full bg-[var(--color-surface-container-low)] border border-transparent rounded-xl px-5 py-4 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/40 outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 resize-none min-h-[110px]"
                  rows={4} />
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                <button onClick={onCerrar} className="w-full sm:w-auto px-6 py-3 rounded-full text-[var(--color-secondary)] text-sm font-semibold hover:bg-[var(--color-surface-container-low)] transition-all">
                  Cancelar
                </button>
                <button onClick={enviar} disabled={!motivo || enviando}
                  className="w-full sm:w-auto px-10 py-3 rounded-full bg-[var(--color-primary)] text-white text-sm font-bold shadow-lg hover:opacity-90 disabled:opacity-40 flex items-center justify-center gap-2">
                  {enviando ? <><Loader2 size={14} className="animate-spin" /> Enviando...</> : 'Enviar reporte'}
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

// ── Menú de acciones ──────────────────────────────────────────
function MenuAcciones({ reserva, onCambiarEstado, onCerrar }) {
  const ref = useRef();
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onCerrar(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const acciones = [
    { label: 'Confirmar',       estado: 'confirmada', icon: Check,       color: 'text-[var(--color-primary)]', show: reserva.estado === 'pendiente' },
    { label: 'Completar',       estado: 'completada', icon: CheckCircle2,color: 'text-emerald-600',            show: reserva.estado === 'confirmada' },
    { label: 'Cancelar',        estado: 'cancelada',  icon: XCircle,     color: 'text-red-500',                show: reserva.estado !== 'cancelada' && reserva.estado !== 'completada' },
    { label: 'Reportar cliente',estado: 'reporte',    icon: Flag,        color: 'text-red-500',                show: true },
  ].filter(a => a.show);

  return (
    <div ref={ref} className="absolute right-10 top-4 z-50 bg-white rounded-2xl shadow-2xl border border-[var(--color-outline-variant)] overflow-hidden min-w-[170px]">
      {acciones.map(({ label, estado, icon: Icon, color }) => (
        <button key={estado} onClick={() => onCambiarEstado(reserva._id, estado)}
          className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-[var(--color-surface-container-low)] transition-colors text-left ${color}`}>
          <Icon size={15} /> {label}
        </button>
      ))}
    </div>
  );
}

// ── Fila de la tabla ──────────────────────────────────────────
function FilaReserva({ reserva, delay, onCambiarEstado, onReportar }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const isCancelada  = reserva.estado === 'cancelada';
  const isCompletada = reserva.estado === 'completada';

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(reserva.cliente?.nombre ?? 'U')}&background=a1f2d9&color=0f6b58&bold=true`;

  const fechaRaw  = reserva.fechaInicio || reserva.fecha;
  const fechaStr  = fechaRaw && !isNaN(new Date(fechaRaw))
    ? new Date(fechaRaw).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';
  const fechaFinRaw = reserva.fechaFin;
  const esMismoDia  = !fechaFinRaw || fechaRaw?.slice(0,10) === fechaFinRaw?.slice(0,10);
  const fechaFinStr = !esMismoDia && fechaFinRaw && !isNaN(new Date(fechaFinRaw))
    ? new Date(fechaFinRaw).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })
    : null;

  return (
    <motion.tr initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="group hover:bg-[var(--color-surface-container-low)] transition-colors relative">

      <td className="px-6 py-5">
        <div className={`flex items-center gap-3 ${isCancelada ? 'opacity-60' : ''}`}>
          <img src={avatarUrl} alt={reserva.cliente?.nombre} className="w-9 h-9 rounded-full flex-shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-sm text-[var(--color-on-surface)] truncate">{reserva.cliente?.nombre ?? '—'}</p>
            <p className="text-xs text-[var(--color-secondary)] truncate">{reserva.cliente?.correo ?? ''}</p>
          </div>
        </div>
      </td>

      <td className="px-6 py-5">
        <div className={`flex items-center gap-2 ${isCancelada ? 'opacity-60' : ''}`}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--color-primary-container)] to-[var(--color-tertiary-container)] flex items-center justify-center flex-shrink-0 text-base">
            {reserva.local ? '🏪' : '🏢'}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-[var(--color-on-surface)] truncate">
              {reserva.local?.nombre || reserva.negocio?.nombre || '—'}
            </p>
            <p className="text-xs text-[var(--color-secondary)] capitalize truncate">
              {reserva.local ? reserva.negocio?.nombre : (reserva.negocio?.categoria || '')}
            </p>
          </div>
        </div>
      </td>

      <td className="px-6 py-5">
        <div className={`text-sm ${isCancelada ? 'opacity-60' : ''}`}>
          <p className={`font-medium text-[var(--color-on-surface)] ${isCancelada ? 'line-through' : ''}`}>
            {fechaFinStr ? `${fechaStr} → ${fechaFinStr}` : fechaStr}
          </p>
          {reserva.horaInicio && (
            <p className="text-xs text-[var(--color-secondary)]">{reserva.horaInicio} – {reserva.horaFin}</p>
          )}
        </div>
      </td>

      <td className="px-6 py-5">
        <p className={`text-sm text-[var(--color-secondary)] italic truncate max-w-[200px] ${isCancelada ? 'opacity-60' : ''}`}>
          {reserva.notas || '—'}
        </p>
      </td>

      <td className="px-6 py-5">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-tight capitalize ${ESTADO_STYLE[reserva.estado] ?? 'bg-gray-100 text-gray-500'}`}>
          {isCompletada
            ? <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
            : <span className={`w-1.5 h-1.5 rounded-full mr-2 ${PUNTO_COLOR[reserva.estado] ?? 'bg-gray-400'}`} />
          }
          {reserva.estado}
        </span>
      </td>

      <td className="px-4 py-5 text-right relative">
        <button onClick={() => setMenuAbierto(m => !m)}
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--color-surface-container-low)] transition-all text-[var(--color-secondary)] group-hover:text-[var(--color-primary)]">
          <MoreVertical className="w-4 h-4" />
        </button>
        {menuAbierto && (
          <MenuAcciones reserva={reserva}
            onCambiarEstado={(id, estado) => {
              if (estado === 'reporte') { onReportar(reserva); setMenuAbierto(false); }
              else { onCambiarEstado(id, estado); setMenuAbierto(false); }
            }}
            onCerrar={() => setMenuAbierto(false)} />
        )}
      </td>
    </motion.tr>
  );
}

// ── Componente principal ──────────────────────────────────────
export default function ReservasPanel() {
  const navigate = useNavigate();
  const [reservas, setReservas]             = useState([]);
  const [cargando, setCargando]             = useState(true);
  const [filtroEstado, setFiltroEstado]     = useState('');
  const [filtroBusqueda, setFiltroBusqueda] = useState('');
  const [filtroLocal, setFiltroLocal]       = useState('');
  const [localesFiltro, setLocalesFiltro]   = useState([]);
  const [pagina, setPagina]                 = useState(1);
  const [toastMsg, setToastMsg]             = useState('');
  const [reservaReporte, setReservaReporte] = useState(null);

  const cargar = async () => {
    setCargando(true);
    try {
      const [data, localesData] = await Promise.all([
        reservasDelNegocioAPI(),
        api.get('/locales/panel/mis-locales').then(r => r.data.locales ?? r.data ?? []).catch(() => []),
      ]);
      setReservas(data);
      setLocalesFiltro(localesData);
    } catch (err) { console.error(err); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);

  const stats = useMemo(() => {
    const total       = reservas.length;
    const confirmadas = reservas.filter(r => r.estado === 'confirmada').length;
    const canceladas  = reservas.filter(r => r.estado === 'cancelada').length;
    const completadas = reservas.filter(r => r.estado === 'completada').length;
    const ocupacion   = total > 0 ? Math.round(((confirmadas + completadas) / total) * 100) : 0;
    return { total, confirmadas, canceladas, completadas, ocupacion };
  }, [reservas]);

  const filtradas = useMemo(() => reservas.filter(r => {
    const matchEstado   = !filtroEstado || r.estado === filtroEstado;
    const matchLocal    = !filtroLocal  || r.local?._id === filtroLocal || r.local === filtroLocal;
    const matchBusqueda = !filtroBusqueda ||
      r.cliente?.nombre?.toLowerCase().includes(filtroBusqueda.toLowerCase()) ||
      r.negocio?.nombre?.toLowerCase().includes(filtroBusqueda.toLowerCase());
    return matchEstado && matchLocal && matchBusqueda;
  }), [reservas, filtroEstado, filtroLocal, filtroBusqueda]);

  const totalPaginas = Math.ceil(filtradas.length / PER_PAGE);
  const pagActual    = filtradas.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);
  const tasaOcupacion = stats.total > 0 ? Math.round(((stats.confirmadas + stats.completadas) / stats.total) * 100) : 0;

  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      await api.patch(`/reservas/${id}/estado`, { estado: nuevoEstado });
      setReservas(prev => prev.map(r => r._id === id ? { ...r, estado: nuevoEstado } : r));
      setToastMsg(`Reserva marcada como ${nuevoEstado}`);
      setTimeout(() => setToastMsg(''), 3000);
    } catch (err) {
      const msg = err.response?.data?.mensaje || 'Error al cambiar estado';
      setToastMsg(`❌ ${msg}`);
      setTimeout(() => setToastMsg(''), 4000);
    }
  };

  return (
    <div className="space-y-10">

      {/* Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 px-6 py-3 rounded-2xl shadow-xl font-semibold text-sm ${
              toastMsg.startsWith('❌') ? 'bg-red-50 border border-red-200 text-red-600' : 'bg-[var(--color-primary-container)] text-[var(--color-primary)]'
            }`}>
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="space-y-2">
          <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className="text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)]">
            Todas las Reservas
          </motion.h1>
          <p className="text-[var(--color-secondary)] max-w-md font-medium">
            {cargando ? 'Cargando...' : `${filtradas.length} reservas encontradas en tu negocio.`}
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={cargar}
            className="px-6 py-3 rounded-full bg-[var(--color-surface-container-highest)] text-[var(--color-on-surface)] font-semibold text-sm hover:-translate-y-0.5 hover:shadow-md transition-all flex items-center gap-2">
            <RefreshCw className="w-4 h-4" /> Actualizar
          </button>
          <button onClick={() => navigate('/panel/reserva-manual')}
            className="px-8 py-3 rounded-full bg-[var(--color-primary)] text-white font-semibold text-sm hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2 group">
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" /> Nueva reserva
          </button>
        </div>
      </section>

      <section className="bg-[var(--color-surface-container-low)] rounded-2xl p-6 flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1.5 min-w-[180px]">
          <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-secondary)] px-1">Estado</label>
          <select value={filtroEstado} onChange={e => { setFiltroEstado(e.target.value); setPagina(1); }}
            className="bg-[var(--color-surface-container-lowest)] border-none rounded-xl text-sm font-medium py-3 px-4 focus:ring-2 focus:ring-[var(--color-primary)]/20 outline-none text-[var(--color-on-surface)]">
            <option value="">Todos</option>
            <option value="confirmada">Confirmadas</option>
            <option value="pendiente">Pendientes</option>
            <option value="completada">Completadas</option>
            <option value="cancelada">Canceladas</option>
          </select>
        </div>
        {localesFiltro.length > 0 && (
          <div className="flex flex-col gap-1.5 min-w-[180px]">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-secondary)] px-1">Local</label>
            <select value={filtroLocal} onChange={e => { setFiltroLocal(e.target.value); setPagina(1); }}
              className="bg-[var(--color-surface-container-lowest)] border-none rounded-xl text-sm font-medium py-3 px-4 focus:ring-2 focus:ring-[var(--color-primary)]/20 outline-none text-[var(--color-on-surface)]">
              <option value="">Todos los locales</option>
              {localesFiltro.map(l => (
                <option key={l._id} value={l._id}>{l.nombre}</option>
              ))}
            </select>
          </div>
        )}
        <div className="flex flex-col gap-1.5 flex-1 min-w-[180px]">
          <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-secondary)] px-1">Buscar</label>
          <input type="text" value={filtroBusqueda}
            onChange={e => { setFiltroBusqueda(e.target.value); setPagina(1); }}
            placeholder="Nombre del cliente..."
            className="bg-[var(--color-surface-container-lowest)] border-none rounded-xl text-sm font-medium py-3 px-4 focus:ring-2 focus:ring-[var(--color-primary)]/20 outline-none text-[var(--color-on-surface)]" />
        </div>
      </section>

      {/* Tabla */}
      <section className="bg-[var(--color-surface-container-lowest)] rounded-2xl shadow-sm overflow-hidden border border-[var(--color-outline-variant)]">
        <div className="overflow-x-auto">
          {cargando ? (
            <div className="flex items-center justify-center py-24"><Loader2 size={32} className="animate-spin text-[var(--color-primary)]" /></div>
          ) : pagActual.length === 0 ? (
            <div className="py-24 text-center text-[var(--color-secondary)]">
              <CalendarIcon className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p className="font-medium">No hay reservas con ese filtro.</p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left table-fixed">
              <thead>
                <tr className="bg-[var(--color-surface-container-low)]/50">
                  <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-[var(--color-secondary)] w-[28%]">Cliente</th>
                  <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-[var(--color-secondary)] w-[22%]">Negocio</th>
                  <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-[var(--color-secondary)] w-[18%]">Fecha · Horario</th>
                  <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-[var(--color-secondary)] w-[16%]">Notas</th>
                  <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-[var(--color-secondary)] w-[12%]">Estado</th>
                  <th className="px-6 py-4 w-[4%]"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-surface-container-low)]">
                {pagActual.map((r, idx) => (
                  <FilaReserva key={r._id} reserva={r} delay={idx * 0.06}
                    onCambiarEstado={cambiarEstado}
                    onReportar={setReservaReporte} />
                ))}
              </tbody>
            </table>
          )}
        </div>

        {totalPaginas > 1 && (
          <div className="px-8 py-6 flex items-center justify-between bg-[var(--color-surface-container-low)]/30 border-t border-[var(--color-outline-variant)]">
            <p className="text-sm text-[var(--color-secondary)] font-medium">
              Mostrando {(pagina - 1) * PER_PAGE + 1}–{Math.min(pagina * PER_PAGE, filtradas.length)} de {filtradas.length}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPagina(p => Math.max(1, p - 1))} disabled={pagina === 1}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-all disabled:opacity-30">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(totalPaginas, 3) }, (_, i) => i + 1).map(n => (
                <button key={n} onClick={() => setPagina(n)}
                  className={`w-10 h-10 flex items-center justify-center rounded-full font-bold text-sm transition-all ${
                    pagina === n ? 'bg-[var(--color-primary)] text-white shadow-md' : 'bg-white text-[var(--color-secondary)] hover:text-[var(--color-primary)]'
                  }`}>{n}</button>
              ))}
              <button onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))} disabled={pagina === totalPaginas}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-all disabled:opacity-30">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Bento inferior */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div whileHover={{ scale: 1.01 }}
          className="col-span-1 md:col-span-2 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary)]/80 p-8 rounded-2xl text-white flex justify-between items-center relative overflow-hidden">
          <div className="relative z-10 space-y-4">
            <h3 className="text-2xl font-bold">Pronóstico de ocupación</h3>
            <p className="opacity-80 max-w-sm text-sm">
              {stats.total > 0
                ? `Tienes ${stats.confirmadas} reservas confirmadas (${tasaOcupacion}% de tasa de ocupación). ${tasaOcupacion >= 70 ? '¡Excelente rendimiento!' : 'Considera promocionar más tu negocio.'}`
                : 'Aún no tienes reservas registradas. ¡Comienza a recibir clientes!'
              }
            </p>
            <button className="bg-white/20 backdrop-blur-md px-6 py-2.5 rounded-full text-sm font-bold border border-white/30 hover:bg-white/30 transition-all">
              Ver tendencias
            </button>
          </div>
          <div className="hidden sm:block opacity-20">
            <MoveUpRight className="w-40 h-40" />
          </div>
        </motion.div>
        <motion.div whileHover={{ scale: 1.01 }}
          className="bg-[var(--color-tertiary-container)] p-8 rounded-2xl text-[var(--color-on-surface)] flex flex-col justify-between">
          <div>
            <Star className="w-6 h-6 text-[var(--color-tertiary)] mb-4 fill-[var(--color-tertiary)]" />
            <h3 className="font-bold text-xl">Tasa de completadas</h3>
          </div>
          <div>
            <p className="text-4xl font-black tracking-tight text-[var(--color-on-surface)]">
              {stats.total > 0 ? `${Math.round((stats.completadas / stats.total) * 100)}%` : '—'}
            </p>
            <p className="text-sm opacity-70 font-medium">Reservas completadas exitosamente</p>
          </div>
        </motion.div>
      </section>

      {/* Modal reporte — fuera de la tabla */}
      {reservaReporte && (
        <ModalReporteCliente reserva={reservaReporte} onCerrar={() => setReservaReporte(null)} />
      )}
    </div>
  );
}