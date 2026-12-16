'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

interface StatsChartsProps {
  chartData: any[];
  topProducts: any[];
}

const COLORS = ['#264d32', '#FFB200', '#E2725B', '#4a8d61', '#3b744d'];

export default function StatsCharts({ chartData, topProducts }: StatsChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-slide-up">
      {/* Gráfico de Ventas */}
      <div className="bg-white p-10 rounded-[3rem] shadow-organic border border-stone-100 space-y-6">
        <div className="flex justify-between items-center border-b border-stone-50 pb-4">
          <h3 className="text-2xl font-serif text-forest-900 italic">Evolución de Ventas</h3>
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Últimos 7 días</span>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{fill: '#a8a29e', fontSize: 10, fontWeight: 'bold'}}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{fill: '#a8a29e', fontSize: 10, fontWeight: 'bold'}}
              />
              <Tooltip
                contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', fontFamily: 'inherit'}}
                itemStyle={{color: '#264d32', fontWeight: 'bold'}}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#264d32"
                strokeWidth={4}
                dot={{r: 6, fill: '#FFB200', strokeWidth: 3, stroke: '#fff'}}
                activeDot={{r: 8}}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Productos */}
      <div className="bg-white p-10 rounded-[3rem] shadow-organic border border-stone-100 space-y-6">
        <div className="flex justify-between items-center border-b border-stone-50 pb-4">
          <h3 className="text-2xl font-serif text-forest-900 italic">Productos Más Vendidos</h3>
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Favoritos</span>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topProducts} layout="vertical" margin={{ left: 30, right: 30 }}>
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                axisLine={false}
                tickLine={false}
                tick={{fill: '#264d32', fontSize: 10, fontWeight: 'bold'}}
                width={120}
              />
              <Tooltip cursor={{fill: 'transparent'}} />
              <Bar dataKey="quantity" radius={[0, 10, 10, 0]} barSize={30}>
                {topProducts.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
