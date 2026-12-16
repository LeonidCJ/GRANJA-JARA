'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import StatsCharts from '@/components/admin/StatsCharts';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [statsData, setStatsData] = useState<any>(null);

  useEffect(() => {
    if (token) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/pedidos/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => setStatsData(data))
      .catch(err => console.error('Error fetching stats:', err));
    }
  }, [token]);

  const stats = [
    { label: 'Pedidos Totales', value: statsData?.chartData?.reduce((acc: any, curr: any) => acc + (curr.total > 0 ? 1 : 0), 0) || '0', icon: '🛒', color: 'bg-blue-50 text-blue-600' },
    { label: 'Ventas Semanales', value: `S/ ${statsData?.chartData?.reduce((acc: any, curr: any) => acc + curr.total, 0).toFixed(0) || '0'}`, icon: '📈', color: 'bg-green-50 text-green-600' },
    { label: 'Top Producto', value: statsData?.topProducts?.[0]?.name || '---', icon: '🏆', color: 'bg-orange-50 text-orange-600' },
  ];

  return (
    <div className="min-h-screen bg-stone-100 flex">
      {/* Nuevo Entorno de Gestión */}
      <AdminSidebar />

      <main className="flex-1 p-8 sm:p-12 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-12">
          <header className="flex justify-between items-end bg-white p-10 rounded-[3rem] shadow-sm border border-stone-200 relative overflow-hidden">
            <div className="relative z-10 space-y-2">
              <span className="text-sage-400 font-bold uppercase tracking-[0.4em] text-[10px]">Resumen Operativo</span>
              <h2 className="text-4xl font-serif text-forest-900 italic tracking-tighter">Bienvenido al Centro de Mando</h2>
              <p className="text-stone-400 font-light italic">Aquí inicia el control de Granja Jara</p>
            </div>
            <div className="text-6xl opacity-10 absolute right-10 top-1/2 -translate-y-1/2 select-none">📊</div>
          </header>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-stone-200 flex items-center justify-between group hover:border-yolk-500 transition-all">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-3xl font-serif font-bold text-forest-900 italic">{stat.value}</p>
                </div>
                <div className={`w-14 h-14 ${stat.color} rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform`}>
                  {stat.icon}
                </div>
              </div>
            ))}
          </div>

          {/* Gráficas de Inteligencia de Negocio */}
          <section className="space-y-8">
            <header className="flex justify-between items-end px-4">
              <div>
                <h3 className="text-2xl font-serif text-forest-900 italic tracking-tighter uppercase">Análisis de Crecimiento</h3>
                <div className="w-12 h-1 bg-yolk-500 mt-2"></div>
              </div>
            </header>
            {statsData ? (
              <StatsCharts chartData={statsData.chartData} topProducts={statsData.topProducts} />
            ) : (
              <div className="bg-white p-20 rounded-[3rem] text-center border border-stone-200 italic text-stone-400 shadow-sm">
                  Cargando inteligencia de datos...
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
