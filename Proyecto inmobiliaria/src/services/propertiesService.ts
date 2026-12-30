import { PROPERTIES } from '../data/properties';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Currency, OperationType, Property, PropertyType } from '../types/property';
import { isSafeImageUrl, sanitizeImageUrl } from '../utils/urlSafety';

interface PropertyRow {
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
  area_m2: number;
  photo_count: number;
  image_url: string;
  images?: string[] | null;
  lat: number;
  lng: number;
  is_weekly_opportunity: boolean;
  opportunity_tag: string | null;
  description: string | null;
  features: string[] | null;
}

export type PropertyInput = Omit<Property, 'id'>;

function mapRowToProperty(row: PropertyRow): Property {
  const normalizedImages =
    Array.isArray(row.images) && row.images.length > 0
      ? row.images.filter((url) => typeof url === 'string' && isSafeImageUrl(url)).map((u) => u.trim())
      : isSafeImageUrl(row.image_url)
        ? [row.image_url.trim()]
        : ['/images/prop-alta-cordoba.svg'];

  const safeImages =
    normalizedImages.length > 0 ? normalizedImages : ['/images/prop-alta-cordoba.svg'];

  return {
    id: row.id,
    title: row.title,
    operation: row.operation,
    type: row.type,
    price: Number(row.price),
    currency: row.currency,
    address: row.address,
    neighborhood: row.neighborhood,
    city: row.city,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaM2: Number(row.area_m2),
    photoCount: Math.max(safeImages.length, Number(row.photo_count ?? 1)),
    imageUrl: safeImages[0],
    images: safeImages,
    lat: Number(row.lat),
    lng: Number(row.lng),
    isWeeklyOpportunity: Boolean(row.is_weekly_opportunity),
    opportunityTag: row.opportunity_tag ?? undefined,
    description: row.description ?? undefined,
    features: row.features ?? [],
  };
}

function mapInputToRow(input: PropertyInput) {
  const normalizedImages = (
    input.images && input.images.length > 0 ? input.images : [input.imageUrl]
  )
    .filter((url) => isSafeImageUrl(url))
    .map((url) => url.trim())
    .slice(0, 10);
  const finalImages =
    normalizedImages.length > 0
      ? normalizedImages
      : [sanitizeImageUrl(input.imageUrl)];

  return {
    title: input.title.trim(),
    operation: input.operation,
    type: input.type,
    price: input.price,
    currency: input.currency,
    address: input.address.trim(),
    neighborhood: input.neighborhood.trim(),
    city: input.city.trim() || 'Córdoba',
    bedrooms: input.type === 'terreno' ? null : input.bedrooms,
    bathrooms: input.type === 'terreno' ? null : input.bathrooms,
    area_m2: input.areaM2,
    photo_count: finalImages.length,
    image_url: finalImages[0],
    images: finalImages,
    lat: input.lat,
    lng: input.lng,
    is_weekly_opportunity: input.isWeeklyOpportunity,
    opportunity_tag: input.isWeeklyOpportunity
      ? input.opportunityTag?.trim() || 'Oportunidad'
      : null,
    description: input.description?.trim() || null,
    features: input.features ?? [],
  };
}

export async function fetchProperties(): Promise<{
  properties: Property[];
  source: 'supabase' | 'local-fallback';
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { properties: PROPERTIES, source: 'local-fallback' };
  }

  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`No se pudieron cargar las propiedades: ${error.message}`);
  }

  return {
    properties: (data as PropertyRow[]).map(mapRowToProperty),
    source: 'supabase',
  };
}

export async function createProperty(input: PropertyInput): Promise<Property> {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }

  const { data, error } = await supabase
    .from('properties')
    .insert(mapInputToRow(input))
    .select()
    .single();

  if (error) {
    throw new Error(`Error al crear publicación: ${error.message}`);
  }

  return mapRowToProperty(data as PropertyRow);
}

export async function updateProperty(id: string, input: PropertyInput): Promise<Property> {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }

  const { data, error } = await supabase
    .from('properties')
    .update(mapInputToRow(input))
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Error al actualizar publicación: ${error.message}`);
  }

  return mapRowToProperty(data as PropertyRow);
}

export async function deleteProperty(id: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }

  const { error } = await supabase.from('properties').delete().eq('id', id);

  if (error) {
    throw new Error(`Error al eliminar publicación: ${error.message}`);
  }
}

export async function uploadPropertyImage(file: File): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase no está configurado.');
  }

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `propiedades/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from('property-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Error al subir la imagen: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('property-images').getPublicUrl(filePath);
  return data.publicUrl;
}
