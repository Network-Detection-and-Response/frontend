import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import type { TopologyNodeInfo } from '@/types/topology'

export type TopologyFlowNode = Node<
  {
    info: TopologyNodeInfo
    selected: boolean
    dimmed: boolean
  },
  'topology'
>

export function TopologyNodeCard({ data }: NodeProps<TopologyFlowNode>) {
  const { info, selected, dimmed } = data
  const compromised = info.isCompromised
  const target = info.isTarget

  return (
    <div
      className={[
        'relative w-56 rounded-xl p-2.5 shadow-md transition-all',
        compromised
          ? 'border-2 border-alert-crit bg-surface-elevated shadow-[0_0_30px_rgb(239_68_68/0.35)]'
          : target
            ? 'border border-alert-crit/70 bg-surface-panel shadow-[0_0_18px_rgb(239_68_68/0.2)] ring-1 ring-alert-crit/40'
            : 'border border-border-restrained bg-surface-panel hover:border-primary-bright/60',
        selected ? 'ring-2 ring-primary-bright/50' : '',
        dimmed ? 'opacity-35' : '',
      ].join(' ')}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-border-restrained !bg-primary-bright"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-border-restrained !bg-primary-bright"
      />

      {info.badge ? (
        <span
          className={[
            'absolute -top-2 right-2 rounded px-1.5 py-0.5 font-mono text-[8px] font-bold',
            compromised || target
              ? 'bg-alert-crit text-canvas'
              : 'bg-primary-violet text-text-primary',
          ].join(' ')}
        >
          {info.badge}
        </span>
      ) : null}

      <div className="flex items-center gap-3">
        <div
          className={[
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
            compromised || target
              ? 'border-alert-crit/50 bg-alert-crit-bg text-alert-crit'
              : 'border-border-restrained bg-surface-elevated text-primary-bright',
          ].join(' ')}
        >
          <span className="material-symbols-outlined text-[17px]">{info.icon}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div
            className={[
              'truncate font-mono text-xs font-semibold',
              compromised || target ? 'text-alert-crit' : 'text-text-primary',
            ].join(' ')}
          >
            {info.label}
          </div>
          <div
            className={[
              'truncate font-mono text-[10px]',
              compromised ? 'font-semibold text-alert-crit' : 'text-text-faint',
            ].join(' ')}
          >
            {info.subtitle}
          </div>
        </div>
        <span
          className={[
            'h-2 w-2 rounded-full',
            compromised || target
              ? 'animate-ping bg-alert-crit'
              : 'bg-primary-bright',
          ].join(' ')}
        />
      </div>
    </div>
  )
}
