// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { loginAPI, registrarAPI, obtenerYoAPI } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al iniciar la app, verificar si hay sesión activa
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setCargando(false); return; }

    obtenerYoAPI()
      .then(setUsuario)
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
      })
      .finally(() => setCargando(false));
  }, []);

  const login = async (correo, password) => {
    const data = await loginAPI(correo, password);
    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data.usuario;
  };

  const registrar = async (datos) => {
    const data = await registrarAPI(datos);
    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data.usuario;
  };

  // ── Para Google OAuth — recibe el token de la URL ──────────
  const loginConToken = async (token) => {
    localStorage.setItem('token', token);
    const u = await obtenerYoAPI();
    localStorage.setItem('usuario', JSON.stringify(u));
    setUsuario(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  const estaAutenticado = !!usuario;
  const esNegocio = usuario?.rol === 'negocio';
  const esAdmin   = usuario?.rol === 'admin';

  return (
    <AuthContext.Provider value={{
      usuario, cargando, estaAutenticado, esNegocio, esAdmin,
      login, registrar, loginConToken, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
};