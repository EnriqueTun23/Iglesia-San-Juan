#!/usr/bin/env node
/**
 * Verifica los archivos JSON editables de /public/data.
 *
 * - Valida que cada archivo sea JSON correcto.
 * - Comprueba que los slugs / ids sean únicos.
 * - Advierte sobre caracteres fuera del rango habitual (CJK, emoji, etc.).
 * - Advierte sobre referencias a imágenes que no existen en /public.
 *
 * Uso: node scripts/check-data.mjs
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = join(root, 'public', 'data')
const publicDir = join(root, 'public')

const problems = []
const notes = []

function collectStrings(value, path, out) {
  if (typeof value === 'string') {
    out.push({ path, value })
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => collectStrings(item, `${path}[${index}]`, out))
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      collectStrings(item, `${path}.${key}`, out)
    }
  }
}

const files = readdirSync(dataDir).filter((file) => file.endsWith('.json'))

for (const file of files) {
  const raw = readFileSync(join(dataDir, file), 'utf8')

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch (error) {
    problems.push(`${file}: JSON inválido -> ${error.message}`)
    continue
  }

  const strings = []
  collectStrings(parsed, file, strings)

  for (const { path, value } of strings) {
    // Caracteres fuera del rango latino comun, emojis y signos no habituales.
    const suspicious = value.match(/[\u3040-\u30ff\u4e00-\u9fff\uff00-\uffef]/g)
    if (suspicious) {
      problems.push(`${path}: caracteres inesperados -> ${[...new Set(suspicious)].join(' ')}`)
    }
    if (/\s{2,}/.test(value)) {
      notes.push(`${path}: espacios dobles`)
    }
    // Rutas de imagen que deben existir en /public.
    const imageMatch = value.match(/^\/img\/[\w.-]+\.svg$/)
    if (imageMatch && !existsSync(join(publicDir, imageMatch[0]))) {
      problems.push(`${path}: falta la imagen ${value}`)
    }
  }

  // Unicidad de ids y slugs en el nivel superior de cada arreglo.
  if (Array.isArray(parsed)) {
    checkUnique(parsed, file, 'id')
    checkUnique(parsed, file, 'slug')
  } else {
    for (const [key, value] of Object.entries(parsed)) {
      if (Array.isArray(value)) {
        checkUnique(value, `${file}.${key}`, 'id')
        checkUnique(value, `${file}.${key}`, 'slug')
      }
    }
  }
}

function checkUnique(list, label, key) {
  const seen = new Set()
  for (const item of list) {
    if (!item || typeof item !== 'object' || !(key in item)) continue
    const value = item[key]
    if (seen.has(value)) problems.push(`${label}: ${key} duplicado -> ${value}`)
    seen.add(value)
  }
}

for (const note of notes) console.log(`aviso: ${note}`)
if (problems.length) {
  console.error(`\n${problems.length} problema(s):`)
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}
console.log(`OK: ${files.length} archivo(s) de data validados.`)
