import { CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

export default function SuccessBanner({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-lg border border-[#BAD8C6] bg-[#EDF7F1] p-4 text-sm text-[#1F7A4D]"
    >
      <CircleCheck className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
      <p>{children}</p>
    </div>
  );
}
