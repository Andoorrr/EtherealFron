// src/pages/PoliticaPrivacidad.jsx
import { motion } from 'motion/react';
import { Shield } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const SECCIONES = [
  {
    titulo: '1. Información que recopilamos',
    contenido: `Recopilamos información que usted nos proporciona directamente al crear una cuenta, realizar una reserva o contactarnos. Esto incluye nombre completo, correo electrónico, número de teléfono y, en el caso de negocios, información comercial como RUC o DNI.

También recopilamos automáticamente cierta información cuando utiliza nuestra plataforma, como dirección IP, tipo de navegador, páginas visitadas y tiempo de uso.`,
  },
  {
    titulo: '2. Cómo usamos su información',
    contenido: `Utilizamos la información recopilada para procesar y gestionar sus reservas, enviarle confirmaciones y notificaciones relacionadas con su actividad, mejorar y personalizar su experiencia en la plataforma, cumplir con obligaciones legales y resolver disputas entre usuarios y negocios.

Nunca vendemos su información personal a terceros.`,
  },
  {
    titulo: '3. Compartición de información',
    contenido: `Compartimos información limitada con los negocios cuando usted realiza una reserva (nombre y datos de contacto necesarios para la prestación del servicio). También podemos compartir información con proveedores de servicios técnicos que nos ayudan a operar la plataforma, siempre bajo estrictos acuerdos de confidencialidad.`,
  },
  {
    titulo: '4. Seguridad de los datos',
    contenido: `Implementamos medidas de seguridad técnicas y organizativas para proteger su información personal contra acceso no autorizado, pérdida o alteración. Esto incluye cifrado SSL, almacenamiento seguro de contraseñas mediante hash y control de acceso a los datos.`,
  },
  {
    titulo: '5. Sus derechos',
    contenido: `Usted tiene derecho a acceder a su información personal, corregirla, solicitar su eliminación o exportarla. Puede ejercer estos derechos desde la sección "Mi Perfil" de su cuenta o contactándonos directamente en soporte@ethereal.com.`,
  },
  {
    titulo: '6. Cookies',
    contenido: `Utilizamos cookies esenciales para el funcionamiento de la plataforma (sesión de usuario, preferencias) y cookies analíticas para entender cómo se usa el servicio. No utilizamos cookies de publicidad de terceros.`,
  },
  {
    titulo: '7. Cambios a esta política',
    contenido: `Podemos actualizar esta política ocasionalmente. Le notificaremos mediante un aviso en la plataforma o por correo electrónico antes de que los cambios entren en vigor. El uso continuado de Ethereal después de los cambios implica su aceptación.`,
  },
];

export default function PoliticaPrivacidad() {
  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <Navbar />
      <main className="pt-32 pb-24 px-6 max-w-4xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-16">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary-container)] flex items-center justify-center">
              <Shield className="text-[var(--color-primary)] w-6 h-6" />
            </div>
            <span className="text-[var(--color-primary)] font-bold text-sm uppercase tracking-widest">Legal</span>
          </div>
          <h1 className="text-5xl font-extrabold tracking-tighter text-[var(--color-on-surface)] mb-4">
            Política de privacidad
          </h1>
          <p className="text-[var(--color-secondary)] text-lg">
            Última actualización: mayo 2026
          </p>
          <div className="mt-6 p-5 bg-[var(--color-primary-container)]/20 rounded-2xl border border-[var(--color-primary-container)]">
            <p className="text-[var(--color-secondary)] text-sm leading-relaxed">
              En <strong className="text-[var(--color-primary)]">Ethereal Concierge</strong> nos comprometemos a proteger su privacidad. Esta política describe cómo recopilamos, usamos y protegemos su información personal cuando utiliza nuestra plataforma.
            </p>
          </div>
        </motion.div>

        {/* Secciones */}
        <div className="space-y-10">
          {SECCIONES.map((s, i) => (
            <motion.div key={s.titulo}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <h2 className="text-xl font-bold text-[var(--color-on-surface)] mb-4 flex items-center gap-3">
                <span className="text-[var(--color-primary)] font-black text-sm">{String(i+1).padStart(2,'0')}</span>
                {s.titulo.replace(/^\d+\.\s/, '')}
              </h2>
              <div className="pl-8 border-l-2 border-[var(--color-outline-variant)]">
                {s.contenido.split('\n\n').map((p, j) => (
                  <p key={j} className="text-[var(--color-secondary)] leading-relaxed mb-3">{p}</p>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 p-6 bg-[var(--color-surface-container-low)] rounded-2xl text-center">
          <p className="text-[var(--color-secondary)] text-sm">
            ¿Tienes preguntas sobre esta política?{' '}
            <a href="mailto:soporte@ethereal.com" className="text-[var(--color-primary)] font-bold hover:underline">
              Escríbenos a soporte@ethereal.com
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}