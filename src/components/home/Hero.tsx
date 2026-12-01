import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type PanInfo } from 'motion/react'

import { Icon } from '@/components/ui/Icon'
import type { HeroSlide } from '@/types'

const INTERVAL = 35000
const EASE = [0.22, 1, 0.36, 1] as const
const PARALLAX_RANGE = 70

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const sectionRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()
  const count = slides.length

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const parallaxY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, PARALLAX_RANGE])

  useEffect(() => {
    if (count <= 1 || paused || reduceMotion) return
    timer.current = window.setTimeout(() => setIndex((current) => (current + 1) % count), INTERVAL)
    return () => window.clearTimeout(timer.current)
  }, [index, count, paused, reduceMotion])

  const goTo = useCallback((nextIndex: number) => setIndex((nextIndex + count) % count), [count])
  const next = useCallback(() => goTo(index + 1), [goTo, index])
  const previous = useCallback(() => goTo(index - 1), [goTo, index])
  const onDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 56 || info.velocity.x > 450) previous()
    else if (info.offset.x < -56 || info.velocity.x < -450) next()
  }

  if (!count) return null
  const slide = slides[index]

  return (
    <motion.section
      ref={sectionRef}
      className="relative isolate flex min-h-[calc(100svh-4.5rem)] touch-pan-y items-end overflow-hidden bg-brand-950 sm:min-h-[min(92svh,54rem)] lg:min-h-[min(92svh,62rem)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false)
      }}
      drag={reduceMotion ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.08}
      onDragEnd={onDragEnd}
      aria-roledescription="carrusel"
      aria-label="Mensajes principales de la parroquia"
    >
      <motion.div className="absolute -inset-y-20 inset-x-0" style={{ y: parallaxY }}>
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={slide.id}
            className="absolute inset-0"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1.1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: reduceMotion ? 0.01 : 1.35, ease: EASE }}
          >
            <img src={slide.image} alt={slide.imageAlt} className="size-full object-cover object-center" loading={index === 0 ? 'eager' : 'lazy'} />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/60 to-brand-950/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-950/85 via-brand-950/25 to-transparent" />
      <div className="hero-grain absolute inset-0 opacity-30" aria-hidden="true" />

      <div className="container-page relative z-10 pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-36 md:pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            className="max-w-3xl"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={{ visible: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } }, hidden: {} }}
          >
            <motion.span variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} transition={{ duration: 0.65, ease: EASE }} className="inline-flex items-center gap-2 rounded-full bg-brand-300/90 px-5 py-2 text-xs font-bold tracking-[0.14em] text-brand-950 uppercase shadow-lift">
              <Icon name="sun" className="size-3.5" />
              {slide.eyebrow}
            </motion.span>
            <motion.h1 variants={{ hidden: { opacity: 0, y: 26 }, visible: { opacity: 1, y: 0 } }} transition={{ duration: 0.72, ease: EASE }} className="mt-5 max-w-4xl font-display text-[clamp(2.5rem,7vw,5.6rem)] leading-[1.02] font-bold text-white">
              {slide.title}
            </motion.h1>
            <motion.p variants={{ hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0 } }} transition={{ duration: 0.7, ease: EASE }} className="mt-5 max-w-2xl font-display text-base leading-relaxed text-brand-50/90 italic sm:text-lg md:mt-6 md:text-2xl">
              {slide.quote}
            </motion.p>
            <motion.div variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0 } }} transition={{ duration: 0.65, ease: EASE }} className="mt-9 flex flex-wrap items-center gap-4">
              <motion.div whileHover={reduceMotion ? undefined : { y: -3 }} whileTap={{ scale: 0.98 }}>
                <Link to={slide.cta.to} className="inline-flex h-13 items-center gap-2.5 rounded-full bg-white px-7 text-base font-semibold text-brand-950 shadow-lift">
                  {slide.cta.label}<Icon name="arrowRight" className="size-4" />
                </Link>
              </motion.div>
              <motion.div whileHover={reduceMotion ? undefined : { y: -3 }} whileTap={{ scale: 0.98 }}>
                <Link to="/vida-parroquial" className="inline-flex h-13 items-center gap-2 rounded-full border border-white/35 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10">
                  Vida parroquial
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {count > 1 ? (
          <div className="mt-10 sm:mt-14">
            <div className="inline-flex items-center gap-4 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 shadow-lift backdrop-blur-md sm:gap-5 sm:px-5">
              <div className="flex items-center gap-2.5">
                {slides.map((item, itemIndex) => (
                  <button key={item.id} type="button" onClick={() => goTo(itemIndex)} aria-label={`Ir a ${item.eyebrow}`} aria-current={itemIndex === index} className="group inline-flex size-4 items-center justify-center">
                    <motion.span layout transition={{ duration: 0.38, ease: EASE }} className={`block rounded-full ${itemIndex === index ? 'h-2.5 w-8 bg-brand-300 shadow-[0_0_10px_rgb(157,204,125,0.6)]' : 'size-2.5 bg-white/40 group-hover:bg-white/70'}`} />
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold tracking-[0.2em] text-white/55 uppercase">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
              <div className="flex items-center gap-1.5 border-l border-white/20 pl-4">
                <motion.button type="button" onClick={previous} whileHover={{ y: -2 }} whileTap={{ scale: 0.92 }} className="hero-control" aria-label="Mensaje anterior"><Icon name="chevronLeft" className="size-4" /></motion.button>
                <motion.button type="button" onClick={next} whileHover={{ y: -2 }} whileTap={{ scale: 0.92 }} className="hero-control" aria-label="Siguiente mensaje"><Icon name="chevronRight" className="size-4" /></motion.button>
              </div>
            </div>
            <div className="hero-progress mt-3 max-w-40" aria-hidden="true"><span key={`${index}-${paused}`} className="hero-progress-bar" style={{ animationDuration: `${INTERVAL}ms`, animationPlayState: paused ? 'paused' : 'running' }} /></div>
          </div>
        ) : null}
      </div>
    </motion.section>
  )
}
