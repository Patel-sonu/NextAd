import type { AdminViewServerProps } from 'payload'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import AdminWorkspace from './AdminWorkspace'
import HeroEditForm from './HeroEditForm'

export default async function HeroEditFormView({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)

  return <AdminWorkspace><HeroEditForm /></AdminWorkspace>
}
