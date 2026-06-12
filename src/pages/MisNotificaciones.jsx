// src/pages/MisNotificaciones.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell, CalendarDays, CheckCircle2, XCircle, Megaphone,
  AlertTriangle, Info, ShieldAlert, CheckCheck, Trash2,
  Loader2, ChevronRight, User, LogOut, Filter
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const TIPO_CONFIG = {
  nueva_reserva:       { icon: CalendarDays,  color: 'text-[var(--color-primary)]',   bg: 'bg-[var(--color-primary-container)]',   label: 'Reserva'     },
  reserva_confirmada:  { icon: CheckCircle2,  color: 'text-emerald-600',              bg: 'bg-emerald-100',                        label: 'Confirmada'  },
  reserva_cancelada:   { icon: XCircle,       color: 'text-red-500',                  bg: 'bg-red-100',                            label: 'Cancelada'   },
  reserva_completada:  { icon: CheckCircle2,  color: 'text-[var(--color-secondary)]', bg: 'bg-gray-100',                           label: 'Completada'  },
  anuncio:             { icon: Megaphone,     color: 'text-amber-600',                bg: 'bg-amber-100',                          label: 'Anuncio'     },
  reporte:             { icon: ShieldAlert,   color: 'text-orange-500',               bg: 'bg-orange-100',                         label: 'Reporte'     },
  sistema:             { icon: Info,          color: 'text-blue-500',                 bg: 'bg-blue-100',                           label: 'Sistema'     },
};

const FILTROS = [
  { id: 'todas',    label: 'Todas'      },
  { id: 'no_leidas',label: 'No leídas' },
  { id: 'reserva',  label: 'Reservas'  },
  { id: 'sistema',  label: 'Sistema'   },
  { id: 'anuncio',  label: 'Anuncios'  },
];

function tiempoRelativo(fecha) {
  const diff = (Date.now() - new Date(fecha)) / 1000;
  if (diff < 60)     return 'Ahora mismo';
  if (diff < 3600)   return `Hace ${Math.floor(diff/60)} min`;
  if (diff < 86400)  return `Hace ${Math.floor(diff/3600)} h`;
  if (diff < 604800) return `Hace ${Math.floor(diff/86400)} día${Math.floor(diff/86400) !== 1 ? 's' : ''}`;
  return new Date(fecha).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function MisNotificaciones() {
  const { logout } = useAuth();
  const navigate   = useNavigate();

  const [notifs, setNotifs]         = useState([]);
  const [cargando, setCargando]     = useState(true);
  const [filtro, setFiltro]         = useState('todas');
  const [noLeidas, setNoLeidas]     = useState(0);

  const cargar = async () => {
    try {
      const { data } = await api.get('/notificaciones');
      setNotifs(data.notificaciones || []);
      setNoLeidas(data.noLeidas || 0);
    } catch(e) { console.error(e); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);

  const marcarLeida = async (id, link) => {
    await api.patch(`/notificaciones/${id}/leer`);
    setNotifs(prev => prev.map(n => n._id === id ? { ...n, leida: true } : n));
    setNoLeidas(prev => Math.max(0, prev - 1));
    if (link) navigate(link);
  };

  const marcarTodas = async () => {
    await api.patch('/notificaciones/leer-todas');
    setNotifs(prev => prev.map(n => ({ ...n, leida: true })));
    setNoLeidas(0);
  };

  const eliminar = async (id, e) => {
    e.stopPropagation();
    const eliminada = notifs.find(n => n._id === id);
    if (eliminada && !eliminada.leida) setNoLeidas(prev => Math.max(0, prev - 1));
    await api.delete(`/notificaciones/${id}`);
    setNotifs(prev => prev.filter(n => n._id !== id));
  };

  const filtradas = notifs.filter(n => {
    if (filtro === 'todas')     return true;
    if (filtro === 'no_leidas') return !n.leida;
    if (filtro === 'reserva')   return n.tipo.startsWith('reserva') || n.tipo === 'nueva_reserva';
    return n.tipo === filtro;
  });

  const SIDEBAR_LINKS = [
    { to: '/mi-cuenta',      label: 'Mis Reservas', icon: CalendarDays },
    { to: '/mis-tickets',    label: 'Mis Tickets',  icon: ShieldAlert  },
    { to: '/perfil',         label: 'Mi Perfil',    icon: User         },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <Navbar />

      <main className="pt-28 pb-20 px-6 max-w-7xl mx-auto flex flex-col md:flex-row gap-12">

        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-64 flex-shrink-0 gap-6">
          <div className="px-2">
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--color-on-surface)]">
              Notificaciones
            </h2>
            <p className="text-sm text-[var(--color-secondary)] mt-1">
              {noLeidas > 0 ? `${noLeidas} sin leer` : 'Todo al día'}
            </p>
          </div>

          {/* Filtros */}
          <nav className="flex flex-col gap-1">
            {FILTROS.map(f => {
              const count = f.id === 'todas'     ? notifs.length
                          : f.id === 'no_leidas' ? notifs.filter(n => !n.leida).length
                          : f.id === 'reserva'   ? notifs.filter(n => n.tipo.startsWith('reserva') || n.tipo === 'nueva_reserva').length
                          : notifs.filter(n => n.tipo === f.id).length;
              return (
                <button key={f.id} onClick={() => setFiltro(f.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    filtro === f.id
                      ? 'bg-[var(--color-surface-container-low)] text-[var(--color-primary)] font-bold'
                      : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)]'
                  }`}>
                  <span>{f.label}</span>
                  {count > 0 && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      filtro === f.id ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface-container-high)] text-[var(--color-secondary)]'
                    }`}>{count}</span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Links y logout */}
          <div className="mt-2 space-y-1 border-t border-[var(--color-outline-variant)] pt-4">
            {SIDEBAR_LINKS.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all">
                <Icon size={16} /> {label}
              </Link>
            ))}
            <button onClick={() => { logout(); navigate('/login'); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-secondary)] hover:bg-red-50 hover:text-red-500 transition-all">
              <LogOut size={16} /> Cerrar sesión
            </button>
          </div>
        </aside>

        {/* Contenido */}
        <div className="flex-1 min-w-0">

          {/* Header */}
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-[var(--color-on-surface)]">
                {FILTROS.find(f => f.id === filtro)?.label ?? 'Todas'}
              </h1>
              <p className="text-[var(--color-secondary)] mt-1">{filtradas.length} notificación(es)</p>
            </div>
            {noLeidas > 0 && (
              <button onClick={marcarTodas}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-[var(--color-outline-variant)] text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all">
                <CheckCheck size={15} /> Marcar todas como leídas
              </button>
            )}
          </div>

          {/* Lista */}
          {cargando ? (
            <div className="flex justify-center py-20">
              <Loader2 size={32} className="animate-spin text-[var(--color-primary)]" />
            </div>
          ) : filtradas.length === 0 ? (
            <div className="text-center py-24">
              <div className="w-20 h-20 bg-[var(--color-surface-container-low)] rounded-full flex items-center justify-center mx-auto mb-6">
                <Bell size={36} className="text-[var(--color-secondary)] opacity-30" />
              </div>
              <h3 className="text-xl font-bold text-[var(--color-on-surface)] mb-2">Sin notificaciones</h3>
              <p className="text-[var(--color-secondary)] text-sm">
                {filtro === 'no_leidas' ? 'Has leído todas tus notificaciones. ¡Al día!' : 'No hay notificaciones en esta categoría.'}
              </p>
            </div>
          ) : (
            <motion.div layout className="space-y-3">
              <AnimatePresence mode="popLayout">
                {filtradas.map(n => {
                  const cfg  = TIPO_CONFIG[n.tipo] ?? TIPO_CONFIG.sistema;
                  const Icon = cfg.icon;
                  return (
                    <motion.div key={n._id} layout
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                      onClick={() => marcarLeida(n._id, n.link)}
                      className={`flex items-start gap-4 p-5 rounded-2xl border transition-all cursor-pointer group relative ${
                        !n.leida
                          ? 'bg-[var(--color-primary-container)]/10 border-[var(--color-primary-container)] hover:bg-[var(--color-primary-container)]/20'
                          : 'bg-[var(--color-surface-container-lowest)] border-[var(--color-outline-variant)] hover:bg-[var(--color-surface-container-low)]'
                      }`}>

                      {/* Borde izquierdo no leída */}
                      {!n.leida && (
                        <div className="absolute left-0 top-3 bottom-3 w-1 bg-[var(--color-primary)] rounded-r-full" />
                      )}

                      {/* Ícono */}
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                        <Icon size={20} className={cfg.color} />
                      </div>

                      {/* Contenido */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className={`text-sm text-[var(--color-on-surface)] ${!n.leida ? 'font-bold' : 'font-semibold'}`}>
                              {n.titulo}
                            </p>
                            {!n.leida && (
                              <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] flex-shrink-0" />
                            )}
                          </div>
                          <span className="text-xs text-[var(--color-secondary)] flex-shrink-0 whitespace-nowrap">
                            {tiempoRelativo(n.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-[var(--color-secondary)] leading-relaxed">{n.mensaje}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                            {cfg.label}
                          </span>
                          {n.link && (
                            <span className="text-xs text-[var(--color-primary)] font-semibold flex items-center gap-1">
                              Ver detalle <ChevronRight size={12} />
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Eliminar */}
                      <button onClick={(e) => eliminar(n._id, e)}
                        className="opacity-0 group-hover:opacity-100 p-2 text-[var(--color-secondary)] hover:text-red-500 hover:bg-red-50 rounded-full transition-all flex-shrink-0">
                        <Trash2 size={15} />
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}