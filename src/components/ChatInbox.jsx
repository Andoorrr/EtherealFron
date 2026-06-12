// src/components/ChatInbox.jsx
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Loader2, MessageCircle, Check, CheckCheck, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { getSocket } from '../api/socket';

function formatFecha(fecha) {
  const d = new Date(fecha);
  const hoy = new Date();
  const ayer = new Date(hoy); ayer.setDate(ayer.getDate() - 1);
  if (d.toDateString() === hoy.toDateString()) return d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === ayer.toDateString()) return 'Ayer';
  return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
}

export default function ChatInbox({ negocioId }) {
  const { usuario } = useAuth();
  const [conversaciones, setConversaciones] = useState([]);
  const [seleccionada, setSeleccionada]     = useState(null);
  const [mensajes, setMensajes]             = useState([]);
  const [texto, setTexto]                   = useState('');
  const [enviando, setEnviando]             = useState(false);
  const [cargando, setCargando]             = useState(true);
  const [cargandoMsgs, setCargandoMsgs]     = useState(false);
  const [escribiendo, setEscribiendo]       = useState(false);
  const [busqueda, setBusqueda]             = useState('');
  const bottomRef = useRef(null);
  const timerRef  = useRef(null);
  const socket    = getSocket();

  // Cargar lista de conversaciones
  const cargarConversaciones = async () => {
    try {
      const { data } = await api.get('/conversaciones/mis-chats');
      setConversaciones(data.conversaciones ?? []);
    } catch (e) { console.error(e); }
    finally { setCargando(false); }
  };

  useEffect(() => {
    cargarConversaciones();
    // Suscribir el negocio para recibir nuevas conversaciones en tiempo real
    if (negocioId) socket.emit('negocio:online', negocioId);

    // Escuchar nuevos mensajes en cualquier conversación
    socket.on('chat:mensaje', ({ conversacionId, mensaje }) => {
      setConversaciones(prev => prev.map(c =>
        c._id === conversacionId
          ? { ...c, ultimoMsg: mensaje, noLeidos: seleccionada?._id === conversacionId ? 0 : (c.noLeidos ?? 0) + 1, ultimoMensaje: new Date() }
          : c
      ).sort((a, b) => new Date(b.ultimoMensaje) - new Date(a.ultimoMensaje)));

      if (seleccionada?._id === conversacionId) {
        setMensajes(prev => prev.some(m => m._id === mensaje._id) ? prev : [...prev, mensaje]);
        api.patch(`/conversaciones/${conversacionId}/leidos`).catch(() => {});
      }
    });

    return () => {
      if (negocioId) socket.emit('negocio:offline', negocioId);
      socket.off('chat:mensaje');
    };
  }, [negocioId, seleccionada?._id]);

  // Cargar mensajes de conversación seleccionada
  const abrirConversacion = async (conv) => {
    setSeleccionada(conv);
    setCargandoMsgs(true);
    try {
      const { data } = await api.get(`/conversaciones/${conv._id}`);
      setMensajes(data.conversacion.mensajes ?? []);
      await api.patch(`/conversaciones/${conv._id}/leidos`);
      setConversaciones(prev => prev.map(c => c._id === conv._id ? { ...c, noLeidos: 0 } : c));
      // Unirse a la sala del chat
      socket.emit('chat:join', conv._id);
      socket.on('chat:typing', ({ nombre }) => {
        setEscribiendo(true);
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setEscribiendo(false), 2500);
      });
    } catch (e) { console.error(e); }
    finally { setCargandoMsgs(false); }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes, escribiendo]);

  const enviar = async () => {
    if (!texto.trim() || enviando || !seleccionada?._id) return;
    const contenido = texto.trim();
    setTexto('');
    setEnviando(true);
    try {
      await api.post(`/conversaciones/${seleccionada._id}/mensaje`, { contenido });
    } catch (e) { console.error(e); setTexto(contenido); }
    finally { setEnviando(false); }
  };

  const handleTyping = () => {
    if (!seleccionada?._id) return;
    socket.emit('chat:typing', { conversacionId: seleccionada._id, nombre: usuario?.nombre });
  };

  const esPropio = (msg) => msg.rolAutor === 'negocio';

  const convFiltradas = conversaciones.filter(c =>
    c.cliente?.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.cliente?.correo?.toLowerCase().includes(busqueda.toLowerCase())
  );

  const totalNoLeidos = conversaciones.reduce((sum, c) => sum + (c.noLeidos ?? 0), 0);

  return (
    <div className="flex h-[calc(100vh-200px)] min-h-[500px] bg-white rounded-3xl border border-[var(--color-outline-variant)] overflow-hidden shadow-sm">

      {/* ── Lista de conversaciones ─── */}
      <div className={`flex flex-col border-r border-[var(--color-outline-variant)] bg-[#f6faf9] ${seleccionada ? 'hidden md:flex w-80' : 'flex w-full md:w-80'}`}>
        <div className="px-5 py-5 border-b border-[var(--color-outline-variant)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[var(--color-on-surface)]">Mensajes</h3>
            {totalNoLeidos > 0 && (
              <span className="w-6 h-6 rounded-full bg-[#0f6b58] text-white text-xs font-bold flex items-center justify-center">
                {totalNoLeidos > 9 ? '9+' : totalNoLeidos}
              </span>
            )}
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#43627d]/50" />
            <input value={busqueda} onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar cliente..."
              className="w-full bg-white rounded-full pl-9 pr-4 py-2 text-sm text-[#2a3433] placeholder:text-[#43627d]/40 outline-none focus:ring-2 focus:ring-[#0f6b58]/20 border border-[#0f6b58]/10" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {cargando ? (
            <div className="flex justify-center py-12">
              <Loader2 size={24} className="animate-spin text-[#0f6b58]" />
            </div>
          ) : convFiltradas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 gap-3">
              <MessageCircle size={40} className="text-[#0f6b58]/20" />
              <p className="text-sm text-[#43627d] text-center">No tienes mensajes aún</p>
            </div>
          ) : (
            convFiltradas.map(conv => (
              <button key={conv._id} onClick={() => abrirConversacion(conv)}
                className={`w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-white transition-colors border-b border-[#0f6b58]/5 ${seleccionada?._id === conv._id ? 'bg-white' : ''}`}>
                <div className="relative flex-shrink-0">
                  <div className="w-11 h-11 rounded-full bg-[#0f6b58] flex items-center justify-center text-white font-bold text-base">
                    {conv.cliente?.nombre?.[0]?.toUpperCase()}
                  </div>
                  {conv.noLeidos > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#0f6b58] text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#f6faf9]">
                      {conv.noLeidos}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <p className="font-semibold text-sm text-[#2a3433] truncate">{conv.cliente?.nombre}</p>
                    {conv.ultimoMensaje && (
                      <span className="text-[10px] text-[#43627d]/50 flex-shrink-0 ml-2">{formatFecha(conv.ultimoMensaje)}</span>
                    )}
                  </div>
                  <p className={`text-xs truncate ${conv.noLeidos > 0 ? 'text-[#0f6b58] font-semibold' : 'text-[#43627d]/60'}`}>
                    {conv.ultimoMsg?.contenido ?? 'Sin mensajes'}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* ── Panel de chat ─── */}
      <div className={`flex flex-col flex-1 ${!seleccionada ? 'hidden md:flex' : 'flex'}`}>
        {!seleccionada ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <MessageCircle size={56} className="text-[#0f6b58]/15" />
            <p className="text-[#43627d] font-medium">Selecciona una conversación</p>
          </div>
        ) : (
          <>
            {/* Header chat */}
            <div className="flex items-center gap-3 px-6 py-4 border-b border-[var(--color-outline-variant)] flex-shrink-0">
              <button onClick={() => { setSeleccionada(null); socket.emit('chat:leave', seleccionada._id); }}
                className="md:hidden text-[#43627d] hover:text-[#0f6b58] mr-1">
                ←
              </button>
              <div className="w-10 h-10 rounded-full bg-[#0f6b58] flex items-center justify-center text-white font-bold flex-shrink-0">
                {seleccionada.cliente?.nombre?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-sm text-[var(--color-on-surface)]">{seleccionada.cliente?.nombre}</p>
                <p className="text-xs text-[#43627d]/60">{seleccionada.cliente?.correo}</p>
              </div>
            </div>

            {/* Mensajes */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 bg-[#f6faf9]">
              {cargandoMsgs ? (
                <div className="flex justify-center py-12"><Loader2 size={24} className="animate-spin text-[#0f6b58]" /></div>
              ) : mensajes.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3">
                  <p className="text-sm text-[#43627d]">Aún no hay mensajes en esta conversación</p>
                </div>
              ) : (
                mensajes.map((msg, i) => {
                  const propio = esPropio(msg);
                  return (
                    <motion.div key={msg._id ?? i}
                      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                      className={`flex ${propio ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        propio ? 'bg-[#0f6b58] text-white rounded-br-sm' : 'bg-white text-[#2a3433] rounded-bl-sm shadow-sm border border-[#0f6b58]/8'
                      }`}>
                        <p>{msg.contenido}</p>
                        <div className={`flex items-center justify-end gap-1 mt-1 ${propio ? 'text-white/60' : 'text-[#43627d]/40'}`}>
                          <span className="text-[10px]">{new Date(msg.createdAt).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</span>
                          {propio && (msg.leido ? <CheckCheck size={12} className="text-green-300" /> : <Check size={12} />)}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}

              <AnimatePresence>
                {escribiendo && (
                  <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="flex justify-start">
                    <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm border border-[#0f6b58]/8 flex items-center gap-1">
                      {[0,1,2].map(i => (
                        <motion.span key={i} className="w-1.5 h-1.5 rounded-full bg-[#43627d]/50"
                          animate={{ y: [0,-4,0] }} transition={{ duration: 0.6, delay: i*0.15, repeat: Infinity }} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="px-5 py-4 bg-white border-t border-[var(--color-outline-variant)] flex-shrink-0">
              <div className="flex items-end gap-2">
                <textarea value={texto}
                  onChange={e => { setTexto(e.target.value); handleTyping(); }}
                  onKeyDown={e => { if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } }}
                  placeholder="Escribe tu respuesta..."
                  rows={1}
                  className="flex-1 resize-none bg-[#f6faf9] rounded-2xl px-4 py-3 text-sm text-[#2a3433] placeholder:text-[#43627d]/40 outline-none focus:ring-2 focus:ring-[#0f6b58]/20 max-h-24 overflow-y-auto" />
                <button onClick={enviar} disabled={!texto.trim() || enviando}
                  className="w-10 h-10 rounded-full bg-[#0f6b58] flex items-center justify-center text-white hover:opacity-90 transition-opacity disabled:opacity-40 flex-shrink-0">
                  {enviando ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}