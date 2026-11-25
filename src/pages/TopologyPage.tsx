import { useCallback, useEffect, useMemo, useState } from 'react'
import { NodeInspector } from '@/components/topology/NodeInspector'
import { TopologyCanvas } from '@/components/topology/TopologyCanvas'
import { TopologyKpiStrip } from '@/components/topology/TopologyKpiStrip'
import { DataSourceBadge, EmptyState, LoadingBlock, Panel } from '@/components/ui'
import { useAsyncResource } from '@/hooks/useAsyncResource'
import { applyLayout } from '@/lib/topologyLayout'
import { useRealtime } from '@/realtime/RealtimeContext'
import { getTopology } from '@/services/topologyService'
import type { LayoutMode } from '@/types/topology'

export function TopologyPage() {
  const { refreshEpoch } = useRealtime()
  const loader = useCallback(() => getTopology(), [])
  const { data, source, loading, error, reload } = useAsyncResource(loader, {
    refreshKey: refreshEpoch,
  })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [layout, setLayout] = useState<LayoutMode>('hierarchical')
  const [attackFocus, setAttackFocus] = useState(false)

  useEffect(() => {
    if (!data) return
    setSelectedId((prev) => {
      if (prev && data.nodes.some((node) => node.id === prev)) return prev
      return data.nodes.find((node) => node.isCompromised)?.id ?? data.nodes[0]?.id ?? null
    })
  }, [data])

  const laidOutNodes = useMemo(() => {
    if (!data) return []
    return applyLayout(data.nodes, data.edges, layout)
  }, [data, layout])

  const selectedNode = useMemo(
    () => laidOutNodes.find((node) => node.id === selectedId) ?? null,
    [laidOutNodes, selectedId],
  )

  const relatedIncidents = useMemo(() => {
    const ids = selectedNode?.relatedIncidentIds ?? []
    return (data?.incidents ?? []).filter((incident) => ids.includes(incident.id))
  }, [data, selectedNode])

  if (loading) {
    return <LoadingBlock label="Загрузка топологии…" className="min-h-[420px]" />
  }

  if (error || !data) {
    return (
      <Panel className="space-y-3 p-6">
        <p className="font-display text-lg font-semibold text-text-primary">
          Не удалось загрузить топологию
        </p>
        <p className="font-mono text-sm text-text-muted">{error ?? 'Нет данных'}</p>
        <p className="font-mono text-[11px] text-text-faint">
          При ошибке API мок-данные не подставляются автоматически.
        </p>
        <button
          type="button"
          onClick={reload}
          className="rounded-lg border border-border-restrained bg-surface-elevated px-3 py-1.5 font-mono text-xs text-text-primary hover:border-primary-bright/40"
        >
          Повторить
        </button>
      </Panel>
    )
  }

  return (
    <div className="-m-8 flex h-[calc(100vh-4rem)] flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-border-restrained bg-canvas-sub/40 px-6 py-2">
        <p className="font-mono text-[10px] text-text-faint">
          Расположение узлов рассчитано на Frontend (Backend не отдаёт position/layout)
        </p>
        {source ? <DataSourceBadge source={source} /> : null}
      </div>
      <TopologyKpiStrip summary={data.summary} />

      {data.nodes.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <EmptyState
            icon="hub"
            title="Граф пуст"
            description="GET /api/v1/topology вернул 0 nodes. После приёма flows узлы появятся автоматически."
            className="min-h-[320px] w-full max-w-lg"
          />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <TopologyCanvas
            graphNodes={laidOutNodes}
            graphEdges={data.edges}
            selectedId={selectedId}
            attackFocus={attackFocus}
            layout={layout}
            onSelect={setSelectedId}
            onLayoutChange={setLayout}
            onAttackFocusChange={setAttackFocus}
          />
          <NodeInspector
            node={selectedNode}
            relatedIncidents={relatedIncidents}
            onClose={() => setSelectedId(null)}
          />
        </div>
      )}
    </div>
  )
}
