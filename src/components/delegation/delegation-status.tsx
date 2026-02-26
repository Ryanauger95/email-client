import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type DelegationStatusType = "pending" | "approved" | "sent" | "completed";

export interface DelegationStatusProps {
  status: DelegationStatusType;
  className?: string;
}

const statusStyles: Record<
  DelegationStatusType,
  { bg: string; text: string; border: string; label: string }
> = {
  pending: {
    bg: "bg-yellow-500/10",
    text: "text-yellow-600",
    border: "border-yellow-200",
    label: "Pending",
  },
  approved: {
    bg: "bg-blue-500/10",
    text: "text-blue-600",
    border: "border-blue-200",
    label: "Approved",
  },
  sent: {
    bg: "bg-purple-500/10",
    text: "text-purple-600",
    border: "border-purple-200",
    label: "Sent",
  },
  completed: {
    bg: "bg-green-500/10",
    text: "text-green-600",
    border: "border-green-200",
    label: "Completed",
  },
};

export function DelegationStatus({ status, className }: DelegationStatusProps) {
  const style = statusStyles[status];

  return (
    <Badge
      variant="outline"
      className={cn(style.bg, style.text, style.border, className)}
    >
      {style.label}
    </Badge>
  );
}
