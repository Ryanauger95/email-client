import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface ClassificationBadgeProps {
  category: "task" | "following" | "summary";
  confidence?: number;
  className?: string;
}

const categoryStyles: Record<string, { bg: string; text: string; border: string; label: string }> = {
  task: {
    bg: "bg-amber-500/10",
    text: "text-amber-600",
    border: "border-amber-200",
    label: "Task",
  },
  following: {
    bg: "bg-blue-500/10",
    text: "text-blue-600",
    border: "border-blue-200",
    label: "Following",
  },
  summary: {
    bg: "bg-gray-500/10",
    text: "text-gray-600",
    border: "border-gray-200",
    label: "Summary",
  },
};

export function ClassificationBadge({
  category,
  confidence,
  className,
}: ClassificationBadgeProps) {
  const style = categoryStyles[category];

  return (
    <Badge
      variant="outline"
      className={cn(style.bg, style.text, style.border, className)}
      title={confidence !== undefined ? `Confidence: ${Math.round(confidence * 100)}%` : undefined}
    >
      {style.label}
    </Badge>
  );
}
