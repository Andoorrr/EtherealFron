// src/api/reservas.js
import api from './axios';

// RF06 — Disponibilidad en tiempo real
export const obtenerDisponibilidadAPI = async (negocioId, fecha) => {
  const { data } = await api.get('/reservas/disponibilidad', {
    params: { negocioId, fecha },
  });
  return data;
};

// RF07 — Crear reserva (nuevo formato con fechaInicio/fechaFin + slots)
export const crearReservaAPI = async ({ negocioId, localId, fechaInicio, fechaFin, horaInicio, horaFin, notas }) => {
  const { data } = await api.post('/reservas', {
    negocioId,
    localId:     localId     || null,
    fechaInicio,
    fechaFin:    fechaFin    || fechaInicio, // fallback para slots de 1 día
    horaInicio:  horaInicio  || '',
    horaFin:     horaFin     || '',
    notas:       notas       || '',
  });
  return data.reserva;
};

// RF08 — Cancelar reserva
export const cancelarReservaAPI = async (reservaId) => {
  const { data } = await api.patch(`/reservas/${reservaId}/cancelar`);
  return data;
};

// RF12 — Historial de reservas del cliente
export const misReservasAPI = async () => {
  const { data } = await api.get('/reservas/mis-reservas');
  return data.reservas;
};

// RF09 — Calendario del negocio
export const calendarioNegocioAPI = async (negocioId, mes, anio) => {
  const { data } = await api.get('/reservas/calendario', {
    params: { negocioId, mes, anio },
  });
  return data.reservas;
};

// RF11 — Panel del negocio
export const reservasDelNegocioAPI = async ({ fecha, estado } = {}) => {
  const { data } = await api.get('/reservas/panel/negocio', {
    params: { fecha, estado },
  });
  return data.reservas;
};

// Finanzas del negocio
export const finanzasNegocioAPI = async () => {
  const { data } = await api.get('/reservas/panel/finanzas');
  return data;
};