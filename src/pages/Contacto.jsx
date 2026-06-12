// src/pages/Contacto.jsx
import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, MessageSquare, Phone, MapPin, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const CANALES = [
  { icon: Mail,    titulo: 'Correo electrónico', valor: 'soporte@ethereal.com',    desc: 'Respondemos en menos de 24h' },
  { icon: MessageSquare, titulo: 'Tickets',      valor: 'Desde tu cuenta',         desc: 'Soporte personalizado 24-48h' },
  { icon: Phone,   titulo: 'WhatsApp',           valor: '+51 900 000 000',          desc: 'Lunes a viernes 9am - 6pm' },
  { icon: MapPin,  titulo: 'Ubicación',           valor: 'Lima, Perú',              desc: 'Plataforma digital nacional' },
];

export default function Contacto() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ nombre: '', correo: '', asunto: '', mensaje: '' });
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado]   = useState(false);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    await new Promise(r => setTimeout(r, 1500));
    setEnviado(true);
    setEnviando(false);
  };

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <Navbar />
      <main className="pt-32 pb-24 px-6 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16">
          <span className="text-[var(--color-primary)] font-bold tracking-widest uppercase text-sm block mb-4">
            Estamos aquí para ayudarte
          </span>
          <h1 className="text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)] mb-4">
            Contáctanos
          </h1>
          <p className="text-[var(--color-secondary)] text-lg max-w-xl mx-auto">
            Tienes una duda, sugerencia o problema. Escríbenos y te responderemos lo antes posible.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Formulario */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            {enviado ? (
              <div className="flex flex-col items-center justify-center h-full py-20 text-center">
                <div className="w-20 h-20 bg-[var(--color-primary-container)] rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 size={40} className="text-[var(--color-primary)]" />
                </div>
                <h3 className="text-2xl font-bold text-[var(--color-on-surface)] mb-3">¡Mensaje enviado!</h3>
                <p className="text-[var(--color-secondary)] mb-6">
                  Recibimos tu mensaje. Te responderemos a <strong>{form.correo}</strong> en las próximas 24 horas.
                </p>
                <button onClick={() => { setEnviado(false); setForm({ nombre:'', correo:'', asunto:'', mensaje:'' }); }}
                  className="px-8 py-3 border border-[var(--color-outline-variant)] rounded-full text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-surface-container-low)]">
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="text-2xl font-bold text-[var(--color-on-surface)] mb-6">Envíanos un mensaje</h2>
                {[
                  { name: 'nombre',  label: 'Nombre completo',       placeholder: 'Tu nombre', type: 'text'  },
                  { name: 'correo',  label: 'Correo electrónico',     placeholder: 'tu@email.com', type: 'email' },
                  { name: 'asunto',  label: 'Asunto',                 placeholder: '¿En qué podemos ayudarte?', type: 'text' },
                ].map(f => (
                  <div key={f.name}>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)] block mb-2">{f.label}</label>
                    <input type={f.type} name={f.name} value={form[f.name]} onChange={handleChange}
                      placeholder={f.placeholder} required
                      className="w-full bg-[var(--color-surface-container-low)] border border-[var(--color-outline-variant)] rounded-2xl px-5 py-4 text-sm text-[var(--color-on-surface)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 placeholder:text-[var(--color-secondary)]/40" />
                  </div>
                ))}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Mensaje</label>
                  <textarea name="mensaje" value={form.mensaje} onChange={handleChange}
                    placeholder="Describe tu consulta con el mayor detalle posible..." required rows={5}
                    className="w-full bg-[var(--color-surface-container-low)] border border-[var(--color-outline-variant)] rounded-2xl px-5 py-4 text-sm text-[var(--color-on-surface)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 resize-none placeholder:text-[var(--color-secondary)]/40" />
                </div>
                <button type="submit" disabled={enviando}
                  className="w-full bg-[var(--color-primary)] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 shadow-lg shadow-[var(--color-primary)]/20 transition-all">
                  {enviando ? <><Loader2 size={18} className="animate-spin" /> Enviando...</> : <><Send size={18} /> Enviar mensaje</>}
                </button>
              </form>
            )}
          </motion.div>

          {/* Canales de contacto */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }} className="space-y-6">
            <h2 className="text-2xl font-bold text-[var(--color-on-surface)] mb-6">Otras formas de contacto</h2>
            {CANALES.map(({ icon: Icon, titulo, valor, desc }) => (
              <div key={titulo}
                className="flex items-start gap-5 p-6 bg-[var(--color-surface-container-low)] rounded-2xl border border-[var(--color-outline-variant)] hover:border-[var(--color-primary-container)] transition-all">
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary-container)] flex items-center justify-center flex-shrink-0">
                  <Icon className="text-[var(--color-primary)] w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-secondary)] mb-1">{titulo}</p>
                  <p className="font-bold text-[var(--color-on-surface)]">{valor}</p>
                  <p className="text-xs text-[var(--color-secondary)] mt-0.5">{desc}</p>
                </div>
              </div>
            ))}

            {/* CTA ticket */}
            <div className="mt-8 p-6 bg-[var(--color-primary)] rounded-2xl text-white">
              <MessageSquare className="w-8 h-8 mb-3 opacity-80" />
              <h3 className="font-bold text-lg mb-1">¿Tienes cuenta en Ethereal?</h3>
              <p className="text-white/70 text-sm mb-4">Abre un ticket desde tu cuenta para un seguimiento más detallado.</p>
              <button onClick={() => navigate('/mis-tickets')}
                className="bg-white text-[var(--color-primary)] px-6 py-3 rounded-full text-sm font-bold hover:opacity-90 transition-all">
                Ir a Mis Tickets
              </button>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}