import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'light'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand-900 text-brand-50 hover:bg-brand-800 active:bg-brand-950 shadow-soft',
  secondary: 'bg-brand-100 text-brand-900 hover:bg-brand-200 active:bg-brand-300',
  outline:
    'border border-brand-900/25 text-brand-900 hover:border-brand-900/50 hover:bg-brand-50',
  ghost: 'text-brand-900 hover:bg-brand-50',
  light: 'bg-white/95 text-brand-950 hover:bg-white shadow-lift',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-13 px-7 text-base gap-2.5',
}

/** Clases del boton, utiles para <Link> y <a>. */
export function buttonStyles(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
) {
  return cn(
    'inline-flex items-center justify-center rounded-full font-semibold tracking-tight',
    'transition-all duration-300 ease-[var(--ease-out-soft)]',
    'disabled:pointer-events-none disabled:opacity-55',
    VARIANTS[variant],
    SIZES[size],
    className,
  )
}
