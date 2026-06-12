// src/components/Paginacion.jsx
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Paginacion({ pagina, total, porPagina, onChange }) {
  const totalPaginas = Math.ceil(total / porPagina);
  if (totalPaginas <= 1) return null;

  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1)
    .filter(n => n === 1 || n === totalPaginas || Math.abs(n - pagina) <= 1);

  return (
    <div className="flex items-center justify-between pt-6 border-t border-[var(--color-outline-variant)]">
      <p className="text-xs text-[var(--color-secondary)] font-medium">
        Mostrando {(pagina - 1) * porPagina + 1}–{Math.min(pagina * porPagina, total)} de {total}
      </p>
      <div className="flex items-center gap-2">
        <button onClick={() => onChange(pagina - 1)} disabled={pagina === 1}
          className="w-8 h-8 flex items-center justify-center rounded-full border border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] disabled:opacity-30 transition-all">
          <ChevronLeft size={14} />
        </button>

        {paginas.map((n, idx, arr) => (
          <span key={n} className="flex items-center gap-2">
            {idx > 0 && arr[idx - 1] !== n - 1 && (
              <span className="text-xs text-[var(--color-secondary)]">…</span>
            )}
            <button onClick={() => onChange(n)}
              className={`w-8 h-8 flex items-center justify-center rounded-full text-xs font-bold transition-all ${
                pagina === n
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)]'
              }`}>
              {n}
            </button>
          </span>
        ))}

        <button onClick={() => onChange(pagina + 1)} disabled={pagina === totalPaginas}
          className="w-8 h-8 flex items-center justify-center rounded-full border border-[var(--color-outline-variant)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] disabled:opacity-30 transition-all">
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}