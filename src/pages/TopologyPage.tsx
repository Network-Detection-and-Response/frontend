import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NodeInspector } from '@/components/topology/NodeInspector'
import { TopologyCanvas } from '@/components/topology/TopologyCanvas'
import { TopologyKpiStrip } from '@/components/topology/TopologyKpiStrip'
import { DataSourceBadge, EmptyState, LoadingBlock, Panel } from '@/components/ui'
import { useAsyncResource } from '@/hooks/useAsyncResource'
import { isMulticastOrBroadcastIp } from '@/lib/netAddr'
import {
  applyDraggedPositions,
  mergeTopologyPositions,
  type PositionMap,
} from '@/lib/topologyPositions'
import { useRealtime } from '@/realtime/RealtimeContext'
import { getTopology } from '@/services/topologyService'
import type { LayoutMode, TopologyNodeInfo } from '@/types/topology'

export function TopologyPage() {
  const { refreshEpoch } = useRealtime()
  const loader = useCallback(() => getTopology(), [])
  const { data, source, loading, error, reload } = useAsyncResource(loader, {
    refreshKey: refreshEpoch,
  })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [layout, setLayout] = useState<LayoutMode>('hierarchical')
  const [attackFocus, setAttackFocus] = useState(false)
  const [hideMcastBcast, setHideMcastBcast] = useState(false)
  /** Coordinates keyed by Backend node id — survives automatic data refresh. */
  const [positionsById, setPositionsById] = useState<PositionMap>({})
  /** Incremented only by manual layout mode change / Reset layout. */
  const [layoutEpoch, setLayoutEpoch] = useState(0)
  const prevLayoutEpochRef = useRef(0)

  useEffect(() => {
    if (!data) return
    setSelectedId((prev) => {
      if (prev && data.nodes.some((node) => node.id === prev)) return prev
      return data.nodes.find((node) => node.isCompromised)?.id ?? data.nodes[0]?.id ?? null
    })
  }, [data])

  const filteredGraph = useMemo(() => {
    if (!data) return { nodes: [] as TopologyNodeInfo[], edges: [] }
    if (!hideMcastBcast) return { nodes: data.nodes, edges: data.edges }

    const hiddenIds = new Set(
      data.nodes.filter((n) => isMulticastOrBroadcastIp(n.ip)).map((n) => n.id),
    )
    return {
      nodes: data.nodes.filter((n) => !hiddenIds.has(n.id)),
      edges: data.edges.filter(
        (e) => !hiddenIds.has(e.source) && !hiddenIds.has(e.target),
      ),
    }
  }, [data, hideMcastBcast])

  // Sync position map with graph data. Full re-layout only on manual layoutEpoch bump.
  useEffect(() => {
    const epochChanged = layoutEpoch !== prevLayoutEpochRef.current
    prevLayoutEpochRef.current = layoutEpoch

    if (!data || data.nodes.length === 0) {
      setPositionsById({})
      return
    }

    // Layout/merge against the visible filtered graph, but retain coords for nodes
    // that are only hidden by the UI multicast filter (still present in Backend data).
    setPositionsById((prev) => {
      const forceRelayout = epochChanged || Object.keys(prev).length === 0
      const merged = mergeTopologyPositions({
        nodes: filteredGraph.nodes,
        edges: filteredGraph.edges,
        mode: layout,
        preserved: forceRelayout ? {} : prev,
        forceRelayout,
      })

      const next: PositionMap = { ...merged.positions }
      if (!forceRelayout) {
        for (const n of data.nodes) {
          if (!next[n.id] && prev[n.id]) next[n.id] = prev[n.id]!
        }
      }
      for (const id of Object.keys(next)) {
        if (!data.nodes.some((n) => n.id === id)) delete next[id]
      }
      return next
    })
  }, [data, filteredGraph, layout, layoutEpoch])

  const displayNodes = useMemo(
    () =>
      filteredGraph.nodes.map((node) => ({
        ...node,
        position: positionsById[node.id] ?? node.position,
      })),
    [filteredGraph.nodes, positionsById],
  )

  const selectedNode = useMemo(
    () => displayNodes.find((node) => node.id === selectedId) ?? null,
    [displayNodes, selectedId],
  )

  const relatedIncidents = useMemo(() => {
    const ids = selectedNode?.relatedIncidentIds ?? []
    return (data?.incidents ?? []).filter((incident) => ids.includes(incident.id))
  }, [data, selectedNode])

  const summary = useMemo(() => {
    if (!data) return null
    if (!hideMcastBcast) return data.summary
    return {
      ...data.summary,
      activeNodes: filteredGraph.nodes.length,
      activeEdges: filteredGraph.edges.length,
    }
  }, [data, filteredGraph, hideMcastBcast])

  const handleLayoutChange = useCallback((mode: LayoutMode) => {
    setLayout(mode)
    setLayoutEpoch((n) => n + 1)
  }, [])

  const handleResetLayout = useCallback(() => {
    setLayoutEpoch((n) => n + 1)
  }, [])

  const handlePositionsChange = useCallback(
    (updates: Array<{ id: string; position: { x: number; y: number } }>) => {
      setPositionsById((prev) => applyDraggedPositions(prev, updates))
    },
    [],
  )

  // Initial load only — keep canvas mounted during background REST/WS refresh.
  if (loading && !data) {
    return <LoadingBlock label="Загрузка топологии…" className="min-h-[420px]" />
  }

  if ((error && !data) || !data || !summary) {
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
          Реальные nodes/edges Backend · layout на Frontend
          {hideMcastBcast ? ' · UI-фильтр multicast/broadcast' : ''}
          {loading ? ' · обновление…' : ''}
        </p>
        {source ? <DataSourceBadge source={source} /> : null}
      </div>
      <TopologyKpiStrip summary={summary} />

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
            graphNodes={displayNodes}
            graphEdges={filteredGraph.edges}
            selectedId={selectedId}
            attackFocus={attackFocus}
            layout={layout}
            hideMcastBcast={hideMcastBcast}
            onSelect={setSelectedId}
            onLayoutChange={handleLayoutChange}
            onAttackFocusChange={setAttackFocus}
            onHideMcastBcastChange={setHideMcastBcast}
            onPositionsChange={handlePositionsChange}
            onResetLayout={handleResetLayout}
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
