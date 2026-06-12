// src/components/Sidebar.jsx
import { LayoutDashboard, Home, CalendarDays, BarChart3, Wallet, Headphones, PlusCircle, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { icon: LayoutDashboard, label: 'Resumen',      active: true },
  { icon: Home,            label: 'Mi Negocio' },
  { icon: CalendarDays,    label: 'Reservas' },
  { icon: BarChart3,       label: 'Estadísticas' },
  { icon: Wallet,          label: 'Finanzas' },
  { icon: Headphones,      label: 'Soporte' },
];

export function Sidebar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin');
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-[var(--color-surface)] flex flex-col py-8 gap-1 overflow-y-auto border-r border-[var(--color-outline-variant)] z-50">
      {/* Logo */}
      <div className="px-8 mb-10">
        <Link to="/" className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white font-bold">
            EC
          </div>
          <h1 className="text-xl font-bold tracking-tighter text-[var(--color-primary)]">The Ethereal</h1>
        </Link>
        <p className="text-[10px] uppercase tracking-widest font-bold opacity-60 ml-1">Business Suite</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-full transition-all duration-200 text-sm font-medium ${
              item.active
                ? 'bg-[var(--color-primary)] text-white shadow-sm'
                : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)]'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 mt-auto space-y-3">
        {/* Usuario */}
        {usuario && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[var(--color-surface-container-low)]">
            <div className="w-9 h-9 rounded-full bg-[var(--color-primary-container)] flex items-center justify-center text-[var(--color-primary)] font-bold text-sm">
              {usuario.nombre?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[var(--color-on-surface)] truncate">{usuario.nombre}</p>
              <p className="text-xs text-[var(--color-secondary)] truncate">{usuario.correo}</p>
            </div>
          </div>
        )}

        <button className="w-full bg-[var(--color-primary)] text-white rounded-full py-4 font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-lg">
          <PlusCircle className="w-5 h-5" />
          Nueva reserva
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-full text-[var(--color-secondary)] hover:text-red-500 hover:bg-[var(--color-surface-container-low)] transition-all text-sm font-medium"
        >
          <LogOut className="w-4 h-4" /> Cerrar sesión
        </button>
      </div>
    </aside>
  );
}