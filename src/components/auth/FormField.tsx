import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export function FormField({ label, error, className, id, ...rest }: FormFieldProps) {
  const fieldId = id ?? rest.name
  return (
    <label className="block space-y-1.5" htmlFor={fieldId}>
      <span className="font-mono text-[11px] tracking-wide text-text-muted uppercase">{label}</span>
      <input
        id={fieldId}
        className={cn(
          'w-full rounded-xl border bg-surface-elevated px-3.5 py-2.5 text-sm text-text-primary outline-none transition-colors placeholder:text-text-faint',
          error
            ? 'border-alert-crit/60 focus:border-alert-crit'
            : 'border-border-restrained focus:border-primary-bright/50',
          className,
        )}
        {...rest}
      />
      {error ? <span className="block text-xs text-alert-crit">{error}</span> : null}
    </label>
  )
}
