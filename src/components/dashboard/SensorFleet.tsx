import { UnavailableBlock } from '@/components/ui/UnavailableBlock'
import type { SensorProbe } from '@/types/dashboard'

type SensorFleetProps = {
  sensors: SensorProbe[] | null
  onlineLabel?: string
  totalThroughput?: string
}

export function SensorFleet({ sensors, onlineLabel, totalThroughput }: SensorFleetProps) {
  if (sensors == null) {
    return (
      <div className="flex h-full flex-col p-6">
        <div className="border-b border-border-restrained pb-3">
          <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-primary-bright uppercase">
            Сенсорная сеть
          </div>
          <h3 className="font-display text-lg font-bold text-text-primary">
            Парк сенсоров
          </h3>
        </div>
        <UnavailableBlock
          className="mt-4 min-h-[240px] flex-1"
          title="Sensor fleet недоступен"
          description="Backend не публикует API парка сенсоров. Sensor работает вне Compose; фиктивный список не показывается."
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
              Сенсорная сеть
            </div>
            <h3 className="font-display text-lg font-bold text-text-primary">
              Телеметрия парка сенсоров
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
                    sensor.stressed
                      ? 'animate-pulse bg-accent-rose'
                      : 'bg-primary-bright',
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
                    sensor.stressed ? 'text-accent-rose' : 'text-text-faint',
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
          <span>Общая скорость приёма:</span>
          <span className="font-bold text-primary-bright">{totalThroughput}</span>
        </div>
      ) : null}
    </div>
  )
}
