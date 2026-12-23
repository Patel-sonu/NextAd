import type { AdminViewServerProps } from 'payload'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { getPrivacyPolicy } from '@/src/lib/privacyPolicy'
import AdminWorkspace from './AdminWorkspace'
import PrivacyPolicyAdminView from './PrivacyPolicyAdminView'

export default async function PrivacyPolicyAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)
  const initialPolicy = await getPrivacyPolicy()

  return (
    <AdminWorkspace>
      <PrivacyPolicyAdminView initialPolicy={initialPolicy} />
    </AdminWorkspace>
  )
}
