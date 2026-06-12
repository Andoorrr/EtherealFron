// src/hooks/useTicketSocket.js
import { useEffect, useRef } from 'react';
import { getSocket } from '../api/socket';

export function useTicketSocket(ticketId, { onMensaje, onEstado } = {}) {
  const onMensajeRef = useRef(onMensaje);
  const onEstadoRef  = useRef(onEstado);

  useEffect(() => { onMensajeRef.current = onMensaje; });
  useEffect(() => { onEstadoRef.current  = onEstado;  });

  useEffect(() => {
    if (!ticketId) return;
    const socket = getSocket();
    const idStr  = String(ticketId);

    socket.emit('ticket:join', idStr);

    const handleMensaje = (data) => {
      if (String(data.ticketId) === idStr && onMensajeRef.current) {
        onMensajeRef.current(data);
      }
    };
    const handleEstado = (data) => {
      if (String(data.ticketId) === idStr && onEstadoRef.current) {
        onEstadoRef.current(data);
      }
    };

    socket.on('ticket:mensaje', handleMensaje);
    socket.on('ticket:estado',  handleEstado);

    return () => {
      socket.emit('ticket:leave', idStr);
      socket.off('ticket:mensaje', handleMensaje);
      socket.off('ticket:estado',  handleEstado);
    };
  }, [ticketId]);
}