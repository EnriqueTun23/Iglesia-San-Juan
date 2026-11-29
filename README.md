# Parroquia San Juan Bautista · Tekax, Yucatán

Sitio web de la parroquia. React 19 + Vite + TypeScript, con **Todo el contenido editable en archivos JSON** dentro de `public/data/` — sin base de datos ni backend.

---

## Stack

| Capa | Tecnología | Para qué |
| --- | --- | --- |
| UI | React 19 + TypeScript | Componentes y tipos |
| Estilos | Tailwind CSS v4 (`@theme`) | Tokens de diseño en `src/styles/index.css` |
| Datos | TanStack Query v5 | Cache, revalidación y estados de carga/errror |
| Navegación | React Router v8 | Rutas anidadas + errores por ruta |
| Estado | Zustand v5 | Estado de interfaz (menú, filtros, vista del calendario) |
| Iconos | lucide-react | Set de iconos referenciados por nombre en los JSON |

---

## Comandos

```bash
npm run dev             # servidor de desarrollo
npm run build           # typecheck + build de producción
npm run preview         # sirve el build
npm run lint            # eslint
npm run typecheck       # solo TypeScript
npm run check:data      # valida los JSON editables
npm run generate:images # regenera las ilustraciones SVG de respaldo
```

---

## Arquitectura

```
public/
  data/                  ← CONTENIDO EDITABLE (aquí se edita el sitio)
    site.json            nombre, nav, contacto, horarios, misas, redes
    home.json            portada: hero, accesos rápidos, secciones, revista
    news.json            noticias (con su cuerpo en bloques)
    events.json          calendario: categorías + eventos (incluye recurrencias)
    sacramentos.json     sacramentos: requisitos, documentos, pasos
    grupos.json          grupos y pastorales
    formacion.json       recursos de formación
    galeria.json         fotos de la galería
    apoyo.json           métodos de apoyo, transparencia y FAQ
  img/                   ilustraciones SVG de respaldo (reemplazar por fotos)
  robots.txt, sitemap.xml

src/
  app/
    router.tsx           definición de rutas (react-router)
    queryClient.ts       configuración de TanStack Query
  components/
    layout/              cabecera, pie, encabezado de página, scroll
    ui/                  primitivas: Button, Badge, Icon, Layout, Reveal, States
    home/                secciones de la portada
    news/                tarjetas, listado con filtros y render de bloques
    calendar/            calendario parroquial (mes + agenda)
  features/              ← CAPA DE DATOS (un módulo por dominio)
    site/useSite.ts
    home/useHomeContent.ts
    news/useNews.ts
    calendar/useCalendar.ts
    life/useLife.ts
  pages/                 una página por ruta
  stores/                Zustand (uiStore, newsFiltersStore)
  lib/                   fetcher, queryKeys, format (fechas/recurrencias), seo, cn
  types/                 tipos de todos los JSON
  styles/index.css       tokens de diseño (@theme) + base
scripts/
  check-data.mjs         valida los JSON y las rutas de imágenes
  generate-placeholders.mjs
```

### Reglas de la arquitectura

1. **Los datos entran por `features/` y solo por ahí.** Ninguna página hace `fetch` directo.
2. **Cada dominio tiene sus propias claves de query** (`src/lib/queryKeys.ts`) para evitar colisiones.
3. **Las páginas no conocen la forma del JSON**: reciben `useX()` y renderizan.
4. **Los tipos de `src/types/index.ts` son el contrato** con los JSON. Si agregas un campo, actualiza ambos.
5. **Los iconos se referencian por nombre** (`"calendar"`, `"heart"`…) y se resuelven en `src/components/ui/Icon.tsx`. Para uno nuevo, regístralo en el mapa `ICONS`.

---

## Editar el contenido

### 1. Textos generales
`public/data/site.json` → nombre de la parroquia, menú, teléfono, dirección, horarios de oficina y de misa, redes sociales.

### 2. Portada
`public/data/home.json`:
- `hero[]` — diapositivas del carrusel (eyebrow, título, cita, imagen, botón).
- `quickAccess[]` — las 6 tarjetas bajo el hero.
- `community`, `schedule`, `highlights[]`, `magazine`, `parishLife`, `reflection`, `cta`.

### 3. Noticias
`public/data/news.json`. Cada noticia tiene un `slug` (URL pública) y un `body` con bloques:

```jsonc
"body": [
  { "type": "paragraph", "text": "Texto normal." },
  { "type": "heading",   "text": "Subtítulo" },
  { "type": "list", "style": "bullet", "items": ["…"] },
  { "type": "quote",  "text": "Cita", "author": "Autor" },
  { "type": "callout", "title": "Aviso", "text": "…" },
  { "type": "image",   "src": "/img/news-1.svg", "alt": "…", "caption": "…" },
  { "type": "divider" }
]
```

Tipos de bloque disponibles: `paragraph`, `heading`, `list`, `quote`, `callout`, `image`, `divider`.
Para agregar uno nuevo: edita el tipo en `src/types/index.ts` y su `case` en `src/components/news/NewsBody.tsx`.

### 4. Calendario
`public/data/events.json`. Cada evento acepta recurrencia:

```jsonc
{
  "id": "misa-dominical",
  "title": "Misa dominical",
  "start": "2026-10-04T08:00:00",
  "end":   "2026-10-04T09:30:00",
  "category": "liturgia",
  "location": "Templo parroquial",
  "recurrence": {
    "frequency": "weekly",      // daily | weekly | monthly
    "interval": 1,              // cada N periodos
    "weekdays": [0],            // 0 = domingo (solo en weekly)
    "dayOfMonth": 15,           // solo en monthly
    "until": "2027-06-30",      // opcional
    "count": 52                 // opcional
  }
}
```

Las categorías (`categories[]`) controlan el color y los filtros del calendario.

### 5. Imágenes
Hoy son ilustraciones SVG generadas (`npm run generate:images`). Para usar fotografías reales:

1. Deja los archivos en `public/img/` (por ejemplo `public/img/hero-1.jpg`).
2. Cambia la ruta en el JSON correspondiente (`"image": "/img/hero-1.jpg"`).
3. Ajusta el `alt` para accesibilidad.

`npm run check:data` avisa si alguna imagen referenciada no existe.

---

## Rutas

| Ruta | Página |
| --- | --- |
| `/` | Portada |
| `/noticias` | Listado con filtros por categoría y búsqueda |
| `/noticias/:slug` | Detalle de la noticia |
| `/calendario` | Calendario (vista mes y agenda) |
| `/vida-parroquial` | Índice de vida parroquial |
| `/vida-parroquial/sacramentos` | Sacramentos |
| `/vida-parroquial/grupos-y-pastorales` | Grupos y pastorales |
| `/vida-parroquial/formacion-en-la-fe` | Recursos de formación |
| `/vida-parroquial/galeria-parroquial` | Galería con visor de imagen |
| `/vida-parroquial/apoya-nuestra-mision` | Formas de apoyo + FAQ |
| `*` | 404 |

---

## Diseño

El tema litúrgico activo se elige en [`public/data/theme.json`](public/data/theme.json), sin cambiar código. Edita `"activeTheme"` con uno de estos valores:

- `"verde"`: Tiempo Ordinario.
- `"morado"`: Adviento y Cuaresma.
- `"blanco"`: Navidad y Pascua; usa blanco cálido con acentos dorados.

Cada tema incluye su propia escala `50` a `950`; puede ajustarse ahí si se desea una variante de color. El mismo JSON deja documentados los tiempos a los que corresponde cada tema.

Los tokens base viven en `src/styles/index.css` dentro de `@theme`:

- **Tema litúrgico**: `--color-brand-50 … --color-brand-950`, cargado desde `theme.json` al abrir el sitio (verde como respaldo inicial).
- **Tinta**: `--color-ink`, `--color-ink-soft`, `--color-ink-muted`, `--color-ink-faint`.
- **Superficies**: `--color-cream`, `--color-cream-deep`, `--color-surface`, `--color-line`.
- **Tipografía**: `--font-display` (Playfair Display) para títulos, `--font-sans` (Noto Sans) para texto.
- **Radios y sombras**: `--radius-*`, `--shadow-soft`, `--shadow-lift`.

Cambiar un valor ahí actualiza todo el sitio.

---

## Publicación

`npm run build` genera `dist/`. El sitio es estático: cualquier hosting sirve `dist/`.

Para Netlify, Vercel, Cloudflare Pages o GitHub Pages, sube `dist/` y configura el fallback de SPA a `index.html` (todas las rutas devuelven el mismo bundle).

Antes de publicar:

- [ ] Reemplazar las ilustraciones de `public/img/` por fotografías reales.
- [ ] Actualizar teléfono, correo y dirección en `public/data/site.json`.
- [ ] Agregar el dominio real en `public/robots.txt` (línea `Sitemap:`).
- [ ] Completar el `sitemap.xml` con las noticias nuevas.
- [ ] Verificar los datos con `npm run check:data`.
