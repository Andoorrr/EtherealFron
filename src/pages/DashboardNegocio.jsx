// src/pages/DashboardNegocio.jsx
import { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard, Home, CalendarDays, BarChart3, Wallet,
  Headphones, PlusCircle, LogOut, Edit3, ChevronDown, TrendingUp, Calendar,
  Menu, X, RefreshCw, MessageCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { miNegocioAPI } from '../api/negocios';
import { reservasDelNegocioAPI } from '../api/reservas';
import Finanzas from '../components/Finanzas';
import ReservasPanel from '../components/ReservasPanel';
import Estadisticas from '../components/Estadisticas';
import MiNegocio from '../components/MiNegocio';
import AnunciosWidget from '../components/AnunciosWidget';
import ErrorConexion from '../components/ErrorConexion';
import ChatInbox from '../components/ChatInbox';
import { usePageTitle } from '../hooks/usePageTitle';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Resumen',      tab: 'resumen'   },
  { icon: Home,            label: 'Mi Negocio',   tab: 'negocio'   },
  { icon: CalendarDays,    label: 'Reservas',     tab: 'reservas'  },
  { icon: BarChart3,       label: 'Estadísticas', tab: 'stats'     },
  { icon: Wallet,          label: 'Finanzas',     tab: 'finanzas'  },
  { icon: MessageCircle,   label: 'Mensajes',     tab: 'mensajes'  },
  { icon: Headphones,      label: 'Soporte',      tab: 'soporte'   },
];

const ESTADOS = ['Todos', 'confirmada', 'pendiente', 'cancelada', 'completada'];

// ── Sidebar ───────────────────────────────────────────────────
function Sidebar({ negocio, tabActiva, setTab, onLogout, abierto, onCerrar }) {
  const navigate = useNavigate();
  return (
    <>
      {abierto && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden" onClick={onCerrar} />
      )}
      <aside className={`fixed left-0 top-0 h-screen w-72 bg-[var(--color-surface)] flex flex-col py-8 border-r border-[var(--color-outline-variant)] overflow-y-auto z-50 transition-transform duration-300 ${
        abierto ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="px-8 mb-10">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {negocio?.nombre?.[0]?.toUpperCase() ?? 'B'}
              </div>
              <h1 className="text-base font-bold tracking-tight text-[var(--color-primary)] leading-tight">
                Ethereal Concierge
              </h1>
            </div>
            <button onClick={onCerrar} className="lg:hidden p-1 hover:bg-[var(--color-surface-container-low)] rounded-full">
              <X size={16} className="text-[var(--color-secondary)]" />
            </button>
          </div>
          <p className="text-xs text-[var(--color-secondary)] font-medium mt-1 ml-1">Business Suite</p>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {NAV_ITEMS.map(item => (
            <button key={item.tab} onClick={() => { setTab(item.tab); onCerrar(); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-full transition-all text-sm font-medium ${
                tabActiva === item.tab
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)]'
              }`}>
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
    </>
  );
}

// ── Stats ─────────────────────────────────────────────────────
function DashboardStats({ stats, cargando }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
      <div className="bg-[var(--color-surface-container-lowest)] p-6 md:p-8 rounded-2xl shadow-sm border border-[var(--color-outline-variant)] relative overflow-hidden group">
        <div className="relative z-10">
          <p className="text-sm font-medium text-[var(--color-secondary)] mb-1">Total Reservas</p>
          <h4 className="text-3xl font-bold text-[var(--color-primary)]">{cargando ? '—' : stats.total}</h4>
          <p className="text-xs text-[var(--color-primary)] mt-4 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> {cargando ? '...' : `${stats.canceladas} canceladas`}
          </p>
        </div>
        <div className="absolute right-[-10%] bottom-[-10%] opacity-5 group-hover:opacity-10 transition-opacity">
          <TrendingUp className="w-32 h-32" />
        </div>
      </div>
      <div className="bg-[var(--color-surface-container-lowest)] p-6 md:p-8 rounded-2xl shadow-sm border border-[var(--color-outline-variant)] relative overflow-hidden group">
        <div className="relative z-10">
          <p className="text-sm font-medium text-[var(--color-secondary)] mb-1">Confirmadas</p>
          <h4 className="text-3xl font-bold text-[var(--color-secondary)]">{cargando ? '—' : stats.confirmadas}</h4>
          <p className="text-xs text-[var(--color-secondary)] mt-4 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> {cargando ? '...' : `de ${stats.total} totales`}
          </p>
        </div>
        <div className="absolute right-[-10%] bottom-[-10%] opacity-5 group-hover:opacity-10 transition-opacity">
          <Calendar className="w-32 h-32" />
        </div>
      </div>
      <div className="bg-[var(--color-surface-container-lowest)] p-6 md:p-8 rounded-2xl shadow-sm border border-[var(--color-outline-variant)] relative overflow-hidden group">
        <div className="relative z-10">
          <p className="text-sm font-medium text-[var(--color-secondary)] mb-1">Tasa de ocupación</p>
          <h4 className="text-3xl font-bold text-[var(--color-tertiary)]">{cargando ? '—' : `${stats.ocupacion}%`}</h4>
          <div className="w-full bg-[var(--color-tertiary-container)] h-1.5 rounded-full mt-5 overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${cargando ? 0 : stats.ocupacion}%` }}
              transition={{ duration: 1 }} className="bg-[var(--color-tertiary)] h-full rounded-full" />
          </div>
        </div>
        <div className="absolute right-[-10%] bottom-[-10%] opacity-5 group-hover:opacity-10 transition-opacity">
          <BarChart3 className="w-32 h-32" />
        </div>
      </div>
    </div>
  );
}

// ── Booking Trends ────────────────────────────────────────────
function BookingTrends({ reservas }) {
  const data = useMemo(() => {
    const dias = Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      return {
        name: d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }),
        fecha: d.toISOString().split('T')[0],
        value: 0,
      };
    });
    reservas.forEach(r => {
      const fechaStr = (r.fechaInicio || r.fecha || '').toString().split('T')[0];
      const slot = dias.find(d => d.fecha === fechaStr);
      if (slot) slot.value += 1;
    });
    return dias;
  }, [reservas]);

  return (
    <div className="bg-[var(--color-surface-container-lowest)] p-6 md:p-8 rounded-2xl shadow-sm border border-[var(--color-outline-variant)]">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h5 className="text-lg md:text-xl font-bold">Tendencia de reservas</h5>
          <p className="text-sm text-[var(--color-secondary)]">Últimos 14 días</p>
        </div>
      </div>
      <div className="h-[220px] md:h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" axisLine={false} tickLine={false}
              tick={{ fill: 'var(--color-secondary)', fontSize: 10, fontWeight: 600 }} interval={1} />
            <Tooltip cursor={{ fill: 'transparent' }}
              contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: 12 }} />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={i === Math.floor(data.length / 2) ? 'var(--color-primary)' : 'var(--color-primary-container)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ── Property List ─────────────────────────────────────────────
function PropertyList({ negocio }) {
  if (!negocio) return null;
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h5 className="text-lg md:text-xl font-bold">Tu negocio</h5>
        <button className="text-[var(--color-primary)] text-sm font-bold hover:underline">Ver detalle</button>
      </div>
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} whileHover={{ x: 4 }}
        className="flex items-center gap-4 bg-[var(--color-surface-container-lowest)] p-4 rounded-2xl border border-[var(--color-outline-variant)]">
        <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl bg-gradient-to-br from-[var(--color-primary-container)] to-[var(--color-tertiary-container)] flex items-center justify-center flex-shrink-0">
          <Home className="w-7 h-7 text-[var(--color-primary)]" />
        </div>
        <div className="flex-1 min-w-0">
          <h6 className="font-semibold text-sm text-[var(--color-on-surface)] truncate">{negocio.nombre}</h6>
          <p className="text-xs text-[var(--color-secondary)] capitalize">{negocio.activo ? 'Activo' : 'Inactivo'} · {negocio.categoria}</p>
        </div>
        <button className="text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors flex-shrink-0">
          <Edit3 className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
}

// ── Tabla resumen ─────────────────────────────────────────────
function ReservationsTable({ reservas, cargando, filtroEstado, setFiltroEstado, onGestionar }) {
  const statusStyle = {
    confirmada: 'bg-[var(--color-primary-container)] text-[var(--color-primary)]',
    pendiente:  'bg-[var(--color-tertiary-container)] text-[var(--color-tertiary)]',
    cancelada:  'bg-red-100 text-red-600',
    completada: 'bg-[var(--color-secondary-container)] text-[var(--color-secondary)]',
  };

  const formatFecha = (r) => {
    const raw = r.fechaInicio || r.fecha;
    if (!raw || isNaN(new Date(raw))) return '—';
    const fecha = new Date(raw).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
    const horario = r.horaInicio ? ` · ${r.horaInicio}–${r.horaFin}` : '';
    return `${fecha}${horario}`;
  };

  return (
    <section className="bg-[var(--color-surface-container-lowest)] rounded-2xl shadow-sm overflow-hidden border border-[var(--color-outline-variant)]">
      <div className="p-5 md:p-8 border-b border-[var(--color-outline-variant)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h5 className="text-lg md:text-xl font-bold">Reservas recientes</h5>
        <div className="flex gap-2 flex-wrap">
          {ESTADOS.map(e => (
            <button key={e} onClick={() => setFiltroEstado(e)}
              className={`px-3 py-1.5 text-xs font-bold rounded-full capitalize transition-all ${
                filtroEstado === e
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-secondary-container)] text-[var(--color-secondary)] hover:bg-[var(--color-primary-container)] hover:text-[var(--color-primary)]'
              }`}>
              {e}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        {cargando ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : reservas.length === 0 ? (
          <div className="py-16 text-center text-[var(--color-secondary)]">
            <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p className="font-medium">No hay reservas con ese filtro.</p>
          </div>
        ) : (
          <table className="w-full text-left min-w-[600px]">
            <thead>
              <tr className="bg-[var(--color-surface)]/50">
                <th className="px-5 py-4 text-xs font-bold uppercase tracking-widest text-[var(--color-secondary)]">Cliente</th>
                <th className="px-5 py-4 text-xs font-bold uppercase tracking-widest text-[var(--color-secondary)]">Fecha</th>
                <th className="px-5 py-4 text-xs font-bold uppercase tracking-widest text-[var(--color-secondary)]">Local</th>
                <th className="px-5 py-4 text-xs font-bold uppercase tracking-widest text-[var(--color-secondary)]">Estado</th>
                <th className="px-5 py-4 text-xs font-bold uppercase tracking-widest text-[var(--color-secondary)] text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-outline-variant)]">
              {reservas.slice(0, 5).map((r, idx) => (
                <motion.tr key={r._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="hover:bg-[var(--color-surface)]/30 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(r.cliente?.nombre ?? 'U')}&background=a1f2d9&color=0f6b58&bold=true`}
                        className="w-8 h-8 rounded-full flex-shrink-0" alt="" />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-[var(--color-on-surface)] truncate">{r.cliente?.nombre ?? '—'}</p>
                        <p className="text-xs text-[var(--color-secondary)] truncate">{r.cliente?.correo ?? ''}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-[var(--color-secondary)] whitespace-nowrap">{formatFecha(r)}</td>
                  <td className="px-5 py-4 text-sm font-medium text-[var(--color-on-surface)] truncate max-w-[140px]">
                    {r.local?.nombre || r.negocio?.nombre || '—'}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${statusStyle[r.estado] ?? 'bg-gray-100 text-gray-500'}`}>
                      {r.estado}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={onGestionar}
                      className="text-[var(--color-primary)] font-bold text-xs hover:underline whitespace-nowrap">
                      Ver todas →
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="p-5 border-t border-[var(--color-outline-variant)] text-center">
        <button onClick={onGestionar}
          className="text-[var(--color-secondary)] font-bold text-xs flex items-center justify-center gap-2 mx-auto hover:text-[var(--color-primary)] transition-colors">
          Ver todas las reservas <ChevronDown className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

// ── Página principal ──────────────────────────────────────────
export default function DashboardNegocio() {
  const { logout } = useAuth();
  const navigate   = useNavigate();

  const TITULOS = {
    resumen:  'Panel de Negocios',
    negocio:  'Mi Negocio',
    reservas: 'Reservas',
    stats:    'Estadísticas',
    finanzas: 'Finanzas',
    mensajes: 'Mensajes',
    soporte:  'Soporte',
  };

  const [tabActiva, setTabRaw]              = useState('resumen');
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const [negocio, setNegocio]               = useState(null);
  const [reservas, setReservas]             = useState([]);
  const [cargando, setCargando]             = useState(true);
  const [error, setError]                   = useState(false);
  const [filtroEstado, setFiltroEstado]     = useState('Todos');

  usePageTitle(TITULOS[tabActiva] ?? 'Panel de Negocios', 'Gestiona tu negocio en Ethereal Concierge.');

  const cargarDatos = async () => {
    setCargando(true); setError(false);
    try {
      const [n, r] = await Promise.all([miNegocioAPI(), reservasDelNegocioAPI()]);
      setNegocio(n);
      setReservas(r);
    } catch (err) { console.error(err); setError(true); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargarDatos(); }, []);

  const setTab = (tab) => {
    setTabRaw(tab);
    if (tab === 'resumen') cargarDatos();
  };

  const stats = useMemo(() => {
    const total       = reservas.length;
    const confirmadas = reservas.filter(r => r.estado === 'confirmada').length;
    const canceladas  = reservas.filter(r => r.estado === 'cancelada').length;
    const completadas = reservas.filter(r => r.estado === 'completada').length;
    const pendientes  = reservas.filter(r => r.estado === 'pendiente').length;
    const ocupacion   = total > 0 ? Math.round(((confirmadas + completadas) / total) * 100) : 0;
    return { total, confirmadas, canceladas, completadas, pendientes, ocupacion };
  }, [reservas]);

  const reservasFiltradas = useMemo(() =>
    filtroEstado === 'Todos' ? reservas : reservas.filter(r => r.estado === filtroEstado),
    [reservas, filtroEstado]
  );

  return (
    <div className="flex min-h-screen bg-[var(--color-surface)]">
      <Sidebar
        negocio={negocio} tabActiva={tabActiva} setTab={setTab}
        onLogout={() => { logout(); navigate('/'); }}
        abierto={sidebarAbierto} onCerrar={() => setSidebarAbierto(false)}
      />

      <div className="flex-1 lg:ml-72 min-w-0">
        {/* Topbar — mismo estilo que AdminPanel */}
        <header className="fixed top-0 left-0 right-0 lg:left-72 z-40 bg-[var(--color-surface)]/80 backdrop-blur-lg border-b border-[var(--color-outline-variant)] px-4 md:px-8 py-4 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarAbierto(true)}
              className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full bg-[var(--color-primary)] text-white shadow-md hover:opacity-90 transition-all">
              <Menu size={20} />
            </button>
            <h2 className="font-bold text-[var(--color-secondary)] text-sm">
              {TITULOS[tabActiva]}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={cargarDatos} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[var(--color-surface-container-low)] transition-colors text-[var(--color-secondary)]">
              <RefreshCw size={16} />
            </button>
            <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {negocio?.nombre?.[0]?.toUpperCase() ?? 'N'}
            </div>
            <span className="hidden sm:block text-sm font-medium text-[var(--color-secondary)] truncate max-w-[120px]">
              {negocio?.nombre}
            </span>
          </div>
        </header>

        <div className="pt-32 p-4 md:p-8 lg:p-20 space-y-6 md:space-y-10">

          {tabActiva === 'resumen' && (
            <>
              {error ? (
                <ErrorConexion onReintentar={cargarDatos} />
              ) : (
                <>
                  <section>
                    <motion.h3 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                      className="text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--color-on-surface)]">
                      {cargando ? 'Cargando...' : negocio?.nombre ?? 'Panel de Negocios'}
                    </motion.h3>
                    <p className="text-[var(--color-secondary)] mt-2 text-base md:text-lg capitalize">
                      {negocio ? `${negocio.categoria} · Slots de ${negocio.duracionSlot} min` : ''}
                    </p>
                  </section>
                  <AnunciosWidget />
                  <DashboardStats stats={stats} cargando={cargando} />
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
                    <div className="lg:col-span-8"><BookingTrends reservas={reservas} /></div>
                    <div className="lg:col-span-4"><PropertyList negocio={negocio} /></div>
                  </div>
                  <ReservationsTable
                    reservas={reservasFiltradas} cargando={cargando}
                    filtroEstado={filtroEstado} setFiltroEstado={setFiltroEstado}
                    onGestionar={() => setTab('reservas')}
                  />
                </>
              )}
            </>
          )}

          {tabActiva === 'reservas'  && <ReservasPanel />}
          {tabActiva === 'finanzas'  && <Finanzas />}
          {tabActiva === 'negocio'   && <MiNegocio />}
          {tabActiva === 'stats'     && <Estadisticas />}
          {tabActiva === 'mensajes'  && <ChatInbox negocioId={negocio?._id} />}

          {tabActiva === 'soporte' && (
            <div className="text-center py-20 text-[var(--color-secondary)]">
              <Headphones className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium text-lg">Soporte disponible próximamente.</p>
              <p className="text-sm mt-2">Escríbenos a soporte@ethereal.com</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}