import { StatusBadge as SharedStatusBadge } from "@/components/ui/status-badge";
import type { BatchStatus } from "@/types/batch";

const CONFIG: Record<
  BatchStatus,
  { label: string; tone: "neutral" | "primary" | "success" | "danger" }
> = {
  CREATED: {
    label: "Created",
    tone: "neutral",
  },
  IN_TRANSIT: {
    label: "In transit",
    tone: "primary",
  },
  RECEIVED: {
    label: "Received",
    tone: "success",
  },
  RECALLED: {
    label: "Recalled",
    tone: "danger",
  },
};

export default function StatusBadge({ status }: { status: BatchStatus }) {
  const { label, tone } = CONFIG[status];
  return (
    <SharedStatusBadge tone={tone}>{label}</SharedStatusBadge>
  );
}
