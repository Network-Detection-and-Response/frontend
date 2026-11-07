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
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  TopologyNodeCard,
  type TopologyFlowNode,
} from '@/components/topology/TopologyNodeCard'
import { positionsForLayout } from '@/mocks/topology'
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
  onSelect: (id: string | null) => void
  onLayoutChange: (mode: LayoutMode) => void
  onAttackFocusChange: (value: boolean) => void
}

function FlowToolbar({
  layout,
  attackFocus,
  onLayoutChange,
  onAttackFocusChange,
}: {
  layout: LayoutMode
  attackFocus: boolean
  onLayoutChange: (mode: LayoutMode) => void
  onAttackFocusChange: (value: boolean) => void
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
          onClick={() => setViewport({ x: 0, y: 0, zoom: 1 })}
          className="rounded p-1.5 text-text-muted transition-colors hover:bg-surface-elevated hover:text-text-primary"
          title="Сбросить масштаб"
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
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center border-l border-border-restrained pl-2">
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
      </div>
    </div>
  )
}

function TopologyFlowInner({
  graphNodes,
  graphEdges,
  selectedId,
  attackFocus,
  layout,
  onSelect,
  onLayoutChange,
  onAttackFocusChange,
}: TopologyCanvasProps) {
  const buildNodes = useCallback(
    (mode: LayoutMode, selected: string | null, focus: boolean): TopologyFlowNode[] => {
      const positions = positionsForLayout(mode)
      return graphNodes.map((info) => {
        const relevant =
          info.isCompromised ||
          Boolean(info.isTarget) ||
          (info.relatedIncidentIds?.length ?? 0) > 0
        return {
          id: info.id,
          type: 'topology' as const,
          position: positions[info.id] ?? info.position,
          data: {
            info,
            selected: selected === info.id,
            dimmed: focus && !relevant,
          },
          draggable: true,
        }
      })
    },
    [graphNodes],
  )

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

  const [nodes, setNodes, onNodesChange] = useNodesState(
    buildNodes(layout, selectedId, attackFocus),
  )
  const [edges, setEdges, onEdgesChange] = useEdgesState(buildEdges(attackFocus))

  useEffect(() => {
    setNodes(buildNodes(layout, selectedId, attackFocus))
    setEdges(buildEdges(attackFocus))
  }, [attackFocus, buildEdges, buildNodes, layout, selectedId, setEdges, setNodes])

  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      onSelect(node.id)
    },
    [onSelect],
  )

  const onPaneClick = useCallback(() => {
    onSelect(null)
  }, [onSelect])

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
          onLayoutChange={onLayoutChange}
          onAttackFocusChange={onAttackFocusChange}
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
