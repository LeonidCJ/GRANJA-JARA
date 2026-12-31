import type { NextRequest } from 'next/server';
import {
  clearMfaPendingCookie,
  readMfaPendingCookie,
  SessionSecretConfigError,
} from '@/lib/server/auth-cookies';
import { jsonNoStore, verifyCsrfOrigin } from '@/lib/server/bff-security';
import { revokeSupabaseTokenBestEffort } from '@/lib/server/supabase-server';

export async function POST(request: NextRequest) {
  try {
    const csrf = verifyCsrfOrigin(request);
    if (!csrf.ok) {
      return jsonNoStore(
        { error: 'Solicitud bloqueada por validación de origen.' },
        { status: 403 }
      );
    }

    const pending = await readMfaPendingCookie(request);
    if (pending?.session.access_token) {
      await revokeSupabaseTokenBestEffort(pending.session.access_token);
    }

    const res = jsonNoStore({ ok: true });
    clearMfaPendingCookie(res, request);
    return res;
  } catch (err) {
    if (err instanceof SessionSecretConfigError) {
      return jsonNoStore(
        { error: 'Error de configuración de seguridad en el servidor.' },
        { status: 500 }
      );
    }
    const res = jsonNoStore({ ok: true });
    clearMfaPendingCookie(res, request);
    return res;
  }
}
