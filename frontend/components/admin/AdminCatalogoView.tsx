'use client';

import { useState } from 'react';
import { Save, Minus, Plus, CreditCard, CheckCircle2 } from 'lucide-react';
import { adminUpdateBusinessSettings, adminUpdateProduct } from '@/lib/supabase';
import type { EstadoDisponibilidad } from '@/data/productos';
import type { BusinessSettings, DbProduct } from '@/lib/types';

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
  const [catFilter, setCatFilter] = useState<'TODOS' | 'POLLOS' | 'HUEVOS' | 'SERVICIOS'>('TODOS');
  const [drafts, setDrafts] = useState<Record<string, ProductDraft>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  // Datos de pago editables (overrides sobre settings actuales)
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
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest-900">
          Catálogo y precios
        </h1>
        <p className="text-xs sm:text-sm text-stone-600">
          Lo que guardes aquí se actualiza en la web pública. Deja el precio vacío para mostrar «Consultar».
        </p>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        {(['TODOS', 'POLLOS', 'HUEVOS', 'SERVICIOS'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
              catFilter === cat
                ? 'bg-forest-900 text-white border-forest-900'
                : 'bg-white text-stone-700 border-stone-200 hover:border-forest-300'
            }`}
          >
            {cat === 'TODOS'
              ? `Todos (${products.length})`
              : cat === 'POLLOS'
              ? 'Pollos'
              : cat === 'HUEVOS'
              ? 'Huevos'
              : 'Servicios'}
          </button>
        ))}
      </div>

      {/* Grilla de productos reales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((product) => {
          const d = getProductDraft(product);
          const isSaving = savingId === product.id;
          const isSaved = savedId === product.id;

          return (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-100 border border-stone-200 shrink-0">
                  {product.imagen && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.imagen}
                      alt={product.nombre}
                      className={`w-full h-full object-cover ${product.object_position}`}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-base font-bold text-forest-900 truncate">
                    {product.nombre}
                  </p>
                  <p className="text-xs text-stone-500">
                    {product.categoria_etiqueta} · por {product.unidad_medida}
                  </p>
                </div>

                <select
                  aria-label={`Disponibilidad de ${product.nombre}`}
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
                  className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold border outline-none cursor-pointer ${
                    d.disponibilidad === 'DISPONIBLE'
                      ? 'bg-forest-50 text-forest-900 border-forest-200'
                      : d.disponibilidad === 'BAJO_PEDIDO'
                      ? 'bg-amber-50 text-amber-900 border-amber-200'
                      : 'bg-red-50 text-red-700 border-red-200'
                  }`}
                >
                  <option value="DISPONIBLE">Disponible</option>
                  <option value="BAJO_PEDIDO">Bajo pedido</option>
                  <option value="AGOTADO">Agotado</option>
                </select>
              </div>

              <div className="grid grid-cols-12 gap-2.5 items-center pt-2 border-t border-stone-100">
                {/* Precio S/ */}
                <div className="col-span-5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                    Precio (S/)
                  </label>
                  <input
                    type="number"
                    step="0.50"
                    min="0"
                    placeholder="A cotizar"
                    value={d.priceText}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [product.id]: { ...d, priceText: e.target.value },
                      }))
                    }
                    className="w-full min-h-[40px] bg-cream-100 border border-stone-200 px-3 py-1.5 rounded-xl text-sm font-mono font-bold text-forest-900 outline-none focus:border-forest-900 focus:bg-white"
                  />
                </div>

                {/* Stock */}
                <div className="col-span-4">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                    Stock
                  </label>
                  <div className="flex items-center justify-between bg-cream-100 border border-stone-200 rounded-xl p-1 min-h-[40px]">
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) => ({
                          ...prev,
                          [product.id]: { ...d, stock: Math.max(0, d.stock - 1) },
                        }))
                      }
                      aria-label="Restar stock"
                      className="w-7 h-7 rounded-lg bg-white hover:bg-forest-900 hover:text-white flex items-center justify-center cursor-pointer"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-xs font-bold font-mono tabular-nums">{d.stock}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) => ({
                          ...prev,
                          [product.id]: { ...d, stock: d.stock + 1 },
                        }))
                      }
                      aria-label="Sumar stock"
                      className="w-7 h-7 rounded-lg bg-white hover:bg-forest-900 hover:text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>

                {/* Guardar */}
                <div className="col-span-3 flex items-end h-full">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleSaveProduct(product)}
                    className={`w-full min-h-[40px] mt-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                      isSaved
                        ? 'bg-yolk-500 text-forest-900'
                        : 'bg-forest-900 hover:bg-forest-800 text-white'
                    }`}
                  >
                    {isSaved ? <CheckCircle2 size={14} /> : <Save size={14} className="text-yolk-500" />}
                    <span>{isSaved ? 'Listo' : 'Guardar'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Datos de pago Yape y Banco */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white rounded-3xl border border-stone-200/90 shadow-soft p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-xl bg-yolk-500/20 text-forest-900 flex items-center justify-center">
            <CreditCard size={19} />
          </span>
          <div>
            <h2 className="font-serif text-xl font-bold text-forest-900">
              Datos de pago (Yape y Transferencia)
            </h2>
            <p className="text-xs text-stone-500">
              Se muestran automáticamente a los clientes al finalizar su carrito.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-forest-900">Número de Yape</label>
            <input
              type="text"
              value={yapeNumber}
              onChange={(e) => setSettingsDraft((prev) => ({ ...prev, yape_number: e.target.value }))}
              className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-forest-900">Titular Yape</label>
            <input
              type="text"
              value={yapeHolder}
              onChange={(e) => setSettingsDraft((prev) => ({ ...prev, yape_holder: e.target.value }))}
              className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-forest-900">Banco</label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setSettingsDraft((prev) => ({ ...prev, bank_name: e.target.value }))}
              placeholder="Ej: BCP / Interbank / Banco de la Nación"
              className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-forest-900">N.º de cuenta</label>
            <input
              type="text"
              value={bankAccount}
              onChange={(e) => setSettingsDraft((prev) => ({ ...prev, bank_account: e.target.value }))}
              placeholder="Opcional"
              className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-forest-900">CCI</label>
            <input
              type="text"
              value={bankCci}
              onChange={(e) => setSettingsDraft((prev) => ({ ...prev, bank_cci: e.target.value }))}
              placeholder="Opcional"
              className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-forest-900">Titular de cuenta</label>
            <input
              type="text"
              value={bankHolder}
              onChange={(e) => setSettingsDraft((prev) => ({ ...prev, bank_holder: e.target.value }))}
              className="w-full min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {savedSettings && (
            <span className="text-xs font-bold text-forest-800">
              Datos de pago guardados ✓
            </span>
          )}
          <button
            type="submit"
            disabled={savingSettings}
            className="btn-sheen min-h-[44px] px-6 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save size={15} className="text-yolk-500" />
            <span>{savingSettings ? 'Guardando...' : 'Guardar datos de pago'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
