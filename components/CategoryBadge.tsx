"use client";

import { Badge } from "@/components/ui/badge";

interface CategoryBadgeProps {
  icon: string;
  name: string;
  color: string;
}

export function CategoryBadge({ icon, name, color }: CategoryBadgeProps) {
  return (
    <Badge
      variant="outline"
      className="gap-1.5 px-2.5 py-1 font-medium border-none"
      style={{
        backgroundColor: `${color}20`,
        color: color,
      }}
    >
      <span className="text-sm">{icon}</span>
      {name}
    </Badge>
  );
}
