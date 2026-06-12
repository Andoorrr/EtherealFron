// src/pages/TerminosServicio.jsx
import { motion } from 'motion/react';
import { FileText } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const SECCIONES = [
  {
    titulo: 'Aceptación de los términos',
    contenido: `Al acceder y usar la plataforma Ethereal Concierge, usted acepta estar sujeto a estos Términos de Servicio. Si no está de acuerdo con alguna parte de estos términos, no podrá utilizar nuestro servicio.`,
  },
  {
    titulo: 'Descripción del servicio',
    contenido: `Ethereal Concierge es una plataforma digital que conecta a clientes con negocios locales para la reserva de espacios y servicios. Actuamos como intermediarios y no somos responsables de la calidad directa de los servicios prestados por los negocios registrados.`,
  },
  {
    titulo: 'Registro de cuenta',
    contenido: `Para usar la plataforma debe crear una cuenta con información veraz y actualizada. Usted es responsable de mantener la confidencialidad de sus credenciales y de todas las actividades realizadas desde su cuenta. Notifíquenos inmediatamente ante cualquier uso no autorizado.`,
  },
  {
    titulo: 'Reservas y cancelaciones',
    contenido: `Las reservas están sujetas a la disponibilidad confirmada por el negocio. Las cancelaciones deben realizarse con un mínimo de 24 horas de anticipación salvo que el negocio establezca condiciones distintas. Ethereal no garantiza reembolsos por cancelaciones tardías; esa responsabilidad recae en el negocio.`,
  },
  {
    titulo: 'Conducta del usuario',
    contenido: `Usted se compromete a usar la plataforma de manera responsable y a no: publicar información falsa, acosar o amenazar a otros usuarios o negocios, intentar acceder a cuentas ajenas, usar la plataforma para actividades ilegales o realizar reservas de manera fraudulenta.`,
  },
  {
    titulo: 'Responsabilidad de los negocios',
    contenido: `Los negocios registrados son responsables de la veracidad de su información, disponibilidad de sus espacios, calidad de sus servicios y el trato a los clientes. Ethereal puede suspender o eliminar negocios que incumplan estas responsabilidades.`,
  },
  {
    titulo: 'Limitación de responsabilidad',
    contenido: `Ethereal no será responsable por daños indirectos, incidentales o consecuentes derivados del uso de la plataforma. Nuestra responsabilidad máxima se limita al monto pagado por el servicio en cuestión durante los últimos 3 meses.`,
  },
  {
    titulo: 'Modificaciones',
    contenido: `Nos reservamos el derecho de modificar estos términos en cualquier momento. Los cambios serán notificados con al menos 7 días de anticipación. El uso continuado de la plataforma implica la aceptación de los nuevos términos.`,
  },
];

export default function TerminosServicio() {
  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <Navbar />
      <main className="pt-32 pb-24 px-6 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-16">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary-container)] flex items-center justify-center">
              <FileText className="text-[var(--color-primary)] w-6 h-6" />
            </div>
            <span className="text-[var(--color-primary)] font-bold text-sm uppercase tracking-widest">Legal</span>
          </div>
          <h1 className="text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)] mb-4">
            Términos de servicio
          </h1>
          <p className="text-[var(--color-secondary)] text-lg">Última actualización: mayo 2026</p>
          <div className="mt-6 p-5 bg-[var(--color-primary-container)]/20 rounded-2xl border border-[var(--color-primary-container)]">
            <p className="text-[var(--color-secondary)] text-sm leading-relaxed">
              Por favor lea estos términos detenidamente antes de usar <strong className="text-[var(--color-primary)]">Ethereal Concierge</strong>. Rigen el uso de nuestra plataforma de reservas.
            </p>
          </div>
        </motion.div>

        <div className="space-y-10">
          {SECCIONES.map((s, i) => (
            <motion.div key={s.titulo}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <h2 className="text-xl font-bold text-[var(--color-on-surface)] mb-4 flex items-center gap-3">
                <span className="text-[var(--color-primary)] font-black text-sm">{String(i+1).padStart(2,'0')}</span>
                {s.titulo}
              </h2>
              <div className="pl-8 border-l-2 border-[var(--color-outline-variant)]">
                <p className="text-[var(--color-secondary)] leading-relaxed">{s.contenido}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 p-6 bg-[var(--color-surface-container-low)] rounded-2xl text-center">
          <p className="text-[var(--color-secondary)] text-sm">
            ¿Tienes dudas legales?{' '}
            <a href="mailto:legal@ethereal.com" className="text-[var(--color-primary)] font-bold hover:underline">
              Contáctanos en legal@ethereal.com
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}