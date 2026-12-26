'use client';

import { useEffect, useId, useState } from 'react';
import {
  Save,
  Minus,
  Plus,
  CreditCard,
  CheckCircle2,
  Pencil,
  X,
  AlertCircle,
} from 'lucide-react';
import { adminUpdateBusinessSettings, adminUpdateProduct } from '@/lib/supabase';
import type { EstadoDisponibilidad } from '@/data/productos';
import { formatPEN, type BusinessSettings, type DbProduct } from '@/lib/types';

interface AdminCatalogoViewProps {
  products: DbProduct[];
  settings: BusinessSettings | null;
  onRefresh: () => Promise<void>;
}

interface ProductDraft {
  priceText: string;
  stock: number;
  disponibilidad: EstadoDisponibilidad;
}

type CatalogSectionTab = 'productos' | 'rapido' | 'cobros';

export default function AdminCatalogoView({
  products,
  settings,
  onRefresh,
}: AdminCatalogoViewProps) {
  const baseId = useId();
  const [sectionTab, setSectionTab] = useState<CatalogSectionTab>('productos');
  const [catFilter, setCatFilter] = useState<'TODOS' | 'POLLOS' | 'HUEVOS' | 'SERVICIOS'>('TODOS');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, ProductDraft>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [settingsDraft, setSettingsDraft] = useState<Partial<BusinessSettings>>({});
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedSettings, setSavedSettings] = useState(false);

  const yapeNumber = settingsDraft.yape_number ?? settings?.yape_number ?? '+51 928 311 309';
  const yapeHolder = settingsDraft.yape_holder ?? settings?.yape_holder ?? 'Granja Jara';
  const bankName = settingsDraft.bank_name ?? settings?.bank_name ?? 'BCP';
  const bankAccount = settingsDraft.bank_account ?? settings?.bank_account ?? '';
  const bankCci = settingsDraft.bank_cci ?? settings?.bank_cci ?? '';
  const bankHolder = settingsDraft.bank_holder ?? settings?.bank_holder ?? 'Granja Jara';

  const editingProduct = editingId ? products.find((p) => p.id === editingId) ?? null : null;

  useEffect(() => {
    if (!editingId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditingId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editingId]);

  const getProductDraft = (p: DbProduct): ProductDraft =>
    drafts[p.id] ?? {
      priceText: p.precio_referencial !== null ? String(p.precio_referencial) : '',
      stock: p.stock_cantidad,
      disponibilidad: p.disponibilidad,
    };

  const filtered = products.filter((p) =>
    catFilter === 'TODOS' ? true : p.categoria === catFilter
  );

  const handleSaveProduct = async (product: DbProduct) => {
    const d = getProductDraft(product);
    const parsedPrice = d.priceText.trim() === '' ? null : Number(d.priceText);
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      setErrorMsg('Ingresa un precio válido mayor o igual a 0, o déjalo vacío para «A cotizar».');
      return;
    }

    setSavingId(product.id);
    setErrorMsg(null);
    try {
      await adminUpdateProduct(product.id, {
        precio_referencial: parsedPrice,
        stock_cantidad: Math.max(0, d.stock),
        disponibilidad: d.disponibilidad,
      });
      setDrafts((prev) => {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      });
      setSavedId(product.id);
      setEditingId(null);
      window.setTimeout(() => setSavedId(null), 2200);
      await onRefresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : `No pudimos guardar los cambios de ${product.nombre}. Intenta nuevamente.`
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSavedSettings(false);
    setErrorMsg(null);
    try {
      await adminUpdateBusinessSettings({
        yape_number: yapeNumber.trim(),
        yape_holder: yapeHolder.trim(),
        bank_name: bankName.trim(),
        bank_account: bankAccount.trim(),
        bank_cci: bankCci.trim(),
        bank_holder: bankHolder.trim(),
      });
      setSettingsDraft({});
      setSavedSettings(true);
      window.setTimeout(() => setSavedSettings(false), 2400);
      await onRefresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos guardar los datos de cobro. Revisa tu conexión e intenta de nuevo.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 3 pestañas enfocadas + filtros de categoría alineados en escritorio */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="grid grid-cols-3 sm:inline-grid sm:grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-stone-200/80 shadow-2xs w-full sm:w-auto">
          {(
            [
              { id: 'productos', label: `Productos (${products.length})` },
              { id: 'rapido', label: 'Precios y stock' },
              { id: 'cobros', label: 'Cuentas de cobro' },
            ] as Array<{ id: CatalogSectionTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSectionTab(tab.id);
                setErrorMsg(null);
              }}
              className={`min-h-[38px] px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-[transform,background-color,color] duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                sectionTab === tab.id
                  ? 'bg-forest-900 text-white shadow-2xs'
                  : 'text-stone-600 hover:bg-cream-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {sectionTab === 'productos' && (
          <div className="flex flex-wrap gap-2">
            {(['TODOS', 'POLLOS', 'HUEVOS', 'SERVICIOS'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-[transform,background-color,color,border-color] duration-150 active:scale-[0.97] ${
                  catFilter === cat
                    ? 'bg-forest-900 text-white border-forest-900'
                    : 'bg-white text-stone-600 border-stone-200 hover:border-forest-300'
                }`}
              >
                {cat === 'TODOS'
                  ? 'Todos'
                  : cat === 'POLLOS'
                  ? 'Pollos'
                  : cat === 'HUEVOS'
                  ? 'Huevos'
                  : 'Servicios'}
              </button>
            ))}
          </div>
        )}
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

      {/* ====================================================
          SUBPESTAÑA 1: TARJETAS DE PRODUCTOS (ALTURA UNIFORME)
      ==================================================== */}
      {sectionTab === 'productos' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((product) => {
            const isSaved = savedId === product.id;

            return (
              <div
                key={product.id}
                className="bg-white rounded-[22px] border border-stone-200/90 hover:border-forest-300/80 shadow-2xs p-4 space-y-2.5 transition-[border-color,box-shadow] duration-150 min-w-0"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-cream-100 border border-stone-200 shrink-0">
                    {product.imagen && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.imagen}
                        alt={product.nombre}
                        className={`w-full h-full object-cover ${product.object_position}`}
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-serif text-base font-bold text-forest-900 truncate">
                          {product.nombre}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          {product.categoria_etiqueta} · por {product.unidad_medida}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(product.id);
                          setErrorMsg(null);
                        }}
                        aria-label={`Editar ${product.nombre}`}
                        className="w-8 h-8 rounded-full bg-forest-50 hover:bg-forest-100 text-forest-900 flex items-center justify-center shrink-0 cursor-pointer transition-[transform,background-color] duration-150 active:scale-95"
                      >
                        <Pencil size={14} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="font-serif text-lg font-bold text-forest-900 tabular-nums">
                        {product.precio_referencial !== null
                          ? formatPEN(product.precio_referencial)
                          : 'A cotizar'}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          product.disponibilidad === 'AGOTADO'
                            ? 'bg-red-50 text-red-700'
                            : product.stock_cantidad <= 5
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-forest-50 text-forest-900'
                        }`}
                      >
                        {product.disponibilidad === 'AGOTADO'
                          ? 'Agotado'
                          : `Stock: ${product.stock_cantidad}`}
                      </span>
                    </div>
                  </div>
                </div>

                {isSaved && (
                  <p className="text-xs font-bold text-forest-800 flex items-center gap-1 pt-1 border-t border-stone-100">
                    <CheckCircle2 size={14} />
                    <span>Guardado en la tienda pública</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ====================================================
          SUBPESTAÑA 2: AJUSTE RÁPIDO DE PRECIOS Y STOCK
      ==================================================== */}
      {sectionTab === 'rapido' && (
        <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold text-forest-900">
              Ajuste rápido de precios y stock
            </h2>
            <span className="text-xs text-stone-400">
              Deja el precio vacío para mostrar «A cotizar»
            </span>
          </div>

          <div className="hidden sm:grid sm:grid-cols-[minmax(0,1fr)_128px_92px_104px] gap-3 pb-2 border-b border-stone-200 text-[11px] font-bold uppercase tracking-wider text-stone-400">
            <span>Producto</span>
            <span>Precio (S/)</span>
            <span className="text-center">Stock</span>
            <span className="text-right">Acción</span>
          </div>

          <div className="divide-y divide-stone-100">
            {products.map((product) => {
              const d = getProductDraft(product);
              const isSaving = savingId === product.id;
              const isSaved = savedId === product.id;
              return (
                <div
                  key={product.id}
                  className="py-3 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_128px_92px_104px] items-center gap-2.5 sm:gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-forest-900 truncate">
                      {product.nombre}
                    </p>
                    <p className="text-[11px] text-stone-400 truncate">
                      {product.categoria_etiqueta} · por {product.unidad_medida}
                    </p>
                  </div>
                  <div className="grid grid-cols-[1fr_84px_auto] sm:contents gap-2 items-center">
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.50"
                      min="0"
                      aria-label={`Precio en soles de ${product.nombre}`}
                      placeholder="Cotizar"
                      value={d.priceText}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [product.id]: { ...d, priceText: e.target.value },
                        }))
                      }
                      className="w-full min-h-[38px] bg-cream-100 border border-stone-200 px-2.5 py-1 rounded-xl text-xs font-mono font-bold text-forest-900 outline-none focus:border-forest-900 focus:bg-white"
                    />
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      aria-label={`Stock de ${product.nombre}`}
                      value={d.stock}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [product.id]: {
                            ...d,
                            stock: Math.max(0, Number(e.target.value) || 0),
                          },
                        }))
                      }
                      className="w-full min-h-[38px] bg-cream-100 border border-stone-200 px-2.5 py-1 rounded-xl text-xs font-mono font-bold text-center text-forest-900 outline-none focus:border-forest-900 focus:bg-white"
                    />
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleSaveProduct(product)}
                      className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold cursor-pointer transition-[transform,background-color,color] duration-150 active:scale-[0.97] whitespace-nowrap ${
                        isSaved
                          ? 'bg-yolk-500 text-forest-900'
                          : 'bg-forest-900 hover:bg-forest-800 text-white'
                      }`}
                    >
                      {isSaving ? '...' : isSaved ? 'Listo' : 'Guardar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ====================================================
          SUBPESTAÑA 3: CUENTAS DE COBRO (YAPE / BANCO / CCI)
      ==================================================== */}
      {sectionTab === 'cobros' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-5 max-w-4xl"
        >
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-yolk-500/20 text-forest-900 flex items-center justify-center shrink-0">
              <CreditCard size={19} />
            </span>
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-forest-900">
                Datos de cobro (Yape y Transferencia)
              </h2>
              <p className="text-xs text-stone-500">
                Se muestran automáticamente a los clientes en la pantalla de Checkout y Pago.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label htmlFor={`${baseId}-yape-num`} className="block text-xs font-bold text-forest-900">
                Número de Yape
              </label>
              <input
                id={`${baseId}-yape-num`}
                type="tel"
                inputMode="tel"
                value={yapeNumber}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, yape_number: e.target.value }))
                }
                className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${baseId}-yape-holder`} className="block text-xs font-bold text-forest-900">
                Titular Yape
              </label>
              <input
                id={`${baseId}-yape-holder`}
                type="text"
                value={yapeHolder}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, yape_holder: e.target.value }))
                }
                className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${baseId}-bank-name`} className="block text-xs font-bold text-forest-900">
                Banco
              </label>
              <input
                id={`${baseId}-bank-name`}
                type="text"
                value={bankName}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, bank_name: e.target.value }))
                }
                placeholder="Ej: BCP / Interbank / BN"
                className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${baseId}-bank-acc`} className="block text-xs font-bold text-forest-900">
                N.º de cuenta bancaria
              </label>
              <input
                id={`${baseId}-bank-acc`}
                type="text"
                value={bankAccount}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, bank_account: e.target.value }))
                }
                placeholder="Ej: 191-09482731-0-45"
                className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm font-mono outline-none focus:border-forest-900 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${baseId}-bank-cci`} className="block text-xs font-bold text-forest-900">
                Código interbancario (CCI)
              </label>
              <input
                id={`${baseId}-bank-cci`}
                type="text"
                value={bankCci}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, bank_cci: e.target.value }))
                }
                placeholder="Ej: 002-191-009482731045-58"
                className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm font-mono outline-none focus:border-forest-900 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${baseId}-bank-holder`} className="block text-xs font-bold text-forest-900">
                Titular de cuenta
              </label>
              <input
                id={`${baseId}-bank-holder`}
                type="text"
                value={bankHolder}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, bank_holder: e.target.value }))
                }
                className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-stone-100">
            {savedSettings && (
              <span className="text-xs font-bold text-forest-800 inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} />
                <span>Guardado correctamente</span>
              </span>
            )}
            <button
              type="submit"
              disabled={savingSettings}
              className="min-h-[44px] px-6 rounded-2xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.98]"
            >
              <Save size={15} className="text-yolk-500" />
              <span>{savingSettings ? 'Guardando...' : 'Guardar datos de cobro'}</span>
            </button>
          </div>
        </form>
      )}

      {/* ====================================================
          MODAL COMPACTO DE EDICIÓN DE PRODUCTO (NO DESCUADRA EL GRID)
      ==================================================== */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${baseId}-modal-title`}
          onClick={() => setEditingId(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs p-4 flex items-center justify-center animate-backdrop-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-[26px] border border-stone-200 shadow-2xl p-5 sm:p-6 space-y-5 animate-popover"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-cream-100 border border-stone-200 shrink-0">
                  {editingProduct.imagen && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={editingProduct.imagen}
                      alt={editingProduct.nombre}
                      className={`w-full h-full object-cover ${editingProduct.object_position}`}
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <h3
                    id={`${baseId}-modal-title`}
                    className="font-serif text-lg font-bold text-forest-900 truncate"
                  >
                    {editingProduct.nombre}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {editingProduct.categoria_etiqueta} · por {editingProduct.unidad_medida}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                aria-label="Cerrar edición"
                className="w-9 h-9 rounded-full bg-cream-100 hover:bg-cream-200 text-stone-600 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
              >
                <X size={16} />
              </button>
            </div>

            {(() => {
              const d = getProductDraft(editingProduct);
              const isSaving = savingId === editingProduct.id;
              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label
                        htmlFor={`${baseId}-edit-price`}
                        className="block text-xs font-bold text-forest-900"
                      >
                        Precio (S/)
                      </label>
                      <input
                        id={`${baseId}-edit-price`}
                        type="number"
                        step="0.50"
                        min="0"
                        placeholder="Vacío = cotizar"
                        value={d.priceText}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [editingProduct.id]: { ...d, priceText: e.target.value },
                          }))
                        }
                        className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3 py-2 rounded-xl text-sm font-mono font-bold text-forest-900 outline-none focus:border-forest-900 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="block text-xs font-bold text-forest-900">Stock</span>
                      <div className="flex items-center justify-between bg-cream-100 border border-stone-200 rounded-xl px-1.5 py-1 min-h-[42px]">
                        <button
                          type="button"
                          onClick={() =>
                            setDrafts((prev) => ({
                              ...prev,
                              [editingProduct.id]: { ...d, stock: Math.max(0, d.stock - 1) },
                            }))
                          }
                          aria-label="Restar stock"
                          className="w-8 h-8 rounded-lg bg-white hover:bg-forest-50 flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="text-sm font-bold font-mono tabular-nums px-1">
                          {d.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDrafts((prev) => ({
                              ...prev,
                              [editingProduct.id]: { ...d, stock: d.stock + 1 },
                            }))
                          }
                          aria-label="Sumar stock"
                          className="w-8 h-8 rounded-lg bg-white hover:bg-forest-50 flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor={`${baseId}-edit-status`}
                      className="block text-xs font-bold text-forest-900"
                    >
                      Estado de disponibilidad
                    </label>
                    <select
                      id={`${baseId}-edit-status`}
                      value={d.disponibilidad}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [editingProduct.id]: {
                            ...d,
                            disponibilidad: e.target.value as EstadoDisponibilidad,
                          },
                        }))
                      }
                      className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3 py-2 rounded-xl text-sm font-semibold text-forest-900 outline-none focus:border-forest-900 focus:bg-white"
                    >
                      <option value="DISPONIBLE">Disponible</option>
                      <option value="BAJO_PEDIDO">Bajo pedido</option>
                      <option value="AGOTADO">Agotado</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="min-h-[44px] rounded-xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 text-xs font-bold cursor-pointer active:scale-[0.98] transition-transform"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleSaveProduct(editingProduct)}
                      className="min-h-[44px] rounded-xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform"
                    >
                      <Save size={14} className="text-yolk-500" />
                      <span>{isSaving ? 'Guardando...' : 'Guardar cambios'}</span>
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
