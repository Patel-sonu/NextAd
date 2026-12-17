import type { AdminViewServerProps } from 'payload'
import type { ContactFormSettings, ContactInquiryRecord } from '@/data/contactForm'
import { DEFAULT_CONTACT_FORM_SETTINGS } from '@/data/contactForm'
import { requireActiveAdminPage } from '@/src/lib/adminAuth'
import { getAllContactInquiries, getContactFormSettings } from '@/src/lib/inquiries'
import AdminWorkspace from './AdminWorkspace'
import InquiriesAdminView from './InquiriesAdminView'

export default async function InquiriesAdminViewServer({
  initPageResult,
}: Pick<AdminViewServerProps, 'initPageResult'>) {
  await requireActiveAdminPage(initPageResult.req.user)

  let initialInquiries: ContactInquiryRecord[] = []
  let initialFormConfig: ContactFormSettings = DEFAULT_CONTACT_FORM_SETTINGS

  try {
    ;[initialInquiries, initialFormConfig] = await Promise.all([
      getAllContactInquiries(),
      getContactFormSettings(),
    ])
  } catch {
    initialInquiries = []
    initialFormConfig = DEFAULT_CONTACT_FORM_SETTINGS
  }

  return (
    <AdminWorkspace>
      <InquiriesAdminView
        initialInquiries={initialInquiries}
        initialFormConfig={initialFormConfig}
      />
    </AdminWorkspace>
  )
}
