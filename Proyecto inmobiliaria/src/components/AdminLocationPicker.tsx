import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Link2, MapPin, Search } from 'lucide-react';
import {
  geocodeAddressNominatim,
  parseGoogleMapsCoordinates,
} from '../utils/locationParser';

interface AdminLocationPickerProps {
  lat: number;
  lng: number;
  address: string;
  neighborhood: string;
  city: string;
  manualPin: boolean;
  onChange: (lat: number, lng: number, source: 'manual' | 'auto' | 'google-maps') => void;
}

export function AdminLocationPicker({
  lat,
  lng,
  address,
  neighborhood,
  city,
  manualPin,
  onChange,
}: AdminLocationPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [geocoding, setGeocoding] = useState(false);
  const [locationStatus, setLocationStatus] = useState<{
    type: 'info' | 'ok' | 'warn';
    text: string;
  } | null>(null);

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
      setLocationStatus(null);
      onChangeRef.current(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)), 'manual');
    });

    map.on('click', (event: L.LeafletMouseEvent) => {
      const { lat: clickedLat, lng: clickedLng } = event.latlng;
      marker.setLatLng([clickedLat, clickedLng]);
      setLocationStatus(null);
      onChangeRef.current(
        Number(clickedLat.toFixed(6)),
        Number(clickedLng.toFixed(6)),
        'manual'
      );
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

  const runGeocode = async (signal?: AbortSignal) => {
    if (!address.trim() && !neighborhood.trim()) {
      setLocationStatus({
        type: 'warn',
        text: 'Completá Dirección o Barrio para ubicar la propiedad en el mapa.',
      });
      return;
    }

    setGeocoding(true);
    setLocationStatus({ type: 'info', text: 'Buscando ubicación en el mapa...' });

    try {
      const result = await geocodeAddressNominatim(address, neighborhood, city, signal);
      if (signal?.aborted) return;

      if (!result) {
        setLocationStatus({
          type: 'warn',
          text: 'No se encontró esa dirección exacta. Podés pegar el enlace de Google Maps o mover el pin.',
        });
        return;
      }

      onChangeRef.current(result.lat, result.lng, 'auto');
      if (mapRef.current) {
        mapRef.current.setView([result.lat, result.lng], result.precision === 'exact' ? 16 : 14);
      }

      setLocationStatus(
        result.precision === 'exact'
          ? { type: 'ok', text: 'Ubicación cargada automáticamente desde la dirección.' }
          : {
              type: 'info',
              text: 'Se centró en el barrio; podés ajustar el pin o pegar el link de Google Maps.',
            }
      );
    } catch (error) {
      if ((error as { name?: string })?.name === 'AbortError') return;
      setLocationStatus({
        type: 'warn',
        text: 'No se pudo consultar el mapa automático. Podés usar el link de Google Maps o mover el pin.',
      });
    } finally {
      if (!signal?.aborted) {
        setGeocoding(false);
      }
    }
  };

  // Geocodificación automática al escribir dirección/barrio si el pin no fue fijado manualmente
  useEffect(() => {
    if (manualPin) return;
    if (address.trim().length < 4 || neighborhood.trim().length < 3) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void runGeocode(controller.signal);
    }, 750);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address, neighborhood, city, manualPin]);

  const handleApplyGoogleMapsUrl = (rawValue?: string) => {
    const target = rawValue ?? googleMapsUrl;
    const parsed = parseGoogleMapsCoordinates(target);
    if (!parsed) {
      setLocationStatus({
        type: 'warn',
        text: 'Pegá una URL de Google Maps o coordenadas (ej: -31.4167, -64.1833).',
      });
      return;
    }

    if (!parsed.ok) {
      setLocationStatus({ type: 'warn', text: parsed.error });
      return;
    }

    onChangeRef.current(parsed.lat, parsed.lng, 'google-maps');
    if (mapRef.current) {
      mapRef.current.setView([parsed.lat, parsed.lng], 16);
    }
    setLocationStatus({
      type: 'ok',
      text: 'Ubicación aplicada desde Google Maps.',
    });
  };

  return (
    <div className="admin-map-picker">
      <div className="admin-location-tools">
        <div className="admin-location-header">
          <span className="admin-location-title">
            <MapPin size={16} aria-hidden="true" />
            Ubicación en el mapa
          </span>
          <button
            type="button"
            className="admin-locate-btn"
            onClick={() => void runGeocode()}
            disabled={geocoding}
          >
            <Search size={15} aria-hidden="true" />
            {geocoding ? 'Buscando...' : 'Ubicar por dirección'}
          </button>
        </div>

        <div className="admin-gmaps-row">
          <div className="admin-gmaps-input-wrap">
            <Link2 size={15} className="admin-gmaps-icon" aria-hidden="true" />
            <input
              type="text"
              aria-label="Pegar enlace de Google Maps"
              value={googleMapsUrl}
              onChange={(e) => {
                const next = e.target.value;
                setGoogleMapsUrl(next);
                const parsed = parseGoogleMapsCoordinates(next);
                if (parsed && parsed.ok) {
                  handleApplyGoogleMapsUrl(next);
                }
              }}
              placeholder="Opcional: pegá la URL de Google Maps (ej: .../@-31.41,-64.18,17z)"
            />
          </div>
          <button
            type="button"
            className="admin-gmaps-apply-btn"
            onClick={() => handleApplyGoogleMapsUrl()}
          >
            Aplicar link
          </button>
        </div>

        {locationStatus && (
          <p className={`admin-location-status admin-location-status--${locationStatus.type}`}>
            {locationStatus.text}
          </p>
        )}
      </div>

      <p className="admin-map-hint">
        Se ubica automáticamente al completar Dirección y Barrio, o podés pegar un link de Google Maps / mover el pin.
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
