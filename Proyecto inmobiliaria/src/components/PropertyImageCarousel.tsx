import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PropertyImageCarouselProps {
  images: string[];
  altBase: string;
  variant?: 'card' | 'detail';
}

export function PropertyImageCarousel({
  images,
  altBase,
  variant = 'card',
}: PropertyImageCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const safeImages = images.length > 0 ? images : ['/images/prop-alta-cordoba.svg'];
  const total = safeImages.length;

  const scrollToIndex = (nextIndex: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(total - 1, nextIndex));
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({
      left: clamped * track.clientWidth,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
    setActiveIndex(clamped);
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    if (index !== activeIndex && index >= 0 && index < total) {
      setActiveIndex(index);
    }
  };

  if (total === 1) {
    return (
      <img
        src={safeImages[0]}
        alt={altBase}
        loading={variant === 'card' ? 'lazy' : 'eager'}
        className="carousel-single-img"
      />
    );
  }

  return (
    <div className={`carousel-root carousel-root--${variant}`}>
      <div
        ref={trackRef}
        className="carousel-track"
        onScroll={handleScroll}
        role="region"
        aria-roledescription="carrusel"
        aria-label={`Galería de ${total} fotos`}
      >
        {safeImages.map((src, index) => (
          <div key={`${src}-${index}`} className="carousel-slide">
            <img
              src={src}
              alt={`${altBase} — foto ${index + 1} de ${total}`}
              loading={variant === 'card' && index > 0 ? 'lazy' : 'eager'}
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        className="carousel-arrow carousel-arrow--prev"
        aria-label="Foto anterior"
        disabled={activeIndex === 0}
        onClick={(e) => {
          e.stopPropagation();
          scrollToIndex(activeIndex - 1);
        }}
      >
        <ChevronLeft size={variant === 'detail' ? 20 : 17} aria-hidden="true" />
      </button>

      <button
        type="button"
        className="carousel-arrow carousel-arrow--next"
        aria-label="Foto siguiente"
        disabled={activeIndex === total - 1}
        onClick={(e) => {
          e.stopPropagation();
          scrollToIndex(activeIndex + 1);
        }}
      >
        <ChevronRight size={variant === 'detail' ? 20 : 17} aria-hidden="true" />
      </button>

      <div className="carousel-dots" aria-hidden="true">
        {safeImages.map((_, index) => (
          <span
            key={index}
            className={`carousel-dot ${index === activeIndex ? 'is-active' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}
