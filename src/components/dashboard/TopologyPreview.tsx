import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'
import type { TopologyPreviewEdge, TopologyPreviewNode } from '@/types/dashboard'

type TopologyPreviewProps = {
  nodes: TopologyPreviewNode[]
  edges: TopologyPreviewEdge[]
  alert: { path: string; note: string } | null
}

const strokeByTone: Record<TopologyPreviewNode['tone'], string> = {
  violet: '#8B5CF6',
  bright: '#A78BFA',
  muted: '#261F33',
  critical: '#EF4444',
}

export function TopologyPreview({ nodes, edges, alert }: TopologyPreviewProps) {
  const byId = Object.fromEntries(nodes.map((node) => [node.id, node]))
  const compromised = nodes.filter((n) => n.compromised).length

  if (nodes.length === 0) {
    return (
      <div className="flex h-full flex-col p-6">
        <div className="mb-3 border-b border-border-restrained pb-3">
          <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-accent-rose uppercase">
            Предпросмотр топологии
          </div>
          <h3 className="font-display text-lg font-bold text-text-primary">Карта активных сигналов</h3>
        </div>
        <EmptyState
          icon="hub"
          title="Топология пуста"
          description="GET /api/v1/topology не вернул узлов. Дождитесь потоков от Sensor."
          className="min-h-[280px] flex-1"
        />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col justify-between p-6">
      <div className="flex items-center justify-between border-b border-border-restrained pb-3">
        <div>
          <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-accent-rose uppercase">
            Предпросмотр топологии
          </div>
          <h3 className="font-display text-lg font-bold text-text-primary">Карта активных сигналов</h3>
        </div>
        <Link
          to="/topology"
          className="flex items-center gap-1 font-mono text-xs text-primary-bright transition-colors hover:text-white"
        >
          <span>Вся топология</span>
          <span>→</span>
        </Link>
      </div>

      <div className="relative my-3 flex h-64 w-full items-center justify-center overflow-hidden rounded-xl border border-border-restrained bg-canvas/90">
        <svg className="h-full w-full p-2" viewBox="0 0 320 220">
          <defs>
            <filter id="glowCrit" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {edges.map((edge) => {
            const from = byId[edge.from]
            const to = byId[edge.to]
            if (!from || !to) return null
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={edge.attack ? '#EF4444' : '#261F33'}
                strokeWidth={edge.attack ? 2 : 1.5}
                strokeDasharray={edge.attack ? '3,3' : undefined}
                filter={edge.attack ? 'url(#glowCrit)' : undefined}
              />
            )
          })}

          {nodes.map((node) => (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
              {node.compromised ? (
                <circle
                  cx="0"
                  cy="0"
                  r={node.radius + 5}
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                  opacity="0.6"
                />
              ) : null}
              <circle
                cx="0"
                cy="0"
                r={node.radius}
                fill={node.tone === 'muted' ? '#121019' : '#191522'}
                stroke={strokeByTone[node.tone]}
                strokeWidth={node.compromised ? 2.5 : node.tone === 'violet' ? 2 : 1.5}
                filter={node.compromised ? 'url(#glowCrit)' : undefined}
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill={node.compromised ? '#EF4444' : '#F8F5FC'}
                fontFamily="monospace"
                fontSize="7"
                fontWeight="bold"
              >
                {node.short}
              </text>
              <text
                x="0"
                y={node.radius + 12}
                textAnchor="middle"
                fill={node.compromised ? '#EF4444' : '#A49AAA'}
                fontFamily="monospace"
                fontSize="7"
              >
                {node.label.length > 14 ? `${node.label.slice(0, 12)}…` : node.label}
              </text>
            </g>
          ))}
        </svg>

        {alert ? (
          <div className="absolute right-2 bottom-2 left-2 flex items-center justify-between rounded border border-border-restrained bg-surface-panel/90 px-2 py-1 font-mono text-[10px] backdrop-blur-sm">
            <span className="flex items-center gap-1 font-semibold text-text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-bright" />
              {alert.path}
            </span>
            <span className="text-text-faint">{alert.note}</span>
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between border-t border-border-restrained pt-3 font-mono text-[11px] text-text-faint">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-alert-crit" />
          <span className={compromised > 0 ? 'text-alert-crit' : ''}>
            {compromised} скомпрометированных
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary-bright" />
          <span>
            {nodes.length} узлов · {edges.length} рёбер
          </span>
        </div>
      </div>
    </div>
  )
}
