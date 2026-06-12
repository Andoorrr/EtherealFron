// src/pages/AdminPanel.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard, Building2, Users, CalendarDays, BarChart3,
  AlertTriangle, Megaphone, LogOut, CheckCircle2, XCircle,
  Shield, ShieldOff, ShieldCheck, Trash2, RefreshCw,
  TrendingUp, Loader2, Search, Eye, MoreVertical,
  Star, Ban, KeyRound, Bell, Send, Plus, X, Filter, Menu,
  MessageSquare, Clock, ChevronLeft, ChevronRight, Flag, ClipboardList
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { useTicketSocket } from '../hooks/useTicketSocket';
import api from '../api/axios';
import ErrorConexion from '../components/ErrorConexion';

const NAV = [
  { id: 'dashboard',   label: 'Dashboard',      icon: LayoutDashboard },
  { id: 'negocios',    label: 'Negocios',       icon: Building2       },
  { id: 'usuarios',    label: 'Usuarios',       icon: Users           },
  { id: 'reservas',    label: 'Reservas',       icon: CalendarDays    },
  { id: 'tickets',     label: 'Tickets',        icon: MessageSquare   },
  { id: 'solicitudes', label: 'Solicitudes',    icon: ClipboardList   },
  { id: 'reportes',    label: 'Reportes',       icon: AlertTriangle   },
  { id: 'anuncios',    label: 'Comunicaciones', icon: Megaphone       },
];

const ESTADO_NEGOCIO = {
  activo:     { label: 'Activo',     color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  suspendido: { label: 'Suspendido', color: 'bg-amber-100 text-amber-700',    dot: 'bg-amber-500'   },
  baneado:    { label: 'Baneado',    color: 'bg-red-100 text-red-600',        dot: 'bg-red-500'     },
};

const ESTADO_RESERVA = {
  confirmada: 'bg-[var(--color-primary-container)] text-[var(--color-primary)]',
  pendiente:  'bg-amber-100 text-amber-700',
  cancelada:  'bg-red-100 text-red-600',
  completada: 'bg-gray-100 text-gray-500',
};

// ── Sidebar ───────────────────────────────────────────────────
function Sidebar({ tab, setTab, onLogout, abierto, onCerrar }) {
  return (
    <>
      {/* Overlay mobile */}
      {abierto && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden" onClick={onCerrar} />
      )}
      <aside className={`fixed left-0 top-0 h-screen w-64 bg-[var(--color-surface)] border-r border-[var(--color-outline-variant)] flex flex-col py-8 z-50 transition-transform duration-300 ${
        abierto ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="px-6 mb-10">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] flex items-center justify-center">
                <Shield size={16} className="text-white" />
              </div>
              <h1 className="font-bold text-[var(--color-primary)] tracking-tight">Admin Panel</h1>
            </div>
            <button onClick={onCerrar} className="lg:hidden p-1 hover:bg-[var(--color-surface-container-low)] rounded-full">
              <X size={16} className="text-[var(--color-secondary)]" />
            </button>
          </div>
          <p className="text-xs text-[var(--color-secondary)] ml-10">Ethereal Concierge</p>
        </div>
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {NAV.map(item => (
            <button key={item.id} onClick={() => { setTab(item.id); onCerrar(); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                tab === item.id
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)]'
              }`}>
              <item.icon size={18} className="flex-shrink-0" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="px-3 mt-auto">
          <button onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-secondary)] hover:bg-red-50 hover:text-red-500 transition-all">
            <LogOut size={18} /> Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}

// ── Dashboard KPI Card ────────────────────────────────────────
function KpiCard({ label, value, sub, icon: Icon, iconBg, iconColor, valueColor, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white rounded-2xl border border-[var(--color-outline-variant)] p-5 shadow-sm
        hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
          <Icon size={18} className={iconColor} />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-secondary)]">
          {label}
        </span>
      </div>
      <p className={`text-3xl font-extrabold tracking-tight leading-none ${valueColor ?? 'text-[var(--color-on-surface)]'}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-[var(--color-secondary)] mt-1.5">{sub}</p>}
    </motion.div>
  );
}

// ── Tab Dashboard ─────────────────────────────────────────────
function TabDashboard() {
  const [data, setData]         = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError]       = useState(false);

  const cargar = () => {
    setCargando(true); setError(false);
    api.get('/admin/dashboard')
      .then(r => setData(r.data.metricas))
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  };

  useEffect(() => { cargar(); }, []);

  if (cargando) return (
    <div className="flex justify-center py-20">
      <Loader2 size={32} className="animate-spin text-[var(--color-primary)]" />
    </div>
  );
  if (error) return <ErrorConexion onReintentar={cargar} />;
  if (!data)  return null;

  const fecha = new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
  const maxReservas = Math.max(...(data.negociosMasActivos?.map(n => n.totalReservas) ?? [1]), 1);
  const MEDAL = ['#f59e0b', '#94a3b8', '#b45309'];

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-on-surface)]">Dashboard</h2>
          <p className="text-sm text-[var(--color-secondary)] mt-0.5 capitalize">{fecha}</p>
        </div>
        <button
          onClick={cargar}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-outline-variant)]
            bg-white text-sm font-semibold text-[var(--color-secondary)]
            hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/40
            transition-all cursor-pointer shadow-sm"
        >
          <RefreshCw size={14} />
          Actualizar
        </button>
      </div>

      {/* ── KPI row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Negocios"
          value={data.totalNegocios}
          sub="registrados en la plataforma"
          icon={Building2}
          iconBg="bg-[var(--color-primary-container)]"
          iconColor="text-[var(--color-primary)]"
          delay={0}
        />
        <KpiCard
          label="Clientes"
          value={data.totalUsuarios}
          sub="usuarios activos"
          icon={Users}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
          delay={0.06}
        />
        <KpiCard
          label="Reservas"
          value={data.totalReservas}
          sub="total acumulado"
          icon={CalendarDays}
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
          delay={0.12}
        />
        <KpiCard
          label="Locales activos"
          value={data.totalLocales}
          sub="espacios publicados"
          icon={Building2}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
          delay={0.18}
        />
      </div>

      {/* ── Sección gráfica: Actividad de reservas ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white rounded-2xl border border-[var(--color-outline-variant)] shadow-sm overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-[var(--color-outline-variant)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-[var(--color-on-surface)] text-base">Actividad de la plataforma</h3>
            <p className="text-xs text-[var(--color-secondary)] mt-0.5">Reservas acumuladas por negocio</p>
          </div>

          {/* Resumen numérico — estilo referencia */}
          <div className="flex items-center gap-5 flex-wrap">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-extrabold text-[var(--color-primary)] tracking-tight">
                {data.totalReservas}
              </span>
              <span className="text-xs text-[var(--color-secondary)] font-medium">Reservas</span>
            </div>
            <div className="w-px h-5 bg-[var(--color-outline-variant)]" />
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-extrabold text-[var(--color-on-surface)] tracking-tight">
                {data.totalNegocios}
              </span>
              <span className="text-xs text-[var(--color-secondary)] font-medium">Negocios</span>
            </div>
            <div className="w-px h-5 bg-[var(--color-outline-variant)]" />
            <div className="flex items-baseline gap-1.5">
              <span className={`text-xl font-extrabold tracking-tight ${
                data.tasaCancelacion > 30 ? 'text-red-500' : data.tasaCancelacion > 15 ? 'text-amber-500' : 'text-emerald-600'
              }`}>
                {data.tasaCancelacion}%
              </span>
              <span className="text-xs text-[var(--color-secondary)] font-medium">Cancelación</span>
            </div>
          </div>
        </div>

        {/* Gráfica */}
        <div className="px-4 pt-5 pb-4">
          {data.negociosMasActivos?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={data.negociosMasActivos.map(n => ({
                  nombre: n.nombre.length > 14 ? n.nombre.slice(0, 13) + '…' : n.nombre,
                  nombreCompleto: n.nombre,
                  reservas: n.totalReservas,
                  categoria: n.categoria,
                }))}
                margin={{ top: 4, right: 16, left: -12, bottom: 4 }}
                barCategoryGap="35%"
              >
                <CartesianGrid vertical={false} stroke="#f0f4f3" strokeDasharray="4 0" />
                <XAxis
                  dataKey="nombre"
                  tick={{ fontSize: 11, fill: '#43627d', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#43627d' }}
                  axisLine={false}
                  tickLine={false}
                  width={30}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(15,107,88,0.05)', radius: 8 }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="bg-white border border-[var(--color-outline-variant)] rounded-xl px-3.5 py-2.5 shadow-lg text-xs">
                        <p className="font-bold text-[var(--color-on-surface)] mb-0.5">{d.nombreCompleto}</p>
                        <p className="text-[var(--color-secondary)] capitalize mb-1">{d.categoria}</p>
                        <p className="font-black text-[var(--color-primary)]">{d.reservas} reservas</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="reservas" radius={[6, 6, 0, 0]} maxBarSize={52}>
                  {data.negociosMasActivos.map((_, i) => (
                    <Cell
                      key={i}
                      fill={i === 0 ? '#0f6b58' : i === 1 ? '#1a9e7e' : '#a1f2d9'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[220px] text-[var(--color-secondary)]">
              <BarChart3 size={36} className="mb-2 opacity-20" />
              <p className="text-sm">Sin datos de actividad aún.</p>
            </div>
          )}

          {/* Leyenda de colores */}
          {data.negociosMasActivos?.length > 0 && (
            <div className="flex items-center gap-5 justify-center mt-1">
              {[
                { color: '#0f6b58', label: '1º lugar' },
                { color: '#1a9e7e', label: '2º lugar' },
                { color: '#a1f2d9', label: 'Resto'   },
              ].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: color }} />
                  <span className="text-[11px] text-[var(--color-secondary)]">{label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* ── Bento row 2: Ingresos + métricas secundarias ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Ingresos — card destacada */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-2 rounded-2xl overflow-hidden shadow-sm relative"
          style={{ background: 'linear-gradient(135deg, #0a2118 0%, #0f6b58 60%, #1db08a 100%)' }}
        >
          {/* Dot grid decorativo */}
          <div className="absolute inset-0 opacity-[0.06]"
            style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

          <div className="relative p-6 flex flex-col justify-between h-full min-h-[160px]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-white/60 mb-1">
                  Ingresos brutos
                </p>
                <p className="text-4xl font-extrabold tracking-tight text-white leading-none">
                  S/{data.ingresosBrutos?.toLocaleString('es-PE') ?? '0'}
                </p>
                <p className="text-xs text-white/50 mt-1.5">Total generado en la plataforma</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                <TrendingUp size={20} className="text-white" />
              </div>
            </div>

            {/* Comisión sub-stat */}
            <div className="flex items-center gap-6 mt-6 pt-5 border-t border-white/15">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/50 mb-0.5">
                  Comisión Ethereal (3%)
                </p>
                <p className="text-xl font-bold text-white">
                  S/{data.comisionPlataforma?.toFixed(2) ?? '0.00'}
                </p>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/50 mb-0.5">
                  Por negocio (promedio)
                </p>
                <p className="text-xl font-bold text-white">
                  S/{data.totalNegocios > 0
                    ? (data.ingresosBrutos / data.totalNegocios).toFixed(0)
                    : '0'}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Columna derecha: 2 cards rediseñadas */}
        <div className="flex flex-col gap-4">

          {/* ── Reportes pendientes ── */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.28, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 rounded-2xl shadow-sm overflow-hidden border"
            style={data.reportesPendientes > 0
              ? { background: 'linear-gradient(135deg, #78350f 0%, #b45309 100%)', borderColor: '#92400e' }
              : { background: '#ffffff', borderColor: 'rgba(169,180,178,0.2)' }
            }
          >
            {data.reportesPendientes > 0 ? (
              <div className="p-5 h-full flex flex-col justify-between relative overflow-hidden">
                {/* Número de fondo decorativo */}
                <div className="absolute -right-3 -bottom-4 text-[80px] font-black text-white/10 leading-none select-none pointer-events-none">
                  {data.reportesPendientes}
                </div>

                {/* Top row */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                        <AlertTriangle size={15} className="text-white" />
                      </div>
                      {/* Pulsing dot */}
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-yellow-300 rounded-full border-2 border-amber-700">
                        <span className="absolute inset-0 rounded-full bg-yellow-300 animate-ping opacity-75" />
                      </span>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.12em] text-white/70">
                      Reportes
                    </span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.1em] text-yellow-300 bg-white/10 px-2 py-1 rounded-full">
                    Atención
                  </span>
                </div>

                {/* Número principal */}
                <div className="mt-3">
                  <p className="text-4xl font-extrabold text-white tracking-tight leading-none">
                    {data.reportesPendientes}
                  </p>
                  <p className="text-xs text-white/60 mt-1.5">
                    {data.reportesPendientes === 1 ? 'reporte requiere revisión' : 'reportes requieren revisión'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-5 h-full flex flex-col justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                    <CheckCircle2 size={15} className="text-emerald-600" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.12em] text-[var(--color-secondary)]">
                    Reportes
                  </span>
                </div>
                <div>
                  <p className="text-4xl font-extrabold text-[var(--color-on-surface)] tracking-tight">0</p>
                  <p className="text-xs text-emerald-600 font-semibold mt-1.5">Todo en orden</p>
                </div>
              </div>
            )}
          </motion.div>

          {/* ── Tasa cancelación con gauge ── */}
          {(() => {
            const pct   = Math.min(data.tasaCancelacion ?? 0, 100);
            const nivel = pct > 30 ? 'Alta' : pct > 15 ? 'Media' : 'Baja';
            const gaugeColor  = pct > 30 ? '#ef4444' : pct > 15 ? '#f59e0b' : '#10b981';
            const labelColor  = pct > 30 ? 'text-red-500' : pct > 15 ? 'text-amber-500' : 'text-emerald-600';
            const badgeCls    = pct > 30
              ? 'bg-red-100 text-red-600 border-red-200'
              : pct > 15
                ? 'bg-amber-100 text-amber-600 border-amber-200'
                : 'bg-emerald-100 text-emerald-600 border-emerald-200';
            const r    = 30;
            const circ = 2 * Math.PI * r;
            return (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.34, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex-1 bg-white rounded-2xl border border-[var(--color-outline-variant)] shadow-sm p-5 flex items-center gap-4"
              >
                {/* Gauge SVG */}
                <div className="relative flex-shrink-0">
                  <svg width="76" height="76" viewBox="0 0 76 76">
                    {/* Track */}
                    <circle cx="38" cy="38" r={r} fill="none"
                      stroke="#f1f5f4" strokeWidth="7" strokeLinecap="round" />
                    {/* Arc */}
                    <motion.circle
                      cx="38" cy="38" r={r} fill="none"
                      stroke={gaugeColor} strokeWidth="7" strokeLinecap="round"
                      strokeDasharray={circ}
                      initial={{ strokeDashoffset: circ }}
                      animate={{ strokeDashoffset: circ - (circ * pct / 100) }}
                      transition={{ duration: 1.1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                    />
                  </svg>
                  {/* Porcentaje centrado */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className={`text-[13px] font-extrabold ${labelColor}`}>{pct}%</span>
                  </div>
                </div>

                {/* Texto */}
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] mb-1">
                    Tasa de cancelación
                  </p>
                  <span className={`inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full border ${badgeCls}`}>
                    {nivel}
                  </span>
                  <p className="text-[10px] text-[var(--color-secondary)] mt-2 leading-snug">
                    Baja &lt;15% · Media &lt;30% · Alta ≥30%
                  </p>
                </div>
              </motion.div>
            );
          })()}
        </div>
      </div>

      {/* ── Leaderboard: Negocios más activos ── */}
      {data.negociosMasActivos?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white rounded-2xl border border-[var(--color-outline-variant)] shadow-sm overflow-hidden"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-[var(--color-outline-variant)] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                <Star size={15} className="text-amber-500 fill-amber-400" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[var(--color-on-surface)]">Negocios más activos</h3>
                <p className="text-xs text-[var(--color-secondary)]">Ranking por total de reservas</p>
              </div>
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)]">
              {data.negociosMasActivos.length} negocios
            </span>
          </div>

          {/* Lista */}
          <div className="divide-y divide-[var(--color-outline-variant)]">
            {data.negociosMasActivos.map((n, i) => {
              const pct = Math.round((n.totalReservas / maxReservas) * 100);
              const medalColor = MEDAL[i] ?? '#64748b';
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.42 + i * 0.07, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="px-6 py-4 hover:bg-[var(--color-surface-container-low)]/40 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    {/* Posición */}
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black flex-shrink-0 shadow-sm"
                      style={{ background: medalColor }}
                    >
                      {i + 1}
                    </div>

                    {/* Info + barra */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <p className="font-semibold text-sm text-[var(--color-on-surface)] truncate">
                            {n.nombre}
                          </p>
                          <span className="flex-shrink-0 text-[10px] text-[var(--color-secondary)] capitalize
                            bg-[var(--color-surface-container-low)] border border-[var(--color-outline-variant)]
                            px-2 py-0.5 rounded-full">
                            {n.categoria}
                          </span>
                        </div>
                        <span className="flex-shrink-0 text-sm font-bold text-[var(--color-primary)] ml-3">
                          {n.totalReservas} reservas
                        </span>
                      </div>
                      {/* Barra de progreso */}
                      <div className="h-1.5 bg-[var(--color-surface-container-low)] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ delay: 0.5 + i * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full"
                          style={{ background: i === 0 ? '#f59e0b' : 'var(--color-primary)' }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ── Helpers visuales TabNegocios ─────────────────────────────
const AVATAR_COLORS = ['#0f6b58','#43627d','#625981','#2e7d32','#1565c0','#6a1b9a','#ad1457','#e65100'];
const negocioAvatarColor = (nombre = '') => AVATAR_COLORS[nombre.charCodeAt(0) % AVATAR_COLORS.length];
const DURACIONES_SUSPENSION = [
  { label: '1 día',      dias: 1  },
  { label: '3 días',     dias: 3  },
  { label: '7 días',     dias: 7  },
  { label: '15 días',    dias: 15 },
  { label: '30 días',    dias: 30 },
  { label: 'Fecha fija', dias: 0  },
];

// ── Tab Negocios ──────────────────────────────────────────────
function TabNegocios() {
  const PER_PAGE = 10;
  const [negocios, setNegocios]   = useState([]);
  const [cargando, setCargando]   = useState(true);
  const [busqueda, setBusqueda]   = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [pagina, setPagina]       = useState(1);
  const [modalNegocio, setModalNegocio] = useState(null);
  const [motivoInput, setMotivoInput]               = useState('');
  const [suspendidoHastaInput, setSuspendidoHastaInput] = useState('');
  const [localesModal, setLocalesModal] = useState(null);
  const [localesList, setLocalesList]   = useState([]);

  const cargar = useCallback(async () => {
    setCargando(true);
    setPagina(1);
    try {
      const r = await api.get('/admin/negocios', { params: { busqueda } });
      setNegocios(r.data.negocios);
    } catch(e) { console.error(e); }
    finally { setCargando(false); }
  }, [busqueda]);

  useEffect(() => { cargar(); }, [cargar]);

  const cambiarEstado = async (id, estado) => {
    try {
      await api.patch(`/admin/negocios/${id}/estado`, {
        estado,
        motivo: motivoInput,
        suspendidoHasta: estado === 'suspendido' && suspendidoHastaInput && suspendidoHastaInput !== '__custom__'
          ? suspendidoHastaInput : null,
      });
      setNegocios(prev => prev.map(n => n._id === id ? { ...n, estado } : n));
      setModalNegocio(null); setMotivoInput(''); setSuspendidoHastaInput('');
    } catch(e) { console.error(e); }
  };

  const toggleVerificado = async (id, actual) => {
    try {
      await api.patch(`/admin/negocios/${id}/verificar`, { verificado: !actual });
      setNegocios(prev => prev.map(n => n._id === id ? { ...n, verificado: !actual } : n));
    } catch(e) { console.error(e); }
  };

  const verLocales = async (negocio) => {
    setLocalesModal(negocio);
    const r = await api.get(`/admin/negocios/${negocio._id}/locales`);
    setLocalesList(r.data.locales);
  };

  const eliminarLocal = async (id) => {
    if (!confirm('¿Eliminar este local?')) return;
    await api.delete(`/admin/locales/${id}`);
    setLocalesList(prev => prev.filter(l => l._id !== id));
  };

  const cerrarModal = () => { setModalNegocio(null); setMotivoInput(''); setSuspendidoHastaInput(''); };

  const stats = {
    total:       negocios.length,
    activos:     negocios.filter(n => n.estado === 'activo').length,
    suspendidos: negocios.filter(n => n.estado === 'suspendido').length,
    baneados:    negocios.filter(n => n.estado === 'baneado').length,
    verificados: negocios.filter(n => n.verificado).length,
  };

  const negociosFiltrados = filtroEstado === 'todos'
    ? negocios
    : negocios.filter(n => n.estado === filtroEstado);

  const totalPaginas = Math.ceil(negociosFiltrados.length / PER_PAGE);
  const paginaActual = negociosFiltrados.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);

  const FILTROS = [
    { id: 'todos',      label: 'Todos',       count: stats.total,       dot: null             },
    { id: 'activo',     label: 'Activos',     count: stats.activos,     dot: 'bg-emerald-500' },
    { id: 'suspendido', label: 'Suspendidos', count: stats.suspendidos, dot: 'bg-amber-500'   },
    { id: 'baneado',    label: 'Baneados',    count: stats.baneados,    dot: 'bg-red-500'     },
  ];

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-on-surface)]">Negocios</h2>
          <div className="flex flex-wrap items-center gap-3 mt-1.5">
            <span className="text-sm text-[var(--color-secondary)]">{stats.total} registrados</span>
            <span className="text-[var(--color-outline-variant)]">·</span>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />{stats.activos} activos
            </span>
            {stats.suspendidos > 0 && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />{stats.suspendidos} suspendidos
              </span>
            )}
            {stats.baneados > 0 && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-red-500">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />{stats.baneados} baneados
              </span>
            )}
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)]">
              <ShieldCheck size={11} />{stats.verificados} verificados
            </span>
          </div>
        </div>

        {/* Buscador */}
        <div className="flex items-center gap-2 bg-white border border-[var(--color-outline-variant)] rounded-xl
          px-3.5 py-2.5 shadow-sm w-full sm:w-60
          focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20
          focus-within:border-[var(--color-primary)]/50 transition-all">
          <Search size={14} className="text-[var(--color-secondary)] flex-shrink-0" />
          <input
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar negocio..."
            className="bg-transparent outline-none text-sm flex-1 text-[var(--color-on-surface)]
              placeholder:text-[var(--color-secondary)]/60"
          />
          {busqueda && (
            <button onClick={() => setBusqueda('')}
              className="text-[var(--color-secondary)] hover:text-[var(--color-on-surface)] transition-colors cursor-pointer">
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* ── Filtros ── */}
      <div className="flex items-center gap-2 flex-wrap">
        {FILTROS.map(f => (
          <button
            key={f.id}
            onClick={() => { setFiltroEstado(f.id); setPagina(1); }}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold
              border transition-all duration-150 cursor-pointer ${
              filtroEstado === f.id
                ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-white shadow-sm'
                : 'bg-white border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)]'
            }`}
          >
            {f.dot && <span className={`w-1.5 h-1.5 rounded-full ${f.dot} flex-shrink-0`} />}
            {f.label}
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              filtroEstado === f.id
                ? 'bg-white/25 text-white'
                : 'bg-[var(--color-surface-container-low)] text-[var(--color-secondary)]'
            }`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* ── Tabla ── */}
      {cargando ? (
        <div className="flex justify-center py-20">
          <Loader2 size={28} className="animate-spin text-[var(--color-primary)]" />
        </div>
      ) : negociosFiltrados.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-[var(--color-outline-variant)]">
          <Building2 size={36} className="text-[var(--color-outline-variant)] mb-3" />
          <p className="text-sm font-medium text-[var(--color-secondary)]">No se encontraron negocios</p>
          {filtroEstado !== 'todos' && (
            <button onClick={() => setFiltroEstado('todos')}
              className="mt-2 text-xs text-[var(--color-primary)] font-semibold hover:underline cursor-pointer">
              Ver todos
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[var(--color-outline-variant)] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/70">
                  {[
                    { label: 'Negocio',      cls: 'min-w-[200px]' },
                    { label: 'Propietario',  cls: 'min-w-[180px]' },
                    { label: 'Estado',       cls: '' },
                    { label: 'Verificación', cls: '' },
                    { label: 'Locales',      cls: 'text-center'   },
                    { label: 'Reservas',     cls: 'text-center'   },
                    { label: 'Acciones',     cls: 'min-w-[160px]' },
                  ].map(h => (
                    <th key={h.label}
                      className={`px-5 py-3.5 text-[10px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] ${h.cls}`}>
                      {h.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginaActual.map((n, idx) => {
                  const est      = ESTADO_NEGOCIO[n.estado] ?? ESTADO_NEGOCIO.activo;
                  const color    = negocioAvatarColor(n.nombre);
                  const initials = (n.nombre || 'N').slice(0, 2).toUpperCase();
                  return (
                    <motion.tr
                      key={n._id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04, duration: 0.25 }}
                      className="group border-b border-[var(--color-outline-variant)] last:border-0
                        hover:bg-[var(--color-surface-container-low)]/40 transition-colors duration-150"
                    >
                      {/* Negocio */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm"
                            style={{ background: color }}
                          >
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-[var(--color-on-surface)] leading-tight truncate max-w-[160px]">
                              {n.nombre}
                            </p>
                            <span className="inline-block text-[10px] text-[var(--color-secondary)] capitalize
                              bg-[var(--color-surface-container-low)] border border-[var(--color-outline-variant)]
                              px-2 py-0.5 rounded-full mt-0.5">
                              {n.categoria}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Propietario */}
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-[var(--color-on-surface)] leading-tight">
                          {n.propietario?.nombre || '—'}
                        </p>
                        <p className="text-xs text-[var(--color-secondary)] mt-0.5 truncate max-w-[180px]">
                          {n.propietario?.correo}
                        </p>
                      </td>

                      {/* Estado */}
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${est.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${est.dot} flex-shrink-0`} />
                          {est.label}
                        </span>
                      </td>

                      {/* Verificación */}
                      <td className="px-5 py-4">
                        <button
                          onClick={() => toggleVerificado(n._id, n.verificado)}
                          title={n.verificado ? 'Quitar verificación' : 'Verificar negocio'}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold
                            cursor-pointer transition-all duration-150 ${
                            n.verificado
                              ? 'bg-[var(--color-primary-container)] text-[var(--color-primary)] hover:bg-red-50 hover:text-red-600'
                              : 'bg-gray-100 text-gray-500 hover:bg-[var(--color-primary-container)] hover:text-[var(--color-primary)]'
                          }`}
                        >
                          <ShieldCheck size={11} />
                          {n.verificado ? 'Verificado' : 'Sin verificar'}
                        </button>
                      </td>

                      {/* Locales */}
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => verLocales(n)}
                          title="Ver locales"
                          className="inline-flex items-center gap-1 text-sm font-semibold
                            text-[var(--color-secondary)] hover:text-[var(--color-primary)]
                            cursor-pointer transition-colors"
                        >
                          <Eye size={12} />
                          {n.totalLocales ?? 0}
                        </button>
                      </td>

                      {/* Reservas */}
                      <td className="px-5 py-4 text-center">
                        <span className="text-sm font-semibold text-[var(--color-secondary)]">
                          {n.totalReservas ?? 0}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          {n.estado !== 'activo' && (
                            <button
                              onClick={() => cambiarEstado(n._id, 'activo')}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg
                                bg-emerald-50 text-emerald-700 border border-emerald-200
                                hover:bg-emerald-100 transition-all cursor-pointer"
                            >
                              Activar
                            </button>
                          )}
                          {n.estado === 'activo' && (
                            <button
                              onClick={() => setModalNegocio({ negocio: n, accion: 'suspendido' })}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg
                                bg-amber-50 text-amber-700 border border-amber-200
                                hover:bg-amber-100 transition-all cursor-pointer"
                            >
                              Suspender
                            </button>
                          )}
                          <button
                            onClick={() => setModalNegocio({ negocio: n, accion: 'baneado' })}
                            className="px-3 py-1.5 text-[11px] font-bold rounded-lg
                              bg-red-50 text-red-600 border border-red-200
                              hover:bg-red-100 transition-all cursor-pointer"
                          >
                            Banear
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ── Paginación ── */}
          {negociosFiltrados.length > PER_PAGE && (
            <div className="px-6 py-3.5 flex items-center justify-between
              border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/40">
              <p className="text-xs text-[var(--color-secondary)]">
                <span className="font-semibold text-[var(--color-on-surface)]">
                  {(pagina - 1) * PER_PAGE + 1}–{Math.min(pagina * PER_PAGE, negociosFiltrados.length)}
                </span>{' '}de{' '}
                <span className="font-semibold text-[var(--color-on-surface)]">{negociosFiltrados.length}</span>
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPagina(p => Math.max(1, p - 1))}
                  disabled={pagina === 1}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--color-outline-variant)]
                    text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/40
                    disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: totalPaginas }, (_, i) => i + 1)
                  .filter(n => n === 1 || n === totalPaginas || Math.abs(n - pagina) <= 1)
                  .map((n, idx, arr) => (
                    <span key={n} className="flex items-center">
                      {idx > 0 && arr[idx - 1] !== n - 1 && (
                        <span className="w-8 flex items-center justify-center text-xs text-[var(--color-secondary)]">…</span>
                      )}
                      <button
                        onClick={() => setPagina(n)}
                        className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          pagina === n
                            ? 'bg-[var(--color-primary)] text-white shadow-sm'
                            : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface-container-low)]'
                        }`}
                      >
                        {n}
                      </button>
                    </span>
                  ))}
                <button
                  onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
                  disabled={pagina === totalPaginas}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--color-outline-variant)]
                    text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/40
                    disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Modal: Suspender / Banear ── */}
      <AnimatePresence>
        {modalNegocio && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={cerrarModal}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1,    opacity: 1, y: 0  }}
              exit={{ scale: 0.92,    opacity: 0, y: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className={`px-7 py-5 border-b border-[var(--color-outline-variant)] flex items-center justify-between ${
                modalNegocio.accion === 'suspendido' ? 'bg-amber-50' : 'bg-red-50'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    modalNegocio.accion === 'suspendido' ? 'bg-amber-100' : 'bg-red-100'
                  }`}>
                    {modalNegocio.accion === 'suspendido'
                      ? <ShieldOff size={18} className="text-amber-600" />
                      : <Ban size={18} className="text-red-600" />
                    }
                  </div>
                  <div>
                    <h3 className="font-bold text-[var(--color-on-surface)] text-base leading-tight">
                      {modalNegocio.accion === 'suspendido' ? 'Suspender negocio' : 'Banear negocio'}
                    </h3>
                    <p className="text-xs text-[var(--color-secondary)] mt-0.5">{modalNegocio.negocio.nombre}</p>
                  </div>
                </div>
                <button onClick={cerrarModal}
                  className="p-1.5 rounded-lg hover:bg-black/5 text-[var(--color-secondary)] transition-colors cursor-pointer">
                  <X size={16} />
                </button>
              </div>

              {/* Body */}
              <div className="px-7 py-6 space-y-5">
                <div>
                  <label className="text-[10.5px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] block mb-2">
                    Motivo <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={motivoInput}
                    onChange={e => setMotivoInput(e.target.value)}
                    placeholder="Describe el motivo de la acción..."
                    rows={3}
                    className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm
                      outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]/40
                      resize-none text-[var(--color-on-surface)] transition-all"
                  />
                </div>

                {modalNegocio.accion === 'suspendido' && (
                  <div>
                    <label className="text-[10.5px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] block mb-2">
                      Duración de la suspensión
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {DURACIONES_SUSPENSION.map(op => {
                        const fecha = op.dias > 0
                          ? (() => { const d = new Date(); d.setDate(d.getDate() + op.dias); return d.toISOString().split('T')[0]; })()
                          : '';
                        const activo = op.dias > 0
                          ? suspendidoHastaInput === fecha
                          : suspendidoHastaInput === '__custom__';
                        return (
                          <button key={op.label} type="button"
                            onClick={() => setSuspendidoHastaInput(op.dias > 0 ? fecha : '__custom__')}
                            className={`py-2 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer ${
                              activo
                                ? 'border-[var(--color-primary)] bg-[var(--color-primary-container)] text-[var(--color-primary)]'
                                : 'border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:border-[var(--color-primary)]/40'
                            }`}>
                            {op.label}
                          </button>
                        );
                      })}
                    </div>
                    {suspendidoHastaInput === '__custom__' && (
                      <input type="date" min={new Date().toISOString().split('T')[0]}
                        onChange={e => setSuspendidoHastaInput(e.target.value)}
                        className="mt-3 w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
                    )}
                    {suspendidoHastaInput && suspendidoHastaInput !== '__custom__' && (
                      <p className="mt-2.5 text-xs text-center text-[var(--color-secondary)] bg-[var(--color-surface-container-low)] rounded-xl py-2">
                        Suspendido hasta{' '}
                        <strong className="text-[var(--color-on-surface)]">
                          {new Date(suspendidoHastaInput + 'T12:00').toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </strong>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-7 pb-6 flex gap-3">
                <button onClick={cerrarModal}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--color-outline-variant)] text-sm font-semibold
                    text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all cursor-pointer">
                  Cancelar
                </button>
                <button
                  disabled={!motivoInput.trim()}
                  onClick={() => cambiarEstado(modalNegocio.negocio._id, modalNegocio.accion)}
                  className={`flex-1 py-2.5 rounded-xl text-white text-sm font-bold
                    disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer ${
                    modalNegocio.accion === 'suspendido'
                      ? 'bg-amber-500 hover:bg-amber-600'
                      : 'bg-red-500 hover:bg-red-600'
                  }`}>
                  {modalNegocio.accion === 'suspendido' ? 'Suspender' : 'Banear'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Modal: Locales del negocio ── */}
      <AnimatePresence>
        {localesModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setLocalesModal(null)}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1,    opacity: 1, y: 0  }}
              exit={{ scale: 0.92,    opacity: 0, y: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[80vh] flex flex-col overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-6 py-5 border-b border-[var(--color-outline-variant)] flex items-center justify-between flex-shrink-0">
                <div>
                  <h3 className="font-bold text-[var(--color-on-surface)]">Locales publicados</h3>
                  <p className="text-xs text-[var(--color-secondary)] mt-0.5">{localesModal.nombre}</p>
                </div>
                <button onClick={() => setLocalesModal(null)}
                  className="p-1.5 rounded-lg hover:bg-[var(--color-surface-container-low)] text-[var(--color-secondary)] transition-colors cursor-pointer">
                  <X size={16} />
                </button>
              </div>

              <div className="overflow-y-auto flex-1 px-4 py-3">
                {localesList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-[var(--color-secondary)]">
                    <Building2 size={32} className="mb-2 opacity-20" />
                    <p className="text-sm">Sin locales publicados.</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {localesList.map(l => (
                      <div key={l._id}
                        className="flex items-center justify-between py-3 px-3 rounded-xl
                          hover:bg-[var(--color-surface-container-low)] transition-colors group">
                        <div className="flex items-center gap-3">
                          {l.imagenes?.[0] ? (
                            <img src={l.imagenes[0]} alt={l.nombre} className="w-11 h-11 rounded-xl object-cover flex-shrink-0" />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-[var(--color-surface-container-low)] border border-[var(--color-outline-variant)] flex items-center justify-center flex-shrink-0">
                              <Building2 size={16} className="text-[var(--color-secondary)]" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-sm text-[var(--color-on-surface)]">{l.nombre}</p>
                            <p className="text-xs text-[var(--color-secondary)] capitalize mt-0.5">
                              {l.categoria}
                              <span className="mx-1.5 opacity-40">·</span>
                              <span className="font-medium text-[var(--color-primary)]">S/{l.precio}</span>
                            </p>
                          </div>
                        </div>
                        <button onClick={() => eliminarLocal(l._id)} title="Eliminar local"
                          className="p-2 text-[var(--color-secondary)] hover:text-red-500 hover:bg-red-50 rounded-lg
                            opacity-0 group-hover:opacity-100 transition-all cursor-pointer">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Tab Usuarios ──────────────────────────────────────────────
const ROL_CONFIG = {
  cliente: { label: 'Cliente', cls: 'bg-blue-50 text-blue-700 border border-blue-200'                                                         },
  negocio: { label: 'Negocio', cls: 'bg-[var(--color-primary-container)] text-[var(--color-primary)] border border-[var(--color-primary)]/20'  },
  admin:   { label: 'Admin',   cls: 'bg-red-100 text-red-700 border border-red-300'                                                           },
};

const ESTADO_RESERVA_BADGE = {
  confirmada: 'bg-emerald-100 text-emerald-700',
  pendiente:  'bg-amber-100 text-amber-700',
  cancelada:  'bg-red-100 text-red-600',
  completada: 'bg-gray-100 text-gray-500',
};

function TabUsuarios() {
  const PER_PAGE = 10;
  const [usuarios, setUsuarios]           = useState([]);
  const [cargando, setCargando]           = useState(true);
  const [busqueda, setBusqueda]           = useState('');
  const [filtroRol, setFiltroRol]         = useState('');
  const [pagina, setPagina]               = useState(1);
  const [modalReservas, setModalReservas] = useState(null);
  const [reservasUser, setReservasUser]   = useState([]);
  const [cargandoReservas, setCargandoReservas] = useState(false);
  const [modalPass, setModalPass]         = useState(null);
  const [nuevaPass, setNuevaPass]         = useState('');
  const [enviandoPass, setEnviandoPass]   = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true); setPagina(1);
    try {
      const r = await api.get('/admin/usuarios', { params: { busqueda, rol: filtroRol } });
      setUsuarios(r.data.usuarios);
    } catch(e) { console.error(e); } finally { setCargando(false); }
  }, [busqueda, filtroRol]);

  useEffect(() => { cargar(); }, [cargar]);

  const [modalBaneo, setModalBaneo]       = useState(null); // { id, nombre }
  const [motivoBaneo, setMotivoBaneo]     = useState('');
  const [modalEliminar, setModalEliminar] = useState(null); // usuario object
  const [eliminando, setEliminando]       = useState(false);
  const [baneando, setBaneando]           = useState(false);
  const [toastMsg, setToastMsg]           = useState('');

  const mostrarToast = (msg) => { setToastMsg(msg); setTimeout(() => setToastMsg(''), 3000); };

  const banear = (id, baneado) => {
    if (baneado) {
      // Desbanear directo sin motivo
      api.patch(`/admin/usuarios/${id}/banear`, { baneado: false, motivo: '' })
        .then(() => setUsuarios(prev => prev.map(u => u._id === id ? { ...u, baneado: false } : u)))
        .catch(console.error);
    } else {
      const u = usuarios.find(u => u._id === id);
      setModalBaneo({ id, nombre: u?.nombre ?? '' });
      setMotivoBaneo('');
    }
  };

  const confirmarBaneo = async () => {
    setBaneando(true);
    try {
      await api.patch(`/admin/usuarios/${modalBaneo.id}/banear`, { baneado: true, motivo: motivoBaneo });
      setUsuarios(prev => prev.map(u => u._id === modalBaneo.id ? { ...u, baneado: true } : u));
      setModalBaneo(null); setMotivoBaneo('');
      mostrarToast('Usuario baneado correctamente.');
    } catch(e) { console.error(e); } finally { setBaneando(false); }
  };

  const eliminar = (u) => setModalEliminar(u);

  const confirmarEliminar = async () => {
    setEliminando(true);
    try {
      await api.delete(`/admin/usuarios/${modalEliminar._id}`);
      setUsuarios(prev => prev.filter(x => x._id !== modalEliminar._id));
      setModalEliminar(null);
      mostrarToast('Usuario eliminado.');
    } catch(e) { console.error(e); } finally { setEliminando(false); }
  };

  const verReservas = async (u) => {
    setModalReservas(u); setReservasUser([]); setCargandoReservas(true);
    try {
      const r = await api.get(`/admin/usuarios/${u._id}/reservas`);
      setReservasUser(r.data.reservas);
    } catch(e) { console.error(e); } finally { setCargandoReservas(false); }
  };

  const restablecerPass = async () => {
    if (!nuevaPass || nuevaPass.length < 6) return;
    setEnviandoPass(true);
    try {
      await api.patch(`/admin/usuarios/${modalPass._id}/password`, { nuevaPassword: nuevaPass });
      setModalPass(null); setNuevaPass('');
      mostrarToast('Contraseña restablecida correctamente.');
    } catch(e) { console.error(e); } finally { setEnviandoPass(false); }
  };

  // Stats derivados
  const stats = {
    total:    usuarios.length,
    clientes: usuarios.filter(u => u.rol === 'cliente').length,
    negocios: usuarios.filter(u => u.rol === 'negocio').length,
    baneados: usuarios.filter(u => u.baneado).length,
  };

  const totalPaginas = Math.ceil(usuarios.length / PER_PAGE);
  const paginaActual = usuarios.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);

  const FILTROS_ROL = [
    { id: '',        label: 'Todos',    count: stats.total    },
    { id: 'cliente', label: 'Clientes', count: stats.clientes },
    { id: 'negocio', label: 'Negocios', count: stats.negocios },
  ];

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-on-surface)]">Usuarios</h2>
          <div className="flex flex-wrap items-center gap-3 mt-1.5">
            <span className="text-sm text-[var(--color-secondary)]">{stats.total} registrados</span>
            <span className="text-[var(--color-outline-variant)]">·</span>
            <span className="text-xs font-semibold text-[var(--color-secondary)]">
              {stats.clientes} clientes
            </span>
            <span className="text-xs font-semibold text-[var(--color-primary)]">
              {stats.negocios} negocios
            </span>
            {stats.baneados > 0 && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-red-500">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
                {stats.baneados} baneados
              </span>
            )}
          </div>
        </div>

        {/* Buscador */}
        <div className="flex items-center gap-2 bg-white border border-[var(--color-outline-variant)] rounded-xl
          px-3.5 py-2.5 shadow-sm w-full sm:w-60
          focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20
          focus-within:border-[var(--color-primary)]/50 transition-all">
          <Search size={14} className="text-[var(--color-secondary)] flex-shrink-0" />
          <input
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o correo..."
            className="bg-transparent outline-none text-sm flex-1 text-[var(--color-on-surface)]
              placeholder:text-[var(--color-secondary)]/60"
          />
          {busqueda && (
            <button onClick={() => setBusqueda('')}
              className="text-[var(--color-secondary)] hover:text-[var(--color-on-surface)] transition-colors cursor-pointer">
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* ── Filtros de rol ── */}
      <div className="flex items-center gap-2 flex-wrap">
        {FILTROS_ROL.map(f => (
          <button
            key={f.id}
            onClick={() => { setFiltroRol(f.id); setPagina(1); }}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold
              border transition-all duration-150 cursor-pointer ${
              filtroRol === f.id
                ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-white shadow-sm'
                : 'bg-white border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)]'
            }`}
          >
            {f.label}
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              filtroRol === f.id
                ? 'bg-white/25 text-white'
                : 'bg-[var(--color-surface-container-low)] text-[var(--color-secondary)]'
            }`}>
              {f.count}
            </span>
          </button>
        ))}

        {/* Indicador baneados */}
        {stats.baneados > 0 && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-red-500 font-semibold
            bg-red-50 border border-red-200 px-3 py-1.5 rounded-full">
            <Ban size={11} /> {stats.baneados} baneados
          </span>
        )}
      </div>

      {/* ── Tabla ── */}
      {cargando ? (
        <div className="flex justify-center py-20">
          <Loader2 size={28} className="animate-spin text-[var(--color-primary)]" />
        </div>
      ) : usuarios.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-[var(--color-outline-variant)]">
          <Users size={36} className="text-[var(--color-outline-variant)] mb-3" />
          <p className="text-sm font-medium text-[var(--color-secondary)]">No se encontraron usuarios</p>
          {filtroRol && (
            <button onClick={() => setFiltroRol('')}
              className="mt-2 text-xs text-[var(--color-primary)] font-semibold hover:underline cursor-pointer">
              Ver todos
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[var(--color-outline-variant)] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/70">
                  {[
                    { label: 'Usuario',  cls: 'min-w-[220px]' },
                    { label: 'Rol',      cls: ''              },
                    { label: 'Estado',   cls: ''              },
                    { label: 'Acciones', cls: 'min-w-[150px]' },
                  ].map(h => (
                    <th key={h.label}
                      className={`px-5 py-3.5 text-[10px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] ${h.cls}`}>
                      {h.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginaActual.map((u, idx) => {
                  const rolCfg = ROL_CONFIG[u.rol] ?? ROL_CONFIG.cliente;
                  const avatarColor = negocioAvatarColor(u.nombre || u.correo);
                  return (
                    <motion.tr
                      key={u._id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04, duration: 0.25 }}
                      className={`group border-b border-[var(--color-outline-variant)] last:border-0
                        transition-colors duration-150 ${
                        u.baneado
                          ? 'bg-red-50/40 hover:bg-red-50/70'
                          : 'hover:bg-[var(--color-surface-container-low)]/40'
                      }`}
                    >
                      {/* Usuario */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {/* Avatar */}
                          <div className="w-9 h-9 rounded-xl flex-shrink-0 overflow-hidden shadow-sm"
                            style={{ background: u.foto ? 'transparent' : avatarColor }}>
                            {u.foto
                              ? <img src={u.foto} alt={u.nombre} className="w-full h-full object-cover" />
                              : <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                                  {(u.nombre || u.correo || 'U')[0].toUpperCase()}
                                </div>
                            }
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-sm text-[var(--color-on-surface)] leading-tight truncate max-w-[160px]">
                                {u.nombre || '—'}
                              </p>
                              {u.baneado && (
                                <span className="flex-shrink-0 w-4 h-4 bg-red-100 rounded-full flex items-center justify-center" title="Baneado">
                                  <Ban size={9} className="text-red-500" />
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--color-secondary)] mt-0.5 truncate max-w-[200px]">
                              {u.correo}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Rol */}
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${rolCfg.cls}`}>
                          {rolCfg.label}
                        </span>
                      </td>

                      {/* Estado */}
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          u.baneado
                            ? 'bg-red-100 text-red-600'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${u.baneado ? 'bg-red-500' : 'bg-emerald-500'}`} />
                          {u.baneado ? 'Baneado' : 'Activo'}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1">
                          {/* Ver reservas */}
                          <button
                            onClick={() => verReservas(u)}
                            title="Ver historial de reservas"
                            className="w-8 h-8 flex items-center justify-center rounded-lg
                              text-[var(--color-secondary)] hover:text-[var(--color-primary)]
                              hover:bg-[var(--color-primary-container)] transition-all cursor-pointer"
                          >
                            <Eye size={14} />
                          </button>

                          {/* Restablecer contraseña */}
                          <button
                            onClick={() => setModalPass(u)}
                            title="Restablecer contraseña"
                            className="w-8 h-8 flex items-center justify-center rounded-lg
                              text-[var(--color-secondary)] hover:text-amber-600
                              hover:bg-amber-50 transition-all cursor-pointer"
                          >
                            <KeyRound size={14} />
                          </button>

                          {/* Banear / Desbanear */}
                          <button
                            onClick={() => banear(u._id, u.baneado)}
                            title={u.baneado ? 'Desbanear usuario' : 'Banear usuario'}
                            className={`w-8 h-8 flex items-center justify-center rounded-lg
                              transition-all cursor-pointer ${
                              u.baneado
                                ? 'text-emerald-600 hover:bg-emerald-50'
                                : 'text-[var(--color-secondary)] hover:text-red-500 hover:bg-red-50'
                            }`}
                          >
                            {u.baneado ? <CheckCircle2 size={14} /> : <Ban size={14} />}
                          </button>

                          {/* Separador */}
                          <div className="w-px h-5 bg-[var(--color-outline-variant)] mx-0.5" />

                          {/* Eliminar */}
                          <button
                            onClick={() => eliminar(u)}
                            title="Eliminar usuario"
                            className="w-8 h-8 flex items-center justify-center rounded-lg
                              text-[var(--color-secondary)] hover:text-red-600
                              hover:bg-red-50 transition-all cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ── Paginación ── */}
          {usuarios.length > PER_PAGE && (
            <div className="px-6 py-3.5 flex items-center justify-between
              border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/40">
              <p className="text-xs text-[var(--color-secondary)]">
                <span className="font-semibold text-[var(--color-on-surface)]">
                  {(pagina - 1) * PER_PAGE + 1}–{Math.min(pagina * PER_PAGE, usuarios.length)}
                </span>{' '}de{' '}
                <span className="font-semibold text-[var(--color-on-surface)]">{usuarios.length}</span>
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPagina(p => Math.max(1, p - 1))}
                  disabled={pagina === 1}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--color-outline-variant)]
                    text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/40
                    disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: totalPaginas }, (_, i) => i + 1)
                  .filter(n => n === 1 || n === totalPaginas || Math.abs(n - pagina) <= 1)
                  .map((n, idx, arr) => (
                    <span key={n} className="flex items-center">
                      {idx > 0 && arr[idx - 1] !== n - 1 && (
                        <span className="w-8 flex items-center justify-center text-xs text-[var(--color-secondary)]">…</span>
                      )}
                      <button
                        onClick={() => setPagina(n)}
                        className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          pagina === n
                            ? 'bg-[var(--color-primary)] text-white shadow-sm'
                            : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface-container-low)]'
                        }`}
                      >
                        {n}
                      </button>
                    </span>
                  ))}
                <button
                  onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
                  disabled={pagina === totalPaginas}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--color-outline-variant)]
                    text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/40
                    disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Toast feedback ── */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] bg-[var(--color-on-surface)] text-white
              text-sm font-semibold px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2"
          >
            <CheckCircle2 size={15} className="text-emerald-400" /> {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Modal: Banear usuario ── */}
      <AnimatePresence>
        {modalBaneo && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setModalBaneo(null)}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }} transition={{ duration: 0.2, ease: [0.22,1,0.36,1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-7 py-5 border-b border-[var(--color-outline-variant)] flex items-center justify-between bg-red-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center">
                    <Ban size={17} className="text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[var(--color-on-surface)] text-base">Banear usuario</h3>
                    <p className="text-xs text-[var(--color-secondary)] mt-0.5">{modalBaneo.nombre}</p>
                  </div>
                </div>
                <button onClick={() => setModalBaneo(null)} className="p-1.5 rounded-lg hover:bg-black/5 text-[var(--color-secondary)] cursor-pointer">
                  <X size={16} />
                </button>
              </div>
              <div className="px-7 py-6">
                <label className="text-[10.5px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] block mb-2">
                  Motivo del baneo <span className="text-red-400">(opcional)</span>
                </label>
                <textarea
                  value={motivoBaneo} onChange={e => setMotivoBaneo(e.target.value)}
                  placeholder="Ej. Comportamiento inapropiado, spam..."
                  rows={3}
                  className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm
                    outline-none focus:ring-2 focus:ring-red-200 focus:border-red-300 resize-none text-[var(--color-on-surface)] transition-all"
                />
              </div>
              <div className="px-7 pb-6 flex gap-3">
                <button onClick={() => setModalBaneo(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--color-outline-variant)] text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all cursor-pointer">
                  Cancelar
                </button>
                <button onClick={confirmarBaneo} disabled={baneando}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold
                    disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2 transition-all">
                  {baneando ? <Loader2 size={14} className="animate-spin" /> : <Ban size={14} />}
                  Banear
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Modal: Confirmar eliminar usuario ── */}
      <AnimatePresence>
        {modalEliminar && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setModalEliminar(null)}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }} transition={{ duration: 0.2, ease: [0.22,1,0.36,1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-7 py-6 text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
                  <Trash2 size={24} className="text-red-600" />
                </div>
                <h3 className="font-bold text-lg text-[var(--color-on-surface)] mb-1">Eliminar usuario</h3>
                <p className="text-sm text-[var(--color-secondary)] mb-1">
                  <strong className="text-[var(--color-on-surface)]">{modalEliminar.nombre}</strong>
                </p>
                <p className="text-xs text-[var(--color-secondary)] mb-1">{modalEliminar.correo}</p>
                <p className="text-xs text-red-500 font-medium mt-3">Esta acción no se puede deshacer.</p>
              </div>
              <div className="px-7 pb-6 flex gap-3">
                <button onClick={() => setModalEliminar(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--color-outline-variant)] text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all cursor-pointer">
                  Cancelar
                </button>
                <button onClick={confirmarEliminar} disabled={eliminando}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold
                    disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2 transition-all">
                  {eliminando ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  Eliminar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Modal: Historial de reservas ── */}
      <AnimatePresence>
        {modalReservas && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setModalReservas(null)}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1,    opacity: 1, y: 0  }}
              exit={{ scale: 0.92,    opacity: 0, y: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[80vh] flex flex-col overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 py-5 border-b border-[var(--color-outline-variant)] flex items-center justify-between flex-shrink-0 bg-[var(--color-surface-container-low)]/50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[var(--color-primary-container)] flex items-center justify-center">
                    <CalendarDays size={17} className="text-[var(--color-primary)]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[var(--color-on-surface)] text-base leading-tight">
                      Historial de reservas
                    </h3>
                    <p className="text-xs text-[var(--color-secondary)] mt-0.5">{modalReservas.nombre}</p>
                  </div>
                </div>
                <button onClick={() => setModalReservas(null)}
                  className="p-1.5 rounded-lg hover:bg-[var(--color-surface-container-low)] text-[var(--color-secondary)] transition-colors cursor-pointer">
                  <X size={16} />
                </button>
              </div>

              {/* Lista */}
              <div className="overflow-y-auto flex-1 px-4 py-3">
                {cargandoReservas ? (
                  <div className="flex justify-center py-10">
                    <Loader2 size={24} className="animate-spin text-[var(--color-primary)]" />
                  </div>
                ) : reservasUser.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-[var(--color-secondary)]">
                    <CalendarDays size={32} className="mb-2 opacity-20" />
                    <p className="text-sm">Sin reservas registradas.</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {reservasUser.map(r => (
                      <div key={r._id}
                        className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl
                          hover:bg-[var(--color-surface-container-low)] transition-colors">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[var(--color-on-surface)] leading-tight">
                            {r.negocio?.nombre || '—'}
                            {r.local?.nombre && (
                              <span className="text-[var(--color-secondary)] font-normal"> / {r.local.nombre}</span>
                            )}
                          </p>
                          <p className="text-xs text-[var(--color-secondary)] mt-0.5">
                            {r.fechaInicio ? new Date(r.fechaInicio).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                            {r.horaInicio && ` · ${r.horaInicio}–${r.horaFin}`}
                          </p>
                        </div>
                        <span className={`flex-shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-full capitalize ${
                          ESTADO_RESERVA_BADGE[r.estado] ?? 'bg-gray-100 text-gray-500'
                        }`}>
                          {r.estado}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer con conteo */}
              {!cargandoReservas && reservasUser.length > 0 && (
                <div className="px-6 py-3 border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/30 flex-shrink-0">
                  <p className="text-xs text-[var(--color-secondary)] text-center">
                    <span className="font-semibold text-[var(--color-on-surface)]">{reservasUser.length}</span> reservas en total
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Modal: Restablecer contraseña ── */}
      <AnimatePresence>
        {modalPass && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => { setModalPass(null); setNuevaPass(''); }}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1,    opacity: 1, y: 0  }}
              exit={{ scale: 0.92,    opacity: 0, y: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-7 py-5 border-b border-[var(--color-outline-variant)] flex items-center justify-between bg-amber-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
                    <KeyRound size={17} className="text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[var(--color-on-surface)] text-base leading-tight">
                      Restablecer contraseña
                    </h3>
                    <p className="text-xs text-[var(--color-secondary)] mt-0.5 truncate max-w-[220px]">
                      {modalPass.nombre} · {modalPass.correo}
                    </p>
                  </div>
                </div>
                <button onClick={() => { setModalPass(null); setNuevaPass(''); }}
                  className="p-1.5 rounded-lg hover:bg-black/5 text-[var(--color-secondary)] transition-colors cursor-pointer">
                  <X size={16} />
                </button>
              </div>

              {/* Body */}
              <div className="px-7 py-6">
                <label className="text-[10.5px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] block mb-2">
                  Nueva contraseña <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={nuevaPass}
                  onChange={e => setNuevaPass(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && restablecerPass()}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm
                    outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]/40
                    text-[var(--color-on-surface)] transition-all"
                />
                {nuevaPass.length > 0 && nuevaPass.length < 6 && (
                  <p className="mt-1.5 text-xs text-red-500">Mínimo 6 caracteres</p>
                )}
              </div>

              {/* Footer */}
              <div className="px-7 pb-6 flex gap-3">
                <button
                  onClick={() => { setModalPass(null); setNuevaPass(''); }}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--color-outline-variant)] text-sm font-semibold
                    text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={restablecerPass}
                  disabled={!nuevaPass || nuevaPass.length < 6 || enviandoPass}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold
                    disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer
                    flex items-center justify-center gap-2"
                >
                  {enviandoPass ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />}
                  Restablecer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Tab Reservas ──────────────────────────────────────────────
const ESTADO_CHIPS = [
  { id: '',           label: 'Todas',      dot: null              },
  { id: 'confirmada', label: 'Confirmadas',dot: 'bg-emerald-500'  },
  { id: 'pendiente',  label: 'Pendientes', dot: 'bg-amber-500'    },
  { id: 'completada', label: 'Completadas',dot: 'bg-gray-400'     },
  { id: 'cancelada',  label: 'Canceladas', dot: 'bg-red-500'      },
];

function TabReservas() {
  const [reservas, setReservas]         = useState([]);
  const [cargando, setCargando]         = useState(true);
  const [error, setError]               = useState(false);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [modalCancelar, setModalCancelar] = useState(null); // reserva object
  const [cancelando, setCancelando]       = useState(false);

  const cargar = () => {
    setCargando(true); setError(false);
    api.get('/admin/reservas', { params: { estado: filtroEstado } })
      .then(r => setReservas(r.data.reservas))
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  };

  useEffect(() => { cargar(); }, [filtroEstado]);

  const confirmarCancelar = async () => {
    setCancelando(true);
    try {
      await api.patch(`/admin/reservas/${modalCancelar._id}/cancelar`);
      setReservas(prev => prev.map(r => r._id === modalCancelar._id ? { ...r, estado: 'cancelada' } : r));
      setModalCancelar(null);
    } catch(e) { console.error(e); } finally { setCancelando(false); }
  };

  const formatFecha = (r) => {
    const raw = r.fechaInicio || r.fecha;
    if (!raw) return '—';
    const f = new Date(raw).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
    return r.horaInicio ? `${f} · ${r.horaInicio}–${r.horaFin}` : f;
  };

  const stats = {
    total:      reservas.length,
    confirmada: reservas.filter(r => r.estado === 'confirmada').length,
    pendiente:  reservas.filter(r => r.estado === 'pendiente').length,
    cancelada:  reservas.filter(r => r.estado === 'cancelada').length,
  };

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-on-surface)]">Reservas</h2>
          <div className="flex flex-wrap items-center gap-3 mt-1.5">
            <span className="text-sm text-[var(--color-secondary)]">{stats.total} en total</span>
            <span className="text-[var(--color-outline-variant)]">·</span>
            <span className="text-xs font-semibold text-emerald-600">{stats.confirmada} confirmadas</span>
            {stats.pendiente > 0 && <span className="text-xs font-semibold text-amber-600">{stats.pendiente} pendientes</span>}
            {stats.cancelada > 0 && <span className="text-xs font-semibold text-red-500">{stats.cancelada} canceladas</span>}
          </div>
        </div>
        <button onClick={cargar}
          className="self-start flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-outline-variant)]
            bg-white text-sm font-semibold text-[var(--color-secondary)] hover:text-[var(--color-primary)]
            hover:border-[var(--color-primary)]/40 transition-all cursor-pointer shadow-sm">
          <RefreshCw size={13} /> Actualizar
        </button>
      </div>

      {/* Chips de filtro */}
      <div className="flex items-center gap-2 flex-wrap">
        {ESTADO_CHIPS.map(f => (
          <button key={f.id} onClick={() => setFiltroEstado(f.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold
              border transition-all duration-150 cursor-pointer ${
              filtroEstado === f.id
                ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-white shadow-sm'
                : 'bg-white border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)]'
            }`}>
            {f.dot && <span className={`w-1.5 h-1.5 rounded-full ${f.dot}`} />}
            {f.label}
          </button>
        ))}
      </div>

      {/* Contenido */}
      {error ? <ErrorConexion onReintentar={cargar} /> : cargando ? (
        <div className="flex justify-center py-20"><Loader2 size={28} className="animate-spin text-[var(--color-primary)]" /></div>
      ) : reservas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-[var(--color-outline-variant)]">
          <CalendarDays size={36} className="text-[var(--color-outline-variant)] mb-3" />
          <p className="text-sm font-medium text-[var(--color-secondary)]">No hay reservas {filtroEstado ? `con estado "${filtroEstado}"` : 'registradas'}</p>
          {filtroEstado && (
            <button onClick={() => setFiltroEstado('')}
              className="mt-2 text-xs text-[var(--color-primary)] font-semibold hover:underline cursor-pointer">
              Ver todas
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[var(--color-outline-variant)] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/70">
                  {[
                    { label: 'Cliente',       cls: 'min-w-[180px]' },
                    { label: 'Negocio / Local',cls: 'min-w-[160px]' },
                    { label: 'Fecha',          cls: 'min-w-[140px]' },
                    { label: 'Estado',         cls: ''              },
                    { label: 'Acción',         cls: ''              },
                  ].map(h => (
                    <th key={h.label}
                      className={`px-5 py-3.5 text-[10px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] ${h.cls}`}>
                      {h.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reservas.map((r, idx) => (
                  <motion.tr key={r._id}
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03, duration: 0.22 }}
                    className="border-b border-[var(--color-outline-variant)] last:border-0
                      hover:bg-[var(--color-surface-container-low)]/40 transition-colors duration-150">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-sm text-[var(--color-on-surface)] leading-tight">
                        {r.cliente?.nombre ?? '—'}
                      </p>
                      <p className="text-xs text-[var(--color-secondary)] mt-0.5 truncate max-w-[170px]">
                        {r.cliente?.correo}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-sm text-[var(--color-on-surface)] leading-tight">
                        {r.local?.nombre || r.negocio?.nombre || '—'}
                      </p>
                      {r.local && (
                        <p className="text-xs text-[var(--color-secondary)] mt-0.5">{r.negocio?.nombre}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm text-[var(--color-on-surface)] font-medium">{formatFecha(r)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${
                        ESTADO_RESERVA[r.estado] ?? 'bg-gray-100 text-gray-500'
                      }`}>
                        {r.estado}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {r.estado !== 'cancelada' && r.estado !== 'completada' && (
                        <button onClick={() => setModalCancelar(r)}
                          className="px-3 py-1.5 text-[11px] font-bold rounded-lg
                            bg-red-50 text-red-600 border border-red-200
                            hover:bg-red-100 transition-all cursor-pointer">
                          Cancelar
                        </button>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal confirmar cancelación */}
      <AnimatePresence>
        {modalCancelar && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setModalCancelar(null)}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }} transition={{ duration: 0.2, ease: [0.22,1,0.36,1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-7 py-6 text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
                  <XCircle size={24} className="text-red-600" />
                </div>
                <h3 className="font-bold text-lg text-[var(--color-on-surface)] mb-2">Cancelar reserva</h3>
                <p className="text-sm text-[var(--color-secondary)] mb-1">
                  <strong className="text-[var(--color-on-surface)]">{modalCancelar.cliente?.nombre ?? '—'}</strong>
                  {' '}→{' '}
                  <strong className="text-[var(--color-on-surface)]">{modalCancelar.local?.nombre || modalCancelar.negocio?.nombre || '—'}</strong>
                </p>
                <p className="text-xs text-[var(--color-secondary)]">{formatFecha(modalCancelar)}</p>
                <p className="text-xs text-red-500 font-medium mt-3">El cliente será notificado de la cancelación.</p>
              </div>
              <div className="px-7 pb-6 flex gap-3">
                <button onClick={() => setModalCancelar(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--color-outline-variant)] text-sm font-semibold
                    text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all cursor-pointer">
                  Volver
                </button>
                <button onClick={confirmarCancelar} disabled={cancelando}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold
                    disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2 transition-all">
                  {cancelando ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                  Cancelar reserva
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Tab Reportes ──────────────────────────────────────────────
const FILTRO_REPORTES = [
  { id: 'pendiente',    label: 'Pendientes',   dot: 'bg-amber-500'   },
  { id: 'revisado',     label: 'Revisados',    dot: 'bg-blue-500'    },
  { id: 'resuelto',     label: 'Resueltos',    dot: 'bg-emerald-500' },
  { id: 'desestimado',  label: 'Desestimados', dot: 'bg-gray-400'    },
];

function TabReportes() {
  const [reportes, setReportes]           = useState([]);
  const [cargando, setCargando]           = useState(true);
  const [error, setError]                 = useState(false);
  const [filtro, setFiltro]               = useState('pendiente');
  const [creandoTicket, setCreandoTicket] = useState(null);
  const [ticketCreado, setTicketCreado]   = useState(null);
  const [modalAccion, setModalAccion]     = useState(null); // { id, accion: 'resuelto'|'desestimado' }
  const [accionInput, setAccionInput]     = useState('');
  const [resolviendoId, setResolviendoId] = useState(null);

  const cargar = () => {
    setCargando(true); setError(false);
    api.get('/admin/reportes', { params: { estado: filtro } })
      .then(r => setReportes(r.data.reportes))
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  };

  useEffect(() => { cargar(); }, [filtro]);

  const abrirModalAccion = (id, accion) => {
    setModalAccion({ id, accion });
    setAccionInput('');
  };

  const confirmarAccion = async () => {
    setResolviendoId(modalAccion.id);
    try {
      await api.patch(`/admin/reportes/${modalAccion.id}`, { estado: modalAccion.accion, accionAdmin: accionInput });
      setReportes(prev => prev.map(r =>
        r._id === modalAccion.id ? { ...r, estado: modalAccion.accion, accionAdmin: accionInput } : r
      ));
      setModalAccion(null); setAccionInput('');
    } catch(e) { console.error(e); } finally { setResolviendoId(null); }
  };

  const abrirTicket = async (reporte) => {
    setCreandoTicket(reporte._id);
    try {
      const { data } = await api.post('/tickets/desde-reporte', { reporteId: reporte._id });
      setTicketCreado(data.ticket);
      setReportes(prev => prev.map(r =>
        r._id === reporte._id ? { ...r, estado: 'revisado', accionAdmin: `Ticket creado: ${data.ticket.codigo}` } : r
      ));
    } catch(e) { console.error(e); } finally { setCreandoTicket(null); }
  };

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-on-surface)]">Reportes</h2>
          <p className="text-sm text-[var(--color-secondary)] mt-1">{reportes.length} reporte{reportes.length !== 1 ? 's' : ''} · filtro: <span className="capitalize font-medium">{filtro}</span></p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {FILTRO_REPORTES.map(f => (
            <button key={f.id} onClick={() => setFiltro(f.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold
                border transition-all cursor-pointer ${
                filtro === f.id
                  ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-white shadow-sm'
                  : 'bg-white border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)]'
              }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${f.dot}`} />
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista */}
      {error ? <ErrorConexion onReintentar={cargar} />
        : cargando ? <div className="flex justify-center py-20"><Loader2 size={28} className="animate-spin text-[var(--color-primary)]" /></div>
        : reportes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-[var(--color-outline-variant)]">
            <AlertTriangle size={36} className="text-[var(--color-outline-variant)] mb-3" />
            <p className="text-sm font-medium text-[var(--color-secondary)]">No hay reportes {filtro}s</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reportes.map((r, idx) => (
              <motion.div key={r._id}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.3 }}
                className="bg-white rounded-2xl border border-[var(--color-outline-variant)] shadow-sm overflow-hidden">

                {/* Card header */}
                <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-4 border-b border-[var(--color-outline-variant)]/60">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      r.tipo === 'cliente_reporta_negocio'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-purple-50 text-purple-700 border border-purple-200'
                    }`}>
                      {r.tipo === 'cliente_reporta_negocio' ? 'Cliente → Negocio' : 'Negocio → Cliente'}
                    </span>
                    <span className="text-[10px] text-[var(--color-secondary)]">
                      {new Date(r.createdAt).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>

                <div className="px-5 py-4 flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    {/* Motivo */}
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] mb-0.5">Motivo</p>
                      <p className="font-semibold text-sm text-[var(--color-on-surface)]">{r.motivo}</p>
                      {r.descripcion && <p className="text-sm text-[var(--color-secondary)] mt-1 leading-relaxed">{r.descripcion}</p>}
                    </div>

                    {/* Partes involucradas */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="bg-[var(--color-surface-container-low)] rounded-xl px-3.5 py-2.5">
                        <p className="text-[9px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] mb-1">Reportador</p>
                        <p className="text-sm font-semibold text-[var(--color-on-surface)] leading-tight">{r.reportador?.nombre ?? '—'}</p>
                        <p className="text-xs text-[var(--color-secondary)] truncate">{r.reportador?.correo}</p>
                      </div>
                      <div className="bg-[var(--color-surface-container-low)] rounded-xl px-3.5 py-2.5">
                        <p className="text-[9px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] mb-1">Reportado</p>
                        <p className="text-sm font-semibold text-[var(--color-on-surface)] leading-tight">{r.reportado?.nombre ?? '—'}</p>
                        <p className="text-xs text-[var(--color-secondary)] truncate">{r.reportado?.correo}</p>
                      </div>
                    </div>

                    {/* Negocio involucrado */}
                    {r.negocio && (
                      <p className="text-xs text-[var(--color-secondary)]">
                        Negocio: <strong className="text-[var(--color-on-surface)]">{r.negocio.nombre}</strong>
                      </p>
                    )}

                    {/* Acción admin ya tomada */}
                    {r.accionAdmin && (
                      <div className="flex items-start gap-2 bg-[var(--color-primary-container)]/40 rounded-xl px-3.5 py-2.5">
                        <CheckCircle2 size={14} className="text-[var(--color-primary)] mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-[var(--color-on-surface)]">{r.accionAdmin}</p>
                      </div>
                    )}
                  </div>

                  {/* Acciones (solo pendientes) */}
                  {r.estado === 'pendiente' && (
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <button onClick={() => abrirTicket(r)} disabled={creandoTicket === r._id}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold
                          bg-[var(--color-primary-container)] text-[var(--color-primary)]
                          hover:bg-[var(--color-primary)] hover:text-white
                          transition-all cursor-pointer disabled:opacity-50">
                        {creandoTicket === r._id
                          ? <><Loader2 size={11} className="animate-spin" /> Creando...</>
                          : <><MessageSquare size={11} /> Abrir ticket</>}
                      </button>
                      <button onClick={() => abrirModalAccion(r._id, 'resuelto')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold
                          bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-all cursor-pointer">
                        <CheckCircle2 size={11} /> Resolver
                      </button>
                      <button onClick={() => abrirModalAccion(r._id, 'desestimado')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold
                          bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 transition-all cursor-pointer">
                        <XCircle size={11} /> Desestimar
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )
      }

      {/* Modal: Ticket creado */}
      <AnimatePresence>
        {ticketCreado && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setTicketCreado(null)}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }} transition={{ duration: 0.2, ease: [0.22,1,0.36,1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-7 py-8 text-center">
                <div className="w-14 h-14 rounded-2xl bg-[var(--color-primary-container)] flex items-center justify-center mx-auto mb-4">
                  <MessageSquare size={22} className="text-[var(--color-primary)]" />
                </div>
                <h3 className="font-bold text-lg text-[var(--color-on-surface)] mb-2">Ticket abierto</h3>
                <p className="text-sm text-[var(--color-secondary)] mb-1">
                  Código: <strong className="text-[var(--color-primary)]">{ticketCreado.codigo}</strong>
                </p>
                <p className="text-sm text-[var(--color-secondary)]">
                  <strong className="text-[var(--color-on-surface)]">{ticketCreado.usuario?.nombre}</strong> recibirá
                  una notificación y podrá responder desde Mis Tickets.
                </p>
              </div>
              <div className="px-7 pb-6">
                <button onClick={() => setTicketCreado(null)}
                  className="w-full py-2.5 rounded-xl bg-[var(--color-primary)] text-white text-sm font-bold hover:opacity-90 transition-all cursor-pointer">
                  Entendido
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Acción del admin (resolver / desestimar) */}
      <AnimatePresence>
        {modalAccion && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setModalAccion(null)}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }} transition={{ duration: 0.2, ease: [0.22,1,0.36,1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className={`px-7 py-5 border-b border-[var(--color-outline-variant)] flex items-center justify-between ${
                modalAccion.accion === 'resuelto' ? 'bg-emerald-50' : 'bg-gray-50'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    modalAccion.accion === 'resuelto' ? 'bg-emerald-100' : 'bg-gray-200'
                  }`}>
                    {modalAccion.accion === 'resuelto'
                      ? <CheckCircle2 size={17} className="text-emerald-600" />
                      : <XCircle size={17} className="text-gray-600" />}
                  </div>
                  <h3 className="font-bold text-base text-[var(--color-on-surface)] capitalize">
                    Marcar como {modalAccion.accion}
                  </h3>
                </div>
                <button onClick={() => setModalAccion(null)} className="p-1.5 rounded-lg hover:bg-black/5 text-[var(--color-secondary)] cursor-pointer">
                  <X size={16} />
                </button>
              </div>
              <div className="px-7 py-6">
                <label className="text-[10.5px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] block mb-2">
                  Acción tomada <span className="text-[var(--color-secondary)] font-normal">(opcional)</span>
                </label>
                <textarea
                  value={accionInput} onChange={e => setAccionInput(e.target.value)}
                  placeholder="Describe brevemente la acción tomada..."
                  rows={3}
                  className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm
                    outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]/40
                    resize-none text-[var(--color-on-surface)] transition-all"
                />
              </div>
              <div className="px-7 pb-6 flex gap-3">
                <button onClick={() => setModalAccion(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--color-outline-variant)] text-sm font-semibold
                    text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all cursor-pointer">
                  Cancelar
                </button>
                <button onClick={confirmarAccion} disabled={resolviendoId === modalAccion.id}
                  className={`flex-1 py-2.5 rounded-xl text-white text-sm font-bold
                    disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2 transition-all ${
                    modalAccion.accion === 'resuelto'
                      ? 'bg-emerald-500 hover:bg-emerald-600'
                      : 'bg-gray-600 hover:bg-gray-700'
                  }`}>
                  {resolviendoId === modalAccion.id
                    ? <Loader2 size={14} className="animate-spin" />
                    : modalAccion.accion === 'resuelto' ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                  Confirmar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Tab Anuncios ──────────────────────────────────────────────
const TIPO_ANUNCIO = {
  todos:    { label: 'Todos',          cls: 'bg-[var(--color-primary-container)] text-[var(--color-primary)] border border-[var(--color-primary)]/20' },
  negocios: { label: 'Solo negocios',  cls: 'bg-amber-50 text-amber-700 border border-amber-200' },
  clientes: { label: 'Solo clientes',  cls: 'bg-blue-50 text-blue-700 border border-blue-200'   },
};

function TabAnuncios() {
  const [anuncios, setAnuncios]     = useState([]);
  const [cargando, setCargando]     = useState(true);
  const [error, setError]           = useState(false);
  const [form, setForm]             = useState({ titulo: '', contenido: '', tipo: 'todos' });
  const [enviando, setEnviando]     = useState(false);
  const [modalEliminar, setModalEliminar] = useState(null); // anuncio id
  const [eliminandoA, setEliminandoA]     = useState(false);

  const cargar = () => {
    setCargando(true); setError(false);
    api.get('/admin/anuncios')
      .then(r => setAnuncios(r.data.anuncios))
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  };

  useEffect(() => { cargar(); }, []);

  const publicar = async () => {
    if (!form.titulo.trim() || !form.contenido.trim()) return;
    setEnviando(true);
    try {
      await api.post('/admin/anuncios', form);
      setForm({ titulo: '', contenido: '', tipo: 'todos' });
      cargar();
    } catch(e) { console.error(e); } finally { setEnviando(false); }
  };

  const confirmarEliminar = async () => {
    setEliminandoA(true);
    try {
      await api.delete(`/admin/anuncios/${modalEliminar}`);
      setAnuncios(prev => prev.filter(a => a._id !== modalEliminar));
      setModalEliminar(null);
    } catch(e) { console.error(e); } finally { setEliminandoA(false); }
  };

  const tituloCnt  = form.titulo.length;
  const contenidoCnt = form.contenido.length;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--color-on-surface)]">Comunicaciones</h2>
        <p className="text-sm text-[var(--color-secondary)] mt-1">Publica anuncios y avisos para la plataforma</p>
      </div>

      {/* Form nuevo anuncio */}
      <div className="bg-white rounded-2xl border border-[var(--color-outline-variant)] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--color-outline-variant)] flex items-center gap-3 bg-[var(--color-surface-container-low)]/50">
          <div className="w-8 h-8 rounded-lg bg-[var(--color-primary-container)] flex items-center justify-center">
            <Megaphone size={15} className="text-[var(--color-primary)]" />
          </div>
          <h3 className="font-bold text-[var(--color-on-surface)]">Nuevo anuncio</h3>
        </div>

        <div className="p-6 space-y-4">
          {/* Título + Destinatario */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10.5px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)]">Título</label>
                <span className={`text-[10px] ${tituloCnt > 80 ? 'text-red-400' : 'text-[var(--color-secondary)]'}`}>{tituloCnt}/100</span>
              </div>
              <input
                value={form.titulo}
                onChange={e => setForm(p => ({ ...p, titulo: e.target.value.slice(0, 100) }))}
                placeholder="Ej. Mantenimiento programado el viernes..."
                className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-2.5 text-sm
                  outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]/40
                  text-[var(--color-on-surface)] transition-all"
              />
            </div>
            <div>
              <label className="text-[10.5px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] block mb-1.5">Destinatario</label>
              <select
                value={form.tipo}
                onChange={e => setForm(p => ({ ...p, tipo: e.target.value }))}
                className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-2.5 text-sm
                  outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 text-[var(--color-on-surface)]"
              >
                <option value="todos">Todos</option>
                <option value="negocios">Solo negocios</option>
                <option value="clientes">Solo clientes</option>
              </select>
            </div>
          </div>

          {/* Contenido */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10.5px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)]">Contenido</label>
              <span className={`text-[10px] ${contenidoCnt > 400 ? 'text-red-400' : 'text-[var(--color-secondary)]'}`}>{contenidoCnt}/500</span>
            </div>
            <textarea
              value={form.contenido}
              onChange={e => setForm(p => ({ ...p, contenido: e.target.value.slice(0, 500) }))}
              placeholder="Escribe el mensaje del anuncio..."
              rows={4}
              className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm
                outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]/40
                resize-none text-[var(--color-on-surface)] transition-all"
            />
          </div>

          <button onClick={publicar} disabled={enviando || !form.titulo.trim() || !form.contenido.trim()}
            className="inline-flex items-center gap-2 px-7 py-2.5 rounded-xl bg-[var(--color-primary)] text-white
              font-bold text-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed
              transition-all cursor-pointer">
            {enviando ? <><Loader2 size={14} className="animate-spin" /> Publicando...</> : <><Send size={14} /> Publicar anuncio</>}
          </button>
        </div>
      </div>

      {/* Lista anuncios publicados */}
      <div>
        <h3 className="font-bold text-sm text-[var(--color-on-surface)] mb-3">
          Anuncios publicados
          {anuncios.length > 0 && <span className="ml-2 text-[var(--color-secondary)] font-normal">({anuncios.length})</span>}
        </h3>

        {error ? <ErrorConexion onReintentar={cargar} />
          : cargando ? <div className="flex justify-center py-10"><Loader2 size={24} className="animate-spin text-[var(--color-primary)]" /></div>
          : anuncios.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-[var(--color-outline-variant)]">
              <Megaphone size={32} className="text-[var(--color-outline-variant)] mb-3" />
              <p className="text-sm text-[var(--color-secondary)]">No hay anuncios publicados aún.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {anuncios.map((a, idx) => {
                const tipoCfg = TIPO_ANUNCIO[a.tipo] ?? TIPO_ANUNCIO.todos;
                return (
                  <motion.div key={a._id}
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.25 }}
                    className="group bg-white rounded-2xl border border-[var(--color-outline-variant)] shadow-sm
                      hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
                    <div className="flex items-start gap-4 p-5">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${tipoCfg.cls}`}>
                            {tipoCfg.label}
                          </span>
                          <span className="text-[10px] text-[var(--color-secondary)]">
                            {new Date(a.createdAt).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                        <p className="font-bold text-sm text-[var(--color-on-surface)] mb-1">{a.titulo}</p>
                        <p className="text-sm text-[var(--color-secondary)] leading-relaxed">{a.contenido}</p>
                      </div>
                      <button onClick={() => setModalEliminar(a._id)}
                        title="Eliminar anuncio"
                        className="p-2 text-[var(--color-secondary)] hover:text-red-500 hover:bg-red-50 rounded-lg
                          opacity-0 group-hover:opacity-100 transition-all cursor-pointer flex-shrink-0">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )
        }
      </div>

      {/* Modal confirmar eliminar anuncio */}
      <AnimatePresence>
        {modalEliminar && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setModalEliminar(null)}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }} transition={{ duration: 0.2, ease: [0.22,1,0.36,1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-7 py-6 text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
                  <Trash2 size={22} className="text-red-600" />
                </div>
                <h3 className="font-bold text-lg text-[var(--color-on-surface)] mb-2">Eliminar anuncio</h3>
                <p className="text-sm text-[var(--color-secondary)]">Esta acción no se puede deshacer. El anuncio dejará de aparecer para los usuarios.</p>
              </div>
              <div className="px-7 pb-6 flex gap-3">
                <button onClick={() => setModalEliminar(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--color-outline-variant)] text-sm font-semibold
                    text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all cursor-pointer">
                  Cancelar
                </button>
                <button onClick={confirmarEliminar} disabled={eliminandoA}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold
                    disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2 transition-all">
                  {eliminandoA ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  Eliminar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Tab Tickets ───────────────────────────────────────────────
function TabTickets() {
  const TICKETS_PER_PAGE = 8;
  const [tickets, setTickets]           = useState([]);
  const [cargando, setCargando]         = useState(true);
  const [ticketActivo, setTicketActivo] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [respuesta, setRespuesta]       = useState('');
  const [enviando, setEnviando]         = useState(false);
  const [pagina, setPagina]             = useState(1);
  const bottomRef = useRef(null);

  const ESTADO_CONFIG = {
    abierto:    { label: 'Abierto',    color: 'bg-blue-100 text-blue-700',       dot: 'bg-blue-500'    },
    en_proceso: { label: 'En proceso', color: 'bg-amber-100 text-amber-700',     dot: 'bg-amber-500'   },
    resuelto:   { label: 'Resuelto',   color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
    cerrado:    { label: 'Cerrado',    color: 'bg-gray-100 text-gray-500',        dot: 'bg-gray-400'    },
  };

  const cargar = async () => {
    setCargando(true);
    try {
      const { data } = await api.get('/tickets', { params: { estado: filtroEstado } });
      setTickets(data.tickets || []);
    } catch(e) { console.error(e); } finally { setCargando(false); }
  };

  const cargarActivo = async () => {
    if (!ticketActivo) return;
    try {
      const { data } = await api.get(`/tickets/${ticketActivo._id}`);
      setTicketActivo(data.ticket);
    } catch(e) { console.error(e); }
  };

  useEffect(() => { cargar(); setPagina(1); }, [filtroEstado]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [ticketActivo?.mensajes]);

  const abrirTicket = async (t) => {
    const { data } = await api.get(`/tickets/${t._id}`);
    setTicketActivo(data.ticket);
  };

  // ─── Polling de respaldo cada 4s ──────────────────────────
  useEffect(() => {
    if (!ticketActivo?._id) return;
    const iv = setInterval(async () => {
      try {
        const { data } = await api.get(`/tickets/${ticketActivo._id}`);
        setTicketActivo(prev => {
          if (!prev) return data.ticket;
          if ((data.ticket.mensajes?.length ?? 0) > (prev.mensajes?.length ?? 0)) {
            return data.ticket;
          }
          if (data.ticket.estado !== prev.estado) {
            return { ...prev, estado: data.ticket.estado };
          }
          return prev;
        });
      } catch(e) { /* silencioso */ }
    }, 4000);
    return () => clearInterval(iv);
  }, [ticketActivo?._id]);

  // ─── SOCKET.IO — escucha en tiempo real ────────────────────
  useTicketSocket(ticketActivo?._id, {
    onMensaje: (data) => {
      setTicketActivo(prev => {
        if (!prev) return prev;
        // Evitar duplicados si el mensaje ya está en la lista
        const yaExiste = prev.mensajes?.some(m =>
          m._id === data.mensaje._id ||
          (m.contenido === data.mensaje.contenido &&
           m.rolAutor === data.mensaje.rolAutor &&
           Math.abs(new Date(m.createdAt) - new Date(data.mensaje.createdAt)) < 2000)
        );
        if (yaExiste) return prev;
        return {
          ...prev,
          mensajes: [...(prev.mensajes || []), data.mensaje],
          estado:   data.estado ?? prev.estado,
        };
      });
      // Actualizar lista de tickets en background
      cargar();
    },
    onEstado: (data) => {
      setTicketActivo(prev => prev ? { ...prev, estado: data.estado } : prev);
      cargar();
    },
  });

  const responder = async () => {
    if (!respuesta.trim()) return;
    setEnviando(true);
    try {
      const { data } = await api.post(`/tickets/${ticketActivo._id}/responder`, { contenido: respuesta });
      setRespuesta('');
      setTicketActivo(data.ticket);
      cargar();
    } catch(e) { console.error(e); } finally { setEnviando(false); }
  };

  const cambiarEstado = async (estado) => {
    await api.patch(`/tickets/${ticketActivo._id}/estado`, { estado });
    cargarActivo(); cargar();
  };

  const tiempoRelativo = (fecha) => {
    const diff = (Date.now() - new Date(fecha)) / 1000;
    if (diff < 60)    return 'Ahora';
    if (diff < 3600)   return `Hace ${Math.floor(diff/60)} min`;
    if (diff < 86400)  return `Hace ${Math.floor(diff/3600)} h`;
    return new Date(fecha).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
  };

  if (ticketActivo) {
    const est = ESTADO_CONFIG[ticketActivo.estado];
    const esCerrado = ticketActivo.estado === 'cerrado' || ticketActivo.estado === 'resuelto';
    return (
      <div className="space-y-4" style={{ height: 'calc(100vh - 9rem)', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <button onClick={() => setTicketActivo(null)} className="p-2 hover:bg-[var(--color-surface-container-low)] rounded-full">
            <ChevronLeft size={20} className="text-[var(--color-secondary)]" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-[var(--color-primary)] bg-[var(--color-primary-container)] px-2 py-0.5 rounded-full">{ticketActivo.codigo}</span>
              <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full flex items-center gap-1 ${est.color}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${est.dot}`} /> {est.label}
              </span>
              {/* Indicador en vivo */}
              <span className="text-[10px] flex items-center gap-1 text-emerald-600 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> En vivo
              </span>
            </div>
            <h2 className="font-bold text-lg text-[var(--color-on-surface)] truncate mt-1">{ticketActivo.titulo}</h2>
            <p className="text-xs text-[var(--color-secondary)]">
              {ticketActivo.usuario?.nombre} · {ticketActivo.usuario?.correo}
            </p>
          </div>
          {/* Cambiar estado */}
          <div className="flex gap-2 flex-shrink-0">
            {ticketActivo.estado !== 'en_proceso' && ticketActivo.estado !== 'resuelto' && ticketActivo.estado !== 'cerrado' && (
              <button onClick={() => cambiarEstado('en_proceso')}
                className="px-3 py-1.5 bg-amber-100 text-amber-700 rounded-full text-xs font-bold hover:bg-amber-200">En proceso</button>
            )}
            {ticketActivo.estado !== 'resuelto' && ticketActivo.estado !== 'cerrado' && (
              <button onClick={() => cambiarEstado('resuelto')}
                className="px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold hover:bg-emerald-200">Resolver</button>
            )}
            {ticketActivo.estado !== 'cerrado' && (
              <button onClick={() => cambiarEstado('cerrado')}
                className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-bold hover:bg-gray-200">Cerrar</button>
            )}
          </div>
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto space-y-4 bg-[var(--color-surface-container-lowest)] rounded-2xl p-6 border border-[var(--color-outline-variant)]">
          {ticketActivo.mensajes?.map((msg, i) => {
            const esAdmin = msg.rolAutor === 'admin';
            return (
              <motion.div key={msg._id || i}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${esAdmin ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${esAdmin ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-secondary)]'}`}>
                  {esAdmin ? 'A' : msg.autor?.nombre?.[0]?.toUpperCase() ?? 'U'}
                </div>
                <div className={`max-w-[65%] flex flex-col gap-1 ${esAdmin ? 'items-end' : 'items-start'}`}>
                  <div className={`flex items-center gap-2 ${esAdmin ? 'flex-row-reverse' : ''}`}>
                    <span className="text-xs font-bold text-[var(--color-secondary)] flex items-center gap-1">
                      {esAdmin ? <><Shield size={11} className="text-[var(--color-primary)]" /> Admin</> : msg.autor?.nombre}
                    </span>
                    <span className="text-[10px] text-[var(--color-secondary)] opacity-60">{tiempoRelativo(msg.createdAt)}</span>
                  </div>
                  <div className={`px-4 py-3 rounded-2xl text-sm ${
                    esAdmin ? 'bg-[var(--color-primary)] text-white rounded-tr-sm'
                    : 'bg-[var(--color-surface-container-low)] text-[var(--color-on-surface)] rounded-tl-sm'
                  }`}>{msg.contenido}</div>
                </div>
              </motion.div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input respuesta */}
        {!esCerrado ? (
          <div className="flex gap-3 items-end flex-shrink-0">
            <textarea
              value={respuesta}
              onChange={e => { setRespuesta(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px'; }}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); responder(); } }}
              placeholder="Escribe tu respuesta... (Enter para enviar, Shift+Enter para nueva línea)"
              rows={2}
              style={{ minHeight: '52px', maxHeight: '160px' }}
              className="flex-1 border border-[var(--color-outline-variant)] rounded-2xl px-4 py-3 text-sm
                outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]/40
                resize-none overflow-hidden transition-all"
            />
            <button onClick={responder} disabled={!respuesta.trim() || enviando}
              className="w-12 h-12 bg-[var(--color-primary)] text-white rounded-2xl flex items-center justify-center
                shadow-lg hover:opacity-90 disabled:opacity-40 flex-shrink-0 cursor-pointer transition-all">
              {enviando ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
            </button>
          </div>
        ) : (
          <div className="px-4 py-3 bg-[var(--color-surface-container-low)] rounded-2xl flex items-center justify-center gap-2 text-sm text-[var(--color-secondary)] flex-shrink-0 border border-[var(--color-outline-variant)]">
            <CheckCircle2 size={14} className={ticketActivo.estado === 'resuelto' ? 'text-emerald-500' : 'text-gray-400'} />
            Ticket <span className="font-semibold capitalize">{ticketActivo.estado}</span> — solo lectura
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-[var(--color-on-surface)]">Tickets de soporte</h2>
          <p className="text-[var(--color-secondary)]">{tickets.length} tickets</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[{id:'',label:'Todos'},{id:'abierto',label:'Abiertos'},{id:'en_proceso',label:'En proceso'},{id:'resuelto',label:'Resueltos'},{id:'cerrado',label:'Cerrados'}].map(f => (
            <button key={f.id} onClick={() => setFiltroEstado(f.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                filtroEstado === f.id ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface-container-low)] text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-high)]'
              }`}>{f.label}
            </button>
          ))}
        </div>
      </div>

      {cargando ? <div className="flex justify-center py-20"><Loader2 size={28} className="animate-spin text-[var(--color-primary)]" /></div>
        : tickets.length === 0 ? (
          <div className="text-center py-20 text-[var(--color-secondary)]">
            <MessageSquare size={40} className="mx-auto mb-4 opacity-20" />
            <p>No hay tickets {filtroEstado || 'en la plataforma'}.</p>
          </div>
        ) : (
          <div className="bg-[var(--color-surface-container-lowest)] rounded-2xl border border-[var(--color-outline-variant)] overflow-hidden overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[var(--color-surface-container-low)]">
                  {['Ticket','Usuario','Tipo','Estado','Actualizado',''].map(h => (
                    <th key={h} className="px-5 py-3 text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-outline-variant)]">
                {tickets.slice((pagina - 1) * TICKETS_PER_PAGE, pagina * TICKETS_PER_PAGE).map(t => {
                  const est = ESTADO_CONFIG[t.estado];
                  return (
                    <tr key={t._id} className="group hover:bg-[var(--color-surface-container-low)]/60 transition-colors cursor-pointer border-b border-[var(--color-outline-variant)] last:border-0" onClick={() => abrirTicket(t)}>
                      <td className="px-5 py-4">
                        <p className="font-black text-xs text-[var(--color-primary)]">{t.codigo}</p>
                        <p className="font-semibold text-sm text-[var(--color-on-surface)] truncate max-w-[180px]">{t.titulo}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-[var(--color-on-surface)]">{t.usuario?.nombre}</p>
                        <p className="text-xs text-[var(--color-secondary)]">{t.usuario?.correo}</p>
                      </td>
                      <td className="px-5 py-4 text-sm capitalize text-[var(--color-secondary)]">{t.tipo?.replace(/_/g,' ')}</td>
                      <td className="px-5 py-4">
                        <span className={`flex items-center gap-1 text-[10px] font-black uppercase px-2 py-1 rounded-full w-fit ${est.color}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${est.dot}`} /> {est.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-[var(--color-secondary)]">{tiempoRelativo(t.updatedAt)}</td>
                      <td className="px-5 py-4">
                        <ChevronRight size={16} className="text-[var(--color-secondary)] opacity-40 group-hover:opacity-100 group-hover:text-[var(--color-primary)] transition-all" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Paginación */}
            {tickets.length > TICKETS_PER_PAGE && (
              <div className="px-6 py-4 flex items-center justify-between border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/30">
                <p className="text-xs text-[var(--color-secondary)] font-medium">
                  Mostrando {(pagina - 1) * TICKETS_PER_PAGE + 1}–{Math.min(pagina * TICKETS_PER_PAGE, tickets.length)} de {tickets.length}
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setPagina(p => Math.max(1, p - 1))} disabled={pagina === 1}
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--color-outline-variant)]
                      text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/40
                      disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer">
                    <ChevronLeft size={14} />
                  </button>
                  {Array.from({ length: Math.ceil(tickets.length / TICKETS_PER_PAGE) }, (_, i) => i + 1)
                    .filter(n => n === 1 || n === Math.ceil(tickets.length / TICKETS_PER_PAGE) || Math.abs(n - pagina) <= 1)
                    .map((n, idx, arr) => (
                      <span key={n} className="flex items-center">
                        {idx > 0 && arr[idx - 1] !== n - 1 && <span className="w-8 flex items-center justify-center text-xs text-[var(--color-secondary)]">…</span>}
                        <button onClick={() => setPagina(n)}
                          className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            pagina === n ? 'bg-[var(--color-primary)] text-white shadow-sm' : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface-container-low)]'
                          }`}>{n}</button>
                      </span>
                    ))
                  }
                  <button onClick={() => setPagina(p => Math.min(Math.ceil(tickets.length / TICKETS_PER_PAGE), p + 1))}
                    disabled={pagina === Math.ceil(tickets.length / TICKETS_PER_PAGE)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--color-outline-variant)]
                      text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/40
                      disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer">
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      }
    </div>
  );
}

// ── Tab Solicitudes de cambio ─────────────────────────────────
function TabSolicitudes() {
  const [solicitudes, setSolicitudes]     = useState([]);
  const [cargando, setCargando]           = useState(true);
  const [procesando, setProcesando]       = useState(null);
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [modalRechazo, setModalRechazo]   = useState(null); // solicitud id
  const [modalAprobar, setModalAprobar]   = useState(null); // solicitud object

  const cargar = async () => {
    setCargando(true);
    try {
      const { data } = await api.get('/admin/solicitudes-cambio');
      setSolicitudes(data.solicitudes || []);
    } catch(e) { console.error(e); } finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);

  const resolver = async (id, accion, motivo = '') => {
    setProcesando(id);
    try {
      await api.patch(`/admin/solicitudes-cambio/${id}`, { accion, motivoRechazo: motivo });
      setSolicitudes(prev => prev.filter(s => s._id !== id));
      setModalRechazo(null); setModalAprobar(null); setMotivoRechazo('');
    } catch(e) { console.error(e); } finally { setProcesando(null); }
  };

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-on-surface)]">Solicitudes de cambio</h2>
          <p className="text-sm text-[var(--color-secondary)] mt-1">
            {solicitudes.length} solicitud{solicitudes.length !== 1 ? 'es' : ''} pendiente{solicitudes.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={cargar}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-outline-variant)]
            bg-white text-sm font-semibold text-[var(--color-secondary)] hover:text-[var(--color-primary)]
            hover:border-[var(--color-primary)]/40 transition-all cursor-pointer shadow-sm">
          <RefreshCw size={13} /> Actualizar
        </button>
      </div>

      {/* Lista */}
      {cargando ? (
        <div className="flex justify-center py-20"><Loader2 size={28} className="animate-spin text-[var(--color-primary)]" /></div>
      ) : solicitudes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-[var(--color-outline-variant)]">
          <ClipboardList size={36} className="text-[var(--color-outline-variant)] mb-3" />
          <p className="text-sm font-medium text-[var(--color-secondary)]">Todo al día</p>
          <p className="text-xs text-[var(--color-secondary)] mt-1">No hay solicitudes de cambio pendientes.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {solicitudes.map((s, idx) => {
            const datos = s.cambiosPendientes?.datos ?? {};
            const fecha = s.cambiosPendientes?.fechaSolicitud
              ? new Date(s.cambiosPendientes.fechaSolicitud).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })
              : '—';

            // Recopilar campos cambiados para el diff
            const cambios = [
              datos.nombre      && datos.nombre      !== s.nombre      && { campo: 'Nombre',       antes: s.nombre       || '—', despues: datos.nombre      },
              datos.descripcion !== undefined && datos.descripcion !== s.descripcion && { campo: 'Descripción', antes: s.descripcion  || '—', despues: datos.descripcion || '(vacía)' },
              datos.telefono    && datos.telefono    !== s.telefono    && { campo: 'Teléfono',    antes: s.telefono      || '—', despues: datos.telefono    },
            ].filter(Boolean);

            return (
              <motion.div key={s._id}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06, duration: 0.3 }}
                className="bg-white rounded-2xl border border-[var(--color-outline-variant)] shadow-sm overflow-hidden">

                {/* Card header */}
                <div className="px-5 py-4 border-b border-[var(--color-outline-variant)]/60 flex items-center justify-between gap-3 bg-amber-50/60">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                      <Clock size={14} className="text-amber-600" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[var(--color-on-surface)]">{s.nombre}</p>
                      <p className="text-xs text-[var(--color-secondary)]">{s.propietario?.nombre} · {s.propietario?.correo}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Pendiente
                    </span>
                    <p className="text-[10px] text-[var(--color-secondary)] mt-1">{fecha}</p>
                  </div>
                </div>

                <div className="px-5 py-4 flex items-start gap-4">
                  {/* Diff lado a lado */}
                  <div className="flex-1 min-w-0">
                    {cambios.length > 0 ? (
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] mb-3">Cambios solicitados</p>
                        <div className="border border-[var(--color-outline-variant)] rounded-xl overflow-hidden">
                          <div className="grid grid-cols-3 bg-[var(--color-surface-container-low)] px-3 py-2 border-b border-[var(--color-outline-variant)]">
                            <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[var(--color-secondary)]">Campo</span>
                            <span className="text-[9px] font-black uppercase tracking-[0.12em] text-red-400">Antes</span>
                            <span className="text-[9px] font-black uppercase tracking-[0.12em] text-emerald-600">Después</span>
                          </div>
                          {cambios.map((c, i) => (
                            <div key={c.campo}
                              className={`grid grid-cols-3 gap-3 px-3 py-2.5 text-sm ${i > 0 ? 'border-t border-[var(--color-outline-variant)]' : ''}`}>
                              <span className="text-xs font-semibold text-[var(--color-secondary)]">{c.campo}</span>
                              <span className="text-xs text-red-500 line-through truncate">{c.antes}</span>
                              <span className="text-xs font-semibold text-emerald-600 truncate">{c.despues}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-[var(--color-secondary)] italic">Sin cambios detectados en los datos.</p>
                    )}
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <button
                      onClick={() => setModalAprobar(s)}
                      disabled={procesando === s._id}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold
                        bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100
                        disabled:opacity-50 transition-all cursor-pointer">
                      <CheckCircle2 size={13} /> Aprobar
                    </button>
                    <button
                      onClick={() => { setModalRechazo(s._id); setMotivoRechazo(''); }}
                      disabled={procesando === s._id}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold
                        bg-red-50 text-red-600 border border-red-200 hover:bg-red-100
                        disabled:opacity-50 transition-all cursor-pointer">
                      <XCircle size={13} /> Rechazar
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal: Confirmar aprobación */}
      <AnimatePresence>
        {modalAprobar && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setModalAprobar(null)}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }} transition={{ duration: 0.2, ease: [0.22,1,0.36,1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-7 py-6 text-center">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={24} className="text-emerald-600" />
                </div>
                <h3 className="font-bold text-lg text-[var(--color-on-surface)] mb-2">Aprobar cambios</h3>
                <p className="text-sm text-[var(--color-secondary)]">
                  Se aplicarán los cambios solicitados por{' '}
                  <strong className="text-[var(--color-on-surface)]">{modalAprobar.nombre}</strong>.
                  El negocio será notificado.
                </p>
              </div>
              <div className="px-7 pb-6 flex gap-3">
                <button onClick={() => setModalAprobar(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--color-outline-variant)] text-sm font-semibold
                    text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all cursor-pointer">
                  Cancelar
                </button>
                <button onClick={() => resolver(modalAprobar._id, 'aprobar')} disabled={procesando === modalAprobar._id}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold
                    disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2 transition-all">
                  {procesando === modalAprobar._id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                  Aprobar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Motivo de rechazo */}
      <AnimatePresence>
        {modalRechazo && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setModalRechazo(null)}>
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }} transition={{ duration: 0.2, ease: [0.22,1,0.36,1] }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-7 py-5 border-b border-[var(--color-outline-variant)] flex items-center justify-between bg-red-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center">
                    <XCircle size={17} className="text-red-600" />
                  </div>
                  <h3 className="font-bold text-base text-[var(--color-on-surface)]">Rechazar solicitud</h3>
                </div>
                <button onClick={() => setModalRechazo(null)} className="p-1.5 rounded-lg hover:bg-black/5 text-[var(--color-secondary)] cursor-pointer">
                  <X size={16} />
                </button>
              </div>
              <div className="px-7 py-6">
                <label className="text-[10.5px] font-black uppercase tracking-[0.1em] text-[var(--color-secondary)] block mb-2">
                  Motivo del rechazo <span className="text-red-400">(recomendado)</span>
                </label>
                <textarea
                  value={motivoRechazo} onChange={e => setMotivoRechazo(e.target.value)}
                  rows={3} placeholder="Explica al negocio por qué se rechaza la solicitud..."
                  className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm
                    outline-none focus:ring-2 focus:ring-red-200 focus:border-red-300 resize-none
                    text-[var(--color-on-surface)] transition-all"
                />
              </div>
              <div className="px-7 pb-6 flex gap-3">
                <button onClick={() => setModalRechazo(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--color-outline-variant)] text-sm font-semibold
                    text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all cursor-pointer">
                  Cancelar
                </button>
                <button onClick={() => resolver(modalRechazo, 'rechazar', motivoRechazo)} disabled={procesando === modalRechazo}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold
                    disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2 transition-all">
                  {procesando === modalRechazo ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                  Rechazar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────
export default function AdminPanel() {
  usePageTitle('Panel Admin', 'Gestión y supervisión de la plataforma Ethereal Concierge.');
  const { logout, usuario } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [sidebarAbierto, setSidebarAbierto] = useState(false);

  const TABS = {
    dashboard:   <TabDashboard />,
    negocios:    <TabNegocios />,
    usuarios:    <TabUsuarios />,
    reservas:    <TabReservas />,
    tickets:     <TabTickets />,
    solicitudes: <TabSolicitudes />,
    reportes:    <TabReportes />,
    anuncios:    <TabAnuncios />,
  };

  return (
    <div className="min-h-screen bg-[var(--color-surface)] flex">
      <Sidebar
        tab={tab} setTab={setTab}
        onLogout={() => { logout(); navigate('/'); }}
        abierto={sidebarAbierto}
        onCerrar={() => setSidebarAbierto(false)}
      />

      <div className="flex-1 lg:ml-64 min-w-0">
        {/* Topbar */}
        <header className="fixed top-0 left-0 right-0 lg:left-64 z-40 bg-[var(--color-surface)]/80 backdrop-blur-lg border-b border-[var(--color-outline-variant)] px-4 md:px-8 py-4 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            {/* Hamburguesa mobile */}
            <button onClick={() => setSidebarAbierto(true)}
              className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full bg-[var(--color-primary)] text-white shadow-md hover:opacity-90 transition-all">
              <Menu size={20} />
            </button>
            <h2 className="font-bold text-[var(--color-secondary)] text-sm capitalize">
              {NAV.find(n => n.id === tab)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {usuario?.nombre?.[0]?.toUpperCase() ?? 'A'}
            </div>
            <span className="hidden sm:block text-sm font-medium text-[var(--color-secondary)]">{usuario?.nombre}</span>
          </div>
        </header>

        <main className="mt-16 p-4 md:p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}>
              {TABS[tab]}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}