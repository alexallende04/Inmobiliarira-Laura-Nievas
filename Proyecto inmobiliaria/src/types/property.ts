export type OperationType = 'venta' | 'alquiler';
export type PropertyType = 'casa' | 'departamento' | 'terreno';
export type Currency = 'USD' | 'ARS';
export type ActiveTab = 'inicio' | 'ventas' | 'alquileres';

export interface Property {
  id: string;
  title: string;
  operation: OperationType;
  type: PropertyType;
  price: number;
  currency: Currency;
  address: string;
  neighborhood: string;
  city: string;
  bedrooms: number | null;
  bathrooms: number | null;
  areaM2: number;
  photoCount: number;
  imageUrl: string;
  images?: string[];
  lat: number;
  lng: number;
  isWeeklyOpportunity: boolean;
  opportunityTag?: string;
  description?: string;
  features?: string[];
}

export interface PropertyFilters {
  propertyType: 'todos' | PropertyType;
  locationQuery: string;
  neighborhood: string;
  minPrice: string;
  maxPrice: string;
  minArea: string;
  maxArea: string;
  currency: 'todas' | Currency;
}

export const DEFAULT_FILTERS: PropertyFilters = {
  propertyType: 'todos',
  locationQuery: '',
  neighborhood: 'todos',
  minPrice: '',
  maxPrice: '',
  minArea: '',
  maxArea: '',
  currency: 'todas',
};
