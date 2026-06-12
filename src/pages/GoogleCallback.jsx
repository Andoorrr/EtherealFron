// src/pages/GoogleCallback.jsx
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

export default function GoogleCallback() {
  const [params] = useSearchParams();

  useEffect(() => {
    const token   = params.get('token');
    const destino = params.get('destino') ?? '/mi-cuenta';
    const error   = params.get('error');

    if (error || !token) {
      window.location.href = '/login?error=google';
      return;
    }

    localStorage.setItem('token', token);
    window.location.href = destino;
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-surface)]">
      <div className="text-center space-y-4">
        <Loader2 size={36} className="animate-spin text-[var(--color-primary)] mx-auto" />
        <p className="text-[var(--color-secondary)] font-medium">Iniciando sesión con Google...</p>
      </div>
    </div>
  );
}