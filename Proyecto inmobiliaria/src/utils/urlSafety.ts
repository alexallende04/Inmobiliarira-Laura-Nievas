const FALLBACK_IMAGE_URL = '/images/prop-alta-cordoba.svg';

/**
 * Valida que una URL de imagen use únicamente rutas relativas seguras (`/`)
 * o protocolos `https:` / `http:`, bloqueando esquemas peligrosos como `javascript:`.
 */
export function isSafeImageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeImageUrl(rawUrl: string, fallback = FALLBACK_IMAGE_URL): string {
  return isSafeImageUrl(rawUrl) ? rawUrl.trim() : fallback;
}
