import type { DeliveryMethod } from '@/lib/types';

// Coordenadas reales de referencia (Jumbilla, Bongará, Amazonas, Perú)
const JUMBILLA_COORDS = { lat: -5.9019, lng: -77.7989 };

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export interface GeoSuggestionResult {
  suggestedMethod: DeliveryMethod | null;
  zoneLabel: string;
  message: string;
  suggestedAddressHint?: string;
}

export function classifyPeruCoordinates(lat: number, lng: number): GeoSuggestionResult {
  const kmToJumbilla = haversineKm(lat, lng, JUMBILLA_COORDS.lat, JUMBILLA_COORDS.lng);

  // Zona cercana a Jumbilla / Bongará (<= 25 km)
  if (kmToJumbilla <= 25) {
    return {
      suggestedMethod: 'ESTABLECIMIENTO',
      zoneLabel: 'Cerca de Jumbilla',
      message: `Estás a unos ${Math.max(1, Math.round(kmToJumbilla))} km de Jumbilla: puedes recoger directo en nuestro establecimiento.`,
    };
  }

  // Región Amazonas (Chachapoyas, Bagua, Bagua Grande, Pedro Ruiz, Rodríguez de Mendoza, etc.)
  if (lat >= -7.05 && lat <= -2.95 && lng >= -78.85 && lng <= -77.05) {
    return {
      suggestedMethod: 'ETSA',
      zoneLabel: 'Región Amazonas',
      message: 'Detectamos tu ubicación dentro de Amazonas: te sugerimos envío por agencia ETSA.',
      suggestedAddressHint: 'Amazonas — Terminal ETSA',
    };
  }

  // Lima Metropolitana y Callao
  if (lat >= -12.6 && lat <= -11.55 && lng >= -77.3 && lng <= -76.55) {
    return {
      suggestedMethod: 'FRAMEL',
      zoneLabel: 'Lima Metropolitana',
      message: 'Detectamos tu ubicación en Lima: te sugerimos envío mediante empresa Framel.',
      suggestedAddressHint: 'Lima — Agencia Framel',
    };
  }

  return {
    suggestedMethod: null,
    zoneLabel: 'Otra ciudad',
    message:
      'Tu ubicación está fuera de Amazonas y Lima. Puedes elegir retiro en agencia ETSA (Amazonas), Framel (Lima) o consultarnos por el chat web.',
  };
}

export function detectDeliveryFromBrowser(): Promise<GeoSuggestionResult> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Tu navegador no permite detectar la ubicación automáticamente.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve(classifyPeruCoordinates(pos.coords.latitude, pos.coords.longitude));
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(
            new Error(
              'No diste permiso de ubicación. Puedes elegir tu modalidad manualmente arriba.'
            )
          );
          return;
        }
        reject(
          new Error(
            'No pudimos obtener tu ubicación en este momento. Elige tu modalidad manualmente.'
          )
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 }
    );
  });
}
