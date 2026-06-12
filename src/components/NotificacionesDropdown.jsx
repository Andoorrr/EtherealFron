// src/components/NotificacionesDropdown.jsx
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell, CalendarDays, CheckCircle2, XCircle, Megaphone,
  AlertTriangle, Info, MessageCircle, Sparkles, ShieldAlert, X, CheckCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const getIcon = (tipo) => {
  switch (tipo) {
    case 'nueva_reserva':      return <CalendarDays className="w-5 h-5" />;
    case 'reserva_confirmada': return <CheckCircle2 className="w-5 h-5" />;
    case 'reserva_cancelada':  return <XCircle className="w-5 h-5" />;
    case 'reserva_completada': return <CheckCircle2 className="w-5 h-5" />;
    case 'anuncio':            return <Megaphone className="w-5 h-5" />;
    case 'reporte':            return <ShieldAlert className="w-5 h-5" />;
    default:                   return <Info className="w-5 h-5" />;
  }
};

const getColors = (tipo) => {
  switch (tipo) {
    case 'nueva_reserva':      return 'bg-[var(--color-primary-container)] text-[var(--color-primary)]';
    case 'reserva_confirmada': return 'bg-[var(--color-secondary-container)] text-[var(--color-secondary)]';
    case 'reserva_cancelada':  return 'bg-red-100 text-red-500';
    case 'reserva_completada': return 'bg-gray-100 text-gray-500';
    case 'anuncio':            return 'bg-[var(--color-tertiary-container)] text-[var(--color-tertiary)]';
    case 'reporte':            return 'bg-orange-100 text-orange-500';
    default:                   return 'bg-[var(--color-surface-container-high)] text-[var(--color-secondary)]';
  }
};

const getBorderColor = (tipo) => {
  switch (tipo) {
    case 'nueva_reserva':      return 'bg-[var(--color-primary)]';
    case 'reserva_confirmada': return 'bg-[var(--color-secondary)]';
    case 'reserva_cancelada':  return 'bg-red-400';
    case 'anuncio':            return 'bg-[var(--color-tertiary)]';
    default:                   return 'bg-transparent';
  }
};

function tiempoRelativo(fecha) {
  const diff = (Date.now() - new Date(fecha)) / 1000;
  if (diff < 60)    return 'Ahora mismo';
  if (diff < 3600)  return `Hace ${Math.floor(diff/60)} min`;
  if (diff < 86400) return `Hace ${Math.floor(diff/3600)} h`;
  if (diff < 172800) return 'Ayer';
  return new Date(fecha).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
}

// ── Item de notificación ──────────────────────────────────────
function NotificacionItem({ notif, onEliminar, onClick }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      onClick={onClick}
      className={`relative flex gap-3 sm:gap-4 px-4 sm:px-6 py-4 sm:py-5 transition-colors hover:bg-white/40 group cursor-pointer border-b border-[var(--color-outline-variant)]/20 ${
        !notif.leida ? 'bg-white/20' : ''
      }`}
    >
      {/* Borde izquierdo si no leída */}
      {!notif.leida && (
        <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-r-full ${getBorderColor(notif.tipo)}`} />
      )}

      {/* Ícono */}
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${getColors(notif.tipo)}`}>
        {getIcon(notif.tipo)}
      </div>

      {/* Contenido */}
      <div className="flex-1 space-y-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className={`text-[var(--color-on-surface)] text-sm truncate ${!notif.leida ? 'font-bold' : 'font-semibold'}`}>
            {notif.titulo}
          </h3>
          <span className="text-[10px] font-medium text-[var(--color-secondary)] flex-shrink-0">
            {tiempoRelativo(notif.createdAt)}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-[var(--color-secondary)] line-clamp-2">
          {notif.mensaje}
        </p>
        {!notif.leida && (
          <div className={`mt-1.5 h-2 w-2 rounded-full ${getBorderColor(notif.tipo)}`} />
        )}
      </div>

      {/* Botón eliminar */}
      <button
        onClick={(e) => { e.stopPropagation(); onEliminar(); }}
        className="absolute top-4 right-2 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-[var(--color-secondary)]/40 hover:text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container-low)]"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

// ── Dropdown principal ────────────────────────────────────────
export default function NotificacionesDropdown() {
  const navigate = useNavigate();
  const [abierto, setAbierto]   = useState(false);
  const [notifs, setNotifs]     = useState([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [cargando, setCargando] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const cargar = async () => {
    setCargando(true);
    try {
      const { data } = await api.get('/notificaciones');
      setNotifs(data.notificaciones || []);
      setNoLeidas(data.noLeidas || 0);
    } catch {}
    finally { setCargando(false); }
  };

  // Polling badge cada 30s
  useEffect(() => {
    const poll = async () => {
      try {
        const { data } = await api.get('/notificaciones');
        setNoLeidas(data.noLeidas || 0);
        if (!abierto) setNotifs(data.notificaciones || []);
      } catch {}
    };
    poll();
    const interval = setInterval(poll, 30000);
    return () => clearInterval(interval);
  }, [abierto]);

  const toggle = () => { setAbierto(a => !a); if (!abierto) cargar(); };

  const marcarLeida = async (id, link) => {
    await api.patch(`/notificaciones/${id}/leer`);
    setNotifs(prev => prev.map(n => n._id === id ? { ...n, leida: true } : n));
    setNoLeidas(prev => Math.max(0, prev - 1));
    if (link) { setAbierto(false); navigate(link); }
  };

  const marcarTodas = async () => {
    await api.patch('/notificaciones/leer-todas');
    setNotifs(prev => prev.map(n => ({ ...n, leida: true })));
    setNoLeidas(0);
  };

  const eliminar = async (id) => {
    await api.delete(`/notificaciones/${id}`);
    const eliminada = notifs.find(n => n._id === id);
    if (eliminada && !eliminada.leida) setNoLeidas(prev => Math.max(0, prev - 1));
    setNotifs(prev => prev.filter(n => n._id !== id));
  };

  return (
    <div ref={ref} className="relative">
      {/* Botón campana */}
      <button onClick={toggle}
        className="relative p-2 text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors">
        <Bell size={20} />
        <AnimatePresence>
          {noLeidas > 0 && (
            <motion.span key="badge"
              initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
              className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center">
              {noLeidas > 9 ? '9+' : noLeidas}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Panel */}
      <AnimatePresence>
        {abierto && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed sm:absolute left-2 right-2 sm:left-auto sm:right-0 top-20 sm:top-12 sm:w-96 max-w-[calc(100vw-1rem)] overflow-hidden rounded-2xl bg-[var(--color-surface-container-lowest)] shadow-[0_20px_60px_rgba(42,52,51,0.14)] border border-[var(--color-outline-variant)]/30 z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-[var(--color-outline-variant)]/20">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--color-on-surface)]">
                Notificaciones
                {noLeidas > 0 && (
                  <span className="ml-2 text-xs bg-[var(--color-primary-container)] text-[var(--color-primary)] font-black px-2 py-0.5 rounded-full">
                    {noLeidas}
                  </span>
                )}
              </h2>
              {noLeidas > 0 && (
                <button onClick={marcarTodas}
                  className="text-xs sm:text-sm font-semibold text-[var(--color-primary)] hover:opacity-80 transition-opacity flex items-center gap-1 flex-shrink-0">
                  <CheckCheck size={14} /> <span className="hidden sm:inline">Marcar todas</span><span className="sm:hidden">Todas</span>
                </button>
              )}
            </div>

            {/* Lista */}
            <div className="max-h-[420px] overflow-y-auto">
              {cargando ? (
                <div className="py-12 flex justify-center">
                  <div className="w-6 h-6 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : notifs.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="py-14 text-center text-[var(--color-secondary)]/60">
                  <Bell size={36} className="mx-auto mb-3 opacity-20" />
                  <p className="text-sm font-medium">Sin notificaciones</p>
                </motion.div>
              ) : (
                <AnimatePresence mode="popLayout" initial={false}>
                  {notifs.map(n => (
                    <NotificacionItem
                      key={n._id}
                      notif={n}
                      onClick={() => marcarLeida(n._id, n.link)}
                      onEliminar={() => eliminar(n._id)}
                    />
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {notifs.length > 0 && (
              <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-[var(--color-outline-variant)]/20">
                <button onClick={() => { setAbierto(false); navigate('/mis-notificaciones'); }}
                  className="w-full rounded-full bg-[var(--color-primary)] py-2.5 sm:py-3 px-4 text-center text-white text-sm font-bold tracking-tight transition-transform active:scale-95 shadow-sm hover:opacity-90">
                  Ver todas las notificaciones
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}