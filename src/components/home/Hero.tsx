import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import type { EmblaCarouselType } from 'embla-carousel'
import { useReducedMotion } from 'motion/react'

import { Icon } from '@/components/ui/Icon'
import type { HeroSlide } from '@/types'

/** Tiempo que cada mensaje permanece en pantalla antes de avanzar solo. */
const AUTOPLAY_DELAY = 7000
/** Intensidad del parallax de las imagenes al avanzar o arrastrar. */
const TWEEN_FACTOR_BASE = 0.12

/**
 * Hero a pantalla completa: la seccion entera es el carrusel (embla-carousel).
 * Cada diapositiva ocupa el 100% del alto y ancho disponibles, avanza sola,
 * se pausa al pasar el mouse o al enfocar un control y se puede arrastrar.
 */
export function Hero({ slides }: { slides: HeroSlide[] }) {
  const reduceMotion = useReducedMotion()
  const count = slides.length
  const hasMany = count > 1

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: hasMany, align: 'center', duration: 34, watchDrag: hasMany },
    hasMany
      ? [
          Autoplay({
            delay: AUTOPLAY_DELAY,
            stopOnInteraction: false,
            stopOnMouseEnter: true,
            stopOnFocusIn: true,
          }),
        ]
      : [],
  )

  const [selected, setSelected] = useState(0)
  const [mounted, setMounted] = useState(false)
  const tweenNodes = useRef<HTMLElement[]>([])
  const tweenFactor = useRef(0)
  const progressRef = useRef<HTMLSpanElement>(null)

  /* --- Entrada del texto en la primera carga ------------------------------ */
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  /* --- Indice activo ------------------------------------------------------ */
  useEffect(() => {
    if (!emblaApi) return
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap())
    onSelect()
    emblaApi.on('select', onSelect).on('reInit', onSelect)
    return () => {
      emblaApi.off('select', onSelect).off('reInit', onSelect)
    }
  }, [emblaApi])

  /* --- Respeta "reducir movimiento": sin autoplay -------------------------- */
  useEffect(() => {
    const autoplay = emblaApi?.plugins().autoplay
    if (!autoplay) return
    if (reduceMotion) autoplay.stop()
    else autoplay.play()
  }, [emblaApi, reduceMotion])

  /* --- Parallax de las imagenes ------------------------------------------- */
  const setTweenNodes = useCallback((api: EmblaCarouselType) => {
    tweenNodes.current = api
      .slideNodes()
      .map((slide) => slide.querySelector('.hero-parallax'))
      .filter((node): node is HTMLElement => node !== null)
    tweenFactor.current = TWEEN_FACTOR_BASE * api.scrollSnapList().length
  }, [])

  const tweenParallax = useCallback((api: EmblaCarouselType, eventName?: string) => {
    const engine = api.internalEngine()
    const scrollProgress = api.scrollProgress()
    const slidesInView = api.slidesInView()
    const isScrollEvent = eventName === 'scroll'

    api.scrollSnapList().forEach((scrollSnap, snapIndex) => {
      let diffToTarget = scrollSnap - scrollProgress
      const slidesInSnap = engine.slideRegistry[snapIndex]

      slidesInSnap.forEach((slideIndex) => {
        if (isScrollEvent && !slidesInView.includes(slideIndex)) return

        if (engine.options.loop) {
          engine.slideLooper.loopPoints.forEach((loopItem) => {
            const target = loopItem.target()
            if (slideIndex !== loopItem.index || target === 0) return
            const sign = Math.sign(target)
            if (sign === -1) diffToTarget = scrollSnap - (1 + scrollProgress)
            if (sign === 1) diffToTarget = scrollSnap + (1 - scrollProgress)
          })
        }

        const node = tweenNodes.current[slideIndex]
        if (node) node.style.transform = `translateX(${diffToTarget * -tweenFactor.current * 100}%)`
      })
    })
  }, [])

  useEffect(() => {
    if (!emblaApi) return
    if (reduceMotion) {
      tweenNodes.current.forEach((node) => (node.style.transform = ''))
      return
    }
    setTweenNodes(emblaApi)
    tweenParallax(emblaApi)
    emblaApi
      .on('reInit', setTweenNodes)
      .on('reInit', tweenParallax)
      .on('scroll', tweenParallax)
      .on('slideFocus', tweenParallax)
    return () => {
      emblaApi
        .off('reInit', setTweenNodes)
        .off('reInit', tweenParallax)
        .off('scroll', tweenParallax)
        .off('slideFocus', tweenParallax)
    }
  }, [emblaApi, reduceMotion, setTweenNodes, tweenParallax])

  /* --- Barra de progreso sincronizada con el autoplay --------------------- */
  useEffect(() => {
    const autoplay = emblaApi?.plugins().autoplay
    if (!autoplay || reduceMotion) return
    let frame = 0
    const tick = () => {
      const remaining = autoplay.timeUntilNext()
      const bar = progressRef.current
      if (bar && remaining !== null) {
        const elapsed = Math.min(Math.max(1 - remaining / AUTOPLAY_DELAY, 0), 1)
        bar.style.transform = `scaleX(${elapsed})`
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [emblaApi, reduceMotion])

  const scrollTo = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi])
  const previous = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const next = useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  if (!count) return null

  return (
    <section
      className="relative isolate h-[clamp(28rem,78svh,44rem)] overflow-hidden bg-brand-950 lg:h-[clamp(32rem,80svh,50rem)]"
      aria-roledescription="carrusel"
      aria-label="Mensajes principales de la parroquia"
    >
      {/* Viewport de embla: cubre toda la seccion */}
      <div className="absolute inset-0 overflow-hidden" ref={emblaRef}>
        <div className="flex h-full touch-pan-y">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              className="hero-slide relative flex h-full min-w-0 flex-[0_0_100%] items-end overflow-hidden"
              data-active={mounted && index === selected}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${index + 1} de ${count}: ${slide.eyebrow}`}
              aria-hidden={index !== selected}
            >
              <div className="hero-parallax absolute inset-y-0 -inset-x-[14%]">
                <img
                  src={slide.image}
                  alt={slide.imageAlt}
                  draggable={false}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  className="hero-slide-image size-full object-cover object-center select-none"
                />
              </div>

              {/* Velo verde: denso a la izquierda para el texto, abierto a la derecha. */}
              <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-950/55 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-transparent to-brand-950/45" />
              <div className="hero-grain absolute inset-0 opacity-20" aria-hidden="true" />

              <div className="container-page relative z-10 flex h-full flex-col justify-center pt-24 pb-28 sm:pb-32 md:pt-28">
                <div className="hero-slide-copy max-w-xl">
                  <span className="block text-[0.7rem] font-semibold tracking-[0.3em] text-gold-400 uppercase sm:text-xs">
                    {slide.eyebrow}
                  </span>
                  <h1 className="mt-4 font-display text-[clamp(1.9rem,4.4vw,3.75rem)] leading-[1.08] font-bold text-white">
                    {slide.title}
                    {slide.titleAccent ? (
                      <span className="block text-gold-400 italic">{slide.titleAccent}</span>
                    ) : null}
                  </h1>
                  <p className="mt-4 line-clamp-3 max-w-lg text-sm leading-relaxed text-brand-50/80 sm:mt-5 sm:text-base">
                    {slide.quote}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
                    <Link
                      to={slide.cta.to}
                      tabIndex={index === selected ? undefined : -1}
                      className="hero-cta inline-flex h-12 items-center gap-2.5 rounded-full bg-gold-400 px-6 text-sm font-semibold text-brand-950 shadow-lift hover:bg-gold-300"
                    >
                      {slide.cta.label}
                      <Icon name="arrowRight" className="size-4" />
                    </Link>
                    <Link
                      to="/vida-parroquial"
                      tabIndex={index === selected ? undefined : -1}
                      className="hero-cta inline-flex h-12 items-center gap-2 rounded-full border border-white/40 px-6 text-sm font-semibold text-white hover:bg-white/10"
                    >
                      Vida parroquial
                    </Link>
                  </div>
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Controles: fuera del viewport para no desplazarse con las diapositivas */}
      {hasMany ? (
        <>
          {/* Flechas al borde: solo donde el contenedor deja margen libre. */}
          <button
            type="button"
            onClick={previous}
            className="hero-arrow left-2 hidden xl:inline-flex 2xl:left-6"
            aria-label="Mensaje anterior"
          >
            <Icon name="chevronLeft" className="size-5" />
          </button>
          <button
            type="button"
            onClick={next}
            className="hero-arrow right-2 hidden xl:inline-flex 2xl:right-6"
            aria-label="Siguiente mensaje"
          >
            <Icon name="chevronRight" className="size-5" />
          </button>

          <div className="absolute inset-x-0 bottom-20 z-20 sm:bottom-24">
            <div className="container-page flex items-center justify-between gap-4">
              <span className="text-[0.65rem] text-white/45">{slides[selected]?.credit}</span>
              <div className="flex items-center gap-2.5">
                {/* Debajo de xl las flechas viven junto a los puntos. */}
                <button type="button" onClick={previous} className="hero-mini-arrow xl:hidden" aria-label="Mensaje anterior">
                  <Icon name="chevronLeft" className="size-4" />
                </button>
                {slides.map((item, itemIndex) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollTo(itemIndex)}
                    aria-label={`Ir a ${item.eyebrow}`}
                    aria-current={itemIndex === selected}
                    className="group inline-flex h-4 items-center justify-center"
                  >
                    {itemIndex === selected ? (
                      <span className="hero-dot-track">
                        {/* La barra dorada avanza con el temporizador del autoplay. */}
                        <span
                          ref={progressRef}
                          className="hero-dot-fill"
                          style={{ transform: reduceMotion ? 'scaleX(1)' : 'scaleX(0)' }}
                        />
                      </span>
                    ) : (
                      <span className="hero-dot" />
                    )}
                  </button>
                ))}
                <button type="button" onClick={next} className="hero-mini-arrow xl:hidden" aria-label="Siguiente mensaje">
                  <Icon name="chevronRight" className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </section>
  )
}
