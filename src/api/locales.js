// src/api/locales.js
import api from './axios';

export const listarLocalesAPI  = (params = {}) =>
  api.get('/locales', { params }).then(r => r.data.locales);

export const obtenerLocalAPI   = (id) =>
  api.get(`/locales/${id}`).then(r => r.data.local);

export const crearLocalAPI     = (datos) =>
  api.post('/locales', datos).then(r => r.data.local);

export const actualizarLocalAPI = (id, datos) =>
  api.put(`/locales/${id}`, datos).then(r => r.data.local);

export const misLocalesAPI     = () =>
  api.get('/locales/panel/mis-locales').then(r => r.data.locales);

export const desactivarLocalAPI = (id) =>
  api.delete(`/locales/${id}`).then(r => r.data);