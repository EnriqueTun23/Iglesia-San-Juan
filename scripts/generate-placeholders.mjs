#!/usr/bin/env node
/**
 * Genera las imagenes SVG de respaldo del sitio en /public/img.
 *
 * Son ilustraciones vectoriales (no fotografias) pensadas para que el sitio
 * se vea completo desde el primer dia. Cuando tengas fotografias reales,
 * solo cambia la ruta dentro de los JSON de /public/data y borra este script.
 *
 * Uso: node scripts/generate-placeholders.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'img')
mkdirSync(outDir, { recursive: true })

/** Paletas: cielo, resplandor, monte lejano, monte cercano, templo. */
const palettes = {
  atardecer: ['#0b3a22', '#1c6b3a', '#9dcc7d', '#f6ecd2', '#073a1c'],
  amanecer: ['#123a2c', '#2f7d55', '#c3e2ac', '#f6ecd2', '#0b4a24'],
  nocturno: ['#04180f', '#0b3a22', '#4a8f52', '#e9f5df', '#042314'],
  crepuscular: ['#0a2e1d', '#256b45', '#8fbf7e', '#f3e9cf', '#073a1c'],
  dorado: ['#103a20', '#3a7d3f', '#b7d59a', '#f4e7c4', '#0b4a24'],
  mistico: ['#07231a', '#14472e', '#7fb27a', '#eef4e2', '#042314'],
}

/** Perfil de la parroquia: colinas + campanario colonial. */
function scene({ sky, glow, far, near, temple, sun = true, seed = 0 }) {
  const hillShift = (seed % 3) * 40
  const sunX = 1180 - (seed % 4) * 180
  const sunY = 250 + (seed % 3) * 60

  return `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${sky}" />
      <stop offset="45%" stop-color="${glow}" />
      <stop offset="78%" stop-color="${far}" stop-opacity="0.75" />
      <stop offset="100%" stop-color="${near}" stop-opacity="0.9" />
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${far}" stop-opacity="0.95" />
      <stop offset="100%" stop-color="${far}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="temple" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${temple}" />
      <stop offset="100%" stop-color="${temple}" stop-opacity="0.9" />
    </linearGradient>
  </defs>

  <rect width="1600" height="900" fill="url(#sky)" />

  ${
    sun
      ? `<circle cx="${sunX}" cy="${sunY}" r="240" fill="url(#sunGlow)" />
         <circle cx="${sunX}" cy="${sunY}" r="58" fill="${far}" opacity="0.9" />`
      : `<circle cx="${sunX}" cy="${sunY}" r="190" fill="url(#sunGlow)" opacity="0.55" />`
  }

  <path d="M0 ${520 + hillShift} C 220 ${420 + hillShift}, 380 ${560 + hillShift}, 620 ${470 + hillShift}
           S 1080 ${380 + hillShift}, 1320 ${460 + hillShift} S 1540 ${400 + hillShift}, 1600 ${440 + hillShift}
           L1600 900 L0 900 Z" fill="${far}" opacity="0.4" />

  <path d="M0 ${660 + hillShift / 2} C 260 ${580 + hillShift / 2}, 480 ${690 + hillShift / 2}, 760 ${615 + hillShift / 2}
           S 1240 ${540 + hillShift / 2}, 1600 ${605 + hillShift / 2} L1600 900 L0 900 Z" fill="${near}" opacity="0.55" />

  <g fill="url(#temple)" transform="translate(760 300)">
    <rect x="-40" y="300" width="480" height="240" rx="6" />
    <rect x="-140" y="360" width="100" height="180" rx="4" />
    <rect x="340" y="360" width="100" height="180" rx="4" />
    <rect x="-26" y="60" width="112" height="250" rx="6" />
    <path d="M30 60 L30 18 M12 36 L48 36" stroke="${temple}" stroke-width="12" stroke-linecap="round" />
    <path d="M-26 60 L30 0 L86 60 Z" />
    <path d="M30 0 L30 -34 M16 -18 L44 -18" stroke="${temple}" stroke-width="9" stroke-linecap="round" />
    <path d="M150 300 L150 214 a34 34 0 0 1 68 0 L218 300 Z" />
    <path d="M262 300 L262 236 a30 30 0 0 1 60 0 L322 300 Z" />
    <path d="M-90 420 L-90 386 a26 26 0 0 1 52 0 L-38 420 Z" />
    <path d="M380 420 L380 386 a26 26 0 0 1 52 0 L432 420 Z" />
  </g>

  <rect width="1600" height="900" fill="${glow}" opacity="0.08" />
  <rect width="1600" height="900" fill="${temple}" opacity="0.06" />
`
}

function wrap(inner, { width = 1600, height = 900 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
${inner}
</svg>
`
}

/** Ilustraciones del sitio. */
const images = [
  ['hero-1.svg', { sky: '#082a19', glow: '#1c6b3a', far: '#f6ecd2', near: '#0b4a24', temple: '#042314', sun: true, seed: 1 }],
  ['hero-2.svg', { sky: '#04180f', glow: '#0b3a22', far: '#9dcc7d', near: '#073a1c', temple: '#021008', sun: true, seed: 3 }],
  ['hero-3.svg', { sky: '#0a2e1d', glow: '#256b45', far: '#f3e9cf', near: '#14652f', temple: '#052a15', sun: true, seed: 5 }],
  ['community.svg', { sky: '#103a20', glow: '#3a7d3f', far: '#b7d59a', near: '#1d5c33', temple: '#0b4a24', sun: true, seed: 2 }],
  ['news-1.svg', { sky: '#07231a', glow: '#14472e', far: '#eef4e2', near: '#0b4a24', temple: '#042314', sun: false, seed: 4 }],
  ['news-2.svg', { sky: '#0b3a22', glow: '#2f7d55', far: '#c3e2ac', near: '#0f4c2a', temple: '#073a1c', sun: true, seed: 6 }],
  ['news-3.svg', { sky: '#123a2c', glow: '#3f8552', far: '#f6ecd2', near: '#14652f', temple: '#0a3c1f', sun: false, seed: 7 }],
  ['news-4.svg', { sky: '#0a2e1d', glow: '#2c6f46', far: '#9dcc7d', near: '#104a29', temple: '#052a15', sun: true, seed: 8 }],
  ['news-5.svg', { sky: '#103a20', glow: '#357a45', far: '#f4e7c4', near: '#12512c', temple: '#073a1c', sun: false, seed: 9 }],
  ['news-6.svg', { sky: '#0c3120', glow: '#2a7049', far: '#c9dfa8', near: '#0f4527', temple: '#073a1c', sun: true, seed: 10 }],
  ['galeria-1.svg', { sky: '#082a19', glow: '#1c6b3a', far: '#f6ecd2', near: '#0b4a24', temple: '#042314', sun: true, seed: 11 }],
  ['galeria-2.svg', { sky: '#04180f', glow: '#0d3f26', far: '#9dcc7d', near: '#073a1c', temple: '#021008', sun: false, seed: 12 }],
  ['galeria-3.svg', { sky: '#0e3620', glow: '#2b7049', far: '#b7d59a', near: '#104a29', temple: '#052a15', sun: false, seed: 13 }],
  ['galeria-4.svg', { sky: '#123a2c', glow: '#3f8552', far: '#f6ecd2', near: '#14652f', temple: '#0a3c1f', sun: true, seed: 14 }],
  ['galeria-5.svg', { sky: '#061d13', glow: '#0f4026', far: '#8fbf7e', near: '#082f1a', temple: '#02150b', sun: true, seed: 15 }],
  ['galeria-6.svg', { sky: '#0f3a22', glow: '#317a4c', far: '#eef4e2', near: '#12512c', temple: '#073a1c', sun: false, seed: 16 }],
]

for (const [name, options] of images) {
  writeFileSync(join(outDir, name), wrap(scene(options)))
}

/** Portada de la revista: dos bloques y un título. */
writeFileSync(
  join(outDir, 'magazine.svg'),
  wrap(
    `
  <defs>
    <linearGradient id="cover" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b4a24" />
      <stop offset="55%" stop-color="#14652f" />
      <stop offset="100%" stop-color="#073a1c" />
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#cover)" />
  <circle cx="1240" cy="220" r="240" fill="#9dcc7d" opacity="0.16" />
  <circle cx="1240" cy="220" r="120" fill="#e9f5df" opacity="0.14" />
  <g fill="#e9f5df" opacity="0.9" transform="translate(180 250)">
    <rect x="-30" y="240" width="420" height="190" rx="6" />
    <rect x="-110" y="290" width="86" height="140" rx="4" />
    <rect x="300" y="290" width="86" height="140" rx="4" />
    <rect x="-18" y="40" width="96" height="200" rx="6" />
    <path d="M30 40 L30 4 M14 20 L46 20" stroke="#e9f5df" stroke-width="11" stroke-linecap="round" />
    <path d="M130 240 L130 176 a28 28 0 0 1 56 0 L186 240 Z" />
    <path d="M-60 360 L-60 330 a22 22 0 0 1 44 0 L-16 360 Z" />
  </g>
  <text x="180" y="140" font-family="Georgia, serif" font-size="52" fill="#e9f5df" letter-spacing="6">
    OJITA PARROQUITA
  </text>
  <text x="180" y="200" font-family="Georgia, serif" font-size="34" fill="#9dcc7d" letter-spacing="3">
    EDICIÓN DE OCTUBRE 2026
  </text>
`,
    { width: 1600, height: 900 },
  ),
)

/** Marca del logotipo: templo con cruz, en silueta filled para que se lea a 32px. */
writeFileSync(
  join(outDir, 'logo-mark.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img">
  <g fill="#073a1c">
    <path d="M29 1h6v6h6v6h-6v7h-6v-7h-6V7h6z" />
    <path d="M32 13 45 24H19z" />
    <path d="M24 23h16v33H24z" />
    <path d="M12 33h9v23h-9z" />
    <path d="M43 33h9v23h-9z" />
    <path d="M6 50h52v7H6z" />
  </g>
  <path d="M28 56v-7a4 4 0 0 1 8 0v7z" fill="#e9f5df" />
</svg>
`,
)

console.log(`OK: ${images.length + 2} imagenes generadas en public/img.`)
