// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const loginAPI = async (correo, password) => {
  const { data } = await api.post('/auth/login', { correo, password });
  return data;
};

export const obtenerMiNegocio = async () => {
  const { data } = await api.get('/negocios/panel/mi-negocio');
  return data.negocio;
};

export const obtenerReservasNegocio = async (filtros = {}) => {
  const { data } = await api.get('/reservas/panel/negocio', { params: filtros });
  return data.reservas;
};

export const calcularStats = (reservas) => {
  const total       = reservas.length;
  const confirmadas = reservas.filter(r => r.estado === 'confirmada').length;
  const canceladas  = reservas.filter(r => r.estado === 'cancelada').length;
  const completadas = reservas.filter(r => r.estado === 'completada').length;
  const ocupacion   = total > 0 ? Math.round((confirmadas / total) * 100) : 0;
  return { total, confirmadas, canceladas, completadas, ocupacion };
};

export const obtenerFinanzasNegocio = async () => {
  const { data } = await api.get('/reservas/panel/finanzas');
  return data; // { resumen, transacciones }
};