import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { SectionEyebrow } from '@/components/ui/SectionEyebrow'
import { UnavailableBlock } from '@/components/ui/UnavailableBlock'
import type { DashboardOverview } from '@/types/dashboard'

type TrafficChartProps = {
  data: DashboardOverview['traffic']
  anomaly: DashboardOverview['anomaly']
  meta: DashboardOverview['trafficMeta']
}

export function TrafficChart({ data, anomaly, meta }: TrafficChartProps) {
  return (
    <div className="flex h-full flex-col justify-between p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-restrained pb-4">
        <div>
          <SectionEyebrow pulse>Сетевая аналитика трафика</SectionEyebrow>
          <h3 className="font-display text-lg font-bold tracking-tight text-text-primary">
            Объём и пакеты за период
          </h3>
          <p className="font-sans text-xs text-text-muted">
            {data
              ? 'Временной ряд PPS (демонстрационный режим)'
              : 'Временной ряд PPS на Backend отсутствует — показаны агрегаты overview'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
          <div className="rounded-lg border border-border-restrained bg-canvas px-3 py-1.5">
            <span className="text-text-faint">Объём: </span>
            <span className="font-bold text-primary-bright">{meta.inbound}</span>
            <span className="mx-1 text-text-faint">|</span>
            <span className="text-text-muted">{meta.inboundPps}</span>
          </div>
          <div className="rounded-lg border border-border-restrained bg-canvas px-3 py-1.5">
            <span className="text-text-faint">Исходящий ряд: </span>
            <span className="font-bold text-accent-rose">{meta.outbound}</span>
            <span className="mx-1 text-text-faint">|</span>
            <span className="text-text-muted">{meta.outboundPps}</span>
          </div>
        </div>
      </div>

      {data == null ? (
        <UnavailableBlock
          className="my-3 min-h-[256px]"
          title="Временной ряд недоступен"
          description="GET /api/v1/stats/overview отдаёт только агрегаты за период. Случайные PPS-точки не подставляются."
        />
      ) : (
        <div className="relative my-3 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="inboundFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="outboundFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EC4899" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#EC4899" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#261F33" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fill: '#6E6479', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#6E6479', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
                unit="M"
                width={36}
              />
              <Tooltip
                contentStyle={{
                  background: '#221C2F',
                  border: '1px solid #261F33',
                  borderRadius: 8,
                  fontFamily: 'JetBrains Mono',
                  fontSize: 11,
                  color: '#F8F5FC',
                }}
              />
              <Area
                type="monotone"
                dataKey="inboundPps"
                name="Входящий PPS"
                stroke="#A78BFA"
                fill="url(#inboundFill)"
                strokeWidth={2.5}
              />
              <Area
                type="monotone"
                dataKey="outboundPps"
                name="Исходящий PPS"
                stroke="#EC4899"
                fill="url(#outboundFill)"
                strokeWidth={1.8}
              />
            </AreaChart>
          </ResponsiveContainer>

          {anomaly ? (
            <div className="pointer-events-none absolute top-2 left-[42%] z-10 max-w-xs -translate-x-1/2 rounded-xl border border-alert-crit/50 bg-surface-elevated/95 p-2.5 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-border-restrained pb-1 font-mono text-[10px]">
                <span className="flex items-center gap-1.5 font-bold text-alert-crit">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-alert-crit" />
                  {anomaly.timeLabel}
                </span>
                <span className="text-text-muted">{anomaly.peakLabel}</span>
              </div>
              <div className="mt-1.5 rounded border border-alert-crit/30 bg-alert-crit-bg px-2 py-0.5 font-mono text-[10px] text-text-primary">
                {anomaly.note}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
