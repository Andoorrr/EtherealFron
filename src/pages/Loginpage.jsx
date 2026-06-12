// src/pages/Loginpage.jsx
import { motion, AnimatePresence } from "motion/react";
import {
  Eye, EyeOff, Loader2, Building2, User, ChevronLeft, ChevronRight,
  Dumbbell, Scissors, Sparkles, Stethoscope, Palette, Store,
  Rocket, Mail, Lock, Phone, MapPin, UserCircle2,
  CheckCircle2, XCircle, ArrowLeft
} from "lucide-react";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { crearNegocioAPI } from "../api/negocios";
import Footer from "../components/Footer";

const INPUT = "w-full bg-[var(--color-surface-container-low)] border-none rounded-2xl p-4 text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/50 focus:ring-2 focus:ring-[var(--color-primary)]/20 outline-none transition-all text-sm";
const LABEL = "text-[11px] font-bold text-[var(--color-secondary)] tracking-[0.1em] uppercase block px-1 mb-1.5";

const CATEGORIAS = [
  { value: "cancha",      label: "Cancha deportiva", icon: Dumbbell    },
  { value: "salon",       label: "Salón de belleza", icon: Scissors    },
  { value: "spa",         label: "Spa / Bienestar",  icon: Sparkles    },
  { value: "consultorio", label: "Consultorio",      icon: Stethoscope },
  { value: "estudio",     label: "Estudio / Taller", icon: Palette     },
  { value: "otro",        label: "Otro",             icon: Store       },
];

const GOOGLE_AUTH_URL = `${import.meta.env.VITE_API_URL?.replace('/api','') ?? 'http://localhost:3001'}/api/auth/google`;

const validarCorreo   = (correo) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());
const validarPassword = (pass)   => ({
  longitud:  pass.length >= 6,
  mayuscula: /[A-Z]/.test(pass),
  numero:    /[0-9]/.test(pass),
});

function PasswordIndicator({ password }) {
  if (!password) return null;
  const v = validarPassword(password);
  const fuerza = [v.longitud, v.mayuscula, v.numero].filter(Boolean).length;
  const CONFIG = {
    0: { label: '',        color: 'bg-gray-200',    text: '' },
    1: { label: 'Débil',   color: 'bg-red-400',     text: 'text-red-500' },
    2: { label: 'Regular', color: 'bg-amber-400',   text: 'text-amber-500' },
    3: { label: 'Segura',  color: 'bg-emerald-500', text: 'text-emerald-600' },
  }[fuerza];
  const checks = [
    { label: 'Mínimo 6 caracteres', ok: v.longitud  },
    { label: 'Una mayúscula',        ok: v.mayuscula },
    { label: 'Un número',            ok: v.numero    },
  ];
  return (
    <div className="mt-3 space-y-2 px-1">
      <div className="flex items-center gap-2">
        <div className="flex gap-1 flex-1">
          {[1,2,3].map(i => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= fuerza ? CONFIG.color : 'bg-[var(--color-surface-container-high)]'}`}/>
          ))}
        </div>
        {CONFIG.label && <span className={`text-xs font-bold ${CONFIG.text}`}>{CONFIG.label}</span>}
      </div>
      <div className="space-y-1">
        {checks.map(c => (
          <div key={c.label} className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${c.ok ? 'text-emerald-600' : 'text-[var(--color-secondary)]'}`}>
            {c.ok ? <CheckCircle2 size={12}/> : <XCircle size={12} className="opacity-40"/>}
            {c.label}
          </div>
        ))}
      </div>
    </div>
  );
}

function BotonGoogle() {
  return (
    <>
      <div className="flex items-center gap-3 my-2">
        <div className="flex-1 h-px bg-[var(--color-outline-variant)]"/>
        <span className="text-xs text-[var(--color-secondary)] font-medium">o continúa con</span>
        <div className="flex-1 h-px bg-[var(--color-outline-variant)]"/>
      </div>
      <a href={GOOGLE_AUTH_URL} className="w-full block">
        <button type="button" className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl border-2 border-[var(--color-outline-variant)] bg-white hover:bg-gray-50 transition-all font-semibold text-sm text-[var(--color-on-surface)] shadow-sm">
          <svg width="20" height="20" viewBox="0 0 24 24" className="flex-shrink-0">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continuar con Google
        </button>
      </a>
    </>
  );
}

export default function LoginPage() {
  const { login, registrar } = useAuth();
  const navigate = useNavigate();

  const [modo, setModo]               = useState("login");
  const [paso, setPaso]               = useState(1);
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando]       = useState(false);
  const [error, setError]             = useState("");
  const [mostrarIndicador, setMostrarIndicador] = useState(false);

  const [form, setForm] = useState({
    nombre: "", correo: "", password: "", telefono: "", dni: "", rol: "cliente",
  });

  const [negocioForm, setNegocioForm] = useState({
    tipoRegistro: "empresa",
    ruc: "", razonSocial: "", nombreComercial: "",
    dni: "", nombreTitular: "",
    categoria: "", descripcion: "", direccion: "", telefonoNegocio: "",
  });

  const handleChange = (e) => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setError(""); };

  const resetForm = () => {
    setForm({ nombre: "", correo: "", password: "", telefono: "", dni: "", rol: "cliente" });
    setNegocioForm({ tipoRegistro: "empresa", ruc: "", razonSocial: "", nombreComercial: "", dni: "", nombreTitular: "", categoria: "", descripcion: "", direccion: "", telefonoNegocio: "" });
    setPaso(1); setError(""); setMostrarIndicador(false);
  };

  const validarPaso1 = () => {
    if (!form.nombre.trim() || form.nombre.trim().length < 2) { setError("El nombre debe tener al menos 2 caracteres."); return false; }
    if (!validarCorreo(form.correo)) { setError("Ingresa un correo electrónico válido."); return false; }
    const v = validarPassword(form.password);
    if (!v.longitud)  { setError("La contraseña debe tener al menos 6 caracteres."); return false; }
    if (!v.mayuscula) { setError("La contraseña debe tener al menos una mayúscula."); return false; }
    if (!v.numero)    { setError("La contraseña debe tener al menos un número."); return false; }
    if (form.telefono && form.telefono.replace(/\s/g,'').length !== 9) { setError("El teléfono debe tener 9 dígitos."); return false; }
    if (!form.dni || form.dni.length !== 8) { setError("El DNI debe tener 8 dígitos."); return false; }
    return true;
  };

  const handlePaso1 = (e) => {
    e.preventDefault(); setError("");
    if (!validarPaso1()) return;
    if (form.rol === "negocio") { setPaso(2); } else { handleSubmitCliente(); }
  };

  const handleSubmitCliente = async () => {
    setCargando(true);
    try {
      await registrar({ ...form, telefono: form.telefono ? `+51${form.telefono.replace(/\s/g,'')}` : '' });
      navigate("/mi-cuenta");
    } catch (err) { setError(err.response?.data?.mensaje || "Error al registrar."); }
    finally { setCargando(false); }
  };

  const handleSubmitNegocio = async (e) => {
    e.preventDefault(); setError("");
    if (!negocioForm.categoria) { setError("Selecciona una categoría."); return; }
    const esEmpresa = negocioForm.tipoRegistro === "empresa";
    if (esEmpresa  && negocioForm.ruc.replace(/\D/g,'').length !== 11) { setError("El RUC debe tener 11 dígitos."); return; }
    if (!esEmpresa && negocioForm.dni.replace(/\D/g,'').length !== 8)  { setError("El DNI debe tener 8 dígitos.");  return; }
    setCargando(true);
    try {
      await registrar(form);
      const nombreNegocio = esEmpresa ? (negocioForm.nombreComercial || negocioForm.razonSocial) : negocioForm.nombreTitular;
      await crearNegocioAPI({ nombre: nombreNegocio, descripcion: negocioForm.descripcion, categoria: negocioForm.categoria, direccion: negocioForm.direccion, telefono: negocioForm.telefonoNegocio || form.telefono, duracionSlot: 60 });
      navigate("/panel");
    } catch (err) { setError(err.response?.data?.mensaje || "Error al registrar el negocio."); }
    finally { setCargando(false); }
  };

  const handleLogin = async (e) => {
    e.preventDefault(); setError("");
    if (!validarCorreo(form.correo)) { setError("Ingresa un correo electrónico válido."); return; }
    if (!form.password || form.password.length < 6) { setError("La contraseña debe tener al menos 6 caracteres."); return; }
    setCargando(true);
    try {
      const usuario = await login(form.correo, form.password);
      const destino = usuario.rol === 'admin' ? '/admin-panel' : usuario.rol === 'negocio' ? '/panel' : '/mi-cuenta';
      navigate(destino);
    } catch (err) {
      const data = err.response?.data;
      if (data?.bloqueado) { navigate('/cuenta-bloqueada', { state: { tipo: data.tipo, entidad: data.entidad, motivo: data.motivo, suspendidoHasta: data.suspendidoHasta } }); return; }
      setError(data?.mensaje || "Correo o contraseña incorrectos.");
    } finally { setCargando(false); }
  };

  const esNegocio = form.rol === "negocio";
  const esEmpresa = negocioForm.tipoRegistro === "empresa";

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden font-sans bg-[var(--color-surface)]">

      {/* ── HEADER ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 px-4 py-3" style={{ background: 'rgba(246,250,249,0.8)', backdropFilter: 'blur(8px)' }}>
        <div className="max-w-7xl mx-auto bg-white/60 backdrop-blur-xl rounded-full border border-[#0f6b58]/5 px-6 py-3.5 flex items-center justify-between shadow-[0_8px_32px_rgba(42,52,51,0.03)]">

          {/* Botón volver */}
          <Link to="/" className="flex items-center gap-2 text-[#43627d] hover:text-[#0f6b58] transition-colors group">
            <div className="w-8 h-8 rounded-full bg-[#0f6b58]/8 flex items-center justify-center group-hover:bg-[#0f6b58]/15 transition-colors">
              <ArrowLeft size={15} className="text-[#0f6b58]"/>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] hidden sm:block">
              Volver al inicio
            </span>
          </Link>

          {/* Logo centrado */}
          <Link to="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity absolute left-1/2 -translate-x-1/2">
            <div className="w-7 h-7 rounded-full bg-[#0f6b58]/10 flex items-center justify-center text-[#0f6b58]">
              <svg viewBox="0 0 100 100" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="4.5">
                <path d="M 50 20 A 30 30 0 1 1 20 45" strokeLinecap="round"/>
                <polyline points="15,35 20,45 31,42" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="font-extrabold text-base tracking-[-0.04em] text-[#0f6b58]"
              style={{ fontFamily: 'Georgia, serif' }}>
              Ethereal
            </span>
          </Link>

          {/* Lado derecho — alternar login/registro */}
          <div className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#43627d]">
            {modo === "login" ? (
              <button onClick={() => { setModo("registro"); resetForm(); }}
                className="hover:text-[#0f6b58] transition-colors">
                Registrarse
              </button>
            ) : (
              <button onClick={() => { setModo("login"); resetForm(); }}
                className="hover:text-[#0f6b58] transition-colors">
                Iniciar sesión
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── FONDO DECORATIVO ─────────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-[var(--color-primary-container)]/30 blur-[120px] rounded-full"/>
        <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-[var(--color-tertiary-container)]/20 blur-[120px] rounded-full"/>
      </div>

      {/* ── FORMULARIO ───────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 py-16">
        <motion.div key={`${modo}-${paso}`}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className={`w-full bg-white/80 backdrop-blur-xl border border-[var(--color-outline-variant)] shadow-[var(--shadow-editorial)] rounded-[2.5rem] p-10 md:p-12 z-10 ${modo === "registro" && esNegocio && paso === 2 ? "max-w-[640px]" : "max-w-[520px]"}`}>

          {/* Header del card */}
          <div className="flex flex-col items-center text-center space-y-2 mb-8">
            <span className="text-[var(--color-primary)] font-semibold text-sm tracking-tight">Plataforma de Reservas</span>
            <h1 className="text-3xl font-extrabold text-[var(--color-on-surface)] tracking-tighter">
              {modo === "login" ? "Bienvenido de nuevo" : paso === 1 ? "Crear cuenta" : "Información del negocio"}
            </h1>
            <p className="text-[var(--color-secondary)] text-sm">
              {modo === "login" ? "Inicia sesión para continuar." : paso === 1 ? "Regístrate gratis en minutos." : "Cuéntanos más sobre tu negocio."}
            </p>
            {modo === "registro" && esNegocio && (
              <div className="flex items-center gap-2 mt-2">
                <div className={`w-8 h-1.5 rounded-full transition-all ${paso >= 1 ? "bg-[var(--color-primary)]" : "bg-[var(--color-surface-container-low)]"}`}/>
                <div className={`w-8 h-1.5 rounded-full transition-all ${paso >= 2 ? "bg-[var(--color-primary)]" : "bg-[var(--color-surface-container-low)]"}`}/>
                <span className="text-xs text-[var(--color-secondary)] font-medium">Paso {paso} de 2</span>
              </div>
            )}
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="mb-6 px-4 py-3 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm font-medium text-center flex items-center justify-center gap-2">
                <XCircle size={16} className="flex-shrink-0"/> {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── LOGIN ── */}
          {modo === "login" && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className={LABEL}>Correo electrónico</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                  <input type="email" name="correo" value={form.correo} onChange={handleChange} placeholder="nombre@ejemplo.com" required className={INPUT + " pl-11"}/>
                </div>
              </div>
              <div>
                <label className={LABEL}>Contraseña</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                  <input type={verPassword ? "text" : "password"} name="password" value={form.password} onChange={handleChange} placeholder="••••••••" required className={INPUT + " pl-11 pr-12"}/>
                  <button type="button" onClick={() => setVerPassword(!verPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)] hover:text-[var(--color-primary)]">
                    {verPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                  </button>
                </div>
              </div>
              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} type="submit" disabled={cargando}
                className="w-full bg-[var(--color-primary)] text-white font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 mt-2">
                {cargando ? <><Loader2 size={18} className="animate-spin"/> Ingresando...</> : "Iniciar sesión"}
              </motion.button>
              <BotonGoogle/>
            </form>
          )}

          {/* ── REGISTRO PASO 1 ── */}
          {modo === "registro" && paso === 1 && (
            <form onSubmit={handlePaso1} className="space-y-5">
              <div>
                <label className={LABEL}>Nombre completo</label>
                <div className="relative">
                  <UserCircle2 size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                  <input type="text" name="nombre" value={form.nombre} onChange={handleChange} placeholder="Anderson García" required className={INPUT + " pl-11"}/>
                </div>
              </div>
              <div>
                <label className={LABEL}>Correo electrónico</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                  <input type="email" name="correo" value={form.correo} onChange={handleChange} placeholder="nombre@ejemplo.com" required className={INPUT + " pl-11"}/>
                </div>
                {form.correo && !validarCorreo(form.correo) && (
                  <p className="text-xs text-red-500 mt-1 px-1 flex items-center gap-1"><XCircle size={11}/> Correo inválido</p>
                )}
              </div>
              <div>
                <label className={LABEL}>Teléfono <span className="text-[var(--color-secondary)]/50 normal-case font-normal">(opcional)</span></label>
                <div className="relative flex items-center bg-[var(--color-surface-container-low)] rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20">
                  <span className="pl-4 pr-2 text-sm font-bold text-[var(--color-primary)] select-none flex-shrink-0">+51</span>
                  <div className="w-px h-5 bg-[var(--color-outline-variant)] flex-shrink-0"/>
                  <input type="tel" name="telefono" value={form.telefono}
                    onChange={e => {
                      const digits = e.target.value.replace(/\D/g,'').slice(0,9);
                      let f = digits;
                      if (digits.length > 6) f = `${digits.slice(0,3)} ${digits.slice(3,6)} ${digits.slice(6)}`;
                      else if (digits.length > 3) f = `${digits.slice(0,3)} ${digits.slice(3)}`;
                      setForm(p=>({...p,telefono:f})); setError('');
                    }}
                    placeholder="999 888 777" maxLength={11}
                    className="flex-1 bg-transparent border-none outline-none px-3 py-4 text-sm font-medium text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/50"/>
                  <span className="pr-4 text-xs text-[var(--color-secondary)] flex-shrink-0">{form.telefono.replace(/\s/g,'').length}/9</span>
                </div>
              </div>
              <div>
                <label className={LABEL}>DNI</label>
                <div className="relative flex items-center bg-[var(--color-surface-container-low)] rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20">
                  <span className="pl-4 pr-2 text-xs font-bold text-[var(--color-primary)] select-none flex-shrink-0 uppercase tracking-widest">DNI</span>
                  <div className="w-px h-5 bg-[var(--color-outline-variant)] flex-shrink-0"/>
                  <input type="text" name="dni" value={form.dni}
                    onChange={e => { const v = e.target.value.replace(/\D/g,'').slice(0,8); setForm(p=>({...p,dni:v})); setError(''); }}
                    placeholder="12345678" maxLength={8}
                    className="flex-1 bg-transparent border-none outline-none px-3 py-4 text-sm font-medium text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/50"/>
                  <span className="pr-4 text-xs text-[var(--color-secondary)] flex-shrink-0">{form.dni.length}/8</span>
                </div>
              </div>
              <div>
                <label className={LABEL}>Contraseña</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                  <input type={verPassword ? "text" : "password"} name="password" value={form.password}
                    onChange={e => { handleChange(e); setMostrarIndicador(true); }}
                    onFocus={() => setMostrarIndicador(true)}
                    placeholder="Mínimo 6 caracteres, 1 mayúscula y 1 número" required className={INPUT + " pl-11 pr-12"}/>
                  <button type="button" onClick={() => setVerPassword(!verPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)] hover:text-[var(--color-primary)]">
                    {verPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                  </button>
                </div>
                {mostrarIndicador && <PasswordIndicator password={form.password}/>}
              </div>
              <div>
                <label className={LABEL}>¿Cómo usarás la plataforma?</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "cliente", label: "Soy cliente",      icon: User,      desc: "Quiero reservar servicios" },
                    { value: "negocio", label: "Tengo un negocio", icon: Building2, desc: "Quiero gestionar reservas" },
                  ].map(op => (
                    <button key={op.value} type="button" onClick={() => setForm(p=>({...p,rol:op.value}))}
                      className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all ${form.rol===op.value ? "border-[var(--color-primary)] bg-[var(--color-primary-container)]/20" : "border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]"}`}>
                      <op.icon size={20} className={`mt-0.5 flex-shrink-0 ${form.rol===op.value ? "text-[var(--color-primary)]" : "text-[var(--color-secondary)]"}`}/>
                      <div>
                        <p className="text-sm font-bold text-[var(--color-on-surface)]">{op.label}</p>
                        <p className="text-xs text-[var(--color-secondary)]">{op.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} type="submit" disabled={cargando}
                className="w-full bg-[var(--color-primary)] text-white font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 mt-2">
                {cargando ? <><Loader2 size={18} className="animate-spin"/> Procesando...</> : esNegocio ? <>Siguiente <ChevronRight size={18}/></> : "Crear mi cuenta"}
              </motion.button>
              {!esNegocio && <BotonGoogle/>}
            </form>
          )}

          {/* ── REGISTRO PASO 2 ── */}
          {modo === "registro" && paso === 2 && (
            <form onSubmit={handleSubmitNegocio} className="space-y-6">
              <div>
                <label className={LABEL}>Tipo de registro</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "empresa",         label: "Empresa",         icon: Building2, desc: "Con RUC registrado" },
                    { value: "persona_natural",  label: "Persona natural", icon: User,      desc: "Independiente / Emprendedor" },
                  ].map(op => (
                    <button key={op.value} type="button" onClick={() => setNegocioForm(p=>({...p,tipoRegistro:op.value}))}
                      className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all ${negocioForm.tipoRegistro===op.value ? "border-[var(--color-primary)] bg-[var(--color-primary-container)]/20" : "border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]"}`}>
                      <op.icon size={20} className={`mt-0.5 flex-shrink-0 ${negocioForm.tipoRegistro===op.value ? "text-[var(--color-primary)]" : "text-[var(--color-secondary)]"}`}/>
                      <div>
                        <p className="text-sm font-bold text-[var(--color-on-surface)]">{op.label}</p>
                        <p className="text-xs text-[var(--color-secondary)]">{op.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {negocioForm.tipoRegistro === "empresa" ? (
                  <motion.div key="empresa" initial={{ opacity:0, x:10 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-10 }}
                    className="space-y-4 p-5 bg-[var(--color-surface-container-low)] rounded-2xl border border-[var(--color-outline-variant)]">
                    <p className="text-xs font-black uppercase tracking-widest text-[var(--color-primary)] flex items-center gap-2"><Building2 size={14}/> Datos de empresa</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={LABEL}>RUC <span className="text-red-400">*</span></label>
                        <div className="relative">
                          <Store size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                          <input type="text" name="ruc" value={negocioForm.ruc}
                            onChange={e => { const v=e.target.value.replace(/\D/g,''); setNegocioForm(p=>({...p,ruc:v})); setError(''); }}
                            placeholder="20123456789" maxLength={11} required className={INPUT+" pl-11"}/>
                        </div>
                        {negocioForm.ruc && negocioForm.ruc.length!==11 && <p className="text-xs text-red-500 mt-1 px-1">Debe tener 11 dígitos</p>}
                      </div>
                      <div>
                        <label className={LABEL}>Razón social <span className="text-red-400">*</span></label>
                        <div className="relative">
                          <Building2 size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                          <input type="text" name="razonSocial" value={negocioForm.razonSocial}
                            onChange={e => setNegocioForm(p=>({...p,razonSocial:e.target.value}))}
                            placeholder="Mi Empresa S.A.C." required className={INPUT+" pl-11"}/>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className={LABEL}>Nombre comercial</label>
                      <div className="relative">
                        <Store size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                        <input type="text" name="nombreComercial" value={negocioForm.nombreComercial}
                          onChange={e => setNegocioForm(p=>({...p,nombreComercial:e.target.value}))}
                          placeholder="Nombre que verán los clientes" className={INPUT+" pl-11"}/>
                      </div>
                      <p className="text-xs text-[var(--color-secondary)] mt-1 px-1">Si está vacío, se usará la razón social.</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="natural" initial={{ opacity:0, x:10 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-10 }}
                    className="space-y-4 p-5 bg-[var(--color-surface-container-low)] rounded-2xl border border-[var(--color-outline-variant)]">
                    <p className="text-xs font-black uppercase tracking-widest text-[var(--color-primary)] flex items-center gap-2"><User size={14}/> Datos del titular</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={LABEL}>DNI <span className="text-red-400">*</span></label>
                        <div className="relative">
                          <Store size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                          <input type="text" name="dni" value={negocioForm.dni}
                            onChange={e => { const v=e.target.value.replace(/\D/g,''); setNegocioForm(p=>({...p,dni:v})); setError(''); }}
                            placeholder="12345678" maxLength={8} required className={INPUT+" pl-11"}/>
                        </div>
                        {negocioForm.dni && negocioForm.dni.length!==8 && <p className="text-xs text-red-500 mt-1 px-1">Debe tener 8 dígitos</p>}
                      </div>
                      <div>
                        <label className={LABEL}>Nombre del negocio <span className="text-red-400">*</span></label>
                        <div className="relative">
                          <Store size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                          <input type="text" name="nombreTitular" value={negocioForm.nombreTitular}
                            onChange={e => setNegocioForm(p=>({...p,nombreTitular:e.target.value}))}
                            placeholder="Ej: Canchas El Inca" required className={INPUT+" pl-11"}/>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className={LABEL}>Categoría del negocio <span className="text-red-400">*</span></label>
                <div className="grid grid-cols-3 gap-2">
                  {CATEGORIAS.map(cat => {
                    const Icon = cat.icon;
                    const activo = negocioForm.categoria === cat.value;
                    return (
                      <button key={cat.value} type="button" onClick={() => setNegocioForm(p=>({...p,categoria:cat.value}))}
                        className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${activo ? "border-[var(--color-primary)] bg-[var(--color-primary-container)]/20" : "border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] hover:border-[var(--color-primary-container)]"}`}>
                        <Icon size={20} className={activo ? "text-[var(--color-primary)]" : "text-[var(--color-secondary)]"}/>
                        <p className="text-[11px] font-bold text-[var(--color-on-surface)] leading-tight text-center">{cat.label}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={LABEL}>Dirección</label>
                  <div className="relative">
                    <MapPin size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                    <input type="text" value={negocioForm.direccion}
                      onChange={e => setNegocioForm(p=>({...p,direccion:e.target.value}))}
                      placeholder="Av. Lima 123" className={INPUT+" pl-11"}/>
                  </div>
                </div>
                <div>
                  <label className={LABEL}>Teléfono negocio</label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]"/>
                    <input type="tel" value={negocioForm.telefonoNegocio}
                      onChange={e => { const v=e.target.value.replace(/[^0-9+\s\-()]/g,''); setNegocioForm(p=>({...p,telefonoNegocio:v})); setError(''); }}
                      placeholder="01 444 1234" className={INPUT+" pl-11"}/>
                  </div>
                </div>
              </div>

              <div>
                <label className={LABEL}>Descripción del negocio</label>
                <div className="relative">
                  <Store size={15} className="absolute left-4 top-4 text-[var(--color-secondary)]"/>
                  <textarea value={negocioForm.descripcion}
                    onChange={e => setNegocioForm(p=>({...p,descripcion:e.target.value}))}
                    placeholder="Cuéntale a tus clientes qué ofrecen..." rows={2}
                    className={INPUT+" resize-none pl-11"}/>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setPaso(1); setError(""); }}
                  className="flex items-center gap-2 px-5 py-4 rounded-2xl border-2 border-[var(--color-outline-variant)] text-[var(--color-secondary)] font-bold text-sm hover:bg-[var(--color-surface-container-low)] transition-all">
                  <ChevronLeft size={16}/> Volver
                </button>
                <motion.button whileHover={{ scale:1.01 }} whileTap={{ scale:0.98 }} type="submit" disabled={cargando}
                  className="flex-1 bg-[var(--color-primary)] text-white font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 disabled:opacity-70">
                  {cargando ? <><Loader2 size={18} className="animate-spin"/> Creando negocio...</> : <><Rocket size={18}/> Registrar mi negocio</>}
                </motion.button>
              </div>
            </form>
          )}

          <div className="mt-8 text-center">
            <p className="text-[var(--color-secondary)] text-sm font-medium">
              {modo === "login" ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
              <button onClick={() => { setModo(modo==="login"?"registro":"login"); resetForm(); }}
                className="text-[var(--color-primary)] font-bold hover:underline">
                {modo === "login" ? "Regístrate gratis" : "Inicia sesión"}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
      <Footer/>
    </div>
  );
}