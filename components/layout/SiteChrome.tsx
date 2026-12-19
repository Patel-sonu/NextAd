import type { ReactNode } from "react";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import WhatsAppFloat from "@/components/ui/WhatsAppFloat";
import { getPublicContactDetails } from "@/src/lib/inquiries";

export default async function SiteChrome({ children }: { children: ReactNode }) {
  const contact = await getPublicContactDetails();

  return (
    <>
      <Header whatsappNumber={contact.whatsappNumber} />
      <main>{children}</main>
      <Footer contact={contact} />
      <WhatsAppFloat whatsappNumber={contact.whatsappNumber} />
    </>
  );
}
