import type { ReactNode } from "react";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import WhatsAppFloat from "@/components/ui/WhatsAppFloat";
import { getPublicContactDetails } from "@/src/lib/inquiries";
import { getPublishedFrontendServices } from "@/src/lib/services";

export default async function SiteChrome({ children }: { children: ReactNode }) {
  const [contact, services] = await Promise.all([
    getPublicContactDetails(),
    getPublishedFrontendServices(),
  ]);

  return (
    <>
      <Header whatsappNumber={contact.whatsappNumber} services={services} />
      <main>{children}</main>
      <Footer contact={contact} services={services} />
      <WhatsAppFloat whatsappNumber={contact.whatsappNumber} />
    </>
  );
}
