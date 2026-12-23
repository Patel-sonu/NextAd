import type { AdminViewServerProps } from 'payload'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { getFaqItems } from '@/src/lib/faq'
import AdminWorkspace from './AdminWorkspace'
import FaqAdminView from './FaqAdminView'

export default async function FaqAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)
  const initialItems = await getFaqItems()

  return (
    <AdminWorkspace>
      <FaqAdminView initialItems={initialItems} />
    </AdminWorkspace>
  )
}
