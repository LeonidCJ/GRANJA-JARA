'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  Download,
  Loader2,
  MessageSquare,
  MoreVertical,
  PackageCheck,
  PlusSquare,
  Share,
  ShoppingBag,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import {
  usePwaInstall,
  type BrowserFamily,
  type DevicePlatform,
} from '@/lib/pwa-install-context';

type PreviewScreen = 'envio' | 'tienda' | 'chat';

const BROWSER_LABELS: Record<BrowserFamily, string> = {
  chrome: 'Chrome',
  brave: 'Brave',
  opera: 'Opera / Opera GX',
  edge: 'Microsoft Edge',
  safari: 'Safari',
  firefox: 'Firefox',
  other: 'tu navegador',
};

export default function AppInstallShowcase() {
  const { canInstall, isInstalled, platform, browser, installing, promptInstall } =
    usePwaInstall();

  const [previewScreen, setPreviewScreen] = useState<PreviewScreen>('envio');
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideTabOverride, setGuideTabOverride] = useState<DevicePlatform | null>(null);
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);

  const activeGuideTab: DevicePlatform = guideTabOverride ?? platform;

  const handleInstallClick = async () => {
    setInstallFeedback(null);
    if (canInstall) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') {
        setInstallFeedback('¡Listo! Granja Jara se agregó a tu pantalla de inicio.');
        setGuideOpen(false);
      } else if (outcome === 'dismissed') {
        setInstallFeedback('Puedes instalarla cuando quieras desde este botón.');
      } else {
        setGuideOpen(true);
      }
      return;
    }
    setGuideOpen((prev) => !prev);
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      {/* Columna izquierda: propuesta clara + botón inteligente + guía */}
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-3">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-forest-900 leading-tight text-balance">
            Lleva Granja Jara en tu{' '}
            <span className="text-yolk-700">pantalla de inicio</span>
          </h2>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed text-justify">
            Instala Granja Jara como app en Android con <strong>Chrome o Microsoft Edge</strong>, en iPhone desde <strong>Safari</strong> o en PC desde tu navegador habitual. No pesa casi nada y se mantiene siempre al día con tus pedidos y mensajes.
          </p>
        </div>

        <ul className="space-y-3.5">
          {[
            {
              icon: PackageCheck,
              title: 'Seguimiento de pedidos en vivo',
              desc: 'Revisa cuándo validamos tu pago por Yape y tu despacho por ETSA o Framel.',
            },
            {
              icon: MessageSquare,
              title: 'Chat directo con la granja',
              desc: 'Conversa sobre razas, disponibilidad o entregas desde cada pedido.',
            },
            {
              icon: Smartphone,
              title: 'Instalación limpia en un toque',
              desc: 'Se agrega directo con el ícono de Granja Jara y se actualiza sola.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.title} className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-2xl bg-forest-50 border border-forest-200/80 text-forest-900 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div className="space-y-0.5 min-w-0">
                  <p className="text-sm font-bold text-forest-900">{item.title}</p>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed text-justify">
                    {item.desc}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Acciones de instalación */}
        <div className="space-y-3 pt-1">
          {isInstalled ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold">
                <CheckCircle2 size={17} className="text-emerald-700 shrink-0" />
                <span>App instalada en este dispositivo</span>
              </span>
              <Link
                href="/cuenta"
                className="btn-sheen min-h-[46px] px-5 py-2.5 rounded-2xl bg-forest-900 hover:bg-forest-800 text-white text-sm font-bold inline-flex items-center justify-center"
              >
                Abrir mi cuenta
              </Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                disabled={installing}
                onClick={() => void handleInstallClick()}
                className="btn-sheen min-h-[50px] px-6 py-3 rounded-2xl bg-forest-900 hover:bg-forest-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm inline-flex items-center justify-center gap-2.5 shadow-soft cursor-pointer"
              >
                {installing ? (
                  <Loader2 size={17} className="animate-spin text-yolk-500" />
                ) : (
                  <Download size={17} className="text-yolk-500" />
                )}
                <span>
                  {installing
                    ? 'Abriendo instalador...'
                    : canInstall
                    ? 'Instalar app ahora'
                    : 'Cómo instalar la app'}
                </span>
              </button>

              {canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    setGuideTabOverride(platform === 'ios' ? 'ios' : 'desktop');
                    setGuideOpen((v) => !v);
                  }}
                  className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-cream-100 hover:bg-cream-200 border border-stone-200 text-forest-900 text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                >
                  Ver pasos por navegador
                </button>
              )}
            </div>
          )}

          {installFeedback && (
            <p
              role="status"
              aria-live="polite"
              className="text-xs font-semibold text-forest-800 flex items-center gap-1.5"
            >
              <CheckCircle2 size={14} className="shrink-0" />
              <span>{installFeedback}</span>
            </p>
          )}

          {/* Guía interactiva desplegable por dispositivo (Android / iPhone / PC) */}
          {guideOpen && !isInstalled && (
            <div className="rounded-3xl bg-cream-100 border border-stone-200/90 p-4 sm:p-5 space-y-4 animate-panel-reveal">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-grid grid-cols-3 bg-white p-1 rounded-xl border border-stone-200 gap-1">
                  {(
                    [
                      { id: 'android', label: 'Android' },
                      { id: 'ios', label: 'iPhone' },
                      { id: 'desktop', label: 'PC' },
                    ] as Array<{ id: DevicePlatform; label: string }>
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setGuideTabOverride(t.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        activeGuideTab === t.id
                          ? 'bg-forest-900 text-white'
                          : 'text-stone-600 hover:text-forest-900'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  aria-label="Cerrar guía de instalación"
                  className="w-8 h-8 rounded-full bg-white border border-stone-200 text-stone-500 hover:text-forest-900 flex items-center justify-center cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

              {activeGuideTab === 'ios' && (
                <ol className="space-y-2.5 text-xs sm:text-sm text-stone-700">
                  <li className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-forest-900 text-yolk-500 text-xs font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span className="leading-relaxed text-justify">
                      Abre esta página en <strong>Safari</strong> y toca el botón{' '}
                      <strong className="inline-flex items-center gap-1 text-forest-900">
                        <Share size={13} /> Compartir
                      </strong>{' '}
                      en la barra inferior.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-forest-900 text-yolk-500 text-xs font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span className="leading-relaxed text-justify">
                      Desliza y elige{' '}
                      <strong className="inline-flex items-center gap-1 text-forest-900">
                        <PlusSquare size={13} /> Agregar a inicio
                      </strong>{' '}
                      y pulsa <strong>Agregar</strong>.
                    </span>
                  </li>
                </ol>
              )}

              {activeGuideTab === 'android' && (
                <div className="space-y-3">
                  <ol className="space-y-2.5 text-xs sm:text-sm text-stone-700">
                    <li className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-forest-900 text-yolk-500 text-xs font-bold flex items-center justify-center shrink-0">
                        1
                      </span>
                      <span className="leading-relaxed text-justify">
                        En <strong>Chrome, Brave, Opera, Opera GX o Edge</strong>, toca el menú{' '}
                        <strong className="inline-flex items-center gap-0.5 text-forest-900">
                          <MoreVertical size={13} /> (3 puntos o menú)
                        </strong>
                        .
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-forest-900 text-yolk-500 text-xs font-bold flex items-center justify-center shrink-0">
                        2
                      </span>
                      <span className="leading-relaxed text-justify">
                        Elige <strong>«Instalar aplicación»</strong> o{' '}
                        <strong>«Agregar a pantalla de inicio»</strong> y confirma.
                      </span>
                    </li>
                  </ol>
                  <p className="text-[11px] text-stone-500 bg-white rounded-xl border border-stone-200/80 px-3 py-2 text-justify leading-relaxed">
                    <strong>¿Usas Brave u Opera en Android?</strong> Estos navegadores crean un acceso directo en inicio en lugar de instalar el paquete completo de app. Para tener la app instalada con ícono nativo en tu cajón de aplicaciones, abre{' '}
                    <strong className="text-forest-900">granja-jara.vercel.app</strong> en{' '}
                    <strong>Chrome o Edge</strong> e instálala desde allí.
                  </p>
                </div>
              )}

              {activeGuideTab === 'desktop' && (
                <div className="space-y-3">
                  {browser !== 'other' && (
                    <p className="text-[11px] font-semibold text-forest-800 bg-forest-50 border border-forest-200/80 rounded-xl px-3 py-1.5">
                      Navegador detectado: <strong>{BROWSER_LABELS[browser]}</strong>
                    </p>
                  )}
                  <ol className="space-y-2.5 text-xs sm:text-sm text-stone-700">
                    <li className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-forest-900 text-yolk-500 text-xs font-bold flex items-center justify-center shrink-0">
                        1
                      </span>
                      <span className="leading-relaxed text-justify">
                        En <strong>Chrome, Brave o Edge</strong>, haz clic en el ícono de{' '}
                        <strong>Instalar</strong> al extremo derecho de la barra de dirección (o Menú → <em>Guardar y compartir → Instalar Granja Jara</em>).
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-forest-900 text-yolk-500 text-xs font-bold flex items-center justify-center shrink-0">
                        2
                      </span>
                      <span className="leading-relaxed text-justify">
                        En <strong>Opera u Opera GX</strong>, haz clic en el ícono de instalar de la barra de dirección o abre <strong>Menú (O) → Página → Instalar Granja Jara</strong> (en GX también puedes fijarla en tu barra lateral).
                      </span>
                    </li>
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Columna derecha: Mockup realista de celular moderno */}
      <div className="lg:col-span-6 flex flex-col items-center justify-center relative py-4">
        {/* Sombra suave en el suelo */}
        <div
          aria-hidden="true"
          className="absolute bottom-2 w-52 h-7 rounded-full bg-forest-900/18 blur-xl pointer-events-none"
        />

        <div className="relative w-[268px] sm:w-[282px] animate-float-slow">
          {/* Botones físicos laterales (volumen izquierda, encendido derecha) */}
          <span
            aria-hidden="true"
            className="absolute -left-[3px] top-[90px] w-[3px] h-6 rounded-l-sm bg-stone-600 shadow-2xs"
          />
          <span
            aria-hidden="true"
            className="absolute -left-[3px] top-[130px] w-[3px] h-11 rounded-l-sm bg-stone-600 shadow-2xs"
          />
          <span
            aria-hidden="true"
            className="absolute -left-[3px] top-[184px] w-[3px] h-11 rounded-l-sm bg-stone-600 shadow-2xs"
          />
          <span
            aria-hidden="true"
            className="absolute -right-[3px] top-[148px] w-[3px] h-16 rounded-r-sm bg-stone-600 shadow-2xs"
          />

          {/* Chasis metálico + bisel negro delgado */}
          <div className="rounded-[46px] bg-gradient-to-b from-stone-600 via-stone-800 to-stone-700 p-[3px] shadow-[0_28px_55px_-16px_rgba(20,30,22,0.42)]">
            <div className="rounded-[43px] bg-[#0e1110] p-[9px] ring-1 ring-white/10">
              {/* Pantalla con proporción real 9:19 */}
              <div className="rounded-[34px] bg-cream-100 h-[534px] overflow-hidden flex flex-col relative">
                {/* Barra de estado realista + cabecera verde bosque */}
                <div className="bg-forest-900 text-white pt-2.5 pb-4 px-4 space-y-3 shrink-0">
                  {/* Status bar (hora + Dynamic Island + señal/batería) */}
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[10px] font-bold tracking-tight text-white/95 tabular-nums">
                      9:41
                    </span>

                    {/* Dynamic Island */}
                    <div
                      aria-hidden="true"
                      className="w-[74px] h-[19px] rounded-full bg-[#0e1110] flex items-center justify-end pr-2 shadow-inner"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#1a2738] ring-1 ring-white/10" />
                    </div>

                    {/* Señal + batería */}
                    <div aria-hidden="true" className="flex items-center gap-1 text-white/95">
                      <span className="flex items-end gap-[1.5px] h-2.5">
                        <span className="w-[2px] h-1 bg-white/90 rounded-xs" />
                        <span className="w-[2px] h-1.5 bg-white/90 rounded-xs" />
                        <span className="w-[2px] h-2 bg-white/90 rounded-xs" />
                        <span className="w-[2px] h-2.5 bg-white/90 rounded-xs" />
                      </span>
                      <span className="inline-flex items-center">
                        <span className="w-[16px] h-[9px] rounded-[2.5px] border border-white/80 p-[1.5px] flex items-center">
                          <span className="w-full h-full rounded-[1px] bg-white" />
                        </span>
                        <span className="w-[1.5px] h-1 bg-white/80 rounded-r-xs ml-[0.5px]" />
                      </span>
                    </div>
                  </div>

                  {/* Identidad dentro de la app */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <BrandLogo size={26} alt="" />
                      <div className="leading-tight min-w-0">
                        <p className="font-serif text-[13px] font-bold truncate">Granja Jara</p>
                        <p className="text-[10px] text-yolk-500 font-semibold truncate">
                          Jumbilla, Amazonas
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-white/12 text-[9px] font-bold text-sage-100 shrink-0">
                      App web
                    </span>
                  </div>
                </div>

                {/* Contenido interactivo dentro del celular */}
                <div
                  key={previewScreen}
                  className="flex-1 p-3.5 space-y-3 overflow-hidden animate-tab-in"
                >
                  {previewScreen === 'envio' && (
                    <>
                      <div className="bg-white rounded-2xl border border-stone-200/90 p-3.5 space-y-3 shadow-2xs">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs font-extrabold text-forest-900">
                              Pedido #GJ-102
                            </p>
                            <p className="text-[10px] text-stone-400">
                              Envío por Framel · Lima
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-forest-50 text-forest-800 text-[10px] font-bold">
                            Pago aprobado
                          </span>
                        </div>

                        {/* Mini stepper real */}
                        <div className="rounded-xl bg-cream-100 p-2.5 relative">
                          <div
                            aria-hidden="true"
                            className="absolute top-5 left-[18%] right-[18%] h-0.5 bg-forest-900"
                          />
                          <div className="relative grid grid-cols-3 text-center gap-1">
                            {[
                              { label: 'Recibido', done: true },
                              { label: 'Validado', done: true },
                              { label: 'Enviado', done: true },
                            ].map((s) => (
                              <div key={s.label} className="flex flex-col items-center gap-1">
                                <span className="w-5 h-5 rounded-full bg-forest-900 text-yolk-500 flex items-center justify-center">
                                  <Check size={11} strokeWidth={3} />
                                </span>
                                <span className="text-[9px] font-bold text-forest-900">
                                  {s.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] pt-0.5">
                          <span className="text-stone-500">Total pagado</span>
                          <span className="font-serif text-sm font-bold text-forest-900 tabular-nums">
                            S/ 180.00
                          </span>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-forest-900 text-white p-3 flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-yolk-500 text-forest-900 flex items-center justify-center shrink-0">
                          <Truck size={15} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold leading-tight">
                            Despachado por Framel
                          </p>
                          <p className="text-[10px] text-sage-200 truncate">
                            Boleta registrada en tu cuenta
                          </p>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-white border border-stone-200/80 p-3 flex items-center justify-between text-[10px]">
                        <span className="text-stone-500 font-medium">Notificaciones</span>
                        <span className="text-forest-800 font-bold">Actualizado hace 2 min</span>
                      </div>
                    </>
                  )}

                  {previewScreen === 'tienda' && (
                    <div className="space-y-2.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-1">
                        Catálogo disponible
                      </p>
                      {[
                        {
                          name: 'Huevos fértiles',
                          sub: 'Por unidad · Disponibles',
                          price: 'S/ 15.00',
                        },
                        {
                          name: 'Servicio de incubación',
                          sub: 'Por huevo · Brinsea',
                          price: 'S/ 5.00',
                        },
                        {
                          name: 'Pollos Brahma',
                          sub: 'Según edad y color',
                          price: 'A cotizar',
                        },
                        {
                          name: 'Silkie',
                          sub: 'Plumaje sedoso',
                          price: 'A cotizar',
                        },
                      ].map((prod) => (
                        <div
                          key={prod.name}
                          className="bg-white rounded-2xl border border-stone-200/90 p-3 flex items-center justify-between gap-2 shadow-2xs"
                        >
                          <div className="min-w-0">
                            <p className="font-serif text-xs font-bold text-forest-900 truncate">
                              {prod.name}
                            </p>
                            <p className="text-[10px] text-stone-500 truncate">{prod.sub}</p>
                          </div>
                          <span className="font-mono text-[11px] font-bold text-forest-900 shrink-0 tabular-nums">
                            {prod.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {previewScreen === 'chat' && (
                    <div className="space-y-2.5">
                      <div className="flex flex-col items-end">
                        <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-forest-900 text-white px-3 py-2 text-[11px] leading-relaxed">
                          Hola, ya subí mi comprobante de Yape para el pedido de huevos fértiles.
                        </div>
                        <span className="text-[9px] text-stone-400 mt-0.5">Tú · hace 3 min</span>
                      </div>
                      <div className="flex flex-col items-start">
                        <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-white border border-stone-200 text-forest-900 px-3 py-2 text-[11px] leading-relaxed">
                          ¡Pago verificado! Ya estamos preparando tu despacho por ETSA para mañana.
                        </div>
                        <span className="text-[9px] text-stone-400 mt-0.5">
                          Granja Jara · hace 1 min
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Barra inferior interactiva + indicador táctil de celular */}
                <div className="bg-white border-t border-stone-200/90 px-3 pt-2 pb-1.5 shrink-0">
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'envio', label: 'Envío', icon: Truck },
                        { id: 'tienda', label: 'Catálogo', icon: ShoppingBag },
                        { id: 'chat', label: 'Chat', icon: MessageSquare },
                      ] as Array<{
                        id: PreviewScreen;
                        label: string;
                        icon: typeof Truck;
                      }>
                    ).map((tab) => {
                      const Icon = tab.icon;
                      const active = previewScreen === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPreviewScreen(tab.id)}
                          className={`py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer transition-colors ${
                            active
                              ? 'bg-forest-50 text-forest-900'
                              : 'text-stone-400 hover:text-forest-900'
                          }`}
                        >
                          <Icon size={14} />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {/* Home indicator pill */}
                  <div
                    aria-hidden="true"
                    className="w-24 h-[4px] rounded-full bg-stone-900/20 mx-auto mt-2"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tarjeta limpia debajo del mockup mostrando el ícono de inicio (visible en móvil y PC sin tapar controles) */}
        <div className="relative z-10 mt-5 inline-flex items-center gap-3 bg-cream-100 rounded-2xl border border-stone-200/90 shadow-2xs px-4 py-2.5">
          <span className="w-10 h-10 rounded-xl bg-forest-900 flex items-center justify-center shadow-xs shrink-0">
            <BrandLogo size={30} alt="" />
          </span>
          <div className="leading-tight text-left">
            <p className="text-xs font-bold text-forest-900">Ícono en tu pantalla de inicio</p>
            <p className="text-[11px] text-stone-500">Se abre a pantalla completa · menos de 1 MB</p>
          </div>
        </div>
      </div>
    </div>
  );
}
