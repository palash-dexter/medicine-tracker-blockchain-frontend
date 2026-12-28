import { OctagonAlert } from "lucide-react";

export default function RecalledBanner({
  count,
  place,
}: {
  count: number;
  place: string;
}) {
  if (count === 0) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-[#E0AAA5] bg-[#FDEEEB] p-4 text-sm text-[#B3261E]"
    >
      <OctagonAlert className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
      <p>
        <span className="font-semibold">RECALLED:</span> {count}{" "}
        {count === 1 ? "batch" : "batches"} in your {place}{" "}
        {count === 1 ? "has" : "have"} been recalled. Do not sell or send these
        packs.
      </p>
    </div>
  );
}
