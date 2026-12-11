import type { ActiveTab, Currency, OperationType, Property, PropertyFilters, PropertyType } from '../types/property';

export function formatPrice(price: number, currency: Currency, operation: OperationType): string {
  if (currency === 'USD') {
    const formatted = new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0,
    }).format(price);
    return `USD $${formatted}`;
  }

  const formatted = new Intl.NumberFormat('es-AR', {
    maximumFractionDigits: 0,
  }).format(price);
  return operation === 'alquiler' ? `$${formatted}/mes` : `$${formatted}`;
}

export function formatCardPrice(price: number, currency: Currency, operation: OperationType): string {
  if (currency === 'USD') {
    const formatted = new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0,
    }).format(price);
    return `$${formatted}`;
  }
  const formatted = new Intl.NumberFormat('es-AR', {
    maximumFractionDigits: 0,
  }).format(price);
  return operation === 'alquiler' ? `$${formatted}/mes` : `$${formatted}`;
}

export function formatPropertyTypeLabel(type: PropertyType): string {
  switch (type) {
    case 'casa':
      return 'Casa';
    case 'departamento':
      return 'Departamento';
    case 'terreno':
      return 'Terreno';
  }
}

export function filterProperties(
  properties: Property[],
  tab: ActiveTab,
  filters: PropertyFilters
): Property[] {
  const query = filters.locationQuery.trim().toLowerCase();
  const minPrice = filters.minPrice !== '' ? Number(filters.minPrice) : null;
  const maxPrice = filters.maxPrice !== '' ? Number(filters.maxPrice) : null;
  const minArea = filters.minArea !== '' ? Number(filters.minArea) : null;
  const maxArea = filters.maxArea !== '' ? Number(filters.maxArea) : null;

  return properties.filter((property) => {
    if (tab === 'ventas' && property.operation !== 'venta') return false;
    if (tab === 'alquileres' && property.operation !== 'alquiler') return false;

    if (filters.propertyType !== 'todos' && property.type !== filters.propertyType) {
      return false;
    }

    if (filters.neighborhood !== 'todos' && property.neighborhood !== filters.neighborhood) {
      return false;
    }

    if (tab === 'inicio' && filters.currency !== 'todas' && property.currency !== filters.currency) {
      return false;
    }

    if (query) {
      const searchable = `${property.address} ${property.neighborhood} ${property.city} ${property.title}`.toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    if (minPrice !== null && !Number.isNaN(minPrice) && property.price < minPrice) {
      return false;
    }
    if (maxPrice !== null && !Number.isNaN(maxPrice) && property.price > maxPrice) {
      return false;
    }

    if (minArea !== null && !Number.isNaN(minArea) && property.areaM2 < minArea) {
      return false;
    }
    if (maxArea !== null && !Number.isNaN(maxArea) && property.areaM2 > maxArea) {
      return false;
    }

    return true;
  });
}
