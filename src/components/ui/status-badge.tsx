import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

export type StatusTone = "neutral" | "primary" | "success" | "warning" | "danger";

const toneClasses: Record<StatusTone, string> = {
  neutral: "border-border bg-muted text-muted-foreground",
  primary: "border-[#B7D8D5] bg-[#EAF5F4] text-[#0B6E69]",
  success: "border-[#BAD8C6] bg-[#EDF7F1] text-[#1F7A4D]",
  warning: "border-[#E8C79D] bg-[#FFF6E8] text-[#A96400]",
  danger: "border-[#E0AAA5] bg-[#FDEEEB] text-[#B3261E]",
};

export function StatusBadge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: StatusTone;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("h-6 rounded-md px-2.5", toneClasses[tone], className)}
    >
      {children}
    </Badge>
  );
}
