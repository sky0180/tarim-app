import { Sidebar } from '@/components/layout/Sidebar'
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'hidden', background: '#f8f7f4' }}>
        <div style={{ padding: '16px', paddingTop: '70px', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }} className="main-content">
          {children}
        </div>
      </main>
      <style>{`@media (min-width: 769px) { .main-content { padding-top: 16px !important; } }`}</style>
    </div>
  )
}
