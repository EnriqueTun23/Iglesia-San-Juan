import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

import { Icon } from '@/components/ui/Icon'
import type { HeroSlide } from '@/types'

const INTERVAL = 7000

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  const count = slides.length

  useEffect(() => {
    if (count <= 1 || paused) return
    timer.current = window.setTimeout(() => {
      setIndex((current) => (current + 1) % count)
    }, INTERVAL)
    return () => window.clearTimeout(timer.current)
  }, [index, count, paused])

  if (!count) return null

  const slide = slides[index]

  return (
    <section
      className="relative isolate flex min-h-[min(84vh,46rem)] items-end overflow-hidden bg-brand-950"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carrusel"
      aria-label="Mensajes principales de la parroquia"
    >
      {/* Fondo del slide activo */}
      {slides.map((item, itemIndex) => (
        <div
          key={item.id}
          aria-hidden={itemIndex !== index}
          className="absolute inset-0 transition-opacity duration-[1200ms] ease-[var(--ease-out-soft)]"
          style={{ opacity: itemIndex === index ? 1 : 0 }}
        >
          <img
            src={item.image}
            alt={itemIndex === index ? item.imageAlt : ''}
            className="size-full object-cover"
            loading={itemIndex === 0 ? 'eager' : 'lazy'}
          />
        </div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/55 to-brand-950/25" />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-950/85 via-brand-950/25 to-transparent" />

      <div className="container-page relative z-10 pt-28 pb-16 md:pt-36 md:pb-24">
        <div className="max-w-3xl" key={slide.id}>
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-300/90 px-5 py-2 text-xs font-bold tracking-[0.14em] text-brand-950 uppercase shadow-lift">
            <Icon name="sun" className="size-3.5" />
            {slide.eyebrow}
          </span>

          <h1 className="mt-6 font-display text-4xl leading-[1.05] font-bold text-white sm:text-5xl lg:text-7xl">
            {slide.title}
          </h1>

          <p className="mt-6 max-w-2xl font-display text-lg leading-relaxed text-brand-50/90 italic md:text-2xl">
            {slide.quote}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to={slide.cta.to}
              className="inline-flex h-13 items-center gap-2.5 rounded-full bg-white px-7 text-base font-semibold text-brand-950 shadow-lift transition-transform duration-300 hover:-translate-y-0.5"
            >
              {slide.cta.label}
              <Icon name="arrowRight" className="size-4" />
            </Link>
            <Link
              to="/vida-parroquial"
              className="inline-flex h-13 items-center gap-2 rounded-full border border-white/35 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10"
            >
              Vida parroquial
            </Link>
          </div>
        </div>

        {/* Navegacion del carrusel */}
        {count > 1 ? (
          <div className="mt-14 flex items-center gap-6">
            <div className="flex items-center gap-3">
              {slides.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(itemIndex)}
                  aria-label={`Ir a ${item.eyebrow}`}
                  aria-current={itemIndex === index}
                  className="group inline-flex size-4 items-center justify-center"
                >
                  <span
                    className={`block size-2.5 rounded-full transition-all duration-300 ${
                      itemIndex === index
                        ? 'scale-125 bg-brand-300'
                        : 'bg-white/45 group-hover:bg-white/70'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs font-semibold tracking-[0.2em] text-white/50 uppercase">
              {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>
        ) : null}
      </div>
    </section>
  )
}
