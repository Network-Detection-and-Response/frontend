import { useLocation } from 'react-router-dom'

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': {
    title: 'Обзор',
    subtitle: 'Сводная панель NDR',
  },
  '/incidents': {
    title: 'Инциденты',
    subtitle: 'События безопасности и расследование угроз',
  },
  '/topology': {
    title: 'Топология сети',
    subtitle: 'Карта узлов и соединений',
  },
}

export function Header() {
  const { pathname } = useLocation()
  const meta = pageMeta[pathname] ?? {
    title: 'NDR',
    subtitle: 'Сетевое обнаружение и реагирование',
  }

  return (
    <header className="fixed top-0 right-0 left-64 z-40 flex h-16 items-center justify-between border-b border-border-restrained bg-canvas/80 px-8 backdrop-blur-lg">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <h1 className="font-display truncate text-xl font-bold tracking-tight text-text-primary">
            {meta.title}
          </h1>
          <span className="hidden items-center gap-1.5 rounded-full border border-primary-bright/30 bg-primary-violet/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-primary-bright sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-bright" />
            Каркас UI
          </span>
        </div>
        <p className="mt-0.5 truncate font-mono text-[11px] text-text-faint">{meta.subtitle}</p>
      </div>
    </header>
  )
}
