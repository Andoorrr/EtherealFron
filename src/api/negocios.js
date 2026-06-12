// src/api/negocios.js
import api from './axios';

export const listarNegociosAPI = async (categoria = '') => {
  const params = categoria ? { categoria } : {};
  const { data } = await api.get('/negocios', { params });
  return data.negocios;
};

export const obtenerNegocioAPI = async (id) => {
  const { data } = await api.get(`/negocios/${id}`);
  return data.negocio;
};

export const crearNegocioAPI = async (datosNegocio) => {
  const { data } = await api.post('/negocios', datosNegocio);
  return data.negocio;
};

export const actualizarNegocioAPI = async (id, datosNegocio) => {
  const { data } = await api.put(`/negocios/${id}`, datosNegocio);
  return data.negocio;
};

export const miNegocioAPI = async () => {
  const { data } = await api.get('/negocios/panel/mi-negocio');
  return data.negocio;
};