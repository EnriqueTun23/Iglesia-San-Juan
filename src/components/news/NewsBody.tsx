import { Icon } from '@/components/ui/Icon'
import type { NewsBlock } from '@/types'

/**
 * Renderiza el cuerpo de una noticia a partir de los bloques definidos en el JSON.
 * Cada tipo de bloque tiene su propia presentacion; agregar uno nuevo requiere
 * solo un caso nuevo aqui y en los tipos de `src/types`.
 */
export function NewsBody({ blocks }: { blocks: NewsBlock[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'paragraph':
            return (
              <p key={index} className="text-base leading-[1.8] text-ink-soft md:text-lg">
                {block.text}
              </p>
            )

          case 'heading':
            return (
              <h2
                key={index}
                className="pt-4 font-display text-2xl font-semibold text-ink md:text-3xl"
              >
                {block.text}
              </h2>
            )

          case 'quote':
            return (
              <blockquote
                key={index}
                className="relative rounded-2xl border-l-4 border-brand-400 bg-brand-50 px-7 py-6"
              >
                <Icon
                  name="quote"
                  className="absolute top-4 right-5 size-8 text-brand-200"
                  strokeWidth={1.25}
                />
                <p className="font-display text-lg leading-relaxed text-brand-900 italic md:text-xl">
                  {block.text}
                </p>
                {block.author ? (
                  <footer className="mt-3 text-sm font-medium text-brand-700">
                    — {block.author}
                  </footer>
                ) : null}
              </blockquote>
            )

          case 'list':
            return block.style === 'number' ? (
              <ol key={index} className="space-y-3">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="flex gap-4 text-base leading-relaxed text-ink-soft">
                    <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                      {itemIndex + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={index} className="space-y-3">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="flex gap-4 text-base leading-relaxed text-ink-soft">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )

          case 'image':
            return (
              <figure key={index}>
                <img
                  src={block.src}
                  alt={block.alt}
                  className="w-full rounded-2xl"
                  loading="lazy"
                />
                {block.caption ? (
                  <figcaption className="mt-3 text-center text-sm text-ink-muted italic">
                    {block.caption}
                  </figcaption>
                ) : null}
              </figure>
            )

          case 'callout':
            return (
              <aside
                key={index}
                className="rounded-2xl border border-brand-200 bg-brand-100/60 px-6 py-5"
              >
                {block.title ? (
                  <p className="flex items-center gap-2 text-sm font-bold tracking-wide text-brand-800 uppercase">
                    <Icon name="sparkles" className="size-4" />
                    {block.title}
                  </p>
                ) : null}
                <p className="mt-2 text-base leading-relaxed text-ink-soft">{block.text}</p>
              </aside>
            )

          case 'divider':
            return (
              <div
                key={index}
                className="divider-ornament py-2"
                role="separator"
                aria-hidden="true"
              >
                <span>✦</span>
              </div>
            )

          default:
            return null
        }
      })}
    </div>
  )
}
