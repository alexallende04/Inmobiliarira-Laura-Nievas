export interface ParsedCoordinates {
  lat: number;
  lng: number;
}

export type GoogleMapsParseResult =
  | { ok: true; lat: number; lng: number }
  | { ok: false; error: string }
  | null;

function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Extrae latitud y longitud desde una URL de Google Maps o un par "lat, lng".
 */
export function parseGoogleMapsCoordinates(rawInput: string): GoogleMapsParseResult {
  const input = rawInput.trim();
  if (!input) return null;

  if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(input)) {
    return {
      ok: false,
      error:
        'Ese enlace es abreviado. Abrilo en el navegador y copiá la URL completa de la barra de direcciones.',
    };
  }

  const patterns: RegExp[] = [
    // .../@-31.4167,-64.1833,17z
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    // ...!3d-31.4167!4d-64.1833
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    // ...?q=-31.4167,-64.1833 o ?ll=... o ?query=...
    /[?&](?:q|ll|query)=(-?\d+(?:\.\d+)?)(?:,|%2C|\s)+(-?\d+(?:\.\d+)?)/i,
    // Coordenadas pegadas directo: -31.4167, -64.1833
    /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/,
  ];

  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match) {
      const lat = Number(match[1]);
      const lng = Number(match[2]);
      if (isValidLatLng(lat, lng)) {
        return {
          ok: true,
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
        };
      }
    }
  }

  return {
    ok: false,
    error:
      'No se encontraron coordenadas en ese enlace. Copiá la URL completa de Google Maps (ej: .../@-31.41,-64.18,17z).',
  };
}

export interface GeocodeResult {
  lat: number;
  lng: number;
  precision: 'exact' | 'neighborhood';
}

/**
 * Consulta Nominatim (OpenStreetMap) para obtener coordenadas desde dirección y barrio.
 */
export async function geocodeAddressNominatim(
  address: string,
  neighborhood: string,
  city: string,
  signal?: AbortSignal
): Promise<GeocodeResult | null> {
  const cleanAddress = address.trim();
  const cleanNeighborhood = neighborhood.trim();
  const cleanCity = city.trim() || 'Córdoba';

  const queryNominatim = async (query: string): Promise<ParsedCoordinates | null> => {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ar&q=${encodeURIComponent(
      query
    )}`;
    const response = await fetch(url, {
      signal,
      headers: {
        Accept: 'application/json',
      },
    });
    if (!response.ok) return null;
    const results = (await response.json()) as Array<{ lat: string; lon: string }>;
    if (!Array.isArray(results) || results.length === 0) return null;
    const lat = Number(results[0].lat);
    const lng = Number(results[0].lon);
    if (!isValidLatLng(lat, lng)) return null;
    return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
  };

  if (cleanAddress) {
    const fullParts = [cleanAddress, cleanNeighborhood, cleanCity, 'Córdoba, Argentina'].filter(
      Boolean
    );
    const exactMatch = await queryNominatim(fullParts.join(', '));
    if (exactMatch) {
      return { ...exactMatch, precision: 'exact' };
    }
  }

  if (cleanNeighborhood) {
    const barrioMatch = await queryNominatim(
      `${cleanNeighborhood}, ${cleanCity}, Córdoba, Argentina`
    );
    if (barrioMatch) {
      return { ...barrioMatch, precision: 'neighborhood' };
    }
  }

  return null;
}
