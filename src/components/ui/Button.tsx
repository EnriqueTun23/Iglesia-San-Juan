import type { ComponentProps } from 'react'

import { buttonStyles, type ButtonSize, type ButtonVariant } from '@/components/ui/buttonStyles'

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
}

/** Boton base. Para enlaces usa <Link> con `buttonStyles(...)`. */
export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonStyles(variant, size, className)} {...props} />
}
