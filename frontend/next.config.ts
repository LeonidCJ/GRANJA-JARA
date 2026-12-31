import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

function parseSupabaseOrigins(rawUrl: string | undefined): {
  httpOrigin: string;
  wsOrigin: string;
} {
  if (!rawUrl) return { httpOrigin: '', wsOrigin: '' };
  try {
    const parsed = new URL(rawUrl.trim());
    const allowedProtocol =
      parsed.protocol === 'https:' || (isDev && parsed.protocol === 'http:');
    if (!allowedProtocol || !parsed.host) {
      return { httpOrigin: '', wsOrigin: '' };
    }
    const httpOrigin = `${parsed.protocol}//${parsed.host}`;
    const wsProtocol = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsOrigin = `${wsProtocol}//${parsed.host}`;
    return { httpOrigin, wsOrigin };
  } catch {
    return { httpOrigin: '', wsOrigin: '' };
  }
}

function parseDevAllowedOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const { httpOrigin: supabaseHttpOrigin, wsOrigin: supabaseWsOrigin } = parseSupabaseOrigins(
  process.env.NEXT_PUBLIC_SUPABASE_URL
);

const imgSrc = ["'self'", 'data:', 'blob:', ...(supabaseHttpOrigin ? [supabaseHttpOrigin] : [])].join(
  ' '
);
const connectSrc = [
  "'self'",
  ...(supabaseHttpOrigin ? [supabaseHttpOrigin] : []),
  ...(supabaseWsOrigin ? [supabaseWsOrigin] : []),
].join(' ');

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src ${imgSrc}`,
  "font-src 'self' data:",
  `connect-src ${connectSrc}`,
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(!isDev ? ['upgrade-insecure-requests'] : []),
].join('; ');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ['localhost:3000', ...parseDevAllowedOrigins(process.env.DEV_ALLOWED_ORIGINS)],
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
          ...(!isDev
            ? [
                {
                  key: 'Strict-Transport-Security',
                  value: 'max-age=31536000; includeSubDomains',
                },
              ]
            : []),
        ],
      },
      {
        source: '/pedido/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
        ],
      },
    ];
  },
};

export default nextConfig;
