// =============================================
//  DATOS DE PROPIEDADES
//  "imagenes": máximo 5 fotos por propiedad.
//  Si no tenés fotos, dejá el array vacío [].
// =============================================

const MAX_FOTOS = 10;

const properties = [
  {
    id: 1,
    titulo: "Casa amplia con jardín",
    tipo: "venta",
    ubicacion: "Cerro de las Rosas, Córdoba",
    descripcion: "Hermosa casa de 4 dormitorios con jardín y cochera techada. Luminosa, en barrio tranquilo y arbolado, a 20 minutos del centro.",
    precio: "USD 185.000",
    precioPorMes: false,
    specs: [
      { valor: "4",      etiqueta: "Dorm." },
      { valor: "1",      etiqueta: "Baños" },
      { valor: "850 m²", etiqueta: "Superficie" },
      { valor: "Sí",     etiqueta: "Garage" }
    ],
    //emoji: "🏠",
    gradiente: "linear-gradient(135deg,#c9a84c22,#e8d5a0)",
    whatsapp: "5493516000001",
    imagenes: [
      "casa_migranja/frentecasa.jpeg",
      "casa_migranja/baño.jpeg",
      "casa_migranja/salon.png",
      "casa_migranja/cochera.jpeg",
      "casa_migranja/cocina.png"
    ]
  },
  {
    id: 2,
    titulo: "Departamento moderno en torre",
    tipo: "alquiler",
    ubicacion: "Nueva Córdoba, Córdoba",
    descripcion: "Departamento en torre premium, piso 8, con vista panorámica. Amenities completos: piscina, gimnasio y SUM. Ideal para profesionales.",
    precio: "$420.000",
    precioPorMes: true,
    specs: [
      { valor: "2",     etiqueta: "Dorm." },
      { valor: "1",     etiqueta: "Baños" },
      { valor: "72 m²", etiqueta: "Superficie" },
      { valor: "No",    etiqueta: "Garage" }
    ],
    emoji: "🏢",
    gradiente: "linear-gradient(135deg,#6b574022,#c4b08a40)",
    whatsapp: "5493516000002",
    imagenes: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80"
    ]
  },
  {
    id: 3,
    titulo: "Lote en barrio privado",
    tipo: "venta",
    ubicacion: "Mendiolaza, Córdoba",
    descripcion: "Terreno de 600 m² en barrio cerrado con seguridad 24hs, áreas verdes y laguna. Apto para construcción inmediata. Escritura lista.",
    precio: "USD 55.000",
    precioPorMes: false,
    specs: [
      { valor: "—",      etiqueta: "Dorm." },
      { valor: "—",      etiqueta: "Baños" },
      { valor: "600 m²", etiqueta: "Terreno" },
      { valor: "Sí",     etiqueta: "Servicios" }
    ],
    emoji: "🌿",
    gradiente: "linear-gradient(135deg,#1a1a1822,#c9a84c18)",
    whatsapp: "5493516000003",
    imagenes: []
  },
  {
    id: 4,
    titulo: "Dúplex con terraza propia",
    tipo: "alquiler",
    ubicacion: "General Paz, Córdoba",
    descripcion: "Dúplex a estrenar con terraza privada de 30 m². Cocina integrada, 2 dormitorios en suite y lavadero. A metros del parque.",
    precio: "$580.000",
    precioPorMes: true,
    specs: [
      { valor: "2",     etiqueta: "Dorm." },
      { valor: "2",     etiqueta: "Baños" },
      { valor: "95 m²", etiqueta: "Superficie" },
      { valor: "Sí",    etiqueta: "Terraza" }
    ],
    emoji: "🏡",
    gradiente: "linear-gradient(135deg,#a0c4b080,#e8f0e8)",
    whatsapp: "5493516000004",
    imagenes: []
  },
  {
    id: 5,
    titulo: "Oficina en edificio corporativo",
    tipo: "venta",
    ubicacion: "Centro, Córdoba",
    descripcion: "Oficina lista para usar en edificio AAA, pleno centro. Incluye sala de reuniones compartida, recepción y estacionamiento en subsuelo.",
    precio: "USD 78.000",
    precioPorMes: false,
    specs: [
      { valor: "—",     etiqueta: "Dorm." },
      { valor: "1",     etiqueta: "Baños" },
      { valor: "48 m²", etiqueta: "Superficie" },
      { valor: "Sí",    etiqueta: "Cochera" }
    ],
    emoji: "🏙️",
    gradiente: "linear-gradient(135deg,#b0c4d880,#e0eaf5)",
    whatsapp: "5493516000005",
    imagenes: []
  },
  {
    id: 6,
    titulo: "Chalet en las sierras",
    tipo: "venta",
    ubicacion: "Villa General Belgrano, Córdoba",
    descripcion: "Chalet de estilo alpino con vistas a las sierras, 4 dormitorios, galería cubierta y fogón. Ideal inversión turística o primera vivienda.",
    precio: "USD 220.000",
    precioPorMes: false,
    specs: [
      { valor: "4",       etiqueta: "Dorm." },
      { valor: "3",       etiqueta: "Baños" },
      { valor: "240 m²",  etiqueta: "Superficie" },
      { valor: "1200 m²", etiqueta: "Terreno" }
    ],
    emoji: "🌄",
    gradiente: "linear-gradient(135deg,#d4c5a980,#f0e8d5)",
    whatsapp: "5493516000006",
    imagenes: []
  }
];

// =============================================
//  ÍCONOS SVG
// =============================================
const whatsappIcon = `
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.121 1.532 5.852L.057 23.882a.5.5 0 00.61.625l6.163-1.615A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.891 0-3.659-.525-5.168-1.435l-.371-.219-3.876 1.016 1.035-3.785-.24-.388A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
  </svg>`;

const locationIcon = `
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>`;

// =============================================
//  VALIDACIÓN: máximo 5 fotos por propiedad
// =============================================
function validarImagenes(imagenes) {
  if (!imagenes || imagenes.length === 0) return [];
  if (imagenes.length > MAX_FOTOS) {
    console.warn(`Solo se permiten hasta ${MAX_FOTOS} fotos por propiedad. Se usarán las primeras ${MAX_FOTOS}.`);
    return imagenes.slice(0, MAX_FOTOS);
  }
  return imagenes;
}

// =============================================
//  CARRUSEL: genera el HTML
// =============================================
function crearCarruselHTML(propiedad) {
  const imagenes = validarImagenes(propiedad.imagenes);
  const { id, emoji, gradiente, tipo, titulo } = propiedad;

  if (imagenes.length === 0) {
    return `
      <div class="card-img-placeholder" style="background:${gradiente};">
        <span>${emoji}</span>
        <div class="card-tag">${capitalizar(tipo)}</div>
      </div>`;
  }

  if (imagenes.length === 1) {
    return `
      <div class="card-img-placeholder" style="background:#ddd;">
        <img src="${imagenes[0]}" alt="${titulo}" />
        <div class="card-tag">${capitalizar(tipo)}</div>
      </div>`;
  }

  const slides = imagenes.map((url, i) => `
    <div class="carousel-slide ${i === 0 ? 'active' : ''}">
      <img src="${url}" alt="${titulo} - foto ${i + 1}" loading="lazy" />
    </div>`).join('');

  const dots = imagenes.map((_, i) => `
    <button class="carousel-dot ${i === 0 ? 'active' : ''}" data-index="${i}" aria-label="Foto ${i + 1}"></button>
  `).join('');

  return `
    <div class="carousel" id="carousel-${id}">
      <div class="carousel-track">${slides}</div>
      <button class="carousel-btn carousel-prev" aria-label="Anterior">&#8249;</button>
      <button class="carousel-btn carousel-next" aria-label="Siguiente">&#8250;</button>
      <div class="carousel-dots">${dots}</div>
      <div class="carousel-counter">1 / ${imagenes.length}</div>
      <div class="card-tag">${capitalizar(tipo)}</div>
    </div>`;
}

// =============================================
//  GENERADOR DE TARJETA HTML
// =============================================
function crearCardHTML(propiedad) {
  const mensaje = encodeURIComponent(
    `Hola, me interesa la propiedad "${propiedad.titulo}" en ${propiedad.ubicacion}. ¿Podés darme más información?`
  );
  const linkWA = `https://wa.me/${propiedad.whatsapp}?text=${mensaje}`;

  const specsHTML = propiedad.specs.map(s => `
    <div class="spec">
      <div class="spec-val">${s.valor}</div>
      <div class="spec-label">${s.etiqueta}</div>
    </div>`).join('');

  return `
    <div class="card" data-id="${propiedad.id}">
      ${crearCarruselHTML(propiedad)}
      <div class="card-body">
        <div class="card-title">${propiedad.titulo}</div>
        <div class="card-location">${locationIcon} ${propiedad.ubicacion}</div>
        <p class="card-desc">${propiedad.descripcion}</p>
        <div class="card-specs">${specsHTML}</div>
        <div class="card-footer">
          <div class="price">
            ${propiedad.precio}
            ${propiedad.precioPorMes ? '<span>/mes</span>' : ''}
          </div>
          <a class="btn-whatsapp" href="${linkWA}" target="_blank" rel="noopener noreferrer">
            ${whatsappIcon} Contactar
          </a>
        </div>
      </div>
    </div>`;
}

// =============================================
//  INICIALIZAR CARRUSELES
// =============================================
function inicializarCarruseles() {
  document.querySelectorAll('.carousel').forEach(carousel => {
    const slides  = carousel.querySelectorAll('.carousel-slide');
    const dots    = carousel.querySelectorAll('.carousel-dot');
    const counter = carousel.querySelector('.carousel-counter');
    const btnPrev = carousel.querySelector('.carousel-prev');
    const btnNext = carousel.querySelector('.carousel-next');
    let current   = 0;
    let startX    = 0;

    function irA(index) {
      slides[current].classList.remove('active');
      dots[current].classList.remove('active');
      current = (index + slides.length) % slides.length;
      slides[current].classList.add('active');
      dots[current].classList.add('active');
      counter.textContent = `${current + 1} / ${slides.length}`;
    }

    btnNext.addEventListener('click', (e) => { e.stopPropagation(); irA(current + 1); });
    btnPrev.addEventListener('click', (e) => { e.stopPropagation(); irA(current - 1); });

    dots.forEach(dot => {
      dot.addEventListener('click', (e) => { e.stopPropagation(); irA(+dot.dataset.index); });
    });

    // Swipe táctil
    carousel.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend', (e) => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) irA(current + (diff > 0 ? 1 : -1));
    });
  });
}

// =============================================
//  RENDER
// =============================================
function renderPropiedades(lista) {
  const grid       = document.getElementById('properties-grid');
  const badge      = document.getElementById('badge-count');
  const emptyState = document.getElementById('empty-state');

  if (lista.length === 0) {
    grid.innerHTML = '';
    emptyState.style.display = 'block';
    badge.textContent = '0 propiedades';
    return;
  }

  emptyState.style.display = 'none';
  badge.textContent = `${lista.length} propiedad${lista.length !== 1 ? 'es' : ''}`;
  grid.innerHTML = lista.map((p, i) =>
    crearCardHTML(p).replace('class="card"', `class="card" style="animation-delay:${i * 0.07}s"`)
  ).join('');

  inicializarCarruseles();
}

// =============================================
//  FILTRADO
// =============================================
function filtrarPropiedades() {
  const texto  = document.getElementById('search-input').value.toLowerCase().trim();
  const filtro = document.querySelector('.filter-btn.active').dataset.filter;

  const resultado = properties.filter(p =>
    (p.titulo.toLowerCase().includes(texto) || p.ubicacion.toLowerCase().includes(texto)) &&
    (filtro === 'todos' || p.tipo === filtro)
  );

  renderPropiedades(resultado);
}

function capitalizar(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// =============================================
//  EVENTOS
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  renderPropiedades(properties);

  let debounceTimer;
  document.getElementById('search-input').addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(filtrarPropiedades, 250);
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filtrarPropiedades();
    });
  });
});