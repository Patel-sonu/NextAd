import type { AdminViewServerProps } from 'payload'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { getAllAdminUsersList, type AdminUserRecord } from '@/src/lib/authors'
import AdminWorkspace from './AdminWorkspace'
import UsersAdminView from './UsersAdminView'

export default async function UsersAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  const { session } = await requireActiveAdminPage(initPageResult.req.user)

  let initialUsers: AdminUserRecord[] = []
  try {
    initialUsers = await getAllAdminUsersList()
  } catch {
    initialUsers = []
  }

  return (
    <AdminWorkspace>
      <UsersAdminView
        initialUsers={initialUsers}
        currentUserId={session.sub}
      />
    </AdminWorkspace>
  )
}
