import Image from "next/image";

interface NextAdLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
  showTagline?: boolean;
  className?: string;
  priority?: boolean;
}

const LIGHT_LOGO_SRC = "/images/nextad-logo-wordmark.png";
const DARK_LOGO_SRC = "/images/nextad-logo-wordmark-dark.png";

/**
 * Renders the official NextAd brand logo ("NextAd — Grow Beyond Limits.").
 * Uses the dark-background transparent variant (white text + original red/orange mark)
 * on dark surfaces and the exact original transparent asset on light surfaces.
 */
export default function NextAdLogo({
  variant = "dark",
  compact = true,
  showTagline = false,
  className = "",
  priority = false,
}: NextAdLogoProps) {
  const src = variant === "dark" ? DARK_LOGO_SRC : LIGHT_LOGO_SRC;
  const sizeClass = !compact
    ? "h-20 w-auto sm:h-24"
    : showTagline
      ? "h-14 w-auto sm:h-16"
      : "h-10 w-auto sm:h-11";

  return (
    <Image
      src={src}
      alt="NextAd — Grow Beyond Limits."
      width={1200}
      height={418}
      priority={priority}
      sizes={!compact ? "280px" : showTagline ? "230px" : "165px"}
      className={`${sizeClass} max-w-full object-contain select-none ${className}`.trim()}
    />
  );
}
