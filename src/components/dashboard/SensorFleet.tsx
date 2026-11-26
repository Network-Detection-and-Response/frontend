import { UnavailableBlock } from '@/components/ui/UnavailableBlock'
import type { SensorActivity, SensorProbe } from '@/types/dashboard'

type SensorFleetProps = {
  sensors: SensorProbe[] | null
  onlineLabel?: string
  totalThroughput?: string
}

const activityDot: Record<SensorActivity, string> = {
  active: 'bg-primary-bright',
  idle: 'bg-accent-rose',
  stale: 'bg-text-faint',
}

export function SensorFleet({ sensors, onlineLabel, totalThroughput }: SensorFleetProps) {
  if (sensors == null) {
    return (
      <div className="flex h-full flex-col p-6">
        <div className="border-b border-border-restrained pb-3">
          <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-primary-bright uppercase">
            Активность сенсоров
          </div>
          <h3 className="font-display text-lg font-bold text-text-primary">
            Sensor activity
          </h3>
        </div>
        <UnavailableBlock
          className="mt-4 min-h-[240px] flex-1"
          title="Нет данных о сенсорах"
          description="stats/overview.sensors пуст за lookback 24h. Статус online не показывается — только active/idle/stale по observed_at."
        />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col justify-between p-6">
      <div>
        <div className="flex items-center justify-between border-b border-border-restrained pb-3">
          <div>
            <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-primary-bright uppercase">
              Активность сенсоров
            </div>
            <h3 className="font-display text-lg font-bold text-text-primary">
              По батчам network_flows
            </h3>
          </div>
          {onlineLabel ? (
            <span className="rounded border border-primary-violet/30 bg-canvas px-2 py-0.5 font-mono text-[11px] text-primary-bright">
              {onlineLabel}
            </span>
          ) : null}
        </div>

        <div className="mt-4 space-y-2">
          {sensors.map((sensor) => (
            <div
              key={sensor.id}
              className={[
                'flex items-center justify-between rounded-xl border border-border-restrained bg-canvas/80 p-3 transition-colors',
                sensor.stressed
                  ? 'hover:border-accent-rose/50'
                  : 'hover:border-primary-bright/50',
              ].join(' ')}
            >
              <div className="flex items-center gap-3">
                <div
                  className={[
                    'h-2 w-2 rounded-full',
                    activityDot[sensor.activity],
                    sensor.activity === 'active' ? 'animate-pulse' : '',
                  ].join(' ')}
                />
                <div>
                  <div className="font-mono text-xs font-semibold text-text-primary">
                    {sensor.name}
                  </div>
                  <div className="text-[10px] text-text-faint">{sensor.detail}</div>
                </div>
              </div>
              <div className="text-right font-mono text-xs">
                <div className="font-bold text-text-primary">{sensor.throughput}</div>
                <div
                  className={[
                    'text-[10px]',
                    sensor.activity === 'stale'
                      ? 'text-accent-rose'
                      : sensor.activity === 'idle'
                        ? 'text-text-muted'
                        : 'text-primary-bright',
                  ].join(' ')}
                >
                  {sensor.meta}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {totalThroughput ? (
        <div className="mt-4 flex items-center justify-between border-t border-border-restrained pt-3 font-mono text-[11px] text-text-faint">
          <span>Сумма flows за 5 минут:</span>
          <span className="font-bold text-primary-bright">{totalThroughput}</span>
        </div>
      ) : null}
    </div>
  )
}
