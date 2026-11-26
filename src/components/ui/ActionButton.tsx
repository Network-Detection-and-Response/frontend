import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  icon?: string
  tone?: 'critical' | 'secondary' | 'primary'
  fullWidth?: boolean
}

const toneClass = {
  critical: 'bg-alert-crit text-white hover:bg-alert-crit/90',
  secondary:
    'border border-border-restrained bg-surface-elevated text-text-primary hover:border-primary-bright/40 hover:bg-canvas',
  primary: 'bg-primary-violet text-white hover:bg-primary-violet/90',
} as const

export function ActionButton({
  children,
  icon,
  tone = 'secondary',
  fullWidth = false,
  className,
  disabled,
  title,
  type = 'button',
  ...rest
}: ActionButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      title={title}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs font-semibold transition-all',
        toneClass[tone],
        fullWidth && 'w-full',
        disabled && 'cursor-not-allowed opacity-80',
        className,
      )}
      {...rest}
    >
      {icon ? <span className="material-symbols-outlined text-[16px]">{icon}</span> : null}
      {children}
    </button>
  )
}
