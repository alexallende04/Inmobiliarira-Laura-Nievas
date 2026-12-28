import { Camera, ChevronRight, Heart } from 'lucide-react';
import type { Property } from '../types/property';
import { formatCardPrice, formatPropertyTypeLabel } from '../utils/filterProperties';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { PropertyImageCarousel } from './PropertyImageCarousel';
import { WhatsAppIcon } from './WhatsAppIcon';

interface PropertyCardProps {
  property: Property;
  isFavorite: boolean;
  isSelected?: boolean;
  onToggleFavorite: (id: string) => void;
  onInspectProperty?: (property: Property) => void;
}

export function PropertyCard({
  property,
  isFavorite,
  isSelected = false,
  onToggleFavorite,
  onInspectProperty,
}: PropertyCardProps) {
  const operationLabel = property.operation === 'venta' ? 'VENTA' : 'ALQUILER';
  const typeLabel = formatPropertyTypeLabel(property.type);
  const priceText = formatCardPrice(property.price, property.currency, property.operation);
  const whatsappUrl = buildWhatsAppUrl(property);
  const galleryImages =
    property.images && property.images.length > 0 ? property.images : [property.imageUrl];
  const displayPhotoCount = Math.max(property.photoCount, galleryImages.length);

  return (
    <article
      className={`property-card ${isSelected ? 'is-selected' : ''}`}
      aria-labelledby={`prop-title-${property.id}`}
    >
      {/* Media region */}
      <div className="property-card-media">
        <PropertyImageCarousel
          images={galleryImages}
          altBase={`${operationLabel} – ${property.title} en ${property.neighborhood}`}
          variant="card"
        />

        <span
          className={`operation-badge ${
            property.operation === 'venta' ? 'operation-badge--venta' : 'operation-badge--alquiler'
          }`}
        >
          {operationLabel}
        </span>

        {property.opportunityTag && (
          <span className="opportunity-pill">{property.opportunityTag}</span>
        )}

        <div className="media-bottom-bar">
          <span className="price-overlay">
            {priceText}
            {property.currency === 'USD' && (
              <span className="price-currency-hint"> USD</span>
            )}
          </span>

          <div className="media-actions">
            <button
              type="button"
              className={`media-icon-btn ${isFavorite ? 'is-favorited' : ''}`}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              onClick={() => onToggleFavorite(property.id)}
            >
              <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
            <span
              className="media-icon-badge"
              aria-label={`${displayPhotoCount} fotos disponibles`}
              title={`${displayPhotoCount} fotos`}
            >
              <Camera size={16} aria-hidden="true" />
              <span className="photo-count">{displayPhotoCount}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Header region */}
      <h3 id={`prop-title-${property.id}`} className="property-card-title">
        {operationLabel} – {property.title}
      </h3>

      {/* Content region (ubicacion + specs) */}
      <div className="property-card-content">
        <p className="property-card-address">
          {property.address} · {property.neighborhood}
        </p>

        <dl className="property-card-specs">
          {property.bedrooms !== null && (
            <div className="spec-item">
              <dt>Dormitorios:</dt>
              <dd>{property.bedrooms}</dd>
            </div>
          )}
          {property.bathrooms !== null && (
            <div className="spec-item">
              <dt>Baños:</dt>
              <dd>{property.bathrooms}</dd>
            </div>
          )}
          <div className="spec-item">
            <dt>M2:</dt>
            <dd>{property.areaM2}</dd>
          </div>
        </dl>
      </div>

      {/* Footer region */}
      <footer className="property-card-footer">
        <span className="property-card-type">{typeLabel}</span>

        <div className="property-card-actions">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-icon-btn"
            aria-label={`Consultar por WhatsApp sobre ${property.title}`}
            title="Consultar por WhatsApp"
          >
            <WhatsAppIcon size={19} />
          </a>

          <button
            type="button"
            className="details-btn"
            onClick={() => onInspectProperty?.(property)}
          >
            Detalles
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      </footer>
    </article>
  );
}
