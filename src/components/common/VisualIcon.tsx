import {
  Award,
  BookOpen,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  Crown,
  FileText,
  Flame,
  Gift,
  HelpCircle,
  Landmark,
  Library,
  Lightbulb,
  ListChecks,
  Lock,
  MapPin,
  PartyPopper,
  Ruler,
  Scroll,
  ScrollText,
  Shield,
  Sparkles,
  Sprout,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const visualIconMap = {
  achievementScroll: ScrollText,
  archiveScroll: Scroll,
  award: Award,
  book: BookOpen,
  building: Landmark,
  calendar: CalendarDays,
  clock: Clock3,
  coin: CircleDollarSign,
  crown: Crown,
  document: FileText,
  flame: Flame,
  gift: Gift,
  help: HelpCircle,
  landmark: Landmark,
  library: Library,
  lightbulb: Lightbulb,
  list: ListChecks,
  location: MapPin,
  lock: Lock,
  party: PartyPopper,
  ruler: Ruler,
  shield: Shield,
  sparkles: Sparkles,
  sprout: Sprout,
  target: Target,
  trophy: Trophy,
} satisfies Record<string, LucideIcon>;

export type VisualIconKey = keyof typeof visualIconMap;

interface VisualIconProps {
  iconKey?: string;
  className?: string;
  fallback?: VisualIconKey;
  strokeWidth?: number;
}

export default function VisualIcon({
  iconKey,
  className,
  fallback = "sparkles",
  strokeWidth = 1.8,
}: VisualIconProps) {
  const Icon = (iconKey && visualIconMap[iconKey as VisualIconKey]) || visualIconMap[fallback];

  return (
    <Icon
      className={cn("w-5 h-5", className)}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}
