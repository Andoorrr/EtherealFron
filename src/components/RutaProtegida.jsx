// src/components/RutaProtegida.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RutaProtegida({ children, rol }) {
  const { estaAutenticado, usuario, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Si no está autenticado → login
  if (!estaAutenticado) return <Navigate to="/login" replace />;

  // Si se requiere un rol específico y el usuario no lo tiene
  if (rol && usuario?.rol !== rol && usuario?.rol !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}