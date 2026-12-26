'use client';

import { useMemo, useState } from 'react';
import {
  ShoppingBag,
  Receipt,
  TrendingUp,
  Trash2,
  Save,
  X,
} from 'lucide-react';
import { adminCreateLedgerEntry, adminDeleteLedgerEntry } from '@/lib/supabase';
import { formatPEN, type LedgerEntryRecord, type LedgerType } from '@/lib/types';

interface AdminFinanzasViewProps {
  ledger: LedgerEntryRecord[];
  onRefresh: () => Promise<void>;
}

type FinanceTab = 'ventas' | 'compras' | 'gastos';

export default function AdminFinanzasView({ ledger, onRefresh }: AdminFinanzasViewProps) {
  const [tab, setTab] = useState<FinanceTab>('ventas');
  const [formOpen, setFormOpen] = useState(false);
  const [entryType, setEntryType] = useState<LedgerType>('venta');
  const [concept, setConcept] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('YAPE');
  const [saving, setSaving] = useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);

  const ventasHoy = ledger
    .filter((e) => e.entry_type === 'venta' && e.entry_date === todayIso)
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const gastosHoy = ledger
    .filter((e) => e.entry_type === 'gasto' && e.entry_date === todayIso)
    .reduce((sum, e) => sum + Number(e.amount), 0);

  // Datos reales de los últimos 7 días para el gráfico de barras (estilo mockup)
  const last7Days = useMemo(() => {
    const days: Array<{ iso: string; label: string; total: number }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('es-PE', { weekday: 'narrow' }).toUpperCase();
      const total = ledger
        .filter((e) => e.entry_type === (tab === 'ventas' ? 'venta' : 'gasto') && e.entry_date === iso)
        .reduce((sum, e) => sum + Number(e.amount), 0);
      days.push({ iso, label, total });
    }
    const max = Math.max(...days.map((d) => d.total), 1);
    return days.map((d) => ({
      ...d,
      pct: d.total === 0 ? 12 : Math.max(20, Math.round((d.total / max) * 100)),
    }));
  }, [ledger, tab]);

  const filtered = ledger.filter((e) => {
    if (tab === 'ventas') return e.entry_type === 'venta';
    if (tab === 'compras') {
      return (
        e.entry_type === 'gasto' &&
        (e.concept.toLowerCase().includes('compra') ||
          e.concept.toLowerCase().includes('alimento') ||
          e.concept.toLowerCase().includes('insumo') ||
          e.concept.toLowerCase().includes('vacuna'))
      );
    }
    return e.entry_type === 'gasto';
  });

  const openQuickForm = (type: LedgerType, presetPrefix = '') => {
    setEntryType(type);
    if (presetPrefix && !concept) setConcept(presetPrefix);
    setFormOpen(true);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!concept.trim() || Number.isNaN(numeric) || numeric <= 0) return;
    setSaving(true);
    try {
      await adminCreateLedgerEntry({
        entry_type: entryType,
        concept: concept.trim(),
        payment_method: paymentMethod,
        amount: numeric,
      });
      setConcept('');
      setAmount('');
      setFormOpen(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await adminDeleteLedgerEntry(id);
    await onRefresh();
  };

  const metricLabel = tab === 'ventas' ? 'Ventas de hoy' : 'Gastos de hoy';
  const metricAmount = tab === 'ventas' ? ventasHoy : gastosHoy;

  return (
    <div className="space-y-5">
      {/* Encabezado + selector segmentado alineado en tablet/PC */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="hidden md:block">
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-forest-900 leading-tight">
            Finanzas
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Ventas aprobadas, compras de alimento/vacunas y gastos diarios de la granja.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-stone-200/80 shadow-2xs w-full md:w-auto md:min-w-[300px]">
          {(
            [
              { id: 'ventas', label: 'Ventas' },
              { id: 'compras', label: 'Compras' },
              { id: 'gastos', label: 'Gastos' },
            ] as Array<{ id: FinanceTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[38px] px-4 rounded-xl text-xs sm:text-sm font-bold transition-[background-color,color] duration-150 cursor-pointer ${
                tab === t.id
                  ? 'bg-forest-900 text-white shadow-2xs'
                  : 'text-stone-600 hover:bg-cream-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tablet/Laptop (md-lg): resumen + formulario lado a lado arriba e historial ancho abajo.
          PC (xl+): 5 columnas izquierda (sticky) + 7 columnas historial a la derecha */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-4 min-w-0">
          <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 space-y-4 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-stone-500">{metricLabel}</p>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-forest-900 tabular-nums mt-0.5 whitespace-nowrap">
                  {formatPEN(metricAmount)}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-forest-50 border border-forest-100 text-[11px] font-bold text-forest-800 shrink-0 tabular-nums">
                Neto: {formatPEN(ventasHoy - gastosHoy)}
              </span>
            </div>

            {/* Gráfico de barras de 7 días en fila propia (nunca choca con el monto) */}
            <div className="pt-3 border-t border-stone-100 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-stone-400 font-semibold">
                <span>Últimos 7 días</span>
                <span>{tab === 'ventas' ? 'Ingresos' : 'Egresos'}</span>
              </div>
              <div
                aria-label="Resumen últimos 7 días"
                className="grid grid-cols-7 gap-2 h-20 items-end pt-1"
              >
                {last7Days.map((day, idx) => (
                  <div
                    key={day.iso}
                    className="flex flex-col items-center gap-1 h-full justify-end"
                  >
                    <div
                      title={`${day.iso}: ${formatPEN(day.total)}`}
                      style={{ height: `${day.pct}%` }}
                      className={`w-full max-w-[26px] rounded-t-md transition-[height,background-color] duration-200 ${
                        idx === last7Days.length - 1
                          ? 'bg-forest-900'
                          : day.total > 0
                          ? 'bg-forest-700/75'
                          : 'bg-forest-100'
                      }`}
                    />
                    <span className="text-[10px] font-bold text-stone-400">{day.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Registrar movimiento — 3 bloques cuadrados */}
            <div className="space-y-2.5 pt-3 border-t border-stone-100">
              <p className="text-xs font-bold text-forest-900">Registrar movimiento</p>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => openQuickForm('gasto', 'Compra de alimento: ')}
                  className="rounded-2xl bg-forest-50 hover:bg-forest-100 border border-forest-100 p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-forest-900 text-yolk-500 flex items-center justify-center">
                    <ShoppingBag size={16} />
                  </span>
                  <span className="text-xs font-bold text-forest-900">Compra</span>
                </button>

                <button
                  type="button"
                  onClick={() => openQuickForm('gasto', '')}
                  className="rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-100 p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-sky-700 text-white flex items-center justify-center">
                    <Receipt size={16} />
                  </span>
                  <span className="text-xs font-bold text-sky-900">Gasto</span>
                </button>

                <button
                  type="button"
                  onClick={() => openQuickForm('venta', '')}
                  className="rounded-2xl bg-yolk-500/20 hover:bg-yolk-500/30 border border-yolk-500/30 p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-yolk-500 text-forest-900 flex items-center justify-center">
                    <TrendingUp size={16} />
                  </span>
                  <span className="text-xs font-bold text-forest-900">Venta</span>
                </button>
              </div>
            </div>
          </div>

          {/* Formulario rápido (siempre visible en tablet/PC; plegable en móvil) */}
          <form
            onSubmit={handleAdd}
            className={`bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 space-y-3.5 min-w-0 ${
              formOpen ? 'block' : 'hidden md:block'
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-forest-900">
                {entryType === 'venta' ? 'Nueva venta manual' : 'Nueva compra o gasto'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Cerrar formulario"
                className="md:hidden w-8 h-8 rounded-full bg-cream-100 flex items-center justify-center text-stone-500 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setEntryType('venta')}
                className={`min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                  entryType === 'venta'
                    ? 'bg-forest-900 text-white border-forest-900'
                    : 'bg-cream-100 text-forest-900 border-stone-200'
                }`}
              >
                Venta (+)
              </button>
              <button
                type="button"
                onClick={() => setEntryType('gasto')}
                className={`min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                  entryType === 'gasto'
                    ? 'bg-red-700 text-white border-red-700'
                    : 'bg-cream-100 text-stone-700 border-stone-200'
                }`}
              >
                Compra / Gasto (-)
              </button>
            </div>

            <input
              type="text"
              required
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              placeholder={
                entryType === 'venta'
                  ? 'Ej: 24 huevos fértiles Brahma'
                  : 'Ej: Compra de alimento especial (4 sacos)'
              }
              className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                step="0.10"
                min="0.10"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="S/ 0.00"
                className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm font-mono outline-none focus:border-forest-900 focus:bg-white"
              />
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
              >
                <option value="YAPE">Yape</option>
                <option value="EFECTIVO">Efectivo</option>
                <option value="TRANSFERENCIA">Transferencia</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-sheen w-full min-h-[44px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save size={15} className="text-yolk-500" />
              <span>{saving ? 'Guardando...' : 'Guardar movimiento'}</span>
            </button>
          </form>
        </div>

        {/* Columna derecha: Historial de movimientos */}
        <div className="xl:col-span-7 bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-3 min-w-0">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-forest-900">
              Historial de {tab}
            </h2>
            <span className="text-xs font-semibold text-stone-400">
              {filtered.length} {filtered.length === 1 ? 'registro' : 'registros'}
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="py-12 text-center text-xs sm:text-sm text-stone-500">
              No hay movimientos en esta pestaña todavía.
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {filtered.map((entry) => {
                const isSale = entry.entry_type === 'venta';
                return (
                  <div
                    key={entry.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-forest-900 truncate">
                        {entry.concept}
                      </p>
                      <p className="text-xs text-stone-400">
                        {entry.payment_method} · {entry.entry_date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`font-mono text-sm font-bold tabular-nums ${
                          isSale ? 'text-forest-800' : 'text-red-700'
                        }`}
                      >
                        {isSale ? '+' : '-'} {formatPEN(entry.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(entry.id)}
                        aria-label={`Eliminar ${entry.concept}`}
                        className="p-1.5 rounded-lg text-stone-300 hover:text-red-600 hover:bg-red-50 cursor-pointer transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
