import type { ReactNode } from 'react'
import CustomSidebar from './CustomSidebar'

export default function AdminWorkspace({ children }: { children: ReactNode }) {
  return (
    <div className="na-admin-workspace">
      <aside className="na-admin-workspace-sidebar" aria-label="Admin workspace sidebar">
        <CustomSidebar />
      </aside>
      <div className="na-admin-workspace-main">{children}</div>
    </div>
  )
}