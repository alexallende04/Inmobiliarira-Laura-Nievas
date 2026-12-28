import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { ActiveTab } from '../types/property';
import { WHATSAPP_NUMBER } from '../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

interface FooterProps {
  onSelectTab: (tab: ActiveTab) => void;
}

const SERVICES = ['Ventas', 'Alquileres', 'Tasaciones', 'Gestorias'] as const;

export function Footer({ onSelectTab }: FooterProps) {
  const handleNavigate = (tab: ActiveTab) => {
    onSelectTab(tab);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const whatsappGeneralUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hola Laura, te contacto desde la web de Laura Nievas Servicios Inmobiliarios.'
  )}`;

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          {/* Marca y servicios */}
          <div className="footer-col footer-brand-col">
            <div className="footer-brand-header">
              <img
                src="/images/logo-laura-nievas.png"
                alt="Laura Nievas — Servicios Inmobiliarios"
                className="footer-logo"
              />
              <div>
                <h2 className="footer-brand-title">Laura Nievas</h2>
                <p className="footer-brand-subtitle">Servicios Inmobiliarios</p>
              </div>
            </div>
            <p className="footer-description">
              Acompañamiento cercano y profesional en operaciones inmobiliarias en Córdoba Capital.
            </p>
            <div>
              <h3 className="footer-heading">Servicios</h3>
              <ul className="footer-services-list">
                {SERVICES.map((service) => (
                  <li key={service} className="footer-service-pill">
                    {service}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contacto */}
          <div className="footer-col">
            <h3 className="footer-heading">Contacto</h3>
            <address className="footer-address-block">
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                  'allendealex801@gmail.com'
                )}&su=${encodeURIComponent('Consulta desde la web')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link-row"
              >
                <Mail size={16} aria-hidden="true" />
                <span>allendealex801@gmail.com</span>
              </a>
              <a href="tel:+5493513589202" className="footer-link-row">
                <Phone size={16} aria-hidden="true" />
                <span>351 358-9202</span>
              </a>
              <a
                href={whatsappGeneralUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-whatsapp-link"
              >
                <WhatsAppIcon size={17} />
                <span>Consultar por WhatsApp</span>
              </a>
            </address>
          </div>

          {/* Ubicación y horarios */}
          <div className="footer-col">
            <h3 className="footer-heading">Oficina y horarios</h3>
            <div className="footer-info-list">
              <div className="footer-info-row">
                <MapPin size={16} className="footer-info-icon" aria-hidden="true" />
                <div>
                  <strong>Benteveo 3840</strong>
                  <p className="footer-muted-line">
                    Barrio General Arenales, Córdoba Capital, Argentina
                  </p>
                </div>
              </div>
              <div className="footer-info-row">
                <Clock size={16} className="footer-info-icon" aria-hidden="true" />
                <div className="footer-hours">
                  <p>
                    <strong>Lun a Vie:</strong> 9:00 a 18:00 hs
                  </p>
                  <p>
                    <strong>Sábados:</strong> 9:00 a 13:00 hs
                  </p>
                  <p className="footer-muted-line">
                    <strong>Domingos:</strong> Cerrado
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Navegación rápida */}
          <div className="footer-col">
            <h3 className="footer-heading">Secciones</h3>
            <nav aria-label="Navegación del pie de página" className="footer-nav-list">
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => handleNavigate('inicio')}
              >
                Inicio y mapa
              </button>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => handleNavigate('ventas')}
              >
                Propiedades en Venta
              </button>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => handleNavigate('alquileres')}
              >
                Propiedades en Alquiler
              </button>
            </nav>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Laura Nievas — Servicios Inmobiliarios.</p>
          <p>Barrio General Arenales · Córdoba Capital, Argentina</p>
        </div>
      </div>
    </footer>
  );
}
