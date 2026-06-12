// src/pages/NegocioDetalle.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Star, MapPin, Clock, Phone, Users,
  Loader2, CheckCircle2, ChevronLeft, ChevronRight,
  Heart, CalendarDays, User, Search,
  Dumbbell, Scissors, Sparkles, Stethoscope,
  Palette, Store, ArrowLeft, CheckCircle, Tag, Flag, AlertTriangle, X,
  MessageCircle
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatWidget from '../components/ChatWidget';
import { obtenerNegocioAPI } from '../api/negocios';
import { obtenerLocalAPI } from '../api/locales';
import { crearReservaAPI, obtenerDisponibilidadAPI, calendarioNegocioAPI } from '../api/reservas';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const HOSPEDAJE_CATS = ['casa','departamento','habitacion','hostal','hotel','cabaña'];
const LOCAL_CATS     = ['local','estudio','oficina','edificio','almacen','consultorio'];

function inferirTipo(local) {
  if (local?.tipoAlquiler) return local.tipoAlquiler;
  const cat = (local?.categoria || '').toLowerCase();
  if (HOSPEDAJE_CATS.includes(cat)) return 'hospedaje';
  if (LOCAL_CATS.includes(cat))     return 'local';
  return 'servicio';
}

const PRECIO_SUFIJO = { hospedaje: '/ noche', local: '/ mes', servicio: '/ hora' };

const DIAS  = ['DO','LU','MA','MI','JU','VI','SA'];
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

function MiniCalendar({ mode = 'range', fechaInicio, fechaFin, onSelectInicio, onSelectFin, negocioId, localId }) {
  const hoy = new Date(); hoy.setHours(0,0,0,0);
  const [anio, setAnio]   = useState(hoy.getFullYear());
  const [mes,  setMes]    = useState(hoy.getMonth());
  const [hover, setHover] = useState(null);
  const [fechasOcupadas, setFechasOcupadas] = useState(new Set());

  // Cargar fechas ocupadas cuando cambia mes/año
  useEffect(() => {
    if (!negocioId) return;
    const cargar = async () => {
      try {
        const reservas = await calendarioNegocioAPI(negocioId, mes + 1, anio);
        const set = new Set();
        reservas.forEach(r => {
          // Filtrar por local si está definido
          if (localId && r.local && r.local !== localId && r.local?._id !== localId) return;
          const inicioStr = r.fechaInicio || r.fecha;
          const finStr    = r.fechaFin    || r.fechaInicio || r.fecha;
          if (!inicioStr) return;
          const inicio = new Date(inicioStr);
          const fin    = new Date(finStr);
          for (let d = new Date(inicio); d <= fin; d.setDate(d.getDate() + 1)) {
            const yyyy = d.getFullYear();
            const mm   = String(d.getMonth()+1).padStart(2,'0');
            const dd   = String(d.getDate()).padStart(2,'0');
            set.add(`${yyyy}-${mm}-${dd}`);
          }
        });
        setFechasOcupadas(set);
      } catch (e) { console.error('Error al cargar ocupación:', e); }
    };
    cargar();
  }, [negocioId, localId, mes, anio]);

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
          const isHov   = hover === str && !fechaFin && fechaInicio;
          const isOcupada = fechasOcupadas.has(str);
          // En modo range las fechas ocupadas se bloquean. En single (servicios) solo marca visual.
          const bloqueada = pasado || (mode === 'range' && isOcupada);

          return (
            <button key={d} disabled={bloqueada}
              onClick={() => !bloqueada && handleClick(str)}
              onMouseEnter={() => !bloqueada && setHover(str)}
              onMouseLeave={() => setHover(null)}
              title={isOcupada ? 'Día ocupado' : ''}
              className={`relative py-2 text-xs font-medium transition-all rounded-full ${
                pasado ? 'text-gray-300 cursor-not-allowed' :
                isOcupada && mode === 'range' ? 'text-red-400 line-through cursor-not-allowed bg-red-50/50' :
                isOcupada && mode === 'single' ? 'text-amber-700 bg-amber-100/70 hover:bg-amber-200 cursor-pointer font-bold' :
                isStart || isEnd ? 'bg-[var(--color-primary)] text-white font-bold shadow-sm z-10' :
                isIn || isHov   ? 'bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-semibold' :
                'text-[var(--color-on-surface)] hover:bg-[var(--color-primary-container)] hover:text-[var(--color-primary)] cursor-pointer'
              }`}>
              {d}
              {isOcupada && mode === 'single' && !isStart && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-amber-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* Leyenda de ocupación */}
      {fechasOcupadas.size > 0 && (
        <div className="mt-3 pt-3 border-t border-[var(--color-outline-variant)] flex items-center justify-center gap-4 text-[10px] text-[var(--color-secondary)]">
          {mode === 'range' ? (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-50 border border-red-200" />
              Ocupado
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Con reservas (revisa horarios)
            </span>
          )}
        </div>
      )}

      {mode === 'range' && fechaInicio && fechaFin && (
        <div className="mt-3 pt-3 border-t border-[var(--color-outline-variant)] flex justify-between text-xs text-[var(--color-secondary)]">
          <span>Entrada: <strong className="text-[var(--color-primary)]">{new Date(fechaInicio+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'})}</strong></span>
          <span>Salida: <strong className="text-[var(--color-primary)]">{new Date(fechaFin+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'})}</strong></span>
        </div>
      )}
    </div>
  );
}

const CATEGORIA_ICON = {
  cancha: Dumbbell, salon: Scissors, spa: Sparkles,
  consultorio: Stethoscope, estudio: Palette, otro: Store,
  casa: Store, departamento: Store, hostal: Store, hotel: Store,
  local: Store, oficina: Store, edificio: Store, estudio_fitness: Dumbbell,
};

const CATEGORIA_GRAD = {
  cancha: 'from-emerald-100 to-teal-200', salon: 'from-pink-100 to-purple-200',
  spa: 'from-blue-100 to-cyan-200', consultorio: 'from-sky-100 to-indigo-200',
  estudio: 'from-amber-100 to-orange-200',
  otro: 'from-[var(--color-primary-container)] to-[var(--color-tertiary-container)]',
};

const DIAS_SEMANA = ['domingo','lunes','martes','miercoles','jueves','viernes','sabado'];

const MOTIVOS_REPORTE = [
  'Información falsa o engañosa',
  'Contenido inapropiado',
  'No se presentó a la cita',
  'Cobro indebido',
  'Trato irrespetuoso',
  'Otro',
];

function ModalReporte({ negocio, onCerrar }) {
  const navigate = useNavigate();
  const [motivo, setMotivo]           = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [enviando, setEnviando]       = useState(false);
  const [enviado, setEnviado]         = useState(false);

  const enviar = async () => {
    if (!motivo) return;
    setEnviando(true);
    try {
      await api.post('/admin/reportes', {
        tipo:        'cliente_reporta_negocio',
        reportadoId: negocio.propietario?._id ?? negocio.propietario,
        negocioId:   negocio._id,
        motivo, descripcion,
      });

      // Crear ticket automáticamente
      await api.post('/tickets', {
        titulo:  `Reporte sobre ${negocio.nombre}: ${motivo}`,
        tipo:    'reporte_negocio',
        mensaje: `He reportado el negocio "${negocio.nombre}" por el siguiente motivo:\n\n**${motivo}**${descripcion ? `\n\n${descripcion}` : ''}\n\nEspero que el equipo de Ethereal pueda revisar este caso.`,
      });

      setEnviado(true);
      setTimeout(() => { onCerrar(); navigate('/mis-tickets'); }, 2000);
    } catch(e) { console.error(e); }
    finally { setEnviando(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Scrim */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onCerrar}
        className="fixed inset-0 bg-[#2a343360] backdrop-blur-[4px] cursor-pointer" />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative z-20 w-full max-w-lg bg-[var(--color-surface-container-lowest)] rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}>

        {enviado ? (
          <div className="px-8 py-16 text-center">
            <div className="w-16 h-16 bg-[var(--color-primary-container)] rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle size={32} className="text-[var(--color-primary)]" />
            </div>
            <h3 className="text-xl font-bold text-[var(--color-on-surface)] mb-2">Reporte enviado</h3>
            <p className="text-sm text-[var(--color-secondary)] mb-1">Se ha creado un ticket de soporte para tu reporte.</p>
            <p className="text-xs text-[var(--color-secondary)] opacity-70">Redirigiendo a Mis Tickets...</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <header className="px-8 pt-10 pb-6 flex flex-col items-center text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-[var(--color-primary-container)] text-[var(--color-primary)] rounded-full mb-5 shadow-inner">
                <Flag size={26} />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--color-on-surface)] mb-2">
                Reportar negocio
              </h1>
              <p className="text-sm leading-relaxed text-[var(--color-secondary)] max-w-sm">
                Ayúdanos a mejorar informando cualquier irregularidad en <strong>{negocio.nombre}</strong>.
              </p>
            </header>

            {/* Form */}
            <div className="px-8 pb-8 space-y-5">
              {/* Motivo */}
              <div className="space-y-2">
                <label className="block text-[10px] font-bold tracking-[0.12em] text-[var(--color-secondary)] ml-1 uppercase">
                  Motivo del reporte
                </label>
                <div className="relative">
                  <select value={motivo} onChange={e => setMotivo(e.target.value)}
                    className="w-full appearance-none bg-[var(--color-surface-container-low)] border-none rounded-xl px-5 py-3.5 text-sm text-[var(--color-on-surface)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 cursor-pointer">
                    <option value="" disabled>Selecciona una opción</option>
                    {MOTIVOS_REPORTE.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--color-secondary)]">
                    <X size={14} className="rotate-45" />
                  </div>
                </div>
              </div>

              {/* Descripción */}
              <div className="space-y-2">
                <label className="block text-[10px] font-bold tracking-[0.12em] text-[var(--color-secondary)] ml-1 uppercase">
                  Descripción detallada
                </label>
                <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)}
                  placeholder="Por favor, describe qué sucedió con el mayor detalle posible..."
                  className="w-full bg-[var(--color-surface-container-low)] border border-transparent rounded-xl px-5 py-4 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/40 outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 resize-none min-h-[110px] transition-all"
                  rows={4} />
              </div>

              {/* Botones */}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                <button onClick={onCerrar}
                  className="w-full sm:w-auto px-6 py-3 rounded-full text-[var(--color-secondary)] text-sm font-semibold hover:bg-[var(--color-surface-container-low)] transition-all">
                  Cancelar
                </button>
                <button onClick={enviar} disabled={!motivo || enviando}
                  className="w-full sm:w-auto px-10 py-3 rounded-full bg-[var(--color-primary)] text-white text-sm font-bold shadow-lg shadow-[var(--color-primary)]/20 hover:opacity-90 disabled:opacity-40 transition-all flex items-center justify-center gap-2">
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

export default function NegocioDetalle() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const location     = useLocation();
  const { estaAutenticado } = useAuth();

  const localId = location.state?.localId ?? null;

  const [negocio, setNegocio]   = useState(null);
  const [local, setLocal]       = useState(null);
  const [cargando, setCargando] = useState(true);
  const [favorito, setFavorito] = useState(false);
  const [imgActiva, setImgActiva] = useState(0);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin]       = useState('');
  const [slots, setSlots]             = useState([]);
  const [cargandoSlots, setCargandoSlots] = useState(false);
  const [slotSel, setSlotSel]         = useState(null);
  const [notas, setNotas]     = useState('');
  const [reservando, setReservando] = useState(false);
  const [exito, setExito]     = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [modalReporte, setModalReporte] = useState(false);
  const [lightbox, setLightbox] = useState(null); // índice de imagen abierta
  const [chatAbierto, setChatAbierto] = useState(false);
  // ── Estados para flujo de alquiler de local ──────────────
  const [mesesAlquiler, setMesesAlquiler]   = useState(1);
  const [solicitudVisita, setSolicitudVisita] = useState(false);
  const [fechaVisita, setFechaVisita]       = useState('');
  const [horarioVisita, setHorarioVisita]   = useState('');
  const [mensajeVisita, setMensajeVisita]   = useState('');
  const [enviandoVisita, setEnviandoVisita] = useState(false);
  const [exitoVisita, setExitoVisita]       = useState(false);

  // Cerrar lightbox con Escape

  // Cerrar lightbox con Escape
  useEffect(() => {
    const imgs = local?.imagenes?.filter(Boolean) ?? [];
    const onKey = (e) => {
      if (lightbox === null) return;
      if (e.key === 'Escape')     setLightbox(null);
      if (e.key === 'ArrowRight') setLightbox(i => (i + 1) % imgs.length);
      if (e.key === 'ArrowLeft')  setLightbox(i => (i - 1 + imgs.length) % imgs.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, local]);
  useEffect(() => {
    const cargar = async () => {
      try {
        const [negocioData, localData] = await Promise.all([
          obtenerNegocioAPI(id),
          localId ? obtenerLocalAPI(localId) : Promise.resolve(null),
        ]);
        setNegocio(negocioData);
        setLocal(localData);
      } catch { navigate('/descubrir'); }
      finally { setCargando(false); }
    };
    cargar();
  }, [id, localId]);

  useEffect(() => {
    if (!fechaInicio || !negocio) return;
    setCargandoSlots(true); setSlotSel(null); setSlots([]);
    obtenerDisponibilidadAPI(negocio._id, fechaInicio)
      .then(d => setSlots(d.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setCargandoSlots(false));
  }, [fechaInicio, negocio]);

  // ── Enviar solicitud de visita ────────────────────────────
  const enviarSolicitudVisita = async () => {
    if (!fechaVisita || !horarioVisita) return;
    setEnviandoVisita(true);
    try {
      // Crear o abrir conversación y enviar mensaje estructurado
      const { data } = await api.post('/conversaciones', { negocioId: negocio._id });
      const convId = data.conversacion._id;
      const fechaFormateada = new Date(fechaVisita + 'T12:00').toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
      const contenido = `📅 *Solicitud de visita*\n\nHola, estoy interesado/a en el local "${titulo}".\n\n• Fecha preferida: ${fechaFormateada}\n• Horario: ${horarioVisita}${mensajeVisita ? `\n• Mensaje: ${mensajeVisita}` : ''}\n\n¿Podemos coordinar una visita?`;
      await api.post(`/conversaciones/${convId}/mensaje`, { contenido });
      setExitoVisita(true);
      setSolicitudVisita(false);
      setFechaVisita('');
      setHorarioVisita('');
      setMensajeVisita('');
    } catch (e) {
      console.error('Error enviando solicitud:', e);
    } finally {
      setEnviandoVisita(false);
    }
  };

  const confirmar = () => {
    if (!estaAutenticado) { navigate('/login'); return; }
    if (!fechaInicio) { setErrorMsg('Selecciona una fecha.'); return; }
    if (tipoLocal === 'hospedaje' && (!fechaFin || noches <= 0)) { setErrorMsg('Selecciona fecha de salida.'); return; }
    if (tipoLocal === 'servicio' && !slotSel) { setErrorMsg('Selecciona un horario disponible.'); return; }

    // Navegar al checkout con todos los datos de la reserva
    navigate('/checkout', {
      state: {
        negocioId:    negocio._id,
        localId:      local?._id ?? null,
        fechaInicio,
        fechaFin:     tipoLocal === 'servicio' ? fechaInicio : fechaFin,
        horaInicio:   tipoLocal === 'servicio' ? slotSel?.horaInicio : undefined,
        horaFin:      tipoLocal === 'servicio' ? slotSel?.horaFin    : undefined,
        notas:        local ? `Local: ${local.nombre}.` : '',
        tituloLocal:  local?.nombre ?? null,
        tituloNegocio: negocio?.nombre,
        imagenLocal:  local?.imagenes?.[0] ?? null,
        precio,
        noches:       tipoLocal === 'hospedaje' ? noches : null,
        total:        tipoLocal === 'hospedaje' ? total : precio,
        tipoLocal,
      }
    });
  };

  const hoy = new Date().toISOString().split('T')[0];

  const imagenes = local?.imagenes?.filter(Boolean) ?? [];

  if (cargando) return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-surface)]">
      <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
        className="text-[var(--color-primary)] font-bold text-2xl tracking-tighter">Ethereal</motion.div>
    </div>
  );

  const Icon        = CATEGORIA_ICON[(local?.categoria || negocio?.categoria)] ?? Store;
  const gradiente   = CATEGORIA_GRAD[(local?.categoria || negocio?.categoria)] ?? CATEGORIA_GRAD.otro;
  const horarioHoy  = negocio?.horarios?.find(h => h.dia === DIAS_SEMANA[new Date().getDay()]);
  const precio      = local?.precio ?? negocio?.precioPorSlot ?? 50;
  const titulo      = local?.nombre ?? negocio?.nombre ?? '';
  const descripcion = local?.descripcion || negocio?.descripcion || '';
  const servicios   = local?.servicios ?? [];
  const capacidad   = local?.capacidad ?? 1;
  const tipoLocal   = inferirTipo(local);
  const sufijo      = PRECIO_SUFIJO[tipoLocal] ?? '/ noche';
  const noches      = fechaInicio && fechaFin
    ? Math.round((new Date(fechaFin) - new Date(fechaInicio)) / (1000 * 60 * 60 * 24))
    : 0;
  const total = noches * precio;

  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-on-surface)]">
      <Navbar />
      <main className="pt-28 pb-32 px-4 md:px-8 max-w-7xl mx-auto">
        <button onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors">
          <ArrowLeft size={16} /> Volver a Descubrir
        </button>

        {/* Galería */}
        <section className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-[300px] md:h-[500px] rounded-3xl overflow-hidden">
            <div className={`md:col-span-2 relative bg-gradient-to-br ${gradiente} overflow-hidden group cursor-pointer`}
            onClick={() => imagenes[0] && setLightbox(0)}>
              {imagenes[0]
                ? <img src={imagenes[0]} alt={titulo} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                : <div className="w-full h-full flex items-center justify-center"><Icon size={120} className="text-[var(--color-primary)]/20" /></div>
              }
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              <button onClick={e => { e.stopPropagation(); setFavorito(!favorito); }}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:scale-110 transition-transform">
                <Heart size={18} className={favorito ? 'fill-red-500 text-red-500' : 'text-[var(--color-secondary)]'} />
              </button>
              <span className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-[var(--color-primary)]">
                {local?.categoria || negocio?.categoria}
              </span>
              <span className="absolute bottom-4 right-4 bg-[var(--color-primary)] text-white px-3 py-1 rounded-full text-xs font-bold">
                S/{precio} {sufijo}
              </span>
            </div>
            <div className="hidden md:grid grid-rows-2 gap-4">
              {[1, 2].map(i => (
                <div key={i} onClick={() => imagenes[i] && setLightbox(i)}
                  className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradiente} cursor-pointer`} style={{ opacity: 0.7 + i * 0.15 }}>
                  {imagenes[i]
                    ? <img src={imagenes[i]} alt={`${titulo} ${i+1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                    : <div className="w-full h-full flex items-center justify-center"><Icon size={40} className="text-[var(--color-primary)]/30" /></div>
                  }
                </div>
              ))}
            </div>
            <div onClick={() => imagenes[3] && setLightbox(3)}
              className={`hidden md:flex relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradiente} cursor-pointer`} style={{ opacity: 0.6 }}>
              {imagenes[3]
                ? <img src={imagenes[3]} alt={`${titulo} 4`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                : <div className="w-full h-full flex items-center justify-center"><Icon size={56} className="text-[var(--color-primary)]/30" /></div>
              }
            </div>
          </div>
        </section>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Columna izquierda */}
          <div className="flex-1">
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-8">
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[var(--color-on-surface)] mb-4">{titulo}</h1>
              {local && <p className="text-[var(--color-secondary)] font-medium mb-3">Publicado por <span className="text-[var(--color-primary)] font-bold">{negocio?.nombre}</span></p>}
              <div className="flex flex-wrap items-center gap-4 text-[var(--color-secondary)] mb-6">
                <span className="flex items-center gap-1"><Star size={16} className="fill-[var(--color-primary)] text-[var(--color-primary)]" /><span className="font-semibold text-[var(--color-on-surface)]">Nuevo</span></span>
                <span className="w-1 h-1 rounded-full bg-[var(--color-outline-variant)]" />
                {(local?.direccion || negocio?.direccion) && <span className="flex items-center gap-1"><MapPin size={16} /> {local?.direccion || negocio?.direccion}</span>}
              </div>
              <div className="flex gap-3 flex-wrap mb-8">
                {tipoLocal === 'servicio' && negocio?.duracionSlot && (
                  <div className="bg-[var(--color-surface-container-low)] px-4 py-2 rounded-full flex items-center gap-2">
                    <Clock size={15} className="text-[var(--color-primary)]" />
                    <span className="text-sm font-medium">Slots de {negocio.duracionSlot} min</span>
                  </div>
                )}
                <div className="bg-[var(--color-surface-container-low)] px-4 py-2 rounded-full flex items-center gap-2">
                  <Users size={15} className="text-[var(--color-primary)]" />
                  <span className="text-sm font-medium">Hasta {capacidad} persona(s)</span>
                </div>
                <div className="bg-[var(--color-primary-container)] px-4 py-2 rounded-full flex items-center gap-2">
                  <Tag size={15} className="text-[var(--color-primary)]" />
                  <span className="text-sm font-bold text-[var(--color-primary)]">S/{precio} {sufijo}</span>
                </div>
                {horarioHoy?.abierto && (
                  <div className="bg-[var(--color-primary-container)] px-4 py-2 rounded-full flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] animate-pulse" />
                    <span className="text-sm font-medium text-[var(--color-primary)]">Hoy: {horarioHoy.horaInicio} – {horarioHoy.horaFin}</span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Propietario */}
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="bg-[var(--color-surface-container-low)] rounded-2xl p-6 mb-10 flex flex-col sm:flex-row items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                {negocio?.propietario?.nombre?.[0]?.toUpperCase() ?? 'N'}
              </div>
              <div className="text-center sm:text-left flex-1">
                <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                  <h3 className="font-bold text-lg text-[var(--color-on-surface)]">
                    Gestionado por {negocio?.propietario?.nombre ?? 'el propietario'}
                  </h3>
                  {negocio?.verificado && (
                    <div className="flex-shrink-0" title="Negocio verificado por Ethereal">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="12" fill="var(--color-primary)"/>
                        <path d="M6.5 12.5L10 16L17.5 8.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  )}
                </div>
                <p className="text-[var(--color-secondary)] text-sm capitalize">
                  {negocio?.categoria}
                  {negocio?.verificado && (
                    <span className="ml-2 text-[var(--color-primary)] font-semibold">· Verificado</span>
                  )}
                </p>
              </div>
              {estaAutenticado ? (
                <button
                  onClick={() => setChatAbierto(true)}
                  className="w-full sm:w-auto bg-[var(--color-primary)] text-white px-8 py-3 rounded-full hover:opacity-90 transition-opacity font-bold flex items-center justify-center gap-2 shadow-sm">
                  <MessageCircle size={16} /> Contactar
                </button>
              ) : (
                negocio?.telefono && (
                  <a href={`tel:${negocio.telefono}`}
                    className="w-full sm:w-auto border-2 border-[var(--color-primary)] text-[var(--color-primary)] px-8 py-3 rounded-full hover:bg-[var(--color-primary)]/5 transition-colors font-bold text-center">
                    Contactar
                  </a>
                )
              )}
              {estaAutenticado && (
                <button onClick={() => setModalReporte(true)}
                  className="flex items-center gap-2 px-5 py-3 rounded-full border-2 border-red-200 text-red-500 text-sm font-bold hover:bg-red-50 transition-all">
                  <Flag size={15} /> Reportar
                </button>
              )}
            </motion.div>

            {descripcion && (
              <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-10">
                <h2 className="text-2xl font-bold mb-4">Sobre este local</h2>
                <p className="text-[var(--color-secondary)] leading-relaxed text-lg">{descripcion}</p>
              </motion.div>
            )}

            {servicios.length > 0 && (
              <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mb-10">
                <h2 className="text-2xl font-bold mb-6">Servicios incluidos</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {servicios.map(s => (
                    <div key={s} className="flex items-center gap-3 p-4 bg-[var(--color-surface-container-lowest)] rounded-2xl border border-[var(--color-outline-variant)]">
                      <CheckCircle size={18} className="text-[var(--color-primary)] flex-shrink-0" />
                      <span className="text-sm font-medium text-[var(--color-on-surface)]">{s}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar reserva */}
          <aside className="lg:w-[400px]">
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
              className="sticky top-28 bg-[var(--color-surface-container-lowest)] rounded-3xl p-8 shadow-[0_12px_40px_rgba(42,52,51,0.10)] border border-[var(--color-outline-variant)]">

              {exito ? (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
                  <CheckCircle2 size={56} className="mx-auto mb-4 text-[var(--color-primary)]" />
                  <h3 className="text-xl font-bold text-[var(--color-on-surface)] mb-2">¡Reserva confirmada!</h3>
                  {tipoLocal === 'hospedaje' && (<>
                    <p className="text-[var(--color-secondary)] text-sm mb-1">{new Date(fechaInicio+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'})} → {new Date(fechaFin+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'})}</p>
                    <p className="text-[var(--color-primary)] font-bold text-lg mb-2">{noches} noche(s) · S/{(total*1.03).toFixed(2)}</p>
                  </>)}
                  {tipoLocal === 'servicio' && slotSel && (<>
                    <p className="text-[var(--color-secondary)] text-sm mb-1">{new Date(fechaInicio+'T12:00').toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long'})}</p>
                    <p className="text-[var(--color-primary)] font-bold text-lg mb-2">{slotSel.horaInicio} – {slotSel.horaFin} · S/{precio}</p>
                  </>)}
                  {tipoLocal === 'local' && <p className="text-[var(--color-secondary)] text-sm mb-2">El propietario se pondrá en contacto contigo pronto.</p>}
                  <p className="text-xs text-[var(--color-secondary)] mb-6">Te enviamos un correo de confirmación.</p>
                  <button onClick={() => { setExito(false); setFechaInicio(''); setFechaFin(''); setSlotSel(null); }}
                    className="w-full py-3 border-2 border-[var(--color-primary)] text-[var(--color-primary)] font-bold rounded-2xl hover:bg-[var(--color-primary-container)] transition-all">
                    Hacer otra reserva
                  </button>
                </motion.div>
              ) : (
                <>
                  <div className="flex justify-between items-end mb-6">
                    <div>
                      <span className="text-3xl font-extrabold text-[var(--color-on-surface)]">S/{precio}</span>
                      <span className="text-[var(--color-secondary)] text-base ml-2">{sufijo}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-semibold">
                      <Star size={15} className="fill-[var(--color-primary)] text-[var(--color-primary)]" /><span>Nuevo</span>
                    </div>
                  </div>

                  {local && (
                    <div className="mb-5 p-3 bg-[var(--color-primary-container)]/30 rounded-2xl border border-[var(--color-primary-container)] flex items-center gap-3">
                      {local.imagenes?.[0]
                        ? <img src={local.imagenes[0]} alt={local.nombre} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                        : <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradiente} flex items-center justify-center flex-shrink-0`}><Icon size={20} className="text-[var(--color-primary)]/50" /></div>
                      }
                      <div className="min-w-0">
                        <p className="text-xs font-black uppercase tracking-widest text-[var(--color-primary)] mb-0.5">Local seleccionado</p>
                        <p className="font-bold text-sm text-[var(--color-on-surface)] truncate">{local.nombre}</p>
                      </div>
                    </div>
                  )}

                  {/* HOSPEDAJE */}
                  {tipoLocal === 'hospedaje' && (<>
                    <MiniCalendar mode="range" fechaInicio={fechaInicio} fechaFin={fechaFin}
                      onSelectInicio={setFechaInicio} onSelectFin={setFechaFin}
                      negocioId={negocio?._id} localId={local?._id} />
                    {noches > 0 && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        className="mt-4 mb-2 p-4 bg-[var(--color-surface-container-low)] rounded-2xl space-y-3 text-sm text-[var(--color-secondary)]">
                        <div className="flex justify-between"><span>S/{precio} × {noches} noche(s)</span><span className="font-semibold text-[var(--color-on-surface)]">S/{total}</span></div>
                        <div className="flex justify-between"><span>Comisión de plataforma</span><span className="font-semibold text-[var(--color-on-surface)]">S/{(total*0.03).toFixed(2)}</span></div>
                        <div className="pt-2 border-t border-[var(--color-outline-variant)] flex justify-between font-bold text-[var(--color-on-surface)] text-base">
                          <span>Total</span><span className="text-[var(--color-primary)]">S/{(total*1.03).toFixed(2)}</span>
                        </div>
                      </motion.div>
                    )}
                    {errorMsg && <p className="mt-3 text-red-500 text-xs bg-red-50 rounded-xl px-4 py-3">{errorMsg}</p>}
                    <button onClick={confirmar} disabled={!fechaInicio || !fechaFin || noches <= 0 || reservando}
                      className="w-full mt-4 bg-[var(--color-primary)] py-4 rounded-full text-white font-bold shadow-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-40 flex items-center justify-center gap-2 mb-3">
                      {reservando ? <><Loader2 size={18} className="animate-spin" /> Reservando...</>
                        : !estaAutenticado ? 'Inicia sesión para reservar'
                        : !fechaInicio ? 'Selecciona fecha de entrada'
                        : !fechaFin ? 'Selecciona fecha de salida'
                        : noches <= 0 ? 'Fechas inválidas'
                        : `Reservar ${noches} noche(s) · S/${(total*1.03).toFixed(2)}`}
                    </button>
                    <p className="text-center text-xs text-[var(--color-secondary)]">No se te cobrará nada por ahora</p>
                  </>)}

                  {/* LOCAL */}
                  {tipoLocal === 'local' && (<>

                    {/* Precio + calculadora de meses */}
                    <div className="mb-5">
                      <div className="flex justify-between items-end mb-3">
                        <span className="text-sm text-[var(--color-secondary)]">Precio mensual</span>
                        <div>
                          <span className="text-3xl font-extrabold text-[var(--color-on-surface)]">S/{precio}</span>
                          <span className="text-[var(--color-secondary)] text-sm ml-1">/ mes</span>
                        </div>
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] mb-2">Calcular duración</p>
                      <div className="flex gap-2">
                        {[1, 3, 6, 12].map(m => (
                          <button key={m}
                            onClick={() => setMesesAlquiler(m)}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                              mesesAlquiler === m
                                ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                                : 'border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                            }`}>
                            {m === 1 ? '1 mes' : m === 12 ? '1 año' : `${m} meses`}
                          </button>
                        ))}
                      </div>
                      {mesesAlquiler > 1 && (
                        <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                          className="mt-3 p-3 bg-[var(--color-primary-container)]/30 rounded-xl flex justify-between items-center border border-[var(--color-primary-container)]">
                          <span className="text-xs text-[var(--color-secondary)]">Total estimado</span>
                          <span className="font-extrabold text-[var(--color-primary)] text-lg">S/{precio * mesesAlquiler}</span>
                        </motion.div>
                      )}
                    </div>

                    {/* Disponibilidad hoy */}
                    {horarioHoy?.abierto && (
                      <div className="mb-5 p-3 bg-[var(--color-primary-container)]/20 rounded-xl flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] animate-pulse flex-shrink-0" />
                        <p className="text-xs text-[var(--color-primary)] font-semibold">
                          Disponible hoy · {horarioHoy.horaInicio} – {horarioHoy.horaFin}
                        </p>
                      </div>
                    )}

                    {/* Formulario solicitud de visita */}
                    <AnimatePresence>
                      {solicitudVisita && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mb-4 overflow-hidden">
                          <div className="p-4 bg-[var(--color-surface-container-low)] rounded-2xl space-y-3 border border-[var(--color-outline-variant)]">
                            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-primary)] flex items-center gap-1.5">
                              <CalendarDays size={13} /> Solicitar visita
                            </p>
                            <div>
                              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-secondary)] block mb-1.5">
                                Fecha preferida
                              </label>
                              <input
                                type="date"
                                value={fechaVisita}
                                min={hoy}
                                onChange={e => setFechaVisita(e.target.value)}
                                className="w-full bg-white border border-[var(--color-outline-variant)] rounded-xl px-3 py-2.5 text-sm text-[var(--color-on-surface)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-secondary)] block mb-1.5">
                                Horario preferido
                              </label>
                              <div className="grid grid-cols-3 gap-1.5">
                                {['Mañana', 'Tarde', 'Noche'].map(h => (
                                  <button key={h}
                                    onClick={() => setHorarioVisita(h)}
                                    className={`py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                                      horarioVisita === h
                                        ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                                        : 'border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:border-[var(--color-primary)]'
                                    }`}>
                                    {h}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div>
                              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-secondary)] block mb-1.5">
                                Mensaje (opcional)
                              </label>
                              <textarea
                                value={mensajeVisita}
                                onChange={e => setMensajeVisita(e.target.value)}
                                placeholder="Cuéntanos más sobre tus necesidades..."
                                rows={2}
                                className="w-full bg-white border border-[var(--color-outline-variant)] rounded-xl px-3 py-2 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/40 outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 resize-none"
                              />
                            </div>
                            <div className="flex gap-2 pt-1">
                              <button
                                onClick={() => setSolicitudVisita(false)}
                                className="flex-1 py-2.5 border-2 border-[var(--color-outline-variant)] rounded-xl text-xs font-bold text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all">
                                Cancelar
                              </button>
                              <button
                                onClick={enviarSolicitudVisita}
                                disabled={!fechaVisita || !horarioVisita || enviandoVisita}
                                className="flex-1 py-2.5 bg-[var(--color-primary)] rounded-xl text-xs font-bold text-white hover:opacity-90 disabled:opacity-40 transition-all flex items-center justify-center gap-1">
                                {enviandoVisita
                                  ? <><Loader2 size={13} className="animate-spin" /> Enviando...</>
                                  : <><CheckCircle2 size={13} /> Enviar</>
                                }
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Éxito visita */}
                    <AnimatePresence>
                      {exitoVisita && (
                        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                          className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0" />
                          <p className="text-xs text-emerald-700 font-semibold">¡Solicitud enviada! El propietario te contactará pronto.</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Botones principales */}
                    {estaAutenticado ? (
                      <>
                        <button
                          onClick={() => { setSolicitudVisita(!solicitudVisita); setExitoVisita(false); }}
                          className="w-full bg-[var(--color-primary)] py-4 rounded-full text-white font-bold shadow-lg hover:opacity-90 transition-opacity mb-3 flex items-center justify-center gap-2">
                          <CalendarDays size={18} />
                          {solicitudVisita ? 'Cerrar formulario' : 'Solicitar visita'}
                        </button>
                        <button
                          onClick={() => setChatAbierto(true)}
                          className="w-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] py-3.5 rounded-full font-bold hover:bg-[var(--color-primary-container)] transition-all flex items-center justify-center gap-2">
                          <MessageCircle size={16} /> Enviar mensaje
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => navigate('/login')}
                        className="w-full bg-[var(--color-primary)] py-4 rounded-full text-white font-bold shadow-lg hover:opacity-90 transition-opacity">
                        Inicia sesión para contactar
                      </button>
                    )}
                    <p className="text-center text-xs text-[var(--color-secondary)] mt-3">
                      Sin compromisos · El propietario coordinará contigo los detalles
                    </p>
                  </>)}

                  {/* SERVICIO */}
                  {tipoLocal === 'servicio' && (<>
                    <MiniCalendar mode="single" fechaInicio={fechaInicio} fechaFin=""
                      onSelectInicio={d => { setFechaInicio(d); setFechaFin(d); setSlotSel(null); }}
                      onSelectFin={() => {}}
                      negocioId={negocio?._id} localId={local?._id} />
                    {fechaInicio && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 mb-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] mb-3">
                          Horarios disponibles
                          {slotSel && <span className="ml-2 text-[var(--color-primary)] normal-case font-semibold">· {slotSel.horaInicio} – {slotSel.horaFin}</span>}
                        </p>
                        {cargandoSlots ? (
                          <div className="flex justify-center py-4"><Loader2 size={20} className="animate-spin text-[var(--color-primary)]" /></div>
                        ) : slots.length === 0 ? (
                          <p className="text-xs text-center text-[var(--color-secondary)] py-3 bg-[var(--color-surface-container-low)] rounded-xl">Sin horarios disponibles para este día</p>
                        ) : (
                          <div className="grid grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                            {slots.map(slot => (
                              <button key={slot.horaInicio} disabled={!slot.disponible} onClick={() => setSlotSel(slot)}
                                className={`py-2.5 rounded-xl text-xs font-bold border-2 transition-all ${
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
                    {slotSel && (
                      <div className="mb-4 p-3 bg-[var(--color-primary-container)]/30 rounded-xl border border-[var(--color-primary-container)] text-sm text-[var(--color-primary)] font-semibold flex justify-between">
                        <span>Horario seleccionado</span>
                        <span className="font-bold">{slotSel.horaInicio} – {slotSel.horaFin}</span>
                      </div>
                    )}
                    <p className="text-xs text-center text-[var(--color-secondary)] mb-3">Precio por hora/slot: <strong className="text-[var(--color-primary)]">S/{precio}</strong></p>
                    {errorMsg && <p className="mb-4 text-red-500 text-xs bg-red-50 rounded-xl px-4 py-3">{errorMsg}</p>}
                    <button onClick={confirmar} disabled={!slotSel || reservando}
                      className="w-full bg-[var(--color-primary)] py-4 rounded-full text-white font-bold shadow-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-40 flex items-center justify-center gap-2 mb-4">
                      {reservando ? <><Loader2 size={18} className="animate-spin" /> Reservando</>
                        : !estaAutenticado ? 'Inicia sesión para reservar'
                        : !fechaInicio ? 'Selecciona una fecha'
                        : !slotSel ? 'Selecciona un horario'
                        : `Reservar ${slotSel.horaInicio} · S/${precio}`}
                    </button>
                    <p className="text-center text-xs text-[var(--color-secondary)]">No se te cobrará nada por ahora</p>
                  </>)}
                </>
              )}
            </motion.div>
          </aside>
        </div>
      </main>
      <Footer />

      {modalReporte && negocio && (
        <ModalReporte negocio={negocio} onCerrar={() => setModalReporte(false)} />
      )}

      {/* ── Lightbox ── */}
      <AnimatePresence>
        {lightbox !== null && imagenes.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
            onClick={() => setLightbox(null)}>

            {/* Cerrar */}
            <button onClick={() => setLightbox(null)}
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all z-10">
              <X size={20} />
            </button>

            {/* Contador */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 text-white/60 text-sm font-medium">
              {lightbox + 1} / {imagenes.length}
            </div>

            {/* Imagen */}
            <motion.img
              key={lightbox}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              src={imagenes[lightbox]}
              alt={`${titulo} ${lightbox + 1}`}
              className="max-w-[90vw] max-h-[85vh] object-contain rounded-2xl shadow-2xl"
              onClick={e => e.stopPropagation()}
            />

            {/* Anterior */}
            {imagenes.length > 1 && (
              <button
                onClick={e => { e.stopPropagation(); setLightbox(i => (i - 1 + imagenes.length) % imagenes.length); }}
                className="absolute left-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-all">
                <ChevronLeft size={24} />
              </button>
            )}

            {/* Siguiente */}
            {imagenes.length > 1 && (
              <button
                onClick={e => { e.stopPropagation(); setLightbox(i => (i + 1) % imagenes.length); }}
                className="absolute right-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-all">
                <ChevronRight size={24} />
              </button>
            )}

            {/* Miniaturas */}
            {imagenes.length > 1 && (
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
                {imagenes.map((img, i) => (
                  <button key={i} onClick={e => { e.stopPropagation(); setLightbox(i); }}
                    className={`w-14 h-10 rounded-lg overflow-hidden border-2 transition-all ${i === lightbox ? 'border-white scale-110' : 'border-white/30 opacity-60 hover:opacity-100'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── CAMBIO 4: Chat Widget ── */}
      <AnimatePresence>
        {chatAbierto && negocio && (
          <ChatWidget negocio={negocio} onCerrar={() => setChatAbierto(false)} />
        )}
      </AnimatePresence>

      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-6 pb-6 pt-3 bg-[var(--color-surface)]/80 backdrop-blur-xl border-t border-[var(--color-outline-variant)] rounded-t-3xl">
        <Link to="/descubrir" className="flex flex-col items-center text-[var(--color-secondary)] opacity-60"><Search size={22} /><span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">Explorar</span></Link>
        <button onClick={() => setFavorito(!favorito)} className={`flex flex-col items-center ${favorito ? 'text-red-500' : 'text-[var(--color-secondary)] opacity-60'}`}><Heart size={22} className={favorito ? 'fill-red-500' : ''} /><span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">Guardado</span></button>
        <Link to="/mi-cuenta" className="flex flex-col items-center text-[var(--color-secondary)] opacity-60"><CalendarDays size={22} /><span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">Reservas</span></Link>
        <Link to="/perfil" className="flex flex-col items-center text-[var(--color-secondary)] opacity-60"><User size={22} /><span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">Perfil</span></Link>
      </nav>
    </div>
  );
}