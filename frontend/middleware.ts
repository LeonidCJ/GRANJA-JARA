import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const userStr = request.cookies.get('user')?.value;
  const user = userStr ? JSON.parse(userStr) : null;

  const { pathname } = request.nextUrl;
  console.log('Middleware Path:', pathname, 'User:', user?.role);

  // 0. Redirigir STAFF fuera de las áreas públicas comerciales
  const isPublicRoute = pathname === '/' || pathname.startsWith('/catalogo') || pathname === '/nosotros' || pathname === '/aves';

  if (isPublicRoute && token && user) {
    if (user.role === 'ADMINISTRADOR') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    if (user.role === 'OPERARIO') return NextResponse.redirect(new URL('/campo', request.url));
  }

  // 1. Proteger rutas de OPERARIO
  if (pathname.startsWith('/campo')) {
    if (user?.role === 'OPERARIO') return NextResponse.next();
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Proteger rutas de ADMINISTRADOR
  if (pathname.startsWith('/admin')) {
    if (user?.role === 'ADMINISTRADOR') {
      if (pathname === '/admin') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 3. Redirigir si ya está logueado e intenta ir al login
  if (pathname === '/login' && token && user) {
    if (user.role === 'ADMINISTRADOR') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    if (user.role === 'OPERARIO') return NextResponse.redirect(new URL('/campo', request.url));
    return NextResponse.redirect(new URL('/catalogo', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/catalogo/:path*',
    '/nosotros',
    '/aves',
    '/admin',
    '/admin/:path*',
    '/campo',
    '/campo/:path*',
    '/login',
    '/rastreo',
    '/rastreo/:path*'
  ],
};
