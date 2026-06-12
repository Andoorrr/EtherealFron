// src/components/MiNegocio.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Building2, Filter, Plus, ChevronRight,
  Loader2, Eye, EyeOff, Trash2, MapPin,
  Users, Tag, ImageIcon, Edit3, Clock, Settings,
  Save, DollarSign, X, Check, Send, AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { miNegocioAPI } from '../api/negocios';
import { reservasDelNegocioAPI } from '../api/reservas';
import { misLocalesAPI } from '../api/locales';
import api from '../api/axios';

const EMOJI_CAT = {
  cancha: '⚽', salon: '💇', spa: '🧖',
  consultorio: '🏥', estudio: '🎨', otro: '🏪',
  casa: '🏠', departamento: '🏢', hostal: '🏩', hotel: '🏨',
  local: '🏪', oficina: '💼', edificio: '🏗️',
};

const HOSPEDAJE_CATS = ['casa','departamento','habitacion','hostal','hotel','cabaña'];
const LOCAL_CATS     = ['local','estudio','oficina','edificio','almacen','consultorio'];

function inferirTipo(local) {
  if (local.tipoAlquiler) return local.tipoAlquiler;
  const cat = (local.categoria || '').toLowerCase();
  if (HOSPEDAJE_CATS.includes(cat)) return 'hospedaje';
  if (LOCAL_CATS.includes(cat))     return 'local';
  return 'servicio';
}

const PRECIO_SUFIJO = { hospedaje: '/noche', local: '/mes', servicio: '/hora' };

// ── Stats Grid ─────────────────────────────────────────────────
function StatsGrid({ negocio, stats, locales }) {
  const ingresosMes = (stats.confirmadas + stats.completadas) * (negocio?.precioPorSlot || 50);
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="md:col-span-2 bg-[var(--color-primary-container)] p-8 rounded-2xl relative overflow-hidden group shadow-[var(--shadow-editorial)]">
        <div className="relative z-10">
          <p className="text-[var(--color-primary)] font-medium mb-1 opacity-80 uppercase tracking-widest text-[10px]">Total Portfolio</p>
          <h3 className="text-4xl font-extrabold text-[var(--color-primary)]">
            {negocio.nombre} <span className="text-lg font-normal opacity-70 capitalize">{negocio.categoria}</span>
          </h3>
          <p className="text-sm text-[var(--color-primary)]/70 mt-2">{locales.filter(l => l.activo).length} local(es) activo(s)</p>
        </div>
        <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-700">
          <Building2 size={160} />
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-[var(--color-secondary-container)] p-8 rounded-2xl shadow-[var(--shadow-editorial)]">
        <p className="text-[var(--color-secondary)] font-medium mb-1 opacity-80 uppercase tracking-widest text-[10px]">Ocupación</p>
        <h3 className="text-3xl font-extrabold text-[var(--color-secondary)]">{stats.ocupacion}%</h3>
        <div className="mt-4 h-1 w-full bg-[var(--color-secondary)]/10 rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${stats.ocupacion}%` }}
            transition={{ duration: 1 }} className="h-full bg-[var(--color-secondary)]" />
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-[var(--color-tertiary-container)] p-8 rounded-2xl shadow-[var(--shadow-editorial)]">
        <p className="text-[var(--color-tertiary)] font-medium mb-1 opacity-80 uppercase tracking-widest text-[10px]">Ingresos est.</p>
        <h3 className="text-3xl font-extrabold text-[var(--color-tertiary)]">S/{ingresosMes.toLocaleString('es-PE')}</h3>
        <p className="text-[10px] text-[var(--color-tertiary)] mt-2 font-bold uppercase tracking-widest bg-white/30 w-fit px-2 py-1 rounded-full">
          {stats.total} reservas
        </p>
      </motion.div>
    </div>
  );
}

// ── Modal CONFIGURAR negocio ────────────────────────────────────
function ModalConfigurarNegocio({ negocio, onCerrar, onSolicitudEnviada }) {
  const tienePendiente = negocio.cambiosPendientes?.estado === 'pendiente';

  const [form, setForm] = useState({
    nombre:      negocio.nombre      ?? '',
    descripcion: negocio.descripcion ?? '',
    telefono:    negocio.telefono    ?? '',
  });
  const [enviando, setEnviando] = useState(false);
  const [enviado,  setEnviado]  = useState(false);
  const [error,    setError]    = useState('');

  const handleTelefono = (e) => {
    const val = e.target.value.replace(/[^0-9+\s\-()]/g, '');
    setForm(p => ({ ...p, telefono: val }));
    setError('');
  };

  const enviar = async () => {
    setError('');
    if (!form.nombre.trim()) { setError('El nombre no puede estar vacío.'); return; }
    if (form.telefono && form.telefono.replace(/\D/g, '').length < 7) {
      setError('El teléfono debe tener al menos 7 dígitos.'); return;
    }
    const sinCambios =
      form.nombre === negocio.nombre &&
      form.descripcion === negocio.descripcion &&
      form.telefono === negocio.telefono;
    if (sinCambios) { setError('No hay cambios que guardar.'); return; }

    setEnviando(true);
    try {
      await api.post('/negocios/panel/solicitar-cambio', form);
      setEnviado(true);
      onSolicitudEnviada();
    } catch(e) {
      setError(e.response?.data?.mensaje || 'Error al enviar. Intenta de nuevo.');
    } finally { setEnviando(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={onCerrar}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl" onClick={e => e.stopPropagation()}>

        {/* Solicitud ya enviada en esta sesión */}
        {enviado ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-[var(--color-primary-container)] rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={28} className="text-[var(--color-primary)]" />
            </div>
            <h3 className="text-xl font-bold text-[var(--color-on-surface)] mb-2">¡Solicitud enviada!</h3>
            <p className="text-sm text-[var(--color-secondary)] mb-6">
              El administrador revisará tus cambios y los aplicará en 24-48 horas. Recibirás una notificación con el resultado.
            </p>
            <button onClick={onCerrar} className="px-8 py-3 bg-[var(--color-primary)] text-white rounded-full text-sm font-bold hover:opacity-90">
              Entendido
            </button>
          </div>

        /* Ya hay solicitud pendiente */
        ) : tienePendiente ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock size={28} className="text-amber-600" />
            </div>
            <h3 className="text-xl font-bold text-[var(--color-on-surface)] mb-2">Solicitud en revisión</h3>
            <p className="text-sm text-[var(--color-secondary)] mb-4">
              Ya tienes una solicitud de cambio pendiente enviada el{' '}
              <strong>{new Date(negocio.cambiosPendientes.fechaSolicitud).toLocaleDateString('es-PE')}</strong>.
            </p>
            <div className="bg-[var(--color-surface-container-low)] rounded-2xl p-4 text-left mb-6 space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] mb-2">Cambios solicitados</p>
              {negocio.cambiosPendientes.datos?.nombre !== negocio.nombre && (
                <p className="text-sm"><span className="font-bold">Nombre:</span> {negocio.cambiosPendientes.datos?.nombre}</p>
              )}
              {negocio.cambiosPendientes.datos?.descripcion !== negocio.descripcion && (
                <p className="text-sm"><span className="font-bold">Descripción:</span> actualizada</p>
              )}
              {negocio.cambiosPendientes.datos?.telefono !== negocio.telefono && (
                <p className="text-sm"><span className="font-bold">Teléfono:</span> {negocio.cambiosPendientes.datos?.telefono}</p>
              )}
            </div>
            <button onClick={onCerrar} className="px-8 py-3 border border-[var(--color-outline-variant)] rounded-full text-sm font-semibold text-[var(--color-secondary)] hover:bg-gray-50">
              Cerrar
            </button>
          </div>

        /* Formulario normal */
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[var(--color-primary-container)] rounded-xl flex items-center justify-center">
                  <Settings size={18} className="text-[var(--color-primary)]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[var(--color-on-surface)]">Configurar negocio</h3>
                  <p className="text-xs text-[var(--color-secondary)]">Los cambios requieren aprobación del administrador</p>
                </div>
              </div>
              <button onClick={onCerrar} className="p-2 hover:bg-gray-100 rounded-full"><X size={18} className="text-[var(--color-secondary)]" /></button>
            </div>

            <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl mb-6">
              <AlertCircle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 leading-relaxed">
                Los cambios no se aplican de inmediato. El equipo de Ethereal los revisará y aprobará en 24-48 horas.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Nombre del negocio</label>
                <input type="text" value={form.nombre}
                  onChange={e => { setForm(p => ({ ...p, nombre: e.target.value })); setError(''); }}
                  className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Descripción</label>
                <textarea value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))}
                  rows={3} placeholder="Describe tu negocio..."
                  className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 resize-none" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Teléfono de contacto</label>
                <input type="tel" value={form.telefono} onChange={handleTelefono}
                  placeholder="999 888 777" maxLength={15}
                  className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
                <p className="text-[10px] text-[var(--color-secondary)] mt-1 px-1">Solo números y el símbolo +</p>
              </div>
            </div>

            {error && <p className="text-xs text-red-500 font-semibold mt-4 flex items-center gap-1"><AlertCircle size={13} /> {error}</p>}

            <div className="flex gap-3 mt-6">
              <button onClick={onCerrar} className="flex-1 py-3 border border-[var(--color-outline-variant)] rounded-full text-sm font-semibold text-[var(--color-secondary)] hover:bg-gray-50">
                Cancelar
              </button>
              <button onClick={enviar} disabled={enviando}
                className="flex-1 py-3 bg-[var(--color-primary)] text-white rounded-full text-sm font-bold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2">
                {enviando ? <><Loader2 size={14} className="animate-spin" /> Enviando...</> : <><Send size={14} /> Solicitar cambios</>}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

// ── Modal EDITAR local ──────────────────────────────────────────
function ModalEditarLocal({ local, onCerrar, onGuardado }) {
  const [form, setForm] = useState({
    nombre:      local.nombre      ?? '',
    descripcion: local.descripcion ?? '',
    precio:      local.precio      ?? 0,
    capacidad:   local.capacidad   ?? 1,
    servicios:   local.servicios?.join(', ') ?? '',
  });
  const [imagenes, setImagenes] = useState(local.imagenes ?? []);
  const [subiendo, setSubiendo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [exito,     setExito]     = useState(false);
  const [error,     setError]     = useState('');

  const subirImagen = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubiendo(true);
    try {
      const formData = new FormData();
      formData.append('imagen', file);
      const { data } = await api.post('/upload', formData);
      setImagenes(prev => [...prev, data.url]);
    } catch { setError('Error al subir imagen.'); }
    finally { setSubiendo(false); }
  };

  const eliminarImagen = (url) => {
    setImagenes(prev => prev.filter(i => i !== url));
  };

  const guardar = async () => {
    setError('');
    if (!form.nombre.trim()) { setError('El nombre no puede estar vacío.'); return; }
    if (Number(form.precio) < 0) { setError('El precio no puede ser negativo.'); return; }

    setGuardando(true);
    try {
      const payload = {
        nombre:      form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        precio:      Number(form.precio),
        capacidad:   Number(form.capacidad),
        servicios:   form.servicios.split(',').map(s => s.trim()).filter(Boolean),
        imagenes,
      };
      await api.put(`/locales/${local._id}`, payload);
      setExito(true);
      setTimeout(() => { onGuardado({ ...local, ...payload }); onCerrar(); }, 1200);
    } catch(e) { setError('Error al guardar. Intenta de nuevo.'); }
    finally { setGuardando(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={onCerrar}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>

        {exito ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-[var(--color-primary-container)] rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={28} className="text-[var(--color-primary)]" />
            </div>
            <h3 className="text-xl font-bold text-[var(--color-on-surface)]">¡Local actualizado!</h3>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[var(--color-primary-container)] rounded-xl flex items-center justify-center">
                  <Edit3 size={18} className="text-[var(--color-primary)]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[var(--color-on-surface)]">Editar local</h3>
                  <p className="text-xs text-[var(--color-secondary)] truncate max-w-[200px]">{local.nombre}</p>
                </div>
              </div>
              <button onClick={onCerrar} className="p-2 hover:bg-gray-100 rounded-full">
                <X size={18} className="text-[var(--color-secondary)]" />
              </button>
            </div>

            <div className="space-y-5">
              {/* Imágenes */}
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">
                  Imágenes
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {imagenes.map((url, i) => (
                    <div key={i} className="relative group w-20 h-20">
                      <img src={url} alt="" className="w-full h-full object-cover rounded-xl" />
                      <button onClick={() => eliminarImagen(url)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                  <label className={`w-20 h-20 flex flex-col items-center justify-center border-2 border-dashed border-[var(--color-outline-variant)] rounded-xl cursor-pointer hover:border-[var(--color-primary)] transition-colors ${subiendo ? 'opacity-50' : ''}`}>
                    {subiendo
                      ? <Loader2 size={18} className="animate-spin text-[var(--color-primary)]" />
                      : <><Plus size={18} className="text-[var(--color-secondary)]" /><span className="text-[10px] text-[var(--color-secondary)] mt-1">Agregar</span></>
                    }
                    <input type="file" accept="image/*" className="hidden" onChange={subirImagen} disabled={subiendo} />
                  </label>
                </div>
                <p className="text-[10px] text-[var(--color-secondary)] px-1">Pasa el cursor sobre una imagen para eliminarla</p>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Nombre</label>
                <input type="text" value={form.nombre} onChange={e => { setForm(p => ({ ...p, nombre: e.target.value })); setError(''); }}
                  className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Descripción</label>
                <textarea value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))}
                  rows={3} placeholder="Describe este espacio..."
                  className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Precio (S/)</label>
                  <input type="number" min="0" value={form.precio} onChange={e => setForm(p => ({ ...p, precio: e.target.value }))}
                    className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Capacidad</label>
                  <input type="number" min="1" value={form.capacidad} onChange={e => setForm(p => ({ ...p, capacidad: e.target.value }))}
                    className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-secondary)] block mb-2">Servicios incluidos</label>
                <input type="text" value={form.servicios} onChange={e => setForm(p => ({ ...p, servicios: e.target.value }))}
                  placeholder="WiFi, Estacionamiento, Vestuarios..."
                  className="w-full border border-[var(--color-outline-variant)] rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
                <p className="text-[10px] text-[var(--color-secondary)] mt-1 px-1">Separa los servicios con comas</p>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-500 font-semibold mt-4 flex items-center gap-1">
                <AlertCircle size={13} /> {error}
              </p>
            )}

            <div className="flex gap-3 mt-6">
              <button onClick={onCerrar}
                className="flex-1 py-3 border border-[var(--color-outline-variant)] rounded-full text-sm font-semibold text-[var(--color-secondary)] hover:bg-gray-50">
                Cancelar
              </button>
              <button onClick={guardar} disabled={guardando || subiendo}
                className="flex-1 py-3 bg-[var(--color-primary)] text-white rounded-full text-sm font-bold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2">
                {guardando ? <><Loader2 size={14} className="animate-spin" /> Guardando...</> : <><Save size={14} /> Guardar cambios</>}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

// ── Local Card ─────────────────────────────────────────────────
function LocalCard({ local, index, onToggle, onDelete, onEditar }) {
  const imagen = local.imagenes?.[0] ?? null;
  const tipo   = inferirTipo(local);
  const sufijo = PRECIO_SUFIJO[tipo] ?? '/hora';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.08 }}
      className={`bg-[var(--color-surface-container-lowest)] rounded-3xl overflow-hidden shadow-[var(--shadow-editorial)] border border-[var(--color-outline-variant)] group transition-all duration-300 hover:-translate-y-1 ${!local.activo ? 'opacity-60' : ''}`}>
      {/* Imagen */}
      <div className="h-52 relative overflow-hidden bg-gradient-to-br from-[var(--color-primary-container)] via-[var(--color-secondary-container)] to-[var(--color-tertiary-container)]">
        {imagen ? (
          <motion.img src={imagen} alt={local.nombre}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[5rem] opacity-20 select-none">
            {EMOJI_CAT[local.categoria] ?? '🏪'}
          </div>
        )}
        <div className={`absolute top-4 left-4 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1.5 uppercase ${
          local.activo ? 'bg-white/90 text-[var(--color-primary)]' : 'bg-gray-900/60 text-white'
        }`}>
          <div className={`w-1.5 h-1.5 rounded-full ${local.activo ? 'bg-[var(--color-primary)] animate-pulse' : 'bg-gray-400'}`} />
          {local.activo ? 'Publicado' : 'Oculto'}
        </div>
        <div className="absolute bottom-4 left-4">
          <span className="px-3 py-1 bg-[var(--color-primary)] text-white rounded-full text-xs font-bold shadow">
            S/{local.precio} {sufijo}
          </span>
        </div>
        {local.imagenes?.length > 0 && (
          <div className="absolute bottom-4 right-4 flex items-center gap-1 bg-black/50 text-white px-2 py-1 rounded-full text-[10px] font-bold">
            <ImageIcon size={10} /> {local.imagenes.length}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <div className="min-w-0 flex-1">
            <h4 className="text-lg font-bold text-[var(--color-on-surface)] truncate">{local.nombre}</h4>
            {local.direccion && (
              <p className="text-xs text-[var(--color-secondary)] flex items-center gap-1 mt-0.5">
                <MapPin size={11} /> {local.direccion}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="px-2 py-1 bg-[var(--color-surface-container-low)] rounded-full text-[10px] font-bold text-[var(--color-secondary)] capitalize">
            {local.categoria}
          </span>
          <span className="px-2 py-1 bg-[var(--color-surface-container-low)] rounded-full text-[10px] font-bold text-[var(--color-secondary)] flex items-center gap-1">
            <Users size={10} /> {local.capacidad} persona(s)
          </span>
          {local.servicios?.slice(0, 2).map(s => (
            <span key={s} className="px-2 py-1 bg-[var(--color-primary-container)] rounded-full text-[10px] font-bold text-[var(--color-primary)]">{s}</span>
          ))}
          {local.servicios?.length > 2 && (
            <span className="px-2 py-1 bg-[var(--color-surface-container-low)] rounded-full text-[10px] font-bold text-[var(--color-secondary)]">
              +{local.servicios.length - 2} más
            </span>
          )}
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-2 pt-4 border-t border-[var(--color-outline-variant)]">
          <button onClick={() => onToggle(local._id, local.activo)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all flex-1 justify-center ${
              local.activo
                ? 'bg-[var(--color-surface-container-low)] text-[var(--color-secondary)] hover:bg-orange-50 hover:text-orange-600'
                : 'bg-[var(--color-primary-container)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white'
            }`}>
            {local.activo ? <><EyeOff size={13} /> Ocultar</> : <><Eye size={13} /> Publicar</>}
          </button>
          {/* Botón editar */}
          <button onClick={() => onEditar(local)}
            className="p-2 rounded-full text-[var(--color-secondary)] hover:bg-[var(--color-primary-container)] hover:text-[var(--color-primary)] transition-all"
            title="Editar local">
            <Edit3 size={16} />
          </button>
          <button onClick={() => onDelete(local._id)}
            className="p-2 rounded-full text-[var(--color-secondary)] hover:bg-red-50 hover:text-red-500 transition-all">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── Card agregar nuevo ─────────────────────────────────────────
function AgregarCard({ navigate }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.4 }}
      onClick={() => navigate('/panel/nueva-reserva')}
      className="border-2 border-dashed border-[var(--color-outline-variant)]/50 rounded-3xl flex flex-col items-center justify-center p-8 bg-[var(--color-surface)]/50 group hover:bg-[var(--color-surface-container-low)] hover:border-[var(--color-primary)]/40 transition-all duration-300 cursor-pointer min-h-[380px]">
      <div className="w-20 h-20 bg-[var(--color-surface-container-lowest)] rounded-full flex items-center justify-center mb-6 shadow-[var(--shadow-editorial)] group-hover:scale-110 group-hover:bg-[var(--color-primary)] transition-all duration-300 border border-[var(--color-outline-variant)]">
        <Plus size={32} className="text-[var(--color-primary)] group-hover:text-white transition-colors" />
      </div>
      <h4 className="text-xl font-bold text-[var(--color-on-surface)] mb-2">Agregar local</h4>
      <p className="text-[var(--color-secondary)]/60 text-center max-w-xs text-sm leading-relaxed">
        Publica un nuevo espacio en alquiler y aparecerá en Descubrir.
      </p>
    </motion.div>
  );
}

// ── Componente principal ──────────────────────────────────────
export default function MiNegocio() {
  const navigate = useNavigate();
  const [negocio, setNegocio]           = useState(null);
  const [reservas, setReservas]         = useState([]);
  const [locales, setLocales]           = useState([]);
  const [cargando, setCargando]         = useState(true);
  const [modalConfigurar, setModalConfigurar] = useState(false);
  const [localEditando, setLocalEditando]     = useState(null);

  const cargar = async () => {
    setCargando(true);
    try {
      const [n, r, l] = await Promise.all([miNegocioAPI(), reservasDelNegocioAPI(), misLocalesAPI()]);
      setNegocio(n); setReservas(r); setLocales(l);
    } catch (err) { console.error(err); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);

  const handleToggle = async (id, activo) => {
    try {
      if (activo) {
        await api.patch(`/locales/${id}/desactivar`);
        setLocales(prev => prev.map(l => l._id === id ? { ...l, activo: false } : l));
      } else {
        await api.put(`/locales/${id}`, { activo: true });
        setLocales(prev => prev.map(l => l._id === id ? { ...l, activo: true } : l));
      }
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este local? Esta acción no se puede deshacer.')) return;
    try {
      await api.delete(`/locales/${id}`);
      setLocales(prev => prev.filter(l => l._id !== id));
    } catch (err) { console.error(err); }
  };

  const handleLocalGuardado = (updated) => {
    setLocales(prev => prev.map(l => l._id === updated._id ? updated : l));
    setLocalEditando(null);
  };

  const stats = {
    total:       reservas.length,
    confirmadas: reservas.filter(r => r.estado === 'confirmada').length,
    completadas: reservas.filter(r => r.estado === 'completada').length,
    canceladas:  reservas.filter(r => r.estado === 'cancelada').length,
    ocupacion:   reservas.length > 0
      ? Math.round(((reservas.filter(r => r.estado === 'confirmada').length +
                     reservas.filter(r => r.estado === 'completada').length) / reservas.length) * 100)
      : 0,
  };

  if (cargando) return (
    <div className="flex items-center justify-center py-32">
      <Loader2 size={36} className="animate-spin text-[var(--color-primary)]" />
    </div>
  );

  if (!negocio) return (
    <div className="text-center py-32 text-[var(--color-secondary)]">
      <Building2 size={48} className="mx-auto mb-4 opacity-20" />
      <p className="font-medium text-lg">No tienes un negocio registrado.</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6 pt-4">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-6xl font-extrabold tracking-tighter text-[var(--color-on-surface)] mb-4">
            Portfolio <span className="text-[var(--color-primary)] italic font-normal">Overview</span>
          </h1>
          <p className="text-lg text-[var(--color-secondary)] leading-relaxed font-medium opacity-70">
            {locales.length === 0
              ? 'Aún no has publicado ningún local. ¡Agrega uno!'
              : `${locales.filter(l => l.activo).length} de ${locales.length} local(es) publicados en Descubrir.`}
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex gap-4 flex-shrink-0">
          <button onClick={cargar}
            className="bg-[var(--color-surface-container-lowest)] text-[var(--color-on-surface)] px-6 py-3 rounded-full font-bold shadow-[var(--shadow-editorial)] flex items-center gap-2 hover:-translate-y-0.5 transition-transform border border-[var(--color-outline-variant)]">
            <Filter size={18} /> Actualizar
          </button>
          <button onClick={() => setModalConfigurar(true)}
            className="bg-[var(--color-surface-container-lowest)] text-[var(--color-on-surface)] px-6 py-3 rounded-full font-bold shadow-[var(--shadow-editorial)] flex items-center gap-2 hover:-translate-y-0.5 transition-transform border border-[var(--color-outline-variant)]">
            <Settings size={18} /> Configurar
          </button>
          <button onClick={() => navigate('/panel/nueva-reserva')}
            className="bg-[var(--color-primary)] text-white px-8 py-3 rounded-full font-bold shadow-lg flex items-center gap-2 hover:opacity-90 transition-opacity">
            <Plus size={20} /> Nuevo local
          </button>
        </motion.div>
      </div>

      <StatsGrid negocio={negocio} stats={stats} locales={locales} />

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[var(--color-on-surface)]">
          Mis locales en alquiler
          <span className="ml-3 px-3 py-1 bg-[var(--color-primary-container)] text-[var(--color-primary)] rounded-full text-sm font-bold">
            {locales.length}
          </span>
        </h2>
        {locales.length > 0 && (
          <p className="text-sm text-[var(--color-secondary)]">
            {locales.filter(l => l.activo).length} publicados · {locales.filter(l => !l.activo).length} ocultos
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 pb-20">
        <AnimatePresence mode="popLayout">
          {locales.map((local, i) => (
            <LocalCard key={local._id} local={local} index={i}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onEditar={setLocalEditando} />
          ))}
          <AgregarCard navigate={navigate} />
        </AnimatePresence>
      </div>

      {/* Modales */}
      {modalConfigurar && (
        <ModalConfigurarNegocio
          negocio={negocio}
          onCerrar={() => setModalConfigurar(false)}
          onSolicitudEnviada={cargar}
        />
      )}
      {localEditando && (
        <ModalEditarLocal local={localEditando} onCerrar={() => setLocalEditando(null)} onGuardado={handleLocalGuardado} />
      )}
    </div>
  );
}