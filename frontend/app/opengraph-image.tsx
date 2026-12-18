import { ImageResponse } from 'next/og';

export const alt = 'Granja Jara — Aves ornamentales, huevos y servicio de incubación en Jumbilla, Amazonas';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(145deg, #264d32 0%, #1d3c27 100%)',
          color: '#ffffff',
          padding: '64px',
          position: 'relative',
          fontFamily: 'Georgia, serif',
        }}
      >
        {/* Marco interior sutil */}
        <div
          style={{
            position: 'absolute',
            top: 28,
            right: 28,
            bottom: 28,
            left: 28,
            borderRadius: 32,
            border: '2px solid rgba(255, 178, 0, 0.35)',
            display: 'flex',
          }}
        />

        {/* Halo dorado suave */}
        <div
          style={{
            position: 'absolute',
            width: 560,
            height: 360,
            borderRadius: 999,
            background: 'radial-gradient(circle, rgba(255,178,0,0.16) 0%, rgba(255,178,0,0) 70%)',
            display: 'flex',
          }}
        />

        {/* Emblema */}
        <div
          style={{
            width: 92,
            height: 92,
            borderRadius: 24,
            background: '#FFB200',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 28,
          }}
        >
          <svg
            width="52"
            height="52"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#264d32"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 20h10" />
            <path d="M10 20c5.5-2.5.8-6.4 3-10" />
            <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
            <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
          </svg>
        </div>

        {/* Etiqueta ubicación */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '8px 22px',
            borderRadius: 999,
            background: 'rgba(255, 178, 0, 0.14)',
            border: '1px solid rgba(255, 178, 0, 0.45)',
            color: '#FFB200',
            fontSize: 18,
            fontFamily: 'sans-serif',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: 20,
          }}
        >
          Jumbilla · Bongará · Amazonas · Perú
        </div>

        {/* Título */}
        <div
          style={{
            fontSize: 78,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            lineHeight: 1.05,
            marginBottom: 18,
            display: 'flex',
          }}
        >
          Granja Jara
        </div>

        {/* Subtítulo */}
        <div
          style={{
            fontSize: 30,
            color: '#e7f5f0',
            fontFamily: 'sans-serif',
            textAlign: 'center',
            maxWidth: 860,
            lineHeight: 1.35,
            marginBottom: 38,
            display: 'flex',
          }}
        >
          Aves ornamentales, huevos y servicio de incubación
        </div>

        {/* Sellos inferiores */}
        <div
          style={{
            display: 'flex',
            gap: 16,
            fontFamily: 'sans-serif',
            fontSize: 19,
            color: '#c9ebd8',
          }}
        >
          <div
            style={{
              display: 'flex',
              padding: '10px 22px',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.16)',
            }}
          >
            6 razas · 5 líneas Brahma
          </div>
          <div
            style={{
              display: 'flex',
              padding: '10px 22px',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.16)',
            }}
          >
            Envíos ETSA y Framel
          </div>
          <div
            style={{
              display: 'flex',
              padding: '10px 22px',
              borderRadius: 14,
              background: 'rgba(255, 178, 0, 0.2)',
              border: '1px solid rgba(255, 178, 0, 0.5)',
              color: '#FFB200',
              fontWeight: 700,
            }}
          >
            +51 928 311 309
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
