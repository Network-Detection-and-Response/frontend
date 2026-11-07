import { Outlet } from 'react-router-dom'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-canvas text-text-primary">
      <Sidebar />
      <Header />
      <main className="ml-64 min-h-screen pt-16">
        <div className="mx-auto max-w-[1440px] p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
