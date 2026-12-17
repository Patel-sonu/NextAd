import type { AdminViewServerProps } from 'payload'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { getOwnerProfile } from '@/src/lib/ownerProfile'
import AdminWorkspace from './AdminWorkspace'
import OwnerAdminView from './OwnerAdminView'

export default async function OwnerAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)

  const initialProfile = await getOwnerProfile()

  return (
    <AdminWorkspace>
      <OwnerAdminView initialProfile={initialProfile} />
    </AdminWorkspace>
  )
}
