"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { siteConfig } from "@/src/lib/siteConfig";

export default function WhatsAppFloat() {
  if (!siteConfig.whatsappNumber) {
    return null;
  }

  return (
    <Link
      href={siteConfig.whatsappUrl(
        "Hi NextAd, I would like to discuss a digital growth plan for my business.",
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with NextAd on WhatsApp"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_24px_rgba(37,211,102,0.4)] transition-all duration-300 hover:scale-105 hover:shadow-[0_8px_30px_rgba(37,211,102,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] active:scale-95 sm:bottom-6 sm:right-6 sm:gap-2.5 sm:px-5 sm:py-3 cursor-pointer"
    >
      <MessageCircle className="h-5 w-5 fill-current" aria-hidden="true" />
      <span className="font-medium tracking-wide max-sm:hidden">Chat Now</span>
    </Link>
  );
}
