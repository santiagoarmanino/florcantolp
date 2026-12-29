# Flor Rodríguez — Estudio de Canto & Música (`@florcantolp`)

Landing page oficial del **Estudio de Canto Flor Rodríguez** en La Plata (Zona Plaza Moreno · Calle 11 e/ 54 y 55), construida con **Next.js 15 + React 19**, **CSS modular** y animaciones interactivas con **GSAP** + **Lenis**.

---

## 🛠️ Stack

| Tecnología | Uso |
|---|---|
| **Next.js 15 (App Router)** | Estructura de la app, metadata SEO y bundling |
| **React 19** | Componentes interactivos de cada sección |
| **Vanilla CSS modular** | Tokens de color/tipografía y estilos por sección en `app/styles/` |
| **GSAP (`ScrollTrigger`, `InertiaPlugin`)** | Animaciones de scroll, inercia, wiggle, burbujas de cursor y transición scribble |
| **Lenis** | Scroll suave sincronizado con el ticker de GSAP |

---

## 🗺️ Arquitectura del proyecto

```text
florcantolp/
├── app/
│   ├── layout.jsx               # Shell HTML (<html lang="es">), metadata SEO y favicon
│   ├── page.jsx                 # Página principal: ensambla todas las secciones en orden
│   ├── globals.css              # Punto de entrada CSS: importa todas las hojas de app/styles/
│   └── styles/
│       ├── base.css             # Fuentes locales (@font-face), variables :root y reset
│       ├── navbar.css           # Navbar fijo, popouts ("estudio" y WhatsApp) y botones
│       ├── video-hero.css       # Hero con video, gradiente, borde interactivo y mute bubble
│       ├── horizontal-words.css # Sección pineada de scroll horizontal ("la canción nos reúne")
│       ├── hero.css             # Títulos de sección (.content-section, .main-title, underline)
│       ├── cards.css            # Las 5 cards de clases y sus stickers
│       ├── calendar.css         # Grilla semanal de horarios y filtros
│       ├── motion-cards.css     # Sección "open mics & shows en vivo" (fotos + etiquetas)
│       ├── showreel.css         # Bloque oscuro con filosofía del estudio y CTA
│       ├── marquee.css          # Doble marquee infinito de disciplinas
│       ├── footer.css           # Footer con ubicación, contacto, redes, stickers y créditos
│       ├── cursor.css           # Burbuja del cursor y cortina TransitionScribble
│       └── responsive.css       # Media queries globales (tablet y mobile)
│
├── components/
│   ├── SvgSymbols.jsx           # Símbolos SVG reutilizables (<use>) para bullets y divisores
│   ├── SmoothScroll.jsx         # Inicializa Lenis + ScrollTrigger y título dinámico de pestaña
│   ├── CursorBubble.jsx         # Burbuja interactiva que sigue al cursor sobre clickeables
│   ├── Navbar.jsx               # Barra superior fija, cambio de contraste por scroll y popouts
│   ├── VideoHero.jsx            # Hero principal (vid.mp4 + gradiente + controles + mute bubble)
│   ├── HeroBorderWave.jsx       # Canvas interactivo con formas reactivas en el marco del hero
│   ├── HorizontalWords.jsx      # Texto horizontal animado con scroll ("la canción nos reúne")
│   ├── ServiceCards.jsx         # 5 cards elásticas con la oferta de clases (lee lib/data.js)
│   ├── CalendarSection.jsx      # Grilla semanal filtrable por disciplina y disponibilidad
│   ├── MotionCards.jsx          # Galería interactiva de Open Mics con InertiaPlugin
│   ├── Showreel.jsx             # Cita de Flor Rodríguez y CTA directo a WhatsApp
│   ├── DoubleMarquee.jsx        # Doble columna infinita de disciplinas del estudio
│   ├── Footer.jsx               # Inscripciones, mapa, contacto, stickers con física y créditos
│   └── TransitionScribble.jsx   # Transición SVG al cargar y al clickear el logo del navbar
│
├── lib/
│   └── data.js                  # Datos estáticos: disciplinas, colores, redes, cards y configs
│
└── public/
    ├── assets/                  # Video, fotos de open mics, QR de WhatsApp, favicon y SVGs
    └── fonts/                   # DM Sans y Epilogue (auto-hospedadas)
```

---

## 📊 Datos centralizados (`lib/data.js`)

Editando `lib/data.js` podés actualizar gran parte del contenido sin tocar componentes:

- `brands`: disciplinas mostradas en el doble marquee.
- `colors`: paleta usada en las tarjetas del marquee.
- `SOCIAL_ICONS`: enlaces e íconos SVG de Instagram y WhatsApp del footer.
- `CARDS_DATA`: las 5 cards de clases (`canto`, `vocal coaching`, `piano`, `guitarra`, `talleres & coros`).
- `WIGGLE_CONFIG`: intensidad (en grados) de la vibración en hover de cada elemento (`0` la desactiva).
- `ANIMATION_CONFIG`: duración y grosor de trazo de `TransitionScribble`.

Los horarios semanales de la grilla viven en `SCHEDULE_DATA` dentro de `components/CalendarSection.jsx`.

---

## ⚙️ Desarrollo local

El proyecto utiliza **`pnpm`** (`pnpm-lock.yaml`).

```bash
# Instalar dependencias
pnpm install

# Levantar servidor de desarrollo (http://localhost:3000)
pnpm dev

# Compilar build de producción
pnpm build

# Correr build de producción localmente
pnpm start
```

---

## 📍 Contacto del estudio

- **Dirección**: Calle 11 e/ 54 y 55, Zona Plaza Moreno, La Plata
- **Instagram**: [@florcantolp](https://www.instagram.com/florcantolp/)
- **WhatsApp**: +54 9 221 571-4403
- **Email**: florcantolp@gmail.com
