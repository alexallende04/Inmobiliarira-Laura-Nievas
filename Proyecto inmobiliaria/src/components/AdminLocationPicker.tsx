import { useEffect, useRef } from 'react';
import L from 'leaflet';

interface AdminLocationPickerProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

export function AdminLocationPicker({ lat, lng, onChange }: AdminLocationPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: 'custom-leaflet-pin-wrapper',
      html: `<div class="map-pin map-pin--venta is-active"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const marker = L.marker([lat, lng], {
      icon: pinIcon,
      draggable: true,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onChange(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
    });

    map.on('click', (event: L.LeafletMouseEvent) => {
      const { lat: clickedLat, lng: clickedLng } = event.latlng;
      marker.setLatLng([clickedLat, clickedLng]);
      onChange(Number(clickedLat.toFixed(6)), Number(clickedLng.toFixed(6)));
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current.panTo([lat, lng]);
    }
  }, [lat, lng]);

  return (
    <div className="admin-map-picker">
      <p className="admin-map-hint">
        Hacé clic en el mapa o arrastrá el pin rojo para fijar la ubicación exacta.
      </p>
      <div
        ref={containerRef}
        className="admin-map-canvas"
        role="region"
        aria-label="Selector de ubicación en el mapa"
      />
      <p className="admin-coords-readout">
        Coordenadas seleccionadas: <code>{lat.toFixed(5)}</code>, <code>{lng.toFixed(5)}</code>
      </p>
    </div>
  );
}
