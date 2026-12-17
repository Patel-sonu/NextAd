import { useId } from "react";

interface NextAdLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
  showTagline?: boolean;
  className?: string;
}

/**
 * Vector SVG implementation of the NextAd brand lockup following the NextAd Brand Guidelines:
 * - Navy #071B3A | Growth Red #F3292C | Momentum Orange #FF9B00 | Pure White #FFFFFF
 * - Forward play-triangle emblem, bold geometric NextAd wordmark with upward orange growth arrow,
 *   and circular orange ring motif.
 */
export default function NextAdLogo({
  variant = "dark",
  compact = true,
  showTagline = false,
  className = "",
}: NextAdLogoProps) {
  const uid = useId().replace(/:/g, "");
  const primaryText = variant === "dark" ? "#FFFFFF" : "#071B3A";
  const ringGradId = `na-ring-${uid}`;
  const arrowGradId = `na-arrow-${uid}`;
  const triGradId = `na-tri-${uid}`;

  if (!compact) {
    return (
      <svg
        viewBox="0 0 220 220"
        className={className}
        role="img"
        aria-label="NextAd — Grow Beyond Limits"
        fill="none"
      >
        <defs>
          <linearGradient id={ringGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFB830" />
            <stop offset="50%" stopColor="#FF9B00" />
            <stop offset="100%" stopColor="#E66900" />
          </linearGradient>
          <linearGradient id={triGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF3D3F" />
            <stop offset="100%" stopColor="#E0191C" />
          </linearGradient>
          <linearGradient id={arrowGradId} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#FF7A00" />
            <stop offset="100%" stopColor="#FFB830" />
          </linearGradient>
        </defs>

        <circle
          cx="110"
          cy="110"
          r="102"
          stroke={`url(#${ringGradId})`}
          strokeWidth="5.5"
        />

        {/* Forward Play-Arrow Mark */}
        <path
          d="M92 43L136 69L92 95V83L116 69L92 55V43Z"
          fill={`url(#${triGradId})`}
        />
        <path d="M92 59L109 69L92 79V59Z" fill={`url(#${triGradId})`} opacity="0.88" />

        {/* Wordmark: Next (bold geometric) + A (red + orange growth arrow) + d */}
        <text
          x="36"
          y="132"
          fontFamily="var(--font-inter), 'Montserrat', system-ui, sans-serif"
          fontWeight="800"
          fontSize="36"
          letterSpacing="-1.2"
          fill={primaryText}
        >
          Nex
          <tspan fill="#F3292C">t</tspan>
        </text>

        {/* Stylized A with upward momentum arrow */}
        <path
          d="M126 132L139.5 98H148L161.5 132H152.5L149.8 124.5H137.7L135 132H126ZM140 118H147.5L143.8 107.2L140 118Z"
          fill="#F3292C"
        />
        <path
          d="M127 131C137 125 147 116 156 105"
          stroke={`url(#${arrowGradId})`}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M150 104L160 101L157 111L150 104Z" fill="#FF9B00" />

        <text
          x="162"
          y="132"
          fontFamily="var(--font-inter), 'Montserrat', system-ui, sans-serif"
          fontWeight="800"
          fontSize="36"
          letterSpacing="-1"
          fill={primaryText}
        >
          d
        </text>

        {showTagline && (
          <>
            <line x1="36" y1="147" x2="54" y2="147" stroke="#F3292C" strokeWidth="1.6" />
            <text
              x="110"
              y="151"
              textAnchor="middle"
              fontFamily="var(--font-inter), system-ui, sans-serif"
              fontWeight="700"
              fontSize="8.8"
              letterSpacing="2.4"
              fill={primaryText}
            >
              GROW BEYOND LIMITS.
            </text>
            <line x1="166" y1="147" x2="184" y2="147" stroke="#F3292C" strokeWidth="1.6" />
          </>
        )}
      </svg>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Circular Orange Ring + Red Forward Emblem */}
      <svg
        viewBox="0 0 44 44"
        className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
        aria-hidden="true"
        fill="none"
      >
        <defs>
          <linearGradient id={ringGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFB830" />
            <stop offset="50%" stopColor="#FF9B00" />
            <stop offset="100%" stopColor="#E66900" />
          </linearGradient>
          <linearGradient id={triGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF3D3F" />
            <stop offset="100%" stopColor="#E0191C" />
          </linearGradient>
        </defs>
        <circle
          cx="22"
          cy="22"
          r="19.5"
          fill={variant === "dark" ? "#050B1A" : "#FFFFFF"}
          stroke={`url(#${ringGradId})`}
          strokeWidth="2.4"
        />
        <path
          d="M16 12L31 22L16 32V27L23.5 22L16 17V12Z"
          fill={`url(#${triGradId})`}
        />
        <path
          d="M16 18.2L21.5 22L16 25.8V18.2Z"
          fill="#FF9B00"
        />
      </svg>

      {/* Wordmark + Optional Tagline */}
      <span className="flex flex-col leading-none">
        <svg
          viewBox="0 0 132 30"
          className="h-6 w-auto sm:h-7"
          role="img"
          aria-label="NextAd"
          fill="none"
        >
          <defs>
            <linearGradient id={arrowGradId} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#FF7A00" />
              <stop offset="100%" stopColor="#FFB830" />
            </linearGradient>
          </defs>
          <text
            x="0"
            y="24"
            fontFamily="var(--font-inter), 'Montserrat', system-ui, sans-serif"
            fontWeight="800"
            fontSize="26"
            letterSpacing="-0.8"
            fill={primaryText}
          >
            Nex
            <tspan fill="#F3292C">t</tspan>
          </text>
          {/* Red A + Momentum Orange Upward Arrow */}
          <path
            d="M71 24L80.5 3.5H87L96.5 24H90L88 19H79.5L77.5 24H71ZM81 14.5H86.5L83.75 8.2L81 14.5Z"
            fill="#F3292C"
          />
          <path
            d="M71.5 23.2C79 19 86.5 13 93 6"
            stroke={`url(#${arrowGradId})`}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path d="M88.5 5.2L95.5 3.5L93.5 10.2L88.5 5.2Z" fill="#FF9B00" />
          <text
            x="98"
            y="24"
            fontFamily="var(--font-inter), 'Montserrat', system-ui, sans-serif"
            fontWeight="800"
            fontSize="26"
            letterSpacing="-0.6"
            fill={primaryText}
          >
            d
          </text>
        </svg>
        {showTagline && (
          <span
            className={`mt-1 text-[8px] font-bold uppercase tracking-[0.24em] ${
              variant === "dark" ? "text-white/75" : "text-[#071B3A]/75"
            }`}
          >
            Grow Beyond Limits.
          </span>
        )}
      </span>
    </span>
  );
}
