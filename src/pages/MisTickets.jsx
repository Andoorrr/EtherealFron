// src/pages/MisTickets.jsx
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Ticket, Plus, X, Send, ChevronLeft, Loader2,
  CheckCircle2, Clock, AlertTriangle, XCircle,
  MessageSquare, Flag, HelpCircle, Wrench, LogOut, User
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTicketSocket } from '../hooks/useTicketSocket';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const ESTADO_CONFIG = {
  abierto:    { label: 'Abierto',    color: 'bg-blue-100 text-blue-700',          dot: 'bg-blue-500'    },
  en_proceso: { label: 'En proceso', color: 'bg-amber-100 text-amber-700',        dot: 'bg-amber-500'   },
  resuelto:   { label: 'Resuelto',   color: 'bg-emerald-100 text-emerald-700',    dot: 'bg-emerald-500' },
  cerrado:    { label: 'Cerrado',    color: 'bg-gray-100 text-gray-500',           dot: 'bg-gray-400'    },
};

const TIPO_CONFIG = {
  reporte_negocio:  { label: 'Reporte de negocio', icon: Flag,          color: 'text-red-500'                  },
  reporte_cliente:  { label: 'Reporte de cliente', icon: Flag,          color: 'text-orange-500'               },
  consulta:         { label: 'Consulta',            icon: HelpCircle,   color: 'text-blue-500'                 },
  problema_tecnico: { label: 'Problema técnico',   icon: Wrench,       color: 'text-purple-500'               },
  otro:             { label: 'Otro',                icon: MessageSquare,color: 'text-[var(--color-secondary)]' },
};

const TIPOS_NUEVO = [
  { value: 'consulta',         label: 'Consulta general',    icon: HelpCircle    },
  { value: 'problema_tecnico', label: 'Problema técnico',    icon: Wrench        },
  { value: 'reporte_negocio',  label: 'Reportar un negocio', icon: Flag          },
  { value: 'otro',             label: 'Otro',                icon: MessageSquare },
];

function tiempoRelativo(fecha) {
  const diff = (Date.now() - new Date(fecha)) / 1000;
  if (diff < 60)     return 'Ahora mismo';
  if (diff < 3600)   return `Hace ${Math.floor(diff/60)} min`;
  if (diff < 86400)  return `Hace ${Math.floor(diff/3600)} h`;
  if (diff < 172800) return 'Ayer';
  return new Date(fecha).toLocaleDateString('es-PE', { day:'numeric', month:'short', year:'numeric' });
}

// ── Chat del ticket ────────────────────────────────────────────
function TicketChat({ ticket, onVolver, onActualizar, setTicketActivo }) {
  const { usuario } = useAuth();
  const [mensaje, setMensaje]   = useState('');
  const [enviando, setEnviando] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const bottomRef = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [ticket?.mensajes]);

  // ─── Polling de respaldo cada 4s (por si socket falla en Render Free) ─
  useEffect(() => {
    if (!ticket?._id) return;
    const iv = setInterval(async () => {
      try {
        const { data } = await api.get(`/tickets/${ticket._id}`);
        setTicketActivo(prev => {
          if (!prev) return data.ticket;
          // Solo actualizar si hay mensajes nuevos
          if ((data.ticket.mensajes?.length ?? 0) > (prev.mensajes?.length ?? 0)) {
            return data.ticket;
          }
          // O si cambió el estado
          if (data.ticket.estado !== prev.estado) {
            return { ...prev, estado: data.ticket.estado };
          }
          return prev;
        });
      } catch(e) { /* silencioso */ }
    }, 4000);
    return () => clearInterval(iv);
  }, [ticket?._id]);

  // ─── Socket.IO — tiempo real cuando funcione ──────────────
  useTicketSocket(ticket?._id, {
    onMensaje: (data) => {
      setTicketActivo(prev => {
        if (!prev) return prev;
        const yaExiste = prev.mensajes?.some(m =>
          m._id === data.mensaje._id ||
          (m.contenido === data.mensaje.contenido &&
           m.rolAutor  === data.mensaje.rolAutor &&
           Math.abs(new Date(m.createdAt) - new Date(data.mensaje.createdAt)) < 3000)
        );
        if (yaExiste) return prev;
        return { ...prev, mensajes: [...(prev.mensajes || []), data.mensaje], estado: data.estado ?? prev.estado };
      });
    },
    onEstado: (data) => {
      setTicketActivo(prev => prev ? { ...prev, estado: data.estado } : prev);
    },
  });

  const enviar = async () => {
    if (!mensaje.trim()) return;
    setEnviando(true);
    try {
      const { data } = await api.post(`/tickets/${ticket._id}/responder`, { contenido: mensaje });
      setMensaje('');
      setTicketActivo(data.ticket);
    } catch(e) { console.error(e); } finally { setEnviando(false); }
  };

  const cerrar = async () => {
    setCerrando(true);
    try { await api.patch(`/tickets/${ticket._id}/cerrar`); onActualizar(); }
    catch(e) { console.error(e); } finally { setCerrando(false); }
  };

  const est = ESTADO_CONFIG[ticket.estado];
  const tipo = TIPO_CONFIG[ticket.tipo];
  const esCerrado = ticket.estado === 'cerrado' || ticket.estado === 'resuelto';

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6 flex-shrink-0">
        <button onClick={onVolver} className="p-2 hover:bg-[var(--color-surface-container-low)] rounded-full transition-colors">
          <ChevronLeft size={20} className="text-[var(--color-secondary)]" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black text-[var(--color-primary)] bg-[var(--color-primary-container)] px-2 py-0.5 rounded-full">{ticket.codigo}</span>
            <span className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full ${est.color}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${est.dot}`} /> {est.label}
            </span>
            {/* Indicador en vivo */}
            <span className="text-[10px] flex items-center gap-1 text-emerald-600 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> En vivo
            </span>
          </div>
          <h2 className="font-bold text-lg text-[var(--color-on-surface)] mt-1 truncate">{ticket.titulo}</h2>
        </div>
        {!esCerrado && (
          <button onClick={cerrar} disabled={cerrando}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-[var(--color-secondary)] border border-[var(--color-outline-variant)] rounded-full hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-all disabled:opacity-50">
            {cerrando ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />} Cerrar ticket
          </button>
        )}
      </div>

      {/* Mensajes */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
        {ticket.mensajes?.map((msg, i) => {
          const esPropio = msg.autor?._id === usuario?.id || msg.autor?._id === usuario?._id;
          const esAdmin  = msg.rolAutor === 'admin';
          return (
            <motion.div key={msg._id || i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${esPropio ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${esAdmin ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-secondary)]'}`}>
                {esAdmin ? '🛡' : msg.autor?.nombre?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <div className={`max-w-[70%] flex flex-col gap-1 ${esPropio ? 'items-end' : 'items-start'}`}>
                <div className={`flex items-center gap-2 ${esPropio ? 'flex-row-reverse' : ''}`}>
                  <span className="text-xs font-bold text-[var(--color-secondary)]">
                    {esAdmin ? 'Soporte Ethereal' : msg.autor?.nombre}
                  </span>
                  <span className="text-[10px] text-[var(--color-secondary)] opacity-60">{tiempoRelativo(msg.createdAt)}</span>
                </div>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  esPropio ? 'bg-[var(--color-primary)] text-white rounded-tr-sm'
                  : esAdmin ? 'bg-[var(--color-primary-container)] text-[var(--color-on-surface)] rounded-tl-sm'
                  : 'bg-[var(--color-surface-container-low)] text-[var(--color-on-surface)] rounded-tl-sm'
                }`}>
                  {msg.contenido}
                </div>
              </div>
            </motion.div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      {!esCerrado ? (
        <div className="flex gap-3 items-end flex-shrink-0">
          <textarea value={mensaje} onChange={e => setMensaje(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } }}
            placeholder="Escribe tu mensaje... (Enter para enviar)"
            rows={2}
            className="flex-1 bg-[var(--color-surface-container-low)] border border-[var(--color-outline-variant)] rounded-2xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 resize-none" />
          <button onClick={enviar} disabled={!mensaje.trim() || enviando}
            className="w-12 h-12 bg-[var(--color-primary)] text-white rounded-2xl flex items-center justify-center shadow-lg hover:opacity-90 disabled:opacity-40 transition-all flex-shrink-0">
            {enviando ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
      ) : (
        <div className="p-4 bg-[var(--color-surface-container-low)] rounded-2xl text-center text-sm text-[var(--color-secondary)] flex-shrink-0">
          Este ticket está <strong>{ticket.estado}</strong>. ¿Necesitas más ayuda? Abre un nuevo ticket.
        </div>
      )}
    </div>
  );
}

// ── Modal nuevo ticket ─────────────────────────────────────────
function ModalNuevoTicket({ onCrear, onCerrar }) {
  const [titulo, setTitulo]     = useState('');
  const [tipo, setTipo]         = useState('consulta');
  const [mensaje, setMensaje]   = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    if (!titulo.trim() || !mensaje.trim()) return;
    setEnviando(true);
    try {
      const { data } = await api.post('/tickets', { titulo, tipo, mensaje });
      onCrear(data.ticket);
    } catch(e) { console.error(e); } finally { setEnviando(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={onCerrar}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--color-primary-container)] flex items-center justify-center">
              <Plus size={18} className="text-[var(--color-primary)]" />
            </div>
            <h3 className="font-bold text-xl text-[var(--color-on-surface)]">Nuevo ticket</h3>
          </div>
          <button onClick={onCerrar} className="p-2 hover:bg-gray-100 rounded-full"><X size={18} className="text-[var(--color-secondary)]" /></button>
        </div>
        <div className="space-y-5">
          <div>
            <label className="text-xs font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Tipo de solicitud</label>
            <div className="grid grid-cols-2 gap-2">
              {TIPOS_NUEVO.map(t => {
                const Icon = t.icon;
                return (
                  <button key={t.value} onClick={() => setTipo(t.value)}
                    className={`flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-semibold border-2 text-left transition-all ${
                      tipo === t.value ? 'border-[var(--color-primary)] bg-[var(--color-primary-container)] text-[var(--color-primary)]'
                      : 'border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:border-[var(--color-primary-container)]'
                    }`}>
                    <Icon size={16} className="flex-shrink-0" /> {t.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="text-xs font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Título <span className="text-red-400">*</span></label>
            <input type="text" value={titulo} onChange={e => setTitulo(e.target.value)}
              placeholder="Describe brevemente tu problema..."
              className="w-full border border-[var(--color-outline-variant)] rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
          </div>
          <div>
            <label className="text-xs font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Descripción <span className="text-red-400">*</span></label>
            <textarea value={mensaje} onChange={e => setMensaje(e.target.value)} rows={4}
              placeholder="Cuéntanos con detalle qué ocurrió..."
              className="w-full border border-[var(--color-outline-variant)] rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 resize-none" />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onCerrar} className="flex-1 py-3 border border-[var(--color-outline-variant)] rounded-full text-sm font-semibold text-[var(--color-secondary)] hover:bg-gray-50">Cancelar</button>
          <button onClick={enviar} disabled={!titulo.trim() || !mensaje.trim() || enviando}
            className="flex-1 py-3 bg-[var(--color-primary)] text-white rounded-full text-sm font-bold shadow-lg hover:opacity-90 disabled:opacity-40 flex items-center justify-center gap-2">
            {enviando ? <><Loader2 size={14} className="animate-spin" /> Enviando...</> : <><Send size={14} /> Crear ticket</>}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Página principal ───────────────────────────────────────────
export default function MisTickets() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets]               = useState([]);
  const [cargando, setCargando]             = useState(true);
  const [ticketActivo, setTicketActivo]     = useState(null);
  const [cargandoTicket, setCargandoTicket] = useState(false);
  const [modalNuevo, setModalNuevo]         = useState(false);
  const [filtro, setFiltro]                 = useState('todos');

  const cargarTickets = async () => {
    try {
      const { data } = await api.get('/tickets/mis-tickets');
      setTickets(data.tickets || []);
    } catch(e) { console.error(e); } finally { setCargando(false); }
  };

  const cargarTicketActivo = async () => {
    if (!ticketActivo) return;
    try {
      const { data } = await api.get(`/tickets/${ticketActivo._id}`);
      setTicketActivo(data.ticket);
    } catch(e) { console.error(e); }
  };

  useEffect(() => { cargarTickets(); }, []);

  const abrirTicket = async (t) => {
    setCargandoTicket(true);
    try {
      const { data } = await api.get(`/tickets/${t._id}`);
      setTicketActivo(data.ticket);
    } catch(e) { console.error(e); } finally { setCargandoTicket(false); }
  };

  const onCrearTicket = (ticket) => {
    setModalNuevo(false);
    cargarTickets();
    abrirTicket(ticket);
  };

  const filtrados = filtro === 'todos' ? tickets : tickets.filter(t => t.estado === filtro);

  const FILTROS = [
    { id: 'todos',      label: 'Todos',      count: tickets.length },
    { id: 'abierto',    label: 'Abiertos',   count: tickets.filter(t => t.estado === 'abierto').length },
    { id: 'en_proceso', label: 'En proceso', count: tickets.filter(t => t.estado === 'en_proceso').length },
    { id: 'resuelto',   label: 'Resueltos',  count: tickets.filter(t => t.estado === 'resuelto').length },
    { id: 'cerrado',    label: 'Cerrados',   count: tickets.filter(t => t.estado === 'cerrado').length },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <Navbar />
      <main className="pt-28 pb-20 px-6 max-w-7xl mx-auto flex flex-col md:flex-row gap-12">

        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-64 flex-shrink-0 gap-6">
          <div className="px-2">
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--color-on-surface)]">Mis Tickets</h2>
            <p className="text-sm text-[var(--color-secondary)] mt-1">{tickets.length} ticket(s)</p>
          </div>
          <button onClick={() => setModalNuevo(true)}
            className="flex items-center justify-center gap-2 w-full py-3 bg-[var(--color-primary)] text-white rounded-full font-bold shadow-lg hover:opacity-90">
            <Plus size={16} /> Nuevo ticket
          </button>
          <nav className="flex flex-col gap-1">
            {FILTROS.map(f => (
              <button key={f.id} onClick={() => setFiltro(f.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  filtro === f.id ? 'bg-[var(--color-surface-container-low)] text-[var(--color-primary)] font-bold'
                  : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)]'
                }`}>
                <span>{f.label}</span>
                {f.count > 0 && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    filtro === f.id ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface-container-high)] text-[var(--color-secondary)]'
                  }`}>{f.count}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="mt-2 space-y-1 border-t border-[var(--color-outline-variant)] pt-4">
            <Link to="/mi-cuenta" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all">
              <User size={16} /> Mis Reservas
            </Link>
            <Link to="/perfil" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] transition-all">
              <User size={16} /> Mi Perfil
            </Link>
            <button onClick={() => { logout(); navigate('/login'); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-secondary)] hover:bg-red-50 hover:text-red-500 transition-all">
              <LogOut size={16} /> Cerrar sesión
            </button>
          </div>
        </aside>

        {/* Contenido */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {ticketActivo ? (
              <motion.div key="chat" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                className="bg-[var(--color-surface-container-lowest)] rounded-2xl p-6 border border-[var(--color-outline-variant)]"
                style={{ height: 'calc(100vh - 10rem)' }}>
                {cargandoTicket ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 size={28} className="animate-spin text-[var(--color-primary)]" />
                  </div>
                ) : (
                  <TicketChat ticket={ticketActivo}
                    onVolver={() => { setTicketActivo(null); cargarTickets(); }}
                    onActualizar={cargarTicketActivo}
                    setTicketActivo={setTicketActivo} />
                )}
              </motion.div>
            ) : (
              <motion.div key="lista" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-[var(--color-on-surface)]">
                      {FILTROS.find(f => f.id === filtro)?.label ?? 'Todos'}
                    </h1>
                    <p className="text-[var(--color-secondary)] mt-1">{filtrados.length} ticket(s)</p>
                  </div>
                  <button onClick={() => setModalNuevo(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-[var(--color-primary)] text-white rounded-full font-bold shadow-lg hover:opacity-90">
                    <Plus size={16} /> Nuevo ticket
                  </button>
                </div>

                {cargando ? (
                  <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-[var(--color-primary)]" /></div>
                ) : filtrados.length === 0 ? (
                  <div className="text-center py-24">
                    <div className="w-20 h-20 bg-[var(--color-surface-container-low)] rounded-full flex items-center justify-center mx-auto mb-6">
                      <Ticket size={36} className="text-[var(--color-secondary)] opacity-30" />
                    </div>
                    <h3 className="text-xl font-bold text-[var(--color-on-surface)] mb-2">No hay tickets</h3>
                    <p className="text-[var(--color-secondary)] text-sm mb-8">¿Tienes algún problema o consulta? Abre un ticket.</p>
                    <button onClick={() => setModalNuevo(true)}
                      className="px-8 py-3 bg-[var(--color-primary)] text-white rounded-full font-bold text-sm hover:opacity-90 shadow-lg">
                      Crear mi primer ticket
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filtrados.map(t => {
                      const est  = ESTADO_CONFIG[t.estado];
                      const tipo = TIPO_CONFIG[t.tipo];
                      const TipoIcon = tipo?.icon ?? MessageSquare;
                      return (
                        <motion.div key={t._id}
                          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          onClick={() => abrirTicket(t)}
                          className="bg-[var(--color-surface-container-lowest)] rounded-2xl p-6 border border-[var(--color-outline-variant)] hover:shadow-lg hover:border-[var(--color-primary-container)] transition-all cursor-pointer group">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-4 flex-1 min-w-0">
                              <div className="w-12 h-12 rounded-2xl bg-[var(--color-surface-container-low)] flex items-center justify-center flex-shrink-0">
                                <TipoIcon size={20} className={tipo?.color ?? 'text-[var(--color-secondary)]'} />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <span className="text-xs font-black text-[var(--color-primary)] bg-[var(--color-primary-container)] px-2 py-0.5 rounded-full">{t.codigo}</span>
                                  <span className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full ${est.color}`}>
                                    <div className={`w-1.5 h-1.5 rounded-full ${est.dot}`} /> {est.label}
                                  </span>
                                </div>
                                <h3 className="font-bold text-[var(--color-on-surface)] truncate group-hover:text-[var(--color-primary)] transition-colors">{t.titulo}</h3>
                                <p className="text-xs text-[var(--color-secondary)] mt-1">{tipo?.label} · {tiempoRelativo(t.updatedAt)}</p>
                              </div>
                            </div>
                            <ChevronLeft size={18} className="rotate-180 text-[var(--color-secondary)] group-hover:text-[var(--color-primary)] flex-shrink-0 mt-1" />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      {modalNuevo && <ModalNuevoTicket onCrear={onCrearTicket} onCerrar={() => setModalNuevo(false)} />}
    </div>
  );
}