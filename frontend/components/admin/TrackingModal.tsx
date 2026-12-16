'use client';

import { useState } from 'react';
import { X, Save, Truck, Package, CheckCircle, MapPin } from 'lucide-react';

interface TrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}

export default function TrackingModal({ isOpen, onClose, onSave }: TrackingModalProps) {
  const [form, setForm] = useState({
    titulo: '',
    descripcion: '',
    ubicacion: '',
    icono: 'package',
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(form);
      setForm({ titulo: '', descripcion: '', ubicacion: '', icono: 'package' });
      onClose();
    } catch {
      alert('Error al guardar hito');
    } finally {
      setLoading(false);
    }
  };

  const icons = [
    { id: 'package', icon: Package, label: 'Empaque' },
    { id: 'truck', icon: Truck, label: 'Viaje' },
    { id: 'map', icon: MapPin, label: 'Ubicación' },
    { id: 'check', icon: CheckCircle, label: 'Entrega' },
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-forest-950/40 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <header className="bg-blue-600 p-8 text-white flex justify-between items-center">
           <div>
             <h2 className="text-2xl font-serif italic">Hito de Rastreo</h2>
             <p className="text-blue-200 text-[10px] uppercase tracking-widest font-bold">Actualizar Ruta del Pedido</p>
           </div>
           <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all">
             <X size={20} />
           </button>
        </header>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
           <div className="space-y-6">
              <div className="space-y-2">
                 <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Título del Evento</label>
                 <input
                  required
                  placeholder="Ej: Pedido en ruta hacia Lima"
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-blue-500 outline-none transition-all text-sm font-bold"
                  value={form.titulo}
                  onChange={e => setForm({...form, titulo: e.target.value})}
                 />
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Descripción (Opcional)</label>
                 <textarea
                  placeholder="Detalles adicionales para el cliente..."
                  className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-blue-500 outline-none transition-all text-sm font-medium italic"
                  rows={2}
                  value={form.descripcion}
                  onChange={e => setForm({...form, descripcion: e.target.value})}
                 />
              </div>

              <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1">Ubicación</label>
                    <input
                      placeholder="Ej: Agencia Sur"
                      className="w-full bg-stone-50 border-2 border-stone-100 p-4 rounded-2xl focus:border-blue-500 outline-none transition-all text-sm font-bold"
                      value={form.ubicacion}
                      onChange={e => setForm({...form, ubicacion: e.target.value})}
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-stone-300 uppercase tracking-widest ml-1 text-center block">Icono</label>
                    <div className="flex justify-between gap-2">
                       {icons.map(i => (
                         <button
                           type="button"
                           key={i.id}
                           onClick={() => setForm({...form, icono: i.id})}
                           className={`p-3 rounded-xl border-2 transition-all ${form.icono === i.id ? 'bg-blue-600 border-blue-600 text-white' : 'bg-stone-50 border-stone-100 text-stone-300'}`}
                         >
                            <i.icon size={18} />
                         </button>
                       ))}
                    </div>
                 </div>
              </div>
           </div>

           <button
             type="submit"
             disabled={loading}
             className="w-full bg-blue-600 text-white font-black py-5 rounded-2xl shadow-xl hover:bg-blue-700 transition-all transform active:scale-95 flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
           >
             {loading ? 'Procesando...' : (
               <>
                 <Save size={18} /> Guardar Actualización
               </>
             )}
           </button>
        </form>
      </div>
    </div>
  );
}
