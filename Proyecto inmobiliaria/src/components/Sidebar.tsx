import { useEffect, useRef } from 'react';
import { Building2, Home, KeyRound, Lock, MapPin, X } from 'lucide-react';
import type { ActiveTab } from '../types/property';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  counts: {
    all: number;
    ventas: number;
    alquileres: number;
    opportunities: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenAdmin: () => void;
}

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  subtitle: string;
  Icon: typeof Home;
}> = [
  {
    id: 'inicio',
    label: 'Inicio',
    subtitle: 'Mapa y 5 oportunidades',
    Icon: Home,
  },
  {
    id: 'ventas',
    label: 'Ventas',
    subtitle: 'Casas, deptos y terrenos',
    Icon: Building2,
  },
  {
    id: 'alquileres',
    label: 'Alquileres',
    subtitle: 'Propiedades en alquiler',
    Icon: KeyRound,
  },
];

function SidebarContent({
  activeTab,
  onSelectTab,
  counts,
  onCloseMobile,
  onOpenAdmin,
  isDrawer = false,
}: Omit<SidebarProps, 'mobileOpen'> & { isDrawer?: boolean }) {
  const handleSelect = (tab: ActiveTab) => {
    onSelectTab(tab);
    if (isDrawer) {
      onCloseMobile();
    }
  };

  return (
    <div className="sidebar-inner">
      <div className="sidebar-brand">
        <img
          src="/images/logo-laura-nievas.png"
          alt="Laura Nievas — Servicios Inmobiliarios"
          className="brand-logo-img"
        />
        {isDrawer && (
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onCloseMobile}
            aria-label="Cerrar menú lateral"
            autoFocus
          >
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>

      <nav aria-label="Navegación principal" className="sidebar-nav">
        <ul className="sidebar-list">
          {NAV_ITEMS.map(({ id, label, subtitle, Icon }) => {
            const isActive = activeTab === id;
            const badgeCount =
              id === 'inicio' ? counts.opportunities : id === 'ventas' ? counts.ventas : counts.alquileres;

            return (
              <li key={id}>
                <button
                  type="button"
                  className={`sidebar-tab ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelect(id)}
                >
                  <span className="sidebar-tab-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="sidebar-tab-copy">
                    <span className="sidebar-tab-label">{label}</span>
                    <span className="sidebar-tab-sub">{subtitle}</span>
                  </span>
                  <span className="sidebar-tab-badge" aria-label={`${badgeCount} elementos`}>
                    {badgeCount}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-legend">
        <p className="sidebar-legend-title">
          <MapPin size={15} aria-hidden="true" /> Referencias del mapa
        </p>
        <ul className="legend-items">
          <li>
            <span className="legend-dot legend-dot--venta" aria-hidden="true" />
            <span>En Venta ({counts.ventas})</span>
          </li>
          <li>
            <span className="legend-dot legend-dot--alquiler" aria-hidden="true" />
            <span>En Alquiler ({counts.alquileres})</span>
          </li>
        </ul>
        <p className="sidebar-legend-note">
          Total publicado: <strong>{counts.all} propiedades</strong> en Córdoba.
        </p>
      </div>

      <button
        type="button"
        className="sidebar-admin-btn"
        onClick={() => {
          if (isDrawer) onCloseMobile();
          onOpenAdmin();
        }}
      >
        <Lock size={14} aria-hidden="true" />
        Administración
      </button>
    </div>
  );
}

export function Sidebar({
  activeTab,
  onSelectTab,
  counts,
  mobileOpen,
  onCloseMobile,
  onOpenAdmin,
}: SidebarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (mobileOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  return (
    <>
      <aside className="sidebar-desktop" aria-label="Barra lateral de navegación">
        <SidebarContent
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          counts={counts}
          onCloseMobile={onCloseMobile}
          onOpenAdmin={onOpenAdmin}
        />
      </aside>

      <dialog
        ref={dialogRef}
        id="mobile-nav-drawer"
        className="mobile-drawer"
        aria-label="Menú de navegación"
        onCancel={(event) => {
          event.preventDefault();
          onCloseMobile();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            onCloseMobile();
          }
        }}
      >
        <div className="mobile-drawer-sheet">
          <SidebarContent
            activeTab={activeTab}
            onSelectTab={onSelectTab}
            counts={counts}
            onCloseMobile={onCloseMobile}
            onOpenAdmin={onOpenAdmin}
            isDrawer
          />
        </div>
      </dialog>
    </>
  );
}
