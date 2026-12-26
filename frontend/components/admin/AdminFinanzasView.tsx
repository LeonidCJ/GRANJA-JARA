'use client';

import { useId, useMemo, useState } from 'react';
import {
  ShoppingBag,
  Receipt,
  TrendingUp,
  Trash2,
  Save,
  X,
  AlertCircle,
} from 'lucide-react';
import { adminCreateLedgerEntry, adminDeleteLedgerEntry } from '@/lib/supabase';
import {
  formatPEN,
  getPeruDateIso,
  getPeruTodayIso,
  type LedgerEntryRecord,
  type LedgerType,
} from '@/lib/types';

interface AdminFinanzasViewProps {
  ledger: LedgerEntryRecord[];
  onRefresh: () => Promise<void>;
}

type FinanceTab = 'ventas' | 'compras' | 'gastos';

function isCompraEntry(e: LedgerEntryRecord): boolean {
  if (e.entry_type !== 'gasto') return false;
  const text = e.concept.toLowerCase();
  return (
    text.includes('compra') ||
    text.includes('alimento') ||
    text.includes('insumo') ||
    text.includes('vacuna')
  );
}

function matchesFinanceTab(e: LedgerEntryRecord, tab: FinanceTab): boolean {
  if (tab === 'ventas') return e.entry_type === 'venta';
  if (tab === 'compras') return isCompraEntry(e);
  return e.entry_type === 'gasto';
}

export default function AdminFinanzasView({ ledger, onRefresh }: AdminFinanzasViewProps) {
  const baseId = useId();
  const [tab, setTab] = useState<FinanceTab>('ventas');
  const [formOpen, setFormOpen] = useState(false);
  const [entryType, setEntryType] = useState<LedgerType>('venta');
  const [concept, setConcept] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('YAPE');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const todayIso = getPeruTodayIso();

  // Totales de hoy (reconciliados con la pestaña activa y hora Perú)
  const { ventasHoy, gastosHoy, comprasHoy, filtered, last7Days } = useMemo(() => {
    let ventas = 0;
    let gastos = 0;
    let compras = 0;
    const filteredList: LedgerEntryRecord[] = [];
    const totalsByDate = new Map<string, number>();

    for (const e of ledger) {
      const val = Number(e.amount);
      if (e.entry_date === todayIso) {
        if (e.entry_type === 'venta') ventas += val;
        if (e.entry_type === 'gasto') {
          gastos += val;
          if (isCompraEntry(e)) compras += val;
        }
      }
      if (matchesFinanceTab(e, tab)) {
        filteredList.push(e);
        totalsByDate.set(e.entry_date, (totalsByDate.get(e.entry_date) ?? 0) + val);
      }
    }

    const days: Array<{ iso: string; label: string; total: number }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86_400_000);
      const iso = getPeruDateIso(d);
      const label = d
        .toLocaleDateString('es-PE', { timeZone: 'America/Lima', weekday: 'narrow' })
        .toUpperCase();
      days.push({ iso, label, total: totalsByDate.get(iso) ?? 0 });
    }
    const max = Math.max(...days.map((d) => d.total), 1);

    return {
      ventasHoy: ventas,
      gastosHoy: gastos,
      comprasHoy: compras,
      filtered: filteredList,
      last7Days: days.map((d) => ({
        ...d,
        scale: d.total === 0 ? 0.12 : Math.max(0.22, d.total / max),
      })),
    };
  }, [ledger, tab, todayIso]);

  const openQuickForm = (type: LedgerType, presetPrefix = '') => {
    setEntryType(type);
    setErrorMsg(null);
    setConcept((prev) => {
      if (presetPrefix) return prev.trim() === '' || prev.startsWith('Compra de alimento') ? presetPrefix : prev;
      return prev.startsWith('Compra de alimento') ? '' : prev;
    });
    setFormOpen(true);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!concept.trim() || Number.isNaN(numeric) || numeric <= 0) {
      setErrorMsg('Completa un concepto y un monto válido mayor a S/ 0.00.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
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
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos guardar el movimiento. Intenta nuevamente.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    setErrorMsg(null);
    try {
      await adminDeleteLedgerEntry(id);
      setConfirmDeleteId(null);
      await onRefresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos eliminar el movimiento. Intenta nuevamente.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const metricLabel =
    tab === 'ventas'
      ? 'Ventas de hoy'
      : tab === 'compras'
      ? 'Compras de hoy'
      : 'Gastos de hoy';
  const metricAmount =
    tab === 'ventas' ? ventasHoy : tab === 'compras' ? comprasHoy : gastosHoy;

  return (
    <div className="space-y-5">
      {/* Selector segmentado compacto + subtítulo */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-stone-500">
          Ventas aprobadas, compras de alimento/vacunas y gastos diarios (hora Perú).
        </p>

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
              onClick={() => {
                setTab(t.id);
                setConfirmDeleteId(null);
              }}
              className={`min-h-[38px] px-4 rounded-xl text-xs sm:text-sm font-bold transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer ${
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

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm font-semibold text-red-800 flex items-start gap-2"
        >
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tablet/Laptop (md-lg): resumen + formulario lado a lado arriba e historial ancho abajo.
          PC (xl+): 5 columnas izquierda + 7 columnas historial a la derecha */}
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
                Neto hoy: {formatPEN(ventasHoy - gastosHoy)}
              </span>
            </div>

            {/* Gráfico de barras de 7 días con scaleY en GPU (sin reflow de height) */}
            <div className="pt-3 border-t border-stone-100 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-stone-400 font-semibold">
                <span>Últimos 7 días</span>
                <span>
                  {tab === 'ventas'
                    ? 'Ingresos'
                    : tab === 'compras'
                    ? 'Compras'
                    : 'Todos los gastos'}
                </span>
              </div>
              <div
                aria-label="Resumen últimos 7 días"
                className="grid grid-cols-7 gap-2 pt-1"
              >
                {last7Days.map((day, idx) => (
                  <div key={day.iso} className="flex flex-col items-center gap-1.5">
                    <div className="w-full max-w-[26px] h-16 flex items-end">
                      <div
                        title={`${day.iso}: ${formatPEN(day.total)}`}
                        style={{ transform: `scaleY(${day.scale})` }}
                        className={`w-full h-full origin-bottom rounded-t-md transition-[transform,background-color] duration-200 ease-out ${
                          idx === last7Days.length - 1
                            ? 'bg-forest-900'
                            : day.total > 0
                            ? 'bg-forest-700/75'
                            : 'bg-forest-100'
                        }`}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-stone-400">{day.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Registrar movimiento — 3 accesos rápidos */}
            <div className="space-y-2.5 pt-3 border-t border-stone-100">
              <p className="text-xs font-bold text-forest-900">Registrar movimiento</p>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => openQuickForm('gasto', 'Compra de alimento: ')}
                  className="rounded-2xl bg-forest-50 hover:bg-forest-100 border border-forest-100 p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
                >
                  <span className="w-9 h-9 rounded-xl bg-forest-900 text-yolk-500 flex items-center justify-center">
                    <ShoppingBag size={16} />
                  </span>
                  <span className="text-xs font-bold text-forest-900">Compra</span>
                </button>

                <button
                  type="button"
                  onClick={() => openQuickForm('gasto', '')}
                  className="rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-100 p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
                >
                  <span className="w-9 h-9 rounded-xl bg-sky-700 text-white flex items-center justify-center">
                    <Receipt size={16} />
                  </span>
                  <span className="text-xs font-bold text-sky-900">Gasto</span>
                </button>

                <button
                  type="button"
                  onClick={() => openQuickForm('venta', '')}
                  className="rounded-2xl bg-yolk-500/20 hover:bg-yolk-500/30 border border-yolk-500/30 p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.97]"
                >
                  <span className="w-9 h-9 rounded-xl bg-yolk-500 text-forest-900 flex items-center justify-center">
                    <TrendingUp size={16} />
                  </span>
                  <span className="text-xs font-bold text-forest-900">Venta</span>
                </button>
              </div>
            </div>
          </div>

          {/* Formulario rápido con etiquetas accesibles */}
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
                className="md:hidden w-8 h-8 rounded-full bg-cream-100 flex items-center justify-center text-stone-500 cursor-pointer active:scale-95 transition-transform"
              >
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEntryType('venta');
                  if (concept.startsWith('Compra de alimento')) setConcept('');
                }}
                className={`min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer transition-[transform,background-color,color] duration-150 active:scale-[0.97] ${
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
                className={`min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer transition-[transform,background-color,color] duration-150 active:scale-[0.97] ${
                  entryType === 'gasto'
                    ? 'bg-red-700 text-white border-red-700'
                    : 'bg-cream-100 text-stone-700 border-stone-200'
                }`}
              >
                Compra / Gasto (-)
              </button>
            </div>

            <div className="space-y-1">
              <label htmlFor={`${baseId}-concept`} className="block text-xs font-bold text-forest-900">
                Concepto
              </label>
              <input
                id={`${baseId}-concept`}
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
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label htmlFor={`${baseId}-amount`} className="block text-xs font-bold text-forest-900">
                  Monto (S/)
                </label>
                <input
                  id={`${baseId}-amount`}
                  type="number"
                  step="0.10"
                  min="0.10"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm font-mono outline-none focus:border-forest-900 focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor={`${baseId}-method`} className="block text-xs font-bold text-forest-900">
                  Medio de pago
                </label>
                <select
                  id={`${baseId}-method`}
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
                >
                  <option value="YAPE">Yape</option>
                  <option value="EFECTIVO">Efectivo</option>
                  <option value="TRANSFERENCIA">Transferencia</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[44px] bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.98]"
            >
              <Save size={15} className="text-yolk-500" />
              <span>{saving ? 'Guardando...' : 'Guardar movimiento'}</span>
            </button>
          </form>
        </div>

        {/* Columna derecha: Historial con confirmación de borrado en 2 pasos */}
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
                const confirming = confirmDeleteId === entry.id;
                const isDeleting = deletingId === entry.id;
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
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-mono text-sm font-bold tabular-nums ${
                          isSale ? 'text-forest-800' : 'text-red-700'
                        }`}
                      >
                        {isSale ? '+' : '-'} {formatPEN(entry.amount)}
                      </span>

                      {confirming ? (
                        <div className="inline-flex items-center gap-1 bg-red-50 border border-red-200 rounded-xl px-2 py-1">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleConfirmDelete(entry.id)}
                            className="px-2 py-0.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold cursor-pointer active:scale-95 transition-transform"
                          >
                            {isDeleting ? '...' : 'Borrar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1.5 py-0.5 rounded-lg text-stone-600 hover:bg-white text-[11px] font-semibold cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(entry.id)}
                          aria-label={`Eliminar ${entry.concept}`}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer transition-[transform,color,background-color] duration-150 active:scale-95"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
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
