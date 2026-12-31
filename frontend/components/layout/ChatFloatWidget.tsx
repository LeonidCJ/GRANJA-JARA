'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  LogIn,
  MessageCircle,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import { useCustomerAuth } from '@/lib/customer-auth-context';
import {
  customerFetchOrders,
  customerFetchSupportMessages,
  customerMarkSupportMessagesRead,
  customerSendMessage,
  customerSendSupportMessage,
  isSupabaseConfigured,
} from '@/lib/supabase';
import {
  formatRelativeTime,
  type OrderRecord,
  type SupportMessageRecord,
} from '@/lib/types';
import { getWhatsAppUrl } from '@/data/site';

export const OPEN_CHAT_EVENT = 'gj:open-chat';

export function openWebChat(prefill?: string, orderId?: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(OPEN_CHAT_EVENT, { detail: { prefill, orderId } })
  );
}

export default function ChatFloatWidget() {
  const { session, profile } = useCustomerAuth();
  const [open, setOpen] = useState(false);
  const [activeThread, setActiveThread] = useState<'general' | string>('general');
  const [supportMsgs, setSupportMsgs] = useState<SupportMessageRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadThreads = useCallback(
    async (silent = false) => {
      if (!session || !isSupabaseConfigured()) return;
      if (!silent) setLoading(true);
      try {
        const [sup, ords] = await Promise.all([
          customerFetchSupportMessages().catch(() => []),
          customerFetchOrders().catch(() => []),
        ]);
        setSupportMsgs(sup);
        setOrders(ords.slice(0, 6));
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [session]
  );

  // Escucha el evento global para abrir el chat desde /checkout, carrito, /cuenta o /contacto
  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ prefill?: string; orderId?: string }>;
      if (custom.detail?.prefill) {
        setDraft(custom.detail.prefill);
      }
      if (custom.detail?.orderId) {
        setActiveThread(custom.detail.orderId);
      }
      setOpen(true);
    };
    window.addEventListener(OPEN_CHAT_EVENT, handler);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, handler);
  }, []);

  // Carga inicial cuando hay sesión + refresco discreto si está abierto
  useEffect(() => {
    if (!session) return;
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadThreads(!open);
    };
    void run();
    if (!open) {
      return () => {
        active = false;
      };
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadThreads(true);
      }
    }, 12_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [session, open, loadThreads]);

  const visibleSupportMsgs = session ? supportMsgs : [];
  const visibleOrders = session ? orders : [];

  // Marca mensajes de soporte como leídos al abrir la pestaña general
  useEffect(() => {
    if (!open || !session || activeThread !== 'general') return;
    const hasUnread = supportMsgs.some((m) => m.sender === 'admin' && !m.read_by_client);
    if (hasUnread) {
      void customerMarkSupportMessagesRead()
        .then(() =>
          setSupportMsgs((prev) =>
            prev.map((m) => (m.sender === 'admin' ? { ...m, read_by_client: true } : m))
          )
        )
        .catch(() => {});
    }
  }, [open, session, activeThread, supportMsgs]);

  // Cierra con Escape y enfoca el input al abrir
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Auto-scroll al último mensaje
  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [open, activeThread, supportMsgs.length, orders]);

  const unreadSupportCount = visibleSupportMsgs.filter(
    (m) => m.sender === 'admin' && !m.read_by_client
  ).length;

  const activeOrder =
    activeThread === 'general' ? null : visibleOrders.find((o) => o.id === activeThread) ?? null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!session || !text) return;

    setSending(true);
    setErrorMsg(null);
    setDraft('');

    try {
      if (activeOrder) {
        await customerSendMessage(activeOrder.id, text);
      } else {
        const created = await customerSendSupportMessage({
          body: text,
          customerName: profile?.full_name || session.user.email.split('@')[0],
        });
        setSupportMsgs((prev) => [...prev, created]);
      }
      await loadThreads(true);
    } catch (err) {
      setDraft(text);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos enviar tu mensaje. Intenta nuevamente.'
      );
    } finally {
      setSending(false);
    }
  };

  const whatsappUrgentUrl = getWhatsAppUrl(
    'Hola Granja Jara, quisiera coordinar una compra grande o consulta especial.'
  );

  return (
    <>
      {/* Botón flotante de chat web (justo encima de WhatsApp) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={
          open
            ? 'Cerrar chat con Granja Jara'
            : `Abrir chat con Granja Jara${unreadSupportCount > 0 ? ` (${unreadSupportCount} nuevos)` : ''}`
        }
        aria-expanded={open}
        title="Chat con Granja Jara"
        className="fixed bottom-[4.35rem] right-3 sm:bottom-[5.25rem] sm:right-6 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-forest-900 hover:bg-forest-800 text-yolk-500 border border-yolk-500/45 shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
      >
        {open ? (
          <X size={20} aria-hidden="true" />
        ) : (
          <MessageSquare size={20} aria-hidden="true" />
        )}
        {!open && unreadSupportCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white tabular-nums">
            {unreadSupportCount}
          </span>
        )}
      </button>

      {/* Ventana emergente de mensajería web */}
      {open && (
        <div
          role="dialog"
          aria-label="Chat con Granja Jara"
          className="fixed inset-x-3 bottom-[7.6rem] sm:inset-x-auto sm:right-6 sm:bottom-[8.8rem] z-50 sm:w-[400px] h-[min(70svh,520px)] bg-white rounded-[26px] border border-stone-200 shadow-2xl overflow-hidden flex flex-col animate-popover origin-bottom-right"
        >
          {/* Cabecera */}
          <div className="bg-forest-900 text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo size={32} alt="" />
              <div className="min-w-0">
                <p className="font-serif text-base font-bold leading-tight truncate">
                  Chat con Granja Jara
                </p>
                <p className="text-[11px] text-sage-200 truncate">
                  Dudas previas y seguimiento de pedidos
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              <X size={16} />
            </button>
          </div>

          {!session ? (
            <div className="flex-1 p-5 flex flex-col items-center justify-center text-center space-y-4 bg-cream-100/60">
              <span className="w-12 h-12 rounded-2xl bg-forest-50 border border-forest-200 text-forest-900 flex items-center justify-center">
                <MessageSquare size={22} />
              </span>
              <div className="space-y-1.5">
                <p className="font-serif text-lg font-bold text-forest-900">
                  Escríbenos desde aquí
                </p>
                <p className="text-xs text-stone-600 leading-relaxed text-justify">
                  Inicia sesión o crea tu cuenta gratis para preguntarnos sobre razas, precios, incubación o tus pedidos y guardar toda la conversación en tu cuenta.
                </p>
              </div>
              <Link
                href="/cuenta"
                onClick={() => setOpen(false)}
                className="btn-sheen w-full min-h-[44px] px-5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-2xs"
              >
                <LogIn size={15} className="text-yolk-500" />
                <span>Ingresar o crear cuenta</span>
              </Link>
              <a
                href={whatsappUrgentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-semibold text-stone-500 hover:text-forest-900 inline-flex items-center gap-1.5"
              >
                <MessageCircle size={13} className="text-[#189e4b]" />
                <span>¿Compra grande o caso urgente? Ir a WhatsApp</span>
              </a>
            </div>
          ) : (
            <>
              {/* Selector compacto de conversación sin cortes horizontales */}
              <div className="px-3.5 py-2.5 bg-cream-100 border-b border-stone-200 flex items-center justify-between gap-2.5 shrink-0">
                <label
                  htmlFor="gj-chat-thread"
                  className="text-[11px] font-bold text-stone-500 whitespace-nowrap shrink-0"
                >
                  Conversación
                </label>
                <select
                  id="gj-chat-thread"
                  value={activeThread}
                  onChange={(e) => {
                    setActiveThread(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="flex-1 min-w-0 min-h-[34px] bg-white border border-stone-200 px-2.5 py-1 rounded-xl text-xs font-bold text-forest-900 outline-none focus:border-forest-900 cursor-pointer"
                >
                  <option value="general">Consultas generales</option>
                  {visibleOrders.map((ord) => (
                    <option key={ord.id} value={ord.id}>
                      Pedido #{ord.code}
                    </option>
                  ))}
                </select>
              </div>

              {/* Enlace rápido al seguimiento si está viendo un pedido */}
              {activeOrder && (
                <div className="px-4 py-2 bg-forest-50/70 border-b border-forest-100 flex items-center justify-between gap-2 text-[11px] shrink-0">
                  <span className="font-semibold text-forest-900 truncate">
                    Chat del pedido #{activeOrder.code}
                  </span>
                  <Link
                    href={`/pedido/${activeOrder.code}#token=${activeOrder.tracking_token}`}
                    onClick={() => setOpen(false)}
                    className="font-bold text-forest-800 hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Ver seguimiento</span>
                    <ExternalLink size={11} />
                  </Link>
                </div>
              )}

              {/* Mensajes */}
              <div className="flex-1 p-3.5 space-y-2.5 overflow-y-auto bg-cream-100/50 min-h-[220px]">
                {loading ? (
                  <div className="h-full flex items-center justify-center py-8 text-xs text-stone-500 gap-2">
                    <Loader2 size={15} className="animate-spin text-forest-800" />
                    <span>Cargando mensajes...</span>
                  </div>
                ) : activeOrder ? (
                  (activeOrder.order_messages ?? []).length === 0 ? (
                    <p className="text-xs text-stone-500 text-center py-8 px-4 leading-relaxed">
                      ¿Tienes alguna duda sobre tu pedido #{activeOrder.code}? Escríbenos abajo y te responderemos aquí mismo.
                    </p>
                  ) : (
                    (activeOrder.order_messages ?? []).map((msg) => {
                      const isClient = msg.sender === 'client';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isClient ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm ${
                              isClient
                                ? 'bg-forest-900 text-white rounded-tr-sm'
                                : 'bg-white border border-stone-200 text-forest-900 rounded-tl-sm'
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words text-justify leading-relaxed">
                              {msg.body}
                            </p>
                          </div>
                          <span className="text-[10px] text-stone-400 mt-0.5 px-1">
                            {isClient ? 'Tú' : 'Granja Jara'} · {formatRelativeTime(msg.created_at)}
                          </span>
                        </div>
                      );
                    })
                  )
                ) : visibleSupportMsgs.length === 0 ? (
                  <div className="min-h-full flex flex-col items-center justify-center py-5 px-3 text-center space-y-4">
                    <div className="space-y-1.5 max-w-xs">
                      <p className="font-serif text-base font-bold text-forest-900">
                        ¡Hola! ¿En qué podemos ayudarte?
                      </p>
                      <p className="text-xs text-stone-500 leading-relaxed text-justify">
                        Pregúntanos por razas disponibles, edades de pollos ornamentales, huevos fértiles o fechas de envío por ETSA y Framel.
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-1.5 w-full">
                      {[
                        '¿Qué razas tienen disponibles?',
                        '¿Cuándo salen envíos a Lima?',
                        'Consultar servicio de incubación',
                      ].map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => {
                            setDraft(prompt);
                            inputRef.current?.focus();
                          }}
                          className="px-3 py-1.5 rounded-full bg-white hover:bg-forest-50 border border-stone-200 hover:border-forest-300 text-[11px] font-semibold text-forest-900 cursor-pointer transition-colors"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  visibleSupportMsgs.map((msg) => {
                    const isClient = msg.sender === 'client';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isClient ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm ${
                            isClient
                              ? 'bg-forest-900 text-white rounded-tr-sm'
                              : 'bg-white border border-stone-200 text-forest-900 rounded-tl-sm'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words text-justify leading-relaxed">
                            {msg.body}
                          </p>
                        </div>
                        <span className="text-[10px] text-stone-400 mt-0.5 px-1">
                          {isClient ? 'Tú' : 'Granja Jara'} · {formatRelativeTime(msg.created_at)}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mx-3 mt-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-[11px] text-red-800 flex items-center gap-1.5"
                >
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Caja de escritura + nota secundaria de WhatsApp */}
              <div className="bg-white border-t border-stone-200 p-3 space-y-2 shrink-0">
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    enterKeyHint="send"
                    aria-label="Escribe tu consulta"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={
                      activeOrder
                        ? `Mensaje sobre #${activeOrder.code}...`
                        : 'Escribe tu duda para Granja Jara...'
                    }
                    className="flex-1 min-w-0 min-h-[42px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-xs sm:text-sm outline-none focus:border-forest-900 focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    aria-label="Enviar mensaje"
                    className="w-10 h-10 rounded-xl bg-yolk-500 hover:bg-yolk-600 disabled:opacity-50 text-forest-900 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
                  >
                    {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  </button>
                </form>

                <div className="flex items-center justify-between text-[10px] text-stone-400 px-0.5">
                  <span>Respondemos directo desde Jumbilla</span>
                  <a
                    href={whatsappUrgentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-stone-500 hover:text-[#189e4b] inline-flex items-center gap-1"
                  >
                    <MessageCircle size={11} />
                    <span>Pedido grande: WhatsApp</span>
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
