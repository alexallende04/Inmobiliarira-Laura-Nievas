import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  LogOut,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  createProperty,
  deleteProperty,
  type PropertyInput,
  updateProperty,
  uploadPropertyImage,
} from '../services/propertiesService';
import type { Currency, OperationType, Property, PropertyType } from '../types/property';
import { formatPrice, formatPropertyTypeLabel } from '../utils/filterProperties';
import { isSafeImageUrl } from '../utils/urlSafety';
import { AdminLocationPicker } from './AdminLocationPicker';

interface AdminPanelProps {
  properties: Property[];
  onRefresh: () => Promise<void>;
  onBackToSite: () => void;
}

const MAX_PROPERTY_IMAGES = 10;

const EMPTY_FORM: PropertyInput = {
  title: '',
  operation: 'venta',
  type: 'departamento',
  price: 50000,
  currency: 'USD',
  address: '',
  neighborhood: '',
  city: 'Córdoba',
  bedrooms: 2,
  bathrooms: 1,
  areaM2: 65,
  photoCount: 1,
  imageUrl: '/images/prop-depto-moderno.svg',
  images: [],
  lat: -31.4167,
  lng: -64.1833,
  isWeeklyOpportunity: false,
  opportunityTag: '',
  description: '',
  features: [],
};

export function AdminPanel({ properties, onRefresh, onBackToSite }: AdminPanelProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PropertyInput>(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [manualLocationPin, setManualLocationPin] = useState(false);
  const [featuresText, setFeaturesText] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase) return;

    setSigningIn(true);
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSigningIn(false);

    if (error) {
      setAuthError('Email o contraseña incorrectos. Verificá tus credenciales.');
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const startCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageUrlInput('');
    setManualLocationPin(false);
    setFeaturesText('');
    setFeedback(null);
  };

  const startEdit = (property: Property) => {
    const existingImages =
      property.images && property.images.length > 0
        ? property.images
        : property.imageUrl
          ? [property.imageUrl]
          : [];

    setEditingId(property.id);
    setForm({
      title: property.title,
      operation: property.operation,
      type: property.type,
      price: property.price,
      currency: property.currency,
      address: property.address,
      neighborhood: property.neighborhood,
      city: property.city,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      areaM2: property.areaM2,
      photoCount: existingImages.length || property.photoCount,
      imageUrl: existingImages[0] ?? property.imageUrl,
      images: existingImages,
      lat: property.lat,
      lng: property.lng,
      isWeeklyOpportunity: property.isWeeklyOpportunity,
      opportunityTag: property.opportunityTag ?? '',
      description: property.description ?? '',
      features: property.features ?? [],
    });
    setImageUrlInput('');
    setManualLocationPin(true);
    setFeaturesText((property.features ?? []).join(', '));
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentImages = form.images ?? [];

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (selectedFiles.length === 0) return;

    const remainingSlots = MAX_PROPERTY_IMAGES - currentImages.length;
    if (remainingSlots <= 0) {
      setFeedback({
        type: 'error',
        text: `Ya alcanzaste el máximo de ${MAX_PROPERTY_IMAGES} imágenes por publicación.`,
      });
      return;
    }

    const filesToUpload = selectedFiles.slice(0, remainingSlots);
    setUploadingImage(true);
    setFeedback(null);

    try {
      const uploadedUrls = await Promise.all(
        filesToUpload.map((file) => uploadPropertyImage(file))
      );

      setForm((prev) => {
        const nextImages = [...(prev.images ?? []), ...uploadedUrls].slice(0, MAX_PROPERTY_IMAGES);
        return {
          ...prev,
          images: nextImages,
          imageUrl: nextImages[0] ?? prev.imageUrl,
          photoCount: nextImages.length || 1,
        };
      });

      const skipped = selectedFiles.length - filesToUpload.length;
      setFeedback({
        type: 'ok',
        text:
          skipped > 0
            ? `Se subieron ${uploadedUrls.length} imágenes (máximo ${MAX_PROPERTY_IMAGES} en total).`
            : uploadedUrls.length === 1
              ? 'Imagen subida correctamente.'
              : `${uploadedUrls.length} imágenes subidas correctamente.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'No se pudieron subir las imágenes.',
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddImageUrl = () => {
    const cleanUrl = imageUrlInput.trim();
    if (!cleanUrl) return;
    if (!isSafeImageUrl(cleanUrl)) {
      setFeedback({
        type: 'error',
        text: 'La URL de la imagen debe comenzar con https://, http:// o /.',
      });
      return;
    }
    if (currentImages.length >= MAX_PROPERTY_IMAGES) {
      setFeedback({
        type: 'error',
        text: `Máximo ${MAX_PROPERTY_IMAGES} imágenes por publicación.`,
      });
      return;
    }

    setForm((prev) => {
      const nextImages = [...(prev.images ?? []), cleanUrl].slice(0, MAX_PROPERTY_IMAGES);
      return {
        ...prev,
        images: nextImages,
        imageUrl: nextImages[0] ?? prev.imageUrl,
        photoCount: nextImages.length || 1,
      };
    });
    setImageUrlInput('');
    setFeedback(null);
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setForm((prev) => {
      const nextImages = (prev.images ?? []).filter((_, idx) => idx !== indexToRemove);
      return {
        ...prev,
        images: nextImages,
        imageUrl: nextImages[0] ?? '/images/prop-depto-moderno.svg',
        photoCount: nextImages.length || 1,
      };
    });
  };

  const handleMakeCoverImage = (indexToPromote: number) => {
    if (indexToPromote === 0) return;
    setForm((prev) => {
      const list = [...(prev.images ?? [])];
      const [chosen] = list.splice(indexToPromote, 1);
      if (!chosen) return prev;
      const nextImages = [chosen, ...list];
      return {
        ...prev,
        images: nextImages,
        imageUrl: nextImages[0],
      };
    });
  };

  const handleSaveProperty = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    const parsedFeatures = featuresText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const payload: PropertyInput = {
      ...form,
      features: parsedFeatures,
    };

    try {
      if (editingId) {
        await updateProperty(editingId, payload);
        setFeedback({ type: 'ok', text: 'Publicación actualizada correctamente.' });
      } else {
        await createProperty(payload);
        setFeedback({ type: 'ok', text: 'Nueva publicación creada y publicada.' });
        startCreate();
      }
      await onRefresh();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Error al guardar la propiedad.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (property: Property) => {
    const confirmed = window.confirm(
      `¿Seguro que querés eliminar "${property.title}" (${property.address})?`
    );
    if (!confirmed) return;

    try {
      await deleteProperty(property.id);
      if (editingId === property.id) {
        startCreate();
      }
      await onRefresh();
      setFeedback({ type: 'ok', text: 'Publicación eliminada.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Error al eliminar.',
      });
    }
  };

  const opportunitiesCount = properties.filter((p) => p.isWeeklyOpportunity).length;

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <button type="button" className="admin-back-btn" onClick={onBackToSite}>
            <ArrowLeft size={17} aria-hidden="true" />
            Volver al sitio público
          </button>
          <h1 className="admin-heading">Panel de Administración — Laura Nievas</h1>
        </div>

        {session && (
          <div className="admin-topbar-right">
            <span className="admin-user-email">{session.user.email}</span>
            <button type="button" className="admin-logout-btn" onClick={handleLogout}>
              <LogOut size={16} aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        )}
      </header>

      <main className="admin-main">
        {!isSupabaseConfigured ? (
          <section className="admin-setup-card" aria-labelledby="setup-heading">
            <div className="admin-setup-title">
              <Database size={24} aria-hidden="true" />
              <h2 id="setup-heading">Falta conectar tu proyecto de Supabase</h2>
            </div>
            <p>
              El panel de administración ya está listo en el código, pero necesita las credenciales de
              tu proyecto gratuito en Supabase para guardar publicaciones, fotos y controlar el login:
            </p>
            <ol className="admin-setup-steps">
              <li>
                Creá un proyecto gratuito en <strong>supabase.com</strong>.
              </li>
              <li>
                Abrí <strong>SQL Editor</strong> y ejecutá el archivo{' '}
                <code>supabase/schema.sql</code> de esta carpeta (crea la tabla, el almacenamiento de
                fotos y los permisos de solo lectura para clientes).
              </li>
              <li>
                En <strong>Authentication → Users</strong>, creá tu usuario (email y contraseña) y
                desactivá <em>Allow new users to sign up</em> para que nadie más pueda registrarse.
              </li>
              <li>
                Copiá <code>.env.example</code> a <code>.env.local</code> y pegá tu{' '}
                <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code>.
              </li>
            </ol>
          </section>
        ) : authLoading ? (
          <div className="admin-loading" role="status">
            Verificando sesión...
          </div>
        ) : !session ? (
          <section className="admin-login-card" aria-labelledby="login-heading">
            <h2 id="login-heading">Iniciar sesión (Solo administración)</h2>
            <p className="admin-login-subtitle">
              Ingresá con tu cuenta de administradora para crear, editar o quitar propiedades.
            </p>

            <form className="admin-login-form" onSubmit={handleLogin}>
              <div className="filter-field">
                <label htmlFor="admin-email">Email</label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="filter-field">
                <label htmlFor="admin-password">Contraseña</label>
                <input
                  id="admin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {authError && (
                <p className="admin-alert admin-alert--error" role="alert">
                  {authError}
                </p>
              )}

              <button type="submit" className="details-btn admin-submit-btn" disabled={signingIn}>
                {signingIn ? 'Ingresando...' : 'Ingresar al panel'}
              </button>
            </form>
          </section>
        ) : (
          <div className="admin-dashboard-grid">
            {/* Formulario crear / editar */}
            <section className="admin-form-card" aria-labelledby="form-heading">
              <div className="admin-card-header">
                <h2 id="form-heading">
                  {editingId ? 'Editar publicación' : 'Nueva publicación'}
                </h2>
                {editingId && (
                  <button type="button" className="filters-reset-btn" onClick={startCreate}>
                    <Plus size={15} aria-hidden="true" />
                    Crear nueva en su lugar
                  </button>
                )}
              </div>

              {feedback && (
                <p
                  className={`admin-alert ${
                    feedback.type === 'ok' ? 'admin-alert--ok' : 'admin-alert--error'
                  }`}
                  role={feedback.type === 'error' ? 'alert' : 'status'}
                >
                  {feedback.type === 'ok' && <CheckCircle2 size={16} aria-hidden="true" />}
                  {feedback.text}
                </p>
              )}

              <form className="admin-property-form" onSubmit={handleSaveProperty}>
                <div className="admin-form-row">
                  <div className="filter-field">
                    <label htmlFor="prop-title">Título de la publicación</label>
                    <input
                      id="prop-title"
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="Ej: Departamento luminoso en Nueva Córdoba"
                    />
                  </div>
                </div>

                <div className="admin-form-cols-3">
                  <div className="filter-field">
                    <label htmlFor="prop-op">Operación</label>
                    <select
                      id="prop-op"
                      value={form.operation}
                      onChange={(e) => {
                        const op = e.target.value as OperationType;
                        setForm({
                          ...form,
                          operation: op,
                          currency: op === 'venta' ? 'USD' : 'ARS',
                        });
                      }}
                    >
                      <option value="venta">Venta</option>
                      <option value="alquiler">Alquiler</option>
                    </select>
                  </div>

                  <div className="filter-field">
                    <label htmlFor="prop-type">Tipo de vivienda</label>
                    <select
                      id="prop-type"
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value as PropertyType })}
                    >
                      <option value="casa">Casa</option>
                      <option value="departamento">Departamento</option>
                      <option value="terreno">Terreno</option>
                    </select>
                  </div>

                  <div className="filter-field">
                    <label htmlFor="prop-currency">Moneda</label>
                    <select
                      id="prop-currency"
                      value={form.currency}
                      onChange={(e) => setForm({ ...form, currency: e.target.value as Currency })}
                    >
                      <option value="USD">USD</option>
                      <option value="ARS">ARS</option>
                    </select>
                  </div>
                </div>

                <div className="admin-form-cols-3">
                  <div className="filter-field">
                    <label htmlFor="prop-price">Precio</label>
                    <input
                      id="prop-price"
                      type="number"
                      min={0}
                      required
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    />
                  </div>

                  <div className="filter-field">
                    <label htmlFor="prop-address">Dirección</label>
                    <input
                      id="prop-address"
                      required
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Ej: Sucre 3065"
                    />
                  </div>

                  <div className="filter-field">
                    <label htmlFor="prop-barrio">Barrio</label>
                    <input
                      id="prop-barrio"
                      required
                      value={form.neighborhood}
                      onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                      placeholder="Ej: Alta Córdoba"
                    />
                  </div>
                </div>

                <div className="admin-form-cols-3">
                  {form.type !== 'terreno' && (
                    <>
                      <div className="filter-field">
                        <label htmlFor="prop-dorm">Dormitorios</label>
                        <input
                          id="prop-dorm"
                          type="number"
                          min={0}
                          value={form.bedrooms ?? 0}
                          onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) })}
                        />
                      </div>

                      <div className="filter-field">
                        <label htmlFor="prop-bath">Baños</label>
                        <input
                          id="prop-bath"
                          type="number"
                          min={0}
                          value={form.bathrooms ?? 0}
                          onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })}
                        />
                      </div>
                    </>
                  )}

                  <div className="filter-field">
                    <label htmlFor="prop-area">Superficie (m²)</label>
                    <input
                      id="prop-area"
                      type="number"
                      min={1}
                      required
                      value={form.areaM2}
                      onChange={(e) => setForm({ ...form, areaM2: Number(e.target.value) })}
                    />
                  </div>
                </div>

                {/* Oportunidad semanal */}
                <div className="admin-opportunity-box">
                  <label className="admin-checkbox-label">
                    <input
                      type="checkbox"
                      checked={form.isWeeklyOpportunity}
                      onChange={(e) =>
                        setForm({ ...form, isWeeklyOpportunity: e.target.checked })
                      }
                    />
                    <span>
                      <Sparkles size={15} aria-hidden="true" /> Destacar como{' '}
                      <strong>Oportunidad de la Semana</strong> (actualmente hay {opportunitiesCount}{' '}
                      de 5)
                    </span>
                  </label>
                </div>

                {/* Imágenes (hasta 10) */}
                <div className="admin-form-row">
                  <div className="filter-field">
                    <label htmlFor="prop-image-file">
                      Fotos de la propiedad ({currentImages.length}/{MAX_PROPERTY_IMAGES})
                    </label>
                    <div className="admin-upload-row">
                      <label className="admin-upload-btn" htmlFor="prop-image-file">
                        <Upload size={16} aria-hidden="true" />
                        {uploadingImage
                          ? 'Subiendo...'
                          : `Subir fotos (hasta ${MAX_PROPERTY_IMAGES})`}
                      </label>
                      <input
                        id="prop-image-file"
                        type="file"
                        accept="image/*"
                        multiple
                        className="visually-hidden"
                        onChange={handleImageUpload}
                        disabled={uploadingImage || currentImages.length >= MAX_PROPERTY_IMAGES}
                      />
                      <div className="admin-url-add-group">
                        <input
                          type="url"
                          aria-label="O pegá la URL de una imagen"
                          value={imageUrlInput}
                          onChange={(e) => setImageUrlInput(e.target.value)}
                          placeholder="O pegá URL de imagen (https://...)"
                          disabled={currentImages.length >= MAX_PROPERTY_IMAGES}
                        />
                        <button
                          type="button"
                          className="admin-url-add-btn"
                          onClick={handleAddImageUrl}
                          disabled={
                            !imageUrlInput.trim() || currentImages.length >= MAX_PROPERTY_IMAGES
                          }
                        >
                          Agregar
                        </button>
                      </div>
                    </div>

                    {currentImages.length > 0 && (
                      <ul className="admin-images-grid" aria-label="Fotos cargadas">
                        {currentImages.map((imgUrl, index) => (
                          <li key={`${imgUrl}-${index}`} className="admin-image-thumb-card">
                            <img src={imgUrl} alt={`Foto ${index + 1}`} />
                            {index === 0 ? (
                              <span className="admin-cover-badge">Portada</span>
                            ) : (
                              <button
                                type="button"
                                className="admin-cover-set-btn"
                                title="Usar como portada"
                                aria-label={`Usar foto ${index + 1} como portada`}
                                onClick={() => handleMakeCoverImage(index)}
                              >
                                <Star size={12} aria-hidden="true" />
                                Portada
                              </button>
                            )}
                            <button
                              type="button"
                              className="admin-image-remove-btn"
                              aria-label={`Quitar foto ${index + 1}`}
                              onClick={() => handleRemoveImage(index)}
                            >
                              <X size={13} aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Descripción y características */}
                <div className="filter-field">
                  <label htmlFor="prop-desc">Descripción</label>
                  <textarea
                    id="prop-desc"
                    rows={3}
                    value={form.description ?? ''}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describí los ambientes, orientación y entorno..."
                  />
                </div>

                <div className="filter-field">
                  <label htmlFor="prop-features">
                    Características (separadas por coma)
                  </label>
                  <input
                    id="prop-features"
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    placeholder="Escritura inmediata, Gas natural, Balcón al frente"
                  />
                </div>

                {/* Mapa para pin */}
                <AdminLocationPicker
                  lat={form.lat}
                  lng={form.lng}
                  address={form.address}
                  neighborhood={form.neighborhood}
                  city={form.city}
                  manualPin={manualLocationPin}
                  onChange={(lat, lng, source) => {
                    if (source === 'manual' || source === 'google-maps') {
                      setManualLocationPin(true);
                    }
                    setForm((prev) => ({ ...prev, lat, lng }));
                  }}
                />

                <div className="admin-form-actions">
                  <button type="submit" className="details-btn" disabled={saving || uploadingImage}>
                    {saving
                      ? 'Guardando...'
                      : editingId
                        ? 'Guardar cambios'
                        : 'Publicar propiedad'}
                  </button>
                </div>
              </form>
            </section>

            {/* Listado de propiedades */}
            <section className="admin-list-card" aria-labelledby="list-heading">
              <div className="admin-card-header">
                <h2 id="list-heading">Publicaciones actuales ({properties.length})</h2>
              </div>

              <ul className="admin-properties-list">
                {properties.map((item) => (
                  <li key={item.id} className="admin-property-row">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="admin-row-thumb"
                    />
                    <div className="admin-row-info">
                      <div className="admin-row-badges">
                        <span
                          className={`operation-badge-inline ${
                            item.operation === 'venta'
                              ? 'operation-badge-inline--venta'
                              : 'operation-badge-inline--alquiler'
                          }`}
                        >
                          {item.operation.toUpperCase()}
                        </span>
                        <span className="detail-type-chip">
                          {formatPropertyTypeLabel(item.type)}
                        </span>
                        {item.isWeeklyOpportunity && (
                          <span className="detail-opportunity-chip">Oportunidad</span>
                        )}
                      </div>
                      <strong>{item.title}</strong>
                      <span className="admin-row-meta">
                        {item.address} · {item.neighborhood} ·{' '}
                        {formatPrice(item.price, item.currency, item.operation)}
                      </span>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-icon-action"
                        aria-label={`Editar ${item.title}`}
                        onClick={() => startEdit(item)}
                      >
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-action admin-icon-action--danger"
                        aria-label={`Eliminar ${item.title}`}
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
