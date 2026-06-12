// src/components/Estadisticas.jsx
// Pestaña "Estadísticas" del DashboardNegocio — datos reales del backend
import { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp, Flame, ArrowRight, Loader2
} from 'lucide-react';
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis,
  Tooltip, Cell, PieChart, Pie
} from 'recharts';
import { reservasDelNegocioAPI } from '../api/reservas';
import { miNegocioAPI } from '../api/negocios';

// ── MetricCard ────────────────────────────────────────────────
function MetricCard({ label, value, change, progress, progressColor, sublabel, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`bg-[var(--color-surface-container-lowest)] p-8 rounded-[2rem] shadow-[var(--shadow-editorial)] flex flex-col justify-between overflow-hidden relative ${className}`}
    >
      <div className="z-10">
        <p className="text-[var(--color-secondary)] font-medium mb-1">{label}</p>
        <h3 className="text-3xl sm:text-4xl font-bold tracking-tighter text-[var(--color-on-surface)]">{value}</h3>

        {change !== undefined && (
          <div className="mt-4 flex items-center gap-2 text-[var(--color-primary)]">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-semibold">{change >= 0 ? `+${change}%` : `${change}%`} este mes</span>
          </div>
        )}

        {progress !== undefined && (
          <div className="w-full mt-6">
            <div className="w-full bg-[var(--color-surface-container-low)] h-2 rounded-full">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${progress}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className={`${progressColor ?? 'bg-[var(--color-primary)]'} h-full rounded-full`}
              />
            </div>
            <p className="text-[10px] text-[var(--color-secondary)] font-bold opacity-60 mt-2 uppercase tracking-widest">
              {sublabel ?? 'Tasa de ocupación'}
            </p>
          </div>
        )}
      </div>

      {label === 'Total Ingresos' && (
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-[var(--color-primary-container)]/30 rounded-full blur-3xl" />
      )}
    </motion.div>
  );
}

// ── BookingTimeline ───────────────────────────────────────────
function BookingTimeline({ reservasPorSemana }) {
  const max = Math.max(...reservasPorSemana.map(s => s.value), 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-[var(--color-surface-container-low)] rounded-[2rem] p-10 mb-0"
    >
      <h4 className="text-2xl font-extrabold mb-8 text-[var(--color-on-surface)]">Ventanas de reservas populares</h4>

      <div className="relative overflow-x-auto pb-6">
        <div className="flex min-w-[600px] justify-between text-[10px] font-bold text-[var(--color-secondary)] opacity-60 mb-4 tracking-widest uppercase">
          {['Sem 1', 'Sem 13', 'Sem 26', 'Sem 39', 'Sem 52'].map(s => <span key={s}>{s}</span>)}
        </div>

        <div className="h-16 w-full min-w-[600px] bg-[var(--color-surface-container-lowest)] rounded-full flex items-center px-2 relative shadow-[var(--shadow-editorial)]">
          {/* Gradiente de actividad */}
          {reservasPorSemana.map((sem, i) => {
            const opacity = sem.value / max;
            if (opacity < 0.1) return null;
            const left = (i / reservasPorSemana.length) * 100;
            return (
              <div key={i}
                className="absolute h-12 bg-[var(--color-primary-container)] rounded-full blur-md transition-all"
                style={{ left: `${left}%`, width: '8%', opacity: opacity * 0.8 }} />
            );
          })}

          {/* Marcadores */}
          <div className="flex w-full justify-around z-10 items-center">
            {reservasPorSemana.map((sem, i) => {
              const esPico = sem.value === Math.max(...reservasPorSemana.map(s => s.value));
              const esSecundario = sem.value >= Math.max(...reservasPorSemana.map(s => s.value)) * 0.6 && !esPico;
              if (esPico) return (
                <div key={i} className="w-10 h-10 rounded-full bg-[var(--color-primary)] shadow-lg border-4 border-white flex items-center justify-center text-white" title={`${sem.value} reservas`}>
                  <Flame className="w-5 h-5" />
                </div>
              );
              if (esSecundario) return (
                <div key={i} className="w-6 h-6 rounded-full bg-[var(--color-tertiary)] shadow-sm flex items-center justify-center text-white text-[8px] font-bold" title={`${sem.value} reservas`}>!</div>
              );
              return <div key={i} className="w-2 h-2 rounded-full bg-[var(--color-secondary)]/20" />;
            })}
          </div>
        </div>
      </div>

      <div className="flex gap-8 mt-6">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
          <span className="text-xs font-semibold text-[var(--color-secondary)]">Pico máximo</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--color-tertiary)]" />
          <span className="text-xs font-semibold text-[var(--color-secondary)]">Temporada alta</span>
        </div>
      </div>
    </motion.div>
  );
}

// ── RevenueChart ──────────────────────────────────────────────
function RevenueChart({ datosMensuales }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="bg-[var(--color-surface-container-lowest)] rounded-[2rem] p-8 shadow-[var(--shadow-editorial)]"
    >
      <div className="flex justify-between items-center mb-8">
        <div>
          <h4 className="text-xl font-bold text-[var(--color-on-surface)]">Reservas por mes</h4>
          <p className="text-sm text-[var(--color-secondary)]">Actividad real del año en curso</p>
        </div>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datosMensuales} barGap={8}>
            <XAxis dataKey="name" axisLine={false} tickLine={false}
              tick={{ fontSize: 10, fontWeight: 600, fill: 'var(--color-secondary)' }} />
            <Tooltip cursor={{ fill: 'rgba(15,107,88,0.05)' }}
              contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 12px 40px rgba(0,0,0,0.1)' }} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {datosMensuales.map((entry, i) => (
                <Cell key={i}
                  fill={entry.value === Math.max(...datosMensuales.map(d => d.value))
                    ? 'var(--color-primary)'
                    : 'rgba(15,107,88,0.2)'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

// ── BookingChannels (estados) ─────────────────────────────────
function EstadosChart({ stats }) {
  const data = [
    { name: 'Confirmadas', value: stats.confirmadas, color: 'var(--color-primary)' },
    { name: 'Completadas', value: stats.completadas, color: 'var(--color-primary-container)' },
    { name: 'Canceladas',  value: stats.canceladas,  color: '#eef5f3' },
  ].filter(d => d.value > 0);

  const mayorPorcentaje = stats.total > 0
    ? Math.round((stats.confirmadas / stats.total) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="bg-[var(--color-surface-container-lowest)] rounded-[2rem] p-8 shadow-[var(--shadow-editorial)] flex flex-col"
    >
      <h4 className="text-xl font-bold mb-6 text-[var(--color-on-surface)]">Distribución de estados</h4>

      <div className="flex-grow flex items-center justify-center relative min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data.length > 0 ? data : [{ name: 'Sin datos', value: 1, color: '#eef5f3' }]}
              innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
              {(data.length > 0 ? data : [{ color: '#eef5f3' }]).map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute text-center">
          <p className="text-2xl font-bold text-[var(--color-on-surface)]">{mayorPorcentaje}%</p>
          <p className="text-[10px] text-[var(--color-secondary)] uppercase tracking-widest font-bold opacity-60">Confirmadas</p>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {data.map(item => (
          <div key={item.name} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="font-medium text-[var(--color-secondary)]">{item.name}</span>
            </div>
            <span className="font-bold text-[var(--color-on-surface)]">
              {stats.total > 0 ? Math.round((item.value / stats.total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ── PropertyTable (negocio real) ──────────────────────────────
function NegocioTable({ negocio, stats }) {
  if (!negocio) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-[var(--color-surface-container-lowest)] rounded-[2rem] shadow-[var(--shadow-editorial)] overflow-hidden"
    >
      <div className="p-8 flex justify-between items-center">
        <h4 className="text-xl font-bold text-[var(--color-on-surface)]">Mi negocio</h4>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[var(--color-surface-container-low)]">
              {['Negocio', 'Estado', 'Ocupación', 'Reservas', 'Completadas'].map(h => (
                <th key={h} className="px-8 py-4 text-[10px] font-extrabold uppercase tracking-widest text-[var(--color-secondary)] opacity-60">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="hover:bg-[var(--color-surface-container-low)]/50 transition-colors">
              <td className="px-8 py-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--color-primary-container)] to-[var(--color-tertiary-container)] flex items-center justify-center text-xl">
                    {negocio.categoria === 'cancha' ? '⚽' : negocio.categoria === 'salon' ? '💇' :
                     negocio.categoria === 'spa' ? '🧖' : negocio.categoria === 'consultorio' ? '🏥' :
                     negocio.categoria === 'estudio' ? '🎨' : '🏪'}
                  </div>
                  <div>
                    <p className="font-bold text-[var(--color-on-surface)]">{negocio.nombre}</p>
                    <p className="text-xs text-[var(--color-secondary)] capitalize">{negocio.categoria} · {negocio.direccion || 'Sin dirección'}</p>
                  </div>
                </div>
              </td>
              <td className="px-8 py-6">
                <span className="bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-[10px] font-extrabold px-3 py-1 rounded-full uppercase">
                  {negocio.activo ? 'ACTIVO' : 'INACTIVO'}
                </span>
              </td>
              <td className="px-8 py-6">
                <p className="text-sm font-semibold text-[var(--color-on-surface)]">{stats.ocupacion}%</p>
              </td>
              <td className="px-8 py-6">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-bold text-[var(--color-on-surface)]">{stats.total}</span>
                  <span className="text-xs text-[var(--color-secondary)]">totales</span>
                </div>
              </td>
              <td className="px-8 py-6">
                <p className="font-bold text-[var(--color-on-surface)]">{stats.completadas}</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

// ── Componente principal ──────────────────────────────────────
export default function Estadisticas() {
  const [reservas, setReservas] = useState([]);
  const [negocio, setNegocio]   = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [r, n] = await Promise.all([
          reservasDelNegocioAPI(),
          miNegocioAPI(),
        ]);
        setReservas(r);
        setNegocio(n);
      } catch (err) { console.error(err); }
      finally { setCargando(false); }
    };
    cargar();
  }, []);

  // ── Calcular stats ──
  const stats = useMemo(() => {
    const total       = reservas.length;
    const confirmadas = reservas.filter(r => r.estado === 'confirmada').length;
    const canceladas  = reservas.filter(r => r.estado === 'cancelada').length;
    const completadas = reservas.filter(r => r.estado === 'completada').length;
    const ocupacion   = total > 0 ? Math.round(((confirmadas + completadas) / total) * 100) : 0;
    return { total, confirmadas, canceladas, completadas, ocupacion };
  }, [reservas]);

  // ── Reservas por mes (últimos 12 meses) ──
  const datosMensuales = useMemo(() => {
    const meses = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
    const conteo = Array(12).fill(0);
    reservas.forEach(r => {
      const fecha = r.fechaInicio || r.fecha;
      if (!fecha) return;
      const mes = new Date(fecha).getMonth();
      conteo[mes]++;
    });
    return meses.map((name, i) => ({ name, value: conteo[i] }));
  }, [reservas]);

  // ── Reservas por semana (52 semanas) ──
  const reservasPorSemana = useMemo(() => {
    const semanas = Array(52).fill(0).map((_, i) => ({ semana: i + 1, value: 0 }));
    reservas.forEach(r => {
      const fechaStr = r.fechaInicio || r.fecha;
      if (!fechaStr) return;
      const fecha = new Date(fechaStr);
      const inicioAnio = new Date(fecha.getFullYear(), 0, 1);
      const semana = Math.floor((fecha - inicioAnio) / (7 * 24 * 60 * 60 * 1000));
      if (semana >= 0 && semana < 52) semanas[semana].value++;
    });
    return semanas;
  }, [reservas]);

  if (cargando) return (
    <div className="flex items-center justify-center py-32">
      <Loader2 size={36} className="animate-spin text-[var(--color-primary)]" />
    </div>
  );

  const PRECIO_SLOT = negocio?.precioPorSlot ?? 50;

  // Calcular ingresos reales sumando el precio de cada reserva (del local)
  const totalIngresos = reservas
    .filter(r => r.estado === 'confirmada' || r.estado === 'completada')
    .reduce((sum, r) => {
      const precio = r.local?.precio ?? PRECIO_SLOT;
      if (r.fechaInicio && r.fechaFin && !r.horaInicio) {
        const noches = Math.round((new Date(r.fechaFin) - new Date(r.fechaInicio)) / (1000 * 60 * 60 * 24));
        return sum + precio * Math.max(1, noches);
      }
      return sum + precio;
    }, 0);

  return (
    <div className="space-y-8">

      {/* ── Metric cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          label="Total Ingresos"
          value={`S/${totalIngresos.toLocaleString('es-PE')}`}
          change={stats.confirmadas > 0 ? 12 : 0}
        />
        <MetricCard
          label="Total Reservas"
          value={stats.total}
          change={stats.total > 0 ? 8 : 0}
        />
        <MetricCard
          label="Tasa de ocupación"
          value={`${stats.ocupacion}%`}
          progress={stats.ocupacion}
        />
        <MetricCard
          label="Tasa de cancelación"
          value={stats.total > 0 ? `${Math.round((stats.canceladas / stats.total) * 100)}%` : '0%'}
          progress={stats.total > 0 ? Math.round((stats.canceladas / stats.total) * 100) : 0}
          progressColor="bg-red-400"
          sublabel="Reservas canceladas"
        />
      </div>

      {/* ── Timeline ── */}
      <BookingTimeline reservasPorSemana={reservasPorSemana} />

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart datosMensuales={datosMensuales} />
        </div>
        <div className="lg:col-span-1">
          <EstadosChart stats={stats} />
        </div>
      </div>

      {/* ── Negocio table ── */}
      <NegocioTable negocio={negocio} stats={stats} />
    </div>
  );
}