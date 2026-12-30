import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ChevronLeft, ChevronRight, Eye, Maximize2, Minimize2 } from 'lucide-react';
import type { Property } from '../types/property';
import { formatCardPrice, formatPropertyTypeLabel } from '../utils/filterProperties';
import { sanitizeImageUrl } from '../utils/urlSafety';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface PropertyMapProps {
  properties: Property[];
  selectedId: string | null;
  onSelectProperty: (id: string) => void;
  onOpenDetails?: (property: Property) => void;
}

const CORDOBA_CENTER: [number, number] = [-31.408, -64.198];

function createMarkerIcon(property: Property, isSelected: boolean): L.DivIcon {
  const isVenta = property.operation === 'venta';
  const colorClass = isVenta ? 'map-pin--venta' : 'map-pin--alquiler';
  const activeClass = isSelected ? 'is-active' : '';
  const glyph =
    property.type === 'casa'
      ? '<path d="M4 10.5 10 5l6 5.5v6.5h-4v-4H8v4H4z" fill="currentColor"/>'
      : property.type === 'departamento'
        ? '<path d="M5 17V4h10v13h-3v-3H8v3H5zm2-10v2h2V7H7zm4 0v2h2V7h-2zm-4 4v2h2v-2H7zm4 0v2h2v-2h-2z" fill="currentColor"/>'
        : '<path d="M4 14 10 6l6 8-6 3-6-3z" fill="currentColor"/>';

  return L.divIcon({
    className: 'custom-leaflet-pin-wrapper',
    html: `<div class="map-pin ${colorClass} ${activeClass}">
      <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">${glyph}</svg>
    </div>`,
    iconSize: isSelected ? [36, 36] : [30, 30],
    iconAnchor: isSelected ? [18, 18] : [15, 15],
    popupAnchor: [0, -16],
  });
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildPopupHtml(property: Property): string {
  const op = property.operation === 'venta' ? 'VENTA' : 'ALQUILER';
  const price = formatCardPrice(property.price, property.currency, property.operation);
  const typeLabel = formatPropertyTypeLabel(property.type);
  const specsParts: string[] = [];
  if (property.bedrooms !== null) specsParts.push(`Dorm: ${property.bedrooms}`);
  if (property.bathrooms !== null) specsParts.push(`Baños: ${property.bathrooms}`);
  specsParts.push(`M2: ${property.areaM2}`);

  return `
    <div class="map-popup-card">
      <div class="map-popup-media">
        <img src="${escapeHtml(sanitizeImageUrl(property.imageUrl))}" alt="${escapeHtml(property.title)}" />
        <span class="map-popup-badge map-popup-badge--${property.operation}">${op}</span>
        <span class="map-popup-price">${escapeHtml(price)}${property.currency === 'USD' ? ' USD' : ''}</span>
      </div>
      <div class="map-popup-body">
        <strong>${escapeHtml(property.title)}</strong>
        <p class="map-popup-address">${escapeHtml(property.address)} · ${escapeHtml(property.neighborhood)}</p>
        <p class="map-popup-specs">${escapeHtml(specsParts.join(' · '))} · ${escapeHtml(typeLabel)}</p>
        <div class="map-popup-actions">
          <a href="${escapeHtml(buildWhatsAppUrl(property))}" target="_blank" rel="noopener noreferrer" class="map-popup-wa">WhatsApp</a>
          <button type="button" class="map-popup-details-btn">Ver detalle</button>
        </div>
      </div>
    </div>
  `;
}

export function PropertyMap({
  properties,
  selectedId,
  onSelectProperty,
  onOpenDetails,
}: PropertyMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const [isExpanded, setIsExpanded] = useState(false);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: CORDOBA_CENTER,
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      markersByIdRef.current.clear();
    };
  }, []);

  // Re-invalidate size when expanded state toggles
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [isExpanded]);

  // Sync markers with filtered properties
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markersByIdRef.current.clear();

    if (properties.length === 0) {
      map.setView(CORDOBA_CENTER, 12);
      return;
    }

    const bounds = L.latLngBounds([]);

    properties.forEach((property) => {
      const isSelected = property.id === selectedId;
      const marker = L.marker([property.lat, property.lng], {
        icon: createMarkerIcon(property, isSelected),
        title: `${property.operation.toUpperCase()} – ${property.title}`,
      });

      marker.bindPopup(buildPopupHtml(property), {
        maxWidth: 260,
        className: 'inmo-leaflet-popup',
      });

      marker.on('click', () => {
        onSelectProperty(property.id);
      });

      marker.on('popupopen', (event) => {
        const popupEl = event.popup.getElement();
        const detailsBtn = popupEl?.querySelector('.map-popup-details-btn');
        if (detailsBtn) {
          detailsBtn.addEventListener(
            'click',
            () => {
              onOpenDetails?.(property);
            },
            { once: true }
          );
        }
      });

      marker.addTo(layer);
      markersByIdRef.current.set(property.id, marker);
      bounds.extend([property.lat, property.lng]);
    });

    if (!selectedId) {
      if (properties.length === 1) {
        map.setView([properties[0].lat, properties[0].lng], 14);
      } else {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
      }
    }
  }, [properties, selectedId, onSelectProperty, onOpenDetails]);

  // Focus selected marker popup when selectedId changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedId) return;

    const marker = markersByIdRef.current.get(selectedId);
    const prop = properties.find((item) => item.id === selectedId);
    if (marker && prop) {
      map.panTo([prop.lat, prop.lng], { animate: true });
      marker.openPopup();
    }
  }, [selectedId, properties]);

  const handleCycle = (direction: -1 | 1) => {
    if (properties.length === 0) return;
    const currentIndex = properties.findIndex((p) => p.id === selectedId);
    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + direction + properties.length) % properties.length;
    onSelectProperty(properties[nextIndex].id);
  };

  const handleFitAll = () => {
    const map = mapInstanceRef.current;
    if (!map || properties.length === 0) return;
    const bounds = L.latLngBounds(properties.map((p) => [p.lat, p.lng] as [number, number]));
    map.closePopup();
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
  };

  return (
    <section
      ref={wrapperRef}
      className={`map-section ${isExpanded ? 'is-expanded' : ''}`}
      aria-label="Mapa de propiedades en Córdoba"
    >
      <div className="map-top-controls" role="toolbar" aria-label="Controles del mapa">
        <button type="button" className="map-ctrl-btn" onClick={handleFitAll}>
          <Eye size={14} aria-hidden="true" />
          Ver todas ({properties.length})
        </button>
        <button
          type="button"
          className="map-ctrl-btn"
          onClick={() => handleCycle(-1)}
          disabled={properties.length === 0}
        >
          <ChevronLeft size={14} aria-hidden="true" />
          Anterior
        </button>
        <button
          type="button"
          className="map-ctrl-btn"
          onClick={() => handleCycle(1)}
          disabled={properties.length === 0}
        >
          Siguiente
          <ChevronRight size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="map-ctrl-btn"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-pressed={isExpanded}
        >
          {isExpanded ? (
            <>
              <Minimize2 size={14} aria-hidden="true" />
              Reducir
            </>
          ) : (
            <>
              <Maximize2 size={14} aria-hidden="true" />
              Pantalla completa
            </>
          )}
        </button>
      </div>

      <div
        ref={mapContainerRef}
        className="leaflet-map-canvas"
        role="region"
        aria-label="Mapa interactivo de ubicaciones"
      />

      {properties.length === 0 && (
        <div className="map-empty-overlay" role="status">
          No hay propiedades que coincidan con los filtros actuales.
        </div>
      )}
    </section>
  );
}
