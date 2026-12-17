import type { AdminViewServerProps } from 'payload'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { computeServiceStats, getAllAdminServices } from '@/src/lib/services'
import AdminWorkspace from './AdminWorkspace'
import ServiceAdminView from './ServiceAdminView'

export default async function ServiceAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)

  let initialServices: Awaited<ReturnType<typeof getAllAdminServices>> = []
  try {
    initialServices = await getAllAdminServices()
  } catch {
    initialServices = []
  }

  const initialStats = computeServiceStats(initialServices)

  return (
    <AdminWorkspace>
      <ServiceAdminView
        initialServices={initialServices}
        initialStats={initialStats}
      />
    </AdminWorkspace>
  )
}
