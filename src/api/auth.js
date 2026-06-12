// src/api/auth.js
import api from './axios';

export const loginAPI = async (correo, password) => {
  const { data } = await api.post('/auth/login', { correo, password });
  return data; // { ok, token, usuario }
};

export const registrarAPI = async (datos) => {
  const { data } = await api.post('/auth/registro', datos);
  return data; // { ok, token, usuario }
};

export const obtenerYoAPI = async () => {
  const { data } = await api.get('/auth/yo');
  return data.usuario;
};