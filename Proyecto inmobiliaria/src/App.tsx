import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Sparkles } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { PropertyMap } from './components/PropertyMap';
import { Sidebar } from './components/Sidebar';
import { PROPERTIES } from './data/properties';
import { fetchProperties } from './services/propertiesService';
import {
  type ActiveTab,
  DEFAULT_FILTERS,
  type Property,
  type PropertyFilters,
} from './types/property';
import { filterProperties } from './utils/filterProperties';

function checkIsAdminRoute(): boolean {
  return window.location.pathname === '/admin' || window.location.hash === '#admin';
}

export function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminRoute);
  const [properties, setProperties] = useState<Property[]>(PROPERTIES);
  const [loadingProperties, setLoadingProperties] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('inicio');
  const [filtersByTab, setFiltersByTab] = useState<Record<ActiveTab, PropertyFilters>>({
    inicio: { ...DEFAULT_FILTERS },
    ventas: { ...DEFAULT_FILTERS },
    alquileres: { ...DEFAULT_FILTERS },
  });
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set());
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [detailProperty, setDetailProperty] = useState<Property | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mapWrapperRef = useRef<HTMLDivElement>(null);

  const loadProperties = useCallback(async () => {
    setLoadingProperties(true);
    setLoadError(null);
    try {
      const result = await fetchProperties();
      setProperties(result.properties);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : 'No se pudieron cargar las propiedades.'
      );
    } finally {
      setLoadingProperties(false);
    }
  }, []);

  useEffect(() => {
    void loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    const handlePopState = () => {
      setIsAdminRoute(checkIsAdminRoute());
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const navigateToAdmin = useCallback(() => {
    window.history.pushState({}, '', '/admin');
    setIsAdminRoute(true);
  }, []);

  const navigateToPublic = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
  }, []);

  const currentFilters = filtersByTab[activeTab];

  const neighborhoods = useMemo(
    () =>
      Array.from(new Set(properties.map((property) => property.neighborhood))).sort((a, b) =>
        a.localeCompare(b, 'es')
      ),
    [properties]
  );

  const counts = useMemo(() => {
    const ventas = properties.filter((p) => p.operation === 'venta').length;
    const alquileres = properties.filter((p) => p.operation === 'alquiler').length;
    const opportunities = properties.filter((p) => p.isWeeklyOpportunity).length;
    return {
      all: properties.length,
      ventas,
      alquileres,
      opportunities,
    };
  }, [properties]);

  const filteredProperties = useMemo(
    () => filterProperties(properties, activeTab, currentFilters),
    [properties, activeTab, currentFilters]
  );

  const weeklyOpportunities = useMemo(() => {
    const allWeekly = properties.filter((p) => p.isWeeklyOpportunity).slice(0, 5);
    const filteredIds = new Set(filteredProperties.map((p) => p.id));
    return allWeekly.filter((p) => filteredIds.has(p.id));
  }, [properties, filteredProperties]);

  const handleChangeTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setSelectedPropertyId(null);
  };

  const handleUpdateFilters = (next: PropertyFilters) => {
    setFiltersByTab((prev) => ({
      ...prev,
      [activeTab]: next,
    }));
    setSelectedPropertyId(null);
  };

  const handleResetFilters = () => {
    setFiltersByTab((prev) => ({
      ...prev,
      [activeTab]: { ...DEFAULT_FILTERS },
    }));
    setSelectedPropertyId(null);
  };

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleInspectProperty = useCallback((property: Property) => {
    setSelectedPropertyId(property.id);
    setDetailProperty(property);
  }, []);

  const handleShowPropertyOnMap = useCallback((property: Property) => {
    setDetailProperty(null);
    setActiveTab('inicio');
    setSelectedPropertyId(property.id);
    window.setTimeout(() => {
      if (mapWrapperRef.current) {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        mapWrapperRef.current.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'nearest',
        });
      }
    }, 80);
  }, []);

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId) ?? null,
    [properties, selectedPropertyId]
  );

  if (isAdminRoute) {
    return (
      <AdminPanel
        properties={properties}
        onRefresh={loadProperties}
        onBackToSite={navigateToPublic}
      />
    );
  }

  const pageHeading =
    activeTab === 'inicio'
      ? 'Inicio — Mapa y Oportunidades de la Semana'
      : activeTab === 'ventas'
        ? 'Propiedades en Venta'
        : 'Propiedades en Alquiler';

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>

      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleChangeTab}
        counts={counts}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenAdmin={navigateToAdmin}
      />

      <div className="workspace-column">
        <header className="top-header">
          <div className="top-header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Abrir menú de navegación"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={22} aria-hidden="true" />
            </button>
            <img
              src="/images/logo-laura-nievas.png"
              alt="Laura Nievas — Servicios Inmobiliarios"
              className="mobile-header-logo"
            />
            <h1 className="page-title">{pageHeading}</h1>
          </div>

          <div className="top-header-tabs" role="tablist" aria-label="Cambio rápido de sección">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'inicio'}
              className={`header-tab-pill ${activeTab === 'inicio' ? 'is-active' : ''}`}
              onClick={() => handleChangeTab('inicio')}
            >
              Inicio
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ventas'}
              className={`header-tab-pill ${activeTab === 'ventas' ? 'is-active' : ''}`}
              onClick={() => handleChangeTab('ventas')}
            >
              Ventas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'alquileres'}
              className={`header-tab-pill ${activeTab === 'alquileres' ? 'is-active' : ''}`}
              onClick={() => handleChangeTab('alquileres')}
            >
              Alquileres
            </button>
          </div>
        </header>

        <FilterBar
          activeTab={activeTab}
          filters={currentFilters}
          neighborhoods={neighborhoods}
          onChangeFilters={handleUpdateFilters}
          onReset={handleResetFilters}
          totalResults={filteredProperties.length}
        />

        <main id="main-content" className="main-content" tabIndex={-1}>
          {loadError && (
            <div className="public-load-error" role="alert">
              {loadError}
            </div>
          )}

          {activeTab === 'inicio' && (
            <>
              <div ref={mapWrapperRef} className="map-wrapper">
                <PropertyMap
                  properties={filteredProperties}
                  selectedId={selectedPropertyId}
                  onSelectProperty={setSelectedPropertyId}
                  onOpenDetails={handleInspectProperty}
                />
              </div>

              <section
                className="properties-section"
                aria-labelledby="opportunities-heading"
              >
                <div className="section-header-centered">
                  <h2 id="opportunities-heading" className="section-title">
                    <Sparkles size={19} className="section-title-icon" aria-hidden="true" />
                    OPORTUNIDADES DE LA SEMANA
                  </h2>
                  <p className="section-subtitle">
                    {loadingProperties
                      ? 'Cargando propiedades...'
                      : `Mostrando ${weeklyOpportunities.length} de 5 oportunidades destacadas en venta y alquiler`}
                  </p>
                </div>

                {weeklyOpportunities.length > 0 ? (
                  <div className="properties-grid">
                    {weeklyOpportunities.map((property) => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        isFavorite={favorites.has(property.id)}
                        isSelected={selectedPropertyId === property.id}
                        onToggleFavorite={handleToggleFavorite}
                        onInspectProperty={handleInspectProperty}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state" role="status">
                    <p>
                      Ninguna de las 5 oportunidades de esta semana coincide con los filtros actuales.
                    </p>
                    <button type="button" className="details-btn" onClick={handleResetFilters}>
                      Ver todas las oportunidades
                    </button>
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab !== 'inicio' && (
            <section
              className="properties-section"
              aria-labelledby="catalog-heading"
            >
              <div className="section-header-row">
                <div>
                  <h2 id="catalog-heading" className="section-title section-title--left">
                    {activeTab === 'ventas'
                      ? 'PROPIEDADES EN VENTA'
                      : 'PROPIEDADES EN ALQUILER'}
                  </h2>
                  <p className="section-subtitle">
                    Departamentos, casas y terrenos disponibles en Córdoba
                  </p>
                </div>

                {selectedProperty && (
                  <div className="selection-banner" role="status">
                    <span>
                      Seleccionada: <strong>{selectedProperty.address}</strong> ({selectedProperty.neighborhood})
                    </span>
                    <button
                      type="button"
                      className="selection-map-link"
                      onClick={() => {
                        setActiveTab('inicio');
                        setSelectedPropertyId(selectedProperty.id);
                      }}
                    >
                      Ver en el mapa
                    </button>
                  </div>
                )}
              </div>

              {filteredProperties.length > 0 ? (
                <div className="properties-grid">
                  {filteredProperties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      isFavorite={favorites.has(property.id)}
                      isSelected={selectedPropertyId === property.id}
                      onToggleFavorite={handleToggleFavorite}
                      onInspectProperty={handleInspectProperty}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state" role="status">
                  <p>No se encontraron propiedades con los filtros seleccionados.</p>
                  <button type="button" className="details-btn" onClick={handleResetFilters}>
                    Restablecer filtros
                  </button>
                </div>
              )}
            </section>
          )}
        </main>

        <Footer onSelectTab={handleChangeTab} />
      </div>

      <PropertyDetailModal
        property={detailProperty}
        isFavorite={detailProperty ? favorites.has(detailProperty.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setDetailProperty(null)}
        onShowOnMap={handleShowPropertyOnMap}
      />
    </div>
  );
}

export default App;
