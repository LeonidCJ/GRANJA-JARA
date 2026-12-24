'use client';

import { useState } from 'react';
import { PlusCircle, MinusCircle, Trash2, Save } from 'lucide-react';
import { adminCreateLedgerEntry, adminDeleteLedgerEntry } from '@/lib/supabase';
import { formatPEN, type LedgerEntryRecord, type LedgerType } from '@/lib/types';

interface AdminFinanzasViewProps {
  ledger: LedgerEntryRecord[];
  onRefresh: () => Promise<void>;
}

export default function AdminFinanzasView({ ledger, onRefresh }: AdminFinanzasViewProps) {
  const [entryType, setEntryType] = useState<LedgerType>('venta');
  const [concept, setConcept] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('YAPE');
  const [filter, setFilter] = useState<'todos' | LedgerType>('todos');
  const [saving, setSaving] = useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);
  const ventasHoy = ledger
    .filter((e) => e.entry_type === 'venta' && e.entry_date === todayIso)
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const gastosHoy = ledger
    .filter((e) => e.entry_type === 'gasto' && e.entry_date === todayIso)
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const saldoNeto = ventasHoy - gastosHoy;

  const filtered = ledger.filter((e) => (filter === 'todos' ? true : e.entry_type === filter));

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!concept.trim() || Number.isNaN(numeric) || numeric <= 0) return;
    setSaving(true);
    try {
      await adminCreateLedgerEntry({
        entry_type: entryType,
        concept,
        payment_method: paymentMethod,
        amount: numeric,
      });
      setConcept('');
      setAmount('');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await adminDeleteLedgerEntry(id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest-900">
          Ventas y gastos
        </h1>
        <p className="text-xs sm:text-sm text-stone-600">
          Control diario de ingresos y compras de alimento, vacunas o insumos.
        </p>
      </div>

      {/* 3 tarjetas resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white rounded-2xl border border-stone-200/90 p-5 shadow-2xs">
          <p className="text-xs text-stone-500 font-semibold">Ventas hoy</p>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-forest-900 tabular-nums mt-1">
            {formatPEN(ventasHoy)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200/90 p-5 shadow-2xs">
          <p className="text-xs text-stone-500 font-semibold">Gastos hoy</p>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-red-700 tabular-nums mt-1">
            {formatPEN(gastosHoy)}
          </p>
        </div>
        <div className="bg-forest-50 rounded-2xl border border-forest-200 p-5 shadow-2xs">
          <p className="text-xs text-forest-800 font-semibold">Saldo neto hoy</p>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-forest-900 tabular-nums mt-1">
            {formatPEN(saldoNeto)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Formulario registrar movimiento */}
        <form
          onSubmit={handleAdd}
          className="lg:col-span-5 bg-white rounded-3xl border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-4"
        >
          <h2 className="font-serif text-xl font-bold text-forest-900">Registrar movimiento</h2>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setEntryType('venta')}
              className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                entryType === 'venta'
                  ? 'bg-forest-900 text-white border-forest-900'
                  : 'bg-cream-100 text-forest-900 border-stone-200'
              }`}
            >
              <PlusCircle size={16} className={entryType === 'venta' ? 'text-yolk-500' : ''} />
              <span>Venta</span>
            </button>
            <button
              type="button"
              onClick={() => setEntryType('gasto')}
              className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                entryType === 'gasto'
                  ? 'bg-red-700 text-white border-red-700'
                  : 'bg-cream-100 text-stone-700 border-stone-200'
              }`}
            >
              <MinusCircle size={16} />
              <span>Compra / Gasto</span>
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
                : 'Ej: Alimento especial (4 sacos) o vacunas'
            }
            className="w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              step="0.10"
              min="0.10"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="S/ 0.00"
              className="w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2.5 rounded-xl text-sm font-mono outline-none focus:border-forest-900 focus:bg-white"
            />
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full min-h-[44px] bg-cream-100 border border-stone-200 px-3 py-2.5 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
            >
              <option value="YAPE">Yape</option>
              <option value="EFECTIVO">Efectivo</option>
              <option value="TRANSFERENCIA">Transferencia</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-sheen w-full min-h-[46px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save size={16} className="text-yolk-500" />
            <span>{saving ? 'Guardando...' : 'Guardar movimiento'}</span>
          </button>
        </form>

        {/* Historial */}
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex bg-white p-1 rounded-xl border border-stone-200 gap-1">
            {(
              [
                { id: 'todos', label: 'Todos' },
                { id: 'venta', label: 'Ventas' },
                { id: 'gasto', label: 'Gastos' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  filter === tab.id
                    ? 'bg-forest-900 text-white'
                    : 'text-stone-600 hover:text-forest-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
              No hay movimientos registrados todavía.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((entry) => {
                const isSale = entry.entry_type === 'venta';
                return (
                  <div
                    key={entry.id}
                    className="bg-white rounded-2xl border border-stone-200/90 px-4 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-forest-900 truncate">{entry.concept}</p>
                      <p className="text-xs text-stone-500">
                        {isSale ? 'Venta' : 'Gasto'} · {entry.payment_method} · {entry.entry_date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-mono text-sm sm:text-base font-bold tabular-nums ${
                          isSale ? 'text-forest-800' : 'text-red-700'
                        }`}
                      >
                        {isSale ? '+' : '-'} {formatPEN(entry.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(entry.id)}
                        aria-label={`Eliminar movimiento ${entry.concept}`}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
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
