import {
  LineChart,
  Search,
  Share2,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ServiceIconKey } from "@/data/cmsService";

const ICON_MAP: Record<ServiceIconKey, LucideIcon> = {
  search: Search,
  target: Target,
  trending: TrendingUp,
  share: Share2,
  chart: LineChart,
  users: Users,
  sparkles: Sparkles,
};

export function getServiceIcon(key?: ServiceIconKey): LucideIcon {
  if (!key) return Sparkles;
  return ICON_MAP[key] ?? Sparkles;
}

export function ServiceIcon({
  iconKey,
  size,
  className,
}: {
  iconKey?: ServiceIconKey;
  size?: number;
  className?: string;
}) {
  switch (iconKey) {
    case "search":
      return <Search size={size} className={className} aria-hidden="true" />;
    case "target":
      return <Target size={size} className={className} aria-hidden="true" />;
    case "trending":
      return <TrendingUp size={size} className={className} aria-hidden="true" />;
    case "share":
      return <Share2 size={size} className={className} aria-hidden="true" />;
    case "chart":
      return <LineChart size={size} className={className} aria-hidden="true" />;
    case "users":
      return <Users size={size} className={className} aria-hidden="true" />;
    default:
      return <Sparkles size={size} className={className} aria-hidden="true" />;
  }
}
