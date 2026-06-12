// src/components/Finanzas.jsx
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Download, PlusCircle, Edit2, ArrowUpRight,
  CheckCircle2, Clock, AlertCircle, Plus,
  Hotel, Eraser, Loader2, FileText
} from 'lucide-react';
import { obtenerFinanzasNegocio } from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

function IconTx({ icon, iconBg, iconColor }) {
  return (
    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${iconBg} ${iconColor}`}>
      {icon === 'hotel'             && <Hotel size={18} />}
      {icon === 'cleaning_services' && <Eraser size={18} />}
      {icon === 'warning'           && <AlertCircle size={18} />}
    </div>
  );
}

function BadgeTipo({ type }) {
  const estilos = {
    INCOME:  'bg-[var(--color-primary-container)] text-[var(--color-primary)]',
    EXPENSE: 'bg-[var(--color-surface-container)] text-[var(--color-secondary)]',
    ALERT:   'bg-red-100 text-red-600',
  };
  const labels = { INCOME: 'INGRESO', EXPENSE: 'GASTO', ALERT: 'ALERTA' };
  return (
    <span className={`px-3 py-1 rounded-full text-[9px] font-bold tracking-wider ${estilos[type] ?? estilos.EXPENSE}`}>
      {labels[type] ?? type}
    </span>
  );
}

// ── Exportar PDF — Diseño Editorial ──────────────────────────
function exportarPDF(datos) {
  const { resumen, transacciones } = datos;
  const doc  = new jsPDF({ unit: 'mm', format: 'a4' });
  const hoy  = new Date();
  const fechaStr   = hoy.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });
  const mesStr     = hoy.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
  const refId      = `EC-${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,'0')}-${String(Math.floor(Math.random()*900+100))}`;
  const docId      = `#EC-${Math.floor(Math.random()*90000000+10000000)}`;

  const W    = 210;
  const PRIMARY   = [26, 122, 90];
  const PLIGHT    = [232, 245, 240];
  const DARK      = [26, 46, 43];
  const GRAY      = [110, 127, 124];
  const ZINC      = [244, 246, 245];

  // ── Fondo blanco ──
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, 297, 'F');

  // ── Acento decorativo esquina superior derecha ──
  doc.setFillColor(...PLIGHT);
  doc.roundedRect(150, 0, 60, 60, 30, 30, 'F');

  // ── Logo / icono ──
  doc.setFillColor(...PRIMARY);
  doc.roundedRect(14, 16, 14, 14, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('EC', 21, 25, { align: 'center' });

  // ── Nombre empresa ──
  doc.setTextColor(...PRIMARY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('THE ETHEREAL CONCIERGE', 32, 25);

  // ── Badge Documento Oficial ──
  doc.setFillColor(...PLIGHT);
  doc.roundedRect(148, 15, 48, 7, 3, 3, 'F');
  doc.setTextColor(...PRIMARY);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('DOCUMENTO OFICIAL', 172, 20, { align: 'center' });

  // ── Referencia ──
  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('REFERENCIA', 196, 27, { align: 'right' });
  doc.setTextColor(...DARK);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(refId, 196, 32, { align: 'right' });

  // ── Título principal ──
  doc.setTextColor(...DARK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text('Reporte Financiero', 14, 50);
  doc.setTextColor(...PRIMARY);
  doc.setFontSize(28);
  doc.text('Mensual', 14, 62);

  // ── Línea separadora del título ──
  doc.setDrawColor(...PRIMARY);
  doc.setLineWidth(0.5);
  doc.line(14, 67, 26, 67);
  doc.setTextColor(...GRAY);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(mesStr.toUpperCase() + ' — ETHEREAL CONCIERGE', 30, 67);

  // ── KPI Cards (4 columnas) ──
  const kpis = [
    { label: 'INGRESOS TOTALES', value: `S/ ${resumen.totalIngresos.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`, sub: `+${resumen.confirmadas} confirmadas`, highlight: false },
    { label: 'RESERVAS',         value: `${resumen.totalReservas}`,  sub: `${resumen.totalReservas > 0 ? Math.round(((resumen.confirmadas + resumen.completadas) / resumen.totalReservas) * 100) : 0}% Ocup.`, highlight: false },
    { label: 'COMISIÓN (3%)',    value: `S/ ${(resumen.totalIngresos * 0.03).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`, sub: '3% margen', highlight: false },
    { label: 'BALANCE',          value: `S/ ${resumen.balance.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`, sub: 'Disponible', highlight: true },
  ];

  const cardW = 43; const cardH = 28; const cardY = 75; const gap = 3;
  kpis.forEach((k, i) => {
    const x = 14 + i * (cardW + gap);
    if (k.highlight) {
      doc.setFillColor(...PLIGHT);
      doc.roundedRect(x, cardY, cardW, cardH, 3, 3, 'F');
      doc.setDrawColor(...PRIMARY);
      doc.setLineWidth(0.3);
      doc.roundedRect(x, cardY, cardW, cardH, 3, 3, 'S');
    } else {
      doc.setFillColor(...ZINC);
      doc.roundedRect(x, cardY, cardW, cardH, 3, 3, 'F');
    }
    doc.setTextColor(...PRIMARY);
    doc.setFontSize(6);
    doc.setFont('helvetica', 'bold');
    doc.text(k.label, x + 4, cardY + 7);
    doc.setTextColor(...DARK);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(k.value, x + 4, cardY + 16);
    doc.setTextColor(...GRAY);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(k.sub, x + 4, cardY + 22);
  });

  // ── Estadísticas de reservas ──
  doc.setTextColor(...DARK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Estadísticas de reservas', 14, 118);

  autoTable(doc, {
    startY: 122,
    head: [['Indicador', 'Valor']],
    body: [
      ['Total reservas',       resumen.totalReservas],
      ['Confirmadas',          resumen.confirmadas],
      ['Completadas',          resumen.completadas],
      ['Canceladas',           resumen.canceladas],
      ['Pendientes',           resumen.pendientes ?? 0],
      ['Tasa de ocupación',    `${resumen.totalReservas > 0 ? Math.round(((resumen.confirmadas + resumen.completadas) / resumen.totalReservas) * 100) : 0}%`],
      ['Tasa de cancelación',  `${resumen.totalReservas > 0 ? Math.round((resumen.canceladas / resumen.totalReservas) * 100) : 0}%`],
      ['Precio por slot',      `S/ ${resumen.precioPorSlot}`],
    ],
    headStyles: { fillColor: PRIMARY, textColor: [255,255,255], fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: DARK },
    alternateRowStyles: { fillColor: ZINC },
    columnStyles: { 0: { cellWidth: 100 }, 1: { cellWidth: 82, halign: 'right' } },
    margin: { left: 14, right: 14 },
    tableLineColor: [230, 230, 230],
    tableLineWidth: 0.1,
  });

  // ── Transacciones ──
  if (transacciones && transacciones.length > 0) {
    const afterStats = doc.lastAutoTable.finalY + 10;
    doc.setTextColor(...DARK);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Transacciones recientes', 14, afterStats);

    autoTable(doc, {
      startY: afterStats + 4,
      head: [['Cliente / Entidad', 'Detalle', 'Fecha', 'Tipo', 'Monto']],
      body: transacciones.map(tx => [
        tx.entity,
        tx.subtext ?? '—',
        tx.date,
        tx.type === 'INCOME' ? 'Ingreso' : tx.type === 'EXPENSE' ? 'Gasto' : 'Alerta',
        tx.amount > 0 ? `+S/ ${tx.amount}` : tx.amount === 0 ? '—' : `-S/ ${Math.abs(tx.amount)}`,
      ]),
      headStyles: { fillColor: PRIMARY, textColor: [255,255,255], fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 8, textColor: DARK },
      alternateRowStyles: { fillColor: ZINC },
      columnStyles: { 4: { halign: 'right' } },
      margin: { left: 14, right: 14 },
      tableLineColor: [230, 230, 230],
      tableLineWidth: 0.1,
    });
  }

  // ── Línea separadora footer ──
  const footerY = 262;
  doc.setDrawColor(...PRIMARY);
  doc.setLineWidth(0.4);
  doc.line(14, footerY, W - 14, footerY);

  // ── Footer izquierda ──
  doc.setTextColor(...PRIMARY);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('✓ VALIDADO POR ETHEREAL CONCIERGE', 14, footerY + 7);

  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('CONTACTO', 14, footerY + 14);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...DARK);
  doc.text('soporte@ethereal.com', 14, footerY + 18);

  doc.setTextColor(...GRAY);
  doc.setFont('helvetica', 'bold');
  doc.text('PLATAFORMA', 60, footerY + 14);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...DARK);
  doc.text('etherealconcierge.app', 60, footerY + 18);

  // ── Footer derecha — box ──
  doc.setFillColor(...PLIGHT);
  doc.roundedRect(130, footerY + 4, 66, 16, 2, 2, 'F');
  doc.setDrawColor(...PRIMARY);
  doc.setLineWidth(0.2);
  doc.roundedRect(130, footerY + 4, 66, 16, 2, 2, 'S');

  doc.setTextColor(...GRAY);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('DOCUMENT ID', 133, footerY + 10);
  doc.setTextColor(...PRIMARY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text(docId, 193, footerY + 10, { align: 'right' });

  doc.setTextColor(...GRAY);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('GENERATED ON', 133, footerY + 16);
  doc.setTextColor(...DARK);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(fechaStr, 193, footerY + 16, { align: 'right' });

  // ── Copyright ──
  doc.setTextColor(180, 180, 180);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'normal');
  doc.text('© ' + hoy.getFullYear() + ' THE ETHEREAL CONCIERGE • DOCUMENTO CONFIDENCIAL', W / 2, 285, { align: 'center' });

  doc.save(`reporte-financiero-ethereal-${hoy.toISOString().slice(0,7)}.pdf`);
}

export default function Finanzas() {
  const [datos, setDatos]           = useState(null);
  const [cargando, setCargando]     = useState(true);
  const [error, setError]           = useState('');
  const [exportando, setExportando] = useState(false);

  const handleExportar = () => {
    if (!datos) return;
    setExportando(true);
    try { exportarPDF(datos); }
    catch (e) { console.error('Error al exportar PDF:', e); }
    finally { setExportando(false); }
  };

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await obtenerFinanzasNegocio();
        setDatos(data);
      } catch (err) {
        setError(err.response?.data?.mensaje || 'Error al cargar finanzas.');
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  if (cargando) return (
    <div className="flex items-center justify-center py-32">
      <Loader2 size={36} className="animate-spin text-[var(--color-primary)]" />
    </div>
  );

  if (error) return (
    <div className="py-16 text-center">
      <p className="text-red-500 font-medium">{error}</p>
    </div>
  );

  const { resumen, transacciones } = datos;

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants}
      className="flex flex-col gap-8 pb-12">

      {/* ── Botón exportar PDF ── */}
      <div className="flex justify-end">
        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          onClick={handleExportar} disabled={exportando}
          className="flex items-center gap-2 px-6 py-3 bg-[var(--color-primary)] text-white rounded-full font-bold text-sm shadow-lg hover:opacity-90 transition-all disabled:opacity-60">
          {exportando
            ? <><Loader2 size={15} className="animate-spin" /> Generando PDF...</>
            : <><FileText size={15} /> Exportar PDF</>
          }
        </motion.button>
      </div>
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <motion.div variants={itemVariants}
          className="md:col-span-2 bg-[var(--color-primary)] rounded-2xl p-8 text-white shadow-xl relative overflow-hidden flex flex-col justify-between h-64">
          <div className="relative z-10">
            <span className="text-sm font-medium opacity-80 uppercase tracking-widest">Balance disponible</span>
            <div className="text-5xl font-bold mt-2 tracking-tight">
              S/{resumen.balance.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
            <div className="flex gap-3">
              <button className="bg-white text-[var(--color-primary)] px-6 py-3 rounded-full font-semibold text-sm hover:opacity-90 transition-all active:scale-95 shadow-lg flex items-center gap-2">
                <Download size={14} /> Retirar
              </button>
              <button className="bg-white/20 text-white px-6 py-3 rounded-full font-semibold text-sm hover:bg-white/30 transition-all active:scale-95">
                Estado de cuenta
              </button>
            </div>
            <div className="text-right">
              <span className="block text-xs opacity-70 uppercase tracking-widest font-bold">Próximo pago</span>
              <span className="text-lg font-semibold">Fin de mes</span>
            </div>
          </div>
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
        </motion.div>

        {/* Próximo cobro */}
        <motion.div variants={itemVariants}
          className="bg-[var(--color-surface-container-lowest)] rounded-2xl p-8 shadow-[var(--shadow-editorial)] border border-[var(--color-outline-variant)] flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-[var(--color-secondary-container)] rounded-full">
                <Clock className="w-5 h-5 text-[var(--color-secondary)]" />
              </div>
              <span className="text-[10px] font-bold text-[var(--color-primary)] bg-[var(--color-primary-container)] px-3 py-1 rounded-full uppercase tracking-wider">
                Pendiente
              </span>
            </div>
            <span className="text-sm font-medium text-[var(--color-secondary)]">Próximo cobro estimado</span>
            <div className="text-3xl font-bold mt-1 text-[var(--color-on-surface)]">
              S/{resumen.totalIngresos.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="pt-4 border-t border-[var(--color-outline-variant)]">
            <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
              Generado desde {resumen.confirmadas + resumen.completadas} reservas activas este mes.
            </p>
          </div>
        </motion.div>
      </section>

      {/* ── Estadísticas rápidas ── */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total reservas', value: resumen.totalReservas, color: 'text-[var(--color-on-surface)]' },
          { label: 'Confirmadas',    value: resumen.confirmadas,   color: 'text-[var(--color-primary)]' },
          { label: 'Completadas',    value: resumen.completadas,   color: 'text-[var(--color-secondary)]' },
          { label: 'Canceladas',     value: resumen.canceladas,    color: 'text-red-500' },
        ].map(s => (
          <motion.div key={s.label} variants={itemVariants}
            className="bg-[var(--color-surface-container-lowest)] p-5 rounded-2xl border border-[var(--color-outline-variant)] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)] mb-1">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
          </motion.div>
        ))}
      </section>

      {/* ── Transacciones + Métodos de pago ── */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Transacciones reales */}
        <motion.div variants={itemVariants}
          className="lg:col-span-2 bg-[var(--color-surface-container-lowest)] rounded-2xl p-8 shadow-[var(--shadow-editorial)] border border-[var(--color-outline-variant)]">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold tracking-tight text-[var(--color-on-surface)]">Transacciones recientes</h3>
            <button className="text-sm font-semibold text-[var(--color-primary)] hover:underline">Ver historial</button>
          </div>

          {transacciones.length === 0 ? (
            <p className="text-center text-[var(--color-secondary)] py-8">No hay transacciones aún.</p>
          ) : (
            <div className="space-y-1">
              <div className="grid grid-cols-4 text-[var(--color-secondary)] text-[10px] font-bold uppercase tracking-widest pb-4">
                <div className="col-span-1">Entidad / Cliente</div>
                <div>Fecha</div>
                <div>Tipo</div>
                <div className="text-right">Monto</div>
              </div>
              <div className="divide-y divide-[var(--color-outline-variant)]">
                {transacciones.map(tx => (
                  <div key={tx.id} className="grid grid-cols-4 py-4 items-center">
                    <div className="col-span-1 flex items-center gap-3">
                      <IconTx icon={tx.icon} iconBg={tx.iconBg} iconColor={tx.iconColor} />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[var(--color-on-surface)] truncate">{tx.entity}</div>
                        <div className="text-[10px] text-[var(--color-secondary)] font-medium truncate">{tx.subtext}</div>
                      </div>
                    </div>
                    <div className="text-sm text-[var(--color-secondary)] font-medium">{tx.date}</div>
                    <div><BadgeTipo type={tx.type} /></div>
                    <div className={`text-right font-bold text-sm ${tx.amount > 0 ? 'text-[var(--color-primary)]' : 'text-[var(--color-on-surface)]'}`}>
                      {tx.amount > 0 ? `+S/${tx.amount}` : tx.amount === 0 ? '—' : `-S/${Math.abs(tx.amount)}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Métodos de pago */}
        <motion.div variants={itemVariants}
          className="bg-[var(--color-surface-container-low)] rounded-2xl p-8 border border-[var(--color-outline-variant)]">
          <div className="flex items-center justify-between mb-6">
            <h4 className="font-bold text-sm text-[var(--color-on-surface)]">Métodos de pago</h4>
            <button className="text-[var(--color-primary)] hover:opacity-70 transition-opacity">
              <PlusCircle className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-4">
            {[
              { label: 'VISA', bg: '#1A1F71', last: '9012', exp: '12/25', primary: true  },
              { label: 'MC',   bg: '#EB001B', last: '4421', exp: '08/26', primary: false },
            ].map(card => (
              <div key={card.last}
                className="bg-[var(--color-surface-container-lowest)] p-4 rounded-2xl flex items-center justify-between shadow-sm border border-[var(--color-outline-variant)]">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-8 rounded flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0"
                    style={{ backgroundColor: card.bg }}>
                    {card.label}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[var(--color-on-surface)]">•••• {card.last}</div>
                    <div className="text-[10px] text-[var(--color-secondary)] font-medium">Vence {card.exp}</div>
                  </div>
                </div>
                {card.primary
                  ? <span className="text-[10px] font-bold text-[var(--color-primary)]">PRINCIPAL</span>
                  : <button className="text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                }
              </div>
            ))}
          </div>

          {/* Info precio por slot */}
          <div className="mt-6 p-4 bg-[var(--color-primary-container)]/30 rounded-2xl">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-primary)] mb-1">Precio por slot</p>
            <p className="text-2xl font-bold text-[var(--color-primary)]">S/{resumen.precioPorSlot}</p>
            <p className="text-xs text-[var(--color-secondary)] mt-1">Por cada reserva confirmada</p>
          </div>
        </motion.div>
      </section>

      {/* ── Insights ── */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div variants={itemVariants}
          className="bg-white rounded-2xl p-6 shadow-sm border border-[var(--color-outline-variant)] flex flex-col gap-4">
          <span className="text-[10px] font-bold text-[var(--color-secondary)] tracking-wider uppercase">Total ingresos</span>
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold tracking-tight text-[var(--color-on-surface)]">
              S/{resumen.totalIngresos.toLocaleString('es-PE')}
            </div>
            <span className="text-xs text-[var(--color-primary)] font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Total
            </span>
          </div>
          <div className="h-1.5 bg-[var(--color-surface-container)] rounded-full overflow-hidden">
            <div className="h-full bg-[var(--color-primary)] rounded-full"
              style={{ width: resumen.totalReservas > 0 ? `${(resumen.confirmadas / resumen.totalReservas) * 100}%` : '0%' }} />
          </div>
        </motion.div>

        <motion.div variants={itemVariants}
          className="bg-white rounded-2xl p-6 shadow-sm border border-[var(--color-outline-variant)] flex flex-col gap-4">
          <span className="text-[10px] font-bold text-[var(--color-secondary)] tracking-wider uppercase">Tasa de cancelación</span>
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold tracking-tight text-[var(--color-on-surface)]">
              {resumen.totalReservas > 0 ? Math.round((resumen.canceladas / resumen.totalReservas) * 100) : 0}%
            </div>
            <span className="text-xs text-red-500 font-bold flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" /> Canceladas
            </span>
          </div>
          <div className="h-1.5 bg-[var(--color-surface-container)] rounded-full overflow-hidden">
            <div className="h-full bg-red-400 rounded-full"
              style={{ width: resumen.totalReservas > 0 ? `${(resumen.canceladas / resumen.totalReservas) * 100}%` : '0%' }} />
          </div>
        </motion.div>
      </section>

      {/* FAB */}
      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        className="fixed bottom-10 right-10 bg-[var(--color-primary)] text-white w-16 h-16 rounded-full flex items-center justify-center shadow-2xl z-50 group">
        <Plus className="w-8 h-8 group-hover:rotate-90 transition-transform duration-300" />
      </motion.button>
    </motion.div>
  );
}