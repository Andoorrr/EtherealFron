// src/components/TopBar.jsx
import { ArrowLeft, RefreshCw, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TopBar({ title, onRefresh, onMenu }) {
  const navigate = useNavigate();
  return (
    <div className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-[var(--color-surface)]/90 backdrop-blur-md border-b border-[var(--color-outline-variant)] flex items-center justify-between px-4 md:px-8 z-40">
      
      <div className="flex items-center gap-3">
        {/* Hamburguesa — solo mobile */}
        {onMenu && (
          <button onClick={onMenu}
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full bg-[var(--color-primary)] text-white hover:opacity-90 transition-all shadow-md">
            <Menu size={20} />
          </button>
        )}
        {/* Flecha volver — solo desktop */}
        <button onClick={() => navigate(-1)}
          className="hidden lg:flex w-9 h-9 items-center justify-center rounded-full hover:bg-[var(--color-surface-container-low)] transition-colors text-[var(--color-secondary)]">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-[var(--color-on-surface)] text-base md:text-lg">{title}</h1>
      </div>

      {onRefresh && (
        <button onClick={onRefresh}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[var(--color-surface-container-low)] transition-colors text-[var(--color-secondary)]">
          <RefreshCw size={16} />
        </button>
      )}
    </div>
  );
}