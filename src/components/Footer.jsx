// src/components/Footer.jsx
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[var(--color-surface-container-low)] border-t border-[var(--color-outline-variant)] py-12 px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-10">

        {/* Marca */}
        <div className="max-w-xs">
          <p className="text-xl font-extrabold tracking-tighter text-[var(--color-primary)] mb-2">
            Ethereal Concierge
          </p>
          <p className="text-[var(--color-secondary)] text-sm leading-relaxed">
            © {new Date().getFullYear()} Ethereal Concierge. Todos los derechos reservados.
          </p>
        </div>

        {/* Links */}
        <div className="flex gap-16">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] mb-4">
              Plataforma
            </p>
            <ul className="space-y-3">
              <li>
                <Link to="/privacidad"
                  className="text-sm text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors">
                  Política de privacidad
                </Link>
              </li>
              <li>
                <Link to="/terminos"
                  className="text-sm text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors">
                  Términos de servicio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] mb-4">
              Soporte
            </p>
            <ul className="space-y-3">
              <li>
                <Link to="/ayuda"
                  className="text-sm text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors">
                  Centro de ayuda
                </Link>
              </li>
              <li>
                <Link to="/contacto"
                  className="text-sm text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors">
                  Contáctanos
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}