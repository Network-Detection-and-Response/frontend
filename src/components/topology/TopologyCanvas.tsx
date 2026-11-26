import { useCallback, useEffect, useMemo } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Edge,
  type NodeMouseHandler,
  type OnNodeDrag,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  TopologyNodeCard,
  type TopologyFlowNode,
} from '@/components/topology/TopologyNodeCard'
import type {
  LayoutMode,
  TopologyEdgeInfo,
  TopologyEdgeKind,
  TopologyNodeInfo,
} from '@/types/topology'

const nodeTypes = {
  topology: TopologyNodeCard,
}

const edgeStroke: Record<TopologyEdgeKind, string> = {
  normal: '#261F33',
  backbone: '#A78BFA',
  highspeed: '#EC4899',
  attack: '#EF4444',
}

type TopologyCanvasProps = {
  graphNodes: TopologyNodeInfo[]
  graphEdges: TopologyEdgeInfo[]
  selectedId: string | null
  attackFocus: boolean
  layout: LayoutMode
  hideMcastBcast?: boolean
  onSelect: (id: string | null) => void
  onLayoutChange: (mode: LayoutMode) => void
  onAttackFocusChange: (value: boolean) => void
  onHideMcastBcastChange?: (value: boolean) => void
  /** Persist drag results into page-level position map (by Backend node id). */
  onPositionsChange?: (
    updates: Array<{ id: string; position: { x: number; y: number } }>,
  ) => void
  /** Manual Reset layout — re-run algorithm, keep REST/WS updates intact. */
  onResetLayout?: () => void
}

function FlowToolbar({
  layout,
  attackFocus,
  hideMcastBcast,
  onLayoutChange,
  onAttackFocusChange,
  onHideMcastBcastChange,
  onResetLayout,
}: {
  layout: LayoutMode
  attackFocus: boolean
  hideMcastBcast: boolean
  onLayoutChange: (mode: LayoutMode) => void
  onAttackFocusChange: (value: boolean) => void
  onHideMcastBcastChange?: (value: boolean) => void
  onResetLayout?: () => void
}) {
  const { zoomIn, zoomOut, fitView, setViewport } = useReactFlow()

  return (
    <div className="absolute top-4 left-6 z-30 flex flex-wrap items-center gap-2 rounded-xl border border-border-restrained bg-surface-panel/95 p-1.5 shadow-xl backdrop-blur-md">
      <div className="flex items-center gap-1 border-r border-border-restrained pr-1.5">
        <button
          type="button"
          onClick={() => zoomIn()}
          className="rounded p-1.5 text-text-muted transition-colors hover:bg-surface-elevated hover:text-text-primary"
          title="Приблизить"
        >
          <span className="material-symbols-outlined text-[17px]">add</span>
        </button>
        <button
          type="button"
          onClick={() => zoomOut()}
          className="rounded p-1.5 text-text-muted transition-colors hover:bg-surface-elevated hover:text-text-primary"
          title="Отдалить"
        >
          <span className="material-symbols-outlined text-[17px]">remove</span>
        </button>
        <button
          type="button"
          onClick={() => fitView({ padding: 0.2 })}
          className="rounded p-1.5 text-text-muted transition-colors hover:bg-surface-elevated hover:text-text-primary"
          title="Вписать в экран"
        >
          <span className="material-symbols-outlined text-[17px]">aspect_ratio</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onResetLayout?.()
            setViewport({ x: 0, y: 0, zoom: 1 })
          }}
          className="rounded p-1.5 text-text-muted transition-colors hover:bg-surface-elevated hover:text-text-primary"
          title="Сбросить раскладку и масштаб"
        >
          <span className="material-symbols-outlined text-[17px]">restart_alt</span>
        </button>
      </div>

      <div className="flex items-center gap-1 font-mono text-[11px]">
        {(
          [
            ['hierarchical', 'Иерархический'],
            ['radial', 'Радиальный'],
            ['force', 'Силовой граф'],
          ] as const
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            onClick={() => onLayoutChange(mode)}
            className={[
              'rounded px-2.5 py-1 transition-colors',
              layout === mode
                ? 'border border-border-violet-glow bg-surface-elevated font-medium text-primary-bright shadow-sm'
                : 'text-text-faint hover:text-text-primary',
            ].join(' ')}
            title="Применить алгоритм раскладки (сбрасывает ручные позиции)"
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 border-l border-border-restrained pl-2">
        <button
          type="button"
          onClick={() => onAttackFocusChange(!attackFocus)}
          className={[
            'flex items-center gap-1.5 rounded px-2 py-0.5 font-mono text-[10px] font-bold',
            attackFocus
              ? 'border border-alert-crit/40 bg-alert-crit-bg text-alert-crit'
              : 'border border-border-restrained text-text-faint hover:text-text-primary',
          ].join(' ')}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-alert-crit" />
          Режим фокуса атаки
        </button>
        {onHideMcastBcastChange ? (
          <button
            type="button"
            onClick={() => onHideMcastBcastChange(!hideMcastBcast)}
            className={[
              'rounded px-2 py-0.5 font-mono text-[10px] font-bold',
              hideMcastBcast
                ? 'border border-primary-bright/40 bg-primary-violet/15 text-primary-bright'
                : 'border border-border-restrained text-text-faint hover:text-text-primary',
            ].join(' ')}
            title="Скрыть multicast/broadcast только в UI — данные Backend не меняются"
          >
            Скрыть mcast/bcast
          </button>
        ) : null}
      </div>
    </div>
  )
}

function toFlowNode(
  info: TopologyNodeInfo,
  selected: string | null,
  focus: boolean,
  previous?: TopologyFlowNode,
): TopologyFlowNode {
  const relevant =
    info.isCompromised ||
    Boolean(info.isTarget) ||
    (info.relatedIncidentIds?.length ?? 0) > 0

  // If page-level position changed (Reset layout / new algorithm / new node), apply it.
  // If page kept the same committed coords, keep React Flow's live position so an
  // in-progress drag is not interrupted by REST/WS sync.
  const pageMoved =
    !previous ||
    previous.data.info.position.x !== info.position.x ||
    previous.data.info.position.y !== info.position.y

  return {
    id: info.id,
    type: 'topology' as const,
    position: pageMoved ? info.position : previous.position,
    data: {
      info,
      selected: selected === info.id,
      dimmed: focus && !relevant,
    },
    draggable: true,
  }
}

function TopologyFlowInner({
  graphNodes,
  graphEdges,
  selectedId,
  attackFocus,
  layout,
  hideMcastBcast = false,
  onSelect,
  onLayoutChange,
  onAttackFocusChange,
  onHideMcastBcastChange,
  onPositionsChange,
  onResetLayout,
}: TopologyCanvasProps) {
  const buildEdges = useCallback(
    (focus: boolean): Edge[] => {
      return graphEdges.map((edge) => {
        const attack = edge.kind === 'attack'
        const dimmed = focus && !attack
        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          label: edge.label,
          animated: attack,
          style: {
            stroke: edgeStroke[edge.kind],
            strokeWidth: attack ? 2.5 : edge.kind === 'backbone' ? 1.8 : 1.6,
            opacity: dimmed ? 0.25 : 1,
            strokeDasharray: attack ? '6 3' : undefined,
          },
          markerEnd: attack
            ? { type: MarkerType.ArrowClosed, color: '#EF4444', width: 16, height: 16 }
            : undefined,
        }
      })
    },
    [graphEdges],
  )

  const [nodes, setNodes, onNodesChange] = useNodesState<TopologyFlowNode>(
    graphNodes.map((info) => toFlowNode(info, selectedId, attackFocus)),
  )
  const [edges, setEdges, onEdgesChange] = useEdgesState(buildEdges(attackFocus))

  // Sync graph data without wiping coordinates of nodes that already exist in RF state.
  useEffect(() => {
    setNodes((prev) => {
      const prevById = new Map(prev.map((n) => [n.id, n]))
      return graphNodes.map((info) =>
        toFlowNode(info, selectedId, attackFocus, prevById.get(info.id)),
      )
    })
    setEdges(buildEdges(attackFocus))
  }, [attackFocus, buildEdges, graphNodes, selectedId, setEdges, setNodes])

  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      onSelect(node.id)
    },
    [onSelect],
  )

  const onPaneClick = useCallback(() => {
    onSelect(null)
  }, [onSelect])

  const handleNodeDragStop: OnNodeDrag = useCallback(
    (_event, node) => {
      onPositionsChange?.([{ id: node.id, position: { ...node.position } }])
    },
    [onPositionsChange],
  )

  const legend = useMemo(
    () => (
      <div className="absolute bottom-4 left-6 z-30 flex flex-wrap items-center gap-4 rounded-xl border border-border-restrained bg-surface-panel/95 px-3.5 py-2 font-mono text-[11px] shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 bg-border-restrained" />
          <span className="text-text-faint">Легитимный трафик</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 bg-primary-bright" />
          <span className="text-text-muted">Магистральный канал</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 bg-accent-rose" />
          <span className="text-accent-rose">Высокоскоростной приём</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-1 w-3 rounded-full bg-alert-crit shadow-[0_0_8px_#ef4444]" />
          <span className="font-bold text-alert-crit">Активный вектор атаки</span>
        </div>
      </div>
    ),
    [],
  )

  return (
    <div className="relative h-full min-h-0 flex-1 overflow-hidden bg-canvas">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onNodeDragStop={handleNodeDragStop}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.4}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
        colorMode="dark"
      >
        <Background
          id="topology-grid"
          variant={BackgroundVariant.Lines}
          gap={28}
          color="rgba(38, 31, 51, 0.5)"
        />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          maskColor="rgba(9, 8, 13, 0.7)"
          nodeColor={(node) => {
            const info = (node.data as TopologyFlowNode['data']).info
            if (info.isCompromised || info.isTarget) return '#EF4444'
            return '#8B5CF6'
          }}
        />
        <FlowToolbar
          layout={layout}
          attackFocus={attackFocus}
          hideMcastBcast={hideMcastBcast}
          onLayoutChange={onLayoutChange}
          onAttackFocusChange={onAttackFocusChange}
          onHideMcastBcastChange={onHideMcastBcastChange}
          onResetLayout={onResetLayout}
        />
      </ReactFlow>
      {legend}
    </div>
  )
}

export function TopologyCanvas(props: TopologyCanvasProps) {
  return (
    <ReactFlowProvider>
      <TopologyFlowInner {...props} />
    </ReactFlowProvider>
  )
}
