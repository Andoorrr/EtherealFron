// src/components/AnunciosWidget.jsx
// Muestra anuncios del admin — úsalo en DashboardNegocio y MisReservas
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Megaphone, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TIPO_COLOR = {
  todos:    'bg-[var(--color-primary-container)] text-[var(--color-primary)] border-[var(--color-primary-container)]',
  negocios: 'bg-amber-100 text-amber-700 border-amber-200',
  clientes: 'bg-blue-100 text-blue-700 border-blue-200',
};

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

export default function AnunciosWidget() {
  const { usuario } = useAuth();
  const [anuncios, setAnuncios] = useState([]);
  const [cerrados, setCerrados] = useState(() => {
    try { return JSON.parse(localStorage.getItem('anunciosCerrados') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    // Llamada sin token — ruta pública
    fetch(`${BASE_URL}/admin/anuncios`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        const rol = usuario?.rol ?? 'cliente';
        const filtrados = (data.anuncios || []).filter(a =>
          a.publicado !== false && (
            a.tipo === 'todos' ||
            (rol === 'negocio' && a.tipo === 'negocios') ||
            (rol === 'cliente' && a.tipo === 'clientes') ||
            a.tipo === rol
          )
        );
        setAnuncios(filtrados);
      })
      .catch(() => {});
  }, [usuario]);

  const cerrar = (id) => {
    const nuevos = [...cerrados, id];
    setCerrados(nuevos);
    localStorage.setItem('anunciosCerrados', JSON.stringify(nuevos));
  };

  const visibles = anuncios.filter(a => !cerrados.includes(a._id));
  if (visibles.length === 0) return null;

  return (
    <div className="space-y-3 mb-6">
      <AnimatePresence>
        {visibles.map(a => (
          <motion.div key={a._id}
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className={`flex items-start gap-4 p-4 rounded-2xl border ${TIPO_COLOR[a.tipo] ?? TIPO_COLOR.todos}`}>
            <Megaphone size={18} className="flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm">{a.titulo}</p>
              <p className="text-xs mt-0.5 opacity-80">{a.contenido}</p>
            </div>
            <button onClick={() => cerrar(a._id)}
              className="flex-shrink-0 p-1 rounded-full hover:bg-black/10 transition-colors">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}