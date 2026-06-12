// src/hooks/usePageTitle.js
import { useEffect } from 'react';

const BASE = 'Ethereal Concierge';

/**
 * Actualiza el <title> y meta description de la página.
 * @param {string} titulo  — Título de la página (sin el nombre del sitio)
 * @param {string} [desc]  — Meta description opcional
 */
export function usePageTitle(titulo, desc) {
  useEffect(() => {
    // Title
    document.title = titulo ? `${titulo} — ${BASE}` : BASE;

    // Meta description
    if (desc) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = desc;
    }

    // Limpiar al desmontar
    return () => {
      document.title = BASE;
    };
  }, [titulo, desc]);
}