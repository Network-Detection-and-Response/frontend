import { EmptyState } from '@/components/ui/EmptyState'
import { formatCount } from '@/lib/format'
import type { RecentFlowRow } from '@/types/dashboard'

type RecentFlowsTableProps = {
  flows: RecentFlowRow[]
  total: number
}

export function RecentFlowsTable({ flows, total }: RecentFlowsTableProps) {
  return (
    <div className="border-t border-border-restrained px-6 py-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-primary-bright uppercase">
              Flows
            </span>
            <span className="rounded-full border border-border-restrained bg-canvas px-2 py-0.5 font-mono text-[10px] text-text-muted">
              GET /flows
            </span>
          </div>
          <h3 className="font-display text-base font-bold text-text-primary">
            Recent flows
          </h3>
        </div>
        <span className="font-mono text-[11px] text-text-faint">
          показано {flows.length} из {formatCount(total)}
        </span>
      </div>

      {flows.length === 0 ? (
        <EmptyState
          className="min-h-[120px] py-6"
          title="Потоков пока нет"
          description="Как только Sensor отправит батчи на Backend, здесь появятся последние сессии."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border-restrained">
          <table className="min-w-full border-collapse text-left">
            <thead className="bg-canvas">
              <tr className="font-mono text-[10px] tracking-wide text-text-faint uppercase">
                <th className="px-3 py-2 font-medium">Время</th>
                <th className="px-3 py-2 font-medium">Source IP</th>
                <th className="px-3 py-2 font-medium">Dest IP</th>
                <th className="px-3 py-2 font-medium">Src port</th>
                <th className="px-3 py-2 font-medium">Dst port</th>
                <th className="px-3 py-2 font-medium">Protocol</th>
                <th className="px-3 py-2 font-medium">Packets</th>
                <th className="px-3 py-2 font-medium">Bytes</th>
              </tr>
            </thead>
            <tbody>
              {flows.map((flow) => (
                <tr
                  key={flow.id}
                  className="border-t border-border-restrained font-mono text-[11px] text-text-primary"
                >
                  <td className="whitespace-nowrap px-3 py-2 text-text-muted" title={flow.observedAt}>
                    {flow.observedAtLabel}
                  </td>
                  <td className="px-3 py-2">{flow.srcIp}</td>
                  <td className="px-3 py-2">{flow.dstIp}</td>
                  <td className="px-3 py-2">{flow.srcPort}</td>
                  <td className="px-3 py-2">{flow.dstPort}</td>
                  <td className="px-3 py-2">{flow.protocol}</td>
                  <td className="px-3 py-2">{formatCount(flow.packets)}</td>
                  <td className="px-3 py-2" title={`${flow.bytes}`}>
                    {flow.bytesLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
