"use client";

import Link from "next/link";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { siteConfig } from "@/src/lib/siteConfig";

export default function WhatsAppFloat({
  whatsappNumber = siteConfig.whatsappNumber,
}: {
  whatsappNumber?: string;
}) {
  const digits = (whatsappNumber || siteConfig.whatsappNumber).replace(/\D/g, "");
  if (!digits) {
    return null;
  }

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    "Hi NextAd, I would like to discuss a digital growth plan for my business.",
  )}`;

  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with NextAd on WhatsApp"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_24px_rgba(37,211,102,0.4)] transition-all duration-300 hover:scale-105 hover:shadow-[0_8px_30px_rgba(37,211,102,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] active:scale-95 sm:bottom-6 sm:right-6 sm:gap-2.5 sm:px-5 sm:py-3 cursor-pointer"
    >
      <WhatsAppIcon className="h-5 w-5" aria-hidden="true" />
      <span className="font-medium tracking-wide max-sm:hidden">Chat Now</span>
    </Link>
  );
}
