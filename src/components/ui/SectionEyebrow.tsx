import { cn } from '@/lib/cn'

type SectionEyebrowProps = {
  children: string
  tone?: 'violet' | 'rose' | 'muted'
  pulse?: boolean
  className?: string
}

const toneClass = {
  violet: 'text-primary-bright',
  rose: 'text-accent-rose',
  muted: 'text-text-faint',
} as const

export function SectionEyebrow({
  children,
  tone = 'violet',
  pulse = false,
  className,
}: SectionEyebrowProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span
        className={cn(
          'font-mono text-[10px] font-semibold tracking-[0.2em] uppercase',
          toneClass[tone],
        )}
      >
        {children}
      </span>
      {pulse ? (
        <span
          className={cn(
            'h-1.5 w-1.5 animate-pulse rounded-full',
            tone === 'rose' ? 'bg-accent-rose' : 'bg-primary-bright',
          )}
        />
      ) : null}
    </div>
  )
}
