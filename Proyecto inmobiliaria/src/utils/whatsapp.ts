import type { Property } from '../types/property';
import { formatPrice } from './filterProperties';

/**
 * Número oficial de WhatsApp de Laura Nievas (Córdoba, Argentina: +54 9 351 3589202).
 */
export const WHATSAPP_NUMBER = '5493513589202';

export function buildWhatsAppUrl(property: Property): string {
  const operationLabel = property.operation === 'venta' ? 'en VENTA' : 'en ALQUILER';
  const priceText = formatPrice(property.price, property.currency, property.operation);

  const welcomeMessage =
    `¡Hola Laura! Qué gusto saludarte 😊 Estuve viendo tu sitio web y me gustaría consultar por esta propiedad ${operationLabel}: "${property.title}" en ${property.address} (${property.neighborhood}), publicada a ${priceText}. ¿Me podrías brindar más detalles o coordinar una visita? ¡Muchas gracias!`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(welcomeMessage)}`;
}
