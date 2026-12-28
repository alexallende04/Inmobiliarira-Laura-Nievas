import { useEffect, useRef } from 'react';
import {
  Bath,
  BedDouble,
  Building2,
  Camera,
  Check,
  Heart,
  MapPin,
  Maximize,
  X,
} from 'lucide-react';
import type { Property } from '../types/property';
import { formatPrice, formatPropertyTypeLabel } from '../utils/filterProperties';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { PropertyImageCarousel } from './PropertyImageCarousel';
import { WhatsAppIcon } from './WhatsAppIcon';

interface PropertyDetailModalProps {
  property: Property | null;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onShowOnMap: (property: Property) => void;
}

export function PropertyDetailModal({
  property,
  isFavorite,
  onToggleFavorite,
  onClose,
  onShowOnMap,
}: PropertyDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (property && !dialog.open) {
      dialog.showModal();
    } else if (!property && dialog.open) {
      dialog.close();
    }
  }, [property]);

  if (!property) {
    return (
      <dialog
        ref={dialogRef}
        className="property-detail-dialog"
        aria-label="Detalle de propiedad"
      />
    );
  }

  const operationLabel = property.operation === 'venta' ? 'VENTA' : 'ALQUILER';
  const typeLabel = formatPropertyTypeLabel(property.type);
  const formattedPrice = formatPrice(property.price, property.currency, property.operation);
  const whatsappUrl = buildWhatsAppUrl(property);
  const galleryImages =
    property.images && property.images.length > 0 ? property.images : [property.imageUrl];
  const displayPhotoCount = Math.max(property.photoCount, galleryImages.length);

  return (
    <dialog
      ref={dialogRef}
      className="property-detail-dialog"
      aria-labelledby="detail-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="detail-modal-surface">
        <header className="detail-modal-header">
          <div className="detail-header-badges">
            <span
              className={`operation-badge-inline ${
                property.operation === 'venta'
                  ? 'operation-badge-inline--venta'
                  : 'operation-badge-inline--alquiler'
              }`}
            >
              {operationLabel}
            </span>
            <span className="detail-type-chip">{typeLabel}</span>
            {property.opportunityTag && (
              <span className="detail-opportunity-chip">{property.opportunityTag}</span>
            )}
          </div>

          <div className="detail-header-actions">
            <button
              type="button"
              className={`detail-icon-btn ${isFavorite ? 'is-favorited' : ''}`}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              onClick={() => onToggleFavorite(property.id)}
            >
              <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="detail-icon-btn"
              onClick={onClose}
              aria-label="Cerrar detalle de la propiedad"
              autoFocus
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="detail-modal-body">
          <div className="detail-media-column">
            <div className="detail-image-frame">
              <PropertyImageCarousel
                images={galleryImages}
                altBase={`${operationLabel} – ${property.title} en ${property.neighborhood}`}
                variant="detail"
              />
              <span className="detail-photo-pill">
                <Camera size={15} aria-hidden="true" />
                {displayPhotoCount} {displayPhotoCount === 1 ? 'foto' : 'fotos'}
              </span>
            </div>

            <div className="detail-location-card">
              <div className="detail-location-text">
                <MapPin size={18} className="detail-location-pin" aria-hidden="true" />
                <div>
                  <strong>{property.address}</strong>
                  <span>
                    {property.neighborhood}, {property.city}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="detail-map-btn"
                onClick={() => onShowOnMap(property)}
              >
                Ver en el mapa
              </button>
            </div>
          </div>

          <div className="detail-info-column">
            <p className="detail-price">{formattedPrice}</p>
            <h2 id="detail-dialog-title" className="detail-title">
              {property.title}
            </h2>

            <dl className="detail-specs-grid">
              <div className="detail-spec-box">
                <Building2 size={18} aria-hidden="true" />
                <div>
                  <dt>Tipo</dt>
                  <dd>{typeLabel}</dd>
                </div>
              </div>

              {property.bedrooms !== null && (
                <div className="detail-spec-box">
                  <BedDouble size={18} aria-hidden="true" />
                  <div>
                    <dt>Dormitorios</dt>
                    <dd>{property.bedrooms}</dd>
                  </div>
                </div>
              )}

              {property.bathrooms !== null && (
                <div className="detail-spec-box">
                  <Bath size={18} aria-hidden="true" />
                  <div>
                    <dt>Baños</dt>
                    <dd>{property.bathrooms}</dd>
                  </div>
                </div>
              )}

              <div className="detail-spec-box">
                <Maximize size={18} aria-hidden="true" />
                <div>
                  <dt>Superficie</dt>
                  <dd>{property.areaM2} m²</dd>
                </div>
              </div>
            </dl>

            {property.description && (
              <div className="detail-section-block">
                <h3>Descripción</h3>
                <p className="detail-description">{property.description}</p>
              </div>
            )}

            {property.features && property.features.length > 0 && (
              <div className="detail-section-block">
                <h3>Características destacadas</h3>
                <ul className="detail-features-list">
                  {property.features.map((feature) => (
                    <li key={feature}>
                      <Check size={14} aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="detail-cta-bar">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="whatsapp-cta-btn"
              >
                <WhatsAppIcon size={20} />
                Consultar por WhatsApp
              </a>
              <button type="button" className="detail-close-secondary" onClick={onClose}>
                Volver al listado
              </button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
