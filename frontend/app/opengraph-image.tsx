import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';

export const alt =
  'Granja Jara — Aves ornamentales, huevos y servicio de incubación en Jumbilla, Amazonas';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const logoBase64 = readFileSync(
  path.join(process.cwd(), 'public', 'images', 'logo-granja-jara.png')
).toString('base64');
const logoDataUri = `data:image/png;base64,${logoBase64}`;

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
          background: 'linear-gradient(145deg, #2d5c3b 0%, #264d32 50%, #17331f 100%)',
          color: '#ffffff',
          position: 'relative',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Marco interior sutil para tarjetas panorámicas */}
        <div
          style={{
            position: 'absolute',
            top: 28,
            right: 28,
            bottom: 28,
            left: 28,
            borderRadius: 32,
            border: '2px solid rgba(255, 178, 0, 0.28)',
            display: 'flex',
          }}
        />

        {/* Luz cálida centrada detrás del logo */}
        <div
          style={{
            position: 'absolute',
            width: 540,
            height: 540,
            borderRadius: 999,
            background:
              'radial-gradient(circle, rgba(255, 178, 0, 0.22) 0%, rgba(255, 178, 0, 0) 68%)',
            display: 'flex',
          }}
        />

        {/* Zona segura cuadrada (560x560) para que WhatsApp nunca corte el diseño */}
        <div
          style={{
            width: 560,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Logo oficial Granja Jara (PNG transparente sobre aro dorado) */}
          <div
            style={{
              width: 268,
              height: 268,
              borderRadius: 999,
              border: '5px solid rgba(255, 178, 0, 0.9)',
              background: 'rgba(20, 44, 28, 0.55)',
              boxShadow: '0 22px 48px rgba(0, 0, 0, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 28,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoDataUri}
              alt="Logo oficial de Granja Jara"
              width={236}
              height={236}
              style={{
                width: 236,
                height: 236,
                objectFit: 'contain',
                borderRadius: 999,
              }}
            />
          </div>

          {/* Marca principal */}
          <div
            style={{
              fontSize: 74,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              lineHeight: 1.05,
              color: '#F9F7F2',
              display: 'flex',
              marginBottom: 14,
            }}
          >
            Granja Jara
          </div>

          {/* Ubicación concisa */}
          <div
            style={{
              fontSize: 25,
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#FFB200',
              display: 'flex',
            }}
          >
            Jumbilla · Amazonas
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
