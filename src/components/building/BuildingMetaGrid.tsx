import VisualIcon from "@/components/common/VisualIcon";
import type { Building } from "@/data/buildings";

interface BuildingMetaGridProps {
  building: Pick<Building, "location" | "type" | "period" | "area">;
  className?: string;
  singleColumn?: boolean;
}

const metaItems = [
  { key: "location", iconKey: "location", label: "地点" },
  { key: "type", iconKey: "landmark", label: "形制" },
  { key: "period", iconKey: "calendar", label: "年代" },
  { key: "area", iconKey: "ruler", label: "规模" },
] as const;

export default function BuildingMetaGrid({ building, className = "", singleColumn = false }: BuildingMetaGridProps) {
  return (
    <div className={`grid ${singleColumn ? 'grid-cols-1 gap-1' : 'grid-cols-2 gap-2'} text-sm font-sans text-tang-black/70 ${className}`}>
      {metaItems.map((item) => (
        <span key={item.key} className="flex min-w-0 items-center gap-1.5">
          <VisualIcon iconKey={item.iconKey} className="w-4 h-4 shrink-0 text-tang-ochre" />
          <span className="sr-only">{item.label}：</span>
          <span className="truncate">{building[item.key]}</span>
        </span>
      ))}
    </div>
  );
}
