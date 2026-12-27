'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Mail,
  MessageSquare,
  Send,
} from 'lucide-react';
import { adminMarkSupportRead, adminSendSupportReply } from '@/lib/supabase';
import { formatRelativeTime, type SupportMessageRecord } from '@/lib/types';

interface AdminSupportInboxProps {
  messages: SupportMessageRecord[];
  onRefresh: () => Promise<void>;
}

interface SupportThread {
  customerUserId: string;
  customerName: string;
  customerEmail: string;
  messages: SupportMessageRecord[];
  unreadCount: number;
  lastMessageAt: string;
}

export default function AdminSupportInbox({
  messages,
  onRefresh,
}: AdminSupportInboxProps) {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const threads = useMemo<SupportThread[]>(() => {
    const map = new Map<string, SupportThread>();
    for (const m of messages) {
      const existing = map.get(m.customer_user_id);
      const isUnread = m.sender === 'client' && !m.read_by_admin;
      if (!existing) {
        map.set(m.customer_user_id, {
          customerUserId: m.customer_user_id,
          customerName: m.customer_name || m.customer_email.split('@')[0] || 'Cliente',
          customerEmail: m.customer_email,
          messages: [m],
          unreadCount: isUnread ? 1 : 0,
          lastMessageAt: m.created_at,
        });
      } else {
        existing.messages.push(m);
        if (m.customer_name) existing.customerName = m.customer_name;
        if (isUnread) existing.unreadCount += 1;
        if (m.created_at > existing.lastMessageAt) existing.lastMessageAt = m.created_at;
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      if ((a.unreadCount > 0) !== (b.unreadCount > 0)) {
        return a.unreadCount > 0 ? -1 : 1;
      }
      return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
    });
  }, [messages]);

  const activeThread =
    threads.find((t) => t.customerUserId === selectedUserId) ?? threads[0] ?? null;

  useEffect(() => {
    if (!activeThread || activeThread.unreadCount === 0) return;
    adminMarkSupportRead(activeThread.customerUserId)
      .then(() => onRefresh())
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeThread?.customerUserId, activeThread?.unreadCount]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = replyText.trim();
    if (!activeThread || !text) return;

    setSending(true);
    setErrorMsg(null);
    setReplyText('');
    try {
      await adminSendSupportReply({
        customerUserId: activeThread.customerUserId,
        customerName: activeThread.customerName,
        customerEmail: activeThread.customerEmail,
        body: text,
      });
      await onRefresh();
    } catch (err) {
      setReplyText(text);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No pudimos enviar la respuesta. Intenta nuevamente.'
      );
    } finally {
      setSending(false);
    }
  };

  if (threads.length === 0) {
    return (
      <div className="bg-white rounded-[26px] border border-stone-200/90 p-10 text-center space-y-2 shadow-2xs">
        <MessageSquare size={30} className="mx-auto text-stone-300" />
        <p className="font-serif text-lg font-bold text-forest-900">
          Sin consultas previas todavía
        </p>
        <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
          Cuando un cliente escriba una duda desde el chat flotante de la web antes de comprar, aparecerá aquí para que puedas responderle directo.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Lista izquierda de conversaciones */}
      <div
        className={`lg:col-span-5 xl:col-span-4 space-y-2.5 min-w-0 ${
          mobileOpen ? 'hidden lg:block' : 'block'
        }`}
      >
        {threads.map((thread) => {
          const active = thread.customerUserId === activeThread?.customerUserId;
          const last = thread.messages[thread.messages.length - 1];
          const initial = (thread.customerName[0] || 'C').toUpperCase();

          return (
            <button
              key={thread.customerUserId}
              type="button"
              onClick={() => {
                setSelectedUserId(thread.customerUserId);
                setMobileOpen(true);
                setErrorMsg(null);
              }}
              className={`w-full rounded-[22px] border p-4 text-left flex items-start justify-between gap-3 cursor-pointer transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] ${
                active
                  ? 'bg-forest-900 text-white border-forest-900 shadow-soft'
                  : 'bg-white text-forest-900 border-stone-200/90 hover:border-forest-300'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className={`w-10 h-10 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${
                    active ? 'bg-yolk-500 text-forest-900' : 'bg-forest-100 text-forest-900'
                  }`}
                >
                  {initial}
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-bold truncate">{thread.customerName}</p>
                  <p
                    className={`text-[11px] truncate ${
                      active ? 'text-sage-200' : 'text-stone-400'
                    }`}
                  >
                    {thread.customerEmail}
                  </p>
                  <p
                    className={`text-xs truncate pt-0.5 ${
                      active ? 'text-white/90' : 'text-stone-600'
                    }`}
                  >
                    {last?.sender === 'admin' ? 'Tú: ' : ''}
                    {last?.body}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className={`text-[10px] ${active ? 'text-sage-200' : 'text-stone-400'}`}>
                  {formatRelativeTime(thread.lastMessageAt)}
                </span>
                {thread.unreadCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                    {thread.unreadCount}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Chat derecho */}
      {activeThread && (
        <div
          className={`lg:col-span-7 xl:col-span-8 space-y-3 min-w-0 ${
            mobileOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden inline-flex items-center gap-1.5 text-xs font-bold text-forest-900 cursor-pointer"
          >
            <ArrowLeft size={15} />
            <span>Volver a consultas</span>
          </button>

          <div className="bg-white rounded-[26px] border border-stone-200/90 shadow-soft overflow-hidden flex flex-col">
            <div className="px-5 py-4 bg-forest-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-serif text-base sm:text-lg font-bold truncate">
                  {activeThread.customerName}
                </h3>
                <p className="text-xs text-sage-200 inline-flex items-center gap-1.5 truncate">
                  <Mail size={12} className="text-yolk-500 shrink-0" />
                  <span className="truncate">{activeThread.customerEmail}</span>
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white/12 text-[11px] font-bold text-yolk-500">
                Consulta web
              </span>
            </div>

            <div className="p-4 sm:p-5 space-y-2.5 min-h-[280px] max-h-[430px] overflow-y-auto bg-cream-100/60">
              {activeThread.messages.map((msg) => {
                const isAdmin = msg.sender === 'admin';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                        isAdmin
                          ? 'bg-forest-900 text-white rounded-tr-sm'
                          : 'bg-white border border-stone-200 text-forest-900 rounded-tl-sm'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words text-justify leading-relaxed">
                        {msg.body}
                      </p>
                    </div>
                    <span className="text-[10px] text-stone-400 mt-0.5 px-1">
                      {isAdmin ? 'Tú' : activeThread.customerName} ·{' '}
                      {formatRelativeTime(msg.created_at)}
                    </span>
                  </div>
                );
              })}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mx-4 mt-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800 flex items-center gap-2"
              >
                <AlertCircle size={14} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form
              onSubmit={handleSend}
              className="p-3.5 bg-white border-t border-stone-200 flex items-center gap-2"
            >
              <input
                type="text"
                enterKeyHint="send"
                aria-label="Responder consulta del cliente"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Responder a ${activeThread.customerName}...`}
                className="flex-1 min-h-[44px] bg-cream-100 border border-stone-200 px-3.5 py-2 rounded-xl text-sm outline-none focus:border-forest-900 focus:bg-white"
              />
              <button
                type="submit"
                disabled={sending || !replyText.trim()}
                aria-label="Enviar respuesta"
                className="w-11 h-11 rounded-xl bg-yolk-500 hover:bg-yolk-600 disabled:opacity-50 text-forest-900 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
              >
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
