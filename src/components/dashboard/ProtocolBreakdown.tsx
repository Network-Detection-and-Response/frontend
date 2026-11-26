import { UnavailableBlock } from '@/components/ui/UnavailableBlock'
import { formatCompact } from '@/lib/format'
import type { ProtocolShare, TcpFlagShare } from '@/types/dashboard'

type ProtocolBreakdownProps = {
  protocols: ProtocolShare[]
  tcpFlags: TcpFlagShare[] | null
}

const flagToneClass: Record<TcpFlagShare['tone'], string> = {
  critical: 'font-bold text-alert-crit',
  default: 'font-semibold text-text-primary',
  rose: 'font-semibold text-accent-rose',
  muted: 'text-text-muted',
}

export function ProtocolBreakdown({ protocols, tcpFlags }: ProtocolBreakdownProps) {
  const protocolSummary =
    protocols.length === 0
      ? 'Нет данных'
      : protocols.map((p) => `${p.name} ${p.percent}%`).join(' · ')

  return (
    <div className="grid grid-cols-1 gap-4 border-t border-border-restrained px-6 pt-3 pb-6 md:grid-cols-2">
      <div>
        <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
          <span className="text-[10px] tracking-wider text-text-faint uppercase">
            Распределение протоколов (по flows)
          </span>
          <span className="text-[11px] text-text-primary">{protocolSummary}</span>
        </div>
        {protocols.length === 0 ? (
          <UnavailableBlock
            className="min-h-[72px] p-3"
            title="Протоколы пусты"
            description="За выбранный период Backend не вернул разбивку protocols."
          />
        ) : (
          <>
            <div className="flex h-2 overflow-hidden rounded-full bg-canvas">
              {protocols.map((protocol) => (
                <div
                  key={protocol.name}
                  className={`h-full ${protocol.colorClass}`}
                  style={{ width: `${protocol.percent}%` }}
                />
              ))}
            </div>
            <div className="mt-1.5 flex items-center gap-3 font-mono text-[10px] text-text-faint">
              {protocols.map((protocol) => (
                <span key={protocol.name} className="flex items-center gap-1">
                  <span className={`h-2 w-2 rounded-full ${protocol.colorClass}`} />
                  {protocol.name} ({protocol.percent}%)
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
          <span className="text-[10px] tracking-wider text-text-faint uppercase">
            TCP flags (SUM syn/ack/rst)
          </span>
          <span className="text-[11px] text-text-muted">
            {tcpFlags ? 'stats/overview' : 'н/д'}
          </span>
        </div>
        {tcpFlags == null ? (
          <UnavailableBlock
            className="min-h-[72px] p-3"
            title="TCP-флаги недоступны"
            description="Поле tcp_flags отсутствует в ответе overview."
          />
        ) : (
          <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[10px]">
            {tcpFlags.map((flag) => (
              <div key={flag.name} className="rounded border border-border-restrained bg-canvas p-1.5">
                <div className="text-text-faint">{flag.name}</div>
                <div className={flagToneClass[flag.tone]}>{formatCompact(flag.count)}</div>
                <div className="text-text-faint">{flag.percent}%</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
