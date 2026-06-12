// src/api/axios.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
});

// Adjunta el token JWT y Content-Type correcto automáticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // Solo setear JSON si no es FormData (para no romper uploads de imágenes)
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

// Si el token expira o la cuenta es baneada, redirige al login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const esRutaAuth = error.config?.url?.includes('/auth/');
    const data = error.response?.data;

    // Cuenta baneada → redirigir a pantalla de bloqueo
    if (error.response?.status === 403 && data?.bloqueado) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      // Guardar ANTES de redirigir
      sessionStorage.setItem('bloqueo', JSON.stringify({
        tipo:    data.tipo,
        entidad: data.entidad,
        motivo:  data.motivo,
      }));
      window.location.href = '/cuenta-bloqueada';
      return Promise.reject(error);
    }

    // Token expirado → redirigir al login
    if (error.response?.status === 401 && !esRutaAuth) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;