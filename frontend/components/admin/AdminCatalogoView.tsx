'use client';

import { useState } from 'react';
import {
  Save,
  Minus,
  Plus,
  CreditCard,
  CheckCircle2,
  Pencil,
  X,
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

export default function AdminCatalogoView({
  products,
  settings,
  onRefresh,
}: AdminCatalogoViewProps) {
  const [sectionTab, setSectionTab] = useState<'productos' | 'precios_pagos'>('productos');
  const [catFilter, setCatFilter] = useState<'TODOS' | 'POLLOS' | 'HUEVOS' | 'SERVICIOS'>('TODOS');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, ProductDraft>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const [settingsDraft, setSettingsDraft] = useState<Partial<BusinessSettings>>({});
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedSettings, setSavedSettings] = useState(false);

  const yapeNumber = settingsDraft.yape_number ?? settings?.yape_number ?? '+51 928 311 309';
  const yapeHolder = settingsDraft.yape_holder ?? settings?.yape_holder ?? 'Granja Jara';
  const bankName = settingsDraft.bank_name ?? settings?.bank_name ?? 'BCP';
  const bankAccount = settingsDraft.bank_account ?? settings?.bank_account ?? '';
  const bankCci = settingsDraft.bank_cci ?? settings?.bank_cci ?? '';
  const bankHolder = settingsDraft.bank_holder ?? settings?.bank_holder ?? 'Granja Jara';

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
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) return;

    setSavingId(product.id);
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
      window.setTimeout(() => setSavedId(null), 1800);
      await onRefresh();
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSavedSettings(false);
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
      window.setTimeout(() => setSavedSettings(false), 2200);
      await onRefresh();
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="hidden md:block">
        <h1 className="font-serif text-2xl lg:text-3xl font-bold text-forest-900 leading-tight">
          Catálogo
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
          Edita precios, stock y datos de cobro Yape/transferencia en tiempo real.
        </p>
      </div>

      {/* Pestañas superiores + filtros de categoría alineados en escritorio */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:inline-grid sm:grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl border border-stone-200/80 shadow-2xs w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setSectionTab('productos')}
            className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-[background-color,color] duration-150 cursor-pointer whitespace-nowrap ${
              sectionTab === 'productos'
                ? 'bg-forest-900 text-white shadow-2xs'
                : 'text-stone-600 hover:bg-cream-100'
            }`}
          >
            Productos ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('precios_pagos')}
            className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-[background-color,color] duration-150 cursor-pointer whitespace-nowrap ${
              sectionTab === 'precios_pagos'
                ? 'bg-forest-900 text-white shadow-2xs'
                : 'text-stone-600 hover:bg-cream-100'
            }`}
          >
            Precios, Stock y Pagos
          </button>
        </div>

        {sectionTab === 'productos' && (
          <div className="flex flex-wrap gap-2">
            {(['TODOS', 'POLLOS', 'HUEVOS', 'SERVICIOS'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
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

      {sectionTab === 'productos' ? (
        <div className="space-y-4">
          {/* Tarjetas limpias: 1 col móvil, 2 col tablet/laptop, 3 col escritorio (xl+) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
            {filtered.map((product) => {
              const d = getProductDraft(product);
              const isEditing = editingId === product.id;
              const isSaving = savingId === product.id;
              const isSaved = savedId === product.id;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-[22px] border border-stone-200/90 hover:border-forest-300/80 shadow-2xs p-4 space-y-3.5 transition-[border-color,box-shadow] duration-150 min-w-0"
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
                          onClick={() => setEditingId(isEditing ? null : product.id)}
                          aria-label={isEditing ? 'Cerrar edición' : `Editar ${product.nombre}`}
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                            isEditing
                              ? 'bg-stone-100 text-stone-600'
                              : 'bg-forest-50 hover:bg-forest-100 text-forest-900'
                          }`}
                        >
                          {isEditing ? <X size={15} /> : <Pencil size={14} />}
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

                  {isSaved && !isEditing && (
                    <p className="text-xs font-bold text-forest-800 flex items-center gap-1">
                      <CheckCircle2 size={14} />
                      <span>Guardado y actualizado en la web pública</span>
                    </p>
                  )}

                  {/* Editor desplegable al tocar el lápiz (2 columnas cómodas para evitar compresión) */}
                  {isEditing && (
                    <div className="pt-3 border-t border-stone-100 space-y-3">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-stone-500 mb-1">
                            Precio S/
                          </label>
                          <input
                            type="number"
                            step="0.50"
                            min="0"
                            placeholder="Vacío = cotizar"
                            value={d.priceText}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [product.id]: { ...d, priceText: e.target.value },
                              }))
                            }
                            className="w-full min-h-[38px] bg-cream-100 border border-stone-200 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold text-forest-900 outline-none focus:border-forest-900 focus:bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-stone-500 mb-1">
                            Stock
                          </label>
                          <div className="flex items-center justify-between bg-cream-100 border border-stone-200 rounded-xl px-1.5 py-1 min-h-[38px]">
                            <button
                              type="button"
                              onClick={() =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [product.id]: { ...d, stock: Math.max(0, d.stock - 1) },
                                }))
                              }
                              aria-label="Restar stock"
                              className="w-7 h-7 rounded-lg bg-white hover:bg-forest-50 flex items-center justify-center cursor-pointer shrink-0"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="text-xs font-bold font-mono tabular-nums px-1">
                              {d.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [product.id]: { ...d, stock: d.stock + 1 },
                                }))
                              }
                              aria-label="Sumar stock"
                              className="w-7 h-7 rounded-lg bg-white hover:bg-forest-50 flex items-center justify-center cursor-pointer shrink-0"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>

                        <div className="col-span-2">
                          <label className="block text-[10px] font-bold uppercase text-stone-500 mb-1">
                            Estado de disponibilidad
                          </label>
                          <select
                            value={d.disponibilidad}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [product.id]: {
                                  ...d,
                                  disponibilidad: e.target.value as EstadoDisponibilidad,
                                },
                              }))
                            }
                            className="w-full min-h-[38px] bg-cream-100 border border-stone-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-forest-900 outline-none focus:border-forest-900 focus:bg-white"
                          >
                            <option value="DISPONIBLE">Disponible</option>
                            <option value="BAJO_PEDIDO">Bajo pedido</option>
                            <option value="AGOTADO">Agotado</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleSaveProduct(product)}
                        className="w-full min-h-[40px] rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Save size={14} className="text-yolk-500" />
                        <span>{isSaving ? 'Guardando...' : 'Guardar cambios'}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Pestaña 2: Edición rápida de precios/stock + Datos de cobro Yape y Banco */
        <div className="space-y-6">
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft p-5 sm:p-6 space-y-4"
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
                  Se muestran automáticamente a los clientes al pagar en el carrito.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-forest-900">
                  Número de Yape
                </label>
                <input
                  type="text"
                  value={yapeNumber}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, yape_number: e.target.value }))
                  }
                  className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-forest-900">Titular Yape</label>
                <input
                  type="text"
                  value={yapeHolder}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, yape_holder: e.target.value }))
                  }
                  className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-forest-900">Banco</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, bank_name: e.target.value }))
                  }
                  placeholder="Ej: BCP / Interbank / BN"
                  className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-forest-900">
                  N.º de cuenta
                </label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, bank_account: e.target.value }))
                  }
                  placeholder="Opcional"
                  className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-forest-900">CCI</label>
                <input
                  type="text"
                  value={bankCci}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, bank_cci: e.target.value }))
                  }
                  placeholder="Opcional"
                  className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-forest-900">
                  Titular de cuenta
                </label>
                <input
                  type="text"
                  value={bankHolder}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, bank_holder: e.target.value }))
                  }
                  className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              {savedSettings && (
                <span className="text-xs font-bold text-forest-800">Guardado correctamente</span>
              )}
              <button
                type="submit"
                disabled={savingSettings}
                className="btn-sheen min-h-[44px] px-6 rounded-2xl bg-forest-900 hover:bg-forest-800 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Save size={15} className="text-yolk-500" />
                <span>{savingSettings ? 'Guardando...' : 'Guardar datos de cobro'}</span>
              </button>
            </div>
          </form>

          {/* Tabla rápida de precios y stock con columnas alineadas en PC */}
          <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-2xs p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-bold text-forest-900">
                Ajuste rápido de precios y stock
              </h3>
              <span className="text-xs text-stone-400 hidden sm:inline">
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
                        step="0.50"
                        min="0"
                        aria-label={`Precio de ${product.nombre}`}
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
                        className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                          isSaved
                            ? 'bg-yolk-500 text-forest-900'
                            : 'bg-forest-900 hover:bg-forest-800 text-white'
                        }`}
                      >
                        {isSaved ? 'Listo' : 'Guardar'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
