import type { NextRequest } from 'next/server';
import {
  clearSessionCookie,
  SessionSecretConfigError,
  setSessionCookie,
  type AuthScope,
} from '@/lib/server/auth-cookies';
import {
  isUploadTooLarge,
  isValidUuidServer,
  jsonNoStore,
  UPLOAD_TOO_LARGE_ERROR_ES,
  validateServerImageMagicBytes,
  verifyCsrfOrigin,
} from '@/lib/server/bff-security';
import {
  getSupabasePublicConfig,
  isSupabaseServerConfigured,
  resolveValidServerSession,
} from '@/lib/server/supabase-server';

export async function POST(request: NextRequest) {
  try {
    const csrf = verifyCsrfOrigin(request);
    if (!csrf.ok) {
      return jsonNoStore(
        { error: 'Solicitud bloqueada por validación de origen.' },
        { status: 403 }
      );
    }

    // Early Content-Length guard (< 4 MB strict)
    const contentLengthHeader = request.headers.get('content-length');
    if (contentLengthHeader) {
      const parsedLength = Number(contentLengthHeader);
      if (Number.isFinite(parsedLength) && isUploadTooLarge(parsedLength)) {
        return jsonNoStore({ error: UPLOAD_TOO_LARGE_ERROR_ES }, { status: 413 });
      }
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return jsonNoStore(
        { error: 'No pudimos leer el archivo enviado. Intenta nuevamente.' },
        { status: 400 }
      );
    }

    const fileEntry = formData.get('file');
    const rawTrackingToken = formData.get('trackingToken');
    const rawScope = formData.get('scope');
    const rawKind = formData.get('kind');

    if (!(fileEntry instanceof File)) {
      return jsonNoStore(
        { error: 'Adjunta una imagen válida para continuar.' },
        { status: 400 }
      );
    }

    // Strict < 4 MB check on parsed File.size
    if (isUploadTooLarge(fileEntry.size)) {
      return jsonNoStore({ error: UPLOAD_TOO_LARGE_ERROR_ES }, { status: 413 });
    }

    const scope: AuthScope | '' =
      rawScope === 'admin'
        ? 'admin'
        : rawScope === 'customer'
          ? 'customer'
          : '';
    if (scope !== 'admin' && scope !== 'customer') {
      return jsonNoStore({ error: 'Ámbito de subida no válido.' }, { status: 400 });
    }

    const kind = rawKind === 'boleta' ? 'boleta' : rawKind === 'voucher' ? 'voucher' : '';
    if (!kind) {
      return jsonNoStore({ error: 'Tipo de comprobante no válido.' }, { status: 400 });
    }

    if (kind === 'boleta' && scope !== 'admin') {
      return jsonNoStore(
        { error: 'Solo el administrador puede subir boletas de envío.' },
        { status: 403 }
      );
    }

    if (!isValidUuidServer(rawTrackingToken)) {
      return jsonNoStore(
        { error: 'Identificador de seguimiento no válido.' },
        { status: 400 }
      );
    }
    const safeToken = rawTrackingToken.trim();

    if (!isSupabaseServerConfigured()) {
      return jsonNoStore(
        { error: 'Servicio de almacenamiento no disponible.' },
        { status: 503 }
      );
    }

    const { session, refreshed, expired } = await resolveValidServerSession(
      request,
      scope
    );
    if (!session) {
      const res = jsonNoStore(
        { error: 'Tu sesión venció. Vuelve a iniciar sesión para continuar.' },
        { status: 401 }
      );
      if (expired) clearSessionCookie(res, request, scope);
      return res;
    }

    const bytes = new Uint8Array(await fileEntry.arrayBuffer());
    if (isUploadTooLarge(bytes.byteLength)) {
      return jsonNoStore({ error: UPLOAD_TOO_LARGE_ERROR_ES }, { status: 413 });
    }

    const magic = validateServerImageMagicBytes(bytes);
    if (!magic.ok) {
      return jsonNoStore({ error: magic.error }, { status: 400 });
    }

    const fileName = `${kind}-${Date.now()}.${magic.extension}`;
    const safePath = `${safeToken}/${fileName}`;
    const encodedPath = `${encodeURIComponent(safeToken)}/${encodeURIComponent(fileName)}`;

    const { url, publishableKey } = getSupabasePublicConfig();
    const uploadRes = await fetch(
      `${url}/storage/v1/object/vouchers/${encodedPath}`,
      {
        method: 'POST',
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': magic.mime,
          'x-upsert': 'true',
        },
        body: bytes,
        cache: 'no-store',
      }
    );

    if (!uploadRes.ok) {
      const status =
        uploadRes.status === 413
          ? 413
          : uploadRes.status === 401
            ? 401
            : uploadRes.status === 403
              ? 403
              : 400;
      const errMsg =
        status === 413
          ? UPLOAD_TOO_LARGE_ERROR_ES
          : status === 401
            ? 'Tu sesión venció. Vuelve a iniciar sesión para continuar.'
            : status === 403
              ? 'No tienes permisos para subir este archivo.'
              : kind === 'boleta'
                ? 'No se pudo subir la foto de la boleta de envío. Intenta con otra imagen JPG o PNG.'
                : 'No se pudo subir la imagen del comprobante. Intenta con otro archivo JPG o PNG.';
      const errRes = jsonNoStore({ error: errMsg }, { status });
      if (status === 401) {
        clearSessionCookie(errRes, request, scope);
      } else if (refreshed) {
        await setSessionCookie(errRes, request, scope, session);
      }
      return errRes;
    }

    const res = jsonNoStore({ path: safePath });
    if (refreshed) {
      await setSessionCookie(res, request, scope, session);
    }
    return res;
  } catch (err) {
    if (err instanceof SessionSecretConfigError) {
      return jsonNoStore(
        { error: 'Error de configuración de seguridad en el servidor.' },
        { status: 500 }
      );
    }
    return jsonNoStore(
      { error: 'No se pudo subir la imagen. Intenta nuevamente.' },
      { status: 500 }
    );
  }
}
