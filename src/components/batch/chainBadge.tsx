import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import type { ChainStatus } from "@/types/batch";

export default function ChainBadge({ status }: { status?: ChainStatus }) {
  if (!status) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <CircleAlert className="size-4" strokeWidth={1.75} />
        Blockchain status unavailable
      </span>
    );
  }
  if (status === "CONFIRMED") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-[#1F7A4D]">
        <CircleCheck className="size-4" strokeWidth={1.75} />
        Verified on blockchain
      </span>
    );
  }
  if (status === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-destructive">
        <CircleAlert className="size-4" strokeWidth={1.75} />
        Blockchain error
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <LoaderCircle
        className="size-4 animate-spin motion-reduce:animate-none"
        strokeWidth={1.75}
      />
      Confirming on blockchain...
    </span>
  );
}
