import { useEffect, useMemo, useState } from 'react'
import { NodeInspector } from '@/components/topology/NodeInspector'
import { TopologyCanvas } from '@/components/topology/TopologyCanvas'
import { TopologyKpiStrip } from '@/components/topology/TopologyKpiStrip'
import { DataSourceBadge, LoadingBlock, Panel } from '@/components/ui'
import { useAsyncResource } from '@/hooks/useAsyncResource'
import { getTopology } from '@/services/topologyService'
import type { LayoutMode } from '@/types/topology'

export function TopologyPage() {
  const { data, source, loading, error, reload } = useAsyncResource(getTopology)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [layout, setLayout] = useState<LayoutMode>('hierarchical')
  const [attackFocus, setAttackFocus] = useState(true)

  useEffect(() => {
    if (!data) return
    setSelectedId((prev) => {
      if (prev && data.nodes.some((node) => node.id === prev)) return prev
      return data.nodes.find((node) => node.isCompromised)?.id ?? data.nodes[0]?.id ?? null
    })
  }, [data])

  const selectedNode = useMemo(
    () => data?.nodes.find((node) => node.id === selectedId) ?? null,
    [data, selectedId],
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
      <div className="flex items-center justify-end border-b border-border-restrained bg-canvas-sub/40 px-6 py-2">
        {source ? <DataSourceBadge source={source} /> : null}
      </div>
      <TopologyKpiStrip summary={data.summary} />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <TopologyCanvas
          graphNodes={data.nodes}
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
    </div>
  )
}
