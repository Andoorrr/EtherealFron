// src/pages/CuentaBloqueada.jsx
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, ShieldCheck, Clock, ExternalLink, Ban, LogOut, Mail } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function CuentaBloqueada() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { logout } = useAuth();

  // Leer datos una sola vez con useState inicializador
  const [bloqueoData] = useState(() => {
    // Primero location.state
    if (location.state?.tipo) return location.state;
    // Luego sessionStorage
    try {
      const stored = sessionStorage.getItem('bloqueo');
      if (stored) {
        const parsed = JSON.parse(stored);
        sessionStorage.removeItem('bloqueo');
        return parsed;
      }
    } catch {}
    return null;
  });

  // Redirigir solo si no hay datos (con useEffect para no romper el render)
  useEffect(() => {
    if (!bloqueoData?.tipo) {
      navigate('/login', { replace: true });
    }
  }, [bloqueoData, navigate]);

  if (!bloqueoData?.tipo) return null;

  const { tipo, motivo, suspendidoHasta, entidad } = bloqueoData;

  const esBaneado    = tipo === 'baneado';
  const esSuspendido = tipo === 'suspendido';

  const diasRestantes = suspendidoHasta
    ? Math.ceil((new Date(suspendidoHasta) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  const fechaFin = suspendidoHasta
    ? new Date(suspendidoHasta).toLocaleDateString('es-PE', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      })
    : null;

  const handleSalir = () => { logout(); navigate('/login'); };

  const titulo = esBaneado
    ? `Tu ${entidad === 'negocio' ? 'negocio ha sido baneado' : 'cuenta ha sido baneada'}`
    : `Tu ${entidad === 'negocio' ? 'negocio ha sido suspendido' : 'cuenta ha sido suspendida'}`;

  const descripcion = esBaneado
    ? 'Tras una revisión exhaustiva, hemos determinado que tu cuenta ha violado nuestros términos de servicio de forma grave. El acceso ha sido revocado.'
    : 'Tras una revisión exhaustiva, hemos detectado actividades que no cumplen con nuestros estándares de exclusividad y seguridad.';

  const motivoTexto = motivo || (esBaneado
    ? 'Violación de los términos de servicio de la plataforma.'
    : 'Inconsistencias detectadas en la información de perfil proporcionada.');

  return (
    <div className="min-h-screen bg-[var(--color-surface)] overflow-hidden flex flex-col items-center justify-center py-12 px-6 relative">

      {/* Fondos animados */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.2, scale: 1 }}
        transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
        className={`absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none ${
          esBaneado ? 'bg-red-200' : 'bg-[var(--color-primary-container)]'
        }`}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.2, scale: 1.1 }}
        transition={{ duration: 3, repeat: Infinity, repeatType: 'reverse', delay: 1 }}
        className={`absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full blur-[100px] pointer-events-none ${
          esBaneado ? 'bg-red-100' : 'bg-[var(--color-tertiary-container)]'
        }`}
      />

      <div className="relative z-10 w-full max-w-2xl">

        {/* Tarjeta principal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="rounded-[2.5rem] p-10 md:p-16 shadow-[0_12px_40px_rgba(42,52,51,0.08)] flex flex-col items-center text-center bg-[var(--color-surface-container-lowest)] border border-white/20">

          {/* Ícono */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 20 }}
            className="mb-10">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-sm ${
              esBaneado ? 'bg-red-100' : 'bg-[#FFF9C4]'
            }`}>
              {esBaneado
                ? <Ban className="w-10 h-10 text-red-500" />
                : <AlertCircle className="w-10 h-10 text-[var(--color-on-surface)]" />
              }
            </div>
          </motion.div>

          {/* Título */}
          <h1 className="text-4xl md:text-5xl font-extrabold text-[var(--color-on-surface)] tracking-tight mb-6">
            {titulo}
          </h1>

          <div className="space-y-6 max-w-md mx-auto mb-10">
            <p className="text-lg text-[var(--color-secondary)] leading-relaxed">
              {descripcion}
            </p>

            {/* Caja de motivo */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className={`bg-[var(--color-surface-container-low)]/80 rounded-2xl p-6 text-left border-l-4 ${
                esBaneado ? 'border-red-300' : 'border-yellow-200'
              }`}>
              <h3 className="font-bold text-[0.7rem] uppercase tracking-widest text-[var(--color-secondary)] mb-2">
                {esBaneado ? 'Motivo del baneo' : 'Motivo de la suspensión'}
              </h3>
              <p className="text-[var(--color-on-surface)] text-base font-medium leading-normal">
                {motivoTexto}
              </p>
              {esSuspendido && fechaFin && (
                <div className="mt-3 pt-3 border-t border-[var(--color-outline-variant)]">
                  <p className="text-[0.7rem] uppercase tracking-widest text-[var(--color-secondary)] font-bold mb-1">
                    Suspendido hasta
                  </p>
                  <p className="text-sm font-semibold text-[var(--color-on-surface)] capitalize">{fechaFin}</p>
                  {diasRestantes !== null && diasRestantes > 0 && (
                    <p className="text-xs text-[var(--color-secondary)] mt-0.5">
                      {diasRestantes} día{diasRestantes !== 1 ? 's' : ''} restante{diasRestantes !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              )}
            </motion.div>

            <p className="text-[0.7rem] text-[var(--color-secondary)]/70 uppercase tracking-[0.2em] font-semibold pt-2">
              Por favor, revise nuestros{' '}
              <Link to="/terminos"
                className="inline-flex items-center gap-1 text-[var(--color-secondary)] underline hover:text-[var(--color-primary)] transition-all">
                Términos de servicio <ExternalLink className="w-3 h-3" />
              </Link>{' '}
              para más información.
            </p>
          </div>

          {/* Botones */}
          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mt-2">
            <motion.a href="mailto:soporte@ethereal.com"
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="bg-[var(--color-primary)] text-white font-bold px-10 py-5 rounded-full shadow-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
              <Mail size={16} /> Contactar soporte
            </motion.a>
            <motion.button onClick={handleSalir}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="bg-transparent text-[var(--color-secondary)] border border-[var(--color-outline-variant)]/50 font-medium px-10 py-5 rounded-full hover:bg-[var(--color-surface-container-low)] transition-all flex items-center justify-center gap-2">
              <LogOut size={16} /> Cerrar sesión
            </motion.button>
          </div>
        </motion.div>

        {/* Tarjetas informativas */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-[var(--color-surface-container-low)]/60 backdrop-blur-sm rounded-3xl p-8 flex gap-6 items-start border border-[var(--color-outline-variant)]/20">
            <div className="p-3 bg-[var(--color-secondary)]/10 rounded-2xl flex-shrink-0">
              <ShieldCheck className="w-6 h-6 text-[var(--color-secondary)]" />
            </div>
            <div>
              <h4 className="font-bold text-lg text-[var(--color-on-surface)] mb-1">Seguridad de la plataforma</h4>
              <p className="text-sm text-[var(--color-secondary)] leading-relaxed">
                Mantenemos un entorno seguro y confiable para todos los usuarios de Ethereal.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-[var(--color-surface-container-low)]/60 backdrop-blur-sm rounded-3xl p-8 flex gap-6 items-start md:translate-y-4 border border-[var(--color-outline-variant)]/20">
            <div className="p-3 bg-[var(--color-tertiary)]/10 rounded-2xl flex-shrink-0">
              <Clock className="w-6 h-6 text-[var(--color-tertiary)]" />
            </div>
            <div>
              <h4 className="font-bold text-lg text-[var(--color-on-surface)] mb-1">Tiempo de respuesta</h4>
              <p className="text-sm text-[var(--color-secondary)] leading-relaxed">
                Nuestro equipo revisará su apelación en un plazo de 24 a 48 horas.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}