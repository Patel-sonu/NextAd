import type { AdminViewServerProps } from 'payload'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import {
  computePortfolioStats,
  getAllAdminPortfolioItems,
} from '@/src/lib/portfolio'
import AdminWorkspace from './AdminWorkspace'
import PortfolioAdminView from './PortfolioAdminView'

export default async function PortfolioAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)

  let initialItems: Awaited<ReturnType<typeof getAllAdminPortfolioItems>> = []
  try {
    initialItems = await getAllAdminPortfolioItems()
  } catch {
    initialItems = []
  }

  const initialStats = computePortfolioStats(initialItems)

  return (
    <AdminWorkspace>
      <PortfolioAdminView
        initialItems={initialItems}
        initialStats={initialStats}
      />
    </AdminWorkspace>
  )
}
