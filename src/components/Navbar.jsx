// src/components/Navbar.jsx
import { useState, useRef, useEffect } from 'react';
import {
  Bell, LogOut, LayoutDashboard, Shield, User, Settings,
  Ticket, CalendarDays, ChevronDown, Menu, X, Home, Compass
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificacionesDropdown from './NotificacionesDropdown';

function AvatarDropdown({ usuario, esNegocio, esAdmin, onLogout }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const LINKS = esAdmin ? [
    { icon: Shield,          label: 'Panel Admin',   to: '/admin-panel' },
    { icon: Settings,        label: 'Configuración', to: '/perfil'      },
  ] : esNegocio ? [
    { icon: LayoutDashboard, label: 'Mi Panel',      to: '/panel'       },
    { icon: Settings,        label: 'Configuración', to: '/perfil'      },
  ] : [
    { icon: CalendarDays,    label: 'Mis Reservas',  to: '/mi-cuenta'   },
    { icon: Ticket,          label: 'Mis Tickets',   to: '/mis-tickets' },
    { icon: Settings,        label: 'Mi Perfil',     to: '/perfil'      },
  ];

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setAbierto(a => !a)}
        className="flex items-center gap-2 hover:opacity-90 transition-opacity">
        <div className="w-10 h-10 rounded-full overflow-hidden bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-sm border-2 border-[var(--color-primary-container)] flex-shrink-0">
          {usuario?.foto
            ? <img src={usuario.foto} alt={usuario.nombre} className="w-full h-full object-cover" />
            : usuario?.nombre?.[0]?.toUpperCase()
          }
        </div>
        <span className="hidden md:block text-sm font-medium text-[var(--color-on-surface)]">
          {usuario?.nombre?.split(' ')[0]}
        </span>
        <ChevronDown size={14} className={`hidden md:block text-[var(--color-secondary)] transition-transform ${abierto ? 'rotate-180' : ''}`} />
      </button>

      {abierto && (
        <div className="absolute right-0 top-14 w-56 bg-[var(--color-surface-container-lowest)] rounded-2xl shadow-2xl border border-[var(--color-outline-variant)] overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]">
            <p className="font-bold text-sm text-[var(--color-on-surface)] truncate">{usuario?.nombre}</p>
            <p className="text-xs text-[var(--color-secondary)] truncate">{usuario?.correo}</p>
          </div>
          <div className="py-2">
            {LINKS.map(({ icon: Icon, label, to }) => (
              <button key={to} onClick={() => { navigate(to); setAbierto(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-primary)] transition-all text-left">
                <Icon size={16} className="flex-shrink-0" /> {label}
              </button>
            ))}
          </div>
          <div className="py-2 border-t border-[var(--color-outline-variant)]">
            <button onClick={() => { onLogout(); setAbierto(false); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-all text-left">
              <LogOut size={16} className="flex-shrink-0" /> Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuMobile({ abierto, onCerrar, usuario, estaAutenticado, esNegocio, esAdmin, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const NAV_LINKS = [
    { icon: Home,            label: 'Inicio',       to: '/' },
    { icon: Compass,         label: 'Descubrir',    to: '/descubrir' },
    ...(!esNegocio && !esAdmin && estaAutenticado ? [
      { icon: CalendarDays,  label: 'Mis Reservas', to: '/mi-cuenta'   },
      { icon: Ticket,        label: 'Mis Tickets',  to: '/mis-tickets' },
    ] : []),
    ...(esAdmin ? [{ icon: Shield,          label: 'Panel Admin', to: '/admin-panel' }] : []),
    ...(esNegocio && !esAdmin ? [{ icon: LayoutDashboard, label: 'Mi Panel', to: '/panel' }] : []),
  ];

  const USER_LINKS = estaAutenticado ? (esAdmin ? [
    { icon: Shield,   label: 'Panel Admin',   to: '/admin-panel' },
    { icon: Settings, label: 'Configuración', to: '/perfil'      },
  ] : esNegocio ? [
    { icon: LayoutDashboard, label: 'Mi Panel',      to: '/panel'  },
    { icon: Settings,        label: 'Configuración', to: '/perfil' },
  ] : [
    { icon: CalendarDays, label: 'Mis Reservas', to: '/mi-cuenta'   },
    { icon: Ticket,       label: 'Mis Tickets',  to: '/mis-tickets' },
    { icon: User,         label: 'Mi Perfil',    to: '/perfil'      },
  ]) : [];

  const ir = (to) => { navigate(to); onCerrar(); };

  if (!abierto) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={onCerrar} />
      <div className="fixed top-0 right-0 h-full w-72 bg-[var(--color-surface-container-lowest)] z-50 shadow-2xl flex flex-col"
        style={{ animation: 'slideIn 0.25s ease-out' }}>
        <style>{`@keyframes slideIn { from { transform: translateX(100%); opacity:0; } to { transform: translateX(0); opacity:1; } }`}</style>

        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--color-outline-variant)]">
          <span className="text-lg font-extrabold tracking-tighter text-[var(--color-primary)]">Ethereal</span>
          <button onClick={onCerrar}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[var(--color-surface-container-low)] transition-colors">
            <X size={18} className="text-[var(--color-secondary)]" />
          </button>
        </div>

        {estaAutenticado && usuario && (
          <div className="flex items-center gap-3 px-6 py-4 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]">
            <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-sm flex-shrink-0 overflow-hidden">
              {usuario.foto
                ? <img src={usuario.foto} alt={usuario.nombre} className="w-full h-full object-cover" />
                : usuario.nombre?.[0]?.toUpperCase()
              }
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm text-[var(--color-on-surface)] truncate">{usuario.nombre}</p>
              <p className="text-xs text-[var(--color-secondary)] truncate">{usuario.correo}</p>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] px-6 mb-2">Navegación</p>
          {NAV_LINKS.map(({ icon: Icon, label, to }) => (
            <button key={to} onClick={() => ir(to)}
              className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-all text-left ${
                isActive(to)
                  ? 'text-[var(--color-primary)] bg-[var(--color-primary-container)]/20 font-bold'
                  : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)]'
              }`}>
              <Icon size={17} className="flex-shrink-0" /> {label}
            </button>
          ))}

          {estaAutenticado && USER_LINKS.length > 0 && (
            <>
              <div className="my-3 mx-6 h-px bg-[var(--color-outline-variant)]" />
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] px-6 mb-2">Mi cuenta</p>
              {USER_LINKS.map(({ icon: Icon, label, to }) => (
                <button key={to} onClick={() => ir(to)}
                  className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-all text-left ${
                    isActive(to)
                      ? 'text-[var(--color-primary)] bg-[var(--color-primary-container)]/20 font-bold'
                      : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)]'
                  }`}>
                  <Icon size={17} className="flex-shrink-0" /> {label}
                </button>
              ))}
            </>
          )}
        </div>

        <div className="border-t border-[var(--color-outline-variant)] p-4 space-y-3">
          {estaAutenticado ? (
            <button onClick={() => { onLogout(); onCerrar(); }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full border-2 border-red-200 text-red-500 text-sm font-bold hover:bg-red-50 transition-all">
              <LogOut size={16} /> Cerrar sesión
            </button>
          ) : (
            <button onClick={() => ir('/login')}
              className="w-full py-3 bg-[var(--color-primary)] text-white rounded-full font-bold text-sm hover:opacity-90 transition-opacity">
              Iniciar sesión
            </button>
          )}
        </div>
      </div>
    </>
  );
}

export default function Navbar() {
  const { estaAutenticado, usuario, esNegocio, esAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className={`fixed top-0 w-full z-50 flex justify-between items-center px-8 h-20 font-headline text-sm tracking-tight transition-all duration-300 ${
        scrolled
          ? 'bg-[var(--color-surface)]/80 backdrop-blur-md shadow-[var(--shadow-editorial)]'
          : 'bg-white/95 shadow-sm'
      }`}>

        <Link to="/" className="text-2xl font-bold tracking-tighter text-[var(--color-primary)] hover:opacity-80 transition-opacity">
          Ethereal
        </Link>

        {/* Links desktop */}
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/" className={`transition-colors duration-300 ${isActive('/') ? 'text-[var(--color-primary)] font-semibold border-b-2 border-[var(--color-primary)]' : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)]'}`}>
            Inicio
          </Link>
          <Link to="/descubrir" className={`transition-colors duration-300 ${isActive('/descubrir') ? 'text-[var(--color-primary)] font-semibold border-b-2 border-[var(--color-primary)]' : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)]'}`}>
            Descubrir
          </Link>
          {estaAutenticado && !esNegocio && !esAdmin && (
            <Link to="/mi-cuenta" className={`transition-colors duration-300 ${isActive('/mi-cuenta') ? 'text-[var(--color-primary)] font-semibold border-b-2 border-[var(--color-primary)]' : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)]'}`}>
              Mis Reservas
            </Link>
          )}
          {estaAutenticado && !esNegocio && !esAdmin && (
            <Link to="/mis-tickets" className={`transition-colors duration-300 ${isActive('/mis-tickets') ? 'text-[var(--color-primary)] font-semibold border-b-2 border-[var(--color-primary)]' : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)]'}`}>
              Mis Tickets
            </Link>
          )}
          {esAdmin && (
            <Link to="/admin-panel" className={`transition-colors duration-300 flex items-center gap-1 ${isActive('/admin-panel') ? 'text-[var(--color-primary)] font-semibold border-b-2 border-[var(--color-primary)]' : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)]'}`}>
              <Shield size={15} /> Admin
            </Link>
          )}
          {esNegocio && !esAdmin && (
            <Link to="/panel" className={`transition-colors duration-300 flex items-center gap-1 ${isActive('/panel') ? 'text-[var(--color-primary)] font-semibold border-b-2 border-[var(--color-primary)]' : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)]'}`}>
              <LayoutDashboard size={15} /> Panel
            </Link>
          )}
        </div>

        {/* Derecha */}
        <div className="flex items-center gap-3">
          {estaAutenticado
            ? <NotificacionesDropdown />
            : <button className="p-2 text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors">
                <Bell className="w-5 h-5" />
              </button>
          }

          {estaAutenticado ? (
            <div className="hidden md:block">
              <AvatarDropdown usuario={usuario} esNegocio={esNegocio} esAdmin={esAdmin} onLogout={handleLogout} />
            </div>
          ) : (
            <Link to="/login"
              className="hidden md:block bg-[var(--color-primary)] text-white text-sm font-bold px-5 py-2 rounded-full hover:opacity-90 transition-opacity shadow-sm">
              Iniciar sesión
            </Link>
          )}

          <button onClick={() => setMenuAbierto(true)}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-full hover:bg-[var(--color-surface-container-low)] transition-colors">
            <Menu size={22} className="text-[var(--color-on-surface)]" />
          </button>
        </div>
      </nav>

      <MenuMobile
        abierto={menuAbierto}
        onCerrar={() => setMenuAbierto(false)}
        usuario={usuario}
        estaAutenticado={estaAutenticado}
        esNegocio={esNegocio}
        esAdmin={esAdmin}
        onLogout={handleLogout}
      />
    </>
  );
}