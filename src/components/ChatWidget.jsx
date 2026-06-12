// src/components/ChatWidget.jsx
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Loader2, MessageCircle, Check, CheckCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { getSocket } from '../api/socket';

export default function ChatWidget({ negocio, onCerrar }) {
  const { usuario } = useAuth();
  const [conversacion, setConversacion] = useState(null);
  const [mensajes, setMensajes]         = useState([]);
  const [texto, setTexto]               = useState('');
  const [enviando, setEnviando]         = useState(false);
  const [cargando, setCargando]         = useState(true);
  const [escribiendo, setEscribiendo]   = useState(false);
  const bottomRef = useRef(null);
  const timerRef  = useRef(null);
  const convIdRef = useRef(null);
  const socket    = getSocket(); // ref para usar en listeners sin re-render

  // Inicializar conversación
  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await api.post('/conversaciones', { negocioId: negocio._id });
        const conv = data.conversacion;
        setConversacion(conv);
        setMensajes(conv.mensajes ?? []);
        convIdRef.current = conv._id;

        // Marcar como leídos al abrir
        await api.patch(`/conversaciones/${conv._id}/leidos`).catch(() => {});

        // Unirse a la sala del chat
        socket.emit('chat:join', conv._id);
      } catch (e) {
        console.error('Error iniciando conversación:', e);
      } finally {
        setCargando(false);
      }
    };
    init();

    return () => {
      if (convIdRef.current) {
        socket.emit('chat:leave', convIdRef.current);
      }
      socket.off('chat:mensaje');
      socket.off('chat:typing');
      clearTimeout(timerRef.current);
    };
  }, [negocio._id]);

  // Escuchar mensajes nuevos
  useEffect(() => {
    const onMensaje = ({ conversacionId, mensaje }) => {
      if (conversacionId !== convIdRef.current) return;
      setMensajes(prev => {
        if (prev.some(m => m._id === mensaje._id)) return prev;
        return [...prev, mensaje];
      });
      api.patch(`/conversaciones/${conversacionId}/leidos`).catch(() => {});
    };

    const onTyping = () => {
      setEscribiendo(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setEscribiendo(false), 2500);
    };

    socket.on('chat:mensaje', onMensaje);
    socket.on('chat:typing', onTyping);

    return () => {
      socket.off('chat:mensaje', onMensaje);
      socket.off('chat:typing', onTyping);
    };
  }, []);

  // Scroll al último mensaje
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes, escribiendo]);

  const handleTyping = () => {
    if (!convIdRef.current) return;
    socket.emit('chat:typing', { conversacionId: convIdRef.current, nombre: usuario?.nombre });
  };

  const enviar = async () => {
    const contenido = texto.trim();
    if (!contenido || enviando || !convIdRef.current) return;
    setTexto('');
    setEnviando(true);
    try {
      await api.post(`/conversaciones/${convIdRef.current}/mensaje`, { contenido });
    } catch (e) {
      console.error('Error enviando mensaje:', e);
      setTexto(contenido); // restaurar si falla
    } finally {
      setEnviando(false);
    }
  };

  const formatHora = (fecha) =>
    new Date(fecha).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });

  const esPropio = (msg) =>
    msg.autor?._id === usuario?._id || msg.autor === usuario?._id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="fixed bottom-6 right-6 z-[200] w-[360px] max-h-[560px] flex flex-col bg-white rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.18)] border border-[#0f6b58]/10 overflow-hidden">

      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 bg-[#0f6b58] flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
          {negocio?.nombre?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white text-sm truncate">{negocio?.nombre}</p>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-white/70 text-xs">En línea</span>
          </div>
        </div>
        <button onClick={onCerrar}
          className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors flex-shrink-0">
          <X size={16} />
        </button>
      </div>

      {/* Mensajes */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-0 bg-[#f6faf9]">
        {cargando ? (
          <div className="flex justify-center items-center h-32">
            <Loader2 size={24} className="animate-spin text-[#0f6b58]" />
          </div>
        ) : mensajes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 gap-3">
            <MessageCircle size={36} className="text-[#0f6b58]/20" />
            <p className="text-xs text-[#43627d] text-center">
              Inicia la conversación con <strong>{negocio?.nombre}</strong>
            </p>
          </div>
        ) : (
          mensajes.map((msg, i) => {
            const propio = esPropio(msg);
            return (
              <motion.div key={msg._id ?? i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex ${propio ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  propio
                    ? 'bg-[#0f6b58] text-white rounded-br-sm'
                    : 'bg-white text-[#2a3433] rounded-bl-sm shadow-sm border border-[#0f6b58]/8'
                }`}>
                  <p>{msg.contenido}</p>
                  <div className={`flex items-center justify-end gap-1 mt-1 ${propio ? 'text-white/60' : 'text-[#43627d]/50'}`}>
                    <span className="text-[10px]">{formatHora(msg.createdAt)}</span>
                    {propio && (
                      msg.leido
                        ? <CheckCheck size={12} className="text-green-300" />
                        : <Check size={12} />
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}

        {/* Indicador "está escribiendo" */}
        <AnimatePresence>
          {escribiendo && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex justify-start">
              <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm border border-[#0f6b58]/8 flex items-center gap-1">
                {[0,1,2].map(i => (
                  <motion.span key={i} className="w-1.5 h-1.5 rounded-full bg-[#43627d]/50"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 bg-white border-t border-[#0f6b58]/8 flex-shrink-0">
        <div className="flex items-end gap-2">
          <textarea
            value={texto}
            onChange={e => { setTexto(e.target.value); handleTyping(); }}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } }}
            placeholder="Escribe tu mensaje..."
            rows={1}
            className="flex-1 resize-none bg-[#f6faf9] rounded-2xl px-4 py-3 text-sm text-[#2a3433] placeholder:text-[#43627d]/40 outline-none focus:ring-2 focus:ring-[#0f6b58]/20 max-h-24 overflow-y-auto"
            style={{ lineHeight: '1.4' }}
          />
          <button
            onClick={enviar}
            disabled={!texto.trim() || enviando}
            className="w-10 h-10 rounded-full bg-[#0f6b58] flex items-center justify-center text-white hover:opacity-90 transition-opacity disabled:opacity-40 flex-shrink-0 shadow-sm">
            {enviando ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
        <p className="text-[10px] text-[#43627d]/40 text-center mt-2">Enter para enviar · Shift+Enter para nueva línea</p>
      </div>
    </motion.div>
  );
}