import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import type { ActiveTab, PropertyFilters, PropertyType } from '../types/property';

interface FilterBarProps {
  activeTab: ActiveTab;
  filters: PropertyFilters;
  neighborhoods: string[];
  onChangeFilters: (next: PropertyFilters) => void;
  onReset: () => void;
  totalResults: number;
}

export function FilterBar({
  activeTab,
  filters,
  neighborhoods,
  onChangeFilters,
  onReset,
  totalResults,
}: FilterBarProps) {
  const updateField = <K extends keyof PropertyFilters>(key: K, value: PropertyFilters[K]) => {
    onChangeFilters({
      ...filters,
      [key]: value,
    });
  };

  const hasActiveFilters =
    filters.propertyType !== 'todos' ||
    filters.locationQuery.trim() !== '' ||
    filters.neighborhood !== 'todos' ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.minArea !== '' ||
    filters.maxArea !== '' ||
    (activeTab === 'inicio' && filters.currency !== 'todas');

  const priceUnitLabel =
    activeTab === 'ventas'
      ? 'USD'
      : activeTab === 'alquileres'
        ? 'ARS'
        : filters.currency === 'todas'
          ? 'Monto'
          : filters.currency;

  return (
    <search aria-label="Búsqueda y filtros de propiedades">
      <form
        className="search-filter-shell"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        {/* Franja roja superior inspirada en la captura */}
        <div className="crimson-search-bar">
          <div className="crimson-search-inner">
            <label htmlFor="location-search" className="visually-hidden">
              Buscar ciudad, barrio o dirección
            </label>
            <div className="search-input-wrap">
              <Search size={18} className="search-input-icon" aria-hidden="true" />
              <input
                id="location-search"
                name="locationQuery"
                type="search"
                value={filters.locationQuery}
                onChange={(e) => updateField('locationQuery', e.target.value)}
                placeholder="Buscar ciudad, barrio o dirección (ej: Alta Córdoba, Sucre)..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
              />
            </div>
            <button type="submit" className="search-submit-btn" aria-label="Aplicar búsqueda">
              <Search size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Panel de filtros convencionales */}
        <div className="filters-panel">
          <div className="filters-panel-header">
            <span className="filters-heading">
              <SlidersHorizontal size={16} aria-hidden="true" />
              Filtros
            </span>
            <div className="filters-status-group">
              <span className="filters-results-count" role="status" aria-live="polite">
                {totalResults} {totalResults === 1 ? 'propiedad' : 'propiedades'}
              </span>
              {hasActiveFilters && (
                <button type="button" className="filters-reset-btn" onClick={onReset}>
                  <RotateCcw size={14} aria-hidden="true" />
                  Limpiar
                </button>
              )}
            </div>
          </div>

          <div className="filters-grid">
            {/* Tipo de vivienda */}
            <div className="filter-field">
              <label htmlFor="filter-type">Tipo de vivienda</label>
              <select
                id="filter-type"
                name="propertyType"
                value={filters.propertyType}
                onChange={(e) =>
                  updateField('propertyType', e.target.value as 'todos' | PropertyType)
                }
              >
                <option value="todos">Todos los tipos</option>
                <option value="casa">Casa</option>
                <option value="departamento">Departamento</option>
                <option value="terreno">Terreno</option>
              </select>
            </div>

            {/* Ubicación (Barrio) */}
            <div className="filter-field">
              <label htmlFor="filter-neighborhood">Ubicación (Barrio)</label>
              <select
                id="filter-neighborhood"
                name="neighborhood"
                value={filters.neighborhood}
                onChange={(e) => updateField('neighborhood', e.target.value)}
              >
                <option value="todos">Todos los barrios</option>
                {neighborhoods.map((barrio) => (
                  <option key={barrio} value={barrio}>
                    {barrio}
                  </option>
                ))}
              </select>
            </div>

            {/* Precio */}
            <div className="filter-field filter-field--range">
              <div className="filter-label-row">
                <label htmlFor="filter-min-price">Precio ({priceUnitLabel})</label>
                {activeTab === 'inicio' && (
                  <select
                    aria-label="Moneda para filtro de precio"
                    className="currency-inline-select"
                    value={filters.currency}
                    onChange={(e) =>
                      updateField('currency', e.target.value as PropertyFilters['currency'])
                    }
                  >
                    <option value="todas">Todas</option>
                    <option value="USD">USD</option>
                    <option value="ARS">ARS</option>
                  </select>
                )}
              </div>
              <div className="range-inputs">
                <input
                  id="filter-min-price"
                  name="minPrice"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="Mínimo"
                  aria-label="Precio mínimo"
                  value={filters.minPrice}
                  onChange={(e) => updateField('minPrice', e.target.value)}
                />
                <span className="range-sep" aria-hidden="true">–</span>
                <input
                  id="filter-max-price"
                  name="maxPrice"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="Máximo"
                  aria-label="Precio máximo"
                  value={filters.maxPrice}
                  onChange={(e) => updateField('maxPrice', e.target.value)}
                />
              </div>
            </div>
            
          </div>
        </div>
      </form>
    </search>
  );
}
