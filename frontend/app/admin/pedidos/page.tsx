'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { FileDown, Package, CheckCircle, Truck, MapPin } from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import TrackingModal from '@/components/admin/TrackingModal';

interface Order {
  id: number;
  total: string;
  estadoPedido: string;
  direccionEnvio: string;
  fechaPedido: string;
  cliente?: {
    nombres: string;
    apellidos: string;
    email: string;
    telefono: string;
  };
  detalles: Array<{
    id: number;
    cantidad: number;
    subtotal: string;
    producto?: {
      nombre: string;
      raza?: { nombre: string };
    };
  }>;
}

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<number | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pedidos`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchOrders();
  }, [token, fetchOrders]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pedidos/export`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Ventas_Granja_Jara.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      alert('Error al exportar a Excel');
    } finally {
      setIsExporting(false);
    }
  };

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pedidos/${id}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ estado: newStatus }),
      });
      fetchOrders();
    } catch {
      alert('Error al actualizar estado');
    }
  };

  const handleTrackingSave = async (data: any) => {
    if (!trackingOrderId) return;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pedidos/${trackingOrderId}/seguimiento`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      alert('Ruta actualizada correctamente');
      fetchOrders();
    } else {
      throw new Error('Falló el rastreo');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center font-serif italic text-forest-900">
      Cargando bitácora de pedidos...
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-100 flex">
      <AdminSidebar />

      <main className="flex-1 p-8 sm:p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-10">
          <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white p-10 rounded-[3rem] shadow-sm border border-stone-200">
            <div className="space-y-1">
              <span className="text-sage-400 font-bold uppercase tracking-[0.3em] text-[10px]">Gestión Comercial</span>
              <h1 className="text-4xl font-serif text-forest-900 italic tracking-tighter">Historial de Ventas</h1>
              <p className="text-stone-400 font-light text-sm italic">Monitoreo y control de pedidos entrantes</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={handleExport}
                disabled={isExporting}
                className="bg-white border-2 border-forest-900 text-forest-900 px-6 py-3 rounded-2xl text-xs font-black tracking-widest flex items-center gap-3 hover:bg-forest-50 transition-all disabled:opacity-50 shadow-sm"
              >
                <FileDown size={18} />
                {isExporting ? 'PROCESANDO...' : 'EXPORTAR EXCEL'}
              </button>
              <div className="bg-forest-900 text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg">
                {orders.length} Órdenes
              </div>
            </div>
          </header>

          <div className="space-y-6">
            {orders.map((order: Order) => (
              <div key={order.id} className="bg-white rounded-[2.5rem] shadow-sm border border-stone-200 overflow-hidden group hover:border-yolk-500 transition-all duration-500">
                <div className="p-10 flex flex-col xl:flex-row justify-between gap-12">
                  {/* Info Cliente */}
                  <div className="flex-1 space-y-6">
                    <div className="flex items-center gap-6">
                      <span className="text-3xl font-serif font-black text-forest-900 italic">#{order.id}</span>
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
                        order.estadoPedido === 'PAGADO' ? 'bg-green-50 text-green-700 border border-green-100' :
                        order.estadoPedido === 'ENVIADO' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                        'bg-yolk-50 text-yolk-700 border border-yolk-100'
                      }`}>
                        {order.estadoPedido.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div className="space-y-1">
                        <p className="font-black text-stone-300 uppercase text-[9px] tracking-[0.3em]">Comprador</p>
                        <p className="text-xl font-serif text-forest-800 font-bold">{order.cliente?.nombres} {order.cliente?.apellidos}</p>
                        <p className="text-sm text-stone-500 font-medium">{order.cliente?.email} <br /> {order.cliente?.telefono}</p>
                      </div>

                      <div className="space-y-1">
                        <p className="font-black text-stone-300 uppercase text-[9px] tracking-[0.3em]">Lugar de Entrega</p>
                        <p className="text-sm text-stone-600 font-medium leading-relaxed italic">&quot;{order.direccionEnvio}&quot;</p>
                      </div>
                    </div>
                  </div>

                  {/* Detalles de productos */}
                  <div className="flex-1 bg-stone-50/50 p-8 rounded-[2rem] border border-stone-100 space-y-6">
                    <p className="font-black text-stone-400 uppercase text-[9px] tracking-[0.3em] flex items-center gap-2">
                       <Package size={14} /> Contenido de la Cosecha
                    </p>
                    <div className="space-y-4">
                      {order.detalles.map((det) => (
                        <div key={det.id} className="flex justify-between items-center text-sm border-b border-stone-100 pb-3 last:border-0 last:pb-0">
                          <div className="flex flex-col">
                             <span className="text-forest-900 font-bold text-base">{det.producto?.nombre}</span>
                             <span className="text-[10px] text-stone-400 uppercase font-bold tracking-tighter">{det.producto?.raza?.nombre}</span>
                          </div>
                          <div className="flex items-center gap-6">
                             <span className="text-stone-400 font-medium">x{det.cantidad}</span>
                             <span className="font-serif text-forest-900 font-bold text-lg">S/ {parseFloat(det.subtotal).toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="pt-6 border-t border-stone-200 flex justify-between items-end">
                      <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Total Recaudado</span>
                      <span className="text-3xl font-serif font-black text-forest-900 text-terracotta italic">S/ {parseFloat(order.total).toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex xl:flex-col justify-center gap-4 min-w-[200px]">
                    <button
                      onClick={() => updateStatus(order.id, 'PAGADO')}
                      className="flex-1 px-6 py-4 bg-white border-2 border-green-600 text-green-600 rounded-2xl font-black text-[10px] tracking-widest uppercase hover:bg-green-600 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      <CheckCircle size={16} /> Confirmar Pago
                    </button>
                    <button
                      onClick={() => updateStatus(order.id, 'ENVIADO')}
                      className="flex-1 px-6 py-4 bg-white border-2 border-blue-600 text-blue-700 rounded-2xl font-black text-[10px] tracking-widest uppercase hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      <Truck size={16} /> Marcar Envío
                    </button>
                    <button
                      onClick={() => setTrackingOrderId(order.id)}
                      className="flex-1 px-6 py-4 bg-blue-50 text-blue-600 rounded-2xl font-black text-[10px] tracking-widest uppercase hover:bg-blue-100 transition-all flex items-center justify-center gap-2 border border-blue-100"
                    >
                      <MapPin size={16} /> Actualizar Ruta
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {orders.length === 0 && (
              <div className="text-center py-32 bg-white rounded-[3rem] shadow-sm border-2 border-dashed border-stone-200 flex flex-col items-center gap-6">
                <div className="w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center text-4xl">📋</div>
                <div className="space-y-1">
                   <p className="font-serif text-2xl text-stone-800 italic">No hay órdenes por procesar</p>
                   <p className="text-stone-400 text-sm font-light">Las nuevas ventas aparecerán aquí automáticamente</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <TrackingModal
        isOpen={trackingOrderId !== null}
        onClose={() => setTrackingOrderId(null)}
        onSave={handleTrackingSave}
      />
    </div>
  );
}
