// src/pages/DashboardUsuario.jsx
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell, User, Shield, CreditCard, CalendarDays, Lock, Key,
  ChevronRight, X, Pencil, CheckCircle2, LogOut,
  MapPin, Clock, Loader2, Camera
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { obtenerYoAPI } from '../api/auth';
import { misReservasAPI } from '../api/reservas';
import api from '../api/axios';
import ErrorConexion from '../components/ErrorConexion';
import { usePageTitle } from '../hooks/usePageTitle';

const SIDEBAR_ITEMS = [
  { id: 'perfil',    name: 'Perfil',         icon: User        },
  { id: 'reservas',  name: 'Mis Reservas',   icon: CalendarDays },
  { id: 'seguridad', name: 'Seguridad',      icon: Shield      },
  { id: 'pagos',     name: 'Pagos',          icon: CreditCard  },
  { id: 'notif',     name: 'Notificaciones', icon: Bell        },
];

const ESTADO_COLOR = {
  confirmada: 'bg-[var(--color-primary-container)] text-[var(--color-primary)]',
  pendiente:  'bg-amber-100 text-amber-700',
  cancelada:  'bg-red-100 text-red-600',
  completada: 'bg-gray-100 text-gray-500',
};

// ── Sección Perfil ─────────────────────────────────────────────
function SeccionPerfil({ usuario, onGuardar }) {
  const [nombre,       setNombre]       = useState(usuario?.nombre   || '');
  const [correo]                        = useState(usuario?.correo   || '');
  const [telefono,     setTelefono]     = useState(usuario?.telefono || '');
  const [bio,          setBio]          = useState(usuario?.bio      || '');
  const [fotoUrl,      setFotoUrl]      = useState(usuario?.foto     || null);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [guardando,    setGuardando]    = useState(false);
  const [ok,           setOk]           = useState(false);
  const [errorFoto,    setErrorFoto]    = useState('');
  const inputFotoRef = useRef();

  const handleFoto = async (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setErrorFoto('La imagen no puede superar 5MB.'); return; }
    setSubiendoFoto(true); setErrorFoto('');
    try {
      const formData = new FormData();
      formData.append('imagen', file);
      // Sin Content-Type manual — axios lo detecta automáticamente con FormData
      const { data } = await api.post('/upload', formData);
      setFotoUrl(data.url);
      await api.put('/usuarios/perfil', { foto: data.url });
    } catch (e) {
      setErrorFoto('Error al subir la foto. Intenta de nuevo.');
    } finally { setSubiendoFoto(false); }
  };

  const handleGuardar = async () => {
    setGuardando(true);
    try {
      await api.put('/usuarios/perfil', { nombre, telefono, bio, foto: fotoUrl });
      setOk(true); setTimeout(() => setOk(false), 3000);
      onGuardar && onGuardar({ nombre, foto: fotoUrl });
    } catch (e) { console.error(e); }
    finally { setGuardando(false); }
  };

  return (
    <>
      <div className="flex flex-col items-center md:items-start mb-12">
        <div className="relative group">
          <div onClick={() => !subiendoFoto && inputFotoRef.current.click()}
            className="w-32 h-32 rounded-full overflow-hidden ring-4 ring-[var(--color-primary-container)] ring-offset-4 cursor-pointer bg-[var(--color-primary)] flex items-center justify-center">
            {subiendoFoto ? (
              <Loader2 size={32} className="text-white animate-spin" />
            ) : fotoUrl ? (
              <img src={fotoUrl} alt="Foto de perfil" className="w-full h-full object-cover group-hover:brightness-75 transition-all duration-300" />
            ) : (
              <span className="text-white font-extrabold text-5xl group-hover:opacity-70 transition-opacity">
                {nombre?.[0]?.toUpperCase() ?? 'U'}
              </span>
            )}
            {!subiendoFoto && (
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-full flex items-center justify-center">
                <Camera size={28} className="text-white" />
              </div>
            )}
          </div>
          <input ref={inputFotoRef} type="file" accept="image/*" className="hidden"
            onChange={e => handleFoto(e.target.files?.[0])} />
          <button onClick={() => inputFotoRef.current.click()} disabled={subiendoFoto}
            className="absolute bottom-0 right-0 bg-[var(--color-primary)] text-white w-10 h-10 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform disabled:opacity-60">
            <Pencil size={16} />
          </button>
        </div>
        <div className="mt-3 text-center md:text-left">
          <p className="text-xs text-[var(--color-secondary)]">
            {subiendoFoto ? 'Subiendo foto...' : 'Haz clic en la foto para cambiarla'}
          </p>
          {errorFoto && <p className="text-xs text-red-500 mt-1">{errorFoto}</p>}
        </div>
        <div className="mt-6 text-center md:text-left">
          <h3 className="text-2xl font-bold text-[var(--color-on-surface)]">Información personal</h3>
          <p className="text-[var(--color-secondary)] text-sm mt-1">Gestiona tu perfil público y datos de contacto.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-secondary)] ml-4">Nombre completo</label>
          <input type="text" value={nombre} onChange={e => setNombre(e.target.value)}
            className="w-full px-6 py-4 bg-[var(--color-surface-container-low)] border-none rounded-full focus:ring-2 focus:ring-[var(--color-primary)]/20 text-[var(--color-on-surface)] font-medium outline-none transition-all" />
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center px-4">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-secondary)]">Correo electrónico</label>
            <span className="inline-flex items-center gap-1 text-[10px] bg-[var(--color-primary-container)] text-[var(--color-primary)] px-2 py-0.5 rounded-full font-bold">
              <CheckCircle2 size={10} className="fill-current" /> VERIFICADO
            </span>
          </div>
          <input type="email" value={correo} disabled
            className="w-full px-6 py-4 bg-[var(--color-surface-container-low)] border-none rounded-full text-[var(--color-secondary)] font-medium outline-none opacity-70 cursor-not-allowed" />
        </div>
        <div className="space-y-3">
          <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-secondary)] ml-4">Teléfono</label>
          <input type="tel" value={telefono}
            onChange={e => setTelefono(e.target.value.replace(/[^0-9+\s\-()]/g, ''))}
            placeholder="+51 999 888 777" maxLength={15}
            className="w-full px-6 py-4 bg-[var(--color-surface-container-low)] border-none rounded-full focus:ring-2 focus:ring-[var(--color-primary)]/20 text-[var(--color-on-surface)] font-medium outline-none transition-all" />
        </div>
        <div className="space-y-3 md:col-span-2">
          <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-secondary)] ml-4">Bio</label>
          <textarea rows={4} value={bio} onChange={e => setBio(e.target.value)}
            placeholder="Cuéntanos un poco sobre ti..."
            className="w-full px-6 py-4 bg-[var(--color-surface-container-low)] border-none rounded-[2rem] focus:ring-2 focus:ring-[var(--color-primary)]/20 text-[var(--color-on-surface)] font-medium outline-none transition-all resize-none" />
        </div>
      </div>

      <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-end">
        <button className="px-10 py-4 bg-[var(--color-surface-container-low)] text-[var(--color-secondary)] font-semibold rounded-full hover:bg-[var(--color-surface-container-highest)] transition-all">
          Cancelar
        </button>
        <button onClick={handleGuardar} disabled={guardando || subiendoFoto}
          className="px-12 py-4 bg-[var(--color-primary)] text-white font-bold rounded-full shadow-lg hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-60 flex items-center gap-2 justify-center">
          {guardando ? <><Loader2 size={16} className="animate-spin" /> Guardando...</>
            : ok ? <><CheckCircle2 size={16} /> Guardado</>
            : 'Guardar cambios'}
        </button>
      </div>
    </>
  );
}

// ── Sección Seguridad ─────────────────────────────────────────
function SeccionSeguridad() {
  const [modalPass, setModalPass] = useState(false);
  const [passForm, setPassForm]   = useState({ actual: '', nueva: '', confirmar: '' });
  const [guardando, setGuardando] = useState(false);
  const [error, setError]         = useState('');
  const [ok, setOk]               = useState(false);

  const cambiarPassword = async () => {
    setError('');
    if (passForm.nueva.length < 6) { setError('La nueva contraseña debe tener al menos 6 caracteres.'); return; }
    if (passForm.nueva !== passForm.confirmar) { setError('Las contraseñas no coinciden.'); return; }
    setGuardando(true);
    try {
      await api.put('/usuarios/perfil', { password: passForm.nueva, passwordActual: passForm.actual });
      setOk(true);
      setTimeout(() => { setModalPass(false); setOk(false); setPassForm({ actual: '', nueva: '', confirmar: '' }); }, 2000);
    } catch(e) {
      setError(e.response?.data?.mensaje || 'Error al cambiar contraseña.');
    } finally { setGuardando(false); }
  };

  return (
    <>
      <div className="mb-10">
        <h3 className="text-2xl font-bold text-[var(--color-on-surface)]">Seguridad y privacidad</h3>
        <p className="text-[var(--color-secondary)] text-sm mt-1">Mantén tu cuenta protegida.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button onClick={() => setModalPass(true)}
          className="p-6 bg-[var(--color-surface-container-low)] rounded-2xl flex items-center justify-between group hover:bg-[var(--color-surface-container-high)] transition-all text-left">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[var(--color-secondary-container)] rounded-2xl flex items-center justify-center text-[var(--color-secondary)]">
              <Lock size={22} />
            </div>
            <div>
              <p className="font-bold text-sm text-[var(--color-on-surface)]">Cambiar contraseña</p>
              <p className="text-xs text-[var(--color-secondary)]">Actualiza tu contraseña de acceso</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-[var(--color-secondary)] group-hover:translate-x-1 transition-transform" />
        </button>
        <div className="p-6 bg-[var(--color-surface-container-low)] rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[var(--color-tertiary-container)] rounded-2xl flex items-center justify-center text-[var(--color-tertiary)]">
              <Key size={22} />
            </div>
            <div>
              <p className="font-bold text-sm text-[var(--color-on-surface)]">Autenticación de 2 factores</p>
              <p className="text-xs text-[var(--color-secondary)]">Capa extra de protección</p>
            </div>
          </div>
          <div className="w-12 h-6 bg-[var(--color-primary)] rounded-full p-1 cursor-pointer flex items-center justify-end">
            <div className="w-4 h-4 bg-white rounded-full shadow" />
          </div>
        </div>
      </div>

      {modalPass && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={() => setModalPass(false)}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[var(--color-on-surface)]">Cambiar contraseña</h3>
              <button onClick={() => setModalPass(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X size={18} className="text-[var(--color-secondary)]" />
              </button>
            </div>
            {ok ? (
              <div className="text-center py-6">
                <CheckCircle2 size={40} className="text-emerald-500 mx-auto mb-3" />
                <p className="font-bold text-[var(--color-on-surface)]">¡Contraseña actualizada!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {[
                  { key: 'actual',    label: 'Contraseña actual',    placeholder: '••••••••'              },
                  { key: 'nueva',     label: 'Nueva contraseña',     placeholder: 'Mínimo 6 caracteres'   },
                  { key: 'confirmar', label: 'Confirmar contraseña', placeholder: 'Repite la nueva contraseña' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)] block mb-2">{f.label}</label>
                    <input type="password" value={passForm[f.key]}
                      onChange={e => setPassForm(p => ({ ...p, [f.key]: e.target.value }))}
                      placeholder={f.placeholder}
                      className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
                  </div>
                ))}
                {error && <p className="text-xs text-red-500 font-semibold">{error}</p>}
                <div className="flex gap-3 mt-2">
                  <button onClick={() => setModalPass(false)}
                    className="flex-1 py-3 border border-[var(--color-outline-variant)] rounded-full text-sm font-semibold text-[var(--color-secondary)]">
                    Cancelar
                  </button>
                  <button onClick={cambiarPassword} disabled={guardando}
                    className="flex-1 py-3 bg-[var(--color-primary)] text-white rounded-full text-sm font-bold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2">
                    {guardando ? <><Loader2 size={14} className="animate-spin" /> Guardando...</> : 'Guardar'}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </>
  );
}

// ── Sección Reservas ──────────────────────────────────────────
function SeccionReservas() {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError]       = useState(false);

  const cargar = () => {
    setCargando(true);
    setError(false);
    misReservasAPI()
      .then(r => setReservas(r))
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  };

  useEffect(() => { cargar(); }, []);

  if (cargando) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 size={32} className="animate-spin text-[var(--color-primary)]" />
    </div>
  );

  if (error) return <ErrorConexion onReintentar={cargar} />;

  return (
    <>
      <div className="mb-10">
        <h3 className="text-2xl font-bold text-[var(--color-on-surface)]">Mis reservas</h3>
        <p className="text-[var(--color-secondary)] text-sm mt-1">{reservas.length} reserva(s) en tu historial.</p>
      </div>
      {reservas.length === 0 ? (
        <div className="text-center py-20">
          <CalendarDays size={56} className="text-[var(--color-secondary)] opacity-20 mx-auto mb-4" />
          <p className="font-medium text-[var(--color-secondary)]">Aún no tienes reservas.</p>
          <Link to="/descubrir" className="mt-4 inline-block px-8 py-3 bg-[var(--color-primary)] text-white rounded-full font-bold text-sm hover:opacity-90">
            Explorar locales
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reservas.map(r => (
            <motion.div key={r._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="p-6 bg-[var(--color-surface-container-low)] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[var(--color-surface-container-high)] transition-all">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary-container)] flex items-center justify-center flex-shrink-0">
                  <CalendarDays size={24} className="text-[var(--color-primary)]" />
                </div>
                <div>
                  <p className="font-bold text-[var(--color-on-surface)]">{r.negocio?.nombre ?? 'Negocio'}</p>
                  {r.negocio?.direccion && (
                    <p className="text-xs text-[var(--color-secondary)] flex items-center gap-1 mt-0.5">
                      <MapPin size={11} /> {r.negocio.direccion}
                    </p>
                  )}
                  <p className="text-xs text-[var(--color-secondary)] flex items-center gap-1 mt-1">
                    <Clock size={11} />
                    {r.fechaInicio
                      ? new Date(r.fechaInicio).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
                      : r.fecha
                      ? new Date(r.fecha).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
                      : '—'}
                    {r.horaInicio && ` · ${r.horaInicio} – ${r.horaFin}`}
                    {r.fechaFin && r.fechaInicio !== r.fechaFin && ` → ${new Date(r.fechaFin).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 ml-auto">
                <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${ESTADO_COLOR[r.estado] ?? ESTADO_COLOR.pendiente}`}>
                  {r.estado}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </>
  );
}

// ── Sección Notificaciones ────────────────────────────────────
function SeccionNotificaciones() {
  const navigate = useNavigate();
  useEffect(() => { navigate('/mis-notificaciones', { replace: true }); }, []);
  return (
    <div className="flex flex-col items-center justify-center py-24 text-[var(--color-secondary)]">
      <div className="w-10 h-10 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-sm">Redirigiendo a notificaciones...</p>
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────
export default function PerfilUsuario() {
  usePageTitle('Mi perfil');

  const { usuario, logout }      = useAuth();
  const navigate                 = useNavigate();
  const [tab, setTab]            = useState('perfil');
  const [datosUsuario, setDatos] = useState(null);
  const [cargando, setCargando]  = useState(true);

  useEffect(() => {
    obtenerYoAPI()
      .then(u => setDatos(u))
      .catch(() => setDatos(usuario))
      .finally(() => setCargando(false));
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  if (cargando) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex items-center justify-center">
      <Loader2 size={36} className="animate-spin text-[var(--color-primary)]" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-on-surface)] flex flex-col">
      <Navbar />
      <main className="pt-28 pb-20 px-6 max-w-7xl mx-auto w-full flex flex-col md:flex-row gap-12">
        <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="w-full md:w-64 space-y-6 flex-shrink-0">
          <div className="px-4">
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--color-on-surface)]">Ajustes</h2>
            <p className="text-sm text-[var(--color-secondary)] mt-1">Hola, <strong>{datosUsuario?.nombre?.split(' ')[0]}</strong> 👋</p>
          </div>
          <nav className="flex flex-col space-y-1">
            {SIDEBAR_ITEMS.map(item => (
              <button key={item.id} onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium relative ${
                  tab === item.id
                    ? 'bg-[var(--color-surface-container-low)] text-[var(--color-primary)] font-bold after:absolute after:right-0 after:top-1/4 after:h-1/2 after:w-1 after:bg-[var(--color-primary)] after:rounded-full'
                    : 'text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)]'
                }`}>
                <item.icon size={18} /> {item.name}
              </button>
            ))}
            <button onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-secondary)] hover:bg-red-50 hover:text-red-500 transition-all mt-4">
              <LogOut size={18} /> Cerrar sesión
            </button>
          </nav>
        </motion.aside>

        <motion.section key={tab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="flex-1 bg-[var(--color-surface-container-lowest)] rounded-2xl p-8 md:p-12 shadow-[0_12px_40px_rgba(42,52,51,0.06)] border border-[var(--color-outline-variant)]">
          <AnimatePresence mode="wait">
            {tab === 'perfil'    && <SeccionPerfil usuario={datosUsuario} onGuardar={({ nombre }) => setDatos(d => ({ ...d, nombre }))} />}
            {tab === 'reservas'  && <SeccionReservas />}
            {tab === 'seguridad' && <SeccionSeguridad />}
            {tab === 'pagos'     && (
              <div className="flex flex-col items-center justify-center py-24 text-[var(--color-secondary)]">
                <div className="w-20 h-20 rounded-full bg-[var(--color-surface-container-low)] flex items-center justify-center mb-6">
                  <CreditCard size={36} className="opacity-30" />
                </div>
                <p className="font-bold text-lg text-[var(--color-on-surface)]">Próximamente</p>
                <p className="text-sm mt-1">Esta sección estará disponible pronto.</p>
              </div>
            )}
            {tab === 'notif' && <SeccionNotificaciones />}
          </AnimatePresence>
        </motion.section>
      </main>

      <footer className="w-full py-10 px-8 mt-auto border-t border-[var(--color-outline-variant)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="font-bold text-xl text-[var(--color-primary)]">The Ethereal Concierge</div>
          <div className="flex gap-8 text-xs text-[var(--color-secondary)]">
            {['Privacidad', 'Términos', 'Centro de ayuda', 'Contacto'].map(t => (
              <a key={t} href="#" className="hover:text-[var(--color-primary)] transition-colors">{t}</a>
            ))}
          </div>
          <div className="text-xs text-[var(--color-secondary)]">© 2026 Ethereal Concierge.</div>
        </div>
      </footer>
    </div>
  );
}