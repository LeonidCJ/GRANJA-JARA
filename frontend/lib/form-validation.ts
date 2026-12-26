import type { DeliveryMethod } from '@/lib/types';

export function validateFullName(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Escribe tu nombre completo.';
  if (trimmed.length < 2) return 'Debe tener al menos 2 letras.';
  return null;
}

export function validatePhone(value: string): string | null {
  const digits = value.replace(/[^0-9]/g, '');
  if (!digits) return 'Ingresa tu número de celular o WhatsApp.';
  if (digits.length < 9) return 'Ingresa al menos 9 dígitos (ej. 942 815 304).';
  return null;
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Ingresa tu correo electrónico.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Ingresa un correo válido (ej. nombre@correo.com).';
  }
  return null;
}

export function validateDeliveryAddress(
  value: string,
  method: DeliveryMethod
): string | null {
  if (method === 'ESTABLECIMIENTO') return null;
  const trimmed = value.trim();
  if (!trimmed) return 'Indica la ciudad y agencia donde recogerás tu pedido.';
  if (trimmed.length < 4) return 'Escribe al menos la ciudad y agencia (mín. 4 caracteres).';
  return null;
}
