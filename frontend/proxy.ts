import { NextResponse, type NextRequest } from 'next/server';
import {
  clearSessionCookie,
  SessionSecretConfigError,
  setSessionCookie,
} from '@/lib/server/auth-cookies';
import { evaluateAdminProxyAccess } from '@/lib/server/supabase-server';

export async function proxy(request: NextRequest): Promise<NextResponse> {
  try {
    const decision = await evaluateAdminProxyAccess(request);

    if (decision.action === 'redirect' && decision.destination) {
      const response = NextResponse.redirect(
        new URL(decision.destination, request.url),
        307
      );
      response.headers.set('Cache-Control', 'private, no-store');
      if (decision.clearAdminCookie) {
        clearSessionCookie(response, request, 'admin');
      } else if (decision.refreshedSession) {
        await setSessionCookie(response, request, 'admin', decision.refreshedSession);
      }
      return response;
    }

    const response = NextResponse.next();
    response.headers.set('Cache-Control', 'private, no-store');
    if (decision.addNoIndex) {
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }
    if (decision.clearAdminCookie) {
      clearSessionCookie(response, request, 'admin');
    } else if (decision.refreshedSession) {
      await setSessionCookie(response, request, 'admin', decision.refreshedSession);
    }
    return response;
  } catch (err) {
    if (err instanceof SessionSecretConfigError) {
      return NextResponse.json(
        { error: 'Error de configuración de seguridad en el servidor.' },
        { status: 500, headers: { 'Cache-Control': 'private, no-store' } }
      );
    }

    const pathname = request.nextUrl.pathname;
    if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) {
      const response = NextResponse.next();
      response.headers.set('Cache-Control', 'private, no-store');
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return response;
    }

    const response = NextResponse.redirect(new URL('/admin/login', request.url), 307);
    response.headers.set('Cache-Control', 'private, no-store');
    clearSessionCookie(response, request, 'admin');
    return response;
  }
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
