// src/pages/Checkout.jsx
import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock, ArrowLeft, User, CreditCard, MapPin,
  Calendar, Users, CheckCircle2, ShieldCheck, Loader2,
  Clock, Tag
} from 'lucide-react';
import { crearReservaAPI } from '../api/reservas';

const INPUT = "w-full bg-[var(--color-surface-container-low)] border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-[var(--color-primary)]/30 transition-all outline-none text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/50 text-sm font-medium";
const LABEL = "text-[11px] font-bold text-[var(--color-secondary)] tracking-[0.1em] uppercase block ml-1 mb-2";

function InputField({ label, placeholder, type = 'text', value, onChange, maxLength }) {
  return (
    <div className="space-y-1.5">
      <label className={LABEL}>{label}</label>
      <input
        type={type} placeholder={placeholder} value={value}
        onChange={onChange} maxLength={maxLength}
        className={INPUT}
      />
    </div>
  );
}

// Formatea número de tarjeta con espacios cada 4 dígitos
const formatCard = (v) => v.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim();
const formatExp  = (v) => {
  const d = v.replace(/\D/g,'').slice(0,4);
  return d.length >= 3 ? `${d.slice(0,2)} / ${d.slice(2)}` : d;
};

export default function Checkout() {
  const location = useLocation();
  const navigate  = useNavigate();
  const reserva   = location.state; // datos pasados desde NegocioDetalle

  // Si no hay datos de reserva → redirigir
  if (!reserva) {
    navigate('/descubrir', { replace: true });
    return null;
  }

  const [agreed, setAgreed]       = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [exito, setExito]         = useState(false);
  const [errorMsg, setErrorMsg]   = useState('');

  // Datos del huésped
  const [nombre,   setNombre]   = useState('');
  const [apellido, setApellido] = useState('');
  const [correo,   setCorreo]   = useState('');
  const [dni,      setDni]      = useState('');

  // Tarjeta
  const [cardNum,  setCardNum]  = useState('');
  const [cardExp,  setCardExp]  = useState('');
  const [cardCvv,  setCardCvv]  = useState('');

  // Facturación
  const [direccion, setDireccion] = useState('');
  const [ciudad,    setCiudad]    = useState('');
  const [estado,    setEstado]    = useState('');
  const [postal,    setPostal]    = useState('');

  const confirmar = async () => {
    if (!nombre.trim() || !apellido.trim() || !correo.trim()) {
      setErrorMsg('Completa los datos del huésped.'); return;
    }
    if (!dni || dni.length !== 8) {
      setErrorMsg('El DNI debe tener 8 dígitos.'); return;
    }
    if (cardNum.replace(/\s/g,'').length < 16) {
      setErrorMsg('Número de tarjeta inválido.'); return;
    }
    if (!cardExp || cardExp.length < 7) {
      setErrorMsg('Fecha de expiración inválida.'); return;
    }
    if (!cardCvv || cardCvv.length < 3) {
      setErrorMsg('CVV inválido.'); return;
    }
    if (!agreed) {
      setErrorMsg('Debes aceptar los términos y condiciones.'); return;
    }

    setProcesando(true); setErrorMsg('');
    try {
      // Simular procesamiento de pago (1.5s)
      await new Promise(r => setTimeout(r, 1500));

      // Crear la reserva en el backend
      await crearReservaAPI({
        negocioId:  reserva.negocioId,
        localId:    reserva.localId ?? null,
        fechaInicio: reserva.fechaInicio,
        fechaFin:    reserva.fechaFin,
        horaInicio:  reserva.horaInicio,
        horaFin:     reserva.horaFin,
        dni,
        notas:       reserva.notas ?? '',
      });

      setExito(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.mensaje || 'Error al procesar el pago. Intenta de nuevo.');
    } finally { setProcesando(false); }
  };

  // Calcular totales
  const subtotal = reserva.total ?? reserva.precio ?? 0;
  const comision = parseFloat((subtotal * 0.03).toFixed(2));
  const total    = parseFloat((subtotal + comision).toFixed(2));

  // Pantalla de éxito
  if (exito) return (
    <div className="min-h-screen bg-[var(--color-surface)] flex flex-col py-24 px-6">
      <div className="max-w-4xl mx-auto w-full">

        {/* ── Success Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="bg-[var(--color-surface-container-lowest)] rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(42,52,51,0.08)] relative">

          <div className="h-2 w-full bg-[var(--color-primary-container)]" />

          <div className="p-8 md:p-16 text-center flex flex-col items-center">
            {/* Ícono */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
              className="w-24 h-24 bg-[var(--color-primary-container)]/30 rounded-full flex items-center justify-center mb-8">
              <CheckCircle2 size={48} className="text-[var(--color-primary)]" strokeWidth={1.5} />
            </motion.div>

            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)] mb-4">
              Pago exitoso
            </h1>
            <p className="text-[var(--color-secondary)] text-lg max-w-md mx-auto mb-12">
              Tu reserva ha sido confirmada. Todo está listo para tu llegada.
            </p>

            {/* Info cards */}
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 text-left mb-12">
              <div className="p-8 rounded-2xl bg-[var(--color-surface-container-low)] border border-[var(--color-outline-variant)]/20 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-[var(--color-primary)] mb-2 block">
                    {reserva.tituloLocal ? 'Local' : 'Negocio'}
                  </span>
                  <h3 className="text-xl font-bold text-[var(--color-on-surface)]">
                    {reserva.tituloLocal ?? reserva.tituloNegocio ?? 'Tu reserva'}
                  </h3>
                  {reserva.tituloLocal && (
                    <p className="text-sm text-[var(--color-secondary)] mt-1">por {reserva.tituloNegocio}</p>
                  )}
                </div>
                {reserva.imagenLocal && (
                  <img src={reserva.imagenLocal} alt="" className="w-full h-28 object-cover rounded-xl mt-6" />
                )}
              </div>

              <div className="p-8 rounded-2xl bg-[var(--color-surface-container-low)] border border-[var(--color-outline-variant)]/20 space-y-6">
                {reserva.fechaInicio && (
                  <div>
                    <span className="text-xs font-black uppercase tracking-widest text-[var(--color-primary)] mb-2 block">Fechas</span>
                    <div className="flex items-center text-[var(--color-on-surface)] font-medium text-sm gap-2">
                      <Calendar size={16} className="text-[var(--color-secondary)]" />
                      {new Date(reserva.fechaInicio + 'T12:00').toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {reserva.fechaFin && reserva.fechaFin !== reserva.fechaInicio &&
                        ` → ${new Date(reserva.fechaFin + 'T12:00').toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}`
                      }
                      {reserva.horaInicio && ` · ${reserva.horaInicio} – ${reserva.horaFin}`}
                    </div>
                  </div>
                )}
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-[var(--color-primary)] mb-2 block">Total pagado</span>
                  <div className="text-2xl font-extrabold text-[var(--color-on-surface)]">S/{total}</div>
                </div>
              </div>
            </div>

            {/* ID de confirmación */}
            <div className="w-full py-5 border-y border-[var(--color-outline-variant)]/20 mb-12 flex flex-col md:flex-row justify-between items-center px-4 gap-2">
              <span className="text-[var(--color-secondary)] text-sm font-medium">ID de Confirmación:</span>
              <span className="text-[var(--color-on-surface)] font-mono font-bold tracking-wider">
                ETH-{Math.random().toString(36).substring(2,7).toUpperCase()}-{new Date().getFullYear()}
              </span>
            </div>

            {/* Botones */}
            <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
              <button onClick={() => navigate('/mi-cuenta')}
                className="px-10 py-4 bg-[var(--color-primary)] text-white rounded-full font-bold hover:opacity-90 transition-all shadow-lg shadow-[var(--color-primary)]/20">
                Ver mi reserva
              </button>
              <button onClick={() => navigate('/descubrir')}
                className="px-10 py-4 bg-[var(--color-surface-container-low)] text-[var(--color-on-surface)] rounded-full font-bold hover:bg-[var(--color-surface-container-highest)] transition-all border border-[var(--color-outline-variant)]/20 flex items-center justify-center gap-2">
                Explorar más locales
              </button>
            </div>
          </div>
        </motion.div>

        {/* ── Sugerencia ── */}
        <motion.div
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          className="mt-16 text-center">
          <p className="text-[var(--color-secondary)] text-xs mb-8 uppercase tracking-[0.3em] font-medium">
            Sugerencia
          </p>
          <div className="bg-[var(--color-tertiary-container)]/20 p-8 rounded-2xl flex flex-col md:flex-row items-center gap-8 text-left border border-[var(--color-tertiary-container)]/30">
            <div className="w-20 h-20 rounded-full bg-[var(--color-primary-container)] flex items-center justify-center flex-shrink-0 text-3xl">
              🌟
            </div>
            <div className="flex-grow">
              <h4 className="font-bold text-[var(--color-on-surface)] text-xl mb-2">¿Todo listo para tu visita?</h4>
              <p className="text-[var(--color-secondary)] text-sm leading-relaxed max-w-lg mb-4">
                Explora más locales disponibles cerca de tu reserva y complementa tu experiencia con otros servicios.
              </p>
              <button onClick={() => navigate('/descubrir')}
                className="group inline-flex items-center text-[var(--color-primary)] font-bold text-sm hover:opacity-70 transition-opacity gap-2">
                Explorar locales
                <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">

      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-[var(--color-surface)]/80 backdrop-blur-xl border-b border-[var(--color-outline-variant)] shadow-sm">
        <div className="flex justify-between items-center px-6 md:px-10 py-4 max-w-7xl mx-auto">
          <div className="text-xl font-extrabold tracking-tighter text-[var(--color-primary)]">
            Ethereal Concierge
          </div>
          <div className="flex items-center gap-2 text-[var(--color-secondary)]">
            <Lock size={14} className="text-[var(--color-primary)]" />
            <span className="text-xs font-bold uppercase tracking-widest">Pago seguro</span>
          </div>
          <button onClick={() => navigate(-1)}
            className="text-sm font-semibold text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors hidden md:block">
            Cancelar
          </button>
        </div>
      </header>

      <main className="pt-28 pb-24 px-4 md:px-8 max-w-7xl mx-auto">

        {/* Breadcrumb */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <button onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-all group mb-6">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium text-sm">Modificar selección</span>
          </button>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)]">
            Confirmar reserva
          </h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* ── Columna izquierda: Formularios ── */}
          <div className="lg:col-span-7 space-y-12">

            {/* Datos del huésped */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="flex items-center gap-4 mb-7">
                <div className="w-10 h-10 rounded-full bg-[var(--color-primary-container)] flex items-center justify-center">
                  <User size={18} className="text-[var(--color-primary)]" />
                </div>
                <h2 className="text-2xl font-bold text-[var(--color-on-surface)]">Datos del huésped</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <InputField label="Nombre" placeholder="Anderson" value={nombre} onChange={e => setNombre(e.target.value)} />
                <InputField label="Apellido" placeholder="García" value={apellido} onChange={e => setApellido(e.target.value)} />
                <div className="md:col-span-2">
                  <InputField label="Correo electrónico" placeholder="correo@ejemplo.com" type="email" value={correo} onChange={e => setCorreo(e.target.value)} />
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL}>DNI</label>
                  <div className="relative flex items-center bg-[var(--color-surface-container-low)] rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-[var(--color-primary)]/30">
                    <span className="pl-4 pr-2 text-xs font-bold text-[var(--color-primary)] select-none flex-shrink-0 uppercase tracking-widest">DNI</span>
                    <div className="w-px h-5 bg-[var(--color-outline-variant)] flex-shrink-0" />
                    <input
                      type="text"
                      value={dni}
                      onChange={e => setDni(e.target.value.replace(/\D/g,'').slice(0, 8))}
                      placeholder="12345678"
                      maxLength={8}
                      className="flex-1 bg-transparent border-none outline-none px-3 py-4 text-sm font-medium text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/50"
                    />
                    <span className="pr-4 text-xs text-[var(--color-secondary)] flex-shrink-0">
                      {dni.length}/8
                    </span>
                  </div>
                </div>
              </div>
            </motion.section>

            {/* Método de pago */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="flex items-center gap-4 mb-7">
                <div className="w-10 h-10 rounded-full bg-[var(--color-secondary-container)] flex items-center justify-center">
                  <CreditCard size={18} className="text-[var(--color-secondary)]" />
                </div>
                <h2 className="text-2xl font-bold text-[var(--color-on-surface)]">Método de pago</h2>
              </div>

              {/* Card selector */}
              <div className="mb-6 p-5 rounded-2xl bg-[var(--color-surface-container-lowest)] border-2 border-[var(--color-primary)] flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <CreditCard size={24} className="text-[var(--color-primary)]" />
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-[var(--color-primary)]">Tarjeta de crédito / débito</p>
                    <p className="text-xs text-[var(--color-secondary)] mt-0.5">Pago encriptado y seguro</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[var(--color-secondary)] text-xs font-bold">
                  <span className="px-2 py-0.5 bg-[var(--color-surface-container-low)] rounded font-black">VISA</span>
                  <span className="px-2 py-0.5 bg-[var(--color-surface-container-low)] rounded font-black">MC</span>
                  <span className="px-2 py-0.5 bg-[var(--color-surface-container-low)] rounded font-black">AMEX</span>
                </div>
              </div>

              <div className="space-y-5">
                <InputField label="Número de tarjeta" placeholder="0000 0000 0000 0000"
                  value={cardNum} onChange={e => setCardNum(formatCard(e.target.value))} maxLength={19} />
                <div className="grid grid-cols-2 gap-5">
                  <InputField label="Fecha de expiración" placeholder="MM / AA"
                    value={cardExp} onChange={e => setCardExp(formatExp(e.target.value))} maxLength={7} />
                  <InputField label="CVV" placeholder="123"
                    value={cardCvv} onChange={e => setCardCvv(e.target.value.replace(/\D/g,'').slice(0,4))} maxLength={4} />
                </div>
              </div>
            </motion.section>

            {/* Dirección de facturación */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="flex items-center gap-4 mb-7">
                <div className="w-10 h-10 rounded-full bg-[var(--color-tertiary-container)] flex items-center justify-center">
                  <MapPin size={18} className="text-[var(--color-tertiary)]" />
                </div>
                <h2 className="text-2xl font-bold text-[var(--color-on-surface)]">Dirección de facturación</h2>
              </div>
              <div className="space-y-5">
                <InputField label="Dirección" placeholder="Av. Ejemplo 123" value={direccion} onChange={e => setDireccion(e.target.value)} />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <InputField label="Ciudad" placeholder="Lima" value={ciudad} onChange={e => setCiudad(e.target.value)} />
                  <InputField label="Región" placeholder="Lima" value={estado} onChange={e => setEstado(e.target.value)} />
                  <InputField label="Código postal" placeholder="15001" value={postal} onChange={e => setPostal(e.target.value)} />
                </div>
              </div>
            </motion.section>

            {/* Términos */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="flex items-start gap-4 p-6 bg-[var(--color-surface-container-low)] rounded-2xl">
              <button onClick={() => setAgreed(!agreed)}
                className={`w-6 h-6 rounded-lg flex-shrink-0 flex items-center justify-center transition-all mt-0.5 ${agreed ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-surface-container-highest)]'}`}>
                <AnimatePresence>
                  {agreed && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                      <CheckCircle2 size={14} className="text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
              <p className="text-sm leading-relaxed text-[var(--color-secondary)]">
                Acepto los <Link to="/terminos" className="text-[var(--color-primary)] font-semibold underline underline-offset-4">Términos de Servicio</Link> y la{' '}
                <Link to="/privacidad" className="text-[var(--color-primary)] font-semibold underline underline-offset-4">Política de privacidad</Link> de Ethereal Concierge.
              </p>
            </motion.div>

            {/* Error */}
            {errorMsg && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                className="px-5 py-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm font-medium">
                {errorMsg}
              </motion.div>
            )}
          </div>

          {/* ── Columna derecha: Resumen ── */}
          <div className="lg:col-span-5">
            <aside className="sticky top-28 space-y-6">
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="bg-[var(--color-surface-container-lowest)] rounded-3xl overflow-hidden shadow-[0_12px_40px_rgba(42,52,51,0.08)] border border-[var(--color-outline-variant)]">

                {/* Imagen del local */}
                {reserva.imagenLocal ? (
                  <div className="h-48 overflow-hidden">
                    <img src={reserva.imagenLocal} alt={reserva.tituloLocal}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                  </div>
                ) : (
                  <div className="h-32 bg-gradient-to-br from-[var(--color-primary-container)] to-[var(--color-tertiary-container)] flex items-center justify-center">
                    <span className="text-[var(--color-primary)] font-extrabold text-lg tracking-tight opacity-40">Ethereal</span>
                  </div>
                )}

                <div className="p-7 space-y-6">
                  {/* Info del local */}
                  <div>
                    <h3 className="text-lg font-bold text-[var(--color-on-surface)] mb-1">
                      {reserva.tituloLocal ?? reserva.tituloNegocio ?? 'Reserva'}
                    </h3>
                    {reserva.tituloNegocio && reserva.tituloLocal && (
                      <p className="text-xs text-[var(--color-secondary)] mb-4">por {reserva.tituloNegocio}</p>
                    )}
                    <div className="space-y-2.5 mt-4">
                      {reserva.fechaInicio && (
                        <div className="flex items-center gap-3 text-[var(--color-secondary)]">
                          <Calendar size={15} className="text-[var(--color-primary)] flex-shrink-0" />
                          <span className="text-sm font-medium">
                            {new Date(reserva.fechaInicio + 'T12:00').toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}
                            {reserva.fechaFin && reserva.fechaFin !== reserva.fechaInicio &&
                              ` → ${new Date(reserva.fechaFin + 'T12:00').toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}`
                            }
                          </span>
                        </div>
                      )}
                      {reserva.horaInicio && (
                        <div className="flex items-center gap-3 text-[var(--color-secondary)]">
                          <Clock size={15} className="text-[var(--color-primary)] flex-shrink-0" />
                          <span className="text-sm font-medium">{reserva.horaInicio} – {reserva.horaFin}</span>
                        </div>
                      )}
                      {reserva.noches && (
                        <div className="flex items-center gap-3 text-[var(--color-secondary)]">
                          <Users size={15} className="text-[var(--color-primary)] flex-shrink-0" />
                          <span className="text-sm font-medium">{reserva.noches} noche(s)</span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 text-[var(--color-secondary)]">
                        <Tag size={15} className="text-[var(--color-primary)] flex-shrink-0" />
                        <span className="text-sm font-medium capitalize">{reserva.tipoLocal ?? 'Reserva'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-px bg-[var(--color-outline-variant)]" />

                  {/* Desglose de precios */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-[var(--color-secondary)]">
                        {reserva.noches
                          ? `S/${reserva.precio} × ${reserva.noches} noche(s)`
                          : `Precio del servicio`
                        }
                      </span>
                      <span className="font-semibold text-[var(--color-on-surface)]">S/{subtotal}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[var(--color-secondary)]">Comisión de plataforma (3%)</span>
                      <span className="font-semibold text-[var(--color-on-surface)]">S/{comision}</span>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-dashed border-[var(--color-outline-variant)]">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] mb-1">Total (PEN)</p>
                        <p className="text-3xl font-extrabold text-[var(--color-on-surface)]">S/{total}</p>
                      </div>
                      <span className="text-[10px] bg-[var(--color-primary)]/10 text-[var(--color-primary)] px-2 py-1 rounded-full font-black uppercase tracking-widest">
                        Simulado
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Botón confirmar */}
              <motion.button
                whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                onClick={confirmar} disabled={procesando}
                className="w-full bg-[var(--color-primary)] text-white font-bold py-5 rounded-full text-lg shadow-xl shadow-[var(--color-primary)]/20 hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-3">
                {procesando
                  ? <><Loader2 size={20} className="animate-spin" /> Procesando pago...</>
                  : <><ShieldCheck size={20} /> Confirmar y pagar — S/{total}</>
                }
              </motion.button>

              <p className="text-center text-xs text-[var(--color-secondary)] px-4">
                🔒 Tu información de pago está encriptada y es procesada de forma segura.
                Este es un pago <strong>simulado</strong> con fines demostrativos.
              </p>
            </aside>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[var(--color-surface-container-low)] w-full py-10 border-t border-[var(--color-outline-variant)]/20 mt-16">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="font-bold text-[var(--color-primary)]">Ethereal Concierge</div>
          <div className="flex gap-6 text-xs text-[var(--color-secondary)]">
            <Link to="/privacidad" className="hover:text-[var(--color-primary)] transition-colors">Privacidad</Link>
            <Link to="/terminos"   className="hover:text-[var(--color-primary)] transition-colors">Términos</Link>
            <Link to="/ayuda"      className="hover:text-[var(--color-primary)] transition-colors">Ayuda</Link>
          </div>
          <p className="text-xs text-[var(--color-secondary)]">© 2026 Ethereal Concierge.</p>
        </div>
      </footer>
    </div>
  );
}