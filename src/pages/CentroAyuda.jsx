// src/pages/CentroAyuda.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  HelpCircle, ChevronDown, Search, MessageSquare, BookOpen,
  CalendarDays, User, Building2, Ticket
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const CATEGORIAS = [
  {
    icon: CalendarDays,
    label: 'Reservas',
    preguntas: [
      { q: '¿Cómo realizo una reserva?', a: 'Busca el espacio que deseas en la sección "Descubrir", selecciona la fecha y horario disponible y confirma. Recibirás una notificación cuando el negocio confirme tu reserva.' },
      { q: '¿Cómo cancelo una reserva?', a: 'Ve a "Mis Reservas" en tu perfil, selecciona la reserva y haz clic en "Cancelar". Te recomendamos cancelar con al menos 24 horas de anticipación.' },
      { q: '¿Puedo modificar una reserva?', a: 'Actualmente no es posible modificar una reserva existente. Deberás cancelarla y crear una nueva con los datos correctos.' },
      { q: '¿Qué pasa si el negocio cancela mi reserva?', a: 'Recibirás una notificación inmediata en tu cuenta. El negocio es responsable de coordinar una alternativa o reembolso según sus políticas.' },
    ],
  },
  {
    icon: User,
    label: 'Mi cuenta',
    preguntas: [
      { q: '¿Cómo cambio mi contraseña?', a: 'Ve a "Mi Perfil" → pestaña "Seguridad" → "Cambiar contraseña". Necesitarás ingresar tu contraseña actual para confirmar el cambio.' },
      { q: '¿Cómo actualizo mi foto de perfil?', a: 'En "Mi Perfil" → pestaña "Perfil", puedes subir una nueva foto haciendo clic en tu avatar. El archivo debe ser JPG o PNG de máximo 5MB.' },
      { q: '¿Cómo elimino mi cuenta?', a: 'Por ahora la eliminación de cuenta debe solicitarse a nuestro equipo de soporte mediante un ticket. Procesamos la solicitud en un plazo de 5 días hábiles.' },
    ],
  },
  {
    icon: Building2,
    label: 'Negocios',
    preguntas: [
      { q: '¿Cómo registro mi negocio?', a: 'En la página de inicio, haz clic en "Registrar mi negocio", completa el formulario de dos pasos con tus datos personales y los del negocio.' },
      { q: '¿Qué es la verificación de negocio?', a: 'La verificación es un proceso de revisión que realizamos para garantizar la calidad de los negocios en la plataforma. Los negocios verificados obtienen un badge especial que aumenta la confianza de los clientes.' },
      { q: '¿Cómo agrego locales o espacios a mi negocio?', a: 'Desde tu Panel de Negocio, ve a "Mi Negocio" y haz clic en "Nuevo local". Podrás agregar fotos, descripción, precio y tipo de alquiler.' },
    ],
  },
  {
    icon: Ticket,
    label: 'Soporte & Tickets',
    preguntas: [
      { q: '¿Cómo abro un ticket de soporte?', a: 'Ve a "Mis Tickets" en tu cuenta y haz clic en "Nuevo ticket". Describe tu problema, selecciona el tipo y nuestro equipo responderá en 24-48 horas.' },
      { q: '¿Puedo cerrar un ticket yo mismo?', a: 'Sí. Dentro de cualquier ticket abierto tienes el botón "Cerrar ticket" si consideras que tu problema ya fue resuelto.' },
      { q: '¿Cómo reporto un negocio?', a: 'En la página de detalle del negocio encontrarás el botón "Reportar". Al enviarlo se creará automáticamente un ticket para dar seguimiento a tu reporte.' },
    ],
  },
];

function Acordeon({ pregunta, respuesta }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className={`border border-[var(--color-outline-variant)] rounded-2xl overflow-hidden transition-all ${abierto ? 'border-[var(--color-primary-container)]' : ''}`}>
      <button onClick={() => setAbierto(a => !a)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-[var(--color-surface-container-low)] transition-colors">
        <span className={`font-semibold text-sm ${abierto ? 'text-[var(--color-primary)]' : 'text-[var(--color-on-surface)]'}`}>
          {pregunta}
        </span>
        <ChevronDown size={18} className={`text-[var(--color-secondary)] transition-transform flex-shrink-0 ml-4 ${abierto ? 'rotate-180 text-[var(--color-primary)]' : ''}`} />
      </button>
      <AnimatePresence>
        {abierto && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
            <div className="px-6 pb-5 text-sm text-[var(--color-secondary)] leading-relaxed bg-[var(--color-primary-container)]/5">
              {respuesta}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CentroAyuda() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [catActiva, setCatActiva] = useState(null);

  const catsFiltradas = CATEGORIAS.map(c => ({
    ...c,
    preguntas: c.preguntas.filter(p =>
      !busqueda || p.q.toLowerCase().includes(busqueda.toLowerCase()) || p.a.toLowerCase().includes(busqueda.toLowerCase())
    ),
  })).filter(c => !catActiva || c.label === catActiva).filter(c => c.preguntas.length > 0);

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <Navbar />
      <main className="pt-32 pb-24 px-6 max-w-5xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16">
          <div className="w-16 h-16 rounded-3xl bg-[var(--color-primary-container)] flex items-center justify-center mx-auto mb-6">
            <HelpCircle className="text-[var(--color-primary)] w-8 h-8" />
          </div>
          <h1 className="text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)] mb-4">
            Centro de ayuda
          </h1>
          <p className="text-[var(--color-secondary)] text-lg max-w-xl mx-auto">
            Encuentra respuestas a las preguntas más frecuentes sobre Ethereal.
          </p>

          {/* Buscador */}
          <div className="max-w-lg mx-auto mt-8 relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-secondary)]" />
            <input value={busqueda} onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar en el centro de ayuda..."
              className="w-full pl-12 pr-4 py-4 bg-[var(--color-surface-container-low)] rounded-2xl border border-[var(--color-outline-variant)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 text-[var(--color-on-surface)] text-sm" />
          </div>
        </motion.div>

        {/* Filtros de categoría */}
        {!busqueda && (
          <div className="flex flex-wrap gap-3 justify-center mb-12">
            <button onClick={() => setCatActiva(null)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${!catActiva ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface-container-low)] text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-high)]'}`}>
              Todas
            </button>
            {CATEGORIAS.map(c => {
              const Icon = c.icon;
              return (
                <button key={c.label} onClick={() => setCatActiva(catActiva === c.label ? null : c.label)}
                  className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${catActiva === c.label ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface-container-low)] text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-high)]'}`}>
                  <Icon size={15} /> {c.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Acordeones */}
        <div className="space-y-10">
          {catsFiltradas.map((cat, i) => (
            <motion.div key={cat.label}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <h2 className="flex items-center gap-3 text-xl font-bold text-[var(--color-on-surface)] mb-5">
                {(() => { const Icon = cat.icon; return <div className="w-8 h-8 rounded-xl bg-[var(--color-primary-container)] flex items-center justify-center flex-shrink-0"><Icon size={16} className="text-[var(--color-primary)]" /></div>; })()}
                {cat.label}
              </h2>
              <div className="space-y-3">
                {cat.preguntas.map(p => (
                  <Acordeon key={p.q} pregunta={p.q} respuesta={p.a} />
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA soporte */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 bg-[var(--color-primary-container)]/20 border border-[var(--color-primary-container)] rounded-3xl p-10 text-center">
          <BookOpen className="text-[var(--color-primary)] w-10 h-10 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-[var(--color-on-surface)] mb-2">¿No encontraste tu respuesta?</h3>
          <p className="text-[var(--color-secondary)] mb-6">Abre un ticket y nuestro equipo te ayudará en 24-48 horas.</p>
          <button onClick={() => navigate('/mis-tickets')}
            className="bg-[var(--color-primary)] text-white px-10 py-4 rounded-full font-bold hover:opacity-90 transition-all shadow-lg flex items-center gap-2 mx-auto">
            <MessageSquare size={18} /> Abrir un ticket
          </button>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}