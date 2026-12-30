import type { AdminViewServerProps } from 'payload'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { getAboutUsContent } from '@/src/lib/aboutUs'
import AdminWorkspace from './AdminWorkspace'
import AboutUsAdminView from './AboutUsAdminView'

export default async function AboutUsAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)
  const initialContent = await getAboutUsContent()

  return (
    <AdminWorkspace>
      <AboutUsAdminView initialContent={initialContent} />
    </AdminWorkspace>
  )
}
