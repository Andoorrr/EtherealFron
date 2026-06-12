// src/hooks/useTheme.js
import { useEffect } from 'react';

export function useTheme() {
  useEffect(() => {
    // Forzar siempre modo claro
    document.documentElement.classList.remove('dark');
    localStorage.removeItem('tema');
  }, []);

  // Se mantiene la interfaz para no romper componentes que lo usan
  return { oscuro: false, toggleTema: () => {} };
}