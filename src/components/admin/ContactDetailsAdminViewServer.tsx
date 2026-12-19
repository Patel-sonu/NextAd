import type { AdminViewServerProps } from 'payload'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { getContactFormSettings } from '@/src/lib/inquiries'
import AdminWorkspace from './AdminWorkspace'
import ContactDetailsAdminView from './ContactDetailsAdminView'

export default async function ContactDetailsAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)
  const initialSettings = await getContactFormSettings()

  return (
    <AdminWorkspace>
      <ContactDetailsAdminView initialSettings={initialSettings} />
    </AdminWorkspace>
  )
}
